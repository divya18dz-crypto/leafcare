import { useEffect, useState } from 'react';
import Navbar from './components/Navbar.jsx';
import LandingPage from './pages/LandingPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import { getSessionUser, logoutUser } from './lib/auth.js';

const VALID_ROUTES = new Set(['/', '/login', '/dashboard']);

function readPath() {
  const path = window.location.pathname;
  return VALID_ROUTES.has(path) ? path : '/';
}

export default function App() {
  const [route, setRoute] = useState(readPath);
  const [user, setUser] = useState(getSessionUser);

  useEffect(() => {
    const onPopState = () => setRoute(readPath());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = (nextRoute, { replace = false } = {}) => {
    if (window.location.pathname !== nextRoute) {
      if (replace) {
        window.history.replaceState({}, '', nextRoute);
      } else {
        window.history.pushState({}, '', nextRoute);
      }
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  // Redirect unauthenticated users away from /dashboard, and signed-in users away from /login
  useEffect(() => {
    if (route === '/dashboard' && !user) {
      navigate('/login', { replace: true });
    } else if (route === '/login' && user) {
      navigate('/dashboard', { replace: true });
    }
  }, [route, user]);

  const handleAuthenticated = (authenticatedUser) => {
    setUser(authenticatedUser);
    navigate('/dashboard', { replace: true });
  };

  const handleLogout = () => {
    logoutUser();
    setUser(null);
    navigate('/', { replace: true });
  };

  return (
    <div className="app-shell">
      <Navbar route={route} user={user} onNavigate={navigate} onLogout={handleLogout} />

      {route === '/' && <LandingPage user={user} onNavigate={navigate} />}
      {route === '/login' && <LoginPage onAuthenticated={handleAuthenticated} />}
      {route === '/dashboard' && user && <DashboardPage user={user} />}

      <footer className="footer">
        <div className="container footer-inner">
          <span>LeafCare AI · Simple Plant Disease Analysis</span>
          <span>Guidance is AI-assisted; verify severe crop issues with a local expert.</span>
        </div>
      </footer>
    </div>
  );
}
