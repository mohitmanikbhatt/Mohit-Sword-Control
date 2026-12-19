import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { swarmState } from '../state/swarmStore';
import { QI_THEMES } from '../state/themes';

/**
 * Central 3D Stark Quantum Singularity & Gyroscope Rings
 * that breathes, spins, and intensifies with Overdrive, Expressions, and Formations.
 */
export function QuantumCore() {
  const groupRef = useRef<THREE.Group>(null);
  const sphereRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const ring3Ref = useRef<THREE.Mesh>(null);

  const coreMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPower: { value: 0.4 },
        uPrimary: { value: new THREE.Color('#00e5ff') },
        uSecondary: { value: new THREE.Color('#fbbf24') },
      },
      vertexShader: /* glsl */ `
        varying vec3 vNormal;
        varying vec3 vViewPos;
        varying vec3 vPos;
        void main() {
          vPos = position;
          vNormal = normalize(normalMatrix * normal);
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mv.xyz;
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform float uPower;
        uniform vec3 uPrimary;
        uniform vec3 uSecondary;
        varying vec3 vNormal;
        varying vec3 vViewPos;
        varying vec3 vPos;

        void main() {
          vec3 N = normalize(vNormal);
          vec3 V = normalize(vViewPos);
          float fresnel = pow(1.0 - max(0.0, dot(N, V)), 2.2);

          float swirl = 0.5 + 0.5 * sin(vPos.x * 6.0 + uTime * 4.5) * cos(vPos.y * 6.0 - uTime * 3.8);
          float bands = 0.5 + 0.5 * sin(vPos.z * 9.0 + uTime * 6.0);

          vec3 col = mix(uPrimary, uSecondary, fresnel * 0.65 + swirl * 0.35);
          col += vec3(1.0) * pow(fresnel, 3.0) * 0.55;

          float alpha = (0.14 + fresnel * 0.58 + bands * 0.14) * (0.45 + uPower * 0.75);
          gl_FragColor = vec4(col * (0.85 + uPower * 0.8), clamp(alpha, 0.0, 0.92));
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const theme = QI_THEMES[swarmState.themeId];

    const isCoreMode =
      swarmState.mode === 'ARC_REACTOR' ||
      swarmState.mode === 'STARK_ARMORY' ||
      swarmState.mode === 'SUPERNOVA_PORTAL' ||
      swarmState.mode === 'FIST_VORTEX' ||
      swarmState.mode === 'LOTUS_ORBIT';

    const targetPower =
      (swarmState.overdriveMode ? 1.0 : 0.28) +
      (swarmState.housePartyMode ? 0.45 : 0) +
      (isCoreMode ? 0.4 : 0) +
      swarmState.expressionIntensity * 0.45;

    coreMat.uniforms.uTime.value = t;
    coreMat.uniforms.uPower.value = THREE.MathUtils.lerp(
      coreMat.uniforms.uPower.value,
      Math.min(1.4, targetPower),
      1 - Math.exp(-5 * dt)
    );
    coreMat.uniforms.uPrimary.value.setRGB(...theme.primaryRgb);
    coreMat.uniforms.uSecondary.value.setRGB(...theme.secondaryRgb);

    if (groupRef.current) {
      const gx = swarmState.targetX * 0.45;
      const gy = swarmState.targetY * 0.45;
      const gz = swarmState.targetZ * 0.4;
      const posAlpha = 1 - Math.exp(-7 * dt);
      groupRef.current.position.x = THREE.MathUtils.lerp(groupRef.current.position.x, gx, posAlpha);
      groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, gy, posAlpha);
      groupRef.current.position.z = THREE.MathUtils.lerp(groupRef.current.position.z, gz, posAlpha);

      // Keep core compact during MOHIT_SEAL so letters stay super readable
      const targetScale =
        swarmState.mode === 'MOHIT_SEAL'
          ? 0.42
          : (swarmState.overdriveMode ? 1.35 : 0.95) * (isCoreMode ? 1.15 : 0.85);
      const s = THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, 1 - Math.exp(-5 * dt));
      groupRef.current.scale.setScalar(s);
    }

    const spinMult = swarmState.overdriveMode ? 2.4 : 1.0;
    if (sphereRef.current) {
      sphereRef.current.rotation.y = t * 0.9 * spinMult;
      sphereRef.current.rotation.x = Math.sin(t * 0.5) * 0.3;
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.x = t * 1.1 * spinMult;
      ring1Ref.current.rotation.y = t * 0.7 * spinMult;
      const mat = ring1Ref.current.material as THREE.MeshBasicMaterial;
      mat.color.set(theme.primaryHex);
      mat.opacity = 0.25 + Math.min(0.45, coreMat.uniforms.uPower.value * 0.3);
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.y = -t * 1.3 * spinMult;
      ring2Ref.current.rotation.z = t * 0.8 * spinMult;
      const mat = ring2Ref.current.material as THREE.MeshBasicMaterial;
      mat.color.set(theme.secondaryHex);
      mat.opacity = 0.24 + Math.min(0.42, coreMat.uniforms.uPower.value * 0.28);
    }
    if (ring3Ref.current) {
      ring3Ref.current.rotation.x = -t * 0.85 * spinMult;
      ring3Ref.current.rotation.z = -t * 1.45 * spinMult;
      const mat = ring3Ref.current.material as THREE.MeshBasicMaterial;
      mat.color.set(theme.hotHex);
      mat.opacity = 0.18 + Math.min(0.35, coreMat.uniforms.uPower.value * 0.25);
    }
  });

  return (
    <group ref={groupRef}>
      <mesh ref={sphereRef} material={coreMat}>
        <sphereGeometry args={[0.92, 32, 32]} />
      </mesh>
      <mesh ref={ring1Ref}>
        <torusGeometry args={[1.45, 0.022, 12, 64]} />
        <meshBasicMaterial color="#00e5ff" transparent opacity={0.35} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
      <mesh ref={ring2Ref}>
        <torusGeometry args={[1.82, 0.018, 12, 64]} />
        <meshBasicMaterial color="#fbbf24" transparent opacity={0.32} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
      <mesh ref={ring3Ref}>
        <torusGeometry args={[2.2, 0.014, 10, 64]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.22} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
    </group>
  );
}
