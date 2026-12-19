// src/services/videoService.js
import api from './api';
import { resolveImageUrl } from '../config/env';
import { ENDPOINTS } from '../config/apiEndpoints';
import safeStorage from '../utils/storage';

const STORAGE_KEY = '@kahaniland_cached_videos';

const DEFAULT_VIDEOS = [
  // Official @KahaniLandOfficial Shorts
  { id: 'fiKiYY0eSXg', dbId: 27, title: 'गोलू भालू और गायब चाँद YT STORY 02', category: 'Storytelling', duration: '00:59', video_type: 'SHORT', video_source: 'YOUTUBE', views: '1.2K', thumbnail: 'https://img.youtube.com/vi/fiKiYY0eSXg/hqdefault.jpg' },
  { id: 'YR3aDLGGu5I', dbId: 28, title: 'गोलू भालू और गायब चाँद YT STORY 01', category: 'Storytelling', duration: '00:59', video_type: 'SHORT', video_source: 'YOUTUBE', views: '1.5K', thumbnail: 'https://img.youtube.com/vi/YR3aDLGGu5I/hqdefault.jpg' },
  { id: 'yY-YL7U048k', dbId: 29, title: 'सोनू ने पैसे बचाए… फिर क्या हुआ? 😲💰', category: 'Storytelling', duration: '00:59', video_type: 'SHORT', video_source: 'YOUTUBE', views: '2.1K', thumbnail: 'https://img.youtube.com/vi/yY-YL7U048k/hqdefault.jpg' },
  { id: 'pqQ5y1e_BIc', dbId: 30, title: '🐰🐢 चिंकू खरगोश और धीरे चलने वाले कछुए की प्यारी कहानी!', category: 'Storytelling', duration: '00:59', video_type: 'SHORT', video_source: 'YOUTUBE', views: '1.9K', thumbnail: 'https://img.youtube.com/vi/pqQ5y1e_BIc/hqdefault.jpg' },
  { id: 'xFrgx-aEtqY', dbId: 31, title: 'गुस्सैल कौआ बन गया अच्छा दोस्त! कैसे? 😲', category: 'Storytelling', duration: '00:59', video_type: 'SHORT', video_source: 'YOUTUBE', views: '1.7K', thumbnail: 'https://img.youtube.com/vi/xFrgx-aEtqY/hqdefault.jpg' },
  { id: 'P2ESzB4BdqU', dbId: 32, title: 'चिंकू खरगोश और प्यारा कछुआ 🐰🐢❤️', category: 'Storytelling', duration: '00:59', video_type: 'SHORT', video_source: 'YOUTUBE', views: '2.4K', thumbnail: 'https://img.youtube.com/vi/P2ESzB4BdqU/hqdefault.jpg' },
  { id: 'pbC2P0o_Xx4', dbId: 33, title: 'नन्ही गौरैया ने बदल दिया गुस्सैल कौए को!', category: 'Storytelling', duration: '00:59', video_type: 'SHORT', video_source: 'YOUTUBE', views: '1.3K', thumbnail: 'https://img.youtube.com/vi/pbC2P0o_Xx4/hqdefault.jpg' },
  // Official @KahaniLandOfficial Long Videos
  { id: 'ep7wNxSP-rM', dbId: 1, title: 'Suno Kahani Aur Seekho Zindagi 🎈', category: 'Learning', duration: '00:56', views: '1.5K', thumbnail: 'https://img.youtube.com/vi/ep7wNxSP-rM/mqdefault.jpg' },
  { id: 'q-uc5JN2fz4', dbId: 2, title: 'Welcome to KahaniLand 🌈', category: 'Stories', duration: '01:16', views: '3.8K', thumbnail: 'https://img.youtube.com/vi/q-uc5JN2fz4/mqdefault.jpg' },
  { id: 'cPG27e9TMxg', dbId: 3, title: 'Tim Tim Diye Jalao 🪔✨ | Diwali Song', category: 'Rhymes', duration: '04:46', views: '1.2K', thumbnail: 'https://img.youtube.com/vi/cPG27e9TMxg/mqdefault.jpg' },
  { id: 'FYHlm5j8ezo', dbId: 4, title: 'सोनू गिलहरी की सेविंग बॉक्स 🐿️🪙', category: 'Stories', duration: '02:16', views: '1.5K', thumbnail: 'https://img.youtube.com/vi/FYHlm5j8ezo/mqdefault.jpg' },
  { id: 'wDIrAYsUb5Q', dbId: 5, title: 'छोटी परी और पानी की कीमत 💧🧚', category: 'Stories', duration: '02:14', views: '2.7K', thumbnail: 'https://img.youtube.com/vi/wDIrAYsUb5Q/mqdefault.jpg' },
  { id: 'FgrWVfgDh0M', dbId: 6, title: 'चिंकू खरगोश और कछुआ 🐰🐢', category: 'Stories', duration: '02:54', views: '1.8K', thumbnail: 'https://img.youtube.com/vi/FgrWVfgDh0M/mqdefault.jpg' },
  { id: 'Ul0UEPHqwE8', dbId: 7, title: 'नन्ही गौरैया और गुस्सैल कौआ 🐦❤️', category: 'Stories', duration: '03:08', views: '1.1K', thumbnail: 'https://img.youtube.com/vi/Ul0UEPHqwE8/mqdefault.jpg' },
  { id: 'U6y9dQomz9s', dbId: 8, title: 'हाथी और खरगोश की अनोखी दोस्ती 🐘🐰', category: 'Stories', duration: '02:22', views: '1.4K', thumbnail: 'https://img.youtube.com/vi/U6y9dQomz9s/mqdefault.jpg' },
  { id: 'R2y3O2tzuuk', dbId: 9, title: 'शरारती बंदर और जीवन भर की सीख 🐒', category: 'Stories', duration: '01:52', views: '2.7K', thumbnail: 'https://img.youtube.com/vi/R2y3O2tzuuk/mqdefault.jpg' },
  { id: 'yHkTSQrurUc', dbId: 10, title: 'सियार के झूठ का पर्दाफाश 🦊', category: 'Stories', duration: '05:16', views: '1.5K', thumbnail: 'https://img.youtube.com/vi/yHkTSQrurUc/mqdefault.jpg' },
  { id: 'OWNWAjpabno', dbId: 11, title: 'सुंदर वन की कहानी 🌳🦌', category: 'Stories', duration: '02:07', views: '1.2K', thumbnail: 'https://img.youtube.com/vi/OWNWAjpabno/mqdefault.jpg' },
  { id: 'o0UpdwOv03g', dbId: 12, title: 'अमन और चिड़ियाघर का सबक 🦁🐒', category: 'Stories', duration: '01:55', views: '8.2K', thumbnail: 'https://img.youtube.com/vi/o0UpdwOv03g/mqdefault.jpg' },
  { id: 'MnsrEooIJNA', dbId: 13, title: 'जहाँ एकता होती है, वहाँ जीत होती है! 🕊️🌾', category: 'Stories', duration: '02:34', views: '6.3K', thumbnail: 'https://img.youtube.com/vi/MnsrEooIJNA/mqdefault.jpg' },
  { id: 'tEKr3f74o1I', dbId: 14, title: 'अब्दुल और बकरी का बच्चा 🐐❤️', category: 'Stories', duration: '02:43', views: '6.9K', thumbnail: 'https://img.youtube.com/vi/tEKr3f74o1I/mqdefault.jpg' },
  { id: 'NnNzkEHQjLQ', dbId: 15, title: 'दद्दू और मोहित की कहानी 👴👦', category: 'Stories', duration: '02:05', views: '3.0K', thumbnail: 'https://img.youtube.com/vi/NnNzkEHQjLQ/mqdefault.jpg' },
  { id: 'GO_LzuGLZiw', dbId: 16, title: 'एक पल का क्रोध, ज़िंदगी भर का पछतावा! ⚡', category: 'Stories', duration: '02:40', views: '5.5K', thumbnail: 'https://img.youtube.com/vi/GO_LzuGLZiw/mqdefault.jpg' },
  { id: 'iaNvl_bmtw0', dbId: 17, title: 'धूर्त बिल्ली का न्याय 🐱⚖️', category: 'Stories', duration: '03:24', views: '8.0K', thumbnail: 'https://img.youtube.com/vi/iaNvl_bmtw0/mqdefault.jpg' },
];

export const extractYouTubeId = (urlOrId) => {
  if (!urlOrId) return null;
  const str = String(urlOrId).trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(str)) {
    return str;
  }
  const match = str.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=|shorts\/))([a-zA-Z0-9_-]{11})/);
  if (match) return match[1];
  return null;
};

// Official videos from YouTube channel @KahaniLandOfficial
export const OFFICIAL_CHANNEL_VIDEO_IDS = new Set([
  'fiKiYY0eSXg',
  'YR3aDLGGu5I',
  'yY-YL7U048k',
  'pqQ5y1e_BIc',
  'xFrgx-aEtqY',
  'P2ESzB4BdqU',
  'pbC2P0o_Xx4',
  'ep7wNxSP-rM',
  'q-uc5JN2fz4',
  'cPG27e9TMxg',
  'FYHlm5j8ezo',
  'wDIrAYsUb5Q',
  'FgrWVfgDh0M',
  'Ul0UEPHqwE8',
  'U6y9dQomz9s',
  'R2y3O2tzuuk',
  'yHkTSQrurUc',
  'OWNWAjpabno',
  'o0UpdwOv03g',
  'MnsrEooIJNA',
  'tEKr3f74o1I',
  'NnNzkEHQjLQ',
  'GO_LzuGLZiw',
  'iaNvl_bmtw0',
]);

let inMemoryVideoCache = null;
const inMemoryVideoCacheByClass = {};
const CLASS_STORAGE_KEY_PREFIX = '@kahaniland_cached_videos_class_';

// Eagerly restore cache from safeStorage if available
if (safeStorage && typeof safeStorage.getItem === 'function') {
  safeStorage
    .getItem(STORAGE_KEY)
    .then((cached) => {
      if (cached) {
        try {
          const parsed = typeof cached === 'string' ? JSON.parse(cached) : cached;
          if (Array.isArray(parsed) && parsed.length > 0) {
            const sanitized = parsed.filter((v) => {
              const yId = extractYouTubeId(v?.id || v?.youtube_url);
              return Boolean(yId);
            });
            if (sanitized.length > 0) {
              inMemoryVideoCache = sanitized;
            }
          }
        } catch (_) {}
      }
    })
    .catch(() => {});
}

const mapRawVideo = (v) => {
  const yId =
    extractYouTubeId(v.youtube_url) ||
    extractYouTubeId(v.youtube_video_id) ||
    extractYouTubeId(v.youtube_id) ||
    extractYouTubeId(v.id) ||
    'ep7wNxSP-rM';
  let viewsStr = '10K';
  if (v.views !== undefined && v.views !== null && v.views !== '') {
    const num = Number(v.views);
    if (!isNaN(num)) {
      viewsStr = num >= 1000000 ? `${(num / 1000000).toFixed(1)}M` : num >= 1000 ? `${(num / 1000).toFixed(1)}K` : `${num}`;
    }
  }

  const defaultThumb = yId ? `https://img.youtube.com/vi/${yId}/hqdefault.jpg` : null;
  const resolvedThumb = resolveImageUrl(v.thumbnail_url || v.thumbnail, defaultThumb);
  const rawType = String(v.video_type || '').toUpperCase();
  const videoType =
    rawType === 'SHORT' || rawType === 'LONG'
      ? rawType
      : String(v.youtube_url || '').includes('/shorts/')
      ? 'SHORT'
      : 'LONG';

  return {
    id: yId,
    dbId: v.id,
    title: v.title ? v.title.trim() : 'Kahani Video',
    category: v.category ? v.category.trim() : 'Stories',
    duration: v.duration && String(v.duration).trim() ? String(v.duration).trim() : '05:00',
    views: viewsStr,
    thumbnail: resolvedThumb,
    thumbnail_url: resolvedThumb,
    description: v.description || '',
    youtube_url: v.youtube_url || '',
    class_id: v.class_id || null,
    age_group: v.age_group || 'All Ages',
    video_type: videoType,
    video_source: v.video_source || 'MANUAL',
    published_at: v.published_at || v.created_at || null,
  };
};

export const videoService = {
  /**
   * Instantly returns initial video data without waiting for network.
   * Priority: In-Memory Cache -> DEFAULT_VIDEOS with pre-populated thumbnails.
   */
  getInitialVideos: (classId = null) => {
    if (classId !== null && classId !== undefined && classId !== '') {
      const key = String(classId);
      if (Array.isArray(inMemoryVideoCacheByClass[key]) && inMemoryVideoCacheByClass[key].length > 0) {
        return inMemoryVideoCacheByClass[key];
      }
      if (Array.isArray(inMemoryVideoCache) && inMemoryVideoCache.length > 0) {
        return inMemoryVideoCache.filter((v) => Number(v.class_id) === Number(classId));
      }
      return [];
    }
    if (Array.isArray(inMemoryVideoCache) && inMemoryVideoCache.length > 0) {
      return inMemoryVideoCache;
    }
    return [];
  },

  getRandomVideo: (category = 'All') => {
    const list = Array.isArray(inMemoryVideoCache) && inMemoryVideoCache.length > 0
      ? inMemoryVideoCache
      : videoService.getInitialVideos();
    const filtered = (category && category !== 'All')
      ? list.filter((v) => v.category && v.category.toLowerCase().trim() === category.toLowerCase().trim())
      : list;
    if (filtered.length === 0) return list[0] || null;
    const randomIndex = Math.floor(Math.random() * filtered.length);
    return filtered[randomIndex];
  },

  fetchVideos: async (options = {}) => {
    const forceRefresh = options?.forceRefresh === true;
    const classId = options?.classId ?? options?.class_id ?? null;
    const classKey = options?.classKey ?? options?.class ?? null;
    const hasClassFilter =
      (classId !== null && classId !== undefined && classId !== '') ||
      Boolean(classKey);

    try {
      const queryParams = [];
      if (classKey) {
        queryParams.push(`class=${encodeURIComponent(classKey)}`);
      } else if (classId !== null && classId !== undefined && classId !== '') {
        queryParams.push(`class_id=${encodeURIComponent(classId)}`);
      }
      const endpoint =
        queryParams.length > 0
          ? `${ENDPOINTS.CONTENT.VIDEOS}?${queryParams.join('&')}`
          : ENDPOINTS.CONTENT.VIDEOS;

      let response;
      try {
        response = await api.get(endpoint, { forceRefresh });
      } catch (primaryErr) {
        // Fallback to unfiltered /videos if class_id returns 403 for guest preview
        if (hasClassFilter) {
          response = await api.get(ENDPOINTS.CONTENT.VIDEOS, { forceRefresh });
        } else {
          throw primaryErr;
        }
      }

      const raw = Array.isArray(response?.data)
        ? response.data
        : (response?.data?.data || response?.data?.videos || (Array.isArray(response) ? response : null));

      if (Array.isArray(raw)) {
        if (raw.length === 0) {
          return [];
        }
        const seenIds = new Set();
        const mapped = raw
          .map(mapRawVideo)
          .filter((v) => {
            if (!v || !v.id || seenIds.has(v.id)) return false;
            if (classId !== null && classId !== undefined && classId !== '') {
              if (Number(v.class_id) !== Number(classId)) return false;
            }
            seenIds.add(v.id);
            return true;
          });

        if (classId !== null && classId !== undefined && classId !== '') {
          const cKey = String(classId);
          inMemoryVideoCacheByClass[cKey] = mapped;
          if (safeStorage && typeof safeStorage.setItem === 'function') {
            safeStorage.setItem(`${CLASS_STORAGE_KEY_PREFIX}${cKey}`, mapped).catch(() => {});
          }
          return mapped;
        }

        const finalVideos = mapped;
        inMemoryVideoCache = finalVideos;
        if (safeStorage && typeof safeStorage.setItem === 'function') {
          safeStorage.setItem(STORAGE_KEY, finalVideos).catch(() => {});
        }
        return finalVideos;
      }
    } catch (err) {
      console.warn('⚠️ Offline / Backend video fetch failed:', err.message);
      if (classId !== null && classId !== undefined && classId !== '') {
        const cKey = String(classId);
        if (Array.isArray(inMemoryVideoCacheByClass[cKey])) {
          return inMemoryVideoCacheByClass[cKey];
        }
        return Array.isArray(inMemoryVideoCache)
          ? inMemoryVideoCache.filter((v) => Number(v.class_id) === Number(classId))
          : [];
      }
      return Array.isArray(inMemoryVideoCache) ? inMemoryVideoCache : [];
    }
    return Array.isArray(inMemoryVideoCache) ? inMemoryVideoCache : [];
  },

  clearVideoCache: () => {
    inMemoryVideoCache = null;
    if (safeStorage && typeof safeStorage.removeItem === 'function') {
      safeStorage.removeItem(STORAGE_KEY).catch(() => {});
    }
    api.clearCache('/videos');
  },
};

export default videoService;
