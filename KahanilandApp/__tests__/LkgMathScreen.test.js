import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import {
  TOPICS,
  TABLES_DATA,
  TABLES_100,
  ADDITION_100,
} from '../src/screens/lkg/math/lkgMathData';
import LkgMathScreen from '../src/screens/lkg/math/LkgMathScreen';

jest.mock('@react-navigation/native', () => {
  const actualNav = jest.requireActual('@react-navigation/native');
  return {
    ...actualNav,
    useNavigation: () => ({
      navigate: jest.fn(),
      goBack: jest.fn(),
      canGoBack: () => true,
    }),
  };
});

describe('LkgMathScreen & Data - Tables 1-6 & Addition', () => {
  it('combines tables into a single topic card "tables" covering tables 1 to 6', () => {
    const tableTopics = TOPICS.filter((t) => t.id.includes('table'));
    expect(tableTopics.length).toBe(1);
    expect(tableTopics[0].id).toBe('tables');
    expect(tableTopics[0].title).toBe('Tables 1–6');
    expect(tableTopics[0].countBadge).toBe('100 Practices');
  });

  it('provides complete data for tables 1 to 6 with 100 practice questions each', () => {
    expect(Object.keys(TABLES_DATA)).toEqual(['1', '2', '3', '4', '5', '6']);
    for (let t = 1; t <= 6; t++) {
      const data = TABLES_DATA[t];
      expect(data).toBeDefined();
      expect(data.num).toBe(t);
      expect(data.title).toBe(`Table of ${t}`);
      expect(data.questions.length).toBe(100);
      data.questions.forEach((q) => {
        expect(q.tableNum).toBe(t);
        expect(q.multiplier).toBeGreaterThanOrEqual(1);
        expect(q.multiplier).toBeLessThanOrEqual(10);
        expect(q.answer).toBe(t * q.multiplier);
        expect(q.options).toContain(q.answer);
        expect(new Set(q.options).size).toBe(3);
      });
    }
  });

  it('verifies ADDITION_100 has 100 visual sum items', () => {
    expect(ADDITION_100.length).toBe(100);
    ADDITION_100.forEach((q) => {
      expect(q.a).toBeGreaterThan(0);
      expect(q.b).toBeGreaterThan(0);
      expect(q.answer).toBe(q.a + q.b);
      expect(q.options).toContain(q.answer);
    });
  });

  it('renders LkgMathScreen without crashing', async () => {
    let tree;
    await ReactTestRenderer.act(async () => {
      tree = ReactTestRenderer.create(<LkgMathScreen navigation={{ goBack: jest.fn() }} />);
    });

    expect(tree.root).toBeTruthy();

    await ReactTestRenderer.act(async () => {
      tree.unmount();
    });
  });
});
