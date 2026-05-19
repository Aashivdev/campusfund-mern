import { useState, useEffect } from 'react';
import { campaignAPI } from '../../api';
import toast from 'react-hot-toast';

export default function Withdrawals() {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    campaignAPI.getMy().then(r => {
      const eligible = r.data.data.campaigns.filter(c => ['active', 'completed'].includes(c.status));
      setCampaigns(eligible);
    }).catch(() => toast.error('Failed to load')).finally(() => setLoading(false));
  }, []);

  const requestWithdrawal = async (id) => {
    try {
      await campaignAPI.requestWithdrawal(id);
      toast.success('Withdrawal requested!');
      setCampaigns(p => p.map(c => c._id === id ? { ...c, withdrawalStatus: 'pending' } : c));
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const statusBadge = (s) => {
    const map = { not_requested: { label: 'Not Requested', color: 'var(--text-secondary)' }, pending: { label: '⏳ Pending', color: 'var(--warning)' }, approved: { label: '✅ Approved', color: 'var(--success)' }, disbursed: { label: '💸 Disbursed', color: 'var(--info)' } };
    return map[s] || map.not_requested;
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1 className="page-title">💳 Fund Withdrawals</h1>
        <p className="page-subtitle">Request disbursement for your active/completed campaigns</p>
      </div>

      {loading ? <div className="loading-center"><div className="spinner" /></div> : campaigns.length === 0 ? (
        <div className="glass-card empty-state"><p>No eligible campaigns for withdrawal.</p></div>
      ) : (
        <div className="glass-card table-wrap">
          <table>
            <thead>
              <tr><th>Campaign</th><th>Raised</th><th>Goal</th><th>Status</th><th>Withdrawal</th><th>Action</th></tr>
            </thead>
            <tbody>
              {campaigns.map(c => {
                const s = statusBadge(c.withdrawalStatus);
                return (
                  <tr key={c._id}>
                    <td style={{ fontWeight: 600, maxWidth: 200 }}>{c.title}</td>
                    <td style={{ color: 'var(--success)', fontWeight: 700 }}>₹{c.amountRaised?.toLocaleString()}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>₹{c.fundingGoal?.toLocaleString()}</td>
                    <td><span className={`badge badge-${c.status}`}>{c.status}</span></td>
                    <td style={{ color: s.color, fontWeight: 600 }}>{s.label}</td>
                    <td>
                      {c.withdrawalStatus === 'not_requested' ? (
                        <button className="btn btn-success btn-sm" onClick={() => requestWithdrawal(c._id)}>Request</button>
                      ) : <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>—</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
