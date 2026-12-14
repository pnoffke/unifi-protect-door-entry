# UniFi Protect Door Entry: user guide

This guide takes you from installing UniFi Protect Door Entry to answering your first visitor on a
wall tablet. It then explains every setting of the integration and the card.

- [Getting started](#getting-started)
  - [Before you begin](#before-you-begin)
  - [Step 1: Install the integration](#step-1-install-the-integration)
  - [Step 2: Add the integration](#step-2-add-the-integration)
  - [Step 3: Add a door](#step-3-add-a-door)
  - [Step 4: Add the card to a dashboard](#step-4-add-the-card-to-a-dashboard)
  - [Step 5: Set up each device](#step-5-set-up-each-device)
  - [Step 6: Set up a wall tablet to wake when someone rings](#step-6-set-up-a-wall-tablet-to-wake-when-someone-rings)
  - [Step 7: Try it](#step-7-try-it)
- [Using the card](#using-the-card)
- [Integration settings](#integration-settings)
  - [Door](#door)
  - [Access](#access)
  - [Notifications](#notifications)
- [Card settings](#card-settings)
  - [Card options](#card-options)
  - [Settings on each device](#settings-on-each-device)
- [HTTPS, to talk to visitors](#https-to-talk-to-visitors)
- [Troubleshooting](#troubleshooting)

## Getting started

### Before you begin

You need:

- **Home Assistant 2026.10 or later.**
- **The UniFi Protect integration, set up with a username and password.** Use a local UniFi OS
  user, not a Ubiquiti cloud account. An API key on its own isn't enough: this integration uses the
  UniFi Protect integration's login session to connect to your console. If you set it up with an
  API key only, reconfigure it and add a username and password.
- **A UniFi Protect doorbell.** It's tested with the G4 Doorbell Pro.
- **A switch that releases the door's latch**, if you want to open the door from the card. Any
  `switch` or `input_boolean` works, such as a Z-Wave relay wired to an electric strike.
- **HTTPS, to talk to visitors.** Browsers, including the Home Assistant Companion app, only let a
  page use the microphone when it's opened over HTTPS. Over plain HTTP, such as
  `http://homeassistant.local:8123`, you see and hear the visitor, but they can't hear you. See
  [HTTPS, to talk to visitors](#https-to-talk-to-visitors) for the choices.
- **A device on your home network.** Video and audio go straight between the browser and your
  UniFi Protect console, so the device must be able to reach the console. Away from home, that
  means a VPN.

For waking wall tablets when someone rings, you also need Android tablets running the Home
Assistant Companion app.

### Step 1: Install the integration

**With HACS:**

1. In HACS, open the menu (⋮) and choose **Custom repositories**.
2. Choose **Add from link**, enter `https://github.com/pnoffke/unifi-protect-door-entry` as the
   **GitHub link**, and choose **Add**.

   ![Adding the custom repository in HACS](images/hacs-custom-repository.png)

3. Search HACS for **UniFi Protect Door Entry**, open it and choose **Download**.
4. Restart Home Assistant (**Settings → System → ⏻ → Restart Home Assistant**).

**Without HACS:** copy the `custom_components/unifi_protect_door_entry` folder from this repository
into the `custom_components` folder of your Home Assistant configuration, then restart Home
Assistant.

### Step 2: Add the integration

1. Go to **Settings → Devices & services** and choose **Add integration**.
2. Choose **By card**, search for **UniFi Protect Door Entry** and choose it.

   ![Finding UniFi Protect Door Entry in the list of integrations](images/add-integration.png)

3. Read the introduction and choose **Submit**.

If it says **Set up the UniFi Protect integration first**, add the UniFi Protect integration, then
try again. You only add this integration once, however many doors you have.

The integration adds the card to every dashboard itself. You don't need to add a dashboard
resource.

### Step 3: Add a door

A door brings together a doorbell and the switch that releases the door's latch. It's what lets
the card open the door safely, NFC tags and fingerprints open it, and phones be told about it.

1. Open the integration: **Settings → Devices & services → UniFi Protect Door Entry**.
2. Choose **Add door**.

   ![The integration's page, with the Add door button](images/integration-page.png)

3. On the **Door** page, choose the **Doorbell** and the **Door release**, and check the **Release
   time**. If your relay turns itself off after a set time, see [How the release
   ends](#how-the-release-ends) before you choose. Choose **Next**.

   ![The Door page](images/door-step.png)

4. On the **Access** page, tick the NFC tags and the people whose fingerprints open the door. You
   can leave both empty and add them later. Choose **Next**.

   ![The Access page](images/access-step.png)

5. On the **Notifications** page, choose what each phone is told about. Choose **Submit**.

   ![The Notifications page](images/notifications-step.png)

The door appears on the integration's page. To change it later, choose ⚙ (**Reconfigure door**)
on its row. Each page is explained in [Integration settings](#integration-settings).

### Step 4: Add the card to a dashboard

1. Open the dashboard you want the card on, choose ✏ (**Edit dashboard**) and choose **Add card**.
2. Choose **By card**, search for **UniFi Protect Door Entry** and choose it.

   ![The card in the list of cards](images/card-picker.png)

3. Choose the **Door** you added in step 3. The card uses the door's doorbell and door release,
   and its door button uses the door's release time and checks.

   ![The card's editor](images/card-editor.png)

4. Choose **Save**, then **Done**.

The card connects to the doorbell and shows its live video.

![The card on a dashboard](images/card.png)

On a wall tablet, give the card a dashboard of its own, for example an **Entrance** dashboard, so
that the tablet can be woken straight to it.

### Step 5: Set up each device

Each browser, tablet and phone has its own settings for the card: the video quality and package
camera, the chime, the page to go back to when idle, and waking. Make them on the device itself.

1. On the device, open the dashboard with the card.
2. Tap ⚙ at the right of the card's title.
3. Choose the settings, then tap **Save**.

   ![The settings for this device](images/device-settings.png)

At a minimum, check the **Chime**: tap **Play** to hear it on this device. A new device starts with
the same ringtone and repeat count as your first UniFi Chime, at full volume. The settings are
explained in [Settings on each device](#settings-on-each-device).

Browsers only play sound after you've interacted with the page. After opening the dashboard on a
wall tablet, tap it once so it can chime.

### Step 6: Set up a wall tablet to wake when someone rings

An Android tablet running the Home Assistant Companion app can wake its screen and open the card
when someone rings. Do this on each wall tablet:

1. In the Companion app, go to **Settings → Companion app → Manage sensors** and turn on the
   **Interactive** sensor. It tells Home Assistant whether the screen is on, so the check in step 4
   can tell whether waking worked.

   ![The Interactive sensor in the Companion app](images/interactive-sensor.png)

2. Open the dashboard with the card, tap ⚙, and under **Waking**, choose this tablet in **This
   device is**.
3. Tick **Wake up and open this card when the doorbell rings**, and tap **Save**.
4. Tap ⚙ again, and tap **Check auto-wake settings**. Turn the screen off when asked. The check
   wakes it again and confirms it came on.

   ![The results of Check auto-wake settings](images/auto-wake-check.png)

The first time the tablet is woken, the app asks for the **Display over other apps** permission.
Allow it, then run the check again.

The **Waking** section only appears when the dashboard is open in the Companion app on Android.
iOS doesn't let apps wake the screen.

### Step 7: Try it

Ring the doorbell. Each device with the card open chimes, and each tablet set up for waking turns
its screen on and opens the card.

1. Tap **pick up** to hear the visitor. The chime stops.
2. Press and hold **hold to speak** while you talk, and let go to listen.
3. Tap **open door** to release the door.
4. Tap **hang up** when you're done.

If you added NFC tags or fingerprints, scan one at the doorbell. The door opens, and the phones you
chose are told who opened it.

## Using the card

The card shows the doorbell's live video while it's open, without sound until you pick up. (You
can also [only show the video when someone's at the door](#live-video-only-when-someones-at-the-door).) Below
the video are three buttons:

| Button | What it does |
|---|---|
| **pick up** / **hang up** | Pick up to hear the visitor. This also stops the chime. Hang up to mute them again. The card hangs up by itself after 5 minutes. |
| **hold to speak** | Press and hold while you talk to the visitor. While you're talking, the visitor's audio is muted, so they don't hear themselves echo. Needs HTTPS. |
| **open door** / **cancel** | Release the door's latch. While it's released, the button shows **cancel**: tap it to lock the door again before the release time is up. |

On a G4 Doorbell Pro, the card can also show the package camera in a corner of the video. Turn it
on in the [device settings](#video).

If the card can't connect to the doorbell, or can't open the microphone, it shows the error under
the video.

## Integration settings

Each door has three pages of settings. You see them when you add a door, and again when you
reconfigure it: on the integration's page, choose ⚙ (**Reconfigure door**) on the door's row.
Choose **Next** to go to the next page. Your changes are only saved when you choose **Submit** on
the last page.

### Door

The doorbell, the switch that releases the latch, and how long the door stays released. The card's
door button, NFC tags and fingerprints all use these settings.

#### Doorbell

The doorbell, as a device of the UniFi Protect integration, such as "Front Door Camera". Each
doorbell can have one door.

Each door is a device too, shown on the integration's page and connected via its doorbell. That's
what you choose in the card's editor.

#### Name

The door's name in notifications and the logbook, such as "Front Door". Leave it empty to use the
doorbell's name.

#### Door release

The `switch` or `input_boolean` that releases the door's latch while it's on. This is usually a
relay wired to an electric strike or a magnetic lock's release.

#### How the release ends

How the door release is turned off again:

- **Home Assistant turns it off after the release time.** Choose this for a plain switch.
- **The relay's own auto turn-off timer ends it.** Choose this if the relay turns itself off after
  a set time, such as a Zooz ZEN51 or ZEN17 with its auto turn-off timer set. The relay then ends
  every release itself, so the door locks again even if Home Assistant stops responding. This is
  the safer choice whenever your relay supports it.

Either way, the integration checks that the release turned off. For a Z-Wave relay, it asks the
relay for its state, rather than trusting the last report. If the release still hasn't turned off,
it sends a critical alert to the phones chosen on the [Notifications](#notifications) page.

#### Release time

How long the latch stays released, from 1 to 30 seconds. The default is 4.

If the relay's timer ends the release, set this to the same time as the relay's timer. Home
Assistant uses it to know when to check: if the relay hasn't turned off 3 seconds after the release
time, Home Assistant turns it off.

#### Relay timer parameter

Optional. Fill this in only if the relay's timer ends the release and the relay is one of those
that need it.

Some Z-Wave relays, including the Zooz ZEN51 and ZEN17, don't restart their timer when they're
turned off over Z-Wave, for example when you tap **cancel** on the card. The next release then only
lasts as long as was left on the timer. Enter the timer's configuration parameter number (2 on the
ZEN51 and ZEN17), and Home Assistant writes the timer's value to the relay again after every
release, which restarts it.

The integration also watches for the release being turned on by anything else, such as a dashboard
toggle or an automation. It ends and checks that release the same way as its own.

### Access

Who can open the door with an NFC tag or a fingerprint. Tags and fingerprints are registered to
people in UniFi Protect. They only open the door while that person is active in UniFi Protect, so
deactivating someone there stops their tags and fingerprints working straight away.

#### NFC tags

Tick the tags that open the door when they're scanned on the doorbell. Each tag is listed with the
person it's registered to in UniFi Protect. To add a tag, register it to someone in UniFi Protect
first, then reconfigure the door: the list is fetched again each time you open this page.

#### Fingerprints

On doorbells with a fingerprint reader, tick the people whose fingerprints open the door. Register
their fingerprints in UniFi Protect.

A tag or fingerprint that isn't ticked doesn't open the door. The attempt is recorded in the
logbook as refused.

### Notifications

What each phone running the Home Assistant Companion app is told about this door. For each phone,
choose:

- **Nothing**
- **NFC tags**: who opened the door with an NFC tag.
- **Fingerprints**: who opened the door with a fingerprint.
- **NFC tags and fingerprints**

Every phone told about either also gets a critical alert if the door release doesn't confirm it
turned off. A critical alert sounds even when the phone is on silent or Do Not Disturb, so choose
at least one phone, even if you don't want to hear about every entry.

## Card settings

The card has two kinds of settings:

- **Card options** are the same on every device that shows the dashboard. Set them in the
  dashboard's card editor.
- **Settings on each device** belong to one browser, tablet or phone. Set them on the device, with
  ⚙ on the card. They're saved in Home Assistant, so they're kept when the app or browser is
  cleared.

### Card options

To change them, edit the dashboard, then open the card's menu (⋮) and choose **Edit**. Or edit the
card's YAML:

```yaml
type: custom:unifi-protect-door-entry-card
door: 0123456789abcdef0123456789abcdef
title: Front Door
```

| In the editor | In YAML | Description |
|---|---|---|
| **Door** | `door` | Required. The door, as set up in the integration (in YAML, its device id). The card uses its doorbell and door release. |
| **Title** | `title` | The title at the top of the card. Leave it empty to use the door's name. |
| **Only show the live video when someone's at the door (motion or a ring)** | `preview_when_motion_detected` | Cover the live video until someone's at the door. See [Live video only when someone's at the door](#live-video-only-when-someones-at-the-door). Off by default: the video always shows. |

#### Live video only when someone's at the door

By default, the card shows the doorbell's live video all the time it's open. On a wall tablet that
stays on the card, you may rather see a black screen until there's someone to see. Turn on **Only
show the live video when someone's at the door** and the card covers the video, except:

- while the doorbell detects motion, and for 15 seconds after;
- for a minute after someone rings;
- while you're on a call, talking, or the door is released.

Tap the cover to watch the video for a minute. The card stays connected to the doorbell while the
video is covered, so it appears straight away.

**The door button.** The card's **open door** button uses the door's release time and checks, and
only works for users who are allowed to control the door release.

**Cards set up before version 0.5** have a **Camera** (`camera_entity_id`) and a **Door release
switch** (`door_release_entity_id`) instead of a door. They keep working: if the integration has a
door for the camera's doorbell, the door button uses it; otherwise the card turns the switch on
itself and off again after 5 seconds, without the checks. The card's editor shows them until you
choose a **Door**, which replaces them.

**Older options.** Cards set up before version 0.3 may have `show_package_camera`,
`package_camera_position` and `idle_return_path`. Devices whose settings haven't been saved yet use
them. Once each device has saved its own settings, you can remove them. `doorbell_sound_url` is no
longer used, and can be removed.

### Settings on each device

Open the dashboard on the device, and tap ⚙ at the right of the card's title. The settings apply
only to this device. Tap **Save** to keep them, or **Cancel** to leave them as they were.

#### Video

- **Main camera resolution:** **High** (the default), **Medium** or **Low**, each with its size. A
  lower resolution uses less data, and suits an older tablet or a phone on a weak Wi-Fi signal.
- **Package camera resolution:** on a G4 Doorbell Pro, the package camera looks down at the
  doorstep. Choose **High** to show it in a corner of the main video, as picture-in-picture, or
  **None** (the default) to hide it. The package camera has only the one resolution.
- **Package camera position:** which corner: **Top left**, **Top right**, **Bottom left** or
  **Bottom right**. The default is bottom right.

Changing either resolution reconnects the video, which takes a moment.

Devices that showed the package camera before version 0.5 show it at **High**.

#### Chime

What this device plays when someone rings. It works like a UniFi Chime, so you can match what your
UniFi Chimes play.

- **Ringtone:** one of your UniFi Protect ringtones, or **No chime**. The list comes from UniFi
  Protect, including any custom ringtones you've uploaded there.
- **Repeat:** how many times the ringtone plays, from **Once** to **6 times**.
- **Volume:** how loud it plays, from 0 to 100%, in steps of 5%.
- **Play:** plays the chime with the ringtone, repeat count and volume you've chosen, so you can
  try them before you save.

Under the settings, the dialog shows what each of your UniFi Chimes plays for this doorbell, for
example "UniFi Protect: Hall Chime plays Traditional 2 times". A device without saved settings
starts with the ringtone and repeat count of the first of them, at 100%.

Tapping **pick up** stops the chime, including any repeats still to come.

> **About the volume.** The volume is a share of the device's media volume: 100% plays as loud as
> the device's media volume allows. A web page can't play louder than that, or change the device's
> volume, so for a loud chime, turn the device's media volume up. On iPhones and iPads, the volume
> setting is ignored, and the chime plays at the media volume.

The device only chimes while the dashboard with the card is open, and only after someone has
tapped the page since it was loaded. A tablet set up for [waking](#waking) opens the card itself
when someone rings.

#### When idle

What a device showing the card does when nobody has used it for a while. This lets a wall tablet
go back to its usual dashboard after a visitor has gone.

- **Go to another page after (seconds, 0 for never):** how long without a tap before it changes
  page, up to 3600 seconds (an hour). The default is 120. Choose 0 to stay on the card.
- **Page:** the page to go to, such as `/lovelace/0` or `/ground-floor`. Start typing to choose
  from your dashboards. The default is `/`, your default dashboard.

#### Waking

Wake the device's screen and open this card when the doorbell rings. This only works in the Home
Assistant Companion app on Android, and the section only appears there. iOS doesn't let apps wake
the screen.

- **This device is:** which Companion app device this is. Home Assistant sends the wake commands
  to this device, so choose the one you're holding. Only Android devices are listed.
- **Wake up and open this card when the doorbell rings:** wake the screen and open the dashboard
  this card is on. Save the settings from the card on the dashboard you want to wake to.
- **Also when the doorbell detects motion:** wake the screen and open the card on motion too, so
  you can see who's approaching before they ring.

**Check auto-wake settings** checks everything waking needs, then tests it. Save your settings
first. It checks:

- that a Companion app device is chosen, and that it's an Android device;
- that Home Assistant can send it commands (its `notify` action exists; if not, allow
  notifications for the Companion app on the device);
- which page waking opens;
- the **Interactive** sensor, which shows whether the screen is on. Turn it on in the Companion app
  under **Settings → Companion app → Manage sensors**;
- **Do Not Disturb** and **power saving**, which can stop or delay waking, if those sensors are on.

It then asks you to turn the screen off, wakes it, and uses the Interactive sensor to confirm it
came on. Without the Interactive sensor, it sends the wake commands but can't confirm they worked:
check the screen yourself. The result of the last test is shown under the button.

The first time the device is woken, the Companion app asks for the **Display over other apps**
permission. Allow it, or waking can't open the card.

## HTTPS, to talk to visitors

Browsers, including the Home Assistant Companion app, only let a page use the microphone when it's
opened over HTTPS. Without it, the card shows and plays the doorbell's video and audio, but **hold
to speak** doesn't work.

HTTPS only changes how the device reaches Home Assistant. The card uses Home Assistant to start a
call; the video, the visitor's audio and your voice then go straight between the device and your
UniFi Protect console, on your home network. So the call's quality is the same whichever way you
choose.

There are two ways to get HTTPS: keep it on your home network, or use Home Assistant Cloud.

### HTTPS on your home network (recommended)

Give Home Assistant a certificate for a name on your home network, so devices at home reach it over
HTTPS without going through the internet. For example:

- a domain of your own, with a certificate from the **Let's Encrypt** add-on (or **DuckDNS**), and
  your router or local DNS pointing the name at Home Assistant's address on your network;
- or a reverse proxy, such as the **NGINX Home Assistant SSL proxy** add-on, in front of Home
  Assistant.

The door keeps working when your internet connection is down: the doorbell, the console, the door
release and your devices are all on your home network. That matters most for a wall tablet by the
door.

### Home Assistant Cloud (Nabu Casa)

[Home Assistant Cloud](https://www.nabucasa.com) is the simplest way to get HTTPS: turn on
**Remote access** in **Settings → Home Assistant Cloud** and open Home Assistant at its
`https://….ui.nabu.casa` address. It's a paid subscription. Before you rely on it for the door,
know that:

- **The door then depends on your internet connection.** A device using the Home Assistant Cloud
  address reaches Home Assistant through the internet, even at home. If your internet or Home
  Assistant Cloud is down, the card can't connect and its door button doesn't work, although
  everything the door needs is at home.
- **The card is a little slower to start.** Starting a call, and each ring, goes through the
  internet: the video may take a fraction of a second longer to appear, and the chime may sound a
  moment later. The call itself isn't affected.
- **The Companion app uses its internal URL at home.** On your home Wi-Fi, the app switches to the
  server's **Internal connection URL** (Companion app settings → your server). If that's an
  `http://` address, the microphone is blocked at home, which is where you need it. Either clear the
  internal URL, so the app always uses Home Assistant Cloud, or make it an `https://` address on
  your home network, as above.
- **It doesn't let you answer the door away from home.** Home Assistant Cloud gives you the
  dashboard anywhere, but the video and audio still need the device to reach your UniFi Protect
  console. Away from home, that needs a VPN.

For a wall tablet, use HTTPS on your home network if you can, so the door works even when the
internet doesn't. Home Assistant Cloud suits phones, if you're happy for them to use it at home too.

## Troubleshooting

**The card says it can't connect.** Look in **Settings → System → Logs** for
`unifi_protect_door_entry`. The usual causes are:

- The UniFi Protect integration is set up with an API key only. Reconfigure it with a username and
  password.
- The device can't reach the UniFi Protect console, for example away from home without a VPN.

**I can see and hear the visitor, but they can't hear me.** Home Assistant is probably open over
plain HTTP: the microphone only works over HTTPS (see [HTTPS, to talk to
visitors](#https-to-talk-to-visitors)). In the Companion app, check the **Internal connection URL**
too: the app uses it on your home Wi-Fi, so an `http://` address there blocks the microphone at
home even if Home Assistant Cloud works away from home. On Android, also check the Companion app is
allowed to use the microphone (Android **Settings → Apps → Home Assistant → Permissions**).

**The device doesn't chime.** Check:

- The dashboard with the card is open, and someone has tapped the page since it was loaded.
- The **Ringtone** isn't **No chime**, and **Play** can be heard.
- The device's media volume is turned up. The chime's **Volume** is a share of it.

**The tablet doesn't wake when someone rings.** Run **Check auto-wake settings** on the tablet, and
fix anything it marks with ✗ or !. Make sure you allowed **Display over other apps**.

**The door doesn't open with the card.** Check the user is allowed to control the door release
switch. A wall tablet's own Home Assistant user needs that permission too.

**An NFC tag or fingerprint doesn't open the door.** Open the **Logbook**. A refused attempt shows
why: the tag or person isn't ticked on the door's **Access** page, the person isn't active in UniFi
Protect, or the doorbell couldn't identify them.

**The door's release is shorter than it should be.** If a Z-Wave relay's timer ends the release,
set the door's [Relay timer parameter](#relay-timer-parameter).
