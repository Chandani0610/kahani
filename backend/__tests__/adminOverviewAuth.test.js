const http = require('http');

describe('Admin Overview API Authorization (/api/admin/overview)', () => {
  let server;
  let baseUrl;
  let studentToken;
  let adminToken;
  let superadminToken;

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';

    const db = require('../src/config/db');
    db.query = (sql, params, cb) => {
      if (typeof params === 'function') {
        cb = params;
        params = [];
      }
      const sl = String(sql).replace(/\s+/g, ' ').trim().toLowerCase();

      if (sl.includes('from users') && sl.includes('where id =')) {
        const id = Number(params[0]);
        if (id === 1) return cb(null, [{ id: 1, name: 'Admin', email: 'admin@test.local', role: 'admin', status: 'active' }]);
        if (id === 2) return cb(null, [{ id: 2, name: 'Superadmin', email: 'super@test.local', role: 'superadmin', status: 'active' }]);
        if (id === 10) return cb(null, [{ id: 10, name: 'Student', email: 'student@test.local', role: 'user', status: 'active' }]);
        return cb(null, []);
      }

      if (sl.includes('count(*)')) {
        return cb(null, [{
          total_users: 5,
          active_users: 5,
          total_stars_earned: 100,
          active_classes: 2,
          total: 2,
          active: 2,
          expired: 0,
          trial: 0,
          revenue: 198,
        }]);
      }

      return cb(null, []);
    };

    db.promise = () => ({
      query: (sql, params) =>
        new Promise((resolve, reject) => {
          db.query(sql, params, (err, rows) => (err ? reject(err) : resolve([rows])));
        }),
    });

    const app = require('../src/app');
    const { generateToken, generateAppUserToken } = require('../src/utils/jwt');
    studentToken = generateAppUserToken({ id: 10, name: 'Student' });
    adminToken = generateToken(1, 'admin@test.local', 'admin');
    superadminToken = generateToken(2, 'super@test.local', 'superadmin');

    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    baseUrl = `http://127.0.0.1:${server.address().port}`;
  });

  afterAll(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  const requestOverview = async (token = null) => {
    const res = await fetch(`${baseUrl}/api/admin/overview`, {
      method: 'GET',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    const body = await res.json();
    return { status: res.status, body };
  };

  test('POST /api/admin/login remains publicly accessible without token', async () => {
    const res = await fetch(`${baseUrl}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    expect(res.status).toBe(400);
  });

  test('GET /api/admin/overview without token returns 401 and no admin data', async () => {
    const { status, body } = await requestOverview();
    expect(status).toBe(401);
    expect(body.success).toBe(false);
    expect(body.data).toBeUndefined();
  });

  test('GET /api/admin/overview with invalid JWT returns 401 and no admin data', async () => {
    const { status, body } = await requestOverview('invalid.jwt.token');
    expect(status).toBe(401);
    expect(body.success).toBe(false);
    expect(body.data).toBeUndefined();
  });

  test('GET /api/admin/overview with Student JWT returns 403 and no admin data', async () => {
    const { status, body } = await requestOverview(studentToken);
    expect(status).toBe(403);
    expect(body.success).toBe(false);
    expect(body.data).toBeUndefined();
  });

  test('GET /api/admin/overview with Admin JWT returns 200 with overview stats', async () => {
    const { status, body } = await requestOverview(adminToken);
    expect(status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.data).toHaveProperty('app_users');
    expect(body.data).toHaveProperty('subscriptions');
  });

  test('GET /api/admin/overview with Superadmin JWT returns 200 with overview stats', async () => {
    const { status, body } = await requestOverview(superadminToken);
    expect(status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.data).toHaveProperty('app_users');
    expect(body.data).toHaveProperty('subscriptions');
  });
});
