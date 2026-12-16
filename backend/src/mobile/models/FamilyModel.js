// backend/src/mobile/models/FamilyModel.js
const db = require('../../config/db');
const { promisify } = require('util');

const query = promisify(db.query).bind(db);

class FamilyModel {
  static async getChildren(parentUserId) {
    const rows = await query(`
      SELECT 
        id,
        parent_user_id,
        name,
        avatar,
        class_level,
        age,
        stars_earned,
        is_active,
        created_at,
        updated_at
      FROM child_profiles 
      WHERE parent_user_id = ? AND is_active = 1
      ORDER BY created_at ASC
    `, [parentUserId]);

    return rows;
  }

  static async getChildById(id, parentUserId) {
    const rows = await query(`
      SELECT * FROM child_profiles 
      WHERE id = ? AND parent_user_id = ? AND is_active = 1
    `, [id, parentUserId]);
    return rows[0] || null;
  }

  static async addChild({ parentUserId, name, avatar = '🐼', classLevel = 'nursery', age = 4 }) {
    const result = await query(`
      INSERT INTO child_profiles 
        (parent_user_id, name, avatar, class_level, age, stars_earned, is_active)
      VALUES 
        (?, ?, ?, ?, ?, 0, 1)
    `, [parentUserId, String(name).trim(), avatar || '🐼', classLevel || 'nursery', Number(age) || 4]);

    return await this.getChildById(result.insertId, parentUserId);
  }

  static async updateChild(id, parentUserId, { name, avatar, classLevel, age, starsEarned }) {
    await query(`
      UPDATE child_profiles
      SET name = COALESCE(?, name),
          avatar = COALESCE(?, avatar),
          class_level = COALESCE(?, class_level),
          age = COALESCE(?, age),
          stars_earned = COALESCE(?, stars_earned)
      WHERE id = ? AND parent_user_id = ?
    `, [
      name ? String(name).trim() : null,
      avatar || null,
      classLevel || null,
      age ? Number(age) : null,
      starsEarned !== undefined ? Number(starsEarned) : null,
      id,
      parentUserId,
    ]);

    return await this.getChildById(id, parentUserId);
  }

  static async deleteChild(id, parentUserId) {
    const result = await query(`
      UPDATE child_profiles 
      SET is_active = 0 
      WHERE id = ? AND parent_user_id = ?
    `, [id, parentUserId]);

    return result.affectedRows > 0;
  }
}

module.exports = FamilyModel;
