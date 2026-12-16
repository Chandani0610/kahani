// __tests__/Class1EnglishNavigation.test.js
import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { Alert, TouchableOpacity, Text } from 'react-native';
import Class1EnglishScreen from '../src/screens/class/class1/english/Class1EnglishScreen';
import classProgressService from '../src/services/classProgressService';
import sessionService from '../src/services/sessionService';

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
        return cb();
      }, [cb]);
    },
  };
});

jest.mock('react-native-vector-icons/MaterialIcons', () => 'Icon');
jest.mock('react-native-linear-gradient', () => 'LinearGradient');
jest.mock('../src/utils/SoundHelper', () => ({
  speak: jest.fn(),
  stop: jest.fn(),
  playCorrect: jest.fn(),
  playIncorrect: jest.fn(),
}));

describe('Class 1 English Main Headings & Next Page Navigation', () => {
  const mockUser = { id: 808, name: 'Student 808' };

  beforeEach(async () => {
    jest.clearAllMocks();
    jest.spyOn(Alert, 'alert');
    await sessionService.logout();
    classProgressService.clearMemoryCache();
    await classProgressService.resetClassProgress('class1');
    sessionService.setCurrentUser(mockUser);
  });

  it('renders the 4 main headings overview by default', async () => {
    let renderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<Class1EnglishScreen navigation={{ goBack: jest.fn(), navigate: jest.fn() }} />);
    });

    const root = renderer.root;
    const textNodes = root.findAllByType(Text).map((t) => (Array.isArray(t.props.children) ? t.props.children.join('') : t.props.children));
    const allText = textNodes.join(' ');

    expect(allText).toContain('Alphabet');
    expect(allText).toContain('Words');
    expect(allText).toContain('Sentences');
    expect(allText).toContain('Grammar');
    expect(allText).toContain('English Learning Chapters');

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  it('clicking Alphabet opens its dedicated Next Page, and Back button returns to headings overview', async () => {
    let renderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<Class1EnglishScreen navigation={{ goBack: jest.fn(), navigate: jest.fn() }} />);
    });

    const root = renderer.root;
    const touchables = root.findAllByType(TouchableOpacity);

    // Find the touchable for Alphabet by checking inner text
    const alphabetCard = touchables.find((t) => {
      try {
        const texts = t.findAllByType(Text).map((x) => (Array.isArray(x.props.children) ? x.props.children.join('') : x.props.children)).join(' ');
        return texts.includes('Alphabet') && texts.includes('Open Page');
      } catch (_) {
        return false;
      }
    });

    expect(alphabetCard).toBeDefined();

    // Click on Alphabet to open next page
    await ReactTestRenderer.act(async () => {
      alphabetCard.props.onPress();
    });

    // Dedicated Alphabet page is now active
    const nextTextNodes = renderer.root.findAllByType(Text).map((t) => (Array.isArray(t.props.children) ? t.props.children.join('') : t.props.children));
    const nextPageText = nextTextNodes.join(' ');
    expect(nextPageText).toContain('Alphabet Learning & Writing');
    expect(nextPageText).toContain('All Headings');

    // Click "All Headings" back pill to return to main headings
    const updatedTouchables = renderer.root.findAllByType(TouchableOpacity);
    const backToMenuBtn = updatedTouchables.find((t) => {
      try {
        const texts = t.findAllByType(Text).map((x) => (Array.isArray(x.props.children) ? x.props.children.join('') : x.props.children)).join(' ');
        return texts.includes('All Headings');
      } catch (_) {
        return false;
      }
    });

    expect(backToMenuBtn).toBeDefined();

    await ReactTestRenderer.act(async () => {
      backToMenuBtn.props.onPress();
    });

    // Should return to main headings overview
    const returnTextNodes = renderer.root.findAllByType(Text).map((t) => (Array.isArray(t.props.children) ? t.props.children.join('') : t.props.children));
    const returnText = returnTextNodes.join(' ');
    expect(returnText).toContain('English Learning Chapters');
    expect(returnText).toContain('Alphabet');
    expect(returnText).toContain('Words');

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  it('tapping a locked heading like Words prevents opening until Alphabet is completed', async () => {
    let renderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<Class1EnglishScreen navigation={{ goBack: jest.fn(), navigate: jest.fn() }} />);
    });

    const root = renderer.root;
    const touchables = root.findAllByType(TouchableOpacity);

    // Find touchable for Words (locked because Alphabet not yet completed)
    const wordsCard = touchables.find((t) => {
      try {
        const texts = t.findAllByType(Text).map((x) => (Array.isArray(x.props.children) ? x.props.children.join('') : x.props.children)).join(' ');
        return texts.includes('Words') && texts.includes('Locked');
      } catch (_) {
        return false;
      }
    });

    expect(wordsCard).toBeDefined();

    // Attempt to tap locked Words card
    await ReactTestRenderer.act(async () => {
      wordsCard.props.onPress();
    });

    expect(Alert.alert).toHaveBeenCalledWith(
      '🔒 Topic Locked',
      expect.stringContaining('Alphabet'),
      expect.any(Array)
    );

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });
});
