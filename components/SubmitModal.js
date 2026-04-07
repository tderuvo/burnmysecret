'use client';

import { useState } from 'react';

const MAX_CHARS = 300;

export default function SubmitModal({ onClose, onSubmitted }) {
  const [content,    setContent]    = useState('');
  const [burnAfter,  setBurnAfter]  = useState('never');
  const [status,     setStatus]     = useState('idle'); // idle | loading | done
  const [error,      setError]      = useState('');

  const remaining = MAX_CHARS - content.length;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!content.trim()) return;
    setStatus('loading');
    setError('');

    try {
      const res = await fetch('/api/secrets', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ content: content.trim(), burn_after: burnAfter }),
      });
      if (!res.ok) throw new Error((await res.json()).error);
      const secret = await res.json();
      setStatus('done');
      setTimeout(() => { onSubmitted(secret); onClose(); }, 1800);
    } catch (err) {
      setError(err.message || 'Something went wrong.');
      setStatus('idle');
    }
  }

  return (
    <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal">

        {status === 'done' ? (
          <div className="modal-success">
            <div className="modal-success-icon">🔥</div>
            <h2>It&apos;s out there.</h2>
            <p>Your secret has been released into the dark.</p>
          </div>
        ) : (
          <>
            <div className="modal-header">
              <div>
                <h2>Share a secret</h2>
                <p>Anonymous. No account. No trace.</p>
              </div>
              <button className="modal-close" onClick={onClose} aria-label="Close">✕</button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="textarea-wrap">
                <textarea
                  className="secret-input"
                  placeholder="Type your secret here…"
                  maxLength={MAX_CHARS}
                  value={content}
                  onChange={e => setContent(e.target.value)}
                  autoFocus
                  rows={5}
                />
                <span className={`char-count ${remaining < 30 ? 'warn' : ''}`}>
                  {remaining}
                </span>
              </div>

              {error && <p className="modal-error">{error}</p>}

              {/* Burn options */}
              <div className="burn-options">
                <span className="burn-label">🔥 Burn this secret</span>
                <div className="burn-btns">
                  {[
                    { value: 'never', label: 'Never',    sub: 'stays forever' },
                    { value: '24h',   label: '24 Hours', sub: 'then gone' },
                    { value: '7d',    label: '7 Days',   sub: 'then gone' },
                  ].map(opt => (
                    <button
                      key={opt.value}
                      type="button"
                      className={`burn-btn ${burnAfter === opt.value ? 'selected' : ''}`}
                      onClick={() => setBurnAfter(opt.value)}
                    >
                      <span className="burn-btn-label">{opt.label}</span>
                      <span className="burn-btn-sub">{opt.sub}</span>
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="submit-secret-btn"
                disabled={!content.trim() || status === 'loading'}
              >
                {status === 'loading' ? 'Releasing…' : 'Release My Secret 🔥'}
              </button>

              <p className="modal-disclaimer">
                No IP addresses or identifying information is stored. Once gone, it&apos;s gone.
              </p>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
