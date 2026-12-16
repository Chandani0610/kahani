const db = require('../../config/db');
const { promisify } = require('util');
const bcrypt = require('bcryptjs');

const query = promisify(db.query).bind(db);

class WebUserModel {
  // ==========================================
  // Web / Admin Users
  // ==========================================
  static async getAll(filters = {}) {
    let sql = `
      SELECT 
        id, name, email, phone, role, status, profile_image, created_at, updated_at
      FROM users
      WHERE 1=1
    `;
    const params = [];

    if (filters.role) {
      sql += ' AND role = ?';
      params.push(filters.role);
    }
    if (filters.status) {
      sql += ' AND status = ?';
      params.push(filters.status);
    }
    if (filters.search) {
      sql += ' AND (name LIKE ? OR email LIKE ?)';
      const term = `%${filters.search}%`;
      params.push(term, term);
    }

    sql += ' ORDER BY created_at DESC';

    return await query(sql, params);
  }

  static async findById(id) {
    const sql = `
      SELECT 
        id, name, email, phone, role, status, profile_image, created_at, updated_at
      FROM users
      WHERE id = ?
    `;
    const rows = await query(sql, [id]);
    return rows[0] || null;
  }

  static async findByEmail(email) {
    const sql = 'SELECT * FROM users WHERE email = ?';
    const rows = await query(sql, [email]);
    return rows[0] || null;
  }

  static async create(userData) {
    const {
      name,
      email,
      password,
      phone,
      role = 'admin',
      status = 'active',
      profile_image,
    } = userData;

    const hashedPassword = await bcrypt.hash(password, 10);

    const sql = `
      INSERT INTO users
      (name, email, password, phone, role, status, profile_image)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    const result = await query(sql, [
      name,
      email,
      hashedPassword,
      phone || null,
      role,
      status,
      profile_image || null,
    ]);

    return result.insertId;
  }

  static async update(id, userData) {
    const {
      name,
      phone,
      role,
      status,
      profile_image,
    } = userData;

    const sql = `
      UPDATE users
      SET name = COALESCE(?, name),
          phone = COALESCE(?, phone),
          role = COALESCE(?, role),
          status = COALESCE(?, status),
          profile_image = COALESCE(?, profile_image)
      WHERE id = ?
    `;

    await query(sql, [
      name,
      phone,
      role,
      status,
      profile_image,
      id,
    ]);

    return await this.findById(id);
  }

  static async updatePassword(id, newPassword) {
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    const sql = 'UPDATE users SET password = ? WHERE id = ?';
    await query(sql, [hashedPassword, id]);
    return true;
  }

  static async delete(id) {
    const result = await query('DELETE FROM users WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
}

module.exports = WebUserModel;
