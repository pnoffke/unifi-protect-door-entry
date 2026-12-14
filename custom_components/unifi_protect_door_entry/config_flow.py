"""Config flow for UniFi Protect Door Entry.

Setting up the integration only needs confirming. Each door is then added as a subentry, in three
steps: the door (doorbell, door release, release time), access (the NFC tags and people's
fingerprints that open it) and notifications (which phones are told about what). Reconfiguring a
door runs the same steps with its current settings.

The doorbell is chosen as a device of the UniFi Protect integration; its camera entity is found from
the device when it's needed (see async_get_doorbell_camera_entity_id).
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
from homeassistant.data_entry_flow import section
from homeassistant.helpers import device_registry as dr, entity_registry as er
from homeassistant.helpers.selector import (
    DeviceFilterSelectorConfig,
    DeviceSelector,
    DeviceSelectorConfig,
    EntityFilterSelectorConfig,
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
    CONF_DOORBELL_DEVICE_ID,
    CONF_FINGERPRINT_USERS,
    CONF_NFC_TAGS,
    CONF_NOTIFY_FAILURE,
    CONF_NOTIFY_FINGERPRINT,
    CONF_NOTIFY_NFC,
    CONF_NOTIFY_ON,
    CONF_NOTIFY_SERVICES,
    CONF_RELEASE_ENTITY_ID,
    CONF_RELEASE_MODE,
    CONF_RELEASE_SECONDS,
    CONF_RELAY_TIMER_PARAMETER,
    DEFAULT_RELEASE_SECONDS,
    DOMAIN,
    EVENT_ENTITY_FINGERPRINT,
    EVENT_ENTITY_NFC,
    NOTIFY_ON_BOTH,
    NOTIFY_ON_FINGERPRINT,
    NOTIFY_ON_NFC,
    NOTIFY_ON_NONE,
    RELEASE_MODE_RELAY,
    RELEASE_MODE_TIMER,
    SECTION_FINGERPRINT,
    SECTION_NFC,
    SUBENTRY_TYPE_DOOR,
    UNIFIPROTECT_DOMAIN,
)
from .protect import (
    DoorEntryError,
    async_get_doorbell_camera_entity_id,
    async_get_event_entity_id,
    async_get_protect_api,
    async_refresh_access,
    nfc_tags,
    protect_users,
)

DOOR_SCHEMA = vol.Schema(
    {
        # UniFi Protect devices with a camera: its doorbells and cameras.
        vol.Required(CONF_DOORBELL_DEVICE_ID): DeviceSelector(
            DeviceSelectorConfig(
                filter=[DeviceFilterSelectorConfig(integration=UNIFIPROTECT_DOMAIN)],
                entity=[
                    EntityFilterSelectorConfig(integration=UNIFIPROTECT_DOMAIN, domain="camera")
                ],
            )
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
        vol.Optional(CONF_RELAY_TIMER_PARAMETER): NumberSelector(
            NumberSelectorConfig(min=1, max=255, step=1, mode=NumberSelectorMode.BOX)
        ),
    }
)


class DoorEntryConfigFlow(ConfigFlow, domain=DOMAIN):
    """Set up UniFi Protect Door Entry."""

    VERSION = 1
    # 1.2 (0.5.0): doors have their doorbell's device, rather than its camera entity.
    MINOR_VERSION = 2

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
        # Doors set up before 0.3.0 have one list of phones, for NFC entries and failures.
        if (legacy := self._data.pop(CONF_NOTIFY_SERVICES, None)) is not None:
            self._data.setdefault(CONF_NOTIFY_NFC, legacy)
            self._data.setdefault(CONF_NOTIFY_FAILURE, legacy)
        # Doors set up before 0.5.0 that couldn't be migrated have their doorbell's camera entity:
        # suggest its device, if it still has one, and choosing the doorbell replaces it.
        if (camera_entity_id := self._data.pop(CONF_CAMERA_ENTITY_ID, None)) is not None:
            entity = er.async_get(self.hass).async_get(camera_entity_id)
            if entity is not None and entity.device_id is not None:
                self._data.setdefault(CONF_DOORBELL_DEVICE_ID, entity.device_id)
        return await self.async_step_door()

    async def async_step_door(
        self, user_input: dict[str, Any] | None = None
    ) -> SubentryFlowResult:
        errors: dict[str, str] = {}
        if user_input is not None:
            device_id = user_input[CONF_DOORBELL_DEVICE_ID]
            camera_entity_id = async_get_doorbell_camera_entity_id(self.hass, device_id)
            if camera_entity_id is None:
                errors[CONF_DOORBELL_DEVICE_ID] = "no_camera"
            elif self._doorbell_has_door(device_id):
                errors[CONF_DOORBELL_DEVICE_ID] = "already_configured"
            else:
                try:
                    async_get_protect_api(self.hass, camera_entity_id)
                except DoorEntryError:
                    errors[CONF_DOORBELL_DEVICE_ID] = "protect_unavailable"
            if not errors:
                self._data.update(user_input)
                self._data[CONF_RELEASE_SECONDS] = int(user_input[CONF_RELEASE_SECONDS])
                # Optional: cleared on reconfiguring, it's not in the input.
                if (parameter := user_input.get(CONF_RELAY_TIMER_PARAMETER)) is None:
                    self._data.pop(CONF_RELAY_TIMER_PARAMETER, None)
                else:
                    self._data[CONF_RELAY_TIMER_PARAMETER] = int(parameter)
                self._data[CONF_NAME] = (
                    user_input.get(CONF_NAME) or ""
                ).strip() or self._doorbell_name(device_id)
                return await self.async_step_access()

        return self.async_show_form(
            step_id="door",
            data_schema=self.add_suggested_values_to_schema(
                DOOR_SCHEMA, user_input or self._data
            ),
            errors=errors,
            # The button reads "Next": the access step follows.
            last_step=False,
        )

    async def async_step_access(
        self, user_input: dict[str, Any] | None = None
    ) -> SubentryFlowResult:
        has_nfc, has_fingerprint = self._doorbell_readers()
        if user_input is not None:
            if has_nfc:
                self._data[CONF_NFC_TAGS] = user_input[SECTION_NFC].get(CONF_NFC_TAGS, [])
            if has_fingerprint:
                self._data[CONF_FINGERPRINT_USERS] = user_input[SECTION_FINGERPRINT].get(
                    CONF_FINGERPRINT_USERS, []
                )
            return await self.async_step_notifications()

        if has_nfc or has_fingerprint:
            # UniFi Protect only fetches the tags and users when it starts, so fetch them now
            # to list any added on the console since (see async_refresh_access for why).
            try:
                api = async_get_protect_api(self.hass, self._camera_entity_id())
            except DoorEntryError:
                pass
            else:
                await async_refresh_access(api)

        fields: dict[Any, Any] = {}
        suggested: dict[str, Any] = {}
        if has_nfc:
            fields[vol.Required(SECTION_NFC)] = section(
                vol.Schema({vol.Optional(CONF_NFC_TAGS): self._multi(self._nfc_tag_options())}),
                {"collapsed": False},
            )
            suggested[SECTION_NFC] = {CONF_NFC_TAGS: self._data.get(CONF_NFC_TAGS, [])}
        if has_fingerprint:
            fields[vol.Required(SECTION_FINGERPRINT)] = section(
                vol.Schema(
                    {
                        vol.Optional(CONF_FINGERPRINT_USERS): self._multi(
                            self._fingerprint_options()
                        )
                    }
                ),
                {"collapsed": False},
            )
            suggested[SECTION_FINGERPRINT] = {
                CONF_FINGERPRINT_USERS: self._data.get(CONF_FINGERPRINT_USERS, [])
            }
        return self.async_show_form(
            step_id="access",
            data_schema=self.add_suggested_values_to_schema(vol.Schema(fields), suggested),
            description_placeholders={
                "door": self._data[CONF_NAME],
                "no_readers": (
                    ""
                    if has_nfc or has_fingerprint
                    else "\n\nThis doorbell has no NFC or fingerprint reader."
                ),
            },
            last_step=False,
        )

    async def async_step_notifications(
        self, user_input: dict[str, Any] | None = None
    ) -> SubentryFlowResult:
        phones = self._phones()
        if user_input is not None:
            notify_on = {
                service: user_input.get(label, NOTIFY_ON_NONE) for label, service in phones.items()
            }
            self._data[CONF_NOTIFY_NFC] = [
                service for service, on in notify_on.items() if on in (NOTIFY_ON_NFC, NOTIFY_ON_BOTH)
            ]
            self._data[CONF_NOTIFY_FINGERPRINT] = [
                service
                for service, on in notify_on.items()
                if on in (NOTIFY_ON_FINGERPRINT, NOTIFY_ON_BOTH)
            ]
            # Every phone told about entries also gets the critical alert if the door release
            # doesn't confirm it turned off.
            self._data[CONF_NOTIFY_FAILURE] = [
                service for service, on in notify_on.items() if on != NOTIFY_ON_NONE
            ]
            title = self._data[CONF_NAME]
            unique_id = self._data[CONF_DOORBELL_DEVICE_ID]
            if self.source == SOURCE_RECONFIGURE:
                return self.async_update_and_abort(
                    self._get_entry(),
                    self._get_reconfigure_subentry(),
                    title=title,
                    data=self._data,
                    unique_id=unique_id,
                )
            return self.async_create_entry(title=title, data=self._data, unique_id=unique_id)

        has_nfc, has_fingerprint = self._doorbell_readers()
        choices = [NOTIFY_ON_NONE]
        if has_nfc:
            choices.append(NOTIFY_ON_NFC)
        if has_fingerprint:
            choices.append(NOTIFY_ON_FINGERPRINT)
        if has_nfc and has_fingerprint:
            choices.append(NOTIFY_ON_BOTH)
        selector = SelectSelector(
            SelectSelectorConfig(
                options=choices,
                mode=SelectSelectorMode.DROPDOWN,
                translation_key=CONF_NOTIFY_ON,
            )
        )

        nfc = set(self._data.get(CONF_NOTIFY_NFC, []))
        fingerprint = set(self._data.get(CONF_NOTIFY_FINGERPRINT, []))
        failure = set(self._data.get(CONF_NOTIFY_FAILURE, []))
        fields: dict[Any, Any] = {}
        for label, service in phones.items():
            if service in nfc and service in fingerprint:
                current = NOTIFY_ON_BOTH
            elif service in nfc:
                current = NOTIFY_ON_NFC
            elif service in fingerprint:
                current = NOTIFY_ON_FINGERPRINT
            elif service in failure:
                # Only the critical alert (a door set up before 0.3.0 without NFC tags).
                current = NOTIFY_ON_NFC if has_nfc else choices[-1]
            else:
                current = NOTIFY_ON_NONE
            if current not in choices:
                current = NOTIFY_ON_NFC if has_nfc else NOTIFY_ON_NONE
            # The field's name is the phone's name: the form shows it as the label.
            fields[vol.Required(label, default=current)] = selector

        return self.async_show_form(
            step_id="notifications",
            data_schema=vol.Schema(fields),
            description_placeholders={
                "door": self._data[CONF_NAME],
                "no_phones": (
                    ""
                    if phones
                    else "\n\nNo phones have the Home Assistant Companion app set up."
                ),
            },
            last_step=True,
        )

    @staticmethod
    def _multi(options: list[SelectOptionDict]) -> SelectSelector:
        """Tick boxes for each option."""
        return SelectSelector(
            SelectSelectorConfig(options=options, multiple=True, mode=SelectSelectorMode.LIST)
        )

    def _camera_entity_id(self) -> str:
        """The chosen doorbell's camera entity (it has one: the door step checks)."""
        return (
            async_get_doorbell_camera_entity_id(self.hass, self._data[CONF_DOORBELL_DEVICE_ID])
            or ""
        )

    def _doorbell_readers(self) -> tuple[bool, bool]:
        """Whether the doorbell has an NFC reader, and a fingerprint reader."""
        camera_entity_id = self._camera_entity_id()
        return (
            async_get_event_entity_id(self.hass, camera_entity_id, EVENT_ENTITY_NFC) is not None,
            async_get_event_entity_id(self.hass, camera_entity_id, EVENT_ENTITY_FINGERPRINT)
            is not None,
        )

    def _doorbell_has_door(self, device_id: str) -> bool:
        """Whether another door already uses this doorbell."""

        editing = (
            self._get_reconfigure_subentry().subentry_id
            if self.source == SOURCE_RECONFIGURE
            else None
        )
        registry = er.async_get(self.hass)

        def doorbell(data: Any) -> str | None:
            if (device := data.get(CONF_DOORBELL_DEVICE_ID)) is not None:
                return device
            # A door set up before 0.5.0 that couldn't be migrated.
            camera_entity_id = data.get(CONF_CAMERA_ENTITY_ID)
            camera = registry.async_get(camera_entity_id) if camera_entity_id else None
            return camera.device_id if camera else None

        return any(
            subentry.subentry_id != editing and doorbell(subentry.data) == device_id
            for subentry in self._get_entry().subentries.values()
        )

    def _doorbell_name(self, device_id: str) -> str:
        """A default name for the door: the doorbell's device name."""

        device = dr.async_get(self.hass).async_get(device_id)
        if device and (name := (device.name_by_user or device.name or "").strip()):
            return name
        return "Door"

    def _nfc_tag_options(self) -> list[SelectOptionDict]:
        """The console's NFC tags with who they're assigned to, and any selected since removed."""

        selected: list[str] = self._data.get(CONF_NFC_TAGS, [])
        try:
            tags = nfc_tags(async_get_protect_api(self.hass, self._camera_entity_id()))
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

    def _fingerprint_options(self) -> list[SelectOptionDict]:
        """The console's users, whose fingerprints can be registered, and any selected since removed."""

        selected: list[str] = self._data.get(CONF_FINGERPRINT_USERS, [])
        try:
            users = protect_users(async_get_protect_api(self.hass, self._camera_entity_id()))
        except DoorEntryError:
            users = []

        options = [
            SelectOptionDict(
                value=user.ulp_id,
                label=user.name if user.active else f"{user.name} - not active in UniFi Protect",
            )
            for user in users
        ]
        known = {user.ulp_id for user in users}
        options.extend(
            SelectOptionDict(value=ulp_id, label=f"{ulp_id} - no longer in UniFi Protect")
            for ulp_id in selected
            if ulp_id not in known
        )
        return options

    def _phones(self) -> dict[str, str]:
        """The Home Assistant Companion app notify actions, by their phones' names."""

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
        # Phones the door notifies, even if their notify action has gone, so they can be removed.
        selected = [
            service
            for key in (CONF_NOTIFY_NFC, CONF_NOTIFY_FINGERPRINT, CONF_NOTIFY_FAILURE)
            for service in self._data.get(key, [])
        ]
        services += list(dict.fromkeys(s for s in selected if s not in services))

        phones: dict[str, str] = {}
        for service in services:
            label = phone_names.get(service, service)
            if label in phones:
                label = f"{label} ({service})"
            phones[label] = service
        return phones
