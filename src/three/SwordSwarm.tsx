import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { MAX_SWORDS, notifySwarmUI, swarmState } from '../state/swarmStore';
import { QI_THEMES } from '../state/themes';
import { createSwordGeometry } from './swordGeometry';
import { createSwordShaderMaterial } from './shaders/swordShader';
import { computeFormationTarget, FormationTarget, writeSwordMatrix } from './formations';
import { qiAudio } from '../audio/qiAudio';

const TRAIL_LEN = 32;
const PROX_CLOSE = 1.75;
const PROX_CLOSE_SQ = PROX_CLOSE * PROX_CLOSE;

export function SwordSwarm() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const { viewport, pointer } = useThree();

  const geometry = useMemo(() => {
    const geo = createSwordGeometry();
    const seeds = new Float32Array(MAX_SWORDS);
    const close = new Float32Array(MAX_SWORDS);
    for (let i = 0; i < MAX_SWORDS; i++) {
      seeds[i] = Math.random();
      close[i] = 0;
    }
    geo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seeds, 1));
    geo.setAttribute('aClose', new THREE.InstancedBufferAttribute(close, 1));
    return geo;
  }, []);

  const closeAttr = geometry.getAttribute('aClose') as THREE.InstancedBufferAttribute;
  const material = useMemo(() => createSwordShaderMaterial(), []);

  const sim = useMemo(() => {
    const pos = new Float32Array(MAX_SWORDS * 3);
    const vel = new Float32Array(MAX_SWORDS * 3);
    const dir = new Float32Array(MAX_SWORDS * 3);
    const seeds = new Float32Array(MAX_SWORDS);

    for (let i = 0; i < MAX_SWORDS; i++) {
      const r = 2 + Math.random() * 11;
      const a = Math.random() * Math.PI * 2;
      const z = (Math.random() - 0.5) * 6;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = Math.sin(a) * r;
      pos[i * 3 + 2] = z;

      dir[i * 3] = Math.cos(a);
      dir[i * 3 + 1] = Math.sin(a);
      dir[i * 3 + 2] = 0;

      seeds[i] = (geometry.getAttribute('aSeed') as THREE.InstancedBufferAttribute).array[i];
    }

    return {
      pos,
      vel,
      dir,
      seeds,
      trailX: new Float32Array(TRAIL_LEN),
      trailY: new Float32Array(TRAIL_LEN),
      trailZ: new Float32Array(TRAIL_LEN),
      targetOut: { tx: 0, ty: 0, tz: 0, dx: 0, dy: 1, dz: 0, orientWeight: 0.5 } as FormationTarget,
      fpsFrames: 0,
      fpsTimer: 0,
      lowFpsStreak: 0,
      highFpsStreak: 0,
      frameCount: 0,
      trailTimer: 0,
      lastMode: swarmState.mode,
      prevTargetX: 0,
      prevTargetY: 0,
    };
  }, [geometry]);

  useFrame((state, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const dt = Math.min(delta, 0.04);
    const time = state.clock.elapsedTime;
    const count = Math.min(swarmState.swordCount, MAX_SWORDS);
    mesh.count = count;

    const theme = QI_THEMES[swarmState.themeId];
    material.uniforms.uPrimary.value.setRGB(...theme.primaryRgb);
    material.uniforms.uSecondary.value.setRGB(...theme.secondaryRgb);
    material.uniforms.uHot.value.setRGB(...theme.hotRgb);

    if (swarmState.handDetected) {
      const handLerp = 1 - Math.exp(-22.0 * dt);
      swarmState.targetX += (swarmState.rawTargetX - swarmState.targetX) * handLerp;
      swarmState.targetY += (swarmState.rawTargetY - swarmState.targetY) * handLerp;
      swarmState.targetZ += (swarmState.rawTargetZ - swarmState.targetZ) * handLerp;
      if (swarmState.secondHandDetected) {
        swarmState.secondHandX += (swarmState.rawSecondX - swarmState.secondHandX) * handLerp;
        swarmState.secondHandY += (swarmState.rawSecondY - swarmState.secondHandY) * handLerp;
        swarmState.secondHandZ += (swarmState.rawSecondZ - swarmState.secondHandZ) * handLerp;
      }
    } else {
      const screenX = pointer.x * viewport.width * 0.45;
      const screenY = pointer.y * viewport.height * 0.45;
      const worldX = swarmState.camRightX * screenX + swarmState.camUpX * screenY;
      const worldY = swarmState.camRightY * screenX + swarmState.camUpY * screenY;
      const worldZ = swarmState.camRightZ * screenX + swarmState.camUpZ * screenY;
      const lerpAlpha = 1 - Math.exp(-8.0 * dt);
      swarmState.targetX += (worldX - swarmState.targetX) * lerpAlpha;
      swarmState.targetY += (worldY - swarmState.targetY) * lerpAlpha;
      swarmState.targetZ += (worldZ - swarmState.targetZ) * lerpAlpha;
    }

    const dxTarget = swarmState.targetX - sim.prevTargetX;
    const dyTarget = swarmState.targetY - sim.prevTargetY;
    swarmState.handVelocity = Math.hypot(dxTarget, dyTarget) / Math.max(dt, 0.005);
    sim.prevTargetX = swarmState.targetX;
    sim.prevTargetY = swarmState.targetY;

    sim.trailTimer += dt;
    if (sim.trailTimer >= 0.016) {
      sim.trailTimer = 0;
      for (let t = TRAIL_LEN - 1; t > 0; t--) {
        sim.trailX[t] = sim.trailX[t - 1];
        sim.trailY[t] = sim.trailY[t - 1];
        sim.trailZ[t] = sim.trailZ[t - 1];
      }
      sim.trailX[0] = swarmState.targetX;
      sim.trailY[0] = swarmState.targetY;
      sim.trailZ[0] = swarmState.targetZ;
    }

    if (sim.lastMode !== swarmState.mode) {
      sim.lastMode = swarmState.mode;
      qiAudio.playTransitionChime(swarmState.mode);
      // Graceful spiral swirl transition instead of jarring explosion
      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        const px = sim.pos[i3];
        const py = sim.pos[i3 + 1];
        sim.vel[i3] += -py * 0.35 + (sim.seeds[i] - 0.5) * 1.4;
        sim.vel[i3 + 1] += px * 0.35 + 0.5;
        sim.vel[i3 + 2] += (sim.seeds[i] - 0.5) * 1.2;
      }
    }

    if (swarmState.shimmerTimer > 0) {
      swarmState.shimmerTimer = Math.max(0, swarmState.shimmerTimer - dt * 1.6);
    }

    material.uniforms.uTime.value = time;
    material.uniforms.uShimmer.value = swarmState.shimmerTimer;
    material.uniforms.uGlowBoost.value = swarmState.lowPowerActive ? 1.42 : 1.0;
    material.uniforms.uExpression.value = THREE.MathUtils.lerp(
      material.uniforms.uExpression.value,
      swarmState.expressionIntensity + (swarmState.secondHandDetected ? 0.2 : 0),
      1 - Math.exp(-6 * dt)
    );

    const { pos, vel, dir, seeds, trailX, trailY, trailZ, targetOut } = sim;
    const mode = swarmState.mode;
    const stiffness =
      mode === 'SWORD_FOLLOW'
        ? 28.0
        : mode === 'FIST_VORTEX'
          ? 30.0
          : mode === 'SOVEREIGN_BLADE'
            ? 32.0
            : mode === 'MOHIT_SEAL'
              ? 28.0
              : 22.0;
    const damping = Math.exp(-(mode === 'SWORD_FOLLOW' ? 5.2 : 6.2) * dt);
    const orientLerp = 1 - Math.exp(-16.0 * dt);

    const matrixArray = mesh.instanceMatrix.array as Float32Array;
    const hx = swarmState.targetX;
    const hy = swarmState.targetY;
    const hz = swarmState.targetZ;
    let speedSum = 0;

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const seed = seeds[i];

      computeFormationTarget(
        mode,
        i,
        count,
        time,
        seed,
        hx,
        hy,
        hz,
        trailX,
        trailY,
        trailZ,
        TRAIL_LEN,
        targetOut
      );

      let px = pos[i3];
      let py = pos[i3 + 1];
      let pz = pos[i3 + 2];

      const curlScale = mode === 'MOHIT_SEAL' ? 0.25 : 0.95;
      const curlX = Math.sin(py * 0.45 + time * 1.6 + seed * 6.0) * 1.3 * curlScale;
      const curlY = Math.cos(px * 0.45 - time * 1.4 + seed * 6.0) * 1.3 * curlScale;
      const curlZ = Math.sin((px + py) * 0.35 + time * 1.2) * 0.85 * curlScale;

      const ax = (targetOut.tx - px) * stiffness + curlX;
      const ay = (targetOut.ty - py) * stiffness + curlY;
      const az = (targetOut.tz - pz) * stiffness + curlZ;

      const vx = (vel[i3] + ax * dt) * damping;
      const vy = (vel[i3 + 1] + ay * dt) * damping;
      const vz = (vel[i3 + 2] + az * dt) * damping;

      px += vx * dt;
      py += vy * dt;
      pz += vz * dt;

      pos[i3] = px;
      pos[i3 + 1] = py;
      pos[i3 + 2] = pz;
      vel[i3] = vx;
      vel[i3 + 1] = vy;
      vel[i3 + 2] = vz;

      const speed = Math.hypot(vx, vy, vz);
      speedSum += speed;
      let vdx = targetOut.dx;
      let vdy = targetOut.dy;
      let vdz = targetOut.dz;
      if (speed > 0.2) {
        const invS = 1 / speed;
        vdx = vx * invS;
        vdy = vy * invS;
        vdz = vz * invS;
      }

      const w = targetOut.orientWeight;
      const desiredDx = vdx * (1 - w) + targetOut.dx * w;
      const desiredDy = vdy * (1 - w) + targetOut.dy * w;
      const desiredDz = vdz * (1 - w) + targetOut.dz * w;

      let cdx = dir[i3] + (desiredDx - dir[i3]) * orientLerp;
      let cdy = dir[i3 + 1] + (desiredDy - dir[i3 + 1]) * orientLerp;
      let cdz = dir[i3 + 2] + (desiredDz - dir[i3 + 2]) * orientLerp;
      const dLen = Math.hypot(cdx, cdy, cdz) || 1;
      cdx /= dLen;
      cdy /= dLen;
      cdz /= dLen;

      dir[i3] = cdx;
      dir[i3 + 1] = cdy;
      dir[i3 + 2] = cdz;

      const modeScaleBoost =
        mode === 'SWORD_ARRAY' ? 1.38 : mode === 'MOHIT_SEAL' ? 0.76 : 0.96;
      const scaleBase = (0.52 + seed * 0.28) * modeScaleBoost;
      writeSwordMatrix(
        matrixArray,
        i,
        px,
        py,
        pz,
        cdx,
        cdy,
        cdz,
        scaleBase * 0.85,
        scaleBase,
        scaleBase * 0.85
      );
    }

    mesh.instanceMatrix.needsUpdate = true;

    // O(n) 8-sample proximity glow (every 3rd frame; skipped in low-power/eco mode)
    sim.frameCount += 1;
    if (!swarmState.lowPowerActive && sim.frameCount % 3 === 0) {
      const closeArray = closeAttr.array as Float32Array;
      const stride = Math.max(1, Math.floor(count / 8));
      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        const px = pos[i3];
        const py = pos[i3 + 1];
        const pz = pos[i3 + 2];
        let minDistSq = PROX_CLOSE_SQ;
        for (let k = 1; k <= 8; k++) {
          const j = (i + k * stride) % count;
          if (i === j) continue;
          const j3 = j * 3;
          const dx = px - pos[j3];
          const dy = py - pos[j3 + 1];
          const dz = pz - pos[j3 + 2];
          const d = dx * dx + dy * dy + dz * dz;
          if (d < minDistSq) minDistSq = d;
        }
        closeArray[i] = 1.0 - minDistSq / PROX_CLOSE_SQ;
      }
      closeAttr.needsUpdate = true;
    }

    const avgSpeed = count > 0 ? speedSum / count : 0;
    swarmState.avgSpeed = avgSpeed;
    if (avgSpeed > 1.0) {
      swarmState.qiScore += dt * Math.min(avgSpeed * 0.14, 3.0);
    }
    qiAudio.update(avgSpeed);

    sim.fpsFrames += 1;
    sim.fpsTimer += delta;
    if (sim.fpsTimer >= 0.5) {
      const measuredFps = Math.round(sim.fpsFrames / sim.fpsTimer);
      swarmState.fps = measuredFps;
      sim.fpsFrames = 0;
      sim.fpsTimer = 0;

      // Auto-adaptive FPS governor: step down to low-power rendering on low-end GPUs
      if (swarmState.qualityMode === 'auto') {
        if (measuredFps < 30) {
          sim.lowFpsStreak += 1;
          sim.highFpsStreak = 0;
          if (sim.lowFpsStreak >= 2 && !swarmState.lowPowerActive) {
            swarmState.lowPowerActive = true;
            if (swarmState.swordCount > 550) {
              swarmState.swordCount = 550;
            }
          }
        } else if (measuredFps >= 54) {
          sim.highFpsStreak += 1;
          sim.lowFpsStreak = 0;
          if (sim.highFpsStreak >= 6 && swarmState.lowPowerActive) {
            swarmState.lowPowerActive = false;
          }
        } else {
          sim.lowFpsStreak = 0;
          sim.highFpsStreak = 0;
        }
      }
      notifySwarmUI();
    }
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, material, MAX_SWORDS]}
      frustumCulled={false}
    />
  );
}
