// Authentic Morgan AC20 Deluxe 2-Tube Front-Panel Interactive Overlay
// Static ON chrome toggle, A2 Full/Lite Standby toggle, POWER / CUT / VOL (cream) chicken-head knobs,
// stacked BRT/NRM and EF86/12AX7 mini toggles, and right-side 1/4" input jack + Switchcraft cable.

import { ALL_CUSTOM_PLATE_CLASSES } from './ampSkinLayouts.js?v=0aca8a286e';

export const MORG_PLATE = {
  left: 24.44,
  top: 61.56,
  width: 51.11,
  height: 14.94,
};

export function morgPlateToStage(uPct, vPct) {
  return {
    leftPct: MORG_PLATE.left + (uPct / 100) * MORG_PLATE.width,
    topPct: MORG_PLATE.top + (vPct / 100) * MORG_PLATE.height,
  };
}

function placeAt(parent, uPct, vPct, className = 'morg-abs-control') {
  const el = document.createElement('div');
  el.className = className;
  el.style.left = `${uPct.toFixed(2)}%`;
  el.style.top = `${vPct.toFixed(2)}%`;
  parent.appendChild(el);
  return el;
}

export function renderMorgFaceplate({ plateOverlay, jacksLayer, cableEl, k, ctx, prefix, isDual }) {
  plateOverlay.classList.remove(...ALL_CUSTOM_PLATE_CLASSES);
  plateOverlay.classList.add('morg-custom-plate');
  plateOverlay.style.left = `${MORG_PLATE.left}%`;
  plateOverlay.style.top = `${MORG_PLATE.top}%`;
  plateOverlay.style.width = `${MORG_PLATE.width}%`;
  plateOverlay.style.height = `${MORG_PLATE.height}%`;
  plateOverlay.style.padding = '0';
  plateOverlay.style.display = 'block';
  plateOverlay.innerHTML = '';

  // Single 1/4" hex jack socket + right-side plugged Switchcraft cable
  const jackPt = morgPlateToStage(91.5, 48.0);
  jacksLayer.style.pointerEvents = 'none';
  jacksLayer.innerHTML = `
    <div class="amp-jack-socket active" style="left:${jackPt.leftPct.toFixed(2)}%;top:${jackPt.topPct.toFixed(2)}%;">
      <img src="assets/hw/jack_socket.webp?v=0aca8a286e" alt="" draggable="false" />
    </div>
  `;
  const cableImg = cableEl.querySelector('img');
  if (cableImg && !cableImg.getAttribute('src')?.endsWith('assets/hw/cable_plug_right.webp?v=0aca8a286e')) {
    cableImg.src = 'assets/hw/cable_plug_right.webp?v=0aca8a286e';
  }
  cableEl.style.left = `${jackPt.leftPct.toFixed(2)}%`;
  cableEl.style.top = `${jackPt.topPct.toFixed(2)}%`;
  cableEl.classList.remove('flip-x');
  cableEl.style.transform = 'translate(-49.9%, -5.04%)';

  // Static ON chrome power toggle
  const pwrHost = placeAt(plateOverlay, 10.0, 50.0, 'morg-abs-control morg-toggle-host');
  pwrHost.innerHTML = `<span class="hw-sprite-switch toggle morg-power-static" title="Mains Power: ON"><img src="assets/hw/toggle_up.webp?v=0aca8a286e" alt="Power ON" draggable="false" /></span>`;

  // Standby / ON toggle (controls A2 FULL / LITE)
  const a2Host = placeAt(plateOverlay, 19.5, 50.0, 'morg-abs-control morg-toggle-host');
  k.createHardwareSwitch(a2Host, {
    id: `${prefix}A2Full`,
    label: 'ON (A2 FULL) / STBY (LITE)',
    variant: 'toggle',
    defaultVal: ctx.state.params[`${prefix}A2Full`] ?? 1,
    hideCaption: true,
  });

  // 3 chicken-head knobs (POWER, CUT black; VOL vintage cream)
  const knobDefs = [
    { id: 'morgPower',  label: 'Power Scale', u: 44.0, sprite: 'assets/knobs/chicken_black.webp?v=0aca8a286e',   def: 8.0 },
    { id: 'morgCut',    label: 'Cut',         u: 56.0, sprite: 'assets/knobs/chicken_black.webp?v=0aca8a286e',   def: 2.0 },
    { id: 'morgVolume', label: 'Volume',      u: 68.0, sprite: 'assets/knobs/matchless_cream.webp?v=0aca8a286e', def: 5.0 },
  ];
  for (const kd of knobDefs) {
    const host = placeAt(plateOverlay, kd.u, 46.0, 'morg-abs-control morg-knob-host');
    k.createSpriteKnob(host, {
      id: kd.id,
      label: kd.label,
      sprite: kd.sprite,
      sizePx: 44,
      showTicks: false,
      hideLabel: true,
      min: 0,
      max: 10,
      defaultVal: ctx.state.params[kd.id] ?? kd.def,
      step: 0.1,
      decimals: 1,
    });
  }

  // Stacked mini toggles: BRT/NRM (u=80.2, v=27.5) and EF86/12AX7 (u=80.2, v=76.0)
  const makeMiniToggle = (id, u, v, aria, onClick) => {
    const host = placeAt(plateOverlay, u, v, 'morg-abs-control morg-mini-toggle-host');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = id;
    btn.className = 'hw-sprite-switch toggle morg-mini-toggle-btn';
    btn.setAttribute('aria-label', aria);
    const img = document.createElement('img');
    img.src = 'assets/hw/toggle_down.webp?v=0aca8a286e';
    img.alt = aria;
    img.draggable = false;
    btn.appendChild(img);
    host.appendChild(btn);
    btn.addEventListener('click', onClick);
    return { btn, img };
  };

  const brtToggle = makeMiniToggle('btn-morg-bright', 80.2, 27.5, 'Bright / Normal', () => {
    const next = (ctx.state.params.morgBright ?? 0) >= 0.5 ? 0 : 1;
    ctx.setParam('morgBright', next);
    syncMorgIndicators();
  });

  const tubeToggle = makeMiniToggle('btn-morg-tube', 80.2, 76.0, 'Preamp Tube (EF86 / 12AX7)', () => {
    const next = Math.round(ctx.state.params.morgTube ?? 0) === 1 ? 0 : 1;
    ctx.setParam('morgTube', next);
    syncMorgIndicators();
  });

  if (isDual) {
    const panHost = placeAt(plateOverlay, 31.2, 82.0, 'morg-abs-control morg-knob-host');
    k.createSpriteKnob(panHost, {
      id: `${prefix}Pan`,
      label: `PAN ${prefix === 'ampB' ? 'B' : 'A'}`,
      sprite: 'assets/knobs/chicken_black.webp?v=0aca8a286e',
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

  function syncMorgIndicators() {
    if (!plateOverlay.classList.contains('morg-custom-plate')) return;
    const isBrt = (ctx.state.params.morgBright ?? 0) >= 0.5;
    const isEf86 = Math.round(ctx.state.params.morgTube ?? 0) === 1;

    brtToggle.img.src = isBrt ? 'assets/hw/toggle_up.webp?v=0aca8a286e' : 'assets/hw/toggle_down.webp?v=0aca8a286e';
    brtToggle.btn.setAttribute('aria-pressed', isBrt ? 'true' : 'false');
    brtToggle.btn.title = isBrt ? 'Bright: BRT (Up)' : 'Bright: NRM (Down)';

    tubeToggle.img.src = isEf86 ? 'assets/hw/toggle_up.webp?v=0aca8a286e' : 'assets/hw/toggle_down.webp?v=0aca8a286e';
    tubeToggle.btn.setAttribute('aria-pressed', isEf86 ? 'true' : 'false');
    tubeToggle.btn.title = isEf86 ? 'Preamp Tube: EF86 Pentode (Up)' : 'Preamp Tube: 12AX7 Triode (Down)';
  }

  k.registerCustom('morgBright', () => syncMorgIndicators());
  k.registerCustom('morgTube', () => syncMorgIndicators());

  k.applyAll(ctx.state.params);
  syncMorgIndicators();

  return { syncMorgIndicators };
}
