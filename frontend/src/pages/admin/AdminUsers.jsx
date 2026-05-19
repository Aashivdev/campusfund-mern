import { useState, useEffect } from 'react';
import { adminAPI } from '../../api';
import toast from 'react-hot-toast';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await adminAPI.getAllUsers({ search, role: roleFilter });
      setUsers(data.data.users);
    } catch { toast.error('Failed to load users'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [search, roleFilter]);

  const toggleStatus = async (id, current) => {
    try {
      await adminAPI.updateUser(id, { isActive: !current });
      setUsers(p => p.map(u => u._id === id ? { ...u, isActive: !current } : u));
      toast.success(`User ${!current ? 'activated' : 'deactivated'}`);
    } catch { toast.error('Failed'); }
  };

  const changeRole = async (id, role) => {
    try {
      await adminAPI.updateUser(id, { role });
      setUsers(p => p.map(u => u._id === id ? { ...u, role } : u));
      toast.success('Role updated');
    } catch { toast.error('Failed'); }
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1 className="page-title">👥 User Management</h1>
        <p className="page-subtitle">{users.length} users</p>
      </div>

      <div className="glass-card" style={{ padding: '14px 20px', marginBottom: 20, display: 'flex', gap: 12 }}>
        <input className="form-input" style={{ flex: 2 }} placeholder="🔍 Search by name or email..." value={search} onChange={e => setSearch(e.target.value)} />
        <select className="form-select" style={{ flex: 1 }} value={roleFilter} onChange={e => setRoleFilter(e.target.value)}>
          <option value="">All Roles</option>
          <option value="student">Students</option>
          <option value="contributor">Contributors</option>
          <option value="admin">Admins</option>
        </select>
      </div>

      {loading ? <div className="loading-center"><div className="spinner" /></div> : (
        <div className="glass-card table-wrap">
          <table>
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>College</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {users.map(u => (
                <tr key={u._id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'rgba(108,99,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: 'var(--accent)', fontSize: '0.85rem', flexShrink: 0 }}>
                        {u.name?.[0]?.toUpperCase()}
                      </div>
                      <span style={{ fontWeight: 600 }}>{u.name}</span>
                    </div>
                  </td>
                  <td style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{u.email}</td>
                  <td>
                    <select value={u.role} onChange={e => changeRole(u._id, e.target.value)}
                      style={{ background: 'transparent', border: '1px solid var(--glass-border)', borderRadius: 6, padding: '4px 8px', color: 'var(--text-primary)', fontSize: '0.8rem', cursor: 'pointer' }}>
                      <option value="contributor">Contributor</option>
                      <option value="student">Student</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{u.college || '—'}</td>
                  <td>
                    <span className={`badge ${u.isActive ? 'badge-active' : 'badge-rejected'}`}>{u.isActive ? 'Active' : 'Inactive'}</span>
                  </td>
                  <td>
                    <button className={`btn btn-sm ${u.isActive ? 'btn-danger' : 'btn-success'}`} onClick={() => toggleStatus(u._id, u.isActive)}>
                      {u.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
