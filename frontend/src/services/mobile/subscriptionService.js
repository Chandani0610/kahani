// src/services/mobile/subscriptionService.js
import api from '../api';

const subscriptionService = {
  // Get all subscriptions with filters (status, plan_id, class_level, search)
  getSubscriptions: async (filters = {}) => {
    let url = '/subscriptions?';
    if (filters.status && filters.status !== 'all') url += `&status=${filters.status}`;
    if (filters.plan_id && filters.plan_id !== 'all') url += `&plan_id=${filters.plan_id}`;
    if (filters.class_level && filters.class_level !== 'all') url += `&class_level=${filters.class_level}`;
    if (filters.search) url += `&search=${encodeURIComponent(filters.search)}`;
    const res = await api.get(url);
    return res.data;
  },

  // Get subscription stats overview
  getStats: async () => {
    const res = await api.get('/subscriptions/stats');
    return res.data;
  },

  // Get available subscription plans
  getPlans: async () => {
    const res = await api.get('/subscriptions/plans');
    return res.data;
  },

  // Get single subscription
  getSubscriptionById: async (id) => {
    const res = await api.get(`/subscriptions/${id}`);
    return res.data;
  },

  // Get user subscriptions
  getUserSubscriptions: async (userId) => {
    const res = await api.get(`/subscriptions/user/${userId}`);
    return res.data;
  },

  // Create new subscription for a user
  createSubscription: async (data) => {
    const res = await api.post('/subscriptions', data);
    return res.data;
  },

  // Update subscription
  updateSubscription: async (id, data) => {
    const res = await api.put(`/subscriptions/${id}`, data);
    return res.data;
  },

  // Extend subscription by days
  extendSubscription: async (id, days = 30) => {
    const res = await api.post(`/subscriptions/${id}/extend`, { days });
    return res.data;
  },

  // Cancel / Delete subscription
  deleteSubscription: async (id) => {
    const res = await api.delete(`/subscriptions/${id}`);
    return res.data;
  },
};

export default subscriptionService;
