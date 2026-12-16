// src/config/api.js
import env, { API_BASE_URL, IMAGE_BASE_URL, UPLOAD_BASE_URL, API_TIMEOUT_MS, resolveImageUrl } from './env';
import { ENDPOINTS } from './apiEndpoints';

export {
  API_BASE_URL,
  IMAGE_BASE_URL,
  UPLOAD_BASE_URL,
  API_TIMEOUT_MS,
  resolveImageUrl,
  ENDPOINTS,
};

export default {
  env,
  ENDPOINTS,
};
