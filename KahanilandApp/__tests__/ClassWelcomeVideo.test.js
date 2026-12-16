import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import NurseryHome from '../src/screens/nursery/NurseryHome';
import LkgHome from '../src/screens/lkg/LkgHome';
import UkgHome from '../src/screens/ukg/UkgHome';
import Class1Home from '../src/screens/class/class1/Class1Home';
import Class2Home from '../src/screens/class/class2/Class2Home';
import Class3Home from '../src/screens/class/class3/Class3Home';
import Class4Home from '../src/screens/class/class4/Class4Home';
import Class5Home from '../src/screens/class/class5/Class5Home';

const mockNavigate = jest.fn();
const mockGoBack = jest.fn();

jest.mock('@react-navigation/native', () => {
  const actualNav = jest.requireActual('@react-navigation/native');
  const ReactModule = require('react');
  return {
    ...actualNav,
    useNavigation: () => ({
      navigate: mockNavigate,
      goBack: mockGoBack,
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

describe('Class Home Welcome Video Auto Full-Screen & Reveal (Nursery, LKG, UKG, Class 1-5)', () => {
  jest.setTimeout(60000);

  beforeEach(() => {
    jest.useFakeTimers();
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.clearAllTimers();
    jest.useRealTimers();
  });

  const cases = [
    {
      name: 'Nursery',
      Component: NurseryHome,
      prefix: 'nursery-video',
      assetFile: 'nursery_home_video.mp4',
      expectedTitle: 'Welcome to Nursery!',
    },
    {
      name: 'LKG',
      Component: LkgHome,
      prefix: 'lkg-video',
      assetFile: 'lkg_home_video.mp4',
      expectedTitle: 'Welcome to LKG!',
    },
    {
      name: 'UKG',
      Component: UkgHome,
      prefix: 'ukg-video',
      assetFile: 'ukg_home_video.mp4',
      expectedTitle: 'Welcome to UKG!',
    },
    {
      name: 'Class 1',
      Component: Class1Home,
      prefix: 'class1-video',
      assetFile: 'class1_welcome.jpg',
      expectedTitle: 'Welcome to Class 1!',
    },
    {
      name: 'Class 2',
      Component: Class2Home,
      prefix: 'class2-video',
      assetFile: 'class2_welcome.jpg',
      expectedTitle: 'Welcome to Class 2!',
    },
    {
      name: 'Class 3',
      Component: Class3Home,
      prefix: 'class3-video',
      assetFile: 'class3_welcome.jpg',
      expectedTitle: 'Welcome to Class 3!',
    },
    {
      name: 'Class 4',
      Component: Class4Home,
      prefix: 'class4-video',
      assetFile: 'class4_welcome.jpg',
      expectedTitle: 'Welcome to Class 4!',
    },
    {
      name: 'Class 5',
      Component: Class5Home,
      prefix: 'class5-video',
      assetFile: 'class5_welcome.jpg',
      expectedTitle: 'Welcome to Class 5!',
    },
  ];

  test.each(cases)(
    '$name opens full-screen welcome on mount, keeps controls hidden until tap, reveals screen on end/skip, and supports replay',
    async ({ Component, prefix, assetFile, expectedTitle }) => {
      let tree;
      await ReactTestRenderer.act(async () => {
        tree = ReactTestRenderer.create(<Component />);
      });

      const modalOnOpen = tree.root.findByProps({ testID: `${prefix}-fullscreen-modal` });
      expect(modalOnOpen.props.visible).toBe(true);

      const fsWebView = tree.root.findByProps({ testID: `${prefix}-fullscreen-webview` });
      expect(fsWebView).toBeTruthy();
      expect(fsWebView.props.source.html).toContain(assetFile);

      expect(tree.root.findAllByProps({ testID: `${prefix}-fullscreen-play-btn` })).toHaveLength(0);
      expect(tree.root.findAllByProps({ testID: `${prefix}-fullscreen-close-btn` })).toHaveLength(0);

      const tapLayer = tree.root.findByProps({ testID: `${prefix}-fullscreen-tap-layer` });
      await ReactTestRenderer.act(async () => {
        tapLayer.props.onPress();
      });

      const playBtn = tree.root.findByProps({ testID: `${prefix}-fullscreen-play-btn` });
      const muteBtn = tree.root.findByProps({ testID: `${prefix}-fullscreen-mute-btn` });
      const replayBtn = tree.root.findByProps({ testID: `${prefix}-fullscreen-replay-btn` });
      const fitBtn = tree.root.findByProps({ testID: `${prefix}-fullscreen-fit-btn` });
      const rotateBtn = tree.root.findByProps({ testID: `${prefix}-fullscreen-rotate-btn` });
      const backBtn = tree.root.findByProps({ testID: `${prefix}-fullscreen-back-btn` });
      const closeBtn = tree.root.findByProps({ testID: `${prefix}-fullscreen-close-btn` });

      expect(playBtn).toBeTruthy();
      expect(muteBtn).toBeTruthy();
      expect(replayBtn).toBeTruthy();
      expect(fitBtn).toBeTruthy();
      expect(rotateBtn).toBeTruthy();
      expect(backBtn).toBeTruthy();
      expect(closeBtn).toBeTruthy();

      const textNodes = tree.root.findAllByType('Text');
      expect(textNodes.some((n) => n.props.children === expectedTitle)).toBe(true);

      const scrollView = tree.root.findByType('RCTScrollView');
      expect(scrollView).toBeTruthy();

      await ReactTestRenderer.act(async () => {
        fsWebView.props.onMessage({ nativeEvent: { data: JSON.stringify({ type: 'ended' }) } });
      });

      const modalAfterEnd = tree.root.findByProps({ testID: `${prefix}-fullscreen-modal` });
      expect(modalAfterEnd.props.visible).toBe(false);

      const replayTrigger = tree.root.findByProps({ testID: `${prefix}-replay-trigger` });
      await ReactTestRenderer.act(async () => {
        replayTrigger.props.onPress();
      });

      const modalReopened = tree.root.findByProps({ testID: `${prefix}-fullscreen-modal` });
      expect(modalReopened.props.visible).toBe(true);
      expect(tree.root.findAllByProps({ testID: `${prefix}-fullscreen-close-btn` })).toHaveLength(0);

      const tapLayerReopened = tree.root.findByProps({ testID: `${prefix}-fullscreen-tap-layer` });
      await ReactTestRenderer.act(async () => {
        tapLayerReopened.props.onPress();
      });

      const skipBtn = tree.root.findByProps({ testID: `${prefix}-fullscreen-close-btn` });
      await ReactTestRenderer.act(async () => {
        skipBtn.props.onPress();
      });

      const modalAfterSkip = tree.root.findByProps({ testID: `${prefix}-fullscreen-modal` });
      expect(modalAfterSkip.props.visible).toBe(false);

      await ReactTestRenderer.act(async () => {
        tree.unmount();
      });
    }
  );
});
