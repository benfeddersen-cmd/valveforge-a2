// YORK AUDIO 12-CABINET + ORANGE PPC412 STUDIO CAB ROOM
// Expanding cabinet selector menu with large cab thumbnails, maker, speaker count (112/212/412),
// and explicit speaker model number + colloquial name (Greenback, Creamback, V30, Alnico Blue, etc.)

import {
  ALL_STUDIO_CABS,
  YORK_CABS,
  YORK_MIC_BY_CODE,
  YORK_MIC_BY_INDEX,
  YORK_MIC_CATALOG,
  findYorkCab,
  resolveMicCodeForCab,
} from '../cabCatalog.js?v=6468d887a7';

const MIC_TIP_ANCHORS = {
  'assets/hw/mics/mic_dyn_57.webp?v=6468d887a7':  { x: 16.0, y: 12.0, w: 72, h: 90 },
  'assets/hw/mics/mic_dyn_58.webp?v=6468d887a7':  { x: 14.0, y: 16.0, w: 70, h: 80 },
  'assets/hw/mics/mic_dyn_sm7.webp?v=6468d887a7': { x: 12.0, y: 14.0, w: 82, h: 82 },
  'assets/hw/mics/mic_dyn_421.webp?v=6468d887a7': { x: 13.0, y: 14.0, w: 78, h: 78 },
  'assets/hw/mics/mic_dyn_906.webp?v=6468d887a7': { x: 22.0, y: 24.0, w: 68, h: 82 },
  'assets/hw/mics/mic_rib_121.webp?v=6468d887a7': { x: 14.5, y: 11.0, w: 68, h: 96 },
  'assets/hw/mics/mic_rib_160.webp?v=6468d887a7': { x: 12.0, y: 15.0, w: 72, h: 84 },
  'assets/hw/mics/mic_rib_n22.webp?v=6468d887a7': { x: 18.0, y: 20.0, w: 66, h: 80 },
  'assets/hw/mics/mic_cnd_u47.webp?v=6468d887a7': { x: 18.0, y: 16.0, w: 76, h: 90 },
  'assets/hw/mics/mic_cnd_184.webp?v=6468d887a7': { x: 12.0, y: 16.0, w: 70, h: 80 },
};

function formatPan(val) {
  const v = Math.round(val * 100);
  if (Math.abs(v) < 2) return 'C';
  return v < 0 ? `${Math.abs(v)} L` : `${v} R`;
}

function buildCabWireframeSvg(cab, cls = 'cab-mini-svg') {
  if (cab.config === '1x12') {
    return `<svg viewBox="0 0 42 30" class="${cls}" aria-hidden="true">
      <rect x="4" y="3" width="34" height="24" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/>
      <circle cx="21" cy="15" r="6.5" fill="none" stroke="currentColor" stroke-width="1.6"/>
      <circle cx="21" cy="15" r="2.1" fill="currentColor" opacity="0.75"/>
    </svg>`;
  }
  if (cab.config === '2x12') {
    return `<svg viewBox="0 0 46 30" class="${cls}" aria-hidden="true">
      <rect x="2" y="4" width="42" height="22" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/>
      <circle cx="15" cy="15" r="6.0" fill="none" stroke="currentColor" stroke-width="1.5"/>
      <circle cx="15" cy="15" r="1.9" fill="currentColor" opacity="0.75"/>
      <circle cx="31" cy="15" r="6.0" fill="none" stroke="currentColor" stroke-width="1.5"/>
      <circle cx="31" cy="15" r="1.9" fill="currentColor" opacity="0.75"/>
    </svg>`;
  }
  return `<svg viewBox="0 0 46 30" class="${cls}" aria-hidden="true">
    <rect x="4" y="2" width="38" height="26" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/>
    <circle cx="15.5" cy="9" r="4.5" fill="none" stroke="currentColor" stroke-width="1.4"/>
    <circle cx="30.5" cy="9" r="4.5" fill="none" stroke="currentColor" stroke-width="1.4"/>
    <circle cx="15.5" cy="21" r="4.5" fill="none" stroke="currentColor" stroke-width="1.4"/>
    <circle cx="30.5" cy="21" r="4.5" fill="none" stroke="currentColor" stroke-width="1.4"/>
  </svg>`;
}

export function buildCabsView(root, ctx) {
  let activeCab = ALL_STUDIO_CABS[1] || YORK_CABS[0];
  let userWavActive = false;
  let pendingCabFile = null;
  let menuOpen = false;
  let menuFilter = 'all';

  root.innerHTML = `
    <div class="cab-room-shell" id="cab-room-shell">
      <!-- LEFT STUDIO WING: MIC 1 -->
      <aside class="cab-wing-panel" id="cab-wing-1" aria-label="Microphone 1 Controls">
        <div class="cab-wing-nav">
          <div class="cab-arrow-pair">
            <button id="btn-mic1-prev" class="cab-icon-btn" type="button" title="Previous Microphone">&larr;</button>
            <button id="btn-mic1-next" class="cab-icon-btn" type="button" title="Next Microphone">&rarr;</button>
          </div>
          <span class="cab-wing-badge">MIC 1</span>
          <button id="btn-cabAEnabled" class="cab-power-btn active" type="button" title="Toggle Mic 1 On/Off">
            <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M10 2.5v6.2M5.7 5.3a6.4 6.4 0 1 0 8.6 0" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>
          </button>
        </div>

        <select id="sel-mic1-model" class="cab-mic-select" aria-label="Mic 1 Model"></select>

        <div class="cab-dial-grid">
          <div id="ctrl-cabMic1Position"></div>
          <div id="ctrl-cabMic1Distance"></div>
          <div id="ctrl-cabMic1LevelDb"></div>
          <div id="ctrl-cabAPan"></div>
        </div>

        <div class="cab-wing-divider"></div>

        <div class="cab-room-send-block">
          <div class="cab-room-send-head">
            <span class="cab-wing-micro-label">ROOM SEND</span>
            <button id="btn-cabMic1RoomSend" class="cab-pill-switch" type="button" aria-label="Mic 1 Room Send">
              <span class="cab-pill-thumb"></span>
            </button>
          </div>
          <div id="ctrl-cabMic1RoomLevelDb"></div>
        </div>

        <div class="cab-wing-divider"></div>

        <div class="cab-wing-footer">
          <button id="btn-cabAPhaseInvert" class="cab-phase-btn" type="button" title="Invert Mic 1 Polarity (180°)">PHASE &nbsp;&empty;</button>
          <div class="cab-mini-filters">
            <div id="ctrl-cabALowCutHz"></div>
            <div id="ctrl-cabAHighCutHz"></div>
          </div>
        </div>
      </aside>

      <!-- CENTER PHYSICAL STUDIO STAGE -->
      <main class="cab-center-stage">
        <div class="cab-stage-topbar">
          <div class="cab-topbar-left">
            <span id="cab-active-title" class="cab-stage-title">VOX · 112 · AC15 Handwired</span>
            <div id="cab-speaker-pills" class="cab-speaker-pills hidden">
              <button data-spk="0" class="cab-seg-pill" type="button">SPKR A</button>
              <button data-spk="1" class="cab-seg-pill" type="button">SPKR B</button>
              <button data-spk="2" class="cab-seg-pill active" type="button">SPLIT A+B</button>
            </div>
          </div>
          <div class="cab-topbar-right">
            <select id="sel-cab-mixmode" class="cab-micro-select" aria-label="York Curated Mixes" title="Switch between live dual-mic blending and York Audio curated mixes"></select>
            <select id="sel-cab-roomtype" class="cab-micro-select" aria-label="Room Mic Type" title="Select Ambient Studio Mic Pair">
              <option value="0">ROOM U47</option>
              <option value="1">REAR U47</option>
              <option value="2">SIDE U47</option>
            </select>
            <label class="cab-thump-inline" title="Low-end cabinet impedance resonance thump tuned to this cabinet's resonant peak">
              <span class="cab-thump-lbl">THUMP</span>
              <input id="rng-cabResonanceDb" type="range" min="0" max="6" step="0.1" value="0" />
              <span id="val-cabResonanceDb" class="cab-thump-val">0.0 dB</span>
            </label>
            <button id="btn-cab-load-wav" class="cab-micro-btn" type="button" title="Load Custom .WAV IR">LOAD .WAV</button>
          </div>
        </div>

        <div class="cab-stack-viewport">
          <div class="cab-stack-assembly" id="cab-stack-assembly">
            <!-- Active Amp Head perched physically on top of the active Cabinet -->
            <div class="cab-head-mount" id="cab-head-mount">
              <img id="cab-stage-amp-head" src="assets/amp_heads/morgan_ac20_head.webp?v=6468d887a7" alt="Active Amp Head" draggable="false" />
              <div class="cab-head-contact-shadow" aria-hidden="true"></div>
            </div>

            <!-- Swappable Speaker Cabinet + Draggable 3D Microphones -->
            <div class="cab-speaker-mount" id="cab-speaker-mount">
              <img id="cab-stage-cab-img" src="assets/cabs/ya_vx15_112.webp?v=6468d887a7" alt="Speaker Cabinet" draggable="false" />
              <div class="cab-cone-guide" id="cab-cone-guide-0" aria-hidden="true"></div>
              <div class="cab-cone-guide" id="cab-cone-guide-1" aria-hidden="true"></div>

              <div class="cab-3d-mic" id="cab-mic-sprite-0" data-mic="0" title="Drag Mic 1: X = Cone Position (CNT to CNE), Y = Distance / Off-Axis">
                <img id="cab-mic-img-0" src="assets/hw/mics/mic_dyn_57.webp?v=6468d887a7" alt="Mic 1" draggable="false" />
              </div>
              <div class="cab-3d-mic flipped" id="cab-mic-sprite-1" data-mic="1" title="Drag Mic 2: X = Cone Position (CNT to CNE), Y = Distance / Off-Axis">
                <img id="cab-mic-img-1" src="assets/hw/mics/mic_rib_160.webp?v=6468d887a7" alt="Mic 2" draggable="false" />
              </div>

              <div id="cab-drag-readout" class="cab-drag-pill hidden">POS 0.340 · CAP EDGE</div>
              <div id="cab-fixed-ir-note" class="cab-fixed-ir-note hidden">FIXED CURATED STUDIO IR · MICS BAKED</div>
              <div id="cab-bypass-banner" class="cab-bypass-banner hidden">CABINET SECTION BYPASSED</div>
            </div>
          </div>

          <!-- Expanding Cabinet Selector Menu Drawer -->
          <div class="cab-menu-drawer hidden" id="cab-menu-drawer" role="dialog" aria-label="Cabinet Library Menu">
            <div class="cab-menu-drawer-head">
              <div class="cab-menu-title-grp">
                <span class="cab-menu-heading">SELECT SPEAKER CABINET</span>
                <span class="cab-menu-subcount">${ALL_STUDIO_CABS.length} Cabinets · Maker · Size · Speaker Model</span>
              </div>
              <div class="cab-menu-filters" id="cab-menu-filters">
                <button data-flt="all" class="cab-flt-pill active" type="button">ALL</button>
                <button data-flt="112" class="cab-flt-pill" type="button">112</button>
                <button data-flt="212" class="cab-flt-pill" type="button">212</button>
                <button data-flt="412" class="cab-flt-pill" type="button">412</button>
              </div>
              <button id="btn-cab-menu-close" class="cab-menu-close-btn" type="button" aria-label="Close Cabinet Menu">CLOSE &times;</button>
            </div>
            <div class="cab-menu-grid" id="cab-menu-grid">
              ${ALL_STUDIO_CABS.map((c) => `
                <button class="cab-menu-card" data-cab-id="${c.id}" data-size="${c.speakerCount}" type="button">
                  <div class="cab-card-thumb-wrap">
                    <img src="assets/cabs/${c.visual}.webp?v=6468d887a7" alt="${c.maker} ${c.speakerCount}" loading="lazy" draggable="false" />
                    <span class="cab-card-size-badge">${c.speakerCount}</span>
                  </div>
                  <div class="cab-card-body">
                    <div class="cab-card-row1">
                      <span class="cab-card-maker">${c.maker}</span>
                      <span class="cab-card-cfg-pill">${c.config}</span>
                    </div>
                    <div class="cab-card-model">${c.modelTitle}</div>
                    <div class="cab-card-speaker">${c.speakerSpecs}</div>
                  </div>
                </button>
              `).join('')}
            </div>
          </div>

          <!-- Collapsed Bottom Trigger Bar -->
          <div class="cab-menu-bar" id="cab-menu-bar">
            <button id="btn-cabABypass" class="cab-bar-bypass" type="button" title="Bypass Cabinet Section">
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <circle cx="12" cy="12" r="7.5" fill="none" stroke="currentColor" stroke-width="1.9"/>
                <line x1="6.5" y1="17.5" x2="17.5" y2="6.5" stroke="currentColor" stroke-width="1.9"/>
              </svg>
              <span>BYPASS</span>
            </button>
            <button id="btn-cab-prev" class="cab-bar-step" type="button" title="Previous Cabinet">&lsaquo;</button>
            <button id="btn-cab-menu-toggle" class="cab-bar-summary" type="button" aria-expanded="false" aria-controls="cab-menu-drawer">
              <div class="cab-bar-thumb">
                <img id="cab-bar-thumb-img" src="assets/cabs/ya_vx15_112.webp?v=6468d887a7" alt="" draggable="false" />
              </div>
              <div class="cab-bar-info">
                <div class="cab-bar-row1">
                  <span id="cab-bar-maker" class="cab-bar-maker">VOX</span>
                  <span id="cab-bar-count" class="cab-card-size-badge inline">112</span>
                  <span id="cab-bar-model" class="cab-bar-model">AC15 Handwired</span>
                </div>
                <div id="cab-bar-speaker" class="cab-bar-speaker">Celestion T1088 · Alnico Blue</div>
              </div>
              <div class="cab-bar-expand-pill">
                <span>CABINETS</span>
                <span class="cab-bar-chevron" aria-hidden="true">&#9650;</span>
              </div>
            </button>
            <button id="btn-cab-next" class="cab-bar-step" type="button" title="Next Cabinet">&rsaquo;</button>
          </div>
        </div>
      </main>

      <!-- RIGHT STUDIO WING: MIC 2 -->
      <aside class="cab-wing-panel" id="cab-wing-2" aria-label="Microphone 2 Controls">
        <div class="cab-wing-nav">
          <div class="cab-arrow-pair">
            <button id="btn-mic2-prev" class="cab-icon-btn" type="button" title="Previous Microphone">&larr;</button>
            <button id="btn-mic2-next" class="cab-icon-btn" type="button" title="Next Microphone">&rarr;</button>
          </div>
          <span class="cab-wing-badge">MIC 2</span>
          <button id="btn-cabBEnabled" class="cab-power-btn active" type="button" title="Toggle Mic 2 On/Off">
            <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M10 2.5v6.2M5.7 5.3a6.4 6.4 0 1 0 8.6 0" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>
          </button>
        </div>

        <select id="sel-mic2-model" class="cab-mic-select" aria-label="Mic 2 Model"></select>

        <div class="cab-dial-grid">
          <div id="ctrl-cabMic2Position"></div>
          <div id="ctrl-cabMic2Distance"></div>
          <div id="ctrl-cabMic2LevelDb"></div>
          <div id="ctrl-cabBPan"></div>
        </div>

        <div class="cab-wing-divider"></div>

        <div class="cab-room-send-block">
          <div class="cab-room-send-head">
            <span class="cab-wing-micro-label">ROOM SEND</span>
            <button id="btn-cabMic2RoomSend" class="cab-pill-switch" type="button" aria-label="Mic 2 Room Send">
              <span class="cab-pill-thumb"></span>
            </button>
          </div>
          <div id="ctrl-cabMic2RoomLevelDb"></div>
        </div>

        <div class="cab-wing-divider"></div>

        <div class="cab-wing-footer">
          <button id="btn-cabBPhaseInvert" class="cab-phase-btn" type="button" title="Invert Mic 2 Polarity (180°)">PHASE &nbsp;&empty;</button>
          <div class="cab-mini-filters">
            <div id="ctrl-cabBLowCutHz"></div>
            <div id="ctrl-cabBHighCutHz"></div>
          </div>
        </div>
      </aside>
    </div>
  `;

  const k = ctx.knobs;

  k.createStudioDial(root.querySelector('#ctrl-cabMic1Position'), { id: 'cabMic1Position', label: 'POSITION', min: 0, max: 1, defaultVal: 0.34, step: 0.002, decimals: 3 });
  k.createStudioDial(root.querySelector('#ctrl-cabMic1Distance'), { id: 'cabMic1Distance', label: 'DISTANCE', min: 0, max: 1, defaultVal: 0.0, step: 0.002, decimals: 3 });
  k.createStudioDial(root.querySelector('#ctrl-cabMic1LevelDb'),  { id: 'cabMic1LevelDb',  label: 'MIC LEVEL', min: -36, max: 12, defaultVal: 0.0, step: 0.1, decimals: 1, unit: 'dB' });
  k.createStudioDial(root.querySelector('#ctrl-cabAPan'),         { id: 'cabAPan',         label: 'PAN', min: -1, max: 1, defaultVal: -0.05, step: 0.01, formatValue: formatPan });
  k.createStudioDial(root.querySelector('#ctrl-cabMic1RoomLevelDb'), { id: 'cabMic1RoomLevelDb', label: 'LEVEL', min: -60, max: 0, defaultVal: -19.5, step: 0.1, decimals: 1, unit: 'dB' });
  k.createStudioDial(root.querySelector('#ctrl-cabALowCutHz'),    { id: 'cabALowCutHz',    label: 'LO CUT', min: 20, max: 400, defaultVal: 75, step: 1, decimals: 0, unit: 'Hz', compact: true });
  k.createStudioDial(root.querySelector('#ctrl-cabAHighCutHz'),   { id: 'cabAHighCutHz',   label: 'HI CUT', min: 2000, max: 20000, defaultVal: 9500, step: 50, decimals: 0, unit: 'Hz', compact: true });

  k.createStudioDial(root.querySelector('#ctrl-cabMic2Position'), { id: 'cabMic2Position', label: 'POSITION', min: 0, max: 1, defaultVal: 0.38, step: 0.002, decimals: 3 });
  k.createStudioDial(root.querySelector('#ctrl-cabMic2Distance'), { id: 'cabMic2Distance', label: 'DISTANCE', min: 0, max: 1, defaultVal: 0.0, step: 0.002, decimals: 3 });
  k.createStudioDial(root.querySelector('#ctrl-cabMic2LevelDb'),  { id: 'cabMic2LevelDb',  label: 'MIC LEVEL', min: -36, max: 12, defaultVal: -5.0, step: 0.1, decimals: 1, unit: 'dB' });
  k.createStudioDial(root.querySelector('#ctrl-cabBPan'),         { id: 'cabBPan',         label: 'PAN', min: -1, max: 1, defaultVal: 0.05, step: 0.01, formatValue: formatPan });
  k.createStudioDial(root.querySelector('#ctrl-cabMic2RoomLevelDb'), { id: 'cabMic2RoomLevelDb', label: 'LEVEL', min: -60, max: 0, defaultVal: -19.5, step: 0.1, decimals: 1, unit: 'dB' });
  k.createStudioDial(root.querySelector('#ctrl-cabBLowCutHz'),    { id: 'cabBLowCutHz',    label: 'LO CUT', min: 20, max: 400, defaultVal: 80, step: 1, decimals: 0, unit: 'Hz', compact: true });
  k.createStudioDial(root.querySelector('#ctrl-cabBHighCutHz'),   { id: 'cabBHighCutHz',   label: 'HI CUT', min: 2000, max: 20000, defaultVal: 9000, step: 50, decimals: 0, unit: 'Hz', compact: true });

  const thumpRange = root.querySelector('#rng-cabResonanceDb');
  const thumpValEl = root.querySelector('#val-cabResonanceDb');
  const syncThumpUi = (v) => {
    const val = Math.max(0, Math.min(6, Number(v) || 0));
    thumpRange.value = String(val);
    thumpValEl.textContent = `${val.toFixed(1)} dB`;
  };
  thumpRange.addEventListener('input', () => {
    const val = Number(thumpRange.value);
    syncThumpUi(val);
    ctx.setParam('cabResonanceDb', val);
  });
  k.registerCustom('cabResonanceDb', syncThumpUi);
  syncThumpUi(ctx.state.params.cabResonanceDb ?? 0);

  const speakerMount = root.querySelector('#cab-speaker-mount');
  const cabImg = root.querySelector('#cab-stage-cab-img');
  const headImg = root.querySelector('#cab-stage-amp-head');
  const micSprites = [root.querySelector('#cab-mic-sprite-0'), root.querySelector('#cab-mic-sprite-1')];
  const micImgs = [root.querySelector('#cab-mic-img-0'), root.querySelector('#cab-mic-img-1')];
  const coneGuides = [root.querySelector('#cab-cone-guide-0'), root.querySelector('#cab-cone-guide-1')];
  const dragReadout = root.querySelector('#cab-drag-readout');
  const fixedIrNote = root.querySelector('#cab-fixed-ir-note');
  const bypassBanner = root.querySelector('#cab-bypass-banner');
  const wing1 = root.querySelector('#cab-wing-1');
  const wing2 = root.querySelector('#cab-wing-2');
  const titleEl = root.querySelector('#cab-active-title');
  const spkPillsWrap = root.querySelector('#cab-speaker-pills');
  const mixSelect = root.querySelector('#sel-cab-mixmode');
  const roomTypeSelect = root.querySelector('#sel-cab-roomtype');
  const micSelects = [root.querySelector('#sel-mic1-model'), root.querySelector('#sel-mic2-model')];
  const loadWavBtn = root.querySelector('#btn-cab-load-wav');

  const menuDrawer = root.querySelector('#cab-menu-drawer');
  const menuToggleBtn = root.querySelector('#btn-cab-menu-toggle');
  const menuCloseBtn = root.querySelector('#btn-cab-menu-close');
  const barThumbImg = root.querySelector('#cab-bar-thumb-img');
  const barMaker = root.querySelector('#cab-bar-maker');
  const barCount = root.querySelector('#cab-bar-count');
  const barModel = root.querySelector('#cab-bar-model');
  const barSpeaker = root.querySelector('#cab-bar-speaker');

  function setMenuOpen(open) {
    menuOpen = Boolean(open);
    menuDrawer.classList.toggle('hidden', !menuOpen);
    menuToggleBtn.setAttribute('aria-expanded', menuOpen ? 'true' : 'false');
    menuToggleBtn.classList.toggle('is-open', menuOpen);
  }

  function applyMenuFilter(flt) {
    menuFilter = flt || 'all';
    root.querySelectorAll('#cab-menu-filters .cab-flt-pill').forEach((b) => {
      b.classList.toggle('active', b.dataset.flt === menuFilter);
    });
    root.querySelectorAll('.cab-menu-card').forEach((card) => {
      const show = menuFilter === 'all' || card.dataset.size === menuFilter;
      card.classList.toggle('hidden', !show);
    });
  }

  menuToggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    setMenuOpen(!menuOpen);
  });
  menuCloseBtn.addEventListener('click', () => setMenuOpen(false));
  root.querySelectorAll('#cab-menu-filters .cab-flt-pill').forEach((btn) => {
    btn.addEventListener('click', () => applyMenuFilter(btn.dataset.flt));
  });
  root.addEventListener('click', (e) => {
    if (menuOpen && !menuDrawer.contains(e.target) && !menuToggleBtn.contains(e.target)) {
      setMenuOpen(false);
    }
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menuOpen) setMenuOpen(false);
  });

  function selectCab(cab) {
    if (!cab) return;
    userWavActive = false;
    pendingCabFile = cab.file;
    ctx.setParam('cabABypass', 0);
    if (!cab.isFixedIr) ctx.setParam('cabMixMode', 0);
    applyActiveCabVisual(cab);
    syncWingStates();
    ctx.loadIr('cabA', cab.file);
    setMenuOpen(false);
  }

  root.querySelectorAll('.cab-menu-card').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cab = findYorkCab(btn.dataset.cabId);
      if (cab) selectCab(cab);
    });
  });

  const stepCab = (delta) => {
    const idx = Math.max(0, ALL_STUDIO_CABS.findIndex((c) => c.id === activeCab.id));
    selectCab(ALL_STUDIO_CABS[(idx + delta + ALL_STUDIO_CABS.length) % ALL_STUDIO_CABS.length]);
  };
  root.querySelector('#btn-cab-prev').addEventListener('click', () => stepCab(-1));
  root.querySelector('#btn-cab-next').addEventListener('click', () => stepCab(1));

  function zoneNameForPos(pos) {
    if (pos < 0.16) return 'CNT CAP';
    if (pos < 0.44) return 'CAP EDGE';
    if (pos < 0.78) return 'CONE';
    return 'CONE EDGE';
  }

  function populateMicDropdowns(cab) {
    const tag = (cab.shortTag || cab.maker || 'CAB').split(' ')[0];
    const codes = cab.isFixedIr ? [] : (cab.mics || ['57m', '160']);
    micSelects.forEach((sel, idx) => {
      sel.innerHTML = '';
      if (codes.length === 0) {
        const opt = document.createElement('option');
        opt.value = '0';
        opt.textContent = 'FIXED STUDIO IR';
        sel.appendChild(opt);
        sel.disabled = true;
        return;
      }
      sel.disabled = false;
      const paramId = idx === 0 ? 'cabMic1Model' : 'cabMic2Model';
      const curIdx = Math.round(ctx.state.params[paramId] ?? (idx === 0 ? 1 : 11));
      const desiredCode = (YORK_MIC_BY_INDEX[curIdx] || YORK_MIC_CATALOG[1]).code;
      const resolvedCode = resolveMicCodeForCab(cab, desiredCode);
      for (const code of codes) {
        const meta = YORK_MIC_BY_CODE[code];
        if (!meta) continue;
        const opt = document.createElement('option');
        opt.value = String(meta.index);
        opt.textContent = `[${tag}] ${meta.label}`;
        sel.appendChild(opt);
      }
      const resolvedMeta = YORK_MIC_BY_CODE[resolvedCode];
      if (resolvedMeta) sel.value = String(resolvedMeta.index);
    });
  }

  function populateMixDropdown(cab) {
    mixSelect.innerHTML = '';
    if (cab.isFixedIr) {
      const opt = document.createElement('option');
      opt.value = '0';
      opt.textContent = 'CURATED .WAV IR';
      mixSelect.appendChild(opt);
      mixSelect.disabled = true;
      return;
    }
    mixSelect.disabled = false;
    const liveOpt = document.createElement('option');
    liveOpt.value = '0';
    liveOpt.textContent = 'DUAL MICS (LIVE)';
    mixSelect.appendChild(liveOpt);
    (cab.mixes || []).forEach((lbl, idx) => {
      const opt = document.createElement('option');
      opt.value = String(idx + 1);
      opt.textContent = lbl;
      mixSelect.appendChild(opt);
    });
    const curMix = Math.round(ctx.state.params.cabMixMode ?? 0);
    mixSelect.value = curMix <= (cab.mixes?.length || 0) ? String(curMix) : '0';
  }

  function updateConeGuides() {
    const cones = activeCab.cones || [{ x: 0.3, y: 0.5, r: 0.2 }, { x: 0.7, y: 0.5, r: 0.2 }];
    coneGuides.forEach((g, idx) => {
      const c = cones[idx];
      if (!c || activeCab.isFixedIr) {
        g.classList.add('hidden');
        return;
      }
      g.classList.remove('hidden');
      g.style.left = `${(c.x * 100).toFixed(2)}%`;
      g.style.top = `${(c.y * 100).toFixed(2)}%`;
      g.style.width = `${(c.r * 200).toFixed(2)}%`;
    });
  }

  function syncMicVisual(idx) {
    const isFixed = Boolean(activeCab?.isFixedIr) || userWavActive;
    const prefix = idx === 0 ? 'cabMic1' : 'cabMic2';
    const enabledParam = idx === 0 ? 'cabAEnabled' : 'cabBEnabled';
    const enabled = (ctx.state.params[enabledParam] ?? 1) >= 0.5;
    const mixMode = Math.round(ctx.state.params.cabMixMode ?? 0);
    const bypassed = (ctx.state.params.cabABypass ?? 0) >= 0.5;

    const el = micSprites[idx];
    if (isFixed) {
      el.classList.add('hidden');
      return;
    }

    const pos = Math.max(0, Math.min(1, ctx.state.params[`${prefix}Position`] ?? (idx === 0 ? 0.34 : 0.38)));
    const dist = Math.max(0, Math.min(1, ctx.state.params[`${prefix}Distance`] ?? 0));
    const modelIdx = Math.round(ctx.state.params[`${prefix}Model`] ?? (idx === 0 ? 1 : 11));
    const desiredCode = (YORK_MIC_BY_INDEX[modelIdx] || YORK_MIC_CATALOG[1]).code;
    const resolvedCode = resolveMicCodeForCab(activeCab, desiredCode);
    const micMeta = YORK_MIC_BY_CODE[resolvedCode] || YORK_MIC_CATALOG[1];
    const spriteSrc = micMeta.sprite;
    const anchor = MIC_TIP_ANCHORS[spriteSrc] || { x: 15, y: 15, w: 72, h: 86 };

    const imgEl = micImgs[idx];
    if (!imgEl.getAttribute('src')?.endsWith(spriteSrc)) imgEl.src = spriteSrc;

    const cones = activeCab.cones || [{ x: 0.3, y: 0.5, r: 0.2 }, { x: 0.7, y: 0.5, r: 0.2 }];
    const isSingle = cones.length === 1;
    const cone = isSingle ? cones[0] : (cones[idx] || cones[0]);
    const dir = idx === 0 ? -1 : 1;

    const xPct = (cone.x + dir * (isSingle ? (0.04 + pos * cone.r * 0.72) : (pos * cone.r * 0.84))) * 100;
    const yPct = (cone.y + 0.01 + dist * 0.055) * 100;
    const scale = 0.92 + dist * 0.26;
    const shX = (idx === 0 ? 1 : -1) * (4 + dist * 12);
    const shY = 6 + dist * 14;
    const shBlur = 5 + dist * 12;

    el.style.width = `calc(${anchor.w}px * var(--s))`;
    el.style.height = `calc(${anchor.h}px * var(--s))`;
    el.style.left = `${xPct.toFixed(2)}%`;
    el.style.top = `${yPct.toFixed(2)}%`;
    el.style.transformOrigin = `${anchor.x}% ${anchor.y}%`;
    el.style.transform = idx === 1
      ? `translate(-${anchor.x}%, -${anchor.y}%) scaleX(-1) scale(${scale.toFixed(3)})`
      : `translate(-${anchor.x}%, -${anchor.y}%) scale(${scale.toFixed(3)})`;
    el.style.filter = `drop-shadow(calc(${shX.toFixed(1)}px * var(--s)) calc(${shY.toFixed(1)}px * var(--s)) calc(${shBlur.toFixed(1)}px * var(--s)) rgba(0,0,0,0.92))`;
    el.classList.toggle('is-muted', !enabled || bypassed || (mixMode > 0 && idx === 1));
    el.classList.toggle('hidden', mixMode > 0 && idx === 1);
  }

  function applyActiveCabVisual(cab) {
    if (!cab) return;
    activeCab = cab;
    const expectedSrc = `assets/cabs/${cab.visual}.webp?v=6468d887a7`;
    if (!cabImg.getAttribute('src')?.endsWith(expectedSrc)) cabImg.src = expectedSrc;
    if (!barThumbImg.getAttribute('src')?.endsWith(expectedSrc)) barThumbImg.src = expectedSrc;

    titleEl.textContent = userWavActive
      ? `Custom IR · ${ctx.state.telemetry?.cabA?.name || ''}`
      : `${cab.maker} · ${cab.speakerCount} · ${cab.modelTitle}`;

    barMaker.textContent = userWavActive ? 'CUSTOM IR' : cab.maker;
    barCount.textContent = userWavActive ? 'WAV' : cab.speakerCount;
    barModel.textContent = userWavActive ? (ctx.state.telemetry?.cabA?.name || 'User Impulse') : cab.modelTitle;
    barSpeaker.textContent = userWavActive ? 'Custom impulse response loaded from disk' : cab.speakerSpecs;

    fixedIrNote.textContent = userWavActive
      ? 'CUSTOM .WAV IMPULSE RESPONSE · MICS BAKED'
      : 'FIXED CURATED STUDIO IR · MICS BAKED';
    fixedIrNote.classList.toggle('hidden', !cab.isFixedIr && !userWavActive);

    const isDual = (cab.speakers || []).length > 1 && !cab.isFixedIr && !userWavActive;
    spkPillsWrap.classList.toggle('hidden', !isDual);
    if (isDual) {
      const btns = spkPillsWrap.querySelectorAll('.cab-seg-pill');
      btns[0].textContent = cab.speakers[0];
      btns[1].textContent = cab.speakers[1];
      btns[2].textContent = 'SPLIT A+B';
      const cur = Math.round(ctx.state.params.cabSpeakerVariant ?? 2);
      btns.forEach((b) => b.classList.toggle('active', Number(b.dataset.spk) === cur));
    }

    root.querySelectorAll('.cab-menu-card').forEach((btn) => {
      btn.classList.toggle('active', !userWavActive && btn.dataset.cabId === cab.id);
    });

    populateMicDropdowns(cab);
    populateMixDropdown(cab);
    updateConeGuides();
    syncMicVisual(0);
    syncMicVisual(1);
  }

  function syncWingStates() {
    const isFixed = Boolean(activeCab?.isFixedIr) || userWavActive;
    const en1 = (ctx.state.params.cabAEnabled ?? 1) >= 0.5;
    const en2 = (ctx.state.params.cabBEnabled ?? 1) >= 0.5;
    const r1 = (ctx.state.params.cabMic1RoomSend ?? 0) >= 0.5;
    const r2 = (ctx.state.params.cabMic2RoomSend ?? 0) >= 0.5;
    const p1 = (ctx.state.params.cabAPhaseInvert ?? 0) >= 0.5;
    const p2 = (ctx.state.params.cabBPhaseInvert ?? 0) >= 0.5;
    const byp = (ctx.state.params.cabABypass ?? 0) >= 0.5;
    const mixMode = Math.round(ctx.state.params.cabMixMode ?? 0);

    root.querySelector('#btn-cabAEnabled').classList.toggle('active', en1);
    root.querySelector('#btn-cabBEnabled').classList.toggle('active', en2);
    wing1.classList.toggle('is-dimmed', !en1 || byp);
    wing2.classList.toggle('is-dimmed', !en2 || byp || mixMode > 0 || isFixed);
    root.querySelector('#btn-cabMic1RoomSend').classList.toggle('active', r1);
    root.querySelector('#btn-cabMic2RoomSend').classList.toggle('active', r2);
    root.querySelector('#btn-cabAPhaseInvert').classList.toggle('active', p1);
    root.querySelector('#btn-cabBPhaseInvert').classList.toggle('active', p2);
    root.querySelector('#btn-cabABypass').classList.toggle('active', byp);
    bypassBanner.classList.toggle('hidden', !byp);

    const rType = Math.round(ctx.state.params.cabRoomType ?? 0);
    if (roomTypeSelect.value !== String(rType)) roomTypeSelect.value = String(rType);

    syncMicVisual(0);
    syncMicVisual(1);
  }

  const wireToggle = (btnId, paramId) => {
    const btn = root.querySelector(btnId);
    btn.addEventListener('click', () => {
      const next = (ctx.state.params[paramId] ?? 0) >= 0.5 ? 0 : 1;
      ctx.setParam(paramId, next);
      syncWingStates();
    });
    k.registerCustom(`${paramId}_cabBtn`, syncWingStates);
  };
  wireToggle('#btn-cabAEnabled', 'cabAEnabled');
  wireToggle('#btn-cabBEnabled', 'cabBEnabled');
  wireToggle('#btn-cabMic1RoomSend', 'cabMic1RoomSend');
  wireToggle('#btn-cabMic2RoomSend', 'cabMic2RoomSend');
  wireToggle('#btn-cabAPhaseInvert', 'cabAPhaseInvert');
  wireToggle('#btn-cabBPhaseInvert', 'cabBPhaseInvert');
  wireToggle('#btn-cabABypass', 'cabABypass');

  micSelects.forEach((sel, idx) => {
    const paramId = idx === 0 ? 'cabMic1Model' : 'cabMic2Model';
    sel.addEventListener('change', () => {
      if (activeCab?.isFixedIr) return;
      ctx.setParam('cabMixMode', 0);
      mixSelect.value = '0';
      ctx.setParam(paramId, Number(sel.value));
      syncWingStates();
    });
    const prevBtn = root.querySelector(idx === 0 ? '#btn-mic1-prev' : '#btn-mic2-prev');
    const nextBtn = root.querySelector(idx === 0 ? '#btn-mic1-next' : '#btn-mic2-next');
    const stepMic = (delta) => {
      if (activeCab?.isFixedIr) return;
      const n = sel.options.length;
      if (n <= 0) return;
      const cur = Math.max(0, sel.selectedIndex);
      sel.selectedIndex = (cur + delta + n) % n;
      ctx.setParam('cabMixMode', 0);
      mixSelect.value = '0';
      ctx.setParam(paramId, Number(sel.value));
      syncWingStates();
    };
    prevBtn.addEventListener('click', () => stepMic(-1));
    nextBtn.addEventListener('click', () => stepMic(1));
  });

  mixSelect.addEventListener('change', () => {
    ctx.setParam('cabMixMode', Number(mixSelect.value));
    syncWingStates();
  });

  roomTypeSelect.addEventListener('change', () => {
    ctx.setParam('cabRoomType', Number(roomTypeSelect.value));
  });

  spkPillsWrap.querySelectorAll('.cab-seg-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      const v = Number(btn.dataset.spk);
      ctx.setParam('cabSpeakerVariant', v);
      spkPillsWrap.querySelectorAll('.cab-seg-pill').forEach((b) => b.classList.toggle('active', b === btn));
    });
  });

  loadWavBtn.addEventListener('click', () => ctx.openVault('cabA', 'irs'));

  for (const paramId of ['cabMic1Position', 'cabMic1Distance', 'cabMic1Model', 'cabMic2Position', 'cabMic2Distance', 'cabMic2Model', 'cabMixMode']) {
    k.registerCustom(`${paramId}_micSync`, () => syncWingStates());
  }

  let dragIdx = -1;
  let dragPid = null;
  let dragStartY = 0;
  let dragStartDist = 0;

  const updateFromPointer = (e) => {
    if (dragIdx < 0 || activeCab?.isFixedIr) return;
    const rect = speakerMount.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const cones = activeCab.cones || [{ x: 0.3, y: 0.5, r: 0.2 }, { x: 0.7, y: 0.5, r: 0.2 }];
    const isSingle = cones.length === 1;
    const cone = isSingle ? cones[0] : (cones[dragIdx] || cones[0]);
    const dir = dragIdx === 0 ? -1 : 1;

    const xNorm = (e.clientX - rect.left) / rect.width;
    const maxSpan = isSingle ? (cone.r * 0.72) : (cone.r * 0.84);
    const rawOffset = (xNorm - cone.x) * dir;
    const pos = Math.max(0, Math.min(1, isSingle ? ((rawOffset - 0.04) / maxSpan) : (rawOffset / maxSpan)));

    const dy = (e.clientY - dragStartY) / Math.max(80, rect.height * 0.42);
    const dist = Math.max(0, Math.min(1, dragStartDist + dy));

    const pPref = dragIdx === 0 ? 'cabMic1' : 'cabMic2';
    ctx.setParam('cabMixMode', 0);
    mixSelect.value = '0';
    ctx.setParam(`${pPref}Position`, pos);
    ctx.setParam(`${pPref}Distance`, dist);
    k.controls.get(`${pPref}Position`)?.setValue(pos);
    k.controls.get(`${pPref}Distance`)?.setValue(dist);
    syncMicVisual(dragIdx);

    dragReadout.textContent = `MIC ${dragIdx + 1} · POS ${pos.toFixed(3)} (${zoneNameForPos(pos)}) · DIST ${dist.toFixed(3)}`;
    dragReadout.classList.remove('hidden');
  };

  const endDrag = (e) => {
    if (dragIdx < 0) return;
    if (e && dragPid !== null && e.pointerId !== undefined && e.pointerId !== dragPid) return;
    dragIdx = -1;
    dragPid = null;
    speakerMount.classList.remove('is-dragging');
    dragReadout.classList.add('hidden');
    window.removeEventListener('pointermove', updateFromPointer);
    window.removeEventListener('pointerup', endDrag);
    window.removeEventListener('pointercancel', endDrag);
  };

  micSprites.forEach((sprite, idx) => {
    sprite.addEventListener('pointerdown', (e) => {
      if (activeCab?.isFixedIr) return;
      if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
      e.preventDefault();
      e.stopPropagation();
      dragIdx = idx;
      dragPid = e.pointerId ?? null;
      dragStartY = e.clientY;
      dragStartDist = ctx.state.params[idx === 0 ? 'cabMic1Distance' : 'cabMic2Distance'] ?? 0;
      speakerMount.classList.add('is-dragging');
      window.addEventListener('pointermove', updateFromPointer);
      window.addEventListener('pointerup', endDrag);
      window.addEventListener('pointercancel', endDrag);
      updateFromPointer(e);
    });
  });

  function updateHeadForSkin(skin) {
    let targetSkin = (skin === 'orange_rockerverb' || skin === 'orange_or30') ? 'orange_or100' : (skin || 'morgan_ac20');
    if (targetSkin === 'marshall_jmp') targetSkin = 'marshall_plexi_purple';
    const expectedHead = `assets/amp_heads/${targetSkin}_head.webp?v=6468d887a7`;
    if (!headImg.getAttribute('src')?.endsWith(expectedHead)) headImg.src = expectedHead;
  }

  function refreshIrLists() {
    applyActiveCabVisual(activeCab);
  }

  function syncFromParams() {
    syncWingStates();
    if (activeCab) populateMixDropdown(activeCab);
  }

  function refreshLayout() {
    syncMicVisual(0);
    syncMicVisual(1);
  }

  function updateTelemetry(tel) {
    if (!tel) return;
    updateHeadForSkin(tel.effectiveSkin);
    const cabPath = tel.cabA?.path || '';
    const matchedCab = findYorkCab(cabPath) || findYorkCab(tel.cabA?.name);
    if (pendingCabFile) {
      if (matchedCab && matchedCab.file === pendingCabFile) {
        pendingCabFile = null;
      } else if (!cabPath.startsWith('/uploads/')) {
        syncWingStates();
        return;
      } else {
        pendingCabFile = null;
      }
    }
    if (matchedCab) {
      const wasUserWav = userWavActive;
      userWavActive = false;
      if (matchedCab.id !== activeCab.id || wasUserWav) {
        applyActiveCabVisual(matchedCab);
      }
    } else if (tel.cabA?.loaded && cabPath.toLowerCase().endsWith('.wav')) {
      userWavActive = true;
      titleEl.textContent = `Custom IR · ${tel.cabA.name}`;
      barMaker.textContent = 'CUSTOM IR';
      barCount.textContent = 'WAV';
      barModel.textContent = tel.cabA.name || 'User Impulse';
      barSpeaker.textContent = 'Custom impulse response loaded from disk';
      fixedIrNote.textContent = 'CUSTOM .WAV IMPULSE RESPONSE · MICS BAKED';
      fixedIrNote.classList.remove('hidden');
      spkPillsWrap.classList.add('hidden');
      root.querySelectorAll('.cab-menu-card').forEach((b) => b.classList.remove('active'));
    }
    syncWingStates();
  }

  applyActiveCabVisual(activeCab);
  syncWingStates();

  return { refreshIrLists, refreshLayout, syncFromParams, updateTelemetry };
}
