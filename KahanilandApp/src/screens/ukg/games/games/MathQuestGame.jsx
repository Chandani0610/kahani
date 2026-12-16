// src/screens/ukg/games/games/MathQuestGame.jsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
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
import { SafeAreaView } from 'react-native-safe-area-context';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import SoundHelper from '../../../../utils/SoundHelper';
import { useScreenInsets } from '../../../../hooks/useScreenInsets';
import safeStorage from '../../../../utils/storage';
import {
  AnimatedPressable,
  AnimatedProgressBar,
  CelebrationConfetti,
  FadeSlideIn,
  useShakeAnimation,
} from '../../../../components/AnimatedUI';

const STORAGE_KEY = '@kahaniland_ukg_math_quest_progress';

// 30 Kid-Friendly UKG Math Levels
const MATH_LEVELS = [
  // Levels 1-10: Single Digit Addition with Visuals
  { level: 1, op: '+', num1: 1, num2: 1, answer: 2, item: '🍎', name: 'Apples', title: '1 + 1' },
  { level: 2, op: '+', num1: 2, num2: 1, answer: 3, item: '⭐', name: 'Stars', title: '2 + 1' },
  { level: 3, op: '+', num1: 2, num2: 2, answer: 4, item: '🎈', name: 'Balloons', title: '2 + 2' },
  { level: 4, op: '+', num1: 3, num2: 2, answer: 5, item: '🐱', name: 'Kittens', title: '3 + 2' },
  { level: 5, op: '+', num1: 4, num2: 1, answer: 5, item: '🌸', name: 'Flowers', title: '4 + 1' },
  { level: 6, op: '+', num1: 3, num2: 3, answer: 6, item: '🚗', name: 'Cars', title: '3 + 3' },
  { level: 7, op: '+', num1: 4, num2: 3, answer: 7, item: '🍓', name: 'Strawberries', title: '4 + 3' },
  { level: 8, op: '+', num1: 5, num2: 2, answer: 7, item: '🐶', name: 'Puppies', title: '5 + 2' },
  { level: 9, op: '+', num1: 5, num2: 3, answer: 8, item: '🍭', name: 'Candies', title: '5 + 3' },
  { level: 10, op: '+', num1: 6, num2: 3, answer: 9, item: '🍦', name: 'Ice Creams', title: '6 + 3' },

  // Levels 11-20: Making 10 and Teen Numbers
  { level: 11, op: '+', num1: 5, num2: 5, answer: 10, item: '🌟', name: 'Golden Stars', title: '5 + 5' },
  { level: 12, op: '+', num1: 6, num2: 4, answer: 10, item: '🐟', name: 'Little Fish', title: '6 + 4' },
  { level: 13, op: '+', num1: 7, num2: 4, answer: 11, item: '🦋', name: 'Butterflies', title: '7 + 4' },
  { level: 14, op: '+', num1: 8, num2: 4, answer: 12, item: '🦄', name: 'Unicorns', title: '8 + 4' },
  { level: 15, op: '+', num1: 6, num2: 6, answer: 12, item: '🍩', name: 'Donuts', title: '6 + 6' },
  { level: 16, op: '+', num1: 9, num2: 4, answer: 13, item: '🍉', name: 'Watermelons', title: '9 + 4' },
  { level: 17, op: '+', num1: 8, num2: 6, answer: 14, item: '🎁', name: 'Gift Boxes', title: '8 + 6' },
  { level: 18, op: '+', num1: 10, num2: 5, answer: 15, item: '🚀', name: 'Rockets', title: '10 + 5' },
  { level: 19, op: '+', num1: 9, num2: 7, answer: 16, item: '🍒', name: 'Cherries', title: '9 + 7' },
  { level: 20, op: '+', num1: 10, num2: 10, answer: 20, item: '💎', name: 'Diamonds', title: '10 + 10' },

  // Levels 21-30: Simple Subtraction & Math Riddles
  { level: 21, op: '-', num1: 4, num2: 1, answer: 3, item: '🐰', name: 'Bunnies', title: '4 - 1' },
  { level: 22, op: '-', num1: 5, num2: 2, answer: 3, item: '🐥', name: 'Chicks', title: '5 - 2' },
  { level: 23, op: '-', num1: 6, num2: 2, answer: 4, item: '🧸', name: 'Teddy Bears', title: '6 - 2' },
  { level: 24, op: '-', num1: 7, num2: 3, answer: 4, item: '🐸', name: 'Frogs', title: '7 - 3' },
  { level: 25, op: '-', num1: 8, num2: 3, answer: 5, item: '🧁', name: 'Cupcakes', title: '8 - 3' },
  { level: 26, op: '-', num1: 9, num2: 4, answer: 5, item: '🐝', name: 'Bees', title: '9 - 4' },
  { level: 27, op: '-', num1: 10, num2: 4, answer: 6, item: '🍪', name: 'Cookies', title: '10 - 4' },
  { level: 28, op: '-', num1: 10, num2: 3, answer: 7, item: '🐼', name: 'Pandas', title: '10 - 3' },
  { level: 29, op: '-', num1: 12, num2: 4, answer: 8, item: '🌈', name: 'Rainbows', title: '12 - 4' },
  { level: 30, op: '-', num1: 15, num2: 5, answer: 10, item: '👑', name: 'Crowns', title: '15 - 5' },
];

export default function MathQuestGame({ onBack }) {
  const { width: winWidth, height: winHeight } = useWindowDimensions();
  const { topInset, bottomInset, isTablet, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const scale = Math.min(Math.max(Math.min(winWidth, winHeight) / 390, 0.85), 1.25);
  const contentMaxW = Math.min(winWidth, 720);
  const optionBtnWidth = Math.floor((contentMaxW - 32 - (isTablet ? 36 : 12)) / (isTablet ? 4 : 2));
  const levelTileSize = Math.floor((Math.min(winWidth * 0.9, 520) - 70) / 5);
  const [currentLevelIndex, setCurrentLevelIndex] = useState(0);
  const [unlockedLevel, setUnlockedLevel] = useState(1);
  const [levelStars, setLevelStars] = useState({});
  const [selectedOption, setSelectedOption] = useState(null);
  const [isCorrect, setIsCorrect] = useState(null);
  const [showWinModal, setShowWinModal] = useState(false);
  const [showLevelModal, setShowLevelModal] = useState(false);
  const [score, setScore] = useState(0);
  const { shakeStyle, triggerShake } = useShakeAnimation();

  const currentLvl = MATH_LEVELS[currentLevelIndex] || MATH_LEVELS[0];

  // Generate 4 randomized options (1 correct + 3 smart distractors)
  const options = useRef([]);
  useEffect(() => {
    const ans = currentLvl.answer;
    const pool = new Set([ans]);
    while (pool.size < 4) {
      const delta = (Math.random() > 0.5 ? 1 : -1) * (Math.floor(Math.random() * 3) + 1);
      const val = Math.max(1, ans + delta);
      pool.add(val);
    }
    options.current = Array.from(pool).sort(() => Math.random() - 0.5);
    setSelectedOption(null);
    setIsCorrect(null);
  }, [currentLevelIndex, currentLvl.answer]);

  // Load progress
  useEffect(() => {
    let isMounted = true;
    const loadProgress = async () => {
      try {
        const raw = await safeStorage.getItem(STORAGE_KEY);
        if (raw && isMounted) {
          const data = typeof raw === 'string' ? JSON.parse(raw) : raw;
          if (data) {
            if (typeof data.unlockedLevel === 'number') {
              setUnlockedLevel(Math.min(MATH_LEVELS.length, Math.max(1, data.unlockedLevel)));
            }
            if (data.levelStars && typeof data.levelStars === 'object') {
              setLevelStars(data.levelStars);
            }
            if (typeof data.score === 'number') {
              setScore(data.score);
            }
          }
        }
      } catch (e) {
        console.warn('Error loading MathQuest progress:', e);
      }
    };
    loadProgress();
    return () => {
      isMounted = false;
    };
  }, []);

  const saveProgress = useCallback(async (newUnlocked, newStars, newScore) => {
    try {
      await safeStorage.setItem(STORAGE_KEY, {
        unlockedLevel: newUnlocked,
        levelStars: newStars,
        score: newScore,
        lastUpdated: Date.now(),
      });
    } catch (e) {
      console.warn('Error saving MathQuest progress:', e);
    }
  }, []);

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
        SoundHelper.stop();
      } catch (e) {}
    }
  }, [isSoundOn]);

  const speakQuestion = useCallback(() => {
    SoundHelper.stop();
    const opWord = currentLvl.op === '+' ? 'plus' : 'minus';
    SoundHelper.speak(`What is ${currentLvl.num1} ${opWord} ${currentLvl.num2}?`);
  }, [currentLvl]);

  useEffect(() => {
    speakQuestion();
  }, [currentLevelIndex, speakQuestion]);

  const handleOptionPress = (opt) => {
    if (selectedOption !== null) return;
    setSelectedOption(opt);
    Vibration.vibrate(10);
    SoundHelper.stop();

    if (opt === currentLvl.answer) {
      setIsCorrect(true);
      Vibration.vibrate([10, 100, 120]);
      SoundHelper.speak(`Awesome! ${currentLvl.num1} ${currentLvl.op === '+' ? 'plus' : 'minus'} ${currentLvl.num2} equals ${currentLvl.answer}! Super star!`);

      const lvlNum = currentLvl.level;
      const newStars = { ...levelStars, [lvlNum]: 3 };
      const nextUnlocked = Math.max(unlockedLevel, Math.min(MATH_LEVELS.length, lvlNum + 1));
      const nextScore = score + 20;

      setLevelStars(newStars);
      setUnlockedLevel(nextUnlocked);
      setScore(nextScore);
      saveProgress(nextUnlocked, newStars, nextScore);

      setTimeout(() => {
        setShowWinModal(true);
      }, 700);
    } else {
      setIsCorrect(false);
      triggerShake();
      Vibration.vibrate(40);
      SoundHelper.speak(`${opt}. Not quite, try another number!`);
      setTimeout(() => {
        setSelectedOption(null);
        setIsCorrect(null);
      }, 900);
    }
  };

  const handleNextLevel = () => {
    setShowWinModal(false);
    if (currentLevelIndex < MATH_LEVELS.length - 1) {
      setCurrentLevelIndex(idx => idx + 1);
    } else {
      setShowLevelModal(true);
    }
  };

  const handleSelectLevel = (idx) => {
    setCurrentLevelIndex(idx);
    setShowLevelModal(false);
    setShowWinModal(false);
  };

  const renderVisualItems = (count, itemEmoji) => {
    const list = Array.from({ length: Math.min(count, 15) });
    return (
      <View style={[styles.visualGroup, { maxWidth: Math.round(contentMaxW * 0.36) }]}>
        {list.map((_, i) => (
          <Text key={i} style={styles.visualEmoji}>{itemEmoji}</Text>
        ))}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={true} />

      <LinearGradient
        colors={['#A46EFF', '#8243F5', '#6D28D9']}
        style={[styles.header, {
            minHeight: headerMinHeight,
            paddingHorizontal: Math.round(16 * scale),
            paddingTop: headerPaddingTop,
            paddingBottom: headerPaddingBottom,
          },
        ]}
      >
        <View style={styles.headerTop}>
          <TouchableOpacity
            onPress={onBack}
            style={[
              styles.headerBtn,
              {
                width: Math.round(44 * scale),
                height: Math.round(44 * scale),
                borderRadius: Math.round(22 * scale),
              },
            ]}
            activeOpacity={0.8}
          >
            <MaterialIcons name="arrow-back" size={Math.round(26 * scale)} color="#FFFFFF" />
          </TouchableOpacity>

          <View style={styles.headerCenter}>
            <View style={styles.headerTitleRow}>
              <Text style={[styles.headerTitle, { fontSize: Math.round(23 * scale) }]} numberOfLines={1} adjustsFontSizeToFit={true} minimumFontScale={0.75}>➕ Math Quest</Text>
              <View style={styles.levelBadge}>
                <Text style={styles.levelBadgeText}>LVL {currentLvl.level}</Text>
              </View>
            </View>
            <Text style={[styles.headerSubtitle, { fontSize: Math.round(13 * scale) }]}>{currentLvl.name}</Text>
          </View>

          <View style={styles.headerRightActions}>
            <TouchableOpacity
              onPress={() => setShowLevelModal(true)}
              style={[
                styles.headerBtn,
                {
                  width: Math.round(44 * scale),
                  height: Math.round(44 * scale),
                  borderRadius: Math.round(22 * scale),
                },
              ]}
              activeOpacity={0.8}
            >
              <MaterialIcons name="grid-view" size={Math.round(22 * scale)} color="#FFFFFF" />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={toggleSound}
              style={[
                styles.headerBtn,
                !isSoundOn && styles.headerBtnOff,
                {
                  width: Math.round(44 * scale),
                  height: Math.round(44 * scale),
                  borderRadius: Math.round(22 * scale),
                },
              ]}
              activeOpacity={0.8}
            >
              <MaterialIcons
                name={isSoundOn ? 'volume-up' : 'volume-off'}
                size={Math.round(22 * scale)}
                color={isSoundOn ? '#FFFFFF' : '#FECACA'}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Progress track */}
        <AnimatedProgressBar
          progress={(currentLvl.level / MATH_LEVELS.length) * 100}
          trackStyle={styles.progressBarTrack}
          fillStyle={styles.progressBarFill}
          color="#FEF08A"
        />
      </LinearGradient>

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
      <ScrollView contentContainerStyle={[styles.content, { maxWidth: 720, width: '100%', alignSelf: 'center', paddingBottom: Math.max(bottomInset + 20, 28) }]} showsVerticalScrollIndicator={false}>
        {/* Main Equation Board */}
        <FadeSlideIn key={`eq-${currentLvl.level}`} offsetY={12} duration={280} style={shakeStyle}>
        <View style={styles.equationCard}>
          <Text style={styles.equationPrompt}>Solve this equation:</Text>

          {/* Equation Row */}
          <View style={styles.equationRow}>
            <View style={styles.numBox}>
              <Text style={styles.numText}>{currentLvl.num1}</Text>
            </View>

            <Text style={styles.operatorText}>{currentLvl.op}</Text>

            <View style={styles.numBox}>
              <Text style={styles.numText}>{currentLvl.num2}</Text>
            </View>

            <Text style={styles.operatorText}>=</Text>

            <View style={[styles.numBox, styles.answerBox, isCorrect && styles.answerBoxCorrect]}>
              <Text style={[styles.numText, styles.answerText, isCorrect && styles.answerTextCorrect]}>
                {selectedOption !== null && isCorrect ? currentLvl.answer : '?'}
              </Text>
            </View>
          </View>

          {/* Visual Emoji Counter Assist */}
          <View style={styles.visualAssistantCard}>
            <Text style={styles.visualPrompt}>Count the {currentLvl.name}:</Text>
            <View style={styles.visualsContainer}>
              {renderVisualItems(currentLvl.num1, currentLvl.item)}
              <Text style={styles.visualOp}>{currentLvl.op}</Text>
              {renderVisualItems(currentLvl.num2, currentLvl.item)}
            </View>
          </View>
        </View>
        </FadeSlideIn>

        {/* 4 Multi-Choice Options Grid */}
        <View style={styles.optionsGrid}>
          {options.current.map((opt, i) => {
            const isSelected = selectedOption === opt;
            const isThisCorrect = isSelected && isCorrect === true;
            const isThisWrong = isSelected && isCorrect === false;

            return (
              <AnimatedPressable
                key={i}
                style={[
                  styles.optionBtn,
                  { width: optionBtnWidth },
                  isThisCorrect && styles.optionBtnCorrect,
                  isThisWrong && styles.optionBtnWrong,
                ]}
                scaleTo={0.93}
                onPress={() => handleOptionPress(opt)}
                activeOpacity={0.85}
              >
                <LinearGradient
                  colors={
                    isThisCorrect
                      ? ['#22C55E', '#16A34A']
                      : isThisWrong
                      ? ['#EF4444', '#DC2626']
                      : ['#FFFFFF', '#F8FAFC']
                  }
                  style={styles.optionGradient}
                >
                  <Text style={[styles.optionText, (isThisCorrect || isThisWrong) && styles.optionTextActive]}>
                    {opt}
                  </Text>
                </LinearGradient>
              </AnimatedPressable>
            );
          })}
        </View>
      </ScrollView>
      </View>

      {/* Level Complete Celebration Modal */}
      <Modal visible={showWinModal} transparent animationType="fade" onRequestClose={() => setShowWinModal(false)}>
        <View style={styles.modalOverlay}>
          <FadeSlideIn offsetY={18} initialScale={0.9} duration={300}>
          <View style={styles.winCard}>
            <TouchableOpacity
              onPress={() => setShowWinModal(false)}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityLabel="Close popup"
              style={{
                position: 'absolute',
                top: 12,
                right: 12,
                width: 34,
                height: 34,
                borderRadius: 17,
                backgroundColor: '#F1F5F9',
                justifyContent: 'center',
                alignItems: 'center',
                zIndex: 10,
              }}
            >
              <MaterialIcons name="close" size={20} color="#475569" />
            </TouchableOpacity>
            <Text style={styles.winEmoji}>🏆</Text>
            <Text style={styles.winTitle}>Level {currentLvl.level} Solved!</Text>
            <Text style={styles.winDesc}>
              {currentLvl.num1} {currentLvl.op} {currentLvl.num2} = {currentLvl.answer}
            </Text>

            <View style={styles.starsRow}>
              <Text style={styles.starIcon}>⭐</Text>
              <Text style={styles.starIcon}>⭐</Text>
              <Text style={styles.starIcon}>⭐</Text>
            </View>

            <AnimatedPressable style={styles.nextBtn} scaleTo={0.94} onPress={handleNextLevel} activeOpacity={0.85}>
              <LinearGradient colors={['#10B981', '#059669']} style={styles.nextBtnGradient}>
                <Text style={styles.nextBtnText}>Next Level 🚀</Text>
                <MaterialIcons name="arrow-forward" size={20} color="#FFFFFF" />
              </LinearGradient>
            </AnimatedPressable>
          </View>
          </FadeSlideIn>
          <CelebrationConfetti active={showWinModal} />
        </View>
      </Modal>

      {/* Level Select Modal */}
      <Modal visible={showLevelModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.levelModalCard}>
            <View style={styles.levelModalHeader}>
              <Text style={styles.levelModalTitle}>Select Level (1-30)</Text>
              <TouchableOpacity onPress={() => setShowLevelModal(false)}>
                <MaterialIcons name="close" size={26} color="#64748B" />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.levelGrid} showsVerticalScrollIndicator={false}>
              {MATH_LEVELS.map((lvl, idx) => {
                const isUnlocked = lvl.level <= unlockedLevel;
                const isCurrent = idx === currentLevelIndex;
                const hasStars = levelStars[lvl.level] || 0;

                return (
                  <TouchableOpacity
                    key={lvl.level}
                    style={[
                      styles.levelTile,
                      { width: levelTileSize, height: levelTileSize },
                      !isUnlocked && styles.levelTileLocked,
                      isCurrent && styles.levelTileCurrent,
                    ]}
                    onPress={() => isUnlocked && handleSelectLevel(idx)}
                    disabled={!isUnlocked}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.levelTileNum, !isUnlocked && styles.levelTileNumLocked]}>
                      {lvl.level}
                    </Text>
                    <Text style={styles.levelTileStars}>
                      {isUnlocked && hasStars > 0 ? '⭐⭐⭐' : isUnlocked ? '⭐' : '🔒'}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#059669' },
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
  headerBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  headerBtnOff: {
    backgroundColor: 'rgba(0,0,0,0.35)',
    borderColor: 'rgba(254,202,202,0.4)',
  },
  headerCenter: { flex: 1, marginHorizontal: 12 },
  headerTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  headerTitle: { fontSize: 18, fontWeight: '900', color: '#FFFFFF' },
  levelBadge: {
    backgroundColor: '#FEF08A',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 8,
  },
  levelBadgeText: { color: '#854D0E', fontSize: 10, fontWeight: '900' },
  headerSubtitle: { color: 'rgba(255,255,255,0.92)', fontSize: 12, fontWeight: '600', marginTop: 2 },
  headerRightActions: { flexDirection: 'row', gap: 8 },
  progressBarTrack: {
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: 3,
    marginTop: 14,
    overflow: 'hidden',
  },
  progressBarFill: { height: '100%', backgroundColor: '#FEF08A', borderRadius: 3 },
  content: {
    padding: 16,
    backgroundColor: 'transparent',
    flexGrow: 1,
  },
  equationCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    marginBottom: 20,
  },
  equationPrompt: {
    fontSize: 15,
    fontWeight: '800',
    color: '#64748B',
    marginBottom: 16,
  },
  equationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },
  numBox: {
    width: 60,
    height: 60,
    borderRadius: 18,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#CBD5E1',
  },
  numText: { fontSize: 30, fontWeight: '900', color: '#0F172A' },
  operatorText: { fontSize: 32, fontWeight: '900', color: '#10B981' },
  answerBox: {
    backgroundColor: '#FEF3C7',
    borderColor: '#F59E0B',
  },
  answerBoxCorrect: {
    backgroundColor: '#DCFCE7',
    borderColor: '#16A34A',
  },
  answerText: { color: '#D97706' },
  answerTextCorrect: { color: '#16A34A' },
  visualAssistantCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 18,
    padding: 14,
    width: '100%',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  visualPrompt: { fontSize: 13, fontWeight: '700', color: '#64748B', marginBottom: 8 },
  visualsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  visualGroup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    maxWidth: '38%',
    justifyContent: 'center',
  },
  visualEmoji: { fontSize: 22 },
  visualOp: { fontSize: 20, fontWeight: '900', color: '#10B981', marginHorizontal: 6 },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'space-between',
  },
  optionBtn: {
    width: '48%',
    height: 70,
    borderRadius: 20,
    elevation: 3,
    overflow: 'hidden',
  },
  optionGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#E2E8F0',
    borderRadius: 20,
  },
  optionBtnCorrect: {
    borderColor: '#16A34A',
  },
  optionBtnWrong: {
    borderColor: '#DC2626',
  },
  optionText: { fontSize: 28, fontWeight: '900', color: '#0F172A' },
  optionTextActive: { color: '#FFFFFF' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  winCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    padding: 28,
    alignItems: 'center',
    width: '90%',
    maxWidth: 360,
    elevation: 10,
  },
  winEmoji: { fontSize: 56, marginBottom: 8 },
  winTitle: { fontSize: 22, fontWeight: '900', color: '#0F172A', marginBottom: 4 },
  winDesc: { fontSize: 18, fontWeight: '800', color: '#10B981', marginBottom: 16 },
  starsRow: { flexDirection: 'row', gap: 6, marginBottom: 20 },
  starIcon: { fontSize: 32 },
  nextBtn: { width: '100%', borderRadius: 18, overflow: 'hidden', elevation: 4 },
  nextBtnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    gap: 8,
  },
  nextBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '900' },
  levelModalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    padding: 20,
    width: '95%',
    maxHeight: '80%',
    elevation: 10,
  },
  levelModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  levelModalTitle: { fontSize: 18, fontWeight: '900', color: '#0F172A' },
  levelGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'center',
    paddingBottom: 20,
  },
  levelTile: {
    width: 54,
    height: 54,
    backgroundColor: '#F0FDF4',
    borderWidth: 2,
    borderColor: '#86EFAC',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  levelTileCurrent: {
    borderColor: '#10B981',
    backgroundColor: '#DCFCE7',
  },
  levelTileNum: { fontSize: 15, fontWeight: '900', color: '#0F172A' },
  levelTileNumLocked: { color: '#94A3B8' },
  levelTileStars: { fontSize: 9, marginTop: 2 },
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
