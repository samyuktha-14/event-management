import { Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { ArrowRight } from 'lucide-react';

export default function Landing() {
  const { user } = useAppContext();

  return (
    <div style={{ 
      minHeight: '100vh', 
      display: 'flex', 
      flexDirection: 'column', 
      background: 'var(--bg-base)',
      color: 'var(--text-main)',
      fontFamily: 'Inter, sans-serif'
    }}>
      {/* Minimal Navigation */}
      <nav style={{ 
        padding: '2rem 3rem', 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        borderBottom: '1px solid rgba(255,255,255,0.05)'
      }}>
        <div style={{ fontSize: '1.25rem', fontWeight: 600, letterSpacing: '-0.5px' }}>
          Luxar Events
        </div>
        <div>
          {user ? (
            <Link to="/dashboard" style={{
              color: 'var(--text-main)',
              textDecoration: 'none',
              fontWeight: 500,
              fontSize: '0.95rem'
            }}>
              Dashboard
            </Link>
          ) : (
            <Link to="/login" style={{
              color: 'var(--text-main)',
              textDecoration: 'none',
              fontWeight: 500,
              fontSize: '0.95rem'
            }}>
              Sign In
            </Link>
          )}
        </div>
      </nav>

      {/* Clean Hero Section */}
      <main style={{ 
        flex: 1, 
        display: 'flex', 
        flexDirection: 'column', 
        alignItems: 'center', 
        justifyContent: 'center', 
        padding: '0 2rem', 
        textAlign: 'center' 
      }}>
        <div className="animate-fade-in" style={{ maxWidth: '640px', width: '100%' }}>
          
          <h1 style={{ 
            fontSize: 'clamp(2.5rem, 5vw, 4rem)', 
            fontWeight: 500, 
            lineHeight: 1.1, 
            marginBottom: '1.5rem',
            letterSpacing: '-1px'
          }}>
            Event management, simplified.
          </h1>
          
          <p style={{ 
            fontSize: '1.1rem', 
            color: 'var(--text-muted)', 
            marginBottom: '3rem', 
            lineHeight: 1.6
          }}>
            A straightforward platform to create events, manage your guest lists, and track RSVPs in real time.
          </p>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            {user ? (
              <Link to="/dashboard" style={{ 
                background: '#fff',
                color: '#000',
                padding: '0.875rem 1.75rem', 
                borderRadius: '8px',
                fontSize: '1rem',
                fontWeight: 500,
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                transition: 'opacity 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.opacity = '0.9'}
              onMouseLeave={(e) => e.currentTarget.style.opacity = '1'}
              >
                Go to Dashboard <ArrowRight size={18} />
              </Link>
            ) : (
              <Link to="/login" style={{ 
                background: '#fff',
                color: '#000',
                padding: '0.875rem 1.75rem', 
                borderRadius: '8px',
                fontSize: '1rem',
                fontWeight: 500,
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                transition: 'opacity 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.opacity = '0.9'}
              onMouseLeave={(e) => e.currentTarget.style.opacity = '1'}
              >
                Get Started
              </Link>
            )}
          </div>
        </div>
      </main>
      
      {/* Simple Footer */}
      <footer style={{ 
        padding: '2rem', 
        textAlign: 'center', 
        color: 'var(--text-muted)',
        fontSize: '0.85rem'
      }}>
        © {new Date().getFullYear()} Luxar Events
      </footer>
    </div>
  );
}
