import { createContext, useContext, useState, useEffect } from 'react';
import API from '../services/api';
import socket from '../services/socket';

const AppContext = createContext();

export function AppProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);

  // When user changes, update local storage and socket connection
  useEffect(() => {
    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
      // Optionally connect socket here if you want authenticated sockets
      if(!socket.connected) socket.connect();
    } else {
      localStorage.removeItem('user');
      localStorage.removeItem('token');
      if(socket.connected) socket.disconnect();
    }
  }, [user]);

  // Auth methods
  const login = async (email, password) => {
    const { data } = await API.post('/auth/login', { email, password });
    localStorage.setItem('token', data.token);
    setUser(data);
    return data;
  };

  const register = async (name, email, password) => {
    const { data } = await API.post('/auth/register', { name, email, password });
    localStorage.setItem('token', data.token);
    setUser(data);
    return data;
  };

  const logout = () => {
    setUser(null);
  };

  // Event methods
  const getEvents = async () => {
    setLoading(true);
    try {
      const { data } = await API.get('/events');
      setEvents(data);
      return data;
    } catch(err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const addEvent = async (eventData) => {
    const { data } = await API.post('/events', eventData);
    setEvents(prev => [...prev, data]);
    return data;
  };

  const updateEvent = async (id, eventData) => {
    const { data } = await API.put(`/events/${id}`, eventData);
    setEvents(prev => prev.map(e => e._id === id ? data : e));
    return data;
  };

  const deleteEvent = async (id) => {
    await API.delete(`/events/${id}`);
    setEvents(prev => prev.filter(e => e._id !== id));
  };

  const value = {
    user, login, register, logout,
    events, getEvents, addEvent, updateEvent, deleteEvent,
    loading
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useAppContext = () => useContext(AppContext);
