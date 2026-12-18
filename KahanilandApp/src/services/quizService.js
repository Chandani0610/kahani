// src/services/quizService.js
import api from './api';
import sessionService from './sessionService';
import { quizData } from '../data/quizData';

export const quizService = {
  // Fetch questions for class & subject from backend (fallback to quizData.js)
  fetchQuestions: async (classKey = null, subjectKey = null, level = null) => {
    try {
      const params = [];
      if (classKey) params.push(`class_key=${encodeURIComponent(classKey)}`);
      if (subjectKey) params.push(`subject_key=${encodeURIComponent(subjectKey)}`);
      if (level) params.push(`level=${encodeURIComponent(level)}`);
      const url = params.length > 0 ? `/quizzes?${params.join('&')}` : '/quizzes?all=true';
      const response = await api.get(url);
      if (response.data && response.data.success && Array.isArray(response.data.data) && response.data.data.length > 0) {
        return response.data.data;
      }
      // If specific query returned 0, try fetching any questions
      if (params.length > 0) {
        const fallbackRes = await api.get('/quizzes?all=true');
        if (fallbackRes.data && fallbackRes.data.success && Array.isArray(fallbackRes.data.data) && fallbackRes.data.data.length > 0) {
          return fallbackRes.data.data;
        }
      }
    } catch (err) {
      console.warn('⚠️ Offline / Backend error, loading local quiz questions:', err.message);
    }

    // Fallback: local static quiz data
    if (classKey === 'nursery' && (!subjectKey || subjectKey === 'quiz')) {
      // Nursery has dedicated 52 visual questions in QuizScreen, do not overwrite with grammar
      return null;
    }

    const subjectQuizzes = quizData[subjectKey || 'english'] || quizData.english || {};
    const levelQuestions = subjectQuizzes[level || '1'] || subjectQuizzes['1'] || [];

    return levelQuestions.map((q, idx) => ({
      id: idx + 1,
      class_key: classKey || 'nursery',
      subject_key: subjectKey || 'quiz',
      level: level || '1',
      question: q.question,
      options: q.options,
      correct_answer: q.correct,
      explanation: 'Great job!',
    }));
  },

  // Save student progress to backend and award stars
  saveProgress: async (appUserId, classKey, subjectKey, score, totalQuestions) => {
    const studentId = appUserId || sessionService.getCurrentUser()?.id || 1;
    const earnedStars = (score || 1) * 5;

    // 1. Instantly update active session stars
    const totalStars = sessionService.addStars(earnedStars);

    // 2. Persist progress to backend
    try {
      const response = await api.post('/quizzes/progress', {
        app_user_id: studentId,
        class_key: classKey || 'nursery',
        subject_key: subjectKey || 'english',
        score: score || 1,
        total_questions: totalQuestions || 1,
      });

      // Also persist updated stars count to app_users table
      if (studentId) {
        await api.put('/app-users/profile', {
          stars_earned: totalStars,
          total_stars: totalStars,
        }).catch(() => {});
      }

      return response.data;
    } catch (err) {
      console.warn('⚠️ Failed to sync quiz progress to backend (offline mode):', err.message);
      return { success: true, local_stars: totalStars };
    }
  },

  // Get progress records for student
  getUserProgress: async (appUserId) => {
    const studentId = appUserId || sessionService.getCurrentUser()?.id || 1;
    try {
      const response = await api.get(`/quizzes/progress/user/${studentId}`);
      if (response.data?.success && Array.isArray(response.data.data)) {
        return response.data.data;
      }
    } catch (err) {
      console.warn('Backend progress fetch failed:', err.message);
    }
    return [];
  },

  // Get progress summary analytics
  getProgressSummary: async () => {
    try {
      const response = await api.get('/quizzes/progress/summary');
      if (response.data?.success) {
        return response.data.data;
      }
    } catch (err) {
      console.warn('Backend progress summary failed:', err.message);
    }
    return [];
  },
};

export default quizService;
