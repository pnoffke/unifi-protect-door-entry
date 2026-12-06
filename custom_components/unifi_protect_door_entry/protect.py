"""Finding the UniFi Protect camera behind a Home Assistant camera entity.

This relies on internals of the core unifiprotect integration and the uiprotect library:

- the unifiprotect config entry's runtime_data has an ``api`` (uiprotect ProtectApiClient)
- camera entity unique ids start with the camera's MAC address
- ``api.bootstrap.get_device_from_mac()`` returns the camera
- the API client's ``_last_token_cookie``, ``_url``, ``_verify_ssl`` and ``headers`` (used by
  webrtc_client.py to open the signalling websocket with the integration's session)
- ``api.bootstrap.keyrings`` and ``ulp_users``: the NFC tags registered on the console, listed when
  setting up a door (a scan is checked using the NFC event entity's public attributes instead)

None of these are a public API, so each is checked and reported clearly if a Home Assistant or
uiprotect update changes it, rather than failing somewhere obscure.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import TYPE_CHECKING, Any

from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import entity_registry as er

from .const import (
    ERR_NOT_A_PROTECT_CAMERA,
    ERR_PROTECT_UNAVAILABLE,
    ERR_UNSUPPORTED,
    NFC_USER_STATUS_ACTIVE,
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
def _async_get_camera_entity(hass: HomeAssistant, entity_id: str) -> er.RegistryEntry:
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
    return entity


@callback
def async_get_protect_api(hass: HomeAssistant, entity_id: str) -> Any:
    """Return the uiprotect API client of the console a unifiprotect camera entity is on."""

    entity = _async_get_camera_entity(hass, entity_id)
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
    return api


@callback
def async_get_protect_camera(hass: HomeAssistant, entity_id: str) -> Camera:
    """Return the Protect camera for a unifiprotect camera entity."""

    api = async_get_protect_api(hass, entity_id)
    if getattr(api, "_last_token_cookie", None) is None:
        raise DoorEntryError(
            ERR_PROTECT_UNAVAILABLE,
            "UniFi Protect has no login session; the integration must use a username and password",
        )

    entity = _async_get_camera_entity(hass, entity_id)
    mac = entity.unique_id.split("_", maxsplit=1)[0]
    camera = api.bootstrap.get_device_from_mac(mac)
    if camera is None:
        raise DoorEntryError(
            ERR_NOT_A_PROTECT_CAMERA, f"No UniFi Protect camera found for {entity_id}"
        )
    return camera


@dataclass(frozen=True, kw_only=True)
class NfcTag:
    """An NFC tag registered on the console, and who it's assigned to."""

    nfc_id: str
    user_name: str | None
    user_active: bool


def nfc_tags(api: Any) -> list[NfcTag]:
    """The NFC tags registered on the console, sorted by the name of who they're assigned to."""

    bootstrap = api.bootstrap
    keyrings = getattr(bootstrap, "keyrings", None)
    ulp_users = getattr(bootstrap, "ulp_users", None)
    if keyrings is None or ulp_users is None:
        raise DoorEntryError(
            ERR_UNSUPPORTED,
            "This version of the UniFi Protect integration doesn't list NFC tags",
        )

    tags = []
    for keyring in keyrings.as_list():
        if keyring.registry_type != "nfc":
            continue
        user = ulp_users.by_ulp_id(keyring.ulp_user) if keyring.ulp_user else None
        tags.append(
            NfcTag(
                nfc_id=keyring.registry_id,
                user_name=user.full_name if user else None,
                user_active=user is not None and user.status == NFC_USER_STATUS_ACTIVE,
            )
        )
    return sorted(tags, key=lambda tag: ((tag.user_name or "").casefold(), tag.nfc_id))


@callback
def async_get_nfc_event_entity_id(hass: HomeAssistant, camera_entity_id: str) -> str | None:
    """The NFC event entity of the doorbell a camera entity belongs to, if it has one."""

    registry = er.async_get(hass)
    camera = registry.async_get(camera_entity_id)
    if camera is None or camera.device_id is None:
        return None
    for entity in er.async_entries_for_device(registry, camera.device_id):
        if (
            entity.platform == UNIFIPROTECT_DOMAIN
            and entity.domain == "event"
            and (entity.translation_key == "nfc" or entity.unique_id.endswith("_nfc"))
        ):
            return entity.entity_id
    return None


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
