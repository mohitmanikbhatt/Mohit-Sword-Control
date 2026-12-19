import { FormEvent, useEffect, useRef, useState } from 'react';
import { qiAudio } from '../audio/qiAudio';
import { jarvisEngine } from '../ai/jarvisEngine';
import {
  cycleFormation,
  cycleQiTheme,
  cycleQualityMode,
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
  toggleAiPersona,
  toggleAiVoice,
  toggleAudioMute,
  toggleCinematicOrbit,
  toggleDoubleHandMode,
  toggleExpressionAI,
  toggleHousePartyProtocol,
  toggleLockMode,
  toggleOverdriveMode,
  toggleShowcaseMode,
  toggleZenMode,
} from '../state/swarmStore';
import { QI_THEME_ORDER, QI_THEMES } from '../state/themes';
import { useHandTracking } from '../tracking/useHandTracking';
import { GestureGuideModal } from './GestureGuideModal';
import { IronManVisorSvg } from './IronManVisorSvg';
import { WebcamPip } from './WebcamPip';

export function HudOverlay() {
  const [, setTick] = useState(0);
  const [toastText, setToastText] = useState<string | null>(
    `STARK NEURAL OS · ${OWNER_NAME.toUpperCase()}`
  );
  const [guideOpen, setGuideOpen] = useState(false);
  const [cmdInput, setCmdInput] = useState('');
  const [camAlertDismissed, setCamAlertDismissed] = useState(false);
  const bootedRef = useRef(false);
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
    }, 5200);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    let prevDouble = swarmState.doubleHandMode;
    let prevTheme = swarmState.themeId;
    let prevShowcase = swarmState.showcaseMode;
    let prevHandCount = swarmState.handCount;
    let prevMode = swarmState.mode;
    let prevOverdrive = swarmState.overdriveMode;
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
        jarvisEngine.speak(
          swarmState.aiPersona === 'JARVIS'
            ? 'Dual-hand telemetry synchronized, Mr. Bhatt.'
            : 'Both hands locked, Boss.'
        );
      }
      prevHandCount = swarmState.handCount;
      if (swarmState.mode !== prevMode) {
        prevMode = swarmState.mode;
        if (swarmState.mode === 'ARC_REACTOR') {
          jarvisEngine.speak('Arc Reactor core online.');
        } else if (swarmState.mode === 'STARK_ARMORY') {
          jarvisEngine.speak('Mark 85 gyro armory deployed.');
        } else if (swarmState.mode === 'MOHIT_SEAL') {
          jarvisEngine.speak('Mohit Sovereign Seal engaged.');
        }
      }
      if (swarmState.themeId !== prevTheme) {
        prevTheme = swarmState.themeId;
        showToast(`SUIT MATRIX: ${QI_THEMES[swarmState.themeId].name.toUpperCase()}`);
      }
      if (swarmState.overdriveMode !== prevOverdrive) {
        prevOverdrive = swarmState.overdriveMode;
        showToast(
          swarmState.overdriveMode ? '⚡ HYPER OVERDRIVE · 2,000 BLADES' : 'OVERDRIVE STANDBY'
        );
      }
      if (swarmState.showcaseMode !== prevShowcase) {
        prevShowcase = swarmState.showcaseMode;
        showToast(swarmState.showcaseMode ? 'HOUSE PARTY / SHOWCASE ACTIVE' : 'SHOWCASE PAUSED');
      }
    });

    return () => {
      unsubscribe();
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    const unlockAudioAndVoice = () => {
      if (!qiAudio.isEnabled()) {
        qiAudio.start();
      }
      if (!bootedRef.current) {
        bootedRef.current = true;
        jarvisEngine.announceBoot();
      }
      window.removeEventListener('pointerdown', unlockAudioAndVoice);
      window.removeEventListener('keydown', unlockAudioAndVoice);
    };
    window.addEventListener('pointerdown', unlockAudioAndVoice);
    window.addEventListener('keydown', unlockAudioAndVoice);
    return () => {
      window.removeEventListener('pointerdown', unlockAudioAndVoice);
      window.removeEventListener('keydown', unlockAudioAndVoice);
    };
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }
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
      else if (k === 'k') setSwarmMode('ARC_REACTOR');
      else if (k === 'l') setSwarmMode('STARK_ARMORY');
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
      else if (k === 'p') setSwarmMode('SUPERNOVA_PORTAL');
      else if (k === 'u') setSwarmMode('INFINITY_HELIX');
      else if (k === 'o') {
        toggleOverdriveMode();
        jarvisEngine.speak(
          swarmState.overdriveMode
            ? 'Hyper Overdrive engaged. Maximum reactor output.'
            : 'Overdrive standing down.',
          true
        );
      }
      else if (e.key === 'ArrowRight') cycleFormation(1);
      else if (e.key === 'ArrowLeft') cycleFormation(-1);
      else if (e.key === '0') toggleDoubleHandMode();
      else if (k === 'f') toggleExpressionAI();
      else if (k === 'j') {
        const next = toggleAiPersona();
        jarvisEngine.speak(
          next === 'JARVIS'
            ? 'J.A.R.V.I.S. active, Mr. Bhatt.'
            : 'F.R.I.D.A.Y. online, Boss.',
          true
        );
      } else if (k === 'v') {
        jarvisEngine.toggleVoiceCommands();
      } else if (k === 'h') {
        toggleHousePartyProtocol();
        jarvisEngine.speak(
          swarmState.housePartyMode
            ? 'House Party Protocol engaged. All suits airborne.'
            : 'Standing down House Party Protocol.',
          true
        );
      } else if (k === 'z') toggleZenMode();
      else if (k === 'x') toggleLockMode();
      else if (k === 't') cycleQiTheme();
      else if (k === 'c') toggleCinematicOrbit();
      else if (k === 'b') {
        const q = cycleQualityMode();
        setToastText(`PERFORMANCE MODE: ${q.toUpperCase()}`);
      }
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

  const handleCommandSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!cmdInput.trim()) return;
    jarvisEngine.executeCommand(cmdInput);
    setCmdInput('');
  };

  const theme = QI_THEMES[swarmState.themeId];
  const activeInfo = GESTURE_LABELS[swarmState.mode] ?? GESTURE_LABELS.MOHIT_SEAL;
  const realm = getCultivationRealm(swarmState.qiScore);
  const showWebcam = !swarmState.zenMode && (swarmState.webcamActive || status === 'active');
  const reactorPower = Math.min(
    100,
    Math.round(
      (swarmState.overdriveMode ? 75 : 35) +
        swarmState.expressionIntensity * 30 +
        Math.min(swarmState.avgSpeed * 2.2, 30)
    )
  );
  const machSpeed = (0.8 + swarmState.avgSpeed * 0.28 + (swarmState.overdriveMode ? 2.4 : 0)).toFixed(1);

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
      <IronManVisorSvg
        theme={theme}
        aiSpeaking={swarmState.aiSpeaking}
        houseParty={swarmState.housePartyMode}
        overdrive={swarmState.overdriveMode}
        reactorPower={reactorPower}
        machSpeed={machSpeed}
      />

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

          {/* Top Bar: Stark AI Biometric Crest + Tactical Control Dock + Dual-Hand PiP */}
          <div className="hud-top">
            <div className="glass-card holo-card crest-card">
              <div className="crest-row">
                <div className="crest-emblem" aria-hidden="true">
                  <svg viewBox="0 0 36 36" width="36" height="36">
                    <circle
                      cx="18"
                      cy="18"
                      r="16"
                      fill="none"
                      stroke={theme.primaryHex}
                      strokeWidth="1.2"
                      strokeDasharray="4 3"
                    />
                    <polygon
                      points="18,6 28,24 8,24"
                      fill="none"
                      stroke={theme.secondaryHex}
                      strokeWidth="1.1"
                      opacity="0.8"
                    />
                    <path
                      d="M18 5 L20.2 19.5 L24 22 L19.2 23 L18 30 L16.8 23 L12 22 L15.8 19.5 Z"
                      fill={theme.primaryHex}
                    />
                  </svg>
                </div>
                <div className="crest-meta">
                  <div className="crest-name-row">
                    <span className="crest-name">{OWNER_NAME}</span>
                    <span className="crest-rank">{realm.name}</span>
                    <button
                      className={`ai-pill-btn ${swarmState.aiPersona === 'JARVIS' ? 'jarvis' : 'friday'}`}
                      onClick={() => {
                        const next = toggleAiPersona();
                        jarvisEngine.speak(
                          next === 'JARVIS'
                            ? 'J.A.R.V.I.S. active, Mr. Bhatt.'
                            : 'F.R.I.D.A.Y. online, Boss.',
                          true
                        );
                      }}
                      title="Switch between J.A.R.V.I.S. and F.R.I.D.A.Y. (Key J)"
                    >
                      {swarmState.aiPersona === 'JARVIS' ? 'J.A.R.V.I.S.' : 'F.R.I.D.A.Y.'}
                    </button>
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

              {/* AI Voice Waveform & Status Log */}
              <div className="ai-comm-bar">
                <div className={`ai-wave ${swarmState.aiSpeaking || swarmState.micListening ? 'active' : ''}`}>
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                </div>
                <span className="ai-log-text">{swarmState.aiLog}</span>
                <button
                  className={`hud-btn mini-btn ${swarmState.voiceEnabled ? 'active' : ''}`}
                  onClick={toggleAiVoice}
                  title="Toggle AI Voice Speech Output"
                >
                  {swarmState.voiceEnabled ? 'TTS On' : 'TTS Off'}
                </button>
              </div>

              {/* Command Input + Mic */}
              <form className="ai-cmd-form" onSubmit={handleCommandSubmit}>
                <input
                  type="text"
                  className="ai-cmd-input"
                  value={cmdInput}
                  onChange={(e) => setCmdInput(e.target.value)}
                  placeholder={`Ask ${swarmState.aiPersona}: "arc core", "house party", "mark 85"...`}
                />
                <button type="submit" className="hud-btn mini-btn active">
                  Run
                </button>
                <button
                  type="button"
                  className={`hud-btn mini-btn ${swarmState.micListening ? 'active mic-live' : ''}`}
                  onClick={() => jarvisEngine.toggleVoiceCommands()}
                  title="Voice Command Mic (Key V)"
                >
                  {swarmState.micListening ? 'Mic Live' : 'Mic (V)'}
                </button>
              </form>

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
                            ? 'OPTICS READY'
                            : 'BOOTING AI'
                          : 'MANUAL'}
                  </span>
                </div>
                <div className="stat-chip">
                  <span style={{ color: theme.primaryHex }}>BIO</span>
                  <strong>{swarmState.expressionLabel}</strong>
                </div>
                <div className="stat-chip">
                  <span style={{ color: theme.secondaryHex }}>CORE</span>
                  <strong>{reactorPower}%</strong>
                </div>
                <div className="stat-chip">
                  <strong>{swarmState.fps}</strong> FPS{swarmState.lowPowerActive ? ' (ECO)' : ''}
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
                <div className="theme-dots" title="Select Suit Matrix Theme (T)">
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
                  className={`hud-btn ${swarmState.overdriveMode ? 'active mic-live' : ''}`}
                  onClick={() => {
                    toggleOverdriveMode();
                    jarvisEngine.speak(
                      swarmState.overdriveMode
                        ? 'Hyper Overdrive engaged. Maximum reactor output.'
                        : 'Overdrive standing down.',
                      true
                    );
                  }}
                  title="Hyper Overdrive: 2,000 Blades + Plasma Arcs + Warp Stars (Key O)"
                >
                  Overdrive
                </button>
                <button
                  className={`hud-btn ${swarmState.housePartyMode ? 'active' : ''}`}
                  onClick={() => {
                    toggleHousePartyProtocol();
                    jarvisEngine.speak(
                      swarmState.housePartyMode
                        ? 'House Party Protocol engaged. All suits airborne.'
                        : 'Standing down House Party Protocol.',
                      true
                    );
                  }}
                  title="House Party Protocol (Key H)"
                >
                  House Party
                </button>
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
                  title="Toggle Ambient Synth (A)"
                >
                  {swarmState.audioMuted ? 'Muted' : 'Synth'}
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
                  title="Toggle Hand & Face Optics"
                >
                  {status === 'loading' ? 'Cam...' : showWebcam ? 'Cam On' : 'Cam Off'}
                </button>
                <button
                  className={`hud-btn ${swarmState.qualityMode === 'eco' || swarmState.lowPowerActive ? 'active' : ''}`}
                  onClick={() => {
                    const q = cycleQualityMode();
                    setToastText(`PERFORMANCE MODE: ${q.toUpperCase()}`);
                  }}
                  title="Cycle Performance Mode: Auto / Eco (Low-End 60 FPS) / Balanced / Ultra (Key B)"
                >
                  Perf: {swarmState.qualityMode.toUpperCase()}
                </button>
                <button
                  className="hud-btn"
                  onClick={() => setGuideOpen(true)}
                  title="Stark Codex & Commands (G)"
                >
                  ? Codex
                </button>
                <button className="hud-btn" onClick={toggleZenMode} title="Zen Cinema Mode (Z)">
                  Zen
                </button>
              </div>

              <WebcamPip videoRef={videoRef} visible={showWebcam} aiReady={aiReady} />
            </div>
          </div>

          {/* Bottom Dock: 14 Clickable Formations + Nano-Blade Count Slider */}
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
                  Say or type "Arc Core", "House Party", "Mark 85" · Drag orbit (dbl-click / R reset) · Scroll zoom
                </span>
                <label htmlFor="sword-count-slider" className="sword-count-label">
                  <span>Nano-Blades</span>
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
