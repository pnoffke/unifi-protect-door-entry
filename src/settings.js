/**
 * Per-device settings for the door entry card: the settings dialog, the chimes, and this browser's
 * device key.
 *
 * Each browser (a wall tablet, a phone's Companion app, a desktop browser) keeps a random device key
 * in localStorage, and its settings are saved in Home Assistant under that key by the integration
 * (see devices.py), so the integration can wake the device when the doorbell rings.
 */

import { LitElement, html, css } from "lit";

export const INTEGRATION_DOMAIN = "unifi_protect_door_entry";
const WS_TYPE_DEVICE_GET = `${INTEGRATION_DOMAIN}/device/get`;
const WS_TYPE_DEVICE_SAVE = `${INTEGRATION_DOMAIN}/device/save`;
const WS_TYPE_DEVICE_OPTIONS = `${INTEGRATION_DOMAIN}/device/options`;
const WS_TYPE_DEVICE_CHECK_WAKE = `${INTEGRATION_DOMAIN}/device/check_wake`;

export const PACKAGE_CAMERA_POSITIONS = ['top-left', 'top-right', 'bottom-left', 'bottom-right'];
export const PACKAGE_CAMERA_DEFAULT_POSITION = 'bottom-right';
const PACKAGE_CAMERA_POSITION_LABELS = {
  'top-left': 'Top left',
  'top-right': 'Top right',
  'bottom-left': 'Bottom left',
  'bottom-right': 'Bottom right',
};
export const DEFAULT_IDLE_TIMEOUT_SECONDS = 120;

// The main camera's resolution: the doorbell's channel for each.
export const VIDEO_QUALITY_CHANNELS = { high: 0, medium: 1, low: 2 };
export const DEFAULT_VIDEO_QUALITY = 'high';
const VIDEO_QUALITY_LABELS = { high: 'High', medium: 'Medium', low: 'Low' };
// The package camera: not shown, or at high resolution (its own channel). Asking for it at the other
// channels sends the main camera instead.
export const PACKAGE_CAMERA_NONE = 'none';
export const PACKAGE_CAMERA_HIGH = 'high';
const PACKAGE_CAMERA_CHANNEL_ID = 3;

/** A device's main camera resolution setting, or the default for a missing or unknown one. */
export function videoQuality(quality) {
  return quality in VIDEO_QUALITY_CHANNELS ? quality : DEFAULT_VIDEO_QUALITY;
}

/** A device's package camera setting: none or high. */
export function packageCameraQuality(settings) {
  const quality = settings.package_camera
    ?? (settings.show_package_camera ? PACKAGE_CAMERA_HIGH : PACKAGE_CAMERA_NONE);
  return quality == PACKAGE_CAMERA_NONE ? PACKAGE_CAMERA_NONE : PACKAGE_CAMERA_HIGH;
}

// A chime: one of UniFi Protect's ringtones (or none), played 1 to 6 times (as UniFi Chimes allow),
// at a volume in percent of the device's media volume.
export const CHIME_REPEAT_MAX = 6;
export const NO_CHIME = { ringtone_id: null, repeat_times: 1, volume: 100 };

const DEVICE_KEY_STORAGE = 'unifi-protect-door-entry-device-key';

const MDI_COG = "M12,15.5A3.5,3.5 0 0,1 8.5,12A3.5,3.5 0 0,1 12,8.5A3.5,3.5 0 0,1 15.5,12A3.5,3.5 0 0,1 12,15.5M19.43,12.97C19.47,12.65 19.5,12.33 19.5,12C19.5,11.67 19.47,11.34 19.43,11L21.54,9.37C21.73,9.22 21.78,8.95 21.66,8.73L19.66,5.27C19.54,5.05 19.27,4.96 19.05,5.05L16.56,6.05C16.04,5.66 15.5,5.32 14.87,5.07L14.5,2.42C14.46,2.18 14.25,2 14,2H10C9.75,2 9.54,2.18 9.5,2.42L9.13,5.07C8.5,5.32 7.96,5.66 7.44,6.05L4.95,5.05C4.73,4.96 4.46,5.05 4.34,5.27L2.34,8.73C2.21,8.95 2.27,9.22 2.46,9.37L4.57,11C4.53,11.34 4.5,11.67 4.5,12C4.5,12.33 4.53,12.65 4.57,12.97L2.46,14.63C2.27,14.78 2.21,15.05 2.34,15.27L4.34,18.73C4.46,18.95 4.73,19.03 4.95,18.95L7.44,17.94C7.96,18.34 8.5,18.68 9.13,18.93L9.5,21.58C9.54,21.82 9.75,22 10,22H14C14.25,22 14.46,21.82 14.5,21.58L14.87,18.93C15.5,18.67 16.04,18.34 16.56,17.94L19.05,18.95C19.27,19.03 19.54,18.95 19.66,18.73L21.66,15.27C21.78,15.05 21.73,14.78 21.54,14.63L19.43,12.97Z";
export { MDI_COG };

/** This browser's device key: made up the first time, then kept in localStorage. */
export function getDeviceKey() {
  try {
    let key = window.localStorage.getItem(DEVICE_KEY_STORAGE);
    if (!key || !/^[A-Za-z0-9_-]{8,64}$/.test(key)) {
      key = (window.crypto && window.crypto.randomUUID)
        ? window.crypto.randomUUID()
        : Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
      window.localStorage.setItem(DEVICE_KEY_STORAGE, key);
    }
    return key;
  }
  catch (e) {
    // localStorage unavailable (private browsing): settings can't be kept for this browser.
    return null;
  }
}

/** Running in the Home Assistant Companion app: 'android', 'ios', or null for a browser. */
export function companionApp() {
  // Newer Android apps provide externalAppV2, older ones externalApp, as Home Assistant's
  // frontend checks; iOS provides webkit message handlers.
  if (window.externalAppV2 || window.externalApp) {
    return 'android';
  }
  if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.getExternalAuth) {
    return 'ios';
  }
  return null;
}

/**
 * This device's settings (null if it has none yet), and the chime to use until it has: as the
 * doorbell's UniFi Chime rings.
 */
export async function loadDeviceSettings(hass, deviceKey, cameraEntityId) {
  const result = await hass.callWS({
    type: WS_TYPE_DEVICE_GET,
    device_key: deviceKey,
    ...(cameraEntityId ? { camera_entity_id: cameraEntityId } : {}),
  });
  return { settings: result.settings, defaultChime: result.default_chime || null };
}

export async function saveDeviceSettings(hass, deviceKey, settings) {
  const result = await hass.callWS({ type: WS_TYPE_DEVICE_SAVE, device_key: deviceKey, settings });
  return result.settings;
}

/**
 * The settings for a device that has none saved yet: the card's YAML options from before
 * per-device settings (show_package_camera, package_camera_position, idle_return_path), and the
 * doorbell's UniFi Chime's ringtone.
 */
export function legacySettings(config, defaultChime) {
  config = config || {};
  return {
    video_quality: DEFAULT_VIDEO_QUALITY,
    package_camera: config.show_package_camera ? PACKAGE_CAMERA_HIGH : PACKAGE_CAMERA_NONE,
    package_camera_position: PACKAGE_CAMERA_POSITIONS.includes(config.package_camera_position)
      ? config.package_camera_position : PACKAGE_CAMERA_DEFAULT_POSITION,
    chime: { ...(defaultChime || NO_CHIME) },
    idle_timeout: DEFAULT_IDLE_TIMEOUT_SECONDS,
    idle_return_path: legacyIdleReturnPath(config.idle_return_path),
    auto_wake: false,
    wake_on_motion: false,
    companion_device_id: null,
  };
}

/**
 * The old 'idle_return_path' option: a path, or a map from browser_mod browser ID to path, with an
 * optional 'default'.
 */
function legacyIdleReturnPath(option) {
  if (!option) {
    return '/';
  }
  if (typeof option == 'string') {
    return option;
  }
  let browserId = null;
  try {
    browserId = window.localStorage.getItem('browser_mod-browser-id');
  }
  catch (e) {
    // localStorage unavailable: fall through to the default.
  }
  return (browserId && option[browserId]) || option.default || '/';
}

// Chimes.

const ringtoneUrls = new Map();

function ringtoneUrl(cameraEntityId, ringtoneId) {
  return `/api/${INTEGRATION_DOMAIN}/ringtone/${cameraEntityId}/${ringtoneId}`;
}

/** Fetch a UniFi Protect ringtone (with the user's credentials) into a blob URL, once. */
async function ringtoneBlobUrl(hass, cameraEntityId, ringtoneId) {
  const key = `${cameraEntityId}/${ringtoneId}`;
  if (!ringtoneUrls.has(key)) {
    const promise = (async () => {
      const response = await hass.fetchWithAuth(ringtoneUrl(cameraEntityId, ringtoneId));
      if (!response.ok) {
        throw new Error(`Couldn't fetch the ringtone (${response.status})`);
      }
      return URL.createObjectURL(await response.blob());
    })();
    ringtoneUrls.set(key, promise);
    promise.catch(() => ringtoneUrls.delete(key));
  }
  return ringtoneUrls.get(key);
}

/** Fetch the chime ahead of a ring, so it plays straight away. */
export function preloadChime(hass, chime, cameraEntityId) {
  if (chime && chime.ringtone_id && cameraEntityId) {
    ringtoneBlobUrl(hass, cameraEntityId, chime.ringtone_id).catch(() => {});
  }
}

let currentAudio = null;

/**
 * Play a chime: its ringtone, repeat_times times, at its volume. Resolves once it starts; rejects if
 * the browser won't play it (e.g. its autoplay policy, before any interaction with the page) or it
 * can't be loaded.
 *
 * The volume is a share of the device's media volume: a web page can't play louder than that, nor
 * change it. (iOS ignores it, and plays at the media volume.)
 */
export async function playChime(hass, chime, cameraEntityId) {
  if (!chime || !chime.ringtone_id) {
    return false;
  }
  const url = await ringtoneBlobUrl(hass, cameraEntityId, chime.ringtone_id);
  stopChime();
  // A standalone Audio object rather than an <audio> element, so it plays while the card is still
  // showing its "connecting" placeholder.
  const audio = new Audio(url);
  audio.volume = Math.max(0, Math.min(100, Number(chime.volume ?? 100))) / 100;
  let plays = Math.max(1, Math.min(CHIME_REPEAT_MAX, Number(chime.repeat_times) || 1));
  audio.addEventListener('ended', () => {
    plays -= 1;
    if (currentAudio !== audio) {
      return;
    }
    if (plays > 0) {
      audio.currentTime = 0;
      audio.play().catch(() => { currentAudio = null; });
    }
    else {
      currentAudio = null;
    }
  });
  currentAudio = audio;
  await audio.play();
  return true;
}

/** Stop the chime, including any repeats still to come. */
export function stopChime() {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio = null;
  }
}

// The settings dialog.

/**
 * The card's settings dialog for this device. Opens itself when added to the page; fires 'closed'
 * when closed, and 'settings-saved' (detail: the settings as saved) on a save.
 */
export class UnifiProtectDoorEntrySettings extends LitElement {

  static get properties() {
    return {
      hass: { attribute: false },
      cameraEntityId: { attribute: false },
      deviceKey: { attribute: false },
      settings: { attribute: false },
      _draft: { state: true },
      _options: { state: true },
      _optionsError: { state: true },
      _saving: { state: true },
      _error: { state: true },
      _checking: { state: true },
      _checks: { state: true },
      _prompt: { state: true },
      _lastTest: { state: true },
    };
  }

  constructor() {
    super();
    this._draft = null;
    this._options = null;
    this._checks = [];
  }

  connectedCallback() {
    super.connectedCallback();
    this._onVisibilityChange = () => {
      // The screen was turned off for the wake test, which can drop the connection and with it the
      // test's progress: the test's result is saved, so show that.
      if (!document.hidden && this._checking) {
        window.setTimeout(() => this._refreshLastTest(), 3000);
      }
    };
    document.addEventListener('visibilitychange', this._onVisibilityChange);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    document.removeEventListener('visibilitychange', this._onVisibilityChange);
    this._stopCheck();
    stopChime();
  }

  willUpdate() {
    if (!this._draft && this.settings) {
      this._draft = {
        ...this.settings,
        video_quality: videoQuality(this.settings.video_quality),
        package_camera: packageCameraQuality(this.settings),
        chime: { ...NO_CHIME, ...(this.settings.chime || {}) },
      };
      delete this._draft.show_package_camera;
      this._lastTest = this.settings.last_wake_test || null;
    }
  }

  firstUpdated() {
    this.shadowRoot.querySelector('dialog').showModal();
    this._loadOptions();
  }

  async _loadOptions() {
    try {
      this._options = await this.hass.callWS({
        type: WS_TYPE_DEVICE_OPTIONS,
        camera_entity_id: this.cameraEntityId,
      });
      const app = companionApp();
      if (app == 'android' && !this._draft.companion_device_id) {
        // Only one Android device: it must be this one.
        const android = this._options.companion_devices.filter(device => device.android);
        if (android.length == 1) {
          this._set({ companion_device_id: android[0].id });
        }
      }
    }
    catch (err) {
      this._optionsError = err.message || String(err);
      this._options = { ringtones: [], chimes: [], companion_devices: [] };
    }
  }

  _set(changes) {
    this._draft = { ...this._draft, ...changes };
  }

  /** Dashboards, as suggestions for the idle return page. */
  _dashboardPaths() {
    const paths = new Set(['/', window.location.pathname]);
    for (const panel of Object.values((this.hass && this.hass.panels) || {})) {
      if (panel.component_name == 'lovelace' && panel.url_path) {
        paths.add(`/${panel.url_path}`);
      }
    }
    return [...paths].sort();
  }

  render() {
    // One <dialog> throughout: it's opened once, in firstUpdated.
    return html`
      <dialog @cancel=${this._onCancel} @close=${this._onClose}>
        ${this._draft ? this._renderContent() : ''}
      </dialog>
    `;
  }

  _renderContent() {
    const draft = this._draft;
    const options = this._options;
    const app = companionApp();
    const canWake = app == 'android';

    return html`
        <h2>Settings for this device</h2>
        <p class="help">These settings apply only to this ${app ? 'device' : 'browser'}.</p>
        ${this._optionsError ? html`<p class="error">Couldn't load the choices: ${this._optionsError}</p>` : ''}

        <section>
          <h3>Video</h3>
          <label class="field">
            Main camera resolution
            <select @change=${ev => this._set({ video_quality: ev.target.value })}>
              ${Object.keys(VIDEO_QUALITY_CHANNELS).map(quality => html`
                <option value=${quality} ?selected=${draft.video_quality == quality}>
                  ${this._qualityLabel(quality, VIDEO_QUALITY_CHANNELS[quality])}
                </option>
              `)}
            </select>
          </label>
          <label class="field">
            Package camera resolution
            <select @change=${ev => this._set({ package_camera: ev.target.value })}>
              <option value=${PACKAGE_CAMERA_NONE} ?selected=${draft.package_camera == PACKAGE_CAMERA_NONE}>None</option>
              <option value=${PACKAGE_CAMERA_HIGH} ?selected=${draft.package_camera == PACKAGE_CAMERA_HIGH}>
                ${this._qualityLabel(PACKAGE_CAMERA_HIGH, PACKAGE_CAMERA_CHANNEL_ID)}
              </option>
            </select>
          </label>
          <p class="help">
            A lower resolution uses less data and suits slower devices. The package camera shows as
            picture-in-picture, on doorbells that have one.
          </p>
          ${draft.package_camera != PACKAGE_CAMERA_NONE ? html`
            <label class="field">
              Package camera position
              <select @change=${ev => this._set({ package_camera_position: ev.target.value })}>
                ${PACKAGE_CAMERA_POSITIONS.map(position => html`
                  <option value=${position} ?selected=${draft.package_camera_position == position}>
                    ${PACKAGE_CAMERA_POSITION_LABELS[position]}
                  </option>
                `)}
              </select>
            </label>
          ` : ''}
        </section>

        <section>
          <h3>Chime</h3>
          ${this._renderChime(draft.chime, options)}
        </section>

        <section>
          <h3>When idle</h3>
          <label class="field">
            Go to another page after (seconds, 0 for never)
            <input type="number" min="0" max="3600" step="1" .value=${String(draft.idle_timeout)}
              @change=${ev => this._set({ idle_timeout: Math.max(0, Math.min(3600, parseInt(ev.target.value, 10) || 0)) })}>
          </label>
          ${draft.idle_timeout > 0 ? html`
            <label class="field">
              Page
              <input type="text" list="dashboard-paths" .value=${draft.idle_return_path || '/'}
                @change=${ev => this._set({ idle_return_path: ev.target.value.trim() })}>
              <datalist id="dashboard-paths">
                ${this._dashboardPaths().map(path => html`<option value=${path}></option>`)}
              </datalist>
            </label>
          ` : ''}
        </section>

        <section>
          <h3>Waking</h3>
          ${canWake ? this._renderWake(draft, options) : html`
            <p class="help">
              Waking the screen and opening this card when the doorbell rings works in the Home Assistant
              Companion app on Android. ${app == 'ios' ? "iOS doesn't let apps wake the screen." : 'Open these settings in the app on the device.'}
            </p>
          `}
        </section>

        ${this._error ? html`<p class="error">${this._error}</p>` : ''}

        <div class="buttons">
          <button type="button" class="secondary" @click=${this._close}>Cancel</button>
          <button type="button" class="primary" ?disabled=${this._saving} @click=${this._saveAndClose}>Save</button>
        </div>
    `;
  }

  /** A resolution's name, with its size if the doorbell's channel is known. */
  _qualityLabel(quality, channelId) {
    const channel = channelId == null ? null
      : ((this._options && this._options.video_channels) || []).find(ch => ch.id == channelId);
    const label = VIDEO_QUALITY_LABELS[quality];
    return channel && channel.width && channel.height
      ? `${label} (${channel.width}×${channel.height})` : label;
  }

  /** The chime: a UniFi Protect ringtone, how many times it plays, and its volume. */
  _renderChime(chime, options) {
    const ringtones = [...((options && options.ringtones) || [])];
    // The ringtone list hasn't loaded yet, or the ringtone was removed from UniFi Protect.
    if (chime.ringtone_id && !ringtones.some(ringtone => ringtone.id == chime.ringtone_id)) {
      ringtones.unshift({ id: chime.ringtone_id, name: options ? `${chime.ringtone_id} (not in UniFi Protect)` : '…' });
    }
    const ringtoneName = id => id ? (ringtones.find(ringtone => ringtone.id == id) || { name: id }).name : 'the default ringtone';
    const chimes = (options && options.chimes) || [];
    const repeats = Array.from({ length: CHIME_REPEAT_MAX }, (_, i) => i + 1);
    return html`
      <label class="field">
        Ringtone
        <select @change=${ev => this._setChime({ ringtone_id: ev.target.value || null })}>
          <option value="" ?selected=${!chime.ringtone_id}>No chime</option>
          ${ringtones.map(ringtone => html`
            <option value=${ringtone.id} ?selected=${chime.ringtone_id == ringtone.id}>${ringtone.name}</option>
          `)}
        </select>
      </label>
      ${chime.ringtone_id ? html`
        <label class="field">
          Repeat
          <select @change=${ev => this._setChime({ repeat_times: parseInt(ev.target.value, 10) })}>
            ${repeats.map(times => html`
              <option value=${times} ?selected=${chime.repeat_times == times}>${times == 1 ? 'Once' : `${times} times`}</option>
            `)}
          </select>
        </label>
        <label class="field">
          Volume: ${chime.volume}%
          <div class="row">
            <input class="grow" type="range" min="0" max="100" step="5" .value=${String(chime.volume)}
              @input=${ev => this._setChime({ volume: parseInt(ev.target.value, 10) })}>
            <button type="button" class="secondary" @click=${this._previewChime}>Play</button>
          </div>
        </label>
        <p class="help">The volume is a share of this device's media volume.</p>
      ` : ''}
      ${chimes.length ? html`
        <p class="help">
          UniFi Protect: ${chimes.map(ring => `${ring.name} plays ${ringtoneName(ring.ringtone_id)} ${ring.repeat_times == 1 ? 'once' : `${ring.repeat_times} times`}`).join('; ')}.
        </p>
      ` : ''}
    `;
  }

  _setChime(changes) {
    stopChime();
    this._set({ chime: { ...this._draft.chime, ...changes } });
  }

  _renderWake(draft, options) {
    const devices = ((options && options.companion_devices) || []).filter(device => device.android);
    const lastTest = this._lastTest;
    return html`
      <label class="field">
        This device is
        <select @change=${ev => this._set({ companion_device_id: ev.target.value || null })}>
          <option value="" ?selected=${!draft.companion_device_id}>Choose…</option>
          ${devices.map(device => html`
            <option value=${device.id} ?selected=${draft.companion_device_id == device.id}>${device.name}</option>
          `)}
        </select>
      </label>
      <label class="check">
        <input type="checkbox" .checked=${draft.auto_wake}
          @change=${ev => this._set({ auto_wake: ev.target.checked })}>
        Wake up and open this card when the doorbell rings
      </label>
      <label class="check">
        <input type="checkbox" .checked=${draft.wake_on_motion}
          @change=${ev => this._set({ wake_on_motion: ev.target.checked })}>
        Also when the doorbell detects motion
      </label>
      <div class="row">
        <button type="button" class="secondary" ?disabled=${this._checking || this._saving}
          @click=${this._checkWake}>Check auto-wake settings</button>
      </div>
      ${this._checks.length || this._prompt ? html`
        <ul class="checks">
          ${this._checks.map(check => html`
            <li class=${check.status}>
              <span class="status">${check.status == 'ok' ? '✓' : check.status == 'warning' ? '!' : '✗'}</span>
              <span>${check.message}</span>
            </li>
          `)}
          ${this._prompt ? html`<li class="prompt"><span class="status">⏻</span><span>${this._prompt}</span></li>` : ''}
        </ul>
      ` : ''}
      ${lastTest && !this._checking ? html`
        <p class="help">
          Last test ${new Date(lastTest.time).toLocaleString()}: ${lastTest.ok ? 'passed' : 'failed'} (${lastTest.summary}).
        </p>
      ` : ''}
    `;
  }

  async _previewChime() {
    this._error = null;
    try {
      await playChime(this.hass, this._draft.chime, this.cameraEntityId);
    }
    catch (err) {
      this._error = `Couldn't play the chime: ${err.message || err}`;
    }
  }

  /** The settings to save: the draft, with this card's dashboard and doorbell. */
  _settingsToSave() {
    const settings = { ...this._draft };
    delete settings.last_wake_test;
    settings.card_path = window.location.pathname;
    settings.camera_entity_id = this.cameraEntityId;
    if (!settings.idle_return_path || !settings.idle_return_path.startsWith('/')) {
      settings.idle_return_path = '/' + (settings.idle_return_path || '');
    }
    return settings;
  }

  async _save() {
    this._saving = true;
    this._error = null;
    try {
      const saved = await saveDeviceSettings(this.hass, this.deviceKey, this._settingsToSave());
      this.dispatchEvent(new CustomEvent('settings-saved', { detail: saved }));
      return saved;
    }
    catch (err) {
      this._error = `Couldn't save: ${err.message || err}`;
      return null;
    }
    finally {
      this._saving = false;
    }
  }

  async _saveAndClose() {
    if (await this._save()) {
      this._close();
    }
  }

  async _checkWake() {
    // The check uses the saved settings, so save first.
    if (!await this._save()) {
      return;
    }
    this._stopCheck();
    this._checks = [];
    this._prompt = null;
    this._checking = true;
    this._checkStarted = Date.now();
    try {
      this._unsubscribeCheck = await this.hass.connection.subscribeMessage(
        message => this._checkMessage(message),
        { type: WS_TYPE_DEVICE_CHECK_WAKE, device_key: this.deviceKey },
      );
    }
    catch (err) {
      this._checking = false;
      this._error = `Couldn't start the check: ${err.message || err}`;
    }
  }

  _checkMessage(message) {
    if (message.check) {
      this._checks = [...this._checks, message];
    }
    else if (message.step == 'turn_off_screen') {
      this._prompt = `Now turn the screen off with the power button. The test wakes it up again (within ${Math.round(message.timeout)} seconds).`;
    }
    else if (message.done) {
      this._prompt = null;
      this._lastTest = { time: message.time, ok: message.ok, summary: message.summary };
      this._checking = false;
      this._stopCheck();
    }
  }

  async _refreshLastTest() {
    if (!this._checking) {
      return;
    }
    try {
      const { settings } = await loadDeviceSettings(this.hass, this.deviceKey);
      const test = settings && settings.last_wake_test;
      if (test && Date.parse(test.time) >= this._checkStarted - 1000) {
        this._checkMessage({ done: true, ...test });
      }
      else {
        // Not finished yet.
        window.setTimeout(() => this._refreshLastTest(), 3000);
      }
    }
    catch (err) {
      window.setTimeout(() => this._refreshLastTest(), 3000);
    }
  }

  _stopCheck() {
    if (this._unsubscribeCheck) {
      const unsubscribe = this._unsubscribeCheck;
      this._unsubscribeCheck = null;
      Promise.resolve(unsubscribe()).catch(() => {});
    }
  }

  _close() {
    const dialog = this.shadowRoot.querySelector('dialog');
    if (dialog && dialog.open) {
      dialog.close();
    }
  }

  _onCancel(ev) {
    // Escape: close as Cancel would.
    ev.preventDefault();
    this._close();
  }

  _onClose() {
    this._stopCheck();
    stopChime();
    this.dispatchEvent(new CustomEvent('closed'));
  }

  static get styles() {
    return css`
      dialog {
        border: none;
        border-radius: var(--ha-card-border-radius, 12px);
        background: var(--card-background-color, var(--ha-card-background, white));
        color: var(--primary-text-color);
        padding: 16px 24px;
        width: min(480px, calc(100vw - 32px));
        max-height: calc(100vh - 32px);
        box-sizing: border-box;
        font-family: var(--paper-font-body1_-_font-family, inherit);
      }
      dialog::backdrop {
        background: rgba(0, 0, 0, 0.5);
      }
      h2 {
        margin: 0 0 4px;
        font-size: 1.3em;
        font-weight: 500;
      }
      h3 {
        margin: 0 0 8px;
        font-size: 1em;
        font-weight: 500;
      }
      section {
        border-top: 1px solid var(--divider-color, #ddd);
        padding: 12px 0;
      }
      .help {
        color: var(--secondary-text-color);
        font-size: 0.9em;
        margin: 0 0 8px;
      }
      .error {
        color: var(--error-color, #db4437);
      }
      label.check {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 6px 0;
      }
      label.check input {
        width: 20px;
        height: 20px;
      }
      label.field {
        display: flex;
        flex-direction: column;
        gap: 4px;
        margin: 8px 0;
        font-size: 0.9em;
        color: var(--secondary-text-color);
      }
      select, input[type=number], input[type=text] {
        font: inherit;
        font-size: 1rem;
        color: var(--primary-text-color);
        background: var(--input-fill-color, var(--secondary-background-color, #f5f5f5));
        border: 1px solid var(--divider-color, #ccc);
        border-radius: 4px;
        padding: 8px;
        min-height: 40px;
        box-sizing: border-box;
      }
      .row {
        display: flex;
        gap: 8px;
        align-items: center;
        margin: 8px 0;
      }
      .grow {
        flex: 1;
        min-width: 0;
      }
      button {
        font: inherit;
        min-height: 40px;
        padding: 0 16px;
        border-radius: 20px;
        border: 1px solid var(--primary-color, #03a9f4);
        cursor: pointer;
      }
      button.primary {
        background: var(--primary-color, #03a9f4);
        color: var(--text-primary-color, white);
      }
      button.secondary {
        background: transparent;
        color: var(--primary-color, #03a9f4);
      }
      button[disabled] {
        opacity: 0.5;
        cursor: default;
      }
      .buttons {
        display: flex;
        justify-content: flex-end;
        gap: 8px;
        padding-top: 12px;
        border-top: 1px solid var(--divider-color, #ddd);
      }
      ul.checks {
        list-style: none;
        padding: 0;
        margin: 8px 0;
      }
      ul.checks li {
        display: flex;
        gap: 8px;
        margin: 6px 0;
        font-size: 0.9em;
      }
      ul.checks .status {
        flex: none;
        width: 1.2em;
        text-align: center;
        font-weight: bold;
      }
      li.ok .status { color: var(--success-color, #43a047); }
      li.warning .status { color: var(--warning-color, #ffa600); }
      li.error .status { color: var(--error-color, #db4437); }
      li.prompt { font-weight: 500; }
    `;
  }
}

customElements.define("unifi-protect-door-entry-settings", UnifiProtectDoorEntrySettings);
