// src/config/env.js
/**
 * Centralized environment configuration for KahaniLand Web Frontend.
 * All API and Web base URLs are derived from environment variables.
 */

const isProdBuild =
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.PROD) ||
  false;

const PROD_API_URL = 'https://kahaniland-1.onrender.com/api';

// 1. Base API URL (e.g. 'https://kahaniland-1.onrender.com/api' in prod, '/api' via Vite proxy in dev)
const rawApiUrl =
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_URL) ||
  (typeof window !== 'undefined' && window.__ENV__ && window.__ENV__.VITE_API_URL) ||
  (isProdBuild ? PROD_API_URL : '/api');

export const API_BASE_URL = rawApiUrl.replace(/\/+$/, '');

// 2. Base Backend URL (e.g. 'http://localhost:5000' or 'https://www.kahani.sanatanagri.com')
const rawBackendUrl =
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_BACKEND_URL) ||
  (typeof window !== 'undefined' && window.__ENV__ && window.__ENV__.VITE_BACKEND_URL) ||
  API_BASE_URL.replace(/\/api\/?$/, '');

export const BACKEND_BASE_URL = rawBackendUrl.replace(/\/+$/, '');
export const WEB_BASE_URL = BACKEND_BASE_URL;

const rawImageUrl =
  (typeof import.meta !== 'undefined' && import.meta.env && (import.meta.env.VITE_IMAGE_BASE_URL || import.meta.env.IMAGE_BASE_URL)) ||
  BACKEND_BASE_URL;
export const IMAGE_BASE_URL = rawImageUrl.replace(/\/+$/, '');

const rawUploadUrl =
  (typeof import.meta !== 'undefined' && import.meta.env && (import.meta.env.VITE_UPLOAD_BASE_URL || import.meta.env.UPLOAD_BASE_URL)) ||
  `${IMAGE_BASE_URL}/uploads`;
export const UPLOAD_BASE_URL = rawUploadUrl.replace(/\/+$/, '');

export const APP_ENV =
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_APP_ENV) ||
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.MODE) ||
  'development';

const parsedTimeout = Number.parseInt(
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_TIMEOUT_MS) || '15000',
  10
);
export const API_TIMEOUT_MS = Number.isFinite(parsedTimeout) ? parsedTimeout : 15000;

/**
 * Resolves any media or image URL dynamically based on environment configuration:
 * - If null/empty -> returns fallback.
 * - If an object with image_url, image, thumbnail, or id -> resolves recursively or derives story image endpoint.
 * - If already a full URL ('http://', 'https://', 'blob:', 'data:') -> returns trimmed string.
 * - If starts with '/api/' or 'api/' -> prepends/replaces with API_BASE_URL.
 * - If starts with '/uploads/' or 'uploads/' -> prepends BACKEND_BASE_URL.
 * - If starts with any other '/' -> prepends BACKEND_BASE_URL.
 * - Otherwise -> `${BACKEND_BASE_URL}/${trimmed}`.
 */
export const resolveMediaUrl = (input, fallback = '') => {
  if (!input) return fallback;

  if (typeof input === 'object') {
    const directUrl = input.image_url || input.image || input.thumbnail || input.url;
    if (directUrl && typeof directUrl === 'string' && directUrl.trim() !== '') {
      return resolveMediaUrl(directUrl, fallback);
    }
    const id = input.id ?? input._id;
    if (id !== undefined && id !== null && String(id).trim() !== '') {
      return `${API_BASE_URL}/stories/${id}/image`;
    }
    return fallback;
  }

  if (typeof input !== 'string') return fallback;

  const trimmed = input.trim();
  if (!trimmed) return fallback;

  // Full URL or special schemes
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('data:')
  ) {
    return trimmed;
  }

  // API paths (e.g. /api/stories/123/image or api/stories/123/image)
  if (trimmed.startsWith('/api/')) {
    return `${API_BASE_URL}${trimmed.slice(4)}`;
  }
  if (trimmed.startsWith('api/')) {
    return `${API_BASE_URL}/${trimmed.slice(4)}`;
  }

  // Upload or static path (e.g. /uploads/stories/... or uploads/stories/...)
  if (trimmed.startsWith('/')) {
    return `${BACKEND_BASE_URL}${trimmed}`;
  }

  return `${BACKEND_BASE_URL}/${trimmed}`;
};

/**
 * Specifically resolves a story's cover image based on environment configuration.
 */
export const getStoryImageUrl = (story, fallback = '/images/Stories/Adventuretales.avif') => {
  if (!story) return fallback;

  if (typeof story === 'string') {
    return resolveMediaUrl(story, fallback);
  }

  // Direct image properties
  const direct = story.image_url || story.image;
  if (direct && typeof direct === 'string' && direct.trim() !== '') {
    return resolveMediaUrl(direct, fallback);
  }

  // Story ID endpoint
  const id = story.id ?? story._id;
  if (id !== undefined && id !== null && String(id).trim() !== '') {
    return `${API_BASE_URL}/stories/${id}/image`;
  }

  return fallback;
};

const envConfig = {
  API_BASE_URL,
  BACKEND_BASE_URL,
  WEB_BASE_URL,
  IMAGE_BASE_URL,
  UPLOAD_BASE_URL,
  APP_ENV,
  API_TIMEOUT_MS,
  resolveMediaUrl,
  getStoryImageUrl,
};

export default envConfig;
