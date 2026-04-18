import { Bell, Search } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

export default function Header() {
  const { user } = useAppContext();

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
        <button className="btn-ghost" style={{ border: 'none', padding: '0.5rem', borderRadius: '50%', color: 'var(--text-main)', cursor: 'pointer', background: 'rgba(255,255,255,0.05)' }}>
          <Bell size={20} />
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>{user?.name}</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Organizer</div>
          </div>
          <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
            {user?.name?.charAt(0)}
          </div>
        </div>
      </div>
    </header>
  );
}
