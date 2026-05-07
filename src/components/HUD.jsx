import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { noteName } from '../utils/scales.js';

export default function HUD({ freq, gain, hands, swap, getAnalyser }) {
  const { t } = useTranslation();
  const meterRef = useRef(null);

  // Drive the meter directly from the AnalyserNode's RMS so it tracks the
  // actual audio output level (post-smoothing, post-filter) every frame,
  // bypassing React state churn.
  useEffect(() => {
    let raf;
    const buf = new Uint8Array(2048);

    const tick = () => {
      const el = meterRef.current;
      if (el) {
        const an = getAnalyser?.();
        if (an) {
          const data = buf.length === an.fftSize ? buf : new Uint8Array(an.fftSize);
          an.getByteTimeDomainData(data);
          let sumSq = 0;
          for (let i = 0; i < data.length; i++) {
            const v = (data[i] - 128) / 128;
            sumSq += v * v;
          }
          const rms = Math.sqrt(sumSq / data.length);
          // Sine at full gain yields RMS ≈ 0.707; scale so full-amplitude maps near 100%.
          const pct = Math.min(100, rms * 150);
          el.style.width = `${pct}%`;
        } else {
          el.style.width = '0%';
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [getAnalyser]);

  const showFreq = freq > 0 ? `${freq.toFixed(1)} Hz` : '—';
  const showNote = freq > 0 ? noteName(freq) : '—';
  const showGain = `${Math.round(gain * 100)}%`;
  const detected = [];
  if (hands?.Left) detected.push('L');
  if (hands?.Right) detected.push('R');
  const handsLabel = detected.length ? detected.join(' + ') : '—';

  const rRole = swap ? t('hud.volumeShort') : t('hud.pitch');
  const lRole = swap ? t('hud.pitch') : t('hud.volumeShort');

  return (
    <div className="hud">
      <div className="lcd lcd-cyan">
        <div className="lcd-label">{t('hud.freq')}</div>
        <div className="lcd-value">{showFreq}</div>
      </div>
      <div className="lcd lcd-amber">
        <div className="lcd-label">{t('hud.note')}</div>
        <div className="lcd-value">{showNote}</div>
      </div>
      <div className="lcd lcd-magenta">
        <div className="lcd-label">{t('hud.vol')}</div>
        <div className="lcd-value">{showGain}</div>
      </div>

      <div className="lcd lcd-strip">
        <div className="lcd-label">{t('hud.volume')}</div>
        <div className="meter-track" aria-hidden="true">
          <div className="meter-fill" ref={meterRef} />
        </div>
      </div>

      <div className="lcd lcd-strip">
        <div className="lcd-label">{t('hud.hands')}</div>
        <div className="hud-hands">
          <span className={`hand-tag ${hands?.Right ? 'on' : ''}`}>R · {rRole}</span>
          <span className={`hand-tag ${hands?.Left ? 'on' : ''}`}>L · {lRole}</span>
          <span className="lcd-tiny">{handsLabel}</span>
        </div>
      </div>
    </div>
  );
}
