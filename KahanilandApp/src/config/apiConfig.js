// src/config/apiConfig.js
/**
 * Centralized API Configuration for KahaniLand Mobile App.
 * Single source of truth for Development & Production Backend URLs,
 * media/upload URLs, timeouts, and REST endpoints.
 */
import env, {
  APP_ENV,
  IS_DEV,
  IS_PROD,
  API_BASE_URL,
  IMAGE_BASE_URL,
  UPLOAD_BASE_URL,
  FRONTEND_URL,
  WEB_BASE_URL,
  API_TIMEOUT_MS,
  DEFAULT_API_BASE_URL,
  DEFAULT_IMAGE_BASE_URL,
  DEFAULT_UPLOAD_BASE_URL,
  DEFAULT_FRONTEND_URL,
  isProductionUrl,
  getCurrentImageBaseUrl,
  setDynamicImageBaseResolver,
  resolveImageUrl,
} from './env';
import { ENDPOINTS } from './apiEndpoints';

export const DEV_API_BASE_URL = 'http://localhost:5000/api';
export const PROD_API_BASE_URL = DEFAULT_API_BASE_URL || 'https://kahaniland-1.onrender.com/api';

export {
  APP_ENV,
  IS_DEV,
  IS_PROD,
  API_BASE_URL,
  IMAGE_BASE_URL,
  UPLOAD_BASE_URL,
  FRONTEND_URL,
  WEB_BASE_URL,
  API_TIMEOUT_MS,
  DEFAULT_API_BASE_URL,
  DEFAULT_IMAGE_BASE_URL,
  DEFAULT_UPLOAD_BASE_URL,
  DEFAULT_FRONTEND_URL,
  ENDPOINTS,
  isProductionUrl,
  getCurrentImageBaseUrl,
  setDynamicImageBaseResolver,
  resolveImageUrl,
};

export default {
  ...env,
  DEV_API_BASE_URL,
  PROD_API_BASE_URL,
  ENDPOINTS,
};
