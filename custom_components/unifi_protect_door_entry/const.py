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

# Doors: one config subentry per doorbell.
SUBENTRY_TYPE_DOOR: Final = "door"
CONF_CAMERA_ENTITY_ID: Final = "camera_entity_id"
CONF_RELEASE_ENTITY_ID: Final = "release_entity_id"
CONF_RELEASE_MODE: Final = "release_mode"
CONF_RELEASE_SECONDS: Final = "release_seconds"
CONF_NFC_TAGS: Final = "nfc_tags"
CONF_NOTIFY_SERVICES: Final = "notify_services"

# How a release ends: this integration turns the release off after the release time, or the
# relay's own auto turn-off timer ends it (with this integration turning it off if it hasn't).
RELEASE_MODE_TIMER: Final = "timer"
RELEASE_MODE_RELAY: Final = "relay"
DEFAULT_RELEASE_SECONDS: Final = 4

# How a release was started.
METHOD_NFC: Final = "nfc"
METHOD_ACTION: Final = "action"

# The UniFi Protect NFC event entity's attributes.
NFC_EVENT_TYPE_SCANNED: Final = "scanned"
NFC_ATTR_NFC_ID: Final = "nfc_id"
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

# Actions, used by the card's door button.
SERVICE_RELEASE_DOOR: Final = "release_door"
SERVICE_END_DOOR_RELEASE: Final = "end_door_release"
ATTR_CAMERA_ENTITY_ID: Final = "camera_entity_id"
