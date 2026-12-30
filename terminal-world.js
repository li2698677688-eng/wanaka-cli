/**
 * Wanaka Hero — Split Monochrome / Color ASCII Canvas + Radial Water Ripples
 *
 * Samples ./assets/hero-ascii-coast.jpg onto a crisp monospace ASCII grid:
 *  - Left half  (u <= 0.42): Pure black-and-white monochrome ASCII (wireframe palm, hills, prompt, left road)
 *  - Center     (0.42..0.56): Smooth transition along the curving highway from B&W code world to color world
 *  - Right half (u >= 0.56): Vivid RGB-colored ASCII (synthwave sunset, ocean, cliffs, palms, green car)
 *
 * Clicking anywhere in the hero backdrop spawns concentric water ripples that
 * propagate radially across the ASCII grid, physically refracting glyphs and
 * blooming monochrome silver waves on the left and colorful synthwave waves on the right.
 */

const ASCII_CHARS = [' ', '.', ':', '-', '=', '+', '*', 'x', '#', '%', '@'];
const BRIGHT_LEVELS = [0.05, 0.16, 0.28, 0.42, 0.56, 0.7, 0.82, 0.92, 1.0];

const SPLIT_START = 0.44;
const SPLIT_END = 0.56;

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function clampByte(v) {
  return v < 0 ? 0 : v > 255 ? 255 : v | 0;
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
  let cellW = 7;
  let cellH = 9;
  let cols = 0;
  let rows = 0;

  // Per-cell sampled fields
  let baseLum = new Float32Array(0);
  let baseR = new Uint8Array(0);
  let baseG = new Uint8Array(0);
  let baseB = new Uint8Array(0);
  let colColorMix = new Float32Array(0);
  let cellJitter = new Float32Array(0);

  // Fast pre-rendered white glyph atlas for left B&W side + ambient dots
  let monoAtlas = null;
  let atlasCellW = 0;
  let atlasCellH = 0;
  let fontSpec = '';

  let imageLoaded = false;
  const sourceImg = new Image();
  sourceImg.decoding = 'async';

  // Active concentric water ripples
  const ripples = [];
  let pointerWakeCooldown = 0;
  let rafId = 0;
  let destroyed = false;
  let isVisible = true;
  let elapsed = 0;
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

    // 3x3 supersampling preserves ultra-fine wireframe lines on the left & vivid car/sunset colors on the right
    const sub = 3;
    const hiW = cols * sub;
    const hiH = rows * sub;
    const off = document.createElement('canvas');
    off.width = hiW;
    off.height = hiH;
    const octx = off.getContext('2d', { willReadFrequently: true });
    if (!octx) return;

    // Fit artwork across full hero width while keeping palm tree, road curve, sunset & car framed cleanly
    const imgAspect = sourceImg.naturalWidth / sourceImg.naturalHeight;
    const boxAspect = width / Math.max(1, height);
    let drawW = hiW;
    let drawH = hiH;
    let drawX = 0;
    let drawY = 0;

    if (boxAspect > imgAspect) {
      // Wider viewport than 16:9: match width so left palm & right car stay anchored at both edges
      const targetH = width / imgAspect;
      drawH = hiH * (targetH / height);
      drawY = (hiH - drawH) * 0.42;
    } else {
      // Narrower viewport: cover vertically and center horizontally
      const targetW = height * imgAspect;
      drawW = hiW * (targetW / width);
      drawX = (hiW - drawW) * 0.5;
    }
    // Slight upward framing offset so the full curving bottom highway clears the bottom vignette cleanly
    drawY -= hiH * 0.03;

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

            // Use perceptual luminance blended with max-channel so vivid reds/purples stay bright
            const lum = (0.299 * pr + 0.587 * pg + 0.114 * pb) / 255;
            const peak = Math.max(pr, pg, pb) / 255;
            const v = lum * 0.65 + peak * 0.35;

            if (v > maxLum) maxLum = v;
            sumLum += v;
            sumR += pr;
            sumG += pg;
            sumB += pb;

            // Favor the brightest/most vivid pixel inside the 3x3 block for crisp colored glyphs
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

        // Lift thin wireframe strokes on the left AND vivid car/sunset details on the right
        const colorMix = colColorMix[c];
        const gamma = colorMix < 0.5 ? 0.48 : 0.54;
        const gain = colorMix < 0.5 ? 1.24 : 1.28;
        baseLum[idx] = Math.min(1, Math.pow(pooled, gamma) * gain);

        // Blend vivid peak RGB with block average and normalize bright chroma so colored ASCII pops cleanly
        let cr = bestR * 0.84 + (sumR * invSubSq) * 0.16;
        let cg = bestG * 0.84 + (sumG * invSubSq) * 0.16;
        let cb = bestB * 0.84 + (sumB * invSubSq) * 0.16;

        const maxC = Math.max(cr, cg, cb, 1);
        const lift = Math.min(2.6, 250 / maxC);
        cr = cr * (0.28 + 0.72 * lift);
        cg = cg * (0.28 + 0.72 * lift);
        cb = cb * (0.28 + 0.72 * lift);

        // Crisp synthwave saturation boost (+28%) so red taillights, lime car, coral sun & purple cliffs pop
        const gray = 0.299 * cr + 0.587 * cg + 0.114 * cb;
        const sat = 1.28;
        cr = gray + (cr - gray) * sat;
        cg = gray + (cg - gray) * sat;
        cb = gray + (cb - gray) * sat;

        // Pre-blend into pure grayscale according to colColorMix so left side is strictly monochrome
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

  function spawnRipple(px, py, strength = 1.0, isAmbient = false) {
    if (ripples.length > 14) ripples.shift();
    ripples.push({
      x: px,
      y: py,
      start: elapsed,
      speed: isAmbient ? 245 : 410,
      duration: isAmbient ? 1.45 : 2.95,
      wavelength: isAmbient ? 34 : 44,
      packetW: isAmbient ? 115 : 280,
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

    // Crisp radial water drop wave expanding outward
    spawnRipple(x, y, 1.0, false);
    if (reducedMotion.matches || container.dataset.paused === 'true') {
      drawFrame(elapsed + 0.18);
    }
  }

  function onPointerMove(ev) {
    if (reducedMotion.matches || container.dataset.paused === 'true') return;
    if (ev.pointerType === 'touch') return;
    if (elapsed - pointerWakeCooldown < 0.2) return;
    if (isInteractiveTarget(ev.target)) return;
    const rect = container.getBoundingClientRect();
    const x = ev.clientX - rect.left;
    const y = ev.clientY - rect.top;
    if (x < 0 || x > rect.width || y < 0 || y > rect.height) return;
    pointerWakeCooldown = elapsed;
    spawnRipple(x, y, 0.3, true);
  }

  /**
   * Compute a synthwave-matched ripple tint for dark sky cells on the colored right half:
   * upper sky shifts coral/magenta -> violet, lower horizon shifts warm orange -> lime-green.
   */
  function getDarkRippleColor(u, vNorm, mix) {
    // Palette anchored directly to the uploaded artwork's right side
    let tr;
    let tg;
    let tb;
    if (vNorm < 0.56) {
      // Sunset magenta -> warm coral
      const k = Math.max(0, Math.min(1, vNorm / 0.56));
      tr = 210 + 45 * k;
      tg = 86 + 38 * k;
      tb = 235 - 70 * k;
    } else {
      // Coral horizon -> neon lime road accent
      const k = Math.max(0, Math.min(1, (vNorm - 0.56) / 0.44));
      tr = 255 - 75 * k;
      tg = 124 + 118 * k;
      tb = 165 - 125 * k;
    }
    // Blend from pure white (255,255,255) on the left to colorful tint on the right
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

    // Prepare text drawing state once for colored glyphs on the right half
    ctx.font = fontSpec;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const hasRipples = ripples.length > 0;
    const maxChar = ASCII_CHARS.length - 1;
    const maxLevel = BRIGHT_LEVELS.length - 1;
    const isAnimated = !reducedMotion.matches && container.dataset.paused !== 'true';
    const halfCellW = atlasCellW * 0.5;
    const halfCellH = atlasCellH * 0.52;

    const rCount = ripples.length;
    const rx = new Float32Array(rCount);
    const ry = new Float32Array(rCount);
    const rFront = new Float32Array(rCount);
    const rMinD = new Float32Array(rCount);
    const rPacket = new Float32Array(rCount);
    const rWaveK = new Float32Array(rCount);
    const rAmp = new Float32Array(rCount);
    const rAge = new Float32Array(rCount);

    for (let k = 0; k < rCount; k++) {
      const rp = ripples[k];
      const age = Math.max(0.001, t - rp.start);
      const front = age * rp.speed;
      const life = Math.max(0, 1 - age / rp.duration);
      rx[k] = rp.x;
      ry[k] = rp.y;
      rFront[k] = front;
      rMinD[k] = Math.max(0, front - rp.packetW);
      rPacket[k] = rp.packetW;
      rWaveK[k] = (Math.PI * 2) / rp.wavelength;
      rAmp[k] = Math.pow(life, 1.2) * rp.strength;
      rAge[k] = age;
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
            if (delta < 0 || delta > rPacket[k]) continue;

            // Smooth multi-ring wave packet (3–4 distinct concentric rings)
            const env = Math.sin((delta / rPacket[k]) * Math.PI);
            const osc = Math.sin(delta * rWaveK[k]);
            const w = osc * env * rAmp[k];

            waveSum += w;
            energySum += Math.abs(w);

            if (dist > 1) {
              const invD = 1 / dist;
              dispX += dx * invD * w * 3.6;
              dispY += dy * invD * w * 2.6;
            }

            // Crisp splash highlight right at impact point during initial 0.25s
            if (rAge[k] < 0.25 && dist < 26) {
              const splash = (1 - rAge[k] / 0.25) * (1 - dist / 26) * rAmp[k];
              energySum += splash * 0.95;
              waveSum += splash * 0.75;
            }
          }
        }

        // Sample source cell (with physical water refraction when ripples pass through!)
        let srcIdx = idx;
        if (dispX !== 0 || dispY !== 0) {
          const sc = Math.round(c - dispX);
          const sr = Math.round(r - dispY);
          if (sc >= 0 && sc < cols && sr >= 0 && sr < rows) {
            srcIdx = sr * cols + sc;
          } else {
            srcIdx = -1;
          }
        }

        const density = srcIdx >= 0 ? baseLum[srcIdx] : 0;
        const jitter = cellJitter[idx];

        // Subtle ambient dot-matrix background where artwork is pure black & no ripple hits
        if (density < 0.026 && energySum < 0.055) {
          if ((c & 1) === 0 && (r & 1) === 0 && vFade > 0.25) {
            ctx.drawImage(
              monoAtlas,
              1 * atlasCellW, // '.'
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
          ? Math.sin(t * 1.65 + jitter * 18.0 + c * 0.09) * 0.045
          : 0;

        const crest = Math.max(0, waveSum);
        const trough = Math.max(0, -waveSum);

        let visualDensity = 0;
        let alphaScore = 0;

        if (density >= 0.026) {
          const shade = Math.max(0, Math.min(1, density + shimmer));
          // Keep artwork crisp & prominent at rest; ripple crests boost glyphs & glow
          visualDensity = Math.min(1, 0.18 + shade * 0.84 + crest * 0.42 - trough * 0.18);
          alphaScore = Math.min(1, (0.42 + shade * 0.62 + crest * 0.3 - trough * 0.12) * vFade);
        } else {
          // Expanding concentric water ripple rings over dark sky (luminous without drowning artwork)
          const ringStrength = Math.min(1, energySum * 0.95 + crest * 0.42);
          visualDensity = Math.min(1, ringStrength * 0.9);
          alphaScore = Math.min(0.76, (ringStrength * 0.64 + crest * 0.18) * vFade);
        }

        if (alphaScore < 0.04) continue;

        const charIdx = Math.max(1, Math.min(maxChar, Math.round(visualDensity * maxChar)));
        const mix = colColorMix[c];

        // FAST PATH: Left side (strictly B&W ASCII) uses pre-baked monochrome sprite atlas!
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

        // COLOR PATH: Right half (+ smooth center transition) renders vivid RGB ASCII glyphs!
        let cr;
        let cg;
        let cb;

        if (density >= 0.026 && srcIdx >= 0) {
          cr = baseR[srcIdx];
          cg = baseG[srcIdx];
          cb = baseB[srcIdx];
          // Ripple crests add a crisp specular water gleam toward white
          if (crest > 0.05) {
            const gleam = Math.min(0.55, crest * 0.45);
            cr = clampByte(cr + (255 - cr) * gleam);
            cg = clampByte(cg + (255 - cg) * gleam);
            cb = clampByte(cb + (255 - cb) * gleam);
          }
        } else {
          const u = (c + 0.5) / Math.max(1, cols);
          const rgb = getDarkRippleColor(u, vNorm, mix);
          cr = rgb[0];
          cg = rgb[1];
          cb = rgb[2];
        }

        // Quantize alpha to 2 decimals to reduce string churn while preserving smooth fades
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
  rootEl.addEventListener('pointermove', onPointerMove, { passive: true });

  resize();
  rafId = requestAnimationFrame(tick);

  // Expose helper for debugging/QA
  window.__spawnHeroRipple = (x, y) => {
    spawnRipple(x ?? width * 0.5, y ?? height * 0.45, 1.0, false);
  };

  return {
    spawnRipple,
    destroy() {
      destroyed = true;
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      rootEl.removeEventListener('pointerdown', onPointerDown);
      rootEl.removeEventListener('pointermove', onPointerMove);
    },
  };
}
