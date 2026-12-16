import React from 'react';
import { Text, TouchableOpacity } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import HomeScreen from '../src/screens/Main/HomeScreen';

const mockNavigate = jest.fn();

jest.mock('@react-navigation/native', () => {
  const actualNav = jest.requireActual('@react-navigation/native');
  const ReactModule = require('react');
  return {
    ...actualNav,
    useFocusEffect: (cb) => {
      ReactModule.useEffect(() => cb(), [cb]);
    },
  };
});

jest.mock('../src/services/videoService', () => {
  const actual = jest.requireActual('../src/services/videoService');
  return {
    ...actual,
    __esModule: true,
    default: {
      ...actual.default,
      fetchVideos: jest.fn(() => Promise.resolve(actual.default.getInitialVideos())),
    },
  };
});

describe('HomeScreen Redesigned Layout Tests', () => {
  jest.setTimeout(20000);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders greeting, Daily Goal, All Videos, Classes, and bottom navigation', async () => {
    const navigation = { navigate: mockNavigate, goBack: jest.fn(), canGoBack: () => false };
    let tree;
    await ReactTestRenderer.act(async () => {
      tree = ReactTestRenderer.create(<HomeScreen navigation={navigation} />);
    });

    const texts = tree.root.findAllByType(Text).map((node) => {
      const c = node.props.children;
      return Array.isArray(c) ? c.join('') : String(c || '');
    });

    expect(texts.some((t) => t.includes('Daily Goal'))).toBe(true);
    expect(texts.some((t) => t.includes('12 / 14 Lessons'))).toBe(true);
    expect(texts.some((t) => t.includes('All Videos'))).toBe(true);
    expect(texts.some((t) => t.includes('Classes'))).toBe(true);
    expect(texts.some((t) => t === 'Nursery')).toBe(true);
    expect(texts.some((t) => t === 'LKG')).toBe(true);
    expect(texts.some((t) => t === 'UKG')).toBe(true);
    expect(texts.some((t) => t === 'Class 1')).toBe(true);

    // Tapping Nursery card navigates to NurseryHome
    const nurseryBtn = tree.root.findAllByType(TouchableOpacity).find(
      (n) => n.props.accessibilityLabel === 'Open Nursery'
    );
    expect(nurseryBtn).toBeTruthy();

    await ReactTestRenderer.act(async () => {
      nurseryBtn.props.onPress();
    });
    expect(mockNavigate).toHaveBeenCalledWith('NurseryHome');

    await ReactTestRenderer.act(async () => {
      tree.unmount();
    });
  });

  it('navigates cleanly for See all Videos, See all Classes, and Bottom tabs', async () => {
    const navigation = { navigate: mockNavigate, goBack: jest.fn(), canGoBack: () => false };
    let tree;
    await ReactTestRenderer.act(async () => {
      tree = ReactTestRenderer.create(<HomeScreen navigation={navigation} />);
    });

    const seeAllVideos = tree.root.findAllByType(TouchableOpacity).find(
      (n) => n.props.accessibilityLabel === 'See all videos'
    );
    const seeAllClasses = tree.root.findAllByType(TouchableOpacity).find(
      (n) => n.props.accessibilityLabel === 'See all classes'
    );
    const gamesTab = tree.root.findAllByType(TouchableOpacity).find(
      (n) => n.props.accessibilityRole === 'tab' && n.props.accessibilityLabel === 'Games'
    );

    await ReactTestRenderer.act(async () => {
      seeAllVideos.props.onPress();
      seeAllClasses.props.onPress();
      gamesTab.props.onPress();
    });

    expect(mockNavigate).toHaveBeenCalledWith('VideoScreen');
    expect(mockNavigate).toHaveBeenCalledWith('MyClasses');
    expect(mockNavigate).toHaveBeenCalledWith('GameScreen');

    await ReactTestRenderer.act(async () => {
      tree.unmount();
    });
  });
});
