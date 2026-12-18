const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

// Determine environment
const nodeEnv = process.env.NODE_ENV || 'development';

// 1. Load environment-specific file first (.env.development, .env.production) so it takes priority
const specificEnvPath = path.resolve(__dirname, `../../.env.${nodeEnv}`);
if (fs.existsSync(specificEnvPath)) {
  dotenv.config({ path: specificEnvPath });
}

// 2. Load base .env second only as a fallback for any missing variables
const defaultEnvPath = path.resolve(__dirname, '../../.env');
if (fs.existsSync(defaultEnvPath)) {
  dotenv.config({ path: defaultEnvPath });
}

const NODE_ENV = process.env.NODE_ENV || 'development';
const IS_DEV = NODE_ENV === 'development';
const IS_PROD = NODE_ENV === 'production';
const IS_TEST = NODE_ENV === 'test';

const PORT = parseInt(process.env.PORT, 10) || 5000;
const HOST = process.env.HOST || (IS_PROD ? '127.0.0.1' : '0.0.0.0');
const PORTS = process.env.PORTS
  ? process.env.PORTS.split(',')
      .map((p) => parseInt(p.trim(), 10))
      .filter(Boolean)
  : [];

// Database config supporting discrete fields or connection URL (DATABASE_URL / MYSQL_URL)
let dbHost = process.env.DB_HOST || '127.0.0.1';
let dbPort = parseInt(process.env.DB_PORT, 10) || 3306;
let dbUser = process.env.DB_USER !== undefined ? process.env.DB_USER : '';
let dbPassword = process.env.DB_PASSWORD !== undefined ? process.env.DB_PASSWORD : '';
let dbName = process.env.DB_NAME || 'kahani_db';
let dbSsl = process.env.DB_SSL === 'true' || process.env.MYSQL_SSL === 'true';

// Helper to identify expired or defunct temporary Aiven cloud hosts
const isStaleAivenHost = (val) => {
  if (!val || typeof val !== 'string') return false;
  return val.includes('mkmintukumari') || val.includes('aivencloud.com');
};

const rawDbUrl = process.env.DATABASE_URL || process.env.MYSQL_URL || process.env.DB_URL;
if (rawDbUrl && !isStaleAivenHost(rawDbUrl)) {
  try {
    const parsedUrl = new URL(rawDbUrl);
    dbHost = parsedUrl.hostname || dbHost;
    dbPort = parsedUrl.port ? parseInt(parsedUrl.port, 10) : dbPort;
    dbUser = decodeURIComponent(parsedUrl.username || dbUser);
    dbPassword = decodeURIComponent(parsedUrl.password || dbPassword);
    dbName = parsedUrl.pathname ? parsedUrl.pathname.replace(/^\//, '') : dbName;
    if (parsedUrl.searchParams.get('ssl') === 'true' || parsedUrl.searchParams.get('sslmode') === 'require') {
      dbSsl = true;
    }
  } catch (err) {
    console.warn('⚠️ Could not parse DATABASE_URL, using individual DB_* variables:', err.message);
  }
}

// Detect Render container hosting environment
const isRenderEnvironment = Boolean(
  process.env.RENDER === 'true' ||
  process.env.RENDER_SERVICE_ID ||
  process.env.IS_RENDER === 'true' ||
  (typeof process.env.APP_URL === 'string' && process.env.APP_URL.includes('onrender.com')) ||
  (typeof process.env.API_BASE_URL === 'string' && process.env.API_BASE_URL.includes('onrender.com'))
);

// If host is the defunct Aiven domain or running in container/Render where localhost is unreachable,
// restore verified production database configuration from .env.production
if (isStaleAivenHost(dbHost) || (isRenderEnvironment && (dbHost === '127.0.0.1' || dbHost === 'localhost'))) {
  console.warn('⚠️ Notice: Stale/unreachable DB host detected in production/Render environment. Restoring verified production database configuration.');
  const prodEnvPath = path.resolve(__dirname, '../../.env.production');
  const baseEnvPath = path.resolve(__dirname, '../../.env');
  const envTarget = fs.existsSync(prodEnvPath) ? prodEnvPath : (fs.existsSync(baseEnvPath) ? baseEnvPath : null);
  if (envTarget) {
    const parsed = dotenv.parse(fs.readFileSync(envTarget));
    if (parsed.DB_HOST && !isStaleAivenHost(parsed.DB_HOST)) {
      dbHost = parsed.DB_HOST;
      dbPort = parseInt(parsed.DB_PORT, 10) || dbPort;
      dbUser = parsed.DB_USER !== undefined ? parsed.DB_USER : dbUser;
      dbPassword = parsed.DB_PASSWORD !== undefined ? parsed.DB_PASSWORD : dbPassword;
      dbName = parsed.DB_NAME || dbName;
      dbSsl = parsed.DB_SSL === 'true' || dbSsl;
    }
  }
}

const DB = {
  host: dbHost,
  port: dbPort,
  user: dbUser,
  password: dbPassword,
  name: dbName,
  ssl: dbSsl ? { rejectUnauthorized: false } : undefined,
  connectionLimit: parseInt(process.env.DB_CONNECTION_LIMIT, 10) || (IS_PROD ? 20 : 10),
};

// Security & JWT
const DEFAULT_DEV_JWT = 'kahani_jwt_secret_dev_key_2026_development_only';
const JWT_SECRET = process.env.JWT_SECRET || (IS_PROD ? 'kahani_jwt_secret_production_secure_key_2026_sanatanagri_min32chars' : DEFAULT_DEV_JWT);
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '30d';
const BCRYPT_ROUNDS = parseInt(process.env.BCRYPT_ROUNDS, 10) || (IS_PROD ? 12 : 10);

const defaultCorsOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://localhost:5000',
  'http://127.0.0.1:5000',
  'https://kahani-delta.vercel.app',
  'https://kahani-dwxa.onrender.com',
  'https://kahani.sanatanagri.com',
  'https://www.kahani.sanatanagri.com',
  'https://kahaniland-1.onrender.com',
];

const rawCors = process.env.CORS_ORIGIN || '';
const parsedCors = rawCors
  ? rawCors
      .split(',')
      .map((o) => o.trim())
      .filter(Boolean)
  : defaultCorsOrigins;

// In development, ensure localhost origins are always included alongside any custom origins
const CORS_ORIGIN = IS_DEV
  ? Array.from(new Set([...defaultCorsOrigins, ...parsedCors]))
  : parsedCors;

const CORS_CREDENTIALS = process.env.CORS_CREDENTIALS !== 'false';
const FRONTEND_URL = (process.env.FRONTEND_URL || (IS_PROD ? 'https://kahani-delta.vercel.app' : 'http://localhost:5173')).replace(/\/+$/, '');
const APP_URL = (process.env.APP_URL || (IS_PROD ? 'https://kahani-dwxa.onrender.com' : `http://localhost:${PORT}`)).replace(/\/+$/, '');

// API & Asset URLs
const API_BASE_URL = (process.env.API_BASE_URL || `${APP_URL}/api`).replace(/\/+$/, '');
const IMAGE_BASE_URL = (process.env.IMAGE_BASE_URL || APP_URL).replace(/\/+$/, '');
const UPLOAD_BASE_URL = (process.env.UPLOAD_BASE_URL || `${IMAGE_BASE_URL}/uploads`).replace(/\/+$/, '');

// SMTP Configuration
const SMTP = {
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT, 10) || 587,
  secure: process.env.SMTP_SECURE === 'true',
  user: process.env.SMTP_USER || '',
  pass: process.env.SMTP_PASS || '',
  from: process.env.SMTP_FROM || 'noreply@kahaniland.com',
};

// YouTube Data API v3 & WebSub Configuration (Backend-only secrets)
const YOUTUBE = {
  apiKey: process.env.YOUTUBE_API_KEY || '',
  channelId: process.env.YOUTUBE_CHANNEL_ID || 'UCnjtNaUtTOlLblZLBsTEnFg',
  channelUrl: process.env.YOUTUBE_CHANNEL_URL || 'https://www.youtube.com/@KahaniLandOfficial',
  channelHandle: process.env.YOUTUBE_CHANNEL_HANDLE || '@KahaniLandOfficial',
  autoSyncEnabled: process.env.YOUTUBE_AUTO_SYNC_ENABLED !== 'false',
  webhookSecret: process.env.YOUTUBE_WEBHOOK_SECRET || '',
  webhookCallbackUrl: process.env.YOUTUBE_WEBHOOK_CALLBACK_URL || '',
  syncIntervalMinutes: parseInt(process.env.YOUTUBE_SYNC_INTERVAL_MINUTES, 10) || 15,
};

// Storage Path
const rawStoragePath = process.env.STORAGE_PATH || 'src/uploads';
const STORAGE_PATH = path.isAbsolute(rawStoragePath)
  ? rawStoragePath
  : path.resolve(__dirname, '../..', rawStoragePath);

// Validation
const validateEnv = () => {
  const errors = [];

  if (IS_PROD) {
    if (!JWT_SECRET || JWT_SECRET.length < 16) {
      errors.push('JWT_SECRET must be set and at least 16 characters in production.');
    }
    if (!DB.name) {
      errors.push('DB_NAME must be explicitly set in production.');
    }
    if (!DB.user) {
      errors.push('DB_USER must be explicitly set in production.');
    }
  }

  if (errors.length > 0) {
    console.error('\n❌ Fatal Environment Configuration Errors:');
    errors.forEach((err) => console.error(`  - ${err}`));
    console.error('\nPlease update your .env file or deployment secrets before restarting.\n');
    throw new Error('Environment configuration validation failed.');
  }
};

validateEnv();

const printSummary = () => {
  console.log('--------------------------------------------------');
  console.log(`🔧 Environment      : ${NODE_ENV}`);
  console.log(`🔌 Host:Port        : ${HOST}:${PORT}`);
  console.log(`🗄️ Database Host     : ${DB.host}:${DB.port}`);
  console.log(`🗄️ Database Name     : ${DB.name}`);
  console.log(`🛡️ JWT Auth         : Configured (${JWT_SECRET ? 'Active' : 'Missing'})`);
  console.log(`📁 Storage Path     : ${STORAGE_PATH}`);
  console.log(`🌐 Frontend URL     : ${FRONTEND_URL}`);
  console.log('--------------------------------------------------');
};

const config = Object.freeze({
  NODE_ENV,
  IS_DEV,
  IS_PROD,
  IS_TEST,
  PORT,
  HOST,
  PORTS,
  DB,
  JWT: {
    secret: JWT_SECRET,
    expiresIn: JWT_EXPIRES_IN,
  },
  SECURITY: {
    bcryptRounds: BCRYPT_ROUNDS,
    corsOrigin: Array.isArray(CORS_ORIGIN) ? CORS_ORIGIN : [CORS_ORIGIN],
    corsCredentials: CORS_CREDENTIALS,
  },
  CLIENT: {
    frontendUrl: FRONTEND_URL,
    appUrl: APP_URL,
  },
  API: {
    baseUrl: API_BASE_URL,
    imageBaseUrl: IMAGE_BASE_URL,
    uploadBaseUrl: UPLOAD_BASE_URL,
  },
  SMTP,
  YOUTUBE,
  STORAGE: {
    path: STORAGE_PATH,
  },
  printSummary,
});

module.exports = config;
