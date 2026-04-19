import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Users, CheckSquare, Send, MessageSquare, Plus, Trash2, Check, Clock, Upload } from 'lucide-react';
import API from '../services/api';
import socket from '../services/socket';
import * as XLSX from 'xlsx';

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
  const [inviteStatus, setInviteStatus] = useState('');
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
    
    // Enable live socket updates for this event
    if(socket && socket.connected) {
        socket.emit('join_event', id);
    }
  }, [id]);

  if (loading) return <div style={{ padding: '2rem' }}>Loading Event Details...</div>;
  if (!event) return <div style={{ padding: '2rem' }}>Event not found. <Link to="/events" style={{ color: 'var(--primary)' }}>Go back</Link></div>;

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
            
            // Map the parsed JSON to { name, email } format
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
        e.target.value = null; // Clear input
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
      guests.forEach(async (g) => {
        if (g.rsvpStatus === 'Pending') {
          const newStatus = Math.random() > 0.3 ? 'Accepted' : 'Declined';
          await updateGuestStatus(g._id, newStatus);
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
          <h1 style={{ marginBottom: '0.5rem' }}>{event.title}</h1>
          <p style={{ color: 'var(--text-muted)' }}>{new Date(event.date).toLocaleDateString()} @ {event.time} • {event.venue}</p>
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
              <h3 style={{ marginBottom: '1.5rem' }}>Guests ({guests.length})</h3>
              {guests.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem 0' }}>No guests added yet.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {guests.map(g => (
                    <div key={g._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: 'rgba(255,255,255,0.02)', borderRadius: 'var(--radius-md)' }}>
                      <div>
                        <div style={{ fontWeight: 500 }}>{g.name}</div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{g.email}</div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <span style={{ 
                          fontSize: '0.8rem', padding: '0.2rem 0.6rem', borderRadius: 'var(--radius-xl)', fontWeight: 600,
                          background: g.rsvpStatus === 'Accepted' ? 'rgba(16, 185, 129, 0.15)' : g.rsvpStatus === 'Declined' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                          color: g.rsvpStatus === 'Accepted' ? 'var(--success)' : g.rsvpStatus === 'Declined' ? 'var(--danger)' : 'var(--warning)'
                        }}>
                          {g.rsvpStatus}
                        </span>
                        <select 
                          value={g.rsvpStatus}
                          onChange={(e) => updateGuestStatus(g._id, e.target.value)}
                          style={{ background: 'transparent', border: '1px solid var(--border-light)', color: 'var(--text-main)', borderRadius: 'var(--radius-sm)', padding: '0.2rem' }}
                        >
                          <option value="Pending" style={{ color: '#000' }}>Pending</option>
                          <option value="Accepted" style={{ color: '#000' }}>Accepted</option>
                          <option value="Declined" style={{ color: '#000' }}>Declined</option>
                        </select>
                        <button className="btn-ghost" style={{ padding: '0.4rem', border: 'none', color: 'var(--danger)' }} onClick={() => deleteGuestData(g._id)}>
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
                <button type="submit" className="btn btn-primary" style={{ width: '100%', marginBottom: '1rem' }}>Add Guest Manually</button>
              </form>
              
              <div style={{ textAlign: 'center', margin: '1.5rem 0', position: 'relative' }}>
                <div style={{ borderTop: '1px solid var(--border-light)', position: 'absolute', top: '50%', left: 0, right: 0 }}></div>
                <span style={{ background: 'var(--bg-base)', padding: '0 0.5rem', color: 'var(--text-muted)', fontSize: '0.85rem', position: 'relative' }}>OR BULK UPLOAD</span>
              </div>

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
                 style={{ width: '100%', display: 'flex', justifyContent: 'center', gap: '0.5rem', border: '1px dashed var(--primary)' }}
              >
                  <Upload size={16} /> Import Excel / CSV
              </button>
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
                  {tasks.filter(t => t.status === 'Completed').length} / {tasks.length} Completed
                </span>
              </div>
              
              {/* Progress bar */}
              {tasks.length > 0 && (
                <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px', marginBottom: '1.5rem', overflow: 'hidden' }}>
                  <div style={{ 
                    height: '100%', background: 'linear-gradient(90deg, var(--primary), var(--secondary))', 
                    width: `${(tasks.filter(t => t.status === 'Completed').length / tasks.length) * 100}%`,
                    transition: 'width var(--transition-normal)'
                  }}></div>
                </div>
              )}

              {tasks.length === 0 ? (
                 <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem 0' }}>No tasks added yet.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {tasks.map(t => (
                    <div key={t._id} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', padding: '1rem', background: 'rgba(255,255,255,0.02)', borderRadius: 'var(--radius-md)', borderLeft: t.deadline && new Date(t.deadline) < new Date() && t.status !== 'Completed' ? '3px solid var(--danger)' : 'none' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <button 
                          onClick={() => toggleTask(t._id, t.status)}
                          style={{ 
                            width: '24px', height: '24px', borderRadius: '50%', border: `2px solid ${t.status === 'Completed' ? 'var(--success)' : 'var(--border-light)'}`,
                            background: t.status === 'Completed' ? 'var(--success)' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center',
                            cursor: 'pointer', color: '#fff', transition: 'all 0.2s'
                          }}
                        >
                          {t.status === 'Completed' && <Check size={14} />}
                        </button>
                        <span style={{ flex: 1, textDecoration: t.status === 'Completed' ? 'line-through' : 'none', color: t.status === 'Completed' ? 'var(--text-muted)' : 'var(--text-main)', transition: 'color 0.2s', fontWeight: 500 }}>
                          {t.title}
                          {t.deadline && t.status !== 'Completed' && (
                            <span style={{ 
                                marginLeft: '1rem', fontSize: '0.75rem', padding: '0.2rem 0.5rem', borderRadius: 'var(--radius-sm)',
                                background: new Date(t.deadline) < new Date() ? 'rgba(239, 68, 68, 0.1)' : 'rgba(255, 255, 255, 0.05)',
                                color: new Date(t.deadline) < new Date() ? 'var(--danger)' : 'var(--text-muted)'
                            }}>
                                Due: {new Date(t.deadline).toLocaleDateString()}
                            </span>
                          )}
                        </span>
                        <button className="btn-ghost" onClick={() => deleteTaskData(t._id)} style={{ padding: '0.2rem', color: 'var(--danger)'}}><Trash2 size={16}/></button>
                      </div>

                      {(t.assignedPersonName || t.contactDetails || t.budget > 0) && (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '0.5rem', paddingLeft: '3.5rem', marginTop: '0.25rem' }}>
                          {t.assignedPersonName && (
                            <div style={{ fontSize: '0.85rem' }}>
                              <strong style={{ color: 'var(--text-muted)' }}>Vendor:</strong> {t.assignedPersonName}
                            </div>
                          )}
                          {t.contactDetails && (
                            <div style={{ fontSize: '0.85rem' }}>
                              <strong style={{ color: 'var(--text-muted)' }}>Contact:</strong> {t.contactDetails}
                            </div>
                          )}
                          {t.budget > 0 && (
                            <div style={{ fontSize: '0.85rem' }}>
                              <strong style={{ color: 'var(--text-muted)' }}>Budget:</strong> ${t.budget}
                            </div>
                          )}
                        </div>
                      )}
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
                <div style={{ marginBottom: '1rem' }}>
                  <label className="label">Task Title</label>
                  <input required type="text" className="input-field" placeholder="e.g. Book catering service" value={newTaskTitle} onChange={e => setNewTaskTitle(e.target.value)} />
                </div>
                <div style={{ marginBottom: '1rem' }}>
                  <label className="label">Vendor/Person (Optional)</label>
                  <input type="text" className="input-field" placeholder="e.g. DJ Spark" value={newTaskPerson} onChange={e => setNewTaskPerson(e.target.value)} />
                </div>
                <div style={{ marginBottom: '1rem' }}>
                  <label className="label">Contact Detail (Optional)</label>
                  <input type="text" className="input-field" placeholder="Phone or Email" value={newTaskContact} onChange={e => setNewTaskContact(e.target.value)} />
                </div>
                <div style={{ marginBottom: '1rem' }}>
                  <label className="label">Budget ($) (Optional)</label>
                  <input type="number" min="0" step="1" className="input-field" placeholder="400" value={newTaskBudget} onChange={e => setNewTaskBudget(e.target.value)} />
                </div>
                <div style={{ marginBottom: '1.5rem' }}>
                  <label className="label">Deadline (Optional)</label>
                  <input 
                    type="date" 
                    min={new Date(new Date().getTime() - new Date().getTimezoneOffset() * 60000).toISOString().split('T')[0]}
                    className="input-field" 
                    value={newTaskDeadline} 
                    onChange={e => setNewTaskDeadline(e.target.value)} 
                  />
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
            Ready to notify your guests? This will simulate sending beautifully crafted email invitations to all {guests.filter(g => g.rsvpStatus === 'Pending').length} pending guests.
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
                disabled={guests.filter(g => g.rsvpStatus === 'Pending').length === 0}
                style={{ opacity: guests.filter(g => g.rsvpStatus === 'Pending').length === 0 ? 0.5 : 1 }}
             >
                Simulate Sending
             </button>
          )}
          
          {guests.filter(g => g.rsvpStatus === 'Pending').length === 0 && inviteStatus === '' && (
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
             Send a custom notification to all {guests.length} added guests. Use this for venue updates, reminders, or schedule changes.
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
                disabled={guests.length === 0 || !customMessage}
                style={{ opacity: (guests.length === 0 || !customMessage) ? 0.5 : 1, width: '100%' }}
             >
                Send to {guests.length} Guests
             </button>
          )}

          {guests.length === 0 && (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '1rem' }}>Add guests first to send messages.</p>
          )}
        </div>
      )}
    </div>
  );
}
