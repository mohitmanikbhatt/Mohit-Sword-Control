import { GestureMode, LandmarkPoint } from '../state/swarmStore';

function dist2D(a: LandmarkPoint, b: LandmarkPoint): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/**
 * Dampens MediaPipe's noisy relative Z axis (0.4x weight) so tilted or oblique
 * camera angles do not distort finger extension ratios.
 */
function distBalanced(a: LandmarkPoint, b: LandmarkPoint): number {
  return Math.hypot(a.x - b.x, a.y - b.y, (a.z - b.z) * 0.4);
}

function isFingerExtended(
  lm: LandmarkPoint[],
  mcpIdx: number,
  pipIdx: number,
  tipIdx: number
): boolean {
  const wrist = lm[0];
  const tipW = distBalanced(lm[tipIdx], wrist);
  const pipW = distBalanced(lm[pipIdx], wrist);
  const tipM = distBalanced(lm[tipIdx], lm[mcpIdx]);
  const pipM = distBalanced(lm[pipIdx], lm[mcpIdx]);

  // 2D PIP joint straightness: ~1.0 when extended, <=0 when curled into palm
  const v1x = lm[pipIdx].x - lm[mcpIdx].x;
  const v1y = lm[pipIdx].y - lm[mcpIdx].y;
  const v2x = lm[tipIdx].x - lm[pipIdx].x;
  const v2y = lm[tipIdx].y - lm[pipIdx].y;
  const len1 = Math.hypot(v1x, v1y) || 1e-5;
  const len2 = Math.hypot(v2x, v2y) || 1e-5;
  const straightness = (v1x * v2x + v1y * v2y) / (len1 * len2);

  return (
    (tipW > pipW * 1.04 && tipM > pipM * 1.15 && straightness > -0.1) ||
    (straightness > 0.55 && tipM > pipM * 1.12)
  );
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
 * using angle-invariant joint straightness + balanced-depth distance ratios.
 */
export function classifyHandGesture(landmarks: LandmarkPoint[]): ClassifiedHand {
  const wrist = landmarks[0];
  const palmSize = Math.max(dist2D(wrist, landmarks[9]), 0.001);

  const indexUp = isFingerExtended(landmarks, 5, 6, 8);
  const middleUp = isFingerExtended(landmarks, 9, 10, 12);
  const ringUp = isFingerExtended(landmarks, 13, 14, 16);
  const pinkyUp = isFingerExtended(landmarks, 17, 18, 20);

  const thumbUp =
    distBalanced(landmarks[4], landmarks[17]) > distBalanced(landmarks[3], landmarks[17]) * 1.1 &&
    dist2D(landmarks[4], landmarks[5]) > palmSize * 0.42;

  let mode: GestureMode | null = null;
  let anchor: LandmarkPoint = landmarks[9];
  let ribbonDirection: 1 | -1 | undefined;

  const pinchDist2D = dist2D(landmarks[4], landmarks[8]);

  if (middleUp && ringUp && pinkyUp && pinchDist2D < palmSize * 0.62) {
    // OK Sign (Thumb-Index pinch + 3 fingers up) -> Bagua Shield Dome
    mode = 'BAGUA_DOME';
    anchor = landmarks[9];
  } else if (indexUp && middleUp && ringUp && pinkyUp) {
    const fingerSpread =
      (dist2D(landmarks[8], landmarks[12]) +
        dist2D(landmarks[12], landmarks[16]) +
        dist2D(landmarks[16], landmarks[20])) /
      3;
    const dx = landmarks[12].x - wrist.x;
    const dy = landmarks[12].y - wrist.y;
    const isHorizontal = Math.abs(dx) > Math.abs(dy) * 1.1;

    if (fingerSpread < palmSize * 0.62 && isHorizontal) {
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
  } else if (!indexUp && !middleUp && !ringUp && !pinkyUp) {
    const knuckleDx = Math.abs(landmarks[5].x - landmarks[17].x);
    const knuckleDy = Math.abs(landmarks[5].y - landmarks[17].y);
    if (knuckleDy > knuckleDx * 1.45 && knuckleDy > palmSize * 0.48) {
      mode = 'SOVEREIGN_BLADE';
    } else {
      mode = 'FIST_VORTEX';
    }
    anchor = landmarks[9];
  } else if (indexUp && middleUp && !ringUp && !pinkyUp) {
    // 2-Finger Sword Mudra -> Blade Surge
    mode = 'SWORD_FOLLOW';
    anchor = landmarks[8];
  } else if (
    (indexUp && pinkyUp && !middleUp && !ringUp) ||
    (indexUp && middleUp && ringUp && !pinkyUp)
  ) {
    // Rock-On / 3 Fingers -> Heaven's Sword Rain
    mode = 'SWORD_ARRAY';
    anchor = landmarks[9];
  } else if (thumbUp && indexUp && !middleUp && !ringUp && !pinkyUp) {
    // Finger Gun -> Sky-Piercing Tornado Pillar
    mode = 'TORNADO_PILLAR';
    anchor = landmarks[8];
  } else if (!thumbUp && indexUp && !middleUp && !ringUp && !pinkyUp) {
    // Single Index Point -> Dragon Energy Ribbon
    mode = 'INDEX_RIBBON';
    anchor = landmarks[8];
    const dirX = landmarks[8].x - landmarks[5].x;
    if (Math.abs(dirX) > palmSize * 0.2) {
      ribbonDirection = dirX < 0 ? 1 : -1;
    }
  } else if (thumbUp && pinkyUp && !indexUp && !middleUp && !ringUp) {
    // Shaka / Hang Loose -> Twin Phoenix Blade Wings
    mode = 'PHOENIX_WINGS';
    anchor = landmarks[9];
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
