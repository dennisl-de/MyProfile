/* Dennis Linnert | Portfolio
   Zero-dependency, high-performance 3D Kinetic Tensor Strata background engine.
   Perspective-projected Canvas 2D with responsive mouse parallax/tilt,
   cursor proximity illumination, and interactive click/tap shockwave ripples. */
(() => {
  "use strict";

  const canvas = document.getElementById("scene-3d");
  if (!canvas || !canvas.getContext) {
    document.body.classList.add("no-webgl");
    return;
  }

  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) {
    document.body.classList.add("no-webgl");
    return;
  }

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const detectMobile = () =>
    window.innerWidth < 768 || window.matchMedia("(pointer: coarse)").matches;

  let isMobile = detectMobile();
  let width = window.innerWidth;
  let height = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.35 : 1.75);

  const state = {
    theme: document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light",
    scrollProgress: 0,
    hoverIntensity: 0,
    targetHoverIntensity: 0,
    pulseBurst: 0,
  };

  /* ---------- Color Palettes (Warm Editorial Paper + Petrol-Teal + Warm Amber) ---------- */
  const PALETTES = {
    light: {
      baseTop: [215, 221, 228],
      baseLeft: [192, 200, 210],
      baseRight: [172, 182, 194],
      tealTop: [20, 162, 150],
      tealLeft: [15, 118, 110],
      tealRight: [11, 88, 82],
      amberTop: [242, 154, 52],
      amberLeft: [204, 115, 36],
      amberRight: [158, 84, 24],
      glowTop: [255, 198, 92],
      planeFill: "rgba(252, 251, 248, 0.34)",
      planeEdge: "rgba(15, 118, 110, 0.30)",
      planeGrid: "rgba(15, 118, 110, 0.08)",
      arcStroke: "rgba(15, 118, 110, 0.28)",
      pulseCore: "#d97706",
      pulseGlow: "rgba(217, 119, 6, 0.36)",
      pulseCoreAlt: "#0f766e",
      pulseGlowAlt: "rgba(15, 118, 110, 0.34)",
      ambientGlow: "rgba(15, 118, 110, 0.07)",
      cursorGlow: "rgba(217, 119, 6, 0.14)",
      rippleStroke: [217, 119, 6],
      rippleAlt: [15, 118, 110],
    },
    dark: {
      baseTop: [46, 58, 78],
      baseLeft: [32, 41, 56],
      baseRight: [22, 29, 41],
      tealTop: [64, 236, 216],
      tealLeft: [34, 184, 168],
      tealRight: [20, 134, 124],
      amberTop: [253, 204, 62],
      amberLeft: [224, 145, 28],
      amberRight: [168, 96, 16],
      glowTop: [255, 234, 148],
      planeFill: "rgba(20, 30, 46, 0.30)",
      planeEdge: "rgba(45, 212, 191, 0.38)",
      planeGrid: "rgba(45, 212, 191, 0.09)",
      arcStroke: "rgba(45, 212, 191, 0.32)",
      pulseCore: "#fbbf24",
      pulseGlow: "rgba(251, 191, 36, 0.44)",
      pulseCoreAlt: "#2dd4bf",
      pulseGlowAlt: "rgba(45, 212, 191, 0.42)",
      ambientGlow: "rgba(45, 212, 191, 0.09)",
      cursorGlow: "rgba(251, 191, 36, 0.16)",
      rippleStroke: [251, 191, 36],
      rippleAlt: [45, 212, 191],
    },
  };

  let palette = PALETTES[state.theme];

  /* ---------- Geometry Data ---------- */
  let gridN = isMobile ? 5 : 8;
  let spacing = isMobile ? 0.62 : 0.48;
  let halfW = isMobile ? 0.125 : 0.095;
  let colCoords = [];
  let arcs = [];
  let strataSize = 0;

  const buildGeometry = () => {
    gridN = isMobile ? 5 : 8;
    spacing = isMobile ? 0.62 : 0.48;
    halfW = isMobile ? 0.125 : 0.095;
    strataSize = gridN * spacing + 0.6;

    colCoords = [];
    for (let ix = 0; ix < gridN; ix++) {
      for (let iz = 0; iz < gridN; iz++) {
        const x = (ix - (gridN - 1) / 2) * spacing;
        const z = (iz - (gridN - 1) / 2) * spacing;
        const dist = Math.hypot(x, z);
        const kind = (ix + iz) % 5 === 0 ? "amber" : "teal";
        colCoords.push({ x, z, ix, iz, dist, kind, energy: 0 });
      }
    }

    const arcCount = isMobile ? 4 : 6;
    const steps = isMobile ? 20 : 30;
    const r = strataSize * 0.46;
    arcs = [];

    for (let i = 0; i < arcCount; i++) {
      const a1 = (i / arcCount) * Math.PI * 2 + 0.2;
      const a2 = a1 + Math.PI * 0.74;
      const p0 = [Math.cos(a1) * r, -0.45, Math.sin(a1) * r];
      const p1 = [
        Math.cos((a1 + a2) * 0.5) * r * 0.42,
        1.55 + (i % 3) * 0.34,
        Math.sin((a1 + a2) * 0.5) * r * 0.42,
      ];
      const p2 = [Math.cos(a2) * r, -0.45, Math.sin(a2) * r];

      const pts = [];
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const mt = 1 - t;
        pts.push([
          mt * mt * p0[0] + 2 * mt * t * p1[0] + t * t * p2[0],
          mt * mt * p0[1] + 2 * mt * t * p1[1] + t * t * p2[1],
          mt * mt * p0[2] + 2 * mt * t * p1[2] + t * t * p2[2],
        ]);
      }

      arcs.push({
        p0,
        p1,
        p2,
        pts,
        speed: 0.16 + (i % 3) * 0.055,
        offset: i / arcCount,
        alt: i % 2 === 1,
      });
    }
  };

  buildGeometry();

  const resize = () => {
    const prevMobile = isMobile;
    isMobile = detectMobile();
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.35 : 1.75);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (prevMobile !== isMobile) buildGeometry();
    if (reducedMotion) renderFrame(performance.now());
  };

  /* ---------- Interactive Pointer & Click Shockwave State ---------- */
  const camPos = { x: 4.8, y: 3.7, z: 7.4 };
  const lookTarget = { x: isMobile ? 0 : -1.75, y: 0, z: 0 };
  const pointer = { x: 0, y: 0, tx: 0, ty: 0, sx: -9999, sy: -9999, active: false };
  const ripples = []; // { sx, sy, age, maxAge, maxR }
  const strataY = [-1.05, 0.0, 1.05];
  const strataBase = [-1.05, 0.0, 1.05];

  let basisRx = 1, basisRy = 0, basisRz = 0;
  let basisUx = 0, basisUy = 1, basisUz = 0;
  let basisFx = 0, basisFy = 0, basisFz = 1;
  let focal = 600;
  let halfWidth = width * 0.5;
  let halfHeight = height * 0.5;
  let cosRotY = 1;
  let sinRotY = 0;

  const updateCameraBasis = (rotY) => {
    let fx = lookTarget.x - camPos.x;
    let fy = lookTarget.y - camPos.y;
    let fz = lookTarget.z - camPos.z;
    const flen = Math.hypot(fx, fy, fz) || 1;
    fx /= flen;
    fy /= flen;
    fz /= flen;

    let rx = -fz;
    let ry = 0;
    let rz = fx;
    const rlen = Math.hypot(rx, rz) || 1;
    rx /= rlen;
    rz /= rlen;

    const ux = ry * fz - rz * fy;
    const uy = rz * fx - rx * fz;
    const uz = rx * fy - ry * fx;

    basisRx = rx; basisRy = ry; basisRz = rz;
    basisUx = ux; basisUy = uy; basisUz = uz;
    basisFx = fx; basisFy = fy; basisFz = fz;

    const fovRad = (36 * Math.PI) / 180;
    focal = (height * 0.5) / Math.tan(fovRad * 0.5);
    halfWidth = width * 0.5;
    halfHeight = height * 0.5;
    cosRotY = Math.cos(rotY);
    sinRotY = Math.sin(rotY);
  };

  const project = (lx, ly, lz, out) => {
    const wx = lx * cosRotY + lz * sinRotY;
    const wy = ly;
    const wz = -lx * sinRotY + lz * cosRotY;

    const dx = wx - camPos.x;
    const dy = wy - camPos.y;
    const dz = wz - camPos.z;

    const cz = dx * basisFx + dy * basisFy + dz * basisFz;
    if (cz <= 0.15) return false;

    const cx = dx * basisRx + dy * basisRy + dz * basisRz;
    const cy = dx * basisUx + dy * basisUy + dz * basisUz;

    const s = focal / cz;
    out.x = halfWidth + cx * s;
    out.y = halfHeight - cy * s;
    out.z = cz;
    return true;
  };

  const mixRGB = (a, b, t) => {
    const r = Math.round(a[0] + (b[0] - a[0]) * t);
    const g = Math.round(a[1] + (b[1] - a[1]) * t);
    const bl = Math.round(a[2] + (b[2] - a[2]) * t);
    return "rgb(" + r + "," + g + "," + bl + ")";
  };

  const drawQuad = (p0, p1, p2, p3, fill, stroke) => {
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.lineTo(p3.x, p3.y);
    ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
  };

  const drawStrataPlane = (y) => {
    const hs = strataSize * 0.5;
    const c0 = {}, c1 = {}, c2 = {}, c3 = {};
    if (
      !project(-hs, y, -hs, c0) ||
      !project(hs, y, -hs, c1) ||
      !project(hs, y, hs, c2) ||
      !project(-hs, y, hs, c3)
    ) {
      return;
    }

    ctx.lineWidth = 1;
    drawQuad(c0, c1, c2, c3, palette.planeFill, palette.planeEdge);

    const div = isMobile ? 3 : 4;
    ctx.strokeStyle = palette.planeGrid;
    ctx.lineWidth = 1;
    const a = {}, b = {};
    ctx.beginPath();
    for (let i = 1; i < div; i++) {
      const u = -hs + (strataSize * i) / div;
      if (project(u, y, -hs, a) && project(u, y, hs, b)) {
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
      }
      if (project(-hs, y, u, a) && project(hs, y, u, b)) {
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
      }
    }
    ctx.stroke();
  };

  const v = Array.from({ length: 8 }, () => ({ x: 0, y: 0, z: 0 }));

  const drawColumn = (cx, cz, h, mix, kind, glow) => {
    const y0 = -0.55;
    const y1 = y0 + h;
    const x0 = cx - halfW;
    const x1 = cx + halfW;
    const z0 = cz - halfW;
    const z1 = cz + halfW;

    if (
      !project(x0, y0, z0, v[0]) ||
      !project(x1, y0, z0, v[1]) ||
      !project(x1, y0, z1, v[2]) ||
      !project(x0, y0, z1, v[3]) ||
      !project(x0, y1, z0, v[4]) ||
      !project(x1, y1, z0, v[5]) ||
      !project(x1, y1, z1, v[6]) ||
      !project(x0, y1, z1, v[7])
    ) {
      return;
    }

    const useAmber = kind === "amber" || glow > 0.45;
    const topCol = useAmber ? palette.amberTop : palette.tealTop;
    const leftCol = useAmber ? palette.amberLeft : palette.tealLeft;
    const rightCol = useAmber ? palette.amberRight : palette.tealRight;

    const effMix = Math.min(1, mix + glow * 0.65);
    const fillTop = glow > 0.25
      ? mixRGB(topCol, palette.glowTop, Math.min(1, (glow - 0.25) * 1.15))
      : mixRGB(palette.baseTop, topCol, effMix);
    const fillLeft = mixRGB(palette.baseLeft, leftCol, effMix);
    const fillRight = mixRGB(palette.baseRight, rightCol, effMix);

    const drawIfVisible = (i0, i1, i2, i3, fill) => {
      const a = v[i0], b = v[i1], c = v[i2];
      const cross = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
      if (cross < 0) drawQuad(v[i0], v[i1], v[i2], v[i3], fill, null);
    };

    drawIfVisible(3, 2, 6, 7, fillLeft);
    drawIfVisible(1, 0, 4, 5, fillRight);
    drawIfVisible(2, 1, 5, 6, fillRight);
    drawIfVisible(0, 3, 7, 4, fillLeft);

    const strokeTop = glow > 0.3 ? "rgba(255, 240, 190, " + (glow * 0.65).toFixed(2) + ")" : null;
    if (strokeTop) ctx.lineWidth = 1.15;
    drawQuad(v[4], v[7], v[6], v[5], fillTop, strokeTop);
  };

  /* ---------- Animation Loop ---------- */
  let clock = 0;
  let lastTime = performance.now();
  let rafId = null;
  const sortBuf = [];
  const tmpPt = { x: 0, y: 0, z: 0 };

  const renderFrame = (now) => {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;

    state.hoverIntensity += (state.targetHoverIntensity - state.hoverIntensity) * Math.min(1, dt * 6);
    state.pulseBurst = Math.max(0, state.pulseBurst - dt * 1.8);
    pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 5.2);
    pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 5.2);

    // Advance click/tap shockwave ripples
    for (let i = ripples.length - 1; i >= 0; i--) {
      ripples[i].age += dt;
      if (ripples[i].age >= ripples[i].maxAge) {
        ripples.splice(i, 1);
      }
    }

    const p = state.scrollProgress;
    const speedMult = (p > 0.82 ? 0.55 : 1 + state.hoverIntensity * 0.85) + state.pulseBurst * 1.35;
    if (!reducedMotion) clock += dt * speedMult;

    // 4-state scroll camera choreography + responsive mouse orbit
    const desktopOffsetX = isMobile ? 0 : -1.78;
    let tCamX, tCamY, tCamZ, tLookX, tLookY, strataSpread;

    if (p < 0.24) {
      tCamX = 4.6; tCamY = 3.55; tCamZ = 7.35;
      tLookX = desktopOffsetX; tLookY = 0.05;
      strataSpread = 1.0;
    } else if (p < 0.56) {
      tCamX = 6.1; tCamY = 5.2; tCamZ = 6.1;
      tLookX = isMobile ? 0 : 0.45; tLookY = 0.05;
      strataSpread = 1.55;
    } else if (p < 0.82) {
      tCamX = 7.6; tCamY = 1.25; tCamZ = 3.4;
      tLookX = 0.0; tLookY = 0.0;
      strataSpread = 1.28;
    } else {
      tCamX = 0.2; tCamY = 4.35; tCamZ = 8.2;
      tLookX = 0.0; tLookY = -0.1;
      strataSpread = 1.08;
    }

    const lerp = reducedMotion ? 1 : Math.min(1, dt * 5.0);
    camPos.x += (tCamX + pointer.x * 1.45 - camPos.x) * lerp;
    camPos.y += (tCamY - pointer.y * 1.05 - camPos.y) * lerp;
    camPos.z += (tCamZ - Math.abs(pointer.x) * 0.35 - camPos.z) * lerp;
    lookTarget.x += (tLookX + pointer.x * 0.22 - lookTarget.x) * lerp;
    lookTarget.y += (tLookY - pointer.y * 0.16 - lookTarget.y) * lerp;

    const spreadBoost = 1 + state.pulseBurst * 0.14;
    for (let i = 0; i < 3; i++) {
      strataY[i] += (strataBase[i] * strataSpread * spreadBoost - strataY[i]) * lerp;
    }

    const rotY = clock * 0.085 + p * 0.82 + pointer.x * 0.32;
    updateCameraBasis(rotY);

    ctx.clearRect(0, 0, width, height);

    // Subtle radial ambient atmosphere behind the sculpture
    if (project(0, 0, 0, tmpPt)) {
      const gradR = Math.min(width, height) * (isMobile ? 0.52 : 0.46);
      const grad = ctx.createRadialGradient(tmpPt.x, tmpPt.y, 10, tmpPt.x, tmpPt.y, gradR);
      grad.addColorStop(0, palette.ambientGlow);
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
    }

    // Subtle luminous cursor halo on desktop when moving over the scene
    if (!isMobile && pointer.active) {
      const cGrad = ctx.createRadialGradient(pointer.sx, pointer.sy, 4, pointer.sx, pointer.sy, 170);
      cGrad.addColorStop(0, palette.cursorGlow);
      cGrad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = cGrad;
      ctx.fillRect(pointer.sx - 170, pointer.sy - 170, 340, 340);
    }

    // Bottom strata plane
    drawStrataPlane(strataY[0]);

    // Depth-sort kinetic columns + compute cursor hover & click shockwave excitation
    const waveFreq = 1.38 + state.hoverIntensity * 0.6;
    const hoverRadius = isMobile ? 140 : 195;
    const energyDecay = Math.min(1, dt * 6.5);
    sortBuf.length = colCoords.length;

    for (let i = 0; i < colCoords.length; i++) {
      const c = colCoords[i];
      const w1 = Math.sin(c.x * waveFreq + clock * 1.25) * Math.cos(c.z * waveFreq - clock * 0.85);
      const w2 = Math.sin(c.dist * 2.1 - clock * 1.5) * 0.44;
      let targetEnergy = 0;

      if (project(c.x, 0.25, c.z, tmpPt)) {
        // Cursor proximity glow & lift
        if (pointer.active) {
          const dMouse = Math.hypot(tmpPt.x - pointer.sx, tmpPt.y - pointer.sy);
          if (dMouse < hoverRadius) {
            const prox = 1 - dMouse / hoverRadius;
            targetEnergy = Math.max(targetEnergy, prox * prox * 1.05);
          }
        }
        // Click/tap expanding shockwave excitation
        for (let r = 0; r < ripples.length; r++) {
          const rp = ripples[r];
          const prog = rp.age / rp.maxAge;
          const waveR = prog * rp.maxR;
          const dClick = Math.hypot(tmpPt.x - rp.sx, tmpPt.y - rp.sy);
          const band = 95;
          const diff = Math.abs(dClick - waveR);
          if (diff < band) {
            const crest = (1 - diff / band) * (1 - prog * 0.7);
            targetEnergy = Math.max(targetEnergy, crest * 1.25);
          }
        }
      }

      c.energy += (targetEnergy - c.energy) * (targetEnergy > c.energy ? Math.min(1, dt * 14) : energyDecay);
      const h = Math.max(0.2, 0.74 + (w1 + w2) * 0.48 + c.energy * 0.68);

      const wx = c.x * cosRotY + c.z * sinRotY;
      const wz = -c.x * sinRotY + c.z * cosRotY;
      const depth =
        (wx - camPos.x) * basisFx +
        (h * 0.5 - 0.55 - camPos.y) * basisFy +
        (wz - camPos.z) * basisFz;

      sortBuf[i] = { c, h, depth, energy: c.energy };
    }
    sortBuf.sort((a, b) => b.depth - a.depth);

    // Middle strata plane
    drawStrataPlane(strataY[1]);

    // Render sorted columns
    for (let i = 0; i < sortBuf.length; i++) {
      const item = sortBuf[i];
      const normH = Math.min(1, Math.max(0, (item.h - 0.24) / 1.12));
      const mix = Math.min(1, normH * (0.68 + state.hoverIntensity * 0.32));
      drawColumn(item.c.x, item.c.z, item.h, mix, item.c.kind, Math.min(1, item.energy));
    }

    // Top strata plane
    drawStrataPlane(strataY[2]);

    // Luminous curved signal arcs + traveling data pulses
    ctx.lineWidth = 1.15;
    ctx.strokeStyle = palette.arcStroke;
    for (let i = 0; i < arcs.length; i++) {
      const arc = arcs[i];
      ctx.beginPath();
      let started = false;
      for (let j = 0; j < arc.pts.length; j++) {
        const pt = arc.pts[j];
        if (project(pt[0], pt[1], pt[2], tmpPt)) {
          if (!started) {
            ctx.moveTo(tmpPt.x, tmpPt.y);
            started = true;
          } else {
            ctx.lineTo(tmpPt.x, tmpPt.y);
          }
        }
      }
      ctx.stroke();

      const u = (clock * arc.speed + arc.offset) % 1;
      const mu = 1 - u;
      const px = mu * mu * arc.p0[0] + 2 * mu * u * arc.p1[0] + u * u * arc.p2[0];
      const py = mu * mu * arc.p0[1] + 2 * mu * u * arc.p1[1] + u * u * arc.p2[1];
      const pz = mu * mu * arc.p0[2] + 2 * mu * u * arc.p1[2] + u * u * arc.p2[2];

      if (project(px, py, pz, tmpPt)) {
        const burstScale = 1 + state.pulseBurst * 0.45;
        const radius = Math.max(2.6, Math.min(5.6, (focal / tmpPt.z) * 0.055)) * burstScale;
        ctx.beginPath();
        ctx.arc(tmpPt.x, tmpPt.y, radius * 2.6, 0, Math.PI * 2);
        ctx.fillStyle = arc.alt ? palette.pulseGlowAlt : palette.pulseGlow;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(tmpPt.x, tmpPt.y, radius, 0, Math.PI * 2);
        ctx.fillStyle = arc.alt ? palette.pulseCoreAlt : palette.pulseCore;
        ctx.fill();
      }
    }

    // Expanding luminous click/tap shockwave rings
    for (let r = 0; r < ripples.length; r++) {
      const rp = ripples[r];
      const prog = rp.age / rp.maxAge;
      const alpha = (1 - prog) * (1 - prog) * 0.55;
      const radius = 14 + prog * rp.maxR;
      const c1 = palette.rippleStroke;
      const c2 = palette.rippleAlt;

      ctx.beginPath();
      ctx.arc(rp.sx, rp.sy, radius, 0, Math.PI * 2);
      ctx.lineWidth = 2.0 * (1 - prog) + 0.5;
      ctx.strokeStyle = "rgba(" + c1[0] + "," + c1[1] + "," + c1[2] + "," + alpha.toFixed(3) + ")";
      ctx.stroke();

      if (radius > 34) {
        ctx.beginPath();
        ctx.arc(rp.sx, rp.sy, radius * 0.72, 0, Math.PI * 2);
        ctx.lineWidth = 1.1;
        ctx.strokeStyle = "rgba(" + c2[0] + "," + c2[1] + "," + c2[2] + "," + (alpha * 0.65).toFixed(3) + ")";
        ctx.stroke();
      }
    }

    if (!reducedMotion && !document.hidden) {
      rafId = window.requestAnimationFrame(renderFrame);
    }
  };

  /* ---------- Event Listeners & Public Bridge ---------- */
  window.addEventListener(
    "pointermove",
    (e) => {
      pointer.sx = e.clientX;
      pointer.sy = e.clientY;
      pointer.active = true;
      pointer.tx = (e.clientX / width - 0.5) * 2;
      pointer.ty = (e.clientY / height - 0.5) * 2;
    },
    { passive: true }
  );

  window.addEventListener(
    "pointerleave",
    () => {
      pointer.active = false;
      pointer.tx = 0;
      pointer.ty = 0;
    },
    { passive: true }
  );

  window.addEventListener(
    "pointerdown",
    (e) => {
      if (reducedMotion) return;
      // Spawn a tactile 3D shockwave ripple on click or tap
      const target = e.target;
      if (target && target.closest && target.closest("input, textarea, dialog")) return;
      if (ripples.length >= 3) ripples.shift();
      ripples.push({
        sx: e.clientX,
        sy: e.clientY,
        age: 0,
        maxAge: 0.95,
        maxR: isMobile ? 280 : 420,
      });
      state.pulseBurst = 1.0;
      pointer.sx = e.clientX;
      pointer.sy = e.clientY;
      pointer.active = true;
    },
    { passive: true }
  );

  let resizeTimer = null;
  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(resize, 80);
  });

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && !reducedMotion) {
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(renderFrame);
    } else if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  });

  window.KineticScene = {
    setTheme(theme) {
      state.theme = theme === "dark" ? "dark" : "light";
      palette = PALETTES[state.theme];
      if (reducedMotion) renderFrame(performance.now());
    },
    setScroll(progress) {
      state.scrollProgress = Math.min(1, Math.max(0, progress));
      if (reducedMotion) renderFrame(performance.now());
    },
    setHover(intensity) {
      state.targetHoverIntensity = intensity;
    },
  };

  resize();
  renderFrame(performance.now());
})();
