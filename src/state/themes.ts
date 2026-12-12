export type QiThemeId =
  | 'jade'
  | 'asura'
  | 'thunder'
  | 'solar'
  | 'amethyst'
  | 'frost';

export interface QiTheme {
  id: QiThemeId;
  name: string;
  subtitle: string;
  primaryHex: string;
  secondaryHex: string;
  hotHex: string;
  bgHex: string;
  primaryRgb: [number, number, number];
  secondaryRgb: [number, number, number];
  hotRgb: [number, number, number];
  hudBorder: string;
  hudGlow: string;
}

export const QI_THEMES: Record<QiThemeId, QiTheme> = {
  jade: {
    id: 'jade',
    name: 'Jade Immortal',
    subtitle: 'Emerald & Imperial Gold',
    primaryHex: '#10b981',
    secondaryHex: '#fbbf24',
    hotHex: '#fef3c7',
    bgHex: '#03070a',
    primaryRgb: [0.12, 0.95, 0.55],
    secondaryRgb: [1.0, 0.74, 0.28],
    hotRgb: [1.0, 0.98, 0.88],
    hudBorder: 'rgba(52, 211, 153, 0.34)',
    hudGlow: 'rgba(16, 185, 129, 0.26)',
  },
  asura: {
    id: 'asura',
    name: 'Crimson Asura',
    subtitle: 'Blood Ruby & Ember',
    primaryHex: '#f43f5e',
    secondaryHex: '#fb923c',
    hotHex: '#ffe4e6',
    bgHex: '#090306',
    primaryRgb: [0.98, 0.2, 0.38],
    secondaryRgb: [1.0, 0.58, 0.2],
    hotRgb: [1.0, 0.92, 0.9],
    hudBorder: 'rgba(244, 63, 94, 0.38)',
    hudGlow: 'rgba(244, 63, 94, 0.28)',
  },
  thunder: {
    id: 'thunder',
    name: 'Celestial Thunder',
    subtitle: 'Arc Cyan & Storm Violet',
    primaryHex: '#22d3ee',
    secondaryHex: '#a855f7',
    hotHex: '#ecfeff',
    bgHex: '#03060c',
    primaryRgb: [0.16, 0.88, 1.0],
    secondaryRgb: [0.72, 0.38, 1.0],
    hotRgb: [0.92, 0.99, 1.0],
    hudBorder: 'rgba(34, 211, 238, 0.36)',
    hudGlow: 'rgba(34, 211, 238, 0.26)',
  },
  solar: {
    id: 'solar',
    name: 'Solar Sovereign',
    subtitle: 'Sunfire Gold & Ivory',
    primaryHex: '#facc15',
    secondaryHex: '#f97316',
    hotHex: '#fffbeb',
    bgHex: '#090703',
    primaryRgb: [1.0, 0.82, 0.16],
    secondaryRgb: [1.0, 0.48, 0.12],
    hotRgb: [1.0, 0.99, 0.9],
    hudBorder: 'rgba(250, 204, 21, 0.4)',
    hudGlow: 'rgba(250, 204, 21, 0.28)',
  },
  amethyst: {
    id: 'amethyst',
    name: 'Void Amethyst',
    subtitle: 'Astral Purple & Magenta',
    primaryHex: '#8b5cf6',
    secondaryHex: '#ec4899',
    hotHex: '#f5f3ff',
    bgHex: '#06030b',
    primaryRgb: [0.6, 0.36, 1.0],
    secondaryRgb: [0.98, 0.3, 0.68],
    hotRgb: [0.97, 0.93, 1.0],
    hudBorder: 'rgba(139, 92, 246, 0.38)',
    hudGlow: 'rgba(139, 92, 246, 0.28)',
  },
  frost: {
    id: 'frost',
    name: 'Frost Lotus',
    subtitle: 'Glacier Blue & Crystal',
    primaryHex: '#38bdf8',
    secondaryHex: '#e0f2fe',
    hotHex: '#ffffff',
    bgHex: '#02070c',
    primaryRgb: [0.24, 0.76, 1.0],
    secondaryRgb: [0.78, 0.94, 1.0],
    hotRgb: [0.98, 1.0, 1.0],
    hudBorder: 'rgba(56, 189, 248, 0.36)',
    hudGlow: 'rgba(56, 189, 248, 0.26)',
  },
};

export const QI_THEME_ORDER: QiThemeId[] = [
  'jade',
  'asura',
  'thunder',
  'solar',
  'amethyst',
  'frost',
];
