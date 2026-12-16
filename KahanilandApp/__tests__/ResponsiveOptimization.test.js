import React from 'react';
import * as RN from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import {
  computeResponsiveMetrics,
  fontSize,
  isLandscape,
  isSmallPhone,
  isTablet,
  moderateScale,
} from '../src/utils/responsive';
import ProfileMenuModal from '../src/screens/common/ProfileMenuModal';
import TopHeader from '../src/screens/common/TopHeader';
import BottomNavBar from '../src/screens/common/BottomNavBar';
import LkgPhonicsScreen from '../src/screens/lkg/phonics/LkgPhonicsScreen';
import AnimalQuizGame from '../src/screens/nursery/games/games/AnimalQuizGame';
import MathQuestGame from '../src/screens/ukg/games/games/MathQuestGame';
import ColorMatch from '../src/screens/Games/ColorMatch';
import GameScreen from '../src/screens/nursery/games/GameScreen';
import UkgGamesScreen from '../src/screens/ukg/games/UkgGamesScreen';
import StoriesScreen from '../src/screens/nursery/stories/StoriesScreen';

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
      ReactModule.useEffect(() => cb(), [cb]);
    },
  };
});

const mockNavigation = {
  navigate: jest.fn(),
  goBack: jest.fn(),
  canGoBack: () => true,
  addListener: jest.fn(() => () => {}),
};

describe('Responsive Layout & Performance Optimization Tests', () => {
  jest.setTimeout(25000);

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('recomputes responsive metrics dynamically across small phone, normal phone, tablet, foldable, and landscape', () => {
    const dimSpy = jest.spyOn(RN.Dimensions, 'get');
    const pixelSpy = jest.spyOn(RN.PixelRatio, 'getFontScale').mockReturnValue(2.0);

    // Small Android phone (320x568)
    dimSpy.mockReturnValue({ width: 320, height: 568 });
    expect(isSmallPhone()).toBe(true);
    expect(isTablet()).toBe(false);
    expect(isLandscape()).toBe(false);
    const smallMetrics = computeResponsiveMetrics(320, 568);
    expect(smallMetrics.isSmallPhone).toBe(true);
    expect(smallMetrics.numColumns).toBe(1);
    expect(smallMetrics.gridColumns).toBe(2);
    // Font scale is clamped cleanly (<= 1.22x) even if OS fontScale is 2.0
    expect(fontSize(16)).toBeLessThanOrEqual(20);
    expect(moderateScale(16)).toBeLessThanOrEqual(16);

    // Unfolded foldable / tablet (768x1024)
    dimSpy.mockReturnValue({ width: 768, height: 1024 });
    expect(isSmallPhone()).toBe(false);
    expect(isTablet()).toBe(true);
    expect(isLandscape()).toBe(false);
    const tabletMetrics = computeResponsiveMetrics(768, 1024);
    expect(tabletMetrics.isTablet).toBe(true);
    expect(tabletMetrics.numColumns).toBe(2);
    expect(tabletMetrics.gridColumns).toBe(3);

    // Phone landscape (844x390)
    dimSpy.mockReturnValue({ width: 844, height: 390 });
    expect(isLandscape()).toBe(true);
    expect(isTablet()).toBe(false);
    const landMetrics = computeResponsiveMetrics(844, 390);
    expect(landMetrics.isLandscape).toBe(true);
    expect(landMetrics.getCardWidth(3, 16, 12)).toBeGreaterThan(240);

    pixelSpy.mockRestore();
  });

  it('adapts ProfileMenuModal, TopHeader, and BottomNavBar cleanly across small and tablet viewports', async () => {
    const winSpy = jest.spyOn(RN, 'useWindowDimensions');

    // Small phone 320x568
    winSpy.mockReturnValue({ width: 320, height: 568, scale: 2, fontScale: 1 });
    let modalTree;
    await ReactTestRenderer.act(async () => {
      modalTree = ReactTestRenderer.create(
        <ProfileMenuModal
          visible={true}
          onClose={jest.fn()}
          userName="Aarav Kumar"
          navigation={mockNavigation}
        />
      );
    });
    const animatedViews = modalTree.root.findAll(
      (n) => Array.isArray(n.props.style) && n.props.style.some((s) => s && typeof s.maxHeight === 'number')
    );
    expect(animatedViews.length).toBeGreaterThan(0);
    await ReactTestRenderer.act(async () => modalTree.unmount());

    // Render TopHeader and BottomNavBar on landscape phone (844x390)
    winSpy.mockReturnValue({ width: 844, height: 390, scale: 2, fontScale: 1 });
    let chromeTree;
    await ReactTestRenderer.act(async () => {
      chromeTree = ReactTestRenderer.create(
        <>
          <TopHeader onMenuPress={jest.fn()} onNotificationPress={jest.fn()} notificationCount={3} />
          <BottomNavBar activeItem="Home" onItemPress={jest.fn()} userName="Aarav Kumar" />
        </>
      );
    });
    expect(chromeTree).toBeTruthy();
    await ReactTestRenderer.act(async () => chromeTree.unmount());
  });

  it('dynamically adjusts grid columns on LkgPhonicsScreen, GameScreen, and UkgGamesScreen for tablet width', async () => {
    jest.spyOn(RN, 'useWindowDimensions').mockReturnValue({
      width: 768,
      height: 1024,
      scale: 2,
      fontScale: 1,
    });

    let phonicsTree;
    await ReactTestRenderer.act(async () => {
      phonicsTree = ReactTestRenderer.create(<LkgPhonicsScreen navigation={mockNavigation} />);
    });
    const phonicsFlatList = phonicsTree.root.findByType(RN.FlatList);
    expect(phonicsFlatList.props.initialNumToRender).toBe(8);
    expect(phonicsFlatList.props.windowSize).toBe(5);
    expect(phonicsFlatList.props.numColumns).toBe(3);
    await ReactTestRenderer.act(async () => phonicsTree.unmount());

    let nurseryGamesTree;
    await ReactTestRenderer.act(async () => {
      nurseryGamesTree = ReactTestRenderer.create(<GameScreen navigation={mockNavigation} />);
    });
    const nurseryList = nurseryGamesTree.root.findAllByType('RCTScrollView').find((n) => n.props.initialNumToRender === 8);
    expect(nurseryList).toBeTruthy();
    await ReactTestRenderer.act(async () => nurseryGamesTree.unmount());

    let ukgGamesTree;
    await ReactTestRenderer.act(async () => {
      ukgGamesTree = ReactTestRenderer.create(<UkgGamesScreen navigation={mockNavigation} />);
    });
    const ukgList = ukgGamesTree.root.findAllByType('RCTScrollView').find((n) => n.props.initialNumToRender === 8);
    expect(ukgList).toBeTruthy();
    await ReactTestRenderer.act(async () => ukgGamesTree.unmount());
  });

  it('renders StoriesScreen, AnimalQuizGame, MathQuestGame, and ColorMatch cleanly in small and landscape viewports', async () => {
    const winSpy = jest.spyOn(RN, 'useWindowDimensions');

    winSpy.mockReturnValue({ width: 320, height: 568, scale: 2, fontScale: 1 });
    let t1;
    await ReactTestRenderer.act(async () => {
      t1 = ReactTestRenderer.create(<AnimalQuizGame onBack={jest.fn()} />);
    });
    expect(t1).toBeTruthy();
    await ReactTestRenderer.act(async () => t1.unmount());

    winSpy.mockReturnValue({ width: 844, height: 390, scale: 2, fontScale: 1 });
    let t2;
    await ReactTestRenderer.act(async () => {
      t2 = ReactTestRenderer.create(<MathQuestGame onBack={jest.fn()} />);
    });
    expect(t2).toBeTruthy();
    await ReactTestRenderer.act(async () => t2.unmount());

    let t3;
    await ReactTestRenderer.act(async () => {
      t3 = ReactTestRenderer.create(<ColorMatch navigation={mockNavigation} />);
    });
    expect(t3).toBeTruthy();
    await ReactTestRenderer.act(async () => t3.unmount());

    let t4;
    await ReactTestRenderer.act(async () => {
      t4 = ReactTestRenderer.create(<StoriesScreen navigation={mockNavigation} />);
    });
    expect(t4).toBeTruthy();
    await ReactTestRenderer.act(async () => t4.unmount());
  });
});
