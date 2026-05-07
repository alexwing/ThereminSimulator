import { noteName } from '../utils/scales.js';

export default function HUD({ freq, gain, hands }) {
  const showFreq = freq > 0 ? `${freq.toFixed(1)} Hz` : '—';
  const showNote = freq > 0 ? noteName(freq) : '—';
  const showGain = `${Math.round(gain * 100)}%`;
  const detected = [];
  if (hands?.Left) detected.push('L');
  if (hands?.Right) detected.push('R');
  const handsLabel = detected.length ? detected.join(' + ') : 'ninguna';

  const meterPct = Math.max(0, Math.min(100, gain * 100));

  return (
    <div className="hud">
      <div className="stat">
        <div className="label">Tono</div>
        <div className="value mono">{showFreq}</div>
      </div>
      <div className="stat">
        <div className="label">Nota</div>
        <div className="value">{showNote}</div>
      </div>
      <div className="stat">
        <div className="label">Volumen</div>
        <div className="value mono">{showGain}</div>
      </div>
      <div className="stat hud-meter">
        <div className="label">Manos</div>
        <div className="value" style={{ fontSize: '0.95rem' }}>{handsLabel}</div>
        <div className="meter-track" aria-hidden="true">
          <div className="meter-fill" style={{ width: `${meterPct}%` }} />
        </div>
      </div>
    </div>
  );
}
