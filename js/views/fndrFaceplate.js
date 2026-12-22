// Authentic Fender Super-Sonic Head 2-Channel Front-Panel Interactive Overlay
// Single 1/4" input jack + plugged Switchcraft cable, 3 Vintage + 6 Burn round SS22 ivory knobs (1..10),
// VIBROLUX/BASSMAN & VINTAGE/BURN cream square push-buttons w/ micro-LEDs, and clickable red pilot jewel.

import { ALL_CUSTOM_PLATE_CLASSES } from './ampSkinLayouts.js?v=4c7ab72e63';

export const FNDR_PLATE = {
  left: 12.4,
  top: 19.44,
  width: 75.11,
  height: 9.07,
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
  const jackPt = fndrPlateToStage(3.6, 45.0);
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

  // 3 Vintage + 6 Burn round SS22 fluted ivory knobs (1..10 scale)
  const knobHosts = [];
  const knobDefs = [
    { id: 'fndrVintageVol',    label: 'Vintage Volume', u: 8.8,  ch: '0', def: 4.5 },
    { id: 'fndrVintageTreble', label: 'Vintage Treble', u: 19.8, ch: '0', def: 9.0 },
    { id: 'fndrVintageBass',   label: 'Vintage Bass',   u: 25.6, ch: '0', def: 3.0 },
    { id: 'fndrBurnGain1',     label: 'Burn Gain 1',    u: 37.2, ch: '1', def: 6.5 },
    { id: 'fndrBurnGain2',     label: 'Burn Gain 2',    u: 43.1, ch: '1', def: 6.0 },
    { id: 'fndrBurnTreble',    label: 'Burn Treble',    u: 49.0, ch: '1', def: 5.5 },
    { id: 'fndrBurnBass',      label: 'Burn Bass',      u: 54.9, ch: '1', def: 5.0 },
    { id: 'fndrBurnMid',       label: 'Burn Middle',    u: 60.8, ch: '1', def: 5.5 },
    { id: 'fndrBurnVol',       label: 'Burn Volume',    u: 66.7, ch: '1', def: 6.0 },
  ];

  for (const kd of knobDefs) {
    const host = placeAt(plateOverlay, kd.u, 45.0, 'fndr-abs-control fndr-knob-host');
    host.dataset.ch = kd.ch;
    k.createSpriteKnob(host, {
      id: kd.id,
      label: kd.label,
      sprite: 'assets/knobs/fender_ss22_ivory.webp?v=4c7ab72e63',
      sizePx: 30,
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

  // VIBROLUX / BASSMAN cream square push-button (u=14.3, v=40.0) + left/right micro-LEDs
  const vblLed = document.createElement('span');
  vblLed.className = 'fndr-micro-led amber';
  vblLed.style.left = '12.60%';
  vblLed.style.top = '40.00%';
  plateOverlay.appendChild(vblLed);

  const bsmLed = document.createElement('span');
  bsmLed.className = 'fndr-micro-led amber';
  bsmLed.style.left = '16.00%';
  bsmLed.style.top = '40.00%';
  plateOverlay.appendChild(bsmLed);

  const voiceHost = placeAt(plateOverlay, 14.3, 40.0, 'fndr-abs-control fndr-btn-host');
  const voiceBtn = document.createElement('button');
  voiceBtn.type = 'button';
  voiceBtn.id = 'btn-fndr-voicing';
  voiceBtn.className = 'fndr-push-btn';
  voiceBtn.setAttribute('aria-label', 'Vintage Voicing (Vibrolux / Bassman)');
  voiceHost.appendChild(voiceBtn);

  voiceBtn.addEventListener('click', () => {
    const curBm = (ctx.state.params.fndrBassman ?? 0) >= 0.5;
    const nextBm = curBm ? 0 : 1;
    ctx.setParam('fndrChannel', 0);
    ctx.setParam('fndrBassman', nextBm);
    syncFndrIndicators();
  });

  // VINTAGE / BURN cream square push-button (u=32.2, v=40.0) + upper micro-LEDs
  const vintLed = document.createElement('span');
  vintLed.className = 'fndr-micro-led amber';
  vintLed.style.left = '31.30%';
  vintLed.style.top = '23.00%';
  plateOverlay.appendChild(vintLed);

  const burnLed = document.createElement('span');
  burnLed.className = 'fndr-micro-led red';
  burnLed.style.left = '33.10%';
  burnLed.style.top = '23.00%';
  plateOverlay.appendChild(burnLed);

  const chHost = placeAt(plateOverlay, 32.2, 40.0, 'fndr-abs-control fndr-btn-host');
  const chBtn = document.createElement('button');
  chBtn.type = 'button';
  chBtn.id = 'btn-fndr-channel';
  chBtn.className = 'fndr-push-btn';
  chBtn.setAttribute('aria-label', 'Super-Sonic Channel (Vintage / Burn)');
  chHost.appendChild(chBtn);

  chBtn.addEventListener('click', () => {
    const nextCh = Math.round(ctx.state.params.fndrChannel ?? 0) === 1 ? 0 : 1;
    ctx.setParam('fndrChannel', nextCh);
    syncFndrIndicators();
  });

  // Clickable red pilot jewel (toggles A2 FULL / LITE)
  const jewelHost = placeAt(plateOverlay, 95.8, 47.0, 'fndr-abs-control fndr-jewel-host');
  const jewelBtn = document.createElement('button');
  jewelBtn.type = 'button';
  jewelBtn.id = 'btn-fndr-jewel';
  jewelBtn.className = 'fndr-jewel-btn';
  jewelBtn.setAttribute('aria-label', 'Power Jewel (Toggle NAM A2 Full / Lite)');
  jewelBtn.innerHTML = `<img class="pilot-jewel-sprite jewel-red" src="assets/hw/jewel_red.webp?v=4c7ab72e63" alt="Power" draggable="false" />`;
  jewelHost.appendChild(jewelBtn);
  jewelBtn.addEventListener('click', () => {
    const key = `${prefix}A2Full`;
    const next = (ctx.state.params[key] ?? 1) >= 0.5 ? 0 : 1;
    ctx.setParam(key, next);
    syncFndrIndicators();
  });

  // Optional dual-chain mini PAN knob (placed neatly in lower clear region)
  if (isDual) {
    const panHost = placeAt(plateOverlay, 91.0, 82.0, 'fndr-abs-control fndr-knob-host');
    k.createSpriteKnob(panHost, {
      id: `${prefix}Pan`,
      label: `PAN ${prefix === 'ampB' ? 'B' : 'A'}`,
      sprite: 'assets/knobs/fender_ss22_ivory.webp?v=4c7ab72e63',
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
    if (!plateOverlay.classList.contains('fndr-custom-plate')) return;
    const ch = Math.max(0, Math.min(1, Math.round(ctx.state.params.fndrChannel ?? 0)));
    const isBm = (ctx.state.params.fndrBassman ?? 0) >= 0.5;
    const isFull = (ctx.state.params[`${prefix}A2Full`] ?? 1) >= 0.5;

    voiceBtn.classList.toggle('pressed', isBm);
    voiceBtn.setAttribute('aria-pressed', isBm ? 'true' : 'false');
    voiceBtn.title = isBm ? 'Vintage Voicing: BASSMAN (In)' : 'Vintage Voicing: VIBROLUX (Out)';
    vblLed.classList.toggle('on', ch === 0 && !isBm);
    bsmLed.classList.toggle('on', ch === 0 && isBm);

    chBtn.classList.toggle('pressed', ch === 1);
    chBtn.setAttribute('aria-pressed', ch === 1 ? 'true' : 'false');
    chBtn.title = ch === 1 ? 'Channel: BURN Cascaded Lead (In)' : 'Channel: VINTAGE (Out)';
    vintLed.classList.toggle('on', ch === 0);
    burnLed.classList.toggle('on', ch === 1);

    jewelBtn.classList.toggle('is-lite', !isFull);
    jewelBtn.title = isFull ? 'Power: NAM A2 FULL (click for LITE)' : 'Power: NAM A2 LITE (click for FULL)';

    knobHosts.forEach((host) => {
      if (host.dataset.ch !== undefined) {
        host.classList.toggle('fndr-knob-active-ch', Number(host.dataset.ch) === ch);
      }
    });
  }

  k.registerCustom('fndrChannel', () => syncFndrIndicators());
  k.registerCustom('fndrBassman', () => syncFndrIndicators());
  k.registerCustom(`${prefix}A2Full`, () => syncFndrIndicators());

  k.applyAll(ctx.state.params);
  syncFndrIndicators();

  return { syncFndrIndicators };
}
