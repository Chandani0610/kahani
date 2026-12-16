// src/screens/ukg/games/games/SpellingMasterGame.jsx
import React, { useState, useEffect, useCallback } from 'react';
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

const STORAGE_KEY = '@kahaniland_ukg_spelling_master_progress';

// 30 UKG Spelling Words (3-letter, 4-letter, 5-letter)
const SPELLING_LEVELS = [
  // Levels 1-10: 3-Letter Words
  { level: 1, word: 'CAT', hindi: 'बिल्ली', emoji: '🐱', hint: 'Says meow meow' },
  { level: 2, word: 'DOG', hindi: 'कुत्ता', emoji: '🐶', hint: 'Wags tail and barks' },
  { level: 3, word: 'SUN', hindi: 'सूरज', emoji: '☀️', hint: 'Shines bright in day' },
  { level: 4, word: 'BUS', hindi: 'बस', emoji: '🚌', hint: 'Big school vehicle' },
  { level: 5, word: 'FOX', hindi: 'लोमड़ी', emoji: '🦊', hint: 'Clever wild animal' },
  { level: 6, word: 'CUP', hindi: 'कप', emoji: '☕', hint: 'Drink hot milk in it' },
  { level: 7, word: 'PIG', hindi: 'सुअर', emoji: '🐷', hint: 'Pink farm animal' },
  { level: 8, word: 'COW', hindi: 'गाय', emoji: '🐮', hint: 'Gives sweet milk' },
  { level: 9, word: 'BED', hindi: 'बिस्तर', emoji: '🛏️', hint: 'Sleep on it at night' },
  { level: 10, word: 'HAT', hindi: 'टोपी', emoji: '🎩', hint: 'Wear on your head' },

  // Levels 11-20: 4-Letter Words
  { level: 11, word: 'STAR', hindi: 'तारा', emoji: '⭐', hint: 'Twinkles in night sky' },
  { level: 12, word: 'FISH', hindi: 'मछली', emoji: '🐟', hint: 'Swims in the water' },
  { level: 13, word: 'LION', hindi: 'शेर', emoji: '🦁', hint: 'King of the jungle' },
  { level: 14, word: 'MOON', hindi: 'चाँद', emoji: '🌙', hint: 'Glows white at night' },
  { level: 15, word: 'BIRD', hindi: 'चिड़िया', emoji: '🐦', hint: 'Flies high with wings' },
  { level: 16, word: 'FROG', hindi: 'मेंढक', emoji: '🐸', hint: 'Hops in the pond' },
  { level: 17, word: 'TREE', hindi: 'पेड़', emoji: '🌳', hint: 'Green with big leaves' },
  { level: 18, word: 'BOAT', hindi: 'नाव', emoji: '⛵', hint: 'Sails across the river' },
  { level: 19, word: 'DUCK', hindi: 'बत्तख', emoji: '🦆', hint: 'Says quack quack' },
  { level: 20, word: 'BEAR', hindi: 'भालू', emoji: '🐻', hint: 'Loves sweet honey' },

  // Levels 21-30: 5-Letter Words
  { level: 21, word: 'APPLE', hindi: 'सेब', emoji: '🍎', hint: 'Sweet red juicy fruit' },
  { level: 22, word: 'TIGER', hindi: 'बाघ', emoji: '🐯', hint: 'Striped national animal' },
  { level: 23, word: 'ZEBRA', hindi: 'ज़ेबरा', emoji: '🦓', hint: 'Black and white stripes' },
  { level: 24, word: 'TRAIN', hindi: 'ट्रेन', emoji: '🚆', hint: 'Choo choo on the track' },
  { level: 25, word: 'HOUSE', hindi: 'घर', emoji: '🏠', hint: 'Where family lives' },
  { level: 26, word: 'HORSE', hindi: 'घोड़ा', emoji: '🐴', hint: 'Fast runner says neigh' },
  { level: 27, word: 'CLOUD', hindi: 'बादल', emoji: '☁️', hint: 'Brings sweet raindrops' },
  { level: 28, word: 'PANDA', hindi: 'पांडा', emoji: '🐼', hint: 'Loves eating green bamboo' },
  { level: 29, word: 'PIZZA', hindi: 'पिज़्ज़ा', emoji: '🍕', hint: 'Cheesy yummy slice' },
  { level: 30, word: 'CROWN', hindi: 'मुकुट', emoji: '👑', hint: 'King and Queen wear it' },
];

export default function SpellingMasterGame({ onBack }) {
  const { width: winWidth, height: winHeight } = useWindowDimensions();
  const { topInset, bottomInset, isTablet, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const scale = Math.min(Math.max(Math.min(winWidth, winHeight) / 390, 0.85), 1.25);
  const contentMaxW = Math.min(winWidth, 720);
  const optionBtnWidth = Math.floor((contentMaxW - 32 - (isTablet ? 36 : 12)) / (isTablet ? 4 : 2));
  const levelTileSize = Math.floor((Math.min(winWidth * 0.9, 520) - 70) / 5);
  const [currentLevelIndex, setCurrentLevelIndex] = useState(0);
  const [unlockedLevel, setUnlockedLevel] = useState(1);
  const [levelStars, setLevelStars] = useState({});
  const [typedLetters, setTypedLetters] = useState([]);
  const [poolLetters, setPoolLetters] = useState([]);
  const [showWinModal, setShowWinModal] = useState(false);
  const [showLevelModal, setShowLevelModal] = useState(false);
  const [score, setScore] = useState(0);
  const { shakeStyle, triggerShake } = useShakeAnimation();

  const currentLvl = SPELLING_LEVELS[currentLevelIndex] || SPELLING_LEVELS[0];
  const targetWord = currentLvl.word;

  // Initialize pool of letters with target letters + 2-3 extra distractors
  useEffect(() => {
    const letters = targetWord.split('');
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const extras = [];
    while (extras.length < Math.min(3, 8 - letters.length)) {
      const char = alphabet[Math.floor(Math.random() * alphabet.length)];
      if (!letters.includes(char) && !extras.includes(char)) {
        extras.push(char);
      }
    }
    const combined = [...letters, ...extras]
      .map((char, index) => ({ id: `${char}-${index}-${Date.now()}`, char, used: false }))
      .sort(() => Math.random() - 0.5);

    setPoolLetters(combined);
    setTypedLetters([]);
  }, [currentLevelIndex, targetWord]);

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
              setUnlockedLevel(Math.min(SPELLING_LEVELS.length, Math.max(1, data.unlockedLevel)));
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
        console.warn('Error loading SpellingMaster progress:', e);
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
      console.warn('Error saving SpellingMaster progress:', e);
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

  const speakWord = useCallback(() => {
    SoundHelper.stop();
    SoundHelper.speak(`${targetWord}! Spell the word ${targetWord}!`);
  }, [targetWord]);

  useEffect(() => {
    speakWord();
  }, [currentLevelIndex, speakWord]);

  // Tap a letter from the pool into the slots
  const handleLetterTap = (letterObj) => {
    if (typedLetters.length >= targetWord.length || letterObj.used) return;

    Vibration.vibrate(8);
    SoundHelper.stop();
    SoundHelper.speak(letterObj.char);

    // Mark as used in pool
    setPoolLetters(prev =>
      prev.map(item => (item.id === letterObj.id ? { ...item, used: true } : item))
    );

    const nextTyped = [...typedLetters, letterObj];
    setTypedLetters(nextTyped);

    // Check if word is complete
    if (nextTyped.length === targetWord.length) {
      const spelled = nextTyped.map(l => l.char).join('');
      if (spelled === targetWord) {
        // Correct word!
        Vibration.vibrate([15, 120, 150]);
        SoundHelper.speak(`Hooray! You spelled ${targetWord}! Super champion!`);

        const lvlNum = currentLvl.level;
        const newStars = { ...levelStars, [lvlNum]: 3 };
        const nextUnlocked = Math.max(unlockedLevel, Math.min(SPELLING_LEVELS.length, lvlNum + 1));
        const nextScore = score + 25;

        setLevelStars(newStars);
        setUnlockedLevel(nextUnlocked);
        setScore(nextScore);
        saveProgress(nextUnlocked, newStars, nextScore);

        setTimeout(() => {
          setShowWinModal(true);
        }, 700);
      } else {
        // Incorrect word, reset slots
        triggerShake();
        Vibration.vibrate(40);
        SoundHelper.speak(`Not quite, try again!`);
        setTimeout(() => {
          setPoolLetters(prev => prev.map(item => ({ ...item, used: false })));
          setTypedLetters([]);
        }, 850);
      }
    }
  };

  // Remove a letter from slots back to pool
  const handleSlotTap = (slotIndex) => {
    if (!typedLetters[slotIndex]) return;
    Vibration.vibrate(6);
    const removedLetter = typedLetters[slotIndex];

    setPoolLetters(prev =>
      prev.map(item => (item.id === removedLetter.id ? { ...item, used: false } : item))
    );
    setTypedLetters(prev => prev.filter((_, idx) => idx !== slotIndex));
  };

  // Hint button: automatically places the next correct letter!
  const handleHint = () => {
    Vibration.vibrate(10);
    const neededIndex = typedLetters.length;
    if (neededIndex >= targetWord.length) return;

    const neededChar = targetWord[neededIndex];
    const available = poolLetters.find(item => item.char === neededChar && !item.used);
    if (available) {
      handleLetterTap(available);
    }
  };

  const handleNextLevel = () => {
    setShowWinModal(false);
    if (currentLevelIndex < SPELLING_LEVELS.length - 1) {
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
              <Text style={[styles.headerTitle, { fontSize: Math.round(23 * scale) }]} numberOfLines={1} adjustsFontSizeToFit={true} minimumFontScale={0.75}>🐝 Spelling Master</Text>
              <View style={styles.levelBadge}>
                <Text style={styles.levelBadgeText}>LVL {currentLvl.level}</Text>
              </View>
            </View>
            <Text style={[styles.headerSubtitle, { fontSize: Math.round(13 * scale) }]}>{currentLvl.hindi} ({currentLvl.word})</Text>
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
          progress={(currentLvl.level / SPELLING_LEVELS.length) * 100}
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
        {/* Main Word Stage */}
        <FadeSlideIn key={`stage-${currentLvl.level}`} offsetY={12} duration={280} style={shakeStyle}>
        <View style={styles.stageCard}>
          <Text style={styles.bigMascotEmoji}>{currentLvl.emoji}</Text>
          <Text style={styles.stageHindi}>{currentLvl.hindi}</Text>
          <Text style={styles.stageHint}>💡 {currentLvl.hint}</Text>

          {/* Letter Slots */}
          <View style={styles.slotsRow}>
            {targetWord.split('').map((_, i) => {
              const placed = typedLetters[i];
              return (
                <AnimatedPressable
                  key={i}
                  style={[styles.letterSlot, placed && styles.letterSlotFilled]}
                  scaleTo={0.92}
                  onPress={() => handleSlotTap(i)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.slotText}>{placed ? placed.char : ''}</Text>
                </AnimatedPressable>
              );
            })}
          </View>

          {/* Hint Button */}
          <AnimatedPressable style={styles.hintBtn} scaleTo={0.94} onPress={handleHint} activeOpacity={0.8}>
            <MaterialIcons name="lightbulb" size={18} color="#D97706" />
            <Text style={styles.hintBtnText}>Need a Hint?</Text>
          </AnimatedPressable>
        </View>
        </FadeSlideIn>

        {/* Scrambled Letter Tiles Pool */}
        <View style={styles.poolCard}>
          <Text style={styles.poolPrompt}>Tap letters in the right order:</Text>
          <View style={styles.lettersPool}>
            {poolLetters.map(item => (
              <AnimatedPressable
                key={item.id}
                style={[styles.poolTile, item.used && styles.poolTileUsed]}
                scaleTo={0.9}
                onPress={() => handleLetterTap(item)}
                disabled={item.used}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={item.used ? ['#E2E8F0', '#CBD5E1'] : ['#FEF3C7', '#FDE68A']}
                  style={styles.poolTileGradient}
                >
                  <Text style={[styles.poolTileText, item.used && styles.poolTileTextUsed]}>
                    {item.char}
                  </Text>
                </LinearGradient>
              </AnimatedPressable>
            ))}
          </View>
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
            <Text style={styles.winEmoji}>{currentLvl.emoji}</Text>
            <Text style={styles.winTitle}>Word Spelled!</Text>
            <Text style={styles.winSpelledWord}>{currentLvl.word}</Text>
            <Text style={styles.winHindi}>({currentLvl.hindi})</Text>

            <View style={styles.starsRow}>
              <Text style={styles.starIcon}>⭐</Text>
              <Text style={styles.starIcon}>⭐</Text>
              <Text style={styles.starIcon}>⭐</Text>
            </View>

            <AnimatedPressable style={styles.nextBtn} scaleTo={0.94} onPress={handleNextLevel} activeOpacity={0.85}>
              <LinearGradient colors={['#F59E0B', '#D97706']} style={styles.nextBtnGradient}>
                <Text style={styles.nextBtnText}>Next Word 🚀</Text>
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
              {SPELLING_LEVELS.map((lvl, idx) => {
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
  container: { flex: 1, backgroundColor: '#D97706' },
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
  stageCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    padding: 24,
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    marginBottom: 20,
  },
  bigMascotEmoji: { fontSize: 72, marginBottom: 8 },
  stageHindi: { fontSize: 20, fontWeight: '900', color: '#92400E', marginBottom: 4 },
  stageHint: { fontSize: 13, fontWeight: '700', color: '#B45309', marginBottom: 20 },
  slotsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
    justifyContent: 'center',
  },
  letterSlot: {
    width: 52,
    height: 58,
    borderRadius: 16,
    backgroundColor: '#FEF3C7',
    borderWidth: 2.5,
    borderColor: '#F59E0B',
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  slotText: { fontSize: 28, fontWeight: '900', color: '#78350F' },
  hintBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFBEB',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#FDE68A',
    gap: 6,
    marginTop: 4,
  },
  hintBtnText: { fontSize: 12, fontWeight: '800', color: '#B45309' },
  poolCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
    elevation: 3,
    alignItems: 'center',
  },
  poolPrompt: { fontSize: 14, fontWeight: '700', color: '#64748B', marginBottom: 16 },
  lettersPool: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'center',
  },
  poolTileGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#F59E0B',
    borderRadius: 16,
  },
  poolTileUsed: { opacity: 0.35, elevation: 0 },
  poolTileText: { fontSize: 24, fontWeight: '900', color: '#92400E' },
  poolTileTextUsed: { color: '#94A3B8' },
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
  winSpelledWord: { fontSize: 28, fontWeight: '900', color: '#D97706', letterSpacing: 2 },
  winHindi: { fontSize: 16, fontWeight: '700', color: '#92400E', marginBottom: 16 },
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
    backgroundColor: '#FEF3C7',
    borderWidth: 2,
    borderColor: '#FDE68A',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  levelTileCurrent: {
    borderColor: '#D97706',
    backgroundColor: '#FDE68A',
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
