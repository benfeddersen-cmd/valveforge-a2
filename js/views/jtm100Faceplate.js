// Authentic 1966 Marshall JTM 45/100 "Super 100" Front-Panel Interactive Overlay
// Glossy mirror-gold plexiglass panel, 2 chrome bat toggle switches (MAINS / STANDBY),
// vintage amber indicator lamp, 6 spun-silver Marshall fluted knobs, 2x2 quad 1/4" input jacks,
// physical Switchcraft guitar plug, and dynamic jumper patch loop (I Low -> II High) in Jumpered mode.

import { ALL_CUSTOM_PLATE_CLASSES } from './ampSkinLayouts.js?v=c06bd7dc7a';

export const JTM_PLATE = {
  left: 10.65,
  top: 61.10,
  width: 78.60,
  height: 14.20,
};

function stageToPlate(sxPct, syPct) {
  return {
    u: ((sxPct - JTM_PLATE.left) / JTM_PLATE.width) * 100.0,
    v: ((syPct - JTM_PLATE.top) / JTM_PLATE.height) * 100.0,
  };
}

function placeAt(parent, uPct, vPct, className = 'mrsh-abs-control') {
  const el = document.createElement('div');
  el.className = className;
  el.style.left = `${uPct.toFixed(2)}%`;
  el.style.top = `${vPct.toFixed(2)}%`;
  parent.appendChild(el);
  return el;
}

const JACKS = [
  { id: 'btn-jtm-i-hi',  stage: [80.6, 65.2], mode: 0, title: 'Channel I High Treble · High Sensitivity Input' },
  { id: 'btn-jtm-i-lo',  stage: [80.6, 71.1], mode: 1, title: 'Channel I Low Input (click to Jumper I Low → II High)' },
  { id: 'btn-jtm-ii-hi', stage: [85.2, 65.2], mode: 1, title: 'Channel II Normal High Input (click to Jumper I+II)' },
  { id: 'btn-jtm-ii-lo', stage: [85.2, 71.1], mode: 0, title: 'Channel II Low Input' },
];

export function renderJtm100Faceplate({ plateOverlay, jacksLayer, cableEl, k, ctx, prefix, isDual }) {
  plateOverlay.classList.remove(...ALL_CUSTOM_PLATE_CLASSES);
  plateOverlay.classList.add('jtm100-custom-plate');
  plateOverlay.style.left = `${JTM_PLATE.left}%`;
  plateOverlay.style.top = `${JTM_PLATE.top}%`;
  plateOverlay.style.width = `${JTM_PLATE.width}%`;
  plateOverlay.style.height = `${JTM_PLATE.height}%`;
  plateOverlay.style.padding = '0';
  plateOverlay.style.display = 'block';
  plateOverlay.innerHTML = '';

  // 2x2 Quad 1/4" Hex Jacks + Jumper patch cord layer
  jacksLayer.style.pointerEvents = 'none';
  jacksLayer.innerHTML = `
    ${JACKS.map((j) => `
      <button type="button" class="amp-jack-socket mrsh-jack-btn" id="${j.id}"
        style="left:${j.stage[0]}%;top:${j.stage[1]}%;pointer-events:auto;"
        title="${j.title}" aria-label="${j.title}">
        <img src="assets/hw/jack_socket.webp?v=c06bd7dc7a" alt="" draggable="false" />
      </button>
    `).join('')}
    <div id="jtm-jumper-bridge" class="mrsh-jumper-bridge" hidden aria-hidden="true">
      <img src="assets/hw/jumper_patch_loop.webp?v=c06bd7dc7a" alt="" draggable="false" />
    </div>
  `;

  for (const j of JACKS) {
    jacksLayer.querySelector(`#${j.id}`)?.addEventListener('click', () => {
      ctx.setParam('jtmChannel', j.mode);
      syncJtmIndicators();
    });
  }

  // Cable always plugs into I High on JTM 45/100 (channel I or jumpered I+II)
  const cableImg = cableEl.querySelector('img');
  if (cableImg && !cableImg.getAttribute('src')?.endsWith('assets/hw/cable_plug_right.webp?v=c06bd7dc7a')) {
    cableImg.src = 'assets/hw/cable_plug_right.webp?v=c06bd7dc7a';
  }
  cableEl.style.left = '80.6%';
  cableEl.style.top = '65.2%';
  cableEl.style.width = 'calc(30px * var(--amp-scale))';
  cableEl.classList.remove('flip-x');
  cableEl.style.transform = 'translate(-49.9%, -5.04%)';

  const makeToggle = (sx, sy, aria, onClick) => {
    const pt = stageToPlate(sx, sy);
    const host = placeAt(plateOverlay, pt.u, pt.v);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'mrsh-toggle-btn';
    btn.title = aria;
    btn.setAttribute('aria-label', aria);
    const img = document.createElement('img');
    img.src = 'assets/hw/toggle_up.webp?v=c06bd7dc7a';
    img.alt = '';
    img.draggable = false;
    btn.appendChild(img);
    host.appendChild(btn);
    btn.addEventListener('click', onClick);
    return { btn, img };
  };

  const mainsTog = makeToggle(18.2, 68.1, 'Toggle Mains (A2 Full / Lite)', () => {
    const key = `${prefix}A2Full`;
    ctx.setParam(key, (ctx.state.params[key] ?? 1) >= 0.5 ? 0 : 1);
    syncJtmIndicators();
  });
  const standbyTog = makeToggle(22.6, 68.1, 'Toggle CH I / Jumpered I+II Patch', () => {
    ctx.setParam('jtmChannel', Math.round(ctx.state.params.jtmChannel ?? 0) === 1 ? 0 : 1);
    syncJtmIndicators();
  });

  const lampPt = stageToPlate(26.8, 68.1);
  const lampHost = placeAt(plateOverlay, lampPt.u, lampPt.v);
  lampHost.innerHTML = `<img class="pilot-jewel-sprite jewel-amber mrsh-jewel" src="assets/hw/jewel_amber.webp?v=c06bd7dc7a" alt="Power" draggable="false" />`;
  const lampImg = lampHost.querySelector('img');

  const knobDefs = [
    { id: 'jtmPresence',  label: 'Presence',            sx: 33.2, def: 6.0 },
    { id: 'jtmBass',      label: 'Bass',                sx: 41.2, def: 2.0 },
    { id: 'jtmMiddle',    label: 'Middle',              sx: 49.2, def: 8.0 },
    { id: 'jtmTreble',    label: 'Treble',              sx: 57.2, def: 7.0 },
    { id: 'jtmLoudness1', label: 'High Treble (Vol I)', sx: 65.2, def: 6.0 },
    { id: 'jtmLoudness2', label: 'Normal (Vol II)',     sx: 73.2, def: 6.0 },
  ];

  const vol2Hosts = [];
  for (const kd of knobDefs) {
    const pt = stageToPlate(kd.sx, 67.6);
    const host = placeAt(plateOverlay, pt.u, pt.v, 'mrsh-abs-control mrsh-knob-host');
    k.createSpriteKnob(host, {
      id: kd.id,
      label: kd.label,
      sprite: 'assets/knobs/marshall_silver.webp?v=c06bd7dc7a',
      sizePx: 62,
      showTicks: false,
      hideLabel: true,
      min: 0,
      max: 10,
      defaultVal: ctx.state.params[kd.id] ?? kd.def,
      step: 0.1,
      decimals: 1,
    });
    if (kd.id === 'jtmLoudness2') vol2Hosts.push(host);
  }

  if (isDual) {
    const panPt = stageToPlate(13.2, 68.1);
    const panHost = placeAt(plateOverlay, panPt.u, panPt.v, 'mrsh-abs-control mrsh-knob-host');
    k.createSpriteKnob(panHost, {
      id: `${prefix}Pan`,
      label: `PAN ${prefix === 'ampB' ? 'B' : 'A'}`,
      sprite: 'assets/knobs/marshall_silver.webp?v=c06bd7dc7a',
      sizePx: 22,
      showTicks: false,
      hideLabel: true,
      min: -1,
      max: 1,
      defaultVal: prefix === 'ampB' ? 0.75 : -0.75,
      step: 0.01,
      decimals: 2,
    });
  }

  const jumperEl = jacksLayer.querySelector('#jtm-jumper-bridge');

  function syncJtmIndicators() {
    if (!plateOverlay.classList.contains('jtm100-custom-plate')) return;
    const p = ctx.state.params;
    const isFull = (p[`${prefix}A2Full`] ?? 1) >= 0.5;
    const isJump = Math.round(p.jtmChannel ?? 0) === 1;
    const boost = Math.round(p.jtmBoost ?? 0);

    mainsTog.img.src = isFull ? 'assets/hw/toggle_up.webp?v=c06bd7dc7a' : 'assets/hw/toggle_down.webp?v=c06bd7dc7a';
    standbyTog.img.src = isJump ? 'assets/hw/toggle_down.webp?v=c06bd7dc7a' : 'assets/hw/toggle_up.webp?v=c06bd7dc7a';
    standbyTog.btn.title = isJump ? 'Jumpered I+II (Patch Active)' : 'Channel I High Treble';
    lampImg.src = boost > 0 ? 'assets/hw/jewel_red.webp?v=c06bd7dc7a' : 'assets/hw/jewel_amber.webp?v=c06bd7dc7a';
    lampImg.classList.toggle('is-lite', !isFull);

    if (jumperEl) {
      jumperEl.hidden = !isJump;
      jumperEl.style.left = '80.6%';
      jumperEl.style.top = '71.1%';
      jumperEl.style.width = '8.21%';
      jumperEl.style.transform = 'translate(-22%, -56%)';
    }
    vol2Hosts.forEach((h) => h.classList.toggle('mrsh-knob-muted', !isJump && boost === 0));
  }

  for (const id of ['jtmChannel', 'jtmBoost', `${prefix}A2Full`]) {
    k.registerCustom(id, () => syncJtmIndicators());
  }

  k.applyAll(ctx.state.params);
  syncJtmIndicators();
  return { syncJtmIndicators };
}
