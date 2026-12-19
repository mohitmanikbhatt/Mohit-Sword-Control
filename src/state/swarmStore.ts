import { QI_THEME_ORDER, QiThemeId } from './themes';

export const OWNER_NAME = 'Mohit Manik Bhatt';
export const OWNER_SHORT = 'MOHIT';
export const OWNER_TITLE = 'Sword Sovereign';

export type GestureMode =
  | 'MOHIT_SEAL'
  | 'PALM_LOTUS'
  | 'SWORD_FOLLOW'
  | 'INDEX_RIBBON'
  | 'FIST_VORTEX'
  | 'SWORD_ARRAY'
  | 'SOVEREIGN_BLADE'
  | 'TORNADO_PILLAR'
  | 'BAGUA_DOME'
  | 'LOTUS_ORBIT'
  | 'PHOENIX_WINGS'
  | 'GALAXY_SPIRAL';

export type ExpressionState =
  | 'NEUTRAL'
  | 'RADIANT_SMILE'
  | 'OVERDRIVE'
  | 'FIERCE_FOCUS'
  | 'AWAKEN'
  | 'CYBER_WINK';

export interface GestureMeta {
  chinese: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  keyHint: string;
  gestureHint: string;
}

export const GESTURE_LABELS: Record<GestureMode, GestureMeta> = {
  MOHIT_SEAL: {
    chinese: '尊名圣印',
    title: "Mohit's Sovereign Name Seal",
    shortTitle: 'Mohit Seal',
    subtitle: 'Living 3D Name Matrix + Guardian Halo',
    keyHint: 'M',
    gestureHint: 'Press M / Sovereign Crest',
  },
  PALM_LOTUS: {
    chinese: '莲华盛放',
    title: 'Radial Energy Burst Sphere',
    shortTitle: 'Lotus Sphere',
    subtitle: 'Open Palm (5 fingers)',
    keyHint: '1',
    gestureHint: 'Open Palm (5 fingers)',
  },
  SWORD_FOLLOW: {
    chinese: '剑舞追星',
    title: 'Blade Surge Vortex',
    shortTitle: 'Blade Surge',
    subtitle: 'Sword Mudra (Index + Middle)',
    keyHint: '2',
    gestureHint: '2-Finger Sword Mudra',
  },
  INDEX_RIBBON: {
    chinese: '能量纹龙',
    title: 'Dragon Energy Ribbon',
    shortTitle: 'Dragon Ribbon',
    subtitle: '1 Finger Point / 4 Sideways / Dual Bridge',
    keyHint: '3',
    gestureHint: '1 Finger / 4 Sideways',
  },
  FIST_VORTEX: {
    chinese: '龙息旋涡',
    title: 'Woven Spiral Dragon Orb',
    shortTitle: 'Dragon Orb',
    subtitle: 'Closed Fist',
    keyHint: '4',
    gestureHint: 'Closed Fist',
  },
  SWORD_ARRAY: {
    chinese: '千军万剑',
    title: "Heaven's Sword Rain",
    shortTitle: 'Sword Rain',
    subtitle: 'Rock-On / 3 Fingers + Magic Circle',
    keyHint: '5',
    gestureHint: 'Rock-On / 3 Fingers',
  },
  SOVEREIGN_BLADE: {
    chinese: '万剑合一',
    title: "Mohit's Sovereign Greatsword",
    shortTitle: 'Giant Blade',
    subtitle: 'Lateral Sword-Grip Fist',
    keyHint: '6',
    gestureHint: 'Lateral Sword-Grip Fist',
  },
  TORNADO_PILLAR: {
    chinese: '剑气冲霄',
    title: 'Sky-Piercing Tornado Pillar',
    shortTitle: 'Tornado',
    subtitle: 'Finger Gun (Thumb + Index)',
    keyHint: '7',
    gestureHint: 'Finger Gun',
  },
  BAGUA_DOME: {
    chinese: '八卦剑盾',
    title: 'Eight-Trigram Shield Dome',
    shortTitle: 'Bagua Dome',
    subtitle: 'OK Sign (Pinch + 3 Fingers)',
    keyHint: '8',
    gestureHint: 'OK Sign',
  },
  LOTUS_ORBIT: {
    chinese: '星罗棋布',
    title: 'Celestial Armillary Orbit',
    shortTitle: 'Armillary',
    subtitle: '4 Fingers (Thumb Tucked)',
    keyHint: '9',
    gestureHint: '4 Fingers (Thumb Tucked)',
  },
  PHOENIX_WINGS: {
    chinese: '凤翼天翔',
    title: 'Twin Phoenix Blade Wings',
    shortTitle: 'Phoenix Wings',
    subtitle: 'Shaka (Thumb + Pinky) / Key Q',
    keyHint: 'Q',
    gestureHint: 'Shaka (Thumb+Pinky) / Q',
  },
  GALAXY_SPIRAL: {
    chinese: '星河剑阵',
    title: 'Cosmic Sword Galaxy',
    shortTitle: 'Sword Galaxy',
    subtitle: 'Press E / Dual-Arm Spiral Nebula',
    keyHint: 'E',
    gestureHint: 'Press E',
  },
};

export const FORMATION_ORDER: GestureMode[] = [
  'MOHIT_SEAL',
  'PALM_LOTUS',
  'SWORD_FOLLOW',
  'INDEX_RIBBON',
  'FIST_VORTEX',
  'SWORD_ARRAY',
  'SOVEREIGN_BLADE',
  'TORNADO_PILLAR',
  'BAGUA_DOME',
  'LOTUS_ORBIT',
  'PHOENIX_WINGS',
  'GALAXY_SPIRAL',
];

export interface LandmarkPoint {
  x: number;
  y: number;
  z: number;
}

export interface FaceVisorOverlay {
  leftEye: LandmarkPoint;
  rightEye: LandmarkPoint;
  leftBrow: LandmarkPoint;
  rightBrow: LandmarkPoint;
  noseTip: LandmarkPoint;
  chin: LandmarkPoint;
  leftCheek: LandmarkPoint;
  rightCheek: LandmarkPoint;
}

export interface CultivationRealm {
  name: string;
  chinese: string;
  minScore: number;
}

export const CULTIVATION_REALMS: CultivationRealm[] = [
  { name: 'Qi Condensation', chinese: '炼气期', minScore: 0 },
  { name: 'Foundation Core', chinese: '筑基期', minScore: 15 },
  { name: 'Golden Core', chinese: '金丹期', minScore: 40 },
  { name: 'Nascent Soul', chinese: '元婴期', minScore: 80 },
  { name: 'Sword Immortal', chinese: '剑仙境', minScore: 140 },
  { name: 'Supreme Sovereign', chinese: '万剑至尊', minScore: 220 },
];

export function getCultivationRealm(score: number): CultivationRealm {
  let current = CULTIVATION_REALMS[0];
  for (const realm of CULTIVATION_REALMS) {
    if (score >= realm.minScore) current = realm;
  }
  return current;
}

export interface SwarmSharedState {
  mode: GestureMode;
  themeId: QiThemeId;
  targetX: number;
  targetY: number;
  targetZ: number;
  handDetected: boolean;
  handCount: 0 | 1 | 2;
  webcamActive: boolean;
  detectedGestureLabel: string;
  secondGestureLabel: string;
  handVelocity: number;
  landmarks: LandmarkPoint[] | null;
  secondLandmarks: LandmarkPoint[] | null;
  autoDualSplit: boolean;
  dualHandSpan: number;
  expressionEnabled: boolean;
  faceDetected: boolean;
  expression: ExpressionState;
  expressionLabel: string;
  expressionIntensity: number;
  faceVisor: FaceVisorOverlay | null;
  swordCount: number;
  fps: number;
  shimmerTimer: number;
  avgSpeed: number;
  qiScore: number;
  comboCount: number;
  doubleHandMode: boolean;
  zenMode: boolean;
  lockMode: boolean;
  lockScale: number;
  lockGap: number;
  lockSpin: number;
  cinematicOrbit: boolean;
  showcaseMode: boolean;
  cameraZoom: number;
  resetCameraSeq: number;
  audioMuted: boolean;
  bladeSurgeLocked: boolean;
  ribbonDirection: 1 | -1;
  secondHandDetected: boolean;
  secondHandX: number;
  secondHandY: number;
  secondHandZ: number;
}

/**
 * Mutable shared store read directly inside R3F's useFrame loop
 * so 30-60 Hz hand & expression tracking never triggers React re-renders.
 */
export const MAX_SWORDS = 2000;

export const swarmState: SwarmSharedState = {
  mode: 'MOHIT_SEAL',
  themeId: 'jade',
  targetX: 0,
  targetY: 0,
  targetZ: 0,
  handDetected: false,
  handCount: 0,
  webcamActive: false,
  detectedGestureLabel: '',
  secondGestureLabel: '',
  handVelocity: 0,
  landmarks: null,
  secondLandmarks: null,
  autoDualSplit: true,
  dualHandSpan: 0.4,
  expressionEnabled: true,
  faceDetected: false,
  expression: 'NEUTRAL',
  expressionLabel: 'CALM FOCUS',
  expressionIntensity: 0.15,
  faceVisor: null,
  swordCount: 900,
  fps: 60,
  shimmerTimer: 0.4,
  avgSpeed: 0,
  qiScore: 18,
  comboCount: 1,
  doubleHandMode: false,
  zenMode: false,
  lockMode: false,
  lockScale: 1.0,
  lockGap: 1.0,
  lockSpin: 1.0,
  cinematicOrbit: false,
  showcaseMode: false,
  cameraZoom: 18,
  resetCameraSeq: 0,
  audioMuted: false,
  bladeSurgeLocked: false,
  ribbonDirection: 1,
  secondHandDetected: false,
  secondHandX: 0,
  secondHandY: 0,
  secondHandZ: 0,
};

type Listener = () => void;
const listeners = new Set<Listener>();

export function subscribeSwarmUI(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function notifySwarmUI(): void {
  for (const listener of listeners) {
    listener();
  }
}

export function setSwarmMode(nextMode: GestureMode): void {
  if (swarmState.mode === nextMode) return;
  swarmState.mode = nextMode;
  swarmState.shimmerTimer = 0.65;
  swarmState.comboCount += 1;
  swarmState.qiScore += 6;
  notifySwarmUI();
}

export function cycleFormation(step = 1): void {
  const idx = FORMATION_ORDER.indexOf(swarmState.mode);
  const next = FORMATION_ORDER[(idx + step + FORMATION_ORDER.length) % FORMATION_ORDER.length];
  setSwarmMode(next);
}

export function setSwordCount(count: number): void {
  const clamped = Math.max(100, Math.min(MAX_SWORDS, count));
  if (swarmState.swordCount === clamped) return;
  swarmState.swordCount = clamped;
  notifySwarmUI();
}

export function setQiTheme(themeId: QiThemeId): void {
  if (swarmState.themeId === themeId) return;
  swarmState.themeId = themeId;
  swarmState.shimmerTimer = Math.max(swarmState.shimmerTimer, 0.5);
  notifySwarmUI();
}

export function cycleQiTheme(): void {
  const idx = QI_THEME_ORDER.indexOf(swarmState.themeId);
  const next = QI_THEME_ORDER[(idx + 1) % QI_THEME_ORDER.length];
  setQiTheme(next);
}

export function toggleDoubleHandMode(): void {
  swarmState.doubleHandMode = !swarmState.doubleHandMode;
  swarmState.shimmerTimer = 0.55;
  notifySwarmUI();
}

export function toggleExpressionAI(): void {
  swarmState.expressionEnabled = !swarmState.expressionEnabled;
  if (!swarmState.expressionEnabled) {
    swarmState.faceDetected = false;
    swarmState.expression = 'NEUTRAL';
    swarmState.expressionLabel = 'FACE AI OFF';
    swarmState.expressionIntensity = 0.15;
    swarmState.faceVisor = null;
  } else {
    swarmState.expressionLabel = 'SCANNING...';
  }
  notifySwarmUI();
}

export function toggleZenMode(): void {
  swarmState.zenMode = !swarmState.zenMode;
  notifySwarmUI();
}

export function toggleLockMode(): void {
  swarmState.lockMode = !swarmState.lockMode;
  if (!swarmState.lockMode) {
    swarmState.lockScale = 1.0;
    swarmState.lockGap = 1.0;
    swarmState.lockSpin = 1.0;
  }
  notifySwarmUI();
}

export function toggleCinematicOrbit(): void {
  swarmState.cinematicOrbit = !swarmState.cinematicOrbit;
  notifySwarmUI();
}

export function toggleShowcaseMode(): void {
  swarmState.showcaseMode = !swarmState.showcaseMode;
  if (swarmState.showcaseMode && !swarmState.cinematicOrbit) {
    swarmState.cinematicOrbit = true;
  }
  notifySwarmUI();
}

export function toggleAudioMute(): void {
  swarmState.audioMuted = !swarmState.audioMuted;
  notifySwarmUI();
}

export function adjustCameraZoom(deltaZoom: number): void {
  swarmState.cameraZoom = Math.max(10, Math.min(30, swarmState.cameraZoom + deltaZoom));
}

export function resetCameraView(): void {
  swarmState.cameraZoom = 18;
  swarmState.cinematicOrbit = false;
  swarmState.resetCameraSeq += 1;
  notifySwarmUI();
}
