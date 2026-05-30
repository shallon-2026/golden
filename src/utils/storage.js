const PREFIX = 'gs_';

export const storage = {
  get: (key, fallback = null) => {
    try {
      const val = localStorage.getItem(PREFIX + key);
      return val !== null ? JSON.parse(val) : fallback;
    } catch { return fallback; }
  },
  set: (key, value) => {
    try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); }
    catch { /* quota exceeded */ }
  },
  remove: (key) => localStorage.removeItem(PREFIX + key),
  clear: () => {
    Object.keys(localStorage)
      .filter(k => k.startsWith(PREFIX))
      .forEach(k => localStorage.removeItem(k));
  },
};

// Offline wish queue (Kept locally)
export const offlineQueue = {
  add: (wish) => {
    const queue = storage.get('offline_wishes', []);
    queue.push({ ...wish, savedAt: new Date().toISOString() });
    storage.set('offline_wishes', queue);
  },
  getAll: () => storage.get('offline_wishes', []),
  clear:  () => storage.remove('offline_wishes'),
  remove: (idx) => {
    const queue = storage.get('offline_wishes', []);
    queue.splice(idx, 1);
    storage.set('offline_wishes', queue);
  },
};

// FIX: Removed 'offlineQueue' from this re-export line to prevent duplication
export { store, usePersist } from '../hooks/usePersist';