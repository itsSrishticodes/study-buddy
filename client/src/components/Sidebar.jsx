import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { 
  LayoutDashboard, 
  BookOpen, 
  BrainCircuit, 
  Layers, 
  Calendar, 
  LogOut, 
  Sun, 
  Moon,
  ShieldAlert
} from 'lucide-react';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Study Hub', path: '/study-hub', icon: BookOpen },
    { name: 'Quizzes', path: '/quizzes', icon: BrainCircuit },
    { name: 'Flashcards', path: '/flashcards', icon: Layers },
    { name: 'Planner', path: '/planner', icon: Calendar },
  ];

  if (user?.role === 'admin') {
    navItems.push({ name: 'Admin Panel', path: '/admin', icon: ShieldAlert });
  }

  return (
    <aside style={{
      width: 'var(--sidebar-width)',
      height: '100vh',
      position: 'fixed',
      left: 0,
      top: 0,
      background: 'var(--glass-bg)',
      backdropFilter: 'blur(16px)',
      borderRight: '1px solid var(--glass-border)',
      padding: '2rem 1rem',
      display: 'flex',
      flexDirection: 'column',
      zIndex: 100
    }}>
      <div style={{ marginBottom: '3rem', paddingLeft: '0.5rem' }}>
        <h2 style={{ fontSize: '1.5rem', background: 'linear-gradient(45deg, var(--primary), var(--secondary))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontWeight: 700 }}>
          AI Study Buddy
        </h2>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
          Welcome, {user?.name.split(' ')[0]}
        </p>
      </div>

      <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
              padding: '0.875rem 1rem',
              borderRadius: '12px',
              color: isActive ? 'white' : 'var(--text-color)',
              background: isActive ? 'linear-gradient(135deg, var(--primary), var(--secondary))' : 'transparent',
              fontWeight: isActive ? 600 : 500,
              transition: 'all 0.2s ease',
              boxShadow: isActive ? '0 4px 15px rgba(99, 102, 241, 0.3)' : 'none'
            })}
          >
            <item.icon size={20} />
            {item.name}
          </NavLink>
        ))}
      </nav>

      <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <button 
          onClick={toggleTheme}
          className="glass-button-secondary"
          style={{ width: '100%', display: 'flex', justifyContent: 'center', gap: '0.5rem' }}
        >
          {isDark ? <Sun size={18} /> : <Moon size={18} />}
          {isDark ? 'Light Mode' : 'Dark Mode'}
        </button>
        <button 
          onClick={logout}
          className="glass-button-secondary"
          style={{ width: '100%', display: 'flex', justifyContent: 'center', gap: '0.5rem', color: 'var(--danger)' }}
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
