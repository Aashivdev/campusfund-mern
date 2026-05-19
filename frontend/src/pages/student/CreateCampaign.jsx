import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { campaignAPI } from '../../api';
import toast from 'react-hot-toast';

const CATEGORIES = [
  { value: 'social_cause', label: '🌱 Social Cause' },
  { value: 'startup', label: '🚀 Startup' },
  { value: 'event', label: '🎉 Event' },
  { value: 'medical_support', label: '❤️ Medical Support' },
  { value: 'academic_project', label: '🔬 Academic Project' },
  { value: 'cultural', label: '🎭 Cultural' },
  { value: 'sports', label: '⚽ Sports' },
  { value: 'other', label: '💡 Other' },
];

export default function CreateCampaign() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', shortDescription: '', category: '', fundingGoal: '', deadline: '', tags: '' });

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = async (e, submitForApproval = false) => {
    e.preventDefault();
    if (!form.category) { toast.error('Please select a category'); return; }
    setLoading(true);
    try {
      const { data } = await campaignAPI.create({ ...form, fundingGoal: Number(form.fundingGoal) });
      const camp = data.data.campaign;
      if (submitForApproval) {
        await campaignAPI.submit(camp._id);
        toast.success('Campaign submitted for approval!');
      } else {
        toast.success('Campaign saved as draft!');
      }
      navigate(`/student/campaigns/${camp._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create campaign');
    } finally {
      setLoading(false);
    }
  };

  const minDate = new Date();
  minDate.setDate(minDate.getDate() + 1);
  const minDateStr = minDate.toISOString().split('T')[0];

  return (
    <div className="fade-in">
      <div className="page-header">
        <button className="btn btn-secondary btn-sm mb-4" onClick={() => navigate('/student/campaigns')}>← Back</button>
        <h1 className="page-title">✨ Create Campaign</h1>
        <p className="page-subtitle">Tell your story and start raising funds</p>
      </div>

      <form style={{ maxWidth: 780 }}>
        <div className="glass-card" style={{ padding: 32, marginBottom: 20 }}>
          <h3 style={{ fontWeight: 700, marginBottom: 20, fontSize: '1.05rem' }}>📝 Basic Information</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div className="form-group">
              <label className="form-label">Campaign Title *</label>
              <input type="text" className="form-input" placeholder="A compelling title for your campaign" value={form.title} onChange={e => set('title', e.target.value)} required maxLength={200} />
            </div>
            <div className="form-group">
              <label className="form-label">Short Description (shown on cards)</label>
              <input type="text" className="form-input" placeholder="One-line summary (max 300 chars)" value={form.shortDescription} onChange={e => set('shortDescription', e.target.value)} maxLength={300} />
            </div>
            <div className="form-group">
              <label className="form-label">Full Description *</label>
              <textarea className="form-textarea" placeholder="Tell your story — why this campaign matters, how funds will be used..." value={form.description} onChange={e => set('description', e.target.value)} required rows={6} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div className="form-group">
                <label className="form-label">Category *</label>
                <select className="form-select" value={form.category} onChange={e => set('category', e.target.value)} required>
                  <option value="">Select category...</option>
                  {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Funding Goal (₹) *</label>
                <input type="number" className="form-input" placeholder="e.g. 50000" value={form.fundingGoal} onChange={e => set('fundingGoal', e.target.value)} required min={100} />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div className="form-group">
                <label className="form-label">Deadline *</label>
                <input type="date" className="form-input" value={form.deadline} onChange={e => set('deadline', e.target.value)} required min={minDateStr} />
              </div>
              <div className="form-group">
                <label className="form-label">Tags (comma-separated)</label>
                <input type="text" className="form-input" placeholder="e.g. education, tech, health" value={form.tags} onChange={e => set('tags', e.target.value)} />
              </div>
            </div>
          </div>
        </div>

        <div className="glass-card" style={{ padding: 24, marginBottom: 20, background: 'rgba(108,99,255,0.05)', border: '1px solid rgba(108,99,255,0.2)' }}>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', gap: 8, alignItems: 'flex-start' }}>
            <span>ℹ️</span>
            <span>After saving, submit your campaign for admin review. Once approved it goes live. You can save as draft first and submit later.</span>
          </p>
        </div>

        <div style={{ display: 'flex', gap: 12 }}>
          <button type="button" className="btn btn-secondary btn-lg" disabled={loading} onClick={handleSubmit}>
            💾 Save as Draft
          </button>
          <button type="button" className="btn btn-primary btn-lg" disabled={loading} onClick={(e) => handleSubmit(e, true)}>
            {loading ? '⏳ Submitting...' : '🚀 Submit for Approval'}
          </button>
        </div>
      </form>
    </div>
  );
}
