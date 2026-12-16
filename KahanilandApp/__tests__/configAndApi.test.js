import {
  APP_ENV,
  IS_DEV,
  IS_PROD,
  API_BASE_URL,
  IMAGE_BASE_URL,
  UPLOAD_BASE_URL,
  API_TIMEOUT_MS,
  resolveImageUrl,
  getCurrentImageBaseUrl,
  isProductionUrl,
} from '../src/config/env';
import { ENDPOINTS } from '../src/config/apiEndpoints';
import api from '../src/services/api';

describe('Environment & Configuration Tests', () => {
  it('should have valid environment defaults', () => {
    expect(APP_ENV).toBeDefined();
    expect(typeof IS_DEV).toBe('boolean');
    expect(typeof IS_PROD).toBe('boolean');
    expect(API_BASE_URL).toMatch(/^https?:\/\//);
    expect(API_BASE_URL).not.toContain('undefined');
    expect(API_BASE_URL.endsWith('/')).toBe(false);
    expect(IMAGE_BASE_URL).toMatch(/^https?:\/\//);
    expect(UPLOAD_BASE_URL).toMatch(/^https?:\/\//);
    expect(typeof API_TIMEOUT_MS).toBe('number');
    expect(API_TIMEOUT_MS).toBeGreaterThan(0);
  });

  it('identifies production vs development URLs correctly', () => {
    expect(isProductionUrl('https://api.kahaniland.com/api')).toBe(true);
    expect(isProductionUrl('https://mycustomdomain.com')).toBe(true);
    expect(isProductionUrl('http://localhost:5000/api')).toBe(false);
    expect(isProductionUrl('http://127.0.0.1:5000/api')).toBe(false);
    expect(isProductionUrl('http://10.113.172.1:5000/api')).toBe(false);
    expect(isProductionUrl('http://10.0.2.2:5000/api')).toBe(false);
    expect(isProductionUrl('http://192.168.1.15:5000/api')).toBe(false);
  });

  describe('resolveImageUrl', () => {
    it('returns fallback for null, undefined, or empty values', () => {
      expect(resolveImageUrl(null)).toBeNull();
      expect(resolveImageUrl(undefined, 'default.png')).toBe('default.png');
      expect(resolveImageUrl('', 'default.png')).toBe('default.png');
      expect(resolveImageUrl('   ')).toBeNull();
    });

    it('preserves absolute URLs', () => {
      const httpUrl = 'http://example.com/pic.png';
      const httpsUrl = 'https://example.com/pic.png';
      const dataUrl = 'data:image/png;base64,iVBORw0KGgo';
      expect(resolveImageUrl(httpUrl)).toBe(httpUrl);
      expect(resolveImageUrl(httpsUrl)).toBe(httpsUrl);
      expect(resolveImageUrl(dataUrl)).toBe(dataUrl);
    });

    it('prepends image base URL to relative paths without double slashes', () => {
      const base = getCurrentImageBaseUrl();
      const resolved1 = resolveImageUrl('/uploads/stories/pic.jpg');
      expect(resolved1).toBe(`${base}/uploads/stories/pic.jpg`);

      const resolved2 = resolveImageUrl('uploads/stories/pic.jpg');
      expect(resolved2).toBe(`${base}/uploads/stories/pic.jpg`);

      const resolved3 = resolveImageUrl('stories/pic.jpg');
      expect(resolved3).toBe(`${base}/stories/pic.jpg`);
    });

    it('handles object structures with uri or image_url', () => {
      expect(resolveImageUrl({ uri: 'https://test.com/a.png' })).toBe('https://test.com/a.png');
      expect(resolveImageUrl({ image_url: 'https://test.com/b.png' })).toBe('https://test.com/b.png');
      expect(resolveImageUrl({ thumbnail: 'https://test.com/c.png' })).toBe('https://test.com/c.png');
    });
  });
});

describe('API Endpoints Registry Tests', () => {
  it('should define all core endpoints', () => {
    expect(ENDPOINTS.AUTH.LOGIN).toBe('/app-users/login');
    expect(ENDPOINTS.AUTH.REGISTER).toBe('/app-users/register');
    expect(ENDPOINTS.AUTH.PROFILE(42)).toBe('/app-users/42');
    expect(ENDPOINTS.CLASSES.LIST).toBe('/classes');
    expect(ENDPOINTS.CLASSES.SUBJECTS_BY_CLASS('nursery')).toBe('/classes/nursery/subjects');
    expect(ENDPOINTS.CONTENT.STORIES).toBe('/stories');
    expect(ENDPOINTS.CONTENT.VIDEOS).toBe('/videos');
    expect(ENDPOINTS.CONTENT.QUIZZES).toBe('/quizzes');
    expect(ENDPOINTS.SUPPORT.CONTACT).toBe('/contacts');
  });
});

describe('Centralized API Client Tests', () => {
  it('exposes standard HTTP methods', () => {
    expect(typeof api.get).toBe('function');
    expect(typeof api.post).toBe('function');
    expect(typeof api.put).toBe('function');
    expect(typeof api.patch).toBe('function');
    expect(typeof api.delete).toBe('function');
    expect(typeof api.getActiveBaseUrl).toBe('function');
  });

  it('reports active base URL correctly', () => {
    const activeUrl = api.getActiveBaseUrl();
    expect(activeUrl).toMatch(/^https?:\/\//);
    expect(activeUrl).not.toContain('undefined');
  });
});
