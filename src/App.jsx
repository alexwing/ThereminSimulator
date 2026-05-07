import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import WebcamView from './components/WebcamView.jsx';
import ControlsPanel from './components/ControlsPanel.jsx';
import HUD from './components/HUD.jsx';
import Recorder from './components/Recorder.jsx';
import PresetsPanel from './components/PresetsPanel.jsx';
import Oscilloscope from './components/Oscilloscope.jsx';
import { useWebcam } from './hooks/useWebcam.js';
import { useHandTracking } from './hooks/useHandTracking.js';
import { useAudioEngine } from './hooks/useAudioEngine.js';
import { usePersistentState } from './hooks/usePersistentState.js';
import { controlPoint, positionToFrequency, positionToGain } from './utils/mapping.js';

const DEFAULT_SETTINGS = {
  fMin: 110,
  fMax: 880,
  smoothing: 0.04,
  volumeCurve: 1.4,
  waveform: 'sine',
  scale: 'free',
  activeMargin: 0.15,
  swapHands: false,
};

const DEFAULT_VIZ = {
  showSkeleton: true,
  showLandmarks: true,
  showKeyPoint: true,
  showBoundingBox: false,
  showActiveBand: true,
};

const TABS = [
  { id: 'live', label: 'En vivo' },
  { id: 'wave', label: 'Onda' },
  { id: 'controls', label: 'Controles' },
  { id: 'presets', label: 'Presets' },
  { id: 'recorder', label: 'Grabación' },
];

export default function App() {
  const [running, setRunning] = useState(false);
  const [settings, setSettings] = usePersistentState('theremin:settings', DEFAULT_SETTINGS);
  const [viz, setViz] = usePersistentState('theremin:viz', DEFAULT_VIZ);
  const [presets, setPresets] = usePersistentState('theremin:presets', []);
  const [activeTab, setActiveTab] = useState('live');
  const [live, setLive] = useState({ freq: 0, gain: 0 });

  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const { videoRef, ready: camReady, error: camError } = useWebcam(running);
  const { synthRef, ready: audioReady } = useAudioEngine(running);

  useEffect(() => {
    const synth = synthRef.current;
    if (!synth) return;
    synth.setWaveform(settings.waveform);
    synth.setSmoothing(settings.smoothing);
  }, [settings.waveform, settings.smoothing, synthRef, audioReady]);

  const handleFrame = useCallback(
    (hands) => {
      const synth = synthRef.current;
      if (!synth) return;
      const s = settingsRef.current;

      const pitchHand = controlPoint(s.swapHands ? hands.Left : hands.Right);
      const volumeHand = controlPoint(s.swapHands ? hands.Right : hands.Left);

      let freq = synth.osc?.frequency.value ?? s.fMin;
      let gain = 0;

      if (pitchHand) {
        freq = positionToFrequency(pitchHand.y, s.fMin, s.fMax, s.scale, s.activeMargin);
        synth.setFrequency(freq);
      }

      if (volumeHand) {
        gain = positionToGain(volumeHand.y, { curve: s.volumeCurve, margin: s.activeMargin });
      } else if (pitchHand) {
        gain = 0.3;
      }
      synth.setGain(gain);

      setLive({ freq: pitchHand ? freq : 0, gain });
    },
    [synthRef]
  );

  const { hands, error: trackError } = useHandTracking({
    videoRef,
    active: running && camReady,
    onFrame: handleFrame,
  });

  const handleStart = () => setRunning(true);
  const handleStop = () => {
    setRunning(false);
    setLive({ freq: 0, gain: 0 });
  };

  const getRecorderStream = useCallback(
    () => synthRef.current?.getRecorderStream() || null,
    [synthRef]
  );
  const getAnalyser = useCallback(
    () => synthRef.current?.getAnalyser() || null,
    [synthRef]
  );

  const applyPreset = (preset) => {
    setSettings({ ...DEFAULT_SETTINGS, ...preset.settings });
  };

  const tabContent = useMemo(() => {
    switch (activeTab) {
      case 'live':
        return <HUD freq={live.freq} gain={live.gain} hands={hands} swap={settings.swapHands} />;
      case 'wave':
        return <Oscilloscope getAnalyser={getAnalyser} />;
      case 'controls':
        return (
          <ControlsPanel
            settings={settings}
            onChange={setSettings}
            viz={viz}
            onVizChange={setViz}
          />
        );
      case 'presets':
        return (
          <PresetsPanel
            presets={presets}
            settings={settings}
            onChange={setPresets}
            onApply={applyPreset}
          />
        );
      case 'recorder':
        return <Recorder getStream={getRecorderStream} disabled={!audioReady} />;
      default:
        return null;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, live, hands, settings, viz, presets, audioReady, getRecorderStream, getAnalyser]);

  return (
    <div className="app">
      <header className="app-header">
        <div className="brand">
          <h1>THEREMIN<span className="brand-accent">·SIM</span></h1>
          <div className="subtitle">
            <span>Mano derecha = tono · Mano izquierda = volumen</span>
            {running
              ? <span className="tag live">EN VIVO</span>
              : <span className="tag idle">DETENIDO</span>}
          </div>
        </div>
        <div className="header-actions">
          {!running ? (
            <button className="btn power" onClick={handleStart}>● Iniciar Theremin</button>
          ) : (
            <button className="btn secondary" onClick={handleStop}>■ Detener</button>
          )}
        </div>
      </header>

      <main className="app-main">
        <div className="panel webcam-panel">
          <WebcamView
            videoRef={videoRef}
            hands={hands}
            viz={viz}
            activeMargin={settings.activeMargin}
          />
          {!running && (
            <div className="start-overlay">
              <div className="start-card">
                <h2>Listo para tocar</h2>
                <p>
                  Pulsa <strong>Iniciar Theremin</strong> y concede acceso a la cámara.
                  Mano derecha = tono, mano izquierda = volumen.
                </p>
              </div>
            </div>
          )}
          {camError && <div className="error overlay-error">Webcam: {camError}</div>}
          {trackError && <div className="error overlay-error">Tracking: {trackError}</div>}
        </div>

        <aside className="side-panel panel">
          <nav className="tabs" role="tablist">
            {TABS.map((t) => (
              <button
                key={t.id}
                role="tab"
                aria-selected={activeTab === t.id}
                className={`tab ${activeTab === t.id ? 'active' : ''}`}
                onClick={() => setActiveTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </nav>
          <div className="tab-content">{tabContent}</div>
        </aside>
      </main>
    </div>
  );
}
