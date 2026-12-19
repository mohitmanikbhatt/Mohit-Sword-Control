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
              {OWNER_NAME.toUpperCase()} · NEURAL SWORD CODEX
            </div>
            <h2 className="codex-title">Dual-Hand, Facial Expressions & Controls</h2>
          </div>
          <button className="hud-btn" onClick={onClose}>
            Close (G)
          </button>
        </div>

        <div className="codex-grid">
          <div className="codex-section">
            <h3 style={{ color: theme.primaryHex }}>12 Sword Formations</h3>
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
            <h3 style={{ color: theme.primaryHex }}>Dual-Hand & Facial Expression AI</h3>
            <div className="codex-list">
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
                  <strong>Facial Expression Reactor</strong>
                  <span>Open Mouth = Overdrive · Smile = Radiant · Brows Up = Awaken · Wink = Cyber Flash</span>
                </div>
              </div>
              <div className="codex-item">
                <span className="key-cap" style={{ borderColor: theme.hudBorder, color: theme.secondaryHex }}>
                  Drag / R
                </span>
                <div className="codex-item-text">
                  <strong>Orbit, Zoom & Reset Camera</strong>
                  <span>Click & drag 3D view, scroll zoom, R or double-click to reset</span>
                </div>
              </div>
              <div className="codex-item">
                <span className="key-cap" style={{ borderColor: theme.hudBorder, color: theme.secondaryHex }}>
                  S / ← →
                </span>
                <div className="codex-item-text">
                  <strong>Auto-Showcase & Cycle</strong>
                  <span>Cycle through all 12 formations automatically (S) or with arrows</span>
                </div>
              </div>
              <div className="codex-item">
                <span className="key-cap" style={{ borderColor: theme.hudBorder, color: theme.secondaryHex }}>
                  T / C
                </span>
                <div className="codex-item-text">
                  <strong>Qi Element & Auto-Orbit</strong>
                  <span>{Object.values(QI_THEMES).map((t) => t.name).join(' · ')}</span>
                </div>
              </div>
              <div className="codex-item">
                <span className="key-cap" style={{ borderColor: theme.hudBorder, color: theme.secondaryHex }}>
                  X / Z / A
                </span>
                <div className="codex-item-text">
                  <strong>Lock Scale, Zen & Qi Audio</strong>
                  <span>Lock Mode (X), Zen Cinema (Z), Sound Synth (A)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
