import { useRef, useState } from 'react';
import { IconPlus, IconDownload, IconUpload, IconEdit, IconRefresh, IconClose } from './Icons.jsx';

const newId = () =>
  (typeof crypto !== 'undefined' && crypto.randomUUID)
    ? crypto.randomUUID()
    : `p-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export default function PresetsPanel({ presets, settings, onChange, onApply }) {
  const [editingId, setEditingId] = useState(null);
  const [draftName, setDraftName] = useState('');
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  const saveCurrent = () => {
    const name = window.prompt('Nombre del preset', `Preset ${presets.length + 1}`);
    if (!name) return;
    onChange([...presets, { id: newId(), name, settings }]);
  };

  const remove = (id) => {
    if (!window.confirm('¿Eliminar este preset?')) return;
    onChange(presets.filter((p) => p.id !== id));
  };

  const startRename = (preset) => {
    setEditingId(preset.id);
    setDraftName(preset.name);
  };

  const commitRename = () => {
    onChange(presets.map((p) => (p.id === editingId ? { ...p, name: draftName.trim() || p.name } : p)));
    setEditingId(null);
    setDraftName('');
  };

  const overwrite = (id) => {
    if (!window.confirm('¿Sobrescribir este preset con la configuración actual?')) return;
    onChange(presets.map((p) => (p.id === id ? { ...p, settings } : p)));
  };

  const exportJson = () => {
    const blob = new Blob(
      [JSON.stringify({ version: 1, presets }, null, 2)],
      { type: 'application/json' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `theremin-presets-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const importJson = async (file) => {
    setError(null);
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      const incoming = Array.isArray(data) ? data : data?.presets;
      if (!Array.isArray(incoming)) throw new Error('Formato inválido');
      const cleaned = incoming
        .filter((p) => p && typeof p.name === 'string' && p.settings && typeof p.settings === 'object')
        .map((p) => ({ id: p.id || newId(), name: p.name, settings: p.settings }));
      if (!cleaned.length) throw new Error('Sin presets válidos');
      const byId = new Map(presets.map((p) => [p.id, p]));
      for (const p of cleaned) byId.set(p.id, p);
      onChange(Array.from(byId.values()));
    } catch (err) {
      setError(`Importación fallida: ${err.message}`);
    }
  };

  return (
    <div className="presets">
      <div className="row">
        <button className="btn" onClick={saveCurrent}>
          <IconPlus size={14} /> Guardar
        </button>
        <button className="btn secondary" onClick={exportJson} disabled={!presets.length} title="Exportar JSON">
          <IconDownload size={14} /> Exportar
        </button>
        <button className="btn secondary" onClick={() => fileInputRef.current?.click()} title="Importar JSON">
          <IconUpload size={14} /> Importar
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          style={{ display: 'none' }}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) importJson(f);
            e.target.value = '';
          }}
        />
      </div>

      {error && <div className="error">{error}</div>}

      {presets.length === 0 ? (
        <div className="empty">Sin presets guardados.</div>
      ) : (
        <ul className="preset-list">
          {presets.map((preset) => (
            <li key={preset.id} className="preset-item">
              {editingId === preset.id ? (
                <input
                  className="preset-name-input"
                  value={draftName}
                  autoFocus
                  onChange={(e) => setDraftName(e.target.value)}
                  onBlur={commitRename}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') commitRename();
                    if (e.key === 'Escape') { setEditingId(null); setDraftName(''); }
                  }}
                />
              ) : (
                <button
                  className="preset-name"
                  title="Aplicar preset"
                  onClick={() => onApply(preset)}
                >
                  {preset.name}
                </button>
              )}
              <div className="preset-actions">
                <button title="Renombrar" onClick={() => startRename(preset)}><IconEdit size={14} /></button>
                <button title="Sobrescribir con actual" onClick={() => overwrite(preset.id)}><IconRefresh size={14} /></button>
                <button title="Eliminar" onClick={() => remove(preset.id)}><IconClose size={14} /></button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
