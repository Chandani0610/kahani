// src/services/web/userService.js
import api from "../api";

export const userService = {
  getAll: async () => {
    try {
      const response = await api.get("/users");
      if (Array.isArray(response.data)) return response.data;
      if (Array.isArray(response.data?.users)) return response.data.users;
      if (Array.isArray(response.data?.data)) return response.data.data;
      return [];
    } catch (error) {
      console.error("Error fetching users:", error);
      return [];
    }
  },

  getById: async (id) => {
    try {
      const response = await api.get(`/users/${id}`);
      return response.data?.user || response.data;
    } catch (error) {
      console.error(`Error fetching user ${id}:`, error);
      return null;
    }
  },

  create: async (data) => {
    const response = await api.post("/users", data);
    return response.data;
  },

  update: async (id, data) => {
    const response = await api.put(`/users/${id}`, data);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/users/${id}`);
    return response.data;
  },
};

export default userService;
