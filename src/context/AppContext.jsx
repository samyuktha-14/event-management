import { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext();

export function AppProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });

  const [events, setEvents] = useState(() => {
    const saved = localStorage.getItem('events');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    if (user) localStorage.setItem('user', JSON.stringify(user));
    else localStorage.removeItem('user');
  }, [user]);

  useEffect(() => {
    localStorage.setItem('events', JSON.stringify(events));
  }, [events]);

  const login = (email, password) => {
    // Fake login
    setUser({ id: '1', name: 'Event Planner', email });
  };

  const logout = () => {
    setUser(null);
  };

  const addEvent = (event) => setEvents(prev => [...prev, { ...event, id: Date.now().toString(), guests: [], tasks: [] }]);
  const updateEvent = (id, data) => setEvents(prev => prev.map(e => e.id === id ? { ...e, ...data } : e));
  const deleteEvent = (id) => setEvents(prev => prev.filter(e => e.id !== id));

  const addGuest = (eventId, guest) => {
    setEvents(prev => prev.map(e => {
      if (e.id === eventId) {
        return { ...e, guests: [...e.guests, { ...guest, id: Date.now().toString(), status: 'Pending' }] };
      }
      return e;
    }));
  };
  
  const updateGuestStatus = (eventId, guestId, status) => {
    setEvents(prev => prev.map(e => {
      if (e.id === eventId) {
        return { ...e, guests: e.guests.map(g => g.id === guestId ? { ...g, status } : g) };
      }
      return e;
    }));
  };

  const deleteGuest = (eventId, guestId) => {
    setEvents(prev => prev.map(e => {
      if (e.id === eventId) return { ...e, guests: e.guests.filter(g => g.id !== guestId) };
      return e;
    }));
  };

  const addTask = (eventId, title) => {
    setEvents(prev => prev.map(e => {
      if (e.id === eventId) {
        return { ...e, tasks: [...e.tasks, { id: Date.now().toString(), title, completed: false }] };
      }
      return e;
    }));
  };

  const toggleTask = (eventId, taskId) => {
    setEvents(prev => prev.map(e => {
      if (e.id === eventId) {
        return { ...e, tasks: e.tasks.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t) };
      }
      return e;
    }));
  };

  const value = {
    user, login, logout,
    events, addEvent, updateEvent, deleteEvent,
    addGuest, updateGuestStatus, deleteGuest,
    addTask, toggleTask
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useAppContext = () => useContext(AppContext);
