import { useState, useEffect } from 'react';
import { adminAPI } from '../../api';
import CampaignCard from '../../components/CampaignCard';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const STATUSES = ['', 'active', 'pending_approval', 'draft', 'completed', 'closed', 'rejected'];
const CATEGORIES = ['', 'social_cause', 'startup', 'event', 'medical_support', 'academic_project', 'cultural', 'sports', 'other'];

export default function AdminCampaigns() {
  const navigate = useNavigate();
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');

  useEffect(() => { load(); }, [status, category]);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await adminAPI.getAllCampaigns({ status, category, limit: 50 });
      setCampaigns(data.data.campaigns);
    } catch { toast.error('Failed to load'); }
    finally { setLoading(false); }
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1 className="page-title">🗂️ All Campaigns</h1>
        <p className="page-subtitle">{campaigns.length} campaigns</p>
      </div>
      <div className="glass-card" style={{ padding: '14px 20px', marginBottom: 20, display: 'flex', gap: 12 }}>
        <select className="form-select" value={status} onChange={e => setStatus(e.target.value)}>
          {STATUSES.map(s => <option key={s} value={s}>{s ? s.replace('_', ' ') : 'All Status'}</option>)}
        </select>
        <select className="form-select" value={category} onChange={e => setCategory(e.target.value)}>
          {CATEGORIES.map(c => <option key={c} value={c}>{c ? c.replace('_', ' ') : 'All Categories'}</option>)}
        </select>
      </div>
      {loading ? <div className="loading-center"><div className="spinner" /></div> : campaigns.length === 0 ? (
        <div className="glass-card empty-state"><p>No campaigns found.</p></div>
      ) : (
        <div className="grid-3">
          {campaigns.map(c => <CampaignCard key={c._id} campaign={c} onClick={() => navigate(`/admin/campaign/${c._id}`)} />)}
        </div>
      )}
    </div>
  );
}
