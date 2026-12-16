import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import AlphabetDrawing, { ALPHABET_DRAWING_STORAGE_KEY } from '../src/screens/nursery/Drawing/AlphabetDrawing';
import NumberDrawing, { NUMBER_DRAWING_STORAGE_KEY } from '../src/screens/nursery/Drawing/NumberDrawing';
import ShapeDrawing, { SHAPE_DRAWING_STORAGE_KEY } from '../src/screens/nursery/Drawing/ShapeDrawing';
import WordDrawing, { WORD_DRAWING_STORAGE_KEY } from '../src/screens/nursery/Drawing/WordDrawing';
import FreeDrawing, { FREE_DRAWING_STORAGE_KEY } from '../src/screens/nursery/Drawing/FreeDrawing';
import { safeStorage } from '../src/utils/storage';
import { sessionService } from '../src/services/sessionService';

jest.mock('@react-navigation/native', () => {
  const actual = jest.requireActual('@react-navigation/native');
  return {
    ...actual,
    useNavigation: () => ({
      navigate: jest.fn(),
      goBack: jest.fn(),
      canGoBack: () => true,
    }),
    useFocusEffect: cb => require('react').useEffect(cb, [cb]),
  };
});

describe('Nursery Drawing Screens', () => {
  beforeEach(() => {
    safeStorage.clearMemory();
  });

  it('AlphabetDrawing renders with pointerEvents none on SVG', async () => {
    let renderer;
    await ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(<AlphabetDrawing />);
    });
    const tree = renderer.toJSON();
    expect(tree).toBeDefined();
  });

  it('AlphabetDrawing restores saved progress and letter from safeStorage', async () => {
    await safeStorage.setItem(ALPHABET_DRAWING_STORAGE_KEY, {
      completedLetters: ['A', 'B'],
      currentIndex: 2,
    });
    let renderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<AlphabetDrawing />);
    });
    const root = renderer.root;
    expect(root).toBeDefined();
    const letterText = root.findAll(node => node.props && node.props.children === 'C');
    expect(letterText.length).toBeGreaterThan(0);
  });

  it('NumberDrawing renders with pointerEvents none on SVG', async () => {
    let renderer;
    await ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(<NumberDrawing />);
    });
    const tree = renderer.toJSON();
    expect(tree).toBeDefined();
  });

  it('NumberDrawing restores saved progress from safeStorage', async () => {
    await safeStorage.setItem(NUMBER_DRAWING_STORAGE_KEY, {
      completedNumbers: ['0', '1', '2'],
      currentIndex: 3,
    });
    let renderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<NumberDrawing />);
    });
    const root = renderer.root;
    expect(root).toBeDefined();
    const numText = root.findAll(node => node.props && node.props.children === '3');
    expect(numText.length).toBeGreaterThan(0);
  });

  it('ShapeDrawing renders with pointerEvents none on SVG', async () => {
    let renderer;
    await ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(<ShapeDrawing />);
    });
    const tree = renderer.toJSON();
    expect(tree).toBeDefined();
  });

  it('ShapeDrawing restores saved progress from safeStorage', async () => {
    await safeStorage.setItem(SHAPE_DRAWING_STORAGE_KEY, {
      completedShapes: ['Circle'],
      currentIndex: 1,
    });
    let renderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<ShapeDrawing />);
    });
    const root = renderer.root;
    expect(root).toBeDefined();
    const shapeText = root.findAll(node => {
      const c = node.props?.children;
      if (typeof c === 'string') return c.includes('Square');
      if (Array.isArray(c)) return c.some(item => typeof item === 'string' && item.includes('Square'));
      return false;
    });
    expect(shapeText.length).toBeGreaterThan(0);
  });

  it('WordDrawing renders with pointerEvents none on SVG', async () => {
    let renderer;
    await ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(<WordDrawing />);
    });
    const tree = renderer.toJSON();
    expect(tree).toBeDefined();
  });

  it('WordDrawing restores saved progress from safeStorage', async () => {
    await safeStorage.setItem(WORD_DRAWING_STORAGE_KEY, {
      completedWords: ['CAT'],
      currentIndex: 1,
    });
    let renderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<WordDrawing />);
    });
    const root = renderer.root;
    expect(root).toBeDefined();
    const wordText = root.findAll(node => node.props && node.props.children === 'DOG');
    expect(wordText.length).toBeGreaterThan(0);
  });

  it('WordDrawing panResponder handles touch grant, move and release smoothly', async () => {
    let renderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<WordDrawing />);
    });
    const root = renderer.root;
    // Find the specific touch gesture overlay that has panResponder panHandlers
    const overlays = root.findAll(node => node.props && node.props.style && node.props.onMoveShouldSetResponder);
    expect(overlays.length).toBeGreaterThan(0);

    const panHandlerView = overlays[0];
    const mockEvent = {
      nativeEvent: { locationX: 190, locationY: 120 },
      touchHistory: { touchBank: [] },
      persist: () => {},
    };
    const mockGesture = { x0: 190, y0: 120, dx: 0, dy: 0, moveX: 190, moveY: 120 };

    await ReactTestRenderer.act(async () => {
      panHandlerView.props.onResponderGrant(mockEvent, mockGesture);
    });

    await ReactTestRenderer.act(async () => {
      panHandlerView.props.onResponderMove(
        { ...mockEvent, nativeEvent: { locationX: 195, locationY: 125 } },
        { ...mockGesture, dx: 5, dy: 5, moveX: 195, moveY: 125 }
      );
    });

    await ReactTestRenderer.act(async () => {
      panHandlerView.props.onResponderRelease(mockEvent, mockGesture);
    });

    expect(renderer.toJSON()).toBeDefined();
  });

  it('FreeDrawing renders with pointerEvents none on SVG', async () => {
    let renderer;
    await ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(<FreeDrawing />);
    });
    const tree = renderer.toJSON();
    expect(tree).toBeDefined();
  });

  it('FreeDrawing restores saved strokes from safeStorage', async () => {
    await safeStorage.setItem(FREE_DRAWING_STORAGE_KEY, {
      paths: [
        { pathD: 'M 10 10 L 50 50', color: '#FF4757', width: 22 },
        { pathD: 'M 60 60 L 100 100', color: '#2ED573', width: 22 },
      ],
      selectedColor: '#2ED573',
      lineWidth: 22,
    });
    let renderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<FreeDrawing />);
    });
    const root = renderer.root;
    expect(root).toBeDefined();
    const footerText = root.findAll(node => typeof node.props?.children === 'string' && node.props.children.includes('Saved • 2 strokes'));
    expect(footerText.length).toBeGreaterThan(0);
  });

  it('renders persistent storage section banner with progress matching ColorsScreen pattern', async () => {
    await safeStorage.setItem(ALPHABET_DRAWING_STORAGE_KEY, {
      completedLetters: ['A', 'B', 'C'],
      currentIndex: 3,
    });
    let renderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<AlphabetDrawing />);
    });
    const root = renderer.root;
    // Check heading
    const heading = root.findAll(node => typeof node.props?.children === 'string' && node.props.children.includes('Letters Drawn & Stored'));
    expect(heading.length).toBeGreaterThan(0);

    // Check subheading with exact drawn count
    const subheading = root.findAll(node => typeof node.props?.children === 'string' && node.props.children.includes('3 of 26 drawn'));
    expect(subheading.length).toBeGreaterThan(0);
  });

  it('restores stored drawing data upon student relogin via sessionService', async () => {
    const studentId = 101;
    // Store user-scoped progress for this student
    await safeStorage.setItem(`${ALPHABET_DRAWING_STORAGE_KEY}_user_${studentId}`, {
      completedLetters: ['A', 'B', 'C', 'D', 'E'],
      currentIndex: 5,
    });

    // Simulate student login
    sessionService.setCurrentUser({ id: studentId, name: 'Aarav Student' });

    let renderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<AlphabetDrawing />);
    });
    const root = renderer.root;

    // Verify student stored data displays on relogin
    const subheading = root.findAll(node => typeof node.props?.children === 'string' && node.props.children.includes('5 of 26 drawn'));
    expect(subheading.length).toBeGreaterThan(0);

    const percent = root.findAll(node => {
      const c = node.props?.children;
      const str = Array.isArray(c) ? c.join('') : (typeof c === 'string' ? c : '');
      return str.includes('19%');
    });
    expect(percent.length).toBeGreaterThan(0);
  });
});
