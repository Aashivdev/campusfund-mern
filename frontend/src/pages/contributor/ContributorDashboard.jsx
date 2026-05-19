import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { campaignAPI } from '../../api';
import CampaignCard from '../../components/CampaignCard';
import toast from 'react-hot-toast';

const CATEGORIES = [
  { value: '', label: 'All Categories' },
  { value: 'social_cause', label: '🌱 Social Cause' },
  { value: 'startup', label: '🚀 Startup' },
  { value: 'event', label: '🎉 Event' },
  { value: 'medical_support', label: '❤️ Medical' },
  { value: 'academic_project', label: '🔬 Academic' },
  { value: 'cultural', label: '🎭 Cultural' },
  { value: 'sports', label: '⚽ Sports' },
  { value: 'other', label: '💡 Other' },
];

export default function ContributorDashboard() {
  const navigate = useNavigate();
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ category: '', search: '', sortBy: 'createdAt', order: 'desc' });
  const [pagination, setPagination] = useState({ pages: 1, page: 1 });

  const fetchCampaigns = async (f = filters, p = 1) => {
    setLoading(true);
    try {
      const params = { status: 'active', page: p, limit: 12, ...f };
      Object.keys(params).forEach(k => !params[k] && delete params[k]);
      const { data } = await campaignAPI.getAll(params);
      setCampaigns(data.data.campaigns);
      setPagination(data.data.pagination);
    } catch { toast.error('Failed to load campaigns'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchCampaigns(); }, []);

  const handleFilter = (k, v) => {
    const f = { ...filters, [k]: v };
    setFilters(f);
    fetchCampaigns(f, 1);
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1 className="page-title">🌟 Discover Campaigns</h1>
        <p className="page-subtitle">Find causes worth supporting</p>
      </div>

      {/* Filters */}
      <div className="glass-card" style={{ padding: '16px 20px', marginBottom: 24, display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <input className="form-input" style={{ flex: 2, minWidth: 180 }} placeholder="🔍 Search campaigns..." value={filters.search} onChange={e => handleFilter('search', e.target.value)} />
        <select className="form-select" style={{ flex: 1, minWidth: 150 }} value={filters.category} onChange={e => handleFilter('category', e.target.value)}>
          {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
        </select>
        <select className="form-select" style={{ flex: 1, minWidth: 150 }} value={`${filters.sortBy}_${filters.order}`} onChange={e => { const [sortBy, order] = e.target.value.split('_'); handleFilter('sortBy', sortBy); setFilters(p => ({ ...p, order })); }}>
          <option value="createdAt_desc">Newest First</option>
          <option value="amountRaised_desc">Most Funded</option>
          <option value="fundingGoal_asc">Lowest Goal</option>
          <option value="deadline_asc">Ending Soon</option>
        </select>
      </div>

      {loading ? <div className="loading-center"><div className="spinner" /></div>
        : campaigns.length === 0 ? (
          <div className="glass-card empty-state"><p style={{ fontSize: '2rem', marginBottom: 12 }}>🔍</p><p>No campaigns found matching your filters.</p></div>
        ) : (
          <>
            <div className="grid-3">
              {campaigns.map(c => <CampaignCard key={c._id} campaign={c} onClick={() => navigate(`/contributor/campaign/${c._id}`)} />)}
            </div>
            {pagination.pages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 24 }}>
                {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(p => (
                  <button key={p} onClick={() => fetchCampaigns(filters, p)} className="btn btn-sm"
                    style={{ background: pagination.page === p ? 'var(--gradient-main)' : 'var(--glass)', color: pagination.page === p ? '#fff' : 'var(--text-secondary)', border: '1px solid var(--glass-border)' }}>
                    {p}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
    </div>
  );
}
