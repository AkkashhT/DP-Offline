import React, { useState } from 'react';
import './TextPanel.css';

export default function TextPanel({ text, structured, pages, downloads, dlUrl, editable, onUpdate }) {
  const [view,   setView]   = useState('structured'); // structured | raw
  const [copied, setCopied] = useState(false);

  const copy = () => {
    navigator.clipboard.writeText(text || '');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="text-panel">
      <div className="panel-toolbar">
        <div className="view-toggle">
          <button className={`toggle-btn ${view === 'structured' ? 'active' : ''}`} onClick={() => setView('structured')}>
            Structured View
          </button>
          <button className={`toggle-btn ${view === 'raw' ? 'active' : ''}`} onClick={() => setView('raw')}>
            Raw Text
          </button>
        </div>
        <div className="toolbar-right">
          <span className="text-sm text-muted">{(text||'').split(/\s+/).filter(Boolean).length} words · {(text||'').split('\n').length} lines</span>
          <button className="btn btn-sm btn-secondary" onClick={copy}>{copied ? '✓ Copied' : '📋 Copy'}</button>
          {downloads?.txt  && <a className="btn btn-sm btn-secondary" href={dlUrl(downloads.txt)}  download>⬇ TXT</a>}
          {downloads?.docx && <a className="btn btn-sm btn-secondary" href={dlUrl(downloads.docx)} download>⬇ DOCX</a>}
        </div>
      </div>

      {view === 'structured' ? (
        <div className="structured-view card">
          {structured && structured.length > 0 ? (
            structured.map((item, i) => <StructuredItem key={i} item={item} />)
          ) : (
            <div className="empty-state">
              <div className="empty-icon">📝</div>
              <p>No structured content extracted.</p>
            </div>
          )}
        </div>
      ) : (
        <div className="raw-view card">
          {editable ? (
            <textarea
              className="raw-textarea"
              value={text || ''}
              onChange={e => onUpdate(e.target.value)}
              spellCheck={false}
            />
          ) : (
            <pre className="raw-pre">{text || 'No text extracted.'}</pre>
          )}
        </div>
      )}
    </div>
  );
}

function StructuredItem({ item }) {
  const type = item.type;

  if (type === 'heading') {
    const Tag = `h${Math.min(item.level || 1, 6)}`;
    return <Tag className={`struct-heading struct-h${item.level || 1}`}>{item.content}</Tag>;
  }
  if (type === 'label_value') {
    return (
      <div className="struct-lv">
        <span className="struct-label">{item.label}</span>
        <span className="struct-colon">:</span>
        <span className="struct-value">{item.value}</span>
      </div>
    );
  }
  if (type === 'paragraph') {
    return <p className="struct-para">{item.content}</p>;
  }
  if (type === 'table_caption') {
    return <p className="struct-caption">{item.content}</p>;
  }
  return <p className="struct-para">{item.content || JSON.stringify(item)}</p>;
}
