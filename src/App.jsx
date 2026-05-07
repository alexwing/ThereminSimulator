import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import WebcamView from './components/WebcamView.jsx';
import ControlsPanel from './components/ControlsPanel.jsx';
import HUD from './components/HUD.jsx';
import Recorder from './components/Recorder.jsx';
import PresetsPanel from './components/PresetsPanel.jsx';
import Oscilloscope from './components/Oscilloscope.jsx';
import LanguageSwitcher from './components/LanguageSwitcher.jsx';
import {
  IconActivity, IconWave, IconSliders, IconBookmark, IconRecord,
  IconMaximize, IconMinimize,
} from './components/Icons.jsx';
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
  { id: 'live', icon: IconActivity },
  { id: 'wave', icon: IconWave },
  { id: 'controls', icon: IconSliders },
  { id: 'presets', icon: IconBookmark },
  { id: 'recorder', icon: IconRecord },
];

export default function App() {
  const { t } = useTranslation();
  const [running, setRunning] = useState(false);
  const [settings, setSettings] = usePersistentState('theremin:settings', DEFAULT_SETTINGS);
  const [viz, setViz] = usePersistentState('theremin:viz', DEFAULT_VIZ);
  const [presets, setPresets] = usePersistentState('theremin:presets', []);
  const [activeTab, setActiveTab] = useState('live');
  const [live, setLive] = useState({ freq: 0, gain: 0 });
  const [immersive, setImmersive] = useState(false);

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

  // Keep CSS state in sync if the user exits fullscreen with Esc.
  useEffect(() => {
    const onChange = () => {
      if (!document.fullscreenElement) setImmersive((v) => v && false);
    };
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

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

  const toggleImmersive = async () => {
    const next = !immersive;
    setImmersive(next);
    try {
      if (next && !document.fullscreenElement) {
        await document.documentElement.requestFullscreen?.();
      } else if (!next && document.fullscreenElement) {
        await document.exitFullscreen?.();
      }
    } catch {
      // Some browsers reject fullscreen in non-user gestures; the CSS state still applies.
    }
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
        return (
          <HUD
            freq={live.freq}
            gain={live.gain}
            hands={hands}
            swap={settings.swapHands}
            getAnalyser={getAnalyser}
          />
        );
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
    <div className={`app ${immersive ? 'app--immersive' : ''}`}>
      <header className="app-header">
        <div className="brand">
          <h1>THEREMIN<span className="brand-accent">·SIM</span></h1>
          <div className="subtitle">
            <span>{t('header.tagline')}</span>
            {running
              ? <span className="tag live">{t('header.live')}</span>
              : <span className="tag idle">{t('header.idle')}</span>}
          </div>
        </div>
        <div className="header-actions">
          <LanguageSwitcher />
          <button
            type="button"
            className="btn-icon header-toggle"
            onClick={toggleImmersive}
            title={immersive ? t('header.fullscreenExit') : t('header.fullscreenEnter')}
            aria-label={immersive ? t('header.fullscreenExit') : t('header.fullscreenEnter')}
            aria-pressed={immersive}
          >
            {immersive ? <IconMinimize size={16} /> : <IconMaximize size={16} />}
          </button>
          {!running ? (
            <button className="btn power" onClick={handleStart}>● {t('header.start')}</button>
          ) : (
            <button className="btn secondary" onClick={handleStop}>■ {t('header.stop')}</button>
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
                <h2>{t('overlay.title')}</h2>
                <p>{t('overlay.body')}</p>
              </div>
            </div>
          )}
          {camError && (
            <div className="error overlay-error">
              {t('errors.webcam', { message: camError })}
            </div>
          )}
          {trackError && (
            <div className="error overlay-error">
              {t('errors.tracking', { message: trackError })}
            </div>
          )}
        </div>

        <aside className="side-panel panel">
          <nav className="tabs" role="tablist">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const label = t(`tabs.${tab.id}`);
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  aria-label={label}
                  title={label}
                  className={`tab ${activeTab === tab.id ? 'active' : ''}`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  <Icon size={18} />
                </button>
              );
            })}
          </nav>
          <div className="tab-content">{tabContent}</div>
        </aside>
      </main>
    </div>
  );
}
