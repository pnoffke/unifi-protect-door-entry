"""Finding the UniFi Protect camera behind a Home Assistant camera entity, or doorbell device.

This relies on internals of the core unifiprotect integration and the uiprotect library:

- the unifiprotect config entry's runtime_data has an ``api`` (uiprotect ProtectApiClient)
- camera entity unique ids start with the camera's MAC address
- ``api.bootstrap.get_device_from_mac()`` returns the camera
- the API client's ``_last_token_cookie``, ``_url``, ``_verify_ssl`` and ``headers`` (used by
  webrtc_client.py to open the signalling websocket with the integration's session)
- ``api.api_request("ringtones")`` lists the console's ringtones, and ``api.api_request_raw(
  "ringtones/<id>")`` returns one as an MP3, for the card's chime
- ``api.bootstrap.chimes`` and ``api.public_bootstrap.chimes`` (if ``api.has_public_bootstrap``):
  the UniFi Chimes, with each paired doorbell's ringtone and repeat count in ``ring_settings``, as
  a new device's chime. Consoles may send the ring settings in either, and a ringtone of null for
  the default ringtone
- ``api.bootstrap.keyrings`` and ``ulp_users``: the NFC tags and users registered on the console,
  listed when setting up a door (a scan is checked using the NFC or fingerprint event entity's
  public attributes instead). ``api.api_request_list("keyrings")`` and ``("ulp-users")``, and
  uiprotect's ``Keyrings``, ``UlpUsers`` and ``list_from_unifi_list``, fetch them again: see
  ``async_refresh_access``

None of these are a public API, so each is checked and reported clearly if a Home Assistant or
uiprotect update changes it, rather than failing somewhere obscure.
"""

from __future__ import annotations

from dataclasses import dataclass
import logging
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

_LOGGER = logging.getLogger(__name__)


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
def async_get_doorbell_camera_entity_id(hass: HomeAssistant, device_id: str) -> str | None:
    """The main camera entity of a UniFi Protect doorbell's device, if it has one.

    A doorbell has a camera entity for each video channel (unique id ``<mac>_<channel id>``, with
    ``_insecure`` for the RTSP ones), only the first enabled by default, and one for the package
    camera (channel 3) if it has one. They all identify the same camera, so any will do: the
    enabled, secure, highest quality one is used, never the package camera.
    """

    def preference(entity: er.RegistryEntry) -> tuple[bool, bool, bool, int]:
        channel, _, rest = entity.unique_id.partition("_")[2].partition("_")
        number = int(channel) if channel.isdigit() else 99
        package = number == 3 or "package" in entity.unique_id
        return (entity.disabled_by is not None, package, "insecure" in rest, number)

    cameras = [
        entity
        for entity in er.async_entries_for_device(
            er.async_get(hass), device_id, include_disabled_entities=True
        )
        if entity.platform == UNIFIPROTECT_DOMAIN and entity.domain == "camera"
    ]
    if not cameras:
        return None
    return min(cameras, key=preference).entity_id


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


async def async_refresh_access(api: Any) -> None:
    """Fetch the console's NFC tags and users again, into the UniFi Protect integration's copy.

    Why this is needed: the UniFi Protect integration fetches the tags and users once, when it
    starts, and never again. The console does announce a new tag or user on its websocket, and
    uiprotect would add it, but Home Assistant creates the API client with ``subscribed_models``
    limited to the devices it has entities for, so uiprotect drops those messages. A tag added on
    the console therefore wasn't offered when setting up a door until Home Assistant restarted.
    Worse, until then the doorbell's NFC event entity can't find who a new tag belongs to, so a
    scan of it has no user status and the door refuses it.

    This fetches them as uiprotect does when the integration starts, and puts them in its
    bootstrap, so the door settings list them and the event entity names who scanned. If the
    fetch fails, the list already there is kept, and the reason is logged.
    """

    try:
        # Imported here, so a uiprotect update that moves them only stops this refresh.
        from uiprotect.data.convert import list_from_unifi_list  # noqa: PLC0415
        from uiprotect.data.user import Keyrings, UlpUsers  # noqa: PLC0415
        from uiprotect.exceptions import UnifiProtectError  # noqa: PLC0415
    except ImportError as err:
        _LOGGER.warning("Can't fetch the NFC tags and users from UniFi Protect: %s", err)
        return

    try:
        keyrings = await api.api_request_list("keyrings")
        ulp_users = await api.api_request_list("ulp-users")
        new_keyrings = Keyrings.from_list(list_from_unifi_list(api, keyrings))
        new_ulp_users = UlpUsers.from_list(list_from_unifi_list(api, ulp_users))
    except (UnifiProtectError, AttributeError, ValueError) as err:
        _LOGGER.warning(
            "Can't fetch the NFC tags and users from UniFi Protect, "
            "so the ones known when it started are listed: %s",
            err,
        )
        return
    api.bootstrap.keyrings = new_keyrings
    api.bootstrap.ulp_users = new_ulp_users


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


@dataclass(frozen=True, kw_only=True)
class ProtectUser:
    """A user registered on the console, who can have NFC tags and fingerprints."""

    ulp_id: str
    name: str
    active: bool


def protect_users(api: Any) -> list[ProtectUser]:
    """The users registered on the console, sorted by name."""

    ulp_users = getattr(api.bootstrap, "ulp_users", None)
    if ulp_users is None:
        raise DoorEntryError(
            ERR_UNSUPPORTED,
            "This version of the UniFi Protect integration doesn't list users",
        )
    users = [
        ProtectUser(
            ulp_id=user.ulp_id,
            name=user.full_name,
            active=user.status == NFC_USER_STATUS_ACTIVE,
        )
        for user in ulp_users.as_list()
    ]
    return sorted(users, key=lambda user: (user.name.casefold(), user.ulp_id))


@callback
def async_get_event_entity_id(
    hass: HomeAssistant, camera_entity_id: str, key: str
) -> str | None:
    """The doorbell's NFC or fingerprint event entity (key "nfc" or "fingerprint"), if it has one."""

    registry = er.async_get(hass)
    camera = registry.async_get(camera_entity_id)
    if camera is None or camera.device_id is None:
        return None
    for entity in er.async_entries_for_device(registry, camera.device_id):
        if (
            entity.platform == UNIFIPROTECT_DOMAIN
            and entity.domain == "event"
            and (entity.translation_key == key or entity.unique_id.endswith(f"_{key}"))
        ):
            return entity.entity_id
    return None


@dataclass(frozen=True, kw_only=True)
class Ringtone:
    """A ringtone on the console, as played by UniFi Chimes."""

    ringtone_id: str
    name: str
    is_default: bool = False


def default_ringtone_id(ringtones: list[Ringtone]) -> str | None:
    """The ringtone a UniFi Chime plays when its ring settings have none: the console's default."""

    for ringtone in ringtones:
        if ringtone.is_default:
            return ringtone.ringtone_id
    for ringtone in ringtones:
        if ringtone.name.casefold() == "default":
            return ringtone.ringtone_id
    return None


async def async_ringtones(api: Any) -> list[Ringtone]:
    """The console's ringtones."""

    try:
        items = await api.api_request("ringtones")
    except Exception as err:  # noqa: BLE001 - uiprotect raises several unrelated exception types
        raise DoorEntryError(
            ERR_PROTECT_UNAVAILABLE, f"Couldn't list UniFi Protect's ringtones: {err}"
        ) from err
    return [
        Ringtone(
            ringtone_id=item["id"],
            name=item.get("name") or item["id"],
            is_default=item.get("isDefault") is True,
        )
        for item in items or []
        if isinstance(item, dict) and str(item.get("id", "")).isalnum()
    ]


async def async_ringtone_audio(api: Any, ringtone_id: str) -> bytes:
    """A ringtone's audio (MP3)."""

    if not ringtone_id.isalnum():
        raise DoorEntryError(ERR_NOT_A_PROTECT_CAMERA, "Invalid ringtone id")
    try:
        audio = await api.api_request_raw(f"ringtones/{ringtone_id}")
    except Exception as err:  # noqa: BLE001 - uiprotect raises several unrelated exception types
        raise DoorEntryError(
            ERR_PROTECT_UNAVAILABLE, f"Couldn't get the ringtone from UniFi Protect: {err}"
        ) from err
    if not audio:
        raise DoorEntryError(ERR_PROTECT_UNAVAILABLE, "UniFi Protect returned no ringtone")
    return bytes(audio)


@dataclass(frozen=True, kw_only=True)
class ChimeRing:
    """How a UniFi Chime rings for a doorbell."""

    chime_name: str
    # None: the console's default ringtone (see with_default_ringtone).
    ringtone_id: str | None
    repeat_times: int


def chime_rings(api: Any, camera_id: str) -> list[ChimeRing]:
    """How each UniFi Chime paired with the camera rings for it. Empty if that can't be read.

    Some consoles send the ring settings in the bootstrap, others only in the public API's.
    """

    rings: dict[str, ChimeRing] = {}
    try:
        sources = [api.bootstrap.chimes]
        if getattr(api, "has_public_bootstrap", False):
            sources.append(api.public_bootstrap.chimes)
        for chimes in sources:
            for chime in chimes.values():
                if chime.id in rings:
                    continue
                for setting in chime.ring_settings or ():
                    if setting.camera_id == camera_id:
                        rings[chime.id] = ChimeRing(
                            chime_name=chime.name or chime.id,
                            ringtone_id=setting.ringtone_id or None,
                            repeat_times=int(setting.repeat_times or 1),
                        )
                        break
    except (AttributeError, TypeError, ValueError) as err:
        _LOGGER.debug("Can't read UniFi Protect's chimes: %s", err)
        return []
    return sorted(rings.values(), key=lambda ring: ring.chime_name.casefold())


def with_default_ringtone(rings: list[ChimeRing], ringtone_id: str | None) -> list[ChimeRing]:
    """The rings, with the default ringtone in place of a missing one."""

    return [
        ring if ring.ringtone_id else ChimeRing(
            chime_name=ring.chime_name, ringtone_id=ringtone_id, repeat_times=ring.repeat_times
        )
        for ring in rings
    ]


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
