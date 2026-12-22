// Authentic Marshall JCM 800 2203 100W Master Volume Lead Overlay
// Red POWER rocker (A2 Full/Lite), black STANDBY rocker (front boost cycle),
// 6 shared reference-derived Marshall gold-cap knobs, vertical HIGH / LOW sensitivity 1/4" jacks.

import { ALL_CUSTOM_PLATE_CLASSES } from './ampSkinLayouts.js?v=44e9390646';

export const JCM_PLATE = {
  left: 12.9,
  top: 59.7,
  width: 74.2,
  height: 10.1,
};

function toStage(uPct, vPct) {
  return {
    sx: JCM_PLATE.left + (uPct / 100.0) * JCM_PLATE.width,
    sy: JCM_PLATE.top + (vPct / 100.0) * JCM_PLATE.height,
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

  const hiPt = toStage(80.6, 32.0);
  const loPt = toStage(80.6, 70.0);

  jacksLayer.style.pointerEvents = 'none';
  jacksLayer.innerHTML = `
    <button type="button" class="amp-jack-socket mrsh-jack-btn jcm-jack-sm" id="btn-jcm-hi"
      style="left:${hiPt.sx.toFixed(2)}%;top:${hiPt.sy.toFixed(2)}%;pointer-events:auto;"
      title="HIGH Sensitivity Input (Full Gain Stage · 32 Captures)" aria-label="HIGH Sensitivity Input">
      <img src="assets/hw/jack_socket.webp?v=44e9390646" alt="" draggable="false" />
    </button>
    <button type="button" class="amp-jack-socket mrsh-jack-btn jcm-jack-sm" id="btn-jcm-lo"
      style="left:${loPt.sx.toFixed(2)}%;top:${loPt.sy.toFixed(2)}%;pointer-events:auto;"
      title="LOW Sensitivity Input (Clean/Crunch Headroom · 9 Captures)" aria-label="LOW Sensitivity Input">
      <img src="assets/hw/jack_socket.webp?v=44e9390646" alt="" draggable="false" />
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
  if (cableImg && !cableImg.getAttribute('src')?.endsWith('assets/hw/cable_plug_right.webp?v=44e9390646')) {
    cableImg.src = 'assets/hw/cable_plug_right.webp?v=44e9390646';
  }
  cableEl.style.width = 'calc(28px * var(--amp-scale))';
  cableEl.classList.remove('flip-x');
  cableEl.style.transform = 'translate(-49.9%, -5.04%)';

  const makeRocker = (u, v, aria, onClick) => {
    const host = placeAt(plateOverlay, u, v);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'mrsh-rocker-btn';
    btn.title = aria;
    btn.setAttribute('aria-label', aria);
    const img = document.createElement('img');
    img.src = 'assets/hw/rocker_red_on.webp?v=44e9390646';
    img.alt = '';
    img.draggable = false;
    btn.appendChild(img);
    host.appendChild(btn);
    btn.addEventListener('click', onClick);
    return { btn, img };
  };

  const pwrRock = makeRocker(6.4, 50.0, 'Toggle Power (A2 Full / Lite)', () => {
    const key = `${prefix}A2Full`;
    ctx.setParam(key, (ctx.state.params[key] ?? 1) >= 0.5 ? 0 : 1);
    syncJcmIndicators();
  });
  const boostRock = makeRocker(11.8, 50.0, 'Cycle Front Boost (Off / +8dB Boost / Timmy)', () => {
    const cur = Math.round(ctx.state.params.jcmBoost ?? 0);
    ctx.setParam('jcmBoost', (cur + 1) % 3);
    syncJcmIndicators();
  });

  const knobDefs = [
    { id: 'jcmPresence', label: 'Presence',       u: 38.2, def: 4.0 },
    { id: 'jcmBass',     label: 'Bass',           u: 45.5, def: 4.0 },
    { id: 'jcmMiddle',   label: 'Middle',         u: 52.8, def: 6.0 },
    { id: 'jcmTreble',   label: 'Treble',         u: 60.1, def: 6.0 },
    { id: 'jcmMaster',   label: 'Master Volume',  u: 67.4, def: 6.2 },
    { id: 'jcmPreamp',   label: 'Pre-Amp Volume', u: 74.7, def: 6.3 },
  ];

  for (const kd of knobDefs) {
    const host = placeAt(plateOverlay, kd.u, 52.0, 'mrsh-abs-control mrsh-knob-host');
    k.createSpriteKnob(host, {
      id: kd.id,
      label: kd.label,
      sprite: 'assets/knobs/marshall_gold.webp?v=44e9390646',
      sizePx: 46,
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
    const panHost = placeAt(plateOverlay, 2.2, 50.0, 'mrsh-abs-control mrsh-knob-host');
    k.createSpriteKnob(panHost, {
      id: `${prefix}Pan`,
      label: `PAN ${prefix === 'ampB' ? 'B' : 'A'}`,
      sprite: 'assets/knobs/marshall_gold.webp?v=44e9390646',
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

    pwrRock.img.src = isFull ? 'assets/hw/rocker_red_on.webp?v=44e9390646' : 'assets/hw/rocker_red_off.webp?v=44e9390646';
    boostRock.img.src = (hi && boost > 0) ? 'assets/hw/rocker_black_on.webp?v=44e9390646' : 'assets/hw/rocker_black_off.webp?v=44e9390646';
    const bNames = ['OFF', '+8dB BOOST', 'TIMMY'];
    boostRock.btn.title = `Standby / Boost: ${bNames[boost] || 'OFF'} (click to cycle)`;

    cableEl.style.left = `${(hi ? hiPt : loPt).sx.toFixed(2)}%`;
    cableEl.style.top = `${(hi ? hiPt : loPt).sy.toFixed(2)}%`;
  }

  for (const id of ['jcmInput', 'jcmBoost', `${prefix}A2Full`]) {
    k.registerCustom(id, () => syncJcmIndicators());
  }

  k.applyAll(ctx.state.params);
  syncJcmIndicators();
  return { syncJcmIndicators };
}
