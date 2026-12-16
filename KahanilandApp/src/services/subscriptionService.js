// src/services/subscriptionService.js
import api from './api';

export const subscriptionService = {
  // Get active and past subscriptions for the logged-in student
  getMySubscriptions: async () => {
    try {
      const response = await api.get('/my-subscriptions', { forceRefresh: true });
      return response.data?.subscriptions || response.data?.data || [];
    } catch (err) {
      console.warn('[subscriptionService] getMySubscriptions error:', err.message);
      throw err.response?.data || err;
    }
  },

  // Get authorized classes and content (stories & videos) for the logged-in student
  getMyContent: async () => {
    try {
      const response = await api.get('/my-content', { forceRefresh: true });
      return response.data?.classes || response.data?.data || [];
    } catch (err) {
      console.warn('[subscriptionService] getMyContent error:', err.message);
      throw err.response?.data || err;
    }
  },

  // Get available subscription plans, optionally filtered by class_id
  getPlans: async (classId = null) => {
    try {
      const path = classId ? `/subscriptions/plans?class_id=${classId}` : '/subscriptions/plans';
      const response = await api.get(path);
      return response.data?.data || response.data?.plans || [];
    } catch (err) {
      console.warn('[subscriptionService] getPlans error:', err.message);
      throw err.response?.data || err;
    }
  },

  // Purchase and activate a class subscription (Mobile App exclusive flow)
  purchaseSubscription: async ({ class_id, plan_id, payment_method = 'UPI', payment_details = null }) => {
    try {
      const response = await api.post('/subscriptions/purchase', {
        class_id,
        plan_id,
        payment_method,
        payment_details,
      });
      return response.data;
    } catch (err) {
      console.warn('[subscriptionService] purchaseSubscription error:', err.message);
      throw err.response?.data || err;
    }
  },

  // Get all curriculum classes
  getClasses: async () => {
    try {
      const response = await api.get('/classes');
      return response.data?.data || response.data?.classes || [];
    } catch (err) {
      console.warn('[subscriptionService] getClasses error:', err.message);
      throw err.response?.data || err;
    }
  },
};

export default subscriptionService;
