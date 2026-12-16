// src/screens/nursery/games/games/AlphabetMatchGame.jsx
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Vibration,
  useWindowDimensions,
  Platform,
  StatusBar,
  Modal,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import SoundHelper from '../../../../utils/SoundHelper';
import { useScreenInsets } from '../../../../hooks/useScreenInsets';
import safeStorage from '../../../../utils/storage';
import {
  AnimatedPressable,
  CelebrationConfetti,
  FadeSlideIn,
  useShakeAnimation,
} from '../../../../components/AnimatedUI';

const STORAGE_KEY = '@kahaniland_alphabet_match_progress';
const LEGACY_STORAGE_KEY = '@nursery_alphabet_levels_v9';

// 26 Full Alphabets with multiple words
// (Note: B = Bird matching the school worksheet photo!)
const ALPHABET_ITEMS = {
  A: { letter: 'A', name: 'Apple', hindi: 'सेब', emoji: '🍎', color: '#EF4444' },
  B: { letter: 'B', name: 'Bird', hindi: 'चिड़िया', emoji: '🐦', color: '#0284C7' },
  C: { letter: 'C', name: 'Cat', hindi: 'बिल्ली', emoji: '🐱', color: '#F59E0B' },
  D: { letter: 'D', name: 'Dog', hindi: 'कुत्ता', emoji: '🐶', color: '#10B981' },
  E: { letter: 'E', name: 'Elephant', hindi: 'हाथी', emoji: '🐘', color: '#8B5CF6' },
  F: { letter: 'F', name: 'Fish', hindi: 'मछली', emoji: '🐟', color: '#06B6D4' },
  G: { letter: 'G', name: 'Grapes', hindi: 'अंगूर', emoji: '🍇', color: '#A855F7' },
  H: { letter: 'H', name: 'Hat', hindi: 'टोपी', emoji: '🎩', color: '#EC4899' },
  I: { letter: 'I', name: 'Ice Cream', hindi: 'आइसक्रीम', emoji: '🍦', color: '#F97316' },
  J: { letter: 'J', name: 'Joker', hindi: 'जोकर', emoji: '🤡', color: '#14B8A6' },
  K: { letter: 'K', name: 'Kite', hindi: 'पतंग', emoji: '🪁', color: '#6366F1' },
  L: { letter: 'L', name: 'Lion', hindi: 'शेर', emoji: '🦁', color: '#EAB308' },
  M: { letter: 'M', name: 'Mango', hindi: 'आम', emoji: '🥭', color: '#F97316' },
  N: { letter: 'N', name: 'Nest', hindi: 'घोंसला', emoji: '🪺', color: '#84CC16' },
  O: { letter: 'O', name: 'Orange', hindi: 'संतरा', emoji: '🍊', color: '#FB923C' },
  P: { letter: 'P', name: 'Parrot', hindi: 'तोता', emoji: '🦜', color: '#22C55E' },
  Q: { letter: 'Q', name: 'Queen', hindi: 'रानी', emoji: '👑', color: '#D946EF' },
  R: { letter: 'R', name: 'Rabbit', hindi: 'खरगोश', emoji: '🐰', color: '#38BDF8' },
  S: { letter: 'S', name: 'Sun', hindi: 'सूरज', emoji: '☀️', color: '#FACC15' },
  T: { letter: 'T', name: 'Tiger', hindi: 'बाघ', emoji: '🐯', color: '#EA580C' },
  U: { letter: 'U', name: 'Umbrella', hindi: 'छाता', emoji: '☂️', color: '#818CF8' },
  V: { letter: 'V', name: 'Violin', hindi: 'वायलिन', emoji: '🎻', color: '#C084FC' },
  W: { letter: 'W', name: 'Watch', hindi: 'घड़ी', emoji: '⌚', color: '#0284C7' },
  X: { letter: 'X', name: 'Xylophone', hindi: 'जाइलोफ़ोन', emoji: '🎼', color: '#F43F5E' },
  Y: { letter: 'Y', name: 'Yak', hindi: 'याक', emoji: '🐂', color: '#78350F' },
  Z: { letter: 'Z', name: 'Zebra', hindi: 'ज़ेबरा', emoji: '🦓', color: '#1E293B' },
};

// 20 Defined Levels (Level 1 has 1 pair, Level 2 has 2 pairs, ..., Level 5 has 5 pairs: Apple, Bird, Cat, Dog, Elephant)
const ALL_LETTERS = [
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J',
  'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T',
  'U', 'V', 'W', 'X', 'Y', 'Z',
];

const LEVELS = Array.from({ length: 20 }, (_, i) => {
  const levelNum = i + 1;
  const count = levelNum; // Level 1 = 1 pair, Level 2 = 2 pairs ... Level 20 = 20 pairs!
  const letters = ALL_LETTERS.slice(0, count);
  const titles = [
    'Level 1 • Letter A (1 Pair)',
    'Level 2 • Letters A & B (2 Pairs)',
    'Level 3 • Letters A, B, C (3 Pairs)',
    'Level 4 • Letters A to D (4 Pairs)',
    'Level 5 • Worksheet Match A to E (5 Pairs)',
    'Level 6 • Letters A to F (6 Pairs)',
    'Level 7 • Letters A to G (7 Pairs)',
    'Level 8 • Letters A to H (8 Pairs)',
    'Level 9 • Letters A to I (9 Pairs)',
    'Level 10 • Letters A to J (10 Pairs)',
    'Level 11 • Letters A to K (11 Pairs)',
    'Level 12 • Letters A to L (12 Pairs)',
    'Level 13 • Letters A to M (13 Pairs)',
    'Level 14 • Letters A to N (14 Pairs)',
    'Level 15 • Letters A to O (15 Pairs)',
    'Level 16 • Letters A to P (16 Pairs)',
    'Level 17 • Letters A to Q (17 Pairs)',
    'Level 18 • Letters A to R (18 Pairs)',
    'Level 19 • Letters A to S (19 Pairs)',
    'Level 20 • Grand Master A to T (20 Pairs)',
  ];
  return {
    level: levelNum,
    title: titles[i],
    letters,
    label: `Lvl ${levelNum} (${count}P)`,
  };
});

export default function AlphabetMatchGame({ onBack }) {
  const { width: rawWinWidth } = useWindowDimensions();
  const { topInset, bottomInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const SCREEN_WIDTH = Math.min(rawWinWidth, 760);
  const [currentLevel, setCurrentLevel] = useState(1);
  const [unlockedLevel, setUnlockedLevel] = useState(1);
  const [learnedLevels, setLearnedLevels] = useState([]);
  const [levelStars, setLevelStars] = useState({});
  const [showLevelModal, setShowLevelModal] = useState(false);

  const [selectedLeft, setSelectedLeft] = useState(null);
  const [selectedRight, setSelectedRight] = useState(null);
  const [matchedPairs, setMatchedPairs] = useState([]);
  const [shuffledLeft, setShuffledLeft] = useState([]);
  const [shuffledRight, setShuffledRight] = useState([]);
  const [score, setScore] = useState(0);
  const [won, setWon] = useState(false);

  const activeLevelData = useMemo(() => LEVELS[currentLevel - 1] || LEVELS[0], [currentLevel]);
  const totalPairs = activeLevelData.letters.length;

  // Responsive dimensions for matching cards (Level 1 has 1 pair, Level 5 has 5 pairs)
  const cardHeight =
    totalPairs === 1
      ? 104
      : totalPairs === 2
      ? 94
      : totalPairs === 3
      ? 84
      : totalPairs === 4
      ? 78
      : totalPairs === 5
      ? 74
      : 68;

  // Big, prominent emoji font size (picture side ONLY has the emoji!)
  const emojiFontSize =
    totalPairs === 1 ? 52 : totalPairs === 2 ? 46 : totalPairs === 3 ? 40 : totalPairs <= 5 ? 36 : 30;
  const wordFontSize =
    totalPairs === 1 ? 21 : totalPairs === 2 ? 19 : totalPairs === 3 ? 17 : totalPairs <= 5 ? 16 : 14;
  const hindiFontSize = totalPairs <= 2 ? 12 : totalPairs <= 5 ? 10 : 9;

  // Exact Deterministic Fixed Geometry
  const boardPaddingH = 10;
  const boardInnerPadding = 8;
  const boardWidth = Math.max(280, SCREEN_WIDTH - 20); // 10 padding on left and right of scroll area
  const centerGap = 36;
  const colWidth = Math.max(120, Math.floor((boardWidth - 2 * boardInnerPadding - centerGap) / 2));

  // Red dot horizontal centers
  const dotX_left = colWidth - 14;
  const dotX_right = colWidth + centerGap + 30;

  // Vertical offsets inside worksheetBoard
  const boardPaddingTop = 10;
  const badgeHeaderHeight = 36; // 28 height + 8 margin
  const cardMarginBottom = 10;
  const contentTopOffset = boardPaddingTop + badgeHeaderHeight;

  // Pure function to calculate vertical center of any row index
  const getCardCenterY = useCallback(
    (idx) => contentTopOffset + idx * (cardHeight + cardMarginBottom) + cardHeight / 2,
    [contentTopOffset, cardHeight, cardMarginBottom]
  );

  // Fixed Board Height (Never expands infinitely!)
  const boardHeight =
    contentTopOffset + totalPairs * (cardHeight + cardMarginBottom) + 8;

  // Load saved progress on mount so child resumes from where they left off (matching AlphabetScreen pattern)
  useEffect(() => {
    let isMounted = true;
    const loadSavedProgress = async () => {
      try {
        let raw = await safeStorage.getItem(STORAGE_KEY);
        if (!raw) {
          raw = await safeStorage.getItem(LEGACY_STORAGE_KEY);
        }
        if (raw && isMounted) {
          const data = typeof raw === 'string' ? JSON.parse(raw) : raw;
          if (data) {
            const savedLearned = Array.isArray(data.learnedLevels)
              ? data.learnedLevels
              : (Array.isArray(data.learnedLetters) ? data.learnedLetters : []);
            const savedIndex = typeof data.currentTargetIndex === 'number'
              ? data.currentTargetIndex
              : (typeof data.currentLevel === 'number' ? data.currentLevel : 1);
            const savedUnlocked = typeof data.unlockedLevel === 'number'
              ? data.unlockedLevel
              : (savedLearned.length > 0 ? Math.max(...savedLearned) + 1 : 1);

            if (savedLearned.length > 0) {
              setLearnedLevels(savedLearned);
            }
            if (savedUnlocked > 1) {
              setUnlockedLevel(Math.min(20, savedUnlocked));
            }
            if (savedIndex > 0 && savedIndex <= 20) {
              setCurrentLevel(savedIndex); // Resumes from where child left off!
            }
            if (data.levelStars && typeof data.levelStars === 'object') {
              setLevelStars(data.levelStars);
            }
          }
        }
      } catch (err) {
        console.warn('Error loading alphabet levels:', err);
      }
    };
    loadSavedProgress();
    return () => {
      isMounted = false;
    };
  }, []);

  const saveProgress = useCallback(
    async (lvl, stars = 3) => {
      try {
        const nextLearned = Array.from(new Set([...learnedLevels, lvl]));
        const nextTargetIndex = Math.min(20, lvl + 1);
        const nextUnlocked = Math.max(unlockedLevel, nextTargetIndex);
        const nextStars = { ...levelStars, [lvl]: Math.max(levelStars[lvl] || 0, stars) };

        setLearnedLevels(nextLearned);
        setUnlockedLevel(nextUnlocked);
        setLevelStars(nextStars);

        await safeStorage.setItem(STORAGE_KEY, {
          learnedLetters: nextLearned,
          learnedLevels: nextLearned,
          currentTargetIndex: nextTargetIndex,
          currentLevel: nextTargetIndex,
          unlockedLevel: nextUnlocked,
          levelStars: nextStars,
          lastUpdated: Date.now(),
        });
      } catch (err) {
        console.warn('Error saving alphabet progress:', err);
      }
    },
    [learnedLevels, unlockedLevel, levelStars],
  );

  const initLevel = useCallback((lvlNum) => {
    const lvl = LEVELS[lvlNum - 1] || LEVELS[0];
    const items = lvl.letters.map(k => ALPHABET_ITEMS[k]).filter(Boolean);

    setMatchedPairs([]);
    setSelectedLeft(null);
    setSelectedRight(null);
    setScore(0);
    setWon(false);

    // Left is ordered in standard sequence
    setShuffledLeft([...items]);

    // Right is shuffled so dots connect across different rows (like worksheet!)
    let jumbled = items.length > 1 ? [...items].sort(() => Math.random() - 0.5) : [...items];
    if (items.length > 1 && jumbled.every((item, idx) => item.letter === items[idx].letter)) {
      // Guaranteed cross-matching
      jumbled = [...jumbled.slice(1), jumbled[0]];
    }
    setShuffledRight(jumbled);

    // Fast, lightweight audio prompt (0 lag!)
    const isHi = SoundHelper.getVoiceLanguage && SoundHelper.getVoiceLanguage().startsWith('hi');
    if (isHi) {
      SoundHelper.speak(`लेवल ${lvlNum}!`, { language: 'hi-IN' });
    } else {
      SoundHelper.speak(`Level ${lvlNum}!`, { language: 'en-IN' });
    }
  }, []);

  useEffect(() => {
    initLevel(currentLevel);
  }, [currentLevel, initLevel]);

  // Fast, Snappy Level Switching with Unlock check
  const changeLevel = useCallback((lvl) => {
    if (lvl > unlockedLevel) {
      Vibration.vibrate(40);
      const isHi = SoundHelper.getVoiceLanguage && SoundHelper.getVoiceLanguage().startsWith('hi');
      if (isHi) {
        SoundHelper.speak(`लेवल ${lvl} अभी बंद है! पहले लेवल ${unlockedLevel} पूरा कीजिए!`, { language: 'hi-IN' });
      } else {
        SoundHelper.speak(`Level ${lvl} is locked! Complete Level ${unlockedLevel} first!`, { language: 'en-IN' });
      }
      return;
    }
    setCurrentLevel(lvl);
  }, [unlockedLevel]);

  // Tap Left Item (Picture Emoji + Dot) - Fast & Snappy
  const handleLeftPress = useCallback((item) => {
    if (won || matchedPairs.includes(item.letter)) return;
    Vibration.vibrate(8);
    const isHi = SoundHelper.getVoiceLanguage && SoundHelper.getVoiceLanguage().startsWith('hi');

    // If a word on the right is already selected, verify match!
    if (selectedRight) {
      if (selectedRight.letter === item.letter) {
        // MATCH!
        Vibration.vibrate(15);
        const nextScore = score + 1;
        const nextMatched = [...matchedPairs, item.letter];
        setMatchedPairs(nextMatched);
        setScore(nextScore);
        setSelectedLeft(null);
        setSelectedRight(null);
        if (isHi) {
          SoundHelper.speak(`जोड़ी मिल गई! ${item.hindi || item.name}!`, { language: 'hi-IN' });
        } else {
          SoundHelper.speak(`${item.name}! Matched!`, { language: 'en-IN' });
        }

        if (nextScore >= totalPairs) {
          setWon(true);
          if (isHi) {
            SoundHelper.speak('शाबाश! लेवल पूरा!', { language: 'hi-IN' });
          } else {
            SoundHelper.speak('Cleared! Great job!', { language: 'en-IN' });
          }
          saveProgress(currentLevel, 3);
        }
      } else {
        // Mismatch
        Vibration.vibrate(25);
        if (isHi) {
          SoundHelper.speak('फिर कोशिश कीजिए!', { language: 'hi-IN' });
        } else {
          SoundHelper.speak('Try again!', { language: 'en-IN' });
        }
        setSelectedRight(null);
        setSelectedLeft(item);
      }
      return;
    }

    // Otherwise select this left item immediately
    setSelectedLeft(item);
    if (isHi && item.hindi) {
      SoundHelper.speak(`${item.letter}! ${item.hindi}!`, { language: 'hi-IN' });
    } else {
      SoundHelper.speak(`${item.letter}! ${item.name}!`, { language: 'en-IN' });
    }
  }, [won, matchedPairs, selectedRight, score, totalPairs, currentLevel]);

  // Tap Right Item (Dot + Word) - Fast & Snappy
  const handleRightPress = useCallback((item) => {
    if (won || matchedPairs.includes(item.letter)) return;
    Vibration.vibrate(8);
    const isHi = SoundHelper.getVoiceLanguage && SoundHelper.getVoiceLanguage().startsWith('hi');

    // If a picture on the left is already selected, verify match!
    if (selectedLeft) {
      if (selectedLeft.letter === item.letter) {
        // MATCH!
        Vibration.vibrate(15);
        const nextScore = score + 1;
        const nextMatched = [...matchedPairs, item.letter];
        setMatchedPairs(nextMatched);
        setScore(nextScore);
        setSelectedLeft(null);
        setSelectedRight(null);
        if (isHi) {
          SoundHelper.speak(`जोड़ी मिल गई! ${item.hindi || item.name}!`, { language: 'hi-IN' });
        } else {
          SoundHelper.speak(`${item.name}! Matched!`, { language: 'en-IN' });
        }

        if (nextScore >= totalPairs) {
          setWon(true);
          if (isHi) {
            SoundHelper.speak('शाबाश! लेवल पूरा!', { language: 'hi-IN' });
          } else {
            SoundHelper.speak('Cleared! Great job!', { language: 'en-IN' });
          }
          saveProgress(currentLevel, 3);
        }
      } else {
        // Mismatch
        Vibration.vibrate(25);
        if (isHi) {
          SoundHelper.speak('फिर कोशिश कीजिए!', { language: 'hi-IN' });
        } else {
          SoundHelper.speak('Try again!', { language: 'en-IN' });
        }
        setSelectedLeft(null);
        setSelectedRight(item);
      }
      return;
    }

    // Otherwise select this right item immediately
    setSelectedRight(item);
    if (isHi && item.hindi) {
      SoundHelper.speak(`${item.letter} से ${item.hindi}!`, { language: 'hi-IN' });
    } else {
      SoundHelper.speak(`${item.letter} for ${item.name}!`, { language: 'en-IN' });
    }
  }, [won, matchedPairs, selectedLeft, score, totalPairs, currentLevel]);

  const handleNextLevel = () => {
    if (currentLevel < 20) {
      setCurrentLevel(prev => prev + 1);
    } else {
      initLevel(currentLevel);
    }
  };

  // Active guide line index calculations
  const leftSelectedIndex = selectedLeft
    ? shuffledLeft.findIndex(x => x.letter === selectedLeft.letter)
    : -1;
  const rightSelectedIndex = selectedRight
    ? shuffledRight.findIndex(x => x.letter === selectedRight.letter)
    : -1;

  return (
    <View style={styles.container}>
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

      {/* Header - Safe top padding for Android punch-hole & status bar */}
      <LinearGradient colors={['#A46EFF', '#8243F5', '#6D28D9']} style={[styles.header, { minHeight: headerMinHeight, paddingTop: headerPaddingTop, paddingBottom: headerPaddingBottom,}]}>
        <AnimatedPressable scaleTo={0.9} onPress={onBack} style={styles.backBtn} activeOpacity={0.8}>
          <MaterialIcons name="arrow-back" size={24} color="#6D28D9" />
        </AnimatedPressable>

        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle} numberOfLines={1} ellipsizeMode="tail">🔤 Match the Following</Text>
          <Text style={styles.headerSubtitle} numberOfLines={1} ellipsizeMode="tail">{activeLevelData.title}</Text>
        </View>

        <TouchableOpacity
          style={styles.levelCapsule}
          onPress={() => setShowLevelModal(true)}
          activeOpacity={0.8}
        >
          <MaterialIcons name="grid-view" size={16} color="#FFFFFF" />
          <Text style={styles.levelCapsuleText}>Lvl {currentLevel}/20</Text>
        </TouchableOpacity>
      </LinearGradient>

      {/* Horizontal Level Tabs */}
      <View style={styles.levelTabsContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.levelTabsRow}
        >
          {LEVELS.map(lvl => {
            const isActive = currentLevel === lvl.level;
            const isUnlocked = lvl.level <= unlockedLevel;
            const isCompleted = (levelStars[lvl.level] > 0) || (learnedLevels && learnedLevels.includes(lvl.level)) || lvl.level < unlockedLevel;
            const stars = levelStars[lvl.level] || 0;
            return (
              <TouchableOpacity
                key={`lvl-tab-${lvl.level}`}
                style={[
                  styles.levelTab,
                  isActive && styles.levelTabActive,
                  !isUnlocked && { opacity: 0.6 },
                ]}
                onPress={() => changeLevel(lvl.level)}
                activeOpacity={0.7}
              >
                <Text style={[styles.levelTabText, isActive && styles.levelTabTextActive]}>
                  {!isUnlocked ? '🔒 ' : isActive ? '⭐ ' : isCompleted ? '✅ ' : ''}{lvl.label}{stars > 0 ? ` (${stars}★)` : ''}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Worksheet Guide Banner */}
      <View style={styles.worksheetGuideBanner}>
        {selectedLeft ? (
          <View style={styles.guideRow}>
            <View style={[styles.guideChip, { backgroundColor: selectedLeft.color }]}>
              <Text style={styles.guideEmoji}>{selectedLeft.emoji}</Text>
            </View>
            <Text style={styles.guideDashes}>🔴 ──►</Text>
            <View style={styles.guidePromptBox}>
              <Text style={styles.guidePromptText} numberOfLines={1}>
                Tap Dot 🔴 next to "{selectedLeft.name}"
              </Text>
            </View>
          </View>
        ) : selectedRight ? (
          <View style={styles.guideRow}>
            <View style={styles.guidePromptBox}>
              <Text style={styles.guidePromptText} numberOfLines={1}>
                Tap Picture for "{selectedRight.name}"
              </Text>
            </View>
            <Text style={styles.guideDashes}>◄── 🔴</Text>
            <View style={[styles.guideChip, { backgroundColor: selectedRight.color }]}>
              <Text style={styles.guideChipText}>{selectedRight.name}</Text>
            </View>
          </View>
        ) : (
          <View style={styles.guideRow}>
            <Text style={styles.guideHintText} numberOfLines={1}>
              ✏️ Tap Picture 🔴 ──► Match Line ──► Tap Word 🔴
            </Text>
          </View>
        )}
      </View>

      {/* Main Worksheet Matching Board */}
      <ScrollView
        contentContainerStyle={styles.playScrollArea}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.worksheetBoard, { width: boardWidth, height: boardHeight }]}>
          {/* Column 1: ONLY Pictures/Emojis + Red Connector Dots */}
          <View style={[styles.columnContainer, { width: colWidth }]}>
            <View style={styles.columnHeaderBadge}>
              <Text style={styles.columnHeaderText}>🖼️ PICTURES</Text>
            </View>

            {shuffledLeft.map((item) => {
              const isMatched = matchedPairs.includes(item.letter);
              const isSelected = selectedLeft?.letter === item.letter;
              return (
                <TouchableOpacity
                  key={`left-${item.letter}`}
                  style={[
                    styles.rowCard,
                    { width: colWidth, height: cardHeight },
                    isSelected && styles.cardSelected,
                    isMatched && styles.cardMatched,
                  ]}
                  onPress={() => handleLeftPress(item)}
                  disabled={isMatched}
                  activeOpacity={0.8}
                >
                  <View style={styles.cardInnerRow}>
                    {/* ONLY Picture Emoji - Centered, Large, Clear */}
                    <View style={styles.cardEmojiOnlyBox}>
                      <Text style={[styles.cardEmojiText, { fontSize: emojiFontSize }]}>
                        {item.emoji}
                      </Text>
                    </View>

                    {/* Right: Red Connector Dot (🔴) */}
                    <View
                      style={[
                        styles.bulletDot,
                        isSelected && styles.bulletDotSelected,
                        isMatched && styles.bulletDotMatched,
                      ]}
                    >
                      <View style={[styles.bulletDotCore, isMatched && styles.bulletDotCoreMatched]} />
                      {isMatched && (
                        <MaterialIcons name="check" size={13} color="#FFFFFF" style={styles.checkIconAbs} />
                      )}
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Center Matching Zone (Where Straight Lines Travel Between Red Dots) */}
          <View style={{ width: centerGap }} />

          {/* Column 2: Red Connector Dots + Words */}
          <View style={[styles.columnContainer, { width: colWidth }]}>
            <View style={styles.columnHeaderBadge}>
              <Text style={styles.columnHeaderText}>📝 WORDS</Text>
            </View>

            {shuffledRight.map((item) => {
              const isMatched = matchedPairs.includes(item.letter);
              const isRightSelected = selectedRight?.letter === item.letter;
              return (
                <TouchableOpacity
                  key={`right-${item.letter}`}
                  style={[
                    styles.rowCard,
                    { width: colWidth, height: cardHeight },
                    isRightSelected && styles.cardSelected,
                    isMatched && styles.cardMatched,
                  ]}
                  onPress={() => handleRightPress(item)}
                  disabled={isMatched}
                  activeOpacity={0.8}
                >
                  <View style={styles.cardInnerRow}>
                    {/* Left: Red Connector Dot (🔴) */}
                    <View
                      style={[
                        styles.bulletDot,
                        isRightSelected && styles.bulletDotSelected,
                        isMatched && styles.bulletDotMatched,
                      ]}
                    >
                      <View style={[styles.bulletDotCore, isMatched && styles.bulletDotCoreMatched]} />
                      {isMatched && (
                        <MaterialIcons name="check" size={13} color="#FFFFFF" style={styles.checkIconAbs} />
                      )}
                    </View>

                    {/* Right: Word Text & Hindi Meaning & Speaker */}
                    <View style={styles.cardRightContent}>
                      <View style={styles.wordHeaderRow}>
                        <Text
                          numberOfLines={1}
                          style={[
                            styles.wordTitleText,
                            { fontSize: wordFontSize, color: isMatched ? '#15803D' : '#0F172A' },
                          ]}
                        >
                          {item.name}
                        </Text>
                        <TouchableOpacity
                          onPress={() => SoundHelper.speak(`${item.name}`)}
                          style={styles.speakerBtn}
                          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                        >
                          <MaterialIcons name="volume-up" size={15} color="#64748B" />
                        </TouchableOpacity>
                      </View>
                      <Text
                        numberOfLines={1}
                        style={[
                          styles.hindiText,
                          { fontSize: hindiFontSize, color: isMatched ? '#16A34A' : '#64748B' },
                        ]}
                      >
                        {item.hindi}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* ============================================================== */}
          {/* CONNECTING MATCH LINES & CRISP TRIANGULAR ARROWS (100% NATIVE) */}
          {/* ============================================================== */}

          {/* Matched Pairs: Clean Straight Lines from Left Red Dot to Right Red Dot */}
          {matchedPairs.map((ltr) => {
            const leftIdx = shuffledLeft.findIndex(x => x.letter === ltr);
            const rightIdx = shuffledRight.findIndex(x => x.letter === ltr);
            if (leftIdx === -1 || rightIdx === -1) return null;

            const x1 = dotX_left;
            const y1 = getCardCenterY(leftIdx);
            const x2 = dotX_right;
            const y2 = getCardCenterY(rightIdx);

            const dx = x2 - x1;
            const dy = y2 - y1;
            const length = Math.hypot(dx, dy);
            const angleRad = Math.atan2(dy, dx);
            const angleDeg = angleRad * (180 / Math.PI);
            const midX = (x1 + x2) / 2;
            const midY = (y1 + y2) / 2;

            return (
              <React.Fragment key={`matched-connection-${ltr}`}>
                {/* 1. Main Solid Dark Connecting Line (Worksheet Pencil Style) */}
                <View
                  pointerEvents="none"
                  style={{
                    position: 'absolute',
                    left: midX - length / 2,
                    top: midY - 2,
                    width: length,
                    height: 4,
                    backgroundColor: '#0F172A',
                    borderRadius: 2,
                    transform: [{ rotate: `${angleDeg}deg` }],
                    zIndex: 998,
                    elevation: 998,
                  }}
                />

                {/* 2. Sharp Triangular Arrowhead pointing directly into right dot */}
                <View
                  pointerEvents="none"
                  style={{
                    position: 'absolute',
                    left: x2 - 12 * Math.cos(angleRad) - 7,
                    top: y2 - 12 * Math.sin(angleRad) - 7,
                    width: 14,
                    height: 14,
                    justifyContent: 'center',
                    alignItems: 'center',
                    transform: [{ rotate: `${angleDeg}deg` }],
                    zIndex: 999,
                    elevation: 999,
                  }}
                >
                  <View
                    style={{
                      width: 0,
                      height: 0,
                      borderTopWidth: 6,
                      borderBottomWidth: 6,
                      borderLeftWidth: 13,
                      borderTopColor: 'transparent',
                      borderBottomColor: 'transparent',
                      borderLeftColor: '#0F172A',
                    }}
                  />
                </View>

                {/* 3. Black Center Pins inside Left and Right Red Dots */}
                <View
                  pointerEvents="none"
                  style={{
                    position: 'absolute',
                    left: x1 - 4,
                    top: y1 - 4,
                    width: 8,
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: '#0F172A',
                    zIndex: 999,
                    elevation: 999,
                  }}
                />
                <View
                  pointerEvents="none"
                  style={{
                    position: 'absolute',
                    left: x2 - 4,
                    top: y2 - 4,
                    width: 8,
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: '#0F172A',
                    zIndex: 999,
                    elevation: 999,
                  }}
                />
              </React.Fragment>
            );
          })}

          {/* Active Selection Guide Line: Left Item Selected */}
          {leftSelectedIndex !== -1 && !matchedPairs.includes(selectedLeft?.letter) && (
            <React.Fragment key="active-guide-left-fragment">
              <View
                pointerEvents="none"
                style={{
                  position: 'absolute',
                  left: dotX_left,
                  top: getCardCenterY(leftSelectedIndex) - 1.5,
                  width: centerGap * 0.85,
                  height: 3.5,
                  backgroundColor: '#EA580C',
                  borderRadius: 2,
                  zIndex: 998,
                  elevation: 998,
                }}
              />
              <View
                pointerEvents="none"
                style={{
                  position: 'absolute',
                  left: dotX_left + centerGap * 0.85 - 2,
                  top: getCardCenterY(leftSelectedIndex) - 6,
                  width: 12,
                  height: 12,
                  justifyContent: 'center',
                  alignItems: 'center',
                  zIndex: 999,
                  elevation: 999,
                }}
              >
                <View
                  style={{
                    width: 0,
                    height: 0,
                    borderTopWidth: 5,
                    borderBottomWidth: 5,
                    borderLeftWidth: 10,
                    borderTopColor: 'transparent',
                    borderBottomColor: 'transparent',
                    borderLeftColor: '#EA580C',
                  }}
                />
              </View>
            </React.Fragment>
          )}

          {/* Active Selection Guide Line: Right Item Selected */}
          {rightSelectedIndex !== -1 && !matchedPairs.includes(selectedRight?.letter) && (
            <React.Fragment key="active-guide-right-fragment">
              <View
                pointerEvents="none"
                style={{
                  position: 'absolute',
                  left: dotX_right - centerGap * 0.85,
                  top: getCardCenterY(rightSelectedIndex) - 1.5,
                  width: centerGap * 0.85,
                  height: 3.5,
                  backgroundColor: '#EA580C',
                  borderRadius: 2,
                  zIndex: 998,
                  elevation: 998,
                }}
              />
              <View
                pointerEvents="none"
                style={{
                  position: 'absolute',
                  left: dotX_right - centerGap * 0.85 - 10,
                  top: getCardCenterY(rightSelectedIndex) - 6,
                  width: 12,
                  height: 12,
                  justifyContent: 'center',
                  alignItems: 'center',
                  transform: [{ rotate: '180deg' }],
                  zIndex: 999,
                  elevation: 999,
                }}
              >
                <View
                  style={{
                    width: 0,
                    height: 0,
                    borderTopWidth: 5,
                    borderBottomWidth: 5,
                    borderLeftWidth: 10,
                    borderTopColor: 'transparent',
                    borderBottomColor: 'transparent',
                    borderLeftColor: '#EA580C',
                  }}
                />
              </View>
            </React.Fragment>
          )}
        </View>

        {/* Progress summary ribbon */}
        {matchedPairs.length > 0 && (
          <View style={styles.matchedRibbonContainer}>
            <Text style={styles.matchedRibbonTitle}>Matched Pairs ({matchedPairs.length}/{totalPairs}):</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.matchedRibbonRow}>
              {matchedPairs.map(ltr => {
                const item = ALPHABET_ITEMS[ltr];
                return (
                  <View key={`ribbon-${ltr}`} style={styles.matchedRibbonChip}>
                    <Text style={styles.ribbonEmojiText}>{item.emoji}</Text>
                    <MaterialIcons name="arrow-forward" size={13} color="#10B981" style={{ marginHorizontal: 3 }} />
                    <Text style={styles.ribbonNameText}>{item.name}</Text>
                    <MaterialIcons name="check-circle" size={14} color="#10B981" style={{ marginLeft: 3 }} />
                  </View>
                );
              })}
            </ScrollView>
          </View>
        )}

        {/* Bottom Actions */}
        <View style={styles.bottomBar}>
          <AnimatedPressable scaleTo={0.94}
            style={styles.actionBtn}
            onPress={() => setShowLevelModal(true)}
            activeOpacity={0.8}
          >
            <LinearGradient colors={['#6366F1', '#4F46E5']} style={styles.actionGradient}>
              <MaterialIcons name="apps" size={20} color="#FFFFFF" />
              <Text style={styles.actionBtnText}>All Levels (1-20)</Text>
            </LinearGradient>
          </AnimatedPressable>

          <AnimatedPressable scaleTo={0.94}
            style={styles.actionBtn}
            onPress={() => initLevel(currentLevel)}
            activeOpacity={0.8}
          >
            <LinearGradient colors={['#EF4444', '#DC2626']} style={styles.actionGradient}>
              <MaterialIcons name="refresh" size={20} color="#FFFFFF" />
              <Text style={styles.actionBtnText}>Restart Level</Text>
            </LinearGradient>
          </AnimatedPressable>
        </View>
      </ScrollView>

      {/* WIN POPUP MODAL (With Close Icon in Top of Right) */}
      <Modal visible={won} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <FadeSlideIn offsetY={16} initialScale={0.9} duration={300}>
<View style={styles.winCard}>
            {/* CLOSE ICON IN TOP OF RIGHT */}
            <TouchableOpacity
              style={styles.winCloseIconTopRight}
              onPress={() => setWon(false)}
              activeOpacity={0.8}
            >
              <MaterialIcons name="close" size={22} color="#FFFFFF" />
            </TouchableOpacity>

            <LinearGradient colors={['#FF6B6B', '#DC2626']} style={styles.winHeader}>
              <Text style={styles.winCrown}>🏆</Text>
              <Text style={styles.winTitle}>LEVEL {currentLevel} CLEARED!</Text>
              <Text style={styles.winSubtitle}>अक्षर व शब्द मिलान पूरा हुआ!</Text>
            </LinearGradient>

            <View style={styles.winBody}>
              <View style={styles.starsRow}>
                <Text style={styles.starIcon}>⭐</Text>
                <Text style={styles.starIcon}>⭐</Text>
                <Text style={styles.starIcon}>⭐</Text>
              </View>

              <Text style={styles.winScoreText}>
                You matched all {totalPairs} worksheet pairs! 🌟
              </Text>

              <View style={styles.winButtonsCol}>
                {currentLevel < 20 ? (
                  <AnimatedPressable scaleTo={0.94}
                    style={styles.nextLevelBtn}
                    onPress={handleNextLevel}
                    activeOpacity={0.85}
                  >
                    <LinearGradient colors={['#10B981', '#059669']} style={styles.btnGradient}>
                      <Text style={styles.btnGradientText}>Next Level {currentLevel + 1} ➔</Text>
                    </LinearGradient>
                  </AnimatedPressable>
                ) : (
                  <View style={styles.finalChampBanner}>
                    <Text style={styles.finalChampText}>👑 ALPHABET SUPER MASTER! 👑</Text>
                  </View>
                )}

                <TouchableOpacity
                  style={styles.chooseLevelBtn}
                  onPress={() => {
                    setWon(false);
                    setShowLevelModal(true);
                  }}
                  activeOpacity={0.85}
                >
                  <LinearGradient colors={['#3B82F6', '#1D4ED8']} style={styles.btnGradient}>
                    <Text style={styles.btnGradientText}>Choose Level (1-20) 📋</Text>
                  </LinearGradient>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.replayBtn}
                  onPress={() => initLevel(currentLevel)}
                  activeOpacity={0.85}
                >
                  <Text style={styles.replayBtnText}>Replay Level 🔄</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
</FadeSlideIn>
<CelebrationConfetti active={won} />
        </View>
      </Modal>

      {/* 20 LEVELS SELECTOR MODAL (ALL UNLOCKED) */}
      <Modal visible={showLevelModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.levelModalCard}>
            <LinearGradient colors={['#FF6B6B', '#DC2626']} style={styles.levelModalHeader}>
              <View>
                <Text style={styles.levelModalTitle}>Select Level</Text>
                <Text style={styles.levelModalSubtitle}>Level {currentLevel} of 20 • {unlockedLevel} Unlocked</Text>
              </View>
              <TouchableOpacity
                onPress={() => setShowLevelModal(false)}
                style={styles.levelModalCloseBtn}
              >
                <MaterialIcons name="close" size={24} color="#FFFFFF" />
              </TouchableOpacity>
            </LinearGradient>

            <ScrollView contentContainerStyle={styles.levelGridScroll}>
              <View style={styles.levelGrid}>
                {LEVELS.map((lvl) => {
                  const isCurrent = lvl.level === currentLevel;
                  const isUnlocked = lvl.level <= unlockedLevel;
                  const isCompleted = (levelStars[lvl.level] > 0) || (learnedLevels && learnedLevels.includes(lvl.level)) || lvl.level < unlockedLevel;
                  const stars = levelStars[lvl.level] || 0;
                  return (
                    <TouchableOpacity
                      key={`grid-lvl-${lvl.level}`}
                      style={[
                        styles.levelGridItem,
                        isCompleted && { borderColor: '#16A34A', borderWidth: 2, backgroundColor: '#F0FDF4' },
                        isCurrent && styles.levelGridItemCurrent,
                        !isUnlocked && { opacity: 0.55, backgroundColor: '#F1F5F9' },
                      ]}
                      onPress={() => {
                        if (!isUnlocked) {
                          Vibration.vibrate(40);
                          SoundHelper.speak(`Level ${lvl.level} is locked! Complete Level ${unlockedLevel} first! 🔒`);
                          return;
                        }
                        setCurrentLevel(lvl.level);
                        setShowLevelModal(false);
                      }}
                      activeOpacity={0.8}
                    >
                      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                        <Text
                          style={[
                            styles.levelGridItemNum,
                            isCurrent && styles.levelGridItemNumCurrent,
                          ]}
                        >
                          {!isUnlocked ? '🔒' : lvl.level}
                        </Text>
                        {isCompleted && <Text style={{ fontSize: 11 }}>✅</Text>}
                      </View>
                      <Text style={styles.levelGridItemPairs}>
                        {lvl.letters.length} Pairs
                      </Text>
                      <View style={styles.gridStarsRow}>
                        <Text style={styles.gridStar}>{stars >= 1 ? '⭐' : '☆'}</Text>
                        <Text style={styles.gridStar}>{stars >= 2 ? '⭐' : '☆'}</Text>
                        <Text style={styles.gridStar}>{stars >= 3 ? '⭐' : '☆'}</Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 14,
    paddingTop: 12,
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
    borderBottomWidth: 1.5,
    borderBottomColor: 'rgba(255, 255, 255, 0.25)',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 6,
  },
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#DDD6FE',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerTitleWrap: {
    flex: 1,
    marginLeft: 12,
  },
  headerTitle: { fontSize: 19, fontWeight: '900', color: '#FFFFFF', letterSpacing: 0.2 },
  headerSubtitle: { fontSize: 12.5, color: 'rgba(255, 255, 255, 0.92)', fontWeight: '700', marginTop: 1 },
  levelCapsule: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 18,
    gap: 5,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.42)',
  },
  levelCapsuleText: { color: '#FFFFFF', fontWeight: '900', fontSize: 13 },

  // Level Tabs (All Unlocked)
  levelTabsContainer: {
    backgroundColor: '#FFF1F2',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#FEE2E2',
  },
  levelTabsRow: {
    paddingHorizontal: 12,
    alignItems: 'center',
    gap: 8,
  },
  levelTab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#FCA5A5',
  },
  levelTabActive: {
    backgroundColor: '#DC2626',
    borderColor: '#B91C1C',
    transform: [{ scale: 1.02 }],
  },
  levelTabText: { fontSize: 12, fontWeight: '800', color: '#991B1B' },
  levelTabTextActive: { color: '#FFFFFF', fontWeight: '900' },

  // Guide Banner
  worksheetGuideBanner: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 10,
    marginTop: 8,
    marginBottom: 6,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FED7AA',
    elevation: 1,
  },
  guideRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  guideChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    gap: 4,
  },
  guideEmoji: { fontSize: 16 },
  guideChipText: { color: '#FFFFFF', fontWeight: '900', fontSize: 12 },
  guideDashes: { color: '#EA580C', fontWeight: '900', fontSize: 13 },
  guidePromptBox: {
    backgroundColor: '#FFF7ED',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FDBA74',
  },
  guidePromptText: { fontSize: 12, fontWeight: '800', color: '#C2410C' },
  guideHintText: { fontSize: 12, fontWeight: '800', color: '#B45309' },

  // Main Worksheet Board (Fixed deterministic width and height)
  playScrollArea: {
    paddingHorizontal: 10,
    paddingTop: 4,
    paddingBottom: 24,
    width: '100%',
    alignItems: 'center',
  },
  worksheetBoard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderWidth: 2,
    borderColor: '#E2E8F0',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    position: 'relative',
  },
  columnContainer: {
    // Width is passed explicitly in inline style { width: colWidth }
  },
  columnHeaderBadge: {
    backgroundColor: '#0F172A',
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    width: '100%',
  },
  columnHeaderText: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 11,
    letterSpacing: 0.6,
  },

  // Row Cards (Direct fixed width & height styling, zero collapse!)
  rowCard: {
    marginBottom: 10,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#CBD5E1',
    backgroundColor: '#FFFFFF',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  cardInnerRow: {
    width: '100%',
    height: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
  },
  cardSelected: {
    borderColor: '#F59E0B',
    backgroundColor: '#FFFBEB',
  },
  cardMatched: {
    borderColor: '#10B981',
    backgroundColor: '#F0FDF4',
  },

  // Picture Side Layout: ONLY Picture Emoji (Centered, Beautiful, No Words)
  cardEmojiOnlyBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardEmojiText: {
    includeFontPadding: false,
  },

  // Word Side Layout
  cardRightContent: {
    flex: 1,
    marginLeft: 8,
    justifyContent: 'center',
  },
  wordHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  wordTitleText: {
    fontWeight: '900',
    letterSpacing: 0.2,
    flexShrink: 1,
  },
  speakerBtn: {
    padding: 2,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    marginLeft: 4,
  },
  hindiText: {
    fontWeight: '700',
    marginTop: 1,
  },

  // Prominent Red Connector Bullets (🔴 Matching Worksheet Style)
  bulletDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#DC2626',
    borderWidth: 2,
    borderColor: '#991B1B',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
  },
  bulletDotSelected: {
    backgroundColor: '#EA580C',
    borderColor: '#F59E0B',
    transform: [{ scale: 1.15 }],
  },
  bulletDotMatched: {
    backgroundColor: '#10B981',
    borderColor: '#059669',
  },
  bulletDotCore: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FEE2E2',
  },
  bulletDotCoreMatched: {
    backgroundColor: '#FFFFFF',
  },
  checkIconAbs: {
    position: 'absolute',
  },

  // Matched Ribbon
  matchedRibbonContainer: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 10,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  matchedRibbonTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 6,
  },
  matchedRibbonRow: {
    flexDirection: 'row',
    gap: 8,
  },
  matchedRibbonChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
    borderWidth: 1.5,
    borderColor: '#86EFAC',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  ribbonEmojiText: { fontSize: 16, marginRight: 4 },
  ribbonNameText: { fontSize: 12, fontWeight: '800', color: '#0F172A' },

  // Bottom Action Buttons
  bottomBar: {
    width: '100%',
    flexDirection: 'row',
    gap: 12,
    marginTop: 14,
  },
  actionBtn: { flex: 1, borderRadius: 14, overflow: 'hidden' },
  actionGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 8,
  },
  actionBtnText: { color: '#FFFFFF', fontWeight: '900', fontSize: 14 },

  // Modals & Win Card
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  winCard: {
    width: '92%',
    maxWidth: 380,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    overflow: 'hidden',
    position: 'relative',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
  },
  // TOP-RIGHT CLOSE BUTTON (✖)
  winCloseIconTopRight: {
    position: 'absolute',
    top: 14,
    right: 14,
    zIndex: 99,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  winHeader: {
    paddingVertical: 24,
    alignItems: 'center',
  },
  winCrown: { fontSize: 50 },
  winTitle: { fontSize: 22, fontWeight: '900', color: '#FFFFFF', marginTop: 6 },
  winSubtitle: { fontSize: 13, fontWeight: '700', color: '#FEE2E2', marginTop: 2 },
  winBody: { padding: 20, alignItems: 'center' },
  starsRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  starIcon: { fontSize: 32 },
  winScoreText: { fontSize: 15, fontWeight: '800', color: '#1E293B', textAlign: 'center', marginBottom: 20 },
  winButtonsCol: { width: '100%', gap: 10 },
  nextLevelBtn: { borderRadius: 14, overflow: 'hidden' },
  btnGradient: {
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnGradientText: { color: '#FFFFFF', fontSize: 15, fontWeight: '900' },
  finalChampBanner: {
    backgroundColor: '#FEF3C7',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#F59E0B',
  },
  finalChampText: { color: '#B45309', fontWeight: '900', fontSize: 14 },
  chooseLevelBtn: { borderRadius: 14, overflow: 'hidden' },
  replayBtn: {
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 14,
    backgroundColor: '#F1F5F9',
  },
  replayBtnText: { color: '#475569', fontSize: 14, fontWeight: '800' },

  // Levels Grid Modal
  levelModalCard: {
    width: '94%',
    maxHeight: '82%',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    overflow: 'hidden',
  },
  levelModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  levelModalTitle: { fontSize: 18, fontWeight: '900', color: '#FFFFFF' },
  levelModalSubtitle: { fontSize: 12, color: '#FEE2E2', marginTop: 2 },
  levelModalCloseBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  levelGridScroll: { padding: 16 },
  levelGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'space-between',
  },
  levelGridItem: {
    width: '22%',
    aspectRatio: 1,
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 4,
  },
  levelGridItemCurrent: {
    backgroundColor: '#FEF2F2',
    borderColor: '#DC2626',
    borderWidth: 2,
  },
  levelGridItemNum: {
    fontSize: 16,
    fontWeight: '900',
    color: '#1E293B',
  },
  levelGridItemNumCurrent: {
    color: '#DC2626',
  },
  levelGridItemPairs: {
    fontSize: 9,
    fontWeight: '700',
    color: '#64748B',
    marginTop: 1,
  },
  gridStarsRow: {
    flexDirection: 'row',
    marginTop: 2,
  },
  gridStar: {
    fontSize: 9,
  },
});