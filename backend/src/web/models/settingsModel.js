const db = require('../../config/db');
const { promisify } = require('util');

const query = promisify(db.query).bind(db);

class SettingsModel {
  static async getAll() {
    const rows = await query('SELECT * FROM settings ORDER BY id ASC');
    const settingsMap = {};
    rows.forEach((row) => {
      settingsMap[row.setting_key] = row.setting_value;
    });
    return { list: rows, map: settingsMap };
  }

  static async getByKey(key) {
    const rows = await query('SELECT * FROM settings WHERE setting_key = ?', [key]);
    return rows[0] || null;
  }

  static async set(key, value) {
    const stringValue = value !== null && value !== undefined ? String(value) : '';
    const existing = await this.getByKey(key);
    if (existing) {
      await query(
        'UPDATE settings SET setting_value = ?, updated_at = NOW() WHERE setting_key = ?',
        [stringValue, key]
      );
    } else {
      await query(
        'INSERT INTO settings (setting_key, setting_value) VALUES (?, ?)',
        [key, stringValue]
      );
    }
    return await this.getByKey(key);
  }

  static async batchUpdate(settingsObject) {
    for (const [key, val] of Object.entries(settingsObject)) {
      await this.set(key, val);
    }
    return await this.getAll();
  }
}

module.exports = SettingsModel;
