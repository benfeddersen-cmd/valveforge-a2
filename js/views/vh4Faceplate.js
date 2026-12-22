// Authentic Diezel VH4 4-Channel Front-Panel Interactive Overlay
// 4 staggered diagonal 5-knob preamp columns (CH 1-4) + 3-knob power amp column (Master/Presence/Deep)
// + illuminated CH 1-4 / Mute / 3-profile Tool (AJ) push-buttons + CH 1/2 Bright toggles + High/Low dual jacks.

import { ALL_CUSTOM_PLATE_CLASSES } from './ampSkinLayouts.js?v=0aca8a286e';
import { VH4_TOOL_PROFILES, VH4_TOOL_LABELS, VH4_TOOL_COLORS } from '../vh4Matrix.js?v=0aca8a286e';

export const VH4_PLATE = {
  left: 17.85,
  top: 44.75,
  width: 64.30,
  height: 16.55,
};

const U_COLS = [23.8, 36.8, 49.8, 62.8];
const V_ROWS = [31.5, 45.0, 58.5, 72.0, 85.5];
const DU_PER_ROW = -2.45;
const ROW_KEYS = [
  { suffix: 'Gain',   label: 'Gain',   def: [2.5, 6.5, 5.0, 6.0] },
  { suffix: 'Volume', label: 'Volume', def: [6.0, 5.0, 5.0, 4.5] },
  { suffix: 'Treble', label: 'Treble', def: [5.5, 6.0, 6.0, 6.5] },
  { suffix: 'Mid',    label: 'Middle', def: [5.0, 5.0, 5.0, 5.0] },
  { suffix: 'Bass',   label: 'Bass',   def: [5.0, 3.0, 4.5, 4.0] },
];

const MASTER_KNOBS = [
  { id: 'vh4Master',   label: 'Master Volume', u: 82.50, v: 45.0, def: 5.0 },
  { id: 'vh4Presence', label: 'Presence',      u: 80.05, v: 58.5, def: 6.0 },
  { id: 'vh4Deep',     label: 'Deep',          u: 77.60, v: 72.0, def: 6.0 },
];

const BTN_SPRITES = {
  off:   'assets/hw/vh4_btn_off.webp?v=0aca8a286e',
  red:   'assets/hw/vh4_btn_red.webp?v=0aca8a286e',
  green: 'assets/hw/vh4_btn_green.webp?v=0aca8a286e',
  blue:  'assets/hw/vh4_btn_blue.webp?v=0aca8a286e',
};

export function plateToStage(uPct, vPct) {
  return {
    leftPct: VH4_PLATE.left + (uPct / 100) * VH4_PLATE.width,
    topPct: VH4_PLATE.top + (vPct / 100) * VH4_PLATE.height,
  };
}

export const VH4_HIGH_JACK = plateToStage(8.2, 38.0);
export const VH4_LOW_JACK = plateToStage(5.5, 60.0);

function placeAt(parent, uPct, vPct, className = 'vh4-abs-control') {
  const el = document.createElement('div');
  el.className = className;
  el.style.left = `${uPct.toFixed(2)}%`;
  el.style.top = `${vPct.toFixed(2)}%`;
  parent.appendChild(el);
  return el;
}

export function renderVh4Faceplate({ plateOverlay, jacksLayer, cableEl, k, ctx, prefix, isDual }) {
  plateOverlay.classList.remove(...ALL_CUSTOM_PLATE_CLASSES);
  plateOverlay.classList.add('vh4-custom-plate');
  plateOverlay.style.left = `${VH4_PLATE.left}%`;
  plateOverlay.style.top = `${VH4_PLATE.top}%`;
  plateOverlay.style.width = `${VH4_PLATE.width}%`;
  plateOverlay.style.height = `${VH4_PLATE.height}%`;
  plateOverlay.style.padding = '0';
  plateOverlay.style.display = 'block';
  plateOverlay.innerHTML = '';

  const applyJackState = () => {
    const isLow = (ctx.state.params.vh4InputLow ?? 0) >= 0.5;
    const active = isLow ? VH4_LOW_JACK : VH4_HIGH_JACK;
    cableEl.style.left = `${active.leftPct.toFixed(2)}%`;
    cableEl.style.top = `${active.topPct.toFixed(2)}%`;
    const cableImg = cableEl.querySelector('img');
    if (cableImg && !cableImg.getAttribute('src')?.endsWith('assets/hw/cable_plug_left.webp?v=0aca8a286e')) {
      cableImg.src = 'assets/hw/cable_plug_left.webp?v=0aca8a286e';
    }
    cableEl.classList.remove('flip-x');
    cableEl.style.transform = 'translate(-49.9%, -5.04%)';

    jacksLayer.querySelectorAll('.vh4-jack-btn').forEach((btn) => {
      const btnIsLow = btn.dataset.jack === 'low';
      btn.classList.toggle('active', btnIsLow === isLow);
    });
    const ledHi = plateOverlay.querySelector('#vh4-led-high');
    const ledLo = plateOverlay.querySelector('#vh4-led-low');
    if (ledHi) ledHi.classList.toggle('on', !isLow);
    if (ledLo) ledLo.classList.toggle('on', isLow);
  };

  // Interactive dual diagonal High / Low 1/4" hex jack sockets
  jacksLayer.style.pointerEvents = 'none';
  jacksLayer.innerHTML = `
    <button type="button" class="amp-jack-socket vh4-jack-btn" data-jack="high" id="btn-vh4-jack-high"
      style="left:${VH4_HIGH_JACK.leftPct.toFixed(2)}%;top:${VH4_HIGH_JACK.topPct.toFixed(2)}%;pointer-events:auto;"
      title="High Input (0 dB Full Sensitivity)" aria-label="High Input Jack">
      <img src="assets/hw/jack_socket.webp?v=0aca8a286e" alt="" draggable="false" />
    </button>
    <button type="button" class="amp-jack-socket vh4-jack-btn" data-jack="low" id="btn-vh4-jack-low"
      style="left:${VH4_LOW_JACK.leftPct.toFixed(2)}%;top:${VH4_LOW_JACK.topPct.toFixed(2)}%;pointer-events:auto;"
      title="Low Input (-6 dB Pad for High-Output Pickups)" aria-label="Low Input Jack">
      <img src="assets/hw/jack_socket.webp?v=0aca8a286e" alt="" draggable="false" />
    </button>
  `;
  jacksLayer.querySelector('#btn-vh4-jack-high').addEventListener('click', () => {
    ctx.setParam('vh4InputLow', 0);
    applyJackState();
  });
  jacksLayer.querySelector('#btn-vh4-jack-low').addEventListener('click', () => {
    ctx.setParam('vh4InputLow', 1);
    applyJackState();
  });

  // Input micro-LEDs (blue when active)
  const hiLed = placeAt(plateOverlay, 5.4, 38.0, 'vh4-micro-led blue');
  hiLed.id = 'vh4-led-high';
  const loLed = placeAt(plateOverlay, 2.7, 60.0, 'vh4-micro-led blue');
  loLed.id = 'vh4-led-low';

  // Channel selector push-buttons (CH 1..4)
  const chButtons = [];
  for (let c = 0; c < 4; c++) {
    const host = placeAt(plateOverlay, U_COLS[c], 17.8, 'vh4-abs-control vh4-btn-host');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = `btn-vh4-ch${c + 1}`;
    btn.className = 'vh4-led-btn';
    btn.title = `Channel ${c + 1}`;
    btn.setAttribute('aria-label', `Channel ${c + 1}`);
    const img = document.createElement('img');
    img.src = BTN_SPRITES.off;
    img.alt = `CH ${c + 1}`;
    img.draggable = false;
    btn.appendChild(img);
    host.appendChild(btn);
    btn.addEventListener('click', () => {
      ctx.setParam('vh4ToolMode', 0);
      ctx.setParam('vh4Channel', c);
      syncVh4Indicators();
    });
    chButtons.push({ btn, img });
  }

  // Dedicated "Tool" 3-profile Adam Jones push-button (Red=AJ3, Green=AJ, Blue=AJ2)
  const toolHost = placeAt(plateOverlay, 72.8, 17.8, 'vh4-abs-control vh4-btn-host');
  const toolBtn = document.createElement('button');
  toolBtn.type = 'button';
  toolBtn.id = 'btn-vh4-tool';
  toolBtn.className = 'vh4-led-btn';
  toolBtn.title = 'Tool (Click to cycle: AJ3 Red / AJ Green / AJ2 Blue)';
  toolBtn.setAttribute('aria-label', 'Tool AJ Profile Selector');
  const toolImg = document.createElement('img');
  toolImg.src = BTN_SPRITES.off;
  toolImg.alt = 'Tool';
  toolImg.draggable = false;
  toolBtn.appendChild(toolImg);
  toolHost.appendChild(toolBtn);

  toolBtn.addEventListener('click', () => {
    const cur = Math.round(ctx.state.params.vh4ToolMode ?? 0);
    const next = cur === 0 ? 1 : (cur === 1 ? 2 : (cur === 2 ? 3 : 1));
    const prof = VH4_TOOL_PROFILES[String(next)];
    ctx.setParam('vh4ToolMode', next);
    if (prof) {
      const chIdx = prof.channel - 1;
      const chPrefix = `vh4Ch${prof.channel}`;
      ctx.setParam('vh4Channel', chIdx);
      const snapUpdates = {
        [`${chPrefix}Gain`]: prof.gain,
        [`${chPrefix}Volume`]: prof.volume,
        [`${chPrefix}Treble`]: prof.treble,
        [`${chPrefix}Mid`]: prof.mid,
        [`${chPrefix}Bass`]: prof.bass,
        vh4Deep: prof.deep,
        vh4Presence: prof.presence,
      };
      for (const [pid, val] of Object.entries(snapUpdates)) {
        ctx.setParam(pid, val);
      }
      k.applyAll(ctx.state.params);
    }
    syncVh4Indicators();
  });

  // CH 1 & CH 2 Bright mini toggle switches + tiny blue LEDs
  const brightLeds = [];
  for (const [idx, uSw, uLed] of [[1, 20.4, 21.8], [2, 33.4, 34.8]]) {
    const pid = `vh4Ch${idx}Bright`;
    const swHost = placeAt(plateOverlay, uSw, 16.5, 'vh4-abs-control vh4-bright-host');
    k.createHardwareSwitch(swHost, {
      id: pid,
      label: `CH ${idx} Bright`,
      variant: 'toggle',
      defaultVal: ctx.state.params[pid] ?? 0,
      hideCaption: true,
    });
    swHost.addEventListener('click', () => queueMicrotask(syncVh4Indicators));
    const led = placeAt(plateOverlay, uLed, 16.5, 'vh4-micro-led blue');
    led.id = `vh4-led-ch${idx}-bright`;
    brightLeds.push({ pid, led });
  }

  // 20 Staggered diagonal preamp knobs (4 channels x 5 rows)
  const knobHosts = [];
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 5; r++) {
      const u = U_COLS[c] + r * DU_PER_ROW;
      const v = V_ROWS[r];
      const rk = ROW_KEYS[r];
      const pid = `vh4Ch${c + 1}${rk.suffix}`;
      const host = placeAt(plateOverlay, u, v, 'vh4-abs-control vh4-knob-host');
      host.dataset.ch = String(c);
      k.createSpriteKnob(host, {
        id: pid,
        label: `CH ${c + 1} ${rk.label}`,
        sprite: 'assets/knobs/diezel_pointer.webp?v=0aca8a286e',
        sizePx: 18,
        showTicks: false,
        hideLabel: true,
        min: 0,
        max: 10,
        defaultVal: ctx.state.params[pid] ?? rk.def[c],
        step: 0.1,
      });
      knobHosts.push(host);
    }
  }

  // 3 Global power-amp knobs (Master Volume, Presence, Deep)
  for (const mk of MASTER_KNOBS) {
    const host = placeAt(plateOverlay, mk.u, mk.v, 'vh4-abs-control vh4-knob-host');
    k.createSpriteKnob(host, {
      id: mk.id,
      label: mk.label,
      sprite: 'assets/knobs/diezel_pointer.webp?v=0aca8a286e',
      sizePx: 18,
      showTicks: false,
      hideLabel: true,
      min: 0,
      max: 10,
      defaultVal: ctx.state.params[mk.id] ?? mk.def,
      step: 0.1,
    });
  }

  // Mute round red push-button
  const muteHost = placeAt(plateOverlay, 87.6, 45.0, 'vh4-abs-control vh4-btn-host');
  const muteBtn = document.createElement('button');
  muteBtn.type = 'button';
  muteBtn.id = 'btn-vh4-mute';
  muteBtn.className = 'vh4-led-btn';
  muteBtn.title = 'Mute Output';
  muteBtn.setAttribute('aria-label', 'Mute');
  const muteImg = document.createElement('img');
  muteImg.src = BTN_SPRITES.off;
  muteImg.alt = 'Mute';
  muteImg.draggable = false;
  muteBtn.appendChild(muteImg);
  muteHost.appendChild(muteBtn);
  muteBtn.addEventListener('click', () => {
    const next = (ctx.state.params.vh4Mute ?? 0) >= 0.5 ? 0 : 1;
    ctx.setParam('vh4Mute', next);
    syncVh4Indicators();
  });

  // Far-right ON / POWER rocker (toggles A2 FULL / LITE cleanly on the real VH4 power rocker!)
  const pwrHost = placeAt(plateOverlay, 95.6, 49.5, 'vh4-abs-control vh4-rocker-host');
  k.createHardwareSwitch(pwrHost, {
    id: `${prefix}A2Full`,
    label: 'POWER (A2 FULL / LITE)',
    variant: 'rocker-red',
    defaultVal: ctx.state.params[`${prefix}A2Full`] ?? 1,
    hideCaption: true,
  });

  // Optional dual-chain PAN control
  if (isDual) {
    const panHost = placeAt(plateOverlay, 87.6, 74.0, 'vh4-abs-control vh4-knob-host');
    k.createSpriteKnob(panHost, {
      id: `${prefix}Pan`,
      label: `PAN ${prefix === 'ampB' ? 'B' : 'A'}`,
      sprite: 'assets/knobs/diezel_pointer.webp?v=0aca8a286e',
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

  function syncVh4Indicators() {
    const toolMode = Math.round(ctx.state.params.vh4ToolMode ?? 0);
    const ch = Math.max(0, Math.min(3, Math.round(ctx.state.params.vh4Channel ?? 2)));
    const muted = (ctx.state.params.vh4Mute ?? 0) >= 0.5;

    chButtons.forEach(({ btn, img }, idx) => {
      const active = toolMode === 0 && idx === ch;
      img.src = active ? BTN_SPRITES.red : BTN_SPRITES.off;
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    const toolColor = VH4_TOOL_COLORS[toolMode] || 'off';
    toolImg.src = BTN_SPRITES[toolColor];
    toolBtn.setAttribute('aria-pressed', toolMode > 0 ? 'true' : 'false');
    toolBtn.title = `Tool: ${VH4_TOOL_LABELS[toolMode] || 'Off'} (click to cycle AJ3 Red → AJ Green → AJ2 Blue)`;

    muteImg.src = muted ? BTN_SPRITES.red : BTN_SPRITES.off;
    muteBtn.setAttribute('aria-pressed', muted ? 'true' : 'false');

    brightLeds.forEach(({ pid, led }) => {
      led.classList.toggle('on', (ctx.state.params[pid] ?? 0) >= 0.5);
    });

    const activeCh = toolMode === 1 ? 2 : (toolMode === 2 || toolMode === 3 ? 3 : ch);
    knobHosts.forEach((host) => {
      if (host.dataset.ch !== undefined) {
        host.classList.toggle('vh4-knob-active-ch', Number(host.dataset.ch) === activeCh);
      }
    });

    applyJackState();
  }

  k.applyAll(ctx.state.params);
  syncVh4Indicators();

  return { syncVh4Indicators };
}
