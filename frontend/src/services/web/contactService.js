// src/services/contactService.js
import api from '../api';

export const contactService = {
  getAll: async () => {
    try {
      const response = await api.get('/contacts');
      if (Array.isArray(response.data)) return response.data;
      if (Array.isArray(response.data?.data)) return response.data.data;
      return [];
    } catch (error) {
      console.error('Error fetching contacts:', error);
      return []; // Return empty array on error
    }
  },

  getById: async (id) => {
    try {
      const response = await api.get(`/contacts/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching contact ${id}:`, error);
      return null; // Return null on error
    }
  },

  create: async (data) => {
    try {
      const response = await api.post('/contacts', data);
      return response.data;
    } catch (error) {
      console.error('Error creating contact:', error);
      throw error;
    }
  },

  submit: async (data) => {
    return contactService.create(data);
  },

  sendReply: async (id, data) => {
    try {
      const response = await api.post(`/contacts/${id}/reply`, data);
      return response.data;
    } catch (error) {
      console.error(`Error sending reply to contact ${id}:`, error);
      throw error;
    }
  },

  sendBulkReply: async (data) => {
    try {
      const response = await api.post('/contacts/bulk-reply', data);
      return response.data;
    } catch (error) {
      console.error('Error sending bulk reply:', error);
      throw error;
    }
  },

  update: async (id, data) => {
    try {
      const response = await api.put(`/contacts/${id}/status`, data);
      return response.data;
    } catch (error) {
      console.error(`Error updating contact ${id}:`, error);
      throw error;
    }
  },

  delete: async (id) => {
    try {
      const response = await api.delete(`/contacts/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Error deleting contact ${id}:`, error);
      throw error;
    }
  },

  getPending: async () => {
    try {
      const response = await api.get('/contacts/pending');
      if (Array.isArray(response.data)) return response.data;
      if (Array.isArray(response.data?.data)) return response.data.data;
      return [];
    } catch (error) {
      console.error('Error fetching pending contacts:', error);
      return []; // Return empty array on error
    }
  },

  getReplied: async () => {
    try {
      const response = await api.get('/contacts/replied');
      if (Array.isArray(response.data)) return response.data;
      if (Array.isArray(response.data?.data)) return response.data.data;
      return [];
    } catch (error) {
      console.error('Error fetching replied contacts:', error);
      return []; // Return empty array on error
    }
  },

  getStats: async () => {
    try {
      const response = await api.get('/contacts/stats');
      if (response.data?.data) return response.data.data;
      if (response.data?.total !== undefined) return response.data;
      return response.data || { total: 0, pending: 0, replied: 0 };
    } catch (error) {
      console.error('Error fetching contact stats:', error);
      // Return default stats on error
      return {
        total: 0,
        pending: 0,
        replied: 0
      };
    }
  },
};

export default contactService;