// src/screens/nursery/Drawing/DrawingScreen.jsx
// Nursery Drawing & Tracing Studio - Redesigned, Child-Friendly & Beautiful

import React, { useState, useRef, useEffect, useCallback, memo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  Animated,
  Vibration,
  Platform,
  Image,
  useWindowDimensions,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import Orientation from 'react-native-orientation-locker';
import SoundHelper from '../../../utils/SoundHelper';
import { safeStorage } from '../../../utils/storage';
import { sessionService } from '../../../services/sessionService';
import { useScreenInsets } from '../../../hooks/useScreenInsets';
import { moderateScale } from '../../../utils/responsive';
import { useReducedMotion } from '../../../components/AnimatedUI';

import { ALPHABET_DRAWING_STORAGE_KEY } from './AlphabetDrawing';
import { NUMBER_DRAWING_STORAGE_KEY } from './NumberDrawing';
import { SHAPE_DRAWING_STORAGE_KEY } from './ShapeDrawing';
import { WORD_DRAWING_STORAGE_KEY } from './WordDrawing';
import { FREE_DRAWING_STORAGE_KEY } from './FreeDrawing';

// Reuse the exact existing drawing icon asset from Nursery cards
const drawingIconImg = require('../../../assets/images/classes/colours.png');
const MONKEY_MASCOT = require('../../../assets/redesign/hero_class1_monkey.png');


// Activity Cards Configuration with Reused Drawing Icon Asset
const DRAWING_ACTIVITIES = [
  {
    id: 'free',
    title: 'Magic Free Drawing',
    subtitle: 'Draw & paint freely with rainbow crayons',
    badge: 'Creative Studio 🎨',
    emoji: '🎨',
    image: drawingIconImg, // Reusing existing painting board / drawing icon
    screen: 'NurseryFreeDrawing',
    gradient: ['#0284C7', '#38BDF8'],
    accentShadow: '#0284C7',
    speechText: 'Free Drawing! Let your creativity flow!',
  },
  {
    id: 'alphabet',
    title: 'Capital Letters (A to Z)',
    subtitle: 'Trace uppercase alphabet with guided lines',
    badge: 'Capital A-Z 🔤',
    emoji: '🔤',
    image: null,
    screen: 'NurseryAlphabetDrawing',
    gradient: ['#059669', '#34D399'],
    accentShadow: '#059669',
    speechText: 'Alphabet Drawing! Trace capital letters A to Z!',
  },
  {
    id: 'number',
    title: 'Numbers Tracing',
    subtitle: 'Trace numbers 0 to 10 with step guides',
    badge: 'Numbers 0-10 🔢',
    emoji: '🔢',
    image: null,
    screen: 'NurseryNumberDrawing',
    gradient: ['#E11D48', '#FF6B8B'],
    accentShadow: '#E11D48',
    speechText: 'Numbers Tracing! Trace numbers 0 to 10!',
  },
  {
    id: 'shape',
    title: 'Shape Drawing',
    subtitle: 'Circle, Square, Triangle, Star & Heart',
    badge: 'Fun Shapes 📐',
    emoji: '⭐',
    image: null,
    screen: 'NurseryShapeDrawing',
    gradient: ['#EA580C', '#FB923C'],
    accentShadow: '#EA580C',
    speechText: 'Shape Drawing! Trace fun geometric shapes!',
  },
  {
    id: 'word',
    title: 'Words Tracing',
    subtitle: 'Trace cute small sight words and learn',
    badge: 'Fun Spelling 📝',
    emoji: '✏️',
    image: null,
    screen: 'NurseryWordDrawing',
    gradient: ['#7C3AED', '#A855F7'],
    accentShadow: '#7C3AED',
    speechText: 'Words Tracing! Spell and trace fun words!',
  },
];

// Activity Card Component - Compact, Child-Friendly & Proportioned
const ActivityCard = memo(({ item, index, count, onSelect }) => {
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
    Animated.spring(scaleAnim, { toValue: 0.96, useNativeDriver: true, speed: 40 }).start();
  };

  const handlePressOut = () => {
    if (reducedMotion) return;
    Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, speed: 40 }).start();
  };

  return (
    <Animated.View
      style={[
        styles.cardOuter,
        {
          opacity: fadeAnim,
          transform: [{ translateY }, { scale: scaleAnim }],
        },
      ]}
    >
      <TouchableOpacity
        activeOpacity={0.8}
        delayPressIn={0}
        delayPressOut={0}
        hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={() => onSelect(item)}
        style={styles.cardTouch}
      >
        <LinearGradient
          colors={item.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.cardGradient, { shadowColor: item.accentShadow }]}
        >
          {/* Card Top Sheen */}
          <LinearGradient
            colors={['rgba(255,255,255,0.3)', 'rgba(255,255,255,0.06)', 'transparent']}
            style={styles.cardGloss}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
          />

          {/* Top Info Bar */}
          <View style={styles.cardTopRow}>
            <View style={styles.cardBadge}>
              <Text style={styles.cardBadgeText}>{item.badge}</Text>
            </View>
            {typeof count === 'number' && count > 0 && (
              <View style={styles.cardCountPill}>
                <Text style={styles.cardCountText}>⭐ {count} Done</Text>
              </View>
            )}
          </View>

          {/* Main Card Content */}
          <View style={styles.cardBody}>
            {/* Centered Icon Container */}
            <View style={styles.cardIconBox}>
              {item.image ? (
                <Image
                  source={item.image}
                  style={styles.cardImageThumb}
                  resizeMode="contain"
                />
              ) : (
                <Text style={styles.cardEmoji}>{item.emoji}</Text>
              )}
            </View>

            {/* Title & Subtitle */}
            <View style={styles.cardTexts}>
              <Text style={styles.cardTitle} numberOfLines={1}>
                {item.title}
              </Text>
              <Text style={styles.cardSubtitle} numberOfLines={1}>
                {item.subtitle}
              </Text>
            </View>

            {/* Chunky White Arrow Circle */}
            <View style={styles.cardArrowCircle}>
              <MaterialIcons name="arrow-forward" size={18} color="#6D28D9" />
            </View>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
});

const DrawingScreen = () => {
  const navigation = useNavigation();
  const { width } = useWindowDimensions();
  const { bottom: bottomInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const scale = Math.min(Math.max(width / 375, 0.85), 1.25);
  const horizontalPadding = Math.max(12, Math.round(width * 0.038));

  const [voiceLang, setVoiceLang] = useState(
    SoundHelper.getVoiceLanguage ? SoundHelper.getVoiceLanguage() : 'en'
  );

  const [isSoundOn, setIsSoundOn] = useState(
    SoundHelper.isSoundEnabled ? SoundHelper.isSoundEnabled() : true
  );

  const [progressCounts, setProgressCounts] = useState({
    alphabet: 0,
    number: 0,
    shape: 0,
    word: 0,
    free: 0,
  });

  const mascotPulse = useRef(new Animated.Value(1)).current;

  const getUserId = () => {
    try {
      return sessionService?.getCurrentUser?.()?.id || null;
    } catch (e) {
      return null;
    }
  };

  // Load progress from Nursery storage keys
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

      const [alpha, num, shape, word, free] = await Promise.all([
        loadKey(ALPHABET_DRAWING_STORAGE_KEY),
        loadKey(NUMBER_DRAWING_STORAGE_KEY),
        loadKey(SHAPE_DRAWING_STORAGE_KEY),
        loadKey(WORD_DRAWING_STORAGE_KEY),
        loadKey(FREE_DRAWING_STORAGE_KEY),
      ]);

      setProgressCounts({
        alphabet: Array.isArray(alpha?.completedLetters) ? alpha.completedLetters.length : 0,
        number: Array.isArray(num?.completedNumbers) ? num.completedNumbers.length : 0,
        shape: Array.isArray(shape?.completedShapes) ? shape.completedShapes.length : 0,
        word: Array.isArray(word?.completedWords) ? word.completedWords.length : 0,
        free: Array.isArray(free?.paths) ? free.paths.length : 0,
      });
    } catch (err) {
      console.warn('[DrawingScreen] Error loading progress:', err);
    }
  }, []);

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
      if (SoundHelper.getVoiceLanguage) {
        setVoiceLang(SoundHelper.getVoiceLanguage());
      }
    }, [loadProgress])
  );

  // Portrait Lock & Mascot Pulse Animation
  useEffect(() => {
    if (Orientation && typeof Orientation.lockToPortrait === 'function') {
      try {
        Orientation.lockToPortrait();
      } catch (_) {}
    }

    const timer = setTimeout(() => {
      if (SoundHelper.isSoundEnabled && SoundHelper.isSoundEnabled()) {
        if (voiceLang === 'hi') {
          SoundHelper.speak('नर्सरी ड्राइंग स्टूडियो में आपका स्वागत है! सुंदर रंगों से चित्र बनाइए!', { language: 'hi-IN' });
        } else {
          SoundHelper.speak('Welcome to Drawing Studio! Pick any activity to begin!', { language: 'en-IN' });
        }
      }
    }, 350);

    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(mascotPulse, {
          toValue: 1.06,
          duration: 1400,
          useNativeDriver: true,
        }),
        Animated.timing(mascotPulse, {
          toValue: 0.95,
          duration: 1400,
          useNativeDriver: true,
        }),
      ])
    );
    pulseLoop.start();

    return () => {
      clearTimeout(timer);
      pulseLoop.stop();
      try {
        SoundHelper.stop();
      } catch (_) {}
    };
  }, [mascotPulse, voiceLang]);

  const stopAllSpeech = useCallback(() => {
    try {
      SoundHelper.stop();
    } catch (_) {}
  }, []);

  const handleBack = () => {
    try {
      SoundHelper.stop();
      Vibration.vibrate(15);
    } catch (_) {}
    navigation.goBack();
  };

  const handleToggleSound = () => {
    try {
      Vibration.vibrate(20);
    } catch (_) {}
    const nextState = !isSoundOn;
    setIsSoundOn(nextState);
    if (SoundHelper.setSoundEnabled) {
      SoundHelper.setSoundEnabled(nextState);
    }
    if (nextState) {
      try {
        SoundHelper.speak('Sound on!');
      } catch (_) {}
    }
  };

  const toggleVoiceLanguage = () => {
    try {
      Vibration.vibrate(15);
    } catch (_) {}
    const nextLang = voiceLang === 'en' ? 'hi' : 'en';
    setVoiceLang(nextLang);
    if (SoundHelper.setVoiceLanguage) {
      SoundHelper.setVoiceLanguage(nextLang);
    }
  };

  const isNavigatingRef = useRef(false);
  const handleSelectActivity = useCallback(
    item => {
      if (isNavigatingRef.current) return;
      isNavigatingRef.current = true;
      setTimeout(() => {
        isNavigatingRef.current = false;
      }, 300);

      try {
        Vibration.vibrate(25);
        stopAllSpeech();
      } catch (_) {}
      navigation.navigate(item.screen);
      setTimeout(() => {
        if (voiceLang === 'hi') {
          SoundHelper.speak(`${item.title} शुरू हो रहा है! चलो सुंदर चित्र बनाते हैं!`, { language: 'hi-IN' });
        } else {
          SoundHelper.speak(item.speechText, { language: 'en-IN' });
        }
      }, 60);
    },
    [navigation, stopAllSpeech, voiceLang]
  );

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

      {/* TOP HEADER - Exact Nursery Alphabet Master Header */}
      <LinearGradient
        colors={['#A46EFF', '#8243F5', '#6D28D9']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.colorsHeader,
          {
            minHeight: headerMinHeight,
            paddingHorizontal: horizontalPadding,
            paddingTop: headerPaddingTop,
            paddingBottom: headerPaddingBottom,
          },
        ]}
      >
        {/* Top navigation & action bar */}
        <View style={styles.colorsHeaderTopBar}>
          <TouchableOpacity
            accessibilityLabel="Go back"
            onPress={handleBack}
            style={[
              styles.colorsBackButton,
              {
                width: Math.round(40 * scale),
                height: Math.round(40 * scale),
                borderRadius: Math.round(20 * scale),
              },
            ]}
            activeOpacity={0.8}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <MaterialIcons name="arrow-back" size={Math.round(24 * scale)} color="#6D28D9" />
          </TouchableOpacity>

          <View style={styles.colorsHeaderRightActions}>
            <TouchableOpacity
              style={styles.colorsRestartPill}
              onPress={toggleVoiceLanguage}
              activeOpacity={0.8}
              accessibilityLabel="Toggle voice language"
            >
              <Text style={{ fontSize: Math.round(12 * scale) }}>🌐</Text>
              <Text style={[styles.colorsRestartPillText, { fontSize: Math.round(11 * scale) }]}>
                {voiceLang === 'en' ? 'EN' : 'HI'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.colorsSoundPill,
                !isSoundOn && styles.colorsSoundPillOff,
              ]}
              onPress={handleToggleSound}
              activeOpacity={0.8}
              accessibilityLabel={isSoundOn ? 'Mute sound' : 'Unmute sound'}
            >
              <MaterialIcons
                name={isSoundOn ? 'volume-up' : 'volume-off'}
                size={Math.round(16 * scale)}
                color={isSoundOn ? '#FFFFFF' : '#FECACA'}
              />
              <Text
                style={[
                  styles.colorsSoundPillText,
                  !isSoundOn && styles.colorsSoundPillTextOff,
                  { fontSize: Math.round(11 * scale) },
                ]}
              >
                {isSoundOn ? 'Sound' : 'Muted'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Title & subtitle full width */}
        <View style={styles.colorsHeaderTitleSection}>
          <View style={styles.colorsHeaderTitleRow}>
            <Text
              style={[styles.colorsTitle, { fontSize: Math.round(19.5 * scale) }]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.75}
            >
              🎨 Nursery Drawing
            </Text>
            <View style={styles.colorsHeaderLevelPill}>
              <Text style={styles.colorsHeaderLevelPillText}>NURSERY</Text>
            </View>
          </View>
          <Text
            style={[styles.colorsSubtitle, { fontSize: Math.round(12.5 * scale) }]}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            Trace, Paint & Create Joy! 🌈
          </Text>
        </View>

        {/* Header Stats Strip */}
        {(() => {
          const totalDone = Object.values(progressCounts).reduce((sum, val) => sum + (Number(val) || 0), 0);
          const activeCanvases = Object.values(progressCounts).filter(val => (Number(val) || 0) > 0).length;
          const pct = Math.round((activeCanvases / DRAWING_ACTIVITIES.length) * 100);
          return (
            <>
              <View style={styles.colorsHeaderStatsRow}>
                <View style={styles.colorsHeaderStatItem}>
                  <Text style={styles.colorsHeaderStatIcon}>🎨</Text>
                  <Text style={styles.colorsHeaderStatText}>{`${DRAWING_ACTIVITIES.length} Canvases`}</Text>
                </View>
                <View style={styles.colorsHeaderStatDivider} />
                <View style={styles.colorsHeaderStatItem}>
                  <Text style={styles.colorsHeaderStatIcon}>⭐</Text>
                  <Text style={styles.colorsHeaderStatText}>{`${totalDone} Done`}</Text>
                </View>
                <View style={styles.colorsHeaderStatDivider} />
                <View style={styles.colorsHeaderStatItem}>
                  <Text style={styles.colorsHeaderStatIcon}>🎯</Text>
                  <Text style={styles.colorsHeaderStatText}>{`${pct}%`}</Text>
                </View>
              </View>
              <View style={styles.colorsHeaderProgressWrap}>
                <View style={styles.colorsHeaderProgressTrack}>
                  <View
                    style={[
                      styles.colorsHeaderProgressFill,
                      { width: `${Math.min(100, Math.max(0, pct))}%` },
                    ]}
                  />
                </View>
              </View>
            </>
          );
        })()}
      </LinearGradient>

      {/* MAIN SCROLLABLE CONTENT */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingHorizontal: horizontalPadding, paddingBottom: Math.max(bottomInset + 40, 70) },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        overScrollMode="never"
      >
        {/* HERO BANNER - Clean, Zero Overlap */}
        <View style={styles.heroBanner}>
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
                  Draw freely, trace capital letters, numbers, shapes & cute words!
                </Text>
              </View>

              {/* Animated Mascot Reusing Nursery Drawing Icon */}
              <Animated.View
                style={[
                  styles.heroMascotBox,
                  { transform: [{ scale: mascotPulse }] },
                ]}
              >
                <Image
                  source={drawingIconImg}
                  style={styles.heroMascotImg}
                  resizeMode="contain"
                />
              </Animated.View>
            </View>

            {/* Quick Feature Badges */}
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

        {/* COMPACT & PROPORTIONED ACTIVITY CARDS */}
        <View style={styles.cardsContainer}>
          {DRAWING_ACTIVITIES.map((activity, idx) => (
            <ActivityCard
              key={activity.id}
              item={activity}
              index={idx}
              count={progressCounts[activity.id] || 0}
              onSelect={handleSelectActivity}
            />
          ))}
        </View>

        {/* BOTTOM MOTIVATIONAL MONKEY BANNER */}
        <View style={styles.drawingFooterBannerWrap}>
          <LinearGradient
            colors={['#E0E7FF', '#F3E8FF', '#FCE7F3']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0.5 }}
            style={styles.drawingFooterBanner}
          >
            <Image
              source={MONKEY_MASCOT}
              style={styles.drawingFooterMascot}
              resizeMode="contain"
            />
            <Text style={styles.drawingFooterStarLeft}>⭐</Text>
            <View style={styles.drawingFooterTextCol}>
              <Text style={styles.drawingFooterTitle} numberOfLines={1} adjustsFontSizeToFit>
                <Text style={{ color: '#4F46E5' }}>Learn </Text>
                <Text style={{ color: '#EF4444' }}>D</Text>
                <Text style={{ color: '#F97316' }}>r</Text>
                <Text style={{ color: '#EAB308' }}>a</Text>
                <Text style={{ color: '#22C55E' }}>w</Text>
                <Text style={{ color: '#3B82F6' }}>i</Text>
                <Text style={{ color: '#8B5CF6' }}>n</Text>
                <Text style={{ color: '#EC4899' }}>g</Text>
              </Text>
              <Text style={styles.drawingFooterSubtitle}>with Fun!</Text>
            </View>
            <Text style={styles.drawingFooterIconRight}>🎨</Text>
          </LinearGradient>
        </View>
      </ScrollView>
    </View>
  );
};

// ============================================================
// STYLES - Polished, Compact, Clean & Child-Friendly
// ============================================================

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#ECE4FF',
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

  // HEADER (Matches Nursery Alphabet Master Header)
  colorsHeader: {
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    borderBottomWidth: 1.5,
    borderBottomColor: 'rgba(255, 255, 255, 0.25)',
    elevation: 6,
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 10,
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  colorsHeaderTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  colorsBackButton: {
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#DDD6FE',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 3,
  },
  colorsHeaderRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  colorsRestartPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1.2,
    borderColor: 'rgba(255, 255, 255, 0.42)',
    gap: 4,
  },
  colorsRestartPillText: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  colorsSoundPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1.2,
    borderColor: 'rgba(255, 255, 255, 0.42)',
    gap: 4,
  },
  colorsSoundPillOff: {
    backgroundColor: 'rgba(239, 68, 68, 0.35)',
    borderColor: 'rgba(254, 202, 202, 0.6)',
  },
  colorsSoundPillText: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  colorsSoundPillTextOff: {
    color: '#FECACA',
  },
  colorsHeaderTitleSection: {
    marginBottom: 8,
  },
  colorsHeaderTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  colorsTitle: {
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  colorsHeaderLevelPill: {
    backgroundColor: '#FEF08A',
    paddingHorizontal: 9,
    paddingVertical: 2.5,
    borderRadius: 10,
  },
  colorsHeaderLevelPillText: {
    color: '#854D0E',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  colorsSubtitle: {
    color: 'rgba(255, 255, 255, 0.92)',
    fontWeight: '600',
    marginTop: 2,
  },
  colorsHeaderStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 7,
    paddingHorizontal: 10,
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  colorsHeaderStatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  colorsHeaderStatIcon: {
    fontSize: 13,
  },
  colorsHeaderStatText: {
    color: '#5B21B6',
    fontSize: 11.5,
    fontWeight: '800',
  },
  colorsHeaderStatDivider: {
    width: 1,
    height: 14,
    backgroundColor: '#DDD6FE',
  },
  colorsHeaderProgressWrap: {
    marginTop: 7,
    width: '100%',
  },
  colorsHeaderProgressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.28)',
    overflow: 'hidden',
  },
  colorsHeaderProgressFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: '#FEF08A',
  },

  // SCROLL CONTENT
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 14,
    paddingTop: 12,
  },

  // HERO BANNER
  heroBanner: {
    marginBottom: 14,
    borderRadius: 22,
    elevation: 3,
    shadowColor: '#F59E0B',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
  },
  heroGradient: {
    padding: 14,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: '#FDE68A',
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
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 9,
    paddingVertical: 2.5,
    borderRadius: 10,
    marginBottom: 4,
    borderWidth: 1,
    borderColor: '#FCD34D',
  },
  heroPillText: {
    fontSize: moderateScale(10.5),
    fontWeight: '800',
    color: '#D97706',
  },
  heroTitle: {
    fontSize: moderateScale(16.5),
    fontWeight: '900',
    color: '#92400E',
    marginBottom: 2,
  },
  heroSubtitle: {
    fontSize: moderateScale(11.5),
    fontWeight: '600',
    color: '#B45309',
    lineHeight: 16,
  },
  heroMascotBox: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FEF3C7',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FCD34D',
    overflow: 'hidden',
  },
  heroMascotImg: {
    width: 52,
    height: 52,
  },
  heroFeaturesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#FDE68A',
  },
  heroFeaturePill: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  heroFeatureText: {
    fontSize: moderateScale(10.5),
    fontWeight: '700',
    color: '#B45309',
  },

  // SECTION HEADER
  sectionHeader: {
    marginBottom: 10,
    paddingHorizontal: 2,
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
    fontSize: moderateScale(15.5),
    fontWeight: '900',
    color: '#1E293B',
    letterSpacing: 0.2,
  },
  sectionSubtitle: {
    fontSize: moderateScale(11.5),
    fontWeight: '600',
    color: '#64748B',
    marginTop: 1,
  },

  // CARDS LIST - Compact, Clean Proportions
  cardsContainer: {
    gap: 10,
    marginBottom: 14,
  },
  cardOuter: {
    borderRadius: 22,
    elevation: 6,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.26,
    shadowRadius: 8,
  },
  cardTouch: {
    borderRadius: 22,
    overflow: 'hidden',
  },
  cardGradient: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 22,
    borderBottomWidth: 4,
    borderBottomColor: 'rgba(0, 0, 0, 0.26)',
    borderTopWidth: 1.5,
    borderTopColor: 'rgba(255, 255, 255, 0.45)',
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    position: 'relative',
    overflow: 'hidden',
  },
  cardGloss: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 36,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  cardBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    borderWidth: 0.8,
    borderColor: 'rgba(255, 255, 255, 0.45)',
  },
  cardBadgeText: {
    color: '#FFFFFF',
    fontSize: moderateScale(10),
    fontWeight: '800',
  },
  cardCountPill: {
    backgroundColor: 'rgba(0, 0, 0, 0.16)',
    paddingHorizontal: 7,
    paddingVertical: 1.5,
    borderRadius: 8,
  },
  cardCountText: {
    color: '#FFFFFF',
    fontSize: moderateScale(10),
    fontWeight: '800',
  },
  cardBody: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  cardIconBox: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255, 255, 255, 0.32)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.65)',
    elevation: 3,
  },
  cardImageThumb: {
    width: 36,
    height: 36,
  },
  cardEmoji: {
    fontSize: 26,
  },
  cardTexts: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: moderateScale(14.5),
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.2,
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  cardSubtitle: {
    fontSize: moderateScale(10.8),
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.94)',
    marginTop: 1.5,
    lineHeight: 14,
  },
  cardArrowCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    elevation: 2,
  },

  // BOTTOM MONKEY BANNER
  drawingFooterBannerWrap: {
    width: '100%',
    borderRadius: 22,
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 10,
    elevation: 4,
  },
  drawingFooterBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: '#DDD6FE',
    paddingHorizontal: 14,
    paddingVertical: 10,
    minHeight: 74,
    overflow: 'hidden',
  },
  drawingFooterMascot: {
    width: 64,
    height: 64,
    marginRight: 4,
  },
  drawingFooterStarLeft: {
    fontSize: 18,
    marginRight: 6,
  },
  drawingFooterTextCol: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  drawingFooterTitle: {
    fontSize: 20,
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  drawingFooterSubtitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#6D28D9',
    textAlign: 'center',
    marginTop: -1,
  },
  drawingFooterIconRight: {
    fontSize: 28,
    marginLeft: 8,
  },
});

export default DrawingScreen;
