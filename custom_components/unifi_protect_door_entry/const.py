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
