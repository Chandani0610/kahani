// src/services/appUserService.js
import api from '../api';

const appUserService = {
  // Get all mobile app users
  getAppUsers: async (filters = {}) => {
    let url = '/app-users?';
    if (filters.status) url += `&status=${filters.status}`;
    if (filters.class_level) url += `&class_level=${filters.class_level}`;
    if (filters.search) url += `&search=${encodeURIComponent(filters.search)}`;
    const res = await api.get(url);
    return res.data;
  },

  // Get app user by ID
  getAppUserById: async (id) => {
    const res = await api.get(`/app-users/${id}`);
    return res.data;
  },

  // Create new mobile app user (student)
  createAppUser: async (data) => {
    const res = await api.post('/app-users', data);
    return res.data;
  },

  // Update app user
  updateAppUser: async (id, data) => {
    const res = await api.put(`/app-users/${id}`, data);
    return res.data;
  },

  // Toggle status (active, inactive, banned)
  toggleStatus: async (id, status) => {
    const res = await api.put(`/app-users/${id}/status`, { status });
    return res.data;
  },

  // Delete app user
  deleteAppUser: async (id) => {
    const res = await api.delete(`/app-users/${id}`);
    return res.data;
  },
};

export default appUserService;
