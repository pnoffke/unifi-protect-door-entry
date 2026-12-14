"""WebSocket API used by the door entry card.

unifi_protect_door_entry/webrtc/bootstrap  (subscription)
    entity_id: the unifiprotect camera entity
    client_id: the card's id for this connection attempt
    offer:     the browser's SDP offer (data channels only)

Opens the console's signalling websocket, sends the offer and streams these events back, each
with the client_id:

    {"event": "started", "camera_id": ..., "channels": [...]}   what the card needs to know
    {"event": "answer", "answer": ...}                          from the console
    {"event": "icecandidate", "seq", "mid", "mline_index", "candidate"}
    {"event": "sdpcomplete", "answer": ...}

The card unsubscribes once the handshake is complete: that sends 'icecomplete' to the console and
closes the signalling websocket. Closing the dashboard or losing the connection does the same.

The user must be allowed to read the camera entity, so this works for non-admin users (e.g. a wall
tablet's account) without exposing anything they couldn't already see.

unifi_protect_door_entry/door/get           {device_id}: the door with this device (chosen in the
                                             card's editor): its name, doorbell camera entity and
                                             door release entity

The card's settings dialog uses four more commands, for this browser's settings (see devices.py):

unifi_protect_door_entry/device/get          {device_key, camera_entity_id?}: its settings, or
                                             null, and the chime for a device without settings
unifi_protect_door_entry/device/save         {device_key, settings}: save them
unifi_protect_door_entry/device/options      {camera_entity_id}: the choices for the dialog,
                                             including the doorbell's video channels
unifi_protect_door_entry/device/check_wake   {device_key} (subscription): check auto-wake
"""

from __future__ import annotations

import logging
from typing import Any

import aiohttp
import probatio
import voluptuous as vol

from homeassistant.auth.permissions.const import POLICY_READ
from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import Unauthorized
from homeassistant.helpers import config_validation as cv

from .companion import async_companion_devices
from .const import (
    DOMAIN,
    ERR_CONNECTION_FAILED,
    ERR_DOOR_NOT_FOUND,
    ERR_NOT_LOADED,
    WS_TYPE_DEVICE_CHECK_WAKE,
    WS_TYPE_DEVICE_GET,
    WS_TYPE_DEVICE_OPTIONS,
    WS_TYPE_DEVICE_SAVE,
    WS_TYPE_DOOR_GET,
    WS_TYPE_WEBRTC_BOOTSTRAP,
)
from .devices import DEVICE_KEY, DeviceSettings, default_chime
from .protect import (
    ChimeRing,
    DoorEntryError,
    async_get_protect_api,
    async_get_protect_camera,
    Ringtone,
    async_ringtones,
    camera_details,
    chime_rings,
    default_ringtone_id,
    with_default_ringtone,
)
from .webrtc_client import WebrtcClient, WebrtcSessions

_LOGGER = logging.getLogger(__name__)


@callback
def async_register_websocket_api(hass: HomeAssistant) -> None:
    websocket_api.async_register_command(hass, ws_webrtc_bootstrap)
    websocket_api.async_register_command(hass, ws_door_get)
    websocket_api.async_register_command(hass, ws_device_get)
    websocket_api.async_register_command(hass, ws_device_save)
    websocket_api.async_register_command(hass, ws_device_options)
    websocket_api.async_register_command(hass, ws_device_check_wake)


@websocket_api.websocket_command(
    {
        probatio.Required("type"): WS_TYPE_WEBRTC_BOOTSTRAP,
        probatio.Required("entity_id"): cv.entity_id,
        probatio.Required("client_id"): str,
        probatio.Required("offer"): str,
    }
)
@websocket_api.async_response
async def ws_webrtc_bootstrap(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Start a WebRTC handshake with the camera's UniFi Protect console."""

    msg_id = msg["id"]
    entity_id = msg["entity_id"]
    client_id = msg["client_id"]

    if not connection.user.permissions.check_entity(entity_id, POLICY_READ):
        raise Unauthorized(entity_id=entity_id)

    entries = hass.config_entries.async_loaded_entries(DOMAIN)
    if not entries:
        connection.send_error(
            msg_id, ERR_NOT_LOADED, "The UniFi Protect Door Entry integration isn't set up"
        )
        return
    sessions: WebrtcSessions = entries[0].runtime_data.sessions

    try:
        camera = async_get_protect_camera(hass, entity_id)
    except DoorEntryError as err:
        connection.send_error(msg_id, err.code, str(err))
        return

    @callback
    def forward(event: str, data: dict[str, Any]) -> None:
        connection.send_message(
            websocket_api.event_message(msg_id, {**data, "event": event, "client_id": client_id})
        )

    client = WebrtcClient(hass, camera, client_id, forward, on_closed=sessions.remove)
    try:
        await client.start()
    except (aiohttp.ClientError, TimeoutError, OSError) as err:
        _LOGGER.warning("Couldn't connect to UniFi Protect for %s: %s", entity_id, err)
        connection.send_error(
            msg_id, ERR_CONNECTION_FAILED, f"Couldn't connect to UniFi Protect: {err}"
        )
        return
    sessions.add(client)

    @callback
    def unsubscribe() -> None:
        hass.async_create_background_task(
            client.end(), f"{DOMAIN} end {client_id}"
        )

    connection.subscriptions[msg_id] = unsubscribe
    connection.send_result(msg_id)

    forward("started", camera_details(camera))
    try:
        await client.send_offer(msg["offer"])
    except (ConnectionError, aiohttp.ClientError) as err:
        _LOGGER.warning("Couldn't send the WebRTC offer for %s: %s", entity_id, err)
        forward("error", {"code": ERR_CONNECTION_FAILED, "message": str(err)})
        await client.close()


@websocket_api.websocket_command(
    {
        probatio.Required("type"): WS_TYPE_DOOR_GET,
        probatio.Required("device_id"): str,
    }
)
@callback
def ws_door_get(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """The door with this device: what the card needs to show it.

    The user must be allowed to read the doorbell's camera entity, as for the video.
    """

    entries = hass.config_entries.async_loaded_entries(DOMAIN)
    if not entries:
        _not_loaded(connection, msg["id"])
        return
    door = next(
        (
            door
            for door in entries[0].runtime_data.doors.values()
            if door.device_id == msg["device_id"]
        ),
        None,
    )
    if door is None:
        connection.send_error(
            msg["id"], ERR_DOOR_NOT_FOUND, "This door isn't set up in UniFi Protect Door Entry"
        )
        return
    camera_entity_id = door.config.camera_entity_id
    if camera_entity_id is None:
        connection.send_error(
            msg["id"],
            ERR_DOOR_NOT_FOUND,
            f"{door.config.name}'s doorbell has no camera in the UniFi Protect integration",
        )
        return
    if not connection.user.permissions.check_entity(camera_entity_id, POLICY_READ):
        raise Unauthorized(entity_id=camera_entity_id)
    connection.send_result(
        msg["id"],
        {
            "name": door.config.name,
            "camera_entity_id": camera_entity_id,
            "release_entity_id": door.config.release_entity_id,
        },
    )


def _device_settings(hass: HomeAssistant) -> DeviceSettings | None:
    entries = hass.config_entries.async_loaded_entries(DOMAIN)
    return entries[0].runtime_data.device_settings if entries else None


def _not_loaded(connection: websocket_api.ActiveConnection, msg_id: int) -> None:
    connection.send_error(
        msg_id, ERR_NOT_LOADED, "The UniFi Protect Door Entry integration isn't set up"
    )


@websocket_api.websocket_command(
    {
        probatio.Required("type"): WS_TYPE_DEVICE_GET,
        probatio.Required("device_key"): DEVICE_KEY,
        probatio.Optional("camera_entity_id"): cv.entity_id,
    }
)
@websocket_api.async_response
async def ws_device_get(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """This browser's settings, or null if it has none yet, and the chime to use until it has."""

    if (devices := _device_settings(hass)) is None:
        _not_loaded(connection, msg["id"])
        return
    rings: list[ChimeRing] = []
    if camera_entity_id := msg.get("camera_entity_id"):
        if not connection.user.permissions.check_entity(camera_entity_id, POLICY_READ):
            raise Unauthorized(entity_id=camera_entity_id)
        rings = await _async_chime_rings(hass, camera_entity_id)
    connection.send_result(
        msg["id"],
        {"settings": devices.get(msg["device_key"]), "default_chime": default_chime(rings)},
    )


async def _async_chime_rings(
    hass: HomeAssistant, camera_entity_id: str, ringtones: list[Ringtone] | None = None
) -> list[ChimeRing]:
    """How the doorbell's UniFi Chimes ring for it. A Chime without a ringtone plays the default
    one: the ringtones are fetched to find it, unless they're given."""

    try:
        api = async_get_protect_api(hass, camera_entity_id)
        camera = async_get_protect_camera(hass, camera_entity_id)
    except DoorEntryError as err:
        _LOGGER.debug("No UniFi Chimes for %s: %s", camera_entity_id, err)
        return []
    rings = chime_rings(api, camera.id)
    if all(ring.ringtone_id for ring in rings):
        return rings
    if ringtones is None:
        try:
            ringtones = await async_ringtones(api)
        except DoorEntryError as err:
            _LOGGER.debug("No ringtones for %s: %s", camera_entity_id, err)
            ringtones = []
    return with_default_ringtone(rings, default_ringtone_id(ringtones))


@websocket_api.websocket_command(
    {
        probatio.Required("type"): WS_TYPE_DEVICE_SAVE,
        probatio.Required("device_key"): DEVICE_KEY,
        probatio.Required("settings"): dict,
    }
)
@callback
def ws_device_save(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Save this browser's settings."""

    if (devices := _device_settings(hass)) is None:
        _not_loaded(connection, msg["id"])
        return
    settings = msg["settings"]
    camera_entity_id = settings.get("camera_entity_id")
    if camera_entity_id and not connection.user.permissions.check_entity(
        camera_entity_id, POLICY_READ
    ):
        raise Unauthorized(entity_id=camera_entity_id)
    try:
        saved = devices.async_save(msg["device_key"], settings)
    except vol.Invalid as err:
        connection.send_error(msg["id"], websocket_api.ERR_INVALID_FORMAT, str(err))
        return
    connection.send_result(msg["id"], {"settings": saved})


@websocket_api.websocket_command(
    {
        probatio.Required("type"): WS_TYPE_DEVICE_OPTIONS,
        probatio.Required("camera_entity_id"): cv.entity_id,
    }
)
@websocket_api.async_response
async def ws_device_options(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """The choices for the settings dialog: the doorbell's video channels (their resolutions label
    the video quality choices), ringtones, the UniFi Chimes' settings for the doorbell (shown for
    reference, and a new device's chime), and Companion app devices."""

    camera_entity_id = msg["camera_entity_id"]
    if not connection.user.permissions.check_entity(camera_entity_id, POLICY_READ):
        raise Unauthorized(entity_id=camera_entity_id)

    try:
        ringtones = await async_ringtones(async_get_protect_api(hass, camera_entity_id))
    except DoorEntryError as err:
        _LOGGER.debug("No ringtones for %s: %s", camera_entity_id, err)
        ringtones = []
    rings = await _async_chime_rings(hass, camera_entity_id, ringtones)
    try:
        video_channels = camera_details(async_get_protect_camera(hass, camera_entity_id))["channels"]
    except DoorEntryError as err:
        _LOGGER.debug("No video channels for %s: %s", camera_entity_id, err)
        video_channels = []

    connection.send_result(
        msg["id"],
        {
            "video_channels": video_channels,
            "ringtones": [
                {"id": ringtone.ringtone_id, "name": ringtone.name} for ringtone in ringtones
            ],
            "chimes": [
                {
                    "name": ring.chime_name,
                    "ringtone_id": ring.ringtone_id,
                    "repeat_times": ring.repeat_times,
                }
                for ring in rings
            ],
            "default_chime": default_chime(rings),
            "companion_devices": [
                {"id": device.device_id, "name": device.name, "android": device.android}
                for device in async_companion_devices(hass)
            ],
        },
    )


@websocket_api.websocket_command(
    {
        probatio.Required("type"): WS_TYPE_DEVICE_CHECK_WAKE,
        probatio.Required("device_key"): DEVICE_KEY,
    }
)
@callback
def ws_device_check_wake(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Check this device's auto-wake settings, then wake it as a test (a subscription)."""

    if (devices := _device_settings(hass)) is None:
        _not_loaded(connection, msg["id"])
        return
    msg_id = msg["id"]
    open_ = True

    @callback
    def send(data: dict[str, Any]) -> None:
        if open_:
            connection.send_message(websocket_api.event_message(msg_id, data))

    @callback
    def unsubscribe() -> None:
        # The screen going off can close the connection: the test carries on, and saves its result.
        nonlocal open_
        open_ = False

    connection.subscriptions[msg_id] = unsubscribe
    connection.send_result(msg_id)
    hass.config_entries.async_loaded_entries(DOMAIN)[0].async_create_background_task(
        hass, devices.async_check_wake(msg["device_key"], send), f"{DOMAIN} check wake"
    )
