// Authentic Peavey 5150 '92 Block Letter 2-Channel Brushed Aluminum Faceplate Overlay
// Dual interactive input jacks (HIGH / NORMAL GAIN) with moving cable plug,
// CHANNEL / BRIGHT / CRUNCH / BOOST illuminated push-buttons, 9 chicken-head knobs (0..10),
// static red LED, A2 Full/Lite amber standby rocker, and static red power rocker.

import { ALL_CUSTOM_PLATE_CLASSES } from './ampSkinLayouts.js?v=272cc3aefc';
import { PV5150_BOOST_COLORS, PV5150_BOOST_LABELS } from '../pv5150Matrix.js?v=272cc3aefc';

export const PV5150_PLATE = {
  left: 19.5,
  top: 49.8,
  width: 60.9,
  height: 8.9,
};

const BTN_SPRITES = {
  off: 'assets/hw/vh4_btn_off.webp?v=272cc3aefc',
  red: 'assets/hw/vh4_btn_red.webp?v=272cc3aefc',
  green: 'assets/hw/vh4_btn_green.webp?v=272cc3aefc',
  amber: 'assets/hw/vh4_btn_amber.webp?v=272cc3aefc',
};

const JACK_DEFS = [
  { id: 'btn-pv-jack-hi', low: 0, u: 3.6, v: 53.0, title: 'HIGH GAIN Input (0 dB)' },
  { id: 'btn-pv-jack-lo', low: 1, u: 7.4, v: 53.0, title: 'NORMAL GAIN Input (-6 dB pad)' },
];

export function pv5150PlateToStage(uPct, vPct) {
  return {
    leftPct: PV5150_PLATE.left + (uPct / 100) * PV5150_PLATE.width,
    topPct: PV5150_PLATE.top + (vPct / 100) * PV5150_PLATE.height,
  };
}

function placeAt(parent, uPct, vPct, className = 'pv5150-abs-control') {
  const el = document.createElement('div');
  el.className = className;
  el.style.left = `${uPct.toFixed(2)}%`;
  el.style.top = `${vPct.toFixed(2)}%`;
  parent.appendChild(el);
  return el;
}

export function renderPv5150Faceplate({ plateOverlay, jacksLayer, cableEl, k, ctx, prefix, isDual }) {
  plateOverlay.classList.remove(...ALL_CUSTOM_PLATE_CLASSES);
  plateOverlay.classList.add('pv5150-custom-plate');
  plateOverlay.style.left = `${PV5150_PLATE.left}%`;
  plateOverlay.style.top = `${PV5150_PLATE.top}%`;
  plateOverlay.style.width = `${PV5150_PLATE.width}%`;
  plateOverlay.style.height = `${PV5150_PLATE.height}%`;
  plateOverlay.style.padding = '0';
  plateOverlay.style.display = 'block';
  plateOverlay.innerHTML = '';

  const applyJackState = () => {
    const isLow = (ctx.state.params.pvInputLow ?? 0) >= 0.5 ? 1 : 0;
    const match = JACK_DEFS.find((j) => j.low === isLow) || JACK_DEFS[0];
    const pt = pv5150PlateToStage(match.u, match.v);
    const cableImg = cableEl.querySelector('img');
    if (cableImg && !cableImg.getAttribute('src')?.endsWith('assets/hw/cable_plug_left.webp?v=272cc3aefc')) {
      cableImg.src = 'assets/hw/cable_plug_left.webp?v=272cc3aefc';
    }
    cableEl.style.left = `${pt.leftPct.toFixed(2)}%`;
    cableEl.style.top = `${pt.topPct.toFixed(2)}%`;
    cableEl.classList.remove('flip-x');
    cableEl.style.transform = 'translate(-49.9%, -5.04%)';
    jacksLayer.querySelectorAll('.pv5150-jack-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.id === match.id);
    });
  };

  jacksLayer.style.pointerEvents = 'none';
  jacksLayer.innerHTML = JACK_DEFS.map((j) => {
    const pt = pv5150PlateToStage(j.u, j.v);
    return `
      <button type="button" class="amp-jack-socket pv5150-jack-btn" id="${j.id}"
        style="left:${pt.leftPct.toFixed(2)}%;top:${pt.topPct.toFixed(2)}%;pointer-events:auto;"
        title="${j.title}" aria-label="${j.title}">
        <img src="assets/hw/jack_socket.webp?v=272cc3aefc" alt="" draggable="false" />
      </button>
    `;
  }).join('');

  for (const j of JACK_DEFS) {
    jacksLayer.querySelector(`#${j.id}`)?.addEventListener('click', () => {
      ctx.setParam('pvInputLow', j.low);
      syncPv5150Indicators();
    });
  }

  const makeBtn = (id, u, v, cls, aria, onClick) => {
    const host = placeAt(plateOverlay, u, v, 'pv5150-abs-control pv5150-btn-host');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = id;
    btn.className = `vh4-led-btn ${cls}`;
    btn.setAttribute('aria-label', aria);
    const img = document.createElement('img');
    img.src = BTN_SPRITES.off;
    img.alt = aria;
    img.draggable = false;
    btn.appendChild(img);
    host.appendChild(btn);
    btn.addEventListener('click', onClick);
    return { btn, img };
  };

  const chBtnObj = makeBtn('btn-pv-channel', 12.2, 53.0, 'pv5150-sq-btn', 'Channel (Rhythm / Lead)', () => {
    const next = Math.round(ctx.state.params.pvChannel ?? 1) === 1 ? 0 : 1;
    ctx.setParam('pvChannel', next);
    syncPv5150Indicators();
  });

  const brightBtnObj = makeBtn('btn-pv-bright', 22.6, 31.0, 'pv5150-sm-btn', 'Bright Switch', () => {
    const next = (ctx.state.params.pvBright ?? 0) >= 0.5 ? 0 : 1;
    ctx.setParam('pvBright', next);
    syncPv5150Indicators();
  });

  const crunchBtnObj = makeBtn('btn-pv-crunch', 22.6, 72.0, 'pv5150-sm-btn', 'Rhythm Crunch Switch', () => {
    const next = (ctx.state.params.pvCrunch ?? 0) >= 0.5 ? 0 : 1;
    ctx.setParam('pvCrunch', next);
    syncPv5150Indicators();
  });

  const boostBtnObj = makeBtn('btn-pv-boost', 83.2, 52.0, 'pv5150-sq-btn', 'Front Boost (Off / O808 / TS9)', () => {
    const cur = Math.max(0, Math.min(2, Math.round(ctx.state.params.pvBoost ?? 0)));
    ctx.setParam('pvBoost', (cur + 1) % 3);
    syncPv5150Indicators();
  });

  // 9 authentic chicken-head knobs (0..10 scale)
  const knobHosts = [];
  const knobDefs = [
    { id: 'pvRhythmPre',  label: 'Rhythm Pre Gain',  u: 17.4, ch: '0', def: 4.0 },
    { id: 'pvLeadPre',    label: 'Lead Pre Gain',    u: 28.0, ch: '1', def: 5.5 },
    { id: 'pvLow',        label: 'Low',              u: 35.4, ch: '',  def: 4.0 },
    { id: 'pvMid',        label: 'Mid',              u: 42.2, ch: '',  def: 6.0 },
    { id: 'pvHigh',       label: 'High',             u: 49.0, ch: '',  def: 6.0 },
    { id: 'pvRhythmPost', label: 'Rhythm Post Gain', u: 56.2, ch: '0', def: 6.0 },
    { id: 'pvLeadPost',   label: 'Lead Post Gain',   u: 63.2, ch: '1', def: 3.5 },
    { id: 'pvResonance',  label: 'Resonance',        u: 70.4, ch: '',  def: 7.0 },
    { id: 'pvPresence',   label: 'Presence',         u: 77.2, ch: '',  def: 6.0 },
  ];

  for (const kd of knobDefs) {
    const host = placeAt(plateOverlay, kd.u, 52.0, 'pv5150-abs-control pv5150-knob-host');
    if (kd.ch) host.dataset.ch = kd.ch;
    k.createSpriteKnob(host, {
      id: kd.id,
      label: kd.label,
      sprite: 'assets/knobs/chicken_black.webp?v=272cc3aefc',
      sizePx: 27,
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

  // Static red LED
  const ledHost = placeAt(plateOverlay, 87.4, 52.0, 'pv5150-abs-control pv5150-led-host');
  ledHost.innerHTML = `<img src="assets/hw/led_red_on.webp?v=272cc3aefc" alt="Power LED" draggable="false" />`;

  // Amber Standby / A2 Full-Lite rocker
  const a2Host = placeAt(plateOverlay, 91.6, 52.0, 'pv5150-abs-control pv5150-rocker-host');
  k.createHardwareSwitch(a2Host, {
    id: `${prefix}A2Full`,
    label: 'STANDBY (A2 FULL / LITE)',
    variant: 'rocker-amber',
    defaultVal: ctx.state.params[`${prefix}A2Full`] ?? 1,
    hideCaption: true,
  });

  // Static red Power rocker
  const pwrHost = placeAt(plateOverlay, 96.0, 52.0, 'pv5150-abs-control pv5150-rocker-host');
  pwrHost.innerHTML = `<span class="hw-sprite-switch rocker pv5150-power-static" title="Mains Power: ON"><img src="assets/hw/rocker_red_on.webp?v=272cc3aefc" alt="Power ON" draggable="false" /></span>`;

  if (isDual) {
    const panHost = placeAt(plateOverlay, 87.4, 82.0, 'pv5150-abs-control pv5150-knob-host');
    k.createSpriteKnob(panHost, {
      id: `${prefix}Pan`,
      label: `PAN ${prefix === 'ampB' ? 'B' : 'A'}`,
      sprite: 'assets/knobs/chicken_black.webp?v=272cc3aefc',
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

  function syncPv5150Indicators() {
    if (!plateOverlay.classList.contains('pv5150-custom-plate')) return;
    const ch = Math.max(0, Math.min(1, Math.round(ctx.state.params.pvChannel ?? 1)));
    const boost = Math.max(0, Math.min(2, Math.round(ctx.state.params.pvBoost ?? 0)));
    const isBright = (ctx.state.params.pvBright ?? 0) >= 0.5;
    const isCrunch = (ctx.state.params.pvCrunch ?? 0) >= 0.5;

    applyJackState();

    chBtnObj.img.src = ch === 1 ? BTN_SPRITES.red : BTN_SPRITES.green;
    chBtnObj.btn.setAttribute('aria-pressed', ch === 1 ? 'true' : 'false');
    chBtnObj.btn.title = ch === 1 ? 'Channel: LEAD (Red)' : 'Channel: RHYTHM (Green)';

    brightBtnObj.img.src = isBright ? BTN_SPRITES.amber : BTN_SPRITES.off;
    brightBtnObj.btn.setAttribute('aria-pressed', isBright ? 'true' : 'false');
    brightBtnObj.btn.title = isBright ? 'Bright: ON' : 'Bright: OFF';

    crunchBtnObj.img.src = isCrunch ? BTN_SPRITES.red : BTN_SPRITES.off;
    crunchBtnObj.btn.setAttribute('aria-pressed', isCrunch ? 'true' : 'false');
    crunchBtnObj.btn.title = isCrunch ? 'Rhythm Crunch: ON' : 'Rhythm Crunch: CLEAN';

    const boostColor = PV5150_BOOST_COLORS[boost] || 'off';
    const boostLabel = PV5150_BOOST_LABELS[boost] || 'OFF';
    boostBtnObj.img.src = BTN_SPRITES[boostColor] || BTN_SPRITES.off;
    boostBtnObj.btn.setAttribute('aria-pressed', boost > 0 ? 'true' : 'false');
    boostBtnObj.btn.title = `Front Boost: ${boostLabel} (click to cycle OFF → O808 → TS9)`;

    knobHosts.forEach((host) => {
      if (host.dataset.ch !== undefined) {
        const match = Number(host.dataset.ch) === ch;
        host.classList.toggle('pv5150-knob-active-ch', match);
        host.classList.toggle('pv5150-ch-lead', match && ch === 1);
        host.classList.toggle('pv5150-ch-rhythm', match && ch === 0);
      }
    });
  }

  k.registerCustom('pvChannel', () => syncPv5150Indicators());
  k.registerCustom('pvBoost', () => syncPv5150Indicators());
  k.registerCustom('pvBright', () => syncPv5150Indicators());
  k.registerCustom('pvCrunch', () => syncPv5150Indicators());
  k.registerCustom('pvInputLow', () => syncPv5150Indicators());

  k.applyAll(ctx.state.params);
  syncPv5150Indicators();

  return { syncPv5150Indicators };
}
