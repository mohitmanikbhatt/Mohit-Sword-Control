import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { swarmState } from '../state/swarmStore';
import { QI_THEMES } from '../state/themes';

const STAR_COUNT = 2000;

export function Starfield() {
  const pointsRef = useRef<THREE.Points>(null);
  const targetColorRef = useRef(new THREE.Color('#ffffff'));

  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(STAR_COUNT * 3);
    const col = new Float32Array(STAR_COUNT * 3);

    for (let i = 0; i < STAR_COUNT; i++) {
      const r = 28 + Math.random() * 58;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi) - 10;

      const tint = Math.random();
      if (tint > 0.75) {
        col[i * 3] = 1.0;
        col[i * 3 + 1] = 0.88;
        col[i * 3 + 2] = 0.55;
      } else if (tint > 0.45) {
        col[i * 3] = 0.45;
        col[i * 3 + 1] = 0.95;
        col[i * 3 + 2] = 0.78;
      } else {
        col[i * 3] = 0.82;
        col[i * 3 + 1] = 0.88;
        col[i * 3 + 2] = 0.98;
      }
    }

    return { positions: pos, colors: col };
  }, []);

  useFrame((_, delta) => {
    if (pointsRef.current) {
      const warpSpeed = swarmState.overdriveMode ? 0.16 : swarmState.housePartyMode ? 0.08 : 0.018;
      pointsRef.current.rotation.y += delta * warpSpeed;
      pointsRef.current.rotation.z += delta * (swarmState.overdriveMode ? 0.04 : 0.004);
      pointsRef.current.geometry.setDrawRange(0, swarmState.lowPowerActive ? 750 : STAR_COUNT);
      const mat = pointsRef.current.material as THREE.PointsMaterial;
      const theme = QI_THEMES[swarmState.themeId];
      targetColorRef.current.set(theme.hotHex);
      mat.color.lerp(targetColorRef.current, 0.06);
      mat.size = swarmState.overdriveMode ? 0.19 : 0.14;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.14}
        vertexColors
        transparent
        opacity={0.72}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}
