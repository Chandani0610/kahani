// src/services/storyService.js
import api, { getActiveBaseUrl } from './api';
import {
  resolveImageUrl,
  API_BASE_URL,
  IMAGE_BASE_URL,
  FRONTEND_URL,
  IS_PROD,
} from '../config/env';
import { ENDPOINTS } from '../config/apiEndpoints';
import safeStorage from '../utils/storage';

const STORAGE_KEY_PREFIX = '@kahaniland_cached_stories_v4_';
const LEGACY_STORAGE_KEYS = [
  '@kahaniland_cached_stories',
  '@kahaniland_cached_stories_v2',
  '@kahaniland_cached_stories_v3',
];

export const CANONICAL_BACKEND_BASE = 'https://kahaniland-1.onrender.com';
export const CANONICAL_FRONTEND_BASE = 'https://www.kahani.sanatanagri.com';

// Pure dynamic constants - NO dummy or mock data
export const DEFAULT_STORIES = [];
export const STORY_THEMES = {};
export const STORY_TRANSLATIONS = {};

const normalizeClassCacheKey = (classKey) => {
  if (!classKey || typeof classKey !== 'string') return 'all';
  const cleaned = classKey.trim().toLowerCase().replace(/\s+/g, '');
  return cleaned || 'all';
};

const getStorageKeyForClass = (classKey) =>
  `${STORAGE_KEY_PREFIX}${normalizeClassCacheKey(classKey)}`;

let inMemoryStoryCacheByClass = {};
const storyListeners = new Set();

export const subscribeToStories = (listener) => {
  if (typeof listener === 'function') {
    storyListeners.add(listener);
    return () => {
      storyListeners.delete(listener);
    };
  }
  return () => {};
};

const notifyStoryListeners = (updatedList, classKey = 'all') => {
  const normalizedKey = normalizeClassCacheKey(classKey);
  storyListeners.forEach((fn) => {
    try {
      fn(updatedList, normalizedKey);
    } catch (_) {}
  });
};

/**
 * Validates whether a story item is an explicit dummy placeholder.
 * Never drops real Admin Panel stories based on title words or missing raw_image.
 */
export const isDummyWithoutImage = (story) => {
  if (!story || typeof story !== 'object') return true;
  if (story.is_dummy || story.isDummy || story.dummy) return true;
  const title = String(story.title || '').trim();
  if (!title) return true;
  return false;
};

/**
 * Strips out any explicit dummy items and deduplicates by story ID.
 */
export const sanitizeStories = (list) => {
  if (!Array.isArray(list)) return [];
  const seen = new Set();
  return list.filter((s) => {
    if (isDummyWithoutImage(s)) return false;
    const sid = s.id ?? s.dbId;
    if (sid !== undefined && sid !== null) {
      const key = String(sid);
      if (seen.has(key)) return false;
      seen.add(key);
    }
    return true;
  });
};

// Purge legacy shared caches once on startup
if (safeStorage && typeof safeStorage.removeItem === 'function') {
  LEGACY_STORAGE_KEYS.forEach((legacyKey) => {
    safeStorage.removeItem(legacyKey).catch(() => {});
  });
}

const hydrateClassCacheFromStorage = (classKey) => {
  const cKey = normalizeClassCacheKey(classKey);
  if (inMemoryStoryCacheByClass[cKey] || !safeStorage || typeof safeStorage.getItem !== 'function') {
    return;
  }
  safeStorage
    .getItem(getStorageKeyForClass(cKey))
    .then((cached) => {
      if (cached && !inMemoryStoryCacheByClass[cKey]) {
        try {
          const parsed = typeof cached === 'string' ? JSON.parse(cached) : cached;
          if (Array.isArray(parsed)) {
            const clean = sanitizeStories(parsed);
            inMemoryStoryCacheByClass[cKey] = clean;
            notifyStoryListeners(clean, cKey);
          }
        } catch (_) {}
      }
    })
    .catch(() => {});
};

const isLocalOrUnroutable = (url) => {
  if (!url || typeof url !== 'string') return true;
  const lower = url.toLowerCase();
  return (
    lower.includes('localhost') ||
    lower.includes('127.0.0.1') ||
    lower.includes('10.0.2.2') ||
    lower.includes('192.168.') ||
    lower.includes('10.113.')
  );
};

// Safe API and Web Base Resolvers (respects active dev/prod API base URL)
export const getSafeApiBaseUrl = () => {
  const active = typeof getActiveBaseUrl === 'function' ? getActiveBaseUrl() : API_BASE_URL;
  if (!IS_PROD && active) {
    return String(active).replace(/\/+$/, '');
  }
  if (API_BASE_URL && !isLocalOrUnroutable(API_BASE_URL)) {
    return API_BASE_URL.replace(/\/+$/, '');
  }
  return `${CANONICAL_BACKEND_BASE}/api`;
};

export const getSafeFrontendBaseUrl = () => {
  if (FRONTEND_URL && !isLocalOrUnroutable(FRONTEND_URL)) {
    return FRONTEND_URL.replace(/\/+$/, '');
  }
  return CANONICAL_FRONTEND_BASE;
};

// ============================================================
// CATEGORY FALLBACK IMAGES
// ============================================================
export const getCategoryFallbackImage = (categoryName) => {
  const cat = String(categoryName || '').toLowerCase();
  const base = getSafeFrontendBaseUrl();
  if (cat.includes('adventure') || cat.includes('fairy')) {
    return `${base}/images/Stories/Adventuretales.avif`;
  }
  if (cat.includes('bedtime')) {
    return `${base}/images/Stories/BedtimeStories.avif`;
  }
  if (cat.includes('animal')) {
    return `${base}/images/Stories/AnimalStories.avif`;
  }
  if (cat.includes('moral') || cat.includes('educat')) {
    return `${base}/images/Stories/moralstories.avif`;
  }
  return `${base}/images/Stories/Adventuretales.avif`;
};

// ============================================================
// EXACT STORY IMAGE RESOLVER
// ============================================================
export const getStoryImageUrl = (story, fallback = null) => {
  if (!story) {
    return fallback || getCategoryFallbackImage();
  }

  const safeFrontend = getSafeFrontendBaseUrl();
  const safeApi = getSafeApiBaseUrl();

  if (typeof story === 'string') {
    const trimmed = story.trim();
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('data:')) {
      if (isLocalOrUnroutable(trimmed)) {
        return trimmed.replace(/^http:\/\/(?:localhost|127\.0\.0\.1|10\.0\.2\.2)(?::\d+)?/, CANONICAL_BACKEND_BASE);
      }
      return trimmed;
    }
    if (trimmed.startsWith('/images/') || trimmed.startsWith('images/')) {
      const clean = trimmed.replace(/^\/+/, '');
      return `${safeFrontend}/${clean}`;
    }
    return resolveImageUrl(trimmed, fallback || getCategoryFallbackImage());
  }

  // 1. Direct image properties from live database
  const id = story.id ?? story._id ?? story.dbId;
  const direct = story.image_url || story.image;
  if (direct && typeof direct === 'string' && direct.trim() !== '') {
    const trimmed = direct.trim();
    const isAvif = trimmed.toLowerCase().endsWith('.avif');

    // React Native Android Fresco does not decode .avif natively; serve WebP via /stories/:id/image?format=webp
    if (isAvif && id !== undefined && id !== null && String(id).trim() !== '') {
      return `${safeApi}/stories/${id}/image?format=webp`;
    }

    if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('data:')) {
      if (isLocalOrUnroutable(trimmed)) {
        return trimmed.replace(/^http:\/\/(?:localhost|127\.0\.0\.1|10\.0\.2\.2)(?::\d+)?/, CANONICAL_BACKEND_BASE);
      }
      return trimmed;
    }
    if (trimmed.startsWith('/images/') || trimmed.startsWith('images/')) {
      const clean = trimmed.replace(/^\/+/, '');
      return `${safeFrontend}/${clean}`;
    }
    return resolveImageUrl(trimmed, fallback || getCategoryFallbackImage(story.category));
  }

  // 2. Story ID endpoint from backend (WebP for mobile compatibility)
  if (id !== undefined && id !== null && String(id).trim() !== '') {
    return `${safeApi}/stories/${id}/image?format=webp`;
  }

  return fallback || getCategoryFallbackImage(story.category);
};

// ============================================================
// DYNAMIC STORY THEMES RESOLVER
// ============================================================
export const getStoryThemes = (story) => {
  if (!story) {
    return {
      en: 'Moral • Wisdom • Friendship',
      hi: 'नेतिक • समझदारी • मित्रता',
    };
  }
  if (story.themeEn || story.themeHi) {
    return {
      en: story.themeEn || story.theme || 'Moral • Wisdom • Friendship',
      hi: story.themeHi || 'नेतिक • समझदारी • मित्रता',
    };
  }
  if (story.theme) {
    return {
      en: story.theme,
      hi: 'नेतिक • समझदारी • मित्रता',
    };
  }
  const category = String(story.category || '').toLowerCase();
  if (category.includes('adventure')) {
    return { en: 'Adventure • Bravery • Discovery', hi: 'रोमांच • साहस • खोज' };
  }
  if (category.includes('bedtime')) {
    return { en: 'Peace • Imagination • Sweet Dreams', hi: 'शांति • कल्पना • मधुर सपने' };
  }
  if (category.includes('animal')) {
    return { en: 'Nature • Wildlife • Friendship', hi: 'प्रकृति • वन्यजीव • मित्रता' };
  }
  return {
    en: 'Kindness • Courage • Friendship • Wisdom',
    hi: 'दया • साहस • मित्रता • समझदारी',
  };
};

/**
 * Safely converts raw story text (plain text with \r\n/\n or HTML from rich editors)
 * into clean, readable paragraphs without truncating any content.
 */
export const formatStoryParagraphs = (rawText) => {
  if (!rawText || typeof rawText !== 'string') return [];

  let cleaned = rawText
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|h[1-6]|blockquote)>/gi, '\n\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .trim();

  if (!cleaned) return [];

  const doubleSplit = cleaned
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  if (doubleSplit.length > 1) {
    return doubleSplit;
  }

  // Fallback to single newlines if author used single line breaks
  const singleSplit = cleaned
    .split(/\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return singleSplit.length > 0 ? singleSplit : [cleaned];
};

// ============================================================
// DYNAMIC HINDI DATA EXTRACTOR
// ============================================================
export const getHindiStoryData = (story) => {
  if (!story) {
    return {
      title: '',
      synopsis: '',
      paragraphs: [],
      moral: '',
    };
  }

  const titleHi =
    story.title_hi ||
    story.titleHi ||
    (story.title ? `${story.title} (हिंदी)` : 'कहानी');

  const synopsisHi =
    story.synopsis_hi ||
    story.synopsisHi ||
    story.description_hi ||
    story.descriptionHi ||
    story.description ||
    '';

  const rawStoryHi =
    story.story_hi ||
    story.storyHi ||
    story.content_hi ||
    story.contentHi;

  const paragraphs = rawStoryHi
    ? formatStoryParagraphs(String(rawStoryHi))
    : story.story || story.content
    ? formatStoryParagraphs(String(story.story || story.content))
    : story.description
    ? formatStoryParagraphs(String(story.description))
    : [];

  const moralHi =
    story.moral_hi ||
    story.moralHi ||
    story.moral ||
    '';

  return {
    title: titleHi,
    synopsis: synopsisHi,
    paragraphs,
    moral: moralHi,
  };
};

/**
 * Normalizes a raw story from the live backend API.
 */
export const normalizeStoryItem = (item) => {
  if (!item) return null;

  const rawId = item.id ?? item._id ?? item.dbId ?? item.story_key;
  const numId = Number(rawId);

  const title = (item.title || 'Story').trim();
  const description = (item.description || '').trim();
  const content = (item.story || item.content || description).trim();
  const category = (item.category || 'Moral Story').trim();
  const ageGroup = (item.age_group || item.ageGroup || 'All Ages').trim();
  const readTime = (item.read_time || item.readTime || '5 Min').trim();
  const moral = (item.moral || '').trim();

  // Resolved image URL from live database
  const imageUrl = getStoryImageUrl(item);

  // Themes (English & Hindi)
  const themeObj = getStoryThemes(item);

  // Hindi bilingual payload
  const hindi = getHindiStoryData({
    ...item,
    id: rawId,
    title,
    description,
    story: content,
    moral,
  });

  const rawImage = item.image_url || item.image || null;
  const hasImage = Boolean(
    (rawImage && typeof rawImage === 'string' && rawImage.trim() !== '') ||
    item.has_image === 1 ||
    item.has_image === true ||
    item.has_image === '1'
  );

  return {
    id: rawId,
    dbId: numId || rawId,
    story_key: item.story_key || String(rawId),
    title,
    category,
    age_group: ageGroup,
    read_time: readTime,
    description,
    story: content,
    content,
    moral,
    views: Number(item.views) || 0,
    likes: Number(item.likes) || 0,
    emoji: item.emoji || '📖',
    color: item.color || '#10B981',
    gradient: [
      item.gradient_start || item.color || '#34D399',
      item.gradient_middle || item.color || '#10B981',
      item.gradient_end || item.color || '#059669',
    ],
    image: imageUrl,
    image_url: imageUrl,
    raw_image: rawImage,
    has_image: hasImage,
    is_dummy: Boolean(item.is_dummy || item.isDummy || item.dummy),
    themeEn: themeObj.en,
    themeHi: themeObj.hi,
    titleHi: hindi.title,
    synopsisHi: hindi.synopsis,
    storyHi: hindi.paragraphs.join('\n\n'),
    paragraphsHi: hindi.paragraphs,
    moralHi: hindi.moral,
    sortOrder: item.sort_order || 0,
    class_id: item.class_id || null,
  };
};

export const storyService = {
  getCategoryFallbackImage,
  getStoryImageUrl,
  formatStoryParagraphs,
  getHindiStoryData,
  getStoryThemes,
  isDummyWithoutImage,
  sanitizeStories,
  subscribeToStories,

  /**
   * Returns initially available stories for a specific class (only cached live data, never dummy data).
   */
  getInitialStories: (classKey = null) => {
    const cKey = normalizeClassCacheKey(classKey);
    hydrateClassCacheFromStorage(cKey);
    return sanitizeStories(inMemoryStoryCacheByClass[cKey] || []);
  },

  /**
   * Fetches class-specific stories from the backend API (Admin Panel as single source of truth).
   * Supports both fetchStories({ classKey: 'Nursery', page: 1, limit: 50 }) and fetchStories(page, limit).
   */
  fetchStories: async (optionsOrPage = {}, legacyLimit = 50) => {
    let classKey = null;
    let page = 1;
    let limit = 50;
    let language = null;
    let forceRefresh = true;

    if (typeof optionsOrPage === 'object' && optionsOrPage !== null) {
      classKey = optionsOrPage.classKey || optionsOrPage.class || null;
      page = optionsOrPage.page || 1;
      limit = optionsOrPage.limit || 50;
      language = optionsOrPage.language || null;
      forceRefresh = optionsOrPage.forceRefresh !== false;
    } else if (typeof optionsOrPage === 'number') {
      page = optionsOrPage || 1;
      limit = legacyLimit || 50;
    } else if (typeof optionsOrPage === 'string') {
      classKey = optionsOrPage;
    }

    const cKey = normalizeClassCacheKey(classKey);
    const params = [`page=${encodeURIComponent(page)}`, `limit=${encodeURIComponent(limit)}`];
    if (classKey) {
      params.push(`class=${encodeURIComponent(classKey)}`);
    }
    if (language) {
      params.push(`language=${encodeURIComponent(language)}`);
    }

    try {
      const response = await api.get(
        `${ENDPOINTS.CONTENT.STORIES}?${params.join('&')}`,
        { forceRefresh }
      );
      const raw = Array.isArray(response.data)
        ? response.data
        : response.data?.data ||
          response.data?.stories ||
          response.data?.results ||
          [];

      if (Array.isArray(raw)) {
        const normalized = sanitizeStories(
          raw.map(normalizeStoryItem).filter(Boolean)
        );

        inMemoryStoryCacheByClass[cKey] = normalized;
        if (safeStorage && typeof safeStorage.setItem === 'function') {
          safeStorage
            .setItem(getStorageKeyForClass(cKey), JSON.stringify(normalized))
            .catch(() => {});
        }
        notifyStoryListeners(normalized, cKey);
        return normalized;
      }
      return [];
    } catch (err) {
      console.warn(`⚠️ Offline / Backend story fetch failed (${cKey}):`, err?.message || err);
      throw err;
    }
  },

  /**
   * Fetches single story by ID from backend.
   */
  fetchStoryById: async (id) => {
    try {
      const response = await api.get(ENDPOINTS.CONTENT.STORY_BY_ID(id));
      const raw =
        response.data?.data || response.data?.story || response.data;
      if (raw && (raw.title || raw.id)) {
        const item = normalizeStoryItem(raw);
        if (item && !isDummyWithoutImage(item)) {
          return item;
        }
      }
    } catch (err) {
      console.warn(`⚠️ Story ${id} fetch failed:`, err?.message || err);
    }

    for (const list of Object.values(inMemoryStoryCacheByClass)) {
      if (!Array.isArray(list)) continue;
      const found = list.find(
        (s) => (String(s.id) === String(id) || String(s.dbId) === String(id)) && !isDummyWithoutImage(s)
      );
      if (found) return found;
    }
    return null;
  },

  /**
   * Clears in-memory and persisted storage cache (for a specific class or all classes).
   */
  clearCache: async (classKey = null) => {
    if (classKey) {
      const cKey = normalizeClassCacheKey(classKey);
      delete inMemoryStoryCacheByClass[cKey];
      if (safeStorage && typeof safeStorage.removeItem === 'function') {
        await safeStorage.removeItem(getStorageKeyForClass(cKey)).catch(() => {});
      }
      notifyStoryListeners([], cKey);
      return;
    }

    const keys = Object.keys(inMemoryStoryCacheByClass);
    inMemoryStoryCacheByClass = {};
    if (safeStorage && typeof safeStorage.removeItem === 'function') {
      try {
        for (const k of ['all', 'nursery', 'lkg', 'ukg', ...keys]) {
          await safeStorage.removeItem(getStorageKeyForClass(k));
        }
        for (const k of LEGACY_STORAGE_KEYS) {
          await safeStorage.removeItem(k);
        }
      } catch (_) {}
    }
    notifyStoryListeners([], 'all');
  },
};

export default storyService;
