// Authentic Two-Rock Silver Sterling Signature (SSS) Front-Panel Overlay
// Exact coordinates locked to scratch/req40_coords.json['tworock_sss'].
// Zero dead switches: ON/STANDBY mutes cleanly via trStandby, BYPASS defeats B/M/T stack.

import { ALL_CUSTOM_PLATE_CLASSES } from './ampSkinLayouts.js?v=4c7ab72e63';

export const TR_SXS_PLATE = {
  left: 18.8,
  top: 22.4,
  width: 62.3,
  height: 11.6,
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

  const jackPt = toStage(4.6, 62.0);
  jacksLayer.style.pointerEvents = 'none';
  jacksLayer.innerHTML = `
    <div class="amp-jack-socket active" style="left:${jackPt.leftPct.toFixed(2)}%;top:${jackPt.topPct.toFixed(2)}%;">
      <img src="assets/hw/jack_socket.webp?v=4c7ab72e63" alt="" draggable="false" />
    </div>
  `;
  const cableImg = cableEl.querySelector('img');
  if (cableImg && !cableImg.getAttribute('src')?.endsWith('assets/hw/cable_plug_left.webp?v=4c7ab72e63')) {
    cableImg.src = 'assets/hw/cable_plug_left.webp?v=4c7ab72e63';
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
    img.src = 'assets/hw/toggle_down.webp?v=4c7ab72e63';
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
    makeToggle('btn-trsxs-fet',    11.4, 24.0, 'trSxsFet',    'FET Input Boost'),
    makeToggle('btn-trsxs-eq',     17.5, 24.0, 'trSxsEqMode', 'EQ1 (Up) / EQ2 (Down)', true),
    makeToggle('btn-trsxs-bright', 23.6, 24.0, 'trSxsBright', 'Bright Switch'),
    makeToggle('btn-trsxs-mid',    29.7, 24.0, 'trSxsMidSw',  'Mid Shift'),
    makeToggle('btn-trsxs-deep',   35.8, 24.0, 'trSxsDeepSw', 'Deep Shift'),
    makeToggle('btn-trsxs-bypass', 41.9, 24.0, 'trSxsBypass', 'Tone Stack Bypass'),
  ];

  const knobHosts = [];
  const knobDefs = [
    {
      id: 'trSxsFetLevel', label: 'FET Level', u: 11.4, def: 6.0,
      onUserAdjust: () => {
        if ((ctx.state.params.trSxsFet ?? 0) < 0.5) { ctx.setParam('trSxsFet', 1); syncTrSxsIndicators(); }
      },
    },
    { id: 'trSxsGain',      label: 'Gain',          u: 17.5, def: 3.5 },
    { id: 'trSxsTreble',    label: 'Treble',        u: 23.6, def: 6.0 },
    { id: 'trSxsMiddle',    label: 'Middle',        u: 29.7, def: 4.0 },
    { id: 'trSxsBass',      label: 'Bass',          u: 35.8, def: 4.0 },
    { id: 'trSxsHighCut',   label: 'Hi Cut',        u: 41.9, def: 0.0 },
    { id: 'trSxsLowCut',    label: 'Lo Cut',        u: 48.0, def: 0.0 },
    { id: 'trSxsRevSend',   label: 'Reverb Send',   u: 54.1, def: 0.0 },
    {
      id: 'trSxsRevReturn', label: 'Reverb Return', u: 60.2, def: 4.0,
      onUserAdjust: () => {
        if ((ctx.state.params.trSxsRevSend ?? 0) <= 0.05) {
          ctx.setParam('trSxsRevSend', 3.5);
          k.controls.get('trSxsRevSend')?.setValue(3.5);
          syncTrSxsIndicators();
        }
      },
    },
    { id: 'trSxsMaster',    label: 'Master',        u: 66.3, def: 8.0 },
    { id: 'trSxsPresence',  label: 'Presence',      u: 72.4, def: 0.0 },
  ];
  for (const kd of knobDefs) {
    const host = placeAt(plateOverlay, kd.u, 67.0, 'tr-abs-control tr-knob-host');
    host.dataset.pid = kd.id;
    k.createSpriteKnob(host, {
      id: kd.id,
      label: kd.label,
      sprite: 'assets/knobs/tworock_silver.webp?v=4c7ab72e63',
      sizePx: 42,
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

  const pwrHost = placeAt(plateOverlay, 91.0, 55.0, 'tr-abs-control');
  const pwrBtn = document.createElement('button');
  pwrBtn.type = 'button';
  pwrBtn.id = 'btn-trsxs-power';
  pwrBtn.className = 'tr-power-toggle-btn';
  pwrBtn.setAttribute('aria-label', 'ON / STANDBY Mute');
  const pwrImg = document.createElement('img');
  pwrImg.src = 'assets/hw/toggle_up.webp?v=4c7ab72e63';
  pwrImg.alt = 'Power';
  pwrImg.draggable = false;
  pwrBtn.appendChild(pwrImg);
  pwrHost.appendChild(pwrBtn);
  const toggleStandby = () => {
    const isStby = (ctx.state.params.trStandby ?? 0) >= 0.5 ? 1 : 0;
    ctx.setParam('trStandby', isStby ? 0 : 1);
    syncTrSxsIndicators();
  };
  pwrBtn.addEventListener('click', toggleStandby);

  const jewelHost = placeAt(plateOverlay, 95.8, 55.0, 'tr-abs-control');
  const jewelBtn = document.createElement('button');
  jewelBtn.type = 'button';
  jewelBtn.id = 'btn-trsxs-jewel';
  jewelBtn.className = 'tr-jewel-btn';
  jewelBtn.setAttribute('aria-label', 'Pilot Indicator / Standby Toggle');
  jewelBtn.innerHTML = `<img class="tr-chrome-led" src="assets/hw/tworock_led_on.webp?v=4c7ab72e63" alt="Power" draggable="false" />`;
  jewelHost.appendChild(jewelBtn);
  jewelBtn.addEventListener('click', toggleStandby);
  const ledImg = jewelBtn.querySelector('img');

  if (isDual) {
    const panHost = placeAt(plateOverlay, 95.8, 84.0, 'tr-abs-control tr-knob-host');
    k.createSpriteKnob(panHost, {
      id: `${prefix}Pan`,
      label: `PAN ${prefix === 'ampB' ? 'B' : 'A'}`,
      sprite: 'assets/knobs/tworock_silver.webp?v=4c7ab72e63',
      sizePx: 16,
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
    const bypOn = (p.trSxsBypass ?? 0) >= 0.5;
    const revOn = (p.trSxsRevSend ?? 0) > 0.05;
    const isStby = (p.trStandby ?? 0) >= 0.5;

    toggles.forEach((t) => {
      const on = (p[t.paramId] ?? 0) >= 0.5;
      const up = t.invertVisual ? !on : on;
      t.img.src = up ? 'assets/hw/toggle_up.webp?v=4c7ab72e63' : 'assets/hw/toggle_down.webp?v=4c7ab72e63';
      t.btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });

    pwrImg.src = isStby ? 'assets/hw/toggle_down.webp?v=4c7ab72e63' : 'assets/hw/toggle_up.webp?v=4c7ab72e63';
    pwrBtn.title = isStby ? 'STANDBY (Muted — click for ON)' : 'ON (Active — click for STANDBY mute)';
    ledImg.src = isStby ? 'assets/hw/tworock_led_off.webp?v=4c7ab72e63' : 'assets/hw/tworock_led_on.webp?v=4c7ab72e63';
    jewelBtn.classList.toggle('is-lite', isStby);
    jewelBtn.title = pwrBtn.title;

    knobHosts.forEach((host) => {
      const pid = host.dataset.pid;
      if (pid === 'trSxsFetLevel') {
        host.classList.toggle('tr-knob-muted', !fetOn);
        host.classList.toggle('tr-knob-accent', fetOn);
      } else if (pid === 'trSxsTreble' || pid === 'trSxsMiddle' || pid === 'trSxsBass') {
        host.classList.toggle('tr-knob-muted', bypOn);
      } else if (pid === 'trSxsRevReturn') {
        host.classList.toggle('tr-knob-muted', !revOn);
      }
    });
  }

  ['trSxsFet', 'trSxsEqMode', 'trSxsBright', 'trSxsMidSw', 'trSxsDeepSw', 'trSxsBypass', 'trSxsRevSend', 'trStandby', `${prefix}A2Full`].forEach((id) => {
    k.registerCustom(id, () => syncTrSxsIndicators());
  });

  k.applyAll(ctx.state.params);
  syncTrSxsIndicators();
  return { syncTrSxsIndicators };
}
