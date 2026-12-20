import { QI_THEME_ORDER, QiThemeId } from './themes';

export const OWNER_NAME = 'Mohit Manik Bhatt';
export const OWNER_SHORT = 'MOHIT';
export const OWNER_TITLE = 'Mark LXXXV Sovereign';

export type AiPersona = 'JARVIS' | 'FRIDAY';

export type QualityMode = 'auto' | 'eco' | 'balanced' | 'ultra';

export type GestureMode =
  | 'MOHIT_SEAL'
  | 'ARC_REACTOR'
  | 'STARK_ARMORY'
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
  | 'GALAXY_SPIRAL'
  | 'SUPERNOVA_PORTAL'
  | 'INFINITY_HELIX';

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
  ARC_REACTOR: {
    chinese: '方舟核心',
    title: 'Stark Arc Reactor Matrix',
    shortTitle: 'Arc Core',
    subtitle: 'Mark LXXXV Triangular Turbine Core',
    keyHint: 'K',
    gestureHint: 'Press K / Say "Arc Core"',
  },
  STARK_ARMORY: {
    chinese: '战甲天枢',
    title: 'Mark 85 Gyro Armory Sphere',
    shortTitle: 'Mark 85',
    subtitle: '3-Axis Holographic Gimbal Swarm',
    keyHint: 'L',
    gestureHint: 'Press L / Say "Mark 85"',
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
  SUPERNOVA_PORTAL: {
    chinese: '时空星门',
    title: 'Quantum Wormhole Portal',
    shortTitle: 'Portal Rift',
    subtitle: 'Press P / Dimensional Singularity',
    keyHint: 'P',
    gestureHint: 'Press P / Say "Portal"',
  },
  INFINITY_HELIX: {
    chinese: '天道螺旋',
    title: 'Cosmic Neural DNA Helix',
    shortTitle: 'DNA Helix',
    subtitle: 'Press U / Dual-Strand Infinity Helix',
    keyHint: 'U',
    gestureHint: 'Press U / Say "Helix"',
  },
};

export const FORMATION_ORDER: GestureMode[] = [
  'MOHIT_SEAL',
  'ARC_REACTOR',
  'STARK_ARMORY',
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
  'SUPERNOVA_PORTAL',
  'INFINITY_HELIX',
];

export type ExpressionState =
  | 'NEUTRAL'
  | 'RADIANT_SMILE'
  | 'OVERDRIVE'
  | 'FIERCE_FOCUS'
  | 'AWAKEN'
  | 'CYBER_WINK';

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
  { name: 'Mark I Prototype', chinese: '初阶系统', minScore: 0 },
  { name: 'Mark VII Tactical', chinese: '战术核心', minScore: 15 },
  { name: 'Mark XLII Swarm', chinese: '纳米矩阵', minScore: 40 },
  { name: 'Mark L Bleeding Edge', chinese: '绝境武装', minScore: 80 },
  { name: 'Mark LXXXV Sovereign', chinese: '至尊战甲', minScore: 140 },
  { name: 'Stark Omega Protocol', chinese: '万剑终极', minScore: 220 },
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
  aiPersona: AiPersona;
  voiceEnabled: boolean;
  micListening: boolean;
  aiSpeaking: boolean;
  aiLog: string;
  housePartyMode: boolean;
  overdriveMode: boolean;
  targetX: number;
  targetY: number;
  targetZ: number;
  rawTargetX: number;
  rawTargetY: number;
  rawTargetZ: number;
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
  qualityMode: QualityMode;
  lowPowerActive: boolean;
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
  camRightX: number;
  camRightY: number;
  camRightZ: number;
  camUpX: number;
  camUpY: number;
  camUpZ: number;
  audioMuted: boolean;
  bladeSurgeLocked: boolean;
  ribbonDirection: 1 | -1;
  secondHandDetected: boolean;
  secondHandX: number;
  secondHandY: number;
  secondHandZ: number;
  rawSecondX: number;
  rawSecondY: number;
  rawSecondZ: number;
}

export const MAX_SWORDS = 2000;

export const swarmState: SwarmSharedState = {
  mode: 'MOHIT_SEAL',
  themeId: 'arc',
  aiPersona: 'JARVIS',
  voiceEnabled: true,
  micListening: false,
  aiSpeaking: false,
  aiLog: 'J.A.R.V.I.S. MK-VII online. Awaiting directives, Mr. Bhatt.',
  housePartyMode: false,
  overdriveMode: false,
  targetX: 0,
  targetY: 0,
  targetZ: 0,
  rawTargetX: 0,
  rawTargetY: 0,
  rawTargetZ: 0,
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
  swordCount: 700,
  fps: 60,
  qualityMode: 'auto',
  lowPowerActive: false,
  shimmerTimer: 0.45,
  avgSpeed: 0,
  qiScore: 22,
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
  camRightX: 1,
  camRightY: 0,
  camRightZ: 0,
  camUpX: 0,
  camUpY: 1,
  camUpZ: 0,
  audioMuted: false,
  bladeSurgeLocked: false,
  ribbonDirection: 1,
  secondHandDetected: false,
  secondHandX: 0,
  secondHandY: 0,
  secondHandZ: 0,
  rawSecondX: 0,
  rawSecondY: 0,
  rawSecondZ: 0,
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

export function cycleQualityMode(): QualityMode {
  const order: QualityMode[] = ['auto', 'eco', 'balanced', 'ultra'];
  const next = order[(order.indexOf(swarmState.qualityMode) + 1) % order.length];
  swarmState.qualityMode = next;
  if (next === 'eco') {
    swarmState.lowPowerActive = true;
    if (swarmState.swordCount > 550) swarmState.swordCount = 550;
  } else if (next === 'balanced' || next === 'ultra') {
    swarmState.lowPowerActive = false;
  }
  notifySwarmUI();
  return next;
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

export function setAiPersona(persona: AiPersona): void {
  if (swarmState.aiPersona === persona) return;
  swarmState.aiPersona = persona;
  swarmState.aiLog =
    persona === 'JARVIS'
      ? 'J.A.R.V.I.S. active. Tactical optics calibrated.'
      : 'F.R.I.D.A.Y. online. Combat subroutines ready, Boss.';
  notifySwarmUI();
}

export function toggleAiPersona(): AiPersona {
  const next: AiPersona = swarmState.aiPersona === 'JARVIS' ? 'FRIDAY' : 'JARVIS';
  setAiPersona(next);
  return next;
}

export function toggleAiVoice(): void {
  swarmState.voiceEnabled = !swarmState.voiceEnabled;
  if (!swarmState.voiceEnabled && typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    swarmState.aiSpeaking = false;
  }
  notifySwarmUI();
}

export function toggleHousePartyProtocol(): void {
  swarmState.housePartyMode = !swarmState.housePartyMode;
  if (swarmState.housePartyMode) {
    swarmState.showcaseMode = true;
    swarmState.cinematicOrbit = true;
    swarmState.swordCount = Math.max(swarmState.swordCount, 1500);
    swarmState.themeId = 'stark';
    swarmState.shimmerTimer = 0.9;
    swarmState.aiLog = 'House Party Protocol engaged. Deploying 1,500+ nano-blades.';
  } else {
    swarmState.showcaseMode = false;
    swarmState.cinematicOrbit = false;
    swarmState.aiLog = 'House Party Protocol standing down.';
  }
  notifySwarmUI();
}

export function toggleOverdriveMode(): void {
  swarmState.overdriveMode = !swarmState.overdriveMode;
  if (swarmState.overdriveMode) {
    swarmState.swordCount = MAX_SWORDS;
    swarmState.shimmerTimer = 1.0;
    swarmState.aiLog = 'HYPER OVERDRIVE ENGAGED: 2,000 blades + plasma core at max output.';
  } else {
    swarmState.aiLog = 'Hyper Overdrive disengaged. Standard tactical output.';
  }
  notifySwarmUI();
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
  } else if (!swarmState.showcaseMode) {
    swarmState.housePartyMode = false;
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
