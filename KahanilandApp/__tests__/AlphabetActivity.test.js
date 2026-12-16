import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import AlphabetActivityView, {
  ALPHABET_ACTIVITIES,
  buildAlphabetVideoHtml,
} from '../src/screens/common/AlphabetActivityView';
import {
  LetterDetailModal,
  CompactCompletionModal,
  LetterCard,
} from '../src/screens/common/AlphabetLearningScreen';
import { ALPHABET_DATA } from '../src/data/alphabetData';

jest.mock('react-native-linear-gradient', () => 'LinearGradient');
jest.mock('react-native-vector-icons/MaterialIcons', () => 'Icon');
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: ({ children, style }) => <>{children}</>,
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

describe('Alphabet Full-Screen Activity & Popup Redesign', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  test('all 26 alphabets (A to Z) have unique activity definitions in ALPHABET_ACTIVITIES', () => {
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    expect(letters.length).toBe(26);

    letters.forEach((char) => {
      const actDef = ALPHABET_ACTIVITIES[char];
      expect(actDef).toBeDefined();
      expect(actDef.character).toBeTruthy();
      expect(actDef.object).toBeTruthy();
      expect(actDef.characterName).toBeTruthy();
      expect(actDef.objectName).toBeTruthy();
      expect(actDef.actionText).toBeTruthy();
      expect(actDef.videoTitle).toBeTruthy();
    });
  });

  test('every letter A to Z has its own relevant animated video and HTML5 player', () => {
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    letters.forEach((char) => {
      const html = buildAlphabetVideoHtml(char, ALPHABET_ACTIVITIES[char]);
      expect(html).toContain('id="alphabetVideo"');
      expect(html).toContain('id="animCanvas"');
      expect(html).toContain(`VIDEO • LETTER ${char}`);
      expect(html).toContain('togglePlay');
      expect(html).toContain('replayVideo');
    });

    // Verify Letter A has specific rabbit and apple interactive scene without legacy video
    const htmlA = buildAlphabetVideoHtml('A', ALPHABET_ACTIVITIES.A);
    expect(htmlA).toContain('drawRabbit');
    expect(htmlA).toContain('drawApple');
    expect(htmlA).not.toContain('apple_video.mp4');
    expect(htmlA).toContain('letter_a_en.mp3');

    // Verify all 26 letters use responsive canvas animation + synchronized SFX without static JPGs
    letters.forEach((char) => {
      const html = buildAlphabetVideoHtml(char, ALPHABET_ACTIVITIES[char]);
      expect(html).toContain('drawLetterScene');
      expect(html).toContain('SfxEngine');
      expect(html).toContain('resizeCanvas');
      expect(html).toContain('voicePlayedInCycle');
      expect(html).not.toContain(`letter_${char.toLowerCase()}.jpg`);
    });
  });

  test('generated HTML scripts for all 26 letters are syntactically valid JavaScript', () => {
    const vm = require('vm');
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    letters.forEach((char) => {
      const html = buildAlphabetVideoHtml(char, ALPHABET_ACTIVITIES[char]);
      const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
      expect(scriptMatch).not.toBeNull();
      expect(() => new vm.Script(scriptMatch[1])).not.toThrow();
    });
  });

  test('AlphabetActivityView renders correctly for each of the 26 letters with controls', () => {
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    letters.forEach((char) => {
      let renderer;
      act(() => {
        renderer = ReactTestRenderer.create(
          <AlphabetActivityView
            letter={char}
            onReplay={jest.fn()}
            isSoundOn={true}
          />
        );
      });

      const root = renderer.root;
      const actDef = ALPHABET_ACTIVITIES[char];

      // Verify character name is rendered
      const foundChar = root.findAll((node) => {
        const text = Array.isArray(node.props?.children)
          ? node.props.children.join('')
          : typeof node.props?.children === 'string'
          ? node.props.children
          : '';
        return text.includes(actDef.characterName);
      });
      expect(foundChar.length).toBeGreaterThan(0);

      // Verify object name is rendered
      const foundObj = root.findAll((node) => {
        const text = Array.isArray(node.props?.children)
          ? node.props.children.join('')
          : typeof node.props?.children === 'string'
          ? node.props.children
          : '';
        return text.includes(actDef.objectName);
      });
      expect(foundObj.length).toBeGreaterThan(0);

      act(() => {
        renderer.unmount();
      });
    });
  });

  test('LetterDetailModal renders full-screen 50/50 layout with all controls for Letter A', () => {
    const itemA = ALPHABET_DATA.find((x) => x.letter === 'A');
    const onClose = jest.fn();
    const onSpeak = jest.fn();
    const onNext = jest.fn();
    const onPrevious = jest.fn();
    const onToggleSound = jest.fn();
    const onToggleVoiceLang = jest.fn();
    const onReset = jest.fn();

    let renderer;
    act(() => {
      renderer = ReactTestRenderer.create(
        <LetterDetailModal
          visible={true}
          item={itemA}
          onClose={onClose}
          onSpeak={onSpeak}
          onPrevious={onPrevious}
          onNext={onNext}
          isLast={false}
          isSoundOn={true}
          onToggleSound={onToggleSound}
          voiceLang="en"
          onToggleVoiceLang={onToggleVoiceLang}
          onReset={onReset}
          level="Nursery"
          isLearned={false}
        />
      );
    });

    const root = renderer.root;

    // Check that large dual alphabet "A a" exists
    const dualLetters = root.findAll((node) => {
      const text = Array.isArray(node.props?.children)
        ? node.props.children.join('')
        : typeof node.props?.children === 'string'
        ? node.props.children
        : '';
      return text.includes('A a');
    });
    expect(dualLetters.length).toBeGreaterThan(0);

    // Check that title "A for Apple" exists
    const wordTitle = root.findAll((node) => {
      const text = Array.isArray(node.props?.children)
        ? node.props.children.join('')
        : typeof node.props?.children === 'string'
        ? node.props.children
        : '';
      return text.includes('A for Apple');
    });
    expect(wordTitle.length).toBeGreaterThan(0);

    // Check that Hindi meaning "Apple means सेब" exists
    const hindiMeaning = root.findAll((node) => {
      const text = Array.isArray(node.props?.children)
        ? node.props.children.join('')
        : typeof node.props?.children === 'string'
        ? node.props.children
        : '';
      return text.includes('Apple means सेब');
    });
    expect(hindiMeaning.length).toBeGreaterThan(0);

    // Check that roman transliteration "Apple means Seb" exists
    const romanMeaning = root.findAll((node) => {
      const text = Array.isArray(node.props?.children)
        ? node.props.children.join('')
        : typeof node.props?.children === 'string'
        ? node.props.children
        : '';
      return text.includes('Apple means Seb');
    });
    expect(romanMeaning.length).toBeGreaterThan(0);

    // Check that character Rabbit exists
    const charFound = root.findAll((node) => {
      const text = Array.isArray(node.props?.children)
        ? node.props.children.join('')
        : typeof node.props?.children === 'string'
        ? node.props.children
        : '';
      return text.includes('Rabbit');
    });
    expect(charFound.length).toBeGreaterThan(0);

    // Verify 'Next' navigation button exists and 'Finish' is removed
    const nextBtn = root.findAll((node) => {
      const text = Array.isArray(node.props?.children)
        ? node.props.children.join('')
        : typeof node.props?.children === 'string'
        ? node.props.children
        : '';
      return text === 'Next';
    });
    expect(nextBtn.length).toBeGreaterThan(0);

    const finishBtn = root.findAll((node) => {
      const text = Array.isArray(node.props?.children)
        ? node.props.children.join('')
        : typeof node.props?.children === 'string'
        ? node.props.children
        : '';
      return text === 'Finish';
    });
    expect(finishBtn.length).toBe(0);

    act(() => {
      renderer.unmount();
    });
  });

  test('LetterDetailModal renders correctly for subsequent letters B and Z without loading A video', () => {
    ['B', 'Z'].forEach((letterChar) => {
      const item = ALPHABET_DATA.find((x) => x.letter === letterChar);
      let renderer;
      act(() => {
        renderer = ReactTestRenderer.create(
          <LetterDetailModal
            visible={true}
            item={item}
            onClose={jest.fn()}
            onSpeak={jest.fn()}
            onPrevious={jest.fn()}
            onNext={jest.fn()}
            isLast={letterChar === 'Z'}
            isSoundOn={true}
            onToggleSound={jest.fn()}
            voiceLang="en"
            onToggleVoiceLang={jest.fn()}
            level="Nursery"
            isLearned={false}
          />
        );
      });

      const root = renderer.root;
      const actDef = ALPHABET_ACTIVITIES[letterChar];

      // Must find this letter's character name
      const found = root.findAll((node) => {
        const text = Array.isArray(node.props?.children)
          ? node.props.children.join('')
          : typeof node.props?.children === 'string'
          ? node.props.children
          : '';
        return text.includes(actDef.characterName);
      });
      expect(found.length).toBeGreaterThan(0);

      // Must find this letter's dual alphabet
      const dual = root.findAll((node) => {
        const text = Array.isArray(node.props?.children)
          ? node.props.children.join('')
          : typeof node.props?.children === 'string'
          ? node.props.children
          : '';
        return text.includes(`${letterChar} ${letterChar.toLowerCase()}`);
      });
      expect(dual.length).toBeGreaterThan(0);

      act(() => {
        renderer.unmount();
      });
    });
  });

  test('CompactCompletionModal renders compact celebration popup with All Done and action buttons', () => {
    const onReset = jest.fn();
    const onClose = jest.fn();

    let renderer;
    act(() => {
      renderer = ReactTestRenderer.create(
        <CompactCompletionModal
          visible={true}
          totalLetters={26}
          onReset={onReset}
          onClose={onClose}
        />
      );
    });

    const root = renderer.root;

    // Must find "All Done! 🎉"
    const titleNode = root.findAll((node) => {
      const text = Array.isArray(node.props?.children)
        ? node.props.children.join('')
        : typeof node.props?.children === 'string'
        ? node.props.children
        : '';
      return text.includes('All Done! 🎉');
    });
    expect(titleNode.length).toBeGreaterThan(0);

    // Must find trophy emoji
    const trophyNode = root.findAll((node) => {
      const text = typeof node.props?.children === 'string' ? node.props.children : '';
      return text === '🏆';
    });
    expect(trophyNode.length).toBeGreaterThan(0);

    // Must find 26/26 letters badge
    const countBadge = root.findAll((node) => {
      const text = Array.isArray(node.props?.children)
        ? node.props.children.join('')
        : typeof node.props?.children === 'string'
        ? node.props.children
        : '';
      return text.includes('26/26 Letters');
    });
    expect(countBadge.length).toBeGreaterThan(0);

    // Must find "Learn Again" and "Got It! 👍" buttons
    const learnAgainBtn = root.findAll((node) => {
      const text = Array.isArray(node.props?.children)
        ? node.props.children.join('')
        : typeof node.props?.children === 'string'
        ? node.props.children
        : '';
      return text.includes('Learn Again');
    });
    expect(learnAgainBtn.length).toBeGreaterThan(0);

    const gotItBtn = root.findAll((node) => {
      const text = Array.isArray(node.props?.children)
        ? node.props.children.join('')
        : typeof node.props?.children === 'string'
        ? node.props.children
        : '';
      return text.includes('Got It! 👍');
    });
    expect(gotItBtn.length).toBeGreaterThan(0);

    act(() => {
      renderer.unmount();
    });
  });

  test('LetterCard strictly reflects locked vs unlocked state', () => {
    const itemC = ALPHABET_DATA.find((x) => x.letter === 'C');
    const metrics = {
      letterFontSize: 28,
      emojiFontSize: 22,
      wordFontSize: 12,
      badgeSize: 24,
      soundIconSize: 14,
      checkIconSize: 14,
      starSize: 14,
    };

    // 1. Locked state (e.g. Letter C locked initially)
    let lockedRenderer;
    act(() => {
      lockedRenderer = ReactTestRenderer.create(
        <LetterCard
          item={itemC}
          selected={false}
          cardWidth={100}
          cardHeight={120}
          onPress={jest.fn()}
          isCompleted={false}
          isNextTarget={false}
          isLocked={true}
          metrics={metrics}
        />
      );
    });

    const lockedIcons = lockedRenderer.root.findAll((node) => node.props?.name === 'lock');
    expect(lockedIcons.length).toBeGreaterThan(0);

    const lockedVolumeIcons = lockedRenderer.root.findAll((node) => node.props?.name === 'volume-up');
    expect(lockedVolumeIcons.length).toBe(0);

    act(() => {
      lockedRenderer.unmount();
    });

    // 2. Unlocked state
    let unlockedRenderer;
    act(() => {
      unlockedRenderer = ReactTestRenderer.create(
        <LetterCard
          item={itemC}
          selected={false}
          cardWidth={100}
          cardHeight={120}
          onPress={jest.fn()}
          isCompleted={false}
          isNextTarget={true}
          isLocked={false}
          metrics={metrics}
        />
      );
    });

    const unlockedLockIcons = unlockedRenderer.root.findAll((node) => node.props?.name === 'lock');
    expect(unlockedLockIcons.length).toBe(0);

    const unlockedVolumeIcons = unlockedRenderer.root.findAll((node) => node.props?.name === 'volume-up');
    expect(unlockedVolumeIcons.length).toBeGreaterThan(0);

    act(() => {
      unlockedRenderer.unmount();
    });
  });

  test('LetterDetailModal unmounts AlphabetActivityView when closed to save memory and stop audio', () => {
    const itemA = ALPHABET_DATA.find((x) => x.letter === 'A');
    let renderer;
    act(() => {
      renderer = ReactTestRenderer.create(
        <LetterDetailModal
          visible={false}
          item={itemA}
          onClose={jest.fn()}
          onSpeak={jest.fn()}
          onPrevious={jest.fn()}
          onNext={jest.fn()}
          isLast={false}
          isSoundOn={true}
          onToggleSound={jest.fn()}
          voiceLang="en"
          onToggleVoiceLang={jest.fn()}
          level="Nursery"
          isLearned={false}
        />
      );
    });

    const activityNodes = renderer.root.findAllByType(AlphabetActivityView);
    expect(activityNodes.length).toBe(0);

    act(() => {
      renderer.unmount();
    });
  });
});
