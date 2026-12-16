const crypto = require('crypto');
const db = require('../../config/db');
const env = require('../../config/env');
const { emitContentUpdate } = require('../../utils/contentEvents');

const YT_API_BASE = 'https://www.googleapis.com/youtube/v3';
const WEBSUB_HUB = 'https://pubsubhubbub.appspot.com/subscribe';

const query = (sql, params = []) =>
  new Promise((resolve, reject) => {
    db.query(sql, params, (err, results) => {
      if (err) return reject(err);
      resolve(results);
    });
  });

let isSyncRunning = false;
let schedulerTimer = null;

// Parse ISO 8601 duration (e.g., PT1H2M30S) into total seconds
function parseISODurationToSeconds(iso) {
  if (!iso || typeof iso !== 'string') return 0;
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return 0;
  const hours = parseInt(match[1] || '0', 10);
  const minutes = parseInt(match[2] || '0', 10);
  const seconds = parseInt(match[3] || '0', 10);
  return hours * 3600 + minutes * 60 + seconds;
}

function formatDuration(totalSeconds) {
  const sec = Math.max(0, Math.floor(totalSeconds || 0));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  const mm = String(m).padStart(2, '0');
  const ss = String(s).padStart(2, '0');
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

function extractChannelIdentifier(input) {
  const raw = String(input || '').trim();
  if (!raw) return null;

  // Direct Channel ID (starts with UC and 24 chars)
  if (/^UC[a-zA-Z0-9_-]{20,}$/.test(raw)) {
    return { type: 'id', value: raw };
  }
  // URL /channel/UC...
  const channelMatch = raw.match(/youtube\.com\/channel\/(UC[a-zA-Z0-9_-]+)/i);
  if (channelMatch) {
    return { type: 'id', value: channelMatch[1] };
  }
  // URL /@handle or @handle
  const handleUrlMatch = raw.match(/youtube\.com\/@([a-zA-Z0-9_.-]+)/i);
  if (handleUrlMatch) {
    return { type: 'handle', value: `@${handleUrlMatch[1]}` };
  }
  if (raw.startsWith('@')) {
    return { type: 'handle', value: raw };
  }
  // Fallback: treat as handle
  return { type: 'handle', value: `@${raw}` };
}

async function fetchWithRetry(url, options = {}, maxRetries = 3) {
  let attempt = 0;
  let delayMs = 1000;

  while (attempt <= maxRetries) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000);
      const res = await fetch(url, { ...options, signal: controller.signal });
      clearTimeout(timeoutId);

      if (res.ok) {
        return await res.json();
      }

      const errorText = await res.text();
      let parsedErr = null;
      try {
        parsedErr = JSON.parse(errorText);
      } catch (_) {}

      const reason = parsedErr?.error?.errors?.[0]?.reason || '';
      const apiMsg = parsedErr?.error?.message || `YouTube API HTTP ${res.status}`;

      // Do not retry auth/quota/notFound errors
      if (reason === 'quotaExceeded' || reason === 'dailyLimitExceeded') {
        const err = new Error('YouTube API daily quota exceeded. Please try again later.');
        err.code = 'YT_QUOTA_EXCEEDED';
        throw err;
      }
      if (res.status === 400 || res.status === 401 || res.status === 403 || res.status === 404) {
        const err = new Error(apiMsg);
        err.code = `YT_HTTP_${res.status}`;
        throw err;
      }

      if (attempt === maxRetries) {
        throw new Error(apiMsg);
      }
    } catch (err) {
      if (err.code && (err.code === 'YT_QUOTA_EXCEEDED' || err.code.startsWith('YT_HTTP_'))) {
        throw err;
      }
      if (attempt === maxRetries) {
        throw err;
      }
    }

    await new Promise((r) => setTimeout(r, delayMs));
    delayMs *= 2;
    attempt++;
  }
}

/**
 * Reliable Shorts classification:
 * 1. Explicit admin override (SHORT / LONG) always wins.
 * 2. #shorts / #short tag in title or description.
 * 3. For videos <= 180s, verify via YouTube /shorts/<id> HEAD check (200 = Short, 303 redirect = Long)
 *    so regular short-duration landscape videos are NOT misclassified as Shorts.
 */
async function classifyVideoType(videoItem, existingOverride = 'AUTO') {
  if (existingOverride === 'SHORT' || existingOverride === 'LONG') {
    return existingOverride;
  }

  const snippet = videoItem?.snippet || {};
  const title = String(snippet.title || '');
  const description = String(snippet.description || '');
  const durationSec = parseISODurationToSeconds(videoItem?.contentDetails?.duration);

  if (durationSec > 180) {
    return 'LONG';
  }

  if (/#shorts?\b/i.test(title) || /#shorts?\b/i.test(description)) {
    return 'SHORT';
  }

  // Zero-quota HEAD check on youtube.com/shorts/<id>
  try {
    const controller = new AbortController();
    const tid = setTimeout(() => controller.abort(), 4500);
    const res = await fetch(`https://www.youtube.com/shorts/${videoItem.id}`, {
      method: 'HEAD',
      redirect: 'manual',
      signal: controller.signal,
    });
    clearTimeout(tid);
    if (res.status === 200) {
      return 'SHORT';
    }
    if (res.status >= 300 && res.status < 400) {
      return 'LONG';
    }
  } catch (_) {
    // Network fallback: do not assume short-duration is a Short without evidence
  }

  return 'LONG';
}

async function getChannelSettings() {
  const rows = await query('SELECT * FROM youtube_channel_settings ORDER BY id ASC LIMIT 1');
  if (rows.length > 0) return rows[0];

  // Initialize default row
  await query(
    `INSERT INTO youtube_channel_settings (channel_id, channel_handle, auto_sync_enabled, auto_publish_enabled, sync_interval_minutes, default_category, default_class_id, is_connected)
     VALUES (?, ?, ?, 1, ?, NULL, NULL, 0)`,
    [
      env.YOUTUBE.channelId || 'UCnjtNaUtTOlLblZLBsTEnFg',
      env.YOUTUBE.channelHandle || '@KahaniLandOfficial',
      env.YOUTUBE.autoSyncEnabled ? 1 : 0,
      env.YOUTUBE.syncIntervalMinutes || 15,
    ]
  );
  const created = await query('SELECT * FROM youtube_channel_settings ORDER BY id ASC LIMIT 1');
  return created[0];
}

function getApiKeyOrThrow() {
  const key = env.YOUTUBE.apiKey;
  if (!key) {
    const err = new Error('YOUTUBE_API_KEY is not configured on the backend server.');
    err.code = 'YT_API_KEY_MISSING';
    throw err;
  }
  return key;
}

async function subscribeWebSub(channelId) {
  const callbackUrl = env.YOUTUBE.webhookCallbackUrl;
  if (!callbackUrl || !channelId) return { subscribed: false, reason: 'No callback URL configured' };

  const topicUrl = `https://www.youtube.com/xml/feeds/videos.xml?channel_id=${encodeURIComponent(channelId)}`;
  const form = new URLSearchParams({
    'hub.callback': callbackUrl,
    'hub.topic': topicUrl,
    'hub.verify': 'async',
    'hub.mode': 'subscribe',
    'hub.lease_seconds': '432000',
  });
  if (env.YOUTUBE.webhookSecret) {
    form.set('hub.secret', env.YOUTUBE.webhookSecret);
  }

  try {
    const res = await fetch(WEBSUB_HUB, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: form.toString(),
    });
    if (res.ok || res.status === 202 || res.status === 204) {
      await query(
        'UPDATE youtube_channel_settings SET webhook_subscribed_at = NOW(), webhook_lease_seconds = 432000 WHERE channel_id = ?',
        [channelId]
      );
      return { subscribed: true };
    }
    return { subscribed: false, status: res.status };
  } catch (err) {
    return { subscribed: false, reason: err.message };
  }
}

async function connectChannel({
  channelInput,
  defaultCategory = null,
  defaultClassId = null,
  autoSyncEnabled = true,
  syncIntervalMinutes = 15,
}) {
  const apiKey = getApiKeyOrThrow();
  const parsed = extractChannelIdentifier(channelInput || env.YOUTUBE.channelId || env.YOUTUBE.channelHandle);
  if (!parsed) {
    throw new Error('Please provide a valid YouTube Channel ID, @handle, or Channel URL.');
  }

  const param =
    parsed.type === 'id'
      ? `id=${encodeURIComponent(parsed.value)}`
      : `forHandle=${encodeURIComponent(parsed.value)}`;

  const data = await fetchWithRetry(
    `${YT_API_BASE}/channels?part=snippet,contentDetails&${param}&key=${encodeURIComponent(apiKey)}`
  );

  const channel = data?.items?.[0];
  if (!channel) {
    throw new Error('YouTube channel not found. Please check the Channel ID or @handle.');
  }

  const channelId = channel.id;
  const channelTitle = channel.snippet?.title || '';
  const channelHandle = channel.snippet?.customUrl || (parsed.type === 'handle' ? parsed.value : null);
  const uploadsPlaylistId = channel.contentDetails?.relatedPlaylists?.uploads || null;

  if (!uploadsPlaylistId) {
    throw new Error('Could not resolve uploads playlist for this YouTube channel.');
  }

  const settings = await getChannelSettings();
  await query(
    `UPDATE youtube_channel_settings
     SET channel_id = ?, channel_handle = ?, channel_title = ?, uploads_playlist_id = ?,
         auto_sync_enabled = ?, sync_interval_minutes = ?, default_category = ?, default_class_id = ?,
         is_connected = 1, last_sync_error = NULL
     WHERE id = ?`,
    [
      channelId,
      channelHandle,
      channelTitle,
      uploadsPlaylistId,
      autoSyncEnabled ? 1 : 0,
      Math.max(5, parseInt(syncIntervalMinutes, 10) || 30),
      defaultCategory || 'Storytelling',
      defaultClassId ? Number(defaultClassId) : null,
      settings.id,
    ]
  );

  // Best-effort WebSub subscription
  await subscribeWebSub(channelId);

  // Trigger initial sync
  const syncResult = await syncChannelVideos('CONNECT');
  const updatedSettings = await getChannelSettings();
  return { settings: updatedSettings, syncResult };
}

async function disconnectChannel() {
  const settings = await getChannelSettings();
  await query(
    `UPDATE youtube_channel_settings
     SET is_connected = 0, auto_sync_enabled = 0
     WHERE id = ?`,
    [settings.id]
  );
  return await getChannelSettings();
}

async function updateSyncSettings({ auto_sync_enabled, auto_publish_enabled, sync_interval_minutes, default_category, default_class_id }) {
  const settings = await getChannelSettings();
  await query(
    `UPDATE youtube_channel_settings
     SET auto_sync_enabled = ?, auto_publish_enabled = ?, sync_interval_minutes = ?, default_category = ?, default_class_id = ?
     WHERE id = ?`,
    [
      auto_sync_enabled !== undefined ? (auto_sync_enabled ? 1 : 0) : settings.auto_sync_enabled,
      auto_publish_enabled !== undefined ? (auto_publish_enabled ? 1 : 0) : (settings.auto_publish_enabled ?? 1),
      sync_interval_minutes ? Math.max(5, parseInt(sync_interval_minutes, 10)) : settings.sync_interval_minutes,
      default_category !== undefined ? default_category : settings.default_category,
      default_class_id !== undefined ? (default_class_id ? Number(default_class_id) : null) : settings.default_class_id,
      settings.id,
    ]
  );
  return await getChannelSettings();
}

async function upsertYouTubeVideos(videoItems, settings) {
  let inserted = 0;
  let updated = 0;
  let shortsCount = 0;
  let longsCount = 0;

  for (const ytVideo of videoItems) {
    const videoId = ytVideo.id;
    if (!videoId) continue;

    const snippet = ytVideo.snippet || {};
    const contentDetails = ytVideo.contentDetails || {};
    const statusObj = ytVideo.status || {};

    const privacyStatus = statusObj.privacyStatus || 'public';
    const isEmbeddable = statusObj.embeddable !== false ? 1 : 0;
    const isUploadValid = statusObj.uploadStatus !== 'rejected' && statusObj.uploadStatus !== 'failed';
    const isPublicAndPlayable = privacyStatus === 'public' && isEmbeddable === 1 && isUploadValid;
    const syncStatus = isPublicAndPlayable ? 'SYNCED' : 'UNAVAILABLE';

    const existingRows = await query(
      'SELECT id, video_type_override, is_visible, category, class_id FROM videos WHERE youtube_video_id = ? LIMIT 1',
      [videoId]
    );
    const existing = existingRows[0] || null;
    const videoType = await classifyVideoType(ytVideo, existing?.video_type_override || 'AUTO');

    if (videoType === 'SHORT') shortsCount++;
    else longsCount++;

    const youtubeUrl =
      videoType === 'SHORT'
        ? `https://www.youtube.com/shorts/${videoId}`
        : `https://www.youtube.com/watch?v=${videoId}`;

    const thumbs = snippet.thumbnails || {};
    const thumbnail =
      thumbs.high?.url ||
      thumbs.medium?.url ||
      thumbs.default?.url ||
      `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;

    const durationSec = parseISODurationToSeconds(contentDetails.duration);
    const durationStr = formatDuration(durationSec);
    const publishedAt = snippet.publishedAt
      ? new Date(snippet.publishedAt).toISOString().slice(0, 19).replace('T', ' ')
      : null;

    const title = String(snippet.title || 'Untitled Video').slice(0, 250);
    const description = String(snippet.description || '');

    if (existing) {
      await query(
        `UPDATE videos
         SET title = ?, description = ?, youtube_url = ?, thumbnail = ?, duration = ?,
             video_source = 'YOUTUBE', video_type = ?, published_at = ?,
             sync_status = ?, is_embeddable = ?, youtube_privacy_status = ?, last_synced_at = NOW()
         WHERE id = ?`,
        [
          title,
          description,
          youtubeUrl,
          thumbnail,
          durationStr,
          videoType,
          publishedAt,
          syncStatus,
          isEmbeddable,
          privacyStatus,
          existing.id,
        ]
      );
      updated++;
    } else {
      const autoPublish = settings?.auto_publish_enabled === 0 ? 0 : 1;
      await query(
        `INSERT INTO videos
         (title, description, youtube_url, youtube_video_id, thumbnail, duration, category, class_id,
          video_source, video_type, video_type_override, published_at, sync_status, is_visible,
          is_embeddable, youtube_privacy_status, status, last_synced_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'YOUTUBE', ?, 'AUTO', ?, ?, ?, ?, ?, 'active', NOW())`,
        [
          title,
          description,
          youtubeUrl,
          videoId,
          thumbnail,
          durationStr,
          settings.default_category || null,
          settings.default_class_id || null,
          videoType,
          publishedAt,
          syncStatus,
          autoPublish,
          isEmbeddable,
          privacyStatus,
        ]
      );
      inserted++;
    }
  }

  return { inserted, updated, shortsCount, longsCount };
}

async function syncChannelVideos(triggerType = 'MANUAL') {
  if (isSyncRunning) {
    return { skipped: true, message: 'A sync job is already in progress.' };
  }

  const settings = await getChannelSettings();
  if (!settings.is_connected || !settings.uploads_playlist_id) {
    throw new Error('No YouTube channel is currently connected.');
  }

  const apiKey = getApiKeyOrThrow();
  isSyncRunning = true;
  const startedAt = new Date().toISOString().slice(0, 19).replace('T', ' ');

  let videosFetched = 0;
  let totalInserted = 0;
  let totalUpdated = 0;
  let totalShorts = 0;
  let totalLongs = 0;

  try {
    const allVideoIds = [];
    let pageToken = '';
    let pageGuard = 0;

    // 1. Paginate through channel uploads playlist
    do {
      const pageParam = pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : '';
      const playlistData = await fetchWithRetry(
        `${YT_API_BASE}/playlistItems?part=contentDetails&playlistId=${encodeURIComponent(
          settings.uploads_playlist_id
        )}&maxResults=50${pageParam}&key=${encodeURIComponent(apiKey)}`
      );

      const items = playlistData?.items || [];
      for (const item of items) {
        const vid = item?.contentDetails?.videoId;
        if (vid) allVideoIds.push(vid);
      }

      pageToken = playlistData?.nextPageToken || '';
      pageGuard++;
    } while (pageToken && pageGuard < 40);

    videosFetched = allVideoIds.length;

    // 2. Fetch full video details in batches of 50
    const seenVideoIds = new Set(allVideoIds);
    for (let i = 0; i < allVideoIds.length; i += 50) {
      const batch = allVideoIds.slice(i, i + 50);
      const detailsData = await fetchWithRetry(
        `${YT_API_BASE}/videos?part=snippet,contentDetails,status&id=${encodeURIComponent(
          batch.join(',')
        )}&key=${encodeURIComponent(apiKey)}`
      );
      const batchItems = detailsData?.items || [];
      const res = await upsertYouTubeVideos(batchItems, settings);
      totalInserted += res.inserted;
      totalUpdated += res.updated;
      totalShorts += res.shortsCount;
      totalLongs += res.longsCount;
    }

    // 3. Mark previously synced YOUTUBE videos missing from public uploads playlist as UNAVAILABLE
    if (seenVideoIds.size > 0) {
      const syncedRows = await query(
        "SELECT id, youtube_video_id FROM videos WHERE video_source = 'YOUTUBE' AND sync_status = 'SYNCED'"
      );
      for (const row of syncedRows) {
        if (row.youtube_video_id && !seenVideoIds.has(row.youtube_video_id)) {
          await query(
            "UPDATE videos SET sync_status = 'UNAVAILABLE', youtube_privacy_status = 'private_or_deleted', last_synced_at = NOW() WHERE id = ?",
            [row.id]
          );
        }
      }
    }

    await query(
      `UPDATE youtube_channel_settings
       SET last_sync_at = NOW(), last_sync_status = 'SUCCESS', last_sync_error = NULL
       WHERE id = ?`,
      [settings.id]
    );

    await query(
      `INSERT INTO youtube_sync_logs
       (trigger_type, status, videos_fetched, videos_inserted, videos_updated, shorts_count, longs_count, started_at, finished_at)
       VALUES (?, 'SUCCESS', ?, ?, ?, ?, ?, ?, NOW())`,
      [triggerType, videosFetched, totalInserted, totalUpdated, totalShorts, totalLongs, startedAt]
    );

    if (totalInserted > 0 || totalUpdated > 0) {
      emitContentUpdate('videos', { action: 'youtube_sync', inserted: totalInserted, updated: totalUpdated });
    }

    return {
      success: true,
      videosFetched,
      inserted: totalInserted,
      updated: totalUpdated,
      shortsCount: totalShorts,
      longsCount: totalLongs,
    };
  } catch (err) {
    await query(
      `UPDATE youtube_channel_settings
       SET last_sync_at = NOW(), last_sync_status = 'FAILED', last_sync_error = ?
       WHERE id = ?`,
      [err.message, settings.id]
    );

    await query(
      `INSERT INTO youtube_sync_logs
       (trigger_type, status, videos_fetched, videos_inserted, videos_updated, shorts_count, longs_count, error_message, started_at, finished_at)
       VALUES (?, 'FAILED', ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [triggerType, videosFetched, totalInserted, totalUpdated, totalShorts, totalLongs, err.message, startedAt]
    );

    throw err;
  } finally {
    isSyncRunning = false;
  }
}

async function syncSingleVideoById(videoId, triggerType = 'WEBHOOK') {
  if (!videoId) return null;
  const settings = await getChannelSettings();
  const apiKey = getApiKeyOrThrow();

  const detailsData = await fetchWithRetry(
    `${YT_API_BASE}/videos?part=snippet,contentDetails,status&id=${encodeURIComponent(
      videoId
    )}&key=${encodeURIComponent(apiKey)}`
  );

  const items = detailsData?.items || [];
  if (items.length === 0) {
    // Video was deleted or made private
    await query(
      "UPDATE videos SET sync_status = 'UNAVAILABLE', youtube_privacy_status = 'deleted_or_private', last_synced_at = NOW() WHERE youtube_video_id = ?",
      [videoId]
    );
    return { deletedOrPrivate: true, videoId };
  }

  return await upsertYouTubeVideos(items, settings);
}

function verifyWebhookSignature(rawBody, signatureHeader) {
  const secret = env.YOUTUBE.webhookSecret;
  if (!secret) return true; // No secret configured
  if (!signatureHeader || !rawBody) return false;
  const [algo, receivedHex] = String(signatureHeader).split('=');
  if (!algo || !receivedHex) return false;
  const expectedHex = crypto.createHmac(algo, secret).update(rawBody).digest('hex');
  try {
    return crypto.timingSafeEqual(Buffer.from(receivedHex, 'hex'), Buffer.from(expectedHex, 'hex'));
  } catch (_) {
    return false;
  }
}

async function handleWebhookNotification(xmlBody) {
  const text = String(xmlBody || '');
  const startedAt = new Date().toISOString().slice(0, 19).replace('T', ' ');

  // Check for deleted entry
  const deletedMatch = text.match(/<at:deleted-entry[^>]*ref="yt:video:([a-zA-Z0-9_-]{11})"/);
  if (deletedMatch) {
    const deletedId = deletedMatch[1];
    await query(
      "UPDATE videos SET sync_status = 'UNAVAILABLE', youtube_privacy_status = 'deleted', last_synced_at = NOW() WHERE youtube_video_id = ?",
      [deletedId]
    );
    await query(
      `INSERT INTO youtube_sync_logs (trigger_type, status, videos_fetched, videos_updated, started_at, finished_at)
       VALUES ('WEBHOOK', 'SUCCESS', 1, 1, ?, NOW())`,
      [startedAt]
    );
    return { handled: true, action: 'deleted', videoId: deletedId };
  }

  const videoIdMatch = text.match(/<yt:videoId>([a-zA-Z0-9_-]{11})<\/yt:videoId>/);
  if (!videoIdMatch) {
    return { handled: false, reason: 'No videoId found in Atom notification' };
  }

  const videoId = videoIdMatch[1];
  const result = await syncSingleVideoById(videoId, 'WEBHOOK');
  await query(
    `INSERT INTO youtube_sync_logs (trigger_type, status, videos_fetched, videos_inserted, videos_updated, shorts_count, longs_count, started_at, finished_at)
     VALUES ('WEBHOOK', 'SUCCESS', 1, ?, ?, ?, ?, ?, NOW())`,
    [result?.inserted || 0, result?.updated || 0, result?.shortsCount || 0, result?.longsCount || 0, startedAt]
  );

  if ((result?.inserted || 0) > 0 || (result?.updated || 0) > 0) {
    emitContentUpdate('videos', { action: 'youtube_webhook', videoId });
  }

  return { handled: true, action: 'synced', videoId, result };
}

async function getStatus() {
  const settings = await getChannelSettings();
  const [countsRow] = await query(`
    SELECT
      SUM(CASE WHEN video_source = 'YOUTUBE' AND video_type = 'SHORT' AND sync_status = 'SYNCED' THEN 1 ELSE 0 END) AS totalSyncedShorts,
      SUM(CASE WHEN video_source = 'YOUTUBE' AND video_type = 'LONG' AND sync_status = 'SYNCED' THEN 1 ELSE 0 END) AS totalSyncedLongs,
      SUM(CASE WHEN video_source = 'MANUAL' THEN 1 ELSE 0 END) AS totalManualVideos,
      SUM(CASE WHEN sync_status = 'UNAVAILABLE' THEN 1 ELSE 0 END) AS unavailableCount
    FROM videos
  `);
  const logs = await query('SELECT * FROM youtube_sync_logs ORDER BY id DESC LIMIT 20');

  return {
    settings,
    apiKeyConfigured: Boolean(env.YOUTUBE.apiKey),
    webhookConfigured: Boolean(env.YOUTUBE.webhookCallbackUrl),
    stats: {
      totalSyncedShorts: Number(countsRow?.totalSyncedShorts || 0),
      totalSyncedLongs: Number(countsRow?.totalSyncedLongs || 0),
      totalManualVideos: Number(countsRow?.totalManualVideos || 0),
      unavailableCount: Number(countsRow?.unavailableCount || 0),
    },
    logs,
  };
}

function startScheduledSync() {
  if (schedulerTimer) return;
  const checkAndRun = async () => {
    try {
      if (!env.YOUTUBE.apiKey) return;
      const settings = await getChannelSettings();
      if (!settings.is_connected && env.YOUTUBE.autoSyncEnabled && (env.YOUTUBE.channelId || env.YOUTUBE.channelHandle)) {
        console.log('🔄 Auto-connecting official YouTube channel on startup...');
        await connectChannel({
          channelInput: env.YOUTUBE.channelId || env.YOUTUBE.channelHandle,
          autoSyncEnabled: true,
          syncIntervalMinutes: env.YOUTUBE.syncIntervalMinutes || 15,
        });
        return;
      }
      if (!settings.is_connected || !settings.auto_sync_enabled) return;

      const intervalMs = Math.max(5, settings.sync_interval_minutes || 15) * 60 * 1000;
      const lastSyncMs = settings.last_sync_at ? new Date(settings.last_sync_at).getTime() : 0;
      if (Date.now() - lastSyncMs >= intervalMs) {
        console.log('🔄 Running scheduled YouTube reconciliation sync...');
        await syncChannelVideos('SCHEDULED');
      }
    } catch (err) {
      console.warn('⚠️ Scheduled YouTube sync warning:', err.message);
    }
  };

  // Run initial startup catch-up check after 10s, then poll every 5 minutes
  const startupTimer = setTimeout(checkAndRun, 10 * 1000);
  if (typeof startupTimer.unref === 'function') startupTimer.unref();

  schedulerTimer = setInterval(checkAndRun, 5 * 60 * 1000);
  if (typeof schedulerTimer.unref === 'function') {
    schedulerTimer.unref();
  }
}

function stopScheduledSync() {
  if (schedulerTimer) {
    clearInterval(schedulerTimer);
    schedulerTimer = null;
  }
}

module.exports = {
  connectChannel,
  disconnectChannel,
  updateSyncSettings,
  syncChannelVideos,
  syncSingleVideoById,
  subscribeWebSub,
  verifyWebhookSignature,
  handleWebhookNotification,
  getStatus,
  startScheduledSync,
  stopScheduledSync,
  classifyVideoType,
  parseISODurationToSeconds,
  formatDuration,
  upsertYouTubeVideos,
  fetchWithRetry,
};
