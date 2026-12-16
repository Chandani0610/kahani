const db = require('../src/config/db');
const SubscriptionModel = require('../src/mobile/models/SubscriptionModel');
const LessonProgressModel = require('../src/mobile/models/LessonProgressModel');

describe('Subscriptions and Lesson Progress Models', () => {
  afterAll((done) => {
    db.end(() => done());
  });

  test('Curriculum definition covers all 8 grades: Nursery, LKG, UKG, Class 1-5', () => {
    const curriculum = LessonProgressModel.getCurriculumDefinition();
    const expectedGrades = ['nursery', 'lkg', 'ukg', 'class1', 'class2', 'class3', 'class4', 'class5'];

    expectedGrades.forEach((grade) => {
      expect(curriculum[grade]).toBeDefined();
      expect(curriculum[grade].label).toBeDefined();
      expect(typeof curriculum[grade].subjects).toBe('object');
      expect(Object.keys(curriculum[grade].subjects).length).toBeGreaterThan(0);
    });
  });

  test('Class total lessons calculates totals for each grade', () => {
    const totals = LessonProgressModel.getClassTotalLessons();
    expect(totals.nursery).toBeGreaterThan(0);
    expect(totals.lkg).toBeGreaterThan(0);
    expect(totals.ukg).toBeGreaterThan(0);
    expect(totals.class1).toBeGreaterThan(0);
    expect(totals.class2).toBeGreaterThan(0);
    expect(totals.class3).toBeGreaterThan(0);
    expect(totals.class4).toBeGreaterThan(0);
    expect(totals.class5).toBeGreaterThan(0);
    expect(totals.total).toBeGreaterThanOrEqual(70);
  });
});
