import { useTranslation } from 'react-i18next';
import { SCALE_OPTIONS } from '../utils/scales.js';
import { WaveformIcon, IconSwap } from './Icons.jsx';

const WAVEFORMS = ['sine', 'triangle', 'sawtooth', 'square'];

export default function ControlsPanel({ settings, onChange, viz, onVizChange }) {
  const { t } = useTranslation();
  const update = (patch) => onChange({ ...settings, ...patch });
  const updateViz = (patch) => onVizChange({ ...viz, ...patch });

  return (
    <div className="controls">
      <div className="control">
        <label>
          <span>{t('controls.fMin')}</span>
          <span className="lcd-mini">{settings.fMin.toFixed(0)} Hz</span>
        </label>
        <input
          type="range"
          min="55"
          max="440"
          step="1"
          value={settings.fMin}
          onChange={(e) => {
            const v = Number(e.target.value);
            update({ fMin: Math.min(v, settings.fMax - 20) });
          }}
        />
      </div>

      <div className="control">
        <label>
          <span>{t('controls.fMax')}</span>
          <span className="lcd-mini">{settings.fMax.toFixed(0)} Hz</span>
        </label>
        <input
          type="range"
          min="220"
          max="2000"
          step="1"
          value={settings.fMax}
          onChange={(e) => {
            const v = Number(e.target.value);
            update({ fMax: Math.max(v, settings.fMin + 20) });
          }}
        />
      </div>

      <div className="control">
        <label>
          <span>{t('controls.activeMargin')}</span>
          <span className="lcd-mini">{Math.round(settings.activeMargin * 100)}%</span>
        </label>
        <input
          type="range"
          min="0"
          max="0.4"
          step="0.01"
          value={settings.activeMargin}
          onChange={(e) => update({ activeMargin: Number(e.target.value) })}
        />
      </div>

      <div className="control">
        <label>
          <span>{t('controls.smoothing')}</span>
          <span className="lcd-mini">{(settings.smoothing * 1000).toFixed(0)} ms</span>
        </label>
        <input
          type="range"
          min="0.005"
          max="0.2"
          step="0.005"
          value={settings.smoothing}
          onChange={(e) => update({ smoothing: Number(e.target.value) })}
        />
      </div>

      <div className="control">
        <label>
          <span>{t('controls.volumeCurve')}</span>
          <span className="lcd-mini">{settings.volumeCurve.toFixed(1)}</span>
        </label>
        <input
          type="range"
          min="0.5"
          max="3"
          step="0.1"
          value={settings.volumeCurve}
          onChange={(e) => update({ volumeCurve: Number(e.target.value) })}
        />
      </div>

      <div className="control">
        <span className="control-title">{t('controls.waveform')}</span>
        <div className="waveform-picker">
          {WAVEFORMS.map((w) => (
            <button
              key={w}
              type="button"
              className={`waveform-btn ${settings.waveform === w ? 'active' : ''}`}
              onClick={() => update({ waveform: w })}
              title={t(`controls.waveforms.${w}`)}
              aria-pressed={settings.waveform === w}
            >
              <WaveformIcon type={w} size={26} />
              <span>{t(`controls.waveforms.${w}`)}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="control control-row">
        <label><span>{t('controls.scale')}</span></label>
        <select
          value={settings.scale}
          onChange={(e) => update({ scale: e.target.value })}
        >
          {SCALE_OPTIONS.map((s) => (
            <option key={s} value={s}>{t(`controls.scales.${s}`)}</option>
          ))}
        </select>
      </div>

      <div className="control">
        <button
          type="button"
          className={`hand-swap ${settings.swapHands ? 'active' : ''}`}
          onClick={() => update({ swapHands: !settings.swapHands })}
          aria-pressed={!!settings.swapHands}
          title={t('controls.swap')}
        >
          <IconSwap size={16} />
          <div className="hand-swap-label">
            <strong>
              {settings.swapHands
                ? t('controls.swapDescriptionSwapped')
                : t('controls.swapDescriptionDefault')}
            </strong>
            <span>{t('controls.swap')}</span>
          </div>
        </button>
      </div>

      {viz && (
        <div className="viz-toggles">
          <span className="viz-title">{t('controls.viz.title')}</span>
          <label>
            <input
              type="checkbox"
              checked={viz.showSkeleton}
              onChange={(e) => updateViz({ showSkeleton: e.target.checked })}
            />
            {t('controls.viz.skeleton')}
          </label>
          <label>
            <input
              type="checkbox"
              checked={viz.showLandmarks}
              onChange={(e) => updateViz({ showLandmarks: e.target.checked })}
            />
            {t('controls.viz.landmarks')}
          </label>
          <label>
            <input
              type="checkbox"
              checked={viz.showKeyPoint}
              onChange={(e) => updateViz({ showKeyPoint: e.target.checked })}
            />
            {t('controls.viz.keypoint')}
          </label>
          <label>
            <input
              type="checkbox"
              checked={viz.showBoundingBox}
              onChange={(e) => updateViz({ showBoundingBox: e.target.checked })}
            />
            {t('controls.viz.boundingBox')}
          </label>
          <label>
            <input
              type="checkbox"
              checked={viz.showActiveBand}
              onChange={(e) => updateViz({ showActiveBand: e.target.checked })}
            />
            {t('controls.viz.activeBand')}
          </label>
        </div>
      )}
    </div>
  );
}
