import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(form);
      toast.success(`Welcome back, ${user.name}!`);
      const redirect = user.role === 'admin' ? '/admin/dashboard' : user.role === 'student' ? '/student/dashboard' : '/contributor/dashboard';
      navigate(redirect);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20, background: 'var(--bg-primary)', position: 'relative', overflow: 'hidden' }}>
      {/* Background orbs */}
      <div style={{ position: 'absolute', top: '10%', left: '15%', width: 400, height: 400, borderRadius: '50%', background: 'rgba(108,99,255,0.08)', filter: 'blur(80px)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '10%', right: '15%', width: 350, height: 350, borderRadius: '50%', background: 'rgba(0,212,170,0.07)', filter: 'blur(80px)', pointerEvents: 'none' }} />

      <div className="fade-in" style={{ width: '100%', maxWidth: 440 }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ width: 60, height: 60, borderRadius: 18, background: 'var(--gradient-main)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem', margin: '0 auto 16px' }}>🎓</div>
          <h1 style={{ fontFamily: 'Outfit', fontWeight: 800, fontSize: '2rem' }}>Welcome Back</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: 6 }}>Sign in to your CampusFund account</p>
        </div>

        <div className="glass-card" style={{ padding: 32 }}>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input id="login-email" type="email" className="form-input" placeholder="you@university.edu" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} required />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input id="login-password" type="password" className="form-input" placeholder="••••••••" value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} required />
            </div>
            <button id="login-submit" type="submit" className="btn btn-primary btn-lg btn-full" disabled={loading}>
              {loading ? '⏳ Signing in...' : '🔑 Sign In'}
            </button>
          </form>

          <div className="divider" />
          <div style={{ textAlign: 'center' }}>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Don't have an account? </span>
            <Link to="/register" style={{ color: 'var(--accent)', fontWeight: 600, textDecoration: 'none' }}>Create one</Link>
          </div>

          {/* Demo credentials */}
          <div style={{ marginTop: 20, padding: 16, background: 'rgba(108,99,255,0.08)', borderRadius: 10, border: '1px solid rgba(108,99,255,0.2)' }}>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 600, marginBottom: 8 }}>🧪 DEMO CREDENTIALS</p>
            {[
              { role: 'Admin', email: 'admin@campusfund.edu', pass: 'Admin@123456' },
              { role: 'Student', email: 'student@campusfund.edu', pass: 'Student@123' },
              { role: 'Contributor', email: 'donor@campusfund.edu', pass: 'Donor@123' },
            ].map(c => (
              <div key={c.role} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: 4 }}>
                <span style={{ color: 'var(--accent)', fontWeight: 600 }}>{c.role}</span>
                <span style={{ color: 'var(--text-secondary)', fontFamily: 'monospace' }}>{c.email}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
