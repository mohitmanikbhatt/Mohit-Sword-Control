import { QiTheme } from '../state/themes';

interface IronManVisorSvgProps {
  theme: QiTheme;
  aiSpeaking: boolean;
  houseParty: boolean;
}

export function IronManVisorSvg({ theme, aiSpeaking, houseParty }: IronManVisorSvgProps) {
  const pulseOpacity = aiSpeaking || houseParty ? 0.52 : 0.24;

  return (
    <svg
      className="visor-svg"
      viewBox="0 0 1600 900"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {/* Left Helmet HUD Arc */}
      <path
        d="M 110 90 C 32 270, 32 630, 110 810"
        fill="none"
        stroke={theme.primaryHex}
        strokeWidth="1.6"
        strokeDasharray="18 8 4 8"
        opacity={pulseOpacity}
      />
      <path
        d="M 136 150 C 78 310, 78 590, 136 750"
        fill="none"
        stroke={theme.secondaryHex}
        strokeWidth="1"
        opacity={pulseOpacity * 0.75}
      />

      {/* Right Helmet HUD Arc */}
      <path
        d="M 1490 90 C 1568 270, 1568 630, 1490 810"
        fill="none"
        stroke={theme.primaryHex}
        strokeWidth="1.6"
        strokeDasharray="18 8 4 8"
        opacity={pulseOpacity}
      />
      <path
        d="M 1464 150 C 1522 310, 1522 590, 1464 750"
        fill="none"
        stroke={theme.secondaryHex}
        strokeWidth="1"
        opacity={pulseOpacity * 0.75}
      />

      {/* Top & Bottom subtle HUD horizon ticks */}
      <line x1="680" y1="16" x2="920" y2="16" stroke={theme.primaryHex} strokeWidth="1" opacity="0.22" />
      <line x1="740" y1="22" x2="860" y2="22" stroke={theme.secondaryHex} strokeWidth="1.2" opacity="0.32" />
    </svg>
  );
}
