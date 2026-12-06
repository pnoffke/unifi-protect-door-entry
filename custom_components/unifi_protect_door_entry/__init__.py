"""UniFi Protect Door Entry.

Works alongside Home Assistant's own UniFi Protect integration to give the door entry card a
low-latency WebRTC connection to a UniFi Protect doorbell, with two-way audio.

- websocket_api.py: the command the card uses for the WebRTC handshake
- webrtc_client.py: the signalling session with the UniFi Protect console
- protect.py:       finding the Protect camera behind a camera entity
- frontend/:        the card, served by this integration and loaded on every dashboard
"""

from __future__ import annotations

import logging
from pathlib import Path

from homeassistant.components.frontend import add_extra_js_url, remove_extra_js_url
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.typing import ConfigType
from homeassistant.loader import async_get_integration

from .const import CARD_FILENAME, CARD_URL_PATH, DOMAIN
from .webrtc_client import WebrtcSessions
from .websocket_api import async_register_websocket_api

_LOGGER = logging.getLogger(__name__)

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)

type DoorEntryConfigEntry = ConfigEntry[WebrtcSessions]

# Static paths can't be unregistered, so the card's is registered once per Home Assistant run.
_DATA_CARD_PATH_REGISTERED = f"{DOMAIN}_card_path_registered"


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    async_register_websocket_api(hass)
    return True


async def async_setup_entry(hass: HomeAssistant, entry: DoorEntryConfigEntry) -> bool:
    entry.runtime_data = WebrtcSessions()
    entry.async_on_unload(entry.runtime_data.async_close_all)

    card_url = await _async_register_card(hass)
    entry.async_on_unload(lambda: remove_extra_js_url(hass, card_url))
    return True


async def async_unload_entry(hass: HomeAssistant, entry: DoorEntryConfigEntry) -> bool:
    return True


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
