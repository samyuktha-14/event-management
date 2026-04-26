import { Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { ArrowRight, Calendar, Users, ShieldCheck, Zap } from 'lucide-react';

export default function Landing() {
  const { user } = useAppContext();

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--bg-base)',
      color: 'var(--text-main)',
      position: 'relative',
      overflowX: 'hidden'
    }}>
      {/* Dynamic Background Image with Overlay */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '100vh',
        backgroundImage: 'url("/images/corporate.png")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        zIndex: 0,
      }}>
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(to bottom, rgba(5,5,5,0.7) 0%, var(--bg-base) 100%)',
        }} />
      </div>

      {/* Floating Header */}
      <nav className="glass" style={{
        position: 'fixed',
        top: '1.5rem',
        left: '50%',
        transform: 'translateX(-50%)',
        width: 'calc(100% - 3rem)',
        maxWidth: '1200px',
        padding: '0.75rem 2rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderRadius: 'var(--radius-xl)',
        zIndex: 100,
      }}>
        <div style={{ fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-1px', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{ width: '32px', height: '32px', background: 'var(--accent)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Zap size={20} color="white" fill="white" />
          </div>
          Luxar
        </div>
        <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
          {user ? (
            <Link to="/dashboard" className="btn btn-primary" style={{ borderRadius: 'var(--radius-lg)' }}>
              Dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" style={{ fontWeight: 500, fontSize: '0.95rem' }}>Login</Link>
              <Link to="/login" className="btn btn-primary" style={{ borderRadius: 'var(--radius-lg)' }}>
                Get Started
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* Hero Content */}
      <main style={{ position: 'relative', zIndex: 1, paddingTop: '15vh' }}>
        <section style={{
          minHeight: '85vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '0 2rem',
          textAlign: 'center'
        }}>
          <div className="animate-blur-in" style={{ maxWidth: '900px' }}>
            <div style={{ 
              display: 'inline-flex', 
              alignItems: 'center', 
              gap: '0.5rem', 
              padding: '0.5rem 1rem', 
              background: 'rgba(59, 130, 246, 0.1)', 
              border: '1px solid var(--border-accent)', 
              borderRadius: '100px', 
              color: 'var(--accent)',
              fontSize: '0.85rem',
              fontWeight: 600,
              marginBottom: '2rem'
            }}>
              <Calendar size={14} /> NEW: DIGITAL RSVP TRACKING
            </div>
            
            <h1 className="text-gradient" style={{ marginBottom: '1.5rem' }}>
              Professional events,<br />seamlessly managed.
            </h1>

            <p style={{
              fontSize: '1.25rem',
              color: 'var(--text-muted)',
              marginBottom: '3rem',
              lineHeight: 1.6,
              maxWidth: '600px',
              margin: '0 auto 3rem'
            }}>
              The all-in-one platform for creators and planners to organize, track, and execute world-class events with ease.
            </p>

            <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center' }}>
              <Link to={user ? "/dashboard" : "/login"} className="btn btn-accent" style={{ padding: '1rem 2.5rem', fontSize: '1.1rem', borderRadius: 'var(--radius-lg)' }}>
                {user ? "Go to Dashboard" : "Start Planning Now"} <ArrowRight size={20} />
              </Link>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section style={{ padding: '8rem 2rem', maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '5rem' }}>
            <h2 style={{ marginBottom: '1rem' }}>Built for the modern planner</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>Everything you need to deliver an unforgettable experience.</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
            <div className="glass-card" style={{ padding: '2.5rem' }}>
              <div style={{ width: '48px', height: '48px', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem', color: 'var(--accent)' }}>
                <Users size={24} />
              </div>
              <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Guest Management</h3>
              <p style={{ color: 'var(--text-muted)', lineHeight: 1.6 }}>Import guests, manage VIP lists, and track attendance in real-time with our intuitive dashboard.</p>
            </div>

            <div className="glass-card" style={{ padding: '2.5rem' }}>
              <div style={{ width: '48px', height: '48px', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem', color: 'var(--success)' }}>
                <ShieldCheck size={24} />
              </div>
              <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Secure RSVPs</h3>
              <p style={{ color: 'var(--text-muted)', lineHeight: 1.6 }}>Personalized invitation tokens ensure your event remains private and secure from uninvited guests.</p>
            </div>

            <div className="glass-card" style={{ padding: '2.5rem' }}>
              <div style={{ width: '48px', height: '48px', background: 'rgba(245, 158, 11, 0.1)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem', color: 'var(--warning)' }}>
                <Calendar size={24} />
              </div>
              <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Task Tracking</h3>
              <p style={{ color: 'var(--text-muted)', lineHeight: 1.6 }}>Stay on top of every detail with integrated task management and deadline reminders.</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="glass" style={{
        padding: '4rem 2rem',
        textAlign: 'center',
        borderTop: '1px solid var(--border-light)',
        marginTop: '4rem'
      }}>
        <div style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '2rem' }}>Luxar</div>
        <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          © {new Date().getFullYear()} Luxar Event Management. All rights reserved.
        </div>
      </footer>
    </div>
  );
}

