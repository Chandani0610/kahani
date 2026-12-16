import SoundHelper from '../../../../utils/SoundHelper';
import classProgressService from '../../../../services/classProgressService';
import SubjectHeaderDoneButton from '../../../../components/SubjectHeaderDoneButton';
import ModernNurseryHeader from '../../../../components/ModernNurseryHeader';
import MascotFooterBanner from '../../../../components/MascotFooterBanner';
import SubjectProgressBanner from '../../../../components/SubjectProgressBanner';
import TopicUnlockBar from '../../../../components/TopicUnlockBar';
import safeStorage from '../../../../utils/storage';
import { MATH_TOPICS, TOPIC_QUESTIONS } from './class2MathsData';
import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  Vibration,
  useWindowDimensions,
  StatusBar,
  Modal,
  BackHandler,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useScreenInsets } from '../../../../hooks/useScreenInsets';
import { moderateScale } from '../../../../utils/responsive';


const STORAGE_KEY_PROGRESS = '@kahaniland_class2_maths_questions_progress';
const TOTAL_QUESTIONS_PER_TOPIC = 20;

const Class2MathsScreen = ({ navigation, route }) => {
  const { width: winWidth } = useWindowDimensions();
  const largeChipWidth = Math.floor((Math.min(winWidth, 760) - 76) / 5);
  const coinBtnSize = Math.min(60, Math.floor((Math.min(winWidth, 760) - 80) / 6));
  const [selectedTopic, setSelectedTopic] = useState(route?.params?.topicId || null);
  const { statusBarHeight, bottom: bottomInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
    const [completedTopics, setCompletedTopics] = useState([]);
  const [topicProgress, setTopicProgress] = useState({});
  const [practiceIndex, setPracticeIndex] = useState({});
  const [score, setScore] = useState(0);
  useEffect(() => {
    if (!selectedTopic) return;
    const onBackPress = () => {
      setSelectedTopic(null);
      return true;
    };
    const sub = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => sub.remove();
  }, [selectedTopic]);


  // Question Interaction State
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);

  // Modals
  const [lockedModal, setLockedModal] = useState({
    visible: false,
    topicName: '',
    topicEmoji: '',
    prevTopicName: '',
    prevTopicEmoji: '',
    prevTopicId: '',
    prevProgress: 0,
  });

  const [celebrationModal, setCelebrationModal] = useState({
    visible: false,
    currentTopicName: '',
    nextTopicName: '',
    nextTopicEmoji: '',
    nextTopicId: '',
  });

  // --- EVEN & ODD SANDBOX STATES ---
  const [evenOddNum, setEvenOddNum] = useState(14);
  const [evenOddFeedback, setEvenOddFeedback] = useState(null);
  const [evenOddScore, setEvenOddScore] = useState(0);
  const [inspectedNum, setInspectedNum] = useState(null);

  // --- MONEY SANDBOX STATES (Piggy Bank & Toy Shop) ---
  const [piggyTotal, setPiggyTotal] = useState(0);
  const [lastCoinDropped, setLastCoinDropped] = useState(null);
  const [shopToyIndex, setShopToyIndex] = useState(0);
  const [trayAmount, setTrayAmount] = useState(0);
  const [shopFeedback, setShopFeedback] = useState(null);

  const shopToys = [
    { name: 'Teddy Bear 🧸', price: 35, emoji: '🧸' },
    { name: 'Ice Cream Cup 🍦', price: 15, emoji: '🍦' },
    { name: 'Toy Racing Car 🚗', price: 50, emoji: '🚗' },
    { name: 'Crayon Box 🎨', price: 20, emoji: '🎨' },
    { name: 'Story Book 📚', price: 40, emoji: '📚' },
  ];

  // --- SKIP COUNTING SANDBOX STATES ---
  const [activeSkipBy, setActiveSkipBy] = useState(2);
  const [kangarooStep, setKangarooStep] = useState(0);

  const skipSequences = {
    2: [2, 4, 6, 8, 10, 12, 14, 16, 18, 20],
    5: [5, 10, 15, 20, 25, 30, 35, 40, 45, 50],
    10: [10, 20, 30, 40, 50, 60, 70, 80, 90, 100],
  };

  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const bounceAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, []);

  // Load progress and completed topics from storage
  useEffect(() => {
    let isMounted = true;
    const loadData = async () => {
      try {
        const completed = await classProgressService.getCompletedTopics('class2', 'maths');
        const rawProgress = await safeStorage.getItem(STORAGE_KEY_PROGRESS);
        let parsed = {};
        if (rawProgress) {
          try {
            parsed = typeof rawProgress === 'string' ? JSON.parse(rawProgress) : rawProgress;
          } catch (_) {}
        }
        if (Array.isArray(completed)) {
          completed.forEach((tid) => {
            if (!parsed[tid] || parsed[tid] < TOTAL_QUESTIONS_PER_TOPIC) {
              parsed[tid] = TOTAL_QUESTIONS_PER_TOPIC;
            }
          });
        }
        if (isMounted) {
          setCompletedTopics(completed || []);
          setTopicProgress(parsed);
        }
      } catch (err) {
        console.warn('Class2Maths loadData error:', err);
      }
    };
    loadData();
    return () => {
      isMounted = false;
      try {
        SoundHelper.stop();
      } catch (_) {}
    };
  }, []);

  const saveProgress = async (newProgress) => {
    setTopicProgress(newProgress);
    try {
      await safeStorage.setItem(STORAGE_KEY_PROGRESS, JSON.stringify(newProgress));
    } catch (_) {}
  };

  // Locking Logic
  const isTopicLocked = useCallback(
    (index, topicId) => {
      if (index === 0) return false; // First topic (addition) is ALWAYS unlocked
      const tid = String(topicId);
      if (completedTopics.includes(tid) || (topicProgress[tid] && topicProgress[tid] >= TOTAL_QUESTIONS_PER_TOPIC)) {
        return false;
      }
      const prevTopic = MATH_TOPICS[index - 1];
      if (!prevTopic) return false;
      const isPrevCompleted =
        completedTopics.includes(String(prevTopic.id)) ||
        (topicProgress[prevTopic.id] && topicProgress[prevTopic.id] >= TOTAL_QUESTIONS_PER_TOPIC);
      return !isPrevCompleted;
    },
    [completedTopics, topicProgress]
  );

  // Topic Tap Handler
  const handleTopicPress = (topic, index) => {
    if (isTopicLocked(index, topic.id)) {
      const prevTopic = MATH_TOPICS[index - 1];
      const prevDone = Math.min(topicProgress[prevTopic?.id] || 0, TOTAL_QUESTIONS_PER_TOPIC);
      Vibration.vibrate([0, 50, 80, 50]);
      // Sound silenced per user request

      setLockedModal({
        visible: true,
        topicName: topic.name,
        topicEmoji: topic.emoji,
        prevTopicName: prevTopic?.name,
        prevTopicEmoji: prevTopic?.emoji,
        prevTopicId: prevTopic?.id,
        prevProgress: prevDone,
      });
      return;
    }

    Vibration.vibrate(8);
    try {
      SoundHelper.stop();
    } catch (_) {}
    setSelectedTopic(topic.id);
    setShowResult(false);
    setSelectedOption(null);
  };

  // Answer Submission Handler
  const handleAnswerPress = async (userAnswer, curQ, topicId) => {
    if (showResult) return;
    const correct = userAnswer === curQ.answer;
    setSelectedOption(userAnswer);
    setIsCorrect(correct);
    setShowResult(true);
    Vibration.vibrate(correct ? 12 : 28);

    if (correct) {
      // Sound silenced per user request
      setScore((s) => s + 10);

      Animated.sequence([
        Animated.timing(bounceAnim, { toValue: 1.25, duration: 180, useNativeDriver: true }),
        Animated.spring(bounceAnim, { toValue: 1, friction: 3, useNativeDriver: true }),
      ]).start();

      const curDone = topicProgress[topicId] || 0;
      const isAlreadyCompleted = curDone >= TOTAL_QUESTIONS_PER_TOPIC || completedTopics.includes(topicId);

      if (!isAlreadyCompleted) {
        const nextDone = curDone + 1;
        const updated = { ...topicProgress, [topicId]: nextDone };
        await saveProgress(updated);

        if (nextDone >= TOTAL_QUESTIONS_PER_TOPIC) {
          const topicIdx = MATH_TOPICS.findIndex((t) => t.id === topicId);
          const nextTopic = topicIdx < MATH_TOPICS.length - 1 ? MATH_TOPICS[topicIdx + 1] : null;

          await classProgressService.completeTopic('class2', 'maths', topicId, MATH_TOPICS.length);
          setCompletedTopics((prev) => (prev.includes(topicId) ? prev : [...prev, topicId]));

          // Sound silenced per user request

          setTimeout(() => {
            setCelebrationModal({
              visible: true,
              currentTopicName: MATH_TOPICS[topicIdx].name,
              nextTopicName: nextTopic?.name || null,
              nextTopicEmoji: nextTopic?.emoji || null,
              nextTopicId: nextTopic?.id || null,
            });
            setShowResult(false);
            setSelectedOption(null);
          }, 700);
          return;
        }
      } else {
        // In practice mode, advance through the 20 questions
        setPracticeIndex((prev) => ({
          ...prev,
          [topicId]: ((prev[topicId] || 0) + 1) % TOTAL_QUESTIONS_PER_TOPIC,
        }));
      }

      setTimeout(() => {
        setShowResult(false);
        setSelectedOption(null);
      }, 1200);
    } else {
      // Sound silenced per user request
    }
  };

  const handleResetTopic = (topicId) => {
    Vibration.vibrate(15);
    setShowResult(false);
    setSelectedOption(null);
    setPracticeIndex((prev) => ({ ...prev, [topicId]: 0 }));
  };

  // --- EVEN & ODD SANDBOX HANDLERS ---
  const generateNewEvenOdd = () => {
    Vibration.vibrate(8);
    const rand = Math.floor(Math.random() * 49) + 2;
    setEvenOddNum(rand);
    setEvenOddFeedback(null);
  };

  const checkEvenOddAnswer = (userChoice) => {
    const isEven = evenOddNum % 2 === 0;
    const correct = isEven ? 'even' : 'odd';
    if (userChoice === correct) {
      Vibration.vibrate(15);
      setEvenOddScore((s) => s + 10);
      setEvenOddFeedback({
        isCorrect: true,
        text: `🎉 Perfect! ${evenOddNum} ends in ${evenOddNum % 10}, so it is ${isEven ? 'EVEN (सम संख्या)' : 'ODD (विषम संख्या)'}! ⭐`,
      });
    } else {
      Vibration.vibrate(30);
      setEvenOddFeedback({
        isCorrect: false,
        text: `❌ Oops! ${evenOddNum} ends in ${evenOddNum % 10}, so it is actually ${isEven ? 'EVEN (सम)' : 'ODD (विषम)'}.`,
      });
    }
  };

  // --- MONEY SANDBOX HANDLERS ---
  const dropIntoPiggyBank = (amount, label) => {
    Vibration.vibrate(12);
    setPiggyTotal((prev) => prev + amount);
    setLastCoinDropped(`+₹${amount} (${label})`);
  };

  const addToToyTray = (amount) => {
    Vibration.vibrate(10);
    const newTotal = trayAmount + amount;
    setTrayAmount(newTotal);
    const toy = shopToys[shopToyIndex];
    if (newTotal === toy.price) {
      setShopFeedback({
        isSuccess: true,
        text: `🎉 EXACT MATCH! You paid ₹${toy.price} and bought the ${toy.name}! 🎁`,
      });
    } else if (newTotal > toy.price) {
      setShopFeedback({
        isSuccess: false,
        text: `⚠️ You gave ₹${newTotal}! That is ₹${newTotal - toy.price} extra. Tap 'Reset Tray' to try exact pay!`,
      });
    } else {
      setShopFeedback({
        isSuccess: null,
        text: `Current: ₹${newTotal}. Need ₹${toy.price - newTotal} more to buy ${toy.name}!`,
      });
    }
  };

  // --- SKIP COUNT SANDBOX HANDLERS ---
  const handleKangarooHop = () => {
    Vibration.vibrate(15);
    const list = skipSequences[activeSkipBy];
    setKangarooStep((prev) => (prev + 1) % list.length);
  };

  // TOPIC CARD COMPONENT
  const TopicCard = ({ topic, index }) => {
    const isSelected = selectedTopic === topic.id;
    const locked = isTopicLocked(index, topic.id);
    const isCompleted =
      completedTopics.includes(String(topic.id)) ||
      (topicProgress[topic.id] && topicProgress[topic.id] >= TOTAL_QUESTIONS_PER_TOPIC);
    const currentDone = Math.min(topicProgress[topic.id] || 0, TOTAL_QUESTIONS_PER_TOPIC);

    return (
      <View style={styles.topicCardWrapper}>
        <TouchableOpacity
          style={[
            styles.topicCardTouchable,
            isSelected && { borderColor: topic.color, backgroundColor: '#FFFFFF' },
            locked && styles.topicCardLocked,
          ]}
          onPress={() => handleTopicPress(topic, index)}
          activeOpacity={0.8}
        >
          {/* Status Badges */}
          {locked ? (
            <View style={styles.lockBadge}>
              <Icon name="lock" size={14} color="#EF4444" />
            </View>
          ) : isCompleted ? (
            <View style={styles.doneBadge}>
              <Icon name="check-circle" size={14} color="#10B981" />
              <Text style={styles.doneBadgeText}>20/20</Text>
            </View>
          ) : (
            <View style={styles.inProgressBadge}>
              <Text style={styles.inProgressBadgeText}>{currentDone}/20</Text>
            </View>
          )}

          <View style={[styles.topicIconContainer, { backgroundColor: `${topic.color}15` }]}>
            <Icon name={topic.icon} size={26} color={locked ? '#94A3B8' : topic.color} />
          </View>

          <View style={styles.topicTextContainer}>
            <Text
              style={[
                styles.topicTitle,
                isSelected && { color: topic.color, fontWeight: '900' },
                locked && { color: '#64748B' },
              ]}
              numberOfLines={1}
            >
              {topic.name}
            </Text>
            <Text style={styles.topicSubtitle}>
              {locked ? '🔒 Locked' : isCompleted ? '🏆 Completed' : `${topic.emoji} ${currentDone}/20 Questions`}
            </Text>
          </View>

          {isSelected && (
            <View style={[styles.activeIndicator, { backgroundColor: topic.color }]}>
              <Icon name="check" size={14} color="#fff" />
            </View>
          )}
        </TouchableOpacity>
      </View>
    );
  };

  // UNIFIED 20-QUESTION QUIZ RENDERER
  const renderTopicQuiz = (topicId) => {
    const curTopic = MATH_TOPICS.find((t) => t.id === topicId) || MATH_TOPICS[0];
    const qList = TOPIC_QUESTIONS[topicId] || [];
    const isCompleted =
      completedTopics.includes(String(topicId)) ||
      (topicProgress[topicId] && topicProgress[topicId] >= TOTAL_QUESTIONS_PER_TOPIC);
    const qIndex = isCompleted
      ? (practiceIndex[topicId] || 0) % TOTAL_QUESTIONS_PER_TOPIC
      : Math.min(topicProgress[topicId] || 0, TOTAL_QUESTIONS_PER_TOPIC - 1);
    const curQ = qList[qIndex] || qList[0];
    const progressCount = isCompleted ? TOTAL_QUESTIONS_PER_TOPIC : topicProgress[topicId] || 0;

    return (
      <Animated.View style={[styles.contentCard, { opacity: fadeAnim }]}>
        {/* Header Strip */}
        <View style={styles.operationHeader}>
          <View style={styles.operationTitleRow}>
            <Text style={styles.operationEmoji}>{curTopic.emoji}</Text>
            <View>
              <Text style={styles.contentCardTitle}>{curTopic.name}</Text>
              <Text style={styles.contentCardSubtitle}>{curTopic.hindiName}</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.resetButton} onPress={() => handleResetTopic(topicId)}>
            <Icon name="refresh" size={16} color="#EF4444" />
            <Text style={styles.resetButtonText}>Reset</Text>
          </TouchableOpacity>
        </View>

        {/* 20-Question Progress Bar Strip */}
        <View style={styles.quizProgressContainer}>
          <View style={styles.quizProgressHeader}>
            <View style={[styles.questionCountBadge, { backgroundColor: `${curTopic.color}20` }]}>
              <Text style={[styles.questionCount, { color: curTopic.color }]}>
                Question #{qIndex + 1} of 20
              </Text>
            </View>
            <View style={styles.scoreBadge}>
              <Icon name="stars" size={18} color="#D97706" />
              <Text style={styles.scoreText}>Score: {score}</Text>
            </View>
          </View>

          <View style={styles.progressBarTrack}>
            <View
              style={[
                styles.progressBarIndicator,
                {
                  width: `${Math.max(5, ((qIndex + (showResult && isCorrect ? 1 : 0)) / 20) * 100)}%`,
                  backgroundColor: curTopic.color,
                },
              ]}
            />
          </View>
          <View style={styles.progressTextRow}>
            <Text style={styles.progressCounterText}>
              🎯 {progressCount} / 20 Completed {isCompleted ? '• 🏆 Practice Mode' : ''}
            </Text>
            <Text style={styles.progressPercentageText}>
              {Math.round((progressCount / 20) * 100)}%
            </Text>
          </View>
        </View>

        {/* Animated Question Display Card */}
        <Animated.View style={[styles.questionBox, { transform: [{ scale: bounceAnim }] }]}>
          {curQ?.symbol ? (
            <Text style={styles.questionNumber}>
              {curQ.num1} {curQ.symbol} {curQ.num2} = ?
            </Text>
          ) : curQ?.number ? (
            <View style={styles.evenOddPromptBox}>
              <View style={styles.mysteryBubble}>
                <Text style={styles.mysteryBubbleText}>{curQ.number}</Text>
              </View>
              <Text style={styles.mysteryHintText}>Is this number EVEN (सम) or ODD (विषम)?</Text>
            </View>
          ) : curQ?.sequence ? (
            <View style={styles.sequenceContainer}>
              <Text style={styles.sequenceTitle}>Complete the Number Sequence 🦘</Text>
              <View style={styles.sequenceRow}>
                {curQ.sequence.map((item, idx) => {
                  const isMissing = item === '❓';
                  return (
                    <View key={idx} style={[styles.sequenceChip, isMissing && styles.sequenceChipMissing]}>
                      <Text style={[styles.sequenceChipText, isMissing && styles.sequenceChipTextMissing]}>
                        {item}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </View>
          ) : (
            <View style={styles.textQuestionBox}>
              <Text style={styles.textQuestionPrompt}>{curQ?.question}</Text>
            </View>
          )}
        </Animated.View>

        {/* 4 Interactive Option Buttons */}
        <View style={styles.optionsGrid}>
          {curQ?.options?.map((option, index) => {
            const isSelected = selectedOption === option;
            const isAnswerOption = option === curQ.answer;

            let optionStyle = [styles.optionButton];
            let textStyle = [styles.optionText];

            if (showResult && isSelected) {
              if (isCorrect) {
                optionStyle.push(styles.correctOption);
                textStyle.push(styles.correctOptionText);
              } else {
                optionStyle.push(styles.wrongOption);
                textStyle.push(styles.wrongOptionText);
              }
            } else if (showResult && isAnswerOption) {
              optionStyle.push(styles.correctOption);
              textStyle.push(styles.correctOptionText);
            }

            return (
              <TouchableOpacity
                key={index}
                style={optionStyle}
                onPress={() => handleAnswerPress(option, curQ, topicId)}
                disabled={showResult}
                activeOpacity={0.7}
              >
                <Text style={textStyle}>{String(option)}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Feedback / Result Banner */}
        {showResult && (
          <Animated.View style={[styles.resultBox, { transform: [{ scale: bounceAnim }] }]}>
            <Text style={[styles.resultText, { color: isCorrect ? '#059669' : '#DC2626' }]}>
              {isCorrect ? '✅ Shabaash! Bilkul Sahi Jawab! 🎉' : '❌ Galat jawab! Sahi jawab niche dekhein:'}
            </Text>
            {!isCorrect && (
              <View style={styles.hintContainer}>
                <Text style={styles.correctAnswerText}>Sahi Jawab: {String(curQ?.answer)}</Text>
                {curQ?.hint && <Text style={styles.hintText}>💡 {curQ.hint}</Text>}
                <TouchableOpacity
                  style={styles.retryBtn}
                  onPress={() => {
                    setShowResult(false);
                    setSelectedOption(null);
                  }}
                >
                  <Text style={styles.retryBtnText}>Dobara Koshish Karein 🔄</Text>
                </TouchableOpacity>
              </View>
            )}
          </Animated.View>
        )}
      </Animated.View>
    );
  };

  // --- INTERACTIVE PLAYGROUND / SANDBOXES ---
  const renderEvenOddSandbox = () => {
    const isEven = evenOddNum % 2 === 0;
    const pairCount = Math.min(Math.floor(evenOddNum / 2), 6);
    const hasLone = evenOddNum % 2 !== 0;

    return (
      <View style={styles.sandboxContainer}>
        <View style={styles.sandboxHeader}>
          <Text style={styles.sandboxTitle}>🎮 Even & Odd Hands-On Playground</Text>
          <Text style={styles.sandboxSubtitle}>Explore numbers with dot pairs and visual inspection</Text>
        </View>

        {/* Big Mystery Number Challenge */}
        <View style={styles.mysteryNumberCard}>
          <Text style={styles.mysteryHintText}>Check any mystery number:</Text>
          <View style={styles.mysteryBubble}>
            <Text style={styles.mysteryBubbleText}>{evenOddNum}</Text>
          </View>

          <View style={styles.evenOddButtonsRow}>
            <TouchableOpacity
              activeOpacity={0.8}
              style={[styles.bigChoiceButton, { backgroundColor: '#4F46E5', borderColor: '#4338CA' }]}
              onPress={() => checkEvenOddAnswer('even')}
            >
              <Text style={styles.bigChoiceEmoji}>🟢</Text>
              <Text style={styles.bigChoiceMainText}>EVEN (सम)</Text>
              <Text style={styles.bigChoiceSubText}>Pairs with 0 leftover</Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              style={[styles.bigChoiceButton, { backgroundColor: '#E11D48', borderColor: '#BE123C' }]}
              onPress={() => checkEvenOddAnswer('odd')}
            >
              <Text style={styles.bigChoiceEmoji}>🔴</Text>
              <Text style={styles.bigChoiceMainText}>ODD (विषम)</Text>
              <Text style={styles.bigChoiceSubText}>1 lone friend left</Text>
            </TouchableOpacity>
          </View>

          {evenOddFeedback && (
            <View style={[styles.feedbackBanner, { backgroundColor: evenOddFeedback.isCorrect ? '#ECFDF5' : '#FFF1F2' }]}>
              <Text style={[styles.feedbackBannerText, { color: evenOddFeedback.isCorrect ? '#047857' : '#BE123C' }]}>
                {evenOddFeedback.text}
              </Text>
            </View>
          )}

          <View style={styles.pairsVisualBox}>
            <Text style={styles.pairsVisualTitle}>🔍 Pair Visualization:</Text>
            <View style={styles.pairsRow}>
              {Array.from({ length: pairCount }).map((_, i) => (
                <View key={i} style={styles.pairBubble}>
                  <Text style={styles.pairDot}>🔵🔵</Text>
                </View>
              ))}
              {hasLone && (
                <View style={[styles.pairBubble, styles.loneBubble]}>
                  <Text style={styles.pairDot}>🔴</Text>
                </View>
              )}
            </View>
            <Text style={styles.pairsSummaryText}>
              {isEven
                ? `${evenOddNum} divides evenly into pairs with ZERO leftover! 🎉`
                : `${evenOddNum} leaves 1 dot all alone without a pair! 🔴`}
            </Text>
          </View>

          <TouchableOpacity style={styles.newPairButton} onPress={generateNewEvenOdd}>
            <LinearGradient colors={['#6366F1', '#4F46E5']} style={styles.newPairGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
              <Icon name="shuffle" size={20} color="#fff" />
              <Text style={styles.newPairButtonText}>New Mystery Number 🎲</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* 1 to 20 Tap-to-Inspect Numbers */}
        <View style={styles.interactiveGridCard}>
          <Text style={styles.interactiveGridTitle}>👆 Tap Any Number to Inspect (1 to 20):</Text>
          <View style={styles.largeNumbersGrid}>
            {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => {
              const isNEvent = n % 2 === 0;
              const isSelected = inspectedNum === n;
              return (
                <TouchableOpacity
                  key={n}
                  activeOpacity={0.7}
                  onPress={() => {
                    Vibration.vibrate(8);
                    setInspectedNum(n);
                  }}
                  style={[
                styles.largeNumberChip, { width: largeChipWidth },
                    { backgroundColor: isNEvent ? '#4F46E5' : '#E11D48' },
                    isSelected && styles.largeNumberChipSelected,
                  ]}
                >
                  <Text style={styles.largeNumberText}>{n}</Text>
                  <Text style={styles.largeNumberTag}>{isNEvent ? 'Even' : 'Odd'}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {inspectedNum !== null && (
            <View style={styles.inspectedResultBox}>
              <Text style={styles.inspectedResultText}>
                👉 You tapped <Text style={{ fontWeight: '900', color: inspectedNum % 2 === 0 ? '#4F46E5' : '#E11D48' }}>{inspectedNum}</Text>: Ends in {inspectedNum % 10}. It is {inspectedNum % 2 === 0 ? '🟢 EVEN (सम संख्या)' : '🔴 ODD (विषम संख्या)'}!
              </Text>
            </View>
          )}
        </View>
      </View>
    );
  };

  const renderMoneySandbox = () => {
    const currentToy = shopToys[shopToyIndex];

    return (
      <View style={styles.sandboxContainer}>
        <View style={styles.sandboxHeader}>
          <Text style={styles.sandboxTitle}>💰 Piggy Bank & Toy Shop Playground</Text>
          <Text style={styles.sandboxSubtitle}>Save coins and buy toys with exact Indian money!</Text>
        </View>

        {/* Piggy Bank Card */}
        <LinearGradient colors={['#FFFBEB', '#FEF3C7']} style={styles.bigPiggyBankCard} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
          <View style={styles.piggyTopRow}>
            <Text style={styles.piggyEmoji}>🐷</Text>
            <View style={styles.piggyBalanceContainer}>
              <Text style={styles.piggyLabel}>My Piggy Bank (मेरी गुल्लक)</Text>
              <Text style={styles.piggyBalanceValue}>₹{piggyTotal}</Text>
            </View>
            <TouchableOpacity
              style={styles.emptyPiggyBtn}
              onPress={() => {
                Vibration.vibrate(15);
                setPiggyTotal(0);
                setLastCoinDropped(null);
              }}
            >
              <Icon name="refresh" size={18} color="#92400E" />
              <Text style={styles.emptyPiggyBtnText}>Empty</Text>
            </TouchableOpacity>
          </View>
          {lastCoinDropped && (
            <Text style={styles.lastDroppedToast}>✨ Dropped in piggy: {lastCoinDropped}</Text>
          )}

          <Text style={styles.coinsTapTitle}>Tap coins or notes to save in piggy:</Text>
          <View style={styles.coinsRow}>
            {[
              { val: 1, label: '₹1', bg: '#D97706' },
              { val: 2, label: '₹2', bg: '#B45309' },
              { val: 5, label: '₹5', bg: '#059669' },
              { val: 10, label: '₹10', bg: '#D97706' },
              { val: 20, label: '₹20', bg: '#EA580C' },
              { val: 50, label: '₹50', bg: '#0284C7' },
            ].map((c) => (
              <TouchableOpacity
                key={c.val}
                activeOpacity={0.8}
                style={[
                styles.coinButton, { width: coinBtnSize, height: coinBtnSize, borderRadius: coinBtnSize / 2 }, { backgroundColor: c.bg }]}
                onPress={() => dropIntoPiggyBank(c.val, c.label)}
              >
                <Text style={styles.coinText}>{c.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </LinearGradient>

        {/* Toy Shop Card */}
        <View style={styles.toyShopCard}>
          <View style={styles.toyShopHeader}>
            <Text style={styles.toyShopTitle}>🏪 Indian Toy Shop Challenge</Text>
            <TouchableOpacity
              style={styles.nextToyBtn}
              onPress={() => {
                Vibration.vibrate(10);
                setShopToyIndex((prev) => (prev + 1) % shopToys.length);
                setTrayAmount(0);
                setShopFeedback(null);
              }}
            >
              <Text style={styles.nextToyBtnText}>Next Toy ➡️</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.toyDisplayBox}>
            <Text style={styles.toyBigEmoji}>{currentToy.emoji}</Text>
            <View style={styles.toyDetails}>
              <Text style={styles.toyName}>{currentToy.name}</Text>
              <Text style={styles.toyPrice}>Price: ₹{currentToy.price}</Text>
            </View>
          </View>

          {/* Payment Tray */}
          <View style={styles.paymentTray}>
            <View style={styles.trayHeaderRow}>
              <Text style={styles.trayLabel}>Payment Tray (आपकी राशि):</Text>
              <Text style={styles.trayTotal}>₹{trayAmount}</Text>
            </View>

            {shopFeedback && (
              <View
                style={[
                  styles.shopFeedbackBox,
                  { backgroundColor: shopFeedback.isSuccess ? '#ECFDF5' : '#FFFBEB' },
                ]}
              >
                <Text
                  style={[
                    styles.shopFeedbackText,
                    { color: shopFeedback.isSuccess ? '#047857' : '#B45309' },
                  ]}
                >
                  {shopFeedback.text}
                </Text>
              </View>
            )}

            <View style={styles.trayCoinsRow}>
              {[1, 2, 5, 10, 20].map((amt) => (
                <TouchableOpacity
                  key={amt}
                  style={styles.trayAddCoinBtn}
                  activeOpacity={0.8}
                  onPress={() => addToToyTray(amt)}
                >
                  <Text style={styles.trayAddCoinText}>+₹{amt}</Text>
                </TouchableOpacity>
              ))}
              <TouchableOpacity
                style={styles.trayResetBtn}
                onPress={() => {
                  Vibration.vibrate(10);
                  setTrayAmount(0);
                  setShopFeedback(null);
                }}
              >
                <Text style={styles.trayResetBtnText}>Reset</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    );
  };

  const renderSkipCountSandbox = () => {
    const list = skipSequences[activeSkipBy];
    return (
      <View style={styles.sandboxContainer}>
        <View style={styles.sandboxHeader}>
          <Text style={styles.sandboxTitle}>🦘 Kangaroo Number Trail Playground</Text>
          <Text style={styles.sandboxSubtitle}>Tap stepping stones or hop the kangaroo along the line</Text>
        </View>

        <View style={styles.skipSelectorRow}>
          {[2, 5, 10].map((step) => {
            const isSelected = activeSkipBy === step;
            return (
              <TouchableOpacity
                key={step}
                activeOpacity={0.8}
                style={[styles.skipSelectChip, isSelected && styles.skipSelectChipActive]}
                onPress={() => {
                  Vibration.vibrate(10);
                  setActiveSkipBy(step);
                  setKangarooStep(0);
                }}
              >
                <Text style={[styles.skipSelectText, isSelected && styles.skipSelectTextActive]}>
                  Skip by +{step}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.trailCard}>
          <View style={styles.trailTopRow}>
            <Text style={styles.trailLabel}>🦘 Kangaroo at stone: {list[kangarooStep]}</Text>
            <TouchableOpacity style={styles.hopButton} onPress={handleKangarooHop} activeOpacity={0.8}>
              <LinearGradient colors={['#14B8A6', '#0D9488']} style={styles.hopGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                <Text style={styles.hopButtonText}>Hop Next 🦘</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.trailScroll}>
            {list.map((num, i) => {
              const isCurrent = kangarooStep === i;
              return (
                <View key={num} style={styles.steppingStoneWrapper}>
                  {isCurrent && <Text style={styles.kangarooAvatar}>🦘</Text>}
                  <TouchableOpacity
                    style={[styles.steppingStone, isCurrent && styles.steppingStoneActive]}
                    onPress={() => {
                      Vibration.vibrate(10);
                      setKangarooStep(i);
                    }}
                  >
                    <Text style={[styles.stoneText, isCurrent && styles.stoneTextActive]}>{num}</Text>
                  </TouchableOpacity>
                  {i < list.length - 1 && <Text style={styles.trailArrow}>→</Text>}
                </View>
              );
            })}
          </ScrollView>
        </View>
      </View>
    );
  };

  const renderFractionsSandbox = () => (
    <View style={styles.sandboxContainer}>
      <View style={styles.sandboxHeader}>
        <Text style={styles.sandboxTitle}>🍕 Visual Fractions Reference</Text>
        <Text style={styles.sandboxSubtitle}>Understanding parts of a whole pizza or circle</Text>
      </View>

      <View style={styles.fractionGrid}>
        {[1, 2, 3, 4].map((num) => (
          <View key={num} style={styles.fractionCard}>
            <View style={styles.fractionCircle}>
              <Text style={styles.fractionText}>{num}</Text>
              <Text style={styles.fractionDenominator}>/4</Text>
            </View>
            <Text style={styles.fractionName}>
              {num === 1 ? '1/4' : num === 2 ? '1/2' : num === 3 ? '3/4' : '1 (Whole)'}
            </Text>
          </View>
        ))}
      </View>

      <View style={styles.fractionExample}>
        <Text style={styles.fractionExampleText}>✨ 1/2 + 1/4 = 3/4</Text>
        <Text style={styles.fractionExampleSub}>Half plus quarter equals three quarters!</Text>
      </View>
    </View>
  );

  const renderMeasurementSandbox = () => (
    <View style={styles.sandboxContainer}>
      <View style={styles.sandboxHeader}>
        <Text style={styles.sandboxTitle}>📏 Measurement Standards & Units</Text>
        <Text style={styles.sandboxSubtitle}>Length, weight, time, and volume units</Text>
      </View>

      <View style={styles.measurementGrid}>
        <View style={styles.measurementCard}>
          <Text style={styles.measurementEmoji}>📏</Text>
          <Text style={styles.measurementName}>Length</Text>
          <Text style={styles.measurementUnit}>cm, m, km</Text>
        </View>
        <View style={styles.measurementCard}>
          <Text style={styles.measurementEmoji}>⚖️</Text>
          <Text style={styles.measurementName}>Weight</Text>
          <Text style={styles.measurementUnit}>g, kg</Text>
        </View>
        <View style={styles.measurementCard}>
          <Text style={styles.measurementEmoji}>🕐</Text>
          <Text style={styles.measurementName}>Time</Text>
          <Text style={styles.measurementUnit}>hours, minutes</Text>
        </View>
        <View style={styles.measurementCard}>
          <Text style={styles.measurementEmoji}>💧</Text>
          <Text style={styles.measurementName}>Volume</Text>
          <Text style={styles.measurementUnit}>ml, L</Text>
        </View>
      </View>

      <View style={styles.conversionBox}>
        <Text style={styles.conversionTitle}>📝 Quick Conversion Guide</Text>
        <View style={styles.conversionRow}>
          <Icon name="check-circle" size={16} color="#10B981" />
          <Text style={styles.conversionText}>1 m = 100 cm</Text>
        </View>
        <View style={styles.conversionRow}>
          <Icon name="check-circle" size={16} color="#10B981" />
          <Text style={styles.conversionText}>1 kg = 1000 g</Text>
        </View>
        <View style={styles.conversionRow}>
          <Icon name="check-circle" size={16} color="#10B981" />
          <Text style={styles.conversionText}>1 L = 1000 ml</Text>
        </View>
        <View style={styles.conversionRow}>
          <Icon name="check-circle" size={16} color="#10B981" />
          <Text style={styles.conversionText}>1 hour = 60 minutes</Text>
        </View>
      </View>
    </View>
  );

    const currentTopicConfig = MATH_TOPICS.find((t) => t.id === selectedTopic);
  const currentTopicIndex = MATH_TOPICS.findIndex((t) => t.id === selectedTopic);

  // PAGE 1: MAIN HEADINGS OVERVIEW PAGE
  if (!selectedTopic) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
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
          title={"Fun with Numbers"}
          subtitle={"Complete topics to unlock the next! 🎯"}
          levelLabel="CLASS 2"
          onBack={() => {
                Vibration.vibrate(10);
                navigation.goBack();
              }}
          rightActions={<SubjectHeaderDoneButton classKey="class2" subjectKey="maths" subjectName="Class 2 Maths" />}
          stats={[
            { icon: '', label: '🔢 Numbers & Sums' },
            { icon: '', label: '🎯 Practice' },
            { icon: '⭐', label: 'Class 2' },
          ]}
        />

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomInset + 30 }]}
        >
          <SubjectProgressBanner
            classKey="class2"
            subjectKey="maths"
            totalTopicsCount={MATH_TOPICS.length}
            accentColor="#10B981"
          />

          <View style={styles.menuIntroBanner}>
            <Text style={styles.menuIntroEmoji}>🧮✨</Text>
            <View style={styles.menuIntroTextWrap}>
              <Text style={styles.menuIntroTitle}>Maths Learning Chapters</Text>
              <Text style={styles.menuIntroSubtitle}>Tap any heading below to open its dedicated learning page:</Text>
            </View>
          </View>

          <View style={styles.headingsCardList}>
            {MATH_TOPICS.map((topic, index) => {
              const isLocked = isTopicLocked(index, topic.id);
              const isCompleted = completedTopics.includes(String(topic.id)) || ((topicProgress[topic.id] || 0) >= TOTAL_QUESTIONS_PER_TOPIC);
              const chipColor = topic.color || '#10B981';
              return (
                <TouchableOpacity
                  key={topic.id}
                  activeOpacity={0.88}
                  onPress={() => {
                    if (isLocked) {
                      const prevTopic = index > 0 ? MATH_TOPICS[index - 1] : null;
                      setLockedModal({
                        visible: true,
                        topicName: topic.name,
                        topicEmoji: topic.emoji,
                        prevTopicName: prevTopic?.name || 'Previous Topic',
                        prevTopicEmoji: prevTopic?.emoji || '🔒',
                      });
                      return;
                    }
                    Vibration.vibrate(10);
                    setSelectedTopic(topic.id);
                  }}
                  style={[
                    styles.mainHeadingCard,
                    { borderLeftColor: chipColor },
                    isLocked && styles.mainHeadingCardLocked,
                    isCompleted && styles.mainHeadingCardCompleted,
                  ]}
                >
                  <View style={styles.headingCardTop}>
                    <View style={[styles.headingIconCircle, { backgroundColor: isLocked ? '#F1F5F9' : `${chipColor}15` }]}>
                      <Text style={styles.headingEmoji}>{topic.emoji}</Text>
                    </View>
                    <View style={styles.headingTitleCol}>
                      <View style={styles.headingBadgeRow}>
                        <View style={[styles.chapterPill, { backgroundColor: isLocked ? '#E2E8F0' : `${chipColor}20` }]}>
                          <Text style={[styles.chapterPillText, { color: isLocked ? '#64748B' : chipColor }]}>
                            HEADING {index + 1}
                          </Text>
                        </View>
                        {isCompleted ? (
                          <View style={styles.completedPill}>
                            <Icon name="check-circle" size={13} color="#10B981" />
                            <Text style={styles.completedPillText}>Completed</Text>
                          </View>
                        ) : isLocked ? (
                          <View style={styles.lockedPill}>
                            <Icon name="lock" size={13} color="#94A3B8" />
                            <Text style={styles.lockedPillText}>Locked</Text>
                          </View>
                        ) : (
                          <View style={styles.openPill}>
                            <Text style={styles.openPillText}>▶️ Ready to Learn</Text>
                          </View>
                        )}
                      </View>
                      <Text style={[styles.headingNameText, isLocked && { color: '#64748B' }]}>
                        {topic.name} {topic.hindiName ? `(${topic.hindiName})` : ''}
                      </Text>
                      <Text style={styles.headingDescText}>{topic.description}</Text>
                    </View>
                  </View>

                  <View style={styles.headingCardFooter}>
                    <View style={styles.headingHighlightRow}>
                      <Text style={styles.headingHighlightText}>⭐ {topic.name}</Text>
                    </View>
                    <View style={[
                      styles.openPageBtn,
                      { backgroundColor: isLocked ? '#94A3B8' : (isCompleted ? '#10B981' : chipColor) }
                    ]}>
                      <Text style={styles.openPageBtnText}>
                        {isLocked ? 'Locked 🔒' : (isCompleted ? 'Review Page ➔' : 'Open Page ➔')}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
          <MascotFooterBanner
            prefix="Learn "
            keyword="Math"
            subtitle="with Joy!"
            rightEmoji="🔢"
            style={{ marginTop: 16, marginBottom: 8 }}
          />
        </ScrollView>

        {/* Locked Modal for Page 1 */}
        <Modal
          visible={lockedModal.visible}
          transparent
          animationType="fade"
          onRequestClose={() => setLockedModal({ ...lockedModal, visible: false })}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalEmoji}>🔒</Text>
              <Text style={styles.modalTitle}>{lockedModal.topicName} is Locked!</Text>
              <Text style={styles.modalDescription}>
                Complete {lockedModal.prevTopicEmoji} {lockedModal.prevTopicName} first to unlock this topic!
              </Text>
              <TouchableOpacity
                style={styles.modalCloseBtn}
                onPress={() => setLockedModal({ ...lockedModal, visible: false })}
              >
                <Text style={styles.modalCloseBtnText}>Got it!</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </View>
    );
  }

  // PAGE 2: DEDICATED TOPIC LEARNING PAGE
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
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
          title={`${currentTopicConfig?.name} ${currentTopicConfig?.hindiName ? `(${currentTopicConfig.hindiName})` : ''}`}
          subtitle={currentTopicConfig?.description}
          levelLabel="CLASS 2"
          onBack={() => {
              Vibration.vibrate(10);
              setSelectedTopic(null);
            }}
          rightActions={<SubjectHeaderDoneButton
            classKey="class2"
            subjectKey="maths"
            subjectName="Class 2 Maths"
          />}
          stats={[
            { icon: '', label: '🔢 Numbers & Sums' },
            { icon: '', label: '🎯 Practice' },
            { icon: '⭐', label: 'Class 2' },
          ]}
        />

      {/* Breadcrumb Bar */}
      <View style={styles.breadcrumbBar}>
        <TouchableOpacity
          style={styles.breadcrumbBackPill}
          onPress={() => {
            Vibration.vibrate(8);
            setSelectedTopic(null);
          }}
        >
          <Icon name="arrow-back" size={15} color="#10B981" />
          <Text style={[styles.breadcrumbBackPillText, { color: '#10B981' }]}>All Headings</Text>
        </TouchableOpacity>
        <Text style={styles.breadcrumbTopicInfo}>
          Heading {currentTopicIndex + 1} of {MATH_TOPICS.length}: {currentTopicConfig?.name}
        </Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomInset + 30 }]}
      >
        {/* Selected Topic 20-Question Challenge */}
        {selectedTopic && renderTopicQuiz(selectedTopic)}

        {/* Interactive Playgrounds Below the 20-Question Challenge */}
        {selectedTopic === 'even_odd' && renderEvenOddSandbox()}
        {selectedTopic === 'money' && renderMoneySandbox()}
        {selectedTopic === 'skip_count' && renderSkipCountSandbox()}
        {selectedTopic === 'fractions' && renderFractionsSandbox()}
        {selectedTopic === 'measurement' && renderMeasurementSandbox()}

        {/* Topic Unlock Bar */}
        {selectedTopic && (
          <TopicUnlockBar
            classKey="class2"
            subjectKey="maths"
            topicId={selectedTopic}
            topicName={MATH_TOPICS.find((t) => t.id === selectedTopic)?.name}
            nextTopicId={
              MATH_TOPICS.findIndex((t) => t.id === selectedTopic) < MATH_TOPICS.length - 1
                ? MATH_TOPICS[MATH_TOPICS.findIndex((t) => t.id === selectedTopic) + 1]?.id
                : null
            }
            nextTopicName={
              MATH_TOPICS.findIndex((t) => t.id === selectedTopic) < MATH_TOPICS.length - 1
                ? MATH_TOPICS[MATH_TOPICS.findIndex((t) => t.id === selectedTopic) + 1]?.name
                : ''
            }
            isCompleted={
              completedTopics.includes(String(selectedTopic)) ||
              (topicProgress[selectedTopic] && topicProgress[selectedTopic] >= TOTAL_QUESTIONS_PER_TOPIC)
            }
            isLastTopic={MATH_TOPICS.findIndex((t) => t.id === selectedTopic) === MATH_TOPICS.length - 1}
            totalTopicsCount={MATH_TOPICS.length}
            accentColor={MATH_TOPICS.find((t) => t.id === selectedTopic)?.color || '#10B981'}
            onComplete={(res, nextId) => {
              if (res?.completedTopics) {
                setCompletedTopics(res.completedTopics);
              } else {
                setCompletedTopics((prev) =>
                  prev.includes(String(selectedTopic)) ? prev : [...prev, String(selectedTopic)]
                );
              }
              if (nextId) {
                setSelectedTopic(nextId);
              } else {
                setSelectedTopic(null);
              }
            }}
          />
        )}
      </ScrollView>

      {/* Locked Topic Alert Modal */}
      <Modal
        visible={lockedModal.visible}
        transparent
        animationType="fade"
        onRequestClose={() => setLockedModal({ ...lockedModal, visible: false })}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalEmoji}>🔒</Text>
            <Text style={styles.modalTitle}>{lockedModal.topicName} is Locked!</Text>
            <Text style={styles.modalDescription}>
              Complete {lockedModal.prevTopicEmoji} {lockedModal.prevTopicName} first to unlock this topic!
            </Text>
            <TouchableOpacity
              style={styles.modalCloseBtn}
              onPress={() => setLockedModal({ ...lockedModal, visible: false })}
            >
              <Text style={styles.modalCloseBtnText}>Got it!</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Celebration Modal */}
      <Modal
        visible={celebrationModal.visible}
        transparent
        animationType="slide"
        onRequestClose={() => setCelebrationModal({ ...celebrationModal, visible: false })}
      >
        <View style={styles.celebrationOverlay}>
          <View style={styles.celebrationCard}>
            <Text style={styles.celebrationStars}>🌟 🌟 🌟</Text>
            <Text style={styles.celebrationEmoji}>🎉</Text>
            <Text style={styles.celebrationTitle}>Topic Completed!</Text>
            <Text style={styles.celebrationSubtitle}>
              Great job on finishing {celebrationModal.topicName}!
            </Text>

            {celebrationModal.nextTopicId ? (
              <TouchableOpacity
                style={styles.celebrationPrimaryBtn}
                onPress={() => {
                  Vibration.vibrate(10);
                  const nextId = celebrationModal.nextTopicId;
                  setCelebrationModal({ ...celebrationModal, visible: false });
                  setSelectedTopic(nextId);
                  setShowResult(false);
                  setSelectedOption(null);
                }}
                activeOpacity={0.85}
              >
                <LinearGradient
                  colors={['#10B981', '#059669']}
                  style={styles.celebrationBtnGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <Text style={styles.celebrationPrimaryBtnText}>
                    Start {celebrationModal.nextTopicName} ➡️
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            ) : null}

            <TouchableOpacity
              style={styles.celebrationSecondaryBtn}
              onPress={() => {
                Vibration.vibrate(8);
                setCelebrationModal({ ...celebrationModal, visible: false });
              }}
              activeOpacity={0.7}
            >
              <Text style={styles.celebrationSecondaryBtnText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};


const styles = StyleSheet.create({
  menuIntroBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 14,
    marginBottom: 12,
    padding: 15,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: '#E0E7FF',
    elevation: 4,
    shadowColor: '#4338CA',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  menuIntroEmoji: {
    fontSize: moderateScale(30),
    marginRight: 13,
  },
  menuIntroTextWrap: {
    flex: 1,
  },
  menuIntroTitle: {
    fontSize: moderateScale(16),
    fontWeight: '900',
    color: '#0F172A',
    letterSpacing: 0.3,
  },
  menuIntroSubtitle: {
    fontSize: moderateScale(12),
    fontWeight: '600',
    color: '#6366F1',
    marginTop: 3,
  },
  headingsCardList: {
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 20,
  },
  mainHeadingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 16,
    marginBottom: 15,
    borderLeftWidth: 6,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    elevation: 4,
    shadowColor: '#1E293B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
  },
  mainHeadingCardCompleted: {
    borderColor: '#86EFAC',
    backgroundColor: '#F0FDF4',
    borderLeftColor: '#10B981',
    shadowColor: '#10B981',
    shadowOpacity: 0.12,
  },
  headingCardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  headingIconCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 13,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.95)',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  headingEmoji: {
    fontSize: moderateScale(27),
  },
  headingTitleCol: {
    flex: 1,
  },
  headingBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 5,
  },
  chapterPill: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 1,
  },
  chapterPillText: {
    fontSize: moderateScale(10.5),
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  completedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCFCE7',
    borderWidth: 1,
    borderColor: '#86EFAC',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    gap: 3.5,
  },
  completedPillText: {
    fontSize: moderateScale(11),
    fontWeight: '800',
    color: '#15803D',
  },
  lockedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    gap: 3.5,
  },
  lockedPillText: {
    fontSize: moderateScale(11),
    fontWeight: '800',
    color: '#64748B',
  },
  openPill: {
    backgroundColor: '#EEF2FF',
    borderWidth: 1,
    borderColor: '#C7D2FE',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  openPillText: {
    fontSize: moderateScale(11),
    fontWeight: '800',
    color: '#4338CA',
  },
  cardSpeakerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
    marginLeft: 'auto',
    elevation: 1.5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  cardSpeakerPillText: {
    fontSize: moderateScale(11),
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  headingNameText: {
    fontSize: moderateScale(17),
    fontWeight: '900',
    color: '#0F172A',
    marginBottom: 3,
    letterSpacing: 0.2,
  },
  headingDescText: {
    fontSize: moderateScale(12.5),
    fontWeight: '500',
    color: '#475569',
    lineHeight: 18,
  },
  headingCardFooter: {
    marginTop: 13,
    paddingTop: 11,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  headingHighlightRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 4.5,
    borderRadius: 10,
    marginRight: 6,
  },
  headingHighlightText: {
    fontSize: moderateScale(11.5),
    fontWeight: '700',
    color: '#475569',
  },
  openPageBtn: {
    paddingHorizontal: 15,
    paddingVertical: 8.5,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.16,
    shadowRadius: 4,
  },
  openPageBtnText: {
    color: '#FFFFFF',
    fontSize: moderateScale(12.5),
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  breadcrumbBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 11,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1.5,
    borderBottomColor: '#F1F5F9',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
  },
  breadcrumbBackPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    gap: 5,
    elevation: 1.5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 2,
  },
  breadcrumbBackPillText: {
    fontSize: moderateScale(12.5),
    fontWeight: '900',
    color: '#059669',
  },
  breadcrumbTopicInfo: {
    fontSize: moderateScale(12),
    fontWeight: '800',
    color: '#475569',
  },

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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gradeBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    paddingHorizontal: 12,
    paddingVertical: 3.5,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    marginBottom: 4,
    alignSelf: 'center',
  },
  gradeBadgeText: {
    color: '#FFFFFF',
    fontSize: moderateScale(11),
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  title: {
    fontSize: moderateScale(22),
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: moderateScale(13),
    color: 'rgba(255, 255, 255, 0.9)',
    marginTop: 3,
    textAlign: 'center',
  },
  scrollContent: {
    width: '100%',
    maxWidth: 860,
    alignSelf: 'center',
    paddingTop: 16,
    paddingHorizontal: 16,
  },
  topicsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  topicCardWrapper: {
    width: '31%',
    marginBottom: 12,
  },
  topicCardTouchable: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 10,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    minHeight: 110,
    justifyContent: 'center',
    position: 'relative',
  },
  topicCardLocked: {
    backgroundColor: '#F8FAFC',
    borderColor: '#E2E8F0',
    opacity: 0.78,
  },
  lockBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: '#FEE2E2',
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneBadge: {
    position: 'absolute',
    top: 5,
    right: 5,
    backgroundColor: '#ECFDF5',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 8,
    gap: 2,
  },
  doneBadgeText: {
    fontSize: moderateScale(9),
    fontWeight: '800',
    color: '#059669',
  },
  inProgressBadge: {
    position: 'absolute',
    top: 5,
    right: 5,
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 8,
  },
  inProgressBadgeText: {
    fontSize: moderateScale(9),
    fontWeight: '800',
    color: '#2563EB',
  },
  topicIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  topicTextContainer: {
    alignItems: 'center',
  },
  topicTitle: {
    fontSize: moderateScale(11),
    fontWeight: '700',
    color: '#1E293B',
    textAlign: 'center',
  },
  topicSubtitle: {
    fontSize: moderateScale(9.5),
    color: '#64748B',
    marginTop: 2,
    textAlign: 'center',
  },
  activeIndicator: {
    position: 'absolute',
    bottom: -6,
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // 20-Question Challenge Card
  contentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 18,
    marginBottom: 18,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  operationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  operationTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  operationEmoji: {
    fontSize: moderateScale(26),
  },
  contentCardTitle: {
    fontSize: moderateScale(18),
    fontWeight: '800',
    color: '#0F172A',
  },
  contentCardSubtitle: {
    fontSize: moderateScale(12),
    color: '#64748B',
    marginTop: 1,
  },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    gap: 4,
  },
  resetButtonText: {
    fontSize: moderateScale(12),
    color: '#EF4444',
    fontWeight: '700',
  },

  // Progress Container
  quizProgressContainer: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  quizProgressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  questionCountBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  questionCount: {
    fontSize: moderateScale(12),
    fontWeight: '800',
  },
  scoreBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    gap: 4,
  },
  scoreText: {
    fontSize: moderateScale(12),
    fontWeight: '800',
    color: '#92400E',
  },
  progressBarTrack: {
    height: 8,
    backgroundColor: '#E2E8F0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarIndicator: {
    height: '100%',
    borderRadius: 4,
  },
  progressTextRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  progressCounterText: {
    fontSize: moderateScale(11),
    fontWeight: '700',
    color: '#475569',
  },
  progressPercentageText: {
    fontSize: moderateScale(11),
    fontWeight: '800',
    color: '#10B981',
  },

  // Question Box
  questionBox: {
    backgroundColor: '#F1F5F9',
    borderRadius: 18,
    paddingVertical: 22,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  questionNumber: {
    fontSize: moderateScale(34),
    fontWeight: '900',
    color: '#0F172A',
    letterSpacing: 1.5,
  },
  evenOddPromptBox: {
    alignItems: 'center',
  },
  sequenceContainer: {
    alignItems: 'center',
  },
  sequenceTitle: {
    fontSize: moderateScale(13),
    fontWeight: '700',
    color: '#475569',
    marginBottom: 10,
  },
  sequenceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  sequenceChip: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#14B8A6',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 8,
    minWidth: 46,
    alignItems: 'center',
  },
  sequenceChipMissing: {
    backgroundColor: '#FEF3C7',
    borderColor: '#D97706',
    borderStyle: 'dashed',
  },
  sequenceChipText: {
    fontSize: moderateScale(18),
    fontWeight: '900',
    color: '#0D9488',
  },
  sequenceChipTextMissing: {
    color: '#D97706',
  },
  textQuestionBox: {
    alignItems: 'center',
  },
  textQuestionPrompt: {
    fontSize: moderateScale(16),
    fontWeight: '800',
    color: '#1E293B',
    textAlign: 'center',
    lineHeight: 24,
  },

  // Options Grid
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  optionButton: {
    width: '47.5%',
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#E2E8F0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  correctOption: {
    backgroundColor: '#ECFDF5',
    borderColor: '#10B981',
  },
  wrongOption: {
    backgroundColor: '#FEF2F2',
    borderColor: '#EF4444',
  },
  optionText: {
    fontSize: moderateScale(18),
    fontWeight: '800',
    color: '#1E293B',
    textAlign: 'center',
  },
  correctOptionText: {
    color: '#059669',
  },
  wrongOptionText: {
    color: '#DC2626',
  },

  // Result Box
  resultBox: {
    marginTop: 18,
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  resultText: {
    fontSize: moderateScale(15),
    fontWeight: '800',
    textAlign: 'center',
  },
  hintContainer: {
    marginTop: 8,
    alignItems: 'center',
    width: '100%',
  },
  correctAnswerText: {
    fontSize: moderateScale(14),
    fontWeight: '800',
    color: '#059669',
    marginTop: 2,
  },
  hintText: {
    fontSize: moderateScale(12.5),
    color: '#64748B',
    marginTop: 4,
    textAlign: 'center',
  },
  retryBtn: {
    marginTop: 10,
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
  },
  retryBtnText: {
    color: '#2563EB',
    fontWeight: '800',
    fontSize: moderateScale(13),
  },

  // Sandbox Containers
  sandboxContainer: {
    marginTop: 6,
    marginBottom: 20,
  },
  sandboxHeader: {
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  sandboxTitle: {
    fontSize: moderateScale(16),
    fontWeight: '800',
    color: '#0F172A',
  },
  sandboxSubtitle: {
    fontSize: moderateScale(12),
    color: '#64748B',
    marginTop: 2,
  },

  // Even & Odd Sandbox Styles
  mysteryNumberCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 14,
  },
  mysteryHintText: {
    fontSize: moderateScale(13),
    color: '#64748B',
    fontWeight: '600',
    marginBottom: 8,
  },
  mysteryBubble: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#FEF3C7',
    borderWidth: 3,
    borderColor: '#F59E0B',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  mysteryBubbleText: {
    fontSize: moderateScale(30),
    fontWeight: '900',
    color: '#B45309',
  },
  evenOddButtonsRow: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  bigChoiceButton: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 10,
    borderRadius: 16,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bigChoiceMainText: {
    fontSize: moderateScale(15),
    fontWeight: '900',
    color: '#FFFFFF',
  },
  bigChoiceSubText: {
    fontSize: moderateScale(10),
    color: 'rgba(255, 255, 255, 0.85)',
    marginTop: 2,
  },
  feedbackBanner: {
    width: '100%',
    padding: 12,
    borderRadius: 12,
    marginTop: 12,
    alignItems: 'center',
  },
  feedbackBannerText: {
    fontSize: moderateScale(13),
    fontWeight: '800',
    textAlign: 'center',
  },
  pairsVisualBox: {
    width: '100%',
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    padding: 12,
    marginTop: 12,
    alignItems: 'center',
  },
  pairsVisualTitle: {
    fontSize: moderateScale(12),
    fontWeight: '700',
    color: '#475569',
    marginBottom: 8,
  },
  pairsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 6,
  },
  pairBubble: {
    backgroundColor: '#EEF2FF',
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 3,
  },
  loneBubble: {
    backgroundColor: '#FFE4E6',
  },
  pairDot: {
    fontSize: moderateScale(14),
  },
  pairsSummaryText: {
    fontSize: moderateScale(11.5),
    color: '#64748B',
    marginTop: 8,
    textAlign: 'center',
    fontWeight: '600',
  },
  newPairButton: {
    marginTop: 14,
    borderRadius: 14,
    overflow: 'hidden',
    width: '100%',
  },
  newPairGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 8,
  },
  newPairButtonText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: moderateScale(14),
  },
  interactiveGridCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  interactiveGridTitle: {
    fontSize: moderateScale(13),
    fontWeight: '700',
    color: '#334155',
    marginBottom: 10,
  },
  largeNumbersGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
  },
  largeNumberChipSelected: {
    borderWidth: 3,
    borderColor: '#FACC15',
  },
  largeNumberText: {
    color: '#FFFFFF',
    fontSize: moderateScale(15),
    fontWeight: '900',
  },
  largeNumberTag: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: moderateScale(9),
    fontWeight: '700',
  },
  inspectedResultBox: {
    marginTop: 12,
    backgroundColor: '#F1F5F9',
    padding: 12,
    borderRadius: 12,
  },
  inspectedResultText: {
    fontSize: moderateScale(13),
    color: '#1E293B',
    fontWeight: '600',
    textAlign: 'center',
  },

  // Money Sandbox Styles
  bigPiggyBankCard: {
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#FDE68A',
    marginBottom: 14,
  },
  piggyTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  piggyEmoji: {
    fontSize: moderateScale(36),
  },
  piggyBalanceContainer: {
    flex: 1,
    marginLeft: 12,
  },
  piggyLabel: {
    fontSize: moderateScale(12),
    color: '#92400E',
    fontWeight: '700',
  },
  piggyBalanceValue: {
    fontSize: moderateScale(26),
    fontWeight: '900',
    color: '#B45309',
  },
  emptyPiggyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FDE68A',
    gap: 4,
  },
  emptyPiggyBtnText: {
    fontSize: moderateScale(12),
    fontWeight: '700',
    color: '#92400E',
  },
  lastDroppedToast: {
    fontSize: moderateScale(12),
    color: '#059669',
    fontWeight: '700',
    marginTop: 6,
  },
  coinsTapTitle: {
    fontSize: moderateScale(12),
    fontWeight: '700',
    color: '#78350F',
    marginTop: 12,
    marginBottom: 8,
  },
  coinsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  coinButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  coinText: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: moderateScale(12),
  },
  toyShopCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  toyShopHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  toyShopTitle: {
    fontSize: moderateScale(14),
    fontWeight: '800',
    color: '#0F172A',
  },
  nextToyBtn: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  nextToyBtnText: {
    fontSize: moderateScale(11.5),
    fontWeight: '700',
    color: '#0284C7',
  },
  toyDisplayBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
  },
  toyBigEmoji: {
    fontSize: moderateScale(34),
    marginRight: 14,
  },
  toyDetails: {
    flex: 1,
  },
  toyName: {
    fontSize: moderateScale(15),
    fontWeight: '800',
    color: '#0F172A',
  },
  toyPrice: {
    fontSize: moderateScale(13),
    fontWeight: '800',
    color: '#EA580C',
    marginTop: 2,
  },
  paymentTray: {
    backgroundColor: '#FFFBEB',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#FEF3C7',
  },
  trayHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  trayLabel: {
    fontSize: moderateScale(12),
    fontWeight: '700',
    color: '#92400E',
  },
  trayTotal: {
    fontSize: moderateScale(18),
    fontWeight: '900',
    color: '#B45309',
  },
  shopFeedbackBox: {
    padding: 8,
    borderRadius: 8,
    marginBottom: 8,
  },
  shopFeedbackText: {
    fontSize: moderateScale(11.5),
    fontWeight: '700',
    textAlign: 'center',
  },
  trayCoinsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  trayAddCoinBtn: {
    backgroundColor: '#D97706',
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 10,
  },
  trayAddCoinText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: moderateScale(11),
  },
  trayResetBtn: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  trayResetBtnText: {
    color: '#EF4444',
    fontWeight: '800',
    fontSize: moderateScale(11),
  },

  // Skip Counting Sandbox Styles
  skipSelectorRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  skipSelectChip: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
  },
  skipSelectChipActive: {
    backgroundColor: '#0D9488',
  },
  skipSelectText: {
    fontSize: moderateScale(12),
    fontWeight: '700',
    color: '#475569',
  },
  skipSelectTextActive: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  trailCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  trailTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  trailLabel: {
    fontSize: moderateScale(13),
    fontWeight: '800',
    color: '#0F172A',
  },
  hopButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  hopGradient: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  hopButtonText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: moderateScale(12),
  },
  trailScroll: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  steppingStoneWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
  },
  kangarooAvatar: {
    position: 'absolute',
    top: -24,
    left: 12,
    fontSize: moderateScale(18),
  },
  steppingStone: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F1F5F9',
    borderWidth: 2,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stoneText: {
    fontSize: moderateScale(14),
    fontWeight: '800',
    color: '#334155',
  },
  stoneTextActive: {
    color: '#0F766E',
    fontWeight: '900',
  },
  trailArrow: {
    marginHorizontal: 4,
    color: '#94A3B8',
    fontSize: moderateScale(14),
    fontWeight: '800',
  },

  // Fractions Sandbox Styles
  fractionGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  fractionCard: {
    width: '23%',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  fractionCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#EDE9FE',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  fractionText: {
    fontSize: moderateScale(13),
    fontWeight: '900',
    color: '#7C3AED',
  },
  fractionDenominator: {
    fontSize: moderateScale(9),
    fontWeight: '700',
    color: '#8B5CF6',
  },
  fractionName: {
    fontSize: moderateScale(10.5),
    fontWeight: '800',
    color: '#4B5563',
  },
  fractionExample: {
    backgroundColor: '#FAF5FF',
    borderRadius: 12,
    padding: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F3E8FF',
  },
  fractionExampleText: {
    fontSize: moderateScale(13),
    fontWeight: '800',
    color: '#6B21A8',
  },
  fractionExampleSub: {
    fontSize: moderateScale(11),
    color: '#7E22CE',
    marginTop: 2,
  },

  // Measurement Sandbox Styles
  measurementGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  measurementCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 8,
  },
  measurementEmoji: {
    fontSize: moderateScale(24),
    marginBottom: 4,
  },
  measurementName: {
    fontSize: moderateScale(13),
    fontWeight: '800',
    color: '#1E293B',
  },
  measurementUnit: {
    fontSize: moderateScale(11),
    color: '#64748B',
    marginTop: 2,
  },
  conversionBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  conversionTitle: {
    fontSize: moderateScale(13),
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 8,
  },
  conversionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  conversionText: {
    fontSize: moderateScale(12),
    color: '#334155',
    fontWeight: '600',
  },

  // MODAL STYLES (Locked & Celebration)
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  lockedModalCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 22,
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
  },
  lockedIconWrapper: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FEE2E2',
    borderWidth: 2,
    borderColor: '#FCA5A5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  lockedBigEmoji: {
    fontSize: moderateScale(30),
  },
  lockedModalTitle: {
    fontSize: moderateScale(19),
    fontWeight: '900',
    color: '#0F172A',
    textAlign: 'center',
  },
  lockedModalSubtitle: {
    fontSize: moderateScale(13.5),
    color: '#475569',
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 20,
  },
  lockedHighlight: {
    fontWeight: '900',
    color: '#EF4444',
  },
  lockedProgressBox: {
    width: '100%',
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    padding: 12,
    marginTop: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  lockedProgressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  lockedProgressLabel: {
    fontSize: moderateScale(12),
    fontWeight: '700',
    color: '#475569',
  },
  lockedProgressCount: {
    fontSize: moderateScale(12),
    fontWeight: '800',
    color: '#059669',
  },
  lockedProgressBarBg: {
    height: 8,
    backgroundColor: '#E2E8F0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  lockedProgressBarFill: {
    height: '100%',
    backgroundColor: '#10B981',
    borderRadius: 4,
  },
  lockedProgressHint: {
    fontSize: moderateScale(11),
    color: '#64748B',
    marginTop: 6,
    textAlign: 'center',
    fontWeight: '600',
  },
  lockedPrimaryBtn: {
    width: '100%',
    borderRadius: 14,
    overflow: 'hidden',
    marginTop: 18,
  },
  lockedBtnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 13,
    gap: 8,
  },
  lockedPrimaryBtnText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: moderateScale(14.5),
  },
  lockedSecondaryBtn: {
    marginTop: 10,
    paddingVertical: 8,
    paddingHorizontal: 20,
  },
  lockedSecondaryBtnText: {
    fontSize: moderateScale(13),
    color: '#64748B',
    fontWeight: '700',
  },

  // Celebration Modal Styles
  celebrationCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 22,
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
  },
  trophyWrapper: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#FEF3C7',
    borderWidth: 3,
    borderColor: '#F59E0B',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  trophyEmoji: {
    fontSize: moderateScale(36),
  },
  celebrationTitle: {
    fontSize: moderateScale(20),
    fontWeight: '900',
    color: '#0F172A',
    textAlign: 'center',
  },
  celebrationSubtitle: {
    fontSize: moderateScale(13.5),
    color: '#475569',
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 20,
  },
  celebrationHighlight: {
    color: '#10B981',
    fontWeight: '900',
  },
  unlockedNextCard: {
    width: '100%',
    backgroundColor: '#ECFDF5',
    borderRadius: 14,
    padding: 14,
    marginTop: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  unlockedNextTag: {
    fontSize: moderateScale(11),
    fontWeight: '900',
    color: '#059669',
    letterSpacing: 0.6,
  },
  unlockedNextTitle: {
    fontSize: moderateScale(17),
    fontWeight: '900',
    color: '#065F46',
    marginTop: 4,
  },
  unlockedNextSub: {
    fontSize: moderateScale(12),
    color: '#047857',
    marginTop: 2,
  },
  celebrationPrimaryBtn: {
    width: '100%',
    borderRadius: 14,
    overflow: 'hidden',
    marginTop: 18,
  },
  celebrationBtnGradient: {
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  celebrationSecondaryBtn: {
    marginTop: 10,
    paddingVertical: 8,
    paddingHorizontal: 20,
  },
  celebrationSecondaryBtnText: {
    fontSize: moderateScale(13),
    color: '#64748B',
    fontWeight: '700',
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

export default Class2MathsScreen;
