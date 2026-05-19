import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { campaignAPI, donationAPI } from '../../api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

export default function CampaignView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [campaign, setCampaign] = useState(null);
  const [updates, setUpdates] = useState([]);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [donateForm, setDonateForm] = useState({ amount: '', message: '', isAnonymous: false });
  const [donating, setDonating] = useState(false);
  const [showDonate, setShowDonate] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [tab, setTab] = useState('about');

  useEffect(() => {
    Promise.all([
      campaignAPI.getOne(id),
      campaignAPI.getUpdates(id),
      campaignAPI.getComments(id),
    ]).then(([c, u, cm]) => {
      setCampaign(c.data.data.campaign);
      setUpdates(u.data.data.updates);
      setComments(cm.data.data.comments);
    }).catch(() => toast.error('Campaign not found')).finally(() => setLoading(false));
  }, [id]);

  const handleDonate = async (e) => {
    e.preventDefault();
    if (!donateForm.amount || Number(donateForm.amount) < 1) { toast.error('Enter a valid amount'); return; }
    setDonating(true);
    try {
      await donationAPI.donate({ campaignId: id, amount: Number(donateForm.amount), message: donateForm.message, isAnonymous: donateForm.isAnonymous });
      toast.success(`🎉 Thank you! ₹${donateForm.amount} donated successfully!`);
      setShowDonate(false);
      setCampaign(p => ({ ...p, amountRaised: p.amountRaised + Number(donateForm.amount), contributorsCount: p.contributorsCount + 1 }));
    } catch (err) { toast.error(err.response?.data?.message || 'Donation failed'); }
    finally { setDonating(false); }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    try {
      const { data } = await campaignAPI.addComment(id, { content: newComment });
      setComments(p => [data.data.comment, ...p]);
      setNewComment('');
    } catch { toast.error('Failed to post comment'); }
  };

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;
  if (!campaign) return <div className="empty-state"><p>Campaign not found.</p></div>;

  const pct = Math.min(Math.round((campaign.amountRaised / campaign.fundingGoal) * 100), 100);
  const days = Math.max(Math.ceil((new Date(campaign.deadline) - new Date()) / 86400000), 0);

  return (
    <div className="fade-in">
      <button className="btn btn-secondary btn-sm mb-4" onClick={() => navigate('/contributor/dashboard')}>← Back</button>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 24, alignItems: 'start' }}>
        <div>
          <div className="glass-card" style={{ padding: 28, marginBottom: 20 }}>
            <span className="badge badge-active" style={{ marginBottom: 12 }}>{campaign.category?.replace('_', ' ')}</span>
            <h1 style={{ fontFamily: 'Outfit', fontWeight: 800, fontSize: '1.7rem', marginBottom: 8 }}>{campaign.title}</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: 20 }}>
              by <strong style={{ color: 'var(--text-primary)' }}>{campaign.creator?.name}</strong> · {campaign.creator?.college}
            </p>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: 4, borderBottom: '1px solid var(--border)', marginBottom: 20 }}>
              {['about', 'updates', 'comments'].map(t => (
                <button key={t} onClick={() => setTab(t)} style={{ padding: '8px 16px', border: 'none', background: tab === t ? 'rgba(108,99,255,0.15)' : 'transparent', color: tab === t ? 'var(--accent)' : 'var(--text-secondary)', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', borderBottom: tab === t ? '2px solid var(--accent)' : '2px solid transparent', borderRadius: '8px 8px 0 0' }}>
                  {t.charAt(0).toUpperCase() + t.slice(1)} {t === 'updates' ? `(${updates.length})` : t === 'comments' ? `(${comments.length})` : ''}
                </button>
              ))}
            </div>

            {tab === 'about' && <p style={{ lineHeight: 1.9, color: 'var(--text-secondary)', whiteSpace: 'pre-wrap' }}>{campaign.description}</p>}

            {tab === 'updates' && (
              updates.length === 0 ? <p className="text-muted">No updates yet.</p> :
                updates.map(u => (
                  <div key={u._id} className="glass-card" style={{ padding: 20, marginBottom: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                      <span style={{ fontWeight: 600 }}>{u.title}</span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{format(new Date(u.createdAt), 'MMM d, yyyy')}</span>
                    </div>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.7 }}>{u.content}</p>
                  </div>
                ))
            )}

            {tab === 'comments' && (
              <div>
                <form onSubmit={handleComment} style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
                  <input className="form-input" style={{ flex: 1 }} placeholder="Add a comment..." value={newComment} onChange={e => setNewComment(e.target.value)} />
                  <button type="submit" className="btn btn-primary btn-sm">Post</button>
                </form>
                {comments.length === 0 ? <p className="text-muted">Be the first to comment!</p> :
                  comments.map(c => (
                    <div key={c._id} style={{ padding: '12px 0', borderBottom: '1px solid var(--border)', display: 'flex', gap: 12 }}>
                      <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'rgba(108,99,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: 'var(--accent)', flexShrink: 0 }}>
                        {c.author?.name?.[0]?.toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{c.author?.name} <span style={{ color: 'var(--text-secondary)', fontWeight: 400, fontSize: '0.75rem' }}>{format(new Date(c.createdAt), 'MMM d')}</span></div>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 2 }}>{c.content}</p>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>

        {/* Donate panel */}
        <div>
          <div className="glass-card" style={{ padding: 24 }}>
            <div style={{ fontFamily: 'Outfit', fontWeight: 800, fontSize: '1.8rem', color: 'var(--success)', marginBottom: 4 }}>₹{campaign.amountRaised?.toLocaleString()}</div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: 16 }}>raised of ₹{campaign.fundingGoal?.toLocaleString()}</div>
            <div className="progress-bar" style={{ marginBottom: 16 }}>
              <div className="progress-fill" style={{ width: `${pct}%` }} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 20, textAlign: 'center' }}>
              {[{ v: `${pct}%`, l: 'Funded' }, { v: campaign.contributorsCount || 0, l: 'Donors' }, { v: days, l: 'Days Left' }].map(s => (
                <div key={s.l}><div style={{ fontWeight: 800, fontSize: '1.2rem', fontFamily: 'Outfit', color: 'var(--accent)' }}>{s.v}</div><div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>{s.l}</div></div>
              ))}
            </div>

            {!showDonate ? (
              <button className="btn btn-primary btn-full btn-lg" onClick={() => setShowDonate(true)} disabled={campaign.status !== 'active'}>
                {campaign.status === 'active' ? '💝 Donate Now' : 'Campaign Closed'}
              </button>
            ) : (
              <form onSubmit={handleDonate} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {[100, 500, 1000, 5000].map(a => (
                    <button key={a} type="button" className="btn btn-sm" onClick={() => setDonateForm(p => ({ ...p, amount: a }))}
                      style={{ flex: 1, background: donateForm.amount === a ? 'var(--gradient-main)' : 'var(--glass)', color: donateForm.amount === a ? '#fff' : 'var(--text-secondary)', border: '1px solid var(--glass-border)' }}>
                      ₹{a}
                    </button>
                  ))}
                </div>
                <input type="number" className="form-input" placeholder="Or enter amount (₹)" value={donateForm.amount} onChange={e => setDonateForm(p => ({ ...p, amount: e.target.value }))} min={1} required />
                <textarea className="form-textarea" rows={2} placeholder="Message (optional)" value={donateForm.message} onChange={e => setDonateForm(p => ({ ...p, message: e.target.value }))}>  </textarea>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.85rem', cursor: 'pointer' }}>
                  <input type="checkbox" checked={donateForm.isAnonymous} onChange={e => setDonateForm(p => ({ ...p, isAnonymous: e.target.checked }))} />
                  Donate anonymously
                </label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowDonate(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary" style={{ flex: 2 }} disabled={donating}>
                    {donating ? '⏳ Processing...' : '💝 Confirm Donation'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
