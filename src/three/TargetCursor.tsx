import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { swarmState } from '../state/swarmStore';
import { QI_THEMES } from '../state/themes';

const TETHER_POINTS = 28;

export function TargetCursor() {
  const ring1Ref = useRef<THREE.Mesh>(null);
  const seg1Ref = useRef<THREE.Mesh>(null);
  const core1Ref = useRef<THREE.Mesh>(null);

  const ring2Ref = useRef<THREE.Mesh>(null);
  const seg2Ref = useRef<THREE.Mesh>(null);
  const core2Ref = useRef<THREE.Mesh>(null);

  const opacity1Ref = useRef(0);
  const opacity2Ref = useRef(0);

  const tetherObj = useMemo(() => {
    const positions = new Float32Array(TETHER_POINTS * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.LineBasicMaterial({
      color: '#22d3ee',
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    return { line: new THREE.Line(geo, mat), positions, geo, mat };
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const camQuat = state.camera.quaternion;
    const theme = QI_THEMES[swarmState.themeId];
    const exprBoost = 1 + swarmState.expressionIntensity * 0.25;

    const show1 = swarmState.handDetected || swarmState.mode === 'SWORD_FOLLOW';
    opacity1Ref.current = THREE.MathUtils.lerp(
      opacity1Ref.current,
      show1 ? 0.85 : 0,
      1 - Math.exp(-9 * dt)
    );

    const show2 = swarmState.secondHandDetected || (swarmState.doubleHandMode && show1);
    const h2x = swarmState.secondHandDetected ? swarmState.secondHandX : -swarmState.targetX;
    const h2y = swarmState.secondHandDetected ? swarmState.secondHandY : swarmState.targetY;
    const h2z = swarmState.secondHandDetected ? swarmState.secondHandZ : swarmState.targetZ;

    opacity2Ref.current = THREE.MathUtils.lerp(
      opacity2Ref.current,
      show2 ? 0.85 : 0,
      1 - Math.exp(-9 * dt)
    );

    const pulse = (1 + Math.sin(t * 5.0) * 0.1) * exprBoost;

    if (ring1Ref.current && seg1Ref.current && core1Ref.current) {
      const vis1 = opacity1Ref.current > 0.02;
      ring1Ref.current.visible = vis1;
      seg1Ref.current.visible = vis1;
      core1Ref.current.visible = vis1;

      ring1Ref.current.position.set(swarmState.targetX, swarmState.targetY, swarmState.targetZ);
      ring1Ref.current.quaternion.copy(camQuat);
      ring1Ref.current.rotateZ(t * 1.9);
      ring1Ref.current.scale.setScalar(pulse);
      (ring1Ref.current.material as THREE.MeshBasicMaterial).color.set(theme.secondaryHex);
      (ring1Ref.current.material as THREE.MeshBasicMaterial).opacity = opacity1Ref.current * 0.72;

      seg1Ref.current.position.copy(ring1Ref.current.position);
      seg1Ref.current.quaternion.copy(camQuat);
      seg1Ref.current.rotateZ(-t * 2.6);
      seg1Ref.current.scale.setScalar(pulse * 1.32);
      (seg1Ref.current.material as THREE.MeshBasicMaterial).color.set(theme.primaryHex);
      (seg1Ref.current.material as THREE.MeshBasicMaterial).opacity = opacity1Ref.current * 0.45;

      core1Ref.current.position.copy(ring1Ref.current.position);
      core1Ref.current.quaternion.copy(camQuat);
      (core1Ref.current.material as THREE.MeshBasicMaterial).color.set(theme.primaryHex);
      (core1Ref.current.material as THREE.MeshBasicMaterial).opacity = opacity1Ref.current * 0.9;
    }

    if (ring2Ref.current && seg2Ref.current && core2Ref.current) {
      const vis2 = opacity2Ref.current > 0.02;
      ring2Ref.current.visible = vis2;
      seg2Ref.current.visible = vis2;
      core2Ref.current.visible = vis2;

      ring2Ref.current.position.set(h2x, h2y, h2z);
      ring2Ref.current.quaternion.copy(camQuat);
      ring2Ref.current.rotateZ(-t * 1.9);
      ring2Ref.current.scale.setScalar(pulse);
      (ring2Ref.current.material as THREE.MeshBasicMaterial).color.set(theme.primaryHex);
      (ring2Ref.current.material as THREE.MeshBasicMaterial).opacity = opacity2Ref.current * 0.72;

      seg2Ref.current.position.copy(ring2Ref.current.position);
      seg2Ref.current.quaternion.copy(camQuat);
      seg2Ref.current.rotateZ(t * 2.6);
      seg2Ref.current.scale.setScalar(pulse * 1.32);
      (seg2Ref.current.material as THREE.MeshBasicMaterial).color.set(theme.secondaryHex);
      (seg2Ref.current.material as THREE.MeshBasicMaterial).opacity = opacity2Ref.current * 0.45;

      core2Ref.current.position.copy(ring2Ref.current.position);
      core2Ref.current.quaternion.copy(camQuat);
      (core2Ref.current.material as THREE.MeshBasicMaterial).color.set(theme.secondaryHex);
      (core2Ref.current.material as THREE.MeshBasicMaterial).opacity = opacity2Ref.current * 0.9;
    }

    // Quantum Dual-Hand Energy Arc connecting Hand 1 and Hand 2
    const showTether = show1 && show2 && opacity2Ref.current > 0.05;
    tetherObj.line.visible = showTether;
    if (showTether) {
      const arr = tetherObj.positions;
      const x1 = swarmState.targetX;
      const y1 = swarmState.targetY;
      const z1 = swarmState.targetZ;
      for (let i = 0; i < TETHER_POINTS; i++) {
        const u = i / (TETHER_POINTS - 1);
        const arc = Math.sin(u * Math.PI);
        const wave = Math.sin(u * 10.0 - t * 8.0) * 0.28 * arc;
        arr[i * 3] = x1 + (h2x - x1) * u;
        arr[i * 3 + 1] = y1 + (h2y - y1) * u + wave;
        arr[i * 3 + 2] = z1 + (h2z - z1) * u + Math.cos(u * 8.0 + t * 6.0) * 0.22 * arc;
      }
      (tetherObj.geo.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;
      tetherObj.mat.color.set(theme.hotHex);
      tetherObj.mat.opacity = Math.min(opacity1Ref.current, opacity2Ref.current) * 0.65;
    }
  });

  return (
    <group>
      {/* Hand 1 Holo-Reticle */}
      <mesh ref={ring1Ref}>
        <ringGeometry args={[0.3, 0.38, 32]} />
        <meshBasicMaterial color="#fbbf24" transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={seg1Ref}>
        <ringGeometry args={[0.46, 0.51, 6]} />
        <meshBasicMaterial color="#10b981" transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={core1Ref}>
        <circleGeometry args={[0.09, 20]} />
        <meshBasicMaterial color="#34d399" transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>

      {/* Hand 2 Holo-Reticle */}
      <mesh ref={ring2Ref}>
        <ringGeometry args={[0.3, 0.38, 32]} />
        <meshBasicMaterial color="#10b981" transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={seg2Ref}>
        <ringGeometry args={[0.46, 0.51, 6]} />
        <meshBasicMaterial color="#fbbf24" transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={core2Ref}>
        <circleGeometry args={[0.09, 20]} />
        <meshBasicMaterial color="#fbbf24" transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>

      {/* Quantum Dual-Hand Energy Arc */}
      <primitive object={tetherObj.line} />
    </group>
  );
}
