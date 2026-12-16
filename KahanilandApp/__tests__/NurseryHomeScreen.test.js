import React from 'react';
import { TouchableOpacity } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import NurseryHome from '../src/screens/nursery/NurseryHome';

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

describe('NurseryHome Screen Card Responsiveness & Single-Click Performance Tests', () => {
  jest.setTimeout(15000);
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders NurseryHome and verifies ScrollView has delaysContentTouches disabled for instant touch response', async () => {
    let tree;
    await ReactTestRenderer.act(async () => {
      tree = ReactTestRenderer.create(<NurseryHome />);
    });

    const scrollView = tree.root.findByType('RCTScrollView');
    expect(scrollView).toBeTruthy();
    expect(scrollView.props.delaysContentTouches).toBe(false);

    await ReactTestRenderer.act(async () => {
      tree.unmount();
    });
  });

  it('verifies all 14 cards have delayPressIn=0 and activeOpacity=0.75 for fast tactile feedback', async () => {
    let tree;
    await ReactTestRenderer.act(async () => {
      tree = ReactTestRenderer.create(<NurseryHome />);
    });

    // Find all TouchableOpacity components for the 14 subject cards
    const touchables = tree.root.findAllByType(TouchableOpacity).filter(
      node => node.props.delayPressIn === 0 && node.props.activeOpacity === 0.75
    );
    // Exactly 14 subject cards
    expect(touchables.length).toBe(14);

    await ReactTestRenderer.act(async () => {
      tree.unmount();
    });
  });

  it('verifies a single click on a card immediately triggers navigation to the subject screen', async () => {
    let tree;
    await ReactTestRenderer.act(async () => {
      tree = ReactTestRenderer.create(<NurseryHome />);
    });

    const touchables = tree.root.findAllByType(TouchableOpacity).filter(
      node => node.props.delayPressIn === 0 && node.props.activeOpacity === 0.75
    );

    // Tap first card (ABC Alphabet -> NurseryAlphabet)
    await ReactTestRenderer.act(async () => {
      touchables[0].props.onPress();
    });

    expect(mockNavigate).toHaveBeenCalledWith('NurseryAlphabet');

    // Tap second card (Numbers -> NurseryNumbers)
    await ReactTestRenderer.act(async () => {
      touchables[1].props.onPress();
    });

    // Due to 300ms debounce guard, second tap immediately after is debounced
    expect(mockNavigate).toHaveBeenCalledTimes(1);

    await ReactTestRenderer.act(async () => {
      tree.unmount();
    });
  });
});
