"""WebRTC signalling client for UniFi Protect cameras.

Relays a browser's SDP offer to the UniFi Protect console's WebRTC signalling websocket, and
passes the console's answer and ICE candidates back through a callback.

The offer only sets up data channels between the browser and the console. The browser then
requests the live streams and talkback over those data channels itself, and the console sends
media to the browser directly: Home Assistant is only involved in this first handshake.
"""

from __future__ import annotations

import asyncio
from collections.abc import Callable
import json
import logging
from typing import TYPE_CHECKING, Any

import aiohttp
from aiohttp import ClientSession, ClientWebSocketResponse, CookieJar, WSMsgType

from homeassistant.core import HomeAssistant
from homeassistant.helpers.aiohttp_client import async_create_clientsession

if TYPE_CHECKING:
    from uiprotect.data import Camera

_LOGGER = logging.getLogger(__name__)

WEBRTC_WS_PATH = "/api/ws/webrtc/local"
STUN_SERVERS = ["stun:global.stun.twilio.com:3478", "stun:stun.l.google.com:19302"]

# The handshake normally completes within a few seconds. If the browser never finishes it (e.g.
# the page was closed mid-handshake and the unsubscribe was lost), the websocket is closed after
# this long so it doesn't leak.
MAX_LIFETIME_SECONDS = 60

_CLOSE_MESSAGE_TYPES = {WSMsgType.CLOSE, WSMsgType.CLOSING, WSMsgType.CLOSED}

# Called with the console's event name ('answer', 'icecandidate', 'sdpcomplete', ...) and the
# whole message.
MessageCallback = Callable[[str, dict[str, Any]], None]


class WebrtcClient:
    """One browser's signalling session with the UniFi Protect console."""

    def __init__(
        self,
        hass: HomeAssistant,
        camera: Camera,
        client_id: str,
        on_message: MessageCallback,
        on_closed: Callable[[WebrtcClient], None] | None = None,
    ) -> None:
        self.hass = hass
        self.camera = camera
        self.client_id = client_id
        self._on_message = on_message
        self._on_closed = on_closed

        self._next_seq = 0
        self._session: ClientSession | None = None
        self._websocket: ClientWebSocketResponse | None = None
        self._loop_task: asyncio.Task | None = None
        self._expiry_handle: asyncio.TimerHandle | None = None
        self._closed = False

    def _websocket_url(self) -> str:
        """The console's signalling URL, from the API client's own host and port."""
        # api._url is https://<host>[:<port>], kept up to date by uiprotect.
        return str(self.camera.api._url.with_scheme("wss").with_path(WEBRTC_WS_PATH))  # noqa: SLF001

    async def start(self) -> None:
        """Connect to the console. Messages go to on_message until close() is called."""

        api = self.camera.api
        url = self._websocket_url()
        verify_ssl = bool(getattr(api, "_verify_ssl", False))
        _LOGGER.debug("Opening WebRTC signalling websocket for %s: %s", self.client_id, url)

        # Shares Home Assistant's connection pool, so it's released with detach(), not close().
        self._session = async_create_clientsession(
            self.hass,
            verify_ssl=verify_ssl,
            auto_cleanup=False,
            cookie_jar=CookieJar(unsafe=True),
        )
        try:
            self._websocket = await self._session.ws_connect(
                url,
                headers=api.headers,
                timeout=aiohttp.ClientWSTimeout(ws_close=10),
            )
        except BaseException:
            self._session.detach()
            self._session = None
            raise

        self._loop_task = self.hass.async_create_background_task(
            self._websocket_loop(), f"unifi_protect_door_entry webrtc {self.client_id}"
        )
        self._expiry_handle = self.hass.loop.call_later(MAX_LIFETIME_SECONDS, self._expire)

    async def send_offer(self, offer: str) -> None:
        """Send the browser's SDP offer to the console."""
        await self._send(
            {
                "connectionId": self.client_id,
                "event": "offer",
                "seq": self._get_next_message_seq(),
                "iceServers": [{"credential": "", "urls": STUN_SERVERS, "username": ""}],
                "offer": offer,
            }
        )

    async def end(self) -> None:
        """Finish the handshake: tell the console ICE gathering is complete, then close.

        The browser and console keep talking over their data channels; only the signalling
        websocket closes.
        """
        if not self._closed:
            try:
                await self._send({"event": "icecomplete", "seq": self._get_next_message_seq()})
            except (ConnectionError, aiohttp.ClientError) as err:
                _LOGGER.debug("Couldn't send icecomplete for %s: %s", self.client_id, err)
        await self.close()

    async def close(self) -> None:
        """Close the websocket and its session. Safe to call more than once."""

        if self._closed:
            return
        self._closed = True
        _LOGGER.debug("Closing WebRTC signalling websocket for %s", self.client_id)

        if self._expiry_handle is not None:
            self._expiry_handle.cancel()
            self._expiry_handle = None

        if self._websocket is not None and not self._websocket.closed:
            await self._websocket.close()

        if self._loop_task is not None and self._loop_task is not asyncio.current_task():
            self._loop_task.cancel()
            try:
                await self._loop_task
            except asyncio.CancelledError:
                pass
            except Exception:
                _LOGGER.exception("WebRTC websocket loop failed for %s", self.client_id)

        if self._session is not None:
            self._session.detach()
            self._session = None

        if self._on_closed is not None:
            self._on_closed(self)

    def _expire(self) -> None:
        if not self._closed:
            _LOGGER.warning(
                "WebRTC handshake for %s didn't finish within %s seconds; closing",
                self.client_id,
                MAX_LIFETIME_SECONDS,
            )
            self.hass.async_create_background_task(
                self.close(), f"unifi_protect_door_entry expire {self.client_id}"
            )

    async def _send(self, request: dict[str, Any]) -> None:
        if self._websocket is None or self._websocket.closed:
            raise ConnectionError(f"WebRTC websocket for {self.client_id} is not open")
        await self._websocket.send_json(request)

    async def _websocket_loop(self) -> None:
        assert self._websocket is not None
        try:
            while True:
                msg = await self._websocket.receive()
                if msg.type is WSMsgType.ERROR:
                    _LOGGER.warning("Error from WebRTC websocket for %s: %s", self.client_id, msg.data)
                    break
                if msg.type in _CLOSE_MESSAGE_TYPES:
                    _LOGGER.debug("WebRTC websocket for %s closed by the console", self.client_id)
                    break
                if msg.type is not WSMsgType.TEXT:
                    continue

                # One bad message or failing callback mustn't stop the loop.
                try:
                    data = json.loads(msg.data)
                    event = data["event"]
                except (ValueError, KeyError, TypeError):
                    _LOGGER.warning("Ignoring malformed WebRTC message: %s", msg.data)
                    continue
                _LOGGER.debug("WebRTC message for %s: %s", self.client_id, event)
                try:
                    self._on_message(event, data)
                except Exception:
                    _LOGGER.exception("Failed to forward WebRTC %s for %s", event, self.client_id)
        finally:
            # The console closed the connection, or it failed: release everything.
            if not self._closed:
                self.hass.async_create_background_task(
                    self.close(), f"unifi_protect_door_entry close {self.client_id}"
                )

    def _get_next_message_seq(self) -> int:
        seq = self._next_seq
        self._next_seq += 1
        return seq


class WebrtcSessions:
    """The open signalling sessions, so they can all be closed when the integration unloads."""

    def __init__(self) -> None:
        self._clients: set[WebrtcClient] = set()

    def add(self, client: WebrtcClient) -> None:
        self._clients.add(client)

    def remove(self, client: WebrtcClient) -> None:
        self._clients.discard(client)

    async def async_close_all(self) -> None:
        await asyncio.gather(
            *(client.close() for client in list(self._clients)), return_exceptions=True
        )
        self._clients.clear()
