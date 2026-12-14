"""A door: releases it for allowed NFC tags, fingerprints and the card, and makes sure it locks.

A release turns the door release entity (a switch or input_boolean) on. It ends one of two ways,
as set for the door:

- timer: this integration turns the release off after the release time.
- relay: the relay's own auto turn-off timer ends it. If the release hasn't turned off a few
  seconds after the release time, this integration turns it off.

Then it checks the release really is off: Z-Wave relays are polled, because a lost report would
otherwise leave Home Assistant showing a state the relay isn't in. If it can't confirm the release
is off, it sends a critical alert.

A new release (another scan, or the card's button) while one is in progress starts again, so a
scan is never ignored.

The door release is watched too:

- Turned on by anything else (a dashboard toggle, an automation, or found on when the integration
  starts, for example after a restart during a release), it's ended and checked the same way, so
  the door is never left released.
- Some Z-Wave relays (Zooz ZEN51) don't restart their auto turn-off timer when they're turned off
  over Z-Wave, so the next release only gets the time that was left. If the door has the relay's
  timer parameter, its value is written again after every turn-off, which restarts the timer.
"""

from __future__ import annotations

import asyncio
from collections.abc import Mapping
from dataclasses import dataclass, field
import logging
from typing import TYPE_CHECKING, Any

from homeassistant.config_entries import ConfigEntry, ConfigSubentry
from homeassistant.const import (
    ATTR_ENTITY_ID,
    CONF_NAME,
    SERVICE_TURN_OFF,
    SERVICE_TURN_ON,
    STATE_OFF,
    STATE_ON,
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
    ATTR_ULP_ID,
    CONF_CAMERA_ENTITY_ID,
    CONF_DOORBELL_DEVICE_ID,
    CONF_FINGERPRINT_USERS,
    CONF_NFC_TAGS,
    CONF_NOTIFY_FAILURE,
    CONF_NOTIFY_FINGERPRINT,
    CONF_NOTIFY_NFC,
    CONF_NOTIFY_SERVICES,
    CONF_RELEASE_ENTITY_ID,
    CONF_RELEASE_MODE,
    CONF_RELEASE_SECONDS,
    CONF_RELAY_TIMER_PARAMETER,
    DEFAULT_RELEASE_SECONDS,
    DOMAIN,
    EVENT_DOOR,
    EVENT_ENTITY_FINGERPRINT,
    EVENT_ENTITY_NFC,
    EVENT_TYPE_REFUSED,
    EVENT_TYPE_RELEASE_FAILED,
    EVENT_TYPE_RELEASED,
    FINGERPRINT_EVENT_TYPE_IDENTIFIED,
    FINGERPRINT_EVENT_TYPE_NOT_IDENTIFIED,
    METHOD_FINGERPRINT,
    METHOD_NFC,
    NFC_ATTR_FULL_NAME,
    NFC_ATTR_NFC_ID,
    NFC_ATTR_USER_STATUS,
    NFC_EVENT_TYPE_SCANNED,
    NFC_USER_STATUS_ACTIVE,
    REFUSED_NOT_ALLOWED,
    REFUSED_NOT_IDENTIFIED,
    REFUSED_USER_NOT_ACTIVE,
    RELEASE_MODE_RELAY,
    RELEASE_MODE_TIMER,
)
from .protect import async_get_doorbell_camera_entity_id, async_get_event_entity_id
from .webrtc_client import WebrtcSessions

if TYPE_CHECKING:
    from .devices import DeviceSettings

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


def zwave_config_value(hass: HomeAssistant, entity_id: str, parameter: int) -> Any:
    """The current value of a configuration parameter of the Z-Wave device of entity_id.

    Uses the Z-Wave JS integration's helper and its node's values: not a public API, so a change
    is reported as a ValueError rather than failing somewhere obscure.
    """

    entity = er.async_get(hass).async_get(entity_id)
    if entity is None or entity.platform != "zwave_js":
        raise ValueError(f"{entity_id} isn't a Z-Wave JS entity")
    try:
        # Imported here: only needed for a Z-Wave relay, and Z-Wave JS mightn't be installed.
        from homeassistant.components.zwave_js.helpers import (  # noqa: PLC0415
            async_get_node_from_entity_id,
        )

        node = async_get_node_from_entity_id(hass, entity_id)
        values = node.get_configuration_values().values()
    except (ImportError, AttributeError) as err:
        raise ValueError(f"can't read the Z-Wave JS device's settings: {err}") from err
    for value in values:
        if value.property_ == parameter and value.property_key is None:
            if value.value is None:
                raise ValueError(f"parameter {parameter} has no value yet")
            return value.value
    raise ValueError(f"the device has no configuration parameter {parameter}")


@dataclass(frozen=True, kw_only=True)
class DoorConfig:
    """A door's settings, from its config subentry, with its doorbell's camera entity."""

    name: str
    doorbell_device_id: str | None
    # None if the doorbell's device has no camera entity (removed from UniFi Protect).
    camera_entity_id: str | None
    release_entity_id: str
    release_mode: str
    release_seconds: float
    relay_timer_parameter: int | None
    nfc_tags: frozenset[str]
    fingerprint_users: frozenset[str]
    notify_nfc: tuple[str, ...]
    notify_fingerprint: tuple[str, ...]
    notify_failure: tuple[str, ...]

    @classmethod
    def from_data(cls, hass: HomeAssistant, data: Mapping[str, Any]) -> DoorConfig:
        # Doors set up before 0.3.0 have one list of phones, for NFC entries and failures.
        legacy_notify = data.get(CONF_NOTIFY_SERVICES, ())
        # Doors set up before 0.5.0 have the doorbell's camera entity, if it couldn't be migrated
        # to its device.
        device_id = data.get(CONF_DOORBELL_DEVICE_ID)
        if device_id is not None:
            camera_entity_id = async_get_doorbell_camera_entity_id(hass, device_id)
        else:
            camera_entity_id = data.get(CONF_CAMERA_ENTITY_ID)
        return cls(
            name=data[CONF_NAME],
            doorbell_device_id=device_id,
            camera_entity_id=camera_entity_id,
            release_entity_id=data[CONF_RELEASE_ENTITY_ID],
            release_mode=data.get(CONF_RELEASE_MODE, RELEASE_MODE_TIMER),
            release_seconds=float(data.get(CONF_RELEASE_SECONDS, DEFAULT_RELEASE_SECONDS)),
            relay_timer_parameter=data.get(CONF_RELAY_TIMER_PARAMETER),
            nfc_tags=frozenset(data.get(CONF_NFC_TAGS, ())),
            fingerprint_users=frozenset(data.get(CONF_FINGERPRINT_USERS, ())),
            notify_nfc=tuple(data.get(CONF_NOTIFY_NFC, legacy_notify)),
            notify_fingerprint=tuple(data.get(CONF_NOTIFY_FINGERPRINT, ())),
            notify_failure=tuple(data.get(CONF_NOTIFY_FAILURE, legacy_notify)),
        )


@dataclass
class DoorEntryData:
    """The config entry's runtime data."""

    device_settings: DeviceSettings
    sessions: WebrtcSessions = field(default_factory=WebrtcSessions)
    doors: dict[str, Door] = field(default_factory=dict)

    def door_for_camera(self, camera_entity_id: str) -> Door | None:
        for door in self.doors.values():
            if door.config.camera_entity_id == camera_entity_id:
                return door
        return None

    def door_for_device(self, device_id: str) -> Door | None:
        """The door with this device, or with this doorbell."""
        for door in self.doors.values():
            if device_id in (door.device_id, door.config.doorbell_device_id):
                return door
        return None


class Door:
    """Releases one door and makes sure it locks again."""

    def __init__(
        self, hass: HomeAssistant, entry: ConfigEntry, subentry: ConfigSubentry
    ) -> None:
        self.hass = hass
        self._entry = entry
        self.subentry_id = subentry.subentry_id
        self.config = DoorConfig.from_data(hass, subentry.data)
        # The door's own device, set when the door starts.
        self.device_id: str | None = None
        self._unsubs: list[CALLBACK_TYPE] = []
        # The current release: started by async_release, ended by _async_finish.
        self._task: asyncio.Task[None] | None = None
        # Turn-on calls in progress, so the release turning on then isn't taken for someone else's.
        self._turning_on = 0
        # Writes of the relay's timer parameter, one at a time.
        self._timer_reset_lock = asyncio.Lock()

    @callback
    def async_start(self) -> None:
        """Start listening for NFC and fingerprint scans, and watching the door release."""

        if self.config.camera_entity_id is None:
            _LOGGER.warning(
                "%s: its doorbell has no camera in the UniFi Protect integration; reconfigure the "
                "door to choose its doorbell again",
                self.config.name,
            )
        if self.config.nfc_tags:
            self._async_listen(EVENT_ENTITY_NFC, "NFC tags", self._async_nfc_scanned)
        if self.config.fingerprint_users:
            self._async_listen(
                EVENT_ENTITY_FINGERPRINT, "fingerprints", self._async_fingerprint_read
            )
        self._unsubs.append(
            async_track_state_change_event(
                self.hass, self.config.release_entity_id, self._async_release_changed
            )
        )
        state = self.hass.states.get(self.config.release_entity_id)
        if state is not None and state.state == STATE_ON:
            self._async_end_outside_release(state.context)

    @callback
    def _async_listen(self, key: str, what: str, action: Any) -> None:
        camera_entity_id = self.config.camera_entity_id
        entity_id = (
            async_get_event_entity_id(self.hass, camera_entity_id, key)
            if camera_entity_id
            else None
        )
        if entity_id is None:
            _LOGGER.warning(
                "%s: %s are selected, but %s has no %s event entity in the UniFi Protect "
                "integration, so they can't release the door",
                self.config.name,
                what,
                self.config.camera_entity_id,
                key,
            )
            return
        self._unsubs.append(async_track_state_change_event(self.hass, entity_id, action))

    async def async_stop(self) -> None:
        """Stop listening, and don't leave the door released."""

        for unsub in self._unsubs:
            unsub()
        self._unsubs.clear()
        if self._async_cancel_release():
            await self._async_turn_off(Context())

    # Watching the door release.

    @callback
    def _async_release_changed(self, event: Event[EventStateChangedData]) -> None:
        old_state, new_state = event.data["old_state"], event.data["new_state"]
        if new_state is None:
            return
        was_on = old_state is not None and old_state.state == STATE_ON
        if new_state.state == STATE_ON and not was_on:
            self._async_end_outside_release(new_state.context)
        elif new_state.state == STATE_OFF and was_on:
            self._async_reset_relay_timer()

    @callback
    def _async_end_outside_release(self, cause: Context) -> None:
        """End a release this integration didn't start, as if it had, and check it's off."""

        if self._turning_on or (self._task is not None and not self._task.done()):
            # This integration's own release, or it's already ending or checking one.
            return
        _LOGGER.info(
            "%s: %s was turned on outside this integration; ending the release after %s s",
            self.config.name,
            self.config.release_entity_id,
            f"{self.config.release_seconds:g}",
        )
        context = Context(parent_id=cause.id)
        self._task = self._entry.async_create_background_task(
            self.hass, self._async_finish(context), f"{DOMAIN} {self.config.name} outside release"
        )

    @callback
    def _async_reset_relay_timer(self) -> None:
        if self.config.relay_timer_parameter is None:
            return
        self._entry.async_create_background_task(
            self.hass,
            self._async_write_relay_timer(self.config.relay_timer_parameter),
            f"{DOMAIN} {self.config.name} relay timer reset",
        )

    async def _async_write_relay_timer(self, parameter: int) -> None:
        """Write the relay's timer parameter's own value again, which restarts its timer."""

        entity_id = self.config.release_entity_id
        async with self._timer_reset_lock:
            try:
                value = zwave_config_value(self.hass, entity_id, parameter)
            except ValueError as err:
                _LOGGER.warning(
                    "%s: can't restart the relay's timer: %s", self.config.name, err
                )
                return
            try:
                await self.hass.services.async_call(
                    "zwave_js",
                    "set_config_parameter",
                    {ATTR_ENTITY_ID: entity_id, "parameter": parameter, "value": value},
                    blocking=True,
                )
            except HomeAssistantError as err:
                _LOGGER.warning(
                    "%s: couldn't restart the relay's timer (parameter %s): %s",
                    self.config.name,
                    parameter,
                    err,
                )

    @staticmethod
    def _new_event(event: Event[EventStateChangedData]) -> Any:
        """The event entity's new state if it's a new event: not restored, nor coming back."""

        old_state = event.data["old_state"]
        new_state = event.data["new_state"]
        if (
            old_state is None
            or new_state is None
            or old_state.state == STATE_UNAVAILABLE
            or new_state.state == STATE_UNAVAILABLE
            or new_state.state == old_state.state
            or new_state.attributes.get("restored")
        ):
            return None
        return new_state

    @callback
    def _async_nfc_scanned(self, event: Event[EventStateChangedData]) -> None:
        state = self._new_event(event)
        if state is None or state.attributes.get("event_type") != NFC_EVENT_TYPE_SCANNED:
            return

        nfc_id = state.attributes.get(NFC_ATTR_NFC_ID) or ""
        name = state.attributes.get(NFC_ATTR_FULL_NAME) or None
        context = Context(parent_id=state.context.id)
        if nfc_id not in self.config.nfc_tags:
            reason = REFUSED_NOT_ALLOWED
        elif state.attributes.get(NFC_ATTR_USER_STATUS) != NFC_USER_STATUS_ACTIVE:
            # Removed from UniFi Protect, or its user deactivated there, since it was selected.
            reason = REFUSED_USER_NOT_ACTIVE
        else:
            self._async_start_scan_release(METHOD_NFC, name, context, nfc_id=nfc_id)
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

    @callback
    def _async_fingerprint_read(self, event: Event[EventStateChangedData]) -> None:
        state = self._new_event(event)
        if state is None:
            return
        event_type = state.attributes.get("event_type")
        context = Context(parent_id=state.context.id)
        if event_type == FINGERPRINT_EVENT_TYPE_NOT_IDENTIFIED:
            _LOGGER.info("%s: refused a fingerprint that wasn't identified", self.config.name)
            self._async_fire(
                EVENT_TYPE_REFUSED,
                context,
                method=METHOD_FINGERPRINT,
                reason=REFUSED_NOT_IDENTIFIED,
            )
            return
        if event_type != FINGERPRINT_EVENT_TYPE_IDENTIFIED:
            return

        ulp_id = state.attributes.get(ATTR_ULP_ID) or ""
        name = state.attributes.get(NFC_ATTR_FULL_NAME) or None
        if ulp_id not in self.config.fingerprint_users:
            reason = REFUSED_NOT_ALLOWED
        elif state.attributes.get(NFC_ATTR_USER_STATUS) != NFC_USER_STATUS_ACTIVE:
            reason = REFUSED_USER_NOT_ACTIVE
        else:
            self._async_start_scan_release(METHOD_FINGERPRINT, name, context, ulp_id=ulp_id)
            return

        _LOGGER.info(
            "%s: refused %s's fingerprint: %s", self.config.name, name or ulp_id, reason
        )
        self._async_fire(
            EVENT_TYPE_REFUSED,
            context,
            method=METHOD_FINGERPRINT,
            name=name,
            ulp_id=ulp_id,
            reason=reason,
        )

    @callback
    def _async_start_scan_release(
        self, method: str, name: str | None, context: Context, **ids: str
    ) -> None:
        what = "NFC tag" if method == METHOD_NFC else "fingerprint"
        _LOGGER.info("%s: releasing for %s's %s", self.config.name, name or "someone", what)
        self._async_cancel_release()
        self._task = self._entry.async_create_background_task(
            self.hass,
            self._async_release_for_scan(method, name, context, ids),
            f"{DOMAIN} {self.config.name} {method} release",
        )

    async def _async_release_for_scan(
        self, method: str, name: str | None, context: Context, ids: dict[str, str]
    ) -> None:
        try:
            await self._async_switch(SERVICE_TURN_ON, context)
        except HomeAssistantError as err:
            _LOGGER.error("%s: couldn't release the door: %s", self.config.name, err)
            return
        self._async_fire(EVENT_TYPE_RELEASED, context, method=method, name=name, **ids)
        if method == METHOD_NFC:
            self._async_notify(
                self.config.notify_nfc,
                f"{name or 'Someone'} opened the door with an NFC tag.",
                context,
            )
        else:
            self._async_notify(
                self.config.notify_fingerprint,
                f"{name or 'Someone'} opened the door with their fingerprint.",
                context,
            )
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
            self.config.notify_failure,
            "The door release didn't confirm it turned off. Check the door.",
            context,
            critical=True,
        )

    async def _async_switch(self, service: str, context: Context) -> None:
        entity_id = self.config.release_entity_id
        turning_on = service == SERVICE_TURN_ON
        self._turning_on += turning_on
        try:
            await self.hass.services.async_call(
                split_entity_id(entity_id)[0],
                service,
                {ATTR_ENTITY_ID: entity_id},
                blocking=True,
                context=context,
            )
        finally:
            self._turning_on -= turning_on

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
                "door_device_id": self.device_id,
                "camera_entity_id": self.config.camera_entity_id,
                "release_entity_id": self.config.release_entity_id,
                **{key: value for key, value in data.items() if value is not None},
            },
            context=context,
        )

    @callback
    def _async_notify(
        self,
        services: tuple[str, ...],
        message: str,
        context: Context,
        *,
        critical: bool = False,
    ) -> None:
        """Notify phones, in the background so it never delays the door."""

        if services:
            self._entry.async_create_background_task(
                self.hass,
                self._async_send_notifications(services, message, context, critical),
                f"{DOMAIN} {self.config.name} notify",
            )

    async def _async_send_notifications(
        self, services: tuple[str, ...], message: str, context: Context, critical: bool
    ) -> None:
        data: dict[str, Any] = {"title": self.config.name, "message": message}
        if critical:
            data["data"] = CRITICAL_PUSH_DATA
        for service in services:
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
