import { useEffect, useRef } from 'react';

/**
 * Renders a real-time time-domain waveform from an AnalyserNode.
 * Falls back to an idle baseline when no analyser is available.
 */
export default function Oscilloscope({ getAnalyser, color = '#00e5ff', height = 220 }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let raf;

    const resize = () => {
      const ratio = window.devicePixelRatio || 1;
      const cssWidth = canvas.clientWidth;
      const cssHeight = canvas.clientHeight;
      canvas.width = cssWidth * ratio;
      canvas.height = cssHeight * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const draw = () => {
      const W = canvas.clientWidth;
      const H = canvas.clientHeight;

      // Background grid for the retro CRT look.
      ctx.fillStyle = 'rgba(5, 10, 20, 1)';
      ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = 'rgba(0, 229, 255, 0.08)';
      ctx.lineWidth = 1;
      const cols = 12;
      const rows = 4;
      for (let i = 1; i < cols; i++) {
        const x = (i / cols) * W;
        ctx.beginPath();
        ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
      }
      for (let j = 1; j < rows; j++) {
        const y = (j / rows) * H;
        ctx.beginPath();
        ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      }

      // Center axis.
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.18)';
      ctx.beginPath();
      ctx.moveTo(0, H / 2); ctx.lineTo(W, H / 2);
      ctx.stroke();

      const analyser = getAnalyser?.();
      if (analyser) {
        const buf = new Uint8Array(analyser.fftSize);
        analyser.getByteTimeDomainData(buf);

        ctx.lineWidth = 2;
        ctx.strokeStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        const step = W / buf.length;
        for (let i = 0; i < buf.length; i++) {
          const v = buf[i] / 128 - 1; // -1..1
          const y = H / 2 + v * (H / 2 - 4);
          const x = i * step;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
      } else {
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.4)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, H / 2); ctx.lineTo(W, H / 2); ctx.stroke();
      }

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [getAnalyser, color]);

  return (
    <div className="oscilloscope" style={{ height }}>
      <canvas ref={canvasRef} />
      <div className="oscilloscope-bezel" aria-hidden="true" />
    </div>
  );
}
