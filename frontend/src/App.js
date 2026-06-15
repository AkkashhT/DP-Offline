import React, { useState } from 'react';
import UploadPage from './pages/UploadPage';
import ProcessingPage from './pages/ProcessingPage';
import ResultsPage from './pages/ResultsPage';
import './App.css';

export default function App() {
  const [stage,   setStage]   = useState('upload');
  const [results, setResults] = useState(null);

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-inner">
          <div className="brand">
            <div className="brand-icon">
              <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                <rect width="28" height="28" rx="8" fill="#2563EB"/>
                <path d="M7 8h14M7 14h10M7 20h12" stroke="white" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </div>
            <span className="brand-name">DocParser <span className="brand-pro">Pro</span></span>
          </div>
          <p className="brand-tagline">99% accurate document extraction</p>
        </div>
      </header>

      <main className="app-main">
        {stage === 'upload'     && <UploadPage     onStart={() => setStage('processing')} onResults={(r) => { setResults(r); setStage('results'); }} />}
        {stage === 'processing' && <ProcessingPage />}
        {stage === 'results'    && <ResultsPage results={results} onReset={() => { setResults(null); setStage('upload'); }} />}
      </main>

      <footer className="app-footer">
        DocParser Pro · Powered by Claude AI + Tesseract · Structured extraction with human review
      </footer>
    </div>
  );
}
