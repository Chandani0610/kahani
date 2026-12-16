const db = require('../../config/db');
const { promisify } = require('util');

const query = promisify(db.query).bind(db);

class StoryCategoryModel {
  static async getAll(filters = {}) {
    let sql = 'SELECT * FROM categories WHERE 1=1';
    const params = [];

    if (filters.status) {
      sql += ' AND status = ?';
      params.push(filters.status);
    }

    if (filters.search) {
      sql += ' AND (name LIKE ? OR description LIKE ?)';
      const term = `%${filters.search}%`;
      params.push(term, term);
    }

    sql += ' ORDER BY name ASC';
    return await query(sql, params);
  }

  static async getById(id) {
    const sql = 'SELECT * FROM categories WHERE id = ?';
    const rows = await query(sql, [id]);
    return rows[0] || null;
  }

  static async getByName(name) {
    const sql = 'SELECT * FROM categories WHERE LOWER(name) = LOWER(?)';
    const rows = await query(sql, [name]);
    return rows[0] || null;
  }

  static async create(categoryData) {
    const { name, description = null, icon = null, status = 'active' } = categoryData;
    const sql = `
      INSERT INTO categories (name, description, icon, status)
      VALUES (?, ?, ?, ?)
    `;
    const result = await query(sql, [name, description, icon, status]);
    return await this.getById(result.insertId);
  }

  static async update(id, categoryData) {
    const { name, description, icon, status } = categoryData;
    const sql = `
      UPDATE categories
      SET name = COALESCE(?, name),
          description = COALESCE(?, description),
          icon = COALESCE(?, icon),
          status = COALESCE(?, status)
      WHERE id = ?
    `;
    await query(sql, [name, description, icon, status, id]);
    return await this.getById(id);
  }

  static async delete(id) {
    const result = await query('DELETE FROM categories WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
}

module.exports = StoryCategoryModel;
