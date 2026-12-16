// __tests__/Class1to5Progress.test.js
import classProgressService, {
  normalizeClassKey,
  normalizeSubjectKey,
  getStorageKey,
  CLASS_SUBJECT_TOTAL_TOPICS,
} from '../src/services/classProgressService';
import sessionService from '../src/services/sessionService';
import safeStorage from '../src/utils/storage';
import curriculumService from '../src/services/curriculumService';

describe('Class 1 to 5 Progress Persistence & Login/Logout Sync', () => {
  beforeEach(async () => {
    // Reset session to guest
    await sessionService.logout();
    classProgressService.clearMemoryCache();
  });

  test('normalizes class keys and subject keys properly', () => {
    expect(normalizeClassKey('Class 1')).toBe('class1');
    expect(normalizeClassKey('Class5')).toBe('class5');
    expect(normalizeSubjectKey('Class1English')).toBe('english');
    expect(normalizeSubjectKey('Maths')).toBe('maths');
    expect(normalizeSubjectKey('Social Studies')).toBe('social');
  });

  test('generates user-scoped storage key when student is authenticated', () => {
    // Guest key
    expect(getStorageKey('class1')).toBe('@kahaniland_class_progress_class1');

    // Authenticated user
    sessionService.setCurrentUser({ id: 101, name: 'Aarav Student', token: 'fake-token' });
    expect(getStorageKey('class1')).toBe('@kahaniland_class_progress_user_101_class1');
    expect(getStorageKey('class5')).toBe('@kahaniland_class_progress_user_101_class5');
  });

  test('persists progress per user ID and restores it when logging out and logging in with same ID', async () => {
    const userId = 202;
    const studentUser = { id: userId, name: 'Test Student', token: 'valid-token' };

    // 1. Student logs in
    sessionService.setCurrentUser(studentUser);

    // 2. Student completes topics in Class 1 English
    await classProgressService.completeTopic('class1', 'english', 'alphabet');
    await classProgressService.completeTopic('class1', 'english', 'words');

    // Verify progress is saved
    const englishTopics = await classProgressService.getCompletedTopics('class1', 'english');
    expect(englishTopics).toContain('alphabet');
    expect(englishTopics).toContain('words');

    const progressClass1 = await classProgressService.getClassOverallProgress('class1');
    expect(progressClass1.completedTopicsCount).toBeGreaterThanOrEqual(2);
    expect(progressClass1.percentage).toBeGreaterThan(0);

    // 3. Student logs out
    await sessionService.logout();
    classProgressService.clearMemoryCache();

    // In logged-out / guest mode, user 202's scoped storage should NOT be active
    const guestProgress = await classProgressService.getClassProgress('class1');
    expect(guestProgress.completedSubjects?.english?.completedTopics || []).not.toContain('words');

    // 4. Student logs in again with the SAME ID (202)
    sessionService.setCurrentUser(studentUser);

    // Progress should be completely restored!
    const restoredTopics = await classProgressService.getCompletedTopics('class1', 'english');
    expect(restoredTopics).toContain('alphabet');
    expect(restoredTopics).toContain('words');

    const restoredClass1 = await classProgressService.getClassOverallProgress('class1');
    expect(restoredClass1.completedTopicsCount).toBeGreaterThanOrEqual(2);
    expect(restoredClass1.percentage).toBe(progressClass1.percentage);
  });

  test('calculates Class 1 to 5 progress accurately across all 5 classes', async () => {
    sessionService.setCurrentUser({ id: 303, name: 'Pooja', token: 'valid-token' });

    // Complete whole maths subject in Class 2
    await classProgressService.setSubjectCompleted('class2', 'maths', true);

    const allProgress = await classProgressService.getAllClassProgress();
    expect(allProgress).toHaveProperty('class1');
    expect(allProgress).toHaveProperty('class2');
    expect(allProgress).toHaveProperty('class3');
    expect(allProgress).toHaveProperty('class4');
    expect(allProgress).toHaveProperty('class5');

    // Only class 1-5 keys exist in getAllClassProgress
    expect(allProgress).not.toHaveProperty('nursery');
    expect(allProgress).not.toHaveProperty('lkg');
    expect(allProgress).not.toHaveProperty('ukg');

    expect(allProgress.class2.completedSubjectsCount).toBeGreaterThanOrEqual(1);
    expect(allProgress.class2.percentage).toBeGreaterThan(0);
  });

  test('syncs from backend mock when syncUserProgress is called', async () => {
    const spy = jest.spyOn(curriculumService, 'fetchUserProgress').mockResolvedValue({
      all_classes: {
        class3: {
          class_key: 'class3',
          subjects: {
            science: {
              subject_key: 'science',
              total_lessons: 10,
              completed_lessons: 2,
              topics: [
                { title: 'Plant Systems', is_completed: true },
                { title: 'Matter & Energy', is_completed: true },
              ],
            },
          },
        },
      },
    });

    sessionService.setCurrentUser({ id: 404, name: 'Karan', token: 'token' });
    const synced = await classProgressService.syncUserProgress(404);
    expect(synced).toBe(true);

    const topics = await classProgressService.getCompletedTopics('class3', 'science');
    expect(topics).toContain('Plant Systems');
    expect(topics).toContain('Matter & Energy');

    spy.mockRestore();
  });
});
