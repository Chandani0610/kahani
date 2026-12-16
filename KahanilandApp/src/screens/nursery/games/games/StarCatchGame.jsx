// src/screens/nursery/games/games/StarCatchGame.jsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Vibration,
  useWindowDimensions,
  Platform,
  StatusBar,
  Modal,
  ScrollView,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import SoundHelper from '../../../../utils/SoundHelper';
import safeStorage from '../../../../utils/storage';
import { useScreenInsets } from '../../../../hooks/useScreenInsets';
import {
  AnimatedPressable,
  CelebrationConfetti,
  FadeSlideIn,
  useShakeAnimation,
} from '../../../../components/AnimatedUI';

const STORAGE_KEY = '@kahaniland_star_catch_progress';
const LEGACY_STORAGE_KEY = '@nursery_star_levels_v2';

const STAR_TYPES = [
  { emoji: '⭐', name: 'Golden Star', points: 1, glow: '#FDE047' },
  { emoji: '🌟', name: 'Glowing Star', points: 2, glow: '#FACC15' },
  { emoji: '✨', name: 'Sparkle Star', points: 1, glow: '#67E8F9' },
  { emoji: '💫', name: 'Shooting Star', points: 3, glow: '#F472B6' },
  { emoji: '🌈', name: 'Rainbow Star', points: 2, glow: '#A78BFA' },
  { emoji: '💖', name: 'Magic Heart', points: 2, glow: '#FB7185' },
  { emoji: '💎', name: 'Diamond Gem', points: 3, glow: '#38BDF8' },
  { emoji: '👑', name: 'Crown Star', points: 3, glow: '#FBBF24' },
  { emoji: '☀️', name: 'Sunshine Star', points: 2, glow: '#F59E0B' },
  { emoji: '🪐', name: 'Saturn Star', points: 2, glow: '#C084FC' },
  { emoji: '🌙', name: 'Crescent Moon', points: 2, glow: '#FEF08A' },
  { emoji: '🚀', name: 'Cosmic Rocket', points: 3, glow: '#EF4444' },
  { emoji: '🛸', name: 'Magic UFO', points: 3, glow: '#34D399' },
  { emoji: '🦋', name: 'Stardust Butterfly', points: 2, glow: '#E879F9' },
  { emoji: '⚡', name: 'Lightning Star', points: 2, glow: '#FDE047' },
  { emoji: '🎆', name: 'Firework Star', points: 3, glow: '#FB923C' },
];

const LEVELS = Array.from({ length: 20 }, (_, i) => {
  const levelNum = i + 1;
  const target = Math.min(25, 4 + levelNum);
  const titles = [
    'Night Sky ⭐', 'Starlight Path ✨', 'Twinkle Star 🌟', 'Shooting Star 💫',
    'Diamond Sky 💎', 'Cosmic Dreams 🌙', 'Galaxy Gateway 🌌', 'Rainbow Orbit 🌈',
    'Magic Stardust 🪄', 'Crown Star 👑', 'Saturn Rings 🪐', 'Solar Glow ☀️',
    'Rocket Voyage 🚀', 'Mystic Nebula 🔮', 'Meteor Shower ☄️', 'Supernova ⚡',
    'Alien Wonder 🛸', 'Infinity Star 🌠', 'Astral Champ 🏆', 'Cosmic King 👑',
  ];
  return {
    level: levelNum,
    title: titles[i],
    targetStars: target,
    label: `Lvl ${levelNum} (${target} Stars)`,
  };
});

export default function StarCatchGame({ onBack }) {
  const { statusBarHeight, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const { width } = useWindowDimensions();
  const starBoxSize = Math.min((width - 56) / 3, 102);

  const [currentLevel, setCurrentLevel] = useState(1);
  const [unlockedLevel, setUnlockedLevel] = useState(1);
  const [levelStars, setLevelStars] = useState({});
  const [showLevelModal, setShowLevelModal] = useState(false);

  const [starsGrid, setStarsGrid] = useState([]);
  const [collected, setCollected] = useState(0);
  const [won, setWon] = useState(false);

  const activeLevelData = LEVELS[currentLevel - 1] || LEVELS[0];
  const targetStars = activeLevelData.targetStars;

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
        console.warn('Error loading star levels:', err);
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
      console.warn('Error saving star progress:', err);
    }
  };

  const createStarsGrid = useCallback((count = 12) => {
    return Array.from({ length: count }, (_, idx) => {
      const star = STAR_TYPES[Math.floor(Math.random() * STAR_TYPES.length)];
      return {
        id: `${Date.now()}-${idx}-${Math.random()}`,
        item: star,
        collected: false,
      };
    });
  }, []);

  const initLevel = useCallback((lvlNum) => {
    setCollected(0);
    setWon(false);
    const count = LEVELS[lvlNum - 1]?.targetStars || 5;
    setStarsGrid(createStarsGrid(count));
    const isHi = SoundHelper.getVoiceLanguage && SoundHelper.getVoiceLanguage().startsWith('hi');
    if (isHi) {
      SoundHelper.speak(`तारे पकड़ो लेवल ${lvlNum}! ${count} जादुई तारे पकड़िए!`, { language: 'hi-IN' });
    } else {
      SoundHelper.speak(`Star Catch Level ${lvlNum}! Catch ${count} magic stars!`, { language: 'en-IN' });
    }
  }, [createStarsGrid]);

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
        SoundHelper.speak(`Level ${lvl} is locked! Catch stars in level ${lvl - 1} first!`, { language: 'en-IN' });
      }
      return;
    }
    setCurrentLevel(lvl);
  };

  const handleStarCatch = (index) => {
    if (starsGrid[index]?.collected || won) return;
    Vibration.vibrate(12);

    const nextCount = collected + 1;
    setCollected(nextCount);

    const starObj = starsGrid[index].item;
    const isHi = SoundHelper.getVoiceLanguage && SoundHelper.getVoiceLanguage().startsWith('hi');
    if (isHi) {
      const hiCheers = ['चमकता तारा!', 'पकड़ लिया!', 'सुपर स्टार!', 'शाबाश!', 'बढ़िया!'];
      const cheer = hiCheers[Math.floor(Math.random() * hiCheers.length)];
      SoundHelper.speak(`${cheer} ${starObj.hindi || starObj.name}!`, { language: 'hi-IN' });
    } else {
      const cheers = ['Twinkle!', 'Caught one!', 'Super star!', 'Sparkle!', 'Great catch!', 'Shining bright!'];
      const cheer = cheers[Math.floor(Math.random() * cheers.length)];
      SoundHelper.speak(`${cheer} ${starObj.name}!`, { language: 'en-IN' });
    }

    setStarsGrid(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], collected: true };
      return updated;
    });

    if (nextCount >= targetStars) {
      setWon(true);
      if (isHi) {
        SoundHelper.speak(`बधाई हो! आपने लेवल ${currentLevel} पूरा कर लिया! चमकते सितारे चैंपियन!`, { language: 'hi-IN' });
      } else {
        SoundHelper.speak(`Congratulations! You completed Level ${currentLevel}! Shining star champion!`, { language: 'en-IN' });
      }
      saveProgress(currentLevel, 3);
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

      {/* Cosmic Header */}
      <LinearGradient colors={['#A46EFF', '#8243F5', '#6D28D9']} style={[styles.header, { minHeight: headerMinHeight, paddingTop: headerPaddingTop, paddingBottom: headerPaddingBottom,}]}>
        <AnimatedPressable scaleTo={0.9} onPress={onBack} style={styles.backBtn} activeOpacity={0.8}>
          <MaterialIcons name="arrow-back" size={24} color="#6D28D9" />
        </AnimatedPressable>

        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle}>⭐ Star Catch</Text>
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

      {/* HORIZONTAL LEVEL SELECTOR (Exactly like MemoryMatchGame) */}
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

      {/* Target Progress Bar */}
      <View style={styles.infoBar}>
        <View style={styles.infoRow}>
          <Text style={styles.infoTarget}>
            ✨ Stars: <Text style={styles.infoTargetBold}>{collected}/{targetStars}</Text>
          </Text>
          <Text style={styles.infoHint}>
            {won ? '🏆 Level Complete!' : 'Tap twinkling stars! ✨'}
          </Text>
        </View>
        <View style={styles.progressBarTrack}>
          <View
            style={[
              styles.progressBarFill,
              { width: `${Math.min(100, (collected / targetStars) * 100)}%` },
            ]}
          />
        </View>
      </View>

      {/* Deep Space Sky Grid */}
      <LinearGradient colors={['#ECE4FF', '#F3EEFF', '#EDE6FF']} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} style={styles.nightSky}>
        <View style={styles.ambientCloudTopRight} pointerEvents="none" />
        <View style={styles.ambientCloudTopLeft} pointerEvents="none" />
        <View style={styles.moonRow}>
          <Text style={styles.moonEmoji}>🌙</Text>
          <Text style={styles.sparkleEmoji}>✨</Text>
          <Text style={styles.sparkleEmoji}>🪐</Text>
          <Text style={styles.sparkleEmoji}>💫</Text>
        </View>

        <ScrollView
          contentContainerStyle={styles.starsGrid}
          showsVerticalScrollIndicator={false}
        >
          {starsGrid.map((item, idx) => (
            <View
              key={item.id}
              style={[styles.starSlot, { width: starBoxSize, height: starBoxSize }]}
            >
              {item.collected ? (
                <View style={styles.collectedEffect}>
                  <Text style={styles.burstStarEmoji}>✨</Text>
                  <Text style={styles.burstText}>CAUGHT!</Text>
                </View>
              ) : (
                <TouchableOpacity
                  style={[
                    styles.starBubble,
                    {
                      width: starBoxSize * 0.88,
                      height: starBoxSize * 0.88,
                      borderColor: item.item.glow,
                      shadowColor: item.item.glow,
                    },
                  ]}
                  onPress={() => handleStarCatch(idx)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.starEmoji}>{item.item.emoji}</Text>
                  <Text numberOfLines={1} style={styles.starNameText}>
                    {item.item.name.split(' ')[0]}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          ))}
        </ScrollView>

        {/* Bottom Control Bar */}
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
            <LinearGradient colors={['#F59E0B', '#D97706']} style={styles.actionGradient}>
              <MaterialIcons name="refresh" size={20} color="#FFFFFF" />
              <Text style={styles.actionBtnText}>Restart</Text>
            </LinearGradient>
          </AnimatedPressable>
        </View>
      </LinearGradient>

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

            <LinearGradient colors={['#F59E0B', '#D97706']} style={styles.winHeader}>
              <Text style={styles.winCrown}>🌟</Text>
              <Text style={styles.winTitle}>LEVEL {currentLevel} COMPLETED!</Text>
              <Text style={styles.winSubtitle}>अद्भुत! सारे तारे पकड़ लिए!</Text>
            </LinearGradient>

            <View style={styles.winBody}>
              <View style={styles.starsRow}>
                <Text style={styles.starIcon}>⭐</Text>
                <Text style={styles.starIcon}>⭐</Text>
                <Text style={styles.starIcon}>⭐</Text>
              </View>

              <Text style={styles.winScoreText}>
                You caught all {targetStars} cosmic stars! 🏆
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
                    <Text style={styles.finalChampText}>👑 COSMIC MASTER CHAMPION! 👑</Text>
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
            <LinearGradient colors={['#F59E0B', '#D97706']} style={styles.levelModalHeader}>
              <View>
                <Text style={styles.levelModalTitle}>⭐ Select Level (1 - 20)</Text>
                <Text style={styles.levelModalSubtitle}>तारे पकड़ने का स्तर चुनें</Text>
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
                          ? ['#F59E0B', '#D97706']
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
    backgroundColor: 'rgba(255, 255, 255, 0.55)',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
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
    backgroundColor: '#334155',
    borderWidth: 1.5,
    borderColor: '#475569',
  },
  levelTabActive: {
    backgroundColor: '#D97706',
    borderColor: '#FDE047',
    transform: [{ scale: 1.02 }],
  },
  levelTabLocked: { opacity: 0.55 },
  levelTabText: { fontSize: 12, fontWeight: '800', color: '#CBD5E1' },
  levelTabTextActive: { color: '#FFFFFF', fontWeight: '900' },

  infoBar: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#CBD5E1',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  infoTarget: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
  infoTargetBold: { fontSize: 17, fontWeight: '900', color: '#D97706' },
  infoHint: { fontSize: 13, fontWeight: '800', color: '#4F46E5' },
  progressBarTrack: {
    width: '100%',
    height: 10,
    backgroundColor: '#E2E8F0',
    borderRadius: 5,
    overflow: 'hidden',
  },
  progressBarFill: { height: '100%', backgroundColor: '#F59E0B', borderRadius: 5 },
  nightSky: { flex: 1, paddingHorizontal: 12, justifyContent: 'space-between' },
  moonRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: 6,
  },
  moonEmoji: { fontSize: 30 },
  sparkleEmoji: { fontSize: 22 },
  starsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingBottom: 10,
  },
  starSlot: {
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 4,
  },
  starBubble: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.72)',
    borderRadius: 20,
    borderWidth: 2,
    elevation: 4,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 5,
  },
  starEmoji: { fontSize: 38 },
  starNameText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#312E81',
    marginTop: 2,
  },
  collectedEffect: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  burstStarEmoji: { fontSize: 32 },
  burstText: { fontSize: 10, fontWeight: '900', color: '#B45309', marginTop: 1 },
  bottomBar: {
    flexDirection: 'row',
    paddingHorizontal: 8,
    paddingBottom: 16,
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
  winSubtitle: { fontSize: 13, color: '#FEF3C7', fontWeight: '700', marginTop: 2 },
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
  levelModalSubtitle: { fontSize: 12, color: '#FEF3C7', fontWeight: '700', marginTop: 2 },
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
  levelTileActive: { borderColor: '#D97706', borderWidth: 2.5 },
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
  levelTileLabelActive: { color: '#FEF3C7' },
  tileStarsRow: { flexDirection: 'row', gap: 1 },
  tileStarIcon: { fontSize: 10 },
});
