"""Doors: the settings flow, NFC scans, releases, the checks that follow and the card's actions."""

from __future__ import annotations

from collections.abc import Awaitable, Callable, Generator
from dataclasses import dataclass, field
import asyncio
import sys
from types import SimpleNamespace
from typing import Any
from unittest.mock import patch

import pytest

from homeassistant.config_entries import SOURCE_RECONFIGURE, SOURCE_USER, ConfigSubentryData
from homeassistant.core import Context, HomeAssistant, ServiceCall
from homeassistant.data_entry_flow import FlowResultType
from homeassistant.exceptions import ServiceValidationError, Unauthorized
from homeassistant.helpers import device_registry as dr, entity_registry as er
from homeassistant.setup import async_setup_component
from homeassistant.util import dt as dt_util

from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    MockUser,
    async_capture_events,
    async_mock_service,
)

from custom_components.unifi_protect_door_entry import door as door_module
from custom_components.unifi_protect_door_entry.const import DOMAIN, EVENT_DOOR

CAMERA = "camera.front_doorbell"
NFC = "event.front_doorbell_nfc"
FINGERPRINT = "event.front_doorbell_fingerprint"
RELEASE = "switch.door_release"
PHONE = "mobile_app_phone"


@pytest.fixture(autouse=True)
def short_delays() -> Generator[None]:
    with (
        patch.object(door_module, "VERIFY_DELAY_SECONDS", 0.01),
        patch.object(door_module, "RELAY_GRACE_SECONDS", 0.1),
    ):
        yield


@dataclass
class FakeRelay:
    """A door release switch. Optionally with its own auto turn-off timer, or losing reports."""

    hass: HomeAssistant
    auto_off: float | None = None
    reports: bool = True
    calls: list[str] = field(default_factory=list)
    refreshes: int = 0
    _timer: asyncio.TimerHandle | None = None

    def install(self) -> None:
        async def turn_on(call: ServiceCall) -> None:
            self.calls.append("on")
            self._set("on")
            if self.auto_off is not None:
                if self._timer:
                    self._timer.cancel()
                self._timer = self.hass.loop.call_later(self.auto_off, self._timed_out)

        async def turn_off(call: ServiceCall) -> None:
            self.calls.append("off")
            self._set("off")

        async def refresh_value(call: ServiceCall) -> None:
            self.refreshes += 1
            if self.reports:
                state = self.hass.states.get(RELEASE)
                self.hass.states.async_set(RELEASE, state.state, force_update=True)

        self.hass.services.async_register("switch", "turn_on", turn_on)
        self.hass.services.async_register("switch", "turn_off", turn_off)
        self.hass.services.async_register("zwave_js", "refresh_value", refresh_value)
        self.hass.states.async_set(RELEASE, "off")

    def _timed_out(self) -> None:
        self.calls.append("relay timer")
        self._set("off")

    def _set(self, state: str) -> None:
        if self.reports:
            self.hass.states.async_set(RELEASE, state)


@pytest.fixture
def relay(hass: HomeAssistant) -> FakeRelay:
    relay = FakeRelay(hass)
    relay.install()
    return relay


@pytest.fixture
def notifications(hass: HomeAssistant) -> list[ServiceCall]:
    return async_mock_service(hass, "notify", PHONE)


@pytest.fixture
def door_events(hass: HomeAssistant) -> list[Any]:
    return async_capture_events(hass, EVENT_DOOR)


DoorFactory = Callable[..., Awaitable[MockConfigEntry]]


@pytest.fixture
def setup_door(hass: HomeAssistant, protect_camera: Any, relay: FakeRelay) -> DoorFactory:
    """Set up the integration with one door. Keyword arguments override its settings."""

    async def setup(**overrides: Any) -> MockConfigEntry:
        assert await async_setup_component(hass, "http", {})
        hass.states.async_set(NFC, "unknown")
        hass.states.async_set(FINGERPRINT, "unknown")
        data = {
            "name": "Front Door",
            "doorbell_device_id": doorbell_device_id(hass),
            "release_entity_id": RELEASE,
            "release_mode": "timer",
            "release_seconds": 0.2,
            "nfc_tags": ["04AAAA", "04CCCC"],
            "fingerprint_users": ["ulp-04AAAA", "ulp-04CCCC"],
            "notify_nfc": [PHONE],
            "notify_fingerprint": [PHONE],
            "notify_failure": [PHONE],
        } | overrides
        # An override of None removes the setting, as for a door set up by an older version.
        data = {key: value for key, value in data.items() if value is not None}
        entry = MockConfigEntry(
            domain=DOMAIN,
            data={},
            title="UniFi Protect Door Entry",
            minor_version=2,
            subentries_data=[
                ConfigSubentryData(
                    data=data,
                    subentry_type="door",
                    title=data["name"],
                    unique_id=data.get("doorbell_device_id"),
                )
            ],
        )
        entry.add_to_hass(hass)
        assert await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()
        return entry

    return setup


def doorbell_device_id(hass: HomeAssistant) -> str:
    """The doorbell's device, from the UniFi Protect integration."""
    return er.async_get(hass).async_get(CAMERA).device_id


def scan(
    hass: HomeAssistant,
    nfc_id: str,
    name: str = "",
    status: str = "ACTIVE",
    **attributes: Any,
) -> None:
    """A scan on the doorbell, as the UniFi Protect NFC event entity reports it."""
    hass.states.async_set(
        NFC,
        dt_util.utcnow().isoformat(),
        {
            "event_type": "scanned",
            "nfc_id": nfc_id,
            "full_name": name,
            "user_status": status,
            **attributes,
        },
    )


def make_zwave_relay(hass: HomeAssistant) -> None:
    """Make the door release a Z-Wave entity, so it's polled to confirm it's off."""
    hass.states.async_remove(RELEASE)
    entity = er.async_get(hass).async_get_or_create(
        "switch", "zwave_js", "relay", suggested_object_id="door_release"
    )
    assert entity.entity_id == RELEASE
    hass.states.async_set(RELEASE, "off")


def door_device(hass: HomeAssistant) -> dr.DeviceEntry:
    """The door's device: there's one door."""
    entry = hass.config_entries.async_entries(DOMAIN)[0]
    devices = dr.async_entries_for_config_entry(dr.async_get(hass), entry.entry_id)
    assert len(devices) == 1
    return devices[0]


async def settle(hass: HomeAssistant) -> None:
    await hass.async_block_till_done(wait_background_tasks=True)


def fingerprint(
    hass: HomeAssistant,
    ulp_id: str = "",
    name: str = "",
    status: str = "ACTIVE",
    event_type: str = "identified",
) -> None:
    """A fingerprint read on the doorbell, as the UniFi Protect fingerprint event entity reports it."""
    hass.states.async_set(
        FINGERPRINT,
        dt_util.utcnow().isoformat(),
        {"event_type": event_type, "ulp_id": ulp_id, "full_name": name, "user_status": status},
    )


def selector_options(
    result: dict[str, Any], key: str, section: str | None = None
) -> dict[str, str]:
    schema = result["data_schema"].schema
    if section is not None:
        schema = next(value for marker, value in schema.items() if marker == section).schema.schema
    for marker, selector in schema.items():
        if marker == key:
            return {
                option["value"] if isinstance(option, dict) else option: (
                    option["label"] if isinstance(option, dict) else option
                )
                for option in selector.config["options"]
            }
    raise KeyError(key)


def defaults(result: dict[str, Any]) -> dict[str, Any]:
    return {str(marker): marker.default() for marker in result["data_schema"].schema}


DOOR_STEP = {
    "release_entity_id": RELEASE,
    "release_mode": "relay",
    "release_seconds": 4.0,
}


def door_step(hass: HomeAssistant) -> dict[str, Any]:
    """The door step's input: DOOR_STEP, with the doorbell."""
    return {"doorbell_device_id": doorbell_device_id(hass)} | DOOR_STEP


# The settings flow.


async def test_add_door(
    hass: HomeAssistant,
    door_entry: MockConfigEntry,
    relay: FakeRelay,
    notifications: list[ServiceCall],
) -> None:
    # A phone with the Companion app, named after the phone; PHONE's has no config entry.
    MockConfigEntry(domain="mobile_app", data={"device_name": "Sam's Phone"}).add_to_hass(hass)
    async_mock_service(hass, "notify", "mobile_app_sam_s_phone")

    result = await hass.config_entries.subentries.async_init(
        (door_entry.entry_id, "door"), context={"source": SOURCE_USER}
    )
    assert result["type"] is FlowResultType.FORM
    assert result["step_id"] == "door"
    assert result["last_step"] is False

    result = await hass.config_entries.subentries.async_configure(result["flow_id"], door_step(hass))
    assert result["type"] is FlowResultType.FORM
    assert result["step_id"] == "access"
    assert result["last_step"] is False
    # Every registered tag, by who it's assigned to.
    tags = selector_options(result, "nfc_tags", "nfc")
    assert tags == {
        "04BBBB": "Alex Jones (04BBBB)",
        "04CCCC": "Former Tenant (04CCCC) - user not active in UniFi Protect",
        "04AAAA": "Sam Smith (04AAAA)",
    }
    assert list(tags) == ["04BBBB", "04CCCC", "04AAAA"]
    # Every user, who can have fingerprints registered.
    assert selector_options(result, "fingerprint_users", "fingerprint") == {
        "ulp-04BBBB": "Alex Jones",
        "ulp-04CCCC": "Former Tenant - not active in UniFi Protect",
        "ulp-04AAAA": "Sam Smith",
    }

    result = await hass.config_entries.subentries.async_configure(
        result["flow_id"],
        {"nfc": {"nfc_tags": ["04AAAA"]}, "fingerprint": {"fingerprint_users": ["ulp-04BBBB"]}},
    )
    assert result["type"] is FlowResultType.FORM
    assert result["step_id"] == "notifications"
    assert result["last_step"] is True
    # One dropdown per phone, named after it, notifying nothing to start with.
    assert defaults(result) == {PHONE: "none", "Sam's Phone": "none"}
    assert selector_options(result, PHONE) == {
        choice: choice for choice in ("none", "nfc", "fingerprint", "both")
    }

    result = await hass.config_entries.subentries.async_configure(
        result["flow_id"], {PHONE: "nfc", "Sam's Phone": "both"}
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    # Named after the doorbell by default.
    assert result["title"] == "Front Doorbell"
    assert result["data"] == {
        "name": "Front Doorbell",
        "doorbell_device_id": doorbell_device_id(hass),
        "release_entity_id": RELEASE,
        "release_mode": "relay",
        "release_seconds": 4,
        "nfc_tags": ["04AAAA"],
        "fingerprint_users": ["ulp-04BBBB"],
        "notify_nfc": [PHONE, "mobile_app_sam_s_phone"],
        "notify_fingerprint": ["mobile_app_sam_s_phone"],
        # Every phone told about entries is alerted if the release doesn't turn off.
        "notify_failure": [PHONE, "mobile_app_sam_s_phone"],
    }
    await hass.async_block_till_done()

    # The new door is running.
    doors = door_entry.runtime_data.doors
    assert [door.config.name for door in doors.values()] == ["Front Doorbell"]


async def test_add_door_without_fingerprint_reader(
    hass: HomeAssistant,
    door_entry: MockConfigEntry,
    relay: FakeRelay,
    notifications: list[ServiceCall],
) -> None:
    er.async_get(hass).async_remove(FINGERPRINT)
    result = await hass.config_entries.subentries.async_init(
        (door_entry.entry_id, "door"), context={"source": SOURCE_USER}
    )
    result = await hass.config_entries.subentries.async_configure(result["flow_id"], door_step(hass))
    assert [str(marker) for marker in result["data_schema"].schema] == ["nfc"]
    result = await hass.config_entries.subentries.async_configure(
        result["flow_id"], {"nfc": {"nfc_tags": ["04AAAA"]}}
    )
    assert selector_options(result, PHONE) == {"none": "none", "nfc": "nfc"}


async def test_add_door_lists_tags_added_since_startup(
    hass: HomeAssistant, door_entry: MockConfigEntry, protect_camera: Any, relay: FakeRelay
) -> None:
    # UniFi Protect only fetches the tags when it starts; this one was registered after.
    _entity_id, camera = protect_camera
    camera.api.console_nfc_tags.append(("04DDDD", "New Neighbour", "ACTIVE"))

    result = await hass.config_entries.subentries.async_init(
        (door_entry.entry_id, "door"), context={"source": SOURCE_USER}
    )
    result = await hass.config_entries.subentries.async_configure(result["flow_id"], door_step(hass))
    assert selector_options(result, "nfc_tags", "nfc")["04DDDD"] == "New Neighbour (04DDDD)"
    assert selector_options(result, "fingerprint_users", "fingerprint")["ulp-04DDDD"] == (
        "New Neighbour"
    )
    # UniFi Protect's own copy is updated too, so its NFC event entity knows who scans the tag.
    bootstrap = camera.api.bootstrap
    keyring = bootstrap.keyrings.by_registry_id("04DDDD")
    assert keyring is not None
    assert bootstrap.ulp_users.by_ulp_id(keyring.ulp_user).status == "ACTIVE"


async def test_add_door_tag_fetch_fails(
    hass: HomeAssistant, door_entry: MockConfigEntry, protect_camera: Any, relay: FakeRelay
) -> None:
    from uiprotect.exceptions import NotAuthorized

    _entity_id, camera = protect_camera
    camera.api.console_nfc_tags.append(("04DDDD", "New Neighbour", "ACTIVE"))
    camera.api.console_error = NotAuthorized("no access to keyrings")

    result = await hass.config_entries.subentries.async_init(
        (door_entry.entry_id, "door"), context={"source": SOURCE_USER}
    )
    result = await hass.config_entries.subentries.async_configure(result["flow_id"], door_step(hass))
    # The tags known when UniFi Protect started are still listed.
    assert result["step_id"] == "access"
    assert list(selector_options(result, "nfc_tags", "nfc")) == ["04BBBB", "04CCCC", "04AAAA"]


async def test_add_second_door_for_doorbell(
    hass: HomeAssistant, setup_door: DoorFactory
) -> None:
    entry = await setup_door()
    result = await hass.config_entries.subentries.async_init(
        (entry.entry_id, "door"), context={"source": SOURCE_USER}
    )
    result = await hass.config_entries.subentries.async_configure(result["flow_id"], door_step(hass))
    assert result["type"] is FlowResultType.FORM
    assert result["errors"] == {"doorbell_device_id": "already_configured"}


async def test_add_door_device_without_camera(
    hass: HomeAssistant, door_entry: MockConfigEntry, relay: FakeRelay
) -> None:
    other_entry = MockConfigEntry(domain="demo")
    other_entry.add_to_hass(hass)
    other = dr.async_get(hass).async_get_or_create(
        config_entry_id=other_entry.entry_id, identifiers={("demo", "chime")}
    )
    result = await hass.config_entries.subentries.async_init(
        (door_entry.entry_id, "door"), context={"source": SOURCE_USER}
    )
    result = await hass.config_entries.subentries.async_configure(
        result["flow_id"], door_step(hass) | {"doorbell_device_id": other.id}
    )
    assert result["errors"] == {"doorbell_device_id": "no_camera"}


async def test_add_door_protect_unavailable(
    hass: HomeAssistant, door_entry: MockConfigEntry, protect_camera: Any, relay: FakeRelay
) -> None:
    _entity_id, camera = protect_camera
    camera.api.is_public_only = True
    result = await hass.config_entries.subentries.async_init(
        (door_entry.entry_id, "door"), context={"source": SOURCE_USER}
    )
    result = await hass.config_entries.subentries.async_configure(
        result["flow_id"], door_step(hass)
    )
    assert result["errors"] == {"doorbell_device_id": "protect_unavailable"}


async def test_reconfigure_door(
    hass: HomeAssistant, setup_door: DoorFactory, notifications: list[ServiceCall]
) -> None:
    # 04ZZZZ and ulp-gone were selected, then removed from UniFi Protect.
    entry = await setup_door(
        nfc_tags=["04AAAA", "04ZZZZ"],
        fingerprint_users=["ulp-gone"],
        notify_nfc=[],
        notify_fingerprint=[PHONE],
        notify_failure=[PHONE],
    )
    subentry_id = next(iter(entry.subentries))
    old_door = entry.runtime_data.doors[subentry_id]

    result = await hass.config_entries.subentries.async_init(
        (entry.entry_id, "door"),
        context={"source": SOURCE_RECONFIGURE, "subentry_id": subentry_id},
    )
    assert result["step_id"] == "door"
    result = await hass.config_entries.subentries.async_configure(
        result["flow_id"], door_step(hass) | {"name": "Front Door", "release_seconds": 5}
    )
    assert result["step_id"] == "access"
    # Removed tags and users are still listed while selected, so they can be deselected.
    assert selector_options(result, "nfc_tags", "nfc")["04ZZZZ"] == (
        "04ZZZZ - no longer in UniFi Protect"
    )
    assert selector_options(result, "fingerprint_users", "fingerprint")["ulp-gone"] == (
        "ulp-gone - no longer in UniFi Protect"
    )

    result = await hass.config_entries.subentries.async_configure(
        result["flow_id"],
        {"nfc": {"nfc_tags": ["04AAAA", "04BBBB"]}, "fingerprint": {"fingerprint_users": []}},
    )
    assert result["step_id"] == "notifications"
    assert defaults(result) == {PHONE: "fingerprint"}
    result = await hass.config_entries.subentries.async_configure(
        result["flow_id"], {PHONE: "none"}
    )
    assert result["type"] is FlowResultType.ABORT
    assert result["reason"] == "reconfigure_successful"
    await hass.async_block_till_done()

    subentry = entry.subentries[subentry_id]
    assert subentry.data["release_mode"] == "relay"
    assert subentry.data["release_seconds"] == 5
    assert subentry.data["nfc_tags"] == ["04AAAA", "04BBBB"]
    assert subentry.data["fingerprint_users"] == []
    assert subentry.data["notify_nfc"] == subentry.data["notify_failure"] == []
    # The door was restarted with its new settings.
    door = entry.runtime_data.doors[subentry_id]
    assert door is not old_door
    assert door.config.nfc_tags == {"04AAAA", "04BBBB"}


async def test_door_from_0_2(
    hass: HomeAssistant,
    setup_door: DoorFactory,
    relay: FakeRelay,
    notifications: list[ServiceCall],
) -> None:
    """Doors set up by 0.2 had one list of phones: told about NFC entries and failures."""
    entry = await setup_door(
        notify_nfc=None,
        notify_fingerprint=None,
        notify_failure=None,
        fingerprint_users=None,
        notify_services=[PHONE],
    )
    door = next(iter(entry.runtime_data.doors.values()))
    assert door.config.notify_nfc == door.config.notify_failure == (PHONE,)
    assert door.config.notify_fingerprint == ()

    subentry_id = next(iter(entry.subentries))
    result = await hass.config_entries.subentries.async_init(
        (entry.entry_id, "door"),
        context={"source": SOURCE_RECONFIGURE, "subentry_id": subentry_id},
    )
    result = await hass.config_entries.subentries.async_configure(
        result["flow_id"], door_step(hass) | {"name": "Front Door"}
    )
    result = await hass.config_entries.subentries.async_configure(
        result["flow_id"],
        {"nfc": {"nfc_tags": ["04AAAA"]}, "fingerprint": {"fingerprint_users": []}},
    )
    assert defaults(result) == {PHONE: "nfc"}
    result = await hass.config_entries.subentries.async_configure(
        result["flow_id"], {PHONE: "nfc"}
    )
    data = entry.subentries[subentry_id].data
    assert "notify_services" not in data
    assert data["notify_nfc"] == data["notify_failure"] == [PHONE]


# NFC scans.


async def test_scan_releases_door_timer_mode(
    hass: HomeAssistant,
    setup_door: DoorFactory,
    relay: FakeRelay,
    notifications: list[ServiceCall],
    door_events: list[Any],
) -> None:
    await setup_door()
    scan(hass, "04AAAA", "Sam Smith")
    await settle(hass)

    # Home Assistant ended the release after the release time.
    assert relay.calls == ["on", "off"]
    assert hass.states.get(RELEASE).state == "off"
    assert [event.data["type"] for event in door_events] == ["released"]
    assert door_events[0].data | {} == {
        "type": "released",
        "door": "Front Door",
        "door_device_id": door_device(hass).id,
        "camera_entity_id": CAMERA,
        "release_entity_id": RELEASE,
        "method": "nfc",
        "name": "Sam Smith",
        "nfc_id": "04AAAA",
    }
    assert [call.data["message"] for call in notifications] == [
        "Sam Smith opened the door with an NFC tag."
    ]
    assert notifications[0].data["title"] == "Front Door"


async def test_scan_relay_mode_relay_ends_release(
    hass: HomeAssistant, setup_door: DoorFactory, relay: FakeRelay
) -> None:
    relay.auto_off = 0.1
    await setup_door(release_mode="relay", release_seconds=0.1)
    scan(hass, "04AAAA", "Sam Smith")
    await settle(hass)

    # The relay's timer ended it: Home Assistant didn't turn it off.
    assert relay.calls == ["on", "relay timer"]


async def test_scan_relay_mode_relay_doesnt_end_release(
    hass: HomeAssistant, setup_door: DoorFactory, relay: FakeRelay
) -> None:
    await setup_door(release_mode="relay", release_seconds=0.1)
    scan(hass, "04AAAA", "Sam Smith")
    await settle(hass)

    # No relay timer: Home Assistant turned it off after the grace time.
    assert relay.calls == ["on", "off"]
    assert hass.states.get(RELEASE).state == "off"


@pytest.mark.parametrize(
    ("nfc_id", "name", "status", "reason"),
    [
        ("04BBBB", "Alex Jones", "ACTIVE", "not_allowed"),
        ("04FFFF", "", "", "not_allowed"),
        # Selected, but the user is no longer active in UniFi Protect, or the tag was removed.
        ("04CCCC", "Former Tenant", "DEACTIVATED", "user_not_active"),
        ("04CCCC", "", "", "user_not_active"),
    ],
)
async def test_scan_refused(
    hass: HomeAssistant,
    setup_door: DoorFactory,
    relay: FakeRelay,
    notifications: list[ServiceCall],
    door_events: list[Any],
    nfc_id: str,
    name: str,
    status: str,
    reason: str,
) -> None:
    await setup_door()
    scan(hass, nfc_id, name, status)
    await settle(hass)

    assert relay.calls == []
    assert notifications == []
    assert [(event.data["type"], event.data["reason"]) for event in door_events] == [
        ("refused", reason)
    ]


async def test_not_a_scan(
    hass: HomeAssistant, setup_door: DoorFactory, relay: FakeRelay
) -> None:
    await setup_door()
    # Restored at startup, coming back from unavailable, or not a scan: none release the door.
    scan(hass, "04AAAA", "Sam Smith", restored=True)
    await settle(hass)
    hass.states.async_set(NFC, "unavailable")
    scan(hass, "04AAAA", "Sam Smith")
    await settle(hass)
    hass.states.async_set(NFC, dt_util.utcnow().isoformat(), {"event_type": "other"})
    await settle(hass)

    assert relay.calls == []


async def test_rescan_restarts_release(
    hass: HomeAssistant, setup_door: DoorFactory, relay: FakeRelay
) -> None:
    await setup_door(release_seconds=0.3)
    scan(hass, "04AAAA", "Sam Smith")
    await asyncio.sleep(0.15)
    scan(hass, "04AAAA", "Sam Smith")
    await asyncio.sleep(0.2)
    # 0.35 s after the first scan, but only 0.2 s after the second: still released.
    assert relay.calls == ["on", "on"]
    assert hass.states.get(RELEASE).state == "on"
    await settle(hass)
    assert relay.calls == ["on", "on", "off"]


async def test_zwave_release_confirmed(
    hass: HomeAssistant, setup_door: DoorFactory, relay: FakeRelay
) -> None:
    make_zwave_relay(hass)
    await setup_door()
    scan(hass, "04AAAA", "Sam Smith")
    await settle(hass)

    # Polled once, and the relay's report confirmed it's off.
    assert relay.refreshes == 1
    assert relay.calls == ["on", "off"]


async def test_zwave_release_not_confirmed(
    hass: HomeAssistant,
    setup_door: DoorFactory,
    relay: FakeRelay,
    notifications: list[ServiceCall],
    door_events: list[Any],
) -> None:
    make_zwave_relay(hass)
    await setup_door()
    relay.reports = False
    scan(hass, "04AAAA", "Sam Smith")
    await settle(hass)

    # Turned off after the release time, then again after each of the three failed checks.
    assert relay.calls == ["on", "off", "off", "off", "off"]
    assert relay.refreshes == 3
    assert [event.data["type"] for event in door_events] == ["released", "release_failed"]
    critical = notifications[-1]
    assert critical.data["message"] == (
        "The door release didn't confirm it turned off. Check the door."
    )
    assert critical.data["data"]["push"]["sound"]["critical"] == 1


async def test_no_nfc_entity(
    hass: HomeAssistant,
    setup_door: DoorFactory,
    relay: FakeRelay,
    caplog: pytest.LogCaptureFixture,
) -> None:
    er.async_get(hass).async_remove(NFC)
    await setup_door()
    assert "has no nfc event entity" in caplog.text


async def test_unload_during_release_turns_off(
    hass: HomeAssistant, setup_door: DoorFactory, relay: FakeRelay
) -> None:
    entry = await setup_door(release_seconds=10)
    scan(hass, "04AAAA", "Sam Smith")
    await asyncio.sleep(0.05)
    assert hass.states.get(RELEASE).state == "on"

    assert await hass.config_entries.async_unload(entry.entry_id)
    assert hass.states.get(RELEASE).state == "off"


# Watching the door release.


async def test_outside_release_ended(
    hass: HomeAssistant,
    setup_door: DoorFactory,
    relay: FakeRelay,
    door_events: list[Any],
) -> None:
    await setup_door()
    # Turned on from a dashboard or an automation: ended after the release time.
    await hass.services.async_call("switch", "turn_on", {"entity_id": RELEASE}, blocking=True)
    await settle(hass)
    assert relay.calls == ["on", "off"]
    assert hass.states.get(RELEASE).state == "off"
    assert door_events == []


async def test_outside_release_relay_mode(
    hass: HomeAssistant, setup_door: DoorFactory, relay: FakeRelay
) -> None:
    relay.auto_off = 0.1
    await setup_door(release_mode="relay", release_seconds=0.1)
    await hass.services.async_call("switch", "turn_on", {"entity_id": RELEASE}, blocking=True)
    await settle(hass)
    # The relay's timer ended it.
    assert relay.calls == ["on", "relay timer"]


async def test_release_found_on_is_ended(
    hass: HomeAssistant, setup_door: DoorFactory, relay: FakeRelay
) -> None:
    # On when the integration starts, for example after a restart during a release.
    hass.states.async_set(RELEASE, "on")
    await setup_door()
    await settle(hass)
    assert relay.calls == ["off"]

    # Coming back on from unavailable.
    hass.states.async_set(RELEASE, "unavailable")
    hass.states.async_set(RELEASE, "on")
    await settle(hass)
    assert relay.calls == ["off", "off"]


async def test_outside_release_not_confirmed(
    hass: HomeAssistant,
    setup_door: DoorFactory,
    relay: FakeRelay,
    notifications: list[ServiceCall],
) -> None:
    make_zwave_relay(hass)
    await setup_door()
    relay.reports = False
    hass.states.async_set(RELEASE, "on")
    await settle(hass)
    assert relay.calls == ["off", "off", "off", "off"]
    assert notifications[-1].data["data"]["push"]["sound"]["critical"] == 1


async def test_own_release_not_ended_twice(
    hass: HomeAssistant, setup_door: DoorFactory, relay: FakeRelay
) -> None:
    await setup_door(release_seconds=0.3)
    await hass.services.async_call(
        DOMAIN, "release_door", {"camera_entity_id": CAMERA}, blocking=True
    )
    await asyncio.sleep(0.15)
    # Not taken for an outside release: still released for the release time.
    assert relay.calls == ["on"]
    await settle(hass)
    assert relay.calls == ["on", "off"]


@pytest.fixture
def config_writes(hass: HomeAssistant) -> list[ServiceCall]:
    return async_mock_service(hass, "zwave_js", "set_config_parameter")


async def test_relay_timer_restarted(
    hass: HomeAssistant,
    setup_door: DoorFactory,
    relay: FakeRelay,
    config_writes: list[ServiceCall],
) -> None:
    make_zwave_relay(hass)
    await setup_door(relay_timer_parameter=2)
    with patch.object(door_module, "zwave_config_value", return_value=4) as read:
        await hass.services.async_call(
            DOMAIN, "release_door", {"camera_entity_id": CAMERA}, blocking=True
        )
        await hass.services.async_call(
            DOMAIN, "end_door_release", {"camera_entity_id": CAMERA}, blocking=True
        )
        await settle(hass)

    read.assert_called_once_with(hass, RELEASE, 2)
    assert [call.data for call in config_writes] == [
        {"entity_id": RELEASE, "parameter": 2, "value": 4}
    ]


async def test_relay_timer_not_set(
    hass: HomeAssistant,
    setup_door: DoorFactory,
    relay: FakeRelay,
    config_writes: list[ServiceCall],
) -> None:
    make_zwave_relay(hass)
    await setup_door()
    scan(hass, "04AAAA", "Sam Smith")
    await settle(hass)
    assert relay.calls == ["on", "off"]
    assert config_writes == []


async def test_relay_timer_unreadable(
    hass: HomeAssistant,
    setup_door: DoorFactory,
    relay: FakeRelay,
    config_writes: list[ServiceCall],
    caplog: pytest.LogCaptureFixture,
) -> None:
    await setup_door(relay_timer_parameter=2)
    scan(hass, "04AAAA", "Sam Smith")
    await settle(hass)
    # Not a Z-Wave JS entity: the door still works, and the reason is logged.
    assert relay.calls == ["on", "off"]
    assert config_writes == []
    assert "can't restart the relay's timer" in caplog.text
    assert "isn't a Z-Wave JS entity" in caplog.text


def test_zwave_config_value(hass: HomeAssistant) -> None:
    make_zwave_relay(hass)

    def value(prop: int, key: int | None, current: Any) -> SimpleNamespace:
        return SimpleNamespace(property_=prop, property_key=key, value=current)

    node = SimpleNamespace(
        get_configuration_values=lambda: {
            "7-112-0-1": value(1, None, 0),
            "7-112-0-2-255": value(2, 255, 9),
            "7-112-0-2": value(2, None, 4),
            "7-112-0-3": value(3, None, None),
        }
    )
    helpers = SimpleNamespace(async_get_node_from_entity_id=lambda hass, entity_id: node)
    with patch.dict(
        sys.modules,
        {
            "homeassistant.components.zwave_js": SimpleNamespace(helpers=helpers),
            "homeassistant.components.zwave_js.helpers": helpers,
        },
    ):
        assert door_module.zwave_config_value(hass, RELEASE, 2) == 4
        with pytest.raises(ValueError, match="no value yet"):
            door_module.zwave_config_value(hass, RELEASE, 3)
        with pytest.raises(ValueError, match="no configuration parameter 9"):
            door_module.zwave_config_value(hass, RELEASE, 9)


async def test_relay_timer_parameter_setting(
    hass: HomeAssistant, setup_door: DoorFactory, notifications: list[ServiceCall]
) -> None:
    entry = await setup_door()
    subentry_id = next(iter(entry.subentries))

    async def reconfigure(door_step: dict[str, Any]) -> dict[str, Any]:
        result = await hass.config_entries.subentries.async_init(
            (entry.entry_id, "door"),
            context={"source": SOURCE_RECONFIGURE, "subentry_id": subentry_id},
        )
        result = await hass.config_entries.subentries.async_configure(
            result["flow_id"], door_step
        )
        result = await hass.config_entries.subentries.async_configure(
            result["flow_id"],
            {"nfc": {"nfc_tags": ["04AAAA"]}, "fingerprint": {"fingerprint_users": []}},
        )
        await hass.config_entries.subentries.async_configure(result["flow_id"], {PHONE: "nfc"})
        await hass.async_block_till_done()
        return entry.subentries[subentry_id].data

    data = await reconfigure(door_step(hass) | {"name": "Front Door", "relay_timer_parameter": 2.0})
    assert data["relay_timer_parameter"] == 2
    assert entry.runtime_data.doors[subentry_id].config.relay_timer_parameter == 2
    # Cleared.
    data = await reconfigure(door_step(hass) | {"name": "Front Door"})
    assert "relay_timer_parameter" not in data


# Fingerprints.


async def test_fingerprint_releases_door(
    hass: HomeAssistant,
    setup_door: DoorFactory,
    relay: FakeRelay,
    notifications: list[ServiceCall],
    door_events: list[Any],
) -> None:
    await setup_door(notify_nfc=[])
    fingerprint(hass, "ulp-04AAAA", "Sam Smith")
    await settle(hass)

    assert relay.calls == ["on", "off"]
    assert door_events[0].data["method"] == "fingerprint"
    assert door_events[0].data["ulp_id"] == "ulp-04AAAA"
    assert [call.data["message"] for call in notifications] == [
        "Sam Smith opened the door with their fingerprint."
    ]


async def test_fingerprint_notifications_separate(
    hass: HomeAssistant,
    setup_door: DoorFactory,
    relay: FakeRelay,
    notifications: list[ServiceCall],
) -> None:
    await setup_door(notify_fingerprint=[])
    fingerprint(hass, "ulp-04AAAA", "Sam Smith")
    await settle(hass)
    assert relay.calls == ["on", "off"]
    assert notifications == []


@pytest.mark.parametrize(
    ("ulp_id", "name", "status", "event_type", "reason"),
    [
        ("ulp-04BBBB", "Alex Jones", "ACTIVE", "identified", "not_allowed"),
        ("ulp-04CCCC", "Former Tenant", "DEACTIVATED", "identified", "user_not_active"),
        ("", "", "", "not_identified", "not_identified"),
    ],
)
async def test_fingerprint_refused(
    hass: HomeAssistant,
    setup_door: DoorFactory,
    relay: FakeRelay,
    door_events: list[Any],
    ulp_id: str,
    name: str,
    status: str,
    event_type: str,
    reason: str,
) -> None:
    await setup_door()
    fingerprint(hass, ulp_id, name, status, event_type)
    await settle(hass)

    assert relay.calls == []
    assert [(event.data["type"], event.data["reason"]) for event in door_events] == [
        ("refused", reason)
    ]


async def test_no_fingerprints_selected_ignores_reader(
    hass: HomeAssistant, setup_door: DoorFactory, relay: FakeRelay, door_events: list[Any]
) -> None:
    await setup_door(fingerprint_users=[])
    fingerprint(hass, "ulp-04AAAA", "Sam Smith")
    await settle(hass)
    assert relay.calls == []
    assert door_events == []


# The card's actions.


async def test_release_door_action(
    hass: HomeAssistant,
    setup_door: DoorFactory,
    relay: FakeRelay,
    notifications: list[ServiceCall],
    door_events: list[Any],
    hass_admin_user: MockUser,
) -> None:
    await setup_door()
    await hass.services.async_call(
        DOMAIN,
        "release_door",
        {"camera_entity_id": CAMERA},
        blocking=True,
        context=Context(user_id=hass_admin_user.id),
    )
    # Returns once released; the release ends in the background.
    assert hass.states.get(RELEASE).state == "on"
    await settle(hass)
    assert relay.calls == ["on", "off"]
    assert door_events[0].data["method"] == "action"
    assert door_events[0].data["name"] == hass_admin_user.name
    # Only NFC releases notify.
    assert notifications == []


async def test_end_door_release_action(
    hass: HomeAssistant, setup_door: DoorFactory, relay: FakeRelay
) -> None:
    await setup_door(release_seconds=10)
    await hass.services.async_call(
        DOMAIN, "release_door", {"camera_entity_id": CAMERA}, blocking=True
    )
    await hass.services.async_call(
        DOMAIN, "end_door_release", {"camera_entity_id": CAMERA}, blocking=True
    )
    assert hass.states.get(RELEASE).state == "off"
    await settle(hass)
    # The release time's turn-off was cancelled.
    assert relay.calls == ["on", "off"]


async def test_action_door_not_configured(
    hass: HomeAssistant, setup_door: DoorFactory
) -> None:
    await setup_door()
    with pytest.raises(ServiceValidationError) as err:
        await hass.services.async_call(
            DOMAIN, "release_door", {"camera_entity_id": "camera.other"}, blocking=True
        )
    # The card falls back to switching the door release itself on this.
    assert err.value.translation_key == "door_not_configured"


async def test_action_needs_control_of_release(
    hass: HomeAssistant,
    setup_door: DoorFactory,
    relay: FakeRelay,
    hass_read_only_user: MockUser,
) -> None:
    await setup_door()
    with pytest.raises(Unauthorized):
        await hass.services.async_call(
            DOMAIN,
            "release_door",
            {"camera_entity_id": CAMERA},
            blocking=True,
            context=Context(user_id=hass_read_only_user.id),
        )
    assert relay.calls == []


# Doors as devices, and doors set up before 0.5.0 (with the doorbell's camera entity).


async def test_door_device(hass: HomeAssistant, setup_door: DoorFactory) -> None:
    entry = await setup_door()
    device = door_device(hass)
    subentry_id = next(iter(entry.subentries))
    assert device.name == "Front Door"
    # Shown under its name on the integration's page.
    assert device.model == "Door entry · via Front Doorbell"
    assert device.identifiers == {(DOMAIN, subentry_id)}
    assert device.config_entry_id == entry.entry_id
    assert device.config_subentry_id == subentry_id
    # Connected via the doorbell.
    assert device.via_device_id == doorbell_device_id(hass)
    assert entry.runtime_data.doors[subentry_id].device_id == device.id

    # Removing the door removes its device.
    assert hass.config_entries.async_remove_subentry(entry, subentry_id)
    await hass.async_block_till_done()
    assert dr.async_get(hass).async_get(device.id) is None


async def test_release_door_by_device(
    hass: HomeAssistant, setup_door: DoorFactory, relay: FakeRelay
) -> None:
    await setup_door()
    # The door's device, or its doorbell's.
    for device_id in (door_device(hass).id, doorbell_device_id(hass)):
        relay.calls.clear()
        await hass.services.async_call(DOMAIN, "release_door", {"door": device_id}, blocking=True)
        await settle(hass)
        assert relay.calls == ["on", "off"]

    with pytest.raises(ServiceValidationError) as err:
        await hass.services.async_call(DOMAIN, "release_door", {"door": "nope"}, blocking=True)
    assert err.value.translation_key == "door_not_configured"


def test_doorbell_camera_entity_id(hass: HomeAssistant) -> None:
    """A doorbell's main camera entity: enabled, secure and highest quality, not the package one."""
    from custom_components.unifi_protect_door_entry.protect import (
        async_get_doorbell_camera_entity_id,
    )

    entry = MockConfigEntry(domain="unifiprotect")
    entry.add_to_hass(hass)
    device = dr.async_get(hass).async_get_or_create(
        config_entry_id=entry.entry_id, identifiers={("unifiprotect", "mac")}
    )
    registry = er.async_get(hass)
    assert async_get_doorbell_camera_entity_id(hass, device.id) is None

    def camera(unique_id: str, *, disabled: bool = False) -> str:
        return registry.async_get_or_create(
            "camera",
            "unifiprotect",
            unique_id,
            config_entry=entry,
            device_id=device.id,
            disabled_by=er.RegistryEntryDisabler.INTEGRATION if disabled else None,
        ).entity_id

    package = camera("AABBCCDDEEFF_3")
    assert async_get_doorbell_camera_entity_id(hass, device.id) == package
    medium = camera("AABBCCDDEEFF_1")
    assert async_get_doorbell_camera_entity_id(hass, device.id) == medium
    # Enabled, rather than higher quality.
    high = camera("AABBCCDDEEFF_0", disabled=True)
    assert async_get_doorbell_camera_entity_id(hass, device.id) == medium
    # Secure, rather than higher quality.
    camera("AABBCCDDEEFF_0_insecure")
    assert async_get_doorbell_camera_entity_id(hass, device.id) == medium
    registry.async_update_entity(high, disabled_by=None)
    assert async_get_doorbell_camera_entity_id(hass, device.id) == high
    registry.async_get_or_create(
        "event", "unifiprotect", "AABBCCDDEEFF_doorbell", config_entry=entry, device_id=device.id
    )
    assert async_get_doorbell_camera_entity_id(hass, device.id) == high


LEGACY_DOOR = {
    "name": "Front Door",
    "camera_entity_id": CAMERA,
    "release_entity_id": RELEASE,
    "release_mode": "timer",
    "release_seconds": 0.2,
    "nfc_tags": ["04AAAA"],
    "notify_nfc": [PHONE],
    "notify_failure": [PHONE],
}


async def setup_legacy_door(hass: HomeAssistant, data: dict[str, Any]) -> MockConfigEntry:
    assert await async_setup_component(hass, "http", {})
    hass.states.async_set(NFC, "unknown")
    entry = MockConfigEntry(
        domain=DOMAIN,
        data={},
        title="UniFi Protect Door Entry",
        version=1,
        minor_version=1,
        subentries_data=[
            ConfigSubentryData(
                data=data, subentry_type="door", title=data["name"], unique_id=data["camera_entity_id"]
            )
        ],
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


async def test_migrate_door_to_doorbell_device(
    hass: HomeAssistant,
    protect_camera: Any,
    relay: FakeRelay,
    notifications: list[ServiceCall],
) -> None:
    entry = await setup_legacy_door(hass, LEGACY_DOOR)
    assert entry.minor_version == 2
    subentry = next(iter(entry.subentries.values()))
    expected = {key: value for key, value in LEGACY_DOOR.items() if key != "camera_entity_id"}
    assert subentry.data == expected | {"doorbell_device_id": doorbell_device_id(hass)}
    assert subentry.unique_id == doorbell_device_id(hass)

    # The door still works: the card's action with the camera entity, and NFC tags.
    door = entry.runtime_data.doors[subentry.subentry_id]
    assert door.config.camera_entity_id == CAMERA
    await hass.services.async_call(
        DOMAIN, "release_door", {"camera_entity_id": CAMERA}, blocking=True
    )
    await settle(hass)
    assert relay.calls == ["on", "off"]
    scan(hass, "04AAAA", "Sam Smith")
    await settle(hass)
    assert relay.calls == ["on", "off", "on", "off"]


async def test_migrate_door_camera_gone(
    hass: HomeAssistant,
    protect_camera: Any,
    relay: FakeRelay,
    notifications: list[ServiceCall],
) -> None:
    """A door whose camera entity can't be found keeps it, and can be reconfigured."""
    entry = await setup_legacy_door(hass, LEGACY_DOOR | {"camera_entity_id": "camera.gone"})
    assert entry.minor_version == 2
    subentry = next(iter(entry.subentries.values()))
    assert subentry.data["camera_entity_id"] == "camera.gone"
    assert "doorbell_device_id" not in subentry.data
    door = entry.runtime_data.doors[subentry.subentry_id]
    assert door.config.camera_entity_id == "camera.gone"
    assert door_device(hass).via_device_id is None
    assert door_device(hass).model == "Door entry"

    result = await hass.config_entries.subentries.async_init(
        (entry.entry_id, "door"),
        context={"source": SOURCE_RECONFIGURE, "subentry_id": subentry.subentry_id},
    )
    assert result["step_id"] == "door"
    result = await hass.config_entries.subentries.async_configure(
        result["flow_id"], door_step(hass) | {"name": "Front Door"}
    )
    result = await hass.config_entries.subentries.async_configure(
        result["flow_id"],
        {"nfc": {"nfc_tags": ["04AAAA"]}, "fingerprint": {"fingerprint_users": []}},
    )
    result = await hass.config_entries.subentries.async_configure(
        result["flow_id"], {PHONE: "nfc"}
    )
    assert result["reason"] == "reconfigure_successful"
    await hass.async_block_till_done()
    subentry = entry.subentries[subentry.subentry_id]
    assert "camera_entity_id" not in subentry.data
    assert subentry.data["doorbell_device_id"] == doorbell_device_id(hass)
    assert subentry.unique_id == doorbell_device_id(hass)
    assert door_device(hass).via_device_id == doorbell_device_id(hass)


async def test_reconfigure_suggests_doorbell(
    hass: HomeAssistant, setup_door: DoorFactory
) -> None:
    entry = await setup_door()
    result = await hass.config_entries.subentries.async_init(
        (entry.entry_id, "door"),
        context={"source": SOURCE_RECONFIGURE, "subentry_id": next(iter(entry.subentries))},
    )
    suggested = {
        str(marker): (marker.description or {}).get("suggested_value")
        for marker in result["data_schema"].schema
    }
    assert suggested["doorbell_device_id"] == doorbell_device_id(hass)


# The card's door.


async def test_ws_door_get(
    hass: HomeAssistant,
    setup_door: DoorFactory,
    hass_ws_client: Any,
    hass_admin_user: MockUser,
) -> None:
    await setup_door()
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": f"{DOMAIN}/door/get", "device_id": door_device(hass).id})
    response = await client.receive_json()
    assert response["success"], response
    assert response["result"] == {
        "name": "Front Door",
        "camera_entity_id": CAMERA,
        "release_entity_id": RELEASE,
    }

    # Only a door's device: not its doorbell's.
    await client.send_json_auto_id(
        {"type": f"{DOMAIN}/door/get", "device_id": doorbell_device_id(hass)}
    )
    response = await client.receive_json()
    assert response["error"]["code"] == "door_not_found"

    # The user must be allowed to see the doorbell's camera.
    hass_admin_user.groups = []
    hass_admin_user.mock_policy({"entities": {"entity_ids": {RELEASE: True}}})
    await client.send_json_auto_id({"type": f"{DOMAIN}/door/get", "device_id": door_device(hass).id})
    response = await client.receive_json()
    assert response["error"]["code"] == "unauthorized"
