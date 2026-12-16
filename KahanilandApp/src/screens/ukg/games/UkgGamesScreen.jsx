// src/screens/ukg/games/UkgGamesScreen.jsx
import React, { useState, useRef, useEffect, useCallback, useMemo, memo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  FlatList,
  Platform,
  ScrollView,
  Animated,
  Vibration,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import SoundHelper from '../../../utils/SoundHelper';
import safeStorage from '../../../utils/storage';
import { useScreenInsets } from '../../../hooks/useScreenInsets';

// Import All 10 Nursery Games
import AlphabetMatchGame from '../../nursery/games/games/AlphabetMatchGame';
import NumberGame from '../../nursery/games/games/NumberGame';
import ColorGame from '../../nursery/games/games/ColorGame';
import AnimalQuizGame from '../../nursery/games/games/AnimalQuizGame';
import FruitGame from '../../nursery/games/games/FruitGame';
import ShapeGame from '../../nursery/games/games/ShapeGame';
import BalloonPopGame from '../../nursery/games/games/BalloonPopGame';
import MemoryMatchGame from '../../nursery/games/games/MemoryMatchGame';
import AnimalSoundsGame from '../../nursery/games/games/AnimalSoundsGame';
import StarCatchGame from '../../nursery/games/games/StarCatchGame';

// Import 3 Modernized UKG Games
import MathQuestGame from './games/MathQuestGame';
import SpellingMasterGame from './games/SpellingMasterGame';
import WordMatchQuestGame from './games/WordMatchQuestGame';

// ========== CONSTANTS & CATEGORIES ==========
const CATEGORIES = [
  { id: 'all', label: 'All Games', icon: '⭐' },
  { id: 'pop', label: 'Pop & Fun', icon: '🎈' },
  { id: 'learn', label: 'Letters & Numbers', icon: '🔤' },
  { id: 'brain', label: 'Brain & Quiz', icon: '🧠' },
  { id: 'math', label: 'Math & Words', icon: '📚' },
];

const GAMES_DATA = [
  {
    id: '7',
    title: 'Balloon Pop',
    hindi: 'ग़ुब्बारे फोड़ो',
    icon: '🎈',
    category: 'pop',
    badge: '20 LEVELS 🎈',
    description: 'Pop floating balloons (Level 1-20)',
    gradient: ['#F43F5E', '#BE123C'],
    color: '#F43F5E',
    storageKey: '@kahaniland_balloon_pop_progress',
    legacyKey: '@nursery_balloon_levels_v2',
    totalLevels: 20,
  },
  {
    id: '8',
    title: 'Memory Match',
    hindi: 'याददाश्त खेल',
    icon: '🧠',
    category: 'brain',
    badge: '10 LEVELS 🌟',
    description: 'Flip cards & find cute animal pairs',
    gradient: ['#6366F1', '#4338CA'],
    color: '#6366F1',
    storageKey: '@kahaniland_memory_match_progress',
    totalLevels: 10,
  },
  {
    id: '9',
    title: 'Animal Sounds',
    hindi: 'जानवरों की आवाज़',
    icon: '🐮',
    category: 'pop',
    badge: 'AUDIO 🎵',
    description: 'Tap animals to hear funny sounds',
    gradient: ['#10B981', '#047857'],
    color: '#10B981',
    storageKey: '@kahaniland_animal_sounds_progress',
    totalLevels: 36,
  },
  {
    id: '10',
    title: 'Star Catch',
    hindi: 'तारे पकड़ो',
    icon: '⭐',
    category: 'pop',
    badge: '20 LEVELS ⭐',
    description: 'Catch cosmic twinkling stars (Level 1-20)',
    gradient: ['#F59E0B', '#D97706'],
    color: '#F59E0B',
    storageKey: '@kahaniland_star_catch_progress',
    legacyKey: '@nursery_star_levels_v2',
    totalLevels: 20,
  },
  {
    id: '1',
    title: 'Alphabet Match',
    hindi: 'अक्षर जोड़ी',
    icon: '🔤',
    category: 'learn',
    badge: '20 LEVELS 🔤',
    description: 'Match letters A-Z with pictures (Level 1-20)',
    gradient: ['#FF6B6B', '#EE5A24'],
    color: '#FF6B6B',
    storageKey: '@kahaniland_alphabet_match_progress',
    legacyKey: '@nursery_alphabet_levels_v9',
    totalLevels: 20,
  },
  {
    id: '2',
    title: 'Number Puzzle',
    hindi: 'संख्या खेल',
    icon: '🔢',
    category: 'learn',
    badge: '20 LEVELS 🔢',
    description: 'Count, compare & solve numbers (Level 1-20)',
    gradient: ['#06B6D4', '#0E7490'],
    color: '#06B6D4',
    storageKey: '@kahaniland_number_game_progress',
    legacyKey: '@nursery_number_levels_v2',
    totalLevels: 20,
  },
  {
    id: '3',
    title: 'Color Sorting',
    hindi: 'रंग पहचान',
    icon: '🎨',
    category: 'learn',
    badge: '20 LEVELS 🎨',
    description: 'Sort 24 rainbow colors (Level 1-20)',
    gradient: ['#FB923C', '#C2410C'],
    color: '#FB923C',
    storageKey: '@kahaniland_color_game_progress',
    legacyKey: '@nursery_color_levels_v2',
    totalLevels: 20,
  },
  {
    id: '4',
    title: 'Animal Quiz',
    hindi: 'जानवर क्विज़',
    icon: '🦁',
    category: 'brain',
    badge: '50 QUIZ 🦁',
    description: '50 fun animal questions with sounds & clues',
    gradient: ['#8B5CF6', '#6D28D9'],
    color: '#8B5CF6',
    storageKey: '@kahaniland_animal_quiz_progress',
    legacyKey: '@nursery_animal_quiz_v2',
    totalLevels: 50,
  },
  {
    id: '5',
    title: 'Fruit Match',
    hindi: 'मीठे फल',
    icon: '🍎',
    category: 'learn',
    badge: '50 QUIZ 🍎',
    description: '50 fun sweet fruit questions & riddles',
    gradient: ['#EC4899', '#BE185D'],
    color: '#EC4899',
    storageKey: '@kahaniland_fruit_game_progress',
    legacyKey: '@nursery_fruit_quiz_v2',
    totalLevels: 50,
  },
  {
    id: '6',
    title: 'Shape Puzzle',
    hindi: 'आकार पहेली',
    icon: '🔺',
    category: 'brain',
    badge: '50 PUZZLES 🔺',
    description: '50 shape puzzles & real-world riddles',
    gradient: ['#3B82F6', '#1D4ED8'],
    color: '#3B82F6',
    storageKey: '@kahaniland_shape_game_progress',
    legacyKey: '@nursery_shape_puzzle_v2',
    totalLevels: 50,
  },
  {
    id: '11',
    title: 'Math Quest',
    hindi: 'गणित खोज',
    icon: '➕',
    category: 'math',
    badge: '30 LEVELS ➕',
    description: 'Addition & counting adventures (Level 1-30)',
    gradient: ['#059669', '#047857'],
    color: '#059669',
    storageKey: '@kahaniland_ukg_math_quest_progress',
    totalLevels: 30,
  },
  {
    id: '12',
    title: 'Spelling Master',
    hindi: 'शब्द रचना',
    icon: '🐝',
    category: 'math',
    badge: '30 LEVELS 🔤',
    description: 'Spell 3, 4 & 5 letter words (Level 1-30)',
    gradient: ['#D97706', '#B45309'],
    color: '#D97706',
    storageKey: '@kahaniland_ukg_spelling_master_progress',
    totalLevels: 30,
  },
  {
    id: '13',
    title: 'Word Match Quest',
    hindi: 'चित्र व शब्द',
    icon: '📚',
    category: 'math',
    badge: '25 LEVELS 📚',
    description: 'Connect emojis with words (Level 1-25)',
    gradient: ['#0D9488', '#0F766E'],
    color: '#0D9488',
    storageKey: '@kahaniland_ukg_word_match_quest_progress',
    totalLevels: 25,
  },
];

// ========== MODERN 2-COLUMN GAME CARD COMPONENT ==========
const GameCard = memo(({ item, cardWidth, progress, onPress }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, { toValue: 0.95, useNativeDriver: true, speed: 50, bounciness: 4 }).start();
    Vibration.vibrate(8);
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, speed: 40, bounciness: 4 }).start();
  };

  const completedCount = progress?.completedCount || 0;
  const totalLevels = progress?.totalLevels || item.totalLevels || 20;
  const isStarted = completedCount > 0;
  const isAllDone = completedCount >= totalLevels;
  const progressPercent = Math.min(100, Math.round((completedCount / totalLevels) * 100));

  return (
    <Animated.View style={[styles.cardWrapper, { width: cardWidth, transform: [{ scale: scaleAnim }] }]}>
      <TouchableOpacity
        activeOpacity={0.75}
        delayPressIn={0}
        delayPressOut={0}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={() => onPress(item)}
        style={styles.cardTouchable}
      >
        <LinearGradient
          colors={item.gradient}
          style={styles.cardGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          {/* Top Badge: Shows completed level count or original badge */}
          <View style={[styles.cardBadge, isStarted && styles.cardBadgeCompleted]}>
            <Text style={[styles.cardBadgeText, isStarted && styles.cardBadgeTextCompleted]}>
              {isAllDone
                ? '🏆 COMPLETED!'
                : isStarted
                ? `✅ ${completedCount}/${totalLevels} DONE`
                : item.badge}
            </Text>
          </View>

          {/* 3D Glass Icon Circle */}
          <View style={styles.iconCircle}>
            <Text style={styles.cardIcon}>{item.icon}</Text>
            {isAllDone && (
              <View style={styles.cardCheckmarkFloating}>
                <MaterialIcons name="check-circle" size={18} color="#22C55E" />
              </View>
            )}
          </View>

          {/* Titles */}
          <View style={styles.cardTextContainer}>
            <Text numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.8} style={styles.cardTitle}>{item.title}</Text>
            <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={styles.cardHindi}>{item.hindi}</Text>
          </View>

          {/* Progress Bar (shows if child has completed at least 1 level) */}
          {isStarted && (
            <View style={styles.cardProgressBarTrack}>
              <View
                style={[
                  styles.cardProgressBarFill,
                  { width: `${progressPercent}%` },
                ]}
              />
            </View>
          )}

          {/* Play Button Capsule */}
          <View style={[styles.playCapsule, isStarted && styles.playCapsuleContinue]}>
            <MaterialIcons
              name={isAllDone ? 'check' : 'play-arrow'}
              size={16}
              color="#FFFFFF"
            />
            <Text style={styles.playCapsuleText}>
              {isAllDone ? 'REVIEW' : isStarted ? 'CONTINUE' : 'PLAY'}
            </Text>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
});

// ========== MAIN MODERN UKG GAMES SCREEN ==========
export default function UkgGamesScreen({ navigation }) {
  const { width } = useWindowDimensions();
  const { statusBarHeight, bottom: bottomInset, left: leftInset, right: rightInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const safeWidth = Math.max(280, width - (leftInset || 0) - (rightInset || 0));
  const columns = safeWidth >= 640 ? 3 : 2;
  const cardWidth = Math.floor((Math.min(safeWidth, 960) - 32 - (columns - 1) * 12) / columns);
  const scale = Math.min(Math.max(safeWidth / 390, 0.85), 1.3);

  const [activeGame, setActiveGame] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [gameProgress, setGameProgress] = useState({});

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

  const pulseAnim = useRef(new Animated.Value(1)).current;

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

  const stopAllSpeech = useCallback(() => {
    SoundHelper.stop();
  }, []);

  useEffect(() => {
    const unsubBlur = navigation?.addListener?.('blur', () => {
      stopAllSpeech();
    });
    return () => {
      unsubBlur && unsubBlur();
      stopAllSpeech();
    };
  }, [navigation, stopAllSpeech]);

  // Load progress for all 13 games concurrently in parallel
  const loadAllGamesProgress = useCallback(async () => {
    const results = await Promise.all(
      GAMES_DATA.map(async (game) => {
        try {
          let raw = await safeStorage.getItem(game.storageKey);
          if (!raw && game.legacyKey) {
            raw = await safeStorage.getItem(game.legacyKey);
          }
          let completedCount = 0;
          let starsCount = 0;
          if (raw) {
            const data = typeof raw === 'string' ? JSON.parse(raw) : raw;
            if (data) {
              if (data.levelStars && typeof data.levelStars === 'object') {
                const keys = Object.keys(data.levelStars);
                completedCount = keys.filter(k => (data.levelStars[k] || 0) > 0).length;
                starsCount = keys.reduce((acc, k) => acc + (data.levelStars[k] || 0), 0);
              } else if (Array.isArray(data.learnedLevels)) {
                completedCount = data.learnedLevels.length;
              } else if (Array.isArray(data.learnedLetters)) {
                completedCount = data.learnedLetters.length;
              } else if (Array.isArray(data.learnedQuestions)) {
                completedCount = data.learnedQuestions.length;
              } else if (Array.isArray(data.solved)) {
                completedCount = data.solved.length;
              } else if (Array.isArray(data.learnedAnimals)) {
                completedCount = data.learnedAnimals.length;
              } else if (Array.isArray(data.explored)) {
                completedCount = data.explored.length;
              } else if (typeof data.unlockedLevel === 'number') {
                completedCount = Math.max(0, data.unlockedLevel - 1);
              }
              if (typeof data.score === 'number' && completedCount === 0) {
                completedCount = Math.min(game.totalLevels, data.score);
              }
              if (typeof data.unlockedLevel === 'number') {
                completedCount = Math.max(completedCount, data.unlockedLevel - 1);
              }
            }
          }
          return {
            id: game.id,
            completedCount: Math.min(game.totalLevels, completedCount),
            totalLevels: game.totalLevels,
            starsCount,
            isAllDone: completedCount >= game.totalLevels,
          };
        } catch (e) {
          return { id: game.id, completedCount: 0, totalLevels: game.totalLevels, starsCount: 0, isAllDone: false };
        }
      })
    );

    const map = {};
    results.forEach((item) => {
      map[item.id] = item;
    });
    setGameProgress(map);
  }, []);

  useEffect(() => {
    loadAllGamesProgress();
  }, [loadAllGamesProgress]);

  useFocusEffect(
    useCallback(() => {
      loadAllGamesProgress();
      return () => {
        stopAllSpeech();
      };
    }, [loadAllGamesProgress, stopAllSpeech])
  );

  const totalCompletedLevels = useMemo(() => {
    return Object.values(gameProgress).reduce((acc, p) => acc + (p?.completedCount || 0), 0);
  }, [gameProgress]);

  const totalStars = useMemo(() => {
    return Object.values(gameProgress).reduce((acc, p) => acc + (p?.starsCount || 0), 0);
  }, [gameProgress]);

  const handleBackToGames = useCallback(() => {
    stopAllSpeech();
    setActiveGame(null);
    loadAllGamesProgress();
  }, [stopAllSpeech, loadAllGamesProgress]);

  const handleGamePress = useCallback(
    game => {
      setActiveGame(game.id);
      requestAnimationFrame(() => {
        try {
          Vibration.vibrate(10);
        } catch (_) {}
        try {
          stopAllSpeech();
          SoundHelper.speak(`Starting ${game.title}! Let us play!`);
        } catch (_) {}
      });
    },
    [stopAllSpeech]
  );

  const handleBackPress = useCallback(() => {
    stopAllSpeech();
    navigation.goBack();
  }, [navigation, stopAllSpeech]);

  const filteredGames = useMemo(() => {
    if (selectedCategory === 'all') return GAMES_DATA;
    return GAMES_DATA.filter(g => g.category === selectedCategory);
  }, [selectedCategory]);

  // ========== ACTIVE GAME RENDERER ==========
  if (activeGame) {
    switch (activeGame) {
      // 10 Nursery Games
      case '1': return <AlphabetMatchGame onBack={handleBackToGames} />;
      case '2': return <NumberGame onBack={handleBackToGames} />;
      case '3': return <ColorGame onBack={handleBackToGames} />;
      case '4': return <AnimalQuizGame onBack={handleBackToGames} />;
      case '5': return <FruitGame onBack={handleBackToGames} />;
      case '6': return <ShapeGame onBack={handleBackToGames} />;
      case '7': return <BalloonPopGame onBack={handleBackToGames} grade="UKG" />;
      case '8': return <MemoryMatchGame onBack={handleBackToGames} />;
      case '9': return <AnimalSoundsGame onBack={handleBackToGames} />;
      case '10': return <StarCatchGame onBack={handleBackToGames} />;

      // 3 Modern UKG Games
      case '11': return <MathQuestGame onBack={handleBackToGames} />;
      case '12': return <SpellingMasterGame onBack={handleBackToGames} />;
      case '13': return <WordMatchQuestGame onBack={handleBackToGames} />;
      default: return null;
    }
  }

  // ========== MAIN PLAYZONE HUB (IDENTICAL TO NURSERY UI) ==========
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
        {/* Modern Vibrant Curved Header matching UKG Home Games card color (#EA580C) */}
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
          {/* Top Row: Back, Title, Sound */}
          <View style={styles.headerTopRow}>
            <TouchableOpacity
              onPress={handleBackPress}
              style={[
                styles.backButton,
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
                <Text
                  style={[styles.headerTitle, { fontSize: Math.round(23 * scale) }]}
                  numberOfLines={1}
                  adjustsFontSizeToFit={true}
                  minimumFontScale={0.75}
                >
                  🎮 Games
                </Text>
              </View>
              <Text style={[styles.headerSubtitle, { fontSize: Math.round(13 * scale) }]} numberOfLines={1}>
                Fun Learning Games for Kids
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
                  size={Math.round(20 * scale)}
                  color={isSoundOn ? '#FFFFFF' : '#FECACA'}
                />
                <Text
                  style={[
                    styles.soundPillText,
                    !isSoundOn && styles.soundPillTextOff,
                    { fontSize: Math.round(11 * scale) },
                  ]}
                >
                  {isSoundOn ? 'Sound ON' : 'Sound OFF'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Header Stats Overview Bar */}
          <View style={styles.headerStatsRow}>
            <View style={styles.headerStatItem}>
              <Text style={styles.headerStatIcon}>🎮</Text>
              <Text style={styles.headerStatText}>13 Games</Text>
            </View>
            <View style={styles.headerStatDivider} />
            <View style={styles.headerStatItem}>
              <Text style={styles.headerStatIcon}>✅</Text>
              <Text style={styles.headerStatText}>
                {totalCompletedLevels > 0 ? `${totalCompletedLevels} Done` : '0 Done'}
              </Text>
            </View>
            <View style={styles.headerStatDivider} />
            <View style={styles.headerStatItem}>
              <Text style={styles.headerStatIcon}>⭐</Text>
              <Text style={styles.headerStatText}>
                {totalStars > 0 ? `${totalStars} Stars` : 'Rewards'}
              </Text>
            </View>
          </View>
        </LinearGradient>

        {/* Category Filter Pills (Horizontal Scroll) */}
        <View style={styles.categoriesSection}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesContent}
          >
            {CATEGORIES.map(cat => {
              const isSelected = selectedCategory === cat.id;
              return (
                <TouchableOpacity
                  key={cat.id}
                  style={[styles.categoryPill, isSelected && styles.categoryPillActive]}
                  onPress={() => {
                    Vibration.vibrate(8);
                    setSelectedCategory(cat.id);
                  }}
                  activeOpacity={0.8}
                >
                  <Text style={styles.categoryIcon}>{cat.icon}</Text>
                  <Text style={[styles.categoryLabel, isSelected && styles.categoryLabelActive]}>
                    {cat.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* 2-Column Responsive Games Grid */}
        <FlatList
          data={filteredGames}
          delaysContentTouches={false}
          keyExtractor={item => item.id}
          numColumns={columns}
          key={`games-cols-${columns}`}
          initialNumToRender={12}
          maxToRenderPerBatch={8}
          windowSize={9}
          updateCellsBatchingPeriod={40}
          removeClippedSubviews={false}
          renderItem={({ item }) => (
            <GameCard
              item={item}
              cardWidth={cardWidth}
              progress={gameProgress[item.id]}
              onPress={handleGamePress}
            />
          )}
          columnWrapperStyle={styles.gridRow}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: Math.max((bottomInset || 0) + 32, 48) },
          ]}
          showsVerticalScrollIndicator={false}
        />
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#EA580C' },
  background: { flex: 1 },

  // Header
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
  headerCenter: { flex: 1, marginHorizontal: 12 },
  headerTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  headerTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  headerLevelPill: {
    backgroundColor: '#FEF08A',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 8,
  },
  headerLevelPillText: {
    color: '#854D0E',
    fontSize: 10,
    fontWeight: '900',
  },
  headerSubtitle: {
    color: 'rgba(255,255,255,0.88)',
    marginTop: 2,
    fontSize: 12,
    fontWeight: '600',
  },
  soundPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.22)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
    gap: 4,
  },
  soundPillOff: {
    backgroundColor: 'rgba(0,0,0,0.28)',
    borderColor: 'rgba(254,202,202,0.4)',
  },
  soundPillText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 11,
  },
  soundPillTextOff: {
    color: '#FECACA',
  },

  // Header Stats
  headerStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: 16,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginTop: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  headerStatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  headerStatIcon: { fontSize: 13 },
  headerStatText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  headerStatDivider: {
    width: 1,
    height: 14,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },

  // Category Selector
  categoriesSection: {
    paddingVertical: 12,
    zIndex: 9,
  },
  categoriesContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 6,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  categoryPillActive: {
    backgroundColor: '#EA580C',
    borderColor: '#C2410C',
  },
  categoryIcon: { fontSize: 14 },
  categoryLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },
  categoryLabelActive: {
    color: '#FFFFFF',
    fontWeight: '900',
  },

  // Grid
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 44,
    alignSelf: 'center',
    width: '100%',
    maxWidth: 960,
  },
  gridRow: {
    justifyContent: 'flex-start',
    gap: 12,
    marginBottom: 14,
  },
  cardWrapper: {
    borderRadius: 24,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.16,
    shadowRadius: 8,
  },
  cardTouchable: {
    borderRadius: 24,
    overflow: 'hidden',
  },
  cardGradient: {
    borderRadius: 24,
    padding: 14,
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 188,
    position: 'relative',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.42)',
    borderTopWidth: 2,
    borderTopColor: 'rgba(255,255,255,0.6)',
    borderBottomWidth: 5,
    borderBottomColor: 'rgba(0,0,0,0.24)',
  },
  cardBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  cardBadgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.2,
  },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.24)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.45)',
    marginVertical: 6,
    elevation: 3,
  },
  cardIcon: { fontSize: 32 },
  cardTextContainer: {
    alignItems: 'center',
    width: '100%',
    marginBottom: 8,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  cardHindi: {
    fontSize: 11,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.85)',
    marginTop: 2,
    textAlign: 'center',
  },
  playCapsule: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.22)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
    gap: 3,
  },
  playCapsuleText: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 11,
    letterSpacing: 0.5,
  },
  cardBadgeCompleted: {
    backgroundColor: 'rgba(34, 197, 94, 0.35)',
    borderColor: '#86EFAC',
  },
  cardBadgeTextCompleted: {
    color: '#FFFFFF',
    fontWeight: '900',
  },
  cardCheckmarkFloating: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    elevation: 3,
  },
  cardProgressBarTrack: {
    width: '90%',
    height: 5,
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: 3,
    marginBottom: 8,
    overflow: 'hidden',
  },
  cardProgressBarFill: {
    height: '100%',
    backgroundColor: '#22C55E',
    borderRadius: 3,
  },
  playCapsuleContinue: {
    backgroundColor: 'rgba(34, 197, 94, 0.45)',
    borderColor: '#86EFAC',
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