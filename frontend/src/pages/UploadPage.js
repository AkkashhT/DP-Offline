import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import axios from 'axios';
import './UploadPage.css';

const ACCEPTED = {
  'application/pdf': ['.pdf'],
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/tiff': ['.tiff', '.tif'],
  'image/bmp': ['.bmp'],
};
const fmt = b => b < 1048576 ? (b/1024).toFixed(1)+' KB' : (b/1048576).toFixed(1)+' MB';

export default function UploadPage({ onStart, onResults }) {
  const [files,     setFiles]     = useState([]);
  const [error,     setError]     = useState('');
  const [uploading, setUploading] = useState(false);
  const [progress,  setProgress]  = useState(0);

  const onDrop = useCallback((accepted, rejected) => {
    setError('');
    if (rejected.length) setError('Some files were rejected. Supported: PDF, JPG, PNG, TIFF, BMP.');
    setFiles(prev => {
      const names = new Set(prev.map(f => f.name));
      return [...prev, ...accepted.filter(f => !names.has(f.name))];
    });
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop, accept: ACCEPTED, maxSize: 50 * 1024 * 1024,
  });

  const remove = name => setFiles(f => f.filter(x => x.name !== name));

  const process = async () => {
    if (!files.length) return;
    setUploading(true);
    setProgress(0);
    onStart();

    const fd = new FormData();
    files.forEach(f => fd.append('files', f));

    try {
      const res = await axios.post('/api/process', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: e => setProgress(Math.round(e.loaded / e.total * 100)),
        timeout: 300000, // 5 min
      });
      onResults(res.data);
    } catch (e) {
      onResults({
        error: e.response?.data?.detail || `Processing error: ${e.message}`,
        job_id: null, text: '', structured_text: [], tables: [],
        key_values: {}, images: [], downloads: {},
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="upload-page">
      <div className="upload-hero">
        <div className="hero-badge">
          <span className="badge badge-blue">AI-Powered · 99% Accuracy</span>
        </div>
        <h1>Extract structured data from any document</h1>
        <p>Upload PDFs or images. Get back perfectly structured text, tables, key-value pairs, and images — with human review to reach 100%.</p>
      </div>

      <div className="upload-zone-wrap">
        <div className="upload-zone" {...getRootProps()} data-active={isDragActive}>
          <input {...getInputProps()} />
          <div className="uz-icon">{isDragActive ? '📂' : '📄'}</div>
          <p className="uz-main">{isDragActive ? 'Drop your files here' : 'Drag & drop files, or click to browse'}</p>
          <p className="uz-sub">PDF · JPG · PNG · TIFF · BMP · Max 50 MB each</p>
          <button className="btn btn-secondary" style={{marginTop: 12}} type="button">Browse Files</button>
        </div>
      </div>

      {error && <div className="upload-error">{error}</div>}

      {files.length > 0 && (
        <div className="file-list card">
          <div className="file-list-header">
            <span className="fw-600">{files.length} file{files.length !== 1 ? 's' : ''} ready</span>
            <button className="btn btn-sm btn-secondary" onClick={() => setFiles([])}>Clear all</button>
          </div>
          {files.map(f => (
            <div key={f.name} className="file-row">
              <div className="file-icon">{f.type === 'application/pdf' ? '📑' : '🖼️'}</div>
              <div className="file-info">
                <span className="file-name">{f.name}</span>
                <span className="file-meta">{fmt(f.size)} · {f.type || 'unknown'}</span>
              </div>
              <button className="btn btn-icon btn-secondary" onClick={() => remove(f.name)} title="Remove">✕</button>
            </div>
          ))}
          <div className="file-list-footer">
            <button className="btn btn-primary btn-lg" onClick={process} disabled={uploading}>
              {uploading ? `⏳ Uploading ${progress}%…` : '⚡ Extract Document'}
            </button>
          </div>
        </div>
      )}

      <div className="feature-row">
        {[
          { icon: '🤖', color: 'blue',   title: 'Claude AI Vision',      desc: 'Reads every pixel — handles vector PDFs, handwritten notes, stamps, and complex layouts with 99% accuracy.' },
          { icon: '📊', color: 'purple', title: 'Structured Tables',     desc: 'Every row, column, and cell preserved exactly. Export to Excel or CSV instantly.' },
          { icon: '📝', color: 'green',  title: 'Retained Text Layout',  desc: 'Headings, labels, paragraphs, and key-value pairs extracted with original structure.' },
          { icon: '✏️', color: 'amber',  title: 'Human Review & Edit',   desc: 'Every field is editable inline. Approve, correct, or fine-tune to reach 100% accuracy.' },
        ].map(f => (
          <div key={f.title} className={`feature-card card feature-${f.color}`}>
            <div className="fc-icon">{f.icon}</div>
            <h3>{f.title}</h3>
            <p>{f.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
