import React, { useState } from 'react';
import './KVPanel.css';

export default function KVPanel({ kv, downloads, dlUrl, editable, onUpdate, onAdd, onDelete }) {
  const [newKey, setNewKey]   = useState('');
  const [newVal, setNewVal]   = useState('');
  const [search, setSearch]   = useState('');
  const [editKey, setEditKey] = useState(null);

  const entries = Object.entries(kv || {}).filter(([k]) =>
    !search || k.toLowerCase().includes(search.toLowerCase()) ||
    String(kv[k]).toLowerCase().includes(search.toLowerCase())
  );

  const handleAdd = () => {
    if (!newKey.trim()) return;
    onAdd(newKey.trim(), newVal.trim());
    setNewKey(''); setNewVal('');
  };

  return (
    <div className="kv-panel">
      <div className="panel-toolbar">
        <div style={{display:'flex', alignItems:'center', gap:8}}>
          <input
            className="search-input"
            placeholder="Search fields…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <span className="text-sm text-muted">{entries.length} of {Object.keys(kv||{}).length} fields</span>
        </div>
        <div style={{display:'flex', gap:8}}>
          {downloads?.kv_json && <a className="btn btn-sm btn-secondary" href={dlUrl(downloads.kv_json)} download>⬇ JSON</a>}
          {downloads?.kv_xlsx && <a className="btn btn-sm btn-secondary" href={dlUrl(downloads.kv_xlsx)} download>⬇ Excel</a>}
        </div>
      </div>

      {/* Add new field (review mode) */}
      {editable && (
        <div className="kv-add-row card">
          <input className="add-input" placeholder="Field name" value={newKey} onChange={e => setNewKey(e.target.value)} />
          <input className="add-input add-val" placeholder="Value" value={newVal} onChange={e => setNewVal(e.target.value)} />
          <button className="btn btn-sm btn-primary" onClick={handleAdd}>+ Add Field</button>
        </div>
      )}

      {entries.length === 0 ? (
        <div className="empty-state"><div className="empty-icon">🔑</div><p>No key-value pairs detected.</p></div>
      ) : (
        <div className="kv-grid">
          {entries.map(([key, value]) => (
            <div key={key} className={`kv-card card ${editKey === key ? 'kv-editing' : ''}`}>
              <div className="kv-key-row">
                <span className="kv-key">{key}</span>
                {editable && (
                  <button
                    className="btn btn-icon btn-secondary btn-sm"
                    onClick={() => onDelete(key)}
                    title="Delete"
                  >✕</button>
                )}
              </div>
              {editable ? (
                <input
                  className="kv-value-input"
                  value={value || ''}
                  onChange={e => onUpdate(key, e.target.value)}
                  onFocus={() => setEditKey(key)}
                  onBlur={() => setEditKey(null)}
                />
              ) : (
                <span className="kv-value">{value || '—'}</span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
