const http = require('http');
const bcrypt = require('bcryptjs');

describe('KahaniLand Safe Automated E2E Integration Suite', () => {
  let server;
  let baseUrl;
  let studentPasswordHash;
  let registeredStudents;
  let capturedSql;

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    studentPasswordHash = await bcrypt.hash('TestPass@123', 10);
    registeredStudents = [];
    capturedSql = [];

    const db = require('../src/config/db');
    db.query = (sql, params, cb) => {
      if (typeof params === 'function') {
        cb = params;
        params = [];
      }
      const s = String(sql).replace(/\s+/g, ' ').trim();
      const sl = s.toLowerCase();
      capturedSql.push(s);

      // Users / App Users
      if (sl.includes('insert into users')) {
        const newUser = {
          id: 101,
          name: params[0],
          email: params[1],
          phone: params[2],
          password: params[3],
          avatar: params[4] || '🐼',
          class_level: params[5] || 'nursery',
          stars_earned: 0,
          role: 'user',
          status: 'active',
        };
        registeredStudents.push(newUser);
        return cb(null, { insertId: 101 });
      }
      if (sl.includes('from users') && sl.includes('where id =')) {
        const id = Number(params[0]);
        if (id === 1) {
          return cb(null, [{ id: 1, name: 'Test Admin', email: 'admin@test.local', role: 'admin', status: 'active' }]);
        }
        const found = registeredStudents.find((u) => u.id === id);
        if (found) return cb(null, [found]);
        if (id === 101) {
          return cb(null, [{
            id: 101,
            name: 'Test Student',
            email: 'student@test.local',
            phone: '9999900001',
            password: studentPasswordHash,
            role: 'user',
            status: 'active',
            stars_earned: 20,
          }]);
        }
        return cb(null, []);
      }
      if (sl.includes('from users') && (sl.includes('phone =') || sl.includes('email ='))) {
        const idVal = String(params[0] || '').toLowerCase();
        const found = registeredStudents.find(
          (u) => u.phone === params[0] || (u.email && u.email.toLowerCase() === idVal)
        );
        return cb(null, found ? [found] : []);
      }
      if (sl.includes('update users')) {
        return cb(null, { affectedRows: 1 });
      }
      if (sl.includes('from users') && sl.includes("role = 'user'")) {
        return cb(null, [{ id: 101, name: 'Test Student', role: 'user', status: 'active' }]);
      }
      if (sl.includes('from users')) {
        return cb(null, [{ id: 101, name: 'Test Student', role: 'user', status: 'active' }]);
      }

      // Stories & Characters & Images
      if (sl.includes('from stories') && sl.includes('select image')) {
        return cb(null, [{ image: null }]);
      }
      if (sl.includes('from stories')) {
        return cb(null, [{ id: 1, title: 'The Honest Woodcutter', status: 'published', is_active: 1 }]);
      }
      if (sl.includes('from story_characters')) {
        return cb(null, []);
      }

      // Videos
      if (sl.includes('from videos')) {
        return cb(null, [{ id: 1, title: 'Test Rhyme', youtube_video_id: 'ep7wNxSP-rM', video_type: 'LONG', status: 'active' }]);
      }

      // Subscriptions
      if (sl.includes('from subscription_plans')) {
        return cb(null, [{ id: 1, name: 'Nursery Monthly', slug: 'nursery-monthly', price: 99, status: 'active' }]);
      }
      if (sl.includes('from subscriptions')) {
        return cb(null, []);
      }

      // Quiz progress
      if (sl.includes('from quiz_progress') && sl.includes('order by id desc')) {
        return cb(null, [{ id: 2, app_user_id: 101, score: 5 }, { id: 1, app_user_id: 101, score: 4 }]);
      }
      if (sl.includes('completed_at')) {
        return cb(new Error("Unknown column 'completed_at' in 'order clause'"));
      }

      // Categories / Settings / Stats
      if (sl.includes('count(*)')) {
        return cb(null, [{ total_users: 1, active_users: 1, total_stars_earned: 20, active_classes: 1, total: 0, active: 0, expired: 0, trial: 0, revenue: 0 }]);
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
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    baseUrl = `http://127.0.0.1:${server.address().port}`;
  });

  afterAll(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  const apiCall = async (method, path, token = null, body = null) => {
    const res = await fetch(`${baseUrl}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    const contentType = res.headers.get('content-type') || '';
    const data = contentType.includes('application/json') ? await res.json() : await res.arrayBuffer();
    return { status: res.status, data, contentType };
  };

  test('1-4. Registration, Login, Profile GET/PUT, and Logout work for dedicated test student', async () => {
    const reg = await apiCall('POST', '/api/app-users/register', null, {
      name: 'Test Student',
      phone: '9999900001',
      email: 'student@test.local',
      password: 'TestPass@123',
      class_level: 'nursery',
    });
    expect(reg.status).toBe(201);
    expect(reg.data.success).toBe(true);
    expect(reg.data.token).toBeTruthy();

    const login = await apiCall('POST', '/api/app-users/login', null, {
      identifier: '9999900001',
      password: 'TestPass@123',
    });
    expect(login.status).toBe(200);
    expect(login.data.token).toBeTruthy();

    const studentToken = login.data.token;

    const profGet = await apiCall('GET', '/api/app-users/profile', studentToken);
    expect(profGet.status).toBe(200);
    expect(profGet.data.data.id).toBe(101);

    const profPut = await apiCall('PUT', '/api/app-users/profile', studentToken, { stars_earned: 25 });
    expect(profPut.status).toBe(200);
    expect(profPut.data.success).toBe(true);

    const logout = await apiCall('POST', '/api/auth/logout', studentToken);
    expect(logout.status).toBe(200);
  });

  test('5-8. Stories, Videos, Subscriptions, and Story Image loading return valid responses', async () => {
    const { generateAppUserToken } = require('../src/utils/jwt');
    const studentToken = generateAppUserToken({ id: 101, name: 'Test Student' });

    const stories = await apiCall('GET', '/api/stories');
    expect(stories.status).toBe(200);
    expect(Array.isArray(stories.data)).toBe(true);

    const videos = await apiCall('GET', '/api/videos');
    expect(videos.status).toBe(200);
    expect(Array.isArray(videos.data)).toBe(true);

    const plans = await apiCall('GET', '/api/subscriptions/plans');
    expect(plans.status).toBe(200);
    expect(plans.data.success).toBe(true);

    const mySubs = await apiCall('GET', '/api/my-subscriptions', studentToken);
    expect(mySubs.status).toBe(200);

    const img = await apiCall('GET', '/api/stories/1/image');
    expect(img.status).toBe(200);
    expect(img.contentType).toContain('image/');
  });

  test('9. Protected Admin routes & Quiz Progress enforce authorization and ORDER BY id DESC', async () => {
    const { generateToken, generateAppUserToken } = require('../src/utils/jwt');
    const studentToken = generateAppUserToken({ id: 101, name: 'Test Student' });
    const adminToken = generateToken(1, 'admin@test.local', 'admin');

    expect((await apiCall('GET', '/api/admin/overview')).status).toBe(401);
    expect((await apiCall('GET', '/api/admin/overview', studentToken)).status).toBe(403);
    expect((await apiCall('GET', '/api/admin/overview', adminToken)).status).toBe(200);

    expect((await apiCall('GET', '/api/users/users-only')).status).toBe(401);
    expect((await apiCall('GET', '/api/users/users-only', studentToken)).status).toBe(403);
    const usersOnly = await apiCall('GET', '/api/users/users-only', adminToken);
    expect(usersOnly.status).toBe(200);
    expect(Array.isArray(usersOnly.data.users)).toBe(true);

    const quizProg = await apiCall('GET', '/api/quizzes/progress/user/101', studentToken);
    expect(quizProg.status).toBe(200);
    expect(quizProg.data.data.map((r) => r.id)).toEqual([2, 1]);
    expect(capturedSql.some((s) => s.includes('quiz_progress') && s.includes('ORDER BY id DESC'))).toBe(true);
  });
});
