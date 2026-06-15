import React, { useEffect, useState } from 'react';
import './ProcessingPage.css';

const STEPS = [
  { icon: '📄', label: 'Loading and analyzing document' },
  { icon: '🤖', label: 'Claude AI reading document content' },
  { icon: '📊', label: 'Extracting and structuring tables' },
  { icon: '🔑', label: 'Detecting key-value pairs' },
  { icon: '🖼️', label: 'Extracting embedded images' },
  { icon: '📦', label: 'Generating output files' },
];

export default function ProcessingPage() {
  const [active,  setActive]  = useState(0);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setElapsed(s => s + 1), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const t = setInterval(() => setActive(p => p < STEPS.length - 1 ? p + 1 : p), 18000);
    return () => clearInterval(t);
  }, []);

  const mm = Math.floor(elapsed / 60).toString().padStart(2, '0');
  const ss = (elapsed % 60).toString().padStart(2, '0');

  return (
    <div className="proc-page">
      <div className="proc-card card">
        <div className="proc-top">
          <div className="proc-spinner">
            <svg viewBox="0 0 50 50" className="spinner-svg">
              <circle cx="25" cy="25" r="20" fill="none" stroke="#dbeafe" strokeWidth="4"/>
              <circle cx="25" cy="25" r="20" fill="none" stroke="#2563eb" strokeWidth="4"
                      strokeDasharray="80 46" strokeLinecap="round"/>
            </svg>
          </div>
          <div>
            <h2>Processing your document</h2>
            <p className="text-muted text-sm">Claude AI is analyzing every element for 99% accuracy</p>
          </div>
        </div>

        <div className="timer-row">
          <span className="timer-label">Elapsed time</span>
          <span className="timer-value">{mm}:{ss}</span>
        </div>

        <div className="steps-list">
          {STEPS.map((s, i) => {
            const st = i < active ? 'done' : i === active ? 'active' : 'pending';
            return (
              <div key={i} className={`step-row step-${st}`}>
                <div className="step-dot">
                  {st === 'done'   ? <span className="dot-check">✓</span> :
                   st === 'active' ? <span className="dot-pulse"/> :
                                     <span className="dot-empty"/>}
                </div>
                <span className="step-ico">{s.icon}</span>
                <span className="step-lbl">{s.label}</span>
                {st === 'active' && <span className="step-running">running…</span>}
              </div>
            );
          })}
        </div>

        <div className="proc-note">
          <span>⏱</span>
          Large PDFs with tables typically take 60–120 seconds. Do not close this tab.
        </div>
      </div>
    </div>
  );
}
