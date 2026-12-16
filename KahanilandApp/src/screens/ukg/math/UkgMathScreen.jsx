// src/screens/ukg/math/UkgMathScreen.jsx
/* eslint-disable react-native/no-inline-styles */

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Vibration,
  useWindowDimensions,
  BackHandler,
  Modal,
  StatusBar,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import SoundHelper from '../../../utils/SoundHelper';
import safeStorage from '../../../utils/storage';
import { useScreenInsets } from '../../../hooks/useScreenInsets';

const STORAGE_KEY = '@kahaniland_ukg_math_progress';

import {
  TOPICS,
  QUIZ_100,
  NUMBERS_100,
  NUMBERS_QUIZ_100,
  BEFORE_AFTER_50,
  MISSING_NUMBERS_50,
  ADDITION_50,
  SUBTRACTION_50,
  TABLE_1_50,
  TABLE_2_50,
  SHAPES_50,
  COMPARISONS_50,
  PATTERNS_50,
  POSITIONS_50,
  TIME_50,
  MONEY_50,
} from './ukgMathData';

// Category filter tabs
const CATEGORIES = [
  { id: 'all', label: '🌟 All Topics' },
  { id: 'quiz', label: '🏆 100 Quiz' },
  { id: 'numbers', label: '🔢 Numbers' },
  { id: 'math', label: '➕ Add & Sub' },
  { id: 'shapes', label: '📐 Shapes & Logic' },
  { id: 'tables', label: '✖️ Tables' },
  { id: 'logic', label: '⏰ Time & Money' },
];

// ============================================================
// MEMOIZED ANIMATED TOPIC CARD (HOME SCREEN)
// ============================================================
const TopicCard = React.memo(({ item, isTablet, onPress }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      speed: 50,
      bounciness: 4,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      speed: 40,
      bounciness: 4,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View
      style={[
        styles.topicCardWrapper,
        isTablet && styles.topicCardWrapperTablet,
        { transform: [{ scale: scaleAnim }] },
      ]}
    >
      <TouchableOpacity
        activeOpacity={0.82}
        delayPressIn={0}
        delayPressOut={0}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={() => onPress(item)}
        style={styles.cardTouchable}
      >
        <LinearGradient
          colors={item.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.topicCard}
        >
          {/* Decorative cute bubble rings */}
          <View style={styles.cardBubbleTop} />
          <View style={styles.cardBubbleBottom} />

          {/* Shiny Star Badge */}
          <View style={styles.topicBadgePill}>
            <Text style={styles.topicBadgeText}>⭐ {item.countBadge || '50 Games'}</Text>
          </View>

          {/* 3D-effect mascot circle */}
          <View style={styles.topicCardEmojiContainer}>
            <Text style={styles.topicCardEmoji}>{item.emoji}</Text>
          </View>

          <Text style={styles.topicCardTitle} numberOfLines={1}>
            {item.title}
          </Text>
          <Text style={styles.topicCardSubtitle} numberOfLines={1}>
            {item.subtitle}
          </Text>

          {/* Play Capsule */}
          <View style={styles.topicCardPlayPill}>
            <Text style={[styles.topicCardPlayText, { color: item.color || '#FF6B6B' }]}>
              Play Now 🚀
            </Text>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
});

export default function UkgMathScreen({ navigation }) {
  const { statusBarHeight, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;
  const scale = Math.min(Math.max(width / 390, 0.85), 1.3);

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

  // Active filter category
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Active topic opened in Pop-up Modal (null = modal closed, string topicId = modal open)
  const [activeTopicId, setActiveTopicId] = useState(null);

  // Sound & Stars
  const [soundEnabled, setSoundEnabled] = useState(
    SoundHelper.isSoundEnabled ? SoundHelper.isSoundEnabled() : true
  );
  const [starsScore, setStarsScore] = useState(150);

  const saveMathProgress = useCallback(async (newStars) => {
    try {
      await safeStorage.setItem(STORAGE_KEY, {
        starsScore: newStars,
        lastUpdated: Date.now(),
      });
    } catch (err) {
      console.warn('Failed to save UKG math progress:', err);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    const loadSavedProgress = async () => {
      try {
        const raw = await safeStorage.getItem(STORAGE_KEY);
        if (raw && isMounted) {
          const data = typeof raw === 'string' ? JSON.parse(raw) : raw;
          if (data && typeof data.starsScore === 'number') {
            setStarsScore(data.starsScore);
          }
        }
      } catch (err) {
        console.warn('Failed to load UKG math progress:', err);
      }
    };
    loadSavedProgress();
    return () => {
      isMounted = false;
    };
  }, []);

  const toggleSound = useCallback(() => {
    triggerHaptic();
    const next = !soundEnabled;
    setSoundEnabled(next);
    if (SoundHelper.setSoundEnabled) {
      SoundHelper.setSoundEnabled(next);
    }
    if (next) {
      try {
        SoundHelper.speak('Sound on!');
      } catch (_) {}
    } else {
      try {
        SoundHelper.stop();
      } catch (_) {}
    }
  }, [soundEnabled, triggerHaptic]);

  // Modal Interactive States
  const [questionIdx, setQuestionIdx] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [isAnswerCorrect, setIsAnswerCorrect] = useState(null);
  const [numbersMode, setNumbersMode] = useState('explore'); // 'explore' | 'quiz'
  const [numExplorerVal, setNumExplorerVal] = useState(1);

  // Audio Speech Helper
  const playVoice = useCallback(
    (text) => {
      if (soundEnabled && text) {
        try {
          SoundHelper.speak(text);
        } catch (_) {}
      }
    },
    [soundEnabled]
  );

  const triggerHaptic = useCallback(() => {
    try {
      Vibration.vibrate(35);
    } catch (_) {}
  }, []);

  // Filtered topics
  const filteredTopics = useMemo(() => {
    if (selectedCategory === 'all') return TOPICS;
    return TOPICS.filter((t) => t.category === selectedCategory);
  }, [selectedCategory]);

  const activeTopic = useMemo(() => {
    if (!activeTopicId) return null;
    return TOPICS.find((t) => t.id === activeTopicId) || null;
  }, [activeTopicId]);

  // Open Pop-up Modal for a Topic
  const handleOpenTopic = useCallback(
    (item) => {
      setActiveTopicId(item.id);
      setQuestionIdx(0);
      setSelectedAnswer(null);
      setIsAnswerCorrect(null);
      setNumbersMode('explore');
      requestAnimationFrame(() => {
        triggerHaptic();
        playVoice(item.title);
      });
    },
    [triggerHaptic, playVoice]
  );

  // Close Pop-up Modal
  const handleCloseModal = useCallback(() => {
    triggerHaptic();
    try {
      SoundHelper.stop();
    } catch (_) {}
    setActiveTopicId(null);
    setQuestionIdx(0);
    setSelectedAnswer(null);
    setIsAnswerCorrect(null);
  }, [triggerHaptic]);

  // Android Back Button Navigation
  useEffect(() => {
    const onBackPress = () => {
      if (activeTopicId !== null) {
        handleCloseModal();
        return true;
      }
      return false;
    };

    const backSub = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => backSub.remove();
  }, [activeTopicId, handleCloseModal]);

  // Audio cleanup on screen blur / unmount
  useEffect(() => {
    const unsub = navigation?.addListener?.('blur', () => {
      SoundHelper.stop();
    });
    return () => {
      SoundHelper.stop();
      if (unsub) unsub();
    };
  }, [navigation]);

  // Evaluate Answer in Pop-up Modal
  const handleSelectOption = useCallback(
    (chosen, correctVal, audioText) => {
      triggerHaptic();
      setSelectedAnswer(chosen);

      const isOk = chosen === correctVal;
      setIsAnswerCorrect(isOk);

      if (isOk) {
        setStarsScore((prev) => {
          const nextVal = prev + 10;
          saveMathProgress(nextVal);
          return nextVal;
        });
        playVoice(audioText || 'Super job! That is correct, well done!');
      } else {
        playVoice('Good try, sweetie! Look again and try once more!');
      }
    },
    [triggerHaptic, playVoice, saveMathProgress]
  );

  // Question navigation inside modal
  const handleNextQuestion = useCallback(
    (maxItems = 50) => {
      triggerHaptic();
      setQuestionIdx((prev) => Math.min(maxItems - 1, prev + 1));
      setSelectedAnswer(null);
      setIsAnswerCorrect(null);
    },
    [triggerHaptic]
  );

  const handlePrevQuestion = useCallback(() => {
    triggerHaptic();
    setQuestionIdx((prev) => Math.max(0, prev - 1));
    setSelectedAnswer(null);
    setIsAnswerCorrect(null);
  }, [triggerHaptic]);

  // ============================================================
  // TOP BAR (HEADER)
  // ============================================================
  const renderHeader = () => (
    <LinearGradient
      colors={['#A46EFF', '#8243F5', '#6D28D9']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.header, {
          minHeight: headerMinHeight,
          paddingHorizontal: Math.round(16 * scale),
          paddingTop: headerPaddingTop,
          paddingBottom: headerPaddingBottom,
        },
      ]}
    >
      <View style={styles.headerTopRow}>
        <TouchableOpacity
          style={[
            styles.headerBackBtn,
            {
              width: Math.round(44 * scale),
              height: Math.round(44 * scale),
              borderRadius: Math.round(22 * scale),
            },
          ]}
          onPress={() => {
            triggerHaptic();
            navigation.goBack();
          }}
          activeOpacity={0.8}
        >
          <MaterialIcons name="arrow-back" size={Math.round(26 * scale)} color="#FFFFFF" />
        </TouchableOpacity>

        <View style={styles.headerTitleContainer}>
          <View style={styles.headerTitleRow}>
            <Text
              style={[styles.headerTitle, { fontSize: Math.round(23 * scale) }]}
              numberOfLines={1}
              adjustsFontSizeToFit={true}
              minimumFontScale={0.75}
            >
              🧮 UKG Math Magic
            </Text>
            <View style={styles.headerLevelBadge}>
              <Text style={styles.headerLevelBadgeText}>UKG</Text>
            </View>
          </View>
          <Text style={[styles.headerSubtitle, { fontSize: Math.round(13 * scale) }]} numberOfLines={1}>
            ✨ Fun Numbers, Shapes & Games ✨
          </Text>
        </View>

        <View>
          <TouchableOpacity
            style={[styles.soundPill, !soundEnabled && styles.soundPillOff]}
            onPress={toggleSound}
            activeOpacity={0.8}
          >
            <MaterialIcons
              name={soundEnabled ? 'volume-up' : 'volume-off'}
              size={Math.round(20 * scale)}
              color={soundEnabled ? '#FFFFFF' : '#FECACA'}
            />
            <Text
              style={[
                styles.soundPillText,
                !soundEnabled && styles.soundPillTextOff,
                { fontSize: Math.round(11 * scale) },
              ]}
            >
              {soundEnabled ? 'Sound ON' : 'Sound OFF'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Header Stats Strip */}
      <View style={styles.headerStatsRow}>
        <View style={styles.headerStatItem}>
          <Text style={styles.headerStatIcon}>🧮</Text>
          <Text style={styles.headerStatText}>12 Topics</Text>
        </View>
        <View style={styles.headerStatDivider} />
        <View style={styles.headerStatItem}>
          <Text style={styles.headerStatIcon}>⭐</Text>
          <Text style={styles.headerStatText}>{starsScore} Stars</Text>
        </View>
        <View style={styles.headerStatDivider} />
        <View style={styles.headerStatItem}>
          <Text style={styles.headerStatIcon}>🔢</Text>
          <Text style={styles.headerStatText}>1-100</Text>
        </View>
        <View style={styles.headerStatDivider} />
        <View style={styles.headerStatItem}>
          <Text style={styles.headerStatIcon}>🏆</Text>
          <Text style={styles.headerStatText}>Quizzes</Text>
        </View>
      </View>
    </LinearGradient>
  );

  // ============================================================
  // CATEGORY PILLS FILTER
  // ============================================================
  const renderCategoryFilter = () => (
    <View style={styles.categoryScrollContainer}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoryScroll}
      >
        {CATEGORIES.map((cat) => {
          const isActive = selectedCategory === cat.id;
          return (
            <TouchableOpacity
              key={cat.id}
              activeOpacity={0.8}
              onPress={() => {
                triggerHaptic();
                setSelectedCategory(cat.id);
              }}
              style={[styles.categoryPill, isActive && styles.categoryPillActive]}
            >
              <Text style={[styles.categoryPillText, isActive && styles.categoryPillTextActive]}>
                {cat.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );

  // ============================================================
  // HERO BANNER
  // ============================================================
  const renderHeroBanner = () => (
    <LinearGradient
      colors={['#8B5CF6', '#7C3AED', '#6D28D9']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.welcomeBanner}
    >
      <View style={styles.bannerBubble1} />
      <View style={styles.bannerBubble2} />

      <View style={styles.bannerTopRow}>
        <View style={styles.bannerTextCol}>
          <View style={styles.welcomeBadge}>
            <Text style={styles.welcomeBadgeText}>🌟 WELCOME TO UKG MATH</Text>
          </View>
          <Text style={styles.welcomeTitle}>Play, Count & Learn! 🎈</Text>
          <Text style={styles.welcomeSubtitle}>
            Tap any card below to open its fun interactive activity pop-up!
          </Text>
        </View>

        <TouchableOpacity
          style={styles.welcomeMascotWrapper}
          activeOpacity={0.85}
          onPress={() => playVoice('Welcome to UKG Math! Tap any topic card to open and play!')}
        >
          <View style={styles.welcomeMascotCircle}>
            <Text style={styles.welcomeMascotEmoji}>🐘</Text>
          </View>
          <View style={styles.welcomeMascotStarPill}>
            <Text style={styles.welcomeMascotStarText}>⭐ Play</Text>
          </View>
        </TouchableOpacity>
      </View>

      <View style={styles.bannerChipsRow}>
        <View style={styles.bannerChip}>
          <Text style={styles.bannerChipText}>🔢 13 Topics</Text>
        </View>
        <View style={styles.bannerChip}>
          <Text style={styles.bannerChipText}>🎯 50+ Games Each</Text>
        </View>
        <View style={styles.bannerChip}>
          <Text style={styles.bannerChipText}>🔊 Voice Readout</Text>
        </View>
        <View style={styles.bannerChip}>
          <Text style={styles.bannerChipText}>🏆 Star Badges</Text>
        </View>
      </View>
    </LinearGradient>
  );

  // ============================================================
  // POP-UP MODAL ACTIVITY RENDERERS
  // ============================================================

  // 0. MEGA MATH QUIZ (100 QUESTIONS WITH DYNAMIC CHOICES)
  const renderQuizModal = () => {
    const q = QUIZ_100[questionIdx] || QUIZ_100[0];

    return (
      <View style={styles.activityCard}>
        {/* Category Pill Tag */}
        <View style={styles.typeTagRow}>
          <View style={styles.typeTagPill}>
            <Text style={styles.typeTagText}>
              {q.categoryIcon || '🎯'} {q.category.toUpperCase()}
            </Text>
          </View>
        </View>

        {/* Prompt with Question Text */}
        <Text style={styles.quizPromptText}>{q.prompt}</Text>

        {/* Visual stage if counting */}
        {q.category === 'Counting' && q.count ? (
          <View style={styles.quizObjectStage}>
            {Array.from({ length: q.count }).map((_, i) => (
              <Text key={i} style={styles.quizStageEmoji}>
                {q.emoji}
              </Text>
            ))}
          </View>
        ) : null}

        {/* Dynamic Choice Buttons */}
        <View style={styles.choiceRow}>
          {q.options.map((opt, i) => {
            const isSelected = selectedAnswer === opt;
            const isCorrect = isSelected && isAnswerCorrect;
            const isWrong = isSelected && isAnswerCorrect === false;
            const isLongText = typeof opt === 'string' && opt.length > 7;

            return (
              <TouchableOpacity
                key={i}
                activeOpacity={0.8}
                style={[
                  styles.choiceButton,
                  isSelected && styles.choiceButtonSelected,
                  isCorrect && styles.choiceButtonCorrect,
                  isWrong && styles.choiceButtonWrong,
                ]}
                onPress={() =>
                  handleSelectOption(
                    opt,
                    q.answer,
                    q.speech || `The answer is ${opt}! Super job!`
                  )
                }
              >
                <Text
                  style={[
                    styles.choiceButtonText,
                    isLongText && { fontSize: 13, textAlign: 'center', paddingHorizontal: 4 },
                    isSelected && styles.choiceButtonTextSelected,
                  ]}
                  numberOfLines={2}
                >
                  {opt}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    );
  };

  // 1. NUMBERS 1-100 (EXPLORER & QUIZ)
  const renderNumbersModal = () => {
    const currentNum = NUMBERS_100[numExplorerVal - 1] || NUMBERS_100[0];
    const quizItem = NUMBERS_QUIZ_100[questionIdx] || NUMBERS_QUIZ_100[0];

    return (
      <View style={styles.modalContentInner}>
        {/* Sub-tabs: Explore vs Quiz */}
        <View style={styles.modalSubTabsRow}>
          <TouchableOpacity
            style={[styles.modalSubTab, numbersMode === 'explore' && styles.modalSubTabActive]}
            onPress={() => {
              triggerHaptic();
              setNumbersMode('explore');
            }}
          >
            <Text
              style={[
                styles.modalSubTabText,
                numbersMode === 'explore' && styles.modalSubTabTextActive,
              ]}
            >
              🔢 Explore 1–100
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.modalSubTab, numbersMode === 'quiz' && styles.modalSubTabActive]}
            onPress={() => {
              triggerHaptic();
              setNumbersMode('quiz');
            }}
          >
            <Text
              style={[
                styles.modalSubTabText,
                numbersMode === 'quiz' && styles.modalSubTabTextActive,
              ]}
            >
              🎮 Counting Quiz (100)
            </Text>
          </TouchableOpacity>
        </View>

        {numbersMode === 'explore' ? (
          <View style={styles.activityCard}>
            <View style={styles.stepperContainer}>
              <TouchableOpacity
                style={[styles.stepBtn, numExplorerVal <= 1 && styles.stepBtnDisabled]}
                disabled={numExplorerVal <= 1}
                onPress={() => {
                  triggerHaptic();
                  const prev = Math.max(1, numExplorerVal - 1);
                  setNumExplorerVal(prev);
                  playVoice(`Number ${prev}, ${NUMBERS_100[prev - 1].word}`);
                }}
              >
                <Icon name="remove" size={26} color="#FFFFFF" />
              </TouchableOpacity>

              <View style={styles.giantNumberBadge}>
                <Text style={styles.giantNumberText}>{numExplorerVal}</Text>
                <Text style={styles.giantNumberWord}>{currentNum.word}</Text>
                <Text style={styles.giantNumberTens}>{currentNum.tens}</Text>
              </View>

              <TouchableOpacity
                style={[styles.stepBtn, numExplorerVal >= 100 && styles.stepBtnDisabled]}
                disabled={numExplorerVal >= 100}
                onPress={() => {
                  triggerHaptic();
                  const next = Math.min(100, numExplorerVal + 1);
                  setNumExplorerVal(next);
                  playVoice(`Number ${next}, ${NUMBERS_100[next - 1].word}`);
                }}
              >
                <Icon name="add" size={26} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            {/* Visual object display */}
            <View style={styles.visualObjectsGrid}>
              {Array.from({ length: Math.min(numExplorerVal, 20) }).map((_, i) => (
                <Text key={i} style={styles.visualAppleEmoji}>
                  {currentNum.emoji}
                </Text>
              ))}
            </View>

            <TouchableOpacity
              style={styles.speakChantBtn}
              activeOpacity={0.8}
              onPress={() => playVoice(currentNum.chant)}
            >
              <Icon name="volume-high" size={20} color="#FFFFFF" />
              <Text style={styles.speakChantBtnText}>Chant: {currentNum.chant}</Text>
            </TouchableOpacity>

            {/* Quick jump pills */}
            <View style={styles.quickJumpRow}>
              {[1, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map((val) => (
                <TouchableOpacity
                  key={val}
                  style={[
                    styles.quickJumpPill,
                    numExplorerVal === val && styles.quickJumpPillActive,
                  ]}
                  onPress={() => {
                    triggerHaptic();
                    setNumExplorerVal(val);
                    playVoice(`Number ${val}`);
                  }}
                >
                  <Text
                    style={[
                      styles.quickJumpPillText,
                      numExplorerVal === val && styles.quickJumpPillTextActive,
                    ]}
                  >
                    {val}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ) : (
          <View style={styles.activityCard}>
            <Text style={styles.quizPromptText}>{quizItem.prompt}</Text>

            <View style={styles.quizObjectStage}>
              {Array.from({ length: quizItem.count }).map((_, i) => (
                <Text key={i} style={styles.quizStageEmoji}>
                  {quizItem.emoji}
                </Text>
              ))}
            </View>

            <View style={styles.choiceRow}>
              {quizItem.options.map((opt) => {
                const isSelected = selectedAnswer === opt;
                const isCorrect = isSelected && isAnswerCorrect;
                const isWrong = isSelected && isAnswerCorrect === false;

                return (
                  <TouchableOpacity
                    key={opt}
                    activeOpacity={0.8}
                    style={[
                      styles.choiceButton,
                      isSelected && styles.choiceButtonSelected,
                      isCorrect && styles.choiceButtonCorrect,
                      isWrong && styles.choiceButtonWrong,
                    ]}
                    onPress={() =>
                      handleSelectOption(
                        opt,
                        quizItem.answer,
                        `You chose ${opt}. That is correct! Super job!`
                      )
                    }
                  >
                    <Text
                      style={[
                        styles.choiceButtonText,
                        isSelected && styles.choiceButtonTextSelected,
                      ]}
                    >
                      {opt}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}
      </View>
    );
  };

  // 2. BEFORE, AFTER & BETWEEN
  const renderBeforeAfterModal = () => {
    const q = BEFORE_AFTER_50[questionIdx];

    return (
      <View style={styles.activityCard}>
        <View style={styles.typeTagRow}>
          <View style={styles.typeTagPill}>
            <Text style={styles.typeTagText}>
              {q.type === 'before'
                ? '⬅️ BEFORE NUMBER'
                : q.type === 'after'
                ? '➡️ AFTER NUMBER'
                : '↔️ BETWEEN NUMBER'}
            </Text>
          </View>
        </View>

        <Text style={styles.quizPromptText}>{q.prompt}</Text>

        <View style={styles.trackStageBox}>
          <Text style={styles.trackStageText}>{q.display}</Text>
        </View>

        <View style={styles.choiceRow}>
          {q.options.map((opt) => {
            const isSelected = selectedAnswer === opt;
            const isCorrect = isSelected && isAnswerCorrect;
            const isWrong = isSelected && isAnswerCorrect === false;

            return (
              <TouchableOpacity
                key={opt}
                activeOpacity={0.8}
                style={[
                  styles.choiceButton,
                  isSelected && styles.choiceButtonSelected,
                  isCorrect && styles.choiceButtonCorrect,
                  isWrong && styles.choiceButtonWrong,
                ]}
                onPress={() =>
                  handleSelectOption(
                    opt,
                    q.answer,
                    `${opt} comes ${q.type}! Great job!`
                  )
                }
              >
                <Text
                  style={[
                    styles.choiceButtonText,
                    isSelected && styles.choiceButtonTextSelected,
                  ]}
                >
                  {opt}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    );
  };

  // 3. MISSING NUMBERS
  const renderMissingModal = () => {
    const q = MISSING_NUMBERS_50[questionIdx];

    return (
      <View style={styles.activityCard}>
        <Text style={styles.quizPromptText}>{q.prompt}</Text>

        <View style={styles.missingTrackRow}>
          {q.sequence.map((num, i) => (
            <View
              key={i}
              style={[
                styles.missingTrainCart,
                num === '?' && styles.missingTrainCartTarget,
                num === '?' && isAnswerCorrect && styles.missingTrainCartSolved,
              ]}
            >
              <Text
                style={[
                  styles.missingTrainCartText,
                  num === '?' && styles.missingTrainCartTargetText,
                ]}
              >
                {num === '?' && selectedAnswer !== null ? selectedAnswer : num}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.choiceRow}>
          {q.options.map((opt) => {
            const isSelected = selectedAnswer === opt;
            const isCorrect = isSelected && isAnswerCorrect;
            const isWrong = isSelected && isAnswerCorrect === false;

            return (
              <TouchableOpacity
                key={opt}
                activeOpacity={0.8}
                style={[
                  styles.choiceButton,
                  isSelected && styles.choiceButtonSelected,
                  isCorrect && styles.choiceButtonCorrect,
                  isWrong && styles.choiceButtonWrong,
                ]}
                onPress={() =>
                  handleSelectOption(
                    opt,
                    q.answer,
                    `The missing number is ${opt}! Brilliant!`
                  )
                }
              >
                <Text
                  style={[
                    styles.choiceButtonText,
                    isSelected && styles.choiceButtonTextSelected,
                  ]}
                >
                  {opt}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    );
  };

  // 4. ADDITION SUMS
  const renderAdditionModal = () => {
    const q = ADDITION_50[questionIdx];

    return (
      <View style={styles.activityCard}>
        <Text style={styles.quizPromptText}>{q.prompt}</Text>

        {/* Visual sum groups */}
        <View style={styles.visualSumStage}>
          <View style={styles.sumGroupBox}>
            <View style={styles.emojiGroupWrap}>
              {Array.from({ length: q.a }).map((_, i) => (
                <Text key={i} style={styles.sumGroupEmoji}>
                  {q.emoji}
                </Text>
              ))}
            </View>
            <Text style={styles.sumGroupNumText}>{q.a}</Text>
          </View>

          <Text style={styles.sumMathSymbol}>➕</Text>

          <View style={styles.sumGroupBox}>
            <View style={styles.emojiGroupWrap}>
              {Array.from({ length: q.b }).map((_, i) => (
                <Text key={i} style={styles.sumGroupEmoji}>
                  {q.emoji}
                </Text>
              ))}
            </View>
            <Text style={styles.sumGroupNumText}>{q.b}</Text>
          </View>

          <Text style={styles.sumMathSymbol}>=</Text>

          <View style={[styles.sumGroupBox, styles.sumGroupTargetBox]}>
            <Text style={styles.sumTargetText}>
              {selectedAnswer !== null ? selectedAnswer : '?'}
            </Text>
          </View>
        </View>

        <View style={styles.choiceRow}>
          {q.options.map((opt) => {
            const isSelected = selectedAnswer === opt;
            const isCorrect = isSelected && isAnswerCorrect;
            const isWrong = isSelected && isAnswerCorrect === false;

            return (
              <TouchableOpacity
                key={opt}
                activeOpacity={0.8}
                style={[
                  styles.choiceButton,
                  isSelected && styles.choiceButtonSelected,
                  isCorrect && styles.choiceButtonCorrect,
                  isWrong && styles.choiceButtonWrong,
                ]}
                onPress={() =>
                  handleSelectOption(
                    opt,
                    q.answer,
                    `${q.a} plus ${q.b} equals ${opt}! Fantastic job!`
                  )
                }
              >
                <Text
                  style={[
                    styles.choiceButtonText,
                    isSelected && styles.choiceButtonTextSelected,
                  ]}
                >
                  {opt}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    );
  };

  // 5. SUBTRACTION SUMS
  const renderSubtractionModal = () => {
    const q = SUBTRACTION_50[questionIdx];

    return (
      <View style={styles.activityCard}>
        <Text style={styles.quizPromptText}>{q.prompt}</Text>

        {/* Visual take away display */}
        <View style={styles.subtractionRow}>
          {Array.from({ length: q.total }).map((_, i) => {
            const isCrossed = i >= q.remain;
            return (
              <View key={i} style={[styles.subObjBox, isCrossed && styles.subObjBoxCrossed]}>
                <Text style={styles.subObjEmoji}>{q.emoji}</Text>
                {isCrossed && <Text style={styles.crossText}>❌</Text>}
              </View>
            );
          })}
        </View>

        <View style={styles.subFormulaPill}>
          <Text style={styles.subFormulaText}>
            {q.total} - {q.remove} = {selectedAnswer !== null ? selectedAnswer : '?'}
          </Text>
        </View>

        <View style={styles.choiceRow}>
          {q.options.map((opt) => {
            const isSelected = selectedAnswer === opt;
            const isCorrect = isSelected && isAnswerCorrect;
            const isWrong = isSelected && isAnswerCorrect === false;

            return (
              <TouchableOpacity
                key={opt}
                activeOpacity={0.8}
                style={[
                  styles.choiceButton,
                  isSelected && styles.choiceButtonSelected,
                  isCorrect && styles.choiceButtonCorrect,
                  isWrong && styles.choiceButtonWrong,
                ]}
                onPress={() =>
                  handleSelectOption(
                    opt,
                    q.answer,
                    `${q.total} take away ${q.remove} leaves ${opt}! Awesome!`
                  )
                }
              >
                <Text
                  style={[
                    styles.choiceButtonText,
                    isSelected && styles.choiceButtonTextSelected,
                  ]}
                >
                  {opt}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    );
  };

  // 6 & 7. TABLES (TABLE 1, 2, 3)
  const renderTablesModal = (isTable2 = false) => {
    const dataset = isTable2 ? TABLE_2_50 : TABLE_1_50;
    const q = dataset[questionIdx];
    const tableNum = isTable2 ? 2 : q.base || 1;

    return (
      <View style={styles.modalContentInner}>
        <View style={styles.activityCard}>
          <Text style={styles.quizPromptText}>{q.prompt}</Text>

          <View style={styles.tableHeroCard}>
            <Text style={styles.tableHeroFormula}>
              {isTable2 ? '2' : q.base} × {q.multiplier} ={' '}
              <Text style={{ color: '#2ED573' }}>
                {selectedAnswer !== null ? selectedAnswer : '?'}
              </Text>
            </Text>
          </View>

          <View style={styles.choiceRow}>
            {q.options.map((opt) => {
              const isSelected = selectedAnswer === opt;
              const isCorrect = isSelected && isAnswerCorrect;
              const isWrong = isSelected && isAnswerCorrect === false;

              return (
                <TouchableOpacity
                  key={opt}
                  activeOpacity={0.8}
                  style={[
                    styles.choiceButton,
                    isSelected && styles.choiceButtonSelected,
                    isCorrect && styles.choiceButtonCorrect,
                    isWrong && styles.choiceButtonWrong,
                  ]}
                  onPress={() =>
                    handleSelectOption(
                      opt,
                      q.answer,
                      `${isTable2 ? '2' : q.base} times ${q.multiplier} is ${opt}!`
                    )
                  }
                >
                  <Text
                    style={[
                      styles.choiceButtonText,
                      isSelected && styles.choiceButtonTextSelected,
                    ]}
                  >
                    {opt}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Chanting Flashcards 1 to 10 */}
        <View style={[styles.activityCard, styles.mt16]}>
          <Text style={styles.cardHeaderSmall}>
            🗣️ Chant the Table of {tableNum} out loud!
          </Text>
          {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
            <TouchableOpacity
              key={n}
              style={styles.tableRowPill}
              activeOpacity={0.7}
              onPress={() => {
                triggerHaptic();
                playVoice(`${tableNum} times ${n} is ${tableNum * n}`);
              }}
            >
              <View style={styles.tablePillBadge}>
                <Text style={styles.tablePillBadgeText}>
                  {tableNum} × {n}
                </Text>
              </View>
              <Text style={styles.tablePillEquals}>=</Text>
              <Text style={styles.tablePillResult}>{tableNum * n}</Text>
              <Icon
                name="volume-high"
                size={20}
                color="#20BF6B"
                style={{ marginLeft: 'auto' }}
              />
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  };

  // 8. SHAPES & 3D OBJECTS
  const renderShapesModal = () => {
    const q = SHAPES_50[questionIdx];

    return (
      <View style={styles.activityCard}>
        <View style={styles.shapeHeroBanner}>
          <Text style={styles.shapeHeroSymbol}>{q.targetSymbol}</Text>
          <Text style={styles.shapeHeroTitle}>{q.targetName}</Text>
          <View style={styles.shapeRealPill}>
            <Text style={styles.shapeRealText}>
              Real life: {q.realObject} {q.realEmoji}
            </Text>
          </View>
        </View>

        <Text style={styles.quizPromptText}>{q.prompt}</Text>

        <View style={styles.shapeGridOptions}>
          {q.options.map((opt) => {
            const isSelected = selectedAnswer === opt.name;
            const isCorrect = isSelected && isAnswerCorrect;
            const isWrong = isSelected && isAnswerCorrect === false;

            return (
              <TouchableOpacity
                key={opt.name}
                activeOpacity={0.8}
                style={[
                  styles.shapeChoiceCard,
                  isSelected && styles.shapeChoiceCardSelected,
                  isCorrect && styles.shapeChoiceCardCorrect,
                  isWrong && styles.shapeChoiceCardWrong,
                ]}
                onPress={() =>
                  handleSelectOption(
                    opt.name,
                    q.answer,
                    `Yes! That is the ${opt.name} shape! Great job!`
                  )
                }
              >
                <Text style={styles.shapeChoiceSymbol}>{opt.symbol}</Text>
                <Text style={styles.shapeChoiceName}>{opt.name}</Text>
                <Text style={styles.shapeChoiceExample}>{opt.realExample}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    );
  };

  // 9. COMPARISON & SIGNS
  const renderComparisonModal = () => {
    const q = COMPARISONS_50[questionIdx];

    return (
      <View style={styles.activityCard}>
        <View style={styles.typeTagRow}>
          <View style={styles.typeTagPill}>
            <Text style={styles.typeTagText}>⚖️ {q.type}</Text>
          </View>
        </View>

        <Text style={styles.quizPromptText}>{q.question}</Text>

        <View style={styles.compDualRow}>
          {[q.opt1, q.opt2].map((opt, i) => {
            const isSelected = selectedAnswer === opt.name;
            const isCorrect = isSelected && isAnswerCorrect;
            const isWrong = isSelected && isAnswerCorrect === false;

            return (
              <TouchableOpacity
                key={i}
                activeOpacity={0.85}
                style={[
                  styles.compDualBtn,
                  isSelected && styles.compDualBtnSelected,
                  isCorrect && styles.choiceButtonCorrect,
                  isWrong && styles.choiceButtonWrong,
                ]}
                onPress={() =>
                  handleSelectOption(
                    opt.name,
                    q.opt1.correct ? q.opt1.name : q.opt2.name,
                    `You selected ${opt.name}! ${opt.correct ? 'Super!' : 'Try again!'}`
                  )
                }
              >
                <Text style={styles.compDualEmoji}>{opt.emoji}</Text>
                <Text style={styles.compDualText}>{opt.name}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    );
  };

  // 10. PATTERNS
  const renderPatternsModal = () => {
    const q = PATTERNS_50[questionIdx];

    return (
      <View style={styles.activityCard}>
        <Text style={styles.cardHeaderSmall}>Look at the repeating pattern train:</Text>

        <View style={styles.patternTrain}>
          {q.display.map((item, i) => (
            <View key={i} style={styles.patternCart}>
              <Text style={styles.patternCartEmoji}>{item}</Text>
            </View>
          ))}
          <View
            style={[
              styles.patternCart,
              styles.patternCartTarget,
              isAnswerCorrect && styles.missingTrainCartSolved,
            ]}
          >
            <Text style={styles.patternCartTargetText}>
              {selectedAnswer !== null ? selectedAnswer : '?'}
            </Text>
          </View>
        </View>

        <Text style={styles.quizPromptText}>{q.prompt}</Text>

        <View style={styles.choiceRow}>
          {q.options.map((opt) => {
            const isSelected = selectedAnswer === opt;
            const isCorrect = isSelected && isAnswerCorrect;
            const isWrong = isSelected && isAnswerCorrect === false;

            return (
              <TouchableOpacity
                key={opt}
                activeOpacity={0.8}
                style={[
                  styles.choiceButton,
                  isSelected && styles.choiceButtonSelected,
                  isCorrect && styles.choiceButtonCorrect,
                  isWrong && styles.choiceButtonWrong,
                ]}
                onPress={() =>
                  handleSelectOption(
                    opt,
                    q.correct,
                    `Next comes ${opt}! Pattern solved!`
                  )
                }
              >
                <Text style={styles.patternOptionEmoji}>{opt}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    );
  };

  // 11. POSITIONS & SPACE
  const renderPositionsModal = () => {
    const q = POSITIONS_50[questionIdx];

    return (
      <View style={styles.activityCard}>
        <Text style={styles.quizPromptText}>{q.question}</Text>

        <View style={styles.posChoiceColumn}>
          {[q.opt1, q.opt2].map((opt, i) => {
            const isSelected = selectedAnswer === opt.label;
            const isCorrect = isSelected && isAnswerCorrect;
            const isWrong = isSelected && isAnswerCorrect === false;

            return (
              <TouchableOpacity
                key={i}
                activeOpacity={0.85}
                style={[
                  styles.posChoiceBtn,
                  isSelected && styles.posChoiceBtnSelected,
                  isCorrect && styles.choiceButtonCorrect,
                  isWrong && styles.choiceButtonWrong,
                ]}
                onPress={() =>
                  handleSelectOption(
                    opt.label,
                    q.opt1.correct ? q.opt1.label : q.opt2.label,
                    opt.label
                  )
                }
              >
                <Text style={styles.posChoiceText}>{opt.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    );
  };

  // 12. TIME & CALENDAR
  const renderTimeModal = () => {
    const q = TIME_50[questionIdx];
    const correctOpt = q.options.find((o) => o.correct);

    return (
      <View style={styles.activityCard}>
        <Text style={styles.quizPromptText}>{q.question}</Text>

        <View style={styles.posChoiceColumn}>
          {q.options.map((opt, i) => {
            const isSelected = selectedAnswer === opt.label;
            const isCorrect = isSelected && isAnswerCorrect;
            const isWrong = isSelected && isAnswerCorrect === false;

            return (
              <TouchableOpacity
                key={i}
                activeOpacity={0.85}
                style={[
                  styles.posChoiceBtn,
                  isSelected && styles.posChoiceBtnSelected,
                  isCorrect && styles.choiceButtonCorrect,
                  isWrong && styles.choiceButtonWrong,
                ]}
                onPress={() =>
                  handleSelectOption(
                    opt.label,
                    correctOpt ? correctOpt.label : opt.label,
                    opt.label
                  )
                }
              >
                <Text style={styles.posChoiceText}>{opt.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    );
  };

  // 13. INDIAN MONEY & SHOPPING
  const renderMoneyModal = () => {
    const q = MONEY_50[questionIdx];

    return (
      <View style={styles.activityCard}>
        <View style={styles.shoppingBanner}>
          <Text style={styles.shoppingEmoji}>{q.itemEmoji}</Text>
          <View style={styles.shoppingTextCol}>
            <Text style={styles.shoppingItemName}>{q.itemName}</Text>
            <Text style={styles.shoppingPriceText}>Price: ₹{q.price}</Text>
          </View>
        </View>

        <Text style={styles.quizPromptText}>{q.prompt}</Text>

        <View style={styles.moneyOptionsRow}>
          {q.options.map((coin) => {
            const isSelected = selectedAnswer === coin.id;
            const isCorrect = isSelected && isAnswerCorrect;
            const isWrong = isSelected && isAnswerCorrect === false;

            return (
              <TouchableOpacity
                key={coin.id}
                activeOpacity={0.85}
                style={[
                  styles.moneyOptionBtn,
                  isSelected && styles.moneyOptionBtnSelected,
                  isCorrect && styles.shapeChoiceCardCorrect,
                  isWrong && styles.shapeChoiceCardWrong,
                ]}
                onPress={() =>
                  handleSelectOption(
                    coin.id,
                    q.answer,
                    `Tap ₹${coin.value}! Paid for the ${q.itemName}!`
                  )
                }
              >
                <View style={[styles.coinCircle, { backgroundColor: coin.color }]}>
                  <Text style={styles.coinValueText}>{coin.label}</Text>
                </View>
                <Text style={styles.coinTitleText}>{coin.title}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    );
  };

  // Route topic to its interactive modal renderer
  const renderModalTopicBody = () => {
    if (!activeTopicId) return null;
    switch (activeTopicId) {
      case 'quiz':
        return renderQuizModal();
      case 'numbers':
        return renderNumbersModal();
      case 'before_after':
        return renderBeforeAfterModal();
      case 'missing':
        return renderMissingModal();
      case 'addition':
        return renderAdditionModal();
      case 'subtraction':
        return renderSubtractionModal();
      case 'table_1':
        return renderTablesModal(false);
      case 'table_2':
        return renderTablesModal(true);
      case 'shapes':
        return renderShapesModal();
      case 'comparison':
        return renderComparisonModal();
      case 'patterns':
        return renderPatternsModal();
      case 'positions':
        return renderPositionsModal();
      case 'time':
        return renderTimeModal();
      case 'money':
        return renderMoneyModal();
      default:
        return null;
    }
  };

  // ============================================================
  // FULL POP-UP MODAL
  // ============================================================
  const renderActivityModal = () => {
    if (!activeTopic) return null;

    const totalQuestions =
      activeTopic.id === 'quiz' || (activeTopic.id === 'numbers' && numbersMode === 'quiz')
        ? 100
        : 50;
    const progressPercent = Math.min(
      100,
      Math.round(((questionIdx + 1) / totalQuestions) * 100)
    );

    return (
      <Modal
        visible={Boolean(activeTopicId)}
        transparent
        animationType="none"
        onRequestClose={handleCloseModal}
      >
        <View style={styles.modalOverlay}>
          {/* Dimmed backdrop */}
          <TouchableOpacity
            style={styles.modalBackdropTouchable}
            activeOpacity={1}
            onPress={handleCloseModal}
          />

          {/* Modal Container Card */}
          <View style={[styles.modalCard, isTablet && styles.modalCardTablet]}>
            {/* Top handle bar */}
            <View style={styles.modalHandleBar} />

            {/* Modal Header */}
            <LinearGradient
              colors={activeTopic.gradient || ['#7C3AED', '#6D28D9']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.modalHeaderGradient}
            >
              <View style={styles.modalHeaderRow}>
                <View style={styles.modalHeaderLeft}>
                  <Text style={styles.modalHeaderEmoji}>{activeTopic.emoji}</Text>
                  <View>
                    <Text style={styles.modalHeaderTitle} numberOfLines={1}>
                      {activeTopic.title}
                    </Text>
                    <Text style={styles.modalHeaderSubtitle}>
                      ⭐ Question {questionIdx + 1} of {totalQuestions}
                    </Text>
                  </View>
                </View>

                <View style={styles.modalHeaderRight}>
                  {/* Speaker Button */}
                  <TouchableOpacity
                    style={styles.modalIconBtn}
                    onPress={() => playVoice(activeTopic.title)}
                    activeOpacity={0.8}
                  >
                    <Icon name="volume-high" size={20} color="#FFFFFF" />
                  </TouchableOpacity>

                  {/* Close [X] Button */}
                  <TouchableOpacity
                    style={styles.modalCloseBtn}
                    onPress={handleCloseModal}
                    activeOpacity={0.8}
                  >
                    <Icon name="close" size={22} color="#FFFFFF" />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Progress Bar inside Header */}
              <View style={styles.modalProgressBarTrack}>
                <View
                  style={[styles.modalProgressBarFill, { width: `${progressPercent}%` }]}
                />
              </View>
            </LinearGradient>

            {/* Scrollable Content inside Pop-up */}
            <ScrollView
              style={styles.modalScrollView}
              contentContainerStyle={styles.modalScrollContent}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {renderModalTopicBody()}
            </ScrollView>

            {/* Bottom Modal Navigation Row */}
            <View style={styles.modalBottomNav}>
              <TouchableOpacity
                style={[
                  styles.modalNavBtn,
                  questionIdx === 0 && styles.modalNavBtnDisabled,
                ]}
                disabled={questionIdx === 0}
                onPress={handlePrevQuestion}
                activeOpacity={0.75}
              >
                <Icon
                  name="chevron-back"
                  size={20}
                  color={questionIdx === 0 ? '#94A3B8' : '#FFFFFF'}
                />
                <Text
                  style={[
                    styles.modalNavBtnText,
                    questionIdx === 0 && styles.modalNavBtnTextDisabled,
                  ]}
                >
                  Prev
                </Text>
              </TouchableOpacity>

              <View style={styles.modalQuestionPill}>
                <Text style={styles.modalQuestionPillText}>
                  {questionIdx + 1} / {totalQuestions}
                </Text>
              </View>

              <TouchableOpacity
                style={[
                  styles.modalNavBtn,
                  questionIdx === totalQuestions - 1 && styles.modalNavBtnDisabled,
                ]}
                disabled={questionIdx === totalQuestions - 1}
                onPress={() => handleNextQuestion(totalQuestions)}
                activeOpacity={0.75}
              >
                <Text
                  style={[
                    styles.modalNavBtnText,
                    questionIdx === totalQuestions - 1 && styles.modalNavBtnTextDisabled,
                  ]}
                >
                  Next
                </Text>
                <Icon
                  name="chevron-forward"
                  size={20}
                  color={questionIdx === totalQuestions - 1 ? '#94A3B8' : '#FFFFFF'}
                />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    );
  };

  // ============================================================
  // MAIN SCREEN RENDER
  // ============================================================
  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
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
      {renderHeader()}
      {renderCategoryFilter()}

      <ScrollView
        delaysContentTouches={false}
        contentContainerStyle={[
          styles.mainScroll,
          isTablet && styles.mainScrollTablet,
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {renderHeroBanner()}

        {/* 2-Column Responsive Topics Grid */}
        <View style={styles.cardGrid}>
          {filteredTopics.map((item) => (
            <TopicCard
              key={item.id}
              item={item}
              isTablet={isTablet}
              onPress={handleOpenTopic}
            />
          ))}
        </View>
      </ScrollView>

      {/* Interactive Pop-up Modal for all topics */}
      {renderActivityModal()}
    </SafeAreaView>
  );
}

// ============================================================
// STYLES
// ============================================================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ECE4FF',
  },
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
  headerBackBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.45)',
  },
  headerTitleContainer: {
    flex: 1,
    marginHorizontal: 12,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  headerLevelBadge: {
    backgroundColor: '#FEF08A',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  headerLevelBadgeText: {
    color: '#854D0E',
    fontSize: 11,
    fontWeight: '900',
  },
  headerSubtitle: {
    color: 'rgba(255,255,255,0.95)',
    marginTop: 2,
    fontWeight: '600',
  },
  soundPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.5)',
    gap: 4,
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
    paddingVertical: 7,
    paddingHorizontal: 8,
    marginTop: 10,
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
  soundBtnText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  soundBtnTextMuted: {
    color: '#FECACA',
  },

  // Category Pills
  categoryScrollContainer: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    zIndex: 9,
    elevation: 2,
  },
  categoryScroll: {
    paddingHorizontal: 14,
    gap: 8,
  },
  categoryPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  categoryPillActive: {
    backgroundColor: '#7C3AED',
    borderColor: '#6D28D9',
  },
  categoryPillText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#64748B',
  },
  categoryPillTextActive: {
    color: '#FFFFFF',
  },

  // Main scroll & Hero Banner
  mainScroll: {
    paddingBottom: 40,
  },
  mainScrollTablet: {
    maxWidth: 900,
    alignSelf: 'center',
    width: '100%',
  },
  welcomeBanner: {
    marginHorizontal: 16,
    marginTop: 14,
    marginBottom: 16,
    borderRadius: 24,
    padding: 18,
    position: 'relative',
    overflow: 'hidden',
    elevation: 4,
  },
  bannerBubble1: {
    position: 'absolute',
    top: -20,
    right: -20,
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
  },
  bannerBubble2: {
    position: 'absolute',
    bottom: -30,
    left: 20,
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  bannerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bannerTextCol: {
    flex: 1,
    paddingRight: 10,
  },
  welcomeBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginBottom: 6,
  },
  welcomeBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  welcomeTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  welcomeSubtitle: {
    fontSize: 12,
    color: '#E0E7FF',
    lineHeight: 17,
  },
  welcomeMascotWrapper: {
    alignItems: 'center',
  },
  welcomeMascotCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
  },
  welcomeMascotEmoji: {
    fontSize: 32,
  },
  welcomeMascotStarPill: {
    backgroundColor: '#F59E0B',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginTop: -8,
  },
  welcomeMascotStarText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '900',
  },
  bannerChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 14,
  },
  bannerChip: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 12,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  bannerChipText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },

  // 2-Column Cards Grid
  cardGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 12,
  },
  topicCardWrapper: {
    width: '50%',
    padding: 6,
  },
  topicCardWrapperTablet: {
    width: '33.33%',
  },
  cardTouchable: {
    borderRadius: 22,
    elevation: 4,
  },
  topicCard: {
    borderRadius: 22,
    padding: 14,
    minHeight: 195,
    justifyContent: 'space-between',
    position: 'relative',
    overflow: 'hidden',
  },
  cardBubbleTop: {
    position: 'absolute',
    top: -15,
    right: -15,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },
  cardBubbleBottom: {
    position: 'absolute',
    bottom: -15,
    left: -15,
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  topicBadgePill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  topicBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '900',
  },
  topicCardEmojiContainer: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginVertical: 4,
    elevation: 3,
  },
  topicCardEmoji: {
    fontSize: 28,
  },
  topicCardTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
    textAlign: 'center',
  },
  topicCardSubtitle: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: -2,
  },
  topicCardPlayPill: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingVertical: 5,
    alignItems: 'center',
    marginTop: 6,
    elevation: 2,
  },
  topicCardPlayText: {
    fontSize: 11,
    fontWeight: '900',
  },

  // ============================================================
  // POP-UP MODAL STYLES
  // ============================================================
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.7)',
    justifyContent: 'flex-end',
  },
  modalBackdropTouchable: {
    flex: 1,
  },
  modalCard: {
    backgroundColor: '#F8FAFC',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    maxHeight: '92%',
    minHeight: '75%',
    overflow: 'hidden',
    elevation: 24,
  },
  modalCardTablet: {
    maxWidth: 720,
    alignSelf: 'center',
    width: '100%',
    borderRadius: 32,
    marginBottom: 20,
  },
  modalHandleBar: {
    width: 44,
    height: 5,
    backgroundColor: '#CBD5E1',
    borderRadius: 3,
    alignSelf: 'center',
    marginTop: 8,
    marginBottom: 4,
  },
  modalHeaderGradient: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 14,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  modalHeaderEmoji: {
    fontSize: 30,
  },
  modalHeaderTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '900',
  },
  modalHeaderSubtitle: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 12,
    fontWeight: '700',
  },
  modalHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modalIconBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalProgressBarTrack: {
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 3,
    marginTop: 12,
    overflow: 'hidden',
  },
  modalProgressBarFill: {
    height: '100%',
    backgroundColor: '#F59E0B',
    borderRadius: 3,
  },

  modalScrollView: {
    flex: 1,
  },
  modalScrollContent: {
    padding: 16,
    paddingBottom: 24,
  },
  modalContentInner: {
    gap: 12,
  },

  // Sub-tabs in modal (e.g. Numbers 1-100 Explore vs Quiz)
  modalSubTabsRow: {
    flexDirection: 'row',
    backgroundColor: '#E2E8F0',
    borderRadius: 16,
    padding: 4,
    marginBottom: 12,
  },
  modalSubTab: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 13,
    alignItems: 'center',
  },
  modalSubTabActive: {
    backgroundColor: '#7C3AED',
  },
  modalSubTabText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#475569',
  },
  modalSubTabTextActive: {
    color: '#FFFFFF',
  },

  // Activity Card Container inside Modal
  activityCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 18,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cardHeaderSmall: {
    fontSize: 14,
    fontWeight: '800',
    color: '#334155',
    marginBottom: 10,
  },
  quizPromptText: {
    fontSize: 17,
    fontWeight: '900',
    color: '#1E293B',
    textAlign: 'center',
    marginVertical: 12,
    lineHeight: 24,
  },

  // Choice Options (Chunky, kid-friendly buttons)
  choiceRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginTop: 16,
  },
  choiceButton: {
    flex: 1,
    minHeight: 58,
    backgroundColor: '#F8FAFC',
    borderRadius: 18,
    borderWidth: 2,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
  },
  choiceButtonSelected: {
    backgroundColor: '#EDE9FE',
    borderColor: '#7C3AED',
  },
  choiceButtonCorrect: {
    backgroundColor: '#DCFCE7',
    borderColor: '#22C55E',
  },
  choiceButtonWrong: {
    backgroundColor: '#FEE2E2',
    borderColor: '#EF4444',
  },
  choiceButtonText: {
    fontSize: 22,
    fontWeight: '900',
    color: '#1E293B',
  },
  choiceButtonTextSelected: {
    color: '#7C3AED',
  },

  // 1. Numbers Stepper & Visuals
  stepperContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 10,
  },
  stepBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
  },
  stepBtnDisabled: {
    backgroundColor: '#CBD5E1',
  },
  giantNumberBadge: {
    alignItems: 'center',
  },
  giantNumberText: {
    fontSize: 54,
    fontWeight: '900',
    color: '#7C3AED',
  },
  giantNumberWord: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1E293B',
  },
  giantNumberTens: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748B',
    marginTop: 2,
  },
  visualObjectsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#F1F5F9',
    borderRadius: 16,
    padding: 12,
    marginVertical: 12,
    minHeight: 70,
    alignItems: 'center',
  },
  visualAppleEmoji: {
    fontSize: 24,
  },
  speakChantBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#10B981',
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 16,
    marginTop: 6,
  },
  speakChantBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  quickJumpRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    justifyContent: 'center',
    marginTop: 14,
  },
  quickJumpPill: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  quickJumpPillActive: {
    backgroundColor: '#7C3AED',
    borderColor: '#6D28D9',
  },
  quickJumpPillText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#475569',
  },
  quickJumpPillTextActive: {
    color: '#FFFFFF',
  },

  // Counting Quiz Stage
  quizObjectStage: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FFFBEB',
    borderRadius: 20,
    padding: 14,
    minHeight: 80,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#FDE68A',
  },
  quizStageEmoji: {
    fontSize: 28,
  },

  // 2. Before / After / Between
  typeTagRow: {
    alignItems: 'center',
    marginBottom: 6,
  },
  typeTagPill: {
    backgroundColor: '#EEF2FF',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: '#C7D2FE',
  },
  typeTagText: {
    color: '#4F46E5',
    fontSize: 12,
    fontWeight: '900',
  },
  trackStageBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 18,
    borderWidth: 2,
    borderColor: '#E2E8F0',
    paddingVertical: 16,
    alignItems: 'center',
    marginVertical: 10,
  },
  trackStageText: {
    fontSize: 26,
    fontWeight: '900',
    color: '#1E293B',
    letterSpacing: 1,
  },

  // 3. Missing Numbers
  missingTrackRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginVertical: 14,
  },
  missingTrainCart: {
    width: 60,
    height: 60,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    borderWidth: 2,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  missingTrainCartSolved: {
    backgroundColor: '#DCFCE7',
    borderColor: '#22C55E',
    borderStyle: 'solid',
  },
  missingTrainCartText: {
    fontSize: 22,
    fontWeight: '900',
    color: '#1E293B',
  },
  missingTrainCartTargetText: {
    color: '#D97706',
  },

  // 4. Addition Stage
  visualSumStage: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginVertical: 10,
  },
  sumGroupBox: {
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    padding: 8,
    minWidth: 70,
  },
  sumGroupTargetBox: {
    backgroundColor: '#FEF3C7',
    borderColor: '#F59E0B',
    minWidth: 70,
    minHeight: 70,
    justifyContent: 'center',
  },
  emojiGroupWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    maxWidth: 65,
    minHeight: 28,
  },
  sumGroupEmoji: {
    fontSize: 16,
  },
  sumGroupNumText: {
    fontSize: 18,
    fontWeight: '900',
    color: '#1E293B',
    marginTop: 4,
  },
  sumMathSymbol: {
    fontSize: 22,
    fontWeight: '900',
    color: '#64748B',
  },

  // 5. Subtraction
  subtractionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginVertical: 12,
  },
  subObjBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  subObjBoxCrossed: {
    backgroundColor: '#FEE2E2',
    borderColor: '#EF4444',
  },
  subObjEmoji: {
    fontSize: 22,
  },
  crossText: {
    position: 'absolute',
    fontSize: 22,
  },
  subFormulaPill: {
    backgroundColor: '#F1F5F9',
    borderRadius: 14,
    paddingVertical: 8,
    alignItems: 'center',
    marginVertical: 8,
  },
  subFormulaText: {
    fontSize: 20,
    fontWeight: '900',
    color: '#9B59B6',
  },

  // 6 & 7. Tables
  tableHeroCard: {
    backgroundColor: '#F0FDF4',
    borderRadius: 18,
    borderWidth: 2,
    borderColor: '#86EFAC',
    paddingVertical: 14,
    alignItems: 'center',
    marginVertical: 10,
  },
  tableHeroFormula: {
    fontSize: 28,
    fontWeight: '900',
    color: '#1E293B',
  },
  tableRowPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  tablePillBadge: {
    backgroundColor: '#20BF6B',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  tablePillBadgeText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900',
  },
  tablePillEquals: {
    fontSize: 16,
    fontWeight: '900',
    color: '#64748B',
    marginHorizontal: 10,
  },
  tablePillResult: {
    fontSize: 18,
    fontWeight: '900',
    color: '#1E293B',
  },

  // 8. Shapes
  shapeHeroBanner: {
    alignItems: 'center',
    backgroundColor: '#F0FDFA',
    borderRadius: 20,
    padding: 14,
    borderWidth: 1.5,
    borderColor: '#99F6E4',
  },
  shapeHeroSymbol: {
    fontSize: 48,
  },
  shapeHeroTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#0D9488',
    marginTop: 4,
  },
  shapeRealPill: {
    backgroundColor: '#CCFBF1',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginTop: 6,
  },
  shapeRealText: {
    color: '#0F766E',
    fontSize: 12,
    fontWeight: '800',
  },
  shapeGridOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 14,
  },
  shapeChoiceCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 2,
    borderColor: '#E2E8F0',
    padding: 12,
    alignItems: 'center',
    elevation: 2,
  },
  shapeChoiceCardSelected: {
    borderColor: '#0D9488',
    backgroundColor: '#F0FDFA',
  },
  shapeChoiceCardCorrect: {
    borderColor: '#22C55E',
    backgroundColor: '#DCFCE7',
  },
  shapeChoiceCardWrong: {
    borderColor: '#EF4444',
    backgroundColor: '#FEE2E2',
  },
  shapeChoiceSymbol: {
    fontSize: 32,
  },
  shapeChoiceName: {
    fontSize: 15,
    fontWeight: '900',
    color: '#1E293B',
    marginTop: 4,
  },
  shapeChoiceExample: {
    fontSize: 10,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 2,
  },

  // 9. Comparison Dual Buttons
  compDualRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 14,
  },
  compDualBtn: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#E2E8F0',
    padding: 18,
    alignItems: 'center',
    elevation: 2,
  },
  compDualBtnSelected: {
    backgroundColor: '#E0F2FE',
    borderColor: '#0284C7',
  },
  compDualEmoji: {
    fontSize: 40,
    marginBottom: 6,
  },
  compDualText: {
    fontSize: 15,
    fontWeight: '900',
    color: '#1E293B',
    textAlign: 'center',
  },

  // 10. Patterns
  patternTrain: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginVertical: 12,
  },
  patternCart: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
  },
  patternCartTarget: {
    backgroundColor: '#FEF3C7',
    borderColor: '#F59E0B',
    borderStyle: 'dashed',
  },
  patternCartEmoji: {
    fontSize: 22,
  },
  patternCartTargetText: {
    fontSize: 22,
    fontWeight: '900',
    color: '#D97706',
  },
  patternOptionEmoji: {
    fontSize: 28,
  },

  // 11. Positions & 12. Time Column
  posChoiceColumn: {
    gap: 10,
    marginTop: 12,
  },
  posChoiceBtn: {
    backgroundColor: '#F8FAFC',
    borderRadius: 18,
    borderWidth: 2,
    borderColor: '#E2E8F0',
    paddingVertical: 14,
    paddingHorizontal: 16,
    elevation: 1,
  },
  posChoiceBtnSelected: {
    backgroundColor: '#EEF2FF',
    borderColor: '#6366F1',
  },
  posChoiceText: {
    fontSize: 16,
    fontWeight: '900',
    color: '#1E293B',
    textAlign: 'center',
  },

  // 13. Money
  shoppingBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
    borderRadius: 18,
    padding: 12,
    borderWidth: 1.5,
    borderColor: '#BBF7D0',
    gap: 12,
  },
  shoppingEmoji: {
    fontSize: 38,
  },
  shoppingTextCol: {
    flex: 1,
  },
  shoppingItemName: {
    fontSize: 16,
    fontWeight: '900',
    color: '#1E293B',
  },
  shoppingPriceText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#16A34A',
    marginTop: 2,
  },
  moneyOptionsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    marginTop: 14,
  },
  moneyOptionBtn: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 2,
    borderColor: '#E2E8F0',
    padding: 12,
    alignItems: 'center',
    elevation: 2,
  },
  moneyOptionBtnSelected: {
    borderColor: '#10AC84',
    backgroundColor: '#E6FFFA',
  },
  coinCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
  },
  coinValueText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
  },
  coinTitleText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#1E293B',
    marginTop: 6,
    textAlign: 'center',
  },

  // Modal Bottom Navigation Bar
  modalBottomNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  modalNavBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#7C3AED',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 14,
  },
  modalNavBtnDisabled: {
    backgroundColor: '#E2E8F0',
  },
  modalNavBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
  },
  modalNavBtnTextDisabled: {
    color: '#94A3B8',
  },
  modalQuestionPill: {
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  modalQuestionPillText: {
    fontSize: 13,
    fontWeight: '900',
    color: '#475569',
  },

  mt16: {
    marginTop: 16,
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