import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { campaignAPI } from '../../api';
import CampaignCard from '../../components/CampaignCard';
import toast from 'react-hot-toast';

const STATUS_FILTERS = ['all', 'draft', 'pending_approval', 'active', 'completed', 'closed', 'rejected'];

export default function MyCampaigns() {
  const navigate = useNavigate();
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    campaignAPI.getMy().then(r => setCampaigns(r.data.data.campaigns)).catch(() => toast.error('Failed to load')).finally(() => setLoading(false));
  }, []);

  const filtered = filter === 'all' ? campaigns : campaigns.filter(c => c.status === filter);

  return (
    <div className="fade-in">
      <div className="page-header flex-between">
        <div>
          <h1 className="page-title">🚀 My Campaigns</h1>
          <p className="page-subtitle">{campaigns.length} campaign{campaigns.length !== 1 ? 's' : ''} total</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/student/campaigns/new')}>➕ New Campaign</button>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 24 }}>
        {STATUS_FILTERS.map(s => (
          <button key={s} onClick={() => setFilter(s)} className="btn btn-sm"
            style={{ background: filter === s ? 'var(--gradient-main)' : 'var(--glass)', color: filter === s ? '#fff' : 'var(--text-secondary)', border: '1px solid var(--glass-border)' }}>
            {s === 'all' ? 'All' : s === 'pending_approval' ? 'Pending' : s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>

      {loading ? <div className="loading-center"><div className="spinner" /></div>
        : filtered.length === 0 ? (
          <div className="glass-card empty-state">
            <p style={{ fontSize: '2.5rem', marginBottom: 12 }}>📭</p>
            <p style={{ fontWeight: 600 }}>No campaigns in this filter</p>
            <button className="btn btn-primary mt-4" onClick={() => navigate('/student/campaigns/new')}>Create Your First Campaign</button>
          </div>
        ) : (
          <div className="grid-3">
            {filtered.map(c => <CampaignCard key={c._id} campaign={c} onClick={() => navigate(`/student/campaigns/${c._id}`)} />)}
          </div>
        )}
    </div>
  );
}
