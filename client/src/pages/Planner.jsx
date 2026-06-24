import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Calendar, BookOpen, Clock, Loader2, Sparkles, ChevronRight } from 'lucide-react';

const Planner = () => {
  const { user } = useAuth();
  const [plans, setPlans] = useState([]);
  const [subject, setSubject] = useState('');
  const [examDate, setExamDate] = useState('');
  const [dailyHours, setDailyHours] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    fetchPlans();
  }, [user]);

  const fetchPlans = async () => {
    try {
      const res = await fetch(`/api/planner?userId=${user.uid}`);
      if (res.ok) {
        const data = await res.json();
        setPlans(data);
      }
    } catch (e) {
      console.error('Failed to fetch plans', e);
    }
  };

  const generatePlan = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const res = await fetch('/api/planner/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.uid, subject, examDate, dailyHours })
      });
      if (res.ok) {
        await fetchPlans();
        setSubject('');
        setExamDate('');
        setDailyHours('');
      }
    } catch (e) {
      console.error('Failed to generate plan', e);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 700 }}>Study Planner</h1>
        <p style={{ color: 'var(--text-muted)' }}>Generate personalized, AI-driven study timetables.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
        {/* Form Section */}
        <div className="glass-panel" style={{ height: 'fit-content' }}>
          <h3 style={{ marginBottom: '1.5rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Sparkles size={20} color="var(--primary)" />
            Create New Plan
          </h3>
          <form onSubmit={generatePlan} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>Target Subject</label>
              <div style={{ position: 'relative' }}>
                <BookOpen size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input 
                  type="text" 
                  className="glass-input" 
                  style={{ paddingLeft: '2.5rem' }}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. Quantum Mechanics"
                  required
                />
              </div>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>Exam Date</label>
              <div style={{ position: 'relative' }}>
                <Calendar size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input 
                  type="date" 
                  className="glass-input" 
                  style={{ paddingLeft: '2.5rem' }}
                  value={examDate}
                  onChange={(e) => setExamDate(e.target.value)}
                  required
                />
              </div>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>Daily Available Hours</label>
              <div style={{ position: 'relative' }}>
                <Clock size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input 
                  type="number" 
                  min="1" max="16" step="0.5"
                  className="glass-input" 
                  style={{ paddingLeft: '2.5rem' }}
                  value={dailyHours}
                  onChange={(e) => setDailyHours(e.target.value)}
                  placeholder="2.5"
                  required
                />
              </div>
            </div>
            <button type="submit" className="glass-button" style={{ marginTop: '0.5rem' }} disabled={isLoading}>
              {isLoading ? <Loader2 size={20} className="animate-spin" style={{ animation: 'spin 1s linear infinite' }} /> : 'Generate AI Plan'}
            </button>
          </form>
        </div>

        {/* Display Plans Section */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {plans.length === 0 && !isLoading && (
            <div className="glass-panel" style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)' }}>
              <Calendar size={48} style={{ opacity: 0.5, margin: '0 auto 1rem auto' }} />
              <p>No study plans generated yet. Create one to get started!</p>
            </div>
          )}

          {plans.map(plan => (
            <div key={plan.id} className="glass-panel">
              <div style={{ borderBottom: '1px solid var(--glass-border)', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.25rem' }}>{plan.subject}</h3>
                <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Calendar size={16}/> Target: {new Date(plan.examDate).toLocaleDateString()}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Clock size={16}/> {plan.dailyHours} hrs/day</span>
                </div>
              </div>
              
              <div style={{ display: 'grid', gap: '1rem' }}>
                {plan.timetable.map((day, idx) => (
                  <div key={idx} style={{ 
                    display: 'flex', 
                    alignItems: 'flex-start',
                    gap: '1rem',
                    background: 'rgba(255, 255, 255, 0.05)',
                    padding: '1rem',
                    borderRadius: '12px',
                    borderLeft: '4px solid var(--primary)'
                  }}>
                    <div style={{ minWidth: '100px', fontWeight: 600 }}>{day.day}</div>
                    <div style={{ flex: 1, color: 'var(--text-color)' }}>{day.task}</div>
                    <div style={{ color: 'var(--primary)', fontWeight: 500, fontSize: '0.875rem', display: 'flex', alignItems: 'center' }}>
                      <Clock size={14} style={{ marginRight: '0.25rem' }}/> {day.hours}h
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Planner;
