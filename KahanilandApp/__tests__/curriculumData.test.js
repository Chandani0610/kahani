import { CLASS_ORDER, getLevel, getSubject } from '../src/data/curriculumData';

describe('class-wise curriculum', () => {
  it('provides a complete subject menu for every level', () => {
    CLASS_ORDER.forEach(levelId => {
      const level = getLevel(levelId);

      expect(level.id).toBe(levelId);
      expect(level.goal).toBeTruthy();
      expect(level.dailyGuide).toBeTruthy();
      expect(level.subjects.length).toBeGreaterThanOrEqual(5);
      expect(level.subjects.some(subject => subject.id === 'tracing')).toBe(true);
    });
  });

  it('provides guided learning steps for every academic topic', () => {
    CLASS_ORDER.forEach(levelId => {
      getLevel(levelId).subjects
        .filter(subject => subject.id !== 'tracing')
        .forEach(subject => {
          expect(subject.topics.length).toBeGreaterThan(0);
          subject.topics.forEach(item => {
            expect(item.title).toBeTruthy();
            expect(item.explain).toBeTruthy();
            expect(item.activity).toBeTruthy();
            expect(item.remember).toBeTruthy();
          });
        });
    });
  });

  it('returns only subjects belonging to the selected class', () => {
    expect(getSubject('nursery', 'science')).toBeUndefined();
    expect(getSubject('class5', 'science')?.name).toBe('Science');
    expect(getSubject('ukg', 'phonics')?.name).toBe('Phonics');
  });
});
