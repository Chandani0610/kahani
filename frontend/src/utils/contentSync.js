// src/utils/contentSync.js
/**
 * Real-time Backend Content Synchronization for KahaniLand Web Frontend.
 * Connects to GET /api/content-events (SSE) to receive instant notifications
 * when Admin or YouTube Auto-Sync updates stories or videos, invalidates
 * local caches, and notifies active views to refetch.
 */
import { API_BASE_URL } from "../config/env";
import storyService from "../services/web/storyService";
import { clearVideoCache } from "../services/web/videoService";

let eventSource = null;
let initialized = false;

const invalidateByType = (type) => {
  if (type === "stories" || type === "all") {
    storyService.clearCache?.();
  }
  if (type === "videos" || type === "all") {
    clearVideoCache?.();
  }
};

const notifyListeners = (detail) => {
  if (typeof window !== "undefined" && typeof window.dispatchEvent === "function") {
    window.dispatchEvent(new CustomEvent("kahaniland:content-updated", { detail }));
  }
};

export const initContentSync = () => {
  if (initialized || typeof window === "undefined" || typeof EventSource === "undefined") {
    return () => {};
  }
  initialized = true;

  const connect = () => {
    if (eventSource) {
      try {
        eventSource.close();
      } catch (_) {}
      eventSource = null;
    }

    try {
      eventSource = new EventSource(`${API_BASE_URL}/content-events`);

      eventSource.addEventListener("content_updated", (event) => {
        try {
          const payload = JSON.parse(event.data || "{}");
          invalidateByType(payload.type || "all");
          notifyListeners(payload);
        } catch (_) {
          invalidateByType("all");
          notifyListeners({ type: "all" });
        }
      });

      eventSource.onerror = () => {
        // Browser EventSource automatically reconnects; nothing extra needed
      };
    } catch (_) {}
  };

  const handleOnline = () => {
    invalidateByType("all");
    notifyListeners({ type: "all", reason: "online" });
    connect();
  };

  connect();
  window.addEventListener("online", handleOnline);

  return () => {
    initialized = false;
    window.removeEventListener("online", handleOnline);
    if (eventSource) {
      try {
        eventSource.close();
      } catch (_) {}
      eventSource = null;
    }
  };
};

export default initContentSync;
