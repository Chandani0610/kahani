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

    // 0. Core Unified Tables (Safe CREATE TABLE IF NOT EXISTS - never drops or overwrites)
    await query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(150) NOT NULL,
        email VARCHAR(191) NULL UNIQUE,
        phone VARCHAR(30) NULL,
        password VARCHAR(255) NOT NULL,
        avatar VARCHAR(500) DEFAULT '🐼',
        profile_image VARCHAR(500) NULL,
        class_level VARCHAR(50) DEFAULT 'nursery',
        parent_name VARCHAR(150) NULL,
        parent_phone VARCHAR(30) NULL,
        age INT DEFAULT 4,
        stars_earned INT NOT NULL DEFAULT 0,
        role VARCHAR(50) NOT NULL DEFAULT 'user',
        status VARCHAR(30) NOT NULL DEFAULT 'active',
        last_login TIMESTAMP NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_users_phone (phone),
        INDEX idx_users_role_status (role, status)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS login_logs (
        id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        user_id INT NULL,
        email VARCHAR(191) NULL,
        login_type VARCHAR(50) DEFAULT 'email',
        platform VARCHAR(50) DEFAULT 'web',
        ip_address VARCHAR(100) NULL,
        user_agent TEXT NULL,
        status VARCHAR(30) DEFAULT 'success',
        failure_reason VARCHAR(255) NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_login_user (user_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS user_sessions (
        id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        token TEXT NOT NULL,
        device_type VARCHAR(50) DEFAULT 'web',
        ip_address VARCHAR(100) NULL,
        user_agent TEXT NULL,
        is_active TINYINT(1) DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_session_user (user_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS user_activity_logs (
        id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        user_id INT NULL,
        action VARCHAR(100) NOT NULL,
        details TEXT NULL,
        ip_address VARCHAR(100) NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_activity_user (user_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS categories (
        id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(120) NOT NULL,
        description TEXT NULL,
        icon VARCHAR(255) NULL,
        status VARCHAR(30) NOT NULL DEFAULT 'active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS stories (
        id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        category_id INT NULL,
        author_id INT NULL,
        title VARCHAR(255) NOT NULL,
        slug VARCHAR(255) NULL,
        image VARCHAR(500) NULL,
        banner_image VARCHAR(500) NULL,
        audio_url VARCHAR(500) NULL,
        age_group VARCHAR(50) NULL,
        read_time VARCHAR(50) NULL,
        language VARCHAR(50) DEFAULT 'English',
        description TEXT NULL,
        story LONGTEXT NULL,
        content LONGTEXT NULL,
        moral TEXT NULL,
        setting VARCHAR(255) NULL,
        story_key VARCHAR(120) NULL,
        emoji VARCHAR(50) NULL,
        color VARCHAR(50) NULL,
        gradient_start VARCHAR(50) NULL,
        gradient_middle VARCHAR(50) NULL,
        gradient_end VARCHAR(50) NULL,
        views INT NOT NULL DEFAULT 0,
        likes INT NOT NULL DEFAULT 0,
        featured TINYINT(1) NOT NULL DEFAULT 0,
        status VARCHAR(30) NOT NULL DEFAULT 'published',
        sort_order INT NOT NULL DEFAULT 0,
        is_active TINYINT(1) NOT NULL DEFAULT 1,
        class_id VARCHAR(50) NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_stories_category (category_id),
        INDEX idx_stories_class (class_id),
        INDEX idx_stories_status (status)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS story_characters (
        id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        story_id INT NOT NULL,
        name VARCHAR(150) NOT NULL,
        role VARCHAR(100) NULL,
        description TEXT NULL,
        avatar VARCHAR(500) NULL,
        sort_order INT NOT NULL DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_char_story (story_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS videos (
        id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT NULL,
        youtube_url VARCHAR(500) NULL,
        youtube_video_id VARCHAR(64) NULL,
        thumbnail VARCHAR(500) NULL,
        category VARCHAR(100) NULL,
        duration VARCHAR(50) NULL,
        class_id VARCHAR(50) NULL,
        video_source VARCHAR(30) NOT NULL DEFAULT 'MANUAL',
        video_type VARCHAR(20) NOT NULL DEFAULT 'LONG',
        video_type_override VARCHAR(20) NOT NULL DEFAULT 'AUTO',
        sync_status VARCHAR(30) NOT NULL DEFAULT 'MANUAL',
        is_visible TINYINT(1) NOT NULL DEFAULT 1,
        is_embeddable TINYINT(1) NOT NULL DEFAULT 1,
        youtube_privacy_status VARCHAR(30) NOT NULL DEFAULT 'public',
        published_at DATETIME NULL,
        views INT NOT NULL DEFAULT 0,
        status VARCHAR(30) NOT NULL DEFAULT 'active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY uq_youtube_video_id (youtube_video_id),
        INDEX idx_videos_status (status, is_visible)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS newsletters (
        id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        email VARCHAR(191) NOT NULL UNIQUE,
        status VARCHAR(30) NOT NULL DEFAULT 'subscribed',
        subscribed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS contacts (
        id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(150) NOT NULL,
        email VARCHAR(191) NOT NULL,
        phone VARCHAR(30) NULL,
        subject VARCHAR(255) NULL,
        message TEXT NOT NULL,
        status VARCHAR(30) NOT NULL DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS settings (
        id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        setting_key VARCHAR(120) NOT NULL UNIQUE,
        setting_value TEXT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS classes (
        id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        class_key VARCHAR(50) NOT NULL UNIQUE,
        class_name VARCHAR(100) NOT NULL,
        level_id VARCHAR(50) NULL,
        image_key VARCHAR(50) NULL,
        gradient_start VARCHAR(30) DEFAULT '#4ECDC4',
        gradient_end VARCHAR(30) DEFAULT '#44A08D',
        display_order INT NOT NULL DEFAULT 0,
        is_active TINYINT(1) NOT NULL DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS class_subjects (
        id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        class_id INT NOT NULL,
        subject_key VARCHAR(50) NOT NULL,
        subject_name VARCHAR(100) NOT NULL,
        icon VARCHAR(50) DEFAULT '📚',
        color VARCHAR(30) DEFAULT '#FF6B6B',
        screen_name VARCHAR(100) NULL,
        display_order INT NOT NULL DEFAULT 0,
        is_active TINYINT(1) NOT NULL DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_cs_class (class_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS lesson_progress (
        id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        class_key VARCHAR(50) NOT NULL,
        subject_key VARCHAR(50) NOT NULL,
        lesson_id VARCHAR(100) NULL,
        lesson_title VARCHAR(255) NOT NULL,
        status VARCHAR(30) NOT NULL DEFAULT 'completed',
        score INT NOT NULL DEFAULT 100,
        completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY uq_user_lesson (user_id, class_key, subject_key, lesson_title),
        INDEX idx_lp_user (user_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS quiz_questions (
        id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        class_key VARCHAR(50) NOT NULL,
        subject_key VARCHAR(50) NOT NULL,
        level VARCHAR(50) DEFAULT 'easy',
        question TEXT NOT NULL,
        option_a VARCHAR(255) NULL,
        option_b VARCHAR(255) NULL,
        option_c VARCHAR(255) NULL,
        option_d VARCHAR(255) NULL,
        correct_option INT NOT NULL DEFAULT 1,
        options JSON NULL,
        correct_answer INT NOT NULL DEFAULT 0,
        emoji VARCHAR(50) NULL,
        hint TEXT NULL,
        explanation TEXT NULL,
        sort_order INT NOT NULL DEFAULT 0,
        is_active TINYINT(1) NOT NULL DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_qq_class_subject (class_key, subject_key)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS quiz_progress (
        id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        app_user_id INT NOT NULL,
        class_key VARCHAR(50) NOT NULL,
        subject_key VARCHAR(50) NOT NULL,
        score INT NOT NULL DEFAULT 0,
        total_questions INT NOT NULL DEFAULT 0,
        percentage DECIMAL(5,2) NOT NULL DEFAULT 0.00,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_qp_user (app_user_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS subscription_plans (
        id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(120) NOT NULL,
        slug VARCHAR(120) NOT NULL UNIQUE,
        description TEXT NULL,
        price DECIMAL(10,2) NOT NULL DEFAULT 0.00,
        currency VARCHAR(10) NOT NULL DEFAULT 'INR',
        billing_cycle VARCHAR(30) NOT NULL DEFAULT 'monthly',
        duration_days INT NOT NULL DEFAULT 30,
        class_id INT NULL,
        status VARCHAR(30) NOT NULL DEFAULT 'active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS subscriptions (
        id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        plan_id INT NULL,
        class_id INT NULL,
        start_date DATETIME NOT NULL,
        end_date DATETIME NOT NULL,
        status VARCHAR(30) NOT NULL DEFAULT 'active',
        auto_renew TINYINT(1) NOT NULL DEFAULT 0,
        amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
        billing_cycle VARCHAR(30) NOT NULL DEFAULT 'monthly',
        notes TEXT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_sub_user (user_id),
        INDEX idx_sub_status (status)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS payments (
        id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        subscription_id INT NULL,
        class_id INT NULL,
        order_id VARCHAR(120) NOT NULL,
        payment_id VARCHAR(120) NOT NULL,
        amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
        currency VARCHAR(10) NOT NULL DEFAULT 'INR',
        payment_method VARCHAR(50) NULL,
        status VARCHAR(30) NOT NULL DEFAULT 'successful',
        payment_details JSON NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_pay_user (user_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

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
