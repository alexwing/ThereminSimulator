import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { IconRecord, IconStop, IconDownload, IconTrash } from './Icons.jsx';

function pickMimeType() {
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/ogg;codecs=opus',
    'audio/mp4',
  ];
  for (const m of candidates) {
    if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(m)) return m;
  }
  return '';
}

const newId = () =>
  (typeof crypto !== 'undefined' && crypto.randomUUID)
    ? crypto.randomUUID()
    : `r-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const extFor = (mime) =>
  mime.includes('mp4') ? 'm4a' : mime.includes('ogg') ? 'ogg' : 'webm';

const formatTime = (d) =>
  d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

export default function Recorder({ getStream, disabled }) {
  const { t } = useTranslation();
  const [recording, setRecording] = useState(false);
  const [items, setItems] = useState([]);
  const [error, setError] = useState(null);
  const recorderRef = useRef(null);
  const chunksRef = useRef([]);
  const mimeRef = useRef('');

  useEffect(() => () => {
    items.forEach((it) => URL.revokeObjectURL(it.url));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const start = () => {
    setError(null);
    const stream = getStream?.();
    if (!stream) {
      setError(t('recorder.errors.audio'));
      return;
    }
    const mime = pickMimeType();
    mimeRef.current = mime;
    let rec;
    try {
      rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
    } catch (err) {
      setError(t('recorder.errors.start', { message: err.message }));
      return;
    }
    chunksRef.current = [];
    rec.ondataavailable = (e) => {
      if (e.data && e.data.size) chunksRef.current.push(e.data);
    };
    rec.onstop = () => {
      const mt = mimeRef.current || 'audio/webm';
      const blob = new Blob(chunksRef.current, { type: mt });
      const url = URL.createObjectURL(blob);
      setItems((prev) => [
        { id: newId(), url, mime: mt, ext: extFor(mt), createdAt: new Date() },
        ...prev,
      ]);
      setRecording(false);
    };
    rec.start();
    recorderRef.current = rec;
    setRecording(true);
  };

  const stop = () => {
    const rec = recorderRef.current;
    if (rec && rec.state !== 'inactive') rec.stop();
    recorderRef.current = null;
  };

  const remove = (id) => {
    setItems((prev) => {
      const target = prev.find((it) => it.id === id);
      if (target) URL.revokeObjectURL(target.url);
      return prev.filter((it) => it.id !== id);
    });
  };

  const clearAll = () => {
    if (!items.length) return;
    if (!window.confirm(t('recorder.promptDeleteAll', { count: items.length }))) return;
    items.forEach((it) => URL.revokeObjectURL(it.url));
    setItems([]);
  };

  const countLabel = items.length === 0
    ? t('recorder.noClips')
    : items.length === 1
      ? t('recorder.clipsOne', { count: 1 })
      : t('recorder.clipsOther', { count: items.length });

  return (
    <div className="recorder">
      <div className="row">
        {!recording ? (
          <button className="btn" onClick={start} disabled={disabled}>
            <IconRecord size={16} /> {t('recorder.record')}
          </button>
        ) : (
          <button className="btn danger" onClick={stop}>
            <IconStop size={16} /> {t('recorder.stop')}
          </button>
        )}
        {recording && <span className="tag rec">{t('recorder.rec')}</span>}
        <span className="recorder-count">{countLabel}</span>
        {items.length > 0 && (
          <button className="btn-icon" title={t('recorder.deleteAll')} onClick={clearAll}>
            <IconTrash size={14} />
          </button>
        )}
      </div>

      {error && <div className="error">{error}</div>}

      <ul className="recording-list">
        {items.map((it, i) => (
          <li key={it.id} className="recording-item">
            <div className="recording-meta">
              <span className="recording-name">#{items.length - i} · {formatTime(it.createdAt)}</span>
            </div>
            <audio src={it.url} controls preload="metadata" />
            <div className="recording-actions">
              <a
                className="btn-icon"
                title={t('recorder.actions.download')}
                aria-label={t('recorder.actions.download')}
                href={it.url}
                download={`theremin-${it.createdAt.toISOString().replace(/[:.]/g, '-')}.${it.ext}`}
              >
                <IconDownload size={14} />
              </a>
              <button
                className="btn-icon"
                title={t('recorder.actions.delete')}
                aria-label={t('recorder.actions.delete')}
                onClick={() => remove(it.id)}
              >
                <IconTrash size={14} />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
