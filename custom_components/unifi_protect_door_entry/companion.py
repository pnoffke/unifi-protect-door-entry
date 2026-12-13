"""Devices running the Home Assistant Companion app: listing them, and waking Android ones.

An Android device is woken with two Companion app notification commands: command_screen_on, then
command_webview to open the dashboard the door entry card is on. The second needs the app's
"Display over other apps" permission, which the app asks for the first time it gets the command.
iOS doesn't let an app be woken this way.
"""

from __future__ import annotations

from dataclasses import dataclass
import logging

from homeassistant.core import Context, HomeAssistant, State, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import device_registry as dr, entity_registry as er
from homeassistant.util import slugify

from .const import MOBILE_APP_DOMAIN

_LOGGER = logging.getLogger(__name__)


@dataclass(frozen=True, kw_only=True)
class CompanionDevice:
    """A device running the Companion app."""

    device_id: str
    name: str
    android: bool
    notify_service: str


@callback
def async_companion_devices(hass: HomeAssistant) -> list[CompanionDevice]:
    """The Companion app devices, by name."""

    registry = dr.async_get(hass)
    devices = []
    for entry in hass.config_entries.async_entries(MOBILE_APP_DOMAIN):
        name = entry.data.get("device_name")
        if not name:
            continue
        for device in dr.async_entries_for_config_entry(registry, entry.entry_id):
            devices.append(
                CompanionDevice(
                    device_id=device.id,
                    name=device.name_by_user or name,
                    android=entry.data.get("os_name") == "Android",
                    notify_service=f"mobile_app_{slugify(name)}",
                )
            )
    return sorted(devices, key=lambda device: device.name.casefold())


@callback
def async_get_companion_device(hass: HomeAssistant, device_id: str) -> CompanionDevice | None:
    return next(
        (device for device in async_companion_devices(hass) if device.device_id == device_id),
        None,
    )


@callback
def async_get_companion_sensor(
    hass: HomeAssistant, device_id: str, unique_id_suffix: str
) -> tuple[er.RegistryEntry | None, State | None]:
    """A Companion app sensor of the device, and its state. The entry is None if there's none."""

    for entity in er.async_entries_for_device(
        er.async_get(hass), device_id, include_disabled_entities=True
    ):
        if entity.platform == MOBILE_APP_DOMAIN and entity.unique_id.endswith(
            f"_{unique_id_suffix}"
        ):
            return entity, hass.states.get(entity.entity_id)
    return None, None


async def async_wake(
    hass: HomeAssistant, device: CompanionDevice, path: str, context: Context | None = None
) -> None:
    """Turn the device's screen on and open the dashboard at path."""

    if not hass.services.has_service("notify", device.notify_service):
        raise HomeAssistantError(f"notify.{device.notify_service} doesn't exist")
    await hass.services.async_call(
        "notify",
        device.notify_service,
        {"message": "command_screen_on"},
        blocking=True,
        context=context,
    )
    await hass.services.async_call(
        "notify",
        device.notify_service,
        {"message": "command_webview", "data": {"command": path}},
        blocking=True,
        context=context,
    )
    _LOGGER.debug("Woke %s to %s", device.name, path)
