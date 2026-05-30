/**
 * usePersist — Bidirectional localStorage ↔ state sync
 * Saves on every change, restores on mount
 */
import { useState, useEffect, useCallback, useRef } from 'react';

const PREFIX = 'gs_';

// ── Raw storage helpers ───────────────────────────────────────
export const store = {
  get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      if (raw === null) return fallback;
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  },

  set(key, value) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch (e) {
      console.warn('localStorage write failed:', e.message);
    }
  },

  remove(key) {
    localStorage.removeItem(PREFIX + key);
  },

  clearAll() {
    Object.keys(localStorage)
      .filter(k => k.startsWith(PREFIX))
      .forEach(k => localStorage.removeItem(k));
  },

  // Save multiple keys at once
  setMany(obj) {
    Object.entries(obj).forEach(([k, v]) => store.set(k, v));
  },

  // Get all gs_ keys as object
  getAll() {
    const result = {};
    Object.keys(localStorage)
      .filter(k => k.startsWith(PREFIX))
      .forEach(k => {
        try {
          result[k.slice(PREFIX.length)] = JSON.parse(localStorage.getItem(k));
        } catch {
          result[k.slice(PREFIX.length)] = localStorage.getItem(k);
        }
      });
    return result;
  },
};

// ── Persisted state hook ──────────────────────────────────────
export function usePersist(key, defaultValue) {
  const [value, setValue] = useState(() => store.get(key, defaultValue));
  const keyRef = useRef(key);

  // Sync to localStorage on every change
  useEffect(() => {
    store.set(keyRef.current, value);
  }, [value]);

  // Wrap setValue to always persist
  const setAndPersist = useCallback((updater) => {
    setValue(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      store.set(keyRef.current, next);
      return next;
    });
  }, []);

  return [value, setAndPersist];
}

// ── Offline wish queue ────────────────────────────────────────
export const offlineQueue = {
  add(wish) {
    const q = store.get('offline_wishes', []);
    q.push({ ...wish, savedAt: new Date().toISOString() });
    store.set('offline_wishes', q);
  },
  getAll()  { return store.get('offline_wishes', []); },
  clear()   { store.remove('offline_wishes'); },
  remove(i) {
    const q = store.get('offline_wishes', []);
    q.splice(i, 1);
    store.set('offline_wishes', q);
  },
};