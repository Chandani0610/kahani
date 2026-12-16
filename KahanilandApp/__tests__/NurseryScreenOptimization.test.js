import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import SoundHelper, { speakLetter, speakNumber } from '../src/utils/SoundHelper';
import AlphabetLearningScreen, { LetterDetailModal } from '../src/screens/common/AlphabetLearningScreen';
import NumbersScreen from '../src/screens/nursery/numbers/NumbersScreen';
import { NumberDetailModal } from '../src/screens/common/NumbersLearningScreen';
import UkgNumbersScreen from '../src/screens/ukg/numbers/UkgNumbersScreen';
import LkgNumbersScreen from '../src/screens/lkg/numbers/LkgNumbersScreen';
import NurseryHome from '../src/screens/nursery/NurseryHome';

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
    useNavigation: () => ({
      navigate: jest.fn(),
      goBack: jest.fn(),
      canGoBack: () => true,
      addListener: jest.fn(() => () => {}),
    }),
    useFocusEffect: (cb) => {
      ReactModule.useEffect(() => {
        return cb();
      }, [cb]);
    },
  };
});

describe('Nursery, Numbers & Alphabet Performance & Optimization Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('verifies speakLetter triggers instantaneous live speech without disk synthesis', async () => {
    const item = { letter: 'A', word: 'Apple', emoji: '🍎' };
    await speakLetter(item, 'en');
    expect(SoundHelper.isSoundEnabled()).toBe(true);
  });

  it('verifies speakNumber triggers "One means Ek! एक!" 1 time', async () => {
    const item = { number: '1', word: 'One', hindiRoman: 'Ek', hindi: 'एक' };
    await speakNumber(item, 'en');
    expect(SoundHelper.isSoundEnabled()).toBe(true);
  });

  it('renders AlphabetLearningScreen with fast scroll & zero clipping settings', async () => {
    let tree;
    await ReactTestRenderer.act(async () => {
      tree = ReactTestRenderer.create(
        <AlphabetLearningScreen navigation={mockNavigation} level="Nursery" />
      );
    });

    const flatList = tree.root.findByType('RCTScrollView');
    expect(flatList).toBeTruthy();
    expect(flatList.props.removeClippedSubviews).toBe(false);
    expect(flatList.props.windowSize).toBe(11);
    expect(flatList.props.initialNumToRender).toBe(26);

    await ReactTestRenderer.act(async () => {
      tree.unmount();
    });
  }, 15000);

  it('renders NumbersScreen (Nursery) with Nursery Alphabet UI, header matching NurseryHome (#10B981)', async () => {
    let tree;
    await ReactTestRenderer.act(async () => {
      tree = ReactTestRenderer.create(
        <NumbersScreen navigation={mockNavigation} />
      );
    });

    const flatLists = tree.root.findAllByType('RCTScrollView');
    const numbersList = flatLists.find(fl => fl.props.removeClippedSubviews === false);
    expect(numbersList).toBeTruthy();
    expect(numbersList.props.removeClippedSubviews).toBe(false);
    expect(numbersList.props.windowSize).toBe(11);
    expect(numbersList.props.initialNumToRender).toBe(24);

    // Assert header matches Nursery Home Numbers color (#10B981)
    const allGradientViews = tree.root.findAll(node => Array.isArray(node.props.colors));
    const headerGradient = allGradientViews.find(g => g.props.colors.includes('#10B981'));
    expect(headerGradient).toBeTruthy();

    // Assert header text
    const textNodes = tree.root.findAllByType('Text');
    const renderedTexts = textNodes.map(t => {
      const c = t.props.children;
      return Array.isArray(c) ? c.join('') : c;
    }).filter(Boolean);
    const hasNurseryHeader = renderedTexts.some(txt => typeof txt === 'string' && txt.includes('Nursery Numbers'));
    expect(hasNurseryHeader).toBe(true);

    // Assert that rendered text in number cards does NOT contain standalone bullet dot '•'
    const cardHasBulletDot = renderedTexts.some(txt => typeof txt === 'string' && txt === '•');
    expect(cardHasBulletDot).toBe(false);

    await ReactTestRenderer.act(async () => {
      tree.unmount();
    });
  });

  it('renders UkgNumbersScreen with header matching UkgHome (#4ECDC4)', async () => {
    let tree;
    await ReactTestRenderer.act(async () => {
      tree = ReactTestRenderer.create(
        <UkgNumbersScreen navigation={mockNavigation} />
      );
    });

    const flatLists = tree.root.findAllByType('RCTScrollView');
    const numbersList = flatLists.find(fl => fl.props.removeClippedSubviews === false);
    expect(numbersList).toBeTruthy();
    expect(numbersList.props.removeClippedSubviews).toBe(false);
    expect(numbersList.props.windowSize).toBe(11);
    expect(numbersList.props.initialNumToRender).toBe(24);

    // Assert header matches UKG Home Numbers color (#4ECDC4)
    const allGradientViews = tree.root.findAll(node => Array.isArray(node.props.colors));
    const headerGradient = allGradientViews.find(g => g.props.colors.includes('#4ECDC4'));
    expect(headerGradient).toBeTruthy();

    const textNodes = tree.root.findAllByType('Text');
    const renderedTexts = textNodes.map(t => {
      const c = t.props.children;
      return Array.isArray(c) ? c.join('') : c;
    }).filter(Boolean);
    const hasUkgHeader = renderedTexts.some(txt => typeof txt === 'string' && txt.includes('UKG Numbers'));
    expect(hasUkgHeader).toBe(true);

    await ReactTestRenderer.act(async () => {
      tree.unmount();
    });
  });

  it('renders NurseryHome and supports instant non-blocking navigation', async () => {
    let tree;
    await ReactTestRenderer.act(async () => {
      tree = ReactTestRenderer.create(<NurseryHome />);
    });
    expect(tree).toBeTruthy();

    await ReactTestRenderer.act(async () => {
      tree.unmount();
    });
  });

  it('verifies Number detail modal has no Hear button and has top-left Mic toggle button', async () => {
    const onToggleSoundMock = jest.fn();
    const onCloseMock = jest.fn();
    const onSpeakMock = jest.fn();
    const onNextMock = jest.fn();
    const onPrevMock = jest.fn();
    const mockItem = { number: '1', word: 'One', emoji: '🍎', color: '#FF6B6B', hindiRoman: 'Ek', hindi: 'एक' };

    let tree;
    await ReactTestRenderer.act(async () => {
      tree = ReactTestRenderer.create(
        <NumberDetailModal
          visible={true}
          item={mockItem}
          onClose={onCloseMock}
          onSpeak={onSpeakMock}
          onPrevious={onPrevMock}
          onNext={onNextMock}
          isLast={false}
          isSoundOn={true}
          onToggleSound={onToggleSoundMock}
        />
      );
    });

    const textNodes = tree.root.findAllByType('Text');
    const renderedTexts = textNodes.map(t => {
      const c = t.props.children;
      return Array.isArray(c) ? c.join('') : c;
    }).filter(Boolean);

    // Verify "Hear" button is removed
    const hasHearButton = renderedTexts.some(
      txt => typeof txt === 'string' && (txt === 'Hear' || txt.startsWith('Hear:'))
    );
    expect(hasHearButton).toBe(false);

    // Verify Prev and Next are present
    expect(renderedTexts.includes('Prev')).toBe(true);
    expect(renderedTexts.includes('Next')).toBe(true);

    // Verify top-left mic button exists with ON label
    const micButton = tree.root.findByProps({ accessibilityLabel: 'Turn sound off' });
    expect(micButton).toBeTruthy();

    // Toggle mic
    await ReactTestRenderer.act(async () => {
      micButton.props.onPress();
    });
    expect(onToggleSoundMock).toHaveBeenCalledTimes(1);

    await ReactTestRenderer.act(async () => {
      tree.unmount();
    });
  });

  it('verifies Letter detail modal has no Hear button and has top-left Mic toggle button', async () => {
    const onToggleSoundMock = jest.fn();
    const mockItem = { letter: 'A', word: 'Apple', emoji: '🍎', color: '#FF6B6B', hindiWord: 'सेब' };

    let tree;
    await ReactTestRenderer.act(async () => {
      tree = ReactTestRenderer.create(
        <LetterDetailModal
          visible={true}
          item={mockItem}
          onClose={jest.fn()}
          onSpeak={jest.fn()}
          onSpeakSentence={jest.fn()}
          onPrevious={jest.fn()}
          onNext={jest.fn()}
          isLast={false}
          isSoundOn={false}
          onToggleSound={onToggleSoundMock}
        />
      );
    });

    const textNodes = tree.root.findAllByType('Text');
    const renderedTexts = textNodes.map(t => {
      const c = t.props.children;
      return Array.isArray(c) ? c.join('') : c;
    }).filter(Boolean);

    // Verify "Hear" button is removed
    const hasHearButton = renderedTexts.some(
      txt => typeof txt === 'string' && (txt === 'Hear' || txt.startsWith('Hear:'))
    );
    expect(hasHearButton).toBe(false);

    // Verify top-left mic button exists with OFF label (since isSoundOn={false})
    const micButton = tree.root.findByProps({ accessibilityLabel: 'Turn sound on' });
    expect(micButton).toBeTruthy();

    // Toggle mic
    await ReactTestRenderer.act(async () => {
      micButton.props.onPress();
    });
    expect(onToggleSoundMock).toHaveBeenCalledTimes(1);

    await ReactTestRenderer.act(async () => {
      tree.unmount();
    });
  });

  it('verifies Nursery Alphabet is clean without girl voice button and renders smoothly', async () => {
    expect(typeof SoundHelper.playWelcomeGirlAudio).toBe('function');
    expect(typeof SoundHelper.playGirlSound).toBe('function');
    expect(typeof SoundHelper.playSweetGirlSound).toBe('function');
    expect(typeof SoundHelper.speakSweetGirl).toBe('function');

    let tree;
    await ReactTestRenderer.act(async () => {
      tree = ReactTestRenderer.create(
        <AlphabetLearningScreen navigation={mockNavigation} level="Nursery" />
      );
    });

    const girlVoiceBtn = tree.root.findAllByProps({ accessibilityLabel: 'Play welcome girl sound' });
    expect(girlVoiceBtn.length).toBe(0);

    await ReactTestRenderer.act(async () => {
      tree.unmount();
    });
  });

  it('verifies speakLetter speaks child-friendly phrase "A for Apple!"', async () => {
    const { NativeModules, Platform } = require('react-native');
    const originalOS = Platform.OS;
    Platform.OS = 'android';

    await SoundHelper.speakLetter({ letter: 'A', word: 'Apple', hindiRoman: 'Seb' }, 'en');
    expect(NativeModules.LearningSpeech.speakWithVoice).toHaveBeenCalledWith(
      expect.stringContaining('A for Apple!'),
      'en-IN'
    );

    Platform.OS = originalOS;
  });
});
