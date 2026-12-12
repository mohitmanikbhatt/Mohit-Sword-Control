import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { swarmState } from '../state/swarmStore';
import { QI_THEMES } from '../state/themes';

export function TargetCursor() {
  const ringRef = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const opacityRef = useRef(0);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const shouldShow = swarmState.handDetected || swarmState.mode === 'SWORD_FOLLOW';
    opacityRef.current = THREE.MathUtils.lerp(
      opacityRef.current,
      shouldShow ? 0.78 : 0,
      1 - Math.exp(-8 * dt)
    );

    const t = state.clock.elapsedTime;
    const pulse = 1 + Math.sin(t * 5.0) * 0.12;
    const theme = QI_THEMES[swarmState.themeId];

    if (ringRef.current) {
      ringRef.current.visible = opacityRef.current > 0.02;
      ringRef.current.position.set(swarmState.targetX, swarmState.targetY, swarmState.targetZ);
      ringRef.current.rotation.z = t * 1.8;
      ringRef.current.scale.setScalar(pulse);
      const mat = ringRef.current.material as THREE.MeshBasicMaterial;
      mat.color.set(theme.secondaryHex);
      mat.opacity = opacityRef.current * 0.68;
    }

    if (coreRef.current) {
      coreRef.current.visible = opacityRef.current > 0.02;
      coreRef.current.position.set(swarmState.targetX, swarmState.targetY, swarmState.targetZ);
      const mat = coreRef.current.material as THREE.MeshBasicMaterial;
      mat.color.set(theme.primaryHex);
      mat.opacity = opacityRef.current * 0.85;
    }
  });

  return (
    <group>
      <mesh ref={ringRef}>
        <ringGeometry args={[0.32, 0.4, 32]} />
        <meshBasicMaterial
          color="#fbbf24"
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh ref={coreRef}>
        <circleGeometry args={[0.1, 20]} />
        <meshBasicMaterial
          color="#34d399"
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}
