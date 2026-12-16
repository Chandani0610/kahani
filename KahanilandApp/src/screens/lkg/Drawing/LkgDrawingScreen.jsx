// src/screens/lkg/Drawing/LkgDrawingScreen.jsx
// LKG Drawing & Tracing Studio - Sleek, Compact & Beautiful Hub

import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Animated,
  Vibration,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import Orientation from 'react-native-orientation-locker';
import SoundHelper from '../../../utils/SoundHelper';
import { useScreenInsets } from '../../../hooks/useScreenInsets';
import { moderateScale } from '../../../utils/responsive';
import { AnimatedPressable, useReducedMotion } from '../../../components/AnimatedUI';
import ModernNurseryHeader from '../../../components/ModernNurseryHeader';
import MascotFooterBanner from '../../../components/MascotFooterBanner';
import drawingSoundManager, {
  getDrawingSoundEnabled,
  setDrawingSoundEnabled,
  subscribeDrawingSound,
  safeSpeak as managerSpeak,
} from './drawingSoundManager';


// Safe Sound wrappers connected to centralized drawingSoundManager
const safeSpeak = (text) => {
  if (!getDrawingSoundEnabled()) return;
  try {
    managerSpeak(text);
  } catch (_) {}
};

const safeStopSound = () => {
  try {
    if (SoundHelper && typeof SoundHelper.stop === 'function') {
      SoundHelper.stop();
    }
  } catch (_) {}
};

// Activity Cards Configuration
const DRAWING_ACTIVITIES = [
  {
    id: 'free',
    title: 'Magic Free Drawing',
    subtitle: 'Draw & paint freely with rainbow crayons',
    badge: 'Creative Studio 🎨',
    emoji: '🎨',
    screen: 'LkgFreeTracing',
    gradient: ['#0284C7', '#38BDF8'],
    accentShadow: '#0284C7',
    speechText: 'Free Drawing! Let your creativity flow!',
  },
  {
    id: 'numbers',
    title: 'Numbers Tracing',
    subtitle: 'Trace numbers 1 to 100 with guided lines',
    badge: 'Numbers 1-100 🔢',
    emoji: '🔢',
    screen: 'LkgNumbersTracing',
    gradient: ['#E11D48', '#FF6B8B'],
    accentShadow: '#E11D48',
    speechText: 'Numbers Tracing! Trace numbers 1 to 100!',
  },
  {
    id: 'letters',
    title: 'Small Letters (a to z)',
    subtitle: 'Trace lowercase alphabet with smooth strokes',
    badge: 'Lowercase a-z 🔤',
    emoji: '🔤',
    screen: 'LkgSmallLettersTracing',
    gradient: ['#059669', '#34D399'],
    accentShadow: '#059669',
    speechText: 'Small Letters Tracing! Trace lowercase a to z!',
  },
  {
    id: 'words',
    title: 'Words Tracing',
    subtitle: 'Trace 3-4 letter words and learn spelling',
    badge: 'Fun Spelling 📝',
    emoji: '📝',
    screen: 'LkgWordTracing',
    gradient: ['#7C3AED', '#A855F7'],
    accentShadow: '#7C3AED',
    speechText: 'Words Tracing! Spell and trace fun words!',
  },
  {
    id: 'writing_slate',
    title: 'Capital Letters & Slate',
    subtitle: 'Trace uppercase A to Z on the colorful slate',
    badge: 'Capital A-Z ✍️',
    emoji: '✍️',
    screen: 'LkgWriting',
    gradient: ['#D97706', '#FBBF24'],
    accentShadow: '#D97706',
    speechText: 'Writing Slate! Trace capital letters and color!',
  },
];

// Sleek Cute Activity Card with Tactile Feedback
const ActivityCard = ({ item, index, onSelect }) => {
  const reducedMotion = useReducedMotion();
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(reducedMotion ? 1 : 0)).current;
  const translateY = useRef(new Animated.Value(reducedMotion ? 0 : 14)).current;

  useEffect(() => {
    if (reducedMotion) {
      fadeAnim.setValue(1);
      translateY.setValue(0);
      return;
    }
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 280,
        delay: Math.min(index * 55, 240),
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 280,
        delay: Math.min(index * 55, 240),
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, translateY, index, reducedMotion]);

  const handlePressIn = () => {
    if (reducedMotion) return;
    Animated.spring(scaleAnim, {
      toValue: 0.96,
      friction: 6,
      tension: 60,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    if (reducedMotion) return;
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 5,
      tension: 40,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View
      style={[
        styles.cardWrapper,
        {
          opacity: fadeAnim,
          transform: [{ translateY }, { scale: scaleAnim }],
          shadowColor: item.accentShadow || item.gradient[0],
        },
      ]}
    >
      <TouchableOpacity
        activeOpacity={0.92}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={() => onSelect(item)}
        style={styles.cardTouchable}
      >
        <LinearGradient
          colors={item.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.cardGradient}
        >
          {/* Subtle Decorative Background Bubbles */}
          <View style={styles.cardBgBubble1} />
          <View style={styles.cardBgBubble2} />

          {/* Left: Mascot Box */}
          <View style={styles.mascotBox}>
            <Text style={styles.mascotEmoji}>{item.emoji}</Text>
          </View>

          {/* Center: Title & Subtitle */}
          <View style={styles.cardTextContainer}>
            <View style={styles.badgeRow}>
              <View style={styles.cardBadge}>
                <Text style={styles.cardBadgeText}>{item.badge}</Text>
              </View>
            </View>
            <Text style={styles.cardTitle} numberOfLines={1}>
              {item.title}
            </Text>
            <Text style={styles.cardSubtitle} numberOfLines={1}>
              {item.subtitle}
            </Text>
          </View>

          {/* Right: Action Button Circle */}
          <View style={styles.actionArrowCircle}>
            <Icon name="arrow-forward" size={18} color={item.gradient[0]} />
          </View>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
};

// Main Drawing Studio Hub Component
const LkgDrawingScreen = () => {
  const navigation = useNavigation();
  const insets = useScreenInsets();
  const { headerMinHeight, headerPaddingTop, headerPaddingBottom } = insets;
  const topInset = insets.topInset || insets.top || 0;
  const bottomInset = insets.bottomInset || insets.bottom || 0;

  const mascotPulse = useRef(new Animated.Value(1)).current;
  const [isSoundOn, setIsSoundOn] = useState(getDrawingSoundEnabled());

  useEffect(() => {
    return subscribeDrawingSound((enabled) => {
      setIsSoundOn(enabled);
    });
  }, []);

  // Portrait Lock & Sound Lifecycle
  useEffect(() => {
    if (Orientation && typeof Orientation.lockToPortrait === 'function') {
      try {
        Orientation.lockToPortrait();
      } catch (_) {}
    }

    // Playful welcome greeting only if sound enabled
    const timer = setTimeout(() => {
      if (getDrawingSoundEnabled()) {
        safeSpeak('Welcome to Drawing Studio! Pick any activity to begin!');
      }
    }, 350);

    // Continuous gentle floating animation for mascot
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(mascotPulse, {
          toValue: 1.08,
          duration: 1600,
          useNativeDriver: true,
        }),
        Animated.timing(mascotPulse, {
          toValue: 0.94,
          duration: 1600,
          useNativeDriver: true,
        }),
      ])
    );
    pulseLoop.start();

    return () => {
      clearTimeout(timer);
      pulseLoop.stop();
      safeStopSound();
    };
  }, [mascotPulse]);

  const handleBack = () => {
    safeStopSound();
    try { Vibration.vibrate(15); } catch (_) {}
    navigation.goBack();
  };

  const handleToggleSound = () => {
    const nextState = !isSoundOn;
    setIsSoundOn(nextState);
    setDrawingSoundEnabled(nextState);
    try { Vibration.vibrate(20); } catch (_) {}
    if (nextState) {
      safeSpeak('Sound on!');
    }
  };

  const handleSelectActivity = (item) => {
    try { Vibration.vibrate(25); } catch (_) {}
    safeSpeak(item.speechText);
    navigation.navigate(item.screen);
  };

  return (
    <View style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={true} />
      <LinearGradient
        colors={['#ECE4FF', '#F3EEFF', '#EDE6FF']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={StyleSheet.absoluteFillObject}
        pointerEvents="none"
      />
      <View style={styles.ambientCloudTopRight} pointerEvents="none" />
      <View style={styles.ambientCloudTopLeft} pointerEvents="none" />

      <ModernNurseryHeader
        title="🎨 Drawing Studio"
        subtitle="LKG Fun Art & Tracing Studio!"
        levelLabel="LKG"
        onBack={handleBack}
        rightActions={
          <AnimatedPressable
            style={[styles.headerActionPill, !isSoundOn && styles.headerActionPillOff]}
            activeOpacity={0.8}
            onPress={handleToggleSound}
            accessibilityLabel={isSoundOn ? 'Mute sound' : 'Unmute sound'}
          >
            <Icon
              name={isSoundOn ? 'volume-high' : 'volume-mute'}
              size={16}
              color={isSoundOn ? '#FFFFFF' : '#FECACA'}
            />
            <Text style={[styles.headerActionPillText, !isSoundOn && { color: '#FECACA' }]}>
              {isSoundOn ? 'Sound' : 'Muted'}
            </Text>
          </AnimatedPressable>
        }
        stats={[
          { icon: '🎨', label: 'Art Studio' },
          { icon: '✏️', label: 'Tracing' },
          { icon: '🔊', label: isSoundOn ? 'Sound On' : 'Muted' },
        ]}
      />

      {/* MAIN SCROLLABLE CONTENT */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(bottomInset + 20, 32) },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* HERO WELCOME BANNER */}
        <View style={[styles.heroBanner, { minHeight: headerMinHeight, paddingTop: headerPaddingTop, paddingBottom: headerPaddingBottom, justifyContent: 'center' }]}>
          <LinearGradient
            colors={['#FFFDF7', '#FFF7ED', '#FEF3C7']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.heroGradient}
          >
            <View style={styles.heroContentRow}>
              <View style={styles.heroLeft}>
                <View style={styles.heroPill}>
                  <Text style={styles.heroPillText}>✨ Little Artist Studio ✨</Text>
                </View>
                <Text style={styles.heroTitle}>Hello Little Artist! 🌈</Text>
                <Text style={styles.heroSubtitle}>
                  Draw freely, trace numbers, lowercase letters & spelling words!
                </Text>
              </View>

              <Animated.View
                style={[
                  styles.heroMascotBox,
                  { transform: [{ scale: mascotPulse }] },
                ]}
              >
                <Text style={styles.heroMascotEmoji}>🎨</Text>
              </Animated.View>
            </View>

            {/* Quick studio features pills */}
            <View style={styles.heroFeaturesRow}>
              <View style={styles.heroFeaturePill}>
                <Text style={styles.heroFeatureText}>🎨 5 Fun Canvas</Text>
              </View>
              <View style={styles.heroFeaturePill}>
                <Text style={styles.heroFeatureText}>✨ Guided Lines</Text>
              </View>
              <View style={styles.heroFeaturePill}>
                <Text style={styles.heroFeatureText}>🌈 Rainbow Art</Text>
              </View>
            </View>
          </LinearGradient>
        </View>

        {/* SECTION HEADER */}
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleRow}>
            <Text style={styles.sectionIcon}>✨</Text>
            <Text style={styles.sectionTitle}>Pick An Activity</Text>
          </View>
          <Text style={styles.sectionSubtitle}>
            Tap any card below to start drawing & tracing! 👇
          </Text>
        </View>

        {/* ACTIVITY CARDS LIST */}
        <View style={styles.cardsContainer}>
          {DRAWING_ACTIVITIES.map((activity, idx) => (
            <ActivityCard
              key={activity.id}
              item={activity}
              index={idx}
              onSelect={handleSelectActivity}
            />
          ))}
        </View>

        {/* BOTTOM MOTIVATIONAL CARD */}
        <View style={styles.bottomMascotCard}>
          <LinearGradient
            colors={['#F5F3FF', '#EDE9FE', '#DDD6FE']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.bottomMascotGradient}
          >
            <Text style={styles.bottomMascotEmoji}>🌟 🎨 🏆</Text>
            <Text style={styles.bottomMascotTitle}>
              You Are a Star Artist! ⭐
            </Text>
            <Text style={styles.bottomMascotText}>
              Practice drawing and tracing daily to boost your creativity and neat handwriting! 🌈
            </Text>
          </LinearGradient>
        </View>

        <MascotFooterBanner
          prefix="Learn "
          keyword="Drawing"
          subtitle="with Fun!"
          rightEmoji="🎨"
          style={{ marginTop: 14 }}
        />
      </ScrollView>
    </View>
  );
};

// ============================================================
// STYLES
// ============================================================
const styles = StyleSheet.create({
  headerActionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    gap: 4,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.42)',
  },
  headerActionPillOff: {
    backgroundColor: 'rgba(0, 0, 0, 0.28)',
    borderColor: 'rgba(254, 202, 202, 0.45)',
  },
  headerActionPillText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  safeArea: {
    flex: 1,
    backgroundColor: '#ECE4FF', // Soft soothing cream/lavender background
  },

  // HEADER
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 112,
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    borderBottomWidth: 1.5,
    borderBottomColor: 'rgba(255, 255, 255, 0.25)',
    elevation: 6,
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 10,
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.45)',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitleBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    paddingHorizontal: 14,
    paddingVertical: 3,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.4)',
  },
  headerTitle: {
    fontSize: moderateScale(17),
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  headerSubtitle: {
    fontSize: moderateScale(11),
    color: '#FFFFFF',
    marginTop: 2,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  soundButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.45)',
  },
  soundButtonMuted: {
    backgroundColor: 'rgba(239, 68, 68, 0.45)',
    borderColor: 'rgba(254, 202, 202, 0.75)',
  },

  // SCROLL CONTAINER
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 12,
    paddingHorizontal: 15,
  },

  // HERO WELCOME BANNER
  heroBanner: {
    marginBottom: 14,
    borderRadius: 22,
    elevation: 4,
    shadowColor: '#F59E0B',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.14,
    shadowRadius: 6,
  },
  heroGradient: {
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1.5,
    borderColor: '#FED7AA',
  },
  heroContentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroLeft: {
    flex: 1,
    paddingRight: 10,
  },
  heroPill: {
    alignSelf: 'flex-start',
    backgroundColor: '#FEF08A',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    marginBottom: 5,
    borderWidth: 1,
    borderColor: '#FACC15',
  },
  heroPillText: {
    fontSize: 10.5,
    fontWeight: '900',
    color: '#854D0E',
    letterSpacing: 0.3,
  },
  heroTitle: {
    fontSize: moderateScale(17),
    fontWeight: '900',
    color: '#1E293B',
    marginBottom: 3,
  },
  heroSubtitle: {
    fontSize: moderateScale(12),
    color: '#64748B',
    lineHeight: 16,
    fontWeight: '600',
  },
  heroMascotBox: {
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FDBA74',
    elevation: 3,
    shadowColor: '#F59E0B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  heroMascotEmoji: {
    fontSize: 28,
  },
  heroFeaturesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(251, 191, 36, 0.3)',
  },
  heroFeaturePill: {
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  heroFeatureText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#92400E',
  },

  // SECTION HEADER
  sectionHeader: {
    marginBottom: 10,
    paddingHorizontal: 2,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionIcon: {
    fontSize: 16,
    marginRight: 6,
  },
  sectionTitle: {
    fontSize: moderateScale(16),
    fontWeight: '900',
    color: '#0F172A',
    letterSpacing: 0.2,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 1,
    fontWeight: '600',
  },

  // CARDS LIST
  cardsContainer: {
    gap: 12,
  },
  cardWrapper: {
    borderRadius: 22,
    elevation: 4,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },
  cardTouchable: {
    borderRadius: 22,
    overflow: 'hidden',
  },
  cardGradient: {
    borderRadius: 22,
    paddingVertical: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  cardBgBubble1: {
    position: 'absolute',
    top: -24,
    right: -16,
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
  },
  cardBgBubble2: {
    position: 'absolute',
    bottom: -30,
    left: '35%',
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  mascotBox: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.28)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.65)',
    elevation: 2,
    marginRight: 12,
  },
  mascotEmoji: {
    fontSize: 28,
  },
  cardTextContainer: {
    flex: 1,
    marginRight: 10,
  },
  badgeRow: {
    marginBottom: 3,
  },
  cardBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 8,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.45)',
  },
  cardBadgeText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.2,
  },
  cardTitle: {
    fontSize: moderateScale(16),
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.2,
  },
  cardSubtitle: {
    fontSize: moderateScale(12),
    color: 'rgba(255, 255, 255, 0.94)',
    marginTop: 1,
    fontWeight: '600',
  },
  actionArrowCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
  },

  // BOTTOM MOTIVATIONAL CARD
  bottomMascotCard: {
    marginTop: 16,
    borderRadius: 20,
    elevation: 3,
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 5,
  },
  bottomMascotGradient: {
    borderRadius: 20,
    paddingVertical: 14,
    paddingHorizontal: 16,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#C4B5FD',
  },
  bottomMascotEmoji: {
    fontSize: 22,
    marginBottom: 4,
    letterSpacing: 6,
  },
  bottomMascotTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: '#5B21B6',
    marginBottom: 3,
    textAlign: 'center',
  },
  
  bottomMascotText: {
    fontSize: 11.5,
    color: '#6D28D9',
    textAlign: 'center',
    fontWeight: '600',
    lineHeight: 16,
  },
  ambientCloudTopRight: {
    position: 'absolute',
    top: -40,
    right: -40,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: 'rgba(255, 255, 255, 0.55)',
  },
  ambientCloudTopLeft: {
    position: 'absolute',
    top: 40,
    left: -60,
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: 'rgba(255, 255, 255, 0.42)',
  },
});

export default LkgDrawingScreen;