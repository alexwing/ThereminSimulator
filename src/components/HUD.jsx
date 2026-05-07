import { useTranslation } from 'react-i18next';
import { noteName } from '../utils/scales.js';

export default function HUD({ freq, gain, hands, swap }) {
  const { t } = useTranslation();

  const showFreq = freq > 0 ? `${freq.toFixed(1)} Hz` : '—';
  const showNote = freq > 0 ? noteName(freq) : '—';
  const showGain = `${Math.round(gain * 100)}%`;
  const detected = [];
  if (hands?.Left) detected.push('L');
  if (hands?.Right) detected.push('R');
  const handsLabel = detected.length ? detected.join(' + ') : '—';

  const meterPct = Math.max(0, Math.min(100, gain * 100));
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
          <div className="meter-fill" style={{ width: `${meterPct}%` }} />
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
