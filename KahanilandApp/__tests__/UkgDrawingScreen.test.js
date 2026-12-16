import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import UkgDrawingScreen from '../src/screens/ukg/Drawing/UkgDrawingScreen';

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

describe('UKG Drawing Screen UI & Layout Tests', () => {
  jest.setTimeout(15000);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders UkgDrawingScreen with new vibrant layout, hero banner and 4 activity cards', async () => {
    let tree;
    await ReactTestRenderer.act(async () => {
      tree = ReactTestRenderer.create(<UkgDrawingScreen />);
    });

    expect(tree).toBeTruthy();
    const textNodes = tree.root.findAllByType('Text').map(n =>
      Array.isArray(n.props.children) ? n.props.children.join('') : String(n.props.children || '')
    );

    // Header text
    expect(textNodes.some(t => t.includes('UKG Drawing Studio'))).toBe(true);
    expect(textNodes.some(t => t.includes('UKG'))).toBe(true);

    // Hero banner text
    expect(textNodes.some(t => t.includes('Little Master Artist'))).toBe(true);
    expect(textNodes.some(t => t.includes('Hello Young Artist!'))).toBe(true);

    // 4 Activities
    expect(textNodes.some(t => t.includes('Roman Numbers'))).toBe(true);
    expect(textNodes.some(t => t.includes('Word Tracing'))).toBe(true);
    expect(textNodes.some(t => t.includes('Letter Tracing'))).toBe(true);
    expect(textNodes.some(t => t.includes('Magic Free Drawing'))).toBe(true);

    await ReactTestRenderer.act(async () => {
      tree.unmount();
    });
  });

  it('handles navigation when an activity card is tapped', async () => {
    let tree;
    await ReactTestRenderer.act(async () => {
      tree = ReactTestRenderer.create(<UkgDrawingScreen />);
    });

    const touchables = tree.root.findAll(n => n.props && n.props.accessibilityRole === 'button');
    expect(touchables.length).toBeGreaterThan(0);

    // Find Roman Numbers card
    const romanCard = touchables.find(n =>
      n.props.accessibilityLabel && n.props.accessibilityLabel.includes('Roman Numbers')
    );
    expect(romanCard).toBeTruthy();

    await ReactTestRenderer.act(async () => {
      romanCard.props.onPress();
    });

    expect(mockNavigation.navigate).toHaveBeenCalledWith('RomanNumbersTracing');

    await ReactTestRenderer.act(async () => {
      tree.unmount();
    });
  });
});
