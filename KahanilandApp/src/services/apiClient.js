// src/services/apiClient.js
/**
 * Centralized HTTP API Client for KahaniLand Mobile App.
 * Provides a single shared request/response pipeline with:
 * - Centralized BaseURL (Development & Production)
 * - Automatic JWT Bearer token attachment via sessionService
 * - Request/Response interceptors & 401 session-expiry handling
 * - Configurable timeout & network error handling
 * - In-memory response caching & cache invalidation
 */
import api, {
  CANDIDATE_URLS,
  clearApiCache,
  getActiveBaseUrl,
  setActiveBaseUrl,
  getActiveImageBaseUrl,
  resolveFastestEndpoint,
  setOnSessionExpired,
} from './api';

export {
  CANDIDATE_URLS,
  clearApiCache,
  getActiveBaseUrl,
  setActiveBaseUrl,
  getActiveImageBaseUrl,
  resolveFastestEndpoint,
  setOnSessionExpired,
};

export const apiClient = api;
export default apiClient;
