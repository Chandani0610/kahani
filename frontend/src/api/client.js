import axios from "axios";
import { API_BASE_URL, API_TIMEOUT_MS } from "../config/env";

/**
 * Centralized reusable Axios client instance.
 * Automatically handles:
 * - Dynamic BaseURL from environment (VITE_API_URL)
 * - JWT Authorization header injection
 * - Multipart FormData vs JSON Content-Type headers
 * - Centralized response & error handling (400, 401, 403, 404, 409, 422, 500, 502, 503)
 */
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT_MS,
  headers: {
    Accept: "application/json",
  },
});

// ======================================
// Request Interceptor
// ======================================
apiClient.interceptors.request.use(
  (config) => {
    const token = typeof localStorage !== "undefined" ? localStorage.getItem("token") : null;

    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Handle FormData boundary automatically
    if (config.data instanceof FormData) {
      if (config.headers) {
        delete config.headers["Content-Type"];
        delete config.headers["content-type"];
      }
    } else {
      config.headers = config.headers || {};
      if (!config.headers["Content-Type"] && !config.headers["content-type"]) {
        config.headers["Content-Type"] = "application/json";
      }
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// ======================================
// Response Interceptor with Error Handling
// ======================================
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (!error.response) {
      // Network error or timeout
      console.warn("🌐 Network / Server unreachable:", error.message);
      return Promise.reject({
        ...error,
        message: "Unable to connect to the server. Please check your internet connection.",
      });
    }

    const { status, data } = error.response;
    const serverMessage = data?.message || data?.error;

    switch (status) {
      case 400:
        console.warn("⚠️ Bad Request (400):", serverMessage || data);
        break;
      case 401:
        console.warn("🔒 Unauthorized (401). Clearing stored session...");
        if (typeof localStorage !== "undefined") {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
        }
        break;
      case 403:
        console.warn("🚫 Forbidden (403): You do not have permission for this resource.");
        break;
      case 404:
        console.warn("🔍 Not Found (404):", error.config?.url);
        break;
      case 409:
        console.warn("⚡ Conflict (409):", serverMessage);
        break;
      case 422:
        console.warn("📝 Unprocessable Entity / Validation Error (422):", serverMessage || data);
        break;
      case 500:
      case 502:
      case 503:
        console.error(`🚨 Server Error (${status}):`, serverMessage || "Internal server error");
        break;
      default:
        console.warn(`⚠️ HTTP Error (${status}):`, serverMessage || error.message);
    }

    return Promise.reject(error);
  }
);

export default apiClient;
