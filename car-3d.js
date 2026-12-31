/**
 * Real-time 3D Perspective Retro Sports Coupe Renderer (for Wanaka Hero ASCII Canvas)
 *
 * Right-handed world coordinates:
 *  +X = screen right, +Y = screen up, +Z = depth into screen (away from viewer)
 * Local car space (at yaw = 0, driving left -> right):
 *  +X = forward (nose / headlights), +Y = up (roof / spoiler),
 *  -Z = right side of car (facing camera), +Z = left side of car (away from camera)
 *
 * Highway yaw progression:
 *  yaw < 0 (e.g. -42 deg): coming around left curve toward foreground -> FRONT 3/4 view + glowing headlights
 *  yaw = 0 deg:            cruising across bottom straight            -> SIDE profile
 *  yaw > 0 (e.g. +42 deg): banking into right sunset curve            -> REAR 3/4 view + 4 glowing red taillights
 *  yaw ~ +75 deg:          receding into far-right sunset cliff       -> REAR view shrinking into horizon
 */

function v3(x, y, z) {
  return [x, y, z];
}

function addQuad(faces, a, b, c, d, rgb, emissive = 0, depthBias = 0) {
  faces.push({ pts: [a, b, c, d], rgb, emissive, depthBias });
}

function addTri(faces, a, b, c, rgb, emissive = 0, depthBias = 0) {
  faces.push({ pts: [a, b, c], rgb, emissive, depthBias });
}

/**
 * Push a 3D tapered prism with verified outward-pointing face normals.
 * Footprints: [0:fl(+X,+Z), 1:fr(+X,-Z), 2:rr(-X,-Z), 3:rl(-X,+Z)]
 */
function addPrism(faces, b, t, colors, emissive = 0) {
  const cTop = colors.top || colors.all;
  const cSide = colors.side || colors.all;
  const cFront = colors.front || cSide;
  const cRear = colors.rear || cSide;
  const cBottom = colors.bottom || [22, 28, 16];

  // Top (+Y): t0 -> t1 -> t2 -> t3
  addQuad(faces, t[0], t[1], t[2], t[3], cTop, emissive);
  // Bottom (-Y): b0 -> b3 -> b2 -> b1
  addQuad(faces, b[0], b[3], b[2], b[1], cBottom, 0);
  // Right side (-Z, viewer side at yaw=0): b1 -> b2 -> t2 -> t1
  addQuad(faces, b[1], b[2], t[2], t[1], cSide, emissive);
  // Left side (+Z): b3 -> b0 -> t0 -> t3
  addQuad(faces, b[3], b[0], t[0], t[3], cSide, emissive);
  // Front (+X): b0 -> b1 -> t1 -> t0
  addQuad(faces, b[0], b[1], t[1], t[0], cFront, emissive);
  // Rear (-X): b2 -> b3 -> t3 -> t2
  addQuad(faces, b[2], b[3], t[3], t[2], cRear, emissive);
}

function buildWheelFaces(faces, cx, cy, cz, radius, width, sideSign, spinRad, yawRad) {
  const segs = 10;
  const halfW = width * 0.5;
  const zInner = cz - sideSign * halfW;
  const zOuter = cz + sideSign * halfW;
  const tireColor = [36, 38, 46];
  const sidewallColor = [52, 54, 66];
  const rimBright = [226, 232, 244];
  const rimMid = [128, 136, 152];

  const outerRing = [];
  const innerRing = [];
  const rimRing = [];
  for (let i = 0; i < segs; i++) {
    const a = spinRad + (i / segs) * Math.PI * 2;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    outerRing.push(v3(cx + ca * radius, cy + sa * radius, zOuter));
    innerRing.push(v3(cx + ca * radius, cy + sa * radius, zInner));
    rimRing.push(v3(cx + ca * radius * 0.6, cy + sa * radius * 0.6, zOuter + sideSign * 0.015));
  }

  // Dynamically determine which side of the car is facing away from the viewer across full 360-deg yaw
  const sideFacingAway = sideSign * Math.cos(yawRad);
  const wheelBias = sideFacingAway > 0.15 ? 1.15 : -0.05;
  // Tread quads (radially outward normal)
  for (let i = 0; i < segs; i++) {
    const n = (i + 1) % segs;
    if (sideSign < 0) {
      addQuad(faces, outerRing[i], outerRing[n], innerRing[n], innerRing[i], tireColor, 0, wheelBias);
    } else {
      addQuad(faces, outerRing[n], outerRing[i], innerRing[i], innerRing[n], tireColor, 0, wheelBias);
    }
  }

  // Outer sidewall + rotating 5-spoke silver alloy rim
  const hubCenter = v3(cx, cy, zOuter + sideSign * 0.025);
  for (let i = 0; i < segs; i++) {
    const n = (i + 1) % segs;
    if (sideSign < 0) {
      addQuad(faces, outerRing[n], outerRing[i], rimRing[i], rimRing[n], sidewallColor, 0, wheelBias - 0.04);
      addTri(faces, rimRing[n], rimRing[i], hubCenter, i % 2 === 0 ? rimBright : rimMid, 0.18, wheelBias - 0.08);
    } else {
      addQuad(faces, outerRing[i], outerRing[n], rimRing[n], rimRing[i], sidewallColor, 0, wheelBias - 0.04);
      addTri(faces, rimRing[i], rimRing[n], hubCenter, i % 2 === 0 ? rimBright : rimMid, 0.18, wheelBias - 0.08);
    }
  }
}

function buildRetroCoupeMesh(spinRad, yawRad) {
  const faces = [];

  // Signature Wanaka lime-green coupe palette
  const bodyBright = [190, 245, 34];
  const bodySide = [156, 220, 24];
  const bodyDark = [104, 162, 20];
  const trimDark = [38, 42, 50];
  const glassFront = [128, 92, 194];
  const glassRear = [88, 56, 152];
  const glassSide = [76, 52, 134];
  const headlightGlow = [255, 252, 228];
  const taillightGlow = [255, 42, 52];

  // 1. Lower dark bumper / skirt chassis (y: 0.24 .. 0.44)
  addPrism(
    faces,
    [v3(2.18, 0.24, 0.9), v3(2.18, 0.24, -0.9), v3(-2.14, 0.26, -0.9), v3(-2.14, 0.26, 0.9)],
    [v3(2.22, 0.44, 0.94), v3(2.22, 0.44, -0.94), v3(-2.18, 0.46, -0.94), v3(-2.18, 0.46, 0.94)],
    { top: trimDark, side: trimDark, front: [52, 56, 66], rear: [46, 48, 58] }
  );

  // 2. Main wedge coupe body (y: 0.44 .. 0.92, sleek sloped front hood)
  addPrism(
    faces,
    [v3(2.22, 0.44, 0.95), v3(2.22, 0.44, -0.95), v3(-2.18, 0.46, -0.95), v3(-2.18, 0.46, 0.95)],
    [v3(2.08, 0.78, 0.89), v3(2.08, 0.78, -0.89), v3(-2.1, 0.94, -0.91), v3(-2.1, 0.94, 0.91)],
    { top: bodyBright, side: bodySide, front: bodyDark, rear: bodyDark }
  );

  // 3. Side black beltline trim strips (outward -Z on right, +Z on left)
  addQuad(
    faces,
    v3(1.88, 0.56, -0.955),
    v3(-1.92, 0.58, -0.955),
    v3(-1.92, 0.67, -0.955),
    v3(1.88, 0.65, -0.955),
    trimDark,
    0,
    -0.05
  );
  addQuad(
    faces,
    v3(-1.92, 0.58, 0.955),
    v3(1.88, 0.56, 0.955),
    v3(1.88, 0.65, 0.955),
    v3(-1.92, 0.67, 0.955),
    trimDark,
    0,
    -0.05
  );

  // 4. Greenhouse Cabin (sleek 80s coupe roof, y: 0.84 .. 1.44)
  addPrism(
    faces,
    [v3(0.76, 0.84, 0.84), v3(0.76, 0.84, -0.84), v3(-1.46, 0.92, -0.84), v3(-1.46, 0.92, 0.84)],
    [v3(0.1, 1.43, 0.66), v3(0.1, 1.43, -0.66), v3(-0.88, 1.44, -0.66), v3(-0.88, 1.44, 0.66)],
    { top: bodyBright, side: bodyBright, front: glassFront, rear: glassRear }
  );

  // 5. Recessed dark-violet side windows (leaving bright lime-green A & C pillars!)
  addQuad(
    faces,
    v3(0.56, 0.92, -0.83),
    v3(-1.12, 0.96, -0.83),
    v3(-0.76, 1.38, -0.69),
    v3(0.06, 1.37, -0.69),
    glassSide,
    0.16,
    -0.08
  );
  addQuad(
    faces,
    v3(-1.12, 0.96, 0.83),
    v3(0.56, 0.92, 0.83),
    v3(0.06, 1.37, 0.69),
    v3(-0.76, 1.38, 0.69),
    glassSide,
    0.16,
    -0.08
  );

  // 6. Iconic Raised Rear Wing Spoiler
  addPrism(
    faces,
    [v3(-1.72, 1.08, 0.88), v3(-1.72, 1.08, -0.88), v3(-2.12, 1.1, -0.88), v3(-2.12, 1.1, 0.88)],
    [v3(-1.74, 1.16, 0.88), v3(-1.74, 1.16, -0.88), v3(-2.14, 1.18, -0.88), v3(-2.14, 1.18, 0.88)],
    { top: bodyBright, side: bodySide, front: bodyDark, rear: bodyBright }
  );
  for (const sz of [-0.82, 0.82]) {
    addPrism(
      faces,
      [v3(-1.78, 0.92, sz + 0.06), v3(-1.78, 0.92, sz - 0.06), v3(-2.06, 0.93, sz - 0.06), v3(-2.06, 0.93, sz + 0.06)],
      [v3(-1.78, 1.11, sz + 0.06), v3(-1.78, 1.11, sz - 0.06), v3(-2.06, 1.11, sz - 0.06), v3(-2.06, 1.11, sz + 0.06)],
      { all: bodySide }
    );
  }

  // 7. Front Fascia (+X): Cleanly offset outside the sloped front nose (2.22 at y=0.44 -> 2.08 at y=0.78)
  const frontX = (y) => 2.22 - ((y - 0.44) / 0.34) * 0.14 + 0.03;
  addQuad(
    faces,
    v3(frontX(0.49), 0.49, 0.44),
    v3(frontX(0.49), 0.49, -0.44),
    v3(frontX(0.72), 0.72, -0.44),
    v3(frontX(0.72), 0.72, 0.44),
    [28, 30, 38],
    0,
    -0.28
  );
  // Twin glowing white/warm headlights (clearly visible on left-curve entry!)
  addQuad(
    faces,
    v3(frontX(0.51) + 0.02, 0.51, 0.85),
    v3(frontX(0.51) + 0.02, 0.51, 0.47),
    v3(frontX(0.73) + 0.02, 0.73, 0.47),
    v3(frontX(0.73) + 0.02, 0.73, 0.85),
    headlightGlow,
    1.0,
    -0.85
  );
  addQuad(
    faces,
    v3(frontX(0.51) + 0.02, 0.51, -0.47),
    v3(frontX(0.51) + 0.02, 0.51, -0.85),
    v3(frontX(0.73) + 0.02, 0.73, -0.85),
    v3(frontX(0.73) + 0.02, 0.73, -0.47),
    headlightGlow,
    1.0,
    -0.85
  );

  // 8. Rear Fascia (-X): Cleanly offset outside the rear slope (-2.18 at y=0.46 -> -2.10 at y=0.94)
  const rearX = (y) => -2.18 + ((y - 0.46) / 0.48) * 0.08 - 0.03;
  addQuad(
    faces,
    v3(rearX(0.54), 0.54, -0.88),
    v3(rearX(0.54), 0.54, 0.88),
    v3(rearX(0.84), 0.84, 0.88),
    v3(rearX(0.84), 0.84, -0.88),
    [30, 20, 32],
    0,
    -0.45
  );
  // Four iconic glowing crimson square tail lights [][ ]  [ ][]
  const tailSlots = [
    [-0.84, -0.58],
    [-0.53, -0.3],
    [0.3, 0.53],
    [0.58, 0.84],
  ];
  for (const [z0, z1] of tailSlots) {
    addQuad(
      faces,
      v3(rearX(0.57) - 0.02, 0.57, z0),
      v3(rearX(0.57) - 0.02, 0.57, z1),
      v3(rearX(0.81) - 0.02, 0.81, z1),
      v3(rearX(0.81) - 0.02, 0.81, z0),
      taillightGlow,
      1.0,
      -0.88
    );
  }
  // Chrome exhaust pipe
  addQuad(
    faces,
    v3(-2.22, 0.25, -0.52),
    v3(-2.22, 0.25, -0.34),
    v3(-2.22, 0.37, -0.34),
    v3(-2.22, 0.37, -0.52),
    [220, 228, 240],
    0.45,
    -0.85
  );

  // 9. Four 3D Rotating Alloy Wheels (depth bias adapts automatically across full 360-deg hairpin loop)
  buildWheelFaces(faces, 1.34, 0.38, -0.86, 0.38, 0.32, -1, spinRad, yawRad);
  buildWheelFaces(faces, -1.32, 0.38, -0.86, 0.38, 0.34, -1, spinRad, yawRad);
  buildWheelFaces(faces, 1.34, 0.38, 0.86, 0.38, 0.32, 1, spinRad, yawRad);
  buildWheelFaces(faces, -1.32, 0.38, 0.86, 0.38, 0.34, 1, spinRad, yawRad);

  return faces;
}

/**
 * Renders the 3D retro coupe into `ctx` (size w x h) with realistic highway perspective.
 */
export function renderCar3D(ctx, w, h, yawRad, slopeRad, spinRad) {
  ctx.clearRect(0, 0, w, h);

  const faces = buildRetroCoupeMesh(spinRad, yawRad);
  const cy = Math.cos(yawRad);
  const sy = Math.sin(yawRad);
  const cp = Math.cos(slopeRad);
  const sp = Math.sin(slopeRad);

  // Elevated camera looking slightly downward onto the coastal highway (~14 deg)
  const camPitch = 0.245;
  const cCam = Math.cos(camPitch);
  const sCam = Math.sin(camPitch);
  const camDist = 9.0;
  const focal = w * 1.32;
  const cx2d = w * 0.5;
  const cy2d = h * 0.62;

  // Warm sunset key light from upper-right-front
  const lx = 0.42;
  const ly = 0.8;
  const lz = -0.43;

  const projected = [];

  for (let i = 0; i < faces.length; i++) {
    const f = faces[i];
    const pts = f.pts;
    const camPts = new Array(pts.length);
    let avgZ = 0;

    for (let j = 0; j < pts.length; j++) {
      const p = pts[j];
      // Subtle road slope pitch in local car XY
      const px0 = p[0] * cp - p[1] * sp;
      const py0 = p[0] * sp + p[1] * cp - 0.55;
      const pz0 = p[2];

      // Rotate by highway yaw around world Y
      const wx = px0 * cy - pz0 * sy;
      const wy = py0;
      const wz = px0 * sy + pz0 * cy;

      // Elevated downward-looking camera pitch (+Y tilts toward -Z viewer; +Z tilts up toward horizon)
      const ry = wy * cCam + wz * sCam;
      const rz = -wy * sCam + wz * cCam + camDist;

      camPts[j] = [wx, ry, rz];
      avgZ += rz;
    }
    avgZ = avgZ / pts.length + (f.depthBias || 0);

    // Outward normal in camera space
    const a = camPts[0];
    const b = camPts[1];
    const c = camPts[2];
    const e1x = b[0] - a[0];
    const e1y = b[1] - a[1];
    const e1z = b[2] - a[2];
    const e2x = c[0] - a[0];
    const e2y = c[1] - a[1];
    const e2z = c[2] - a[2];

    const nx = e1y * e2z - e1z * e2y;
    const ny = e1z * e2x - e1x * e2z;
    const nz = e1x * e2y - e1y * e2x;

    // Back-face cull against camera at origin (0,0,0)
    const facing = -(nx * a[0] + ny * a[1] + nz * a[2]);
    if (facing <= 0) continue;

    const nLen = Math.hypot(nx, ny, nz) || 1;
    const ndl = Math.max(0, (nx * lx + ny * ly + nz * lz) / nLen);
    const shade =
      f.emissive > 0
        ? Math.min(1.25, 0.65 + f.emissive * 0.6 + ndl * 0.15)
        : 0.46 + ndl * 0.72;

    const screenPts = new Array(camPts.length);
    for (let j = 0; j < camPts.length; j++) {
      const cp3 = camPts[j];
      const invZ = focal / Math.max(1.2, cp3[2]);
      screenPts[j] = [cx2d + cp3[0] * invZ, cy2d - cp3[1] * invZ];
    }

    projected.push({
      z: avgZ,
      pts: screenPts,
      r: Math.min(255, Math.round(f.rgb[0] * shade)),
      g: Math.min(255, Math.round(f.rgb[1] * shade)),
      b: Math.min(255, Math.round(f.rgb[2] * shade)),
    });
  }

  projected.sort((p1, p2) => p2.z - p1.z);

  for (let i = 0; i < projected.length; i++) {
    const face = projected[i];
    const pts = face.pts;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let j = 1; j < pts.length; j++) {
      ctx.lineTo(pts[j][0], pts[j][1]);
    }
    ctx.closePath();
    ctx.fillStyle = `rgb(${face.r},${face.g},${face.b})`;
    ctx.fill();
  }
}
