import { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import API from '../services/api';
import { Link } from 'react-router-dom';
import { Calendar, Users, ListTodo, ArrowUpRight, Plus } from 'lucide-react';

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
      Loading insights...
    </div>
  );

  return (
    <div className="animate-fade-in">
      <header style={{ marginBottom: '3rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>
            Welcome, <span className="text-accent">{user?.name?.split(' ')[0]}</span>
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>
            Here is what's happening with your events today.
          </p>
        </div>
        <Link to="/events" className="btn btn-accent" style={{ borderRadius: 'var(--radius-lg)' }}>
          <Plus size={18} /> New Event
        </Link>
      </header>

      {/* Stats Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginBottom: '4rem' }}>
        <div className="glass-card" style={{ padding: '2rem', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: '-10px', right: '-10px', opacity: 0.05 }}>
            <Calendar size={120} />
          </div>
          <div style={{ color: 'var(--text-muted)', fontWeight: 500, fontSize: '0.9rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Calendar size={16} /> TOTAL EVENTS
          </div>
          <div style={{ fontSize: '3rem', fontWeight: 700, lineHeight: 1 }}>{stats.totalEvents}</div>
        </div>

        <div className="glass-card" style={{ padding: '2rem', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: '-10px', right: '-10px', opacity: 0.05 }}>
            <Users size={120} />
          </div>
          <div style={{ color: 'var(--text-muted)', fontWeight: 500, fontSize: '0.9rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Users size={16} /> GUESTS MANAGED
          </div>
          <div style={{ fontSize: '3rem', fontWeight: 700, lineHeight: 1 }}>{stats.totalGuests}</div>
        </div>

        <div className="glass-card" style={{ padding: '2rem', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: '-10px', right: '-10px', opacity: 0.05 }}>
            <ListTodo size={120} />
          </div>
          <div style={{ color: 'var(--text-muted)', fontWeight: 500, fontSize: '0.9rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ListTodo size={16} /> PENDING TASKS
          </div>
          <div style={{ fontSize: '3rem', fontWeight: 700, lineHeight: 1 }}>{stats.pendingTasks}</div>
        </div>
      </div>

      {/* Upcoming Events */}
      <section>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: '1.25rem', margin: 0 }}>Upcoming Schedule</h2>
          <Link to="/events" style={{ fontSize: '0.9rem', color: 'var(--accent)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            View All <ArrowUpRight size={14} />
          </Link>
        </div>

        {stats.upcomingEvents.length === 0 ? (
          <div className="glass-card" style={{ padding: '4rem', textAlign: 'center' }}>
            <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '1.1rem' }}>
              Your schedule is currently clear.
            </p>
            <Link to="/events" className="btn btn-ghost">
              Schedule your first event
            </Link>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '1rem' }}>
            {stats.upcomingEvents.map(ev => (
              <Link
                key={ev._id}
                to={`/events/${ev._id}`}
                className="glass-card"
                style={{ padding: '1.5rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
              >
                <div>
                  <div style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '0.25rem' }}>{ev.title}</div>
                  <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', display: 'flex', gap: '1rem' }}>
                    <span>{new Date(ev.date).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</span>
                    <span>•</span>
                    <span>{ev.venue}</span>
                  </div>
                </div>
                <div className="btn btn-ghost" style={{ padding: '0.5rem 1rem' }}>
                  Manage <ArrowUpRight size={14} />
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

