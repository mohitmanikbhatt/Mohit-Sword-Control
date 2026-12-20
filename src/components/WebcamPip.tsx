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

interface CoverRect {
  ox: number;
  oy: number;
  dw: number;
  dh: number;
}

function drawHandSkeleton(
  ctx: CanvasRenderingContext2D,
  lm: LandmarkPoint[],
  rect: CoverRect,
  lineColor: string,
  tipColor: string
) {
  ctx.save();
  ctx.strokeStyle = lineColor;
  ctx.lineWidth = 2;
  for (const [a, b] of HAND_CONNECTIONS) {
    ctx.beginPath();
    ctx.moveTo(rect.ox + lm[a].x * rect.dw, rect.oy + lm[a].y * rect.dh);
    ctx.lineTo(rect.ox + lm[b].x * rect.dw, rect.oy + lm[b].y * rect.dh);
    ctx.stroke();
  }

  for (let i = 0; i < lm.length; i++) {
    const isTip = i === 4 || i === 8 || i === 12 || i === 16 || i === 20;
    ctx.fillStyle = isTip ? tipColor : lineColor;
    ctx.beginPath();
    ctx.arc(rect.ox + lm[i].x * rect.dw, rect.oy + lm[i].y * rect.dh, isTip ? 3.2 : 2.2, 0, Math.PI * 2);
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
      const vid = videoRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const w = canvas.width;
          const h = canvas.height;
          ctx.clearRect(0, 0, w, h);

          // Match CSS object-fit: cover crop/scale so landmarks align 1:1 with video at any webcam aspect ratio
          const vw = vid && vid.videoWidth > 0 ? vid.videoWidth : w;
          const vh = vid && vid.videoHeight > 0 ? vid.videoHeight : h;
          const scale = Math.max(w / vw, h / vh);
          const dw = vw * scale;
          const dh = vh * scale;
          const rect: CoverRect = {
            ox: (w - dw) * 0.5,
            oy: (h - dh) * 0.5,
            dw,
            dh,
          };

          const theme = QI_THEMES[swarmState.themeId];

          // 1. Iron Man Biometric Face-Lock Scanner Overlay
          const fv = swarmState.faceVisor;
          if (fv && swarmState.faceDetected) {
            ctx.save();
            ctx.strokeStyle = theme.primaryHex;
            ctx.lineWidth = 1.25;
            ctx.globalAlpha = 0.78;

            for (const eye of [fv.leftEye, fv.rightEye]) {
              const ex = rect.ox + eye.x * rect.dw;
              const ey = rect.oy + eye.y * rect.dh;
              ctx.beginPath();
              ctx.arc(ex, ey, 6.5, 0, Math.PI * 2);
              ctx.stroke();
              ctx.beginPath();
              ctx.moveTo(ex - 9, ey);
              ctx.lineTo(ex - 4, ey);
              ctx.moveTo(ex + 4, ey);
              ctx.lineTo(ex + 9, ey);
              ctx.stroke();
            }

            const minX = rect.ox + Math.min(fv.leftCheek.x, fv.rightCheek.x) * rect.dw - 6;
            const maxX = rect.ox + Math.max(fv.leftCheek.x, fv.rightCheek.x) * rect.dw + 6;
            const minY = rect.oy + Math.min(fv.leftBrow.y, fv.rightBrow.y) * rect.dh - 12;
            const maxY = rect.oy + fv.chin.y * rect.dh + 6;
            const corner = 8;

            ctx.strokeStyle = theme.secondaryHex;
            ctx.beginPath();
            ctx.moveTo(minX, minY + corner);
            ctx.lineTo(minX, minY);
            ctx.lineTo(minX + corner, minY);
            ctx.moveTo(maxX - corner, minY);
            ctx.lineTo(maxX, minY);
            ctx.lineTo(maxX, minY + corner);
            ctx.moveTo(minX, maxY - corner);
            ctx.lineTo(minX, maxY);
            ctx.lineTo(minX + corner, maxY);
            ctx.moveTo(maxX - corner, maxY);
            ctx.lineTo(maxX, maxY);
            ctx.lineTo(maxX, maxY - corner);
            ctx.stroke();
            ctx.restore();
          }

          // 2. Both Hand Skeletons + Quantum Energy Tether
          const lm1 = swarmState.landmarks;
          const lm2 = swarmState.secondLandmarks;

          if (lm1 && lm1.length >= 21 && lm2 && lm2.length >= 21) {
            ctx.save();
            ctx.strokeStyle = theme.hotHex;
            ctx.lineWidth = 1.6;
            ctx.setLineDash([4, 3]);
            ctx.beginPath();
            ctx.moveTo(rect.ox + lm1[9].x * rect.dw, rect.oy + lm1[9].y * rect.dh);
            ctx.lineTo(rect.ox + lm2[9].x * rect.dw, rect.oy + lm2[9].y * rect.dh);
            ctx.stroke();
            ctx.restore();
          }

          if (lm1 && lm1.length >= 21) {
            drawHandSkeleton(ctx, lm1, rect, theme.primaryHex, theme.secondaryHex);
          }
          if (lm2 && lm2.length >= 21) {
            drawHandSkeleton(ctx, lm2, rect, theme.secondaryHex, theme.hotHex);
          }
        }
      }
      rafId = requestAnimationFrame(drawOverlay);
    };

    rafId = requestAnimationFrame(drawOverlay);
    return () => cancelAnimationFrame(rafId);
  }, [visible, videoRef]);

  const theme = QI_THEMES[swarmState.themeId];
  const handStatus = !aiReady
    ? 'BOOTING NEURAL AI...'
    : swarmState.handCount === 2
      ? '2 HANDS · DUAL LINK'
      : swarmState.handDetected
        ? swarmState.detectedGestureLabel || '1 HAND LOCKED'
        : 'SHOW 1 OR 2 HANDS';

  return (
    <div
      className="webcam-pip holo-card"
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
        {swarmState.faceDetected ? `BIO: ${swarmState.expressionLabel}` : `EXPR: ${swarmState.expressionLabel}`}
      </span>
    </div>
  );
}
