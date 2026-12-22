// Authentic Two-Rock Traditional Clean Front-Panel Overlay
// Exact coordinates locked to scratch/req40_coords.json['tworock_trad_clean'].
// Uses black anodized scalloped/fluted Two-Rock knobs matching reference photo,
// real ON/STANDBY mute via trStandby, and Reverb Return UX link.

import { ALL_CUSTOM_PLATE_CLASSES } from './ampSkinLayouts.js?v=0aca8a286e';

export const TR_TCL_PLATE = {
  left: 19.2,
  top: 24.0,
  width: 61.4,
  height: 12.0,
};

function toStage(uPct, vPct) {
  return {
    leftPct: TR_TCL_PLATE.left + (uPct / 100) * TR_TCL_PLATE.width,
    topPct: TR_TCL_PLATE.top + (vPct / 100) * TR_TCL_PLATE.height,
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

export function renderTrTclFaceplate({ plateOverlay, jacksLayer, cableEl, k, ctx, prefix, isDual }) {
  plateOverlay.classList.remove(...ALL_CUSTOM_PLATE_CLASSES);
  plateOverlay.classList.add('trtcl-custom-plate');
  plateOverlay.style.left = `${TR_TCL_PLATE.left}%`;
  plateOverlay.style.top = `${TR_TCL_PLATE.top}%`;
  plateOverlay.style.width = `${TR_TCL_PLATE.width}%`;
  plateOverlay.style.height = `${TR_TCL_PLATE.height}%`;
  plateOverlay.style.padding = '0';
  plateOverlay.style.display = 'block';
  plateOverlay.innerHTML = '';

  const jackPt = toStage(5.4, 62.0);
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

  const makeToggle = (id, u, v, paramId, label) => {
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
      syncTrTclIndicators();
    });
    return { btn, img, paramId };
  };

  const toggles = [
    makeToggle('btn-trtcl-bright', 14.0, 24.0, 'trTclBright', 'Bright Switch'),
    makeToggle('btn-trtcl-mid',    22.0, 24.0, 'trTclMidSw',  'Mid Shift'),
    makeToggle('btn-trtcl-deep',   30.0, 24.0, 'trTclDeepSw', 'Deep Shift'),
  ];

  const knobHosts = [];
  const knobDefs = [
    { id: 'trTclTreble',    label: 'Treble',        u: 14.0, def: 6.0 },
    { id: 'trTclMiddle',    label: 'Middle',        u: 22.0, def: 4.0 },
    { id: 'trTclBass',      label: 'Bass',          u: 30.0, def: 6.0 },
    { id: 'trTclGain',      label: 'Gain',          u: 38.0, def: 6.0 },
    { id: 'trTclMaster',    label: 'Master',        u: 46.0, def: 5.5 },
    { id: 'trTclRevSend',   label: 'Reverb Send',   u: 54.0, def: 0.0 },
    {
      id: 'trTclRevReturn', label: 'Reverb Return', u: 62.0, def: 4.0,
      onUserAdjust: () => {
        if ((ctx.state.params.trTclRevSend ?? 0) <= 0.05) {
          ctx.setParam('trTclRevSend', 3.5);
          k.controls.get('trTclRevSend')?.setValue(3.5);
          syncTrTclIndicators();
        }
      },
    },
    { id: 'trTclPresence',  label: 'Presence',      u: 70.0, def: 8.0 },
  ];
  for (const kd of knobDefs) {
    const host = placeAt(plateOverlay, kd.u, 67.0, 'tr-abs-control tr-knob-host');
    host.dataset.pid = kd.id;
    k.createSpriteKnob(host, {
      id: kd.id,
      label: kd.label,
      sprite: 'assets/knobs/tworock_black_fluted.webp?v=0aca8a286e',
      sizePx: 49,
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
  pwrBtn.id = 'btn-trtcl-power';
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
    syncTrTclIndicators();
  };
  pwrBtn.addEventListener('click', toggleStandby);

  const jewelHost = placeAt(plateOverlay, 95.8, 55.0, 'tr-abs-control');
  const jewelBtn = document.createElement('button');
  jewelBtn.type = 'button';
  jewelBtn.id = 'btn-trtcl-jewel';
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
      sprite: 'assets/knobs/tworock_black_fluted.webp?v=0aca8a286e',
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

  function syncTrTclIndicators() {
    if (!plateOverlay.classList.contains('trtcl-custom-plate')) return;
    const p = ctx.state.params;
    const isStby = (p.trStandby ?? 0) >= 0.5;
    const revOn = (p.trTclRevSend ?? 0) > 0.05;
    toggles.forEach((t) => {
      const on = (p[t.paramId] ?? 0) >= 0.5;
      t.img.src = on ? 'assets/hw/toggle_up.webp?v=0aca8a286e' : 'assets/hw/toggle_down.webp?v=0aca8a286e';
      t.btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    pwrImg.src = isStby ? 'assets/hw/toggle_down.webp?v=0aca8a286e' : 'assets/hw/toggle_up.webp?v=0aca8a286e';
    pwrBtn.title = isStby ? 'STANDBY (Muted — click for ON)' : 'ON (Active — click for STANDBY mute)';
    ledImg.src = isStby ? 'assets/hw/tworock_led_off.webp?v=0aca8a286e' : 'assets/hw/tworock_led_on.webp?v=0aca8a286e';
    jewelBtn.classList.toggle('is-lite', isStby);
    jewelBtn.title = pwrBtn.title;
    knobHosts.forEach((host) => {
      if (host.dataset.pid === 'trTclRevReturn') {
        host.classList.toggle('tr-knob-muted', !revOn);
      }
    });
  }

  ['trTclBright', 'trTclMidSw', 'trTclDeepSw', 'trTclRevSend', 'trStandby', `${prefix}A2Full`].forEach((id) => {
    k.registerCustom(id, () => syncTrTclIndicators());
  });

  k.applyAll(ctx.state.params);
  syncTrTclIndicators();
  return { syncTrTclIndicators };
}
