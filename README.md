# UniFi Protect Door Entry

A door entry card for Home Assistant and UniFi Protect doorbells: live video with low latency,
two-way audio, and a button for your door release. It's designed for wall-mounted tablets, but works
on any dashboard.

It connects the browser straight to your UniFi Protect console over WebRTC, the same way the
UniFi Protect app does, so video starts quickly and talking to a visitor feels like a phone call.

> This project is not affiliated with, endorsed by or supported by Ubiquiti. UniFi and UniFi Protect
> are trademarks of Ubiquiti Inc.

## Features

- Low-latency live video from the doorbell, connected directly between the browser and the console
- Two-way audio: press to talk to the visitor
- A door release button for any `switch` or `input_boolean`
- The package camera (G4 Doorbell Pro) as a picture-in-picture view
- Optional doorbell chime on the tablet when someone rings
- Optional live preview when motion is detected
- Returns the tablet to another dashboard after two minutes idle, per tablet if you use
  [browser_mod](https://github.com/thomasloven/hass-browser_mod)
- Works for non-admin users, such as a wall tablet's own account

## Requirements

- Home Assistant 2026.10 or later
- The [UniFi Protect integration](https://www.home-assistant.io/integrations/unifiprotect/), set up
  with a **username and password** (a local UniFi OS user). An API key on its own isn't enough: the
  WebRTC connection uses the integration's login session.
- A UniFi Protect doorbell. Tested with the G4 Doorbell Pro.

## Installation

### HACS

1. In HACS, open the menu (⋮) → **Custom repositories**, and add
   `https://github.com/pnoffke/unifi-protect-door-entry` with type **Integration**.
2. Install **UniFi Protect Door Entry** and restart Home Assistant.
3. Go to **Settings → Devices & services → Add integration** and add **UniFi Protect Door Entry**.

The integration adds the card to every dashboard itself: you don't need to add a dashboard resource.

### Manually

Copy `custom_components/unifi_protect_door_entry` into your Home Assistant `config/custom_components`
folder, restart, and add the integration as above.

## Adding the card

Edit a dashboard, add a card and choose **UniFi Protect Door Entry**. Or in YAML:

```yaml
type: custom:unifi-protect-door-entry-card
camera_entity_id: camera.front_door_high_resolution_channel
door_release_entity_id: switch.front_door_release
doorbell_sound_url: /local/doorbell.mp3
```

| Option | Required | Description |
|---|---|---|
| `camera_entity_id` | Yes | The doorbell's camera entity, from the UniFi Protect integration. |
| `door_release_entity_id` | Yes | The `switch` or `input_boolean` that releases the door. |
| `title` | No | The card's title. Defaults to the camera's name. |
| `doorbell_sound_url` | No | A sound to play when someone rings, e.g. `/local/doorbell.mp3` (a file in your `config/www` folder). Add `?v=2` etc. when you change the file, so tablets don't keep a cached copy. No chime if not set. |
| `preview_when_motion_detected` | No | Show the live video when motion is detected, not only when someone rings. |
| `show_package_camera` | No | Show the package camera (G4 Doorbell Pro) as picture-in-picture. |
| `package_camera_position` | No | `top-left`, `top-right`, `bottom-left` or `bottom-right` (default). |
| `idle_return_path` | No | The dashboard to return to after two minutes idle. Either a path, or a map from browser_mod browser ID to path with an optional `default`. Defaults to `/`. |

Per-tablet return paths:

```yaml
idle_return_path:
  Hall tablet: /ground-floor
  Landing tablet: /first-floor
  default: /
```

### The door release

Tapping **open door** turns the door release on. The button then shows **cancel**: tap it to turn
the release off early. Otherwise the card turns it off again after 5 seconds.

That timer runs in the browser, so it can't help if the tablet loses its connection or the page is
closed while the door is open. Many door strikes must only be energised briefly. If yours is driven
by a relay with an auto-off timer (for example Zooz ZEN51/ZEN17 parameter 2), set it as a safety
net, so the strike is never left energised.

### Autoplay and the chime

Browsers only play sound after someone has interacted with the page. On a wall tablet, tap the
dashboard once after loading it, or use a kiosk browser that allows autoplay.

## How it works

The browser opens a WebRTC connection to the UniFi Protect console. Home Assistant only relays the
first handshake: the integration opens the console's signalling websocket with the UniFi Protect
integration's session, passes the browser's offer to it and streams the console's answer back to the
card. After that, the browser requests the video, audio and talkback over WebRTC data channels, and
the media flows between the browser and the console directly.

So the browser must be able to reach the console on your network. Away from home, that means a
VPN, the same as the UniFi Protect app on a local connection.

### Limitations

- This uses UniFi Protect's own, undocumented WebRTC interface and internals of Home Assistant's
  UniFi Protect integration. A UniFi Protect or Home Assistant update could break it. The
  integration checks what it relies on and reports a clear error in the logs if something has
  changed.
- Home Assistant's built-in camera views don't use this connection: they keep using the UniFi
  Protect integration's own streams.

## Troubleshooting

- **The card says it can't connect:** check **Settings → System → Logs** for
  `unifi_protect_door_entry`. Common causes are a UniFi Protect integration set up with an API key
  only, or the console being unreachable.
- **Debugging the connection:** set `DEBUG_DATACHANNELS` and `TRACE_DATACHANNELS` to `true` at the top
  of `src/unifi-protect-door-entry-card.js`, rebuild, and watch the browser console.

## Development

The card's source is `src/unifi-protect-door-entry-card.js`. It's bundled with its dependencies into
`custom_components/unifi_protect_door_entry/frontend/` by Rollup:

```sh
npm install
npm run build
```

Commit the built file: HACS installs the integration folder as it is.

Tests need Linux. On Windows, run them in Docker:

```sh
docker run --rm -v "$PWD:/repo:ro" -w /repo python:3.14 bash script/test
```

## Licence

MIT
