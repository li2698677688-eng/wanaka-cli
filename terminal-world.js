/**
 * Wanaka CLI — Interactive ASCII Dot-Matrix Forest, Pixel Wana Cats & Click Water Ripple Engine
 * Features:
 *  - Full-canvas crisp ASCII dot-matrix terrain & organic central pond
 *  - Interactive click/tap water ripples spreading radially outward across the entire ASCII matrix
 *    (glyphs morph & illuminate in Wanaka Electric Lime #C0F000 -> Mint -> Deep Emerald waves)
 *  - Gentle pointer-glide ripples over the pond & pixel tree rustle physics
 *  - 5 patrolling Pixel Wana Black Cats (coral ears, glowing #C0F000 eyes, role sweaters, white-tipped tails)
 */

const CONFIG = {
  fps: 30,
  maxPixelRatio: 1.5,
  mobileBreakpoint: 640,
  tileSize: 14,
  walkSpeed: 16,
  exploreSpeed: 20,
  walkFrameRate: 5,
  interaction: {
    noticeRadius: 420,
    personalSpace: 62,
    threatRadius: 210,
    threatSpeed: 42,
    standOff: 76,
    approachSpeed: 36,
    fleeSpeed: 76,
    approachDuration: 0.65,
    watchDuration: 0.7,
    pointerFreshness: 0.22,
  },
  background: '#040705',
  soil: ['#0f1a12', '#142318', '#1d3122', '#26412b'],
  pine: ['#142a1b', '#1e3d26', '#2a5233', '#38673e'],
  water: ['#0b1f19', '#123026', '#1e4a38'],
  stone: ['#293630', '#435248', '#607264'],
  amber: ['#6b3e21', '#be7136', '#efa94e', '#ffe2a0'],
  lime: '#c0f000',
  mint: '#6fe67b',
  teal: '#3e8a6c',
  glyphs: ['.', ':', ',', "'", '+', '/', ';', '·'],
  ripple: {
    // Full-canvas click water ripple waves
    clickSpeed: 235,
    clickDuration: 2.35,
    clickRings: 3,
    clickDelay: 0.16,
    clickBand: 24,
    // Subtle ambient pond & pointer ripples
    pondSpeed: 48,
    pondDuration: 3.4,
    pondRings: 2,
    pondDelay: 0.36,
    pointerInterval: 0.22,
    pointerDistance: 24,
    maxCount: 18,
  },
};

function hash2d(x, y, seed = 0) {
  const n = 43758.5453 * Math.sin(127.1 * x + 311.7 * y + 74.7 * seed);
  return n - Math.floor(n);
}

/* ---- Organic Central Pond Geometry ---- */
function pondRadiusScale(angle) {
  return 1 + 0.045 * Math.sin(3 * angle + 0.4) + 0.025 * Math.cos(5 * angle - 0.7);
}

function pondPoint(pond, angle, offset = 0) {
  const scale = pondRadiusScale(angle);
  return {
    x: pond.x + (pond.radiusX * scale + offset) * Math.cos(angle),
    y: pond.y + (pond.radiusY * scale + offset) * Math.sin(angle),
  };
}

function pondSignedDistance(pt, pond) {
  const nx = (pt.x - pond.x) / pond.radiusX;
  const ny = (pt.y - pond.y) / pond.radiusY;
  const angle = Math.atan2(ny, nx);
  const edge = pondPoint(pond, angle);
  const sign = Math.hypot(nx, ny) >= pondRadiusScale(angle) ? 1 : -1;
  return {
    angle,
    distance: Math.hypot(pt.x - edge.x, pt.y - edge.y) * sign,
  };
}

function keepOutsidePond(pt, pond) {
  const res = pondSignedDistance(pt, pond);
  return res.distance < 3 ? pondPoint(pond, res.angle, 4) : pt;
}

/* ---- Responsive Layout ---- */
function buildLayout(width, height) {
  const isMobile = width <= CONFIG.mobileBreakpoint;
  const sideWidth = Math.min(isMobile ? 148 : 350, width * (isMobile ? 0.33 : 0.25));
  const camps = [
    { x: 0.53 * sideWidth, y: 0.64 * height },
    { x: width - 0.48 * sideWidth, y: 0.43 * height },
  ];
  const pond = {
    x: 0.5 * width,
    y: 0.52 * height,
    radiusX: Math.min(420, width * (isMobile ? 0.35 : 0.3)),
    radiusY: Math.min(245, 0.28 * height),
  };
  const routes = [
    [
      { x: camps[0].x + (isMobile ? -8 : 32), y: camps[0].y + 46 },
      pondPoint(pond, 2.58, 4),
    ],
    [
      { x: camps[1].x + (isMobile ? 8 : -32), y: camps[1].y + 56 },
      pondPoint(pond, -0.22, 4),
    ],
    [
      pondPoint(pond, -2.02, isMobile ? 48 : 74),
      pondPoint(pond, -2.02, 4),
    ],
  ];
  return {
    width,
    height,
    sideWidth,
    camps,
    pond,
    routes,
    pixel: isMobile ? 2 : 3,
    entityPixel: isMobile ? 3 : 4,
  };
}

/* ---- Pixel Sprites (Trees, Tents, Stones & Wana Black Cats!) ---- */
const PINE_SPRITE = [
  '.....a.....',
  '....aba....',
  '....aba....',
  '...abbba...',
  '..abbbbba..',
  '....aba....',
  '...abbba...',
  '..abbbbba..',
  '.abbbbbcba.',
  '...abbba...',
  '..abbbbba..',
  '.abbbbbcba.',
  'abbbbcbbbba',
  '....dd.....',
  '....dd.....',
];

const TENT_SPRITE = [
  '.......a........',
  '......aba.......',
  '.....abbbc......',
  '....abbbbcc.....',
  '...abbbbbc.c....',
  '..abbbbbbc..c...',
  '.abbbbbbbc...c..',
  'abbbbbbbbc....c.',
  'aaaaaaaaacccccc.',
];

const STONE_SPRITE = [
  '...aaa..',
  '..abbba.',
  '.abbbcba',
  'abbbbcba',
  'aaaaaaaa',
];

const ASCII_TREE = [
  '   +   ',
  '  /|\\  ',
  ' /#|#\\ ',
  '  /|\\  ',
  ' /#|#\\ ',
  '/# | #\\',
  '   |   ',
];

// Pixel Wana Black Cat sprites (k=fur, r=rim highlight, p=coral ears/nose, e=glowing eye, s=sweater, w=white paws/tail tip)
const WANA_CAT_IDLE = [
  '.k.....k..',
  'kpk...kpk.',
  'krrkkkrkk.',
  'kkekkkekk.',
  'kkkpkkkk..',
  '.ksssssk.w',
  'w.sssss.k.',
  '..s.k.s.k.',
  '..w...w...',
];
const WANA_CAT_WALK_1 = [
  '.k.....k..',
  'kpk...kpk.',
  'krrkkkrkk.',
  'kkekkkekk.',
  'kkkpkkkk..',
  '.ksssssk.w',
  'w.sssss.k.',
  '.s..k..sk.',
  '.w.....w..',
];
const WANA_CAT_WALK_2 = [
  '.k.....k..',
  'kpk...kpk.',
  'krrkkkrkk.',
  'kkekkkekk.',
  'kkkpkkkk..',
  '.ksssssk..',
  '..ssssskw.',
  '..sk.ks...',
  '...w.w....',
];
const WANA_CAT_FRAMES = [WANA_CAT_IDLE, WANA_CAT_WALK_1, WANA_CAT_IDLE, WANA_CAT_WALK_2];

function paintSprite(ctx, matrix, x, y, pixelSize, colorMap, mirrored = false) {
  matrix.forEach((row, ry) => {
    for (let cx = 0; cx < row.length; cx += 1) {
      const fill = colorMap[row[cx]];
      if (!fill) continue;
      ctx.fillStyle = fill;
      const drawCol = mirrored ? row.length - cx - 1 : cx;
      ctx.fillRect(Math.round(x + drawCol * pixelSize), Math.round(y + ry * pixelSize), pixelSize, pixelSize);
    }
  });
}

function paintTree(ctx, x, y, size, variant) {
  if (variant === 3) {
    ctx.font = `${3 * size}px "Geist Mono", Menlo, Consolas, monospace`;
    ctx.fillStyle = CONFIG.pine[2];
    ASCII_TREE.forEach((line, idx) => {
      ctx.fillText(line, Math.round(x), Math.round(y - (6 - idx) * size * 2.5));
    });
    return;
  }
  paintSprite(ctx, PINE_SPRITE, x - 5 * size, y - 14 * size, size, {
    a: CONFIG.pine[variant % CONFIG.pine.length],
    b: CONFIG.pine[(variant + 1) % CONFIG.pine.length],
    c: CONFIG.pine[(variant + 2) % CONFIG.pine.length],
    d: CONFIG.soil[3],
  });
}

function paintTent(ctx, x, y, size) {
  paintSprite(ctx, TENT_SPRITE, x, y, size, {
    a: CONFIG.amber[0],
    b: CONFIG.amber[1],
    c: CONFIG.amber[2],
  });
}

function paintStone(ctx, x, y, size) {
  paintSprite(ctx, STONE_SPRITE, x, y, size, {
    a: CONFIG.stone[0],
    b: CONFIG.stone[1],
    c: CONFIG.stone[2],
  });
}

function paintWanaCat(ctx, x, y, pixelSize, sweaterColor, eyeColor, frameIdx, mirrored) {
  const bob = frameIdx % 2 === 1 ? Math.floor(pixelSize / 2) : 0;
  paintSprite(
    ctx,
    WANA_CAT_FRAMES[frameIdx % WANA_CAT_FRAMES.length],
    x - 5 * pixelSize,
    y - 8 * pixelSize - bob,
    pixelSize,
    {
      k: '#1c1d24',
      r: '#393c4a',
      p: '#e88b76',
      e: eyeColor,
      s: sweaterColor,
      w: '#ece3d0',
    },
    mirrored
  );
}

/* ---- Interactive Full-Canvas ASCII Ripple System ---- */
function createRippleState() {
  return {
    ripples: [],
    touching: new Set(),
    lastPointerAt: -10,
    lastPointer: null,
  };
}

function spawnClickRipple(state, x, y, now) {
  const cfg = CONFIG.ripple;
  state.ripples.push({
    kind: 'click',
    x,
    y,
    startedAt: now,
    duration: cfg.clickDuration,
    speed: cfg.clickSpeed,
    rings: cfg.clickRings,
    delay: cfg.clickDelay,
    band: cfg.clickBand,
    strength: 1,
    anywhere: true,
  });
  state.ripples = state.ripples.slice(-cfg.maxCount);
}

function addPointerRipple(state, pointer, layout, now) {
  const cfg = CONFIG.ripple;
  if (!pointer.active) return;
  if (now - state.lastPointerAt < cfg.pointerInterval) return;
  if (
    state.lastPointer &&
    Math.hypot(pointer.x - state.lastPointer.x, pointer.y - state.lastPointer.y) < cfg.pointerDistance
  ) {
    return;
  }
  const inPond = pondSignedDistance(pointer, layout.pond).distance < 10;
  state.ripples.push({
    kind: 'pointer',
    x: pointer.x,
    y: pointer.y,
    startedAt: now,
    duration: inPond ? 1.55 : 1.05,
    speed: inPond ? 74 : 95,
    rings: inPond ? 2 : 1,
    delay: 0.22,
    band: 16,
    strength: inPond ? 0.62 : 0.34,
    anywhere: true,
  });
  state.ripples = state.ripples.slice(-cfg.maxCount);
  state.lastPointerAt = now;
  state.lastPointer = { x: pointer.x, y: pointer.y };
}

function updateRipples(state, actors, layout, now) {
  const cfg = CONFIG.ripple;
  state.ripples = state.ripples.filter((r) => now - r.startedAt < r.duration + (r.rings - 1) * r.delay);
  actors.forEach((actor) => {
    const d = pondSignedDistance(actor, layout.pond);
    if (d.distance > 16) state.touching.delete(actor.id);
    if (d.distance <= 8 && !state.touching.has(actor.id)) {
      state.touching.add(actor.id);
      const pt = pondPoint(layout.pond, d.angle, -6);
      state.ripples.push({
        kind: 'pond',
        x: pt.x,
        y: pt.y,
        startedAt: now,
        duration: cfg.pondDuration,
        speed: cfg.pondSpeed,
        rings: cfg.pondRings,
        delay: cfg.pondDelay,
        band: 14,
        strength: 0.72,
        anywhere: false,
      });
    }
  });
  state.ripples = state.ripples.slice(-cfg.maxCount);
}

function paintPondBase(ctx, layout) {
  const { pond, pixel } = layout;
  const tile = CONFIG.tileSize;
  ctx.font = `${pixel === 2 ? 9 : 11}px "Geist Mono", Menlo, Consolas, monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (let y = Math.floor((pond.y - 1.1 * pond.radiusY) / tile) * tile; y < pond.y + 1.1 * pond.radiusY; y += tile) {
    for (let x = Math.floor((pond.x - 1.1 * pond.radiusX) / tile) * tile; x < pond.x + 1.1 * pond.radiusX; x += tile) {
      const dist = pondSignedDistance({ x, y }, pond).distance;
      const h = hash2d(x, y, 12);
      if (dist > 12) continue;
      if (dist > -6) {
        ctx.globalAlpha = 0.48;
        ctx.fillStyle = CONFIG.water[2];
        ctx.fillText(h > 0.6 ? ':' : '·', x, y);
        continue;
      }
      ctx.globalAlpha = 0.52;
      ctx.fillStyle = CONFIG.water[0];
      ctx.fillRect(x - tile / 2, y - tile / 2, tile, tile);
      ctx.globalAlpha = 0.42 + 0.22 * h;
      ctx.fillStyle = CONFIG.water[h > 0.8 ? 2 : 1];
      ctx.fillText(h > 0.7 ? '~' : h > 0.35 ? '─' : '·', x, y);
    }
  }
  ctx.globalAlpha = 1;
}

/**
 * Renders expanding concentric ASCII dot-matrix water ripples across the Hero grid.
 * Click ripples radiate smoothly across the entire ASCII field in Wanaka Lime -> Mint -> Teal.
 */
function paintRipples(ctx, layout, now, state) {
  if (!state.ripples.length) return;
  const step = CONFIG.tileSize;
  ctx.font = `600 ${layout.pixel === 2 ? 10 : 12}px "Geist Mono", Menlo, Consolas, monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  state.ripples.forEach((rip) => {
    // Brief bright center impact burst for click ripples
    if (rip.kind === 'click') {
      const impactAge = now - rip.startedAt;
      if (impactAge >= 0 && impactAge < 0.26) {
        const t = 1 - impactAge / 0.26;
        const cx = Math.round(rip.x / step) * step;
        const cy = Math.round(rip.y / step) * step;
        ctx.fillStyle = CONFIG.lime;
        ctx.globalAlpha = 0.92 * t;
        ctx.fillText(impactAge < 0.1 ? '@' : '*', cx, cy);
        ctx.globalAlpha = 0.65 * t;
        ctx.fillText('+', cx - step, cy);
        ctx.fillText('+', cx + step, cy);
        ctx.fillText('+', cx, cy - step);
        ctx.fillText('+', cx, cy + step);
      }
    }

    for (let ring = 0; ring < rip.rings; ring += 1) {
      const age = now - rip.startedAt - ring * rip.delay;
      if (age < 0 || age >= rip.duration) continue;

      const progress = age / rip.duration;
      // Ease-out expansion feels like genuine surface tension wave propagation
      const radius = 8 + rip.speed * rip.duration * (1 - Math.pow(1 - progress, 1.65)) * 0.72;
      const ringFade = Math.min(1, age / 0.08) * Math.pow(1 - progress, 1.35) * rip.strength * (1 - ring * 0.16);
      if (ringFade <= 0.02) continue;

      const aspectY = rip.kind === 'pond' ? 0.72 : 0.84;
      const band = rip.band;
      const minX = Math.max(0, Math.floor((rip.x - radius - band) / step) * step);
      const maxX = Math.min(layout.width, Math.ceil((rip.x + radius + band) / step) * step);
      const minY = Math.max(step, Math.floor((rip.y - radius * aspectY - band) / step) * step);
      const maxY = Math.min(layout.height, Math.ceil((rip.y + radius * aspectY + band) / step) * step);

      for (let y = minY; y <= maxY; y += step) {
        for (let x = minX; x <= maxX; x += step) {
          const dx = x - rip.x;
          const dy = (y - rip.y) / aspectY;
          const dist = Math.hypot(dx, dy);
          const delta = Math.abs(dist - radius);
          if (delta > band) continue;
          if (!rip.anywhere && pondSignedDistance({ x, y }, layout.pond).distance > 0) continue;

          const crest = 1 - delta / band; // 1.0 right on wave peak, 0.0 at edge
          const alpha = ringFade * crest * (rip.kind === 'click' ? 0.95 : 0.75);
          if (alpha < 0.05) continue;

          // Choose ASCII wave glyph & luminous Wanaka hue by wave crest intensity + radial angle
          let ch;
          if (rip.kind === 'click') {
            if (crest > 0.72 && ring === 0) {
              ctx.fillStyle = CONFIG.lime;
              ch = Math.abs(dy) > Math.abs(dx) * 1.4 ? '~' : Math.abs(dx) > Math.abs(dy) * 1.4 ? '|' : dx * dy > 0 ? '\\' : '/';
              if (progress < 0.28) ch = crest > 0.86 ? 'O' : '*';
            } else if (crest > 0.42) {
              ctx.fillStyle = ring === 0 ? CONFIG.lime : CONFIG.mint;
              ch = Math.abs(dy) > Math.abs(dx) ? '~' : dx * dy > 0 ? '\\' : '/';
            } else {
              ctx.fillStyle = CONFIG.teal;
              ch = crest > 0.2 ? ':' : '·';
            }
          } else {
            ctx.fillStyle = rip.kind === 'pointer' ? CONFIG.mint : CONFIG.teal;
            ch = crest > 0.55 ? (Math.abs(dy) > Math.abs(dx) ? '~' : dx * dy > 0 ? '\\' : '/') : '·';
          }

          ctx.globalAlpha = alpha;
          // Subtle glowing tile wash under the primary lime click crest
          if (rip.kind === 'click' && ring === 0 && crest > 0.68) {
            ctx.fillRect(x - step * 0.42, y - step * 0.42, step * 0.84, step * 0.84);
            ctx.fillStyle = '#040705';
            ctx.fillText(ch, x, y);
          } else {
            ctx.fillText(ch, x, y);
          }
        }
      }
    }
  });

  ctx.globalAlpha = 1;
}

/* ---- Path & Wana Cat Patrol Helpers ---- */
function pointToSegmentDist(pt, a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const t = Math.max(0, Math.min(1, ((pt.x - a.x) * dx + (pt.y - a.y) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(pt.x - a.x - t * dx, pt.y - a.y - t * dy);
}

function isNearRoute(pt, layout, threshold) {
  return layout.routes.some((route) =>
    route.some((node, idx) => pointToSegmentDist(pt, node, route[(idx + 1) % route.length]) < threshold)
  );
}

function sampleRoute(route, time, speed) {
  const lengths = route.map((p, idx) =>
    Math.hypot(route[(idx + 1) % route.length].x - p.x, route[(idx + 1) % route.length].y - p.y)
  );
  const total = lengths.reduce((a, b) => a + b, 0);
  let dist = (time * speed) % total;
  let seg = 0;
  while (dist > lengths[seg] && seg < route.length - 1) {
    dist -= lengths[seg++];
  }
  const from = route[seg];
  const to = route[(seg + 1) % route.length];
  const progress = Math.min(1, dist / lengths[seg] / 0.8);
  return {
    x: from.x + (to.x - from.x) * progress,
    y: from.y + (to.y - from.y) * progress,
    mirrored: to.x < from.x,
    walking: progress < 1,
  };
}

const BEHAVIOR = { PATROL: 'patrol', APPROACH: 'approach', WATCH: 'watch', FLEE: 'flee' };

function moveActorToward(actor, target, speed, dt, layout, standOff = 0) {
  const dx = target.x - actor.x;
  const dy = target.y - actor.y;
  const dist = Math.hypot(dx, dy);
  const step = Math.min(Math.max(0, dist - standOff), speed * dt);
  actor.moving = step > 0.05;
  if (!actor.moving) return;
  const next = keepOutsidePond({ x: actor.x + (dx / dist) * step, y: actor.y + (dy / dist) * step }, layout.pond);
  actor.moving = Math.hypot(next.x - actor.x, next.y - actor.y) > 0.05;
  actor.x = next.x;
  actor.y = next.y;
  if (Math.abs(dx) > 0.1) actor.mirrored = dx < 0;
}

export function mountTerminalWorld(container) {
  let forestLayer = null;
  const cleanups = [];
  let disposed = false;
  let rafId = 0;

  const canvas = document.createElement('canvas');
  const staticCanvas = document.createElement('canvas');

  const teardown = () => {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(rafId);
    cleanups.reverse().forEach((fn) => fn());
    forestLayer?.dispose();
    canvas.remove();
    canvas.width = staticCanvas.width = 0;
    canvas.height = staticCanvas.height = 0;
    container.dataset.renderer = 'fallback';
  };

  try {
    const ctx = canvas.getContext('2d', { alpha: false });
    const staticCtx = staticCanvas.getContext('2d', { alpha: false });
    if (!ctx || !staticCtx) {
      teardown();
      return teardown;
    }

    container.append(canvas);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const pointer = { x: 0, y: 0, active: false, velocityX: 0, velocityY: 0, movedAt: 0 };
    const section = container.closest('section') ?? container;

    let layout = null;
    let lastPointerStamp = 0;
    let isVisible = true;
    let lastFrameAt = 0;
    let lastDrawAt = 0;
    let simTime = 0;
    let lastSimTime = 0;
    let actors = [];
    let rippleState = createRippleState();

    const shouldAnimate = () =>
      isVisible && !document.hidden && !reducedMotion.matches && container.dataset.paused !== 'true' && !disposed;

    const buildForest = (curLayout) => {
      const { width, height, pixel, camps, pond } = curLayout;
      const spriteCache = new Map();
      const trees = [];
      const spacing = pixel === 2 ? 36 : 54;

      for (let y = 56; y < height - 26; y += spacing) {
        for (let x = 8; x < width; x += spacing) {
          const h = hash2d(x, y, 4);
          const pos = { x: x + 22 * hash2d(y, x), y: y + 20 * h };
          const nearCamp = camps.some((c) => Math.hypot((pos.x - c.x) * 0.85, pos.y - c.y + 10) < (pixel === 2 ? 62 : 96));
          const nearPond = pondSignedDistance(pos, pond).distance < 16 * pixel;
          const clearing = 0.18 * hash2d(Math.floor(x / 160), Math.floor(y / 140), 8);
          const crown = { x: pos.x, y: pos.y - 7 * pixel };
          if (h < 0.5 + clearing || nearCamp || nearPond || isNearRoute(pos, curLayout, 36) || isNearRoute(crown, curLayout, 30)) {
            continue;
          }
          trees.push({
            ...pos,
            size: h > 0.85 ? pixel + 1 : pixel,
            variant: Math.floor(4 * h),
            opacity: 0.34 + 0.28 * h,
            shakeAt: -10,
            force: 0,
          });
        }
      }

      for (const tree of trees) {
        const key = `${tree.size}:${tree.variant}`;
        if (spriteCache.has(key)) continue;
        const off = document.createElement('canvas');
        off.width = 14 * tree.size;
        off.height = 20 * tree.size;
        const octx = off.getContext('2d');
        if (!octx) continue;
        octx.textAlign = 'center';
        octx.textBaseline = 'middle';
        const anchorX = 7 * tree.size;
        const anchorY = 18 * tree.size;
        paintTree(octx, anchorX, anchorY, tree.size, tree.variant);
        spriteCache.set(key, { canvas: off, anchorX, anchorY });
      }

      const drawAllTrees = (targetCtx, now) => {
        trees.forEach((tree) => {
          const entry = spriteCache.get(`${tree.size}:${tree.variant}`);
          if (!entry) return;
          const elapsed = now - tree.shakeAt;
          const tilt = elapsed < 1 ? Math.sin(24 * elapsed) * Math.exp(-4.5 * elapsed) * tree.force * 0.08 : 0;
          targetCtx.globalAlpha = tree.opacity;
          if (Math.abs(tilt) > 0.001) {
            targetCtx.save();
            targetCtx.translate(Math.round(tree.x), Math.round(tree.y));
            targetCtx.rotate(tilt);
            targetCtx.drawImage(entry.canvas, -entry.anchorX, -entry.anchorY);
            targetCtx.restore();
          } else {
            targetCtx.drawImage(entry.canvas, Math.round(tree.x - entry.anchorX), Math.round(tree.y - entry.anchorY));
          }
        });
        targetCtx.globalAlpha = 1;
      };

      const baked = document.createElement('canvas');
      const dpr = Math.min(window.devicePixelRatio || 1, CONFIG.maxPixelRatio);
      baked.width = Math.ceil(width * dpr);
      baked.height = Math.ceil(height * dpr);
      const bctx = baked.getContext('2d');
      if (bctx) {
        bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        bctx.imageSmoothingEnabled = false;
        drawAllTrees(bctx, 0);
      }

      return {
        react(ptr, now) {
          const force = Math.min(1, Math.max(0.35, Math.hypot(ptr.velocityX, ptr.velocityY) / 600));
          trees.forEach((tree) => {
            if (Math.hypot(ptr.x - tree.x, ptr.y - tree.y + 7 * tree.size) <= 10 * tree.size + 22) {
              if (now - tree.shakeAt > 0.18) tree.shakeAt = now;
              tree.force = force;
            }
          });
        },
        pulseWave(originX, originY, now) {
          trees.forEach((tree) => {
            const dist = Math.hypot(tree.x - originX, tree.y - originY);
            if (dist < 320) {
              tree.shakeAt = now + dist / 420;
              tree.force = Math.max(0.4, 1 - dist / 340);
            }
          });
        },
        paint(targetCtx, now) {
          targetCtx.globalAlpha = 1;
          if (bctx && !trees.some((t) => now >= t.shakeAt && now - t.shakeAt < 1)) {
            targetCtx.drawImage(baked, 0, 0, width, height);
          } else {
            drawAllTrees(targetCtx, now);
          }
        },
        dispose() {
          baked.width = baked.height = 0;
          spriteCache.forEach((v) => {
            v.canvas.width = 0;
            v.canvas.height = 0;
          });
          spriteCache.clear();
          trees.length = 0;
        },
      };
    };

    const spawnActors = (curLayout, now = 0) => {
      const catStyles = [
        { sweater: '#7a4d2c', eye: '#f4c542' }, // Cozy brown sweater Wana cat
        { sweater: '#8a2b34', eye: '#c0f000' }, // Red flannel dev cat
        { sweater: '#6e5c3e', eye: '#c0f000' }, // Tweed publish cat
        { sweater: '#55697e', eye: '#f4c542' }, // Artist smock cat
        { sweater: '#3b6a4c', eye: '#c0f000' }, // Scout forest cat
      ];
      const list = [];
      const pushActor = (home, routeIdx, offset, speed) => {
        const idx = list.length;
        const init = routeIdx === null ? home : sampleRoute(curLayout.routes[routeIdx], now + offset, speed);
        const st = catStyles[idx % catStyles.length];
        list.push({
          ...init,
          id: idx,
          home,
          route: routeIdx,
          offset,
          speed,
          sweater: st.sweater,
          eye: st.eye,
          moving: routeIdx !== null,
          mirrored: false,
          behavior: BEHAVIOR.PATROL,
          until: 0,
        });
      };

      curLayout.camps.forEach((camp, idx) => {
        pushActor(
          {
            x: camp.x + 4 * curLayout.pixel + 10 * curLayout.entityPixel * (idx === 0 ? -1 : 1),
            y: camp.y + 8 * curLayout.pixel + 2 * curLayout.entityPixel,
          },
          null,
          0,
          CONFIG.walkSpeed
        );
        pushActor(curLayout.routes[idx][0], idx, 11 * idx, CONFIG.walkSpeed);
      });
      pushActor(curLayout.routes[2][0], 2, 24, CONFIG.exploreSpeed);
      return list;
    };

    const paintStaticTerrain = (targetCtx, curLayout) => {
      const { width, height, pixel, camps } = curLayout;
      targetCtx.fillStyle = CONFIG.background;
      targetCtx.fillRect(0, 0, width, height);
      targetCtx.font = '11px "Geist Mono", Menlo, Consolas, monospace';
      targetCtx.textBaseline = 'middle';
      targetCtx.textAlign = 'center';

      for (let y = 14; y < height; y += CONFIG.tileSize) {
        for (let x = 0; x < width; x += CONFIG.tileSize) {
          const h = hash2d(x, y);
          if (h < 0.24) continue;
          const onPath = isNearRoute({ x, y }, curLayout, 14);
          targetCtx.globalAlpha = onPath ? 0.85 : 0.62;
          targetCtx.fillStyle = onPath ? CONFIG.soil[3] : CONFIG.soil[Math.floor(h * CONFIG.soil.length)];
          targetCtx.fillText(
            onPath ? (h > 0.75 ? '+' : '·') : CONFIG.glyphs[Math.floor(h * CONFIG.glyphs.length)],
            x,
            y
          );
        }
      }
      targetCtx.globalAlpha = 1;
      paintPondBase(targetCtx, curLayout);

      targetCtx.globalAlpha = 0.88;
      camps.forEach((camp, idx) => {
        paintTent(targetCtx, camp.x - 15 * pixel, camp.y - 18 * pixel, pixel);
        paintStone(targetCtx, camp.x + 16 * pixel, camp.y + 6 * pixel, pixel);
        paintStone(targetCtx, camp.x - 18 * pixel, camp.y + 13 * pixel, pixel);
        targetCtx.fillStyle = '#8cc722';
        targetCtx.font = '600 10px "Geist Mono", Menlo, Consolas, monospace';
        targetCtx.fillText(idx === 0 ? '>_' : '</>', camp.x + 19 * pixel, camp.y - 16 * pixel);
      });
      targetCtx.globalAlpha = 1;
    };

    const paintDynamic = (targetCtx, curLayout, now, actorList) => {
      const { camps, pixel, entityPixel, width, height, sideWidth } = curLayout;
      const walkFrame = Math.floor(now * CONFIG.walkFrameRate) % 4;
      const glowRadius = Math.round((10 * entityPixel) / pixel);

      camps.forEach((camp, idx) => {
        const fx = camp.x + 4 * pixel;
        const fy = camp.y + 8 * pixel;

        for (let gy = -glowRadius; gy <= glowRadius; gy += 1) {
          for (let gx = -glowRadius; gx <= glowRadius; gx += 1) {
            const dist = Math.hypot(gx, gy);
            if (dist > glowRadius || (gx + gy) % 2 !== 0) continue;
            targetCtx.globalAlpha = (1 - dist / glowRadius) * (0.14 + 0.03 * Math.sin(4 * now + idx));
            targetCtx.fillStyle = CONFIG.amber[1];
            targetCtx.fillRect(fx + gx * pixel * 2, fy + gy * pixel * 2, 2 * pixel, 2 * pixel);
          }
        }

        targetCtx.globalAlpha = 1;
        targetCtx.fillStyle = CONFIG.amber[0];
        targetCtx.fillRect(fx - 3 * entityPixel, fy + entityPixel, 7 * entityPixel, entityPixel);

        for (let col = 0; col < 5; col += 1) {
          const h = 2 + Math.floor(5 * hash2d(col, Math.floor(8 * now), idx)) + (col === 2 ? 3 : 0);
          targetCtx.fillStyle = CONFIG.amber[col === 2 ? 3 : (col % 2) + 1];
          targetCtx.fillRect(fx + (col - 2) * entityPixel, fy - h * entityPixel, entityPixel, h * entityPixel);
        }

        for (let e = 0; e < 3; e += 1) {
          const cycle = (0.32 * now + e / 3 + 0.4 * idx) % 1;
          targetCtx.globalAlpha = (1 - cycle) * 0.7;
          targetCtx.fillStyle = CONFIG.amber[2];
          targetCtx.fillRect(
            Math.round(fx + Math.sin(5 * cycle + e) * entityPixel * 4),
            Math.round(fy - 10 - cycle * entityPixel * 14),
            pixel,
            pixel
          );
        }
        targetCtx.globalAlpha = 1;
      });

      actorList.forEach((actor) => {
        paintWanaCat(
          targetCtx,
          actor.x,
          actor.y,
          entityPixel,
          actor.sweater,
          actor.eye,
          actor.moving ? walkFrame : 0,
          actor.mirrored
        );
      });

      // Wanaka Lime & Gold fireflies
      for (let i = 0; i < 16; i += 1) {
        const leftSide = i % 2 === 0;
        const baseX = hash2d(i, 1) * sideWidth * 1.15;
        const x = (leftSide ? baseX : width - baseX) + 9 * Math.sin(0.45 * now + i);
        const y = height * (0.14 + 0.72 * hash2d(i, 2)) + 6 * Math.cos(0.35 * now + i);
        targetCtx.globalAlpha = 0.72 * Math.max(0, Math.sin(0.8 * now + 2 * i));
        targetCtx.fillStyle = i % 3 === 0 ? CONFIG.amber[3] : CONFIG.lime;
        targetCtx.fillRect(Math.round(x / pixel) * pixel, Math.round(y / pixel) * pixel, pixel, pixel);
      }
      targetCtx.globalAlpha = 1;
    };

    const renderFrame = () => {
      try {
        ctx.drawImage(staticCanvas, 0, 0, layout.width, layout.height);
        forestLayer?.paint(ctx, simTime);
        paintRipples(ctx, layout, simTime, rippleState);
        paintDynamic(ctx, layout, simTime, actors);
        container.dataset.renderer = 'ready';
      } catch {
        teardown();
      }
    };

    const tick = (ts) => {
      rafId = 0;
      if (!shouldAnimate()) return;
      if (lastFrameAt) simTime += Math.min((ts - lastFrameAt) / 1000, 0.1);
      lastFrameAt = ts;

      if (ts - lastDrawAt >= 1000 / CONFIG.fps) {
        const dt = Math.min(simTime - lastSimTime, 0.12);
        const inter = CONFIG.interaction;
        actors.forEach((actor) => {
          const dist = Math.hypot(pointer.x - actor.x, pointer.y - actor.y);
          const approachSpeed =
            simTime - pointer.movedAt < inter.pointerFreshness && dist > 0
              ? ((actor.x - pointer.x) * pointer.velocityX + (actor.y - pointer.y) * pointer.velocityY) / dist
              : 0;
          const threatened =
            pointer.active &&
            (dist < inter.personalSpace || (dist < inter.threatRadius && approachSpeed > inter.threatSpeed));
          const noticed = pointer.active && dist < inter.noticeRadius;
          const jitter = (actor.id % 3) * 0.12;

          if (threatened && actor.behavior !== BEHAVIOR.FLEE) {
            actor.behavior = BEHAVIOR.FLEE;
            actor.until = simTime + 0.8 + jitter;
          }
          if (actor.behavior === BEHAVIOR.FLEE) {
            let ux = actor.x - pointer.x;
            let uy = actor.y - pointer.y;
            const len = Math.hypot(ux, uy);
            if (len < 1) {
              ux = Math.cos(2 * actor.id + 1);
              uy = Math.sin(2 * actor.id + 1);
            } else {
              ux /= len;
              uy /= len;
            }
            const dest = {
              x: Math.max(24, Math.min(layout.width - 24, actor.x + 125 * ux)),
              y: Math.max(50, Math.min(layout.height - 30, actor.y + 125 * uy)),
            };
            moveActorToward(actor, dest, inter.fleeSpeed, dt, layout);
            if (simTime >= actor.until && !threatened) {
              actor.behavior = BEHAVIOR.WATCH;
              actor.until = simTime + inter.watchDuration + jitter;
            }
            return;
          }
          if (!noticed) actor.behavior = BEHAVIOR.PATROL;
          if (actor.behavior === BEHAVIOR.WATCH) {
            actor.moving = false;
            actor.mirrored = pointer.x < actor.x;
            if (simTime >= actor.until && dist > inter.standOff) {
              actor.behavior = BEHAVIOR.APPROACH;
              actor.until = simTime + inter.approachDuration + jitter;
            }
            return;
          }
          if (noticed && actor.behavior === BEHAVIOR.PATROL) {
            actor.behavior = BEHAVIOR.APPROACH;
            actor.until = simTime + inter.approachDuration + jitter;
          }
          if (actor.behavior === BEHAVIOR.APPROACH) {
            moveActorToward(actor, pointer, inter.approachSpeed, dt, layout, inter.standOff);
            if (simTime >= actor.until || !actor.moving) {
              actor.behavior = BEHAVIOR.WATCH;
              actor.until = simTime + inter.watchDuration + jitter;
            }
            return;
          }
          const target =
            actor.route === null ? actor.home : sampleRoute(layout.routes[actor.route], simTime + actor.offset, actor.speed);
          moveActorToward(actor, target, 1.45 * actor.speed, dt, layout);
        });

        updateRipples(rippleState, actors, layout, simTime);
        lastSimTime = simTime;
        renderFrame();
        lastDrawAt = ts;
      }

      if (shouldAnimate()) rafId = requestAnimationFrame(tick);
    };

    const syncLoop = () => {
      cancelAnimationFrame(rafId);
      rafId = 0;
      lastFrameAt = 0;
      pointer.active = false;
      container.dataset.motion = shouldAnimate() ? 'playing' : 'still';
      if (shouldAnimate()) rafId = requestAnimationFrame(tick);
    };

    const handleResize = () => {
      if (disposed) return;
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      const dpr = Math.min(window.devicePixelRatio || 1, CONFIG.maxPixelRatio);
      if (!layout || layout.width !== w || layout.height !== h || canvas.width !== Math.round(w * dpr)) {
        pointer.active = false;
        layout = buildLayout(w, h);
        canvas.width = staticCanvas.width = Math.round(layout.width * dpr);
        canvas.height = staticCanvas.height = Math.round(layout.height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        staticCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.imageSmoothingEnabled = staticCtx.imageSmoothingEnabled = false;
        forestLayer?.dispose();
        forestLayer = buildForest(layout);
        actors = spawnActors(layout, simTime);
        rippleState = createRippleState();
        paintStaticTerrain(staticCtx, layout);
        renderFrame();
      }
    };

    const clearPointer = () => {
      pointer.active = false;
    };

    const isInteractiveTarget = (target) =>
      target instanceof Element &&
      Boolean(target.closest('a, button, input, textarea, pre, code, [role="tab"], [role="tablist"], .action-bar, .copy-block, .tab-list'));

    const onPointerMove = (ev) => {
      if (!shouldAnimate() || !finePointer.matches || ev.pointerType !== 'mouse') return;
      if (isInteractiveTarget(ev.target)) {
        clearPointer();
        return;
      }
      const rect = container.getBoundingClientRect();
      const px = ev.clientX - rect.left;
      const py = ev.clientY - rect.top;
      const dt = Math.max((ev.timeStamp - lastPointerStamp) / 1000, 0.016);
      pointer.velocityX = pointer.active ? (px - pointer.x) / dt : 0;
      pointer.velocityY = pointer.active ? (py - pointer.y) / dt : 0;
      pointer.x = px;
      pointer.y = py;
      pointer.active = px >= 0 && py >= 0 && px <= layout.width && py <= layout.height;
      pointer.movedAt = simTime;
      lastPointerStamp = ev.timeStamp;
      if (pointer.active) {
        forestLayer?.react(pointer, simTime);
        addPointerRipple(rippleState, pointer, layout, simTime);
      }
    };

    // Click / Tap anywhere on Hero background spawns concentric ASCII water ripple waves!
    const onPointerDown = (ev) => {
      if (!layout || isInteractiveTarget(ev.target)) return;
      const rect = container.getBoundingClientRect();
      const px = ev.clientX - rect.left;
      const py = ev.clientY - rect.top;
      if (px < 0 || py < 0 || px > layout.width || py > layout.height) return;
      spawnClickRipple(rippleState, px, py, simTime);
      forestLayer?.pulseWave(px, py, simTime);
      if (shouldAnimate()) {
        renderFrame();
      }
    };

    section.addEventListener('pointermove', onPointerMove, { passive: true });
    section.addEventListener('pointerdown', onPointerDown, { passive: true });
    section.addEventListener('pointerleave', clearPointer);
    cleanups.push(() => {
      section.removeEventListener('pointermove', onPointerMove);
      section.removeEventListener('pointerdown', onPointerDown);
      section.removeEventListener('pointerleave', clearPointer);
    });

    const ro = new ResizeObserver(handleResize);
    ro.observe(container);
    cleanups.push(() => ro.disconnect());

    const io = new IntersectionObserver((entries) => {
      isVisible = entries[0]?.isIntersecting ?? true;
      syncLoop();
    });
    io.observe(container);
    cleanups.push(() => io.disconnect());

    const mo = new MutationObserver(syncLoop);
    mo.observe(container, { attributes: true, attributeFilter: ['data-paused'] });
    cleanups.push(() => mo.disconnect());

    reducedMotion.addEventListener('change', syncLoop);
    document.addEventListener('visibilitychange', syncLoop);
    cleanups.push(() => {
      reducedMotion.removeEventListener('change', syncLoop);
      document.removeEventListener('visibilitychange', syncLoop);
    });

    handleResize();
    // Spawn one welcoming soft center ripple on first load when motion is allowed
    if (layout && shouldAnimate()) {
      spawnClickRipple(rippleState, layout.pond.x, layout.pond.y, simTime);
    }
    syncLoop();
  } catch {
    teardown();
  }

  return teardown;
}
