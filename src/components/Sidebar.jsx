import { Link, useLocation } from 'react-router-dom';
import { Home, Calendar, LogOut, Zap, LayoutDashboard, Settings, User } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

export default function Sidebar() {
  const location = useLocation();
  const { logout, user } = useAppContext();

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Events Portfolio', path: '/events', icon: Calendar },
  ];

  return (
    <aside style={{
      width: '280px',
      padding: '2.5rem 1.5rem',
      display: 'flex',
      flexDirection: 'column',
      background: 'rgba(10, 10, 10, 0.5)',
      backdropFilter: 'blur(20px)',
      borderRight: '1px solid var(--border-light)',
      flexShrink: 0,
      height: '100vh',
      position: 'sticky',
      top: 0
    }}>
      {/* Brand Logo */}
      <div style={{ marginBottom: '3.5rem', paddingLeft: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <div style={{ width: '32px', height: '32px', background: 'var(--accent)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow-glow)' }}>
          <Zap size={20} color="white" fill="white" />
        </div>
        <span style={{ fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-1px' }}>Luxar</span>
      </div>

      {/* Navigation */}
      <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.1em', marginBottom: '0.5rem', paddingLeft: '0.75rem' }}>
          MANAGEMENT
        </div>
        {navItems.map(item => {
          const isActive = location.pathname.startsWith(item.path);
          return (
            <Link
              key={item.name}
              to={item.path}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                padding: '0.875rem 1rem',
                borderRadius: 'var(--radius-md)',
                color: isActive ? 'var(--primary)' : 'var(--text-muted)',
                background: isActive ? 'rgba(59, 130, 246, 0.1)' : 'transparent',
                border: isActive ? '1px solid var(--border-accent)' : '1px solid transparent',
                fontSize: '1rem',
                fontWeight: isActive ? 600 : 500,
                transition: 'all var(--transition-normal)',
                textDecoration: 'none'
              }}
            >
              <item.icon size={20} className={isActive ? "text-accent" : ""} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* User Session */}
      <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '2rem' }}>
        {user && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem', paddingLeft: '0.5rem' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'linear-gradient(135deg, var(--accent), #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700 }}>
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div style={{ overflow: 'hidden' }}>
              <div style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-main)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.name}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Premium Planner</div>
            </div>
          </div>
        )}
        <button
          onClick={logout}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
            width: '100%',
            padding: '0.875rem 1rem',
            borderRadius: 'var(--radius-md)',
            background: 'rgba(239, 68, 68, 0.05)',
            border: '1px solid rgba(239, 68, 68, 0.1)',
            color: 'var(--danger)',
            fontSize: '1rem',
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'all var(--transition-normal)',
            fontFamily: 'inherit'
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(239, 68, 68, 0.05)'; }}
        >
          <LogOut size={20} />
          Sign Out
        </button>
      </div>
    </aside>
  );
}

