const Story = require('../src/web/models/storyModel');
const ClassModel = require('../src/mobile/models/ClassModel');
const storyController = require('../src/web/controllers/storyController');

const MOCK_STORIES = [
  { id: 1, title: 'Nursery Tale 1', age_group: 'Nursery', status: 'published', is_active: 1, image: '/uploads/stories/n1.avif', class_id: null },
  { id: 2, title: 'LKG Tale 1', age_group: 'LKG', status: 'published', is_active: 1, image: '/uploads/stories/l1.avif', class_id: null },
  { id: 3, title: 'UKG Tale 1', age_group: 'UKG', status: 'published', is_active: 1, image: '/uploads/stories/u1.avif', class_id: null },
  { id: 4, title: 'Shared All Classes', age_group: 'All Classes', status: 'published', is_active: 1, image: '/uploads/stories/all.avif', class_id: null },
  { id: 5, title: 'Shared Nursery & LKG', age_group: 'Nursery, LKG', status: 'published', is_active: 1, image: '/uploads/stories/nl.avif', class_id: null },
  { id: 6, title: 'Age Range 3-5 Only', age_group: '3-5', status: 'published', is_active: 1, image: '/uploads/stories/a35.avif', class_id: null },
  { id: 7, title: 'Hidden Nursery Story', age_group: 'Nursery', status: 'inactive', is_active: 0, image: '/uploads/stories/hn.avif', class_id: null },
  { id: 8, title: 'Draft UKG Story', age_group: 'UKG', status: 'draft', is_active: 1, image: '/uploads/stories/du.avif', class_id: null },
  // Duplicate ID test
  { id: 1, title: 'Nursery Tale 1', age_group: 'Nursery', status: 'published', is_active: 1, image: '/uploads/stories/n1.avif', class_id: null },
];

const invokeGetStories = async (query = {}, userRole = null) => {
  const req = { query, userRole };
  let payload = null;
  const res = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn((data) => {
      payload = data;
      return res;
    }),
  };
  const next = jest.fn((err) => {
    if (err) throw err;
  });

  await storyController.getStories(req, res, next);
  return payload;
};

describe('Class-Wise Story Filtering (Nursery, LKG, UKG)', () => {
  beforeEach(() => {
    jest.spyOn(ClassModel, 'getClassByKey').mockResolvedValue(null);
    jest.spyOn(Story, 'getAll').mockImplementation((cb) => cb(null, MOCK_STORIES));
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('Nursery returns only Nursery + explicitly shared published stories (no LKG/UKG/hidden/duplicates)', async () => {
    const result = await invokeGetStories({ class: 'Nursery' });
    const ids = result.map((s) => s.id);
    expect(ids).toEqual([1, 4, 5]);
    expect(result[0].image_url).toBe('/uploads/stories/n1.avif');
  });

  test('LKG returns only LKG + explicitly shared published stories', async () => {
    const result = await invokeGetStories({ class: 'LKG' });
    const ids = result.map((s) => s.id);
    expect(ids).toEqual([2, 4, 5]);
  });

  test('UKG returns only UKG + explicitly shared published stories', async () => {
    const result = await invokeGetStories({ class: 'UKG' });
    const ids = result.map((s) => s.id);
    expect(ids).toEqual([3, 4]);
  });

  test('Unfiltered public request excludes hidden and draft stories and deduplicates', async () => {
    const result = await invokeGetStories({});
    const ids = result.map((s) => s.id);
    expect(ids).toEqual([1, 2, 3, 4, 5, 6]);
  });

  test('Language filter works alongside class filter', async () => {
    jest.spyOn(Story, 'getAll').mockImplementation((cb) =>
      cb(null, [
        { id: 10, title: 'Hindi Nursery', age_group: 'Nursery', language: 'Hindi', status: 'published', is_active: 1, image: '/uploads/stories/h.avif' },
        { id: 11, title: 'English Nursery', age_group: 'Nursery', language: 'English', status: 'published', is_active: 1, image: '/uploads/stories/e.avif' },
      ])
    );
    const result = await invokeGetStories({ class: 'Nursery', language: 'Hindi' });
    expect(result.map((s) => s.id)).toEqual([10]);
  });
});
