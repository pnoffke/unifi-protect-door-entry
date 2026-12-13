"""Describe door events in the logbook."""

from __future__ import annotations

from collections.abc import Callable
from typing import Any

from homeassistant.core import Event, HomeAssistant, callback

from .const import (
    DOMAIN,
    EVENT_DOOR,
    EVENT_TYPE_REFUSED,
    EVENT_TYPE_RELEASE_FAILED,
    EVENT_TYPE_RELEASED,
    METHOD_FINGERPRINT,
    METHOD_NFC,
    REFUSED_NOT_IDENTIFIED,
    REFUSED_USER_NOT_ACTIVE,
)


@callback
def async_describe_events(
    hass: HomeAssistant,
    async_describe_event: Callable[[str, str, Callable[[Event], dict[str, Any]]], None],
) -> None:
    @callback
    def describe(event: Event) -> dict[str, Any]:
        data = event.data
        name = data.get("name")
        if data["type"] == EVENT_TYPE_RELEASED:
            if data.get("method") == METHOD_NFC:
                message = f"released by {name or 'someone'}'s NFC tag"
            elif data.get("method") == METHOD_FINGERPRINT:
                message = f"released by {name or 'someone'}'s fingerprint"
            else:
                message = f"released by {name}" if name else "released"
        elif data["type"] == EVENT_TYPE_REFUSED and data.get("reason") == REFUSED_NOT_IDENTIFIED:
            message = "refused a fingerprint it didn't recognise"
        elif data["type"] == EVENT_TYPE_REFUSED:
            if data.get("method") == METHOD_FINGERPRINT:
                who = f"{name or 'someone'}'s fingerprint"
            elif name:
                who = f"{name}'s NFC tag"
            else:
                who = f"unregistered NFC tag {data.get('nfc_id')}"
            why = (
                "the user isn't active in UniFi Protect"
                if data.get("reason") == REFUSED_USER_NOT_ACTIVE
                else "it isn't allowed for this door"
            )
            message = f"refused {who}: {why}"
        elif data["type"] == EVENT_TYPE_RELEASE_FAILED:
            message = "release didn't confirm it turned off"
        else:
            message = data["type"]
        return {"name": data["door"], "message": message, "entity_id": data["release_entity_id"]}

    async_describe_event(DOMAIN, EVENT_DOOR, describe)
