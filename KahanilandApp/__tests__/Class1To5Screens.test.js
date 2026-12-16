import React from 'react';
import ReactTestRenderer from 'react-test-renderer';

// Class 1 Screens
import Class1ScienceScreen from '../src/screens/class/class1/science/Class1ScienceScreen';
import Class1SocialScreen from '../src/screens/class/class1/social/Class1SocialScreen';
import Class1EnglishScreen from '../src/screens/class/class1/english/Class1EnglishScreen';
import Class1MathsScreen from '../src/screens/class/class1/maths/Class1MathsScreen';
import Class1ComputerScreen from '../src/screens/class/class1/computer/Class1ComputerScreen';
import Class1QuizScreen from '../src/screens/class/class1/quiz/Class1QuizScreen';
import Class1ArtScreen from '../src/screens/class/class1/art/Class1ArtScreen';

// Class 2 Screens
import Class2ScienceScreen from '../src/screens/class/class2/science/Class2ScienceScreen';
import Class2SocialScreen from '../src/screens/class/class2/social/Class2SocialScreen';
import Class2EnglishScreen from '../src/screens/class/class2/english/Class2EnglishScreen';

// Class 4 Screens
import Class4SocialScreen from '../src/screens/class/class4/social/Class4SocialScreen';
import Class4EnglishScreen from '../src/screens/class/class4/english/Class4EnglishScreen';
import Class4MathScreen from '../src/screens/class/class4/math/Class4MathScreen';
import Class4QuizScreen from '../src/screens/class/class4/quiz/Class4QuizScreen';

// Class 5 Screens
import Class5SocialScreen from '../src/screens/class/class5/social/Class5SocialScreen';
import Class5EnglishScreen from '../src/screens/class/class5/english/Class5EnglishScreen';
import Class5MathScreen from '../src/screens/class/class5/maths/Class5MathScreen';
import Class5QuizScreen from '../src/screens/class/class5/quiz/Class5QuizScreen';

jest.mock('@react-navigation/native', () => {
  const actual = jest.requireActual('@react-navigation/native');
  return {
    ...actual,
    useNavigation: () => ({
      navigate: jest.fn(),
      goBack: jest.fn(),
      canGoBack: () => true,
    }),
    useFocusEffect: (cb) => {
      const cleanup = cb();
      return () => {
        if (typeof cleanup === 'function') cleanup();
      };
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

const mockNavigation = {
  navigate: jest.fn(),
  goBack: jest.fn(),
  canGoBack: () => true,
};

describe('Class 1 to 5 Screens Header & Render Verification', () => {
  const screens = [
    { name: 'Class 1 Science', Component: Class1ScienceScreen, expectedText: 'CLASS 1 SCIENCE' },
    { name: 'Class 1 Social', Component: Class1SocialScreen, expectedText: 'CLASS 1 SOCIAL' },
    { name: 'Class 1 English', Component: Class1EnglishScreen, expectedText: 'CLASS 1 ENGLISH' },
    { name: 'Class 1 Maths', Component: Class1MathsScreen, expectedText: 'CLASS 1 MATHS' },
    { name: 'Class 1 Computer', Component: Class1ComputerScreen, expectedText: 'CLASS 1 COMPUTER' },
    { name: 'Class 1 Quiz', Component: Class1QuizScreen, expectedText: 'CLASS 1 QUIZ' },
    { name: 'Class 1 Art', Component: Class1ArtScreen, expectedText: 'CLASS 1 ART' },
    { name: 'Class 2 Science', Component: Class2ScienceScreen, expectedText: 'CLASS 2 SCIENCE' },
    { name: 'Class 2 Social', Component: Class2SocialScreen, expectedText: 'CLASS 2 SOCIAL' },
    { name: 'Class 2 English', Component: Class2EnglishScreen, expectedText: 'CLASS 2 ENGLISH' },
    { name: 'Class 4 Social', Component: Class4SocialScreen, expectedText: 'CLASS 4 SOCIAL' },
    { name: 'Class 4 English', Component: Class4EnglishScreen, expectedText: 'CLASS 4 ENGLISH' },
    { name: 'Class 4 Math', Component: Class4MathScreen, expectedText: 'CLASS 4 MATHS' },
    { name: 'Class 4 Quiz', Component: Class4QuizScreen, expectedText: 'CLASS 4 QUIZ' },
    { name: 'Class 5 Social', Component: Class5SocialScreen, expectedText: 'CLASS 5 SOCIAL' },
    { name: 'Class 5 English', Component: Class5EnglishScreen, expectedText: 'CLASS 5 ENGLISH' },
    { name: 'Class 5 Maths', Component: Class5MathScreen, expectedText: 'CLASS 5 MATHS' },
    { name: 'Class 5 Quiz', Component: Class5QuizScreen, expectedText: 'CLASS 5 QUIZ' },
  ];

  screens.forEach(({ name, Component, expectedText }) => {
    it(`renders ${name} without throwing errors`, async () => {
      let renderer;
      await ReactTestRenderer.act(() => {
        renderer = ReactTestRenderer.create(<Component navigation={mockNavigation} />);
      });
      expect(renderer.root).toBeDefined();
      const texts = renderer.root.findAllByType('Text');
      expect(texts.length).toBeGreaterThan(0);
      const textContents = texts.map(t => {
        const c = t.props.children;
        return Array.isArray(c) ? c.join(' ') : String(c || '');
      }).join(' ');
      expect(textContents).toContain(expectedText);
    });
  });
});
