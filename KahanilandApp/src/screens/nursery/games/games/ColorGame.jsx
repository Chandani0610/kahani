// src/screens/nursery/games/games/ColorGame.jsx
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

const STORAGE_KEY = '@kahaniland_color_game_progress';
const LEGACY_STORAGE_KEY = '@nursery_color_levels_v2';

// 24 Master Colors with English, Hindi, Emoji, Hex, TextContrast
const ALL_COLORS = [
  { id: 'red', name: 'Red', hindi: 'लाल', emoji: '🔴', hex: '#EF4444', textColor: '#FFFFFF' },
  { id: 'blue', name: 'Blue', hindi: 'नीला', emoji: '🔵', hex: '#3B82F6', textColor: '#FFFFFF' },
  { id: 'green', name: 'Green', hindi: 'हरा', emoji: '🟢', hex: '#22C55E', textColor: '#FFFFFF' },
  { id: 'yellow', name: 'Yellow', hindi: 'पीला', emoji: '🟡', hex: '#EAB308', textColor: '#0F172A' },
  { id: 'orange', name: 'Orange', hindi: 'नारंगी', emoji: '🟠', hex: '#F97316', textColor: '#FFFFFF' },
  { id: 'purple', name: 'Purple', hindi: 'बैंगनी', emoji: '🟣', hex: '#A855F7', textColor: '#FFFFFF' },
  { id: 'pink', name: 'Pink', hindi: 'गुलाबी', emoji: '🩷', hex: '#EC4899', textColor: '#FFFFFF' },
  { id: 'brown', name: 'Brown', hindi: 'भूरा', emoji: '🟤', hex: '#78350F', textColor: '#FFFFFF' },
  { id: 'black', name: 'Black', hindi: 'काला', emoji: '⚫', hex: '#0F172A', textColor: '#FFFFFF' },
  { id: 'white', name: 'White', hindi: 'सफेद', emoji: '⚪', hex: '#F8FAFC', textColor: '#0F172A', border: '#94A3B8' },
  { id: 'cyan', name: 'Cyan', hindi: 'फ़िरोज़ी', emoji: '🩵', hex: '#06B6D4', textColor: '#FFFFFF' },
  { id: 'gold', name: 'Gold', hindi: 'सुनहरा', emoji: '⭐', hex: '#CA8A04', textColor: '#FFFFFF' },
  { id: 'lime', name: 'Lime', hindi: 'नींबू हरा', emoji: '🍋', hex: '#84CC16', textColor: '#0F172A' },
  { id: 'indigo', name: 'Indigo', hindi: 'गहरा नीला', emoji: '🌌', hex: '#4F46E5', textColor: '#FFFFFF' },
  { id: 'magenta', name: 'Magenta', hindi: 'गहरा गुलाबी', emoji: '🌺', hex: '#D946EF', textColor: '#FFFFFF' },
  { id: 'teal', name: 'Teal', hindi: 'हरा-नीला', emoji: '🌊', hex: '#0D9488', textColor: '#FFFFFF' },
  { id: 'coral', name: 'Coral', hindi: 'मूंगा', emoji: '🪸', hex: '#FB7185', textColor: '#FFFFFF' },
  { id: 'gray', name: 'Gray', hindi: 'स्लेटी', emoji: '🐘', hex: '#64748B', textColor: '#FFFFFF' },
  { id: 'navy', name: 'Navy', hindi: 'समुद्री नीला', emoji: '⚓', hex: '#1E3A8A', textColor: '#FFFFFF' },
  { id: 'amber', name: 'Amber', hindi: 'अंबर', emoji: '🍯', hex: '#D97706', textColor: '#FFFFFF' },
  { id: 'emerald', name: 'Emerald', hindi: 'पन्ना हरा', emoji: '💎', hex: '#059669', textColor: '#FFFFFF' },
  { id: 'rose', name: 'Rose', hindi: 'गुलाब', emoji: '🌹', hex: '#F43F5E', textColor: '#FFFFFF' },
  { id: 'violet', name: 'Violet', hindi: 'जामुनी', emoji: '🫐', hex: '#7C3AED', textColor: '#FFFFFF' },
  { id: 'peach', name: 'Peach', hindi: 'आड़ू रंग', emoji: '🍑', hex: '#FDBA74', textColor: '#0F172A' },
];

// 20 Defined Levels
const LEVELS = [
  { level: 1, title: 'Primary Colors', pool: ['red', 'blue', 'green'], rounds: 4, label: 'Lvl 1 (Primary)' },
  { level: 2, title: 'Warm Colors', pool: ['yellow', 'orange', 'red'], rounds: 4, label: 'Lvl 2 (Warm)' },
  { level: 3, title: 'Cool Sky Colors', pool: ['blue', 'cyan', 'teal'], rounds: 4, label: 'Lvl 3 (Cool Sky)' },
  { level: 4, title: 'Pretty Pinks', pool: ['pink', 'purple', 'magenta'], rounds: 4, label: 'Lvl 4 (Pink/Purple)' },
  { level: 5, title: 'Nature Greens', pool: ['green', 'lime', 'emerald', 'brown'], rounds: 5, label: 'Lvl 5 (Greens)' },
  { level: 6, title: 'Black & White', pool: ['black', 'white', 'gray'], rounds: 4, label: 'Lvl 6 (B & W)' },
  { level: 7, title: 'Rainbow Starter', pool: ['red', 'orange', 'yellow', 'green', 'blue'], rounds: 5, label: 'Lvl 7 (Rainbow 1)' },
  { level: 8, title: 'Rainbow Royal', pool: ['purple', 'violet', 'indigo', 'cyan', 'rose'], rounds: 5, label: 'Lvl 8 (Rainbow 2)' },
  { level: 9, title: 'Sweet Citrus', pool: ['lime', 'orange', 'yellow', 'peach'], rounds: 5, label: 'Lvl 9 (Citrus)' },
  { level: 10, title: 'Golden Treasures', pool: ['gold', 'amber', 'yellow', 'coral'], rounds: 5, label: 'Lvl 10 (Gold)' },
  { level: 11, title: 'Ocean Blues', pool: ['navy', 'blue', 'teal', 'cyan'], rounds: 5, label: 'Lvl 11 (Ocean)' },
  { level: 12, title: 'Sunset Magic', pool: ['rose', 'coral', 'orange', 'violet'], rounds: 5, label: 'Lvl 12 (Sunset)' },
  { level: 13, title: 'Traffic Signals', pool: ['red', 'yellow', 'green'], rounds: 5, label: 'Lvl 13 (Traffic)' },
  { level: 14, title: 'Jungle Safari', pool: ['emerald', 'brown', 'gold', 'gray'], rounds: 5, label: 'Lvl 14 (Safari)' },
  { level: 15, title: 'Pastel Garden', pool: ['peach', 'pink', 'lime', 'cyan'], rounds: 5, label: 'Lvl 15 (Pastel)' },
  { level: 16, title: 'Vibrant Fiesta', pool: ['magenta', 'coral', 'gold', 'lime'], rounds: 6, label: 'Lvl 16 (Fiesta)' },
  { level: 17, title: 'Hindi Color Star', pool: ['red', 'green', 'blue', 'yellow', 'orange'], rounds: 6, label: 'Lvl 17 (Hindi)' },
  { level: 18, title: 'Color Spectrum A', pool: ['red', 'blue', 'green', 'yellow', 'purple', 'orange'], rounds: 6, label: 'Lvl 18 (Spectrum 1)' },
  { level: 19, title: 'Color Spectrum B', pool: ['pink', 'cyan', 'gold', 'lime', 'teal', 'black'], rounds: 6, label: 'Lvl 19 (Spectrum 2)' },
  { level: 20, title: 'Ultimate Grandmaster', pool: ['red', 'blue', 'green', 'yellow', 'orange', 'purple', 'pink', 'gold'], rounds: 7, label: 'Lvl 20 (Grand Master)' },
];

export default function ColorGame({ onBack }) {
  const { width: winWidth } = useWindowDimensions();
  const { topInset, bottomInset, isTablet, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const cols = isTablet || winWidth >= 600 ? 4 : 2;
  const optionCardWidth = Math.floor((Math.min(winWidth, 720) - 32 - (cols - 1) * 10) / cols);
  const [currentLevel, setCurrentLevel] = useState(1);
  const [unlockedLevel, setUnlockedLevel] = useState(1);
  const [levelStars, setLevelStars] = useState({});
  const [showLevelModal, setShowLevelModal] = useState(false);

  const [roundIndex, setRoundIndex] = useState(0);
  const [targetColor, setTargetColor] = useState(null);
  const [options, setOptions] = useState([]);
  const [score, setScore] = useState(0);
  const [isCorrect, setIsCorrect] = useState(null);
  const { shakeStyle, triggerShake } = useShakeAnimation();
  const [won, setWon] = useState(false);
  const [levelGamePool, setLevelGamePool] = useState([]);

  const activeLevelData = LEVELS[currentLevel - 1] || LEVELS[0];
  const totalRounds = activeLevelData.rounds;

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
        console.warn('Error loading color levels:', err);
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
      console.warn('Error saving color progress:', err);
    }
  };

  const setupRound = useCallback((pool, index) => {
    if (index >= pool.length) return;
    const current = pool[index];
    setTargetColor(current);
    setIsCorrect(null);

    const distractors = ALL_COLORS.filter(c => c.id !== current.id);
    const shuffledDistractors = [...distractors].sort(() => Math.random() - 0.5).slice(0, 3);
    const roundOptions = [current, ...shuffledDistractors].sort(() => Math.random() - 0.5);
    setOptions(roundOptions);

    const isHi = SoundHelper.getVoiceLanguage && SoundHelper.getVoiceLanguage().startsWith('hi');
    if (isHi) {
      SoundHelper.speak(`${current.hindi} रंग पहचानिए! ${current.name} color!`, { language: 'hi-IN' });
    } else {
      SoundHelper.speak(`Find the color ${current.name}! ${current.hindi}!`, { language: 'en-IN' });
    }
  }, []);

  const initLevel = useCallback((lvlNum) => {
    const lvl = LEVELS[lvlNum - 1] || LEVELS[0];
    const candidateColors = lvl.pool.map(id => ALL_COLORS.find(c => c.id === id)).filter(Boolean);

    const pool = [];
    for (let i = 0; i < lvl.rounds; i++) {
      pool.push(candidateColors[i % candidateColors.length]);
    }
    const shuffledPool = [...pool].sort(() => Math.random() - 0.5);

    setLevelGamePool(shuffledPool);
    setRoundIndex(0);
    setScore(0);
    setWon(false);
    setIsCorrect(null);

    setupRound(shuffledPool, 0);
  }, [setupRound]);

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
        SoundHelper.speak(`Level ${lvl} is locked! Clear level ${lvl - 1} first!`, { language: 'en-IN' });
      }
      return;
    }
    setCurrentLevel(lvl);
  };

  const handleColorSelect = (selected) => {
    if (isCorrect !== null || won || !targetColor) return;
    Vibration.vibrate(12);

    const isHi = SoundHelper.getVoiceLanguage && SoundHelper.getVoiceLanguage().startsWith('hi');
    if (selected.id === targetColor.id) {
      setIsCorrect(true);
      const nextScore = score + 1;
      setScore(nextScore);
      if (isHi) {
        SoundHelper.speak(`सही जवाब! ${selected.hindi}! बहुत अच्छे!`, { language: 'hi-IN' });
      } else {
        SoundHelper.speak(`Correct! ${selected.name}! Very good!`, { language: 'en-IN' });
      }

      const nextRound = roundIndex + 1;
      setRoundIndex(nextRound);

      if (nextRound >= totalRounds) {
        setTimeout(() => {
          setWon(true);
          if (isHi) {
            SoundHelper.speak(`हुर्रे! आपने लेवल ${currentLevel} पूरा कर लिया! कलर मास्टर!`, { language: 'hi-IN' });
          } else {
            SoundHelper.speak(`Hooray! You completed Level ${currentLevel}! Color Master!`, { language: 'en-IN' });
          }
          saveProgress(currentLevel, 3);
        }, 400);
      } else {
        setTimeout(() => {
          setupRound(levelGamePool, nextRound);
        }, 500);
      }
    } else {
      setIsCorrect(false);
      triggerShake();
      Vibration.vibrate(100);
      if (isHi) {
        SoundHelper.speak(`फिर कोशिश कीजिए! पहचानिए ${targetColor.hindi} (${targetColor.name})`, { language: 'hi-IN' });
      } else {
        SoundHelper.speak(`Try again! Find ${targetColor.name} (${targetColor.hindi})`, { language: 'en-IN' });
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
      SoundHelper.speak(`Level ${lvl} is locked! Clear level ${lvl - 1} first!`);
      return;
    }
    setCurrentLevel(lvl);
    setShowLevelModal(false);
  };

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

      {/* High-Contrast Orange/Amber Header */}
      <LinearGradient colors={['#A46EFF', '#8243F5', '#6D28D9']} style={[styles.header, { minHeight: headerMinHeight, paddingTop: headerPaddingTop, paddingBottom: headerPaddingBottom,}]}>
        <AnimatedPressable scaleTo={0.9} onPress={onBack} style={styles.backBtn} activeOpacity={0.8}>
          <MaterialIcons name="arrow-back" size={24} color="#6D28D9" />
        </AnimatedPressable>

        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle}>🎨 Color Sorting</Text>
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
                  <MaterialIcons name="lock" size={12} color="#94A3B8" style={{ marginLeft: 4 }} />
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Target Progress Bar with High-Contrast Typography */}
      <View style={styles.infoBar}>
        <View style={styles.infoRow}>
          <Text style={styles.infoTarget}>
            🎯 Solved: <Text style={styles.infoTargetBold}>{score}/{totalRounds}</Text>
          </Text>
          <Text style={styles.infoHint}>
            {targetColor
              ? `Find: ${targetColor.name} (${targetColor.hindi})`
              : 'Tap the matching color!'}
          </Text>
        </View>
        <View style={styles.progressBarTrack}>
          <View
            style={[
              styles.progressBarFill,
              { width: `${Math.min(100, (score / totalRounds) * 100)}%` },
            ]}
          />
        </View>
      </View>

      <ScrollView contentContainerStyle={[styles.scrollArea, { maxWidth: 720, width: '100%', alignSelf: 'center', paddingBottom: Math.max(bottomInset + 20, 28) }]} showsVerticalScrollIndicator={false}>
        {/* Prominent Visible Target Swatch */}
        {targetColor && (
          <FadeSlideIn offsetY={10} duration={260} style={shakeStyle}>
<View style={styles.targetCard}>
            <Text style={styles.targetPromptTitle}>FIND THIS COLOR</Text>
            <View
              style={[
                styles.targetSwatch,
                {
                  backgroundColor: targetColor.hex,
                  borderColor: targetColor.border || '#0F172A',
                },
              ]}
            >
              <Text style={styles.targetSwatchEmoji}>{targetColor.emoji}</Text>
            </View>
            <Text style={styles.targetNameText}>{targetColor.name.toUpperCase()}</Text>
            <Text style={styles.targetHindiText}>({targetColor.hindi})</Text>
          </View>
</FadeSlideIn>
        )}

        {/* 4 Large, Clear, Kid-Friendly Option Cards */}
        <View style={styles.optionsGrid}>
          {options.map((col) => {
            const isTarget = col.id === targetColor?.id;
            return (
              <AnimatedPressable scaleTo={0.93}
                key={`col-${col.id}`}
                style={[
                  styles.optionCard,
                  { width: optionCardWidth },
                  isCorrect === true && isTarget && styles.optionCardCorrect,
                ]}
                onPress={() => handleColorSelect(col)}
                activeOpacity={0.8}
              >
                <View style={styles.optionCardInner}>
                  <View
                    style={[
                      styles.optionSwatchCircle,
                      {
                        backgroundColor: col.hex,
                        borderColor: col.border || 'rgba(0,0,0,0.15)',
                      },
                    ]}
                  >
                    <Text style={styles.optionEmoji}>{col.emoji}</Text>
                  </View>

                  <Text numberOfLines={1} style={styles.optionNameText}>
                    {col.name}
                  </Text>
                  <Text numberOfLines={1} style={styles.optionHindiText}>
                    {col.hindi}
                  </Text>
                </View>
              </AnimatedPressable>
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
            <LinearGradient colors={['#F97316', '#C2410C']} style={styles.actionGradient}>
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

            <LinearGradient colors={['#FB923C', '#C2410C']} style={styles.winHeader}>
              <Text style={styles.winCrown}>🎨</Text>
              <Text style={styles.winTitle}>LEVEL {currentLevel} CLEARED!</Text>
              <Text style={styles.winSubtitle}>सारे रंग सही पहचाने!</Text>
            </LinearGradient>

            <View style={styles.winBody}>
              <View style={styles.starsRow}>
                <Text style={styles.starIcon}>⭐</Text>
                <Text style={styles.starIcon}>⭐</Text>
                <Text style={styles.starIcon}>⭐</Text>
              </View>

              <Text style={styles.winScoreText}>
                You matched all {totalRounds} colors perfectly! 🌈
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
                    <Text style={styles.finalChampText}>👑 RAINBOW COLOR MASTER! 👑</Text>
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
            <LinearGradient colors={['#FB923C', '#C2410C']} style={styles.levelModalHeader}>
              <View>
                <Text style={styles.levelModalTitle}>🎨 Select Level (1 - 20)</Text>
                <Text style={styles.levelModalSubtitle}>रंग पहचान स्तर चुनें</Text>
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
                          ? ['#FB923C', '#C2410C']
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
    backgroundColor: '#FFEDD5',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#FED7AA',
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
    borderColor: '#FDBA74',
  },
  levelTabActive: {
    backgroundColor: '#EA580C',
    borderColor: '#C2410C',
    transform: [{ scale: 1.02 }],
  },
  levelTabLocked: { opacity: 0.55, backgroundColor: '#F1F5F9' },
  levelTabText: { fontSize: 12, fontWeight: '800', color: '#C2410C' },
  levelTabTextActive: { color: '#FFFFFF', fontWeight: '900' },

  infoBar: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#FED7AA',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  infoTarget: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
  infoTargetBold: { fontSize: 17, fontWeight: '900', color: '#EA580C' },
  infoHint: { fontSize: 13, fontWeight: '800', color: '#0284C7' },
  progressBarTrack: {
    width: '100%',
    height: 10,
    backgroundColor: '#F1F5F9',
    borderRadius: 5,
    overflow: 'hidden',
  },
  progressBarFill: { height: '100%', backgroundColor: '#FB923C', borderRadius: 5 },
  scrollArea: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 24 },
  targetCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    paddingVertical: 16,
    paddingHorizontal: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FDBA74',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 5,
    marginBottom: 16,
  },
  targetPromptTitle: { fontSize: 12, fontWeight: '900', color: '#9A3412', letterSpacing: 1, marginBottom: 8 },
  targetSwatch: {
    width: 90,
    height: 90,
    borderRadius: 45,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    marginBottom: 8,
  },
  targetSwatchEmoji: { fontSize: 40 },
  targetNameText: { fontSize: 24, fontWeight: '900', color: '#0F172A' },
  targetHindiText: { fontSize: 15, fontWeight: '800', color: '#64748B', marginTop: 1 },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  optionCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
    elevation: 2,
  },
  optionCardCorrect: { borderColor: '#10B981', borderWidth: 3, transform: [{ scale: 1.02 }] },
  optionCardInner: {
    paddingVertical: 14,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionSwatchCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2.5,
    marginBottom: 8,
  },
  optionEmoji: { fontSize: 28 },
  optionNameText: { fontSize: 16, fontWeight: '900', color: '#0F172A' },
  optionHindiText: { fontSize: 13, fontWeight: '700', color: '#64748B', marginTop: 1 },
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
  winSubtitle: { fontSize: 13, color: '#FFEDD5', fontWeight: '700', marginTop: 2 },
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
  levelModalSubtitle: { fontSize: 12, color: '#FFEDD5', fontWeight: '700', marginTop: 2 },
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
  levelTileActive: { borderColor: '#C2410C', borderWidth: 2.5 },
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
  levelTileLabelActive: { color: '#FFEDD5' },
  tileStarsRow: { flexDirection: 'row', gap: 1 },
  tileStarIcon: { fontSize: 10 },
});