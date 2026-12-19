import {
  GESTURE_LABELS,
  getCultivationRealm,
  notifySwarmUI,
  OWNER_NAME,
  resetCameraView,
  setAiPersona,
  setQiTheme,
  setSwarmMode,
  setSwordCount,
  swarmState,
  toggleAudioMute,
  toggleCinematicOrbit,
  toggleDoubleHandMode,
  toggleExpressionAI,
  toggleHousePartyProtocol,
  toggleOverdriveMode,
  toggleShowcaseMode,
  toggleZenMode,
} from '../state/swarmStore';
import { QI_THEMES } from '../state/themes';
import { qiAudio } from '../audio/qiAudio';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: ((ev: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
}

class JarvisAssistantEngine {
  private recognition: SpeechRecognitionLike | null = null;
  private lastSpokenMs = 0;

  isVoiceInputSupported(): boolean {
    if (typeof window === 'undefined') return false;
    const w = window as unknown as Record<string, unknown>;
    return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
  }

  speak(text: string, force = false): void {
    swarmState.aiLog = text;
    notifySwarmUI();

    if (!swarmState.voiceEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }

    const now = Date.now();
    if (!force && now - this.lastSpokenMs < 2400) {
      return;
    }
    this.lastSpokenMs = now;

    try {
      const synth = window.speechSynthesis;
      synth.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      const voices = synth.getVoices();

      if (swarmState.aiPersona === 'JARVIS') {
        utter.pitch = 0.92;
        utter.rate = 1.03;
        const preferred =
          voices.find((v) => /en-GB/i.test(v.lang) && /george|daniel|ryan|male/i.test(v.name)) ||
          voices.find((v) => /en-GB/i.test(v.lang)) ||
          voices.find((v) => /en/i.test(v.lang));
        if (preferred) utter.voice = preferred;
      } else {
        utter.pitch = 1.12;
        utter.rate = 1.06;
        const preferred =
          voices.find((v) => /en-IE|en-GB/i.test(v.lang) && /female|moira|sonia|libby|kate|samantha/i.test(v.name)) ||
          voices.find((v) => /female|zira|aria|jenny|samantha/i.test(v.name)) ||
          voices.find((v) => /en/i.test(v.lang));
        if (preferred) utter.voice = preferred;
      }

      utter.volume = 0.85;
      utter.onstart = () => {
        swarmState.aiSpeaking = true;
        notifySwarmUI();
      };
      utter.onend = () => {
        swarmState.aiSpeaking = false;
        notifySwarmUI();
      };
      utter.onerror = () => {
        swarmState.aiSpeaking = false;
        notifySwarmUI();
      };
      synth.speak(utter);
    } catch {
      swarmState.aiSpeaking = false;
    }
  }

  announceBoot(): void {
    const line =
      swarmState.aiPersona === 'JARVIS'
        ? `Welcome back, Mr. Bhatt. All nano-blade systems are online.`
        : `Systems hot, Boss. Mark 85 blade matrix standing by.`;
    this.speak(line, true);
  }

  toggleVoiceCommands(): void {
    if (swarmState.micListening) {
      this.stopListening();
      return;
    }
    this.startListening();
  }

  startListening(): void {
    if (typeof window === 'undefined') return;
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const Rec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Rec) {
      this.speak('Voice microphone API is unavailable in this browser. Use the command bar instead.', true);
      return;
    }

    try {
      const rec = new Rec();
      rec.continuous = true;
      rec.interimResults = false;
      rec.lang = 'en-US';

      rec.onresult = (event) => {
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const res = event.results[i];
          if (res.isFinal) {
            const transcript = res[0]?.transcript?.trim();
            if (transcript) {
              this.executeCommand(transcript);
            }
          }
        }
      };

      rec.onerror = (ev) => {
        swarmState.micListening = false;
        swarmState.aiLog =
          ev.error === 'not-allowed'
            ? 'Microphone permission denied. Use typed commands or allow mic access.'
            : `Voice sensor paused (${ev.error || 'unavailable'}).`;
        notifySwarmUI();
      };

      rec.onend = () => {
        if (swarmState.micListening) {
          // Keep active session running until user stops it
          try {
            rec.start();
          } catch {
            swarmState.micListening = false;
            notifySwarmUI();
          }
        }
      };

      rec.start();
      this.recognition = rec;
      swarmState.micListening = true;
      this.speak(
        swarmState.aiPersona === 'JARVIS'
          ? 'Voice link active, Mr. Bhatt. Listening.'
          : 'Mic live, Boss. Give the word.',
        true
      );
    } catch {
      swarmState.micListening = false;
      this.speak('Could not open voice microphone. Use the command bar.', true);
    }
  }

  stopListening(): void {
    swarmState.micListening = false;
    try {
      this.recognition?.stop();
    } catch {
      // ignore
    }
    this.recognition = null;
    swarmState.aiLog = 'Voice microphone standby.';
    notifySwarmUI();
  }

  executeCommand(rawInput: string): string {
    const cmd = rawInput.toLowerCase().trim();
    const isFriday = swarmState.aiPersona === 'FRIDAY';
    const honorific = isFriday ? 'Boss' : 'Mr. Bhatt';

    if (!cmd) return swarmState.aiLog;

    if (cmd.includes('friday') && !cmd.includes('jarvis')) {
      setAiPersona('FRIDAY');
      const msg = 'F.R.I.D.A.Y. online, Boss. Combat HUD calibrated.';
      this.speak(msg, true);
      return msg;
    }
    if (cmd.includes('jarvis')) {
      setAiPersona('JARVIS');
      const msg = 'At your service, Mr. Bhatt. J.A.R.V.I.S. active.';
      this.speak(msg, true);
      return msg;
    }

    if (cmd.includes('house party')) {
      if (!swarmState.housePartyMode) toggleHousePartyProtocol();
      const msg = `Initiating House Party Protocol, ${honorific}. All armory blades deployed.`;
      this.speak(msg, true);
      return msg;
    }
    if (cmd.includes('overdrive') || cmd.includes('unreal') || cmd.includes('hyper')) {
      toggleOverdriveMode();
      const msg = swarmState.overdriveMode
        ? `Hyper Overdrive engaged, ${honorific}. Quantum core and plasma arcs at maximum output.`
        : `Hyper Overdrive standing down, ${honorific}.`;
      this.speak(msg, true);
      return msg;
    }
    if (cmd.includes('portal') || cmd.includes('wormhole') || cmd.includes('rift')) {
      setSwarmMode('SUPERNOVA_PORTAL');
      const msg = `Opening quantum wormhole portal, ${honorific}.`;
      this.speak(msg, true);
      return msg;
    }
    if (cmd.includes('helix') || cmd.includes('dna')) {
      setSwarmMode('INFINITY_HELIX');
      const msg = `Aligning cosmic neural helix, ${honorific}.`;
      this.speak(msg, true);
      return msg;
    }
    if (cmd.includes('stand down') || cmd.includes('stop house party')) {
      if (swarmState.housePartyMode) toggleHousePartyProtocol();
      const msg = `Standing down House Party Protocol, ${honorific}.`;
      this.speak(msg, true);
      return msg;
    }

    if (cmd.includes('arc') || cmd.includes('reactor') || cmd.includes('unibeam')) {
      setSwarmMode('ARC_REACTOR');
      setQiTheme('arc');
      const msg = `Arc Reactor core stabilized at peak output, ${honorific}.`;
      this.speak(msg, true);
      return msg;
    }
    if (cmd.includes('mark 85') || cmd.includes('armory') || cmd.includes('iron man') || cmd.includes('suit')) {
      setSwarmMode('STARK_ARMORY');
      setQiTheme('stark');
      const msg = `Mark 85 gyro armory grid deployed, ${honorific}.`;
      this.speak(msg, true);
      return msg;
    }
    if (cmd.includes('mohit') || cmd.includes('name') || cmd.includes('seal')) {
      setSwarmMode('MOHIT_SEAL');
      const msg = `Projecting Sovereign Name Seal for ${OWNER_NAME}.`;
      this.speak(msg, true);
      return msg;
    }
    if (cmd.includes('shield') || cmd.includes('bagua') || cmd.includes('defend')) {
      setSwarmMode('BAGUA_DOME');
      const msg = `Defensive perimeter shield active, ${honorific}.`;
      this.speak(msg, true);
      return msg;
    }
    if (cmd.includes('giant') || cmd.includes('blade') || cmd.includes('excalibur') || cmd.includes('sword')) {
      if (cmd.includes('rain') || cmd.includes('storm')) {
        setSwarmMode('SWORD_ARRAY');
      } else if (cmd.includes('galaxy')) {
        setSwarmMode('GALAXY_SPIRAL');
      } else {
        setSwarmMode('SOVEREIGN_BLADE');
      }
      const msg = `${GESTURE_LABELS[swarmState.mode].title} locked, ${honorific}.`;
      this.speak(msg, true);
      return msg;
    }
    if (cmd.includes('phoenix') || cmd.includes('wings')) {
      setSwarmMode('PHOENIX_WINGS');
      const msg = `Phoenix blade wings unfurled, ${honorific}.`;
      this.speak(msg, true);
      return msg;
    }
    if (cmd.includes('galaxy') || cmd.includes('nebula')) {
      setSwarmMode('GALAXY_SPIRAL');
      const msg = `Cosmic spiral matrix engaged, ${honorific}.`;
      this.speak(msg, true);
      return msg;
    }
    if (cmd.includes('tornado') || cmd.includes('pillar')) {
      setSwarmMode('TORNADO_PILLAR');
      const msg = `Sky-piercing vortex active, ${honorific}.`;
      this.speak(msg, true);
      return msg;
    }
    if (cmd.includes('ribbon') || cmd.includes('bridge')) {
      setSwarmMode('INDEX_RIBBON');
      const msg = `Energy ribbon array aligned, ${honorific}.`;
      this.speak(msg, true);
      return msg;
    }
    if (cmd.includes('lotus') || cmd.includes('sphere') || cmd.includes('palm')) {
      setSwarmMode('PALM_LOTUS');
      const msg = `Radial energy burst sphere ready, ${honorific}.`;
      this.speak(msg, true);
      return msg;
    }
    if (cmd.includes('orb') || cmd.includes('dragon')) {
      setSwarmMode('FIST_VORTEX');
      const msg = `Spiral dragon orb stabilized, ${honorific}.`;
      this.speak(msg, true);
      return msg;
    }

    if (cmd.includes('max') || cmd.includes('full power') || cmd.includes('2000')) {
      setSwordCount(2000);
      const msg = `Diverting auxiliary power: 2,000 nano-blades online, ${honorific}.`;
      this.speak(msg, true);
      return msg;
    }
    if (cmd.includes('orbit')) {
      toggleCinematicOrbit();
      const msg = swarmState.cinematicOrbit
        ? `Orbital telemetry sweep active, ${honorific}.`
        : `Orbital camera locked, ${honorific}.`;
      this.speak(msg, true);
      return msg;
    }
    if (cmd.includes('showcase')) {
      toggleShowcaseMode();
      const msg = swarmState.showcaseMode
        ? `Tactical showcase sequence engaged, ${honorific}.`
        : `Showcase sequence halted.`;
      this.speak(msg, true);
      return msg;
    }
    if (cmd.includes('dual')) {
      toggleDoubleHandMode();
      const msg = `Dual-hand neural link toggled, ${honorific}.`;
      this.speak(msg, true);
      return msg;
    }
    if (cmd.includes('face')) {
      toggleExpressionAI();
      const msg = swarmState.expressionEnabled ? 'Biometric expression scanner online.' : 'Biometric expression scanner paused.';
      this.speak(msg, true);
      return msg;
    }
    if (cmd.includes('reset')) {
      resetCameraView();
      const msg = `Camera optics recentered, ${honorific}.`;
      this.speak(msg, true);
      return msg;
    }
    if (cmd.includes('zen') || cmd.includes('clean') || cmd.includes('hide hud')) {
      toggleZenMode();
      return 'Zen cinema display toggled.';
    }
    if (cmd.includes('mute') || cmd.includes('quiet') || cmd.includes('sound')) {
      toggleAudioMute();
      qiAudio.syncMute();
      return swarmState.audioMuted ? 'Audio synth muted.' : 'Audio synth restored.';
    }

    // Theme voice switches
    for (const theme of Object.values(QI_THEMES)) {
      if (cmd.includes(theme.id) || cmd.includes(theme.name.toLowerCase())) {
        setQiTheme(theme.id);
        const msg = `Switched suit matrix to ${theme.name}, ${honorific}.`;
        this.speak(msg, true);
        return msg;
      }
    }

    if (cmd.includes('status') || cmd.includes('diagnostic') || cmd.includes('report')) {
      const realm = getCultivationRealm(swarmState.qiScore);
      const msg = `${realm.name} online at ${swarmState.fps} FPS. ${swarmState.swordCount} blades active, ${swarmState.handCount} hands tracked, expression ${swarmState.expressionLabel}.`;
      this.speak(msg, true);
      return msg;
    }

    const fallback = `Directive "${rawInput}" logged, ${honorific}. Try "Arc Core", "Mark 85", "House Party", "Shield", "Max Power", or "Status".`;
    this.speak(fallback, true);
    return fallback;
  }
}

export const jarvisEngine = new JarvisAssistantEngine();
