import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Events from './pages/Events';
import EventDetails from './pages/EventDetails';
import InvitePage from './pages/InvitePage';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import './index.css';

function AppLayout({ children }) {
  return (
    <div className="app-container glass-panel" style={{ margin: '1rem', minHeight: 'calc(100vh - 2rem)', borderRadius: 'var(--radius-xl)' }}>
      <Sidebar />
      <div className="main-content">
        <Header />
        <main className="animate-fade-in" style={{ flex: 1, marginTop: '2rem' }}>
          {children}
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<AppLayout><Dashboard /></AppLayout>} />
          <Route path="/events" element={<AppLayout><Events /></AppLayout>} />
          <Route path="/events/:id" element={<AppLayout><EventDetails /></AppLayout>} />
          <Route path="/invite/:token" element={<InvitePage />} />
        </Routes>
      </Router>
    </AppProvider>
  );
}

export default App;
