// Authentic Marshall JCM 800 / '75 JMP 2203 100W Master Volume Lead Overlay
// Red illuminated POWER rocker (A2 Full/Lite), black STANDBY rocker (boost cycle),
// 6 spun-gold fluted Marshall knobs (PRESENCE, BASS, MIDDLE, TREBLE, MASTER, PRE-AMP),
// vertical HIGH / LOW sensitivity 1/4" hex input jacks with clickable moving Switchcraft cable.

import { ALL_CUSTOM_PLATE_CLASSES } from './ampSkinLayouts.js?v=c06bd7dc7a';

export const JCM_PLATE = {
  left: 12.35,
  top: 53.85,
  width: 75.25,
  height: 9.80,
};

function stageToPlate(sxPct, syPct) {
  return {
    u: ((sxPct - JCM_PLATE.left) / JCM_PLATE.width) * 100.0,
    v: ((syPct - JCM_PLATE.top) / JCM_PLATE.height) * 100.0,
  };
}

function placeAt(parent, uPct, vPct, className = 'mrsh-abs-control') {
  const el = document.createElement('div');
  el.className = className;
  el.style.left = `${uPct.toFixed(2)}%`;
  el.style.top = `${vPct.toFixed(2)}%`;
  parent.appendChild(el);
  return el;
}

export function renderJcm800Faceplate({ plateOverlay, jacksLayer, cableEl, k, ctx, prefix, isDual }) {
  plateOverlay.classList.remove(...ALL_CUSTOM_PLATE_CLASSES);
  plateOverlay.classList.add('jcm800-custom-plate');
  plateOverlay.style.left = `${JCM_PLATE.left}%`;
  plateOverlay.style.top = `${JCM_PLATE.top}%`;
  plateOverlay.style.width = `${JCM_PLATE.width}%`;
  plateOverlay.style.height = `${JCM_PLATE.height}%`;
  plateOverlay.style.padding = '0';
  plateOverlay.style.display = 'block';
  plateOverlay.innerHTML = '';

  // Vertical HIGH / LOW sensitivity input jacks (matching Marshall_JCM800.png)
  jacksLayer.style.pointerEvents = 'none';
  jacksLayer.innerHTML = `
    <button type="button" class="amp-jack-socket mrsh-jack-btn jcm-jack-sm" id="btn-jcm-hi"
      style="left:74.2%;top:56.95%;pointer-events:auto;"
      title="HIGH Sensitivity Input (Full Gain Stage · 32 Captures)" aria-label="HIGH Sensitivity Input">
      <img src="assets/hw/jack_socket.webp?v=c06bd7dc7a" alt="" draggable="false" />
    </button>
    <button type="button" class="amp-jack-socket mrsh-jack-btn jcm-jack-sm" id="btn-jcm-lo"
      style="left:74.2%;top:61.05%;pointer-events:auto;"
      title="LOW Sensitivity Input (Clean/Crunch Headroom · 9 Captures)" aria-label="LOW Sensitivity Input">
      <img src="assets/hw/jack_socket.webp?v=c06bd7dc7a" alt="" draggable="false" />
    </button>
  `;

  jacksLayer.querySelector('#btn-jcm-hi')?.addEventListener('click', () => {
    ctx.setParam('jcmInput', 1);
    syncJcmIndicators();
  });
  jacksLayer.querySelector('#btn-jcm-lo')?.addEventListener('click', () => {
    ctx.setParam('jcmInput', 0);
    syncJcmIndicators();
  });

  const cableImg = cableEl.querySelector('img');
  if (cableImg && !cableImg.getAttribute('src')?.endsWith('assets/hw/cable_plug_right.webp?v=c06bd7dc7a')) {
    cableImg.src = 'assets/hw/cable_plug_right.webp?v=c06bd7dc7a';
  }
  cableEl.style.width = 'calc(25px * var(--amp-scale))';
  cableEl.classList.remove('flip-x');
  cableEl.style.transform = 'translate(-49.9%, -5.04%)';

  const makeRocker = (sx, sy, aria, onClick) => {
    const pt = stageToPlate(sx, sy);
    const host = placeAt(plateOverlay, pt.u, pt.v);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'mrsh-rocker-btn';
    btn.title = aria;
    btn.setAttribute('aria-label', aria);
    const img = document.createElement('img');
    img.src = 'assets/hw/rocker_red_on.webp?v=c06bd7dc7a';
    img.alt = '';
    img.draggable = false;
    btn.appendChild(img);
    host.appendChild(btn);
    btn.addEventListener('click', onClick);
    return { btn, img };
  };

  const pwrRock = makeRocker(16.5, 58.15, 'Toggle Power (A2 Full / Lite)', () => {
    const key = `${prefix}A2Full`;
    ctx.setParam(key, (ctx.state.params[key] ?? 1) >= 0.5 ? 0 : 1);
    syncJcmIndicators();
  });
  const boostRock = makeRocker(20.3, 58.15, 'Cycle Front Boost (Off / +8dB Boost / Timmy)', () => {
    const cur = Math.round(ctx.state.params.jcmBoost ?? 0);
    ctx.setParam('jcmBoost', (cur + 1) % 3);
    syncJcmIndicators();
  });

  const knobDefs = [
    { id: 'jcmPresence', label: 'Presence',       sx: 36.8, def: 4.0 },
    { id: 'jcmBass',     label: 'Bass',           sx: 43.0, def: 4.0 },
    { id: 'jcmMiddle',   label: 'Middle',         sx: 49.2, def: 6.0 },
    { id: 'jcmTreble',   label: 'Treble',         sx: 55.4, def: 6.0 },
    { id: 'jcmMaster',   label: 'Master Volume',  sx: 61.6, def: 6.2 },
    { id: 'jcmPreamp',   label: 'Pre-Amp Volume', sx: 67.8, def: 6.3 },
  ];

  for (const kd of knobDefs) {
    const pt = stageToPlate(kd.sx, 59.35);
    const host = placeAt(plateOverlay, pt.u, pt.v, 'mrsh-abs-control mrsh-knob-host');
    k.createSpriteKnob(host, {
      id: kd.id,
      label: kd.label,
      sprite: 'assets/knobs/marshall_gold.webp?v=c06bd7dc7a',
      sizePx: 39,
      showTicks: false,
      hideLabel: true,
      min: 0,
      max: 10,
      defaultVal: ctx.state.params[kd.id] ?? kd.def,
      step: 0.1,
      decimals: 1,
    });
  }

  if (isDual) {
    const panPt = stageToPlate(13.8, 58.15);
    const panHost = placeAt(plateOverlay, panPt.u, panPt.v, 'mrsh-abs-control mrsh-knob-host');
    k.createSpriteKnob(panHost, {
      id: `${prefix}Pan`,
      label: `PAN ${prefix === 'ampB' ? 'B' : 'A'}`,
      sprite: 'assets/knobs/marshall_gold.webp?v=c06bd7dc7a',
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

  function syncJcmIndicators() {
    if (!plateOverlay.classList.contains('jcm800-custom-plate')) return;
    const p = ctx.state.params;
    const isFull = (p[`${prefix}A2Full`] ?? 1) >= 0.5;
    const hi = Math.round(p.jcmInput ?? 1) !== 0;
    const boost = Math.round(p.jcmBoost ?? 0);

    pwrRock.img.src = isFull ? 'assets/hw/rocker_red_on.webp?v=c06bd7dc7a' : 'assets/hw/rocker_red_off.webp?v=c06bd7dc7a';
    boostRock.img.src = (hi && boost > 0) ? 'assets/hw/rocker_black_on.webp?v=c06bd7dc7a' : 'assets/hw/rocker_black_off.webp?v=c06bd7dc7a';
    const bNames = ['OFF', '+8dB BOOST', 'TIMMY'];
    boostRock.btn.title = `Standby / Boost: ${bNames[boost] || 'OFF'} (click to cycle)`;

    cableEl.style.left = '74.2%';
    cableEl.style.top = hi ? '56.95%' : '61.05%';
  }

  for (const id of ['jcmInput', 'jcmBoost', `${prefix}A2Full`]) {
    k.registerCustom(id, () => syncJcmIndicators());
  }

  k.applyAll(ctx.state.params);
  syncJcmIndicators();
  return { syncJcmIndicators };
}
