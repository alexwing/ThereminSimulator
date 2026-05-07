import { useEffect, useRef, useState } from 'react';
import { detectHands, getHandLandmarker } from '../vision/handTracker.js';

/**
 * Runs MediaPipe hand tracking on a <video> element while `active` is true.
 * Calls `onFrame({ Left?, Right? })` synchronously every frame so callers can
 * drive the audio engine with minimum latency. Also exposes the latest hands
 * via React state for components that want to render the overlay.
 */
export function useHandTracking({ videoRef, active, onFrame }) {
  const [hands, setHands] = useState({});
  const [error, setError] = useState(null);
  const [ready, setReady] = useState(false);
  const onFrameRef = useRef(onFrame);

  useEffect(() => {
    onFrameRef.current = onFrame;
  }, [onFrame]);

  useEffect(() => {
    if (!active) return;

    let cancelled = false;
    let raf = null;
    let landmarker = null;

    (async () => {
      try {
        landmarker = await getHandLandmarker();
        if (cancelled) return;
        setReady(true);

        const loop = () => {
          if (cancelled) return;
          const video = videoRef.current;
          if (video && video.readyState >= 2) {
            try {
              const detected = detectHands(landmarker, video, performance.now());
              onFrameRef.current?.(detected);
              setHands(detected);
            } catch (err) {
              // Inference can fail transiently (e.g. video not ready); skip frame.
              console.warn('Hand detection error', err);
            }
          }
          raf = requestAnimationFrame(loop);
        };

        raf = requestAnimationFrame(loop);
      } catch (err) {
        setError(err.message || String(err));
      }
    })();

    return () => {
      cancelled = true;
      if (raf) cancelAnimationFrame(raf);
      setReady(false);
    };
  }, [active, videoRef]);

  return { hands, ready, error };
}
