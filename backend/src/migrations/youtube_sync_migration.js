/**
 * Safe, idempotent migration for YouTube Auto-Sync System.
 * Never drops existing tables or deletes existing video records.
 *
 * Run UP:   node src/migrations/youtube_sync_migration.js up
 * Run DOWN: node src/migrations/youtube_sync_migration.js down
 */
const db = require('../config/db');

const query = (sql, params = []) =>
  new Promise((resolve, reject) => {
    db.query(sql, params, (err, results) => {
      if (err) return reject(err);
      resolve(results);
    });
  });

const extractYouTubeId = (url) => {
  if (!url || typeof url !== 'string') return null;
  const match =
    url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=|shorts\/))([a-zA-Z0-9_-]{11})/) ||
    url.match(/^([a-zA-Z0-9_-]{11})$/);
  return match ? match[1] : null;
};

async function getExistingColumns(tableName) {
  const rows = await query(`SHOW COLUMNS FROM \`${tableName}\``);
  return new Set(rows.map((r) => r.Field));
}

async function up() {
  console.log('🔄 Running YouTube Sync Migration (UP)...');
  const cols = await getExistingColumns('videos');

  const alterClauses = [];
  if (!cols.has('youtube_video_id')) {
    alterClauses.push('ADD COLUMN youtube_video_id VARCHAR(32) NULL');
  }
  if (!cols.has('video_source')) {
    alterClauses.push("ADD COLUMN video_source ENUM('MANUAL','YOUTUBE') NOT NULL DEFAULT 'MANUAL'");
  }
  if (!cols.has('video_type')) {
    alterClauses.push("ADD COLUMN video_type ENUM('SHORT','LONG') NOT NULL DEFAULT 'LONG'");
  }
  if (!cols.has('video_type_override')) {
    alterClauses.push("ADD COLUMN video_type_override ENUM('AUTO','SHORT','LONG') NOT NULL DEFAULT 'AUTO'");
  }
  if (!cols.has('published_at')) {
    alterClauses.push('ADD COLUMN published_at DATETIME NULL');
  }
  if (!cols.has('sync_status')) {
    alterClauses.push("ADD COLUMN sync_status ENUM('SYNCED','PENDING','FAILED','UNAVAILABLE','MANUAL') NOT NULL DEFAULT 'MANUAL'");
  }
  if (!cols.has('is_visible')) {
    alterClauses.push('ADD COLUMN is_visible TINYINT(1) NOT NULL DEFAULT 1');
  }
  if (!cols.has('is_embeddable')) {
    alterClauses.push('ADD COLUMN is_embeddable TINYINT(1) NOT NULL DEFAULT 1');
  }
  if (!cols.has('youtube_privacy_status')) {
    alterClauses.push("ADD COLUMN youtube_privacy_status VARCHAR(32) NOT NULL DEFAULT 'public'");
  }
  if (!cols.has('last_synced_at')) {
    alterClauses.push('ADD COLUMN last_synced_at DATETIME NULL');
  }
  if (!cols.has('category_id')) {
    alterClauses.push('ADD COLUMN category_id INT NULL');
  }

  if (alterClauses.length > 0) {
    await query(`ALTER TABLE videos ${alterClauses.join(', ')}`);
    console.log(`✅ Added ${alterClauses.length} column(s) to videos table.`);
  } else {
    console.log('ℹ️ All YouTube columns already exist on videos table.');
  }

  // Add unique index on youtube_video_id if not already present
  const indexes = await query("SHOW INDEX FROM videos WHERE Key_name = 'uniq_videos_youtube_video_id'");
  if (indexes.length === 0) {
    // Backfill youtube_video_id on existing rows safely (skipping any duplicates)
    const existingRows = await query('SELECT id, youtube_url, youtube_video_id, video_type FROM videos');
    const seenIds = new Set(existingRows.map((r) => r.youtube_video_id).filter(Boolean));
    for (const row of existingRows) {
      if (!row.youtube_video_id && row.youtube_url) {
        const yId = extractYouTubeId(row.youtube_url);
        if (yId && !seenIds.has(yId)) {
          seenIds.add(yId);
          const isShortUrl = String(row.youtube_url).includes('/shorts/');
          await query(
            'UPDATE videos SET youtube_video_id = ?, video_type = ? WHERE id = ?',
            [yId, isShortUrl ? 'SHORT' : (row.video_type || 'LONG'), row.id]
          );
        }
      }
    }
    await query('ALTER TABLE videos ADD UNIQUE INDEX uniq_videos_youtube_video_id (youtube_video_id)');
    console.log('✅ Added unique index uniq_videos_youtube_video_id.');
  }

  // Create youtube_channel_settings table
  await query(`
    CREATE TABLE IF NOT EXISTS youtube_channel_settings (
      id INT PRIMARY KEY AUTO_INCREMENT,
      channel_id VARCHAR(64) NULL,
      channel_handle VARCHAR(128) NULL,
      channel_title VARCHAR(255) NULL,
      uploads_playlist_id VARCHAR(64) NULL,
      auto_sync_enabled TINYINT(1) NOT NULL DEFAULT 1,
      auto_publish_enabled TINYINT(1) NOT NULL DEFAULT 1,
      sync_interval_minutes INT NOT NULL DEFAULT 15,
      default_category VARCHAR(100) NULL DEFAULT 'Storytelling',
      default_class_id INT NULL,
      last_sync_at DATETIME NULL,
      last_sync_status VARCHAR(32) NULL,
      last_sync_error TEXT NULL,
      webhook_subscribed_at DATETIME NULL,
      webhook_lease_seconds INT NULL,
      is_connected TINYINT(1) NOT NULL DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  const ytSettingCols = await getExistingColumns('youtube_channel_settings');
  if (!ytSettingCols.has('auto_publish_enabled')) {
    await query('ALTER TABLE youtube_channel_settings ADD COLUMN auto_publish_enabled TINYINT(1) NOT NULL DEFAULT 1 AFTER auto_sync_enabled');
    console.log('✅ Added auto_publish_enabled to youtube_channel_settings.');
  }

  // Create youtube_sync_logs table
  await query(`
    CREATE TABLE IF NOT EXISTS youtube_sync_logs (
      id INT PRIMARY KEY AUTO_INCREMENT,
      trigger_type ENUM('MANUAL','SCHEDULED','WEBHOOK','CONNECT') NOT NULL DEFAULT 'MANUAL',
      status ENUM('SUCCESS','PARTIAL','FAILED') NOT NULL DEFAULT 'SUCCESS',
      videos_fetched INT NOT NULL DEFAULT 0,
      videos_inserted INT NOT NULL DEFAULT 0,
      videos_updated INT NOT NULL DEFAULT 0,
      shorts_count INT NOT NULL DEFAULT 0,
      longs_count INT NOT NULL DEFAULT 0,
      error_message TEXT NULL,
      started_at DATETIME NOT NULL,
      finished_at DATETIME NULL,
      INDEX idx_sync_logs_started_at (started_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  console.log('✅ youtube_channel_settings and youtube_sync_logs tables ready.');
}

async function down() {
  console.log('⏪ Rolling back YouTube Sync Migration (DOWN)...');
  const indexes = await query("SHOW INDEX FROM videos WHERE Key_name = 'uniq_videos_youtube_video_id'");
  if (indexes.length > 0) {
    await query('ALTER TABLE videos DROP INDEX uniq_videos_youtube_video_id');
  }
  const cols = await getExistingColumns('videos');
  const dropCols = [
    'youtube_video_id',
    'video_source',
    'video_type',
    'video_type_override',
    'published_at',
    'sync_status',
    'is_visible',
    'is_embeddable',
    'youtube_privacy_status',
    'last_synced_at',
    'category_id',
  ].filter((c) => cols.has(c));

  if (dropCols.length > 0) {
    await query(`ALTER TABLE videos ${dropCols.map((c) => `DROP COLUMN ${c}`).join(', ')}`);
  }
  await query('DROP TABLE IF EXISTS youtube_sync_logs');
  await query('DROP TABLE IF EXISTS youtube_channel_settings');
  console.log('✅ Rollback complete.');
}

if (require.main === module) {
  const action = process.argv[2] || 'up';
  (action === 'down' ? down() : up())
    .then(() => {
      db.end(() => process.exit(0));
    })
    .catch((err) => {
      console.error('❌ Migration failed:', err);
      db.end(() => process.exit(1));
    });
}

module.exports = { up, down };
