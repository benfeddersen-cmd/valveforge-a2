// WebAssembly AudioWorklet DSP Backend + Windows/WebAudio Live Guitar I/O Manager
// Used automatically when served as the static WebAssembly build (index.html meta tag).

import { VH4_CAPTURES, resolveVh4CaptureJs } from './vh4Matrix.js?v=15ad95f552';
import { MTCH_CAPTURES, resolveMtchCaptureJs } from './mtchMatrix.js?v=15ad95f552';
import { SLO_CAPTURES, resolveSloCaptureJs } from './sloMatrix.js?v=15ad95f552';
import { FNDR_CAPTURES, resolveFndrCaptureJs } from './fndrMatrix.js?v=15ad95f552';
import { MORG_CAPTURES, resolveMorgCaptureJs } from './morgMatrix.js?v=15ad95f552';
import { PRS_CAPTURES, resolvePrsCaptureJs } from './prsMatrix.js?v=15ad95f552';
import { PV5150_CAPTURES, resolvePv5150CaptureJs } from './pv5150Matrix.js?v=15ad95f552';
import { EV5153_CAPTURES, resolveEv5153CaptureJs } from './ev5153Matrix.js?v=15ad95f552';
import { TR_CRS_CAPTURES, resolveTrCrsCaptureJs } from './trCrsMatrix.js?v=15ad95f552';
import { TR_SXS_CAPTURES, resolveTrSxsCaptureJs } from './trSxsMatrix.js?v=15ad95f552';
import { TR_OD50_CAPTURES, resolveTrOd50CaptureJs } from './trOd50Matrix.js?v=15ad95f552';
import { TR_TCL_CAPTURES, resolveTrTclCaptureJs } from './trTclMatrix.js?v=15ad95f552';
import { MESA_CAPTURES, resolveMesaCaptureJs } from './mesaMatrix.js?v=15ad95f552';
import { ORNG_CAPTURES, resolveOrngCaptureJs } from './orngMatrix.js?v=15ad95f552';
import { MRSH_JT100_CAPTURES, resolveMrshJt100CaptureJs } from './mrshJt100Matrix.js?v=15ad95f552';
import { MRSH_PLEXI_CAPTURES, resolveMrshPlexiCaptureJs } from './mrshPlexiMatrix.js?v=15ad95f552';
import { MRSH_JC800_CAPTURES, resolveMrshJc800CaptureJs } from './mrshJc800Matrix.js?v=15ad95f552';
import { findMatrixCaptureByPath } from './ampCaptureCatalog.js?v=15ad95f552';

const DEFAULT_PARAMS = {
  inputGainDb: 0.0,
  calibrateInput: 0.0,
  inputCalibDBu: 12.0,
  gateEnabled: 1.0,
  gateThresholdDb: -68.0,
  gateReleaseMs: 85.0,
  tunerEnabled: 1.0,
  tunerMute: 0.0,
  compEnabled: 0.0,
  compSustain: 0.45,
  compAttackMs: 10.0,
  compBlend: 0.75,
  compLevelDb: 0.0,
  pedalNamEnabled: 0.0,
  pedalNamDriveDb: 0.0,
  pedalNamLevelDb: 0.0,
  pedalNamA2Full: 1.0,
  odEnabled: 1.0,
  odDrive: 2.8,
  odTone: 6.0,
  odLevel: 5.8,
  dualChainEnabled: 0.0,
  ampAA2Full: 1.0,
  ampAOversampling: 0.0,
  ampAOutputMode: 0.0,
  ampADriveDb: 1.5,
  ampAEqEnabled: 1.0,
  ampABass: 5.2,
  ampAMid: 5.6,
  ampATreble: 5.5,
  ampAPresence: 5.4,
  ampADepth: 5.2,
  ampAMasterDb: 0.0,
  ampAPan: -0.75,
  ampBA2Full: 1.0,
  ampBOversampling: 0.0,
  ampBOutputMode: 0.0,
  ampBDriveDb: 0.0,
  ampBEqEnabled: 1.0,
  ampBBass: 5.0,
  ampBMid: 5.0,
  ampBTreble: 5.0,
  ampBPresence: 5.0,
  ampBDepth: 5.0,
  ampBMasterDb: 0.0,
  ampBPan: 0.75,
  cabABypass: 0.0,
  cabAEnabled: 1.0,
  cabALowCutHz: 75.0,
  cabAHighCutHz: 9500.0,
  cabADelayMs: 0.0,
  cabAPhaseInvert: 0.0,
  cabAPan: 0.0,
  cabBEnabled: 1.0,
  cabBLowCutHz: 80.0,
  cabBHighCutHz: 9000.0,
  cabBDelayMs: 0.0,
  cabBPhaseInvert: 0.0,
  cabBPan: 0.0,
  cabBlend: 0.25,
  cabSpeakerVariant: 2.0,
  cabMixMode: 0.0,
  cabMic1Model: 1.0,
  cabMic1Position: 0.34,
  cabMic1Distance: 0.0,
  cabMic1LevelDb: 0.0,
  cabMic1RoomSend: 0.0,
  cabMic1RoomLevelDb: -19.5,
  cabMic2Model: 11.0,
  cabMic2Position: 0.38,
  cabMic2Distance: 0.0,
  cabMic2LevelDb: -5.0,
  cabMic2RoomSend: 0.0,
  cabMic2RoomLevelDb: -19.5,
  cabRoomType: 0.0,
  cabResonanceDb: 0.0,
  widenerEnabled: 1.0,
  widenerWidth: 1.10,
  widenerSpread: 0.15,
  fxEnabled: 1.0,
  chorusEnabled: 0.0,
  chorusRateHz: 0.75,
  chorusDepth: 0.45,
  chorusMix: 0.30,
  delayEnabled: 0.0,
  delayTimeMs: 380.0,
  delayFeedback: 0.35,
  delayMix: 0.22,
  delayToneHz: 5200.0,
  delayPingPong: 1.0,
  reverbEnabled: 1.0,
  reverbMode: 1.0,
  reverbDecay: 0.48,
  reverbDamping: 0.40,
  reverbPreDelayMs: 16.0,
  reverbMix: 0.16,
  geqEnabled: 1.0,
  geq80: 0.0,
  geq240: 0.0,
  geq750: 0.0,
  geq2200: 0.0,
  geq6600: 0.0,
  masterOutputDb: 0.0,
  vh4Channel: 2.0,
  vh4ToolMode: 0.0,
  vh4Ch1Bright: 0.0,
  vh4Ch2Bright: 0.0,
  vh4InputLow: 0.0,
  vh4Mute: 0.0,
  vh4Ch1Gain: 2.5,
  vh4Ch1Volume: 6.0,
  vh4Ch1Treble: 5.5,
  vh4Ch1Mid: 5.0,
  vh4Ch1Bass: 5.0,
  vh4Ch2Gain: 6.5,
  vh4Ch2Volume: 5.0,
  vh4Ch2Treble: 6.0,
  vh4Ch2Mid: 5.0,
  vh4Ch2Bass: 3.0,
  vh4Ch3Gain: 5.0,
  vh4Ch3Volume: 5.0,
  vh4Ch3Treble: 6.0,
  vh4Ch3Mid: 5.0,
  vh4Ch3Bass: 4.5,
  vh4Ch4Gain: 6.0,
  vh4Ch4Volume: 4.5,
  vh4Ch4Treble: 6.5,
  vh4Ch4Mid: 5.0,
  vh4Ch4Bass: 4.0,
  vh4Master: 5.0,
  vh4Presence: 6.0,
  vh4Deep: 6.0,
  mtchChannel: 0.0,
  mtchPedalMode: 0.0,
  mtchInputLow: 0.0,
  mtchHalfPower: 0.0,
  mtchMasterBypass: 0.0,
  mtchCh1Volume: 4.0,
  mtchCh1Bass: 1.0,
  mtchCh1Treble: 3.0,
  mtchCh2Volume: 3.0,
  mtchCh2Tone: 6.0,
  mtchCut: 9.0,
  mtchMaster: 6.5,
  sloChannel: 1.0,
  sloCrunch: 1.0,
  sloBright: 1.0,
  sloBoost: 0.0,
  sloNormalPreamp: 7.0,
  sloOverdrivePreamp: 6.0,
  sloBass: 8.0,
  sloMid: 5.5,
  sloTreble: 6.5,
  sloNormalMaster: 6.0,
  sloOverdriveMaster: 4.5,
  sloPresence: 8.0,
  sloDepth: 2.0,
  fndrChannel: 0.0,
  fndrBassman: 0.0,
  fndrVintageVol: 4.5,
  fndrVintageTreble: 9.0,
  fndrVintageBass: 3.0,
  fndrBurnGain1: 6.5,
  fndrBurnGain2: 6.0,
  fndrBurnTreble: 5.5,
  fndrBurnBass: 5.0,
  fndrBurnMid: 5.5,
  fndrBurnVol: 6.0,
  morgTube: 0.0,
  morgBright: 0.0,
  morgPower: 8.0,
  morgCut: 2.0,
  morgVolume: 5.0,
  prsChannel: 1.0,
  prsHalfPower: 0.0,
  prsCleanBoost: 0.0,
  prsLeadOverdrive: 0.0,
  prsPresence: 5.0,
  prsMaster: 5.5,
  prsCleanBass: 5.0,
  prsCleanMid: 5.0,
  prsCleanTreble: 7.5,
  prsCleanVolume: 3.5,
  prsLeadBass: 5.5,
  prsLeadMid: 5.0,
  prsLeadTreble: 6.0,
  prsLeadGain: 6.0,
  pvChannel: 1.0,
  pvBoost: 0.0,
  pvBright: 0.0,
  pvCrunch: 0.0,
  pvInputLow: 0.0,
  pvRhythmPre: 4.0,
  pvLeadPre: 5.5,
  pvLow: 4.0,
  pvMid: 6.0,
  pvHigh: 6.0,
  pvRhythmPost: 6.0,
  pvLeadPost: 3.5,
  pvResonance: 7.0,
  pvPresence: 6.0,
  evhChannel: 2.0,
  evhCh1Gain: 0.2,
  evhCh1Low: 3.0,
  evhCh1Mid: 4.0,
  evhCh1High: 7.0,
  evhCh1Vol: 5.0,
  evhCh1Pres: 6.0,
  evhCh2Gain: 5.0,
  evhCh2Low: 5.0,
  evhCh2Mid: 5.0,
  evhCh2High: 4.0,
  evhCh2Vol: 3.0,
  evhCh2Pres: 3.0,
  evhCh3Gain: 4.0,
  evhCh3Low: 6.0,
  evhCh3Mid: 6.0,
  evhCh3High: 8.0,
  evhCh3Vol: 3.0,
  evhCh3Pres: 6.0,
  evhResonance: 6.0,
  trCrsFet: 0.0,
  trCrsBoost: 0.0,
  trCrsBright: 1.0,
  trCrsMidSw: 0.0,
  trCrsDeepSw: 1.0,
  trCrsEqMode: 1.0,
  trCrsGainStruct: 1.0,
  trCrsBypass: 0.0,
  trCrsFetGain: 6.5,
  trCrsTreble: 6.5,
  trCrsMiddle: 6.0,
  trCrsBass: 3.0,
  trCrsGain: 4.0,
  trCrsMaster: 6.0,
  trCrsRevSend: 0.0,
  trCrsRevReturn: 4.0,
  trCrsContour: 6.0,
  trSxsFet: 0.0,
  trSxsBoost: 0.0,
  trSxsEqMode: 0.0,
  trSxsBright: 0.0,
  trSxsMidSw: 0.0,
  trSxsDeepSw: 1.0,
  trSxsBypass: 0.0,
  trSxsFetLevel: 6.0,
  trSxsGain: 3.5,
  trSxsTreble: 6.0,
  trSxsMiddle: 4.0,
  trSxsBass: 4.0,
  trSxsHighCut: 0.0,
  trSxsLowCut: 0.0,
  trSxsRevSend: 0.0,
  trSxsRevReturn: 4.0,
  trSxsMaster: 8.0,
  trSxsPresence: 0.0,
  trTs1Channel: 1.0,
  trTs1Fet: 0.0,
  trTs1EqMode: 1.0,
  trTs1Bright: 0.0,
  trTs1MidSw: 0.0,
  trTs1DeepSw: 0.0,
  trTs1Bypass: 0.0,
  trTs1FetGain: 5.0,
  trTs1Gain: 6.0,
  trTs1Treble: 8.0,
  trTs1Middle: 7.5,
  trTs1Bass: 3.0,
  trTs1LeadGain: 6.2,
  trTs1LeadMaster: 7.0,
  trTs1Master: 8.0,
  trTs1Presence: 7.0,
  trTclBoost: 0.0,
  trTclBright: 1.0,
  trTclMidSw: 1.0,
  trTclDeepSw: 1.0,
  trTclTreble: 6.0,
  trTclMiddle: 4.0,
  trTclBass: 6.0,
  trTclGain: 6.0,
  trTclMaster: 5.5,
  trTclRevSend: 0.0,
  trTclRevReturn: 4.0,
  trTclPresence: 8.0,
  trStandby: 0.0,
  mesaChannel: 2.0,
  mesaCh1Mode: 0.0,
  mesaCh2Mode: 1.0,
  mesaCh3Mode: 2.0,
  mesaEl34: 0.0,
  mesaCh1Spongy: 0.0,
  mesaCh2Spongy: 0.0,
  mesaCh3Spongy: 0.0,
  mesaBoost: 0.0,
  mesaSoloActive: 0.0,
  mesaOutput: 5.5,
  mesaSolo: 7.0,
  mesaCh1Gain: 2.5,
  mesaCh1Treble: 7.5,
  mesaCh1Mid: 4.5,
  mesaCh1Bass: 2.5,
  mesaCh1Pres: 7.0,
  mesaCh1Master: 6.0,
  mesaCh2Gain: 6.0,
  mesaCh2Treble: 6.5,
  mesaCh2Mid: 4.0,
  mesaCh2Bass: 3.0,
  mesaCh2Pres: 6.5,
  mesaCh2Master: 4.5,
  mesaCh3Gain: 6.0,
  mesaCh3Treble: 5.5,
  mesaCh3Mid: 5.0,
  mesaCh3Bass: 1.5,
  mesaCh3Pres: 3.5,
  mesaCh3Master: 4.0,
  orngChannel: 1.0,
  orngHalfPower: 0.0,
  orngBoost: 0.0,
  orngCleanVol: 5.5,
  orngCleanBass: 4.0,
  orngCleanTreble: 9.0,
  orngDirtyGain: 6.0,
  orngDirtyBass: 3.0,
  orngDirtyMid: 4.5,
  orngDirtyTreble: 8.0,
  orngDirtyVol: 8.0,
  orngReverb: 0.0,
  orngAttenuator: 0.0,
  jtmChannel: 0.0,
  jtmBoost: 0.0,
  jtmPresence: 6.0,
  jtmBass: 2.0,
  jtmMiddle: 8.0,
  jtmTreble: 7.0,
  jtmLoudness1: 6.0,
  jtmLoudness2: 6.0,
  plexiEra: 0.0,
  plexiChannel: 2.0,
  plexiPresence: 5.5,
  plexiBass: 5.0,
  plexiMiddle: 6.5,
  plexiTreble: 6.5,
  plexiVol1: 6.0,
  plexiVol2: 5.5,
  jcmInput: 1.0,
  jcmBoost: 0.0,
  jcmPresence: 4.0,
  jcmBass: 4.0,
  jcmMiddle: 6.0,
  jcmTreble: 6.0,
  jcmMaster: 6.0,
  jcmPreamp: 6.5,
};

const USER_PRESETS_KEY = 'valveforge_a2_user_presets_v1';
const USER_DEFAULTS_KEY = 'valveforge_a2_user_defaults_v1';
const AUDIO_IO_PREFS_KEY = 'valveforge_a2_audio_io_v1';
let rigLoadSeq = 0;
let userDefaultsCache = null;

const state = {
  initialized: false,
  models: [],
  irs: [],
  presets: [],
  activePresetId: '01-morgan-ac20-twilight',
  skinMode: 'auto',
  effectiveSkin: 'morgan_ac20',
  params: { ...DEFAULT_PARAMS },
  paramSpecs: [],
  telemetry: {
    inputLevelDb: -96,
    outputLevelDb: -96,
    outputPeakDb: -96,
    gateReductionDb: 0,
    compReductionDb: 0,
    tubeGlowA: 0,
    tubeGlowB: 0,
    tuner: { valid: false, frequencyHz: 0, cents: 0, midiNote: -1, noteName: '--' },
    ampA: { loaded: false, path: '', name: '', a2Full: true, slimmable: true },
    ampB: { loaded: false, path: '', name: '', a2Full: true, slimmable: true },
    pedal: { loaded: false, path: '', name: '', a2Full: true, slimmable: false },
    cabA: { loaded: false, path: '', name: '' },
    cabB: { loaded: false, path: '', name: '' },
    skinMode: 'auto',
    effectiveSkin: 'morgan_ac20',
    auditionPlaying: false,
    auditionLoop: true,
    auditionRawBypass: false,
    auditionProgress: 0,
    auditionDurationSec: 0,
  },
  t3kStatus: {
    connected: false,
    username: '',
    hasPublishableKey: false,
    publishableKeyMasked: '',
    sourceLabel: 'Browser Local Vault (Drag & Drop .NAM / .WAV)',
  },
};

const telemetryListeners = new Set();
const audioIoListeners = new Set();

const fetchedBytesCache = new Map(); // fetchUrl -> Uint8Array
const vfsLoadedSet = new Set();      // vfsPath written in worklet MEMFS
let vh4BankPromise = null;
let lastMirroredVh4Idx = -1;
let mtchBankPromise = null;
let lastMirroredMtchIdx = -1;
let sloBankPromise = null;
let lastMirroredSloIdx = -1;
let fndrBankPromise = null;
let lastMirroredFndrIdx = -1;
let morgBankPromise = null;
let lastMirroredMorgIdx = -1;
let prsBankPromise = null;
let lastMirroredPrsIdx = -1;
let pv5150BankPromise = null;
let lastMirroredPv5150Idx = -1;
let ev5153BankPromise = null;
let lastMirroredEv5153Idx = -1;
let trCrsBankPromise = null;
let lastMirroredTrCrsIdx = -1;
let trSxsBankPromise = null;
let lastMirroredTrSxsIdx = -1;
let trOd50BankPromise = null;
let lastMirroredTrOd50Idx = -1;
let trTclBankPromise = null;
let lastMirroredTrTclIdx = -1;
let mesaBankPromise = null;
let lastMirroredMesaIdx = -1;
let orngBankPromise = null;
let lastMirroredOrngIdx = -1;
let mrshJt100BankPromise = null;
let lastMirroredMrshJt100Idx = -1;
let mrshPlexiBankPromise = null;
let lastMirroredMrshPlexiIdx = -1;
let mrshJc800BankPromise = null;
let lastMirroredMrshJc800Idx = -1;

function setMirroredIdxForSkin(skin, idx) {
  switch (skin) {
    case 'diezel_vh4': lastMirroredVh4Idx = idx; break;
    case 'matchless_ac30': lastMirroredMtchIdx = idx; break;
    case 'soldano_slo100': lastMirroredSloIdx = idx; break;
    case 'fender_supersonic': lastMirroredFndrIdx = idx; break;
    case 'morgan_ac20': lastMirroredMorgIdx = idx; break;
    case 'prs_mt15': lastMirroredPrsIdx = idx; break;
    case 'peavey_5150': lastMirroredPv5150Idx = idx; break;
    case 'evh_5150iii_stealth': lastMirroredEv5153Idx = idx; break;
    case 'tworock_classic': lastMirroredTrCrsIdx = idx; break;
    case 'tworock_sss': lastMirroredTrSxsIdx = idx; break;
    case 'tworock_ts1': lastMirroredTrOd50Idx = idx; break;
    case 'tworock_trad_clean': lastMirroredTrTclIdx = idx; break;
    case 'mesa_rectifier_revc': lastMirroredMesaIdx = idx; break;
    case 'orange_or100': lastMirroredOrngIdx = idx; break;
    case 'marshall_jtm100': lastMirroredMrshJt100Idx = idx; break;
    case 'marshall_plexi_purple': lastMirroredMrshPlexiIdx = idx; break;
    case 'marshall_jcm800': lastMirroredMrshJc800Idx = idx; break;
    default: break;
  }
}

let wasmBinaryPromise = null;
let workletScriptPromise = null;
const preloadedSprites = [];

const PRELOAD_SPRITE_URLS = [
  'assets/amps/diezel_vh4.webp?v=15ad95f552',
  'assets/amps/evh_5150iii_stealth.webp?v=15ad95f552',
  'assets/amps/fender_deluxe.webp?v=15ad95f552',
  'assets/amps/fender_supersonic.webp?v=15ad95f552',
  'assets/amps/marshall_jcm800.webp?v=15ad95f552',
  'assets/amps/marshall_jmp.webp?v=15ad95f552',
  'assets/amps/marshall_jtm100.webp?v=15ad95f552',
  'assets/amps/marshall_plexi_purple.webp?v=15ad95f552',
  'assets/amps/matchless_ac30.webp?v=15ad95f552',
  'assets/amps/mesa_rectifier_revc.webp?v=15ad95f552',
  'assets/amps/morgan_ac20.webp?v=15ad95f552',
  'assets/amps/orange_or100.webp?v=15ad95f552',
  'assets/amps/peavey_5150.webp?v=15ad95f552',
  'assets/amps/prs_mt15.webp?v=15ad95f552',
  'assets/amps/soldano_slo100.webp?v=15ad95f552',
  'assets/amps/tworock_classic.webp?v=15ad95f552',
  'assets/amps/tworock_sss.webp?v=15ad95f552',
  'assets/amps/tworock_ts1.webp?v=15ad95f552',
  'assets/amps/tworock_trad_clean.webp?v=15ad95f552',
  'assets/amp_heads/diezel_vh4_head.webp?v=15ad95f552',
  'assets/amp_heads/evh_5150iii_stealth_head.webp?v=15ad95f552',
  'assets/amp_heads/fender_deluxe_head.webp?v=15ad95f552',
  'assets/amp_heads/fender_supersonic_head.webp?v=15ad95f552',
  'assets/amp_heads/marshall_jcm800_head.webp?v=15ad95f552',
  'assets/amp_heads/marshall_jmp_head.webp?v=15ad95f552',
  'assets/amp_heads/marshall_jtm100_head.webp?v=15ad95f552',
  'assets/amp_heads/marshall_plexi_purple_head.webp?v=15ad95f552',
  'assets/amp_heads/matchless_ac30_head.webp?v=15ad95f552',
  'assets/amp_heads/mesa_rectifier_revc_head.webp?v=15ad95f552',
  'assets/amp_heads/morgan_ac20_head.webp?v=15ad95f552',
  'assets/amp_heads/orange_or100_head.webp?v=15ad95f552',
  'assets/amp_heads/peavey_5150_head.webp?v=15ad95f552',
  'assets/amp_heads/prs_mt15_head.webp?v=15ad95f552',
  'assets/amp_heads/soldano_slo100_head.webp?v=15ad95f552',
  'assets/amp_heads/tworock_classic_head.webp?v=15ad95f552',
  'assets/amp_heads/tworock_sss_head.webp?v=15ad95f552',
  'assets/amp_heads/tworock_ts1_head.webp?v=15ad95f552',
  'assets/amp_heads/tworock_trad_clean_head.webp?v=15ad95f552',
  'assets/cabs/cab_boutique_weave.webp?v=15ad95f552',
  'assets/cabs/cab_fender_silver.webp?v=15ad95f552',
  'assets/cabs/cab_highgain_4x12.webp?v=15ad95f552',
  'assets/cabs/cab_marshall_4x12.webp?v=15ad95f552',
  'assets/cabs/cab_orange_ppc412.webp?v=15ad95f552',
  'assets/cabs/ya_ftwn_212.webp?v=15ad95f552',
  'assets/cabs/ya_vx15_112.webp?v=15ad95f552',
  'assets/cabs/ya_vx30_212.webp?v=15ad95f552',
  'assets/cabs/ya_mtch_212.webp?v=15ad95f552',
  'assets/cabs/ya_york_212.webp?v=15ad95f552',
  'assets/cabs/ya_mes_212.webp?v=15ad95f552',
  'assets/cabs/ya_mrsh_412_mv30.webp?v=15ad95f552',
  'assets/cabs/ya_mrsh_412_t75.webp?v=15ad95f552',
  'assets/cabs/ya_fdmn_412.webp?v=15ad95f552',
  'assets/cabs/ya_5153_412.webp?v=15ad95f552',
  'assets/cabs/ya_vh_412.webp?v=15ad95f552',
  'assets/cabs/ya_mes_412.webp?v=15ad95f552',
  'assets/cabs/ya_orng_412.webp?v=15ad95f552',
  'assets/hw/cable_plug_left.webp?v=15ad95f552',
  'assets/hw/cable_plug_right.webp?v=15ad95f552',
  'assets/hw/fader_cap.webp?v=15ad95f552',
  'assets/hw/footswitch_3pdt.webp?v=15ad95f552',
  'assets/hw/jack_socket.webp?v=15ad95f552',
  'assets/hw/jewel_amber.webp?v=15ad95f552',
  'assets/hw/jewel_blue.webp?v=15ad95f552',
  'assets/hw/jewel_red.webp?v=15ad95f552',
  'assets/hw/jumper_patch_loop.webp?v=15ad95f552',
  'assets/hw/led_amber_off.webp?v=15ad95f552',
  'assets/hw/led_amber_on.webp?v=15ad95f552',
  'assets/hw/led_green_off.webp?v=15ad95f552',
  'assets/hw/led_green_on.webp?v=15ad95f552',
  'assets/hw/led_red_off.webp?v=15ad95f552',
  'assets/hw/led_red_on.webp?v=15ad95f552',
  'assets/hw/mics/mic_dyn_57.webp?v=15ad95f552',
  'assets/hw/mics/mic_dyn_58.webp?v=15ad95f552',
  'assets/hw/mics/mic_dyn_sm7.webp?v=15ad95f552',
  'assets/hw/mics/mic_dyn_421.webp?v=15ad95f552',
  'assets/hw/mics/mic_dyn_906.webp?v=15ad95f552',
  'assets/hw/mics/mic_rib_121.webp?v=15ad95f552',
  'assets/hw/mics/mic_rib_160.webp?v=15ad95f552',
  'assets/hw/mics/mic_rib_n22.webp?v=15ad95f552',
  'assets/hw/mics/mic_cnd_u47.webp?v=15ad95f552',
  'assets/hw/mics/mic_cnd_414.webp?v=15ad95f552',
  'assets/hw/mics/mic_cnd_184.webp?v=15ad95f552',
  'assets/hw/rocker_amber_off.webp?v=15ad95f552',
  'assets/hw/rocker_amber_on.webp?v=15ad95f552',
  'assets/hw/rocker_black_off.webp?v=15ad95f552',
  'assets/hw/rocker_black_on.webp?v=15ad95f552',
  'assets/hw/rocker_red_off.webp?v=15ad95f552',
  'assets/hw/rocker_red_on.webp?v=15ad95f552',
  'assets/hw/toggle_down.webp?v=15ad95f552',
  'assets/hw/toggle_up.webp?v=15ad95f552',
  'assets/hw/vh4_btn_amber.webp?v=15ad95f552',
  'assets/hw/vh4_btn_blue.webp?v=15ad95f552',
  'assets/hw/vh4_btn_green.webp?v=15ad95f552',
  'assets/hw/vh4_btn_off.webp?v=15ad95f552',
  'assets/hw/vh4_btn_red.webp?v=15ad95f552',
  'assets/knobs/chicken_black.webp?v=15ad95f552',
  'assets/knobs/chicken_cream.webp?v=15ad95f552',
  'assets/knobs/diezel_pointer.webp?v=15ad95f552',
  'assets/knobs/fender_black_radio.webp?v=15ad95f552',
  'assets/knobs/fender_skirted.webp?v=15ad95f552',
  'assets/knobs/fender_ss22_ivory.webp?v=15ad95f552',
  'assets/knobs/ivory_radio.webp?v=15ad95f552',
  'assets/knobs/knurled_chrome.webp?v=15ad95f552',
  'assets/knobs/marshall_gold.webp?v=15ad95f552',
  'assets/knobs/marshall_silver.webp?v=15ad95f552',
  'assets/knobs/matchless_cream.webp?v=15ad95f552',
  'assets/knobs/mesa_chrome_dome.webp?v=15ad95f552',
  'assets/knobs/morgan_chicken_white.webp?v=15ad95f552',
  'assets/knobs/orange_rv_black.webp?v=15ad95f552',
  'assets/knobs/prs_mt15_black.webp?v=15ad95f552',
  'assets/knobs/pv_evh_chicken.webp?v=15ad95f552',
  'assets/knobs/soldano_fluted.webp?v=15ad95f552',
  'assets/knobs/soldano_silver_cap.webp?v=15ad95f552',
  'assets/knobs/tworock_silver.webp?v=15ad95f552',
  'assets/stages/eq_rack_scene.webp?v=15ad95f552',
  'assets/stages/fx_rack_bay_scene.webp?v=15ad95f552',
  'assets/stages/pedalboard_wired_scene.webp?v=15ad95f552',
];

let audioCtx = null;
let workletNode = null;
let workletInitPromise = null;
let nextCmdId = 1;
const pendingCmds = new Map();

// WebAudio live input routing nodes
let mediaStream = null;
let sourceNode = null;
let splitterNode = null;
let mergerNode = null;
let auditionWavLoaded = false;
let auditionState = { playing: false, loop: true, rawBypass: false };

const ioState = {
  inputEnabled: false,
  routing: 'ch1', // 'ch1' | 'ch2' | 'stereo'
  selectedInputId: 'default',
  selectedOutputId: 'default',
  inputs: [],
  outputs: [],
  sampleRate: 48000,
  baseLatencyMs: 0,
  outputLatencyMs: 0,
  permissionState: 'idle',
  workletReady: false,
  lastError: '',
  sinkIdSupported: false,
};

try {
  const savedIo = JSON.parse(localStorage.getItem(AUDIO_IO_PREFS_KEY) || 'null');
  if (savedIo && typeof savedIo === 'object') {
    if (savedIo.routing) ioState.routing = savedIo.routing;
    if (savedIo.selectedInputId) ioState.selectedInputId = savedIo.selectedInputId;
    if (savedIo.selectedOutputId) ioState.selectedOutputId = savedIo.selectedOutputId;
  }
} catch {}

function saveIoPrefs() {
  try {
    localStorage.setItem(AUDIO_IO_PREFS_KEY, JSON.stringify({
      routing: ioState.routing,
      selectedInputId: ioState.selectedInputId,
      selectedOutputId: ioState.selectedOutputId,
    }));
  } catch {}
}

function emitTelemetry(tel) {
  if (!tel || typeof tel !== 'object') return;
  state.telemetry = { ...state.telemetry, ...tel };
  if (typeof tel.effectiveSkin === 'string' && tel.effectiveSkin) {
    state.effectiveSkin = tel.effectiveSkin;
  }
  if (typeof tel.skinMode === 'string' && tel.skinMode) {
    state.skinMode = tel.skinMode;
  }
  for (const cb of telemetryListeners) {
    try { cb(state.telemetry); } catch {}
  }
}

function emitIoChange() {
  if (audioCtx) {
    ioState.sampleRate = audioCtx.sampleRate || 48000;
    ioState.baseLatencyMs = Math.round(((audioCtx.baseLatency || 0) * 1000) * 10) / 10;
    ioState.outputLatencyMs = Math.round(((audioCtx.outputLatency || 0) * 1000) * 10) / 10;
    ioState.sinkIdSupported = typeof audioCtx.setSinkId === 'function';
  } else {
    ioState.sinkIdSupported = typeof AudioContext !== 'undefined' && typeof AudioContext.prototype.setSinkId === 'function';
  }
  for (const cb of audioIoListeners) {
    try { cb({ ...ioState }); } catch {}
  }
}

export function isWasmRuntime() {
  if (typeof window !== 'undefined' && window.__JUCE__) return false;
  if (typeof window !== 'undefined' && window.__VALVEFORGE_WASM_MODE__) return true;
  if (typeof document !== 'undefined') {
    const meta = document.querySelector('meta[name="valveforge-runtime"]');
    if (meta && meta.getAttribute('content') === 'wasm') return true;
  }
  if (typeof location !== 'undefined' && new URLSearchParams(location.search).get('wasm') === '1') {
    return true;
  }
  return false;
}

function sanitizeFilename(name) {
  return String(name || 'upload.bin').replace(/[^a-zA-Z0-9._-]+/g, '_');
}

function findModel(idOrFileOrPath) {
  if (!idOrFileOrPath) return null;
  let q = String(idOrFileOrPath);
  if (q === 'orange-rockerverb' || q === 'orange_rockerverb' || q === 'orange-or30' || q === 'orange_or30' || q === 'orange-or30.nam') q = 'orange-or100';
  if (q === 'marshall-jmp' || q === 'marshall_jmp' || q === 'marshall-jmp.nam') q = 'marshall-plexi-purple';
  return state.models.find(
    (m) => m.fullPath === q || m.file === q || m.id === q || m.skin === q || (m.fullPath && q.endsWith('/' + m.file)),
  ) || null;
}

function findIr(idOrFileOrPath) {
  if (!idOrFileOrPath) return null;
  const q = String(idOrFileOrPath);
  return state.irs.find(
    (x) => x.fullPath === q || x.file === q || x.id === q || (x.fullPath && q.endsWith('/' + x.file)),
  ) || null;
}

function loadUserPresets() {
  try {
    const raw = JSON.parse(localStorage.getItem(USER_PRESETS_KEY) || '[]');
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function writeUserPresets(list) {
  try {
    localStorage.setItem(USER_PRESETS_KEY, JSON.stringify(list));
  } catch {}
}

const AMP_SHARED_PARAM_IDS = new Set([
  'ampAA2Full', 'ampAOversampling', 'ampAOutputMode', 'ampADriveDb',
  'ampAEqEnabled', 'ampABass', 'ampAMid', 'ampATreble', 'ampAPresence',
  'ampADepth', 'ampAMasterDb', 'ampAPan',
]);

const CAB_DEFAULT_PARAM_IDS = [
  'cabABypass', 'cabAEnabled', 'cabALowCutHz', 'cabAHighCutHz', 'cabADelayMs', 'cabAPhaseInvert', 'cabAPan',
  'cabBEnabled', 'cabBLowCutHz', 'cabBHighCutHz', 'cabBDelayMs', 'cabBPhaseInvert', 'cabBPan', 'cabBlend',
  'cabSpeakerVariant', 'cabMixMode',
  'cabMic1Model', 'cabMic1Position', 'cabMic1Distance', 'cabMic1LevelDb', 'cabMic1RoomSend', 'cabMic1RoomLevelDb',
  'cabMic2Model', 'cabMic2Position', 'cabMic2Distance', 'cabMic2LevelDb', 'cabMic2RoomSend', 'cabMic2RoomLevelDb',
  'cabRoomType', 'cabResonanceDb',
];

function normalizeAmpSkin(skinOrModelId) {
  const s = String(skinOrModelId || '').trim().toLowerCase();
  if (!s) return 'morgan_ac20';
  if (s === 'orange-rockerverb' || s === 'orange_rockerverb' || s === 'orange-or30' || s === 'orange_or30' ||
      s === 'orange-or100' || s === 'orange_or100' || s === 'orange-rockerverb-100') return 'orange_or100';
  if (s === 'marshall-jmp' || s === 'marshall_jmp' || s === 'marshall-plexi-purple' || s === 'marshall_plexi_purple') return 'marshall_plexi_purple';
  if (s === 'marshall-jtm100' || s === 'marshall_jtm100') return 'marshall_jtm100';
  if (s === 'marshall-jcm800' || s === 'marshall_jcm800') return 'marshall_jcm800';
  if (s === 'tworock-classic-reverb' || s === 'tworock_classic') return 'tworock_classic';
  if (s === 'tworock-sss' || s === 'tworock_sss') return 'tworock_sss';
  if (s === 'tworock-ts1' || s === 'tworock_ts1') return 'tworock_ts1';
  if (s === 'tworock-trad-clean' || s === 'tworock_trad_clean') return 'tworock_trad_clean';
  if (s === 'morgan-ac20' || s === 'morgan_ac20') return 'morgan_ac20';
  if (s === 'matchless-ac30' || s === 'matchless_ac30') return 'matchless_ac30';
  if (s === 'fender-supersonic' || s === 'fender_supersonic') return 'fender_supersonic';
  if (s === 'fender-deluxe' || s === 'fender_deluxe' || s === 'fender-deluxe-64') return 'fender_deluxe';
  if (s === 'prs-mt15' || s === 'prs_mt15') return 'prs_mt15';
  if (s === 'peavey-5150' || s === 'peavey_5150') return 'peavey_5150';
  if (s === 'evh-5150iii-stealth' || s === 'evh_5150iii_stealth') return 'evh_5150iii_stealth';
  if (s === 'soldano-slo100' || s === 'soldano-slo-100' || s === 'soldano_slo100') return 'soldano_slo100';
  if (s === 'diezel-vh4' || s === 'diezel_vh4') return 'diezel_vh4';
  if (s === 'mesa-rectifier-revc' || s === 'mesa-dual-rectifier-revc' || s === 'mesa_rectifier_revc') return 'mesa_rectifier_revc';
  return s.replace(/-/g, '_');
}

function normalizeCabKey(pathOrFileOrId) {
  if (!pathOrFileOrId) return '';
  let base = String(pathOrFileOrId);
  const slash = Math.max(base.lastIndexOf('/'), base.lastIndexOf('\\'));
  if (slash >= 0) base = base.slice(slash + 1);
  base = base.toLowerCase();
  if (base.startsWith('ya-') && !base.endsWith('.vfcab')) base += '.vfcab';
  return base;
}

function matrixSubdirForSkinJs(skin) {
  switch (skin) {
    case 'diezel_vh4': return '/vh4/';
    case 'matchless_ac30': return '/mtch/';
    case 'soldano_slo100': return '/slo/';
    case 'fender_supersonic': return '/fndr/';
    case 'morgan_ac20': return '/morg/';
    case 'prs_mt15': return '/prs/';
    case 'peavey_5150': return '/pv5150/';
    case 'evh_5150iii_stealth': return '/ev5153/';
    case 'tworock_classic': return '/trcrs/';
    case 'tworock_sss': return '/trsxs/';
    case 'tworock_ts1': return '/trod50/';
    case 'tworock_trad_clean': return '/trtcl/';
    case 'mesa_rectifier_revc': return '/mesdrec/';
    case 'orange_or100': return '/orngrv/';
    case 'marshall_jtm100': return '/mrshjt100/';
    case 'marshall_plexi_purple': return '/mrshplexi/';
    case 'marshall_jcm800': return '/mrshjc800/';
    default: return '';
  }
}

function isAmpParamForSkin(paramId, skin) {
  if (AMP_SHARED_PARAM_IDS.has(paramId)) return true;
  const s = normalizeAmpSkin(skin);
  switch (s) {
    case 'diezel_vh4': return paramId.startsWith('vh4');
    case 'matchless_ac30': return paramId.startsWith('mtch');
    case 'soldano_slo100': return paramId.startsWith('slo');
    case 'fender_supersonic': return paramId.startsWith('fndr');
    case 'morgan_ac20': return paramId.startsWith('morg');
    case 'prs_mt15': return paramId.startsWith('prs');
    case 'peavey_5150': return paramId.startsWith('pv');
    case 'evh_5150iii_stealth': return paramId.startsWith('evh');
    case 'tworock_classic': return paramId.startsWith('trCrs') || paramId === 'trStandby';
    case 'tworock_sss': return paramId.startsWith('trSxs') || paramId === 'trStandby';
    case 'tworock_ts1': return paramId.startsWith('trTs1') || paramId === 'trStandby';
    case 'tworock_trad_clean': return paramId.startsWith('trTcl') || paramId === 'trStandby';
    case 'mesa_rectifier_revc': return paramId.startsWith('mesa');
    case 'orange_or100': return paramId.startsWith('orng');
    case 'marshall_jtm100': return paramId.startsWith('jtm');
    case 'marshall_plexi_purple': return paramId.startsWith('plexi');
    case 'marshall_jcm800': return paramId.startsWith('jcm');
    default: return false;
  }
}

function loadUserDefaults() {
  if (userDefaultsCache) return userDefaultsCache;
  const empty = { version: 1, ampDefaults: {}, cabDefaults: {}, matchedCabs: {} };
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = JSON.parse(localStorage.getItem(USER_DEFAULTS_KEY) || 'null');
      if (raw && typeof raw === 'object') {
        userDefaultsCache = {
          version: 1,
          ampDefaults: (raw.ampDefaults && typeof raw.ampDefaults === 'object') ? raw.ampDefaults : {},
          cabDefaults: (raw.cabDefaults && typeof raw.cabDefaults === 'object') ? raw.cabDefaults : {},
          matchedCabs: (raw.matchedCabs && typeof raw.matchedCabs === 'object') ? raw.matchedCabs : {},
        };
        return userDefaultsCache;
      }
    }
  } catch {}
  userDefaultsCache = empty;
  return userDefaultsCache;
}

function writeUserDefaults(data) {
  userDefaultsCache = data;
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(USER_DEFAULTS_KEY, JSON.stringify(data));
    }
  } catch {}
}

function getUserDefaultsSummary() {
  const d = loadUserDefaults();
  return {
    ampDefaults: Object.keys(d.ampDefaults || {}),
    cabDefaults: Object.keys(d.cabDefaults || {}),
    matchedCabs: { ...(d.matchedCabs || {}) },
  };
}

function toPortableCabRefJs(cabPathOrFile) {
  if (!cabPathOrFile) return '';
  const key = normalizeCabKey(cabPathOrFile);
  const bundled = state.irs.find((x) => x.isBundled && normalizeCabKey(x.file) === key);
  if (bundled) return bundled.file;
  if (!String(cabPathOrFile).includes('/') && !String(cabPathOrFile).includes('\\')) return key;
  return String(cabPathOrFile);
}

function resetAmpParamsToFactoryJs(skin) {
  const s = normalizeAmpSkin(skin);
  const patch = {};
  for (const [k, v] of Object.entries(DEFAULT_PARAMS)) {
    if (isAmpParamForSkin(k, s)) {
      state.params[k] = v;
      patch[k] = v;
    }
  }
  for (const rk of ['orngReverb', 'trCrsRevSend', 'trSxsRevSend', 'trTclRevSend', 'trStandby']) {
    state.params[rk] = 0.0;
    patch[rk] = 0.0;
  }
  return patch;
}

function resetCabParamsToFactoryJs() {
  const patch = {};
  for (const k of CAB_DEFAULT_PARAM_IDS) {
    if (k in DEFAULT_PARAMS) {
      state.params[k] = DEFAULT_PARAMS[k];
      patch[k] = DEFAULT_PARAMS[k];
    }
  }
  return patch;
}

function applyAmpDefaultToStateJs(skin, patchTarget = {}) {
  const s = normalizeAmpSkin(skin);
  const entry = loadUserDefaults().ampDefaults?.[s];
  if (!entry || typeof entry !== 'object') {
    return { applied: false, customModelPath: '', patch: patchTarget };
  }
  if (entry.params && typeof entry.params === 'object') {
    for (const [k, v] of Object.entries(entry.params)) {
      if (isAmpParamForSkin(k, s) && k in DEFAULT_PARAMS) {
        const num = typeof v === 'boolean' ? (v ? 1.0 : 0.0) : Number(v);
        if (Number.isFinite(num)) {
          state.params[k] = num;
          patchTarget[k] = num;
        }
      }
    }
  }
  return {
    applied: true,
    customModelPath: typeof entry.customModelPath === 'string' ? entry.customModelPath : '',
    patch: patchTarget,
  };
}

function applyCabDefaultToStateJs(cabPathOrKey, patchTarget = {}) {
  const key = normalizeCabKey(cabPathOrKey);
  const entry = key ? loadUserDefaults().cabDefaults?.[key] : null;
  if (!entry || typeof entry !== 'object') {
    return { applied: false, patch: patchTarget };
  }
  if (entry.params && typeof entry.params === 'object') {
    for (const [k, v] of Object.entries(entry.params)) {
      if (CAB_DEFAULT_PARAM_IDS.includes(k) && k in DEFAULT_PARAMS) {
        const num = typeof v === 'boolean' ? (v ? 1.0 : 0.0) : Number(v);
        if (Number.isFinite(num)) {
          state.params[k] = num;
          patchTarget[k] = num;
        }
      }
    }
  }
  return { applied: true, patch: patchTarget };
}

function resolveMatchedCabForSkinJs(skin, factoryDefaultIr) {
  const s = normalizeAmpSkin(skin);
  const custom = loadUserDefaults().matchedCabs?.[s];
  if (custom && typeof custom === 'string' && findIr(custom)) {
    return custom;
  }
  return factoryDefaultIr || '';
}

function getFactoryModelForSkinJs(skin) {
  const s = normalizeAmpSkin(skin);
  return state.models.find((m) => m.isArchetype && normalizeAmpSkin(m.skin) === s)
    || state.models.find((m) => normalizeAmpSkin(m.skin) === s)
    || null;
}

function getFactoryDefaultIrForSkinJs(skin) {
  return getFactoryModelForSkinJs(skin)?.defaultIr || '';
}

function resolveDynamicCaptureForSkinJs(skin, params, prevIdx = -1) {
  switch (normalizeAmpSkin(skin)) {
    case 'diezel_vh4': return { subdir: 'vh4', label: 'Diezel VH4', arch: 'SlimmableContainer', slim: true, cap: resolveVh4CaptureJs(params, prevIdx) };
    case 'matchless_ac30': return { subdir: 'mtch', label: 'Matchless HC-30', arch: 'SlimmableContainer', slim: true, cap: resolveMtchCaptureJs(params, prevIdx) };
    case 'soldano_slo100': return { subdir: 'slo', label: 'Soldano SLO-100', arch: 'SlimmableContainer', slim: true, cap: resolveSloCaptureJs(params, prevIdx) };
    case 'fender_supersonic': return { subdir: 'fndr', label: 'Fender Super-Sonic 60', arch: 'SlimmableContainer', slim: true, cap: resolveFndrCaptureJs(params, prevIdx) };
    case 'morgan_ac20': return { subdir: 'morg', label: 'Morgan AC20 Deluxe', arch: 'SlimmableContainer', slim: true, cap: resolveMorgCaptureJs(params, prevIdx) };
    case 'prs_mt15': return { subdir: 'prs', label: 'PRS MT 15', arch: 'SlimmableContainer', slim: true, cap: resolvePrsCaptureJs(params, prevIdx) };
    case 'peavey_5150': return { subdir: 'pv5150', label: 'Peavey 5150', arch: 'SlimmableContainer', slim: true, cap: resolvePv5150CaptureJs(params, prevIdx) };
    case 'evh_5150iii_stealth': return { subdir: 'ev5153', label: 'EVH 5150III Stealth', arch: 'SlimmableContainer', slim: true, cap: resolveEv5153CaptureJs(params, prevIdx) };
    case 'tworock_classic': return { subdir: 'trcrs', label: 'Two-Rock Classic Reverb', arch: 'WaveNet', slim: false, cap: resolveTrCrsCaptureJs(params, prevIdx) };
    case 'tworock_sss': return { subdir: 'trsxs', label: 'Two-Rock Silver Sterling', arch: 'SlimmableContainer', slim: true, cap: resolveTrSxsCaptureJs(params, prevIdx) };
    case 'tworock_ts1': return { subdir: 'trod50', label: 'Two-Rock TS1', arch: 'WaveNet', slim: false, cap: resolveTrOd50CaptureJs(params, prevIdx) };
    case 'tworock_trad_clean': return { subdir: 'trtcl', label: 'Two-Rock Traditional Clean', arch: 'WaveNet', slim: false, cap: resolveTrTclCaptureJs(params, prevIdx) };
    case 'mesa_rectifier_revc': return { subdir: 'mesdrec', label: 'Mesa Dual Rectifier', arch: 'SlimmableContainer', slim: true, cap: resolveMesaCaptureJs(params, prevIdx) };
    case 'orange_or100': return { subdir: 'orngrv', label: 'Orange Rockerverb 100', arch: 'WaveNet', slim: false, cap: resolveOrngCaptureJs(params, prevIdx) };
    case 'marshall_jtm100': return { subdir: 'mrshjt100', label: 'Marshall JTM 45/100', arch: 'SlimmableContainer', slim: true, cap: resolveMrshJt100CaptureJs(params, prevIdx) };
    case 'marshall_plexi_purple': return { subdir: 'mrshplexi', label: 'Marshall Purple Plexi', arch: 'SlimmableContainer', slim: true, cap: resolveMrshPlexiCaptureJs(params, prevIdx) };
    case 'marshall_jcm800': return { subdir: 'mrshjc800', label: 'Marshall JCM 800', arch: 'SlimmableContainer', slim: true, cap: resolveMrshJc800CaptureJs(params, prevIdx) };
    default: return null;
  }
}

function applyInitialBootDefaultsJs() {
  const skin = normalizeAmpSkin(state.effectiveSkin || state.telemetry?.effectiveSkin || 'morgan_ac20');
  const d = loadUserDefaults();
  if (d.ampDefaults && d.ampDefaults[skin]) {
    resetAmpParamsToFactoryJs(skin);
    const { customModelPath } = applyAmpDefaultToStateJs(skin);
    const customModel = customModelPath ? findModel(customModelPath) : null;
    const baseModel = getFactoryModelForSkinJs(skin);
    if (customModel) {
      setMirroredIdxForSkin(skin, -2);
      state.telemetry.ampA = {
        ...state.telemetry.ampA,
        loaded: true,
        path: customModel.fullPath,
        name: customModel.name,
        architecture: customModel.architecture,
        slimmable: customModel.architecture === 'SlimmableContainer',
        a2Full: (state.params.ampAA2Full ?? 1) >= 0.5,
        skinHint: skin,
      };
    } else {
      const dyn = resolveDynamicCaptureForSkinJs(skin, state.params, -1);
      if (dyn && dyn.cap) {
        setMirroredIdxForSkin(skin, dyn.cap.index);
        state.telemetry.ampA = {
          ...state.telemetry.ampA,
          loaded: true,
          path: `/assets/models/${dyn.subdir}/${dyn.cap.file}`,
          name: `${dyn.label} · ${dyn.cap.tag}`,
          architecture: dyn.arch,
          slimmable: dyn.slim,
          a2Full: (state.params.ampAA2Full ?? 1) >= 0.5,
          skinHint: skin,
        };
      } else if (baseModel) {
        state.telemetry.ampA = {
          ...state.telemetry.ampA,
          loaded: true,
          path: baseModel.fullPath,
          name: baseModel.name,
          architecture: baseModel.architecture,
          skinHint: skin,
        };
      }
    }
  }

  const hasCustomPair = Boolean(d.matchedCabs && d.matchedCabs[skin]);
  if (hasCustomPair) {
    const targetIrSpec = resolveMatchedCabForSkinJs(skin, getFactoryDefaultIrForSkinJs(skin));
    const ir = targetIrSpec ? findIr(targetIrSpec) : null;
    if (ir) {
      resetCabParamsToFactoryJs();
      state.params.cabABypass = 0;
      state.params.cabAEnabled = 1;
      applyCabDefaultToStateJs(targetIrSpec);
      state.telemetry.cabA = {
        ...state.telemetry.cabA,
        loaded: true,
        path: ir.fullPath,
        name: ir.name,
        numChannels: 2,
        sourceSampleRate: 48000,
      };
    }
  } else if (state.telemetry.cabA?.path) {
    const cabKey = normalizeCabKey(state.telemetry.cabA.path);
    if (d.cabDefaults && d.cabDefaults[cabKey]) {
      resetCabParamsToFactoryJs();
      state.params.cabABypass = 0;
      state.params.cabAEnabled = 1;
      applyCabDefaultToStateJs(cabKey);
    }
  }
}

function buildInitialParamSpecsFallback() {
  return Object.entries(DEFAULT_PARAMS).map(([id, defVal]) => ({
    id,
    name: id,
    kind: 'float',
    min: -100,
    max: 20000,
    default: defVal,
    skew: 1.0,
    unit: '',
    choices: '',
  }));
}

async function fetchBinaryCached(fetchUrl) {
  if (fetchedBytesCache.has(fetchUrl)) {
    return fetchedBytesCache.get(fetchUrl);
  }
  const res = await fetch(fetchUrl + (fetchUrl.includes('?') ? '&' : '?') + 'v=15ad95f552');
  if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${fetchUrl}`);
  const bytes = new Uint8Array(await res.arrayBuffer());
  fetchedBytesCache.set(fetchUrl, bytes);
  return bytes;
}

function getWasmBinaryPromise() {
  if (!wasmBinaryPromise) {
    wasmBinaryPromise = fetch('wasm/valveforge_dsp.wasm?v=15ad95f552').then(async (res) => {
      if (!res.ok) throw new Error(`Failed to fetch wasm/valveforge_dsp.wasm (${res.status})`);
      return res.arrayBuffer();
    });
  }
  return wasmBinaryPromise;
}

function getWorkletScriptPromise() {
  if (!workletScriptPromise) {
    workletScriptPromise = fetch('wasm/valveforge-worklet.js?v=15ad95f552').then(async (res) => {
      if (!res.ok) throw new Error(`Failed to fetch wasm/valveforge-worklet.js (${res.status})`);
      return res.text();
    });
  }
  return workletScriptPromise;
}

function applyMirrorPreset(presetId) {
  const p = state.presets.find((x) => x.id === presetId) || state.presets[0];
  if (!p) return null;
  state.activePresetId = p.id;
  state.params = { ...DEFAULT_PARAMS };
  if (p.params && typeof p.params === 'object') {
    for (const [k, v] of Object.entries(p.params)) {
      if (k in state.params) {
        state.params[k] = typeof v === 'boolean' ? (v ? 1.0 : 0.0) : Number(v);
      }
    }
  }
  state.skinMode = p.skin || 'auto';
  const ampA = findModel(p.ampAModel);
  const ampB = findModel(p.ampBModel);
  const pedal = findModel(p.pedalModel);
  const cabA = findIr(p.cabAIr);
  const cabB = findIr(p.cabBIr);
  const matrixCap = !ampA && p.ampAModel ? findMatrixCaptureByPath(p.ampAModel) : null;

  state.effectiveSkin = (p.skin && p.skin !== 'auto')
    ? p.skin
    : (ampA?.skin || matrixCap?.skin || state.effectiveSkin || 'morgan_ac20');

  if (ampA) {
    if (!p.skin || p.skin === 'auto') {
      state.effectiveSkin = ampA.skin || state.effectiveSkin;
    }
    let ampAPath = ampA.fullPath;
    let ampAName = ampA.name;
    if (ampA.id === 'diezel-vh4' || ampA.skin === 'diezel_vh4' || ampAPath.includes('/vh4/')) {
      const cap = resolveVh4CaptureJs(state.params, -1);
      if (cap) {
        lastMirroredVh4Idx = cap.index;
        ampAPath = `/assets/models/vh4/${cap.file}`;
        ampAName = `Diezel VH4 · ${cap.tag}`;
      }
    } else if (ampA.id === 'matchless-ac30' || ampA.skin === 'matchless_ac30' || ampAPath.includes('/mtch/')) {
      const cap = resolveMtchCaptureJs(state.params, -1);
      if (cap) {
        lastMirroredMtchIdx = cap.index;
        ampAPath = `/assets/models/mtch/${cap.file}`;
        ampAName = `Matchless HC-30 · ${cap.tag}`;
      }
    } else if (ampA.id === 'soldano-slo100' || ampA.id === 'soldano-slo-100' || ampA.skin === 'soldano_slo100' || ampAPath.includes('/slo/')) {
      const cap = resolveSloCaptureJs(state.params, -1);
      if (cap) {
        lastMirroredSloIdx = cap.index;
        ampAPath = `/assets/models/slo/${cap.file}`;
        ampAName = `Soldano SLO-100 · ${cap.tag}`;
      }
    } else if (ampA.id === 'fender-supersonic' || ampA.skin === 'fender_supersonic' || ampAPath.includes('/fndr/')) {
      const cap = resolveFndrCaptureJs(state.params, -1);
      if (cap) {
        lastMirroredFndrIdx = cap.index;
        ampAPath = `/assets/models/fndr/${cap.file}`;
        ampAName = `Fender Super-Sonic 60 · ${cap.tag}`;
      }
    } else if (ampA.id === 'morgan-ac20' || ampA.skin === 'morgan_ac20' || ampAPath.includes('/morg/')) {
      const cap = resolveMorgCaptureJs(state.params, -1);
      if (cap) {
        lastMirroredMorgIdx = cap.index;
        ampAPath = `/assets/models/morg/${cap.file}`;
        ampAName = `Morgan AC20 Deluxe · ${cap.tag}`;
      }
    } else if (ampA.id === 'prs-mt15' || ampA.skin === 'prs_mt15' || ampAPath.includes('/prs/')) {
      const cap = resolvePrsCaptureJs(state.params, -1);
      if (cap) {
        lastMirroredPrsIdx = cap.index;
        ampAPath = `/assets/models/prs/${cap.file}`;
        ampAName = `PRS MT 15 · ${cap.tag}`;
      }
    } else if (ampA.id === 'evh-5150iii-stealth' || ampA.skin === 'evh_5150iii_stealth' || ampAPath.includes('/ev5153/')) {
      const cap = resolveEv5153CaptureJs(state.params, -1);
      if (cap) {
        lastMirroredEv5153Idx = cap.index;
        ampAPath = `/assets/models/ev5153/${cap.file}`;
        ampAName = `EVH 5150III Stealth · ${cap.tag}`;
      }
    } else if (ampA.id === 'peavey-5150' || ampA.skin === 'peavey_5150' || ampAPath.includes('/pv5150/')) {
      const cap = resolvePv5150CaptureJs(state.params, -1);
      if (cap) {
        lastMirroredPv5150Idx = cap.index;
        ampAPath = `/assets/models/pv5150/${cap.file}`;
        ampAName = `Peavey 5150 · ${cap.tag}`;
      }
    } else if (ampA.id === 'tworock-classic-reverb' || ampA.skin === 'tworock_classic' || ampAPath.includes('/trcrs/')) {
      const cap = resolveTrCrsCaptureJs(state.params, -1);
      if (cap) {
        lastMirroredTrCrsIdx = cap.index;
        ampAPath = `/assets/models/trcrs/${cap.file}`;
        ampAName = `Two-Rock Classic Reverb · ${cap.tag}`;
      }
    } else if (ampA.id === 'tworock-sss' || ampA.skin === 'tworock_sss' || ampAPath.includes('/trsxs/')) {
      const cap = resolveTrSxsCaptureJs(state.params, -1);
      if (cap) {
        lastMirroredTrSxsIdx = cap.index;
        ampAPath = `/assets/models/trsxs/${cap.file}`;
        ampAName = `Two-Rock Silver Sterling · ${cap.tag}`;
      }
    } else if (ampA.id === 'tworock-ts1' || ampA.skin === 'tworock_ts1' || ampAPath.includes('/trod50/')) {
      const cap = resolveTrOd50CaptureJs(state.params, -1);
      if (cap) {
        lastMirroredTrOd50Idx = cap.index;
        ampAPath = `/assets/models/trod50/${cap.file}`;
        ampAName = `Two-Rock TS1 · ${cap.tag}`;
      }
    } else if (ampA.id === 'tworock-trad-clean' || ampA.skin === 'tworock_trad_clean' || ampAPath.includes('/trtcl/')) {
      const cap = resolveTrTclCaptureJs(state.params, -1);
      if (cap) {
        lastMirroredTrTclIdx = cap.index;
        ampAPath = `/assets/models/trtcl/${cap.file}`;
        ampAName = `Two-Rock Traditional Clean · ${cap.tag}`;
      }
    } else if (ampA.id === 'mesa-rectifier-revc' || ampA.skin === 'mesa_rectifier_revc' || ampAPath.includes('/mesdrec/')) {
      const cap = resolveMesaCaptureJs(state.params, -1);
      if (cap) {
        lastMirroredMesaIdx = cap.index;
        ampAPath = `/assets/models/mesdrec/${cap.file}`;
        ampAName = `Mesa Dual Rectifier · ${cap.tag}`;
      }
    } else if (ampA.id === 'orange-or100' || ampA.skin === 'orange_or100' || ampAPath.includes('orange-rockerverb-100.nam') || ampAPath.includes('/orngrv/')) {
      const cap = resolveOrngCaptureJs(state.params, -1);
      if (cap) {
        lastMirroredOrngIdx = cap.index;
        ampAPath = `/assets/models/orngrv/${cap.file}`;
        ampAName = `Orange Rockerverb 100 · ${cap.tag}`;
      }
    } else if (ampA.id === 'marshall-jtm100' || ampA.skin === 'marshall_jtm100' || ampAPath.includes('/mrshjt100/')) {
      const cap = resolveMrshJt100CaptureJs(state.params, -1);
      if (cap) {
        lastMirroredMrshJt100Idx = cap.index;
        ampAPath = `/assets/models/mrshjt100/${cap.file}`;
        ampAName = `Marshall JTM 45/100 · ${cap.tag}`;
      }
    } else if (ampA.id === 'marshall-plexi-purple' || ampA.skin === 'marshall_plexi_purple' || ampAPath.includes('/mrshplexi/')) {
      const cap = resolveMrshPlexiCaptureJs(state.params, -1);
      if (cap) {
        lastMirroredMrshPlexiIdx = cap.index;
        ampAPath = `/assets/models/mrshplexi/${cap.file}`;
        ampAName = `Marshall Purple Plexi · ${cap.tag}`;
      }
    } else if (ampA.id === 'marshall-jcm800' || ampA.skin === 'marshall_jcm800' || ampAPath.includes('/mrshjc800/')) {
      const cap = resolveMrshJc800CaptureJs(state.params, -1);
      if (cap) {
        lastMirroredMrshJc800Idx = cap.index;
        ampAPath = `/assets/models/mrshjc800/${cap.file}`;
        ampAName = `Marshall JCM 800 · ${cap.tag}`;
      }
    }
    const isNonSlim = ampA.skin === 'tworock_classic' || ampA.skin === 'tworock_ts1' || ampA.skin === 'tworock_trad_clean' || ampA.skin === 'orange_or100';
    state.telemetry.ampA = {
      ...state.telemetry.ampA,
      loaded: true,
      path: ampAPath,
      name: ampAName,
      architecture: isNonSlim ? 'WaveNet' : ampA.architecture,
      slimmable: !isNonSlim,
      a2Full: (state.params.ampAA2Full ?? 1) >= 0.5,
      skinHint: ampA.skin,
    };
  }
  if (ampB) {
    const isNonSlimB = ampB.skin === 'tworock_classic' || ampB.skin === 'tworock_ts1' || ampB.skin === 'tworock_trad_clean' || ampB.skin === 'orange_or100';
    state.telemetry.ampB = {
      ...state.telemetry.ampB,
      loaded: true,
      path: ampB.fullPath,
      name: ampB.name,
      architecture: isNonSlimB ? 'WaveNet' : ampB.architecture,
      slimmable: !isNonSlimB,
      a2Full: (state.params.ampBA2Full ?? 1) >= 0.5,
      skinHint: ampB.skin,
    };
  }
  if (pedal) {
    state.telemetry.pedal = {
      ...state.telemetry.pedal,
      loaded: true,
      path: pedal.fullPath,
      name: pedal.name,
      architecture: pedal.architecture,
      slimmable: true,
      a2Full: (state.params.pedalNamA2Full ?? 1) >= 0.5,
    };
  }
  if (cabA) {
    state.telemetry.cabA = {
      ...state.telemetry.cabA,
      loaded: true,
      path: cabA.fullPath,
      name: cabA.name,
      numChannels: 2,
      sourceSampleRate: 48000,
    };
  }
  if (cabB) {
    state.telemetry.cabB = {
      ...state.telemetry.cabB,
      loaded: true,
      path: cabB.fullPath,
      name: cabB.name,
      numChannels: 2,
      sourceSampleRate: 48000,
    };
  }
  state.telemetry.skinMode = state.skinMode;
  state.telemetry.effectiveSkin = state.effectiveSkin;
  return p;
}

async function initCatalogIfNeeded() {
  if (state.initialized) return;
  const [manifestRes, presetsRes] = await Promise.all([
    fetch('dsp-assets/models/manifest.json?v=15ad95f552'),
    fetch('dsp-assets/presets/factory_presets.json?v=15ad95f552'),
  ]);
  const manifest = manifestRes.ok ? await manifestRes.json() : { models: [], irs: [] };
  const presetsJson = presetsRes.ok ? await presetsRes.json() : { presets: [] };

  state.models = (manifest.models || []).map((m) => ({
    ...m,
    isBundled: true,
    fullPath: `/assets/models/${m.file}`,
    fetchUrl: `dsp-assets/models/${m.file}`,
  }));
  state.irs = (manifest.irs || []).map((ir) => {
    const isVfcab = String(ir.file || '').toLowerCase().endsWith('.vfcab');
    const dir = isVfcab ? 'cabs' : 'irs';
    return {
      ...ir,
      isBundled: true,
      isYorkCab: isVfcab,
      fullPath: `/assets/${dir}/${ir.file}`,
      fetchUrl: `dsp-assets/${dir}/${ir.file}`,
    };
  });

  const factory = (presetsJson.presets || []).map((p) => ({ ...p, isUserPreset: false }));
  const user = loadUserPresets().map((p) => ({ ...p, isUserPreset: true }));
  state.presets = [...factory, ...user];
  state.paramSpecs = buildInitialParamSpecsFallback();
  applyMirrorPreset(state.presets[0]?.id || '01-morgan-ac20-twilight');
  applyInitialBootDefaultsJs();
  state.initialized = true;

  // Lightweight startup: pre-warm WASM, AudioWorklet, DI WAV, and ONLY the active preset's model & cab bank.
  // Other models and York .vfcab banks are fetched lazily on demand (< 40 ms each).
  getWasmBinaryPromise().catch(() => {});
  getWorkletScriptPromise().catch(() => {});
  fetchBinaryCached('dsp-assets/audio/di-guitar.wav').catch(() => {});
  const initAmp = findModel(state.telemetry.ampA?.path);
  const initCab = findIr(state.telemetry.cabA?.path);
  if (initAmp?.fetchUrl) fetchBinaryCached(initAmp.fetchUrl).catch(() => {});
  if (initCab?.fetchUrl) fetchBinaryCached(initCab.fetchUrl).catch(() => {});
  if (typeof Image !== 'undefined') {
    for (const src of PRELOAD_SPRITE_URLS) {
      const img = new Image();
      img.decoding = 'async';
      img.src = src;
      preloadedSprites.push(img);
    }
  }

  // Install passive user-gesture listener so AudioWorklet warms on the first interaction.
  if (typeof window !== 'undefined') {
    const warmOnce = () => {
      ensureAudioEngineReady().catch(() => {});
    };
    window.addEventListener('pointerdown', warmOnce, { once: true, capture: true });
    window.addEventListener('keydown', warmOnce, { once: true, capture: true });
  }
}

function sendWorkletCmd(type, payload = {}) {
  if (!workletNode) {
    return Promise.reject(new Error('AudioWorklet not initialized'));
  }
  const id = nextCmdId++;
  return new Promise((resolve, reject) => {
    pendingCmds.set(id, { resolve, reject });
    workletNode.port.postMessage({ id, type, ...payload });
  });
}

async function ensureVfsFile(vfsPath, fetchUrl) {
  if (!vfsPath) return '';
  if (vfsLoadedSet.has(vfsPath)) return vfsPath;
  let bytes = fetchedBytesCache.get(vfsPath) || (fetchUrl ? await fetchBinaryCached(fetchUrl) : null);
  if (!bytes) {
    // Check catalog lookups
    const m = findModel(vfsPath);
    const ir = findIr(vfsPath);
    if (m?.fetchUrl) bytes = await fetchBinaryCached(m.fetchUrl);
    else if (ir?.fetchUrl) bytes = await fetchBinaryCached(ir.fetchUrl);
    else if (vfsPath === '/assets/audio/di-guitar.wav') bytes = await fetchBinaryCached('dsp-assets/audio/di-guitar.wav');
    else if (vfsPath.startsWith('/assets/')) bytes = await fetchBinaryCached('dsp-assets' + vfsPath.slice('/assets'.length));
  }
  if (!bytes) throw new Error(`Missing binary data for VFS path: ${vfsPath}`);
  await sendWorkletCmd('writeFile', { path: vfsPath, data: bytes });
  vfsLoadedSet.add(vfsPath);
  return vfsPath;
}

async function ensureAudioEngineReady() {
  if (workletNode && ioState.workletReady) {
    if (audioCtx && audioCtx.state === 'suspended') {
      await audioCtx.resume();
      emitIoChange();
    }
    return;
  }
  if (workletInitPromise) {
    await workletInitPromise;
    if (audioCtx && audioCtx.state === 'suspended') {
      await audioCtx.resume();
    }
    return;
  }

  workletInitPromise = (async () => {
    await initCatalogIfNeeded();

    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) throw new Error('Web Audio API is not available in this browser');
    try {
      audioCtx = new AC({ latencyHint: 'interactive', sampleRate: 48000 });
    } catch {
      audioCtx = new AC({ latencyHint: 'interactive' });
    }

    if (audioCtx.state === 'suspended') {
      await audioCtx.resume().catch(() => {});
    }

    if (!audioCtx.audioWorklet) {
      throw new Error('AudioWorklet requires HTTPS or localhost');
    }

    const [wasmBinary, workletCode] = await Promise.all([
      getWasmBinaryPromise(),
      getWorkletScriptPromise(),
    ]);
    const workletBlob = new Blob([workletCode], { type: 'application/javascript' });
    const workletBlobUrl = URL.createObjectURL(workletBlob);
    try {
      await audioCtx.audioWorklet.addModule(workletBlobUrl);
    } finally {
      URL.revokeObjectURL(workletBlobUrl);
    }

    // Pre-fetch initial active paths so worklet constructor gets them immediately in MEMFS.
    const bootAmpA = state.telemetry.ampA?.path || '';
    const bootAmpB = state.telemetry.ampB?.path || '';
    const bootPedal = state.telemetry.pedal?.path || '';
    const bootCabA = state.telemetry.cabA?.path || '';
    const bootCabB = state.telemetry.cabB?.path || '';
    const initialFiles = [];
    const candidates = [
      { path: bootAmpA, item: findModel(bootAmpA) },
      { path: bootAmpB, item: findModel(bootAmpB) },
      { path: bootPedal, item: findModel(bootPedal) },
      { path: bootCabA, item: findIr(bootCabA) },
      { path: bootCabB, item: findIr(bootCabB) },
    ];
    const resolveCandidateFetchUrl = (p, item) => {
      if (item?.fetchUrl) return item.fetchUrl;
      if (!p) return null;
      if (p.startsWith('/assets/models/vh4/')) return 'dsp-assets' + p.slice('/assets'.length);
      if (p.startsWith('/assets/models/mtch/')) return 'dsp-assets' + p.slice('/assets'.length);
      if (p.startsWith('/assets/models/slo/')) return 'dsp-assets' + p.slice('/assets'.length);
      if (p.startsWith('/assets/models/fndr/')) return 'dsp-assets' + p.slice('/assets'.length);
      if (p.startsWith('/assets/models/morg/')) return 'dsp-assets' + p.slice('/assets'.length);
      if (p.startsWith('/assets/models/prs/')) return 'dsp-assets' + p.slice('/assets'.length);
      if (p.startsWith('/assets/models/pv5150/')) return 'dsp-assets' + p.slice('/assets'.length);
      if (p.startsWith('/assets/models/ev5153/')) return 'dsp-assets' + p.slice('/assets'.length);
      if (p.startsWith('/assets/models/trcrs/')) return 'dsp-assets' + p.slice('/assets'.length);
      if (p.startsWith('/assets/models/trsxs/')) return 'dsp-assets' + p.slice('/assets'.length);
      if (p.startsWith('/assets/models/trod50/')) return 'dsp-assets' + p.slice('/assets'.length);
      if (p.startsWith('/assets/models/trtcl/')) return 'dsp-assets' + p.slice('/assets'.length);
      if (p.startsWith('/assets/models/mesdrec/')) return 'dsp-assets' + p.slice('/assets'.length);
      if (p.startsWith('/assets/models/orngrv/')) return 'dsp-assets' + p.slice('/assets'.length);
      if (p.startsWith('/assets/models/mrshjt100/')) return 'dsp-assets' + p.slice('/assets'.length);
      if (p.startsWith('/assets/models/mrshplexi/')) return 'dsp-assets' + p.slice('/assets'.length);
      if (p.startsWith('/assets/models/mrshjc800/')) return 'dsp-assets' + p.slice('/assets'.length);
      return null;
    };
    for (const c of candidates) {
      if (c.path) {
        try {
          const fetchUrl = resolveCandidateFetchUrl(c.path, c.item);
          const data = fetchedBytesCache.get(c.path) || (fetchUrl ? await fetchBinaryCached(fetchUrl) : null);
          if (data) {
            initialFiles.push({ path: c.path, data });
            vfsLoadedSet.add(c.path);
          }
        } catch {}
      }
    }

    await new Promise((resolve, reject) => {
      workletNode = new AudioWorkletNode(audioCtx, 'valveforge-processor', {
        numberOfInputs: 1,
        numberOfOutputs: 1,
        outputChannelCount: [2],
        processorOptions: {
          wasmBinary: wasmBinary.slice(0),
          sampleRate: audioCtx.sampleRate,
          maxBlockSize: 256,
          files: initialFiles,
          initialParams: { ...state.params },
          skinMode: state.skinMode,
          initialAmpA: bootAmpA,
          initialAmpB: bootAmpB,
          initialPedal: bootPedal,
          initialCabA: bootCabA,
          initialCabB: bootCabB,
        },
      });

      workletNode.port.onmessage = (event) => {
        const msg = event.data;
        if (!msg) return;
        if (msg.type === 'ready') {
          ioState.workletReady = true;
          if (Array.isArray(msg.paramSpecs) && msg.paramSpecs.length > 0) {
            state.paramSpecs = msg.paramSpecs;
          }
          workletNode.port.postMessage({ type: 'setParamsBatch', params: { ...state.params } });
          const curAmpAPath = state.telemetry.ampA?.path || '';
          const ampAChangedDuringBoot = curAmpAPath && curAmpAPath !== bootAmpA;
          if (msg.telemetry) {
            const nextTel = ampAChangedDuringBoot
              ? { ...msg.telemetry, ampA: { ...state.telemetry.ampA } }
              : msg.telemetry;
            emitTelemetry(nextTel);
          }
          if (ampAChangedDuringBoot) {
            ensureVfsFile(curAmpAPath, resolveCandidateFetchUrl(curAmpAPath, findModel(curAmpAPath)))
              .then(() => sendWorkletCmd('loadAmpModel', { slot: 0, path: curAmpAPath }))
              .then((r) => {
                if (r?.telemetry) emitTelemetry(r.telemetry);
              })
              .catch(() => {});
          }
          if (state.effectiveSkin === 'diezel_vh4') ensureVh4BankLoaded().catch(() => {});
          if (state.effectiveSkin === 'matchless_ac30') ensureMtchBankLoaded().catch(() => {});
          if (state.effectiveSkin === 'soldano_slo100') ensureSloBankLoaded().catch(() => {});
          if (state.effectiveSkin === 'fender_supersonic') ensureFndrBankLoaded().catch(() => {});
          if (state.effectiveSkin === 'morgan_ac20') ensureMorgBankLoaded().catch(() => {});
          if (state.effectiveSkin === 'prs_mt15') ensurePrsBankLoaded().catch(() => {});
          if (state.effectiveSkin === 'peavey_5150') ensurePv5150BankLoaded().catch(() => {});
          if (state.effectiveSkin === 'evh_5150iii_stealth') ensureEv5153BankLoaded().catch(() => {});
          if (state.effectiveSkin === 'tworock_classic') ensureTrCrsBankLoaded().catch(() => {});
          if (state.effectiveSkin === 'tworock_sss') ensureTrSxsBankLoaded().catch(() => {});
          if (state.effectiveSkin === 'tworock_ts1') ensureTrOd50BankLoaded().catch(() => {});
          if (state.effectiveSkin === 'tworock_trad_clean') ensureTrTclBankLoaded().catch(() => {});
          if (state.effectiveSkin === 'mesa_rectifier_revc') ensureMesaBankLoaded().catch(() => {});
          if (state.effectiveSkin === 'orange_or100') ensureOrngBankLoaded().catch(() => {});
          if (state.effectiveSkin === 'marshall_jtm100') ensureMrshJt100BankLoaded().catch(() => {});
          if (state.effectiveSkin === 'marshall_plexi_purple') ensureMrshPlexiBankLoaded().catch(() => {});
          if (state.effectiveSkin === 'marshall_jcm800') ensureMrshJc800BankLoaded().catch(() => {});
          emitIoChange();
          resolve();
          return;
        }
        if (msg.type === 'initError') {
          ioState.lastError = msg.error || 'WASM AudioWorklet initialization failed';
          emitIoChange();
          reject(new Error(ioState.lastError));
          return;
        }
        if (msg.type === 'telemetry' && msg.telemetry) {
          emitTelemetry(msg.telemetry);
          return;
        }
        if (msg.type === 'reply' && msg.id !== undefined) {
          const pending = pendingCmds.get(msg.id);
          if (pending) {
            pendingCmds.delete(msg.id);
            pending.resolve(msg);
          }
        }
      };

      workletNode.onprocessorerror = (ev) => {
        ioState.lastError = 'AudioWorklet processor error';
        emitIoChange();
      };

      workletNode.connect(audioCtx.destination);
    });

    if (ioState.selectedOutputId && ioState.selectedOutputId !== 'default' && typeof audioCtx.setSinkId === 'function') {
      await audioCtx.setSinkId(ioState.selectedOutputId).catch(() => {});
    }
    emitIoChange();
  })();

  try {
    await workletInitPromise;
  } catch (err) {
    workletInitPromise = null;
    throw err;
  }
}

function wireSplitterToMerger() {
  if (!splitterNode || !mergerNode) return;
  try { splitterNode.disconnect(); } catch {}
  if (ioState.routing === 'ch2') {
    splitterNode.connect(mergerNode, 1, 0);
    splitterNode.connect(mergerNode, 1, 1);
  } else if (ioState.routing === 'stereo') {
    splitterNode.connect(mergerNode, 0, 0);
    splitterNode.connect(mergerNode, 1, 1);
  } else {
    // ch1 mono guitar input duplicated cleanly to L & R
    splitterNode.connect(mergerNode, 0, 0);
    splitterNode.connect(mergerNode, 0, 1);
  }
}

async function refreshAudioDevices() {
  if (!navigator.mediaDevices || typeof navigator.mediaDevices.enumerateDevices !== 'function') {
    return { inputs: [], outputs: [] };
  }
  const devs = await navigator.mediaDevices.enumerateDevices();
  ioState.inputs = devs
    .filter((d) => d.kind === 'audioinput')
    .map((d, idx) => ({
      deviceId: d.deviceId || `in-${idx}`,
      label: d.label || `Audio Input ${idx + 1} (Grant mic permission for name)`,
    }));
  ioState.outputs = devs
    .filter((d) => d.kind === 'audiooutput')
    .map((d, idx) => ({
      deviceId: d.deviceId || `out-${idx}`,
      label: d.label || `Audio Output ${idx + 1}`,
    }));
  emitIoChange();
  return { inputs: ioState.inputs, outputs: ioState.outputs };
}

async function enableGuitarInput(opts = {}) {
  ioState.lastError = '';
  const deviceId = opts.deviceId !== undefined ? opts.deviceId : ioState.selectedInputId;
  const routing = opts.routing || ioState.routing;
  ioState.selectedInputId = deviceId || 'default';
  ioState.routing = routing;
  saveIoPrefs();

  if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
    ioState.permissionState = 'unsupported';
    ioState.lastError = 'navigator.mediaDevices.getUserMedia requires HTTPS or localhost';
    emitIoChange();
    throw new Error(ioState.lastError);
  }

  await ensureAudioEngineReady();

  if (mediaStream) {
    for (const track of mediaStream.getTracks()) track.stop();
    mediaStream = null;
  }
  try { sourceNode?.disconnect(); } catch {}
  try { splitterNode?.disconnect(); } catch {}
  try { mergerNode?.disconnect(); } catch {}

  const audioConstraints = {
    echoCancellation: false,
    noiseSuppression: false,
    autoGainControl: false,
    channelCount: { ideal: 2 },
    latency: 0.005,
  };
  if (deviceId && deviceId !== 'default') {
    audioConstraints.deviceId = { exact: deviceId };
  }

  try {
    mediaStream = await navigator.mediaDevices.getUserMedia({ audio: audioConstraints, video: false });
    ioState.permissionState = 'granted';
  } catch (err) {
    ioState.permissionState = 'denied';
    ioState.lastError = err && err.message ? err.message : 'Audio input permission denied';
    emitIoChange();
    throw err;
  }

  sourceNode = audioCtx.createMediaStreamSource(mediaStream);
  sourceNode.channelCountMode = 'max';
  splitterNode = audioCtx.createChannelSplitter(2);
  mergerNode = audioCtx.createChannelMerger(2);

  sourceNode.connect(splitterNode);
  wireSplitterToMerger();
  mergerNode.connect(workletNode);

  ioState.inputEnabled = true;
  await sendWorkletCmd('setLiveInputEnabled', { enabled: true }).catch(() => {});
  await refreshAudioDevices();
  emitIoChange();
}

async function disableGuitarInput() {
  if (mediaStream) {
    for (const track of mediaStream.getTracks()) track.stop();
    mediaStream = null;
  }
  try { sourceNode?.disconnect(); } catch {}
  try { splitterNode?.disconnect(); } catch {}
  try { mergerNode?.disconnect(); } catch {}
  sourceNode = null;
  splitterNode = null;
  mergerNode = null;
  ioState.inputEnabled = false;
  if (workletNode) {
    await sendWorkletCmd('setLiveInputEnabled', { enabled: false }).catch(() => {});
  }
  emitIoChange();
}

async function setInputRouting(routing) {
  ioState.routing = routing || 'ch1';
  saveIoPrefs();
  wireSplitterToMerger();
  emitIoChange();
}

async function setOutputDevice(deviceId) {
  ioState.selectedOutputId = deviceId || 'default';
  saveIoPrefs();
  if (audioCtx && typeof audioCtx.setSinkId === 'function') {
    await audioCtx.setSinkId(ioState.selectedOutputId === 'default' ? '' : ioState.selectedOutputId);
  }
  emitIoChange();
}

export const audioIoApi = {
  getState: () => ({ ...ioState }),
  refreshDevices: refreshAudioDevices,
  enableGuitarInput,
  disableGuitarInput,
  setInputRouting,
  setOutputDevice,
  onChange: (cb) => {
    audioIoListeners.add(cb);
    return () => audioIoListeners.delete(cb);
  },
};

function decodeBase64ToBytes(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

export function subscribeWasmTelemetry(cb) {
  telemetryListeners.add(cb);
  return () => telemetryListeners.delete(cb);
}

async function ensureVh4BankLoaded() {
  if (vh4BankPromise) return vh4BankPromise;
  if (!workletNode || !ioState.workletReady) return;
  vh4BankPromise = (async () => {
    const batchSize = 8;
    for (let i = 0; i < VH4_CAPTURES.length; i += batchSize) {
      const slice = VH4_CAPTURES.slice(i, i + batchSize);
      await Promise.all(
        slice.map((cap) =>
          ensureVfsFile(`/assets/models/vh4/${cap.file}`, `dsp-assets/models/vh4/${cap.file}`).catch(() => {}),
        ),
      );
    }
  })().catch(() => {
    vh4BankPromise = null;
  });
  return vh4BankPromise;
}

async function ensureMtchBankLoaded() {
  if (mtchBankPromise) return mtchBankPromise;
  if (!workletNode || !ioState.workletReady) return;
  mtchBankPromise = (async () => {
    const batchSize = 8;
    for (let i = 0; i < MTCH_CAPTURES.length; i += batchSize) {
      const slice = MTCH_CAPTURES.slice(i, i + batchSize);
      await Promise.all(
        slice.map((cap) =>
          ensureVfsFile(`/assets/models/mtch/${cap.file}`, `dsp-assets/models/mtch/${cap.file}`).catch(() => {}),
        ),
      );
    }
  })().catch(() => {
    mtchBankPromise = null;
  });
  return mtchBankPromise;
}

async function ensureSloBankLoaded() {
  if (sloBankPromise) return sloBankPromise;
  if (!workletNode || !ioState.workletReady) return;
  sloBankPromise = (async () => {
    const batchSize = 8;
    for (let i = 0; i < SLO_CAPTURES.length; i += batchSize) {
      const slice = SLO_CAPTURES.slice(i, i + batchSize);
      await Promise.all(
        slice.map((cap) =>
          ensureVfsFile(`/assets/models/slo/${cap.file}`, `dsp-assets/models/slo/${cap.file}`).catch(() => {}),
        ),
      );
    }
  })().catch(() => {
    sloBankPromise = null;
  });
  return sloBankPromise;
}

async function ensureFndrBankLoaded() {
  if (fndrBankPromise) return fndrBankPromise;
  if (!workletNode || !ioState.workletReady) return;
  fndrBankPromise = (async () => {
    const batchSize = 8;
    for (let i = 0; i < FNDR_CAPTURES.length; i += batchSize) {
      const slice = FNDR_CAPTURES.slice(i, i + batchSize);
      await Promise.all(
        slice.map((cap) =>
          ensureVfsFile(`/assets/models/fndr/${cap.file}`, `dsp-assets/models/fndr/${cap.file}`).catch(() => {}),
        ),
      );
    }
  })().catch(() => {
    fndrBankPromise = null;
  });
  return fndrBankPromise;
}

async function ensureMorgBankLoaded() {
  if (morgBankPromise) return morgBankPromise;
  if (!workletNode || !ioState.workletReady) return;
  morgBankPromise = (async () => {
    const batchSize = 8;
    for (let i = 0; i < MORG_CAPTURES.length; i += batchSize) {
      const slice = MORG_CAPTURES.slice(i, i + batchSize);
      await Promise.all(
        slice.map((cap) =>
          ensureVfsFile(`/assets/models/morg/${cap.file}`, `dsp-assets/models/morg/${cap.file}`).catch(() => {}),
        ),
      );
    }
  })().catch(() => {
    morgBankPromise = null;
  });
  return morgBankPromise;
}

async function ensurePrsBankLoaded() {
  if (prsBankPromise) return prsBankPromise;
  if (!workletNode || !ioState.workletReady) return;
  prsBankPromise = (async () => {
    const batchSize = 8;
    for (let i = 0; i < PRS_CAPTURES.length; i += batchSize) {
      const slice = PRS_CAPTURES.slice(i, i + batchSize);
      await Promise.all(
        slice.map((cap) =>
          ensureVfsFile(`/assets/models/prs/${cap.file}`, `dsp-assets/models/prs/${cap.file}`).catch(() => {}),
        ),
      );
    }
  })().catch(() => {
    prsBankPromise = null;
  });
  return prsBankPromise;
}

async function ensurePv5150BankLoaded() {
  if (pv5150BankPromise) return pv5150BankPromise;
  if (!workletNode || !ioState.workletReady) return;
  pv5150BankPromise = (async () => {
    const batchSize = 8;
    for (let i = 0; i < PV5150_CAPTURES.length; i += batchSize) {
      const slice = PV5150_CAPTURES.slice(i, i + batchSize);
      await Promise.all(
        slice.map((cap) =>
          ensureVfsFile(`/assets/models/pv5150/${cap.file}`, `dsp-assets/models/pv5150/${cap.file}`).catch(() => {}),
        ),
      );
    }
  })().catch(() => {
    pv5150BankPromise = null;
  });
  return pv5150BankPromise;
}

async function ensureEv5153BankLoaded() {
  if (ev5153BankPromise) return ev5153BankPromise;
  if (!workletNode || !ioState.workletReady) return;
  ev5153BankPromise = (async () => {
    const batchSize = 8;
    for (let i = 0; i < EV5153_CAPTURES.length; i += batchSize) {
      const slice = EV5153_CAPTURES.slice(i, i + batchSize);
      await Promise.all(
        slice.map((cap) =>
          ensureVfsFile(`/assets/models/ev5153/${cap.file}`, `dsp-assets/models/ev5153/${cap.file}`).catch(() => {}),
        ),
      );
    }
  })().catch(() => {
    ev5153BankPromise = null;
  });
  return ev5153BankPromise;
}

async function ensureTrCrsBankLoaded() {
  if (trCrsBankPromise) return trCrsBankPromise;
  if (!workletNode || !ioState.workletReady) return;
  trCrsBankPromise = (async () => {
    for (let i = 0; i < TR_CRS_CAPTURES.length; i += 8) {
      await Promise.all(
        TR_CRS_CAPTURES.slice(i, i + 8).map((cap) =>
          ensureVfsFile(`/assets/models/trcrs/${cap.file}`, `dsp-assets/models/trcrs/${cap.file}`).catch(() => {}),
        ),
      );
    }
  })().catch(() => { trCrsBankPromise = null; });
  return trCrsBankPromise;
}

async function ensureTrSxsBankLoaded() {
  if (trSxsBankPromise) return trSxsBankPromise;
  if (!workletNode || !ioState.workletReady) return;
  trSxsBankPromise = (async () => {
    for (let i = 0; i < TR_SXS_CAPTURES.length; i += 8) {
      await Promise.all(
        TR_SXS_CAPTURES.slice(i, i + 8).map((cap) =>
          ensureVfsFile(`/assets/models/trsxs/${cap.file}`, `dsp-assets/models/trsxs/${cap.file}`).catch(() => {}),
        ),
      );
    }
  })().catch(() => { trSxsBankPromise = null; });
  return trSxsBankPromise;
}

async function ensureTrOd50BankLoaded() {
  if (trOd50BankPromise) return trOd50BankPromise;
  if (!workletNode || !ioState.workletReady) return;
  trOd50BankPromise = (async () => {
    for (let i = 0; i < TR_OD50_CAPTURES.length; i += 8) {
      await Promise.all(
        TR_OD50_CAPTURES.slice(i, i + 8).map((cap) =>
          ensureVfsFile(`/assets/models/trod50/${cap.file}`, `dsp-assets/models/trod50/${cap.file}`).catch(() => {}),
        ),
      );
    }
  })().catch(() => { trOd50BankPromise = null; });
  return trOd50BankPromise;
}

async function ensureTrTclBankLoaded() {
  if (trTclBankPromise) return trTclBankPromise;
  if (!workletNode || !ioState.workletReady) return;
  trTclBankPromise = (async () => {
    for (let i = 0; i < TR_TCL_CAPTURES.length; i += 8) {
      await Promise.all(
        TR_TCL_CAPTURES.slice(i, i + 8).map((cap) =>
          ensureVfsFile(`/assets/models/trtcl/${cap.file}`, `dsp-assets/models/trtcl/${cap.file}`).catch(() => {}),
        ),
      );
    }
  })().catch(() => { trTclBankPromise = null; });
  return trTclBankPromise;
}

async function ensureMesaBankLoaded() {
  if (mesaBankPromise) return mesaBankPromise;
  if (!workletNode || !ioState.workletReady) return;
  mesaBankPromise = (async () => {
    for (let i = 0; i < MESA_CAPTURES.length; i += 8) {
      await Promise.all(
        MESA_CAPTURES.slice(i, i + 8).map((cap) =>
          ensureVfsFile(`/assets/models/mesdrec/${cap.file}`, `dsp-assets/models/mesdrec/${cap.file}`).catch(() => {}),
        ),
      );
    }
  })().catch(() => { mesaBankPromise = null; });
  return mesaBankPromise;
}

async function ensureOrngBankLoaded() {
  if (orngBankPromise) return orngBankPromise;
  if (!workletNode || !ioState.workletReady) return;
  orngBankPromise = (async () => {
    for (let i = 0; i < ORNG_CAPTURES.length; i += 8) {
      await Promise.all(
        ORNG_CAPTURES.slice(i, i + 8).map((cap) =>
          ensureVfsFile(`/assets/models/orngrv/${cap.file}`, `dsp-assets/models/orngrv/${cap.file}`).catch(() => {}),
        ),
      );
    }
  })().catch(() => { orngBankPromise = null; });
  return orngBankPromise;
}

async function ensureMrshJt100BankLoaded() {
  if (mrshJt100BankPromise) return mrshJt100BankPromise;
  if (!workletNode || !ioState.workletReady) return;
  mrshJt100BankPromise = (async () => {
    for (let i = 0; i < MRSH_JT100_CAPTURES.length; i += 8) {
      await Promise.all(
        MRSH_JT100_CAPTURES.slice(i, i + 8).map((cap) =>
          ensureVfsFile(`/assets/models/mrshjt100/${cap.file}`, `dsp-assets/models/mrshjt100/${cap.file}`).catch(() => {}),
        ),
      );
    }
  })().catch(() => { mrshJt100BankPromise = null; });
  return mrshJt100BankPromise;
}

async function ensureMrshPlexiBankLoaded() {
  if (mrshPlexiBankPromise) return mrshPlexiBankPromise;
  if (!workletNode || !ioState.workletReady) return;
  mrshPlexiBankPromise = (async () => {
    for (let i = 0; i < MRSH_PLEXI_CAPTURES.length; i += 8) {
      await Promise.all(
        MRSH_PLEXI_CAPTURES.slice(i, i + 8).map((cap) =>
          ensureVfsFile(`/assets/models/mrshplexi/${cap.file}`, `dsp-assets/models/mrshplexi/${cap.file}`).catch(() => {}),
        ),
      );
    }
  })().catch(() => { mrshPlexiBankPromise = null; });
  return mrshPlexiBankPromise;
}

async function ensureMrshJc800BankLoaded() {
  if (mrshJc800BankPromise) return mrshJc800BankPromise;
  if (!workletNode || !ioState.workletReady) return;
  mrshJc800BankPromise = (async () => {
    for (let i = 0; i < MRSH_JC800_CAPTURES.length; i += 8) {
      await Promise.all(
        MRSH_JC800_CAPTURES.slice(i, i + 8).map((cap) =>
          ensureVfsFile(`/assets/models/mrshjc800/${cap.file}`, `dsp-assets/models/mrshjc800/${cap.file}`).catch(() => {}),
        ),
      );
    }
  })().catch(() => { mrshJc800BankPromise = null; });
  return mrshJc800BankPromise;
}

export async function wasmRpc(method, args = {}) {
  await initCatalogIfNeeded();

  switch (method) {
    case 'getInitialState': {
      return {
        ok: true,
        activePresetId: state.activePresetId,
        skinMode: state.skinMode,
        effectiveSkin: state.effectiveSkin,
        params: { ...state.params },
        paramSpecs: state.paramSpecs,
        presets: state.presets,
        models: state.models,
        irs: state.irs,
        t3kStatus: state.t3kStatus,
        userDefaults: getUserDefaultsSummary(),
        telemetry: { ...state.telemetry },
      };
    }

    case 'setWindowSize': {
      return { ok: true };
    }

    case 'setParamsBatch': {
      const patch = (args && typeof args.params === 'object' && args.params) ? args.params : {};
      for (const [k, v] of Object.entries(patch)) {
        state.params[k] = Number(v);
      }
      if (workletNode && ioState.workletReady) {
        workletNode.port.postMessage({ type: 'setParamsBatch', params: patch });
      }
      return { ok: true, telemetry: { ...state.telemetry } };
    }

    case 'setParam': {
      const id = String(args.id || '');
      const val = Number(args.value);
      state.params[id] = val;
      if (workletNode && ioState.workletReady) {
        workletNode.port.postMessage({ type: 'setParam', paramId: id, value: val });
      }
      if (id.startsWith('vh4') && state.effectiveSkin === 'diezel_vh4' && lastMirroredVh4Idx !== -2) {
        const cap = resolveVh4CaptureJs(state.params, lastMirroredVh4Idx);
        if (cap) {
          lastMirroredVh4Idx = cap.index;
          state.telemetry.ampA = {
            ...state.telemetry.ampA,
            loaded: true,
            path: `/assets/models/vh4/${cap.file}`,
            name: `Diezel VH4 · ${cap.tag}`,
            architecture: 'SlimmableContainer',
            slimmable: true,
            a2Full: (state.params.ampAA2Full ?? 1) >= 0.5,
            skinHint: 'diezel_vh4',
          };
          emitTelemetry(state.telemetry);
          if (workletNode && ioState.workletReady) {
            ensureVfsFile(`/assets/models/vh4/${cap.file}`, `dsp-assets/models/vh4/${cap.file}`).catch(() => {});
          }
        }
      }
      if (id.startsWith('mtch') && state.effectiveSkin === 'matchless_ac30' && lastMirroredMtchIdx !== -2) {
        const cap = resolveMtchCaptureJs(state.params, lastMirroredMtchIdx);
        if (cap) {
          lastMirroredMtchIdx = cap.index;
          state.telemetry.ampA = {
            ...state.telemetry.ampA,
            loaded: true,
            path: `/assets/models/mtch/${cap.file}`,
            name: `Matchless HC-30 · ${cap.tag}`,
            architecture: 'SlimmableContainer',
            slimmable: true,
            a2Full: (state.params.ampAA2Full ?? 1) >= 0.5,
            skinHint: 'matchless_ac30',
          };
          emitTelemetry(state.telemetry);
          if (workletNode && ioState.workletReady) {
            ensureVfsFile(`/assets/models/mtch/${cap.file}`, `dsp-assets/models/mtch/${cap.file}`).catch(() => {});
          }
        }
      }
      if (id.startsWith('slo') && state.effectiveSkin === 'soldano_slo100' && lastMirroredSloIdx !== -2) {
        const cap = resolveSloCaptureJs(state.params, lastMirroredSloIdx);
        if (cap) {
          lastMirroredSloIdx = cap.index;
          state.telemetry.ampA = {
            ...state.telemetry.ampA,
            loaded: true,
            path: `/assets/models/slo/${cap.file}`,
            name: `Soldano SLO-100 · ${cap.tag}`,
            architecture: 'SlimmableContainer',
            slimmable: true,
            a2Full: (state.params.ampAA2Full ?? 1) >= 0.5,
            skinHint: 'soldano_slo100',
          };
          emitTelemetry(state.telemetry);
          if (workletNode && ioState.workletReady) {
            ensureVfsFile(`/assets/models/slo/${cap.file}`, `dsp-assets/models/slo/${cap.file}`).catch(() => {});
          }
        }
      }
      if (id.startsWith('fndr') && state.effectiveSkin === 'fender_supersonic' && lastMirroredFndrIdx !== -2) {
        const cap = resolveFndrCaptureJs(state.params, lastMirroredFndrIdx);
        if (cap) {
          lastMirroredFndrIdx = cap.index;
          state.telemetry.ampA = {
            ...state.telemetry.ampA,
            loaded: true,
            path: `/assets/models/fndr/${cap.file}`,
            name: `Fender Super-Sonic 60 · ${cap.tag}`,
            architecture: 'SlimmableContainer',
            slimmable: true,
            a2Full: (state.params.ampAA2Full ?? 1) >= 0.5,
            skinHint: 'fender_supersonic',
          };
          emitTelemetry(state.telemetry);
          if (workletNode && ioState.workletReady) {
            ensureVfsFile(`/assets/models/fndr/${cap.file}`, `dsp-assets/models/fndr/${cap.file}`).catch(() => {});
          }
        }
      }
      if (id.startsWith('morg') && state.effectiveSkin === 'morgan_ac20' && lastMirroredMorgIdx !== -2) {
        const cap = resolveMorgCaptureJs(state.params, lastMirroredMorgIdx);
        if (cap) {
          lastMirroredMorgIdx = cap.index;
          state.telemetry.ampA = {
            ...state.telemetry.ampA,
            loaded: true,
            path: `/assets/models/morg/${cap.file}`,
            name: `Morgan AC20 Deluxe · ${cap.tag}`,
            architecture: 'SlimmableContainer',
            slimmable: true,
            a2Full: (state.params.ampAA2Full ?? 1) >= 0.5,
            skinHint: 'morgan_ac20',
          };
          emitTelemetry(state.telemetry);
          if (workletNode && ioState.workletReady) {
            ensureVfsFile(`/assets/models/morg/${cap.file}`, `dsp-assets/models/morg/${cap.file}`).catch(() => {});
          }
        }
      }
      if (id.startsWith('prs') && state.effectiveSkin === 'prs_mt15' && lastMirroredPrsIdx !== -2) {
        const cap = resolvePrsCaptureJs(state.params, lastMirroredPrsIdx);
        if (cap) {
          lastMirroredPrsIdx = cap.index;
          state.telemetry.ampA = {
            ...state.telemetry.ampA,
            loaded: true,
            path: `/assets/models/prs/${cap.file}`,
            name: `PRS MT 15 · ${cap.tag}`,
            architecture: 'SlimmableContainer',
            slimmable: true,
            a2Full: (state.params.ampAA2Full ?? 1) >= 0.5,
            skinHint: 'prs_mt15',
          };
          emitTelemetry(state.telemetry);
          if (workletNode && ioState.workletReady) {
            ensureVfsFile(`/assets/models/prs/${cap.file}`, `dsp-assets/models/prs/${cap.file}`).catch(() => {});
          }
        }
      }
      if (id.startsWith('pv') && state.effectiveSkin === 'peavey_5150' && lastMirroredPv5150Idx !== -2) {
        const cap = resolvePv5150CaptureJs(state.params, lastMirroredPv5150Idx);
        if (cap) {
          lastMirroredPv5150Idx = cap.index;
          state.telemetry.ampA = {
            ...state.telemetry.ampA,
            loaded: true,
            path: `/assets/models/pv5150/${cap.file}`,
            name: `Peavey 5150 · ${cap.tag}`,
            architecture: 'SlimmableContainer',
            slimmable: true,
            a2Full: (state.params.ampAA2Full ?? 1) >= 0.5,
            skinHint: 'peavey_5150',
          };
          emitTelemetry(state.telemetry);
          if (workletNode && ioState.workletReady) {
            ensureVfsFile(`/assets/models/pv5150/${cap.file}`, `dsp-assets/models/pv5150/${cap.file}`).catch(() => {});
          }
        }
      }
      if (id.startsWith('evh') && state.effectiveSkin === 'evh_5150iii_stealth' && lastMirroredEv5153Idx !== -2) {
        const cap = resolveEv5153CaptureJs(state.params, lastMirroredEv5153Idx);
        if (cap) {
          lastMirroredEv5153Idx = cap.index;
          state.telemetry.ampA = {
            ...state.telemetry.ampA,
            loaded: true,
            path: `/assets/models/ev5153/${cap.file}`,
            name: `EVH 5150III Stealth · ${cap.tag}`,
            architecture: 'SlimmableContainer',
            slimmable: true,
            a2Full: (state.params.ampAA2Full ?? 1) >= 0.5,
            skinHint: 'evh_5150iii_stealth',
          };
          emitTelemetry(state.telemetry);
          if (workletNode && ioState.workletReady) {
            ensureVfsFile(`/assets/models/ev5153/${cap.file}`, `dsp-assets/models/ev5153/${cap.file}`).catch(() => {});
          }
        }
      }
      if (id.startsWith('trCrs') && state.effectiveSkin === 'tworock_classic' && lastMirroredTrCrsIdx !== -2) {
        const cap = resolveTrCrsCaptureJs(state.params, lastMirroredTrCrsIdx);
        if (cap) {
          lastMirroredTrCrsIdx = cap.index;
          state.telemetry.ampA = { ...state.telemetry.ampA, loaded: true, path: `/assets/models/trcrs/${cap.file}`, name: `Two-Rock Classic Reverb · ${cap.tag}`, architecture: 'WaveNet', slimmable: false, a2Full: (state.params.ampAA2Full ?? 1) >= 0.5, skinHint: 'tworock_classic' };
          emitTelemetry(state.telemetry);
          if (workletNode && ioState.workletReady) ensureVfsFile(`/assets/models/trcrs/${cap.file}`, `dsp-assets/models/trcrs/${cap.file}`).catch(() => {});
        }
      }
      if (id.startsWith('trSxs') && state.effectiveSkin === 'tworock_sss' && lastMirroredTrSxsIdx !== -2) {
        const cap = resolveTrSxsCaptureJs(state.params, lastMirroredTrSxsIdx);
        if (cap) {
          lastMirroredTrSxsIdx = cap.index;
          state.telemetry.ampA = { ...state.telemetry.ampA, loaded: true, path: `/assets/models/trsxs/${cap.file}`, name: `Two-Rock Silver Sterling · ${cap.tag}`, architecture: 'SlimmableContainer', slimmable: true, a2Full: (state.params.ampAA2Full ?? 1) >= 0.5, skinHint: 'tworock_sss' };
          emitTelemetry(state.telemetry);
          if (workletNode && ioState.workletReady) ensureVfsFile(`/assets/models/trsxs/${cap.file}`, `dsp-assets/models/trsxs/${cap.file}`).catch(() => {});
        }
      }
      if (id.startsWith('trTs1') && state.effectiveSkin === 'tworock_ts1' && lastMirroredTrOd50Idx !== -2) {
        const cap = resolveTrOd50CaptureJs(state.params, lastMirroredTrOd50Idx);
        if (cap) {
          lastMirroredTrOd50Idx = cap.index;
          state.telemetry.ampA = { ...state.telemetry.ampA, loaded: true, path: `/assets/models/trod50/${cap.file}`, name: `Two-Rock TS1 · ${cap.tag}`, architecture: 'WaveNet', slimmable: false, a2Full: (state.params.ampAA2Full ?? 1) >= 0.5, skinHint: 'tworock_ts1' };
          emitTelemetry(state.telemetry);
          if (workletNode && ioState.workletReady) ensureVfsFile(`/assets/models/trod50/${cap.file}`, `dsp-assets/models/trod50/${cap.file}`).catch(() => {});
        }
      }
      if (id.startsWith('trTcl') && state.effectiveSkin === 'tworock_trad_clean' && lastMirroredTrTclIdx !== -2) {
        const cap = resolveTrTclCaptureJs(state.params, lastMirroredTrTclIdx);
        if (cap) {
          lastMirroredTrTclIdx = cap.index;
          state.telemetry.ampA = { ...state.telemetry.ampA, loaded: true, path: `/assets/models/trtcl/${cap.file}`, name: `Two-Rock Traditional Clean · ${cap.tag}`, architecture: 'WaveNet', slimmable: false, a2Full: (state.params.ampAA2Full ?? 1) >= 0.5, skinHint: 'tworock_trad_clean' };
          emitTelemetry(state.telemetry);
          if (workletNode && ioState.workletReady) ensureVfsFile(`/assets/models/trtcl/${cap.file}`, `dsp-assets/models/trtcl/${cap.file}`).catch(() => {});
        }
      }
      if (id.startsWith('mesa') && state.effectiveSkin === 'mesa_rectifier_revc' && lastMirroredMesaIdx !== -2) {
        const cap = resolveMesaCaptureJs(state.params, lastMirroredMesaIdx);
        if (cap) {
          lastMirroredMesaIdx = cap.index;
          state.telemetry.ampA = { ...state.telemetry.ampA, loaded: true, path: `/assets/models/mesdrec/${cap.file}`, name: `Mesa Dual Rectifier · ${cap.tag}`, architecture: 'SlimmableContainer', slimmable: true, a2Full: (state.params.ampAA2Full ?? 1) >= 0.5, skinHint: 'mesa_rectifier_revc' };
          emitTelemetry(state.telemetry);
          if (workletNode && ioState.workletReady) ensureVfsFile(`/assets/models/mesdrec/${cap.file}`, `dsp-assets/models/mesdrec/${cap.file}`).catch(() => {});
        }
      }
      if (id.startsWith('orng') && state.effectiveSkin === 'orange_or100' && lastMirroredOrngIdx !== -2) {
        const cap = resolveOrngCaptureJs(state.params, lastMirroredOrngIdx);
        if (cap) {
          lastMirroredOrngIdx = cap.index;
          state.telemetry.ampA = { ...state.telemetry.ampA, loaded: true, path: `/assets/models/orngrv/${cap.file}`, name: `Orange Rockerverb 100 · ${cap.tag}`, architecture: 'WaveNet', slimmable: false, a2Full: (state.params.ampAA2Full ?? 1) >= 0.5, skinHint: 'orange_or100' };
          emitTelemetry(state.telemetry);
          if (workletNode && ioState.workletReady) ensureVfsFile(`/assets/models/orngrv/${cap.file}`, `dsp-assets/models/orngrv/${cap.file}`).catch(() => {});
        }
      }
      if (id.startsWith('jtm') && state.effectiveSkin === 'marshall_jtm100' && lastMirroredMrshJt100Idx !== -2) {
        const cap = resolveMrshJt100CaptureJs(state.params, lastMirroredMrshJt100Idx);
        if (cap) {
          lastMirroredMrshJt100Idx = cap.index;
          state.telemetry.ampA = { ...state.telemetry.ampA, loaded: true, path: `/assets/models/mrshjt100/${cap.file}`, name: `Marshall JTM 45/100 · ${cap.tag}`, architecture: 'SlimmableContainer', slimmable: true, a2Full: (state.params.ampAA2Full ?? 1) >= 0.5, skinHint: 'marshall_jtm100' };
          emitTelemetry(state.telemetry);
          if (workletNode && ioState.workletReady) ensureVfsFile(`/assets/models/mrshjt100/${cap.file}`, `dsp-assets/models/mrshjt100/${cap.file}`).catch(() => {});
        }
      }
      if (id.startsWith('plexi') && state.effectiveSkin === 'marshall_plexi_purple' && lastMirroredMrshPlexiIdx !== -2) {
        const cap = resolveMrshPlexiCaptureJs(state.params, lastMirroredMrshPlexiIdx);
        if (cap) {
          lastMirroredMrshPlexiIdx = cap.index;
          state.telemetry.ampA = { ...state.telemetry.ampA, loaded: true, path: `/assets/models/mrshplexi/${cap.file}`, name: `Marshall Purple Plexi · ${cap.tag}`, architecture: 'SlimmableContainer', slimmable: true, a2Full: (state.params.ampAA2Full ?? 1) >= 0.5, skinHint: 'marshall_plexi_purple' };
          emitTelemetry(state.telemetry);
          if (workletNode && ioState.workletReady) ensureVfsFile(`/assets/models/mrshplexi/${cap.file}`, `dsp-assets/models/mrshplexi/${cap.file}`).catch(() => {});
        }
      }
      if (id.startsWith('jcm') && state.effectiveSkin === 'marshall_jcm800' && lastMirroredMrshJc800Idx !== -2) {
        const cap = resolveMrshJc800CaptureJs(state.params, lastMirroredMrshJc800Idx);
        if (cap) {
          lastMirroredMrshJc800Idx = cap.index;
          state.telemetry.ampA = { ...state.telemetry.ampA, loaded: true, path: `/assets/models/mrshjc800/${cap.file}`, name: `Marshall JCM 800 · ${cap.tag}`, architecture: 'SlimmableContainer', slimmable: true, a2Full: (state.params.ampAA2Full ?? 1) >= 0.5, skinHint: 'marshall_jcm800' };
          emitTelemetry(state.telemetry);
          if (workletNode && ioState.workletReady) ensureVfsFile(`/assets/models/mrshjc800/${cap.file}`, `dsp-assets/models/mrshjc800/${cap.file}`).catch(() => {});
        }
      }
      return { ok: true };
    }

    case 'selectArchetype': {
      const mySeq = ++rigLoadSeq;
      const m = findModel(args.modelId);
      if (!m) return { ok: false, error: `Unknown model: ${args.modelId}` };
      const slot = args.slot === 'ampB' ? 'ampB' : 'ampA';
      const matchCab = args.matchCab !== false;
      const skin = normalizeAmpSkin(m.skin || m.id);

      let ampParamPatch = null;
      let customModel = null;
      let dyn = null;

      if (slot === 'ampA') {
        state.skinMode = m.skin || skin;
        state.effectiveSkin = m.skin || skin;
        state.telemetry.skinMode = state.skinMode;
        state.telemetry.effectiveSkin = state.effectiveSkin;
        ampParamPatch = resetAmpParamsToFactoryJs(skin);
        const ampDef = applyAmpDefaultToStateJs(skin, ampParamPatch);
        customModel = ampDef.customModelPath ? findModel(ampDef.customModelPath) : null;
        if (customModel) {
          setMirroredIdxForSkin(skin, -2);
        } else {
          dyn = resolveDynamicCaptureForSkinJs(skin, state.params, -1);
          if (dyn?.cap) setMirroredIdxForSkin(skin, dyn.cap.index);
        }
      } else {
        dyn = resolveDynamicCaptureForSkinJs(skin, state.params, -1);
        if (dyn?.cap) setMirroredIdxForSkin(skin, dyn.cap.index);
      }

      const ampTarget = customModel || m;
      const targetIrSpec = matchCab ? resolveMatchedCabForSkinJs(skin, m.defaultIr) : '';
      const matchedIr = targetIrSpec ? findIr(targetIrSpec) : null;
      let cabParamPatch = null;
      if (matchCab && matchedIr) {
        if (slot === 'ampA') {
          cabParamPatch = resetCabParamsToFactoryJs();
          state.params.cabABypass = 0;
          state.params.cabAEnabled = 1;
          cabParamPatch.cabABypass = 0;
          cabParamPatch.cabAEnabled = 1;
          applyCabDefaultToStateJs(targetIrSpec, cabParamPatch);
        } else {
          state.params.cabABypass = 0;
          state.params.cabBEnabled = 1;
          cabParamPatch = { cabABypass: 0, cabBEnabled: 1 };
        }
      }

      const triggerBankWarmup = () => {
        if (customModel) return;
        switch (skin) {
          case 'diezel_vh4': ensureVh4BankLoaded().catch(() => {}); break;
          case 'matchless_ac30': ensureMtchBankLoaded().catch(() => {}); break;
          case 'soldano_slo100': ensureSloBankLoaded().catch(() => {}); break;
          case 'fender_supersonic': ensureFndrBankLoaded().catch(() => {}); break;
          case 'morgan_ac20': ensureMorgBankLoaded().catch(() => {}); break;
          case 'prs_mt15': ensurePrsBankLoaded().catch(() => {}); break;
          case 'peavey_5150': ensurePv5150BankLoaded().catch(() => {}); break;
          case 'evh_5150iii_stealth': ensureEv5153BankLoaded().catch(() => {}); break;
          case 'tworock_classic': ensureTrCrsBankLoaded().catch(() => {}); break;
          case 'tworock_sss': ensureTrSxsBankLoaded().catch(() => {}); break;
          case 'tworock_ts1': ensureTrOd50BankLoaded().catch(() => {}); break;
          case 'tworock_trad_clean': ensureTrTclBankLoaded().catch(() => {}); break;
          case 'mesa_rectifier_revc': ensureMesaBankLoaded().catch(() => {}); break;
          case 'orange_or100': ensureOrngBankLoaded().catch(() => {}); break;
          case 'marshall_jtm100': ensureMrshJt100BankLoaded().catch(() => {}); break;
          case 'marshall_plexi_purple': ensureMrshPlexiBankLoaded().catch(() => {}); break;
          case 'marshall_jcm800': ensureMrshJc800BankLoaded().catch(() => {}); break;
          default: break;
        }
      };

      if (workletInitPromise && !ioState.workletReady) {
        await workletInitPromise.catch(() => {});
      }
      if (mySeq !== rigLoadSeq) {
        return { ok: true, stale: true, params: { ...state.params }, telemetry: { ...state.telemetry }, userDefaults: getUserDefaultsSummary() };
      }

      if (workletNode && ioState.workletReady) {
        await ensureVfsFile(ampTarget.fullPath, ampTarget.fetchUrl);
        if (dyn?.cap) {
          await ensureVfsFile(
            `/assets/models/${dyn.subdir}/${dyn.cap.file}`,
            `dsp-assets/models/${dyn.subdir}/${dyn.cap.file}`,
          ).catch(() => {});
        }
        if (mySeq !== rigLoadSeq) {
          return { ok: true, stale: true, params: { ...state.params }, telemetry: { ...state.telemetry }, userDefaults: getUserDefaultsSummary() };
        }
        if (slot === 'ampA') {
          await sendWorkletCmd('setSkinMode', { mode: state.skinMode });
          if (ampParamPatch) {
            await sendWorkletCmd('setParamsBatch', { params: ampParamPatch });
          }
        }
        const res = await sendWorkletCmd('loadAmpModel', {
          slot: slot === 'ampB' ? 1 : 0,
          path: ampTarget.fullPath,
        });
        if (mySeq !== rigLoadSeq) {
          return { ok: true, stale: true, params: { ...state.params }, telemetry: { ...state.telemetry }, userDefaults: getUserDefaultsSummary() };
        }
        triggerBankWarmup();
        if (matchCab && matchedIr) {
          await ensureVfsFile(matchedIr.fullPath, matchedIr.fetchUrl);
          if (mySeq !== rigLoadSeq) {
            return { ok: true, stale: true, params: { ...state.params }, telemetry: { ...state.telemetry }, userDefaults: getUserDefaultsSummary() };
          }
          if (cabParamPatch) {
            await sendWorkletCmd('setParamsBatch', { params: cabParamPatch });
          }
          const cabRes = await sendWorkletCmd('loadCabIr', {
            slot: slot === 'ampB' ? 1 : 0,
            path: matchedIr.fullPath,
          });
          if (mySeq === rigLoadSeq && cabRes.telemetry) emitTelemetry(cabRes.telemetry);
        } else if (mySeq === rigLoadSeq && res.telemetry) {
          emitTelemetry(res.telemetry);
        }
      } else {
        const offlinePath = dyn?.cap ? `/assets/models/${dyn.subdir}/${dyn.cap.file}` : ampTarget.fullPath;
        const offlineName = dyn?.cap ? `${dyn.label} · ${dyn.cap.tag}` : ampTarget.name;
        const isNonSlim = dyn ? !dyn.slim : (ampTarget.architecture !== 'SlimmableContainer');
        state.telemetry[slot] = {
          ...state.telemetry[slot],
          loaded: true,
          path: offlinePath,
          name: offlineName,
          architecture: dyn ? dyn.arch : ampTarget.architecture,
          slimmable: !isNonSlim,
          a2Full: (state.params[slot === 'ampB' ? 'ampBA2Full' : 'ampAA2Full'] ?? 1) >= 0.5,
          skinHint: m.skin || skin,
        };
        if (matchCab && matchedIr) {
          const cabSlot = slot === 'ampB' ? 'cabB' : 'cabA';
          state.telemetry[cabSlot] = {
            ...state.telemetry[cabSlot],
            loaded: true,
            path: matchedIr.fullPath,
            name: matchedIr.name,
            numChannels: 2,
            sourceSampleRate: 48000,
          };
        }
        emitTelemetry(state.telemetry);
      }

      return {
        ok: true,
        params: { ...state.params },
        telemetry: { ...state.telemetry },
        userDefaults: getUserDefaultsSummary(),
      };
    }

    case 'loadModel': {
      const slot = args.slot || 'ampA';
      const rawPath = String(args.path || '');
      const matHit = findMatrixCaptureByPath(rawPath);
      const m = matHit ? null : findModel(rawPath);
      const targetPath = matHit ? matHit.fullPath : (m ? m.fullPath : rawPath);
      const fetchUrl = matHit ? ('dsp-assets' + matHit.fullPath.slice('/assets'.length)) : m?.fetchUrl;

      if (slot === 'ampA') {
        if (matHit) {
          setMirroredIdxForSkin(matHit.skin, matHit.capture.index);
        } else if (m) {
          setMirroredIdxForSkin(state.effectiveSkin, -2);
        }
      }

      if (workletInitPromise && !ioState.workletReady) {
        await workletInitPromise.catch(() => {});
      }

      if (workletNode && ioState.workletReady) {
        if (targetPath) await ensureVfsFile(targetPath, fetchUrl);
        if (slot === 'pedal') {
          const res = await sendWorkletCmd('loadPedalModel', { path: targetPath });
          if (res.telemetry) emitTelemetry(res.telemetry);
          return { ok: res.ok, error: res.error || '', telemetry: { ...state.telemetry } };
        }
        const res = await sendWorkletCmd('loadAmpModel', {
          slot: slot === 'ampB' ? 1 : 0,
          path: targetPath,
        });
        if (res.telemetry) {
          const merged = { ...res.telemetry };
          const key = slot === 'ampB' ? 'ampB' : 'ampA';
          if (matHit && merged[key]) {
            merged[key] = {
              ...merged[key],
              loaded: true,
              path: targetPath,
              name: matHit.displayName,
              architecture: matHit.bank.architecture,
              slimmable: matHit.bank.slimmable,
              a2Full: (state.params.ampAA2Full ?? 1) >= 0.5,
              skinHint: matHit.skin,
            };
          } else if (m && merged[key]) {
            merged[key] = {
              ...merged[key],
              loaded: true,
              path: targetPath,
              name: m.name,
              architecture: m.architecture,
            };
          }
          emitTelemetry(merged);
        }
        return { ok: res.ok, error: res.error || '', telemetry: { ...state.telemetry } };
      }

      if (matHit) {
        const key = slot === 'pedal' ? 'pedal' : (slot === 'ampB' ? 'ampB' : 'ampA');
        state.telemetry[key] = {
          ...state.telemetry[key],
          loaded: true,
          path: targetPath,
          name: matHit.displayName,
          architecture: matHit.bank.architecture,
          slimmable: matHit.bank.slimmable,
          a2Full: (state.params.ampAA2Full ?? 1) >= 0.5,
          skinHint: matHit.skin,
        };
        emitTelemetry(state.telemetry);
      } else if (m) {
        const key = slot === 'pedal' ? 'pedal' : (slot === 'ampB' ? 'ampB' : 'ampA');
        state.telemetry[key] = { ...state.telemetry[key], loaded: true, path: targetPath, name: m.name, architecture: m.architecture };
        emitTelemetry(state.telemetry);
      }
      return { ok: true, telemetry: { ...state.telemetry } };
    }

    case 'loadIr': {
      const slot = args.slot === 'cabB' ? 'cabB' : 'cabA';
      const rawPath = String(args.path || '');
      const ir = findIr(rawPath);
      const targetPath = ir ? ir.fullPath : rawPath;
      const preserveParams = Boolean(args.preserveParams);

      let cabParamPatch = null;
      if (slot === 'cabA' && !preserveParams) {
        cabParamPatch = resetCabParamsToFactoryJs();
        state.params.cabABypass = 0;
        state.params.cabAEnabled = 1;
        cabParamPatch.cabABypass = 0;
        cabParamPatch.cabAEnabled = 1;
        applyCabDefaultToStateJs(targetPath || rawPath, cabParamPatch);
      }

      if (workletInitPromise && !ioState.workletReady) {
        await workletInitPromise.catch(() => {});
      }

      if (workletNode && ioState.workletReady) {
        if (cabParamPatch) {
          await sendWorkletCmd('setParamsBatch', { params: cabParamPatch });
        }
        if (targetPath) await ensureVfsFile(targetPath, ir?.fetchUrl);
        const res = await sendWorkletCmd('loadCabIr', {
          slot: slot === 'cabB' ? 1 : 0,
          path: targetPath,
        });
        if (res.telemetry) emitTelemetry(res.telemetry);
        return {
          ok: res.ok,
          error: res.error || '',
          params: { ...state.params },
          telemetry: { ...state.telemetry },
          userDefaults: getUserDefaultsSummary(),
        };
      }

      if (ir) {
        state.telemetry[slot] = { ...state.telemetry[slot], loaded: true, path: targetPath, name: ir.name, numChannels: 2, sourceSampleRate: 48000 };
        emitTelemetry(state.telemetry);
      }
      return {
        ok: true,
        params: { ...state.params },
        telemetry: { ...state.telemetry },
        userDefaults: getUserDefaultsSummary(),
      };
    }

    case 'uploadFileBase64': {
      const safeName = sanitizeFilename(args.filename || 'upload.nam');
      const kind = args.kind || (safeName.toLowerCase().endsWith('.wav') ? 'ir' : 'nam');
      const slot = args.slot || '';
      const bytes = decodeBase64ToBytes(args.base64 || '');
      const vfsPath = `/uploads/${kind}/${safeName}`;
      fetchedBytesCache.set(vfsPath, bytes);

      await ensureAudioEngineReady();
      await sendWorkletCmd('writeFile', { path: vfsPath, data: bytes });
      vfsLoadedSet.add(vfsPath);

      let res;
      if (kind === 'ir' || slot === 'cabA' || slot === 'cabB') {
        if (!findIr(vfsPath)) {
          state.irs.push({
            id: safeName.replace(/\.wav$/i, ''),
            file: safeName,
            fullPath: vfsPath,
            name: safeName,
            cabSkin: 'cab_boutique_weave',
            speaker: 'User Uploaded IR',
            source: 'Local Browser Import',
            isBundled: false,
          });
        }
        res = await sendWorkletCmd('loadCabIr', { slot: slot === 'cabB' ? 1 : 0, path: vfsPath });
      } else if (slot === 'pedal') {
        res = await sendWorkletCmd('loadPedalModel', { path: vfsPath });
      } else {
        if (!findModel(vfsPath)) {
          state.models.push({
            id: safeName.replace(/\.nam$/i, ''),
            file: safeName,
            fullPath: vfsPath,
            name: safeName.replace(/\.nam$/i, ''),
            make: 'USER',
            gearType: 'amp',
            skin: state.effectiveSkin || 'morgan_ac20',
            architecture: 'NAM Capture',
            description: 'Uploaded into browser WebAssembly MEMFS',
            isBundled: false,
          });
        }
        res = await sendWorkletCmd('loadAmpModel', { slot: slot === 'ampB' ? 1 : 0, path: vfsPath });
      }
      if (res?.telemetry) emitTelemetry(res.telemetry);
      return {
        ok: res ? Boolean(res.ok) : true,
        error: res?.error || '',
        path: vfsPath,
        models: state.models,
        irs: state.irs,
        telemetry: { ...state.telemetry },
      };
    }

    case 'browseLocalFile': {
      const kind = args.kind || 'nam';
      const slot = args.slot || (kind === 'ir' ? 'cabA' : 'ampA');
      return new Promise((resolve) => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = kind === 'ir' ? '.wav' : '.nam,.wav';
        input.onchange = async () => {
          const file = input.files && input.files[0];
          if (!file) {
            resolve({ ok: false, error: 'Cancelled' });
            return;
          }
          const bytes = new Uint8Array(await file.arrayBuffer());
          const actualKind = file.name.toLowerCase().endsWith('.wav') ? 'ir' : 'nam';
          const vfsPath = `/uploads/${actualKind}/${sanitizeFilename(file.name)}`;
          fetchedBytesCache.set(vfsPath, bytes);
          await ensureAudioEngineReady();
          await sendWorkletCmd('writeFile', { path: vfsPath, data: bytes });
          vfsLoadedSet.add(vfsPath);

          let res;
          if (actualKind === 'ir' || slot === 'cabA' || slot === 'cabB') {
            res = await sendWorkletCmd('loadCabIr', { slot: slot === 'cabB' ? 1 : 0, path: vfsPath });
          } else if (slot === 'pedal') {
            res = await sendWorkletCmd('loadPedalModel', { path: vfsPath });
          } else {
            res = await sendWorkletCmd('loadAmpModel', { slot: slot === 'ampB' ? 1 : 0, path: vfsPath });
          }
          if (res?.telemetry) emitTelemetry(res.telemetry);
          resolve({
            ok: res ? Boolean(res.ok) : true,
            error: res?.error || '',
            path: vfsPath,
            models: state.models,
            irs: state.irs,
            telemetry: { ...state.telemetry },
          });
        };
        input.click();
      });
    }

    case 'selectPreset': {
      const mySeq = ++rigLoadSeq;
      const p = applyMirrorPreset(args.id);
      if (!p) return { ok: false, error: 'Preset not found' };

      if (workletInitPromise && !ioState.workletReady) {
        await workletInitPromise.catch(() => {});
      }
      if (mySeq !== rigLoadSeq) {
        return { ok: true, stale: true, activePresetId: state.activePresetId, params: { ...state.params }, telemetry: { ...state.telemetry } };
      }

      if (workletNode && ioState.workletReady) {
        const toLoad = [
          findModel(p.ampAModel),
          findModel(p.ampBModel),
          findModel(p.pedalModel),
          findIr(p.cabAIr),
          findIr(p.cabBIr),
        ].filter(Boolean);
        await Promise.all(toLoad.map((item) => ensureVfsFile(item.fullPath, item.fetchUrl).catch(() => {})));
        if (mySeq !== rigLoadSeq) {
          return { ok: true, stale: true, activePresetId: state.activePresetId, params: { ...state.params }, telemetry: { ...state.telemetry } };
        }
        await sendWorkletCmd('setParamsBatch', { params: { ...state.params } });
        await sendWorkletCmd('setSkinMode', { mode: state.skinMode });

        const aPath = findModel(p.ampAModel)?.fullPath || p.ampAModel || '';
        const bPath = findModel(p.ampBModel)?.fullPath || p.ampBModel || '';
        const pedPath = findModel(p.pedalModel)?.fullPath || p.pedalModel || '';
        const cAPath = findIr(p.cabAIr)?.fullPath || p.cabAIr || '';
        const cBPath = findIr(p.cabBIr)?.fullPath || p.cabBIr || '';
        const usesVh4 = aPath.includes('diezel-vh4') || bPath.includes('diezel-vh4') || aPath.includes('/vh4/') || bPath.includes('/vh4/');
        if (usesVh4) {
          const cap = resolveVh4CaptureJs(state.params, -1);
          if (cap) {
            lastMirroredVh4Idx = cap.index;
            await ensureVfsFile(`/assets/models/vh4/${cap.file}`, `dsp-assets/models/vh4/${cap.file}`).catch(() => {});
          }
          ensureVh4BankLoaded().catch(() => {});
        }
        const usesMtch = aPath.includes('matchless-ac30') || bPath.includes('matchless-ac30') || aPath.includes('/mtch/') || bPath.includes('/mtch/');
        if (usesMtch) {
          const cap = resolveMtchCaptureJs(state.params, -1);
          if (cap) {
            lastMirroredMtchIdx = cap.index;
            await ensureVfsFile(`/assets/models/mtch/${cap.file}`, `dsp-assets/models/mtch/${cap.file}`).catch(() => {});
          }
          ensureMtchBankLoaded().catch(() => {});
        }
        const usesSlo = aPath.includes('soldano-slo-100') || bPath.includes('soldano-slo-100') || aPath.includes('/slo/') || bPath.includes('/slo/');
        if (usesSlo) {
          const cap = resolveSloCaptureJs(state.params, -1);
          if (cap) {
            lastMirroredSloIdx = cap.index;
            await ensureVfsFile(`/assets/models/slo/${cap.file}`, `dsp-assets/models/slo/${cap.file}`).catch(() => {});
          }
          ensureSloBankLoaded().catch(() => {});
        }
        const usesFndr = aPath.includes('fender-supersonic') || bPath.includes('fender-supersonic') || aPath.includes('/fndr/') || bPath.includes('/fndr/');
        if (usesFndr) {
          const cap = resolveFndrCaptureJs(state.params, -1);
          if (cap) {
            lastMirroredFndrIdx = cap.index;
            await ensureVfsFile(`/assets/models/fndr/${cap.file}`, `dsp-assets/models/fndr/${cap.file}`).catch(() => {});
          }
          ensureFndrBankLoaded().catch(() => {});
        }
        const usesMorg = aPath.includes('morgan-ac20') || bPath.includes('morgan-ac20') || aPath.includes('/morg/') || bPath.includes('/morg/');
        if (usesMorg) {
          const cap = resolveMorgCaptureJs(state.params, -1);
          if (cap) {
            lastMirroredMorgIdx = cap.index;
            await ensureVfsFile(`/assets/models/morg/${cap.file}`, `dsp-assets/models/morg/${cap.file}`).catch(() => {});
          }
          ensureMorgBankLoaded().catch(() => {});
        }
        const usesPrs = aPath.includes('prs-mt15') || bPath.includes('prs-mt15') || aPath.includes('/prs/') || bPath.includes('/prs/');
        if (usesPrs) {
          const cap = resolvePrsCaptureJs(state.params, -1);
          if (cap) {
            lastMirroredPrsIdx = cap.index;
            await ensureVfsFile(`/assets/models/prs/${cap.file}`, `dsp-assets/models/prs/${cap.file}`).catch(() => {});
          }
          ensurePrsBankLoaded().catch(() => {});
        }
        const usesPv5150 = aPath.includes('peavey-5150') || bPath.includes('peavey-5150') || aPath.includes('/pv5150/') || bPath.includes('/pv5150/');
        if (usesPv5150) {
          const cap = resolvePv5150CaptureJs(state.params, -1);
          if (cap) {
            lastMirroredPv5150Idx = cap.index;
            await ensureVfsFile(`/assets/models/pv5150/${cap.file}`, `dsp-assets/models/pv5150/${cap.file}`).catch(() => {});
          }
          ensurePv5150BankLoaded().catch(() => {});
        }
        const usesEv5153 = aPath.includes('evh-5150iii-stealth') || bPath.includes('evh-5150iii-stealth') || aPath.includes('/ev5153/') || bPath.includes('/ev5153/');
        if (usesEv5153) {
          const cap = resolveEv5153CaptureJs(state.params, -1);
          if (cap) {
            lastMirroredEv5153Idx = cap.index;
            await ensureVfsFile(`/assets/models/ev5153/${cap.file}`, `dsp-assets/models/ev5153/${cap.file}`).catch(() => {});
          }
          ensureEv5153BankLoaded().catch(() => {});
        }
        const usesTrCrs = aPath.includes('tworock-classic-reverb') || bPath.includes('tworock-classic-reverb') || aPath.includes('/trcrs/') || bPath.includes('/trcrs/');
        if (usesTrCrs) {
          const cap = resolveTrCrsCaptureJs(state.params, -1);
          if (cap) {
            lastMirroredTrCrsIdx = cap.index;
            await ensureVfsFile(`/assets/models/trcrs/${cap.file}`, `dsp-assets/models/trcrs/${cap.file}`).catch(() => {});
          }
          ensureTrCrsBankLoaded().catch(() => {});
        }
        const usesTrSxs = aPath.includes('tworock-sss') || bPath.includes('tworock-sss') || aPath.includes('/trsxs/') || bPath.includes('/trsxs/');
        if (usesTrSxs) {
          const cap = resolveTrSxsCaptureJs(state.params, -1);
          if (cap) {
            lastMirroredTrSxsIdx = cap.index;
            await ensureVfsFile(`/assets/models/trsxs/${cap.file}`, `dsp-assets/models/trsxs/${cap.file}`).catch(() => {});
          }
          ensureTrSxsBankLoaded().catch(() => {});
        }
        const usesTrOd50 = aPath.includes('tworock-ts1') || bPath.includes('tworock-ts1') || aPath.includes('/trod50/') || bPath.includes('/trod50/');
        if (usesTrOd50) {
          const cap = resolveTrOd50CaptureJs(state.params, -1);
          if (cap) {
            lastMirroredTrOd50Idx = cap.index;
            await ensureVfsFile(`/assets/models/trod50/${cap.file}`, `dsp-assets/models/trod50/${cap.file}`).catch(() => {});
          }
          ensureTrOd50BankLoaded().catch(() => {});
        }
        const usesTrTcl = aPath.includes('tworock-trad-clean') || bPath.includes('tworock-trad-clean') || aPath.includes('/trtcl/') || bPath.includes('/trtcl/');
        if (usesTrTcl) {
          const cap = resolveTrTclCaptureJs(state.params, -1);
          if (cap) {
            lastMirroredTrTclIdx = cap.index;
            await ensureVfsFile(`/assets/models/trtcl/${cap.file}`, `dsp-assets/models/trtcl/${cap.file}`).catch(() => {});
          }
          ensureTrTclBankLoaded().catch(() => {});
        }
        const usesMesa = aPath.includes('mesa-dual-rectifier-revc') || bPath.includes('mesa-dual-rectifier-revc') || aPath.includes('mesa-rectifier-revc') || bPath.includes('mesa-rectifier-revc') || aPath.includes('/mesdrec/') || bPath.includes('/mesdrec/');
        if (usesMesa) {
          const cap = resolveMesaCaptureJs(state.params, -1);
          if (cap) {
            lastMirroredMesaIdx = cap.index;
            await ensureVfsFile(`/assets/models/mesdrec/${cap.file}`, `dsp-assets/models/mesdrec/${cap.file}`).catch(() => {});
          }
          ensureMesaBankLoaded().catch(() => {});
        }
        const usesOrng = aPath.includes('orange-rockerverb-100') || bPath.includes('orange-rockerverb-100') || aPath.includes('orange-or100') || bPath.includes('orange-or100') || aPath.includes('/orngrv/') || bPath.includes('/orngrv/');
        if (usesOrng) {
          const cap = resolveOrngCaptureJs(state.params, -1);
          if (cap) {
            lastMirroredOrngIdx = cap.index;
            await ensureVfsFile(`/assets/models/orngrv/${cap.file}`, `dsp-assets/models/orngrv/${cap.file}`).catch(() => {});
          }
          ensureOrngBankLoaded().catch(() => {});
        }
        const usesMrshJt100 = aPath.includes('marshall-jtm100') || bPath.includes('marshall-jtm100') || aPath.includes('/mrshjt100/') || bPath.includes('/mrshjt100/');
        if (usesMrshJt100) {
          const cap = resolveMrshJt100CaptureJs(state.params, -1);
          if (cap) {
            lastMirroredMrshJt100Idx = cap.index;
            await ensureVfsFile(`/assets/models/mrshjt100/${cap.file}`, `dsp-assets/models/mrshjt100/${cap.file}`).catch(() => {});
          }
          ensureMrshJt100BankLoaded().catch(() => {});
        }
        const usesMrshPlexi = aPath.includes('marshall-plexi-purple') || bPath.includes('marshall-plexi-purple') || aPath.includes('marshall-jmp') || bPath.includes('marshall-jmp') || aPath.includes('/mrshplexi/') || bPath.includes('/mrshplexi/');
        if (usesMrshPlexi) {
          const cap = resolveMrshPlexiCaptureJs(state.params, -1);
          if (cap) {
            lastMirroredMrshPlexiIdx = cap.index;
            await ensureVfsFile(`/assets/models/mrshplexi/${cap.file}`, `dsp-assets/models/mrshplexi/${cap.file}`).catch(() => {});
          }
          ensureMrshPlexiBankLoaded().catch(() => {});
        }
        const usesMrshJc800 = aPath.includes('marshall-jcm800') || bPath.includes('marshall-jcm800') || aPath.includes('/mrshjc800/') || bPath.includes('/mrshjc800/');
        if (usesMrshJc800) {
          const cap = resolveMrshJc800CaptureJs(state.params, -1);
          if (cap) {
            lastMirroredMrshJc800Idx = cap.index;
            await ensureVfsFile(`/assets/models/mrshjc800/${cap.file}`, `dsp-assets/models/mrshjc800/${cap.file}`).catch(() => {});
          }
          ensureMrshJc800BankLoaded().catch(() => {});
        }

        if (aPath && mySeq === rigLoadSeq) await sendWorkletCmd('loadAmpModel', { slot: 0, path: aPath });
        if (bPath && mySeq === rigLoadSeq) await sendWorkletCmd('loadAmpModel', { slot: 1, path: bPath });
        if (pedPath && mySeq === rigLoadSeq) await sendWorkletCmd('loadPedalModel', { path: pedPath });
        if (cAPath && mySeq === rigLoadSeq) await sendWorkletCmd('loadCabIr', { slot: 0, path: cAPath });
        if (mySeq !== rigLoadSeq) {
          return { ok: true, stale: true, activePresetId: state.activePresetId, params: { ...state.params }, telemetry: { ...state.telemetry } };
        }
        const finalRes = cBPath
          ? await sendWorkletCmd('loadCabIr', { slot: 1, path: cBPath })
          : await sendWorkletCmd('getState', {});
        if (mySeq === rigLoadSeq && finalRes?.telemetry) emitTelemetry(finalRes.telemetry);
      } else {
        emitTelemetry(state.telemetry);
      }

      return {
        ok: true,
        activePresetId: state.activePresetId,
        params: { ...state.params },
        telemetry: { ...state.telemetry },
      };
    }

    case 'saveUserPreset': {
      const name = String(args.name || 'Custom Web Rig').trim() || 'Custom Web Rig';
      const id = 'user-' + sanitizeFilename(name.toLowerCase());
      const newPreset = {
        id,
        name,
        category: 'User',
        skin: state.skinMode || state.effectiveSkin || 'auto',
        ampAModel: state.telemetry.ampA?.path || '',
        ampBModel: state.telemetry.ampB?.path || '',
        pedalModel: state.telemetry.pedal?.path || '',
        cabAIr: state.telemetry.cabA?.path || '',
        cabBIr: state.telemetry.cabB?.path || '',
        isUserPreset: true,
        params: { ...state.params },
      };
      const userList = loadUserPresets().filter((x) => x.id !== id);
      userList.push(newPreset);
      writeUserPresets(userList);
      state.presets = [
        ...state.presets.filter((x) => !x.isUserPreset),
        ...userList,
      ];
      state.activePresetId = id;
      return { ok: true, activePresetId: id, presets: state.presets };
    }

    case 'saveAmpDefault': {
      const skin = normalizeAmpSkin(args.skin || state.effectiveSkin || state.telemetry?.effectiveSkin);
      const paramsObj = {};
      for (const [k, v] of Object.entries(state.params)) {
        if (isAmpParamForSkin(k, skin)) paramsObj[k] = Number(v);
      }

      let customModelPath = '';
      const rawPath = String(state.telemetry?.ampA?.path || '');
      if (rawPath) {
        const normPath = rawPath.replace(/\\/g, '/').toLowerCase();
        const sub = matrixSubdirForSkinJs(skin);
        let isNative = Boolean(sub && normPath.includes(sub));
        if (!isNative) {
          const baseName = normPath.split('/').pop() || '';
          isNative = state.models.some(
            (m) => m.isArchetype && normalizeAmpSkin(m.skin) === skin && String(m.file || '').toLowerCase() === baseName,
          );
        }
        if (!isNative) customModelPath = rawPath;
      }

      const d = loadUserDefaults();
      d.ampDefaults[skin] = { params: paramsObj, customModelPath };
      writeUserDefaults(d);
      return {
        ok: true,
        skin,
        userDefaults: getUserDefaultsSummary(),
        telemetry: { ...state.telemetry },
      };
    }

    case 'resetAmpDefault': {
      const skin = normalizeAmpSkin(args.skin || state.effectiveSkin || state.telemetry?.effectiveSkin);
      const d = loadUserDefaults();
      if (d.ampDefaults && skin in d.ampDefaults) {
        delete d.ampDefaults[skin];
        writeUserDefaults(d);
      }
      const patch = resetAmpParamsToFactoryJs(skin);
      const isCurrent = normalizeAmpSkin(state.effectiveSkin || state.telemetry?.effectiveSkin) === skin;
      const baseModel = isCurrent ? getFactoryModelForSkinJs(skin) : null;
      const dyn = isCurrent ? resolveDynamicCaptureForSkinJs(skin, state.params, -1) : null;
      if (dyn?.cap) setMirroredIdxForSkin(skin, dyn.cap.index);

      if (workletNode && ioState.workletReady) {
        await sendWorkletCmd('setParamsBatch', { params: patch });
        if (baseModel) {
          await ensureVfsFile(baseModel.fullPath, baseModel.fetchUrl);
          if (dyn?.cap) {
            await ensureVfsFile(`/assets/models/${dyn.subdir}/${dyn.cap.file}`, `dsp-assets/models/${dyn.subdir}/${dyn.cap.file}`).catch(() => {});
          }
          const res = await sendWorkletCmd('loadAmpModel', { slot: 0, path: baseModel.fullPath });
          if (res?.telemetry) emitTelemetry(res.telemetry);
        }
      } else if (isCurrent && baseModel) {
        state.telemetry.ampA = {
          ...state.telemetry.ampA,
          loaded: true,
          path: dyn?.cap ? `/assets/models/${dyn.subdir}/${dyn.cap.file}` : baseModel.fullPath,
          name: dyn?.cap ? `${dyn.label} · ${dyn.cap.tag}` : baseModel.name,
          architecture: dyn ? dyn.arch : baseModel.architecture,
          slimmable: dyn ? dyn.slim : (baseModel.architecture === 'SlimmableContainer'),
          a2Full: (state.params.ampAA2Full ?? 1) >= 0.5,
          skinHint: skin,
        };
        emitTelemetry(state.telemetry);
      }

      return {
        ok: true,
        skin,
        params: { ...state.params },
        userDefaults: getUserDefaultsSummary(),
        telemetry: { ...state.telemetry },
      };
    }

    case 'saveCabDefault': {
      const target = String(args.cab || state.telemetry?.cabA?.path || '');
      const cabKey = normalizeCabKey(target);
      if (!cabKey) return { ok: false, error: 'No active cabinet' };
      const paramsObj = {};
      for (const k of CAB_DEFAULT_PARAM_IDS) {
        if (k in state.params) paramsObj[k] = Number(state.params[k]);
      }
      const d = loadUserDefaults();
      d.cabDefaults[cabKey] = { params: paramsObj };
      writeUserDefaults(d);
      return {
        ok: true,
        cabKey,
        userDefaults: getUserDefaultsSummary(),
        telemetry: { ...state.telemetry },
      };
    }

    case 'resetCabDefault': {
      const target = String(args.cab || state.telemetry?.cabA?.path || '');
      const cabKey = normalizeCabKey(target);
      const d = loadUserDefaults();
      if (cabKey && d.cabDefaults && cabKey in d.cabDefaults) {
        delete d.cabDefaults[cabKey];
        writeUserDefaults(d);
      }
      const activeKey = normalizeCabKey(state.telemetry?.cabA?.path || '');
      if (!cabKey || activeKey === cabKey) {
        const patch = resetCabParamsToFactoryJs();
        if (workletNode && ioState.workletReady) {
          await sendWorkletCmd('setParamsBatch', { params: patch });
        }
      }
      return {
        ok: true,
        cabKey,
        params: { ...state.params },
        userDefaults: getUserDefaultsSummary(),
        telemetry: { ...state.telemetry },
      };
    }

    case 'setMatchedCabPair': {
      const skin = normalizeAmpSkin(args.skin || state.effectiveSkin || state.telemetry?.effectiveSkin);
      const cabTarget = String(args.cabFile || state.telemetry?.cabA?.path || '');
      const ref = toPortableCabRefJs(cabTarget);
      if (!skin || !ref) return { ok: false, error: 'Invalid amp or cabinet for pairing' };
      const d = loadUserDefaults();
      d.matchedCabs[skin] = ref;
      writeUserDefaults(d);
      return {
        ok: true,
        skin,
        cabFile: ref,
        userDefaults: getUserDefaultsSummary(),
        telemetry: { ...state.telemetry },
      };
    }

    case 'resetMatchedCabPair': {
      const skin = normalizeAmpSkin(args.skin || state.effectiveSkin || state.telemetry?.effectiveSkin);
      const d = loadUserDefaults();
      if (d.matchedCabs && skin in d.matchedCabs) {
        delete d.matchedCabs[skin];
        writeUserDefaults(d);
      }
      if (args.reloadCab !== false) {
        const factoryIr = getFactoryDefaultIrForSkinJs(skin);
        const ir = factoryIr ? findIr(factoryIr) : null;
        if (ir) {
          const patch = resetCabParamsToFactoryJs();
          state.params.cabABypass = 0;
          state.params.cabAEnabled = 1;
          patch.cabABypass = 0;
          patch.cabAEnabled = 1;
          applyCabDefaultToStateJs(factoryIr, patch);
          if (workletNode && ioState.workletReady) {
            await sendWorkletCmd('setParamsBatch', { params: patch });
            await ensureVfsFile(ir.fullPath, ir.fetchUrl);
            const cabRes = await sendWorkletCmd('loadCabIr', { slot: 0, path: ir.fullPath });
            if (cabRes?.telemetry) emitTelemetry(cabRes.telemetry);
          } else {
            state.telemetry.cabA = {
              ...state.telemetry.cabA,
              loaded: true,
              path: ir.fullPath,
              name: ir.name,
              numChannels: 2,
              sourceSampleRate: 48000,
            };
            emitTelemetry(state.telemetry);
          }
        }
      }
      return {
        ok: true,
        skin,
        params: { ...state.params },
        userDefaults: getUserDefaultsSummary(),
        telemetry: { ...state.telemetry },
      };
    }

    case 'setAuditionState': {
      auditionState = {
        playing: Boolean(args.playing),
        loop: args.loop !== false,
        rawBypass: Boolean(args.rawBypass),
      };
      await ensureAudioEngineReady();
      if (!auditionWavLoaded) {
        await ensureVfsFile('/assets/audio/di-guitar.wav', 'dsp-assets/audio/di-guitar.wav');
        await sendWorkletCmd('loadAuditionWav', { path: '/assets/audio/di-guitar.wav' });
        auditionWavLoaded = true;
      }
      const res = await sendWorkletCmd('setAuditionState', auditionState);
      if (res?.telemetry) emitTelemetry(res.telemetry);
      return { ok: true, telemetry: { ...state.telemetry } };
    }

    case 't3kConfigureKey':
    case 't3kStartAuth':
    case 't3kDisconnect':
    case 't3kDownloadAndLoad': {
      return {
        ok: false,
        error: 'Cloud OAuth sync requires desktop/plugin host; drag & drop any .NAM or .WAV into the Vault.',
        t3kStatus: state.t3kStatus,
      };
    }

    case 't3kBrowse': {
      const q = String(args.query || '').toLowerCase();
      const gear = String(args.gear || 'all');
      const tones = state.models
        .filter((m) => (gear === 'all' || m.gearType === gear))
        .filter((m) => !q || m.name.toLowerCase().includes(q) || m.description?.toLowerCase().includes(q))
        .map((m) => ({
          id: m.id,
          name: m.name,
          creator: 'Bundled A2 Vault',
          gear: m.gearType || 'amp',
          description: m.description || '',
          localPath: m.fullPath,
          isBundled: true,
        }));
      return {
        ok: true,
        tones,
        source: 'WebAssembly Bundled A2 Catalog (drop external .nam/.wav files directly into Vault)',
      };
    }

    default:
      return { ok: false, error: `Unsupported WASM RPC: ${method}` };
  }
}
