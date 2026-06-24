import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { BookOpen, BrainCircuit, Flame, Clock } from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const [docs, setDocs] = useState([]);

  useEffect(() => {
    // Fetch user documents for recent list
    const fetchDocs = async () => {
      try {
        const res = await fetch(`/api/documents?userId=${user.uid}`);
        if (res.ok) {
          const data = await res.json();
          setDocs(data.slice(0, 5)); // Get top 5 recent
        }
      } catch (e) {
        console.error('Failed to fetch docs');
      }
    };
    fetchDocs();
  }, [user]);

  // Mock data for the chart since it's an MVP demo
  const chartData = [
    { name: 'Mon', hours: 1.5 },
    { name: 'Tue', hours: 2.0 },
    { name: 'Wed', hours: 1.2 },
    { name: 'Thu', hours: 3.5 },
    { name: 'Fri', hours: 2.8 },
    { name: 'Sat', hours: 0 },
    { name: 'Sun', hours: 4.0 },
  ];

  const StatCard = ({ title, value, icon: Icon, color, gradient }) => (
    <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
      <div style={{ 
        padding: '1rem', 
        borderRadius: '12px', 
        background: gradient,
        color: 'white'
      }}>
        <Icon size={28} />
      </div>
      <div>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', fontWeight: 500 }}>{title}</p>
        <h3 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-color)' }}>{value}</h3>
      </div>
    </div>
  );

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 700 }}>Dashboard</h1>
        <p style={{ color: 'var(--text-muted)' }}>Welcome back to your learning hub.</p>
      </div>

      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', 
        gap: '1.5rem',
        marginBottom: '2rem'
      }}>
        <StatCard 
          title="Documents Studied" 
          value={user?.stats?.documentsStudied || 0} 
          icon={BookOpen} 
          gradient="linear-gradient(135deg, #6366f1, #a855f7)" 
        />
        <StatCard 
          title="Avg Quiz Score" 
          value={`${user?.stats?.avgQuizScore || 0}%`} 
          icon={BrainCircuit} 
          gradient="linear-gradient(135deg, #ec4899, #f43f5e)" 
        />
        <StatCard 
          title="Study Streak" 
          value={`${user?.stats?.studyStreak || 0} Days`} 
          icon={Flame} 
          gradient="linear-gradient(135deg, #f59e0b, #ef4444)" 
        />
        <StatCard 
          title="Hours Spent" 
          value={Math.round((user?.stats?.timeSpentMinutes || 0) / 60 * 10) / 10} 
          icon={Clock} 
          gradient="linear-gradient(135deg, #10b981, #3b82f6)" 
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
        {/* Chart Section */}
        <div className="glass-panel" style={{ height: '400px', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ marginBottom: '1.5rem', fontWeight: 600 }}>Weekly Study Activity</h3>
          <div style={{ flex: 1, minHeight: 0 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorHours" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="var(--primary)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', borderRadius: '8px' }}
                  itemStyle={{ color: 'var(--text-color)' }}
                />
                <Area type="monotone" dataKey="hours" stroke="var(--primary)" strokeWidth={3} fillOpacity={1} fill="url(#colorHours)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Documents */}
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ fontWeight: 600 }}>Recent Documents</h3>
            <button style={{ background: 'none', color: 'var(--primary)', fontWeight: 500, fontSize: '0.875rem' }}>View All</button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', flex: 1, overflowY: 'auto' }}>
            {docs.length > 0 ? docs.map(doc => (
              <div key={doc.id} style={{ 
                padding: '1rem', 
                borderRadius: '8px', 
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid var(--glass-border)',
                display: 'flex',
                alignItems: 'center',
                gap: '1rem'
              }}>
                <div style={{ padding: '0.5rem', background: 'rgba(99, 102, 241, 0.1)', borderRadius: '8px', color: 'var(--primary)' }}>
                  <BookOpen size={20} />
                </div>
                <div>
                  <p style={{ fontWeight: 500, fontSize: '0.875rem' }}>{doc.name}</p>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>{new Date(doc.uploadDate).toLocaleDateString()}</p>
                </div>
              </div>
            )) : (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '2rem' }}>
                <p>No documents uploaded yet.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
