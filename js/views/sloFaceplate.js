// Authentic Soldano SLO-100 2-Channel Front-Panel Interactive Overlay
// Single 1/4" input jack + moving cable anchor, OVERDRIVE/NORMAL toggle, stacked BRIGHT & CRUNCH toggles,
// 9 authentic fluted black knobs on 0..11 scale (active Preamp/Master pair highlighted),
// OD808 illuminated green boost button, ON/STANDBY A2 Full/Lite switch, POWER toggle, and blue pilot jewel.

import { ALL_CUSTOM_PLATE_CLASSES } from './ampSkinLayouts.js?v=4c7ab72e63';

export const SLO_PLATE = {
  left: 21.3,
  top: 43.5,
  width: 57.4,
  height: 10.6,
};

const BTN_SPRITES = {
  off: 'assets/hw/vh4_btn_off.webp?v=4c7ab72e63',
  green: 'assets/hw/vh4_btn_green.webp?v=4c7ab72e63',
};

export function sloPlateToStage(uPct, vPct) {
  return {
    leftPct: SLO_PLATE.left + (uPct / 100) * SLO_PLATE.width,
    topPct: SLO_PLATE.top + (vPct / 100) * SLO_PLATE.height,
  };
}

function placeAt(parent, uPct, vPct, className = 'slo-abs-control') {
  const el = document.createElement('div');
  el.className = className;
  el.style.left = `${uPct.toFixed(2)}%`;
  el.style.top = `${vPct.toFixed(2)}%`;
  parent.appendChild(el);
  return el;
}

export function renderSloFaceplate({ plateOverlay, jacksLayer, cableEl, k, ctx, prefix, isDual }) {
  plateOverlay.classList.remove(...ALL_CUSTOM_PLATE_CLASSES);
  plateOverlay.classList.add('slo-custom-plate');
  plateOverlay.style.left = `${SLO_PLATE.left}%`;
  plateOverlay.style.top = `${SLO_PLATE.top}%`;
  plateOverlay.style.width = `${SLO_PLATE.width}%`;
  plateOverlay.style.height = `${SLO_PLATE.height}%`;
  plateOverlay.style.padding = '0';
  plateOverlay.style.display = 'block';
  plateOverlay.innerHTML = '';

  // Single 1/4" hex jack socket + plugged Switchcraft cable
  const jackPt = sloPlateToStage(5.0, 56.0);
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
  cableEl.classList.remove('flip-x');
  cableEl.style.transform = 'translate(-49.9%, -5.04%)';

  // Channel toggle (UP = OVERDRIVE [1], DOWN = NORMAL [0])
  const chHost = placeAt(plateOverlay, 10.8, 56.0, 'slo-abs-control slo-toggle-host');
  const chBtn = document.createElement('button');
  chBtn.type = 'button';
  chBtn.id = 'btn-slo-ch-toggle';
  chBtn.className = 'hw-sprite-switch toggle slo-toggle-btn';
  chBtn.setAttribute('aria-label', 'Soldano Channel (Overdrive / Normal)');
  const chImg = document.createElement('img');
  chImg.src = 'assets/hw/toggle_up.webp?v=4c7ab72e63';
  chImg.alt = 'Channel';
  chImg.draggable = false;
  chBtn.appendChild(chImg);
  chHost.appendChild(chBtn);

  chBtn.addEventListener('click', () => {
    const next = Math.round(ctx.state.params.sloChannel ?? 1) === 1 ? 0 : 1;
    ctx.setParam('sloChannel', next);
    if (next === 0) {
      ctx.setParam('sloBoost', 0);
    }
    syncSloIndicators();
  });

  // Stacked mini toggles: BRIGHT/OFF (u=15.6, v=31.0) and CRUNCH/CLEAN (u=15.6, v=76.5)
  const makeMiniToggle = (id, u, v, paramId, onLabel, offLabel) => {
    const host = placeAt(plateOverlay, u, v, 'slo-abs-control slo-mini-toggle-host');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = id;
    btn.className = 'hw-sprite-switch toggle slo-mini-toggle-btn';
    btn.setAttribute('aria-label', `${onLabel} / ${offLabel}`);
    const img = document.createElement('img');
    img.src = 'assets/hw/toggle_up.webp?v=4c7ab72e63';
    img.alt = onLabel;
    img.draggable = false;
    btn.appendChild(img);
    host.appendChild(btn);
    btn.addEventListener('click', () => {
      const next = (ctx.state.params[paramId] ?? 1) >= 0.5 ? 0 : 1;
      ctx.setParam(paramId, next);
      syncSloIndicators();
    });
    return { btn, img };
  };

  const brightToggle = makeMiniToggle('btn-slo-bright', 15.6, 31.0, 'sloBright', 'Bright', 'Off');
  const crunchToggle = makeMiniToggle('btn-slo-crunch', 15.6, 76.5, 'sloCrunch', 'Crunch', 'Clean');

  // 9 authentic fluted black Soldano knobs (0..11 scale)
  const knobHosts = [];
  const knobDefs = [
    { id: 'sloNormalPreamp',    label: 'Normal Preamp',    u: 21.4, ch: '0', def: 7.0 },
    { id: 'sloOverdrivePreamp', label: 'Overdrive Preamp', u: 28.4, ch: '1', def: 6.0 },
    { id: 'sloBass',            label: 'Bass',             u: 36.0, ch: '',  def: 8.0 },
    { id: 'sloMid',             label: 'Middle',           u: 43.2, ch: '',  def: 5.5 },
    { id: 'sloTreble',          label: 'Treble',           u: 50.4, ch: '',  def: 6.5 },
    { id: 'sloNormalMaster',    label: 'Normal Master',    u: 58.0, ch: '0', def: 6.0 },
    { id: 'sloOverdriveMaster', label: 'Overdrive Master', u: 65.0, ch: '1', def: 4.5 },
    { id: 'sloPresence',        label: 'Presence',         u: 72.6, ch: '',  def: 8.0 },
    { id: 'sloDepth',           label: 'Depth',            u: 79.8, ch: '',  def: 2.0 },
  ];

  for (const kd of knobDefs) {
    const host = placeAt(plateOverlay, kd.u, 54.0, 'slo-abs-control slo-knob-host');
    if (kd.ch) host.dataset.ch = kd.ch;
    k.createSpriteKnob(host, {
      id: kd.id,
      label: kd.label,
      sprite: 'assets/knobs/soldano_fluted.webp?v=4c7ab72e63',
      sizePx: 32,
      showTicks: false,
      hideLabel: true,
      min: 0,
      max: 11,
      defaultVal: ctx.state.params[kd.id] ?? kd.def,
      step: 0.1,
      decimals: 1,
    });
    knobHosts.push(host);
  }

  // OD808 Boost illuminated green button (engaging automatically selects Overdrive channel)
  const boostHost = placeAt(plateOverlay, 85.4, 54.0, 'slo-abs-control slo-btn-host');
  const boostBtn = document.createElement('button');
  boostBtn.type = 'button';
  boostBtn.id = 'btn-slo-boost';
  boostBtn.className = 'vh4-led-btn slo-boost-btn';
  boostBtn.setAttribute('aria-label', 'Maxon OD808 Boost');
  const boostImg = document.createElement('img');
  boostImg.src = BTN_SPRITES.off;
  boostImg.alt = 'OD808';
  boostImg.draggable = false;
  boostBtn.appendChild(boostImg);
  boostHost.appendChild(boostBtn);

  boostBtn.addEventListener('click', () => {
    const ch = Math.round(ctx.state.params.sloChannel ?? 1);
    const cur = (ctx.state.params.sloBoost ?? 0) >= 0.5 && ch === 1;
    const next = cur ? 0 : 1;
    if (next === 1) ctx.setParam('sloChannel', 1);
    ctx.setParam('sloBoost', next);
    syncSloIndicators();
  });

  // ON / STANDBY toggle (controls A2 FULL / LITE)
  const a2Host = placeAt(plateOverlay, 89.8, 54.0, 'slo-abs-control slo-toggle-host');
  k.createHardwareSwitch(a2Host, {
    id: `${prefix}A2Full`,
    label: 'ON (A2 FULL) / STANDBY (LITE)',
    variant: 'toggle',
    defaultVal: ctx.state.params[`${prefix}A2Full`] ?? 1,
    hideCaption: true,
  });

  // Decorative chrome POWER toggle (locked ON)
  const pwrHost = placeAt(plateOverlay, 93.6, 54.0, 'slo-abs-control slo-toggle-host');
  pwrHost.innerHTML = `<span class="hw-sprite-switch toggle slo-power-static" title="Mains Power: ON"><img src="assets/hw/toggle_up.webp?v=4c7ab72e63" alt="Power ON" draggable="false" /></span>`;

  // Sapphire blue pilot jewel
  const jewelHost = placeAt(plateOverlay, 97.2, 54.0, 'slo-abs-control slo-jewel-host');
  jewelHost.innerHTML = `<img class="pilot-jewel-sprite jewel-blue" src="assets/hw/jewel_blue.webp?v=4c7ab72e63" alt="Power" draggable="false" />`;

  // Optional dual-chain mini PAN knob
  if (isDual) {
    const panHost = placeAt(plateOverlay, 85.4, 84.0, 'slo-abs-control slo-knob-host');
    k.createSpriteKnob(panHost, {
      id: `${prefix}Pan`,
      label: `PAN ${prefix === 'ampB' ? 'B' : 'A'}`,
      sprite: 'assets/knobs/soldano_fluted.webp?v=4c7ab72e63',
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

  function syncSloIndicators() {
    const ch = Math.max(0, Math.min(1, Math.round(ctx.state.params.sloChannel ?? 1)));
    const isBright = (ctx.state.params.sloBright ?? 1) >= 0.5;
    const isCrunch = (ctx.state.params.sloCrunch ?? 1) >= 0.5;
    const isBoost = ch === 1 && (ctx.state.params.sloBoost ?? 0) >= 0.5;

    chImg.src = ch === 1 ? 'assets/hw/toggle_up.webp?v=4c7ab72e63' : 'assets/hw/toggle_down.webp?v=4c7ab72e63';
    chBtn.setAttribute('aria-pressed', ch === 1 ? 'true' : 'false');
    chBtn.title = ch === 1 ? 'Channel: OVERDRIVE (Up)' : 'Channel: NORMAL (Down)';

    brightToggle.img.src = isBright ? 'assets/hw/toggle_up.webp?v=4c7ab72e63' : 'assets/hw/toggle_down.webp?v=4c7ab72e63';
    brightToggle.btn.setAttribute('aria-pressed', isBright ? 'true' : 'false');
    brightToggle.btn.title = isBright ? 'Bright Switch: ON (Up)' : 'Bright Switch: OFF (Down)';

    crunchToggle.img.src = isCrunch ? 'assets/hw/toggle_up.webp?v=4c7ab72e63' : 'assets/hw/toggle_down.webp?v=4c7ab72e63';
    crunchToggle.btn.setAttribute('aria-pressed', isCrunch ? 'true' : 'false');
    crunchToggle.btn.title = isCrunch ? 'Normal Mode: CRUNCH (Up)' : 'Normal Mode: CLEAN (Down)';

    boostImg.src = isBoost ? BTN_SPRITES.green : BTN_SPRITES.off;
    boostBtn.setAttribute('aria-pressed', isBoost ? 'true' : 'false');
    boostBtn.title = isBoost ? 'OD808 Boost: ENGAGED (Overdrive)' : 'OD808 Boost: OFF (click to engage Maxon O808)';

    knobHosts.forEach((host) => {
      if (host.dataset.ch !== undefined) {
        host.classList.toggle('slo-knob-active-ch', Number(host.dataset.ch) === ch);
      }
    });
  }

  k.registerCustom('sloChannel', () => syncSloIndicators());
  k.registerCustom('sloBright', () => syncSloIndicators());
  k.registerCustom('sloCrunch', () => syncSloIndicators());
  k.registerCustom('sloBoost', () => syncSloIndicators());

  k.applyAll(ctx.state.params);
  syncSloIndicators();

  return { syncSloIndicators };
}
