// src/services/mobile/lessonProgressService.js
import api from '../api';

const lessonProgressService = {
  // Get all users' progress (filtered by subscription status, class level, search)
  getUsersProgress: async (filters = {}) => {
    let url = '/lesson-progress?';
    if (filters.status && filters.status !== 'all') url += `&status=${filters.status}`;
    if (filters.class_level && filters.class_level !== 'all') url += `&class_level=${filters.class_level}`;
    if (filters.subscription_only !== undefined) url += `&subscription_only=${filters.subscription_only}`;
    if (filters.search) url += `&search=${encodeURIComponent(filters.search)}`;
    const res = await api.get(url);
    return res.data;
  },

  // Get overall analytics summary for classes (Nursery to Class 5)
  getAnalytics: async () => {
    const res = await api.get('/lesson-progress/analytics');
    return res.data;
  },

  // Get full curriculum definitions
  getCurriculum: async () => {
    const res = await api.get('/lesson-progress/curriculum');
    return res.data;
  },

  // Get detailed user progress breakdown across Nursery, LKG, UKG, Class 1-5
  getUserDetailedProgress: async (userId) => {
    const res = await api.get(`/lesson-progress/user/${userId}`);
    return res.data;
  },

  // Record lesson progress
  recordProgress: async (data) => {
    const res = await api.post('/lesson-progress', data);
    return res.data;
  },

  // Toggle lesson complete / incomplete from admin panel
  toggleLesson: async (data) => {
    const res = await api.post('/lesson-progress/toggle', data);
    return res.data;
  },
};

export default lessonProgressService;
