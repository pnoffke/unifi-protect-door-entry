"""Config flow for UniFi Protect Door Entry: there's nothing to configure, only to confirm."""

from __future__ import annotations

from typing import Any

from homeassistant.config_entries import ConfigFlow, ConfigFlowResult

from .const import DOMAIN, UNIFIPROTECT_DOMAIN


class DoorEntryConfigFlow(ConfigFlow, domain=DOMAIN):
    """Set up UniFi Protect Door Entry."""

    VERSION = 1

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        if not self.hass.config_entries.async_entries(UNIFIPROTECT_DOMAIN):
            return self.async_abort(reason="unifiprotect_not_configured")
        if user_input is not None:
            return self.async_create_entry(title="UniFi Protect Door Entry", data={})
        return self.async_show_form(step_id="user")
