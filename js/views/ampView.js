// AMP HEAD STAGE VIEW: Full-stage hyperrealistic amp + matching cab with fluid --amp-scale ResizeObserver,
// opposite-side switches/jewel matching 12/12 real reference photos, Orange bay grid alignment,
// custom zoomed dynamic faceplates, mounted hex jack sockets, flush Switchcraft plug, and 11-column bar.

import { ARCHETYPE_ORDER, SKIN_CONFIGS, ALL_CUSTOM_PLATE_CLASSES, getOrangeGlyph } from './ampSkinLayouts.js?v=c9787f8016';
import { renderVh4Faceplate } from './vh4Faceplate.js?v=c9787f8016';
import { renderMtchFaceplate } from './mtchFaceplate.js?v=c9787f8016';
import { renderSloFaceplate } from './sloFaceplate.js?v=c9787f8016';
import { renderFndrFaceplate } from './fndrFaceplate.js?v=c9787f8016';
import { renderMorgFaceplate } from './morgFaceplate.js?v=c9787f8016';
import { renderPrsFaceplate } from './prsFaceplate.js?v=c9787f8016';
import { renderPv5150Faceplate } from './pv5150Faceplate.js?v=c9787f8016';
import { renderEvhFaceplate } from './evhFaceplate.js?v=c9787f8016';
import { renderTrCrsFaceplate } from './trCrsFaceplate.js?v=c9787f8016';
import { renderTrSxsFaceplate } from './trSxsFaceplate.js?v=c9787f8016';
import { renderTrTs1Faceplate } from './trTs1Faceplate.js?v=c9787f8016';
import { renderTrTclFaceplate } from './trTclFaceplate.js?v=c9787f8016';
import { renderMesaFaceplate } from './mesaFaceplate.js?v=c9787f8016';
import { renderOrngFaceplate } from './orngFaceplate.js?v=c9787f8016';
import { renderJtm100Faceplate } from './jtm100Faceplate.js?v=c9787f8016';
import { renderPlexiPurpleFaceplate } from './plexiPurpleFaceplate.js?v=c9787f8016';
import { renderJcm800Faceplate } from './jcm800Faceplate.js?v=c9787f8016';
import { placeAmpCable, refreshAmpCable } from './ampCableRenderer.js?v=c9787f8016';
import { SKIN_CAPTURE_BANKS, findMatrixCaptureByPath, getCaptureDropdownGroups } from '../ampCaptureCatalog.js?v=c9787f8016';

export function buildAmpView(root, ctx) {
  let activeRenderedSkin = '';
  let last5150ModelId = 'peavey-5150';
  let lastTwoRockModelId = 'tworock-classic-reverb';
  let lastMarshallModelId = 'marshall-jcm800';
  let vh4Handle = null;
  let mtchHandle = null;
  let sloHandle = null;
  let fndrHandle = null;
  let morgHandle = null;
  let prsHandle = null;
  let pv5150Handle = null;
  let evhHandle = null;
  let trCrsHandle = null;
  let trSxsHandle = null;
  let trTs1Handle = null;
  let trTclHandle = null;
  let mesaHandle = null;
  let orngHandle = null;
  let jtm100Handle = null;
  let plexiHandle = null;
  let jcm800Handle = null;

  root.innerHTML = `
    <div class="amp-stage-canvas" id="amp-stage-canvas">
      <img id="amp-hero-img" class="amp-hero-img" src="assets/amps/morgan_ac20.webp?v=c9787f8016" alt="Studio Amplifier Head" />

      <!-- Calm Borderless Top HUD (Direct NAM Capture Dropdown, Optional Variant Switchers, OS & Output Calibration) -->
      <div class="amp-stage-hud">
        <div class="amp-hud-pill amp-capture-dropdown-pill">
          <div class="hud-nam-select-wrap">
            <select id="sel-amp-nam-capture" class="hud-nam-select" aria-label="Select NAM Capture Model"></select>
          </div>
          <span id="amp-capture-meta" class="hud-capture-sub">NAM A2 · FULL</span>
        </div>

        <div class="amp-hud-pill amp-hud-variant-pill" id="marshall-variant-pill" hidden role="group" aria-label="Marshall Amplifier Model Selector">
          <span class="hud-variant-title">MARSHALL</span>
          <button id="btn-mrsh-jtm" class="hud-slot-btn hud-variant-btn" data-model-id="marshall-jtm100" type="button">JTM 45/100</button>
          <button id="btn-mrsh-plexi" class="hud-slot-btn hud-variant-btn" data-model-id="marshall-plexi-purple" type="button">PURPLE PLEXI</button>
          <button id="btn-mrsh-jcm" class="hud-slot-btn hud-variant-btn active" data-model-id="marshall-jcm800" type="button">JCM 800</button>
          <span id="mrsh-jtm-controls" hidden style="display:none;align-items:center;gap:4px;">
            <button id="btn-jtm-hud-ch1" class="hud-slot-btn hud-variant-btn active" type="button">CH I</button>
            <button id="btn-jtm-hud-jump" class="hud-slot-btn hud-variant-btn" type="button">JUMPERED</button>
            <select id="sel-jtm-hud-boost" class="hud-variant-select" aria-label="JTM 45/100 Front Boost">
              <option value="0">BOOST: OFF</option>
              <option value="1">SCHAFFER</option>
              <option value="2">TIMMY</option>
              <option value="3">TMY+KLN</option>
              <option value="4">FUZZ FACE</option>
            </select>
          </span>
          <span id="mrsh-plexi-controls" hidden style="display:none;align-items:center;gap:3px;">
            <button id="btn-px-hud-68" class="hud-slot-btn hud-variant-btn active" type="button" title="1968 Super Lead Plexi Circuit">'68</button>
            <button id="btn-px-hud-74" class="hud-slot-btn hud-variant-btn" type="button" title="1974 JMP 50 Lead Circuit">'74</button>
            <button id="btn-px-hud-brt" class="hud-slot-btn hud-variant-btn" type="button" title="Channel I High Treble (Bright)">BRT</button>
            <button id="btn-px-hud-nrm" class="hud-slot-btn hud-variant-btn" type="button" title="Channel II Normal">NRM</button>
            <button id="btn-px-hud-jmp" class="hud-slot-btn hud-variant-btn active" type="button" title="Jumpered Channels I + II">JUMP</button>
          </span>
          <span id="mrsh-jcm-controls" hidden style="display:none;align-items:center;gap:4px;">
            <button id="btn-jcm-hud-hi" class="hud-slot-btn hud-variant-btn active" type="button">HIGH</button>
            <button id="btn-jcm-hud-lo" class="hud-slot-btn hud-variant-btn" type="button">LOW</button>
            <select id="sel-jcm-hud-boost" class="hud-variant-select" aria-label="JCM 800 Front Boost">
              <option value="0">BOOST: OFF</option>
              <option value="1">+8dB BOOST</option>
              <option value="2">TIMMY</option>
            </select>
          </span>
        </div>

        <div class="amp-hud-pill amp-hud-variant-pill" id="tworock-variant-pill" hidden role="group" aria-label="Two-Rock Amplifier Model Selector">
          <span class="hud-variant-title">TWO-ROCK</span>
          <button id="btn-tr-crs" class="hud-slot-btn hud-variant-btn active" data-model-id="tworock-classic-reverb" type="button">CLASSIC REV</button>
          <button id="btn-tr-sss" class="hud-slot-btn hud-variant-btn" data-model-id="tworock-sss" type="button">STERLING</button>
          <button id="btn-tr-ts1" class="hud-slot-btn hud-variant-btn" data-model-id="tworock-ts1" type="button">TS1</button>
          <button id="btn-tr-tcl" class="hud-slot-btn hud-variant-btn" data-model-id="tworock-trad-clean" type="button">TRAD CLEAN</button>
          <select id="sel-tr-crs-boost" class="hud-variant-select" aria-label="Classic Reverb Front Boost" hidden>
            <option value="0">BOOST: OFF</option>
            <option value="1">BSB</option>
            <option value="2">KLON</option>
            <option value="3">OD808</option>
          </select>
          <select id="sel-tr-sxs-boost" class="hud-variant-select" aria-label="Silver Sterling Front Boost" hidden>
            <option value="0">BOOST: OFF</option>
            <option value="1">TIMMY</option>
            <option value="2">TS9</option>
            <option value="3">TMY+KLN</option>
            <option value="4">KOT+KLN</option>
            <option value="5">FUZZ GE</option>
          </select>
          <span id="tr-ts1-ch-group" hidden style="display:none;align-items:center;gap:4px;">
            <button id="btn-tr-ts1-cl" class="hud-slot-btn hud-variant-btn" type="button">CLEAN</button>
            <button id="btn-tr-ts1-od" class="hud-slot-btn hud-variant-btn active" type="button">LEAD</button>
          </span>
          <select id="sel-tr-tcl-boost" class="hud-variant-select" aria-label="Traditional Clean Front Boost" hidden>
            <option value="0">BOOST: OFF</option>
            <option value="1">BSB</option>
            <option value="2">KLON</option>
            <option value="3">OD808</option>
          </select>
        </div>

        <div class="amp-hud-pill amp-hud-variant-pill" id="orange-variant-pill" hidden role="group" aria-label="Orange Rockerverb 100 MKIII Controls">
          <span class="hud-variant-title">RV100 MKIII</span>
          <button id="btn-orng-hud-clean" class="hud-slot-btn hud-variant-btn" type="button">CLEAN</button>
          <button id="btn-orng-hud-dirty" class="hud-slot-btn hud-variant-btn active" type="button">DIRTY</button>
          <button id="btn-orng-hud-half" class="hud-slot-btn hud-variant-btn" type="button" title="Toggle Full 100W / Half 50W Power">100W</button>
          <select id="sel-orng-hud-boost" class="hud-variant-select" aria-label="Rockerverb Front Boost">
            <option value="0">BOOST: OFF</option>
            <option value="1">BSB</option>
            <option value="2">OD808</option>
          </select>
        </div>

        <div class="amp-hud-pill amp-hud-variant-pill" id="mesa-variant-pill" hidden role="group" aria-label="Mesa Dual Rectifier Controls">
          <span class="hud-variant-title">DUAL RECTO</span>
          <button id="btn-mesa-hud-ch1" class="hud-slot-btn hud-variant-btn" type="button">CH 1</button>
          <button id="btn-mesa-hud-ch2" class="hud-slot-btn hud-variant-btn" type="button">CH 2</button>
          <button id="btn-mesa-hud-ch3" class="hud-slot-btn hud-variant-btn active" type="button">CH 3</button>
          <button id="btn-mesa-hud-tubes" class="hud-slot-btn hud-variant-btn" type="button" title="Toggle 6L6 / EL34 Power Tubes">6L6</button>
          <button id="btn-mesa-hud-solo" class="hud-slot-btn hud-variant-btn" type="button" title="Toggle Solo Master Level Boost">SOLO</button>
          <select id="sel-mesa-hud-boost" class="hud-variant-select" aria-label="Dual Rectifier Front Boost">
            <option value="0">BOOST: OFF</option>
            <option value="1">O808</option>
            <option value="2">TS9</option>
            <option value="3">TIMMY</option>
            <option value="4">RUBM FUZZ</option>
          </select>
        </div>

        <div class="amp-hud-pill amp-hud-variant-pill" id="morgan-variant-pill" hidden role="group" aria-label="Morgan AC20 Controls">
          <span class="hud-variant-title">AC20</span>
          <button id="btn-morg-hud-12ax7" class="hud-slot-btn hud-variant-btn active" type="button">12AX7</button>
          <button id="btn-morg-hud-ef86" class="hud-slot-btn hud-variant-btn" type="button">EF86</button>
          <button id="btn-morg-hud-brt" class="hud-slot-btn hud-variant-btn" type="button" title="Toggle Bright / Normal">BRT</button>
        </div>

        <div class="amp-hud-pill amp-hud-variant-pill" id="prs-variant-pill" hidden role="group" aria-label="PRS MT 15 Controls">
          <span class="hud-variant-title">MT 15</span>
          <button id="btn-prs-hud-clean" class="hud-slot-btn hud-variant-btn" type="button">CLEAN</button>
          <button id="btn-prs-hud-lead" class="hud-slot-btn hud-variant-btn active" type="button">LEAD</button>
          <button id="btn-prs-hud-boost" class="hud-slot-btn hud-variant-btn" type="button" title="Clean Pull-Boost">BOOST</button>
          <button id="btn-prs-hud-od" class="hud-slot-btn hud-variant-btn" type="button" title="Lead Pull-Overdrive">OD</button>
          <button id="btn-prs-hud-power" class="hud-slot-btn hud-variant-btn" type="button" title="Toggle 15W Full / 7W Half Power">15W</button>
        </div>

        <div class="amp-hud-pill amp-hud-variant-pill" id="v5150-variant-pill" hidden role="group" aria-label="5150 Family Model Selector">
          <span class="hud-variant-title">5150 MODEL</span>
          <button id="btn-5150-peavey" class="hud-slot-btn hud-variant-btn active" data-model-id="peavey-5150" data-skin="peavey_5150" type="button">PV 5150</button>
          <button id="btn-5150-evh" class="hud-slot-btn hud-variant-btn" data-model-id="evh-5150iii-stealth" data-skin="evh_5150iii_stealth" type="button">5150 III</button>
          <span id="v5150-pv-controls" style="display:inline-flex;align-items:center;gap:4px;">
            <button id="btn-pv-hud-rh" class="hud-slot-btn hud-variant-btn" type="button">RH</button>
            <button id="btn-pv-hud-ld" class="hud-slot-btn hud-variant-btn active" type="button">LD</button>
            <button id="btn-pv-hud-brt" class="hud-slot-btn hud-variant-btn" type="button">BRT</button>
            <button id="btn-pv-hud-crunch" class="hud-slot-btn hud-variant-btn" type="button">CRNCH</button>
            <select id="sel-pv-hud-boost" class="hud-variant-select" aria-label="5150 Front Boost">
              <option value="0">BOOST: OFF</option>
              <option value="1">O808</option>
              <option value="2">TS9</option>
            </select>
          </span>
          <span id="v5150-evh-controls" hidden style="display:none;align-items:center;gap:4px;">
            <button id="btn-evh-hud-ch1" class="hud-slot-btn hud-variant-btn" type="button">CH I</button>
            <button id="btn-evh-hud-ch2" class="hud-slot-btn hud-variant-btn" type="button">CH II</button>
            <button id="btn-evh-hud-ch3" class="hud-slot-btn hud-variant-btn active" type="button">CH III</button>
            <label class="hud-inline-range" title="Rear-Panel Power Amp Resonance">RES
              <input id="rng-evh-res" type="range" min="0" max="10" step="0.1" value="6.0" />
              <span id="val-evh-res">6.0</span>
            </label>
          </span>
        </div>

        <div class="amp-hud-pill amp-hud-variant-pill" id="matchless-variant-pill" hidden role="group" aria-label="Matchless HC-30 Controls">
          <span class="hud-variant-title">HC-30</span>
          <button id="btn-mtch-hud-ch1" class="hud-slot-btn hud-variant-btn active" type="button">CH I · 12AX7</button>
          <button id="btn-mtch-hud-ch2" class="hud-slot-btn hud-variant-btn" type="button">CH II · EF86</button>
          <button id="btn-mtch-hud-pad" class="hud-slot-btn hud-variant-btn" type="button" title="Toggle High (0 dB) / Low (-6 dB) Input Jack">HI</button>
          <select id="sel-mtch-hud-boost" class="hud-variant-select" aria-label="Matchless Pedal Boost">
            <option value="0">BOOST: OFF</option>
            <option value="1">TIMMY (AMBER)</option>
            <option value="2">TMY+KLN (RED)</option>
            <option value="3">ZENDRIVE (BLUE)</option>
            <option value="4">FUZZ GE (GREEN)</option>
          </select>
        </div>

        <div class="amp-hud-pill amp-hud-variant-pill" id="soldano-variant-pill" hidden role="group" aria-label="Soldano SLO-100 Controls">
          <span class="hud-variant-title">SLO-100</span>
          <button id="btn-slo-hud-norm" class="hud-slot-btn hud-variant-btn" type="button">NORMAL</button>
          <button id="btn-slo-hud-od" class="hud-slot-btn hud-variant-btn active" type="button">OVERDRIVE</button>
          <button id="btn-slo-hud-crunch" class="hud-slot-btn hud-variant-btn" type="button" title="Toggle Normal Channel Crunch / Clean">CRUNCH</button>
          <button id="btn-slo-hud-bright" class="hud-slot-btn hud-variant-btn" type="button" title="Toggle Bright Switch">BRIGHT</button>
          <button id="btn-slo-hud-boost" class="hud-slot-btn hud-variant-btn" type="button" title="Toggle Maxon OD808 Boost (Overdrive)">OD808</button>
        </div>

        <div class="amp-hud-pill amp-hud-variant-pill" id="supersonic-variant-pill" hidden role="group" aria-label="Fender Super-Sonic 60 Controls">
          <span class="hud-variant-title">SUPER-SONIC</span>
          <button id="btn-fndr-hud-vintage" class="hud-slot-btn hud-variant-btn active" type="button">VINTAGE</button>
          <button id="btn-fndr-hud-burn" class="hud-slot-btn hud-variant-btn" type="button">BURN</button>
          <button id="btn-fndr-hud-voicing" class="hud-slot-btn hud-variant-btn" type="button" title="Toggle Vintage Voicing (Vibrolux / Bassman)">VIBROLUX</button>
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
          <span class="hud-pill-sep" aria-hidden="true"></span>
          <button id="btn-save-amp-default" class="hud-default-btn" type="button" title="Save current controls as permanent default for this amp">
            <span class="hud-default-dot" aria-hidden="true"></span>
            <span id="lbl-save-amp-default">SET DEFAULT</span>
          </button>
          <button id="btn-reset-amp-default" class="hud-reset-btn hidden" type="button" title="Reset this amp's default back to factory settings">&#8634;</button>
        </div>
      </div>

      <!-- Mounted Panel Hex 1/4-Inch Jack Sockets -->
      <div id="amp-jacks-layer" aria-hidden="true"></div>

      <!-- Calibrated Recessed Faceplate Control Overlay -->
      <div class="amp-faceplate-overlay" id="amp-faceplate-overlay"></div>

      <!-- Plugged-In 1/4" Guitar Input Cable (Rendered as HiDPI slim snaking cable canvas) -->
      <div class="amp-cable-overlay" id="amp-cable-overlay" aria-hidden="true"></div>

      <!-- Bottom 11-Column Symmetrical Architectural Selector Bar (Orange OR 100/30 & 5150/III consolidated) -->
      <div class="amp-archetype-bar" id="amp-archetype-bar" role="group" aria-label="Amplifier Archetype Selector">
        ${ARCHETYPE_ORDER.map((a) => {
          const mk = a.inactiveMake ?? a.make;
          const cd = a.inactiveBadge || a.badge;
          return `
          <button class="arch-badge-btn" data-skin="${a.id}" data-model-id="${a.modelId}" ${a.skins ? `data-skins="${a.skins.join(',')}"` : ''} type="button" title="${mk ? `${mk} ${cd}` : cd}">
            ${mk ? `<span class="arch-badge-make">${mk}</span>` : ''}
            <span class="arch-badge-code">${cd}</span>
          </button>
        `;
        }).join('')}
      </div>
    </div>
  `;

  const k = ctx.knobs;
  const stageCanvas = root.querySelector('#amp-stage-canvas');
  const heroImg = root.querySelector('#amp-hero-img');
  const jacksLayer = root.querySelector('#amp-jacks-layer');
  const plateOverlay = root.querySelector('#amp-faceplate-overlay');
  const cableEl = root.querySelector('#amp-cable-overlay');
  const marshallVariantPill = root.querySelector('#marshall-variant-pill');
  const btnMrshJtm = root.querySelector('#btn-mrsh-jtm');
  const btnMrshPlexi = root.querySelector('#btn-mrsh-plexi');
  const btnMrshJcm = root.querySelector('#btn-mrsh-jcm');
  const mrshJtmControls = root.querySelector('#mrsh-jtm-controls');
  const btnJtmCh1 = root.querySelector('#btn-jtm-hud-ch1');
  const btnJtmJump = root.querySelector('#btn-jtm-hud-jump');
  const selJtmBoost = root.querySelector('#sel-jtm-hud-boost');
  const mrshPlexiControls = root.querySelector('#mrsh-plexi-controls');
  const btnPx68 = root.querySelector('#btn-px-hud-68');
  const btnPx74 = root.querySelector('#btn-px-hud-74');
  const btnPxBrt = root.querySelector('#btn-px-hud-brt');
  const btnPxNrm = root.querySelector('#btn-px-hud-nrm');
  const btnPxJmp = root.querySelector('#btn-px-hud-jmp');
  const mrshJcmControls = root.querySelector('#mrsh-jcm-controls');
  const btnJcmHi = root.querySelector('#btn-jcm-hud-hi');
  const btnJcmLo = root.querySelector('#btn-jcm-hud-lo');
  const selJcmBoost = root.querySelector('#sel-jcm-hud-boost');
  const twoRockVariantPill = root.querySelector('#tworock-variant-pill');
  const btnTrCrs = root.querySelector('#btn-tr-crs');
  const btnTrSss = root.querySelector('#btn-tr-sss');
  const btnTrTs1 = root.querySelector('#btn-tr-ts1');
  const btnTrTcl = root.querySelector('#btn-tr-tcl');
  const selTrCrsBoost = root.querySelector('#sel-tr-crs-boost');
  const selTrSxsBoost = root.querySelector('#sel-tr-sxs-boost');
  const trTs1ChGroup = root.querySelector('#tr-ts1-ch-group');
  const btnTrTs1Cl = root.querySelector('#btn-tr-ts1-cl');
  const btnTrTs1Od = root.querySelector('#btn-tr-ts1-od');
  const selTrTclBoost = root.querySelector('#sel-tr-tcl-boost');
  const orangeVariantPill = root.querySelector('#orange-variant-pill');
  const btnOrngClean = root.querySelector('#btn-orng-hud-clean');
  const btnOrngDirty = root.querySelector('#btn-orng-hud-dirty');
  const btnOrngHalf = root.querySelector('#btn-orng-hud-half');
  const selOrngBoost = root.querySelector('#sel-orng-hud-boost');
  const mesaVariantPill = root.querySelector('#mesa-variant-pill');
  const btnMesaCh1 = root.querySelector('#btn-mesa-hud-ch1');
  const btnMesaCh2 = root.querySelector('#btn-mesa-hud-ch2');
  const btnMesaCh3 = root.querySelector('#btn-mesa-hud-ch3');
  const btnMesaTubes = root.querySelector('#btn-mesa-hud-tubes');
  const btnMesaSolo = root.querySelector('#btn-mesa-hud-solo');
  const selMesaBoost = root.querySelector('#sel-mesa-hud-boost');
  const morganVariantPill = root.querySelector('#morgan-variant-pill');
  const btnMorg12ax7 = root.querySelector('#btn-morg-hud-12ax7');
  const btnMorgEf86 = root.querySelector('#btn-morg-hud-ef86');
  const btnMorgBrt = root.querySelector('#btn-morg-hud-brt');
  const prsVariantPill = root.querySelector('#prs-variant-pill');
  const btnPrsClean = root.querySelector('#btn-prs-hud-clean');
  const btnPrsLead = root.querySelector('#btn-prs-hud-lead');
  const btnPrsBoost = root.querySelector('#btn-prs-hud-boost');
  const btnPrsOd = root.querySelector('#btn-prs-hud-od');
  const btnPrsPower = root.querySelector('#btn-prs-hud-power');
  const v5150VariantPill = root.querySelector('#v5150-variant-pill');
  const btn5150Peavey = root.querySelector('#btn-5150-peavey');
  const btn5150Evh = root.querySelector('#btn-5150-evh');
  const pvHudControls = root.querySelector('#v5150-pv-controls');
  const evhHudControls = root.querySelector('#v5150-evh-controls');
  const btnPvRh = root.querySelector('#btn-pv-hud-rh');
  const btnPvLd = root.querySelector('#btn-pv-hud-ld');
  const btnPvBrt = root.querySelector('#btn-pv-hud-brt');
  const btnPvCrunch = root.querySelector('#btn-pv-hud-crunch');
  const selPvBoost = root.querySelector('#sel-pv-hud-boost');
  const btnEvhCh1 = root.querySelector('#btn-evh-hud-ch1');
  const btnEvhCh2 = root.querySelector('#btn-evh-hud-ch2');
  const btnEvhCh3 = root.querySelector('#btn-evh-hud-ch3');
  const rngEvhRes = root.querySelector('#rng-evh-res');
  const valEvhRes = root.querySelector('#val-evh-res');
  const matchlessVariantPill = root.querySelector('#matchless-variant-pill');
  const btnMtchCh1 = root.querySelector('#btn-mtch-hud-ch1');
  const btnMtchCh2 = root.querySelector('#btn-mtch-hud-ch2');
  const btnMtchPad = root.querySelector('#btn-mtch-hud-pad');
  const selMtchBoost = root.querySelector('#sel-mtch-hud-boost');
  const soldanoVariantPill = root.querySelector('#soldano-variant-pill');
  const btnSloNorm = root.querySelector('#btn-slo-hud-norm');
  const btnSloOd = root.querySelector('#btn-slo-hud-od');
  const btnSloCrunch = root.querySelector('#btn-slo-hud-crunch');
  const btnSloBright = root.querySelector('#btn-slo-hud-bright');
  const btnSloBoost = root.querySelector('#btn-slo-hud-boost');
  const supersonicVariantPill = root.querySelector('#supersonic-variant-pill');
  const btnFndrVintage = root.querySelector('#btn-fndr-hud-vintage');
  const btnFndrBurn = root.querySelector('#btn-fndr-hud-burn');
  const btnFndrVoicing = root.querySelector('#btn-fndr-hud-voicing');
  const selOs = root.querySelector('#sel-amp-oversampling');
  const selOut = root.querySelector('#sel-amp-outmode');
  const btnSaveAmpDefault = root.querySelector('#btn-save-amp-default');
  const lblSaveAmpDefault = root.querySelector('#lbl-save-amp-default');
  const btnResetAmpDefault = root.querySelector('#btn-reset-amp-default');
  const selCapture = root.querySelector('#sel-amp-nam-capture');
  const captureMetaEl = root.querySelector('#amp-capture-meta');

  let ampDefaultFlashTimer = 0;

  let lastDropdownSignature = '';
  let lastSelectedCaptureValue = '';
  let captureOptionByValue = new Map();

  // Keep all faceplate hardware, typography, jacks, and selector tiles strictly locked to 16:9 stage pixel width
  const updateStageScale = () => {
    const rect = stageCanvas.getBoundingClientRect();
    if (rect.width > 40) {
      const sc = Math.max(0.55, Math.min(3.5, rect.width / 1120));
      stageCanvas.style.setProperty('--amp-scale', sc.toFixed(4));
      refreshAmpCable(cableEl);
    }
  };
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(updateStageScale).observe(stageCanvas);
  }
  requestAnimationFrame(updateStageScale);

  selOs.innerHTML = '<option value="0">1x</option><option value="1">2x</option><option value="2">4x</option>';
  selOut.innerHTML = '<option value="0">Norm (-18)</option><option value="1">Cal (dBu)</option><option value="2">Raw</option>';

  const syncSelectsFromState = () => {
    selOs.value = String(Math.round(ctx.state.params.ampAOversampling || 0));
    selOut.value = String(Math.round(ctx.state.params.ampAOutputMode || 0));
  };

  const syncDefaultsUi = () => {
    const saved = Array.isArray(ctx.state.userDefaults?.ampDefaults)
      ? ctx.state.userDefaults.ampDefaults
      : [];
    const hasDef = saved.includes(activeRenderedSkin);
    btnSaveAmpDefault?.classList.toggle('has-default', hasDef);
    btnResetAmpDefault?.classList.toggle('hidden', !hasDef);
    if (lblSaveAmpDefault && !ampDefaultFlashTimer) {
      lblSaveAmpDefault.textContent = 'SET DEFAULT';
    }
  };

  btnSaveAmpDefault?.addEventListener('click', async () => {
    const res = await ctx.saveAmpDefault?.();
    if (res && res.ok) {
      if (ampDefaultFlashTimer) clearTimeout(ampDefaultFlashTimer);
      btnSaveAmpDefault.classList.add('is-flashing');
      if (lblSaveAmpDefault) lblSaveAmpDefault.textContent = 'SAVED ✓';
      ampDefaultFlashTimer = setTimeout(() => {
        ampDefaultFlashTimer = 0;
        btnSaveAmpDefault.classList.remove('is-flashing');
        syncDefaultsUi();
      }, 1200);
    }
  });

  btnResetAmpDefault?.addEventListener('click', async () => {
    const res = await ctx.resetAmpDefault?.();
    if (res && res.ok) {
      k.applyAll(ctx.state.params);
      syncAllActiveIndicatorsAndHud(activeRenderedSkin);
      syncSelectsFromState();
      syncDefaultsUi();
    }
  });

  selOs.addEventListener('change', () => {
    ctx.setParam('ampAOversampling', Number(selOs.value));
  });
  selOut.addEventListener('change', () => {
    ctx.setParam('ampAOutputMode', Number(selOut.value));
  });

  k.registerCustom('ampAOversampling', () => syncSelectsFromState());
  k.registerCustom('ampAOutputMode', () => syncSelectsFromState());

  function syncMatchlessHud() {
    const p = ctx.state.params;
    const pedalMode = Math.max(0, Math.min(4, Math.round(p.mtchPedalMode ?? 0)));
    const ch = Math.max(0, Math.min(1, Math.round(p.mtchChannel ?? 0)));
    const activeCh = pedalMode > 0 ? 0 : ch;
    const isLow = (p.mtchInputLow ?? 0) >= 0.5;
    btnMtchCh1.classList.toggle('active', activeCh === 0);
    btnMtchCh2.classList.toggle('active', activeCh === 1);
    btnMtchPad.classList.toggle('active', isLow);
    btnMtchPad.textContent = isLow ? 'LO (-6)' : 'HI (0)';
    selMtchBoost.value = String(pedalMode);
  }

  function syncSoldanoHud() {
    const p = ctx.state.params;
    const ch = Math.max(0, Math.min(1, Math.round(p.sloChannel ?? 1)));
    const isCrunch = (p.sloCrunch ?? 1) >= 0.5;
    const isBright = (p.sloBright ?? 1) >= 0.5;
    const isBoost = ch === 1 && (p.sloBoost ?? 0) >= 0.5;
    btnSloNorm.classList.toggle('active', ch === 0);
    btnSloOd.classList.toggle('active', ch === 1);
    btnSloCrunch.classList.toggle('active', isCrunch);
    btnSloCrunch.textContent = isCrunch ? 'CRUNCH' : 'CLEAN';
    btnSloBright.classList.toggle('active', isBright);
    btnSloBright.textContent = isBright ? 'BRIGHT' : 'BRT OFF';
    btnSloBoost.classList.toggle('active', isBoost);
    btnSloBoost.textContent = isBoost ? 'OD808 ON' : 'OD808';
  }

  function syncSupersonicHud() {
    const p = ctx.state.params;
    const ch = Math.max(0, Math.min(1, Math.round(p.fndrChannel ?? 0)));
    const isBm = (p.fndrBassman ?? 0) >= 0.5;
    btnFndrVintage.classList.toggle('active', ch === 0);
    btnFndrBurn.classList.toggle('active', ch === 1);
    btnFndrVoicing.classList.toggle('active', isBm);
    btnFndrVoicing.textContent = isBm ? 'BASSMAN' : 'VIBROLUX';
  }

  function syncMorganHud() {
    const p = ctx.state.params;
    const tube = Math.round(p.morgTube ?? 0) === 1 ? 1 : 0;
    const isBrt = (p.morgBright ?? 0) >= 0.5;
    btnMorg12ax7.classList.toggle('active', tube === 0);
    btnMorgEf86.classList.toggle('active', tube === 1);
    btnMorgBrt.classList.toggle('active', isBrt);
    btnMorgBrt.textContent = isBrt ? 'BRT ON' : 'BRT';
  }

  function syncPrsHud() {
    const p = ctx.state.params;
    const ch = Math.max(0, Math.min(1, Math.round(p.prsChannel ?? 1)));
    const isCleanBst = (p.prsCleanBoost ?? 0) >= 0.5;
    const isLeadOd = (p.prsLeadOverdrive ?? 0) >= 0.5;
    const isHalf = (p.prsHalfPower ?? 0) >= 0.5;
    btnPrsClean.classList.toggle('active', ch === 0);
    btnPrsLead.classList.toggle('active', ch === 1);
    btnPrsBoost.classList.toggle('active', isCleanBst);
    btnPrsOd.classList.toggle('active', isLeadOd);
    btnPrsPower.classList.toggle('active', isHalf);
    btnPrsPower.textContent = isHalf ? '7W' : '15W';
  }

  function sync5150Hud(skin) {
    const isEvh = skin === 'evh_5150iii_stealth';
    btn5150Peavey.classList.toggle('active', !isEvh);
    btn5150Evh.classList.toggle('active', isEvh);
    pvHudControls.hidden = isEvh;
    pvHudControls.style.display = isEvh ? 'none' : 'inline-flex';
    evhHudControls.hidden = !isEvh;
    evhHudControls.style.display = isEvh ? 'inline-flex' : 'none';

    const p = ctx.state.params;
    if (!isEvh) {
      const ch = Math.max(0, Math.min(1, Math.round(p.pvChannel ?? 1)));
      const boost = Math.max(0, Math.min(2, Math.round(p.pvBoost ?? 0)));
      const isBrt = (p.pvBright ?? 0) >= 0.5;
      const isCrnch = (p.pvCrunch ?? 0) >= 0.5;
      btnPvRh.classList.toggle('active', ch === 0);
      btnPvLd.classList.toggle('active', ch === 1);
      btnPvBrt.classList.toggle('active', isBrt);
      btnPvCrunch.classList.toggle('active', isCrnch);
      selPvBoost.value = String(boost);
    } else {
      const ch = Math.max(0, Math.min(2, Math.round(p.evhChannel ?? 2)));
      btnEvhCh1.classList.toggle('active', ch === 0);
      btnEvhCh2.classList.toggle('active', ch === 1);
      btnEvhCh3.classList.toggle('active', ch === 2);
      const resVal = Number(p.evhResonance ?? 6.0);
      rngEvhRes.value = resVal.toFixed(1);
      valEvhRes.textContent = resVal.toFixed(1);
    }
  }

  function syncTwoRockHud(skin) {
    const p = ctx.state.params;
    const isCrs = skin === 'tworock_classic';
    const isSxs = skin === 'tworock_sss';
    const isTs1 = skin === 'tworock_ts1';
    const isTcl = skin === 'tworock_trad_clean';
    btnTrCrs.classList.toggle('active', isCrs);
    btnTrSss.classList.toggle('active', isSxs);
    btnTrTs1.classList.toggle('active', isTs1);
    btnTrTcl.classList.toggle('active', isTcl);

    selTrCrsBoost.hidden = !isCrs;
    selTrSxsBoost.hidden = !isSxs;
    trTs1ChGroup.hidden = !isTs1;
    trTs1ChGroup.style.display = isTs1 ? 'inline-flex' : 'none';
    selTrTclBoost.hidden = !isTcl;

    if (isCrs) selTrCrsBoost.value = String(Math.max(0, Math.min(3, Math.round(p.trCrsBoost ?? 0))));
    if (isSxs) selTrSxsBoost.value = String(Math.max(0, Math.min(5, Math.round(p.trSxsBoost ?? 0))));
    if (isTs1) {
      const ch = Math.round(p.trTs1Channel ?? 1) === 1 ? 1 : 0;
      btnTrTs1Cl.classList.toggle('active', ch === 0);
      btnTrTs1Od.classList.toggle('active', ch === 1);
    }
    if (isTcl) selTrTclBoost.value = String(Math.max(0, Math.min(3, Math.round(p.trTclBoost ?? 0))));
  }

  function syncOrngHud() {
    const p = ctx.state.params;
    const ch = Math.round(p.orngChannel ?? 1) === 1 ? 1 : 0;
    const isHalf = (p.orngHalfPower ?? 0) >= 0.5;
    const boost = Math.max(0, Math.min(2, Math.round(p.orngBoost ?? 0)));
    btnOrngClean.classList.toggle('active', ch === 0);
    btnOrngDirty.classList.toggle('active', ch === 1);
    btnOrngHalf.classList.toggle('active', isHalf);
    btnOrngHalf.textContent = isHalf ? '50W' : '100W';
    selOrngBoost.value = String(boost);
  }

  function syncMesaHud() {
    const p = ctx.state.params;
    const ch = Math.max(0, Math.min(2, Math.round(p.mesaChannel ?? 2)));
    const isEl34 = (p.mesaEl34 ?? 0) >= 0.5;
    const isSolo = (p.mesaSoloActive ?? 0) >= 0.5;
    const boost = Math.max(0, Math.min(4, Math.round(p.mesaBoost ?? 0)));
    btnMesaCh1.classList.toggle('active', ch === 0);
    btnMesaCh2.classList.toggle('active', ch === 1);
    btnMesaCh3.classList.toggle('active', ch === 2);
    btnMesaTubes.classList.toggle('active', isEl34);
    btnMesaTubes.textContent = isEl34 ? 'EL34' : '6L6';
    btnMesaSolo.classList.toggle('active', isSolo);
    selMesaBoost.value = String(boost);
  }

  function syncMarshallHud(skin) {
    const p = ctx.state.params;
    const isJtm = skin === 'marshall_jtm100';
    const isPx = skin === 'marshall_plexi_purple';
    const isJcm = skin === 'marshall_jcm800';
    btnMrshJtm.classList.toggle('active', isJtm);
    btnMrshPlexi.classList.toggle('active', isPx);
    btnMrshJcm.classList.toggle('active', isJcm);

    mrshJtmControls.hidden = !isJtm;
    mrshJtmControls.style.display = isJtm ? 'inline-flex' : 'none';
    mrshPlexiControls.hidden = !isPx;
    mrshPlexiControls.style.display = isPx ? 'inline-flex' : 'none';
    mrshJcmControls.hidden = !isJcm;
    mrshJcmControls.style.display = isJcm ? 'inline-flex' : 'none';

    if (isJtm) {
      const ch = Math.round(p.jtmChannel ?? 0) === 1 ? 1 : 0;
      btnJtmCh1.classList.toggle('active', ch === 0);
      btnJtmJump.classList.toggle('active', ch === 1);
      selJtmBoost.value = String(Math.max(0, Math.min(4, Math.round(p.jtmBoost ?? 0))));
    } else if (isPx) {
      const era = Math.round(p.plexiEra ?? 0) === 1 ? 1 : 0;
      const ch = Math.max(0, Math.min(2, Math.round(p.plexiChannel ?? 2)));
      btnPx68.classList.toggle('active', era === 0);
      btnPx74.classList.toggle('active', era === 1);
      btnPxBrt.classList.toggle('active', ch === 0);
      btnPxNrm.classList.toggle('active', ch === 1);
      btnPxJmp.classList.toggle('active', ch === 2);
    } else if (isJcm) {
      const hi = Math.round(p.jcmInput ?? 1) !== 0;
      btnJcmHi.classList.toggle('active', hi);
      btnJcmLo.classList.toggle('active', !hi);
      selJcmBoost.value = String(Math.max(0, Math.min(2, Math.round(p.jcmBoost ?? 0))));
    }
  }

  function clearCustomHandles() {
    vh4Handle = null;
    mtchHandle = null;
    sloHandle = null;
    fndrHandle = null;
    morgHandle = null;
    prsHandle = null;
    pv5150Handle = null;
    evhHandle = null;
    trCrsHandle = null;
    trSxsHandle = null;
    trTs1Handle = null;
    trTclHandle = null;
    mesaHandle = null;
    orngHandle = null;
    jtm100Handle = null;
    plexiHandle = null;
    jcm800Handle = null;
  }

  function resolveActiveSkin(tel) {
    if (!tel) return 'morgan_ac20';
    const raw = tel.effectiveSkin || 'morgan_ac20';
    if (raw === 'orange_rockerverb' || raw === 'orange_or30') return 'orange_or100';
    if (raw === 'marshall_jmp') return 'marshall_plexi_purple';
    return raw;
  }

  function renderFaceplateControls(skinId) {
    let normalizedSkin = (skinId === 'orange_rockerverb' || skinId === 'orange_or30') ? 'orange_or100' : skinId;
    if (normalizedSkin === 'marshall_jmp') normalizedSkin = 'marshall_plexi_purple';
    const cfg = SKIN_CONFIGS[normalizedSkin] || SKIN_CONFIGS.morgan_ac20;
    activeRenderedSkin = normalizedSkin;

    heroImg.src = cfg.image;
    stageCanvas.classList.toggle('amp-zoomed-stage', [
      'fender_supersonic',
      'tworock_classic',
      'tworock_sss',
      'tworock_ts1',
      'tworock_trad_clean',
      'matchless_ac30',
      'morgan_ac20',
      'mesa_rectifier_revc',
      'orange_or100',
      'marshall_jtm100',
      'marshall_plexi_purple',
      'marshall_jcm800',
    ].includes(normalizedSkin));
    updateStageScale();

    const prefix = 'ampA';
    const isDual = (ctx.state.params.dualChainEnabled || 0) >= 0.5;
    clearCustomHandles();
    plateOverlay.classList.remove(...ALL_CUSTOM_PLATE_CLASSES);

    if (cfg.isJtm100Custom) {
      jtm100Handle = renderJtm100Faceplate({ plateOverlay, jacksLayer, cableEl, k, ctx, prefix, isDual });
      syncMarshallHud(normalizedSkin);
      return;
    }

    if (cfg.isPlexiCustom) {
      plexiHandle = renderPlexiPurpleFaceplate({ plateOverlay, jacksLayer, cableEl, k, ctx, prefix, isDual });
      syncMarshallHud(normalizedSkin);
      return;
    }

    if (cfg.isJcm800Custom) {
      jcm800Handle = renderJcm800Faceplate({ plateOverlay, jacksLayer, cableEl, k, ctx, prefix, isDual });
      syncMarshallHud(normalizedSkin);
      return;
    }

    if (cfg.isVh4Custom) {
      vh4Handle = renderVh4Faceplate({ plateOverlay, jacksLayer, cableEl, k, ctx, prefix, isDual });
      return;
    }

    if (cfg.isMtchCustom) {
      mtchHandle = renderMtchFaceplate({ plateOverlay, jacksLayer, cableEl, k, ctx, prefix, isDual });
      syncMatchlessHud();
      return;
    }

    if (cfg.isSloCustom) {
      sloHandle = renderSloFaceplate({ plateOverlay, jacksLayer, cableEl, k, ctx, prefix, isDual });
      syncSoldanoHud();
      return;
    }

    if (cfg.isFndrCustom) {
      fndrHandle = renderFndrFaceplate({ plateOverlay, jacksLayer, cableEl, k, ctx, prefix, isDual });
      syncSupersonicHud();
      return;
    }

    if (cfg.isMorgCustom) {
      morgHandle = renderMorgFaceplate({ plateOverlay, jacksLayer, cableEl, k, ctx, prefix, isDual });
      syncMorganHud();
      return;
    }

    if (cfg.isPrsCustom) {
      prsHandle = renderPrsFaceplate({ plateOverlay, jacksLayer, cableEl, k, ctx, prefix, isDual });
      syncPrsHud();
      return;
    }

    if (cfg.isPv5150Custom) {
      pv5150Handle = renderPv5150Faceplate({ plateOverlay, jacksLayer, cableEl, k, ctx, prefix, isDual });
      sync5150Hud(normalizedSkin);
      return;
    }

    if (cfg.isEvhCustom) {
      evhHandle = renderEvhFaceplate({ plateOverlay, jacksLayer, cableEl, k, ctx, prefix, isDual });
      sync5150Hud(normalizedSkin);
      return;
    }

    if (cfg.isTrCrsCustom) {
      trCrsHandle = renderTrCrsFaceplate({ plateOverlay, jacksLayer, cableEl, k, ctx, prefix, isDual });
      syncTwoRockHud(normalizedSkin);
      return;
    }

    if (cfg.isTrSxsCustom) {
      trSxsHandle = renderTrSxsFaceplate({ plateOverlay, jacksLayer, cableEl, k, ctx, prefix, isDual });
      syncTwoRockHud(normalizedSkin);
      return;
    }

    if (cfg.isTrTs1Custom) {
      trTs1Handle = renderTrTs1Faceplate({ plateOverlay, jacksLayer, cableEl, k, ctx, prefix, isDual });
      syncTwoRockHud(normalizedSkin);
      return;
    }

    if (cfg.isTrTclCustom) {
      trTclHandle = renderTrTclFaceplate({ plateOverlay, jacksLayer, cableEl, k, ctx, prefix, isDual });
      syncTwoRockHud(normalizedSkin);
      return;
    }

    if (cfg.isMesaCustom) {
      mesaHandle = renderMesaFaceplate({ plateOverlay, jacksLayer, cableEl, k, ctx, prefix, isDual });
      syncMesaHud();
      return;
    }

    if (cfg.isOrngCustom) {
      orngHandle = renderOrngFaceplate({ plateOverlay, jacksLayer, cableEl, k, ctx, prefix, isDual });
      syncOrngHud();
      return;
    }

    plateOverlay.style.display = '';
    jacksLayer.style.pointerEvents = '';
    plateOverlay.style.left = `${cfg.plate.left}%`;
    plateOverlay.style.top = `${cfg.plate.top}%`;
    plateOverlay.style.width = `${cfg.plate.width}%`;
    plateOverlay.style.height = `${cfg.plate.height}%`;
    plateOverlay.style.color = cfg.ink;
    plateOverlay.style.padding = cfg.orangeBays ? '0' : (cfg.compactPlate ? '0 0.8%' : '0 1.4%');
    plateOverlay.classList.toggle('compact-plate', Boolean(cfg.compactPlate));

    // Render mounted hex 1/4" jack socket at active input and optional secondary dual-input jack
    const jacksHtml = [
      `<div class="amp-jack-socket" style="left:${cfg.cable.leftPct}%;top:${cfg.cable.topPct}%;"><img src="assets/hw/jack_socket.webp?v=c9787f8016" alt="" draggable="false" /></div>`,
    ];
    if (cfg.cable.secondaryJackOffset) {
      const sx = (cfg.cable.leftPct + cfg.cable.secondaryJackOffset.dxPct).toFixed(2);
      const sy = (cfg.cable.topPct + cfg.cable.secondaryJackOffset.dyPct).toFixed(2);
      jacksHtml.push(
        `<div class="amp-jack-socket" style="left:${sx}%;top:${sy}%;"><img src="assets/hw/jack_socket.webp?v=c9787f8016" alt="" draggable="false" /></div>`,
      );
    }
    jacksLayer.innerHTML = jacksHtml.join('');

    // Lock unbranded Switchcraft circular cap dead-center onto active jack with full-length side-appropriate cable drape
    const cableSide = cfg.cable.side === 'left' ? 'left' : 'right';
    placeAmpCable(cableEl, {
      skin: normalizedSkin,
      leftPct: cfg.cable.leftPct,
      topPct: cfg.cable.topPct,
      side: cableSide,
    });

    const isRightCable = cfg.cable.side === 'right';
    const hasSecondJack = Boolean(cfg.cable.secondaryJackOffset);
    const cablePadPct = cfg.cablePadPct || (hasSecondJack ? '9.6%' : '6.8%');

    const swInk = cfg.switchInk || cfg.ink;
    const swShadow = cfg.switchTextShadow || cfg.textShadow;
    const jewelToneClass = cfg.jewelTone === 'blue' ? 'jewel-blue' : (cfg.jewelTone === 'red' ? 'jewel-red' : 'jewel-amber');
    const jewelHtml = cfg.jewelSrc
      ? `<img class="pilot-jewel-sprite ${jewelToneClass}" src="${cfg.jewelSrc}" alt="Power" draggable="false" />`
      : '';
    const badgeHtml = cfg.plateBadge
      ? `<div class="plate-model-box" style="color:${swInk};text-shadow:${swShadow};">${cfg.plateBadge}</div>`
      : '';

    const switchesHtml = `<div id="host-plate-a2"></div><div id="host-plate-eq"></div>`;
    const panHtml = isDual ? `<div id="host-plate-pan"></div>` : '';

    // Physically accurate topology: switches + jewel sit on the OPPOSITE side of the faceplate from the input jack
    const leftClusterContent = isRightCable
      ? `${switchesHtml}${badgeHtml}${jewelHtml}`
      : `${panHtml}`;
    const rightClusterContent = isRightCable
      ? `${panHtml}`
      : `${jewelHtml}${badgeHtml}${switchesHtml}`;

    if (cfg.orangeBays) {
      const b = cfg.orangeBays;
      plateOverlay.innerHTML = `
        <div class="plate-left-cluster" style="width:${b.leftPct}%;justify-content:center;">${leftClusterContent}</div>
        <div class="plate-knobs-row" id="host-plate-knobs" style="width:${b.centerPct}%;flex:0 0 ${b.centerPct}%;padding:0 0.8%;"></div>
        <div class="plate-right-cluster" style="width:${b.rightPct}%;justify-content:center;">${rightClusterContent}</div>
      `;
    } else {
      plateOverlay.innerHTML = `
        <div class="plate-left-cluster" style="margin-left:${isRightCable ? '0' : cablePadPct};">${leftClusterContent}</div>
        <div class="plate-knobs-row" id="host-plate-knobs"></div>
        <div class="plate-right-cluster" style="margin-right:${isRightCable ? cablePadPct : '0'};">${rightClusterContent}</div>
      `;
    }

    const sw1Variant = cfg.switchVariant === 'rocker' ? 'rocker-red' : 'toggle';
    const sw2Variant = cfg.switchVariant === 'rocker' ? 'rocker-amber' : 'toggle';

    k.createHardwareSwitch(plateOverlay.querySelector('#host-plate-a2'), {
      id: `${prefix}A2Full`,
      label: 'A2',
      onText: 'FULL',
      offText: 'LITE',
      variant: sw1Variant,
      defaultVal: ctx.state.params[`${prefix}A2Full`] ?? 1,
      labelColor: swInk,
      textShadow: swShadow,
    });

    k.createHardwareSwitch(plateOverlay.querySelector('#host-plate-eq'), {
      id: `${prefix}EqEnabled`,
      label: 'TONE',
      onText: 'IN',
      offText: 'BYP',
      variant: sw2Variant,
      defaultVal: ctx.state.params[`${prefix}EqEnabled`] ?? 1,
      labelColor: swInk,
      textShadow: swShadow,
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
      const panHost = plateOverlay.querySelector('#host-plate-pan');
      if (panHost) {
        k.createSpriteKnob(panHost, {
          id: `${prefix}Pan`,
          label: 'PAN A',
          sprite: cfg.knobSprite,
          sizePx: Math.max(24, cfg.knobSizePx - 8),
          showTicks,
          tickColor: cfg.tickColor,
          min: -1,
          max: 1,
          defaultVal: -0.75,
          step: 0.01,
          decimals: 2,
          labelColor: swInk,
          textShadow: swShadow,
        });
      }
    }

    k.applyAll(ctx.state.params);
  }

  function syncAllActiveIndicatorsAndHud(skin) {
    if (vh4Handle) vh4Handle.syncVh4Indicators();
    else if (mtchHandle) { mtchHandle.syncMtchIndicators(); syncMatchlessHud(); }
    else if (sloHandle) { sloHandle.syncSloIndicators(); syncSoldanoHud(); }
    else if (fndrHandle) { fndrHandle.syncFndrIndicators(); syncSupersonicHud(); }
    else if (morgHandle) { morgHandle.syncMorgIndicators(); syncMorganHud(); }
    else if (prsHandle) { prsHandle.syncPrsIndicators(); syncPrsHud(); }
    else if (pv5150Handle) { pv5150Handle.syncPv5150Indicators(); sync5150Hud(skin); }
    else if (evhHandle) { evhHandle.syncEvhIndicators(); sync5150Hud(skin); }
    else if (trCrsHandle) { trCrsHandle.syncTrCrsIndicators(); syncTwoRockHud(skin); }
    else if (trSxsHandle) { trSxsHandle.syncTrSxsIndicators(); syncTwoRockHud(skin); }
    else if (trTs1Handle) { trTs1Handle.syncTrTs1Indicators(); syncTwoRockHud(skin); }
    else if (trTclHandle) { trTclHandle.syncTrTclIndicators(); syncTwoRockHud(skin); }
    else if (mesaHandle) { mesaHandle.syncMesaIndicators(); syncMesaHud(); }
    else if (orngHandle) { orngHandle.syncOrngIndicators(); syncOrngHud(); }
    else if (jtm100Handle) { jtm100Handle.syncJtmIndicators(); syncMarshallHud(skin); }
    else if (plexiHandle) { plexiHandle.syncPlexiIndicators(); syncMarshallHud(skin); }
    else if (jcm800Handle) { jcm800Handle.syncJcmIndicators(); syncMarshallHud(skin); }
  }

  function syncCaptureDropdown(skin, tel) {
    const model = tel?.ampA || null;
    const models = ctx.state.models || [];
    const curPath = String(model?.path || '').replace(/\\/g, '/');
    const curBase = curPath.split('/').pop()?.toLowerCase() || '';
    const groups = getCaptureDropdownGroups(skin, models, model);
    const hasCustom = groups.some((g) => g.label === 'Custom Capture');
    const sig = `${skin}|${models.length}|${hasCustom ? curPath : ''}`;

    if (sig !== lastDropdownSignature) {
      lastDropdownSignature = sig;
      captureOptionByValue = new Map();
      selCapture.innerHTML = '';
      for (const grp of groups) {
        const og = document.createElement('optgroup');
        og.label = grp.label;
        for (const opt of grp.options) {
          const el = document.createElement('option');
          el.value = opt.value;
          el.textContent = opt.label;
          og.appendChild(el);
          captureOptionByValue.set(opt.value, opt);
        }
        selCapture.appendChild(og);
      }
    }

    let matchedVal = '';
    if (curPath) {
      const matHit = findMatrixCaptureByPath(curPath);
      if (matHit && captureOptionByValue.has(matHit.fullPath)) {
        matchedVal = matHit.fullPath;
      } else {
        for (const [val, opt] of captureOptionByValue.entries()) {
          if (opt.kind === 'action') continue;
          if (val.toLowerCase() === curPath.toLowerCase() || (curBase && opt.file && opt.file.toLowerCase() === curBase)) {
            matchedVal = val;
            break;
          }
        }
      }
    }
    if (!matchedVal) {
      const bank = SKIN_CAPTURE_BANKS[skin];
      if (bank) {
        const resolved = bank.resolve(ctx.state.params, -1);
        if (resolved) {
          const cand = `/assets/models/${bank.subdir}/${resolved.file}`;
          if (captureOptionByValue.has(cand)) matchedVal = cand;
        }
      }
    }
    if (!matchedVal) {
      for (const [val, opt] of captureOptionByValue.entries()) {
        if (opt.kind !== 'action') { matchedVal = val; break; }
      }
    }
    if (matchedVal && selCapture.value !== matchedVal) {
      selCapture.value = matchedVal;
    }
    if (matchedVal) lastSelectedCaptureValue = matchedVal;

    if (model && model.loaded) {
      captureMetaEl.textContent = model.slimmable
        ? (model.a2Full ? 'NAM A2 · FULL' : 'NAM A2 · LITE')
        : (model.architecture || 'WAVENET');
    } else {
      captureMetaEl.textContent = 'Select .NAM';
    }
  }

  selCapture.addEventListener('change', async () => {
    const val = selCapture.value;
    if (val === '__open_vault__') {
      if (lastSelectedCaptureValue) selCapture.value = lastSelectedCaptureValue;
      ctx.openVault('ampA', 'local');
      return;
    }
    const opt = captureOptionByValue.get(val);
    if (!opt) return;
    lastSelectedCaptureValue = val;
    if (opt.kind === 'matrix' && opt.paramsPatch) {
      await ctx.setParamsBatch(opt.paramsPatch);
      k.applyAll(ctx.state.params);
      syncAllActiveIndicatorsAndHud(activeRenderedSkin);
      await ctx.loadModel('ampA', opt.path);
    } else if (opt.kind === 'standalone') {
      await ctx.loadModel('ampA', opt.path);
    }
  });

  btnOrngClean.addEventListener('click', () => {
    ctx.setParam('orngChannel', 0);
    orngHandle?.syncOrngIndicators?.();
    syncOrngHud();
  });
  btnOrngDirty.addEventListener('click', () => {
    ctx.setParam('orngChannel', 1);
    orngHandle?.syncOrngIndicators?.();
    syncOrngHud();
  });
  btnOrngHalf.addEventListener('click', () => {
    const next = (ctx.state.params.orngHalfPower ?? 0) >= 0.5 ? 0 : 1;
    ctx.setParam('orngHalfPower', next);
    orngHandle?.syncOrngIndicators?.();
    syncOrngHud();
  });
  selOrngBoost.addEventListener('change', () => {
    ctx.setParam('orngBoost', Number(selOrngBoost.value));
    orngHandle?.syncOrngIndicators?.();
    syncOrngHud();
  });

  btnMesaCh1.addEventListener('click', () => {
    ctx.setParam('mesaChannel', 0);
    mesaHandle?.syncMesaIndicators?.();
    syncMesaHud();
  });
  btnMesaCh2.addEventListener('click', () => {
    ctx.setParam('mesaChannel', 1);
    mesaHandle?.syncMesaIndicators?.();
    syncMesaHud();
  });
  btnMesaCh3.addEventListener('click', () => {
    ctx.setParam('mesaChannel', 2);
    mesaHandle?.syncMesaIndicators?.();
    syncMesaHud();
  });
  btnMesaTubes.addEventListener('click', () => {
    const next = (ctx.state.params.mesaEl34 ?? 0) >= 0.5 ? 0 : 1;
    ctx.setParam('mesaEl34', next);
    mesaHandle?.syncMesaIndicators?.();
    syncMesaHud();
  });
  btnMesaSolo.addEventListener('click', () => {
    const next = (ctx.state.params.mesaSoloActive ?? 0) >= 0.5 ? 0 : 1;
    ctx.setParam('mesaSoloActive', next);
    mesaHandle?.syncMesaIndicators?.();
    syncMesaHud();
  });
  selMesaBoost.addEventListener('change', () => {
    ctx.setParam('mesaBoost', Number(selMesaBoost.value));
    mesaHandle?.syncMesaIndicators?.();
    syncMesaHud();
  });

  btnMtchCh1.addEventListener('click', () => {
    ctx.setParam('mtchPedalMode', 0);
    ctx.setParam('mtchChannel', 0);
    mtchHandle?.syncMtchIndicators?.();
    syncMatchlessHud();
  });
  btnMtchCh2.addEventListener('click', () => {
    ctx.setParam('mtchPedalMode', 0);
    ctx.setParam('mtchChannel', 1);
    mtchHandle?.syncMtchIndicators?.();
    syncMatchlessHud();
  });
  btnMtchPad.addEventListener('click', () => {
    const next = (ctx.state.params.mtchInputLow ?? 0) >= 0.5 ? 0 : 1;
    ctx.setParam('mtchInputLow', next);
    mtchHandle?.syncMtchIndicators?.();
    syncMatchlessHud();
  });
  selMtchBoost.addEventListener('change', () => {
    const val = Number(selMtchBoost.value);
    if (mtchHandle?.applyPedalMode) {
      mtchHandle.applyPedalMode(val);
    } else {
      ctx.setParam('mtchPedalMode', val);
    }
    syncMatchlessHud();
  });

  btnSloNorm.addEventListener('click', () => {
    ctx.setParam('sloChannel', 0);
    ctx.setParam('sloBoost', 0);
    sloHandle?.syncSloIndicators?.();
    syncSoldanoHud();
  });
  btnSloOd.addEventListener('click', () => {
    ctx.setParam('sloChannel', 1);
    sloHandle?.syncSloIndicators?.();
    syncSoldanoHud();
  });
  btnSloCrunch.addEventListener('click', () => {
    const next = (ctx.state.params.sloCrunch ?? 1) >= 0.5 ? 0 : 1;
    ctx.setParam('sloCrunch', next);
    sloHandle?.syncSloIndicators?.();
    syncSoldanoHud();
  });
  btnSloBright.addEventListener('click', () => {
    const next = (ctx.state.params.sloBright ?? 1) >= 0.5 ? 0 : 1;
    ctx.setParam('sloBright', next);
    sloHandle?.syncSloIndicators?.();
    syncSoldanoHud();
  });
  btnSloBoost.addEventListener('click', () => {
    const ch = Math.round(ctx.state.params.sloChannel ?? 1);
    const cur = ch === 1 && (ctx.state.params.sloBoost ?? 0) >= 0.5;
    const next = cur ? 0 : 1;
    if (next === 1) ctx.setParam('sloChannel', 1);
    ctx.setParam('sloBoost', next);
    sloHandle?.syncSloIndicators?.();
    syncSoldanoHud();
  });

  btnFndrVintage.addEventListener('click', () => {
    ctx.setParam('fndrChannel', 0);
    fndrHandle?.syncFndrIndicators?.();
    syncSupersonicHud();
  });
  btnFndrBurn.addEventListener('click', () => {
    ctx.setParam('fndrChannel', 1);
    fndrHandle?.syncFndrIndicators?.();
    syncSupersonicHud();
  });
  btnFndrVoicing.addEventListener('click', () => {
    const nextBm = (ctx.state.params.fndrBassman ?? 0) >= 0.5 ? 0 : 1;
    ctx.setParam('fndrChannel', 0);
    ctx.setParam('fndrBassman', nextBm);
    fndrHandle?.syncFndrIndicators?.();
    syncSupersonicHud();
  });

  btnMorg12ax7.addEventListener('click', () => {
    ctx.setParam('morgTube', 0);
    morgHandle?.syncMorgIndicators?.();
    syncMorganHud();
  });
  btnMorgEf86.addEventListener('click', () => {
    ctx.setParam('morgTube', 1);
    morgHandle?.syncMorgIndicators?.();
    syncMorganHud();
  });
  btnMorgBrt.addEventListener('click', () => {
    const next = (ctx.state.params.morgBright ?? 0) >= 0.5 ? 0 : 1;
    ctx.setParam('morgBright', next);
    morgHandle?.syncMorgIndicators?.();
    syncMorganHud();
  });

  btnPrsClean.addEventListener('click', () => {
    ctx.setParam('prsChannel', 0);
    prsHandle?.syncPrsIndicators?.();
    syncPrsHud();
  });
  btnPrsLead.addEventListener('click', () => {
    ctx.setParam('prsChannel', 1);
    prsHandle?.syncPrsIndicators?.();
    syncPrsHud();
  });
  btnPrsBoost.addEventListener('click', () => {
    const next = (ctx.state.params.prsCleanBoost ?? 0) >= 0.5 ? 0 : 1;
    ctx.setParam('prsChannel', 0);
    ctx.setParam('prsCleanBoost', next);
    prsHandle?.syncPrsIndicators?.();
    syncPrsHud();
  });
  btnPrsOd.addEventListener('click', () => {
    const next = (ctx.state.params.prsLeadOverdrive ?? 0) >= 0.5 ? 0 : 1;
    ctx.setParam('prsChannel', 1);
    ctx.setParam('prsLeadOverdrive', next);
    prsHandle?.syncPrsIndicators?.();
    syncPrsHud();
  });
  btnPrsPower.addEventListener('click', () => {
    const next = (ctx.state.params.prsHalfPower ?? 0) >= 0.5 ? 0 : 1;
    ctx.setParam('prsHalfPower', next);
    prsHandle?.syncPrsIndicators?.();
    syncPrsHud();
  });

  const select5150Variant = async (modelId) => {
    last5150ModelId = modelId;
    const matchCab = document.getElementById('btn-match-cab')?.classList.contains('active') ?? true;
    await ctx.selectArchetype('ampA', modelId, matchCab);
  };
  btn5150Peavey.addEventListener('click', () => select5150Variant('peavey-5150'));
  btn5150Evh.addEventListener('click', () => select5150Variant('evh-5150iii-stealth'));

  btnPvRh.addEventListener('click', () => {
    ctx.setParam('pvChannel', 0);
    pv5150Handle?.syncPv5150Indicators?.();
    sync5150Hud(activeRenderedSkin);
  });
  btnPvLd.addEventListener('click', () => {
    ctx.setParam('pvChannel', 1);
    pv5150Handle?.syncPv5150Indicators?.();
    sync5150Hud(activeRenderedSkin);
  });
  btnPvBrt.addEventListener('click', () => {
    const next = (ctx.state.params.pvBright ?? 0) >= 0.5 ? 0 : 1;
    ctx.setParam('pvBright', next);
    pv5150Handle?.syncPv5150Indicators?.();
    sync5150Hud(activeRenderedSkin);
  });
  btnPvCrunch.addEventListener('click', () => {
    const next = (ctx.state.params.pvCrunch ?? 0) >= 0.5 ? 0 : 1;
    ctx.setParam('pvCrunch', next);
    pv5150Handle?.syncPv5150Indicators?.();
    sync5150Hud(activeRenderedSkin);
  });
  selPvBoost.addEventListener('change', () => {
    ctx.setParam('pvBoost', Number(selPvBoost.value));
    pv5150Handle?.syncPv5150Indicators?.();
    sync5150Hud(activeRenderedSkin);
  });

  btnEvhCh1.addEventListener('click', () => {
    ctx.setParam('evhChannel', 0);
    evhHandle?.syncEvhIndicators?.();
    sync5150Hud(activeRenderedSkin);
  });
  btnEvhCh2.addEventListener('click', () => {
    ctx.setParam('evhChannel', 1);
    evhHandle?.syncEvhIndicators?.();
    sync5150Hud(activeRenderedSkin);
  });
  btnEvhCh3.addEventListener('click', () => {
    ctx.setParam('evhChannel', 2);
    evhHandle?.syncEvhIndicators?.();
    sync5150Hud(activeRenderedSkin);
  });
  rngEvhRes.addEventListener('input', () => {
    const val = Number(rngEvhRes.value);
    valEvhRes.textContent = val.toFixed(1);
    ctx.setParam('evhResonance', val);
  });
  k.registerCustom('evhResonance', () => {
    if (activeRenderedSkin === 'evh_5150iii_stealth') sync5150Hud(activeRenderedSkin);
  });

  const selectTwoRockVariant = async (modelId) => {
    lastTwoRockModelId = modelId;
    const matchCab = document.getElementById('btn-match-cab')?.classList.contains('active') ?? true;
    await ctx.selectArchetype('ampA', modelId, matchCab);
  };
  btnTrCrs.addEventListener('click', () => selectTwoRockVariant('tworock-classic-reverb'));
  btnTrSss.addEventListener('click', () => selectTwoRockVariant('tworock-sss'));
  btnTrTs1.addEventListener('click', () => selectTwoRockVariant('tworock-ts1'));
  btnTrTcl.addEventListener('click', () => selectTwoRockVariant('tworock-trad-clean'));
  selTrCrsBoost.addEventListener('change', () => {
    ctx.setParam('trCrsBoost', Number(selTrCrsBoost.value));
    trCrsHandle?.syncTrCrsIndicators?.();
    syncTwoRockHud(activeRenderedSkin);
  });
  selTrSxsBoost.addEventListener('change', () => {
    ctx.setParam('trSxsBoost', Number(selTrSxsBoost.value));
    trSxsHandle?.syncTrSxsIndicators?.();
    syncTwoRockHud(activeRenderedSkin);
  });
  btnTrTs1Cl.addEventListener('click', () => {
    ctx.setParam('trTs1Channel', 0);
    trTs1Handle?.syncTrTs1Indicators?.();
    syncTwoRockHud(activeRenderedSkin);
  });
  btnTrTs1Od.addEventListener('click', () => {
    ctx.setParam('trTs1Channel', 1);
    trTs1Handle?.syncTrTs1Indicators?.();
    syncTwoRockHud(activeRenderedSkin);
  });
  selTrTclBoost.addEventListener('change', () => {
    ctx.setParam('trTclBoost', Number(selTrTclBoost.value));
    trTclHandle?.syncTrTclIndicators?.();
    syncTwoRockHud(activeRenderedSkin);
  });

  const selectMarshallVariant = async (modelId) => {
    lastMarshallModelId = modelId;
    const matchCab = document.getElementById('btn-match-cab')?.classList.contains('active') ?? true;
    await ctx.selectArchetype('ampA', modelId, matchCab);
  };
  btnMrshJtm.addEventListener('click', () => selectMarshallVariant('marshall-jtm100'));
  btnMrshPlexi.addEventListener('click', () => selectMarshallVariant('marshall-plexi-purple'));
  btnMrshJcm.addEventListener('click', () => selectMarshallVariant('marshall-jcm800'));

  btnJtmCh1.addEventListener('click', () => {
    ctx.setParam('jtmChannel', 0);
    jtm100Handle?.syncJtmIndicators?.();
    syncMarshallHud(activeRenderedSkin);
  });
  btnJtmJump.addEventListener('click', () => {
    ctx.setParam('jtmChannel', 1);
    jtm100Handle?.syncJtmIndicators?.();
    syncMarshallHud(activeRenderedSkin);
  });
  selJtmBoost.addEventListener('change', () => {
    ctx.setParam('jtmBoost', Number(selJtmBoost.value));
    jtm100Handle?.syncJtmIndicators?.();
    syncMarshallHud(activeRenderedSkin);
  });

  btnPx68.addEventListener('click', () => {
    ctx.setParam('plexiEra', 0);
    plexiHandle?.syncPlexiIndicators?.();
    syncMarshallHud(activeRenderedSkin);
  });
  btnPx74.addEventListener('click', () => {
    ctx.setParam('plexiEra', 1);
    plexiHandle?.syncPlexiIndicators?.();
    syncMarshallHud(activeRenderedSkin);
  });
  btnPxBrt.addEventListener('click', () => {
    ctx.setParam('plexiChannel', 0);
    plexiHandle?.syncPlexiIndicators?.();
    syncMarshallHud(activeRenderedSkin);
  });
  btnPxNrm.addEventListener('click', () => {
    ctx.setParam('plexiChannel', 1);
    plexiHandle?.syncPlexiIndicators?.();
    syncMarshallHud(activeRenderedSkin);
  });
  btnPxJmp.addEventListener('click', () => {
    ctx.setParam('plexiChannel', 2);
    plexiHandle?.syncPlexiIndicators?.();
    syncMarshallHud(activeRenderedSkin);
  });

  btnJcmHi.addEventListener('click', () => {
    ctx.setParam('jcmInput', 1);
    jcm800Handle?.syncJcmIndicators?.();
    syncMarshallHud(activeRenderedSkin);
  });
  btnJcmLo.addEventListener('click', () => {
    ctx.setParam('jcmInput', 0);
    jcm800Handle?.syncJcmIndicators?.();
    syncMarshallHud(activeRenderedSkin);
  });
  selJcmBoost.addEventListener('change', () => {
    ctx.setParam('jcmBoost', Number(selJcmBoost.value));
    jcm800Handle?.syncJcmIndicators?.();
    syncMarshallHud(activeRenderedSkin);
  });

  root.querySelectorAll('.arch-badge-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const modelId = btn.dataset.skin === 'peavey_5150'
        ? last5150ModelId
        : (btn.dataset.skin === 'tworock_classic'
            ? lastTwoRockModelId
            : (btn.dataset.skin === 'marshall_jcm800' ? lastMarshallModelId : btn.dataset.modelId));
      const matchCab = document.getElementById('btn-match-cab')?.classList.contains('active') ?? true;
      await ctx.selectArchetype('ampA', modelId, matchCab);
    });
  });

  const prevDualState = () => (ctx.state.params.dualChainEnabled || 0) >= 0.5;
  let lastDualState = prevDualState();

  function updateTelemetry(tel) {
    if (!tel) return;
    const skin = resolveActiveSkin(tel);
    const curDual = prevDualState();
    if (skin !== activeRenderedSkin || curDual !== lastDualState) {
      lastDualState = curDual;
      renderFaceplateControls(skin);
    } else if (vh4Handle) {
      vh4Handle.syncVh4Indicators();
    } else if (mtchHandle) {
      mtchHandle.syncMtchIndicators();
      syncMatchlessHud();
    } else if (sloHandle) {
      sloHandle.syncSloIndicators();
      syncSoldanoHud();
    } else if (fndrHandle) {
      fndrHandle.syncFndrIndicators();
      syncSupersonicHud();
    } else if (morgHandle) {
      morgHandle.syncMorgIndicators();
      syncMorganHud();
    } else if (prsHandle) {
      prsHandle.syncPrsIndicators();
      syncPrsHud();
    } else if (pv5150Handle) {
      pv5150Handle.syncPv5150Indicators();
      sync5150Hud(skin);
    } else if (evhHandle) {
      evhHandle.syncEvhIndicators();
      sync5150Hud(skin);
    } else if (trCrsHandle) {
      trCrsHandle.syncTrCrsIndicators();
      syncTwoRockHud(skin);
    } else if (trSxsHandle) {
      trSxsHandle.syncTrSxsIndicators();
      syncTwoRockHud(skin);
    } else if (trTs1Handle) {
      trTs1Handle.syncTrTs1Indicators();
      syncTwoRockHud(skin);
    } else if (trTclHandle) {
      trTclHandle.syncTrTclIndicators();
      syncTwoRockHud(skin);
    } else if (mesaHandle) {
      mesaHandle.syncMesaIndicators();
      syncMesaHud();
    } else if (orngHandle) {
      orngHandle.syncOrngIndicators();
      syncOrngHud();
    } else if (jtm100Handle) {
      jtm100Handle.syncJtmIndicators();
      syncMarshallHud(skin);
    } else if (plexiHandle) {
      plexiHandle.syncPlexiIndicators();
      syncMarshallHud(skin);
    } else if (jcm800Handle) {
      jcm800Handle.syncJcmIndicators();
      syncMarshallHud(skin);
    }

    const isMarshall = skin === 'marshall_jtm100' || skin === 'marshall_plexi_purple' || skin === 'marshall_jcm800';
    if (isMarshall) {
      lastMarshallModelId = skin === 'marshall_jtm100'
        ? 'marshall-jtm100'
        : (skin === 'marshall_plexi_purple' ? 'marshall-plexi-purple' : 'marshall-jcm800');
    }
    marshallVariantPill.hidden = !isMarshall;
    if (isMarshall) syncMarshallHud(skin);

    const isTwoRock = skin === 'tworock_classic' || skin === 'tworock_sss' || skin === 'tworock_ts1' || skin === 'tworock_trad_clean';
    if (isTwoRock) {
      lastTwoRockModelId = skin === 'tworock_sss'
        ? 'tworock-sss'
        : (skin === 'tworock_ts1'
            ? 'tworock-ts1'
            : (skin === 'tworock_trad_clean' ? 'tworock-trad-clean' : 'tworock-classic-reverb'));
    }
    twoRockVariantPill.hidden = !isTwoRock;
    if (isTwoRock) syncTwoRockHud(skin);

    const isOrange = skin === 'orange_or100';
    orangeVariantPill.hidden = !isOrange;
    if (isOrange) syncOrngHud();

    const isMesa = skin === 'mesa_rectifier_revc';
    mesaVariantPill.hidden = !isMesa;
    if (isMesa) syncMesaHud();

    const isMorg = skin === 'morgan_ac20';
    morganVariantPill.hidden = !isMorg;
    if (isMorg) syncMorganHud();

    const isPrs = skin === 'prs_mt15';
    prsVariantPill.hidden = !isPrs;
    if (isPrs) syncPrsHud();

    const is5150 = skin === 'peavey_5150' || skin === 'evh_5150iii_stealth';
    if (is5150) {
      last5150ModelId = skin === 'evh_5150iii_stealth' ? 'evh-5150iii-stealth' : 'peavey-5150';
    }
    v5150VariantPill.hidden = !is5150;
    if (is5150) sync5150Hud(skin);

    const isMtch = skin === 'matchless_ac30';
    matchlessVariantPill.hidden = !isMtch;
    if (isMtch) syncMatchlessHud();

    const isSlo = skin === 'soldano_slo100';
    soldanoVariantPill.hidden = !isSlo;
    if (isSlo) syncSoldanoHud();

    const isFndr = skin === 'fender_supersonic';
    supersonicVariantPill.hidden = !isFndr;
    if (isFndr) syncSupersonicHud();

    syncCaptureDropdown(skin, tel);

    root.querySelectorAll('.arch-badge-btn').forEach((b) => {
      const skinList = b.dataset.skins ? b.dataset.skins.split(',') : [b.dataset.skin];
      const isActive = skinList.includes(skin);
      b.classList.toggle('active', isActive);
      if (b.dataset.skin === 'tworock_classic') {
        const codeEl = b.querySelector('.arch-badge-code');
        if (codeEl) {
          codeEl.textContent = 'TWO ROCK';
        }
      } else if (b.dataset.skin === 'marshall_jcm800') {
        const codeEl = b.querySelector('.arch-badge-code');
        if (codeEl) {
          codeEl.textContent = 'MARSHALL';
        }
      } else if (b.dataset.skin === 'peavey_5150') {
        const makeEl = b.querySelector('.arch-badge-make');
        const codeEl = b.querySelector('.arch-badge-code');
        if (makeEl) {
          makeEl.textContent = isActive ? (skin === 'evh_5150iii_stealth' ? 'EVH' : 'Peavey') : 'Peavey · EVH';
        }
        if (codeEl) {
          codeEl.textContent = isActive ? (skin === 'evh_5150iii_stealth' ? '5150 III' : '5150') : '5150 / III';
        }
      }
    });
    syncDefaultsUi();
  }

  function syncFromParams() {
    k.applyAll(ctx.state.params);
    syncAllActiveIndicatorsAndHud(activeRenderedSkin);
    syncSelectsFromState();
    syncDefaultsUi();
  }

  renderFaceplateControls('morgan_ac20');
  syncDefaultsUi();
  return {
    updateTelemetry,
    syncSelectsFromState,
    syncDefaultsUi,
    syncFromParams,
    refreshLayout: () => { updateStageScale(); renderFaceplateControls(activeRenderedSkin || 'morgan_ac20'); syncDefaultsUi(); },
  };
}
