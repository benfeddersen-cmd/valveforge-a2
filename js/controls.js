// Photorealistic Hardware & Studio Controls (Up to 4K HiDPI):
// 1. Minimalist Studio Dials (Row 2 Utility Strip)
// 2. Rotary Knob Sprites (Stationary overhead studio key lighting + optional 11-tick SVG faceplate rings)
// 3. Hardware Toggle & Rocker Sprite Switches (red & amber on/off states)
// 4. 3D Hardware Console Fader Caps inside Milled Rack Slots
// 5. HiDPI Vertical LED Meters

function attachRotaryInteraction(hitEl, cfg, currentGetter, commitFn) {
  const { min = 0, max = 10, defaultVal = 5, step = 0, onUserAdjust = null } = cfg;
  let dragging = false;
  let activePointerId = null;
  let lastX = 0;
  let lastY = 0;
  let accumVal = 0;

  const notifyUserAdjust = () => {
    if (typeof onUserAdjust === 'function') onUserAdjust();
  };

  const onWindowMove = (e) => {
    if (!dragging) return;
    if (activePointerId !== null && e.pointerId !== undefined && e.pointerId !== activePointerId) return;
    const dy = lastY - e.clientY;
    const dx = e.clientX - lastX;
    lastX = e.clientX;
    lastY = e.clientY;
    const deltaPx = dy + dx * 0.72;
    if (Math.abs(deltaPx) < 0.01) return;
    const sensitivity = e.shiftKey ? 520 : 150;
    const delta = (deltaPx / sensitivity) * (max - min);
    accumVal = Math.max(min, Math.min(max, accumVal + delta));
    notifyUserAdjust();
    commitFn(accumVal);
  };

  const stopDrag = (e) => {
    if (!dragging) return;
    if (e && activePointerId !== null && e.pointerId !== undefined && e.pointerId !== activePointerId) return;
    dragging = false;
    activePointerId = null;
    hitEl.closest('.sprite-knob-unit')?.classList.remove('dragging');
    hitEl.closest('.studio-dial-unit')?.classList.remove('dragging');
    window.removeEventListener('pointermove', onWindowMove);
    window.removeEventListener('pointerup', stopDrag);
    window.removeEventListener('pointercancel', stopDrag);
    window.removeEventListener('blur', stopDrag);
    try {
      if (e && e.pointerId !== undefined) hitEl.releasePointerCapture(e.pointerId);
    } catch {}
  };

  hitEl.addEventListener('pointerdown', (e) => {
    if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault();
    e.stopPropagation();
    dragging = true;
    activePointerId = e.pointerId ?? null;
    lastX = e.clientX;
    lastY = e.clientY;
    accumVal = currentGetter();
    hitEl.focus?.({ preventScroll: true });
    hitEl.closest('.sprite-knob-unit')?.classList.add('dragging');
    hitEl.closest('.studio-dial-unit')?.classList.add('dragging');
    try {
      if (e.pointerId !== undefined) hitEl.setPointerCapture(e.pointerId);
    } catch {}
    window.addEventListener('pointermove', onWindowMove);
    window.addEventListener('pointerup', stopDrag);
    window.addEventListener('pointercancel', stopDrag);
    window.addEventListener('blur', stopDrag);
  });

  hitEl.addEventListener('dblclick', (e) => {
    e.preventDefault();
    notifyUserAdjust();
    commitFn(defaultVal);
  });

  hitEl.addEventListener('wheel', (e) => {
    e.preventDefault();
    const dir = e.deltaY < 0 ? 1 : -1;
    const span = max - min;
    const delta = dir * (step >= 1 ? step : (e.shiftKey ? span * 0.008 : span * 0.03));
    notifyUserAdjust();
    commitFn(currentGetter() + delta);
  }, { passive: false });

  hitEl.addEventListener('keydown', (e) => {
    const span = max - min;
    const delta = step >= 1 ? step : (e.shiftKey ? span * 0.01 : span * 0.04);
    if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
      e.preventDefault();
      notifyUserAdjust();
      commitFn(currentGetter() + delta);
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
      e.preventDefault();
      notifyUserAdjust();
      commitFn(currentGetter() - delta);
    }
  });
}

function buildTickRingSvg(tickColor) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 60 60');
  svg.setAttribute('class', 'sprite-knob-ticks');

  for (let i = 0; i <= 10; i++) {
    const deg = -135 + (i / 10) * 270;
    const rad = ((deg - 90) * Math.PI) / 180;
    const major = i === 0 || i === 5 || i === 10;
    const rOuter = major ? 28.5 : 27.6;
    const rInner = major ? 24.4 : 25.0;
    const x1 = 30 + rInner * Math.cos(rad);
    const y1 = 30 + rInner * Math.sin(rad);
    const x2 = 30 + rOuter * Math.cos(rad);
    const y2 = 30 + rOuter * Math.sin(rad);

    const line = document.createElementNS(ns, 'line');
    line.setAttribute('x1', x1.toFixed(2));
    line.setAttribute('y1', y1.toFixed(2));
    line.setAttribute('x2', x2.toFixed(2));
    line.setAttribute('y2', y2.toFixed(2));
    line.setAttribute('stroke', tickColor);
    line.setAttribute('stroke-width', major ? '1.35' : '0.95');
    line.setAttribute('stroke-linecap', 'round');
    svg.appendChild(line);
  }
  return svg;
}

export class KnobRegistry {
  constructor(onParamChange) {
    this.onParamChange = onParamChange;
    this.controls = new Map();
    this.afterApplyListeners = [];
  }

  createStudioDial(hostEl, cfg) {
    const {
      id,
      label,
      min = 0,
      max = 10,
      defaultVal = 5,
      step = 0.1,
      unit = '',
      decimals = 1,
      compact = false,
      formatValue = null,
    } = cfg;

    let currentVal = defaultVal;

    const unitEl = document.createElement('div');
    unitEl.className = `studio-dial-unit${compact ? ' compact' : ''}`;

    const lblEl = document.createElement('div');
    lblEl.className = 'studio-dial-label';
    lblEl.textContent = label;

    const ring = document.createElement('div');
    ring.className = 'studio-dial-ring';
    ring.tabIndex = 0;
    ring.id = `knob-${id}`;
    ring.setAttribute('role', 'slider');
    ring.setAttribute('aria-label', label);
    ring.setAttribute('aria-valuemin', String(min));
    ring.setAttribute('aria-valuemax', String(max));

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 40 40');
    svg.setAttribute('class', 'studio-dial-svg');

    const arcPath = (startDeg, endDeg) => {
      const r = 17.5;
      const toRad = (d) => ((d - 90) * Math.PI) / 180;
      const a0 = toRad(startDeg);
      const a1 = toRad(endDeg);
      const x0 = 20 + r * Math.cos(a0);
      const y0 = 20 + r * Math.sin(a0);
      const x1 = 20 + r * Math.cos(a1);
      const y1 = 20 + r * Math.sin(a1);
      const large = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;
      return `M ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
    };

    const track = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    track.setAttribute('d', arcPath(-135, 135));
    track.setAttribute('fill', 'none');
    track.setAttribute('stroke', '#242830');
    track.setAttribute('stroke-width', '2');
    track.setAttribute('stroke-linecap', 'round');

    const activeArc = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    activeArc.setAttribute('fill', 'none');
    activeArc.setAttribute('stroke', '#dfe4ec');
    activeArc.setAttribute('stroke-width', '2');
    activeArc.setAttribute('stroke-linecap', 'round');

    svg.appendChild(track);
    svg.appendChild(activeArc);

    const cap = document.createElement('div');
    cap.className = 'studio-dial-cap';
    const needle = document.createElement('div');
    needle.className = 'studio-dial-needle';
    cap.appendChild(needle);

    ring.appendChild(svg);
    ring.appendChild(cap);

    const valEl = document.createElement('div');
    valEl.className = 'studio-dial-val';

    unitEl.appendChild(lblEl);
    unitEl.appendChild(ring);
    unitEl.appendChild(valEl);
    hostEl.innerHTML = '';
    hostEl.appendChild(unitEl);

    const render = (v) => {
      const clamped = Math.max(min, Math.min(max, v));
      currentVal = clamped;
      const norm = (max - min) > 1e-6 ? (clamped - min) / (max - min) : 0;
      const deg = -135 + norm * 270;
      cap.style.transform = `rotate(${deg.toFixed(1)}deg)`;
      activeArc.setAttribute('d', norm > 0.01 ? arcPath(-135, deg) : '');
      ring.setAttribute('aria-valuenow', clamped.toFixed(decimals));
      valEl.textContent = formatValue
        ? formatValue(clamped)
        : `${clamped.toFixed(decimals)}${unit ? ' ' + unit : ''}`;
    };

    const commit = (v) => {
      const snapped = step > 0 ? Math.round(v / step) * step : v;
      const clamped = Math.max(min, Math.min(max, snapped));
      render(clamped);
      this.onParamChange(id, clamped);
    };

    attachRotaryInteraction(ring, cfg, () => currentVal, commit);
    render(defaultVal);
    this.controls.set(id, { type: 'knob', setValue: render });
  }

  createSpriteKnob(hostEl, cfg) {
    const {
      id,
      label,
      sprite = 'assets/knobs/marshall_gold.webp?v=f13a7b4786',
      sizePx = 40,
      cssSize = '',
      min = 0,
      max = 10,
      defaultVal = 5,
      step = 0.1,
      unit = '',
      decimals = 1,
      labelColor = '#f1eee8',
      textShadow = 'none',
      hieroglyphSvg = '',
      showSubValue = false,
      hideLabel = false,
      showTicks = false,
      tickColor = 'rgba(255, 255, 255, 0.34)',
      formatValue = null,
    } = cfg;

    let currentVal = defaultVal;

    const unitEl = document.createElement('div');
    unitEl.className = 'sprite-knob-unit';

    const tooltip = document.createElement('div');
    tooltip.className = 'sprite-knob-tooltip';

    const dial = document.createElement('div');
    dial.className = 'sprite-knob-dial';
    dial.style.setProperty('--sprite-sz', cssSize || `calc(${sizePx}px * var(--amp-scale, 1))`);
    dial.tabIndex = 0;
    dial.id = `knob-${id}`;
    dial.setAttribute('role', 'slider');
    dial.setAttribute('aria-label', label);
    dial.setAttribute('aria-valuemin', String(min));
    dial.setAttribute('aria-valuemax', String(max));

    if (showTicks) {
      dial.appendChild(buildTickRingSvg(tickColor));
    }

    const img = document.createElement('img');
    img.className = 'sprite-knob-img';
    img.src = sprite;
    img.alt = label;
    img.draggable = false;
    dial.appendChild(img);

    const shade = document.createElement('div');
    shade.className = 'sprite-knob-shade';
    dial.appendChild(shade);

    unitEl.appendChild(tooltip);
    if (hieroglyphSvg) {
      const glyphEl = document.createElement('div');
      glyphEl.className = 'sprite-knob-glyph';
      glyphEl.style.color = labelColor;
      glyphEl.innerHTML = hieroglyphSvg;
      unitEl.appendChild(glyphEl);
    }
    unitEl.appendChild(dial);

    if (!hideLabel) {
      const lblRow = document.createElement('div');
      lblRow.className = 'sprite-knob-label';
      lblRow.style.color = labelColor;
      lblRow.style.textShadow = textShadow;
      lblRow.textContent = label;
      unitEl.appendChild(lblRow);
    }

    let subValEl = null;
    if (showSubValue) {
      subValEl = document.createElement('div');
      subValEl.className = 'studio-dial-val';
      subValEl.style.color = labelColor;
      subValEl.style.opacity = '0.78';
      unitEl.appendChild(subValEl);
    }

    hostEl.innerHTML = '';
    hostEl.appendChild(unitEl);

    const render = (v) => {
      const clamped = Math.max(min, Math.min(max, v));
      currentVal = clamped;
      const norm = (max - min) > 1e-6 ? (clamped - min) / (max - min) : 0;
      const deg = -135 + norm * 270;
      img.style.transform = `rotate(${deg.toFixed(1)}deg)`;
      dial.setAttribute('aria-valuenow', clamped.toFixed(decimals));
      const formatted = formatValue
        ? formatValue(clamped)
        : `${clamped.toFixed(decimals)}${unit ? ' ' + unit : ''}`;
      tooltip.textContent = `${label}: ${formatted}`;
      if (subValEl) subValEl.textContent = formatted;
    };

    const commit = (v) => {
      const snapped = step > 0 ? Math.round(v / step) * step : v;
      const clamped = Math.max(min, Math.min(max, snapped));
      render(clamped);
      this.onParamChange(id, clamped);
    };

    attachRotaryInteraction(dial, cfg, () => currentVal, commit);
    render(defaultVal);
    this.controls.set(id, { type: 'knob', setValue: render, setSprite: (s) => { img.src = s; } });
  }

  createKnob(hostEl, cfg) {
    if (cfg.sprite) {
      this.createSpriteKnob(hostEl, cfg);
    } else {
      this.createStudioDial(hostEl, cfg);
    }
  }

  createHardwareSwitch(hostEl, cfg) {
    const {
      id,
      label,
      variant = 'toggle', // 'toggle' | 'rocker-red' | 'rocker-amber'
      onText = '',
      offText = '',
      defaultVal = 1,
      labelColor = '#f1eee8',
      textShadow = 'none',
      hideCaption = false,
    } = cfg;

    let active = defaultVal >= 0.5;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = `toggle-${id}`;
    btn.className = `hw-sprite-switch ${variant.startsWith('rocker') ? 'rocker' : 'toggle'}`;
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    btn.title = label;

    const img = document.createElement('img');
    img.draggable = false;
    img.alt = label;

    btn.appendChild(img);

    let cap = null;
    if (!hideCaption) {
      cap = document.createElement('span');
      cap.className = 'hw-switch-caption';
      cap.style.color = labelColor;
      cap.style.textShadow = textShadow;
      btn.appendChild(cap);
    }

    hostEl.innerHTML = '';
    hostEl.appendChild(btn);

    const resolveSrc = (isOn) => {
      if (variant === 'rocker-red') {
        return isOn ? 'assets/hw/rocker_red_on.webp?v=f13a7b4786' : 'assets/hw/rocker_red_off.webp?v=f13a7b4786';
      }
      if (variant === 'rocker-amber') {
        return isOn ? 'assets/hw/rocker_amber_on.webp?v=f13a7b4786' : 'assets/hw/rocker_amber_off.webp?v=f13a7b4786';
      }
      return isOn ? 'assets/hw/toggle_up.webp?v=f13a7b4786' : 'assets/hw/toggle_down.webp?v=f13a7b4786';
    };

    const render = (v) => {
      active = v >= 0.5;
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      img.src = resolveSrc(active);
      if (cap) {
        const stateSuffix = onText && offText ? ` · ${active ? onText : offText}` : '';
        cap.textContent = `${label}${stateSuffix}`;
      }
    };

    btn.addEventListener('click', () => {
      const next = active ? 0 : 1;
      const reg = this.controls.get(id);
      if (reg && reg.type === 'custom') {
        reg.setValue(next);
      } else {
        render(next);
      }
      this.onParamChange(id, next);
    });

    render(defaultVal);
    this.controls.set(id, { type: 'toggle', setValue: render });
  }

  createHardwareFader(hostEl, cfg) {
    const {
      id,
      label,
      min = -12,
      max = 12,
      defaultVal = 0,
      step = 0.1,
      unit = 'dB',
      decimals = 1,
      capSprite = 'assets/hw/fader_cap.webp?v=f13a7b4786',
      onUiUpdate = null,
      onUserAdjust = null,
    } = cfg;

    let currentVal = defaultVal;

    const valEl = document.createElement('span');
    valEl.className = 'eq-slot-val';
    valEl.id = `val-${id}`;

    const track = document.createElement('div');
    track.className = 'hw-fader-track';
    track.id = `slider-${id}`;
    track.tabIndex = 0;
    track.setAttribute('role', 'slider');
    track.setAttribute('aria-label', label);
    track.setAttribute('aria-valuemin', String(min));
    track.setAttribute('aria-valuemax', String(max));

    const cap = document.createElement('img');
    cap.className = 'hw-fader-cap';
    cap.src = capSprite;
    cap.alt = '';
    cap.draggable = false;
    track.appendChild(cap);

    const freqEl = document.createElement('span');
    freqEl.className = 'eq-slot-freq';
    freqEl.textContent = label;

    hostEl.innerHTML = '';
    hostEl.appendChild(valEl);
    hostEl.appendChild(track);
    hostEl.appendChild(freqEl);

    const render = (v) => {
      const clamped = Math.max(min, Math.min(max, Number(v) || 0));
      currentVal = clamped;
      const norm = (max - min) > 1e-6 ? (clamped - min) / (max - min) : 0.5;
      // Keep physical cap centered cleanly inside the machined slot bounds [15%, 85%]
      const topPct = 85 - norm * 70;
      cap.style.top = `${topPct.toFixed(2)}%`;
      track.setAttribute('aria-valuenow', clamped.toFixed(decimals));
      const sign = clamped >= 0 ? '+' : '';
      valEl.textContent = `${sign}${clamped.toFixed(decimals)} ${unit}`.trim();
      if (onUiUpdate) onUiUpdate(clamped);
    };

    const commit = (v) => {
      const snapped = step > 0 ? Math.round(v / step) * step : v;
      const clamped = Math.max(min, Math.min(max, snapped));
      render(clamped);
      this.onParamChange(id, clamped);
    };

    const notifyAdjust = () => {
      if (typeof onUserAdjust === 'function') onUserAdjust();
    };

    let dragging = false;
    let activePointerId = null;
    const valueFromClientY = (clientY) => {
      const rect = track.getBoundingClientRect();
      const pad = rect.height * 0.15;
      const usable = Math.max(10, rect.height - 2 * pad);
      const frac = 1 - Math.max(0, Math.min(1, (clientY - (rect.top + pad)) / usable));
      return min + frac * (max - min);
    };

    const onWindowMove = (e) => {
      if (!dragging) return;
      if (activePointerId !== null && e.pointerId !== undefined && e.pointerId !== activePointerId) return;
      notifyAdjust();
      commit(valueFromClientY(e.clientY));
    };

    const endDrag = (e) => {
      if (!dragging) return;
      if (e && activePointerId !== null && e.pointerId !== undefined && e.pointerId !== activePointerId) return;
      dragging = false;
      activePointerId = null;
      window.removeEventListener('pointermove', onWindowMove);
      window.removeEventListener('pointerup', endDrag);
      window.removeEventListener('pointercancel', endDrag);
      window.removeEventListener('blur', endDrag);
      try {
        if (e && e.pointerId !== undefined) track.releasePointerCapture(e.pointerId);
      } catch {}
    };

    track.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
      e.preventDefault();
      dragging = true;
      activePointerId = e.pointerId ?? null;
      track.focus?.({ preventScroll: true });
      try {
        if (e.pointerId !== undefined) track.setPointerCapture(e.pointerId);
      } catch {}
      window.addEventListener('pointermove', onWindowMove);
      window.addEventListener('pointerup', endDrag);
      window.addEventListener('pointercancel', endDrag);
      window.addEventListener('blur', endDrag);
      notifyAdjust();
      commit(valueFromClientY(e.clientY));
    });
    track.addEventListener('dblclick', (e) => {
      e.preventDefault();
      notifyAdjust();
      commit(defaultVal);
    });

    track.addEventListener('wheel', (e) => {
      e.preventDefault();
      const dir = e.deltaY < 0 ? 1 : -1;
      const span = max - min;
      notifyAdjust();
      commit(currentVal + dir * (e.shiftKey ? span * 0.01 : span * 0.04));
    }, { passive: false });

    track.addEventListener('keydown', (e) => {
      const span = max - min;
      const delta = e.shiftKey ? span * 0.01 : span * 0.04;
      if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
        e.preventDefault();
        commit(currentVal + delta);
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
        e.preventDefault();
        commit(currentVal - delta);
      }
    });

    render(defaultVal);
    this.controls.set(id, { type: 'fader', setValue: render });
  }

  registerCustom(id, setValueFn) {
    this.controls.set(id, { type: 'custom', setValue: setValueFn });
  }

  onAfterApply(fn) {
    if (typeof fn === 'function') this.afterApplyListeners.push(fn);
  }

  applyAll(paramsObj) {
    if (!paramsObj) return;
    for (const [id, ctrl] of this.controls.entries()) {
      if (Object.prototype.hasOwnProperty.call(paramsObj, id)) {
        ctrl.setValue(Number(paramsObj[id]));
      }
    }
    for (const fn of this.afterApplyListeners) fn(paramsObj);
  }
}

export class VerticalLedMeter {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.norm = 0;
    this.target = 0;
    this.peak = 0;
  }

  setDb(db) {
    const n = Math.max(0, Math.min(1, (db + 54) / 56));
    this.target = n;
    this.peak = Math.max(this.peak * 0.96, n);
  }

  draw() {
    const rate = this.target > this.norm ? 0.45 : 0.16;
    this.norm += (this.target - this.norm) * rate;
    this.peak = Math.max(this.norm, this.peak * 0.975);

    const cw = Math.max(8, this.canvas.clientWidth || 9);
    const ch = Math.max(24, this.canvas.clientHeight || 42);
    const ss = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--res-supersample')) || 1;
    const dpr = Math.min(4, Math.max(1, (window.devicePixelRatio || 1) * ss));
    const targetW = Math.round(cw * dpr);
    const targetH = Math.round(ch * dpr);
    if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
      this.canvas.width = targetW;
      this.canvas.height = targetH;
    }

    const ctx = this.ctx;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cw, ch);

    ctx.fillStyle = '#07080a';
    ctx.fillRect(0, 0, cw, ch);

    const segs = 10;
    const gap = Math.max(1.2, ch * 0.032);
    const segH = (ch - gap * (segs + 1)) / segs;

    for (let i = 0; i < segs; i++) {
      const frac = (i + 1) / segs;
      const y = ch - gap - (i + 1) * segH - i * gap;
      const lit = this.norm >= frac - 0.04;
      const isPeak = Math.abs(this.peak - frac) < 0.08 && this.peak > 0.1;

      if (i >= 8) {
        ctx.fillStyle = (lit || isPeak) ? '#e05454' : '#241416';
      } else if (i >= 6) {
        ctx.fillStyle = (lit || isPeak) ? '#d4a656' : '#251f14';
      } else {
        ctx.fillStyle = (lit || isPeak) ? '#4ade80' : '#132218';
      }
      ctx.fillRect(1.2, y, Math.max(2, cw - 2.4), segH);
    }
  }
}
