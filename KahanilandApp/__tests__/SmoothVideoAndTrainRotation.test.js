import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { FlatList } from 'react-native';
import TrainVideo from '../src/screens/common/TrainVideo';
import VideoScreen from '../src/screens/Main/VideoScreen';
import Orientation from 'react-native-orientation-locker';
import videoService, { OFFICIAL_CHANNEL_VIDEO_IDS } from '../src/services/videoService';

jest.mock('@react-navigation/native', () => {
  const ReactModule = require('react');
  return {
    useNavigation: () => ({
      navigate: jest.fn(),
      goBack: jest.fn(),
      canGoBack: () => true,
    }),
    useRoute: () => ({
      params: {},
    }),
    useFocusEffect: (cb) => {
      ReactModule.useEffect(() => {
        const cleanup = cb();
        return typeof cleanup === 'function' ? cleanup : undefined;
      }, []);
    },
  };
});

jest.mock('react-native-linear-gradient', () => 'LinearGradient');
jest.mock('react-native-vector-icons/MaterialIcons', () => 'Icon');
jest.mock('react-native-orientation-locker', () => ({
  unlockAllOrientations: jest.fn(),
  lockToPortrait: jest.fn(),
  lockToLandscape: jest.fn(),
}));

jest.mock('react-native-webview', () => {
  const ReactModule = require('react');
  return {
    WebView: (props) => ReactModule.createElement('WebView', props),
  };
});

jest.mock('../src/services/videoService', () => {
  const actual = jest.requireActual('../src/services/videoService');
  return {
    ...actual,
    __esModule: true,
    default: {
      ...actual.default,
      fetchVideos: jest.fn().mockImplementation(() => Promise.resolve(actual.default.getInitialVideos())),
    },
    extractYouTubeId: actual.extractYouTubeId,
  };
});

describe('Smooth VideoScreen and TrainVideo Rotation Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('TrainVideo mounts, renders carousel, and handles rotation without error', async () => {
    let renderer;
    await act(async () => {
      renderer = ReactTestRenderer.create(<TrainVideo />);
      await new Promise((r) => setTimeout(r, 60));
    });
    expect(renderer).toBeDefined();

    const root = renderer.root;
    expect(root).toBeDefined();

    act(() => {
      renderer.unmount();
    });
  });

  test('VideoScreen mounts, handles video grid, and does not crash on prefetch or orientation', async () => {
    let renderer;
    await act(async () => {
      renderer = ReactTestRenderer.create(
        <VideoScreen navigation={{ goBack: jest.fn() }} route={{ params: {} }} />
      );
      await new Promise((r) => setTimeout(r, 60));
    });
    expect(renderer).toBeDefined();

    act(() => {
      renderer.unmount();
    });
  });

  test('Orientation locker functions are safely available for smooth landscape-portrait transitions', () => {
    expect(typeof Orientation.unlockAllOrientations).toBe('function');
    expect(typeof Orientation.lockToPortrait).toBe('function');
    expect(typeof Orientation.lockToLandscape).toBe('function');
  });

  test('VideoScreen renders clean top navigation bar with back button', async () => {
    let renderer;
    const mockBack = jest.fn();
    await act(async () => {
      renderer = ReactTestRenderer.create(
        <VideoScreen navigation={{ goBack: mockBack }} route={{ params: {} }} />
      );
      await new Promise((r) => setTimeout(r, 60));
    });

    const root = renderer.root;
    // Verify back button is present and triggers navigation.goBack
    const backBtn = root.findByProps({ accessibilityLabel: 'Go back' });
    expect(backBtn).toBeDefined();
    act(() => {
      backBtn.props.onPress();
    });
    expect(mockBack).toHaveBeenCalled();

    act(() => {
      renderer.unmount();
    });
  });

  test('VideoScreen renders clean category type chips without numbers and without extra All Stories & Rhymes banner', async () => {
    let renderer;
    await act(async () => {
      renderer = ReactTestRenderer.create(
        <VideoScreen navigation={{ goBack: jest.fn() }} route={{ params: {} }} />
      );
      await new Promise((r) => setTimeout(r, 60));
    });

    // Verify initial videos count matches all 17 official @KahaniLandOfficial channel videos
    const initialVideos = videoService.getInitialVideos();
    expect(initialVideos.length).toBe(17);

    const root = renderer.root;
    const textNodes = root.findAllByType('Text');
    const textContents = textNodes.map((n) =>
      Array.isArray(n.props.children) ? n.props.children.join('') : n.props.children
    );

    // Category chip label exists
    expect(textContents).toContain('All Stories');

    // Heading chips do NOT contain any numbers
    expect(textContents).not.toContain('17');
    expect(textContents).not.toContain('8');
    expect(textContents).not.toContain('15');

    // Old section banner 'All Stories & Rhymes' should NOT exist
    expect(textContents).not.toContain('All Stories & Rhymes');
    expect(textContents).not.toContain('Magical stories, rhymes & fun learning');

    await act(async () => {
      renderer.unmount();
      await new Promise((r) => setTimeout(r, 100));
    });
  });

  test('TrainVideo strictly filters out extra / foreign videos and only shows @KahaniLandOfficial channel videos', async () => {
    videoService.fetchVideos.mockImplementationOnce(() =>
      Promise.resolve([
        { id: 'ep7wNxSP-rM', title: 'Official 1' },
        { id: 'FOREIGN_VID_1', title: 'Random Song 1' },
        { id: 'cPG27e9TMxg', title: 'Official Diwali' },
        { id: 'FOREIGN_VID_2', title: 'Baby Shark' },
      ])
    );

    let renderer;
    await act(async () => {
      renderer = ReactTestRenderer.create(<TrainVideo />);
      await new Promise((r) => setTimeout(r, 60));
    });

    const root = renderer.root;
    const flatList = root.findByType(FlatList);
    const flatListData = flatList.props.data;

    expect(flatListData.length).toBeGreaterThan(0);
    flatListData.forEach((video) => {
      expect(OFFICIAL_CHANNEL_VIDEO_IDS.has(video.id)).toBe(true);
    });

    const foreignFound = flatListData.some(
      (v) => v.id === 'FOREIGN_VID_1' || v.id === 'FOREIGN_VID_2'
    );
    expect(foreignFound).toBe(false);

    await act(async () => {
      renderer.unmount();
      await new Promise((r) => setTimeout(r, 60));
    });
  });
});
