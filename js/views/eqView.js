// MASTER EQ STAGE VIEW: Unified 16:9 4K 2U Studio Mastering Rack with metal-panel EQ IN toggle + LED + FLAT button
// strictly outside the smoked-glass analyzer window, and 5 fader caps aligned cleanly inside milled slots.

export function buildEqView(root, ctx) {
  const bands = [
    { id: 'geq80',   label: '80',   freq: 80,   xPct: 57.03 },
    { id: 'geq240',  label: '240',  freq: 240,  xPct: 63.07 },
    { id: 'geq750',  label: '750',  freq: 750,  xPct: 69.12 },
    { id: 'geq2200', label: '2.2K', freq: 2200, xPct: 75.19 },
    { id: 'geq6600', label: '6.6K', freq: 6600, xPct: 81.78 },
  ];

  root.innerHTML = `
    <div class="eq-stage-canvas" id="eq-stage-canvas">
      <img class="eq-rack-scene-img" src="assets/stages/eq_rack_scene.webp?v=edd9093f54" alt="5-Band Studio Graphic EQ Chassis" draggable="false" />

      <!-- Physical Panel Controls OUTSIDE the Analyzer Glass -->
      <div class="fx-hole-ctrl" style="left:16.38%;top:49.95%;"><div id="ctrl-geqEnabled"></div></div>
      <div class="fx-hole-ctrl" style="left:19.71%;top:49.65%;">
        <button id="led-geqEnabled" class="pedal-led-btn rack-led" type="button" aria-label="Toggle Graphic EQ Power LED">
          <img src="assets/hw/led_amber_on.webp?v=edd9093f54" alt="" draggable="false" />
        </button>
      </div>
      <div class="fx-hole-ctrl" style="left:22.62%;top:49.86%;">
        <button id="btn-geq-flat" class="eq-flat-hw-btn" type="button" aria-label="Reset EQ Flat" title="Reset All Bands to 0.0 dB"></button>
      </div>

      <!-- Recessed Smoked-Glass OLED EQ Analyzer Overlay -->
      <div class="eq-oled-window" style="left:27.50%;top:42.96%;width:22.45%;height:13.52%;">
        <div class="eq-oled-header">
          <span class="eq-oled-title">MASTER 5-BAND EQ</span>
          <span id="eq-oled-state" class="vfd-tag">ACTIVE</span>
        </div>
        <div class="eq-curve-wrap">
          <canvas id="eq-curve-canvas" width="520" height="120"></canvas>
        </div>
      </div>

      <!-- 5 Physical Console Fader Caps Seated in Calibrated Milled Slots (y: 39.35%..63.89%) -->
      ${bands.map((b) => `
        <div class="eq-fader-slot-mount" id="host-fader-${b.id}" style="left:${b.xPct}%;"></div>
      `).join('')}
    </div>
  `;

  const stageCanvas = root.querySelector('#eq-stage-canvas');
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
  const curveCanvas = root.querySelector('#eq-curve-canvas');
  const curveCtx = curveCanvas.getContext('2d');
  const eqStateTag = root.querySelector('#eq-oled-state');
  const ledBtn = root.querySelector('#led-geqEnabled');
  const ledImg = ledBtn.querySelector('img');

  const ensureEqOn = () => {
    if ((ctx.state.params.geqEnabled ?? 1) < 0.5) {
      ctx.setParam('geqEnabled', 1);
      syncEqEnableUi(1);
    }
  };

  function drawEqCurve() {
    const cssW = Math.max(120, curveCanvas.clientWidth || 250);
    const cssH = Math.max(44, curveCanvas.clientHeight || 82);
    const ss = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--res-supersample')) || 1;
    const dpr = Math.min(4, Math.max(1, (window.devicePixelRatio || 1) * ss));
    const bw = Math.round(cssW * dpr);
    const bh = Math.round(cssH * dpr);
    if (curveCanvas.width !== bw || curveCanvas.height !== bh) {
      curveCanvas.width = bw;
      curveCanvas.height = bh;
    }

    curveCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    curveCtx.clearRect(0, 0, cssW, cssH);

    curveCtx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    curveCtx.lineWidth = 1;
    for (const frac of [0.22, 0.5, 0.78]) {
      const gy = Math.round(cssH * frac) + 0.5;
      curveCtx.beginPath();
      curveCtx.moveTo(0, gy);
      curveCtx.lineTo(cssW, gy);
      curveCtx.stroke();
    }

    const gains = bands.map((b) => Number(ctx.state.params[b.id] || 0));
    const freqs = bands.map((b) => b.freq);
    const bypassed = (ctx.state.params.geqEnabled ?? 1) < 0.5;

    const minF = 30;
    const maxF = 16000;
    const points = [];
    const stepPx = Math.max(2, Math.round(cssW / 140));
    for (let px = 0; px <= cssW; px += stepPx) {
      const f = minF * Math.pow(maxF / minF, px / cssW);
      let db = 0;
      for (let b = 0; b < bands.length; b++) {
        const oct = Math.log2(f / freqs[b]);
        db += gains[b] * Math.exp(-oct * oct * 1.45);
      }
      if (bypassed) db = 0;
      const y = cssH * 0.5 - (db / 14) * (cssH * 0.42);
      points.push([px, Math.max(4, Math.min(cssH - 4, y))]);
    }

    curveCtx.beginPath();
    points.forEach(([x, y], i) => (i === 0 ? curveCtx.moveTo(x, y) : curveCtx.lineTo(x, y)));
    curveCtx.strokeStyle = bypassed ? '#5a6270' : '#d4a656';
    curveCtx.lineWidth = 2;
    curveCtx.stroke();

    curveCtx.lineTo(cssW, cssH * 0.5);
    curveCtx.lineTo(0, cssH * 0.5);
    curveCtx.closePath();
    curveCtx.fillStyle = bypassed ? 'rgba(100,110,125,0.06)' : 'rgba(212, 166, 86, 0.16)';
    curveCtx.fill();
  }

  k.createHardwareSwitch(root.querySelector('#ctrl-geqEnabled'), {
    id: 'geqEnabled', label: 'EQ', onText: 'IN', offText: 'BYP', variant: 'toggle', defaultVal: 1, hideCaption: true,
  });
  const baseGeCtrl = k.controls.get('geqEnabled');

  function syncEqEnableUi(v) {
    const on = v >= 0.5;
    baseGeCtrl?.setValue(v);
    ledBtn.classList.toggle('on', on);
    if (ledImg) ledImg.src = on ? 'assets/hw/led_amber_on.webp?v=edd9093f54' : 'assets/hw/led_amber_off.webp?v=edd9093f54';
    eqStateTag.textContent = on ? 'ACTIVE' : 'BYPASSED';
    drawEqCurve();
  }

  ledBtn.addEventListener('click', () => {
    const next = (ctx.state.params.geqEnabled ?? 1) >= 0.5 ? 0 : 1;
    syncEqEnableUi(next);
    ctx.setParam('geqEnabled', next);
  });

  k.registerCustom('geqEnabled', syncEqEnableUi);

  for (const b of bands) {
    k.createHardwareFader(root.querySelector(`#host-fader-${b.id}`), {
      id: b.id,
      label: b.label,
      min: -12,
      max: 12,
      defaultVal: 0,
      step: 0.1,
      unit: 'dB',
      decimals: 1,
      capSprite: 'assets/hw/fader_cap.webp?v=edd9093f54',
      onUiUpdate: () => drawEqCurve(),
      onUserAdjust: ensureEqOn,
    });
  }

  root.querySelector('#btn-geq-flat').addEventListener('click', () => {
    ensureEqOn();
    for (const b of bands) {
      k.controls.get(b.id)?.setValue(0);
      ctx.setParam(b.id, 0);
    }
    drawEqCurve();
  });

  syncEqEnableUi(ctx.state.params.geqEnabled ?? 1);
  requestAnimationFrame(drawEqCurve);
  return { drawEqCurve, refreshLayout: () => { updateStageScale(); drawEqCurve(); } };
}
