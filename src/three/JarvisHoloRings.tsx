import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { swarmState } from '../state/swarmStore';
import { QI_THEMES } from '../state/themes';

/**
 * Giant J.A.R.V.I.S. / F.R.I.D.A.Y. 3D Holographic Telemetry Rings
 * framing the entire sword swarm in deep space.
 */
export function JarvisHoloRings() {
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);

  const shaderMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uBoost: { value: 0 },
        uPrimary: { value: new THREE.Color('#00e5ff') },
        uSecondary: { value: new THREE.Color('#fbbf24') },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform float uBoost;
        uniform vec3 uPrimary;
        uniform vec3 uSecondary;
        varying vec2 vUv;

        void main() {
          vec2 p = (vUv - 0.5) * 2.0;
          float r = length(p);
          if (r > 1.0 || r < 0.42) discard;

          float a = atan(p.y, p.x);

          // Stark HUD outer compass segments
          float outerArc = smoothstep(0.01, 0.0, abs(r - 0.96)) * step(0.1, sin(a * 4.0 + uTime * 0.45));
          float innerArc = smoothstep(0.012, 0.0, abs(r - 0.78)) * step(-0.2, cos(a * 3.0 - uTime * 0.7));
          float ticks = step(0.75, sin(a * 72.0 - uTime * 0.25)) * smoothstep(0.025, 0.0, abs(r - 0.87));
          float coreHalo = smoothstep(0.008, 0.0, abs(r - 0.56)) * step(0.3, sin(a * 8.0 + uTime * 1.1));

          float mask = clamp(outerArc + innerArc * 0.9 + ticks * 0.75 + coreHalo * 0.7, 0.0, 1.0);
          vec3 col = mix(uPrimary, uSecondary, innerArc * 0.75 + coreHalo * 0.4);
          float alpha = mask * (0.34 + uBoost * 0.38);

          gl_FragColor = vec4(col * (0.85 + uBoost * 0.5), alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const theme = QI_THEMES[swarmState.themeId];
    const targetBoost =
      (swarmState.aiSpeaking ? 0.65 : 0) +
      (swarmState.housePartyMode ? 0.45 : 0) +
      swarmState.expressionIntensity * 0.35;

    shaderMat.uniforms.uTime.value = t;
    shaderMat.uniforms.uBoost.value = THREE.MathUtils.lerp(
      shaderMat.uniforms.uBoost.value,
      Math.min(1, targetBoost),
      1 - Math.exp(-6 * dt)
    );
    shaderMat.uniforms.uPrimary.value.setRGB(...theme.primaryRgb);
    shaderMat.uniforms.uSecondary.value.setRGB(...theme.secondaryRgb);

    if (ring1Ref.current) {
      ring1Ref.current.rotation.z = t * 0.06;
      ring1Ref.current.rotation.x = Math.sin(t * 0.3) * 0.06 + swarmState.targetY * 0.01;
      ring1Ref.current.rotation.y = Math.cos(t * 0.25) * 0.06 - swarmState.targetX * 0.01;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z = -t * 0.12;
      const mat = ring2Ref.current.material as THREE.MeshBasicMaterial;
      mat.color.set(theme.secondaryHex);
      mat.opacity = 0.12 + shaderMat.uniforms.uBoost.value * 0.16;
    }
  });

  return (
    <group position={[0, 0, -5.8]}>
      <mesh ref={ring1Ref} material={shaderMat}>
        <planeGeometry args={[26, 26]} />
      </mesh>
      <mesh ref={ring2Ref} position={[0, 0, -0.4]}>
        <ringGeometry args={[10.8, 10.92, 64]} />
        <meshBasicMaterial
          color="#fbbf24"
          transparent
          opacity={0.14}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}
