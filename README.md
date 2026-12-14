# UniFi Protect Door Entry

A door entry card for Home Assistant and UniFi Protect doorbells: live video with low latency,
two-way audio, and a button for your door release. It's designed for wall-mounted tablets, but works
on any dashboard.

It connects the browser straight to your UniFi Protect console over WebRTC, the same way the
UniFi Protect app does, so video starts quickly and talking to a visitor feels like a phone call.

> This project is not affiliated with, endorsed by or supported by Ubiquiti. UniFi and UniFi Protect
> are trademarks of Ubiquiti Inc.

## Why you might need this

I wrote this integration because I have a G4 Pro camera with an old-school electro-mechanical door release.  I wanted a single screen in HA that would allow me to speak to the front door and also release the door.  The integration also provides the automations needed to release the door when NFC cards and fingerprints are scanned.

It uses WebRTC (instead of RTSP) which provides low-latency 2-way audio.

You might need it if:
- You have a UniFi G4 Doorbell or G4 Doorbell Pro
- You have a non-UniFi electric door release (e.g. Banham or Yale)
- You want to use a wall-mounted tablet to speak to visitors at your door and let them in
- You want to grant access via NFC cards and/or fingerprints
- You find the RTSP latency annoying for 2-way audio
- You want your wall-mounted tablets to act as chimes (although these aren't quite reliable enough to replace the UniFi ones)

## My set-up

I have a G4 Pro camera with a Banham door release.  I've rigged it up as follows:
- I have a [ZOOZ ZEN51](https://www.getzooz.com/zooz-zen51-dry-contact-relay/) that switches the door release
- I have UniFi NFC cards for door access
- I have wall-mounted Samsung A9 tablets on each landing in our house
- I've scheduled a weekly HA restart to keep everything running reliably (getting locked out when your NFC scan doesn't work isn't fun!)

## User Guide

The [user guide](docs/user-guide.md) walks you through setting it up, step by step, and explains
every setting.

## Features

- Low-latency live video from the doorbell, connected directly between the browser and the console
- Two-way audio: press to talk to the visitor
- A door release button for any `switch` or `input_boolean`
- NFC and fingerprint entry: scanning a tag registered in UniFi Protect, or a fingerprint the
  doorbell recognises, releases the door, for the tags and people you choose
- Makes sure the door locks again: checks the release turned off, polls Z-Wave relays to confirm it,
  and sends a critical alert to your phones if it can't. A release turned on by anything else, such
  as a dashboard toggle or an automation, is ended and checked the same way
- Works with a relay's own auto turn-off timer, or times the release itself
- Settings for each device, made on the card itself: the video quality, the package camera (G4
  Doorbell Pro) as a picture-in-picture view, a chime (one of UniFi Protect's ringtones, repeated and at a volume of
  your choice, as a UniFi Chime has), and the dashboard to return to when left idle
- Wakes Android wall tablets and phones and opens the card when someone rings (or on motion), with
  a check that the device is set up for it
- Optionally, only shows the live video when someone's at the door: on motion, a ring or a call
- Works for non-admin users, such as a wall tablet's own account

## Requirements

- Home Assistant 2026.10 or later
- The [UniFi Protect integration](https://www.home-assistant.io/integrations/unifiprotect/), set up
  with a **username and password** (a local UniFi OS user). An API key on its own isn't enough: the
  WebRTC connection uses the integration's login session.
- A UniFi Protect doorbell. Tested with the G4 Doorbell Pro.
- Home Assistant opened over **HTTPS** for talking to the visitor. Browsers, including the
  Companion app, only allow the microphone on secure pages, so over plain HTTP the card shows video
  and plays the visitor's audio but can't send yours. A local address such as
  `http://homeassistant.local:8123` counts as plain HTTP. HTTPS on your home network (a certificate
  or reverse proxy) is best: the door keeps working without the internet. Home Assistant Cloud works
  too, but makes the door depend on your internet connection, and the Companion app's internal URL
  must be HTTPS or empty. See the [user guide](docs/user-guide.md#https-to-talk-to-visitors).

## Installation

### Marketplace

1. In **Settings → Marketplace**, open the menu (⋮) → **Custom repositories** → **Add from link**,
   and add `https://github.com/pnoffke/unifi-protect-door-entry`.
2. Install **UniFi Protect Door Entry** and restart Home Assistant.

On Home Assistant 2026.10, use HACS, installed separately: add the repository as a custom
repository with type **Integration**.
3. Go to **Settings → Devices & services → Add integration** and add **UniFi Protect Door Entry**.

The integration adds the card to every dashboard itself: you don't need to add a dashboard resource.

### Manually

Copy `custom_components/unifi_protect_door_entry` into your Home Assistant `config/custom_components`
folder, restart, and add the integration as above.

## Adding a door

On the integration's page, choose **Add door**, then:

1. **Door:** choose the doorbell (its device, from the UniFi Protect integration), the switch that
   releases the door's latch, and how long the latch stays released. If the relay has its own auto turn-off timer (for example Zooz ZEN51/ZEN17
   parameter 2), choose **The relay's own auto turn-off timer ends it** and set the release time to
   the relay's: the relay then ends every release, even if Home Assistant stops responding. If the
   relay hasn't turned off 3 seconds after the release time, Home Assistant turns it off.

   Some Z-Wave relays, including the Zooz ZEN51 and ZEN17, don't restart their timer when they're
   turned off over Z-Wave (for example by the card's **cancel** button), so the next release only
   gets the time that was left. Enter the timer's parameter (2 on those relays) as **Relay timer
   parameter**, and Home Assistant writes its value again after every release, which restarts the
   timer.
2. **Access:** under **NFC tags**, tick the tags that open the door. They're listed with the
   people they're registered to in UniFi Protect. Under **Fingerprints** (on doorbells with a
   fingerprint reader), tick the people whose fingerprints open it. Register fingerprints in UniFi
   Protect.
3. **Notifications:** for each phone with the Home Assistant Companion app, choose whether it's
   told who opened the door with an NFC tag, a fingerprint, both, or nothing. Every phone told
   about either also gets a critical alert if the release doesn't confirm it turned off.

To change a door's settings later, choose **Reconfigure** on it.

Each door is a device of the integration, connected via its doorbell. The card's editor offers the
doors to choose from.

A scan opens the door only if the tag or person is ticked **and** the person is still active in
UniFi Protect, so removing a tag or deactivating a user in UniFi Protect stops it working straight
away.

## Adding the card

Edit a dashboard, add a card, choose **UniFi Protect Door Entry** and choose the door. Or in YAML:

```yaml
type: custom:unifi-protect-door-entry-card
door: 0123456789abcdef0123456789abcdef
```

| Option | Required | Description |
|---|---|---|
| `door` | Yes | The door's device id. The door's doorbell and door release are used. |
| `title` | No | The card's title. Defaults to the door's name. |
| `preview_when_motion_detected` | No | Cover the live video until someone's at the door: while the doorbell detects motion (and 15 seconds after), for a minute after a ring, and during a call or a release. Tapping the cover shows it for a minute. Without it, the video always shows. |

### Settings on each device

The settings button (⚙) at the right of the card's title sets these for the device it's on. Each
browser, tablet and phone has its own, saved in Home Assistant:

- **Video:** the main camera's resolution (**High**, the default, **Medium** or **Low**: the
  doorbell's three channels), and the package camera's: **None** (the default) or **High**, shown as
  picture-in-picture on a G4 Doorbell Pro, and in which corner. Changing either reconnects the
  video.
- **Chime:** what to play when someone rings, as a UniFi Chime has: one of UniFi Protect's
  ringtones (or none), how many times it plays (once to 6 times), and its volume. **Play** tries
  it. Answering stops it. The dialog also shows how your UniFi Chimes ring for the doorbell, and a
  device starts with the same ringtone and repeat count as the first of them, at 100%. The volume
  is a share of the device's media volume: a web page can't play louder than that, or change it.
  iOS ignores it.
- **When idle:** after how many seconds without a tap to go to another page (0 for never), and
  which page.
- **Waking** (the Home Assistant Companion app on Android): choose which Companion app device this
  is, then whether to wake the screen and open this card when the doorbell rings, or also when it
  detects motion. iOS doesn't let apps wake the screen.

**Check auto-wake settings** checks what waking needs, then tests it: it asks you to turn the screen
off, wakes it, and confirms it came on. For the checks to see the screen, turn on the Companion
app's **Interactive** sensor (Companion app settings → Manage sensors); the Do Not Disturb and
Power save sensors are checked too if they're on. The first time the device is woken, the app asks
for the **Display over other apps** permission: allow it.

### The door release

Tapping **open door** releases the door; the button then shows **cancel**, to end the release
early. It uses the door's release time and checks.

### Autoplay and the chime

Browsers only play sound after someone has interacted with the page. On a wall tablet, tap the
dashboard once after loading it, or use a kiosk browser that allows autoplay.

## Actions and events

The card's door button uses two actions, which automations and scripts can use too:

- `unifi_protect_door_entry.release_door`: release a door for its release time, then check it's
  locked again.
- `unifi_protect_door_entry.end_door_release`: end a release now.

Both take `door`: the door's device, or its doorbell's device. The user must be allowed to control
the door release switch.

Every release, refused NFC tag and failure fires a `unifi_protect_door_entry_door` event, shown in
the logbook:

| `type` | When | Other data |
|---|---|---|
| `released` | The door was released | `method` (`nfc`, `fingerprint` or `action`), `name`, `nfc_id` or `ulp_id` |
| `refused` | An NFC tag or fingerprint didn't open the door | `method`, `name`, `nfc_id` or `ulp_id`, `reason` (`not_allowed`, `user_not_active` or `not_identified`) |
| `release_failed` | The release didn't confirm it turned off | |

Each also has `door` (the door's name), `door_device_id`, `camera_entity_id` and
`release_entity_id`.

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
- **Press to talk doesn't work, but video does:** Home Assistant is probably open over plain HTTP.
  The microphone only works over HTTPS (see [Requirements](#requirements)). On Android, also check
  the Companion app is allowed to use the microphone.

## Development

The card's source is in `src/`: the card, and `settings.js` for its settings dialog. It's bundled with its dependencies into
`custom_components/unifi_protect_door_entry/frontend/` by Rollup:

```sh
npm install
npm run build
```

Commit the built file: the Marketplace installs the integration folder as it is.

Tests need Linux. On Windows, run them in Docker:

```sh
docker run --rm -v "$PWD:/repo:ro" -w /repo python:3.14 bash script/test
```

## Licence

MIT
