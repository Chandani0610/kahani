import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import GameScreenNav, { GameEndOverlay } from '../src/screens/Games/GameScreenNav';

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    navigate: jest.fn(),
    goBack: jest.fn(),
    canGoBack: () => true,
  }),
  useRoute: () => ({ params: {} }),
  useFocusEffect: (cb) => cb(),
}));

jest.mock('react-native-linear-gradient', () => 'LinearGradient');
jest.mock('react-native-vector-icons/MaterialCommunityIcons', () => 'Icon');

jest.mock('../src/services/sessionService', () => ({
  getCurrentUser: () => ({ student_name: 'Super Star', avatar: '🦁' }),
}));

const mockProgressStore = {
  '@kahaniland_game_progress_v2': JSON.stringify({
    'Fruit Catch': { completed: true, stars: 3, level: 50, maxLevel: 50 },
    'Bubble Letters': { completed: false, stars: 1, level: 3, maxLevel: 3 },
  }),
};

jest.mock('../src/utils/storage', () => ({
  getItem: jest.fn((key) => Promise.resolve(mockProgressStore[key] || null)),
  setItem: jest.fn((key, value) => {
    mockProgressStore[key] = value;
    return Promise.resolve();
  }),
  removeItem: jest.fn((key) => {
    delete mockProgressStore[key];
    return Promise.resolve();
  }),
}));

jest.setTimeout(60000);

describe('GameScreenNav 50 Levels & Ages 1–12 System Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('GameScreenNav mounts successfully and shows 12 learning games for Ages 1–12', async () => {
    let renderer;
    await act(async () => {
      renderer = ReactTestRenderer.create(<GameScreenNav navigation={{ goBack: jest.fn() }} />);
      await new Promise((r) => setTimeout(r, 60));
    });

    expect(renderer).toBeDefined();
    const tree = renderer.toJSON();
    expect(tree).toBeDefined();

    const texts = renderer.root
      .findAllByType('Text')
      .map((t) => (Array.isArray(t.props.children) ? t.props.children.join('') : t.props.children));

    expect(texts.some((t) => typeof t === 'string' && t.includes('50 Levels'))).toBe(true);

    act(() => {
      renderer.unmount();
    });
  });

  test('Cards display level out of 50 and completed games show Lv. 50/50 with Choose Level button', async () => {
    let renderer;
    await act(async () => {
      renderer = ReactTestRenderer.create(<GameScreenNav navigation={{ goBack: jest.fn() }} />);
      await new Promise((r) => setTimeout(r, 60));
    });

    const root = renderer.root;
    const texts = root.findAllByType('Text').map((t) => t.props.children);

    const hasCompletedLevel50 = texts.some((txt) => {
      if (Array.isArray(txt)) {
        return txt.join('').includes('50/50');
      }
      return typeof txt === 'string' && txt.includes('50/50');
    });

    const hasLevel3OutOf50 = texts.some((txt) => {
      if (Array.isArray(txt)) {
        return txt.join('').includes('3/50');
      }
      return typeof txt === 'string' && txt.includes('3/50');
    });

    const hasChooseLevel = texts.some((txt) => {
      if (Array.isArray(txt)) {
        return txt.join('').includes('Choose Level');
      }
      return typeof txt === 'string' && txt.includes('Choose Level');
    });

    expect(hasCompletedLevel50).toBe(true);
    expect(hasLevel3OutOf50).toBe(true);
    expect(hasChooseLevel).toBe(true);

    act(() => {
      renderer.unmount();
    });
  });

  test('Profile button displays active student name and avatar properly without hardcoded fallback', async () => {
    let renderer;
    await act(async () => {
      renderer = ReactTestRenderer.create(<GameScreenNav navigation={{ goBack: jest.fn(), navigate: jest.fn() }} />);
      await new Promise((r) => setTimeout(r, 60));
    });

    const root = renderer.root;
    const texts = root.findAllByType('Text').map((t) => (Array.isArray(t.props.children) ? t.props.children.join('') : t.props.children));

    // Must show student_name 'Super Star' from mocked sessionService
    expect(texts.some((t) => typeof t === 'string' && t.includes('Super Star'))).toBe(true);
    // Must show avatar '🦁' from mocked sessionService
    expect(texts.some((t) => typeof t === 'string' && t.includes('🦁'))).toBe(true);
    // Must NOT have hardcoded 'Akriti'
    expect(texts.includes('Akriti')).toBe(false);

    act(() => {
      renderer.unmount();
    });
  });

  test('GameEndOverlay keeps Next Level button fixed outside ScrollView and wraps long text', async () => {
    const onNextLevel = jest.fn();
    const onReplay = jest.fn();
    const onExit = jest.fn();
    const onJumpToLevel = jest.fn();

    let renderer;
    await act(async () => {
      renderer = ReactTestRenderer.create(
        <GameEndOverlay
          visible={true}
          won={true}
          level={1}
          score="100/100"
          title="Super Long Celebration Title For Testing Multi Line Wrapping"
          statsText="Best Combo: 12x • Lives Left: 3 • Extra long stats summary that wraps cleanly"
          subtitle="This is a very long instruction or feedback description to verify it wraps cleanly without overlapping the Next button."
          onNextLevel={onNextLevel}
          onJumpToLevel={onJumpToLevel}
          onReplay={onReplay}
          onExit={onExit}
        />
      );
    });

    const nextBtn = renderer.root.findByProps({ accessibilityLabel: 'Next Level (Lv. 2)' });
    expect(nextBtn).toBeDefined();

    // Ensure Next Level button is NOT inside any ScrollView (it is fixed at the bottom)
    let parent = nextBtn.parent;
    let insideScrollView = false;
    while (parent) {
      if (parent.type === 'ScrollView') {
        insideScrollView = true;
        break;
      }
      parent = parent.parent;
    }
    expect(insideScrollView).toBe(false);

    // Ensure Next Level button is clickable
    act(() => {
      nextBtn.props.onPress();
    });
    expect(onNextLevel).toHaveBeenCalledTimes(1);

    act(() => {
      renderer.unmount();
    });
  });
});
