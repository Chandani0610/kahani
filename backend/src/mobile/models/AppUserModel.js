const db = require('../../config/db');
const { promisify } = require('util');
const bcrypt = require('bcryptjs');

const query = promisify(db.query).bind(db);

class AppUserModel {
  // ==========================================
  // Unified Users (App + Web)
  // ==========================================
  static async getAll(filters = {}) {
    let sql = `
      SELECT 
        id, name, email, phone, avatar, class_level, parent_name, 
        parent_phone, age, stars_earned, role, status, last_login, created_at, updated_at
      FROM users
      WHERE 1=1
    `;
    const params = [];

    if (filters.status) {
      sql += ' AND status = ?';
      params.push(filters.status);
    }
    if (filters.class_level) {
      sql += ' AND class_level = ?';
      params.push(filters.class_level);
    }
    if (filters.search) {
      sql += ' AND (name LIKE ? OR email LIKE ? OR phone LIKE ? OR parent_name LIKE ?)';
      const term = `%${filters.search}%`;
      params.push(term, term, term, term);
    }

    sql += ' ORDER BY created_at DESC';

    return await query(sql, params);
  }

  static async findById(id) {
    const sql = `
      SELECT 
        id, name, email, phone, avatar, class_level, parent_name, 
        parent_phone, age, stars_earned, role, status, last_login, created_at, updated_at
      FROM users
      WHERE id = ?
    `;
    const rows = await query(sql, [id]);
    return rows[0] || null;
  }

  static async findByPhoneOrEmail(identifier) {
    if (!identifier) return null;
    const cleanId = String(identifier).trim();
    const digits = cleanId.replace(/\D/g, '');
    const last10 = digits.length >= 10 ? digits.slice(-10) : digits;

    const sql = `
      SELECT * FROM users
      WHERE phone = ? 
         OR email = ?
         OR (phone IS NOT NULL AND RIGHT(REPLACE(REPLACE(phone, ' ', ''), '-', ''), 10) = ?)
         OR (email IS NOT NULL AND LOWER(email) = LOWER(?))
      LIMIT 1
    `;
    const rows = await query(sql, [cleanId, cleanId, last10 || cleanId, cleanId]);
    return rows[0] || null;
  }

  static async create(userData) {
    const {
      name,
      email,
      phone,
      password,
      avatar = '🐼',
      class_level = 'nursery',
      parent_name,
      parent_phone,
      age = 4,
    } = userData;

    if (!password) {
      throw new Error('Password is required for user registration');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const cleanPhone = phone ? String(phone).replace(/\D/g, '').slice(-10) : null;
    const cleanParentPhone = parent_phone ? String(parent_phone).replace(/\D/g, '').slice(-10) : cleanPhone;
    const userEmail = email ? String(email).trim().toLowerCase() : `student_${cleanPhone || Date.now()}@kahaniland.com`;

    const sql = `
      INSERT INTO users
      (name, email, phone, password, avatar, class_level, parent_name, parent_phone, age, stars_earned, role, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 'user', 'active')
    `;

    try {
      const result = await query(sql, [
        name,
        userEmail,
        cleanPhone,
        hashedPassword,
        avatar || '🐼',
        class_level,
        parent_name || null,
        cleanParentPhone,
        age,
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

      // Attempt 1: Enable AUTO_INCREMENT on-the-fly and retry
      try {
        await query('ALTER TABLE users MODIFY COLUMN id INT NOT NULL AUTO_INCREMENT');
        const retryResult = await query(sql, [
          name,
          userEmail,
          cleanPhone,
          hashedPassword,
          avatar || '🐼',
          class_level,
          parent_name || null,
          cleanParentPhone,
          age,
        ]);
        if (retryResult.insertId) return Number(retryResult.insertId);
      } catch (alterErr) {
        console.warn('Notice: Auto ALTER TABLE fallback was not permitted:', alterErr.message);
      }

      // Attempt 2: Explicit ID insertion with MAX(id) + 1 retry loop
      const sqlWithId = `
        INSERT INTO users
        (id, name, email, phone, password, avatar, class_level, parent_name, parent_phone, age, stars_earned, role, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 'user', 'active')
      `;

      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          const maxRows = await query('SELECT COALESCE(MAX(id), 0) + 1 AS next_id FROM users');
          const nextId = Number(maxRows[0]?.next_id || 1) + attempt;

          const resWithId = await query(sqlWithId, [
            nextId,
            name,
            userEmail,
            cleanPhone,
            hashedPassword,
            avatar || '🐼',
            class_level,
            parent_name || null,
            cleanParentPhone,
            age,
          ]);

          return Number(resWithId.insertId || nextId);
        } catch (idErr) {
          if (attempt === 2) throw idErr;
        }
      }
    }

    const insertedUser = await this.findByPhoneOrEmail(cleanPhone || userEmail);
    if (insertedUser?.id) return Number(insertedUser.id);

    throw new Error('Unable to generate user ID for registration');
  }

  static async update(id, userData) {
    const {
      name,
      email,
      phone,
      avatar,
      class_level,
      parent_name,
      parent_phone,
      age,
      status,
      stars_earned,
      total_stars,
    } = userData;

    const starsToUpdate = stars_earned !== undefined ? stars_earned : total_stars;

    const sql = `
      UPDATE users
      SET name = COALESCE(?, name),
          email = COALESCE(?, email),
          phone = COALESCE(?, phone),
          avatar = COALESCE(?, avatar),
          class_level = COALESCE(?, class_level),
          parent_name = COALESCE(?, parent_name),
          parent_phone = COALESCE(?, parent_phone),
          age = COALESCE(?, age),
          status = COALESCE(?, status),
          stars_earned = COALESCE(?, stars_earned)
      WHERE id = ?
    `;

    await query(sql, [
      name,
      email,
      phone,
      avatar,
      class_level,
      parent_name,
      parent_phone,
      age,
      status,
      starsToUpdate,
      id,
    ]);

    return await this.findById(id);
  }

  static async updateLastLogin(id) {
    const sql = 'UPDATE users SET last_login = NOW() WHERE id = ?';
    await query(sql, [id]);
  }

  static async updatePassword(id, hashedPassword) {
    const sql = 'UPDATE users SET password = ? WHERE id = ?';
    await query(sql, [hashedPassword, id]);
  }

  static async updateStatus(id, status) {
    const sql = 'UPDATE users SET status = ? WHERE id = ?';
    await query(sql, [status, id]);
    return await this.findById(id);
  }

  static async delete(id) {
    const result = await query('DELETE FROM users WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }

  static async getStats() {
    const sql = `
      SELECT
        COUNT(*) as total_users,
        SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as active_users,
        SUM(COALESCE(stars_earned, 0)) as total_stars_earned,
        COUNT(DISTINCT class_level) as active_classes
      FROM users
    `;
    const rows = await query(sql);
    return rows[0];
  }
}

module.exports = AppUserModel;
