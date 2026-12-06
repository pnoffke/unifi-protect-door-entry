"""A door: releases it for allowed NFC tags and for the card, and makes sure it locks again.

A release turns the door release entity (a switch or input_boolean) on. It ends one of two ways,
as set for the door:

- timer: this integration turns the release off after the release time.
- relay: the relay's own auto turn-off timer ends it. If the release hasn't turned off a few
  seconds after the release time, this integration turns it off.

Then it checks the release really is off: Z-Wave relays are polled, because a lost report would
otherwise leave Home Assistant showing a state the relay isn't in. If it can't confirm the release
is off, it sends a critical alert.

A new release (another NFC scan, or the card's button) while one is in progress starts again,
so a scan is never ignored.
"""

from __future__ import annotations

import asyncio
from collections.abc import Mapping
from dataclasses import dataclass, field
import logging
from typing import Any

from homeassistant.config_entries import ConfigEntry, ConfigSubentry
from homeassistant.const import (
    ATTR_ENTITY_ID,
    CONF_NAME,
    SERVICE_TURN_OFF,
    SERVICE_TURN_ON,
    STATE_OFF,
    STATE_UNAVAILABLE,
)
from homeassistant.core import (
    CALLBACK_TYPE,
    Context,
    Event,
    EventStateChangedData,
    HomeAssistant,
    callback,
    split_entity_id,
)
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.event import async_track_state_change_event
from homeassistant.util import dt as dt_util

from .const import (
    CONF_CAMERA_ENTITY_ID,
    CONF_NFC_TAGS,
    CONF_NOTIFY_SERVICES,
    CONF_RELEASE_ENTITY_ID,
    CONF_RELEASE_MODE,
    CONF_RELEASE_SECONDS,
    DEFAULT_RELEASE_SECONDS,
    DOMAIN,
    EVENT_DOOR,
    EVENT_TYPE_REFUSED,
    EVENT_TYPE_RELEASE_FAILED,
    EVENT_TYPE_RELEASED,
    METHOD_NFC,
    NFC_ATTR_FULL_NAME,
    NFC_ATTR_NFC_ID,
    NFC_ATTR_USER_STATUS,
    NFC_EVENT_TYPE_SCANNED,
    NFC_USER_STATUS_ACTIVE,
    REFUSED_NOT_ALLOWED,
    REFUSED_USER_NOT_ACTIVE,
    RELEASE_MODE_RELAY,
    RELEASE_MODE_TIMER,
)
from .protect import async_get_nfc_event_entity_id
from .webrtc_client import WebrtcSessions

_LOGGER = logging.getLogger(__name__)

# In relay mode, how long after the release time to wait for the relay before turning it off.
RELAY_GRACE_SECONDS = 3.0
# Checking the release is off: wait, poll a Z-Wave relay, wait for its report, check; up to
# VERIFY_ATTEMPTS times, turning it off again after each failed check.
VERIFY_DELAY_SECONDS = 2.0
VERIFY_ATTEMPTS = 3

CRITICAL_PUSH_DATA = {
    # iOS
    "push": {"sound": {"name": "default", "critical": 1, "volume": 1.0}},
    # Android
    "ttl": 0,
    "priority": "high",
    "channel": "alarm_stream",
}


@dataclass(frozen=True, kw_only=True)
class DoorConfig:
    """A door's settings, from its config subentry."""

    name: str
    camera_entity_id: str
    release_entity_id: str
    release_mode: str
    release_seconds: float
    nfc_tags: frozenset[str]
    notify_services: tuple[str, ...]

    @classmethod
    def from_data(cls, data: Mapping[str, Any]) -> DoorConfig:
        return cls(
            name=data[CONF_NAME],
            camera_entity_id=data[CONF_CAMERA_ENTITY_ID],
            release_entity_id=data[CONF_RELEASE_ENTITY_ID],
            release_mode=data.get(CONF_RELEASE_MODE, RELEASE_MODE_TIMER),
            release_seconds=float(data.get(CONF_RELEASE_SECONDS, DEFAULT_RELEASE_SECONDS)),
            nfc_tags=frozenset(data.get(CONF_NFC_TAGS, ())),
            notify_services=tuple(data.get(CONF_NOTIFY_SERVICES, ())),
        )


@dataclass
class DoorEntryData:
    """The config entry's runtime data."""

    sessions: WebrtcSessions = field(default_factory=WebrtcSessions)
    doors: dict[str, Door] = field(default_factory=dict)

    def door_for_camera(self, camera_entity_id: str) -> Door | None:
        for door in self.doors.values():
            if door.config.camera_entity_id == camera_entity_id:
                return door
        return None


class Door:
    """Releases one door and makes sure it locks again."""

    def __init__(
        self, hass: HomeAssistant, entry: ConfigEntry, subentry: ConfigSubentry
    ) -> None:
        self.hass = hass
        self._entry = entry
        self.config = DoorConfig.from_data(subentry.data)
        self._unsubs: list[CALLBACK_TYPE] = []
        # The current release: started by async_release, ended by _async_finish.
        self._task: asyncio.Task[None] | None = None

    @callback
    def async_start(self) -> None:
        """Start listening for NFC scans."""

        if not self.config.nfc_tags:
            return
        nfc_entity_id = async_get_nfc_event_entity_id(self.hass, self.config.camera_entity_id)
        if nfc_entity_id is None:
            _LOGGER.warning(
                "%s: NFC tags are selected, but %s has no NFC event entity in the UniFi Protect "
                "integration, so scans can't release the door",
                self.config.name,
                self.config.camera_entity_id,
            )
            return
        self._unsubs.append(
            async_track_state_change_event(self.hass, nfc_entity_id, self._async_nfc_scanned)
        )

    async def async_stop(self) -> None:
        """Stop listening, and don't leave the door released."""

        for unsub in self._unsubs:
            unsub()
        self._unsubs.clear()
        if self._async_cancel_release():
            await self._async_turn_off(Context())

    @callback
    def _async_nfc_scanned(self, event: Event[EventStateChangedData]) -> None:
        old_state = event.data["old_state"]
        new_state = event.data["new_state"]
        # Ignore the event entity being restored or coming back, which isn't a new scan.
        if (
            old_state is None
            or new_state is None
            or old_state.state == STATE_UNAVAILABLE
            or new_state.state == STATE_UNAVAILABLE
            or new_state.state == old_state.state
            or new_state.attributes.get("restored")
            or new_state.attributes.get("event_type") != NFC_EVENT_TYPE_SCANNED
        ):
            return

        nfc_id = new_state.attributes.get(NFC_ATTR_NFC_ID) or ""
        name = new_state.attributes.get(NFC_ATTR_FULL_NAME) or None
        context = Context(parent_id=new_state.context.id)

        if nfc_id not in self.config.nfc_tags:
            reason = REFUSED_NOT_ALLOWED
        elif new_state.attributes.get(NFC_ATTR_USER_STATUS) != NFC_USER_STATUS_ACTIVE:
            # Removed from UniFi Protect, or its user deactivated there, since it was selected.
            reason = REFUSED_USER_NOT_ACTIVE
        else:
            _LOGGER.info("%s: releasing for %s's NFC tag", self.config.name, name or nfc_id)
            self._async_cancel_release()
            self._task = self._entry.async_create_background_task(
                self.hass,
                self._async_release_for_nfc(name, nfc_id, context),
                f"{DOMAIN} {self.config.name} NFC release",
            )
            return

        _LOGGER.info(
            "%s: refused NFC tag %s (%s): %s",
            self.config.name,
            nfc_id,
            name or "not registered",
            reason,
        )
        self._async_fire(
            EVENT_TYPE_REFUSED, context, method=METHOD_NFC, name=name, nfc_id=nfc_id, reason=reason
        )

    async def _async_release_for_nfc(self, name: str | None, nfc_id: str, context: Context) -> None:
        try:
            await self._async_switch(SERVICE_TURN_ON, context)
        except HomeAssistantError as err:
            _LOGGER.error("%s: couldn't release the door: %s", self.config.name, err)
            return
        self._async_fire(EVENT_TYPE_RELEASED, context, method=METHOD_NFC, name=name, nfc_id=nfc_id)
        self._async_notify(f"{name or 'Someone'} opened the door with an NFC tag.", context)
        await self._async_finish(context)

    async def async_release(
        self, *, method: str, context: Context, name: str | None = None
    ) -> None:
        """Release the door. Returns once the release is turned on; it ends in the background."""

        self._async_cancel_release()
        await self._async_switch(SERVICE_TURN_ON, context)
        self._async_fire(EVENT_TYPE_RELEASED, context, method=method, name=name)
        # Another release may have started while turning on: this one replaces it.
        self._async_cancel_release()
        self._task = self._entry.async_create_background_task(
            self.hass, self._async_finish(context), f"{DOMAIN} {self.config.name} release"
        )

    async def async_end_release(self, context: Context) -> None:
        """End the release now (the card's cancel button), then check it's off."""

        self._async_cancel_release()
        await self._async_switch(SERVICE_TURN_OFF, context)
        self._async_cancel_release()
        self._task = self._entry.async_create_background_task(
            self.hass, self._async_verify_off(context), f"{DOMAIN} {self.config.name} check"
        )

    @callback
    def _async_cancel_release(self) -> bool:
        """Cancel the release in progress, if there is one. Returns whether there was."""

        task, self._task = self._task, None
        if task is None or task.done():
            return False
        task.cancel()
        return True

    async def _async_finish(self, context: Context) -> None:
        timeout = self.config.release_seconds
        if self.config.release_mode == RELEASE_MODE_RELAY:
            timeout += RELAY_GRACE_SECONDS
        if not await self._async_wait_for_off(timeout):
            if self.config.release_mode == RELEASE_MODE_RELAY:
                _LOGGER.warning(
                    "%s: the relay didn't end the release itself; turning it off",
                    self.config.name,
                )
            await self._async_turn_off(context)
        await self._async_verify_off(context)

    async def _async_wait_for_off(self, timeout: float) -> bool:
        """Wait for the release to turn off. Returns whether it did within the timeout.

        Waits for a change to off, not the current state: just after turning a Z-Wave relay
        on, Home Assistant can still show it off until the relay reports.
        """

        turned_off = asyncio.Event()

        @callback
        def changed(event: Event[EventStateChangedData]) -> None:
            new_state = event.data["new_state"]
            if new_state is not None and new_state.state == STATE_OFF:
                turned_off.set()

        unsub = async_track_state_change_event(
            self.hass, self.config.release_entity_id, changed
        )
        try:
            async with asyncio.timeout(timeout):
                await turned_off.wait()
        except TimeoutError:
            return False
        finally:
            unsub()
        return True

    async def _async_verify_off(self, context: Context) -> None:
        entity_id = self.config.release_entity_id
        entity = er.async_get(self.hass).async_get(entity_id)
        zwave = entity is not None and entity.platform == "zwave_js"

        for _ in range(VERIFY_ATTEMPTS):
            await asyncio.sleep(VERIFY_DELAY_SECONDS)
            check_start = dt_util.utcnow()
            if zwave:
                try:
                    await self.hass.services.async_call(
                        "zwave_js",
                        "refresh_value",
                        {ATTR_ENTITY_ID: entity_id},
                        blocking=True,
                        context=context,
                    )
                except HomeAssistantError as err:
                    _LOGGER.debug("%s: couldn't poll %s: %s", self.config.name, entity_id, err)
                await asyncio.sleep(VERIFY_DELAY_SECONDS)

            state = self.hass.states.get(entity_id)
            if (
                state is not None
                and state.state == STATE_OFF
                and (not zwave or state.last_reported > check_start)
            ):
                return
            await self._async_turn_off(context)

        _LOGGER.error(
            "%s: couldn't confirm the door release (%s) turned off. Check the door",
            self.config.name,
            entity_id,
        )
        self._async_fire(EVENT_TYPE_RELEASE_FAILED, context)
        self._async_notify(
            "The door release didn't confirm it turned off. Check the door.",
            context,
            critical=True,
        )

    async def _async_switch(self, service: str, context: Context) -> None:
        entity_id = self.config.release_entity_id
        await self.hass.services.async_call(
            split_entity_id(entity_id)[0],
            service,
            {ATTR_ENTITY_ID: entity_id},
            blocking=True,
            context=context,
        )

    async def _async_turn_off(self, context: Context) -> None:
        """Turn the release off, logging rather than raising if that fails."""

        try:
            await self._async_switch(SERVICE_TURN_OFF, context)
        except HomeAssistantError as err:
            _LOGGER.warning(
                "%s: couldn't turn off %s: %s",
                self.config.name,
                self.config.release_entity_id,
                err,
            )

    @callback
    def _async_fire(self, event_type: str, context: Context, **data: Any) -> None:
        self.hass.bus.async_fire(
            EVENT_DOOR,
            {
                "type": event_type,
                "door": self.config.name,
                "camera_entity_id": self.config.camera_entity_id,
                "release_entity_id": self.config.release_entity_id,
                **{key: value for key, value in data.items() if value is not None},
            },
            context=context,
        )

    @callback
    def _async_notify(self, message: str, context: Context, *, critical: bool = False) -> None:
        """Notify the door's phones, in the background so it never delays the door."""

        if self.config.notify_services:
            self._entry.async_create_background_task(
                self.hass,
                self._async_send_notifications(message, context, critical),
                f"{DOMAIN} {self.config.name} notify",
            )

    async def _async_send_notifications(
        self, message: str, context: Context, critical: bool
    ) -> None:
        data: dict[str, Any] = {"title": self.config.name, "message": message}
        if critical:
            data["data"] = CRITICAL_PUSH_DATA
        for service in self.config.notify_services:
            if not self.hass.services.has_service("notify", service):
                _LOGGER.warning(
                    "%s: can't notify notify.%s: it doesn't exist", self.config.name, service
                )
                continue
            try:
                await self.hass.services.async_call(
                    "notify", service, data, blocking=True, context=context
                )
            except HomeAssistantError as err:
                _LOGGER.warning(
                    "%s: couldn't notify notify.%s: %s", self.config.name, service, err
                )
