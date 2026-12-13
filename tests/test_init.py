"""Setup, the config flow and serving the card."""

from __future__ import annotations

import hashlib
import json
from pathlib import Path
from typing import Any
from unittest.mock import patch

from homeassistant import config_entries
from homeassistant.components.frontend import DATA_EXTRA_MODULE_URL
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType

from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.unifi_protect_door_entry.const import (
    CARD_FILENAME,
    CARD_URL_PATH,
    DOMAIN,
)


async def test_flow_needs_unifiprotect(hass: HomeAssistant) -> None:
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    assert result["type"] is FlowResultType.ABORT
    assert result["reason"] == "unifiprotect_not_configured"


async def test_flow_creates_entry(hass: HomeAssistant, protect_camera: Any) -> None:
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    assert result["type"] is FlowResultType.FORM
    with patch(
        "custom_components.unifi_protect_door_entry.async_setup_entry", return_value=True
    ):
        result = await hass.config_entries.flow.async_configure(result["flow_id"], {})
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["title"] == "UniFi Protect Door Entry"


async def test_flow_single_instance(hass: HomeAssistant, door_entry: MockConfigEntry) -> None:
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    assert result["type"] is FlowResultType.ABORT
    assert result["reason"] == "single_instance_allowed"


async def test_card_served_and_loaded(
    hass: HomeAssistant, door_entry: MockConfigEntry, hass_client: Any
) -> None:
    urls = hass.data[DATA_EXTRA_MODULE_URL].urls
    card_urls = [url for url in urls if url.startswith(CARD_URL_PATH)]
    version = json.loads(
        (Path(__file__).parents[1] / "custom_components" / DOMAIN / "manifest.json").read_text()
    )["version"]
    card = Path(__file__).parents[1] / "custom_components" / DOMAIN / "frontend" / CARD_FILENAME
    card_hash = hashlib.sha256(card.read_bytes()).hexdigest()[:8]
    assert card_urls == [f"{CARD_URL_PATH}?v={version}-{card_hash}"]

    client = await hass_client()
    response = await client.get(card_urls[0])
    assert response.status == 200
    body = await response.text()
    assert 'customElements.define("unifi-protect-door-entry-card"' in body
    assert "unpkg.com" not in body and "jsdelivr" not in body


async def test_unload_removes_card(hass: HomeAssistant, door_entry: MockConfigEntry) -> None:
    assert await hass.config_entries.async_unload(door_entry.entry_id)
    assert door_entry.state is ConfigEntryState.NOT_LOADED
    urls = hass.data[DATA_EXTRA_MODULE_URL].urls
    assert not [url for url in urls if url.startswith(CARD_URL_PATH)]

    # Setting up again (a reload) must not fail on the already-registered static path.
    assert await hass.config_entries.async_setup(door_entry.entry_id)
    assert door_entry.state is ConfigEntryState.LOADED
