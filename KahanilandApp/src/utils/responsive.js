// ============================================================
// ========== RESPONSIVE HELPERS - POORE APP KE LIYE ==========
// ============================================================
import { Dimensions, Platform, PixelRatio, useWindowDimensions } from 'react-native';

const BASE_WIDTH = 390;
const BASE_HEIGHT = 844;

const getLiveWindow = () => {
  try {
    const dims = Dimensions.get('window');
    if (dims && dims.width > 0 && dims.height > 0) {
      return dims;
    }
  } catch (_) {}
  return { width: BASE_WIDTH, height: BASE_HEIGHT };
};

const { width: INITIAL_WIDTH, height: INITIAL_HEIGHT } = getLiveWindow();

const getClampedFontScale = () => {
  try {
    return Math.min(Math.max(PixelRatio.getFontScale() || 1, 0.88), 1.22);
  } catch (_) {
    return 1;
  }
};

const getLiveScale = (w = getLiveWindow().width, h = getLiveWindow().height) => {
  const shortSide = Math.min(w, h);
  const longSide = Math.max(w, h);
  const raw = Math.min(shortSide / BASE_WIDTH, longSide / BASE_HEIGHT);
  return Math.min(Math.max(raw, 0.8), 1.4);
};

// Dynamic helper factory usable both inside hooks and top-level helpers
export const computeResponsiveMetrics = (w, h) => {
  const width = w > 0 ? w : BASE_WIDTH;
  const height = h > 0 ? h : BASE_HEIGHT;
  const isLandscape = width > height;
  const shortestSide = Math.min(width, height);
  const isSmallPhone = shortestSide < 360;
  const isNormalPhone = shortestSide >= 360 && shortestSide < 600;
  const isLargeOrFoldable = shortestSide >= 600 || width >= 600;
  const isTablet = shortestSide >= 600;
  const numColumns = width >= 900 ? 3 : width >= 600 ? 2 : 1;
  const gridColumns = width >= 900 ? 4 : width >= 600 ? 3 : 2;
  const scaleFactor = getLiveScale(width, height);
  const fontScaleFactor = getClampedFontScale();

  const scaleModerate = (size, factor = 0.5) =>
    Math.round(size + (size * scaleFactor - size) * factor);

  const scaleFont = (size, factor = 0.45) => {
    const scaled = size + (size * scaleFactor - size) * factor;
    return Math.round(scaled * fontScaleFactor);
  };

  const scaleSpace = (size) => Math.round(size * scaleFactor);

  return {
    width,
    height,
    shortestSide,
    isLandscape,
    isPortrait: !isLandscape,
    isSmallPhone,
    isNormalPhone,
    isLargeOrFoldable,
    isTablet,
    numColumns,
    gridColumns,
    scale: scaleFactor,
    fontSize: scaleFont,
    spacing: scaleSpace,
    moderateScale: scaleModerate,
    borderRadius: (size) => Math.round(Math.min(size * scaleFactor, 32)),
    getCardWidth: (columns = numColumns, paddingHorizontal = 16, gap = 12) => {
      const available = width - paddingHorizontal * 2 - (columns - 1) * gap;
      return Math.max(110, Math.floor(available / Math.max(1, columns)));
    },
  };
};

/**
 * React Hook for dynamic responsive layout supporting small phones, normal phones,
 * foldable phones (folded and open state), tablets, portrait and landscape.
 */
export const useResponsiveLayout = () => {
  const { width, height } = useWindowDimensions();
  return computeResponsiveMetrics(width, height);
};

// ============================================================
// DYNAMIC DEVICE DETECTION (reads live Dimensions)
// ============================================================
export const isTablet = () => {
  const { width, height } = getLiveWindow();
  const shortestSide = Math.min(width, height);
  const isIpad = Platform.OS === 'ios' && shortestSide >= 768;
  const isAndroidTablet = Platform.OS === 'android' && shortestSide >= 600;
  return isIpad || isAndroidTablet;
};

export const isSmallPhone = () => {
  const { width, height } = getLiveWindow();
  return Math.min(width, height) < 375;
};

export const isLargeScreen = () => {
  const { width } = getLiveWindow();
  return width > 1024;
};

export const isLandscape = () => {
  const { width, height } = getLiveWindow();
  return width > height;
};

export const isPortrait = () => {
  const { width, height } = getLiveWindow();
  return height >= width;
};

// ============================================================
// DYNAMIC SCALING FUNCTIONS
// ============================================================
const scale = getLiveScale(INITIAL_WIDTH, INITIAL_HEIGHT);

export const responsiveWidth = (percentage) => {
  const { width } = getLiveWindow();
  const value = width * (percentage / 100);
  if (isSmallPhone() && percentage > 50) {
    return Math.min(value, width * 0.95);
  }
  if (isLargeScreen() && percentage < 30) {
    return Math.max(value, 300);
  }
  return value;
};

export const responsiveHeight = (percentage) => {
  const { height } = getLiveWindow();
  const value = height * (percentage / 100);
  if (isSmallPhone() && percentage > 40) {
    return Math.min(value, height * 0.6);
  }
  if (isLargeScreen() && percentage < 20) {
    return Math.max(value, 200);
  }
  return value;
};

export const fontSize = (size, _factor = 0.5) => {
  const { width, height } = getLiveWindow();
  const liveScale = getLiveScale(width, height);
  const baseSize = getClampedFontScale() * size * liveScale;

  if (isTablet()) {
    return Math.min(baseSize * 1.15, size * 1.35);
  }
  if (isSmallPhone()) {
    return Math.max(baseSize * 0.9, 10);
  }
  if (isLargeScreen()) {
    return Math.min(baseSize * 1.25, 24);
  }
  return Math.round(baseSize);
};

export const spacing = (size) => {
  const { width, height } = getLiveWindow();
  const liveScale = getLiveScale(width, height);
  const scaledSize = size * liveScale;
  if (isSmallPhone()) {
    return Math.max(scaledSize * 0.85, 2);
  }
  if (isTablet()) {
    return Math.min(scaledSize * 1.25, size * 1.5);
  }
  if (isLargeScreen()) {
    return Math.min(scaledSize * 1.35, size * 1.8);
  }
  return Math.round(scaledSize);
};

export const borderRadius = (size) => {
  const { width, height } = getLiveWindow();
  const liveScale = getLiveScale(width, height);
  const scaledSize = size * liveScale;
  if (isLargeScreen()) {
    return Math.min(scaledSize * 1.2, 30);
  }
  if (isTablet()) {
    return Math.min(scaledSize * 1.1, 25);
  }
  return Math.round(scaledSize);
};

export const moderateScale = (size, factor = 0.5) => {
  const { width, height } = getLiveWindow();
  const liveScale = getLiveScale(width, height);
  const baseSize = size + (size * liveScale - size) * factor;

  if (isTablet()) {
    return Math.min(Math.round(baseSize * 1.2), Math.round(size * 1.5));
  }
  if (isLargeScreen()) {
    return Math.min(Math.round(baseSize * 1.3), Math.round(size * 1.7));
  }
  if (isSmallPhone()) {
    return Math.max(Math.round(baseSize * 0.9), Math.round(size * 0.78));
  }
  return Math.round(baseSize);
};

export const createGridColumns = (columns, gutter = 0.8) => {
  const totalGutter = (columns - 1) * gutter;
  const width = (100 - totalGutter) / columns;
  return {
    width: `${width}%`,
    marginHorizontal: gutter / 2,
    marginVertical: gutter / 2,
  };
};

export const responsiveImageSize = (size) => {
  const { width, height } = getLiveWindow();
  const liveScale = getLiveScale(width, height);
  if (isTablet()) {
    return Math.min(size * 1.4, 200);
  }
  if (isLargeScreen()) {
    return Math.min(size * 1.7, 250);
  }
  return Math.round(size * liveScale);
};

export const margin = (top, right, bottom, left) => ({
  marginTop: spacing(top || 0),
  marginRight: spacing(right || 0),
  marginBottom: spacing(bottom || 0),
  marginLeft: spacing(left || 0),
});

export const padding = (top, right, bottom, left) => ({
  paddingTop: spacing(top || 0),
  paddingRight: spacing(right || 0),
  paddingBottom: spacing(bottom || 0),
  paddingLeft: spacing(left || 0),
});

export const responsiveFontWeight = (weight) => {
  const weights = {
    thin: '100',
    light: '300',
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    extrabold: '800',
    black: '900',
  };
  return weights[weight] || '400';
};

export const getUsableDimensions = (insets = { top: 0, bottom: 0, left: 0, right: 0 }) => {
  const { width, height } = getLiveWindow();
  const top = insets?.top || 0;
  const bottom = insets?.bottom || 0;
  const left = insets?.left || 0;
  const right = insets?.right || 0;
  return {
    windowWidth: width,
    windowHeight: height,
    usableWidth: Math.max(0, width - left - right),
    usableHeight: Math.max(0, height - top - bottom),
    top,
    bottom,
    left,
    right,
  };
};

const SCREEN_WIDTH = INITIAL_WIDTH;
const SCREEN_HEIGHT = INITIAL_HEIGHT;

export { SCREEN_WIDTH, SCREEN_HEIGHT };

export default {
  SCREEN_WIDTH,
  SCREEN_HEIGHT,
  isTablet,
  isSmallPhone,
  isLargeScreen,
  isLandscape,
  isPortrait,
  responsiveWidth,
  responsiveHeight,
  fontSize,
  spacing,
  borderRadius,
  moderateScale,
  createGridColumns,
  responsiveImageSize,
  margin,
  padding,
  responsiveFontWeight,
  computeResponsiveMetrics,
  useResponsiveLayout,
  scale,
};
