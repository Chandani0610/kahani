import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import QuizScreen from '../src/screens/nursery/quiz/QuizScreen';
import safeStorage from '../src/utils/storage';

const mockNavigation = {
  navigate: jest.fn(),
  goBack: jest.fn(),
  canGoBack: () => true,
  addListener: jest.fn(() => () => {}),
};

jest.mock('@react-navigation/native', () => {
  const actualNav = jest.requireActual('@react-navigation/native');
  const ReactModule = require('react');
  return {
    ...actualNav,
    useNavigation: () => mockNavigation,
    useFocusEffect: (cb) => {
      ReactModule.useEffect(() => {
        return cb();
      }, [cb]);
    },
  };
});

const getAllTexts = (root) => {
  return root.findAllByType('Text').map(t => {
    if (Array.isArray(t.props.children)) {
      return t.props.children.map(c => (typeof c === 'object' && c !== null ? '' : String(c ?? ''))).join('');
    }
    return String(t.props.children ?? '');
  });
};

describe('Nursery QuizScreen Navigation and Questions Test', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders Nursery Quiz with full questions and advances to next question on Next click', async () => {
    let tree;
    await ReactTestRenderer.act(async () => {
      tree = ReactTestRenderer.create(<QuizScreen navigation={mockNavigation} />);
    });

    const root = tree.root;
    const texts = getAllTexts(root);

    // Header should say "Nursery Quiz"
    const hasTitle = texts.some(txt => txt.includes('Nursery Quiz'));
    expect(hasTitle).toBe(true);

    // Initial question is Question 1/52
    const q1Node = texts.some(txt => txt.includes('Question 1/') || txt.includes('Q 1/'));
    expect(q1Node).toBe(true);

    // Total questions should be 52
    const total52Node = texts.some(txt => txt.includes('52 Fun Visual Challenges') || txt.includes('/52'));
    expect(total52Node).toBe(true);

    // First question text should be "What color is the warm sun in the sky?"
    const hasWarmSun = texts.some(txt => txt.includes('warm sun'));
    expect(hasWarmSun).toBe(true);

    // Find the Next button touchable
    const nextButtons = root.findAll(node => 
      node.props.accessibilityLabel === 'Next Question' ||
      (typeof node.props.accessibilityLabel === 'string' && node.props.accessibilityLabel.includes('Next'))
    );
    expect(nextButtons.length).toBeGreaterThan(0);

    // Press Next to advance to Question 2
    await ReactTestRenderer.act(async () => {
      nextButtons[0].props.onPress();
    });

    // Verify Question 2 is now displayed
    const updatedTexts = getAllTexts(root);
    const q2Node = updatedTexts.some(txt => txt.includes('Question 2/') || txt.includes('Q 2/'));
    expect(q2Node).toBe(true);

    // Question 2: puppy paws / legs
    const hasPuppy = updatedTexts.some(txt => txt.includes('puppy') || txt.includes('legs'));
    expect(hasPuppy).toBe(true);

    // Press Next again to advance to Question 3
    await ReactTestRenderer.act(async () => {
      nextButtons[0].props.onPress();
    });

    const q3Texts = getAllTexts(root);
    const q3Node = q3Texts.some(txt => txt.includes('Question 3/') || txt.includes('Q 3/'));
    expect(q3Node).toBe(true);

    // Question 3: crunchy red fruit
    const hasFruit = q3Texts.some(txt => txt.includes('crunchy red fruit') || txt.includes('fruit'));
    expect(hasFruit).toBe(true);

    // Clean up
    await ReactTestRenderer.act(async () => {
      tree.unmount();
    });
  });

  it('resets to Question 1 if stored index was at or beyond last question', async () => {
    // Mock safeStorage to return saved progress at the end of the quiz
    jest.spyOn(safeStorage, 'getItem').mockResolvedValueOnce(JSON.stringify({
      currentIndex: 51, // Last question
      score: 45,
    }));

    let tree;
    await ReactTestRenderer.act(async () => {
      tree = ReactTestRenderer.create(<QuizScreen navigation={mockNavigation} />);
    });

    const root = tree.root;
    const texts = getAllTexts(root);
    // Should NOT be trapped on question 52 - starts fresh on Question 1
    const q1Node = texts.some(txt => txt.includes('Question 1/') || txt.includes('Q 1/'));
    expect(q1Node).toBe(true);

    await ReactTestRenderer.act(async () => {
      tree.unmount();
    });
  });
});
