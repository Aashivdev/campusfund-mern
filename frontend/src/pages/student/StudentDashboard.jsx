import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { campaignAPI } from '../../api';
import { useAuth } from '../../context/AuthContext';
import CampaignCard from '../../components/CampaignCard';
import toast from 'react-hot-toast';

export default function StudentDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    campaignAPI.getMy().then(r => setCampaigns(r.data.data.campaigns)).catch(() => toast.error('Failed to load campaigns')).finally(() => setLoading(false));
  }, []);

  const stats = {
    total: campaigns.length,
    active: campaigns.filter(c => c.status === 'active').length,
    totalRaised: campaigns.reduce((a, c) => a + (c.amountRaised || 0), 0),
    pending: campaigns.filter(c => c.status === 'pending_approval').length,
  };

  const statCards = [
    { label: 'Total Campaigns', value: stats.total, icon: '🚀', color: '#6c63ff' },
    { label: 'Active Campaigns', value: stats.active, icon: '✅', color: '#00d4aa' },
    { label: 'Total Raised', value: `₹${stats.totalRaised.toLocaleString()}`, icon: '💰', color: '#ffd93d' },
    { label: 'Pending Approval', value: stats.pending, icon: '⏳', color: '#ff6b6b' },
  ];

  return (
    <div className="fade-in">
      <div className="page-header flex-between">
        <div>
          <h1 className="page-title">👋 Welcome, {user?.name?.split(' ')[0]}!</h1>
          <p className="page-subtitle">Manage your campaigns and track your impact</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/student/campaigns/new')}>➕ New Campaign</button>
      </div>

      <div className="grid-4 mb-6">
        {statCards.map(s => (
          <div key={s.label} className="glass-card stat-card" style={{ '--card-color': s.color }}>
            <div className="stat-icon" style={{ background: `${s.color}18` }}>{s.icon}</div>
            <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="flex-between mb-4">
        <h2 style={{ fontFamily: 'Outfit', fontWeight: 700, fontSize: '1.2rem' }}>My Campaigns</h2>
        <button className="btn btn-secondary btn-sm" onClick={() => navigate('/student/campaigns')}>View All</button>
      </div>

      {loading ? (
        <div className="loading-center"><div className="spinner" /></div>
      ) : campaigns.length === 0 ? (
        <div className="glass-card empty-state">
          <p style={{ fontSize: '3rem', marginBottom: 12 }}>🚀</p>
          <p style={{ fontWeight: 600, marginBottom: 6 }}>No campaigns yet</p>
          <p>Start your first fundraising campaign today!</p>
          <button className="btn btn-primary mt-4" onClick={() => navigate('/student/campaigns/new')}>Create Campaign</button>
        </div>
      ) : (
        <div className="grid-3">
          {campaigns.slice(0, 6).map(c => (
            <CampaignCard key={c._id} campaign={c} onClick={() => navigate(`/student/campaigns/${c._id}`)} />
          ))}
        </div>
      )}
    </div>
  );
}
