import React, { useState, useRef, useEffect, memo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Platform,
  Animated,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { resolveImageUrl } from '../../config/env';
import { useScreenInsets } from '../../hooks/useScreenInsets';
import { useReducedMotion } from '../../components/AnimatedUI';

const BOTTOM_NAV_ICONS = {
  Home: require('../../assets/icons/home.png'),
  Games: require('../../assets/icons/game.png'),
  Videos: require('../../assets/icons/video1.png'),
  Subscription: require('../../assets/icons/sub.png'),
  Profile: require('../../assets/icons/profile.png'),
};

const BOTTOM_TABS = [
  { id: 'Home', label: 'Home', fallbackIcon: 'home' },
  { id: 'Games', label: 'Games', fallbackIcon: 'game-controller' },
  { id: 'Videos', label: 'Videos', fallbackIcon: 'videocam' },
  { id: 'Subscription', label: 'Subscription', fallbackIcon: 'ribbon' },
  { id: 'Profile', label: 'Profile', fallbackIcon: 'person' },
];

const BottomNavBar = ({ activeItem = 'Home', onItemPress, profileImage, userName }) => {
  const { bottom: bottomInset } = useScreenInsets();
  const reducedMotion = useReducedMotion();
  const [imageErrors, setImageErrors] = useState({});

  const shortProfileName = React.useMemo(() => {
    const raw = String(userName || '').trim();
    if (!raw || raw === 'Guest Explorer') return 'Profile';
    return raw.split(/\s+/)[0];
  }, [userName]);

  const scaleAnimations = useRef(
    BOTTOM_TABS.map(() => new Animated.Value(1))
  ).current;

  useEffect(() => {
    if (reducedMotion) return;
    const activeIdx = BOTTOM_TABS.findIndex((m) => m.id === activeItem);
    if (activeIdx >= 0 && scaleAnimations[activeIdx]) {
      Animated.sequence([
        Animated.spring(scaleAnimations[activeIdx], {
          toValue: 1.08,
          useNativeDriver: true,
          friction: 6,
          tension: 120,
        }),
        Animated.spring(scaleAnimations[activeIdx], {
          toValue: 1,
          useNativeDriver: true,
          friction: 6,
          tension: 100,
        }),
      ]).start();
    }
  }, [activeItem, reducedMotion, scaleAnimations]);

  const animatePress = (index, toValue) => {
    if (reducedMotion || !scaleAnimations[index]) return;
    Animated.spring(scaleAnimations[index], {
      toValue,
      useNativeDriver: true,
      friction: 6,
      tension: 120,
    }).start();
  };

  const handleImageError = (key) => {
    setImageErrors((prev) => ({ ...prev, [key]: true }));
  };

  const navPaddingBottom = Math.max(bottomInset, Platform.OS === 'ios' ? 16 : 8);
  const resolvedProfile = resolveImageUrl(profileImage);

  return (
    <View style={[styles.bottomNavWrapper, { paddingBottom: navPaddingBottom }]}>
      <View style={styles.bottomNavRow}>
        {BOTTOM_TABS.map((tab, index) => {
          const isActive = activeItem === tab.id;
          const tabLabel = tab.id === 'Profile' ? shortProfileName : tab.label;
          const scaleStyle = { transform: [{ scale: scaleAnimations[index] }] };
          const iconSource = BOTTOM_NAV_ICONS[tab.id];

          return (
            <TouchableOpacity
              key={tab.id}
              onPress={() => onItemPress?.(tab.id)}
              onPressIn={() => animatePress(index, 0.93)}
              onPressOut={() => animatePress(index, 1)}
              activeOpacity={0.8}
              style={styles.bottomNavItem}
              accessible
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
              accessibilityLabel={tab.label}
            >
              <Animated.View
                style={[
                  styles.bottomNavIconCircle,
                  isActive && styles.bottomNavIconCircleActive,
                  scaleStyle,
                ]}
              >
                {tab.id === 'Profile' && resolvedProfile && !imageErrors.customProfile ? (
                  <Image
                    source={{ uri: resolvedProfile }}
                    style={[
                      styles.profileAvatar,
                      isActive && styles.profileAvatarActive,
                    ]}
                    onError={() => handleImageError('customProfile')}
                  />
                ) : iconSource && !imageErrors[tab.id] ? (
                  <Image
                    source={iconSource}
                    style={[
                      styles.bottomNavIconImage,
                      tab.id === 'Subscription' && styles.bottomNavSubIconImage,
                      isActive && styles.bottomNavIconImageActive,
                    ]}
                    resizeMode="contain"
                    fadeDuration={0}
                    onError={() => handleImageError(tab.id)}
                  />
                ) : (
                  <Ionicons
                    name={isActive ? tab.fallbackIcon : `${tab.fallbackIcon}-outline`}
                    size={22}
                    color={isActive ? '#6D28D9' : '#94A3B8'}
                  />
                )}
              </Animated.View>

              <Text
                style={[
                  styles.bottomNavLabel,
                  isActive && styles.bottomNavLabelActive,
                ]}
                maxFontSizeMultiplier={1.15}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {tabLabel}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  bottomNavWrapper: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingTop: 8,
    shadowColor: '#4C1D95',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 16,
    borderTopWidth: 1,
    borderTopColor: '#F3EEFF',
    zIndex: 200,
  },
  bottomNavRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 6,
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
  },
  bottomNavItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomNavIconCircle: {
    width: 44,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  bottomNavIconCircleActive: {
    backgroundColor: '#EDE9FE',
  },
  bottomNavIconImage: {
    width: 30,
    height: 30,
    borderRadius: 7,
  },
  bottomNavSubIconImage: {
    width: 32,
    height: 32,
  },
  bottomNavIconImageActive: {
    transform: [{ scale: 1.06 }],
  },
  profileAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#DDD6FE',
  },
  profileAvatarActive: {
    borderColor: '#6D28D9',
  },
  bottomNavLabel: {
    fontSize: 10.5,
    fontWeight: '600',
    color: '#94A3B8',
    textAlign: 'center',
    maxWidth: 72,
  },
  bottomNavLabelActive: {
    color: '#6D28D9',
    fontWeight: '800',
  },
});

export default memo(BottomNavBar);
