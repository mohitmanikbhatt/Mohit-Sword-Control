import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { swarmState } from '../state/swarmStore';
import { QI_THEMES } from '../state/themes';

const BOLT_COUNT = 10;
const SEGMENTS_PER_BOLT = 12;
const TOTAL_VERTICES = BOLT_COUNT * SEGMENTS_PER_BOLT * 2;

/**
 * Crackling 3D Plasma Lightning Bolts linking the central Quantum Core,
 * Dual Hands, and orbiting nano-blade clusters (zero allocation inside useFrame).
 */
export function PlasmaArcs() {
  const matRef = useRef<THREE.LineBasicMaterial>(null);
  const frameRef = useRef(0);

  const { geometry, positions } = useMemo(() => {
    const pos = new Float32Array(TOTAL_VERTICES * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return { geometry: geo, positions: pos };
  }, []);

  useFrame((state) => {
    frameRef.current += 1;
    if (swarmState.lowPowerActive && frameRef.current % 2 !== 0) return;
    const t = state.clock.elapsedTime;
    const theme = QI_THEMES[swarmState.themeId];
    const hasDual = swarmState.secondHandDetected || swarmState.doubleHandMode;
    const energy =
      (swarmState.overdriveMode ? 1.0 : 0.25) +
      (swarmState.housePartyMode ? 0.35 : 0) +
      (hasDual ? 0.35 : 0) +
      swarmState.expressionIntensity * 0.4;

    if (matRef.current) {
      matRef.current.color.set(swarmState.overdriveMode ? theme.hotHex : theme.primaryHex);
      matRef.current.opacity = Math.min(0.88, 0.22 + energy * 0.55);
    }

    const cx = swarmState.targetX * 0.45;
    const cy = swarmState.targetY * 0.45;
    const cz = swarmState.targetZ * 0.4;

    const h2x = swarmState.secondHandDetected ? swarmState.secondHandX : -swarmState.targetX;
    const h2y = swarmState.secondHandDetected ? swarmState.secondHandY : swarmState.targetY;
    const h2z = swarmState.secondHandDetected ? swarmState.secondHandZ : swarmState.targetZ;

    let ptr = 0;
    for (let b = 0; b < BOLT_COUNT; b++) {
      let sx = cx;
      let sy = cy;
      let sz = cz;
      let ex = cx;
      let ey = cy;
      let ez = cz;

      if (hasDual && b < 4) {
        // Direct high-voltage lightning between Hand 1 and Hand 2
        sx = swarmState.targetX;
        sy = swarmState.targetY;
        sz = swarmState.targetZ;
        ex = h2x;
        ey = h2y;
        ez = h2z;
      } else {
        // Radial plasma discharges snapping out from core into the blade swarm
        const angle = (b / BOLT_COUNT) * Math.PI * 2 + t * (1.2 + (b % 3) * 0.4);
        const reach = (swarmState.overdriveMode ? 7.2 : 4.4) + Math.sin(t * 5.0 + b) * 1.4;
        ex = cx + Math.cos(angle) * reach;
        ey = cy + Math.sin(angle * 1.15) * reach * 0.85;
        ez = cz + Math.sin(angle * 2.0 + t * 2.0) * 2.2;
      }

      const jagged = swarmState.overdriveMode ? 0.65 : 0.38;
      let px = sx;
      let py = sy;
      let pz = sz;

      for (let s = 1; s <= SEGMENTS_PER_BOLT; s++) {
        const u = s / SEGMENTS_PER_BOLT;
        const env = Math.sin(u * Math.PI);
        const nx =
          s === SEGMENTS_PER_BOLT
            ? ex
            : sx + (ex - sx) * u + Math.sin(t * 28.0 + b * 7.1 + s * 3.7) * jagged * env;
        const ny =
          s === SEGMENTS_PER_BOLT
            ? ey
            : sy + (ey - sy) * u + Math.cos(t * 25.0 + b * 5.3 + s * 4.1) * jagged * env;
        const nz =
          s === SEGMENTS_PER_BOLT
            ? ez
            : sz + (ez - sz) * u + Math.sin(t * 31.0 + b * 2.9 + s * 5.3) * jagged * env;

        positions[ptr++] = px;
        positions[ptr++] = py;
        positions[ptr++] = pz;
        positions[ptr++] = nx;
        positions[ptr++] = ny;
        positions[ptr++] = nz;

        px = nx;
        py = ny;
        pz = nz;
      }
    }

    (geometry.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;
  });

  return (
    <lineSegments geometry={geometry}>
      <lineBasicMaterial
        ref={matRef}
        color="#00e5ff"
        transparent
        opacity={0.45}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </lineSegments>
  );
}
