// backend/src/mobile/models/GameModel.js
const db = require('../../config/db');
const { promisify } = require('util');

const query = promisify(db.query).bind(db);

class GameModel {
  static async getUserProgress(userId) {
    const rows = await query(`
      SELECT 
        game_key,
        high_score,
        stars_earned,
        level_unlocked,
        times_played,
        updated_at
      FROM game_progress 
      WHERE user_id = ? 
      ORDER BY updated_at DESC
    `, [userId]);

    const totalStars = rows.reduce((sum, r) => sum + (Number(r.stars_earned) || 0), 0);
    const progressMap = {};
    for (const r of rows) {
      progressMap[r.game_key] = {
        high_score: Number(r.high_score) || 0,
        stars_earned: Number(r.stars_earned) || 0,
        level_unlocked: Number(r.level_unlocked) || 1,
        times_played: Number(r.times_played) || 0,
        updated_at: r.updated_at,
      };
    }

    return {
      games: rows,
      progressMap,
      totalStars,
    };
  }

  static async saveScore({ userId, gameKey, score = 0, stars = 0, levelUnlocked = 1 }) {
    const cleanGameKey = String(gameKey).trim();
    const cleanScore = Math.max(0, Number(score) || 0);
    const cleanStars = Math.max(0, Number(stars) || 0);
    const cleanLevel = Math.max(1, Number(levelUnlocked) || 1);

    const sql = `
      INSERT INTO game_progress 
        (user_id, game_key, high_score, stars_earned, level_unlocked, times_played)
      VALUES 
        (?, ?, ?, ?, ?, 1)
      ON DUPLICATE KEY UPDATE
        high_score = GREATEST(high_score, VALUES(high_score)),
        stars_earned = GREATEST(stars_earned, VALUES(stars_earned)),
        level_unlocked = GREATEST(level_unlocked, VALUES(level_unlocked)),
        times_played = times_played + 1,
        updated_at = NOW()
    `;

    await query(sql, [userId, cleanGameKey, cleanScore, cleanStars, cleanLevel]);

    // Also update overall stars_earned in users table if new stars were earned
    if (cleanStars > 0) {
      try {
        await query(`
          UPDATE users 
          SET stars_earned = COALESCE(stars_earned, 0) + ? 
          WHERE id = ?
        `, [cleanStars, userId]);
      } catch (_) {}
    }

    return await this.getUserProgress(userId);
  }
}

module.exports = GameModel;
