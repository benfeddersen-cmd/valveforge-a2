// Authentic Fender Super-Sonic 60 Head 2-Channel Front-Panel Interactive Overlay
// Single 1/4" input jack + plugged Switchcraft cable, 3 Vintage knobs + VIBROLUX/BASSMAN toggle & dual micro-LEDs,
// VINTAGE/BURN channel toggle & dual micro-LEDs, 6 Burn knobs, ON/LITE A2 toggle, and sapphire blue pilot jewel.

import { ALL_CUSTOM_PLATE_CLASSES } from './ampSkinLayouts.js';

export const FNDR_PLATE = {
  left: 17.1,
  top: 25.6,
  width: 65.8,
  height: 7.7,
};

export function fndrPlateToStage(uPct, vPct) {
  return {
    leftPct: FNDR_PLATE.left + (uPct / 100) * FNDR_PLATE.width,
    topPct: FNDR_PLATE.top + (vPct / 100) * FNDR_PLATE.height,
  };
}

function placeAt(parent, uPct, vPct, className = 'fndr-abs-control') {
  const el = document.createElement('div');
  el.className = className;
  el.style.left = `${uPct.toFixed(2)}%`;
  el.style.top = `${vPct.toFixed(2)}%`;
  parent.appendChild(el);
  return el;
}

export function renderFndrFaceplate({ plateOverlay, jacksLayer, cableEl, k, ctx, prefix, isDual }) {
  plateOverlay.classList.remove(...ALL_CUSTOM_PLATE_CLASSES);
  plateOverlay.classList.add('fndr-custom-plate');
  plateOverlay.style.left = `${FNDR_PLATE.left}%`;
  plateOverlay.style.top = `${FNDR_PLATE.top}%`;
  plateOverlay.style.width = `${FNDR_PLATE.width}%`;
  plateOverlay.style.height = `${FNDR_PLATE.height}%`;
  plateOverlay.style.padding = '0';
  plateOverlay.style.display = 'block';
  plateOverlay.innerHTML = '';

  // Single 1/4" hex jack socket + plugged Switchcraft cable
  const jackPt = fndrPlateToStage(3.8, 46.0);
  jacksLayer.style.pointerEvents = 'none';
  jacksLayer.innerHTML = `
    <div class="amp-jack-socket active" style="left:${jackPt.leftPct.toFixed(2)}%;top:${jackPt.topPct.toFixed(2)}%;">
      <img src="assets/hw/jack_socket.webp" alt="" draggable="false" />
    </div>
  `;
  const cableImg = cableEl.querySelector('img');
  if (cableImg && !cableImg.getAttribute('src')?.endsWith('assets/hw/cable_plug_left.webp')) {
    cableImg.src = 'assets/hw/cable_plug_left.webp';
  }
  cableEl.style.left = `${jackPt.leftPct.toFixed(2)}%`;
  cableEl.style.top = `${jackPt.topPct.toFixed(2)}%`;
  cableEl.classList.remove('flip-x');
  cableEl.style.transform = 'translate(-49.9%, -5.04%)';

  // 3 Vintage + 6 Burn Fender black radio knobs (0..10 scale)
  const knobHosts = [];
  const knobDefs = [
    { id: 'fndrVintageVol',    label: 'Vintage Volume', u: 9.2,  ch: '0', def: 4.5 },
    { id: 'fndrVintageTreble', label: 'Vintage Treble', u: 21.2, ch: '0', def: 9.0 },
    { id: 'fndrVintageBass',   label: 'Vintage Bass',   u: 27.2, ch: '0', def: 3.0 },
    { id: 'fndrBurnGain1',     label: 'Burn Gain 1',    u: 38.4, ch: '1', def: 6.5 },
    { id: 'fndrBurnGain2',     label: 'Burn Gain 2',    u: 44.2, ch: '1', def: 6.0 },
    { id: 'fndrBurnTreble',    label: 'Burn Treble',    u: 50.0, ch: '1', def: 5.5 },
    { id: 'fndrBurnBass',      label: 'Burn Bass',      u: 55.8, ch: '1', def: 5.0 },
    { id: 'fndrBurnMid',       label: 'Burn Middle',    u: 61.6, ch: '1', def: 5.5 },
    { id: 'fndrBurnVol',       label: 'Burn Volume',    u: 67.4, ch: '1', def: 6.0 },
  ];

  for (const kd of knobDefs) {
    const host = placeAt(plateOverlay, kd.u, 44.0, 'fndr-abs-control fndr-knob-host');
    host.dataset.ch = kd.ch;
    k.createSpriteKnob(host, {
      id: kd.id,
      label: kd.label,
      sprite: 'assets/knobs/fender_black_radio.webp',
      sizePx: 29,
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

  // VIBROLUX / BASSMAN toggle (u=15.2, v=54.0) + dual micro-LEDs
  const vblLed = document.createElement('span');
  vblLed.className = 'fndr-micro-led blue';
  vblLed.style.left = '15.20%';
  vblLed.style.top = '34.50%';
  plateOverlay.appendChild(vblLed);

  const bsmLed = document.createElement('span');
  bsmLed.className = 'fndr-micro-led amber';
  bsmLed.style.left = '15.20%';
  bsmLed.style.top = '72.00%';
  plateOverlay.appendChild(bsmLed);

  const voiceHost = placeAt(plateOverlay, 15.2, 54.0, 'fndr-abs-control fndr-toggle-host');
  const voiceBtn = document.createElement('button');
  voiceBtn.type = 'button';
  voiceBtn.id = 'btn-fndr-voicing';
  voiceBtn.className = 'hw-sprite-switch toggle fndr-toggle-btn';
  voiceBtn.setAttribute('aria-label', 'Vintage Voicing (Vibrolux / Bassman)');
  const voiceImg = document.createElement('img');
  voiceImg.src = 'assets/hw/toggle_up.webp';
  voiceImg.alt = 'Voicing';
  voiceImg.draggable = false;
  voiceBtn.appendChild(voiceImg);
  voiceHost.appendChild(voiceBtn);

  voiceBtn.addEventListener('click', () => {
    const curBm = (ctx.state.params.fndrBassman ?? 0) >= 0.5;
    const nextBm = curBm ? 0 : 1;
    ctx.setParam('fndrChannel', 0);
    ctx.setParam('fndrBassman', nextBm);
    syncFndrIndicators();
  });

  // VINTAGE / BURN toggle (u=33.8, v=54.0) + dual micro-LEDs
  const vintLed = document.createElement('span');
  vintLed.className = 'fndr-micro-led blue';
  vintLed.style.left = '33.80%';
  vintLed.style.top = '34.50%';
  plateOverlay.appendChild(vintLed);

  const burnLed = document.createElement('span');
  burnLed.className = 'fndr-micro-led red';
  burnLed.style.left = '33.80%';
  burnLed.style.top = '72.00%';
  plateOverlay.appendChild(burnLed);

  const chHost = placeAt(plateOverlay, 33.8, 54.0, 'fndr-abs-control fndr-toggle-host');
  const chBtn = document.createElement('button');
  chBtn.type = 'button';
  chBtn.id = 'btn-fndr-channel';
  chBtn.className = 'hw-sprite-switch toggle fndr-toggle-btn';
  chBtn.setAttribute('aria-label', 'Super-Sonic Channel (Vintage / Burn)');
  const chImg = document.createElement('img');
  chImg.src = 'assets/hw/toggle_up.webp';
  chImg.alt = 'Channel';
  chImg.draggable = false;
  chBtn.appendChild(chImg);
  chHost.appendChild(chBtn);

  chBtn.addEventListener('click', () => {
    const nextCh = Math.round(ctx.state.params.fndrChannel ?? 0) === 1 ? 0 : 1;
    ctx.setParam('fndrChannel', nextCh);
    syncFndrIndicators();
  });

  // ON / LITE toggle (controls A2 FULL / LITE)
  const a2Host = placeAt(plateOverlay, 91.8, 50.0, 'fndr-abs-control fndr-toggle-host');
  k.createHardwareSwitch(a2Host, {
    id: `${prefix}A2Full`,
    label: 'ON (A2 FULL) / LITE',
    variant: 'toggle',
    defaultVal: ctx.state.params[`${prefix}A2Full`] ?? 1,
    hideCaption: true,
  });

  // Sapphire blue pilot jewel
  const jewelHost = placeAt(plateOverlay, 96.0, 48.0, 'fndr-abs-control fndr-jewel-host');
  jewelHost.innerHTML = `<img class="pilot-jewel-sprite jewel-blue" src="assets/hw/jewel_blue.webp" alt="Power" draggable="false" />`;

  // Optional dual-chain mini PAN knob (placed in clear panel corner below jewel)
  if (isDual) {
    const panHost = placeAt(plateOverlay, 96.0, 82.0, 'fndr-abs-control fndr-knob-host');
    k.createSpriteKnob(panHost, {
      id: `${prefix}Pan`,
      label: `PAN ${prefix === 'ampB' ? 'B' : 'A'}`,
      sprite: 'assets/knobs/fender_black_radio.webp',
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

  function syncFndrIndicators() {
    const ch = Math.max(0, Math.min(1, Math.round(ctx.state.params.fndrChannel ?? 0)));
    const isBm = (ctx.state.params.fndrBassman ?? 0) >= 0.5;

    voiceImg.src = isBm ? 'assets/hw/toggle_down.webp' : 'assets/hw/toggle_up.webp';
    voiceBtn.setAttribute('aria-pressed', isBm ? 'true' : 'false');
    voiceBtn.title = isBm ? 'Vintage Voicing: BASSMAN (Down)' : 'Vintage Voicing: VIBROLUX (Up)';
    vblLed.classList.toggle('on', ch === 0 && !isBm);
    bsmLed.classList.toggle('on', ch === 0 && isBm);

    chImg.src = ch === 1 ? 'assets/hw/toggle_down.webp' : 'assets/hw/toggle_up.webp';
    chBtn.setAttribute('aria-pressed', ch === 1 ? 'true' : 'false');
    chBtn.title = ch === 1 ? 'Channel: BURN Cascaded Lead (Down)' : 'Channel: VINTAGE (Up)';
    vintLed.classList.toggle('on', ch === 0);
    burnLed.classList.toggle('on', ch === 1);

    knobHosts.forEach((host) => {
      if (host.dataset.ch !== undefined) {
        host.classList.toggle('fndr-knob-active-ch', Number(host.dataset.ch) === ch);
      }
    });
  }

  k.registerCustom('fndrChannel', () => syncFndrIndicators());
  k.registerCustom('fndrBassman', () => syncFndrIndicators());

  k.applyAll(ctx.state.params);
  syncFndrIndicators();

  return { syncFndrIndicators };
}
