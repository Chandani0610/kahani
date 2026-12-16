// src/services/contentSyncService.js
/**
 * Real-Time Content Synchronization Service for KahaniLand Mobile App.
 * Polls GET /api/content-version on app launch, foreground resume (AppState),
 * and periodic intervals while active. Whenever Admin or YouTube Auto-Sync
 * updates stories or videos, invalidates API caches and refreshes content.
 */
import { AppState } from 'react-native';
import apiClient, { clearApiCache } from './apiClient';
import { ENDPOINTS } from '../config/apiEndpoints';
import storyService from './storyService';
import videoService from './videoService';

class ContentSyncService {
  constructor() {
    this.lastVersion = null;
    this.lastStoriesAt = null;
    this.lastVideosAt = null;
    this.intervalId = null;
    this.appStateSub = null;
    this.isChecking = false;
  }

  async checkForUpdates(force = false) {
    if (this.isChecking) return false;
    this.isChecking = true;

    try {
      const res = await apiClient.get(ENDPOINTS.SYSTEM.CONTENT_VERSION, {
        cache: false,
        forceRefresh: true,
      });
      const data = res?.data;
      if (!data || !data.version) return false;

      const isFirstCheck = this.lastVersion === null;
      const storiesChanged =
        !isFirstCheck &&
        data.storiesUpdatedAt &&
        data.storiesUpdatedAt !== this.lastStoriesAt;
      const videosChanged =
        !isFirstCheck &&
        data.videosUpdatedAt &&
        data.videosUpdatedAt !== this.lastVideosAt;

      this.lastVersion = data.version;
      this.lastStoriesAt = data.storiesUpdatedAt || data.version;
      this.lastVideosAt = data.videosUpdatedAt || data.version;

      if (force || storiesChanged || videosChanged) {
        clearApiCache();
        const tasks = [];
        if (force || storiesChanged) {
          tasks.push(storyService.fetchStories({ classKey: 'Nursery' }).catch(() => null));
          tasks.push(storyService.fetchStories({ classKey: 'LKG' }).catch(() => null));
          tasks.push(storyService.fetchStories({ classKey: 'UKG' }).catch(() => null));
        }
        if (force || videosChanged) {
          tasks.push(videoService.fetchVideos({ forceRefresh: true }).catch(() => null));
        }
        await Promise.allSettled(tasks);
        return true;
      }

      return false;
    } catch (_) {
      return false;
    } finally {
      this.isChecking = false;
    }
  }

  start(pollIntervalMs = 45000) {
    this.stop();

    // Initial version baseline check
    this.checkForUpdates(false).catch(() => {});

    // Refresh when app returns to foreground
    if (AppState && typeof AppState.addEventListener === 'function') {
      this.appStateSub = AppState.addEventListener('change', (nextState) => {
        if (nextState === 'active') {
          this.checkForUpdates(false).catch(() => {});
        }
      });
    }

    // Periodic background check while app is active
    this.intervalId = setInterval(() => {
      if (!AppState || AppState.currentState === 'active') {
        this.checkForUpdates(false).catch(() => {});
      }
    }, pollIntervalMs);

    return () => this.stop();
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    if (this.appStateSub && typeof this.appStateSub.remove === 'function') {
      this.appStateSub.remove();
      this.appStateSub = null;
    }
  }
}

export const contentSyncService = new ContentSyncService();
export default contentSyncService;
