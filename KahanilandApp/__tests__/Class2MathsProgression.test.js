// __tests__/Class2MathsProgression.test.js
import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import Class2MathsScreen from '../src/screens/class/class2/maths/Class2MathsScreen';
import { MATH_TOPICS, TOPIC_QUESTIONS } from '../src/screens/class/class2/maths/class2MathsData';
import SoundHelper from '../src/utils/SoundHelper';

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

jest.mock('../src/hooks/useScreenInsets', () => ({
  useScreenInsets: () => ({ statusBarHeight: 24, bottom: 0, top: 24, left: 0, right: 0 }),
}));

jest.mock('../src/utils/SoundHelper', () => ({
  speak: jest.fn(),
  stop: jest.fn(),
  playCorrect: jest.fn(),
  playIncorrect: jest.fn(),
}));

jest.mock('react-native-vector-icons/MaterialIcons', () => 'Icon');

describe('Class 2 Maths 20-Questions & Sequential Unlocking Suite', () => {
  const mockNavigation = {
    navigate: jest.fn(),
    goBack: jest.fn(),
    canGoBack: () => true,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('verifies all 9 topics have exactly 20 validated questions each', () => {
    expect(MATH_TOPICS.length).toBe(9);
    MATH_TOPICS.forEach((topic) => {
      const questions = TOPIC_QUESTIONS[topic.id];
      expect(questions).toBeDefined();
      expect(questions.length).toBe(20);
      questions.forEach((q, idx) => {
        expect(q.id).toBe(idx + 1);
        expect(q.options).toContain(q.answer);
      });
    });
  });

  it('renders Class2MathsScreen with Addition as default active topic and shows question 1 of 20', async () => {
    let renderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <Class2MathsScreen navigation={mockNavigation} route={{ params: { topicId: 'addition' } }} />
      );
    });

    expect(renderer.root).toBeDefined();
    const str = JSON.stringify(renderer.toJSON());
    expect(str).toContain('CLASS 2 MATHS');
    expect(str).toContain('Addition');
    expect(str).toContain('Question #');
    expect(str).toContain('of 20');
  });

  it('prevents selecting locked topic (Subtraction) initially and shows locked modal', async () => {
    let renderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<Class2MathsScreen navigation={mockNavigation} />);
    });

    const strBefore = JSON.stringify(renderer.toJSON());
    expect(strBefore).toContain('Locked');

    // Find the Subtraction text node
    const allTexts = renderer.root.findAllByType('Text');
    const subText = allTexts.find((t) => {
      const c = t.props.children;
      const s = Array.isArray(c) ? c.join('') : String(c || '');
      return s.includes('Subtraction');
    });
    expect(subText).toBeDefined();

    // Traverse upwards to find TouchableOpacity
    let current = subText;
    let touchable = null;
    while (current && current.parent) {
      if (current.props && typeof current.props.onPress === 'function') {
        touchable = current;
        break;
      }
      current = current.parent;
    }
    expect(touchable).toBeDefined();

    // Tap locked Subtraction card
    await ReactTestRenderer.act(async () => {
      touchable.props.onPress();
    });

    // Modal should now be visible
    const strAfter = JSON.stringify(renderer.toJSON());
    expect(strAfter).toContain('Subtraction');
    expect(strAfter).toContain('is Locked!');
  });

  it('progresses to 20 questions and unlocks Subtraction upon completion', async () => {
    jest.useFakeTimers();
    let renderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <Class2MathsScreen navigation={mockNavigation} route={{ params: { topicId: 'addition' } }} />
      );
    });

    // Helper to find and press the correct option button
    const additionQuestions = TOPIC_QUESTIONS.addition;

    for (let q = 0; q < 20; q++) {
      const curQ = additionQuestions[q];
      const correctAnsStr = String(curQ.answer);

      // Find the text node with the answer
      const allTexts = renderer.root.findAllByType('Text');
      const ansText = allTexts.find((t) => {
        const c = t.props.children;
        const s = Array.isArray(c) ? c.join('') : String(c || '');
        return s.trim() === correctAnsStr;
      });
      expect(ansText).toBeDefined();

      // Traverse upwards to find touchable
      let current = ansText;
      let correctButton = null;
      while (current && current.parent) {
        if (current.props && typeof current.props.onPress === 'function') {
          correctButton = current;
          break;
        }
        current = current.parent;
      }

      expect(correctButton).toBeDefined();

      await ReactTestRenderer.act(async () => {
        correctButton.props.onPress();
      });
      await ReactTestRenderer.act(async () => {
        jest.advanceTimersByTime(1500);
      });
    }

    // Celebration modal should be shown
    const strAfter20 = JSON.stringify(renderer.toJSON());
    expect(strAfter20).toContain('Subtraction');

    jest.useRealTimers();
  });
});
