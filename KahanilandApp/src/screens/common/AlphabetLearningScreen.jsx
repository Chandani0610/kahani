// src/screens/common/AlphabetLearningScreen.jsx
import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  ScrollView,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
  Vibration,
  RefreshControl,
  Animated,
  Easing,
  Image,
  StatusBar,
  Modal,
  BackHandler,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import Svg, { Path, Circle, Defs, RadialGradient, Stop, Ellipse, LinearGradient as SvgGradient } from 'react-native-svg';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { ALPHABET_DATA, ALPHABET_THEMES, ALPHABET_BY_LETTER } from '../../data/alphabetData';
import SoundHelper from '../../utils/SoundHelper';
import safeStorage from '../../utils/storage';
import { useScreenInsets } from '../../hooks/useScreenInsets';
import AlphabetActivityView, { ALPHABET_ACTIVITIES } from './AlphabetActivityView';
import { useReducedMotion } from '../../components/AnimatedUI';

const getStorageKey = lvl => `@kahaniland_alphabet_progress_${lvl || 'default'}`;

const LOGO_IMAGE = require('../../assets/images/kahaniland.png');
const MONKEY_MASCOT = require('../../assets/redesign/hero_class1_monkey.png');

// Class-specific Home Screen themes for Nursery, LKG, and UKG
const CLASS_ALPHABET_THEMES = {
  nursery: {
    bgGradient: ['#ECE4FF', '#F3EEFF', '#EDE6FF'],
    bannerGradient: ['#10B981', '#059669'],
    primary: '#059669',
    shadow: '#10B981',
    badgeBg: '#FEF08A',
    badgeText: '#854D0E',
    accentBorder: '#10B981',
  },
  lkg: {
    bgGradient: ['#ECE4FF', '#F3EEFF', '#EDE6FF'],
    bannerGradient: ['#10B981', '#059669'],
    primary: '#059669',
    shadow: '#10B981',
    badgeBg: '#FEF08A',
    badgeText: '#854D0E',
    accentBorder: '#10B981',
  },
  ukg: {
    bgGradient: ['#EEF2FF', '#F5F3FF', '#ECFEFF'],
    bannerGradient: ['#4ECDC4', '#0D9488'],
    primary: '#0D9488',
    shadow: '#4ECDC4',
    badgeBg: '#CCFBF1',
    badgeText: '#134E4A',
    accentBorder: '#0D9488',
  },
};

// Pastel card themes matching the vibrant A-Z reference cards
const NURSERY_PASTEL_THEMES = [
  { gradient: ['#FFFFFF', '#FFE8EE'], accent: '#DC2626', pillBg: '#FEE2E2', border: '#FDA4AF', shadow: '#FB7185' },
  { gradient: ['#FFFFFF', '#E8F2FF'], accent: '#1D4ED8', pillBg: '#DBEAFE', border: '#93C5FD', shadow: '#60A5FA' },
  { gradient: ['#FFFFFF', '#E6FAEE'], accent: '#15803D', pillBg: '#DCFCE7', border: '#86EFAC', shadow: '#4ADE80' },
  { gradient: ['#FFFFFF', '#FFF0E0'], accent: '#EA580C', pillBg: '#FFEDD5', border: '#FDBA74', shadow: '#FB923C' },
  { gradient: ['#FFFFFF', '#F3E8FF'], accent: '#7C3AED', pillBg: '#F3E8FF', border: '#D8B4FE', shadow: '#A78BFA' },
];

// Safe standalone letter speech helper
export const speakLetterSound = (item, lang = null) => {
  if (!item) return;
  const activeLang = lang || (SoundHelper.getVoiceLanguage ? SoundHelper.getVoiceLanguage() : 'en');
  SoundHelper.stop();
  SoundHelper.speakLetter(item, activeLang);
};

const GridSeparator = () => <View style={styles.gridSeparator} />;

// ========== MODERN CUSTOM MESSAGE / ALERT MODAL ==========
const ModernAlertModal = memo(({ visible, config, onClose }) => {
  const scaleAnim = useRef(new Animated.Value(0.85)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(scaleAnim, { toValue: 1, friction: 6, useNativeDriver: true }),
        Animated.timing(fadeAnim, { toValue: 1, duration: 150, useNativeDriver: true }),
      ]).start();
    } else {
      scaleAnim.setValue(0.85);
      fadeAnim.setValue(0);
    }
  }, [visible, scaleAnim, fadeAnim]);

  if (!visible || !config) return null;

  const {
    icon = '🔒',
    iconGradient = ['#FF6B6B', '#EE5A24'],
    title = 'Notice',
    message = '',
    targetItem = null,
    confirmText = 'OK, Got It! 👍',
    cancelText = null,
    onConfirm,
  } = config;

  return (
    <Modal transparent visible={visible} animationType="none" onRequestClose={onClose}>
      <View style={styles.alertOverlay}>
        <TouchableOpacity style={styles.alertBackdrop} activeOpacity={1} onPress={onClose} />
        <Animated.View
          style={[
            styles.alertCardWrapper,
            { opacity: fadeAnim, transform: [{ scale: scaleAnim }] },
          ]}
        >
          <View style={styles.alertCard}>
            <LinearGradient
              colors={['#561C8A', '#38106A', '#230745']}
              style={StyleSheet.absoluteFillObject}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            />

            <TouchableOpacity
              style={styles.alertCloseBtn}
              onPress={onClose}
              activeOpacity={0.7}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <MaterialIcons name="close" size={20} color="rgba(255,255,255,0.7)" />
            </TouchableOpacity>

            <View style={styles.alertIconRing}>
              <LinearGradient
                colors={iconGradient}
                style={styles.alertIconCircle}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Text style={styles.alertIconEmoji}>{icon}</Text>
              </LinearGradient>
            </View>

            <Text style={styles.alertTitle}>{title}</Text>
            <Text style={styles.alertMessage}>{message}</Text>

            {targetItem ? (
              <View style={styles.alertSpotlightCard}>
                <View style={styles.alertSpotlightHeader}>
                  <View style={styles.alertSpotlightBadgePill}>
                    <Text style={styles.alertSpotlightBadge}>🎯 PEHLE YEH LETTER SIKHO</Text>
                  </View>
                </View>

                <View style={styles.alertSpotlightContent}>
                  <View
                    style={[
                      styles.alertSpotlightCircle,
                      { backgroundColor: targetItem.color || '#FF6B6B' },
                    ]}
                  >
                    <Text style={styles.alertSpotlightEmoji}>{targetItem.emoji || '🔤'}</Text>
                  </View>

                  <View style={styles.alertSpotlightDetails}>
                    <Text style={styles.alertSpotlightWord}>Letter {targetItem.letter}</Text>
                    {targetItem.word ? (
                      <Text style={styles.alertSpotlightHindi}>
                        {targetItem.letter} for {targetItem.word}
                      </Text>
                    ) : null}
                  </View>
                </View>
              </View>
            ) : null}

            <View style={styles.alertButtonsRow}>
              {cancelText ? (
                <TouchableOpacity
                  style={styles.alertCancelBtn}
                  onPress={onClose}
                  activeOpacity={0.8}
                >
                  <Text style={styles.alertCancelBtnText}>{cancelText}</Text>
                </TouchableOpacity>
              ) : null}

              <TouchableOpacity
                style={styles.alertConfirmBtn}
                onPress={onConfirm || onClose}
                activeOpacity={0.85}
              >
                <LinearGradient
                  colors={['#00B894', '#00CEC9']}
                  style={styles.alertConfirmGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <Text style={styles.alertConfirmBtnText}>{confirmText}</Text>
                  <MaterialIcons name="arrow-forward" size={18} color="#FFFFFF" />
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
});

// ========== COMPACT CELEBRATION POPUP MODAL ("ALL DONE! 🎉") ==========
export const CompactCompletionModal = memo(({ visible, totalLetters = 26, onReset, onClose }) => {
  const scaleAnim = useRef(new Animated.Value(0.85)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(scaleAnim, { toValue: 1, friction: 6, tension: 120, useNativeDriver: true }),
        Animated.timing(fadeAnim, { toValue: 1, duration: 180, useNativeDriver: true }),
      ]).start();
    } else {
      scaleAnim.setValue(0.85);
      fadeAnim.setValue(0);
    }
  }, [visible, scaleAnim, fadeAnim]);

  if (!visible) return null;

  return (
    <Modal transparent visible={visible} animationType="none" onRequestClose={onClose}>
      <View style={styles.completionModalOverlay}>
        <TouchableOpacity style={styles.completionModalBackdrop} activeOpacity={1} onPress={onClose} />
        <Animated.View
          style={[
            styles.completionCardWrapper,
            { opacity: fadeAnim, transform: [{ scale: scaleAnim }] },
          ]}
        >
          <View style={styles.compactCompletionCard}>
            <LinearGradient
              colors={['#581C87', '#3B0764', '#2E1065']}
              style={StyleSheet.absoluteFillObject}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            />

            {/* Top Close Button */}
            <TouchableOpacity
              style={styles.completionCloseBtn}
              onPress={onClose}
              activeOpacity={0.7}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityLabel="Close completion popup"
            >
              <MaterialIcons name="close" size={20} color="rgba(255,255,255,0.75)" />
            </TouchableOpacity>

            {/* Joyful Trophy Badge */}
            <View style={styles.completionTrophyRing}>
              <LinearGradient
                colors={['#FFD700', '#FFA000', '#FF6F00']}
                style={styles.completionTrophyCircle}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Text style={styles.completionTrophyEmoji}>🏆</Text>
              </LinearGradient>
            </View>

            <Text style={styles.compactCompletionTitle}>All Done! 🎉</Text>
            <Text style={styles.compactCompletionSubtitle}>
              Awesome job! You learned all {totalLetters} letters from A to Z!
            </Text>

            {/* Compact Badges Row */}
            <View style={styles.compactStatsRow}>
              <View style={styles.compactStatBadge}>
                <Text style={styles.compactStatEmoji}>⭐</Text>
                <Text style={styles.compactStatText}>{totalLetters}/{totalLetters} Letters</Text>
              </View>
              <View style={styles.compactStatBadge}>
                <Text style={styles.compactStatEmoji}>🎯</Text>
                <Text style={styles.compactStatText}>100% Mastered</Text>
              </View>
            </View>

            {/* Action Buttons */}
            <View style={styles.compactButtonsRow}>
              <TouchableOpacity
                style={styles.compactResetBtn}
                onPress={onReset}
                activeOpacity={0.8}
                accessibilityLabel="Learn again from letter A"
              >
                <LinearGradient
                  colors={['#3B82F6', '#2563EB']}
                  style={styles.compactBtnGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <MaterialIcons name="refresh" size={18} color="#FFFFFF" />
                  <Text style={styles.compactBtnText}>Learn Again</Text>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.compactReviewBtn}
                onPress={onClose}
                activeOpacity={0.8}
                accessibilityLabel="Review letters"
              >
                <LinearGradient
                  colors={['#10B981', '#059669']}
                  style={styles.compactBtnGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <MaterialIcons name="check" size={18} color="#FFFFFF" />
                  <Text style={styles.compactBtnText}>Got It! 👍</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
});

// Backward-compatibility alias
export const CompletionCard = CompactCompletionModal;

// ========== CLASS-SPECIFIC INTERACTIVE ALPHABET ACTIVITY MODAL (LKG & UKG) ==========
const AlphabetClassActivityModal = memo(({ visible, level, onClose }) => {
  const [mode, setMode] = useState('match'); // LKG: 'match' | 'phonics'; UKG: 'beginning' | 'wordbuild'
  const [questionIdx, setQuestionIdx] = useState(0);
  const [feedback, setFeedback] = useState(null); // 'correct' | 'wrong' | null
  const [score, setScore] = useState(0);

  const isUkg = (level || '').toLowerCase().includes('ukg');

  useEffect(() => {
    if (visible) {
      setMode(isUkg ? 'beginning' : 'match');
      setQuestionIdx(0);
      setFeedback(null);
      setScore(0);
    }
  }, [visible, isUkg]);

  const currentItem = ALPHABET_DATA[questionIdx % ALPHABET_DATA.length];

  const options = useMemo(() => {
    const others = ALPHABET_DATA.filter(x => x.letter !== currentItem.letter);
    const step = (questionIdx * 5 + 3) % Math.max(1, others.length - 3);
    const picks = [currentItem, others[step % others.length], others[(step + 4) % others.length], others[(step + 9) % others.length]];
    // Deterministic shuffle per question
    return picks.sort((a, b) => ((a.letter.charCodeAt(0) + questionIdx) % 7) - ((b.letter.charCodeAt(0) + questionIdx) % 7));
  }, [currentItem, questionIdx]);

  const handleOptionPress = useCallback((opt) => {
    const isCorrect = opt.letter === currentItem.letter;
    if (isCorrect) {
      setFeedback('correct');
      setScore(s => s + 10);
      try {
        Vibration.vibrate(12);
        SoundHelper.stop();
        SoundHelper.speak(`Great job! ${currentItem.letter} for ${currentItem.word}!`);
      } catch (_) {}
      setTimeout(() => {
        setFeedback(null);
        setQuestionIdx(q => (q + 1) % ALPHABET_DATA.length);
      }, 950);
    } else {
      setFeedback('wrong');
      try {
        Vibration.vibrate(25);
        SoundHelper.stop();
        SoundHelper.speak(`Try again! Find ${currentItem.letter}`);
      } catch (_) {}
      setTimeout(() => setFeedback(null), 700);
    }
  }, [currentItem]);

  if (!visible) return null;

  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
      <View style={styles.actModalOverlay}>
        <TouchableOpacity style={StyleSheet.absoluteFillObject} activeOpacity={1} onPress={onClose} />
        <View style={styles.actModalCard}>
          <LinearGradient
            colors={isUkg ? ['#EEF2FF', '#FFFFFF'] : ['#FFF1F5', '#FFFFFF']}
            style={styles.actModalInner}
          >
            <View style={styles.actModalHeader}>
              <Text style={styles.actModalTitle}>
                {isUkg ? '🎓 UKG Word & Sound Quest' : '🧩 LKG Letter & Phonics Fun'}
              </Text>
              <TouchableOpacity onPress={onClose} style={styles.actCloseBtn} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                <MaterialIcons name="close" size={20} color="#475569" />
              </TouchableOpacity>
            </View>

            {/* Mode Switcher */}
            <View style={styles.actModeRow}>
              <TouchableOpacity
                style={[styles.actModeBtn, (mode === 'match' || mode === 'beginning') && styles.actModeBtnActive]}
                onPress={() => { setMode(isUkg ? 'beginning' : 'match'); setFeedback(null); }}
              >
                <Text style={[styles.actModeText, (mode === 'match' || mode === 'beginning') && styles.actModeTextActive]}>
                  {isUkg ? '🎯 Beginning Sound' : '🔤 Upper ↔ Lower'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actModeBtn, (mode === 'phonics' || mode === 'wordbuild') && styles.actModeBtnActive]}
                onPress={() => { setMode(isUkg ? 'wordbuild' : 'phonics'); setFeedback(null); }}
              >
                <Text style={[styles.actModeText, (mode === 'phonics' || mode === 'wordbuild') && styles.actModeTextActive]}>
                  {isUkg ? '🏗️ Word Match' : '🔊 Sound Match'}
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.actPromptBox}>
              <Text style={styles.actScoreBadge}>{`⭐ Score: ${score}`}</Text>
              <Text style={styles.actBigEmoji}>{currentItem.emoji}</Text>
              <Text style={styles.actQuestionText}>
                {mode === 'match'
                  ? `Find the lowercase letter for "${currentItem.letter}"`
                  : mode === 'phonics'
                  ? `Which letter makes the sound for "${currentItem.word}"?`
                  : mode === 'beginning'
                  ? `Which letter starts the word "${currentItem.word}"?`
                  : `Pick the matching word for "${currentItem.letter} ${currentItem.letter.toLowerCase()}"`}
              </Text>
              <TouchableOpacity
                style={styles.actSpeakBtn}
                onPress={() => {
                  try {
                    SoundHelper.stop();
                    SoundHelper.speakLetter(currentItem, 'en');
                  } catch (_) {}
                }}
              >
                <MaterialIcons name="volume-up" size={16} color="#FFFFFF" />
                <Text style={styles.actSpeakBtnText}>Hear Sound</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.actOptionsGrid}>
              {options.map(opt => (
                <TouchableOpacity
                  key={opt.letter}
                  style={[
                    styles.actOptionCard,
                    feedback === 'correct' && opt.letter === currentItem.letter && styles.actOptionCorrect,
                  ]}
                  onPress={() => handleOptionPress(opt)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.actOptionText}>
                    {mode === 'match'
                      ? opt.letter.toLowerCase()
                      : mode === 'wordbuild'
                      ? opt.word
                      : `${opt.letter} ${opt.letter.toLowerCase()}`}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {feedback && (
              <Text style={[styles.actFeedbackText, { color: feedback === 'correct' ? '#059669' : '#DC2626' }]}>
                {feedback === 'correct' ? `🎉 Awesome! ${currentItem.letter} for ${currentItem.word}!` : 'Oops! Try again 💪'}
              </Text>
            )}
          </LinearGradient>
        </View>
      </View>
    </Modal>
  );
});

// ========== INTERACTIVE LETTER CARD (HIGH PERFORMANCE, ZERO LAG) ==========
export const LetterCard = memo(
  ({ item, index = 0, selected, cardWidth, cardHeight, onPress, onSpeak, isCompleted, isNextTarget, isLocked, metrics, useModernCard = true }) => {
    const reducedMotion = useReducedMotion();
    const cardBorderColor = isCompleted
      ? '#4CAF50'
      : isNextTarget
      ? '#FFD700'
      : isLocked
      ? 'rgba(255,255,255,0.15)'
      : 'rgba(255,255,255,0.28)';

    const scaleAnim = useRef(new Animated.Value(1)).current;
    const pulseAnim = useRef(new Animated.Value(1)).current;
    const enterAnim = useRef(new Animated.Value(useModernCard && !reducedMotion ? 0 : 1)).current;

    useEffect(() => {
      if (!useModernCard || reducedMotion) {
        enterAnim.setValue(1);
        return;
      }
      const staggerDelay = Math.min(index, 12) * 20;
      const enterTimer = setTimeout(() => {
        Animated.spring(enterAnim, {
          toValue: 1,
          friction: 7,
          tension: 95,
          useNativeDriver: true,
        }).start();
      }, staggerDelay);
      return () => clearTimeout(enterTimer);
    }, [enterAnim, index, useModernCard, reducedMotion]);

    useEffect(() => {
      if (isLocked || reducedMotion) {
        pulseAnim.setValue(1);
        return;
      }
      // Continuous gentle pulse / zoom in zoom out loop
      const code = (item?.letter || 'A').charCodeAt(0);
      const delay = (code % 4) * 260;
      let loopAnim;
      const timer = setTimeout(() => {
        loopAnim = Animated.loop(
          Animated.sequence([
            Animated.timing(pulseAnim, {
              toValue: 1.045,
              duration: 1300,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
            Animated.timing(pulseAnim, {
              toValue: 0.975,
              duration: 1300,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
          ])
        );
        loopAnim.start();
      }, delay);

      return () => {
        clearTimeout(timer);
        if (loopAnim) loopAnim.stop();
      };
    }, [pulseAnim, item?.letter, isLocked, reducedMotion]);

    const handlePressIn = useCallback(() => {
      if (reducedMotion) return;
      Animated.spring(scaleAnim, {
        toValue: 0.92,
        friction: 7,
        tension: 180,
        useNativeDriver: true,
      }).start();
    }, [scaleAnim, reducedMotion]);

    const handlePressOut = useCallback(() => {
      if (reducedMotion) return;
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 6,
        tension: 140,
        useNativeDriver: true,
      }).start();
    }, [scaleAnim, reducedMotion]);

    const handlePress = useCallback(() => {
      onPress(item);
    }, [onPress, item]);

    const {
      letterFontSize,
      emojiFontSize,
      wordFontSize,
      badgeSize,
      soundIconSize,
      checkIconSize,
      starSize,
    } = metrics;

    const finalScale = Animated.multiply(pulseAnim, scaleAnim);

    if (useModernCard) {
      const themeIndex = (item?.letter ? item.letter.charCodeAt(0) - 65 : index) % NURSERY_PASTEL_THEMES.length;
      const pastel = NURSERY_PASTEL_THEMES[Math.max(0, themeIndex)];
      const nurseryBorderColor = selected
        ? '#7C3AED'
        : isCompleted
        ? '#10B981'
        : isNextTarget
        ? pastel.accent
        : pastel.border;
      const enterTranslateY = enterAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [14, 0],
      });
      const illustrationSize = Math.max(34, Math.round(cardWidth * 0.42));
      const speakerBtnSize = Math.max(20, Math.round(cardWidth * 0.19));
      const wordStr = String(item.word || '');
      const wordFirstChar = wordStr.slice(0, 1);
      const wordRest = wordStr.slice(1);

      return (
        <Animated.View
          style={[
            styles.nurseryCardAnimWrapper,
            {
              width: cardWidth,
              height: cardHeight,
              opacity: enterAnim,
              transform: [{ translateY: enterTranslateY }, { scale: finalScale }],
            },
          ]}
        >
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={`${item.letter} ${item.letter.toLowerCase()} for ${item.word}`}
            activeOpacity={0.85}
            delayPressIn={0}
            delayPressOut={0}
            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
            pressRetentionOffset={{ top: 30, bottom: 30, left: 30, right: 30 }}
            onPress={handlePress}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            style={styles.nurseryTouchableCard}
          >
            <View style={[styles.nurseryCardOuter, { shadowColor: pastel.shadow }]}>
              <LinearGradient
                colors={pastel.gradient}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                style={[
                  styles.nurseryCardFace,
                  {
                    borderColor: nurseryBorderColor,
                    borderWidth: selected || isCompleted || isNextTarget ? 2 : 1.5,
                  },
                ]}
              >
                {/* Top Row: Bold Aa on left, Blue circular speaker (and subtle status) on right */}
                <View style={styles.nurseryCardTopRow}>
                  <Text
                    style={[
                      styles.nurseryLetterText,
                      {
                        fontSize: Math.round(cardWidth * 0.23),
                        lineHeight: Math.round(cardWidth * 0.26),
                        color: pastel.accent,
                      },
                    ]}
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    minimumFontScale={0.75}
                  >
                    {`${item.letter}${item.letter.toLowerCase()}`}
                  </Text>

                  <View style={styles.nurseryTopRightActions}>
                    {isCompleted && (
                      <View style={styles.nurseryCompletedPill}>
                        <MaterialIcons name="check-circle" size={Math.max(13, checkIconSize - 2)} color="#10B981" />
                      </View>
                    )}
                    {isLocked && !isCompleted && (
                      <View style={styles.nurseryLockBadge}>
                        <MaterialIcons name="lock" size={Math.max(10, soundIconSize - 1)} color="#64748B" />
                      </View>
                    )}
                    <TouchableOpacity
                      onPress={() => (onSpeak ? onSpeak(item) : handlePress())}
                      activeOpacity={0.75}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      accessibilityLabel={`Speak ${item.letter}`}
                      style={[
                        styles.nurserySpeakerBadge,
                        {
                          width: speakerBtnSize,
                          height: speakerBtnSize,
                          borderRadius: speakerBtnSize / 2,
                        },
                      ]}
                    >
                      <MaterialIcons
                        name="volume-up"
                        size={Math.max(11, Math.round(speakerBtnSize * 0.58))}
                        color="#FFFFFF"
                      />
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Center Large Illustration */}
                <View style={styles.nurseryCenterShowcase}>
                  {item.letter === 'A' ? (
                    <CuteAppleIllustration size={illustrationSize} />
                  ) : (
                    <Text
                      style={{
                        fontSize: Math.round(illustrationSize * 0.88),
                        lineHeight: Math.round(illustrationSize * 1.02),
                        textAlign: 'center',
                      }}
                    >
                      {item.emoji}
                    </Text>
                  )}
                </View>

                {/* Bottom Word (first letter accented) + Hindi */}
                <View style={styles.nurseryCardBottomPanel}>
                  <Text
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    minimumFontScale={0.72}
                    style={[
                      styles.nurseryWordText,
                      { fontSize: Math.max(11, Math.round(cardWidth * 0.125)) },
                    ]}
                  >
                    <Text style={{ color: pastel.accent }}>{wordFirstChar}</Text>
                    <Text style={{ color: '#1E293B' }}>{wordRest}</Text>
                  </Text>
                  <Text
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    minimumFontScale={0.72}
                    style={[
                      styles.nurseryHindiText,
                      { fontSize: Math.max(9.5, Math.round(cardWidth * 0.095)) },
                    ]}
                  >
                    {item.hindiWord || item.hindiRoman}
                  </Text>
                </View>
              </LinearGradient>
            </View>
          </TouchableOpacity>
        </Animated.View>
      );
    }

    return (
      <Animated.View
        style={[
          styles.cardAnimWrapper,
          {
            width: cardWidth,
            height: cardHeight,
            opacity: isLocked ? 0.72 : 1,
            transform: [{ scale: finalScale }],
          },
        ]}
      >
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={`${item.letter} for ${item.word}`}
          activeOpacity={0.65}
          delayPressIn={0}
          delayPressOut={0}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          pressRetentionOffset={{ top: 35, bottom: 35, left: 35, right: 35 }}
          onPress={handlePress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          style={styles.touchableCard}
        >
          <View
            style={[
              styles.letterCardContainer,
              {
                backgroundColor: isLocked ? '#64748B' : item.color,
                borderColor: cardBorderColor,
                borderWidth: isCompleted || isNextTarget ? 3 : 1.5,
                paddingVertical: Math.round(cardHeight * 0.05),
              },
              selected && styles.letterCardSelected,
            ]}
          >
            <View style={styles.cardGlossOverlay} />

            {/* Top Speaker Icon */}
            {!isLocked && (
              <View
                style={[
                  styles.speakerBadge,
                  {
                    width: badgeSize,
                    height: badgeSize,
                    borderRadius: badgeSize / 2,
                  },
                ]}
              >
                <MaterialIcons name="volume-up" size={soundIconSize} color="#FFFFFF" />
              </View>
            )}

            {/* Completed Checkmark Badge */}
            {isCompleted && (
              <View style={[styles.completedBadge, { borderRadius: badgeSize / 2 }]}>
                <MaterialIcons name="check-circle" size={checkIconSize} color="#4CAF50" />
              </View>
            )}

            {/* Target Star Badge */}
            {isNextTarget && (
              <View style={styles.targetBadgeSmall}>
                <Text style={{ fontSize: starSize }}>⭐</Text>
              </View>
            )}

            {/* Locked Badge */}
            {isLocked && (
              <View style={[styles.lockedBadgeSmall, { width: badgeSize, height: badgeSize, borderRadius: badgeSize / 2, justifyContent: 'center', alignItems: 'center' }]}>
                <MaterialIcons name="lock" size={Math.round(soundIconSize * 1.05)} color="rgba(255,255,255,0.92)" />
              </View>
            )}

            {/* Letter */}
            <Text
              style={[
                styles.letter,
                {
                  fontSize: letterFontSize,
                  lineHeight: Math.round(letterFontSize * 1.14),
                },
              ]}
            >
              {item.letter}
            </Text>

            {/* Emoji */}
            <Text style={[styles.emoji, { fontSize: emojiFontSize }]}>{item.emoji}</Text>

            {/* Word Pill with Guaranteed English & Hindi Meaning */}
            <View style={styles.wordPill}>
              <Text numberOfLines={1} style={[styles.word, { fontSize: wordFontSize }]}>
                {item.word}
              </Text>
              <Text
                numberOfLines={1}
                style={[
                  styles.cardHindiWord,
                  { fontSize: Math.max(9, Math.round(wordFontSize * 0.82)) },
                ]}
              >
                {item.hindiWord || item.hindiRoman}
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  },
  (prev, next) =>
    prev.item.letter === next.item.letter &&
    prev.isCompleted === next.isCompleted &&
    prev.isNextTarget === next.isNextTarget &&
    prev.isLocked === next.isLocked &&
    prev.selected === next.selected &&
    prev.cardWidth === next.cardWidth &&
    prev.cardHeight === next.cardHeight &&
    prev.useModernCard === next.useModernCard,
);

// Cute 3D Cartoon Apple Illustration Component
export const CuteAppleIllustration = memo(({ size = 76 }) => {
  return (
    <View style={[styles.appleIllustrWrapper, { width: size, height: size }]}>
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Defs>
          {/* Apple Red 3D Gradient */}
          <RadialGradient id="appleRedGrad" cx="38%" cy="38%" r="65%" fx="30%" fy="30%">
            <Stop offset="0%" stopColor="#FF6B6B" />
            <Stop offset="45%" stopColor="#EF4444" />
            <Stop offset="85%" stopColor="#DC2626" />
            <Stop offset="100%" stopColor="#991B1B" />
          </RadialGradient>
          {/* Glossy Top Sheen */}
          <SvgGradient id="appleGloss" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.75" />
            <Stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.0" />
          </SvgGradient>
          {/* Leaf Green Gradient */}
          <SvgGradient id="leafGrad" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor="#86EFAC" />
            <Stop offset="50%" stopColor="#22C55E" />
            <Stop offset="100%" stopColor="#15803D" />
          </SvgGradient>
          {/* Stem Wood Gradient */}
          <SvgGradient id="stemGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor="#92400E" />
            <Stop offset="100%" stopColor="#592507" />
          </SvgGradient>
        </Defs>

        {/* Soft Drop Shadow under apple */}
        <Ellipse cx="50" cy="94" rx="28" ry="5.5" fill="rgba(88, 28, 135, 0.22)" />

        {/* Brown Stem */}
        <Path
          d="M 50 28 C 49 19 54 11 62 8 C 61 14 56 21 53 28 Z"
          fill="url(#stemGrad)"
        />

        {/* Cute Green Leaf */}
        <Path
          d="M 52 22 C 60 12 76 14 80 23 C 74 30 58 30 52 22 Z"
          fill="url(#leafGrad)"
        />
        {/* Leaf Vein */}
        <Path
          d="M 54 22 Q 65 20 74 23"
          stroke="#166534"
          strokeWidth="1.2"
          strokeLinecap="round"
          fill="none"
        />

        {/* Plump 3D Apple Body */}
        <Path
          d="M 50 28
             C 64 26, 88 34, 88 56
             C 88 78, 72 92, 50 88
             C 28 92, 12 78, 12 56
             C 12 34, 36 26, 50 28 Z"
          fill="url(#appleRedGrad)"
        />

        {/* Left Gloss Highlight Sheen */}
        <Path
          d="M 23 38 C 17 48 18 64 25 72 C 22 64 22 48 28 40 C 32 35 38 32 44 31 C 35 31 28 33 23 38 Z"
          fill="url(#appleGloss)"
        />

        {/* Cute Kawaii Face */}
        {/* Left Eye */}
        <Circle cx="37" cy="55" r="4.5" fill="#1E1B4B" />
        <Circle cx="35.5" cy="53.5" r="1.5" fill="#FFFFFF" />
        <Circle cx="38.5" cy="56.5" r="0.7" fill="#FFFFFF" />

        {/* Right Eye */}
        <Circle cx="63" cy="55" r="4.5" fill="#1E1B4B" />
        <Circle cx="61.5" cy="53.5" r="1.5" fill="#FFFFFF" />
        <Circle cx="64.5" cy="56.5" r="0.7" fill="#FFFFFF" />

        {/* Rosy Blush Cheeks */}
        <Ellipse cx="29" cy="62" rx="4.5" ry="2.5" fill="#FDA4AF" opacity="0.85" />
        <Ellipse cx="71" cy="62" rx="4.5" ry="2.5" fill="#FDA4AF" opacity="0.85" />

        {/* Sweet Smiling Mouth */}
        <Path
          d="M 44 63 Q 50 69 56 63"
          stroke="#450A0A"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />
      </Svg>
    </View>
  );
});

// ========== FULL-SCREEN 50%-50% ALPHABET LEARNING LESSON ==========
export const LetterDetailModal = memo(({
  visible,
  item,
  onClose,
  onSpeak,
  onSpeakSentence,
  onPrevious,
  onNext,
  isLast,
  isSoundOn = true,
  onToggleSound,
  voiceLang = 'en',
  onToggleVoiceLang,
  onReset,
  level = 'Nursery',
  isLearned = false,
}) => {
  const { width, height } = useWindowDimensions();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 180, useNativeDriver: true }),
        Animated.spring(slideAnim, { toValue: 0, speed: 20, bounciness: 4, useNativeDriver: true }),
      ]).start();
    } else {
      fadeAnim.setValue(0);
      slideAnim.setValue(20);
    }
  }, [visible, fadeAnim, slideAnim]);

  if (!item) return null;

  const itemTheme = (ALPHABET_THEMES && ALPHABET_THEMES[item.letter]) || {
    name: 'Default Purple',
    bgGradient: ['#2E1065', '#3B0764', '#4C1D95', '#581C87'],
    primary: '#7C3AED',
    secondary: '#581C87',
    accentBevel: '#C4B5FD',
    cardBorder: '#DDD6FE',
    pillBg: '#FAF5FF',
    pillBorder: '#C4B5FD',
    textDark: '#4C1D95',
  };

  const targetData = (ALPHABET_BY_LETTER && ALPHABET_BY_LETTER[item.letter]) || item;
  const roman = (item.hindiRoman || targetData.hindiRoman || item.hindiWord || targetData.hindiWord || '').trim();
  const hi = (item.hindiWord || targetData.hindiWord || roman).trim();

  const activityViewRef = useRef(null);

  const handleCardSpeak = useCallback(() => {
    if (!isSoundOn) return;
    try {
      SoundHelper.stop();
    } catch (_) {}
    // Replay unified video player audio (single sound, slow child-friendly rate)
    if (activityViewRef.current?.replay) {
      activityViewRef.current.replay();
    } else if (onSpeak) {
      onSpeak(item);
    }
  }, [isSoundOn, onSpeak, item]);

  const handleHindiCardPress = useCallback(() => {
    if (!isSoundOn) return;
    try {
      activityViewRef.current?.pause?.();
    } catch (_) {}
    if (onSpeakSentence) {
      onSpeakSentence(item);
    } else if (onSpeak) {
      onSpeak(item);
    }
  }, [isSoundOn, item, onSpeakSentence, onSpeak]);

  // Responsive font sizes tailored for mobile screens
  const isCompact = height < 680;
  const letterSize = isCompact ? 40 : Math.min(52, Math.round(width * 0.13));
  const wordTitleSize = isCompact ? 18 : Math.min(22, Math.round(width * 0.056));
  const meaningSize = isCompact ? 14 : Math.min(16, Math.round(width * 0.04));

  return (
    <Modal
      transparent={false}
      visible={visible}
      animationType="none"
      hardwareAccelerated={true}
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={styles.fsModalContainer}>
        <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

        {/* Dynamic Character/Object Theme Background (e.g. Apple Red for A, Ball Blue for B) */}
        <LinearGradient
          colors={itemTheme.bgGradient}
          style={StyleSheet.absoluteFillObject}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />

        <SafeAreaView style={styles.fsSafeArea} edges={['top', 'bottom']}>
          <View style={styles.fs5050Container}>
            {/* ======================================================== */}
            {/* TOP SECTION – 50% ROUNDED VIDEO PLAYER                    */}
            {/* ======================================================== */}
            <View style={styles.fsTopVideoSection}>
              <View style={[styles.fsVideoWrapper, { borderColor: itemTheme.cardBorder, shadowColor: itemTheme.primary }]}>
                <LinearGradient
                  colors={itemTheme.bgGradient}
                  style={StyleSheet.absoluteFillObject}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                />
                {visible ? (
                  <AlphabetActivityView
                    key={`letter_activity_${item.letter}`}
                    ref={activityViewRef}
                    letter={item.letter}
                    item={item}
                    themeColors={itemTheme.bgGradient}
                    isSoundOn={isSoundOn}
                    voiceLang={voiceLang}
                    onToggleSound={onToggleSound}
                  />
                ) : null}

                {/* Floating Back/Close Button - Overlaid on top-left of video stage */}
                <TouchableOpacity
                  style={styles.fsFloatingBackBtn}
                  onPress={onClose}
                  activeOpacity={0.8}
                  hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                  accessibilityLabel="Go back"
                >
                  <MaterialIcons name="arrow-back" size={22} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
            </View>

            {/* ======================================================== */}
            {/* BOTTOM SECTION – 50% LEARNING CONTENT CARD               */}
            {/* ======================================================== */}
            <View style={styles.fsBottomLearningSection}>
              <View style={[styles.fsLearningCard, { borderColor: itemTheme.cardBorder, shadowColor: itemTheme.primary }]}>
                {/* 1. TOP SHOWCASE ROW: 3D ALPHABET BADGE + CUTE ILLUSTRATION */}
                <View style={styles.fsTopShowcaseRow}>
                  {/* Large Attractive 3D Alphabet Badge */}
                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={handleCardSpeak}
                    style={styles.fs3DLetterBadge}
                    accessibilityLabel={`Letter ${item.letter} ${item.letter.toLowerCase()}`}
                  >
                    <View style={[styles.fs3DLetterBevel, { backgroundColor: itemTheme.accentBevel }]}>
                      <LinearGradient
                        colors={['#FFFFFF', '#FDF2F8', '#F5F3FF']}
                        style={styles.fs3DLetterGradient}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 0, y: 1 }}
                      >
                        <Text style={styles.fsStarDecorLeft}>✨</Text>
                        <Text style={[styles.fsDualLettersText, { fontSize: letterSize, color: itemTheme.textDark, textShadowColor: itemTheme.accentBevel }]}>
                          {item.letter} {item.letter.toLowerCase()}
                        </Text>
                        <Text style={styles.fsStarDecorRight}>⭐</Text>
                      </LinearGradient>
                    </View>
                  </TouchableOpacity>

                  {/* Cute High-Quality Apple / Object Illustration */}
                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={handleCardSpeak}
                    style={styles.fsIllustrationContainer}
                    accessibilityLabel={item.letter === 'A' ? 'Cute Apple' : item.word}
                  >
                    {item.letter === 'A' ? (
                      <CuteAppleIllustration size={isCompact ? 64 : Math.min(80, Math.round(width * 0.21))} />
                    ) : (
                      <View style={styles.fsObjectEmojiBox}>
                        <Text style={[styles.fsObjectEmojiText, { fontSize: isCompact ? 44 : 54 }]}>
                          {item.emoji}
                        </Text>
                      </View>
                    )}
                  </TouchableOpacity>
                </View>

                {/* 2. STYLISH HEADING & SEPARATE SPEAKER PRONUNCIATION BUTTON */}
                <View style={styles.fsHeadingAndSpeakerRow}>
                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={handleCardSpeak}
                    style={[styles.fsWordTitlePill, { backgroundColor: itemTheme.pillBg, borderColor: itemTheme.pillBorder }]}
                    accessibilityLabel={`${item.letter} for ${item.word}`}
                  >
                    <Text style={[styles.fsWordDisplayText, { fontSize: wordTitleSize, color: itemTheme.textDark }]}>
                      {item.letter} for {item.word}
                    </Text>
                  </TouchableOpacity>

                  {/* Separate Speaker Button for Word Pronunciation */}
                  <TouchableOpacity
                    style={styles.fsSeparateSpeakerBtn}
                    onPress={handleCardSpeak}
                    activeOpacity={0.8}
                    accessibilityLabel={`Pronounce ${item.word}`}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <View style={[styles.fsSeparateSpeakerBevel, { backgroundColor: itemTheme.secondary }]}>
                      <LinearGradient
                        colors={[itemTheme.primary, itemTheme.secondary]}
                        style={styles.fsSeparateSpeakerGradient}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 0, y: 1 }}
                      >
                        <MaterialIcons name="volume-up" size={20} color="#FFFFFF" />
                      </LinearGradient>
                    </View>
                  </TouchableOpacity>
                </View>

                {/* 3. HINDI MEANING CARD: Apple means सेब */}
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={handleHindiCardPress}
                  style={[styles.fsHindiMeaningCard, { backgroundColor: itemTheme.pillBg, borderColor: itemTheme.pillBorder }]}
                  accessibilityLabel={`${item.word} means ${hi}`}
                >
                  <View style={styles.fsMeaningContent}>
                    <Text style={[styles.fsHindiMeaningText, { fontSize: meaningSize, color: itemTheme.secondary }]}>
                      {item.word} means {hi || roman || item.word}
                    </Text>
                    {roman && roman !== hi ? (
                      <Text style={[styles.fsRomanMeaningSubText, { color: itemTheme.primary }]}>
                        ({item.word} means {roman})
                      </Text>
                    ) : null}
                  </View>
                </TouchableOpacity>

                {/* 4. THREE BEAUTIFUL 3D BUTTONS: Previous, Speak, Next */}
                <View style={styles.fsNavButtonsRow}>
                  {/* Previous 3D Button */}
                  {onPrevious ? (
                    <TouchableOpacity
                      style={styles.fsNavBtn3D}
                      onPress={onPrevious}
                      activeOpacity={0.85}
                      accessibilityLabel="Previous letter"
                    >
                      <View style={styles.fsNavBtnBevelPrev}>
                        <LinearGradient
                          colors={['#EDE9FE', '#DDD6FE']}
                          style={styles.fsNavBtnFace}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 0, y: 1 }}
                        >
                          <MaterialIcons name="arrow-back" size={19} color="#5B21B6" />
                          <Text style={styles.fsNavBtnTextPrev}>Previous</Text>
                        </LinearGradient>
                      </View>
                    </TouchableOpacity>
                  ) : (
                    <View style={styles.fsNavBtnPlaceholder} />
                  )}

                  {/* Center Speak 3D Button (Primary Action) */}
                  <TouchableOpacity
                    style={styles.fsSpeakBtn3D}
                    onPress={handleCardSpeak}
                    activeOpacity={0.85}
                    accessibilityLabel="Pronounce letter and word"
                  >
                    <View style={[styles.fsSpeakBtnBevel, { backgroundColor: itemTheme.secondary }]}>
                      <LinearGradient
                        colors={[itemTheme.primary, itemTheme.secondary]}
                        style={styles.fsSpeakBtnFace}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 0, y: 1 }}
                      >
                        <MaterialIcons name="volume-up" size={21} color="#FFFFFF" />
                        <Text style={styles.fsSpeakBtnText}>Speak</Text>
                      </LinearGradient>
                    </View>
                  </TouchableOpacity>

                  {/* Next 3D Button */}
                  <TouchableOpacity
                    style={styles.fsNavBtn3D}
                    onPress={onNext}
                    activeOpacity={0.85}
                    accessibilityLabel={isLast ? 'Complete all letters' : 'Next letter'}
                  >
                    <View style={[styles.fsNavBtnBevelNext, { backgroundColor: itemTheme.secondary }]}>
                      <LinearGradient
                        colors={[itemTheme.primary, itemTheme.secondary]}
                        style={styles.fsNavBtnFace}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 0, y: 1 }}
                      >
                        <Text style={styles.fsNavBtnTextNext}>Next</Text>
                        <MaterialIcons name="arrow-forward" size={19} color="#FFFFFF" />
                      </LinearGradient>
                    </View>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
});

export default function AlphabetLearningScreen({ navigation, level = 'Nursery' }) {
  const { width } = useWindowDimensions();
  const { bottom: bottomInset = 0, statusBarHeight = 0, insets, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();

  const lvlLower = (level || '').toLowerCase();
  const isNursery = lvlLower.includes('nursery');
  const isLkg = lvlLower.includes('lkg');
  const isUkg = lvlLower.includes('ukg');

  const scale = Math.min(Math.max(width / 375, 0.85), 1.25);
  const columns = width >= 720 ? 6 : width >= 480 ? 4 : width < 330 ? 2 : 3;
  const horizontalPadding = Math.max(12, Math.round(width * 0.038));
  const gap = Math.max(9, Math.round(width * 0.026));
  const cardWidth = Math.floor(
    (width - horizontalPadding * 2 - gap * (columns - 1)) / columns,
  );
  const cardHeight = Math.floor(cardWidth * 1.15);

  const cardMetrics = useMemo(() => ({
    letterFontSize: Math.round(cardWidth * 0.25),
    emojiFontSize: Math.round(cardWidth * 0.21),
    wordFontSize: Math.max(9.5, Math.round(cardWidth * 0.10)),
    badgeSize: Math.max(18, Math.round(cardWidth * 0.19)),
    soundIconSize: Math.max(11, Math.round(cardWidth * 0.12)),
    checkIconSize: Math.max(15, Math.round(cardWidth * 0.16)),
    starSize: Math.max(11, Math.round(cardWidth * 0.12)),
  }), [cardWidth]);

  const getItemLayout = useCallback(
    (data, index) => {
      const row = Math.floor(index / columns);
      const rowHeight = cardHeight + gap;
      return {
        length: cardHeight,
        offset: row * rowHeight,
        index,
      };
    },
    [cardHeight, columns, gap]
  );

  const flatListRef = useRef(null);
  const lastTapTimeRef = useRef(0);
  const lastNavTimeRef = useRef(0);
  const speechTimeoutRef = useRef(null);
  const saveTimeoutRef = useRef(null);

  const [refreshing, setRefreshing] = useState(false);
  const [selected, setSelected] = useState(null);
  const [learnedLetters, setLearnedLetters] = useState([]);
  const [currentTargetIndex, setCurrentTargetIndex] = useState(0);
  const [isAllCompleted, setIsAllCompleted] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalItem, setModalItem] = useState(null);
  const [activityModalVisible, setActivityModalVisible] = useState(false);

  const learnedLettersRef = useRef([]);
  const currentTargetIndexRef = useRef(0);

  useEffect(() => {
    learnedLettersRef.current = learnedLetters;
  }, [learnedLetters]);

  useEffect(() => {
    currentTargetIndexRef.current = currentTargetIndex;
  }, [currentTargetIndex]);

  const navHook = useNavigation();
  const activeNav = navigation || navHook;

  const primaryThemeColor = isNursery
    ? '#7C3AED'
    : isLkg
    ? '#FF4757'
    : '#8B5CF6';

  const headerGradientColors = isNursery
    ? ['#FF6B9D', '#FF3366', '#E11D48']
    : isLkg
    ? ['#FF6B81', '#FF4757', '#EE5253']
    : ['#A855F7', '#7C3AED', '#6D28D9'];

  const completionGradientColors = isNursery
    ? ['#FF6B9D', '#FF3366']
    : isLkg
    ? ['#FF6B81', '#FF4757']
    : ['#A855F7', '#7C3AED'];

  const levelCopy = useMemo(
    () =>
      ({
        Nursery: 'Learn letters, sounds & words',
        LKG: 'Learn letters, sounds & words',
        UKG: 'Explore letters, words & sentences',
      }[level] || 'Learn letters, sounds & words'),
    [level]
  );

  const [isSoundOn, setIsSoundOn] = useState(
    SoundHelper.isSoundEnabled ? SoundHelper.isSoundEnabled() : true
  );

  const [voiceLang, setVoiceLang] = useState(
    SoundHelper.getVoiceLanguage ? SoundHelper.getVoiceLanguage() : 'en'
  );

  const stopAllSpeech = useCallback(() => {
    SoundHelper.stop();
  }, []);

  const toggleVoiceLanguage = useCallback(() => {
    try {
      Vibration.vibrate(10);
    } catch (_) {}
    const nextLang = voiceLang === 'en' ? 'hi' : 'en';
    setVoiceLang(nextLang);
    if (SoundHelper.setVoiceLanguage) {
      SoundHelper.setVoiceLanguage(nextLang);
    }
    stopAllSpeech();
    if (nextLang === 'hi') {
      SoundHelper.speak('हिंदी आवाज़ चुनी गई!', { language: 'hi-IN' });
    } else {
      SoundHelper.speak('English voice selected!', { language: 'en-IN' });
    }
  }, [voiceLang, stopAllSpeech]);

  const speakText = useCallback(
    text => {
      if (!text) return;
      const cleanText = String(text).trim();
      if (!cleanText) return;
      stopAllSpeech();
      SoundHelper.speak(cleanText);
    },
    [stopAllSpeech],
  );

  const speakLetterSoundCb = useCallback(
    item => {
      if (!item) return;
      stopAllSpeech();
      SoundHelper.speakLetter(item, voiceLang);
    },
    [stopAllSpeech, voiceLang],
  );

  const speakSentenceSoundCb = useCallback(
    item => {
      if (!item) return;
      stopAllSpeech();
      SoundHelper.speakSentence(item, voiceLang);
    },
    [stopAllSpeech, voiceLang],
  );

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
        if (!modalVisible) {
          SoundHelper.speak('Sound on!');
        }
      } catch (_) {}
    } else {
      try {
        stopAllSpeech();
      } catch (_) {}
    }
  }, [isSoundOn, modalVisible, stopAllSpeech]);

  useEffect(() => {
    const unsubBlur = navigation?.addListener?.('blur', () => {
      stopAllSpeech();
    });
    const unsubBeforeRemove = navigation?.addListener?.('beforeRemove', () => {
      stopAllSpeech();
    });
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      stopAllSpeech();
      return false;
    });
    return () => {
      unsubBlur && unsubBlur();
      unsubBeforeRemove && unsubBeforeRemove();
      backHandler && backHandler.remove();
      if (speechTimeoutRef.current) clearTimeout(speechTimeoutRef.current);
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
      stopAllSpeech();
    };
  }, [navigation, stopAllSpeech]);

  const handleBack = useCallback(() => {
    stopAllSpeech();
    if (speechTimeoutRef.current) clearTimeout(speechTimeoutRef.current);
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    if (activeNav?.canGoBack && activeNav.canGoBack()) {
      activeNav.goBack();
    } else {
      activeNav?.navigate?.('Main');
    }
  }, [activeNav, stopAllSpeech]);

  const handleModalClose = useCallback(() => {
    stopAllSpeech();
    if (speechTimeoutRef.current) clearTimeout(speechTimeoutRef.current);
    setModalVisible(false);
  }, [stopAllSpeech]);

  useEffect(() => {
    SoundHelper.initTts();
    return () => {
      stopAllSpeech();
    };
  }, [stopAllSpeech]);

  useFocusEffect(
    useCallback(() => {
      return () => {
        stopAllSpeech();
      };
    }, [stopAllSpeech]),
  );

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 200);
  }, []);



  // Load saved progress on mount
  useEffect(() => {
    let isMounted = true;
    const loadSavedProgress = async () => {
      try {
        const raw = await safeStorage.getItem(getStorageKey(level));
        if (raw && isMounted) {
          const data = typeof raw === 'string' ? JSON.parse(raw) : raw;
          if (data) {
            const savedLearned = Array.isArray(data.learnedLetters) ? data.learnedLetters : [];
            // Count strictly consecutive learned letters from index 0 ('A')
            let consecutiveCount = 0;
            for (let i = 0; i < ALPHABET_DATA.length; i++) {
              if (savedLearned.includes(ALPHABET_DATA[i].letter)) {
                consecutiveCount = i + 1;
              } else {
                break;
              }
            }
            const validLearned = ALPHABET_DATA.slice(0, consecutiveCount).map(c => c.letter);
            learnedLettersRef.current = validLearned;
            setLearnedLetters(validLearned);

            const effectiveTargetIndex = Math.min(
              ALPHABET_DATA.length - 1,
              consecutiveCount
            );
            currentTargetIndexRef.current = effectiveTargetIndex;
            setCurrentTargetIndex(effectiveTargetIndex);
            setSelected(ALPHABET_DATA[effectiveTargetIndex]);
            // Do NOT call setIsAllCompleted(true) on mount so user is never trapped in modal on app start
          }
        }
      } catch (err) {
        console.warn('Failed to load alphabet progress:', err);
      }
    };
    loadSavedProgress();
    return () => {
      isMounted = false;
    };
  }, [level]);

  // Non-blocking debounced progress save
  const saveProgress = useCallback(
    (updatedLearned, updatedIndex) => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
      saveTimeoutRef.current = setTimeout(async () => {
        try {
          await safeStorage.setItem(getStorageKey(level), {
            learnedLetters: updatedLearned,
            currentTargetIndex: updatedIndex,
            lastUpdated: Date.now(),
          });
        } catch (err) {
          console.warn('Failed to save alphabet progress:', err);
        }
      }, 150);
    },
    [level],
  );

  // Modern Alert Popup State
  const [alertConfig, setAlertConfig] = useState({
    visible: false,
    icon: '🔒',
    iconGradient: ['#FF6B6B', '#EE5A24'],
    title: '',
    message: '',
    targetItem: null,
    confirmText: 'OK, Got It! 👍',
    cancelText: null,
    onConfirm: null,
  });

  const closeAlert = useCallback(() => {
    setAlertConfig(prev => ({ ...prev, visible: false }));
  }, []);

  const ensureRowVisible = useCallback(
    index => {
      try {
        flatListRef.current?.scrollToIndex({
          index,
          animated: true,
          viewPosition: 0.5,
        });
      } catch (_) {
        const row = Math.floor(index / columns);
        const desiredOffset = Math.max(0, row * (cardHeight + gap) - 10);
        flatListRef.current?.scrollToOffset({ offset: desiredOffset, animated: true });
      }
    },
    [columns, cardHeight, gap],
  );

  const selectAndSpeak = useCallback(
    item => {
      const now = Date.now();
      if (now - lastTapTimeRef.current < 120) {
        return;
      }
      lastTapTimeRef.current = now;

      const currentIndex = ALPHABET_DATA.findIndex(c => c.letter === item.letter);
      const validIndex = currentIndex !== -1 ? currentIndex : currentTargetIndexRef.current;

      const isCompleted = learnedLettersRef.current.includes(item.letter);
      const isUnlocked = isCompleted || validIndex <= currentTargetIndexRef.current;

      if (!isUnlocked) {
        // STRICT LOCK: Child cannot jump ahead directly (e.g. A to C or E)
        try {
          Vibration.vibrate(25);
        } catch (_) {}
        const nextRequiredItem = ALPHABET_DATA[currentTargetIndexRef.current] || ALPHABET_DATA[0];
        setAlertConfig({
          visible: true,
          icon: '🔒',
          iconGradient: ['#F59E0B', '#D97706'],
          title: `Letter ${item.letter} is Locked! 🔒`,
          message: `Pehle sequence me Letter ${nextRequiredItem.letter} (${nextRequiredItem.word}) seekho, phir Letter ${item.letter} unlock hoga! ✨`,
          targetItem: nextRequiredItem,
          confirmText: `Learn Letter ${nextRequiredItem.letter} 👉`,
          cancelText: 'Close',
          onConfirm: () => {
            closeAlert();
            selectAndSpeak(nextRequiredItem);
          },
        });
        return;
      }

      // Instant open for unlocked letter
      setSelected(item);
      setModalItem(item);
      setModalVisible(true);

      requestAnimationFrame(() => {
        try {
          Vibration.vibrate(10);
        } catch (e) {}
        // Unified single audio: Video player plays audio cleanly, stop any external TTS
        stopAllSpeech();
      });
    },
    [closeAlert, stopAllSpeech],
  );

  const handleNextLetter = useCallback(() => {
    const now = Date.now();
    if (now - lastNavTimeRef.current < 160) {
      return;
    }
    lastNavTimeRef.current = now;

    stopAllSpeech();
    if (speechTimeoutRef.current) clearTimeout(speechTimeoutRef.current);

    const activeItem = modalItem || ALPHABET_DATA[currentTargetIndexRef.current];
    const currentIndex = ALPHABET_DATA.findIndex(c => c.letter === activeItem?.letter);
    const validCurrentIndex = currentIndex !== -1 ? currentIndex : currentTargetIndexRef.current;

    // Mark current letter as learned
    const prevLearned = learnedLettersRef.current;
    const updatedLearned = activeItem && !prevLearned.includes(activeItem.letter)
      ? [...prevLearned, activeItem.letter]
      : prevLearned;
    learnedLettersRef.current = updatedLearned;
    setLearnedLetters(updatedLearned);

    if (validCurrentIndex < ALPHABET_DATA.length - 1) {
      const nextIndex = validCurrentIndex + 1;
      const nextItem = ALPHABET_DATA[nextIndex];
      const newTargetIndex = Math.max(currentTargetIndexRef.current, nextIndex);
      currentTargetIndexRef.current = newTargetIndex;
      setCurrentTargetIndex(newTargetIndex);
      setSelected(nextItem);
      setModalItem(nextItem);
      Vibration.vibrate(12);

      saveProgress(updatedLearned, newTargetIndex);

      requestAnimationFrame(() => {
        ensureRowVisible(nextIndex);
      });

      stopAllSpeech();
    } else {
      // Completed letter Z: all 26 complete!
      saveProgress(updatedLearned, validCurrentIndex);
      setModalVisible(false);
      setIsAllCompleted(true);
      Vibration.vibrate([100, 100, 200]);
      speechTimeoutRef.current = setTimeout(() => {
        speakText('Yay! You learned all letters of the alphabet! Great job!');
      }, 50);
    }
  }, [ensureRowVisible, modalItem, saveProgress, speakText, stopAllSpeech]);

  const handlePreviousLetter = useCallback(() => {
    const now = Date.now();
    if (now - lastNavTimeRef.current < 160) {
      return;
    }
    lastNavTimeRef.current = now;

    stopAllSpeech();
    if (speechTimeoutRef.current) clearTimeout(speechTimeoutRef.current);
    Vibration.vibrate(10);

    const activeItem = modalItem || ALPHABET_DATA[currentTargetIndexRef.current];
    const currentIndex = ALPHABET_DATA.findIndex(c => c.letter === activeItem?.letter);
    const validCurrentIndex = currentIndex !== -1 ? currentIndex : currentTargetIndexRef.current;

    if (validCurrentIndex > 0) {
      const prevIndex = validCurrentIndex - 1;
      const prevItem = ALPHABET_DATA[prevIndex];
      setSelected(prevItem);
      setModalItem(prevItem);
      setModalVisible(true);

      requestAnimationFrame(() => {
        ensureRowVisible(prevIndex);
      });
    }

    stopAllSpeech();
  }, [ensureRowVisible, modalItem, stopAllSpeech]);

  const handleReset = useCallback(async () => {
    stopAllSpeech();
    learnedLettersRef.current = [];
    currentTargetIndexRef.current = 0;
    setLearnedLetters([]);
    setCurrentTargetIndex(0);
    setSelected(null);
    setModalItem(null);
    setModalVisible(false);
    setIsAllCompleted(false);
    try {
      await safeStorage.removeItem(getStorageKey(level));
    } catch (_) {}
    flatListRef.current?.scrollToOffset({ offset: 0, animated: false });
    speakText('Let us start again from letter A!');
  }, [level, stopAllSpeech, speakText]);

  const learnedSet = useMemo(() => new Set(learnedLetters), [learnedLetters]);

  const renderItem = useCallback(
    ({ item, index }) => {
      const isCompleted = learnedSet.has(item.letter);
      const isLocked = index > currentTargetIndex && !isCompleted;
      const isNextTarget = index === currentTargetIndex && !isCompleted;

      return (
        <LetterCard
          item={item}
          index={index}
          selected={selected?.letter === item.letter}
          cardWidth={cardWidth}
          cardHeight={cardHeight}
          onPress={selectAndSpeak}
          onSpeak={speakLetterSoundCb}
          isCompleted={isCompleted}
          isNextTarget={isNextTarget}
          isLocked={isLocked}
          metrics={cardMetrics}
          useModernCard={true}
        />
      );
    },
    [cardHeight, cardWidth, cardMetrics, currentTargetIndex, learnedSet, selectAndSpeak, speakLetterSoundCb, selected?.letter],
  );

  const classTheme = isLkg
    ? CLASS_ALPHABET_THEMES.lkg
    : isUkg
    ? CLASS_ALPHABET_THEMES.ukg
    : CLASS_ALPHABET_THEMES.nursery;

  const nurseryHeaderTopPad = Math.max(
    statusBarHeight || insets?.top || (Platform.OS === 'android' ? StatusBar.currentHeight || 20 : 12),
    12,
  );
  const progressPercent = Math.round((learnedLetters.length / ALPHABET_DATA.length) * 100);
  const starsCount = learnedLetters.length * 10;

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="transparent"
        translucent={true}
      />
      <LinearGradient
        colors={classTheme.bgGradient}
        style={styles.container}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
      >
        <View style={styles.ambientCloudTopRight} pointerEvents="none" />
        <View style={styles.ambientCloudTopLeft} pointerEvents="none" />
        {/* Nursery Colors Master Reference Header */}
        <LinearGradient
          colors={['#A46EFF', '#8243F5', '#6D28D9']}
          style={[styles.colorsHeader, {
              minHeight: headerMinHeight,
              paddingHorizontal: horizontalPadding,
              paddingTop: headerPaddingTop,
              paddingBottom: headerPaddingBottom,
            },
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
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
                onPress={toggleSound}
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

              <TouchableOpacity
                style={styles.colorsRestartPill}
                onPress={handleReset}
                activeOpacity={0.8}
                accessibilityLabel="Reset progress"
              >
                <MaterialIcons name="refresh" size={Math.round(16 * scale)} color="#FFFFFF" />
                <Text style={[styles.colorsRestartPillText, { fontSize: Math.round(11 * scale) }]}>
                  Reset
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
                {`🔤 ${level} Alphabet`}
              </Text>
              <View style={styles.colorsHeaderLevelPill}>
                <Text style={styles.colorsHeaderLevelPillText}>
                  {(level || 'NURSERY').toUpperCase()}
                </Text>
              </View>
            </View>
            <Text
              style={[styles.colorsSubtitle, { fontSize: Math.round(12.5 * scale) }]}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {levelCopy}
            </Text>
          </View>

          {/* Header Stats Strip */}
          <View style={styles.colorsHeaderStatsRow}>
            <View style={styles.colorsHeaderStatItem}>
              <Text style={styles.colorsHeaderStatIcon}>⭐</Text>
              <Text style={styles.colorsHeaderStatText}>{`${starsCount} Stars`}</Text>
            </View>
            <View style={styles.colorsHeaderStatDivider} />
            <View style={styles.colorsHeaderStatItem}>
              <Text style={styles.colorsHeaderStatIcon}>📚</Text>
              <Text style={styles.colorsHeaderStatText}>
                {`${learnedLetters.length}/${ALPHABET_DATA.length} Learned`}
              </Text>
            </View>
            <View style={styles.colorsHeaderStatDivider} />
            <View style={styles.colorsHeaderStatItem}>
              <Text style={styles.colorsHeaderStatIcon}>🎯</Text>
              <Text style={styles.colorsHeaderStatText}>{`${progressPercent}%`}</Text>
            </View>
          </View>

          {/* Header Progress Bar */}
          <View style={styles.colorsHeaderProgressWrap}>
            <View style={styles.colorsHeaderProgressTrack}>
              <View
                style={[
                  styles.colorsHeaderProgressFill,
                  { width: `${Math.min(100, Math.max(0, progressPercent))}%` },
                ]}
              />
            </View>
          </View>
        </LinearGradient>

        {/* Class-Appropriate Interactive Activity Launcher (LKG & UKG) */}
        {(isLkg || isUkg) && (
          <View style={{ paddingHorizontal: horizontalPadding, paddingTop: 10 }}>
            <TouchableOpacity
              style={[styles.classActivityBtn, { borderColor: classTheme.accentBorder, shadowColor: classTheme.shadow }]}
              onPress={() => setActivityModalVisible(true)}
              activeOpacity={0.85}
            >
              <LinearGradient
                colors={classTheme.bannerGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.classActivityGrad}
              >
                <Text style={styles.classActivityText} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
                  {isUkg
                    ? '🎓 Play UKG Word Builder & Beginning Sounds ✨'
                    : '🧩 Play LKG Letter Match & Phonics Game ✨'}
                </Text>
                <MaterialIcons name="play-circle-filled" size={20} color="#FFFFFF" />
              </LinearGradient>
            </TouchableOpacity>
          </View>
        )}

        {/* Alphabet Grid - Fast, Zero Lag FlatList */}
        <FlatList
          ref={flatListRef}
          data={ALPHABET_DATA}
          renderItem={renderItem}
          keyExtractor={item => item.letter}
          numColumns={columns}
          key={columns}
          contentContainerStyle={[
            styles.grid,
            {
              paddingHorizontal: horizontalPadding,
              paddingBottom: Math.max(bottomInset + 40, 70),
            },
          ]}
          columnWrapperStyle={{ gap }}
          ItemSeparatorComponent={GridSeparator}
          getItemLayout={getItemLayout}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[classTheme.primary]}
              tintColor={classTheme.primary}
            />
          }
          delaysContentTouches={false}
          initialNumToRender={26}
          maxToRenderPerBatch={12}
          windowSize={11}
          removeClippedSubviews={false}
          showsVerticalScrollIndicator={false}
          ListFooterComponent={
            <View style={[styles.alphabetFooterBannerWrap, { marginTop: gap + 6 }]}>
              <LinearGradient
                colors={['#E0E7FF', '#F3E8FF', '#FCE7F3']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0.5 }}
                style={styles.alphabetFooterBanner}
              >
                <Image
                  source={MONKEY_MASCOT}
                  style={styles.alphabetFooterMascot}
                  resizeMode="contain"
                />
                <Text style={styles.alphabetFooterStarLeft}>⭐</Text>
                <View style={styles.alphabetFooterTextCol}>
                  <Text style={styles.alphabetFooterTitle} numberOfLines={1} adjustsFontSizeToFit>
                    <Text style={{ color: '#4F46E5' }}>Learn </Text>
                    <Text style={{ color: '#EF4444' }}>A</Text>
                    <Text style={{ color: '#F97316' }}>l</Text>
                    <Text style={{ color: '#EAB308' }}>p</Text>
                    <Text style={{ color: '#22C55E' }}>h</Text>
                    <Text style={{ color: '#3B82F6' }}>a</Text>
                    <Text style={{ color: '#8B5CF6' }}>b</Text>
                    <Text style={{ color: '#EC4899' }}>e</Text>
                    <Text style={{ color: '#EF4444' }}>t</Text>
                  </Text>
                  <Text style={styles.alphabetFooterSubtitle}>A to Z</Text>
                </View>
                <Text style={styles.alphabetFooterStarRight}>⭐</Text>
              </LinearGradient>
            </View>
          }
        />

        {/* POPUP MODAL */}
        <LetterDetailModal
          visible={modalVisible}
          item={modalItem || ALPHABET_DATA[currentTargetIndex]}
          onClose={handleModalClose}
          onSpeak={speakLetterSoundCb}
          onSpeakSentence={speakSentenceSoundCb}
          onPrevious={handlePreviousLetter}
          onNext={handleNextLetter}
          isLast={currentTargetIndex >= ALPHABET_DATA.length - 1}
          isSoundOn={isSoundOn}
          onToggleSound={toggleSound}
          voiceLang={voiceLang}
          onToggleVoiceLang={toggleVoiceLanguage}
          onReset={handleReset}
          level={level}
          isLearned={modalItem ? learnedLetters.includes(modalItem.letter) : false}
        />

        {/* Custom Alert Dialog */}
        <ModernAlertModal
          visible={alertConfig.visible}
          config={alertConfig}
          onClose={closeAlert}
        />

        {/* Compact Celebration Modal ("All Done! 🎉") */}
        <CompactCompletionModal
          visible={isAllCompleted}
          totalLetters={ALPHABET_DATA.length}
          onReset={handleReset}
          onClose={() => setIsAllCompleted(false)}
        />

        {/* LKG & UKG Interactive Alphabet Activity Modal */}
        <AlphabetClassActivityModal
          visible={activityModalVisible}
          level={level}
          onClose={() => setActivityModalVisible(false)}
        />
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#ECE4FF' },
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
  container: { flex: 1 },

  // Header
  header: {
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    elevation: 8,
    shadowColor: '#FF5252',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    justifyContent: 'space-between',
    zIndex: 10,
  },
  headerTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  backButton: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.45)',
  },
  headerTitleSection: {
    marginTop: 8,
    marginBottom: 2,
    width: '100%',
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerLevelPill: {
    backgroundColor: '#FEF08A',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    alignSelf: 'center',
  },
  headerLevelPillText: {
    color: '#854D0E',
    fontSize: 11,
    fontWeight: '900',
  },
  title: {
    color: '#FFFFFF',
    fontWeight: '900',
    letterSpacing: 0.3,
    textShadowColor: 'rgba(0,0,0,0.2)',
    textShadowOffset: { width: 0, height: 1.5 },
    textShadowRadius: 3,
  },
  subtitle: {
    color: 'rgba(255,255,255,0.95)',
    marginTop: 2,
    fontWeight: '600',
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  langPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.28)',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 14,
    gap: 3,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.45)',
  },
  langPillText: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  restartPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.22)',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 14,
    gap: 3,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  restartPillText: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  soundPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 14,
    gap: 3,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.5)',
  },
  soundPillOff: {
    backgroundColor: 'rgba(0,0,0,0.28)',
    borderColor: 'rgba(254,202,202,0.4)',
  },
  soundPillText: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  soundPillTextOff: {
    color: '#FECACA',
  },
  headerStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderRadius: 16,
    paddingVertical: 6,
    paddingHorizontal: 10,
    marginTop: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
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
    fontSize: 11,
    fontWeight: '800',
  },
  headerStatDivider: {
    width: 1,
    height: 14,
    backgroundColor: 'rgba(255,255,255,0.4)',
  },

  // Grid
  grid: {
    paddingTop: 8,
    paddingBottom: 28,
  },
  gridSeparator: { height: 10 },

  // Card
  cardAnimWrapper: {
    borderRadius: 18,
  },
  touchableCard: {
    flex: 1,
    borderRadius: 18,
  },
  cardGlossOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 18,
  },
  letterCardContainer: {
    flex: 1,
    alignItems: 'center',
    borderRadius: 18,
    elevation: 4,
    justifyContent: 'space-between',
    overflow: 'hidden',
    paddingHorizontal: 4,
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.22,
    shadowRadius: 4,
  },
  letterCardSelected: {
    borderColor: '#FFD866',
    borderWidth: 3.5,
  },
  speakerBadge: {
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.22)',
    justifyContent: 'center',
    position: 'absolute',
    right: 4,
    top: 4,
    zIndex: 2,
  },
  completedBadge: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    zIndex: 3,
    backgroundColor: 'rgba(255,255,255,0.95)',
    padding: 1,
  },
  targetBadgeSmall: {
    position: 'absolute',
    top: 4,
    left: 4,
    zIndex: 2,
  },
  lockedBadgeSmall: {
    position: 'absolute',
    top: 5,
    left: 5,
    zIndex: 2,
    backgroundColor: 'rgba(0,0,0,0.32)',
    borderRadius: 10,
    padding: 3,
  },
  letter: {
    color: '#FFFFFF',
    fontWeight: '900',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 3,
    marginTop: 1,
  },
  emoji: {
    marginVertical: 1,
  },
  wordPill: {
    backgroundColor: 'rgba(0, 0, 0, 0.22)',
    paddingHorizontal: 7,
    paddingVertical: 1.5,
    borderRadius: 8,
    maxWidth: '92%',
    alignItems: 'center',
  },
  word: {
    color: '#FFFFFF',
    fontWeight: '800',
    textAlign: 'center',
  },
  cardHindiWord: {
    color: '#FEF08A',
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 0.5,
  },

  // Completion Screen
  completionHeaderText: {
    flex: 1,
    marginLeft: 10,
  },
  completionScrollView: {
    flex: 1,
    width: '100%',
  },
  completionScrollContent: {
    paddingBottom: 36,
    flexGrow: 1,
  },
  completionCard: {
    marginHorizontal: 16,
    marginVertical: 14,
    borderRadius: 28,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#FF6B35',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
  },
  completionGradient: {
    padding: 22,
    alignItems: 'center',
  },
  completionEmoji: {
    fontSize: 56,
    textAlign: 'center',
  },
  completionTitle: {
    fontSize: 27,
    fontWeight: '900',
    color: '#FFFFFF',
    marginTop: 8,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  completionSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.95)',
    marginTop: 6,
    textAlign: 'center',
    lineHeight: 20,
    fontWeight: '600',
  },
  completionStats: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderRadius: 18,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginTop: 18,
    width: '100%',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  completionStat: {
    alignItems: 'center',
    flex: 1,
  },
  completionStatNumber: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  completionStatLabel: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.92)',
    marginTop: 2,
    fontWeight: '700',
  },
  completionStatDivider: {
    width: 1,
    height: 32,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  completionHintBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.12)',
    borderRadius: 12,
    paddingVertical: 6,
    paddingHorizontal: 12,
    marginTop: 16,
    marginBottom: 8,
  },
  completionHintText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.95)',
  },
  completionLettersGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    width: '100%',
    marginTop: 6,
  },
  completionLetterItem: {
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 6,
    alignItems: 'center',
    minWidth: 44,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.4)',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
  },
  completionLetterEmoji: {
    fontSize: 15,
  },
  completionLetterText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 2,
  },
  completionButtonsRow: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
    marginTop: 22,
  },
  completionActionBtn: {
    flex: 1,
    borderRadius: 20,
    overflow: 'hidden',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
  },
  completionButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    gap: 8,
  },
  completionButtonText: {
    color: '#FFFFFF',
    fontSize: 15.5,
    fontWeight: '800',
  },

  // ========== FULL-SCREEN 50%-50% ALPHABET LEARNING STYLES ==========
  fsModalContainer: {
    flex: 1,
    backgroundColor: '#3B0764',
  },
  fsSafeArea: {
    flex: 1,
  },
  fs5050Container: {
    flex: 1,
    width: '100%',
    height: '100%',
    justifyContent: 'space-between',
  },

  // ===== TOP 50% VIDEO SECTION (ROUNDED CARD) =====
  fsTopVideoSection: {
    flex: 1,
    height: '50%',
    maxHeight: '50%',
    width: '100%',
    paddingHorizontal: 12,
    paddingTop: 4,
    paddingBottom: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fsVideoWrapper: {
    flex: 1,
    width: '100%',
    maxWidth: 540,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: '#DDD6FE',
    position: 'relative',
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#5B21B6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
  },
  fsFloatingBackBtn: {
    position: 'absolute',
    top: 10,
    left: 10,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 30,
    elevation: 4,
  },
  fsFloatingTopRight: {
    position: 'absolute',
    top: 10,
    right: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    zIndex: 30,
  },
  fsFloatingLangPill: {
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    borderRadius: 18,
    height: 36,
    paddingHorizontal: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.2,
    borderColor: 'rgba(255, 255, 255, 0.5)',
    elevation: 3,
  },
  fsFloatingLangText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  fsFloatingSoundBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.2,
    elevation: 3,
  },
  fsFloatingSoundOn: {
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    borderColor: 'rgba(255, 255, 255, 0.6)',
  },
  fsFloatingSoundOff: {
    backgroundColor: 'rgba(220, 38, 38, 0.85)',
    borderColor: 'rgba(255, 255, 255, 0.6)',
  },

  // ===== BOTTOM 50% LEARNING CONTENT SECTION =====
  fsBottomLearningSection: {
    flex: 1,
    height: '50%',
    maxHeight: '50%',
    width: '100%',
    paddingHorizontal: 12,
    paddingTop: 4,
    paddingBottom: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fsLearningCard: {
    flex: 1,
    width: '100%',
    maxWidth: 540,
    backgroundColor: '#FFFFFF',
    borderRadius: 26,
    borderWidth: 2,
    borderColor: '#DDD6FE',
    paddingHorizontal: 16,
    paddingVertical: 10,
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#5B21B6',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 12,
  },
  fsTopShowcaseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 8,
    paddingTop: 2,
  },
  fs3DLetterBadge: {
    borderRadius: 22,
    elevation: 4,
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.22,
    shadowRadius: 6,
  },
  fs3DLetterBevel: {
    backgroundColor: '#C4B5FD',
    borderRadius: 22,
    paddingBottom: 4,
  },
  fs3DLetterGradient: {
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#DDD6FE',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 6,
    gap: 6,
  },
  fsStarDecorLeft: {
    fontSize: 16,
  },
  fsStarDecorRight: {
    fontSize: 16,
  },
  fsDualLettersText: {
    fontWeight: '900',
    color: '#5B21B6',
    letterSpacing: 2,
    textShadowColor: 'rgba(91, 33, 182, 0.25)',
    textShadowOffset: { width: 1, height: 2 },
    textShadowRadius: 3,
  },
  fsIllustrationContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  appleIllustrWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  fsObjectEmojiBox: {
    width: 74,
    height: 74,
    borderRadius: 20,
    backgroundColor: '#FAF5FF',
    borderWidth: 1.5,
    borderColor: '#DDD6FE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fsObjectEmojiText: {
    textAlign: 'center',
  },
  fsHeadingAndSpeakerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    width: '100%',
  },
  fsWordTitlePill: {
    backgroundColor: '#FAF5FF',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderWidth: 1.5,
    borderColor: '#E9D5FF',
  },
  fsWordDisplayText: {
    fontWeight: '900',
    color: '#2E1065',
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  fsSeparateSpeakerBtn: {
    borderRadius: 20,
    elevation: 4,
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  fsSeparateSpeakerBevel: {
    backgroundColor: '#4C1D95',
    borderRadius: 20,
    paddingBottom: 3,
  },
  fsSeparateSpeakerGradient: {
    width: 38,
    height: 38,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.5)',
  },
  fsHindiMeaningCard: {
    backgroundColor: '#F5F3FF',
    borderRadius: 16,
    paddingVertical: 7,
    paddingHorizontal: 16,
    borderWidth: 1.5,
    borderColor: '#DDD6FE',
    width: '95%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fsMeaningContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  fsHindiMeaningText: {
    fontWeight: '800',
    color: '#6D28D9',
    textAlign: 'center',
  },
  fsRomanMeaningSubText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#8B5CF6',
    textAlign: 'center',
    marginTop: 1,
  },
  fsNavButtonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    width: '100%',
    paddingTop: 2,
  },
  fsNavBtn3D: {
    flex: 1,
    height: 48,
    borderRadius: 22,
  },
  fsNavBtnPlaceholder: {
    flex: 1,
    height: 48,
  },
  fsNavBtnBevelPrev: {
    flex: 1,
    backgroundColor: '#C4B5FD',
    borderRadius: 22,
    paddingBottom: 3.5,
  },
  fsNavBtnBevelNext: {
    flex: 1,
    backgroundColor: '#38106A',
    borderRadius: 22,
    paddingBottom: 3.5,
  },
  fsNavBtnFace: {
    flex: 1,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.6)',
  },
  fsNavBtnTextPrev: {
    fontSize: 14,
    fontWeight: '800',
    color: '#5B21B6',
  },
  fsNavBtnTextNext: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  fsSpeakBtn3D: {
    flex: 1.25,
    height: 48,
    borderRadius: 22,
  },
  fsSpeakBtnBevel: {
    flex: 1,
    backgroundColor: '#4C1D95',
    borderRadius: 22,
    paddingBottom: 3.5,
  },
  fsSpeakBtnFace: {
    flex: 1,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.5)',
  },
  fsSpeakBtnText: {
    fontSize: 15.5,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },

  // Alert Modal
  alertOverlay: {
    flex: 1,
    backgroundColor: 'rgba(10, 5, 20, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  alertBackdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  alertCardWrapper: {
    width: '100%',
    maxWidth: 360,
  },
  alertCard: {
    backgroundColor: '#35126B',
    borderRadius: 28,
    paddingTop: 32,
    paddingBottom: 22,
    paddingHorizontal: 20,
    alignItems: 'center',
    overflow: 'hidden',
    borderWidth: 2.5,
    borderColor: '#FFD700',
    elevation: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
  },
  alertCloseBtn: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  alertIconRing: {
    width: 74,
    height: 74,
    borderRadius: 37,
    backgroundColor: '#4C1885',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#FFD700',
  },
  alertIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
  },
  alertIconEmoji: {
    fontSize: 30,
  },
  alertTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  alertMessage: {
    fontSize: 14,
    color: '#FFEAA7',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
    paddingHorizontal: 4,
    fontWeight: '700',
  },
  alertSpotlightCard: {
    width: '100%',
    borderRadius: 18,
    padding: 14,
    marginTop: 14,
    alignItems: 'center',
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#FFD700',
    backgroundColor: '#4C1885',
  },
  alertSpotlightHeader: {
    marginBottom: 8,
  },
  alertSpotlightBadgePill: {
    backgroundColor: '#FFD700',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
  },
  alertSpotlightBadge: {
    fontSize: 11,
    fontWeight: '900',
    color: '#2D184E',
    letterSpacing: 0.6,
  },
  alertSpotlightContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    width: '100%',
    justifyContent: 'center',
  },
  alertSpotlightCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    borderWidth: 2.5,
    borderColor: '#FFFFFF',
  },
  alertSpotlightEmoji: {
    fontSize: 24,
  },
  alertSpotlightDetails: {
    justifyContent: 'center',
  },
  alertSpotlightWord: {
    fontSize: 16,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  alertSpotlightHindi: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFEAA7',
    marginTop: 2,
  },
  alertButtonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    width: '100%',
    marginTop: 18,
  },
  alertCancelBtn: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.14)',
    paddingVertical: 12,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  alertCancelBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  alertConfirmBtn: {
    flex: 1.2,
    borderRadius: 18,
    overflow: 'hidden',
    elevation: 4,
  },
  alertConfirmGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 13,
    paddingHorizontal: 10,
  },
  alertConfirmBtnText: {
    color: '#FFFFFF',
    fontSize: 14.5,
    fontWeight: '900',
  },

  // ===== COMPACT COMPLETION CELEBRATION MODAL ("ALL DONE! 🎉") =====
  completionModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    zIndex: 9999,
  },
  completionModalBackdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  completionCardWrapper: {
    width: '100%',
    maxWidth: 320,
    alignItems: 'center',
  },
  compactCompletionCard: {
    width: '100%',
    borderRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 20,
    alignItems: 'center',
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#A855F7',
    elevation: 12,
    shadowColor: '#A855F7',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.45,
    shadowRadius: 16,
    position: 'relative',
  },
  completionCloseBtn: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  completionTrophyRing: {
    width: 68,
    height: 68,
    borderRadius: 34,
    padding: 3,
    backgroundColor: 'rgba(255, 215, 0, 0.3)',
    marginBottom: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  completionTrophyCircle: {
    width: '100%',
    height: '100%',
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  completionTrophyEmoji: {
    fontSize: 32,
  },
  compactCompletionTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.5,
    marginBottom: 6,
    textAlign: 'center',
  },
  compactCompletionSubtitle: {
    fontSize: 13,
    color: '#EDE9FE',
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 14,
    paddingHorizontal: 6,
  },
  compactStatsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    marginBottom: 18,
    width: '100%',
  },
  compactStatBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 5,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  compactStatEmoji: {
    fontSize: 14,
  },
  compactStatText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  compactButtonsRow: {
    flexDirection: 'row',
    width: '100%',
    gap: 10,
  },
  compactResetBtn: {
    flex: 1,
    height: 42,
    borderRadius: 14,
    overflow: 'hidden',
    elevation: 3,
  },
  compactReviewBtn: {
    flex: 1,
    height: 42,
    borderRadius: 14,
    overflow: 'hidden',
    elevation: 3,
  },
  compactBtnGradient: {
    width: '100%',
    height: '100%',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 8,
  },
  compactBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
  },

  // ========== NURSERY HOME-MATCHED STYLES ==========
  nurseryHeaderContainer: {
    paddingBottom: 6,
    zIndex: 10,
  },
  nurseryTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  nurseryTopLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  nurseryTopRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  nurseryCircleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 4,
  },
  nurseryBrandLogo: {
    width: 64,
    height: 44,
  },
  nurseryActionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 18,
    gap: 4,
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  nurseryActionPillMuted: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  nurseryActionPillText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#5B21B6',
  },
  nurseryActionPillTextMuted: {
    color: '#DC2626',
  },
  nurseryResetCircleBtn: {
    borderRadius: 19,
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 4,
  },
  nurseryResetCircleGrad: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nurseryBannerWrap: {
    borderRadius: 20,
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.22,
    shadowRadius: 10,
    elevation: 7,
    marginBottom: 10,
  },
  nurseryBannerCard: {
    borderRadius: 20,
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.32)',
  },
  nurseryBannerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  nurseryBannerIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  nurseryBannerEmoji: {
    fontSize: 21,
  },
  nurseryBannerTextCol: {
    flex: 1,
    marginLeft: 10,
  },
  nurseryBannerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  nurseryBannerTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.2,
    flexShrink: 1,
  },
  nurseryLevelBadge: {
    backgroundColor: '#FEF08A',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  nurseryLevelBadgeText: {
    color: '#854D0E',
    fontSize: 10,
    fontWeight: '900',
  },
  nurseryBannerSubtitle: {
    fontSize: 11.5,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.92)',
    marginTop: 2,
  },
  nurseryBannerProgressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 8,
  },
  nurseryBannerTrack: {
    flex: 1,
    height: 7,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.28)',
    overflow: 'hidden',
  },
  nurseryBannerFill: {
    height: '100%',
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
  },
  nurseryBannerCountPill: {
    backgroundColor: 'rgba(255, 255, 255, 0.24)',
    paddingHorizontal: 10,
    paddingVertical: 2.5,
    borderRadius: 12,
  },
  nurseryBannerCountText: {
    color: '#FFFFFF',
    fontSize: 10.5,
    fontWeight: '800',
  },
  nurseryStatsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 8,
    marginBottom: 4,
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
  },
  nurseryStatCol: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  nurseryStatIcon: {
    fontSize: 18,
  },
  nurseryStatTextGroup: {
    marginLeft: 6,
    alignItems: 'flex-start',
  },
  nurseryStatValue: {
    fontSize: 15,
    fontWeight: '900',
    color: '#5B21B6',
    lineHeight: 18,
  },
  nurseryStatLabel: {
    fontSize: 10.5,
    fontWeight: '600',
    color: '#64748B',
    lineHeight: 13,
  },
  nurseryStatDivider: {
    width: 1,
    height: 26,
    backgroundColor: '#EDE9FE',
  },
  nurseryCardAnimWrapper: {
    borderRadius: 18,
  },
  nurseryTouchableCard: {
    flex: 1,
    borderRadius: 18,
  },
  nurseryCardOuter: {
    flex: 1,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 8,
    elevation: 4,
  },
  nurseryCardFace: {
    flex: 1,
    borderRadius: 18,
    overflow: 'hidden',
    justifyContent: 'space-between',
    paddingTop: 5,
    paddingBottom: 6,
    paddingHorizontal: 6,
  },
  nurseryCardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 22,
  },
  nurseryTopRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  nurseryCornerLeft: {
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  nurseryCompletedPill: {
    backgroundColor: '#ECFDF5',
    borderRadius: 10,
    padding: 1,
  },
  nurseryLockBadge: {
    backgroundColor: '#E2E8F0',
    borderRadius: 10,
    padding: 2,
  },
  nurseryMiniSparkle: {
    fontSize: 11,
  },
  nurserySpeakerBadge: {
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#1D4ED8',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.25,
    shadowRadius: 2,
    elevation: 2,
  },
  nurseryCenterShowcase: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nurseryLetterText: {
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  nurseryIllustCircle: {
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  nurseryCardBottomPanel: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  nurseryWordText: {
    color: '#1E293B',
    fontWeight: '800',
    textAlign: 'center',
  },
  nurseryHindiText: {
    color: '#475569',
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 1,
  },
  nurseryDualLetterCol: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alphabetFooterBannerWrap: {
    width: '100%',
    borderRadius: 22,
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 10,
    elevation: 4,
  },
  alphabetFooterBanner: {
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
  alphabetFooterMascot: {
    width: 64,
    height: 64,
    marginRight: 4,
  },
  alphabetFooterStarLeft: {
    fontSize: 18,
    marginRight: 6,
  },
  alphabetFooterTextCol: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alphabetFooterTitle: {
    fontSize: 20,
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  alphabetFooterSubtitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#6D28D9',
    textAlign: 'center',
    marginTop: -1,
  },
  alphabetFooterStarRight: {
    fontSize: 20,
    marginLeft: 8,
  },
  oneLineStatsBar: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginBottom: 6,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  oneLineStatsText: {
    fontSize: 12.5,
    fontWeight: '800',
    textAlign: 'center',
  },
  classActivityBtn: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 4,
    borderWidth: 1,
    elevation: 4,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.16,
    shadowRadius: 6,
  },
  classActivityGrad: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    paddingHorizontal: 14,
    gap: 8,
  },
  classActivityText: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '800',
  },
  actModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 18,
  },
  actModalCard: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 24,
    overflow: 'hidden',
    elevation: 16,
    backgroundColor: '#FFFFFF',
  },
  actModalInner: {
    padding: 18,
  },
  actModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  actModalTitle: {
    fontSize: 16.5,
    fontWeight: '900',
    color: '#1E1B4B',
    flex: 1,
  },
  actCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actModeRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  actModeBtn: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
  },
  actModeBtnActive: {
    backgroundColor: '#6D28D9',
  },
  actModeText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#475569',
  },
  actModeTextActive: {
    color: '#FFFFFF',
  },
  actPromptBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    marginBottom: 14,
  },
  actScoreBadge: {
    alignSelf: 'flex-end',
    backgroundColor: '#FEF3C7',
    color: '#92400E',
    fontSize: 11.5,
    fontWeight: '800',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
    overflow: 'hidden',
  },
  actBigEmoji: {
    fontSize: 48,
    marginVertical: 4,
  },
  actQuestionText: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#1E1B4B',
    textAlign: 'center',
    marginBottom: 10,
  },
  actSpeakBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#7C3AED',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 14,
  },
  actSpeakBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  actOptionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  actOptionCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#DDD6FE',
    elevation: 2,
  },
  actOptionCorrect: {
    backgroundColor: '#ECFDF5',
    borderColor: '#10B981',
  },
  actOptionText: {
    fontSize: 18,
    fontWeight: '900',
    color: '#1E1B4B',
  },
  actFeedbackText: {
    marginTop: 12,
    fontSize: 13.5,
    fontWeight: '800',
    textAlign: 'center',
  },
  colorsHeader: {
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    borderBottomWidth: 1.5,
    borderBottomColor: 'rgba(255, 255, 255, 0.25)',
    elevation: 6,
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  colorsHeaderTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  colorsBackButton: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#DDD6FE',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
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
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 14,
    gap: 3,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.42)',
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
    borderRadius: 14,
    gap: 4,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.42)',
  },
  colorsSoundPillOff: {
    backgroundColor: 'rgba(0, 0, 0, 0.28)',
    borderColor: 'rgba(254, 202, 202, 0.45)',
  },
  colorsSoundPillText: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  colorsSoundPillTextOff: {
    color: '#FECACA',
  },
  colorsHeaderTitleSection: {
    marginTop: 8,
    marginBottom: 2,
    width: '100%',
  },
  colorsHeaderTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  colorsTitle: {
    color: '#FFFFFF',
    fontWeight: '900',
    letterSpacing: 0.2,
    flexShrink: 1,
  },
  colorsHeaderLevelPill: {
    backgroundColor: '#FEF08A',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.45)',
  },
  colorsHeaderLevelPillText: {
    color: '#854D0E',
    fontSize: 10.5,
    fontWeight: '900',
  },
  colorsSubtitle: {
    color: 'rgba(255, 255, 255, 0.92)',
    marginTop: 2,
    fontWeight: '600',
  },
  colorsHeaderStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: '#F5F3FF',
    borderRadius: 16,
    paddingVertical: 7,
    paddingHorizontal: 10,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#DDD6FE',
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
    fontSize: 11,
    fontWeight: '800',
  },
  colorsHeaderStatDivider: {
    width: 1,
    height: 14,
    backgroundColor: '#DDD6FE',
  },
  colorsHeaderProgressWrap: {
    marginTop: 8,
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
});
