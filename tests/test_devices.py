"""Per-device card settings, the settings dialog's choices, ringtones, and waking devices."""

from __future__ import annotations

from collections.abc import Generator
from types import SimpleNamespace
from typing import Any
from unittest.mock import patch

import pytest

from homeassistant.core import HomeAssistant, ServiceCall
from homeassistant.helpers import device_registry as dr, entity_registry as er
from homeassistant.setup import async_setup_component
from homeassistant.util import dt as dt_util

from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    MockUser,
    async_mock_service,
)

from custom_components.unifi_protect_door_entry import devices as devices_module
from custom_components.unifi_protect_door_entry.const import DOMAIN

from .conftest import CAMERA_ID

CAMERA = "camera.front_doorbell"
RING = "event.front_doorbell_doorbell"
MOTION = "binary_sensor.front_doorbell_motion"
DEVICE_KEY = "browser-0123456789"
PANEL_SERVICE = "mobile_app_panel_0"
INTERACTIVE = "binary_sensor.panel_0_interactive"


@pytest.fixture(autouse=True)
def short_test_delays() -> Generator[None]:
    with (
        patch.object(devices_module, "TEST_SCREEN_OFF_TIMEOUT", 1.0),
        patch.object(devices_module, "TEST_SCREEN_OFF_SETTLE", 0.01),
        patch.object(devices_module, "TEST_SCREEN_ON_TIMEOUT", 1.0),
        patch.object(devices_module, "TEST_NO_SENSOR_DELAY", 0.01),
    ):
        yield


def add_companion_device(
    hass: HomeAssistant, name: str = "Panel 0", os_name: str = "Android"
) -> str:
    """A Home Assistant Companion app device. Returns its device id."""
    entry = MockConfigEntry(
        domain="mobile_app",
        data={"device_name": name, "os_name": os_name, "webhook_id": f"hook-{name}"},
    )
    entry.add_to_hass(hass)
    device = dr.async_get(hass).async_get_or_create(
        config_entry_id=entry.entry_id, identifiers={("mobile_app", f"id-{name}")}, name=name
    )
    return device.id


def add_interactive_sensor(hass: HomeAssistant, device_id: str, state: str = "on") -> None:
    entry_id = dr.async_get(hass).async_get(device_id).config_entry_id
    er.async_get(hass).async_get_or_create(
        "binary_sensor",
        "mobile_app",
        "hook-Panel 0_is_interactive",
        config_entry=hass.config_entries.async_get_entry(entry_id),
        device_id=device_id,
        suggested_object_id="panel_0_interactive",
    )
    hass.states.async_set(INTERACTIVE, state)


async def ws(hass_ws_client: Any, hass: HomeAssistant, **message: Any) -> dict[str, Any]:
    client = await hass_ws_client(hass)
    await client.send_json_auto_id(message)
    return await client.receive_json()


def panel_settings(device_id: str, **overrides: Any) -> dict[str, Any]:
    return {
        "auto_wake": True,
        "companion_device_id": device_id,
        "card_path": "/dashboard-entrance/0",
        "camera_entity_id": CAMERA,
    } | overrides


# Saving and getting settings.


async def test_save_and_get(
    hass: HomeAssistant, door_entry: MockConfigEntry, hass_ws_client: Any
) -> None:
    result = await ws(hass_ws_client, hass, type=f"{DOMAIN}/device/get", device_key=DEVICE_KEY)
    assert result["result"] == {
        "settings": None,
        "default_chime": {"ringtone_id": None, "repeat_times": 1, "volume": 100},
    }

    result = await ws(
        hass_ws_client,
        hass,
        type=f"{DOMAIN}/device/save",
        device_key=DEVICE_KEY,
        settings={
            "show_package_camera": True,
            "package_camera_position": "top-left",
            "chime": {"ringtone_id": "bbbb2222", "repeat_times": 3, "volume": 40},
            "idle_timeout": 300,
            "idle_return_path": "/ground-floor",
            "camera_entity_id": CAMERA,
            "unknown": "dropped",
        },
    )
    assert result["success"], result
    saved = result["result"]["settings"]
    assert saved["chime"] == {"ringtone_id": "bbbb2222", "repeat_times": 3, "volume": 40}
    assert saved["idle_timeout"] == 300
    assert saved["auto_wake"] is False
    assert "unknown" not in saved
    # show_package_camera, from an older card: the package camera at high quality.
    assert saved["package_camera"] == "high"
    assert "show_package_camera" not in saved
    assert saved["video_quality"] == "high"

    result = await ws(hass_ws_client, hass, type=f"{DOMAIN}/device/get", device_key=DEVICE_KEY)
    assert result["result"]["settings"] == saved


async def test_default_chime(
    hass: HomeAssistant, door_entry: MockConfigEntry, hass_ws_client: Any
) -> None:
    # A device without settings chimes as the doorbell's UniFi Chime rings, at full volume.
    result = await ws(
        hass_ws_client,
        hass,
        type=f"{DOMAIN}/device/get",
        device_key=DEVICE_KEY,
        camera_entity_id=CAMERA,
    )
    assert result["result"] == {
        "settings": None,
        "default_chime": {"ringtone_id": "bbbb2222", "repeat_times": 2, "volume": 100},
    }

    # Saved without a chime: no chime.
    result = await ws(
        hass_ws_client, hass, type=f"{DOMAIN}/device/save", device_key=DEVICE_KEY, settings={}
    )
    assert result["result"]["settings"]["chime"] == {
        "ringtone_id": None,
        "repeat_times": 1,
        "volume": 100,
    }


async def test_default_chime_needs_camera_access(
    hass: HomeAssistant,
    door_entry: MockConfigEntry,
    hass_ws_client: Any,
    hass_admin_user: MockUser,
) -> None:
    hass_admin_user.groups = []
    hass_admin_user.mock_policy({"entities": {"entity_ids": {"camera.other": True}}})
    result = await ws(
        hass_ws_client,
        hass,
        type=f"{DOMAIN}/device/get",
        device_key=DEVICE_KEY,
        camera_entity_id=CAMERA,
    )
    assert result["error"]["code"] == "unauthorized"


def _chimes_in_public_bootstrap(camera: SimpleNamespace, ringtone_id: str | None) -> None:
    """Like some consoles: the ring settings only in the public bootstrap."""
    camera.api.bootstrap.chimes = {
        "chime-1": SimpleNamespace(id="chime-1", name="Hall Chime", ring_settings=[]),
    }
    camera.api.has_public_bootstrap = True
    camera.api.public_bootstrap = SimpleNamespace(
        chimes={
            "chime-1": SimpleNamespace(
                id="chime-1",
                name="Hall Chime",
                ring_settings=[
                    SimpleNamespace(
                        camera_id=CAMERA_ID, ringtone_id=ringtone_id, repeat_times=3, volume=100
                    )
                ],
            ),
        }
    )


@pytest.mark.parametrize(
    ("ringtone_id", "expected"),
    [
        # A ringtone of null is the console's default ringtone.
        (None, "aaaa1111"),
        ("bbbb2222", "bbbb2222"),
    ],
)
async def test_default_chime_from_public_bootstrap(
    hass: HomeAssistant,
    door_entry: MockConfigEntry,
    protect_camera: tuple[str, SimpleNamespace],
    hass_ws_client: Any,
    ringtone_id: str | None,
    expected: str,
) -> None:
    _chimes_in_public_bootstrap(protect_camera[1], ringtone_id)

    result = await ws(
        hass_ws_client,
        hass,
        type=f"{DOMAIN}/device/get",
        device_key=DEVICE_KEY,
        camera_entity_id=CAMERA,
    )
    assert result["result"]["default_chime"] == {
        "ringtone_id": expected,
        "repeat_times": 3,
        "volume": 100,
    }

    result = await ws(hass_ws_client, hass, type=f"{DOMAIN}/device/options", camera_entity_id=CAMERA)
    assert result["result"]["chimes"] == [
        {"name": "Hall Chime", "ringtone_id": expected, "repeat_times": 3}
    ]


async def test_default_ringtone_flagged_by_console(
    hass: HomeAssistant,
    door_entry: MockConfigEntry,
    protect_camera: tuple[str, SimpleNamespace],
    hass_ws_client: Any,
) -> None:
    # The console's own default flag wins over a ringtone named "Default".
    camera = protect_camera[1]
    _chimes_in_public_bootstrap(camera, None)

    async def api_request(path: str) -> Any:
        return [
            {"id": "aaaa1111", "name": "Default"},
            {"id": "bbbb2222", "name": "45PH doorbell chime", "isDefault": True},
        ]

    camera.api.api_request = api_request
    result = await ws(
        hass_ws_client,
        hass,
        type=f"{DOMAIN}/device/get",
        device_key=DEVICE_KEY,
        camera_entity_id=CAMERA,
    )
    assert result["result"]["default_chime"]["ringtone_id"] == "bbbb2222"


async def test_default_chime_repeats_clamped(
    hass: HomeAssistant,
    door_entry: MockConfigEntry,
    protect_camera: tuple[str, SimpleNamespace],
    hass_ws_client: Any,
) -> None:
    chime = protect_camera[1].api.bootstrap.chimes["chime-1"]
    chime.ring_settings[0].repeat_times = 9
    result = await ws(
        hass_ws_client,
        hass,
        type=f"{DOMAIN}/device/get",
        device_key=DEVICE_KEY,
        camera_entity_id=CAMERA,
    )
    assert result["result"]["default_chime"]["repeat_times"] == 6


@pytest.mark.parametrize(
    ("old", "new"),
    [
        ({"type": "ringtone", "id": "bbbb2222", "name": "Traditional"}, "bbbb2222"),
        ({"type": "builtin", "id": "westminster", "name": ""}, None),
        ({"type": "file", "id": "/local/doorbell.mp3", "name": ""}, None),
        ({"type": "none", "id": "", "name": ""}, None),
    ],
)
async def test_chime_from_0_3(
    hass: HomeAssistant,
    protect_camera: Any,
    hass_storage: dict[str, Any],
    hass_ws_client: Any,
    old: dict[str, str],
    new: str | None,
) -> None:
    """Chimes saved by 0.3: only UniFi Protect ringtones are kept, played once at full volume."""
    hass_storage[f"{DOMAIN}.devices"] = {
        "version": 1,
        "minor_version": 1,
        "key": f"{DOMAIN}.devices",
        "data": {"devices": {DEVICE_KEY: {"idle_timeout": 60, "chime": old}}},
    }
    assert await async_setup_component(hass, "http", {})
    entry = MockConfigEntry(domain=DOMAIN, data={}, title="UniFi Protect Door Entry")
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)

    result = await ws(hass_ws_client, hass, type=f"{DOMAIN}/device/get", device_key=DEVICE_KEY)
    assert result["result"]["settings"]["chime"] == {
        "ringtone_id": new,
        "repeat_times": 1,
        "volume": 100,
    }
    assert result["result"]["settings"]["idle_timeout"] == 60

    # The old form is also accepted when saving, from a card that hasn't reloaded yet.
    result = await ws(
        hass_ws_client,
        hass,
        type=f"{DOMAIN}/device/save",
        device_key=DEVICE_KEY,
        settings={"chime": old},
    )
    assert result["result"]["settings"]["chime"]["ringtone_id"] == new


@pytest.mark.parametrize(
    "settings",
    [
        {"idle_return_path": "https://example.com"},
        {"idle_timeout": -1},
        {"package_camera_position": "middle"},
        {"video_quality": "ultra"},
        {"video_quality": "none"},
        {"package_camera": "ultra"},
        {"chime": {"ringtone_id": "../ringtones"}},
        {"chime": {"ringtone_id": "bbbb2222", "repeat_times": 0}},
        {"chime": {"ringtone_id": "bbbb2222", "repeat_times": 7}},
        {"chime": {"ringtone_id": "bbbb2222", "volume": 101}},
        {"chime": {"ringtone_id": "bbbb2222", "volume": -1}},
    ],
)
async def test_save_invalid(
    hass: HomeAssistant,
    door_entry: MockConfigEntry,
    hass_ws_client: Any,
    settings: dict[str, Any],
) -> None:
    result = await ws(
        hass_ws_client, hass, type=f"{DOMAIN}/device/save", device_key=DEVICE_KEY, settings=settings
    )
    assert not result["success"]


async def test_save_needs_camera_access(
    hass: HomeAssistant,
    door_entry: MockConfigEntry,
    hass_ws_client: Any,
    hass_admin_user: MockUser,
) -> None:
    hass_admin_user.groups = []
    hass_admin_user.mock_policy({"entities": {"entity_ids": {"camera.other": True}}})
    result = await ws(
        hass_ws_client,
        hass,
        type=f"{DOMAIN}/device/save",
        device_key=DEVICE_KEY,
        settings={"camera_entity_id": CAMERA},
    )
    assert result["error"]["code"] == "unauthorized"


# The settings dialog's choices, and ringtones.


async def test_options(
    hass: HomeAssistant, door_entry: MockConfigEntry, hass_ws_client: Any
) -> None:
    panel = add_companion_device(hass, "Panel 0")
    phone = add_companion_device(hass, "Sam's iPhone", "iOS")

    result = await ws(hass_ws_client, hass, type=f"{DOMAIN}/device/options", camera_entity_id=CAMERA)
    assert result["result"] == {
        # The doorbell's video channels, for the video quality choices.
        "video_channels": [{"id": 0, "name": None, "width": 1600, "height": 1200}],
        "ringtones": [
            {"id": "aaaa1111", "name": "Default"},
            {"id": "bbbb2222", "name": "45PH doorbell chime"},
        ],
        # Only the UniFi Chimes ringing for this doorbell.
        "chimes": [{"name": "Hall Chime", "ringtone_id": "bbbb2222", "repeat_times": 2}],
        "default_chime": {"ringtone_id": "bbbb2222", "repeat_times": 2, "volume": 100},
        "companion_devices": [
            {"id": panel, "name": "Panel 0", "android": True},
            {"id": phone, "name": "Sam's iPhone", "android": False},
        ],
    }


async def test_ringtone(
    hass: HomeAssistant, door_entry: MockConfigEntry, hass_client: Any
) -> None:
    client = await hass_client()
    response = await client.get(f"/api/{DOMAIN}/ringtone/{CAMERA}/bbbb2222")
    assert response.status == 200
    assert response.content_type == "audio/mpeg"
    assert await response.read() == b"ID3bbbb2222"

    response = await client.get(f"/api/{DOMAIN}/ringtone/{CAMERA}/cccc3333")
    assert response.status == 404


async def test_ringtone_needs_login(
    hass: HomeAssistant, door_entry: MockConfigEntry, hass_client_no_auth: Any
) -> None:
    client = await hass_client_no_auth()
    response = await client.get(f"/api/{DOMAIN}/ringtone/{CAMERA}/bbbb2222")
    assert response.status == 401


# Waking devices.


async def save(hass: HomeAssistant, entry: MockConfigEntry, settings: dict[str, Any]) -> None:
    entry.runtime_data.device_settings.async_save(DEVICE_KEY, settings)
    await hass.async_block_till_done()


def ring(hass: HomeAssistant, event_type: str = "ring") -> None:
    hass.states.async_set(RING, dt_util.utcnow().isoformat(), {"event_type": event_type})


async def test_ring_wakes_device(hass: HomeAssistant, door_entry: MockConfigEntry) -> None:
    calls = async_mock_service(hass, "notify", PANEL_SERVICE)
    panel = add_companion_device(hass)
    hass.states.async_set(RING, "unknown")
    await save(hass, door_entry, panel_settings(panel))

    ring(hass)
    await hass.async_block_till_done(wait_background_tasks=True)
    assert [call.data for call in calls] == [
        {"message": "command_screen_on"},
        {"message": "command_webview", "data": {"command": "/dashboard-entrance/0"}},
    ]

    # Not again straight away.
    ring(hass)
    await hass.async_block_till_done(wait_background_tasks=True)
    assert len(calls) == 2


@pytest.mark.parametrize(
    "settings",
    [
        {"auto_wake": False},
        {"companion_device_id": None},
        {"camera_entity_id": "camera.other"},
    ],
)
async def test_ring_doesnt_wake(
    hass: HomeAssistant, door_entry: MockConfigEntry, settings: dict[str, Any]
) -> None:
    calls = async_mock_service(hass, "notify", PANEL_SERVICE)
    panel = add_companion_device(hass)
    hass.states.async_set(RING, "unknown")
    await save(hass, door_entry, panel_settings(panel, **settings))
    ring(hass)
    await hass.async_block_till_done(wait_background_tasks=True)
    assert calls == []


async def test_ios_device_not_woken(hass: HomeAssistant, door_entry: MockConfigEntry) -> None:
    calls = async_mock_service(hass, "notify", "mobile_app_panel_0")
    phone = add_companion_device(hass, "Panel 0", "iOS")
    hass.states.async_set(RING, "unknown")
    await save(hass, door_entry, panel_settings(phone))
    ring(hass)
    await hass.async_block_till_done(wait_background_tasks=True)
    assert calls == []


async def test_motion_wakes_device(hass: HomeAssistant, door_entry: MockConfigEntry) -> None:
    calls = async_mock_service(hass, "notify", PANEL_SERVICE)
    panel = add_companion_device(hass)
    hass.states.async_set(MOTION, "off")
    await save(hass, door_entry, panel_settings(panel, auto_wake=False, wake_on_motion=True))

    hass.states.async_set(MOTION, "on")
    await hass.async_block_till_done(wait_background_tasks=True)
    assert [call.data["message"] for call in calls] == ["command_screen_on", "command_webview"]


async def test_settings_survive_reload(hass: HomeAssistant, door_entry: MockConfigEntry) -> None:
    calls = async_mock_service(hass, "notify", PANEL_SERVICE)
    panel = add_companion_device(hass)
    hass.states.async_set(RING, "unknown")
    await save(hass, door_entry, panel_settings(panel))
    assert await hass.config_entries.async_reload(door_entry.entry_id)
    await hass.async_block_till_done()

    ring(hass)
    await hass.async_block_till_done(wait_background_tasks=True)
    assert len(calls) == 2


# Checking auto-wake.


async def check_wake(hass: HomeAssistant, hass_ws_client: Any) -> list[dict[str, Any]]:
    """Run the check, turning the screen off when asked. Returns the messages."""
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": f"{DOMAIN}/device/check_wake", "device_key": DEVICE_KEY})
    assert (await client.receive_json())["success"]
    messages = []
    while True:
        event = (await client.receive_json())["event"]
        messages.append(event)
        if event.get("step") == "turn_off_screen" and hass.states.get(INTERACTIVE):
            hass.states.async_set(INTERACTIVE, "off")
        if event.get("done"):
            return messages


async def test_check_wake_passes(
    hass: HomeAssistant, door_entry: MockConfigEntry, hass_ws_client: Any
) -> None:
    panel = add_companion_device(hass)
    add_interactive_sensor(hass, panel)

    async def wake(call: ServiceCall) -> None:
        if call.data["message"] == "command_screen_on":
            hass.states.async_set(INTERACTIVE, "on")

    hass.services.async_register("notify", PANEL_SERVICE, wake)
    await save(hass, door_entry, panel_settings(panel))

    messages = await check_wake(hass, hass_ws_client)
    checks = {m["check"]: m["status"] for m in messages if "check" in m}
    assert checks == {
        "device": "ok",
        "notify": "ok",
        "card": "ok",
        "interactive": "ok",
        "test": "ok",
    }
    assert messages[-1]["ok"] is True
    saved = door_entry.runtime_data.device_settings.get(DEVICE_KEY)
    assert saved["last_wake_test"]["ok"] is True


async def test_check_wake_without_interactive_sensor(
    hass: HomeAssistant, door_entry: MockConfigEntry, hass_ws_client: Any
) -> None:
    calls = async_mock_service(hass, "notify", PANEL_SERVICE)
    panel = add_companion_device(hass)
    await save(hass, door_entry, panel_settings(panel))

    messages = await check_wake(hass, hass_ws_client)
    checks = {m["check"]: m["status"] for m in messages if "check" in m}
    assert checks["interactive"] == "warning"
    assert checks["test"] == "warning"
    assert len(calls) == 2


async def test_check_wake_not_android(
    hass: HomeAssistant, door_entry: MockConfigEntry, hass_ws_client: Any
) -> None:
    phone = add_companion_device(hass, "Panel 0", "iOS")
    await save(hass, door_entry, panel_settings(phone))
    messages = await check_wake(hass, hass_ws_client)
    assert messages[0] == {
        "check": "device",
        "status": "error",
        "message": "Panel 0 isn't an Android device. Only Android devices can be woken.",
    }
    assert messages[-1]["ok"] is False


async def test_check_wake_screen_doesnt_wake(
    hass: HomeAssistant, door_entry: MockConfigEntry, hass_ws_client: Any
) -> None:
    async_mock_service(hass, "notify", PANEL_SERVICE)
    panel = add_companion_device(hass)
    add_interactive_sensor(hass, panel)
    await save(hass, door_entry, panel_settings(panel))

    messages = await check_wake(hass, hass_ws_client)
    assert messages[-2]["check"] == "test"
    assert messages[-2]["status"] == "error"
    assert messages[-1]["ok"] is False


async def test_video_quality(
    hass: HomeAssistant, door_entry: MockConfigEntry, hass_ws_client: Any
) -> None:
    result = await ws(
        hass_ws_client,
        hass,
        type=f"{DOMAIN}/device/save",
        device_key=DEVICE_KEY,
        settings={"video_quality": "low", "package_camera": "high"},
    )
    saved = result["result"]["settings"]
    assert (saved["video_quality"], saved["package_camera"]) == ("low", "high")

    # Medium and low, from a test version of 0.5.0: they showed the main camera, so now high.
    result = await ws(
        hass_ws_client,
        hass,
        type=f"{DOMAIN}/device/save",
        device_key=DEVICE_KEY,
        settings={"package_camera": "medium"},
    )
    assert result["result"]["settings"]["package_camera"] == "high"

    # Defaults: the main camera at high quality, no package camera.
    result = await ws(
        hass_ws_client, hass, type=f"{DOMAIN}/device/save", device_key=DEVICE_KEY, settings={}
    )
    saved = result["result"]["settings"]
    assert (saved["video_quality"], saved["package_camera"]) == ("high", "none")


@pytest.mark.parametrize(("shown", "expected"), [(True, "high"), (False, "none")])
async def test_package_camera_saved_before_0_5(
    hass: HomeAssistant,
    protect_camera: Any,
    hass_storage: dict[str, Any],
    hass_ws_client: Any,
    shown: bool,
    expected: str,
) -> None:
    hass_storage[f"{DOMAIN}.devices"] = {
        "version": 1,
        "key": f"{DOMAIN}.devices",
        "data": {"devices": {DEVICE_KEY: {"show_package_camera": shown, "idle_timeout": 60}}},
    }
    assert await async_setup_component(hass, "http", {})
    entry = MockConfigEntry(domain=DOMAIN, data={}, title="UniFi Protect Door Entry", minor_version=2)
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()

    result = await ws(hass_ws_client, hass, type=f"{DOMAIN}/device/get", device_key=DEVICE_KEY)
    settings = result["result"]["settings"]
    assert settings["package_camera"] == expected
    assert "show_package_camera" not in settings
    assert settings["idle_timeout"] == 60
