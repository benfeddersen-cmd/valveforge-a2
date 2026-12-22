// Authentic Two-Rock TS1 / OD50 2-Channel Front-Panel Interactive Overlay
// Exact coordinates locked to scratch/master_tworock_assets.py SPECS['tworock_ts1'].

import { ALL_CUSTOM_PLATE_CLASSES } from './ampSkinLayouts.js?v=edd9093f54';

export const TR_TS1_PLATE = {
  left: 14.31,
  top: 21.74,
  width: 70.95,
  height: 13.91,
};

function toStage(uPct, vPct) {
  return {
    leftPct: TR_TS1_PLATE.left + (uPct / 100) * TR_TS1_PLATE.width,
    topPct: TR_TS1_PLATE.top + (vPct / 100) * TR_TS1_PLATE.height,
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

export function renderTrTs1Faceplate({ plateOverlay, jacksLayer, cableEl, k, ctx, prefix, isDual }) {
  plateOverlay.classList.remove(...ALL_CUSTOM_PLATE_CLASSES);
  plateOverlay.classList.add('trts1-custom-plate');
  plateOverlay.style.left = `${TR_TS1_PLATE.left}%`;
  plateOverlay.style.top = `${TR_TS1_PLATE.top}%`;
  plateOverlay.style.width = `${TR_TS1_PLATE.width}%`;
  plateOverlay.style.height = `${TR_TS1_PLATE.height}%`;
  plateOverlay.style.padding = '0';
  plateOverlay.style.display = 'block';
  plateOverlay.innerHTML = '';

  const jackPt = toStage(5.2, 57.5);
  jacksLayer.style.pointerEvents = 'none';
  jacksLayer.innerHTML = `
    <div class="amp-jack-socket active" style="left:${jackPt.leftPct.toFixed(2)}%;top:${jackPt.topPct.toFixed(2)}%;">
      <img src="assets/hw/jack_socket.webp?v=edd9093f54" alt="" draggable="false" />
    </div>
  `;
  const cableImg = cableEl.querySelector('img');
  if (cableImg && !cableImg.getAttribute('src')?.endsWith('assets/hw/cable_plug_left.webp?v=edd9093f54')) {
    cableImg.src = 'assets/hw/cable_plug_left.webp?v=edd9093f54';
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
    img.src = 'assets/hw/toggle_down.webp?v=edd9093f54';
    img.alt = label;
    img.draggable = false;
    btn.appendChild(img);
    host.appendChild(btn);
    btn.addEventListener('click', () => {
      const cur = (ctx.state.params[paramId] ?? 0) >= 0.5 ? 1 : 0;
      ctx.setParam(paramId, cur ? 0 : 1);
      syncTrTs1Indicators();
    });
    return { btn, img, paramId, invertVisual };
  };

  const toggles = [
    makeToggle('btn-trts1-fet',    12.6, 19.5, 'trTs1Fet',     'FET Input Boost'),
    makeToggle('btn-trts1-eq',     20.1, 19.5, 'trTs1EqMode',  'EQ1 (Up) / EQ2 (Down)', true),
    makeToggle('btn-trts1-bright', 27.6, 19.5, 'trTs1Bright',  'Bright Switch'),
    makeToggle('btn-trts1-mid',    35.1, 19.5, 'trTs1MidSw',   'Mid Shift'),
    makeToggle('btn-trts1-deep',   42.6, 19.5, 'trTs1DeepSw',  'Deep Shift'),
    makeToggle('btn-trts1-bypass', 50.1, 19.5, 'trTs1Bypass',  'Tone Stack Bypass'),
    makeToggle('btn-trts1-lead',   57.6, 19.5, 'trTs1Channel', 'Clean / Lead Channel'),
  ];

  const knobHosts = [];
  const knobDefs = [
    { id: 'trTs1FetGain',    label: 'FET Gain',    u: 12.6, def: 5.0 },
    { id: 'trTs1Gain',       label: 'Gain',        u: 20.1, def: 6.0 },
    { id: 'trTs1Treble',     label: 'Treble',      u: 27.6, def: 8.0 },
    { id: 'trTs1Middle',     label: 'Middle',      u: 35.1, def: 7.5 },
    { id: 'trTs1Bass',       label: 'Bass',        u: 42.6, def: 3.0 },
    { id: 'trTs1LeadGain',   label: 'Lead Gain',   u: 50.1, def: 6.2 },
    { id: 'trTs1LeadMaster', label: 'Lead Master', u: 57.6, def: 7.0 },
    { id: 'trTs1Master',     label: 'Master',      u: 65.1, def: 8.0 },
    { id: 'trTs1Presence',   label: 'Presence',    u: 72.6, def: 7.0 },
  ];
  for (const kd of knobDefs) {
    const host = placeAt(plateOverlay, kd.u, 65.0, 'tr-abs-control tr-knob-host');
    host.dataset.pid = kd.id;
    k.createSpriteKnob(host, {
      id: kd.id,
      label: kd.label,
      sprite: 'assets/knobs/tworock_silver.webp?v=edd9093f54',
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

  const pwrHost = placeAt(plateOverlay, 91.6, 55.0, 'tr-abs-control');
  const pwrBtn = document.createElement('button');
  pwrBtn.type = 'button';
  pwrBtn.id = 'btn-trts1-power';
  pwrBtn.className = 'tr-power-toggle-btn';
  pwrBtn.setAttribute('aria-label', 'Power / WaveNet Capture Status');
  const pwrImg = document.createElement('img');
  pwrImg.src = 'assets/hw/toggle_up.webp?v=edd9093f54';
  pwrImg.alt = 'Power';
  pwrImg.draggable = false;
  pwrBtn.appendChild(pwrImg);
  pwrHost.appendChild(pwrBtn);
  pwrBtn.addEventListener('click', () => {
    const key = `${prefix}A2Full`;
    ctx.setParam(key, (ctx.state.params[key] ?? 1) >= 0.5 ? 0 : 1);
    syncTrTs1Indicators();
  });

  const jewelHost = placeAt(plateOverlay, 96.2, 55.0, 'tr-abs-control');
  const jewelBtn = document.createElement('button');
  jewelBtn.type = 'button';
  jewelBtn.id = 'btn-trts1-jewel';
  jewelBtn.className = 'tr-jewel-btn';
  jewelBtn.setAttribute('aria-label', 'Pilot Jewel');
  jewelBtn.innerHTML = `<img class="pilot-jewel-sprite jewel-blue" src="assets/hw/jewel_blue.webp?v=edd9093f54" alt="Power" draggable="false" />`;
  jewelHost.appendChild(jewelBtn);
  jewelBtn.addEventListener('click', () => {
    const key = `${prefix}A2Full`;
    ctx.setParam(key, (ctx.state.params[key] ?? 1) >= 0.5 ? 0 : 1);
    syncTrTs1Indicators();
  });

  if (isDual) {
    const panHost = placeAt(plateOverlay, 96.2, 84.0, 'tr-abs-control tr-knob-host');
    k.createSpriteKnob(panHost, {
      id: `${prefix}Pan`,
      label: `PAN ${prefix === 'ampB' ? 'B' : 'A'}`,
      sprite: 'assets/knobs/tworock_silver.webp?v=edd9093f54',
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

  function syncTrTs1Indicators() {
    if (!plateOverlay.classList.contains('trts1-custom-plate')) return;
    const p = ctx.state.params;
    const isLead = Math.round(p.trTs1Channel ?? 1) === 1;
    const fetOn = (p.trTs1Fet ?? 0) >= 0.5;
    const isFull = (p[`${prefix}A2Full`] ?? 1) >= 0.5;

    toggles.forEach((t) => {
      const on = (p[t.paramId] ?? 0) >= 0.5;
      const up = t.invertVisual ? !on : on;
      t.img.src = up ? 'assets/hw/toggle_up.webp?v=edd9093f54' : 'assets/hw/toggle_down.webp?v=edd9093f54';
      t.btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });

    pwrImg.src = isFull ? 'assets/hw/toggle_up.webp?v=edd9093f54' : 'assets/hw/toggle_down.webp?v=edd9093f54';
    jewelBtn.classList.toggle('is-lite', !isFull);
    jewelBtn.title = 'Two-Rock TS1 / OD50 (NAM WaveNet DI)';

    knobHosts.forEach((host) => {
      const pid = host.dataset.pid;
      if (pid === 'trTs1FetGain') {
        host.classList.toggle('tr-knob-muted', !fetOn);
        host.classList.toggle('tr-knob-accent', fetOn);
      } else if (pid === 'trTs1LeadGain' || pid === 'trTs1LeadMaster') {
        host.classList.toggle('tr-knob-muted', !isLead);
        host.classList.toggle('tr-knob-accent', isLead);
      } else if (pid === 'trTs1Gain') {
        host.classList.toggle('tr-knob-muted', isLead);
      }
    });
  }

  ['trTs1Channel', 'trTs1Fet', 'trTs1EqMode', 'trTs1Bright', 'trTs1MidSw', 'trTs1DeepSw', 'trTs1Bypass', `${prefix}A2Full`].forEach((id) => {
    k.registerCustom(id, () => syncTrTs1Indicators());
  });

  k.applyAll(ctx.state.params);
  syncTrTs1Indicators();
  return { syncTrTs1Indicators };
}
