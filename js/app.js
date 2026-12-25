// Main ValveForge A2 UI controller (Neural DSP / Genome Photorealistic Workflow, up to 4K UHD)

import {
  audioIoApi,
  hasRealtimeAudioEngine,
  isJuceWebView,
  isWasmRuntime,
  previewPlayer,
  rpc,
  setLatestTelemetry,
  subscribeTelemetry,
} from './bridge.js?v=15ad95f552';
import { KnobRegistry, VerticalLedMeter } from './controls.js?v=15ad95f552';
import { buildAmpView } from './views/ampView.js?v=15ad95f552';
import { buildPedalsView } from './views/pedalsView.js?v=15ad95f552';
import { buildCabsView } from './views/cabsView.js?v=15ad95f552';
import { buildEqView } from './views/eqView.js?v=15ad95f552';
import { buildFxView } from './views/fxView.js?v=15ad95f552';
import { setupVaultModal } from './views/vaultModal.js?v=15ad95f552';
import { AMP_TO_DEFAULT_YORK_CAB, findYorkCab } from './cabCatalog.js?v=15ad95f552';

const RES_PRESETS = {
  auto: null,
  '1280x800': [1280, 800, 'HD'],
  '1600x1000': [1600, 1000, 'HD+'],
  '1920x1200': [1920, 1200, 'FHD'],
  '2560x1600': [2560, 1600, 'QHD'],
  '3840x2160': [3840, 2160, '4K UHD'],
};

const state = {
  params: {},
  presets: [],
  activePresetId: '',
  models: [],
  irs: [],
  t3kStatus: {},
  userDefaults: { ampDefaults: [], cabDefaults: [], matchedCabs: {} },
  telemetry: null,
  isPreviewServer: !hasRealtimeAudioEngine(),
  uiResolutionKey: 'auto',
};

let ampViewApi = null;
let pedalsViewApi = null;
let cabsViewApi = null;
let eqViewApi = null;
let fxViewApi = null;
let vaultApi = null;
let syncFxTabDot = () => {};

const pendingParamTimers = new Map();
const pendingParamValues = new Map();

function ensureTelemetryBase() {
  if (!state.telemetry) {
    state.telemetry = { effectiveSkin: 'morgan_ac20', skinMode: 'morgan_ac20', ampA: {}, ampB: {}, pedal: {}, cabA: {}, cabB: {} };
  }
  return state.telemetry;
}

function activeIdleStatusText() {
  const info = RES_PRESETS[state.uiResolutionKey];
  return info ? `VALVEFORGE A2 · 48 kHz · ${info[2]}` : 'VALVEFORGE A2 · 48 kHz';
}

function updateFluidUiScale() {
  const w = Math.max(640, document.documentElement.clientWidth || window.innerWidth || 1280);
  const h = Math.max(480, document.documentElement.clientHeight || window.innerHeight || 800);
  const s = Math.max(0.88, Math.min(3.2, Math.min(w / 1180, h / 700)));
  document.documentElement.style.setProperty('--s', s.toFixed(4));
  return { w, h, s };
}

function applyResolutionSelection(key, notifyNative = true) {
  const validKey = Object.prototype.hasOwnProperty.call(RES_PRESETS, key) ? key : 'auto';
  state.uiResolutionKey = validKey;
  try { localStorage.setItem('vf_ui_res', validKey); } catch {}
  const sel = document.getElementById('sel-ui-resolution');
  if (sel && sel.value !== validKey) sel.value = validKey;

  const { w: vw } = updateFluidUiScale();
  const target = RES_PRESETS[validKey];
  if (target) {
    const [w, h] = target;
    const ss = Math.max(1, Math.min(3, w / Math.max(320, vw)));
    document.documentElement.style.setProperty('--res-supersample', ss.toFixed(3));
    if (notifyNative && isJuceWebView()) {
      rpc('setWindowSize', { width: w, height: h }).catch(() => {});
    }
  } else {
    document.documentElement.style.setProperty('--res-supersample', '1');
  }

  ampViewApi?.refreshLayout();
  pedalsViewApi?.refreshLayout();
  cabsViewApi?.refreshLayout?.();
  eqViewApi?.refreshLayout();
  fxViewApi?.refreshLayout();
  const statusEl = document.getElementById('chip-audition-status');
  const isPlaying = hasRealtimeAudioEngine() ? Boolean(state.telemetry?.auditionPlaying) : previewPlayer.playing;
  if (statusEl && !isPlaying) statusEl.textContent = activeIdleStatusText();
}

function applyLocalModelSelection(slot, modelIdOrFile, matchCab = false) {
  const m = (state.models || []).find(
    (item) => item.id === modelIdOrFile || item.file === modelIdOrFile || item.fullPath === modelIdOrFile || item.skin === modelIdOrFile,
  );
  if (!m) return;
  const tel = ensureTelemetryBase();
  const a2Param = slot === 'ampB' ? 'ampBA2Full' : (slot === 'pedal' ? 'pedalNamA2Full' : 'ampAA2Full');
  tel[slot] = {
    ...(tel[slot] || {}),
    loaded: true,
    name: m.name,
    path: m.fullPath || m.file,
    architecture: m.architecture || 'SlimmableContainer',
    slimmable: (m.architecture || '') === 'SlimmableContainer',
    a2Full: (state.params[a2Param] ?? 1) >= 0.5,
  };
  if (slot === 'ampA' && m.skin) {
    tel.effectiveSkin = m.skin;
    tel.skinMode = m.skin;
  }
  if (matchCab && m.defaultIr && slot !== 'pedal') {
    const ir = (state.irs || []).find(
      (x) => x.file === m.defaultIr || x.id === m.defaultIr || (x.fullPath && x.fullPath.endsWith(m.defaultIr)),
    );
    if (ir) {
      const cabSlot = slot === 'ampB' ? 'cabB' : 'cabA';
      const cabEnabledParam = slot === 'ampB' ? 'cabBEnabled' : 'cabAEnabled';
      state.params.cabABypass = 0;
      state.params[cabEnabledParam] = 1;
      knobs.controls.get('cabABypass')?.setValue(0);
      knobs.controls.get(cabEnabledParam)?.setValue(1);
      tel[cabSlot] = {
        ...(tel[cabSlot] || {}),
        loaded: true,
        name: ir.id || ir.name,
        path: ir.fullPath || ir.file,
        numChannels: 2,
        sourceSampleRate: 48000,
      };
    }
  }
  setLatestTelemetry(tel);
  onTelemetry(tel);
  ctx.onRigAssetChanged();
}

function applyLocalIrSelection(slot, irPathOrFile) {
  const ir = (state.irs || []).find(
    (x) => x.fullPath === irPathOrFile || x.file === irPathOrFile || x.id === irPathOrFile,
  );
  if (!ir) return;
  const tel = ensureTelemetryBase();
  const cabSlot = slot === 'cabB' ? 'cabB' : 'cabA';
  const cabEnabledParam = slot === 'cabB' ? 'cabBEnabled' : 'cabAEnabled';
  state.params.cabABypass = 0;
  state.params[cabEnabledParam] = 1;
  knobs.controls.get('cabABypass')?.setValue(0);
  knobs.controls.get(cabEnabledParam)?.setValue(1);
  tel[cabSlot] = {
    ...(tel[cabSlot] || {}),
    loaded: true,
    name: ir.id || ir.name,
    path: ir.fullPath || ir.file,
    numChannels: 2,
    sourceSampleRate: 48000,
  };
  setLatestTelemetry(tel);
  onTelemetry(tel);
  ctx.onRigAssetChanged();
}

function applyLocalPresetSelection(presetId) {
  const p = (state.presets || []).find((x) => x.id === presetId);
  if (!p) return;
  state.activePresetId = p.id;
  document.getElementById('preset-select').value = state.activePresetId;
  if (p.skin) {
    const m = (state.models || []).find((item) => item.skin === p.skin);
    if (m) applyLocalModelSelection('ampA', m.id, true);
  }
}

function flushParamRpc(id) {
  pendingParamTimers.delete(id);
  const val = pendingParamValues.get(id);
  if (val === undefined) return;
  pendingParamValues.delete(id);
  rpc('setParam', { id, value: val })
    .then((res) => {
      if (res && res.telemetry) onTelemetry(res.telemetry);
    })
    .catch(() => {});
  previewPlayer.scheduleRefreshIfPlaying();
}

function setParam(id, value) {
  state.params[id] = value;
  if ((id === 'chorusEnabled' || id === 'delayEnabled' || id === 'reverbEnabled') && value >= 0.5 && (state.params.fxEnabled ?? 1) < 0.5) {
    knobs.controls.get('fxEnabled')?.setValue(1);
    setParam('fxEnabled', 1);
  }
  if (id === 'fxEnabled' || id === 'chorusEnabled' || id === 'delayEnabled' || id === 'reverbEnabled') {
    syncFxTabDot();
  }
  if (id === 'geqEnabled') {
    eqViewApi?.drawEqCurve();
  }
  if (state.telemetry) {
    let telDirty = false;
    if (id === 'ampAA2Full' && state.telemetry.ampA) { state.telemetry.ampA.a2Full = value >= 0.5; telDirty = true; }
    if (id === 'ampBA2Full' && state.telemetry.ampB) { state.telemetry.ampB.a2Full = value >= 0.5; telDirty = true; }
    if (id === 'pedalNamA2Full' && state.telemetry.pedal) { state.telemetry.pedal.a2Full = value >= 0.5; telDirty = true; }
    if (id === 'cabABypass') { telDirty = true; }
    if (id === 'gateEnabled' || id === 'gateThresholdDb') { telDirty = true; }
    if (telDirty) {
      setLatestTelemetry(state.telemetry);
      onTelemetry(state.telemetry);
    }
  }
  if (hasRealtimeAudioEngine()) {
    rpc('setParam', { id, value }).catch(() => {});
    return;
  }
  pendingParamValues.set(id, value);
  if (!pendingParamTimers.has(id)) {
    pendingParamTimers.set(id, setTimeout(() => flushParamRpc(id), 45));
  }
}

const knobs = new KnobRegistry(setParam);

const ctx = {
  state,
  knobs,
  setParam,
  async setParamsBatch(paramsObj) {
    if (!paramsObj || typeof paramsObj !== 'object') return;
    Object.assign(state.params, paramsObj);
    for (const [id, val] of Object.entries(paramsObj)) {
      if ((id === 'chorusEnabled' || id === 'delayEnabled' || id === 'reverbEnabled') && val >= 0.5 && (state.params.fxEnabled ?? 1) < 0.5) {
        knobs.controls.get('fxEnabled')?.setValue(1);
        state.params.fxEnabled = 1;
        syncFxTabDot();
      }
      if (id === 'fxEnabled' || id === 'chorusEnabled' || id === 'delayEnabled' || id === 'reverbEnabled') {
        syncFxTabDot();
      }
      if (id === 'geqEnabled') eqViewApi?.drawEqCurve();
      if (pendingParamTimers.has(id)) {
        clearTimeout(pendingParamTimers.get(id));
        pendingParamTimers.delete(id);
      }
      pendingParamValues.delete(id);
    }
    try {
      const res = await rpc('setParamsBatch', { params: paramsObj });
      if (res && res.telemetry) onTelemetry(res.telemetry);
    } catch {}
  },
  openVault(slot, tab) {
    vaultApi.open(slot, tab);
  },
  async selectArchetype(slot, modelId, matchCab = true) {
    try {
      const res = await rpc('selectArchetype', { modelId, slot, matchCab });
      if (res && res.ok) {
        if (!res.stale) {
          applyBackendStatePatch(res);
          ctx.onRigAssetChanged();
        }
        return;
      }
    } catch {}
    applyLocalModelSelection(slot, modelId, matchCab);
  },
  async loadModel(slot, path) {
    try {
      const res = await rpc('loadModel', { slot, path });
      if (res && res.ok && res.telemetry) {
        onTelemetry(res.telemetry);
        previewPlayer.scheduleRefreshIfPlaying();
        return;
      }
    } catch {}
    applyLocalModelSelection(slot, path, false);
  },
  async loadIr(slot, path) {
    try {
      const res = await rpc('loadIr', { slot, path });
      if (res && res.ok) {
        applyBackendStatePatch(res);
        previewPlayer.scheduleRefreshIfPlaying();
        return;
      }
    } catch {}
    applyLocalIrSelection(slot, path);
  },
  async saveAmpDefault() {
    const res = await rpc('saveAmpDefault', {});
    if (res && res.ok) {
      if (res.userDefaults) state.userDefaults = res.userDefaults;
      ampViewApi?.syncDefaultsUi?.();
      updateMatchCabTooltip();
    }
    return res;
  },
  async resetAmpDefault() {
    const res = await rpc('resetAmpDefault', {});
    if (res && res.ok) {
      applyBackendStatePatch(res);
      previewPlayer.scheduleRefreshIfPlaying();
    }
    return res;
  },
  async saveCabDefault() {
    const res = await rpc('saveCabDefault', {});
    if (res && res.ok) {
      if (res.userDefaults) state.userDefaults = res.userDefaults;
      cabsViewApi?.syncDefaultsUi?.();
    }
    return res;
  },
  async resetCabDefault() {
    const res = await rpc('resetCabDefault', {});
    if (res && res.ok) {
      applyBackendStatePatch(res);
      previewPlayer.scheduleRefreshIfPlaying();
    }
    return res;
  },
  async setMatchedCabPair() {
    const res = await rpc('setMatchedCabPair', {});
    if (res && res.ok) {
      if (res.userDefaults) state.userDefaults = res.userDefaults;
      cabsViewApi?.syncDefaultsUi?.();
      updateMatchCabTooltip();
    }
    return res;
  },
  async resetMatchedCabPair() {
    const res = await rpc('resetMatchedCabPair', { reloadCab: true });
    if (res && res.ok) {
      applyBackendStatePatch(res);
      previewPlayer.scheduleRefreshIfPlaying();
    }
    return res;
  },
  onTelemetry(tel) {
    onTelemetry(tel);
  },
  onRigAssetChanged() {
    cabsViewApi?.refreshIrLists(state.irs);
    previewPlayer.scheduleRefreshIfPlaying();
  },
};

function applyBackendStatePatch(res) {
  if (!res || typeof res !== 'object') return;
  if (res.userDefaults) state.userDefaults = res.userDefaults;
  if (res.params && typeof res.params === 'object') {
    for (const id of Object.keys(res.params)) {
      if (pendingParamTimers.has(id)) {
        clearTimeout(pendingParamTimers.get(id));
        pendingParamTimers.delete(id);
      }
      pendingParamValues.delete(id);
    }
    Object.assign(state.params, res.params);
    knobs.applyAll(state.params);
  }
  if (res.telemetry) onTelemetry(res.telemetry);
  ampViewApi?.syncSelectsFromState?.();
  ampViewApi?.syncFromParams?.();
  ampViewApi?.syncDefaultsUi?.();
  cabsViewApi?.syncFromParams?.();
  eqViewApi?.drawEqCurve?.();
  updateMatchCabTooltip();
}

function updateMatchCabTooltip() {
  const btn = document.getElementById('btn-match-cab');
  if (!btn) return;
  const rawSkin = state.telemetry?.effectiveSkin || 'morgan_ac20';
  const skin = (rawSkin === 'orange_rockerverb' || rawSkin === 'orange_or30')
    ? 'orange_or100'
    : (rawSkin === 'marshall_jmp' ? 'marshall_plexi_purple' : rawSkin);
  const customFile = state.userDefaults?.matchedCabs?.[skin] || '';
  const factoryFile = AMP_TO_DEFAULT_YORK_CAB[skin] || '';
  const targetFile = customFile || factoryFile;
  const cabMeta = targetFile ? findYorkCab(targetFile) : null;
  const cabLabel = cabMeta ? cabMeta.name : (targetFile || 'default cabinet');
  const tag = customFile ? 'Custom Pair' : 'Factory Pair';
  btn.title = `Auto-pair matched cab on amp switch · Paired: ${cabLabel} (${tag})`;
}

const meterIn = new VerticalLedMeter(document.getElementById('meter-in-canvas'));
const meterOut = new VerticalLedMeter(document.getElementById('meter-out-canvas'));

function startMeterAnimationLoop() {
  const tick = () => {
    meterIn.draw();
    meterOut.draw();
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function updateTunerDisplay(tuner) {
  const mini = document.getElementById('footer-tuner-mini');
  const noteBig = document.getElementById('tuner-note-big');
  const freqBig = document.getElementById('tuner-freq-big');
  const centsBig = document.getElementById('tuner-cents-big');
  const bars = document.getElementById('tuner-led-bar').children;

  for (let i = 0; i < bars.length; i++) {
    bars[i].classList.remove('lit-ok', 'lit-warn');
  }

  if (!tuner || !tuner.valid) {
    mini.textContent = '--';
    noteBig.textContent = '--';
    freqBig.textContent = '0.0 Hz';
    centsBig.textContent = '0 cents';
    return;
  }

  const centsRounded = Math.round(tuner.cents);
  const sign = centsRounded >= 0 ? '+' : '';
  mini.textContent = `${tuner.noteName} ${sign}${centsRounded}`;
  noteBig.textContent = tuner.noteName || '--';
  freqBig.textContent = `${tuner.frequencyHz.toFixed(1)} Hz`;
  centsBig.textContent = `${sign}${centsRounded} cents`;

  const idx = Math.max(0, Math.min(10, Math.round(5 + (tuner.cents / 50) * 5)));
  const inTune = Math.abs(tuner.cents) <= 5;
  bars[idx].classList.add(inTune ? 'lit-ok' : 'lit-warn');
}

function onTelemetry(tel) {
  if (!tel) return;
  state.telemetry = tel;

  const skin = tel.effectiveSkin || 'morgan_ac20';
  document.documentElement.setAttribute('data-skin', skin);
  document.documentElement.style.setProperty('--tube-glow', String((tel.tubeGlowA || 0).toFixed(3)));

  meterIn.setDb(tel.inputLevelDb ?? -96);
  meterOut.setDb(tel.outputLevelDb ?? -96);

  const gateOpen = (tel.gateReductionDb ?? 0) > -3.0;
  document.getElementById('chip-gate-state').textContent = gateOpen ? 'GATE: OPEN' : 'GATE: CLOSED';

  updateTunerDisplay(tel.tuner);

  const ampLabel = tel.ampA?.loaded ? tel.ampA.name : 'Bypass';
  document.getElementById('chip-amp-a').textContent = `AMP: ${ampLabel}`;
  const a2Mode = tel.ampA?.slimmable ? (tel.ampA.a2Full ? 'A2-FULL' : 'A2-LITE') : (tel.ampA?.architecture || 'NAM');
  document.getElementById('chip-a2-mode').textContent = a2Mode;
  const cabMeta = (state.irs || []).find(
    (x) => x.fullPath === tel.cabA?.path || x.id === tel.cabA?.name || x.file === tel.cabA?.name,
  );
  const cabLabel = (state.params.cabABypass >= 0.5)
    ? 'BYPASSED'
    : (tel.cabA?.loaded ? (cabMeta?.name || tel.cabA.name) : 'No IR');
  document.getElementById('chip-cab-a').textContent = `CAB: ${cabLabel}`;

  const playBtn = document.getElementById('btn-audition-play');
  const rawBtn = document.getElementById('btn-audition-raw');
  const isPlaying = hasRealtimeAudioEngine() ? Boolean(tel.auditionPlaying) : previewPlayer.playing;
  playBtn.classList.toggle('playing', isPlaying);
  playBtn.innerHTML = isPlaying ? '&#9632; STOP' : '&#9654; RIFF';
  rawBtn.classList.toggle('active', Boolean(tel.auditionRawBypass));
  document.getElementById('chip-audition-status').textContent = isPlaying
    ? (tel.auditionRawBypass ? 'Auditioning Raw DI' : 'Auditioning C++ NAM A2')
    : activeIdleStatusText();

  ampViewApi?.updateTelemetry(tel);
  pedalsViewApi?.updateTelemetry(tel);
  cabsViewApi?.updateTelemetry(tel);
  updateMatchCabTooltip();
}

function populatePresetsSelect() {
  const sel = document.getElementById('preset-select');
  sel.innerHTML = '';
  for (const p of state.presets || []) {
    const opt = document.createElement('option');
    opt.value = p.id;
    opt.textContent = p.name;
    sel.appendChild(opt);
  }
  if (state.activePresetId) sel.value = state.activePresetId;
}

async function applyPresetById(presetId) {
  try {
    const res = await rpc('selectPreset', { id: presetId });
    if (res && res.ok) {
      if (res.activePresetId) state.activePresetId = res.activePresetId;
      if (res.params) {
        Object.assign(state.params, res.params);
        knobs.applyAll(state.params);
        ampViewApi?.refreshLayout();
        ampViewApi?.syncSelectsFromState();
        cabsViewApi?.syncFromParams?.();
        eqViewApi?.drawEqCurve();
      }
      if (res.telemetry) onTelemetry(res.telemetry);
      document.getElementById('preset-select').value = state.activePresetId;
      previewPlayer.scheduleRefreshIfPlaying();
      return;
    }
  } catch {}
  applyLocalPresetSelection(presetId);
}

function buildTopUtilityControls() {
  knobs.createStudioDial(document.getElementById('ctrl-inputGainDb'), { id: 'inputGainDb', label: 'INPUT', min: -24, max: 24, defaultVal: 0, step: 0.1, unit: 'dB' });
  knobs.createStudioDial(document.getElementById('ctrl-gateThresholdDb'), { id: 'gateThresholdDb', label: 'THRESH', min: -90, max: 0, defaultVal: -68, step: 0.5, unit: 'dB', compact: true });
  knobs.createStudioDial(document.getElementById('ctrl-inputCalibDBu'), { id: 'inputCalibDBu', label: 'LEVEL', min: -10, max: 24, defaultVal: 12, step: 0.1, unit: 'dBu', compact: true });
  knobs.createStudioDial(document.getElementById('ctrl-widenerWidth'), {
    id: 'widenerWidth', label: 'WIDTH', min: 0, max: 2, defaultVal: 1.1, step: 0.02, compact: true,
    formatValue: (v) => `${Math.round(v * 100)}%`,
  });
  knobs.createStudioDial(document.getElementById('ctrl-widenerSpread'), {
    id: 'widenerSpread', label: 'SPREAD', min: 0, max: 1, defaultVal: 0.15, step: 0.01, compact: true,
    formatValue: (v) => `${Math.round(v * 100)}%`,
  });
  knobs.createStudioDial(document.getElementById('ctrl-masterOutputDb'), { id: 'masterOutputDb', label: 'OUTPUT', min: -36, max: 12, defaultVal: 0, step: 0.1, unit: 'dB' });

  const wirePillToggle = (paramId, btnId) => {
    const btn = document.getElementById(btnId);
    const upd = (v) => btn.classList.toggle('active', v >= 0.5);
    btn.addEventListener('click', () => {
      const next = (state.params[paramId] || 0) >= 0.5 ? 0 : 1;
      upd(next);
      setParam(paramId, next);
    });
    knobs.registerCustom(paramId, upd);
  };

  wirePillToggle('gateEnabled', 'btn-gateEnabled');
  wirePillToggle('calibrateInput', 'btn-calibrateInput');
  wirePillToggle('widenerEnabled', 'btn-widenerEnabled');
  wirePillToggle('tunerMute', 'btn-tunerMute');

  const btnMono = document.getElementById('btn-mode-mono');
  const btnDual = document.getElementById('btn-mode-dual');
  const syncModeRadio = (v) => {
    const dual = v >= 0.5;
    btnMono.classList.toggle('active', !dual);
    btnDual.classList.toggle('active', dual);
  };
  btnMono.addEventListener('click', () => {
    syncModeRadio(0);
    setParam('dualChainEnabled', 0);
    ampViewApi?.refreshLayout();
  });
  btnDual.addEventListener('click', () => {
    syncModeRadio(1);
    setParam('dualChainEnabled', 1);
    ampViewApi?.refreshLayout();
  });
  knobs.registerCustom('dualChainEnabled', syncModeRadio);

  const fxDot = document.getElementById('tab-fx-dot');
  syncFxTabDot = () => {
    if (!fxDot) return;
    const masterOn = (state.params.fxEnabled ?? 1) >= 0.5;
    const anyUnit = (state.params.chorusEnabled ?? 0) >= 0.5
      || (state.params.delayEnabled ?? 0) >= 0.5
      || (state.params.reverbEnabled ?? 1) >= 0.5;
    fxDot.classList.toggle('active', masterOn && anyUnit);
    fxDot.classList.toggle('bypassed', !masterOn);
  };
  knobs.onAfterApply(() => syncFxTabDot());
  syncFxTabDot();

  const tabFx = document.getElementById('tab-fx');
  tabFx?.addEventListener('dblclick', (e) => {
    e.preventDefault();
    const next = (state.params.fxEnabled ?? 1) >= 0.5 ? 0 : 1;
    setParam('fxEnabled', next);
    knobs.applyAll({ fxEnabled: next });
    syncFxTabDot();
  });

  document.querySelectorAll('.chain-icon-btn').forEach((tab) => {
    tab.addEventListener('click', () => {
      const view = tab.dataset.view;
      document.querySelectorAll('.chain-icon-btn').forEach((t) => t.classList.toggle('active', t === tab));
      document.querySelectorAll('.stage-view').forEach((s) => s.classList.toggle('active', s.id === `view-${view}`));
      requestAnimationFrame(() => {
        ampViewApi?.refreshLayout?.();
        pedalsViewApi?.refreshLayout?.();
        fxViewApi?.refreshLayout?.();
        if (view === 'eq') {
          eqViewApi?.refreshLayout?.();
          eqViewApi?.drawEqCurve?.();
        }
      });
    });
  });

  const resSel = document.getElementById('sel-ui-resolution');
  if (resSel) {
    resSel.addEventListener('change', (e) => applyResolutionSelection(e.target.value, true));
    let saved = 'auto';
    try { saved = localStorage.getItem('vf_ui_res') || 'auto'; } catch {}
    applyResolutionSelection(saved, false);
  }
  let resizeRaf = 0;
  const scheduleResizeLayout = () => {
    if (resizeRaf) return;
    resizeRaf = requestAnimationFrame(() => {
      resizeRaf = 0;
      applyResolutionSelection(state.uiResolutionKey, false);
    });
  };
  window.addEventListener('resize', scheduleResizeLayout);
  if (typeof ResizeObserver === 'function') {
    const ro = new ResizeObserver(scheduleResizeLayout);
    ro.observe(document.documentElement);
  }

  const presetSel = document.getElementById('preset-select');
  presetSel.addEventListener('change', (e) => applyPresetById(e.target.value));

  const stepPreset = (delta) => {
    const list = state.presets || [];
    if (!list.length) return;
    const idx = Math.max(0, list.findIndex((p) => p.id === presetSel.value));
    const nextIdx = (idx + delta + list.length) % list.length;
    applyPresetById(list[nextIdx].id);
  };
  document.getElementById('btn-preset-prev').addEventListener('click', () => stepPreset(-1));
  document.getElementById('btn-preset-next').addEventListener('click', () => stepPreset(1));

  const matchCabBtn = document.getElementById('btn-match-cab');
  matchCabBtn.addEventListener('click', () => matchCabBtn.classList.toggle('active'));

  document.getElementById('btn-save-preset').addEventListener('click', async () => {
    const name = window.prompt('Save current ValveForge A2 rig as:', 'Custom Studio Rig');
    if (!name) return;
    const res = await rpc('saveUserPreset', { name });
    if (res.presets) {
      state.presets = res.presets;
      state.activePresetId = res.activePresetId;
      populatePresetsSelect();
    }
  });

  const tunerDrawer = document.getElementById('tuner-drawer');
  const tunerBtn = document.getElementById('btn-toggle-tuner');
  tunerBtn.addEventListener('click', () => {
    const hidden = tunerDrawer.classList.toggle('hidden');
    tunerBtn.classList.toggle('active', !hidden);
  });
  document.getElementById('btn-close-tuner').addEventListener('click', () => {
    tunerDrawer.classList.add('hidden');
    tunerBtn.classList.remove('active');
  });

  document.getElementById('btn-audition-play').addEventListener('click', async () => {
    if (hasRealtimeAudioEngine()) {
      const next = !(state.telemetry?.auditionPlaying);
      const res = await rpc('setAuditionState', {
        playing: next,
        loop: true,
        rawBypass: Boolean(state.telemetry?.auditionRawBypass),
      });
      if (res.telemetry) onTelemetry(res.telemetry);
    } else {
      if (previewPlayer.playing) {
        previewPlayer.stop();
        try {
          const res = await rpc('setAuditionState', { playing: false, loop: true, rawBypass: previewPlayer.rawBypass });
          if (res?.telemetry) state.telemetry = res.telemetry;
        } catch {}
      } else {
        const raw = Boolean(state.telemetry?.auditionRawBypass);
        try {
          const res = await rpc('setAuditionState', { playing: true, loop: true, rawBypass: raw });
          if (res?.telemetry) state.telemetry = res.telemetry;
        } catch {}
        await previewPlayer.fetchAndPlay(raw);
      }
      onTelemetry(ensureTelemetryBase());
    }
  });

  document.getElementById('btn-audition-raw').addEventListener('click', async () => {
    const tel = ensureTelemetryBase();
    const nextRaw = !(tel.auditionRawBypass);
    tel.auditionRawBypass = nextRaw;
    try {
      const res = await rpc('setAuditionState', {
        playing: hasRealtimeAudioEngine() ? Boolean(tel.auditionPlaying) : previewPlayer.playing,
        loop: true,
        rawBypass: nextRaw,
      });
      if (res?.telemetry) onTelemetry(res.telemetry);
      else onTelemetry(tel);
    } catch {
      onTelemetry(tel);
    }
    if (!hasRealtimeAudioEngine() && previewPlayer.playing) {
      await previewPlayer.fetchAndPlay(nextRaw);
      onTelemetry(ensureTelemetryBase());
    }
  });

  document.getElementById('btn-open-vault').addEventListener('click', () => {
    vaultApi.open('ampA', 'local');
  });
}

function setupAudioIoModal() {
  const pillBtn = document.getElementById('btn-open-audio-io');
  const modal = document.getElementById('audio-io-modal');
  if (!pillBtn || !modal) return;
  if (!isWasmRuntime()) {
    pillBtn.classList.add('hidden');
    return;
  }

  pillBtn.classList.remove('hidden');
  const closeBtn = document.getElementById('btn-close-audio-io');
  const toggleBtn = document.getElementById('btn-toggle-guitar-input');
  const refreshBtn = document.getElementById('btn-refresh-audio-devices');
  const selIn = document.getElementById('sel-audio-input');
  const selOut = document.getElementById('sel-audio-output');
  const errBox = document.getElementById('audio-io-error');
  const statusLine = document.getElementById('audio-io-status-line');
  const routeBtns = modal.querySelectorAll('[data-routing]');

  const renderIoState = (io) => {
    pillBtn.classList.toggle('live', Boolean(io.inputEnabled));
    toggleBtn.textContent = io.inputEnabled ? 'MUTE LIVE GUITAR INPUT' : 'ENABLE LIVE GUITAR INPUT';
    toggleBtn.classList.toggle('playing', Boolean(io.inputEnabled));

    routeBtns.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.routing === io.routing);
    });

    if (io.lastError) {
      errBox.textContent = io.lastError;
      errBox.classList.remove('hidden');
    } else {
      errBox.textContent = '';
      errBox.classList.add('hidden');
    }

    if (Array.isArray(io.inputs) && io.inputs.length > 0) {
      const curIn = io.selectedInputId || 'default';
      selIn.innerHTML = `<option value="default">Default System Input</option>` + io.inputs
        .map((d) => `<option value="${d.deviceId}">${d.label}</option>`)
        .join('');
      selIn.value = curIn;
    }

    if (Array.isArray(io.outputs) && io.outputs.length > 0) {
      const curOut = io.selectedOutputId || 'default';
      selOut.innerHTML = `<option value="default">Default Browser Audio Output</option>` + io.outputs
        .map((d) => `<option value="${d.deviceId}">${d.label}</option>`)
        .join('');
      selOut.value = curOut;
      selOut.disabled = !io.sinkIdSupported;
    } else {
      selOut.disabled = !io.sinkIdSupported;
    }

    const srK = `${(Number(io.sampleRate || 48000) / 1000).toFixed(1)} kHz`;
    const lat = io.baseLatencyMs > 0 ? ` · ~${io.baseLatencyMs}ms BASE LATENCY` : '';
    const liveTag = io.inputEnabled ? `LIVE GUITAR ACTIVE (${String(io.routing || 'ch1').toUpperCase()})` : 'LIVE INPUT STANDBY';
    const workletTag = io.workletReady ? 'WASM SIMD128 READY' : 'WORKLET ON FIRST GESTURE';
    statusLine.textContent = `${workletTag} · ${srK}${lat} · ${liveTag}`;
  };

  audioIoApi.onChange(renderIoState);
  renderIoState(audioIoApi.getState());

  pillBtn.addEventListener('click', () => {
    modal.classList.remove('hidden');
    audioIoApi.refreshDevices().catch(() => {});
  });
  closeBtn?.addEventListener('click', () => modal.classList.add('hidden'));
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.add('hidden');
  });

  refreshBtn?.addEventListener('click', () => {
    audioIoApi.refreshDevices().catch(() => {});
  });

  toggleBtn?.addEventListener('click', async () => {
    const cur = audioIoApi.getState();
    try {
      if (cur.inputEnabled) {
        await audioIoApi.disableGuitarInput();
      } else {
        await audioIoApi.enableGuitarInput({ deviceId: selIn.value, routing: cur.routing });
      }
    } catch {}
  });

  selIn?.addEventListener('change', async () => {
    const cur = audioIoApi.getState();
    await audioIoApi.enableGuitarInput({ deviceId: selIn.value, routing: cur.routing }).catch(() => {});
  });

  selOut?.addEventListener('change', () => {
    audioIoApi.setOutputDevice(selOut.value).catch(() => {});
  });

  routeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      audioIoApi.setInputRouting(btn.dataset.routing).catch(() => {});
    });
  });
}

async function init() {
  buildTopUtilityControls();
  setupAudioIoModal();
  ampViewApi = buildAmpView(document.getElementById('view-amp'), ctx);
  pedalsViewApi = buildPedalsView(document.getElementById('view-pedals'), ctx);
  cabsViewApi = buildCabsView(document.getElementById('view-cabs'), ctx);
  eqViewApi = buildEqView(document.getElementById('view-eq'), ctx);
  fxViewApi = buildFxView(document.getElementById('view-fx'), ctx);
  vaultApi = setupVaultModal(ctx);

  const initial = await rpc('getInitialState', {});
  state.params = initial.params || {};
  state.presets = initial.presets || [];
  state.activePresetId = initial.activePresetId || '';
  state.models = initial.models || [];
  state.irs = initial.irs || [];
  state.t3kStatus = initial.t3kStatus || {};
  state.userDefaults = initial.userDefaults || { ampDefaults: [], cabDefaults: [], matchedCabs: {} };
  state.isPreviewServer = hasRealtimeAudioEngine() ? false : Boolean(initial.isPreviewServer);

  populatePresetsSelect();
  cabsViewApi.refreshIrLists(state.irs);
  if (initial.telemetry) onTelemetry(initial.telemetry);
  knobs.applyAll(state.params);
  ampViewApi.syncSelectsFromState();
  ampViewApi.syncDefaultsUi?.();
  cabsViewApi.syncFromParams?.();
  updateMatchCabTooltip();
  knobs.controls.get('cabAMicSync')?.setValue(1);
  knobs.controls.get('cabBMicSync')?.setValue(1);
  eqViewApi.drawEqCurve();

  startMeterAnimationLoop();
  subscribeTelemetry(onTelemetry);
}

init().catch((err) => {
  console.error('ValveForge A2 UI init failed:', err);
});
