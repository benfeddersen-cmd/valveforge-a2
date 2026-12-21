// Authentic EVH 5150III 100S Black Stealth 3-Channel Front-Panel Interactive Overlay
// Left-side 1/4" input jack + Switchcraft cable, 15 channel knobs (CH I/II/III: Gain/Low/Mid/High/Volume),
// 3 SELECT buttons + Green/Blue/Red LEDs, 3 independent PRESENCE knobs, and clickable red A2 Full/Lite jewel.

export const EVH_PLATE = {
  left: 19.3,
  top: 51.8,
  width: 61.3,
  height: 8.6,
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

const BTN_SPRITES = {
  off: 'assets/hw/vh4_btn_off.webp',
  green: 'assets/hw/vh4_btn_green.webp',
  blue: 'assets/hw/vh4_btn_blue.webp',
  red: 'assets/hw/vh4_btn_red.webp',
};

export function evhPlateToStage(uPct, vPct) {
  return {
    leftPct: EVH_PLATE.left + (uPct / 100) * EVH_PLATE.width,
    topPct: EVH_PLATE.top + (vPct / 100) * EVH_PLATE.height,
  };
}

function placeAt(parent, uPct, vPct, className = 'evh-abs-control') {
  const el = document.createElement('div');
  el.className = className;
  el.style.left = `${uPct.toFixed(2)}%`;
  el.style.top = `${vPct.toFixed(2)}%`;
  parent.appendChild(el);
  return el;
}

export function renderEvhFaceplate({ plateOverlay, jacksLayer, cableEl, k, ctx, prefix, isDual }) {
  plateOverlay.classList.remove(...ALL_PLATE_CLASSES);
  plateOverlay.classList.add('evh-custom-plate');
  plateOverlay.style.left = `${EVH_PLATE.left}%`;
  plateOverlay.style.top = `${EVH_PLATE.top}%`;
  plateOverlay.style.width = `${EVH_PLATE.width}%`;
  plateOverlay.style.height = `${EVH_PLATE.height}%`;
  plateOverlay.style.padding = '0';
  plateOverlay.style.display = 'block';
  plateOverlay.innerHTML = '';

  // Single 1/4" hex jack socket + left-side plugged Switchcraft cable
  const jackPt = evhPlateToStage(2.6, 52.0);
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

  const knobHosts = [];
  const step = 4.6;
  const strips = [
    {
      ch: 0, startU: 6.8, selU: 28.3, color: 'green', btnId: 'btn-evh-ch1', label: 'CH I',
      knobs: [
        { id: 'evhCh1Gain', label: 'CH I Gain',   def: 0.2 },
        { id: 'evhCh1Low',  label: 'CH I Low',    def: 3.0 },
        { id: 'evhCh1Mid',  label: 'CH I Mid',    def: 4.0 },
        { id: 'evhCh1High', label: 'CH I High',   def: 7.0 },
        { id: 'evhCh1Vol',  label: 'CH I Volume', def: 5.0 },
      ],
    },
    {
      ch: 1, startU: 31.4, selU: 52.9, color: 'blue', btnId: 'btn-evh-ch2', label: 'CH II',
      knobs: [
        { id: 'evhCh2Gain', label: 'CH II Gain',   def: 5.0 },
        { id: 'evhCh2Low',  label: 'CH II Low',    def: 5.0 },
        { id: 'evhCh2Mid',  label: 'CH II Mid',    def: 5.0 },
        { id: 'evhCh2High', label: 'CH II High',   def: 4.0 },
        { id: 'evhCh2Vol',  label: 'CH II Volume', def: 3.0 },
      ],
    },
    {
      ch: 2, startU: 56.0, selU: 77.5, color: 'red', btnId: 'btn-evh-ch3', label: 'CH III',
      knobs: [
        { id: 'evhCh3Gain', label: 'CH III Gain',   def: 4.0 },
        { id: 'evhCh3Low',  label: 'CH III Low',    def: 6.0 },
        { id: 'evhCh3Mid',  label: 'CH III Mid',    def: 6.0 },
        { id: 'evhCh3High', label: 'CH III High',   def: 8.0 },
        { id: 'evhCh3Vol',  label: 'CH III Volume', def: 3.0 },
      ],
    },
  ];

  const selBtns = [];
  const selLeds = [];

  for (const st of strips) {
    st.knobs.forEach((kd, i) => {
      const host = placeAt(plateOverlay, st.startU + i * step, 52.0, 'evh-abs-control evh-knob-host');
      host.dataset.ch = String(st.ch);
      host.dataset.color = st.color;
      k.createSpriteKnob(host, {
        id: kd.id,
        label: kd.label,
        sprite: 'assets/knobs/chicken_black.webp',
        sizePx: 20,
        showTicks: false,
        hideLabel: true,
        min: 0,
        max: 10,
        defaultVal: ctx.state.params[kd.id] ?? kd.def,
        step: 0.1,
        decimals: 1,
      });
      knobHosts.push(host);
    });

    const btnHost = placeAt(plateOverlay, st.selU, 47.0, 'evh-abs-control evh-btn-host');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = st.btnId;
    btn.className = 'vh4-led-btn evh-sel-btn';
    btn.setAttribute('aria-label', `Select ${st.label}`);
    btn.title = `Select ${st.label}`;
    const img = document.createElement('img');
    img.src = BTN_SPRITES.off;
    img.alt = st.label;
    img.draggable = false;
    btn.appendChild(img);
    btnHost.appendChild(btn);
    btn.addEventListener('click', () => {
      ctx.setParam('evhChannel', st.ch);
      syncEvhIndicators();
    });
    selBtns.push({ ch: st.ch, color: st.color, btn, img });

    const led = document.createElement('span');
    led.className = `evh-micro-led ${st.color}`;
    led.style.left = `${st.selU.toFixed(2)}%`;
    led.style.top = '74.00%';
    plateOverlay.appendChild(led);
    selLeds.push({ ch: st.ch, el: led });
  }

  // 3 independent PRESENCE knobs
  const presDefs = [
    { id: 'evhCh1Pres', label: 'CH I Presence',   u: 81.2, ch: '0', color: 'green', def: 6.0 },
    { id: 'evhCh2Pres', label: 'CH II Presence',  u: 86.0, ch: '1', color: 'blue',  def: 3.0 },
    { id: 'evhCh3Pres', label: 'CH III Presence', u: 90.8, ch: '2', color: 'red',   def: 6.0 },
  ];
  for (const pd of presDefs) {
    const host = placeAt(plateOverlay, pd.u, 52.0, 'evh-abs-control evh-knob-host');
    host.dataset.ch = pd.ch;
    host.dataset.color = pd.color;
    k.createSpriteKnob(host, {
      id: pd.id,
      label: pd.label,
      sprite: 'assets/knobs/chicken_black.webp',
      sizePx: 20,
      showTicks: false,
      hideLabel: true,
      min: 0,
      max: 10,
      defaultVal: ctx.state.params[pd.id] ?? pd.def,
      step: 0.1,
      decimals: 1,
    });
    knobHosts.push(host);
  }

  // Clickable red pilot jewel toggling A2 Full / Lite
  const jewelHost = placeAt(plateOverlay, 96.2, 52.0, 'evh-abs-control evh-jewel-host');
  const jewelBtn = document.createElement('button');
  jewelBtn.type = 'button';
  jewelBtn.id = 'btn-evh-jewel-a2';
  jewelBtn.className = 'evh-jewel-btn';
  jewelBtn.setAttribute('aria-label', 'Toggle A2 Full / Lite');
  jewelBtn.innerHTML = `<img class="pilot-jewel-sprite jewel-red" src="assets/hw/jewel_red.webp" alt="A2 Power" draggable="false" />`;
  jewelHost.appendChild(jewelBtn);
  jewelBtn.addEventListener('click', () => {
    const key = `${prefix}A2Full`;
    const next = (ctx.state.params[key] ?? 1) >= 0.5 ? 0 : 1;
    ctx.setParam(key, next);
    syncEvhIndicators();
  });

  if (isDual) {
    const panHost = placeAt(plateOverlay, 96.2, 84.0, 'evh-abs-control evh-knob-host');
    k.createSpriteKnob(panHost, {
      id: `${prefix}Pan`,
      label: `PAN ${prefix === 'ampB' ? 'B' : 'A'}`,
      sprite: 'assets/knobs/chicken_black.webp',
      sizePx: 13,
      showTicks: false,
      hideLabel: true,
      min: -1,
      max: 1,
      defaultVal: prefix === 'ampB' ? 0.75 : -0.75,
      step: 0.01,
      decimals: 2,
    });
  }

  function syncEvhIndicators() {
    if (!plateOverlay.classList.contains('evh-custom-plate')) return;
    const ch = Math.max(0, Math.min(2, Math.round(ctx.state.params.evhChannel ?? 2)));
    const isFull = (ctx.state.params[`${prefix}A2Full`] ?? 1) >= 0.5;

    selBtns.forEach((sb) => {
      const on = sb.ch === ch;
      sb.img.src = on ? BTN_SPRITES[sb.color] : BTN_SPRITES.off;
      sb.btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    selLeds.forEach((sl) => sl.el.classList.toggle('on', sl.ch === ch));

    jewelBtn.classList.toggle('is-lite', !isFull);
    jewelBtn.setAttribute('aria-pressed', isFull ? 'true' : 'false');
    jewelBtn.title = isFull ? 'NAM A2 Mode: FULL (click for LITE)' : 'NAM A2 Mode: LITE (click for FULL)';

    knobHosts.forEach((host) => {
      if (host.dataset.ch !== undefined) {
        const match = Number(host.dataset.ch) === ch;
        host.classList.toggle('evh-knob-active-ch', match);
        host.classList.toggle(`evh-ch-${host.dataset.color}`, match);
      }
    });
  }

  k.registerCustom('evhChannel', () => syncEvhIndicators());
  k.registerCustom(`${prefix}A2Full`, () => syncEvhIndicators());

  k.applyAll(ctx.state.params);
  syncEvhIndicators();

  return { syncEvhIndicators };
}
