// Generated from PRS MT 15 DI Captures.zip — 8 PRS MT 15 NAM A2 captures.
export const PRS_CAPTURES = [
  {
    "index": 0,
    "slug": "prs-mt15-clean-1",
    "file": "prs-mt15-clean-1.nam",
    "sourceFile": "NAM Captures_Clean 1_DI.nam",
    "channel": 0,
    "pullMode": false,
    "gainOrVol": 2.5,
    "trebleRef": 4.5,
    "tag": "CLEAN \u00b7 Clean 1"
  },
  {
    "index": 1,
    "slug": "prs-mt15-clean-2",
    "file": "prs-mt15-clean-2.nam",
    "sourceFile": "NAM Captures_Clean 2_DI.nam",
    "channel": 0,
    "pullMode": false,
    "gainOrVol": 3.5,
    "trebleRef": 7.5,
    "tag": "CLEAN \u00b7 Clean 2"
  },
  {
    "index": 2,
    "slug": "prs-mt15-clean-pushed",
    "file": "prs-mt15-clean-pushed.nam",
    "sourceFile": "NAM Captures_Clean Pushed_DI.nam",
    "channel": 0,
    "pullMode": false,
    "gainOrVol": 6.5,
    "trebleRef": 6.5,
    "tag": "CLEAN \u00b7 Pushed"
  },
  {
    "index": 3,
    "slug": "prs-mt15-edge-of-breakup",
    "file": "prs-mt15-edge-of-breakup.nam",
    "sourceFile": "NAM Captures_Edge of Breakup_DI.nam",
    "channel": 0,
    "pullMode": true,
    "gainOrVol": 4.5,
    "trebleRef": 5.5,
    "tag": "CLEAN+BST \u00b7 Edge"
  },
  {
    "index": 4,
    "slug": "prs-mt15-clean-ch-crunch",
    "file": "prs-mt15-clean-ch-crunch.nam",
    "sourceFile": "NAM Captures_Clean Ch Crunch_DI.nam",
    "channel": 0,
    "pullMode": true,
    "gainOrVol": 7.5,
    "trebleRef": 5.5,
    "tag": "CLEAN+BST \u00b7 Crunch"
  },
  {
    "index": 5,
    "slug": "prs-mt15-lead-low-gain",
    "file": "prs-mt15-lead-low-gain.nam",
    "sourceFile": "NAM Captures_Lead Low Gain_DI.nam",
    "channel": 1,
    "pullMode": true,
    "gainOrVol": 3.0,
    "trebleRef": 5.0,
    "tag": "LEAD+OD \u00b7 Low Gain"
  },
  {
    "index": 6,
    "slug": "prs-mt15-lead-channel",
    "file": "prs-mt15-lead-channel.nam",
    "sourceFile": "NAM Captures_Lead Channel_DI.nam",
    "channel": 1,
    "pullMode": false,
    "gainOrVol": 6.0,
    "trebleRef": 5.0,
    "tag": "LEAD \u00b7 Channel"
  },
  {
    "index": 7,
    "slug": "prs-mt15-lead-channel-hi-gain",
    "file": "prs-mt15-lead-channel-hi-gain.nam",
    "sourceFile": "NAM Captures_Lead Channel Higher Gain_DI.nam",
    "channel": 1,
    "pullMode": false,
    "gainOrVol": 8.5,
    "trebleRef": 5.0,
    "tag": "LEAD \u00b7 Higher Gain"
  }
];

export function resolvePrsCaptureJs(params, currentIndex = -1) {
  const ch = Math.max(0, Math.min(1, Math.round(params?.prsChannel ?? 1)));
  const cleanVol = Number(params?.prsCleanVolume ?? 3.5);
  const cleanTreb = Number(params?.prsCleanTreble ?? 7.5);
  const cleanBoost = (params?.prsCleanBoost ?? 0) >= 0.5;
  const leadGain = Number(params?.prsLeadGain ?? 6.0);
  const leadOd = (params?.prsLeadOverdrive ?? 0) >= 0.5;

  if (ch === 1) {
    if (leadOd) return PRS_CAPTURES[5];
    let best = PRS_CAPTURES[6];
    let bestDist = Infinity;
    let curDist = Infinity;
    for (const idx of [5, 6, 7]) {
      const dg = leadGain - PRS_CAPTURES[idx].gainOrVol;
      const d = dg * dg;
      if (idx === currentIndex) curDist = d;
      if (d < bestDist) { bestDist = d; best = PRS_CAPTURES[idx]; }
    }
    if ((currentIndex === 5 || currentIndex === 6 || currentIndex === 7) && !(bestDist + 0.10 < curDist)) {
      return PRS_CAPTURES[currentIndex];
    }
    return best;
  }

  if (cleanBoost) {
    let best = PRS_CAPTURES[3];
    let bestDist = Infinity;
    let curDist = Infinity;
    for (const idx of [3, 4]) {
      const dv = cleanVol - PRS_CAPTURES[idx].gainOrVol;
      const d = dv * dv;
      if (idx === currentIndex) curDist = d;
      if (d < bestDist) { bestDist = d; best = PRS_CAPTURES[idx]; }
    }
    if ((currentIndex === 3 || currentIndex === 4) && !(bestDist + 0.10 < curDist)) {
      return PRS_CAPTURES[currentIndex];
    }
    return best;
  }

  let best = PRS_CAPTURES[1];
  let bestDist = Infinity;
  let curDist = Infinity;
  for (const idx of [0, 1, 2]) {
    const dv = cleanVol - PRS_CAPTURES[idx].gainOrVol;
    const dt = cleanTreb - PRS_CAPTURES[idx].trebleRef;
    const d = 2.6 * dv * dv + 0.85 * dt * dt;
    if (idx === currentIndex) curDist = d;
    if (d < bestDist) { bestDist = d; best = PRS_CAPTURES[idx]; }
  }
  const allowEdge = cleanVol >= 8.3;
  if (allowEdge) {
    const dv = cleanVol - 9.2;
    const dt = cleanTreb - PRS_CAPTURES[3].trebleRef;
    const d = 2.6 * dv * dv + 0.85 * dt * dt;
    if (currentIndex === 3) curDist = d;
    if (d < bestDist) { bestDist = d; best = PRS_CAPTURES[3]; }
  }
  if ((currentIndex === 0 || currentIndex === 1 || currentIndex === 2 || (allowEdge && currentIndex === 3)) && !(bestDist + 0.10 < curDist)) {
    return PRS_CAPTURES[currentIndex];
  }
  return best;
}
