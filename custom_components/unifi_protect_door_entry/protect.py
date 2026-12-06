"""Finding the UniFi Protect camera behind a Home Assistant camera entity.

This relies on internals of the core unifiprotect integration and the uiprotect library:

- the unifiprotect config entry's runtime_data has an ``api`` (uiprotect ProtectApiClient)
- camera entity unique ids start with the camera's MAC address
- ``api.bootstrap.get_device_from_mac()`` returns the camera
- the API client's ``_last_token_cookie``, ``_url``, ``_verify_ssl`` and ``headers`` (used by
  webrtc_client.py to open the signalling websocket with the integration's session)

None of these are a public API, so each is checked and reported clearly if a Home Assistant or
uiprotect update changes it, rather than failing somewhere obscure.
"""

from __future__ import annotations

from typing import TYPE_CHECKING, Any

from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import entity_registry as er

from .const import (
    ERR_NOT_A_PROTECT_CAMERA,
    ERR_PROTECT_UNAVAILABLE,
    ERR_UNSUPPORTED,
    UNIFIPROTECT_DOMAIN,
)

if TYPE_CHECKING:
    from uiprotect.data import Camera


class DoorEntryError(Exception):
    """An error to report to the card, with a code it can act on."""

    def __init__(self, code: str, message: str) -> None:
        super().__init__(message)
        self.code = code


@callback
def async_get_protect_camera(hass: HomeAssistant, entity_id: str) -> Camera:
    """Return the Protect camera for a unifiprotect camera entity."""

    entity = er.async_get(hass).async_get(entity_id)
    if (
        entity is None
        or entity.platform != UNIFIPROTECT_DOMAIN
        or entity.domain != "camera"
        or entity.config_entry_id is None
    ):
        raise DoorEntryError(
            ERR_NOT_A_PROTECT_CAMERA, f"{entity_id} is not a UniFi Protect camera"
        )

    entry = hass.config_entries.async_get_entry(entity.config_entry_id)
    if entry is None or entry.state is not ConfigEntryState.LOADED:
        raise DoorEntryError(
            ERR_PROTECT_UNAVAILABLE, "The UniFi Protect integration isn't loaded"
        )

    api = getattr(getattr(entry, "runtime_data", None), "api", None)
    if api is None or not hasattr(api, "bootstrap"):
        raise DoorEntryError(
            ERR_UNSUPPORTED,
            "This version of the UniFi Protect integration isn't supported "
            "(its config entry has no API client)",
        )
    if getattr(api, "is_public_only", False):
        raise DoorEntryError(
            ERR_UNSUPPORTED,
            "UniFi Protect must be set up with a username and password, not only an API key",
        )
    if getattr(api, "_last_token_cookie", None) is None:
        raise DoorEntryError(
            ERR_PROTECT_UNAVAILABLE,
            "UniFi Protect has no login session; the integration must use a username and password",
        )

    mac = entity.unique_id.split("_", maxsplit=1)[0]
    camera = api.bootstrap.get_device_from_mac(mac)
    if camera is None:
        raise DoorEntryError(
            ERR_NOT_A_PROTECT_CAMERA, f"No UniFi Protect camera found for {entity_id}"
        )
    return camera


def camera_details(camera: Camera) -> dict[str, Any]:
    """What the card needs to know about the camera."""

    return {
        "camera_id": camera.id,
        "channels": [
            {
                "id": channel.id,
                # uiprotect 25 dropped CameraChannel.name.
                "name": getattr(channel, "name", None),
                "width": channel.width,
                "height": channel.height,
            }
            for channel in camera.channels
        ],
    }
