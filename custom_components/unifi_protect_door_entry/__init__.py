"""UniFi Protect Door Entry.

Works alongside Home Assistant's own UniFi Protect integration to give the door entry card a
low-latency WebRTC connection to a UniFi Protect doorbell, with two-way audio.

Each door is a config subentry: its doorbell, door release and release time, the NFC tags that
open it and the phones to notify. Each door is a device too, linked to its doorbell's device, so the
card's editor offers the doors to choose from.

- door.py:          releasing a door for NFC tags and the card's button, and making sure it locks
- devices.py:       the card's per-device settings, and waking devices when the doorbell rings
- companion.py:     Home Assistant Companion app devices, and waking Android ones
- views.py:         the doorbell's UniFi Protect ringtones, for the card's chime
- services.py:      the release_door and end_door_release actions, used by the card
- websocket_api.py: the card's commands: the WebRTC handshake, its door, and its per-device settings
- webrtc_client.py: the signalling session with the UniFi Protect console
- protect.py:       finding the Protect camera, the doorbell's camera entity, NFC tags and events
- frontend/:        the card, served by this integration and loaded on every dashboard
"""

from __future__ import annotations

import hashlib
import logging
from pathlib import Path

from homeassistant.components.frontend import add_extra_js_url, remove_extra_js_url
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import config_validation as cv, device_registry as dr, entity_registry as er
from homeassistant.helpers.typing import ConfigType
from homeassistant.loader import async_get_integration

from .const import (
    CARD_FILENAME,
    CARD_URL_PATH,
    CONF_CAMERA_ENTITY_ID,
    CONF_DOORBELL_DEVICE_ID,
    DOMAIN,
    DOOR_DEVICE_MODEL,
    SUBENTRY_TYPE_DOOR,
)
from .devices import DeviceSettings
from .door import Door, DoorEntryData
from .services import async_register_services
from .views import RingtoneView
from .websocket_api import async_register_websocket_api

_LOGGER = logging.getLogger(__name__)

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)

type DoorEntryConfigEntry = ConfigEntry[DoorEntryData]

# Static paths can't be unregistered, so the card's is registered once per Home Assistant run.
_DATA_CARD_PATH_REGISTERED = f"{DOMAIN}_card_path_registered"


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    async_register_websocket_api(hass)
    async_register_services(hass)
    hass.http.register_view(RingtoneView())
    return True


async def async_migrate_entry(hass: HomeAssistant, entry: DoorEntryConfigEntry) -> bool:
    """1.2 (0.5.0): doors have their doorbell's device, rather than its camera entity."""

    if entry.version > 1:
        return False
    if entry.minor_version < 2:
        registry = er.async_get(hass)
        for subentry in list(entry.subentries.values()):
            camera_entity_id = subentry.data.get(CONF_CAMERA_ENTITY_ID)
            if subentry.subentry_type != SUBENTRY_TYPE_DOOR or camera_entity_id is None:
                continue
            camera = registry.async_get(camera_entity_id)
            if camera is None or camera.device_id is None:
                # The door keeps its camera entity, and works as before until it's reconfigured.
                _LOGGER.warning(
                    "%s: can't find the device of its doorbell, %s; reconfigure the door to "
                    "choose its doorbell",
                    subentry.title,
                    camera_entity_id,
                )
                continue
            data = {
                key: value for key, value in subentry.data.items() if key != CONF_CAMERA_ENTITY_ID
            }
            data[CONF_DOORBELL_DEVICE_ID] = camera.device_id
            hass.config_entries.async_update_subentry(
                entry, subentry, data=data, unique_id=camera.device_id
            )
        hass.config_entries.async_update_entry(entry, minor_version=2)
    return True


async def async_setup_entry(hass: HomeAssistant, entry: DoorEntryConfigEntry) -> bool:
    device_settings = DeviceSettings(hass, entry)
    await device_settings.async_load()
    entry.runtime_data = DoorEntryData(device_settings=device_settings)
    entry.async_on_unload(entry.runtime_data.sessions.async_close_all)

    _async_start_doors(hass, entry)
    # Adding, changing or removing a door restarts the doors, not the card's video sessions.
    entry.async_on_unload(entry.add_update_listener(_async_restart_doors))

    card_url = await _async_register_card(hass)
    entry.async_on_unload(lambda: remove_extra_js_url(hass, card_url))
    return True


async def async_unload_entry(hass: HomeAssistant, entry: DoorEntryConfigEntry) -> bool:
    await _async_stop_doors(entry)
    await entry.runtime_data.device_settings.async_unload()
    return True


@callback
def _async_start_doors(hass: HomeAssistant, entry: DoorEntryConfigEntry) -> None:
    for subentry in entry.subentries.values():
        if subentry.subentry_type != SUBENTRY_TYPE_DOOR:
            continue
        door = Door(hass, entry, subentry)
        door.device_id = _async_door_device(hass, entry, door)
        door.async_start()
        entry.runtime_data.doors[subentry.subentry_id] = door
    _async_remove_old_door_devices(hass, entry)


@callback
def _async_door_device(hass: HomeAssistant, entry: DoorEntryConfigEntry, door: Door) -> str:
    """Add or update the door's device, connected via its doorbell's device. Returns its id."""

    registry = dr.async_get(hass)
    doorbell_id = door.config.doorbell_device_id
    if doorbell_id is None and door.config.camera_entity_id:
        camera = er.async_get(hass).async_get(door.config.camera_entity_id)
        doorbell_id = camera.device_id if camera else None
    doorbell = registry.async_get(doorbell_id) if doorbell_id is not None else None
    doorbell_name = doorbell and (doorbell.name_by_user or doorbell.name or "").strip()
    return registry.async_get_or_create(
        config_entry_id=entry.entry_id,
        config_subentry_id=door.subentry_id,
        identifiers={(DOMAIN, door.subentry_id)},
        name=door.config.name,
        manufacturer="UniFi Protect Door Entry",
        model=f"{DOOR_DEVICE_MODEL} · via {doorbell_name}" if doorbell_name else DOOR_DEVICE_MODEL,
        via_device_id=doorbell.id if doorbell else None,
    ).id


@callback
def _async_remove_old_door_devices(hass: HomeAssistant, entry: DoorEntryConfigEntry) -> None:
    """Remove the devices of doors that have been removed."""

    registry = dr.async_get(hass)
    doors = {(DOMAIN, subentry_id) for subentry_id in entry.runtime_data.doors}
    for device in dr.async_entries_for_config_entry(registry, entry.entry_id):
        if not device.identifiers & doors:
            registry.async_remove_device(device.id)


async def _async_stop_doors(entry: DoorEntryConfigEntry) -> None:
    doors = list(entry.runtime_data.doors.values())
    entry.runtime_data.doors.clear()
    for door in doors:
        await door.async_stop()


async def _async_restart_doors(hass: HomeAssistant, entry: DoorEntryConfigEntry) -> None:
    await _async_stop_doors(entry)
    _async_start_doors(hass, entry)


async def _async_register_card(hass: HomeAssistant) -> str:
    """Serve the card and load it on every dashboard. Returns the URL it's loaded from."""

    card_path = Path(__file__).parent / "frontend" / CARD_FILENAME
    if not hass.data.get(_DATA_CARD_PATH_REGISTERED):
        await hass.http.async_register_static_paths(
            [StaticPathConfig(CARD_URL_PATH, str(card_path), cache_headers=False)]
        )
        hass.data[_DATA_CARD_PATH_REGISTERED] = True

    # The version and a hash of the card in the URL make browsers fetch the new card after an update.
    integration = await async_get_integration(hass, DOMAIN)
    card_hash = await hass.async_add_executor_job(_file_hash, card_path)
    card_url = f"{CARD_URL_PATH}?v={integration.version}-{card_hash}"
    add_extra_js_url(hass, card_url)
    return card_url


def _file_hash(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()[:8]
