import { useState, useEffect } from 'react';
import { Plus, Calendar, MapPin, X, Clock, Tag, ChevronRight } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { Link } from 'react-router-dom';

const eventTypeImages = {
  Wedding: '/images/wedding.png',
  Corporate: '/images/corporate.png',
  Conference: '/images/tech.png',
  Party: '/images/concert.png',
  Birthday: '/images/birthday.png'
};

export default function Events() {
  const { events, getEvents, addEvent, deleteEvent } = useAppContext();
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ title: '', description: '', date: '', time: '', venue: '', type: 'Conference' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      await getEvents();
      setLoading(false);
    }
    fetchAll();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.date || !formData.venue || !formData.time) return;
    
    await addEvent(formData);
    setShowModal(false);
    setFormData({ title: '', description: '', date: '', time: '', venue: '', type: 'Conference' });
  };

  if (loading) return (
    <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>
      <div className="animate-float">Analyzing your schedule...</div>
    </div>
  );

  return (
    <div className="animate-fade-in">
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '3rem' }}>
        <div>
          <h1 style={{ marginBottom: '0.5rem' }}>Events <span className="text-accent">Portfolio</span></h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>Plan, organize, and oversee your upcoming experiences.</p>
        </div>
        <button className="btn btn-accent" style={{ borderRadius: 'var(--radius-lg)' }} onClick={() => setShowModal(true)}>
          <Plus size={18} /> Create Event
        </button>
      </header>

      {events.length === 0 ? (
        <div className="glass-card" style={{ padding: '6rem 2rem', textAlign: 'center' }}>
          <div style={{ width: '80px', height: '80px', borderRadius: '24px', background: 'rgba(59, 130, 246, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 2rem', color: 'var(--accent)' }}>
            <Calendar size={40} />
          </div>
          <h2 style={{ marginBottom: '1rem' }}>No events yet</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '2.5rem', maxWidth: '450px', margin: '0 auto 2.5rem', fontSize: '1.1rem' }}>
            Ready to start planning? Create your first event and experience the power of seamless management.
          </p>
          <button className="btn btn-accent" style={{ padding: '1rem 2rem' }} onClick={() => setShowModal(true)}>
            Plan Your First Event
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '2rem' }}>
          {events.map((event) => (
            <div key={event._id} className="glass-card" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
              {/* Card Image Header */}
              <div style={{ height: '180px', position: 'relative', overflow: 'hidden' }}>
                <img 
                  src={eventTypeImages[event.type] || '/images/corporate.png'} 
                  alt={event.type} 
                  style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s ease' }}
                  onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.05)'}
                  onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                />
                <div style={{ position: 'absolute', top: '1rem', right: '1rem' }}>
                  <div style={{ padding: '0.4rem 1rem', background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)', borderRadius: '100px', fontSize: '0.75rem', fontWeight: 600, color: 'white', border: '1px solid rgba(255,255,255,0.1)' }}>
                    {event.type.toUpperCase()}
                  </div>
                </div>
              </div>

              <div style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                <h3 style={{ fontSize: '1.4rem', marginBottom: '1rem' }}>{event.title}</h3>
                
                <div style={{ display: 'grid', gap: '0.75rem', marginBottom: '1.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                    <Calendar size={16} className="text-accent" /> {new Date(event.date).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                    <Clock size={16} className="text-accent" /> {event.time}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                    <MapPin size={16} className="text-accent" /> {event.venue}
                  </div>
                </div>
                
                <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)', marginBottom: '2rem', flex: 1, lineHeight: 1.6, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {event.description || 'No description provided for this professional event.'}
                </p>
                
                <div style={{ display: 'flex', gap: '0.75rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border-light)' }}>
                  <Link to={`/events/${event._id}`} className="btn btn-primary" style={{ flex: 1 }}>
                    Manage Event
                  </Link>
                  <button className="btn btn-ghost" style={{ padding: '0.5rem', color: 'var(--danger)' }} onClick={() => deleteEvent(event._id)}>
                    <X size={18} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal - Redesigned */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1.5rem' }}>
          <div className="glass-heavy animate-blur-in" style={{ width: '100%', maxWidth: '550px', padding: '2.5rem', borderRadius: 'var(--radius-xl)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <h2 style={{ margin: 0, fontSize: '1.75rem' }}>Create <span className="text-accent">New Event</span></h2>
              <button className="btn-ghost" style={{ border: 'none', background: 'none', cursor: 'pointer', padding: '0.5rem', borderRadius: '50%' }} onClick={() => setShowModal(false)}><X size={24} /></button>
            </div>
            
            <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1.5rem' }}>
              <div>
                <label className="label">EVENT TITLE</label>
                <input required type="text" className="input-field" placeholder="e.g. Annual Tech Summit 2026" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                <div>
                  <label className="label">DATE</label>
                  <input 
                    required 
                    type="date" 
                    min={new Date(new Date().getTime() - new Date().getTimezoneOffset() * 60000).toISOString().split('T')[0]}
                    className="input-field" 
                    value={formData.date} 
                    onChange={e => setFormData({...formData, date: e.target.value})} 
                  />
                </div>
                <div>
                  <label className="label">TIME</label>
                  <input required type="time" className="input-field" value={formData.time} onChange={e => setFormData({...formData, time: e.target.value})} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                <div>
                  <label className="label">VENUE</label>
                  <input required type="text" className="input-field" placeholder="e.g. Skyline Pavilion" value={formData.venue} onChange={e => setFormData({...formData, venue: e.target.value})} />
                </div>
                <div>
                  <label className="label">CATEGORY</label>
                  <select required className="input-field" value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})}>
                     <option value="Conference">Conference</option>
                     <option value="Wedding">Wedding</option>
                     <option value="Corporate">Corporate</option>
                     <option value="Birthday">Birthday</option>
                     <option value="Party">Party</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="label">BRIEF DESCRIPTION</label>
                <textarea className="input-field" placeholder="What is this event about?" rows={3} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                <button type="button" className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-accent" style={{ flex: 2 }}>Create Event</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

