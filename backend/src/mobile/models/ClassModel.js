const db = require('../../config/db');
const { promisify } = require('util');

const query = promisify(db.query).bind(db);

class ClassModel {
  // ==========================================
  // Classes
  // ==========================================
  static async getAllClasses(includeInactive = false) {
    const sql = includeInactive
      ? 'SELECT * FROM classes ORDER BY display_order ASC'
      : 'SELECT * FROM classes WHERE is_active = TRUE ORDER BY display_order ASC';
    return await query(sql);
  }

  static async getClassById(id) {
    const rows = await query('SELECT * FROM classes WHERE id = ?', [id]);
    return rows[0] || null;
  }

  static async getClassByKey(classKey) {
    const rows = await query('SELECT * FROM classes WHERE class_key = ?', [classKey]);
    return rows[0] || null;
  }

  static async createClass(classData) {
    const {
      class_key,
      class_name,
      level_id,
      image_key,
      gradient_start,
      gradient_end,
      display_order = 0,
      is_active = true,
    } = classData;

    const sql = `
      INSERT INTO classes
      (class_key, class_name, level_id, image_key, gradient_start, gradient_end, display_order, is_active)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const result = await query(sql, [
      class_key,
      class_name,
      level_id || class_key,
      image_key || class_key,
      gradient_start || '#4ECDC4',
      gradient_end || '#44A08D',
      display_order,
      is_active,
    ]);

    return result.insertId;
  }

  static async updateClass(id, classData) {
    const {
      class_name,
      image_key,
      gradient_start,
      gradient_end,
      display_order,
      is_active,
    } = classData;

    const sql = `
      UPDATE classes
      SET class_name = COALESCE(?, class_name),
          image_key = COALESCE(?, image_key),
          gradient_start = COALESCE(?, gradient_start),
          gradient_end = COALESCE(?, gradient_end),
          display_order = COALESCE(?, display_order),
          is_active = COALESCE(?, is_active)
      WHERE id = ?
    `;

    await query(sql, [
      class_name ?? null,
      image_key ?? null,
      gradient_start ?? null,
      gradient_end ?? null,
      display_order ?? null,
      is_active !== undefined ? is_active : null,
      id,
    ]);

    return await this.getClassById(id);
  }

  static async deleteClass(id) {
    const result = await query('DELETE FROM classes WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }

  // ==========================================
  // Class Subjects
  // ==========================================
  static async getSubjectsByClass(classKeyOrId, includeInactive = false) {
    let sql = `
      SELECT cs.*, c.class_name, c.class_key
      FROM class_subjects cs
      JOIN classes c ON cs.class_id = c.id
      WHERE (c.class_key = ? OR c.id = ?)
    `;

    if (!includeInactive) {
      sql += ' AND cs.is_active = TRUE';
    }

    sql += ' ORDER BY cs.display_order ASC';

    return await query(sql, [classKeyOrId, classKeyOrId]);
  }

  static async getAllSubjects(includeInactive = false) {
    let sql = `
      SELECT cs.*, c.class_name, c.class_key
      FROM class_subjects cs
      JOIN classes c ON cs.class_id = c.id
    `;
    if (!includeInactive) {
      sql += ' WHERE cs.is_active = TRUE';
    }
    sql += ' ORDER BY c.display_order ASC, cs.display_order ASC';
    return await query(sql);
  }

  static async getSubjectById(id) {
    const rows = await query(`
      SELECT cs.*, c.class_name, c.class_key
      FROM class_subjects cs
      JOIN classes c ON cs.class_id = c.id
      WHERE cs.id = ?
    `, [id]);
    return rows[0] || null;
  }

  static async createSubject(subjectData) {
    const {
      class_id,
      subject_key,
      subject_name,
      icon = '📚',
      color = '#FF6B6B',
      screen_name,
      display_order = 0,
      is_active = true,
    } = subjectData;

    const sql = `
      INSERT INTO class_subjects
      (class_id, subject_key, subject_name, icon, color, screen_name, display_order, is_active)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const result = await query(sql, [
      class_id,
      subject_key,
      subject_name,
      icon,
      color,
      screen_name || subject_name,
      display_order,
      is_active,
    ]);

    return result.insertId;
  }

  static async updateSubject(id, subjectData) {
    const {
      subject_name,
      icon,
      color,
      screen_name,
      display_order,
      is_active,
    } = subjectData;

    const sql = `
      UPDATE class_subjects
      SET subject_name = COALESCE(?, subject_name),
          icon = COALESCE(?, icon),
          color = COALESCE(?, color),
          screen_name = COALESCE(?, screen_name),
          display_order = COALESCE(?, display_order),
          is_active = COALESCE(?, is_active)
      WHERE id = ?
    `;

    await query(sql, [
      subject_name ?? null,
      icon ?? null,
      color ?? null,
      screen_name ?? null,
      display_order ?? null,
      is_active !== undefined ? is_active : null,
      id,
    ]);

    return await this.getSubjectById(id);
  }

  static async deleteSubject(id) {
    const result = await query('DELETE FROM class_subjects WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
}

module.exports = ClassModel;
