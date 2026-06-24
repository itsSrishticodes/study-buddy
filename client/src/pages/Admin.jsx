import React, { useState, useEffect } from 'react';
import { Users, FileText, Database, Award, Trash2 } from 'lucide-react';

const Admin = () => {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      const [statsRes, usersRes] = await Promise.all([
        fetch('/api/admin/stats'),
        fetch('/api/admin/users')
      ]);
      
      if (statsRes.ok && usersRes.ok) {
        setStats(await statsRes.json());
        setUsers(await usersRes.json());
      }
    } catch (e) {
      console.error('Failed to fetch admin data', e);
    } finally {
      setIsLoading(false);
    }
  };

  const deleteUser = async (uid) => {
    if (!window.confirm('Are you sure you want to delete this user and all their data?')) return;
    try {
      const res = await fetch(`/api/admin/users/${uid}`, { method: 'DELETE' });
      if (res.ok) {
        fetchAdminData();
      }
    } catch (e) {
      console.error('Failed to delete user', e);
    }
  };

  if (isLoading) return <div style={{ display: 'flex', justifyContent: 'center', marginTop: '5rem' }}>Loading Admin Panel...</div>;

  const StatBox = ({ title, value, icon: Icon, color }) => (
    <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1.25rem' }}>
      <div style={{ padding: '0.75rem', borderRadius: '12px', background: `rgba(${color}, 0.1)`, color: `rgb(${color})` }}>
        <Icon size={24} />
      </div>
      <div>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{title}</p>
        <h3 style={{ fontSize: '1.5rem', fontWeight: 700 }}>{value}</h3>
      </div>
    </div>
  );

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 700 }}>Admin Panel</h1>
        <p style={{ color: 'var(--text-muted)' }}>Global platform analytics and user management.</p>
      </div>

      {stats && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
          <StatBox title="Total Users" value={stats.totalUsers} icon={Users} color="99, 102, 241" />
          <StatBox title="Total Documents" value={stats.totalDocs} icon={FileText} color="16, 185, 129" />
          <StatBox title="Average Quiz Score" value={`${stats.avgQuizScore}%`} icon={Award} color="245, 158, 11" />
          <StatBox title="Storage Used" value={`${(stats.totalStorageBytes / 1024 / 1024).toFixed(2)} MB`} icon={Database} color="236, 72, 153" />
        </div>
      )}

      <div className="glass-panel">
        <h3 style={{ marginBottom: '1rem', fontWeight: 600 }}>Registered Users</h3>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--glass-border)', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                <th style={{ padding: '1rem 0' }}>Name</th>
                <th style={{ padding: '1rem 0' }}>Email</th>
                <th style={{ padding: '1rem 0' }}>Role</th>
                <th style={{ padding: '1rem 0' }}>Joined</th>
                <th style={{ padding: '1rem 0', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.uid} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                  <td style={{ padding: '1rem 0', fontWeight: 500 }}>{u.name}</td>
                  <td style={{ padding: '1rem 0', color: 'var(--text-muted)' }}>{u.email}</td>
                  <td style={{ padding: '1rem 0' }}>
                    <span style={{ 
                      padding: '0.25rem 0.5rem', 
                      borderRadius: '4px', 
                      fontSize: '0.75rem', 
                      background: u.role === 'admin' ? 'rgba(236, 72, 153, 0.1)' : 'rgba(99, 102, 241, 0.1)',
                      color: u.role === 'admin' ? 'rgb(236, 72, 153)' : 'rgb(99, 102, 241)'
                    }}>
                      {u.role.toUpperCase()}
                    </span>
                  </td>
                  <td style={{ padding: '1rem 0', color: 'var(--text-muted)' }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td style={{ padding: '1rem 0', textAlign: 'right' }}>
                    {u.role !== 'admin' && (
                      <button 
                        onClick={() => deleteUser(u.uid)}
                        style={{ background: 'none', color: 'var(--danger)', cursor: 'pointer', padding: '0.5rem' }}
                      >
                        <Trash2 size={18} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Admin;
