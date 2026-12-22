// Authentic Marshall JTM 45/100 "Super 100" Front-Panel Overlay
// Solid black Levant vinyl front, gold piping & middle pinstripe, extra-wide recessed gold window,
// 2 chrome bat toggles, square red INDICATOR lamp, shared reference-derived Marshall gold knobs,
// 2x2 quad input jacks with physical Switchcraft plug and dynamic jumper patch loop.

import { ALL_CUSTOM_PLATE_CLASSES } from './ampSkinLayouts.js?v=0aca8a286e';

export const JTM_PLATE = {
  left: 18.8,
  top: 58.2,
  width: 62.5,
  height: 9.4,
};

function toStage(uPct, vPct) {
  return {
    sx: JTM_PLATE.left + (uPct / 100.0) * JTM_PLATE.width,
    sy: JTM_PLATE.top + (vPct / 100.0) * JTM_PLATE.height,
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
  { id: 'btn-jtm-i-hi',  u: 77.0, v: 30.0, mode: 0, title: 'Channel I High Treble · High Sensitivity Input' },
  { id: 'btn-jtm-i-lo',  u: 77.0, v: 72.0, mode: 1, title: 'Channel I Low Input (click to Jumper I Low → II High)' },
  { id: 'btn-jtm-ii-hi', u: 86.0, v: 30.0, mode: 1, title: 'Channel II Normal High Input (click to Jumper I+II)' },
  { id: 'btn-jtm-ii-lo', u: 86.0, v: 72.0, mode: 0, title: 'Channel II Low Input' },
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

  const iHi = toStage(77.0, 30.0);
  const iLo = toStage(77.0, 72.0);
  const iiHi = toStage(86.0, 30.0);
  const dxJumper = iiHi.sx - iHi.sx;

  jacksLayer.style.pointerEvents = 'none';
  jacksLayer.innerHTML = `
    ${JACKS.map((j) => {
      const p = toStage(j.u, j.v);
      return `
        <button type="button" class="amp-jack-socket mrsh-jack-btn jcm-jack-sm" id="${j.id}"
          style="left:${p.sx.toFixed(2)}%;top:${p.sy.toFixed(2)}%;pointer-events:auto;"
          title="${j.title}" aria-label="${j.title}">
          <img src="assets/hw/jack_socket.webp?v=0aca8a286e" alt="" draggable="false" />
        </button>
      `;
    }).join('')}
    <div id="jtm-jumper-bridge" class="mrsh-jumper-bridge" hidden aria-hidden="true">
      <img src="assets/hw/jumper_patch_loop.webp?v=0aca8a286e" alt="" draggable="false" />
    </div>
  `;

  for (const j of JACKS) {
    jacksLayer.querySelector(`#${j.id}`)?.addEventListener('click', () => {
      ctx.setParam('jtmChannel', j.mode);
      syncJtmIndicators();
    });
  }

  const cableImg = cableEl.querySelector('img');
  if (cableImg && !cableImg.getAttribute('src')?.endsWith('assets/hw/cable_plug_right.webp?v=0aca8a286e')) {
    cableImg.src = 'assets/hw/cable_plug_right.webp?v=0aca8a286e';
  }
  cableEl.style.left = `${iHi.sx.toFixed(2)}%`;
  cableEl.style.top = `${iHi.sy.toFixed(2)}%`;
  cableEl.style.width = 'calc(28px * var(--amp-scale))';
  cableEl.classList.remove('flip-x');
  cableEl.style.transform = 'translate(-49.9%, -5.04%)';

  const makeToggle = (u, v, aria, onClick) => {
    const host = placeAt(plateOverlay, u, v);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'mrsh-toggle-btn';
    btn.title = aria;
    btn.setAttribute('aria-label', aria);
    const img = document.createElement('img');
    img.src = 'assets/hw/toggle_up.webp?v=0aca8a286e';
    img.alt = '';
    img.draggable = false;
    btn.appendChild(img);
    host.appendChild(btn);
    btn.addEventListener('click', onClick);
    return { btn, img };
  };

  const mainsTog = makeToggle(8.2, 51.0, 'Toggle Mains (A2 Full / Lite)', () => {
    const key = `${prefix}A2Full`;
    ctx.setParam(key, (ctx.state.params[key] ?? 1) >= 0.5 ? 0 : 1);
    syncJtmIndicators();
  });
  const standbyTog = makeToggle(13.2, 51.0, 'Toggle CH I / Jumpered I+II Patch', () => {
    ctx.setParam('jtmChannel', Math.round(ctx.state.params.jtmChannel ?? 0) === 1 ? 0 : 1);
    syncJtmIndicators();
  });

  const lampHost = placeAt(plateOverlay, 18.0, 51.0);
  lampHost.innerHTML = `<img class="mrsh-sq-ind" src="assets/hw/marshall_ind_red_on.webp?v=0aca8a286e" alt="Indicator" draggable="false" />`;
  const lampImg = lampHost.querySelector('img');

  const knobDefs = [
    { id: 'jtmPresence',  label: 'Presence',            u: 25.8, def: 6.0 },
    { id: 'jtmBass',      label: 'Bass',                u: 34.2, def: 2.0 },
    { id: 'jtmMiddle',    label: 'Middle',              u: 42.6, def: 8.0 },
    { id: 'jtmTreble',    label: 'Treble',              u: 51.0, def: 7.0 },
    { id: 'jtmLoudness1', label: 'High Treble (Vol I)', u: 59.4, def: 6.0 },
    { id: 'jtmLoudness2', label: 'Normal (Vol II)',     u: 67.8, def: 6.0 },
  ];

  const vol2Hosts = [];
  for (const kd of knobDefs) {
    const host = placeAt(plateOverlay, kd.u, 51.0, 'mrsh-abs-control mrsh-knob-host');
    k.createSpriteKnob(host, {
      id: kd.id,
      label: kd.label,
      sprite: 'assets/knobs/marshall_gold.webp?v=0aca8a286e',
      sizePx: 23,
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
    const panHost = placeAt(plateOverlay, 3.2, 82.0, 'mrsh-abs-control mrsh-knob-host');
    k.createSpriteKnob(panHost, {
      id: `${prefix}Pan`,
      label: `PAN ${prefix === 'ampB' ? 'B' : 'A'}`,
      sprite: 'assets/knobs/marshall_gold.webp?v=0aca8a286e',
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

  const jumperEl = jacksLayer.querySelector('#jtm-jumper-bridge');

  function syncJtmIndicators() {
    if (!plateOverlay.classList.contains('jtm100-custom-plate')) return;
    const p = ctx.state.params;
    const isFull = (p[`${prefix}A2Full`] ?? 1) >= 0.5;
    const isJump = Math.round(p.jtmChannel ?? 0) === 1;
    const boost = Math.round(p.jtmBoost ?? 0);

    mainsTog.img.src = isFull ? 'assets/hw/toggle_up.webp?v=0aca8a286e' : 'assets/hw/toggle_down.webp?v=0aca8a286e';
    standbyTog.img.src = isJump ? 'assets/hw/toggle_down.webp?v=0aca8a286e' : 'assets/hw/toggle_up.webp?v=0aca8a286e';
    standbyTog.btn.title = isJump ? 'Jumpered I+II (Patch Active)' : 'Channel I High Treble';
    lampImg.src = isFull ? 'assets/hw/marshall_ind_red_on.webp?v=0aca8a286e' : 'assets/hw/marshall_ind_red_off.webp?v=0aca8a286e';
    lampImg.classList.toggle('is-lite', !isFull);

    if (jumperEl) {
      jumperEl.hidden = !isJump;
      jumperEl.style.left = `${iLo.sx.toFixed(2)}%`;
      jumperEl.style.top = `${iLo.sy.toFixed(2)}%`;
      jumperEl.style.width = `${(dxJumper * 1.78).toFixed(2)}%`;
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
