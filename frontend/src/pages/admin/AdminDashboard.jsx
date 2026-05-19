import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminAPI } from '../../api';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Title, Tooltip, Legend, Filler } from 'chart.js';
import toast from 'react-hot-toast';

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Title, Tooltip, Legend, Filler);

const chartOpts = { responsive: true, plugins: { legend: { labels: { color: '#8892b0', font: { size: 11 } } } }, scales: { x: { ticks: { color: '#8892b0' }, grid: { color: 'rgba(255,255,255,0.04)' } }, y: { ticks: { color: '#8892b0' }, grid: { color: 'rgba(255,255,255,0.04)' } } } };

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getAnalytics().then(r => setAnalytics(r.data.data)).catch(() => toast.error('Failed to load analytics')).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;
  if (!analytics) return null;

  const { summary, categoryStats, monthlyDonations, topCampaigns } = analytics;

  const statCards = [
    { label: 'Total Users', value: summary.totalUsers, icon: '👥', color: '#6c63ff', path: '/admin/users' },
    { label: 'Total Campaigns', value: summary.totalCampaigns, icon: '🚀', color: '#00d4aa', path: '/admin/campaigns' },
    { label: 'Active Campaigns', value: summary.activeCampaigns, icon: '✅', color: '#ffd93d', path: '/admin/campaigns' },
    { label: 'Total Raised', value: `₹${(summary.totalAmountRaised || 0).toLocaleString()}`, icon: '💰', color: '#ff6b6b', path: '/admin/transactions' },
    { label: 'Total Donations', value: summary.totalDonations, icon: '📊', color: '#63b3ed', path: '/admin/transactions' },
  ];

  const catNames = { social_cause: 'Social', startup: 'Startup', event: 'Event', medical_support: 'Medical', academic_project: 'Academic', cultural: 'Cultural', sports: 'Sports', other: 'Other' };
  const catColors = ['#6c63ff', '#00d4aa', '#ffd93d', '#ff6b6b', '#63b3ed', '#f687b3', '#fc8181', '#a0aec0'];

  const doughnutData = {
    labels: categoryStats.map(c => catNames[c._id] || c._id),
    datasets: [{ data: categoryStats.map(c => c.count), backgroundColor: catColors.slice(0, categoryStats.length), borderWidth: 0, hoverOffset: 6 }],
  };

  const lineData = {
    labels: monthlyDonations.map(m => `${m._id.year}-${String(m._id.month).padStart(2, '0')}`),
    datasets: [{
      label: 'Monthly Donations (₹)',
      data: monthlyDonations.map(m => m.total),
      borderColor: '#6c63ff', backgroundColor: 'rgba(108,99,255,0.1)',
      fill: true, tension: 0.4, pointBackgroundColor: '#6c63ff',
    }],
  };

  return (
    <div className="fade-in">
      <div className="page-header flex-between">
        <div>
          <h1 className="page-title">📈 Admin Dashboard</h1>
          <p className="page-subtitle">Platform overview and insights</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/admin/approvals')}>
          ✅ Review Approvals
        </button>
      </div>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 16, marginBottom: 24 }}>
        {statCards.map(s => (
          <div key={s.label} className="glass-card stat-card" style={{ cursor: 'pointer' }} onClick={() => navigate(s.path)}>
            <div className="stat-icon" style={{ background: `${s.color}18` }}>{s.icon}</div>
            <div className="stat-value" style={{ color: s.color, fontSize: '1.6rem' }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid-2" style={{ marginBottom: 24 }}>
        {/* Line chart */}
        <div className="glass-card" style={{ padding: 24 }}>
          <h3 style={{ fontWeight: 700, marginBottom: 20, fontSize: '1rem' }}>📈 Monthly Donations Trend</h3>
          {monthlyDonations.length > 0 ? <Line data={lineData} options={{ ...chartOpts, plugins: { ...chartOpts.plugins, legend: { display: false } } }} /> : <p className="text-muted text-center">No data yet</p>}
        </div>
        {/* Doughnut */}
        <div className="glass-card" style={{ padding: 24 }}>
          <h3 style={{ fontWeight: 700, marginBottom: 20, fontSize: '1rem' }}>🗂️ Campaigns by Category</h3>
          {categoryStats.length > 0 ? (
            <div style={{ maxWidth: 260, margin: '0 auto' }}>
              <Doughnut data={doughnutData} options={{ ...chartOpts, scales: undefined }} />
            </div>
          ) : <p className="text-muted text-center">No data yet</p>}
        </div>
      </div>

      {/* Top campaigns */}
      <div className="glass-card" style={{ padding: 24 }}>
        <h3 style={{ fontWeight: 700, marginBottom: 16, fontSize: '1rem' }}>🏆 Top Funded Campaigns</h3>
        {topCampaigns.length === 0 ? <p className="text-muted">No campaigns yet.</p> : (
          <div>
            {topCampaigns.map((c, i) => {
              const pct = Math.min(Math.round((c.amountRaised / c.fundingGoal) * 100), 100);
              return (
                <div key={c._id} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '12px 0', borderBottom: i < topCampaigns.length - 1 ? '1px solid var(--border)' : 'none' }}>
                  <span style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(108,99,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, color: 'var(--accent)', fontSize: '0.85rem', flexShrink: 0 }}>{i + 1}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.title}</div>
                    <div className="progress-bar" style={{ height: 5, marginTop: 6 }}><div className="progress-fill" style={{ width: `${pct}%` }} /></div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <div style={{ fontWeight: 700, color: 'var(--success)', fontSize: '0.9rem' }}>₹{c.amountRaised?.toLocaleString()}</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>{pct}%</div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
