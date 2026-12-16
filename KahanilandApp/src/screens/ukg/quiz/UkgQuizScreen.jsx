// src/screens/ukg/quiz/UkgQuizScreen.jsx

import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Animated,
  StatusBar,
  Vibration,
  Modal,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import SoundHelper from '../../../utils/SoundHelper';
import safeStorage from '../../../utils/storage';
import { useScreenInsets } from '../../../hooks/useScreenInsets';
import { AnimatedPressable, CelebrationConfetti, FadeSlideIn } from '../../../components/AnimatedUI';
import ModernNurseryHeader from '../../../components/ModernNurseryHeader';
import MascotFooterBanner from '../../../components/MascotFooterBanner';

const STORAGE_KEY = '@kahaniland_ukg_quiz_progress';

import { QUIZ_800_QUESTIONS } from './ukgQuizData';

const QUIZ_100_QUESTIONS = QUIZ_800_QUESTIONS;

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

const OPTION_THEMES = [
  { letter: 'A', color: '#FF6B6B', gradient: ['#FF6B6B', '#EE5A24'] },
  { letter: 'B', color: '#10B981', gradient: ['#10B981', '#059669'] },
  { letter: 'C', color: '#3B82F6', gradient: ['#3B82F6', '#2563EB'] },
  { letter: 'D', color: '#F59E0B', gradient: ['#F59E0B', '#D97706'] },
];

const CATEGORY_FILTERS = [
  { id: 'all', label: '🌟 All (800)', startIndex: 0 },
  { id: 'English', label: '🔤 English (100)', startIndex: 0 },
  { id: 'Math', label: '➕ Math (100)', startIndex: 100 },
  { id: 'Animals', label: '🦁 Animals (100)', startIndex: 200 },
  { id: 'Fruits & Food', label: '🍎 Fruits (100)', startIndex: 300 },
  { id: 'Colors', label: '🎨 Colors (100)', startIndex: 400 },
  { id: 'Body & Senses', label: '👀 Body (100)', startIndex: 500 },
  { id: 'Time', label: '⏰ Time (100)', startIndex: 600 },
  { id: 'Community & GK', label: '🌍 GK (100)', startIndex: 700 },
];

export default function UkgQuizScreen({ navigation }) {
  const { statusBarHeight, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const { width } = useWindowDimensions();
  const scale = Math.min(Math.max(width / 375, 0.85), 1.25);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [activeCategory, setActiveCategory] = useState('all');
  const [isSoundOn, setIsSoundOn] = useState(
    SoundHelper.isSoundEnabled ? SoundHelper.isSoundEnabled() : true
  );

  const saveProgress = useCallback(async (updatedIndex, updatedScore) => {
    try {
      await safeStorage.setItem(STORAGE_KEY, {
        currentIndex: updatedIndex,
        score: updatedScore,
        lastUpdated: Date.now(),
      });
    } catch (err) {
      console.warn('Failed to save UKG quiz progress:', err);
    }
  }, []);

  // Load saved progress on mount
  useEffect(() => {
    let isMounted = true;
    const loadSavedProgress = async () => {
      try {
        const raw = await safeStorage.getItem(STORAGE_KEY);
        if (raw && isMounted) {
          const data = typeof raw === 'string' ? JSON.parse(raw) : raw;
          if (data) {
            const savedIndex = typeof data.currentIndex === 'number' ? data.currentIndex : 0;
            const savedScore = typeof data.score === 'number' ? data.score : 0;
            if (savedIndex > 0 && savedIndex < QUIZ_100_QUESTIONS.length) {
              setCurrentIdx(savedIndex);
              setScore(savedScore);
            }
          }
        }
      } catch (err) {
        console.warn('Failed to load UKG quiz progress:', err);
      }
    };
    loadSavedProgress();
    return () => {
      isMounted = false;
    };
  }, []);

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
        SoundHelper.speak('Sound on!');
      } catch (e) {}
    } else {
      try {
        stopAllSpeech();
      } catch (e) {}
    }
  }, [isSoundOn, stopAllSpeech]);

  const pulseAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(1)).current;

  // Breathing pulse for sound pill
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.08, duration: 900, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 900, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulseAnim]);

  const currentQ = useMemo(() => {
    return QUIZ_100_QUESTIONS[currentIdx] || QUIZ_100_QUESTIONS[0];
  }, [currentIdx]);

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

  const speakQuestion = useCallback(() => {
    if (!currentQ) return;
    stopAllSpeech();
    Vibration.vibrate(8);
    SoundHelper.speak(currentQ.question);
  }, [currentQ, stopAllSpeech]);

  const speakHint = useCallback(() => {
    if (!currentQ) return;
    setShowHint(true);
    stopAllSpeech();
    Vibration.vibrate(8);
    SoundHelper.speak(`Hint: ${currentQ.hint}`);
  }, [currentQ, stopAllSpeech]);

  // Handle option selection
  const handleSelectOption = useCallback(
    (idx) => {
      if (showAnswer) return;
      Vibration.vibrate(10);
      stopAllSpeech();
      setSelectedOption(idx);
      setShowAnswer(true);

      const isCorrect = idx === currentQ.correct;
      const optText = currentQ.options[idx];

      if (isCorrect) {
        const nextScore = score + 1;
        setScore(nextScore);
        setStreak((st) => st + 1);
        saveProgress(currentIdx, nextScore);
        SoundHelper.speak(`Awesome! ${optText} is correct! ${currentQ.explanation}`);
      } else {
        setStreak(0);
        saveProgress(currentIdx, score);
        const correctText = currentQ.options[currentQ.correct];
        SoundHelper.speak(`Good try! The correct answer is: ${correctText}. ${currentQ.explanation}`);
      }
    },
    [showAnswer, currentQ, stopAllSpeech, score, currentIdx, saveProgress]
  );

  // Jump to specific question category
  const handleSelectCategory = useCallback(
    (cat) => {
      Vibration.vibrate(8);
      stopAllSpeech();
      setActiveCategory(cat.id);
      setCurrentIdx(cat.startIndex);
      setSelectedOption(null);
      setShowAnswer(false);
      setShowHint(false);

      const targetQ = QUIZ_100_QUESTIONS[cat.startIndex];
      if (targetQ) {
        setTimeout(() => {
          SoundHelper.speak(`Section: ${cat.label}. Question: ${targetQ.question}`);
        }, 200);
      }
    },
    [stopAllSpeech]
  );

  // Previous Question
  const handlePreviousQuestion = useCallback(() => {
    stopAllSpeech();
    Vibration.vibrate(10);
    if (currentIdx > 0) {
      const prevIdx = currentIdx - 1;
      setCurrentIdx(prevIdx);
      setSelectedOption(null);
      setShowAnswer(false);
      setShowHint(false);
      const prevQ = QUIZ_100_QUESTIONS[prevIdx];
      if (prevQ) {
        SoundHelper.speak(prevQ.question);
      }
    }
  }, [currentIdx, stopAllSpeech]);

  // Next Question
  const handleNextQuestion = useCallback(() => {
    stopAllSpeech();
    Vibration.vibrate(8);

    if (currentIdx + 1 < QUIZ_100_QUESTIONS.length) {
      const nextIdx = currentIdx + 1;
      setCurrentIdx(nextIdx);
      saveProgress(nextIdx, score);
      setSelectedOption(null);
      setShowAnswer(false);
      setShowHint(false);

      Animated.sequence([
        Animated.timing(fadeAnim, { toValue: 0.2, duration: 120, useNativeDriver: true }),
        Animated.timing(fadeAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
      ]).start();

      setTimeout(() => {
        SoundHelper.speak(QUIZ_100_QUESTIONS[currentIdx + 1].question);
      }, 300);
    } else {
      setQuizCompleted(true);
      saveProgress(QUIZ_100_QUESTIONS.length, score);
      SoundHelper.speak(
        `Congratulations! You completed all ${QUIZ_100_QUESTIONS.length} questions with ${score} correct answers! Super star!`
      );
    }
  }, [currentIdx, score, fadeAnim, stopAllSpeech, saveProgress]);

  // Restart Quiz
  const restartQuiz = useCallback(() => {
    stopAllSpeech();
    Vibration.vibrate(10);
    safeStorage.removeItem(STORAGE_KEY).catch(() => {});
    setCurrentIdx(0);
    setScore(0);
    setStreak(0);
    setSelectedOption(null);
    setShowAnswer(false);
    setShowHint(false);
    setQuizCompleted(false);
    setActiveCategory('all');
    SoundHelper.speak('Starting new quiz! Question 1: ' + QUIZ_100_QUESTIONS[0].question);
  }, [stopAllSpeech]);

  const progressPercent = Math.round(((currentIdx + 1) / QUIZ_100_QUESTIONS.length) * 100);

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={true} />
      <LinearGradient
        colors={['#ECE4FF', '#F3EEFF', '#EDE6FF']}
        style={styles.background}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
      >
        <View style={styles.ambientCloudTopRight} pointerEvents="none" />
        <View style={styles.ambientCloudTopLeft} pointerEvents="none" />

        {/* Modern Nursery-Style Header */}
        <ModernNurseryHeader
          title="🧠 UKG Quiz Stars"
          subtitle={`Question ${currentIdx + 1} of ${QUIZ_100_QUESTIONS.length} • Fun Challenges!`}
          levelLabel="UKG"
          onBack={() => {
            stopAllSpeech();
            navigation.goBack();
          }}
          rightActions={
            <AnimatedPressable
              style={[styles.headerActionPill, !isSoundOn && styles.headerActionPillOff]}
              onPress={toggleSound}
              activeOpacity={0.8}
              accessibilityLabel={isSoundOn ? 'Mute sound' : 'Unmute sound'}
            >
              <MaterialIcons
                name={isSoundOn ? 'volume-up' : 'volume-off'}
                size={16}
                color={isSoundOn ? '#FFFFFF' : '#FECACA'}
              />
              <Text style={[styles.headerActionPillText, !isSoundOn && { color: '#FECACA' }]}>
                {isSoundOn ? 'Sound' : 'Muted'}
              </Text>
            </AnimatedPressable>
          }
          stats={[
            { icon: '📝', label: `${currentIdx + 1}/${QUIZ_100_QUESTIONS.length} Quiz` },
            { icon: '⭐', label: `${score} Score` },
            { icon: '🎯', label: `${Math.max(0, QUIZ_100_QUESTIONS.length - (currentIdx + 1))} Left` },
          ]}
        />

        {/* Category Jump Filter Chips + Streak (LKG Bar Style) */}
        <View style={styles.lkgLangBarContainer}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryScroll}
          >
            {CATEGORY_FILTERS.map((cat) => {
              const isActive =
                activeCategory === cat.id ||
                (activeCategory === 'all' && currentQ.category === cat.id);

              return (
                <TouchableOpacity
                  key={cat.id}
                  activeOpacity={0.8}
                  onPress={() => handleSelectCategory(cat)}
                  style={[styles.lkgCatChip, isActive && styles.lkgCatChipActive]}
                >
                  <Text
                    style={[styles.lkgCatChipText, isActive && styles.lkgCatChipTextActive]}
                  >
                    {cat.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
          {streak > 1 && (
            <View style={styles.lkgStreakPill}>
              <Text style={styles.lkgStreakText}>🔥 {streak}</Text>
            </View>
          )}
        </View>

        {/* Progress Bar (LKG Style) */}
        <View style={styles.lkgProgressContainer}>
          <View style={styles.lkgProgressInfoRow}>
            <Text style={styles.lkgProgressLabelText}>
              {`${currentQ.categoryIcon || '🎯'} ${currentQ.category.toUpperCase()} • Progress: ${currentIdx + 1} of ${QUIZ_100_QUESTIONS.length}`}
            </Text>
            <Text style={styles.lkgProgressPercentText}>{progressPercent}%</Text>
          </View>
          <View style={styles.lkgProgressTrack}>
            <View style={[styles.lkgProgressFill, { width: `${progressPercent}%` }]} />
          </View>
        </View>

        <ScrollView
          contentContainerStyle={[styles.scrollContent, { paddingBottom: 24 }]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Question Arena Card (LKG Style) */}
          <Animated.View style={[styles.lkgQuestionCard, { opacity: fadeAnim }]}>
            <View style={styles.lkgQuestionHeaderRow}>
              <View style={styles.lkgQBadgePill}>
                <Text style={styles.lkgQBadgeText}>{`Q ${currentIdx + 1}/${QUIZ_100_QUESTIONS.length}`}</Text>
              </View>

              <View style={styles.lkgQuestionMascotBadge}>
                <Text style={styles.lkgQuestionMascotEmoji}>{currentQ.emoji}</Text>
              </View>

              <TouchableOpacity
                style={styles.lkgSoundListenBtn}
                onPress={speakQuestion}
                activeOpacity={0.75}
              >
                <MaterialIcons name="volume-up" size={16} color="#4F46E5" />
                <Text style={styles.lkgSoundListenText}>Listen</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.lkgQuestionMainText}>{currentQ.question}</Text>

            <TouchableOpacity style={styles.lkgHintToggleBtn} onPress={speakHint} activeOpacity={0.75}>
              <Text style={styles.lkgHintToggleText}>
                {showHint ? 'Hide Hint 🙈' : 'Need a Hint? 💡'}
              </Text>
            </TouchableOpacity>

            {showHint && currentQ.hint ? (
              <View style={styles.lkgHintBox}>
                <Text style={styles.lkgHintBoxText}>{currentQ.hint}</Text>
              </View>
            ) : null}
          </Animated.View>

          {/* 2x2 Vibrant Option Tiles (LKG Style) */}
          <View style={styles.lkgOptionsSection}>
            <Text style={styles.lkgPickPromptTitle}>Choose the correct answer 👇</Text>
            <View style={styles.lkgOptions2x2Grid}>
              {currentQ.options.map((opt, idx) => {
                const isSelected = selectedOption === idx;
                const isCorrectAnswer = idx === currentQ.correct;
                const theme = OPTION_THEMES[idx % OPTION_THEMES.length];

                let gradColors = ['#F8FAFC', '#FFFFFF'];
                let borderColor = '#E2E8F0';
                let textColor = '#0F172A';

                if (showAnswer) {
                  if (isCorrectAnswer) {
                    gradColors = ['#D1FAE5', '#A7F3D0'];
                    borderColor = '#10B981';
                    textColor = '#065F46';
                  } else if (isSelected) {
                    gradColors = ['#FFE4E6', '#FECDD3'];
                    borderColor = '#F43F5E';
                    textColor = '#9F1239';
                  } else {
                    gradColors = ['#F8FAFC', '#F1F5F9'];
                    borderColor = '#E2E8F0';
                    textColor = '#94A3B8';
                  }
                } else if (isSelected) {
                  gradColors = ['#EEF2FF', '#E0E7FF'];
                  borderColor = '#4F46E5';
                }

                return (
                  <TouchableOpacity
                    key={idx}
                    style={[styles.lkgOptionTileWrapper, { shadowColor: theme.color }]}
                    onPress={() => handleSelectOption(idx)}
                    disabled={showAnswer}
                    activeOpacity={0.85}
                  >
                    <LinearGradient
                      colors={gradColors}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={[styles.lkgOptionGradient, { borderColor }]}
                    >
                      <View style={styles.lkgOptionTopRow}>
                        <View style={[styles.lkgOptionIndexBadge, { backgroundColor: theme.color }]}>
                          <Text style={styles.lkgOptionIndexText}>{OPTION_LETTERS[idx]}</Text>
                        </View>
                        {showAnswer && isCorrectAnswer && (
                          <View style={styles.lkgBadgeCorrectCircle}>
                            <Text style={styles.lkgBadgeStatusText}>✓</Text>
                          </View>
                        )}
                        {showAnswer && isSelected && !isCorrectAnswer && (
                          <View style={styles.lkgBadgeWrongCircle}>
                            <Text style={styles.lkgBadgeStatusText}>✕</Text>
                          </View>
                        )}
                      </View>
                      <Text
                        style={[styles.lkgOptionLabelText, { color: textColor }]}
                        numberOfLines={3}
                        adjustsFontSizeToFit
                        minimumFontScale={0.75}
                      >
                        {opt}
                      </Text>
                    </LinearGradient>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Explanation Banner when answered */}
          {showAnswer && (
            <View
              style={[
                styles.feedbackBanner,
                selectedOption === currentQ.correct
                  ? styles.feedbackBannerCorrect
                  : styles.feedbackBannerWrong,
              ]}
            >
              <View style={styles.feedbackBannerHeader}>
                <Text style={styles.feedbackBannerTitle}>
                  {selectedOption === currentQ.correct ? '🌟 SUPER STAR!' : '💡 KEEP LEARNING!'}
                </Text>
                <TouchableOpacity
                  style={styles.feedbackListenBtn}
                  onPress={() => {
                    stopAllSpeech();
                    SoundHelper.speak(currentQ.explanation);
                  }}
                  activeOpacity={0.8}
                >
                  <MaterialIcons name="volume-up" size={18} color="#FFFFFF" />
                  <Text style={styles.feedbackListenBtnText}>Explain</Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.feedbackExplanationText}>{currentQ.explanation}</Text>
            </View>
          )}

          {/* LKG-Matched Bottom Navigation Row */}
          <View style={styles.lkgBottomNavRow}>
            <TouchableOpacity
              style={[styles.lkgNavBackBtn, currentIdx === 0 && styles.lkgNavBtnDisabled]}
              onPress={handlePreviousQuestion}
              disabled={currentIdx === 0}
              activeOpacity={0.75}
            >
              <MaterialIcons name="chevron-left" size={18} color={currentIdx === 0 ? '#94A3B8' : '#4F46E5'} />
              <Text style={[styles.lkgNavBackBtnText, currentIdx === 0 && { color: '#94A3B8' }]}>Back</Text>
            </TouchableOpacity>

            <View style={styles.lkgDotsTracker}>
              {Array.from({ length: 5 }, (_, dIdx) => {
                const start = Math.max(0, Math.min(QUIZ_100_QUESTIONS.length - 5, currentIdx - 2));
                const qNum = start + dIdx;
                const isCur = qNum === currentIdx;
                return (
                  <View key={qNum} style={[styles.lkgDotIndicator, isCur && styles.lkgDotIndicatorCurrent]}>
                    <Text style={[styles.lkgDotIndicatorText, isCur && { color: '#FFFFFF' }]}>{qNum + 1}</Text>
                  </View>
                );
              })}
            </View>

            <TouchableOpacity
              style={styles.lkgNavNextBtn}
              onPress={handleNextQuestion}
              activeOpacity={0.85}
            >
              <LinearGradient
                colors={
                  currentIdx + 1 >= QUIZ_100_QUESTIONS.length
                    ? ['#F59E0B', '#D97706']
                    : showAnswer
                    ? ['#10B981', '#059669']
                    : ['#4F46E5', '#6366F1']
                }
                style={styles.lkgNavNextGrad}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Text style={styles.lkgNavNextBtnText} numberOfLines={1}>
                  {currentIdx + 1 < QUIZ_100_QUESTIONS.length ? 'Next ➔' : 'Finish 🏆'}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>

          <MascotFooterBanner
            prefix="Play "
            keyword="Quiz"
            subtitle="with Fun!"
            rightEmoji="🧠"
            style={{ marginTop: 14, marginBottom: 8 }}
          />
        </ScrollView>

        {/* Quiz Completed Celebration Modal */}
        <Modal transparent visible={quizCompleted} animationType="fade" onRequestClose={restartQuiz}>
          <View style={styles.modalOverlay}>
            <FadeSlideIn offsetY={18} initialScale={0.9} duration={320}>
            <View style={styles.celebrationCard}>
              <LinearGradient
                colors={['#059669', '#10B981', '#14B8A6']}
                style={styles.celebrationGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <TouchableOpacity
                  style={styles.modalCloseButton}
                  onPress={restartQuiz}
                  activeOpacity={0.8}
                >
                  <MaterialIcons name="close" size={24} color="#FFFFFF" />
                </TouchableOpacity>

                <Text style={styles.celebrationTrophy}>🏆</Text>
                <Text style={styles.celebrationTitle}>{QUIZ_100_QUESTIONS.length} Questions Completed!</Text>
                <Text style={styles.celebrationSubtitle}>
                  {score / QUIZ_100_QUESTIONS.length >= 0.8
                    ? '🌟 Outstanding Genius! UKG Champion!'
                    : score / QUIZ_100_QUESTIONS.length >= 0.5
                    ? '⭐ Brilliant Super Star!'
                    : '👏 Great Effort! Keep Practicing!'}
                </Text>

                <View style={styles.scoreResultBadge}>
                  <Text style={styles.scoreResultText}>Your Score: {score} / {QUIZ_100_QUESTIONS.length}</Text>
                  <Text style={styles.scorePercentText}>
                    {Math.round((score / QUIZ_100_QUESTIONS.length) * 100)}% Accuracy
                  </Text>
                </View>

                <TouchableOpacity
                  style={styles.playAgainModalBtn}
                  onPress={restartQuiz}
                  activeOpacity={0.85}
                >
                  <MaterialIcons name="refresh" size={22} color="#FFFFFF" />
                  <Text style={styles.playAgainModalBtnText}>Play Again 🚀</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.exitModalBtn}
                  onPress={() => {
                    stopAllSpeech();
                    navigation.goBack();
                  }}
                  activeOpacity={0.85}
                >
                  <Text style={styles.exitModalBtnText}>Back to UKG Home 🏠</Text>
                </TouchableOpacity>
              </LinearGradient>
            </View>
            </FadeSlideIn>
            <CelebrationConfetti active={quizCompleted} />
          </View>
        </Modal>
      </LinearGradient>
    </SafeAreaView>
  );
}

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
  container: { flex: 1, backgroundColor: '#ECE4FF' },
  background: { flex: 1 },
  header: {
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    elevation: 8,
    shadowColor: '#059669',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    justifyContent: 'space-between',
    zIndex: 10,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  backButton: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.45)',
  },
  headerCenter: { flex: 1, marginHorizontal: 10 },
  headerTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  headerLevelPill: {
    backgroundColor: '#FEF08A',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  headerLevelPillText: {
    color: '#854D0E',
    fontSize: 11,
    fontWeight: '900',
  },
  headerTitle: {
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  headerSubtitle: {
    color: '#D1FAE5',
    fontWeight: '600',
    marginTop: 2,
  },
  soundPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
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
    backgroundColor: 'rgba(0,0,0,0.14)',
    borderRadius: 16,
    paddingVertical: 7,
    marginTop: 12,
  },
  headerStatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  headerStatIcon: {
    fontSize: 14,
  },
  headerStatText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  headerStatDivider: {
    width: 1,
    height: 14,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },

  // Category Filter Chips
  categoryFilterContainer: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    zIndex: 9,
    elevation: 2,
  },
  categoryScroll: {
    paddingHorizontal: 14,
    gap: 8,
  },
  categoryChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  categoryChipActive: {
    backgroundColor: '#059669',
    borderColor: '#047857',
  },
  categoryChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748B',
  },
  categoryChipTextActive: {
    color: '#FFFFFF',
  },

  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 40,
  },

  // Progress Bar
  progressContainer: {
    marginBottom: 12,
  },
  progressTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  categoryTagPill: {
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#C7D2FE',
  },
  categoryTagText: {
    color: '#4F46E5',
    fontSize: 11,
    fontWeight: '900',
  },
  progressCounterText: {
    color: '#64748B',
    fontSize: 12,
    fontWeight: '800',
  },
  progressBarTrack: {
    height: 8,
    backgroundColor: '#E2E8F0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#10B981',
    borderRadius: 4,
  },

  // Question Card
  questionCardWrapper: {
    marginBottom: 14,
  },
  questionCard: {
    borderRadius: 24,
    padding: 18,
    elevation: 4,
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
  },
  questionCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  questionMascotCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  speakerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.22)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  speakerBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  questionText: {
    fontSize: 19,
    fontWeight: '900',
    color: '#FFFFFF',
    lineHeight: 27,
    marginVertical: 4,
  },
  hintBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 7,
    marginTop: 10,
    alignSelf: 'flex-start',
  },
  hintBtnText: {
    color: '#FEF08A',
    fontSize: 12,
    fontWeight: '800',
  },

  // Options List
  optionsList: {
    gap: 10,
    marginBottom: 16,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    borderWidth: 2,
    paddingVertical: 14,
    paddingHorizontal: 14,
    elevation: 2,
    shadowColor: '#64748B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  optionCardCorrect: {
    borderColor: '#22C55E',
    backgroundColor: '#DCFCE7',
  },
  optionCardWrong: {
    borderColor: '#EF4444',
    backgroundColor: '#FEE2E2',
  },
  letterPill: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  letterPillText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
  },
  optionText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '800',
    color: '#1E293B',
  },
  optionTextCorrect: {
    color: '#15803D',
  },
  optionTextWrong: {
    color: '#B91C1C',
  },
  checkIcon: {
    marginLeft: 8,
  },

  // Feedback Bottom Banner
  feedbackBanner: {
    borderRadius: 22,
    padding: 16,
    borderWidth: 2,
    marginTop: 6,
    elevation: 3,
  },
  feedbackBannerCorrect: {
    backgroundColor: '#F0FDF4',
    borderColor: '#86EFAC',
  },
  feedbackBannerWrong: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
  },
  feedbackBannerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  feedbackBannerTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: '#166534',
  },
  feedbackListenBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#059669',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  feedbackListenBtnText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  feedbackExplanationText: {
    fontSize: 13,
    color: '#334155',
    lineHeight: 18,
    marginBottom: 12,
    fontWeight: '600',
  },
  feedbackActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  feedbackPrevBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#E2E8F0',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  feedbackPrevBtnText: {
    color: '#334155',
    fontSize: 13,
    fontWeight: '800',
  },
  feedbackNextBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#10B981',
    borderRadius: 14,
    paddingVertical: 12,
    elevation: 3,
  },
  feedbackNextBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
  },

  // Celebration Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  celebrationCard: {
    width: '100%',
    maxWidth: 380,
    borderRadius: 32,
    overflow: 'hidden',
    elevation: 10,
  },
  celebrationGradient: {
    padding: 24,
    alignItems: 'center',
    position: 'relative',
  },
  modalCloseButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  celebrationTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  celebrationSubtitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#D1FAE5',
    textAlign: 'center',
    marginTop: 4,
  },
  scoreResultBadge: {
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 10,
    marginVertical: 16,
    alignItems: 'center',
  },
  scoreResultText: {
    fontSize: 22,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  scorePercentText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FEF08A',
    marginTop: 2,
  },
  playAgainModalBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#F59E0B',
    borderRadius: 16,
    paddingVertical: 13,
    width: '100%',
    elevation: 3,
    marginBottom: 10,
  },
  playAgainModalBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
  },
  exitModalBtn: {
    paddingVertical: 10,
    width: '100%',
    alignItems: 'center',
  },
  exitModalBtnText: {
    color: '#E2E8F0',
    fontSize: 14,
    fontWeight: '800',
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
  // LKG-Matched Quiz Styles
  lkgHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    elevation: 5,
    shadowColor: '#4338CA',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
  },
  lkgHeaderBackBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.2,
    borderColor: 'rgba(255, 255, 255, 0.38)',
  },
  lkgHeaderCenter: {
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 8,
  },
  lkgHeaderTitleBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    paddingHorizontal: 12,
    paddingVertical: 3,
    borderRadius: 16,
    borderWidth: 1.2,
    borderColor: 'rgba(255, 255, 255, 0.35)',
  },
  lkgHeaderTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  lkgHeaderSub: {
    fontSize: 11.5,
    color: '#E0E7FF',
    fontWeight: '700',
    marginTop: 3,
  },
  lkgHeaderRightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  lkgHeaderScorePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#FDE68A',
    gap: 3,
  },
  lkgHeaderScoreIcon: { fontSize: 12 },
  lkgHeaderScoreText: {
    color: '#92400E',
    fontSize: 13,
    fontWeight: '900',
  },
  lkgHeaderSoundBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.2,
    borderColor: 'rgba(255, 255, 255, 0.38)',
  },
  lkgLangBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    gap: 8,
  },
  lkgCatChip: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 12,
    paddingVertical: 5.5,
    borderRadius: 14,
    marginRight: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  lkgCatChipActive: {
    backgroundColor: '#4F46E5',
    borderColor: '#4F46E5',
  },
  lkgCatChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },
  lkgCatChipTextActive: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  lkgStreakPill: {
    backgroundColor: '#FFEDD5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FED7AA',
  },
  lkgStreakText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#EA580C',
  },
  lkgProgressContainer: {
    paddingHorizontal: 16,
    paddingTop: 9,
    paddingBottom: 8,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  lkgProgressInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  lkgProgressLabelText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },
  lkgProgressPercentText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#10B981',
  },
  lkgProgressTrack: {
    width: '100%',
    height: 8,
    backgroundColor: '#E2E8F0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  lkgProgressFill: {
    height: '100%',
    backgroundColor: '#10B981',
    borderRadius: 4,
  },
  lkgQuestionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 16,
    borderWidth: 1.5,
    borderColor: '#E0E7FF',
    elevation: 4,
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    marginBottom: 14,
  },
  lkgQuestionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  lkgQBadgePill: {
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#C7D2FE',
  },
  lkgQBadgeText: {
    color: '#4338CA',
    fontSize: 12,
    fontWeight: '800',
  },
  lkgQuestionMascotBadge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  lkgQuestionMascotEmoji: { fontSize: 27 },
  lkgSoundListenBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 14,
    gap: 4,
    borderWidth: 1,
    borderColor: '#C7D2FE',
  },
  lkgSoundListenText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#4F46E5',
  },
  lkgQuestionMainText: {
    fontSize: 19.5,
    fontWeight: '800',
    color: '#0F172A',
    lineHeight: 27,
    textAlign: 'center',
    marginVertical: 4,
  },
  lkgHintToggleBtn: {
    alignSelf: 'center',
    marginTop: 10,
    paddingVertical: 4,
    paddingHorizontal: 12,
    backgroundColor: '#FFFBEB',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  lkgHintToggleText: {
    fontSize: 12.5,
    color: '#D97706',
    fontWeight: '800',
  },
  lkgHintBox: {
    backgroundColor: '#FFFDF0',
    padding: 11,
    borderRadius: 14,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  lkgHintBoxText: {
    fontSize: 13,
    color: '#92400E',
    fontWeight: '600',
    textAlign: 'center',
  },
  lkgOptionsSection: {
    marginBottom: 14,
  },
  lkgPickPromptTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#475569',
    marginBottom: 8,
  },
  lkgOptions2x2Grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 10,
  },
  lkgOptionTileWrapper: {
    width: '48.3%',
    borderRadius: 20,
    elevation: 3,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 5,
  },
  lkgOptionGradient: {
    padding: 12,
    minHeight: 104,
    justifyContent: 'space-between',
    borderRadius: 20,
    borderWidth: 1.8,
  },
  lkgOptionTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  lkgOptionIndexBadge: {
    width: 27,
    height: 27,
    borderRadius: 13.5,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.75)',
  },
  lkgOptionIndexText: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 13,
  },
  lkgBadgeCorrectCircle: {
    width: 25,
    height: 25,
    borderRadius: 12.5,
    backgroundColor: '#10B981',
    justifyContent: 'center',
    alignItems: 'center',
  },
  lkgBadgeWrongCircle: {
    width: 25,
    height: 25,
    borderRadius: 12.5,
    backgroundColor: '#EF4444',
    justifyContent: 'center',
    alignItems: 'center',
  },
  lkgBadgeStatusText: {
    fontSize: 13,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  lkgOptionLabelText: {
    fontSize: 15,
    fontWeight: '800',
    lineHeight: 21,
  },
  lkgBottomNavRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 6,
  },
  lkgNavBackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EEF2FF',
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#C7D2FE',
    minWidth: 74,
  },
  lkgNavBtnDisabled: {
    backgroundColor: '#F8FAFC',
    borderColor: '#E2E8F0',
    opacity: 0.55,
  },
  lkgNavBackBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#4F46E5',
  },
  lkgDotsTracker: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  lkgDotIndicator: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  lkgDotIndicatorCurrent: {
    backgroundColor: '#4F46E5',
    borderColor: '#3730A3',
  },
  lkgDotIndicatorText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#64748B',
  },
  lkgNavNextBtn: {
    flex: 1,
    maxWidth: 135,
    borderRadius: 18,
    overflow: 'hidden',
    elevation: 3,
  },
  lkgNavNextGrad: {
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});