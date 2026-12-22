// Authentic Marshall JMP MK II Purple Plexi Front-Panel Overlay
// Solid royal purple Levant vinyl front, thin white middle piping, recessed gold window,
// 2 chrome bat toggles, square red INDICATOR lamp, shared reference-derived Marshall gold knobs,
// 2x2 quad input jacks with moving Switchcraft plug and jumper patch loop.

import { ALL_CUSTOM_PLATE_CLASSES } from './ampSkinLayouts.js?v=44e9390646';

export const PLEXI_PLATE = {
  left: 26.2,
  top: 46.2,
  width: 47.6,
  height: 11.4,
};

function toStage(uPct, vPct) {
  return {
    sx: PLEXI_PLATE.left + (uPct / 100.0) * PLEXI_PLATE.width,
    sy: PLEXI_PLATE.top + (vPct / 100.0) * PLEXI_PLATE.height,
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
  { id: 'btn-px-i-hi',  u: 87.6, v: 30.0, ch: 0, title: 'Channel I Bright (High Treble) High Input' },
  { id: 'btn-px-i-lo',  u: 87.6, v: 72.0, ch: 2, title: 'Jumper Channels I + II (I Low → II High)' },
  { id: 'btn-px-ii-hi', u: 94.4, v: 30.0, ch: 1, title: 'Channel II Normal High Input' },
  { id: 'btn-px-ii-lo', u: 94.4, v: 72.0, ch: 2, title: 'Jumper Channels I + II (Patch Active)' },
];

export function renderPlexiPurpleFaceplate({ plateOverlay, jacksLayer, cableEl, k, ctx, prefix, isDual }) {
  plateOverlay.classList.remove(...ALL_CUSTOM_PLATE_CLASSES);
  plateOverlay.classList.add('plexi-custom-plate');
  plateOverlay.style.left = `${PLEXI_PLATE.left}%`;
  plateOverlay.style.top = `${PLEXI_PLATE.top}%`;
  plateOverlay.style.width = `${PLEXI_PLATE.width}%`;
  plateOverlay.style.height = `${PLEXI_PLATE.height}%`;
  plateOverlay.style.padding = '0';
  plateOverlay.style.display = 'block';
  plateOverlay.innerHTML = '';

  const iHi = toStage(87.6, 30.0);
  const iLo = toStage(87.6, 72.0);
  const iiHi = toStage(94.4, 30.0);
  const dxJumper = Math.max(4.5, iiHi.sx - iHi.sx);

  jacksLayer.style.pointerEvents = 'none';
  jacksLayer.innerHTML = `
    ${JACKS.map((j) => {
      const p = toStage(j.u, j.v);
      return `
        <button type="button" class="amp-jack-socket mrsh-jack-btn jcm-jack-sm" id="${j.id}"
          style="left:${p.sx.toFixed(2)}%;top:${p.sy.toFixed(2)}%;pointer-events:auto;"
          title="${j.title}" aria-label="${j.title}">
          <img src="assets/hw/jack_socket.webp?v=44e9390646" alt="" draggable="false" />
        </button>
      `;
    }).join('')}
    <div id="plexi-jumper-bridge" class="mrsh-jumper-bridge" hidden aria-hidden="true">
      <img src="assets/hw/jumper_patch_loop.webp?v=44e9390646" alt="" draggable="false" />
    </div>
  `;

  for (const j of JACKS) {
    jacksLayer.querySelector(`#${j.id}`)?.addEventListener('click', () => {
      ctx.setParam('plexiChannel', j.ch);
      syncPlexiIndicators();
    });
  }

  const cableImg = cableEl.querySelector('img');
  if (cableImg && !cableImg.getAttribute('src')?.endsWith('assets/hw/cable_plug_right.webp?v=44e9390646')) {
    cableImg.src = 'assets/hw/cable_plug_right.webp?v=44e9390646';
  }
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
    img.src = 'assets/hw/toggle_up.webp?v=44e9390646';
    img.alt = '';
    img.draggable = false;
    btn.appendChild(img);
    host.appendChild(btn);
    btn.addEventListener('click', onClick);
    return { btn, img };
  };

  const pwrTog = makeToggle(9.4, 51.0, 'Toggle Mains (A2 Full / Lite)', () => {
    const key = `${prefix}A2Full`;
    ctx.setParam(key, (ctx.state.params[key] ?? 1) >= 0.5 ? 0 : 1);
    syncPlexiIndicators();
  });
  const eraTog = makeToggle(15.6, 51.0, "Toggle Era: '68 Gold Plexi / '74 JMP Aluminum", () => {
    ctx.setParam('plexiEra', Math.round(ctx.state.params.plexiEra ?? 0) === 1 ? 0 : 1);
    syncPlexiIndicators();
  });

  const lampHost = placeAt(plateOverlay, 21.8, 51.0);
  lampHost.innerHTML = `<img class="mrsh-sq-ind" src="assets/hw/marshall_ind_red_on.webp?v=44e9390646" alt="Indicator" draggable="false" />`;
  const lampImg = lampHost.querySelector('img');

  const knobDefs = [
    { id: 'plexiPresence', label: 'Presence',           u: 30.5, def: 5.5 },
    { id: 'plexiBass',     label: 'Bass',               u: 40.2, def: 5.0 },
    { id: 'plexiMiddle',   label: 'Middle',             u: 49.9, def: 6.5 },
    { id: 'plexiTreble',   label: 'Treble',             u: 59.6, def: 6.5 },
    { id: 'plexiVol1',     label: 'Volume I (Bright)',  u: 69.3, def: 6.0 },
    { id: 'plexiVol2',     label: 'Volume II (Normal)', u: 79.0, def: 5.5 },
  ];

  const volHosts = {};
  for (const kd of knobDefs) {
    const host = placeAt(plateOverlay, kd.u, 51.0, 'mrsh-abs-control mrsh-knob-host');
    k.createSpriteKnob(host, {
      id: kd.id,
      label: kd.label,
      sprite: 'assets/knobs/marshall_gold.webp?v=44e9390646',
      sizePx: 46,
      showTicks: false,
      hideLabel: true,
      min: 0,
      max: 10,
      defaultVal: ctx.state.params[kd.id] ?? kd.def,
      step: 0.1,
      decimals: 1,
    });
    volHosts[kd.id] = host;
  }

  if (isDual) {
    const panHost = placeAt(plateOverlay, 3.6, 82.0, 'mrsh-abs-control mrsh-knob-host');
    k.createSpriteKnob(panHost, {
      id: `${prefix}Pan`,
      label: `PAN ${prefix === 'ampB' ? 'B' : 'A'}`,
      sprite: 'assets/knobs/marshall_gold.webp?v=44e9390646',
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

  const jumperEl = jacksLayer.querySelector('#plexi-jumper-bridge');

  function syncPlexiIndicators() {
    if (!plateOverlay.classList.contains('plexi-custom-plate')) return;
    const p = ctx.state.params;
    const isFull = (p[`${prefix}A2Full`] ?? 1) >= 0.5;
    const era = Math.round(p.plexiEra ?? 0) === 1 ? 1 : 0;
    const ch = Math.max(0, Math.min(2, Math.round(p.plexiChannel ?? 2)));

    pwrTog.img.src = isFull ? 'assets/hw/toggle_up.webp?v=44e9390646' : 'assets/hw/toggle_down.webp?v=44e9390646';
    eraTog.img.src = era === 1 ? 'assets/hw/toggle_down.webp?v=44e9390646' : 'assets/hw/toggle_up.webp?v=44e9390646';
    eraTog.btn.title = era === 1 ? "1974 JMP 50 (Aluminum Era)" : "1968 Purple Plexi JMP 50";
    lampImg.src = isFull ? 'assets/hw/marshall_ind_red_on.webp?v=44e9390646' : 'assets/hw/marshall_ind_red_off.webp?v=44e9390646';
    lampImg.classList.toggle('is-lite', !isFull);

    const activePt = ch === 1 ? iiHi : iHi;
    cableEl.style.left = `${activePt.sx.toFixed(2)}%`;
    cableEl.style.top = `${activePt.sy.toFixed(2)}%`;

    if (jumperEl) {
      jumperEl.hidden = ch !== 2;
      jumperEl.style.left = `${iLo.sx.toFixed(2)}%`;
      jumperEl.style.top = `${iLo.sy.toFixed(2)}%`;
      jumperEl.style.width = `${(dxJumper * 1.78).toFixed(2)}%`;
      jumperEl.style.transform = 'translate(-22%, -56%)';
    }

    volHosts.plexiVol1?.classList.toggle('mrsh-knob-muted', ch === 1);
    volHosts.plexiVol2?.classList.toggle('mrsh-knob-muted', ch === 0);
  }

  for (const id of ['plexiEra', 'plexiChannel', `${prefix}A2Full`]) {
    k.registerCustom(id, () => syncPlexiIndicators());
  }

  k.applyAll(ctx.state.params);
  syncPlexiIndicators();
  return { syncPlexiIndicators };
}
