'use client';

import { useState, useEffect } from 'react';

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const m = Math.floor(diff / 60000);
  const h = Math.floor(diff / 3600000);
  const d = Math.floor(diff / 86400000);
  if (m < 1)  return 'just now';
  if (m < 60) return `${m}m ago`;
  if (h < 24) return `${h}h ago`;
  return `${d}d ago`;
}

function burnCountdown(burnAt) {
  const diff = new Date(burnAt).getTime() - Date.now();
  if (diff <= 0) return 'burned';
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  if (h > 24) return `${Math.floor(h / 24)}d left`;
  if (h > 0)  return `${h}h ${m}m left`;
  return `${m}m left`;
}

export default function SecretCard({ secret, onMeToo }) {
  const [meTooCount, setMeTooCount]   = useState(secret.me_too_count);
  const [reacted,    setReacted]      = useState(false);
  const [countdown,  setCountdown]    = useState(secret.burn_at ? burnCountdown(secret.burn_at) : null);
  const [visible,    setVisible]      = useState(false);

  // Check localStorage for prior reaction
  useEffect(() => {
    const reacted = localStorage.getItem(`metoo_${secret.id}`);
    if (reacted) setReacted(true);
  }, [secret.id]);

  // Fade in on mount
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 50);
    return () => clearTimeout(t);
  }, []);

  // Live countdown ticker
  useEffect(() => {
    if (!secret.burn_at) return;
    const id = setInterval(() => setCountdown(burnCountdown(secret.burn_at)), 60000);
    return () => clearInterval(id);
  }, [secret.burn_at]);

  async function handleMeToo() {
    if (reacted) return;
    setReacted(true);
    setMeTooCount(c => c + 1);
    localStorage.setItem(`metoo_${secret.id}`, '1');
    try {
      const res  = await fetch(`/api/secrets/${secret.id}/metoo`, { method: 'POST' });
      const data = await res.json();
      if (data.me_too_count) setMeTooCount(data.me_too_count);
    } catch { /* silent fail — optimistic update already applied */ }
  }

  const isBurning = !!secret.burn_at;

  return (
    <div className={`secret-card ${isBurning ? 'burning' : ''} ${visible ? 'visible' : ''}`}>
      {isBurning && (
        <div className="burn-badge">
          <span>🔥</span>
          <span>{countdown}</span>
        </div>
      )}

      <p className="secret-text">{secret.content}</p>

      <div className="secret-footer">
        <span className="secret-time">{timeAgo(secret.created_at)}</span>
        <button
          className={`metoo-btn ${reacted ? 'reacted' : ''}`}
          onClick={handleMeToo}
          title={reacted ? 'You felt this too' : 'Me too'}
        >
          <span>{reacted ? '🤫' : '🤫'}</span>
          <span>{meTooCount > 0 ? `${meTooCount.toLocaleString()} felt this too` : 'be the first'}</span>
        </button>
      </div>
    </div>
  );
}
