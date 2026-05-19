import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { donationAPI } from '../../api';
import CampaignCard from '../../components/CampaignCard';
import toast from 'react-hot-toast';

export default function SupportedCampaigns() {
  const navigate = useNavigate();
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    donationAPI.getSupportedCampaigns().then(r => setCampaigns(r.data.data.campaigns)).catch(() => toast.error('Failed to load')).finally(() => setLoading(false));
  }, []);

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1 className="page-title">❤️ Supported Campaigns</h1>
        <p className="page-subtitle">Campaigns you've contributed to</p>
      </div>
      {loading ? <div className="loading-center"><div className="spinner" /></div> : campaigns.length === 0 ? (
        <div className="glass-card empty-state"><p style={{ fontSize: '2rem', marginBottom: 12 }}>💝</p><p>You haven't supported any campaigns yet.</p><button className="btn btn-primary mt-4" onClick={() => navigate('/contributor/dashboard')}>Discover Campaigns</button></div>
      ) : (
        <div className="grid-3">
          {campaigns.map(c => <CampaignCard key={c._id} campaign={c} onClick={() => navigate(`/contributor/campaign/${c._id}`)} />)}
        </div>
      )}
    </div>
  );
}
