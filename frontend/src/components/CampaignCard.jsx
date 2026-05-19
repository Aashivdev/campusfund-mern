export default function CampaignCard({ campaign, onClick }) {
  const categoryColors = {
    social_cause: '#00d4aa', startup: '#6c63ff', event: '#ffd93d',
    medical_support: '#ff6b6b', academic_project: '#63b3ed', cultural: '#f687b3',
    sports: '#fc8181', other: '#a0aec0',
  };
  const categoryLabels = {
    social_cause: 'Social Cause', startup: 'Startup', event: 'Event',
    medical_support: 'Medical', academic_project: 'Academic', cultural: 'Cultural',
    sports: 'Sports', other: 'Other',
  };

  const pct = Math.min(Math.round((campaign.amountRaised / campaign.fundingGoal) * 100), 100);
  const days = Math.max(Math.ceil((new Date(campaign.deadline) - new Date()) / 86400000), 0);
  const color = categoryColors[campaign.category] || '#6c63ff';

  return (
    <div className="glass-card" onClick={onClick} style={{ cursor: onClick ? 'pointer' : 'default', padding: 0, overflow: 'hidden' }}>
      {/* Image placeholder */}
      <div style={{ height: 160, background: `linear-gradient(135deg, ${color}22, ${color}08)`, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
        {campaign.images?.[0]?.url ? (
          <img src={campaign.images[0].url} alt={campaign.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          <span style={{ fontSize: '3rem', opacity: 0.5 }}>
            {{ social_cause: '🌱', startup: '🚀', event: '🎉', medical_support: '❤️', academic_project: '🔬', cultural: '🎭', sports: '⚽', other: '💡' }[campaign.category] || '💡'}
          </span>
        )}
        <div style={{ position: 'absolute', top: 12, left: 12 }}>
          <span className="badge" style={{ background: `${color}22`, color, border: `1px solid ${color}44`, fontSize: '0.7rem' }}>
            {categoryLabels[campaign.category]}
          </span>
        </div>
        <div style={{ position: 'absolute', top: 12, right: 12 }}>
          <span className={`badge badge-${campaign.status === 'pending_approval' ? 'pending' : campaign.status}`}>
            {campaign.status === 'pending_approval' ? 'Pending' : campaign.status}
          </span>
        </div>
      </div>

      <div style={{ padding: '18px' }}>
        <h3 style={{ fontWeight: 700, fontSize: '1rem', marginBottom: 6, lineHeight: 1.3, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {campaign.title}
        </h3>
        <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: 14, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', lineHeight: 1.5 }}>
          {campaign.shortDescription || campaign.description}
        </p>

        {/* Progress */}
        <div className="progress-bar" style={{ marginBottom: 8 }}>
          <div className="progress-fill" style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${color}, ${color}aa)` }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
          <span style={{ color, fontWeight: 700 }}>₹{campaign.amountRaised?.toLocaleString()}</span>
          <span style={{ color: 'var(--text-secondary)' }}>{pct}% of ₹{campaign.fundingGoal?.toLocaleString()}</span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--border)' }}>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>👥 {campaign.contributorsCount || 0} donors</span>
          <span style={{ fontSize: '0.78rem', color: days < 5 ? 'var(--danger)' : 'var(--text-secondary)' }}>
            ⏰ {days > 0 ? `${days} days left` : 'Ended'}
          </span>
        </div>
      </div>
    </div>
  );
}
