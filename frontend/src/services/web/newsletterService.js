// src/services/newsletterService.js
import api from '../api';

export const newsletterService = {
  // Get all newsletters
  async getAll() {
    try {
      const response = await api.get('/newsletters');
      console.log('📧 Newsletters response:', response.status, response.data);
      
      // Handle different response structures
      if (Array.isArray(response.data)) {
        return response.data;
      } else if (response.data?.data && Array.isArray(response.data.data)) {
        return response.data.data;
      } else if (response.data?.newsletters && Array.isArray(response.data.newsletters)) {
        return response.data.newsletters;
      }
      
      // If no data found, return empty array
      console.warn('⚠️ No newsletters data found, returning empty array');
      return [];
    } catch (error) {
      console.error('Error fetching newsletters:', error);
      // Return empty array instead of throwing error
      if (error.response?.status === 500) {
        console.warn('⚠️ Newsletter service unavailable, returning empty array');
        return [];
      }
      throw error;
    }
  },

  // Get all subscribers
  async getSubscribers() {
    try {
      const response = await api.get('/newsletters/subscribers');
      console.log('📧 Subscribers response:', response.status, response.data);
      
      // Handle different response structures
      if (Array.isArray(response.data)) {
        return response.data;
      } else if (response.data?.data && Array.isArray(response.data.data)) {
        return response.data.data;
      } else if (response.data?.subscribers && Array.isArray(response.data.subscribers)) {
        return response.data.subscribers;
      }
      
      return [];
    } catch (error) {
      console.error('Error fetching subscribers:', error);
      if (error.response?.status === 500) {
        console.warn('⚠️ Subscribers service unavailable, returning empty array');
        return [];
      }
      throw error;
    }
  },

  // Add multiple subscribers
  async addSubscribers(emails) {
    try {
      // Ensure emails is an array
      const emailArray = Array.isArray(emails) ? emails : [emails];
      
      // Validate emails
      const validEmails = emailArray.filter(email => 
        email && typeof email === 'string' && email.trim().length > 0
      );
      
      if (validEmails.length === 0) {
        throw new Error('No valid email addresses provided');
      }

      const results = await Promise.all(
        validEmails.map((email) =>
          api.post('/newsletters', { email: email.trim().toLowerCase() })
        )
      );
      const response = results[results.length - 1] || { data: { success: true } };
      
      console.log('✅ Subscribers added:', response.data);
      return response.data;
    } catch (error) {
      console.error('Error adding subscribers:', error);
      throw error;
    }
  },

  // Get single subscriber by ID
  async getSubscriberById(id) {
    try {
      const response = await api.get(`/newsletters/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching subscriber ${id}:`, error);
      throw error;
    }
  },

  // Update subscriber status
  async updateSubscriber(id, data) {
    try {
      const response = await api.put(`/newsletters/${id}/status`, data);
      return response.data;
    } catch (error) {
      console.error(`Error updating subscriber ${id}:`, error);
      throw error;
    }
  },

  // Delete subscriber
  async deleteSubscriber(id) {
    try {
      const response = await api.delete(`/newsletters/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Error deleting subscriber ${id}:`, error);
      throw error;
    }
  },

  // Get subscriber stats
  async getSubscriberStats() {
    try {
      const response = await api.get('/newsletters/subscribers/stats');
      return response.data;
    } catch (error) {
      console.error('Error fetching subscriber stats:', error);
      if (error.response?.status === 500) {
        return { total: 0, active: 0, inactive: 0 };
      }
      throw error;
    }
  },

  // Get single newsletter by ID
  async getById(id) {
    try {
      const response = await api.get(`/newsletters/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching newsletter:', error);
      throw error;
    }
  },

  // Create new newsletter
  async create(data) {
    try {
      const response = await api.post('/newsletters', data);
      return response.data;
    } catch (error) {
      console.error('Error creating newsletter:', error);
      throw error;
    }
  },

  // Update newsletter
  async update(id, data) {
    try {
      const response = await api.put(`/newsletters/${id}`, data);
      return response.data;
    } catch (error) {
      console.error('Error updating newsletter:', error);
      throw error;
    }
  },

  // Delete newsletter
  async delete(id) {
    try {
      const response = await api.delete(`/newsletters/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting newsletter:', error);
      throw error;
    }
  },

  // Send newsletter
  async send(id) {
    try {
      const response = await api.post(`/newsletters/${id}/send`);
      return response.data;
    } catch (error) {
      console.error(`Error sending newsletter ${id}:`, error);
      throw error;
    }
  },

  // Get newsletter stats
  async getStats() {
    try {
      const response = await api.get('/newsletters/stats');
      return response.data;
    } catch (error) {
      console.error('Error fetching newsletter stats:', error);
      if (error.response?.status === 500) {
        return { total: 0, active: 0, pending: 0 };
      }
      throw error;
    }
  },

  // Bulk import subscribers from CSV/JSON
  async bulkImportSubscribers(data) {
    try {
      const response = await api.post('/newsletters/subscribers/bulk-import', data);
      return response.data;
    } catch (error) {
      console.error('Error bulk importing subscribers:', error);
      throw error;
    }
  },

  // Export subscribers
  async exportSubscribers(format = 'csv') {
    try {
      const response = await api.get('/newsletters/export/csv', {
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      console.error('Error exporting subscribers:', error);
      throw error;
    }
  },

  // Search subscribers
  async searchSubscribers(query) {
    try {
      const response = await api.get(`/newsletters/subscribers/search?q=${encodeURIComponent(query)}`);
      return response.data;
    } catch (error) {
      console.error('Error searching subscribers:', error);
      return [];
    }
  }
};

export default newsletterService;