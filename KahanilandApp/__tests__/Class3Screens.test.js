import React from 'react';
import ReactTestRenderer from 'react-test-renderer';

import Class3Home from '../src/screens/class/class3/Class3Home';
import Class3EnglishScreen from '../src/screens/class/class3/english/Class3EnglishScreen';
import Class3MathScreen from '../src/screens/class/class3/maths/Class3MathScreen';
import Class3ScienceScreen from '../src/screens/class/class3/science/Class3ScienceScreen';
import Class3SocialScreen from '../src/screens/class/class3/social/Class3SocialScreen';
import Class3HindiScreen from '../src/screens/class/class3/hindi/Class3HindiScreen';
import Class3ComputerScreen from '../src/screens/class/class3/computer/Class3ComputerScreen';
import Class3ArtScreen from '../src/screens/class/class3/art/Class3ArtScreen';
import Class3QuizScreen from '../src/screens/class/class3/quiz/Class3QuizScreen';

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

jest.mock('../src/hooks/useScreenInsets', () => ({
  useScreenInsets: () => ({ statusBarHeight: 24, bottom: 0, top: 24, left: 0, right: 0 }),
}));

jest.mock('../src/utils/SoundHelper', () => ({
  speak: jest.fn(),
  stop: jest.fn(),
  playCorrect: jest.fn(),
  playIncorrect: jest.fn(),
}));

describe('Class 3 Screen Suite', () => {
  jest.setTimeout(20000);
  const mockNavigation = {
    navigate: jest.fn(),
    goBack: jest.fn(),
    canGoBack: () => true,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders Class3Home without crash', async () => {
    let renderer;
    await ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(<Class3Home navigation={mockNavigation} />);
    });
    expect(renderer.root).toBeDefined();
    expect(renderer.root.findAllByType('Text').length).toBeGreaterThan(0);
  });

  it('renders Class3EnglishScreen and handles grammar questions & writing', async () => {
    let renderer;
    await ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(
        <Class3EnglishScreen navigation={mockNavigation} route={{ params: { topicId: 'grammar' } }} />
      );
    });
    expect(renderer.root).toBeDefined();
    const str = JSON.stringify(renderer.toJSON());
    expect(str).toContain('CLASS 3 ENGLISH');
    expect(str).toContain('Grammar Quiz');
  });

  it('renders Class3MathScreen with Word Problems support', async () => {
    let renderer;
    await ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(<Class3MathScreen navigation={mockNavigation} />);
    });
    expect(renderer.root).toBeDefined();
    const str = JSON.stringify(renderer.toJSON());
    expect(str).toContain('Word Problems');
    expect(str).toContain('Multiplication');
  });

  it('renders Class3ScienceScreen without crash', async () => {
    let renderer;
    await ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(<Class3ScienceScreen navigation={mockNavigation} />);
    });
    expect(renderer.root).toBeDefined();
    const str = JSON.stringify(renderer.toJSON());
    expect(str).toContain('CLASS 3 SCIENCE');
  });

  it('renders Class3SocialScreen without crash', async () => {
    let renderer;
    await ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(<Class3SocialScreen navigation={mockNavigation} />);
    });
    expect(renderer.root).toBeDefined();
    const str = JSON.stringify(renderer.toJSON());
    expect(str).toContain('CLASS 3 SOCIAL');
  });

  it('renders Class3HindiScreen without crash', async () => {
    let renderer;
    await ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(<Class3HindiScreen navigation={mockNavigation} />);
    });
    expect(renderer.root).toBeDefined();
    const str = JSON.stringify(renderer.toJSON());
    expect(str).toContain('संज्ञा');
  });

  it('renders Class3ComputerScreen without crash', async () => {
    let renderer;
    await ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(<Class3ComputerScreen navigation={mockNavigation} />);
    });
    expect(renderer.root).toBeDefined();
    const str = JSON.stringify(renderer.toJSON());
    expect(str).toContain('CLASS 3 COMPUTER');
  });

  it('renders Class3ArtScreen without crash', async () => {
    let renderer;
    await ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(<Class3ArtScreen navigation={mockNavigation} />);
    });
    expect(renderer.root).toBeDefined();
    const str = JSON.stringify(renderer.toJSON());
    expect(str).toContain('CLASS 3 ART');
  });

  it('renders Class3QuizScreen without crash', async () => {
    let renderer;
    await ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(<Class3QuizScreen navigation={mockNavigation} />);
    });
    expect(renderer.root).toBeDefined();
    const str = JSON.stringify(renderer.toJSON());
    expect(str).toContain('Class 3 Quiz');
  });
});
