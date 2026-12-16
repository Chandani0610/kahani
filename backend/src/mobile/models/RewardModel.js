// backend/src/mobile/models/RewardModel.js
const db = require('../../config/db');
const { promisify } = require('util');

const query = promisify(db.query).bind(db);

class RewardModel {
  static async getOrCreate(userId) {
    let rows = await query('SELECT * FROM user_rewards WHERE user_id = ?', [userId]);

    if (rows.length === 0) {
      await query(`
        INSERT INTO user_rewards (user_id, coins, gems, daily_streak, last_spin_date, last_active_date, badges)
        VALUES (?, 100, 10, 1, NULL, CURDATE(), '["Welcome Explorer 🎒"]')
        ON DUPLICATE KEY UPDATE user_id = user_id
      `, [userId]);

      rows = await query('SELECT * FROM user_rewards WHERE user_id = ?', [userId]);
    }

    const reward = rows[0] || {
      coins: 100,
      gems: 10,
      daily_streak: 1,
      last_spin_date: null,
      last_active_date: null,
      badges: ['Welcome Explorer 🎒'],
    };

    const todayStr = new Date().toISOString().split('T')[0];
    const lastSpinStr = reward.last_spin_date
      ? new Date(reward.last_spin_date).toISOString().split('T')[0]
      : null;

    const canSpinToday = lastSpinStr !== todayStr;

    let parsedBadges = [];
    try {
      parsedBadges = typeof reward.badges === 'string'
        ? JSON.parse(reward.badges)
        : (reward.badges || ['Welcome Explorer 🎒']);
    } catch (_) {
      parsedBadges = ['Welcome Explorer 🎒'];
    }

    return {
      coins: Number(reward.coins) || 0,
      gems: Number(reward.gems) || 0,
      daily_streak: Number(reward.daily_streak) || 1,
      last_spin_date: reward.last_spin_date,
      can_spin_today: canSpinToday,
      badges: parsedBadges,
    };
  }

  static async claimDailySpin(userId, { coins = 50, gems = 2 } = {}) {
    const current = await this.getOrCreate(userId);
    if (!current.can_spin_today) {
      throw new Error('Daily gift already claimed for today. Come back tomorrow! 🎁');
    }

    const awardedCoins = Math.max(10, Math.min(500, Number(coins) || 50));
    const awardedGems = Math.max(1, Math.min(20, Number(gems) || 2));

    await query(`
      UPDATE user_rewards
      SET coins = coins + ?,
          gems = gems + ?,
          daily_streak = daily_streak + 1,
          last_spin_date = CURDATE(),
          last_active_date = CURDATE()
      WHERE user_id = ?
    `, [awardedCoins, awardedGems, userId]);

    return {
      awardedCoins,
      awardedGems,
      wallet: await this.getOrCreate(userId),
    };
  }

  static async addRewards(userId, { coins = 0, gems = 0, badge = null }) {
    await this.getOrCreate(userId);

    const addC = Math.max(0, Number(coins) || 0);
    const addG = Math.max(0, Number(gems) || 0);

    if (addC > 0 || addG > 0) {
      await query(`
        UPDATE user_rewards
        SET coins = coins + ?,
            gems = gems + ?,
            last_active_date = CURDATE()
        WHERE user_id = ?
      `, [addC, addG, userId]);
    }

    if (badge && typeof badge === 'string') {
      const rows = await query('SELECT badges FROM user_rewards WHERE user_id = ?', [userId]);
      let badges = [];
      try {
        badges = typeof rows[0]?.badges === 'string' ? JSON.parse(rows[0].badges) : (rows[0]?.badges || []);
      } catch (_) {
        badges = [];
      }

      if (!badges.includes(badge)) {
        badges.push(badge);
        await query('UPDATE user_rewards SET badges = ? WHERE user_id = ?', [JSON.stringify(badges), userId]);
      }
    }

    return await this.getOrCreate(userId);
  }
}

module.exports = RewardModel;
