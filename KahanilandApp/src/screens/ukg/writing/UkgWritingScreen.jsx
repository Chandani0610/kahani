// src/screens/ukg/writing/UkgWritingScreen.jsx
import React, { useState, useRef, useEffect, useCallback, useMemo, memo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Animated,
  Vibration,
  Modal,
  StatusBar,
  BackHandler,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import SoundHelper from '../../../utils/SoundHelper';
import safeStorage from '../../../utils/storage';
import { useScreenInsets } from '../../../hooks/useScreenInsets';

const STORAGE_KEY = '@kahaniland_ukg_writing_progress';

// ============================================================
// IMPORT MODULARIZED UKG WRITING DATASETS
// ============================================================
import {
  ALPHABET_DATA,
  NUMBERS_DATA,
  SHAPES_DATA,
  CVC_WORDS_DATA,
  SIGHT_WORDS_DATA,
  SENTENCES_DATA,
  QUIZ_QUESTIONS,
  TABS,
  UKG_WRITING_ACTIVITIES,
} from './ukgWritingData';
import WritingCanvas from './WritingCanvas';

// ============================================================
// UKG WRITING HUB GRID ACTIVITY CARD
// ============================================================
const WritingActivityCard = memo(({ activity, onPress, width: cardWidth }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, { toValue: 0.94, friction: 4, useNativeDriver: true }).start();
    try { Vibration.vibrate(8); } catch (_) {}
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, { toValue: 1, friction: 3, tension: 40, useNativeDriver: true }).start();
  };

  return (
    <Animated.View style={[styles.hubCardWrapper, { width: cardWidth, transform: [{ scale: scaleAnim }] }]}>
      <TouchableOpacity
        activeOpacity={0.92}
        delayPressIn={0}
        delayPressOut={0}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={() => onPress(activity)}
        style={[
          styles.hubCardTouchable,
          {
            borderColor: activity.gradient?.[0] ? `${activity.gradient[0]}55` : '#E2E8F0',
            borderBottomColor: activity.gradient?.[1] ? `${activity.gradient[1]}75` : '#CBD5E1',
          },
        ]}
      >
        <LinearGradient
          colors={activity.gradient || ['#38BDF8', '#0284C7']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hubCardTopBar}
        >
          <View style={styles.hubIconBubble}>
            <Text style={styles.hubCardEmoji}>{activity.icon}</Text>
          </View>
          <View style={styles.hubBadgePill}>
            <Text style={styles.hubBadgeText}>{activity.badge}</Text>
          </View>
        </LinearGradient>

        <View style={styles.hubCardBody}>
          <View style={[styles.hubTaglineBadge, { backgroundColor: `${activity.color}18` }]}>
            <Text style={[styles.hubCardTagline, { color: activity.color }]} numberOfLines={1}>
              {activity.tagline || 'PRACTICE'}
            </Text>
          </View>
          <Text style={styles.hubCardTitle} numberOfLines={1}>
            {activity.title}
          </Text>
          <Text style={styles.hubCardSubtitle} numberOfLines={2}>
            {activity.subtitle}
          </Text>
        </View>

        <View style={styles.hubCardFooterWrap}>
          <LinearGradient
            colors={activity.gradient || ['#38BDF8', '#0284C7']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.hubActionPill}
          >
            <View style={styles.hubActionPillLeft}>
              <MaterialIcons
                name={activity.materialIcon || 'edit'}
                size={13}
                color="#FFFFFF"
              />
              <Text style={styles.hubActionPillText}>
                {activity.type === 'route' && activity.id === 'drawing_studio'
                  ? 'Draw 🎨'
                  : activity.id === 'quiz'
                  ? 'Play 🎮'
                  : 'Practice ✍️'}
              </Text>
            </View>
            <View style={styles.hubActionArrowCircle}>
              <MaterialIcons name="arrow-forward" size={11} color={activity.color} />
            </View>
          </LinearGradient>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
});

// ============================================================
// ANIMATED MEMOIZED CARD COMPONENTS
// ============================================================
const WritingCard = memo(({ item, onPress, type = 'letter' }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, { toValue: 0.92, friction: 4, useNativeDriver: true }).start();
    try { Vibration.vibrate(8); } catch (_) {}
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, { toValue: 1, friction: 3, tension: 40, useNativeDriver: true }).start();
  };

  const displayText =
    type === 'letter'
      ? item.letter
      : type === 'number'
      ? item.number
      : type === 'shape'
      ? item.letter
      : item.word?.[0] || 'A';

  const badgeText =
    type === 'letter'
      ? item.caseText
      : type === 'number'
      ? item.word
      : type === 'shape'
      ? item.caseText
      : item.caseText || 'Word';

  const titleText = item.word;

  return (
    <Animated.View style={[styles.gridCardWrapper, { transform: [{ scale: scaleAnim }] }]}>
      <TouchableOpacity
        activeOpacity={0.85}
        delayPressIn={0}
        delayPressOut={0}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={() => onPress(item)}
        style={[
          styles.whiteCard,
          {
            backgroundColor: item.bgPastel,
            borderColor: item.borderColor,
            borderBottomColor: item.borderColor ? `${item.borderColor}` : '#CBD5E1',
          },
        ]}
      >
        <View style={styles.cardTopRow}>
          <LinearGradient
            colors={item.gradient || ['#38BDF8', '#0284C7']}
            style={styles.letterBubble}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Text style={styles.letterBubbleText}>{displayText}</Text>
          </LinearGradient>
          <View style={[styles.pillChip, { borderColor: item.borderColor }]}>
            <Text style={[styles.pillChipText, { color: item.accentColor }]}>
              {badgeText}
            </Text>
          </View>
        </View>

        <View style={styles.cardEmojiStage}>
          <Text style={styles.cardEmoji}>{item.emoji}</Text>
        </View>

        <Text numberOfLines={1} style={styles.cardWordTitle}>
          {titleText}
        </Text>

        <LinearGradient
          colors={item.gradient || [item.accentColor, item.accentColor]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.cardActionButton}
        >
          <MaterialIcons name="edit" size={13} color="#FFFFFF" />
          <Text style={styles.cardActionText}>Trace & Write ✏️</Text>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
});

const SentenceRowCard = memo(({ item, onPress, onSpeak }) => {
  return (
    <View
      style={[
        styles.sentenceRowCard,
        {
          backgroundColor: item.bgPastel,
          borderColor: item.borderColor,
          borderBottomColor: item.borderColor ? `${item.borderColor}` : '#CBD5E1',
        },
      ]}
    >
      <LinearGradient
        colors={item.gradient || ['#38BDF8', '#0284C7']}
        style={styles.sentenceIconCircle}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Text style={styles.sentenceIconEmoji}>{item.emoji}</Text>
      </LinearGradient>

      <TouchableOpacity
        style={styles.sentenceTextCol}
        onPress={() => onPress(item)}
        activeOpacity={0.75}
        delayPressIn={0}
        delayPressOut={0}
      >
        <Text style={styles.sentenceMainText}>{item.sentence}</Text>
        <View style={styles.sentenceTargetRow}>
          <View style={[styles.sentenceTargetBadge, { borderColor: item.borderColor }]}>
            <Text style={[styles.sentenceTargetLabel, { color: item.accentColor }]}>
              ✍️ Target: <Text style={styles.sentenceTargetBold}>{item.targetWord}</Text>
            </Text>
          </View>
        </View>
      </TouchableOpacity>

      <View style={styles.sentenceActionBtns}>
        <TouchableOpacity
          style={[styles.sentenceMiniBtn, { backgroundColor: item.accentColor }]}
          onPress={() => onSpeak(item)}
          activeOpacity={0.8}
        >
          <MaterialIcons name="volume-up" size={17} color="#FFFFFF" />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.sentenceMiniBtn, styles.sentenceEditBtnDark]}
          onPress={() => onPress(item)}
          activeOpacity={0.8}
        >
          <MaterialIcons name="edit" size={17} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </View>
  );
});

// ============================================================
// HELPER: GET FULL WORD GUIDE TEXT FOR UKG COPYBOOK
// ============================================================
const getFullWordGuideText = item => {
  if (!item) return '';
  // UKG Focus: Write only the full target word (e.g. "Apple", "Ball", "One", "Cat")
  if (item.word) {
    return item.word;
  }
  // Sentences: "I can see the sun."
  if (item.sentence) {
    return item.sentence;
  }
  return item.letter || item.number || '';
};

// ============================================================
// MAIN COMPONENT
// ============================================================
export default function UkgWritingScreen({ navigation }) {
  const { statusBarHeight, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const { width } = useWindowDimensions();
  const scale = Math.min(Math.max(width / 375, 0.85), 1.25);

  // Common Grid Layout state: null means Grid Hub showing all views/cards
  const [selectedView, setSelectedView] = useState(null);
  const [activeTab, setActiveTab] = useState('letters');
  const [selectedItem, setSelectedItem] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [userInput, setUserInput] = useState('');

  // Interactive Handwriting Slate Modal State
  const [modalMode, setModalMode] = useState('handwriting'); // 'handwriting' | 'typing'
  const [modalStrokes, setModalStrokes] = useState(0);
  const [celebrationVisible, setCelebrationVisible] = useState(false);
  const [currentCategoryItems, setCurrentCategoryItems] = useState(ALPHABET_DATA);
  const [currentItemIndex, setCurrentItemIndex] = useState(0);

  // Free Pad Mode State
  const [padMode, setPadMode] = useState('handwriting'); // 'handwriting' | 'typing'
  const [padShowFourLines, setPadShowFourLines] = useState(true);
  const [padText, setPadText] = useState('');

  // Quiz State
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [quizSelectedOption, setQuizSelectedOption] = useState(null);
  const [quizIsAnswered, setQuizIsAnswered] = useState(false);
  const [quizFinished, setQuizFinished] = useState(false);

  const saveWritingProgress = useCallback(async (index, score) => {
    try {
      await safeStorage.setItem(STORAGE_KEY, {
        quizIndex: index,
        quizScore: score,
        lastUpdated: Date.now(),
      });
    } catch (err) {
      console.warn('Failed to save UKG writing progress:', err);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    const loadSavedProgress = async () => {
      try {
        const raw = await safeStorage.getItem(STORAGE_KEY);
        if (raw && isMounted) {
          const data = typeof raw === 'string' ? JSON.parse(raw) : raw;
          if (data) {
            const savedIdx = typeof data.quizIndex === 'number' ? data.quizIndex : 0;
            const savedScore = typeof data.quizScore === 'number' ? data.quizScore : 0;
            if (savedIdx > 0 && savedIdx < QUIZ_QUESTIONS.length) {
              setQuizIndex(savedIdx);
              setQuizScore(savedScore);
            }
          }
        }
      } catch (err) {
        console.warn('Failed to load UKG writing progress:', err);
      }
    };
    loadSavedProgress();
    return () => {
      isMounted = false;
    };
  }, []);

  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.08,
          duration: 900,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 900,
          useNativeDriver: true,
        }),
      ]),
    );
    pulseLoop.start();
    return () => pulseLoop.stop();
  }, [pulseAnim]);

  const [isSoundOn, setIsSoundOn] = useState(
    SoundHelper.isSoundEnabled ? SoundHelper.isSoundEnabled() : true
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
        SoundHelper.speak('Sound on!');
      } catch (e) {}
    } else {
      try {
        stopAllSpeech();
      } catch (e) {}
    }
  }, [isSoundOn, stopAllSpeech]);

  const stopAllSpeech = useCallback(() => {
    SoundHelper.stop();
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

  const currentActivityInfo = useMemo(() => {
    if (!selectedView) return null;
    return UKG_WRITING_ACTIVITIES.find(a => a.id === selectedView) || null;
  }, [selectedView]);

  const handleActivityPress = useCallback(
    activity => {
      stopAllSpeech();
      try {
        Vibration.vibrate(12);
      } catch (_) {}

      if (activity.type === 'route') {
        if (activity.route) {
          navigation.navigate(activity.route);
        }
        return;
      }

      setActiveTab(activity.id);
      setSelectedView(activity.id);

      const voiceAnnouncement = {
        letters: 'Alphabet Writing! Practice tracing A to Z letters on the notebook!',
        numbers: 'Number Writing! Practice tracing numbers and spellings!',
        shapes: 'Shape Writing! Write circles, squares, triangles and fun shapes!',
        cvc: 'CVC Word Writing! Practice three-letter rhyming words!',
        words: 'Sight Word Writing! Practice essential vocabulary words!',
        sentences: 'Sentence Writing! Read, listen and copy complete sentences!',
        pad: '4-Line Notebook! Write freely with your pencil on English copybook lines!',
        quiz: 'Spelling Quiz! Test your spelling and writing skills!',
      };
      if (voiceAnnouncement[activity.id]) {
        SoundHelper.speak(voiceAnnouncement[activity.id]);
      }
    },
    [navigation, stopAllSpeech]
  );

  const handleBackToGrid = useCallback(() => {
    stopAllSpeech();
    try {
      Vibration.vibrate(8);
    } catch (_) {}
    setSelectedView(null);
  }, [stopAllSpeech]);

  useEffect(() => {
    const onBackPress = () => {
      if (modalVisible) {
        handleCloseModal();
        return true;
      }
      if (selectedView !== null) {
        handleBackToGrid();
        return true;
      }
      return false; // let react-navigation go back to UkgHome
    };

    const backSubscription = BackHandler.addEventListener(
      'hardwareBackPress',
      onBackPress
    );
    return () => backSubscription.remove();
  }, [modalVisible, selectedView, handleCloseModal, handleBackToGrid]);

  const handleTabChange = useCallback(
    tabId => {
      stopAllSpeech();
      Vibration.vibrate(10);
      setActiveTab(tabId);
      setSelectedView(tabId);
    },
    [stopAllSpeech]
  );

  const handleOpenItem = useCallback(
    (item, list = ALPHABET_DATA, index = -1) => {
      stopAllSpeech();
      setSelectedItem(item);
      if (list && Array.isArray(list)) {
        setCurrentCategoryItems(list);
        const idx = index >= 0 ? index : list.findIndex(i => i.id === item.id);
        setCurrentItemIndex(idx >= 0 ? idx : 0);
      }
      setUserInput('');
      setModalStrokes(0);
      setCelebrationVisible(false);
      setModalMode('handwriting');
      setModalVisible(true);

      requestAnimationFrame(() => {
        try {
          Vibration.vibrate(10);
        } catch (e) {}
        const fullWord = getFullWordGuideText(item);
        const phrase = item.sentence || `Write ${fullWord} with your pencil!`;
        SoundHelper.speak(`${fullWord}! ${phrase}`);
      });
    },
    [stopAllSpeech]
  );

  const handleCloseModal = useCallback(() => {
    stopAllSpeech();
    setModalVisible(false);
    setSelectedItem(null);
    setUserInput('');
    setModalStrokes(0);
    setCelebrationVisible(false);
  }, [stopAllSpeech]);

  const handleNextItem = useCallback(() => {
    if (currentItemIndex < currentCategoryItems.length - 1) {
      const nextIdx = currentItemIndex + 1;
      const nextItem = currentCategoryItems[nextIdx];
      setCurrentItemIndex(nextIdx);
      setSelectedItem(nextItem);
      setUserInput('');
      setModalStrokes(0);
      setCelebrationVisible(false);
      stopAllSpeech();
      Vibration.vibrate(8);
      const fullWord = getFullWordGuideText(nextItem);
      const phrase = nextItem.sentence || `Write ${fullWord}!`;
      SoundHelper.speak(`${fullWord}! ${phrase}`);
    }
  }, [currentItemIndex, currentCategoryItems, stopAllSpeech]);

  const handlePrevItem = useCallback(() => {
    if (currentItemIndex > 0) {
      const prevIdx = currentItemIndex - 1;
      const prevItem = currentCategoryItems[prevIdx];
      setCurrentItemIndex(prevIdx);
      setSelectedItem(prevItem);
      setUserInput('');
      setModalStrokes(0);
      setCelebrationVisible(false);
      stopAllSpeech();
      Vibration.vibrate(8);
      const fullWord = getFullWordGuideText(prevItem);
      const phrase = prevItem.sentence || `Write ${fullWord}!`;
      SoundHelper.speak(`${fullWord}! ${phrase}`);
    }
  }, [currentItemIndex, currentCategoryItems, stopAllSpeech]);

  const handleCheckWriting = useCallback(() => {
    stopAllSpeech();
    if (modalStrokes > 0) {
      Vibration.vibrate([30, 60, 40, 100]);
      setCelebrationVisible(true);
      const fullWord = getFullWordGuideText(selectedItem);
      SoundHelper.speak(`Wah! Bahut badhiya! Great pencil writing for ${fullWord}! Shabaash!`);
    } else {
      Vibration.vibrate(40);
      SoundHelper.speak('Use your pencil to trace the full word on the notebook lines first!');
    }
  }, [modalStrokes, selectedItem, stopAllSpeech]);

  const handleModalSpeak = useCallback(() => {
    if (!selectedItem) return;
    stopAllSpeech();
    Vibration.vibrate(8);
    const title = selectedItem.letter || selectedItem.word || selectedItem.number || '';
    SoundHelper.speak(`${title}! ${selectedItem.sentence || ''}`);
  }, [selectedItem, stopAllSpeech]);

  const handleClearInput = useCallback(() => {
    Vibration.vibrate(8);
    setUserInput('');
    stopAllSpeech();
    SoundHelper.speak('Cleared!');
  }, [stopAllSpeech]);

  // Check if typed text matches target
  const targetText = useMemo(() => {
    if (!selectedItem) return '';
    return selectedItem.caseText || selectedItem.letter || selectedItem.word || selectedItem.number || '';
  }, [selectedItem]);

  const isMatched = useMemo(() => {
    if (!userInput || !selectedItem) return false;
    const cleanUser = userInput.trim().toLowerCase();
    const candidates = [
      selectedItem.letter,
      selectedItem.word,
      selectedItem.number,
      selectedItem.caseText,
    ].filter(Boolean).map(s => String(s).trim().toLowerCase());
    return candidates.includes(cleanUser);
  }, [userInput, selectedItem]);

  // Audio congratulation when match happens
  useEffect(() => {
    if (isMatched) {
      Vibration.vibrate([20, 50, 100]);
      SoundHelper.speak('Great job! Perfect typing!');
    }
  }, [isMatched]);

  // Free Pad Handlers
  const handleClearPad = useCallback(() => {
    Vibration.vibrate(8);
    setPadText('');
    stopAllSpeech();
    SoundHelper.speak('Whiteboard cleared!');
  }, [stopAllSpeech]);

  const handleReadPad = useCallback(() => {
    stopAllSpeech();
    if (!padText.trim()) {
      SoundHelper.speak('Your whiteboard is empty! Type or write something first!');
      return;
    }
    Vibration.vibrate(8);
    SoundHelper.speak(padText.trim());
  }, [padText, stopAllSpeech]);

  // Sentence speech
  const handleSpeakSentence = useCallback(
    item => {
      stopAllSpeech();
      Vibration.vibrate(8);
      SoundHelper.speak(item.sentence);
    },
    [stopAllSpeech]
  );

  // Quiz Option Select
  const handleSelectQuizOption = useCallback(
    option => {
      if (quizIsAnswered) return;
      stopAllSpeech();
      setQuizSelectedOption(option);
      setQuizIsAnswered(true);

      const currentQ = QUIZ_QUESTIONS[quizIndex];
      const isCorrect = option === currentQ.answer;

      if (isCorrect) {
        const nextScore = quizScore + 1;
        setQuizScore(nextScore);
        saveWritingProgress(quizIndex, nextScore);
        Vibration.vibrate([10, 40, 20]);
        SoundHelper.speak(`Correct! ${currentQ.explanation}`);
      } else {
        saveWritingProgress(quizIndex, quizScore);
        Vibration.vibrate(50);
        SoundHelper.speak(`Oops! The correct answer is ${currentQ.answer}!`);
      }
    },
    [quizIndex, quizIsAnswered, stopAllSpeech, quizScore, saveWritingProgress]
  );

  const handleNextQuizQuestion = useCallback(() => {
    stopAllSpeech();
    Vibration.vibrate(10);
    if (quizIndex < QUIZ_QUESTIONS.length - 1) {
      const nextIdx = quizIndex + 1;
      setQuizIndex(nextIdx);
      saveWritingProgress(nextIdx, quizScore);
      setQuizSelectedOption(null);
      setQuizIsAnswered(false);
    } else {
      setQuizFinished(true);
      saveWritingProgress(QUIZ_QUESTIONS.length, quizScore);
      SoundHelper.speak(`Quiz complete! Your score is ${quizScore + 1} out of ${QUIZ_QUESTIONS.length}! Shabaash!`);
    }
  }, [quizIndex, quizScore, stopAllSpeech, saveWritingProgress]);

  const handleRestartQuiz = useCallback(() => {
    stopAllSpeech();
    Vibration.vibrate(10);
    safeStorage.removeItem(STORAGE_KEY).catch(() => {});
    setQuizIndex(0);
    setQuizScore(0);
    setQuizSelectedOption(null);
    setQuizIsAnswered(false);
    setQuizFinished(false);
    SoundHelper.speak('Let us play the Writing Quiz again! Have fun!');
  }, [stopAllSpeech]);

  const cardGap = 12;
  const horizontalPadding = 16;
  const numColumns = width > 600 ? 3 : 2;
  const cardWidth = Math.floor(
    (width - horizontalPadding * 2 - cardGap * (numColumns - 1)) / numColumns
  );

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="transparent"
        translucent={true}
      />

      {selectedView === null ? (
        <>
          {/* ============================================================ */}
          {/* UKG WRITING HUB GRID HEADER */}
          {/* ============================================================ */}
          <LinearGradient
            colors={['#A46EFF', '#8243F5', '#6D28D9']}
            style={[styles.header, {
                minHeight: headerMinHeight,
                paddingHorizontal: Math.round(16 * scale),
                paddingTop: headerPaddingTop,
                paddingBottom: headerPaddingBottom,
              },
            ]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={styles.headerTopRow}>
              <TouchableOpacity
                onPress={() => {
                  stopAllSpeech();
                  navigation.goBack();
                }}
                style={[
                  styles.backButton,
                  {
                    width: Math.round(48 * scale),
                    height: Math.round(48 * scale),
                    borderRadius: Math.round(24 * scale),
                  },
                ]}
                activeOpacity={0.8}
                accessibilityLabel="Back to UKG Home"
              >
                <MaterialIcons name="arrow-back" size={Math.round(28 * scale)} color="#FFFFFF" />
              </TouchableOpacity>

              <View style={styles.headerCenter}>
                <View style={styles.headerTitleRow}>
                  <Text
                    style={[styles.headerTitle, { fontSize: Math.round(25 * scale) }]}
                    numberOfLines={1}
                    adjustsFontSizeToFit={true}
                    minimumFontScale={0.75}
                  >
                    ✍️ UKG Writing Hub
                  </Text>
                  <View style={styles.headerLevelPill}>
                    <Text style={styles.headerLevelPillText}>UKG</Text>
                  </View>
                </View>
                <Text style={[styles.headerSubtitle, { fontSize: Math.round(14 * scale) }]} numberOfLines={1}>
                  All Writing, Tracing & Drawing Activities!
                </Text>
              </View>

              <View>
                <TouchableOpacity
                  style={[styles.soundPill, !isSoundOn && styles.soundPillOff]}
                  onPress={toggleSound}
                  activeOpacity={0.8}
                >
                  <MaterialIcons
                    name={isSoundOn ? 'volume-up' : 'volume-off'}
                    size={Math.round(22 * scale)}
                    color={isSoundOn ? '#FFFFFF' : '#FECACA'}
                  />
                  <Text
                    style={[
                      styles.soundPillText,
                      !isSoundOn && styles.soundPillTextOff,
                      { fontSize: Math.round(12 * scale) },
                    ]}
                  >
                    {isSoundOn ? 'Sound ON' : 'Sound OFF'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Header Stats Strip */}
            <View style={styles.headerStatsRow}>
              <View style={styles.headerStatItem}>
                <Text style={styles.headerStatIcon}>🔤</Text>
                <Text style={styles.headerStatText}>26 Letters</Text>
              </View>
              <View style={styles.headerStatDivider} />
              <View style={styles.headerStatItem}>
                <Text style={styles.headerStatIcon}>🔢</Text>
                <Text style={styles.headerStatText}>37 Numbers</Text>
              </View>
              <View style={styles.headerStatDivider} />
              <View style={styles.headerStatItem}>
                <Text style={styles.headerStatIcon}>📐</Text>
                <Text style={styles.headerStatText}>10 Shapes</Text>
              </View>
              <View style={styles.headerStatDivider} />
              <View style={styles.headerStatItem}>
                <Text style={styles.headerStatIcon}>📖</Text>
                <Text style={styles.headerStatText}>85 Words</Text>
              </View>
            </View>
          </LinearGradient>

          {/* COMMON GRID LAYOUT */}
          <View style={styles.whiteCanvas}>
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
              style={styles.hubScrollView}
              contentContainerStyle={styles.hubScrollContent}
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.hubSectionBanner}>
                <Text style={styles.hubSectionEmoji}>✨</Text>
                <View style={styles.hubSectionTextWrap}>
                  <Text style={styles.hubSectionTitle}>Choose a Writing Activity</Text>
                  <Text style={styles.hubSectionSubtitle}>
                    Tap any card below to open its dedicated full-page screen!
                  </Text>
                </View>
              </View>

              <View style={styles.hubGrid}>
                {UKG_WRITING_ACTIVITIES.map(activity => (
                  <WritingActivityCard
                    key={activity.id}
                    activity={activity}
                    width={cardWidth}
                    onPress={handleActivityPress}
                  />
                ))}
              </View>
            </ScrollView>
          </View>
        </>
      ) : (
        <>
          {/* ============================================================ */}
          {/* DEDICATED FULL-PAGE VIEW HEADER */}
          {/* ============================================================ */}
          <LinearGradient
            colors={['#A46EFF', '#8243F5', '#6D28D9']}
            style={[styles.header, {
                minHeight: headerMinHeight,
                paddingHorizontal: Math.round(16 * scale),
                paddingTop: headerPaddingTop,
                paddingBottom: headerPaddingBottom,
              },
            ]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={styles.headerTopRow}>
              <TouchableOpacity
                onPress={handleBackToGrid}
                style={[
                  styles.backButton,
                  {
                    width: Math.round(48 * scale),
                    height: Math.round(48 * scale),
                    borderRadius: Math.round(24 * scale),
                  },
                ]}
                activeOpacity={0.8}
                accessibilityLabel="Back to UKG Writing Grid"
              >
                <MaterialIcons name="arrow-back" size={Math.round(28 * scale)} color="#FFFFFF" />
              </TouchableOpacity>

              <View style={styles.headerCenter}>
                <View style={styles.headerTitleRow}>
                  <Text
                    style={[styles.headerTitle, { fontSize: Math.round(23 * scale) }]}
                    numberOfLines={1}
                    adjustsFontSizeToFit={true}
                    minimumFontScale={0.75}
                  >
                    {currentActivityInfo?.icon} {currentActivityInfo?.title || 'UKG Writing'}
                  </Text>
                  <TouchableOpacity
                    style={styles.headerAllViewsBtn}
                    onPress={handleBackToGrid}
                    activeOpacity={0.8}
                  >
                    <MaterialIcons name="grid-view" size={15} color="#FFFFFF" />
                    <Text style={styles.headerAllViewsText}>All Views</Text>
                  </TouchableOpacity>
                </View>
                <Text style={[styles.headerSubtitle, { fontSize: Math.round(13.5 * scale) }]} numberOfLines={1}>
                  {currentActivityInfo?.subtitle || 'English 4-Line Notebook & Pencil Lab!'}
                </Text>
              </View>

              <View>
                <TouchableOpacity
                  style={[styles.soundPill, !isSoundOn && styles.soundPillOff]}
                  onPress={toggleSound}
                  activeOpacity={0.8}
                >
                  <MaterialIcons
                    name={isSoundOn ? 'volume-up' : 'volume-off'}
                    size={Math.round(22 * scale)}
                    color={isSoundOn ? '#FFFFFF' : '#FECACA'}
                  />
                  <Text
                    style={[
                      styles.soundPillText,
                      !isSoundOn && styles.soundPillTextOff,
                      { fontSize: Math.round(12 * scale) },
                    ]}
                  >
                    {isSoundOn ? 'Sound ON' : 'Sound OFF'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Header Stats Strip */}
            <View style={styles.headerStatsRow}>
              <View style={styles.headerStatItem}>
                <Text style={styles.headerStatIcon}>🔤</Text>
                <Text style={styles.headerStatText}>26 Letters</Text>
              </View>
              <View style={styles.headerStatDivider} />
              <View style={styles.headerStatItem}>
                <Text style={styles.headerStatIcon}>🔢</Text>
                <Text style={styles.headerStatText}>37 Numbers</Text>
              </View>
              <View style={styles.headerStatDivider} />
              <View style={styles.headerStatItem}>
                <Text style={styles.headerStatIcon}>📐</Text>
                <Text style={styles.headerStatText}>10 Shapes</Text>
              </View>
              <View style={styles.headerStatDivider} />
              <View style={styles.headerStatItem}>
                <Text style={styles.headerStatIcon}>📖</Text>
                <Text style={styles.headerStatText}>85 Words</Text>
              </View>
            </View>
          </LinearGradient>

          {/* DEDICATED VIEW CANVAS */}
          <View style={styles.whiteCanvas}>
            <LinearGradient
              colors={['#ECE4FF', '#F3EEFF', '#EDE6FF']}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
              style={StyleSheet.absoluteFillObject}
              pointerEvents="none"
            />
            <View style={styles.ambientCloudTopRight} pointerEvents="none" />
            <View style={styles.ambientCloudTopLeft} pointerEvents="none" />
            {/* Horizontal Category Switcher Tabs */}
            <View style={styles.tabsWrapper}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.tabsContainer}
              >
                {TABS.map(tab => {
                  const isActive = activeTab === tab.id;
                  return (
                    <TouchableOpacity
                      key={tab.id}
                      style={[
                        styles.tabButton,
                        isActive && { backgroundColor: tab.color, borderColor: tab.color },
                      ]}
                      onPress={() => handleTabChange(tab.id)}
                      activeOpacity={0.8}
                    >
                      <MaterialIcons
                        name={tab.icon}
                        size={17}
                        color={isActive ? '#FFFFFF' : '#64748B'}
                      />
                      <Text style={[styles.tabButtonText, isActive && styles.tabButtonTextActive]}>
                        {tab.label}
                      </Text>
                      <View
                        style={[
                          styles.tabBadge,
                          isActive ? styles.tabBadgeActive : styles.tabBadgeInactive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.tabBadgeText,
                            isActive ? styles.tabBadgeTextActive : styles.tabBadgeTextInactive,
                          ]}
                        >
                          {tab.badge}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>

        {/* Content Area */}
        <ScrollView
          delaysContentTouches={false}
          style={styles.contentScrollView}
          contentContainerStyle={styles.contentScrollContainer}
          showsVerticalScrollIndicator={false}
        >
          {/* TAB 1: A-Z LETTERS */}
          {activeTab === 'letters' && (
            <View>
              <View style={[styles.bannerBox, styles.bannerLetters]}>
                <Text style={styles.bannerEmoji}>✍️</Text>
                <View style={styles.bannerTextCol}>
                  <Text style={[styles.bannerTitle, styles.bannerLettersTitle]}>
                    A-Z Letter Writing & Tracing
                  </Text>
                  <Text style={styles.bannerSubtitle}>
                    Tap any letter to trace with your finger on the English 4-line notebook, hear phonics & practice!
                  </Text>
                </View>
              </View>

              <View style={styles.grid}>
                {ALPHABET_DATA.map((item, index) => (
                  <WritingCard
                    key={item.id}
                    item={item}
                    type="letter"
                    onPress={it => handleOpenItem(it, ALPHABET_DATA, index)}
                  />
                ))}
              </View>
            </View>
          )}

          {/* TAB 2: NUMBERS LAB */}
          {activeTab === 'numbers' && (
            <View>
              <View style={[styles.bannerBox, styles.bannerNumbers]}>
                <Text style={styles.bannerEmoji}>🔢</Text>
                <View style={styles.bannerTextCol}>
                  <Text style={[styles.bannerTitle, styles.bannerNumbersTitle]}>
                    1 to 100 Numbers Tracing Lab
                  </Text>
                  <Text style={styles.bannerSubtitle}>
                    Learn number digits, spellings (One, Two...) and finger trace numbers on the slate!
                  </Text>
                </View>
              </View>

              <View style={styles.grid}>
                {NUMBERS_DATA.map((item, index) => (
                  <WritingCard
                    key={item.id}
                    item={item}
                    type="number"
                    onPress={it => handleOpenItem(it, NUMBERS_DATA, index)}
                  />
                ))}
              </View>
            </View>
          )}

          {/* TAB: SHAPES WRITING */}
          {activeTab === 'shapes' && (
            <View>
              <View style={[styles.bannerBox, styles.bannerShapes]}>
                <Text style={styles.bannerEmoji}>📐</Text>
                <View style={styles.bannerTextCol}>
                  <Text style={[styles.bannerTitle, styles.bannerShapesTitle]}>
                    Geometric Shape Writing & Tracing
                  </Text>
                  <Text style={styles.bannerSubtitle}>
                    Learn shape names and write Circle, Square, Triangle, Star & more on the 4-line notebook!
                  </Text>
                </View>
              </View>

              <View style={styles.grid}>
                {SHAPES_DATA.map((item, index) => (
                  <WritingCard
                    key={item.id}
                    item={item}
                    type="shape"
                    onPress={it => handleOpenItem(it, SHAPES_DATA, index)}
                  />
                ))}
              </View>
            </View>
          )}

          {/* TAB 3: CVC 3-LETTER WORDS LAB */}
          {activeTab === 'cvc' && (
            <View>
              <View style={[styles.bannerBox, styles.bannerCvc]}>
                <Text style={styles.bannerEmoji}>🔤</Text>
                <View style={styles.bannerTextCol}>
                  <Text style={[styles.bannerTitle, styles.bannerCvcTitle]}>
                    3-Letter CVC Words Slate
                  </Text>
                  <Text style={styles.bannerSubtitle}>
                    Master Consonant-Vowel-Consonant rhyming words across essential UKG word families!
                  </Text>
                </View>
              </View>

              <View style={styles.grid}>
                {CVC_WORDS_DATA.map((item, index) => (
                  <WritingCard
                    key={item.id}
                    item={item}
                    type="word"
                    onPress={it => handleOpenItem(it, CVC_WORDS_DATA, index)}
                  />
                ))}
              </View>
            </View>
          )}

          {/* TAB 4: SIGHT WORDS */}
          {activeTab === 'words' && (
            <View>
              <View style={[styles.bannerBox, styles.bannerWords]}>
                <Text style={styles.bannerEmoji}>📖</Text>
                <View style={styles.bannerTextCol}>
                  <Text style={[styles.bannerTitle, styles.bannerWordsTitle]}>
                    UKG Sight Words Slate
                  </Text>
                  <Text style={styles.bannerSubtitle}>
                    Essential high-frequency words every UKG superstar traces, writes and spells daily!
                  </Text>
                </View>
              </View>

              <View style={styles.grid}>
                {SIGHT_WORDS_DATA.map((item, index) => (
                  <WritingCard
                    key={item.id}
                    item={item}
                    type="word"
                    onPress={it => handleOpenItem(it, SIGHT_WORDS_DATA, index)}
                  />
                ))}
              </View>
            </View>
          )}

          {/* TAB 5: SENTENCE LAB */}
          {activeTab === 'sentences' && (
            <View>
              <View style={[styles.bannerBox, styles.bannerSentences]}>
                <Text style={styles.bannerEmoji}>📝</Text>
                <View style={styles.bannerTextCol}>
                  <Text style={[styles.bannerTitle, styles.bannerSentencesTitle]}>
                    Simple Sentences Lab
                  </Text>
                  <Text style={styles.bannerSubtitle}>
                    Read full sentences, hear their pronunciation and practice sentence writing!
                  </Text>
                </View>
              </View>

              <View style={styles.sentencesList}>
                {SENTENCES_DATA.map((item, index) => (
                  <SentenceRowCard
                    key={item.id}
                    item={item}
                    onPress={it => handleOpenItem(it, SENTENCES_DATA, index)}
                    onSpeak={handleSpeakSentence}
                  />
                ))}
              </View>
            </View>
          )}

          {/* TAB 6: FREE WRITING PAD & MAGIC SLATE */}
          {activeTab === 'pad' && (
            <View style={styles.padWrapper}>
              <View style={[styles.bannerBox, styles.bannerPad]}>
                <Text style={styles.bannerEmoji}>✏️</Text>
                <View style={styles.bannerTextCol}>
                  <Text style={[styles.bannerTitle, styles.bannerPadTitle]}>
                    Kids English 4-Line Notebook
                  </Text>
                  <Text style={styles.bannerSubtitle}>
                    Write full words and sentences with your pencil on real school English 4-line copybook lines!
                  </Text>
                </View>
              </View>

              {/* Pad Mode Switcher */}
              <View style={styles.padModeRow}>
                <TouchableOpacity
                  style={[
                    styles.padModeTab,
                    padMode === 'handwriting' && styles.padModeTabActive,
                  ]}
                  onPress={() => {
                    Vibration.vibrate(6);
                    setPadMode('handwriting');
                  }}
                  activeOpacity={0.8}
                >
                  <MaterialIcons
                    name="edit"
                    size={16}
                    color={padMode === 'handwriting' ? '#FFFFFF' : '#64748B'}
                  />
                  <Text
                    style={[
                      styles.padModeTabText,
                      padMode === 'handwriting' && styles.padModeTabTextActive,
                    ]}
                  >
                    ✏️ Pencil Copybook (4-Lines)
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.padModeTab,
                    padMode === 'typing' && styles.padModeTabActive,
                  ]}
                  onPress={() => {
                    Vibration.vibrate(6);
                    setPadMode('typing');
                  }}
                  activeOpacity={0.8}
                >
                  <MaterialIcons
                    name="keyboard"
                    size={16}
                    color={padMode === 'typing' ? '#FFFFFF' : '#64748B'}
                  />
                  <Text
                    style={[
                      styles.padModeTabText,
                      padMode === 'typing' && styles.padModeTabTextActive,
                    ]}
                  >
                    ⌨️ Type & Speak
                  </Text>
                </TouchableOpacity>
              </View>

              {padMode === 'handwriting' ? (
                <View style={styles.freeSlateCard}>
                  {/* Four-line toggle */}
                  <View style={styles.slateOptionsHeader}>
                    <View style={styles.slateModePill}>
                      <MaterialIcons name="edit" size={14} color="#D97706" />
                      <Text style={styles.slateModePillText}>✏️ English 4-Line Notebook</Text>
                    </View>

                    <TouchableOpacity
                      style={[
                        styles.toggleLinesBtn,
                        padShowFourLines && styles.toggleLinesBtnActive,
                      ]}
                      onPress={() => {
                        Vibration.vibrate(6);
                        setPadShowFourLines(prev => !prev);
                      }}
                      activeOpacity={0.8}
                    >
                      <MaterialIcons
                        name="format-line-spacing"
                        size={15}
                        color={padShowFourLines ? '#FFFFFF' : '#64748B'}
                      />
                      <Text
                        style={[
                          styles.toggleLinesBtnText,
                          padShowFourLines && styles.toggleLinesBtnTextActive,
                        ]}
                      >
                        {padShowFourLines ? '📐 4-Lines: ON' : '⬜ Blank Page'}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  <WritingCanvas
                    guideText=""
                    canvasHeight={340}
                    showFourLines={padShowFourLines}
                  />
                </View>
              ) : (
                <View style={styles.padCard}>
                  <View style={styles.padHeaderRow}>
                    <View style={styles.padBadge}>
                      <MaterialIcons name="edit" size={16} color="#EC4899" />
                      <Text style={styles.padBadgeText}>Kid Writing Area</Text>
                    </View>
                    <Text style={styles.padCharCount}>
                      {padText.length} Characters
                    </Text>
                  </View>

                  <TextInput
                    style={styles.padInput}
                    multiline
                    placeholder="Type anything here... e.g. I love my school and my happy teachers!"
                    placeholderTextColor="#94A3B8"
                    value={padText}
                    onChangeText={setPadText}
                    textAlignVertical="top"
                  />

                  <View style={styles.padButtonsRow}>
                    <TouchableOpacity
                      style={styles.padClearBtn}
                      onPress={handleClearPad}
                      activeOpacity={0.8}
                    >
                      <MaterialIcons name="delete-outline" size={20} color="#EF4444" />
                      <Text style={styles.padClearText}>Clear</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.padSpeakBtn}
                      onPress={handleReadPad}
                      activeOpacity={0.8}
                    >
                      <MaterialIcons name="record-voice-over" size={20} color="#FFFFFF" />
                      <Text style={styles.padSpeakText}>Speak Out Aloud</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}

              {/* Handwriting Tips */}
              <View style={styles.tipsBox}>
                <View style={styles.tipsHeaderRow}>
                  <MaterialIcons name="lightbulb" size={20} color="#F59E0B" />
                  <Text style={styles.tipsTitle}>Handwriting Golden Rules</Text>
                </View>
                <Text style={styles.tipText}>1. Sit straight and keep fingers relaxed.</Text>
                <Text style={styles.tipText}>2. Start letters from top line down to baseline.</Text>
                <Text style={styles.tipText}>3. Say the sound aloud as you write each word!</Text>
              </View>
            </View>
          )}

          {/* TAB 6: SPELLING QUIZ GAME */}
          {activeTab === 'quiz' && (
            <View style={styles.quizWrapper}>
              {!quizFinished ? (
                <View style={styles.quizCardWhite}>
                  <View style={styles.quizHeaderRow}>
                    <View style={styles.quizProgressBadge}>
                      <Text style={styles.quizProgressText}>
                        Question {quizIndex + 1} of {QUIZ_QUESTIONS.length}
                      </Text>
                    </View>
                    <View style={styles.quizScoreBadge}>
                      <MaterialIcons name="star" size={17} color="#F59E0B" />
                      <Text style={styles.quizScoreText}>Score: {quizScore}</Text>
                    </View>
                  </View>

                  <Text style={styles.quizBigEmoji}>{QUIZ_QUESTIONS[quizIndex].emoji}</Text>
                  <Text style={styles.quizQuestionText}>
                    {QUIZ_QUESTIONS[quizIndex].question}
                  </Text>

                  {/* Options */}
                  <View style={styles.quizOptionsContainer}>
                    {QUIZ_QUESTIONS[quizIndex].options.map((option, idx) => {
                      const isSelected = quizSelectedOption === option;
                      const isCorrectAnswer = option === QUIZ_QUESTIONS[quizIndex].answer;
                      let optBg = '#F8FAFC';
                      let optBorder = '#E2E8F0';
                      let optTextColor = '#1E293B';
                      let iconName = 'radio-button-unchecked';
                      let iconColor = '#94A3B8';

                      if (quizIsAnswered) {
                        if (isCorrectAnswer) {
                          optBg = '#ECFDF5';
                          optBorder = '#10B981';
                          optTextColor = '#065F46';
                          iconName = 'check-circle';
                          iconColor = '#10B981';
                        } else if (isSelected && !isCorrectAnswer) {
                          optBg = '#FEF2F2';
                          optBorder = '#EF4444';
                          optTextColor = '#991B1B';
                          iconName = 'cancel';
                          iconColor = '#EF4444';
                        }
                      }

                      return (
                        <TouchableOpacity
                          key={idx}
                          style={[
                            styles.quizOptionBtn,
                            { backgroundColor: optBg, borderColor: optBorder },
                          ]}
                          onPress={() => handleSelectQuizOption(option)}
                          disabled={quizIsAnswered}
                          activeOpacity={0.8}
                        >
                          <MaterialIcons name={iconName} size={22} color={iconColor} />
                          <Text style={[styles.quizOptionText, { color: optTextColor }]}>
                            {option}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>

                  {quizIsAnswered && (
                    <View style={styles.quizFeedbackBox}>
                      <Text style={styles.quizExplanationText}>
                        {QUIZ_QUESTIONS[quizIndex].explanation}
                      </Text>
                      <TouchableOpacity
                        style={styles.quizNextBtn}
                        onPress={handleNextQuizQuestion}
                        activeOpacity={0.8}
                      >
                        <Text style={styles.quizNextBtnText}>
                          {quizIndex === QUIZ_QUESTIONS.length - 1 ? 'Show Results' : 'Next Question'}
                        </Text>
                        <MaterialIcons name="arrow-forward" size={18} color="#FFFFFF" />
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              ) : (
                <View style={styles.quizResultCard}>
                  <Text style={styles.quizResultEmoji}>🎉</Text>
                  <Text style={styles.quizResultTitle}>Superstar Writer!</Text>
                  <Text style={styles.quizResultSubtitle}>
                    You completed the UKG Writing & Spelling Quiz!
                  </Text>
                  <View style={styles.quizResultScorePill}>
                    <Text style={styles.quizResultScoreBig}>
                      {quizScore} / {QUIZ_QUESTIONS.length}
                    </Text>
                    <Text style={styles.quizResultScoreLabel}>Correct Answers</Text>
                  </View>

                  <TouchableOpacity
                    style={styles.restartQuizBtn}
                    onPress={handleRestartQuiz}
                    activeOpacity={0.8}
                  >
                    <MaterialIcons name="replay" size={22} color="#FFFFFF" />
                    <Text style={styles.restartQuizBtnText}>Play Again</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          )}
        </ScrollView>
      </View>
    </>
  )}

      {/* ============================================================ */}
      {/* INTERACTIVE PRACTICE MODAL (MODERN WHITE KID THEME) */}
      {/* ============================================================ */}
      <Modal
        transparent
        visible={modalVisible}
        animationType="none"
        onRequestClose={handleCloseModal}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={styles.modalBackdrop}
            activeOpacity={1}
            onPress={handleCloseModal}
          />
          {selectedItem && (
            <View style={styles.modalWhiteCard}>
              {/* Modal Top Header Bar: Emoji Bubble + Word Title & Audio + Close Button */}
              <View style={styles.modalTopHeader}>
                <LinearGradient
                  colors={selectedItem.gradient || ['#F59E0B', '#D97706']}
                  style={styles.modalBubble}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <Text style={styles.modalBubbleEmoji}>
                    {selectedItem.emoji || selectedItem.word?.[0] || '✏️'}
                  </Text>
                </LinearGradient>

                <View style={styles.modalTitleBlock}>
                  <View style={styles.modalTitleRow}>
                    <Text style={styles.modalWordTitle} numberOfLines={1}>
                      {getFullWordGuideText(selectedItem)}
                    </Text>
                    <TouchableOpacity
                      style={styles.modalMiniAudioBtn}
                      onPress={handleModalSpeak}
                      activeOpacity={0.8}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                      <MaterialIcons name="volume-up" size={20} color="#D97706" />
                    </TouchableOpacity>
                  </View>
                  <Text style={styles.modalCaseSub} numberOfLines={1}>
                    {selectedItem.sentence ? 'Trace sentence with pencil ✍️' : 'Write with pencil inside letters ✍️'}
                  </Text>
                </View>

                {/* Close Button cleanly positioned in the header */}
                <TouchableOpacity
                  style={styles.modalCloseButton}
                  onPress={handleCloseModal}
                  activeOpacity={0.8}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <MaterialIcons name="close" size={22} color="#64748B" />
                </TouchableOpacity>
              </View>

              {/* MODE SWITCHER: ✏️ PENCIL COPYBOOK vs ⌨️ TYPING */}
              <View style={styles.modalModeSwitcher}>
                <TouchableOpacity
                  style={[
                    styles.modalModeTab,
                    modalMode === 'handwriting' && styles.modalModeTabActive,
                  ]}
                  onPress={() => {
                    Vibration.vibrate(6);
                    setModalMode('handwriting');
                  }}
                  activeOpacity={0.8}
                >
                  <MaterialIcons
                    name="edit"
                    size={16}
                    color={modalMode === 'handwriting' ? '#FFFFFF' : '#64748B'}
                  />
                  <Text
                    style={[
                      styles.modalModeTabText,
                      modalMode === 'handwriting' && styles.modalModeTabTextActive,
                    ]}
                  >
                    ✏️ Pencil Copybook
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.modalModeTab,
                    modalMode === 'typing' && styles.modalModeTabActive,
                  ]}
                  onPress={() => {
                    Vibration.vibrate(6);
                    setModalMode('typing');
                  }}
                  activeOpacity={0.8}
                >
                  <MaterialIcons
                    name="keyboard"
                    size={16}
                    color={modalMode === 'typing' ? '#FFFFFF' : '#64748B'}
                  />
                  <Text
                    style={[
                      styles.modalModeTabText,
                      modalMode === 'typing' && styles.modalModeTabTextActive,
                    ]}
                  >
                    ⌨️ Type
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Modal Body ScrollView to ensure smooth fitting on all devices */}
              <ScrollView
                style={styles.modalBodyScroll}
                contentContainerStyle={styles.modalBodyScrollContent}
                showsVerticalScrollIndicator={false}
                bounces={false}
              >
                {/* PENCIL COPYBOOK SLATE VIEW */}
                {modalMode === 'handwriting' ? (
                  <View style={styles.slateContainer}>
                    {celebrationVisible && (
                      <View style={styles.celebrationBanner}>
                        <Text style={styles.celebrationEmoji}>🎉 ⭐ 🌟</Text>
                        <Text style={styles.celebrationText}>
                          Great Pencil Handwriting! Shabaash!
                        </Text>
                      </View>
                    )}

                    <WritingCanvas
                      guideText={getFullWordGuideText(selectedItem)}
                      canvasHeight={215}
                      showFourLines={false}
                      clipToText={true}
                      onStrokesChange={setModalStrokes}
                    />

                    {/* Check My Writing Button */}
                    <TouchableOpacity
                      style={[
                        styles.checkWritingBtn,
                        modalStrokes > 0 ? styles.checkWritingBtnActive : styles.checkWritingBtnIdle,
                      ]}
                      onPress={handleCheckWriting}
                      activeOpacity={0.8}
                    >
                      <MaterialIcons name="stars" size={19} color="#FFFFFF" />
                      <Text style={styles.checkWritingBtnText}>
                        {modalStrokes > 0 ? 'Check Pencil Writing ⭐' : 'Write inside letters with Pencil!'}
                      </Text>
                    </TouchableOpacity>

                    {/* Previous / Next Navigation Row */}
                    <View style={styles.navRow}>
                      <TouchableOpacity
                        style={[
                          styles.navBtn,
                          currentItemIndex === 0 && styles.navBtnDisabled,
                        ]}
                        onPress={handlePrevItem}
                        disabled={currentItemIndex === 0}
                        activeOpacity={0.8}
                      >
                        <MaterialIcons name="arrow-back-ios" size={14} color={currentItemIndex === 0 ? '#94A3B8' : '#D97706'} />
                        <Text style={[styles.navBtnText, currentItemIndex === 0 && styles.navBtnTextDisabled]}>
                          Prev
                        </Text>
                      </TouchableOpacity>

                      <Text style={styles.navCounterText}>
                        {currentItemIndex + 1} of {currentCategoryItems.length}
                      </Text>

                      <TouchableOpacity
                        style={[
                          styles.navBtn,
                          currentItemIndex >= currentCategoryItems.length - 1 && styles.navBtnDisabled,
                        ]}
                        onPress={handleNextItem}
                        disabled={currentItemIndex >= currentCategoryItems.length - 1}
                        activeOpacity={0.8}
                      >
                        <Text style={[styles.navBtnText, currentItemIndex >= currentCategoryItems.length - 1 && styles.navBtnTextDisabled]}>
                          Next
                        </Text>
                        <MaterialIcons name="arrow-forward-ios" size={14} color={currentItemIndex >= currentCategoryItems.length - 1 ? '#94A3B8' : '#D97706'} />
                      </TouchableOpacity>
                    </View>
                  </View>
                ) : (
                  /* KEYBOARD TYPING VIEW */
                  <View style={styles.typingContainer}>
                    {selectedItem.sentence && (
                      <TouchableOpacity
                        style={styles.modalSentenceBox}
                        onPress={handleModalSpeak}
                        activeOpacity={0.8}
                      >
                        <View style={styles.sentenceHeaderLine}>
                          <MaterialIcons name="volume-up" size={17} color="#D97706" />
                          <Text style={styles.sentenceHeaderLabel}>Example Sentence:</Text>
                        </View>
                        <Text style={styles.modalSentenceText}>{selectedItem.sentence}</Text>
                      </TouchableOpacity>
                    )}

                    <View style={styles.modalPracticeBox}>
                      <View style={styles.practiceHeaderRow}>
                        <Text style={styles.practiceTitle}>✍️ Keyboard Typing:</Text>
                        {isMatched && (
                          <View style={styles.matchPill}>
                            <Text style={styles.matchPillText}>⭐ Perfect!</Text>
                          </View>
                        )}
                      </View>

                      <View style={[styles.inputRow, isMatched && styles.inputRowMatched]}>
                        <TextInput
                          style={styles.inputField}
                          placeholder={`Type "${selectedItem.word || selectedItem.letter || selectedItem.number}" here...`}
                          placeholderTextColor="#94A3B8"
                          value={userInput}
                          onChangeText={setUserInput}
                          autoCapitalize="words"
                        />
                        {userInput.length > 0 && (
                          <TouchableOpacity
                            style={styles.inputClearBtn}
                            onPress={handleClearInput}
                            activeOpacity={0.8}
                          >
                            <MaterialIcons name="cancel" size={20} color="#94A3B8" />
                          </TouchableOpacity>
                        )}
                      </View>
                    </View>

                    <TouchableOpacity
                      style={styles.modalPronounceBtn}
                      onPress={handleModalSpeak}
                      activeOpacity={0.8}
                    >
                      <MaterialIcons name="record-voice-over" size={22} color="#FFFFFF" />
                      <Text style={styles.modalPronounceBtnText}>Hear Pronunciation</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </ScrollView>
            </View>
          )}
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// ============================================================
// STYLES (BRIGHT, MODERN WHITE KID THEME MATCHING PHONICS)
// ============================================================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0284C7',
  },

  // ---------------- HEADER (ENLARGED & CONSISTENT) ----------------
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
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.45)',
  },
  headerCenter: {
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
  headerLevelPill: {
    backgroundColor: '#FEF08A',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 12,
  },
  headerLevelPillText: {
    color: '#854D0E',
    fontSize: 11.5,
    fontWeight: '900',
  },
  headerSubtitle: {
    color: 'rgba(255,255,255,0.95)',
    marginTop: 3,
    fontWeight: '600',
  },
  soundPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 22,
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

  // ---------------- HEADER STATS STRIP ----------------
  headerStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderRadius: 18,
    paddingVertical: 8,
    paddingHorizontal: 10,
    marginTop: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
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
    height: 16,
    backgroundColor: 'rgba(255,255,255,0.4)',
  },

  // ---------------- WHITE CANVAS ----------------
  whiteCanvas: {
    flex: 1,
    backgroundColor: '#ECE4FF',
  },

  // ---------------- TABS ----------------
  tabsWrapper: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    zIndex: 9,
    elevation: 2,
  },
  tabsContainer: {
    paddingHorizontal: 16,
    gap: 8,
  },
  tabButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    gap: 6,
  },
  tabButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#64748B',
  },
  tabButtonTextActive: {
    color: '#FFFFFF',
    fontWeight: '900',
  },
  tabBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
  },
  tabBadgeActive: {
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  tabBadgeInactive: {
    backgroundColor: '#E2E8F0',
  },
  tabBadgeText: {
    fontSize: 11,
    fontWeight: '800',
  },
  tabBadgeTextActive: {
    color: '#FFFFFF',
  },
  tabBadgeTextInactive: {
    color: '#475569',
  },

  // ---------------- SCROLL VIEW CONTENT ----------------
  contentScrollView: {
    flex: 1,
  },
  contentScrollContainer: {
    paddingBottom: 36,
  },

  // ---------------- BANNER BOXES ----------------
  bannerBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 10,
    padding: 14,
    borderRadius: 18,
    borderWidth: 1,
    gap: 12,
  },
  bannerEmoji: {
    fontSize: 28,
  },
  bannerTextCol: {
    flex: 1,
  },
  bannerTitle: {
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 0.2,
  },
  bannerSubtitle: {
    fontSize: 12,
    color: '#475569',
    marginTop: 2,
    lineHeight: 17,
    fontWeight: '500',
  },

  bannerLetters: { backgroundColor: '#FFFBEB', borderColor: '#FDE68A' },
  bannerLettersTitle: { color: '#B45309' },

  bannerNumbers: { backgroundColor: '#F0F9FF', borderColor: '#BAE6FD' },
  bannerNumbersTitle: { color: '#0369A1' },

  bannerCvc: { backgroundColor: '#F0FDFA', borderColor: '#99F6E4' },
  bannerCvcTitle: { color: '#0F766E' },

  bannerWords: { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' },
  bannerWordsTitle: { color: '#047857' },

  bannerSentences: { backgroundColor: '#F5F3FF', borderColor: '#DDD6FE' },
  bannerSentencesTitle: { color: '#6D28D9' },

  bannerPad: { backgroundColor: '#FDF2F8', borderColor: '#FBCFE8' },
  bannerPadTitle: { color: '#BE185D' },

  bannerShapes: { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' },
  bannerShapesTitle: { color: '#047857' },

  // ---------------- GRID & CARDS ----------------
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 4,
  },
  gridCardWrapper: {
    width: '48%',
    marginBottom: 14,
  },
  whiteCard: {
    borderRadius: 22,
    borderWidth: 2,
    borderBottomWidth: 5,
    padding: 11,
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 4,
  },
  letterBubble: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.8)',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1.5 },
    shadowOpacity: 0.12,
    shadowRadius: 2,
  },
  letterBubbleText: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 17,
  },
  pillChip: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    borderWidth: 1.5,
    elevation: 1,
  },
  pillChipText: {
    fontSize: 10.5,
    fontWeight: '900',
  },
  cardEmojiStage: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: 'rgba(255, 255, 255, 0.75)',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 4,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.95)',
  },
  cardEmoji: {
    fontSize: 32,
  },
  cardWordTitle: {
    fontSize: 15.5,
    fontWeight: '900',
    color: '#0F172A',
    marginBottom: 8,
    textAlign: 'center',
  },
  cardActionButton: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6.5,
    paddingHorizontal: 8,
    borderRadius: 12,
    borderBottomWidth: 2,
    borderBottomColor: 'rgba(0, 0, 0, 0.18)',
    gap: 4,
  },
  cardActionText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '900',
  },

  // ---------------- SENTENCES ROW CARDS ----------------
  sentencesList: {
    paddingHorizontal: 16,
    paddingTop: 4,
    gap: 12,
  },
  sentenceRowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 22,
    borderWidth: 2,
    borderBottomWidth: 4.5,
    gap: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  sentenceIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.85)',
    elevation: 2,
  },
  sentenceIconEmoji: {
    fontSize: 24,
  },
  sentenceTextCol: {
    flex: 1,
  },
  sentenceMainText: {
    fontSize: 14.5,
    fontWeight: '900',
    color: '#0F172A',
    lineHeight: 20,
  },
  sentenceTargetRow: {
    marginTop: 4,
  },
  sentenceTargetBadge: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 10,
    borderWidth: 1.2,
    alignSelf: 'flex-start',
  },
  sentenceTargetLabel: {
    fontSize: 11,
    fontWeight: '700',
  },
  sentenceTargetBold: {
    fontWeight: '900',
  },
  sentenceActionBtns: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sentenceMiniBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'rgba(0, 0, 0, 0.25)',
  },
  sentenceEditBtnDark: {
    backgroundColor: '#0F172A',
  },

  // ---------------- FREE PAD TAB ----------------
  padWrapper: {
    paddingHorizontal: 16,
  },
  padCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: '#FBCFE8',
    padding: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  padHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  padBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FDF2F8',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  padBadgeText: {
    color: '#BE185D',
    fontWeight: '800',
    fontSize: 12,
  },
  padCharCount: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '700',
  },
  padInput: {
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    padding: 14,
    fontSize: 15,
    color: '#1E293B',
    minHeight: 140,
    fontWeight: '600',
    lineHeight: 22,
  },
  padButtonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
    gap: 12,
  },
  padClearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 16,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECDD3',
    gap: 4,
  },
  padClearText: {
    color: '#EF4444',
    fontWeight: '800',
    fontSize: 13,
  },
  padSpeakBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 11,
    borderRadius: 16,
    backgroundColor: '#EC4899',
    gap: 6,
    elevation: 2,
  },
  padSpeakText: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 14,
  },

  // ---------------- HANDWRITING TIPS BOX ----------------
  tipsBox: {
    backgroundColor: '#FFFBEB',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#FDE68A',
    padding: 16,
    marginTop: 16,
  },
  tipsHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  tipsTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: '#92400E',
  },
  tipText: {
    fontSize: 12.5,
    color: '#78350F',
    lineHeight: 18,
    marginTop: 3,
    fontWeight: '600',
  },

  // ---------------- QUIZ TAB ----------------
  quizWrapper: {
    paddingHorizontal: 16,
    marginTop: 8,
  },
  quizCardWhite: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    padding: 18,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    alignItems: 'center',
  },
  quizHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 12,
  },
  quizProgressBadge: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  quizProgressText: {
    color: '#475569',
    fontSize: 11.5,
    fontWeight: '800',
  },
  quizScoreBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  quizScoreText: {
    color: '#B45309',
    fontSize: 11.5,
    fontWeight: '900',
  },
  quizBigEmoji: {
    fontSize: 48,
    marginVertical: 8,
  },
  quizQuestionText: {
    fontSize: 16,
    fontWeight: '900',
    color: '#0F172A',
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 23,
  },
  quizOptionsContainer: {
    width: '100%',
    gap: 10,
  },
  quizOptionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 13,
    borderRadius: 16,
    borderWidth: 1.5,
    gap: 10,
  },
  quizOptionText: {
    fontSize: 15,
    fontWeight: '800',
  },
  quizFeedbackBox: {
    width: '100%',
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    alignItems: 'center',
  },
  quizExplanationText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#059669',
    textAlign: 'center',
    marginBottom: 12,
  },
  quizNextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E11D48',
    paddingHorizontal: 22,
    paddingVertical: 10,
    borderRadius: 18,
    gap: 6,
    elevation: 2,
  },
  quizNextBtnText: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 13.5,
  },

  // Quiz Result
  quizResultCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    padding: 24,
    alignItems: 'center',
  },
  quizResultEmoji: {
    fontSize: 56,
  },
  quizResultTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#0F172A',
    marginTop: 6,
  },
  quizResultSubtitle: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 4,
    textAlign: 'center',
  },
  quizResultScorePill: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 20,
    alignItems: 'center',
    marginVertical: 18,
  },
  quizResultScoreBig: {
    fontSize: 32,
    fontWeight: '900',
    color: '#B45309',
  },
  quizResultScoreLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#92400E',
    marginTop: 2,
  },
  restartQuizBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0284C7',
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 18,
    gap: 6,
    elevation: 2,
  },
  restartQuizBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
  },

  // ---------------- MODAL STYLES ----------------
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 18,
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  modalWhiteCard: {
    width: '100%',
    maxWidth: 395,
    maxHeight: '94%',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 12,
    alignItems: 'center',
    elevation: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.22,
    shadowRadius: 14,
  },
  modalTopHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginBottom: 12,
    gap: 12,
  },
  modalBubble: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
  },
  modalBubbleEmoji: {
    fontSize: 28,
  },
  modalTitleBlock: {
    flex: 1,
    justifyContent: 'center',
  },
  modalWordTitle: {
    fontSize: 25,
    fontWeight: '900',
    color: '#0F172A',
    letterSpacing: 0.5,
  },
  modalMiniAudioBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  modalCloseButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  modalCaseSub: {
    fontSize: 12,
    fontWeight: '700',
    color: '#D97706',
    marginTop: 2,
  },

  // Modal Mode Switcher
  modalModeSwitcher: {
    flexDirection: 'row',
    width: '100%',
    backgroundColor: '#F1F5F9',
    borderRadius: 14,
    padding: 3,
    marginBottom: 10,
    gap: 4,
  },
  modalModeTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    borderRadius: 11,
    gap: 6,
  },
  modalModeTabActive: {
    backgroundColor: '#D97706',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
  },
  modalModeTabText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#64748B',
  },
  modalModeTabTextActive: {
    color: '#FFFFFF',
  },

  modalBodyScroll: {
    width: '100%',
  },
  modalBodyScrollContent: {
    alignItems: 'center',
    paddingBottom: 4,
  },

  // Slate Container & Controls
  slateContainer: {
    width: '100%',
    alignItems: 'center',
  },
  celebrationBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#A7F3D0',
    marginBottom: 8,
    gap: 6,
  },
  celebrationEmoji: {
    fontSize: 16,
  },
  celebrationText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#047857',
  },
  checkWritingBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    paddingVertical: 10,
    borderRadius: 16,
    gap: 6,
    marginTop: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
  },
  checkWritingBtnActive: {
    backgroundColor: '#10B981',
  },
  checkWritingBtnIdle: {
    backgroundColor: '#D97706',
  },
  checkWritingBtnText: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 13,
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  navBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 14,
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FDE68A',
    gap: 4,
  },
  navBtnDisabled: {
    backgroundColor: '#F8FAFC',
    borderColor: '#E2E8F0',
    opacity: 0.5,
  },
  navBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#B45309',
  },
  navBtnTextDisabled: {
    color: '#94A3B8',
  },
  navCounterText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#64748B',
  },

  // Typing Container
  typingContainer: {
    width: '100%',
  },
  modalSentenceBox: {
    backgroundColor: '#FFFBEB',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#FDE68A',
    padding: 12,
    width: '100%',
    marginBottom: 12,
  },
  sentenceHeaderLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  sentenceHeaderLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#92400E',
  },
  modalSentenceText: {
    fontSize: 13,
    color: '#78350F',
    fontWeight: '700',
    lineHeight: 18,
  },
  modalPracticeBox: {
    width: '100%',
    marginBottom: 14,
  },
  practiceHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  practiceTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#475569',
  },
  matchPill: {
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  matchPillText: {
    color: '#047857',
    fontSize: 10.5,
    fontWeight: '900',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    paddingHorizontal: 12,
  },
  inputRowMatched: {
    borderColor: '#10B981',
    backgroundColor: '#F0FDF4',
  },
  inputField: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
  inputClearBtn: {
    padding: 4,
  },
  modalPronounceBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    paddingVertical: 12,
    borderRadius: 18,
    backgroundColor: '#D97706',
    gap: 6,
    elevation: 2,
  },
  modalPronounceBtnText: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 14,
  },

  // Free Pad Magic Slate Mode Styles
  padModeRow: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 16,
    padding: 3,
    marginBottom: 12,
    gap: 4,
  },
  padModeTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 13,
    gap: 6,
  },
  padModeTabActive: {
    backgroundColor: '#EC4899',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
  },
  padModeTabText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#64748B',
  },
  padModeTabTextActive: {
    color: '#FFFFFF',
  },
  freeSlateCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: '#FBCFE8',
    padding: 14,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  slateOptionsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  slateModePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  slateModePillText: {
    color: '#B45309',
    fontWeight: '800',
    fontSize: 11.5,
  },
  toggleLinesBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    gap: 4,
  },
  toggleLinesBtnActive: {
    backgroundColor: '#0284C7',
  },
  toggleLinesBtnText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#64748B',
  },
  toggleLinesBtnTextActive: {
    color: '#FFFFFF',
  },

  // ---------------- HUB / GRID VIEW STYLES ----------------
  hubScrollView: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  hubScrollContent: {
    paddingBottom: 36,
  },
  hubSectionBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    marginHorizontal: 16,
    marginTop: 14,
    marginBottom: 6,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#BFDBFE',
    gap: 10,
  },
  hubSectionEmoji: {
    fontSize: 26,
  },
  hubSectionTextWrap: {
    flex: 1,
  },
  hubSectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1E40AF',
    marginBottom: 2,
  },
  hubSectionSubtitle: {
    fontSize: 12,
    color: '#3B82F6',
    lineHeight: 16,
    fontWeight: '500',
  },
  hubGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  hubCardWrapper: {
    marginBottom: 14,
  },
  hubCardTouchable: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    overflow: 'hidden',
    borderWidth: 2,
    borderBottomWidth: 5,
    borderColor: '#E2E8F0',
    borderBottomColor: '#CBD5E1',
    elevation: 4,
    shadowColor: '#0284C7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    minHeight: 195,
    justifyContent: 'space-between',
  },
  hubCardTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingTop: 11,
    paddingBottom: 10,
  },
  hubIconBubble: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.95)',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 3,
  },
  hubCardEmoji: {
    fontSize: 24,
  },
  hubBadgePill: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    paddingHorizontal: 9,
    paddingVertical: 3.5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.8)',
  },
  hubBadgeText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#0F172A',
  },
  hubCardBody: {
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 6,
    flex: 1,
    justifyContent: 'center',
  },
  hubCardTagline: {
    fontSize: 9.5,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  hubCardTitle: {
    fontSize: 15,
    fontWeight: '900',
    color: '#0F172A',
    marginBottom: 3,
  },
  hubCardSubtitle: {
    fontSize: 11,
    color: '#475569',
    lineHeight: 15,
    fontWeight: '500',
  },
  hubCardFooterWrap: {
    paddingHorizontal: 10,
    paddingBottom: 10,
    paddingTop: 2,
  },
  hubActionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6.5,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderBottomWidth: 2,
    borderBottomColor: 'rgba(0, 0, 0, 0.18)',
  },
  hubActionPillLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  hubActionPillText: {
    fontSize: 11.5,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  hubActionArrowCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerAllViewsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    paddingHorizontal: 10,
    paddingVertical: 4.5,
    borderRadius: 14,
    borderWidth: 1.2,
    borderColor: 'rgba(255, 255, 255, 0.5)',
    gap: 4,
  },
  headerAllViewsText: {
    color: '#FFFFFF',
    fontSize: 12,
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
});