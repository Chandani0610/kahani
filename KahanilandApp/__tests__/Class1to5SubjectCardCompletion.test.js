import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import classProgressService from '../src/services/classProgressService';

// Import Class 1 to 5 Home components
import Class1Home from '../src/screens/class/class1/Class1Home';
import Class2Home from '../src/screens/class/class2/Class2Home';
import Class3Home from '../src/screens/class/class3/Class3Home';
import Class4Home from '../src/screens/class/class4/Class4Home';
import Class5Home from '../src/screens/class/class5/Class5Home';

jest.mock('@react-navigation/native', () => {
  const ReactModule = require('react');
  return {
    useNavigation: () => ({
      navigate: jest.fn(),
      goBack: jest.fn(),
      canGoBack: () => true,
    }),
    useFocusEffect: (cb) => {
      ReactModule.useEffect(() => {
        const cleanup = cb();
        return typeof cleanup === 'function' ? cleanup : undefined;
      }, []);
    },
  };
});

jest.mock('react-native-linear-gradient', () => 'LinearGradient');
jest.mock('react-native-vector-icons/MaterialIcons', () => 'Icon');

const findTexts = (root) => {
  const texts = [];
  const walk = (node) => {
    if (!node) return;
    if (typeof node === 'string') {
      texts.push(node);
      return;
    }
    if (node.props && typeof node.props.children === 'string') {
      texts.push(node.props.children);
    }
    if (node.children) {
      node.children.forEach(walk);
    }
  };
  walk(root);
  return texts;
};

describe('Class 1 to 5 Subject Card Completion & Terminology Rule', () => {
  beforeEach(async () => {
    await classProgressService.resetClassProgress('class1');
    await classProgressService.resetClassProgress('class2');
    await classProgressService.resetClassProgress('class3');
    await classProgressService.resetClassProgress('class4');
    await classProgressService.resetClassProgress('class5');
  });

  test('Class 1 Maths: partial completion (2 of 5) shows 40% Completed and NEVER 100%', async () => {
    await classProgressService.completeTopic('class1', 'maths', 'counting', 5);
    await classProgressService.completeTopic('class1', 'maths', 'addition', 5);

    const summary = await classProgressService.getSubjectSummary('class1', 'maths');
    expect(summary.completedCount).toBe(2);
    expect(summary.totalItems).toBe(5);
    expect(summary.percentage).toBe(40);
    expect(summary.isCompleted).toBe(false);

    // Subject summary must not claim 100%
    expect(summary.percentage).not.toBe(100);
  });

  test('Class 1 Maths: 100% Completed ONLY when ALL 5 topics are completed', async () => {
    await classProgressService.completeTopic('class1', 'maths', 't1', 5);
    await classProgressService.completeTopic('class1', 'maths', 't2', 5);
    await classProgressService.completeTopic('class1', 'maths', 't3', 5);
    await classProgressService.completeTopic('class1', 'maths', 't4', 5);

    // 4 out of 5 topics
    let summary = await classProgressService.getSubjectSummary('class1', 'maths');
    expect(summary.completedCount).toBe(4);
    expect(summary.percentage).toBe(80);
    expect(summary.isCompleted).toBe(false);

    // Complete the 5th and final topic!
    await classProgressService.completeTopic('class1', 'maths', 't5', 5);

    summary = await classProgressService.getSubjectSummary('class1', 'maths');
    expect(summary.completedCount).toBe(5);
    expect(summary.percentage).toBe(100);
    expect(summary.isCompleted).toBe(true);
  });

  test('Class 1 to 5 Subject Cards: NEVER display "Done", only "Completed"', async () => {
    const screens = [
      <Class1Home key="c1" />,
      <Class2Home key="c2" />,
      <Class3Home key="c3" />,
      <Class4Home key="c4" />,
      <Class5Home key="c5" />,
    ];

    for (const screen of screens) {
      let renderer;
      await act(async () => {
        renderer = ReactTestRenderer.create(screen);
        await new Promise((r) => setTimeout(r, 50));
      });
      const texts = findTexts(renderer.toJSON());

      // Ensure NO "Done" text appears
      const doneMatches = texts.filter((t) => typeof t === 'string' && /Done/i.test(t));
      expect(doneMatches).toEqual([]);

      // Ensure "Completed" text appears
      const completedMatches = texts.filter((t) => typeof t === 'string' && /Completed/i.test(t));
      expect(completedMatches.length).toBeGreaterThan(0);

      act(() => {
        renderer.unmount();
      });
    }
  });
});
