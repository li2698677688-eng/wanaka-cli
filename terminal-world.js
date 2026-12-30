/**
 * Wanaka Hero — Dynamic Split B&W / Color ASCII Canvas + Driving Car + Single-Ring Ripple
 *
 * Samples ./assets/hero-ascii-coast.jpg (clean coastal highway) and animates
 * ./assets/hero-car-sprite.png continuously along the curving road:
 *  - Emerges small from the far-left wireframe bend in pure Black & White ASCII
 *  - Drives smoothly across the center highway, transitioning column-by-column
 *    from B&W monochrome into vivid lime-green & red-taillight colored ASCII
 *  - Cruises into the colorful synthwave right curve, shrinks into the far-right
 *    cliff distance, fades out cleanly, and re-emerges from the left
 *  - Clicking anywhere on the hero backdrop emits ONE clean single water-ripple
 *    ring expanding outward (B&W on the left arc, colorful on the right arc)
 */

const ASCII_CHARS = [' ', '.', ':', '-', '=', '+', '*', 'x', '#', '%', '@'];
const BRIGHT_LEVELS = [0.05, 0.16, 0.28, 0.42, 0.56, 0.7, 0.82, 0.92, 1.0];

const SPLIT_START = 0.44;
const SPLIT_END = 0.56;

// Waypoints along the exact highway lane in normalized 16:9 artwork coordinates [0..1]
// Format: { u, x, y, scale, tiltDeg }
const ROAD_WAYPOINTS = [
  { u: 0.0, x: 0.088, y: 0.678, scale: 0.28, tiltDeg: 9 },
  { u: 0.14, x: 0.155, y: 0.728, scale: 0.5, tiltDeg: 10 },
  { u: 0.3, x: 0.295, y: 0.766, scale: 0.74, tiltDeg: 4.5 },
  { u: 0.48, x: 0.485, y: 0.782, scale: 0.88, tiltDeg: -0.5 },
  { u: 0.66, x: 0.695, y: 0.758, scale: 0.96, tiltDeg: -5.5 },
  { u: 0.82, x: 0.862, y: 0.7, scale: 1.0, tiltDeg: -10.5 },
  { u: 0.92, x: 0.952, y: 0.644, scale: 0.68, tiltDeg: -14.5 },
  { u: 1.0, x: 0.986, y: 0.602, scale: 0.34, tiltDeg: -16 },
];

const CAR_DRIVE_DURATION = 12.2; // seconds to cruise from far-left to far-right vanish
const CAR_PAUSE_DURATION = 1.1; // calm breath before re-emerging from the far left
const CAR_CYCLE_DURATION = CAR_DRIVE_DURATION + CAR_PAUSE_DURATION;

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function clampByte(v) {
  return v < 0 ? 0 : v > 255 ? 255 : v | 0;
}

function sampleRoadPose(u) {
  const clamped = Math.max(0, Math.min(1, u));
  for (let i = 0; i < ROAD_WAYPOINTS.length - 1; i++) {
    const a = ROAD_WAYPOINTS[i];
    const b = ROAD_WAYPOINTS[i + 1];
    if (clamped >= a.u && clamped <= b.u) {
      const span = Math.max(0.0001, b.u - a.u);
      const local = (clamped - a.u) / span;
      // Smooth hermite interpolation for graceful curving motion
      const s = local * local * (3 - 2 * local);
      const x = a.x + (b.x - a.x) * local;
      const y = a.y + (b.y - a.y) * s;
      const scale = a.scale + (b.scale - a.scale) * local;
      const tiltDeg = a.tiltDeg + (b.tiltDeg - a.tiltDeg) * s;

      // Smooth fade-in from far left & fade-out into far right distance
      const fadeIn = smoothstep(0.0, 0.085, clamped);
      const fadeOut = 1 - smoothstep(0.89, 1.0, clamped);
      const alpha = fadeIn * fadeOut;
      return { x, y, scale, tiltRad: (tiltDeg * Math.PI) / 180, alpha };
    }
  }
  const last = ROAD_WAYPOINTS[ROAD_WAYPOINTS.length - 1];
  return { x: last.x, y: last.y, scale: last.scale, tiltRad: (last.tiltDeg * Math.PI) / 180, alpha: 0 };
}

export function mountTerminalWorld(container, interactionRoot) {
  if (!container) return { destroy() {}, spawnRipple() {} };

  const rootEl = interactionRoot || container.parentElement || document;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  container.innerHTML = '';
  container.appendChild(canvas);

  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return { destroy() {}, spawnRipple() {} };

  let width = 1440;
  let height = 810;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let cellW = 6;
  let cellH = 8;
  let cols = 0;
  let rows = 0;

  // Artwork layout rect in ASCII grid cell coordinates (shared by background + moving car!)
  let artGridX = 0;
  let artGridY = 0;
  let artGridW = 240;
  let artGridH = 101;

  // Pre-sampled static background fields
  let baseLum = new Float32Array(0);
  let baseR = new Uint8Array(0);
  let baseG = new Uint8Array(0);
  let baseB = new Uint8Array(0);
  let colColorMix = new Float32Array(0);
  let cellJitter = new Float32Array(0);

  // Pre-sampled car sprite fields (loaded once from ./assets/hero-car-sprite.png)
  let carLoaded = false;
  let carW = 0;
  let carH = 0;
  let carAlpha = new Float32Array(0);
  let carLum = new Float32Array(0);
  let carR = new Uint8Array(0);
  let carG = new Uint8Array(0);
  let carB = new Uint8Array(0);
  let carMono = new Uint8Array(0);

  // Fast pre-rendered white glyph atlas for left B&W side + ambient dots
  let monoAtlas = null;
  let atlasCellW = 0;
  let atlasCellH = 0;
  let fontSpec = '';

  let imageLoaded = false;
  const sourceImg = new Image();
  sourceImg.decoding = 'async';

  const carImg = new Image();
  carImg.decoding = 'async';

  // Active single click water ripple (strictly 1 crisp ring expanding outward)
  const ripples = [];
  let rafId = 0;
  let destroyed = false;
  let isVisible = true;
  // Start ~2.2s into drive so user immediately sees the B&W car entering from the left
  let elapsed = 2.2;
  let lockedCarU = null;
  let lastNow = performance.now();

  function buildMonoAtlas() {
    atlasCellW = Math.max(4, Math.round(cellW * dpr));
    atlasCellH = Math.max(6, Math.round(cellH * dpr));

    const atlas = document.createElement('canvas');
    atlas.width = ASCII_CHARS.length * atlasCellW;
    atlas.height = BRIGHT_LEVELS.length * atlasCellH;
    const actx = atlas.getContext('2d');
    if (!actx) return;

    const fontPx = Math.max(7, Math.round(atlasCellH * 1.05));
    fontSpec = `700 ${fontPx}px "Geist Mono", ui-monospace, SFMono-Regular, Menlo, monospace`;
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

  function processCarSprite() {
    if (!carImg.naturalWidth || !carImg.naturalHeight) return;
    // Downsample sprite to crisp 144x66 lookup buffer (smooth anti-aliased sampling at any road scale)
    carW = 144;
    carH = Math.round((carImg.naturalHeight / carImg.naturalWidth) * carW);
    const off = document.createElement('canvas');
    off.width = carW;
    off.height = carH;
    const octx = off.getContext('2d', { willReadFrequently: true });
    if (!octx) return;

    octx.clearRect(0, 0, carW, carH);
    octx.drawImage(carImg, 0, 0, carW, carH);
    const data = octx.getImageData(0, 0, carW, carH).data;

    const total = carW * carH;
    carAlpha = new Float32Array(total);
    carLum = new Float32Array(total);
    carR = new Uint8Array(total);
    carG = new Uint8Array(total);
    carB = new Uint8Array(total);
    carMono = new Uint8Array(total);

    for (let i = 0; i < total; i++) {
      const p = i * 4;
      const a = data[p + 3] / 255;
      carAlpha[i] = a;
      if (a < 0.08) continue;

      const pr = data[p];
      const pg = data[p + 1];
      const pb = data[p + 2];

      const lum = (0.299 * pr + 0.587 * pg + 0.114 * pb) / 255;
      const peak = Math.max(pr, pg, pb) / 255;
      const v = lum * 0.6 + peak * 0.4;
      // Keep car body silhouette crisp and unmistakable on both B&W and colored sides
      carLum[i] = Math.min(1, Math.pow(Math.max(0.08, v), 0.46) * 1.32);

      const maxC = Math.max(pr, pg, pb, 1);
      const lift = Math.min(2.4, 250 / maxC);
      let cr = pr * (0.28 + 0.72 * lift);
      let cg = pg * (0.28 + 0.72 * lift);
      let cb = pb * (0.28 + 0.72 * lift);

      const gray = 0.299 * cr + 0.587 * cg + 0.114 * cb;
      const sat = 1.3;
      cr = gray + (cr - gray) * sat;
      cg = gray + (cg - gray) * sat;
      cb = gray + (cb - gray) * sat;

      carR[i] = clampByte(cr);
      carG[i] = clampByte(cg);
      carB[i] = clampByte(cb);
      carMono[i] = clampByte(Math.max(gray, maxC * 0.92));
    }
    carLoaded = true;
  }

  function sampleSourceArtwork() {
    const total = cols * rows;
    baseLum = new Float32Array(total);
    baseR = new Uint8Array(total);
    baseG = new Uint8Array(total);
    baseB = new Uint8Array(total);
    colColorMix = new Float32Array(cols);
    cellJitter = new Float32Array(total);

    for (let c = 0; c < cols; c++) {
      const u = (c + 0.5) / Math.max(1, cols);
      colColorMix[c] = smoothstep(SPLIT_START, SPLIT_END, u);
    }

    for (let i = 0; i < total; i++) {
      const h = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
      cellJitter[i] = h - Math.floor(h);
    }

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
    // Anchor coastal road comfortably below the Hero installer bar so the driving car is 100% unobstructed
    drawY += hiH * 0.08;

    // Store exact artwork rect in grid-cell coordinates so the moving car hugs the road lane to the pixel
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
        const pooled = maxLum * 0.74 + avgLum * 0.26;
        const idx = rowOffset + c;

        if (pooled <= 0.026) {
          baseLum[idx] = 0;
          continue;
        }

        const colorMix = colColorMix[c];
        const gamma = colorMix < 0.5 ? 0.48 : 0.54;
        const gain = colorMix < 0.5 ? 1.24 : 1.28;
        baseLum[idx] = Math.min(1, Math.pow(pooled, gamma) * gain);

        let cr = bestR * 0.84 + (sumR * invSubSq) * 0.16;
        let cg = bestG * 0.84 + (sumG * invSubSq) * 0.16;
        let cb = bestB * 0.84 + (sumB * invSubSq) * 0.16;

        const maxC = Math.max(cr, cg, cb, 1);
        const lift = Math.min(2.6, 250 / maxC);
        cr = cr * (0.28 + 0.72 * lift);
        cg = cg * (0.28 + 0.72 * lift);
        cb = cb * (0.28 + 0.72 * lift);

        const gray = 0.299 * cr + 0.587 * cg + 0.114 * cb;
        const sat = 1.28;
        cr = gray + (cr - gray) * sat;
        cg = gray + (cg - gray) * sat;
        cb = gray + (cb - gray) * sat;

        const mono = Math.max(gray, maxC * 0.9);
        baseR[idx] = clampByte(mono + (cr - mono) * colorMix);
        baseG[idx] = clampByte(mono + (cg - mono) * colorMix);
        baseB[idx] = clampByte(mono + (cb - mono) * colorMix);
      }
    }
  }

  function resize() {
    const rect = container.getBoundingClientRect();
    width = Math.max(320, Math.round(rect.width || window.innerWidth));
    height = Math.max(540, Math.round(rect.height || 810));
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    cellW = width < 640 ? 5 : 6;
    cellH = width < 640 ? 7 : 8;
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

  function spawnRipple(px, py, strength = 1.0) {
    // Strictly ONE clean single water-ripple ring expanding outward at a time
    ripples.length = 0;
    ripples.push({
      x: px,
      y: py,
      start: elapsed,
      speed: 390,
      duration: 2.4,
      ringWidth: 56,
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

    spawnRipple(x, y, 1.0);
    if (reducedMotion.matches || container.dataset.paused === 'true') {
      drawFrame(elapsed + 0.22);
    }
  }

  function getDarkRippleColor(vNorm, mix) {
    let tr;
    let tg;
    let tb;
    if (vNorm < 0.56) {
      const k = Math.max(0, Math.min(1, vNorm / 0.56));
      tr = 210 + 45 * k;
      tg = 86 + 38 * k;
      tb = 235 - 70 * k;
    } else {
      const k = Math.max(0, Math.min(1, (vNorm - 0.56) / 0.44));
      tr = 255 - 75 * k;
      tg = 124 + 118 * k;
      tb = 165 - 125 * k;
    }
    return [
      clampByte(255 + (tr - 255) * mix),
      clampByte(255 + (tg - 255) * mix),
      clampByte(255 + (tb - 255) * mix),
    ];
  }

  // Reusable small return object to avoid GC allocations inside the pixel loop
  const carSampleOut = { hit: false, lum: 0, alpha: 0, r: 0, g: 0, b: 0 };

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
    // Compute animated car pose & tight AABB in grid-cell coordinates
    // ----------------------------------------------------------------------
    let carActive = false;
    let carCenterX = 0;
    let carCenterY = 0;
    let carHalfW = 0;
    let carHalfH = 0;
    let carCos = 1;
    let carSin = 0;
    let carFade = 0;
    let carMinC = 1;
    let carMaxC = 0;
    let carMinR = 1;
    let carMaxR = 0;

    if (carLoaded && artGridW > 0 && artGridH > 0) {
      let carU = null;
      if (lockedCarU !== null) {
        carU = lockedCarU;
      } else if (reducedMotion.matches) {
        carU = 0.82; // Reduced-motion fallback parks cleanly on the classic right curve
      } else {
        const cycleT = ((t % CAR_CYCLE_DURATION) + CAR_CYCLE_DURATION) % CAR_CYCLE_DURATION;
        if (cycleT < CAR_DRIVE_DURATION) {
          // Gentle speed pacing: smooth emergence from far left, steady cruise across foreground
          const lin = cycleT / CAR_DRIVE_DURATION;
          carU = lin * 0.88 + (lin * lin * (3 - 2 * lin)) * 0.12;
        }
      }

      if (carU !== null) {
        const pose = sampleRoadPose(carU);
        if (pose.alpha > 0.02) {
          carActive = true;
          carFade = pose.alpha;

          // Car full-size width matches the original artwork's car proportion (~17.1% of artwork width)
          const carPxW = artGridW * cellW * 0.172 * pose.scale;
          const carPxH = carPxW * (carH / carW);
          const bobPx = isAnimated ? Math.sin(t * 9.0) * 0.7 * pose.scale : 0;

          // Anchor near bottom-center (wheels sit squarely on the highway lane)
          carCenterX = (artGridX + pose.x * artGridW) * cellW;
          carCenterY = (artGridY + pose.y * artGridH) * cellH - carPxH * 0.42 + bobPx;
          carHalfW = carPxW * 0.5;
          carHalfH = carPxH * 0.5;
          carCos = Math.cos(-pose.tiltRad);
          carSin = Math.sin(-pose.tiltRad);

          // Expand AABB slightly to include trailing tire smoke (left-rear) & taillight asphalt glow (below)
          const padLeft = carPxW * 0.48;
          const padRight = carPxW * 0.12;
          const padTop = carPxH * 0.22;
          const padBottom = carPxH * 0.58;

          carMinC = Math.max(0, Math.floor((carCenterX - carHalfW - padLeft) / cellW));
          carMaxC = Math.min(cols - 1, Math.ceil((carCenterX + carHalfW + padRight) / cellW));
          carMinR = Math.max(0, Math.floor((carCenterY - carHalfH - padTop) / cellH));
          carMaxR = Math.min(rows - 1, Math.ceil((carCenterY + carHalfH + padBottom) / cellH));
        }
      }
    }

    // Precompute single active ripple descriptor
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
      rAmp[k] = Math.pow(life, 1.15) * rp.strength;
    }

    let lastFillStyle = '';

    for (let r = 0; r < rows; r++) {
      const py = (r + 0.5) * cellH;
      const dyPx = r * atlasCellH;
      const rowOffset = r * cols;

      const vNorm = r / Math.max(1, rows - 1);
      const vFade =
        vNorm < 0.04
          ? vNorm / 0.04
          : vNorm > 0.93
            ? Math.max(0, (1 - vNorm) / 0.07)
            : 1;

      for (let c = 0; c < cols; c++) {
        const idx = rowOffset + c;
        let waveSum = 0;
        let energySum = 0;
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

            // Single sleek water-ripple ring (1 smooth crest, zero multi-ring bullseye echoes)
            const phase = (delta / rWidth[k]) * Math.PI;
            const s = Math.sin(phase);
            const crestPulse = s * s * rAmp[k];

            waveSum += crestPulse;
            energySum += crestPulse;

            if (dist > 1) {
              const invD = 1 / dist;
              const bend = Math.sin(phase * 2) * s * rAmp[k];
              dispX += dx * invD * bend * 3.0;
              dispY += dy * invD * bend * 2.2;
            }
          }
        }

        // Source grid cell after single-ring water refraction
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

        // ------------------------------------------------------------------
        // Dynamic Moving Car + Exhaust Smoke + Taillight Road Reflection
        // (Only evaluated inside the car's tight AABB: ~680 cells/frame!)
        // ------------------------------------------------------------------
        if (carActive && sc >= carMinC && sc <= carMaxC && sr >= carMinR && sr <= carMaxR) {
          carSampleOut.hit = false;

          const spx = (sc + 0.5) * cellW - carCenterX;
          const spy = (sr + 0.5) * cellH - carCenterY;
          // Rotate cell into car's local tilted frame
          const lx = spx * carCos - spy * carSin;
          const ly = spx * carSin + spy * carCos;

          const nx = lx / carHalfW; // -1 (rear) .. +1 (front nose)
          const ny = ly / carHalfH; // -1 (roof) .. +1 (tires)

          const localMix = colColorMix[Math.max(0, Math.min(cols - 1, sc))];

          // 1) Main Car Sprite Body
          if (nx >= -1 && nx <= 1 && ny >= -1 && ny <= 1) {
            const sx = Math.min(carW - 1, Math.max(0, Math.floor((nx + 1) * 0.5 * carW)));
            const sy = Math.min(carH - 1, Math.max(0, Math.floor((ny + 1) * 0.5 * carH)));
            const ci = sy * carW + sx;
            const ca = carAlpha[ci] * carFade;
            if (ca > 0.12) {
              carSampleOut.hit = true;
              carSampleOut.alpha = ca;
              carSampleOut.lum = carLum[ci];
              const m = carMono[ci];
              carSampleOut.r = clampByte(m + (carR[ci] - m) * localMix);
              carSampleOut.g = clampByte(m + (carG[ci] - m) * localMix);
              carSampleOut.b = clampByte(m + (carB[ci] - m) * localMix);
            }
          }

          // 2) Trailing Tire Smoke / Dust Puffs behind rear tires (nx in -1.85..-0.85, ny in 0.45..1.18)
          if (!carSampleOut.hit && nx >= -1.85 && nx <= -0.78 && ny >= 0.35 && ny <= 1.2) {
            const puffNoise = Math.sin(nx * 9.5 + t * 11.0) * Math.cos(ny * 8.0 - t * 4.5);
            const dxP = (nx + 1.22) / 0.56;
            const dyP = (ny - 0.82) / 0.34;
            const falloff = Math.max(0, 1 - (dxP * dxP + dyP * dyP));
            const smoke = falloff * (0.42 + 0.32 * puffNoise) * carFade;
            if (smoke > 0.12) {
              carSampleOut.hit = true;
              carSampleOut.alpha = Math.min(0.78, smoke);
              carSampleOut.lum = Math.min(0.85, smoke * 1.15);
              // B&W smoke on left, subtle lavender-silver dusk smoke on right
              carSampleOut.r = clampByte(215 + (195 - 215) * localMix);
              carSampleOut.g = clampByte(215 + (178 - 215) * localMix);
              carSampleOut.b = clampByte(215 + (235 - 215) * localMix);
            }
          }

          // 3) Taillight Reflection Streak on Asphalt below rear bumper (nx in -1.25..0.15, ny in 0.96..1.85)
          if (!carSampleOut.hit && nx >= -1.25 && nx <= 0.25 && ny >= 0.94 && ny <= 1.92) {
            const dxR = (nx + 0.48) / 0.72;
            const dyR = (ny - 1.32) / 0.54;
            const streak = Math.exp(-(dxR * dxR * 1.4 + dyR * dyR * 2.2));
            const roadShimmer = 0.72 + 0.28 * Math.sin(ny * 18.0 - t * 7.5 + sc * 0.4);
            const glow = streak * roadShimmer * 0.68 * carFade;
            if (glow > 0.1) {
              carSampleOut.hit = true;
              carSampleOut.alpha = glow;
              carSampleOut.lum = glow * 0.95;
              // Soft silver-white glow on left B&W asphalt, vivid crimson taillight reflection on right!
              carSampleOut.r = clampByte(220 + (255 - 220) * localMix);
              carSampleOut.g = clampByte(220 + (62 - 220) * localMix);
              carSampleOut.b = clampByte(220 + (78 - 220) * localMix);
            }
          }

          if (carSampleOut.hit) {
            const ca = carSampleOut.alpha;
            if (ca > 0.7) {
              density = carSampleOut.lum;
              srcR = carSampleOut.r;
              srcG = carSampleOut.g;
              srcB = carSampleOut.b;
            } else {
              density = Math.max(density, carSampleOut.lum);
              srcR = clampByte(srcR * (1 - ca) + carSampleOut.r * ca);
              srcG = clampByte(srcG * (1 - ca) + carSampleOut.g * ca);
              srcB = clampByte(srcB * (1 - ca) + carSampleOut.b * ca);
            }
          }
        }

        const jitter = cellJitter[idx];

        // Subtle ambient dot-matrix background where artwork is pure black & no ripple hits
        if (density < 0.026 && energySum < 0.055) {
          if ((c & 1) === 0 && (r & 1) === 0 && vFade > 0.25) {
            ctx.drawImage(
              monoAtlas,
              1 * atlasCellW,
              0,
              atlasCellW,
              atlasCellH,
              c * atlasCellW,
              dyPx,
              atlasCellW,
              atlasCellH
            );
          }
          continue;
        }

        const shimmer = isAnimated
          ? Math.sin(t * 1.65 + jitter * 18.0 + c * 0.09) * 0.04
          : 0;

        const crest = Math.max(0, waveSum);
        let visualDensity = 0;
        let alphaScore = 0;

        if (density >= 0.026) {
          const shade = Math.max(0, Math.min(1, density + shimmer));
          visualDensity = Math.min(1, 0.18 + shade * 0.84 + crest * 0.42);
          alphaScore = Math.min(1, (0.42 + shade * 0.62 + crest * 0.3) * vFade);
        } else {
          const ringStrength = Math.min(1, energySum * 0.95 + crest * 0.42);
          visualDensity = Math.min(1, ringStrength * 0.9);
          alphaScore = Math.min(0.76, (ringStrength * 0.64 + crest * 0.18) * vFade);
        }

        if (alphaScore < 0.04) continue;

        const charIdx = Math.max(1, Math.min(maxChar, Math.round(visualDensity * maxChar)));
        const mix = colColorMix[c];

        // FAST PATH: Left side (pure B&W ASCII — including the car while on the left!)
        if (mix <= 0.001) {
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

        // COLOR PATH: Center transition + Right side (vivid RGB ASCII — including the car!)
        let cr;
        let cg;
        let cb;

        if (density >= 0.026) {
          cr = srcR;
          cg = srcG;
          cb = srcB;
          if (crest > 0.05) {
            const gleam = Math.min(0.55, crest * 0.45);
            cr = clampByte(cr + (255 - cr) * gleam);
            cg = clampByte(cg + (255 - cg) * gleam);
            cb = clampByte(cb + (255 - cb) * gleam);
          }
        } else {
          const rgb = getDarkRippleColor(vNorm, mix);
          cr = rgb[0];
          cg = rgb[1];
          cb = rgb[2];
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
      drawFrame(elapsed);
    } else if (isVisible && ripples.length > 0 && !reducedMotion.matches) {
      elapsed += dt;
      drawFrame(elapsed);
    }

    rafId = requestAnimationFrame(tick);
  }

  sourceImg.onload = () => {
    imageLoaded = true;
    sampleSourceArtwork();
    drawFrame(elapsed);
  };
  sourceImg.src = './assets/hero-ascii-coast.jpg';

  carImg.onload = () => {
    processCarSprite();
    drawFrame(elapsed);
  };
  carImg.src = './assets/hero-car-sprite.png';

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

  // QA helpers
  window.__spawnHeroRipple = (x, y) => {
    spawnRipple(x ?? width * 0.5, y ?? height * 0.45, 1.0);
  };
  window.__setCarProgress = (u) => {
    lockedCarU = u === null || u === undefined ? null : Math.max(0, Math.min(1, Number(u)));
    drawFrame(elapsed);
  };

  return {
    spawnRipple,
    destroy() {
      destroyed = true;
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      rootEl.removeEventListener('pointerdown', onPointerDown);
    },
  };
}
