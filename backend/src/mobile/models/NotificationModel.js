// backend/src/mobile/models/NotificationModel.js
const db = require('../../config/db');
const { promisify } = require('util');

const query = promisify(db.query).bind(db);

class NotificationModel {
  static async getForUser(userId) {
    const rows = await query(`
      SELECT 
        id,
        user_id,
        title,
        message,
        category,
        icon,
        action_route,
        is_read,
        created_at
      FROM notifications
      WHERE user_id = ? OR user_id IS NULL
      ORDER BY created_at DESC
      LIMIT 50
    `, [userId]);

    const unreadCount = rows.filter((r) => !r.is_read).length;

    return {
      notifications: rows,
      unreadCount,
    };
  }

  static async markAsRead(id, userId) {
    await query(`
      UPDATE notifications
      SET is_read = 1
      WHERE id = ? AND (user_id = ? OR user_id IS NULL)
    `, [id, userId]);
    return true;
  }

  static async markAllAsRead(userId) {
    await query(`
      UPDATE notifications
      SET is_read = 1
      WHERE user_id = ? OR user_id IS NULL
    `, [userId]);
    return true;
  }

  static async delete(id, userId) {
    await query(`
      DELETE FROM notifications
      WHERE id = ? AND (user_id = ? OR user_id IS NULL)
    `, [id, userId]);
    return true;
  }

  static async create({ userId = null, title, message, category = 'general', icon = 'notifications', actionRoute = null }) {
    const result = await query(`
      INSERT INTO notifications (user_id, title, message, category, icon, action_route, is_read)
      VALUES (?, ?, ?, ?, ?, ?, 0)
    `, [userId, title, message, category, icon, actionRoute]);
    return result.insertId;
  }
}

module.exports = NotificationModel;
