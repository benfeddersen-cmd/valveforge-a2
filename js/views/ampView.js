// AMP HEAD STAGE VIEW: Full-stage hyperrealistic amp + matching cab with fluid --amp-scale ResizeObserver,
// calibrated faceplate controls + radial ticks, mounted hex jack sockets, flush Switchcraft plug, and 10-column bar.

import { ARCHETYPE_ORDER, SKIN_CONFIGS, getOrangeGlyph } from './ampSkinLayouts.js';

export function buildAmpView(root, ctx) {
  let editingSlot = 'A'; // 'A' or 'B'
  let activeRenderedSkin = '';

  root.innerHTML = `
    <div class="amp-stage-canvas" id="amp-stage-canvas">
      <img id="amp-hero-img" class="amp-hero-img" src="assets/amps/morgan_ac20.webp" alt="Studio Amplifier Head" />

      <!-- Calm Borderless Top HUD (Dual Chain A/B, Active Capture, OS & Output Calibration) -->
      <div class="amp-stage-hud">
        <div class="amp-hud-pill">
          <button id="btn-edit-amp-a" class="hud-slot-btn active" type="button">AMP A</button>
          <button id="btn-edit-amp-b" class="hud-slot-btn" type="button">AMP B</button>
          <button id="btn-amp-capture-plate" class="hud-capture-btn" type="button" title="Browse or load .NAM capture">
            <span id="amp-capture-name">Morgan AC20 Deluxe</span>
            <span id="amp-capture-meta" class="hud-capture-sub">A2-FULL</span>
          </button>
        </div>

        <div class="amp-hud-pill">
          <label class="hud-mini-label">
            OS
            <select id="sel-amp-oversampling" class="hud-mini-select" aria-label="Oversampling"></select>
          </label>
          <label class="hud-mini-label">
            OUT
            <select id="sel-amp-outmode" class="hud-mini-select" aria-label="Output Calibration"></select>
          </label>
        </div>
      </div>

      <!-- Mounted Panel Hex 1/4-Inch Jack Sockets -->
      <div id="amp-jacks-layer" aria-hidden="true"></div>

      <!-- Calibrated Recessed Faceplate Control Overlay -->
      <div class="amp-faceplate-overlay" id="amp-faceplate-overlay"></div>

      <!-- Plugged-In 1/4" Guitar Input Cable (Seated dead-center onto active jack socket) -->
      <div class="amp-cable-overlay" id="amp-cable-overlay" aria-hidden="true">
        <img src="assets/hw/cable_plug_right.webp" alt="" draggable="false" />
      </div>

      <!-- Bottom 10-Column Symmetrical Architectural Selector Bar -->
      <div class="amp-archetype-bar" id="amp-archetype-bar" role="group" aria-label="Amplifier Archetype Selector">
        ${ARCHETYPE_ORDER.map((a) => `
          <button class="arch-badge-btn" data-skin="${a.id}" data-model-id="${a.modelId}" type="button" title="${a.make} ${a.badge}">
            <span class="arch-badge-make">${a.make}</span>
            <span class="arch-badge-code">${a.badge}</span>
          </button>
        `).join('')}
      </div>
    </div>
  `;

  const k = ctx.knobs;
  const stageCanvas = root.querySelector('#amp-stage-canvas');
  const heroImg = root.querySelector('#amp-hero-img');
  const jacksLayer = root.querySelector('#amp-jacks-layer');
  const plateOverlay = root.querySelector('#amp-faceplate-overlay');
  const cableEl = root.querySelector('#amp-cable-overlay');
  const selOs = root.querySelector('#sel-amp-oversampling');
  const selOut = root.querySelector('#sel-amp-outmode');
  const btnA = root.querySelector('#btn-edit-amp-a');
  const btnB = root.querySelector('#btn-edit-amp-b');

  // Keep all faceplate hardware, typography, jacks, and selector tiles strictly locked to 16:9 stage pixel width
  const updateStageScale = () => {
    const rect = stageCanvas.getBoundingClientRect();
    if (rect.width > 40) {
      const sc = Math.max(0.55, Math.min(3.5, rect.width / 1120));
      stageCanvas.style.setProperty('--amp-scale', sc.toFixed(4));
    }
  };
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(updateStageScale).observe(stageCanvas);
  }
  requestAnimationFrame(updateStageScale);

  selOs.innerHTML = '<option value="0">1x</option><option value="1">2x</option><option value="2">4x</option>';
  selOut.innerHTML = '<option value="0">Norm (-18)</option><option value="1">Cal (dBu)</option><option value="2">Raw</option>';

  const syncSelectsFromState = () => {
    const osKey = editingSlot === 'B' ? 'ampBOversampling' : 'ampAOversampling';
    const outKey = editingSlot === 'B' ? 'ampBOutputMode' : 'ampAOutputMode';
    selOs.value = String(Math.round(ctx.state.params[osKey] || 0));
    selOut.value = String(Math.round(ctx.state.params[outKey] || 0));
  };

  selOs.addEventListener('change', () => {
    const osKey = editingSlot === 'B' ? 'ampBOversampling' : 'ampAOversampling';
    ctx.setParam(osKey, Number(selOs.value));
  });
  selOut.addEventListener('change', () => {
    const outKey = editingSlot === 'B' ? 'ampBOutputMode' : 'ampAOutputMode';
    ctx.setParam(outKey, Number(selOut.value));
  });

  k.registerCustom('ampAOversampling', () => syncSelectsFromState());
  k.registerCustom('ampBOversampling', () => syncSelectsFromState());
  k.registerCustom('ampAOutputMode', () => syncSelectsFromState());
  k.registerCustom('ampBOutputMode', () => syncSelectsFromState());

  function renderFaceplateControls(skinId) {
    const cfg = SKIN_CONFIGS[skinId] || SKIN_CONFIGS.morgan_ac20;
    activeRenderedSkin = skinId;

    heroImg.src = cfg.image;
    updateStageScale();

    plateOverlay.style.left = `${cfg.plate.left}%`;
    plateOverlay.style.top = `${cfg.plate.top}%`;
    plateOverlay.style.width = `${cfg.plate.width}%`;
    plateOverlay.style.height = `${cfg.plate.height}%`;
    plateOverlay.style.color = cfg.ink;

    // Render mounted hex 1/4" jack socket at active input and optional secondary dual-input jack
    const jacksHtml = [
      `<div class="amp-jack-socket" style="left:${cfg.cable.leftPct}%;top:${cfg.cable.topPct}%;"><img src="assets/hw/jack_socket.webp" alt="" draggable="false" /></div>`,
    ];
    if (cfg.cable.secondaryJackOffset) {
      const sx = (cfg.cable.leftPct + cfg.cable.secondaryJackOffset.dxPct).toFixed(2);
      const sy = (cfg.cable.topPct + cfg.cable.secondaryJackOffset.dyPct).toFixed(2);
      jacksHtml.push(
        `<div class="amp-jack-socket" style="left:${sx}%;top:${sy}%;"><img src="assets/hw/jack_socket.webp" alt="" draggable="false" /></div>`,
      );
    }
    jacksLayer.innerHTML = jacksHtml.join('');

    // Lock unbranded Switchcraft circular cap dead-center onto active jack with full-length side-appropriate cable drape
    const cableImg = cableEl.querySelector('img');
    const cableSide = cfg.cable.side === 'left' ? 'left' : 'right';
    const expectedCableSrc = `assets/hw/cable_plug_${cableSide}.webp`;
    if (cableImg && !cableImg.getAttribute('src')?.endsWith(expectedCableSrc)) {
      cableImg.src = expectedCableSrc;
    }
    cableEl.style.left = `${cfg.cable.leftPct}%`;
    cableEl.style.top = `${cfg.cable.topPct}%`;
    cableEl.classList.remove('flip-x');
    cableEl.style.transform = 'translate(-49.9%, -5.04%)';

    const prefix = editingSlot === 'B' ? 'ampB' : 'ampA';
    const isDual = (ctx.state.params.dualChainEnabled || 0) >= 0.5;
    const isRightCable = cfg.cable.side === 'right';
    const hasSecondJack = Boolean(cfg.cable.secondaryJackOffset);
    const cablePadPct = hasSecondJack ? '9.2%' : '6.8%';

    const jewelHtml = cfg.jewelSrc
      ? `<img class="pilot-jewel-sprite" src="${cfg.jewelSrc}" alt="Power" draggable="false" />`
      : '';
    const badgeHtml = cfg.plateBadge
      ? `<div class="plate-model-box" style="color:${cfg.ink};text-shadow:${cfg.textShadow};">${cfg.plateBadge}</div>`
      : '';

    plateOverlay.innerHTML = `
      <div class="plate-left-cluster" style="margin-left:${isRightCable ? '0' : cablePadPct};">
        <div id="host-plate-a2"></div>
        <div id="host-plate-eq"></div>
        ${badgeHtml}
        ${!isRightCable ? jewelHtml : ''}
      </div>
      <div class="plate-knobs-row" id="host-plate-knobs"></div>
      <div class="plate-right-cluster" style="margin-right:${isRightCable ? cablePadPct : '0'};">
        ${isDual ? `<div id="host-plate-pan"></div>` : ''}
        ${isRightCable ? jewelHtml : ''}
      </div>
    `;

    const sw1Variant = cfg.switchVariant === 'rocker' ? 'rocker-red' : 'toggle';
    const sw2Variant = cfg.switchVariant === 'rocker' ? 'rocker-amber' : 'toggle';

    k.createHardwareSwitch(plateOverlay.querySelector('#host-plate-a2'), {
      id: `${prefix}A2Full`,
      label: 'A2',
      onText: 'FULL',
      offText: 'LITE',
      variant: sw1Variant,
      defaultVal: ctx.state.params[`${prefix}A2Full`] ?? 1,
      labelColor: cfg.ink,
      textShadow: cfg.textShadow,
    });

    k.createHardwareSwitch(plateOverlay.querySelector('#host-plate-eq'), {
      id: `${prefix}EqEnabled`,
      label: 'TONE',
      onText: 'IN',
      offText: 'BYP',
      variant: sw2Variant,
      defaultVal: ctx.state.params[`${prefix}EqEnabled`] ?? 1,
      labelColor: cfg.ink,
      textShadow: cfg.textShadow,
    });

    const knobSpecs = [
      { key: 'DriveDb',  label: 'DRIVE',  min: -20, max: 20, def: 1.5, step: 0.1, unit: 'dB' },
      { key: 'Bass',     label: 'BASS',   min: 0,   max: 10, def: 5.2, step: 0.1 },
      { key: 'Mid',      label: 'MID',    min: 0,   max: 10, def: 5.6, step: 0.1 },
      { key: 'Treble',   label: 'TREB',   min: 0,   max: 10, def: 5.5, step: 0.1 },
      { key: 'Presence', label: 'PRES',   min: 0,   max: 10, def: 5.4, step: 0.1 },
      { key: 'Depth',    label: 'DEPTH',  min: 0,   max: 10, def: 5.2, step: 0.1 },
      { key: 'MasterDb', label: 'MASTER', min: -36, max: 18, def: 0,   step: 0.1, unit: 'dB' },
    ];

    const showTicks = !cfg.hieroglyphs && !cfg.knobSprite.includes('fender_skirted');
    const knobsRow = plateOverlay.querySelector('#host-plate-knobs');
    for (const ks of knobSpecs) {
      const host = document.createElement('div');
      knobsRow.appendChild(host);
      const paramId = `${prefix}${ks.key}`;
      k.createSpriteKnob(host, {
        id: paramId,
        label: ks.label,
        sprite: cfg.knobSprite,
        sizePx: cfg.knobSizePx,
        showTicks,
        tickColor: cfg.tickColor,
        min: ks.min,
        max: ks.max,
        defaultVal: ctx.state.params[paramId] ?? ks.def,
        step: ks.step,
        unit: ks.unit || '',
        labelColor: cfg.ink,
        textShadow: cfg.textShadow,
        hieroglyphSvg: cfg.hieroglyphs ? getOrangeGlyph(paramId) : '',
      });
    }

    if (isDual) {
      k.createSpriteKnob(plateOverlay.querySelector('#host-plate-pan'), {
        id: `${prefix}Pan`,
        label: `PAN ${editingSlot}`,
        sprite: cfg.knobSprite,
        sizePx: Math.max(28, cfg.knobSizePx - 8),
        showTicks,
        tickColor: cfg.tickColor,
        min: -1,
        max: 1,
        defaultVal: editingSlot === 'B' ? 0.75 : -0.75,
        step: 0.01,
        decimals: 2,
        labelColor: cfg.ink,
        textShadow: cfg.textShadow,
      });
    }

    k.applyAll(ctx.state.params);
  }

  const switchSlot = (slot) => {
    editingSlot = slot;
    btnA.classList.toggle('active', slot === 'A');
    btnB.classList.toggle('active', slot === 'B');
    renderFaceplateControls(activeRenderedSkin || 'morgan_ac20');
    syncSelectsFromState();
    if (ctx.state.telemetry) updateTelemetry(ctx.state.telemetry);
  };

  btnA.addEventListener('click', () => switchSlot('A'));
  btnB.addEventListener('click', () => switchSlot('B'));

  root.querySelector('#btn-amp-capture-plate').addEventListener('click', () => {
    ctx.openVault(editingSlot === 'B' ? 'ampB' : 'ampA', 'local');
  });

  root.querySelectorAll('.arch-badge-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const modelId = btn.dataset.modelId;
      const matchCab = document.getElementById('btn-match-cab')?.classList.contains('active') ?? true;
      await ctx.selectArchetype(editingSlot === 'B' ? 'ampB' : 'ampA', modelId, matchCab);
    });
  });

  const prevDualState = () => (ctx.state.params.dualChainEnabled || 0) >= 0.5;
  let lastDualState = prevDualState();

  function updateTelemetry(tel) {
    if (!tel) return;
    const skin = tel.effectiveSkin || 'morgan_ac20';
    const curDual = prevDualState();
    if (skin !== activeRenderedSkin || curDual !== lastDualState) {
      lastDualState = curDual;
      renderFaceplateControls(skin);
    }

    const model = editingSlot === 'B' ? tel.ampB : tel.ampA;
    const nameEl = root.querySelector('#amp-capture-name');
    const metaEl = root.querySelector('#amp-capture-meta');

    if (model && model.loaded) {
      nameEl.textContent = model.name;
      metaEl.textContent = model.slimmable
        ? (model.a2Full ? 'NAM A2 · FULL' : 'NAM A2 · LITE')
        : model.architecture;
    } else {
      nameEl.textContent = `No Model (${editingSlot})`;
      metaEl.textContent = 'Select .NAM';
    }

    root.querySelectorAll('.arch-badge-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.skin === skin);
    });
  }

  renderFaceplateControls('morgan_ac20');
  return { updateTelemetry, syncSelectsFromState, refreshLayout: () => { updateStageScale(); renderFaceplateControls(activeRenderedSkin || 'morgan_ac20'); } };
}
