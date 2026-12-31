/**
 * Wanaka Hero — Interactive 3D-Perspective Split B&W/Color ASCII Canvas
 *
 * Features:
 *  1. Elevated hero framing (configurable vertical offset)
 *  2. True 3D-perspective retro sports coupe (car-3d.js) whose yaw & headlights/taillights
 *     follow the real U-shaped highway geometry: front-3/4 w/ white headlights emerging
 *     from far-left in B&W -> side profile misting softly through center -> iconic rear-3/4
 *     lime-green coupe w/ 4 red square taillights cruising into sunset -> far-right vanish
 *  3. Silky wide B&W -> Color gradient with organic dithering + Gaussian center mist fade
 *     so there is zero harsh dividing line in the middle
 *  4. Strict ASCII-content hit testing on click: clicking empty sky does NOT spawn ripples;
 *     clicking on ASCII artwork or the moving car emits a single soft, translucent water ripple
 *  5. Fine configurable ASCII cell spacing & glyph scale + delicate ambient ASCII texture
 *     across empty dark areas
 *  6. Live real-time tuning API (getConfig / setConfig / resetConfig) for the slider panel
 */

import { renderCar3D } from './car-3d.js?v=20261231e';

const ASCII_CHARS = [' ', '.', '·', ':', '-', '=', '+', '*', 'x', '#', '%', '@'];
const AMBIENT_CHARS = [1, 2, 3, 4]; // '.', '·', ':', '-'
const BRIGHT_LEVELS = [0.05, 0.11, 0.18, 0.27, 0.38, 0.5, 0.64, 0.78, 0.9, 1.0];

// Full coastal bay U-turn highway loop in normalized 16:9 artwork coordinates [0..1]
// Matches exact road geometry: upper-left back bend (heading left, -168°) -> left hairpin
// apex (heading toward camera, -90°) -> wide foreground bay sweep (0° side profile) ->
// right foreground curve (+42° rear-3/4) -> right hairpin apex (+90° rear) -> upper cliff
// curve receding back-left into sunset horizon (+160°).
const ROAD_WAYPOINTS = [
  { u: 0.0, x: 0.215, y: 0.62, scale: 0.24, yawDeg: -168, slopeDeg: 0 },
  { u: 0.08, x: 0.132, y: 0.642, scale: 0.34, yawDeg: -138, slopeDeg: -3 },
  { u: 0.16, x: 0.086, y: 0.692, scale: 0.48, yawDeg: -90, slopeDeg: -5 },
  { u: 0.25, x: 0.145, y: 0.752, scale: 0.64, yawDeg: -38, slopeDeg: -5 },
  { u: 0.38, x: 0.285, y: 0.794, scale: 0.78, yawDeg: -12, slopeDeg: -1.5 },
  { u: 0.52, x: 0.505, y: 0.808, scale: 0.86, yawDeg: 0, slopeDeg: 0 },
  { u: 0.66, x: 0.72, y: 0.788, scale: 0.92, yawDeg: 16, slopeDeg: 2.5 },
  { u: 0.78, x: 0.875, y: 0.73, scale: 0.96, yawDeg: 42, slopeDeg: 6 },
  { u: 0.87, x: 0.968, y: 0.65, scale: 0.68, yawDeg: 88, slopeDeg: 6 },
  { u: 0.94, x: 0.942, y: 0.602, scale: 0.4, yawDeg: 135, slopeDeg: 3.5 },
  { u: 1.0, x: 0.858, y: 0.58, scale: 0.2, yawDeg: 162, slopeDeg: 1.5 },
];

const CAR_DRIVE_BASE_SEC = 15.2;
const CAR_PAUSE_BASE_SEC = 0.9;

export const DEFAULT_CONFIG = Object.freeze({
  cellStep: 6,          // Horizontal grid cell size in CSS px
  glyphScale: 0.55,     // Fine pinpoint ASCII glyph scale
  offsetY: -0.05,       // Elevated hero vertical framing
  ambientOpacity: 0.29, // Full-field pinpoint ambient ASCII grain opacity
  ambientDensity: 1,    // Full coverage subtle ASCII grid in dark sky
  centerMist: 0.74,     // Soft Gaussian atmospheric fade across center bay
  splitFeather: 0.2,    // Smooth B&W -> Color gradient width
  carSpeed: 1.4,        // Crisp 3D coupe cruising speed
  carScale: 1.15,       // Punchy 3D coupe scale
  rippleOpacity: 0.75,  // Tactile single-ring ripple strength
  rippleWidth: 40,      // Crisp single water-ripple ring thickness in px
  rippleSpeed: 310,     // Radial ripple expansion speed in px/s
});

function smoothstep(edge0, edge1, x) {
  const span = Math.max(0.0001, edge1 - edge0);
  const t = Math.max(0, Math.min(1, (x - edge0) / span));
  return t * t * (3 - 2 * t);
}

function clampByte(v) {
  return v < 0 ? 0 : v > 255 ? 255 : v | 0;
}

function catmullRom(p0, p1, p2, p3, t) {
  const t2 = t * t;
  const t3 = t2 * t;
  return (
    0.5 *
    (2 * p1 +
      (-p0 + p2) * t +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
      (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
  );
}

function sampleRoadPose(u) {
  const clamped = Math.max(0, Math.min(1, u));
  const lastIdx = ROAD_WAYPOINTS.length - 1;
  for (let i = 0; i < lastIdx; i++) {
    const p1 = ROAD_WAYPOINTS[i];
    const p2 = ROAD_WAYPOINTS[i + 1];
    if (clamped >= p1.u && clamped <= p2.u) {
      const p0 = ROAD_WAYPOINTS[Math.max(0, i - 1)];
      const p3 = ROAD_WAYPOINTS[Math.min(lastIdx, i + 2)];
      const span = Math.max(0.0001, p2.u - p1.u);
      const t = (clamped - p1.u) / span;

      // C1-continuous Catmull-Rom spline for silky hairpin turns with zero hard corners
      const x = catmullRom(p0.x, p1.x, p2.x, p3.x, t);
      const y = catmullRom(p0.y, p1.y, p2.y, p3.y, t);
      const scale = Math.max(0.18, catmullRom(p0.scale, p1.scale, p2.scale, p3.scale, t));
      const yawDeg = catmullRom(p0.yawDeg, p1.yawDeg, p2.yawDeg, p3.yawDeg, t);
      const slopeDeg = catmullRom(p0.slopeDeg, p1.slopeDeg, p2.slopeDeg, p3.slopeDeg, t);

      const fadeIn = smoothstep(0.0, 0.065, clamped);
      const fadeOut = 1 - smoothstep(0.92, 1.0, clamped);
      return {
        x,
        y,
        scale,
        yawRad: (yawDeg * Math.PI) / 180,
        slopeRad: (slopeDeg * Math.PI) / 180,
        alpha: fadeIn * fadeOut,
      };
    }
  }
  const last = ROAD_WAYPOINTS[lastIdx];
  return {
    x: last.x,
    y: last.y,
    scale: last.scale,
    yawRad: (last.yawDeg * Math.PI) / 180,
    slopeRad: (last.slopeDeg * Math.PI) / 180,
    alpha: 0,
  };
}

export function mountTerminalWorld(container, interactionRoot) {
  if (!container) {
    return {
      destroy() {},
      spawnRipple() {},
      getConfig: () => ({ ...DEFAULT_CONFIG }),
      setConfig() {},
      resetConfig() {},
    };
  }

  const rootEl = interactionRoot || container.parentElement || document;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  container.innerHTML = '';
  container.appendChild(canvas);

  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) {
    return {
      destroy() {},
      spawnRipple() {},
      getConfig: () => ({ ...DEFAULT_CONFIG }),
      setConfig() {},
      resetConfig() {},
    };
  }

  // Live mutable tuning parameters
  const cfg = { ...DEFAULT_CONFIG };

  let width = 1440;
  let height = 810;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let cellW = 5;
  let cellH = 7;
  let cols = 0;
  let rows = 0;

  let artGridX = 0;
  let artGridY = 0;
  let artGridW = 288;
  let artGridH = 116;

  // Pre-sampled background buffers
  let baseLum = new Float32Array(0);
  let baseR = new Uint8Array(0);
  let baseG = new Uint8Array(0);
  let baseB = new Uint8Array(0);
  let cellColorMix = new Float32Array(0); // Per-cell dithered smooth B&W -> Color factor
  let cellJitter = new Float32Array(0);
  let cellHash2 = new Float32Array(0);

  // Reusable offscreen buffer for real-time 3D car rasterization (156x92)
  const CAR_BUF_W = 156;
  const CAR_BUF_H = 92;
  const carCanvas = document.createElement('canvas');
  carCanvas.width = CAR_BUF_W;
  carCanvas.height = CAR_BUF_H;
  const carCtx = carCanvas.getContext('2d', { willReadFrequently: true });
  let carPixelData = null;

  // Track live car bounding box in CSS pixels for accurate click hit-testing
  let lastCarBoxPx = { active: false, x0: 0, y0: 0, x1: 0, y1: 0 };

  let monoAtlas = null;
  let atlasCellW = 0;
  let atlasCellH = 0;
  let fontSpec = '';

  let imageLoaded = false;
  const sourceImg = new Image();
  sourceImg.decoding = 'async';

  // Active single soft click water ripple
  const ripples = [];
  let rafId = 0;
  let destroyed = false;
  let isVisible = true;
  let elapsed = 2.0; // Start with B&W front-3/4 car emerging on the left bend
  let carClock = 2.0;
  let lastNow = performance.now();

  function buildMonoAtlas() {
    atlasCellW = Math.max(3, Math.round(cellW * dpr));
    atlasCellH = Math.max(5, Math.round(cellH * dpr));

    const atlas = document.createElement('canvas');
    atlas.width = ASCII_CHARS.length * atlasCellW;
    atlas.height = BRIGHT_LEVELS.length * atlasCellH;
    const actx = atlas.getContext('2d');
    if (!actx) return;

    const fontPx = Math.max(5, Math.round(atlasCellH * cfg.glyphScale));
    fontSpec = `500 ${fontPx}px "Geist Mono", ui-monospace, SFMono-Regular, Menlo, monospace`;
    actx.font = fontSpec;
    actx.textAlign = 'center';
    actx.textBaseline = 'middle';

    for (let li = 0; li < BRIGHT_LEVELS.length; li++) {
      actx.fillStyle = `rgba(255, 255, 255, ${BRIGHT_LEVELS[li]})`;
      const cy = li * atlasCellH + atlasCellH * 0.52;
      for (let ci = 1; ci < ASCII_CHARS.length; ci++) {
        const cx = ci * atlasCellW + atlasCellW * 0.5;
        actx.fillText(ASCII_CHARS[ci], cx, cy);
      }
    }
    monoAtlas = atlas;
  }

  function rebuildColorMixField() {
    const total = cols * rows;
    if (cellColorMix.length !== total) {
      cellColorMix = new Float32Array(total);
    }
    const halfFeather = Math.max(0.04, cfg.splitFeather * 0.5);
    const s0 = 0.5 - halfFeather;
    const s1 = 0.5 + halfFeather;

    for (let r = 0; r < rows; r++) {
      const rowOff = r * cols;
      for (let c = 0; c < cols; c++) {
        const idx = rowOff + c;
        const u = (c + 0.5) / Math.max(1, cols);
        // Gentle organic per-cell dither eliminates any harsh vertical seam line
        const dither = (cellJitter[idx] - 0.5) * Math.min(0.11, halfFeather * 0.45);
        cellColorMix[idx] = smoothstep(s0, s1, u + dither);
      }
    }
  }

  function sampleSourceArtwork() {
    const total = cols * rows;
    baseLum = new Float32Array(total);
    baseR = new Uint8Array(total);
    baseG = new Uint8Array(total);
    baseB = new Uint8Array(total);
    cellJitter = new Float32Array(total);
    cellHash2 = new Float32Array(total);

    for (let i = 0; i < total; i++) {
      const h1 = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
      cellJitter[i] = h1 - Math.floor(h1);
      const h2 = Math.sin(i * 93.989 + 41.173) * 28461.7321;
      cellHash2[i] = h2 - Math.floor(h2);
    }

    rebuildColorMixField();

    if (!imageLoaded || !sourceImg.naturalWidth || !sourceImg.naturalHeight) return;

    const sub = 3;
    const hiW = cols * sub;
    const hiH = rows * sub;
    const off = document.createElement('canvas');
    off.width = hiW;
    off.height = hiH;
    const octx = off.getContext('2d', { willReadFrequently: true });
    if (!octx) return;

    const imgAspect = sourceImg.naturalWidth / sourceImg.naturalHeight;
    const boxAspect = width / Math.max(1, height);
    let drawW = hiW;
    let drawH = hiH;
    let drawX = 0;
    let drawY = 0;

    if (boxAspect > imgAspect) {
      const targetH = width / imgAspect;
      drawH = hiH * (targetH / height);
      drawY = (hiH - drawH) * 0.45;
    } else {
      const targetW = height * imgAspect;
      drawW = hiW * (targetW / width);
      drawX = (hiW - drawW) * 0.5;
    }

    // Apply live configurable vertical offset (negative shifts artwork UP as requested)
    drawY += hiH * cfg.offsetY;

    artGridX = drawX / sub;
    artGridY = drawY / sub;
    artGridW = drawW / sub;
    artGridH = drawH / sub;

    octx.fillStyle = '#000000';
    octx.fillRect(0, 0, hiW, hiH);
    octx.drawImage(sourceImg, drawX, drawY, drawW, drawH);

    const data = octx.getImageData(0, 0, hiW, hiH).data;
    const invSubSq = 1 / (sub * sub);

    for (let r = 0; r < rows; r++) {
      const rowOffset = r * cols;
      for (let c = 0; c < cols; c++) {
        let maxLum = 0;
        let sumLum = 0;
        let bestR = 0;
        let bestG = 0;
        let bestB = 0;
        let bestScore = -1;
        let sumR = 0;
        let sumG = 0;
        let sumB = 0;

        for (let oy = 0; oy < sub; oy++) {
          const sr = r * sub + oy;
          const srOffset = sr * hiW;
          for (let ox = 0; ox < sub; ox++) {
            const sc = c * sub + ox;
            const p = (srOffset + sc) * 4;
            const pr = data[p];
            const pg = data[p + 1];
            const pb = data[p + 2];

            const lum = (0.299 * pr + 0.587 * pg + 0.114 * pb) / 255;
            const peak = Math.max(pr, pg, pb) / 255;
            const v = lum * 0.65 + peak * 0.35;

            if (v > maxLum) maxLum = v;
            sumLum += v;
            sumR += pr;
            sumG += pg;
            sumB += pb;

            const chroma = peak - Math.min(pr, pg, pb) / 255;
            const score = v * 0.72 + chroma * 0.28;
            if (score > bestScore) {
              bestScore = score;
              bestR = pr;
              bestG = pg;
              bestB = pb;
            }
          }
        }

        const avgLum = sumLum * invSubSq;
        const pooled = maxLum * 0.72 + avgLum * 0.28;
        const idx = rowOffset + c;

        if (pooled <= 0.028) {
          baseLum[idx] = 0;
          continue;
        }

        const colorMix = cellColorMix[idx];
        const gamma = colorMix < 0.5 ? 0.52 : 0.56;
        const gain = colorMix < 0.5 ? 1.18 : 1.24;
        baseLum[idx] = Math.min(1, Math.pow(pooled, gamma) * gain);

        let cr = bestR * 0.82 + (sumR * invSubSq) * 0.18;
        let cg = bestG * 0.82 + (sumG * invSubSq) * 0.18;
        let cb = bestB * 0.82 + (sumB * invSubSq) * 0.18;

        const maxC = Math.max(cr, cg, cb, 1);
        const lift = Math.min(2.5, 246 / maxC);
        cr = cr * (0.3 + 0.7 * lift);
        cg = cg * (0.3 + 0.7 * lift);
        cb = cb * (0.3 + 0.7 * lift);

        const gray = 0.299 * cr + 0.587 * cg + 0.114 * cb;
        const sat = 1.24;
        cr = gray + (cr - gray) * sat;
        cg = gray + (cg - gray) * sat;
        cb = gray + (cb - gray) * sat;

        const mono = Math.max(gray, maxC * 0.88);
        baseR[idx] = clampByte(mono + (cr - mono) * colorMix);
        baseG[idx] = clampByte(mono + (cg - mono) * colorMix);
        baseB[idx] = clampByte(mono + (cb - mono) * colorMix);
      }
    }
  }

  function resize() {
    const rect = container.getBoundingClientRect();
    width = Math.max(320, Math.round(rect.width || window.innerWidth));
    height = Math.max(520, Math.round(rect.height || 800));
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    const mobileScale = width < 640 ? 0.9 : 1;
    cellW = Math.max(3.5, Math.round(cfg.cellStep * mobileScale * 2) / 2);
    cellH = Math.max(5, Math.round(cellW * 1.4));
    cols = Math.ceil(width / cellW);
    rows = Math.ceil(height / cellH);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    buildMonoAtlas();
    sampleSourceArtwork();
    container.dataset.renderer = 'ready';
    canvas.dataset.renderer = 'ready';
    drawFrame(elapsed);
  }

  /**
   * Strict hit-test: returns true ONLY when clicking directly over visible ASCII artwork
   * (palm, hills, highway, sunset, cliffs) OR the live moving 3D ASCII car.
   * Clicking pure empty black sky returns false so no unwanted ripples spawn there.
   */
  function hasAsciiContentNear(px, py) {
    // 1. Check live moving car bounding box
    if (
      lastCarBoxPx.active &&
      px >= lastCarBoxPx.x0 - 18 &&
      px <= lastCarBoxPx.x1 + 18 &&
      py >= lastCarBoxPx.y0 - 18 &&
      py <= lastCarBoxPx.y1 + 18
    ) {
      return true;
    }

    // 2. Sample a ~26px radius in the artwork luminance buffer
    const cc = Math.round(px / cellW);
    const cr = Math.round(py / cellH);
    const radC = Math.max(2, Math.ceil(26 / cellW));
    const radR = Math.max(2, Math.ceil(26 / cellH));
    let hits = 0;

    for (let r = Math.max(0, cr - radR); r <= Math.min(rows - 1, cr + radR); r++) {
      const rowOff = r * cols;
      for (let c = Math.max(0, cc - radC); c <= Math.min(cols - 1, cc + radC); c++) {
        if (baseLum[rowOff + c] >= 0.055) {
          hits++;
          if (hits >= 3) return true;
        }
      }
    }
    return false;
  }

  function spawnRipple(px, py, strength = 1.0) {
    ripples.length = 0;
    ripples.push({
      x: px,
      y: py,
      start: elapsed,
      speed: cfg.rippleSpeed,
      duration: 2.35,
      ringWidth: cfg.rippleWidth,
      strength,
    });
  }

  function isInteractiveTarget(target) {
    if (!(target instanceof Element)) return false;
    return Boolean(
      target.closest(
        'button, a, input, select, textarea, label, pre, [role="tab"], .tab-list, .copy-block, .upload-pill-bar, .upload-checking-bar, .upload-ready-card, .upload-error-card, .link-pill-bar, .lang-switcher, .system-tabs'
      )
    );
  }

  function onPointerDown(ev) {
    if (ev.button !== undefined && ev.button !== 0) return;
    if (isInteractiveTarget(ev.target)) return;
    const rect = container.getBoundingClientRect();
    const x = ev.clientX - rect.left;
    const y = ev.clientY - rect.top;
    if (x < 0 || x > rect.width || y < 0 || y > rect.height) return;

    // Requirement #4: Only spawn a ripple when clicking on actual ASCII content (not blank sky)
    if (!hasAsciiContentNear(x, y)) return;

    spawnRipple(x, y, 1.0);
    if (reducedMotion.matches || container.dataset.paused === 'true') {
      drawFrame(elapsed + 0.2);
    }
  }

  function getAmbientTint(vNorm, mix) {
    // Whisper-soft synthwave tint on right ambient dots, pure white on left
    const tr = vNorm < 0.56 ? 215 : 230;
    const tg = vNorm < 0.56 ? 128 : 168;
    const tb = vNorm < 0.56 ? 235 : 190;
    return [
      clampByte(255 + (tr - 255) * mix),
      clampByte(255 + (tg - 255) * mix),
      clampByte(255 + (tb - 255) * mix),
    ];
  }

  function drawFrame(t) {
    if (!monoAtlas || !cols || !rows) return;

    for (let i = ripples.length - 1; i >= 0; i--) {
      if (t - ripples[i].start > ripples[i].duration) {
        ripples.splice(i, 1);
      }
    }

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.font = fontSpec;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const hasRipples = ripples.length > 0;
    const maxChar = ASCII_CHARS.length - 1;
    const maxLevel = BRIGHT_LEVELS.length - 1;
    const isAnimated = !reducedMotion.matches && container.dataset.paused !== 'true';
    const halfCellW = atlasCellW * 0.5;
    const halfCellH = atlasCellH * 0.52;

    // ----------------------------------------------------------------------
    // 1. Rasterize Real-Time 3D Perspective Car at current road position
    // ----------------------------------------------------------------------
    let carActive = false;
    let carBoxX0 = 0;
    let carBoxY0 = 0;
    let carBoxW = 1;
    let carBoxH = 1;
    let carFade = 0;
    let carYawRad = 0;
    let carMinC = 1;
    let carMaxC = 0;
    let carMinR = 1;
    let carMaxR = 0;
    lastCarBoxPx.active = false;

    if (carCtx && artGridW > 0 && artGridH > 0) {
      const cycleTotal = CAR_DRIVE_BASE_SEC + CAR_PAUSE_BASE_SEC;
      let carU = null;

      if (reducedMotion.matches) {
        carU = 0.82;
      } else {
        const cycleT = ((carClock % cycleTotal) + cycleTotal) % cycleTotal;
        if (cycleT < CAR_DRIVE_BASE_SEC) {
          const lin = cycleT / CAR_DRIVE_BASE_SEC;
          carU = lin * 0.9 + (lin * lin * (3 - 2 * lin)) * 0.1;
        }
      }

      if (carU !== null) {
        const pose = sampleRoadPose(carU);
        if (pose.alpha > 0.02) {
          carActive = true;
          carFade = pose.alpha;
          carYawRad = pose.yawRad;

          // Render crisp 3D coupe at exact highway perspective angle (front-3/4 -> side -> rear-3/4 -> rear)
          const wheelSpin = carClock * 9.5;
          renderCar3D(carCtx, CAR_BUF_W, CAR_BUF_H, pose.yawRad, pose.slopeRad, wheelSpin);
          carPixelData = carCtx.getImageData(0, 0, CAR_BUF_W, CAR_BUF_H).data;

          // Map 3D car viewport to exact highway scale
          const carPxW = artGridW * cellW * 0.195 * pose.scale * cfg.carScale;
          const carPxH = carPxW * (CAR_BUF_H / CAR_BUF_W);
          const bobPx = isAnimated ? Math.sin(t * 8.5) * 0.55 * pose.scale : 0;

          const centerX = (artGridX + pose.x * artGridW) * cellW;
          const centerY = (artGridY + pose.y * artGridH) * cellH - carPxH * 0.34 + bobPx;

          carBoxX0 = centerX - carPxW * 0.5;
          carBoxY0 = centerY - carPxH * 0.5;
          carBoxW = carPxW;
          carBoxH = carPxH;

          lastCarBoxPx = {
            active: true,
            x0: carBoxX0,
            y0: carBoxY0,
            x1: carBoxX0 + carBoxW,
            y1: carBoxY0 + carBoxH,
          };

          // Expand AABB symmetrically so headlight cones & taillight glows render cleanly at every 360-deg hairpin angle
          carMinC = Math.max(0, Math.floor((carBoxX0 - carPxW * 0.42) / cellW));
          carMaxC = Math.min(cols - 1, Math.ceil((carBoxX0 + carPxW * 1.42) / cellW));
          carMinR = Math.max(0, Math.floor((carBoxY0 - carPxH * 0.16) / cellH));
          carMaxR = Math.min(rows - 1, Math.ceil((carBoxY0 + carPxH * 1.44) / cellH));
        }
      }
    }

    // ----------------------------------------------------------------------
    // 2. Single Soft Translucent Water Ripple Descriptor
    // ----------------------------------------------------------------------
    const rCount = ripples.length;
    const rx = new Float32Array(rCount);
    const ry = new Float32Array(rCount);
    const rFront = new Float32Array(rCount);
    const rMinD = new Float32Array(rCount);
    const rWidth = new Float32Array(rCount);
    const rAmp = new Float32Array(rCount);

    for (let k = 0; k < rCount; k++) {
      const rp = ripples[k];
      const age = Math.max(0.001, t - rp.start);
      const front = age * rp.speed;
      const life = Math.max(0, 1 - age / rp.duration);
      rx[k] = rp.x;
      ry[k] = rp.y;
      rFront[k] = front;
      rMinD[k] = Math.max(0, front - rp.ringWidth);
      rWidth[k] = rp.ringWidth;
      rAmp[k] = Math.pow(life, 1.35) * rp.strength;
    }

    let lastFillStyle = '';
    const mistStrength = cfg.centerMist;
    const ambOpacity = cfg.ambientOpacity;
    const ambThreshold = 1 - cfg.ambientDensity;
    const ripOpacity = cfg.rippleOpacity;

    // ----------------------------------------------------------------------
    // 3. Per-Cell ASCII Field Evaluation & Rendering
    // ----------------------------------------------------------------------
    for (let r = 0; r < rows; r++) {
      const py = (r + 0.5) * cellH;
      const dyPx = r * atlasCellH;
      const rowOffset = r * cols;

      const vNorm = r / Math.max(1, rows - 1);
      const vFade =
        vNorm < 0.05
          ? vNorm / 0.05
          : vNorm > 0.9
            ? Math.max(0, (1 - vNorm) / 0.1)
            : 1;

      for (let c = 0; c < cols; c++) {
        const idx = rowOffset + c;
        const uNorm = (c + 0.5) / Math.max(1, cols);
        let waveCrest = 0;
        let dispX = 0;
        let dispY = 0;

        if (hasRipples) {
          const px = (c + 0.5) * cellW;
          for (let k = 0; k < rCount; k++) {
            const dx = px - rx[k];
            const dy = py - ry[k];
            const distSq = dx * dx + dy * dy;
            const front = rFront[k];
            if (distSq > front * front) continue;

            const minD = rMinD[k];
            if (minD > 0 && distSq < minD * minD) continue;

            const dist = Math.sqrt(distSq);
            const delta = front - dist;
            if (delta < 0 || delta > rWidth[k]) continue;

            // Smooth single Gaussian-like crest (natural translucent wave)
            const phase = (delta / rWidth[k]) * Math.PI;
            const s = Math.sin(phase);
            const crestPulse = s * s * rAmp[k];
            waveCrest += crestPulse;

            if (dist > 1) {
              const invD = 1 / dist;
              const bend = Math.sin(phase * 2) * s * rAmp[k];
              dispX += dx * invD * bend * 2.4;
              dispY += dy * invD * bend * 1.8;
            }
          }
        }

        // Source coordinate after gentle water refraction
        let sc = c;
        let sr = r;
        let srcIdx = idx;
        if (dispX !== 0 || dispY !== 0) {
          sc = Math.round(c - dispX);
          sr = Math.round(r - dispY);
          if (sc >= 0 && sc < cols && sr >= 0 && sr < rows) {
            srcIdx = sr * cols + sc;
          } else {
            srcIdx = -1;
          }
        }

        let density = srcIdx >= 0 ? baseLum[srcIdx] : 0;
        let srcR = srcIdx >= 0 ? baseR[srcIdx] : 0;
        let srcG = srcIdx >= 0 ? baseG[srcIdx] : 0;
        let srcB = srcIdx >= 0 ? baseB[srcIdx] : 0;
        let isCarCell = false;

        // ------------------------------------------------------------------
        // Composite Live 3D Car + Perspective Lights/Dust (only inside AABB!)
        // ------------------------------------------------------------------
        if (carActive && carPixelData && sc >= carMinC && sc <= carMaxC && sr >= carMinR && sr <= carMaxR) {
          const spx = (sc + 0.5) * cellW;
          const spy = (sr + 0.5) * cellH;
          const nx = (spx - carBoxX0) / carBoxW; // 0..1 inside car viewport
          const ny = (spy - carBoxY0) / carBoxH;
          const localMix = cellColorMix[Math.max(0, Math.min(cols - 1, sc)) + Math.max(0, Math.min(rows - 1, sr)) * cols];

          let hitCar = false;
          let cLum = 0;
          let cAlpha = 0;
          let cr = 255;
          let cg = 255;
          let cb = 255;

          // A) Direct 3D rasterized coupe pixels
          if (nx >= 0 && nx < 1 && ny >= 0 && ny < 1) {
            const bx = Math.min(CAR_BUF_W - 1, Math.floor(nx * CAR_BUF_W));
            const by = Math.min(CAR_BUF_H - 1, Math.floor(ny * CAR_BUF_H));
            const bp = (by * CAR_BUF_W + bx) * 4;
            const ba = carPixelData[bp + 3] / 255;
            if (ba > 0.2) {
              const pr = carPixelData[bp];
              const pg = carPixelData[bp + 1];
              const pb = carPixelData[bp + 2];
              const lum = (0.299 * pr + 0.587 * pg + 0.114 * pb) / 255;
              const peak = Math.max(pr, pg, pb) / 255;
              const v = lum * 0.58 + peak * 0.42;

              hitCar = true;
              cAlpha = ba * carFade;
              cLum = Math.min(1, Math.pow(Math.max(0.08, v), 0.52) * 1.2);

              const mono = Math.max(0.299 * pr + 0.587 * pg + 0.114 * pb, Math.max(pr, pg, pb) * 0.9);
              cr = clampByte(mono + (pr - mono) * localMix);
              cg = clampByte(mono + (pg - mono) * localMix);
              cb = clampByte(mono + (pb - mono) * localMix);
            }
          }

          // B) 360-deg Perspective Headlight Beam Cone (projects ahead of nose as car rounds left hairpin!)
          if (!hitCar && carYawRad < 0.35) {
            const headVis = smoothstep(0.35, -0.3, carYawRad);
            const fwdX = Math.cos(carYawRad);
            const fwdY = -Math.sin(carYawRad); // +1 downward toward viewer at yaw=-90°
            const cxH = 0.5 + fwdX * 0.44;
            const cyH = 0.78 + fwdY * 0.24;
            const dxH = (nx - cxH) / 0.46;
            const dyH = (ny - cyH) / 0.26;
            const beam = Math.max(0, 1 - (dxH * dxH + dyH * dyH * 1.4)) * headVis * 0.42 * carFade;
            if (beam > 0.08) {
              hitCar = true;
              cAlpha = beam;
              cLum = beam * 1.05;
              cr = clampByte(240 + (255 - 240) * localMix);
              cg = clampByte(240 + (246 - 240) * localMix);
              cb = clampByte(240 + (210 - 240) * localMix);
            }
          }

          // C) 360-deg Crimson Taillight Asphalt Reflection (projects behind rear bumper on right bend & upper cliff!)
          if (!hitCar && carYawRad > -0.15) {
            const tailVis = smoothstep(-0.15, 0.35, carYawRad);
            const backX = -Math.cos(carYawRad);
            const backY = Math.sin(carYawRad);
            const cxR = 0.5 + backX * 0.34;
            const cyR = 0.94 + backY * 0.16;
            const dxR = (nx - cxR) / 0.44;
            const dyR = (ny - cyR) / 0.28;
            const streak = Math.exp(-(dxR * dxR * 1.4 + dyR * dyR * 2.2));
            const glow = streak * (0.76 + 0.24 * Math.sin(ny * 20 - t * 6.5)) * 0.5 * tailVis * carFade;
            if (glow > 0.08) {
              hitCar = true;
              cAlpha = glow;
              cLum = glow;
              cr = clampByte(215 + (255 - 215) * localMix);
              cg = clampByte(215 + (68 - 215) * localMix);
              cb = clampByte(215 + (82 - 215) * localMix);
            }
          }

          if (hitCar) {
            isCarCell = true;
            if (cAlpha > 0.68) {
              density = cLum;
              srcR = cr;
              srcG = cg;
              srcB = cb;
            } else {
              density = Math.max(density, cLum);
              srcR = clampByte(srcR * (1 - cAlpha) + cr * cAlpha);
              srcG = clampByte(srcG * (1 - cAlpha) + cg * cAlpha);
              srcB = clampByte(srcB * (1 - cAlpha) + cb * cAlpha);
            }
          }
        }

        // Requirement #3: Soft Gaussian center atmospheric mist fade (prevents harsh center split!)
        const distFromCenter = (uNorm - 0.5) / 0.17;
        const centerBell = Math.exp(-(distFromCenter * distFromCenter));
        const centerFade = 1 - mistStrength * centerBell;

        if (density >= 0.028) {
          density *= isCarCell ? (0.35 + 0.65 * centerFade) : centerFade;
        }

        const jitter = cellJitter[idx];
        const mix = cellColorMix[idx];

        // ------------------------------------------------------------------
        // Empty Dark Sky: Subtle Ambient ASCII Grain (+ Whisper Ripple only!)
        // ------------------------------------------------------------------
        if (density < 0.028) {
          // Subtle living ASCII micro-texture in empty space (Requirement #6)
          const hasGrain = ambOpacity > 0.005 && cellHash2[idx] >= ambThreshold && vFade > 0.15;
          // Ripple over empty sky stays ultra-subtle (only gently wakes ambient grain, never solid rings)
          const softRipple = waveCrest * ripOpacity * 0.45;

          if (!hasGrain && softRipple < 0.04) continue;

          let grainAlpha = 0;
          let charIdx = 1;
          if (hasGrain) {
            const breathe = isAnimated
              ? 0.68 + 0.32 * Math.sin(t * 0.85 + jitter * 14.0 + uNorm * 6.0)
              : 0.82;
            // Slightly softer right behind the H1 center title so text stays effortless to read
            const titleCalm = 1 - 0.32 * centerBell;
            grainAlpha = ambOpacity * breathe * titleCalm * vFade;
            charIdx = AMBIENT_CHARS[Math.floor(jitter * AMBIENT_CHARS.length) % AMBIENT_CHARS.length];
          }

          const finalAlpha = Math.min(0.45, grainAlpha + softRipple * vFade);
          if (finalAlpha < 0.02) continue;

          if (softRipple > 0.05) {
            charIdx = Math.max(charIdx, Math.min(6, Math.round(2 + softRipple * 8)));
          }

          if (mix <= 0.05) {
            const levelIdx = Math.max(0, Math.min(maxLevel, Math.round(finalAlpha * maxLevel)));
            ctx.drawImage(
              monoAtlas,
              charIdx * atlasCellW,
              levelIdx * atlasCellH,
              atlasCellW,
              atlasCellH,
              c * atlasCellW,
              dyPx,
              atlasCellW,
              atlasCellH
            );
          } else {
            const rgb = getAmbientTint(vNorm, mix * 0.72);
            const aQuant = Math.round(finalAlpha * 25) / 25;
            const fill = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${aQuant})`;
            if (fill !== lastFillStyle) {
              ctx.fillStyle = fill;
              lastFillStyle = fill;
            }
            ctx.fillText(ASCII_CHARS[charIdx], c * atlasCellW + halfCellW, dyPx + halfCellH);
          }
          continue;
        }

        // ------------------------------------------------------------------
        // Active ASCII Artwork & Moving 3D Car Cells
        // ------------------------------------------------------------------
        const shimmer = isAnimated
          ? Math.sin(t * 1.55 + jitter * 18.0 + c * 0.08) * 0.035
          : 0;

        // Soft, natural ripple highlight weighted by configurable rippleOpacity (Requirement #5)
        const rippleLift = waveCrest * ripOpacity * 1.15;
        const shade = Math.max(0, Math.min(1, density + shimmer));
        const visualDensity = Math.min(1, 0.14 + shade * 0.84 + rippleLift * 0.45);
        const alphaScore = Math.min(1, (0.34 + shade * 0.64 + rippleLift * 0.38) * vFade);

        if (alphaScore < 0.035) continue;

        const charIdx = Math.max(1, Math.min(maxChar, Math.round(visualDensity * maxChar)));

        // Fast monochrome atlas path on left side
        if (mix <= 0.002) {
          const levelIdx = Math.max(0, Math.min(maxLevel, Math.round(alphaScore * maxLevel)));
          ctx.drawImage(
            monoAtlas,
            charIdx * atlasCellW,
            levelIdx * atlasCellH,
            atlasCellW,
            atlasCellH,
            c * atlasCellW,
            dyPx,
            atlasCellW,
            atlasCellH
          );
          continue;
        }

        // Colored RGB ASCII path on right side + smooth feathered transition
        let cr = srcR;
        let cg = srcG;
        let cb = srcB;
        if (rippleLift > 0.04) {
          const gleam = Math.min(0.42, rippleLift * 0.5);
          cr = clampByte(cr + (255 - cr) * gleam);
          cg = clampByte(cg + (255 - cg) * gleam);
          cb = clampByte(cb + (255 - cb) * gleam);
        }

        const aQuant = Math.round(alphaScore * 20) / 20;
        const fill = `rgba(${cr},${cg},${cb},${aQuant})`;
        if (fill !== lastFillStyle) {
          ctx.fillStyle = fill;
          lastFillStyle = fill;
        }
        ctx.fillText(ASCII_CHARS[charIdx], c * atlasCellW + halfCellW, dyPx + halfCellH);
      }
    }
  }

  function tick(now) {
    if (destroyed) return;
    const dt = Math.min(0.05, Math.max(0, (now - lastNow) / 1000));
    lastNow = now;

    const paused = container.dataset.paused === 'true' || reducedMotion.matches;
    if (isVisible && !paused) {
      elapsed += dt;
      carClock += dt * cfg.carSpeed;
      drawFrame(elapsed);
    } else if (isVisible && ripples.length > 0 && !reducedMotion.matches) {
      elapsed += dt;
      drawFrame(elapsed);
    }

    rafId = requestAnimationFrame(tick);
  }

  function setConfig(partial) {
    if (!partial || typeof partial !== 'object') return;
    let needResize = false;
    let needAtlas = false;
    let needSample = false;
    let needMixOnly = false;

    for (const [k, rawVal] of Object.entries(partial)) {
      if (!(k in DEFAULT_CONFIG)) continue;
      const num = Number(rawVal);
      if (!Number.isFinite(num) || cfg[k] === num) continue;
      cfg[k] = num;
      if (k === 'cellStep') needResize = true;
      else if (k === 'glyphScale') needAtlas = true;
      else if (k === 'offsetY' || k === 'splitFeather') needSample = true;
    }

    if (needResize) {
      resize();
    } else {
      if (needAtlas) buildMonoAtlas();
      if (needSample) sampleSourceArtwork();
      else if (needMixOnly) rebuildColorMixField();
      drawFrame(elapsed);
    }
  }

  function resetConfig() {
    setConfig({ ...DEFAULT_CONFIG });
    return { ...cfg };
  }

  sourceImg.onload = () => {
    imageLoaded = true;
    sampleSourceArtwork();
    drawFrame(elapsed);
  };
  sourceImg.src = './assets/hero-ascii-coast.jpg?v=20261231e';

  const resizeObserver = new ResizeObserver(() => resize());
  resizeObserver.observe(container);

  const intersectionObserver = new IntersectionObserver(
    (entries) => {
      isVisible = entries.some((entry) => entry.isIntersecting);
    },
    { threshold: 0.01 }
  );
  intersectionObserver.observe(container);

  rootEl.addEventListener('pointerdown', onPointerDown, { passive: true });

  resize();
  rafId = requestAnimationFrame(tick);

  return {
    spawnRipple,
    getConfig: () => ({ ...cfg }),
    setConfig,
    resetConfig,
    destroy() {
      destroyed = true;
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      rootEl.removeEventListener('pointerdown', onPointerDown);
    },
  };
}
