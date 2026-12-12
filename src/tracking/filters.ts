import { GestureMode } from '../state/swarmStore';

/**
 * Adaptive 1D One-Euro filter: suppresses micro-jitter when still,
 * while staying responsive during fast hand sweeps.
 */
export class OneEuroFilter {
  private minCutoff: number;
  private beta: number;
  private dCutoff: number;
  private xPrev: number | null = null;
  private dxPrev = 0;
  private tPrev: number | null = null;

  constructor(minCutoff = 1.4, beta = 0.08, dCutoff = 1.0) {
    this.minCutoff = minCutoff;
    this.beta = beta;
    this.dCutoff = dCutoff;
  }

  private alpha(cutoff: number, dt: number): number {
    const tau = 1 / (2 * Math.PI * cutoff);
    return 1 / (1 + tau / dt);
  }

  filter(x: number, timestampSec: number): number {
    if (this.xPrev === null || this.tPrev === null) {
      this.xPrev = x;
      this.tPrev = timestampSec;
      return x;
    }

    const dt = Math.max(1e-4, timestampSec - this.tPrev);
    const dx = (x - this.xPrev) / dt;
    const aD = this.alpha(this.dCutoff, dt);
    const dxHat = aD * dx + (1 - aD) * this.dxPrev;

    const cutoff = this.minCutoff + this.beta * Math.abs(dxHat);
    const a = this.alpha(cutoff, dt);
    const xHat = a * x + (1 - a) * this.xPrev;

    this.xPrev = xHat;
    this.dxPrev = dxHat;
    this.tPrev = timestampSec;
    return xHat;
  }

  reset(initialValue?: number, timestampSec?: number): void {
    this.xPrev = initialValue ?? null;
    this.dxPrev = 0;
    this.tPrev = timestampSec ?? null;
  }
}

/**
 * Prevents 1-2 frame misclassifications when transitioning between hand poses.
 */
export class GestureDebouncer {
  private requiredFrames: number;
  private candidate: GestureMode | null = null;
  private count = 0;
  private current: GestureMode;

  constructor(initial: GestureMode = 'MOHIT_SEAL', requiredFrames = 4) {
    this.current = initial;
    this.requiredFrames = requiredFrames;
  }

  update(next: GestureMode | null): GestureMode {
    if (!next || next === this.current) {
      this.candidate = null;
      this.count = 0;
      return this.current;
    }

    if (next === this.candidate) {
      this.count += 1;
      if (this.count >= this.requiredFrames) {
        this.current = next;
        this.candidate = null;
        this.count = 0;
      }
    } else {
      this.candidate = next;
      this.count = 1;
    }

    return this.current;
  }

  sync(mode: GestureMode): void {
    this.current = mode;
    this.candidate = null;
    this.count = 0;
  }
}
