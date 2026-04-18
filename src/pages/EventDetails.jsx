import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Users, CheckSquare, Send, MessageSquare, Plus, Trash2, Check, Clock } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

export default function EventDetails() {
  const { id } = useParams();
  const { events, addGuest, updateGuestStatus, deleteGuest, addTask, toggleTask } = useAppContext();
  
  const event = events.find(e => e.id === id);
  const [activeTab, setActiveTab] = useState('guests'); // 'guests', 'tasks', 'invites', 'messages'
  
  const [newGuestName, setNewGuestName] = useState('');
  const [newGuestEmail, setNewGuestEmail] = useState('');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [inviteStatus, setInviteStatus] = useState('');
  const [customMessage, setCustomMessage] = useState('');
  const [msgStatus, setMsgStatus] = useState('');

  if (!event) return <div style={{ padding: '2rem' }}>Event not found. <Link to="/events" style={{ color: 'var(--primary)' }}>Go back</Link></div>;

  const handleAddGuest = (e) => {
    e.preventDefault();
    if (!newGuestName || !newGuestEmail) return;
    addGuest(id, { name: newGuestName, email: newGuestEmail });
    setNewGuestName('');
    setNewGuestEmail('');
  };

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!newTaskTitle) return;
    addTask(id, newTaskTitle);
    setNewTaskTitle('');
  };

  const handleSendMessage = () => {
    if (!customMessage) return;
    setMsgStatus('sending');
    setTimeout(() => {
      setMsgStatus('sent');
      setCustomMessage('');
      setTimeout(() => setMsgStatus(''), 3000);
    }, 1500);
  };

  const handleSimulateInvites = () => {
    setInviteStatus('sending');
    setTimeout(() => {
      // Auto-update all pending guests to either Accepted or Declined randomly for simulation
      event.guests.forEach(g => {
        if (g.status === 'Pending') {
          const newStatus = Math.random() > 0.3 ? 'Accepted' : 'Declined';
          updateGuestStatus(id, g.id, newStatus);
        }
      });
      setInviteStatus('sent');
      setTimeout(() => setInviteStatus(''), 3000);
    }, 2000);
  };

  return (
    <div>
      <Link to="/events" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '0.9rem', transition: 'color var(--transition-fast)' }} onMouseOver={e=>e.target.style.color='var(--primary)'} onMouseOut={e=>e.target.style.color='var(--text-muted)'}>
        <ArrowLeft size={16} /> Back to Events
      </Link>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ marginBottom: '0.5rem' }}>{event.name}</h1>
          <p style={{ color: 'var(--text-muted)' }}>{event.date} • {event.venue}</p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', borderBottom: '1px solid var(--border-light)' }}>
        {[
          { id: 'guests', label: 'Guest List', icon: Users },
          { id: 'tasks', label: 'Tasks', icon: CheckSquare },
          { id: 'invites', label: 'Invitations', icon: Send },
          { id: 'messages', label: 'Messages', icon: MessageSquare }
        ].map(tab => (
          <button 
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{ 
              background: 'none', border: 'none', padding: '1rem', cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: '0.5rem',
              color: activeTab === tab.id ? 'var(--primary)' : 'var(--text-muted)',
              borderBottom: activeTab === tab.id ? '2px solid var(--primary)' : '2px solid transparent',
              fontWeight: activeTab === tab.id ? 600 : 500,
              fontSize: '1rem',
              transition: 'all 0.2s'
            }}
          >
            <tab.icon size={18} /> {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'guests' && (
        <div className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: '1fr minmax(300px, 350px)', gap: '2rem' }}>
          <div>
            <div className="glass-panel" style={{ padding: '1.5rem' }}>
              <h3 style={{ marginBottom: '1.5rem' }}>Guests ({event.guests.length})</h3>
              {event.guests.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem 0' }}>No guests added yet.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {event.guests.map(g => (
                    <div key={g.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: 'rgba(255,255,255,0.02)', borderRadius: 'var(--radius-md)' }}>
                      <div>
                        <div style={{ fontWeight: 500 }}>{g.name}</div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{g.email}</div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <span style={{ 
                          fontSize: '0.8rem', padding: '0.2rem 0.6rem', borderRadius: 'var(--radius-xl)', fontWeight: 600,
                          background: g.status === 'Accepted' ? 'rgba(16, 185, 129, 0.15)' : g.status === 'Declined' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                          color: g.status === 'Accepted' ? 'var(--success)' : g.status === 'Declined' ? 'var(--danger)' : 'var(--warning)'
                        }}>
                          {g.status}
                        </span>
                        <select 
                          value={g.status}
                          onChange={(e) => updateGuestStatus(id, g.id, e.target.value)}
                          style={{ background: 'transparent', border: '1px solid var(--border-light)', color: 'var(--text-main)', borderRadius: 'var(--radius-sm)', padding: '0.2rem' }}
                        >
                          <option value="Pending" style={{ color: '#000' }}>Pending</option>
                          <option value="Accepted" style={{ color: '#000' }}>Accepted</option>
                          <option value="Declined" style={{ color: '#000' }}>Declined</option>
                        </select>
                        <button className="btn-ghost" style={{ padding: '0.4rem', border: 'none', color: 'var(--danger)' }} onClick={() => deleteGuest(id, g.id)}>
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          <div>
            <div className="glass-panel" style={{ padding: '1.5rem', position: 'sticky', top: '2rem' }}>
              <h3 style={{ marginBottom: '1.5rem' }}>Add Guest</h3>
              <form onSubmit={handleAddGuest}>
                <div style={{ marginBottom: '1rem' }}>
                  <label className="label">Name</label>
                  <input required type="text" className="input-field" placeholder="John Doe" value={newGuestName} onChange={e => setNewGuestName(e.target.value)} />
                </div>
                <div style={{ marginBottom: '1.5rem' }}>
                  <label className="label">Email Address</label>
                  <input required type="email" className="input-field" placeholder="john@example.com" value={newGuestEmail} onChange={e => setNewGuestEmail(e.target.value)} />
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Add Guest</button>
              </form>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'tasks' && (
        <div className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: '1fr minmax(300px, 350px)', gap: '2rem' }}>
          <div>
            <div className="glass-panel" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h3>To-Do List</h3>
                <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                  {event.tasks.filter(t => t.completed).length} / {event.tasks.length} Completed
                </span>
              </div>
              
              {/* Progress bar */}
              {event.tasks.length > 0 && (
                <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px', marginBottom: '1.5rem', overflow: 'hidden' }}>
                  <div style={{ 
                    height: '100%', background: 'linear-gradient(90deg, var(--primary), var(--secondary))', 
                    width: `${(event.tasks.filter(t => t.completed).length / event.tasks.length) * 100}%`,
                    transition: 'width var(--transition-normal)'
                  }}></div>
                </div>
              )}

              {event.tasks.length === 0 ? (
                 <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem 0' }}>No tasks added yet.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {event.tasks.map(t => (
                    <div key={t.id} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', background: 'rgba(255,255,255,0.02)', borderRadius: 'var(--radius-md)' }}>
                      <button 
                        onClick={() => toggleTask(id, t.id)}
                        style={{ 
                          width: '24px', height: '24px', borderRadius: '50%', border: `2px solid ${t.completed ? 'var(--success)' : 'var(--border-light)'}`,
                          background: t.completed ? 'var(--success)' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center',
                          cursor: 'pointer', color: '#fff', transition: 'all 0.2s'
                        }}
                      >
                        {t.completed && <Check size={14} />}
                      </button>
                      <span style={{ flex: 1, textDecoration: t.completed ? 'line-through' : 'none', color: t.completed ? 'var(--text-muted)' : 'var(--text-main)', transition: 'color 0.2s' }}>
                        {t.title}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          <div>
            <div className="glass-panel" style={{ padding: '1.5rem', position: 'sticky', top: '2rem' }}>
              <h3 style={{ marginBottom: '1.5rem' }}>Add Task</h3>
              <form onSubmit={handleAddTask}>
                <div style={{ marginBottom: '1.5rem' }}>
                  <label className="label">Task Title</label>
                  <input required type="text" className="input-field" placeholder="e.g. Book catering service" value={newTaskTitle} onChange={e => setNewTaskTitle(e.target.value)} />
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Add Task</button>
              </form>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'invites' && (
        <div className="animate-fade-in glass-panel" style={{ padding: '3rem 2rem', textAlign: 'center', maxWidth: '600px', margin: '0 auto' }}>
          <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'linear-gradient(135deg, rgba(138, 43, 226, 0.2), rgba(255, 0, 127, 0.2))', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 2rem', border: '1px solid rgba(138, 43, 226, 0.5)' }}>
            <Send size={36} color="var(--primary)" />
          </div>
          <h2 style={{ marginBottom: '1rem' }}>Send Invitations</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', lineHeight: 1.6 }}>
            Ready to notify your guests? This will simulate sending beautifully crafted email invitations to all {event.guests.filter(g => g.status === 'Pending').length} pending guests.
          </p>
          
          {inviteStatus === 'sending' ? (
             <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem', color: 'var(--accent)' }}>
               <span style={{ display: 'inline-block', animation: 'spin 1s linear infinite' }}>
                 <Clock size={20} />
               </span> Sending Invites...
               <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
             </div>
          ) : inviteStatus === 'sent' ? (
             <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem', color: 'var(--success)' }}>
               <Check size={20} /> Invitations Sent Successfully!
             </div>
          ) : (
             <button 
                className="btn btn-primary" 
                onClick={handleSimulateInvites}
                disabled={event.guests.filter(g => g.status === 'Pending').length === 0}
                style={{ opacity: event.guests.filter(g => g.status === 'Pending').length === 0 ? 0.5 : 1 }}
             >
                Simulate Sending
             </button>
          )}
          
          {event.guests.filter(g => g.status === 'Pending').length === 0 && inviteStatus === '' && (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '1rem' }}>No pending guests to invite.</p>
          )}
        </div>
      )}

      {activeTab === 'messages' && (
        <div className="animate-fade-in glass-panel" style={{ padding: '3rem 2rem', textAlign: 'center', maxWidth: '600px', margin: '0 auto' }}>
          <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'linear-gradient(135deg, rgba(0, 240, 255, 0.2), rgba(138, 43, 226, 0.2))', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 2rem', border: '1px solid rgba(0, 240, 255, 0.5)' }}>
            <MessageSquare size={36} color="var(--accent)" />
          </div>
          <h2 style={{ marginBottom: '1rem' }}>Broadcast Message</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', lineHeight: 1.6 }}>
             Send a custom notification to all {event.guests.length} added guests. Use this for venue updates, reminders, or schedule changes.
          </p>
          
          <div style={{ textAlign: 'left', marginBottom: '2rem' }}>
             <label className="label">Your Message</label>
             <textarea 
                className="input-field" 
                rows={4} 
                placeholder="Type your alert message here..."
                value={customMessage}
                onChange={e => setCustomMessage(e.target.value)}
                disabled={msgStatus !== ''}
             />
          </div>

          {msgStatus === 'sending' ? (
             <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem', color: 'var(--accent)' }}>
               <span style={{ display: 'inline-block', animation: 'spin 1s linear infinite' }}>
                 <Clock size={20} />
               </span> Sending Messages...
               <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
             </div>
          ) : msgStatus === 'sent' ? (
             <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem', color: 'var(--success)' }}>
               <Check size={20} /> Broadcast Sent Successfully!
             </div>
          ) : (
             <button 
                className="btn btn-primary" 
                onClick={handleSendMessage}
                disabled={event.guests.length === 0 || !customMessage}
                style={{ opacity: (event.guests.length === 0 || !customMessage) ? 0.5 : 1, width: '100%' }}
             >
                Send to {event.guests.length} Guests
             </button>
          )}

          {event.guests.length === 0 && (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '1rem' }}>Add guests first to send messages.</p>
          )}
        </div>
      )}
    </div>
  );
}
