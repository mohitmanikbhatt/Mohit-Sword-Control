/**
 * Generates crisp 3D calligraphic stroke samples for "M O H I T"
 * so flying swords assemble into Mohit Manik Bhatt's glowing name formation.
 */

export interface NameSample {
  x: number;
  y: number;
  dx: number;
  dy: number;
}

type Segment = [number, number, number, number];

// Each letter defined in local [0..1] x [-1..1] coordinates
const LETTER_SEGMENTS: Record<string, Segment[]> = {
  M: [
    [0.0, -1.0, 0.0, 1.0],
    [0.0, 1.0, 0.5, -0.15],
    [0.5, -0.15, 1.0, 1.0],
    [1.0, 1.0, 1.0, -1.0],
  ],
  O: [
    [0.18, 1.0, 0.82, 1.0],
    [0.82, 1.0, 1.0, 0.6],
    [1.0, 0.6, 1.0, -0.6],
    [1.0, -0.6, 0.82, -1.0],
    [0.82, -1.0, 0.18, -1.0],
    [0.18, -1.0, 0.0, -0.6],
    [0.0, -0.6, 0.0, 0.6],
    [0.0, 0.6, 0.18, 1.0],
  ],
  H: [
    [0.0, -1.0, 0.0, 1.0],
    [0.0, 0.05, 1.0, 0.05],
    [1.0, -1.0, 1.0, 1.0],
  ],
  I: [
    [0.12, 1.0, 0.88, 1.0],
    [0.5, 1.0, 0.5, -1.0],
    [0.12, -1.0, 0.88, -1.0],
  ],
  T: [
    [0.0, 1.0, 1.0, 1.0],
    [0.5, 1.0, 0.5, -1.0],
  ],
};

function buildNameSamples(word: string, sampleCount: number): NameSample[] {
  const letters = word.split('');
  const letterWidth = 2.05;
  const letterGap = 0.85;
  const letterHeightScale = 1.95;
  const totalWidth = letters.length * letterWidth + (letters.length - 1) * letterGap;
  const startX = -totalWidth * 0.5;

  const allSegments: { x0: number; y0: number; x1: number; y1: number; len: number }[] = [];
  let totalLen = 0;

  letters.forEach((ch, idx) => {
    const segs = LETTER_SEGMENTS[ch];
    if (!segs) return;
    const ox = startX + idx * (letterWidth + letterGap);
    for (const [ax, ay, bx, by] of segs) {
      const x0 = ox + ax * letterWidth;
      const y0 = ay * letterHeightScale;
      const x1 = ox + bx * letterWidth;
      const y1 = by * letterHeightScale;
      const len = Math.hypot(x1 - x0, y1 - y0);
      totalLen += len;
      allSegments.push({ x0, y0, x1, y1, len });
    }
  });

  const out: NameSample[] = [];
  for (let i = 0; i < sampleCount; i++) {
    const targetDist = ((i + 0.5) / sampleCount) * totalLen;
    let acc = 0;
    let chosen = allSegments[allSegments.length - 1];
    let localT = 0;

    for (const seg of allSegments) {
      if (acc + seg.len >= targetDist) {
        chosen = seg;
        localT = seg.len > 1e-5 ? (targetDist - acc) / seg.len : 0;
        break;
      }
      acc += seg.len;
    }

    const x = chosen.x0 + (chosen.x1 - chosen.x0) * localT;
    const y = chosen.y0 + (chosen.y1 - chosen.y0) * localT;
    const len = chosen.len || 1;
    out.push({
      x,
      y,
      dx: (chosen.x1 - chosen.x0) / len,
      dy: (chosen.y1 - chosen.y0) / len,
    });
  }

  return out;
}

// Precompute a high-resolution lookup table once (zero allocations in useFrame)
const TABLE_SIZE = 1600;
export const MOHIT_NAME_SAMPLES: NameSample[] = buildNameSamples('MOHIT', TABLE_SIZE);
