import { QiTheme } from '../state/themes';

interface IronManVisorSvgProps {
  theme: QiTheme;
  aiSpeaking: boolean;
  houseParty: boolean;
  overdrive: boolean;
}

export function IronManVisorSvg({
  theme,
  aiSpeaking,
  houseParty,
  overdrive,
}: IronManVisorSvgProps) {
  const active = aiSpeaking || houseParty || overdrive;
  const pulseOpacity = overdrive ? 0.68 : active ? 0.48 : 0.22;

  return (
    <svg
      className="visor-svg"
      viewBox="0 0 1600 900"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {/* Sleek Peripheral Visor Brackets */}
      <path
        d="M 88 110 C 24 290, 24 610, 88 790"
        fill="none"
        stroke={theme.primaryHex}
        strokeWidth={overdrive ? '2.2' : '1.4'}
        strokeDasharray="24 10 4 10"
        opacity={pulseOpacity}
      />
      <path
        d="M 112 180 C 64 330, 64 570, 112 720"
        fill="none"
        stroke={theme.secondaryHex}
        strokeWidth="0.9"
        opacity={pulseOpacity * 0.75}
      />

      <path
        d="M 1512 110 C 1576 290, 1576 610, 1512 790"
        fill="none"
        stroke={theme.primaryHex}
        strokeWidth={overdrive ? '2.2' : '1.4'}
        strokeDasharray="24 10 4 10"
        opacity={pulseOpacity}
      />
      <path
        d="M 1488 180 C 1536 330, 1536 570, 1488 720"
        fill="none"
        stroke={theme.secondaryHex}
        strokeWidth="0.9"
        opacity={pulseOpacity * 0.75}
      />

      {/* Subtle top optical crosshair ticks */}
      <line x1="710" y1="10" x2="890" y2="10" stroke={theme.primaryHex} strokeWidth="1" opacity="0.25" />
      <circle cx="800" cy="10" r="2.2" fill={theme.secondaryHex} opacity="0.55" />
    </svg>
  );
}
