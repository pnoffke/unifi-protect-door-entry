"""Constants for UniFi Protect Door Entry."""

from typing import Final

DOMAIN: Final = "unifi_protect_door_entry"

# The core integration this one builds on.
UNIFIPROTECT_DOMAIN: Final = "unifiprotect"

# The card, served by this integration and loaded on every dashboard.
CARD_FILENAME: Final = "unifi-protect-door-entry-card.js"
CARD_URL_PATH: Final = f"/{DOMAIN}/{CARD_FILENAME}"

WS_TYPE_WEBRTC_BOOTSTRAP: Final = f"{DOMAIN}/webrtc/bootstrap"

# Error codes sent to the card.
ERR_NOT_LOADED: Final = "not_loaded"
ERR_NOT_A_PROTECT_CAMERA: Final = "not_a_protect_camera"
ERR_PROTECT_UNAVAILABLE: Final = "protect_unavailable"
ERR_UNSUPPORTED: Final = "unsupported"
ERR_CONNECTION_FAILED: Final = "connection_failed"
ERR_DOOR_NOT_FOUND: Final = "door_not_found"

# Doors: one config subentry per doorbell.
SUBENTRY_TYPE_DOOR: Final = "door"
# The doorbell's device, from the UniFi Protect integration. Its camera entity is found from it.
CONF_DOORBELL_DEVICE_ID: Final = "doorbell_device_id"
# Before 0.5.0: the doorbell's camera entity. Migrated to the doorbell's device.
CONF_CAMERA_ENTITY_ID: Final = "camera_entity_id"
CONF_RELEASE_ENTITY_ID: Final = "release_entity_id"
CONF_RELEASE_MODE: Final = "release_mode"
CONF_RELEASE_SECONDS: Final = "release_seconds"
# A Z-Wave relay's auto turn-off timer configuration parameter, written again after every release
# to restart the timer (some relays don't when turned off over Z-Wave). Optional.
CONF_RELAY_TIMER_PARAMETER: Final = "relay_timer_parameter"
CONF_NFC_TAGS: Final = "nfc_tags"
# UniFi Protect user ids whose fingerprints open the door.
CONF_FINGERPRINT_USERS: Final = "fingerprint_users"
# Phones (notify actions) told when an NFC tag or fingerprint opens the door, and alerted if a
# release doesn't confirm it turned off.
CONF_NOTIFY_NFC: Final = "notify_nfc"
CONF_NOTIFY_FINGERPRINT: Final = "notify_fingerprint"
CONF_NOTIFY_FAILURE: Final = "notify_failure"
# What each phone is told about, on the notifications step.
CONF_NOTIFY_ON: Final = "notify_on"
NOTIFY_ON_NONE: Final = "none"
NOTIFY_ON_NFC: Final = "nfc"
NOTIFY_ON_FINGERPRINT: Final = "fingerprint"
NOTIFY_ON_BOTH: Final = "both"
# Before 0.3.0: one list of phones, for NFC entries and failures.
CONF_NOTIFY_SERVICES: Final = "notify_services"

# The access step's sections.
SECTION_NFC: Final = "nfc"
SECTION_FINGERPRINT: Final = "fingerprint"

# How a release ends: this integration turns the release off after the release time, or the
# relay's own auto turn-off timer ends it (with this integration turning it off if it hasn't).
RELEASE_MODE_TIMER: Final = "timer"
RELEASE_MODE_RELAY: Final = "relay"
DEFAULT_RELEASE_SECONDS: Final = 4

# How a release was started.
METHOD_NFC: Final = "nfc"
METHOD_FINGERPRINT: Final = "fingerprint"
METHOD_ACTION: Final = "action"

# The UniFi Protect NFC and fingerprint event entities: their keys, event types and attributes.
EVENT_ENTITY_NFC: Final = "nfc"
EVENT_ENTITY_FINGERPRINT: Final = "fingerprint"
NFC_EVENT_TYPE_SCANNED: Final = "scanned"
FINGERPRINT_EVENT_TYPE_IDENTIFIED: Final = "identified"
FINGERPRINT_EVENT_TYPE_NOT_IDENTIFIED: Final = "not_identified"
NFC_ATTR_NFC_ID: Final = "nfc_id"
ATTR_ULP_ID: Final = "ulp_id"
NFC_ATTR_FULL_NAME: Final = "full_name"
NFC_ATTR_USER_STATUS: Final = "user_status"
NFC_USER_STATUS_ACTIVE: Final = "ACTIVE"

# Fired for every release, refused NFC tag and failure; described in the logbook.
EVENT_DOOR: Final = f"{DOMAIN}_door"
EVENT_TYPE_RELEASED: Final = "released"
EVENT_TYPE_REFUSED: Final = "refused"
EVENT_TYPE_RELEASE_FAILED: Final = "release_failed"
REFUSED_NOT_ALLOWED: Final = "not_allowed"
REFUSED_USER_NOT_ACTIVE: Final = "user_not_active"
REFUSED_NOT_IDENTIFIED: Final = "not_identified"

# Each door is a device of this integration, chosen in the card's editor.
# The door device's model: shown under its name, below the door's settings on the integration's page.
DOOR_DEVICE_MODEL: Final = "Door entry"
WS_TYPE_DOOR_GET: Final = f"{DOMAIN}/door/get"

# Actions, used by the card's door button: for a door (its device), or a doorbell's camera entity.
SERVICE_RELEASE_DOOR: Final = "release_door"
SERVICE_END_DOOR_RELEASE: Final = "end_door_release"
ATTR_DOOR: Final = "door"
ATTR_CAMERA_ENTITY_ID: Final = "camera_entity_id"

# Per-device card settings, saved in Home Assistant by the card's settings dialog.
WS_TYPE_DEVICE_GET: Final = f"{DOMAIN}/device/get"
WS_TYPE_DEVICE_SAVE: Final = f"{DOMAIN}/device/save"
WS_TYPE_DEVICE_OPTIONS: Final = f"{DOMAIN}/device/options"
WS_TYPE_DEVICE_CHECK_WAKE: Final = f"{DOMAIN}/device/check_wake"
DEVICES_STORAGE_KEY: Final = f"{DOMAIN}.devices"
DEVICES_STORAGE_VERSION: Final = 1

PACKAGE_CAMERA_POSITIONS: Final = ("top-left", "top-right", "bottom-left", "bottom-right")
# A device's main camera resolution: the doorbell's channel 0, 1 or 2. Its package camera is shown at
# high resolution, or not at all: asking for it at the other channels sends the main camera instead.
VIDEO_QUALITIES: Final = ("high", "medium", "low")
PACKAGE_CAMERA_NONE: Final = "none"
PACKAGE_CAMERA_HIGH: Final = "high"
# A device's chime: how many times its ringtone plays (as UniFi Chimes allow) and its volume (%).
CHIME_REPEAT_MIN: Final = 1
CHIME_REPEAT_MAX: Final = 6
CHIME_DEFAULT_VOLUME: Final = 100

# The doorbell's UniFi Protect ringtones, served to the card.
RINGTONE_URL: Final = f"/api/{DOMAIN}/ringtone/{{entity_id}}/{{ringtone_id}}"

# Waking Android devices running the Home Assistant Companion app.
MOBILE_APP_DOMAIN: Final = "mobile_app"
# The Companion app's sensors used to check a device can be woken (their unique id suffixes).
COMPANION_SENSOR_INTERACTIVE: Final = "is_interactive"
COMPANION_SENSOR_DND: Final = "dnd_sensor"
COMPANION_SENSOR_POWER_SAVE: Final = "power_save"
# The doorbell's ring event entity and motion sensor.
EVENT_ENTITY_DOORBELL: Final = "doorbell"
DOORBELL_EVENT_TYPE_RING: Final = "ring"
