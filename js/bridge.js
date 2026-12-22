// Dual-transport bridge: JUCE 8 native WebView backend OR WebAssembly AudioWorklet OR HTTP Preview Server.

import { audioIoApi, isWasmRuntime, subscribeWasmTelemetry, wasmRpc } from './wasmRigBackend.js?v=4c7ab72e63';

const isJuceWebView = () => Boolean(window.__JUCE__ && window.__JUCE__.backend);
const hasRealtimeAudioEngine = () => isJuceWebView() || isWasmRuntime();

let promiseCounter = 0;
const pendingPromises = new Map();
let juceHooked = false;

function ensureJuceHook() {
  if (juceHooked || !isJuceWebView()) return;
  juceHooked = true;
  window.__JUCE__.backend.addEventListener('__juce__complete', ({ promiseId, result }) => {
    const entry = pendingPromises.get(promiseId);
    if (!entry) return;
    pendingPromises.delete(promiseId);
    try {
      entry.resolve(typeof result === 'string' ? JSON.parse(result) : result);
    } catch {
      entry.resolve(result);
    }
  });
}

let latestTelemetry = null;
let previewRpcUnavailable = false;

export function setLatestTelemetry(tel) {
  if (tel) latestTelemetry = { ...tel };
}

export async function rpc(method, args = {}) {
  if (isJuceWebView()) {
    ensureJuceHook();
    return new Promise((resolve, reject) => {
      const promiseId = promiseCounter++;
      pendingPromises.set(promiseId, { resolve, reject });
      window.__JUCE__.backend.emitEvent('__juce__invoke', {
        name: 'rpcCall',
        params: [method, JSON.stringify(args)],
        resultId: promiseId,
      });
    });
  }

  if (isWasmRuntime()) {
    const data = await wasmRpc(method, args);
    if (data && data.telemetry) {
      setLatestTelemetry(data.telemetry);
    }
    return data;
  }

  if (previewRpcUnavailable && method !== 'getInitialState') {
    return { ok: false, fallback: true };
  }

  const argsJson = JSON.stringify(args ?? {});
  let res;
  try {
    if (argsJson.length <= 4096) {
      const qs = `method=${encodeURIComponent(method)}&args=${encodeURIComponent(argsJson)}&_t=${Date.now()}`;
      res = await fetch(`/api/rpc?${qs}`);
    } else {
      res = await fetch('/api/rpc', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ method, args }),
      });
    }
  } catch {
    if (method !== 'getInitialState') previewRpcUnavailable = true;
    return { ok: false, fallback: true };
  }

  if (res.status === 403) {
    if (method !== 'getInitialState') previewRpcUnavailable = true;
    return { ok: false, fallback: true };
  }
  if (!res.ok) {
    throw new Error(`RPC HTTP error ${res.status}`);
  }
  const data = await res.json();
  if (data && data.telemetry) {
    setLatestTelemetry(data.telemetry);
  }
  return data;
}

export function subscribeTelemetry(callback) {
  if (isJuceWebView()) {
    ensureJuceHook();
    window.__JUCE__.backend.addEventListener('meterTelemetry', (payload) => {
      callback(payload);
    });
    return;
  }

  if (isWasmRuntime()) {
    subscribeWasmTelemetry(callback);
    return;
  }

  // Browser preview mode: zero HTTP polling on timer; drive live meters/tube glow
  // locally from WebAudio AnalyserNode only while audition audio is actively playing.
  let wasPlaying = false;
  setInterval(() => {
    const isPlaying = previewPlayer.playing;
    if (!isPlaying && !wasPlaying) return;
    wasPlaying = isPlaying;

    const tel = latestTelemetry ? { ...latestTelemetry } : {};
    if (isPlaying) {
      const levels = previewPlayer.measureLevels();
      tel.auditionPlaying = true;
      tel.inputLevelDb = levels.inDb;
      tel.outputLevelDb = levels.outDb;
      tel.outputPeakDb = levels.peakDb;
      tel.tubeGlowA = levels.glow;
      tel.tubeGlowB = levels.glow * 0.92;
    } else {
      tel.auditionPlaying = false;
      tel.inputLevelDb = -96;
      tel.outputLevelDb = -96;
      tel.outputPeakDb = -96;
      tel.tubeGlowA = 0;
      tel.tubeGlowB = 0;
    }
    callback(tel);
  }, 80);
}

class PreviewAudioPlayer {
  constructor() {
    this.ctx = null;
    this.analyser = null;
    this.source = null;
    this.buffer = null;
    this.playing = false;
    this.rawBypass = false;
    this.timeData = null;
    this.reloadTimer = null;
  }

  async ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 1024;
      this.analyser.connect(this.ctx.destination);
      this.timeData = new Float32Array(this.analyser.fftSize);
    }
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }
  }

  createSynthRiffBuffer(rawBypass) {
    const sr = this.ctx.sampleRate || 48000;
    const dur = 4.0;
    const len = Math.floor(sr * dur);
    const buf = this.ctx.createBuffer(2, len, sr);
    const chL = buf.getChannelData(0);
    const chR = buf.getChannelData(1);

    // 4-bar studio guitar power-chord / arpeggio motif (E2-B2-D3-A2)
    const roots = [82.41, 123.47, 146.83, 110.0];
    let lpL = 0;
    let lpR = 0;
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      const bar = Math.floor(t) % 4;
      const beatT = t - Math.floor(t);
      const env = Math.exp(-beatT * 2.8) * Math.min(1.0, beatT * 120.0);
      const f0 = roots[bar];
      const raw = (
        0.55 * Math.sin(2 * Math.PI * f0 * t) +
        0.35 * Math.sin(2 * Math.PI * f0 * 1.5 * t) +
        0.22 * Math.sin(2 * Math.PI * f0 * 2.0 * t + 0.3) +
        0.10 * Math.sin(2 * Math.PI * f0 * 3.0 * t)
      ) * env;

      if (rawBypass) {
        chL[i] = raw * 0.25;
        chR[i] = raw * 0.25;
      } else {
        const satL = Math.tanh(raw * 3.8);
        const satR = Math.tanh((raw + 0.04 * Math.sin(2 * Math.PI * f0 * 1.003 * t) * env) * 3.8);
        lpL = lpL * 0.82 + satL * 0.18;
        lpR = lpR * 0.80 + satR * 0.20;
        chL[i] = lpL * 0.36;
        chR[i] = lpR * 0.36;
      }
    }
    return buf;
  }

  async fetchAndPlay(rawBypass = false) {
    this.rawBypass = rawBypass;
    await this.ensureContext();
    let decoded = null;
    if (!previewRpcUnavailable) {
      try {
        const url = `/api/render-preview.wav?raw=${rawBypass ? '1' : '0'}&t=${Date.now()}`;
        const res = await fetch(url);
        if (res.ok) {
          const arr = await res.arrayBuffer();
          decoded = await this.ctx.decodeAudioData(arr);
        }
      } catch {
        decoded = null;
      }
    }
    if (!decoded) {
      decoded = this.createSynthRiffBuffer(rawBypass);
    }
    this.stopSourceOnly();
    this.buffer = decoded;
    const src = this.ctx.createBufferSource();
    src.buffer = decoded;
    src.loop = true;
    src.connect(this.analyser);
    src.start(0);
    this.source = src;
    this.playing = true;
    return true;
  }

  stopSourceOnly() {
    if (this.source) {
      try { this.source.stop(); } catch {}
      try { this.source.disconnect(); } catch {}
      this.source = null;
    }
  }

  stop() {
    this.stopSourceOnly();
    this.playing = false;
  }

  scheduleRefreshIfPlaying() {
    if (!this.playing || hasRealtimeAudioEngine()) return;
    if (this.reloadTimer) clearTimeout(this.reloadTimer);
    this.reloadTimer = setTimeout(() => {
      if (this.playing) this.fetchAndPlay(this.rawBypass).catch(() => {});
    }, 240);
  }

  measureLevels() {
    if (!this.analyser || !this.timeData || !this.playing) {
      return { inDb: -96, outDb: -96, peakDb: -96, glow: 0 };
    }
    this.analyser.getFloatTimeDomainData(this.timeData);
    let sumSq = 0;
    let peak = 0;
    for (let i = 0; i < this.timeData.length; i++) {
      const v = Math.abs(this.timeData[i]);
      sumSq += v * v;
      if (v > peak) peak = v;
    }
    const rms = Math.sqrt(sumSq / this.timeData.length);
    const outDb = 20 * Math.log10(Math.max(rms, 1e-5));
    const peakDb = 20 * Math.log10(Math.max(peak, 1e-5));
    const glow = Math.max(0, Math.min(1, rms * 3.5));
    return { inDb: outDb - 4.0, outDb, peakDb, glow };
  }
}

export const previewPlayer = new PreviewAudioPlayer();
export { audioIoApi, hasRealtimeAudioEngine, isJuceWebView, isWasmRuntime };
