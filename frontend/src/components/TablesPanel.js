import React, { useState } from 'react';
import './TablesPanel.css';

export default function TablesPanel({ tables, jobId, downloads, dlUrl, editable, onUpdateCell, onUpdateHeader, onAddRow, onDeleteRow }) {
  const [sel, setSel] = useState(0);

  if (!tables?.length) return (
    <div className="empty-state"><div className="empty-icon">📊</div><p>No tables detected in this document.</p></div>
  );

  const t = tables[sel];
  if (!t) return null;

  return (
    <div className="tables-panel">
      {/* Table selector */}
      <div className="table-selector">
        {tables.map((tb, i) => (
          <button
            key={tb.id || i}
            className={`table-tab ${sel === i ? 'active' : ''}`}
            onClick={() => setSel(i)}
          >
            <span className="tt-icon">📊</span>
            <span className="tt-label">{tb.title || `Table ${i+1}`}</span>
            <span className="tt-meta">{tb.rows}×{tb.cols}</span>
          </button>
        ))}
      </div>

      {/* Table header */}
      <div className="table-header">
        <div>
          <h3 className="table-title">{t.title || `Table ${sel+1}`}</h3>
          <p className="text-sm text-muted">
            {t.rows} rows · {t.cols} columns · Page {t.page}
            {editable && <span className="edit-hint"> · Click any cell to edit</span>}
          </p>
        </div>
        <div style={{display:'flex', gap:8, flexWrap:'wrap'}}>
          {editable && (
            <button className="btn btn-sm btn-secondary" onClick={() => onAddRow(sel)}>
              + Add Row
            </button>
          )}
          {t.xlsx && <a className="btn btn-sm btn-secondary" href={`http://localhost:8000/outputs/${jobId}/${t.xlsx}`} download>⬇ Excel</a>}
          {t.csv  && <a className="btn btn-sm btn-secondary" href={`http://localhost:8000/outputs/${jobId}/${t.csv}`}  download>⬇ CSV</a>}
          {downloads?.tables_zip && <a className="btn btn-sm btn-secondary" href={dlUrl(downloads.tables_zip)} download>⬇ All Tables</a>}
        </div>
      </div>

      {/* The table */}
      <div className="table-wrap card">
        {t.preview && t.preview.length > 0 ? (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  {editable && <th className="th-action"></th>}
                  {(t.headers || Object.keys(t.preview[0] || {})).map((h, ci) => (
                    <th key={ci}>
                      {editable ? (
                        <input
                          className="cell-input header-input"
                          value={h}
                          onChange={e => onUpdateHeader(sel, ci, e.target.value)}
                        />
                      ) : h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {t.preview.map((row, ri) => (
                  <tr key={ri}>
                    {editable && (
                      <td className="td-action">
                        <button className="del-row-btn" onClick={() => onDeleteRow(sel, ri)} title="Delete row">×</button>
                      </td>
                    )}
                    {(t.headers || Object.keys(row)).map((h, ci) => (
                      <td key={ci}>
                        {editable ? (
                          <input
                            className="cell-input"
                            value={row[h] ?? ''}
                            onChange={e => onUpdateCell(sel, ri, h, e.target.value)}
                          />
                        ) : (
                          <span className={`cell-val ${!row[h] ? 'cell-empty' : ''}`}>
                            {row[h] || '—'}
                          </span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state" style={{padding:32}}>
            <p>No data rows in this table.</p>
          </div>
        )}
        {!editable && t.rows > 20 && (
          <div className="table-footer-note">
            Showing first 20 of {t.rows} rows — download Excel/CSV for full data
          </div>
        )}
      </div>
    </div>
  );
}
