// src/config/env.js
/**
 * KahaniLand Application Central Environment & Configuration Module
 * Provides fail-safe environment variable parsing, runtime normalization,
 * and dynamic image URL resolution.
 */

// Safely load @env with a runtime fallback (e.g. in Jest tests or non-babel executions)
let envVars = {};
try {
  // eslint-disable-next-line global-require
  envVars = require('@env') || {};
} catch (_err) {
  envVars = {};
}

// Central Live Render Defaults
export const DEFAULT_API_BASE_URL = 'https://kahaniland-1.onrender.com/api';
export const DEFAULT_IMAGE_BASE_URL = 'https://kahaniland-1.onrender.com';
export const DEFAULT_UPLOAD_BASE_URL = 'https://kahaniland-1.onrender.com/uploads';
export const DEFAULT_FRONTEND_URL = 'https://www.kahani.sanatanagri.com';
const DEFAULT_TIMEOUT_MS = 15000;

/**
 * Normalizes a URL by stripping trailing slashes and ensuring no undefined values
 */
const normalizeUrl = (value, fallback) => {
  if (!value || typeof value !== 'string' || value.trim() === '' || value.includes('undefined')) {
    return fallback;
  }
  return value.trim().replace(/\/+$/, '');
};

/**
 * Checks whether an endpoint URL is a live production domain (HTTPS or remote hostname)
 * vs a local development machine address.
 */
export const isProductionUrl = (url) => {
  if (!url || typeof url !== 'string') return false;
  const lower = url.toLowerCase();
  return (
    lower.startsWith('https://') ||
    (!lower.includes('localhost') &&
      !lower.includes('127.0.0.1') &&
      !lower.includes('10.0.2.2') &&
      !lower.includes('10.113.') &&
      !lower.includes('192.168.'))
  );
};

// Application Environment
export const APP_ENV = envVars.APP_ENV || 'development';
export const IS_DEV = APP_ENV === 'development';
export const IS_PROD = APP_ENV === 'production';

// Base URLs derived strictly from .env configuration (with production safety fallback)
export const API_BASE_URL = IS_PROD && !isProductionUrl(envVars.API_BASE_URL)
  ? DEFAULT_API_BASE_URL
  : normalizeUrl(envVars.API_BASE_URL, IS_PROD ? DEFAULT_API_BASE_URL : 'http://localhost:5000/api');
export const IMAGE_BASE_URL = IS_PROD && !isProductionUrl(envVars.IMAGE_BASE_URL)
  ? DEFAULT_IMAGE_BASE_URL
  : normalizeUrl(envVars.IMAGE_BASE_URL, IS_PROD ? DEFAULT_IMAGE_BASE_URL : 'http://localhost:5000');
export const UPLOAD_BASE_URL = IS_PROD && !isProductionUrl(envVars.UPLOAD_BASE_URL)
  ? DEFAULT_UPLOAD_BASE_URL
  : normalizeUrl(envVars.UPLOAD_BASE_URL, IS_PROD ? DEFAULT_UPLOAD_BASE_URL : 'http://localhost:5000/uploads');
export const FRONTEND_URL = normalizeUrl(envVars.FRONTEND_URL || envVars.WEB_URL, IS_PROD ? DEFAULT_FRONTEND_URL : 'http://localhost:5173');
export const WEB_BASE_URL = FRONTEND_URL;


// API Timeout
const parsedTimeout = Number.parseInt(envVars.API_TIMEOUT_MS || `${DEFAULT_TIMEOUT_MS}`, 10);
export const API_TIMEOUT_MS = Number.isFinite(parsedTimeout) && parsedTimeout > 0
  ? parsedTimeout
  : DEFAULT_TIMEOUT_MS;

// Feature Flags
export const ENABLE_ANALYTICS = envVars.ENABLE_ANALYTICS === 'true';

// Dynamic image base resolver (synced with active API endpoint from api.js)
let dynamicImageBaseResolver = null;

export const setDynamicImageBaseResolver = (fn) => {
  dynamicImageBaseResolver = fn;
};

export const getCurrentImageBaseUrl = () => {
  if (typeof dynamicImageBaseResolver === 'function') {
    try {
      const dynamic = dynamicImageBaseResolver();
      if (dynamic && typeof dynamic === 'string' && dynamic.trim() !== '') {
        return dynamic.trim().replace(/\/+$/, '');
      }
    } catch (_) {}
  }
  return IMAGE_BASE_URL;
};

/**
 * Resolves remote or relative image URLs safely with fallback handling.
 * Prevents double slashes, handles absolute URLs, relative upload paths, and object schemas.
 * 
 * @param {string|object|null|undefined} input - Image path, URL, or data object
 * @param {any} fallback - Optional fallback URL or local require() asset
 * @returns {any} Valid URL string or local asset
 */
export const resolveImageUrl = (input, fallback = null) => {
  if (!input) return fallback;

  // Handle object schemas (e.g., { uri }, { image_url }, { thumbnail }, { url })
  if (typeof input === 'object') {
    if (input.uri && typeof input.uri === 'string') {
      return resolveImageUrl(input.uri, fallback);
    }
    const candidate = input.image_url || input.image || input.thumbnail || input.url || input.avatar;
    if (candidate && typeof candidate === 'string' && candidate.trim() !== '') {
      return resolveImageUrl(candidate, fallback);
    }
    return fallback;
  }

  if (typeof input !== 'string') return fallback;

  const trimmed = input.trim();
  if (!trimmed || trimmed === 'null' || trimmed === 'undefined') return fallback;

  // Already complete absolute or data URL
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:')
  ) {
    return trimmed;
  }

  // Relative path cleanup (prevent double slashes)
  const cleanPath = trimmed.replace(/^\/+/, '');
  const activeImageBase = getCurrentImageBaseUrl();

  if (cleanPath.startsWith('uploads/')) {
    return `${activeImageBase}/${cleanPath}`;
  }

  if (cleanPath.startsWith('api/uploads/')) {
    return `${activeImageBase}/${cleanPath.replace(/^api\//, '')}`;
  }

  // Other relative paths
  return `${activeImageBase}/${cleanPath}`;
};

const config = {
  APP_ENV,
  IS_DEV,
  IS_PROD,
  API_BASE_URL,
  IMAGE_BASE_URL,
  UPLOAD_BASE_URL,
  FRONTEND_URL,
  WEB_BASE_URL,
  API_TIMEOUT_MS,
  ENABLE_ANALYTICS,
  isProductionUrl,
  getCurrentImageBaseUrl,
  setDynamicImageBaseResolver,
  resolveImageUrl,
};

export default config;
