import safeStorage from '../src/utils/storage';
import { sessionService, STORAGE_KEYS } from '../src/services/sessionService';

describe('Token and Session Persistence', () => {
  beforeEach(async () => {
    await safeStorage.multiRemove([STORAGE_KEYS.SESSION, STORAGE_KEYS.TOKEN]);
    safeStorage.clearMemory();
    await sessionService.logout();
  });

  afterEach(async () => {
    await safeStorage.multiRemove([STORAGE_KEYS.SESSION, STORAGE_KEYS.TOKEN]);
    safeStorage.clearMemory();
  });

  test('should default to unauthenticated state with no token after logout', () => {
    expect(sessionService.isAuthenticated()).toBe(false);
    expect(sessionService.getToken()).toBeNull();
  });

  test('should persist token and user details to storage upon login / setCurrentUser', async () => {
    const mockUser = {
      id: 42,
      name: 'Aarav Sharma',
      phone: '9876543210',
      email: 'aarav@example.com',
      class_level: 'ukg',
      total_stars: 120,
      avatar: '🦁',
      token: 'jwt-test-token-xyz-12345',
    };

    sessionService.setCurrentUser(mockUser);

    expect(sessionService.isAuthenticated()).toBe(true);
    expect(sessionService.getToken()).toBe('jwt-test-token-xyz-12345');
    expect(sessionService.getCurrentUser().name).toBe('Aarav Sharma');

    // Wait a tick for async persistSession
    await new Promise((r) => setTimeout(r, 50));

    const storedToken = await safeStorage.getItem(STORAGE_KEYS.TOKEN);
    const storedSessionRaw = await safeStorage.getItem(STORAGE_KEYS.SESSION);
    const storedSession = JSON.parse(storedSessionRaw);

    expect(storedToken).toBe('jwt-test-token-xyz-12345');
    expect(storedSession.name).toBe('Aarav Sharma');
    expect(storedSession.id).toBe(42);
    expect(storedSession.token).toBe('jwt-test-token-xyz-12345');
  });

  test('should restore session and token from storage on app reload (loadSession)', async () => {
    const mockUser = {
      id: 99,
      name: 'Riya Patel',
      phone: '9123456789',
      class_level: 'class1',
      total_stars: 250,
      avatar: '🐰',
      token: 'persisted-jwt-token-999',
    };

    // Pre-populate storage as if user logged in previously
    await safeStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(mockUser));
    await safeStorage.setItem(STORAGE_KEYS.TOKEN, 'persisted-jwt-token-999');

    // Force memory to unauthenticated state as if app was freshly launched
    sessionService.currentUser = {
      id: null,
      name: 'Guest Explorer',
      token: null,
    };
    expect(sessionService.isAuthenticated()).toBe(false);

    // Run loadSession (called by SplashScreen during launch)
    const result = await sessionService.loadSession();

    expect(result.isLoggedIn).toBe(true);
    expect(sessionService.isAuthenticated()).toBe(true);
    expect(sessionService.getToken()).toBe('persisted-jwt-token-999');
    expect(sessionService.getCurrentUser().name).toBe('Riya Patel');
    expect(sessionService.getCurrentUser().id).toBe(99);
    expect(sessionService.getCurrentUser().total_stars).toBe(250);
  });

  test('token must NOT be removed when app closes / re-runs loadSession without logout', async () => {
    const mockUser = {
      id: 101,
      name: 'Kavya Singh',
      phone: '9988776655',
      class_level: 'lkg',
      total_stars: 80,
      avatar: '🐼',
      token: 'valid-persistent-session-token',
    };

    sessionService.setCurrentUser(mockUser);
    await new Promise((r) => setTimeout(r, 50));

    // Simulate closing app 3 times and reopening
    for (let i = 0; i < 3; i++) {
      // Simulate memory wipe on app kill
      sessionService.currentUser = { id: null, name: 'Guest Explorer', token: null };
      expect(sessionService.isAuthenticated()).toBe(false);

      // Startup
      await sessionService.loadSession();

      // Token and session MUST still be intact!
      expect(sessionService.isAuthenticated()).toBe(true);
      expect(sessionService.getToken()).toBe('valid-persistent-session-token');
      expect(sessionService.getCurrentUser().name).toBe('Kavya Singh');
    }
  });

  test('token MUST only be removed when explicit logout() is invoked', async () => {
    const mockUser = {
      id: 55,
      name: 'Student User',
      phone: '9000000000',
      token: 'token-before-logout',
    };

    sessionService.setCurrentUser(mockUser);
    await new Promise((r) => setTimeout(r, 50));

    expect(sessionService.isAuthenticated()).toBe(true);

    // User explicitly clicks "Log Out"
    await sessionService.logout();

    expect(sessionService.isAuthenticated()).toBe(false);
    expect(sessionService.getToken()).toBeNull();

    // Verify storage is completely wiped
    const storedToken = await safeStorage.getItem(STORAGE_KEYS.TOKEN);
    const storedSession = await safeStorage.getItem(STORAGE_KEYS.SESSION);

    expect(storedToken).toBeNull();
    expect(storedSession).toBeNull();

    // Simulate app reopen after logout -> must stay unauthenticated
    sessionService.currentUser = { id: null, name: 'Guest Explorer', token: null };
    const loadResult = await sessionService.loadSession();
    expect(loadResult.isLoggedIn).toBe(false);
    expect(sessionService.isAuthenticated()).toBe(false);
  });

  test('should persist updated star counts to storage when addStars is called', async () => {
    const mockUser = {
      id: 12,
      name: 'Star Collector',
      total_stars: 50,
      token: 'star-token',
    };

    sessionService.setCurrentUser(mockUser);
    await new Promise((r) => setTimeout(r, 50));

    sessionService.addStars(15);
    expect(sessionService.getCurrentUser().total_stars).toBe(65);

    await new Promise((r) => setTimeout(r, 50));
    const stored = JSON.parse(await safeStorage.getItem(STORAGE_KEYS.SESSION));
    expect(stored.total_stars).toBe(65);
  });

  describe('SplashScreen Navigation Destination Logic', () => {
    test('routes to Main when user session has token and valid profile', async () => {
      sessionService.setCurrentUser({
        id: 7,
        name: 'Active Student',
        token: 'active-jwt-token',
      });
      await new Promise((r) => setTimeout(r, 50));

      const destination = sessionService.isAuthenticated() ? 'Main' : 'Welcome';
      expect(destination).toBe('Main');
    });

    test('routes to Welcome when user session has no token or is logged out', async () => {
      await sessionService.logout();
      const destination = sessionService.isAuthenticated() ? 'Main' : 'Welcome';
      expect(destination).toBe('Welcome');
    });
  });
});

