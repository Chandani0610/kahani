import api from '../src/services/api';
import storyService from '../src/services/storyService';

describe('Mobile storyService Class-Wise Isolation & Caching', () => {
  beforeEach(async () => {
    jest.restoreAllMocks();
    await storyService.clearCache();
  });

  it('sends class query parameter and isolates per-class caches for Nursery, LKG, and UKG', async () => {
    const getSpy = jest.spyOn(api, 'get').mockImplementation(async (url) => {
      if (url.includes('class=Nursery')) {
        return {
          status: 200,
          data: [{ id: 101, title: 'Nursery Only', age_group: 'Nursery', image_url: '/uploads/stories/n.avif' }],
        };
      }
      if (url.includes('class=LKG')) {
        return {
          status: 200,
          data: [{ id: 201, title: 'LKG Only', age_group: 'LKG', image_url: '/uploads/stories/l.avif' }],
        };
      }
      if (url.includes('class=UKG')) {
        return {
          status: 200,
          data: [],
        };
      }
      return { status: 200, data: [] };
    });

    const nursery = await storyService.fetchStories({ classKey: 'Nursery' });
    const lkg = await storyService.fetchStories({ classKey: 'LKG' });
    const ukg = await storyService.fetchStories({ classKey: 'UKG' });

    expect(getSpy).toHaveBeenCalledWith(expect.stringContaining('class=Nursery'), expect.any(Object));
    expect(getSpy).toHaveBeenCalledWith(expect.stringContaining('class=LKG'), expect.any(Object));
    expect(getSpy).toHaveBeenCalledWith(expect.stringContaining('class=UKG'), expect.any(Object));

    expect(nursery.map((s) => s.id)).toEqual([101]);
    expect(lkg.map((s) => s.id)).toEqual([201]);
    expect(ukg).toEqual([]);

    // Per-class initial caches remain isolated
    expect(storyService.getInitialStories('Nursery').map((s) => s.id)).toEqual([101]);
    expect(storyService.getInitialStories('LKG').map((s) => s.id)).toEqual([201]);
    expect(storyService.getInitialStories('UKG')).toEqual([]);
  });

  it('does not drop real Admin stories without raw_image or with words like Sample in title', async () => {
    jest.spyOn(api, 'get').mockResolvedValue({
      status: 200,
      data: [{ id: 301, title: 'Sample Admin Story', age_group: 'Nursery', image: '' }],
    });

    const nursery = await storyService.fetchStories({ classKey: 'Nursery' });
    expect(nursery.length).toBe(1);
    expect(nursery[0].title).toBe('Sample Admin Story');
  });
});
