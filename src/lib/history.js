const HISTORY_PREFIX = 'leafcare_history_v1_';
const MAX_ITEMS = 8;

function getKey(userId) {
  return `${HISTORY_PREFIX}${userId || 'guest'}`;
}

export function loadHistory(userId) {
  try {
    const raw = localStorage.getItem(getKey(userId));
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveScanToHistory(userId, entry) {
  const current = loadHistory(userId);
  const next = [entry, ...current].slice(0, MAX_ITEMS);
  try {
    localStorage.setItem(getKey(userId), JSON.stringify(next));
  } catch {
    // If localStorage is nearly full, keep fewer entries with thumbnails
    try {
      const trimmed = next.slice(0, 3);
      localStorage.setItem(getKey(userId), JSON.stringify(trimmed));
      return trimmed;
    } catch {
      return current;
    }
  }
  return next;
}

export function clearHistory(userId) {
  localStorage.removeItem(getKey(userId));
}
