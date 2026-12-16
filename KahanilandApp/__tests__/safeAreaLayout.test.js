import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useScreenInsets } from '../src/hooks/useScreenInsets';
import ScreenContainer from '../src/components/layout/ScreenContainer';

const InsetsConsumer = ({ onResult }) => {
  const insetsData = useScreenInsets();
  if (onResult) onResult(insetsData);
  return (
    <Text testID="usable-dims">
      {insetsData.usableWidth}x{insetsData.usableHeight}
    </Text>
  );
};

describe('Dynamic Insets & ScreenContainer Tests', () => {
  it('handles default fallback dimensions when outside SafeAreaProvider', async () => {
    let capturedData = null;
    await ReactTestRenderer.act(() => {
      ReactTestRenderer.create(
        <InsetsConsumer onResult={(data) => { capturedData = data; }} />
      );
    });

    expect(capturedData).toBeDefined();
    expect(capturedData.top).toBeGreaterThanOrEqual(0);
    expect(capturedData.bottom).toBe(0);
    expect(capturedData.usableHeight).toBe(capturedData.windowHeight - capturedData.top);
    expect(capturedData.usableWidth).toBe(capturedData.windowWidth);
    expect(capturedData.topInset).toBe(capturedData.top);
    expect(capturedData.bottomInset).toBe(capturedData.bottom);
  });

  it('calculates usableHeight and usableWidth accurately for 3-Button Navigation (bottom: 48, top: 36)', async () => {
    const metrics3Button = {
      frame: { x: 0, y: 0, width: 392, height: 872 },
      insets: { top: 36, bottom: 48, left: 0, right: 0 },
    };

    let result = null;
    await ReactTestRenderer.act(() => {
      ReactTestRenderer.create(
        <SafeAreaProvider initialMetrics={metrics3Button}>
          <InsetsConsumer onResult={(data) => { result = data; }} />
        </SafeAreaProvider>
      );
    });

    expect(result).toBeDefined();
    // Insets include dynamic +24dp buffer to prevent status bar clipping
    expect(result.top).toBe(60);
    expect(result.bottom).toBe(48);
    expect(result.topInset).toBe(60);
    expect(result.bottomInset).toBe(48);
    // Usable App Height = Device Screen Height - Top System Area - Bottom System Area
    expect(result.usableHeight).toBe(result.windowHeight - result.top - result.bottom);
    expect(result.usableWidth).toBe(result.windowWidth - result.left - result.right);
  });

  it('calculates usableHeight and usableWidth accurately for Gesture Navigation (bottom: 20, top: 44)', async () => {
    const metricsGesture = {
      frame: { x: 0, y: 0, width: 390, height: 844 },
      insets: { top: 44, bottom: 20, left: 0, right: 0 },
    };

    let result = null;
    await ReactTestRenderer.act(() => {
      ReactTestRenderer.create(
        <SafeAreaProvider initialMetrics={metricsGesture}>
          <InsetsConsumer onResult={(data) => { result = data; }} />
        </SafeAreaProvider>
      );
    });

    expect(result).toBeDefined();
    // Insets include dynamic +24dp buffer to prevent status bar clipping
    expect(result.top).toBe(68);
    expect(result.bottom).toBe(20);
    expect(result.topInset).toBe(68);
    expect(result.bottomInset).toBe(20);
    // Usable App Height = Device Screen Height - Top System Area - Bottom System Area
    expect(result.usableHeight).toBe(result.windowHeight - result.top - result.bottom);
    expect(result.usableWidth).toBe(result.windowWidth - result.left - result.right);
  });

  it('provides layout margin and padding presets via useScreenInsets', async () => {
    let capturedData = null;
    await ReactTestRenderer.act(() => {
      ReactTestRenderer.create(
        <InsetsConsumer onResult={(data) => { capturedData = data; }} />
      );
    });

    expect(capturedData.pageMargin).toBeDefined();
    expect(capturedData.pagePadding).toBeDefined();
    expect(capturedData.pageTopMargin).toBe(capturedData.top);
    expect(typeof capturedData.getTopMargin).toBe('function');
    expect(capturedData.getTopMargin(10)).toBe(capturedData.top + 10);
    expect(capturedData.safePadding).toBeDefined();
    expect(capturedData.safeMargin).toBeDefined();
  });

  it('renders ScreenContainer with topMargin, hasPageMargin, and hasPagePadding', async () => {
    let renderer;
    await ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(
        <ScreenContainer
          topMargin={true}
          hasPageMargin={true}
          hasPagePadding={true}
          headerTitle="Test Page"
        >
          <Text>Screen Content</Text>
        </ScreenContainer>
      );
    });

    const tree = renderer.toJSON();
    expect(tree).toBeDefined();
  });
});
