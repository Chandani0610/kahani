// backend/src/utils/contentEvents.js
/**
 * Lightweight Server-Sent Events (SSE) & Content Version Registry.
 * Notifies connected Website and Mobile App clients whenever Admin
 * or YouTube Auto-Sync creates, updates, hides, or deletes stories/videos.
 */
const clients = new Set();

const state = {
  version: Date.now(),
  storiesUpdatedAt: Date.now(),
  videosUpdatedAt: Date.now(),
};

const emitContentUpdate = (type = 'all', meta = {}) => {
  const now = Date.now();
  state.version = now;
  if (type === 'stories' || type === 'all') {
    state.storiesUpdatedAt = now;
  }
  if (type === 'videos' || type === 'all') {
    state.videosUpdatedAt = now;
  }

  const payload = JSON.stringify({
    type,
    version: state.version,
    storiesUpdatedAt: state.storiesUpdatedAt,
    videosUpdatedAt: state.videosUpdatedAt,
    ...meta,
  });

  for (const res of clients) {
    try {
      res.write(`event: content_updated\ndata: ${payload}\n\n`);
      if (typeof res.flush === 'function') {
        res.flush();
      }
    } catch (_) {
      clients.delete(res);
    }
  }
};

const sseHandler = (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  if (typeof res.flushHeaders === 'function') {
    res.flushHeaders();
  }

  clients.add(res);
  res.write(
    `event: connected\ndata: ${JSON.stringify({
      version: state.version,
      storiesUpdatedAt: state.storiesUpdatedAt,
      videosUpdatedAt: state.videosUpdatedAt,
    })}\n\n`
  );
  if (typeof res.flush === 'function') {
    res.flush();
  }

  const heartbeat = setInterval(() => {
    try {
      res.write(': heartbeat\n\n');
    } catch (_) {
      clearInterval(heartbeat);
      clients.delete(res);
    }
  }, 25000);

  req.on('close', () => {
    clearInterval(heartbeat);
    clients.delete(res);
  });
};

const versionHandler = (req, res) => {
  res.status(200).json({
    success: true,
    ...state,
  });
};

module.exports = {
  emitContentUpdate,
  sseHandler,
  versionHandler,
  getContentVersion: () => ({ ...state }),
};
