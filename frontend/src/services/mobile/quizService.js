// src/services/quizService.js
import api from '../api';

const quizService = {
  // Get questions filtered by class and subject
  getQuestions: async (classKey = '', subjectKey = '', includeAll = true) => {
    let url = `/quizzes?all=${includeAll}`;
    if (classKey) url += `&class_key=${classKey}`;
    if (subjectKey) url += `&subject_key=${subjectKey}`;
    const res = await api.get(url);
    return res.data;
  },

  // Get single question by ID
  getQuestionById: async (id) => {
    const res = await api.get(`/quizzes/${id}`);
    return res.data;
  },

  // Create question
  createQuestion: async (data) => {
    const res = await api.post('/quizzes', data);
    return res.data;
  },

  // Update question
  updateQuestion: async (id, data) => {
    const res = await api.put(`/quizzes/${id}`, data);
    return res.data;
  },

  // Delete question
  deleteQuestion: async (id) => {
    const res = await api.delete(`/quizzes/${id}`);
    return res.data;
  },

  // Get progress summary for admin analytics
  getProgressSummary: async () => {
    const res = await api.get('/quizzes/progress/summary');
    return res.data;
  },

  // Get progress for a specific user
  getUserProgress: async (userId) => {
    const res = await api.get(`/quizzes/progress/user/${userId}`);
    return res.data;
  },
};

export default quizService;
