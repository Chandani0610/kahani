// backend/__tests__/env.test.js
const config = require('../src/config/env');
const {
  generateToken,
  generateAppUserToken,
  verifyToken,
  generateResetToken,
  verifyResetToken,
} = require('../src/utils/jwt');

describe('Backend Environment Configuration & Security', () => {
  it('should export frozen configuration object with all required properties', () => {
    expect(config).toBeDefined();
    expect(config.NODE_ENV).toBeDefined();
    expect(typeof config.PORT).toBe('number');
    expect(config.DB).toBeDefined();
    expect(config.DB.host).toBeDefined();
    expect(config.DB.name).toBeDefined();
    expect(config.JWT).toBeDefined();
    expect(config.JWT.secret).toBeDefined();
    expect(config.SECURITY).toBeDefined();
    expect(typeof config.SECURITY.bcryptRounds).toBe('number');
    expect(config.SMTP).toBeDefined();
    expect(config.STORAGE).toBeDefined();

    // Verify object is frozen
    expect(Object.isFrozen(config)).toBe(true);
  });

  it('should sign and verify standard JWT tokens correctly', () => {
    const payload = { userId: 101, email: 'admin@kahaniland.com', role: 'admin' };
    const token = generateToken(payload.userId, payload.email, payload.role);

    expect(typeof token).toBe('string');
    expect(token.length).toBeGreaterThan(20);

    const decoded = verifyToken(token);
    expect(decoded).not.toBeNull();
    expect(decoded.id).toBe(101);
    expect(decoded.email).toBe('admin@kahaniland.com');
    expect(decoded.role).toBe('admin');
  });

  it('should sign and verify mobile AppUser tokens correctly', () => {
    const user = { id: 42, name: 'Little Hero', type: 'app_user' };
    const token = generateAppUserToken(user);

    expect(typeof token).toBe('string');
    const decoded = verifyToken(token);
    expect(decoded).not.toBeNull();
    expect(decoded.id).toBe(42);
    expect(decoded.name).toBe('Little Hero');
    expect(decoded.type).toBe('app_user');
  });

  it('should sign and verify password reset tokens', () => {
    const resetToken = generateResetToken(55, 'parent@kahaniland.com');
    expect(typeof resetToken).toBe('string');

    const decoded = verifyResetToken(resetToken);
    expect(decoded).not.toBeNull();
    expect(decoded.id).toBe(55);
    expect(decoded.email).toBe('parent@kahaniland.com');
    expect(decoded.purpose).toBe('password_reset');
  });

  it('should reject invalid or tampered tokens', () => {
    const invalidResult = verifyToken('not-a-valid-token-string');
    expect(invalidResult).toBeNull();
  });
});
