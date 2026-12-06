"""The release_door and end_door_release actions.

The card's door button uses these, so the card and NFC tags share the door's release time, its
checks that the release turned off and its notifications. They're available to automations and
scripts too.

The user must be allowed to control the door release entity: a dashboard user who could turn it
on directly can release the door, and no one else.
"""

from __future__ import annotations

from homeassistant.auth.permissions.const import POLICY_CONTROL
from homeassistant.core import HomeAssistant, ServiceCall, callback
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError, Unauthorized
from homeassistant.helpers import config_validation as cv
import voluptuous as vol

from .const import (
    ATTR_CAMERA_ENTITY_ID,
    DOMAIN,
    METHOD_ACTION,
    SERVICE_END_DOOR_RELEASE,
    SERVICE_RELEASE_DOOR,
)
from .door import Door

SERVICE_SCHEMA = vol.Schema({vol.Required(ATTR_CAMERA_ENTITY_ID): cv.entity_id})


@callback
def async_register_services(hass: HomeAssistant) -> None:
    async def release_door(call: ServiceCall) -> None:
        door = _door_for_call(hass, call)
        user_name = await _async_check_user(hass, call, door)
        try:
            await door.async_release(method=METHOD_ACTION, context=call.context, name=user_name)
        except HomeAssistantError as err:
            raise HomeAssistantError(
                translation_domain=DOMAIN,
                translation_key="release_failed",
                translation_placeholders={"door": door.config.name, "error": str(err)},
            ) from err

    async def end_door_release(call: ServiceCall) -> None:
        door = _door_for_call(hass, call)
        await _async_check_user(hass, call, door)
        try:
            await door.async_end_release(call.context)
        except HomeAssistantError as err:
            raise HomeAssistantError(
                translation_domain=DOMAIN,
                translation_key="end_release_failed",
                translation_placeholders={"door": door.config.name, "error": str(err)},
            ) from err

    hass.services.async_register(DOMAIN, SERVICE_RELEASE_DOOR, release_door, SERVICE_SCHEMA)
    hass.services.async_register(
        DOMAIN, SERVICE_END_DOOR_RELEASE, end_door_release, SERVICE_SCHEMA
    )


@callback
def _door_for_call(hass: HomeAssistant, call: ServiceCall) -> Door:
    camera_entity_id = call.data[ATTR_CAMERA_ENTITY_ID]
    for entry in hass.config_entries.async_loaded_entries(DOMAIN):
        if door := entry.runtime_data.door_for_camera(camera_entity_id):
            return door
    # The card falls back to switching the door release itself on this error.
    raise ServiceValidationError(
        translation_domain=DOMAIN,
        translation_key="door_not_configured",
        translation_placeholders={"camera_entity_id": camera_entity_id},
    )


async def _async_check_user(hass: HomeAssistant, call: ServiceCall, door: Door) -> str | None:
    """Check the user may control the door release. Returns their name, for the logbook."""

    if call.context.user_id is None:
        return None
    user = await hass.auth.async_get_user(call.context.user_id)
    if user is None:
        raise Unauthorized(context=call.context)
    entity_id = door.config.release_entity_id
    if not user.permissions.check_entity(entity_id, POLICY_CONTROL):
        raise Unauthorized(context=call.context, entity_id=entity_id, permission=POLICY_CONTROL)
    return user.name
