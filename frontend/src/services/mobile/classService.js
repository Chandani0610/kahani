// src/services/classService.js
import api from '../api';

const classService = {
  // Get all classes
  getAllClasses: async (includeAll = true) => {
    const res = await api.get(`/classes${includeAll ? '?all=true' : ''}`);
    return res.data;
  },

  // Get single class by key
  getClassByKey: async (classKey) => {
    const res = await api.get(`/classes/${classKey}`);
    return res.data;
  },

  // Create class
  createClass: async (data) => {
    const res = await api.post('/classes', data);
    return res.data;
  },

  // Update class
  updateClass: async (id, data) => {
    const res = await api.put(`/classes/${id}`, data);
    return res.data;
  },

  // Delete class
  deleteClass: async (id) => {
    const res = await api.delete(`/classes/${id}`);
    return res.data;
  },

  // Get subjects for a class
  getSubjectsByClass: async (classKey, includeAll = true) => {
    const res = await api.get(`/classes/${classKey}/subjects${includeAll ? '?all=true' : ''}`);
    return res.data;
  },

  // Get all subjects
  getAllSubjects: async (includeAll = true) => {
    const res = await api.get(`/classes/all/subjects${includeAll ? '?all=true' : ''}`);
    return res.data;
  },

  // Create subject
  createSubject: async (data) => {
    const res = await api.post('/classes/subjects/new', data);
    return res.data;
  },

  // Update subject
  updateSubject: async (id, data) => {
    const res = await api.put(`/classes/subjects/${id}`, data);
    return res.data;
  },

  // Delete subject
  deleteSubject: async (id) => {
    const res = await api.delete(`/classes/subjects/${id}`);
    return res.data;
  },
};

export default classService;
