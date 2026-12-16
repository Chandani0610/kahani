// src/services/curriculumService.js
import api from './api';
import { getLevel, LEVEL_KEYS } from '../data/curriculumData';

export const curriculumService = {
  // Fetch all classes dynamically from backend (fallback to static)
  fetchClasses: async () => {
    try {
      const response = await api.get('/classes');
      if (response.data && response.data.success && response.data.data.length > 0) {
        return response.data.data;
      }
    } catch (err) {
      console.warn('⚠️ Offline / Backend error, loading local curriculum classes:', err.message);
    }
    // Fallback: local static classes
    return LEVEL_KEYS.map((key, idx) => {
      const lvl = getLevel(key);
      return {
        id: idx + 1,
        class_key: key,
        class_name: lvl.label,
        level_id: key,
        gradient_start: '#4ECDC4',
        gradient_end: '#44A08D',
        display_order: idx + 1,
      };
    });
  },

  // Fetch subjects for a specific class (fallback to static)
  fetchSubjectsByClass: async (classKey) => {
    try {
      const response = await api.get(`/classes/${classKey}/subjects`);
      if (response.data && response.data.success && response.data.data.length > 0) {
        return response.data.data;
      }
    } catch (err) {
      console.warn(`⚠️ Offline / Backend error, loading local subjects for ${classKey}:`, err.message);
    }
    // Fallback: local static subjects from curriculumData
    const lvl = getLevel(classKey);
    return (lvl.subjects || []).map((s, idx) => ({
      id: idx + 1,
      subject_key: s.id,
      subject_name: s.name,
      icon: s.emoji || '📚',
      color: s.color || '#FF6B6B',
      screen_name: s.id === 'tracing' ? 'DottedTracing' : 'SubjectGuide',
      display_order: idx + 1,
      topics: s.topics || [],
      lessons: s.lessons || 0,
    }));
  },

  // Fetch chapters for class and subject
  fetchChapters: async (classKey, subjectKey) => {
    try {
      const response = await api.get(`/chapters?class_key=${classKey}&subject_key=${subjectKey}`);
      if (response.data?.success && Array.isArray(response.data.data) && response.data.data.length > 0) {
        return response.data.data;
      }
    } catch (err) {
      console.warn(`⚠️ Backend chapters fetch failed for ${classKey}/${subjectKey}:`, err.message);
    }
    return [];
  },

  // Fetch lessons for chapter or class+subject
  fetchLessons: async (classKey, subjectKey, chapterId = null) => {
    try {
      let url = '/lessons';
      if (chapterId) {
        url = `/lessons?chapter_id=${chapterId}`;
      } else if (classKey && subjectKey) {
        url = `/lessons?class_key=${classKey}&subject_key=${subjectKey}`;
      }
      const response = await api.get(url);
      if (response.data?.success && Array.isArray(response.data.data) && response.data.data.length > 0) {
        return response.data.data.map((l, idx) => ({
          id: l.id || idx + 1,
          title: l.lesson_title || l.title || `Lesson ${idx + 1}`,
          emoji: l.lesson_type === 'activity' ? '✏️' : '📚',
          explain: l.explain_text || l.content || 'Listen and learn with wonder.',
          activity: l.activity_text || 'Try practicing this step.',
          remember: l.remember_text || 'Keep this key thought in mind.',
          media_url: l.media_url || null,
        }));
      }
    } catch (err) {
      console.warn(`⚠️ Backend lessons fetch failed for ${classKey}/${subjectKey}:`, err.message);
    }
    return [];
  },

  // Record lesson / topic completion to backend
  recordLessonProgress: async (data) => {
    try {
      const response = await api.post('/lesson-progress', data);
      return response.data;
    } catch (err) {
      console.warn('⚠️ Offline / Backend error recording lesson progress:', err.message);
      return null;
    }
  },

  // Fetch student progress
  fetchUserProgress: async (userId) => {
    try {
      const response = await api.get(`/lesson-progress/user/${userId}`);
      return response.data?.data || null;
    } catch (err) {
      console.warn('⚠️ Failed to load user progress:', err.message);
      return null;
    }
  },
};

export default curriculumService;
