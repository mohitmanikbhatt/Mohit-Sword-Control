import { RefObject, useEffect, useRef } from 'react';
import { swarmState } from '../state/swarmStore';
import { QI_THEMES } from '../state/themes';

const HAND_CONNECTIONS: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17],
];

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
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          const lm = swarmState.landmarks;
          const theme = QI_THEMES[swarmState.themeId];
          if (lm && lm.length >= 21) {
            ctx.strokeStyle = theme.primaryHex;
            ctx.lineWidth = 2;
            for (const [a, b] of HAND_CONNECTIONS) {
              ctx.beginPath();
              ctx.moveTo(lm[a].x * canvas.width, lm[a].y * canvas.height);
              ctx.lineTo(lm[b].x * canvas.width, lm[b].y * canvas.height);
              ctx.stroke();
            }

            for (let i = 0; i < lm.length; i++) {
              ctx.fillStyle = i === 8 || i === 12 ? theme.secondaryHex : theme.primaryHex;
              ctx.beginPath();
              ctx.arc(lm[i].x * canvas.width, lm[i].y * canvas.height, 3, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      }
      rafId = requestAnimationFrame(drawOverlay);
    };

    rafId = requestAnimationFrame(drawOverlay);
    return () => cancelAnimationFrame(rafId);
  }, [visible]);

  const theme = QI_THEMES[swarmState.themeId];
  const labelText = !aiReady
    ? 'LOADING AI...'
    : swarmState.handDetected
      ? swarmState.detectedGestureLabel || 'HAND LOCKED'
      : 'SHOW HAND';

  return (
    <div
      className="webcam-pip"
      style={{
        display: visible ? 'block' : 'none',
        borderColor: theme.hudBorder,
        boxShadow: `0 8px 28px rgba(0,0,0,0.6), 0 0 18px ${theme.hudGlow}`,
      }}
    >
      <video ref={videoRef} autoPlay playsInline muted />
      <canvas ref={canvasRef} width={192} height={144} />
      <span className="pip-label" style={{ color: aiReady ? theme.secondaryHex : '#cbd5e1' }}>
        {labelText}
      </span>
    </div>
  );
}
