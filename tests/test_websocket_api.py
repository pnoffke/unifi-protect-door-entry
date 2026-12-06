"""The WebRTC handshake command, against a fake UniFi Protect console."""

from __future__ import annotations

import asyncio
from typing import Any
from unittest.mock import patch

from homeassistant.core import HomeAssistant

from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.unifi_protect_door_entry.const import WS_TYPE_WEBRTC_BOOTSTRAP

from .conftest import CAMERA_ID, SESSION_TOKEN, FakeConsole

WEBSOCKET_URL = "custom_components.unifi_protect_door_entry.webrtc_client.WebrtcClient._websocket_url"


async def _receive_event(client: Any) -> dict[str, Any]:
    msg = await asyncio.wait_for(client.receive_json(), 5)
    assert msg["type"] == "event", msg
    return msg["event"]


async def test_handshake(
    hass: HomeAssistant,
    door_entry: MockConfigEntry,
    protect_camera: Any,
    fake_console: FakeConsole,
    hass_ws_client: Any,
) -> None:
    entity_id, _camera = protect_camera
    client = await hass_ws_client(hass)

    with patch(WEBSOCKET_URL, return_value=str(fake_console.url)):
        await client.send_json_auto_id(
            {
                "type": WS_TYPE_WEBRTC_BOOTSTRAP,
                "entity_id": entity_id,
                "client_id": "client-1",
                "offer": "v=0 offer",
            }
        )
        result = await client.receive_json()
        assert result["success"], result
        subscription_id = result["id"]

        started = await _receive_event(client)
        assert started == {
            "event": "started",
            "client_id": "client-1",
            "camera_id": CAMERA_ID,
            "channels": [{"id": 0, "name": None, "width": 1600, "height": 1200}],
        }
        answer = await _receive_event(client)
        assert answer["event"] == "answer"
        assert answer["answer"] == "v=0 answer"
        assert answer["client_id"] == "client-1"
        candidate = await _receive_event(client)
        assert candidate["event"] == "icecandidate"
        assert candidate["mid"] == "0" and candidate["mline_index"] == 0
        complete = await _receive_event(client)
        assert complete["event"] == "sdpcomplete"

        # The console got the offer, authenticated with the integration's session.
        offer = fake_console.received[0]
        assert offer["event"] == "offer"
        assert offer["offer"] == "v=0 offer"
        assert offer["connectionId"] == "client-1"
        assert fake_console.headers["cookie"] == f"TOKEN={SESSION_TOKEN}"

        # Unsubscribing ends the handshake: icecomplete, then the websocket closes.
        await client.send_json_auto_id(
            {"type": "unsubscribe_events", "subscription": subscription_id}
        )
        assert (await client.receive_json())["success"]
        await asyncio.wait_for(fake_console.closed.wait(), 5)
        assert fake_console.received[-1]["event"] == "icecomplete"

    # Closing finishes on a background task.
    await hass.async_block_till_done(wait_background_tasks=True)
    assert not door_entry.runtime_data.sessions._clients


async def test_unload_closes_open_sessions(
    hass: HomeAssistant,
    door_entry: MockConfigEntry,
    protect_camera: Any,
    fake_console: FakeConsole,
    hass_ws_client: Any,
) -> None:
    entity_id, _camera = protect_camera
    client = await hass_ws_client(hass)
    with patch(WEBSOCKET_URL, return_value=str(fake_console.url)):
        await client.send_json_auto_id(
            {
                "type": WS_TYPE_WEBRTC_BOOTSTRAP,
                "entity_id": entity_id,
                "client_id": "client-2",
                "offer": "v=0 offer",
            }
        )
        assert (await client.receive_json())["success"]
        # Home Assistant removes runtime_data when the entry unloads.
        sessions = door_entry.runtime_data.sessions
        assert sessions._clients

        assert await hass.config_entries.async_unload(door_entry.entry_id)
        await asyncio.wait_for(fake_console.closed.wait(), 5)
    await hass.async_block_till_done(wait_background_tasks=True)
    assert not sessions._clients


async def test_not_a_protect_camera(
    hass: HomeAssistant, door_entry: MockConfigEntry, hass_ws_client: Any
) -> None:
    client = await hass_ws_client(hass)
    await client.send_json_auto_id(
        {
            "type": WS_TYPE_WEBRTC_BOOTSTRAP,
            "entity_id": "camera.somewhere_else",
            "client_id": "client-3",
            "offer": "v=0 offer",
        }
    )
    result = await client.receive_json()
    assert not result["success"]
    assert result["error"]["code"] == "not_a_protect_camera"


async def test_api_key_only_login(
    hass: HomeAssistant,
    door_entry: MockConfigEntry,
    protect_camera: Any,
    hass_ws_client: Any,
) -> None:
    entity_id, camera = protect_camera
    camera.api.is_public_only = True
    client = await hass_ws_client(hass)
    await client.send_json_auto_id(
        {
            "type": WS_TYPE_WEBRTC_BOOTSTRAP,
            "entity_id": entity_id,
            "client_id": "client-4",
            "offer": "v=0 offer",
        }
    )
    result = await client.receive_json()
    assert not result["success"]
    assert result["error"]["code"] == "unsupported"


async def test_console_unreachable(
    hass: HomeAssistant,
    door_entry: MockConfigEntry,
    protect_camera: Any,
    socket_enabled: None,
    hass_ws_client: Any,
) -> None:
    entity_id, _camera = protect_camera
    client = await hass_ws_client(hass)
    # Nothing listens on port 9 (discard) on localhost.
    with patch(WEBSOCKET_URL, return_value="ws://127.0.0.1:9/api/ws/webrtc/local"):
        await client.send_json_auto_id(
            {
                "type": WS_TYPE_WEBRTC_BOOTSTRAP,
                "entity_id": entity_id,
                "client_id": "client-5",
                "offer": "v=0 offer",
            }
        )
        result = await client.receive_json()
    assert not result["success"]
    assert result["error"]["code"] == "connection_failed"
    assert not door_entry.runtime_data.sessions._clients


async def test_requires_read_permission(
    hass: HomeAssistant,
    door_entry: MockConfigEntry,
    protect_camera: Any,
    hass_ws_client: Any,
    hass_admin_user: Any,
) -> None:
    entity_id, _camera = protect_camera
    hass_admin_user.groups = []
    hass_admin_user.mock_policy({"entities": {"entity_ids": {entity_id: False}}})
    client = await hass_ws_client(hass)
    await client.send_json_auto_id(
        {
            "type": WS_TYPE_WEBRTC_BOOTSTRAP,
            "entity_id": entity_id,
            "client_id": "client-6",
            "offer": "v=0 offer",
        }
    )
    result = await client.receive_json()
    assert not result["success"]
    assert result["error"]["code"] == "unauthorized"
