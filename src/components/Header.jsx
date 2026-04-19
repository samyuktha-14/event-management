import { useState, useEffect } from 'react';
import { Bell, Search } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import API from '../services/api';
import socket from '../services/socket';

export default function Header() {
  const { user } = useAppContext();
  const [notifications, setNotifications] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    // Fetch initial notifications if user logged in
    if (user) {
        API.get('/notifications').then(res => setNotifications(res.data)).catch(console.error);
    }
  }, [user]);

  useEffect(() => {
      // Listen to new socket notifications
      const handleNewNotification = (data) => {
          // If the notification targets this user, add it
          if (!data.userId || (user && data.userId === user._id)) {
             setNotifications(prev => [{ _id: Date.now(), message: data.message, read: false }, ...prev]);
          }
      };

      socket.on('notification', handleNewNotification);

      return () => {
          socket.off('notification', handleNewNotification);
      };
  }, [user]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const markRead = async (id) => {
      try {
          await API.put(`/notifications/${id}/read`);
          setNotifications(prev => prev.map(n => n._id === id ? { ...n, read: true } : n));
      } catch (err) {
          console.error(err);
      }
  };

  return (
    <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
      <div style={{ position: 'relative', width: '300px' }}>
        <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
        <input 
          type="text" 
          placeholder="Search events..." 
          className="input-field" 
          style={{ paddingLeft: '2.5rem', background: 'rgba(255, 255, 255, 0.03)', borderRadius: 'var(--radius-xl)' }}
        />
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
        <div style={{ position: 'relative' }}>
            <button 
                className="btn-ghost" 
                onClick={() => {
                    setShowDropdown(!showDropdown);
                    if (!showDropdown && user) {
                        API.get('/notifications').then(res => setNotifications(res.data)).catch(console.error);
                    }
                }}
                style={{ border: 'none', padding: '0.5rem', borderRadius: '50%', color: 'var(--text-main)', cursor: 'pointer', background: 'rgba(255,255,255,0.05)' }}
            >
            <Bell size={20} />
            {unreadCount > 0 && (
                <span style={{ position: 'absolute', top: '0px', right: '0px', width: '10px', height: '10px', background: 'var(--danger)', borderRadius: '50%' }}></span>
            )}
            </button>
            {showDropdown && (
                <div className="glass-panel animate-fade-in" style={{ position: 'absolute', top: '3rem', right: '0', width: '300px', padding: '1rem', zIndex: 100 }}>
                    <h4 style={{ marginBottom: '1rem' }}>Notifications</h4>
                    {notifications.length === 0 ? (
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No new notifications.</p>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '300px', overflowY: 'auto' }}>
                            {notifications.map(n => (
                                <div key={n._id} onClick={() => markRead(n._id)} style={{ padding: '0.75rem', fontSize: '0.85rem', cursor: 'pointer', background: n.read ? 'transparent' : 'rgba(255,255,255,0.05)', borderRadius: 'var(--radius-sm)' }}>
                                    {n.message}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>{user?.name}</div>
             <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{user?.role || 'Organizer'}</div>
          </div>
          <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
            {user?.name?.charAt(0) || 'U'}
          </div>
        </div>
      </div>
    </header>
  );
}
