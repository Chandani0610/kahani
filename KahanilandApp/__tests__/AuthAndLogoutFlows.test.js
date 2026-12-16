import safeStorage from '../src/utils/storage';
import sessionService, { STORAGE_KEYS, UNAUTHENTICATED_USER } from '../src/services/sessionService';
import authService from '../src/services/authService';

describe('Auth, Logout and Session Persistence Integrity Tests', () => {
  beforeEach(async () => {
    await safeStorage.multiRemove([STORAGE_KEYS.SESSION, STORAGE_KEYS.TOKEN]);
    safeStorage.clearMemory();
    await sessionService.logout();
  });

  afterEach(async () => {
    await safeStorage.multiRemove([STORAGE_KEYS.SESSION, STORAGE_KEYS.TOKEN]);
    safeStorage.clearMemory();
    await sessionService.logout();
  });

  test('1. Initial and logged-out state must be unauthenticated Guest Explorer, never "Little Star"', () => {
    const user = sessionService.getCurrentUser();
    expect(user.id).toBeNull();
    expect(user.name).toBe('Guest Explorer');
    expect(user.name).not.toBe('Little Star');
    expect(sessionService.isAuthenticated()).toBe(false);
    expect(sessionService.getToken()).toBeNull();
  });

  test('2. loadSession() with no stored data returns unauthenticated state and does not resurrect mock user', async () => {
    const result = await sessionService.loadSession();
    expect(result.isLoggedIn).toBe(false);
    expect(result.user.name).toBe('Guest Explorer');
    expect(result.user.name).not.toBe('Little Star');
    expect(result.user.id).toBeNull();
    expect(sessionService.isAuthenticated()).toBe(false);
  });

  test('3. setCurrentUser() normalizes id from id, userId, or user_id correctly', async () => {
    // Test with id
    sessionService.setCurrentUser({ id: 101, name: 'Student One', token: 'token-101' });
    expect(sessionService.getCurrentUser().id).toBe(101);
    expect(sessionService.isAuthenticated()).toBe(true);

    // Test with userId
    sessionService.setCurrentUser({ userId: 102, name: 'Student Two', token: 'token-102' });
    expect(sessionService.getCurrentUser().id).toBe(102);

    // Test with user_id
    sessionService.setCurrentUser({ user_id: 103, name: 'Student Three', token: 'token-103' });
    expect(sessionService.getCurrentUser().id).toBe(103);
  });

  test('4. Full login -> persist -> reopen app -> logout -> reopen app flow', async () => {
    // Step A: Login / Set user session
    const activeStudent = {
      id: 205,
      name: 'Rohan Sharma',
      phone: '9876543210',
      email: 'rohan@example.com',
      class_level: 'ukg',
      total_stars: 45,
      token: 'jwt-active-student-token-205',
    };
    sessionService.setCurrentUser(activeStudent);
    await new Promise((r) => setTimeout(r, 60));

    expect(sessionService.isAuthenticated()).toBe(true);
    expect(sessionService.getCurrentUser().name).toBe('Rohan Sharma');

    // Verify storage has persisted session
    const storedSession = JSON.parse(await safeStorage.getItem(STORAGE_KEYS.SESSION));
    const storedToken = await safeStorage.getItem(STORAGE_KEYS.TOKEN);
    expect(storedSession.id).toBe(205);
    expect(storedToken).toBe('jwt-active-student-token-205');

    // Step B: Simulate closing and reopening app (memory reset, then loadSession)
    sessionService.currentUser = { ...UNAUTHENTICATED_USER };
    expect(sessionService.isAuthenticated()).toBe(false);

    const reloaded = await sessionService.loadSession();
    expect(reloaded.isLoggedIn).toBe(true);
    expect(reloaded.user.name).toBe('Rohan Sharma');
    expect(reloaded.user.id).toBe(205);
    expect(sessionService.isAuthenticated()).toBe(true);

    // Step C: User executes logout (must be awaited)
    await sessionService.logout();

    expect(sessionService.isAuthenticated()).toBe(false);
    expect(sessionService.getToken()).toBeNull();
    expect(sessionService.getCurrentUser().name).toBe('Guest Explorer');

    // Verify disk storage is wiped
    expect(await safeStorage.getItem(STORAGE_KEYS.SESSION)).toBeNull();
    expect(await safeStorage.getItem(STORAGE_KEYS.TOKEN)).toBeNull();

    // Step D: Simulate reopening app after logout
    sessionService.currentUser = { ...UNAUTHENTICATED_USER };
    const reloadedAfterLogout = await sessionService.loadSession();
    expect(reloadedAfterLogout.isLoggedIn).toBe(false);
    expect(reloadedAfterLogout.user.name).toBe('Guest Explorer');
    expect(reloadedAfterLogout.user.name).not.toBe('Little Star');
    expect(reloadedAfterLogout.user.name).not.toBe('Rohan Sharma');
    expect(sessionService.isAuthenticated()).toBe(false);
  });

  test('5. Dummy guest sessions cannot persist to disk', async () => {
    // An unauthenticated user should not be written to persistent storage
    sessionService.setCurrentUser({
      id: null,
      name: 'Guest Explorer',
      token: null,
    });
    await new Promise((r) => setTimeout(r, 60));

    expect(await safeStorage.getItem(STORAGE_KEYS.SESSION)).toBeNull();
    expect(await safeStorage.getItem(STORAGE_KEYS.TOKEN)).toBeNull();
  });
});
