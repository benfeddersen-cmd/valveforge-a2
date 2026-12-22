// PEDALBOARD STAGE VIEW: Unified 16:9 4K wired studio pedalboard photograph
// with sub-pixel knob/toggle/LED/OLED alignment and smart bypass auto-engage.

export function buildPedalsView(root, ctx) {
  root.innerHTML = `
    <div class="pedalboard-stage" id="pedalboard-stage-canvas">
      <img class="pedalboard-bg-img" src="assets/stages/pedalboard_wired_scene.webp?v=0aca8a286e" alt="Studio Wired Pedalboard" draggable="false" />

      <!-- Calm Floating Top Selector Bar for Neural Stomp A2 Slot -->
      <div class="pedalboard-topbar">
        <span class="pedalboard-topbar-title">PRE-AMP PEDALBOARD · 48 kHz</span>
        <div class="pedal-model-chip-row">
          <span id="comp-gr-readout" class="pedal-gr-badge">COMP GR 0.0 dB</span>
          <button id="btn-load-pedal-nam" class="pedal-chip-btn" type="button" title="Browse Local Pedal .NAM Captures">
            <span id="pedal-nam-topbar-name">SELECT .NAM</span>
          </button>
          <button class="pedal-chip-btn" data-pedal-file="pedal-klon-centaur-a2.nam" type="button">KLON A2</button>
          <button class="pedal-chip-btn" data-pedal-file="pedal-ts9-drive-a2.nam" type="button">TS9 A2</button>
          <button id="btn-pedal-vault" class="pedal-chip-btn" type="button">VAULT</button>
        </div>
      </div>

      <!-- 1. OPTO-COMP (Sapphire Die-Cast) -->
      <div class="pedal-hole-abs" style="left:19.91%;top:37.68%;"><div id="ctrl-compSustain"></div></div>
      <div class="pedal-hole-abs" style="left:24.95%;top:37.70%;"><div id="ctrl-compBlend"></div></div>
      <div class="pedal-hole-abs" style="left:30.02%;top:37.71%;"><div id="ctrl-compLevelDb"></div></div>
      <div class="pedal-hole-abs" style="left:24.97%;top:48.30%;"><div id="ctrl-compAttackMs"></div></div>
      <div class="pedal-hole-abs" style="left:24.97%;top:58.30%;">
        <button id="led-compEnabled" class="pedal-led-btn" type="button" aria-label="Toggle Opto Compressor LED">
          <img src="assets/hw/led_green_off.webp?v=0aca8a286e" alt="" draggable="false" />
        </button>
      </div>
      <div class="pedal-hole-abs" style="left:24.97%;top:65.50%;">
        <button id="foot-compEnabled" class="pedal-footswitch-hit" type="button" aria-label="Toggle Opto Compressor" title="Bypass / Engage Opto-Comp"></button>
      </div>

      <!-- 2. NEURAL STOMP A2 (CNC Bead-Blasted Titanium + Recessed Smoked OLED) -->
      <div class="pedal-oled-glass" id="btn-pedal-oled" style="left:42.30%;top:30.00%;width:15.40%;height:11.00%;" title="Click to load Neural Stomp .NAM model">
        <div class="pedal-oled-top-row">
          <span class="pedal-oled-brand">NEURAL A2 STOMP</span>
          <span id="pedal-oled-state" class="pedal-oled-state">BYP</span>
        </div>
        <span id="pedal-nam-name" class="pedal-oled-title">Select Pedal .NAM...</span>
        <span id="pedal-nam-sub" class="pedal-oled-sub">A2-FULL · READY</span>
      </div>

      <div class="pedal-hole-abs" style="left:44.53%;top:48.13%;"><div id="ctrl-pedalNamDriveDb"></div></div>
      <div class="pedal-hole-abs" style="left:50.05%;top:47.15%;"><div id="ctrl-pedalNamA2Full"></div></div>
      <div class="pedal-hole-abs" style="left:55.49%;top:48.13%;"><div id="ctrl-pedalNamLevelDb"></div></div>
      <div class="pedal-hole-abs" style="left:49.95%;top:60.86%;">
        <button id="led-pedalNamEnabled" class="pedal-led-btn" type="button" aria-label="Toggle Neural Stomp LED">
          <img src="assets/hw/led_red_off.webp?v=0aca8a286e" alt="" draggable="false" />
        </button>
      </div>
      <div class="pedal-hole-abs" style="left:50.00%;top:67.45%;">
        <button id="foot-pedalNamEnabled" class="pedal-footswitch-hit" type="button" aria-label="Toggle Neural Stomp A2 Pedal" title="Bypass / Engage Neural Stomp"></button>
      </div>

      <!-- 3. DRIVE 808 (British Racing Emerald Overdrive) -->
      <div class="pedal-hole-abs" style="left:70.00%;top:37.73%;"><div id="ctrl-odDrive"></div></div>
      <div class="pedal-hole-abs" style="left:75.07%;top:37.66%;"><div id="ctrl-odTone"></div></div>
      <div class="pedal-hole-abs" style="left:80.08%;top:37.62%;"><div id="ctrl-odLevel"></div></div>
      <div class="pedal-hole-abs" style="left:74.90%;top:58.35%;">
        <button id="led-odEnabled" class="pedal-led-btn" type="button" aria-label="Toggle Drive 808 LED">
          <img src="assets/hw/led_red_off.webp?v=0aca8a286e" alt="" draggable="false" />
        </button>
      </div>
      <div class="pedal-hole-abs" style="left:75.00%;top:65.51%;">
        <button id="foot-odEnabled" class="pedal-footswitch-hit" type="button" aria-label="Toggle Overdrive 808" title="Bypass / Engage Drive 808"></button>
      </div>
    </div>
  `;

  const stageCanvas = root.querySelector('#pedalboard-stage-canvas');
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

  const ensureEngaged = (enabledParamId) => {
    const cur = ctx.state.params[enabledParamId] ?? 0;
    if (cur < 0.5) {
      ctx.setParam(enabledParamId, 1);
      k.controls.get(enabledParamId)?.setValue(1);
    }
  };

  // Since dial ticks & parameter legends are silkscreened on the 4K hardware photo, keep hideLabel: true / showTicks: false
  const knobSz = 'calc(36px * var(--amp-scale))';
  const odSz = 'calc(38px * var(--amp-scale))';

  k.createSpriteKnob(root.querySelector('#ctrl-compSustain'),  { id: 'compSustain',  label: 'SUSTAIN', sprite: 'assets/knobs/knurled_chrome.webp?v=0aca8a286e', cssSize: knobSz, hideLabel: true, showTicks: false, min: 0,   max: 1,  defaultVal: 0.45, step: 0.01, decimals: 2, onUserAdjust: () => ensureEngaged('compEnabled') });
  k.createSpriteKnob(root.querySelector('#ctrl-compBlend'),    { id: 'compBlend',    label: 'BLEND',   sprite: 'assets/knobs/knurled_chrome.webp?v=0aca8a286e', cssSize: knobSz, hideLabel: true, showTicks: false, min: 0,   max: 1,  defaultVal: 0.75, step: 0.01, decimals: 2, onUserAdjust: () => ensureEngaged('compEnabled') });
  k.createSpriteKnob(root.querySelector('#ctrl-compLevelDb'),  { id: 'compLevelDb',  label: 'LEVEL',   sprite: 'assets/knobs/knurled_chrome.webp?v=0aca8a286e', cssSize: knobSz, hideLabel: true, showTicks: false, min: -12, max: 12, defaultVal: 0,    step: 0.1,  unit: 'dB', onUserAdjust: () => ensureEngaged('compEnabled') });
  k.createSpriteKnob(root.querySelector('#ctrl-compAttackMs'), { id: 'compAttackMs', label: 'ATTACK',  sprite: 'assets/knobs/knurled_chrome.webp?v=0aca8a286e', cssSize: knobSz, hideLabel: true, showTicks: false, min: 1,   max: 50, defaultVal: 10,   step: 0.5,  unit: 'ms', onUserAdjust: () => ensureEngaged('compEnabled') });

  k.createSpriteKnob(root.querySelector('#ctrl-pedalNamDriveDb'), { id: 'pedalNamDriveDb', label: 'DRIVE', sprite: 'assets/knobs/soldano_fluted.webp?v=0aca8a286e', cssSize: knobSz, hideLabel: true, showTicks: false, min: -18, max: 18, defaultVal: 0, step: 0.1, unit: 'dB', onUserAdjust: () => ensureEngaged('pedalNamEnabled') });
  k.createHardwareSwitch(root.querySelector('#ctrl-pedalNamA2Full'), { id: 'pedalNamA2Full', label: 'A2', onText: 'FULL', offText: 'LITE', variant: 'toggle', defaultVal: 1, hideCaption: true });
  k.createSpriteKnob(root.querySelector('#ctrl-pedalNamLevelDb'), { id: 'pedalNamLevelDb', label: 'LEVEL', sprite: 'assets/knobs/soldano_fluted.webp?v=0aca8a286e', cssSize: knobSz, hideLabel: true, showTicks: false, min: -18, max: 18, defaultVal: 0, step: 0.1, unit: 'dB', onUserAdjust: () => ensureEngaged('pedalNamEnabled') });

  k.createSpriteKnob(root.querySelector('#ctrl-odDrive'), { id: 'odDrive', label: 'DRIVE', sprite: 'assets/knobs/chicken_black.webp?v=0aca8a286e', cssSize: odSz, hideLabel: true, showTicks: false, min: 0, max: 10, defaultVal: 2.8, step: 0.1, onUserAdjust: () => ensureEngaged('odEnabled') });
  k.createSpriteKnob(root.querySelector('#ctrl-odTone'),  { id: 'odTone',  label: 'TONE',  sprite: 'assets/knobs/chicken_black.webp?v=0aca8a286e', cssSize: odSz, hideLabel: true, showTicks: false, min: 0, max: 10, defaultVal: 6.0, step: 0.1, onUserAdjust: () => ensureEngaged('odEnabled') });
  k.createSpriteKnob(root.querySelector('#ctrl-odLevel'), { id: 'odLevel', label: 'LEVEL', sprite: 'assets/knobs/chicken_black.webp?v=0aca8a286e', cssSize: odSz, hideLabel: true, showTicks: false, min: 0, max: 10, defaultVal: 5.8, step: 0.1, onUserAdjust: () => ensureEngaged('odEnabled') });

  const oledGlass = root.querySelector('#btn-pedal-oled');
  const oledStateBadge = root.querySelector('#pedal-oled-state');

  const wireFootswitch = (paramId, btnId, ledId, onSprite, offSprite, onExtra = null) => {
    const btn = root.querySelector(btnId);
    const led = root.querySelector(ledId);
    const ledImg = led.querySelector('img');
    const update = (val) => {
      const on = val >= 0.5;
      led.classList.toggle('on', on);
      if (ledImg) ledImg.src = on ? onSprite : offSprite;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-pressed', String(on));
      if (onExtra) onExtra(on);
    };
    const toggle = () => {
      const cur = (ctx.state.params[paramId] || 0) >= 0.5 ? 1 : 0;
      const next = cur ? 0 : 1;
      update(next);
      ctx.setParam(paramId, next);
    };
    update(ctx.state.params[paramId] ?? (paramId === 'odEnabled' ? 1 : 0));
    btn.addEventListener('click', toggle);
    led.addEventListener('click', toggle);
    k.registerCustom(paramId, update);
  };

  wireFootswitch('compEnabled', '#foot-compEnabled', '#led-compEnabled', 'assets/hw/led_green_on.webp?v=0aca8a286e', 'assets/hw/led_green_off.webp?v=0aca8a286e');
  wireFootswitch('pedalNamEnabled', '#foot-pedalNamEnabled', '#led-pedalNamEnabled', 'assets/hw/led_red_on.webp?v=0aca8a286e', 'assets/hw/led_red_off.webp?v=0aca8a286e', (on) => {
    oledGlass.classList.toggle('bypassed', !on);
    oledStateBadge.textContent = on ? 'ACTIVE' : 'BYP';
  });
  wireFootswitch('odEnabled', '#foot-odEnabled', '#led-odEnabled', 'assets/hw/led_red_on.webp?v=0aca8a286e', 'assets/hw/led_red_off.webp?v=0aca8a286e');

  root.querySelector('#btn-load-pedal-nam').addEventListener('click', () => ctx.openVault('pedal', 'local'));
  oledGlass.addEventListener('click', () => ctx.openVault('pedal', 'local'));
  root.querySelector('#btn-pedal-vault').addEventListener('click', () => ctx.openVault('pedal', 'local'));

  root.querySelectorAll('[data-pedal-file]').forEach((chip) => {
    chip.addEventListener('click', async () => {
      await ctx.loadModel('pedal', chip.dataset.pedalFile);
      ensureEngaged('pedalNamEnabled');
    });
  });

  function updateTelemetry(tel) {
    if (!tel) return;
    root.querySelector('#comp-gr-readout').textContent = `COMP GR ${tel.compReductionDb.toFixed(1)} dB`;
    const pName = root.querySelector('#pedal-nam-name');
    const pTop = root.querySelector('#pedal-nam-topbar-name');
    const pSub = root.querySelector('#pedal-nam-sub');
    if (tel.pedal && tel.pedal.loaded) {
      pName.textContent = tel.pedal.name;
      pTop.textContent = tel.pedal.name;
      pSub.textContent = tel.pedal.slimmable
        ? (tel.pedal.a2Full ? 'NAM A2 · FULL' : 'NAM A2 · LITE')
        : (tel.pedal.architecture || 'NAM LOADED');
    } else {
      pName.textContent = 'Select Pedal .NAM...';
      pTop.textContent = 'SELECT .NAM';
      pSub.textContent = 'CLICK TO BROWSE';
    }
    root.querySelectorAll('[data-pedal-file]').forEach((chip) => {
      const match = Boolean(tel.pedal?.path && tel.pedal.path.endsWith(chip.dataset.pedalFile));
      chip.classList.toggle('active', match);
    });
  }

  return { updateTelemetry, refreshLayout: updateStageScale };
}
