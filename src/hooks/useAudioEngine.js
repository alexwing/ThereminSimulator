import { useEffect, useRef, useState } from 'react';
import { ThereminSynth } from '../audio/thereminSynth.js';

export function useAudioEngine(active) {
  const synthRef = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!active) return;

    const synth = new ThereminSynth();
    synth.start();
    synthRef.current = synth;
    setReady(true);

    return () => {
      synth.stop();
      synthRef.current = null;
      setReady(false);
    };
  }, [active]);

  return { synthRef, ready };
}
