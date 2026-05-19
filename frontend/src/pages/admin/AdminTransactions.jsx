import { useState, useEffect } from 'react';
import { adminAPI } from '../../api';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

export default function AdminTransactions() {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => { load(); }, [statusFilter]);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await adminAPI.getTransactions({ status: statusFilter, page: 1, limit: 20 });
      setDonations(data.data.donations);
    } catch { toast.error('Failed to load'); }
    finally { setLoading(false); }
  };

  const total = donations.filter(d => d.status === 'successful').reduce((a, d) => a + d.amount, 0);

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1 className="page-title">💰 Transactions</h1>
        <p className="page-subtitle">₹{total.toLocaleString()} total successful</p>
      </div>
      <div className="glass-card" style={{ padding: '14px 20px', marginBottom: 20 }}>
        <select className="form-select" style={{ maxWidth: 200 }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="">All Status</option>
          <option value="successful">Successful</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
        </select>
      </div>
      {loading ? <div className="loading-center"><div className="spinner" /></div> : (
        <div className="glass-card table-wrap">
          <table>
            <thead><tr><th>Donor</th><th>Campaign</th><th>Amount</th><th>Status</th><th>Date</th><th>Receipt</th></tr></thead>
            <tbody>
              {donations.map(d => (
                <tr key={d._id}>
                  <td><div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{d.donor?.name}</div><div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{d.donor?.email}</div></td>
                  <td style={{ maxWidth: 160 }}><div style={{ fontSize: '0.85rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.campaign?.title}</div></td>
                  <td style={{ fontWeight: 700, color: 'var(--success)' }}>₹{d.amount?.toLocaleString()}</td>
                  <td><span className={`badge ${d.status === 'successful' ? 'badge-active' : d.status === 'pending' ? 'badge-pending' : 'badge-rejected'}`}>{d.status}</span></td>
                  <td style={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>{format(new Date(d.createdAt), 'MMM d, yyyy')}</td>
                  <td style={{ fontFamily: 'monospace', fontSize: '0.72rem', color: 'var(--text-secondary)' }}>{d.receiptNumber || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
