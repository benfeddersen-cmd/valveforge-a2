// Authentic Two-Rock Classic Reverb Signature Front-Panel Interactive Overlay
// Exact coordinates locked to scratch/master_tworock_assets.py SPECS['tworock_classic'].

import { ALL_CUSTOM_PLATE_CLASSES } from './ampSkinLayouts.js?v=c06bd7dc7a';

export const TR_CRS_PLATE = {
  left: 14.29,
  top: 21.8,
  width: 71.04,
  height: 14.0,
};

function toStage(uPct, vPct) {
  return {
    leftPct: TR_CRS_PLATE.left + (uPct / 100) * TR_CRS_PLATE.width,
    topPct: TR_CRS_PLATE.top + (vPct / 100) * TR_CRS_PLATE.height,
  };
}

function placeAt(parent, uPct, vPct, className = 'tr-abs-control') {
  const el = document.createElement('div');
  el.className = className;
  el.style.left = `${uPct.toFixed(2)}%`;
  el.style.top = `${vPct.toFixed(2)}%`;
  parent.appendChild(el);
  return el;
}

export function renderTrCrsFaceplate({ plateOverlay, jacksLayer, cableEl, k, ctx, prefix, isDual }) {
  plateOverlay.classList.remove(...ALL_CUSTOM_PLATE_CLASSES);
  plateOverlay.classList.add('trcrs-custom-plate');
  plateOverlay.style.left = `${TR_CRS_PLATE.left}%`;
  plateOverlay.style.top = `${TR_CRS_PLATE.top}%`;
  plateOverlay.style.width = `${TR_CRS_PLATE.width}%`;
  plateOverlay.style.height = `${TR_CRS_PLATE.height}%`;
  plateOverlay.style.padding = '0';
  plateOverlay.style.display = 'block';
  plateOverlay.innerHTML = '';

  const jackPt = toStage(5.2, 57.5);
  jacksLayer.style.pointerEvents = 'none';
  jacksLayer.innerHTML = `
    <div class="amp-jack-socket active" style="left:${jackPt.leftPct.toFixed(2)}%;top:${jackPt.topPct.toFixed(2)}%;">
      <img src="assets/hw/jack_socket.webp?v=c06bd7dc7a" alt="" draggable="false" />
    </div>
  `;
  const cableImg = cableEl.querySelector('img');
  if (cableImg && !cableImg.getAttribute('src')?.endsWith('assets/hw/cable_plug_left.webp?v=c06bd7dc7a')) {
    cableImg.src = 'assets/hw/cable_plug_left.webp?v=c06bd7dc7a';
  }
  cableEl.style.left = `${jackPt.leftPct.toFixed(2)}%`;
  cableEl.style.top = `${jackPt.topPct.toFixed(2)}%`;
  cableEl.classList.remove('flip-x');
  cableEl.style.transform = 'translate(-49.9%, -5.04%)';

  const makeToggle = (id, u, v, paramId, label, invertVisual = false) => {
    const host = placeAt(plateOverlay, u, v, 'tr-abs-control');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = id;
    btn.className = 'tr-mini-toggle-btn';
    btn.setAttribute('aria-label', label);
    btn.title = label;
    const img = document.createElement('img');
    img.src = 'assets/hw/toggle_down.webp?v=c06bd7dc7a';
    img.alt = label;
    img.draggable = false;
    btn.appendChild(img);
    host.appendChild(btn);
    btn.addEventListener('click', () => {
      const cur = (ctx.state.params[paramId] ?? 0) >= 0.5 ? 1 : 0;
      ctx.setParam(paramId, cur ? 0 : 1);
      syncTrCrsIndicators();
    });
    return { btn, img, paramId, invertVisual };
  };

  const toggles = [
    makeToggle('btn-trcrs-fet',    12.6, 19.5, 'trCrsFet',    'FET Input Boost'),
    makeToggle('btn-trcrs-bright', 20.1, 19.5, 'trCrsBright', 'Bright Switch'),
    makeToggle('btn-trcrs-mid',    27.6, 19.5, 'trCrsMidSw',  'Mid Shift'),
    makeToggle('btn-trcrs-deep',   35.1, 19.5, 'trCrsDeepSw', 'Deep Shift'),
    makeToggle('btn-trcrs-eq',     42.6, 19.5, 'trCrsEqMode', 'EQ1 (Up) / EQ2 (Down)', true),
    makeToggle('btn-trcrs-bypass', 57.6, 19.5, 'trCrsBypass', 'Tone Stack Bypass'),
  ];

  // 3-way GAIN ST toggle (0=Low, 1=Mid, 2=High)
  const gsHost = placeAt(plateOverlay, 50.1, 19.5, 'tr-abs-control');
  const gsBtn = document.createElement('button');
  gsBtn.type = 'button';
  gsBtn.id = 'btn-trcrs-gs';
  gsBtn.className = 'tr-mini-toggle-btn';
  gsBtn.setAttribute('aria-label', 'Gain Structure (Low / Mid / High)');
  const gsImg = document.createElement('img');
  gsImg.src = 'assets/hw/toggle_up.webp?v=c06bd7dc7a';
  gsImg.alt = 'Gain Structure';
  gsImg.draggable = false;
  gsBtn.appendChild(gsImg);
  gsHost.appendChild(gsBtn);
  gsBtn.addEventListener('click', () => {
    const cur = Math.max(0, Math.min(2, Math.round(ctx.state.params.trCrsGainStruct ?? 1)));
    ctx.setParam('trCrsGainStruct', (cur + 1) % 3);
    syncTrCrsIndicators();
  });

  const knobHosts = [];
  const knobDefs = [
    { id: 'trCrsFetGain',   label: 'FET Gain',      u: 12.6, def: 6.5 },
    { id: 'trCrsTreble',    label: 'Treble',        u: 20.1, def: 6.5 },
    { id: 'trCrsMiddle',    label: 'Middle',        u: 27.6, def: 6.0 },
    { id: 'trCrsBass',      label: 'Bass',          u: 35.1, def: 3.0 },
    { id: 'trCrsGain',      label: 'Gain',          u: 42.6, def: 4.0 },
    { id: 'trCrsMaster',    label: 'Master',        u: 50.1, def: 6.0 },
    { id: 'trCrsRevSend',   label: 'Reverb Send',   u: 57.6, def: 0.0 },
    { id: 'trCrsRevReturn', label: 'Reverb Return', u: 65.1, def: 4.0 },
    { id: 'trCrsContour',   label: 'Contour',       u: 72.6, def: 6.0 },
  ];
  for (const kd of knobDefs) {
    const host = placeAt(plateOverlay, kd.u, 65.0, 'tr-abs-control tr-knob-host');
    host.dataset.pid = kd.id;
    k.createSpriteKnob(host, {
      id: kd.id,
      label: kd.label,
      sprite: 'assets/knobs/tworock_silver.webp?v=c06bd7dc7a',
      sizePx: 38,
      showTicks: false,
      hideLabel: true,
      min: 0,
      max: 10,
      defaultVal: ctx.state.params[kd.id] ?? kd.def,
      step: 0.1,
      decimals: 1,
    });
    knobHosts.push(host);
  }

  // ON / STANDBY switch + clickable blue pilot jewel
  const pwrHost = placeAt(plateOverlay, 91.6, 55.0, 'tr-abs-control');
  const pwrBtn = document.createElement('button');
  pwrBtn.type = 'button';
  pwrBtn.id = 'btn-trcrs-power';
  pwrBtn.className = 'tr-power-toggle-btn';
  pwrBtn.setAttribute('aria-label', 'Power / WaveNet Capture Status');
  const pwrImg = document.createElement('img');
  pwrImg.src = 'assets/hw/toggle_up.webp?v=c06bd7dc7a';
  pwrImg.alt = 'Power';
  pwrImg.draggable = false;
  pwrBtn.appendChild(pwrImg);
  pwrHost.appendChild(pwrBtn);
  pwrBtn.addEventListener('click', () => {
    const key = `${prefix}A2Full`;
    ctx.setParam(key, (ctx.state.params[key] ?? 1) >= 0.5 ? 0 : 1);
    syncTrCrsIndicators();
  });

  const jewelHost = placeAt(plateOverlay, 96.2, 55.0, 'tr-abs-control');
  const jewelBtn = document.createElement('button');
  jewelBtn.type = 'button';
  jewelBtn.id = 'btn-trcrs-jewel';
  jewelBtn.className = 'tr-jewel-btn';
  jewelBtn.setAttribute('aria-label', 'Pilot Jewel');
  jewelBtn.innerHTML = `<img class="pilot-jewel-sprite jewel-blue" src="assets/hw/jewel_blue.webp?v=c06bd7dc7a" alt="Power" draggable="false" />`;
  jewelHost.appendChild(jewelBtn);
  jewelBtn.addEventListener('click', () => {
    const key = `${prefix}A2Full`;
    ctx.setParam(key, (ctx.state.params[key] ?? 1) >= 0.5 ? 0 : 1);
    syncTrCrsIndicators();
  });

  if (isDual) {
    const panHost = placeAt(plateOverlay, 96.2, 84.0, 'tr-abs-control tr-knob-host');
    k.createSpriteKnob(panHost, {
      id: `${prefix}Pan`,
      label: `PAN ${prefix === 'ampB' ? 'B' : 'A'}`,
      sprite: 'assets/knobs/tworock_silver.webp?v=c06bd7dc7a',
      sizePx: 15,
      showTicks: false,
      hideLabel: true,
      min: -1,
      max: 1,
      defaultVal: prefix === 'ampB' ? 0.75 : -0.75,
      step: 0.01,
      decimals: 2,
    });
  }

  function syncTrCrsIndicators() {
    if (!plateOverlay.classList.contains('trcrs-custom-plate')) return;
    const p = ctx.state.params;
    const fetOn = (p.trCrsFet ?? 0) >= 0.5;
    const gs = Math.max(0, Math.min(2, Math.round(p.trCrsGainStruct ?? 1)));
    const isFull = (p[`${prefix}A2Full`] ?? 1) >= 0.5;

    toggles.forEach((t) => {
      const on = (p[t.paramId] ?? 0) >= 0.5;
      const up = t.invertVisual ? !on : on;
      t.img.src = up ? 'assets/hw/toggle_up.webp?v=c06bd7dc7a' : 'assets/hw/toggle_down.webp?v=c06bd7dc7a';
      t.btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });

    gsBtn.classList.toggle('tr-gs-mid', gs === 1);
    gsImg.src = gs === 0 ? 'assets/hw/toggle_down.webp?v=c06bd7dc7a' : 'assets/hw/toggle_up.webp?v=c06bd7dc7a';
    gsBtn.title = `Gain Structure: ${['LOW', 'MID', 'HIGH'][gs]} (click to cycle)`;

    pwrImg.src = isFull ? 'assets/hw/toggle_up.webp?v=c06bd7dc7a' : 'assets/hw/toggle_down.webp?v=c06bd7dc7a';
    jewelBtn.classList.toggle('is-lite', !isFull);
    jewelBtn.title = 'Two-Rock Classic Reverb Signature (NAM WaveNet DI)';

    knobHosts.forEach((host) => {
      if (host.dataset.pid === 'trCrsFetGain') {
        host.classList.toggle('tr-knob-muted', !fetOn);
        host.classList.toggle('tr-knob-accent', fetOn);
      }
    });
  }

  ['trCrsFet', 'trCrsBright', 'trCrsMidSw', 'trCrsDeepSw', 'trCrsEqMode', 'trCrsGainStruct', 'trCrsBypass', `${prefix}A2Full`].forEach((id) => {
    k.registerCustom(id, () => syncTrCrsIndicators());
  });

  k.applyAll(ctx.state.params);
  syncTrCrsIndicators();
  return { syncTrCrsIndicators };
}
