import { noteName } from '../utils/scales.js';

export default function HUD({ freq, gain, hands, swap }) {
  const showFreq = freq > 0 ? `${freq.toFixed(1)} Hz` : '—';
  const showNote = freq > 0 ? noteName(freq) : '—';
  const showGain = `${Math.round(gain * 100)}%`;
  const detected = [];
  if (hands?.Left) detected.push('L');
  if (hands?.Right) detected.push('R');
  const handsLabel = detected.length ? detected.join(' + ') : '—';

  const meterPct = Math.max(0, Math.min(100, gain * 100));

  return (
    <div className="hud">
      <div className="lcd lcd-cyan">
        <div className="lcd-label">Freq</div>
        <div className="lcd-value">{showFreq}</div>
      </div>
      <div className="lcd lcd-amber">
        <div className="lcd-label">Note</div>
        <div className="lcd-value">{showNote}</div>
      </div>
      <div className="lcd lcd-magenta">
        <div className="lcd-label">Vol</div>
        <div className="lcd-value">{showGain}</div>
      </div>

      <div className="lcd lcd-strip">
        <div className="lcd-label">Volume</div>
        <div className="meter-track" aria-hidden="true">
          <div className="meter-fill" style={{ width: `${meterPct}%` }} />
        </div>
      </div>

      <div className="lcd lcd-strip">
        <div className="lcd-label">Hands</div>
        <div className="hud-hands">
          <span className={`hand-tag ${hands?.Right ? 'on' : ''}`}>R · {swap ? 'vol' : 'tono'}</span>
          <span className={`hand-tag ${hands?.Left ? 'on' : ''}`}>L · {swap ? 'tono' : 'vol'}</span>
          <span className="lcd-tiny">{handsLabel}</span>
        </div>
      </div>
    </div>
  );
}
