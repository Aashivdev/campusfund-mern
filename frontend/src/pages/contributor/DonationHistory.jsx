import { useState, useEffect } from 'react';
import { donationAPI } from '../../api';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

export default function DonationHistory() {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({});

  useEffect(() => {
    donationAPI.getMyDonations({ page: 1, limit: 20 }).then(r => {
      setDonations(r.data.data.donations);
      setPagination(r.data.data.pagination);
    }).catch(() => toast.error('Failed to load')).finally(() => setLoading(false));
  }, []);

  const total = donations.filter(d => d.status === 'successful').reduce((a, d) => a + d.amount, 0);

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1 className="page-title">📋 Donation History</h1>
        <p className="page-subtitle">{pagination.total || 0} donation{pagination.total !== 1 ? 's' : ''} total · ₹{total.toLocaleString()} contributed</p>
      </div>

      {/* Summary card */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 24 }}>
        {[
          { label: 'Total Donated', value: `₹${total.toLocaleString()}`, icon: '💰', color: '#00d4aa' },
          { label: 'Campaigns Supported', value: new Set(donations.map(d => d.campaign?._id)).size, icon: '🚀', color: '#6c63ff' },
          { label: 'Successful', value: donations.filter(d => d.status === 'successful').length, icon: '✅', color: '#ffd93d' },
        ].map(s => (
          <div key={s.label} className="glass-card" style={{ padding: 20, display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: `${s.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem' }}>{s.icon}</div>
            <div><div style={{ fontSize: '1.4rem', fontWeight: 800, fontFamily: 'Outfit', color: s.color }}>{s.value}</div><div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{s.label}</div></div>
          </div>
        ))}
      </div>

      {loading ? <div className="loading-center"><div className="spinner" /></div> : donations.length === 0 ? (
        <div className="glass-card empty-state"><p style={{ fontSize: '2rem', marginBottom: 12 }}>💝</p><p>No donations yet. Discover campaigns to support!</p></div>
      ) : (
        <div className="glass-card table-wrap">
          <table>
            <thead><tr><th>Campaign</th><th>Amount</th><th>Date</th><th>Status</th><th>Receipt</th></tr></thead>
            <tbody>
              {donations.map(d => (
                <tr key={d._id}>
                  <td>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{d.campaign?.title || 'Campaign Deleted'}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{d.campaign?.category?.replace('_', ' ')}</div>
                  </td>
                  <td style={{ fontWeight: 700, color: 'var(--success)', fontSize: '1rem' }}>₹{d.amount?.toLocaleString()}</td>
                  <td style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{format(new Date(d.createdAt), 'MMM d, yyyy')}</td>
                  <td><span className={`badge ${d.status === 'successful' ? 'badge-active' : d.status === 'pending' ? 'badge-pending' : 'badge-rejected'}`}>{d.status}</span></td>
                  <td style={{ fontFamily: 'monospace', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{d.receiptNumber || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
