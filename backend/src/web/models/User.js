const db = require("../../config/db");
const { promisify } = require("util");
const bcrypt = require("bcryptjs");

const query = promisify(db.query).bind(db);

class UserModel {
  // ==========================================
  // Create User
  // ==========================================
  static async create(userData) {
    const {
      name,
      email,
      password,
      phone = null,
      role = 'user',
      status = 'active',
      profile_image = null,
    } = userData;

    const sql = `
      INSERT INTO users
      (name, email, password, phone, role, status, profile_image)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    try {
      const result = await query(sql, [
        name,
        email ? email.toLowerCase().trim() : null,
        password,
        phone,
        role,
        status,
        profile_image,
      ]);

      let newId = result.insertId;
      if (!newId) {
        const lastInsert = await query('SELECT LAST_INSERT_ID() AS id');
        newId = lastInsert[0]?.id;
      }
      if (newId) return Number(newId);
    } catch (insertErr) {
      const isMissingDefault =
        insertErr.code === 'ER_NO_DEFAULT_FOR_FIELD' ||
        insertErr.errno === 1364 ||
        String(insertErr.message).includes("Field 'id' doesn't have a default value");

      if (!isMissingDefault) {
        throw insertErr;
      }

      console.warn('Notice: Table users is missing AUTO_INCREMENT. Applying resilient fallback...');

      try {
        await query('ALTER TABLE users MODIFY COLUMN id INT NOT NULL AUTO_INCREMENT');
        const retryResult = await query(sql, [
          name,
          email ? email.toLowerCase().trim() : null,
          password,
          phone,
          role,
          status,
          profile_image,
        ]);
        if (retryResult.insertId) return Number(retryResult.insertId);
      } catch (_) {}

      const sqlWithId = `
        INSERT INTO users
        (id, name, email, password, phone, role, status, profile_image)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `;

      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          const maxRows = await query('SELECT COALESCE(MAX(id), 0) + 1 AS next_id FROM users');
          const nextId = Number(maxRows[0]?.next_id || 1) + attempt;

          const resWithId = await query(sqlWithId, [
            nextId,
            name,
            email ? email.toLowerCase().trim() : null,
            password,
            phone,
            role,
            status,
            profile_image,
          ]);

          return Number(resWithId.insertId || nextId);
        } catch (idErr) {
          if (attempt === 2) throw idErr;
        }
      }
    }

    const insertedUser = await this.findByEmail(email);
    if (insertedUser?.id) return Number(insertedUser.id);

    throw new Error('Unable to generate user ID for registration');
  }

  // ==========================================
  // Find User by Email
  // ==========================================
  static async findByEmail(email) {
    if (!email) return null;
    const clean = String(email).trim().toLowerCase();
    const sql = `
      SELECT * FROM users
      WHERE LOWER(TRIM(email)) = LOWER(?)
         OR (email LIKE '%@gmail.com' AND REPLACE(LOWER(email), '.', '') = REPLACE(LOWER(?), '.', ''))
      LIMIT 1
    `;
    const rows = await query(sql, [clean, clean]);
    return rows[0] || null;
  }

  // ==========================================
  // Find User by Email or Phone (Unified Login)
  // ==========================================
  static async findByEmailOrPhone(identifier) {
    if (!identifier) return null;
    const clean = String(identifier).trim();
    if (clean.includes("@")) {
      return await this.findByEmail(clean);
    }

    const digits = clean.replace(/\D/g, "");
    const last10 = digits.length >= 10 ? digits.slice(-10) : digits;

    const sql = `
      SELECT * FROM users
      WHERE email = ?
         OR phone = ?
         OR (phone IS NOT NULL AND RIGHT(REPLACE(REPLACE(phone, ' ', ''), '-', ''), 10) = ?)
         OR (email IS NOT NULL AND LOWER(email) = LOWER(?))
      LIMIT 1
    `;
    const rows = await query(sql, [clean, clean, last10 || clean, clean]);
    return rows[0] || null;
  }

  // ==========================================
  // Find User by ID
  // ==========================================
  static async findById(id) {
    const sql = `
      SELECT
        id,
        name,
        email,
        password,
        phone,
        profile_image,
        role,
        status,
        created_at,
        updated_at
      FROM users
      WHERE id = ?
    `;

    const rows = await query(sql, [id]);
    return rows[0] || null;
  }

  // ==========================================
  // Find Users by Role
  // ==========================================
  static async findByRole(role) {
    const sql = `
      SELECT
        id,
        name,
        email,
        phone,
        profile_image,
        role,
        status,
        created_at,
        updated_at
      FROM users
      WHERE role = ?
    `;

    return await query(sql, [role]);
  }

  // ==========================================
  // Get All Users
  // ==========================================
  static async findAll() {
    const sql = `
      SELECT
        id,
        name,
        email,
        phone,
        profile_image,
        role,
        status,
        created_at,
        updated_at
      FROM users
      ORDER BY created_at DESC
    `;

    return await query(sql);
  }

  // ==========================================
  // Update User
  // ==========================================
  static async update(id, userData) {
    const {
      name,
      email,
      phone,
      role,
      status,
      profile_image,
    } = userData;

    let sql = `
      UPDATE users
      SET
        name = COALESCE(?, name),
        email = COALESCE(?, email),
        phone = COALESCE(?, phone),
        role = COALESCE(?, role),
        status = COALESCE(?, status)
    `;
    const params = [name, email, phone, role, status];

    if (profile_image !== undefined) {
      sql += `, profile_image = ?`;
      params.push(profile_image);
    }

    sql += ` WHERE id = ?`;
    params.push(id);

    const result = await query(sql, params);
    return result.affectedRows > 0;
  }

  // ==========================================
  // Update Password
  // ==========================================
  static async updatePassword(id, hashedPassword) {
    const sql = `UPDATE users SET password = ? WHERE id = ?`;
    const result = await query(sql, [hashedPassword, id]);
    return result.affectedRows > 0;
  }

  // ==========================================
  // ==========================================
  // Update Last Login
  // ==========================================
  static async updateLastLogin(id) {
    try {
      await query(`UPDATE users SET updated_at = NOW() WHERE id = ?`, [id]);
    } catch (_) {}
  }

  // ==========================================
  // Delete User
  // ==========================================
  static async delete(id) {
    const sql = "DELETE FROM users WHERE id = ?";
    const result = await query(sql, [id]);
    return result.affectedRows > 0;
  }

  // ==========================================
  // Dashboard Stats
  // ==========================================
  static async getStats() {
    const sql = `
      SELECT
        COUNT(*) AS totalUsers,
        SUM(CASE WHEN role='admin' OR role='superadmin' THEN 1 ELSE 0 END) AS admins,
        SUM(CASE WHEN role='user' THEN 1 ELSE 0 END) AS users,
        SUM(CASE WHEN status='active' THEN 1 ELSE 0 END) AS activeUsers,
        SUM(CASE WHEN status='inactive' THEN 1 ELSE 0 END) AS inactiveUsers
      FROM users
    `;

    const rows = await query(sql);
    return rows[0];
  }

  // ==========================================
  // Record Login Log & Session
  // ==========================================
  static async logLogin({ userId = null, email = null, platform = 'web', status = 'success', failureReason = null, ip = null, userAgent = null } = {}) {
    try {
      await query(`
        INSERT INTO login_logs (user_id, email, login_type, platform, ip_address, user_agent, status, failure_reason)
        VALUES (?, ?, 'email', ?, ?, ?, ?, ?)
      `, [userId, email, platform, ip, userAgent, status, failureReason]);
    } catch (_) {}
  }

  static async createSession({ userId, token, platform = 'web', ip = null, userAgent = null } = {}) {
    try {
      await query(`
        INSERT INTO user_sessions (user_id, token, device_type, ip_address, user_agent, is_active)
        VALUES (?, ?, ?, ?, ?, 1)
      `, [userId, token, platform, ip, userAgent]);
    } catch (_) {}
  }

  // ==========================================
  // Create Default Admin
  // ==========================================
  static async initializeAdmin() {
    const adminEmail = "admin@kahaniland.com";
    const adminPassword = "Admin@123";

    const existing = await this.findByEmail(adminEmail);

    if (!existing) {
      const hashedPassword = await bcrypt.hash(adminPassword, 10);

      await this.create({
        name: "Admin",
        email: adminEmail,
        password: hashedPassword,
        phone: "8888888888",
        role: "admin",
        status: "active",
      });

      console.log("====================================");
      console.log("✅ Default Admin Created");
      console.log("Email    :", adminEmail);
      console.log("Password :", adminPassword);
      console.log("====================================");
    }
  }
}

module.exports = UserModel;