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

const BUILTIN_CHIMES = {
  ding_dong: 'Ding dong',
  westminster: 'Westminster',
  triple: 'Triple ding',
};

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

export async function loadDeviceSettings(hass, deviceKey) {
  const result = await hass.callWS({ type: WS_TYPE_DEVICE_GET, device_key: deviceKey });
  return result.settings;
}

export async function saveDeviceSettings(hass, deviceKey, settings) {
  const result = await hass.callWS({ type: WS_TYPE_DEVICE_SAVE, device_key: deviceKey, settings });
  return result.settings;
}

/**
 * The settings from the card's YAML options, used on devices that have no settings saved yet: the
 * options the card had before per-device settings (show_package_camera, package_camera_position,
 * doorbell_sound_url, idle_return_path).
 */
export function legacySettings(config) {
  config = config || {};
  return {
    show_package_camera: !!config.show_package_camera,
    package_camera_position: PACKAGE_CAMERA_POSITIONS.includes(config.package_camera_position)
      ? config.package_camera_position : PACKAGE_CAMERA_DEFAULT_POSITION,
    chime: config.doorbell_sound_url
      ? { type: 'file', id: config.doorbell_sound_url, name: '' }
      : { type: 'none', id: '', name: '' },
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

let audioContext = null;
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
  if (chime && chime.type == 'ringtone' && chime.id && cameraEntityId) {
    ringtoneBlobUrl(hass, cameraEntityId, chime.id).catch(() => {});
  }
}

let currentAudio = null;

/**
 * Play a chime. Resolves once it starts; rejects if the browser won't play it (e.g. its autoplay
 * policy, before any interaction with the page) or it can't be loaded.
 */
export async function playChime(hass, chime, cameraEntityId) {
  if (!chime || chime.type == 'none' || !chime.type) {
    return false;
  }
  if (chime.type == 'builtin') {
    await playBuiltinChime(chime.id);
    return true;
  }

  let url;
  if (chime.type == 'ringtone') {
    url = await ringtoneBlobUrl(hass, cameraEntityId, chime.id);
  }
  else {
    url = chime.id;
  }
  if (currentAudio) {
    currentAudio.pause();
  }
  // A standalone Audio object rather than an <audio> element, so it plays while the card is still
  // showing its "connecting" placeholder.
  currentAudio = new Audio(url);
  await currentAudio.play();
  return true;
}

export function stopChime() {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio = null;
  }
}

async function playBuiltinChime(id) {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) {
    throw new Error('Web Audio is not supported');
  }
  if (!audioContext) {
    audioContext = new AudioContextClass();
  }
  if (audioContext.state != 'running') {
    await audioContext.resume();
  }
  if (audioContext.state != 'running') {
    const error = new Error('The browser blocked the chime until the page is touched');
    error.name = 'NotAllowedError';
    throw error;
  }

  const t = audioContext.currentTime + 0.05;
  const E5 = 659.25, D5 = 587.33, C5 = 523.25, G4 = 392.0, C6 = 1046.5;
  let notes;
  if (id == 'westminster') {
    notes = [[E5, 0], [C5, 0.5], [D5, 1.0], [G4, 1.5], [G4, 2.4], [D5, 2.9], [E5, 3.4], [C5, 3.9, 2.5]];
  }
  else if (id == 'triple') {
    notes = [[C6, 0, 0.8], [C6, 0.28, 0.8], [C6, 0.56, 1.2]];
  }
  else {
    notes = [[E5, 0], [C5, 0.65, 2.2]];
  }
  for (const [frequency, at, duration] of notes) {
    bell(audioContext, t + at, frequency, duration || 1.6);
  }
}

/** A bell-like note: a decaying fundamental with a couple of inharmonic overtones. */
function bell(ctx, start, frequency, duration) {
  for (const [ratio, level, decay] of [[1, 0.35, 1], [2.76, 0.08, 0.5], [5.4, 0.03, 0.3]]) {
    const oscillator = ctx.createOscillator();
    oscillator.type = 'sine';
    oscillator.frequency.value = frequency * ratio;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(level, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration * decay);
    oscillator.connect(gain).connect(ctx.destination);
    oscillator.start(start);
    oscillator.stop(start + duration);
  }
}

// The settings dialog.

function chimeValue(chime) {
  if (!chime || !chime.type || chime.type == 'none') {
    return 'none';
  }
  return `${chime.type}:${chime.id}`;
}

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
        chime: { ...(this.settings.chime || { type: 'none', id: '', name: '' }) },
      };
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
      this._options = { ringtones: [], sound_files: [], companion_devices: [] };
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
          <h3>Package camera</h3>
          <label class="check">
            <input type="checkbox" .checked=${draft.show_package_camera}
              @change=${ev => this._set({ show_package_camera: ev.target.checked })}>
            Show the package camera
          </label>
          ${draft.show_package_camera ? html`
            <label class="field">
              Position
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
          <div class="row">
            <select class="grow" @change=${this._chimeChanged}>
              ${this._chimeOptions(draft.chime, options)}
            </select>
            <button type="button" class="secondary" ?disabled=${draft.chime.type == 'none'}
              @click=${this._previewChime}>Play</button>
          </div>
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

  _chimeOptions(chime, options) {
    const value = chimeValue(chime);
    const ringtones = (options && options.ringtones) || [];
    const files = [...((options && options.sound_files) || [])];
    // Keep a file chosen before (e.g. with ?v=2 for cache busting) even if it's not in the list.
    if (chime.type == 'file' && chime.id && !files.includes(chime.id)) {
      files.unshift(chime.id);
    }
    // The ringtone list hasn't loaded yet, or the ringtone was removed.
    if (chime.type == 'ringtone' && !ringtones.some(ringtone => ringtone.id == chime.id)) {
      ringtones.unshift({ id: chime.id, name: chime.name || chime.id });
    }
    return html`
      <option value="none" ?selected=${value == 'none'}>No chime</option>
      <optgroup label="Built in">
        ${Object.entries(BUILTIN_CHIMES).map(([id, name]) => html`
          <option value=${`builtin:${id}`} ?selected=${value == `builtin:${id}`}>${name}</option>
        `)}
      </optgroup>
      ${ringtones.length ? html`
        <optgroup label="Doorbell ringtones">
          ${ringtones.map(ringtone => html`
            <option value=${`ringtone:${ringtone.id}`} ?selected=${value == `ringtone:${ringtone.id}`}>${ringtone.name}</option>
          `)}
        </optgroup>
      ` : ''}
      ${files.length ? html`
        <optgroup label="Sound files (config/www)">
          ${files.map(file => html`
            <option value=${`file:${file}`} ?selected=${value == `file:${file}`}>${file.replace(/^\/local\//, '')}</option>
          `)}
        </optgroup>
      ` : ''}
    `;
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

  _chimeChanged(ev) {
    const value = ev.target.value;
    if (value == 'none') {
      this._set({ chime: { type: 'none', id: '', name: '' } });
      return;
    }
    const separator = value.indexOf(':');
    const type = value.slice(0, separator);
    const id = value.slice(separator + 1);
    const label = ev.target.selectedOptions[0] && ev.target.selectedOptions[0].textContent.trim();
    this._set({ chime: { type, id, name: label || '' } });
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
      const settings = await loadDeviceSettings(this.hass, this.deviceKey);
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
