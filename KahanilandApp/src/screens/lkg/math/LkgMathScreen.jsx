// src/screens/lkg/math/LkgMathScreen.jsx
/* eslint-disable react-native/no-inline-styles */

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Vibration,
  StatusBar,
  useWindowDimensions,
  BackHandler,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import SoundHelper from '../../../utils/SoundHelper';
import { useScreenInsets } from '../../../hooks/useScreenInsets';
import classProgressService from '../../../services/classProgressService';
import ModernNurseryHeader from '../../../components/ModernNurseryHeader';
import MascotFooterBanner from '../../../components/MascotFooterBanner';
import {
  AnimatedPressable,
  CelebrationConfetti,
  FadeSlideIn,
  FloatingView,
} from '../../../components/AnimatedUI';

import {
  TOPICS,
  NUMBERS_100,
  NUMBERS_QUIZ_100,
  BEFORE_AFTER_100,
  MISSING_NUMBERS_100,
  ADDITION_100,
  SUBTRACTION_100,
  TABLES_DATA,
  TABLES_100,
  TABLE_1_100,
  TABLE_2_100,
  SHAPES_100,
  COMPARISONS_100,
  PATTERNS_100,
  POSITIONS_100,
  TIME_100,
  MONEY_100,
} from './lkgMathData';

// Backward-compatible aliases
const NUMBERS_50 = NUMBERS_100;
const NUMBERS_QUIZ_50 = NUMBERS_QUIZ_100;
const BEFORE_AFTER_50 = BEFORE_AFTER_100;
const MISSING_NUMBERS_50 = MISSING_NUMBERS_100;
const ADDITION_50 = ADDITION_100;
const SUBTRACTION_50 = SUBTRACTION_100;
const TABLES_50 = TABLES_100;
const TABLE_1_50 = TABLE_1_100;
const TABLE_2_50 = TABLE_2_100;
const SHAPES_50 = SHAPES_100;
const COMPARISONS_50 = COMPARISONS_100;
const PATTERNS_50 = PATTERNS_100;
const POSITIONS_50 = POSITIONS_100;
const TIME_50 = TIME_100;
const MONEY_50 = MONEY_100;

// ============================================================
// MEMOIZED TOPIC CARD (HOME SCREEN 2-COLUMN GRID)
// ============================================================
const TopicCard = React.memo(({ item, index = 0, isTablet, onPress }) => (
  <FadeSlideIn
    delay={index * 40}
    offsetY={14}
    style={[styles.topicCardWrapper, isTablet && styles.topicCardWrapperTablet]}
  >
    <AnimatedPressable
      activeOpacity={0.88}
      scaleTo={0.94}
      onPress={() => onPress(item)}
    >
      <View style={styles.topicCard3DShadow}>
      <LinearGradient
        colors={item.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.topicCard}
      >
        {/* Playful Floating Glass Bubble Accents */}
        <View style={styles.cardBubbleTop} />
        <View style={styles.cardBubbleBottom} />
        <View style={styles.cardSparkleStar}>
          <Text style={styles.cardSparkleStarText}>✨</Text>
        </View>

        {/* 100-Item Shiny Star Pill */}
        <View style={styles.topicBadgePill}>
          <Text style={styles.topicBadgeText}>⭐ {item.countBadge || '100 Games'}</Text>
        </View>

        {/* Floating Glossy White Emoji Mascot Bubble with Mini Star */}
        <View style={styles.topicCardEmojiContainer}>
          <Text style={styles.topicCardEmoji}>{item.emoji}</Text>
          <View style={styles.emojiMiniBadge}>
            <Text style={styles.emojiMiniBadgeText}>🌟</Text>
          </View>
        </View>

        {/* Title & Subtitle in High-Contrast Friendly Styling */}
        <View style={styles.topicCardTextCol}>
          <Text style={styles.topicCardTitle} numberOfLines={1}>{item.title}</Text>
          <Text style={styles.topicCardSubtitle} numberOfLines={1}>{item.subtitle}</Text>
        </View>

        {/* Cute Chunky 3D Play Now Action Capsule */}
        <View style={styles.topicCardPlayPill}>
          <Text style={[styles.topicCardPlayText, { color: item.color || '#FF6B6B' }]}>
            PLAY NOW ▶
          </Text>
        </View>
      </LinearGradient>
    </View>
    </AnimatedPressable>
  </FadeSlideIn>
));

export default function LkgMathScreen({ navigation }) {
  const { statusBarHeight, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;

  // Selected topic: null shows LKG Math Home (topics menu)
  const [currentTopic, setCurrentTopic] = useState(null);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Unified State for 50-item Questions & Selection across all topics
  const [questionIdx, setQuestionIdx] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [numExplorerVal, setNumExplorerVal] = useState(1);
  const [selectedTable, setSelectedTable] = useState(1);

  // Popup Modal State for Result Evaluation
  const [popupState, setPopupState] = useState({
    visible: false,
    isCorrect: false,
    title: '',
    message: '',
    emoji: '🎉',
    onAction: null,
  });

  // Audio Speech Helper
  const playVoice = useCallback((text) => {
    if (soundEnabled && text) {
      try {
        SoundHelper.speak(text);
      } catch (_) {}
    }
  }, [soundEnabled]);

  const triggerHaptic = useCallback(() => {
    try {
      Vibration.vibrate(35);
    } catch (_) {}
  }, []);

  const handleTopicPress = useCallback((item) => {
    triggerHaptic();
    setCurrentTopic(item.id);
    setQuestionIdx(0);
    setSelectedAnswer(null);
    const topicId = item?.id || item?.title;
    if (topicId) {
      classProgressService
        .completeTopic('lkg', 'maths', String(topicId))
        .catch(() => {});
    }
    if (item.id === 'tables' || item.id === 'table_1') {
      setSelectedTable(1);
    } else if (item.id === 'table_2') {
      setSelectedTable(2);
    }
    playVoice(item.title);
  }, [triggerHaptic, playVoice]);

  const handleBackToTopics = useCallback(() => {
    triggerHaptic();
    setCurrentTopic(null);
    setQuestionIdx(0);
    setSelectedAnswer(null);
  }, [triggerHaptic]);

  const handlePrevQuestion = useCallback(() => {
    triggerHaptic();
    setQuestionIdx((prev) => Math.max(0, prev - 1));
    setSelectedAnswer(null);
  }, [triggerHaptic]);

  const handleNextQuestion = useCallback(() => {
    triggerHaptic();
    setQuestionIdx((prev) => Math.min(99, prev + 1));
    setSelectedAnswer(null);
  }, [triggerHaptic]);

  // Android Back Button Navigation
  useEffect(() => {
    const onBackPress = () => {
      if (currentTopic !== null) {
        triggerHaptic();
        setCurrentTopic(null);
        setQuestionIdx(0);
        setSelectedAnswer(null);
        return true;
      }
      return false;
    };

    const backSub = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => backSub.remove();
  }, [currentTopic, triggerHaptic]);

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

  // Evaluation Helper with Cheerful Popup
  const evaluateAnswer = useCallback((isCorrect, onNextCallback) => {
    triggerHaptic();

    if (isCorrect) {
      playVoice('Super job! That is correct, well done!');
    } else {
      playVoice('Good try, sweetie! Let us try once more!');
    }

    setTimeout(() => {
      setPopupState({
        visible: true,
        isCorrect,
        title: isCorrect ? 'Super Job! 🎉' : 'Try Again! 💡',
        message: isCorrect ? 'Your answer is correct! Keep going!' : 'Look carefully and try once more.',
        emoji: isCorrect ? '🌟' : '🤔',
        onAction: onNextCallback,
      });
    }, 350);
  }, [playVoice, triggerHaptic]);

  // ============================================================
  // TOP BAR (HEADER)
  // ============================================================
  const renderHeader = () => (
    <ModernNurseryHeader
      title="🧮 LKG Math"
      subtitle="100 Fun Activities Per Topic!"
      levelLabel="LKG"
      onBack={() => {
        triggerHaptic();
        if (currentTopic !== null) {
          handleBackToTopics();
        } else {
          navigation.goBack();
        }
      }}
      rightActions={
        <AnimatedPressable
          style={[styles.headerActionPill, !soundEnabled && styles.headerActionPillOff]}
          onPress={() => {
            triggerHaptic();
            if (soundEnabled) {
              try {
                SoundHelper.stop();
              } catch (_) {}
            }
            setSoundEnabled((prev) => !prev);
          }}
          activeOpacity={0.8}
          accessibilityLabel={soundEnabled ? 'Mute sound' : 'Unmute sound'}
        >
          <Icon
            name={soundEnabled ? 'volume-high' : 'volume-mute'}
            size={16}
            color={soundEnabled ? '#FFFFFF' : '#FECACA'}
          />
          <Text style={[styles.headerActionPillText, !soundEnabled && { color: '#FECACA' }]}>
            {soundEnabled ? 'Sound' : 'Muted'}
          </Text>
        </AnimatedPressable>
      }
      stats={[
        { icon: '🔢', label: `${TOPICS.length} Topics` },
        { icon: '🎯', label: '100 Games Each' },
        { icon: '🔊', label: soundEnabled ? 'Sound On' : 'Muted' },
      ]}
    />
  );

  // ============================================================
  // SECTION TOP BAR
  // ============================================================
  const renderSectionTopBar = (title, emoji, audioPrompt) => (
    <View style={styles.sectionTopBar}>
      <TouchableOpacity
        style={styles.sectionBackBtn}
        onPress={handleBackToTopics}
        activeOpacity={0.8}
      >
        <LinearGradient
          colors={['#FF6B6B', '#EE5253']}
          style={styles.sectionBackBtnGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Icon name="arrow-back" size={18} color="#FFFFFF" />
          <Text style={styles.sectionBackBtnText}>Back</Text>
        </LinearGradient>
      </TouchableOpacity>

      <View style={styles.sectionHeaderCenter}>
        <Text style={styles.sectionTopTitle}>{emoji} {title}</Text>
      </View>

      <TouchableOpacity
        style={styles.speakerBtn}
        onPress={() => playVoice(audioPrompt || title)}
        activeOpacity={0.8}
      >
        <LinearGradient
          colors={['#6C5CE7', '#5742DE']}
          style={styles.speakerBtnGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Icon name="volume-medium" size={20} color="#FFFFFF" />
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );

  // ============================================================
  // QUESTION NAVIGATOR WITH 50 PROGRESS BAR & PREV/NEXT BUTTONS
  // ============================================================
  const renderNavigatorBar = (currentIdx, total, topicColor = '#45B7D1') => {
    const isFirst = currentIdx === 0;
    const isLast = currentIdx === total - 1;
    const progressPercent = Math.min(100, Math.round(((currentIdx + 1) / total) * 100));

    return (
      <View style={styles.navigatorCard}>
        <TouchableOpacity
          style={[styles.navStepBtn, isFirst && styles.navStepBtnDisabled]}
          disabled={isFirst}
          onPress={handlePrevQuestion}
          activeOpacity={0.75}
        >
          <Icon name="chevron-back" size={20} color={isFirst ? '#CBD5E1' : '#1E293B'} />
          <Text style={[styles.navStepBtnText, isFirst && styles.navStepBtnTextDisabled]}>Prev</Text>
        </TouchableOpacity>

        <View style={styles.navCenterBox}>
          <View style={[styles.navCounterPill, { backgroundColor: topicColor }]}>
            <Text style={styles.navCounterPillText}>
              ⭐ Question {currentIdx + 1} of {total}
            </Text>
          </View>
          <View style={styles.progressBarTrack}>
            <View
              style={[
                styles.progressBarFill,
                { width: `${progressPercent}%`, backgroundColor: topicColor },
              ]}
            />
          </View>
        </View>

        <TouchableOpacity
          style={[styles.navStepBtn, isLast && styles.navStepBtnDisabled]}
          disabled={isLast}
          onPress={handleNextQuestion}
          activeOpacity={0.75}
        >
          <Text style={[styles.navStepBtnText, isLast && styles.navStepBtnTextDisabled]}>Next</Text>
          <Icon name="chevron-forward" size={20} color={isLast ? '#CBD5E1' : '#1E293B'} />
        </TouchableOpacity>
      </View>
    );
  };

  // ============================================================
  // CHILD-FRIENDLY RESULT POPUP MODAL
  // ============================================================
  const renderPopupModal = () => {
    if (!popupState.visible) return null;

    return (
      <View style={styles.modalBackdrop}>
        <View
          style={[
            styles.popupCard,
            popupState.isCorrect ? styles.popupCardCorrect : styles.popupCardWrong,
          ]}
        >
          <Text style={styles.popupEmoji}>{popupState.emoji}</Text>
          <Text style={styles.popupTitle}>{popupState.title}</Text>
          <Text style={styles.popupMessage}>{popupState.message}</Text>

          <TouchableOpacity
            style={[
              styles.popupActionBtn,
              popupState.isCorrect ? styles.popupBtnCorrect : styles.popupBtnWrong,
            ]}
            activeOpacity={0.85}
            onPress={() => {
              triggerHaptic();
              const action = popupState.onAction;
              setPopupState((prev) => ({ ...prev, visible: false }));
              if (action) action();
            }}
          >
            <Text style={styles.popupActionBtnText}>
              {popupState.isCorrect ? 'Next Question ➡️' : 'Try Again 🔄'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  // ============================================================
  // 1. NUMBERS 1–100 SCREEN (EXPLORER 1-100 & 100 QUIZ ITEMS)
  // ============================================================
  const renderNumbersScreen = () => {
    const currentNumData = NUMBERS_50[numExplorerVal - 1] || NUMBERS_50[0];
    const quizItem = NUMBERS_QUIZ_50[questionIdx];

    return (
      <View style={styles.screenInner}>
        {renderSectionTopBar('Numbers 1–100', '🔢', 'Count and explore numbers 1 to 100!')}

        {/* Explorer 1 to 100 Card */}
        <View style={styles.cardBox}>
          <View style={styles.cardTopTitleRow}>
            <Text style={styles.cardHeaderSmall}>👉 Tap & Explore Numbers 1 to 100</Text>
            <TouchableOpacity
              style={styles.soundMiniBtn}
              onPress={() => playVoice(`Number ${currentNumData.num}, ${currentNumData.word}`)}
              activeOpacity={0.7}
            >
              <Icon name="volume-high" size={18} color="#FF4757" />
            </TouchableOpacity>
          </View>

          <View style={styles.stepperContainer}>
            <TouchableOpacity
              style={[styles.stepBtn, numExplorerVal <= 1 && styles.stepBtnDisabled]}
              disabled={numExplorerVal <= 1}
              onPress={() => {
                triggerHaptic();
                if (numExplorerVal > 1) {
                  const next = numExplorerVal - 1;
                  setNumExplorerVal(next);
                  playVoice(`Number ${next}`);
                }
              }}
            >
              <Icon name="remove" size={26} color="#FFFFFF" />
            </TouchableOpacity>

            <View style={styles.giantNumberBadge}>
              <Text style={styles.giantNumberText}>{numExplorerVal}</Text>
              <Text style={styles.giantNumberWord}>{currentNumData.word}</Text>
            </View>

            <TouchableOpacity
              style={[styles.stepBtn, numExplorerVal >= 100 && styles.stepBtnDisabled]}
              disabled={numExplorerVal >= 100}
              onPress={() => {
                triggerHaptic();
                if (numExplorerVal < 100) {
                  const next = numExplorerVal + 1;
                  setNumExplorerVal(next);
                  playVoice(`Number ${next}`);
                }
              }}
            >
              <Icon name="add" size={26} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          {/* Visual Objects Grid */}
          <View style={styles.visualObjectsGrid}>
            {Array.from({ length: Math.min(numExplorerVal, 20) }).map((_, i) => (
              <Text key={i} style={styles.visualAppleEmoji}>{currentNumData.emoji}</Text>
            ))}
          </View>
          <Text style={styles.countDescriptionText}>
            {numExplorerVal} {currentNumData.word} {currentNumData.emoji}
            {numExplorerVal > 20 ? ' (Showing 20 cute objects)' : ''}
          </Text>
        </View>

        {/* 100 Counting Quiz Questions Card */}
        <View style={[styles.cardBox, styles.mt16]}>
          <Text style={styles.cardHeaderSmall}>🎮 Counting Quiz (100 Questions)</Text>

          {renderNavigatorBar(questionIdx, 100, '#FF4757')}

          <View style={styles.quizObjectStage}>
            {Array.from({ length: quizItem.count }).map((_, i) => (
              <Text key={i} style={styles.quizStageEmoji}>{quizItem.emoji}</Text>
            ))}
          </View>

          <Text style={styles.quizPromptText}>{quizItem.prompt}</Text>

          {/* Large Visible Answer Display */}
          <View style={styles.largeAnswerBox}>
            <Text style={selectedAnswer !== null ? styles.largeAnswerText : styles.largeAnswerPlaceholder}>
              {selectedAnswer !== null ? selectedAnswer : '?'}
            </Text>
          </View>

          {/* Choice Buttons */}
          <View style={styles.choiceRow}>
            {quizItem.options.map((opt) => (
              <TouchableOpacity
                key={opt}
                style={[styles.choiceButton, selectedAnswer === opt && styles.choiceButtonSelected]}
                activeOpacity={0.8}
                onPress={() => {
                  triggerHaptic();
                  setSelectedAnswer(opt);
                }}
              >
                <Text style={[styles.choiceButtonText, selectedAnswer === opt && styles.choiceTextSelected]}>
                  {opt}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Check Answer Button */}
          <TouchableOpacity
            style={[styles.checkAnswerBtn, selectedAnswer === null && styles.checkBtnDisabled]}
            disabled={selectedAnswer === null}
            activeOpacity={0.85}
            onPress={() => {
              const isOk = selectedAnswer === quizItem.answer;
              evaluateAnswer(isOk, () => {
                if (isOk) {
                  setQuestionIdx((prev) => (prev + 1) % 100);
                  setSelectedAnswer(null);
                }
              });
            }}
          >
            <Text style={styles.checkAnswerBtnText}>Check Answer ✅</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  // ============================================================
  // 2. BEFORE & AFTER NUMBERS (50 QUESTIONS)
  // ============================================================
  const renderBeforeAfterScreen = () => {
    const q = BEFORE_AFTER_50[questionIdx];

    return (
      <View style={styles.screenInner}>
        {renderSectionTopBar('Before & After', '↔️', q.prompt)}

        <View style={styles.cardBox}>
          {renderNavigatorBar(questionIdx, 100, '#2ED573')}

          <Text style={styles.cardHeaderSmall}>🚂 Number Train</Text>

          {/* Train Visualization with Engine and Carriage Wheels */}
          <View style={styles.trainStage}>
            <View style={styles.trainBox}>
              <View style={styles.trainEngineBox}>
                <Text style={styles.trainEngineEmoji}>🚂</Text>
              </View>

              {q.type === 'between' && (
                <>
                  <View style={styles.trainCart}>
                    <Text style={styles.trainNum}>{q.base - 1}</Text>
                    <View style={styles.wheelRow}>
                      <View style={styles.wheel} />
                      <View style={styles.wheel} />
                    </View>
                  </View>
                  <Text style={styles.arrowText}>➜</Text>
                  <View style={[styles.trainCart, styles.trainCartTarget]}>
                    <Text style={selectedAnswer !== null ? styles.trainNumSelected : styles.trainNumTarget}>
                      {selectedAnswer !== null ? selectedAnswer : '?'}
                    </Text>
                    <View style={styles.wheelRow}>
                      <View style={[styles.wheel, styles.wheelTarget]} />
                      <View style={[styles.wheel, styles.wheelTarget]} />
                    </View>
                  </View>
                  <Text style={styles.arrowText}>➜</Text>
                  <View style={styles.trainCart}>
                    <Text style={styles.trainNum}>{q.base + 1}</Text>
                    <View style={styles.wheelRow}>
                      <View style={styles.wheel} />
                      <View style={styles.wheel} />
                    </View>
                  </View>
                </>
              )}

              {q.type === 'before' && (
                <>
                  <View style={[styles.trainCart, styles.trainCartTarget]}>
                    <Text style={selectedAnswer !== null ? styles.trainNumSelected : styles.trainNumTarget}>
                      {selectedAnswer !== null ? selectedAnswer : '?'}
                    </Text>
                    <View style={styles.wheelRow}>
                      <View style={[styles.wheel, styles.wheelTarget]} />
                      <View style={[styles.wheel, styles.wheelTarget]} />
                    </View>
                  </View>
                  <Text style={styles.arrowText}>➜</Text>
                  <View style={styles.trainCart}>
                    <Text style={styles.trainNum}>{q.base}</Text>
                    <View style={styles.wheelRow}>
                      <View style={styles.wheel} />
                      <View style={styles.wheel} />
                    </View>
                  </View>
                </>
              )}

              {q.type === 'after' && (
                <>
                  <View style={styles.trainCart}>
                    <Text style={styles.trainNum}>{q.base}</Text>
                    <View style={styles.wheelRow}>
                      <View style={styles.wheel} />
                      <View style={styles.wheel} />
                    </View>
                  </View>
                  <Text style={styles.arrowText}>➜</Text>
                  <View style={[styles.trainCart, styles.trainCartTarget]}>
                    <Text style={selectedAnswer !== null ? styles.trainNumSelected : styles.trainNumTarget}>
                      {selectedAnswer !== null ? selectedAnswer : '?'}
                    </Text>
                    <View style={styles.wheelRow}>
                      <View style={[styles.wheel, styles.wheelTarget]} />
                      <View style={[styles.wheel, styles.wheelTarget]} />
                    </View>
                  </View>
                </>
              )}
            </View>
            <View style={styles.trainTrackLine} />
          </View>

          <Text style={styles.quizPromptText}>{q.prompt}</Text>

          {/* Choice Buttons */}
          <View style={styles.choiceRow}>
            {q.options.map((opt) => (
              <TouchableOpacity
                key={opt}
                style={[styles.choiceButton, selectedAnswer === opt && styles.choiceButtonSelected]}
                activeOpacity={0.8}
                onPress={() => {
                  triggerHaptic();
                  setSelectedAnswer(opt);
                }}
              >
                <Text style={[styles.choiceButtonText, selectedAnswer === opt && styles.choiceTextSelected]}>
                  {opt}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Check Answer Button */}
          <TouchableOpacity
            style={[styles.checkAnswerBtn, selectedAnswer === null && styles.checkBtnDisabled]}
            disabled={selectedAnswer === null}
            activeOpacity={0.85}
            onPress={() => {
              const isOk = selectedAnswer === q.answer;
              evaluateAnswer(isOk, () => {
                if (isOk) {
                  setQuestionIdx((prev) => (prev + 1) % 100);
                  setSelectedAnswer(null);
                }
              });
            }}
          >
            <Text style={styles.checkAnswerBtnText}>Check Answer ✅</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  // ============================================================
  // 3. MISSING NUMBERS (50 QUESTIONS)
  // ============================================================
  const renderMissingScreen = () => {
    const q = MISSING_NUMBERS_50[questionIdx];

    return (
      <View style={styles.screenInner}>
        {renderSectionTopBar('Missing Numbers', '❓', 'Find the missing number in the line!')}

        <View style={styles.cardBox}>
          {renderNavigatorBar(questionIdx, 100, '#1E90FF')}

          <Text style={styles.cardHeaderSmall}>🔍 Complete the line:</Text>

          <View style={styles.missingSeqRow}>
            {q.sequence.map((val, idx) => {
              const isMissing = idx === q.missingIndex;
              return (
                <View
                  key={idx}
                  style={[styles.missingBox, isMissing && styles.missingBoxTarget]}
                >
                  <Text style={[styles.missingText, isMissing && styles.missingTextTarget]}>
                    {isMissing ? (selectedAnswer !== null ? selectedAnswer : '?') : val}
                  </Text>
                </View>
              );
            })}
          </View>

          <Text style={styles.quizPromptText}>Which number fits in the empty box?</Text>

          {/* Choice Buttons */}
          <View style={styles.choiceRow}>
            {q.options.map((opt) => (
              <TouchableOpacity
                key={opt}
                style={[styles.choiceButton, selectedAnswer === opt && styles.choiceButtonSelected]}
                activeOpacity={0.8}
                onPress={() => {
                  triggerHaptic();
                  setSelectedAnswer(opt);
                }}
              >
                <Text style={[styles.choiceButtonText, selectedAnswer === opt && styles.choiceTextSelected]}>
                  {opt}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Check Answer Button */}
          <TouchableOpacity
            style={[styles.checkAnswerBtn, selectedAnswer === null && styles.checkBtnDisabled]}
            disabled={selectedAnswer === null}
            activeOpacity={0.85}
            onPress={() => {
              const isOk = selectedAnswer === q.answer;
              evaluateAnswer(isOk, () => {
                if (isOk) {
                  setQuestionIdx((prev) => (prev + 1) % 100);
                  setSelectedAnswer(null);
                }
              });
            }}
          >
            <Text style={styles.checkAnswerBtnText}>Check Answer ✅</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  // ============================================================
  // 4. ADDITION (50 VISUAL SUMS)
  // ============================================================
  const renderAdditionScreen = () => {
    const q = ADDITION_50[questionIdx];

    return (
      <View style={styles.screenInner}>
        {renderSectionTopBar('Addition', '➕', 'Add the cute objects together!')}

        <View style={styles.cardBox}>
          {renderNavigatorBar(questionIdx, 100, '#FF6348')}

          <Text style={styles.cardHeaderSmall}>🍎 Count & Add the Pictures:</Text>

          {/* Responsive Kid-Friendly Visual Groups Card */}
          <View style={styles.additionStage}>
            {/* Group A */}
            <View style={styles.additionGroupCard}>
              <View style={styles.additionGroupBadge}>
                <Text style={styles.additionGroupBadgeText}>Group 1: {q.a}</Text>
              </View>
              <View style={styles.additionEmojiGrid}>
                {Array.from({ length: q.a }).map((_, i) => (
                  <View key={i} style={styles.additionEmojiBubble}>
                    <Text style={styles.additionEmoji}>{q.emoji}</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Plus Indicator */}
            <View style={styles.additionPlusBubble}>
              <Text style={styles.additionPlusSymbol}>➕</Text>
            </View>

            {/* Group B */}
            <View style={styles.additionGroupCard}>
              <View style={styles.additionGroupBadge}>
                <Text style={styles.additionGroupBadgeText}>Group 2: {q.b}</Text>
              </View>
              <View style={styles.additionEmojiGrid}>
                {Array.from({ length: q.b }).map((_, i) => (
                  <View key={i} style={styles.additionEmojiBubble}>
                    <Text style={styles.additionEmoji}>{q.emoji}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>

          {/* Equation Banner */}
          <View style={styles.additionEquationBanner}>
            <View style={styles.additionNumBadge}>
              <Text style={styles.additionNumBadgeText}>{q.a}</Text>
            </View>
            <Text style={styles.additionEqOp}>➕</Text>
            <View style={styles.additionNumBadge}>
              <Text style={styles.additionNumBadgeText}>{q.b}</Text>
            </View>
            <Text style={styles.additionEqOp}>🟰</Text>
            <View style={[styles.additionAnswerBox, selectedAnswer !== null && styles.additionAnswerBoxSelected]}>
              <Text style={selectedAnswer !== null ? styles.additionAnswerText : styles.additionAnswerPlaceholder}>
                {selectedAnswer !== null ? selectedAnswer : '?'}
              </Text>
            </View>
          </View>

          <Text style={styles.quizPromptText}>{q.prompt}</Text>

          {/* Choice Buttons */}
          <View style={styles.choiceRow}>
            {q.options.map((opt) => (
              <TouchableOpacity
                key={opt}
                style={[styles.choiceButton, selectedAnswer === opt && styles.choiceButtonSelected]}
                activeOpacity={0.8}
                onPress={() => {
                  triggerHaptic();
                  setSelectedAnswer(opt);
                }}
              >
                <Text style={[styles.choiceButtonText, selectedAnswer === opt && styles.choiceTextSelected]}>
                  {opt}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Check Answer Button */}
          <TouchableOpacity
            style={[styles.checkAnswerBtn, selectedAnswer === null && styles.checkBtnDisabled]}
            disabled={selectedAnswer === null}
            activeOpacity={0.85}
            onPress={() => {
              const isOk = selectedAnswer === q.answer;
              evaluateAnswer(isOk, () => {
                if (isOk) {
                  setQuestionIdx((prev) => (prev + 1) % 100);
                  setSelectedAnswer(null);
                }
              });
            }}
          >
            <Text style={styles.checkAnswerBtnText}>Check Answer ✅</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  // ============================================================
  // 5. SUBTRACTION (50 VISUAL SUMS)
  // ============================================================
  const renderSubtractionScreen = () => {
    const q = SUBTRACTION_50[questionIdx];

    return (
      <View style={styles.screenInner}>
        {renderSectionTopBar('Subtraction', '➖', 'Take away objects to subtract!')}

        <View style={styles.cardBox}>
          {renderNavigatorBar(questionIdx, 100, '#9B59B6')}

          <Text style={styles.cardHeaderSmall}>
            🍎 {q.total} objects → Remove {q.remove} object(s) ❌
          </Text>

          {/* Visual Take Away Display */}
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

          <Text style={styles.subtractionFormulaText}>
            {q.total} - {q.remove} = {selectedAnswer !== null ? selectedAnswer : '?'}
          </Text>

          <Text style={styles.quizPromptText}>How many objects are left?</Text>

          {/* Choice Buttons */}
          <View style={styles.choiceRow}>
            {q.options.map((opt) => (
              <TouchableOpacity
                key={opt}
                style={[styles.choiceButton, selectedAnswer === opt && styles.choiceButtonSelected]}
                activeOpacity={0.8}
                onPress={() => {
                  triggerHaptic();
                  setSelectedAnswer(opt);
                }}
              >
                <Text style={[styles.choiceButtonText, selectedAnswer === opt && styles.choiceTextSelected]}>
                  {opt}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Check Answer Button */}
          <TouchableOpacity
            style={[styles.checkAnswerBtn, selectedAnswer === null && styles.checkBtnDisabled]}
            disabled={selectedAnswer === null}
            activeOpacity={0.85}
            onPress={() => {
              const isOk = selectedAnswer === q.answer;
              evaluateAnswer(isOk, () => {
                if (isOk) {
                  setQuestionIdx((prev) => (prev + 1) % 100);
                  setSelectedAnswer(null);
                }
              });
            }}
          >
            <Text style={styles.checkAnswerBtnText}>Check Answer ✅</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  // ============================================================
  // 6. TABLES 1 TO 6 (100 QUESTIONS & CHANTS PER TABLE)
  // ============================================================
  const renderTablesScreen = (presetTable) => {
    const tableNum = presetTable || selectedTable;
    const tableInfo = (TABLES_DATA && TABLES_DATA[tableNum]) || {
      title: `Table of ${tableNum}`,
      color: '#20BF6B',
      emoji: '📚',
      questions: TABLES_100,
    };
    const tableQuestions = tableInfo.questions || TABLES_100;
    const q = tableQuestions[questionIdx % tableQuestions.length];

    return (
      <View style={styles.screenInner}>
        {renderSectionTopBar(
          `Table of ${tableNum}`,
          tableInfo.emoji || '📚',
          `Chant, learn & practice Multiplication Table of ${tableNum}!`
        )}

        {/* Table Navigator with Next & Prev */}
        <View style={styles.tableSwitchHeader}>
          <TouchableOpacity
            style={[styles.tableSwitchBtn, tableNum <= 1 && styles.tableSwitchBtnDisabled]}
            disabled={tableNum <= 1}
            activeOpacity={0.75}
            onPress={() => {
              triggerHaptic();
              const prevTable = Math.max(1, tableNum - 1);
              setSelectedTable(prevTable);
              setSelectedAnswer(null);
              setQuestionIdx(0);
              playVoice(`Table of ${prevTable}`);
            }}
          >
            <Text style={[styles.tableSwitchBtnText, tableNum <= 1 && styles.tableSwitchBtnTextDisabled]}>
              ⬅️ Prev Table
            </Text>
          </TouchableOpacity>

          <View style={[styles.activeTablePill, { backgroundColor: tableInfo.color }]}>
            <Text style={styles.activeTablePillText}>Table of {tableNum}</Text>
          </View>

          <TouchableOpacity
            style={[styles.tableSwitchBtn, tableNum >= 6 && styles.tableSwitchBtnDisabled]}
            disabled={tableNum >= 6}
            activeOpacity={0.75}
            onPress={() => {
              triggerHaptic();
              const nextTable = Math.min(6, tableNum + 1);
              setSelectedTable(nextTable);
              setSelectedAnswer(null);
              setQuestionIdx(0);
              playVoice(`Table of ${nextTable}`);
            }}
          >
            <Text style={[styles.tableSwitchBtnText, tableNum >= 6 && styles.tableSwitchBtnTextDisabled]}>
              Next Table ➡️
            </Text>
          </TouchableOpacity>
        </View>

        {/* Quick Table Selector Tabs: 1 to 6 */}
        <View style={styles.tableTabList}>
          {[1, 2, 3, 4, 5, 6].map((num) => {
            const isActive = tableNum === num;
            const itemInfo = (TABLES_DATA && TABLES_DATA[num]) || {};
            return (
              <TouchableOpacity
                key={num}
                activeOpacity={0.75}
                style={[
                  styles.tableTabItem,
                  isActive && {
                    backgroundColor: itemInfo.color || '#20BF6B',
                    borderColor: itemInfo.color || '#20BF6B',
                  },
                ]}
                onPress={() => {
                  triggerHaptic();
                  setSelectedTable(num);
                  setSelectedAnswer(null);
                  setQuestionIdx(0);
                  playVoice(`Table of ${num}`);
                }}
              >
                <Text style={[styles.tableTabItemText, isActive && styles.tableTabItemTextActive]}>
                  Table {num}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Practice Quiz Card (100 Questions) */}
        <View style={styles.cardBox}>
          {renderNavigatorBar(questionIdx, 100, tableInfo.color)}

          <Text style={styles.cardHeaderSmall}>
            🎯 {tableNum} × {q.multiplier} = {selectedAnswer !== null ? selectedAnswer : '?'}
          </Text>

          <View style={styles.choiceRow}>
            {q.options.map((opt) => (
              <TouchableOpacity
                key={opt}
                style={[styles.choiceButton, selectedAnswer === opt && styles.choiceButtonSelected]}
                activeOpacity={0.8}
                onPress={() => {
                  triggerHaptic();
                  setSelectedAnswer(opt);
                }}
              >
                <Text style={[styles.choiceButtonText, selectedAnswer === opt && styles.choiceTextSelected]}>
                  {opt}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            style={[styles.checkAnswerBtn, selectedAnswer === null && styles.checkBtnDisabled]}
            disabled={selectedAnswer === null}
            activeOpacity={0.85}
            onPress={() => {
              const isOk = selectedAnswer === q.answer;
              evaluateAnswer(isOk, () => {
                if (isOk) {
                  setQuestionIdx((prev) => (prev + 1) % 100);
                  setSelectedAnswer(null);
                }
              });
            }}
          >
            <Text style={styles.checkAnswerBtnText}>Check Answer ✅</Text>
          </TouchableOpacity>
        </View>

        {/* Chanting Flashcards 1 to 10 */}
        <View style={[styles.cardBox, styles.mt16]}>
          <View style={styles.chantHeaderRow}>
            <Text style={styles.cardHeaderSmall}>👉 Tap each row to chant out loud!</Text>
            <TouchableOpacity
              activeOpacity={0.8}
              style={[styles.chantAllBtn, { backgroundColor: tableInfo.color }]}
              onPress={() => {
                triggerHaptic();
                const chantSpeech = Array.from(
                  { length: 10 },
                  (_, i) => `${tableNum} times ${i + 1} is ${tableNum * (i + 1)}`
                ).join('. ');
                playVoice(`Table of ${tableNum}. ${chantSpeech}`);
              }}
            >
              <Text style={styles.chantAllBtnText}>🔊 Chant All</Text>
            </TouchableOpacity>
          </View>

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
              <View style={[styles.tablePillBadge, { backgroundColor: tableInfo.color }]}>
                <Text style={styles.tablePillBadgeText}>{tableNum} × {n}</Text>
              </View>
              <Text style={styles.tablePillEquals}>=</Text>
              <Text style={[styles.tablePillResult, { color: tableInfo.color }]}>{tableNum * n}</Text>
              <Icon name="volume-high" size={20} color={tableInfo.color} style={{ marginLeft: 'auto' }} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Next Table Quick Link at Bottom */}
        {tableNum < 6 && (
          <TouchableOpacity
            style={[styles.nextTableFooterBtn, { backgroundColor: tableInfo.color }]}
            activeOpacity={0.85}
            onPress={() => {
              triggerHaptic();
              const nextTable = tableNum + 1;
              setSelectedTable(nextTable);
              setSelectedAnswer(null);
              setQuestionIdx(0);
              playVoice(`Table of ${nextTable}`);
            }}
          >
            <Text style={styles.nextTableFooterBtnText}>Learn Table of {tableNum + 1} Next ➡️</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

    // ============================================================
  // 8. SHAPES (50 QUESTIONS & REAL-WORLD EXAMPLES)
  // ============================================================
  const renderShapesScreen = () => {
    const q = SHAPES_50[questionIdx];

    return (
      <View style={styles.screenInner}>
        {renderSectionTopBar('Shapes', '🔷', q.prompt)}

        <View style={styles.cardBox}>
          {renderNavigatorBar(questionIdx, 100, '#0FB9B1')}

          {/* Real-world Item Showcase Card */}
          <View style={styles.realObjectCard}>
            <Text style={styles.realObjectEmoji}>{q.realEmoji}</Text>
            <Text style={styles.realObjectTitle}>{q.realObject}</Text>
            <Text style={styles.realObjectSubtitle}>What shape does this look like?</Text>
          </View>

          <Text style={styles.quizPromptText}>{q.prompt}</Text>

          {/* Selected Indicator */}
          <View style={styles.selectedBadgeBox}>
            <Text style={styles.selectedBadgeText}>
              {selectedAnswer !== null
                ? `Selected: ${selectedAnswer}`
                : '👉 Tap a matching shape below'}
            </Text>
          </View>

          <View style={styles.shapesGrid}>
            {q.options.map((item, idx) => {
              const isSelected = selectedAnswer === item.name;
              return (
                <TouchableOpacity
                  key={idx}
                  style={[
                    styles.shapeTapBox,
                    { borderColor: item.color },
                    isSelected && styles.itemBoxSelected,
                  ]}
                  activeOpacity={0.8}
                  onPress={() => {
                    triggerHaptic();
                    setSelectedAnswer(item.name);
                  }}
                >
                  <Text style={styles.shapeSymbolLarge}>{item.symbol}</Text>
                  <Text style={styles.shapeNameText}>{item.name}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity
            style={[styles.checkAnswerBtn, selectedAnswer === null && styles.checkBtnDisabled]}
            disabled={selectedAnswer === null}
            activeOpacity={0.85}
            onPress={() => {
              const isOk = selectedAnswer === q.answer;
              evaluateAnswer(isOk, () => {
                if (isOk) {
                  setQuestionIdx((prev) => (prev + 1) % 100);
                  setSelectedAnswer(null);
                }
              });
            }}
          >
            <Text style={styles.checkAnswerBtnText}>Check Answer ✅</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  // ============================================================
  // 9. COMPARISON (50 COMPARISONS)
  // ============================================================
  const renderComparisonScreen = () => {
    const q = COMPARISONS_50[questionIdx];

    return (
      <View style={styles.screenInner}>
        {renderSectionTopBar('Compare Objects', '⚖️', q.question)}

        <View style={styles.cardBox}>
          {renderNavigatorBar(questionIdx, 100, '#45AAF2')}

          <View style={styles.badgePill}>
            <Text style={styles.badgePillText}>{q.type}</Text>
          </View>

          <Text style={styles.quizPromptText}>{q.question}</Text>

          {/* Selected Indicator */}
          <View style={styles.selectedBadgeBox}>
            <Text style={styles.selectedBadgeText}>
              {selectedAnswer !== null
                ? `Selected: ${selectedAnswer === 'opt1' ? q.opt1.name : q.opt2.name}`
                : '👉 Tap an object below'}
            </Text>
          </View>

          <View style={styles.compareRow}>
            {/* Option 1 */}
            <TouchableOpacity
              style={[styles.compareCard, selectedAnswer === 'opt1' && styles.itemBoxSelected]}
              activeOpacity={0.8}
              onPress={() => {
                triggerHaptic();
                setSelectedAnswer('opt1');
              }}
            >
              <Text style={styles.compareEmojiGiant}>{q.opt1.emoji}</Text>
              <Text style={styles.compareName}>{q.opt1.name}</Text>
            </TouchableOpacity>

            {/* Option 2 */}
            <TouchableOpacity
              style={[styles.compareCard, selectedAnswer === 'opt2' && styles.itemBoxSelected]}
              activeOpacity={0.8}
              onPress={() => {
                triggerHaptic();
                setSelectedAnswer('opt2');
              }}
            >
              <Text style={styles.compareEmojiGiant}>{q.opt2.emoji}</Text>
              <Text style={styles.compareName}>{q.opt2.name}</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[styles.checkAnswerBtn, selectedAnswer === null && styles.checkBtnDisabled]}
            disabled={selectedAnswer === null}
            activeOpacity={0.85}
            onPress={() => {
              const isOk =
                (selectedAnswer === 'opt1' && q.opt1.correct) ||
                (selectedAnswer === 'opt2' && q.opt2.correct);
              evaluateAnswer(isOk, () => {
                if (isOk) {
                  setQuestionIdx((prev) => (prev + 1) % 100);
                  setSelectedAnswer(null);
                }
              });
            }}
          >
            <Text style={styles.checkAnswerBtnText}>Check Answer ✅</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  // ============================================================
  // 10. PATTERNS (50 PATTERNS)
  // ============================================================
  const renderPatternsScreen = () => {
    const q = PATTERNS_50[questionIdx];

    return (
      <View style={styles.screenInner}>
        {renderSectionTopBar('Patterns', '🧩', 'What comes next in the pattern?')}

        <View style={styles.cardBox}>
          {renderNavigatorBar(questionIdx, 100, '#8854D0')}

          <Text style={styles.cardHeaderSmall}>🔍 Look at the repeating pattern:</Text>

          <View style={styles.patternTrain}>
            {q.display.map((item, i) => (
              <View key={i} style={styles.patternCart}>
                <Text style={styles.patternCartEmoji}>{item}</Text>
              </View>
            ))}
            <View style={[styles.patternCart, styles.patternCartTarget]}>
              <Text style={selectedAnswer !== null ? styles.patternCartEmoji : styles.patternCartTargetText}>
                {selectedAnswer !== null ? selectedAnswer : '?'}
              </Text>
            </View>
          </View>

          <Text style={styles.quizPromptText}>{q.prompt}</Text>

          {/* Choice Buttons */}
          <View style={styles.choiceRow}>
            {q.options.map((opt, i) => (
              <TouchableOpacity
                key={i}
                style={[styles.choiceButton, selectedAnswer === opt && styles.choiceButtonSelected]}
                activeOpacity={0.8}
                onPress={() => {
                  triggerHaptic();
                  setSelectedAnswer(opt);
                }}
              >
                <Text style={styles.patternChoiceEmoji}>{opt}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            style={[styles.checkAnswerBtn, selectedAnswer === null && styles.checkBtnDisabled]}
            disabled={selectedAnswer === null}
            activeOpacity={0.85}
            onPress={() => {
              const isOk = selectedAnswer === q.correct;
              evaluateAnswer(isOk, () => {
                if (isOk) {
                  setQuestionIdx((prev) => (prev + 1) % 100);
                  setSelectedAnswer(null);
                }
              });
            }}
          >
            <Text style={styles.checkAnswerBtnText}>Check Answer ✅</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  // ============================================================
  // 11. POSITIONS & DIRECTIONS (50 QUESTIONS)
  // ============================================================
  const renderPositionsScreen = () => {
    const q = POSITIONS_50[questionIdx];

    return (
      <View style={styles.screenInner}>
        {renderSectionTopBar('Positions', '📍', q.question)}

        <View style={styles.cardBox}>
          {renderNavigatorBar(questionIdx, 100, '#EB3B5A')}

          <Text style={styles.quizPromptText}>{q.question}</Text>

          <View style={styles.posChoiceColumn}>
            <TouchableOpacity
              style={[styles.posChoiceBtn, selectedAnswer === 'opt1' && styles.posChoiceBtnSelected]}
              activeOpacity={0.8}
              onPress={() => {
                triggerHaptic();
                setSelectedAnswer('opt1');
              }}
            >
              <Text style={[styles.posChoiceText, selectedAnswer === 'opt1' && styles.posTextSelected]}>
                {q.opt1.label}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.posChoiceBtn, selectedAnswer === 'opt2' && styles.posChoiceBtnSelected]}
              activeOpacity={0.8}
              onPress={() => {
                triggerHaptic();
                setSelectedAnswer('opt2');
              }}
            >
              <Text style={[styles.posChoiceText, selectedAnswer === 'opt2' && styles.posTextSelected]}>
                {q.opt2.label}
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[styles.checkAnswerBtn, selectedAnswer === null && styles.checkBtnDisabled]}
            disabled={selectedAnswer === null}
            activeOpacity={0.85}
            onPress={() => {
              const isOk =
                (selectedAnswer === 'opt1' && q.opt1.correct) ||
                (selectedAnswer === 'opt2' && q.opt2.correct);
              evaluateAnswer(isOk, () => {
                if (isOk) {
                  setQuestionIdx((prev) => (prev + 1) % 100);
                  setSelectedAnswer(null);
                }
              });
            }}
          >
            <Text style={styles.checkAnswerBtnText}>Check Answer ✅</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  // ============================================================
  // 12. BASIC TIME (50 QUESTIONS)
  // ============================================================
  const renderTimeScreen = () => {
    const q = TIME_50[questionIdx];

    return (
      <View style={styles.screenInner}>
        {renderSectionTopBar('Basic Time', '🕐', q.question)}

        <View style={styles.cardBox}>
          {renderNavigatorBar(questionIdx, 100, '#3867D6')}

          <Text style={styles.quizPromptText}>{q.question}</Text>

          <View style={styles.posChoiceColumn}>
            {q.options.map((opt, i) => (
              <TouchableOpacity
                key={i}
                style={[styles.posChoiceBtn, selectedAnswer === i && styles.posChoiceBtnSelected]}
                activeOpacity={0.8}
                onPress={() => {
                  triggerHaptic();
                  setSelectedAnswer(i);
                }}
              >
                <Text style={[styles.posChoiceText, selectedAnswer === i && styles.posTextSelected]}>
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            style={[styles.checkAnswerBtn, selectedAnswer === null && styles.checkBtnDisabled]}
            disabled={selectedAnswer === null}
            activeOpacity={0.85}
            onPress={() => {
              const isOk = selectedAnswer !== null && q.options[selectedAnswer].correct;
              evaluateAnswer(isOk, () => {
                if (isOk) {
                  setQuestionIdx((prev) => (prev + 1) % 100);
                  setSelectedAnswer(null);
                }
              });
            }}
          >
            <Text style={styles.checkAnswerBtnText}>Check Answer ✅</Text>
          </TouchableOpacity>
        </View>

        {/* Time Flashcards */}
        <View style={[styles.cardBox, styles.mt16]}>
          <Text style={styles.cardHeaderSmall}>☀️ Day vs 🌙 Night</Text>
          <View style={styles.timeRow}>
            <View style={styles.timeCardHalf}>
              <Text style={styles.timeEmoji}>🌅 ☀️</Text>
              <Text style={styles.timeTitle}>Day / Morning</Text>
              <Text style={styles.timeNote}>Wake up, sun shines, playtime!</Text>
            </View>
            <View style={styles.timeCardHalf}>
              <Text style={styles.timeEmoji}>🌙 ⭐</Text>
              <Text style={styles.timeTitle}>Night time</Text>
              <Text style={styles.timeNote}>Moon, twinkling stars, bedtime!</Text>
            </View>
          </View>
        </View>
      </View>
    );
  };

  // ============================================================
  // 13. BASIC MONEY (50 QUESTIONS & COINS)
  // ============================================================
  const renderMoneyScreen = () => {
    const q = MONEY_50[questionIdx];

    return (
      <View style={styles.screenInner}>
        {renderSectionTopBar('Basic Money', '💰', q.prompt)}

        <View style={styles.cardBox}>
          {renderNavigatorBar(questionIdx, 100, '#10AC84')}

          <Text style={styles.quizPromptText}>
            Can you tap the: <Text style={{ color: '#27AE60', fontWeight: '900' }}>{q.targetLabel} ({q.targetTitle})</Text>?
          </Text>

          {/* Selected Indicator */}
          <View style={styles.selectedBadgeBox}>
            <Text style={styles.selectedBadgeText}>
              {selectedAnswer !== null
                ? `Selected: ${selectedAnswer}`
                : '👉 Tap a coin below'}
            </Text>
          </View>

          <View style={styles.moneyCoinsGrid}>
            {q.options.map((coin) => {
              const isSelected = selectedAnswer === coin.id;
              return (
                <TouchableOpacity
                  key={coin.id}
                  style={[
                    styles.coinTapBtn,
                    { borderColor: coin.color },
                    isSelected && styles.itemBoxSelected,
                  ]}
                  activeOpacity={0.8}
                  onPress={() => {
                    triggerHaptic();
                    setSelectedAnswer(coin.id);
                  }}
                >
                  <View style={[styles.coinCircle, { backgroundColor: coin.color }]}>
                    <Text style={styles.coinValueText}>{coin.label}</Text>
                  </View>
                  <Text style={styles.coinTitleText}>{coin.title}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity
            style={[styles.checkAnswerBtn, selectedAnswer === null && styles.checkBtnDisabled]}
            disabled={selectedAnswer === null}
            activeOpacity={0.85}
            onPress={() => {
              const isOk = selectedAnswer === q.answer;
              evaluateAnswer(isOk, () => {
                if (isOk) {
                  setQuestionIdx((prev) => (prev + 1) % 100);
                  setSelectedAnswer(null);
                }
              });
            }}
          >
            <Text style={styles.checkAnswerBtnText}>Check Answer ✅</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  // ============================================================
  // MAIN TOPIC ROUTER
  // ============================================================
  const renderTopicContent = () => {
    switch (currentTopic) {
      case 'numbers': return renderNumbersScreen();
      case 'before_after': return renderBeforeAfterScreen();
      case 'missing': return renderMissingScreen();
      case 'addition': return renderAdditionScreen();
      case 'subtraction': return renderSubtractionScreen();
      case 'tables': return renderTablesScreen();
      case 'table_1': return renderTablesScreen(1);
      case 'table_2': return renderTablesScreen(2);
      case 'shapes': return renderShapesScreen();
      case 'comparison': return renderComparisonScreen();
      case 'patterns': return renderPatternsScreen();
      case 'positions': return renderPositionsScreen();
      case 'time': return renderTimeScreen();
      case 'money': return renderMoneyScreen();
      default: return null;
    }
  };

  // ============================================================
  // LKG MATH HOME (ATTRACTIVE 2-COLUMN CARDS MENU)
  // ============================================================
  const renderHubMenu = () => (
    <View style={styles.hubContainer}>
      {/* Playful & Cute Hero Banner Card */}
      <LinearGradient
        colors={['#FF5252', '#FF7A59', '#FFA07A']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.welcomeBanner}
      >
        {/* Soft Background Bubble Accents */}
        <View style={styles.bannerBubble1} />
        <View style={styles.bannerBubble2} />

        <View style={styles.bannerTopRow}>
          <View style={styles.bannerTextCol}>
            <View style={styles.welcomeBadge}>
              <Text style={styles.welcomeBadgeText}>✨ LITTLE MATH STARS ✨</Text>
            </View>
            <Text style={styles.welcomeTitle}>🎈 Play, Count & Learn! 🌟</Text>
            <Text style={styles.welcomeSubtitle}>
              Explore 1200+ joyful games with numbers & shapes! Tap any card to begin:
            </Text>
          </View>

          {/* Cute Floating Mascot Badge */}
          <TouchableOpacity
            style={styles.welcomeMascotWrapper}
            activeOpacity={0.8}
            onPress={() => playVoice('Welcome little champions! Tap any card to play and learn math!')}
          >
            <View style={styles.welcomeMascotCircle}>
              <Text style={styles.welcomeMascotEmoji}>🦁</Text>
            </View>
            <View style={styles.welcomeMascotStarPill}>
              <Text style={styles.welcomeMascotStarText}>⭐ FUN</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* 3 Cute Feature Badges */}
        <View style={styles.bannerChipsRow}>
          <View style={styles.bannerChip}>
            <Text style={styles.bannerChipText}>🔢 12 Topics</Text>
          </View>
          <View style={styles.bannerChip}>
            <Text style={styles.bannerChipText}>🎯 100 Games Each</Text>
          </View>
          <View style={styles.bannerChip}>
            <Text style={styles.bannerChipText}>🏆 Star Badges</Text>
          </View>
        </View>
      </LinearGradient>

      {/* 2-Column Clean, Spacious, Rounded Cards */}
      <View style={styles.cardGrid}>
        {TOPICS.map((item, index) => (
          <TopicCard
            key={item.id}
            item={item}
            index={index}
            isTablet={isTablet}
            onPress={handleTopicPress}
          />
        ))}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={true} />
      {renderHeader()}

      <View style={styles.bodyWrapper}>
        <LinearGradient
          colors={['#ECE4FF', '#F3EEFF', '#EDE6FF']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={StyleSheet.absoluteFillObject}
          pointerEvents="none"
        />
        <View style={styles.ambientCloudTopRight} pointerEvents="none" />
        <View style={styles.ambientCloudTopLeft} pointerEvents="none" />
      <ScrollView
        contentContainerStyle={[styles.mainScroll, isTablet && styles.mainScrollTablet]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        removeClippedSubviews={false}
      >
        {currentTopic ? renderTopicContent() : renderHubMenu()}
        <MascotFooterBanner
          prefix="Learn "
          keyword="Math"
          subtitle="with Fun!"
          rightEmoji="🧮"
          style={{ marginTop: 14, marginBottom: 8 }}
        />
      </ScrollView>
      </View>

      {renderPopupModal()}
      <CelebrationConfetti active={popupState.visible && popupState.isCorrect} />
    </SafeAreaView>
  );
}

// ============================================================
// STYLESHEET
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
  container: {
    flex: 1,
    backgroundColor: '#38BDF8',
  },

  // Header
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
  headerBackBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.28)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.55)',
    elevation: 3,
  },
  headerTitleContainer: {
    flex: 1,
    marginLeft: 12,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.5,
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 1.5 },
    textShadowRadius: 3,
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#FEF08A',
    fontWeight: '800',
    marginTop: 1,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  soundBtnWrapper: {
    borderRadius: 22,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  soundBtnGradient: {
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.85)',
  },

  // Main Scroll Container
  mainScroll: {
    backgroundColor: 'transparent',
    padding: 16,
    paddingBottom: 45,
    minHeight: '100%',
  },
  mainScrollTablet: {
    paddingHorizontal: 40,
  },

  // Hub Screen & Cards
  hubContainer: {
    flex: 1,
  },
  welcomeBanner: {
    borderRadius: 30,
    padding: 18,
    marginBottom: 20,
    elevation: 6,
    shadowColor: '#FF5252',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    borderWidth: 2.5,
    borderColor: 'rgba(255, 255, 255, 0.55)',
    overflow: 'hidden',
    position: 'relative',
  },
  bannerBubble1: {
    position: 'absolute',
    top: -24,
    right: -24,
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
  },
  bannerBubble2: {
    position: 'absolute',
    bottom: -30,
    left: 30,
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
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
    backgroundColor: 'rgba(255, 255, 255, 0.32)',
    paddingHorizontal: 11,
    paddingVertical: 3.5,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.75)',
    marginBottom: 6,
  },
  welcomeBadgeText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.6,
  },
  welcomeTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.2,
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 1.5 },
    textShadowRadius: 3,
  },
  welcomeSubtitle: {
    fontSize: 12,
    color: '#FFF8F0',
    fontWeight: '700',
    marginTop: 4,
    lineHeight: 17,
  },
  welcomeMascotWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 6,
  },
  welcomeMascotCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.9)',
  },
  welcomeMascotEmoji: {
    fontSize: 36,
  },
  welcomeMascotStarPill: {
    backgroundColor: '#FEF08A',
    paddingHorizontal: 9,
    paddingVertical: 2,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FDE047',
    marginTop: -8,
    elevation: 3,
  },
  welcomeMascotStarText: {
    fontSize: 9.5,
    fontWeight: '900',
    color: '#854D0E',
  },
  bannerChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.3)',
  },
  bannerChip: {
    backgroundColor: 'rgba(255, 255, 255, 0.28)',
    paddingHorizontal: 10,
    paddingVertical: 3.5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.55)',
  },
  bannerChipText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#FFFFFF',
  },

  // 2-Column Responsive Card Grid
  cardGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  topicCardWrapper: {
    width: '48%',
    marginBottom: 8,
  },
  topicCardWrapperTablet: {
    width: '31%',
  },
  topicCard3DShadow: {
    backgroundColor: 'rgba(0, 0, 0, 0.16)',
    borderRadius: 28,
    paddingBottom: 5,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.18,
    shadowRadius: 5,
  },
  topicCard: {
    borderRadius: 26,
    paddingVertical: 14,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 195,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.55)',
    overflow: 'hidden',
    position: 'relative',
  },
  cardBubbleTop: {
    position: 'absolute',
    top: -16,
    right: -16,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
  },
  cardBubbleBottom: {
    position: 'absolute',
    bottom: -12,
    left: -12,
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
  },
  cardSparkleStar: {
    position: 'absolute',
    top: 6,
    left: 8,
    opacity: 0.65,
  },
  cardSparkleStarText: {
    fontSize: 12,
  },
  topicBadgePill: {
    backgroundColor: 'rgba(255, 255, 255, 0.32)',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.75)',
  },
  topicBadgeText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  topicCardEmojiContainer: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 4,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.9)',
    position: 'relative',
  },
  topicCardEmoji: {
    fontSize: 36,
  },
  emojiMiniBadge: {
    position: 'absolute',
    bottom: -2,
    right: -4,
    backgroundColor: '#FEF08A',
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#FDE047',
    elevation: 2,
  },
  emojiMiniBadgeText: {
    fontSize: 10,
  },
  topicCardTextCol: {
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 4,
    marginVertical: 2,
  },
  topicCardTitle: {
    fontSize: 15.5,
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.25)',
    textShadowOffset: { width: 0, height: 1.5 },
    textShadowRadius: 2.5,
  },
  topicCardSubtitle: {
    fontSize: 11,
    color: '#FFF8F0',
    fontWeight: '800',
    textAlign: 'center',
    marginTop: 2,
    opacity: 0.95,
  },
  topicCardPlayPill: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 13,
    paddingVertical: 5,
    borderRadius: 14,
    marginTop: 6,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.18,
    shadowRadius: 2.5,
  },
  topicCardPlayText: {
    fontSize: 10.5,
    fontWeight: '900',
    letterSpacing: 0.4,
  },

  // Section Screen Top Bar
  screenInner: {
    flex: 1,
  },
  sectionTopBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 14,
    elevation: 3,
    borderWidth: 2,
    borderColor: '#E2E8F0',
    borderBottomWidth: 4,
    borderBottomColor: '#CBD5E1',
  },
  sectionBackBtn: {
    borderRadius: 18,
    overflow: 'hidden',
  },
  sectionBackBtnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 18,
    gap: 4,
  },
  sectionBackBtnText: {
    fontSize: 12.5,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  sectionHeaderCenter: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 6,
  },
  sectionTopTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#1E293B',
  },
  speakerBtn: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  speakerBtnGradient: {
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Navigator Bar (100-Item Progress & Stepper)
  navigatorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 14,
    borderWidth: 2,
    borderColor: '#E2E8F0',
    borderBottomWidth: 4,
    borderBottomColor: '#CBD5E1',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  navStepBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 13,
    paddingVertical: 8,
    backgroundColor: '#F8FAFC',
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    borderBottomWidth: 3,
    borderBottomColor: '#94A3B8',
    elevation: 1,
  },
  navStepBtnDisabled: {
    backgroundColor: '#F1F5F9',
    borderColor: '#E2E8F0',
    borderBottomColor: '#E2E8F0',
    elevation: 0,
  },
  navStepBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1E293B',
  },
  navStepBtnTextDisabled: {
    color: '#94A3B8',
  },
  navCenterBox: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 8,
  },
  navCounterPill: {
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 14,
    marginBottom: 6,
    elevation: 2,
  },
  navCounterPillText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  progressBarTrack: {
    width: '100%',
    height: 10,
    borderRadius: 5,
    backgroundColor: '#E2E8F0',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 5,
  },

  // Main Activity Card Box (Chunky Toy Card)
  cardBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    padding: 18,
    elevation: 4,
    shadowColor: '#334155',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    borderWidth: 2,
    borderColor: '#E2E8F0',
    borderBottomWidth: 4.5,
    borderBottomColor: '#CBD5E1',
  },
  cardTopTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  cardHeaderSmall: {
    fontSize: 16.5,
    fontWeight: '900',
    color: '#1E293B',
    textAlign: 'center',
  },
  soundMiniBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFF1F2',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#FECDD3',
  },
  mt16: {
    marginTop: 16,
  },

  // Numbers 1-100 Stepper Explorer
  stepperContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    marginVertical: 12,
  },
  stepBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#FF4757',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    borderBottomWidth: 4,
    borderBottomColor: '#C0392B',
  },
  stepBtnDisabled: {
    backgroundColor: '#E2E8F0',
    borderBottomColor: '#CBD5E1',
    elevation: 0,
  },
  giantNumberBadge: {
    minWidth: 135,
    paddingVertical: 14,
    paddingHorizontal: 22,
    borderRadius: 28,
    backgroundColor: '#FFF0F3',
    borderWidth: 3,
    borderColor: '#FF4757',
    borderBottomWidth: 5,
    borderBottomColor: '#FF6B81',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#FF4757',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
  },
  giantNumberText: {
    fontSize: 42,
    fontWeight: '900',
    color: '#FF4757',
  },
  giantNumberWord: {
    fontSize: 16,
    fontWeight: '900',
    color: '#FF6B81',
    marginTop: 2,
  },
  visualObjectsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 10,
    backgroundColor: '#FFF8F8',
    borderRadius: 20,
    marginVertical: 6,
    paddingHorizontal: 8,
  },
  visualAppleEmoji: {
    fontSize: 28,
  },
  countDescriptionText: {
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '800',
    color: '#64748B',
    marginTop: 4,
  },

  // Quiz Object Stage
  quizObjectStage: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#F0F9FF',
    borderRadius: 24,
    padding: 16,
    marginVertical: 10,
    minHeight: 85,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#BAE6FD',
    borderBottomWidth: 4,
    borderBottomColor: '#7DD3FC',
  },
  quizStageEmoji: {
    fontSize: 38,
  },
  quizPromptText: {
    fontSize: 16.5,
    fontWeight: '900',
    color: '#334155',
    textAlign: 'center',
    marginVertical: 8,
  },

  // Large Answer Box
  largeAnswerBox: {
    minWidth: 92,
    height: 64,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    borderWidth: 3,
    borderColor: '#38BDF8',
    borderBottomWidth: 5,
    borderBottomColor: '#0284C7',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 18,
    marginVertical: 8,
    alignSelf: 'center',
    elevation: 4,
  },
  largeAnswerText: {
    fontSize: 32,
    fontWeight: '900',
    color: '#1E293B',
  },
  largeAnswerPlaceholder: {
    fontSize: 32,
    fontWeight: '900',
    color: '#CBD5E1',
  },

  // Chunky 3D Choice Buttons (Candy Blocks)
  choiceRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 14,
    marginVertical: 12,
  },
  choiceButton: {
    minWidth: 80,
    height: 68,
    borderRadius: 24,
    backgroundColor: '#38BDF8',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2.5,
    borderColor: '#BAE6FD',
    borderBottomWidth: 5,
    borderBottomColor: '#0284C7',
    elevation: 4,
    shadowColor: '#0284C7',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    paddingHorizontal: 16,
  },
  choiceButtonSelected: {
    backgroundColor: '#10B981',
    borderColor: '#A7F3D0',
    borderBottomColor: '#047857',
    transform: [{ scale: 1.06 }],
    elevation: 6,
  },
  choiceButtonText: {
    fontSize: 28,
    fontWeight: '900',
    color: '#FFFFFF',
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  choiceTextSelected: {
    color: '#FFFFFF',
  },

  // Check Answer Button (Inviting Chunky Green)
  checkAnswerBtn: {
    backgroundColor: '#10B981',
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginTop: 16,
    marginBottom: 6,
    elevation: 5,
    shadowColor: '#059669',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    borderWidth: 2,
    borderColor: '#6EE7B7',
    borderBottomWidth: 5,
    borderBottomColor: '#047857',
    minWidth: 220,
  },
  checkBtnDisabled: {
    backgroundColor: '#CBD5E1',
    borderColor: '#E2E8F0',
    borderBottomColor: '#94A3B8',
    elevation: 0,
    shadowOpacity: 0,
  },
  checkAnswerBtnText: {
    fontSize: 17,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.5,
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },

  // Train Visualization (Before & After)
  trainStage: {
    backgroundColor: '#F0FDF4',
    borderRadius: 24,
    paddingVertical: 14,
    paddingHorizontal: 8,
    marginVertical: 12,
    borderWidth: 2,
    borderColor: '#BBF7D0',
    borderBottomWidth: 4,
    borderBottomColor: '#86EFAC',
  },
  trainBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  trainEngineBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#DCFCE7',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#86EFAC',
  },
  trainEngineEmoji: {
    fontSize: 28,
  },
  trainCart: {
    minWidth: 68,
    height: 64,
    borderRadius: 20,
    backgroundColor: '#2ED573',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
    borderWidth: 2.5,
    borderColor: '#FFFFFF',
    borderBottomWidth: 4,
    borderBottomColor: '#20BF6B',
    paddingHorizontal: 12,
  },
  trainCartTarget: {
    backgroundColor: '#FFF9E6',
    borderColor: '#FF9F43',
    borderBottomColor: '#E67E22',
  },
  trainNum: {
    fontSize: 24,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  trainNumTarget: {
    fontSize: 26,
    fontWeight: '900',
    color: '#FF9F43',
  },
  trainNumSelected: {
    fontSize: 26,
    fontWeight: '900',
    color: '#2ED573',
  },
  arrowText: {
    fontSize: 20,
    color: '#10B981',
    fontWeight: '900',
  },
  wheelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '80%',
    position: 'absolute',
    bottom: -6,
  },
  wheel: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#334155',
    borderWidth: 2,
    borderColor: '#E2E8F0',
  },
  wheelTarget: {
    backgroundColor: '#D97706',
  },
  trainTrackLine: {
    height: 4,
    backgroundColor: '#94A3B8',
    borderRadius: 2,
    marginTop: 10,
    marginHorizontal: 14,
  },

  // Missing Numbers Sequence
  missingStage: {
    backgroundColor: '#EFF6FF',
    borderRadius: 24,
    padding: 14,
    marginVertical: 12,
    borderWidth: 2,
    borderColor: '#BFDBFE',
    borderBottomWidth: 4,
    borderBottomColor: '#93C5FD',
  },
  missingSeqRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  missingBox: {
    width: 60,
    height: 60,
    borderRadius: 20,
    backgroundColor: '#1E90FF',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    borderBottomWidth: 4,
    borderBottomColor: '#0984E3',
  },
  missingBoxTarget: {
    backgroundColor: '#FFF0F5',
    borderColor: '#FF4757',
    borderBottomColor: '#D63031',
  },
  missingText: {
    fontSize: 22,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  missingTextTarget: {
    color: '#FF4757',
  },

  // Addition Layout (Responsive & Kid-Friendly)
  additionStage: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFF7ED',
    borderRadius: 24,
    padding: 12,
    marginVertical: 12,
    borderWidth: 2,
    borderColor: '#FED7AA',
    borderBottomWidth: 4,
    borderBottomColor: '#FDBA74',
  },
  additionGroupCard: {
    flex: 1,
    minHeight: 92,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    paddingTop: 14,
    paddingBottom: 8,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#FFEDD5',
    elevation: 2,
  },
  additionGroupBadge: {
    position: 'absolute',
    top: -10,
    backgroundColor: '#FF6348',
    paddingHorizontal: 9,
    paddingVertical: 2.5,
    borderRadius: 12,
    elevation: 2,
  },
  additionGroupBadgeText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  additionEmojiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  additionEmojiBubble: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#FFF1F2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  additionEmoji: {
    fontSize: 19,
  },
  additionPlusBubble: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFEDD5',
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 4,
    borderWidth: 1.5,
    borderColor: '#FDBA74',
  },
  additionPlusSymbol: {
    fontSize: 18,
  },
  additionEquationBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: '#F8FAFC',
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#E2E8F0',
    borderBottomWidth: 4,
    borderBottomColor: '#CBD5E1',
    marginVertical: 10,
  },
  additionNumBadge: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#FF6348',
    borderBottomWidth: 3.5,
    borderBottomColor: '#E056FD',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
  },
  additionNumBadgeText: {
    fontSize: 22,
    fontWeight: '900',
    color: '#FF6348',
  },
  additionEqOp: {
    fontSize: 20,
    fontWeight: '900',
    color: '#64748B',
  },
  additionAnswerBox: {
    width: 56,
    height: 46,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 2.5,
    borderColor: '#CBD5E1',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
  },
  additionAnswerBoxSelected: {
    borderColor: '#10B981',
    borderStyle: 'solid',
    backgroundColor: '#F0FDF4',
    borderBottomWidth: 3.5,
    borderBottomColor: '#047857',
  },
  additionAnswerText: {
    fontSize: 24,
    fontWeight: '900',
    color: '#10B981',
  },
  additionAnswerPlaceholder: {
    fontSize: 24,
    fontWeight: '900',
    color: '#94A3B8',
  },

  // Tables 1-6 Navigation & UI
  tableSwitchHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 10,
    paddingHorizontal: 4,
    gap: 8,
  },
  tableSwitchBtn: {
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    borderBottomWidth: 3.5,
    borderBottomColor: '#94A3B8',
    elevation: 2,
  },
  tableSwitchBtnDisabled: {
    opacity: 0.4,
    borderBottomWidth: 1.5,
  },
  tableSwitchBtnText: {
    fontSize: 13,
    fontWeight: '900',
    color: '#334155',
  },
  tableSwitchBtnTextDisabled: {
    color: '#94A3B8',
  },
  activeTablePill: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 18,
    elevation: 3,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.65)',
  },
  activeTablePillText: {
    fontSize: 14.5,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  tableTabList: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    gap: 6,
  },
  tableTabItem: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 14,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    borderBottomWidth: 3,
    borderBottomColor: '#94A3B8',
  },
  tableTabItemText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#64748B',
  },
  tableTabItemTextActive: {
    color: '#FFFFFF',
    fontWeight: '900',
  },
  chantHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  chantAllBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    elevation: 2,
  },
  chantAllBtnText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  nextTableFooterBtn: {
    marginTop: 16,
    marginBottom: 10,
    paddingVertical: 14,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.6)',
  },
  nextTableFooterBtnText: {
    fontSize: 15.5,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },

  // Subtraction Visualization
  subtractionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10,
    padding: 14,
    backgroundColor: '#FAF5FF',
    borderRadius: 24,
    marginVertical: 10,
    borderWidth: 2,
    borderColor: '#E9D5FF',
    borderBottomWidth: 4,
    borderBottomColor: '#D8B4FE',
  },
  subObjBox: {
    width: 50,
    height: 50,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  subObjBoxCrossed: {
    backgroundColor: '#FEE2E2',
    borderWidth: 2,
    borderColor: '#EF4444',
  },
  subObjEmoji: {
    fontSize: 26,
  },
  crossText: {
    position: 'absolute',
    fontSize: 22,
  },
  crossCircleBadge: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  subtractionFormulaText: {
    fontSize: 24,
    fontWeight: '900',
    color: '#9B59B6',
    textAlign: 'center',
    marginVertical: 6,
  },

  // Table Pill Rows
  tableRowPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderRadius: 20,
    marginBottom: 9,
    borderWidth: 2,
    borderColor: '#E2E8F0',
    borderBottomWidth: 3.5,
    borderBottomColor: '#CBD5E1',
    elevation: 2,
  },
  tablePillBadge: {
    backgroundColor: '#20BF6B',
    paddingHorizontal: 12,
    paddingVertical: 4.5,
    borderRadius: 12,
  },
  tablePillBadgeText: {
    fontSize: 14,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  tablePillEquals: {
    fontSize: 18,
    fontWeight: '900',
    color: '#64748B',
    marginHorizontal: 12,
  },
  tablePillResult: {
    fontSize: 19,
    fontWeight: '900',
    color: '#20BF6B',
  },

  // Real Object Card (Shapes)
  realObjectCard: {
    alignItems: 'center',
    backgroundColor: '#F0FDFA',
    borderRadius: 28,
    padding: 16,
    marginVertical: 10,
    borderWidth: 2.5,
    borderColor: '#99F6E4',
    borderBottomWidth: 5,
    borderBottomColor: '#5EEAD4',
    elevation: 3,
    shadowColor: '#0FB9B1',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 5,
  },
  realObjectEmoji: {
    fontSize: 60,
    marginBottom: 6,
  },
  realObjectTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#0F766E',
  },
  realObjectSubtitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#14B8A6',
    marginTop: 2,
  },
  selectedBadgeBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    paddingVertical: 6,
    paddingHorizontal: 14,
    alignSelf: 'center',
    marginBottom: 10,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  selectedBadgeText: {
    fontSize: 13,
    fontWeight: '900',
    color: '#475569',
  },
  shapesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
    marginVertical: 10,
  },
  shapeTapBox: {
    width: '45%',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    paddingVertical: 15,
    alignItems: 'center',
    borderWidth: 2.5,
    borderColor: '#E2E8F0',
    borderBottomWidth: 4.5,
    borderBottomColor: '#CBD5E1',
    elevation: 3,
  },
  shapeSymbolLarge: {
    fontSize: 42,
    marginBottom: 4,
  },
  shapeNameText: {
    fontSize: 15.5,
    fontWeight: '900',
    color: '#1E293B',
  },
  itemBoxSelected: {
    backgroundColor: '#DCFCE7',
    borderColor: '#22C55E',
    borderBottomColor: '#16A34A',
    transform: [{ scale: 1.05 }],
  },

  // Comparison Cards
  badgePill: {
    alignSelf: 'center',
    backgroundColor: '#E0F2FE',
    paddingHorizontal: 14,
    paddingVertical: 4.5,
    borderRadius: 14,
    marginBottom: 6,
  },
  badgePillText: {
    color: '#0284C7',
    fontSize: 12.5,
    fontWeight: '900',
  },
  compareRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 14,
    marginVertical: 12,
  },
  compareCard: {
    width: '46%',
    borderRadius: 26,
    backgroundColor: '#FFFFFF',
    paddingVertical: 20,
    paddingHorizontal: 10,
    alignItems: 'center',
    borderWidth: 2.5,
    borderColor: '#BAE6FD',
    borderBottomWidth: 5,
    borderBottomColor: '#7DD3FC',
    elevation: 3,
    shadowColor: '#0284C7',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 5,
  },
  compareEmojiGiant: {
    fontSize: 54,
    marginBottom: 8,
  },
  compareName: {
    fontSize: 16,
    fontWeight: '900',
    color: '#0369A1',
    textAlign: 'center',
  },

  // Patterns
  patternTrain: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginVertical: 14,
  },
  patternCart: {
    width: 58,
    height: 58,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#CBD5E1',
    borderBottomWidth: 4,
    borderBottomColor: '#94A3B8',
    elevation: 2,
  },
  patternCartTarget: {
    backgroundColor: '#FFFBEB',
    borderColor: '#F59E0B',
    borderBottomColor: '#D97706',
  },
  patternCartEmoji: {
    fontSize: 28,
  },
  patternCartTargetText: {
    fontSize: 26,
    fontWeight: '900',
    color: '#F59E0B',
  },
  patternChoiceEmoji: {
    fontSize: 32,
  },

  // Positions
  posChoiceColumn: {
    gap: 10,
    marginVertical: 12,
  },
  posChoiceBtn: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderWidth: 2,
    borderColor: '#CBD5E1',
    borderBottomWidth: 4,
    borderBottomColor: '#94A3B8',
    alignItems: 'center',
    elevation: 2,
  },
  posChoiceBtnSelected: {
    backgroundColor: '#DCFCE7',
    borderColor: '#22C55E',
    borderBottomColor: '#16A34A',
  },
  posChoiceText: {
    fontSize: 16.5,
    fontWeight: '900',
    color: '#1E293B',
  },
  posTextSelected: {
    color: '#15803D',
  },

  // Time Flashcards
  timeRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  timeCardHalf: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 14,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E2E8F0',
    borderBottomWidth: 4,
    borderBottomColor: '#CBD5E1',
    elevation: 2,
  },
  timeEmoji: {
    fontSize: 32,
    marginBottom: 4,
  },
  timeTitle: {
    fontSize: 15.5,
    fontWeight: '900',
    color: '#1E293B',
  },
  timeNote: {
    fontSize: 11.5,
    color: '#64748B',
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 2,
  },

  // Money Coins Grid
  moneyCoinsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
    marginVertical: 12,
  },
  coinTapBtn: {
    width: '45%',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    paddingVertical: 15,
    alignItems: 'center',
    borderWidth: 2.5,
    borderColor: '#E2E8F0',
    borderBottomWidth: 4.5,
    borderBottomColor: '#CBD5E1',
    elevation: 3,
  },
  coinCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
    elevation: 2,
  },
  coinValueText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '900',
  },
  coinTitleText: {
    fontSize: 14.5,
    fontWeight: '900',
    color: '#334155',
  },

  // Result Popup Modal
  modalBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    zIndex: 999,
  },
  popupCard: {
    width: '100%',
    maxWidth: 360,
    borderRadius: 36,
    backgroundColor: '#FFFFFF',
    padding: 26,
    alignItems: 'center',
    elevation: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 15,
    borderBottomWidth: 7,
  },
  popupCardCorrect: {
    borderWidth: 4,
    borderColor: '#22C55E',
    borderBottomColor: '#16A34A',
  },
  popupCardWrong: {
    borderWidth: 4,
    borderColor: '#EF4444',
    borderBottomColor: '#DC2626',
  },
  popupEmoji: {
    fontSize: 60,
    marginBottom: 10,
  },
  popupTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#1E293B',
    textAlign: 'center',
  },
  popupMessage: {
    fontSize: 14.5,
    color: '#64748B',
    textAlign: 'center',
    fontWeight: '700',
    marginVertical: 10,
  },
  popupActionBtn: {
    width: '100%',
    paddingVertical: 15,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    borderBottomWidth: 5,
  },
  popupBtnCorrect: {
    backgroundColor: '#22C55E',
    borderBottomColor: '#16A34A',
  },
  popupBtnWrong: {
    backgroundColor: '#EF4444',
    borderBottomColor: '#DC2626',
  },
  popupActionBtnText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  bodyWrapper: { flex: 1, backgroundColor: '#ECE4FF', overflow: 'hidden' },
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
