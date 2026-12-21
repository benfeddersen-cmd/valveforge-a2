// Authentic PRS MT 15 Mark Tremonti 2-Channel Front-Panel Interactive Overlay
// A2 Full/Lite & 15W/7W toggles, PRESENCE/MASTER, [CLEAN] (BASS/MID/TREB + Pull-Boost/VOL),
// [LEAD] (BASS/MID/TREB + Pull-Overdrive/GAIN), LEAD/CLEAN toggle + red/blue micro-LEDs, and right-side jack.

export const PRS_PLATE = {
  left: 23.0,
  top: 50.8,
  width: 54.0,
  height: 15.4,
};

const ALL_PLATE_CLASSES = [
  'compact-plate',
  'vh4-custom-plate',
  'mtch-custom-plate',
  'slo-custom-plate',
  'fndr-custom-plate',
  'morg-custom-plate',
  'prs-custom-plate',
  'pv5150-custom-plate',
  'evh-custom-plate',
];

export function prsPlateToStage(uPct, vPct) {
  return {
    leftPct: PRS_PLATE.left + (uPct / 100) * PRS_PLATE.width,
    topPct: PRS_PLATE.top + (vPct / 100) * PRS_PLATE.height,
  };
}

function placeAt(parent, uPct, vPct, className = 'prs-abs-control') {
  const el = document.createElement('div');
  el.className = className;
  el.style.left = `${uPct.toFixed(2)}%`;
  el.style.top = `${vPct.toFixed(2)}%`;
  parent.appendChild(el);
  return el;
}

export function renderPrsFaceplate({ plateOverlay, jacksLayer, cableEl, k, ctx, prefix, isDual }) {
  plateOverlay.classList.remove(...ALL_PLATE_CLASSES);
  plateOverlay.classList.add('prs-custom-plate');
  plateOverlay.style.left = `${PRS_PLATE.left}%`;
  plateOverlay.style.top = `${PRS_PLATE.top}%`;
  plateOverlay.style.width = `${PRS_PLATE.width}%`;
  plateOverlay.style.height = `${PRS_PLATE.height}%`;
  plateOverlay.style.padding = '0';
  plateOverlay.style.display = 'block';
  plateOverlay.innerHTML = '';

  // Single 1/4" hex jack socket + right-side plugged Switchcraft cable
  const jackPt = prsPlateToStage(95.9, 59.0);
  jacksLayer.style.pointerEvents = 'none';
  jacksLayer.innerHTML = `
    <div class="amp-jack-socket active" style="left:${jackPt.leftPct.toFixed(2)}%;top:${jackPt.topPct.toFixed(2)}%;">
      <img src="assets/hw/jack_socket.webp" alt="" draggable="false" />
    </div>
  `;
  const cableImg = cableEl.querySelector('img');
  if (cableImg && !cableImg.getAttribute('src')?.endsWith('assets/hw/cable_plug_right.webp')) {
    cableImg.src = 'assets/hw/cable_plug_right.webp';
  }
  cableEl.style.left = `${jackPt.leftPct.toFixed(2)}%`;
  cableEl.style.top = `${jackPt.topPct.toFixed(2)}%`;
  cableEl.classList.remove('flip-x');
  cableEl.style.transform = 'translate(-49.9%, -5.04%)';

  // Power (A2 Full/Lite) & Standby (15W Full / 7W Half)
  const a2Host = placeAt(plateOverlay, 5.4, 59.0, 'prs-abs-control prs-toggle-host');
  k.createHardwareSwitch(a2Host, {
    id: `${prefix}A2Full`,
    label: 'POWER (A2 FULL / LITE)',
    variant: 'toggle',
    defaultVal: ctx.state.params[`${prefix}A2Full`] ?? 1,
    hideCaption: true,
  });

  const pwrModeHost = placeAt(plateOverlay, 11.4, 59.0, 'prs-abs-control prs-toggle-host');
  const pwrModeBtn = document.createElement('button');
  pwrModeBtn.type = 'button';
  pwrModeBtn.id = 'btn-prs-power';
  pwrModeBtn.className = 'hw-sprite-switch toggle prs-toggle-btn';
  pwrModeBtn.setAttribute('aria-label', 'Power Mode (15W Full / 7W Half)');
  const pwrModeImg = document.createElement('img');
  pwrModeImg.src = 'assets/hw/toggle_up.webp';
  pwrModeImg.alt = '15W / 7W';
  pwrModeImg.draggable = false;
  pwrModeBtn.appendChild(pwrModeImg);
  pwrModeHost.appendChild(pwrModeBtn);
  pwrModeBtn.addEventListener('click', () => {
    const next = (ctx.state.params.prsHalfPower ?? 0) >= 0.5 ? 0 : 1;
    ctx.setParam('prsHalfPower', next);
    syncPrsIndicators();
  });

  // 10 fluted black PRS knobs (0..10 scale)
  const knobHosts = [];
  const knobDefs = [
    { id: 'prsPresence',    label: 'Presence',     u: 18.2, ch: '',  def: 5.0 },
    { id: 'prsMaster',      label: 'Master',       u: 25.2, ch: '',  def: 5.5 },
    { id: 'prsCleanBass',   label: 'Clean Bass',   u: 33.8, ch: '0', def: 5.0 },
    { id: 'prsCleanMid',    label: 'Clean Middle', u: 40.8, ch: '0', def: 5.0 },
    { id: 'prsCleanTreble', label: 'Clean Treble', u: 47.8, ch: '0', def: 7.5 },
    { id: 'prsCleanVolume', label: 'Clean Volume', u: 54.8, ch: '0', def: 3.5 },
    { id: 'prsLeadBass',    label: 'Lead Bass',    u: 63.6, ch: '1', def: 5.5 },
    { id: 'prsLeadMid',     label: 'Lead Middle',  u: 70.6, ch: '1', def: 5.0 },
    { id: 'prsLeadTreble',  label: 'Lead Treble',  u: 77.6, ch: '1', def: 6.0 },
    { id: 'prsLeadGain',    label: 'Lead Gain',    u: 84.6, ch: '1', def: 6.0 },
  ];

  for (const kd of knobDefs) {
    const host = placeAt(plateOverlay, kd.u, 59.0, 'prs-abs-control prs-knob-host');
    if (kd.ch) host.dataset.ch = kd.ch;
    k.createSpriteKnob(host, {
      id: kd.id,
      label: kd.label,
      sprite: 'assets/knobs/soldano_fluted.webp',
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

  // Push-pull BOOST & OD pill buttons below Treble knobs
  const boostHost = placeAt(plateOverlay, 47.8, 82.0, 'prs-abs-control');
  const boostBtn = document.createElement('button');
  boostBtn.type = 'button';
  boostBtn.id = 'btn-prs-clean-boost';
  boostBtn.className = 'prs-pull-pill blue';
  boostBtn.textContent = 'BOOST';
  boostBtn.setAttribute('aria-label', 'Clean Pull-Boost');
  boostHost.appendChild(boostBtn);
  boostBtn.addEventListener('click', () => {
    const next = (ctx.state.params.prsCleanBoost ?? 0) >= 0.5 ? 0 : 1;
    ctx.setParam('prsChannel', 0);
    ctx.setParam('prsCleanBoost', next);
    syncPrsIndicators();
  });

  const odHost = placeAt(plateOverlay, 77.6, 82.0, 'prs-abs-control');
  const odBtn = document.createElement('button');
  odBtn.type = 'button';
  odBtn.id = 'btn-prs-lead-od';
  odBtn.className = 'prs-pull-pill red';
  odBtn.textContent = 'OD';
  odBtn.setAttribute('aria-label', 'Lead Pull-Overdrive');
  odHost.appendChild(odBtn);
  odBtn.addEventListener('click', () => {
    const next = (ctx.state.params.prsLeadOverdrive ?? 0) >= 0.5 ? 0 : 1;
    ctx.setParam('prsChannel', 1);
    ctx.setParam('prsLeadOverdrive', next);
    syncPrsIndicators();
  });

  // Channel toggle (UP = 1 LEAD, DOWN = 0 CLEAN) + red/blue micro-LEDs
  const leadLed = document.createElement('span');
  leadLed.className = 'prs-micro-led red';
  leadLed.style.left = '91.00%';
  leadLed.style.top = '29.00%';
  plateOverlay.appendChild(leadLed);

  const cleanLed = document.createElement('span');
  cleanLed.className = 'prs-micro-led blue';
  cleanLed.style.left = '91.00%';
  cleanLed.style.top = '86.00%';
  plateOverlay.appendChild(cleanLed);

  const chHost = placeAt(plateOverlay, 91.0, 59.0, 'prs-abs-control prs-mini-toggle-host');
  const chBtn = document.createElement('button');
  chBtn.type = 'button';
  chBtn.id = 'btn-prs-channel';
  chBtn.className = 'hw-sprite-switch toggle prs-mini-toggle-btn';
  chBtn.setAttribute('aria-label', 'MT 15 Channel (Lead / Clean)');
  const chImg = document.createElement('img');
  chImg.src = 'assets/hw/toggle_up.webp';
  chImg.alt = 'Channel';
  chImg.draggable = false;
  chBtn.appendChild(chImg);
  chHost.appendChild(chBtn);
  chBtn.addEventListener('click', () => {
    const next = Math.round(ctx.state.params.prsChannel ?? 1) === 1 ? 0 : 1;
    ctx.setParam('prsChannel', next);
    syncPrsIndicators();
  });

  if (isDual) {
    const panHost = placeAt(plateOverlay, 18.2, 86.0, 'prs-abs-control prs-knob-host');
    k.createSpriteKnob(panHost, {
      id: `${prefix}Pan`,
      label: `PAN ${prefix === 'ampB' ? 'B' : 'A'}`,
      sprite: 'assets/knobs/soldano_fluted.webp',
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

  function syncPrsIndicators() {
    if (!plateOverlay.classList.contains('prs-custom-plate')) return;
    const ch = Math.max(0, Math.min(1, Math.round(ctx.state.params.prsChannel ?? 1)));
    const isHalf = (ctx.state.params.prsHalfPower ?? 0) >= 0.5;
    const isCleanBst = (ctx.state.params.prsCleanBoost ?? 0) >= 0.5;
    const isLeadOd = (ctx.state.params.prsLeadOverdrive ?? 0) >= 0.5;

    pwrModeImg.src = isHalf ? 'assets/hw/toggle_down.webp' : 'assets/hw/toggle_up.webp';
    pwrModeBtn.setAttribute('aria-pressed', isHalf ? 'true' : 'false');
    pwrModeBtn.title = isHalf ? 'Power Mode: 7W Half Power (Down)' : 'Power Mode: 15W Full Power (Up)';

    chImg.src = ch === 1 ? 'assets/hw/toggle_up.webp' : 'assets/hw/toggle_down.webp';
    chBtn.setAttribute('aria-pressed', ch === 1 ? 'true' : 'false');
    chBtn.title = ch === 1 ? 'Channel: LEAD (Up)' : 'Channel: CLEAN (Down)';

    leadLed.classList.toggle('on', ch === 1);
    cleanLed.classList.toggle('on', ch === 0);

    boostBtn.classList.toggle('active', isCleanBst);
    boostBtn.setAttribute('aria-pressed', isCleanBst ? 'true' : 'false');
    odBtn.classList.toggle('active', isLeadOd);
    odBtn.setAttribute('aria-pressed', isLeadOd ? 'true' : 'false');

    knobHosts.forEach((host) => {
      if (host.dataset.ch !== undefined) {
        const match = Number(host.dataset.ch) === ch;
        host.classList.toggle('prs-knob-active-ch', match);
        host.classList.toggle('prs-ch-lead', match && ch === 1);
        host.classList.toggle('prs-ch-clean', match && ch === 0);
      }
    });
  }

  k.registerCustom('prsChannel', () => syncPrsIndicators());
  k.registerCustom('prsHalfPower', () => syncPrsIndicators());
  k.registerCustom('prsCleanBoost', () => syncPrsIndicators());
  k.registerCustom('prsLeadOverdrive', () => syncPrsIndicators());

  k.applyAll(ctx.state.params);
  syncPrsIndicators();

  return { syncPrsIndicators };
}
