import { useState, useEffect } from 'react';
import { adminAPI } from '../../api';
import toast from 'react-hot-toast';

export default function PendingApprovals() {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rejectId, setRejectId] = useState(null);
  const [reason, setReason] = useState('');

  useEffect(() => {
    adminAPI.getPending().then(r => setCampaigns(r.data.data.campaigns)).catch(() => toast.error('Failed to load')).finally(() => setLoading(false));
  }, []);

  const approve = async (id) => {
    try {
      await adminAPI.approveCampaign(id);
      setCampaigns(p => p.filter(c => c._id !== id));
      toast.success('Campaign approved and is now live!');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const reject = async () => {
    if (!reason.trim()) { toast.error('Please provide a rejection reason'); return; }
    try {
      await adminAPI.rejectCampaign(rejectId, { reason });
      setCampaigns(p => p.filter(c => c._id !== rejectId));
      setRejectId(null); setReason('');
      toast.success('Campaign rejected');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1 className="page-title">✅ Pending Approvals</h1>
        <p className="page-subtitle">{campaigns.length} campaign{campaigns.length !== 1 ? 's' : ''} awaiting review</p>
      </div>

      {/* Reject modal */}
      {rejectId && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 20 }}>
          <div className="glass-card" style={{ padding: 32, maxWidth: 480, width: '100%' }}>
            <h3 style={{ fontWeight: 700, marginBottom: 16 }}>❌ Reject Campaign</h3>
            <div className="form-group">
              <label className="form-label">Reason for Rejection *</label>
              <textarea className="form-textarea" placeholder="Explain why this campaign doesn't meet guidelines..." value={reason} onChange={e => setReason(e.target.value)} rows={4} />
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
              <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => { setRejectId(null); setReason(''); }}>Cancel</button>
              <button className="btn btn-danger" style={{ flex: 1 }} onClick={reject}>Reject Campaign</button>
            </div>
          </div>
        </div>
      )}

      {loading ? <div className="loading-center"><div className="spinner" /></div> : campaigns.length === 0 ? (
        <div className="glass-card empty-state"><p style={{ fontSize: '2rem', marginBottom: 12 }}>🎉</p><p style={{ fontWeight: 600 }}>All caught up!</p><p>No campaigns pending review.</p></div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {campaigns.map(c => {
            const days = Math.max(Math.ceil((new Date(c.deadline) - new Date()) / 86400000), 0);
            return (
              <div key={c._id} className="glass-card" style={{ padding: 24 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 20, alignItems: 'start' }}>
                  <div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8, flexWrap: 'wrap' }}>
                      <span className="badge badge-pending">Pending Review</span>
                      <span className="badge" style={{ background: 'rgba(108,99,255,0.1)', color: 'var(--accent)', border: '1px solid rgba(108,99,255,0.2)' }}>{c.category?.replace('_', ' ')}</span>
                    </div>
                    <h3 style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: 6 }}>{c.title}</h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: 1.6, marginBottom: 12, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{c.description}</p>
                    <div style={{ display: 'flex', gap: 20, fontSize: '0.82rem', color: 'var(--text-secondary)', flexWrap: 'wrap' }}>
                      <span>👤 <strong style={{ color: 'var(--text-primary)' }}>{c.creator?.name}</strong></span>
                      <span>🏫 {c.creator?.college}</span>
                      <span>🎯 Goal: <strong style={{ color: 'var(--success)' }}>₹{c.fundingGoal?.toLocaleString()}</strong></span>
                      <span>⏰ Deadline: {days} days</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 10, flexDirection: 'column', minWidth: 140 }}>
                    <button className="btn btn-success" onClick={() => approve(c._id)}>✅ Approve</button>
                    <button className="btn btn-danger" onClick={() => setRejectId(c._id)}>❌ Reject</button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
