import { SCALE_OPTIONS } from '../utils/scales.js';

const WAVEFORMS = ['sine', 'triangle', 'sawtooth', 'square'];

export default function ControlsPanel({ settings, onChange, viz, onVizChange }) {
  const update = (patch) => onChange({ ...settings, ...patch });
  const updateViz = (patch) => onVizChange({ ...viz, ...patch });

  return (
    <div className="controls">
      <div className="control">
        <label>
          <span>Tono mínimo</span>
          <span>{settings.fMin.toFixed(0)} Hz</span>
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
          <span>Tono máximo</span>
          <span>{settings.fMax.toFixed(0)} Hz</span>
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
          <span>Zona activa</span>
          <span>{Math.round(settings.activeMargin * 100)}%</span>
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
          <span>Suavizado</span>
          <span>{(settings.smoothing * 1000).toFixed(0)} ms</span>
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
          <span>Curva volumen</span>
          <span>{settings.volumeCurve.toFixed(1)}</span>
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

      <div className="control control-row">
        <label><span>Forma de onda</span></label>
        <select
          value={settings.waveform}
          onChange={(e) => update({ waveform: e.target.value })}
        >
          {WAVEFORMS.map((w) => (
            <option key={w} value={w}>{w}</option>
          ))}
        </select>
      </div>

      <div className="control control-row">
        <label><span>Escala</span></label>
        <select
          value={settings.scale}
          onChange={(e) => update({ scale: e.target.value })}
        >
          {SCALE_OPTIONS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {viz && (
        <div className="viz-toggles">
          <span className="viz-title">Visualización</span>
          <label><input type="checkbox" checked={viz.showSkeleton} onChange={(e) => updateViz({ showSkeleton: e.target.checked })} /> Esqueleto</label>
          <label><input type="checkbox" checked={viz.showLandmarks} onChange={(e) => updateViz({ showLandmarks: e.target.checked })} /> Puntos</label>
          <label><input type="checkbox" checked={viz.showKeyPoint} onChange={(e) => updateViz({ showKeyPoint: e.target.checked })} /> Punto clave</label>
          <label><input type="checkbox" checked={viz.showBoundingBox} onChange={(e) => updateViz({ showBoundingBox: e.target.checked })} /> Caja</label>
          <label><input type="checkbox" checked={viz.showActiveBand} onChange={(e) => updateViz({ showActiveBand: e.target.checked })} /> Zona activa</label>
        </div>
      )}
    </div>
  );
}
