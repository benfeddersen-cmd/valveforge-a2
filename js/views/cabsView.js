// CAB SIM & MIC STUDIO ROOM VIEW: Dual matching speaker cabinets (Cab A & Cab B) displaying
// photorealistic cabinet grilles with boom-mounted draggable SM57 / R-121 studio microphones.

function micAssetSrc(micType) {
  return micType === 'sm57' ? 'assets/hw/mic_sm57.webp' : 'assets/hw/mic_r121.webp';
}

export function buildCabsView(root, ctx) {
  const micTypes = { cabA: 'sm57', cabB: 'ribbon' };

  root.innerHTML = `
    <div class="cabs-stage-shell">
      <div class="cabs-grid">
        ${['A', 'B'].map((slot) => {
          const p = slot === 'A' ? 'cabA' : 'cabB';
          const defaultMic = slot === 'A' ? 'sm57' : 'ribbon';
          return `
            <article class="cab-bay-card" id="cab-unit-${slot}">
              <div class="cab-bay-top">
                <div>
                  <div class="cab-bay-title">CABINET ${slot} · STEREO IR</div>
                  <div id="${p}-ir-name" class="cab-bay-sub">Loading IR...</div>
                </div>
                <div style="display:flex;align-items:center;gap:calc(6px * var(--s));">
                  <button id="btn-mic-type-${p}" class="studio-btn" type="button" title="Toggle Microphone Model">
                    ${defaultMic === 'sm57' ? 'SM57 DYN' : 'R-121 RIB'}
                  </button>
                  <select id="sel-${p}-ir" class="studio-select" style="max-width:calc(168px * var(--s));" aria-label="Cabinet ${slot} IR"></select>
                  <button id="btn-vault-${p}" class="studio-btn accent" type="button">LOAD</button>
                </div>
              </div>

              <div class="cab-visual-room" id="${p}-stage" title="Drag studio mic across the speaker cone: X adjusts Hi-Cut (axis), Y adjusts Lo-Cut (distance)">
                <img id="${p}-cab-img" class="cab-visual-img" src="assets/cabs/cab_boutique_weave.webp" alt="Speaker Cabinet ${slot}" draggable="false" />
                <div class="cab-mic-sprite" id="${p}-mic-target" style="left:55%;top:46%;">
                  <img id="${p}-mic-img" src="${micAssetSrc(defaultMic)}" alt="Microphone" draggable="false" />
                </div>
                <div id="${p}-mic-pill" class="cab-mic-readout-pill">CAP EDGE · 9500 Hz / 75 Hz</div>
              </div>

              <div class="cab-knobs-strip">
                <div id="ctrl-${p}Enabled"></div>
                <div id="ctrl-${p}PhaseInvert"></div>
                <div id="ctrl-${p}LowCutHz"></div>
                <div id="ctrl-${p}HighCutHz"></div>
                <div id="ctrl-${p}DelayMs"></div>
                <div id="ctrl-${p}Pan"></div>
              </div>
            </article>
          `;
        }).join('')}
      </div>

      <div class="cab-master-bar">
        <div style="display:flex;align-items:center;gap:calc(14px * var(--s));">
          <div id="ctrl-cabABypass"></div>
          <div id="ctrl-cabBlend"></div>
          <div>
            <div style="font-size:calc(9.5px * var(--s));font-weight:700;letter-spacing:0.1em;color:#e4e8ee;">DUAL CABINET MIX</div>
            <div class="micro-readout">0% = Cab A &middot; 50% = Dual Stereo &middot; 100% = Cab B</div>
          </div>
        </div>
        <div class="micro-readout">ZERO-LATENCY HYBRID TIME + UNIFORM PARTITIONED FFT CONVOLVER</div>
      </div>
    </div>
  `;

  const k = ctx.knobs;

  for (const slot of ['A', 'B']) {
    const p = slot === 'A' ? 'cabA' : 'cabB';
    k.createHardwareSwitch(root.querySelector(`#ctrl-${p}Enabled`),     { id: `${p}Enabled`,     label: `CAB ${slot}`, onText: 'ON',  offText: 'OFF', variant: 'toggle', defaultVal: 1, labelColor: '#cfd5df' });
    k.createHardwareSwitch(root.querySelector(`#ctrl-${p}PhaseInvert`), { id: `${p}PhaseInvert`, label: 'PHASE',       onText: 'INV', offText: '0°',  variant: 'toggle', defaultVal: 0, labelColor: '#cfd5df' });

    k.createSpriteKnob(root.querySelector(`#ctrl-${p}LowCutHz`),  { id: `${p}LowCutHz`,  label: 'LO CUT', sprite: 'assets/knobs/soldano_fluted.webp', cssSize: 'calc(32px * var(--s))', min: 20,   max: 400,   defaultVal: slot === 'A' ? 75 : 80,     step: 1,    decimals: 0, unit: 'Hz', showSubValue: true, labelColor: '#aeb5c2' });
    k.createSpriteKnob(root.querySelector(`#ctrl-${p}HighCutHz`), { id: `${p}HighCutHz`, label: 'HI CUT', sprite: 'assets/knobs/soldano_fluted.webp', cssSize: 'calc(32px * var(--s))', min: 2000, max: 20000, defaultVal: slot === 'A' ? 9500 : 9000, step: 50,   decimals: 0, unit: 'Hz', showSubValue: true, labelColor: '#aeb5c2' });
    k.createSpriteKnob(root.querySelector(`#ctrl-${p}DelayMs`),   { id: `${p}DelayMs`,   label: 'DELAY',  sprite: 'assets/knobs/soldano_fluted.webp', cssSize: 'calc(32px * var(--s))', min: 0,    max: 20,    defaultVal: 0,                            step: 0.1,  decimals: 1, unit: 'ms', showSubValue: true, labelColor: '#aeb5c2' });
    k.createSpriteKnob(root.querySelector(`#ctrl-${p}Pan`),       { id: `${p}Pan`,       label: 'PAN',    sprite: 'assets/knobs/soldano_fluted.webp', cssSize: 'calc(32px * var(--s))', min: -1,   max: 1,     defaultVal: 0,                            step: 0.01, decimals: 2,              showSubValue: true, labelColor: '#aeb5c2' });

    const micBtn = root.querySelector(`#btn-mic-type-${p}`);
    const micImg = root.querySelector(`#${p}-mic-img`);
    micBtn.addEventListener('click', () => {
      micTypes[p] = micTypes[p] === 'sm57' ? 'ribbon' : 'sm57';
      micBtn.textContent = micTypes[p] === 'sm57' ? 'SM57 DYN' : 'R-121 RIB';
      micImg.src = micAssetSrc(micTypes[p]);
    });

    const stage = root.querySelector(`#${p}-stage`);
    const mic = root.querySelector(`#${p}-mic-target`);
    const pill = root.querySelector(`#${p}-mic-pill`);
    let micDrag = false;

    const updateMicLabel = (hi, lo, radial) => {
      const zone = radial < 0.28 ? 'DUSTCAP' : (radial < 0.65 ? 'CAP EDGE' : 'CONE');
      pill.textContent = `${zone} · HI ${Math.round(hi)} Hz / LO ${Math.round(lo)} Hz`;
    };

    const applyMicDepthVisual = (yNorm) => {
      // Closer to cone center (small yNorm) -> crisp shadow near grille; pulled back -> foreshortened boom depth
      const sc = (0.92 + yNorm * 0.24).toFixed(3);
      const offX = (8 + yNorm * 14).toFixed(1);
      const offY = (10 + yNorm * 16).toFixed(1);
      const blur = (8 + yNorm * 12).toFixed(1);
      mic.style.transform = `translate(-28%, -26%) scale(${sc})`;
      mic.style.filter = `drop-shadow(calc(${offX}px * var(--s)) calc(${offY}px * var(--s)) calc(${blur}px * var(--s)) rgba(0,0,0,0.92))`;
    };

    const positionMicFromParams = () => {
      const hi = ctx.state.params[`${p}HighCutHz`] ?? 9500;
      const lo = ctx.state.params[`${p}LowCutHz`] ?? 75;
      const radial = Math.max(0, Math.min(1, (16000 - hi) / 12500));
      const xNorm = 0.5 + radial * 0.28;
      const yNorm = Math.max(0.20, Math.min(0.78, 0.26 + ((lo - 35) / 200) * 0.44));
      mic.style.left = `${(xNorm * 100).toFixed(1)}%`;
      mic.style.top = `${(yNorm * 100).toFixed(1)}%`;
      applyMicDepthVisual(yNorm);
      updateMicLabel(hi, lo, radial);
    };

    const updateMicFromPointer = (e) => {
      const rect = stage.getBoundingClientRect();
      const xNorm = Math.max(0.16, Math.min(0.84, (e.clientX - rect.left) / rect.width));
      const yNorm = Math.max(0.18, Math.min(0.80, (e.clientY - rect.top) / rect.height));
      mic.style.left = `${(xNorm * 100).toFixed(1)}%`;
      mic.style.top = `${(yNorm * 100).toFixed(1)}%`;
      applyMicDepthVisual(yNorm);

      const radial = Math.min(1, Math.abs(xNorm - 0.5) / 0.34);
      const hiCut = Math.round(16000 - radial * 12500);
      const loCut = Math.round(35 + ((yNorm - 0.18) / 0.62) * 200);
      ctx.setParam(`${p}HighCutHz`, hiCut);
      ctx.setParam(`${p}LowCutHz`, loCut);
      k.controls.get(`${p}HighCutHz`)?.setValue(hiCut);
      k.controls.get(`${p}LowCutHz`)?.setValue(loCut);
      updateMicLabel(hiCut, loCut, radial);
    };

    const startMicDrag = (e) => {
      e.preventDefault();
      micDrag = true;
      updateMicFromPointer(e);
    };
    stage.addEventListener('pointerdown', startMicDrag);
    mic.addEventListener('pointerdown', startMicDrag);
    window.addEventListener('pointermove', (e) => { if (micDrag) updateMicFromPointer(e); });
    window.addEventListener('pointerup', () => { micDrag = false; });
    window.addEventListener('pointercancel', () => { micDrag = false; });

    root.querySelector(`#btn-vault-${p}`).addEventListener('click', () => ctx.openVault(p, 'irs'));
    root.querySelector(`#sel-${p}-ir`).addEventListener('change', (e) => ctx.loadIr(p, e.target.value));
    k.registerCustom(`${p}MicSync`, positionMicFromParams);
    applyMicDepthVisual(0.46);
  }

  k.createHardwareSwitch(root.querySelector('#ctrl-cabABypass'), { id: 'cabABypass', label: 'CAB SECTION', onText: 'BYPASS', offText: 'ACTIVE', variant: 'toggle', defaultVal: 0, labelColor: '#cfd5df' });
  k.createStudioDial(root.querySelector('#ctrl-cabBlend'), { id: 'cabBlend', label: 'A/B BLEND', min: 0, max: 1, defaultVal: 0.25, step: 0.01, decimals: 2, compact: true });

  function inferCabSkinForIr(irPath, irName) {
    const list = ctx.state.irs || [];
    const hit = list.find((ir) => ir.fullPath === irPath || ir.file === irPath);
    if (hit && hit.cabSkin) return hit.cabSkin;
    const s = `${irPath || ''} ${irName || ''}`.toLowerCase();
    if (s.includes('orange') || s.includes('ppc')) return 'cab_orange_ppc412';
    if (s.includes('fender') || s.includes('deluxe') || s.includes('supersonic')) return 'cab_fender_silver';
    if (s.includes('morgan') || s.includes('matchless') || s.includes('alnico')) return 'cab_boutique_weave';
    if (s.includes('5150') || s.includes('mesa') || s.includes('recto') || s.includes('soldano')) return 'cab_highgain_4x12';
    return 'cab_marshall_4x12';
  }

  function refreshIrLists(irs) {
    for (const p of ['cabA', 'cabB']) {
      const sel = root.querySelector(`#sel-${p}-ir`);
      const prev = sel.value;
      sel.innerHTML = '';
      for (const ir of irs || []) {
        const opt = document.createElement('option');
        opt.value = ir.fullPath;
        opt.textContent = ir.name;
        sel.appendChild(opt);
      }
      if (prev) sel.value = prev;
    }
  }

  function updateTelemetry(tel) {
    if (!tel) return;
    const upd = (p, info) => {
      const nameEl = root.querySelector(`#${p}-ir-name`);
      const sel = root.querySelector(`#sel-${p}-ir`);
      const img = root.querySelector(`#${p}-cab-img`);
      if (info && info.loaded) {
        nameEl.textContent = `${info.name} (${info.numChannels}ch · ${Math.round(info.sourceSampleRate / 1000)}kHz)`;
        if (info.path && sel) sel.value = info.path;
        const cabSkin = inferCabSkinForIr(info.path, info.name);
        const expectedSrc = `assets/cabs/${cabSkin}.webp`;
        if (!img.src.endsWith(expectedSrc)) img.src = expectedSrc;
      } else {
        nameEl.textContent = 'Bypassed / No IR Loaded';
      }
    };
    upd('cabA', tel.cabA);
    upd('cabB', tel.cabB);
  }

  return { refreshIrLists, updateTelemetry };
}
