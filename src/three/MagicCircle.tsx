import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { OWNER_NAME, swarmState } from '../state/swarmStore';
import { QI_THEMES } from '../state/themes';
import { createMagicCircleMaterial } from './shaders/magicCircleShader';

function createSovereignRingTexture(primaryHex: string, secondaryHex: string): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  ctx.clearRect(0, 0, size, size);

  // Outer inscribed text ring
  const text = `✦ ${OWNER_NAME.toUpperCase()} ✦ SWORD SOVEREIGN ✦ 万剑归宗 ✦ `;
  const radius = 438;
  ctx.save();
  ctx.font = 'bold 28px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = secondaryHex;
  ctx.shadowColor = primaryHex;
  ctx.shadowBlur = 14;

  const chars = text.split('');
  const step = (Math.PI * 2) / chars.length;
  for (let i = 0; i < chars.length; i++) {
    const angle = i * step - Math.PI / 2;
    ctx.save();
    ctx.translate(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius);
    ctx.rotate(angle + Math.PI / 2);
    ctx.fillText(chars[i], 0, 0);
    ctx.restore();
  }
  ctx.restore();

  // Subtle dashed inner circle
  ctx.save();
  ctx.strokeStyle = primaryHex;
  ctx.lineWidth = 3;
  ctx.setLineDash([12, 10]);
  ctx.beginPath();
  ctx.arc(cx, cy, 405, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

export function MagicCircle() {
  const meshRef = useRef<THREE.Mesh>(null);
  const sealRef = useRef<THREE.Mesh>(null);
  const material = useMemo(() => createMagicCircleMaterial(), []);
  const opacityRef = useRef(0);
  const lastThemeRef = useRef(swarmState.themeId);

  const ringTexture = useMemo(() => {
    const t = QI_THEMES[swarmState.themeId];
    return createSovereignRingTexture(t.primaryHex, t.secondaryHex);
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const theme = QI_THEMES[swarmState.themeId];

    material.uniforms.uPrimary.value.setRGB(...theme.primaryRgb);
    material.uniforms.uSecondary.value.setRGB(...theme.secondaryRgb);

    if (lastThemeRef.current !== swarmState.themeId && sealRef.current) {
      lastThemeRef.current = swarmState.themeId;
      const mat = sealRef.current.material as THREE.MeshBasicMaterial;
      const nextTex = createSovereignRingTexture(theme.primaryHex, theme.secondaryHex);
      mat.map?.dispose();
      mat.map = nextTex;
      mat.needsUpdate = true;
    }

    const showFull =
      swarmState.mode === 'SWORD_ARRAY' ||
      swarmState.mode === 'MOHIT_SEAL' ||
      swarmState.mode === 'ARC_REACTOR' ||
      swarmState.mode === 'STARK_ARMORY' ||
      swarmState.mode === 'SUPERNOVA_PORTAL' ||
      swarmState.mode === 'SOVEREIGN_BLADE' ||
      swarmState.mode === 'BAGUA_DOME';
    const targetOpacity = swarmState.mode === 'SWORD_ARRAY' ? 0.95 : showFull ? 0.42 : 0.0;
    opacityRef.current = THREE.MathUtils.lerp(opacityRef.current, targetOpacity, 1 - Math.exp(-5.0 * dt));

    material.uniforms.uTime.value = state.clock.elapsedTime;
    material.uniforms.uOpacity.value = opacityRef.current;

    const targetY = swarmState.mode === 'SWORD_ARRAY' ? 7.6 : -5.6;
    const targetZ = swarmState.mode === 'SWORD_ARRAY' ? -1.2 : -1.8;

    if (meshRef.current) {
      const scale = 0.85 + 0.15 * opacityRef.current;
      meshRef.current.scale.set(scale, scale, 1);
      meshRef.current.position.x = THREE.MathUtils.lerp(
        meshRef.current.position.x,
        swarmState.targetX * 0.45,
        1 - Math.exp(-4.0 * dt)
      );
      meshRef.current.position.y = THREE.MathUtils.lerp(
        meshRef.current.position.y,
        targetY,
        1 - Math.exp(-4.0 * dt)
      );
      meshRef.current.position.z = targetZ;
      meshRef.current.visible = opacityRef.current > 0.01;
    }

    if (sealRef.current && meshRef.current) {
      sealRef.current.visible = opacityRef.current > 0.01;
      sealRef.current.position.copy(meshRef.current.position);
      sealRef.current.position.y += 0.02;
      sealRef.current.rotation.z = state.clock.elapsedTime * 0.25;
      sealRef.current.scale.copy(meshRef.current.scale);
      const mat = sealRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = opacityRef.current * 0.72;
    }
  });

  return (
    <group>
      <mesh
        ref={meshRef}
        position={[0, -5.6, -1.8]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={material}
      >
        <planeGeometry args={[18, 18]} />
      </mesh>
      <mesh
        ref={sealRef}
        position={[0, -5.58, -1.8]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <planeGeometry args={[19, 19]} />
        <meshBasicMaterial
          map={ringTexture}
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
