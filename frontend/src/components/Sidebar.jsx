import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const navItems = {
  student: [
    { to: '/student/dashboard', icon: '📊', label: 'Dashboard' },
    { to: '/student/campaigns', icon: '🚀', label: 'My Campaigns' },
    { to: '/student/campaigns/new', icon: '➕', label: 'New Campaign' },
    { to: '/student/withdrawals', icon: '💳', label: 'Withdrawals' },
    { to: '/student/notifications', icon: '🔔', label: 'Notifications' },
    { to: '/student/profile', icon: '👤', label: 'Profile' },
  ],
  contributor: [
    { to: '/contributor/dashboard', icon: '🏠', label: 'Discover' },
    { to: '/contributor/history', icon: '📋', label: 'My Donations' },
    { to: '/contributor/campaigns', icon: '❤️', label: 'Supported' },
    { to: '/contributor/notifications', icon: '🔔', label: 'Notifications' },
    { to: '/contributor/profile', icon: '👤', label: 'Profile' },
  ],
  admin: [
    { to: '/admin/dashboard', icon: '📈', label: 'Dashboard' },
    { to: '/admin/approvals', icon: '✅', label: 'Approvals' },
    { to: '/admin/campaigns', icon: '🗂️', label: 'Campaigns' },
    { to: '/admin/users', icon: '👥', label: 'Users' },
    { to: '/admin/transactions', icon: '💰', label: 'Transactions' },
    { to: '/admin/analytics', icon: '📊', label: 'Analytics' },
    { to: '/admin/audit-logs', icon: '🔍', label: 'Audit Logs' },
  ],
};

const roleColors = { student: '#6c63ff', contributor: '#00d4aa', admin: '#ff6b6b' };
const roleLabels = { student: 'Campaign Creator', contributor: 'Donor', admin: 'Administrator' };

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const items = navItems[user?.role] || [];
  const color = roleColors[user?.role] || '#6c63ff';

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div style={{ padding: '24px 20px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--gradient-main)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem' }}>🎓</div>
          <div>
            <div style={{ fontFamily: 'Outfit', fontWeight: 800, fontSize: '1.1rem', color: 'var(--text-primary)' }}>CampusFund</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Crowdfunding Platform</div>
          </div>
        </div>
      </div>

      {/* User info */}
      <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ width: 40, height: 40, borderRadius: '50%', background: `${color}22`, border: `2px solid ${color}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', fontWeight: 700, color }}>
          {user?.name?.[0]?.toUpperCase()}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 600, fontSize: '0.9rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</div>
          <div style={{ fontSize: '0.72rem', color, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{roleLabels[user?.role]}</div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '12px 12px', overflowY: 'auto' }}>
        {items.map((item) => (
          <NavLink key={item.to} to={item.to} style={({ isActive }) => ({
            display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 10,
            marginBottom: 4, textDecoration: 'none', fontSize: '0.9rem', fontWeight: 500,
            transition: 'all 0.2s',
            background: isActive ? `${color}18` : 'transparent',
            color: isActive ? color : 'var(--text-secondary)',
            borderLeft: isActive ? `3px solid ${color}` : '3px solid transparent',
          })}>
            <span>{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div style={{ padding: '12px 12px', borderTop: '1px solid var(--border)' }}>
        <button onClick={handleLogout} className="btn btn-secondary" style={{ width: '100%', justifyContent: 'flex-start', gap: 10, padding: '10px 12px' }}>
          <span>🚪</span> Sign Out
        </button>
      </div>
    </aside>
  );
}
