import React from 'react';
import './ImagesPanel.css';

export default function ImagesPanel({ images, jobId, downloads, dlUrl }) {
  if (!images?.length) return (
    <div className="empty-state">
      <div className="empty-icon">🖼️</div>
      <p>No embedded images found in this document.</p>
    </div>
  );

  return (
    <div className="images-panel">
      <div className="panel-toolbar">
        <span className="text-sm text-muted">{images.length} image{images.length !== 1 ? 's' : ''} extracted</span>
        {downloads?.images_zip && (
          <a className="btn btn-sm btn-secondary" href={dlUrl(downloads.images_zip)} download>⬇ Download All ZIP</a>
        )}
      </div>
      <div className="images-grid">
        {images.map(img => (
          <div key={img.id} className="img-card card">
            <div className="img-thumb">
              <img
                src={`http://localhost:8000/outputs/${jobId}/${img.path}`}
                alt={img.filename}
                loading="lazy"
                onError={e => { e.target.style.display='none'; }}
              />
            </div>
            <div className="img-info">
              <span className="img-name">{img.filename}</span>
              <span className="img-meta">{img.width}×{img.height}px · Page {img.page}</span>
            </div>
            <a
              className="btn btn-sm btn-secondary"
              href={`http://localhost:8000/outputs/${jobId}/${img.path}`}
              download={img.filename}
            >⬇ Download</a>
          </div>
        ))}
      </div>
    </div>
  );
}
