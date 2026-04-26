import { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import API from '../services/api';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const { user } = useAppContext();
  const [stats, setStats] = useState({
      totalEvents: 0,
      totalGuests: 0,
      pendingTasks: 0,
      upcomingEvents: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
        try {
            const { data } = await API.get('/events/stats');
            setStats(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };
    fetchStats();
  }, []);

  if (loading) return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading dashboard...</div>;

  return (
    <div>
      <h1 style={{ marginBottom: '0.5rem' }}>Welcome, {user?.name?.split(' ')[0]}</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Here is what's happening with your events.</p>
      
      {/* Stats Cards Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
        <div className="glass-panel animate-fade-in" style={{ padding: '1.5rem', animationDelay: '0.1s' }}>
          <h3 style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 500 }}>Total Events</h3>
          <div style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--primary)', marginTop: '0.5rem' }}>{stats.totalEvents}</div>
        </div>
        <div className="glass-panel animate-fade-in" style={{ padding: '1.5rem', animationDelay: '0.2s' }}>
          <h3 style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 500 }}>Total Guests (All Events)</h3>
          <div style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--accent)', marginTop: '0.5rem' }}>
            {stats.totalGuests}
          </div>
        </div>
        <div className="glass-panel animate-fade-in" style={{ padding: '1.5rem', animationDelay: '0.3s' }}>
          <h3 style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 500 }}>Pending Tasks</h3>
          <div style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--warning)', marginTop: '0.5rem' }}>
             {stats.pendingTasks}
          </div>
        </div>
      </div>

      <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>Upcoming Events</h2>
      {stats.upcomingEvents.length === 0 ? (
        <div className="glass-panel animate-fade-in" style={{ padding: '3rem', textAlign: 'center', animationDelay: '0.4s' }}>
          <p style={{ color: 'var(--text-muted)' }}>No events created yet.</p>
          <Link to="/events" className="btn btn-primary" style={{ marginTop: '1rem', display: 'inline-block' }}>Create an Event</Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '1rem' }}>
          {stats.upcomingEvents.map(ev => (
            <div key={ev._id} className="glass-panel animate-fade-in" style={{ padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ fontSize: '1.2rem', marginBottom: '0.2rem' }}>{ev.title}</h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{new Date(ev.date).toLocaleDateString()} • {ev.venue}</p>
              </div>
              {new Date(ev.date.split('T')[0] + 'T' + ev.time) < new Date() ? (
                <Link to={`/events/${ev._id}`} className="btn btn-ghost" style={{ color: 'var(--success)' }}>View</Link>
              ) : (
                <Link to={`/events/${ev._id}`} className="btn btn-ghost">Manage</Link>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
