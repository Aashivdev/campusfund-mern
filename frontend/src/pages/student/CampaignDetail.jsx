import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { campaignAPI } from '../../api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

export default function CampaignDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [campaign, setCampaign] = useState(null);
  const [updates, setUpdates] = useState([]);
  const [contributors, setContributors] = useState([]);
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [updateForm, setUpdateForm] = useState({ title: '', content: '' });
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    Promise.all([
      campaignAPI.getOne(id),
      campaignAPI.getUpdates(id),
      campaignAPI.getContributors(id),
    ]).then(([c, u, cont]) => {
      setCampaign(c.data.data.campaign);
      setUpdates(u.data.data.updates);
      setContributors(cont.data.data.contributors);
    }).catch(() => toast.error('Failed to load campaign')).finally(() => setLoading(false));
  }, [id]);

  const handleSubmit = async () => {
    try {
      await campaignAPI.submit(id);
      toast.success('Campaign submitted for approval!');
      setCampaign(p => ({ ...p, status: 'pending_approval' }));
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleWithdraw = async () => {
    try {
      await campaignAPI.requestWithdrawal(id);
      toast.success('Withdrawal requested!');
      setCampaign(p => ({ ...p, withdrawalStatus: 'pending' }));
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const postUpdate = async (e) => {
    e.preventDefault();
    setPosting(true);
    try {
      const { data } = await campaignAPI.postUpdate(id, updateForm);
      setUpdates(p => [data.data.update, ...p]);
      setUpdateForm({ title: '', content: '' });
      toast.success('Update posted!');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setPosting(false); }
  };

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;
  if (!campaign) return <div className="empty-state"><p>Campaign not found.</p></div>;

  const pct = Math.min(Math.round((campaign.amountRaised / campaign.fundingGoal) * 100), 100);
  const days = Math.max(Math.ceil((new Date(campaign.deadline) - new Date()) / 86400000), 0);
  const isOwner = campaign.creator?._id === user?._id || campaign.creator === user?._id;

  const tabs = ['overview', 'updates', 'contributors'];

  return (
    <div className="fade-in">
      <button className="btn btn-secondary btn-sm mb-4" onClick={() => navigate('/student/campaigns')}>← Back</button>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 24, alignItems: 'start' }}>
        {/* Main */}
        <div>
          <div className="glass-card" style={{ padding: 28, marginBottom: 20 }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 }}>
              <div>
                <span className={`badge badge-${campaign.status === 'pending_approval' ? 'pending' : campaign.status}`} style={{ marginBottom: 8 }}>
                  {campaign.status === 'pending_approval' ? 'Pending Approval' : campaign.status}
                </span>
                <h1 style={{ fontFamily: 'Outfit', fontWeight: 800, fontSize: '1.6rem', lineHeight: 1.3 }}>{campaign.title}</h1>
              </div>
            </div>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: 4, marginBottom: 24, borderBottom: '1px solid var(--border)', paddingBottom: 0 }}>
              {tabs.map(t => (
                <button key={t} onClick={() => setTab(t)} style={{ padding: '8px 16px', borderRadius: '8px 8px 0 0', border: 'none', background: tab === t ? 'rgba(108,99,255,0.15)' : 'transparent', color: tab === t ? 'var(--accent)' : 'var(--text-secondary)', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', borderBottom: tab === t ? '2px solid var(--accent)' : '2px solid transparent' }}>
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </button>
              ))}
            </div>

            {tab === 'overview' && (
              <div>
                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>{campaign.description}</p>
                {campaign.tags?.length > 0 && (
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 16 }}>
                    {campaign.tags.map(tag => <span key={tag} style={{ background: 'rgba(108,99,255,0.1)', color: 'var(--accent)', padding: '3px 10px', borderRadius: 50, fontSize: '0.78rem' }}>#{tag}</span>)}
                  </div>
                )}
                {campaign.rejectionReason && (
                  <div style={{ marginTop: 16, padding: 16, background: 'rgba(255,107,107,0.08)', border: '1px solid rgba(255,107,107,0.2)', borderRadius: 10 }}>
                    <p style={{ fontSize: '0.85rem', color: 'var(--danger)', fontWeight: 600 }}>❌ Rejection Reason</p>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: 4 }}>{campaign.rejectionReason}</p>
                  </div>
                )}
              </div>
            )}

            {tab === 'updates' && (
              <div>
                {isOwner && (
                  <form onSubmit={postUpdate} style={{ marginBottom: 24, padding: 20, background: 'rgba(108,99,255,0.05)', borderRadius: 12, border: '1px solid rgba(108,99,255,0.15)' }}>
                    <h4 style={{ fontWeight: 600, marginBottom: 12 }}>Post an Update</h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                      <input type="text" className="form-input" placeholder="Update title" value={updateForm.title} onChange={e => setUpdateForm(p => ({ ...p, title: e.target.value }))} required />
                      <textarea className="form-textarea" placeholder="Share progress, milestones, or news..." value={updateForm.content} onChange={e => setUpdateForm(p => ({ ...p, content: e.target.value }))} required rows={3} />
                      <button type="submit" className="btn btn-primary btn-sm" disabled={posting}>{posting ? 'Posting...' : '📢 Post Update'}</button>
                    </div>
                  </form>
                )}
                {updates.length === 0 ? <p className="text-muted">No updates yet.</p> : updates.map(u => (
                  <div key={u._id} className="glass-card" style={{ padding: 20, marginBottom: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <h4 style={{ fontWeight: 600 }}>{u.title}</h4>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{format(new Date(u.createdAt), 'MMM d, yyyy')}</span>
                    </div>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.7 }}>{u.content}</p>
                  </div>
                ))}
              </div>
            )}

            {tab === 'contributors' && (
              <div>
                {contributors.length === 0 ? <p className="text-muted">No contributors yet.</p> : contributors.map(d => (
                  <div key={d._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'rgba(108,99,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: 'var(--accent)' }}>
                        {d.isAnonymous ? '?' : d.donor?.name?.[0]?.toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{d.isAnonymous ? 'Anonymous' : d.donor?.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{format(new Date(d.createdAt), 'MMM d, yyyy')}</div>
                      </div>
                    </div>
                    <span style={{ fontWeight: 700, color: 'var(--success)' }}>₹{d.amount?.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar stats */}
        <div>
          <div className="glass-card" style={{ padding: 24 }}>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--success)', fontFamily: 'Outfit', marginBottom: 4 }}>₹{campaign.amountRaised?.toLocaleString()}</div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: 16 }}>raised of ₹{campaign.fundingGoal?.toLocaleString()} goal</div>
            <div className="progress-bar" style={{ marginBottom: 16 }}>
              <div className="progress-fill" style={{ width: `${pct}%` }} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 20 }}>
              {[{ v: `${pct}%`, l: 'Funded' }, { v: campaign.contributorsCount || 0, l: 'Donors' }, { v: days, l: 'Days Left' }].map(s => (
                <div key={s.l} style={{ textAlign: 'center' }}>
                  <div style={{ fontWeight: 800, fontSize: '1.2rem', fontFamily: 'Outfit', color: 'var(--accent)' }}>{s.v}</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>{s.l}</div>
                </div>
              ))}
            </div>
            <div className="divider" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {campaign.status === 'draft' && (
                <button className="btn btn-primary btn-full" onClick={handleSubmit}>🚀 Submit for Approval</button>
              )}
              {['active', 'completed'].includes(campaign.status) && campaign.withdrawalStatus === 'not_requested' && (
                <button className="btn btn-success btn-full" onClick={handleWithdraw}>💳 Request Withdrawal</button>
              )}
              {campaign.withdrawalStatus === 'pending' && (
                <div style={{ textAlign: 'center', padding: 12, background: 'rgba(255,217,61,0.1)', borderRadius: 8, fontSize: '0.85rem', color: 'var(--warning)' }}>⏳ Withdrawal Pending</div>
              )}
              {campaign.withdrawalStatus === 'disbursed' && (
                <div style={{ textAlign: 'center', padding: 12, background: 'rgba(0,212,170,0.1)', borderRadius: 8, fontSize: '0.85rem', color: 'var(--success)' }}>✅ Funds Disbursed</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
