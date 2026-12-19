import { GestureMode, swarmState } from '../state/swarmStore';
import { MOHIT_NAME_SAMPLES } from './namePoints';

export interface FormationTarget {
  tx: number;
  ty: number;
  tz: number;
  dx: number;
  dy: number;
  dz: number;
  /** How strongly the sword aligns toward (dx, dy, dz) vs its velocity vector (0..1) */
  orientWeight: number;
}

const GOLDEN_ANGLE = 2.399963229728653;

/**
 * Writes a column-major 4x4 transformation matrix directly into a Float32Array
 * aligning local +Y with unit direction (dx, dy, dz) without allocating objects.
 */
export function writeSwordMatrix(
  array: Float32Array,
  index: number,
  px: number,
  py: number,
  pz: number,
  dx: number,
  dy: number,
  dz: number,
  sx: number,
  sy: number,
  sz: number
): void {
  const dLen = Math.hypot(dx, dy, dz);
  let uy = 1;
  let ux = 0;
  let uz = 0;
  if (dLen > 1e-5) {
    const inv = 1 / dLen;
    ux = dx * inv;
    uy = dy * inv;
    uz = dz * inv;
  }

  let rx = 0;
  let ry = 0;
  let rz = 1;
  if (Math.abs(uz) > 0.96) {
    rx = 1;
    ry = 0;
    rz = 0;
  }

  let xx = uy * rz - uz * ry;
  let xy = uz * rx - ux * rz;
  let xz = ux * ry - uy * rx;
  const xLen = Math.hypot(xx, xy, xz) || 1;
  const invX = 1 / xLen;
  xx *= invX;
  xy *= invX;
  xz *= invX;

  const zx = xy * uz - xz * uy;
  const zy = xz * ux - xx * uz;
  const zz = xx * uy - xy * ux;

  const o = index * 16;
  array[o] = xx * sx;
  array[o + 1] = xy * sx;
  array[o + 2] = xz * sx;
  array[o + 3] = 0;

  array[o + 4] = ux * sy;
  array[o + 5] = uy * sy;
  array[o + 6] = uz * sy;
  array[o + 7] = 0;

  array[o + 8] = zx * sz;
  array[o + 9] = zy * sz;
  array[o + 10] = zz * sz;
  array[o + 11] = 0;

  array[o + 12] = px;
  array[o + 13] = py;
  array[o + 14] = pz;
  array[o + 15] = 1;
}

/**
 * Computes the desired target position & orientation for sword `i` of `count`.
 * Supports automatic dual-hand splitting, plasma ribbon bridging, and expression modulation.
 */
export function computeFormationTarget(
  mode: GestureMode,
  i: number,
  count: number,
  time: number,
  seed: number,
  handX: number,
  handY: number,
  handZ: number,
  trailX: Float32Array,
  trailY: Float32Array,
  trailZ: Float32Array,
  trailLen: number,
  out: FormationTarget
): void {
  const ratio = i / Math.max(count - 1, 1);
  const dualActive =
    swarmState.doubleHandMode || (swarmState.autoDualSplit && swarmState.secondHandDetected);
  const exprSpeed =
    (swarmState.overdriveMode ? 1.55 : 1.0) *
    (swarmState.expression === 'OVERDRIVE'
      ? 1.45
      : swarmState.expression === 'FIERCE_FOCUS'
        ? 1.25
        : 1.0);
  const exprRadius =
    swarmState.expression === 'AWAKEN'
      ? 1.16
      : swarmState.expression === 'OVERDRIVE'
        ? 1.08
        : swarmState.expression === 'FIERCE_FOCUS'
          ? 0.9
          : 1.0;
  const t = time * exprSpeed;

  const primaryX = handX;
  const primaryY = handY;
  const primaryZ = handZ;

  if (dualActive && i % 2 === 1 && !(mode === 'INDEX_RIBBON' && swarmState.secondHandDetected)) {
    handX = swarmState.secondHandDetected ? swarmState.secondHandX : -handX;
    handY = swarmState.secondHandDetected ? swarmState.secondHandY : handY;
    handZ = swarmState.secondHandDetected ? swarmState.secondHandZ : handZ;
  }

  switch (mode) {
    case 'MOHIT_SEAL': {
      const letterCutoff = Math.floor(count * 0.78);
      if (i < letterCutoff) {
        const tableIdx = Math.floor((i / Math.max(letterCutoff, 1)) * MOHIT_NAME_SAMPLES.length);
        const sample = MOHIT_NAME_SAMPLES[Math.min(tableIdx, MOHIT_NAME_SAMPLES.length - 1)];
        const jitterX = (seed - 0.5) * 0.24;
        const jitterY = (((seed * 7.3) % 1) - 0.5) * 0.24;
        const waveZ = Math.sin(t * 2.1 + sample.x * 0.45 + seed * 6.28) * 0.35;

        out.tx = primaryX * 0.32 + sample.x * exprRadius + jitterX;
        out.ty = primaryY * 0.32 + sample.y * exprRadius + jitterY + Math.sin(t * 1.4 + sample.x * 0.3) * 0.12;
        out.tz = primaryZ * 0.25 + waveZ;

        out.dx = sample.dx;
        out.dy = sample.dy;
        out.dz = Math.cos(t * 2.0 + seed * 6.28) * 0.18;
        out.orientWeight = 0.94;
      } else {
        const haloIdx = i - letterCutoff;
        const haloTotal = Math.max(1, count - letterCutoff);
        const haloRatio = haloIdx / haloTotal;
        const ringLayer = haloIdx % 2;
        const spin = ringLayer === 0 ? t * 0.55 : -t * 0.72;
        const theta = haloRatio * Math.PI * 2 + spin;
        const rx = (ringLayer === 0 ? 8.8 : 9.6) * exprRadius;
        const ry = (ringLayer === 0 ? 3.9 : 4.5) * exprRadius;

        out.tx = handX * 0.32 + Math.cos(theta) * rx;
        out.ty = handY * 0.32 + Math.sin(theta) * ry;
        out.tz = handZ * 0.25 + Math.sin(theta * 3.0 + t) * 0.7;

        out.dx = -Math.sin(theta) * rx;
        out.dy = Math.cos(theta) * ry;
        out.dz = 0;
        out.orientWeight = 0.9;
      }
      break;
    }

    case 'ARC_REACTOR': {
      // Stark Mark LXXXV Arc Reactor: glowing triangular palladium frame + dual turbine coils + plasma core
      if (ratio < 0.34) {
        // Triangular Stark Core Frame (inverted equilateral triangle)
        const triRatio = ratio / 0.34;
        const sideIdx = Math.floor(triRatio * 3) % 3;
        const localT = (triRatio * 3) % 1;
        const rTri = 4.6 * exprRadius;
        const angles = [-Math.PI / 2 - Math.PI / 3, -Math.PI / 2 + Math.PI / 3, Math.PI / 2];
        const a0 = angles[sideIdx];
        const a1 = angles[(sideIdx + 1) % 3];
        const x0 = Math.cos(a0) * rTri;
        const y0 = Math.sin(a0) * rTri;
        const x1 = Math.cos(a1) * rTri;
        const y1 = Math.sin(a1) * rTri;
        const thick = (seed - 0.5) * 0.45;

        out.tx = primaryX * 0.55 + x0 + (x1 - x0) * localT + thick;
        out.ty = primaryY * 0.55 + y0 + (y1 - y0) * localT + thick * 0.5;
        out.tz = primaryZ * 0.4 + Math.sin(t * 2.5 + seed * 6.28) * 0.25;
        out.dx = x1 - x0;
        out.dy = y1 - y0;
        out.dz = 0;
        out.orientWeight = 0.94;
      } else if (ratio < 0.78) {
        // Counter-rotating concentric Arc Turbine coils
        const coilRatio = (ratio - 0.34) / 0.44;
        const ring = i % 2;
        const radius = (ring === 0 ? 5.8 : 3.15) * exprRadius + (seed - 0.5) * 0.35;
        const spin = ring === 0 ? t * 1.15 : -t * 1.85;
        const theta = coilRatio * Math.PI * 2 * 10 + spin;

        out.tx = handX * 0.55 + Math.cos(theta) * radius;
        out.ty = handY * 0.55 + Math.sin(theta) * radius;
        out.tz = handZ * 0.4 + Math.sin(theta * 5.0 + t * 2.0) * 0.35;
        out.dx = Math.cos(theta);
        out.dy = Math.sin(theta);
        out.dz = 0;
        out.orientWeight = 0.92;
      } else {
        // Central Plasma Singularity Core
        const coreRatio = (ratio - 0.78) / 0.22;
        const theta = coreRatio * Math.PI * 2 * 7 - t * 3.4;
        const r = (0.35 + seed * 1.35) * exprRadius;
        out.tx = primaryX * 0.55 + Math.cos(theta) * r;
        out.ty = primaryY * 0.55 + Math.sin(theta) * r;
        out.tz = primaryZ * 0.4 + (seed - 0.5) * 0.9;
        out.dx = -Math.sin(theta);
        out.dy = Math.cos(theta);
        out.dz = 0.4;
        out.orientWeight = 0.9;
      }
      break;
    }

    case 'STARK_ARMORY': {
      // Mark 85 3-Axis Gyroscopic Gimbal Sphere + Orbiting Nano-Swarm
      const gimbalIdx = i % 3;
      const r = (3.4 + gimbalIdx * 1.35) * (dualActive ? 0.8 : 1.0) * exprRadius;
      const theta = ratio * Math.PI * 2 * 15 + t * (1.5 + gimbalIdx * 0.45) * (gimbalIdx % 2 === 0 ? 1 : -1);

      const cx = Math.cos(theta) * r;
      const cy = Math.sin(theta) * r;
      const tx0 = -Math.sin(theta);
      const ty0 = Math.cos(theta);

      const tiltA = t * 0.65 + gimbalIdx * 1.047;
      const tiltB = -t * 0.48 + gimbalIdx * 0.785;
      const cosA = Math.cos(tiltA);
      const sinA = Math.sin(tiltA);
      const cosB = Math.cos(tiltB);
      const sinB = Math.sin(tiltB);

      const y1 = cy * cosA;
      const z1 = cy * sinA;
      const rx = cx * cosB + z1 * sinB;
      const rz = -cx * sinB + z1 * cosB;

      const dy1 = ty0 * cosA;
      const dz1 = ty0 * sinA;
      const rdx = tx0 * cosB + dz1 * sinB;
      const rdz = -tx0 * sinB + dz1 * cosB;

      out.tx = handX * 0.6 + rx;
      out.ty = handY * 0.6 + y1;
      out.tz = handZ * 0.5 + rz;
      out.dx = rdx;
      out.dy = dy1;
      out.dz = rdz;
      out.orientWeight = 0.92;
      break;
    }

    case 'PALM_LOTUS': {
      const cx = handX * 0.55;
      const cy = handY * 0.55;
      const cz = handZ * 0.35;
      const yNorm = 1 - 2 * ratio;
      const radiusAtY = Math.sqrt(Math.max(0, 1 - yNorm * yNorm));
      const theta = i * GOLDEN_ANGLE + t * 0.22;

      const rx = Math.cos(theta) * radiusAtY;
      const ry = yNorm;
      const rz = Math.sin(theta) * radiusAtY;

      const pulse = Math.sin(t * 2.2 + seed * 6.28318) * 0.18;
      const dualScale = dualActive ? 0.78 : 1.0;
      const sphereRadius = (1.4 + Math.pow(seed, 0.65) * 3.6 + pulse) * dualScale * exprRadius;

      out.tx = cx + rx * sphereRadius;
      out.ty = cy + ry * sphereRadius;
      out.tz = cz + rz * sphereRadius;

      out.dx = rx;
      out.dy = ry;
      out.dz = rz;
      out.orientWeight = 0.96;
      break;
    }

    case 'SWORD_FOLLOW': {
      const trailFloat = ratio * (trailLen - 1);
      const idx0 = Math.min(trailLen - 1, Math.floor(trailFloat));
      const idx1 = Math.min(trailLen - 1, idx0 + 1);
      const frac = trailFloat - idx0;

      const bx = dualActive && i % 2 === 1 ? handX : trailX[idx0] + (trailX[idx1] - trailX[idx0]) * frac;
      const by = dualActive && i % 2 === 1 ? handY : trailY[idx0] + (trailY[idx1] - trailY[idx0]) * frac;
      const bz = dualActive && i % 2 === 1 ? handZ : trailZ[idx0] + (trailZ[idx1] - trailZ[idx0]) * frac;

      const ringRadius = (1.5 + ratio * 4.6) * (dualActive ? 0.76 : 1.0) * exprRadius;
      const vortexAngle = ratio * 18.0 + t * 2.6 + seed * 6.28318;
      const cosV = Math.cos(vortexAngle);
      const sinV = Math.sin(vortexAngle);

      out.tx = bx + cosV * ringRadius;
      out.ty = by + sinV * ringRadius * 0.82;
      out.tz = bz + Math.sin(vortexAngle * 0.5 + seed * 10.0) * 1.1;

      out.dx = -sinV;
      out.dy = cosV * 0.82;
      out.dz = 0;
      out.orientWeight = 0.35;
      break;
    }

    case 'INDEX_RIBBON': {
      if (swarmState.secondHandDetected) {
        // Dual-Hand Plasma Bridge: ribbon stretches directly between Hand 1 and Hand 2
        const x2 = swarmState.secondHandX;
        const y2 = swarmState.secondHandY;
        const z2 = swarmState.secondHandZ;
        const dxSpan = x2 - primaryX;
        const dySpan = y2 - primaryY;
        const spanLen = Math.hypot(dxSpan, dySpan) || 1;
        const nx = -dySpan / spanLen;
        const ny = dxSpan / spanLen;

        const wave = Math.sin(ratio * Math.PI * 3.0 - t * 4.2) * (0.95 + Math.sin(ratio * Math.PI) * 0.65);
        const spread = (seed - 0.5) * 1.3;

        out.tx = primaryX + dxSpan * ratio + nx * (wave + spread);
        out.ty = primaryY + dySpan * ratio + ny * (wave + spread);
        out.tz = primaryZ + (z2 - primaryZ) * ratio + Math.cos(ratio * Math.PI * 3.0 - t * 3.5) * 0.85;

        out.dx = dxSpan / spanLen;
        out.dy = dySpan / spanLen;
        out.dz = 0;
        out.orientWeight = 0.68;
      } else {
        const dir = swarmState.ribbonDirection;
        const xSpan = (ratio - 0.5) * 24.0 * dir;
        const wavePhase = xSpan * 0.45 - t * 3.2 * dir + handX * 0.35;
        const primaryWave = Math.sin(wavePhase) * (1.4 + Math.abs(handX) * 0.15) * exprRadius;
        const secondaryWave = Math.cos(xSpan * 0.25 + t * 1.8) * 0.55;

        const edgeSpread = (seed - 0.5) * 2.6;
        const spineTightness = seed < 0.45 ? 0.35 : 1.0;

        out.tx = xSpan + handX * 0.25;
        out.ty = handY * 0.55 + primaryWave + secondaryWave + edgeSpread * spineTightness;
        out.tz = handZ * 0.3 + Math.sin(wavePhase * 0.7 + seed * 6.28) * 0.9;

        const slope = Math.cos(wavePhase) * 0.65;
        out.dx = dir;
        out.dy = slope * dir;
        out.dz = 0;
        out.orientWeight = 0.55;
      }
      break;
    }

    case 'FIST_VORTEX': {
      const cx = handX * 0.65;
      const cy = handY * 0.65;
      const yNorm = 1 - 2 * ratio;
      const radiusAtY = Math.sqrt(Math.max(0, 1 - yNorm * yNorm));
      const bandOffset = Math.sin(yNorm * Math.PI * 2.0) * 0.85;
      const theta = i * GOLDEN_ANGLE + t * 2.2 + bandOffset;

      const shellRadius = (3.2 + (seed - 0.5) * 0.18) * (dualActive ? 0.72 : 1.0) * exprRadius;
      const rx = Math.cos(theta) * radiusAtY;
      const rz = Math.sin(theta) * radiusAtY;

      out.tx = cx + rx * shellRadius;
      out.ty = cy + yNorm * shellRadius;
      out.tz = handZ * 0.4 + rz * shellRadius;

      out.dx = -rz;
      out.dy = 0.35 * Math.cos(yNorm * Math.PI * 2.0 + theta * 0.5);
      out.dz = rx;
      out.orientWeight = 0.9;
      break;
    }

    case 'SWORD_ARRAY': {
      const cx = handX * 0.4;
      const angle = i * GOLDEN_ANGLE + t * 0.14;
      const radial = (0.9 + Math.sqrt(ratio) * 16.5) * exprRadius;
      const hover = Math.sin(t * 2.2 + seed * 18.0) * 0.45;

      out.tx = cx + Math.cos(angle) * radial;
      out.ty = -4.5 + seed * 9.2 + hover;
      out.tz = -1.5 + Math.sin(angle) * radial * 0.7;

      out.dx = 0;
      out.dy = 1;
      out.dz = 0;
      out.orientWeight = 0.94;
      break;
    }

    case 'SOVEREIGN_BLADE': {
      const sway = Math.sin(t * 1.4) * 0.12;
      let lx = 0;
      let ly = 0;
      let lz = 0;

      if (ratio < 0.08) {
        const hRatio = ratio / 0.08;
        lx = Math.cos(i * 2.4) * 0.28;
        ly = -5.5 + hRatio * 2.2;
        lz = Math.sin(i * 2.4) * 0.28;
      } else if (ratio < 0.2) {
        const gRatio = (ratio - 0.08) / 0.12;
        lx = (gRatio - 0.5) * 4.6;
        ly = -3.2 + Math.cos((gRatio - 0.5) * Math.PI) * 0.35;
        lz = Math.sin(i * 1.7) * 0.35;
      } else {
        const bRatio = (ratio - 0.2) / 0.8;
        const width = (1.0 - Math.pow(bRatio, 1.4)) * 1.15;
        const side = i % 2 === 0 ? 1 : -1;
        lx = side * width * (0.25 + 0.75 * seed);
        ly = -2.9 + bRatio * 10.5;
        lz = (seed - 0.5) * 0.45 * (1.0 - bRatio * 0.6);
      }

      const cosS = Math.cos(sway);
      const sinS = Math.sin(sway);
      const bladeScale = dualActive ? 0.78 : 1.0;
      out.tx = handX * 0.75 + (lx * cosS - ly * sinS) * bladeScale * exprRadius;
      out.ty = handY * 0.75 + (lx * sinS + ly * cosS) * bladeScale * exprRadius;
      out.tz = handZ * 0.6 + lz;

      out.dx = -sinS;
      out.dy = cosS;
      out.dz = 0;
      out.orientWeight = 0.98;
      break;
    }

    case 'TORNADO_PILLAR': {
      const heightRatio = ratio;
      const y = -5.5 + heightRatio * 11.5;
      const radius = (0.6 + Math.pow(heightRatio, 1.35) * 4.2 + seed * 0.35) * (dualActive ? 0.74 : 1.0) * exprRadius;
      const spinSpeed = 3.8 - heightRatio * 1.4;
      const angle = heightRatio * Math.PI * 10.0 - t * spinSpeed + seed * 1.2;

      const tx = Math.cos(angle) * radius;
      const tz = Math.sin(angle) * radius;

      out.tx = handX * 0.65 + tx;
      out.ty = handY * 0.4 + y;
      out.tz = handZ * 0.5 + tz;

      out.dx = -Math.sin(angle) * radius;
      out.dy = 2.6;
      out.dz = Math.cos(angle) * radius;
      out.orientWeight = 0.92;
      break;
    }

    case 'BAGUA_DOME': {
      const ringCount = 4;
      const ringIdx = i % ringCount;
      const ringRatio = (ringIdx + 0.45) / ringCount;
      const spinDir = ringIdx % 2 === 0 ? 1 : -1;
      const spinSpeed = (0.7 + (ringCount - ringIdx) * 0.28) * spinDir;
      const theta = ratio * Math.PI * 2 * 13 + t * spinSpeed;
      const phi = ringRatio * (Math.PI * 0.48);
      const radius = (5.4 + Math.sin(t * 2.0 + ringIdx) * 0.18) * (dualActive ? 0.75 : 1.0) * exprRadius;

      const sinPhi = Math.sin(phi);
      const lx = Math.cos(theta) * sinPhi * radius;
      const ly = Math.sin(theta) * sinPhi * radius;
      const lz = Math.cos(phi) * radius - 1.2;

      out.tx = handX * 0.65 + lx;
      out.ty = handY * 0.65 + ly;
      out.tz = handZ * 0.5 + lz;

      out.dx = lx;
      out.dy = ly;
      out.dz = lz + 1.2;
      out.orientWeight = 0.95;
      break;
    }

    case 'LOTUS_ORBIT': {
      const orbitCount = 6;
      const orbitIdx = i % orbitCount;
      const orbitPhase = (orbitIdx / orbitCount) * Math.PI * 2;
      const ringRadius = (2.6 + (orbitIdx % 3) * 1.1) * (dualActive ? 0.76 : 1.0) * exprRadius;
      const angle = ratio * Math.PI * 2 * 11 + t * (1.2 + orbitIdx * 0.22) * (orbitIdx % 2 === 0 ? 1 : -1);

      const cx = Math.cos(angle) * ringRadius;
      const cy = Math.sin(angle) * ringRadius;

      const tx0 = -Math.sin(angle);
      const ty0 = Math.cos(angle);

      const tiltX = orbitPhase + t * 0.35;
      const tiltY = orbitPhase * 0.7 - t * 0.25;
      const cosX = Math.cos(tiltX);
      const sinX = Math.sin(tiltX);
      const cosY = Math.cos(tiltY);
      const sinY = Math.sin(tiltY);

      const y1 = cy * cosX;
      const z1 = cy * sinX;
      const rx = cx * cosY + z1 * sinY;
      const ry = y1;
      const rz = -cx * sinY + z1 * cosY;

      const dy1 = ty0 * cosX;
      const dz1 = ty0 * sinX;
      const rdx = tx0 * cosY + dz1 * sinY;
      const rdy = dy1;
      const rdz = -tx0 * sinY + dz1 * cosY;

      out.tx = handX * 0.65 + rx;
      out.ty = handY * 0.65 + ry;
      out.tz = handZ * 0.5 + rz;

      out.dx = rdx;
      out.dy = rdy;
      out.dz = rdz;
      out.orientWeight = 0.9;
      break;
    }

    case 'PHOENIX_WINGS': {
      const side = i % 2 === 0 ? 1 : -1;
      const span = Math.pow(ratio, 0.78);
      const featherLayer = (i % 5) / 4;
      const flap = Math.sin(t * 2.3 - span * 2.2) * (0.55 + span * 1.35);
      const wingSpan = (dualActive ? 0.72 + swarmState.dualHandSpan * 0.65 : 1.0) * exprRadius;

      const wx = side * (1.1 + span * 8.6) * wingSpan;
      const arch = Math.sin(span * Math.PI * 0.88) * 3.8 - featherLayer * (1.2 + span * 2.1);
      const wy = (arch + flap * 0.85 - 0.6) * wingSpan;
      const wz = -Math.abs(span) * 1.8 - featherLayer * 0.65 + (seed - 0.5) * 0.45;

      out.tx = primaryX * 0.75 + wx;
      out.ty = primaryY * 0.75 + wy;
      out.tz = primaryZ * 0.5 + wz;

      out.dx = side * (0.85 + span * 0.4);
      out.dy = 0.35 - featherLayer * 0.55 + flap * 0.15;
      out.dz = -0.25;
      out.orientWeight = 0.92;
      break;
    }

    case 'GALAXY_SPIRAL': {
      const arm = i % 2;
      const armOffset = arm * Math.PI;
      const r = (0.45 + Math.pow(ratio, 0.72) * 8.2) * (dualActive ? 0.78 : 1.0) * exprRadius;
      const twist = r * 0.85;
      const spin = t * 1.35;
      const scatter = (seed - 0.5) * (0.45 + r * 0.14);
      const theta = armOffset + twist - spin + scatter * 0.35;

      const gx = Math.cos(theta) * r;
      const gz = Math.sin(theta) * r;
      const gy = (seed - 0.5) * (0.9 * (1.0 - ratio * 0.55));

      const tilt = 0.5;
      const cosT = Math.cos(tilt);
      const sinT = Math.sin(tilt);
      const ty = gy * cosT - gz * sinT;
      const tz = gy * sinT + gz * cosT;

      const tx0 = -Math.sin(theta);
      const tz0 = Math.cos(theta);
      const rdy = -tz0 * sinT;
      const rdz = tz0 * cosT;

      out.tx = handX * 0.55 + gx;
      out.ty = handY * 0.55 + ty;
      out.tz = handZ * 0.45 + tz;

      out.dx = tx0;
      out.dy = rdy;
      out.dz = rdz;
      out.orientWeight = 0.88;
      break;
    }

    case 'SUPERNOVA_PORTAL': {
      // Quantum Wormhole Portal: massive spinning dimensional spark ring + inward/outward vortex funnel
      const layer = i % 3;
      const ringR = (3.6 + layer * 1.55 + (seed - 0.5) * 0.5) * (dualActive ? 0.78 : 1.0) * exprRadius;
      const spinDir = layer === 1 ? -1 : 1;
      const theta = ratio * Math.PI * 2 * 14 + t * (2.6 + layer * 0.5) * spinDir;
      const funnelZ = (layer - 1) * 1.45 + Math.sin(theta * 3.0 + t * 2.0) * 0.45;

      out.tx = handX * 0.55 + Math.cos(theta) * ringR;
      out.ty = handY * 0.55 + Math.sin(theta) * ringR;
      out.tz = handZ * 0.45 + funnelZ;

      // Tangential spark-sling angle
      out.dx = -Math.sin(theta) * spinDir + Math.cos(theta) * 0.35;
      out.dy = Math.cos(theta) * spinDir + Math.sin(theta) * 0.35;
      out.dz = 0.25;
      out.orientWeight = 0.93;
      break;
    }

    case 'INFINITY_HELIX': {
      // Cosmic Neural DNA Helix: dual counter-twisted strands + cross-bridge rungs
      const isRung = i % 7 === 0;
      const along = (ratio - 0.5) * 16.5;
      const twist = along * 0.95 - t * 2.2;
      const radius = 2.6 * (dualActive ? 0.78 : 1.0) * exprRadius;

      let hx = along;
      let hy = 0;
      let hz = 0;

      if (isRung) {
        const rungPos = (seed - 0.5) * 2.0;
        hy = Math.sin(twist) * radius * rungPos;
        hz = Math.cos(twist) * radius * rungPos;
        out.dx = 0;
        out.dy = Math.sin(twist);
        out.dz = Math.cos(twist);
      } else {
        const strand = i % 2 === 0 ? 0 : Math.PI;
        hy = Math.sin(twist + strand) * radius + (seed - 0.5) * 0.25;
        hz = Math.cos(twist + strand) * radius + (seed - 0.5) * 0.25;
        out.dx = 1.0;
        out.dy = Math.cos(twist + strand) * 0.85;
        out.dz = -Math.sin(twist + strand) * 0.85;
      }

      // Tilt diagonally ~20 deg for epic cinematic framing
      const tilt = 0.34;
      const cosT = Math.cos(tilt);
      const sinT = Math.sin(tilt);
      out.tx = handX * 0.4 + hx * cosT - hy * sinT;
      out.ty = handY * 0.4 + hx * sinT + hy * cosT;
      out.tz = handZ * 0.4 + hz;
      out.orientWeight = 0.9;
      break;
    }
  }

  if (swarmState.lockMode) {
    const cx = handX * 0.7;
    const cy = handY * 0.7;
    const cz = handZ * 0.55;
    const totalScale = swarmState.lockScale * (0.7 + 0.3 * swarmState.lockGap);
    out.tx = cx + (out.tx - cx) * totalScale;
    out.ty = cy + (out.ty - cy) * totalScale;
    out.tz = cz + (out.tz - cz) * totalScale;
  }
}
