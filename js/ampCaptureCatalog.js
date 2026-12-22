// Complete NAM Capture Catalog across all 17 dynamic amp head libraries (573 captures)
// plus matching standalone bundled .nam captures from manifest.json.

import { VH4_CAPTURES, resolveVh4CaptureJs } from './vh4Matrix.js?v=103e916841';
import { MTCH_CAPTURES, resolveMtchCaptureJs } from './mtchMatrix.js?v=103e916841';
import { SLO_CAPTURES, resolveSloCaptureJs } from './sloMatrix.js?v=103e916841';
import { FNDR_CAPTURES, resolveFndrCaptureJs } from './fndrMatrix.js?v=103e916841';
import { MORG_CAPTURES, resolveMorgCaptureJs } from './morgMatrix.js?v=103e916841';
import { PRS_CAPTURES, resolvePrsCaptureJs } from './prsMatrix.js?v=103e916841';
import { PV5150_CAPTURES, resolvePv5150CaptureJs } from './pv5150Matrix.js?v=103e916841';
import { EV5153_CAPTURES, resolveEv5153CaptureJs } from './ev5153Matrix.js?v=103e916841';
import { TR_CRS_CAPTURES, resolveTrCrsCaptureJs } from './trCrsMatrix.js?v=103e916841';
import { TR_SXS_CAPTURES, resolveTrSxsCaptureJs } from './trSxsMatrix.js?v=103e916841';
import { TR_OD50_CAPTURES, resolveTrOd50CaptureJs } from './trOd50Matrix.js?v=103e916841';
import { TR_TCL_CAPTURES, resolveTrTclCaptureJs } from './trTclMatrix.js?v=103e916841';
import { MESA_CAPTURES, resolveMesaCaptureJs } from './mesaMatrix.js?v=103e916841';
import { ORNG_CAPTURES, resolveOrngCaptureJs } from './orngMatrix.js?v=103e916841';
import { MRSH_JT100_CAPTURES, resolveMrshJt100CaptureJs } from './mrshJt100Matrix.js?v=103e916841';
import { MRSH_PLEXI_CAPTURES, resolveMrshPlexiCaptureJs } from './mrshPlexiMatrix.js?v=103e916841';
import { MRSH_JC800_CAPTURES, resolveMrshJc800CaptureJs } from './mrshJc800Matrix.js?v=103e916841';

export const SKIN_CAPTURE_BANKS = {
  fender_supersonic: {
    subdir: 'fndr',
    ampName: 'Fender Super-Sonic',
    shortName: 'Super-Sonic',
    architecture: 'SlimmableContainer',
    slimmable: true,
    captures: FNDR_CAPTURES,
    resolve: resolveFndrCaptureJs,
    extraModelIds: [],
  },
  tworock_classic: {
    subdir: 'trcrs',
    ampName: 'Two-Rock Classic Reverb',
    shortName: 'Classic Rev',
    architecture: 'WaveNet',
    slimmable: false,
    captures: TR_CRS_CAPTURES,
    resolve: resolveTrCrsCaptureJs,
    extraModelIds: [],
  },
  tworock_sss: {
    subdir: 'trsxs',
    ampName: 'Two-Rock Silver Sterling',
    shortName: 'Sterling',
    architecture: 'SlimmableContainer',
    slimmable: true,
    captures: TR_SXS_CAPTURES,
    resolve: resolveTrSxsCaptureJs,
    extraModelIds: [],
  },
  tworock_ts1: {
    subdir: 'trod50',
    ampName: 'Two-Rock TS1',
    shortName: 'TS1',
    architecture: 'WaveNet',
    slimmable: false,
    captures: TR_OD50_CAPTURES,
    resolve: resolveTrOd50CaptureJs,
    extraModelIds: [],
  },
  tworock_trad_clean: {
    subdir: 'trtcl',
    ampName: 'Two-Rock Traditional Clean',
    shortName: 'Trad Clean',
    architecture: 'WaveNet',
    slimmable: false,
    captures: TR_TCL_CAPTURES,
    resolve: resolveTrTclCaptureJs,
    extraModelIds: [],
  },
  morgan_ac20: {
    subdir: 'morg',
    ampName: 'Morgan AC20',
    shortName: 'Morgan AC20',
    architecture: 'SlimmableContainer',
    slimmable: true,
    captures: MORG_CAPTURES,
    resolve: resolveMorgCaptureJs,
    extraModelIds: ['dumble'],
  },
  matchless_ac30: {
    subdir: 'mtch',
    ampName: 'Matchless HC-30',
    shortName: 'Matchless HC-30',
    architecture: 'SlimmableContainer',
    slimmable: true,
    captures: MTCH_CAPTURES,
    resolve: resolveMtchCaptureJs,
    extraModelIds: [],
  },
  marshall_jtm100: {
    subdir: 'mrshjt100',
    ampName: 'Marshall JTM 45/100',
    shortName: 'JTM 45/100',
    architecture: 'SlimmableContainer',
    slimmable: true,
    captures: MRSH_JT100_CAPTURES,
    resolve: resolveMrshJt100CaptureJs,
    extraModelIds: [],
  },
  marshall_plexi_purple: {
    subdir: 'mrshplexi',
    ampName: 'Marshall Purple Plexi',
    shortName: 'Purple Plexi',
    architecture: 'SlimmableContainer',
    slimmable: true,
    captures: MRSH_PLEXI_CAPTURES,
    resolve: resolveMrshPlexiCaptureJs,
    extraModelIds: [],
  },
  marshall_jcm800: {
    subdir: 'mrshjc800',
    ampName: 'Marshall JCM 800',
    shortName: 'JCM 800',
    architecture: 'SlimmableContainer',
    slimmable: true,
    captures: MRSH_JC800_CAPTURES,
    resolve: resolveMrshJc800CaptureJs,
    extraModelIds: ['marshall-jmp'],
  },
  orange_or100: {
    subdir: 'orngrv',
    ampName: 'Orange Rockerverb 100',
    shortName: 'Rockerverb 100',
    architecture: 'WaveNet',
    slimmable: false,
    captures: ORNG_CAPTURES,
    resolve: resolveOrngCaptureJs,
    extraModelIds: ['ampeg'],
  },
  prs_mt15: {
    subdir: 'prs',
    ampName: 'PRS MT 15',
    shortName: 'PRS MT 15',
    architecture: 'SlimmableContainer',
    slimmable: true,
    captures: PRS_CAPTURES,
    resolve: resolvePrsCaptureJs,
    extraModelIds: [],
  },
  peavey_5150: {
    subdir: 'pv5150',
    ampName: 'Peavey 5150',
    shortName: 'Peavey 5150',
    architecture: 'SlimmableContainer',
    slimmable: true,
    captures: PV5150_CAPTURES,
    resolve: resolvePv5150CaptureJs,
    extraModelIds: ['peavey-5150-blockletter'],
  },
  evh_5150iii_stealth: {
    subdir: 'ev5153',
    ampName: 'EVH 5150III Stealth',
    shortName: '5150III Stealth',
    architecture: 'SlimmableContainer',
    slimmable: true,
    captures: EV5153_CAPTURES,
    resolve: resolveEv5153CaptureJs,
    extraModelIds: ['5153'],
  },
  soldano_slo100: {
    subdir: 'slo',
    ampName: 'Soldano SLO-100',
    shortName: 'SLO-100',
    architecture: 'SlimmableContainer',
    slimmable: true,
    captures: SLO_CAPTURES,
    resolve: resolveSloCaptureJs,
    extraModelIds: [],
  },
  diezel_vh4: {
    subdir: 'vh4',
    ampName: 'Diezel VH4',
    shortName: 'Diezel VH4',
    architecture: 'SlimmableContainer',
    slimmable: true,
    captures: VH4_CAPTURES,
    resolve: resolveVh4CaptureJs,
    extraModelIds: [],
  },
  mesa_rectifier_revc: {
    subdir: 'mesdrec',
    ampName: 'Mesa Dual Rectifier',
    shortName: 'Dual Recto',
    architecture: 'SlimmableContainer',
    slimmable: true,
    captures: MESA_CAPTURES,
    resolve: resolveMesaCaptureJs,
    extraModelIds: [],
  },
};

const STANDALONE_ONLY_MODEL_IDS = {
  fender_deluxe: ['fender-deluxe', 'jc'],
};

const SKIN_ALIAS = {
  marshall_jmp: 'marshall_plexi_purple',
  orange_rockerverb: 'orange_or100',
  orange_or30: 'orange_or100',
};

export function normalizeSkinForCatalog(skin) {
  return SKIN_ALIAS[skin] || skin || 'morgan_ac20';
}

export function buildParamsPatchForCapture(skin, k) {
  const s = normalizeSkinForCatalog(skin);
  switch (s) {
    case 'diezel_vh4': {
      if (k.toolMode >= 1) {
        return {
          vh4ToolMode: k.toolMode,
          vh4Channel: 2,
          vh4Ch3Gain: k.gain,
          vh4Ch3Volume: k.volume,
          vh4Ch3Treble: k.treble,
          vh4Ch3Mid: k.mid,
          vh4Ch3Bass: k.bass,
          vh4Deep: k.deep,
          vh4Presence: k.presence,
          vh4Master: k.master,
        };
      }
      const pfx = `vh4Ch${k.channel}`;
      const patch = {
        vh4ToolMode: 0,
        vh4Channel: Math.max(0, Math.min(3, k.channel - 1)),
        [`${pfx}Gain`]: k.gain,
        [`${pfx}Volume`]: k.volume,
        [`${pfx}Treble`]: k.treble,
        [`${pfx}Mid`]: k.mid,
        [`${pfx}Bass`]: k.bass,
        vh4Deep: k.deep,
        vh4Presence: k.presence,
        vh4Master: k.master,
      };
      if (k.channel === 1) patch.vh4Ch1Bright = k.bright ? 1 : 0;
      else if (k.channel === 2) patch.vh4Ch2Bright = k.bright ? 1 : 0;
      return patch;
    }

    case 'matchless_ac30': {
      const chIdx = Math.max(0, Math.min(1, k.channel - 1));
      const patch = {
        mtchPedalMode: k.pedalMode >= 1 ? k.pedalMode : 0,
        mtchChannel: chIdx,
        mtchCut: k.cut,
        mtchMaster: k.master,
        mtchMasterBypass: 0,
        mtchHalfPower: k.halfPower ? 1 : 0,
        mtchInputLow: k.inputLow ? 1 : 0,
      };
      if (k.channel === 2) {
        patch.mtchCh2Volume = k.volume;
        patch.mtchCh2Tone = k.tone;
      } else {
        patch.mtchCh1Volume = k.volume;
        patch.mtchCh1Bass = k.bass;
        patch.mtchCh1Treble = k.treble;
      }
      return patch;
    }

    case 'soldano_slo100': {
      const patch = {
        sloChannel: k.channel,
        sloBoost: k.boost ? 1 : 0,
        sloCrunch: k.crunch ? 1 : 0,
        sloBright: k.bright ? 1 : 0,
        sloBass: k.bass,
        sloMid: k.mid,
        sloTreble: k.treble,
        sloPresence: k.presence,
        sloDepth: k.depth,
      };
      if (k.channel === 1) {
        patch.sloOverdrivePreamp = k.preamp;
        patch.sloOverdriveMaster = k.master;
      } else {
        patch.sloNormalPreamp = k.preamp;
        patch.sloNormalMaster = k.master;
      }
      return patch;
    }

    case 'fender_supersonic': {
      if (k.channel === 1) {
        return {
          fndrChannel: 1,
          fndrBurnGain1: k.gain1 || 6.5,
          fndrBurnGain2: k.gain2 || 6.0,
          fndrBurnTreble: k.treble,
          fndrBurnMid: k.mid,
          fndrBurnBass: k.bass,
          fndrBurnVol: k.volume,
        };
      }
      return {
        fndrChannel: 0,
        fndrBassman: k.bassman ? 1 : 0,
        fndrVintageVol: k.volume,
        fndrVintageTreble: k.treble,
        fndrVintageBass: k.bass,
      };
    }

    case 'morgan_ac20':
      return { morgTube: k.tube, morgVolume: k.volume };

    case 'prs_mt15':
      if (k.channel === 1) {
        return {
          prsChannel: 1,
          prsLeadOverdrive: k.pullMode ? 1 : 0,
          prsLeadGain: k.gainOrVol,
        };
      }
      return {
        prsChannel: 0,
        prsCleanBoost: k.pullMode ? 1 : 0,
        prsCleanVolume: k.gainOrVol,
        prsCleanTreble: k.trebleRef,
      };

    case 'peavey_5150': {
      const patch = {
        pvChannel: k.channel,
        pvBoost: k.boost,
        pvCrunch: k.crunch ? 1 : 0,
        pvBright: k.bright ? 1 : 0,
        pvLow: k.low,
        pvMid: k.mid,
        pvHigh: k.high,
        pvResonance: k.resonance,
        pvPresence: k.presence,
      };
      if (k.channel === 1) {
        patch.pvLeadPre = k.pre;
        patch.pvLeadPost = k.post;
      } else {
        patch.pvRhythmPre = k.pre;
        patch.pvRhythmPost = k.post;
      }
      return patch;
    }

    case 'evh_5150iii_stealth': {
      const pfx = k.channel === 0 ? 'evhCh1' : (k.channel === 1 ? 'evhCh2' : 'evhCh3');
      return {
        evhChannel: k.channel,
        [`${pfx}Gain`]: k.gain,
        [`${pfx}Low`]: k.low,
        [`${pfx}Mid`]: k.mid,
        [`${pfx}High`]: k.high,
        [`${pfx}Vol`]: k.volume,
        [`${pfx}Pres`]: k.presence,
        evhResonance: k.resonance,
      };
    }

    case 'tworock_classic': {
      const patch = {
        trCrsBypass: 0,
        trCrsBoost: k.boost,
        trCrsFet: k.fet ? 1 : 0,
        trCrsGain: k.gain,
        trCrsTreble: k.treble,
        trCrsMiddle: k.middle,
        trCrsBass: k.bass,
        trCrsMaster: k.master,
        trCrsContour: k.contour,
        trCrsBright: k.bright ? 1 : 0,
        trCrsMidSw: k.midSw ? 1 : 0,
        trCrsDeepSw: k.deepSw ? 1 : 0,
        trCrsEqMode: k.eqMode ? 1 : 0,
        trCrsGainStruct: k.gainStruct,
      };
      if (k.fet) patch.trCrsFetGain = k.fetGain;
      return patch;
    }

    case 'tworock_sss': {
      const patch = {
        trSxsBypass: 0,
        trSxsBoost: k.boost,
        trSxsFet: k.fet ? 1 : 0,
        trSxsGain: k.gain,
        trSxsTreble: k.treble,
        trSxsMiddle: k.middle,
        trSxsBass: k.bass,
        trSxsMaster: k.master,
        trSxsPresence: k.presence,
        trSxsEqMode: k.eqMode ? 1 : 0,
        trSxsBright: k.bright ? 1 : 0,
        trSxsMidSw: k.midSw ? 1 : 0,
        trSxsDeepSw: k.deepSw ? 1 : 0,
      };
      if (k.fet) patch.trSxsFetLevel = k.fetLevel;
      return patch;
    }

    case 'tworock_ts1': {
      const patch = {
        trTs1Bypass: 0,
        trTs1Channel: k.channel,
        trTs1Treble: k.treble,
        trTs1Middle: k.middle,
        trTs1Bass: k.bass,
        trTs1Master: k.master,
        trTs1Presence: k.presence,
        trTs1Bright: k.bright ? 1 : 0,
        trTs1MidSw: k.midSw ? 1 : 0,
        trTs1EqMode: k.eqMode ? 1 : 0,
      };
      if (k.channel === 0) {
        patch.trTs1Gain = k.gain;
      } else {
        patch.trTs1LeadGain = k.leadGain;
        patch.trTs1LeadMaster = k.leadMaster;
      }
      return patch;
    }

    case 'tworock_trad_clean':
      return {
        trTclBoost: k.boost,
        trTclGain: k.gain,
        trTclTreble: k.treble,
        trTclMiddle: k.middle,
        trTclBass: k.bass,
        trTclMaster: k.master,
        trTclPresence: k.presence,
        trTclBright: k.bright ? 1 : 0,
        trTclMidSw: k.midSw ? 1 : 0,
        trTclDeepSw: k.deepSw ? 1 : 0,
      };

    case 'mesa_rectifier_revc': {
      const pfx = `mesaCh${k.channel + 1}`;
      return {
        mesaChannel: k.channel,
        mesaBoost: k.boost,
        mesaEl34: k.el34 ? 1 : 0,
        [`${pfx}Mode`]: k.mode,
        [`${pfx}Spongy`]: k.spongy ? 1 : 0,
        [`${pfx}Gain`]: k.gain,
        [`${pfx}Treble`]: k.treble,
        [`${pfx}Mid`]: k.mid,
        [`${pfx}Bass`]: k.bass,
        [`${pfx}Pres`]: k.presence,
        [`${pfx}Master`]: k.master,
      };
    }

    case 'orange_or100':
      if (k.channel === 0) {
        return {
          orngChannel: 0,
          orngBoost: k.boost,
          orngCleanVol: k.volume,
          orngCleanBass: k.bass,
          orngCleanTreble: k.treble,
        };
      }
      return {
        orngChannel: 1,
        orngBoost: k.boost,
        orngDirtyGain: k.gain,
        orngDirtyBass: k.bass,
        orngDirtyMid: k.mid,
        orngDirtyTreble: k.treble,
        orngDirtyVol: k.volume,
      };

    case 'marshall_jtm100':
      return {
        jtmChannel: k.channel,
        jtmBoost: k.boost,
        jtmPresence: k.presence,
        jtmBass: k.bass,
        jtmMiddle: k.mid,
        jtmTreble: k.treble,
        jtmLoudness1: k.vol1,
        jtmLoudness2: k.vol2,
      };

    case 'marshall_plexi_purple': {
      const patch = {
        plexiEra: k.era,
        plexiChannel: k.channel,
        plexiPresence: k.presence,
        plexiBass: k.bass,
        plexiMiddle: k.mid,
        plexiTreble: k.treble,
      };
      if (k.channel === 0) {
        patch.plexiVol1 = k.refVol;
      } else if (k.channel === 1) {
        patch.plexiVol2 = k.refVol;
      } else {
        patch.plexiVol1 = k.refVol;
        patch.plexiVol2 = k.refVol;
      }
      return patch;
    }

    case 'marshall_jcm800':
      return {
        jcmInput: k.highInput ? 1 : 0,
        jcmBoost: k.boost,
        jcmPresence: k.presence,
        jcmBass: k.bass,
        jcmMiddle: k.mid,
        jcmTreble: k.treble,
        jcmMaster: k.master,
        jcmPreamp: k.preamp,
      };

    default:
      return {};
  }
}

const PATH_LOOKUP = new Map();
const FILE_LOOKUP = new Map();
for (const [skin, bank] of Object.entries(SKIN_CAPTURE_BANKS)) {
  for (const capture of bank.captures) {
    const fullPath = `/assets/models/${bank.subdir}/${capture.file}`;
    const entry = {
      skin,
      bank,
      capture,
      fullPath,
      displayName: `${bank.ampName} · ${capture.tag}`,
    };
    PATH_LOOKUP.set(fullPath.toLowerCase(), entry);
    PATH_LOOKUP.set(`${bank.subdir}/${capture.file}`.toLowerCase(), entry);
    FILE_LOOKUP.set(capture.file.toLowerCase(), entry);
  }
}

export function findMatrixCaptureByPath(rawPath) {
  if (!rawPath) return null;
  const norm = String(rawPath).replace(/\\/g, '/').toLowerCase();
  const idx = norm.indexOf('/assets/models/');
  if (idx >= 0) {
    const hit = PATH_LOOKUP.get(norm.slice(idx));
    if (hit) return hit;
  }
  const mIdx = norm.indexOf('/models/');
  if (mIdx >= 0) {
    const rel = norm.slice(mIdx + '/models/'.length);
    const hit = PATH_LOOKUP.get(rel);
    if (hit) return hit;
  }
  const hitDirect = PATH_LOOKUP.get(norm);
  if (hitDirect) return hitDirect;
  const base = norm.split('/').pop();
  return base ? (FILE_LOOKUP.get(base) || null) : null;
}

export function getCaptureDropdownGroups(skin, bundledModels = [], currentAmpATel = null) {
  const s = normalizeSkinForCatalog(skin);
  const bank = SKIN_CAPTURE_BANKS[s] || null;
  const groups = [];
  const knownValues = new Set();

  if (bank) {
    const byGroup = new Map();
    for (const cap of bank.captures) {
      const groupName = String(cap.tag || 'Captures').split('·')[0].trim() || bank.shortName;
      if (!byGroup.has(groupName)) byGroup.set(groupName, []);
      const path = `/assets/models/${bank.subdir}/${cap.file}`;
      knownValues.add(path.toLowerCase());
      byGroup.get(groupName).push({
        value: path,
        path,
        file: cap.file,
        label: `${bank.shortName} · ${cap.tag}`,
        kind: 'matrix',
        skin: s,
        capture: cap,
        paramsPatch: buildParamsPatchForCapture(s, cap),
        architecture: bank.architecture,
        slimmable: bank.slimmable,
      });
    }
    for (const [label, options] of byGroup.entries()) {
      groups.push({ label, options });
    }
  }

  const extraIds = bank ? (bank.extraModelIds || []) : (STANDALONE_ONLY_MODEL_IDS[s] || []);
  const standaloneOptions = [];
  for (const id of extraIds) {
    const m = (bundledModels || []).find((item) => item.id === id);
    if (!m) continue;
    const p = m.fullPath || `/assets/models/${m.file}`;
    if (knownValues.has(p.toLowerCase())) continue;
    knownValues.add(p.toLowerCase());
    standaloneOptions.push({
      value: p,
      path: p,
      file: m.file,
      label: m.name,
      kind: 'standalone',
      skin: s,
      capture: null,
      paramsPatch: null,
      architecture: m.architecture || 'SlimmableContainer',
      slimmable: (m.architecture || 'SlimmableContainer') === 'SlimmableContainer',
    });
  }
  if (standaloneOptions.length > 0) {
    groups.push({ label: 'Additional Captures', options: standaloneOptions });
  }

  // Show any currently loaded custom/user/T3K capture if it isn't in the lists above
  if (currentAmpATel?.loaded && currentAmpATel.path) {
    const curPath = String(currentAmpATel.path).replace(/\\/g, '/');
    const curBase = curPath.split('/').pop()?.toLowerCase() || '';
    const matHit = findMatrixCaptureByPath(curPath);
    const isTopLevelProxy = (bundledModels || []).some(
      (m) => m.file && m.file.toLowerCase() === curBase && m.skin === s && !extraIds.includes(m.id),
    );
    const alreadyListed = Boolean(matHit && matHit.skin === s) || knownValues.has(curPath.toLowerCase()) ||
      [...knownValues].some((v) => v.endsWith(`/${curBase}`)) || isTopLevelProxy;
    if (!alreadyListed) {
      groups.unshift({
        label: 'Custom Capture',
        options: [{
          value: curPath,
          path: curPath,
          file: curBase,
          label: currentAmpATel.name || curBase,
          kind: 'custom',
          skin: s,
          capture: null,
          paramsPatch: null,
          architecture: currentAmpATel.architecture || 'NAM Capture',
          slimmable: Boolean(currentAmpATel.slimmable),
        }],
      });
    }
  }

  groups.push({
    label: 'Capture Vault',
    options: [{
      value: '__open_vault__',
      path: '',
      file: '',
      label: 'Browse Custom .NAM (Capture Vault)...',
      kind: 'action',
      skin: s,
      capture: null,
      paramsPatch: null,
      architecture: '',
      slimmable: false,
    }],
  });

  return groups;
}
