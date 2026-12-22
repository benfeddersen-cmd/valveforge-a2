// Authentic 1968/1974 Marshall Purple Plexi JMP 50 (Model 1987) Front-Panel Overlay
// Royal purple Levant head, brushed gold control panel, 2 chrome bat toggles (POWER / '68-'74 ERA),
// red indicator lamp, 6 spun-gold fluted Marshall knobs, 2x2 quad input jacks,
// moving Switchcraft guitar plug (I High vs II High), and jumper patch cable loop (I Low -> II High).

import { ALL_CUSTOM_PLATE_CLASSES } from './ampSkinLayouts.js?v=c06bd7dc7a';

export const PLEXI_PLATE = {
  left: 13.00,
  top: 59.30,
  width: 73.95,
  height: 12.80,
};

function stageToPlate(sxPct, syPct) {
  return {
    u: ((sxPct - PLEXI_PLATE.left) / PLEXI_PLATE.width) * 100.0,
    v: ((syPct - PLEXI_PLATE.top) / PLEXI_PLATE.height) * 100.0,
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
  { id: 'btn-px-i-hi',  stage: [78.8, 63.1], ch: 0, title: 'Channel I Bright (High Treble) High Input' },
  { id: 'btn-px-i-lo',  stage: [78.8, 68.5], ch: 2, title: 'Jumper Channels I + II (I Low → II High)' },
  { id: 'btn-px-ii-hi', stage: [83.1, 63.1], ch: 1, title: 'Channel II Normal High Input' },
  { id: 'btn-px-ii-lo', stage: [83.1, 68.5], ch: 2, title: 'Jumper Channels I + II (Patch Active)' },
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

  jacksLayer.style.pointerEvents = 'none';
  jacksLayer.innerHTML = `
    ${JACKS.map((j) => `
      <button type="button" class="amp-jack-socket mrsh-jack-btn" id="${j.id}"
        style="left:${j.stage[0]}%;top:${j.stage[1]}%;pointer-events:auto;"
        title="${j.title}" aria-label="${j.title}">
        <img src="assets/hw/jack_socket.webp?v=c06bd7dc7a" alt="" draggable="false" />
      </button>
    `).join('')}
    <div id="plexi-jumper-bridge" class="mrsh-jumper-bridge" hidden aria-hidden="true">
      <img src="assets/hw/jumper_patch_loop.webp?v=c06bd7dc7a" alt="" draggable="false" />
    </div>
  `;

  for (const j of JACKS) {
    jacksLayer.querySelector(`#${j.id}`)?.addEventListener('click', () => {
      ctx.setParam('plexiChannel', j.ch);
      syncPlexiIndicators();
    });
  }

  const cableImg = cableEl.querySelector('img');
  if (cableImg && !cableImg.getAttribute('src')?.endsWith('assets/hw/cable_plug_right.webp?v=c06bd7dc7a')) {
    cableImg.src = 'assets/hw/cable_plug_right.webp?v=c06bd7dc7a';
  }
  cableEl.style.width = 'calc(29px * var(--amp-scale))';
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

  const pwrTog = makeToggle(20.1, 65.7, 'Toggle Power (A2 Full / Lite)', () => {
    const key = `${prefix}A2Full`;
    ctx.setParam(key, (ctx.state.params[key] ?? 1) >= 0.5 ? 0 : 1);
    syncPlexiIndicators();
  });
  const eraTog = makeToggle(24.2, 65.7, 'Toggle Era: 1968 Gold Plexi / 1974 JMP Aluminum', () => {
    ctx.setParam('plexiEra', Math.round(ctx.state.params.plexiEra ?? 0) === 1 ? 0 : 1);
    syncPlexiIndicators();
  });

  const lampPt = stageToPlate(28.1, 65.7);
  const lampHost = placeAt(plateOverlay, lampPt.u, lampPt.v);
  lampHost.innerHTML = `<img class="pilot-jewel-sprite jewel-red mrsh-jewel" src="assets/hw/jewel_red.webp?v=c06bd7dc7a" alt="Power" draggable="false" />`;
  const lampImg = lampHost.querySelector('img');

  const knobDefs = [
    { id: 'plexiPresence', label: 'Presence',            sx: 34.3, def: 5.5 },
    { id: 'plexiBass',     label: 'Bass',                sx: 41.8, def: 5.0 },
    { id: 'plexiMiddle',   label: 'Middle',              sx: 49.3, def: 6.5 },
    { id: 'plexiTreble',   label: 'Treble',              sx: 56.8, def: 6.5 },
    { id: 'plexiVol1',     label: 'Volume I (Bright)',   sx: 64.3, def: 6.0 },
    { id: 'plexiVol2',     label: 'Volume II (Normal)',  sx: 71.8, def: 5.5 },
  ];

  const volHosts = {};
  for (const kd of knobDefs) {
    const pt = stageToPlate(kd.sx, 65.3);
    const host = placeAt(plateOverlay, pt.u, pt.v, 'mrsh-abs-control mrsh-knob-host');
    k.createSpriteKnob(host, {
      id: kd.id,
      label: kd.label,
      sprite: 'assets/knobs/marshall_gold.webp?v=c06bd7dc7a',
      sizePx: 57,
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
    const panPt = stageToPlate(15.2, 65.7);
    const panHost = placeAt(plateOverlay, panPt.u, panPt.v, 'mrsh-abs-control mrsh-knob-host');
    k.createSpriteKnob(panHost, {
      id: `${prefix}Pan`,
      label: `PAN ${prefix === 'ampB' ? 'B' : 'A'}`,
      sprite: 'assets/knobs/marshall_gold.webp?v=c06bd7dc7a',
      sizePx: 20,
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

    pwrTog.img.src = isFull ? 'assets/hw/toggle_up.webp?v=c06bd7dc7a' : 'assets/hw/toggle_down.webp?v=c06bd7dc7a';
    eraTog.img.src = era === 1 ? 'assets/hw/toggle_down.webp?v=c06bd7dc7a' : 'assets/hw/toggle_up.webp?v=c06bd7dc7a';
    eraTog.btn.title = era === 1 ? "1974 JMP 50 (Brushed Aluminum Era)" : "1968 Purple Plexi JMP 50";
    lampImg.src = era === 1 ? 'assets/hw/jewel_amber.webp?v=c06bd7dc7a' : 'assets/hw/jewel_red.webp?v=c06bd7dc7a';
    lampImg.classList.toggle('is-lite', !isFull);

    // Move guitar input cable between I High (Bright/Jumpered) and II High (Normal)
    const activePt = ch === 1 ? [83.1, 63.1] : [78.8, 63.1];
    cableEl.style.left = `${activePt[0]}%`;
    cableEl.style.top = `${activePt[1]}%`;

    if (jumperEl) {
      jumperEl.hidden = ch !== 2;
      jumperEl.style.left = '78.8%';
      jumperEl.style.top = '68.5%';
      jumperEl.style.width = '7.68%';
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
