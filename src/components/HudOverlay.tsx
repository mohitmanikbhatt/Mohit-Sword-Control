import { useEffect, useState } from 'react';
import { qiAudio } from '../audio/qiAudio';
import {
  cycleFormation,
  cycleQiTheme,
  FORMATION_ORDER,
  GESTURE_LABELS,
  getCultivationRealm,
  MAX_SWORDS,
  OWNER_NAME,
  OWNER_TITLE,
  resetCameraView,
  setQiTheme,
  setSwarmMode,
  setSwordCount,
  subscribeSwarmUI,
  swarmState,
  toggleAudioMute,
  toggleCinematicOrbit,
  toggleDoubleHandMode,
  toggleExpressionAI,
  toggleLockMode,
  toggleShowcaseMode,
  toggleZenMode,
} from '../state/swarmStore';
import { QI_THEME_ORDER, QI_THEMES } from '../state/themes';
import { useHandTracking } from '../tracking/useHandTracking';
import { GestureGuideModal } from './GestureGuideModal';
import { WebcamPip } from './WebcamPip';

export function HudOverlay() {
  const [, setTick] = useState(0);
  const [toastText, setToastText] = useState<string | null>(
    `NEURAL LINK ONLINE · ${OWNER_NAME.toUpperCase()}`
  );
  const [guideOpen, setGuideOpen] = useState(false);
  const [camAlertDismissed, setCamAlertDismissed] = useState(false);
  const { videoRef, status, aiReady, startTracking, stopTracking, errorMessage } = useHandTracking();

  useEffect(() => {
    const introTimer = window.setTimeout(() => setToastText(null), 3000);
    return () => window.clearTimeout(introTimer);
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => {
      if (swarmState.showcaseMode && !swarmState.handDetected) {
        cycleFormation(1);
      }
    }, 5500);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    let prevDouble = swarmState.doubleHandMode;
    let prevTheme = swarmState.themeId;
    let prevShowcase = swarmState.showcaseMode;
    let prevHandCount = swarmState.handCount;
    let timer: number | undefined;

    const showToast = (msg: string) => {
      setToastText(msg);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setToastText(null), 1900);
    };

    const unsubscribe = subscribeSwarmUI(() => {
      setTick((t) => t + 1);
      if (swarmState.doubleHandMode !== prevDouble) {
        prevDouble = swarmState.doubleHandMode;
        showToast(swarmState.doubleHandMode ? 'DUAL-HAND MIRROR LOCK ON' : 'SINGLE-HAND MODE');
      }
      if (swarmState.handCount === 2 && prevHandCount !== 2) {
        showToast('DUAL-HAND QUANTUM LINK ESTABLISHED');
      }
      prevHandCount = swarmState.handCount;
      if (swarmState.themeId !== prevTheme) {
        prevTheme = swarmState.themeId;
        showToast(`QI ELEMENT: ${QI_THEMES[swarmState.themeId].name.toUpperCase()}`);
      }
      if (swarmState.showcaseMode !== prevShowcase) {
        prevShowcase = swarmState.showcaseMode;
        showToast(swarmState.showcaseMode ? 'AUTO-SHOWCASE ACTIVE' : 'AUTO-SHOWCASE PAUSED');
      }
    });

    return () => {
      unsubscribe();
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    const unlockAudio = () => {
      if (!qiAudio.isEnabled()) {
        qiAudio.start();
      }
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };
    window.addEventListener('pointerdown', unlockAudio);
    window.addEventListener('keydown', unlockAudio);
    return () => {
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };
  }, []);

  useEffect(() => {
    void startTracking();
  }, [startTracking]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target;
      if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable || ['INPUT', 'SELECT', 'TEXTAREA'].includes(target.tagName))
      ) {
        return;
      }

      const k = e.key.toLowerCase();
      if (k === 'm') setSwarmMode('MOHIT_SEAL');
      else if (e.key === '1') setSwarmMode('PALM_LOTUS');
      else if (e.key === '2') setSwarmMode('SWORD_FOLLOW');
      else if (e.key === '3') setSwarmMode('INDEX_RIBBON');
      else if (e.key === '4') setSwarmMode('FIST_VORTEX');
      else if (e.key === '5') setSwarmMode('SWORD_ARRAY');
      else if (e.key === '6') setSwarmMode('SOVEREIGN_BLADE');
      else if (e.key === '7') setSwarmMode('TORNADO_PILLAR');
      else if (e.key === '8') setSwarmMode('BAGUA_DOME');
      else if (e.key === '9') setSwarmMode('LOTUS_ORBIT');
      else if (k === 'q') setSwarmMode('PHOENIX_WINGS');
      else if (k === 'e') setSwarmMode('GALAXY_SPIRAL');
      else if (e.key === 'ArrowRight') cycleFormation(1);
      else if (e.key === 'ArrowLeft') cycleFormation(-1);
      else if (e.key === '0') toggleDoubleHandMode();
      else if (k === 'f') toggleExpressionAI();
      else if (k === 'z') toggleZenMode();
      else if (k === 'x') toggleLockMode();
      else if (k === 't') cycleQiTheme();
      else if (k === 'c') toggleCinematicOrbit();
      else if (k === 'r') resetCameraView();
      else if (k === 's') toggleShowcaseMode();
      else if (k === 'a') {
        toggleAudioMute();
        qiAudio.syncMute();
      } else if (k === 'g' || e.key === '?') {
        setGuideOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setGuideOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const theme = QI_THEMES[swarmState.themeId];
  const activeInfo = GESTURE_LABELS[swarmState.mode] ?? GESTURE_LABELS.MOHIT_SEAL;
  const realm = getCultivationRealm(swarmState.qiScore);
  const showWebcam = !swarmState.zenMode && (swarmState.webcamActive || status === 'active');

  return (
    <div
      className="hud-layer"
      style={
        {
          '--theme-primary': theme.primaryHex,
          '--theme-secondary': theme.secondaryHex,
          '--theme-border': theme.hudBorder,
          '--theme-glow': theme.hudGlow,
        } as React.CSSProperties
      }
    >
      {swarmState.zenMode ? (
        <div className="zen-exit-wrap">
          <button className="hud-btn glass-mini" onClick={toggleZenMode} title="Exit Zen Mode (Z)">
            ✦ {OWNER_NAME} · EXIT ZEN (Z)
          </button>
        </div>
      ) : (
        <>
          {toastText && (
            <div
              className="hud-toast"
              style={{
                borderColor: theme.hudBorder,
                boxShadow: `0 0 24px ${theme.hudGlow}`,
                color: theme.hotHex,
              }}
            >
              {toastText}
            </div>
          )}

          {/* Top Bar: Futuristic Neural Crest + Control Dock + Dual-Hand PiP */}
          <div className="hud-top">
            <div className="glass-card holo-card crest-card">
              <div className="crest-row">
                <div className="crest-emblem" aria-hidden="true">
                  <svg viewBox="0 0 36 36" width="34" height="34">
                    <circle
                      cx="18"
                      cy="18"
                      r="16"
                      fill="none"
                      stroke={theme.primaryHex}
                      strokeWidth="1.2"
                      strokeDasharray="4 3"
                    />
                    <circle
                      cx="18"
                      cy="18"
                      r="11"
                      fill="none"
                      stroke={theme.secondaryHex}
                      strokeWidth="0.7"
                      opacity="0.6"
                    />
                    <path
                      d="M18 4 L20.5 20 L25 22.5 L19.5 23.5 L18 31 L16.5 23.5 L11 22.5 L15.5 20 Z"
                      fill={theme.secondaryHex}
                    />
                  </svg>
                </div>
                <div className="crest-meta">
                  <div className="crest-name-row">
                    <span className="crest-name">{OWNER_NAME}</span>
                    <span className="crest-rank">
                      {realm.chinese} · {realm.name}
                    </span>
                  </div>
                  <div className="crest-sub">
                    <span>{OWNER_TITLE}</span>
                    <span>·</span>
                    <span style={{ color: theme.secondaryHex }}>
                      {activeInfo.chinese} {activeInfo.title}
                    </span>
                  </div>
                </div>
              </div>

              <div className="crest-stats mono-telemetry">
                <div className="stat-chip">
                  <span
                    className={`badge-dot ${
                      swarmState.handCount === 2
                        ? ''
                        : swarmState.handDetected
                          ? 'gold'
                          : 'inactive'
                    }`}
                  />
                  <span>
                    {swarmState.handCount === 2
                      ? 'HANDS 2/2 DUAL'
                      : swarmState.handDetected
                        ? `HAND 1/2 · ${swarmState.detectedGestureLabel}`
                        : status === 'active'
                          ? aiReady
                            ? 'CAM READY'
                            : 'BOOTING AI'
                          : 'MOUSE/KEYS'}
                  </span>
                </div>
                <div className="stat-chip">
                  <span style={{ color: theme.primaryHex }}>EXPR</span>
                  <strong>{swarmState.expressionLabel}</strong>
                </div>
                <div className="stat-chip">
                  <strong>{swarmState.fps}</strong> FPS
                </div>
                <div className="stat-chip">
                  <strong>{Math.floor(swarmState.qiScore)}</strong> QI
                </div>
              </div>

              {errorMessage && status === 'error' && !camAlertDismissed && (
                <div className="cam-error-box">
                  <span>{errorMessage}</span>
                  <div className="cam-error-actions">
                    <button
                      className="hud-btn active"
                      onClick={() => {
                        setCamAlertDismissed(false);
                        void startTracking();
                      }}
                    >
                      Retry Cam
                    </button>
                    <button className="hud-btn" onClick={() => setCamAlertDismissed(true)}>
                      Hide
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="top-right-col">
              <div className="glass-pill holo-card control-dock">
                <div className="theme-dots" title="Select Qi Element (T)">
                  {QI_THEME_ORDER.map((id) => {
                    const t = QI_THEMES[id];
                    const active = swarmState.themeId === id;
                    return (
                      <button
                        key={id}
                        className={`theme-dot ${active ? 'active' : ''}`}
                        style={{
                          background: `linear-gradient(135deg, ${t.primaryHex}, ${t.secondaryHex})`,
                          boxShadow: active ? `0 0 12px ${t.primaryHex}` : 'none',
                        }}
                        onClick={() => setQiTheme(id)}
                        title={`${t.name} (${t.subtitle})`}
                        aria-label={t.name}
                      />
                    );
                  })}
                </div>

                <span className="divider">|</span>

                <button
                  className={`hud-btn ${swarmState.expressionEnabled ? 'active' : ''}`}
                  onClick={toggleExpressionAI}
                  title="Facial Expression AI (F)"
                >
                  Face AI
                </button>
                <button
                  className={`hud-btn ${swarmState.showcaseMode ? 'active' : ''}`}
                  onClick={toggleShowcaseMode}
                  title="Auto-Showcase Formations + Orbit (S)"
                >
                  Showcase
                </button>
                <button
                  className={`hud-btn ${swarmState.cinematicOrbit ? 'active' : ''}`}
                  onClick={toggleCinematicOrbit}
                  title="Cinematic Auto-Orbit (C)"
                >
                  Orbit
                </button>
                <button
                  className={`hud-btn ${swarmState.doubleHandMode || swarmState.handCount === 2 ? 'active' : ''}`}
                  onClick={toggleDoubleHandMode}
                  title="Double-Hand Mirror/Split Mode (0)"
                >
                  Dual {swarmState.handCount === 2 ? '2/2' : ''}
                </button>
                <button
                  className={`hud-btn ${swarmState.lockMode ? 'active' : ''}`}
                  onClick={toggleLockMode}
                  title="Lock Scale Mode (X)"
                >
                  Lock {swarmState.lockMode ? `${swarmState.lockScale.toFixed(1)}x` : ''}
                </button>
                <button
                  className={`hud-btn ${!swarmState.audioMuted ? 'active' : ''}`}
                  onClick={() => {
                    if (!qiAudio.isEnabled()) qiAudio.start();
                    toggleAudioMute();
                    qiAudio.syncMute();
                  }}
                  title="Toggle Qi Audio (A)"
                >
                  {swarmState.audioMuted ? 'Muted' : 'Sound'}
                </button>
                <button
                  className={`hud-btn ${showWebcam ? 'active' : ''}`}
                  onClick={() => {
                    if (showWebcam) {
                      stopTracking();
                    } else {
                      setCamAlertDismissed(false);
                      void startTracking();
                    }
                  }}
                  title="Toggle Hand & Face Camera"
                >
                  {status === 'loading' ? 'Cam...' : showWebcam ? 'Cam On' : 'Cam Off'}
                </button>
                <button
                  className="hud-btn"
                  onClick={() => setGuideOpen(true)}
                  title="Gestures & Controls Codex (G)"
                >
                  ? Guide
                </button>
                <button className="hud-btn" onClick={toggleZenMode} title="Zen Cinema Mode (Z)">
                  Zen
                </button>
              </div>

              <WebcamPip videoRef={videoRef} visible={showWebcam} aiReady={aiReady} />
            </div>
          </div>

          {/* Bottom Dock: 12 Clickable Formations + Sword Count Slider */}
          <div className="hud-bottom-stack">
            <div className="glass-card holo-card formation-dock">
              <div className="formation-pills">
                {FORMATION_ORDER.map((mode) => {
                  const info = GESTURE_LABELS[mode];
                  const active = swarmState.mode === mode;
                  return (
                    <button
                      key={mode}
                      className={`hud-btn form-btn ${active ? 'active' : ''}`}
                      onClick={() => setSwarmMode(mode)}
                      title={`${info.title} — ${info.subtitle} (Key ${info.keyHint})`}
                    >
                      <span className="form-key">{info.keyHint}</span>
                      <span>{info.shortTitle}</span>
                    </button>
                  );
                })}
              </div>

              <div className="sword-slider-row">
                <span className="slider-hint">
                  2-Hand Dual Link & Face Expressions active · Drag orbit (dbl-click / R reset) · Scroll zoom
                </span>
                <label htmlFor="sword-count-slider" className="sword-count-label">
                  <span>Blades</span>
                  <input
                    id="sword-count-slider"
                    type="range"
                    min={100}
                    max={MAX_SWORDS}
                    step={50}
                    value={swarmState.swordCount}
                    onChange={(e) => setSwordCount(Number(e.target.value))}
                    style={{ accentColor: theme.primaryHex }}
                  />
                  <span className="sword-count-val">{swarmState.swordCount}</span>
                </label>
              </div>
            </div>
          </div>
        </>
      )}

      <GestureGuideModal open={guideOpen} theme={theme} onClose={() => setGuideOpen(false)} />
    </div>
  );
}
