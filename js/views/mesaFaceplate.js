// Authentic Mesa/Boogie Dual Rectifier 100W 3-Channel Front-Panel Interactive Overlay
// Left-to-right: ON/POWER, ON/STANDBY, Red jewel, DUAL Rectifier badge, LOOP ACTIVE (SOLO/OUTPUT + toggle),
// CH 3 (Red, left) -> CH 2 (Amber, mid) -> CH 1 (Green, right) 2x3 chrome dome knob banks, mode & wattage toggles,
// clickable glowing channel LEDs, and right-side INPUT hex jack + Switchcraft cable.

import { ALL_CUSTOM_PLATE_CLASSES } from './ampSkinLayouts.js?v=272cc3aefc';

export const MESA_PLATE = {
  left: 8.57,
  top: 48.47,
  width: 82.85,
  height: 13.64,
};

const CH_START_U = [75.8, 58.2, 40.6]; // 0=CH1(right), 1=CH2(mid), 2=CH3(left)
const COL_STEP_U = 4.3;
const SW_OFFSET_U = 12.6;
const ROW_TOP_V = 25.0;
const ROW_BOT_V = 76.0;

const LED_SPRITES = {
  green: { on: 'assets/hw/led_green_on.webp?v=272cc3aefc', off: 'assets/hw/led_green_off.webp?v=272cc3aefc' },
  amber: { on: 'assets/hw/led_amber_on.webp?v=272cc3aefc', off: 'assets/hw/led_amber_off.webp?v=272cc3aefc' },
  red:   { on: 'assets/hw/led_red_on.webp?v=272cc3aefc',   off: 'assets/hw/led_red_off.webp?v=272cc3aefc' },
};

export function mesaPlateToStage(uPct, vPct) {
  return {
    leftPct: MESA_PLATE.left + (uPct / 100) * MESA_PLATE.width,
    topPct: MESA_PLATE.top + (vPct / 100) * MESA_PLATE.height,
  };
}

function placeAt(parent, uPct, vPct, className = 'mesa-abs-control') {
  const el = document.createElement('div');
  el.className = className;
  el.style.left = `${uPct.toFixed(2)}%`;
  el.style.top = `${vPct.toFixed(2)}%`;
  parent.appendChild(el);
  return el;
}

export function renderMesaFaceplate({ plateOverlay, jacksLayer, cableEl, k, ctx, prefix, isDual }) {
  plateOverlay.classList.remove(...ALL_CUSTOM_PLATE_CLASSES);
  plateOverlay.classList.add('mesa-custom-plate');
  plateOverlay.style.left = `${MESA_PLATE.left}%`;
  plateOverlay.style.top = `${MESA_PLATE.top}%`;
  plateOverlay.style.width = `${MESA_PLATE.width}%`;
  plateOverlay.style.height = `${MESA_PLATE.height}%`;
  plateOverlay.style.padding = '0';
  plateOverlay.style.display = 'block';
  plateOverlay.innerHTML = '';

  // Far-right INPUT 1/4" hex jack + Switchcraft cable
  const jackPt = mesaPlateToStage(95.6, 51.5);
  jacksLayer.style.pointerEvents = 'none';
  jacksLayer.innerHTML = `
    <div class="amp-jack-socket active" style="left:${jackPt.leftPct.toFixed(2)}%;top:${jackPt.topPct.toFixed(2)}%;">
      <img src="assets/hw/jack_socket.webp?v=272cc3aefc" alt="" draggable="false" />
    </div>
  `;
  const cableImg = cableEl.querySelector('img');
  if (cableImg && !cableImg.getAttribute('src')?.endsWith('assets/hw/cable_plug_right.webp?v=272cc3aefc')) {
    cableImg.src = 'assets/hw/cable_plug_right.webp?v=272cc3aefc';
  }
  cableEl.style.left = `${jackPt.leftPct.toFixed(2)}%`;
  cableEl.style.top = `${jackPt.topPct.toFixed(2)}%`;
  cableEl.classList.remove('flip-x');
  cableEl.style.transform = 'translate(-49.9%, -5.04%)';

  const makeToggleBtn = (u, v, cls, aria, onClick) => {
    const host = placeAt(plateOverlay, u, v, `mesa-abs-control ${cls}-host`);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `mesa-toggle-btn ${cls}`;
    btn.setAttribute('aria-label', aria);
    btn.title = aria;
    const img = document.createElement('img');
    img.src = 'assets/hw/toggle_up.webp?v=272cc3aefc';
    img.alt = '';
    img.draggable = false;
    btn.appendChild(img);
    host.appendChild(btn);
    btn.addEventListener('click', onClick);
    return { btn, img };
  };

  // Left power section: ON/POWER (A2 Full/Lite), ON/STANDBY (EQ On/Bypass), Red Jewel
  const pwrTog = makeToggleBtn(3.4, 51.5, 'mesa-pwr-tog', 'A2 Full / Lite', () => {
    const key = `${prefix}A2Full`;
    ctx.setParam(key, (ctx.state.params[key] ?? 1) >= 0.5 ? 0 : 1);
    syncMesaIndicators();
  });
  const stbyTog = makeToggleBtn(7.4, 51.5, 'mesa-pwr-tog', 'Tone Stack Active / Bypass', () => {
    const key = `${prefix}EqEnabled`;
    ctx.setParam(key, (ctx.state.params[key] ?? 1) >= 0.5 ? 0 : 1);
    syncMesaIndicators();
  });

  const jewelHost = placeAt(plateOverlay, 11.4, 51.0, 'mesa-abs-control');
  const jewelBtn = document.createElement('button');
  jewelBtn.type = 'button';
  jewelBtn.className = 'mesa-jewel-btn';
  jewelBtn.title = 'Toggle A2 Full / Lite';
  jewelBtn.innerHTML = `<img class="pilot-jewel-sprite jewel-red" src="assets/hw/jewel_red.webp?v=272cc3aefc" alt="Power" draggable="false" />`;
  jewelHost.appendChild(jewelBtn);
  jewelBtn.addEventListener('click', () => {
    const key = `${prefix}A2Full`;
    ctx.setParam(key, (ctx.state.params[key] ?? 1) >= 0.5 ? 0 : 1);
    syncMesaIndicators();
  });

  // LOOP ACTIVE / SOLO toggle pill + SOLO & OUTPUT chrome dome knobs
  const soloPillHost = placeAt(plateOverlay, 32.2, 20.0, 'mesa-abs-control');
  const soloBtn = document.createElement('button');
  soloBtn.type = 'button';
  soloBtn.id = 'btn-mesa-solo-plate';
  soloBtn.className = 'mesa-solo-pill';
  soloBtn.textContent = 'SOLO';
  soloBtn.title = 'Toggle Solo Level Boost';
  soloPillHost.appendChild(soloBtn);
  soloBtn.addEventListener('click', () => {
    const next = (ctx.state.params.mesaSoloActive ?? 0) >= 0.5 ? 0 : 1;
    ctx.setParam('mesaSoloActive', next);
    syncMesaIndicators();
  });

  for (const kd of [
    { id: 'mesaSolo',   label: 'Solo Level',    u: 29.8, def: 7.0 },
    { id: 'mesaOutput', label: 'Master Output', u: 34.6, def: 5.5 },
  ]) {
    const host = placeAt(plateOverlay, kd.u, 51.5, 'mesa-abs-control mesa-knob-host');
    k.createSpriteKnob(host, {
      id: kd.id,
      label: kd.label,
      sprite: 'assets/knobs/mesa_chrome_dome.webp?v=272cc3aefc',
      sizePx: 29,
      showTicks: false,
      hideLabel: true,
      min: 0,
      max: 10,
      defaultVal: ctx.state.params[kd.id] ?? kd.def,
      step: 0.1,
      decimals: 1,
    });
  }

  // 3 Channels (CH 3 left -> CH 2 mid -> CH 1 right)
  const chMeta = [
    {
      ch: 0, color: 'green', modeId: 'mesaCh1Mode', modeMax: 1, modeNames: ['Clean', 'Pushed'],
      spongyId: 'mesaCh1Spongy', label: 'CH 1',
      top: [
        { id: 'mesaCh1Pres',   label: 'CH 1 Presence', def: 7.0 },
        { id: 'mesaCh1Master', label: 'CH 1 Master',   def: 6.0 },
        { id: 'mesaCh1Gain',   label: 'CH 1 Gain',     def: 2.5 },
      ],
      bot: [
        { id: 'mesaCh1Bass',   label: 'CH 1 Bass',     def: 2.5 },
        { id: 'mesaCh1Mid',    label: 'CH 1 Mid',      def: 4.5 },
        { id: 'mesaCh1Treble', label: 'CH 1 Treble',   def: 7.5 },
      ],
    },
    {
      ch: 1, color: 'amber', modeId: 'mesaCh2Mode', modeMax: 2, modeNames: ['Raw', 'Vintage', 'Modern'],
      spongyId: 'mesaCh2Spongy', label: 'CH 2',
      top: [
        { id: 'mesaCh2Pres',   label: 'CH 2 Presence', def: 6.5 },
        { id: 'mesaCh2Master', label: 'CH 2 Master',   def: 4.5 },
        { id: 'mesaCh2Gain',   label: 'CH 2 Gain',     def: 6.0 },
      ],
      bot: [
        { id: 'mesaCh2Bass',   label: 'CH 2 Bass',     def: 3.0 },
        { id: 'mesaCh2Mid',    label: 'CH 2 Mid',      def: 4.0 },
        { id: 'mesaCh2Treble', label: 'CH 2 Treble',   def: 6.5 },
      ],
    },
    {
      ch: 2, color: 'red', modeId: 'mesaCh3Mode', modeMax: 2, modeNames: ['Raw', 'Vintage', 'Modern'],
      spongyId: 'mesaCh3Spongy', label: 'CH 3',
      top: [
        { id: 'mesaCh3Pres',   label: 'CH 3 Presence', def: 3.5 },
        { id: 'mesaCh3Master', label: 'CH 3 Master',   def: 4.0 },
        { id: 'mesaCh3Gain',   label: 'CH 3 Gain',     def: 6.0 },
      ],
      bot: [
        { id: 'mesaCh3Bass',   label: 'CH 3 Bass',     def: 1.5 },
        { id: 'mesaCh3Mid',    label: 'CH 3 Mid',      def: 5.0 },
        { id: 'mesaCh3Treble', label: 'CH 3 Treble',   def: 5.5 },
      ],
    },
  ];

  const stripKnobs = [];
  const modeTogs = [];
  const spongyTogs = [];
  const chLedBtns = [];

  for (const cm of chMeta) {
    const su = CH_START_U[cm.ch];
    [cm.top, cm.bot].forEach((row, rIdx) => {
      const vv = rIdx === 0 ? ROW_TOP_V : ROW_BOT_V;
      row.forEach((kd, col) => {
        const host = placeAt(plateOverlay, su + col * COL_STEP_U, vv, 'mesa-abs-control mesa-knob-host');
        host.dataset.ch = String(cm.ch);
        k.createSpriteKnob(host, {
          id: kd.id,
          label: kd.label,
          sprite: 'assets/knobs/mesa_chrome_dome.webp?v=272cc3aefc',
          sizePx: 27,
          showTicks: false,
          hideLabel: true,
          min: 0,
          max: 10,
          defaultVal: ctx.state.params[kd.id] ?? kd.def,
          step: 0.1,
          decimals: 1,
        });
        stripKnobs.push(host);
      });
    });

    const swU = su + SW_OFFSET_U;
    const mTog = makeToggleBtn(swU, ROW_TOP_V, 'mesa-mini-tog', `${cm.label} Voicing (${cm.modeNames.join('/')})`, () => {
      const cur = Math.max(0, Math.min(cm.modeMax, Math.round(ctx.state.params[cm.modeId] ?? 0)));
      const next = (cur + 1) % (cm.modeMax + 1);
      ctx.setParam('mesaChannel', cm.ch);
      ctx.setParam(cm.modeId, next);
      syncMesaIndicators();
    });
    modeTogs.push({ ...cm, ...mTog });

    const ledHost = placeAt(plateOverlay, swU + 0.65, 51.0, 'mesa-abs-control');
    const ledBtn = document.createElement('button');
    ledBtn.type = 'button';
    ledBtn.id = `btn-mesa-ch${cm.ch + 1}-led`;
    ledBtn.className = 'mesa-led-btn';
    ledBtn.setAttribute('aria-label', `Select ${cm.label}`);
    ledBtn.title = `Select ${cm.label}`;
    const ledImg = document.createElement('img');
    ledImg.src = LED_SPRITES[cm.color].off;
    ledImg.alt = cm.label;
    ledImg.draggable = false;
    ledBtn.appendChild(ledImg);
    ledHost.appendChild(ledBtn);
    ledBtn.addEventListener('click', () => {
      ctx.setParam('mesaChannel', cm.ch);
      syncMesaIndicators();
    });
    chLedBtns.push({ ch: cm.ch, color: cm.color, btn: ledBtn, img: ledImg });

    const sTog = makeToggleBtn(swU, ROW_BOT_V, 'mesa-mini-tog', `${cm.label} 100W / 50W Power`, () => {
      const next = (ctx.state.params[cm.spongyId] ?? 0) >= 0.5 ? 0 : 1;
      ctx.setParam('mesaChannel', cm.ch);
      ctx.setParam(cm.spongyId, next);
      syncMesaIndicators();
    });
    spongyTogs.push({ ...cm, ...sTog });
  }

  if (isDual) {
    const panHost = placeAt(plateOverlay, 95.6, 17.5, 'mesa-abs-control mesa-knob-host');
    k.createSpriteKnob(panHost, {
      id: `${prefix}Pan`,
      label: `PAN ${prefix === 'ampB' ? 'B' : 'A'}`,
      sprite: 'assets/knobs/mesa_chrome_dome.webp?v=272cc3aefc',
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

  function syncMesaIndicators() {
    if (!plateOverlay.classList.contains('mesa-custom-plate')) return;
    const p = ctx.state.params;
    const ch = Math.max(0, Math.min(2, Math.round(p.mesaChannel ?? 2)));
    const isFull = (p[`${prefix}A2Full`] ?? 1) >= 0.5;
    const eqOn = (p[`${prefix}EqEnabled`] ?? 1) >= 0.5;
    const soloOn = (p.mesaSoloActive ?? 0) >= 0.5;

    pwrTog.img.src = isFull ? 'assets/hw/toggle_up.webp?v=272cc3aefc' : 'assets/hw/toggle_down.webp?v=272cc3aefc';
    stbyTog.img.src = eqOn ? 'assets/hw/toggle_up.webp?v=272cc3aefc' : 'assets/hw/toggle_down.webp?v=272cc3aefc';
    jewelBtn.classList.toggle('is-lite', !isFull);
    soloBtn.classList.toggle('active', soloOn);

    chLedBtns.forEach((cb) => {
      const on = cb.ch === ch;
      cb.img.src = on ? LED_SPRITES[cb.color].on : LED_SPRITES[cb.color].off;
      cb.btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });

    stripKnobs.forEach((kh) => {
      kh.classList.toggle('mesa-knob-muted', Number(kh.dataset.ch) !== ch);
    });

    modeTogs.forEach((mt) => {
      const mv = Math.max(0, Math.min(mt.modeMax, Math.round(p[mt.modeId] ?? 0)));
      mt.img.src = mv === 0 ? 'assets/hw/toggle_up.webp?v=272cc3aefc' : 'assets/hw/toggle_down.webp?v=272cc3aefc';
      mt.btn.classList.toggle('mesa-3way-mid', mt.modeMax === 2 && mv === 1);
      mt.btn.title = `${mt.label} Mode: ${mt.modeNames[mv]}`;
    });

    spongyTogs.forEach((st) => {
      const sp = (p[st.spongyId] ?? 0) >= 0.5;
      st.img.src = sp ? 'assets/hw/toggle_down.webp?v=272cc3aefc' : 'assets/hw/toggle_up.webp?v=272cc3aefc';
      st.btn.title = `${st.label}: ${sp ? '50W (Spongy)' : '100W (Bold)'}`;
    });
  }

  for (const id of [
    'mesaChannel', 'mesaCh1Mode', 'mesaCh2Mode', 'mesaCh3Mode',
    'mesaCh1Spongy', 'mesaCh2Spongy', 'mesaCh3Spongy', 'mesaSoloActive',
    `${prefix}A2Full`, `${prefix}EqEnabled`,
  ]) {
    k.registerCustom(id, () => syncMesaIndicators());
  }

  k.applyAll(ctx.state.params);
  syncMesaIndicators();
  return { syncMesaIndicators };
}
