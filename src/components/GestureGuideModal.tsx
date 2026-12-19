import { FORMATION_ORDER, GESTURE_LABELS, OWNER_NAME } from '../state/swarmStore';
import { QI_THEMES, QiTheme } from '../state/themes';

interface GestureGuideModalProps {
  open: boolean;
  theme: QiTheme;
  onClose: () => void;
}

export function GestureGuideModal({ open, theme, onClose }: GestureGuideModalProps) {
  if (!open) return null;

  return (
    <div className="codex-backdrop" onClick={onClose}>
      <div
        className="codex-modal holo-card"
        style={{
          borderColor: theme.hudBorder,
          boxShadow: `0 24px 70px rgba(0,0,0,0.8), 0 0 42px ${theme.hudGlow}`,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="codex-header">
          <div>
            <div className="codex-kicker" style={{ color: theme.secondaryHex }}>
              {OWNER_NAME.toUpperCase()} · J.A.R.V.I.S. / F.R.I.D.A.Y. TACTICAL CODEX
            </div>
            <h2 className="codex-title">Stark Protocols, Dual-Hand & Expression AI</h2>
          </div>
          <button className="hud-btn" onClick={onClose}>
            Close (G)
          </button>
        </div>

        <div className="codex-grid">
          <div className="codex-section">
            <h3 style={{ color: theme.primaryHex }}>16 Nano-Blade Formations</h3>
            <div className="codex-list">
              {FORMATION_ORDER.map((mode) => {
                const info = GESTURE_LABELS[mode];
                return (
                  <div key={mode} className="codex-item">
                    <span className="key-cap" style={{ borderColor: theme.hudBorder, color: theme.secondaryHex }}>
                      {info.keyHint}
                    </span>
                    <div className="codex-item-text">
                      <strong>
                        {info.shortTitle} <span className="cn-muted">({info.chinese})</span>
                      </strong>
                      <span>{info.gestureHint}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="codex-section">
            <h3 style={{ color: theme.primaryHex }}>J.A.R.V.I.S. / F.R.I.D.A.Y. & Sensors</h3>
            <div className="codex-list">
              <div className="codex-item">
                <span className="key-cap" style={{ borderColor: theme.hudBorder, color: theme.secondaryHex }}>
                  J / V / Mic
                </span>
                <div className="codex-item-text">
                  <strong>Voice AI & Command Console</strong>
                  <span>Switch J.A.R.V.I.S. / F.R.I.D.A.Y. (J), talk via Mic (V), or type directives</span>
                </div>
              </div>
              <div className="codex-item">
                <span className="key-cap" style={{ borderColor: theme.hudBorder, color: theme.secondaryHex }}>
                  O / H / K / L
                </span>
                <div className="codex-item-text">
                  <strong>Stark Protocols</strong>
                  <span>O = Hyper Overdrive (2k blades) · H = House Party · K = Arc Core · L = Mark 85</span>
                </div>
              </div>
              <div className="codex-item">
                <span className="key-cap" style={{ borderColor: theme.hudBorder, color: theme.secondaryHex }}>
                  2 Hands
                </span>
                <div className="codex-item-text">
                  <strong>Auto Dual-Hand Link & Plasma Bridge</strong>
                  <span>Show both hands to split swarm, tether beams & stretch Dragon Ribbon</span>
                </div>
              </div>
              <div className="codex-item">
                <span className="key-cap" style={{ borderColor: theme.hudBorder, color: theme.secondaryHex }}>
                  Face AI (F)
                </span>
                <div className="codex-item-text">
                  <strong>Biometric Expression Reactor</strong>
                  <span>Open Mouth = Overdrive · Smile = Radiant · Brows Up = Awaken · Wink = Flash</span>
                </div>
              </div>
              <div className="codex-item">
                <span className="key-cap" style={{ borderColor: theme.hudBorder, color: theme.secondaryHex }}>
                  B / Z / A
                </span>
                <div className="codex-item-text">
                  <strong>Performance Mode, Zen & Audio</strong>
                  <span>B = Cycle Auto / Eco (Low-End) / Balanced / Ultra · Z = Zen · A = Audio</span>
                </div>
              </div>
              <div className="codex-item">
                <span className="key-cap" style={{ borderColor: theme.hudBorder, color: theme.secondaryHex }}>
                  T / C / Z
                </span>
                <div className="codex-item-text">
                  <strong>8 Suit Themes, Orbit & Zen</strong>
                  <span>{Object.values(QI_THEMES).map((t) => t.name).join(' · ')}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
