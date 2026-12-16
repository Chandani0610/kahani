// src/services/classProgressService.js
import safeStorage from '../utils/storage';
import curriculumService from './curriculumService';
import sessionService from './sessionService';

/**
 * Normalizes classKey: 'class1', 'Class 1', 'Class1' -> 'class1'
 */
export const normalizeClassKey = (key = '') => {
  if (!key) return 'class1';
  const clean = String(key).toLowerCase().replace(/\s+/g, '');
  return clean;
};

/**
 * Normalizes subjectKey: 'Class1English', 'English', 'art & craft' -> 'english', 'art'
 */
export const normalizeSubjectKey = (key = '') => {
  if (!key) return '';
  let clean = String(key)
    .toLowerCase()
    .replace(/^(class\d+|nursery|lkg|ukg)/i, '')
    .replace(/\s+/g, '');
  if (clean.includes('english')) return 'english';
  if (clean.includes('maths')) return 'maths';
  if (clean.includes('math')) return 'maths';
  if (clean.includes('science')) return 'science';
  if (clean.includes('social')) return 'social';
  if (clean.includes('hindi')) return 'hindi';
  if (clean.includes('computer')) return 'computer';
  if (clean.includes('art') || clean.includes('craft')) return 'art';
  if (clean.includes('alphabet') || clean.includes('abc')) return 'alphabet';
  if (clean.includes('number') || clean.includes('123')) return 'numbers';
  if (clean.includes('color')) return 'colors';
  if (clean.includes('shape')) return 'shapes';
  if (clean.includes('animal')) return 'animals';
  if (clean.includes('bird')) return 'birds';
  if (clean.includes('fruit')) return 'fruits';
  if (clean.includes('veg')) return 'vegetables';
  if (clean.includes('family')) return 'family';
  if (clean.includes('drawing') || clean.includes('tracing')) return 'drawing';
  if (clean.includes('stori') || clean.includes('story')) return 'stories';
  if (clean.includes('rhyme')) return 'rhymes';
  if (clean.includes('game')) return 'games';
  if (clean.includes('quiz')) return 'quiz';
  if (clean.includes('phonic')) return 'phonics';
  if (clean.includes('writ')) return 'writing';
  if (clean.includes('read')) return 'reading';
  if (clean.includes('body')) return 'bodyparts';
  return clean;
};

/**
 * Storage key with per-user scoping.
 * When student is authenticated with an ID, stores as @kahaniland_class_progress_user_{id}_{classKey}.
 * Enables seamless progress restoration when logging out and logging back in with the same ID!
 */
export const getStorageKey = (classKey, explicitUserId = null) => {
  const cKey = normalizeClassKey(classKey);
  let userId = explicitUserId;
  if (!userId && sessionService?.getCurrentUser) {
    const u = sessionService.getCurrentUser();
    if (u?.id && u?.name !== 'Guest Explorer') {
      userId = u.id;
    }
  }
  if (userId) {
    return `@kahaniland_class_progress_user_${userId}_${cKey}`;
  }
  return `@kahaniland_class_progress_${cKey}`;
};

export const CLASS_SUBJECT_TOTAL_TOPICS = {
  class1: { english: 4, maths: 5, science: 8, social: 6, hindi: 4, computer: 5, art: 10, quiz: 6 },
  class2: { english: 4, maths: 9, science: 6, social: 6, hindi: 7, computer: 6, art: 10, quiz: 6 },
  class3: { english: 7, maths: 10, science: 10, social: 9, hindi: 12, computer: 8, art: 10, quiz: 6 },
  class4: { english: 7, maths: 10, science: 10, social: 10, hindi: 11, computer: 7, art: 8, quiz: 6 },
  class5: { english: 9, maths: 12, science: 9, social: 8, hindi: 9, computer: 5, art: 8, quiz: 6 },
};

export const EARLY_CLASS_SUBJECT_TOTAL_TOPICS = {
  nursery: {
    alphabet: 26,
    numbers: 100,
    colors: 52,
    shapes: 52,
    animals: 52,
    birds: 52,
    fruits: 52,
    vegetables: 52,
    family: 52,
    drawing: 10,
    stories: 13,
    rhymes: 52,
    games: 10,
    quiz: 52,
  },
  lkg: {
    alphabet: 26,
    numbers: 100,
    phonics: 26,
    writing: 10,
    maths: 12,
    stories: 13,
    rhymes: 16,
    reading: 12,
    games: 10,
    quiz: 50,
    drawing: 10,
    bodyparts: 12,
  },
  ukg: {
    alphabet: 26,
    numbers: 100,
    phonics: 20,
    writing: 15,
    maths: 50,
    stories: 13,
    rhymes: 52,
    reading: 15,
    games: 15,
    quiz: 800,
    drawing: 10,
  },
};

const safeParseJson = (raw) => {
  if (!raw) return null;
  if (typeof raw === 'object') return raw;
  if (typeof raw === 'string') {
    try {
      return JSON.parse(raw);
    } catch (_) {
      return null;
    }
  }
  return null;
};

const getUserIdSafe = () => {
  try {
    const u = sessionService?.getCurrentUser?.();
    if (u?.id && u?.name !== 'Guest Explorer') return u.id;
  } catch (_) {}
  return null;
};

const progressListeners = new Set();

export const subscribeClassProgress = (listener) => {
  if (typeof listener === 'function') {
    progressListeners.add(listener);
    return () => progressListeners.delete(listener);
  }
  return () => {};
};

export const notifyClassProgress = (data) => {
  progressListeners.forEach((listener) => {
    try {
      listener(data);
    } catch (_) {}
  });
};

export const classProgressService = {
  /**
   * Retrieves list of completed topic IDs for a subject
   */
  getCompletedTopics: async (classKey, subjectKey) => {
    try {
      const cKey = normalizeClassKey(classKey);
      const sKey = normalizeSubjectKey(subjectKey);
      const progress = await classProgressService.getClassProgress(cKey);
      const sub = progress.completedSubjects?.[sKey];
      return Array.isArray(sub?.completedTopics) ? sub.completedTopics : [];
    } catch (_) {
      return [];
    }
  },

  /**
   * Completes a specific topic within a subject, persists to user safeStorage,
   * unlocks the next topic, marks subject completed if all topics done,
   * and synchronizes progress to MySQL backend permanent storage with user_id!
   */
  completeTopic: async (classKey, subjectKey, topicId, totalTopicsCount = null) => {
    try {
      const cKey = normalizeClassKey(classKey);
      const sKey = normalizeSubjectKey(subjectKey);
      const user = sessionService?.getCurrentUser?.();
      const userId = user?.id && user?.name !== 'Guest Explorer' ? user.id : null;

      const progress = await classProgressService.getClassProgress(cKey);
      const completedSubjects = { ...(progress.completedSubjects || {}) };
      const currentSub = completedSubjects[sKey] || {};
      const prevTopics = Array.isArray(currentSub.completedTopics) ? currentSub.completedTopics : [];

      const cleanTopicId = String(topicId);
      const updatedTopics = prevTopics.includes(cleanTopicId)
        ? prevTopics
        : [...prevTopics, cleanTopicId];

      const expectedTotal = totalTopicsCount && totalTopicsCount > 0
        ? totalTopicsCount
        : (CLASS_SUBJECT_TOTAL_TOPICS[cKey]?.[sKey] || 4);

      const allCompleted = updatedTopics.length >= expectedTotal;

      completedSubjects[sKey] = {
        ...currentSub,
        completed: Boolean(allCompleted),
        completedTopics: updatedTopics,
        lastUpdatedTopic: cleanTopicId,
        lastUpdated: Date.now(),
      };

      const updatedProgress = {
        completedSubjects,
        lastUpdated: Date.now(),
      };

      await safeStorage.setItem(getStorageKey(cKey, userId), updatedProgress);

      notifyClassProgress({
        classKey: cKey,
        subjectKey: sKey,
        completedTopics: updatedTopics,
        isSubjectCompleted: Boolean(completedSubjects[sKey]?.completed),
        action: 'completeTopic',
        userId,
      });

      // Synchronize to MySQL backend permanent table lesson_progress with user_id
      if (userId && curriculumService?.recordLessonProgress) {
        curriculumService.recordLessonProgress({
          user_id: userId,
          class_key: cKey,
          subject_key: sKey,
          lesson_title: cleanTopicId,
          status: 'completed',
        }).catch(() => {});

        if (allCompleted) {
          curriculumService.recordLessonProgress({
            user_id: userId,
            class_key: cKey,
            subject_key: sKey,
            lesson_title: `${sKey} All Topics Completed`,
            status: 'completed',
          }).catch(() => {});
        }
      }

      return {
        completedTopics: updatedTopics,
        isSubjectCompleted: Boolean(completedSubjects[sKey]?.completed),
      };
    } catch (e) {
      console.warn(`[classProgressService] completeTopic error for ${classKey}/${subjectKey}:`, e?.message);
      return { completedTopics: [], isSubjectCompleted: false };
    }
  },

  /**
   * Checks if a topic at topicIndex is unlocked.
   * Topic 0 is ALWAYS open.
   * Topic i is unlocked if completedTopics contains previous topic id or if topic i is completed.
   */
  isTopicUnlocked: (topicIndex, topicId, completedTopics = [], topicsList = []) => {
    if (topicIndex === 0) return true;
    const tid = String(topicId);
    if (completedTopics.includes(tid)) return true;
    const prevTopic = topicsList[topicIndex - 1];
    if (!prevTopic) return true;
    const prevId = String(prevTopic.id || prevTopic.title || prevTopic);
    return completedTopics.includes(prevId);
  },

  /**
   * Educational App Sequential Gating Alert:
   * Provides immediate, friendly feedback when student taps a locked topic.
   */
  showLockedTopicAlert: (topicName = 'Topic', prevTopicName = 'Previous Topic') => {
    try {
      const { Vibration, Alert } = require('react-native');
      Vibration.vibrate([0, 50, 80, 50]);
      Alert.alert(
        '🔒 Topic Locked',
        `Pehle "${prevTopicName}" ke sabhi content complete karein!\n\nTabhi "${topicName}" unlock hoga. 🚀`,
        [{ text: 'Continue Learning ✏️' }]
      );
    } catch (_) {}
  },

  /**
   * Stores progress of content items inside a topic persistently under user ID
   */
  recordTopicContentProgress: async (classKey, subjectKey, topicId, itemId, totalItems = 5) => {
    try {
      const cKey = normalizeClassKey(classKey);
      const sKey = normalizeSubjectKey(subjectKey);
      const user = sessionService?.getCurrentUser?.();
      const userId = user?.id && user?.name !== 'Guest Explorer' ? user.id : null;
      const progressKey = userId
        ? `@kahaniland_topic_content_${userId}_${cKey}_${sKey}`
        : `@kahaniland_topic_content_${cKey}_${sKey}`;

      const raw = await safeStorage.getItem(progressKey);
      const data = (raw && typeof raw === 'object') ? raw : (typeof raw === 'string' ? JSON.parse(raw) : {});
      const topicData = data[topicId] || { completedItems: [], totalItems };
      const currentItems = Array.isArray(topicData.completedItems) ? topicData.completedItems : [];
      const cleanItemId = String(itemId);
      const updatedItems = currentItems.includes(cleanItemId) ? currentItems : [...currentItems, cleanItemId];

      const isComplete = updatedItems.length >= totalItems;
      data[topicId] = {
        completedItems: updatedItems,
        totalItems,
        completedCount: updatedItems.length,
        isComplete,
        percentage: Math.min(100, Math.round((updatedItems.length / totalItems) * 100)),
        lastUpdated: Date.now(),
      };

      await safeStorage.setItem(progressKey, data);
      return data[topicId];
    } catch (_) {
      return { completedItems: [itemId], completedCount: 1, isComplete: false };
    }
  },

  getTopicContentProgress: async (classKey, subjectKey, topicId, totalItems = 5) => {
    try {
      const cKey = normalizeClassKey(classKey);
      const sKey = normalizeSubjectKey(subjectKey);
      const user = sessionService?.getCurrentUser?.();
      const userId = user?.id && user?.name !== 'Guest Explorer' ? user.id : null;
      const progressKey = userId
        ? `@kahaniland_topic_content_${userId}_${cKey}_${sKey}`
        : `@kahaniland_topic_content_${cKey}_${sKey}`;

      const raw = await safeStorage.getItem(progressKey);
      const data = (raw && typeof raw === 'object') ? raw : (typeof raw === 'string' ? JSON.parse(raw) : {});
      return data[topicId] || { completedItems: [], completedCount: 0, totalItems, isComplete: false, percentage: 0 };
    } catch (_) {
      return { completedItems: [], completedCount: 0, totalItems, isComplete: false, percentage: 0 };
    }
  },

  /**
   * Retrieves full progress record for a class (class1 to class5, etc.)
   * Prioritizes active user storage key, with seamless migration from legacy unkeyed storage.
   */
  getClassProgress: async (classKey) => {
    try {
      const cKey = normalizeClassKey(classKey);
      const user = sessionService?.getCurrentUser?.();
      const userId = user?.id && user?.name !== 'Guest Explorer' ? user.id : null;
      const key = getStorageKey(cKey, userId);

      let raw = await safeStorage.getItem(key);

      // If user is authenticated and hasn't yet migrated to user-keyed storage, check legacy storage
      if (!raw && userId) {
        const legacyKey = `@kahaniland_class_progress_${cKey}`;
        const legacyRaw = await safeStorage.getItem(legacyKey);
        if (legacyRaw) {
          raw = legacyRaw;
          try {
            await safeStorage.setItem(key, typeof legacyRaw === 'string' ? JSON.parse(legacyRaw) : legacyRaw);
          } catch (_) {}
        }
      }

      if (raw) {
        const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
        if (parsed && typeof parsed === 'object') {
          return {
            completedSubjects: parsed.completedSubjects || {},
            lastUpdated: parsed.lastUpdated || null,
          };
        }
      }
    } catch (e) {
      console.warn(`[classProgressService] Error fetching progress for ${classKey}:`, e?.message);
    }
    return { completedSubjects: {}, lastUpdated: null };
  },

  /**
   * Checks if a subject is marked completed (all topics finished or quiz passed)
   */
  isSubjectCompleted: async (classKey, subjectKey) => {
    try {
      const cKey = normalizeClassKey(classKey);
      const sKey = normalizeSubjectKey(subjectKey);
      const progress = await classProgressService.getClassProgress(cKey);
      const sub = progress.completedSubjects?.[sKey];
      if (!sub) return false;
      const total = classProgressService.getTotalTopicsCount(cKey, sKey);
      const topics = Array.isArray(sub.completedTopics) ? sub.completedTopics : [];
      return (total > 0 && topics.length >= total) || (sKey === 'quiz' && Boolean(sub.completed));
    } catch (_) {
      return false;
    }
  },

  /**
   * Marks subject as completed (or incomplete if isCompleted === false)
   * Automatically persists to user safeStorage and MySQL backend.
   */
  setSubjectCompleted: async (classKey, subjectKey, isCompleted = true, meta = {}) => {
    try {
      const cKey = normalizeClassKey(classKey);
      const sKey = normalizeSubjectKey(subjectKey);
      const user = sessionService?.getCurrentUser?.();
      const userId = user?.id && user?.name !== 'Guest Explorer' ? user.id : null;

      const progress = await classProgressService.getClassProgress(cKey);
      const completedSubjects = { ...(progress.completedSubjects || {}) };

      if (isCompleted) {
        const prevSub = completedSubjects[sKey] || {};
        const total = classProgressService.getTotalTopicsCount(cKey, sKey);
        const existingTopics = Array.isArray(prevSub.completedTopics) ? prevSub.completedTopics : [];
        let completedTopics = existingTopics;
        if (completedTopics.length < total) {
          const filled = [...existingTopics];
          for (let i = filled.length; i < total; i++) {
            filled.push(`topic_${i + 1}`);
          }
          completedTopics = filled;
        }
        completedSubjects[sKey] = {
          ...prevSub,
          completed: true,
          completedTopics,
          completedAt: Date.now(),
          ...meta,
        };
      } else {
        delete completedSubjects[sKey];
      }

      const updated = {
        completedSubjects,
        lastUpdated: Date.now(),
      };

      await safeStorage.setItem(getStorageKey(cKey, userId), updated);

      notifyClassProgress({
        classKey: cKey,
        subjectKey: sKey,
        isSubjectCompleted: Boolean(isCompleted),
        meta,
        action: 'setSubjectCompleted',
        userId,
      });

      // Async sync with MySQL backend curriculum service
      if (userId && isCompleted && curriculumService?.recordLessonProgress) {
        curriculumService.recordLessonProgress({
          user_id: userId,
          class_key: cKey,
          subject_key: sKey,
          lesson_title: meta.title || `${sKey} All Topics Completed`,
          status: 'completed',
        }).catch(() => {});
      }

      return updated;
    } catch (e) {
      console.warn(`[classProgressService] Failed to set completed for ${classKey}/${subjectKey}:`, e?.message);
      return null;
    }
  },

  /**
   * Toggles completion status of a subject
   */
  toggleSubjectCompleted: async (classKey, subjectKey, meta = {}) => {
    const isCompleted = await classProgressService.isSubjectCompleted(classKey, subjectKey);
    return await classProgressService.setSubjectCompleted(classKey, subjectKey, !isCompleted, meta);
  },

  /**
   * Saves quiz completion results and marks quiz completed
   */
  saveQuizProgress: async (classKey, subjectKey, score, totalQuestions) => {
    const sKey = normalizeSubjectKey(subjectKey || 'quiz');
    const isPassed = totalQuestions > 0 ? score / totalQuestions >= 0.4 : true;
    return await classProgressService.setSubjectCompleted(classKey, sKey, true, {
      score,
      totalQuestions,
      percentage: totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 100,
      passed: isPassed,
    });
  },

  /**
   * Gets total number of completed subjects for a class
   */
  getCompletedCount: async (classKey) => {
    const cKey = normalizeClassKey(classKey);
    const progress = await classProgressService.getClassProgress(cKey);
    const subjects = progress.completedSubjects || {};
    return Object.keys(subjects).filter((k) => {
      const sub = subjects[k];
      if (!sub) return false;
      const total = classProgressService.getTotalTopicsCount(cKey, k);
      const topics = Array.isArray(sub.completedTopics) ? sub.completedTopics : [];
      return (total > 0 && topics.length >= total) || (k === 'quiz' && Boolean(sub.completed));
    }).length;
  },

  /**
   * Gets list of all completed subject keys (e.g. ['english', 'maths'])
   */
  getCompletedSubjectKeys: async (classKey) => {
    const cKey = normalizeClassKey(classKey);
    const progress = await classProgressService.getClassProgress(cKey);
    const subjects = progress.completedSubjects || {};
    return Object.keys(subjects).filter((k) => {
      const sub = subjects[k];
      if (!sub) return false;
      const total = classProgressService.getTotalTopicsCount(cKey, k);
      const topics = Array.isArray(sub.completedTopics) ? sub.completedTopics : [];
      return (total > 0 && topics.length >= total) || (k === 'quiz' && Boolean(sub.completed));
    });
  },

  /**
   * Reset all progress for a class
   */
  resetClassProgress: async (classKey) => {
    try {
      const user = sessionService?.getCurrentUser?.();
      const userId = user?.id && user?.name !== 'Guest Explorer' ? user.id : null;
      await safeStorage.removeItem(getStorageKey(classKey, userId));
      notifyClassProgress({ classKey: normalizeClassKey(classKey), action: 'reset', userId });
      return true;
    } catch (_) {
      return false;
    }
  },

  /**
   * Helper to get total topic count for a subject
   */
  getTotalTopicsCount: (classKey, subjectKey) => {
    const cKey = normalizeClassKey(classKey);
    const sKey = normalizeSubjectKey(subjectKey);
    return (
      CLASS_SUBJECT_TOTAL_TOPICS[cKey]?.[sKey] ||
      EARLY_CLASS_SUBJECT_TOTAL_TOPICS[cKey]?.[sKey] ||
      4
    );
  },

  /**
   * Computes subject completion metrics (doneCount, totalCount, percentage)
   * for Nursery, LKG, and UKG cards by combining classProgressService records
   * with each activity screen's existing safeStorage progress keys.
   */
  getEarlyClassProgress: async (classKey) => {
    const cKey = normalizeClassKey(classKey);
    const totals = EARLY_CLASS_SUBJECT_TOTAL_TOPICS[cKey] || {};
    const completedSubjects = {};

    try {
      const uid = getUserIdSafe();
      const baseProgress = await classProgressService.getClassProgress(cKey);
      const baseSubs = baseProgress.completedSubjects || {};

      const readKey = async (key) => {
        if (!key) return null;
        try {
          const val = await safeStorage.getItem(key);
          if (val !== null && val !== undefined) return safeParseJson(val);
          if (uid) {
            const userVal = await safeStorage.getItem(`${key}_user_${uid}`);
            if (userVal !== null && userVal !== undefined) return safeParseJson(userVal);
          }
        } catch (_) {}
        return null;
      };

      const mergeSub = (sKey, extraDone = 0, explicitCompleted = false) => {
        const total = totals[sKey] || 10;
        const base = baseSubs[sKey];
        const baseTopics = Array.isArray(base?.completedTopics) ? base.completedTopics : [];
        const rawDone = Math.max(baseTopics.length, extraDone || 0);
        const completed = Boolean(explicitCompleted || base?.completed || (total > 0 && rawDone >= total));
        const doneCount = completed ? total : Math.min(rawDone, total);
        const percent = total > 0 ? Math.min(100, Math.round((doneCount / total) * 100)) : (completed ? 100 : 0);
        completedSubjects[sKey] = {
          completed,
          completedTopics: baseTopics,
          doneCount,
          totalCount: total,
          percentage: percent,
        };
      };

      // Pre-seed every subject in totals with base progress
      Object.keys(totals).forEach((sKey) => mergeSub(sKey, 0, false));

      if (cKey === 'nursery') {
        const keys = [
          '@kahaniland_alphabet_progress_nursery',
          '@kahaniland_numbers_progress_nursery',
          '@kahaniland_colors_progress',
          '@kahaniland_shapes_progress',
          '@kahaniland_animals_progress',
          '@kahaniland_birds_progress',
          '@kahaniland_fruits_progress',
          '@kahaniland_vegetables_progress',
          '@kahaniland_family_progress',
          '@kahaniland_nursery_quiz_progress',
          '@kahaniland_nursery_alphabet_drawing',
          '@kahaniland_nursery_number_drawing',
          '@kahaniland_nursery_shape_drawing',
          '@kahaniland_nursery_word_drawing',
          '@kahaniland_alphabet_match_progress',
          '@kahaniland_animal_quiz_progress',
          '@kahaniland_animal_sounds_progress',
          '@kahaniland_balloon_pop_progress',
          '@kahaniland_color_game_progress',
          '@kahaniland_fruit_game_progress',
          '@kahaniland_memory_match_progress',
          '@kahaniland_number_game_progress',
          '@kahaniland_shape_game_progress',
          '@kahaniland_star_catch_progress',
        ];
        const [
          alpha, nums, colors, shapes, animals, birds, fruits, veggies, family, quiz,
          dAlpha, dNum, dShape, dWord,
          ...gamesData
        ] = await Promise.all(keys.map(readKey));

        mergeSub('alphabet', Array.isArray(alpha?.learnedLetters) ? alpha.learnedLetters.length : 0);
        mergeSub('numbers', Array.isArray(nums?.learnedNumbers) ? nums.learnedNumbers.length : 0);
        mergeSub('colors', Array.isArray(colors?.learnedColors) ? colors.learnedColors.length : 0);
        mergeSub('shapes', Array.isArray(shapes?.learnedShapes) ? shapes.learnedShapes.length : 0);
        mergeSub('animals', Array.isArray(animals?.learnedAnimals) ? animals.learnedAnimals.length : 0);
        mergeSub('birds', Array.isArray(birds?.learnedBirds) ? birds.learnedBirds.length : 0);
        mergeSub('fruits', Array.isArray(fruits?.learnedFruits) ? fruits.learnedFruits.length : 0);
        mergeSub('vegetables', Array.isArray(veggies?.learnedVeggies) ? veggies.learnedVeggies.length : 0);
        mergeSub('family', Array.isArray(family?.learnedMembers) ? family.learnedMembers.length : 0);
        mergeSub('quiz', Math.max(Number(quiz?.score) || 0, Number(quiz?.currentIndex) || 0));

        const drawingCount =
          (Array.isArray(dAlpha?.completedLetters) ? dAlpha.completedLetters.length : 0) +
          (Array.isArray(dNum?.completedNumbers) ? dNum.completedNumbers.length : 0) +
          (Array.isArray(dShape?.completedShapes) ? dShape.completedShapes.length : 0) +
          (Array.isArray(dWord?.completedWords) ? dWord.completedWords.length : 0);
        mergeSub('drawing', drawingCount);

        const gamesDone = gamesData.reduce((acc, g) => {
          if (!g) return acc;
          const active =
            (Number(g.score) || 0) > 0 ||
            (Number(g.unlockedLevel) || 1) > 1 ||
            (Array.isArray(g.learnedLevels) && g.learnedLevels.length > 0) ||
            (Array.isArray(g.learnedQuestions) && g.learnedQuestions.length > 0) ||
            (Array.isArray(g.learnedAnimals) && g.learnedAnimals.length > 0) ||
            (Array.isArray(g.explored) && g.explored.length > 0);
          return acc + (active ? 1 : 0);
        }, 0);
        mergeSub('games', gamesDone);
      } else if (cKey === 'lkg') {
        const [alpha, gShapes, gCount, gMem, gMatch, drawings] = await Promise.all([
          readKey('@kahaniland_alphabet_progress_lkg'),
          readKey('@kahaniland_lkg_shapes_progress'),
          readKey('@kahaniland_lkg_counting_progress'),
          readKey('@kahaniland_lkg_memory_progress'),
          readKey('@kahaniland_lkg_match_progress'),
          readKey('@lkg_saved_drawings'),
        ]);
        mergeSub('alphabet', Array.isArray(alpha?.learnedLetters) ? alpha.learnedLetters.length : 0);
        const lkgGamesCount = [gShapes, gCount, gMem, gMatch].reduce((acc, g) => {
          if (!g) return acc;
          const c = Array.isArray(g.completedLevels) ? g.completedLevels.length : Math.max(0, (Number(g.unlockedLevel) || 1) - 1);
          return acc + c;
        }, 0);
        mergeSub('games', lkgGamesCount);
        mergeSub('drawing', Array.isArray(drawings) ? drawings.length : 0);
      } else if (cKey === 'ukg') {
        const [
          alpha, nums, phonics, writing, math, reading, quiz,
          gMath, gSpell, gMatch, dLet, dNum, dWord,
        ] = await Promise.all([
          readKey('@kahaniland_alphabet_progress_ukg'),
          readKey('@kahaniland_numbers_progress_ukg'),
          readKey('@kahaniland_ukg_phonics_progress'),
          readKey('@kahaniland_ukg_writing_progress'),
          readKey('@kahaniland_ukg_math_progress'),
          readKey('@kahaniland_ukg_reading_progress'),
          readKey('@kahaniland_ukg_quiz_progress'),
          readKey('@kahaniland_ukg_math_quest_progress'),
          readKey('@kahaniland_ukg_spelling_master_progress'),
          readKey('@kahaniland_ukg_word_match_quest_progress'),
          readKey('@kahaniland_ukg_letter_tracing'),
          readKey('@kahaniland_ukg_roman_numbers_tracing'),
          readKey('@kahaniland_ukg_word_tracing'),
        ]);
        mergeSub('alphabet', Array.isArray(alpha?.learnedLetters) ? alpha.learnedLetters.length : 0);
        mergeSub('numbers', Array.isArray(nums?.learnedNumbers) ? nums.learnedNumbers.length : 0);
        mergeSub('phonics', Math.max(Number(phonics?.quizIndex) || 0, Number(phonics?.quizScore) || 0));
        mergeSub('writing', Math.max(Number(writing?.quizIndex) || 0, Number(writing?.quizScore) || 0));
        mergeSub('maths', Number(math?.starsScore) || 0);
        mergeSub(
          'reading',
          (Array.isArray(reading?.likedStories) ? reading.likedStories.length : 0) + (Number(reading?.quizScore) || 0)
        );
        mergeSub('quiz', Math.max(Number(quiz?.score) || 0, Number(quiz?.currentIndex) || 0));
        const ukgGamesCount = [gMath, gSpell, gMatch].reduce((acc, g) => {
          if (!g) return acc;
          const stars = g.levelStars ? Object.keys(g.levelStars).length : 0;
          return acc + Math.max(stars, Math.max(0, (Number(g.unlockedLevel) || 1) - 1));
        }, 0);
        mergeSub('games', ukgGamesCount);
        const ukgDrawingCount =
          (Array.isArray(dLet?.completedLetters) ? dLet.completedLetters.length : 0) +
          (Array.isArray(dNum?.completedNumbers) ? dNum.completedNumbers.length : 0) +
          (Array.isArray(dWord?.completedWords) ? dWord.completedWords.length : 0);
        mergeSub('drawing', ukgDrawingCount);
      }

      return { completedSubjects, lastUpdated: baseProgress.lastUpdated || null };
    } catch (_) {
      Object.keys(totals).forEach((sKey) => {
        completedSubjects[sKey] = {
          completed: false,
          completedTopics: [],
          doneCount: 0,
          totalCount: totals[sKey] || 10,
          percentage: 0,
        };
      });
      return { completedSubjects, lastUpdated: null };
    }
  },

  /**
   * Returns a complete progress summary for subject (completed vs incomplete)
   */
  getSubjectSummary: async (classKey, subjectKey, passedTotal = null) => {
    try {
      const cKey = normalizeClassKey(classKey);
      const sKey = normalizeSubjectKey(subjectKey);
      const progress = await classProgressService.getClassProgress(cKey);
      const sub = progress.completedSubjects?.[sKey];
      const completedTopics = Array.isArray(sub?.completedTopics) ? sub.completedTopics : [];
      const totalItems = passedTotal && passedTotal > 0
        ? passedTotal
        : (CLASS_SUBJECT_TOTAL_TOPICS[cKey]?.[sKey] || 4);
      const actualDoneCount = completedTopics.length;
      const isCompleted = (totalItems > 0 && actualDoneCount >= totalItems) || (sKey === 'quiz' && Boolean(sub?.completed));
      const completedCount = Math.min(actualDoneCount, totalItems);
      const incompleteCount = Math.max(0, totalItems - completedCount);
      const percentage = totalItems > 0 ? Math.round((completedCount / totalItems) * 100) : (isCompleted ? 100 : 0);
      return {
        classKey: cKey,
        subjectKey: sKey,
        isCompleted,
        completedTopics,
        totalItems,
        completedCount,
        incompleteCount,
        percentage,
      };
    } catch (_) {
      return {
        classKey,
        subjectKey,
        isCompleted: false,
        completedTopics: [],
        totalItems: 4,
        completedCount: 0,
        incompleteCount: 4,
        percentage: 0,
      };
    }
  },

  /**
   * Calculates overall progress metrics for a single class (class1 through class5)
   * Considers all subjects and completed topics for accurate percentage tracking.
   */
  getClassOverallProgress: async (classKey) => {
    try {
      const cKey = normalizeClassKey(classKey);
      const progress = await classProgressService.getClassProgress(cKey);
      const completedSubjects = progress.completedSubjects || {};
      const subjectMap = CLASS_SUBJECT_TOTAL_TOPICS[cKey] || {
        english: 4, maths: 5, science: 8, social: 6, hindi: 4, computer: 5, art: 4, quiz: 6
      };
      const totalSubjectKeys = Object.keys(subjectMap);
      const totalSubjects = totalSubjectKeys.length;

      let completedSubjectsCount = 0;
      let totalTopics = 0;
      let completedTopicsCount = 0;

      totalSubjectKeys.forEach((sKey) => {
        const expectedTopics = subjectMap[sKey] || 4;
        totalTopics += expectedTopics;
        const sub = completedSubjects[sKey];
        const subTopicsList = Array.isArray(sub?.completedTopics) ? sub.completedTopics : [];
        const isSubjectFinished = (expectedTopics > 0 && subTopicsList.length >= expectedTopics) || (sKey === 'quiz' && Boolean(sub?.completed));
        const subDoneCount = Math.min(subTopicsList.length, expectedTopics);
        completedTopicsCount += subDoneCount;

        if (isSubjectFinished) {
          completedSubjectsCount++;
        }
      });

      const percentage = totalTopics > 0
        ? Math.min(100, Math.round((completedTopicsCount / totalTopics) * 100))
        : 0;

      return {
        classKey: cKey,
        percentage,
        completedSubjectsCount,
        totalSubjects,
        completedTopicsCount,
        totalTopics,
      };
    } catch (_) {
      return {
        classKey,
        percentage: 0,
        completedSubjectsCount: 0,
        totalSubjects: 8,
        completedTopicsCount: 0,
        totalTopics: 42,
      };
    }
  },

  /**
   * Retrieves overall progress metrics for Class 1 to Class 5 ONLY.
   */
  getAllClassProgress: async () => {
    const map = {};
    for (let i = 1; i <= 5; i++) {
      const cKey = `class${i}`;
      map[cKey] = await classProgressService.getClassOverallProgress(cKey);
    }
    return map;
  },

  /**
   * Educational App Student Stats (Stars, XP, Streak, Level)
   * Tracks student accomplishments across all subjects for Class 1 to 5.
   */
  getUserLearningStats: async (explicitUserId = null) => {
    try {
      const user = sessionService?.getCurrentUser?.();
      const userId = explicitUserId || (user?.id && user?.name !== 'Guest Explorer' ? user.id : null);
      let totalTopicsDone = 0;
      let totalSubjectsDone = 0;

      for (let i = 1; i <= 5; i++) {
        const cKey = `class${i}`;
        const progress = await classProgressService.getClassProgress(cKey);
        const subjects = progress.completedSubjects || {};
        for (const sKey in subjects) {
          const sub = subjects[sKey];
          if (sub) {
            if (Array.isArray(sub.completedTopics)) {
              totalTopicsDone += sub.completedTopics.length;
            }
            if (sub.completed) {
              totalSubjectsDone += 1;
            }
          }
        }
      }

      const totalStars = totalTopicsDone * 3;
      const totalXp = totalTopicsDone * 50 + totalSubjectsDone * 150;
      const level = Math.floor(totalXp / 250) + 1;
      const streakDays = totalTopicsDone > 0 ? Math.min(7, Math.max(1, Math.ceil(totalTopicsDone / 3))) : 1;

      return {
        totalStars,
        totalXp,
        level,
        streakDays,
        totalTopicsDone,
        totalSubjectsDone,
      };
    } catch (_) {
      return { totalStars: 0, totalXp: 0, level: 1, streakDays: 1, totalTopicsDone: 0, totalSubjectsDone: 0 };
    }
  },

  /**
   * Syncs student progress from backend MySQL database on login/re-login with the same ID.
   * Merges backend completion history into user safeStorage for Class 1 to 5.
   */
  syncUserProgress: async (userId) => {
    const targetUserId = userId || sessionService?.getCurrentUser?.()?.id;
    if (!targetUserId) return false;

    try {
      const data = await curriculumService.fetchUserProgress(targetUserId);
      if (!data) return false;

      const allClasses = data.all_classes || data.classes || {};
      const completedRecords = Array.isArray(data.completed_records) ? data.completed_records : [];

      for (let i = 1; i <= 5; i++) {
        const cKey = `class${i}`;
        const userKey = getStorageKey(cKey, targetUserId);

        let currentProgress = { completedSubjects: {}, lastUpdated: Date.now() };
        try {
          const raw = await safeStorage.getItem(userKey);
          if (raw) {
            const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
            if (parsed && typeof parsed === 'object') {
              currentProgress = {
                completedSubjects: parsed.completedSubjects || {},
                lastUpdated: parsed.lastUpdated || Date.now(),
              };
            }
          }
        } catch (_) {}

        const completedSubjects = { ...currentProgress.completedSubjects };

        // 1. Process from backend allClasses breakdown
        const classData = allClasses[cKey];
        if (classData && classData.subjects) {
          Object.entries(classData.subjects).forEach(([sKeyRaw, subObj]) => {
            const sKey = normalizeSubjectKey(sKeyRaw);
            const prevSub = completedSubjects[sKey] || {};
            const prevTopics = Array.isArray(prevSub.completedTopics) ? prevSub.completedTopics : [];

            const backendDoneTopics = Array.isArray(subObj.topics)
              ? subObj.topics.filter(t => t.is_completed).map(t => String(t.title || t.id || t))
              : [];

            const mergedTopics = Array.from(new Set([...prevTopics, ...backendDoneTopics]));
            const totalCount = subObj.total_lessons || CLASS_SUBJECT_TOTAL_TOPICS[cKey]?.[sKey] || 4;
            const isCompleted = Boolean(
              prevSub.completed ||
              (subObj.completed_lessons && subObj.completed_lessons >= totalCount) ||
              mergedTopics.length >= totalCount
            );

            completedSubjects[sKey] = {
              ...prevSub,
              completed: isCompleted,
              completedTopics: mergedTopics,
              lastUpdated: Date.now(),
            };
          });
        }

        // 2. Process from raw completed_records
        completedRecords.forEach((r) => {
          if (r && normalizeClassKey(r.class_key) === cKey && r.status === 'completed') {
            const sKey = normalizeSubjectKey(r.subject_key);
            const prevSub = completedSubjects[sKey] || {};
            const prevTopics = Array.isArray(prevSub.completedTopics) ? prevSub.completedTopics : [];
            const title = String(r.lesson_title || '').trim();

            if (title.toLowerCase().includes('all topics completed') || title.toLowerCase().includes('completed')) {
              completedSubjects[sKey] = {
                ...prevSub,
                completed: true,
                completedTopics: prevTopics,
                lastUpdated: Date.now(),
              };
            } else if (title) {
              const updatedTopics = prevTopics.includes(title) ? prevTopics : [...prevTopics, title];
              const totalCount = CLASS_SUBJECT_TOTAL_TOPICS[cKey]?.[sKey] || 4;
              completedSubjects[sKey] = {
                ...prevSub,
                completed: Boolean(prevSub.completed || updatedTopics.length >= totalCount),
                completedTopics: updatedTopics,
                lastUpdated: Date.now(),
              };
            }
          }
        });

        await safeStorage.setItem(userKey, {
          completedSubjects,
          lastUpdated: Date.now(),
          syncedAt: Date.now(),
        });
      }

      notifyClassProgress({ action: 'syncUserProgress', userId: targetUserId });
      return true;
    } catch (err) {
      console.warn('[classProgressService] syncUserProgress error:', err?.message);
      return false;
    }
  },

  /**
   * Resets in-memory progress notification state when user logs out.
   */
  clearMemoryCache: () => {
    notifyClassProgress({ action: 'logout' });
  },

  /**
   * Key normalization helpers
   */
  normalizeClassKey,
  normalizeSubjectKey,

  /**
   * Progress subscription
   */
  subscribe: subscribeClassProgress,
  notify: notifyClassProgress,
};

// Auto-subscribe to session changes: triggers sync on login and clear on logout
if (sessionService && typeof sessionService.subscribe === 'function') {
  sessionService.subscribe((user) => {
    if (user?.id && user?.name !== 'Guest Explorer') {
      classProgressService.syncUserProgress(user.id);
    } else {
      classProgressService.clearMemoryCache();
    }
  });
}

export default classProgressService;
