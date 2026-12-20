import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';
import { SwordSwarm } from './SwordSwarm';
import { MagicCircle } from './MagicCircle';
import { Starfield } from './Starfield';
import { TargetCursor } from './TargetCursor';
import { QiParticles } from './QiParticles';
import { HoloField } from './HoloField';
import { JarvisHoloRings } from './JarvisHoloRings';
import { QuantumCore } from './QuantumCore';
import { PlasmaArcs } from './PlasmaArcs';
import { adjustCameraZoom, resetCameraView, subscribeSwarmUI, swarmState } from '../state/swarmStore';
import { QI_THEMES } from '../state/themes';

interface CameraDragState {
  dragging: boolean;
  lastX: number;
  lastY: number;
  yawOffset: number;
  pitchOffset: number;
}

function CameraRig({ dragRef }: { dragRef: React.MutableRefObject<CameraDragState> }) {
  const { camera, scene } = useThree();
  const smoothedFov = useRef(50);
  const orbitAngleRef = useRef(0);
  const lastResetSeqRef = useRef(swarmState.resetCameraSeq);
  const bgColorRef = useRef(new THREE.Color('#02070d'));
  const targetBgColorRef = useRef(new THREE.Color('#02070d'));

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const theme = QI_THEMES[swarmState.themeId];

    if (swarmState.resetCameraSeq !== lastResetSeqRef.current) {
      lastResetSeqRef.current = swarmState.resetCameraSeq;
      orbitAngleRef.current = 0;
      dragRef.current.yawOffset = 0;
      dragRef.current.pitchOffset = 0;
    }

    targetBgColorRef.current.set(theme.bgHex);
    bgColorRef.current.lerp(targetBgColorRef.current, 1 - Math.exp(-4 * dt));
    scene.background = bgColorRef.current;

    const breathX = Math.sin(t * 0.45) * 0.2;
    const breathY = Math.cos(t * 0.35) * 0.12;

    if (swarmState.cinematicOrbit) {
      orbitAngleRef.current += dt * 0.36;
    }

    const totalYaw = orbitAngleRef.current + dragRef.current.yawOffset;
    const totalPitch = Math.max(-0.75, Math.min(0.75, dragRef.current.pitchOffset));
    const parallaxX = swarmState.targetX * 0.08;
    const parallaxY = swarmState.targetY * 0.07;
    const radius = swarmState.cameraZoom;

    const cosP = Math.cos(totalPitch);
    const desiredX = Math.sin(totalYaw) * cosP * radius + breathX + parallaxX;
    const desiredZ = Math.cos(totalYaw) * cosP * radius;
    const desiredY =
      Math.sin(totalPitch) * radius +
      (swarmState.cinematicOrbit ? Math.sin(t * 0.5) * 2.0 : 0) +
      breathY +
      parallaxY;

    const camLerp = 1 - Math.exp(-6.0 * dt);
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, desiredX, camLerp);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, desiredY, camLerp);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, desiredZ, camLerp);
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();

    // Publish camera screen-plane basis so hand & pointer tracking align at any 3D orbit angle
    const el = camera.matrixWorld.elements;
    swarmState.camRightX = el[0];
    swarmState.camRightY = el[1];
    swarmState.camRightZ = el[2];
    swarmState.camUpX = el[4];
    swarmState.camUpY = el[5];
    swarmState.camUpZ = el[6];

    const targetFov = 50 + Math.min(swarmState.avgSpeed * 0.25, 6);
    smoothedFov.current = THREE.MathUtils.lerp(smoothedFov.current, targetFov, 1 - Math.exp(-4 * dt));
    if (camera instanceof THREE.PerspectiveCamera && Math.abs(camera.fov - smoothedFov.current) > 0.02) {
      camera.fov = smoothedFov.current;
      camera.updateProjectionMatrix();
    }
  });

  return null;
}

export function SwordScene() {
  const [, setQualityTick] = useState(0);
  const dragRef = useRef<CameraDragState>({
    dragging: false,
    lastX: 0,
    lastY: 0,
    yawOffset: 0,
    pitchOffset: 0,
  });

  useEffect(() => {
    let prevLow = swarmState.lowPowerActive;
    let prevMode = swarmState.qualityMode;
    return subscribeSwarmUI(() => {
      if (swarmState.lowPowerActive !== prevLow || swarmState.qualityMode !== prevMode) {
        prevLow = swarmState.lowPowerActive;
        prevMode = swarmState.qualityMode;
        setQualityTick((t) => t + 1);
      }
    });
  }, []);

  const disableBloom = swarmState.qualityMode === 'eco' || swarmState.lowPowerActive;
  const isUltra = swarmState.qualityMode === 'ultra';
  const targetDpr: [number, number] = disableBloom ? [1, 1] : isUltra ? [1, 1.5] : [1, 1.25];

  return (
    <div
      style={{ width: '100%', height: '100%', cursor: 'grab', touchAction: 'none' }}
      onPointerDown={(e) => {
        if (e.button === 0) {
          dragRef.current.dragging = true;
          dragRef.current.lastX = e.clientX;
          dragRef.current.lastY = e.clientY;
          try {
            e.currentTarget.setPointerCapture(e.pointerId);
          } catch {
            // ignore if synthetic pointer
          }
        }
      }}
      onPointerMove={(e) => {
        if (!dragRef.current.dragging) return;
        const dx = e.clientX - dragRef.current.lastX;
        const dy = e.clientY - dragRef.current.lastY;
        dragRef.current.lastX = e.clientX;
        dragRef.current.lastY = e.clientY;
        dragRef.current.yawOffset -= dx * 0.0065;
        dragRef.current.pitchOffset = Math.max(
          -0.75,
          Math.min(0.75, dragRef.current.pitchOffset + dy * 0.0055)
        );
      }}
      onPointerUp={(e) => {
        dragRef.current.dragging = false;
        try {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
          }
        } catch {
          // ignore
        }
      }}
      onPointerCancel={() => {
        dragRef.current.dragging = false;
      }}
      onDoubleClick={() => {
        resetCameraView();
      }}
      onWheel={(e) => {
        adjustCameraZoom(e.deltaY > 0 ? 1.1 : -1.1);
      }}
    >
      <Canvas
        dpr={targetDpr}
        camera={{ position: [0, 0, 18], fov: 50, near: 0.1, far: 160 }}
        gl={{ antialias: false, powerPreference: 'high-performance', alpha: false }}
        style={{ width: '100%', height: '100%', background: '#03070a' }}
      >
        <color attach="background" args={['#03070a']} />
        <CameraRig dragRef={dragRef} />
        <Starfield />
        <JarvisHoloRings />
        <HoloField />
        <QiParticles />
        <MagicCircle />
        <QuantumCore />
        <PlasmaArcs />
        <TargetCursor />
        <SwordSwarm />
        {!disableBloom && (
          <EffectComposer multisampling={0}>
            <Bloom
              mipmapBlur
              resolutionScale={isUltra ? 0.75 : 0.5}
              luminanceThreshold={0.62}
              luminanceSmoothing={0.2}
              intensity={0.68}
              levels={isUltra ? 4 : 3}
            />
          </EffectComposer>
        )}
      </Canvas>
    </div>
  );
}
