// src/screens/common/NumbersLearningScreen.jsx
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
  Animated,
  Image,
  StatusBar,
  Modal,
  BackHandler,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NUMBERS_1_TO_100 } from '../../data/numbersData';
import SoundHelper from '../../utils/SoundHelper';
import safeStorage from '../../utils/storage';
import { useScreenInsets } from '../../hooks/useScreenInsets';
import { useReducedMotion } from '../../components/AnimatedUI';

const getStorageKey = lvl => `@kahaniland_numbers_progress_${lvl || 'default'}`;

const LOGO_IMAGE = require('../../assets/images/kahaniland.png');
const MONKEY_MASCOT = require('../../assets/redesign/hero_class1_monkey.png');

// Class-specific Home Screen themes for Nursery, LKG, and UKG
const CLASS_NUMBER_THEMES = {
  nursery: {
    bgGradient: ['#ECE4FF', '#F3EEFF', '#EDE6FF'],
    bannerGradient: ['#10B981', '#059669'],
    primary: '#059669',
    shadow: '#10B981',
    badgeBg: '#FEF08A',
    badgeText: '#854D0E',
    activeTabBg: '#10B981',
  },
  lkg: {
    bgGradient: ['#FFF1F5', '#F0F9FF', '#FEFCE8'],
    bannerGradient: ['#0EA5E9', '#06B6D4'],
    primary: '#0284C7',
    shadow: '#0EA5E9',
    badgeBg: '#FEF08A',
    badgeText: '#0C4A6E',
    activeTabBg: '#0EA5E9',
  },
  ukg: {
    bgGradient: ['#EEF2FF', '#F5F3FF', '#ECFEFF'],
    bannerGradient: ['#4ECDC4', '#0D9488'],
    primary: '#0D9488',
    shadow: '#4ECDC4',
    badgeBg: '#CCFBF1',
    badgeText: '#134E4A',
    activeTabBg: '#0D9488',
  },
};

const NUMBER_RANGES = [
  { id: 0, label: '1-10', start: 1, end: 10 },
  { id: 1, label: '11-20', start: 11, end: 20 },
  { id: 2, label: '21-30', start: 21, end: 30 },
  { id: 3, label: '31-40', start: 31, end: 40 },
  { id: 4, label: '41-50', start: 41, end: 50 },
  { id: 5, label: '51-60', start: 51, end: 60 },
  { id: 6, label: '61-70', start: 61, end: 70 },
  { id: 7, label: '71-80', start: 71, end: 80 },
  { id: 8, label: '81-90', start: 81, end: 90 },
  { id: 9, label: '91-100', start: 91, end: 100 },
];

// Pastel card themes matching the vibrant 1-100 reference cards
const NURSERY_PASTEL_THEMES = [
  { gradient: ['#FFFFFF', '#FFE8EE'], accent: '#DC2626', pillBg: '#FEE2E2', border: '#FDA4AF', shadow: '#FB7185' },
  { gradient: ['#FFFFFF', '#E8F2FF'], accent: '#1D4ED8', pillBg: '#DBEAFE', border: '#93C5FD', shadow: '#60A5FA' },
  { gradient: ['#FFFFFF', '#E6FAEE'], accent: '#15803D', pillBg: '#DCFCE7', border: '#86EFAC', shadow: '#4ADE80' },
  { gradient: ['#FFFFFF', '#FFF0E0'], accent: '#EA580C', pillBg: '#FFEDD5', border: '#FDBA74', shadow: '#FB923C' },
  { gradient: ['#FFFFFF', '#F3E8FF'], accent: '#7C3AED', pillBg: '#F3E8FF', border: '#D8B4FE', shadow: '#A78BFA' },
];

// Countable illustrations matching the 1-100 reference cards
const NURSERY_COUNTING_VISUALS = {
  1: { emoji: '🍎', label: 'Apple' },
  2: { emoji: '🍎', label: 'Apples' },
  3: { emoji: '🐥', label: 'Ducks' },
  4: { emoji: '🚗', label: 'Cars' },
  5: { emoji: '⭐', label: 'Stars' },
  6: { emoji: '🎈', label: 'Balloons' },
  7: { emoji: '🌸', label: 'Flowers' },
  8: { emoji: '⚽', label: 'Balls' },
  9: { emoji: '🍎', label: 'Apples' },
  10: { emoji: '🎈', label: 'Balloons' },
  11: { emoji: '⭐', label: 'Stars' },
  12: { emoji: '🍎', label: 'Apples' },
};
const REFERENCE_EMOJIS = ['⭐', '🍎', '🐥', '🚗', '❤️', '🎈', '🌸', '⚽'];

// Safe standalone number speech helper
export const speakNumberSound = (item, lang = null) => {
  if (!item && item !== 0) return;
  const activeLang = lang || (SoundHelper.getVoiceLanguage ? SoundHelper.getVoiceLanguage() : 'en');
  SoundHelper.stop();
  SoundHelper.speakNumber(item, activeLang);
};

const GridSeparator = () => <View style={styles.gridSeparator} />;

// ========== MODERN CUSTOM MESSAGE / ALERT MODAL ==========
const ModernAlertModal = memo(({ visible, config, onClose }) => {
  const scaleAnim = useRef(new Animated.Value(0.7)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 6,
          tension: 75,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 180,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      scaleAnim.setValue(0.7);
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
    <Modal
      transparent
      visible={visible}
      animationType="none"
      onRequestClose={onClose}
    >
      <View style={styles.alertOverlay}>
        <TouchableOpacity
          style={styles.alertBackdrop}
          activeOpacity={1}
          onPress={onClose}
        />
        <Animated.View
          style={[
            styles.alertCardWrapper,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <View style={styles.alertCard}>
            <LinearGradient
              colors={['#561C8A', '#38106A', '#230745']}
              style={StyleSheet.absoluteFillObject}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            />

            {/* Top Close 'X' Button */}
            <TouchableOpacity
              style={styles.alertCloseBtn}
              onPress={onClose}
              activeOpacity={0.7}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <MaterialIcons name="close" size={20} color="rgba(255,255,255,0.7)" />
            </TouchableOpacity>

            {/* Floating Top Emoji Circle */}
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

            {/* Title */}
            <Text style={styles.alertTitle}>{title}</Text>

            {/* Message Body */}
            <Text style={styles.alertMessage}>{message}</Text>

            {/* Spotlight Target Card (for locked numbers) */}
            {targetItem ? (
              <View style={styles.alertSpotlightCard}>
                <View style={styles.alertSpotlightHeader}>
                  <View style={styles.alertSpotlightBadgePill}>
                    <Text style={styles.alertSpotlightBadge}>🎯 PEHLE YEH NUMBER SIKHO</Text>
                  </View>
                </View>

                <View style={styles.alertSpotlightContent}>
                  <View
                    style={[
                      styles.alertSpotlightCircle,
                      { backgroundColor: targetItem.color || '#FF6B6B' },
                    ]}
                  >
                    <Text style={styles.alertSpotlightEmoji}>{targetItem.number}</Text>
                  </View>

                  <View style={styles.alertSpotlightDetails}>
                    <Text style={styles.alertSpotlightWord}>Number {targetItem.number}</Text>
                    {targetItem.word ? (
                      <Text style={styles.alertSpotlightHindi}>
                        {targetItem.word} ({targetItem.hindiRoman || targetItem.hindi})
                      </Text>
                    ) : null}
                  </View>
                </View>
              </View>
            ) : null}

            {/* Action Buttons Row */}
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

// ========== COMPLETION CARD ==========
const CompletionCard = ({ learnedNumbers, totalNumbers, onReset, onExit, speakNumber, numbersList }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.85)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, friction: 5, useNativeDriver: true }),
    ]).start();
  }, [fadeAnim, scaleAnim]);

  return (
    <Animated.View
      style={[
        styles.completionCard,
        { opacity: fadeAnim, transform: [{ scale: scaleAnim }] },
      ]}
    >
      <LinearGradient
        colors={['#FF6B35', '#F7931E']}
        style={styles.completionGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Text style={styles.completionEmoji}>🎉</Text>
        <Text style={styles.completionTitle}>All Done!</Text>
        <Text style={styles.completionSubtitle}>
          You've learned all {totalNumbers} numbers (1 to 100) in English and Hindi!
        </Text>

        <View style={styles.completionStats}>
          <View style={styles.completionStat}>
            <Text style={styles.completionStatNumber}>{learnedNumbers.length} / {totalNumbers}</Text>
            <Text style={styles.completionStatLabel}>Learned</Text>
          </View>
          <View style={styles.completionStatDivider} />
          <View style={styles.completionStat}>
            <Text style={styles.completionStatNumber}>⭐ 100%</Text>
            <Text style={styles.completionStatLabel}>Great Job!</Text>
          </View>
          <View style={styles.completionStatDivider} />
          <View style={styles.completionStat}>
            <Text style={styles.completionStatNumber}>🏆 Top</Text>
            <Text style={styles.completionStatLabel}>Mastered</Text>
          </View>
        </View>

        <View style={styles.completionHintBar}>
          <Text style={styles.completionHintText}>💡 Tap any number to hear its sound! 🔊</Text>
        </View>

        <View style={styles.completionLettersGrid}>
          {numbersList.map(item => (
            <TouchableOpacity
              key={item.number}
              style={[styles.completionLetterItem, { backgroundColor: item.color || '#FF6B6B' }]}
              onPress={() => speakNumber(item)}
              activeOpacity={0.75}
            >
              <Text
                style={styles.completionLetterEmoji}
                numberOfLines={1}
                adjustsFontSizeToFit={true}
                minimumFontScale={0.75}
              >
                {item.emoji}
              </Text>
              <Text
                style={styles.completionLetterText}
                numberOfLines={1}
                adjustsFontSizeToFit={true}
                minimumFontScale={0.75}
              >
                {item.number}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.completionButtonsRow}>
          <TouchableOpacity
            style={styles.completionActionBtn}
            onPress={onReset}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={['#00B894', '#00CEC9']}
              style={styles.completionButtonGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <MaterialIcons name="refresh" size={22} color="#FFFFFF" />
              <Text style={styles.completionButtonText}>Play Again</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.completionActionBtn}
            onPress={onExit}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={['#FF6B6B', '#EE5A24']}
              style={styles.completionButtonGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <MaterialIcons name="arrow-back" size={22} color="#FFFFFF" />
              <Text style={styles.completionButtonText}>Exit</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </Animated.View>
  );
};

// ========== CLASS-SPECIFIC INTERACTIVE NUMBER ACTIVITY MODAL (NURSERY & UKG) ==========
const NumberClassActivityModal = memo(({ visible, level, onClose }) => {
  const isUkg = (level || '').toLowerCase().includes('ukg');
  const [mode, setMode] = useState(isUkg ? 'between' : 'count'); // Nursery: 'count'; UKG: 'between' | 'compare' | 'order'
  const [qIdx, setQIdx] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [score, setScore] = useState(0);

  useEffect(() => {
    if (visible) {
      setMode(isUkg ? 'between' : 'count');
      setQIdx(0);
      setFeedback(null);
      setScore(0);
    }
  }, [visible, isUkg]);

  const question = useMemo(() => {
    if (!isUkg || mode === 'count') {
      const target = ((qIdx * 3) % 10) + 1;
      const visual = NURSERY_COUNTING_VISUALS[target] || { emoji: '🍎', label: 'Apples' };
      const opts = [target, (target % 10) + 1, ((target + 2) % 10) + 1, ((target + 5) % 10) + 1];
      const uniqueOpts = Array.from(new Set(opts));
      while (uniqueOpts.length < 4) uniqueOpts.push(((uniqueOpts.length + target) % 10) + 1);
      return {
        prompt: `Count the ${visual.label}!`,
        subPrompt: Array.from({ length: target }, () => visual.emoji).join(' '),
        answer: String(target),
        options: uniqueOpts.sort((a, b) => a - b).map(String),
      };
    }
    if (mode === 'between') {
      const mid = ((qIdx * 7) % 96) + 2; // 2..97
      const opts = [mid, mid - 1, mid + 2, mid + 5];
      return {
        prompt: `What number comes between ${mid - 1} and ${mid + 1}?`,
        subPrompt: `${mid - 1}   ___   ${mid + 1}`,
        answer: String(mid),
        options: opts.sort((a, b) => (a % 7) - (b % 7)).map(String),
      };
    }
    if (mode === 'compare') {
      const a = ((qIdx * 11 + 14) % 95) + 3;
      const b = qIdx % 4 === 0 ? a : ((qIdx * 17 + 23) % 95) + 3;
      const ans = a > b ? '>' : a < b ? '<' : '=';
      return {
        prompt: `Compare the two numbers:`,
        subPrompt: `${a}   ___   ${b}`,
        answer: ans,
        options: ['>', '<', '='],
      };
    }
    // order (ascending / descending / missing)
    const base = ((qIdx * 9) % 85) + 5;
    const isAsc = qIdx % 2 === 0;
    const seq = isAsc ? [base, base + 2, base + 4, base + 6] : [base + 6, base + 4, base + 2, base];
    const correctLabel = seq.join(', ');
    const wrong1 = [...seq].reverse().join(', ');
    const wrong2 = [seq[0], seq[2], seq[1], seq[3]].join(', ');
    return {
      prompt: isAsc ? 'Pick Ascending Order (Smallest → Largest):' : 'Pick Descending Order (Largest → Smallest):',
      subPrompt: seq.slice().sort((x, y) => (x % 5) - (y % 5)).join(' • '),
      answer: correctLabel,
      options: [correctLabel, wrong1, wrong2],
    };
  }, [isUkg, mode, qIdx]);

  const handleAnswer = useCallback((opt) => {
    if (opt === question.answer) {
      setFeedback('correct');
      setScore(s => s + 10);
      try {
        Vibration.vibrate(12);
        SoundHelper.stop();
        SoundHelper.speak('Awesome! Correct answer!');
      } catch (_) {}
      setTimeout(() => {
        setFeedback(null);
        setQIdx(i => i + 1);
      }, 900);
    } else {
      setFeedback('wrong');
      try {
        Vibration.vibrate(25);
        SoundHelper.stop();
        SoundHelper.speak('Try again!');
      } catch (_) {}
      setTimeout(() => setFeedback(null), 650);
    }
  }, [question.answer]);

  if (!visible) return null;

  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
      <View style={styles.actModalOverlay}>
        <TouchableOpacity style={StyleSheet.absoluteFillObject} activeOpacity={1} onPress={onClose} />
        <View style={styles.actModalCard}>
          <LinearGradient colors={isUkg ? ['#ECFEFF', '#FFFFFF'] : ['#ECFDF5', '#FFFFFF']} style={styles.actModalInner}>
            <View style={styles.actModalHeader}>
              <Text style={styles.actModalTitle}>
                {isUkg ? '🧠 UKG Number Puzzles (1–100)' : '🍎 Nursery Count & Tap'}
              </Text>
              <TouchableOpacity onPress={onClose} style={styles.actCloseBtn} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                <MaterialIcons name="close" size={20} color="#475569" />
              </TouchableOpacity>
            </View>

            {isUkg && (
              <View style={styles.actModeRow}>
                {[
                  { id: 'between', label: 'Between' },
                  { id: 'compare', label: 'Compare' },
                  { id: 'order', label: 'Order' },
                ].map(t => (
                  <TouchableOpacity
                    key={t.id}
                    style={[styles.actModeBtn, mode === t.id && styles.actModeBtnActive]}
                    onPress={() => { setMode(t.id); setFeedback(null); }}
                  >
                    <Text style={[styles.actModeText, mode === t.id && styles.actModeTextActive]}>
                      {t.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            <View style={styles.actPromptBox}>
              <Text style={styles.actScoreBadge}>{`⭐ Score: ${score}`}</Text>
              <Text style={styles.actQuestionText}>{question.prompt}</Text>
              <Text style={styles.actSubPromptText}>{question.subPrompt}</Text>
            </View>

            <View style={styles.actOptionsGrid}>
              {question.options.map(opt => (
                <TouchableOpacity
                  key={opt}
                  style={[
                    styles.actOptionCard,
                    mode === 'order' && { width: '100%' },
                    feedback === 'correct' && opt === question.answer && styles.actOptionCorrect,
                  ]}
                  onPress={() => handleAnswer(opt)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.actOptionText}>{opt}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {feedback && (
              <Text style={[styles.actFeedbackText, { color: feedback === 'correct' ? '#059669' : '#DC2626' }]}>
                {feedback === 'correct' ? '🎉 Super Star! Correct!' : 'Oops! Try again 💪'}
              </Text>
            )}
          </LinearGradient>
        </View>
      </View>
    </Modal>
  );
});

// ========== INTERACTIVE NUMBER CARD (RESPONSIVE & NO CORNER CUTS) ==========
const NumberCard = memo(({ item, index = 0, selected, cardWidth, cardHeight, onPress, isCompleted, isNextTarget, metrics, useModernCard = true }) => {
  const reducedMotion = useReducedMotion();
  const floatAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const enterAnim = useRef(new Animated.Value(useModernCard && !reducedMotion ? 0 : 1)).current;

  useEffect(() => {
    if (!useModernCard || reducedMotion) {
      enterAnim.setValue(1);
      return;
    }
    const staggerDelay = Math.min(index, 11) * 20;
    const timer = setTimeout(() => {
      Animated.spring(enterAnim, {
        toValue: 1,
        friction: 7,
        tension: 95,
        useNativeDriver: true,
      }).start();
    }, staggerDelay);
    return () => clearTimeout(timer);
  }, [enterAnim, index, useModernCard, reducedMotion]);

  const {
    numberFontSize,
    numberMediumFontSize,
    numberSmallFontSize,
    emojiFontSize,
    emojiSmallFontSize,
    wordFontSize,
    badgeSize,
    soundIconSize,
    checkIconSize,
    starSize,
  } = metrics;

  useEffect(() => {
    let anim;
    if (isNextTarget && !reducedMotion) {
      anim = Animated.loop(
        Animated.sequence([
          Animated.timing(floatAnim, {
            toValue: -4,
            duration: 1100,
            useNativeDriver: true,
          }),
          Animated.timing(floatAnim, {
            toValue: 0,
            duration: 1100,
            useNativeDriver: true,
          }),
        ]),
      );
      anim.start();
    } else {
      floatAnim.setValue(0);
    }
    return () => anim && anim.stop();
  }, [isNextTarget, floatAnim, reducedMotion]);

  const handlePressIn = () => {
    if (reducedMotion) return;
    Animated.spring(scaleAnim, { toValue: 0.92, useNativeDriver: true, speed: 50 }).start();
  };

  const handlePressOut = () => {
    if (reducedMotion) return;
    Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, speed: 50 }).start();
  };

  const isLocked = false;
  const cardOpacity = 1;
  const cardBorderColor = isCompleted
    ? '#4CAF50'
    : isNextTarget
    ? '#FFD700'
    : 'rgba(255,255,255,0.28)';

  const handlePress = useCallback(() => {
    onPress(item);
  }, [onPress, item]);

  const currentNumberFontSize =
    item.number.length >= 3
      ? numberSmallFontSize
      : item.number.length === 2
      ? numberMediumFontSize
      : numberFontSize;

  const currentEmojiFontSize =
    item.number.length >= 3
      ? emojiSmallFontSize
      : emojiFontSize;

  if (useModernCard) {
    const numVal = Math.max(1, Math.min(100, parseInt(item.number, 10) || 1));
    const pastel = NURSERY_PASTEL_THEMES[(numVal - 1) % NURSERY_PASTEL_THEMES.length];
    const visual = NURSERY_COUNTING_VISUALS[numVal] || {
      emoji: REFERENCE_EMOJIS[(numVal - 1) % REFERENCE_EMOJIS.length] || item.emoji || '🍎',
      label: '',
    };
    const displayCount = numVal <= 10 ? numVal : 10;
    const countingItems = Array.from({ length: displayCount }, (_, i) => i);
    const nurseryBorderColor = selected
      ? '#7C3AED'
      : isCompleted
      ? '#10B981'
      : isNextTarget
      ? pastel.accent
      : pastel.border;
    const enterTranslateY = enterAnim.interpolate({
      inputRange: [0, 1],
      outputRange: [12, 0],
    });
    const countEmojiSize =
      displayCount === 1
        ? Math.max(18, Math.round(cardWidth * 0.34))
        : displayCount === 2
        ? Math.max(14, Math.round(cardWidth * 0.24))
        : displayCount <= 4
        ? Math.max(11, Math.round(cardWidth * 0.17))
        : displayCount <= 6
        ? Math.max(10, Math.round(cardWidth * 0.145))
        : Math.max(8.5, Math.round(cardWidth * 0.125));

    const numFontSize =
      item.number.length >= 3
        ? Math.max(15, Math.round(cardWidth * 0.24))
        : item.number.length === 2
        ? Math.max(17, Math.round(cardWidth * 0.28))
        : Math.max(19, Math.round(cardWidth * 0.32));

    return (
      <Animated.View
        style={[
          styles.nurseryCardAnimWrapper,
          {
            width: cardWidth,
            height: cardHeight,
            opacity: enterAnim,
            transform: [{ translateY: enterTranslateY }, { translateY: floatAnim }, { scale: scaleAnim }],
          },
        ]}
      >
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={`Number ${item.number} ${item.word} ${visual.label}`}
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
              {/* Subtle completed checkmark in top-right */}
              {isCompleted && (
                <View style={styles.nurseryCompletedCorner}>
                  <MaterialIcons name="check-circle" size={Math.max(11, Math.round(cardWidth * 0.16))} color="#10B981" />
                </View>
              )}

              {/* Bold Colorful Number at Top */}
              <Text
                style={[
                  styles.nurseryNumberText,
                  {
                    fontSize: numFontSize,
                    lineHeight: Math.round(numFontSize * 1.08),
                    color: pastel.accent,
                  },
                ]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.7}
              >
                {item.number}
              </Text>

              {/* Countable Illustrations in Middle */}
              <View style={styles.nurseryCountingTray}>
                {countingItems.map(idx => (
                  <Text
                    key={idx}
                    style={{
                      fontSize: countEmojiSize,
                      lineHeight: Math.round(countEmojiSize * 1.12),
                      includeFontPadding: false,
                    }}
                  >
                    {visual.emoji}
                  </Text>
                ))}
              </View>

              {/* Number Word at Bottom */}
              <View style={styles.nurseryCardBottomPanel}>
                <Text
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.62}
                  style={[
                    styles.nurseryWordText,
                    { fontSize: Math.max(8.5, Math.round(cardWidth * 0.135)) },
                  ]}
                >
                  {item.word}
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
          transform: [{ translateY: floatAnim }, { scale: scaleAnim }],
          opacity: 1,
        },
      ]}
    >
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel={`Number ${item.number} ${item.word}`}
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
              backgroundColor: item.color,
              borderColor: cardBorderColor,
              borderWidth: isCompleted || isNextTarget ? 3 : 1.5,
              paddingVertical: Math.round(cardHeight * 0.05),
            },
            selected && styles.letterCardSelected,
          ]}
        >
          {/* Subtle top gloss overlay without heavy native gradient view */}
          <View style={styles.cardGlossOverlay} />

          {/* Top Speaker Icon */}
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

          {/* Completed Checkmark Badge */}
          {isCompleted && (
            <View
              style={[
                styles.completedBadge,
                {
                  borderRadius: badgeSize / 2,
                },
              ]}
            >
              <MaterialIcons name="check-circle" size={checkIconSize} color="#4CAF50" />
            </View>
          )}

          {/* Target Star Badge */}
          {isNextTarget && (
            <View style={styles.targetBadgeSmall}>
              <Text style={{ fontSize: starSize }}>⭐</Text>
            </View>
          )}

          {isLocked && (
            <View style={styles.lockedBadgeSmall}>
              <MaterialIcons name="lock" size={starSize} color="rgba(255,255,255,0.9)" />
            </View>
          )}

          {/* Bold Mathematical Number (Hero, Centered, Never Cuts or Wraps) */}
          <Text
            style={[
              styles.letter,
              {
                fontSize: currentNumberFontSize,
                lineHeight: Math.round(currentNumberFontSize * 1.15),
              },
            ]}
            numberOfLines={1}
            adjustsFontSizeToFit={true}
            minimumFontScale={0.75}
          >
            {item.number}
          </Text>

          {/* Cute Mascot Number Emoji */}
          <Text
            style={[
              styles.emoji,
              {
                fontSize: currentEmojiFontSize,
              },
            ]}
            numberOfLines={1}
            adjustsFontSizeToFit={true}
            minimumFontScale={0.75}
          >
            {item.emoji}
          </Text>

          {/* Crisp Frosted White Word Pill */}
          <View style={styles.wordPill}>
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit={true}
              minimumFontScale={0.72}
              style={[styles.word, { fontSize: wordFontSize }]}
            >
              {(item.word || '').toUpperCase()}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
},
(prev, next) =>
  prev.item.number === next.item.number &&
  prev.item.emoji === next.item.emoji &&
  prev.isCompleted === next.isCompleted &&
  prev.isNextTarget === next.isNextTarget &&
  prev.selected === next.selected &&
  prev.cardWidth === next.cardWidth &&
  prev.cardHeight === next.cardHeight &&
  prev.metrics === next.metrics &&
  prev.useModernCard === next.useModernCard,
);

// ========== NUMBER POPUP DETAIL MODAL ==========
export const NumberDetailModal = memo(({
  visible,
  item,
  onClose,
  onSpeak,
  onPrevious,
  onNext,
  isLast,
  isSoundOn = true,
  onToggleSound,
}) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 100, useNativeDriver: true }),
        Animated.spring(slideAnim, { toValue: 0, speed: 60, bounciness: 4, useNativeDriver: true }),
      ]).start();
    } else {
      fadeAnim.setValue(0);
      slideAnim.setValue(50);
    }
  }, [visible, fadeAnim, slideAnim]);

  if (!item) return null;

  return (
    <Modal transparent visible={visible} animationType="none" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <TouchableOpacity style={styles.modalBackdrop} activeOpacity={1} onPress={onClose} />
        <Animated.View
          style={[
            styles.modalContent,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
          ]}
        >
          <View style={[styles.modalCard, { backgroundColor: item.color || '#FF6B6B' }]}>
            <LinearGradient
              colors={[item.color || '#FF6B6B', 'rgba(0,0,0,0.35)']}
              style={StyleSheet.absoluteFillObject}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            />

            {/* Top-Left Mic ON / OFF Toggle Button */}
            <TouchableOpacity
              style={[
                styles.modalMicButton,
                isSoundOn ? styles.modalMicButtonOn : styles.modalMicButtonOff,
              ]}
              onPress={onToggleSound}
              activeOpacity={0.8}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              accessibilityLabel={isSoundOn ? 'Turn sound off' : 'Turn sound on'}
            >
              <MaterialIcons
                name={isSoundOn ? 'mic' : 'mic-off'}
                size={22}
                color="#FFFFFF"
              />
            </TouchableOpacity>

            {/* Top-Right Cut/Close Button */}
            <TouchableOpacity
              style={styles.modalCloseButton}
              onPress={onClose}
              activeOpacity={0.8}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              accessibilityLabel="Close"
            >
              <MaterialIcons name="close" size={24} color="#FFFFFF" />
            </TouchableOpacity>

            <View style={styles.modalBadge}>
              <Text style={styles.modalBadgeText}>⭐ Learn Number</Text>
            </View>

            {/* Tap Number to Speak when Sound is ON */}
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => isSoundOn && onSpeak && onSpeak(item)}
              style={styles.modalCenterTapArea}
            >
              <Text
                style={styles.modalLetter}
                numberOfLines={1}
                adjustsFontSizeToFit={true}
                minimumFontScale={0.75}
              >
                {item.number}
              </Text>
              <Text
                style={styles.modalEmoji}
                numberOfLines={1}
                adjustsFontSizeToFit={true}
                minimumFontScale={0.75}
              >
                {item.emoji}
              </Text>

              {/* Hero English Word in Very Large, Bold Letters */}
              <View style={styles.modalHeroWordBox}>
                <Text
                  style={styles.modalHeroWordText}
                  numberOfLines={1}
                  adjustsFontSizeToFit={true}
                  minimumFontScale={0.65}
                >
                  {(item.word || '').toUpperCase()}
                </Text>
              </View>

              {(() => {
                const roman = (item.hindiRoman || item.hindi || '').trim();
                const hasDistinct = roman && roman.toLowerCase() !== (item.word || '').toLowerCase();
                return (
                  <View style={styles.modalSentenceBox}>
                    <Text style={styles.modalSentenceText}>
                      {hasDistinct
                        ? `⭐ ${item.word} means ${roman} (${item.hindi || roman}) ⭐`
                        : `⭐ Number ${item.number} • ${item.word} ⭐`}
                    </Text>
                  </View>
                );
              })()}
            </TouchableOpacity>

            {/* Actions Row (Prev & Next/Finish Navigation) */}
            <View style={styles.modalActionsRow}>
              {onPrevious ? (
                <TouchableOpacity
                  style={styles.modalPrevButton}
                  onPress={onPrevious}
                  activeOpacity={0.85}
                >
                  <LinearGradient
                    colors={['#FF6B35', '#FFA500']}
                    style={styles.modalNextGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                  >
                    <MaterialIcons name="arrow-back" size={18} color="#FFFFFF" />
                    <Text style={styles.modalNextButtonText}>Prev</Text>
                  </LinearGradient>
                </TouchableOpacity>
              ) : null}

              <TouchableOpacity
                style={styles.modalNextButton}
                onPress={onNext}
                activeOpacity={0.85}
              >
                <LinearGradient
                  colors={['#FF6B35', '#FFA500']}
                  style={styles.modalNextGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <Text style={styles.modalNextButtonText}>
                    {isLast ? 'Finish' : 'Next'}
                  </Text>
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

// ========== MAIN NUMBERS LEARNING SCREEN (SHARED BY NURSERY & UKG) ==========
export default function NumbersLearningScreen({ navigation, level = 'Nursery' }) {
  const navHook = useNavigation();
  const activeNav = navigation || navHook;
  const { width } = useWindowDimensions();
  const { bottom: bottomInset = 0, statusBarHeight = 0, insets, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();

  const lvlLower = (level || '').toLowerCase();
  const isNursery = lvlLower.includes('nursery');
  const isLkg = lvlLower.includes('lkg');
  const isUkg = lvlLower.includes('ukg');

  // Dynamic responsive scaling for any screen size (including foldables)
  const scale = Math.min(Math.max(width / 375, 0.85), 1.25);
  const columns = 3;
  const horizontalPadding = Math.max(12, Math.round(width * 0.038));
  const gap = Math.max(9, Math.round(width * 0.026));
  const cardWidth = Math.floor(
    (width - horizontalPadding * 2 - gap * (columns - 1)) / columns,
  );
  const cardHeight = Math.max(105, Math.floor(cardWidth * 1.15));

  // Precomputed responsive typography metrics
  const cardMetrics = useMemo(() => ({
    numberFontSize: Math.round(cardWidth * 0.27),
    numberMediumFontSize: Math.round(cardWidth * 0.23),
    numberSmallFontSize: Math.round(cardWidth * 0.19),
    emojiFontSize: Math.round(cardWidth * 0.20),
    emojiSmallFontSize: Math.round(cardWidth * 0.17),
    wordFontSize: Math.max(9, Math.round(cardWidth * 0.095)),
    badgeSize: Math.max(18, Math.round(cardWidth * 0.18)),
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
  const currentScrollY = useRef(0);
  const listLayoutHeight = useRef(500);
  const lastTapTimeRef = useRef(0);
  const lastNavTimeRef = useRef(0);
  const speechTimeoutRef = useRef(null);
  const saveTimeoutRef = useRef(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.08, duration: 900, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 900, useNativeDriver: true }),
      ])
    );
    pulseLoop.start();
    return () => pulseLoop.stop();
  }, [pulseAnim]);

  const [numbersList, setNumbersList] = useState(NUMBERS_1_TO_100);
  const [selectedRangeIdx, setSelectedRangeIdx] = useState(0);
  const [activityModalVisible, setActivityModalVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [selected, setSelected] = useState(null);
  const [learnedNumbers, setLearnedNumbers] = useState([]);

  // Synchronous refs to prevent stale closure data loss
  const learnedNumbersRef = useRef([]);
  const currentTargetIndexRef = useRef(0);

  useEffect(() => {
    learnedNumbersRef.current = learnedNumbers;
  }, [learnedNumbers]);

  // Exact header colors matching Nursery Home (#10B981) and UKG Home (#4ECDC4)
  const primaryThemeColor = isNursery
    ? '#10B981'
    : isUkg
    ? '#4ECDC4'
    : isLkg
    ? '#10B981'
    : '#10B981';

  const headerGradientColors = isNursery
    ? ['#34D399', '#10B981', '#059669'] // Exact #10B981 Emerald Green from NurseryHome
    : isUkg
    ? ['#5EEAD4', '#4ECDC4', '#0D9488'] // Exact #4ECDC4 Turquoise/Teal from UkgHome
    : isLkg
    ? ['#34D399', '#10B981', '#059669']
    : ['#34D399', '#10B981', '#059669'];

  const completionGradientColors = isNursery
    ? ['#34D399', '#10B981']
    : isUkg
    ? ['#5EEAD4', '#4ECDC4']
    : ['#34D399', '#10B981'];

  const [currentTargetIndex, setCurrentTargetIndex] = useState(0);

  useEffect(() => {
    currentTargetIndexRef.current = currentTargetIndex;
  }, [currentTargetIndex]);

  const [isAllCompleted, setIsAllCompleted] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalItem, setModalItem] = useState(null);

  const [isSoundOn, setIsSoundOn] = useState(
    SoundHelper.isSoundEnabled ? SoundHelper.isSoundEnabled() : true
  );

  const [voiceLang, setVoiceLang] = useState(
    SoundHelper.getVoiceLanguage ? SoundHelper.getVoiceLanguage() : 'en'
  );

  // Stop all speech immediately
  const stopAllSpeech = useCallback(() => {
    SoundHelper.stop();
  }, []);

  const toggleVoiceLanguage = useCallback(() => {
    try {
      Vibration.vibrate(10);
    } catch (e) {}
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

  const speakNumberSound = useCallback(
    item => {
      if (!item) return;
      stopAllSpeech();
      SoundHelper.speakNumber(item, voiceLang);
    },
    [stopAllSpeech, voiceLang],
  );

  const toggleSound = useCallback(() => {
    try {
      Vibration.vibrate(10);
    } catch (e) {}
    const next = !isSoundOn;
    setIsSoundOn(next);
    if (SoundHelper.setSoundEnabled) {
      SoundHelper.setSoundEnabled(next);
    }
    if (next) {
      try {
        const currentItem = modalItem || numbersList[currentTargetIndexRef.current];
        if (modalVisible && currentItem) {
          speakNumberSound(currentItem);
        } else {
          SoundHelper.speak('Sound on!');
        }
      } catch (e) {}
    } else {
      try {
        stopAllSpeech();
      } catch (e) {}
    }
  }, [isSoundOn, modalVisible, modalItem, numbersList, speakNumberSound, stopAllSpeech]);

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

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    setNumbersList(NUMBERS_1_TO_100);
    setRefreshing(false);
  }, []);

  const levelCopy = useMemo(
    () =>
      ({
        Nursery: 'Tap glowing number & listen',
        LKG: 'Listen and count numbers',
        UKG: 'Tap glowing number & count',
      }[level] || 'Tap glowing number & listen'),
    [level],
  );

  // Load saved progress on mount so child resumes from where they left off
  useEffect(() => {
    let isMounted = true;
    const loadSavedProgress = async () => {
      try {
        const raw = await safeStorage.getItem(getStorageKey(level));
        if (raw && isMounted) {
          const data = typeof raw === 'string' ? JSON.parse(raw) : raw;
          if (data) {
            const savedLearned = Array.isArray(data.learnedNumbers) ? data.learnedNumbers : [];
            const savedIndex = typeof data.currentTargetIndex === 'number' ? data.currentTargetIndex : 0;
            if (savedLearned.length > 0) {
              learnedNumbersRef.current = savedLearned;
              setLearnedNumbers(savedLearned);
            }
            const maxLearnedIndex = savedLearned.reduce((max, num) => {
              const idx = numbersList.findIndex(n => n.number === num);
              return idx !== -1 ? Math.max(max, idx + 1) : max;
            }, 0);
            const effectiveTargetIndex = Math.min(
              numbersList.length - 1,
              Math.max(savedIndex, maxLearnedIndex)
            );
            if (effectiveTargetIndex > 0) {
              currentTargetIndexRef.current = effectiveTargetIndex;
              setCurrentTargetIndex(effectiveTargetIndex);
              setSelected(numbersList[effectiveTargetIndex]);
            }
            if (savedLearned.length >= numbersList.length) {
              setIsAllCompleted(true);
            }
          }
        }
      } catch (err) {
        console.warn('Failed to load numbers progress:', err);
      }
    };
    loadSavedProgress();
    return () => {
      isMounted = false;
    };
  }, [level, numbersList]);

  // Save progress helper
  const saveProgress = useCallback(
    async (updatedLearned, updatedIndex) => {
      try {
        await safeStorage.setItem(getStorageKey(level), {
          learnedNumbers: updatedLearned,
          currentTargetIndex: updatedIndex,
          lastUpdated: Date.now(),
        });
      } catch (err) {
        console.warn('Failed to save numbers progress:', err);
      }
    },
    [level],
  );

  // Custom Modern Message / Alert Popup State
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

  // Smooth scroll that ensures target row is fully visible
  const ensureRowVisible = useCallback(
    index => {
      const targetRow = Math.floor(index / columns);
      const rowHeight = cardHeight + gap;
      const targetRowTop = targetRow * rowHeight;
      const targetRowBottom = targetRowTop + rowHeight;
      const visibleTop = currentScrollY.current;
      const visibleHeight = Math.max(180, listLayoutHeight.current - 120);
      const visibleBottom = visibleTop + visibleHeight;

      if (targetRowBottom > visibleBottom) {
        const desiredOffset = Math.max(0, targetRowBottom - visibleHeight + 10);
        flatListRef.current?.scrollToOffset({
          offset: desiredOffset,
          animated: true,
        });
      } else if (targetRowTop < visibleTop) {
        const desiredOffset = Math.max(0, targetRowTop - 6);
        flatListRef.current?.scrollToOffset({
          offset: desiredOffset,
          animated: true,
        });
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
      stopAllSpeech();

      const currentIndex = numbersList.findIndex(n => n.number === item.number);
      const validIndex = currentIndex !== -1 ? currentIndex : currentTargetIndexRef.current;

      // Instant open - all numbers open fastly and smoothly!
      setSelected(item);
      setModalItem(item);
      setModalVisible(true);

      requestAnimationFrame(() => {
        try {
          Vibration.vibrate(10);
        } catch (e) {}
        speakNumberSound(item);
      });

      const prevLearned = learnedNumbersRef.current;
      const updatedLearned = prevLearned.includes(item.number)
        ? prevLearned
        : [...prevLearned, item.number];
      learnedNumbersRef.current = updatedLearned;
      setLearnedNumbers(updatedLearned);

      // Advance target index so next number unlocks immediately for reading
      const nextTargetIndex = Math.min(numbersList.length - 1, validIndex + 1);
      const newTargetIndex = Math.max(currentTargetIndexRef.current, nextTargetIndex);
      currentTargetIndexRef.current = newTargetIndex;
      setCurrentTargetIndex(newTargetIndex);

      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
      saveTimeoutRef.current = setTimeout(() => {
        saveProgress(updatedLearned, newTargetIndex);
      }, 150);

      if (updatedLearned.length >= numbersList.length) {
        setIsAllCompleted(true);
      }
    },
    [numbersList, saveProgress, speakNumberSound, stopAllSpeech],
  );

  const handleNextNumber = useCallback(() => {
    const now = Date.now();
    if (now - lastNavTimeRef.current < 160) {
      return;
    }
    lastNavTimeRef.current = now;

    stopAllSpeech();
    if (speechTimeoutRef.current) clearTimeout(speechTimeoutRef.current);
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);

    const activeItem = modalItem || numbersList[currentTargetIndexRef.current];
    const prevLearned = learnedNumbersRef.current;
    let updatedLearned = activeItem && !prevLearned.includes(activeItem.number)
      ? [...prevLearned, activeItem.number]
      : prevLearned;

    const currentIndex = numbersList.findIndex(c => c.number === activeItem?.number);
    const validCurrentIndex = currentIndex !== -1 ? currentIndex : currentTargetIndexRef.current;

    if (validCurrentIndex < numbersList.length - 1) {
      const nextIndex = validCurrentIndex + 1;
      const nextItem = numbersList[nextIndex];
      const newTargetIndex = Math.max(currentTargetIndexRef.current, nextIndex);
      currentTargetIndexRef.current = newTargetIndex;
      setCurrentTargetIndex(newTargetIndex);
      setSelected(nextItem);
      setModalItem(nextItem);
      Vibration.vibrate(12);

      const nextLearned = updatedLearned.includes(nextItem.number)
        ? updatedLearned
        : [...updatedLearned, nextItem.number];
      learnedNumbersRef.current = nextLearned;
      setLearnedNumbers(nextLearned);

      saveTimeoutRef.current = setTimeout(() => {
        saveProgress(nextLearned, newTargetIndex);
      }, 150);

      requestAnimationFrame(() => {
        ensureRowVisible(nextIndex);
      });

      if (nextItem) {
        speechTimeoutRef.current = setTimeout(() => {
          speakNumberSound(nextItem);
        }, 30);
      }
    } else {
      // Finished all numbers!
      learnedNumbersRef.current = updatedLearned;
      setLearnedNumbers(updatedLearned);
      saveProgress(updatedLearned, validCurrentIndex);
      setModalVisible(false);
      setIsAllCompleted(true);
      Vibration.vibrate([100, 100, 200]);
      speechTimeoutRef.current = setTimeout(() => {
        speakText('Yay! You learned all numbers from 1 to 100! Super Star!');
      }, 50);
    }
  }, [numbersList, ensureRowVisible, modalItem, saveProgress, speakNumberSound, speakText, stopAllSpeech]);

  const handlePreviousNumber = useCallback(() => {
    const now = Date.now();
    if (now - lastNavTimeRef.current < 160) {
      return;
    }
    lastNavTimeRef.current = now;

    stopAllSpeech();
    if (speechTimeoutRef.current) clearTimeout(speechTimeoutRef.current);
    Vibration.vibrate(10);

    const activeItem = modalItem || numbersList[currentTargetIndexRef.current];
    const currentIndex = numbersList.findIndex(c => c.number === activeItem?.number);
    const validCurrentIndex = currentIndex !== -1 ? currentIndex : currentTargetIndexRef.current;

    let prevIndex = validCurrentIndex - 1;
    if (prevIndex < 0) {
      prevIndex = numbersList.length - 1;
    }

    const prevItem = numbersList[prevIndex];
    setSelected(prevItem);
    setModalItem(prevItem);
    setModalVisible(true);

    requestAnimationFrame(() => {
      ensureRowVisible(prevIndex);
    });

    if (prevItem) {
      speechTimeoutRef.current = setTimeout(() => {
        speakNumberSound(prevItem);
      }, 30);
    }
  }, [numbersList, ensureRowVisible, modalItem, speakNumberSound, stopAllSpeech]);

  const handleReset = useCallback(async () => {
    stopAllSpeech();
    learnedNumbersRef.current = [];
    currentTargetIndexRef.current = 0;
    setLearnedNumbers([]);
    setCurrentTargetIndex(0);
    setSelected(null);
    setModalItem(null);
    setModalVisible(false);
    setIsAllCompleted(false);
    try {
      await safeStorage.removeItem(getStorageKey(level));
    } catch (e) {}
    flatListRef.current?.scrollToOffset({ offset: 0, animated: false });
    speakText('Let us start again from number 1!');
  }, [level, stopAllSpeech, speakText]);

  const learnedSet = useMemo(() => new Set(learnedNumbers), [learnedNumbers]);

  const activeRange = NUMBER_RANGES[selectedRangeIdx] || NUMBER_RANGES[0];
  const rangedNumbers = useMemo(
    () => numbersList.slice(activeRange.start - 1, activeRange.end),
    [numbersList, activeRange],
  );

  const renderItem = useCallback(
    ({ item, index }) => {
      const isCompleted = learnedSet.has(item.number);
      const isNextTarget = index === currentTargetIndex && !isCompleted;

      return (
        <NumberCard
          item={item}
          index={index}
          selected={selected?.number === item.number}
          cardWidth={cardWidth}
          cardHeight={cardHeight}
          onPress={selectAndSpeak}
          isCompleted={isCompleted}
          isNextTarget={isNextTarget}
          metrics={cardMetrics}
          useModernCard={true}
        />
      );
    },
    [cardHeight, cardWidth, cardMetrics, currentTargetIndex, learnedSet, selectAndSpeak, selected?.number],
  );

  if (isAllCompleted) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
        <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={true} />
        <LinearGradient
          colors={['#ECE4FF', '#F3EEFF', '#EDE6FF']}
          style={styles.container}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
        >
          <View style={styles.ambientCloudTopRight} pointerEvents="none" />
          <View style={styles.ambientCloudTopLeft} pointerEvents="none" />
          <LinearGradient
            colors={completionGradientColors}
            style={[styles.header, { minHeight: headerMinHeight,
                shadowColor: primaryThemeColor,
                paddingHorizontal: horizontalPadding,
                paddingTop: headerPaddingTop,
                paddingBottom: headerPaddingBottom,
              },
            ]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <View style={styles.headerTopBar}>
              <TouchableOpacity
                onPress={handleBack}
                style={[
                  styles.backButton,
                  {
                    width: Math.round(42 * scale),
                    height: Math.round(42 * scale),
                    borderRadius: Math.round(21 * scale),
                  },
                ]}
                activeOpacity={0.8}
              >
                <MaterialIcons name="arrow-back" size={Math.round(24 * scale)} color="#FFFFFF" />
              </TouchableOpacity>
              <View style={[styles.headerText, { marginLeft: 10 }]}>
                <Text
                  style={[styles.title, { fontSize: Math.round(21 * scale) }]}
                  numberOfLines={1}
                  ellipsizeMode="tail"
                >
                  🎉 All Done!
                </Text>
                <Text
                  style={[styles.subtitle, { fontSize: Math.round(12.5 * scale) }]}
                  numberOfLines={1}
                  ellipsizeMode="tail"
                >
                  {`You completed all ${numbersList.length} numbers!`}
                </Text>
              </View>
            </View>
          </LinearGradient>
          <ScrollView
            style={styles.completionScrollView}
            contentContainerStyle={styles.completionScrollContent}
            showsVerticalScrollIndicator={false}
          >
            <CompletionCard
              learnedNumbers={learnedNumbers}
              totalNumbers={numbersList.length}
              onReset={handleReset}
              onExit={handleBack}
              speakNumber={item => speakNumberSound(item)}
              numbersList={numbersList}
            />
          </ScrollView>
          <ModernAlertModal
            visible={alertConfig.visible}
            config={alertConfig}
            onClose={closeAlert}
          />
        </LinearGradient>
      </SafeAreaView>
    );
  }

  const classTheme = isUkg
    ? CLASS_NUMBER_THEMES.ukg
    : isLkg
    ? CLASS_NUMBER_THEMES.lkg
    : CLASS_NUMBER_THEMES.nursery;

  const nurseryHeaderTopPad = Math.max(
    statusBarHeight || insets?.top || (Platform.OS === 'android' ? StatusBar.currentHeight || 20 : 12),
    12,
  );
  const progressPercent = numbersList.length > 0
    ? Math.round((learnedNumbers.length / numbersList.length) * 100)
    : 0;
  const starsCount = learnedNumbers.length * 10;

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
                {`🔢 ${level} Numbers`}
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
              {`${levelCopy} • 1 to 100`}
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
                {`${learnedNumbers.length}/${numbersList.length} Learned`}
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

        {/* Activity Launcher */}
        <View style={{ paddingHorizontal: horizontalPadding, paddingTop: 8 }}>
          <TouchableOpacity
            style={[styles.classActivityBtn, { shadowColor: classTheme.shadow }]}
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
                  ? '🧠 Play UKG Puzzles (Between, Compare, Order) ✨'
                  : '🍎 Play Count & Tap Activity ✨'}
              </Text>
              <MaterialIcons name="play-circle-filled" size={20} color="#FFFFFF" />
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Numbers Grid 1 to 100 */}
        <FlatList
          ref={flatListRef}
          data={numbersList}
          renderItem={renderItem}
          keyExtractor={item => item.number}
          numColumns={columns}
          key={columns}
          delaysContentTouches={false}
          initialNumToRender={30}
          maxToRenderPerBatch={20}
          windowSize={9}
          removeClippedSubviews={false}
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
          onScroll={e => {
            currentScrollY.current = e.nativeEvent.contentOffset.y;
          }}
          scrollEventThrottle={16}
          onLayout={e => {
            listLayoutHeight.current = e.nativeEvent.layout.height;
          }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[primaryThemeColor]}
              tintColor={primaryThemeColor}
            />
          }
          extraData={`${learnedNumbers.length}-${currentTargetIndex}-${selected?.number || ''}`}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={null}
          ListFooterComponent={
            <View style={[styles.numbersFooterBannerWrap, { marginTop: gap + 8 }]}>
              <LinearGradient
                colors={['#E0E7FF', '#F3E8FF', '#FCE7F3']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0.5 }}
                style={styles.numbersFooterBanner}
              >
                <Image
                  source={MONKEY_MASCOT}
                  style={styles.numbersFooterMascot}
                  resizeMode="contain"
                />
                <Text style={styles.numbersFooterStarLeft}>⭐</Text>
                <View style={styles.numbersFooterTextCol}>
                  <Text style={styles.numbersFooterTitle} numberOfLines={1} adjustsFontSizeToFit>
                    <Text style={{ color: '#4F46E5' }}>Learn </Text>
                    <Text style={{ color: '#EF4444' }}>N</Text>
                    <Text style={{ color: '#F97316' }}>u</Text>
                    <Text style={{ color: '#EAB308' }}>m</Text>
                    <Text style={{ color: '#22C55E' }}>b</Text>
                    <Text style={{ color: '#3B82F6' }}>e</Text>
                    <Text style={{ color: '#8B5CF6' }}>r</Text>
                    <Text style={{ color: '#EC4899' }}>s</Text>
                  </Text>
                  <Text style={styles.numbersFooterSubtitle}>1 to 100</Text>
                </View>
                <View style={styles.numbersFooterBlocksCol}>
                  <Text style={styles.numbersFooterBlocksEmoji}>1️⃣2️⃣</Text>
                  <Text style={styles.numbersFooterBlocksEmoji}>3️⃣⭐</Text>
                </View>
              </LinearGradient>
            </View>
          }
        />

        {/* POPUP MODAL WITH MIC ON/OFF & NEXT/PREV BUTTONS */}
        <NumberDetailModal
          visible={modalVisible}
          item={modalItem || numbersList[currentTargetIndex]}
          onClose={handleModalClose}
          onSpeak={speakNumberSound}
          onPrevious={handlePreviousNumber}
          onNext={handleNextNumber}
          isLast={currentTargetIndex >= numbersList.length - 1}
          isSoundOn={isSoundOn}
          onToggleSound={toggleSound}
        />

        {/* Modern Custom Alert Dialog for Locked Numbers */}
        <ModernAlertModal
          visible={alertConfig.visible}
          config={alertConfig}
          onClose={closeAlert}
        />

        {/* Nursery & UKG Interactive Number Activity Modal */}
        <NumberClassActivityModal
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
  container: { flex: 1 },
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

  // Header
  header: {
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    justifyContent: 'space-between',
    elevation: 8,
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    zIndex: 10,
  },
  headerTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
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
    letterSpacing: 0.5,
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
  backButton: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.45)',
  },
  headerText: { flex: 1, marginHorizontal: 8 },
  title: {
    color: '#FFFFFF',
    fontWeight: '900',
    letterSpacing: 0.3,
    textShadowColor: 'rgba(0,0,0,0.2)',
    textShadowOffset: { width: 0, height: 1.5 },
    textShadowRadius: 3,
    flexShrink: 1,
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
    paddingHorizontal: 6,
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.22,
    shadowRadius: 4,
  },
  letterCardSelected: {
    borderColor: '#FFD866',
    borderWidth: 3.5,
    transform: [{ scale: 0.96 }],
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
  letter: {
    color: '#FFFFFF',
    fontWeight: '900',
    textAlign: 'center',
    includeFontPadding: false,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1.5 },
    textShadowRadius: 3,
    marginTop: 1,
    flexShrink: 0,
  },
  emoji: {
    marginVertical: 1,
    textAlign: 'center',
    includeFontPadding: false,
  },
  wordPill: {
    backgroundColor: 'rgba(0, 0, 0, 0.22)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    maxWidth: '94%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  word: {
    color: '#FFFFFF',
    fontWeight: '800',
    textAlign: 'center',
    includeFontPadding: false,
  },

  // Completion Screen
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

  // Modal Popup Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.68)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  modalContent: {
    width: '100%',
    maxWidth: 380,
  },
  modalCard: {
    borderRadius: 28,
    padding: 24,
    alignItems: 'center',
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
    elevation: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
  },
  modalMicButton: {
    position: 'absolute',
    top: 14,
    left: 14,
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 99,
    elevation: 10,
    borderWidth: 1.5,
  },
  modalMicButtonOn: {
    backgroundColor: '#10B981',
    borderColor: 'rgba(255,255,255,0.7)',
  },
  modalMicButtonOff: {
    backgroundColor: '#EF4444',
    borderColor: 'rgba(255,255,255,0.4)',
  },
  modalCloseButton: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 99,
    elevation: 10,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  modalBadge: {
    backgroundColor: 'rgba(255,255,255,0.22)',
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 20,
    marginBottom: 8,
  },
  modalCenterTapArea: {
    alignItems: 'center',
    width: '100%',
  },
  modalLetter: {
    fontSize: 72,
    fontWeight: '900',
    color: '#FFFFFF',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 6,
    textAlign: 'center',
    includeFontPadding: false,
  },
  modalEmoji: {
    fontSize: 54,
    marginVertical: 4,
    textAlign: 'center',
    includeFontPadding: false,
  },
  modalWord: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 8,
  },
  modalHeroWordBox: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: 22,
    borderWidth: 2.5,
    borderColor: '#FFFFFF',
    paddingVertical: 6,
    paddingHorizontal: 24,
    marginVertical: 6,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 4,
    maxWidth: '92%',
  },
  modalHeroWordText: {
    fontSize: 48,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 2,
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.35)',
    textShadowOffset: { width: 1, height: 2 },
    textShadowRadius: 4,
    includeFontPadding: false,
  },
  modalSentenceBox: {
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginBottom: 16,
  },
  modalSentenceText: {
    fontSize: 14,
    color: '#FFFFFF',
    fontStyle: 'italic',
    textAlign: 'center',
  },
  modalActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    width: '100%',
    marginTop: 8,
  },
  modalPrevButton: {
    flex: 1,
    borderRadius: 18,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
  },
  modalNextButton: {
    flex: 1,
    borderRadius: 18,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
  },
  modalNextGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 14,
    paddingHorizontal: 10,
  },
  modalNextButtonText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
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

  // Modern Alert Modal Styles (for Locked Items)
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
    fontSize: 22,
    fontWeight: '900',
    color: '#FFFFFF',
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
    shadowColor: '#10B981',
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
    borderRadius: 14,
  },
  nurseryTouchableCard: {
    flex: 1,
    borderRadius: 14,
  },
  nurseryCardOuter: {
    flex: 1,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.13,
    shadowRadius: 6,
    elevation: 3,
  },
  nurseryCardFace: {
    flex: 1,
    borderRadius: 14,
    overflow: 'hidden',
    justifyContent: 'space-between',
    paddingTop: 4,
    paddingBottom: 4,
    paddingHorizontal: 3,
  },
  nurseryCompletedCorner: {
    position: 'absolute',
    top: 3,
    right: 3,
    zIndex: 2,
  },
  nurseryCardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 5,
    minHeight: 16,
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
  nurseryMiniSparkle: {
    fontSize: 11,
  },
  nurserySpeakerBadge: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  nurseryNumberText: {
    fontWeight: '900',
    textAlign: 'center',
    includeFontPadding: false,
  },
  nurseryCountingTray: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    alignContent: 'center',
    paddingHorizontal: 2,
    gap: 1,
    overflow: 'hidden',
  },
  nurseryCardBottomPanel: {
    paddingHorizontal: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nurseryWordText: {
    color: '#1E293B',
    fontWeight: '800',
    textAlign: 'center',
    includeFontPadding: false,
  },
  nurseryHindiText: {
    color: '#64748B',
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 1,
    includeFontPadding: false,
  },
  numbersFooterBannerWrap: {
    width: '100%',
    borderRadius: 22,
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 10,
    elevation: 4,
  },
  numbersFooterBanner: {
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
  numbersFooterMascot: {
    width: 64,
    height: 64,
    marginRight: 4,
  },
  numbersFooterStarLeft: {
    fontSize: 18,
    marginRight: 6,
  },
  numbersFooterTextCol: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numbersFooterTitle: {
    fontSize: 20,
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  numbersFooterSubtitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#6D28D9',
    textAlign: 'center',
    marginTop: -1,
  },
  numbersFooterBlocksCol: {
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 6,
  },
  numbersFooterBlocksEmoji: {
    fontSize: 16,
    lineHeight: 20,
  },
  nurseryTensOnesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    flexWrap: 'nowrap',
  },
  nurseryPlaceBadge: {
    paddingHorizontal: 5,
    paddingVertical: 1.5,
    borderRadius: 8,
    borderWidth: 1,
  },
  nurseryPlaceText: {
    fontSize: 9,
    fontWeight: '800',
    includeFontPadding: false,
  },
  oneLineStatsBar: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 7,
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
    fontSize: 12,
    fontWeight: '800',
    textAlign: 'center',
  },
  rangeTabsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 5,
    marginBottom: 6,
  },
  rangeTabPill: {
    width: '18.6%',
    minHeight: 31,
    backgroundColor: '#FFFFFF',
    borderRadius: 13,
    paddingVertical: 5,
    paddingHorizontal: 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    elevation: 2,
  },
  rangeTabText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#475569',
    includeFontPadding: false,
    textAlign: 'center',
  },
  rangeTabTextActive: {
    color: '#FFFFFF',
  },
  classActivityBtn: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 4,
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
    paddingHorizontal: 8,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
  },
  actModeBtnActive: {
    backgroundColor: '#0D9488',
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
  actQuestionText: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#1E1B4B',
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 8,
  },
  actSubPromptText: {
    fontSize: 22,
    fontWeight: '900',
    color: '#0D9488',
    textAlign: 'center',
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
    borderColor: '#99F6E4',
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
    marginBottom: 4,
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
