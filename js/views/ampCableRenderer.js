// HiDPI 3D Snaking Instrument Cable Renderer (matches Cable_correct_design.png).
// Renders a compact matte-black straight-in plug collar seated inside the compact hex jack nut,
// with a slim rubber cable that curves gracefully outward past each amp head's lower chassis
// corner and hooks back inward into the shadow gap behind the amp head and cabinet.

const CABLE_ROUTES = {
  fender_supersonic:     { side: 'left',  edgeX: 9.79,  gapY: 64.20 },
  tworock_classic:       { side: 'left',  edgeX: 14.37, gapY: 82.80 },
  tworock_sss:           { side: 'left',  edgeX: 16.25, gapY: 80.00 },
  tworock_ts1:           { side: 'left',  edgeX: 19.17, gapY: 79.00 },
  tworock_trad_clean:    { side: 'left',  edgeX: 16.46, gapY: 83.50 },
  morgan_ac20:           { side: 'right', edgeX: 86.67, gapY: 83.80 },
  matchless_ac30:        { side: 'left',  edgeX: 9.79,  gapY: 76.80 },
  marshall_jtm100:       { side: 'right', edgeX: 87.71, gapY: 72.22 },
  marshall_plexi_purple: { side: 'right', edgeX: 87.50, gapY: 62.50 },
  marshall_jcm800:       { side: 'right', edgeX: 88.65, gapY: 76.60 },
  orange_or100:          { side: 'right', edgeX: 94.48, gapY: 79.00 },
  prs_mt15:              { side: 'right', edgeX: 78.85, gapY: 71.00 },
  peavey_5150:           { side: 'left',  edgeX: 16.77, gapY: 62.80 },
  evh_5150iii_stealth:   { side: 'left',  edgeX: 16.98, gapY: 62.80 },
  soldano_slo100:        { side: 'left',  edgeX: 18.85, gapY: 65.20 },
  diezel_vh4:            { side: 'left',  edgeX: 13.75, gapY: 67.40 },
  mesa_rectifier_revc:   { side: 'right', edgeX: 92.40, gapY: 68.80 },
  fender_deluxe:         { side: 'left',  edgeX: 10.50, gapY: 72.00 },
  marshall_jmp:          { side: 'right', edgeX: 87.50, gapY: 62.50 },
};

const cableStateMap = new WeakMap();

function getCanvas(cableEl) {
  let cv = cableEl.querySelector('.amp-cable-canvas');
  if (!cv) {
    cableEl.innerHTML = '';
    cv = document.createElement('canvas');
    cv.className = 'amp-cable-canvas';
    cv.setAttribute('aria-hidden', 'true');
    cableEl.appendChild(cv);
  }
  return cv;
}

function cubicPoint(p0, p1, p2, p3, t) {
  const u = 1 - t;
  const tt = t * t;
  const uu = u * u;
  return {
    x: uu * u * p0.x + 3 * uu * t * p1.x + 3 * u * tt * p2.x + tt * t * p3.x,
    y: uu * u * p0.y + 3 * uu * t * p1.y + 3 * u * tt * p2.y + tt * t * p3.y,
  };
}

function drawPolyline(ctx, pts) {
  if (pts.length < 2) return;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i].x, pts[i].y);
  }
}

export function renderAmpCableCanvas(cableEl) {
  if (!cableEl) return;
  const st = cableStateMap.get(cableEl);
  if (!st) return;

  const cv = getCanvas(cableEl);
  const rect = cableEl.getBoundingClientRect();
  const w = rect.width;
  const h = rect.height;
  if (w < 20 || h < 20) return;

  const dpr = Math.min(2.5, Math.max(1, window.devicePixelRatio || 1));
  const targetW = Math.round(w * dpr);
  const targetH = Math.round(h * dpr);
  if (cv.width !== targetW || cv.height !== targetH) {
    cv.width = targetW;
    cv.height = targetH;
  }

  const ctx = cv.getContext('2d');
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);

  const sc = Math.max(0.55, Math.min(3.5, w / 1120));
  const route = CABLE_ROUTES[st.skin] || {
    side: st.side === 'right' ? 'right' : 'left',
    edgeX: st.side === 'right' ? 88.0 : 12.0,
    gapY: Math.min(82.0, st.topPct + 19.0),
  };
  const side = st.side || route.side || 'left';
  const sgn = side === 'left' ? -1 : 1;

  const jx = (st.leftPct / 100) * w;
  const jy = (st.topPct / 100) * h;

  // Keep edge anchor strictly outside the jack horizontally & cleanly below it
  const minEdgeXOffset = 0.032 * w;
  let edgeX = (route.edgeX / 100) * w;
  if (side === 'left') edgeX = Math.min(edgeX, jx - minEdgeXOffset);
  else edgeX = Math.max(edgeX, jx + minEdgeXOffset);

  let gapY = (route.gapY / 100) * h;
  gapY = Math.max(jy + 32 * sc, Math.min(h * 0.885, gapY));

  const dropH = Math.max(32 * sc, gapY - jy);
  const turnX = Math.max(14 * sc, Math.min(w - 14 * sc, edgeX + sgn * (2.2 * w / 100)));
  const botX = turnX - sgn * (1.8 * w / 100);
  const botY = gapY + 5.8 * sc;
  const loopR = Math.max(10 * sc, Math.abs(turnX - botX));
  const apexY = botY - 8.2 * sc;
  const tuckEndX = edgeX - sgn * (5.2 * w / 100);

  // Segment 1: straight vertical gravity drape from jack bore to horizontal bottom belly
  const p0 = { x: jx, y: jy + 1.5 * sc };
  const p1 = { x: jx, y: jy + dropH * 0.62 };
  const p2 = { x: jx + (botX - jx) * 0.48, y: botY };
  const p3 = { x: botX, y: botY };

  // Segment 2: smooth tangent-matched quarter-ellipse rounding outer apex vertically
  const q0 = p3;
  const q1 = { x: botX + sgn * loopR * 0.56, y: botY };
  const q2 = { x: turnX, y: apexY + 8.2 * sc * 0.45 };
  const q3 = { x: turnX, y: apexY };

  // Segment 3: silky return curve gliding inward behind rubber foot into head-to-cab shadow gap
  const r0 = q3;
  const r1 = { x: turnX, y: apexY - 5.2 * sc };
  const r2 = { x: edgeX - sgn * (0.8 * w / 100), y: gapY - 3.6 * sc };
  const r3 = { x: tuckEndX, y: gapY - 1.2 * sc };

  const seg1 = [];
  for (let i = 0; i <= 30; i++) seg1.push(cubicPoint(p0, p1, p2, p3, i / 30));
  const seg2 = [];
  for (let i = 1; i <= 16; i++) seg2.push(cubicPoint(q0, q1, q2, q3, i / 16));
  const seg3 = [];
  for (let i = 1; i <= 20; i++) seg3.push(cubicPoint(r0, r1, r2, r3, i / 20));
  const allPts = seg1.concat(seg2, seg3);

  const cordW = 5.9 * sc;

  // Mask alpha fade ONLY over the final tuck-behind tail so cord disappears smoothly behind head/cab
  const drawBody = (color, lineW, offsetX = 0, offsetY = 0, alpha = 1) => {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = lineW;
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.moveTo(allPts[0].x + offsetX, allPts[0].y + offsetY);
    for (let i = 1; i < allPts.length; i++) {
      ctx.lineTo(allPts[i].x + offsetX, allPts[i].y + offsetY);
    }
    ctx.stroke();
    ctx.restore();
  };

  // Pass 1: soft cast shadow onto faceplate / chassis & head-cab lip
  ctx.save();
  ctx.filter = `blur(${(3.2 * sc).toFixed(1)}px)`;
  drawBody('rgba(0, 0, 0, 0.72)', cordW * 1.48, -sgn * 2.2 * sc, 3.6 * sc, 0.85);
  ctx.restore();

  // Pass 2: matte-black rubber cable body
  drawBody('#07080a', cordW * 1.06, 0, 0, 1.0);
  drawBody('#101216', cordW * 0.88, 0, 0, 1.0);

  // Pass 3: subtle off-center cylindrical diffuse sheen shifted toward key light
  drawBody('#20242c', cordW * 0.48, -sgn * 0.65 * sc, -0.7 * sc, 0.85);

  // Pass 4: thin specular rubber highlight along upper/inner curve contour
  drawBody('rgba(218, 226, 238, 0.34)', Math.max(0.85, 1.15 * sc), -sgn * 1.05 * sc, -1.25 * sc, 0.9);

  // Pass 5: ambient-occlusion shadow darkening where the cable hooks behind the amp foot
  const fadeStart = seg1.length + seg2.length + Math.floor(seg3.length * 0.25);
  for (let i = fadeStart; i < allPts.length - 1; i++) {
    const frac = (i - fadeStart) / Math.max(1, allPts.length - 1 - fadeStart);
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineWidth = cordW * (1.12 - frac * 0.14);
    ctx.strokeStyle = `rgba(0, 0, 0, ${(frac * 0.90).toFixed(3)})`;
    ctx.beginPath();
    ctx.moveTo(allPts[i].x, allPts[i].y);
    ctx.lineTo(allPts[i + 1].x, allPts[i + 1].y);
    ctx.stroke();
    ctx.restore();
  }

  // Pass 6: compact tapered black strain-relief boot emerging straight down out of the jack bore
  ctx.save();
  ctx.translate(jx, jy);
  const bootWTop = 7.4 * sc;
  const bootWBot = 6.2 * sc;
  const bootLen = 9.5 * sc;
  const bootGrad = ctx.createLinearGradient(-bootWTop / 2, 0, bootWTop / 2, 0);
  bootGrad.addColorStop(0.0, '#090a0c');
  bootGrad.addColorStop(0.32, '#2a2e36');
  bootGrad.addColorStop(0.55, '#191b20');
  bootGrad.addColorStop(1.0, '#07080a');
  ctx.fillStyle = bootGrad;
  ctx.beginPath();
  ctx.moveTo(-bootWTop / 2, 0.5 * sc);
  ctx.lineTo(bootWTop / 2, 0.5 * sc);
  ctx.lineTo(bootWBot / 2 + sgn * 0.3 * sc, bootLen);
  ctx.lineTo(-bootWBot / 2 + sgn * 0.3 * sc, bootLen);
  ctx.closePath();
  ctx.fill();

  // Pass 7: compact straight-in foreshortened black cylindrical plug collar
  // (Sized ~10px diameter inside the ~16.5px hex nut so the hex rim stays visible around it!)
  const plugR = 5.0 * sc;
  ctx.shadowColor = 'rgba(0, 0, 0, 0.78)';
  ctx.shadowBlur = 3.2 * sc;
  ctx.shadowOffsetY = 1.4 * sc;
  ctx.fillStyle = '#121418';
  ctx.beginPath();
  ctx.arc(0, 0, plugR, 0, Math.PI * 2);
  ctx.fill();

  ctx.shadowColor = 'transparent';
  const rimGrad = ctx.createRadialGradient(-plugR * 0.28, -plugR * 0.32, plugR * 0.1, 0, 0, plugR);
  rimGrad.addColorStop(0.0, '#444954');
  rimGrad.addColorStop(0.55, '#1a1d22');
  rimGrad.addColorStop(1.0, '#08090b');
  ctx.fillStyle = rimGrad;
  ctx.beginPath();
  ctx.arc(0, 0, plugR * 0.92, 0, Math.PI * 2);
  ctx.fill();

  // Thin crisp metallic specular crescent on upper collar lip
  ctx.strokeStyle = 'rgba(218, 224, 236, 0.42)';
  ctx.lineWidth = Math.max(0.7, 0.95 * sc);
  ctx.beginPath();
  ctx.arc(0, 0, plugR * 0.78, Math.PI * 1.12, Math.PI * 1.88);
  ctx.stroke();

  // Subtle recessed dark bore joint where cord exits downward
  ctx.fillStyle = '#07080a';
  ctx.beginPath();
  ctx.ellipse(0, plugR * 0.28, cordW * 0.56, cordW * 0.38, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function placeAmpCable(cableEl, { skin, leftPct, topPct, side }) {
  if (!cableEl) return;
  const route = CABLE_ROUTES[skin];
  const resolvedSide = side || route?.side || 'left';
  cableEl.style.left = '0';
  cableEl.style.top = '0';
  cableEl.style.width = '100%';
  cableEl.style.height = '100%';
  cableEl.style.transform = 'none';
  cableEl.classList.remove('flip-x');
  cableStateMap.set(cableEl, {
    skin: skin || '',
    leftPct: Number(leftPct) || 0,
    topPct: Number(topPct) || 0,
    side: resolvedSide,
  });
  renderAmpCableCanvas(cableEl);
}

export function refreshAmpCable(cableEl) {
  renderAmpCableCanvas(cableEl);
}
