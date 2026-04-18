import { useAppContext } from '../context/AppContext';

export default function Dashboard() {
  const { user, events } = useAppContext();

  // Calculate summaries
  const totalEvents = events.length;
  const upcomingEvents = events.slice(0, 3); // Just show first 3 for now

  return (
    <div>
      <h1 style={{ marginBottom: '0.5rem' }}>Welcome, {user?.name.split(' ')[0]}</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Here is what's happening with your events.</p>
      
      {/* Stats Cards Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <h3 style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 500 }}>Total Events</h3>
          <div style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--primary)', marginTop: '0.5rem' }}>{totalEvents}</div>
        </div>
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <h3 style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 500 }}>Total Guests (All Events)</h3>
          <div style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--accent)', marginTop: '0.5rem' }}>
            {events.reduce((acc, ev) => acc + ev.guests.length, 0)}
          </div>
        </div>
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <h3 style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 500 }}>Pending Tasks</h3>
          <div style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--warning)', marginTop: '0.5rem' }}>
             {events.reduce((acc, ev) => acc + ev.tasks.filter(t => !t.completed).length, 0)}
          </div>
        </div>
      </div>

      <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>Upcoming Events</h2>
      {upcomingEvents.length === 0 ? (
        <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center' }}>
          <p style={{ color: 'var(--text-muted)' }}>No events created yet.</p>
          <a href="/events" className="btn btn-primary" style={{ marginTop: '1rem', display: 'inline-block' }}>Create an Event</a>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '1rem' }}>
          {upcomingEvents.map(ev => (
            <div key={ev.id} className="glass-panel" style={{ padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ fontSize: '1.2rem', marginBottom: '0.2rem' }}>{ev.name}</h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{ev.date} • {ev.venue}</p>
              </div>
              <a href={`/events/${ev.id}`} className="btn btn-ghost">Manage</a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
