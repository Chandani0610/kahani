// src/services/web/videoService.js
import api from '../api';

// Extract YouTube video ID from URL
export function extractVideoId(url) {
  if (!url || typeof url !== 'string') return null;
  const cleanUrl = url.trim();
  const patterns = [
    /(?:youtube\.com\/watch\?v=)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/watch\?.*v=([a-zA-Z0-9_-]{11}))/,
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
    /^([a-zA-Z0-9_-]{11})$/,
  ];
  for (const pattern of patterns) {
    const match = cleanUrl.match(pattern);
    if (match) return match[1];
  }
  return null;
}

// Get reliable YouTube thumbnail URL
export function getYouTubeThumbnail(videoId, quality = 'mqdefault') {
  if (!videoId) return '';
  return `https://img.youtube.com/vi/${videoId}/${quality}.jpg`;
}

// Helper to normalize video item
function normalizeVideo(video) {
  if (!video || typeof video !== 'object') return null;
  const videoId = video.youtube_video_id || extractVideoId(video.youtube_url);
  const thumbnail = video.thumbnail_url || video.thumbnail || (videoId ? getYouTubeThumbnail(videoId) : '');
  const video_type =
    video.video_type === 'SHORT' || video.video_type === 'LONG'
      ? video.video_type
      : String(video.youtube_url || '').includes('/shorts/')
      ? 'SHORT'
      : 'LONG';
  return {
    ...video,
    videoId,
    youtube_video_id: videoId,
    video_type,
    thumbnail,
    thumbnail_url: thumbnail,
  };
}

// ==========================================
// VIDEO IN-MEMORY CACHING
// ==========================================
const VIDEO_CACHE_TTL = 60 * 1000; // 60 seconds
let videoCache = {};
let videoCacheTime = {};
let videoPendingPromises = {};

export function clearVideoCache() {
  videoCache = {};
  videoCacheTime = {};
  videoPendingPromises = {};
}

export const videoService = {
  clearCache: clearVideoCache,

  // Get all videos with optional filtering and in-memory caching
  async getAll(params = {}, forceRefresh = false) {
    const cacheKey = JSON.stringify(params || {});
    const now = Date.now();

    if (!forceRefresh && videoCache[cacheKey] && (now - (videoCacheTime[cacheKey] || 0) < VIDEO_CACHE_TTL)) {
      return videoCache[cacheKey];
    }

    if (!forceRefresh && videoPendingPromises[cacheKey]) {
      return videoPendingPromises[cacheKey];
    }

    videoPendingPromises[cacheKey] = (async () => {
      try {
        const response = await api.get('/videos', { params });
        let data = response.data;
        if (data && !Array.isArray(data)) {
          data = data.data || data.videos || data.results || [];
        }
        if (!Array.isArray(data)) {
          data = [];
        }
        const normalized = data.map(normalizeVideo).filter(Boolean);
        videoCache[cacheKey] = normalized;
        videoCacheTime[cacheKey] = Date.now();
        return normalized;
      } catch (error) {
        console.error('Error fetching videos:', error);
        return videoCache[cacheKey] || [];
      } finally {
        delete videoPendingPromises[cacheKey];
      }
    })();

    return videoPendingPromises[cacheKey];
  },

  // Get videos by category
  async getByCategory(category) {
    try {
      const response = await api.get('/videos', { params: { category } });
      let data = response.data;
      if (data && !Array.isArray(data)) {
        data = data.data || data.videos || data.results || [];
      }
      return (Array.isArray(data) ? data : []).map(normalizeVideo).filter(Boolean);
    } catch (error) {
      console.error(`Error fetching videos by category ${category}:`, error);
      return [];
    }
  },

  // Get videos by age group
  async getByAgeGroup(ageGroup) {
    try {
      const response = await api.get('/videos', { params: { age_group: ageGroup } });
      let data = response.data;
      if (data && !Array.isArray(data)) {
        data = data.data || data.videos || data.results || [];
      }
      return (Array.isArray(data) ? data : []).map(normalizeVideo).filter(Boolean);
    } catch (error) {
      console.error(`Error fetching videos by age group ${ageGroup}:`, error);
      return [];
    }
  },

  // Get single video by ID
  async getById(id) {
    if (!id) throw new Error('Video ID is required');
    try {
      const response = await api.get(`/videos/${id}`);
      const data = response.data;
      return normalizeVideo(data?.data || data);
    } catch (error) {
      console.error(`Error fetching video with ID ${id}:`, error);
      throw error;
    }
  },

  // Create new video
  async create(videoData) {
    if (!videoData.title || !videoData.youtube_url) {
      throw new Error('Title and YouTube URL are required fields');
    }

    const videoId = extractVideoId(videoData.youtube_url);
    const dataToSend = {
      title: videoData.title,
      youtube_url: videoData.youtube_url,
      thumbnail: videoData.thumbnail || (videoId ? getYouTubeThumbnail(videoId) : ''),
      description: videoData.description || '',
      category: videoData.category || '',
      duration: videoData.duration || '',
      age_group: videoData.age_group || '',
      status: videoData.status || 'active',
      views: videoData.views || 0,
      likes: videoData.likes || 0,
    };

    const response = await api.post('/videos', dataToSend);
    clearVideoCache();
    return response.data;
  },

  // Update video
  async update(id, videoData) {
    if (!id) throw new Error('Video ID is required');

    const videoId = extractVideoId(videoData.youtube_url);
    const dataToSend = {
      title: videoData.title,
      youtube_url: videoData.youtube_url,
      thumbnail: videoData.thumbnail || (videoId ? getYouTubeThumbnail(videoId) : ''),
      description: videoData.description || '',
      category: videoData.category || '',
      duration: videoData.duration || '',
      age_group: videoData.age_group || '',
      status: videoData.status || 'active',
    };

    const response = await api.put(`/videos/${id}`, dataToSend);
    clearVideoCache();
    return response.data;
  },

  // Partial update (PATCH)
  async patch(id, videoData) {
    if (!id) throw new Error('Video ID is required');

    const dataToSend = {};
    if (videoData.title !== undefined) dataToSend.title = videoData.title;
    if (videoData.youtube_url !== undefined) {
      dataToSend.youtube_url = videoData.youtube_url;
      const videoId = extractVideoId(videoData.youtube_url);
      if (videoId && !videoData.thumbnail) {
        dataToSend.thumbnail = getYouTubeThumbnail(videoId);
      }
    }
    if (videoData.thumbnail !== undefined) dataToSend.thumbnail = videoData.thumbnail;
    if (videoData.description !== undefined) dataToSend.description = videoData.description;
    if (videoData.category !== undefined) dataToSend.category = videoData.category;
    if (videoData.duration !== undefined) dataToSend.duration = videoData.duration;
    if (videoData.age_group !== undefined) dataToSend.age_group = videoData.age_group;
    if (videoData.status !== undefined) dataToSend.status = videoData.status;

    const response = await api.patch(`/videos/${id}`, dataToSend);
    clearVideoCache();
    return response.data;
  },

  // Delete video
  async delete(id) {
    if (!id) throw new Error('Video ID is required');
    const response = await api.delete(`/videos/${id}`);
    clearVideoCache();
    return response.data;
  },

  // Delete alias
  async remove(id) {
    return this.delete(id);
  },

  // Increment video views
  async incrementViews(id) {
    if (!id) throw new Error('Video ID is required');
    try {
      const response = await api.patch(`/videos/${id}/views`);
      return response.data;
    } catch {
      return null;
    }
  },

  // Toggle like/unlike
  async toggleLike(id) {
    if (!id) throw new Error('Video ID is required');
    try {
      const response = await api.post(`/videos/${id}/like`);
      return response.data;
    } catch (error) {
      console.error(`Error toggling like for video ${id}:`, error);
      throw error;
    }
  },

  // Search videos
  async search(query) {
    if (!query || query.trim().length === 0) {
      return this.getAll();
    }
    try {
      const response = await api.get('/videos', {
        params: { search: query.trim() },
      });
      let data = response.data;
      if (data && !Array.isArray(data)) {
        data = data.data || data.videos || data.results || [];
      }
      return (Array.isArray(data) ? data : []).map(normalizeVideo).filter(Boolean);
    } catch (error) {
      console.error('Error searching videos:', error);
      return [];
    }
  },

  // Bulk delete videos
  async bulkDelete(ids) {
    if (!ids || ids.length === 0) {
      throw new Error('At least one video ID is required');
    }
    const response = await api.post('/videos/bulk-delete', { ids });
    return response.data;
  },

  // Get video statistics
  async getStats() {
    try {
      const response = await api.get('/videos/stats');
      return response.data;
    } catch {
      return { total: 0, byCategory: {}, byAgeGroup: {} };
    }
  },

  // Upload video with progress tracking
  async uploadWithProgress(formData, onProgress) {
    const response = await api.post('/videos/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          onProgress(percentCompleted);
        }
      },
    });
    return response.data;
  },

  // ========== ADMIN & YOUTUBE AUTO-SYNC METHODS ==========
  async getAdminAll(params = {}) {
    const response = await api.get('/videos/admin/all', { params });
    const list = response.data?.data || response.data || [];
    return Array.isArray(list) ? list.map(normalizeVideo).filter(Boolean) : [];
  },

  async updateAdminControls(id, payload) {
    const response = await api.patch(`/videos/admin/${id}/controls`, payload);
    clearVideoCache();
    return response.data;
  },

  async getYouTubeStatus() {
    const response = await api.get('/videos/youtube/status');
    return response.data;
  },

  async connectYouTubeChannel(payload) {
    const response = await api.post('/videos/youtube/connect', payload);
    clearVideoCache();
    return response.data;
  },

  async disconnectYouTubeChannel() {
    const response = await api.post('/videos/youtube/disconnect');
    clearVideoCache();
    return response.data;
  },

  async updateYouTubeSettings(payload) {
    const response = await api.patch('/videos/youtube/settings', payload);
    return response.data;
  },

  async syncYouTubeNow() {
    const response = await api.post('/videos/youtube/sync');
    clearVideoCache();
    return response.data;
  },
};

export const {
  getAll,
  getById,
  create,
  update,
  patch,
  remove,
  delete: deleteVideo,
  getByCategory,
  getByAgeGroup,
  incrementViews,
  toggleLike,
  search,
  bulkDelete,
  getStats,
  uploadWithProgress,
} = videoService;

export { api as axiosInstance };
export default videoService;
