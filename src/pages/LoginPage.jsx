import { useState } from 'react';
import { AlertCircle, ArrowRight, Eye, EyeOff, Leaf, Sparkles } from 'lucide-react';
import { DEMO_USER, loginDemoUser, loginUser, signUpUser } from '../lib/auth.js';

export default function LoginPage({ onAuthenticated }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const formData = new FormData(e.currentTarget);
    const submittedName = String(formData.get('name') ?? name);
    const submittedEmail = String(formData.get('email') ?? email);
    const submittedPassword = String(formData.get('password') ?? password);

    const result =
      mode === 'login'
        ? loginUser({ email: submittedEmail, password: submittedPassword })
        : signUpUser({ name: submittedName, email: submittedEmail, password: submittedPassword });

    if (result.error) {
      setError(result.error);
      return;
    }

    onAuthenticated(result.user);
  };

  const handleDemoLogin = () => {
    setError('');
    const result = loginDemoUser();
    onAuthenticated(result.user);
  };

  return (
    <main className="auth-page">
      <div className="auth-card">
        <div style={{ textAlign: 'center' }}>
          <div
            className="logo-icon"
            style={{ width: 48, height: 48, borderRadius: 15, margin: '0 auto 14px' }}
          >
            <Leaf size={26} strokeWidth={2.3} />
          </div>
          <h1 style={{ margin: '0 0 6px', fontSize: '1.55rem', color: 'var(--green-900)' }}>
            {mode === 'login' ? 'Welcome back' : 'Create your account'}
          </h1>
          <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--text-muted)' }}>
            {mode === 'login'
              ? 'Sign in to access your plant diagnosis dashboard.'
              : 'Get started in seconds — no email verification needed.'}
          </p>
        </div>

        <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
            onClick={() => switchMode('login')}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signup'}
            className={`auth-tab ${mode === 'signup' ? 'active' : ''}`}
            onClick={() => switchMode('signup')}
          >
            Create Account
          </button>
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {mode === 'signup' && (
            <div className="field">
              <label htmlFor="auth-name">Full Name</label>
              <input
                id="auth-name"
                name="name"
                type="text"
                autoComplete="name"
                className="input"
                placeholder="e.g. Priya Sharma"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          )}

          <div className="field">
            <label htmlFor="auth-email">Email Address</label>
            <input
              id="auth-email"
              name="email"
              type="email"
              autoComplete="email"
              className="input"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="auth-password">Password</label>
            <div style={{ position: 'relative' }}>
              <input
                id="auth-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                className="input"
                style={{ paddingRight: 44 }}
                placeholder={mode === 'signup' ? 'At least 6 characters' : 'Enter your password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={mode === 'signup' ? 6 : undefined}
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((prev) => !prev)}
                style={{
                  position: 'absolute',
                  right: 10,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'transparent',
                  border: 'none',
                  padding: 4,
                  cursor: 'pointer',
                  color: 'var(--text-subtle)',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-full btn-lg">
            {mode === 'login' ? 'Sign In' : 'Create Account'}
            <ArrowRight size={17} />
          </button>
        </form>

        <div className="divider">OR</div>

        <button
          type="button"
          className="btn btn-secondary btn-full"
          onClick={handleDemoLogin}
        >
          <Sparkles size={16} />
          Continue with Demo Account
        </button>

        <p className="demo-hint">
          Demo credentials: <strong>{DEMO_USER.email}</strong> / <strong>{DEMO_USER.password}</strong>
          <br />
          Accounts are stored locally in this browser (so each browser/device keeps its own login).
        </p>
      </div>
    </main>
  );
}
