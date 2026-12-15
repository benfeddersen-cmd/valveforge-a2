// MASTER EQ STAGE VIEW: 19" 2U Studio Mastering Rack with Integrated Smoked-Glass OLED
// Response Analyzer and 5 Precision Hardware Console Fader Caps riding in milled slots.

export function buildEqView(root, ctx) {
  const bands = [
    { id: 'geq80',   label: '80',   freq: 80,   xPct: 56.40 },
    { id: 'geq240',  label: '240',  freq: 240,  xPct: 63.87 },
    { id: 'geq750',  label: '750',  freq: 750,  xPct: 71.34 },
    { id: 'geq2200', label: '2.2K', freq: 2200, xPct: 78.81 },
    { id: 'geq6600', label: '6.6K', freq: 6600, xPct: 86.28 },
  ];

  root.innerHTML = `
    <div class="eq-stage-shell">
      <div class="eq-hardware-unit">
        <img class="eq-rack-bg" src="assets/stages/rack_eq.webp" alt="5-Band Studio Graphic EQ Chassis" draggable="false" />

        <!-- Recessed Smoked-Glass OLED EQ Display Overlay -->
        <div class="eq-oled-window">
          <div class="eq-oled-header">
            <span class="eq-oled-title">MASTER 5-BAND GRAPHIC EQ</span>
            <div class="eq-oled-tools">
              <div id="ctrl-geqEnabled"></div>
              <button id="btn-geq-flat" class="drawer-pill-btn" type="button">FLAT</button>
            </div>
          </div>
          <div class="eq-curve-wrap">
            <canvas id="eq-curve-canvas" width="760" height="170"></canvas>
          </div>
        </div>

        <!-- 5 Physical Console Fader Caps Seated in Recessed Faceplate Slots -->
        ${bands.map((b) => `
          <div class="eq-fader-slot-mount" id="host-fader-${b.id}" style="left:${b.xPct}%;"></div>
        `).join('')}
      </div>
    </div>
  `;

  const k = ctx.knobs;
  k.createHardwareSwitch(root.querySelector('#ctrl-geqEnabled'), {
    id: 'geqEnabled', label: 'EQ', onText: 'IN', offText: 'BYP', variant: 'toggle', defaultVal: 1, labelColor: '#cfd6e2', hideCaption: true,
  });

  const curveCanvas = root.querySelector('#eq-curve-canvas');
  const curveCtx = curveCanvas.getContext('2d');

  function drawEqCurve() {
    const cssW = Math.max(180, curveCanvas.clientWidth || 420);
    const cssH = Math.max(60, curveCanvas.clientHeight || 110);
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

    // Subtle smoked-OLED gridlines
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
    curveCtx.fillStyle = bypassed ? 'rgba(100,110,125,0.06)' : 'rgba(212, 166, 86, 0.14)';
    curveCtx.fill();
  }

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
      capSprite: 'assets/hw/fader_cap.webp',
      onUiUpdate: () => drawEqCurve(),
    });
  }

  root.querySelector('#btn-geq-flat').addEventListener('click', () => {
    for (const b of bands) {
      k.controls.get(b.id)?.setValue(0);
      ctx.setParam(b.id, 0);
    }
    drawEqCurve();
  });

  k.registerCustom('geqEnabledEqRedraw', drawEqCurve);
  requestAnimationFrame(drawEqCurve);
  return { drawEqCurve };
}
