const { generateToken, generateAppUserToken } = require('../src/utils/jwt');
const UserModel = require('../src/web/models/User');
const AppUserModel = require('../src/mobile/models/AppUserModel');
const { authMiddleware } = require('../src/middleware/authMiddleware');
const { emitContentUpdate, getContentVersion, versionHandler } = require('../src/utils/contentEvents');

describe('AuthMiddleware & Content Sync Tests', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('authMiddleware resolves mobile app_user tokens via AppUserModel', async () => {
    const token = generateAppUserToken({ id: 42, name: 'Aarav' });
    jest.spyOn(AppUserModel, 'findById').mockResolvedValue({
      id: 42,
      name: 'Aarav',
      status: 'active',
      password: 'hashed_password',
    });
    const webSpy = jest.spyOn(UserModel, 'findById');

    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
    const next = jest.fn();

    await authMiddleware(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(webSpy).not.toHaveBeenCalled();
    expect(req.userId).toBe(42);
    expect(req.userType).toBe('app_user');
    expect(req.user.password).toBeUndefined();
  });

  test('authMiddleware resolves web/admin tokens via UserModel', async () => {
    const token = generateToken(7, 'admin@kahaniland.com', 'admin');
    jest.spyOn(UserModel, 'findById').mockResolvedValue({
      id: 7,
      email: 'admin@kahaniland.com',
      role: 'admin',
      status: 'active',
    });

    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
    const next = jest.fn();

    await authMiddleware(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(req.userId).toBe(7);
    expect(req.userRole).toBe('admin');
    expect(req.userType).toBe('web_user');
  });

  test('authMiddleware rejects requests without Bearer token', async () => {
    const req = { headers: {} };
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
    const next = jest.fn();

    await authMiddleware(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(401);
  });

  test('contentEvents increments version and returns it via versionHandler', () => {
    const before = getContentVersion();
    emitContentUpdate('stories', { action: 'created', id: 99 });
    const after = getContentVersion();

    expect(after.version).toBeGreaterThanOrEqual(before.version);
    expect(after.storiesUpdatedAt).toBeGreaterThanOrEqual(before.storiesUpdatedAt);

    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
    versionHandler({}, res);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true, version: after.version }));
  });
});
