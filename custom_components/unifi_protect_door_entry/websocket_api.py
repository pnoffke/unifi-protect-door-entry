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
"""

from __future__ import annotations

import logging
from typing import Any

import aiohttp
import probatio

from homeassistant.auth.permissions.const import POLICY_READ
from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import Unauthorized
from homeassistant.helpers import config_validation as cv

from .const import DOMAIN, ERR_CONNECTION_FAILED, ERR_NOT_LOADED, WS_TYPE_WEBRTC_BOOTSTRAP
from .protect import DoorEntryError, async_get_protect_camera, camera_details
from .webrtc_client import WebrtcClient, WebrtcSessions

_LOGGER = logging.getLogger(__name__)


@callback
def async_register_websocket_api(hass: HomeAssistant) -> None:
    websocket_api.async_register_command(hass, ws_webrtc_bootstrap)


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
