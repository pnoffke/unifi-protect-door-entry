"""UniFi Protect Door Entry.

Works alongside Home Assistant's own UniFi Protect integration to give the door entry card a
low-latency WebRTC connection to a UniFi Protect doorbell, with two-way audio.

Each door is a config subentry: its doorbell, door release and release time, the NFC tags that
open it and the phones to notify.

- door.py:          releasing a door for NFC tags and the card's button, and making sure it locks
- services.py:      the release_door and end_door_release actions, used by the card
- websocket_api.py: the command the card uses for the WebRTC handshake
- webrtc_client.py: the signalling session with the UniFi Protect console
- protect.py:       finding the Protect camera, its NFC tags and NFC event entity
- frontend/:        the card, served by this integration and loaded on every dashboard
"""

from __future__ import annotations

import logging
from pathlib import Path

from homeassistant.components.frontend import add_extra_js_url, remove_extra_js_url
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.typing import ConfigType
from homeassistant.loader import async_get_integration

from .const import CARD_FILENAME, CARD_URL_PATH, DOMAIN, SUBENTRY_TYPE_DOOR
from .door import Door, DoorEntryData
from .services import async_register_services
from .websocket_api import async_register_websocket_api

_LOGGER = logging.getLogger(__name__)

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)

type DoorEntryConfigEntry = ConfigEntry[DoorEntryData]

# Static paths can't be unregistered, so the card's is registered once per Home Assistant run.
_DATA_CARD_PATH_REGISTERED = f"{DOMAIN}_card_path_registered"


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    async_register_websocket_api(hass)
    async_register_services(hass)
    return True


async def async_setup_entry(hass: HomeAssistant, entry: DoorEntryConfigEntry) -> bool:
    entry.runtime_data = DoorEntryData()
    entry.async_on_unload(entry.runtime_data.sessions.async_close_all)

    _async_start_doors(hass, entry)
    # Adding, changing or removing a door restarts the doors, not the card's video sessions.
    entry.async_on_unload(entry.add_update_listener(_async_restart_doors))

    card_url = await _async_register_card(hass)
    entry.async_on_unload(lambda: remove_extra_js_url(hass, card_url))
    return True


async def async_unload_entry(hass: HomeAssistant, entry: DoorEntryConfigEntry) -> bool:
    await _async_stop_doors(entry)
    return True


@callback
def _async_start_doors(hass: HomeAssistant, entry: DoorEntryConfigEntry) -> None:
    for subentry in entry.subentries.values():
        if subentry.subentry_type != SUBENTRY_TYPE_DOOR:
            continue
        door = Door(hass, entry, subentry)
        door.async_start()
        entry.runtime_data.doors[subentry.subentry_id] = door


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

    if not hass.data.get(_DATA_CARD_PATH_REGISTERED):
        card_path = Path(__file__).parent / "frontend" / CARD_FILENAME
        await hass.http.async_register_static_paths(
            [StaticPathConfig(CARD_URL_PATH, str(card_path), cache_headers=False)]
        )
        hass.data[_DATA_CARD_PATH_REGISTERED] = True

    # The version in the URL makes browsers fetch the new card after an update.
    integration = await async_get_integration(hass, DOMAIN)
    card_url = f"{CARD_URL_PATH}?v={integration.version}"
    add_extra_js_url(hass, card_url)
    return card_url
