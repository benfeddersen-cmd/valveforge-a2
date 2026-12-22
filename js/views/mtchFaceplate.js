// Authentic Matchless HC-30 / HD-30 2-Channel Front-Panel Interactive Overlay
// 4 interactive 1/4" input jacks (CH I 1/2, CH II 1/2) with physical moving cable plug,
// 7 vintage cream chicken-head pointer knobs (CH I Vol/Bass/Treble, CH II Vol/6-Pos Tone, Cut, Master),
// 4-mode Boutique Pedal BOOST illuminated push-button (Amber/Red/Blue/Green),
// Master Push-Pull Bypass micro-button, Sapphire Jewel, 30W/15W toggle, and ON/LITE A2 toggle.

import { ALL_CUSTOM_PLATE_CLASSES } from './ampSkinLayouts.js?v=6468d887a7';
import { MTCH_PEDAL_PROFILES, MTCH_PEDAL_LABELS, MTCH_PEDAL_COLORS } from '../mtchMatrix.js?v=6468d887a7';

export const MTCH_PLATE = {
  left: 19.63,
  top: 20.73,
  width: 60.74,
  height: 12.55,
};

const BTN_SPRITES = {
  off:   'assets/hw/vh4_btn_off.webp?v=6468d887a7',
  amber: 'assets/hw/vh4_btn_amber.webp?v=6468d887a7',
  red:   'assets/hw/vh4_btn_red.webp?v=6468d887a7',
  blue:  'assets/hw/vh4_btn_blue.webp?v=6468d887a7',
  green: 'assets/hw/vh4_btn_green.webp?v=6468d887a7',
};

export function mtchPlateToStage(uPct, vPct) {
  return {
    leftPct: MTCH_PLATE.left + (uPct / 100) * MTCH_PLATE.width,
    topPct: MTCH_PLATE.top + (vPct / 100) * MTCH_PLATE.height,
  };
}

const JACK_DEFS = [
  { id: 'btn-mtch-ch1-hi', ch: 0, low: 0, u: 4.5,  v: 30.0, title: 'Channel I Input 1 (12AX7 High Sensitivity, 0 dB)' },
  { id: 'btn-mtch-ch1-lo', ch: 0, low: 1, u: 4.5,  v: 74.0, title: 'Channel I Input 2 (12AX7 Low Sensitivity, -6 dB)' },
  { id: 'btn-mtch-ch2-hi', ch: 1, low: 0, u: 37.6, v: 30.0, title: 'Channel II Input 1 (EF86 Pentode High Sensitivity, 0 dB)' },
  { id: 'btn-mtch-ch2-lo', ch: 1, low: 1, u: 37.6, v: 74.0, title: 'Channel II Input 2 (EF86 Pentode Low Sensitivity, -6 dB)' },
];

function placeAt(parent, uPct, vPct, className = 'mtch-abs-control') {
  const el = document.createElement('div');
  el.className = className;
  el.style.left = `${uPct.toFixed(2)}%`;
  el.style.top = `${vPct.toFixed(2)}%`;
  parent.appendChild(el);
  return el;
}

export function renderMtchFaceplate({ plateOverlay, jacksLayer, cableEl, k, ctx, prefix, isDual }) {
  plateOverlay.classList.remove(...ALL_CUSTOM_PLATE_CLASSES);
  plateOverlay.classList.add('mtch-custom-plate');
  plateOverlay.style.left = `${MTCH_PLATE.left}%`;
  plateOverlay.style.top = `${MTCH_PLATE.top}%`;
  plateOverlay.style.width = `${MTCH_PLATE.width}%`;
  plateOverlay.style.height = `${MTCH_PLATE.height}%`;
  plateOverlay.style.padding = '0';
  plateOverlay.style.display = 'block';
  plateOverlay.innerHTML = '';

  const applyJackState = () => {
    const pedalMode = Math.round(ctx.state.params.mtchPedalMode ?? 0);
    const activeCh = pedalMode > 0 ? 0 : Math.max(0, Math.min(1, Math.round(ctx.state.params.mtchChannel ?? 0)));
    const isLow = (ctx.state.params.mtchInputLow ?? 0) >= 0.5 ? 1 : 0;
    const match = JACK_DEFS.find((j) => j.ch === activeCh && j.low === isLow) || JACK_DEFS[0];
    const stagePt = mtchPlateToStage(match.u, match.v);

    cableEl.style.left = `${stagePt.leftPct.toFixed(2)}%`;
    cableEl.style.top = `${stagePt.topPct.toFixed(2)}%`;
    const cableImg = cableEl.querySelector('img');
    if (cableImg && !cableImg.getAttribute('src')?.endsWith('assets/hw/cable_plug_left.webp?v=6468d887a7')) {
      cableImg.src = 'assets/hw/cable_plug_left.webp?v=6468d887a7';
    }
    cableEl.classList.remove('flip-x');
    cableEl.style.transform = 'translate(-49.9%, -5.04%)';

    jacksLayer.querySelectorAll('.mtch-jack-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.id === match.id);
    });
  };

  // 4 Interactive 1/4" hex jack sockets (CH I 1/2, CH II 1/2)
  jacksLayer.style.pointerEvents = 'none';
  jacksLayer.innerHTML = JACK_DEFS.map((j) => {
    const pt = mtchPlateToStage(j.u, j.v);
    return `
      <button type="button" class="amp-jack-socket mtch-jack-btn" id="${j.id}"
        style="left:${pt.leftPct.toFixed(2)}%;top:${pt.topPct.toFixed(2)}%;pointer-events:auto;"
        title="${j.title}" aria-label="${j.title}">
        <img src="assets/hw/jack_socket.webp?v=6468d887a7" alt="" draggable="false" />
      </button>
    `;
  }).join('');

  for (const j of JACK_DEFS) {
    const btn = jacksLayer.querySelector(`#${j.id}`);
    btn?.addEventListener('click', () => {
      ctx.setParam('mtchPedalMode', 0);
      ctx.setParam('mtchChannel', j.ch);
      ctx.setParam('mtchInputLow', j.low);
      syncMtchIndicators();
    });
  }

  // 7 Vintage cream Matchless chicken-head pointer knobs (centered on shaft pivot)
  const knobHosts = [];
  const knobDefs = [
    { id: 'mtchCh1Volume', label: 'CH I Volume', u: 13.0, ch: '0', min: 0, max: 10, def: 4.0, step: 0.1, decimals: 1 },
    { id: 'mtchCh1Bass',   label: 'CH I Bass',   u: 21.2, ch: '0', min: 0, max: 10, def: 1.0, step: 0.1, decimals: 1 },
    { id: 'mtchCh1Treble', label: 'CH I Treble', u: 29.4, ch: '0', min: 0, max: 10, def: 3.0, step: 0.1, decimals: 1 },
    { id: 'mtchCh2Volume', label: 'CH II Volume',u: 46.2, ch: '1', min: 0, max: 10, def: 3.0, step: 0.1, decimals: 1 },
    {
      id: 'mtchCh2Tone',
      label: 'CH II Tone',
      u: 54.6,
      ch: '1',
      min: 1,
      max: 6,
      def: 6,
      step: 1,
      decimals: 0,
      formatValue: (v) => `Pos ${Math.round(v)}`,
    },
    { id: 'mtchCut',    label: 'Cut (Hi Roll-Off)', u: 71.2, ch: '', min: 0, max: 10, def: 9.0, step: 0.1, decimals: 1 },
    { id: 'mtchMaster', label: 'Master Volume',     u: 79.4, ch: '', min: 0, max: 10, def: 6.5, step: 0.1, decimals: 1 },
  ];

  for (const kd of knobDefs) {
    const host = placeAt(plateOverlay, kd.u, 57.0, 'mtch-abs-control mtch-knob-host');
    if (kd.ch) host.dataset.ch = kd.ch;
    k.createSpriteKnob(host, {
      id: kd.id,
      label: kd.label,
      sprite: 'assets/knobs/matchless_cream.webp?v=6468d887a7',
      sizePx: 44,
      showTicks: false,
      hideLabel: true,
      min: kd.min,
      max: kd.max,
      defaultVal: ctx.state.params[kd.id] ?? kd.def,
      step: kd.step,
      decimals: kd.decimals,
      formatValue: kd.formatValue || null,
    });
    knobHosts.push(host);
  }

  // Dedicated 4-Mode Boutique Pedal BOOST button (Amber=Timmy, Red=Timmy+Klon, Blue=Zendrive, Green=Fuzz Face Ge)
  const pedalHost = placeAt(plateOverlay, 64.6, 57.0, 'mtch-abs-control mtch-btn-host');
  const pedalBtn = document.createElement('button');
  pedalBtn.type = 'button';
  pedalBtn.id = 'btn-mtch-pedal';
  pedalBtn.className = 'vh4-led-btn mtch-boost-btn';
  pedalBtn.setAttribute('aria-label', 'Boutique Pedal Boost Selector');
  const pedalImg = document.createElement('img');
  pedalImg.src = BTN_SPRITES.off;
  pedalImg.alt = 'BOOST';
  pedalImg.draggable = false;
  pedalBtn.appendChild(pedalImg);
  pedalHost.appendChild(pedalBtn);

  const applyPedalMode = (next) => {
    const clamped = Math.max(0, Math.min(4, Math.round(next)));
    ctx.setParam('mtchPedalMode', clamped);
    if (clamped >= 1) {
      const prof = MTCH_PEDAL_PROFILES[String(clamped)];
      ctx.setParam('mtchChannel', 0);
      ctx.setParam('mtchInputLow', 0);
      if (prof) {
        const snapUpdates = {
          mtchCh1Volume: prof.volume,
          mtchCh1Bass: prof.bass,
          mtchCh1Treble: prof.treble,
          mtchCut: prof.cut,
          mtchMaster: prof.master,
        };
        for (const [pid, val] of Object.entries(snapUpdates)) {
          ctx.setParam(pid, val);
        }
        k.applyAll(ctx.state.params);
      }
    }
    syncMtchIndicators();
  };

  pedalBtn.addEventListener('click', () => {
    const cur = Math.round(ctx.state.params.mtchPedalMode ?? 0);
    const next = cur >= 4 ? 0 : cur + 1;
    applyPedalMode(next);
  });

  // Master Push-Pull Bypass micro-button under BYP legend
  const mvBypHost = placeAt(plateOverlay, 84.4, 34.0, 'mtch-abs-control mtch-mv-byp-host');
  const mvBypBtn = document.createElement('button');
  mvBypBtn.type = 'button';
  mvBypBtn.id = 'btn-mtch-mv-byp';
  mvBypBtn.className = 'mtch-mv-byp-btn';
  mvBypBtn.title = 'Master Volume Push-Pull Bypass (wide-open Class-A power stage)';
  mvBypBtn.setAttribute('aria-label', 'Master Volume Bypass');
  mvBypHost.appendChild(mvBypBtn);
  mvBypBtn.addEventListener('click', () => {
    const next = (ctx.state.params.mtchMasterBypass ?? 0) >= 0.5 ? 0 : 1;
    ctx.setParam('mtchMasterBypass', next);
    syncMtchIndicators();
  });

  // Sapphire blue pilot jewel
  const jewelHost = placeAt(plateOverlay, 86.0, 55.0, 'mtch-abs-control mtch-jewel-host');
  jewelHost.innerHTML = `<img class="pilot-jewel-sprite jewel-blue" src="assets/hw/jewel_blue.webp?v=6468d887a7" alt="Power" draggable="false" />`;

  // 30W / 15W Half-Power chrome toggle (UP = 30W [mtchHalfPower=0], DOWN = 15W [mtchHalfPower=1])
  const pwrModeHost = placeAt(plateOverlay, 91.4, 55.0, 'mtch-abs-control mtch-toggle-host');
  const pwrModeBtn = document.createElement('button');
  pwrModeBtn.type = 'button';
  pwrModeBtn.id = 'btn-mtch-power-mode';
  pwrModeBtn.className = 'hw-sprite-switch toggle mtch-toggle-btn';
  pwrModeBtn.title = 'Power Mode: 30W Full (Up) / 15W Half Power (Down)';
  pwrModeBtn.setAttribute('aria-label', '30W / 15W Power Mode');
  const pwrModeImg = document.createElement('img');
  pwrModeImg.src = 'assets/hw/toggle_up.webp?v=6468d887a7';
  pwrModeImg.alt = '30W/15W';
  pwrModeImg.draggable = false;
  pwrModeBtn.appendChild(pwrModeImg);
  pwrModeHost.appendChild(pwrModeBtn);

  const renderHalfPower = (v) => {
    const isHalf = v >= 0.5;
    pwrModeImg.src = isHalf ? 'assets/hw/toggle_down.webp?v=6468d887a7' : 'assets/hw/toggle_up.webp?v=6468d887a7';
    pwrModeBtn.setAttribute('aria-pressed', isHalf ? 'true' : 'false');
    pwrModeBtn.title = isHalf ? 'Power Mode: 15W Half Power (Down)' : 'Power Mode: 30W Full Power (Up)';
  };
  k.registerCustom('mtchHalfPower', renderHalfPower);
  pwrModeBtn.addEventListener('click', () => {
    const next = (ctx.state.params.mtchHalfPower ?? 0) >= 0.5 ? 0 : 1;
    ctx.setParam('mtchHalfPower', next);
    renderHalfPower(next);
  });

  // Far-right ON / LITE chrome toggle (controls A2 FULL / LITE)
  const a2Host = placeAt(plateOverlay, 96.2, 55.0, 'mtch-abs-control mtch-toggle-host');
  k.createHardwareSwitch(a2Host, {
    id: `${prefix}A2Full`,
    label: 'ON (A2 FULL / LITE)',
    variant: 'toggle',
    defaultVal: ctx.state.params[`${prefix}A2Full`] ?? 1,
    hideCaption: true,
  });

  // Optional dual-chain PAN control
  if (isDual) {
    const panHost = placeAt(plateOverlay, 64.6, 86.0, 'mtch-abs-control mtch-knob-host');
    k.createSpriteKnob(panHost, {
      id: `${prefix}Pan`,
      label: `PAN ${prefix === 'ampB' ? 'B' : 'A'}`,
      sprite: 'assets/knobs/matchless_cream.webp?v=6468d887a7',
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

  function syncMtchIndicators() {
    const pedalMode = Math.max(0, Math.min(4, Math.round(ctx.state.params.mtchPedalMode ?? 0)));
    const ch = Math.max(0, Math.min(1, Math.round(ctx.state.params.mtchChannel ?? 0)));
    const activeCh = pedalMode > 0 ? 0 : ch;
    const mvByp = (ctx.state.params.mtchMasterBypass ?? 0) >= 0.5;
    const isHalf = (ctx.state.params.mtchHalfPower ?? 0) >= 0.5;

    const color = MTCH_PEDAL_COLORS[pedalMode] || 'off';
    pedalImg.src = BTN_SPRITES[color];
    pedalBtn.setAttribute('aria-pressed', pedalMode > 0 ? 'true' : 'false');
    pedalBtn.title = `BOOST: ${MTCH_PEDAL_LABELS[pedalMode] || 'Off'} (click to cycle Off → Timmy → Timmy+Klon → Zendrive → Fuzz Ge)`;

    mvBypBtn.classList.toggle('on', mvByp);
    mvBypBtn.setAttribute('aria-pressed', mvByp ? 'true' : 'false');
    renderHalfPower(isHalf ? 1 : 0);

    knobHosts.forEach((host) => {
      if (host.dataset.ch !== undefined) {
        host.classList.toggle('mtch-knob-active-ch', Number(host.dataset.ch) === activeCh);
      }
    });

    applyJackState();
  }

  k.applyAll(ctx.state.params);
  syncMtchIndicators();

  return { syncMtchIndicators, applyPedalMode };
}
