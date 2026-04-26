import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Calendar, MapPin, Check, X, Clock } from 'lucide-react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

export default function InvitePage() {
    const { token } = useParams();
    const [guest, setGuest] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [status, setStatus] = useState(''); // 'submitting', 'success'

    useEffect(() => {
        const fetchInvite = async () => {
            try {
                const { data } = await axios.get(`${API_URL}/guests/invite/${token}`);
                setGuest(data);
            } catch (err) {
                setError(err.response?.data?.message || 'Invalid or expired invitation link.');
            } finally {
                setLoading(false);
            }
        };
        fetchInvite();
    }, [token]);

    const handleRSVP = async (response) => {
        setStatus('submitting');
        try {
            await axios.put(`${API_URL}/guests/rsvp/${token}`, { status: response });
            setStatus('success');
            setGuest(prev => ({ ...prev, rsvpStatus: response }));
        } catch (err) {
            alert(err.response?.data?.message || 'Error updating RSVP');
            setStatus('');
        }
    };

    if (loading) {
        return (
            <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-base)', color: 'var(--text-main)' }}>
                <div style={{ textAlign: 'center' }}>
                    <div style={{ width: '40px', height: '40px', border: '3px solid var(--border-light)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 1rem' }}></div>
                    <p>Loading your invitation...</p>
                    <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-base)', color: 'var(--text-main)', padding: '1rem' }}>
                <div className="glass-panel" style={{ maxWidth: '400px', width: '100%', padding: '3rem 2rem', textAlign: 'center' }}>
                    <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(239, 68, 68, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
                        <X size={32} color="var(--danger)" />
                    </div>
                    <h2 style={{ marginBottom: '1rem' }}>Oops!</h2>
                    <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>{error}</p>
                    <a href="/" style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: 600 }}>Go to Homepage</a>
                </div>
            </div>
        );
    }

    const { eventId: event } = guest;

    return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-base)', color: 'var(--text-main)', padding: '2rem 1rem' }}>
            <div className="glass-panel animate-fade-in" style={{ maxWidth: '600px', width: '100%', overflow: 'hidden' }}>
                <div style={{ height: '120px', background: 'linear-gradient(135deg, var(--primary), var(--secondary))', position: 'relative' }}>
                    <div style={{ position: 'absolute', bottom: '-40px', left: '50%', transform: 'translateX(-50%)', width: '80px', height: '80px', borderRadius: '50%', background: 'var(--bg-base)', border: '4px solid var(--bg-base)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 20px rgba(0,0,0,0.3)' }}>
                        <Calendar size={32} color="var(--primary)" />
                    </div>
                </div>

                <div style={{ padding: '3.5rem 2rem 3rem', textAlign: 'center' }}>
                    <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Hello, {guest.name}!</h1>
                    <p style={{ color: 'var(--text-muted)', marginBottom: '2.5rem' }}>You're cordially invited to attend</p>

                    <div style={{ marginBottom: '3rem' }}>
                        <h2 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '1.5rem', background: 'linear-gradient(90deg, #fff, #aaa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                            {event.title}
                        </h2>
                        
                        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '2rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-main)' }}>
                                <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Clock size={18} color="var(--primary)" />
                                </div>
                                <div style={{ textAlign: 'left' }}>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>When</div>
                                    <div style={{ fontWeight: 600 }}>{new Date(event.date).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</div>
                                    <div style={{ fontSize: '0.85rem' }}>at {event.time}</div>
                                </div>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-main)' }}>
                                <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <MapPin size={18} color="var(--secondary)" />
                                </div>
                                <div style={{ textAlign: 'left' }}>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Where</div>
                                    <div style={{ fontWeight: 600 }}>{event.venue}</div>
                                    <div style={{ fontSize: '0.85rem' }}>{event.type}</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {status === 'success' ? (
                        <div className="animate-fade-in" style={{ padding: '2rem', borderRadius: 'var(--radius-lg)', background: guest.rsvpStatus === 'Accepted' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)', border: `1px solid ${guest.rsvpStatus === 'Accepted' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)'}` }}>
                            <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: guest.rsvpStatus === 'Accepted' ? 'var(--success)' : 'var(--danger)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem', color: '#fff' }}>
                                {guest.rsvpStatus === 'Accepted' ? <Check size={24} /> : <X size={24} />}
                            </div>
                            <h3 style={{ marginBottom: '0.5rem' }}>{guest.rsvpStatus === 'Accepted' ? "You're going!" : "Response recorded"}</h3>
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                                {guest.rsvpStatus === 'Accepted' 
                                    ? "We've added you to the guest list. See you there!" 
                                    : "We're sorry you can't make it. Thanks for letting us know."}
                            </p>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <p style={{ fontWeight: 500, marginBottom: '0.5rem' }}>Will you be attending?</p>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <button 
                                    className="btn btn-primary" 
                                    onClick={() => handleRSVP('Accepted')}
                                    disabled={status === 'submitting'}
                                    style={{ padding: '1rem', fontSize: '1.1rem', background: 'linear-gradient(135deg, #10b981, #059669)', border: 'none' }}
                                >
                                    {status === 'submitting' ? '...' : 'Yes, I\'ll be there'}
                                </button>
                                <button 
                                    className="btn btn-ghost" 
                                    onClick={() => handleRSVP('Declined')}
                                    disabled={status === 'submitting'}
                                    style={{ padding: '1rem', fontSize: '1.1rem', border: '1px solid var(--border-light)' }}
                                >
                                    {status === 'submitting' ? '...' : 'Sorry, can\'t make it'}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
