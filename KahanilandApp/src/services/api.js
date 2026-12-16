import * as reactNative from 'react-native';
import {
  API_BASE_URL,
  API_TIMEOUT_MS,
  DEFAULT_API_BASE_URL,
  IS_PROD,
  isProductionUrl,
  setDynamicImageBaseResolver,
} from '../config/env';
import sessionService from './sessionService';

const normalizeBooleanFlag = value => {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value === 1;
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    return ['1', 'true', 'yes', 'y', 'on'].includes(normalized);
  }
  return false;
};

// Determine if running against a live production domain or local development server
const isProduction =
  normalizeBooleanFlag(IS_PROD) ||
  (typeof API_BASE_URL === 'string' && isProductionUrl(API_BASE_URL));

const DEFAULT_BASE_URL = DEFAULT_API_BASE_URL || 'https://kahaniland-1.onrender.com/api';

const normalizeBaseUrl = url => {
  if (typeof url !== 'string') return DEFAULT_BASE_URL;
  const cleaned = url.trim();
  if (!cleaned) return DEFAULT_BASE_URL;

  const normalized = cleaned.replace(/\/+$/, '');
  return normalized || DEFAULT_BASE_URL;
};

const normalizeCandidateUrls = urls => {
  if (!Array.isArray(urls)) return [DEFAULT_BASE_URL];

  return urls
    .map(url => (typeof url === 'string' ? url.trim() : ''))
    .filter(Boolean)
    .map(url => normalizeBaseUrl(url))
    .filter((url, index, self) => self.indexOf(url) === index);
};

// Candidate endpoints derived from environment configuration with multi-target failover
export const CANDIDATE_URLS = normalizeCandidateUrls(
  isProduction
    ? [API_BASE_URL, DEFAULT_BASE_URL, 'https://kahaniland-1.onrender.com/api']
    : [
        API_BASE_URL,
        'http://192.168.1.18:5000/api',
        'http://192.168.1.12:5000/api',
        'http://192.168.1.8:5000/api',
        'http://192.168.1.10:5000/api',
        'http://192.168.1.4:5000/api',
        'http://localhost:5000/api',
        'http://10.0.2.2:5000/api',
        DEFAULT_BASE_URL,
      ]
);

const resolveInitialBaseUrl = () => {
  return normalizeBaseUrl(API_BASE_URL || (isProduction ? DEFAULT_BASE_URL : 'http://localhost:5000/api'));
};

let activeBaseUrl = resolveInitialBaseUrl();

let onSessionExpiredCallback = null;
export const setOnSessionExpired = (cb) => {
  onSessionExpiredCallback = cb;
};

const getCurrentSessionToken = () => {
  try {
    if (!sessionService || typeof sessionService.getCurrentUser !== 'function') {
      return null;
    }
    const currentUser = sessionService.getCurrentUser();
    return currentUser && currentUser.token ? currentUser.token : null;
  } catch (_) {
    return null;
  }
};

export const getActiveBaseUrl = () => activeBaseUrl;
export const setActiveBaseUrl = url => {
  if (typeof url === 'string') {
    const normalizedUrl = url.trim();
    activeBaseUrl = normalizeBaseUrl(normalizedUrl || API_BASE_URL || DEFAULT_BASE_URL);
    return;
  }

  if (typeof url === 'undefined' || url === null) {
    activeBaseUrl = resolveInitialBaseUrl();
  }
};

/**
 * Derives the active image base URL from activeBaseUrl (removes /api)
 */
export const getActiveImageBaseUrl = () => {
  const baseUrl = typeof activeBaseUrl === 'string' && activeBaseUrl ? activeBaseUrl : DEFAULT_BASE_URL;
  return baseUrl.replace(/\/api\/?$/, '');
};

// Hook dynamic image resolution to the current active API base URL.
// Use a function wrapper so image URLs stay in sync even after the backend
// endpoint changes during network failover.
setDynamicImageBaseResolver(() => getActiveImageBaseUrl());

/**
 * Fast ping to test candidate endpoint health without blocking
 */
const pingCandidate = async (candidateUrl, timeoutMs = 1500) => {
  if (typeof candidateUrl !== 'string' || !candidateUrl.trim()) {
    return false;
  }

  const hasAbortController = typeof AbortController !== 'undefined';
  const controller = hasAbortController ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;

  try {
    const healthUrl = `${candidateUrl.trim().replace(/\/+$/, '')}/health`;
    const res = await fetch(healthUrl, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      ...(controller ? { signal: controller.signal } : {}),
    });

    // Treat only a live backend as reachable. A 404 means the route is not available,
    // and a 5xx/connection failure should not be mistaken for a healthy candidate.
    return res && (res.ok || (res.status >= 200 && res.status < 400));
  } catch (_) {
    return false;
  } finally {
    if (timer) clearTimeout(timer);
  }
};

/**
 * Concurrently races all candidate URLs and selects the first reachable one.
 * Works seamlessly whether device is connected via USB (localhost) or Wi-Fi (IP).
 */
export const resolveFastestEndpoint = async (timeoutMs = 2000) => {
  if (isProduction) {
    const prodBaseUrl = normalizeBaseUrl(API_BASE_URL || activeBaseUrl || DEFAULT_BASE_URL);
    activeBaseUrl = prodBaseUrl;
    return activeBaseUrl;
  }

  const candidates = Array.isArray(CANDIDATE_URLS) ? CANDIDATE_URLS.filter(Boolean) : [];
  if (candidates.length === 0) {
    return activeBaseUrl;
  }

  try {
    const reachable = await new Promise((resolve) => {
      let pending = candidates.length;
      let resolved = false;
      candidates.forEach((candidate) => {
        pingCandidate(candidate, timeoutMs)
          .then((isOk) => {
            if (!resolved && isOk) {
              resolved = true;
              resolve(candidate);
            }
          })
          .catch(() => {})
          .finally(() => {
            pending -= 1;
            if (!resolved && pending === 0) {
              resolve(null);
            }
          });
      });
    });

    if (reachable) {
      activeBaseUrl = reachable;
      return reachable;
    }
  } catch (_) {
    // If concurrent race did not resolve, keep activeBaseUrl
  }
  return activeBaseUrl;
};

/**
 * Fetch with configurable timeout using AbortController
 */
const fetchWithTimeout = async (url, options, timeoutMs = API_TIMEOUT_MS) => {
  const hasAbortController = typeof AbortController !== 'undefined';
  const controller = hasAbortController ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;

  try {
    const response = await fetch(url, {
      ...options,
      ...(controller ? { signal: controller.signal } : {}),
    });
    if (timer) clearTimeout(timer);
    return response;
  } catch (err) {
    if (timer) clearTimeout(timer);
    if (
      err.name === 'AbortError' ||
      (err.message && err.message.includes('aborted')) ||
      (err.message && err.message.includes('Abort'))
    ) {
      const timeoutErr = new Error('Request timed out.');
      timeoutErr.isTimeout = true;
      timeoutErr.originalError = err;
      throw timeoutErr;
    }
    throw err;
  }
};

/**
 * Executes an HTTP request against a specific base URL
 */
const executeRequest = async (baseUrl, path, options, timeoutMs) => {
  const safePath = typeof path === 'string' ? path : '';
  const fullUrl =
    safePath.startsWith('http://') || safePath.startsWith('https://')
      ? safePath
      : `${baseUrl || DEFAULT_BASE_URL}${safePath.startsWith('/') ? safePath : `/${safePath}`}`;

  const response = await fetchWithTimeout(fullUrl, options, timeoutMs);
  let data = null;
  const contentType = response.headers.get('content-type') || '';
  const contentLength = response.headers.get('content-length');

  if (response.status === 204 || response.status === 205 || contentLength === '0') {
    data = null;
  } else if (contentType.includes('application/json')) {
    data = await response.json();
  } else {
    data = await response.text();
  }

  if (!response.ok) {
    const errorMessage =
      (typeof data === 'object' && data && data.message) ||
      (typeof data === 'string' && data.length < 120 ? data : null) ||
      `Request failed with status ${response.status}`;

    const error = new Error(errorMessage);
    error.response = { data, status: response.status };
    error.status = response.status;
    error.data = data;
    error.code = data && data.code;

    // Handle 401 Unauthorized / Token Expiration (skip login/register endpoints)
    const isAuthAttempt =
      safePath.includes('/login') ||
      safePath.includes('/register');

    if (response.status === 401 && !isAuthAttempt) {
      const code = (data && data.code) || 'UNAUTHORIZED';
      if (typeof onSessionExpiredCallback === 'function') {
        onSessionExpiredCallback({ code, message: errorMessage });
      }
    }

    throw error;
  }

  return { data, status: response.status };
};

/**
 * Core request dispatcher with automatic auth header injection and self-healing network failover.
 * Seamlessly tries both localhost (USB) and IP (Wi-Fi) endpoints.
 */
const request = async (method, path, body = null, customHeaders = {}) => {
  const safePath = typeof path === 'string' ? path : '';
  const isAbsolute = safePath.startsWith('http://') || safePath.startsWith('https://');
  const baseUrl = normalizeBaseUrl(activeBaseUrl || API_BASE_URL || DEFAULT_BASE_URL);
  activeBaseUrl = baseUrl;

  // Inject current session token if available
  const token = getCurrentSessionToken();
  const authHeader = token ? { Authorization: `Bearer ${token}` } : {};

  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...authHeader,
    ...customHeaders,
  };

  const options = {
    method,
    headers,
  };

  if (body !== null && typeof body !== 'undefined' && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
    options.body = typeof body === 'string' ? body : JSON.stringify(body);
  }

  // Absolute URL bypasses candidate list
  if (isAbsolute) {
    return await executeRequest('', path, options, API_TIMEOUT_MS);
  }

  // In production, use full API_TIMEOUT_MS (no premature 2.5s cutoff)
  // In development, cap probe timeout to 2500ms on Android to rapidly fall back between USB and Wi-Fi
  const platformOS = reactNative && reactNative.Platform && reactNative.Platform.OS ? reactNative.Platform.OS : 'ios';
  const probeTimeout = isProduction
    ? API_TIMEOUT_MS
    : platformOS === 'android'
    ? 2500
    : API_TIMEOUT_MS;

  try {
    return await executeRequest(baseUrl, path, options, probeTimeout);
  } catch (firstErr) {
    // If the server responded with an HTTP status code (4xx client error or 5xx server error),
    // the backend server WAS reached! Preserve and throw the server error directly.
    if (firstErr.status || firstErr.response) {
      throw firstErr;
    }

    // Only failover to candidate endpoints in development mode on genuine network failures
    if (!isProduction) {
      for (const candidate of CANDIDATE_URLS) {
        if (candidate === baseUrl || candidate === activeBaseUrl) continue;
        try {
          const result = await executeRequest(candidate, path, options, 3000);
          activeBaseUrl = normalizeBaseUrl(candidate);
          return result;
        } catch (candidateErr) {
          if (candidateErr.status || candidateErr.response) {
            activeBaseUrl = normalizeBaseUrl(candidate);
            throw candidateErr;
          }
        }
      }
    }

    const descriptiveError = new Error(
      isProduction
        ? 'Unable to reach backend server. Please check your internet connection.'
        : 'Unable to reach backend server. Please ensure you are connected to internet or the same Wi-Fi network.',
    );
    descriptiveError.isConnectionError = true;
    descriptiveError.originalError = firstErr;
    throw descriptiveError;
  }
};

// High-performance in-memory cache for instant screen visits & data re-renders
const apiCache = new Map();
const DEFAULT_CACHE_TTL = 3 * 60 * 1000; // 3 minutes

export const clearApiCache = pattern => {
  if (!pattern) {
    apiCache.clear();
    return;
  }
  for (const key of apiCache.keys()) {
    if (key.includes(pattern)) {
      apiCache.delete(key);
    }
  }
};

const getCachedResponse = async (path, config) => {
  const forceRefresh = config && config.forceRefresh === true;
  const enableCache = !config || config.cache !== false;
  const ttl = config && typeof config.ttl === 'number' ? config.ttl : DEFAULT_CACHE_TTL;
  const currentUser =
    sessionService && typeof sessionService.getCurrentUser === 'function'
      ? sessionService.getCurrentUser()
      : null;
  const token = (currentUser && currentUser.token) || 'anon';
  const cacheKey = `${token}:${path}`;

  if (enableCache && !forceRefresh) {
    const cached = apiCache.get(cacheKey);
    if (cached && Date.now() < cached.expiry) {
      return cached.data;
    }
  }

  const result = await request('GET', path, null, config && config.headers);
  if (enableCache && result && result.status >= 200 && result.status < 300) {
    apiCache.set(cacheKey, {
      data: result,
      expiry: Date.now() + ttl,
    });
  }
  return result;
};

const api = {
  get: (path, config) => getCachedResponse(path, config),
  post: async (path, body, config) => {
    const res = await request('POST', path, body, config && config.headers);
    clearApiCache();
    return res;
  },
  put: async (path, body, config) => {
    const res = await request('PUT', path, body, config && config.headers);
    clearApiCache();
    return res;
  },
  patch: async (path, body, config) => {
    const res = await request('PATCH', path, body, config && config.headers);
    clearApiCache();
    return res;
  },
  delete: async (path, config) => {
    const res = await request('DELETE', path, null, config && config.headers);
    clearApiCache();
    return res;
  },
  clearCache: clearApiCache,
  getActiveBaseUrl,
  setActiveBaseUrl,
  getActiveImageBaseUrl,
  resolveFastestEndpoint,
  setOnSessionExpired,
};

export default api;
