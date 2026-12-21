// Generated from Directs NAM A2 Captures.zip — 8 Morgan AC20 Deluxe NAM A2 captures.
export const MORG_CAPTURES = [
  {
    "index": 0,
    "slug": "morg-ac20-12ax7-clean",
    "file": "morg-ac20-12ax7-clean.nam",
    "sourceFile": "MORG AC20 CH 12AX7 CLEAN DI.nam",
    "tube": 0,
    "stage": 0,
    "volume": 2.5,
    "tag": "12AX7 \u00b7 Clean"
  },
  {
    "index": 1,
    "slug": "morg-ac20-12ax7-crunch",
    "file": "morg-ac20-12ax7-crunch.nam",
    "sourceFile": "MORG AC20 CH 12AX7 CRUNCH DI.nam",
    "tube": 0,
    "stage": 1,
    "volume": 5.0,
    "tag": "12AX7 \u00b7 Crunch"
  },
  {
    "index": 2,
    "slug": "morg-ac20-12ax7-drive",
    "file": "morg-ac20-12ax7-drive.nam",
    "sourceFile": "MORG AC20 CH 12AX7 DRIVE DI.nam",
    "tube": 0,
    "stage": 2,
    "volume": 7.5,
    "tag": "12AX7 \u00b7 Drive"
  },
  {
    "index": 3,
    "slug": "morg-ac20-12ax7-hi-gain",
    "file": "morg-ac20-12ax7-hi-gain.nam",
    "sourceFile": "MORG AC20 CH 12AX7 HI-GAIN DI.nam",
    "tube": 0,
    "stage": 3,
    "volume": 9.5,
    "tag": "12AX7 \u00b7 Hi-Gain"
  },
  {
    "index": 4,
    "slug": "morg-ac20-ef86-clean",
    "file": "morg-ac20-ef86-clean.nam",
    "sourceFile": "MORG AC20 CH EF86 CLEAN DI.nam",
    "tube": 1,
    "stage": 0,
    "volume": 2.5,
    "tag": "EF86 \u00b7 Clean"
  },
  {
    "index": 5,
    "slug": "morg-ac20-ef86-crunch",
    "file": "morg-ac20-ef86-crunch.nam",
    "sourceFile": "MORG AC20 CH EF86 CRUNCH DI.nam",
    "tube": 1,
    "stage": 1,
    "volume": 5.0,
    "tag": "EF86 \u00b7 Crunch"
  },
  {
    "index": 6,
    "slug": "morg-ac20-ef86-drive",
    "file": "morg-ac20-ef86-drive.nam",
    "sourceFile": "MORG AC20 CH EF86 DRIVE DI.nam",
    "tube": 1,
    "stage": 2,
    "volume": 7.5,
    "tag": "EF86 \u00b7 Drive"
  },
  {
    "index": 7,
    "slug": "morg-ac20-ef86-hi-gain",
    "file": "morg-ac20-ef86-hi-gain.nam",
    "sourceFile": "MORG AC20 CH EF86 HI-GAIN DI.nam",
    "tube": 1,
    "stage": 3,
    "volume": 9.5,
    "tag": "EF86 \u00b7 Hi-Gain"
  }
];

export function resolveMorgCaptureJs(params, currentIndex = -1) {
  const tube = Math.max(0, Math.min(1, Math.round(params?.morgTube ?? 0)));
  const uVol = Number(params?.morgVolume ?? 5.0);
  let best = null;
  let bestDist = Infinity;
  let curDist = Infinity;
  for (const k of MORG_CAPTURES) {
    if (k.tube !== tube) continue;
    const dv = uVol - k.volume;
    const d = dv * dv;
    if (k.index === currentIndex) curDist = d;
    if (d < bestDist) {
      bestDist = d;
      best = k;
    }
  }
  if (
    currentIndex >= 0 &&
    currentIndex < MORG_CAPTURES.length &&
    MORG_CAPTURES[currentIndex].tube === tube &&
    !(bestDist + 0.15 < curDist)
  ) {
    return MORG_CAPTURES[currentIndex];
  }
  return best || MORG_CAPTURES[1];
}
