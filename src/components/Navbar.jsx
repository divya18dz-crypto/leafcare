import { LogOut, LayoutDashboard, LogIn } from 'lucide-react';
import Logo from './Logo.jsx';

export default function Navbar({ route, user, onNavigate, onLogout }) {
  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Logo onClick={() => onNavigate('/')} />

        {route === '/' && (
          <nav className="nav-links" aria-label="Main navigation">
            <a href="#how-it-works">How it works</a>
            <a href="#features">Features</a>
          </nav>
        )}

        <div className="nav-actions">
          {user ? (
            <>
              {route !== '/dashboard' && (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => onNavigate('/dashboard')}
                >
                  <LayoutDashboard size={15} />
                  Dashboard
                </button>
              )}
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={onLogout}
              >
                <LogOut size={15} />
                Sign out
              </button>
            </>
          ) : (
            <>
              {route !== '/login' && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onNavigate('/login')}
                >
                  <LogIn size={15} />
                  Login
                </button>
              )}
              {route === '/' && (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => onNavigate('/login')}
                >
                  Get Started
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </header>
  );
}
