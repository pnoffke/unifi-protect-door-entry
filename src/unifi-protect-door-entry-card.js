/**
 * WebRTC Establishment
 *
 * Phase 1: Initial bootstrapping over WebSocket
 *
 * - open RTCPeerConnection
 *
 * - open 'placeholder' RTCDataChannel
 *
 * - negotiationneeded event is fired:
 *    - create dummy offer (audio=false, video=false)
 *    - setLocalDescription
 *    - send offer over WebSocket
 *
 * - 'answer' received on WebSocket
 *    - setRemoteDescription
 *
 * - icegatheringstate -> complete
 *    - send 'icecomplete' event over WebSocket
 *
 * - 'placeholder' data channel fires 'open' event:
 *    - proceed to Phase 2
 *
 *
 * Phase 2: Complete connection handshake over data channels
 *
 * - open 'signaling', 'api:1' and 'api:2' data channels
 *
 * - send 'livestream' requests for lenses 0 & 2 to get MSIDs for the lenses
 *
 * - open event fires for api1
 *     - send livestream request for lens0 over api1
 *
 * - open event fires for api2
 *     - send livestream request for lens1 over api2
 *
 * - 'offer' received on api1 DataChannel
 *     - set remoteDescription
 *          - track events are fired
 *     - create answer
 *     - send answer over signaling DataChannel
 *
 * - signalingstate -> stable
 *
 */

// Bundled into the served card by Rollup (see rollup.config.mjs), so the card has no runtime
// dependency on a CDN.
import { LitElement, html, css } from "lit";
import pako from "pako";

// Data channel logging in the browser console: set true when debugging the handshake.
const DEBUG_DATACHANNELS = false;
const TRACE_DATACHANNELS = false;
const IDLE_TIMEOUT = 120000;
const DOORBELL_CHIME_WINDOW_MS = 30000;
const INTEGRATION_DOMAIN = "unifi_protect_door_entry";
const WS_TYPE_WEBRTC_BOOTSTRAP = `${INTEGRATION_DOMAIN}/webrtc/bootstrap`;
const PACKAGE_CAMERA_POSITIONS = ['top-left', 'top-right', 'bottom-left', 'bottom-right'];
const PACKAGE_CAMERA_DEFAULT_POSITION = 'bottom-right';

class UnifiProtectDoorEntryCard extends LitElement {

  configStateholder = new ConfigStateholder();
  serverStateholder = new ServerStateholder();
  webrtcStateholder = new WebrtcStateholder();
  uiStateholder = new UiStateholder();

  static get properties() {
    return {
      hass: {},
      _config: {},
      upCamera: {},
      livestreamStarted: {},
    };
  }

  setConfig(config) {
    this._config = config;
    this.configStateholder.state = CONFIG_STATE.NOT_LOADED;
  }

  connectedCallback() {
    super.connectedCallback();
    this.uiStateholder.lastInteractionUtc = Date.now();

    this.startIdleTimer();

    this._onViewportResize = () => this.fitVideoToViewport();
    window.addEventListener('resize', this._onViewportResize);

    // Stop the camera stream while the page is hidden (screen off, app in the background), and
    // reconnect when it's shown again.
    this._onVisibilityChange = () => {
      if (document.hidden) {
        this.teardownWebrtc('page hidden');
      }
      else {
        this.requestUpdate();
      }
    };
    document.addEventListener('visibilitychange', this._onVisibilityChange);

    // Back on the page before a pending teardown ran (e.g. the dashboard re-laid out its cards).
    if (this._teardownTimeout) {
      window.clearTimeout(this._teardownTimeout);
      this._teardownTimeout = null;
    }
    if (this.hasUpdated) {
      this.requestUpdate();
    }
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    window.clearTimeout(this.uiStateholder.lastInteractionTimeout);
    window.removeEventListener('resize', this._onViewportResize);
    document.removeEventListener('visibilitychange', this._onVisibilityChange);

    // Removed from the page (navigated to another view or dashboard): stop the camera stream.
    // Deferred briefly, because dashboards sometimes detach and immediately re-attach cards.
    this._teardownTimeout = window.setTimeout(() => {
      this._teardownTimeout = null;
      this.teardownWebrtc('card removed from page');
    }, 2000);
  }

  /**
   * Close the WebRTC connection and release the camera stream and microphone. The next render
   * (when the card is shown again) starts a fresh connection.
   */
  teardownWebrtc(reason) {
    const ws = this.webrtcStateholder;
    if (ws.state == WEBRTC_STATE.DISCONNECTED && !ws.peerConnection) {
      return;
    }
    console.log("unifi-protect-door-entry-card.teardownWebrtc - closing WebRTC connection.  Reason: " + reason);

    // Hang up and stop talking.
    if (this.uiStateholder.hookHangupTimeout) {
      window.clearTimeout(this.uiStateholder.hookHangupTimeout);
      this.uiStateholder.hookHangupTimeout = null;
    }
    this.uiStateholder.hookState = HOOK_STATE.ON;
    ws.localAudioSeq++;
    ws.localAudioEnabled = false;
    this.releaseLocalAudio();

    // Remove the HA event listeners.
    for (const subscription of ws.eventSubscriptions) {
      subscription.then(unsubscribe => unsubscribe()).catch(() => {});
    }

    // Stop the remote stream and close the connection.
    const remoteVideoElem = this.shadowRoot && this.shadowRoot.getElementById('remote-video');
    if (remoteVideoElem) {
      remoteVideoElem.srcObject = null;
    }
    const packageVideoElem = this.shadowRoot && this.shadowRoot.getElementById('package-video');
    if (packageVideoElem) {
      packageVideoElem.srcObject = null;
    }
    if (ws.remoteStream) {
      ws.remoteStream.getTracks().forEach(track => track.stop());
    }
    if (ws.peerConnection) {
      try {
        ws.peerConnection.close();
      }
      catch (e) {
        // Already closed.
      }
    }

    // Start again from scratch next time.
    this.webrtcStateholder = new WebrtcStateholder();
  }

  /**
   * Limit the video's height so the whole card, including the buttons below the video, fits in the
   * visible part of the screen. The video's width then follows from the camera's aspect ratio (see the
   * .livestream-video CSS). Without this, a 4:3 video at full card width overflows landscape tablets.
   */
  fitVideoToViewport() {
    const media = this.shadowRoot && this.shadowRoot.querySelector('.livestream-video, .livestream-placeholder');
    const card = this.shadowRoot && this.shadowRoot.querySelector('ha-card');
    if (!media || !card) {
      return;
    }

    const mediaRect = media.getBoundingClientRect();
    const cardRect = card.getBoundingClientRect();
    const belowMedia = cardRect.bottom - mediaRect.bottom;   // buttons, labels and padding
    const viewportHeight = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    const bottomGap = 8;

    const maxHeight = Math.max(120, Math.floor(viewportHeight - mediaRect.top - belowMedia - bottomGap));
    if (maxHeight != this._videoMaxHeight) {
      this._videoMaxHeight = maxHeight;
      this.style.setProperty('--video-max-height', maxHeight + 'px');
    }
  }

  startIdleTimer() {

    this.uiStateholder.lastInteractionTimeout = window.setTimeout(() => {
      let utc = Date.now();
      const callActive = this.uiStateholder.hookState == HOOK_STATE.OFF || this.webrtcStateholder.localAudioEnabled;
      if (!callActive && utc - this.uiStateholder.lastInteractionUtc >= IDLE_TIMEOUT) {
        // A full page load (rather than in-app navigation) also tears down the WebRTC connection.
        document.location.href = this.getIdleReturnPath();
      }
      else {
        this.startIdleTimer();
      }
    }, 5000);

  }

  /**
   * Where to go after IDLE_TIMEOUT without interaction. The 'idle_return_path' config option is either:
   * - a path, used on every device: idle_return_path: /ground-floor
   * - a map from browser_mod browser ID to path, with an optional 'default':
   *     idle_return_path:
   *       Panel 0: /ground-floor
   *       Panel 1: /1st-floor
   *       default: /
   */
  getIdleReturnPath() {
    const option = this._config && this._config.idle_return_path;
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

  render() {

    if (!this.hass || !this._config) {
      return html``;
    }
    const hass = this.hass;

    // Ensure we are configured correctly.
    if (!this.configStateholder.isLoaded()) {
      this.loadConfig();
      if (this.configStateholder.isError()) {
        return this.renderConfigError();
      }
    }

    // Chime for a recent ring straight away, without waiting for the video to connect.
    this.applyDoorbellStateChanges();

    // Don't connect while the page is hidden or the card isn't on the page (see teardownWebrtc).
    if (document.hidden || !this.isConnected) {
      return this.renderWebrtcState();
    }

    // Ensure we are connected via WebRTC.
    if (!this.webrtcStateholder.isReady()) {
      this.doWebtrcHandshake();
      if (!this.webrtcStateholder.isReady()) {
        return this.renderWebrtcState();
      }
    }

    // Check for any state changes.
    this.applyStateChanges();
    this.requestPackageCameraStream();

    // Render the main UI ...

    const cameraName = this.getTitle();

    // Determined the display attributes for the Hook button.
    let hookButtonClass = '', hookButtonIcon = '', hookButtonText = '';
    if (this.uiStateholder.hookState == HOOK_STATE.OFF) {
      hookButtonClass = 'hook-off';
      hookButtonIcon = 'mdi:phone-in-talk';
      hookButtonText = 'hang up';
    }
    else {
      hookButtonClass = 'idle';
      hookButtonIcon = 'mdi:phone';
      hookButtonText = 'pick up';
    }

    // Determined the display attributes for the door release button.
    let doorReleaseButtonClass, doorReleaseButtonIcon, doorReleaseButtonText;
    if (this.uiStateholder.doorReleaseState == DOORRELEASE_STATE.LOCKED) {
      doorReleaseButtonClass = 'unlock';
      doorReleaseButtonIcon = 'mdi:lock-open';
      doorReleaseButtonText = 'open door';
    }
    else {
      doorReleaseButtonClass = 'lock';
      doorReleaseButtonIcon = 'mdi:lock-open';
      doorReleaseButtonText = 'cancel';
    }

    let localAudioButtonIcon, localAudioButtonClass, localAudioButtonText;
    if (this.webrtcStateholder.localAudioEnabled) {
      localAudioButtonIcon = "mdi:microphone";
      localAudioButtonClass = "speaking";
      localAudioButtonText = "speaking";
    }
    else {
      localAudioButtonIcon = "mdi:microphone";
      localAudioButtonClass = "";
      localAudioButtonText = "hold to speak";
    }

    let remoteAudioButtonIcon, remoteAudioButtonText;
    if (this.webrtcStateholder.remoteAudioEnabled) {
      remoteAudioButtonIcon = "mdi:volume-high";
      remoteAudioButtonText = "mute";
    }
    else {
      remoteAudioButtonIcon = "mdi:volume-off";
      remoteAudioButtonText = "listen";
    }

    // Render.
    return html`
      <ha-card>
          <div class="card-content">
            <h1>${cameraName}</h1>
            <div class="content-container">

              <div class="livestream-container" style="width: 100%">
                <div class="video-frame" style="${this.webrtcStateholder.cameraAspectRatio ? `--camera-aspect: ${this.webrtcStateholder.cameraAspectRatio};` : ''}">
                  <video id="remote-video" class="livestream-video" autoplay playsinline .muted=${this.uiStateholder.hookState != HOOK_STATE.OFF}></video>
                  ${this.isPackageCameraEnabled() ? html`
                    <video id="package-video" class="package-video ${this.getPackageCameraPosition()}" ?hidden=${!this.getPackageCameraStream()} autoplay playsinline .muted=${true}></video>
                  ` : ''}
                </div>
              </div>

              <div class="livestream-controls">
                <div id="hook-button" class="livestream-control large hook ${hookButtonClass}" @click="${(ev) => this.toggleHookState()}">
                  <div class="control-icon">
                    <ha-icon icon="${hookButtonIcon}" class="info-icon"></ha-icon>
                  </div>
                  <span class="control-label">${hookButtonText}</span>
                </div>
                <div class="livestream-control large local-audio ${localAudioButtonClass}"
                  @pointerdown="${(ev) => this.startTalking(ev)}"
                  @pointerup="${(ev) => this.stopTalking()}"
                  @pointercancel="${(ev) => this.stopTalking()}"
                  @pointerleave="${(ev) => this.stopTalking()}"
                  @contextmenu="${(ev) => ev.preventDefault()}">
                  <div class="control-icon">
                    <ha-icon icon="${localAudioButtonIcon}" class="info-icon"></ha-icon>
                  </div>
                  <span class="control-label">${localAudioButtonText}</span>
                </div>
                <div class="livestream-control large door-release ${doorReleaseButtonClass}" @click="${(ev) => this.toggleDoorReleaseState()}">
                  <div class="control-icon">
                    <ha-icon icon="${doorReleaseButtonIcon}" class="info-icon"></ha-icon>
                  </div>
                  <span class="control-label">${doorReleaseButtonText}</span>
                </div>
              </div>
            </div>
          </div>
          ${this.talkbackError ? html`<div class="talkback-error-details">Talkback error: ${this.talkbackError.message}</div>` : ''}
          ${this.livestreamError ? html`<div class="livestream-error-details">Live Stream error: ${this.livestreamError.message}</div>` : ''}
          <!--
          <div class="livestream-level">
            <ha-icon icon="mdi:volume-medium"></ha-icon>
            <progress id="remote-audio-level" value="0" max="100"></progress>
          </div>
          <div class="livestream-level">
            <ha-icon icon="mdi:microphone-outline"></ha-icon>
            <progress id="local-audio-level" value="0" max="100"></progress>
          </div>
          -->
        </ha-card>
    `;
  }

  updated(changedProperties) {

    const remoteVideoElem = this.shadowRoot.getElementById('remote-video');
    if (remoteVideoElem && this.webrtcStateholder.remoteStream && remoteVideoElem.srcObject != this.webrtcStateholder.remoteStream) {
      remoteVideoElem.srcObject = this.webrtcStateholder.remoteStream;
    }

    const packageVideoElem = this.shadowRoot.getElementById('package-video');
    if (packageVideoElem) {
      const packageStream = this.getPackageCameraStream();
      if (packageVideoElem.srcObject != packageStream) {
        packageVideoElem.srcObject = packageStream;
      }
    }

    this.fitVideoToViewport();
  }

  isPackageCameraEnabled() {
    return !!(this._config && this._config.show_package_camera);
  }

  getPackageCameraPosition() {
    const position = this._config && this._config.package_camera_position;
    return PACKAGE_CAMERA_POSITIONS.includes(position) ? position : PACKAGE_CAMERA_DEFAULT_POSITION;
  }

  /**
   * Ask the camera for its package camera (channel 0, lens 2) over the api:2 data channel. This is sent
   * once the main stream is up, so the two renegotiations don't overlap. The camera replies with an
   * msid, then renegotiates to add the track (see the ontrack handler). Cameras without a package
   * camera just never send a track, and the overlay stays hidden.
   */
  requestPackageCameraStream() {
    const ws = this.webrtcStateholder;
    if (!this.isPackageCameraEnabled() || ws.livestream02Stateholder || !ws.isReady()
      || !ws.api2DcStateholder || !ws.api2DcStateholder.openEndUtc) {
      return;
    }
    ws.livestream02Stateholder = this.sendLivestreamRequest(ws.api2DcStateholder, 0, 2);
  }

  /** The package camera's video as its own MediaStream, once both its msid and its track have arrived. */
  getPackageCameraStream() {
    const ws = this.webrtcStateholder;
    if (ws.packageStream) {
      return ws.packageStream;
    }
    const msid = ws.livestream02Stateholder && ws.livestream02Stateholder.msid;
    if (!msid) {
      return null;
    }

    let videoTrack = null;
    for (const [streamId, stream] of ws.receivedStreams) {
      if (streamId.indexOf(msid) >= 0 && stream.getVideoTracks().length) {
        videoTrack = stream.getVideoTracks()[0];
        break;
      }
    }
    if (!videoTrack && ws.peerConnection) {
      for (const transceiver of ws.peerConnection.getTransceivers()) {
        const track = transceiver.receiver && transceiver.receiver.track;
        if (track && track.kind == 'video' && track.id.indexOf(msid) >= 0) {
          videoTrack = track;
          break;
        }
      }
    }
    if (!videoTrack) {
      return null;
    }

    ws.packageStream = new MediaStream([videoTrack]);
    return ws.packageStream;
  }

  playDoorbell() {

    // The chime is optional: the 'doorbell_sound_url' config option, e.g. /local/doorbell.mp3.
    // Add ?v=2 etc. to the URL when the file changes, so tablets don't keep a cached copy.
    const soundUrl = this._config && this._config.doorbell_sound_url;
    if (!soundUrl) {
      return;
    }

    // A standalone Audio object rather than an <audio> element, so it can play while the card is
    // still showing its "connecting" placeholder.
    if (!this.doorbellAudio || this.doorbellAudioUrl != soundUrl) {
      this.doorbellAudio = new Audio(soundUrl);
      this.doorbellAudioUrl = soundUrl;
    }
    this.doorbellAudio.currentTime = 0;
    this.doorbellAudio.play()
      .then(() => {
        this.logToHomeAssistant('info', 'Doorbell chime playing');
      })
      .catch(error => {
        // NotAllowedError: the browser's autoplay policy blocked audio before any user interaction.
        // NotSupportedError / network errors: the sound file couldn't be loaded.
        console.warn("unifi-protect-door-entry-card.playDoorbell - unable to play doorbell chime: ", error);
        this.logToHomeAssistant('warning', `Doorbell chime failed: ${error.name}: ${error.message}`);
      });

  }

  /**
   * Write a message to the Home Assistant log (Settings > System > Logs), tagged with this device's
   * browser_mod ID, so behaviour on the wall tablets can be seen without remote debugging.
   */
  logToHomeAssistant(level, message) {
    let browserId = null;
    try {
      browserId = window.localStorage.getItem('browser_mod-browser-id');
    }
    catch (e) {
      // localStorage unavailable.
    }
    if (!this.hass) {
      return;
    }
    this.hass.callService('system_log', 'write', {
      logger: 'unifi_protect_door_entry_card',
      level: level,
      message: `[${browserId ?? 'unknown device'}] ${message}`,
    }).catch(() => {
      // Logging is best effort.
    });
  }

  applyStateChanges() {

    //this.applyMotionStateChanges();
    this.applyDoorReleaseStateChanges();

    // NOTE: Doorbell state is checked earlier in render(), before the WebRTC connection is ready.

    //this.applyLivestreamStateChanges();

  }

  applyDoorbellStateChanges() {

    if (!this.configStateholder.doorbellEventEntity) {
      if (!this.doorbellEntityMissingLogged) {
        this.doorbellEntityMissingLogged = true;
        this.logToHomeAssistant('warning', "No doorbell event entity found on the camera's device; the chime is disabled");
      }
      return;
    }

    let hassState = this.hass.states[this.configStateholder.doorbellEventEntity.entity_id];

    // An event entity's state is the timestamp of its last event, or 'unknown' / 'unavailable'
    // before the first event or while the integration is down. Only a valid timestamp is a ring.
    if (!hassState || hassState.state == 'unavailable' || hassState.state == 'unknown') {
      return;
    }

    let doorbellEventFired = Date.parse(hassState.state);
    if (isNaN(doorbellEventFired) || doorbellEventFired == this.configStateholder.doorbellEventLastFired) {
      return;
    }
    const isFirstCheck = this.configStateholder.doorbellEventLastFired === undefined;
    this.configStateholder.doorbellEventLastFired = doorbellEventFired;

    // Only chime for a recent ring. The window has to cover a tablet waking and loading the whole
    // dashboard after the ring automation opens this card.
    const ageMs = Date.now() - doorbellEventFired;
    if (ageMs > DOORBELL_CHIME_WINDOW_MS) {
      // On a fresh page load, an old ring is normal; only one from the last couple of minutes is worth
      // reporting (it suggests the page took too long to load after the ring).
      if (!isFirstCheck || ageMs < 120000) {
        this.logToHomeAssistant('warning', `Ring not chimed: ${Math.round(ageMs / 1000)}s old (limit ${DOORBELL_CHIME_WINDOW_MS / 1000}s)`);
      }
      return;
    }
    this.logToHomeAssistant('info', `Ring detected ${Math.round(ageMs / 100) / 10}s after it happened; playing chime`);

    window.setTimeout(()=> {
      this.playDoorbell();
    }, 10);

  }

  applyDoorReleaseStateChanges() {

    if (!this.configStateholder.doorReleaseEntity) {
      return;
    }

    let hassState = this.hass.states[this.configStateholder.doorReleaseEntity.entity_id];
    if (hassState.last_changed == this.configStateholder.doorReleaseEntityLastChanged) {
      return;
    }
    this.configStateholder.doorReleaseEntityLastChanged = hassState.last_changed;

    let now = Date.now();
    if (hassState.state == 'off') {
      console.log("unifi-protect-door-entry-card.applyDoorReleaseStateChanges - changing to LOCKED."
        + "  Utc: " + now
        + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(now)
      );
      this.uiStateholder.doorReleaseState = DOORRELEASE_STATE.LOCKED;
    }
    else {
      console.log("unifi-protect-door-entry-card.applyDoorReleaseStateChanges - changing to UNLOCKED."
        + "  Utc: " + now
        + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(now)
      );
      this.uiStateholder.doorReleaseState = DOORRELEASE_STATE.UNLOCKED;
    }
  }

  loadConfig() {

    // Load the camera config.
    const cameraEntityId = this._config.camera_entity_id;
    this.configStateholder.cameraEntity = this.hass.entities[cameraEntityId];
    if (!this.configStateholder.cameraEntity) {
      this.configStateholder.errorFeedback = "Camera not found in Home Assistant";
      this.configStateholder.state = CONFIG_STATE.ERROR;
      return;
    }
    const cameraDeviceId = this.configStateholder.cameraEntity.device_id;
    this.configStateholder.cameraDevice = this.hass.devices[cameraDeviceId];

    this.configStateholder.previewWhenMotionDetected = this._config.preview_when_motion_detected == true;

    // Find the motion detection entity.
    for (let entityId in this.hass.entities) {
      let entity = this.hass.entities[entityId];
      if (entity.device_id != cameraDeviceId) {
        continue;
      }

      if (entityId.indexOf('binary_sensor.') == 0
        && entityId.indexOf('_motion') > 0) {
          this.configStateholder.motionEntity = entity;
      }

      if (entityId.indexOf('event.') == 0
        && entityId.indexOf('_doorbell') > 0) {
          this.configStateholder.doorbellEventEntity = entity;
      }
    }

    // Load the doorbell config.
    // const doorbellEntityId = this._config.doorbell_entity_id;
    // this.configStateholder.doorbellEntity = this.hass.entities[doorbellEntityId];
    // if (!this.configStateholder.doorbellEntity) {
    //   this.configStateholder.errorFeedback = "Doorbell not found in Home Assistant";
    //   this.configStateholder.state = CONFIG_STATE.ERROR;
    //   return;
    // }

    // Load the door release config.
    const doorReleaseEntityId = this._config.door_release_entity_id;
    this.configStateholder.doorReleaseEntity = this.hass.entities[doorReleaseEntityId];
    if (!this.configStateholder.doorReleaseEntity) {
      this.configStateholder.errorFeedback = "Door release not found in Home Assistant";
      this.configStateholder.state = CONFIG_STATE.ERROR;
      return;
    }

    // Done.
    this.configStateholder.state = CONFIG_STATE.LOADED;
  }

  /**
   * The card heading: the 'title' config option if set, otherwise the camera's name.
   */
  getTitle() {
    const configured = this._config && this._config.title;
    if (typeof configured === 'string' && configured.trim()) {
      return configured;
    }
    const device = this.configStateholder.cameraDevice;
    return device ? (device.name_by_user ?? device.name) : "Unifi Protect Door Entry";
  }

  renderConfigError() {
    return html`
        <ha-card>
          <h1>${this.getTitle()}</h1>
          <div class="serverstate-error-message">Camera configuration error</div>
          <div class="serverstate-error-feedback">${this.configStateholder.errorFeedback}</div>
        </ha-card>
      `;
  }

  doWebtrcHandshake() {

    if (this.webrtcStateholder.state == WEBRTC_STATE.DISCONNECTED) {
      // We haven't started connecting yet:
      // - start the bootstrapping phase
      let now = Date.now();
      console.log("unifi-protect-door-entry-card.openAndRenderWebrtcConnection - starting 'bootstrapping' phase."
        + "  Utc: " + now
        + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(now)
      );
      this.startWebrtcBootstrapping();
    }

    if (this.webrtcStateholder.state == WEBRTC_STATE.BOOTSTRAPPING) {
      // We're busy bootstrapping ...

      // Send the webrtc_start_bootstrapping request once the negotiationneeded event is fired.
      if (!this.webrtcStateholder.bootstrapRequestUtc && this.webrtcStateholder.negotiationneededEventUtc) {
        this.continueWebrtcBootstrapping()
      }

      // Proceed to the 'connecting' phase once the 'spdcomplete' message is received from the UFP server:
      else if (this.webrtcStateholder.sdpCompleteReceivedUtc) {
        // The bootstrapping phase is complete:
        // - proceed to the connecting phase
        let now = Date.now();
        console.log("unifi-protect-door-entry-card.openAndRenderWebrtcConnection - proceeding to 'connecting' phase."
          + "  Utc: " + now
          + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(now)
        );
        this.webrtcStateholder.state = WEBRTC_STATE.CONNECTING;
        this.endWebrtcBootstrapping();
      }

    }

    if (this.webrtcStateholder.state == WEBRTC_STATE.CONNECTING) {

      // We're busy connecting ...

      // Open the signaling and api data channels if we haven't already done so.
      if (!this.webrtcStateholder.signalingDcStateholder) {
        this.openDataChannels();
      }

      // Send 'livestream' requests once the data channels have opened.
      if (this.webrtcStateholder.api1DcStateholder.openEndUtc && !this.webrtcStateholder.livestream00Stateholder) {
        this.webrtcStateholder.livestream00Stateholder = this.sendLivestreamRequest(this.webrtcStateholder.api1DcStateholder, 0, 0);
      }
      // if (this.webrtcStateholder.api2DcStateholder.openEndUtc && !this.webrtcStateholder.livestream02Stateholder) {
      //   this.webrtcStateholder.livestream02Stateholder = this.sendLivestreamRequest(this.webrtcStateholder.api2DcStateholder, 0, 2);
      // }
      // if (this.webrtcStateholder.api1DcStateholder.openEndUtc && !this.webrtcStateholder.livestream20Stateholder) {
      //   this.webrtcStateholder.livestream20Stateholder = this.sendLivestreamRequest(this.webrtcStateholder.api1DcStateholder, 2, 0);
      // }

      // Send a 'talkback' request once we have the MSID for channel 2, lens 0.
      // if (this.webrtcStateholder.livestream20Stateholder && this.webrtcStateholder.livestream20Stateholder.msid && !this.webrtcStateholder.talkbackStateholder) {
      //   this.webrtcStateholder.talkbackStateholder = this.sendTalkbackRequest();
      // }

    }

    // The handshake process ends once a response to the talkback request has been received.
    if (this.webrtcStateholder.livestream00Stateholder && this.webrtcStateholder.livestream00Stateholder.msid) {
      this.webrtcStateholder.state = WEBRTC_STATE.READY;
    }
  }

  renderWebrtcState() {

    const title = this.getTitle();


    let message, feedback = "";
    if (this.webrtcStateholder.state == WEBRTC_STATE.DISCONNECTED) {
      message = "Connecting to Unifi Protect integration ...";
    }
    else if (this.webrtcStateholder.state == WEBRTC_STATE.BOOTSTRAPPING) {
      message = "Connecting to Unifi Protect integration ...";
    }
    else {
      message = "Connecting to camera ...";
    }

    return html`
      <ha-card>
        <div class="card-content">
          <h1>${title}</h1>
          <div class="content-container">
            <div class="livestream-container" style="width: 100%">
              <ha-icon class="livestream-placeholder" icon="mdi:camera-off-outline"></ha-icon>
            </div>
            <div class="serverstate-error-message">${message}</div>
            <div class="serverstate-error-feedback">${feedback}</div>
          </div>
        </div>
      </ha-card>
    `;

  }

  getRetryMessage() {
    if (this.serverStateholder.reconnectUtc <= 0) {
      return "";
    }
    let secondsRemaining = Math.trunc((this.serverStateholder.reconnectUtc - Date.now()) / 1000);
    return secondsRemaining <= 1 ? "Retrying now ..." : "Retrying in " + secondsRemaining + " seconds";

  }

  async startWebrtcBootstrapping() {

    this.webrtcStateholder.state = WEBRTC_STATE.BOOTSTRAPPING;
    this.webrtcStateholder.bootstrappingStartUtc = Date.now();

    // Generate a unique client id.
    const clientId = this.generateUniqueId();
    this.webrtcStateholder.clientId = clientId;

    // Create a RTC Peer Connection.
    const configuration = {
      iceServers: [
        {
          credential: "",
          urls: ["stun:global.stun.twilio.com:3478", "stun:stun.l.google.com:19302"],
          username: ""
        },
      ],
      iceCandidatePoolSize: 10,
    };
    const peerConnection = new RTCPeerConnection(configuration, { "optional": [{ "DtlsSrtpKeyAgreement": true }] });
    this.webrtcStateholder.peerConnection = peerConnection;
    this.webrtcStateholder.remoteStream = new MediaStream();

    // Re-evaluate the WebRTC connection status as various states change.
    peerConnection.addEventListener("negotiationneeded", (evt) => {
      this.webrtcStateholder.negotiationneededEventUtc = Date.now();
      console.log("unifi-protect-door-entry-card.startWebrtcBootstrapping - negotiationneeded fired."
        + "  Utc: " + this.webrtcStateholder.negotiationneededEventUtc
        + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(this.webrtcStateholder.negotiationneededEventUtc)
      );
      this.requestUpdate();
    });
    peerConnection.addEventListener("connectionstatechange", (evt) => {
      let utc = Date.now();
      console.log("unifi-protect-door-entry-card.startWebrtcBootstrapping - connectionstatechange fired."
        + "  connectionState: " + this.webrtcStateholder.peerConnection.connectionState
        + ", utc: " + utc
        + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(utc)
      );
      this.requestUpdate();
    });
    peerConnection.addEventListener("iceconnectionstatechange", (evt) => {
      let utc = Date.now();
      console.log("unifi-protect-door-entry-card.startWebrtcBootstrapping - iceconnectionstatechange fired."
        + "  iceConnectionState: " + this.webrtcStateholder.peerConnection.iceConnectionState
        + ", utc: " + utc
        + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(utc)
      );
      this.requestUpdate();
    });

    // Open a 'placeholder' data channel:
    // - this will cause a 'negotiationneeded' event to fire on the peer connection.
    this.webrtcStateholder.placeholderOpenStartUtc = Date.now();
    console.log("unifi-protect-door-entry-card.startWebrtcBootstrapping - opening placeholderDC."
      + "  Utc: " + this.webrtcStateholder.placeholderOpenStartUtc
    );
    this.webrtcStateholder.placeholderDcStateholder = this.openDataChannel("placeholder", "placeholder");
  }

  async continueWebrtcBootstrapping() {

    const peerConnection = this.webrtcStateholder.peerConnection;
    const peerConnectionId = this.webrtcStateholder.currentPeerConnectionId;

    // Create a SDP offer:
    // - this is purely to enable data channel communication, so excludes video and audio
    // - audio & video are requested over the signaling data channel once it is connected.
    const offerOptions = {
      iceRestart: true,
      offerToReceiveAudio: 0,
      offerToReceiveVideo: 0,
    };
    const stateholder = this.webrtcStateholder;
    const sdpOffer = await peerConnection.createOffer(offerOptions);
    await peerConnection.setLocalDescription(sdpOffer);

    // Torn down while waiting (see teardownWebrtc): don't touch the new connection's state.
    if (stateholder !== this.webrtcStateholder) {
      return;
    }

    // Store the video and audio streams as they become available.
    peerConnection.ontrack = (event) => {

      if (peerConnectionId != this.webrtcStateholder.currentPeerConnectionId) {
        return;
      }

      let track = event.track;
      let kind = track.kind;

      let now = Date.now();
      console.log('unifi-protect-door-entry-card.continueWebrtcBootstrapping - ontrack fired'
        + "  Utc: " + now
        + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(now)
        + ", kind: " + kind
        + ", track: ", track
      );

      for (let str of event.streams) {
        this.webrtcStateholder.receivedStreams.set(str.id, str);
      }

      let stream = null;
      for (let str of event.streams) {
        if (str.id.indexOf(this.webrtcStateholder.livestream00Stateholder.msid) >= 0) {
          stream = str;
          break;
        }
      }
      if (!stream) {
        // Not the main lens: possibly the package camera (see getPackageCameraStream).
        this.requestUpdate();
        return;
      }

      if (kind == 'audio') {
        this.webrtcStateholder.remoteAudioStream = stream;
        event.transceiver.direction = "sendrecv";
      }
      else {
        this.webrtcStateholder.remoteVideoStream = stream;
        event.transceiver.direction = "recvonly";
      }
      this.webrtcStateholder.remoteStream.addTrack(track);

      track.addEventListener('ended', evt => {
        let now = Date.now();
        console.log("unifi-protect-door-entry-card.startWebrtcBootstrapping - track ended."
          + "  Utc: " + now
          + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(now)
          + ", kind: " + kind
          + ", track: ", track
          + ", evt: ", evt
        );
      });
      track.addEventListener('mute', evt => {
        let now = Date.now();
        console.log("unifi-protect-door-entry-card.startWebrtcBootstrapping - track muted."
          + "  Utc: " + now
          + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(now)
          + ", kind: " + kind
          + ", track: ", track
          + ", evt: ", evt
        );
      });
      track.addEventListener('unmute', evt => {
        let now = Date.now();
        console.log("unifi-protect-door-entry-card.startWebrtcBootstrapping - track unmuted."
          + "  Utc: " + now
          + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(now)
          + ", kind: " + kind
          + ", track: ", track
          + ", evt: ", evt
        );
      });

      // this.checkWebrtcConnectedState();
    };


    // Start the handshake through the UniFi Protect Door Entry integration:
    // - it forwards the SDP offer to the UniFi Protect console
    // - and streams back the camera details ('started'), then the console's answer, ICE
    //   candidates and 'sdpcomplete'.
    // Unsubscribing (endWebrtcBootstrapping, or teardownWebrtc) ends the handshake. The promise is
    // kept in eventSubscriptions so teardownWebrtc() can unsubscribe if we never get that far.
    this.webrtcStateholder.bootstrapRequestUtc = Date.now();
    console.log("unifi-protect-door-entry-card.continueWebrtcBootstrapping - starting the WebRTC handshake."
      + "  Utc: " + this.webrtcStateholder.placeholderOpenStartUtc
      + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(this.webrtcStateholder.bootstrapRequestUtc)
    );
    const subscription = this.hass.connection.subscribeMessage(
      (message) => this.processBootstrapMessage(message),
      {
        type: WS_TYPE_WEBRTC_BOOTSTRAP,
        entity_id: this._config.camera_entity_id,
        client_id: this.webrtcStateholder.clientId,
        offer: sdpOffer.sdp,
      },
    );
    this.webrtcStateholder.bootstrapSubscription = subscription;
    this.webrtcStateholder.eventSubscriptions.push(subscription);
    subscription.catch(error => {
      // E.g. the integration isn't set up, the camera isn't a UniFi Protect camera, or the console
      // couldn't be reached. error.code and error.message come from the integration.
      console.warn("UnifiProtectDoorEntryCard.continueWebrtcBootstrapping - handshake failed: ", error);
      this.logToHomeAssistant('warning', `WebRTC handshake failed: ${error.code}: ${error.message}`);
    });
  }

  processBootstrapMessage(message) {
    switch (message.event) {
      case "started":
        this.processStartBootstrapResponse(message);
        break;
      case "answer":
        this.processRemoteAnswer(message.client_id, message.answer);
        break;
      case "icecandidate":
        this.processRemoteIceCandidate(message.client_id, message.seq, message.mid, message.mline_index, message.candidate);
        break;
      case "sdpcomplete":
        this.processRemoteSdpComplete(message.client_id, message);
        break;
      case "error":
        console.warn("UnifiProtectDoorEntryCard.processBootstrapMessage - handshake error: ", message);
        this.logToHomeAssistant('warning', `WebRTC handshake error: ${message.code}: ${message.message}`);
        break;
      default:
        console.log("UnifiProtectDoorEntryCard.processBootstrapMessage - ignoring message: ", message);
    }
  }

  async endWebrtcBootstrapping() {
    // Unsubscribing tells the console ICE gathering is complete and closes the signalling
    // websocket. The data channels and media carry on.
    const ws = this.webrtcStateholder;
    const subscription = ws.bootstrapSubscription;
    if (!subscription) {
      return;
    }
    ws.bootstrapSubscription = null;
    ws.eventSubscriptions = ws.eventSubscriptions.filter(s => s !== subscription);
    subscription
      .then(unsubscribe => unsubscribe())
      .catch(error => {
        console.log("UnifiProtectDoorEntryCard.endWebrtcBootstrapping - error: ", error);
      });
  }

  processStartBootstrapResponse(response) {

    this.webrtcStateholder.bootstrapResponseUtc = Date.now();
    console.log("unifi-protect-door-entry-card.processStartBootstrapResponse - webrtc_start_bootstrapping response received."
      + "  Utc: " + this.webrtcStateholder.placeholderOpenStartUtc
      + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(this.webrtcStateholder.bootstrapResponseUtc)
      + ", startBootstrapResponse: ", response
    );

    // Store the UFP camera id.
    this.serverStateholder.ufpCameraId = response.camera_id;

    // Calculate the 1st lens' aspect ratio:
    // - this is used to size the video container.
    let channel0 = response.channels[0];
    this.webrtcStateholder.cameraAspectRatio = channel0.width / channel0.height;
  }

  processRemoteAnswer(clientId, answer) {
    if (clientId != this.webrtcStateholder.clientId) {
      return;
    }

    const now = Date.now();
    if (this.webrtcStateholder.lastRemoteAnswer == answer) {
      console.log("UnifiProtectDoorEntryCard.processRemoteAnswer - ignoring duplicate answer."
        + "  Utc: " + now
        + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(now)
        + ", answer: ", answer);
        return;
    }
    this.webrtcStateholder.lastRemoteAnswer = answer;

    // Set the remote description.
    let sessionDescription = new RTCSessionDescription({ sdp: answer, type: "answer" })
    console.log("UnifiProtectDoorEntryCard.processRemoteAnswer - setting remote description."
      + "  Utc: " + now
      + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(now)
      + ", sessionDescription: ", sessionDescription);
    this.webrtcStateholder.peerConnection.setRemoteDescription(sessionDescription);
  }

  processRemoteIceCandidate(clientId, seq, sdpMid, sdpMLineIndex, candidate) {
    if (clientId != this.webrtcStateholder.clientId) {
      return;
    }

    // Add the ICE candidate.
    const iceCandidate = {
      candidate,
      sdpMid,
      sdpMLineIndex
    };
    const now = Date.now();
    console.log("UnifiProtectDoorEntryCard.processWebrtcIceCandidate - adding ICE candidate."
      + "  Utc: " + now
      + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(now)
      + ", icecandidate: " , iceCandidate);
    this.webrtcStateholder.peerConnection.addIceCandidate(new RTCIceCandidate(iceCandidate));
  }

  processRemoteSdpComplete(clientId, data) {
    if (clientId != this.webrtcStateholder.clientId) {
      return;
    }

    this.webrtcStateholder.sdpCompleteReceivedUtc = Date.now();
    console.log("unifi-protect-door-entry-card.sdpCompleteReceivedUtc - sdpcomplete received."
      + "  Utc: " + this.webrtcStateholder.sdpCompleteReceivedUtc
      + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(this.webrtcStateholder.sdpCompleteReceivedUtc)
      + ", data: ", data
    );

    this.requestUpdate();
  }

  checkWebrtcConnectedState() {

    if (this.webrtcStateholder.state == WEBRTC_STATE.CONNECTING) {

      if (this.webrtcStateholder.peerConnection.signalingState == 'stable' && this.webrtcStateholder.remoteVideoStream != null) {
        this.webrtcStateholder.state = WEBRTC_STATE.READY;

        // If we have been waiting for the streams to become available before showing the livestream, then
        // go ahead and show it.
        if (this.webrtcStateholder.pendingWithVideo != null) {
          this.setLivestream(this.webrtcStateholder.pendingWithVideo, this.webrtcStateholder.pendingWithAudio, this.webrtcStateholder.pendingTriggeredBy);
        }
        this.requestUpdate();
      }
    }

  }

  openDataChannels() {
    this.webrtcStateholder.signalingDcStateholder = this.openDataChannel("ws:/api/ws/webrtc/signaling", "signaling", this.processSignalingMessage);
    this.webrtcStateholder.api1DcStateholder = this.openDataChannel("api:1", "api1", this.processApi1Message);
    this.webrtcStateholder.api2DcStateholder = this.openDataChannel("api:2", "api2", this.processApi2Message);
  }

  openDataChannel(label, dcName, messageProcessingFunction) {

    const currentPeerConnectionId = this.webrtcStateholder.currentPeerConnectionId;
    const dcStateholder = new WebrtcDataChannelStateholder(label, dcName);

    dcStateholder.openStartUtc = Date.now();
    if (DEBUG_DATACHANNELS) {
      console.log("unifi-protect-door-entry-card.openDataChannel - opening data channel."
        + "  Utc: " + dcStateholder.openStartUtc
        + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(dcStateholder.openStartUtc)
        + ", label: " + label
        + ", dcName: " + dcName
      );
    }

    const dataChannel = this.webrtcStateholder.peerConnection.createDataChannel(label);
    dcStateholder.dataChannel = dataChannel;

    dataChannel.onopen = (e) => {
      if (currentPeerConnectionId != this.webrtcStateholder.currentPeerConnectionId) {
        return;
      }
      dcStateholder.openEndUtc = Date.now();
      if (DEBUG_DATACHANNELS) {
        console.log("unifi-protect-door-entry-card.openDataChannel - open event fired."
          + "  Utc: " + dcStateholder.openEndUtc
          + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(dcStateholder.openEndUtc)
          + ", dcName: " + dcName
        );
      }

      this.requestUpdate();
    }

    dataChannel.onclose = (e) => {
      if (currentPeerConnectionId != this.webrtcStateholder.currentPeerConnectionId) {
        return;
      }
      dcStateholder.closeUtc = Date.now();
      if (DEBUG_DATACHANNELS) {
        console.log("unifi-protect-door-entry-card.openDataChannel - close event fired."
          + "  Utc: " + dcStateholder.closeUtc
          + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(dcStateholder.closeUtc)
          + ", dcName: " + dcName
        );
      }
    }

    dataChannel.onerror = (e) => {
      if (currentPeerConnectionId != this.webrtcStateholder.currentPeerConnectionId) {
        return;
      }
      dcStateholder.lastError = e;
      dcStateholder.lastErrorUtc = Date.now();
      console.warn("unifi-protect-door-entry-card.openDataChannel - error event fired."
        + "  Utc: " + dcStateholder.lastErrorUtc
        + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(dcStateholder.lastErrorUtc)
        + ", dcName: " + dcName
        + ", error: ", e
      );
    }

    dataChannel.onmessage = (evt) => {
      if (currentPeerConnectionId != this.webrtcStateholder.currentPeerConnectionId) {
        return;
      }
      dcStateholder.lastMessageUtc = Date.now();
      if (TRACE_DATACHANNELS) {
        console.log("unifi-protect-door-entry-card.openDataChannel - message event fired."
          + "  Utc: " + dcStateholder.lastMessageUtc
          + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(dcStateholder.lastMessageUtc)
          + ", dcName: " + dcName
          + ", event: ", evt
        );
      }
      if (messageProcessingFunction instanceof Function) {
        messageProcessingFunction.call(this, evt.data);
      }
    }

    return dcStateholder;

  }

  sendLivestreamRequest(dataChannelStateholder, channel, lens, callback) {

    const requestId = this.generateUniqueId();
    const livestreamStateholder = new LivestreamStateholder(channel, lens, requestId, callback);

    const cameraId = this.serverStateholder.ufpCameraId;
    const sessionId = this.serverStateholder.sessionId;
    const path = `/proxy/protect/api/tcp/livestream?camera=${cameraId}&channel=${channel}&lens=${lens}&requestId=${requestId}&sessionId=${sessionId}&source=ucore&type=fmp4`;
    const body = {
        "id": requestId,
        "type": "httpRequest",
        "path": path,
        "method": "GET",
        "headers": {
            "content-length": 0
        }
    };

    livestreamStateholder.requestSentUtc = Date.now();
    if (TRACE_DATACHANNELS) {
      console.log("unifi-protect-door-entry-card.sendLivestreamRequest - Sending livestream request.  "
        + "  Utc: " + livestreamStateholder.requestSentUtc
        + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(livestreamStateholder.requestSentUtc)
        + ", channel: " + channel
        + ", lens: " + lens
        + ", path: " + path
        + ", body: ", body);
    }

    this.sendBinme(dataChannelStateholder.dataChannel, body, BINME_BODY, BINME_JSON, true);
    this.sendBinme(dataChannelStateholder.dataChannel, new ArrayBuffer(0), BINME_BODY, BINME_BINARY, true);

    return livestreamStateholder;
  }

  sendTalkbackRequest(callback) {

    const requestId = this.generateUniqueId();
    const talkbackStateholder = new TalkbackStateholder(2, 0, requestId, callback);
    // talkbackStateholder.requestSentUtc = Date.now();
    // talkbackStateholder.msid = 'xxxx';
    // return talkbackStateholder;
    
    const cameraId = this.serverStateholder.ufpCameraId;
    const talkbackRequestPath = `/proxy/protect/api/tcp/talkback?source=ucore&camera=${cameraId}&msId=${this.webrtcStateholder.livestream20Stateholder.msid}`;
    const talkbackRequestBody = {
      "id": requestId,
      "type": "httpRequest",
      "path": talkbackRequestPath,
      "method": "GET",
      "headers": {
        "content-length": 0
      }
    };
    
    talkbackStateholder.requestSentUtc = Date.now();
    if (TRACE_DATACHANNELS) {
      console.log("unifi-protect-door-entry-card.sendTalkbackRequest - Sending talkback request."
        + "  Utc: " + talkbackStateholder.requestSentUtc
        + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(talkbackStateholder.requestSentUtc)
        + ", talkbackRequestBody: ", talkbackRequestBody);
    }

    this.sendBinme(this.webrtcStateholder.api1DcStateholder.dataChannel, talkbackRequestBody, BINME_BODY, BINME_JSON, true);
    this.sendBinme(this.webrtcStateholder.api1DcStateholder.dataChannel, new ArrayBuffer(0), BINME_BODY, BINME_BINARY, true);

    return talkbackStateholder;
  }

  sendRemoveTrackRequest(msid) {

    this.webrtcStateholder.removeSentUtc = Date.now();
    let body = {
      type: "remove",
      msid: msid
    }

    console.log("unifi-protect-door-entry-card.muteAudio - sending remove request"
      + "  Utc: " + this.webrtcStateholder.unmuteSentUtc
      + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(this.webrtcStateholder.removeSentUtc)
      + ", msid: ", msid
      + ", body: ", body
    );

    this.sendBinme(this.webrtcStateholder.signalingDcStateholder.dataChannel, {type: "message"}, BINME_HEADER, BINME_JSON, true);
    this.sendBinme(this.webrtcStateholder.signalingDcStateholder.dataChannel, JSON.stringify(body), BINME_BODY, BINME_TEXT, true);
  }

  processSignalingMessage(arrayBuffer) {
    this.processDataChannelMessage(this.webrtcStateholder.signalingDcStateholder, null, arrayBuffer);
  }

  processApi1Message(arrayBuffer) {
    this.processDataChannelMessage(this.webrtcStateholder.api1DcStateholder, this.webrtcStateholder.livestream00Stateholder, arrayBuffer);
  }

  processApi2Message(arrayBuffer) {
    this.processDataChannelMessage(this.webrtcStateholder.api2DcStateholder, this.webrtcStateholder.livestream02Stateholder, arrayBuffer);
  }

  processDataChannelMessage(dcStateholder, livestreamStateHolder, arrayBuffer) {
    const uint8Buff = new Uint8Array(arrayBuffer);
    const dataView = new DataView(arrayBuffer);

    let offset = 0;
    let lastHeaderId;

    const now = Date.now();
    while (offset < uint8Buff.length) {
      const type = dataView.getUint8(offset++);
      const format = dataView.getUint8(offset++);
      const isCompressedByte = !!dataView.getUint8(offset++);
      const reserved = dataView.getUint8(offset++);
      const len = dataView.getUint32(offset);
      offset += 4;

      const payload = uint8Buff.slice(offset, offset+len);
      offset += len;

      const inflated = isCompressedByte ? pako.inflate(payload) : payload;

      let decoded = new TextDecoder('utf-8').decode(inflated);
      if (format == BINME_JSON) {
        decoded = JSON.parse(decoded);
      }

      if (type == BINME_HEADER) {
        if (TRACE_DATACHANNELS) {
          console.log("unifi-protect-door-entry-card.processDataChannelMessage - received header."
            + "  Utc: " + now
            + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(now)
            + ", dataChannel: " + dcStateholder.name
            , ", data: ", decoded
          );
        }
        lastHeaderId = decoded.id;
      }
      else if (type == BINME_BODY) {
        if (TRACE_DATACHANNELS) {
          console.log("unifi-protect-door-entry-card.processDataChannelMessage - received body."
            + "  Utc: " + now
            + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(now)
            + ", dataChannel: " + dcStateholder.name
            , ", data: ", decoded
          );
        }
        if (typeof decoded == 'string') {
          decoded = JSON.parse(decoded);
        }

        if (decoded.msid) {
          let msidStateholder;
          if (this.webrtcStateholder.livestream00Stateholder && this.webrtcStateholder.livestream00Stateholder.requestId == lastHeaderId) {
            msidStateholder = this.webrtcStateholder.livestream00Stateholder;
          }
          else if (this.webrtcStateholder.livestream02Stateholder && this.webrtcStateholder.livestream02Stateholder.requestId == lastHeaderId) {
            msidStateholder = this.webrtcStateholder.livestream02Stateholder;
          }
          else if (this.webrtcStateholder.livestream20Stateholder && this.webrtcStateholder.livestream20Stateholder.requestId == lastHeaderId) {
            msidStateholder = this.webrtcStateholder.livestream20Stateholder;
          }
          else if (this.webrtcStateholder.talkbackStateholder && this.webrtcStateholder.talkbackStateholder.requestId == lastHeaderId) {
            msidStateholder = this.webrtcStateholder.talkbackStateholder;
          }
          else {
            console.warn("unifi-protect-door-entry-card.processDataChannelMessage - msid response received with unknown request id."
              + "  Utc: " + now
              + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(now)
              + ", dataChannel: " + dcStateholder.name
              , ", data: ", decoded
            );
            return;
          }
          this.processRemoteMsid(dcStateholder, msidStateholder, lastHeaderId, decoded.msid)
        }

        if (decoded.type == 'offer') {
          this.processRemoteOffer(dcStateholder, livestreamStateHolder, lastHeaderId, decoded.offer);
        }
      }
    }

  }

  processRemoteMsid(dcStateholder, msidStateholder, headerId, msid) {

    msidStateholder.responseReceivedUtc = Date.now();
    msidStateholder.msid = msid;

    console.log("unifi-protect-door-entry-card.processRemoteMsid - got msid."
      + "  Utc: " + msidStateholder.responseReceivedUtc
      + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(msidStateholder.responseReceivedUtc)
      + ", dataChannel: " + dcStateholder.name
      + ", stateholder: " + msidStateholder.name
      + ", msid: " + msid
    );

    if (msidStateholder.callback) {
      msidStateholder.callback.call(this, msid);
    }

    this.requestUpdate();

  }

  processRemoteOffer(dcStateholder, livestreamStateHolder, headerId, offer) {

    this.webrtcStateholder.remoteOfferReceivedUtc = Date.now();
    console.log("unifi-protect-door-entry-card.processRemoteOffer - got offer."
      + "  Utc: " + this.webrtcStateholder.remoteOfferReceivedUtc
      + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(this.webrtcStateholder.remoteOfferReceivedUtc)
      + ", dataChannel: " + dcStateholder.name
      + ", offer: ", offer
    );

    this.webrtcStateholder.setRemoteDescriptionStartUtc = Date.now();
    this.webrtcStateholder.peerConnection.setRemoteDescription(new RTCSessionDescription({ sdp: offer, type: "offer" }))
        .then(() => {
          this.webrtcStateholder.setRemoteDescriptionEndUtc = Date.now();

          // Tweak the audio tracks.
          this.configureTranceivers(null, 'audio', 'sendrecv');

          // Respond with an answer.
          this.webrtcStateholder.createAnswerStartUtc = Date.now();
          this.webrtcStateholder.peerConnection.createAnswer()
            .then((answer) => {
              this.webrtcStateholder.createAnswerEndUtc = Date.now();
              console.log("unifi-protect-door-entry-card.processRemoteOffer - sending answer."
                + "  Utc: " + this.webrtcStateholder.createAnswerEndUtc
                + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(this.webrtcStateholder.createAnswerEndUtc)
                + ", dataChannel: " + dcStateholder.name
                + ", answer: ", answer
              );

              this.webrtcStateholder.setLocalDescriptionUtc = Date.now();
              this.webrtcStateholder.peerConnection.setLocalDescription(answer);

              this.sendBinme(this.webrtcStateholder.signalingDcStateholder.dataChannel, {type: "message"}, BINME_HEADER, BINME_JSON, true);
              this.sendBinme(this.webrtcStateholder.signalingDcStateholder.dataChannel, JSON.stringify(answer), BINME_BODY, BINME_TEXT, true);
              //this.sendBinme(signalingDc, new ArrayBuffer(0), BINME_BODY, BINME_BINARY, true);

            })
            .catch((e) => {
              const now = Date.now();
              console.log("unifi-protect-door-entry-card.processRemoteOffer - error creating SDP answer to remote offer"
                + "  Utc: " + now
                + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(now)
                + ", error: ", e
              );
            });

        });

  }

  toggleHookState() {

    this.uiStateholder.lastInteractionUtc = Date.now();

    if (this.webrtcStateholder.state != WEBRTC_STATE.READY) {
      return;
    }

    // Clear any auto-hangup timer.
    if (this.uiStateholder.hookHangupTimeout) {
      window.clearTimeout(this.uiStateholder.hookHangupTimeout);
      this.uiStateholder.hookHangupTimeout = null;
    }

    // Toggle the state.
    if (this.uiStateholder.hookState == HOOK_STATE.OFF) {
      this.uiStateholder.hookState = HOOK_STATE.ON;
      this.webrtcStateholder.remoteAudioUserMuted = true;
      this.webrtcStateholder.remoteAudioEchoMuted = true;
      this.configureRemoteVideoAndAudio(false, false);
    }
    else {
      this.uiStateholder.hookState = HOOK_STATE.OFF;
      this.webrtcStateholder.remoteAudioUserMuted = false;
      this.webrtcStateholder.remoteAudioEchoMuted = false;
      this.configureRemoteVideoAndAudio(true, true);
    }

    // Start a auto-hangup timer if appropriate.
    if (this.uiStateholder.hookState == HOOK_STATE.OFF && this.configStateholder.hookAutoHangupTimeout) {
      this.uiStateholder.hookHangupTimeout = window.setTimeout(() => {
        this.uiStateholder.hookHangupTimeout = null;
        if (this.uiStateholder.hookState != HOOK_STATE.ON) {
          this.toggleHookState();
        }
      }, this.configStateholder.hookAutoHangupTimeout);
    }

    this.requestUpdate();
  }

  startTalking(ev) {

    this.uiStateholder.lastInteractionUtc = Date.now();

    // Primary button / touch / pen only.
    if (ev.button != 0) {
      return;
    }
    ev.preventDefault();

    this.configureLocalAudio(true);
    this.requestUpdate();
  }

  stopTalking() {

    this.uiStateholder.lastInteractionUtc = Date.now();

    if (!this.webrtcStateholder.localAudioEnabled) {
      return;
    }

    this.configureLocalAudio(false);
    this.requestUpdate();
  }

  toggleRemoteAudio() {
    this.webrtcStateholder.remoteAudioUserMuted = !this.webrtcStateholder.remoteAudioUserMuted;
    this.configureRemoteVideoAndAudio(this.webrtcStateholder.remoteVideoEnabled, !this.webrtcStateholder.remoteAudioUserMuted, this.webrtcStateholder.localAudioEnabled);
    this.requestUpdate();
  }

  toggleDoorReleaseState() {

    this.uiStateholder.lastInteractionUtc = Date.now();

    this.setDoorRelease(this.uiStateholder.doorReleaseState == DOORRELEASE_STATE.LOCKED ? true : false);

    // NOTE: There is no need to call requestUpdate() because of the resulting HASS state change.
  }

  async setDoorRelease(locked) {
    // Clear any existing auto-reset timer. 
    if (this.uiStateholder.doorReleaseResetTimeout) {
      window.clearTimeout(this.uiStateholder.doorReleaseResetTimeout);
      this.uiStateholder.doorReleaseResetTimeout = null;
    }

    // If a door is set up for this doorbell in the integration, it releases the door: with the
    // door's release time, its checks that the release turned off, and its notifications.
    if (this.configStateholder.doorManagedByIntegration !== false) {
      try {
        await this.hass.callService(
          INTEGRATION_DOMAIN,
          locked ? "release_door" : "end_door_release",
          { camera_entity_id: this._config.camera_entity_id },
          undefined,
          false,
        );
        this.configStateholder.doorManagedByIntegration = true;
        return;
      } catch (error) {
        if (error?.translation_key !== "door_not_configured") {
          this.logToHomeAssistant('warning', `Door release failed: ${error?.message ?? error}`);
          return;
        }
        // No door set up for this doorbell: switch the door release directly, as below.
        this.configStateholder.doorManagedByIntegration = false;
      }
    }

    // Ask HA to set the entity state.
    this.hass.callService("homeassistant", locked ? "turn_on" : "turn_off", {
      entity_id: this.configStateholder.doorReleaseEntity.entity_id,
    });

    // Set-up an auto-reset timer if required.
    if (locked && this.configStateholder.doorReleaseAutoResetTimeout) {
      this.uiStateholder.doorReleaseResetTimeout = window.setTimeout(() => {
        this.uiStateholder.doorReleaseResetTimeout = null;
        if (this.uiStateholder.doorReleaseState != DOORRELEASE_STATE.LOCKED) {
          this.toggleDoorReleaseState();
        }
      }, this.configStateholder.doorReleaseAutoResetTimeout);
    }

  }

  async configureRemoteVideoAndAudio(withRemoteVideo, withRemoteAudio) {

    // Store the values and exit if the WebRTC connection isn't ready.
    if (this.webrtcStateholder.state != WEBRTC_STATE.READY) {
      this.webrtcStateholder.pendingWithRemoteVideo = withRemoteVideo;
      this.webrtcStateholder.pendingWithRemoteAudio = withRemoteAudio;
      return;
    }

    // Clear any pending values.
    this.webrtcStateholder.pendingWithRemoteVideo = null;
    this.webrtcStateholder.pendingWithRemoteAudio = null;
    this.webrtcStateholder.pendingWithLocalAudio = null;
    this.webrtcStateholder.pendingTriggeredBy = null;

    // Configure the remote video.
    const remoteVideoElem = this.shadowRoot.getElementById('remote-video');
    if (remoteVideoElem.srcObject != this.webrtcStateholder.remoteStream) {
      remoteVideoElem.srcObject = this.webrtcStateholder.remoteStream;
    }
    if (this.webrtcStateholder.remoteVideoEnabled != withRemoteVideo) {
      this.configureTracks(this.webrtcStateholder.remoteStream, this.webrtcStateholder.livestream00Stateholder.msid, 'video', true);
      this.webrtcStateholder.remoteVideoEnabled = withRemoteVideo;
    }

    // Configure the remote audio.
    // const remoteAudioElem = this.shadowRoot.getElementById('remote-audio');
    // if (remoteAudioElem.srcObject != this.webrtcStateholder.remoteAudioStream) {
    //   remoteAudioElem.srcObject = this.webrtcStateholder.remoteAudioStream;
    // }
    const remoteAudioEnabled = !this.webrtcStateholder.remoteAudioUserMuted && !this.webrtcStateholder.remoteAudioEchoMuted;
    if (remoteAudioEnabled != this.webrtcStateholder.remoteAudioEnabled) {
      this.muteRemoteAudio(!remoteAudioEnabled);
      this.configureTracks(this.webrtcStateholder.remoteStream, this.webrtcStateholder.livestream00Stateholder.msid, 'audio', withRemoteAudio);
      this.webrtcStateholder.remoteAudioEnabled = remoteAudioEnabled;
    }
    this.connectRemoteAudioLevelMeter();

  }

  async configureLocalAudio(withLocalAudio) {

    // Configure the local (talkback) audio.
    //
    // Every press and every release starts a new "talk session" (localAudioSeq). The press path
    // awaits the microphone and then waits for two data-channel responses, so the button can be
    // released (or released and pressed again) at any of those points. Each async step checks it
    // still belongs to the current session before acting, and cleans up after itself if not.
    if (this.webrtcStateholder.localAudioEnabled == withLocalAudio) {
      return;
    }
    this.webrtcStateholder.localAudioEnabled = withLocalAudio;

    if (withLocalAudio) {
      const seq = ++this.webrtcStateholder.localAudioSeq;

      try {
        await this.getLocalAudio();
      }
      catch (error) {
        console.warn("unifi-protect-door-entry-card.configureLocalAudio - unable to open microphone: ", error);
        if (seq == this.webrtcStateholder.localAudioSeq) {
          this.webrtcStateholder.localAudioEnabled = false;
          this.requestUpdate();
        }
        return;
      }

      // Released (and possibly pressed again) while waiting for the microphone.
      if (seq != this.webrtcStateholder.localAudioSeq) {
        if (!this.webrtcStateholder.localAudioEnabled) {
          this.releaseLocalAudio();
        }
        return;
      }

      // The camera's mic is muted while talking to avoid echo.
      this.muteRemoteAudio(true);
      this.webrtcStateholder.remoteAudioMutedForTalkback = true;

      this.webrtcStateholder.livestream20Stateholder = this.sendLivestreamRequest(this.webrtcStateholder.api1DcStateholder, 2, 0, (msid20) => {
        if (seq != this.webrtcStateholder.localAudioSeq) {
          return;
        }
        const talkbackStateholder = this.sendTalkbackRequest((msid) => {
          if (seq != this.webrtcStateholder.localAudioSeq || !this.webrtcStateholder.localAudioStream) {
            // Released before the talkback session was ready: close it straight away.
            this.sendRemoveTrackRequest(msid);
            return;
          }
          const firstLocalAudioTrack = this.webrtcStateholder.localAudioStream.getTracks()[0];
          this.configureTranceivers(msid, 'audio', null, firstLocalAudioTrack);
        });
        talkbackStateholder.seq = seq;
        this.webrtcStateholder.talkbackStateholder = talkbackStateholder;
      });
    }
    else {
      const stoppingSeq = this.webrtcStateholder.localAudioSeq++;

      if (this.webrtcStateholder.remoteAudioMutedForTalkback) {
        this.muteRemoteAudio(false);
        this.webrtcStateholder.remoteAudioMutedForTalkback = false;
      }

      // Close this session's talkback track if it's established. If its response is still pending,
      // the talkback callback sees the session has ended and closes it when it arrives.
      const talkbackStateholder = this.webrtcStateholder.talkbackStateholder;
      if (talkbackStateholder && talkbackStateholder.seq == stoppingSeq && talkbackStateholder.msid) {
        this.configureTranceivers(talkbackStateholder.msid, 'audio', null, null);
        this.sendRemoveTrackRequest(talkbackStateholder.msid);
      }

      // If the microphone is still opening, the press path releases it once it resolves.
      this.releaseLocalAudio();
    }

  }

  releaseLocalAudio() {

    const ws = this.webrtcStateholder;
    if (!ws.localAudioStream) {
      return;
    }

    if (ws.localAudioLevelStateholder) {
      this.disconnectAudioLevel(ws.localAudioLevelStateholder);
      ws.localAudioLevelStateholder = null;
    }
    if (ws.localAudioGainNode) {
      ws.localAudioGainNode.disconnect();
    }
    if (ws.localAudioSource) {
      ws.localAudioSource.disconnect();
    }
    if (ws.localAudioDestination) {
      ws.localAudioDestination.stream.getTracks().forEach(track => track.stop());
    }
    ws.localAudioStream.getTracks().forEach(track => track.stop());

    ws.localAudioStream = null;
    ws.localAudioGainNode = null;
    ws.localAudioSource = null;
    ws.localAudioDestination = null;
  }

  configureTracks(stream, msid, kind, enabled) {
    for (let track of stream.getTracks()) {
      if (msid && track.id.indexOf(msid) < 0) {
        continue;
      }
      if (track.kind != kind) {
        continue;
      }
      track.enabled = enabled;
    }
  }

  configureTranceivers(msid, kind, direction, senderTrack) {

    for (let transceiver of this.webrtcStateholder.peerConnection.getTransceivers()) {
      if (transceiver.stopped) {
        continue;
      }
      let receiverTrack = transceiver.receiver.track;
      if (!receiverTrack || receiverTrack.kind != kind) {
        continue;
      }
      if (msid && receiverTrack.id.indexOf(msid) < 0) {
        continue;
      }
      if (direction) {
        transceiver.direction = direction;
      }
      if (senderTrack !== undefined) {
        transceiver.sender.replaceTrack(senderTrack);
      }
    }

  }

  getLocalAudio() {

    if (this.webrtcStateholder.localAudioStream) {
      return Promise.resolve();
    }

    // Share one in-flight request, so a quick release and re-press doesn't open the mic twice.
    if (!this.webrtcStateholder.localAudioPromise) {
      this.webrtcStateholder.localAudioPromise = this.openLocalAudio()
        .finally(() => {
          this.webrtcStateholder.localAudioPromise = null;
        });
    }
    return this.webrtcStateholder.localAudioPromise;
  }

  async openLocalAudio() {

    this.webrtcStateholder.localAudioStream = await navigator.mediaDevices.getUserMedia({audio: { channelCount: 1, sampleRate: 24000, echoCancellation: false}, video: false});

    if (!this.webrtcStateholder.localAudioContext) {
      this.webrtcStateholder.localAudioContext = new AudioContext();
    }
    this.webrtcStateholder.localAudioGainNode = this.webrtcStateholder.localAudioContext.createGain();
    this.webrtcStateholder.localAudioSource = this.webrtcStateholder.localAudioContext.createMediaStreamSource(this.webrtcStateholder.localAudioStream);
    this.webrtcStateholder.localAudioDestination = this.webrtcStateholder.localAudioContext.createMediaStreamDestination();

    this.webrtcStateholder.localAudioLevelStateholder = this.connectAudioLevel("local", this.webrtcStateholder.localAudioContext, this.webrtcStateholder.localAudioSource, this.webrtcStateholder.localAudioGainNode, this.processLocalAudioLevel);
    this.webrtcStateholder.localAudioGainNode.connect(this.webrtcStateholder.localAudioDestination);

    this.webrtcStateholder.localAudioGainNode.gain.setValueAtTime(this.configStateholder.microphoneGain, this.webrtcStateholder.localAudioContext.currentTime);
  }

  connectRemoteAudioLevelMeter() {
    return;
    if (this.webrtcStateholder.remoteAudioSource) {
      return;
    }

    if (!this.webrtcStateholder.localAudioContext) {
      this.webrtcStateholder.localAudioContext = new AudioContext();
    }

    this.webrtcStateholder.remoteAudioSource = this.webrtcStateholder.localAudioContext.createMediaStreamSource(this.webrtcStateholder.remoteAudioStream);
    this.webrtcStateholder.remoteAudioDestination = this.webrtcStateholder.localAudioContext.createMediaStreamDestination();
    this.webrtcStateholder.remoteAudioLevelStateholder = this.connectAudioLevel("remote", this.webrtcStateholder.localAudioContext, this.webrtcStateholder.remoteAudioSource, this.webrtcStateholder.remoteAudioDestination, this.processRemoteAudioLevel);
  }

  connectAudioLevel(name, audioContext, source, destination, levelProcessor) {

    const stateholder = new AudioLevelStateholder(name);

    stateholder.scriptProcessor = audioContext.createScriptProcessor(2048, 1, 1);
    stateholder.scriptProcessor.onaudioprocess = (event) => {
      const input = event.inputBuffer.getChannelData(0);
      let i;
      let sum = 0.0;
      let clipcount = 0;
      for (i = 0; i < input.length; ++i) {
        sum += input[i] * input[i];
        if (Math.abs(input[i]) > 0.99) {
          clipcount += 1;
        }
      }
      stateholder.instant = Math.sqrt(sum / input.length);
      stateholder.slow = 0.6 * stateholder.slow + 0.4 * stateholder.instant;
      stateholder.clip = clipcount / input.length;
      // console.log("Audio level." 
      //   + "  Name: " + name 
      //   + ", instant: " + stateholder.instant 
      //   + ", slow: " + stateholder.slow 
      //   + ", clip: " + stateholder.clip);

      levelProcessor.call(this, stateholder);
    };

    source.connect(stateholder.scriptProcessor);
    stateholder.scriptProcessor.connect(destination);

    return stateholder;

  }

  disconnectAudioLevel(stateholder) {
    stateholder.scriptProcessor.disconnect();
  }

  processLocalAudioLevel(audioLevelStateholder) {

    return;

    // The Unifi cameras (specifically G4 Pro) produce an echo if their speaker and mic are active at the same time:
    // - Unifi applications solve this by muting the camera mic when the talk buttom is pressed on the Web or Mobile UIs

    // This card takes a different approach:
    // - the camera mic is automatically muted and unmuted when the local mic level crosses a predetermined threshold

    const progressElem = this.shadowRoot.getElementById('local-audio-level');
    progressElem.value = audioLevelStateholder.instant * 750;

    /*
    if (audioLevelStateholder.instant > 0.02) {
      if (this.webrtcStateholder.remoteAudioEnabled) {
        const now = Date.now();
        console.log("unifi-protect-door-entry-card.processLocalAudioLevel - echo muting remote mic"
          + "  Utc: " + now
          + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(now)
          + ", instant mic level: " + audioLevelStateholder.instant 
          + ", slow mic level: " + audioLevelStateholder.slow
        );
        this.webrtcStateholder.remoteAudioEchoMuted = true;
        this.configureMedia(this.webrtcStateholder.remoteVideoEnabled, !this.webrtcStateholder.remoteAudioUserMuted, this.webrtcStateholder.localAudioEnabled);
        //this.toggleRemoteAudio();
        this.requestUpdate();
      }
    }
    else if (audioLevelStateholder.slow < 0.01) {
      if (this.webrtcStateholder.remoteAudioEchoMuted) {
        this.webrtcStateholder.remoteAudioEchoMuted = false;
        const now = Date.now();
        console.log("unifi-protect-door-entry-card.processLocalAudioLevel - echo unmuting remote mic"
          + "  Utc: " + now
          + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(now)
          + ", instant mic level: " + audioLevelStateholder.instant 
          + ", slow mic level: " + audioLevelStateholder.slow
        );
        this.configureMedia(this.webrtcStateholder.remoteVideoEnabled, !this.webrtcStateholder.remoteAudioUserMuted, this.webrtcStateholder.localAudioEnabled);
        //this.toggleRemoteAudio();
        this.requestUpdate();
      }
    }
      */

  }

  processRemoteAudioLevel(audioLevelStateholder) {
    const progressElem = this.shadowRoot.getElementById('remote-audio-level');
    progressElem.value = audioLevelStateholder.instant * 750;
  }

  muteLocalAudio(muted) {

    console.log("unifi-protect-door-entry-card.sendUnmuteRequest - sending local mute/unmute request"
      + "  Utc: " + this.webrtcStateholder.unmuteSentUtc
      + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(this.webrtcStateholder.unmuteSentUtc)
      + ", muted: ", muted
    );

    this.muteAudio(this.webrtcStateholder.talkbackStateholder.msid, muted);
  }

  muteRemoteAudio(muted) {

    this.webrtcStateholder.unmuteSentUtc = Date.now();
    console.log("unifi-protect-door-entry-card.sendUnmuteRequest - sending remote mute/unmute request"
      + "  Utc: " + this.webrtcStateholder.unmuteSentUtc
      + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(this.webrtcStateholder.unmuteSentUtc)
      + ", muted: ", muted
    );

    this.muteAudio(this.webrtcStateholder.livestream00Stateholder.msid, muted);
  }

  muteAudio(msid, muted) {

    this.webrtcStateholder.unmuteSentUtc = Date.now();
    let body = {
      type: muted ? "mute" : "unmute",
      msid: msid
    }

    console.log("unifi-protect-door-entry-card.muteAudio - sending mute/unmute request"
      + "  Utc: " + this.webrtcStateholder.unmuteSentUtc
      + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(this.webrtcStateholder.unmuteSentUtc)
      + ", msid: ", msid
      + ", muted: ", muted
      + ", body: ", body
    );

    this.sendBinme(this.webrtcStateholder.signalingDcStateholder.dataChannel, {type: "message"}, BINME_HEADER, BINME_JSON, true);
    this.sendBinme(this.webrtcStateholder.signalingDcStateholder.dataChannel, JSON.stringify(body), BINME_BODY, BINME_TEXT, true);

  }

  checkTracks() {
    let unmutedLens0VideoTrackFound = false;
    let unmutedLens0AudioTrackFound = false;

    for (let transceiver of this.webrtcStateholder.peerConnection.getTransceivers()) {
      if (!transceiver.receiver || !transceiver.receiver.track) {
        continue;
      }
      let track = transceiver.receiver.track;
      if (track.id.indexOf(this.webrtcStateholder.lens0Msid) < 0) {
        continue;
      }
      if (track.kind == 'video' && !track.muted) {
        unmutedLens0VideoTrackFound = true;
      }
      if (track.kind == 'audio' && !track.muted) {
        unmutedLens0AudioTrackFound = true;
      }
    }

    return unmutedLens0VideoTrackFound && unmutedLens0AudioTrackFound;
  }


  sendBinme(dc, payload, type, format, compressed) {

    let payloadEnc;
    if (format == BINME_JSON) {
      payloadEnc = new TextEncoder('uft-8').encode(JSON.stringify(payload));
      if (compressed) {
        payloadEnc = pako.deflate(payloadEnc);
      }
    }
    else if (format == BINME_BINARY) {
      payloadEnc = payload;
      if (compressed) {
        payloadEnc = pako.deflate(payloadEnc);
      }
    }
    else if (format == BINME_TEXT) {
      if (compressed) {
        payloadEnc = pako.deflate(new TextEncoder('utf-8').encode(payload));
      }
      else {
        payloadEnc = new TextEncoder('utf-8').encode(payload);
      }
    }
    else {
      throw new Error("Unsupported BINME format");
    }

    let sendBuf = new ArrayBuffer(payloadEnc.length + 8);
    let sendDataview = new DataView(sendBuf);
    let sendUint8 = new Uint8Array(sendBuf);

    sendDataview.setUint8(0, 1);
    sendDataview.setUint8(1, format);
    sendDataview.setUint8(2, compressed ? 1 : 0);
    sendDataview.setUint8(3, 0);
    sendDataview.setUint32(4, payloadEnc.length);
    sendUint8.set(payloadEnc, 8);

    dc.send(sendBuf);
  }

  generateUniqueId() {
    return Date.now().toString(36) + Math.random().toString(36).substring(2);
  }

  getCardSize() {
    return 2;
  }

  static getConfigElement() {
    return document.createElement("unifi-protect-door-entry-editor");
  }

  static getStubConfig(hass) {
    const entityIds = Object.keys((hass && hass.states) || {});
    const camera = entityIds.find(id => id.startsWith('camera.') && hass.entities?.[id]?.platform == 'unifiprotect');
    const doorRelease = entityIds.find(id => id.startsWith('switch.') && id.includes('door'));
    return {
      camera_entity_id: camera ?? "",
      door_release_entity_id: doorRelease ?? "",
    };
  }

  static get styles() {
    return css`

      .card-title {
        margin-top: 0;
      }

      .serverstate-error-message {
        text-align: center;
      }

      .serverstate-error-feedback {
        text-align: center;
      }

      .hidden {
        display: none !important;
      }

      .livestream-container {
        display: flex;
        align-items: center;
        justify-content: center;
      }

      /* Full card width, unless that would make it taller than --video-max-height (set by
         fitVideoToViewport so the buttons stay on screen): then the width shrinks to keep the
         camera's aspect ratio. Before the first measurement, assume ~320px of header and controls. */
      .video-frame,
      .livestream-placeholder {
        display: block;
        width: min(100%, calc(var(--video-max-height, calc(100vh - 320px)) * var(--camera-aspect, 1.3333)));
        aspect-ratio: var(--camera-aspect, 1.3333);
      }

      .video-frame {
        position: relative;
      }

      .livestream-video {
        display: block;
        width: 100%;
        height: 100%;
        background-color: black;
      }

      /* Package camera: picture-in-picture in one corner of the main video. */
      .package-video {
        position: absolute;
        width: 33%;
        height: auto;
        background-color: black;
        border: 2px solid rgba(255, 255, 255, 0.85);
        border-radius: 6px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.5);
      }
      .package-video[hidden] {
        display: none;
      }
      .package-video.top-left { top: 3%; left: 3%; }
      .package-video.top-right { top: 3%; right: 3%; }
      .package-video.bottom-left { bottom: 3%; left: 3%; }
      .package-video.bottom-right { bottom: 3%; right: 3%; }

      .livestream-placeholder {
        --mdc-icon-size: 100%;
        color: gray;
      }

      .livestream-controls {
        display: flex;
        flex-direction: row;
        padding-top: 1em;
      }

      .livestream-control {
        flex-grow: 1;
        content-align: center;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
      }

      .livestream-control .control-icon{
        border: 1px black solid;
        border-radius: 24px;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .livestream-control.small .control-icon{
        width: 24px;
        height: 24px;
        padding: 6px;
      }

      .livestream-control.large .control-icon{
        width: 48px;
        height: 32px;
        padding: 8px 16px;
      }

      .hook.idle .control-icon{
        background-color: green;
        color: white;
      }

      .hook.hook-connecting .control-icon{
        background-color: grey;
        color: white;
      }

      .hook.hook-off .control-icon{
        background-color: red;
        color: white;
      }

      .hook.motion-detected .control-icon{
        background-color: orange;
        color: white;
      }

      .door-release.unlock .control-icon{
        background-color: blue;
        color: white;
      }

      .door-release.lock .control-icon{
        background-color: red;
        color: white;
      }

      .livestream-level {
        display: flex;
        padding: 0.5em;
      }

      .livestream-level progress{
        flex-grow: 1;
        margin-left: 0.5em;
      }

      .local-audio {
        /* Hold-to-talk: stop the browser scrolling, selecting text or showing a long-press menu,
           any of which would cancel the press. */
        touch-action: none;
        user-select: none;
        -webkit-user-select: none;
        -webkit-touch-callout: none;
        cursor: pointer;
      }

      .local-audio.speaking .control-icon{
        background-color: red;
        color: white;
      }

    `;
  }

}


const CONFIG_STATE = {
  NOT_LOADED: 'not_loaded',
  LOADED: 'loaded',
  ERROR: 'error',
}
class ConfigStateholder {
  state = CONFIG_STATE.NOT_LOADED;
  errorFeedback;

  cameraDevice;
  doorbellEventEntity;
  doorReleaseEntity;
  doorReleaseAutoResetTimeout = 5000;
  // Whether the integration has a door set up for this doorbell: null until the first release.
  doorManagedByIntegration = null;
  hookAutoHangupTimeout = 300000;
  microphoneGain = 0.5;

  previewWhenMotionDetected = false;
  motionEntity;
  motionEntityLastChanged;

  isLoaded() {
    return this.state == CONFIG_STATE.LOADED;
  }

  isError() {
    return this.state == CONFIG_STATE.ERROR;
  }
}

const SERVER_STATE = {
  DISCONNECTED: 'disconnected',
  CONNECTING: 'connecting',
  LOGGING_IN: 'logging-in',
  CONNECTED: 'connected',
  WAITING: 'waiting',
  ERROR: 'error',
  CAMERA_NOT_CONNECTED: 'camera-not-connected',
}
const SERVER_RECONNECT_TIMEOUT = 15000;

class ServerStateholder {

  state = SERVER_STATE.DISCONNECTED;
  errorFeedback;

  reconnectUtc = 0;
  reconnectInterval = null;
  socket;
  ufpCameraId;
  sessionId;
  connectionId;
  clientIpAddress;
  cameraAspectRatio;
  cameraConnected;

  isConnected() {
    return this.state == SERVER_STATE.CONNECTED;
  }
}

const NEGOTIATION_STATE = {
  NOT_REQUESTED: 'not requested',
  REQUESTED: 'requested',
  COMPLETE: 'complete',
}

const WEBRTC_STATE = {
  DISCONNECTED: 'disconnected',
  BOOTSTRAPPING: 'negotiating',
  CONNECTING: 'connecting',
  READY: 'ready',
  DISCONNECTING: 'disconnecting',
  ERROR: 'error',
}

class WebrtcStateholder {

  state = WEBRTC_STATE.DISCONNECTED;
  bootstrappingStartUtc = 0;
  negotiationneededEventUtc = 0;
  bootstrapRequestUtc = 0;
  bootstrapResponseUtc = 0;
  sdpCompleteReceivedUtc = 0;
  reconnectInterval = null;

  currentPeerConnectionId;
  peerConnection;
  audioMuted = true;
  unmuteRequestSent = false;

  pendingWithRemoteVideo = null;
  pendingWithRemoteAudio = null;
  pendingWithLocalAudio = null;
  pendingTriggeredBy = null;

  remoteVideoEnabled = false;
  remoteAudioEnabled = false;
  localAudioEnabled = false;
  remoteAudioUserMuted = true;
  remoteAudioEchoMuted = false;

  placeholderDcStateholder;
  signalingDcStateholder;
  api1DcStateholder;
  api2DcStateholder;

  livestream00Stateholder;
  livestream02Stateholder;
  livestream20Stateholder;
  talkbackStateholder;

  remoteStream;
  remoteVideoStream;
  remoteAudioStream;
  receivedStreams = new Map();
  packageStream = null;

  localAudioStream;
  localAudioPromise = null;
  localAudioContext;
  localAudioGainNode;
  localAudioSource;
  localAudioDestination;
  localAudioSeq = 0;
  remoteAudioMutedForTalkback = false;

  // Unsubscribe promises from hass.connection, removed by teardownWebrtc().
  eventSubscriptions = [];
  // The handshake's subscription, until endWebrtcBootstrapping() ends it.
  bootstrapSubscription = null;

  isReady() {
    return this.state == WEBRTC_STATE.READY;
  }

  getElapsedMs(toUtc) {
    return toUtc - this.bootstrappingStartUtc;
  }
}

class WebrtcDataChannelStateholder {

  constructor(label, name) {
    this.label = label;
    this.name = name;
  }

  label;
  name;
  dataChannel;

  openStartUtc;
  openEndUtc;
  closeUtc;

  lastError;
  lastErrorUtc;
}

const LIVESTREAM_TRIGGERED_BY = {
  HOOK: 'hook',
  MOTION: 'motion',
  BELL: 'bell'
}

class LivestreamStateholder {

  name;
  channel;
  lens;
  requestId;
  callback;
  requestSentUtc;
  responseReceivedUtc;
  msid;

  constructor(channel, lens, requestId, callback) {
    this.name = "livestream:" + channel + ":" + lens;
    this.channel = channel;
    this.lens = lens;
    this.requestId = requestId;
    this.callback = callback;
  }
}

class TalkbackStateholder {
  name;
  channel;
  lens;
  callback;
  requestId;
  requestSentUtc;
  responseReceivedUtc;
  msid;

  constructor(channel, lens, requestId, callback) {
    this.name = "talkback:" + channel + ":" + lens;
    this.channel = channel;
    this.lens = lens;
    this.requestId = requestId;
    this.callback = callback;
  }
}

class AudioLevelStateholder {

  name;
  scriptProcessor;
  clip = 0;
  instant = 0;
  slow = 0;

  constructor(name) {
    this.name = name;
  }
}

const HOOK_STATE = {
  ON: 'on',
  PICKING_UP:'pickingup',
  OFF: 'off',
  HANGING_UP: 'hangingup',
}

const DOORBELL_STATE = {
  IDLE: 'idle',
  RINGING: 'ringing',
}

const DOORRELEASE_STATE = {
  LOCKED: 'locked',
  UNLOCKED: 'unlocked',
}

class UiStateholder {

  hookState = HOOK_STATE.ON;
  hookHangupTimeout = null;

  remoteAudioMuted = false;
  localAudioMuted = false;

  doorBellState = DOORBELL_STATE.IDLE;

  doorReleaseState = DOORRELEASE_STATE.LOCKED;
  doorReleaseResetTimeout = null;

}

const BINME_HEADER = 1;
const BINME_BODY = 2;
const BINME_JSON = 1;
const BINME_TEXT = 2;
const BINME_BINARY = 3;

customElements.define("unifi-protect-door-entry-card", UnifiProtectDoorEntryCard);


const MDI_DELETE = "M19,4H15.5L14.5,3H9.5L8.5,4H5V6H19M6,19A2,2 0 0,0 8,21H16A2,2 0 0,0 18,19V7H6V19Z";

const EDITOR_LABELS = {
  title: "Title (leave blank to use the camera name)",
  camera_entity_id: "Camera",
  door_release_entity_id: "Door release switch",
  preview_when_motion_detected: "Show live preview when motion is detected",
  show_package_camera: "Show package camera",
  package_camera_position: "Package camera position",
  doorbell_sound_url: "Doorbell chime sound URL, e.g. /local/doorbell.mp3 (blank for none)",
  idle_default_path: "Return to this page after 2 minutes idle (default: /)",
  browser: "Tablet (browser_mod browser ID)",
  path: "Return path",
};

/**
 * Visual editor for the card. The main settings use HA's own ha-form. 'idle_return_path' is edited as a
 * default path plus a list of per-tablet overrides, and saved back as a plain string when there are no
 * overrides, or as a { browserId: path, default: path } map when there are.
 */
class UnifiProtectDoorEntryEditor extends LitElement {

  static get properties() {
    return {
      hass: {},
      _config: { state: true },
      _idleRows: { state: true },
    };
  }

  constructor() {
    super();
    this._config = {};
    this._idleRows = [];
    this._lastEmittedConfig = null;
    this._computeLabel = (schema) => EDITOR_LABELS[schema.name] ?? schema.name;
  }

  setConfig(config) {
    this._config = config || {};
    // Only rebuild the rows when the config came from outside (YAML mode, first load), so a row the user
    // is still filling in (no browser ID yet) isn't thrown away when our own change echoes back.
    if (this._lastEmittedConfig !== config) {
      const option = this._config.idle_return_path;
      this._idleRows = (option && typeof option == 'object')
        ? Object.entries(option).filter(([key]) => key != 'default').map(([browser, path]) => ({ browser, path }))
        : [];
    }
  }

  get _mainSchema() {
    return [
      { name: "title", selector: { text: {} } },
      { name: "camera_entity_id", required: true, selector: { entity: { filter: { domain: "camera", integration: "unifiprotect" } } } },
      { name: "door_release_entity_id", required: true, selector: { entity: { filter: { domain: ["switch", "input_boolean"] } } } },
      { name: "preview_when_motion_detected", selector: { boolean: {} } },
      { name: "show_package_camera", selector: { boolean: {} } },
      ...(this._config.show_package_camera ? [{
        name: "package_camera_position",
        selector: {
          select: {
            mode: "dropdown",
            options: [
              { value: "top-left", label: "Top left" },
              { value: "top-right", label: "Top right" },
              { value: "bottom-left", label: "Bottom left" },
              { value: "bottom-right", label: "Bottom right" },
            ],
          },
        },
      }] : []),
      { name: "doorbell_sound_url", selector: { text: {} } },
      { name: "idle_default_path", selector: { text: {} } },
    ];
  }

  get _rowSchema() {
    return [{
      type: "grid",
      name: "",
      schema: [
        { name: "browser", selector: { select: { options: this._browserIds(), custom_value: true, mode: "dropdown" } } },
        { name: "path", selector: { text: {} } },
      ],
    }];
  }

  /** Browser IDs registered with browser_mod (each browser_mod device is named after its browser ID). */
  _browserIds() {
    if (!this.hass || !this.hass.entities) {
      return [];
    }
    const ids = new Set();
    for (const entity of Object.values(this.hass.entities)) {
      if (entity.platform != 'browser_mod' || !entity.device_id) {
        continue;
      }
      const device = this.hass.devices && this.hass.devices[entity.device_id];
      if (device && device.name) {
        ids.add(device.name);
      }
    }
    return [...ids].sort();
  }

  _idleDefaultPath() {
    const option = this._config.idle_return_path;
    if (typeof option == 'string') {
      return option;
    }
    return (option && option.default) || "";
  }

  render() {
    if (!this.hass) {
      return html``;
    }

    const mainData = { ...this._config, idle_default_path: this._idleDefaultPath() };
    if (mainData.show_package_camera && !mainData.package_camera_position) {
      mainData.package_camera_position = PACKAGE_CAMERA_DEFAULT_POSITION;
    }
    delete mainData.idle_return_path;

    return html`
      <ha-form
        .hass=${this.hass}
        .data=${mainData}
        .schema=${this._mainSchema}
        .computeLabel=${this._computeLabel}
        @value-changed=${this._mainChanged}
      ></ha-form>

      <div class="section-title">Per-tablet return paths</div>
      <div class="section-help">Overrides the default return page on specific tablets.</div>

      ${this._idleRows.map((row, index) => html`
        <div class="idle-row">
          <ha-form
            .hass=${this.hass}
            .data=${row}
            .schema=${this._rowSchema}
            .computeLabel=${this._computeLabel}
            @value-changed=${(ev) => this._rowChanged(ev, index)}
          ></ha-form>
          <ha-icon-button
            .label=${"Remove"}
            .path=${MDI_DELETE}
            @click=${() => this._removeRow(index)}
          ></ha-icon-button>
        </div>
      `)}

      <ha-button @click=${this._addRow}>Add tablet</ha-button>
    `;
  }

  _mainChanged(ev) {
    ev.stopPropagation();
    const value = { ...ev.detail.value };
    const idleDefaultPath = value.idle_default_path;
    delete value.idle_default_path;
    this._emit(value, idleDefaultPath, this._idleRows);
  }

  _rowChanged(ev, index) {
    ev.stopPropagation();
    const rows = [...this._idleRows];
    rows[index] = { browser: ev.detail.value.browser ?? "", path: ev.detail.value.path ?? "" };
    this._idleRows = rows;
    this._emit(this._config, this._idleDefaultPath(), rows);
  }

  _addRow() {
    this._idleRows = [...this._idleRows, { browser: "", path: "" }];
  }

  _removeRow(index) {
    const rows = this._idleRows.filter((_, i) => i != index);
    this._idleRows = rows;
    this._emit(this._config, this._idleDefaultPath(), rows);
  }

  /** Rebuild the config from the form values and tell the dashboard editor. */
  _emit(baseConfig, idleDefaultPath, rows) {
    const config = { ...baseConfig };
    delete config.idle_return_path;

    if (!config.show_package_camera) {
      delete config.package_camera_position;
    }

    for (const key of ['title', 'camera_entity_id', 'door_release_entity_id']) {
      if (config[key] === "" || config[key] == null) {
        delete config[key];
      }
    }

    const overrides = rows.filter(row => row.browser && row.path);
    if (overrides.length) {
      const map = {};
      for (const row of overrides) {
        map[row.browser] = row.path;
      }
      if (idleDefaultPath) {
        map.default = idleDefaultPath;
      }
      config.idle_return_path = map;
    }
    else if (idleDefaultPath) {
      config.idle_return_path = idleDefaultPath;
    }

    this._lastEmittedConfig = config;
    this._config = config;
    const event = new Event("config-changed", { bubbles: true, composed: true });
    event.detail = { config };
    this.dispatchEvent(event);
  }

  static get styles() {
    return css`
      .section-title {
        margin-top: 24px;
        font-weight: 500;
      }
      .section-help {
        color: var(--secondary-text-color);
        font-size: 0.9em;
        margin-bottom: 8px;
      }
      .idle-row {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 8px;
      }
      .idle-row ha-form {
        flex: 1;
      }
      ha-button {
        margin-top: 8px;
      }
    `;
  }
}

customElements.define("unifi-protect-door-entry-editor", UnifiProtectDoorEntryEditor);
window.customCards = window.customCards || [];
window.customCards.push({
  type: "unifi-protect-door-entry-card",
  name: "UniFi Protect Door Entry",
  preview: false,
  description: "A video doorbell for UniFi Protect doorbells, with low-latency video, two-way audio and a door release button",
  documentationURL: "https://github.com/pnoffke/unifi-protect-door-entry",
});
