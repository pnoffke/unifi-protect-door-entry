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
- NFC entry: scanning a tag registered in UniFi Protect releases the door, for the tags you choose
- Makes sure the door locks again: checks the release turned off, polls Z-Wave relays to confirm it,
  and sends a critical alert to your phones if it can't
- Works with a relay's own auto turn-off timer, or times the release itself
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

## Adding a door

On the integration's page, choose **Add door**, then:

1. **Door:** choose the doorbell, the switch that releases the door's latch, and how long the latch
   stays released. If the relay has its own auto turn-off timer (for example Zooz ZEN51/ZEN17
   parameter 2), choose **The relay's own auto turn-off timer ends it** and set the release time to
   the relay's: the relay then ends every release, even if Home Assistant stops responding. If the
   relay hasn't turned off 3 seconds after the release time, Home Assistant turns it off.
2. **Access and notifications:** tick the NFC tags that open the door. They're listed with the
   people they're registered to in UniFi Protect. Then tick the phones to notify (Home Assistant
   Companion app): they're told who opened the door with an NFC tag, and get a critical alert if
   the release doesn't confirm it turned off.

To change a door's settings later, choose **Reconfigure** on it.

A scan opens the door only if the tag is ticked **and** its user is still active in UniFi Protect,
so removing a tag or deactivating a user in UniFi Protect stops it working straight away.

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

Tapping **open door** releases the door; the button then shows **cancel**, to end the release
early. If the integration has a door for the card's doorbell, the button uses that door's release
time and checks. Otherwise the card turns the release on itself and off again after 5 seconds.

### Autoplay and the chime

Browsers only play sound after someone has interacted with the page. On a wall tablet, tap the
dashboard once after loading it, or use a kiosk browser that allows autoplay.

## Actions and events

The card's door button uses two actions, which automations and scripts can use too:

- `unifi_protect_door_entry.release_door`: release a door for its release time, then check it's
  locked again.
- `unifi_protect_door_entry.end_door_release`: end a release now.

Both take `camera_entity_id`, the door's doorbell. The user must be allowed to control the door
release switch.

Every release, refused NFC tag and failure fires a `unifi_protect_door_entry_door` event, shown in
the logbook:

| `type` | When | Other data |
|---|---|---|
| `released` | The door was released | `method` (`nfc` or `action`), `name`, `nfc_id` |
| `refused` | An NFC tag was scanned but didn't open the door | `name`, `nfc_id`, `reason` (`not_allowed` or `user_not_active`) |
| `release_failed` | The release didn't confirm it turned off | |

Each also has `door`, `camera_entity_id` and `release_entity_id`.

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
