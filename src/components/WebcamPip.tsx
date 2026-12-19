import { RefObject, useEffect, useRef } from 'react';
import { LandmarkPoint, swarmState } from '../state/swarmStore';
import { QI_THEMES } from '../state/themes';

const HAND_CONNECTIONS: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17],
];

function drawHandSkeleton(
  ctx: CanvasRenderingContext2D,
  lm: LandmarkPoint[],
  w: number,
  h: number,
  lineColor: string,
  tipColor: string
) {
  ctx.save();
  ctx.strokeStyle = lineColor;
  ctx.lineWidth = 2;
  ctx.shadowColor = lineColor;
  ctx.shadowBlur = 6;
  for (const [a, b] of HAND_CONNECTIONS) {
    ctx.beginPath();
    ctx.moveTo(lm[a].x * w, lm[a].y * h);
    ctx.lineTo(lm[b].x * w, lm[b].y * h);
    ctx.stroke();
  }

  for (let i = 0; i < lm.length; i++) {
    const isTip = i === 4 || i === 8 || i === 12 || i === 16 || i === 20;
    ctx.fillStyle = isTip ? tipColor : lineColor;
    ctx.beginPath();
    ctx.arc(lm[i].x * w, lm[i].y * h, isTip ? 3.2 : 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

interface WebcamPipProps {
  videoRef: RefObject<HTMLVideoElement | null>;
  visible: boolean;
  aiReady: boolean;
}

export function WebcamPip({ videoRef, visible, aiReady }: WebcamPipProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!visible) return;
    let rafId = 0;

    const drawOverlay = () => {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const w = canvas.width;
          const h = canvas.height;
          ctx.clearRect(0, 0, w, h);
          const theme = QI_THEMES[swarmState.themeId];

          // 1. Futuristic Cyber-Visor AR overlay on face
          const fv = swarmState.faceVisor;
          if (fv && swarmState.faceDetected) {
            ctx.save();
            ctx.strokeStyle = theme.primaryHex;
            ctx.lineWidth = 1.2;
            ctx.globalAlpha = 0.72;

            // Eye scanner reticles
            for (const eye of [fv.leftEye, fv.rightEye]) {
              const ex = eye.x * w;
              const ey = eye.y * h;
              ctx.beginPath();
              ctx.arc(ex, ey, 6, 0, Math.PI * 2);
              ctx.stroke();
            }

            // Cheek-to-chin cyber jawline V-bracket
            ctx.beginPath();
            ctx.moveTo(fv.leftCheek.x * w, fv.leftCheek.y * h);
            ctx.lineTo(fv.chin.x * w, fv.chin.y * h);
            ctx.lineTo(fv.rightCheek.x * w, fv.rightCheek.y * h);
            ctx.stroke();

            // Brow telemetry bar
            ctx.strokeStyle = theme.secondaryHex;
            ctx.beginPath();
            ctx.moveTo(fv.leftBrow.x * w, fv.leftBrow.y * h);
            ctx.lineTo(fv.rightBrow.x * w, fv.rightBrow.y * h);
            ctx.stroke();
            ctx.restore();
          }

          // 2. Both Hand Skeletons + Quantum Tether
          const lm1 = swarmState.landmarks;
          const lm2 = swarmState.secondLandmarks;

          if (lm1 && lm1.length >= 21 && lm2 && lm2.length >= 21) {
            ctx.save();
            ctx.strokeStyle = theme.hotHex;
            ctx.lineWidth = 1.6;
            ctx.setLineDash([4, 3]);
            ctx.beginPath();
            ctx.moveTo(lm1[9].x * w, lm1[9].y * h);
            ctx.lineTo(lm2[9].x * w, lm2[9].y * h);
            ctx.stroke();
            ctx.restore();
          }

          if (lm1 && lm1.length >= 21) {
            drawHandSkeleton(ctx, lm1, w, h, theme.primaryHex, theme.secondaryHex);
          }
          if (lm2 && lm2.length >= 21) {
            drawHandSkeleton(ctx, lm2, w, h, theme.secondaryHex, theme.hotHex);
          }
        }
      }
      rafId = requestAnimationFrame(drawOverlay);
    };

    rafId = requestAnimationFrame(drawOverlay);
    return () => cancelAnimationFrame(rafId);
  }, [visible]);

  const theme = QI_THEMES[swarmState.themeId];
  const handStatus = !aiReady
    ? 'BOOTING NEURAL AI...'
    : swarmState.handCount === 2
      ? `2 HANDS · DUAL LINK`
      : swarmState.handDetected
        ? swarmState.detectedGestureLabel || '1 HAND LOCKED'
        : 'SHOW 1 OR 2 HANDS';

  return (
    <div
      className="webcam-pip holo-frame"
      style={{
        display: visible ? 'block' : 'none',
        borderColor: theme.hudBorder,
        boxShadow: `0 8px 30px rgba(0,0,0,0.65), 0 0 22px ${theme.hudGlow}`,
      }}
    >
      <video ref={videoRef} autoPlay playsInline muted />
      <canvas ref={canvasRef} width={224} height={168} />
      <span className="pip-label pip-top" style={{ color: aiReady ? theme.secondaryHex : '#cbd5e1' }}>
        {handStatus}
      </span>
      <span className="pip-label pip-bottom" style={{ color: theme.primaryHex }}>
        EXPR: {swarmState.expressionLabel}
      </span>
    </div>
  );
}
