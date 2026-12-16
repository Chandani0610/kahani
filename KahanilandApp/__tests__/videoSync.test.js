import videoService, { extractYouTubeId } from '../src/services/videoService';
import api from '../src/services/api';

jest.mock('../src/services/api');

describe('Video Synchronization & Service Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('extractYouTubeId', () => {
    it('extracts ID from standard watch URL', () => {
      expect(extractYouTubeId('https://www.youtube.com/watch?v=wDIrAYsUb5Q')).toBe('wDIrAYsUb5Q');
    });

    it('extracts ID from share youtu.be URL', () => {
      expect(extractYouTubeId('https://youtu.be/FgrWVfgDh0M')).toBe('FgrWVfgDh0M');
    });

    it('extracts ID from embed URL', () => {
      expect(extractYouTubeId('https://www.youtube.com/embed/ep7wNxSP-rM')).toBe('ep7wNxSP-rM');
    });

    it('extracts ID from shorts URL', () => {
      expect(extractYouTubeId('https://www.youtube.com/shorts/R2y3O2tzuuk')).toBe('R2y3O2tzuuk');
    });

    it('handles raw 11-character video ID', () => {
      expect(extractYouTubeId('ep7wNxSP-rM')).toBe('ep7wNxSP-rM');
    });

    it('returns null for empty or invalid inputs', () => {
      expect(extractYouTubeId('')).toBeNull();
      expect(extractYouTubeId(null)).toBeNull();
      expect(extractYouTubeId(undefined)).toBeNull();
      expect(extractYouTubeId('invalid-url-string')).toBeNull();
    });
  });

  describe('videoService.fetchVideos', () => {
    it('passes forceRefresh to api.get and correctly maps admin videos', async () => {
      const mockDbVideos = [
        {
          id: 16,
          title: '  छोटी परी और पानी की कीमत 💧🧚  ',
          category: 'Storytelling',
          duration: '06:30',
          views: 1250000,
          thumbnail: 'https://img.youtube.com/vi/wDIrAYsUb5Q/mqdefault.jpg',
          youtube_url: 'https://www.youtube.com/watch?v=wDIrAYsUb5Q',
          description: 'Moral story about saving water',
        },
        {
          id: 15,
          title: 'चिंकू खरगोश और कछुआ',
          category: 'Stories',
          duration: '',
          views: 850,
          thumbnail: '',
          youtube_url: 'https://youtu.be/FgrWVfgDh0M',
          description: 'Rabbit and tortoise story',
        },
      ];

      api.get.mockResolvedValueOnce({
        status: 200,
        data: mockDbVideos,
      });

      const videos = await videoService.fetchVideos({ forceRefresh: true });

      expect(api.get).toHaveBeenCalledWith('/videos', { forceRefresh: true });
      expect(videos).toHaveLength(2);

      // Verify video 1 mapping
      expect(videos[0].dbId).toBe(16);
      expect(videos[0].id).toBe('wDIrAYsUb5Q');
      expect(videos[0].title).toBe('छोटी परी और पानी की कीमत 💧🧚');
      expect(videos[0].category).toBe('Storytelling');
      expect(videos[0].duration).toBe('06:30');
      expect(videos[0].views).toBe('1.3M');
      expect(videos[0].thumbnail).toBe('https://img.youtube.com/vi/wDIrAYsUb5Q/mqdefault.jpg');

      // Verify video 2 mapping (fallback duration & youtube thumb derivation)
      expect(videos[1].dbId).toBe(15);
      expect(videos[1].id).toBe('FgrWVfgDh0M');
      expect(videos[1].duration).toBe('05:00');
      expect(videos[1].views).toBe('850');
      expect(videos[1].thumbnail).toBe('https://img.youtube.com/vi/FgrWVfgDh0M/hqdefault.jpg');
    });

    it('returns empty array when backend returns empty video list', async () => {
      api.get.mockResolvedValueOnce({
        status: 200,
        data: [],
      });

      const videos = await videoService.fetchVideos({ forceRefresh: true });
      expect(videos).toEqual([]);
    });

    it('falls back to default videos on network failure', async () => {
      api.get.mockRejectedValueOnce(new Error('Network error'));

      const videos = await videoService.fetchVideos();
      expect(videos.length).toBeGreaterThan(0);
      expect(videos[0].id).toBe('ep7wNxSP-rM');
    });
  });

  describe('videoService.clearVideoCache', () => {
    it('calls api.clearCache with /videos', () => {
      videoService.clearVideoCache();
      expect(api.clearCache).toHaveBeenCalledWith('/videos');
    });
  });
});
