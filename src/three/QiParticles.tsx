import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { swarmState } from '../state/swarmStore';
import { QI_THEMES } from '../state/themes';

const PARTICLE_COUNT = 280;

export function QiParticles() {
  const pointsRef = useRef<THREE.Points>(null);
  const frameRef = useRef(0);

  const sim = useMemo(() => {
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const angles = new Float32Array(PARTICLE_COUNT);
    const radii = new Float32Array(PARTICLE_COUNT);
    const speeds = new Float32Array(PARTICLE_COUNT);
    const heights = new Float32Array(PARTICLE_COUNT);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      angles[i] = Math.random() * Math.PI * 2;
      radii[i] = 1.8 + Math.random() * 9.5;
      speeds[i] = (0.35 + Math.random() * 0.85) * (Math.random() > 0.5 ? 1 : -1);
      heights[i] = (Math.random() - 0.5) * 9.0;
    }

    return { positions, angles, radii, speeds, heights };
  }, []);

  useFrame((state, delta) => {
    const pts = pointsRef.current;
    if (!pts) return;
    frameRef.current += 1;
    const lowPower = swarmState.lowPowerActive;
    pts.geometry.setDrawRange(0, lowPower ? 120 : PARTICLE_COUNT);
    if (lowPower && frameRef.current % 2 !== 0) return;

    const dt = Math.min(delta, 0.05) * (lowPower ? 2 : 1);
    const t = state.clock.elapsedTime;
    const shimmer = swarmState.shimmerTimer;
    const theme = QI_THEMES[swarmState.themeId];

    const mat = pts.material as THREE.PointsMaterial;
    mat.color.set(theme.primaryHex);
    mat.opacity = 0.38 + Math.min(0.3, shimmer * 0.35);

    const posAttr = pts.geometry.getAttribute('position') as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;
    const cx = swarmState.targetX * 0.35;
    const cy = swarmState.targetY * 0.35;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      sim.angles[i] += dt * sim.speeds[i];
      const r = sim.radii[i];
      const a = sim.angles[i];
      arr[i * 3] = cx + Math.cos(a) * r;
      arr[i * 3 + 1] = cy + sim.heights[i] + Math.sin(t * 1.3 + i) * 0.4;
      arr[i * 3 + 2] = Math.sin(a) * r * 0.65 - 1.0;
    }
    posAttr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[sim.positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.13}
        color="#10b981"
        transparent
        opacity={0.42}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}
