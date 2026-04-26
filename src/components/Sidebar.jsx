import { Link, useLocation } from 'react-router-dom';
import { Home, Calendar, LogOut } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

export default function Sidebar() {
  const location = useLocation();
  const { logout, user } = useAppContext();

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: Home },
    { name: 'Events', path: '/events', icon: Calendar },
  ];

  return (
    <aside style={{
      width: '220px',
      padding: '2rem 1.25rem',
      display: 'flex',
      flexDirection: 'column',
      borderRight: '1px solid var(--border-light)',
      flexShrink: 0
    }}>
      {/* Logo */}
      <div style={{ marginBottom: '2.5rem', paddingLeft: '0.5rem' }}>
        <span style={{ fontSize: '1.1rem', fontWeight: 600, letterSpacing: '-0.5px' }}>Luxar Events</span>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
        {navItems.map(item => {
          const isActive = location.pathname.startsWith(item.path);
          return (
            <Link
              key={item.name}
              to={item.path}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.6rem 0.75rem',
                borderRadius: 'var(--radius-md)',
                color: isActive ? 'var(--text-main)' : 'var(--text-muted)',
                background: isActive ? 'var(--bg-surface-hover)' : 'transparent',
                fontSize: '0.9rem',
                fontWeight: isActive ? 500 : 400,
                transition: 'all var(--transition-fast)',
                textDecoration: 'none'
              }}
            >
              <item.icon size={16} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* User + Logout */}
      <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '1.25rem' }}>
        {user && (
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.75rem', paddingLeft: '0.5rem' }}>
            {user.name}
          </div>
        )}
        <button
          onClick={logout}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            width: '100%',
            padding: '0.6rem 0.75rem',
            borderRadius: 'var(--radius-md)',
            background: 'transparent',
            border: 'none',
            color: 'var(--text-muted)',
            fontSize: '0.9rem',
            cursor: 'pointer',
            transition: 'all var(--transition-fast)',
            fontFamily: 'inherit'
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--bg-surface-hover)'; e.currentTarget.style.color = 'var(--text-main)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-muted)'; }}
        >
          <LogOut size={16} />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
