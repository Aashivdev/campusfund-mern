import { useState, useEffect } from 'react';
import { notificationAPI } from '../api';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const typeIcons = {
  campaign_approved: '🎉', campaign_rejected: '❌', donation_received: '💰',
  donation_confirmed: '✅', milestone_reached: '🏆', campaign_update: '📢',
  withdrawal_approved: '💸', withdrawal_rejected: '🚫', new_comment: '💬', system: 'ℹ️',
};

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    notificationAPI.getAll({ limit: 50 })
      .then(r => setNotifications(r.data.data.notifications))
      .catch(() => toast.error('Failed to load notifications'))
      .finally(() => setLoading(false));
  }, []);

  const markRead = async (id) => {
    await notificationAPI.markRead(id);
    setNotifications(p => p.map(n => n._id === id ? { ...n, isRead: true } : n));
  };

  const markAllRead = async () => {
    await notificationAPI.markAllRead();
    setNotifications(p => p.map(n => ({ ...n, isRead: true })));
    toast.success('All marked as read');
  };

  const unread = notifications.filter(n => !n.isRead).length;

  return (
    <div className="fade-in">
      <div className="page-header flex-between">
        <div>
          <h1 className="page-title">🔔 Notifications</h1>
          <p className="page-subtitle">{unread} unread</p>
        </div>
        {unread > 0 && <button className="btn btn-secondary btn-sm" onClick={markAllRead}>✓ Mark All Read</button>}
      </div>
      {loading ? <div className="loading-center"><div className="spinner" /></div> : notifications.length === 0 ? (
        <div className="glass-card empty-state"><p style={{ fontSize: '2rem', marginBottom: 12 }}>🔕</p><p>No notifications yet.</p></div>
      ) : (
        <div className="glass-card" style={{ padding: 0 }}>
          {notifications.map((n, i) => (
            <div key={n._id} onClick={() => !n.isRead && markRead(n._id)}
              style={{ padding: '16px 24px', borderBottom: i < notifications.length - 1 ? '1px solid var(--border)' : 'none', display: 'flex', gap: 14, cursor: !n.isRead ? 'pointer' : 'default', background: n.isRead ? 'transparent' : 'rgba(108,99,255,0.04)', transition: 'background 0.2s' }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: 'rgba(108,99,255,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', flexShrink: 0 }}>
                {typeIcons[n.type] || 'ℹ️'}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontWeight: n.isRead ? 500 : 700, fontSize: '0.9rem' }}>{n.title}</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', flexShrink: 0, marginLeft: 12 }}>{format(new Date(n.createdAt), 'MMM d, HH:mm')}</span>
                </div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{n.message}</p>
              </div>
              {!n.isRead && <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)', flexShrink: 0, marginTop: 6 }} />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
