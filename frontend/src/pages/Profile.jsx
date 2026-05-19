import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../api';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '', college: user?.college || '', bio: user?.bio || '' });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [saving, setSaving] = useState(false);
  const [changingPw, setChangingPw] = useState(false);

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await authAPI.updateProfile(form);
      updateUser(data.data.user);
      toast.success('Profile updated!');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSaving(false); }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirm) { toast.error('Passwords do not match'); return; }
    setChangingPw(true);
    try {
      await authAPI.changePassword({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      toast.success('Password changed!');
      setPwForm({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setChangingPw(false); }
  };

  const roleColors = { student: '#6c63ff', contributor: '#00d4aa', admin: '#ff6b6b' };
  const color = roleColors[user?.role] || '#6c63ff';

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1 className="page-title">👤 My Profile</h1>
        <p className="page-subtitle">Manage your account details</p>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Profile form */}
        <div className="glass-card" style={{ padding: 28 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
            <div style={{ width: 64, height: 64, borderRadius: '50%', background: `${color}22`, border: `3px solid ${color}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.6rem', fontWeight: 800, color }}>
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>{user?.name}</div>
              <div style={{ fontSize: '0.8rem', color, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{user?.role}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{user?.email}</div>
            </div>
          </div>

          <form onSubmit={saveProfile} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input className="form-input" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input className="form-input" value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} placeholder="+91 XXXXX XXXXX" />
            </div>
            <div className="form-group">
              <label className="form-label">College / University</label>
              <input className="form-input" value={form.college} onChange={e => setForm(p => ({ ...p, college: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Bio</label>
              <textarea className="form-textarea" rows={3} value={form.bio} onChange={e => setForm(p => ({ ...p, bio: e.target.value }))} placeholder="Tell us about yourself..." />
            </div>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : '💾 Save Changes'}</button>
          </form>
        </div>

        {/* Change password */}
        <div className="glass-card" style={{ padding: 28 }}>
          <h3 style={{ fontWeight: 700, marginBottom: 20, fontSize: '1rem' }}>🔒 Change Password</h3>
          <form onSubmit={changePassword} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="form-group">
              <label className="form-label">Current Password</label>
              <input type="password" className="form-input" value={pwForm.currentPassword} onChange={e => setPwForm(p => ({ ...p, currentPassword: e.target.value }))} required />
            </div>
            <div className="form-group">
              <label className="form-label">New Password</label>
              <input type="password" className="form-input" value={pwForm.newPassword} onChange={e => setPwForm(p => ({ ...p, newPassword: e.target.value }))} required />
            </div>
            <div className="form-group">
              <label className="form-label">Confirm New Password</label>
              <input type="password" className="form-input" value={pwForm.confirm} onChange={e => setPwForm(p => ({ ...p, confirm: e.target.value }))} required />
            </div>
            <button type="submit" className="btn btn-secondary" disabled={changingPw}>{changingPw ? 'Updating...' : '🔑 Update Password'}</button>
          </form>

          {/* Stats */}
          <div className="divider" />
          <h3 style={{ fontWeight: 700, marginBottom: 16, fontSize: '1rem' }}>📊 Your Stats</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {user?.role === 'student' ? (
              <>
                <div style={{ padding: 16, background: 'rgba(108,99,255,0.08)', borderRadius: 10, textAlign: 'center' }}>
                  <div style={{ fontWeight: 800, fontSize: '1.4rem', color: 'var(--accent)', fontFamily: 'Outfit' }}>₹{(user?.totalRaised || 0).toLocaleString()}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Total Raised</div>
                </div>
              </>
            ) : (
              <div style={{ padding: 16, background: 'rgba(0,212,170,0.08)', borderRadius: 10, textAlign: 'center' }}>
                <div style={{ fontWeight: 800, fontSize: '1.4rem', color: 'var(--success)', fontFamily: 'Outfit' }}>₹{(user?.totalDonated || 0).toLocaleString()}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Total Donated</div>
              </div>
            )}
            <div style={{ padding: 16, background: 'rgba(255,217,61,0.08)', borderRadius: 10, textAlign: 'center' }}>
              <div style={{ fontWeight: 800, fontSize: '1.4rem', color: 'var(--warning)', fontFamily: 'Outfit' }}>{user?.role}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Account Role</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
