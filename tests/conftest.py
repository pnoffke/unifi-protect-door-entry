"""Fixtures: a UniFi Protect config entry with a fake API client, and a fake Protect console."""

from __future__ import annotations

import asyncio
from collections.abc import AsyncGenerator, Generator
from dataclasses import dataclass, field
from types import SimpleNamespace
from typing import Any
from unittest.mock import patch

from aiohttp import WSMsgType, web
from aiohttp.test_utils import TestServer
from multidict import CIMultiDict
import pytest
from yarl import URL

from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant
from homeassistant.helpers import device_registry as dr, entity_registry as er
from homeassistant.setup import async_setup_component

from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.unifi_protect_door_entry.const import DOMAIN

pytest_plugins = "pytest_homeassistant_custom_component"

CAMERA_MAC = "AABBCCDDEEFF"
CAMERA_ID = "camera-id-1"
SESSION_TOKEN = "session-token"

RINGTONES = {"aaaa1111": "Default", "bbbb2222": "45PH doorbell chime"}

# NFC tags registered on the fake console: (nfc_id, user's name, user status).
NFC_TAGS = [
    ("04AAAA", "Sam Smith", "ACTIVE"),
    ("04BBBB", "Alex Jones", "ACTIVE"),
    ("04CCCC", "Former Tenant", "DEACTIVATED"),
]


@pytest.fixture(autouse=True)
def auto_enable_custom_integrations(enable_custom_integrations: None) -> None:
    """Load the integration from custom_components."""


@pytest.fixture(autouse=True)
def no_network_discovery() -> Generator[None]:
    """unifiprotect's dependencies probe the network at setup: stub that out, as core's tests do."""
    with (
        patch("homeassistant.components.unifi_discovery.async_start_discovery"),
        patch(
            "homeassistant.components.network.util.async_get_source_ip",
            return_value="10.10.10.10",
        ),
    ):
        yield


@dataclass
class FakeConsole:
    """A UniFi Protect console's WebRTC signalling websocket."""

    url: URL | None = None
    received: list[dict[str, Any]] = field(default_factory=list)
    headers: CIMultiDict[str] = field(default_factory=CIMultiDict)
    closed: asyncio.Event = field(default_factory=asyncio.Event)

    async def handler(self, request: web.Request) -> web.WebSocketResponse:
        self.headers = request.headers.copy()
        ws = web.WebSocketResponse()
        await ws.prepare(request)
        async for msg in ws:
            if msg.type is not WSMsgType.TEXT:
                continue
            data = msg.json()
            self.received.append(data)
            if data["event"] == "offer":
                await ws.send_json({"event": "answer", "seq": 1, "answer": "v=0 answer"})
                await ws.send_json(
                    {
                        "event": "icecandidate",
                        "seq": 2,
                        "mid": "0",
                        "mline_index": 0,
                        "candidate": "a=candidate:1 1 udp 1 192.0.2.1 5000 typ host",
                    }
                )
                await ws.send_json({"event": "sdpcomplete", "seq": 3, "answer": "v=0 complete"})
        self.closed.set()
        return ws


@pytest.fixture
async def fake_console(socket_enabled: None) -> AsyncGenerator[FakeConsole]:
    console = FakeConsole()
    app = web.Application()
    app.router.add_get("/api/ws/webrtc/local", console.handler)
    server = TestServer(app, host="127.0.0.1")
    await server.start_server()
    console.url = server.make_url("/api/ws/webrtc/local").with_scheme("ws")
    yield console
    await server.close()


def make_camera(console_url: str = "https://192.0.2.1") -> SimpleNamespace:
    """A uiprotect Camera with just what this integration uses."""
    api = SimpleNamespace(
        _url=URL(console_url),
        _verify_ssl=False,
        _last_token_cookie=SimpleNamespace(value=SESSION_TOKEN),
        headers={"cookie": f"TOKEN={SESSION_TOKEN}", "x-csrf-token": "csrf"},
        is_public_only=False,
    )

    async def api_request(path: str) -> Any:
        assert path == "ringtones"
        return [{"id": rid, "name": name} for rid, name in RINGTONES.items()]

    async def api_request_raw(path: str) -> bytes:
        ringtone_id = path.removeprefix("ringtones/")
        if ringtone_id not in RINGTONES:
            raise RuntimeError("404")
        return b"ID3" + ringtone_id.encode()

    # The console's tags now, as (nfc_id, user's name, user status): a test adds to it to
    # register a tag after the integration started. The bootstrap below keeps the ones known
    # at startup, as the UniFi Protect integration does.
    api.console_nfc_tags = list(NFC_TAGS)
    api.console_error = None

    async def api_request_list(path: str) -> list[dict[str, Any]]:
        if api.console_error is not None:
            raise api.console_error
        if path == "keyrings":
            return [
                {
                    "id": f"keyring-{nfc_id}",
                    "modelKey": "keyring",
                    "registryType": "nfc",
                    "registryId": nfc_id,
                    "ulpUser": f"ulp-{nfc_id}",
                }
                for nfc_id, _, _ in api.console_nfc_tags
            ]
        assert path == "ulp-users"
        return [
            {
                "id": f"user-{nfc_id}",
                "modelKey": "ulpUser",
                "ulpId": f"ulp-{nfc_id}",
                "fullName": name,
                "status": status,
            }
            for nfc_id, name, status in api.console_nfc_tags
        ]

    api.api_request = api_request
    api.api_request_raw = api_request_raw
    api.api_request_list = api_request_list
    camera = SimpleNamespace(
        id=CAMERA_ID,
        api=api,
        channels=[SimpleNamespace(id=0, width=1600, height=1200)],
    )
    keyrings = [
        SimpleNamespace(registry_type="nfc", registry_id=nfc_id, ulp_user=f"ulp-{nfc_id}")
        for nfc_id, _, _ in NFC_TAGS
    ]
    users = {
        f"ulp-{nfc_id}": SimpleNamespace(ulp_id=f"ulp-{nfc_id}", full_name=name, status=status)
        for nfc_id, name, status in NFC_TAGS
    }
    # UniFi Chimes: one rings for this doorbell, another for a different one.
    chimes = {
        "chime-1": SimpleNamespace(
            id="chime-1",
            name="Hall Chime",
            ring_settings=[
                SimpleNamespace(
                    camera_id=CAMERA_ID, ringtone_id="bbbb2222", repeat_times=2, volume=80
                ),
                SimpleNamespace(
                    camera_id="other-camera", ringtone_id="aaaa1111", repeat_times=1, volume=100
                ),
            ],
        ),
    }
    api.bootstrap = SimpleNamespace(
        chimes=chimes,
        get_device_from_mac=lambda mac: camera if mac == CAMERA_MAC else None,
        keyrings=SimpleNamespace(as_list=lambda: list(keyrings)),
        ulp_users=SimpleNamespace(by_ulp_id=users.get, as_list=lambda: list(users.values())),
    )
    return camera


@pytest.fixture
async def protect_camera(hass: HomeAssistant) -> AsyncGenerator[tuple[str, SimpleNamespace]]:
    """A loaded unifiprotect entry with one camera entity. Yields (entity_id, camera)."""
    ufp_entry = MockConfigEntry(domain="unifiprotect", data={})
    ufp_entry.add_to_hass(hass)
    # The real unifiprotect never connects: its entry is loaded with a fake API client.
    with (
        patch("homeassistant.components.unifiprotect.async_setup_entry", return_value=True),
        patch("homeassistant.components.unifiprotect.async_unload_entry", return_value=True),
    ):
        await hass.config_entries.async_setup(ufp_entry.entry_id)
        assert ufp_entry.state is ConfigEntryState.LOADED

        camera = make_camera()
        ufp_entry.runtime_data = SimpleNamespace(api=camera.api)
        device = dr.async_get(hass).async_get_or_create(
            config_entry_id=ufp_entry.entry_id,
            connections={(dr.CONNECTION_NETWORK_MAC, CAMERA_MAC)},
            name="Front Doorbell ",
        )
        registry = er.async_get(hass)
        entity = registry.async_get_or_create(
            "camera",
            "unifiprotect",
            f"{CAMERA_MAC}_channel0",
            config_entry=ufp_entry,
            device_id=device.id,
            suggested_object_id="front_doorbell",
        )
        registry.async_get_or_create(
            "event",
            "unifiprotect",
            f"{CAMERA_MAC}_nfc",
            config_entry=ufp_entry,
            device_id=device.id,
            translation_key="nfc",
            suggested_object_id="front_doorbell_nfc",
        )
        registry.async_get_or_create(
            "event",
            "unifiprotect",
            f"{CAMERA_MAC}_doorbell",
            config_entry=ufp_entry,
            device_id=device.id,
            translation_key="doorbell",
            suggested_object_id="front_doorbell_doorbell",
        )
        registry.async_get_or_create(
            "binary_sensor",
            "unifiprotect",
            f"{CAMERA_MAC}_motion",
            config_entry=ufp_entry,
            device_id=device.id,
            suggested_object_id="front_doorbell_motion",
        )
        registry.async_get_or_create(
            "event",
            "unifiprotect",
            f"{CAMERA_MAC}_fingerprint",
            config_entry=ufp_entry,
            device_id=device.id,
            translation_key="fingerprint",
            suggested_object_id="front_doorbell_fingerprint",
        )
        yield entity.entity_id, camera
        # Unload while unifiprotect's unload is still patched: it can't stop the fake client.
        if ufp_entry.state is ConfigEntryState.LOADED:
            await hass.config_entries.async_unload(ufp_entry.entry_id)


@pytest.fixture
async def door_entry(hass: HomeAssistant, protect_camera: Any) -> MockConfigEntry:
    """This integration, set up."""
    assert await async_setup_component(hass, "http", {})
    entry = MockConfigEntry(domain=DOMAIN, data={}, title="UniFi Protect Door Entry")
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry
