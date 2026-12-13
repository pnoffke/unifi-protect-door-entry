"""Serving the doorbell's UniFi Protect ringtones to the card, for its chime.

The card fetches a ringtone with the user's Home Assistant credentials and plays it in the browser.
The user must be allowed to read the camera entity.
"""

from __future__ import annotations

from http import HTTPStatus

from aiohttp import web

from homeassistant.auth.permissions.const import POLICY_READ
from homeassistant.components.http import KEY_HASS, KEY_HASS_USER, HomeAssistantView
from homeassistant.exceptions import Unauthorized

from .const import DOMAIN, RINGTONE_URL
from .protect import DoorEntryError, async_get_protect_api, async_ringtone_audio


class RingtoneView(HomeAssistantView):
    """A UniFi Protect ringtone, as MP3."""

    url = RINGTONE_URL
    name = f"api:{DOMAIN}:ringtone"
    requires_auth = True

    async def get(
        self, request: web.Request, entity_id: str, ringtone_id: str
    ) -> web.Response:
        hass = request.app[KEY_HASS]
        user = request[KEY_HASS_USER]
        if not user.permissions.check_entity(entity_id, POLICY_READ):
            raise Unauthorized(entity_id=entity_id)
        try:
            api = async_get_protect_api(hass, entity_id)
            audio = await async_ringtone_audio(api, ringtone_id)
        except DoorEntryError as err:
            return web.Response(status=HTTPStatus.NOT_FOUND, text=str(err))
        return web.Response(
            body=audio,
            content_type="audio/mpeg",
            headers={"Cache-Control": "private, max-age=86400"},
        )
