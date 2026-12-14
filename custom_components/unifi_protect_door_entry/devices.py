"""Per-device settings for the door entry card, and waking devices when the doorbell rings.

Each browser (a wall tablet, a phone's Companion app, a desktop browser) has its own settings, made
in the card's settings dialog and saved here under an id the card keeps in the browser:

- video_quality: the main camera's resolution (high, medium or low)
- package_camera (none or high), package_camera_position. Before 0.5.0, show_package_camera (now
  high)
- chime: one of the console's UniFi Protect ringtones (or none), how many times it plays, and its
  volume, as a UniFi Chime has for each doorbell. A device without one starts with a paired UniFi
  Chime's ringtone and repeat count (see default_chime)
- idle_timeout (seconds, 0 for never) and idle_return_path: where to go when left idle
- auto_wake, wake_on_motion: wake the device and open the card when the doorbell rings, or detects
  motion (Android Companion app devices only: see companion.py)
- companion_device_id: which Companion app device this browser is, for waking it
- card_path, camera_entity_id: the dashboard the card is on and its doorbell, reported by the card

The settings are saved in Home Assistant, rather than the browser, so the integration can wake
devices on a ring even while their screens are off.
"""

from __future__ import annotations

import asyncio
from collections.abc import Callable
from datetime import timedelta
import logging
from typing import Any

import voluptuous as vol

from homeassistant.config_entries import ConfigEntry
from homeassistant.const import STATE_OFF, STATE_ON, STATE_UNAVAILABLE
from homeassistant.core import (
    CALLBACK_TYPE,
    Event,
    EventStateChangedData,
    HomeAssistant,
    callback,
)
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.event import async_track_state_change_event
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from .companion import (
    async_get_companion_device,
    async_get_companion_sensor,
    async_wake,
)
from .const import (
    CHIME_DEFAULT_VOLUME,
    CHIME_REPEAT_MAX,
    CHIME_REPEAT_MIN,
    COMPANION_SENSOR_DND,
    COMPANION_SENSOR_INTERACTIVE,
    COMPANION_SENSOR_POWER_SAVE,
    DEVICES_STORAGE_KEY,
    DEVICES_STORAGE_VERSION,
    DOMAIN,
    DOORBELL_EVENT_TYPE_RING,
    EVENT_ENTITY_DOORBELL,
    PACKAGE_CAMERA_HIGH,
    PACKAGE_CAMERA_NONE,
    PACKAGE_CAMERA_POSITIONS,
    UNIFIPROTECT_DOMAIN,
    VIDEO_QUALITIES,
)
from .protect import ChimeRing, async_get_event_entity_id

_LOGGER = logging.getLogger(__name__)

DEVICE_KEY = vol.All(str, vol.Match(r"^[A-Za-z0-9_-]{8,64}$"))


def _path(value: Any) -> str:
    value = vol.Coerce(str)(value).strip()
    if not value.startswith("/") or value.startswith("//"):
        raise vol.Invalid("must be a path on this Home Assistant, starting with /")
    return value


def _ringtone_id(value: Any) -> str | None:
    if value is None or value == "":
        return None
    if not isinstance(value, str) or not value.isalnum():
        raise vol.Invalid("invalid ringtone id")
    return value


CHIME_SCHEMA = vol.Schema(
    {
        # None: no chime.
        vol.Optional("ringtone_id", default=None): _ringtone_id,
        vol.Optional("repeat_times", default=CHIME_REPEAT_MIN): vol.All(
            vol.Coerce(int), vol.Range(min=CHIME_REPEAT_MIN, max=CHIME_REPEAT_MAX)
        ),
        vol.Optional("volume", default=CHIME_DEFAULT_VOLUME): vol.All(
            vol.Coerce(int), vol.Range(min=0, max=100)
        ),
    },
    extra=vol.REMOVE_EXTRA,
)


def _chime(value: Any) -> dict[str, Any]:
    if isinstance(value, dict) and "type" in value:
        # Saved before 0.4.0: a ringtone, a built-in chime or a sound file. Only ringtones are kept.
        ringtone = value.get("type") == "ringtone" and str(value.get("id", "")).isalnum()
        value = {"ringtone_id": value["id"] if ringtone else None}
    return CHIME_SCHEMA(value)


def default_chime(rings: list[ChimeRing]) -> dict[str, Any]:
    """A new device's chime: as the first UniFi Chime paired with the doorbell rings for it."""

    if not rings:
        return CHIME_SCHEMA({})
    return CHIME_SCHEMA(
        {
            "ringtone_id": rings[0].ringtone_id,
            "repeat_times": max(CHIME_REPEAT_MIN, min(CHIME_REPEAT_MAX, rings[0].repeat_times)),
        }
    )


def _upgrade(settings: Any) -> Any:
    """Settings saved before 0.5.0 have show_package_camera, for the package camera. Test versions
    of 0.5.0 also offered it at medium and low resolution, which show the main camera: now high."""
    if not isinstance(settings, dict):
        return settings
    if "package_camera" not in settings:
        settings = dict(settings)
        shown = settings.pop("show_package_camera", False)
        settings["package_camera"] = PACKAGE_CAMERA_HIGH if shown else PACKAGE_CAMERA_NONE
    elif settings["package_camera"] in VIDEO_QUALITIES[1:]:
        settings = {**settings, "package_camera": PACKAGE_CAMERA_HIGH}
    return settings


_SETTINGS = vol.Schema(
    {
        vol.Optional("video_quality", default=VIDEO_QUALITIES[0]): vol.In(VIDEO_QUALITIES),
        vol.Optional("package_camera", default=PACKAGE_CAMERA_NONE): vol.In(
            (PACKAGE_CAMERA_NONE, PACKAGE_CAMERA_HIGH)
        ),
        vol.Optional("package_camera_position", default="bottom-right"): vol.In(
            PACKAGE_CAMERA_POSITIONS
        ),
        vol.Optional("chime", default=lambda: CHIME_SCHEMA({})): _chime,
        vol.Optional("idle_timeout", default=120): vol.All(
            vol.Coerce(int), vol.Range(min=0, max=3600)
        ),
        vol.Optional("idle_return_path", default="/"): _path,
        vol.Optional("auto_wake", default=False): bool,
        vol.Optional("wake_on_motion", default=False): bool,
        vol.Optional("companion_device_id", default=None): vol.Any(None, str),
        vol.Optional("card_path", default=None): vol.Any(None, _path),
        vol.Optional("camera_entity_id", default=None): vol.Any(None, str),
    },
    extra=vol.REMOVE_EXTRA,
)
SETTINGS_SCHEMA = vol.All(_upgrade, _SETTINGS)

# The auto-wake test: how long to wait for the screen to be turned off, and to come back on.
TEST_SCREEN_OFF_TIMEOUT = 30.0
TEST_SCREEN_OFF_SETTLE = 3.0
TEST_SCREEN_ON_TIMEOUT = 15.0
TEST_NO_SENSOR_DELAY = 15.0

# Don't wake a device again for the same doorbell within this time (motion can flap).
WAKE_COOLDOWN = timedelta(seconds=20)


class DeviceSettings:
    """The saved settings of every device, and waking them on a ring or motion."""

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry) -> None:
        self.hass = hass
        self._entry = entry
        self._store: Store[dict[str, Any]] = Store(
            hass, DEVICES_STORAGE_VERSION, DEVICES_STORAGE_KEY
        )
        self._devices: dict[str, dict[str, Any]] = {}
        self._unsubs: list[CALLBACK_TYPE] = []
        self._last_woken: dict[tuple[str, str], Any] = {}

    async def async_load(self) -> None:
        data = await self._store.async_load() or {}
        self._devices = data.get("devices", {})
        for device_key, settings in self._devices.items():
            # The package camera before 0.5.0 (see _upgrade).
            self._devices[device_key] = settings = _upgrade(settings)
            # Chimes saved before 0.4.0 (see _chime).
            try:
                settings["chime"] = _chime(settings.get("chime", {}))
            except vol.Invalid:
                settings["chime"] = CHIME_SCHEMA({})
        self._async_listen()

    @callback
    def async_stop(self) -> None:
        for unsub in self._unsubs:
            unsub()
        self._unsubs.clear()

    async def async_unload(self) -> None:
        """Stop, and write any settings not saved yet."""
        self.async_stop()
        await self._store.async_save(self._data())

    def _data(self) -> dict[str, Any]:
        return {"devices": self._devices}

    @callback
    def get(self, device_key: str) -> dict[str, Any] | None:
        return self._devices.get(device_key)

    @callback
    def async_save(self, device_key: str, settings: dict[str, Any]) -> dict[str, Any]:
        """Validate and save a device's settings. Returns them as saved."""

        settings = SETTINGS_SCHEMA(settings)
        if previous := self._devices.get(device_key):
            # The result of the last auto-wake test, kept until the next.
            if "last_wake_test" in previous:
                settings["last_wake_test"] = previous["last_wake_test"]
        self._devices[device_key] = settings
        self._store.async_delay_save(self._data, 1)
        self._async_listen()
        return settings

    @callback
    def _async_set_wake_test(self, device_key: str, result: dict[str, Any]) -> None:
        if device_key in self._devices:
            self._devices[device_key]["last_wake_test"] = result
            self._store.async_delay_save(self._data, 1)

    # Waking devices.

    @callback
    def _async_listen(self) -> None:
        """Listen to the rings and motion of the doorbells that devices want waking for."""

        self.async_stop()
        for camera_entity_id in {
            settings["camera_entity_id"]
            for settings in self._devices.values()
            if (settings.get("auto_wake") or settings.get("wake_on_motion"))
            and settings.get("companion_device_id")
            and settings.get("card_path")
            and settings.get("camera_entity_id")
        }:
            if ring_entity_id := async_get_event_entity_id(
                self.hass, camera_entity_id, EVENT_ENTITY_DOORBELL
            ):
                self._unsubs.append(
                    async_track_state_change_event(
                        self.hass,
                        ring_entity_id,
                        self._ring_listener(camera_entity_id),
                    )
                )
            if motion_entity_id := _async_get_motion_entity_id(self.hass, camera_entity_id):
                self._unsubs.append(
                    async_track_state_change_event(
                        self.hass,
                        motion_entity_id,
                        self._motion_listener(camera_entity_id),
                    )
                )

    def _ring_listener(
        self, camera_entity_id: str
    ) -> Callable[[Event[EventStateChangedData]], None]:
        @callback
        def ring(event: Event[EventStateChangedData]) -> None:
            old_state, new_state = event.data["old_state"], event.data["new_state"]
            if (
                old_state is None
                or new_state is None
                or STATE_UNAVAILABLE in (old_state.state, new_state.state)
                or old_state.state == new_state.state
                or new_state.attributes.get("restored")
                or new_state.attributes.get("event_type") != DOORBELL_EVENT_TYPE_RING
            ):
                return
            self._async_wake_devices(camera_entity_id, "auto_wake")

        return ring

    def _motion_listener(
        self, camera_entity_id: str
    ) -> Callable[[Event[EventStateChangedData]], None]:
        @callback
        def motion(event: Event[EventStateChangedData]) -> None:
            old_state, new_state = event.data["old_state"], event.data["new_state"]
            if old_state and new_state and old_state.state == STATE_OFF and new_state.state == STATE_ON:
                self._async_wake_devices(camera_entity_id, "wake_on_motion")

        return motion

    @callback
    def _async_wake_devices(self, camera_entity_id: str, setting: str) -> None:
        now = dt_util.utcnow()
        for device_key, settings in self._devices.items():
            if not settings.get(setting) or settings.get("camera_entity_id") != camera_entity_id:
                continue
            device = async_get_companion_device(self.hass, settings.get("companion_device_id") or "")
            if device is None or not device.android or not settings.get("card_path"):
                continue
            last = self._last_woken.get((device_key, camera_entity_id))
            if last is not None and now - last < WAKE_COOLDOWN:
                continue
            self._last_woken[(device_key, camera_entity_id)] = now
            self._entry.async_create_background_task(
                self.hass,
                self._async_wake(device, settings["card_path"]),
                f"{DOMAIN} wake {device.name}",
            )

    async def _async_wake(self, device: Any, path: str) -> None:
        try:
            await async_wake(self.hass, device, path)
        except HomeAssistantError as err:
            _LOGGER.warning("Couldn't wake %s: %s", device.name, err)

    # Checking a device can be woken.

    async def async_check_wake(
        self, device_key: str, send: Callable[[dict[str, Any]], None]
    ) -> None:
        """Check a device's auto-wake settings, then wake it as a test.

        Sends each check's result, then the test's steps, through send. The device's screen is
        turned off during the test, which can close the card's connection, so the result is also
        saved with the device's settings for the card to show next time.
        """

        def report(check: str, status: str, message: str) -> None:
            send({"check": check, "status": status, "message": message})

        settings = self._devices.get(device_key)
        if settings is None:
            report("settings", "error", "Save this device's settings first.")
            return self._finish(device_key, send, False, "Settings not saved")

        device = async_get_companion_device(self.hass, settings.get("companion_device_id") or "")
        if device is None:
            report(
                "device",
                "error",
                "Choose which Home Assistant Companion app device this is.",
            )
            return self._finish(device_key, send, False, "No Companion app device chosen")
        if not device.android:
            report(
                "device",
                "error",
                f"{device.name} isn't an Android device. Only Android devices can be woken.",
            )
            return self._finish(device_key, send, False, "Not an Android device")
        report("device", "ok", f"This is {device.name}, running the Companion app on Android.")

        if not self.hass.services.has_service("notify", device.notify_service):
            report(
                "notify",
                "error",
                f"notify.{device.notify_service} doesn't exist. Allow notifications for the "
                "Companion app on the device.",
            )
            return self._finish(device_key, send, False, "No notify action")
        report("notify", "ok", f"Home Assistant can send it commands (notify.{device.notify_service}).")

        if not settings.get("card_path"):
            report("card", "error", "Open these settings from the card on the dashboard to wake to.")
            return self._finish(device_key, send, False, "No dashboard")
        report("card", "ok", f"Waking opens {settings['card_path']}.")

        interactive = self._sensor_check(
            device.device_id,
            COMPANION_SENSOR_INTERACTIVE,
            report,
            "interactive",
            "the Interactive sensor",
            "needed to confirm the test woke the screen",
        )
        dnd_entity, dnd_state = async_get_companion_sensor(
            self.hass, device.device_id, COMPANION_SENSOR_DND
        )
        if dnd_state is not None and dnd_state.state not in ("off", STATE_UNAVAILABLE):
            report("dnd", "warning", f"Do Not Disturb is on ({dnd_state.state}): it can stop the screen waking.")
        elif dnd_state is not None:
            report("dnd", "ok", "Do Not Disturb is off.")
        power_entity, power_state = async_get_companion_sensor(
            self.hass, device.device_id, COMPANION_SENSOR_POWER_SAVE
        )
        if power_state is not None and power_state.state == STATE_ON:
            report("power_save", "warning", "Power saving is on: it can delay waking.")
        elif power_state is not None:
            report("power_save", "ok", "Power saving is off.")

        # The test wake.
        context_path = settings["card_path"]
        if interactive is not None:
            send({"step": "turn_off_screen", "timeout": TEST_SCREEN_OFF_TIMEOUT})
            if not await self._async_wait_for_state(interactive, STATE_OFF, TEST_SCREEN_OFF_TIMEOUT):
                report("test", "error", "The screen wasn't turned off, so the test didn't run.")
                return self._finish(device_key, send, False, "Screen not turned off")
            await asyncio.sleep(TEST_SCREEN_OFF_SETTLE)
        else:
            send({"step": "turn_off_screen", "timeout": TEST_NO_SENSOR_DELAY})
            await asyncio.sleep(TEST_NO_SENSOR_DELAY)

        try:
            await async_wake(self.hass, device, context_path)
        except HomeAssistantError as err:
            report("test", "error", f"Couldn't send the wake commands: {err}")
            return self._finish(device_key, send, False, str(err))

        if interactive is None:
            report(
                "test",
                "warning",
                "Wake commands sent. Check the screen came on and showed this card. The first "
                "time, the app asks for the 'Display over other apps' permission: allow it.",
            )
            return self._finish(device_key, send, True, "Sent; not confirmed")
        if await self._async_wait_for_state(interactive, STATE_ON, TEST_SCREEN_ON_TIMEOUT):
            report("test", "ok", "The screen woke up.")
            return self._finish(device_key, send, True, "The screen woke up")
        report(
            "test",
            "error",
            "The screen didn't wake. If the app asked for the 'Display over other apps' "
            "permission, allow it and test again.",
        )
        return self._finish(device_key, send, False, "The screen didn't wake")

    def _sensor_check(
        self,
        device_id: str,
        suffix: str,
        report: Callable[[str, str, str], None],
        check: str,
        what: str,
        why: str,
    ) -> str | None:
        """Check a Companion app sensor is on. Returns its entity id if it's usable."""

        entity, state = async_get_companion_sensor(self.hass, device_id, suffix)
        if entity is None or entity.disabled_by is er.RegistryEntryDisabler.INTEGRATION:
            report(
                check,
                "warning",
                f"Turn on {what} in the Companion app (Settings > Companion app > Manage "
                f"sensors): it's {why}.",
            )
            return None
        if entity.disabled:
            report(check, "warning", f"Enable {entity.entity_id} in Home Assistant: it's {why}.")
            return None
        if state is None or state.state == STATE_UNAVAILABLE:
            report(check, "warning", f"{entity.entity_id} isn't reporting yet: it's {why}.")
            return None
        report(check, "ok", f"{what[0].upper()}{what[1:]} is on.")
        return entity.entity_id

    async def _async_wait_for_state(self, entity_id: str, wanted: str, timeout: float) -> bool:
        if (state := self.hass.states.get(entity_id)) and state.state == wanted:
            return True
        reached = asyncio.Event()

        @callback
        def changed(event: Event[EventStateChangedData]) -> None:
            if (new_state := event.data["new_state"]) and new_state.state == wanted:
                reached.set()

        unsub = async_track_state_change_event(self.hass, entity_id, changed)
        try:
            async with asyncio.timeout(timeout):
                await reached.wait()
        except TimeoutError:
            return False
        finally:
            unsub()
        return True

    def _finish(
        self, device_key: str, send: Callable[[dict[str, Any]], None], ok: bool, summary: str
    ) -> None:
        result = {"time": dt_util.utcnow().isoformat(), "ok": ok, "summary": summary}
        self._async_set_wake_test(device_key, result)
        send({"done": True, **result})


@callback
def _async_get_motion_entity_id(hass: HomeAssistant, camera_entity_id: str) -> str | None:
    registry = er.async_get(hass)
    camera = registry.async_get(camera_entity_id)
    if camera is None or camera.device_id is None:
        return None
    for entity in er.async_entries_for_device(registry, camera.device_id):
        if (
            entity.platform == UNIFIPROTECT_DOMAIN
            and entity.domain == "binary_sensor"
            and entity.unique_id.endswith("_motion")
        ):
            return entity.entity_id
    return None
