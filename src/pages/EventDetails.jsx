import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Users, CheckSquare, Send, MessageSquare, Plus, Trash2, Check, Clock, Upload, MapPin, Calendar, Tag } from 'lucide-react';
import API from '../services/api';
import socket from '../services/socket';
import * as XLSX from 'xlsx';

const eventTypeImages = {
  Wedding: '/images/wedding.png',
  Corporate: '/images/corporate.png',
  Conference: '/images/tech.png',
  Party: '/images/concert.png',
  Birthday: '/images/birthday.png'
};

export default function EventDetails() {
  const { id } = useParams();
  
  const [event, setEvent] = useState(null);
  const [guests, setGuests] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const [activeTab, setActiveTab] = useState('guests');
  
  const [newGuestName, setNewGuestName] = useState('');
  const [newGuestEmail, setNewGuestEmail] = useState('');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskPerson, setNewTaskPerson] = useState('');
  const [newTaskContact, setNewTaskContact] = useState('');
  const [newTaskBudget, setNewTaskBudget] = useState('');
  const [newTaskDeadline, setNewTaskDeadline] = useState('');

  const [customMessage, setCustomMessage] = useState('');
  const [msgStatus, setMsgStatus] = useState('');

  const fileInputRef = useRef(null);

  const fetchEventData = async () => {
    try {
      const [evRes, guestRes, taskRes] = await Promise.all([
        API.get(`/events/${id}`),
        API.get(`/events/${id}/guests`),
        API.get(`/events/${id}/tasks`)
      ]);
      setEvent(evRes.data);
      setGuests(guestRes.data);
      setTasks(taskRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEventData();
    
    if(socket && socket.connected) {
        socket.emit('join_event', id);
    }

    const handleRsvpUpdate = (updatedGuest) => {
        if (updatedGuest.eventId === id) {
            setGuests(prev => prev.map(g => g._id === updatedGuest._id ? updatedGuest : g));
        }
    };

    socket.on('rsvpUpdate', handleRsvpUpdate);

    return () => {
        socket.off('rsvpUpdate', handleRsvpUpdate);
    };
  }, [id]);

  if (loading) return (
    <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>
      <div className="animate-float">Syncing event data...</div>
    </div>
  );
  
  if (!event) return (
    <div style={{ padding: '4rem', textAlign: 'center' }}>
      <h2 style={{ marginBottom: '1rem' }}>Event not found</h2>
      <Link to="/events" className="btn btn-accent">Return to Portfolio</Link>
    </div>
  );

  const handleAddGuest = async (e) => {
    e.preventDefault();
    if (!newGuestName || !newGuestEmail) return;
    try {
        const { data } = await API.post(`/events/${id}/guests`, { name: newGuestName, email: newGuestEmail });
        setGuests([...guests, data]);
        setNewGuestName('');
        setNewGuestEmail('');
    } catch(err) {
        alert(err.response?.data?.message || 'Error adding guest');
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
        try {
            const bstr = evt.target.result;
            const wb = XLSX.read(bstr, { type: 'binary' });
            const wsname = wb.SheetNames[0];
            const ws = wb.Sheets[wsname];
            const data = XLSX.utils.sheet_to_json(ws);
            
            const parsedGuests = data.map(row => {
                const nameStr = row.Name || row.name || row.NAME || Object.values(row)[0];
                const emailStr = row.Email || row.email || row.EMAIL || Object.values(row)[1];
                return { name: nameStr, email: emailStr };
            }).filter(g => g.name && g.email);

            if(parsedGuests.length > 0) {
                const res = await API.post(`/events/${id}/guests/bulk`, { guests: parsedGuests });
                setGuests([...guests, ...res.data]);
                alert(`Successfully imported ${res.data.length} new guests!`);
            } else {
                alert('No valid guests found in file. Make sure columns are Name and Email.');
            }
        } catch (err) {
            console.error(err);
            alert("Error details: " + (err.response?.data?.message || err.message || 'Check browser console for more details.'));
        }
        e.target.value = null;
    };
    reader.readAsBinaryString(file);
  };

  const updateGuestStatus = async (guestId, newStatus) => {
      try {
          const { data } = await API.put(`/guests/${guestId}`, { rsvpStatus: newStatus });
          setGuests(guests.map(g => g._id === guestId ? data : g));
      } catch (err) {
          alert('Error updating guest');
      }
  };

  const deleteGuestData = async (guestId) => {
      try {
          await API.delete(`/guests/${guestId}`);
          setGuests(guests.filter(g => g._id !== guestId));
      } catch (err) {
          alert('Error deleting guest');
      }
  };

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!newTaskTitle) return;
    try {
        const { data } = await API.post(`/events/${id}/tasks`, { 
            title: newTaskTitle,
            assignedPersonName: newTaskPerson,
            contactDetails: newTaskContact,
            budget: Number(newTaskBudget) || 0,
            deadline: newTaskDeadline || null
        });
        setTasks([...tasks, data]);
        setNewTaskTitle('');
        setNewTaskPerson('');
        setNewTaskContact('');
        setNewTaskBudget('');
        setNewTaskDeadline('');
    } catch(err) {
        alert('Error adding task');
    }
  };

  const toggleTask = async (taskId, currentStatus) => {
      const newStatus = currentStatus === 'Completed' ? 'Pending' : 'Completed';
      try {
          const { data } = await API.put(`/tasks/${taskId}`, { status: newStatus });
          setTasks(tasks.map(t => t._id === taskId ? data : t));
      } catch (err) {
          alert('Error updating task');
      }
  };

  const deleteTaskData = async (taskId) => {
      try {
          await API.delete(`/tasks/${taskId}`);
          setTasks(tasks.filter(t => t._id !== taskId));
      } catch (err) {
          alert('Error deleting task');
      }
  };

  const handleSendMessage = async () => {
    if (!customMessage) return;
    setMsgStatus('sending');
    try {
        await API.post(`/events/${id}/messages`, { message: customMessage });
        setMsgStatus('sent');
        setCustomMessage('');
        setTimeout(() => setMsgStatus(''), 3000);
    } catch (err) {
        alert(err.response?.data?.message || 'Error sending broadcast message');
        setMsgStatus('');
    }
  };

  return (
    <div className="animate-fade-in">
      {/* Navigation & Actions */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <Link to="/events" className="btn btn-ghost" style={{ borderRadius: 'var(--radius-lg)' }}>
          <ArrowLeft size={16} /> Back to Portfolio
        </Link>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <div style={{ padding: '0.5rem 1rem', background: 'rgba(255,255,255,0.05)', borderRadius: 'var(--radius-md)', fontSize: '0.85rem', fontWeight: 600, color: 'var(--accent)', border: '1px solid var(--border-accent)' }}>
            {event.type.toUpperCase()}
          </div>
        </div>
      </div>
      
      {/* Premium Header Section */}
      <header className="glass-card" style={{ padding: '0', overflow: 'hidden', marginBottom: '3rem', position: 'relative' }}>
        <div style={{ height: '300px', width: '100%', position: 'relative' }}>
          <img 
            src={eventTypeImages[event.type] || '/images/corporate.png'} 
            alt={event.title} 
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, var(--bg-base) 0%, rgba(5,5,5,0.4) 100%)' }} />
          
          <div style={{ position: 'absolute', bottom: '2rem', left: '2.5rem', right: '2.5rem' }}>
            <h1 style={{ fontSize: '3.5rem', marginBottom: '1rem', color: 'white' }}>{event.title}</h1>
            <div style={{ display: 'flex', gap: '2.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-main)', fontSize: '1.1rem' }}>
                <Calendar size={20} className="text-accent" /> {new Date(event.date).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-main)', fontSize: '1.1rem' }}>
                <Clock size={20} className="text-accent" /> {event.time}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-main)', fontSize: '1.1rem' }}>
                <MapPin size={20} className="text-accent" /> {event.venue}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Tabs Navigation */}
      <div className="glass" style={{ borderRadius: 'var(--radius-lg)', padding: '0.5rem', display: 'flex', gap: '0.5rem', marginBottom: '3rem', position: 'sticky', top: '1.5rem', zIndex: 50 }}>
        {[
          { id: 'guests', label: 'Guest List', icon: Users },
          { id: 'tasks', label: 'Operations & Tasks', icon: CheckSquare },
          { id: 'messages', label: 'Broadcast Hub', icon: MessageSquare }
        ].map(tab => (
          <button 
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{ 
              flex: 1,
              padding: '1rem',
              borderRadius: 'var(--radius-md)',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.75rem',
              background: activeTab === tab.id ? 'var(--primary)' : 'transparent',
              color: activeTab === tab.id ? 'var(--text-dark)' : 'var(--text-muted)',
              fontWeight: 600,
              fontSize: '0.95rem',
              transition: 'all var(--transition-normal)'
            }}
          >
            <tab.icon size={20} /> {tab.label}
          </button>
        ))}
      </div>

      {/* Content Area */}
      <main style={{ minHeight: '60vh' }}>
        {activeTab === 'guests' && (
          <div className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '2.5rem', alignItems: 'start' }}>
            <div className="glass-card" style={{ padding: '2.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
                <h3 style={{ margin: 0, fontSize: '1.75rem' }}>Confimed <span className="text-accent">Guest List</span></h3>
                <div style={{ background: 'rgba(59, 130, 246, 0.1)', color: 'var(--accent)', padding: '0.5rem 1rem', borderRadius: 'var(--radius-md)', fontWeight: 600 }}>
                  {guests.length} GUESTS
                </div>
              </div>

              {guests.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '4rem 0' }}>
                  <Users size={48} style={{ color: 'var(--border-medium)', marginBottom: '1.5rem' }} />
                  <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>No guests have been registered for this event yet.</p>
                </div>
              ) : (
                <div style={{ display: 'grid', gap: '1rem' }}>
                  {guests.map(g => (
                    <div key={g._id} className="glass" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.25rem 1.75rem', borderRadius: 'var(--radius-lg)' }}>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '1.1rem', marginBottom: '0.25rem' }}>{g.name}</div>
                        <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{g.email}</div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                        <div style={{ 
                          fontSize: '0.8rem', padding: '0.4rem 1rem', borderRadius: '100px', fontWeight: 700, letterSpacing: '0.05em',
                          background: g.rsvpStatus === 'Accepted' ? 'rgba(16, 185, 129, 0.1)' : g.rsvpStatus === 'Declined' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                          color: g.rsvpStatus === 'Accepted' ? 'var(--success)' : g.rsvpStatus === 'Declined' ? 'var(--danger)' : 'var(--warning)',
                          border: `1px solid ${g.rsvpStatus === 'Accepted' ? 'rgba(16, 185, 129, 0.2)' : g.rsvpStatus === 'Declined' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(245, 158, 11, 0.2)'}`
                        }}>
                          {g.rsvpStatus.toUpperCase()}
                        </div>
                        <select 
                          value={g.rsvpStatus}
                          onChange={(e) => updateGuestStatus(g._id, e.target.value)}
                          className="input-field"
                          style={{ width: 'auto', padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
                        >
                          <option value="Pending" style={{ background: '#121212' }}>Pending</option>
                          <option value="Accepted" style={{ background: '#121212' }}>Accepted</option>
                          <option value="Declined" style={{ background: '#121212' }}>Declined</option>
                        </select>
                        <button className="btn btn-ghost" style={{ padding: '0.5rem', color: 'var(--danger)', borderColor: 'transparent' }} onClick={() => deleteGuestData(g._id)}>
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <aside style={{ display: 'grid', gap: '2rem' }}>
              <div className="glass-card" style={{ padding: '2rem' }}>
                <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem' }}>Add Individual Guest</h3>
                <form onSubmit={handleAddGuest} style={{ display: 'grid', gap: '1.25rem' }}>
                  <div>
                    <label className="label">FULL NAME</label>
                    <input required type="text" className="input-field" placeholder="e.g. Sarah Miller" value={newGuestName} onChange={e => setNewGuestName(e.target.value)} />
                  </div>
                  <div>
                    <label className="label">EMAIL ADDRESS</label>
                    <input required type="email" className="input-field" placeholder="e.g. sarah@example.com" value={newGuestEmail} onChange={e => setNewGuestEmail(e.target.value)} />
                  </div>
                  <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>Register Guest</button>
                </form>
              </div>

              <div className="glass-card" style={{ padding: '2rem', border: '1px dashed var(--border-medium)', background: 'transparent' }}>
                <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem' }}>Bulk Import</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem', lineHeight: 1.5 }}>
                  Import your guest list instantly from an Excel or CSV file. Ensure columns are labeled 'Name' and 'Email'.
                </p>
                <input 
                   type="file" 
                   accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel" 
                   style={{ display: 'none' }} 
                   ref={fileInputRef} 
                   onChange={handleFileUpload} 
                />
                <button 
                   onClick={() => fileInputRef.current?.click()} 
                   className="btn btn-ghost" 
                   style={{ width: '100%', display: 'flex', justifyContent: 'center', gap: '0.75rem', borderColor: 'var(--accent)', color: 'var(--accent)' }}
                >
                    <Upload size={18} /> Upload Data Source
                </button>
              </div>
            </aside>
          </div>
        )}

        {activeTab === 'tasks' && (
          <div className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '2.5rem', alignItems: 'start' }}>
            <div className="glass-card" style={{ padding: '2.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
                <h3 style={{ margin: 0, fontSize: '1.75rem' }}>Operational <span className="text-accent">Milestones</span></h3>
                <div style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)', padding: '0.5rem 1rem', borderRadius: 'var(--radius-md)', fontWeight: 600 }}>
                  {tasks.filter(t => t.status === 'Completed').length} / {tasks.length} DONE
                </div>
              </div>
              
              {tasks.length > 0 && (
                <div style={{ width: '100%', height: '8px', background: 'var(--border-light)', borderRadius: '100px', marginBottom: '3rem', overflow: 'hidden' }}>
                  <div style={{ 
                    height: '100%', background: 'var(--success)', 
                    width: `${(tasks.filter(t => t.status === 'Completed').length / tasks.length) * 100}%`,
                    transition: 'width 0.8s cubic-bezier(0.4, 0, 0.2, 1)',
                    boxShadow: '0 0 15px rgba(16, 185, 129, 0.3)'
                  }}></div>
                </div>
              )}

              {tasks.length === 0 ? (
                 <div style={{ textAlign: 'center', padding: '4rem 0' }}>
                   <CheckSquare size={48} style={{ color: 'var(--border-medium)', marginBottom: '1.5rem' }} />
                   <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>No tasks assigned for this event yet.</p>
                 </div>
              ) : (
                <div style={{ display: 'grid', gap: '1.25rem' }}>
                  {tasks.map(t => (
                    <div key={t._id} className="glass" style={{ display: 'flex', flexDirection: 'column', padding: '1.5rem', borderRadius: 'var(--radius-lg)', borderLeft: t.deadline && new Date(t.deadline) < new Date() && t.status !== 'Completed' ? '4px solid var(--danger)' : '1px solid var(--border-light)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                        <button 
                          onClick={() => toggleTask(t._id, t.status)}
                          style={{ 
                            width: '28px', height: '28px', borderRadius: '8px', border: `2px solid ${t.status === 'Completed' ? 'var(--success)' : 'var(--border-medium)'}`,
                            background: t.status === 'Completed' ? 'var(--success)' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center',
                            cursor: 'pointer', color: 'var(--text-dark)', transition: 'all 0.2s'
                          }}
                        >
                          {t.status === 'Completed' && <Check size={18} weight="bold" />}
                        </button>
                        <div style={{ flex: 1 }}>
                          <div style={{ 
                            fontSize: '1.1rem', fontWeight: 600, 
                            textDecoration: t.status === 'Completed' ? 'line-through' : 'none', 
                            color: t.status === 'Completed' ? 'var(--text-muted)' : 'var(--text-main)',
                            marginBottom: '0.25rem'
                          }}>
                            {t.title}
                          </div>
                          {t.deadline && t.status !== 'Completed' && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: new Date(t.deadline) < new Date() ? 'var(--danger)' : 'var(--text-muted)' }}>
                              <Clock size={14} /> DUE {new Date(t.deadline).toLocaleDateString().toUpperCase()}
                            </div>
                          )}
                        </div>
                        <button className="btn btn-ghost" onClick={() => deleteTaskData(t._id)} style={{ padding: '0.5rem', color: 'var(--danger)', borderColor: 'transparent' }}><Trash2 size={18}/></button>
                      </div>

                      {(t.assignedPersonName || t.contactDetails || t.budget > 0) && (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1.5rem', paddingLeft: '3.25rem', marginTop: '1.25rem', borderTop: '1px solid var(--border-light)', paddingTop: '1rem' }}>
                          {t.assignedPersonName && (
                            <div style={{ fontSize: '0.85rem' }}>
                              <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: 700, marginBottom: '0.25rem' }}>ASSIGNED VENDOR</div>
                              <div style={{ color: 'var(--text-main)' }}>{t.assignedPersonName}</div>
                            </div>
                          )}
                          {t.contactDetails && (
                            <div style={{ fontSize: '0.85rem' }}>
                              <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: 700, marginBottom: '0.25rem' }}>CONTACT</div>
                              <div style={{ color: 'var(--text-main)' }}>{t.contactDetails}</div>
                            </div>
                          )}
                          {t.budget > 0 && (
                            <div style={{ fontSize: '0.85rem' }}>
                              <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: 700, marginBottom: '0.25rem' }}>BUDGET ALLOCATED</div>
                              <div style={{ color: 'var(--success)', fontWeight: 600 }}>${t.budget.toLocaleString()}</div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <aside>
              <div className="glass-card" style={{ padding: '2rem', position: 'sticky', top: '7.5rem' }}>
                <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem' }}>New Strategic Task</h3>
                <form onSubmit={handleAddTask} style={{ display: 'grid', gap: '1.25rem' }}>
                  <div>
                    <label className="label">TASK TITLE</label>
                    <input required type="text" className="input-field" placeholder="e.g. Finalize Catering Contract" value={newTaskTitle} onChange={e => setNewTaskTitle(e.target.value)} />
                  </div>
                  <div>
                    <label className="label">VENDOR / RESPONSIBLE PARTY</label>
                    <input type="text" className="input-field" placeholder="e.g. Elite Catering Co." value={newTaskPerson} onChange={e => setNewTaskPerson(e.target.value)} />
                  </div>
                  <div>
                    <label className="label">BUDGET ESTIMATE ($)</label>
                    <input type="number" min="0" className="input-field" placeholder="0.00" value={newTaskBudget} onChange={e => setNewTaskBudget(e.target.value)} />
                  </div>
                  <div>
                    <label className="label">TARGET DEADLINE</label>
                    <input type="date" className="input-field" value={newTaskDeadline} onChange={e => setNewTaskDeadline(e.target.value)} />
                  </div>
                  <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>Deploy Task</button>
                </form>
              </div>
            </aside>
          </div>
        )}

        {activeTab === 'messages' && (
          <div className="animate-fade-in glass-card" style={{ padding: '4rem 3rem', textAlign: 'center', maxWidth: '700px', margin: '0 auto' }}>
            <div style={{ width: '100px', height: '100px', borderRadius: '32px', background: 'rgba(59, 130, 246, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 2.5rem', color: 'var(--accent)', border: '1px solid var(--border-accent)' }}>
              <MessageSquare size={48} />
            </div>
            <h2 style={{ marginBottom: '1rem', fontSize: '2.25rem' }}>Crisis & <span className="text-accent">Broadcast Hub</span></h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '3rem', fontSize: '1.1rem', lineHeight: 1.6 }}>
               Communicate critical updates to all {guests.length} registered guests instantly. Professional notifications for professional events.
            </p>
            
            <div style={{ textAlign: 'left', marginBottom: '2.5rem' }}>
               <label className="label">BROADCAST MESSAGE CONTENT</label>
               <textarea 
                  className="input-field" 
                  rows={5} 
                  placeholder="e.g. Important: The gala start time has been moved to 7:00 PM due to weather updates. Please arrive 15 minutes early."
                  value={customMessage}
                  onChange={e => setCustomMessage(e.target.value)}
                  disabled={msgStatus !== ''}
                  style={{ fontSize: '1.1rem', padding: '1.25rem' }}
               />
            </div>

            {msgStatus === 'sending' ? (
               <div className="glass" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem', color: 'var(--accent)', fontWeight: 600 }}>
                 <div style={{ width: '20px', height: '20px', border: '3px solid var(--accent)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                 TRANSMITTING TO GUEST LIST...
                 <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
               </div>
            ) : msgStatus === 'sent' ? (
               <div className="glass" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem', color: 'var(--success)', fontWeight: 600, border: '1px solid rgba(16, 185, 129, 0.3)' }}>
                 <Check size={24} /> BROADCAST SUCCESSFUL
               </div>
            ) : (
               <button 
                  className="btn btn-accent" 
                  onClick={handleSendMessage}
                  disabled={guests.length === 0 || !customMessage}
                  style={{ width: '100%', padding: '1.25rem', fontSize: '1.1rem' }}
               >
                  Transmit to {guests.length} Confirmed Guests
               </button>
            )}

            {guests.length === 0 && (
              <p style={{ color: 'var(--danger)', fontSize: '0.95rem', marginTop: '1.5rem', fontWeight: 500 }}>
                Transmission failed: No registered guests found in the database.
              </p>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
