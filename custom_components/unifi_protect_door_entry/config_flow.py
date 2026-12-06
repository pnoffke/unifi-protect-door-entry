"""Config flow for UniFi Protect Door Entry.

Setting up the integration only needs confirming. Each door is then added as a subentry, in two
steps: the door (doorbell, door release, release time), then access (NFC tags and phones to
notify). Reconfiguring a door runs the same steps with its current settings.
"""

from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.config_entries import (
    SOURCE_RECONFIGURE,
    ConfigEntry,
    ConfigFlow,
    ConfigFlowResult,
    ConfigSubentryFlow,
    SubentryFlowResult,
)
from homeassistant.const import CONF_NAME
from homeassistant.core import callback
from homeassistant.helpers import device_registry as dr, entity_registry as er
from homeassistant.helpers.selector import (
    EntitySelector,
    EntitySelectorConfig,
    NumberSelector,
    NumberSelectorConfig,
    NumberSelectorMode,
    SelectOptionDict,
    SelectSelector,
    SelectSelectorConfig,
    SelectSelectorMode,
    TextSelector,
)
from homeassistant.util import slugify

from .const import (
    CONF_CAMERA_ENTITY_ID,
    CONF_NFC_TAGS,
    CONF_NOTIFY_SERVICES,
    CONF_RELEASE_ENTITY_ID,
    CONF_RELEASE_MODE,
    CONF_RELEASE_SECONDS,
    DEFAULT_RELEASE_SECONDS,
    DOMAIN,
    RELEASE_MODE_RELAY,
    RELEASE_MODE_TIMER,
    SUBENTRY_TYPE_DOOR,
    UNIFIPROTECT_DOMAIN,
)
from .protect import DoorEntryError, async_get_protect_api, nfc_tags

DOOR_SCHEMA = vol.Schema(
    {
        vol.Required(CONF_CAMERA_ENTITY_ID): EntitySelector(
            EntitySelectorConfig(integration=UNIFIPROTECT_DOMAIN, domain="camera")
        ),
        vol.Optional(CONF_NAME): TextSelector(),
        vol.Required(CONF_RELEASE_ENTITY_ID): EntitySelector(
            EntitySelectorConfig(domain=["switch", "input_boolean"])
        ),
        vol.Required(CONF_RELEASE_MODE): SelectSelector(
            SelectSelectorConfig(
                options=[RELEASE_MODE_TIMER, RELEASE_MODE_RELAY],
                mode=SelectSelectorMode.LIST,
                translation_key=CONF_RELEASE_MODE,
            )
        ),
        vol.Required(CONF_RELEASE_SECONDS): NumberSelector(
            NumberSelectorConfig(
                min=1, max=30, step=1, mode=NumberSelectorMode.BOX, unit_of_measurement="s"
            )
        ),
    }
)


class DoorEntryConfigFlow(ConfigFlow, domain=DOMAIN):
    """Set up UniFi Protect Door Entry."""

    VERSION = 1

    @classmethod
    @callback
    def async_get_supported_subentry_types(
        cls, config_entry: ConfigEntry
    ) -> dict[str, type[ConfigSubentryFlow]]:
        return {SUBENTRY_TYPE_DOOR: DoorSubentryFlow}

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        if not self.hass.config_entries.async_entries(UNIFIPROTECT_DOMAIN):
            return self.async_abort(reason="unifiprotect_not_configured")
        if user_input is not None:
            return self.async_create_entry(title="UniFi Protect Door Entry", data={})
        return self.async_show_form(step_id="user")


class DoorSubentryFlow(ConfigSubentryFlow):
    """Add or reconfigure a door."""

    def __init__(self) -> None:
        self._data: dict[str, Any] = {}

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> SubentryFlowResult:
        self._data = {
            CONF_RELEASE_MODE: RELEASE_MODE_TIMER,
            CONF_RELEASE_SECONDS: DEFAULT_RELEASE_SECONDS,
        }
        return await self.async_step_door()

    async def async_step_reconfigure(
        self, user_input: dict[str, Any] | None = None
    ) -> SubentryFlowResult:
        self._data = dict(self._get_reconfigure_subentry().data)
        return await self.async_step_door()

    async def async_step_door(
        self, user_input: dict[str, Any] | None = None
    ) -> SubentryFlowResult:
        errors: dict[str, str] = {}
        if user_input is not None:
            camera_entity_id = user_input[CONF_CAMERA_ENTITY_ID]
            if self._camera_has_door(camera_entity_id):
                errors[CONF_CAMERA_ENTITY_ID] = "already_configured"
            else:
                try:
                    async_get_protect_api(self.hass, camera_entity_id)
                except DoorEntryError:
                    errors[CONF_CAMERA_ENTITY_ID] = "protect_unavailable"
            if not errors:
                self._data.update(user_input)
                self._data[CONF_RELEASE_SECONDS] = int(user_input[CONF_RELEASE_SECONDS])
                self._data[CONF_NAME] = (
                    user_input.get(CONF_NAME) or ""
                ).strip() or self._camera_name(camera_entity_id)
                return await self.async_step_access()

        return self.async_show_form(
            step_id="door",
            data_schema=self.add_suggested_values_to_schema(
                DOOR_SCHEMA, user_input or self._data
            ),
            errors=errors,
        )

    async def async_step_access(
        self, user_input: dict[str, Any] | None = None
    ) -> SubentryFlowResult:
        if user_input is not None:
            self._data[CONF_NFC_TAGS] = user_input.get(CONF_NFC_TAGS, [])
            self._data[CONF_NOTIFY_SERVICES] = user_input.get(CONF_NOTIFY_SERVICES, [])
            title = self._data[CONF_NAME]
            unique_id = self._data[CONF_CAMERA_ENTITY_ID]
            if self.source == SOURCE_RECONFIGURE:
                return self.async_update_and_abort(
                    self._get_entry(),
                    self._get_reconfigure_subentry(),
                    title=title,
                    data=self._data,
                    unique_id=unique_id,
                )
            return self.async_create_entry(title=title, data=self._data, unique_id=unique_id)

        tag_options = self._nfc_tag_options()
        schema = vol.Schema(
            {
                vol.Optional(CONF_NFC_TAGS): SelectSelector(
                    SelectSelectorConfig(
                        options=tag_options, multiple=True, mode=SelectSelectorMode.LIST
                    )
                ),
                vol.Optional(CONF_NOTIFY_SERVICES): SelectSelector(
                    SelectSelectorConfig(
                        options=self._notify_options(),
                        multiple=True,
                        mode=SelectSelectorMode.LIST,
                    )
                ),
            }
        )
        return self.async_show_form(
            step_id="access",
            data_schema=self.add_suggested_values_to_schema(
                schema,
                {
                    CONF_NFC_TAGS: self._data.get(CONF_NFC_TAGS, []),
                    CONF_NOTIFY_SERVICES: self._data.get(CONF_NOTIFY_SERVICES, []),
                },
            ),
            description_placeholders={
                "door": self._data[CONF_NAME],
                "no_tags": (
                    "" if tag_options else "\n\nNo NFC tags are registered in UniFi Protect."
                ),
            },
        )

    def _camera_has_door(self, camera_entity_id: str) -> bool:
        """Whether another door already uses this doorbell."""

        editing = (
            self._get_reconfigure_subentry().subentry_id
            if self.source == SOURCE_RECONFIGURE
            else None
        )
        return any(
            subentry.subentry_id != editing
            and subentry.data.get(CONF_CAMERA_ENTITY_ID) == camera_entity_id
            for subentry in self._get_entry().subentries.values()
        )

    def _camera_name(self, camera_entity_id: str) -> str:
        """A default name for the door: the doorbell's device name."""

        entity = er.async_get(self.hass).async_get(camera_entity_id)
        if entity and entity.device_id:
            device = dr.async_get(self.hass).async_get(entity.device_id)
            if device and (name := device.name_by_user or device.name):
                return name.strip()
        if state := self.hass.states.get(camera_entity_id):
            return state.name.strip()
        return camera_entity_id

    def _nfc_tag_options(self) -> list[SelectOptionDict]:
        """The console's NFC tags with who they're assigned to, and any selected since removed."""

        selected: list[str] = self._data.get(CONF_NFC_TAGS, [])
        try:
            tags = nfc_tags(async_get_protect_api(self.hass, self._data[CONF_CAMERA_ENTITY_ID]))
        except DoorEntryError:
            tags = []

        options = []
        for tag in tags:
            label = f"{tag.user_name or 'Not assigned'} ({tag.nfc_id})"
            if not tag.user_active:
                label += " - user not active in UniFi Protect"
            options.append(SelectOptionDict(value=tag.nfc_id, label=label))
        known = {tag.nfc_id for tag in tags}
        options.extend(
            SelectOptionDict(value=nfc_id, label=f"{nfc_id} - no longer in UniFi Protect")
            for nfc_id in selected
            if nfc_id not in known
        )
        return options

    def _notify_options(self) -> list[SelectOptionDict]:
        """The Home Assistant Companion app notify actions, named after their phones."""

        phone_names = {
            f"mobile_app_{slugify(entry.data['device_name'])}": entry.data["device_name"]
            for entry in self.hass.config_entries.async_entries("mobile_app")
            if entry.data.get("device_name")
        }
        services = sorted(
            service
            for service in self.hass.services.async_services_for_domain("notify")
            if service.startswith("mobile_app_")
        )
        selected: list[str] = self._data.get(CONF_NOTIFY_SERVICES, [])
        services += [service for service in selected if service not in services]
        return [
            SelectOptionDict(
                value=service, label=f"{phone_names.get(service, service)} (notify.{service})"
            )
            for service in services
        ]
