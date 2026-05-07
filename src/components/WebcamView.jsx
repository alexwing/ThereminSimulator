import { forwardRef, useEffect, useRef, useState } from 'react';
import { handBoundingBox } from '../utils/mapping.js';

const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17],
];

const HAND_COLORS = {
  Right: '#00e5ff',
  Left: '#ff2bd6',
};

const DEFAULT_VIZ = {
  showSkeleton: true,
  showLandmarks: true,
  showKeyPoint: true,
  showBoundingBox: false,
  showActiveBand: true,
};

const WebcamView = forwardRef(function WebcamView(
  { videoRef, hands, viz = DEFAULT_VIZ, activeMargin = 0 },
  ref
) {
  const canvasRef = useRef(null);
  const [aspect, setAspect] = useState(4 / 3);

  useEffect(() => {
    if (ref) {
      if (typeof ref === 'function') ref(canvasRef.current);
      else ref.current = canvasRef.current;
    }
  }, [ref]);

  // Sync the stage's aspect ratio with the actual video resolution so the
  // landmark canvas overlay aligns 1:1 with the displayed frame (no `cover` crop).
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const update = () => {
      const w = video.videoWidth;
      const h = video.videoHeight;
      if (w && h) setAspect(w / h);
    };
    update();
    video.addEventListener('loadedmetadata', update);
    video.addEventListener('resize', update);
    return () => {
      video.removeEventListener('loadedmetadata', update);
      video.removeEventListener('resize', update);
    };
  }, [videoRef]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;

    const ctx = canvas.getContext('2d');
    let raf;

    const draw = () => {
      const w = video.videoWidth;
      const h = video.videoHeight;
      if (w && h && (canvas.width !== w || canvas.height !== h)) {
        canvas.width = w;
        canvas.height = h;
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Mirror the canvas so coordinates align with the mirrored <video>.
      ctx.save();
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);

      if (viz.showActiveBand && activeMargin > 0) {
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.35)';
        ctx.setLineDash([8, 6]);
        ctx.lineWidth = 1.5;
        const yTop = activeMargin * canvas.height;
        const yBot = (1 - activeMargin) * canvas.height;
        ctx.beginPath();
        ctx.moveTo(0, yTop); ctx.lineTo(canvas.width, yTop);
        ctx.moveTo(0, yBot); ctx.lineTo(canvas.width, yBot);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      const detected = hands || {};
      for (const key of ['Left', 'Right']) {
        const hand = detected[key];
        if (!hand) continue;
        const color = HAND_COLORS[key];

        if (viz.showBoundingBox) {
          const bb = handBoundingBox(hand);
          if (bb) {
            ctx.strokeStyle = color;
            ctx.lineWidth = Math.max(1.5, canvas.width / 700);
            ctx.setLineDash([6, 4]);
            ctx.strokeRect(
              bb.x * canvas.width,
              bb.y * canvas.height,
              bb.w * canvas.width,
              bb.h * canvas.height,
            );
            ctx.setLineDash([]);
          }
        }

        if (viz.showSkeleton) {
          ctx.strokeStyle = color;
          ctx.shadowColor = color;
          ctx.shadowBlur = 8;
          ctx.lineWidth = Math.max(2, canvas.width / 400);
          for (const [a, b] of HAND_CONNECTIONS) {
            const pa = hand.landmarks[a];
            const pb = hand.landmarks[b];
            if (!pa || !pb) continue;
            ctx.beginPath();
            ctx.moveTo(pa.x * canvas.width, pa.y * canvas.height);
            ctx.lineTo(pb.x * canvas.width, pb.y * canvas.height);
            ctx.stroke();
          }
          ctx.shadowBlur = 0;
        }

        if (viz.showLandmarks) {
          ctx.fillStyle = color;
          for (const lm of hand.landmarks) {
            ctx.beginPath();
            ctx.arc(lm.x * canvas.width, lm.y * canvas.height, Math.max(3, canvas.width / 250), 0, Math.PI * 2);
            ctx.fill();
          }
        }

        if (viz.showKeyPoint) {
          const tip = hand.landmarks[8];
          if (tip) {
            ctx.fillStyle = color;
            ctx.shadowColor = color;
            ctx.shadowBlur = 18;
            ctx.beginPath();
            ctx.arc(tip.x * canvas.width, tip.y * canvas.height, Math.max(5, canvas.width / 150), 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(tip.x * canvas.width, tip.y * canvas.height, Math.max(8, canvas.width / 90), 0, Math.PI * 2);
            ctx.stroke();
          }
        }
      }

      ctx.restore();

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [hands, videoRef, viz, activeMargin]);

  return (
    <div className="webcam-stage" style={{ aspectRatio: aspect }}>
      <video ref={videoRef} playsInline muted />
      <canvas ref={canvasRef} />
    </div>
  );
});

export default WebcamView;
