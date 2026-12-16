import React, { useRef, useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Modal,
  Animated,
  Platform,
  Alert,
  Linking,
  BackHandler,
  PanResponder,
  Easing,
  useWindowDimensions,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import sessionService from '../../services/sessionService';
import { resolveImageUrl } from '../../config/env';
import { useScreenInsets } from '../../hooks/useScreenInsets';
import { AnimatedPressable } from '../../components/AnimatedUI';

// ✅ Navbar image (bottom-left of drawer footer)
const hamburgerNavIcon = require('../../assets/icons/hamnav.png');

// ✅ Logout icon (for logout confirmation popup card)
const logoutPopupIcon = require('../../assets/icons/logout.png');

// ✅ YouTube Channel URL
const YOUTUBE_CHANNEL_URL = 'https://youtube.com/@kahanilandofficial?si=7ZdQuhretBBz37Hl';

// ✅ Fallback web URL (if app link fails)
const YOUTUBE_WEB_URL = 'https://youtube.com/@kahanilandofficial';

// ----- GROUPED MODERN MENU SECTIONS -----
const MENU_SECTIONS = [
  {
    key: 'learning',
    title: 'LEARNING & PROFILE',
    items: [
      { id: 'home', icon: 'home', label: 'Home', iconColor: '#7C3AED', iconBg: '#EDE9FE' },
      { id: 'profile', icon: 'person', label: 'My Profile & Account', iconColor: '#6366F1', iconBg: '#E0E7FF' },
      { id: 'classes', icon: 'class', label: 'My Classes', iconColor: '#F43F5E', iconBg: '#FFE4E6' },
      { id: 'progress', icon: 'insert-chart', label: 'Progress Report', iconColor: '#10B981', iconBg: '#D1FAE5' },
      { id: 'parents', icon: 'people', label: 'Parent Zone', iconColor: '#0EA5E9', iconBg: '#E0F2FE' },
    ],
  },
  {
    key: 'billing',
    title: 'PLANS & BILLING',
    items: [
      { id: 'subscription', icon: 'subscriptions', label: 'My Subscriptions', iconColor: '#EC4899', iconBg: '#FCE7F3' },
      { id: 'plans', icon: 'stars', label: 'Subscription Plans', iconColor: '#F59E0B', iconBg: '#FEF3C7' },
      { id: 'transactions', icon: 'receipt-long', label: 'My Transactions', iconColor: '#8B5CF6', iconBg: '#F3E8FF' },
    ],
  },
  {
    key: 'support',
    title: 'SETTINGS & INFO',
    items: [
      { id: 'settings', icon: 'settings', label: 'Settings', iconColor: '#3B82F6', iconBg: '#DBEAFE' },
      { id: 'privacy', icon: 'privacy-tip', label: 'Privacy Policy', iconColor: '#22C55E', iconBg: '#DCFCE7' },
      { id: 'terms', icon: 'description', label: 'Terms and Conditions', iconColor: '#06B6D4', iconBg: '#CFFAFE' },
      { id: 'about', icon: 'info', label: 'About', iconColor: '#14B8A6', iconBg: '#CCFBF1' },
    ],
  },
];

const LOGOUT_ITEM = {
  id: 'logout',
  icon: 'logout',
  label: 'Logout',
  iconColor: '#E11D48',
  iconBg: '#FFE4E6',
};

// ----- MEMOIZED MODERN MENU ROW -----
const MenuItemRow = React.memo(({ item, onPress, showDivider }) => {
  return (
    <View>
      <AnimatedPressable
        style={styles.menuRowTouch}
        onPress={() => onPress(item)}
        activeOpacity={0.78}
        scaleTo={0.97}
        delayPressIn={0}
        accessible
        accessibilityRole="button"
        accessibilityLabel={item.label}
      >
        <View style={styles.menuRowContent}>
          <View style={[styles.iconSquircle, { backgroundColor: item.iconBg }]}>
            <MaterialIcons name={item.icon} size={19} color={item.iconColor} />
          </View>
          <Text style={styles.menuRowLabel} numberOfLines={1}>
            {item.label}
          </Text>
          <View style={styles.chevronPill}>
            <Ionicons name="chevron-forward" size={14} color="#7C3AED" />
          </View>
        </View>
      </AnimatedPressable>
      {showDivider && <View style={styles.rowDivider} />}
    </View>
  );
});

const HamburgerMenu = ({ visible, onClose, userName = 'Eity', profileImage, navigation, onAboutPress }) => {
  const { top: topInset, bottom: bottomInset } = useScreenInsets();
  const { width } = useWindowDimensions();
  const isTabletDevice = width >= 768;
  const drawerWidth = Math.min(width * 0.82, isTabletDevice ? 380 : 320);
  const drawerWidthRef = useRef(drawerWidth);
  drawerWidthRef.current = drawerWidth;

  const [isModalVisible, setIsModalVisible] = useState(visible);
  const isModalVisibleRef = useRef(isModalVisible);
  isModalVisibleRef.current = isModalVisible;
  const slideAnim = useRef(new Animated.Value(-drawerWidth)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scrollViewRef = useRef(null);
  const isClosingRef = useRef(false);
  const hasAnimatedInRef = useRef(false);

  // Logout Confirmation Modal States & Animations
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const logoutScaleAnim = useRef(new Animated.Value(0.85)).current;

  // Open logout modal with smooth spring animation in the center of the screen
  const openLogoutModal = useCallback(() => {
    setShowLogoutModal(true);
    logoutScaleAnim.setValue(0.85);
    Animated.spring(logoutScaleAnim, {
      toValue: 1,
      friction: 6,
      tension: 80,
      useNativeDriver: true,
    }).start();
  }, [logoutScaleAnim]);

  // Close logout modal with smooth scale down
  const closeLogoutModal = useCallback((callback) => {
    Animated.timing(logoutScaleAnim, {
      toValue: 0.85,
      duration: 120,
      useNativeDriver: true,
    }).start(() => {
      setShowLogoutModal(false);
      if (typeof callback === 'function') {
        callback();
      }
    });
  }, [logoutScaleAnim]);

  // Smooth slide-out closing function (drawer slides out to the left before dismissing)
  const handleClose = useCallback((callback, shouldDismissLogout = true) => {
    if (isClosingRef.current) return;
    isClosingRef.current = true;
    hasAnimatedInRef.current = false;
    if (shouldDismissLogout) {
      setShowLogoutModal(false);
    }

    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: -drawerWidthRef.current,
        duration: 200,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 180,
        useNativeDriver: true,
      }),
    ]).start(({ finished }) => {
      isClosingRef.current = false;
      if (finished) {
        isModalVisibleRef.current = false;
        setIsModalVisible(false);
        onClose?.();
        if (typeof callback === 'function') {
          callback();
        }
      }
    });
  }, [slideAnim, fadeAnim, onClose]);

  // Confirm logout: close modal -> execute logout & reset navigation
  const handleConfirmLogout = useCallback(() => {
    closeLogoutModal(async () => {
      try {
        await sessionService.logout();
      } catch (err) {
        console.warn('[HamburgerMenu] logout error:', err);
      }
      navigation.reset({
        index: 0,
        routes: [{ name: 'Welcome' }],
      });
    });
  }, [closeLogoutModal, navigation]);

  // Smooth slide-in opening function (drawer slides smoothly from left edge to 0)
  const startOpenAnimation = useCallback(() => {
    if (hasAnimatedInRef.current || isClosingRef.current) return;
    hasAnimatedInRef.current = true;

    // Ensure initial off-screen values before slide animation starts
    slideAnim.setValue(-drawerWidthRef.current);
    fadeAnim.setValue(0);

    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 280,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 240,
        useNativeDriver: true,
      }),
    ]).start();
  }, [slideAnim, fadeAnim]);

  // Synchronize with external `visible` prop with continuous smooth side slide
  useEffect(() => {
    if (visible) {
      isClosingRef.current = false;
      hasAnimatedInRef.current = false;
      // Pre-position drawer completely offscreen to the left before showing modal
      slideAnim.setValue(-drawerWidthRef.current);
      fadeAnim.setValue(0);
      setIsModalVisible(true);

      // Fast fallback: if onShow doesn't fire within 80ms, ensure animation starts smoothly
      const fallbackTimer = setTimeout(() => {
        if (!hasAnimatedInRef.current && !isClosingRef.current) {
          startOpenAnimation();
        }
      }, 80);

      return () => clearTimeout(fallbackTimer);
    } else if (isModalVisibleRef.current && !isClosingRef.current) {
      handleClose();
    }
  }, [visible, handleClose, startOpenAnimation, slideAnim, fadeAnim]);

  // Hardware BackHandler
  useEffect(() => {
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      if (showLogoutModal) {
        closeLogoutModal();
        return true;
      }
      if (isModalVisible) {
        handleClose();
        return true;
      }
      return false;
    });
    return () => backHandler.remove();
  }, [showLogoutModal, isModalVisible, handleClose, closeLogoutModal]);

  // PanResponder for natural leftward swipe to close (never interferes with vertical scrolling)
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        if (isClosingRef.current) return false;
        const { dx, dy } = gestureState;
        // Only capture horizontal leftward drag
        return dx < -15 && Math.abs(dx) > Math.abs(dy) * 2;
      },
      onPanResponderMove: (_, gestureState) => {
        const { dx } = gestureState;
        if (dx < 0) {
          slideAnim.setValue(Math.max(dx, -drawerWidthRef.current));
          const progress = 1 - Math.min(1, Math.abs(dx) / drawerWidthRef.current);
          fadeAnim.setValue(Math.max(0, progress));
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        const { dx, vx } = gestureState;
        const currentDrawerWidth = drawerWidthRef.current;
        if (dx < -currentDrawerWidth * 0.3 || vx < -0.5) {
          handleClose();
        } else {
          Animated.parallel([
            Animated.timing(slideAnim, {
              toValue: 0,
              duration: 200,
              useNativeDriver: true,
              easing: Easing.out(Easing.quad),
            }),
            Animated.timing(fadeAnim, {
              toValue: 1,
              duration: 180,
              useNativeDriver: true,
            }),
          ]).start();
        }
      },
    })
  ).current;

  // ----- YouTube Handler (robust) -----
  const handleYouTubePress = async () => {
    try {
      // 1️⃣ Try opening the YouTube app first (deep link)
      const appUrl =
        Platform.OS === 'android'
          ? 'vnd.youtube://www.youtube.com/@kahanilandofficial'
          : 'youtube://www.youtube.com/@kahanilandofficial';

      // 2️⃣ Then try the full https URL
      const httpsUrl = YOUTUBE_CHANNEL_URL;

      // 3️⃣ Finally fall back to the plain web URL
      const webUrl = YOUTUBE_WEB_URL;

      const tryOpen = async (url) => {
        try {
          await Linking.openURL(url);
          return true;
        } catch (e) {
          return false;
        }
      };

      // Attempt in order: app deep link → https URL → web URL
      let opened = await tryOpen(appUrl);
      if (!opened) opened = await tryOpen(httpsUrl);
      if (!opened) opened = await tryOpen(webUrl);

      if (!opened) {
        Alert.alert('Error', 'Unable to open YouTube. Please try again.');
      }
    } catch (error) {
      Alert.alert('Error', 'Unable to open YouTube. Please try again.');
    }
  };

  // ----- Menu item press with smooth slide out before navigation -----
  const handleMenuItemPress = useCallback((item) => {
    // When clicking logout, smoothly close drawer so the popup card appears right in the middle of HomeScreen!
    if (item.id === 'logout') {
      handleClose(() => {
        openLogoutModal();
      }, false);
      return;
    }

    handleClose(() => {
      switch (item.id) {
        case 'home': navigation.navigate('Main'); break;
        case 'profile': navigation.navigate('UserProfile'); break;
        case 'classes': navigation.navigate('MyClasses'); break;
        case 'progress': navigation.navigate('ProgressReport'); break;
        case 'parents': navigation.navigate('ParentZone'); break;
        case 'subscription': navigation.navigate('MySubscription'); break;
        case 'plans': navigation.navigate('SelectClass'); break;
        case 'transactions': navigation.navigate('MyTransactions'); break;
        case 'settings': navigation.navigate('Settings'); break;
        case 'privacy': navigation.navigate('PrivacyPolicy'); break;
        case 'terms': navigation.navigate('TermsConditions'); break;
        case 'about':
          if (onAboutPress) {
            onAboutPress();
          } else {
            navigation.navigate('About');
          }
          break;
        default:
          Alert.alert(`${item.label}`, 'Coming Soon! 🚀', [{ text: 'OK' }]);
      }
    });
  }, [handleClose, navigation, onAboutPress, openLogoutModal]);

  // ----- MAIN RENDER: Side navigation drawer with smooth side-slide and animated backdrop -----
  return (
    <>
      <Modal
        transparent
        visible={isModalVisible}
        onRequestClose={() => handleClose()}
        animationType="none"
        statusBarTranslucent={true}
        onShow={startOpenAnimation}
      >
      <View style={styles.modalRoot}>
        {/* Animated Dark Backdrop - Softly fades in on open, fades out on close */}
        <Animated.View style={[styles.drawerBackdrop, { opacity: fadeAnim }]}>
          <TouchableOpacity
            style={StyleSheet.absoluteFill}
            activeOpacity={1}
            onPress={() => handleClose()}
            accessible={true}
            accessibilityLabel="Close drawer"
          />
        </Animated.View>

        {/* Solid Drawer Surface - Slides smoothly from left edge without popup fade */}
        <Animated.View
          {...panResponder.panHandlers}
          style={[
            styles.drawerContainer,
            {
              width: drawerWidth,
              transform: [{ translateX: slideAnim }],
            },
          ]}
        >
          {/* Subtle HomeScreen-matched gradient overlay & pastel ambient clouds */}
          <LinearGradient
            colors={['rgba(236, 228, 255, 0.0)', 'rgba(243, 238, 255, 0.72)', 'rgba(237, 230, 255, 0.45)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          />
          <View style={styles.ambientCloudTop} pointerEvents="none" />
          <View style={styles.ambientCloudBottom} pointerEvents="none" />

          {/* Modern Hero Profile Header */}
          <View style={[styles.drawerHeaderWrapper, { paddingTop: Math.max(topInset, 14) + 6 }]}>
            <LinearGradient
              colors={['#9F6BFF', '#7C3AED', '#6D28D9']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.heroProfileCard}
            >
              {/* Soft decorative bubbles inside hero card */}
              <View style={styles.heroBubbleOne} pointerEvents="none" />
              <View style={styles.heroBubbleTwo} pointerEvents="none" />

              {/* Frosted Close Button (top-right inside header card) */}
              <TouchableOpacity
                style={styles.drawerCloseBtn}
                onPress={() => handleClose()}
                activeOpacity={0.75}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                accessible={true}
                accessibilityRole="button"
                accessibilityLabel="Close drawer"
              >
                <Ionicons name="close" size={18} color="#FFFFFF" />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.drawerHeaderContent}
                activeOpacity={0.85}
                onPress={() => {
                  handleClose(() => navigation.navigate('UserProfile'));
                }}
                accessible={true}
                accessibilityRole="button"
                accessibilityLabel="View & Edit Profile"
              >
                <View style={styles.avatarWrapper}>
                  {resolveImageUrl(profileImage) ? (
                    <Image source={{ uri: resolveImageUrl(profileImage) }} style={styles.drawerAvatar} />
                  ) : (
                    <View style={styles.drawerAvatarPlaceholder}>
                      <Text style={styles.drawerAvatarEmoji}>👤</Text>
                    </View>
                  )}
                  <View style={styles.avatarStarBadge}>
                    <Text style={styles.avatarStarBadgeText}>⭐</Text>
                  </View>
                </View>

                <View style={styles.drawerHeaderTextContainer}>
                  <Text style={styles.drawerGreetingLabel}>Hello,</Text>
                  <Text style={styles.drawerUserName} numberOfLines={1}>
                    {userName}
                  </Text>

                  <View style={styles.viewProfilePill}>
                    <Text style={styles.drawerWelcomeText}>View & Edit Profile</Text>
                    <Ionicons name="chevron-forward" size={12} color="#FFFFFF" />
                  </View>
                </View>
              </TouchableOpacity>
            </LinearGradient>
          </View>

          {/* Menu List - Modern Grouped Sections */}
          <View style={styles.scrollWrapper}>
            <ScrollView
              ref={scrollViewRef}
              style={styles.drawerMenu}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
              showsHorizontalScrollIndicator={false}
              bounces={true}
              overScrollMode="never"
              directionalLockEnabled={true}
              nestedScrollEnabled={true}
              keyboardShouldPersistTaps="handled"
              decelerationRate={Platform.OS === 'ios' ? 'normal' : 0.985}
              scrollEventThrottle={16}
              removeClippedSubviews={Platform.OS === 'android'}
            >
              {MENU_SECTIONS.map((section) => (
                <View key={section.key} style={styles.sectionBlock}>
                  <Text style={styles.sectionHeaderText}>{section.title}</Text>
                  <View style={styles.sectionCard}>
                    {section.items.map((item, idx) => (
                      <MenuItemRow
                        key={item.id}
                        item={item}
                        onPress={handleMenuItemPress}
                        showDivider={idx < section.items.length - 1}
                      />
                    ))}
                  </View>
                </View>
              ))}

              {/* Dedicated Modern Logout Card */}
              <AnimatedPressable
                style={styles.logoutMenuCard}
                onPress={() => handleMenuItemPress(LOGOUT_ITEM)}
                activeOpacity={0.82}
                scaleTo={0.97}
                delayPressIn={0}
                accessible
                accessibilityRole="button"
                accessibilityLabel={LOGOUT_ITEM.label}
              >
                <View style={styles.menuRowContent}>
                  <View style={[styles.iconSquircle, { backgroundColor: LOGOUT_ITEM.iconBg }]}>
                    <MaterialIcons name={LOGOUT_ITEM.icon} size={19} color={LOGOUT_ITEM.iconColor} />
                  </View>
                  <Text style={styles.logoutMenuLabel}>{LOGOUT_ITEM.label}</Text>
                  <View style={styles.logoutChevronPill}>
                    <Ionicons name="chevron-forward" size={14} color="#E11D48" />
                  </View>
                </View>
              </AnimatedPressable>
            </ScrollView>
          </View>

          {/* Modern Frosted Footer */}
          <View style={[styles.drawerFooter, { paddingBottom: Math.max(bottomInset, 10) }]}>
            <View style={styles.footerRow}>
              <Image
                source={hamburgerNavIcon}
                style={styles.footerImage}
                resizeMode="contain"
              />

              <View style={styles.footerRightColumn}>
                <View style={styles.footerTitleContainer}>
                  <Text style={[styles.footerTitle, styles.titleColor1]}>K</Text>
                  <Text style={[styles.footerTitle, styles.titleColor2]}>a</Text>
                  <Text style={[styles.footerTitle, styles.titleColor3]}>h</Text>
                  <Text style={[styles.footerTitle, styles.titleColor4]}>a</Text>
                  <Text style={[styles.footerTitle, styles.titleColor5]}>n</Text>
                  <Text style={[styles.footerTitle, styles.titleColor6]}>i</Text>
                  <Text style={[styles.footerTitle, styles.titleColor1]}>L</Text>
                  <Text style={[styles.footerTitle, styles.titleColor2]}>a</Text>
                  <Text style={[styles.footerTitle, styles.titleColor3]}>n</Text>
                  <Text style={[styles.footerTitle, styles.titleColor4]}>d</Text>
                </View>

                <TouchableOpacity
                  style={styles.youtubeIconButton}
                  onPress={handleYouTubePress}
                  activeOpacity={0.8}
                  accessible
                  accessibilityRole="button"
                  accessibilityLabel="Visit KahaniLand YouTube channel"
                >
                  <FontAwesome name="youtube-play" size={16} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.footerBottom}>
              <View style={styles.craftedBadge}>
                <Text style={styles.craftedByText}>
                  Crafted with <Text style={styles.heartText}>❤️</Text> by{' '}
                  <Text style={styles.companyName}>TechnoVani Pvt. Ltd.</Text>
                </Text>
              </View>

              <View style={styles.versionBadge}>
                <View style={styles.versionDot} />
                <Text style={styles.drawerVersion}>v1.6.5</Text>
              </View>
            </View>
          </View>
        </Animated.View>
      </View>
    </Modal>

    {/* ===== BEAUTIFUL COLORFUL LOGOUT CONFIRMATION POPUP (CENTERED ON SCREEN) ===== */}
    <Modal
      transparent={true}
      visible={showLogoutModal}
      animationType="fade"
      statusBarTranslucent={true}
      onRequestClose={closeLogoutModal}
    >
      <View style={styles.logoutModalOverlay}>
        {/* Tap outside backdrop to dismiss */}
        <TouchableOpacity
          style={StyleSheet.absoluteFill}
          activeOpacity={1}
          onPress={closeLogoutModal}
          accessible={true}
          accessibilityLabel="Cancel logout"
        />

        {/* Centered Popup Card */}
        <Animated.View
          style={[
            styles.logoutCard,
            {
              transform: [{ scale: logoutScaleAnim }],
            },
          ]}
        >
          {/* Top Colorful Accent Strip */}
          <View style={styles.logoutAccentStrip} />

          {/* Glowing Icon Circle */}
          <View style={styles.logoutIconHalo}>
            <Image
              source={logoutPopupIcon}
              style={styles.logoutIconImage}
              resizeMode="contain"
            />
          </View>

          {/* Title & Friendly Subtitle */}
          <Text style={styles.logoutTitle}>Log Out?</Text>
          <Text style={styles.logoutSubtitle}>
            Are you sure you want to log out from Kahaniland?
          </Text>

          {/* Action Buttons Row */}
          <View style={styles.logoutButtonsRow}>
            <TouchableOpacity
              style={[styles.logoutBtn, styles.logoutCancelBtn]}
              onPress={closeLogoutModal}
              activeOpacity={0.75}
            >
              <Text style={styles.logoutCancelBtnText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.logoutBtn, styles.logoutConfirmBtn]}
              onPress={handleConfirmLogout}
              activeOpacity={0.85}
            >
              <Text style={styles.logoutConfirmBtnText}>Log Out</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </View>
    </Modal>
  </>
);
};

// ----- STYLES -----
const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  drawerBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  drawerContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    height: '100%',
    flexDirection: 'column',
    backgroundColor: 'rgba(236, 228, 255, 0.96)',
    paddingTop: 0,
    shadowColor: '#4C1D95',
    shadowOffset: { width: 6, height: 0 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
    elevation: 20,
    borderTopRightRadius: 32,
    borderBottomRightRadius: 32,
    overflow: 'hidden',
  },
  ambientCloudTop: {
    position: 'absolute',
    top: -30,
    right: -45,
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: 'rgba(255, 255, 255, 0.45)',
  },
  ambientCloudBottom: {
    position: 'absolute',
    bottom: 110,
    left: -50,
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(255, 255, 255, 0.35)',
  },
  drawerHeaderWrapper: {
    paddingHorizontal: 14,
    paddingBottom: 10,
    backgroundColor: 'transparent',
  },
  heroProfileCard: {
    borderRadius: 24,
    paddingHorizontal: 14,
    paddingVertical: 14,
    position: 'relative',
    overflow: 'hidden',
    borderWidth: 1.2,
    borderColor: 'rgba(255, 255, 255, 0.35)',
    shadowColor: '#5B21B6',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.24,
    shadowRadius: 12,
    elevation: 8,
  },
  heroBubbleOne: {
    position: 'absolute',
    top: -22,
    right: -18,
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
  },
  heroBubbleTwo: {
    position: 'absolute',
    bottom: -26,
    left: 28,
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  drawerCloseBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    zIndex: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    borderRadius: 16,
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.38)',
  },
  drawerHeaderContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 32,
  },
  avatarWrapper: {
    position: 'relative',
  },
  drawerAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 2.5,
    borderColor: '#FFFFFF',
  },
  drawerAvatarPlaceholder: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(255, 255, 255, 0.24)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2.5,
    borderColor: '#FFFFFF',
  },
  drawerAvatarEmoji: {
    fontSize: 22,
  },
  avatarStarBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.2,
    borderColor: '#DDD6FE',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.16,
    shadowRadius: 2,
    elevation: 2,
  },
  avatarStarBadgeText: {
    fontSize: 10,
  },
  drawerHeaderTextContainer: {
    flex: 1,
    marginLeft: 12,
  },
  drawerGreetingLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.85)',
    letterSpacing: 0.2,
  },
  drawerUserName: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
    flexShrink: 1,
    marginBottom: 4,
  },
  viewProfilePill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 9,
    paddingVertical: 3.5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.28)',
  },
  drawerWelcomeText: {
    fontSize: 11,
    color: '#FFFFFF',
    fontWeight: '700',
  },
  scrollWrapper: {
    flex: 1,
    minHeight: 0,
    position: 'relative',
    backgroundColor: 'transparent',
  },
  drawerMenu: {
    flex: 1,
    minHeight: 0,
    paddingHorizontal: 14,
    backgroundColor: 'transparent',
  },
  scrollContent: {
    paddingTop: 4,
    paddingBottom: 14,
  },
  sectionBlock: {
    marginBottom: 12,
  },
  sectionHeaderText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#6D28D9',
    letterSpacing: 0.9,
    marginLeft: 6,
    marginBottom: 6,
    opacity: 0.8,
  },
  sectionCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    borderRadius: 20,
    borderWidth: 1.2,
    borderColor: '#FFFFFF',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    overflow: 'hidden',
  },
  menuRowTouch: {
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  menuRowContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconSquircle: {
    width: 36,
    height: 36,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 11,
  },
  menuRowLabel: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: '#1E1B4B',
    letterSpacing: -0.1,
  },
  chevronPill: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#F5F3FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  rowDivider: {
    height: 1,
    backgroundColor: '#F3EEFF',
    marginLeft: 59,
    marginRight: 12,
  },
  logoutMenuCard: {
    backgroundColor: '#FFF1F2',
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginTop: 2,
    borderWidth: 1.2,
    borderColor: '#FECDD3',
    shadowColor: '#E11D48',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  logoutMenuLabel: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    color: '#BE123C',
  },
  logoutChevronPill: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FFE4E6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  drawerFooter: {
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.78)',
    borderTopWidth: 1,
    borderTopColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 0,
    minHeight: 78,
    overflow: 'visible',
  },
  footerImage: {
    width: 82,
    height: 82,
    borderRadius: 12,
    marginRight: 8,
    marginLeft: -8,
    transform: [{ scale: 1.25 }],
  },
  footerRightColumn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 6,
    marginTop: -4,
  },
  footerTitleContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingRight: 4,
  },
  footerTitle: {
    fontSize: 21,
    fontWeight: '800',
    textShadowColor: 'rgba(109, 40, 217, 0.14)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
    letterSpacing: 0.5,
  },
  titleColor1: { color: '#FF6B6B' },
  titleColor2: { color: '#F59E0B' },
  titleColor3: { color: '#10B981' },
  titleColor4: { color: '#3B82F6' },
  titleColor5: { color: '#8B5CF6' },
  titleColor6: { color: '#EC4899' },
  youtubeIconButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FF0000',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 5,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    shadowColor: '#FF0000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.35,
    shadowRadius: 5,
    elevation: 4,
  },
  footerBottom: {
    alignItems: 'center',
    paddingTop: 2,
  },
  craftedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  craftedByText: {
    fontSize: 10.5,
    color: '#475569',
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  heartText: {
    fontSize: 10.5,
  },
  companyName: {
    fontWeight: '800',
    color: '#6D28D9',
    fontSize: 11,
    letterSpacing: 0.2,
  },
  versionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#EDE9FE',
    paddingHorizontal: 9,
    paddingVertical: 2.5,
    borderRadius: 10,
  },
  versionDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#7C3AED',
  },
  drawerVersion: {
    fontSize: 9.5,
    color: '#5B21B6',
    fontWeight: '700',
    letterSpacing: 0.4,
  },

  // ===== COLORFUL LOGOUT CONFIRMATION POPUP CARD (CENTERED ON SCREEN) =====
  logoutModalOverlay: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(15, 23, 42, 0.62)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  logoutCard: {
    width: '88%',
    maxWidth: 320,
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    paddingTop: 18,
    paddingBottom: 22,
    paddingHorizontal: 22,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    borderWidth: 2,
    borderColor: '#FFD4D9',
    shadowColor: '#FF4757',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.24,
    shadowRadius: 20,
    elevation: 25,
  },
  logoutAccentStrip: {
    width: 48,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#FF6B81',
    marginBottom: 16,
    opacity: 0.85,
  },
  logoutIconHalo: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: '#FFF0F2',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2.5,
    borderColor: '#FFCCD2',
    marginBottom: 14,
    shadowColor: '#FF6B81',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  logoutIconImage: {
    width: 52,
    height: 52,
  },
  logoutTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#2D1B4E',
    marginBottom: 6,
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  logoutSubtitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 22,
    paddingHorizontal: 8,
  },
  logoutButtonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    gap: 12,
  },
  logoutBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutCancelBtn: {
    backgroundColor: '#F1F5F9',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  logoutCancelBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#475569',
  },
  logoutConfirmBtn: {
    backgroundColor: '#FF4757',
    borderWidth: 1.5,
    borderColor: '#FF2E44',
    shadowColor: '#FF4757',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 6,
  },
  logoutConfirmBtnText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
});

export default React.memo(HamburgerMenu);
