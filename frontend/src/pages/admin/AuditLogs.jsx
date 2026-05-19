import { useState, useEffect } from 'react';
import { adminAPI } from '../../api';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getAuditLogs({ page: 1, limit: 50 })
      .then(r => setLogs(r.data.data.logs))
      .catch(() => toast.error('Failed to load audit logs'))
      .finally(() => setLoading(false));
  }, []);

  const actionColors = {
    USER_REGISTERED: '#00d4aa', USER_LOGIN: '#63b3ed', USER_LOGOUT: '#a0aec0',
    CAMPAIGN_CREATED: '#6c63ff', CAMPAIGN_APPROVED: '#00d4aa', CAMPAIGN_REJECTED: '#ff6b6b',
    CAMPAIGN_SUBMITTED: '#ffd93d', DONATION_MADE: '#00d4aa', USER_ROLE_CHANGED: '#f687b3',
    WITHDRAWAL_APPROVED: '#00d4aa', WITHDRAWAL_REJECTED: '#ff6b6b',
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1 className="page-title">🔍 Audit Logs</h1>
        <p className="page-subtitle">Complete activity trail — {logs.length} recent events</p>
      </div>
      {loading ? <div className="loading-center"><div className="spinner" /></div> : (
        <div className="glass-card" style={{ padding: 0 }}>
          {logs.map((log, i) => {
            const color = actionColors[log.action] || '#8892b0';
            return (
              <div key={log._id} style={{ padding: '16px 24px', borderBottom: i < logs.length - 1 ? '1px solid var(--border)' : 'none', display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: color, flexShrink: 0 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <span style={{ fontFamily: 'monospace', fontSize: '0.78rem', padding: '2px 8px', borderRadius: 4, background: `${color}18`, color, border: `1px solid ${color}33` }}>{log.action}</span>
                    <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>{log.actor?.name}</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{log.actor?.email}</span>
                  </div>
                  {log.details && Object.keys(log.details).length > 0 && (
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                      {Object.entries(log.details).map(([k, v]) => `${k}: ${v}`).join(' · ')}
                    </div>
                  )}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', flexShrink: 0 }}>
                  {format(new Date(log.createdAt), 'MMM d, HH:mm')}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
