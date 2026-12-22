// Authentic Orange Rockerverb 100 MKIII 5-Bay Front-Panel Interactive Overlay
// Left black bay: ON (A2 Full/Lite), FULL/HALF (100W/50W), DIRTY/CLEAN, Amber jewel.
// Attenuator + Reverb bay: Attenuator (0=Full Output, 10=Muted) & tube-driven Spring Reverb.
// Dirty bay: Volume (large), Treble/Mid/Bass (small), Gain (large).
// Clean bay: Treble/Bass (small), Volume (large) + Right black INPUT hex jack + Switchcraft cable.

import { ALL_CUSTOM_PLATE_CLASSES } from './ampSkinLayouts.js?v=c06bd7dc7a';

export const ORNG_PLATE = {
  left: 17.20,
  top: 45.30,
  width: 65.68,
  height: 20.21,
};

export function orngPlateToStage(uPct, vPct) {
  return {
    leftPct: ORNG_PLATE.left + (uPct / 100) * ORNG_PLATE.width,
    topPct: ORNG_PLATE.top + (vPct / 100) * ORNG_PLATE.height,
  };
}

function placeAt(parent, uPct, vPct, className = 'orng-abs-control') {
  const el = document.createElement('div');
  el.className = className;
  el.style.left = `${uPct.toFixed(2)}%`;
  el.style.top = `${vPct.toFixed(2)}%`;
  parent.appendChild(el);
  return el;
}

export function renderOrngFaceplate({ plateOverlay, jacksLayer, cableEl, k, ctx, prefix, isDual }) {
  plateOverlay.classList.remove(...ALL_CUSTOM_PLATE_CLASSES);
  plateOverlay.classList.add('orng-custom-plate');
  plateOverlay.style.left = `${ORNG_PLATE.left}%`;
  plateOverlay.style.top = `${ORNG_PLATE.top}%`;
  plateOverlay.style.width = `${ORNG_PLATE.width}%`;
  plateOverlay.style.height = `${ORNG_PLATE.height}%`;
  plateOverlay.style.padding = '0';
  plateOverlay.style.display = 'block';
  plateOverlay.innerHTML = '';

  // Far-right INPUT 1/4" hex jack + Switchcraft cable
  const jackPt = orngPlateToStage(95.6, 64.5);
  jacksLayer.style.pointerEvents = 'none';
  jacksLayer.innerHTML = `
    <div class="amp-jack-socket active" style="left:${jackPt.leftPct.toFixed(2)}%;top:${jackPt.topPct.toFixed(2)}%;">
      <img src="assets/hw/jack_socket.webp?v=c06bd7dc7a" alt="" draggable="false" />
    </div>
  `;
  const cableImg = cableEl.querySelector('img');
  if (cableImg && !cableImg.getAttribute('src')?.endsWith('assets/hw/cable_plug_right.webp?v=c06bd7dc7a')) {
    cableImg.src = 'assets/hw/cable_plug_right.webp?v=c06bd7dc7a';
  }
  cableEl.style.left = `${jackPt.leftPct.toFixed(2)}%`;
  cableEl.style.top = `${jackPt.topPct.toFixed(2)}%`;
  cableEl.classList.remove('flip-x');
  cableEl.style.transform = 'translate(-49.9%, -5.04%)';

  const makeToggleBtn = (u, v, aria, onClick) => {
    const host = placeAt(plateOverlay, u, v, 'orng-abs-control');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'orng-toggle-btn';
    btn.setAttribute('aria-label', aria);
    btn.title = aria;
    const img = document.createElement('img');
    img.src = 'assets/hw/toggle_up.webp?v=c06bd7dc7a';
    img.alt = '';
    img.draggable = false;
    btn.appendChild(img);
    host.appendChild(btn);
    btn.addEventListener('click', onClick);
    return { btn, img };
  };

  // Left Black Bay: ON (A2 Full/Lite), FULL/HALF (100W/50W), DIRTY/CLEAN, Amber jewel
  const pwrTog = makeToggleBtn(3.2, 64.5, 'Toggle A2 / Power', () => {
    const key = `${prefix}A2Full`;
    ctx.setParam(key, (ctx.state.params[key] ?? 1) >= 0.5 ? 0 : 1);
    syncOrngIndicators();
  });
  const halfTog = makeToggleBtn(7.7, 64.5, 'Toggle Full 100W / Half 50W Power', () => {
    const next = (ctx.state.params.orngHalfPower ?? 0) >= 0.5 ? 0 : 1;
    ctx.setParam('orngHalfPower', next);
    syncOrngIndicators();
  });
  const chTog = makeToggleBtn(12.3, 64.5, 'Toggle Dirty / Clean Channel', () => {
    const next = Math.round(ctx.state.params.orngChannel ?? 1) === 1 ? 0 : 1;
    ctx.setParam('orngChannel', next);
    syncOrngIndicators();
  });

  const jewelHost = placeAt(plateOverlay, 16.9, 64.5, 'orng-abs-control');
  const jewelBtn = document.createElement('button');
  jewelBtn.type = 'button';
  jewelBtn.className = 'orng-jewel-btn';
  jewelBtn.title = 'Orange Rockerverb 100 MKIII Power';
  jewelBtn.innerHTML = `<img class="pilot-jewel-sprite jewel-amber" src="assets/hw/jewel_amber.webp?v=c06bd7dc7a" alt="Power" draggable="false" />`;
  jewelHost.appendChild(jewelBtn);
  jewelBtn.addEventListener('click', () => {
    const next = (ctx.state.params.orngHalfPower ?? 0) >= 0.5 ? 0 : 1;
    ctx.setParam('orngHalfPower', next);
    syncOrngIndicators();
  });

  // 10 Dual-Size Fluted Black Knobs matching exact Orange Rockerverb 100 MKIII positions
  const knobDefs = [
    { id: 'orngAttenuator', label: 'Attenuator',   u: 24.8, size: 42, def: 0.0, group: 'global',
      formatValue: (v) => (v >= 9.95 ? 'MUTED' : v <= 0.05 ? 'FULL (0 dB)' : `-${(v * 3.6).toFixed(1)} dB`) },
    { id: 'orngReverb',     label: 'Spring Reverb', u: 33.4, size: 42, def: 0.0, group: 'global' },
    { id: 'orngDirtyVol',   label: 'Dirty Volume',  u: 43.0, size: 42, def: 8.0, group: 'dirty' },
    { id: 'orngDirtyTreble',label: 'Dirty Treble',  u: 49.8, size: 33, def: 8.0, group: 'dirty' },
    { id: 'orngDirtyMid',   label: 'Dirty Middle',  u: 55.4, size: 33, def: 4.5, group: 'dirty' },
    { id: 'orngDirtyBass',  label: 'Dirty Bass',    u: 61.0, size: 33, def: 3.0, group: 'dirty' },
    { id: 'orngDirtyGain',  label: 'Dirty Gain',    u: 67.8, size: 42, def: 6.0, group: 'dirty' },
    { id: 'orngCleanTreble',label: 'Clean Treble',  u: 76.2, size: 33, def: 9.0, group: 'clean' },
    { id: 'orngCleanBass',  label: 'Clean Bass',    u: 81.6, size: 33, def: 4.0, group: 'clean' },
    { id: 'orngCleanVol',   label: 'Clean Volume',  u: 88.0, size: 42, def: 5.5, group: 'clean' },
  ];

  const knobHosts = [];
  for (const kd of knobDefs) {
    const host = placeAt(plateOverlay, kd.u, 64.5, 'orng-abs-control orng-knob-host');
    host.dataset.group = kd.group;
    k.createSpriteKnob(host, {
      id: kd.id,
      label: kd.label,
      sprite: 'assets/knobs/orange_rv_black.webp?v=c06bd7dc7a',
      sizePx: kd.size,
      showTicks: false,
      hideLabel: true,
      min: 0,
      max: 10,
      defaultVal: ctx.state.params[kd.id] ?? kd.def,
      step: 0.1,
      decimals: 1,
      formatValue: kd.formatValue,
    });
    knobHosts.push(host);
  }

  if (isDual) {
    const panHost = placeAt(plateOverlay, 95.6, 40.5, 'orng-abs-control orng-knob-host');
    k.createSpriteKnob(panHost, {
      id: `${prefix}Pan`,
      label: `PAN ${prefix === 'ampB' ? 'B' : 'A'}`,
      sprite: 'assets/knobs/orange_rv_black.webp?v=c06bd7dc7a',
      sizePx: 20,
      showTicks: false,
      hideLabel: true,
      min: -1,
      max: 1,
      defaultVal: prefix === 'ampB' ? 0.75 : -0.75,
      step: 0.01,
      decimals: 2,
    });
  }

  function syncOrngIndicators() {
    if (!plateOverlay.classList.contains('orng-custom-plate')) return;
    const p = ctx.state.params;
    const ch = Math.round(p.orngChannel ?? 1) === 1 ? 1 : 0;
    const isHalf = (p.orngHalfPower ?? 0) >= 0.5;
    const isFull = (p[`${prefix}A2Full`] ?? 1) >= 0.5;

    pwrTog.img.src = isFull ? 'assets/hw/toggle_up.webp?v=c06bd7dc7a' : 'assets/hw/toggle_down.webp?v=c06bd7dc7a';
    halfTog.img.src = isHalf ? 'assets/hw/toggle_down.webp?v=c06bd7dc7a' : 'assets/hw/toggle_up.webp?v=c06bd7dc7a';
    halfTog.btn.title = isHalf ? 'Half Power (50W)' : 'Full Power (100W)';
    chTog.img.src = ch === 1 ? 'assets/hw/toggle_up.webp?v=c06bd7dc7a' : 'assets/hw/toggle_down.webp?v=c06bd7dc7a';
    chTog.btn.title = ch === 1 ? 'Dirty Channel' : 'Clean Channel';
    jewelBtn.classList.toggle('is-lite', isHalf);

    knobHosts.forEach((kh) => {
      const grp = kh.dataset.group;
      const dim = (grp === 'dirty' && ch !== 1) || (grp === 'clean' && ch !== 0);
      kh.classList.toggle('orng-knob-muted', dim);
    });
  }

  for (const id of ['orngChannel', 'orngHalfPower', `${prefix}A2Full`]) {
    k.registerCustom(id, () => syncOrngIndicators());
  }

  k.applyAll(ctx.state.params);
  syncOrngIndicators();
  return { syncOrngIndicators };
}
