'use client';

import { useState, useEffect, useCallback } from 'react';
import SecretCard   from '@/components/SecretCard';
import SubmitModal  from '@/components/SubmitModal';

const POLL_INTERVAL = 20000; // refresh every 20 seconds

export default function Home() {
  const [secrets,      setSecrets]      = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [showModal,    setShowModal]    = useState(false);
  const [newCount,     setNewCount]     = useState(0);
  const [totalCount,   setTotalCount]   = useState(null);

  const fetchSecrets = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res  = await fetch('/api/secrets', { cache: 'no-store' });
      const data = await res.json();
      if (Array.isArray(data)) {
        if (silent && secrets.length > 0) {
          // Count genuinely new ones
          const existingIds = new Set(secrets.map(s => s.id));
          const fresh = data.filter(s => !existingIds.has(s.id));
          if (fresh.length > 0) setNewCount(n => n + fresh.length);
        }
        setSecrets(data);
        setTotalCount(data.length);
      }
    } catch { /* silent fail */ }
    finally  { setLoading(false); }
  }, [secrets]);

  // Initial load
  useEffect(() => { fetchSecrets(); }, []);

  // Polling
  useEffect(() => {
    const id = setInterval(() => fetchSecrets(true), POLL_INTERVAL);
    return () => clearInterval(id);
  }, [fetchSecrets]);

  function handleSubmitted(newSecret) {
    setSecrets(prev => [newSecret, ...prev]);
    setTotalCount(c => (c || 0) + 1);
  }

  function handleShowNew() {
    setNewCount(0);
    fetchSecrets();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <>
      {/* ── Header ── */}
      <header className="site-header">
        <div className="site-logo">
          🔥 <span>burn my secret</span>
        </div>
        <p className="site-tagline">anonymous confessions, released into the dark</p>
      </header>

      {/* ── Stats bar ── */}
      {totalCount !== null && (
        <div className="stats-bar">
          <span><strong>{totalCount.toLocaleString()}</strong> secrets burning</span>
          <span>refreshes every 20s</span>
          <span>100% anonymous</span>
        </div>
      )}

      {/* ── Feed ── */}
      <main className="feed-container">

        {/* New secrets notification */}
        {newCount > 0 && (
          <button className="new-secrets-btn" onClick={handleShowNew}>
            🔥 {newCount} new secret{newCount > 1 ? 's' : ''} — tap to reveal
          </button>
        )}

        {loading && secrets.length === 0 ? (
          <div className="feed-empty">
            <p>🔥</p>
            <p>Gathering secrets from the dark…</p>
          </div>
        ) : secrets.length === 0 ? (
          <div className="feed-empty">
            <p>No secrets yet.</p>
            <span>Be the first to confess.</span>
          </div>
        ) : (
          secrets.map(secret => (
            <SecretCard key={secret.id} secret={secret} />
          ))
        )}

      </main>

      {/* ── Footer ── */}
      <footer className="site-footer">
        burnmysecret.com — no accounts, no tracking, no judgment
      </footer>

      {/* ── Floating share button ── */}
      <button className="share-btn" onClick={() => setShowModal(true)}>
        🔥 Share a Secret
      </button>

      {/* ── Submit modal ── */}
      {showModal && (
        <SubmitModal
          onClose={() => setShowModal(false)}
          onSubmitted={handleSubmitted}
        />
      )}
    </>
  );
}
