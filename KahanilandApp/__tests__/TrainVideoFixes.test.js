import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { FlatList, TouchableOpacity, Image } from 'react-native';
import TrainVideo, { FullscreenVideoPlayer, getVideoYouTubeId } from '../src/screens/common/TrainVideo';
import videoService, { OFFICIAL_CHANNEL_VIDEO_IDS } from '../src/services/videoService';

jest.mock('@react-navigation/native', () => {
  const ReactModule = require('react');
  return {
    useNavigation: () => ({
      navigate: jest.fn(),
      goBack: jest.fn(),
      canGoBack: () => true,
    }),
    useRoute: () => ({ params: {} }),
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

describe('TrainVideo Component Comprehensive Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('getVideoYouTubeId extraction and resilience', () => {
    test('extracts YouTube ID from direct 11-char string', () => {
      expect(getVideoYouTubeId('ep7wNxSP-rM')).toBe('ep7wNxSP-rM');
    });

    test('extracts YouTube ID from standard youtube_url', () => {
      expect(getVideoYouTubeId({ youtube_url: 'https://www.youtube.com/watch?v=cPG27e9TMxg' })).toBe('cPG27e9TMxg');
    });

    test('extracts YouTube ID from youtu.be short URL', () => {
      expect(getVideoYouTubeId({ youtube_url: 'https://youtu.be/FYHlm5j8ezo' })).toBe('FYHlm5j8ezo');
    });

    test('correctly resolves youtube_url when id is a database number', () => {
      const dbItem = {
        id: 15,
        youtube_url: 'https://www.youtube.com/watch?v=wDIrAYsUb5Q',
        title: 'Story 15',
      };
      expect(getVideoYouTubeId(dbItem)).toBe('wDIrAYsUb5Q');
    });

    test('correctly resolves youtube_id property', () => {
      expect(getVideoYouTubeId({ youtube_id: 'FgrWVfgDh0M' })).toBe('FgrWVfgDh0M');
    });

    test('returns null gracefully for invalid or empty inputs', () => {
      expect(getVideoYouTubeId(null)).toBeNull();
      expect(getVideoYouTubeId(undefined)).toBeNull();
      expect(getVideoYouTubeId({})).toBeNull();
      expect(getVideoYouTubeId('invalid_string')).toBeNull();
    });
  });

  describe('TrainVideo Carousel and Smooth Auto-Scroll', () => {
    test('mounts FlatList with visible scroll indicator and subview clipping disabled', () => {
      let renderer;
      act(() => {
        renderer = ReactTestRenderer.create(<TrainVideo />);
      });

      const root = renderer.root;
      const flatList = root.findByType(FlatList);
      expect(flatList).toBeDefined();

      // Requirement 5: scrollbar indicator enabled
      expect(flatList.props.showsHorizontalScrollIndicator).toBe(true);

      // Requirement 8: subview clipping disabled so cards never disappear/flicker
      expect(flatList.props.removeClippedSubviews).toBe(false);

      act(() => {
        renderer.unmount();
      });
    });

    test('auto-scroll advances smoothly over time without manual scrolling', () => {
      let renderer;
      act(() => {
        renderer = ReactTestRenderer.create(<TrainVideo />);
      });

      const root = renderer.root;
      const flatList = root.findByType(FlatList);

      // Mock scrollToOffset on FlatList instance
      const scrollToOffsetMock = jest.fn();
      flatList.instance.scrollToOffset = scrollToOffsetMock;

      // Simulate onLayout and onContentSizeChange measurement
      act(() => {
        flatList.props.onLayout({ nativeEvent: { layout: { width: 360, height: 200 } } });
        flatList.props.onContentSizeChange(2500, 200);
      });

      // Advance timers by 200ms (multiple 25ms animation ticks)
      act(() => {
        jest.advanceTimersByTime(200);
      });

      // scrollToOffset should have been called smoothly with incremental offsets
      expect(scrollToOffsetMock).toHaveBeenCalled();
      const lastCall = scrollToOffsetMock.mock.calls[scrollToOffsetMock.mock.calls.length - 1][0];
      expect(lastCall.animated).toBe(false);
      expect(lastCall.offset).toBeGreaterThan(0);

      act(() => {
        renderer.unmount();
      });
    });

    test('pauses auto-scroll on user interaction and resumes after inactivity', () => {
      let renderer;
      act(() => {
        renderer = ReactTestRenderer.create(<TrainVideo />);
      });

      const root = renderer.root;
      const flatList = root.findByType(FlatList);

      const scrollToOffsetMock = jest.fn();
      flatList.instance.scrollToOffset = scrollToOffsetMock;

      act(() => {
        flatList.props.onLayout({ nativeEvent: { layout: { width: 360, height: 200 } } });
        flatList.props.onContentSizeChange(2500, 200);
      });

      // User starts dragging/touching
      act(() => {
        flatList.props.onTouchStart();
        flatList.props.onScrollBeginDrag({ nativeEvent: { contentOffset: { x: 120 } } });
      });

      scrollToOffsetMock.mockClear();

      // Timers advance while user is interacting -> auto-scroll MUST be paused
      act(() => {
        jest.advanceTimersByTime(200);
      });
      expect(scrollToOffsetMock).not.toHaveBeenCalled();

      // User finishes drag
      act(() => {
        flatList.props.onScrollEndDrag({
          nativeEvent: { contentOffset: { x: 150 }, velocity: { x: 0 } },
        });
      });

      // Before resume delay (e.g. 500ms) -> still paused
      act(() => {
        jest.advanceTimersByTime(500);
      });
      expect(scrollToOffsetMock).not.toHaveBeenCalled();

      // After resume delay (e.g. 2000ms total) -> resumes auto-scroll
      act(() => {
        jest.advanceTimersByTime(1600);
      });
      expect(scrollToOffsetMock).toHaveBeenCalled();

      act(() => {
        renderer.unmount();
      });
    });

    test('smoothly returns to the beginning when reaching the end of the list', () => {
      let renderer;
      act(() => {
        renderer = ReactTestRenderer.create(<TrainVideo />);
      });

      const root = renderer.root;
      const flatList = root.findByType(FlatList);

      const scrollToOffsetMock = jest.fn();
      flatList.instance.scrollToOffset = scrollToOffsetMock;

      // maxScroll = 310 - 300 = 10px
      act(() => {
        flatList.props.onLayout({ nativeEvent: { layout: { width: 300, height: 200 } } });
        flatList.props.onContentSizeChange(310, 200);
      });

      // Advance timers so auto-scroll ticks past 10px and triggers return to beginning
      act(() => {
        jest.advanceTimersByTime(500); // ~17px reached
      });

      // Advance timers past the return pause (500ms)
      act(() => {
        jest.advanceTimersByTime(600);
      });

      // Should have triggered return to beginning with animated: true
      const returnCall = scrollToOffsetMock.mock.calls.find((call) => call[0].offset === 0 && call[0].animated === true);
      expect(returnCall).toBeDefined();

      act(() => {
        renderer.unmount();
      });
    });

    test('manual navigation arrows pause and smoothly step scroll', () => {
      let renderer;
      act(() => {
        renderer = ReactTestRenderer.create(<TrainVideo />);
      });

      const root = renderer.root;
      const flatList = root.findByType(FlatList);

      const scrollToOffsetMock = jest.fn();
      flatList.instance.scrollToOffset = scrollToOffsetMock;

      act(() => {
        flatList.props.onLayout({ nativeEvent: { layout: { width: 360, height: 200 } } });
        flatList.props.onContentSizeChange(2500, 200);
      });

      const touchables = root.findAllByType(TouchableOpacity);
      expect(touchables.length).toBeGreaterThanOrEqual(2);

      // Press right arrow
      act(() => {
        touchables[touchables.length - 1].props.onPress();
      });

      expect(scrollToOffsetMock).toHaveBeenCalledWith(
        expect.objectContaining({ animated: true })
      );

      act(() => {
        renderer.unmount();
      });
    });

    test('pauses auto-scroll when isPlaying is true', () => {
      let renderer;
      act(() => {
        renderer = ReactTestRenderer.create(<TrainVideo isPlaying={true} />);
      });

      const root = renderer.root;
      const flatList = root.findByType(FlatList);

      const scrollToOffsetMock = jest.fn();
      flatList.instance.scrollToOffset = scrollToOffsetMock;

      act(() => {
        flatList.props.onLayout({ nativeEvent: { layout: { width: 360, height: 200 } } });
        flatList.props.onContentSizeChange(2500, 200);
      });

      act(() => {
        jest.advanceTimersByTime(500);
      });

      // Should not scroll when video is playing
      expect(scrollToOffsetMock).not.toHaveBeenCalled();

      act(() => {
        renderer.unmount();
      });
    });
  });

  describe('FullscreenVideoPlayer Component', () => {
    test('renders correctly when visible with video object', () => {
      let renderer;
      const mockClose = jest.fn();
      const mockVideo = {
        id: 'ep7wNxSP-rM',
        title: 'Suno Kahani',
      };

      act(() => {
        renderer = ReactTestRenderer.create(
          <FullscreenVideoPlayer
            visible={true}
            video={mockVideo}
            onClose={mockClose}
          />
        );
      });

      expect(renderer).toBeDefined();
      const root = renderer.root;
      expect(root).toBeDefined();

      act(() => {
        renderer.unmount();
      });
    });

    test('returns null when visible is false', () => {
      let renderer;
      act(() => {
        renderer = ReactTestRenderer.create(
          <FullscreenVideoPlayer
            visible={false}
            video={{ id: 'ep7wNxSP-rM' }}
            onClose={jest.fn()}
          />
        );
      });

      expect(renderer.toJSON()).toBeNull();

      act(() => {
        renderer.unmount();
      });
    });
  });
});
