import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import LkgNumbersScreen from '../src/screens/lkg/numbers/LkgNumbersScreen';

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
    useNavigation: () => mockNavigation,
    useFocusEffect: (cb) => {
      ReactModule.useEffect(() => {
        return cb();
      }, [cb]);
    },
  };
});

describe('LkgNumbersScreen Fast Launch & Optimization Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders LkgNumbersScreen with optimized initialNumToRender and getItemLayout for instant opening', async () => {
    let tree;
    await ReactTestRenderer.act(async () => {
      tree = ReactTestRenderer.create(
        <LkgNumbersScreen navigation={mockNavigation} />
      );
    });

    const flatList = tree.root.findByType('RCTScrollView');
    expect(flatList).toBeTruthy();

    // Verify initialNumToRender is optimized for viewport (16 on 4-col phone layout, not 100)
    expect(flatList.props.initialNumToRender).toBeLessThanOrEqual(24);
    expect(flatList.props.maxToRenderPerBatch).toBeLessThanOrEqual(24);
    expect(flatList.props.windowSize).toBeLessThanOrEqual(7);

    // Verify getItemLayout is provided for zero-measurement O(1) layout computation
    expect(typeof flatList.props.getItemLayout).toBe('function');
    const layout0 = flatList.props.getItemLayout(null, 0);
    expect(layout0).toHaveProperty('length');
    expect(layout0).toHaveProperty('offset');
    expect(layout0).toHaveProperty('index', 0);
    expect(layout0.offset).toBe(0);

    const layout4 = flatList.props.getItemLayout(null, 4);
    expect(layout4.offset).toBeGreaterThan(0);

    await ReactTestRenderer.act(async () => {
      tree.unmount();
    });
  });
});
