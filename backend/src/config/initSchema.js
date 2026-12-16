// backend/src/config/initSchema.js
const db = require('./db');
const { promisify } = require('util');

const query = promisify(db.query).bind(db);

/**
 * Ensures all required mobile app tables and columns exist in MySQL.
 * Runs safely when MySQL pool connects. Never throws fatal errors.
 */
async function initializeSchema() {
  try {
    console.log('🔄 Checking & initializing KahaniLand app schema...');

    // 1. Game Progress Table (Mini-games stars, high scores, levels)
    await query(`
      CREATE TABLE IF NOT EXISTS game_progress (
        id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        game_key VARCHAR(64) NOT NULL,
        high_score INT NOT NULL DEFAULT 0,
        stars_earned INT NOT NULL DEFAULT 0,
        level_unlocked INT NOT NULL DEFAULT 1,
        times_played INT NOT NULL DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY uq_user_game (user_id, game_key),
        INDEX idx_game_user (user_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // 2. Notifications Table (System & personalized alerts for kids/parents)
    await query(`
      CREATE TABLE IF NOT EXISTS notifications (
        id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        user_id INT NULL,
        title VARCHAR(255) NOT NULL,
        message TEXT NOT NULL,
        category VARCHAR(50) DEFAULT 'general',
        icon VARCHAR(50) DEFAULT 'notifications',
        action_route VARCHAR(100) NULL,
        is_read TINYINT(1) DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_notif_user (user_id),
        INDEX idx_notif_read (is_read)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // 3. User Rewards & Daily Streak Table (Coins, gems, streak, daily wheel spin)
    await query(`
      CREATE TABLE IF NOT EXISTS user_rewards (
        id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL UNIQUE,
        coins INT NOT NULL DEFAULT 100,
        gems INT NOT NULL DEFAULT 10,
        daily_streak INT NOT NULL DEFAULT 1,
        last_spin_date DATE NULL,
        last_active_date DATE NULL,
        badges JSON NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_rewards_user (user_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // 4. Multi-Child / Family Profiles Table
    await query(`
      CREATE TABLE IF NOT EXISTS child_profiles (
        id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        parent_user_id INT NOT NULL,
        name VARCHAR(100) NOT NULL,
        avatar VARCHAR(255) DEFAULT '🐼',
        class_level VARCHAR(50) DEFAULT 'nursery',
        age INT DEFAULT 4,
        stars_earned INT DEFAULT 0,
        is_active TINYINT(1) DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_child_parent (parent_user_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // 5. Ensure `audio_url` exists in `stories` table
    try {
      const storyCols = await query(`
        SELECT COLUMN_NAME 
        FROM INFORMATION_SCHEMA.COLUMNS 
        WHERE TABLE_SCHEMA = DATABASE() 
          AND TABLE_NAME = 'stories' 
          AND COLUMN_NAME = 'audio_url'
      `);
      if (storyCols.length === 0) {
        await query(`ALTER TABLE stories ADD COLUMN audio_url VARCHAR(500) NULL`);
        console.log('✅ Added audio_url column to stories table');
      }
    } catch (colErr) {
      console.warn('ℹ️ audio_url column check note:', colErr.message);
    }

    // 6. Seed welcoming default broadcast notifications if table is empty
    try {
      const notifCount = await query(`SELECT COUNT(*) AS cnt FROM notifications`);
      if (notifCount[0]?.cnt === 0) {
        await query(`
          INSERT INTO notifications (user_id, title, message, category, icon, action_route) VALUES
          (NULL, 'Welcome to KahaniLand! 🌸', 'Explore magical moral stories, animated classes, and fun learning mini-games!', 'general', 'sparkles', 'Home'),
          (NULL, 'Daily Learning Streak Active! 🔥', 'Keep reading and playing quizzes daily to earn shiny gold stars & gems!', 'reward', 'flame', 'Rewards'),
          (NULL, 'New Nursery & Class 1 Lessons Added 📚', 'Check out the new alphabet, phonics, and number games in your classroom.', 'general', 'book', 'MyClasses')
        `);
        console.log('✅ Seeded default broadcast notifications');
      }
    } catch (_) {}

    console.log('✅ KahaniLand app schema verified successfully');
  } catch (err) {
    console.warn('⚠️ initializeSchema warning:', err.message);
  }
}

module.exports = { initializeSchema };
