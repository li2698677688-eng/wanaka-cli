/**
 * Wanaka CLI — Creation-of-Adam ASCII Dot-Matrix Canvas + Click Water Ripples
 *
 * Samples the Figma Hero artwork (./assets/hero-ascii-hands.png) onto a crisp
 * monochrome ASCII dot-matrix grid spanning the Header + Hero backdrop.
 * Clicking anywhere spawns multi-ring concentric water ripples that propagate
 * radially across the entire dot-matrix, illuminating ASCII glyphs and
 * physically refracting the two reaching hands.
 */

const ASCII_CHARS = [' ', '.', '·', ':', '-', '=', '+', '*', '#', '%', '@'];
const BRIGHT_LEVELS = [0.055, 0.12, 0.2, 0.3, 0.42, 0.56, 0.72, 0.88, 1.0];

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

  let baseField = new Float32Array(0);
  let cellJitter = new Float32Array(0);
  let glyphAtlas = null;
  let atlasCellW = 0;
  let atlasCellH = 0;

  let imageLoaded = false;
  const sourceImg = new Image();
  sourceImg.decoding = 'async';

  // Active water ripples: { x, y, start, speed, duration, wavelength, packetW, strength }
  const ripples = [];
  let pointerWakeCooldown = 0;
  let rafId = 0;
  let destroyed = false;
  let isVisible = true;
  let elapsed = 0;
  let lastNow = performance.now();

  function buildGlyphAtlas() {
    atlasCellW = Math.max(4, Math.round(cellW * dpr));
    atlasCellH = Math.max(6, Math.round(cellH * dpr));

    const atlas = document.createElement('canvas');
    atlas.width = ASCII_CHARS.length * atlasCellW;
    atlas.height = BRIGHT_LEVELS.length * atlasCellH;
    const actx = atlas.getContext('2d');
    if (!actx) return;

    const fontPx = Math.max(7, Math.round(atlasCellH * 0.94));
    actx.font = `600 ${fontPx}px "Geist Mono", ui-monospace, SFMono-Regular, Menlo, monospace`;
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
    glyphAtlas = atlas;
  }

  function sampleSourceHands() {
    baseField = new Float32Array(cols * rows);
    cellJitter = new Float32Array(cols * rows);

    // Deterministic per-cell phase & micro-texture hash
    for (let i = 0; i < cols * rows; i++) {
      const h = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
      cellJitter[i] = h - Math.floor(h);
    }

    if (!imageLoaded || !sourceImg.naturalWidth || !sourceImg.naturalHeight) return;

    const hiW = cols * 2;
    const hiH = rows * 2;
    const off = document.createElement('canvas');
    off.width = hiW;
    off.height = hiH;
    const octx = off.getContext('2d', { willReadFrequently: true });
    if (!octx) return;

    // Aspect-matched cover fit preserving exact Figma 1440x810 composition
    const imgAspect = sourceImg.naturalWidth / sourceImg.naturalHeight;
    const boxAspect = width / Math.max(1, height);
    let drawW = hiW;
    let drawH = hiH;
    let drawX = 0;
    let drawY = 0;

    if (boxAspect > imgAspect) {
      const targetH = width / imgAspect;
      const scaleY = targetH / height;
      drawH = hiH * scaleY;
      drawY = (hiH - drawH) * 0.42;
    } else {
      const targetW = height * imgAspect;
      const scaleX = targetW / width;
      drawW = hiW * scaleX;
      drawX = (hiW - drawW) * 0.5;
    }

    octx.clearRect(0, 0, hiW, hiH);
    octx.drawImage(sourceImg, drawX, drawY, drawW, drawH);

    const data = octx.getImageData(0, 0, hiW, hiH).data;
    const cornerAlpha = data[3];
    const usesAlpha = cornerAlpha < 24;

    // 2x2 blended max+avg pooling preserves fine ASCII scanline strokes from hero-ascii-hands.png
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        let maxV = 0;
        let sumV = 0;
        for (let oy = 0; oy < 2; oy++) {
          const sr = r * 2 + oy;
          for (let ox = 0; ox < 2; ox++) {
            const sc = c * 2 + ox;
            const p = (sr * hiW + sc) * 4;
            const lum = (0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2]) / 255;
            const a = data[p + 3] / 255;
            const v = usesAlpha ? lum * a : lum;
            if (v > maxV) maxV = v;
            sumV += v;
          }
        }
        const pooled = maxV * 0.68 + (sumV * 0.25) * 0.32;
        baseField[r * cols + c] =
          pooled > 0.03 ? Math.min(1, Math.pow(pooled, 0.62) * 1.18) : 0;
      }
    }
  }

  function resize() {
    const rect = container.getBoundingClientRect();
    width = Math.max(320, Math.round(rect.width || window.innerWidth));
    height = Math.max(540, Math.round(rect.height || 810));
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    cellW = width < 640 ? 6 : 7;
    cellH = width < 640 ? 8 : 9;
    cols = Math.ceil(width / cellW);
    rows = Math.ceil(height / cellH);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    buildGlyphAtlas();
    sampleSourceHands();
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
      speed: isAmbient ? 240 : 370,
      duration: isAmbient ? 1.55 : 2.75,
      wavelength: isAmbient ? 34 : 46,
      packetW: isAmbient ? 110 : 250,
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

    // Primary water drop impact + secondary echo ripple
    spawnRipple(x, y, 1.0, false);
    if (reducedMotion.matches || container.dataset.paused === 'true') {
      // Even when reduced motion or paused, render an immediate tactile frame
      drawFrame(elapsed + 0.18);
    }
  }

  function onPointerMove(ev) {
    if (reducedMotion.matches || container.dataset.paused === 'true') return;
    if (ev.pointerType === 'touch') return;
    if (elapsed - pointerWakeCooldown < 0.18) return;
    if (isInteractiveTarget(ev.target)) return;
    const rect = container.getBoundingClientRect();
    const x = ev.clientX - rect.left;
    const y = ev.clientY - rect.top;
    if (x < 0 || x > rect.width || y < 0 || y > rect.height) return;
    pointerWakeCooldown = elapsed;
    spawnRipple(x, y, 0.34, true);
  }

  function sampleFieldBilinear(fc, fr) {
    const c = Math.round(fc);
    const r = Math.round(fr);
    if (c < 0 || c >= cols || r < 0 || r >= rows) return 0;
    return baseField[r * cols + c];
  }

  function drawFrame(t) {
    if (!glyphAtlas || !cols || !rows) return;

    // Prune expired ripples
    for (let i = ripples.length - 1; i >= 0; i--) {
      if (t - ripples[i].start > ripples[i].duration) {
        ripples.splice(i, 1);
      }
    }

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const hasRipples = ripples.length > 0;
    const maxChar = ASCII_CHARS.length - 1;
    const maxLevel = BRIGHT_LEVELS.length - 1;
    const isAnimated = !reducedMotion.matches && container.dataset.paused !== 'true';

    // Precompute active ripple descriptors to avoid object lookups inside inner loop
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
      rAmp[k] = Math.pow(life, 1.25) * rp.strength;
      rAge[k] = age;
    }

    for (let r = 0; r < rows; r++) {
      const py = (r + 0.5) * cellH;
      const dyPx = r * atlasCellH;
      const rowOffset = r * cols;

      // Vertical edge vignette so top/bottom blend naturally into pure #000000
      const vNorm = r / Math.max(1, rows - 1);
      const vFade =
        vNorm < 0.08
          ? vNorm / 0.08
          : vNorm > 0.86
            ? Math.max(0, (1 - vNorm) / 0.14)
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

            // Smooth bell envelope across the trailing 3-ring wave packet
            const env = Math.sin((delta / rPacket[k]) * Math.PI);
            const osc = Math.sin(delta * rWaveK[k]);
            const w = osc * env * rAmp[k];

            waveSum += w;
            energySum += Math.abs(w);

            if (dist > 1) {
              const invD = 1 / dist;
              dispX += dx * invD * w * 3.4;
              dispY += dy * invD * w * 2.5;
            }

            // Crisp splash highlight right at impact center during first 0.25s
            if (rAge[k] < 0.25 && dist < 24) {
              const splash = (1 - rAge[k] / 0.25) * (1 - dist / 24) * rAmp[k];
              energySum += splash * 0.9;
              waveSum += splash * 0.7;
            }
          }
        }

        // Sample underlying ASCII hand silhouette (with physical radial water refraction!)
        let density =
          dispX !== 0 || dispY !== 0
            ? sampleFieldBilinear(c - dispX, r - dispY)
            : baseField[idx];

        const jitter = cellJitter[idx];

        // Subtle ambient dot-matrix grid when no hand & no ripple hits this cell
        if (density < 0.03 && energySum < 0.055) {
          if ((c & 1) === 0 && (r & 1) === 0 && vFade > 0.25) {
            ctx.drawImage(
              glyphAtlas,
              2 * atlasCellW, // '·'
              0, // lowest brightness level (0.055)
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

        // Gentle organic character shimmer on the ASCII hands so it feels alive
        const shimmer = isAnimated
          ? Math.sin(t * 1.45 + jitter * 18.0 + c * 0.07) * 0.055
          : 0;

        // Combine hand luminance + concentric water ripple energy
        const crest = Math.max(0, waveSum);
        const trough = Math.max(0, -waveSum);

        let visualDensity = 0;
        let alphaScore = 0;

        if (density >= 0.03) {
          // Hand region: crisp Figma monochrome silver-white density at rest, bright crest flash on ripple
          const handShade = Math.max(0, Math.min(1, density + shimmer));
          visualDensity = Math.min(1, handShade * 0.94 + crest * 0.58 - trough * 0.18);
          alphaScore = Math.min(1, (0.18 + handShade * 0.48 + crest * 0.5 - trough * 0.12) * vFade);
        } else {
          // Dark dot-matrix region: concentric monochrome water ripple rings bloom cleanly outward
          const ringStrength = Math.min(1, energySum * 1.05 + crest * 0.45);
          visualDensity = Math.min(1, ringStrength * 0.92);
          alphaScore = Math.min(0.86, (ringStrength * 0.72 + crest * 0.22) * vFade);
        }

        if (alphaScore < 0.04) continue;

        const charIdx = Math.max(1, Math.min(maxChar, Math.round(visualDensity * maxChar)));
        const levelIdx = Math.max(0, Math.min(maxLevel, Math.round(alphaScore * maxLevel)));

        ctx.drawImage(
          glyphAtlas,
          charIdx * atlasCellW,
          levelIdx * atlasCellH,
          atlasCellW,
          atlasCellH,
          c * atlasCellW,
          dyPx,
          atlasCellW,
          atlasCellH
        );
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
    sampleSourceHands();
    drawFrame(elapsed);
  };
  sourceImg.src = './assets/hero-ascii-hands.png';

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
