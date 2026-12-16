import React, { memo, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Animated,
  Easing,
  useWindowDimensions,
  PixelRatio,
  Platform,
  StatusBar,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useScreenInsets } from '../../hooks/useScreenInsets';
import { AnimatedPressable, useReducedMotion } from '../../components/AnimatedUI';

const TopHeader = ({ onMenuPress, onNotificationPress, notificationCount = 0 }) => {
  const { statusBarHeight, insets } = useScreenInsets();
  const reducedMotion = useReducedMotion();
  const topOffset = Math.max(0, statusBarHeight || insets?.top || (Platform.OS === 'android' ? StatusBar.currentHeight || 0 : 0));
  const floatAnim = useRef(new Animated.Value(0)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const badgePulse = useRef(new Animated.Value(1)).current;
  const dimensions = useWindowDimensions();

  const width = dimensions.width;
  const height = dimensions.height;
  const pixelRatio = PixelRatio.get();
  const isLandscape = width > height;

  // ---------- SCALE FACTOR (increase to make header bigger) ----------
  const SIZE_SCALE = width < 350 ? 1.05 : 1.25;   // Adapts smoothly on narrow devices

  const getResponsiveSize = (baseSize, minSize, maxSize) => {
    let size = baseSize;
    if (width < 360) size = Math.max(minSize, baseSize * 0.7);
    else if (width < 400) size = Math.max(minSize, baseSize * 0.85);
    else if (width < 600) size = Math.max(minSize, baseSize);
    else if (width < 768) size = Math.min(maxSize, baseSize * 1.2);
    else size = Math.min(maxSize, baseSize * 1.5);
    if (isLandscape) size = size * 0.75;

    // Apply global scaling
    return Math.round(size * SIZE_SCALE);
  };

  // All sizes are now scaled automatically
  const headerHeight = getResponsiveSize(50, 40, 65);
  const headerPaddingHorizontal = getResponsiveSize(16, 10, 24);
  const logoWidth = getResponsiveSize(200, 120, 300);
  const logoHeight = getResponsiveSize(60, 38, 80);
  const buttonSize = getResponsiveSize(38, 30, 48);
  const iconSize = getResponsiveSize(22, 18, 30);
  const spacing = getResponsiveSize(10, 8, 16);
  const badgeSize = getResponsiveSize(20, 14, 28);
  const badgeFontSize = getResponsiveSize(9, 7, 12);
  const menuLineHeight = getResponsiveSize(2.5, 2, 3.5);
  const menuIconWidth = getResponsiveSize(24, 18, 34);
  const menuIconHeight = getResponsiveSize(18, 14, 26);

  // Floating animation (respects reduced motion)
  useEffect(() => {
    if (reducedMotion) {
      floatAnim.setValue(0);
      return;
    }
    const floatAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: 1,
          duration: 2500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 2500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    floatAnimation.start();
    return () => floatAnimation.stop();
  }, [floatAnim, reducedMotion]);

  const translateY = floatAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, -3, 0],
  });

  // Bell chime / gentle shake animation loop
  useEffect(() => {
    if (reducedMotion) {
      shakeAnim.setValue(0);
      return;
    }
    const shakeLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(shakeAnim, {
          toValue: 1,
          duration: 85,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: -1,
          duration: 85,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: 0.75,
          duration: 75,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: -0.75,
          duration: 75,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: 0.35,
          duration: 65,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: -0.35,
          duration: 65,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: 0,
          duration: 65,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
        Animated.delay(1600),
      ])
    );
    shakeLoop.start();
    return () => shakeLoop.stop();
  }, [shakeAnim, reducedMotion]);

  useEffect(() => {
    if (reducedMotion || notificationCount <= 0) {
      badgePulse.setValue(1);
      return;
    }
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(badgePulse, { toValue: 1.14, duration: 750, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(badgePulse, { toValue: 1, duration: 750, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    );
    pulseLoop.start();
    return () => pulseLoop.stop();
  }, [badgePulse, notificationCount, reducedMotion]);

  const shakeRotate = shakeAnim.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: ['-14deg', '0deg', '14deg'],
  });

  return (
    <View style={[styles.safeArea, { top: topOffset }]}>
      <View
        style={[
          styles.headerContainer,
          {
            height: headerHeight,
            paddingHorizontal: 0,
            paddingTop: 0,
          },
        ]}
      >
        <View style={styles.headerContent}>
          <Animated.View
            style={[
              styles.logoContainer,
              { transform: [{ translateY }], marginLeft: -4, marginTop: 0 },
            ]}
          >
            <Image
              source={require('../../assets/images/kahaniland.png')}
              style={[styles.logoImage, { width: logoWidth, height: logoHeight }]}
              resizeMode="contain"
            />
          </Animated.View>

          <View style={styles.headerCenter} />

          <View style={[styles.actionsContainer, { gap: spacing, marginRight: 16 }]}>
            <Animated.View
              style={{
                transform: [{ rotate: shakeRotate }],
              }}
            >
              <AnimatedPressable
                onPress={onNotificationPress}
                delayPressIn={0}
                scaleTo={0.9}
                hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                style={[
                  styles.notificationButton,
                  {
                    width: buttonSize,
                    height: buttonSize,
                    borderRadius: buttonSize / 2,
                    marginTop: 0,
                  },
                ]}
                activeOpacity={0.7}
              >
                <Ionicons name="notifications" size={iconSize} color="#4A148C" />
                {notificationCount > 0 && (
                  <Animated.View
                    style={[
                      styles.notificationBadge,
                      {
                        minWidth: badgeSize,
                        height: badgeSize,
                        borderRadius: badgeSize / 2,
                        top: -5,
                        right: -5,
                        paddingHorizontal: notificationCount > 9 ? 4 : 2,
                        transform: [{ scale: badgePulse }],
                      },
                    ]}
                  >
                    <Text style={[styles.notificationBadgeText, { fontSize: badgeFontSize }]}>
                      {notificationCount > 99 ? '99+' : notificationCount}
                    </Text>
                  </Animated.View>
                )}
              </AnimatedPressable>
            </Animated.View>

            <AnimatedPressable
              onPress={onMenuPress}
              delayPressIn={0}
              scaleTo={0.9}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              style={[
                styles.menuButton,
                {
                  width: buttonSize,
                  height: buttonSize,
                  borderRadius: Math.min(buttonSize / 4, 8),
                  marginTop: 0,
                },
              ]}
              activeOpacity={0.7}
            >
              <View style={[styles.menuIconContainer, { width: menuIconWidth, height: menuIconHeight }]}>
                <View
                  style={[
                    styles.menuLine,
                    styles.menuLineTop,
                    { height: menuLineHeight, width: menuIconWidth },
                  ]}
                />
                <View
                  style={[
                    styles.menuLine,
                    styles.menuLineMiddle,
                    { height: menuLineHeight, width: menuIconWidth * 0.7 },
                  ]}
                />
                <View
                  style={[
                    styles.menuLine,
                    styles.menuLineBottom,
                    { height: menuLineHeight, width: menuIconWidth },
                  ]}
                />
              </View>
            </AnimatedPressable>
          </View>
        </View>
      </View>
    </View>
  );
};

// Styles unchanged
const styles = StyleSheet.create({
  safeArea: {
    zIndex: 999,
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: 'transparent',
  },
  headerContainer: {
    backgroundColor: 'transparent',
    borderBottomWidth: 0,
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  headerContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'transparent',
  },
  logoContainer: {
    alignItems: 'flex-start',
    justifyContent: 'center',
    flexShrink: 0,
    backgroundColor: 'transparent',
  },
  logoImage: {},
  headerCenter: {
    flex: 1,
    minWidth: 8,
    backgroundColor: 'transparent',
  },
  actionsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
    backgroundColor: 'transparent',
  },
  menuButton: {
    backgroundColor: 'rgba(255,255,255,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(74,20,140,0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  menuIconContainer: {
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  menuLine: {
    backgroundColor: '#4A148C',
    borderRadius: 2,
  },
  menuLineTop: {},
  menuLineMiddle: {},
  menuLineBottom: {},
  notificationButton: {
    backgroundColor: 'rgba(255,255,255,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(74,20,140,0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  notificationBadge: {
    position: 'absolute',
    backgroundColor: '#FF2A4B',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    zIndex: 99,
    elevation: 6,
    shadowColor: '#FF2A4B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 3,
  },
  notificationBadgeText: {
    color: '#FFFFFF',
    fontWeight: '800',
    textAlign: 'center',
    includeFontPadding: false,
  },
});

export default memo(TopHeader);