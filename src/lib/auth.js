const USERS_KEY = 'leafcare_users_v1';
const SESSION_KEY = 'leafcare_session_v1';

export const DEMO_USER = {
  id: 'demo-user',
  name: 'Garden Demo',
  email: 'demo@leafcare.app',
  password: 'password123',
};

function readUsers() {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveUsers(users) {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: 'Browser storage is full or blocked. Clear old scan history or allow site storage and try again.',
    };
  }
}

export function getSessionUser() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const user = JSON.parse(raw);
    return user && user.email ? user : null;
  } catch {
    return null;
  }
}

function setSessionUser(user) {
  const safeUser = { id: user.id, name: user.name, email: user.email };
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
  } catch {
    // Allow session to work for the current tab even if storage write fails
  }
  return safeUser;
}

export function signUpUser({ name, email, password }) {
  const cleanName = (name || '').trim();
  const cleanEmail = (email || '').trim().toLowerCase();
  const cleanPassword = (password || '').trim();

  if (cleanName.length < 2) {
    return { error: 'Please enter your name (at least 2 characters).' };
  }
  if (!cleanEmail || !cleanEmail.includes('@')) {
    return { error: 'Please enter a valid email address.' };
  }
  if (!cleanPassword || cleanPassword.length < 6) {
    return { error: 'Password must be at least 6 characters.' };
  }

  const users = readUsers();
  if (cleanEmail === DEMO_USER.email || users.some((u) => u.email === cleanEmail)) {
    return { error: 'An account with this email already exists. Please sign in instead.' };
  }

  const newUser = {
    id: `u_${Date.now()}`,
    name: cleanName,
    email: cleanEmail,
    password: cleanPassword,
  };
  users.push(newUser);
  const saved = saveUsers(users);
  if (!saved.ok) {
    return { error: saved.error };
  }

  return { user: setSessionUser(newUser) };
}

export function loginUser({ email, password }) {
  const cleanEmail = (email || '').trim().toLowerCase();
  const cleanPassword = (password || '').trim();

  if (!cleanEmail || !cleanPassword) {
    return { error: 'Please enter both your email and password.' };
  }

  if (cleanEmail === DEMO_USER.email) {
    if (cleanPassword === DEMO_USER.password) {
      return { user: setSessionUser(DEMO_USER) };
    }
    return { error: 'Incorrect password for the Demo Account. Use password123 or click the Demo button below.' };
  }

  const users = readUsers();
  const found = users.find((u) => (u.email || '').trim().toLowerCase() === cleanEmail);
  if (!found) {
    return {
      error:
        'No account found for this email in this browser. Please switch to "Create Account" or use the Demo Account button.',
    };
  }

  if ((found.password || '').trim() !== cleanPassword) {
    return { error: 'Incorrect password for this account. Click the eye icon to verify what you typed.' };
  }

  return { user: setSessionUser(found) };
}

export function loginDemoUser() {
  return { user: setSessionUser(DEMO_USER) };
}

export function logoutUser() {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore storage removal errors
  }
}
