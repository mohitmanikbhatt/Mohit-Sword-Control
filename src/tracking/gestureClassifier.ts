import { GestureMode, LandmarkPoint } from '../state/swarmStore';

function dist3D(a: LandmarkPoint, b: LandmarkPoint): number {
  return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
}

export interface ClassifiedHand {
  mode: GestureMode | null;
  anchor: LandmarkPoint;
  ribbonDirection?: 1 | -1;
  extendedFingers: {
    thumb: boolean;
    index: boolean;
    middle: boolean;
    ring: boolean;
    pinky: boolean;
  };
}

/**
 * Classifies MediaPipe's 21 hand landmarks into a Sword Control GestureMode
 * using scale-invariant wrist-to-tip vs wrist-to-PIP ratios.
 */
export function classifyHandGesture(landmarks: LandmarkPoint[]): ClassifiedHand {
  const wrist = landmarks[0];

  const indexUp = dist3D(landmarks[8], wrist) > dist3D(landmarks[6], wrist) * 1.06;
  const middleUp = dist3D(landmarks[12], wrist) > dist3D(landmarks[10], wrist) * 1.06;
  const ringUp = dist3D(landmarks[16], wrist) > dist3D(landmarks[14], wrist) * 1.06;
  const pinkyUp = dist3D(landmarks[20], wrist) > dist3D(landmarks[18], wrist) * 1.06;
  const thumbUp = dist3D(landmarks[4], landmarks[17]) > dist3D(landmarks[2], landmarks[17]) * 1.12;

  let mode: GestureMode | null = null;
  let anchor: LandmarkPoint = landmarks[9];
  let ribbonDirection: 1 | -1 | undefined;

  if (!indexUp && !middleUp && !ringUp && !pinkyUp) {
    const knuckleDx = Math.abs(landmarks[5].x - landmarks[17].x);
    const knuckleDy = Math.abs(landmarks[5].y - landmarks[17].y);
    if (knuckleDy > knuckleDx * 1.15) {
      mode = 'SOVEREIGN_BLADE';
    } else {
      mode = 'FIST_VORTEX';
    }
    anchor = landmarks[9];
  } else if (indexUp && middleUp && !ringUp && !pinkyUp) {
    mode = 'SWORD_FOLLOW';
    anchor = landmarks[8];
  } else if (
    (thumbUp && indexUp && pinkyUp && !middleUp && !ringUp) ||
    (indexUp && pinkyUp && !middleUp && !ringUp) ||
    (indexUp && middleUp && ringUp && !pinkyUp)
  ) {
    mode = 'SWORD_ARRAY';
    anchor = landmarks[9];
  } else if (thumbUp && indexUp && !middleUp && !ringUp && !pinkyUp) {
    mode = 'TORNADO_PILLAR';
    anchor = landmarks[8];
  } else if (
    middleUp &&
    ringUp &&
    pinkyUp &&
    dist3D(landmarks[4], landmarks[8]) < Math.max(dist3D(wrist, landmarks[9]), 0.001) * 0.45
  ) {
    mode = 'BAGUA_DOME';
    anchor = landmarks[9];
  } else if (indexUp && middleUp && ringUp && pinkyUp) {
    const palmSize = Math.max(dist3D(wrist, landmarks[9]), 0.001);
    const fingerSpread =
      (dist3D(landmarks[8], landmarks[12]) +
        dist3D(landmarks[12], landmarks[16]) +
        dist3D(landmarks[16], landmarks[20])) /
      3;
    const dx = landmarks[12].x - wrist.x;
    const dy = landmarks[12].y - wrist.y;
    const isHorizontal = Math.abs(dx) > Math.abs(dy) * 0.85;

    if (fingerSpread < palmSize * 0.58 && isHorizontal) {
      mode = 'INDEX_RIBBON';
      anchor = landmarks[12];
      ribbonDirection = dx < 0 ? 1 : -1;
    } else if (!thumbUp) {
      mode = 'LOTUS_ORBIT';
      anchor = landmarks[9];
    } else {
      mode = 'PALM_LOTUS';
      anchor = landmarks[9];
    }
  }

  return {
    mode,
    anchor,
    ribbonDirection,
    extendedFingers: {
      thumb: thumbUp,
      index: indexUp,
      middle: middleUp,
      ring: ringUp,
      pinky: pinkyUp,
    },
  };
}
