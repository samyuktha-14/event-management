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

  if (loading) return (
    <div style={{ padding: '2rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
      Loading...
    </div>
  );

  return (
    <div>
      <h1 style={{ marginBottom: '0.25rem' }}>Welcome back, {user?.name?.split(' ')[0]}</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: '2.5rem', fontSize: '0.95rem' }}>
        Here's an overview of your events.
      </p>

      {/* Stats Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '3rem' }}>
        <div className="glass-panel animate-fade-in" style={{ padding: '1.25rem 1.5rem' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '0.5rem' }}>Total Events</div>
          <div style={{ fontSize: '2rem', fontWeight: 600 }}>{stats.totalEvents}</div>
        </div>
        <div className="glass-panel animate-fade-in" style={{ padding: '1.25rem 1.5rem' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '0.5rem' }}>Total Guests</div>
          <div style={{ fontSize: '2rem', fontWeight: 600 }}>{stats.totalGuests}</div>
        </div>
        <div className="glass-panel animate-fade-in" style={{ padding: '1.25rem 1.5rem' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '0.5rem' }}>Pending Tasks</div>
          <div style={{ fontSize: '2rem', fontWeight: 600 }}>{stats.pendingTasks}</div>
        </div>
      </div>

      {/* Upcoming Events */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h2 style={{ fontSize: '1rem', fontWeight: 500, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', margin: 0 }}>
          Upcoming Events
        </h2>
        <Link to="/events" style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          View all →
        </Link>
      </div>

      {stats.upcomingEvents.length === 0 ? (
        <div className="glass-panel" style={{ padding: '2.5rem', textAlign: 'center' }}>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1rem', fontSize: '0.95rem' }}>
            No upcoming events scheduled.
          </p>
          <Link to="/events" className="btn btn-primary" style={{ fontSize: '0.875rem' }}>
            Create an Event
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {stats.upcomingEvents.map(ev => (
            <div
              key={ev._id}
              className="glass-panel animate-fade-in"
              style={{ padding: '1.25rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
            >
              <div>
                <div style={{ fontWeight: 500, marginBottom: '0.25rem' }}>{ev.title}</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  {new Date(ev.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })} · {ev.time} · {ev.venue}
                </div>
              </div>
              <Link
                to={`/events/${ev._id}`}
                className="btn btn-ghost"
                style={{ fontSize: '0.85rem', flexShrink: 0 }}
              >
                Manage
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
