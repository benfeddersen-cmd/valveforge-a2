// Authentic Two-Rock Classic Reverb Signature Front-Panel Overlay
// Exact coordinates locked to scratch/req40_coords.json['tworock_classic'].
// Zero dead switches: ON/STANDBY mutes cleanly via trStandby, BYPASS defeats B/M/T stack,
// GAIN ST cycles Low/Mid/High 3-position preamp sensitivity, FET auto-engages on dial drag.

import { ALL_CUSTOM_PLATE_CLASSES } from './ampSkinLayouts.js?v=0aca8a286e';

export const TR_CRS_PLATE = {
  left: 16.5,
  top: 20.4,
  width: 66.8,
  height: 13.4,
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

  const jackPt = toStage(5.2, 62.0);
  jacksLayer.style.pointerEvents = 'none';
  jacksLayer.innerHTML = `
    <div class="amp-jack-socket active" style="left:${jackPt.leftPct.toFixed(2)}%;top:${jackPt.topPct.toFixed(2)}%;">
      <img src="assets/hw/jack_socket.webp?v=0aca8a286e" alt="" draggable="false" />
    </div>
  `;
  const cableImg = cableEl.querySelector('img');
  if (cableImg && !cableImg.getAttribute('src')?.endsWith('assets/hw/cable_plug_left.webp?v=0aca8a286e')) {
    cableImg.src = 'assets/hw/cable_plug_left.webp?v=0aca8a286e';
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
    img.src = 'assets/hw/toggle_down.webp?v=0aca8a286e';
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
    makeToggle('btn-trcrs-fet',    12.6, 24.0, 'trCrsFet',    'FET Input Boost'),
    makeToggle('btn-trcrs-bright', 20.0, 24.0, 'trCrsBright', 'Bright Switch'),
    makeToggle('btn-trcrs-mid',    27.4, 24.0, 'trCrsMidSw',  'Mid Shift'),
    makeToggle('btn-trcrs-deep',   34.8, 24.0, 'trCrsDeepSw', 'Deep Shift'),
    makeToggle('btn-trcrs-eq',     42.2, 24.0, 'trCrsEqMode', 'EQ1 (Up) / EQ2 (Down)', true),
    makeToggle('btn-trcrs-bypass', 57.0, 24.0, 'trCrsBypass', 'Tone Stack Bypass'),
  ];

  // 3-way GAIN ST toggle (0=Low, 1=Mid, 2=High)
  const gsHost = placeAt(plateOverlay, 49.6, 24.0, 'tr-abs-control');
  const gsBtn = document.createElement('button');
  gsBtn.type = 'button';
  gsBtn.id = 'btn-trcrs-gs';
  gsBtn.className = 'tr-mini-toggle-btn';
  gsBtn.setAttribute('aria-label', 'Gain Structure (Low / Mid / High)');
  const gsImg = document.createElement('img');
  gsImg.src = 'assets/hw/toggle_up.webp?v=0aca8a286e';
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
    {
      id: 'trCrsFetGain', label: 'FET Gain', u: 12.6, def: 6.5,
      onUserAdjust: () => {
        if ((ctx.state.params.trCrsFet ?? 0) < 0.5) { ctx.setParam('trCrsFet', 1); syncTrCrsIndicators(); }
      },
    },
    { id: 'trCrsTreble',    label: 'Treble',        u: 20.0, def: 6.5 },
    { id: 'trCrsMiddle',    label: 'Middle',        u: 27.4, def: 6.0 },
    { id: 'trCrsBass',      label: 'Bass',          u: 34.8, def: 3.0 },
    { id: 'trCrsGain',      label: 'Gain',          u: 42.2, def: 4.0 },
    { id: 'trCrsMaster',    label: 'Master',        u: 49.6, def: 6.0 },
    { id: 'trCrsRevSend',   label: 'Reverb Send',   u: 57.0, def: 0.0 },
    {
      id: 'trCrsRevReturn', label: 'Reverb Return', u: 64.4, def: 4.0,
      onUserAdjust: () => {
        if ((ctx.state.params.trCrsRevSend ?? 0) <= 0.05) {
          ctx.setParam('trCrsRevSend', 3.5);
          k.controls.get('trCrsRevSend')?.setValue(3.5);
          syncTrCrsIndicators();
        }
      },
    },
    { id: 'trCrsContour',   label: 'Contour',       u: 71.8, def: 6.0 },
  ];
  for (const kd of knobDefs) {
    const host = placeAt(plateOverlay, kd.u, 67.0, 'tr-abs-control tr-knob-host');
    host.dataset.pid = kd.id;
    k.createSpriteKnob(host, {
      id: kd.id,
      label: kd.label,
      sprite: 'assets/knobs/tworock_silver.webp?v=0aca8a286e',
      sizePx: 52,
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

  // Real ON / STANDBY switch + sleek chrome-bezel pilot LED (wired to trStandby!)
  const pwrHost = placeAt(plateOverlay, 91.0, 55.0, 'tr-abs-control');
  const pwrBtn = document.createElement('button');
  pwrBtn.type = 'button';
  pwrBtn.id = 'btn-trcrs-power';
  pwrBtn.className = 'tr-power-toggle-btn';
  pwrBtn.setAttribute('aria-label', 'ON / STANDBY Mute');
  const pwrImg = document.createElement('img');
  pwrImg.src = 'assets/hw/toggle_up.webp?v=0aca8a286e';
  pwrImg.alt = 'Power';
  pwrImg.draggable = false;
  pwrBtn.appendChild(pwrImg);
  pwrHost.appendChild(pwrBtn);
  const toggleStandby = () => {
    const isStby = (ctx.state.params.trStandby ?? 0) >= 0.5 ? 1 : 0;
    ctx.setParam('trStandby', isStby ? 0 : 1);
    syncTrCrsIndicators();
  };
  pwrBtn.addEventListener('click', toggleStandby);

  const jewelHost = placeAt(plateOverlay, 95.8, 55.0, 'tr-abs-control');
  const jewelBtn = document.createElement('button');
  jewelBtn.type = 'button';
  jewelBtn.id = 'btn-trcrs-jewel';
  jewelBtn.className = 'tr-jewel-btn';
  jewelBtn.setAttribute('aria-label', 'Pilot Indicator / Standby Toggle');
  jewelBtn.innerHTML = `<img class="tr-chrome-led" src="assets/hw/tworock_led_on.webp?v=0aca8a286e" alt="Power" draggable="false" />`;
  jewelHost.appendChild(jewelBtn);
  jewelBtn.addEventListener('click', toggleStandby);
  const ledImg = jewelBtn.querySelector('img');

  if (isDual) {
    const panHost = placeAt(plateOverlay, 95.8, 84.0, 'tr-abs-control tr-knob-host');
    k.createSpriteKnob(panHost, {
      id: `${prefix}Pan`,
      label: `PAN ${prefix === 'ampB' ? 'B' : 'A'}`,
      sprite: 'assets/knobs/tworock_silver.webp?v=0aca8a286e',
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

  function syncTrCrsIndicators() {
    if (!plateOverlay.classList.contains('trcrs-custom-plate')) return;
    const p = ctx.state.params;
    const fetOn = (p.trCrsFet ?? 0) >= 0.5;
    const bypOn = (p.trCrsBypass ?? 0) >= 0.5;
    const revOn = (p.trCrsRevSend ?? 0) > 0.05;
    const gs = Math.max(0, Math.min(2, Math.round(p.trCrsGainStruct ?? 1)));
    const isStby = (p.trStandby ?? 0) >= 0.5;

    toggles.forEach((t) => {
      const on = (p[t.paramId] ?? 0) >= 0.5;
      const up = t.invertVisual ? !on : on;
      t.img.src = up ? 'assets/hw/toggle_up.webp?v=0aca8a286e' : 'assets/hw/toggle_down.webp?v=0aca8a286e';
      t.btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });

    gsBtn.classList.toggle('tr-gs-mid', gs === 1);
    gsImg.src = gs === 0 ? 'assets/hw/toggle_down.webp?v=0aca8a286e' : 'assets/hw/toggle_up.webp?v=0aca8a286e';
    gsBtn.title = `Gain Structure: ${['LOW', 'MID', 'HIGH'][gs]} (click to cycle)`;

    pwrImg.src = isStby ? 'assets/hw/toggle_down.webp?v=0aca8a286e' : 'assets/hw/toggle_up.webp?v=0aca8a286e';
    pwrBtn.title = isStby ? 'STANDBY (Muted — click for ON)' : 'ON (Active — click for STANDBY mute)';
    ledImg.src = isStby ? 'assets/hw/tworock_led_off.webp?v=0aca8a286e' : 'assets/hw/tworock_led_on.webp?v=0aca8a286e';
    jewelBtn.classList.toggle('is-lite', isStby);
    jewelBtn.title = pwrBtn.title;

    knobHosts.forEach((host) => {
      const pid = host.dataset.pid;
      if (pid === 'trCrsFetGain') {
        host.classList.toggle('tr-knob-muted', !fetOn);
        host.classList.toggle('tr-knob-accent', fetOn);
      } else if (pid === 'trCrsTreble' || pid === 'trCrsMiddle' || pid === 'trCrsBass') {
        host.classList.toggle('tr-knob-muted', bypOn);
      } else if (pid === 'trCrsRevReturn') {
        host.classList.toggle('tr-knob-muted', !revOn);
      }
    });
  }

  ['trCrsFet', 'trCrsBright', 'trCrsMidSw', 'trCrsDeepSw', 'trCrsEqMode', 'trCrsGainStruct', 'trCrsBypass', 'trCrsRevSend', 'trStandby', `${prefix}A2Full`].forEach((id) => {
    k.registerCustom(id, () => syncTrCrsIndicators());
  });

  k.applyAll(ctx.state.params);
  syncTrCrsIndicators();
  return { syncTrCrsIndicators };
}
