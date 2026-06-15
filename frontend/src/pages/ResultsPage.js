import React, { useState, useReducer } from 'react';
import TextPanel     from '../components/TextPanel';
import TablesPanel   from '../components/TablesPanel';
import KVPanel       from '../components/KVPanel';
import ImagesPanel   from '../components/ImagesPanel';
import './ResultsPage.css';

// ── State management for editable results ────────────────────────────────────
function resultsReducer(state, action) {
  switch (action.type) {
    case 'UPDATE_TEXT':
      return { ...state, text: action.value };
    case 'UPDATE_TABLE_CELL':
      const tables = state.tables.map((t, ti) => {
        if (ti !== action.tableIdx) return t;
        const preview = t.preview.map((row, ri) => {
          if (ri !== action.rowIdx) return row;
          return { ...row, [action.col]: action.value };
        });
        return { ...t, preview };
      });
      return { ...state, tables };
    case 'UPDATE_TABLE_HEADER':
      const tables2 = state.tables.map((t, ti) => {
        if (ti !== action.tableIdx) return t;
        const headers = [...t.headers];
        headers[action.colIdx] = action.value;
        // Also update preview keys
        const preview = t.preview.map(row => {
          const oldKey = t.headers[action.colIdx];
          const { [oldKey]: val, ...rest } = row;
          return { ...rest, [action.value]: val ?? '' };
        });
        return { ...t, headers, preview };
      });
      return { ...state, tables: tables2 };
    case 'ADD_TABLE_ROW':
      const tables3 = state.tables.map((t, ti) => {
        if (ti !== action.tableIdx) return t;
        const emptyRow = Object.fromEntries(t.headers.map(h => [h, '']));
        return { ...t, preview: [...t.preview, emptyRow] };
      });
      return { ...state, tables: tables3 };
    case 'DELETE_TABLE_ROW':
      const tables4 = state.tables.map((t, ti) => {
        if (ti !== action.tableIdx) return t;
        return { ...t, preview: t.preview.filter((_, ri) => ri !== action.rowIdx) };
      });
      return { ...state, tables: tables4 };
    case 'UPDATE_KV':
      return { ...state, key_values: { ...state.key_values, [action.key]: action.value } };
    case 'ADD_KV':
      return { ...state, key_values: { ...state.key_values, [action.key]: action.value } };
    case 'DELETE_KV':
      const { [action.key]: _, ...rest } = state.key_values;
      return { ...state, key_values: rest };
    default:
      return state;
  }
}

export default function ResultsPage({ results, onReset }) {
  const [active, setActive] = useState('text');
  const [state, dispatch]   = useReducer(resultsReducer, results);
  const [saved, setSaved]   = useState(false);
  const [reviewMode, setReviewMode] = useState(false);

  const dlUrl = p => p ? `http://localhost:8000${p}` : '#';

  if (results?.error) return (
    <div className="res-error card">
      <div className="error-icon">⚠️</div>
      <h2>Processing Error</h2>
      <p>{results.error}</p>
      <button className="btn btn-primary mt-16" onClick={onReset}>← Try Again</button>
    </div>
  );

  const tabs = [
    { id: 'text',   label: 'Text',       icon: '📝', count: state.structured_text?.length || 0 },
    { id: 'tables', label: 'Tables',     icon: '📊', count: state.tables?.length || 0 },
    { id: 'kv',     label: 'Key Values', icon: '🔑', count: Object.keys(state.key_values || {}).length },
    { id: 'images', label: 'Images',     icon: '🖼️', count: state.images?.length || 0 },
  ];

  const handleSaveReview = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
    // Could POST to backend to save edited version
  };

  return (
    <div className="results-page">
      {/* ── Header ── */}
      <div className="results-header">
        <div className="results-header-left">
          <div className="results-title-row">
            <h2>Extraction Complete</h2>
            <span className="badge badge-green">✓ Ready for Review</span>
          </div>
          <p className="text-sm text-muted">
            Job <span className="mono">{state.job_id?.slice(0, 8)}…</span> ·{' '}
            {state.files_processed} file{state.files_processed !== 1 ? 's' : ''} ·{' '}
            {state.tables?.length || 0} tables · {Object.keys(state.key_values || {}).length} fields
          </p>
        </div>
        <div className="results-header-actions">
          <button
            className={`btn btn-secondary ${reviewMode ? 'review-active' : ''}`}
            onClick={() => setReviewMode(!reviewMode)}
            title="Toggle edit mode"
          >
            {reviewMode ? '👁 View Mode' : '✏️ Edit & Review'}
          </button>
          {reviewMode && (
            <button className="btn btn-success" onClick={handleSaveReview}>
              {saved ? '✓ Saved!' : '💾 Save Changes'}
            </button>
          )}
          {state.downloads?.everything && (
            <a className="btn btn-primary" href={dlUrl(state.downloads.everything)} download>
              ⬇ Download All
            </a>
          )}
          <button className="btn btn-secondary" onClick={onReset}>+ New</button>
        </div>
      </div>

      {/* ── Review mode banner ── */}
      {reviewMode && (
        <div className="review-banner">
          <span>✏️</span>
          <span><strong>Review Mode ON</strong> — Click any cell, field, or text to edit it directly. Correct any errors, then save.</span>
        </div>
      )}

      {/* ── Tabs ── */}
      <div className="tabs">
        {tabs.map(t => (
          <button key={t.id} className={`tab ${active === t.id ? 'active' : ''}`} onClick={() => setActive(t.id)}>
            {t.icon} {t.label}
            {t.count > 0 && <span className="tab-count">{t.count}</span>}
          </button>
        ))}
      </div>

      {/* ── Content ── */}
      <div className="results-content">
        {active === 'text'   && (
          <TextPanel
            text={state.text}
            structured={state.structured_text}
            pages={state.pages}
            downloads={state.downloads}
            dlUrl={dlUrl}
            editable={reviewMode}
            onUpdate={value => dispatch({ type: 'UPDATE_TEXT', value })}
          />
        )}
        {active === 'tables' && (
          <TablesPanel
            tables={state.tables}
            jobId={state.job_id}
            downloads={state.downloads}
            dlUrl={dlUrl}
            editable={reviewMode}
            onUpdateCell={(ti, ri, col, val) => dispatch({ type: 'UPDATE_TABLE_CELL', tableIdx: ti, rowIdx: ri, col, value: val })}
            onUpdateHeader={(ti, ci, val) => dispatch({ type: 'UPDATE_TABLE_HEADER', tableIdx: ti, colIdx: ci, value: val })}
            onAddRow={ti => dispatch({ type: 'ADD_TABLE_ROW', tableIdx: ti })}
            onDeleteRow={(ti, ri) => dispatch({ type: 'DELETE_TABLE_ROW', tableIdx: ti, rowIdx: ri })}
          />
        )}
        {active === 'kv' && (
          <KVPanel
            kv={state.key_values}
            downloads={state.downloads}
            dlUrl={dlUrl}
            editable={reviewMode}
            onUpdate={(key, val) => dispatch({ type: 'UPDATE_KV', key, value: val })}
            onAdd={(key, val) => dispatch({ type: 'ADD_KV', key, value: val })}
            onDelete={key => dispatch({ type: 'DELETE_KV', key })}
          />
        )}
        {active === 'images' && (
          <ImagesPanel
            images={state.images}
            jobId={state.job_id}
            downloads={state.downloads}
            dlUrl={dlUrl}
          />
        )}
      </div>
    </div>
  );
}
