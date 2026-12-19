import type { FaceLandmarkerResult } from '@mediapipe/tasks-vision';
import { ExpressionState, FaceVisorOverlay, LandmarkPoint } from '../state/swarmStore';

export interface ClassifiedExpression {
  expression: ExpressionState;
  label: string;
  intensity: number;
  visor: FaceVisorOverlay | null;
}

const EXPRESSION_LABELS: Record<ExpressionState, string> = {
  NEUTRAL: 'CALM FOCUS',
  RADIANT_SMILE: 'RADIANT SMILE',
  OVERDRIVE: 'QI OVERDRIVE',
  FIERCE_FOCUS: 'BLADE FOCUS',
  AWAKEN: 'AWAKENED',
  CYBER_WINK: 'CYBER WINK',
};

function getScore(categories: { categoryName: string; score: number }[], name: string): number {
  for (let i = 0; i < categories.length; i++) {
    if (categories[i].categoryName === name) return categories[i].score;
  }
  return 0;
}

function pt(lm: LandmarkPoint[], idx: number, fallbackIdx?: number): LandmarkPoint {
  const p = lm[idx] ?? (fallbackIdx !== undefined ? lm[fallbackIdx] : undefined);
  return p ? { x: p.x, y: p.y, z: p.z } : { x: 0.5, y: 0.5, z: 0 };
}

/**
 * Classifies MediaPipe FaceLandmarker blendshapes into futuristic Sword Qi expressions
 * and extracts minimal cyber-visor anchor coordinates.
 */
export function classifyFaceExpression(result: FaceLandmarkerResult): ClassifiedExpression {
  const lm = result.faceLandmarks?.[0];
  const visor: FaceVisorOverlay | null =
    lm && lm.length > 450
      ? {
          leftEye: pt(lm, 468, 159),
          rightEye: pt(lm, 473, 386),
          leftBrow: pt(lm, 105),
          rightBrow: pt(lm, 334),
          noseTip: pt(lm, 1),
          chin: pt(lm, 152),
          leftCheek: pt(lm, 234),
          rightCheek: pt(lm, 454),
        }
      : null;

  const cats = result.faceBlendshapes?.[0]?.categories;
  if (!cats || cats.length === 0) {
    return {
      expression: 'NEUTRAL',
      label: EXPRESSION_LABELS.NEUTRAL,
      intensity: 0.15,
      visor,
    };
  }

  const jawOpen = getScore(cats, 'jawOpen');
  const smile = (getScore(cats, 'mouthSmileLeft') + getScore(cats, 'mouthSmileRight')) * 0.5;
  const browDown = (getScore(cats, 'browDownLeft') + getScore(cats, 'browDownRight')) * 0.5;
  const browUp = getScore(cats, 'browInnerUp');
  const eyeWide = (getScore(cats, 'eyeWideLeft') + getScore(cats, 'eyeWideRight')) * 0.5;
  const blinkL = getScore(cats, 'eyeBlinkLeft');
  const blinkR = getScore(cats, 'eyeBlinkRight');
  const winkDiff = Math.abs(blinkL - blinkR);

  let expression: ExpressionState = 'NEUTRAL';
  let intensity = 0.15;

  if (jawOpen > 0.32) {
    expression = 'OVERDRIVE';
    intensity = Math.min(1.0, 0.65 + jawOpen * 0.5);
  } else if (smile > 0.38) {
    expression = 'RADIANT_SMILE';
    intensity = Math.min(1.0, 0.48 + smile * 0.55);
  } else if (winkDiff > 0.42 && Math.min(blinkL, blinkR) < 0.3) {
    expression = 'CYBER_WINK';
    intensity = 0.72;
  } else if (browUp > 0.38 && eyeWide > 0.22) {
    expression = 'AWAKEN';
    intensity = Math.min(1.0, 0.5 + browUp * 0.45);
  } else if (browDown > 0.32) {
    expression = 'FIERCE_FOCUS';
    intensity = Math.min(1.0, 0.45 + browDown * 0.5);
  }

  return {
    expression,
    label: EXPRESSION_LABELS[expression],
    intensity,
    visor,
  };
}
