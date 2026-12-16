// backend/src/utils/activityLogger.js
const db = require('../config/db');

// Sanitize helper to prevent sensitive fields from ever being logged
const sanitizeDetails = (details) => {
  if (!details) return null;
  if (typeof details === 'string') {
    // If JSON string, parse and sanitize
    try {
      const parsed = JSON.parse(details);
      return JSON.stringify(sanitizeObject(parsed));
    } catch (_) {
      return details.slice(0, 1000);
    }
  }
  if (typeof details === 'object') {
    return JSON.stringify(sanitizeObject(details));
  }
  return String(details);
};

const SENSITIVE_KEYS = new Set([
  'password',
  'password_hash',
  'token',
  'jwt_secret',
  'jwtsecret',
  'secret',
  'otp',
  'cvv',
  'card_number',
  'credit_card',
  'cardnumber',
  'private_key',
  'access_token',
  'refresh_token',
]);

const sanitizeObject = (obj) => {
  if (!obj || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map(sanitizeObject);

  const clean = {};
  for (const [key, val] of Object.entries(obj)) {
    if (SENSITIVE_KEYS.has(key.toLowerCase())) {
      clean[key] = '[REDACTED]';
    } else if (val && typeof val === 'object') {
      clean[key] = sanitizeObject(val);
    } else {
      clean[key] = val;
    }
  }
  return clean;
};

/**
 * Log an audit/activity event into the existing user_activity_logs table
 */
const logActivity = async ({ userId = null, action, details = null, ip = null, req = null }) => {
  try {
    const effectiveIp = ip || (req ? (req.headers['x-forwarded-for'] || req.ip || req.socket?.remoteAddress) : null);
    const sanitized = sanitizeDetails(details);

    const sql = `
      INSERT INTO user_activity_logs (user_id, action, details, ip_address, created_at)
      VALUES (?, ?, ?, ?, NOW())
    `;

    db.query(sql, [userId || null, action, sanitized, effectiveIp || null], (err) => {
      if (err && err.code !== 'ER_NO_SUCH_TABLE' && !err.message?.includes("doesn't exist")) {
        console.warn('[ActivityLogger] Failed to write log:', err.message);
      }
    });
  } catch (err) {
    console.warn('[ActivityLogger] Error in logActivity:', err.message);
  }
};

module.exports = {
  logActivity,
  sanitizeDetails,
};
