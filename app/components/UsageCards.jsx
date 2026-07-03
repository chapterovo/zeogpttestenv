'use client';

import { useState } from 'react';

function formatDate(unixSec) {
  if (!unixSec) return '—';
  return new Date(unixSec * 1000).toLocaleString('zh-CN');
}

export default function UsageCards({ initialTotalAvailable, initialExpiresAt }) {
  const [totalAvailable, setTotalAvailable] = useState(initialTotalAvailable);
  const [expiresAt, setExpiresAt] = useState(initialExpiresAt);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [refreshedAt, setRefreshedAt] = useState(null);

  async function refresh() {
    setLoading(true);
    setError('');
    try {
      // 携带 cookie 调用额度接口 (同源默认带 cookie, 显式声明意图)
      const res = await fetch('/api/user/codex/usage', {
        method: 'GET',
        credentials: 'same-origin',
        cache: 'no-store',
      });
      if (!res.ok) {
        setError(res.status === 401 ? '登录已过期，请重新登录' : '刷新失败');
        return;
      }
      const data = await res.json();
      setTotalAvailable(data.totalAvailable ?? 0);
      setExpiresAt(data.expiresAt ?? 0);
      setRefreshedAt(new Date());
    } catch {
      setError('网络错误，请重试');
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div className="grid">
        <div className="card">
          <div className="stat-label">可用额度 (totalAvailable)</div>
          <div className="stat-value">{totalAvailable.toLocaleString()}</div>
        </div>
        <div className="card">
          <div className="stat-label">额度到期 (expiresAt)</div>
          <div className="stat-value" style={{ fontSize: 18 }}>{formatDate(expiresAt)}</div>
        </div>
      </div>
      <div style={{ marginTop: 16, display: 'flex', alignItems: 'center', gap: 12 }}>
        <button className="btn btn-ghost" onClick={refresh} disabled={loading}>
          {loading ? '刷新中…' : '刷新额度'}
        </button>
        {refreshedAt && !error && (
          <span className="muted" style={{ fontSize: 13 }}>
            已更新 {refreshedAt.toLocaleTimeString('zh-CN')}
          </span>
        )}
        {error && <span style={{ color: 'var(--danger)', fontSize: 13 }}>{error}</span>}
      </div>
    </>
  );
}
