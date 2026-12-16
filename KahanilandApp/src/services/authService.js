// src/services/authService.js
import api from './api';
import sessionService from './sessionService';
import classProgressService from './classProgressService';
import { ENDPOINTS } from '../config/apiEndpoints';

export const authService = {
  // Register new student from mobile app (Permanent MySQL registration)
  registerAppUser: async (userData) => {
    try {
      const response = await api.post(ENDPOINTS.AUTH.REGISTER, userData);
      const user = response.data?.data?.user || response.data?.user;
      const token = response.data?.data?.token || response.data?.token;

      if (user) {
        sessionService.setCurrentUser({
          ...user,
          token,
        });
        classProgressService.syncUserProgress(user.id).catch(() => {});
      }
      return response.data;
    } catch (err) {
      const errorObj = err.response?.data || { message: err.message || 'Registration failed' };
      errorObj.status = err.status || err.response?.status;
      throw errorObj;
    }
  },

  // Student login from mobile app (Permanent MySQL authentication)
  loginAppUser: async (identifier, password) => {
    try {
      const response = await api.post(ENDPOINTS.AUTH.LOGIN, { identifier, password });
      const user = response.data?.data?.user || response.data?.user;
      const token = response.data?.data?.token || response.data?.token;

      if (user) {
        sessionService.setCurrentUser({
          ...user,
          token,
        });
        classProgressService.syncUserProgress(user.id).catch(() => {});
      }
      return response.data;
    } catch (err) {
      const errorObj = err.response?.data || { message: err.message || 'Login failed' };
      errorObj.status = err.status || err.response?.status;
      throw errorObj;
    }
  },

  // Fast onboarding flow for Welcome screen OTP
  loginOrRegister: async (phone, name = 'Student', classLevel = 'nursery') => {
    const cleanPhone = String(phone).replace(/\D/g, '').slice(-10);
    try {
      return await authService.loginAppUser(cleanPhone, 'password123');
    } catch (loginErr) {
      if (loginErr.status === 404 || loginErr.message?.includes('not found') || loginErr.message?.includes('No student')) {
        return await authService.registerAppUser({
          name: name && name !== 'Little Star' ? name : 'Student',
          phone: cleanPhone,
          password: 'password123',
          class_level: classLevel,
          age: 4,
          parent_name: 'Parent',
          parent_phone: cleanPhone,
        });
      }
      throw loginErr;
    }
  },

  // Get student profile details from backend
  getUserProfile: async (id) => {
    try {
      const response = await api.get(ENDPOINTS.AUTH.PROFILE(id));
      const user = response.data?.data || response.data;
      if (user) {
        sessionService.setCurrentUser(user);
        classProgressService.syncUserProgress(user.id).catch(() => {});
      }
      return response.data;
    } catch (err) {
      throw err.response?.data || { message: 'Failed to get profile' };
    }
  },

  // Update student profile details in backend
  updateUserProfile: async (id, data) => {
    try {
      const response = await api.put(ENDPOINTS.AUTH.PROFILE(id), data);
      return response.data;
    } catch (err) {
      const errorObj = err.response?.data || { message: err.message || 'Failed to update profile' };
      errorObj.status = err.status || err.response?.status;
      throw errorObj;
    }
  },

  // Update stars in backend & session
  syncStars: async (id, stars) => {
    try {
      if (id) {
        await api.put(ENDPOINTS.AUTH.PROFILE(id), {
          stars_earned: stars,
          total_stars: stars,
        });
      }
    } catch (err) {
      console.warn('Failed to sync stars to backend:', err.message);
    }
  },
};

export default authService;
