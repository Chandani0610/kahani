// src/screens/ukg/Drawing/UkgDrawingScreen.jsx
// UKG Drawing & Tracing Studio - Re-engineered, Vibrant, Child-Friendly & Beautiful Hub

import React, { useState, useRef, useEffect, useCallback, useMemo, memo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  Animated,
  Vibration,
  useWindowDimensions,
  Platform,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import Orientation from 'react-native-orientation-locker';
import SoundHelper from '../../../utils/SoundHelper';
import { safeStorage } from '../../../utils/storage';
import { sessionService } from '../../../services/sessionService';
import { useScreenInsets } from '../../../hooks/useScreenInsets';
import { useReducedMotion } from '../../../components/AnimatedUI';
import { ROMAN_NUMBERS_TRACING_STORAGE_KEY } from './RomanNumbersTracing';
import { UKG_WORD_TRACING_STORAGE_KEY } from './WordTracing';
import { UKG_LETTER_TRACING_STORAGE_KEY } from './UKGLetterTracing';
import { UKG_FREE_TRACING_STORAGE_KEY } from './UKGFreeTracing';

// ============================================================
// DATA - UKG DRAWING ACTIVITIES (VIBRANT & BALANCED PALETTE)
// ============================================================
const DRAWING_DATA = [
  {
    id: 'numbers',
    title: 'Roman Numbers',
    subtitle: 'Trace Roman numerals I to L (1 to 50)',
    badge: 'UKG • Numerals I–L',
    icon: '🔢',
    screen: 'RomanNumbersTracing',
    gradient: ['#FF5E62', '#FF9966'], // Coral Peach Flame
    accentShadow: '#FF5E62',
    speechText: 'Roman Numbers Tracing! Trace Roman numerals I to L!',
    statsLabel: '50 Numerals',
  },
  {
    id: 'words',
    title: 'Word Tracing',
    subtitle: 'Trace 4–6 letter vocabulary spelling words',
    badge: 'UKG • Spelling Words',
    icon: '📝',
    screen: 'UKGWordTracing',
    gradient: ['#8B5CF6', '#6D28D9'], // Deep Royal Violet
    accentShadow: '#8B5CF6',
    speechText: 'Word Tracing! Spell and trace fun words!',
    statsLabel: '10 Words',
  },
  {
    id: 'letters',
    title: 'Letter Tracing',
    subtitle: 'Trace uppercase alphabet A to Z with guides',
    badge: 'UKG • Letters A–Z',
    icon: '🔤',
    screen: 'UKGLetterTracing',
    gradient: ['#0284C7', '#38BDF8'], // Electric Ocean Blue
    accentShadow: '#0284C7',
    speechText: 'Letter Tracing! Trace capital letters A to Z!',
    statsLabel: '26 Letters',
  },
  {
    id: 'free',
    title: 'Magic Free Drawing',
    subtitle: 'Paint, sketch & create art with rainbow colors',
    badge: 'UKG • Creative Studio',
    icon: '🎨',
    screen: 'UKGFreeTracing',
    gradient: ['#059669', '#34D399'], // Emerald Mint
    accentShadow: '#059669',
    speechText: 'Free Drawing! Let your creativity flow!',
    statsLabel: 'Infinite Fun',
  },
];

// ============================================================
// SLEEK CHILD-FRIENDLY ACTIVITY CARD
// ============================================================
const DrawingCard = memo(({ item, index, onPress }) => {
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
      toValue: 0.95,
      friction: 7,
      tension: 100,
      useNativeDriver: true,
    }).start();
    try {
      Vibration.vibrate(10);
    } catch (_) {}
  };

  const handlePressOut = () => {
    if (reducedMotion) return;
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 6,
      tension: 70,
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
          shadowColor: item.accentShadow,
        },
      ]}
    >
      <TouchableOpacity
        activeOpacity={0.92}
        delayPressIn={0}
        delayPressOut={0}
        hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={() => onPress(item)}
        style={styles.cardTouchable}
        accessibilityRole="button"
        accessibilityLabel={`${item.title}, ${item.subtitle}`}
      >
        <LinearGradient
          colors={item.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.cardContainer}
        >
          {/* Top Gloss Highlighting */}
          <LinearGradient
            colors={['rgba(255, 255, 255, 0.42)', 'rgba(255, 255, 255, 0.08)', 'transparent']}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={styles.cardGlossShine}
            pointerEvents="none"
          />

          {/* Decorative Background Accents */}
          <View style={styles.cardGlowCircle} />
          <View style={styles.cardGlowCorner} />

          <View style={styles.cardContent}>
            {/* 3D Icon Avatar */}
            <View style={styles.iconCircle}>
              <Text style={styles.cardIcon}>{item.icon}</Text>
            </View>

            {/* Body Info */}
            <View style={styles.cardBody}>
              <View style={styles.cardBadgePill}>
                <Text style={styles.cardBadgePillText}>{item.badge}</Text>
              </View>
              <Text style={styles.cardTitle} numberOfLines={1}>
                {item.title}
              </Text>
              <Text numberOfLines={1} style={styles.cardDescription}>
                {item.subtitle}
              </Text>
            </View>

            {/* Chunky Draw Action Button */}
            <View style={styles.drawButton}>
              <Text style={styles.drawButtonText}>Draw</Text>
              <View style={styles.drawButtonIconCircle}>
                <MaterialIcons name="edit" size={13} color="#FFFFFF" />
              </View>
            </View>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
});

// ============================================================
// MAIN COMPONENT
// ============================================================
export default function UkgDrawingScreen() {
  const navigation = useNavigation();
  const { topInset = 0, bottomInset = 0, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const { width } = useWindowDimensions();
  const scale = Math.min(Math.max(width / 375, 0.85), 1.25);

  const mascotPulse = useRef(new Animated.Value(1)).current;

  const [isSoundOn, setIsSoundOn] = useState(
    SoundHelper.isSoundEnabled ? SoundHelper.isSoundEnabled() : true
  );
  const [progressCounts, setProgressCounts] = useState({
    letters: 0,
    numbers: 0,
    words: 0,
    free: 0,
  });

  const getUserId = useCallback(() => {
    try {
      return sessionService?.getCurrentUser?.()?.id || null;
    } catch (e) {
      return null;
    }
  }, []);

  const loadProgress = useCallback(async () => {
    try {
      const uid = getUserId();
      const loadKey = async (key) => {
        let raw = null;
        if (uid) raw = await safeStorage.getItem(`${key}_user_${uid}`);
        if (!raw) raw = await safeStorage.getItem(key);
        if (raw) return typeof raw === 'string' ? JSON.parse(raw) : raw;
        return null;
      };

      const [letters, numbers, words, free] = await Promise.all([
        loadKey(UKG_LETTER_TRACING_STORAGE_KEY),
        loadKey(ROMAN_NUMBERS_TRACING_STORAGE_KEY),
        loadKey(UKG_WORD_TRACING_STORAGE_KEY),
        loadKey(UKG_FREE_TRACING_STORAGE_KEY),
      ]);

      setProgressCounts({
        letters: Array.isArray(letters?.completedLetters) ? letters.completedLetters.length : 0,
        numbers: Array.isArray(numbers?.completedNumbers) ? numbers.completedNumbers.length : 0,
        words: Array.isArray(words?.completedWords) ? words.completedWords.length : 0,
        free: Array.isArray(free?.paths) ? free.paths.length : 0,
      });
    } catch (err) {
      console.warn('[UkgDrawingScreen] Error loading progress:', err);
    }
  }, [getUserId]);

  useEffect(() => {
    loadProgress();
    const unsub = sessionService?.subscribe?.(() => {
      loadProgress();
    });
    return () => unsub && unsub();
  }, [loadProgress]);

  useFocusEffect(
    useCallback(() => {
      loadProgress();
      if (SoundHelper.isSoundEnabled) {
        setIsSoundOn(SoundHelper.isSoundEnabled());
      }
    }, [loadProgress])
  );

  // Dynamic progress badges
  const drawingItems = useMemo(() => {
    return DRAWING_DATA.map((item) => {
      if (item.id === 'letters') {
        return {
          ...item,
          badge: progressCounts.letters > 0 ? `UKG • ${progressCounts.letters}/26 Traced ⭐` : item.badge,
        };
      }
      if (item.id === 'numbers') {
        return {
          ...item,
          badge: progressCounts.numbers > 0 ? `UKG • ${progressCounts.numbers}/50 Traced ⭐` : item.badge,
        };
      }
      if (item.id === 'words') {
        return {
          ...item,
          badge: progressCounts.words > 0 ? `UKG • ${progressCounts.words}/10 Words ⭐` : item.badge,
        };
      }
      if (item.id === 'free') {
        return {
          ...item,
          badge: progressCounts.free > 0 ? `UKG • ${progressCounts.free} Strokes 🎨` : item.badge,
        };
      }
      return item;
    });
  }, [progressCounts]);

  const stopAllSpeech = useCallback(() => {
    try {
      SoundHelper.stop();
    } catch (_) {}
  }, []);

  useFocusEffect(
    useCallback(() => {
      return () => {
        stopAllSpeech();
      };
    }, [stopAllSpeech])
  );

  useEffect(() => {
    const unsubBlur = navigation?.addListener?.('blur', () => {
      stopAllSpeech();
    });
    return () => {
      unsubBlur && unsubBlur();
      stopAllSpeech();
    };
  }, [navigation, stopAllSpeech]);

  // Orientation & Mascot pulse loop
  useEffect(() => {
    try {
      if (Orientation && typeof Orientation.lockToPortrait === 'function') {
        Orientation.lockToPortrait();
      }
    } catch (_) {}

    const timer = setTimeout(() => {
      if (SoundHelper.isSoundEnabled && SoundHelper.isSoundEnabled()) {
        try {
          SoundHelper.speak('Welcome to UKG Drawing Studio! Trace Roman numbers, letters, words and draw freely!');
        } catch (_) {}
      }
    }, 400);

    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(mascotPulse, {
          toValue: 1.08,
          duration: 1300,
          useNativeDriver: true,
        }),
        Animated.timing(mascotPulse, {
          toValue: 0.94,
          duration: 1300,
          useNativeDriver: true,
        }),
      ])
    );
    pulseLoop.start();

    return () => {
      clearTimeout(timer);
      pulseLoop.stop();
      stopAllSpeech();
    };
  }, [mascotPulse, stopAllSpeech]);

  const toggleSound = useCallback(() => {
    try {
      Vibration.vibrate(10);
    } catch (_) {}
    const next = !isSoundOn;
    setIsSoundOn(next);
    if (SoundHelper.setSoundEnabled) {
      SoundHelper.setSoundEnabled(next);
    }
    if (next) {
      try {
        SoundHelper.speak('Sound on! Drawing fun!');
      } catch (_) {}
    } else {
      try {
        SoundHelper.stop();
      } catch (_) {}
    }
  }, [isSoundOn]);

  const isNavigatingRef = useRef(false);
  const handleDrawingPress = useCallback(
    item => {
      if (isNavigatingRef.current) return;
      isNavigatingRef.current = true;
      setTimeout(() => {
        isNavigatingRef.current = false;
      }, 350);

      try {
        SoundHelper.speak(item.speechText);
      } catch (_) {}

      navigation.navigate(item.screen);

      requestAnimationFrame(() => {
        try {
          Vibration.vibrate(12);
        } catch (_) {}
      });
    },
    [navigation]
  );

  const handleBackPress = useCallback(() => {
    stopAllSpeech();
    try {
      Vibration.vibrate(10);
    } catch (_) {}
    navigation.goBack();
  }, [navigation, stopAllSpeech]);

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="transparent"
        translucent={true}
      />
      <LinearGradient
        colors={['#ECE4FF', '#F3EEFF', '#EDE6FF']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={StyleSheet.absoluteFillObject}
        pointerEvents="none"
      />
      <View style={styles.ambientCloudTopRight} pointerEvents="none" />
      <View style={styles.ambientCloudTopLeft} pointerEvents="none" />

      {/* TOP HEADER - FULL-BLEED VIBRANT CREATIVE GRADIENT */}
      <LinearGradient
        colors={['#A46EFF', '#8243F5', '#6D28D9']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { minHeight: headerMinHeight,
            paddingTop: headerPaddingTop,
            paddingBottom: headerPaddingBottom,
            paddingHorizontal: Math.round(14 * scale),
          },
        ]}
      >
        <View style={styles.headerTopRow}>
          <TouchableOpacity
            onPress={handleBackPress}
            style={[
              styles.backButton,
              {
                width: Math.round(44 * scale),
                height: Math.round(44 * scale),
                borderRadius: Math.round(22 * scale),
              },
            ]}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <MaterialIcons name="arrow-back" size={Math.round(26 * scale)} color="#FFFFFF" />
          </TouchableOpacity>

          <View style={styles.headerCenter}>
            <View style={styles.headerTitleRow}>
              <Text
                style={[styles.headerTitle, { fontSize: Math.round(21 * scale) }]}
                numberOfLines={1}
                adjustsFontSizeToFit={true}
                minimumFontScale={0.8}
              >
                🎨 UKG Drawing Studio
              </Text>
              <View style={styles.headerLevelPill}>
                <Text style={styles.headerLevelPillText}>UKG</Text>
              </View>
            </View>
            <Text
              style={[styles.headerSubtitle, { fontSize: Math.round(12.5 * scale) }]}
              numberOfLines={1}
            >
              Trace numerals, words & creative rainbow art
            </Text>
          </View>

          <TouchableOpacity
            style={[styles.soundButton, !isSoundOn && styles.soundButtonMuted]}
            onPress={toggleSound}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel={isSoundOn ? 'Mute sound' : 'Unmute sound'}
          >
            <MaterialIcons
              name={isSoundOn ? 'volume-up' : 'volume-off'}
              size={Math.round(20 * scale)}
              color="#FFFFFF"
            />
          </TouchableOpacity>
        </View>

        {/* Quick Studio Features Strip */}
        <View style={styles.headerStatsRow}>
          <View style={styles.headerStatItem}>
            <Text style={styles.headerStatIcon}>🎨</Text>
            <Text style={styles.headerStatText}>4 Art Modes</Text>
          </View>
          <View style={styles.headerStatDivider} />
          <View style={styles.headerStatItem}>
            <Text style={styles.headerStatIcon}>🔢</Text>
            <Text style={styles.headerStatText}>Roman I–L</Text>
          </View>
          <View style={styles.headerStatDivider} />
          <View style={styles.headerStatItem}>
            <Text style={styles.headerStatIcon}>✨</Text>
            <Text style={styles.headerStatText}>Guided Dots</Text>
          </View>
          <View style={styles.headerStatDivider} />
          <View style={styles.headerStatItem}>
            <Text style={styles.headerStatIcon}>🌈</Text>
            <Text style={styles.headerStatText}>Rainbow Art</Text>
          </View>
        </View>
      </LinearGradient>

      {/* MAIN SCROLLABLE CONTENT */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(bottomInset + 24, 32) },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        delaysContentTouches={false}
      >
        {/* HERO WELCOME BANNER */}
        <View style={[styles.heroBanner, { minHeight: headerMinHeight, paddingTop: headerPaddingTop, paddingBottom: headerPaddingBottom, justifyContent: 'center' }]}>
          <LinearGradient
            colors={['#FFFFFF', '#FAF5FF', '#F3E8FF']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.heroGradient}
          >
            <View style={styles.heroContentRow}>
              <View style={styles.heroLeft}>
                <View style={styles.heroPill}>
                  <Text style={styles.heroPillText}>✨ Little Master Artist ✨</Text>
                </View>
                <Text style={styles.heroTitle}>Hello Young Artist! 🌈</Text>
                <Text style={styles.heroSubtitle}>
                  Choose an activity to practice tracing Roman numerals, vocabulary spelling words, letters, or draw anything you like!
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

            {/* Feature Pills */}
            <View style={styles.heroFeaturesRow}>
              <View style={styles.heroFeaturePill}>
                <Text style={styles.heroFeatureText}>🎯 Step Tracing</Text>
              </View>
              <View style={styles.heroFeaturePill}>
                <Text style={styles.heroFeatureText}>🖌️ Smooth Canvas</Text>
              </View>
              <View style={styles.heroFeaturePill}>
                <Text style={styles.heroFeatureText}>⭐ Auto-Save Progress</Text>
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
          <View style={styles.activityBadge}>
            <Text style={styles.activityBadgeText}>4 Activities</Text>
          </View>
        </View>

        {/* CARDS LIST */}
        <View style={styles.cardsContainer}>
          {drawingItems.map((item, index) => (
            <DrawingCard
              key={item.id}
              item={item}
              index={index}
              onPress={handleDrawingPress}
            />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

// ============================================================
// STYLES
// ============================================================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ECE4FF', // Warm soft lavender mist background
  },

  // HEADER
  header: {
    justifyContent: 'center',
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
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  backButton: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.45)',
  },
  headerCenter: {
    flex: 1,
    marginHorizontal: 10,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  headerTitle: {
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  headerLevelPill: {
    backgroundColor: '#FEF08A',
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FDE047',
  },
  headerLevelPillText: {
    color: '#854D0E',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.2,
  },
  headerSubtitle: {
    color: 'rgba(255, 255, 255, 0.92)',
    marginTop: 2,
    fontWeight: '600',
  },
  soundButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.45)',
  },
  soundButtonMuted: {
    backgroundColor: 'rgba(239, 68, 68, 0.45)',
    borderColor: 'rgba(254, 202, 202, 0.65)',
  },

  // HEADER STATS STRIP
  headerStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    borderRadius: 16,
    paddingVertical: 7,
    paddingHorizontal: 12,
    marginTop: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.28)',
  },
  headerStatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  headerStatIcon: {
    fontSize: 13,
  },
  headerStatText: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '800',
  },
  headerStatDivider: {
    width: 1,
    height: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.35)',
  },

  // SCROLL CONTAINER
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 14,
    paddingHorizontal: 14,
  },

  // HERO BANNER
  heroBanner: {
    marginBottom: 14,
    borderRadius: 24,
    elevation: 5,
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.16,
    shadowRadius: 8,
  },
  heroGradient: {
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1.5,
    borderColor: '#DDD6FE',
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
    backgroundColor: '#EDE9FE',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginBottom: 5,
    borderWidth: 1,
    borderColor: '#C4B5FD',
  },
  heroPillText: {
    color: '#6D28D9',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.2,
  },
  heroTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: '#1E1B4B',
    marginBottom: 4,
    letterSpacing: 0.2,
  },
  heroSubtitle: {
    fontSize: 12,
    color: '#4B5563',
    lineHeight: 16,
    fontWeight: '600',
  },
  heroMascotBox: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#EDE9FE',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#C4B5FD',
    elevation: 3,
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  heroMascotEmoji: {
    fontSize: 32,
  },
  heroFeaturesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(196, 181, 253, 0.4)',
  },
  heroFeaturePill: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 9,
    paddingVertical: 3.5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E9D5FF',
  },
  heroFeatureText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#7C3AED',
  },

  // SECTION HEADER
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    marginTop: 4,
    paddingHorizontal: 4,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sectionIcon: {
    fontSize: 15,
  },
  sectionTitle: {
    fontSize: 16.5,
    fontWeight: '900',
    color: '#1E1B4B',
    letterSpacing: 0.2,
  },
  activityBadge: {
    backgroundColor: '#EDE9FE',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#C4B5FD',
  },
  activityBadgeText: {
    color: '#6D28D9',
    fontSize: 11,
    fontWeight: '900',
  },

  // CARDS LIST
  cardsContainer: {
    gap: 12,
  },
  cardWrapper: {
    marginBottom: 10,
    borderRadius: 24,
    elevation: 6,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
    shadowRadius: 8,
  },
  cardTouchable: {
    borderRadius: 24,
    overflow: 'hidden',
  },
  cardContainer: {
    borderRadius: 24,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1.8,
    borderColor: 'rgba(255, 255, 255, 0.35)',
  },
  cardGlossShine: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 45,
    zIndex: 1,
  },
  cardGlowCircle: {
    position: 'absolute',
    top: -25,
    right: -25,
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
  },
  cardGlowCorner: {
    position: 'absolute',
    bottom: -30,
    right: 50,
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 14,
    gap: 12,
  },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2.5,
    borderColor: 'rgba(255, 255, 255, 0.85)',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  cardIcon: {
    fontSize: 32,
  },
  cardBody: {
    flex: 1,
  },
  cardBadgePill: {
    backgroundColor: 'rgba(255, 255, 255, 0.28)',
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginBottom: 4,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.45)',
  },
  cardBadgePillText: {
    color: '#FFFFFF',
    fontSize: 10.5,
    fontWeight: '900',
    letterSpacing: 0.2,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  cardDescription: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.95)',
    marginTop: 2,
    fontWeight: '600',
    lineHeight: 15,
  },
  drawButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 6,
    paddingLeft: 12,
    paddingRight: 6,
    borderRadius: 18,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.22,
    shadowRadius: 4,
    gap: 6,
    borderBottomWidth: 2,
    borderBottomColor: 'rgba(0, 0, 0, 0.15)',
  },
  drawButtonText: {
    fontWeight: '900',
    fontSize: 13,
    color: '#1E1B4B',
    letterSpacing: 0.3,
  },
  drawButtonIconCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#6D28D9',
    alignItems: 'center',
    justifyContent: 'center',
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
