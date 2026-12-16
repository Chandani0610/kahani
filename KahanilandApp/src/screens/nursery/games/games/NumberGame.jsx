// src/screens/nursery/games/games/NumberGame.jsx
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

const STORAGE_KEY = '@kahaniland_number_game_progress';
const LEGACY_STORAGE_KEY = '@nursery_number_levels_v2';

const NUMBERS_DATA = [
  { num: 1, name: 'One', hindi: 'एक', emoji: '⭐', color: '#EF4444' },
  { num: 2, name: 'Two', hindi: 'दो', emoji: '🍎', color: '#F97316' },
  { num: 3, name: 'Three', hindi: 'तीन', emoji: '🌟', color: '#F59E0B' },
  { num: 4, name: 'Four', hindi: 'चार', emoji: '🍀', color: '#10B981' },
  { num: 5, name: 'Five', hindi: 'पाँच', emoji: '🌈', color: '#06B6D4' },
  { num: 6, name: 'Six', hindi: 'छह', emoji: '🎈', color: '#3B82F6' },
  { num: 7, name: 'Seven', hindi: 'सात', emoji: '🎀', color: '#6366F1' },
  { num: 8, name: 'Eight', hindi: 'आठ', emoji: '🎁', color: '#8B5CF6' },
  { num: 9, name: 'Nine', hindi: 'नौ', emoji: '🎪', color: '#D946EF' },
  { num: 10, name: 'Ten', hindi: 'दस', emoji: '🎯', color: '#EC4899' },
  { num: 11, name: 'Eleven', hindi: 'ग्यारह', emoji: '⚽', color: '#14B8A6' },
  { num: 12, name: 'Twelve', hindi: 'बारह', emoji: '🚀', color: '#38BDF8' },
  { num: 13, name: 'Thirteen', hindi: 'तेरह', emoji: '💎', color: '#A855F7' },
  { num: 14, name: 'Fourteen', hindi: 'चौदह', emoji: '👑', color: '#EAB308' },
  { num: 15, name: 'Fifteen', hindi: 'पंद्रह', emoji: '🍦', color: '#FB923C' },
  { num: 16, name: 'Sixteen', hindi: 'सोलह', emoji: '🍓', color: '#F43F5E' },
  { num: 17, name: 'Seventeen', hindi: 'सत्रह', emoji: '🍭', color: '#84CC16' },
  { num: 18, name: 'Eighteen', hindi: 'अठारह', emoji: '🍩', color: '#0284C7' },
  { num: 19, name: 'Nineteen', hindi: 'उन्नीस', emoji: '🦄', color: '#C084FC' },
  { num: 20, name: 'Twenty', hindi: 'बीस', emoji: '🏆', color: '#22C55E' },
];

const LEVELS = [
  { level: 1, title: 'Count 1 to 3', targetSequence: [1, 2, 3], mode: 'sequence', label: 'Lvl 1 (1-3)' },
  { level: 2, title: 'Count 1 to 5', targetSequence: [1, 2, 3, 4, 5], mode: 'sequence', label: 'Lvl 2 (1-5)' },
  { level: 3, title: 'Count 1 to 7', targetSequence: [1, 2, 3, 4, 5, 6, 7], mode: 'sequence', label: 'Lvl 3 (1-7)' },
  { level: 4, title: 'Full Ten 1 to 10', targetSequence: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], mode: 'sequence', label: 'Lvl 4 (1-10)' },
  { level: 5, title: 'Upper Digits 5-10', targetSequence: [5, 6, 7, 8, 9, 10], mode: 'sequence', label: 'Lvl 5 (5-10)' },
  { level: 6, title: 'Count Emojis 1-5', mode: 'count_objects', rounds: [2, 4, 1, 3, 5], label: 'Lvl 6 (Count)' },
  { level: 7, title: 'Teen Explorer 10-14', targetSequence: [10, 11, 12, 13, 14], mode: 'sequence', label: 'Lvl 7 (Teens 1)' },
  { level: 8, title: 'Teens 12-16', targetSequence: [12, 13, 14, 15, 16], mode: 'sequence', label: 'Lvl 8 (Teens 2)' },
  { level: 9, title: 'Big Numbers 15-20', targetSequence: [15, 16, 17, 18, 19, 20], mode: 'sequence', label: 'Lvl 9 (15-20)' },
  { level: 10, title: 'Count Stars 3-8', mode: 'count_objects', rounds: [3, 5, 6, 8, 4], label: 'Lvl 10 (Stars)' },
  { level: 11, title: 'Even Numbers', targetSequence: [2, 4, 6, 8, 10], mode: 'sequence', label: 'Lvl 11 (Even)' },
  { level: 12, title: 'Odd Numbers', targetSequence: [1, 3, 5, 7, 9], mode: 'sequence', label: 'Lvl 12 (Odd)' },
  { level: 13, title: 'Reverse 5 to 1', targetSequence: [5, 4, 3, 2, 1], mode: 'sequence', label: 'Lvl 13 (Reverse)' },
  { level: 14, title: 'Count Toys 4-9', mode: 'count_objects', rounds: [4, 7, 9, 6, 8], label: 'Lvl 14 (Toys)' },
  { level: 15, title: 'Bigger Number?', mode: 'compare_bigger', rounds: [[3, 6], [8, 4], [5, 9], [2, 7], [6, 10]], label: 'Lvl 15 (Bigger)' },
  { level: 16, title: 'Smaller Number?', mode: 'compare_smaller', rounds: [[4, 2], [7, 9], [6, 3], [8, 5], [10, 4]], label: 'Lvl 16 (Smaller)' },
  { level: 17, title: 'Even Teens 12-20', targetSequence: [12, 14, 16, 18, 20], mode: 'sequence', label: 'Lvl 17 (Even Teens)' },
  { level: 18, title: 'Reverse 10 to 6', targetSequence: [10, 9, 8, 7, 6], mode: 'sequence', label: 'Lvl 18 (Countdown)' },
  { level: 19, title: 'Count Up 10 to 18', targetSequence: [10, 11, 12, 13, 14, 15, 16, 17, 18], mode: 'sequence', label: 'Lvl 19 (Advance)' },
  { level: 20, title: 'Ultimate 1-20 Champ', targetSequence: Array.from({ length: 20 }, (_, i) => i + 1), mode: 'sequence', label: 'Lvl 20 (Grand 1-20)' },
];

export default function NumberGame({ onBack }) {
  const { width: winWidth } = useWindowDimensions();
  const { topInset, bottomInset, isTablet, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const cols = isTablet || winWidth >= 600 ? 4 : 2;
  const optionCardWidth = Math.floor((Math.min(winWidth, 720) - 32 - (cols - 1) * 10) / cols);
  const [currentLevel, setCurrentLevel] = useState(1);
  const [unlockedLevel, setUnlockedLevel] = useState(1);
  const [levelStars, setLevelStars] = useState({});
  const [showLevelModal, setShowLevelModal] = useState(false);

  const [stepIndex, setStepIndex] = useState(0);
  const [targetNumber, setTargetNumber] = useState(1);
  const [shuffledOptions, setShuffledOptions] = useState([]);
  const [score, setScore] = useState(0);
  const [isCorrect, setIsCorrect] = useState(null);
  const { shakeStyle, triggerShake } = useShakeAnimation();
  const [won, setWon] = useState(false);

  const activeLevelData = LEVELS[currentLevel - 1] || LEVELS[0];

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
            const savedIndex = typeof data.currentTargetIndex === 'number'
              ? data.currentTargetIndex
              : (typeof data.currentLevel === 'number' ? data.currentLevel : 1);
            const savedUnlocked = typeof data.unlockedLevel === 'number'
              ? data.unlockedLevel
              : (savedIndex > 1 ? savedIndex : 1);

            if (savedUnlocked > 1) setUnlockedLevel(Math.min(20, savedUnlocked));
            if (savedIndex > 0 && savedIndex <= 20) {
              setCurrentLevel(savedIndex); // Resumes where child left off!
            }
            if (data.levelStars && typeof data.levelStars === 'object') {
              setLevelStars(data.levelStars);
            }
          }
        }
      } catch (err) {
        console.warn('Error loading number levels:', err);
      }
    };
    loadSavedProgress();
    return () => {
      isMounted = false;
    };
  }, []);

  const saveProgress = async (lvl, stars) => {
    try {
      const nextUnlocked = Math.max(unlockedLevel, Math.min(20, lvl + 1));
      const nextStars = { ...levelStars, [lvl]: Math.max(levelStars[lvl] || 0, stars) };
      const nextTargetIndex = Math.min(20, lvl + 1);
      setUnlockedLevel(nextUnlocked);
      setLevelStars(nextStars);
      await safeStorage.setItem(STORAGE_KEY, {
        currentTargetIndex: nextTargetIndex,
        currentLevel: nextTargetIndex,
        unlockedLevel: nextUnlocked,
        levelStars: nextStars,
        lastUpdated: Date.now(),
      });
    } catch (err) {
      console.warn('Error saving number progress:', err);
    }
  };

  const setupStep = useCallback((lvl, step) => {
    setIsCorrect(null);
    if (lvl.mode === 'sequence') {
      const target = lvl.targetSequence[step];
      if (!target) return;
      setTargetNumber(target);

      const pool = lvl.targetSequence;
      const otherNums = NUMBERS_DATA.map(n => n.num).filter(n => n !== target);
      const shuffledOthers = [...otherNums].sort(() => Math.random() - 0.5).slice(0, Math.min(7, Math.max(3, pool.length - 1)));
      const choices = Array.from(new Set([target, ...shuffledOthers])).sort(() => Math.random() - 0.5);
      setShuffledOptions(choices);

      const targetData = NUMBERS_DATA.find(n => n.num === target);
      const isHi = SoundHelper.getVoiceLanguage && SoundHelper.getVoiceLanguage().startsWith('hi');
      if (isHi) {
        SoundHelper.speak(`अंक ${target} ढूंढिए! ${targetData?.hindi || ''}!`, { language: 'hi-IN' });
      } else {
        SoundHelper.speak(`Find number ${target}! ${targetData?.hindi || ''}`, { language: 'en-IN' });
      }
    } else if (lvl.mode === 'count_objects') {
      const count = lvl.rounds[step];
      if (!count) return;
      setTargetNumber(count);

      const otherNums = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter(n => n !== count);
      const shuffledOthers = [...otherNums].sort(() => Math.random() - 0.5).slice(0, 3);
      setShuffledOptions([count, ...shuffledOthers].sort(() => Math.random() - 0.5));

      const isHi = SoundHelper.getVoiceLanguage && SoundHelper.getVoiceLanguage().startsWith('hi');
      if (isHi) {
        SoundHelper.speak('वस्तुएं गिनिए! कितनी हैं?', { language: 'hi-IN' });
      } else {
        SoundHelper.speak('Count the objects! How many are there?', { language: 'en-IN' });
      }
    } else if (lvl.mode === 'compare_bigger') {
      const pair = lvl.rounds[step];
      if (!pair) return;
      const target = Math.max(...pair);
      setTargetNumber(target);
      setShuffledOptions([...pair].sort(() => Math.random() - 0.5));
      const isHi = SoundHelper.getVoiceLanguage && SoundHelper.getVoiceLanguage().startsWith('hi');
      if (isHi) {
        SoundHelper.speak(`कौन सा अंक बड़ा है? ${pair[0]} या ${pair[1]}?`, { language: 'hi-IN' });
      } else {
        SoundHelper.speak(`Which number is bigger? ${pair[0]} or ${pair[1]}?`, { language: 'en-IN' });
      }
    } else if (lvl.mode === 'compare_smaller') {
      const pair = lvl.rounds[step];
      if (!pair) return;
      const target = Math.min(...pair);
      setTargetNumber(target);
      setShuffledOptions([...pair].sort(() => Math.random() - 0.5));
      const isHi = SoundHelper.getVoiceLanguage && SoundHelper.getVoiceLanguage().startsWith('hi');
      if (isHi) {
        SoundHelper.speak(`कौन सा अंक छोटा है? ${pair[0]} या ${pair[1]}?`, { language: 'hi-IN' });
      } else {
        SoundHelper.speak(`Which number is smaller? ${pair[0]} or ${pair[1]}?`, { language: 'en-IN' });
      }
    }
  }, []);

  const initLevel = useCallback((lvlNum) => {
    const lvl = LEVELS[lvlNum - 1] || LEVELS[0];
    setStepIndex(0);
    setScore(0);
    setWon(false);
    setIsCorrect(null);
    setupStep(lvl, 0);
  }, [setupStep]);

  useEffect(() => {
    initLevel(currentLevel);
  }, [currentLevel, initLevel]);

  const changeLevel = (lvl) => {
    if (lvl > unlockedLevel) {
      Vibration.vibrate(40);
      const isHi = SoundHelper.getVoiceLanguage && SoundHelper.getVoiceLanguage().startsWith('hi');
      if (isHi) {
        SoundHelper.speak(`लेवल ${lvl} अभी बंद है! पहले लेवल ${lvl - 1} पूरा कीजिए!`, { language: 'hi-IN' });
      } else {
        SoundHelper.speak(`Level ${lvl} is locked! Complete level ${lvl - 1} first!`, { language: 'en-IN' });
      }
      return;
    }
    setCurrentLevel(lvl);
  };

  const totalSteps = activeLevelData.mode === 'sequence'
    ? activeLevelData.targetSequence.length
    : activeLevelData.rounds.length;

  const handleNumberPress = (num) => {
    if (isCorrect !== null || won) return;
    Vibration.vibrate(12);

    const isHi = SoundHelper.getVoiceLanguage && SoundHelper.getVoiceLanguage().startsWith('hi');
    if (num === targetNumber) {
      setIsCorrect(true);
      const nextScore = score + 1;
      setScore(nextScore);

      const targetData = NUMBERS_DATA.find(n => n.num === num);
      if (isHi) {
        SoundHelper.speak(`सही जवाब! ${num}! ${targetData?.hindi || ''}!`, { language: 'hi-IN' });
      } else {
        SoundHelper.speak(`Correct! ${num}! ${targetData?.name || ''}!`, { language: 'en-IN' });
      }

      const nextStep = stepIndex + 1;
      setStepIndex(nextStep);

      if (nextStep >= totalSteps) {
        setTimeout(() => {
          setWon(true);
          if (isHi) {
            SoundHelper.speak(`शानदार! आपने लेवल ${currentLevel} पूरा कर लिया! नंबर चैंपियन!`, { language: 'hi-IN' });
          } else {
            SoundHelper.speak(`Awesome! You finished Level ${currentLevel}! Number champion!`, { language: 'en-IN' });
          }
          saveProgress(currentLevel, 3);
        }, 400);
      } else {
        setTimeout(() => {
          setupStep(activeLevelData, nextStep);
        }, 500);
      }
    } else {
      setIsCorrect(false);
      triggerShake();
      Vibration.vibrate(100);
      if (isHi) {
        SoundHelper.speak(`फिर कोशिश कीजिए! ढूंढिए अंक ${targetNumber}`, { language: 'hi-IN' });
      } else {
        SoundHelper.speak(`Try again! Find number ${targetNumber}`, { language: 'en-IN' });
      }
      setTimeout(() => setIsCorrect(null), 400);
    }
  };

  const handleNextLevel = () => {
    if (currentLevel < 20) {
      setCurrentLevel(prev => prev + 1);
    } else {
      initLevel(currentLevel);
    }
  };

  const selectLevelFromModal = (lvl) => {
    if (lvl > unlockedLevel) {
      Vibration.vibrate(50);
      SoundHelper.speak(`Level ${lvl} is locked! Complete level ${lvl - 1} first!`);
      return;
    }
    setCurrentLevel(lvl);
    setShowLevelModal(false);
  };

  const targetData = NUMBERS_DATA.find(n => n.num === targetNumber) || NUMBERS_DATA[0];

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

      {/* Ocean Cyan Header */}
      <LinearGradient colors={['#A46EFF', '#8243F5', '#6D28D9']} style={[styles.header, { minHeight: headerMinHeight, paddingTop: headerPaddingTop, paddingBottom: headerPaddingBottom,}]}>
        <AnimatedPressable scaleTo={0.9} onPress={onBack} style={styles.backBtn} activeOpacity={0.8}>
          <MaterialIcons name="arrow-back" size={24} color="#6D28D9" />
        </AnimatedPressable>

        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle}>🔢 Number Puzzle</Text>
          <Text style={styles.headerSubtitle}>{activeLevelData.title}</Text>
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

      {/* HORIZONTAL LEVEL SELECTOR (Like MemoryMatchGame) */}
      <View style={styles.levelTabsContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.levelTabsRow}
        >
          {LEVELS.map(lvl => {
            const isActive = currentLevel === lvl.level;
            const isUnlocked = lvl.level <= unlockedLevel;
            const stars = levelStars[lvl.level] || 0;
            const isCompleted = stars > 0 || lvl.level < unlockedLevel;
            return (
              <TouchableOpacity
                key={`lvl-tab-${lvl.level}`}
                style={[
                  styles.levelTab,
                  isActive && styles.levelTabActive,
                  !isUnlocked && styles.levelTabLocked,
                ]}
                onPress={() => changeLevel(lvl.level)}
                activeOpacity={isUnlocked ? 0.8 : 1}
              >
                <Text style={[styles.levelTabText, isActive && styles.levelTabTextActive]}>
                  {isActive ? '⭐ ' : isCompleted ? '✅ ' : ''}{lvl.label}
                </Text>
                {!isUnlocked && (
                  <MaterialIcons name="lock" size={12} color="#64748B" style={{ marginLeft: 4 }} />
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Prompt Bar */}
      <View style={styles.infoBar}>
        <View style={styles.infoRow}>
          <Text style={styles.infoTarget}>
            🎯 Solved: <Text style={styles.infoTargetBold}>{score}/{totalSteps}</Text>
          </Text>
          <Text style={styles.infoHint}>
            {activeLevelData.mode === 'sequence' && `Find Number: ${targetNumber}`}
            {activeLevelData.mode === 'count_objects' && `Count the emojis below!`}
            {activeLevelData.mode === 'compare_bigger' && `Tap the bigger number!`}
            {activeLevelData.mode === 'compare_smaller' && `Tap the smaller number!`}
          </Text>
        </View>
        <View style={styles.progressBarTrack}>
          <View
            style={[
              styles.progressBarFill,
              { width: `${Math.min(100, (score / totalSteps) * 100)}%` },
            ]}
          />
        </View>
      </View>

      <ScrollView contentContainerStyle={[styles.scrollArea, { maxWidth: 720, width: '100%', alignSelf: 'center', paddingBottom: Math.max(bottomInset + 20, 28) }]} showsVerticalScrollIndicator={false}>
        {/* Central Display Card */}
        <View style={styles.promptCard}>
          {activeLevelData.mode === 'count_objects' ? (
            <View style={styles.countObjectsWrap}>
              <Text style={styles.countPromptHeader}>How many can you see?</Text>
              <View style={styles.objectsGrid}>
                {Array.from({ length: targetNumber }).map((_, i) => (
                  <Text key={i} style={styles.countedEmoji}>⭐</Text>
                ))}
              </View>
            </View>
          ) : activeLevelData.mode.startsWith('compare') ? (
            <View style={styles.compareWrap}>
              <Text style={styles.comparePromptText}>
                {activeLevelData.mode === 'compare_bigger' ? 'Which is BIGGER? ⬆️' : 'Which is SMALLER? ⬇️'}
              </Text>
              <Text style={styles.compareSubPrompt}>Choose the correct number below!</Text>
            </View>
          ) : (
            <View style={styles.targetNumWrap}>
              <Text style={styles.bigTargetEmoji}>{targetData.emoji}</Text>
              <Text style={styles.bigTargetNumber}>{targetNumber}</Text>
              <Text style={styles.bigTargetName}>{targetData.name} • {targetData.hindi}</Text>
            </View>
          )}
        </View>

        {/* Options Grid */}
        <View style={styles.optionsGrid}>
          {shuffledOptions.map((num) => {
            const numObj = NUMBERS_DATA.find(n => n.num === num) || { color: '#06B6D4' };
            const isTarget = num === targetNumber;

            return (
              <TouchableOpacity
                key={`opt-${num}`}
                style={[
                  styles.numOptionBtn,
                  isCorrect === true && isTarget && styles.numOptionCorrect,
                ]}
                onPress={() => handleNumberPress(num)}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={
                    isCorrect === true && isTarget
                      ? ['#10B981', '#059669']
                      : ['#FFFFFF', '#F8FAFC']
                  }
                  style={styles.numOptionGradient}
                >
                  <Text
                    style={[
                      styles.numOptionText,
                      isCorrect === true && isTarget ? styles.numOptionTextCorrect : { color: numObj.color },
                    ]}
                  >
                    {num}
                  </Text>
                  <Text
                    style={[
                      styles.numOptionSub,
                      isCorrect === true && isTarget ? styles.numOptionTextCorrect : { color: '#64748B' },
                    ]}
                  >
                    {numObj.name || ''}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Bottom Bar */}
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
            <LinearGradient colors={['#06B6D4', '#0E7490']} style={styles.actionGradient}>
              <MaterialIcons name="refresh" size={20} color="#FFFFFF" />
              <Text style={styles.actionBtnText}>Restart</Text>
            </LinearGradient>
          </AnimatedPressable>
        </View>
      </ScrollView>

      {/* WIN POPUP MODAL (With Close Icon in Top of Left) */}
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

            <LinearGradient colors={['#06B6D4', '#0E7490']} style={styles.winHeader}>
              <Text style={styles.winCrown}>🏆</Text>
              <Text style={styles.winTitle}>LEVEL {currentLevel} CLEARED!</Text>
              <Text style={styles.winSubtitle}>संख्या पहेली हल हुई!</Text>
            </LinearGradient>

            <View style={styles.winBody}>
              <View style={styles.starsRow}>
                <Text style={styles.starIcon}>⭐</Text>
                <Text style={styles.starIcon}>⭐</Text>
                <Text style={styles.starIcon}>⭐</Text>
              </View>

              <Text style={styles.winScoreText}>
                You completed all {totalSteps} challenges! 🎯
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
                    <Text style={styles.finalChampText}>👑 ULTIMATE NUMBER GENIUS! 👑</Text>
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

      {/* 20 LEVELS SELECTOR MODAL */}
      <Modal visible={showLevelModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.levelModalCard}>
            <LinearGradient colors={['#06B6D4', '#0E7490']} style={styles.levelModalHeader}>
              <View>
                <Text style={styles.levelModalTitle}>🔢 Select Level (1 - 20)</Text>
                <Text style={styles.levelModalSubtitle}>संख्या पहेली स्तर चुनें</Text>
              </View>
              <TouchableOpacity
                onPress={() => setShowLevelModal(false)}
                style={styles.modalCloseBtn}
              >
                <MaterialIcons name="close" size={24} color="#FFFFFF" />
              </TouchableOpacity>
            </LinearGradient>

            <ScrollView contentContainerStyle={styles.levelGrid} showsVerticalScrollIndicator={false}>
              {LEVELS.map(lvl => {
                const isUnlocked = lvl.level <= unlockedLevel;
                const isCurrent = lvl.level === currentLevel;
                const stars = levelStars[lvl.level] || 0;
                const isCompleted = stars > 0 || lvl.level < unlockedLevel;

                return (
                  <TouchableOpacity
                    key={lvl.level}
                    style={[
                      styles.levelTile,
                      isCompleted && { borderColor: '#16A34A', borderWidth: 2 },
                      !isUnlocked && styles.levelTileLocked,
                      isCurrent && styles.levelTileActive,
                    ]}
                    onPress={() => selectLevelFromModal(lvl.level)}
                    activeOpacity={isUnlocked ? 0.75 : 1}
                  >
                    <LinearGradient
                      colors={
                        isCurrent
                          ? ['#06B6D4', '#0E7490']
                          : isCompleted
                          ? ['#F0FDF4', '#DCFCE7']
                          : isUnlocked
                          ? ['#FFFFFF', '#F1F5F9']
                          : ['#E2E8F0', '#CBD5E1']
                      }
                      style={styles.levelTileGradient}
                    >
                      <View style={styles.levelTileTop}>
                        <Text
                          style={[
                            styles.levelTileNum,
                            isCurrent && styles.levelTileNumActive,
                            !isUnlocked && styles.levelTileNumLocked,
                          ]}
                        >
                          {lvl.level}
                        </Text>
                        {!isUnlocked ? (
                          <MaterialIcons name="lock" size={16} color="#64748B" />
                        ) : isCompleted ? (
                          <MaterialIcons name="check-circle" size={16} color="#16A34A" />
                        ) : null}
                      </View>

                      <Text
                        numberOfLines={1}
                        style={[
                          styles.levelTileLabel,
                          isCurrent && styles.levelTileLabelActive,
                        ]}
                      >
                        {lvl.title.split(' ')[0]}
                      </Text>

                      <View style={styles.tileStarsRow}>
                        <Text style={styles.tileStarIcon}>{stars >= 1 ? '⭐' : '☆'}</Text>
                        <Text style={styles.tileStarIcon}>{stars >= 2 ? '⭐' : '☆'}</Text>
                        <Text style={styles.tileStarIcon}>{stars >= 3 ? '⭐' : '☆'}</Text>
                      </View>
                    </LinearGradient>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ECE4FF' },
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
  headerTitleWrap: { flex: 1, marginLeft: 12 },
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

  /* HORIZONTAL LEVEL SELECTOR (Like MemoryMatchGame) */
  levelTabsContainer: {
    backgroundColor: '#CFFAFE',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#A5F3FC',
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
    borderColor: '#67E8F9',
  },
  levelTabActive: {
    backgroundColor: '#0891B2',
    borderColor: '#0E7490',
    transform: [{ scale: 1.02 }],
  },
  levelTabLocked: { opacity: 0.55, backgroundColor: '#F1F5F9' },
  levelTabText: { fontSize: 12, fontWeight: '800', color: '#0E7490' },
  levelTabTextActive: { color: '#FFFFFF', fontWeight: '900' },

  infoBar: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#CFFAFE',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  infoTarget: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
  infoTargetBold: { fontSize: 17, fontWeight: '900', color: '#0891B2' },
  infoHint: { fontSize: 13, fontWeight: '800', color: '#0284C7' },
  progressBarTrack: {
    width: '100%',
    height: 10,
    backgroundColor: '#E2E8F0',
    borderRadius: 5,
    overflow: 'hidden',
  },
  progressBarFill: { height: '100%', backgroundColor: '#06B6D4', borderRadius: 5 },
  scrollArea: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 24 },
  promptCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    paddingVertical: 16,
    paddingHorizontal: 14,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#A5F3FC',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 5,
    marginBottom: 16,
  },
  targetNumWrap: { alignItems: 'center' },
  bigTargetEmoji: { fontSize: 38 },
  bigTargetNumber: { fontSize: 52, fontWeight: '900', color: '#0891B2', marginVertical: 2 },
  bigTargetName: { fontSize: 16, fontWeight: '800', color: '#0F172A' },
  countObjectsWrap: { alignItems: 'center', width: '100%' },
  countPromptHeader: { fontSize: 16, fontWeight: '900', color: '#0E7490', marginBottom: 10 },
  objectsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  countedEmoji: { fontSize: 32 },
  compareWrap: { alignItems: 'center' },
  comparePromptText: { fontSize: 20, fontWeight: '900', color: '#0891B2' },
  compareSubPrompt: { fontSize: 13, fontWeight: '700', color: '#64748B', marginTop: 4 },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  numOptionBtn: {
    width: '48%',
    borderRadius: 18,
    borderWidth: 2,
    borderColor: '#BAE6FD',
    overflow: 'hidden',
    elevation: 2,
  },
  numOptionCorrect: { borderColor: '#10B981', transform: [{ scale: 1.03 }] },
  numOptionGradient: {
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numOptionText: { fontSize: 32, fontWeight: '900' },
  numOptionSub: { fontSize: 12, fontWeight: '800', marginTop: 2 },
  numOptionTextCorrect: { color: '#FFFFFF' },
  bottomBar: {
    flexDirection: 'row',
    marginTop: 18,
    gap: 10,
  },
  actionBtn: { flex: 1, borderRadius: 20, overflow: 'hidden', elevation: 3 },
  actionGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 11,
    gap: 6,
  },
  actionBtnText: { color: '#FFFFFF', fontWeight: '900', fontSize: 14 },

  /* WIN MODAL (With Close Icon in Top of Left) */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  winCard: {
    width: '90%',
    maxWidth: 360,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    overflow: 'hidden',
    elevation: 10,
    position: 'relative',
  },
  winCloseIconTopRight: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  winHeader: {
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 16,
  },
  winCrown: { fontSize: 44, marginBottom: 4 },
  winTitle: { fontSize: 20, fontWeight: '900', color: '#FFFFFF', letterSpacing: 0.5 },
  winSubtitle: { fontSize: 13, color: '#CFFAFE', fontWeight: '700', marginTop: 2 },
  winBody: { padding: 20, alignItems: 'center' },
  starsRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  starIcon: { fontSize: 32 },
  winScoreText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
    textAlign: 'center',
    marginBottom: 18,
  },
  winButtonsCol: { width: '100%', gap: 10 },
  nextLevelBtn: { borderRadius: 16, overflow: 'hidden' },
  chooseLevelBtn: { borderRadius: 16, overflow: 'hidden' },
  btnGradient: {
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnGradientText: { color: '#FFFFFF', fontWeight: '900', fontSize: 15 },
  finalChampBanner: {
    backgroundColor: '#FEF08A',
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#EAB308',
  },
  finalChampText: { color: '#854D0E', fontWeight: '900', fontSize: 14 },
  replayBtn: {
    paddingVertical: 10,
    alignItems: 'center',
  },
  replayBtnText: { color: '#64748B', fontWeight: '800', fontSize: 14 },

  /* LEVEL SELECTOR MODAL */
  levelModalCard: {
    width: '94%',
    maxHeight: '80%',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    overflow: 'hidden',
    elevation: 10,
  },
  levelModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  levelModalTitle: { fontSize: 18, fontWeight: '900', color: '#FFFFFF' },
  levelModalSubtitle: { fontSize: 12, color: '#CFFAFE', fontWeight: '700', marginTop: 2 },
  modalCloseBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  levelGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 14,
    justifyContent: 'space-between',
  },
  levelTile: {
    width: '23%',
    aspectRatio: 1,
    marginBottom: 10,
    borderRadius: 14,
    overflow: 'hidden',
    elevation: 2,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  levelTileLocked: { opacity: 0.65, borderColor: '#CBD5E1' },
  levelTileActive: { borderColor: '#0E7490', borderWidth: 2.5 },
  levelTileGradient: {
    flex: 1,
    padding: 6,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  levelTileTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },
  levelTileNum: { fontSize: 16, fontWeight: '900', color: '#0F172A' },
  levelTileNumActive: { color: '#FFFFFF' },
  levelTileNumLocked: { color: '#64748B' },
  levelTileLabel: { fontSize: 9, fontWeight: '800', color: '#475569' },
  levelTileLabelActive: { color: '#CFFAFE' },
  tileStarsRow: { flexDirection: 'row', gap: 1 },
  tileStarIcon: { fontSize: 10 },
});