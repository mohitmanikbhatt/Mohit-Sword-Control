import { QiTheme } from '../state/themes';

interface IronManVisorSvgProps {
  theme: QiTheme;
  aiSpeaking: boolean;
  houseParty: boolean;
  overdrive: boolean;
  reactorPower: number;
  machSpeed: string;
}

export function IronManVisorSvg({
  theme,
  aiSpeaking,
  houseParty,
  overdrive,
  reactorPower,
  machSpeed,
}: IronManVisorSvgProps) {
  const active = aiSpeaking || houseParty || overdrive;
  const pulseOpacity = overdrive ? 0.72 : active ? 0.56 : 0.3;

  return (
    <svg
      className="visor-svg"
      viewBox="0 0 1600 900"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {/* Left Helmet HUD Arcs */}
      <path
        d="M 110 90 C 32 270, 32 630, 110 810"
        fill="none"
        stroke={theme.primaryHex}
        strokeWidth={overdrive ? '2.2' : '1.6'}
        strokeDasharray="18 8 4 8"
        opacity={pulseOpacity}
      />
      <path
        d="M 136 150 C 78 310, 78 590, 136 750"
        fill="none"
        stroke={theme.secondaryHex}
        strokeWidth="1.1"
        opacity={pulseOpacity * 0.8}
      />

      {/* Right Helmet HUD Arcs */}
      <path
        d="M 1490 90 C 1568 270, 1568 630, 1490 810"
        fill="none"
        stroke={theme.primaryHex}
        strokeWidth={overdrive ? '2.2' : '1.6'}
        strokeDasharray="18 8 4 8"
        opacity={pulseOpacity}
      />
      <path
        d="M 1464 150 C 1522 310, 1522 590, 1464 750"
        fill="none"
        stroke={theme.secondaryHex}
        strokeWidth="1.1"
        opacity={pulseOpacity * 0.8}
      />

      {/* Left Visor Telemetry Readout */}
      <g opacity={pulseOpacity + 0.18} fontFamily="monospace" fontSize="11" fill={theme.primaryHex}>
        <text x="26" y="425" letterSpacing="2">
          ARC {reactorPower}%
        </text>
        <rect x="26" y="434" width="62" height="4" rx="2" fill="rgba(255,255,255,0.12)" />
        <rect x="26" y="434" width={Math.max(8, (62 * reactorPower) / 100)} height="4" rx="2" fill={theme.secondaryHex} />
        <text x="26" y="454" fontSize="9.5" fill={theme.secondaryHex}>
          {overdrive ? 'HYPERWARP' : 'NOMINAL'}
        </text>
      </g>

      {/* Right Visor Telemetry Readout */}
      <g opacity={pulseOpacity + 0.18} fontFamily="monospace" fontSize="11" fill={theme.primaryHex} textAnchor="end">
        <text x="1574" y="425" letterSpacing="2">
          MACH {machSpeed}
        </text>
        <text x="1574" y="444" fontSize="9.5" fill={theme.secondaryHex}>
          {houseParty ? 'HOUSE PARTY' : 'SYNC LOCK'}
        </text>
      </g>

      {/* Top & Bottom subtle HUD horizon ticks */}
      <line x1="660" y1="14" x2="940" y2="14" stroke={theme.primaryHex} strokeWidth="1.2" opacity="0.28" />
      <line x1="730" y1="20" x2="870" y2="20" stroke={theme.secondaryHex} strokeWidth="1.4" opacity="0.38" />
    </svg>
  );
}
