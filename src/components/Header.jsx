import { useState, useEffect } from 'react';
import { Bell } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import API from '../services/api';
import socket from '../services/socket';

export default function Header() {
  const { user } = useAppContext();
  const [notifications, setNotifications] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    if (user) {
      API.get('/notifications').then(res => setNotifications(res.data)).catch(console.error);
    }
  }, [user]);

  useEffect(() => {
    const handleNewNotification = (data) => {
      if (!data.userId || (user && data.userId === user._id)) {
        setNotifications(prev => [{ _id: Date.now(), message: data.message, read: false }, ...prev]);
      }
    };
    socket.on('notification', handleNewNotification);
    return () => { socket.off('notification', handleNewNotification); };
  }, [user]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const markRead = async (id) => {
    try {
      await API.put(`/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, read: true } : n));
    } catch (err) { console.error(err); }
  };

  return (
    <header style={{
      display: 'flex',
      justifyContent: 'flex-end',
      alignItems: 'center',
      marginBottom: '2rem',
      gap: '1rem'
    }}>
      {/* Notification Bell */}
      <div style={{ position: 'relative' }}>
        <button
          onClick={() => {
            setShowDropdown(!showDropdown);
            if (!showDropdown && user) {
              API.get('/notifications').then(res => setNotifications(res.data)).catch(console.error);
            }
          }}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '36px',
            height: '36px',
            borderRadius: 'var(--radius-md)',
            background: 'transparent',
            border: '1px solid var(--border-light)',
            color: 'var(--text-muted)',
            cursor: 'pointer',
            position: 'relative',
            transition: 'all var(--transition-fast)'
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--bg-surface-hover)'; e.currentTarget.style.color = 'var(--text-main)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-muted)'; }}
        >
          <Bell size={16} />
          {unreadCount > 0 && (
            <span style={{
              position: 'absolute',
              top: '6px',
              right: '6px',
              width: '6px',
              height: '6px',
              background: 'var(--danger)',
              borderRadius: '50%'
            }} />
          )}
        </button>

        {showDropdown && (
          <div className="glass-panel animate-fade-in" style={{
            position: 'absolute',
            top: '2.75rem',
            right: 0,
            width: '280px',
            padding: '1rem',
            zIndex: 100
          }}>
            <h4 style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-muted)', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Notifications
            </h4>
            {notifications.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>All caught up.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', maxHeight: '280px', overflowY: 'auto' }}>
                {notifications.map(n => (
                  <div
                    key={n._id}
                    onClick={() => markRead(n._id)}
                    style={{
                      padding: '0.6rem 0.75rem',
                      fontSize: '0.85rem',
                      cursor: 'pointer',
                      background: n.read ? 'transparent' : 'var(--bg-surface-hover)',
                      borderRadius: 'var(--radius-sm)',
                      color: n.read ? 'var(--text-muted)' : 'var(--text-main)',
                      transition: 'background var(--transition-fast)'
                    }}
                  >
                    {n.message}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* User info */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
        <div style={{
          width: '32px',
          height: '32px',
          borderRadius: '50%',
          background: 'var(--bg-surface-hover)',
          border: '1px solid var(--border-medium)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '0.8rem',
          fontWeight: 500,
          color: 'var(--text-main)'
        }}>
          {user?.name?.charAt(0) || 'U'}
        </div>
        <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{user?.name}</span>
      </div>
    </header>
  );
}
