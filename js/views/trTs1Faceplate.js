// Authentic Two-Rock TS1 ("Tone Secret") 2-Channel Front-Panel Overlay
// Exact coordinates locked to scratch/req40_coords.json['tworock_ts1'].
// Uses glossy black Dumble/Two-Rock pointer knobs matching reference photo,
// real ON/STANDBY mute, BYPASS dimming, cascading Clean Gain active in Lead mode.

import { ALL_CUSTOM_PLATE_CLASSES } from './ampSkinLayouts.js?v=44e9390646';

export const TR_TS1_PLATE = {
  left: 21.7,
  top: 24.0,
  width: 56.6,
  height: 10.7,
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

  const jackPt = toStage(5.2, 62.0);
  jacksLayer.style.pointerEvents = 'none';
  jacksLayer.innerHTML = `
    <div class="amp-jack-socket active" style="left:${jackPt.leftPct.toFixed(2)}%;top:${jackPt.topPct.toFixed(2)}%;">
      <img src="assets/hw/jack_socket.webp?v=44e9390646" alt="" draggable="false" />
    </div>
  `;
  const cableImg = cableEl.querySelector('img');
  if (cableImg && !cableImg.getAttribute('src')?.endsWith('assets/hw/cable_plug_left.webp?v=44e9390646')) {
    cableImg.src = 'assets/hw/cable_plug_left.webp?v=44e9390646';
  }
  cableEl.style.left = `${jackPt.leftPct.toFixed(2)}%`;
  cableEl.style.top = `${jackPt.topPct.toFixed(2)}%`;
  cableEl.style.width = '';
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
    img.src = 'assets/hw/toggle_down.webp?v=44e9390646';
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
    makeToggle('btn-trts1-fet',    12.6, 24.0, 'trTs1Fet',     'FET Input Boost'),
    makeToggle('btn-trts1-eq',     20.0, 24.0, 'trTs1EqMode',  'EQ1 (Up) / EQ2 (Down)', true),
    makeToggle('btn-trts1-bright', 27.4, 24.0, 'trTs1Bright',  'Bright Switch'),
    makeToggle('btn-trts1-mid',    34.8, 24.0, 'trTs1MidSw',   'Mid Shift'),
    makeToggle('btn-trts1-deep',   42.2, 24.0, 'trTs1DeepSw',  'Deep Shift'),
    makeToggle('btn-trts1-bypass', 49.6, 24.0, 'trTs1Bypass',  'Tone Stack Bypass'),
    makeToggle('btn-trts1-lead',   57.0, 24.0, 'trTs1Channel', 'Clean / Lead Channel'),
  ];

  const enableLeadIfNeeded = () => {
    if (Math.round(ctx.state.params.trTs1Channel ?? 1) !== 1) {
      ctx.setParam('trTs1Channel', 1);
      syncTrTs1Indicators();
    }
  };

  const knobHosts = [];
  const knobDefs = [
    {
      id: 'trTs1FetGain', label: 'FET Gain', u: 12.6, def: 5.0,
      onUserAdjust: () => {
        if ((ctx.state.params.trTs1Fet ?? 0) < 0.5) { ctx.setParam('trTs1Fet', 1); syncTrTs1Indicators(); }
      },
    },
    { id: 'trTs1Gain',       label: 'Gain (Cascades to Lead)', u: 20.0, def: 6.0 },
    { id: 'trTs1Treble',     label: 'Treble',      u: 27.4, def: 8.0 },
    { id: 'trTs1Middle',     label: 'Middle',      u: 34.8, def: 7.5 },
    { id: 'trTs1Bass',       label: 'Bass',        u: 42.2, def: 3.0 },
    { id: 'trTs1LeadGain',   label: 'Lead Gain',   u: 49.6, def: 6.2, onUserAdjust: enableLeadIfNeeded },
    { id: 'trTs1LeadMaster', label: 'Lead Master', u: 57.0, def: 7.0, onUserAdjust: enableLeadIfNeeded },
    { id: 'trTs1Master',     label: 'Master',      u: 64.4, def: 8.0 },
    { id: 'trTs1Presence',   label: 'Presence',    u: 71.8, def: 7.0 },
  ];
  for (const kd of knobDefs) {
    const host = placeAt(plateOverlay, kd.u, 67.0, 'tr-abs-control tr-knob-host');
    host.dataset.pid = kd.id;
    k.createSpriteKnob(host, {
      id: kd.id,
      label: kd.label,
      sprite: 'assets/knobs/tworock_ts1_black.webp?v=44e9390646',
      sizePx: 46,
      showTicks: false,
      hideLabel: true,
      min: 0,
      max: 10,
      defaultVal: ctx.state.params[kd.id] ?? kd.def,
      step: 0.1,
      decimals: 1,
      onUserAdjust: kd.onUserAdjust,
    });
    knobHosts.push(host);
  }

  const pwrHost = placeAt(plateOverlay, 90.8, 55.0, 'tr-abs-control');
  const pwrBtn = document.createElement('button');
  pwrBtn.type = 'button';
  pwrBtn.id = 'btn-trts1-power';
  pwrBtn.className = 'tr-power-toggle-btn';
  pwrBtn.setAttribute('aria-label', 'ON / STANDBY Mute');
  const pwrImg = document.createElement('img');
  pwrImg.src = 'assets/hw/toggle_up.webp?v=44e9390646';
  pwrImg.alt = 'Power';
  pwrImg.draggable = false;
  pwrBtn.appendChild(pwrImg);
  pwrHost.appendChild(pwrBtn);
  const toggleStandby = () => {
    const isStby = (ctx.state.params.trStandby ?? 0) >= 0.5 ? 1 : 0;
    ctx.setParam('trStandby', isStby ? 0 : 1);
    syncTrTs1Indicators();
  };
  pwrBtn.addEventListener('click', toggleStandby);

  const jewelHost = placeAt(plateOverlay, 95.8, 55.0, 'tr-abs-control');
  const jewelBtn = document.createElement('button');
  jewelBtn.type = 'button';
  jewelBtn.id = 'btn-trts1-jewel';
  jewelBtn.className = 'tr-jewel-btn';
  jewelBtn.setAttribute('aria-label', 'Pilot Indicator / Standby Toggle');
  jewelBtn.innerHTML = `<img class="tr-chrome-led" src="assets/hw/tworock_led_on.webp?v=44e9390646" alt="Power" draggable="false" />`;
  jewelHost.appendChild(jewelBtn);
  jewelBtn.addEventListener('click', toggleStandby);
  const ledImg = jewelBtn.querySelector('img');

  if (isDual) {
    const panHost = placeAt(plateOverlay, 95.8, 84.0, 'tr-abs-control tr-knob-host');
    k.createSpriteKnob(panHost, {
      id: `${prefix}Pan`,
      label: `PAN ${prefix === 'ampB' ? 'B' : 'A'}`,
      sprite: 'assets/knobs/tworock_ts1_black.webp?v=44e9390646',
      sizePx: 18,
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
    const bypOn = (p.trTs1Bypass ?? 0) >= 0.5;
    const isStby = (p.trStandby ?? 0) >= 0.5;

    toggles.forEach((t) => {
      const on = (p[t.paramId] ?? 0) >= 0.5;
      const up = t.invertVisual ? !on : on;
      t.img.src = up ? 'assets/hw/toggle_up.webp?v=44e9390646' : 'assets/hw/toggle_down.webp?v=44e9390646';
      t.btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });

    pwrImg.src = isStby ? 'assets/hw/toggle_down.webp?v=44e9390646' : 'assets/hw/toggle_up.webp?v=44e9390646';
    pwrBtn.title = isStby ? 'STANDBY (Muted — click for ON)' : 'ON (Active — click for STANDBY mute)';
    ledImg.src = isStby ? 'assets/hw/tworock_led_off.webp?v=44e9390646' : 'assets/hw/tworock_led_on.webp?v=44e9390646';
    jewelBtn.classList.toggle('is-lite', isStby);
    jewelBtn.title = pwrBtn.title;

    knobHosts.forEach((host) => {
      const pid = host.dataset.pid;
      if (pid === 'trTs1FetGain') {
        host.classList.toggle('tr-knob-muted', !fetOn);
        host.classList.toggle('tr-knob-accent', fetOn);
      } else if (pid === 'trTs1LeadGain' || pid === 'trTs1LeadMaster') {
        host.classList.toggle('tr-knob-muted', !isLead);
        host.classList.toggle('tr-knob-accent', isLead);
      } else if (pid === 'trTs1Treble' || pid === 'trTs1Middle' || pid === 'trTs1Bass') {
        host.classList.toggle('tr-knob-muted', bypOn);
      }
    });
  }

  ['trTs1Channel', 'trTs1Fet', 'trTs1EqMode', 'trTs1Bright', 'trTs1MidSw', 'trTs1DeepSw', 'trTs1Bypass', 'trStandby', `${prefix}A2Full`].forEach((id) => {
    k.registerCustom(id, () => syncTrTs1Indicators());
  });

  k.applyAll(ctx.state.params);
  syncTrTs1Indicators();
  return { syncTrTs1Indicators };
}
