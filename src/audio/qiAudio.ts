import { GestureMode, swarmState } from '../state/swarmStore';

const MODE_PENTATONIC_HZ: Record<GestureMode, number> = {
  MOHIT_SEAL: 587.33,
  ARC_REACTOR: 659.25,
  STARK_ARMORY: 554.37,
  PALM_LOTUS: 523.25,
  SWORD_FOLLOW: 659.25,
  INDEX_RIBBON: 783.99,
  FIST_VORTEX: 392.0,
  SWORD_ARRAY: 880.0,
  SOVEREIGN_BLADE: 293.66,
  TORNADO_PILLAR: 739.99,
  BAGUA_DOME: 440.0,
  LOTUS_ORBIT: 698.46,
  PHOENIX_WINGS: 622.25,
  GALAXY_SPIRAL: 493.88,
  SUPERNOVA_PORTAL: 783.99,
  INFINITY_HELIX: 880.0,
};

class QiAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private windGain: GainNode | null = null;
  private noiseSource: AudioBufferSourceNode | null = null;
  private enabled = false;

  isEnabled(): boolean {
    return this.enabled;
  }

  start(): void {
    if (this.enabled) return;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    const ctx = this.ctx;
    const master = ctx.createGain();
    master.gain.value = swarmState.audioMuted ? 0 : 0.22;
    master.connect(ctx.destination);
    this.masterGain = master;

    const sampleRate = ctx.sampleRate;
    const buffer = ctx.createBuffer(1, sampleRate * 2, sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < data.length; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.04 * white) / 1.04;
      lastOut = data[i];
      data[i] *= 2.4;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 320;
    filter.Q.value = 2.2;

    const windGain = ctx.createGain();
    windGain.gain.value = 0.06;

    source.connect(filter);
    filter.connect(windGain);
    windGain.connect(master);
    source.start();

    this.noiseSource = source;
    this.filter = filter;
    this.windGain = windGain;
    this.enabled = true;
  }

  syncMute(): void {
    if (!this.ctx || !this.masterGain) return;
    this.masterGain.gain.setTargetAtTime(swarmState.audioMuted ? 0 : 0.22, this.ctx.currentTime, 0.05);
  }

  stop(): void {
    this.enabled = false;
    try {
      this.noiseSource?.stop();
    } catch {
      // ignore if already stopped
    }
    this.noiseSource?.disconnect();
    this.filter?.disconnect();
    this.windGain?.disconnect();
    this.masterGain?.disconnect();
    this.noiseSource = null;
    this.filter = null;
    this.windGain = null;
    this.masterGain = null;
    this.ctx = null;
  }

  update(avgSpeed: number): void {
    if (!this.enabled || !this.ctx || !this.filter || !this.windGain) return;
    const now = this.ctx.currentTime;
    const norm = Math.min(1, avgSpeed / 18);
    const targetFreq = 260 + norm * 880;
    const targetGain = swarmState.audioMuted ? 0 : 0.03 + norm * 0.22;
    this.filter.frequency.setTargetAtTime(targetFreq, now, 0.08);
    this.windGain.gain.setTargetAtTime(targetGain, now, 0.08);
  }

  playTransitionChime(mode: GestureMode): void {
    if (!this.enabled || !this.ctx || !this.masterGain || swarmState.audioMuted) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const baseFreq = MODE_PENTATONIC_HZ[mode] ?? 528;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(baseFreq, now);
    osc2.frequency.setValueAtTime(baseFreq * 1.5, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.14, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(this.masterGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.6);
    osc2.stop(now + 0.6);
  }
}

export const qiAudio = new QiAudioEngine();
