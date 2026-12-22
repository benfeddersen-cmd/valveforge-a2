// Authentic Two-Rock Silver Sterling Signature (SSS) Front-Panel Interactive Overlay
// Exact coordinates locked to scratch/master_tworock_assets.py SPECS['tworock_sss'].

import { ALL_CUSTOM_PLATE_CLASSES } from './ampSkinLayouts.js?v=c06bd7dc7a';

export const TR_SXS_PLATE = {
  left: 14.31,
  top: 21.74,
  width: 70.95,
  height: 13.91,
};

function toStage(uPct, vPct) {
  return {
    leftPct: TR_SXS_PLATE.left + (uPct / 100) * TR_SXS_PLATE.width,
    topPct: TR_SXS_PLATE.top + (vPct / 100) * TR_SXS_PLATE.height,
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

export function renderTrSxsFaceplate({ plateOverlay, jacksLayer, cableEl, k, ctx, prefix, isDual }) {
  plateOverlay.classList.remove(...ALL_CUSTOM_PLATE_CLASSES);
  plateOverlay.classList.add('trsxs-custom-plate');
  plateOverlay.style.left = `${TR_SXS_PLATE.left}%`;
  plateOverlay.style.top = `${TR_SXS_PLATE.top}%`;
  plateOverlay.style.width = `${TR_SXS_PLATE.width}%`;
  plateOverlay.style.height = `${TR_SXS_PLATE.height}%`;
  plateOverlay.style.padding = '0';
  plateOverlay.style.display = 'block';
  plateOverlay.innerHTML = '';

  const jackPt = toStage(4.6, 58.0);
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
      syncTrSxsIndicators();
    });
    return { btn, img, paramId, invertVisual };
  };

  const toggles = [
    makeToggle('btn-trsxs-fet',    11.4, 19.5, 'trSxsFet',    'FET Input Boost'),
    makeToggle('btn-trsxs-eq',     17.5, 19.5, 'trSxsEqMode', 'EQ1 (Up) / EQ2 (Down)', true),
    makeToggle('btn-trsxs-bright', 23.6, 19.5, 'trSxsBright', 'Bright Switch'),
    makeToggle('btn-trsxs-mid',    29.7, 19.5, 'trSxsMidSw',  'Mid Shift'),
    makeToggle('btn-trsxs-deep',   35.8, 19.5, 'trSxsDeepSw', 'Deep Shift'),
    makeToggle('btn-trsxs-bypass', 41.9, 19.5, 'trSxsBypass', 'Tone Stack Bypass'),
  ];

  const knobHosts = [];
  const knobDefs = [
    { id: 'trSxsFetLevel',  label: 'FET Level',     u: 11.4, def: 6.0 },
    { id: 'trSxsGain',      label: 'Gain',          u: 17.5, def: 3.5 },
    { id: 'trSxsTreble',    label: 'Treble',        u: 23.6, def: 6.0 },
    { id: 'trSxsMiddle',    label: 'Middle',        u: 29.7, def: 4.0 },
    { id: 'trSxsBass',      label: 'Bass',          u: 35.8, def: 4.0 },
    { id: 'trSxsHighCut',   label: 'Hi Cut',        u: 41.9, def: 0.0 },
    { id: 'trSxsLowCut',    label: 'Lo Cut',        u: 48.0, def: 0.0 },
    { id: 'trSxsRevSend',   label: 'Reverb Send',   u: 54.1, def: 0.0 },
    { id: 'trSxsRevReturn', label: 'Reverb Return', u: 60.2, def: 4.0 },
    { id: 'trSxsMaster',    label: 'Master',        u: 66.3, def: 8.0 },
    { id: 'trSxsPresence',  label: 'Presence',      u: 72.4, def: 0.0 },
  ];
  for (const kd of knobDefs) {
    const host = placeAt(plateOverlay, kd.u, 65.0, 'tr-abs-control tr-knob-host');
    host.dataset.pid = kd.id;
    k.createSpriteKnob(host, {
      id: kd.id,
      label: kd.label,
      sprite: 'assets/knobs/tworock_silver.webp?v=c06bd7dc7a',
      sizePx: 33,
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

  const pwrHost = placeAt(plateOverlay, 91.8, 55.0, 'tr-abs-control');
  const pwrBtn = document.createElement('button');
  pwrBtn.type = 'button';
  pwrBtn.id = 'btn-trsxs-power';
  pwrBtn.className = 'tr-power-toggle-btn';
  pwrBtn.setAttribute('aria-label', 'Toggle NAM A2 Full / Lite');
  const pwrImg = document.createElement('img');
  pwrImg.src = 'assets/hw/toggle_up.webp?v=c06bd7dc7a';
  pwrImg.alt = 'Power';
  pwrImg.draggable = false;
  pwrBtn.appendChild(pwrImg);
  pwrHost.appendChild(pwrBtn);
  pwrBtn.addEventListener('click', () => {
    const key = `${prefix}A2Full`;
    ctx.setParam(key, (ctx.state.params[key] ?? 1) >= 0.5 ? 0 : 1);
    syncTrSxsIndicators();
  });

  const jewelHost = placeAt(plateOverlay, 96.3, 55.0, 'tr-abs-control');
  const jewelBtn = document.createElement('button');
  jewelBtn.type = 'button';
  jewelBtn.id = 'btn-trsxs-jewel';
  jewelBtn.className = 'tr-jewel-btn';
  jewelBtn.setAttribute('aria-label', 'Toggle NAM A2 Full / Lite');
  jewelBtn.innerHTML = `<img class="pilot-jewel-sprite jewel-blue" src="assets/hw/jewel_blue.webp?v=c06bd7dc7a" alt="A2 Power" draggable="false" />`;
  jewelHost.appendChild(jewelBtn);
  jewelBtn.addEventListener('click', () => {
    const key = `${prefix}A2Full`;
    ctx.setParam(key, (ctx.state.params[key] ?? 1) >= 0.5 ? 0 : 1);
    syncTrSxsIndicators();
  });

  if (isDual) {
    const panHost = placeAt(plateOverlay, 96.3, 84.0, 'tr-abs-control tr-knob-host');
    k.createSpriteKnob(panHost, {
      id: `${prefix}Pan`,
      label: `PAN ${prefix === 'ampB' ? 'B' : 'A'}`,
      sprite: 'assets/knobs/tworock_silver.webp?v=c06bd7dc7a',
      sizePx: 14,
      showTicks: false,
      hideLabel: true,
      min: -1,
      max: 1,
      defaultVal: prefix === 'ampB' ? 0.75 : -0.75,
      step: 0.01,
      decimals: 2,
    });
  }

  function syncTrSxsIndicators() {
    if (!plateOverlay.classList.contains('trsxs-custom-plate')) return;
    const p = ctx.state.params;
    const fetOn = (p.trSxsFet ?? 0) >= 0.5;
    const isFull = (p[`${prefix}A2Full`] ?? 1) >= 0.5;

    toggles.forEach((t) => {
      const on = (p[t.paramId] ?? 0) >= 0.5;
      const up = t.invertVisual ? !on : on;
      t.img.src = up ? 'assets/hw/toggle_up.webp?v=c06bd7dc7a' : 'assets/hw/toggle_down.webp?v=c06bd7dc7a';
      t.btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });

    pwrImg.src = isFull ? 'assets/hw/toggle_up.webp?v=c06bd7dc7a' : 'assets/hw/toggle_down.webp?v=c06bd7dc7a';
    jewelBtn.classList.toggle('is-lite', !isFull);
    jewelBtn.title = isFull ? 'NAM A2 Mode: FULL (click for LITE)' : 'NAM A2 Mode: LITE (click for FULL)';

    knobHosts.forEach((host) => {
      if (host.dataset.pid === 'trSxsFetLevel') {
        host.classList.toggle('tr-knob-muted', !fetOn);
        host.classList.toggle('tr-knob-accent', fetOn);
      }
    });
  }

  ['trSxsFet', 'trSxsEqMode', 'trSxsBright', 'trSxsMidSw', 'trSxsDeepSw', 'trSxsBypass', `${prefix}A2Full`].forEach((id) => {
    k.registerCustom(id, () => syncTrSxsIndicators());
  });

  k.applyAll(ctx.state.params);
  syncTrSxsIndicators();
  return { syncTrSxsIndicators };
}
