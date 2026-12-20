import { useCallback, useEffect, useRef, useState } from 'react';
import { FaceLandmarker, FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import {
  GESTURE_LABELS,
  notifySwarmUI,
  setSwarmMode,
  swarmState,
  toggleDoubleHandMode,
} from '../state/swarmStore';
import { classifyFaceExpression } from './expressionClassifier';
import { classifyHandGesture } from './gestureClassifier';
import { GestureDebouncer, OneEuroFilter } from './filters';

export type TrackingStatus = 'idle' | 'loading' | 'active' | 'error';

const LOCAL_HAND_MODEL = `${import.meta.env.BASE_URL}mediapipe/hand_landmarker.task`;
const REMOTE_HAND_MODEL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';
const LOCAL_FACE_MODEL = `${import.meta.env.BASE_URL}mediapipe/face_landmarker.task`;
const REMOTE_FACE_MODEL =
  'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';

const BASE_HAND_INTERVAL_MS = 42; // ~24 Hz smooth CPU inference; interpolated to 60+ FPS in SwordSwarm
const BASE_FACE_INTERVAL_MS = 220; // ~4.5 Hz facial expression scan
const HAND_LOSS_GRACE_MS = 380;
const SECOND_HAND_GRACE_MS = 280;
const FOV_HALF_TAN = Math.tan((50 * Math.PI) / 360);

let sharedVisionPromise: ReturnType<typeof FilesetResolver.forVisionTasks> | null = null;
function getVisionResolver() {
  if (!sharedVisionPromise) {
    sharedVisionPromise = FilesetResolver.forVisionTasks(`${import.meta.env.BASE_URL}mediapipe/wasm`);
  }
  return sharedVisionPromise;
}

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const id = window.setTimeout(() => reject(new Error(`${label} timed out`)), ms);
    promise.then(
      (val) => {
        window.clearTimeout(id);
        resolve(val);
      },
      (err) => {
        window.clearTimeout(id);
        reject(err);
      }
    );
  });
}

function mapWebcamToCameraBasis(
  normX: number,
  normY: number,
  halfW: number,
  halfH: number
): [number, number, number] {
  const ndcX = Math.max(-1, Math.min(1, (0.5 - normX) / 0.43));
  const ndcY = Math.max(-1, Math.min(1, (0.5 - normY) / 0.41));
  const screenX = Math.max(-halfW * 0.9, Math.min(halfW * 0.9, ndcX * halfW * 0.9));
  const screenY = Math.max(-halfH * 0.85, Math.min(halfH * 0.85, ndcY * halfH * 0.88));

  return [
    swarmState.camRightX * screenX + swarmState.camUpX * screenY,
    swarmState.camRightY * screenX + swarmState.camUpY * screenY,
    swarmState.camRightZ * screenX + swarmState.camUpZ * screenY,
  ];
}

function getTrackingErrorMessage(error: unknown): string {
  if (!(error instanceof Error)) {
    return 'Camera unavailable. Drag to orbit, move mouse, or use keyboard controls.';
  }
  if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
    return 'Camera permission was blocked or denied. Allow camera access in your browser settings and click Cam to retry.';
  }
  if (error.name === 'NotFoundError' || error.name === 'DevicesNotFoundError') {
    return 'No webcam device found. Connect a camera or use mouse & hotkeys.';
  }
  if (error.name === 'NotReadableError' || error.name === 'TrackStartError') {
    return 'Webcam is busy in another app (Zoom/Teams/OBS). Close it there and click Cam to retry.';
  }
  if (error.name === 'SecurityError') {
    return 'Camera access requires localhost or HTTPS.';
  }
  return `${error.message} — Mouse & keyboard controls remain active.`;
}

async function openCameraStream(): Promise<MediaStream> {
  try {
    return await withTimeout(
      navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 480 },
          height: { ideal: 360 },
          facingMode: 'user',
        },
        audio: false,
      }),
      9000,
      'Camera open'
    );
  } catch (err) {
    if (err instanceof Error && (err.name === 'OverconstrainedError' || err.name === 'ConstraintNotSatisfiedError')) {
      return await withTimeout(
        navigator.mediaDevices.getUserMedia({ video: true, audio: false }),
        9000,
        'Fallback camera open'
      );
    }
    throw err;
  }
}

/**
 * Defaults to CPU (XNNPACK SIMD WASM) FIRST so MediaPipe never contends or
 * deadlocks with Three.js's active WebGL2 rendering context on Windows/laptops.
 */
async function createHandLandmarker(): Promise<HandLandmarker> {
  const vision = await withTimeout(getVisionResolver(), 10000, 'MediaPipe WASM');
  const modelUrls = [LOCAL_HAND_MODEL, REMOTE_HAND_MODEL];

  for (const modelAssetPath of modelUrls) {
    for (const delegate of ['CPU', 'GPU'] as const) {
      try {
        return await withTimeout(
          HandLandmarker.createFromOptions(vision, {
            baseOptions: { modelAssetPath, delegate },
            runningMode: 'VIDEO',
            numHands: 2,
            minHandDetectionConfidence: 0.38,
            minHandPresenceConfidence: 0.38,
            minTrackingConfidence: 0.4,
          }),
          8000,
          `HandLandmarker (${delegate})`
        );
      } catch {
        // Try next delegate or fallback URL
      }
    }
  }
  throw new Error('Could not initialize MediaPipe HandLandmarker.');
}

async function createFaceLandmarker(): Promise<FaceLandmarker | null> {
  try {
    const vision = await withTimeout(getVisionResolver(), 10000, 'MediaPipe WASM');
    const modelUrls = [LOCAL_FACE_MODEL, REMOTE_FACE_MODEL];
    for (const modelAssetPath of modelUrls) {
      try {
        return await withTimeout(
          FaceLandmarker.createFromOptions(vision, {
            baseOptions: { modelAssetPath, delegate: 'CPU' },
            runningMode: 'VIDEO',
            numFaces: 1,
            outputFaceBlendshapes: true,
            minFaceDetectionConfidence: 0.42,
            minFacePresenceConfidence: 0.42,
            minTrackingConfidence: 0.42,
          }),
          9000,
          'FaceLandmarker'
        );
      } catch {
        // Try fallback URL
      }
    }
  } catch {
    // Face expression AI is optional
  }
  return null;
}

export function useHandTracking() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const landmarkerRef = useRef<HandLandmarker | null>(null);
  const faceLandmarkerRef = useRef<FaceLandmarker | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<number | null>(null);
  const lastVideoTimeRef = useRef<number>(-1);
  const staleTicksRef = useRef<number>(0);
  const lastHandTsRef = useRef<number>(0);
  const lastFaceMsRef = useRef<number>(0);
  const lastFaceTsRef = useRef<number>(0);
  const lastHandSeenMsRef = useRef<number>(0);
  const lastSecondHandSeenMsRef = useRef<number>(0);
  const slowBackoffMsRef = useRef<number>(0);
  const trackingSessionRef = useRef(0);
  const startingRef = useRef(false);

  const filterX = useRef(new OneEuroFilter(1.4, 0.07));
  const filterY = useRef(new OneEuroFilter(1.4, 0.07));
  const filterZ = useRef(new OneEuroFilter(1.4, 0.07));
  const filterX2 = useRef(new OneEuroFilter(1.4, 0.07));
  const filterY2 = useRef(new OneEuroFilter(1.4, 0.07));
  const filterZ2 = useRef(new OneEuroFilter(1.4, 0.07));
  const debouncer = useRef(new GestureDebouncer(swarmState.mode, 3));

  const [status, setStatus] = useState<TrackingStatus>('idle');
  const [aiReady, setAiReady] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const stopTracking = useCallback((updateUI = true) => {
    trackingSessionRef.current += 1;
    startingRef.current = false;

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    swarmState.webcamActive = false;
    swarmState.handDetected = false;
    swarmState.handCount = 0;
    swarmState.secondHandDetected = false;
    swarmState.detectedGestureLabel = '';
    swarmState.secondGestureLabel = '';
    swarmState.landmarks = null;
    swarmState.secondLandmarks = null;
    swarmState.faceDetected = false;
    swarmState.faceVisor = null;
    swarmState.expression = 'NEUTRAL';
    swarmState.expressionLabel = swarmState.expressionEnabled ? 'CALM FOCUS' : 'FACE AI OFF';
    swarmState.expressionIntensity = 0.15;

    lastVideoTimeRef.current = -1;
    staleTicksRef.current = 0;
    lastHandSeenMsRef.current = 0;
    lastSecondHandSeenMsRef.current = 0;
    slowBackoffMsRef.current = 0;
    filterX.current.reset();
    filterY.current.reset();
    filterZ.current.reset();
    filterX2.current.reset();
    filterY2.current.reset();
    filterZ2.current.reset();
    if (updateUI) {
      notifySwarmUI();
      setStatus('idle');
      setAiReady(false);
      setErrorMessage(null);
    }
  }, []);

  const startTracking = useCallback(async () => {
    if (startingRef.current || streamRef.current) return;
    const session = ++trackingSessionRef.current;
    startingRef.current = true;
    setStatus('loading');
    setErrorMessage(null);

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Webcam API is unavailable in this browser context.');
      }

      const stream = await openCameraStream();

      if (session !== trackingSessionRef.current) {
        for (const track of stream.getTracks()) track.stop();
        return;
      }

      streamRef.current = stream;
      const cameraTrack = stream.getVideoTracks()[0];
      if (!cameraTrack) {
        throw new Error('No video track was provided by the camera.');
      }

      cameraTrack.addEventListener(
        'ended',
        () => {
          if (streamRef.current !== stream) return;
          stopTracking();
          setErrorMessage('Camera disconnected. Reconnect it and click Cam to resume.');
          setStatus('error');
        },
        { once: true }
      );

      const video = videoRef.current;
      if (!video) {
        throw new Error('Video element not mounted.');
      }

      video.srcObject = stream;
      swarmState.webcamActive = true;
      notifySwarmUI();
      setStatus('active');

      try {
        await withTimeout(video.play(), 4000, 'Video playback');
      } catch {
        // Proceed if autoplay settles once frames decode
      }

      if (session !== trackingSessionRef.current) {
        for (const track of stream.getTracks()) track.stop();
        return;
      }

      if (!landmarkerRef.current) {
        const landmarker = await createHandLandmarker();
        if (session !== trackingSessionRef.current) {
          landmarker.close();
          return;
        }
        landmarkerRef.current = landmarker;
      }

      if (!faceLandmarkerRef.current) {
        void createFaceLandmarker().then((faceDetector) => {
          if (!faceDetector) return;
          if (session !== trackingSessionRef.current) {
            faceDetector.close();
            return;
          }
          faceLandmarkerRef.current = faceDetector;
        });
      }

      setAiReady(true);
      debouncer.current.sync(swarmState.mode);
      startingRef.current = false;
      lastVideoTimeRef.current = -1;
      staleTicksRef.current = 0;
      lastFaceMsRef.current = 0;

      let clapStartMs = 0;
      let clapCooldownUntil = 0;

      // Clean setTimeout-driven loop yields to rAF so Three.js never stutters or deadlocks
      const detectTick = () => {
        if (session !== trackingSessionRef.current) return;
        const vid = videoRef.current;
        const detector = landmarkerRef.current;

        if (!vid || !detector || !streamRef.current) return;

        if (vid.paused && vid.readyState >= 2) {
          void vid.play().catch(() => {});
        }

        const nowMs = performance.now();
        const handInterval =
          (swarmState.lowPowerActive ? 68 : BASE_HAND_INTERVAL_MS) + slowBackoffMsRef.current;
        const faceInterval =
          (swarmState.lowPowerActive ? 320 : BASE_FACE_INTERVAL_MS) + slowBackoffMsRef.current * 2;

        const hasFrame = vid.readyState >= 2 && vid.videoWidth > 0 && vid.videoHeight > 0;
        const timeAdvanced = vid.currentTime !== lastVideoTimeRef.current;
        if (!timeAdvanced && hasFrame) {
          staleTicksRef.current += 1;
        } else {
          staleTicksRef.current = 0;
        }

        let ranHandThisTick = false;
        let lastInferDuration = 0;

        if (hasFrame && (timeAdvanced || staleTicksRef.current >= 10)) {
          lastVideoTimeRef.current = vid.currentTime;
          staleTicksRef.current = 0;
          ranHandThisTick = true;

          const handTs = Math.max(lastHandTsRef.current + 1, Math.round(nowMs));
          lastHandTsRef.current = handTs;

          const t0 = performance.now();
          let result;
          try {
            result = detector.detectForVideo(vid, handTs);
          } catch {
            // Skip single transient frame error instead of killing the camera session
            timerRef.current = window.setTimeout(detectTick, handInterval + 40);
            return;
          }
          lastInferDuration = performance.now() - t0;
          if (lastInferDuration > 45) {
            slowBackoffMsRef.current = Math.min(55, slowBackoffMsRef.current + 10);
          } else if (slowBackoffMsRef.current > 0) {
            slowBackoffMsRef.current = Math.max(0, slowBackoffMsRef.current - 2);
          }

          if (result.landmarks && result.landmarks.length > 0) {
            const landmarks = result.landmarks[0];
            const nowSec = nowMs * 0.001;
            const wasDetected = swarmState.handDetected;
            if (!wasDetected) {
              filterX.current.reset(swarmState.targetX, nowSec);
              filterY.current.reset(swarmState.targetY, nowSec);
              filterZ.current.reset(swarmState.targetZ, nowSec);
            }
            swarmState.handDetected = true;
            lastHandSeenMsRef.current = nowMs;
            swarmState.landmarks = landmarks;

            const classified = classifyHandGesture(landmarks);
            swarmState.detectedGestureLabel = classified.mode
              ? GESTURE_LABELS[classified.mode].shortTitle
              : 'Hand 1';

            if (classified.ribbonDirection !== undefined) {
              swarmState.ribbonDirection = classified.ribbonDirection;
            }
            if (swarmState.lockMode) {
              const isCompactMode =
                swarmState.mode === 'FIST_VORTEX' ||
                swarmState.mode === 'TORNADO_PILLAR' ||
                swarmState.mode === 'BAGUA_DOME';
              const minVal = isCompactMode ? 0.35 : 0.3;
              const maxVal = isCompactMode ? 2.5 : 5.0;

              const ef = classified.extendedFingers;
              const isOpenPalm = ef.index && ef.middle && ef.ring && ef.pinky;
              const isClosedFist = !ef.index && !ef.middle && !ef.ring && !ef.pinky;

              if (isOpenPalm) {
                swarmState.lockScale += (maxVal - swarmState.lockScale) * 0.08;
              } else if (isClosedFist) {
                swarmState.lockScale += (minVal - swarmState.lockScale) * 0.08;
              } else {
                const palmSize = Math.max(
                  Math.hypot(landmarks[0].x - landmarks[9].x, landmarks[0].y - landmarks[9].y),
                  0.001
                );
                const pinchRatio =
                  Math.hypot(landmarks[4].x - landmarks[8].x, landmarks[4].y - landmarks[8].y) / palmSize;
                const spreadFactor = isCompactMode ? 1.8 : 3.8;
                const targetGap = Math.max(
                  minVal,
                  Math.min(maxVal, minVal + Math.max(0, pinchRatio - 0.15) * spreadFactor)
                );
                swarmState.lockGap += (targetGap - swarmState.lockGap) * 0.14;
              }
            } else {
              const nextMode = debouncer.current.update(classified.mode);
              if (nextMode !== swarmState.mode) {
                setSwarmMode(nextMode);
              }
            }

            const aspect = window.innerWidth / Math.max(window.innerHeight, 1);
            const halfH = swarmState.cameraZoom * FOV_HALF_TAN;
            const halfW = halfH * aspect;

            const [rawWorldX, rawWorldY, rawWorldZ] = mapWebcamToCameraBasis(
              classified.anchor.x,
              classified.anchor.y,
              halfW,
              halfH
            );

            swarmState.rawTargetX = filterX.current.filter(rawWorldX, nowSec);
            swarmState.rawTargetY = filterY.current.filter(rawWorldY, nowSec);
            swarmState.rawTargetZ = filterZ.current.filter(rawWorldZ, nowSec);
            if (!wasDetected) {
              swarmState.targetX = swarmState.rawTargetX;
              swarmState.targetY = swarmState.rawTargetY;
              swarmState.targetZ = swarmState.rawTargetZ;
            }

            if (result.landmarks.length > 1) {
              const lm2 = result.landmarks[1];
              const second = classifyHandGesture(lm2);
              const [rawX2, rawY2, rawZ2] = mapWebcamToCameraBasis(
                second.anchor.x,
                second.anchor.y,
                halfW,
                halfH
              );
              const wasSecond = swarmState.secondHandDetected;
              if (!wasSecond) {
                filterX2.current.reset(rawX2, nowSec);
                filterY2.current.reset(rawY2, nowSec);
                filterZ2.current.reset(rawZ2, nowSec);
              }
              swarmState.handCount = 2;
              swarmState.secondHandDetected = true;
              lastSecondHandSeenMsRef.current = nowMs;
              swarmState.secondLandmarks = lm2;
              swarmState.secondGestureLabel = second.mode
                ? GESTURE_LABELS[second.mode].shortTitle
                : 'Hand 2';
              swarmState.rawSecondX = filterX2.current.filter(rawX2, nowSec);
              swarmState.rawSecondY = filterY2.current.filter(rawY2, nowSec);
              swarmState.rawSecondZ = filterZ2.current.filter(rawZ2, nowSec);
              if (!wasSecond) {
                swarmState.secondHandX = swarmState.rawSecondX;
                swarmState.secondHandY = swarmState.rawSecondY;
                swarmState.secondHandZ = swarmState.rawSecondZ;
              }

              const palmDist = Math.hypot(
                landmarks[9].x - lm2[9].x,
                landmarks[9].y - lm2[9].y
              );
              swarmState.dualHandSpan += (palmDist - swarmState.dualHandSpan) * 0.2;

              if (palmDist < 0.13 && nowMs > clapCooldownUntil) {
                if (clapStartMs === 0) {
                  clapStartMs = nowMs;
                } else if (nowMs - clapStartMs >= 550) {
                  toggleDoubleHandMode();
                  clapStartMs = 0;
                  clapCooldownUntil = nowMs + 1500;
                }
              } else {
                clapStartMs = 0;
              }
            } else if (nowMs - lastSecondHandSeenMsRef.current > SECOND_HAND_GRACE_MS) {
              swarmState.handCount = 1;
              swarmState.secondHandDetected = false;
              swarmState.secondLandmarks = null;
              swarmState.secondGestureLabel = '';
              clapStartMs = 0;
            }
          } else if (nowMs - lastHandSeenMsRef.current > HAND_LOSS_GRACE_MS) {
            swarmState.handDetected = false;
            swarmState.handCount = 0;
            swarmState.secondHandDetected = false;
            swarmState.detectedGestureLabel = '';
            swarmState.secondGestureLabel = '';
            swarmState.landmarks = null;
            swarmState.secondLandmarks = null;
            clapStartMs = 0;
          }
        }

        // Run FaceLandmarker only when HandLandmarker didn't just run heavy work
        if (
          hasFrame &&
          (!ranHandThisTick || lastInferDuration < 26) &&
          swarmState.expressionEnabled &&
          faceLandmarkerRef.current &&
          nowMs - lastFaceMsRef.current >= faceInterval
        ) {
          lastFaceMsRef.current = nowMs;
          const faceTs = Math.max(lastFaceTsRef.current + 1, Math.round(nowMs));
          lastFaceTsRef.current = faceTs;
          try {
            const faceRes = faceLandmarkerRef.current.detectForVideo(vid, faceTs);
            if (faceRes.faceLandmarks && faceRes.faceLandmarks.length > 0) {
              const expr = classifyFaceExpression(faceRes);
              swarmState.faceDetected = true;
              swarmState.expression = expr.expression;
              swarmState.expressionLabel = expr.label;
              swarmState.expressionIntensity +=
                (expr.intensity - swarmState.expressionIntensity) * 0.3;
              swarmState.faceVisor = expr.visor;
              if (expr.expression === 'OVERDRIVE' || expr.expression === 'RADIANT_SMILE') {
                swarmState.qiScore += 0.08;
              }
            } else {
              swarmState.faceDetected = false;
              swarmState.faceVisor = null;
              swarmState.expressionIntensity += (0.15 - swarmState.expressionIntensity) * 0.2;
            }
          } catch {
            // Ignore transient frame errors on FaceLandmarker
          }
        }

        timerRef.current = window.setTimeout(detectTick, handInterval);
      };

      timerRef.current = window.setTimeout(detectTick, 16);
    } catch (err) {
      if (session !== trackingSessionRef.current) return;
      stopTracking(false);
      setErrorMessage(getTrackingErrorMessage(err));
      setStatus('error');
      setAiReady(false);
    } finally {
      if (session === trackingSessionRef.current) {
        startingRef.current = false;
      }
    }
  }, [stopTracking]);

  useEffect(() => {
    return () => {
      stopTracking(false);
      landmarkerRef.current?.close();
      landmarkerRef.current = null;
      faceLandmarkerRef.current?.close();
      faceLandmarkerRef.current = null;
    };
  }, [stopTracking]);

  return {
    videoRef,
    status,
    aiReady,
    errorMessage,
    startTracking,
    stopTracking,
  };
}
