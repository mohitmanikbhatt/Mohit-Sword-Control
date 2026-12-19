import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { swarmState } from '../state/swarmStore';
import { QI_THEMES } from '../state/themes';

export function HoloField() {
  const outerRef = useRef<THREE.Mesh>(null);
  const innerRef = useRef<THREE.Mesh>(null);

  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uEnergy: { value: 0.2 },
        uPrimary: { value: new THREE.Color('#10b981') },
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
        uniform float uEnergy;
        uniform vec3 uPrimary;
        uniform vec3 uSecondary;
        varying vec2 vUv;

        void main() {
          vec2 p = (vUv - 0.5) * 2.0;
          float r = length(p);
          if (r > 1.0) discard;

          float a = atan(p.y, p.x);

          // Concentric cyber radar rings
          float r1 = smoothstep(0.014, 0.0, abs(r - 0.94));
          float r2 = smoothstep(0.01, 0.0, abs(r - 0.72));
          float r3 = smoothstep(0.008, 0.0, abs(r - 0.48));

          // Rotating segmented HUD arc + degree ticks
          float segMask = step(0.15, sin(a * 6.0 - uTime * 0.9));
          float segArc = smoothstep(0.022, 0.0, abs(r - 0.83)) * segMask;
          float ticks = step(0.6, sin(a * 48.0 + uTime * 0.4)) * smoothstep(0.03, 0.0, abs(r - 0.61));

          // Subtle polar crosshairs
          float cross1 = smoothstep(0.006, 0.0, abs(p.x)) * step(0.15, r) * step(r, 0.94) * 0.35;
          float cross2 = smoothstep(0.006, 0.0, abs(p.y)) * step(0.15, r) * step(r, 0.94) * 0.35;

          // Outward radar sweep wave
          float sweepR = fract(uTime * 0.25);
          float sweep = smoothstep(0.06, 0.0, abs(r - sweepR)) * (1.0 - sweepR) * 0.38;

          float line = clamp(r1 + r2 * 0.7 + r3 * 0.5 + segArc * 0.9 + ticks * 0.65 + cross1 + cross2 + sweep, 0.0, 1.2);
          vec3 col = mix(uPrimary, uSecondary, segArc * 0.6 + sweep * 0.8);
          float fade = (1.0 - smoothstep(0.75, 1.0, r)) * (0.34 + uEnergy * 0.36);

          gl_FragColor = vec4(col * line * (0.65 + uEnergy * 0.5), line * fade);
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
    const theme = QI_THEMES[swarmState.themeId];
    const dualBoost = swarmState.secondHandDetected ? 0.35 : 0.0;
    const targetEnergy = Math.min(1.0, swarmState.expressionIntensity + dualBoost);

    material.uniforms.uTime.value = state.clock.elapsedTime;
    material.uniforms.uEnergy.value = THREE.MathUtils.lerp(
      material.uniforms.uEnergy.value,
      targetEnergy,
      1 - Math.exp(-5 * dt)
    );
    material.uniforms.uPrimary.value.setRGB(...theme.primaryRgb);
    material.uniforms.uSecondary.value.setRGB(...theme.secondaryRgb);

    if (outerRef.current) {
      outerRef.current.rotation.z = state.clock.elapsedTime * 0.08;
    }
    if (innerRef.current) {
      const mat = innerRef.current.material as THREE.MeshBasicMaterial;
      mat.color.set(theme.primaryHex);
      mat.opacity = 0.14 + targetEnergy * 0.14;
      innerRef.current.rotation.z = -state.clock.elapsedTime * 0.18;
    }
  });

  return (
    <group position={[0, -5.85, -1.6]} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh ref={outerRef} material={material}>
        <planeGeometry args={[24, 24]} />
      </mesh>
      <mesh ref={innerRef} position={[0, 0, -0.02]}>
        <ringGeometry args={[10.5, 10.65, 64]} />
        <meshBasicMaterial
          color="#10b981"
          transparent
          opacity={0.18}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}
