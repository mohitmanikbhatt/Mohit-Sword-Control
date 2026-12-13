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
        className="codex-modal"
        style={{
          borderColor: theme.hudBorder,
          boxShadow: `0 24px 70px rgba(0,0,0,0.75), 0 0 40px ${theme.hudGlow}`,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="codex-header">
          <div>
            <div className="codex-kicker" style={{ color: theme.secondaryHex }}>
              {OWNER_NAME.toUpperCase()} · SOVEREIGN SWORD CODEX
            </div>
            <h2 className="codex-title">Gestures, Formations & Controls</h2>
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
            <h3 style={{ color: theme.primaryHex }}>Camera, Showcase & Lock Mode</h3>
            <div className="codex-list">
              <div className="codex-item">
                <span className="key-cap" style={{ borderColor: theme.hudBorder, color: theme.secondaryHex }}>
                  Drag / R
                </span>
                <div className="codex-item-text">
                  <strong>Orbit, Zoom & Reset Camera</strong>
                  <span>Click & drag to inspect 3D angles, scroll to zoom, R or double-click to reset</span>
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
                  T
                </span>
                <div className="codex-item-text">
                  <strong>Cycle Qi Element</strong>
                  <span>{Object.values(QI_THEMES).map((t) => t.name).join(' · ')}</span>
                </div>
              </div>
              <div className="codex-item">
                <span className="key-cap" style={{ borderColor: theme.hudBorder, color: theme.secondaryHex }}>
                  C
                </span>
                <div className="codex-item-text">
                  <strong>Cinematic Auto-Orbit</strong>
                  <span>Smooth 360° camera sweep around the swarm</span>
                </div>
              </div>
              <div className="codex-item">
                <span className="key-cap" style={{ borderColor: theme.hudBorder, color: theme.secondaryHex }}>
                  0 / Clap
                </span>
                <div className="codex-item-text">
                  <strong>Double-Hand Split</strong>
                  <span>Clap & hold 0.6s with 2 hands to split swarm</span>
                </div>
              </div>
              <div className="codex-item">
                <span className="key-cap" style={{ borderColor: theme.hudBorder, color: theme.secondaryHex }}>
                  X
                </span>
                <div className="codex-item-text">
                  <strong>Lock Mode</strong>
                  <span>Open Palm = Enlarge · Fist = Shrink · Pinch = Gap</span>
                </div>
              </div>
              <div className="codex-item">
                <span className="key-cap" style={{ borderColor: theme.hudBorder, color: theme.secondaryHex }}>
                  Z / A
                </span>
                <div className="codex-item-text">
                  <strong>Zen Cinema & Qi Audio</strong>
                  <span>Toggle HUD visibility (Z) or sound synth (A)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
