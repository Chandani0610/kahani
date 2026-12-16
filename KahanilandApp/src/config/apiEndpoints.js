// src/config/apiEndpoints.js
/**
 * Centralized REST API Endpoint Registry for KahaniLand Mobile App.
 * All paths are relative and automatically appended to API_BASE_URL.
 */

export const ENDPOINTS = {
  // Mobile Student Auth & Profile Management
  AUTH: {
    REGISTER: '/app-users/register',
    LOGIN: '/app-users/login',
    PROFILE: (id) => `/app-users/${id}`,
    STATUS: (id) => `/app-users/${id}/status`,
    LIST: '/app-users',
  },

  // Unified Classes & Curriculum
  CLASSES: {
    LIST: '/classes',
    SUBJECTS_BY_CLASS: (classKey) => `/classes/${classKey}/subjects`,
    CHAPTERS: '/chapters',
    LESSONS: '/lessons',
  },

  // Active Content & Media
  CONTENT: {
    STORIES: '/stories',
    STORY_BY_ID: (id) => `/stories/${id}`,
    VIDEOS: '/videos',
    QUIZZES: '/quizzes',
    QUIZ_QUESTIONS: (subjectKey) => `/quizzes?subject_key=${encodeURIComponent(subjectKey)}`,
    QUIZ_PROGRESS: '/quizzes/progress',
    QUIZ_USER_PROGRESS: (userId) => `/quizzes/progress/user/${userId}`,
    QUIZ_SUMMARY: '/quizzes/progress/summary',
  },

  // Support & Communication
  SUPPORT: {
    CONTACT: '/contacts',
    NEWSLETTER: '/newsletter',
  },

  // System Health & Content Sync
  SYSTEM: {
    HEALTH: '/health',
    CONTENT_VERSION: '/content-version',
    CONTENT_EVENTS: '/content-events',
  },
};

export default ENDPOINTS;
