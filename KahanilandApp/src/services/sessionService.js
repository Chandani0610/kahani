// src/services/sessionService.js
// Persistent session manager for mobile app students with AsyncStorage backing
import safeStorage from '../utils/storage';

export const STORAGE_KEYS = {
  SESSION: '@kahaniland_user_session',
  TOKEN: '@kahaniland_auth_token',
};

export const UNAUTHENTICATED_USER = {
  id: null,
  name: 'Guest Explorer',
  phone: null,
  email: null,
  class_level: 'nursery',
  total_stars: 0,
  parent_name: null,
  parent_phone: null,
  avatar: '🐼',
  token: null,
};

class SessionService {
  constructor() {
    this.currentUser = { ...UNAUTHENTICATED_USER };
    this.listeners = new Set();
    this.isLoaded = false;
  }

  /**
   * Synchronous accessor for the in-memory user session.
   */
  getCurrentUser() {
    return this.currentUser;
  }

  /**
   * Synchronous accessor for the current token.
   */
  getToken() {
    return this.currentUser?.token || null;
  }

  /**
   * Checks if user has an active authenticated session.
   * True only if valid token and valid user record exist (not a guest/placeholder).
   */
  isAuthenticated() {
    const token = this.currentUser?.token;
    const hasToken = typeof token === 'string' && token.trim().length > 0;
    const id = this.currentUser?.id;
    const hasValidId = id !== null && id !== undefined && id !== 0 && String(id).trim() !== '';
    const hasValidUser = Boolean(
      hasValidId &&
      this.currentUser?.name &&
      this.currentUser?.name !== 'Guest Explorer'
    );
    return Boolean(hasToken && hasValidUser);
  }

  /**
   * Loads persisted session from storage on app launch.
   */
  async loadSession() {
    try {
      const [storedSessionStr, storedToken] = await Promise.all([
        safeStorage.getItem(STORAGE_KEYS.SESSION),
        safeStorage.getItem(STORAGE_KEYS.TOKEN),
      ]);

      if (storedSessionStr) {
        try {
          const parsed = JSON.parse(storedSessionStr);
          const effectiveToken = storedToken || parsed.token || null;
          const parsedId = parsed.id ?? parsed.userId ?? parsed.user_id;

          if (effectiveToken && parsedId && parsed.name && parsed.name !== 'Guest Explorer') {
            this.currentUser = {
              ...UNAUTHENTICATED_USER,
              ...parsed,
              id: parsedId,
              token: effectiveToken,
              total_stars: parsed.total_stars !== undefined
                ? Number(parsed.total_stars)
                : (parsed.stars !== undefined ? Number(parsed.stars) : 0),
            };
            this.isLoaded = true;
            this.notify();
            return { isLoggedIn: true, user: this.currentUser };
          }
        } catch (jsonErr) {
          console.warn('[sessionService] Failed to parse stored session JSON:', jsonErr?.message);
        }
      }
    } catch (err) {
      console.warn('[sessionService] loadSession error:', err?.message);
    }

    this.currentUser = { ...UNAUTHENTICATED_USER };
    this.isLoaded = true;
    this.notify();
    return { isLoggedIn: false, user: this.currentUser };
  }

  /**
   * Updates in-memory user and automatically persists to disk.
   */
  setCurrentUser(user) {
    if (!user) return;

    const normalizedId = user.id !== undefined && user.id !== null
      ? user.id
      : (user.userId !== undefined && user.userId !== null
          ? user.userId
          : (user.user_id !== undefined && user.user_id !== null ? user.user_id : this.currentUser.id));

    const updatedStars = user.total_stars !== undefined
      ? Number(user.total_stars)
      : (user.stars !== undefined ? Number(user.stars) : (this.currentUser.total_stars || 0));

    const effectiveToken = user.token !== undefined
      ? user.token
      : this.currentUser.token;

    this.currentUser = {
      ...this.currentUser,
      ...user,
      id: normalizedId,
      total_stars: updatedStars,
      token: effectiveToken,
    };

    this.notify();

    // Persist to disk only if this is an authenticated user session with a valid id and token
    if (this.currentUser.token && this.currentUser.id && this.currentUser.name !== 'Guest Explorer') {
      this.persistSession(this.currentUser).catch((err) => {
        console.warn('[sessionService] Failed to persist session:', err?.message);
      });
    }
  }

  /**
   * Writes the current session and token to storage.
   */
  async persistSession(user) {
    if (!user) return;
    try {
      const tasks = [
        safeStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(user)),
      ];
      if (user.token) {
        tasks.push(safeStorage.setItem(STORAGE_KEYS.TOKEN, String(user.token)));
      }
      await Promise.all(tasks);
    } catch (err) {
      console.warn('[sessionService] persistSession error:', err?.message);
    }
  }

  /**
   * Increments student stars in-memory and on disk.
   */
  addStars(count = 5) {
    const newStars = (this.currentUser.total_stars || 0) + count;
    this.currentUser.total_stars = newStars;
    this.notify();
    if (this.currentUser.token && this.currentUser.id && this.currentUser.name !== 'Guest Explorer') {
      this.persistSession(this.currentUser).catch(() => {});
    }
    return newStars;
  }

  /**
   * Explicit student logout. Clears both in-memory state and persistent storage.
   * Token is NEVER removed except here.
   */
  async logout() {
    this.currentUser = { ...UNAUTHENTICATED_USER };
    this.notify();
    try {
      await safeStorage.multiRemove([STORAGE_KEYS.SESSION, STORAGE_KEYS.TOKEN]);
    } catch (err) {
      console.warn('[sessionService] logout storage clear error:', err?.message);
    }
  }

  subscribe(listener) {
    if (typeof listener === 'function') {
      this.listeners.add(listener);
      return () => this.listeners.delete(listener);
    }
    return () => {};
  }

  notify() {
    this.listeners.forEach((listener) => {
      try {
        listener(this.currentUser);
      } catch (err) {
        console.warn('Session listener error:', err);
      }
    });
  }
}

export const sessionService = new SessionService();
export default sessionService;
