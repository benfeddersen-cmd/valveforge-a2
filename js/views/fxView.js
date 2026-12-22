// POST-FX STUDIO RACK VIEW: Unified 16:9 4K 3U Outboard Rack Chassis Scene
// with metal-mounted power toggles + clickable LEDs, luminous VFD windows, and smart bypass auto-engage.

export function buildFxView(root, ctx) {
  root.innerHTML = `
    <div class="fx-stage-canvas" id="fx-stage-canvas">
      <img class="fx-rack-scene-img" src="assets/stages/fx_rack_bay_scene.webp?v=103e916841" alt="Studio Post-FX Rack Bay" draggable="false" />

      <div class="fx-master-bar">
        <button id="btn-fx-master" class="fx-master-pill active" type="button" aria-label="Toggle Entire Post-FX Rack" title="Master Bypass for Chorus, Delay, and Reverb Units (or double-click FX tab)">
          <span class="fx-master-led"></span>
          <span id="fx-master-label">FX RACK ACTIVE</span>
        </button>
      </div>

      <!-- 1. DIMENSION STEREO CHORUS (Top 1U · Deep Slate-Navy) -->
      <div class="fx-hole-ctrl" style="left:17.81%;top:34.21%;"><div id="ctrl-chorusEnabled"></div></div>
      <div class="fx-hole-ctrl" style="left:21.88%;top:34.13%;">
        <button id="led-chorusEnabled" class="pedal-led-btn rack-led" type="button" aria-label="Toggle Dimension Chorus Power LED">
          <img src="assets/hw/led_green_off.webp?v=103e916841" alt="" draggable="false" />
        </button>
      </div>
      <div class="fx-hole-ctrl" style="left:68.14%;top:34.37%;"><div id="ctrl-chorusRateHz"></div></div>
      <div class="fx-hole-ctrl" style="left:74.68%;top:34.28%;"><div id="ctrl-chorusDepth"></div></div>
      <div class="fx-hole-ctrl" style="left:81.25%;top:34.37%;"><div id="ctrl-chorusMix"></div></div>

      <!-- 2. TAPE ECHO DELAY (Middle 1U · Warm Champagne Titanium) -->
      <div class="fx-hole-ctrl" style="left:17.79%;top:49.21%;"><div id="ctrl-delayEnabled"></div></div>
      <div class="fx-hole-ctrl" style="left:21.83%;top:49.38%;">
        <button id="led-delayEnabled" class="pedal-led-btn rack-led" type="button" aria-label="Toggle Tape Echo Power LED">
          <img src="assets/hw/led_amber_off.webp?v=103e916841" alt="" draggable="false" />
        </button>
      </div>
      <div class="fx-vfd-window amber" id="vfd-delay" style="left:26.46%;top:45.83%;width:13.75%;height:7.87%;">
        <div class="vfd-row-top">
          <span class="vfd-badge">ECHO</span>
          <span id="vfd-delay-mode" class="vfd-tag">PING-PONG</span>
        </div>
        <div id="delay-oled-ms" class="vfd-main-readout">380 MS</div>
      </div>
      <div class="fx-hole-ctrl" style="left:43.41%;top:49.07%;"><div id="ctrl-delayPingPong"></div></div>
      <div class="fx-hole-ctrl" style="left:61.53%;top:49.74%;"><div id="ctrl-delayTimeMs"></div></div>
      <div class="fx-hole-ctrl" style="left:68.11%;top:49.73%;"><div id="ctrl-delayFeedback"></div></div>
      <div class="fx-hole-ctrl" style="left:74.67%;top:49.80%;"><div id="ctrl-delayToneHz"></div></div>
      <div class="fx-hole-ctrl" style="left:81.25%;top:49.82%;"><div id="ctrl-delayMix"></div></div>

      <!-- 3. STUDIO REVERB (Bottom 1U · Charcoal Black Bricasti M7 Styling) -->
      <div class="fx-hole-ctrl" style="left:17.79%;top:64.58%;"><div id="ctrl-reverbEnabled"></div></div>
      <div class="fx-hole-ctrl" style="left:21.91%;top:65.02%;">
        <button id="led-reverbEnabled" class="pedal-led-btn rack-led" type="button" aria-label="Toggle Studio Reverb Power LED">
          <img src="assets/hw/led_amber_off.webp?v=103e916841" alt="" draggable="false" />
        </button>
      </div>
      <div class="fx-vfd-window ice" id="vfd-reverb" style="left:26.41%;top:61.11%;width:13.80%;height:7.96%;">
        <div class="vfd-row-top">
          <span class="vfd-badge">VERB</span>
          <span id="vfd-reverb-state" class="vfd-tag">ACTIVE</span>
        </div>
        <div id="reverb-vfd-mode" class="vfd-main-readout">PRISTINE PLATE</div>
      </div>

      <!-- Tactile Mode Slot Selector Overlay Directly Inside Engraved Groove Above SPRING PLATE HALL CLOUD -->
      <div class="fx-reverb-slot-bar" id="reverb-mode-btns" style="left:50.70%;top:65.74%;width:9.85%;height:1.45%;">
        <button class="fx-slot-seg-btn" data-rev-mode="0" type="button" aria-label="Spring Reverb" title="Spring Tank"></button>
        <button class="fx-slot-seg-btn active" data-rev-mode="1" type="button" aria-label="Plate Reverb" title="Pristine Plate"></button>
        <button class="fx-slot-seg-btn" data-rev-mode="2" type="button" aria-label="Hall Reverb" title="Concert Hall"></button>
        <button class="fx-slot-seg-btn" data-rev-mode="3" type="button" aria-label="Cloud Reverb" title="Ethereal Cloud"></button>
      </div>
      <select id="sel-reverb-mode" aria-label="Reverb Mode" style="position:absolute;opacity:0;pointer-events:none;width:1px;height:1px;">
        <option value="0">Spring Tank</option>
        <option value="1">Pristine Plate</option>
        <option value="2">Concert Hall</option>
        <option value="3">Ethereal Cloud</option>
      </select>

      <div class="fx-hole-ctrl" style="left:61.49%;top:65.16%;"><div id="ctrl-reverbDecay"></div></div>
      <div class="fx-hole-ctrl" style="left:68.13%;top:65.17%;"><div id="ctrl-reverbDamping"></div></div>
      <div class="fx-hole-ctrl" style="left:74.66%;top:65.11%;"><div id="ctrl-reverbPreDelayMs"></div></div>
      <div class="fx-hole-ctrl" style="left:81.27%;top:65.36%;"><div id="ctrl-reverbMix"></div></div>
    </div>
  `;

  const stageCanvas = root.querySelector('#fx-stage-canvas');
  const updateStageScale = () => {
    const rect = stageCanvas.getBoundingClientRect();
    if (rect.width > 40) {
      const sc = Math.max(0.55, Math.min(3.5, rect.width / 1120));
      stageCanvas.style.setProperty('--amp-scale', sc.toFixed(4));
      stageCanvas.style.setProperty('--s', sc.toFixed(4));
    }
  };
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(updateStageScale).observe(stageCanvas);
  }
  requestAnimationFrame(updateStageScale);

  const k = ctx.knobs;

  const masterBtn = root.querySelector('#btn-fx-master');
  const masterLabel = root.querySelector('#fx-master-label');
  const syncFxMaster = (val) => {
    const on = val >= 0.5;
    masterBtn?.classList.toggle('active', on);
    masterBtn?.classList.toggle('bypassed', !on);
    if (masterLabel) masterLabel.textContent = on ? 'FX RACK ACTIVE' : 'FX RACK BYPASSED';
    stageCanvas.classList.toggle('fx-master-bypassed', !on);
  };
  masterBtn?.addEventListener('click', () => {
    const next = (ctx.state.params.fxEnabled ?? 1) >= 0.5 ? 0 : 1;
    syncFxMaster(next);
    ctx.setParam('fxEnabled', next);
  });
  k.registerCustom('fxEnabled', syncFxMaster);
  syncFxMaster(ctx.state.params.fxEnabled ?? 1);

  const ensureUnitOn = (paramId) => {
    if ((ctx.state.params.fxEnabled ?? 1) < 0.5) {
      syncFxMaster(1);
      ctx.setParam('fxEnabled', 1);
    }
    const cur = ctx.state.params[paramId] ?? 0;
    if (cur < 0.5) {
      ctx.setParam(paramId, 1);
      k.controls.get(paramId)?.setValue(1);
    }
  };

  const vfdDelay = root.querySelector('#vfd-delay');
  const vfdDelayMode = root.querySelector('#vfd-delay-mode');
  const dlyReadout = root.querySelector('#delay-oled-ms');
  const vfdReverb = root.querySelector('#vfd-reverb');
  const vfdReverbState = root.querySelector('#vfd-reverb-state');
  const vfdReverbMode = root.querySelector('#reverb-vfd-mode');

  const wireUnitPower = (paramId, switchHostSel, ledSel, onSrc, offSrc, onStateChange = null) => {
    k.createHardwareSwitch(root.querySelector(switchHostSel), {
      id: paramId,
      label: paramId,
      onText: 'ON',
      offText: 'OFF',
      variant: 'toggle',
      defaultVal: paramId === 'reverbEnabled' ? 1 : 0,
      hideCaption: true,
    });
    const ledBtn = root.querySelector(ledSel);
    const ledImg = ledBtn.querySelector('img');
    const baseCtrl = k.controls.get(paramId);

    const syncUi = (val) => {
      const on = val >= 0.5;
      baseCtrl?.setValue(val);
      ledBtn.classList.toggle('on', on);
      if (ledImg) ledImg.src = on ? onSrc : offSrc;
      if (onStateChange) onStateChange(on);
    };

    ledBtn.addEventListener('click', () => {
      const next = (ctx.state.params[paramId] || 0) >= 0.5 ? 0 : 1;
      if (next >= 0.5 && (ctx.state.params.fxEnabled ?? 1) < 0.5) {
        syncFxMaster(1);
        ctx.setParam('fxEnabled', 1);
      }
      syncUi(next);
      ctx.setParam(paramId, next);
    });

    k.registerCustom(paramId, syncUi);
    syncUi(ctx.state.params[paramId] ?? (paramId === 'reverbEnabled' ? 1 : 0));
  };

  wireUnitPower('chorusEnabled', '#ctrl-chorusEnabled', '#led-chorusEnabled', 'assets/hw/led_green_on.webp?v=103e916841', 'assets/hw/led_green_off.webp?v=103e916841');
  wireUnitPower('delayEnabled', '#ctrl-delayEnabled', '#led-delayEnabled', 'assets/hw/led_amber_on.webp?v=103e916841', 'assets/hw/led_amber_off.webp?v=103e916841', (on) => {
    vfdDelay.classList.toggle('bypassed', !on);
    const pp = (ctx.state.params.delayPingPong ?? 1) >= 0.5;
    vfdDelayMode.textContent = on ? (pp ? 'PING-PONG' : 'STEREO') : 'BYPASSED';
  });
  wireUnitPower('reverbEnabled', '#ctrl-reverbEnabled', '#led-reverbEnabled', 'assets/hw/led_amber_on.webp?v=103e916841', 'assets/hw/led_amber_off.webp?v=103e916841', (on) => {
    vfdReverb.classList.toggle('bypassed', !on);
    vfdReverbState.textContent = on ? 'ACTIVE' : 'BYPASSED';
  });

  const knobSz = 'calc(36px * var(--amp-scale))';

  // Chorus knobs
  k.createSpriteKnob(root.querySelector('#ctrl-chorusRateHz'), { id: 'chorusRateHz', label: 'RATE',  sprite: 'assets/knobs/knurled_chrome.webp?v=103e916841', cssSize: knobSz, hideLabel: true, showTicks: false, min: 0.1, max: 5.0, defaultVal: 0.75, step: 0.05, decimals: 2, unit: 'Hz', onUserAdjust: () => ensureUnitOn('chorusEnabled') });
  k.createSpriteKnob(root.querySelector('#ctrl-chorusDepth'),  { id: 'chorusDepth',  label: 'DEPTH', sprite: 'assets/knobs/knurled_chrome.webp?v=103e916841', cssSize: knobSz, hideLabel: true, showTicks: false, min: 0,   max: 1.0, defaultVal: 0.45, step: 0.01, decimals: 2,             onUserAdjust: () => ensureUnitOn('chorusEnabled') });
  k.createSpriteKnob(root.querySelector('#ctrl-chorusMix'),    { id: 'chorusMix',    label: 'MIX',   sprite: 'assets/knobs/knurled_chrome.webp?v=103e916841', cssSize: knobSz, hideLabel: true, showTicks: false, min: 0,   max: 1.0, defaultVal: 0.30, step: 0.01, decimals: 2,             onUserAdjust: () => ensureUnitOn('chorusEnabled') });

  // Delay Ping-Pong switch & knobs
  k.createHardwareSwitch(root.querySelector('#ctrl-delayPingPong'), { id: 'delayPingPong', label: 'P-PONG', onText: 'PP', offText: 'ST', variant: 'toggle', defaultVal: 1, hideCaption: true });
  const basePpCtrl = k.controls.get('delayPingPong');
  k.registerCustom('delayPingPong', (v) => {
    basePpCtrl?.setValue(v);
    const delayOn = (ctx.state.params.delayEnabled || 0) >= 0.5;
    if (delayOn) vfdDelayMode.textContent = v >= 0.5 ? 'PING-PONG' : 'STEREO';
  });

  k.createSpriteKnob(root.querySelector('#ctrl-delayTimeMs'), {
    id: 'delayTimeMs', label: 'TIME', sprite: 'assets/knobs/soldano_fluted.webp?v=103e916841', cssSize: knobSz, hideLabel: true, showTicks: false,
    min: 20, max: 1500, defaultVal: 380, step: 5, decimals: 0, unit: 'ms',
    onUserAdjust: () => ensureUnitOn('delayEnabled'),
    formatValue: (v) => {
      const txt = `${Math.round(v)} MS`;
      if (dlyReadout) dlyReadout.textContent = txt;
      return txt;
    },
  });
  k.createSpriteKnob(root.querySelector('#ctrl-delayFeedback'), { id: 'delayFeedback', label: 'FEEDBACK', sprite: 'assets/knobs/soldano_fluted.webp?v=103e916841', cssSize: knobSz, hideLabel: true, showTicks: false, min: 0,    max: 0.92,  defaultVal: 0.35, step: 0.01, decimals: 2,            onUserAdjust: () => ensureUnitOn('delayEnabled') });
  k.createSpriteKnob(root.querySelector('#ctrl-delayToneHz'),   { id: 'delayToneHz',   label: 'TAPE LPF', sprite: 'assets/knobs/soldano_fluted.webp?v=103e916841', cssSize: knobSz, hideLabel: true, showTicks: false, min: 1500, max: 12000, defaultVal: 5200, step: 100,  decimals: 0, unit: 'Hz', onUserAdjust: () => ensureUnitOn('delayEnabled') });
  k.createSpriteKnob(root.querySelector('#ctrl-delayMix'),      { id: 'delayMix',      label: 'MIX',      sprite: 'assets/knobs/soldano_fluted.webp?v=103e916841', cssSize: knobSz, hideLabel: true, showTicks: false, min: 0,    max: 1,     defaultVal: 0.22, step: 0.01, decimals: 2,            onUserAdjust: () => ensureUnitOn('delayEnabled') });

  // Reverb knobs & Mode buttons
  k.createSpriteKnob(root.querySelector('#ctrl-reverbDecay'),      { id: 'reverbDecay',      label: 'DECAY',   sprite: 'assets/knobs/knurled_chrome.webp?v=103e916841', cssSize: knobSz, hideLabel: true, showTicks: false, min: 0.1, max: 0.95, defaultVal: 0.48, step: 0.01, decimals: 2,            onUserAdjust: () => ensureUnitOn('reverbEnabled') });
  k.createSpriteKnob(root.querySelector('#ctrl-reverbDamping'),    { id: 'reverbDamping',    label: 'DAMPING', sprite: 'assets/knobs/knurled_chrome.webp?v=103e916841', cssSize: knobSz, hideLabel: true, showTicks: false, min: 0,   max: 1,    defaultVal: 0.40, step: 0.01, decimals: 2,            onUserAdjust: () => ensureUnitOn('reverbEnabled') });
  k.createSpriteKnob(root.querySelector('#ctrl-reverbPreDelayMs'), { id: 'reverbPreDelayMs', label: 'PRE-DLY', sprite: 'assets/knobs/knurled_chrome.webp?v=103e916841', cssSize: knobSz, hideLabel: true, showTicks: false, min: 0,   max: 120,  defaultVal: 16,   step: 1,    decimals: 0, unit: 'ms', onUserAdjust: () => ensureUnitOn('reverbEnabled') });
  k.createSpriteKnob(root.querySelector('#ctrl-reverbMix'),        { id: 'reverbMix',        label: 'MIX',     sprite: 'assets/knobs/knurled_chrome.webp?v=103e916841', cssSize: knobSz, hideLabel: true, showTicks: false, min: 0,   max: 1,    defaultVal: 0.16, step: 0.01, decimals: 2,            onUserAdjust: () => ensureUnitOn('reverbEnabled') });

  const MODE_NAMES = ['SPRING TANK', 'PRISTINE PLATE', 'CONCERT HALL', 'ETHEREAL CLOUD'];
  const revModeSel = root.querySelector('#sel-reverb-mode');
  const revBtns = root.querySelectorAll('[data-rev-mode]');
  const syncReverbMode = (modeVal) => {
    const m = Math.max(0, Math.min(3, Math.round(Number(modeVal) || 0)));
    revModeSel.value = String(m);
    revBtns.forEach((b) => b.classList.toggle('active', Number(b.dataset.revMode) === m));
    vfdReverbMode.textContent = MODE_NAMES[m];
  };
  revBtns.forEach((b) => {
    b.addEventListener('click', () => {
      const m = Number(b.dataset.revMode);
      ensureUnitOn('reverbEnabled');
      syncReverbMode(m);
      ctx.setParam('reverbMode', m);
    });
  });
  revModeSel.addEventListener('change', () => {
    const m = Number(revModeSel.value);
    ensureUnitOn('reverbEnabled');
    syncReverbMode(m);
    ctx.setParam('reverbMode', m);
  });
  k.registerCustom('reverbMode', syncReverbMode);

  return { refreshLayout: updateStageScale };
}
