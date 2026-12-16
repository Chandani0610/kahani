import { useSafeAreaInsets, useSafeAreaFrame } from 'react-native-safe-area-context';
import { useWindowDimensions, StatusBar, Platform } from 'react-native';

const TOP_CONTENT_GAP = 24;

/**
 * Custom hook providing dynamically calculated safe-area insets,
 * window dimensions, and actual usable display area.
 *
 * Automatically recalculates on orientation change (portrait <-> landscape),
 * window resizing, and foldable fold/unfold.
 */
export function useScreenInsets() {
  let insets = { top: 0, bottom: 0, left: 0, right: 0 };
  let frame = { x: 0, y: 0, width: 0, height: 0 };

  try {
    const rawInsets = useSafeAreaInsets();
    if (rawInsets) insets = rawInsets;
  } catch (e) {
    // Fallback if outside SafeAreaProvider (e.g. unit tests)
  }

  try {
    const rawFrame = useSafeAreaFrame();
    if (rawFrame) frame = rawFrame;
  } catch (e) {
    // Fallback if outside SafeAreaProvider
  }

  const windowDims = useWindowDimensions();

  // Prefer useWindowDimensions, fallback to frame
  const width = windowDims?.width || frame.width || 375;
  const height = windowDims?.height || frame.height || 812;

  // On Android, insets.top from react-native-safe-area-context can be 0 or small when StatusBar is translucent.
  // StatusBar.currentHeight provides the actual native Android status bar height (typically 24 to 48dp).
  const androidStatusBar = Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 0;
  const statusBarHeight = Math.max(insets.top || 0, androidStatusBar);

  // Guarantee comfortable top padding/margin so that mobile bar (battery, network, clock, camera notch)
  // never overlaps or touches screen headers, logos, or content.
  const top = statusBarHeight > 0 ? statusBarHeight + TOP_CONTENT_GAP : (Platform.OS === 'android' ? 52 : 58);

  const bottom = Math.max(0, insets.bottom || 0);
  const left = Math.max(0, insets.left || 0);
  const right = Math.max(0, insets.right || 0);

  // Usable display dimensions (excluding top status bar/notch & bottom nav/gesture)
  const usableHeight = Math.max(0, height - top - bottom);
  const usableWidth = Math.max(0, width - left - right);

  const isLandscape = width > height;
  const isPortrait = !isLandscape;
  const isTablet = Math.min(width, height) >= 600;

  const pageMargin = isTablet ? 20 : 16;
  const pagePadding = isTablet ? 20 : 16;
  const pageTopMargin = top;
  const pageBottomMargin = Math.max(bottom, 16);

  // Reference header metrics matching Nursery Birds (BiredsScreen)
  const headerScale = Math.min(Math.max(width / 375, 0.85), 1.25);
  const headerPaddingTop = Math.max(statusBarHeight + 10, Math.round(14 * headerScale));
  const headerPaddingBottom = Math.round(16 * headerScale);
  const headerMinHeight = headerPaddingTop + Math.round(136 * headerScale) + headerPaddingBottom;

  return {
    insets: { top, bottom, left, right },
    statusBarHeight,
    headerScale,
    headerPaddingTop,
    headerPaddingBottom,
    headerMinHeight,
    headerMetrics: {
      minHeight: headerMinHeight,
      paddingTop: headerPaddingTop,
      paddingBottom: headerPaddingBottom,
    },
    top,
    bottom,
    topInset: top,
    bottomInset: bottom,
    left,
    right,
    leftInset: left,
    rightInset: right,
    windowWidth: width,
    windowHeight: height,
    usableWidth,
    usableHeight,
    isLandscape,
    isPortrait,
    isTablet,
    pageMargin,
    pagePadding,
    pageTopMargin,
    pageBottomMargin,
    safePadding: {
      paddingTop: top,
      paddingBottom: pageBottomMargin,
      paddingLeft: left,
      paddingRight: right,
    },
    safeMargin: {
      marginTop: top,
      marginBottom: pageBottomMargin,
      marginHorizontal: pageMargin,
    },
    getTopMargin: (extra = 0) => top + extra,
  };
}

export default useScreenInsets;
