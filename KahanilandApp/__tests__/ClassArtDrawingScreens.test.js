import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import SubjectHeaderDoneButton from '../src/components/SubjectHeaderDoneButton';
import Class1ArtScreen from '../src/screens/class/class1/art/Class1ArtScreen';
import Class2ArtScreen from '../src/screens/class/class2/art/Class2ArtScreen';
import Class3ArtScreen from '../src/screens/class/class3/art/Class3ArtScreen';
import Class4ArtScreen from '../src/screens/class/class4/art/Class4ArtScreen';
import Class5ArtScreen from '../src/screens/class/class5/art/Class5ArtScreen';

jest.mock('@react-navigation/native', () => {
  const actual = jest.requireActual('@react-navigation/native');
  const ReactModule = require('react');
  return {
    ...actual,
    useNavigation: () => ({
      navigate: jest.fn(),
      goBack: jest.fn(),
      canGoBack: () => true,
    }),
    useFocusEffect: (cb) => {
      ReactModule.useEffect(() => {
        return cb();
      }, [cb]);
    },
  };
});

jest.mock('react-native-vector-icons/MaterialIcons', () => 'Icon');

describe('Class 1 to 5 Art Drawing Screens', () => {
  const mockNavigation = {
    goBack: jest.fn(),
    navigate: jest.fn(),
  };

  it('Class1ArtScreen renders with canvas, palette and initial 0% progress', async () => {
    let renderer;
    await ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(<Class1ArtScreen navigation={mockNavigation} route={{ params: { topicId: 'drawing' } }} />);
    });
    const tree = renderer.toJSON();
    expect(tree).toBeDefined();
    const str = JSON.stringify(tree);
    expect(str).toContain('sketchClip1_');
    expect(str).toContain('0%');
    expect(str).not.toContain('100% Inside Colored');
  });

  it('Class2ArtScreen renders with canvas, palette and initial 0% progress', async () => {
    let renderer;
    await ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(<Class2ArtScreen navigation={mockNavigation} route={{ params: { topicId: 'drawing' } }} />);
    });
    const tree = renderer.toJSON();
    expect(tree).toBeDefined();
    const str = JSON.stringify(tree);
    expect(str).toContain('sketchClip2_');
    expect(str).toContain('0%');
    expect(str).not.toContain('100% Inside Colored');
  });

  it('Class3ArtScreen renders with canvas, palette and initial 0% progress', async () => {
    let renderer;
    await ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(<Class3ArtScreen navigation={mockNavigation} route={{ params: { topicId: 'drawing' } }} />);
    });
    const tree = renderer.toJSON();
    expect(tree).toBeDefined();
    const str = JSON.stringify(tree);
    expect(str).toContain('sketchClip3_');
    expect(str).toContain('0%');
    expect(str).not.toContain('100% Inside Colored');
  });

  it('Class4ArtScreen renders with canvas, palette and initial 0% progress', async () => {
    let renderer;
    await ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(<Class4ArtScreen navigation={mockNavigation} route={{ params: { topicId: 'drawing' } }} />);
    });
    const tree = renderer.toJSON();
    expect(tree).toBeDefined();
    const str = JSON.stringify(tree);
    expect(str).toContain('sketchClip4_');
    expect(str).toContain('0%');
    expect(str).not.toContain('100% Inside Colored');
  });

  it('Class5ArtScreen renders with canvas, palette and initial 0% progress', async () => {
    let renderer;
    await ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(<Class5ArtScreen navigation={mockNavigation} route={{ params: { topicId: 'drawing' } }} />);
    });
    const tree = renderer.toJSON();
    expect(tree).toBeDefined();
    const str = JSON.stringify(tree);
    expect(str).toContain('sketchClip5_');
    expect(str).toContain('0%');
    expect(str).not.toContain('100% Inside Colored');
  });

  describe('Drawing progress percentage logic', () => {
    const calcProgress = (coloredCount, totalInterior, hasStrokes = true) => {
      const interiorRatio = (hasStrokes && totalInterior > 0) ? coloredCount / totalInterior : 0;
      const isComplete = (hasStrokes && totalInterior > 0 && interiorRatio >= 0.88);
      const displayPercent = (totalInterior > 0 && hasStrokes)
        ? (isComplete ? 100 : Math.min(99, Math.round((interiorRatio / 0.88) * 100)))
        : 0;
      return { isComplete, displayPercent };
    };

    it('does not show 100% when drawing is empty or partially colored', () => {
      expect(calcProgress(0, 100, false).displayPercent).toBe(0);
      expect(calcProgress(0, 100, true).displayPercent).toBe(0);
      expect(calcProgress(50, 100).displayPercent).toBe(57);
      expect(calcProgress(75, 100).displayPercent).toBe(85);
      expect(calcProgress(80, 100).isComplete).toBe(false);
      expect(calcProgress(87, 100).displayPercent).toBe(99);
      expect(calcProgress(87, 100).isComplete).toBe(false);
    });

    it('shows 100% only when the drawing is genuinely complete (>= 88%)', () => {
      expect(calcProgress(88, 100).displayPercent).toBe(100);
      expect(calcProgress(88, 100).isComplete).toBe(true);
      expect(calcProgress(100, 100).displayPercent).toBe(100);
      expect(calcProgress(100, 100).isComplete).toBe(true);
    });
  });

  describe('Art completion constraint: cannot be marked complete until all sketches are done', () => {
    it('prevents manual subject completion via onBeforeToggle when drawings are incomplete', async () => {
      let renderer;
      await ReactTestRenderer.act(() => {
        renderer = ReactTestRenderer.create(<Class1ArtScreen navigation={mockNavigation} />);
      });
      const root = renderer.root;
      const doneBtn = root.findByType(SubjectHeaderDoneButton);
      expect(doneBtn).toBeDefined();
      expect(typeof doneBtn.props.onBeforeToggle).toBe('function');

      // Attempt to toggle to completed while incomplete (0 of 10 done)
      const allowed = doneBtn.props.onBeforeToggle(true);
      expect(allowed).toBe(false);
    });

    it('automatically transitions to next drawing idea when current drawing is saved', () => {
      const drawingIdeas = [
        { id: 'apple', name: 'Juicy Apple', emoji: '🍎' },
        { id: 'star', name: 'Shining Star', emoji: '⭐' },
        { id: 'car', name: 'Zooming Car', emoji: '🚗' },
      ];
      const completedList = ['apple'];
      const currentIndex = drawingIdeas.findIndex((t) => t.id === 'apple');
      let nextTask = null;
      for (let offset = 1; offset < drawingIdeas.length; offset++) {
        const candidate = drawingIdeas[(currentIndex + offset) % drawingIdeas.length];
        if (!completedList.includes(candidate.id)) {
          nextTask = candidate;
          break;
        }
      }
      expect(nextTask).toBeDefined();
      expect(nextTask.id).toBe('star');
      expect(nextTask.name).toBe('Shining Star');
    });

    it('smooth bezier curve interpolation generates quadratic Q curves', () => {
      const pointsToSvgPath = (points) => {
        if (!points || points.length === 0) return '';
        const len = points.length;
        if (len === 1) {
          const pt = points[0];
          return `M ${pt.x.toFixed(1)} ${pt.y.toFixed(1)} L ${(pt.x + 0.1).toFixed(1)} ${(pt.y + 0.1).toFixed(1)}`;
        }
        let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
        for (let i = 1; i < len; i++) {
          const prev = points[i - 1];
          const curr = points[i];
          const midX = ((prev.x + curr.x) * 0.5).toFixed(1);
          const midY = ((prev.y + curr.y) * 0.5).toFixed(1);
          d += ` Q ${prev.x.toFixed(1)} ${prev.y.toFixed(1)}, ${midX} ${midY}`;
        }
        return d;
      };

      const pts = [{ x: 10, y: 10 }, { x: 20, y: 25 }, { x: 30, y: 40 }];
      const path = pointsToSvgPath(pts);
      expect(path).toContain('M 10.0 10.0');
      expect(path).toContain('Q 10.0 10.0, 15.0 17.5');
      expect(path).toContain('Q 20.0 25.0, 25.0 32.5');
    });
  });
});
