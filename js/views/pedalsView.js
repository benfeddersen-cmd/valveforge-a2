// PEDALBOARD STAGE VIEW: Physical anodized pedalboard + 3 blank metallic stompboxes
// with real OLED glass readout, hardware LEDs, 3PDT footswitches, and outward pancake patch bridges.

export function buildPedalsView(root, ctx) {
  root.innerHTML = `
    <div class="pedalboard-stage">
      <img class="pedalboard-bg-img" src="assets/stages/pedalboard.webp" alt="" draggable="false" />

      <!-- Calm Non-Intrusive Top Selector Strip for Neural Capture Stomp -->
      <div class="pedalboard-topbar">
        <span class="pedalboard-topbar-title">PRE-AMP PEDALBOARD · 48 kHz</span>
        <div class="pedal-model-chip-row">
          <button id="btn-load-pedal-nam" class="pedal-chip-btn" type="button" title="Browse Local Pedal .NAM Captures">
            <span id="pedal-nam-topbar-name">SELECT .NAM</span>
          </button>
          <button class="pedal-chip-btn" data-pedal-file="pedal-klon-centaur-a2.nam" type="button">KLON A2</button>
          <button class="pedal-chip-btn" data-pedal-file="pedal-ts9-drive-a2.nam" type="button">TS9 A2</button>
          <button id="btn-pedal-vault" class="pedal-chip-btn" type="button">VAULT</button>
        </div>
      </div>

      <div class="pedalboard-deck">
        <!-- 1. OPTO-COMP (Sapphire Die-Cast) -->
        <article class="pedal-unit" id="pedal-comp">
          <img class="pedal-body-img" src="assets/pedals/pedal_comp.webp" alt="Opto Compressor Pedal" draggable="false" />

          <div class="pedal-hole-abs" style="left:25.7%;top:18.3%;">
            <div id="ctrl-compSustain"></div>
          </div>
          <div class="pedal-hole-abs" style="left:50.0%;top:18.3%;">
            <div id="ctrl-compBlend"></div>
          </div>
          <div class="pedal-hole-abs" style="left:74.1%;top:18.3%;">
            <div id="ctrl-compLevelDb"></div>
          </div>

          <div class="pedal-hole-abs" style="left:50.5%;top:42.6%;">
            <span id="led-compEnabled" class="pedal-led-btn"><img src="assets/hw/led_red_off.webp" alt="" draggable="false" /></span>
          </div>

          <div class="pedal-hole-abs" style="left:50.0%;top:57.5%;">
            <div id="ctrl-compAttackMs"></div>
          </div>

          <div class="pedal-silkscreen-title" style="top:65.5%;color:#dce8fc;text-shadow:0 1px 2px rgba(0,0,0,0.85);">OPTO-COMP</div>
          <div id="comp-gr-readout" class="pedal-silkscreen-sub" style="top:69.5%;color:#b4caf2;">GR: 0.0 dB</div>

          <div class="pedal-hole-abs" style="left:50.0%;top:77.0%;">
            <button id="foot-compEnabled" class="pedal-footswitch-btn" type="button" aria-label="Toggle Opto Compressor">
              <img src="assets/hw/footswitch_3pdt.webp" alt="" draggable="false" />
            </button>
          </div>
        </article>

        <!-- Pancake Patch Cable Bridge 1 (Comp 61.9% -> NAM 69.2%) -->
        <div class="pedal-patch-bridge bridge-1" aria-hidden="true">
          <img src="assets/hw/patch_cable.webp" alt="" draggable="false" />
        </div>

        <!-- 2. NEURAL STOMP A2 (CNC Titanium + Smoked OLED Screen) -->
        <article class="pedal-unit" id="pedal-nam">
          <img class="pedal-body-img" src="assets/pedals/pedal_nam.webp" alt="Neural Stomp A2 Pedal" draggable="false" />

          <div class="pedal-oled-glass" id="btn-pedal-oled" style="left:18.5%;width:63%;top:11.5%;height:25.5%;" title="Click to load Neural Stomp .NAM model">
            <span class="pedal-oled-brand">NEURAL A2 STOMP</span>
            <span id="pedal-nam-name" class="pedal-oled-title">Select Pedal .NAM...</span>
            <span id="pedal-nam-sub" class="pedal-oled-sub">A2-FULL · READY</span>
          </div>

          <div class="pedal-hole-abs" style="left:26.5%;top:49.8%;">
            <div id="ctrl-pedalNamDriveDb"></div>
          </div>
          <div class="pedal-hole-abs" style="left:49.8%;top:49.8%;">
            <div id="ctrl-pedalNamA2Full"></div>
          </div>
          <div class="pedal-hole-abs" style="left:73.2%;top:49.9%;">
            <div id="ctrl-pedalNamLevelDb"></div>
          </div>

          <div class="pedal-silkscreen-title" style="top:61.5%;color:#e3e7ee;text-shadow:0 1px 2px rgba(0,0,0,0.85);">NEURAL STOMP</div>

          <div class="pedal-hole-abs" style="left:50.0%;top:70.6%;">
            <span id="led-pedalNamEnabled" class="pedal-led-btn"><img src="assets/hw/led_red_off.webp" alt="" draggable="false" /></span>
          </div>

          <div class="pedal-hole-abs" style="left:49.2%;top:84.6%;">
            <button id="foot-pedalNamEnabled" class="pedal-footswitch-btn" type="button" aria-label="Toggle Neural Stomp A2 Pedal">
              <img src="assets/hw/footswitch_3pdt.webp" alt="" draggable="false" />
            </button>
          </div>
        </article>

        <!-- Pancake Patch Cable Bridge 2 (NAM 69.2% -> OD 57.8%) -->
        <div class="pedal-patch-bridge bridge-2" aria-hidden="true">
          <img src="assets/hw/patch_cable.webp" alt="" draggable="false" />
        </div>

        <!-- 3. OVERDRIVE 808 (Metallic Emerald Die-Cast) -->
        <article class="pedal-unit" id="pedal-od">
          <img class="pedal-body-img" src="assets/pedals/pedal_od.webp" alt="Overdrive 808 Pedal" draggable="false" />

          <div class="pedal-hole-abs" style="left:25.7%;top:16.4%;">
            <div id="ctrl-odDrive"></div>
          </div>
          <div class="pedal-hole-abs" style="left:49.3%;top:16.4%;">
            <div id="ctrl-odTone"></div>
          </div>
          <div class="pedal-hole-abs" style="left:73.0%;top:16.5%;">
            <div id="ctrl-odLevel"></div>
          </div>

          <div class="pedal-hole-abs" style="left:50.7%;top:39.2%;">
            <span id="led-odEnabled" class="pedal-led-btn on"><img src="assets/hw/led_red_on.webp" alt="" draggable="false" /></span>
          </div>

          <div class="pedal-silkscreen-title" style="top:54.5%;color:#ecfff4;text-shadow:0 1px 2px rgba(0,0,0,0.85);">DRIVE 808</div>
          <div class="pedal-silkscreen-sub" style="top:59.0%;color:#bde8cd;">2X OVERSAMPLED</div>

          <div class="pedal-hole-abs" style="left:49.8%;top:73.2%;">
            <button id="foot-odEnabled" class="pedal-footswitch-btn" type="button" aria-label="Toggle Overdrive 808">
              <img src="assets/hw/footswitch_3pdt.webp" alt="" draggable="false" />
            </button>
          </div>
        </article>
      </div>
    </div>
  `;

  const k = ctx.knobs;

  k.createSpriteKnob(root.querySelector('#ctrl-compSustain'), { id: 'compSustain', label: 'SUSTAIN', sprite: 'assets/knobs/knurled_chrome.webp', cssSize: 'calc(47px * var(--s))', showTicks: true, tickColor: 'rgba(220,235,255,0.38)', min: 0, max: 1, defaultVal: 0.45, step: 0.01, decimals: 2, labelColor: '#e8effc' });
  k.createSpriteKnob(root.querySelector('#ctrl-compBlend'),   { id: 'compBlend',   label: 'BLEND',   sprite: 'assets/knobs/knurled_chrome.webp', cssSize: 'calc(47px * var(--s))', showTicks: true, tickColor: 'rgba(220,235,255,0.38)', min: 0, max: 1, defaultVal: 0.75, step: 0.01, decimals: 2, labelColor: '#e8effc' });
  k.createSpriteKnob(root.querySelector('#ctrl-compLevelDb'), { id: 'compLevelDb', label: 'LEVEL',   sprite: 'assets/knobs/knurled_chrome.webp', cssSize: 'calc(47px * var(--s))', showTicks: true, tickColor: 'rgba(220,235,255,0.38)', min: -12, max: 12, defaultVal: 0, step: 0.1, unit: 'dB', labelColor: '#e8effc' });
  k.createSpriteKnob(root.querySelector('#ctrl-compAttackMs'),{ id: 'compAttackMs',label: 'ATTACK',  sprite: 'assets/knobs/knurled_chrome.webp', cssSize: 'calc(32px * var(--s))', showTicks: true, tickColor: 'rgba(220,235,255,0.34)', min: 1, max: 50, defaultVal: 10, step: 0.5, unit: 'ms', labelColor: '#d0def8' });

  k.createSpriteKnob(root.querySelector('#ctrl-pedalNamDriveDb'), { id: 'pedalNamDriveDb', label: 'DRIVE', sprite: 'assets/knobs/soldano_fluted.webp', cssSize: 'calc(47px * var(--s))', showTicks: true, tickColor: 'rgba(235,240,248,0.38)', min: -18, max: 18, defaultVal: 0, step: 0.1, unit: 'dB', labelColor: '#e7eaf0' });
  k.createHardwareSwitch(root.querySelector('#ctrl-pedalNamA2Full'), { id: 'pedalNamA2Full', label: 'A2', onText: 'FULL', offText: 'LITE', variant: 'toggle', defaultVal: 1, labelColor: '#d9dde6', hideCaption: true });
  k.createSpriteKnob(root.querySelector('#ctrl-pedalNamLevelDb'), { id: 'pedalNamLevelDb', label: 'LEVEL', sprite: 'assets/knobs/soldano_fluted.webp', cssSize: 'calc(47px * var(--s))', showTicks: true, tickColor: 'rgba(235,240,248,0.38)', min: -18, max: 18, defaultVal: 0, step: 0.1, unit: 'dB', labelColor: '#e7eaf0' });

  k.createSpriteKnob(root.querySelector('#ctrl-odDrive'), { id: 'odDrive', label: 'DRIVE', sprite: 'assets/knobs/chicken_black.webp', cssSize: 'calc(46px * var(--s))', showTicks: true, tickColor: 'rgba(235,255,240,0.42)', min: 0, max: 10, defaultVal: 2.8, step: 0.1, labelColor: '#f1fff6' });
  k.createSpriteKnob(root.querySelector('#ctrl-odTone'),  { id: 'odTone',  label: 'TONE',  sprite: 'assets/knobs/chicken_black.webp', cssSize: 'calc(46px * var(--s))', showTicks: true, tickColor: 'rgba(235,255,240,0.42)', min: 0, max: 10, defaultVal: 6.0, step: 0.1, labelColor: '#f1fff6' });
  k.createSpriteKnob(root.querySelector('#ctrl-odLevel'), { id: 'odLevel', label: 'LEVEL', sprite: 'assets/knobs/chicken_black.webp', cssSize: 'calc(46px * var(--s))', showTicks: true, tickColor: 'rgba(235,255,240,0.42)', min: 0, max: 10, defaultVal: 5.8, step: 0.1, labelColor: '#f1fff6' });

  const wireFootswitch = (paramId, btnId, ledId) => {
    const btn = root.querySelector(btnId);
    const led = root.querySelector(ledId);
    const ledImg = led.querySelector('img');
    const update = (val) => {
      const on = val >= 0.5;
      led.classList.toggle('on', on);
      if (ledImg) ledImg.src = on ? 'assets/hw/led_red_on.webp' : 'assets/hw/led_red_off.webp';
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-pressed', String(on));
    };
    update(ctx.state.params[paramId] ?? (paramId === 'odEnabled' ? 1 : 0));
    btn.addEventListener('click', () => {
      const cur = (ctx.state.params[paramId] || 0) >= 0.5 ? 1 : 0;
      const next = cur ? 0 : 1;
      update(next);
      ctx.setParam(paramId, next);
    });
    k.registerCustom(paramId, update);
  };

  wireFootswitch('compEnabled', '#foot-compEnabled', '#led-compEnabled');
  wireFootswitch('pedalNamEnabled', '#foot-pedalNamEnabled', '#led-pedalNamEnabled');
  wireFootswitch('odEnabled', '#foot-odEnabled', '#led-odEnabled');

  root.querySelector('#btn-load-pedal-nam').addEventListener('click', () => ctx.openVault('pedal', 'local'));
  root.querySelector('#btn-pedal-oled').addEventListener('click', () => ctx.openVault('pedal', 'local'));
  root.querySelector('#btn-pedal-vault').addEventListener('click', () => ctx.openVault('pedal', 'local'));

  root.querySelectorAll('[data-pedal-file]').forEach((chip) => {
    chip.addEventListener('click', async () => {
      await ctx.loadModel('pedal', chip.dataset.pedalFile);
      ctx.setParam('pedalNamEnabled', 1);
      k.controls.get('pedalNamEnabled')?.setValue(1);
    });
  });

  function updateTelemetry(tel) {
    if (!tel) return;
    root.querySelector('#comp-gr-readout').textContent = `GR: ${tel.compReductionDb.toFixed(1)} dB`;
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

  return { updateTelemetry };
}
