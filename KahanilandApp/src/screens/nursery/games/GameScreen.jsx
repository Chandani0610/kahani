// src/screens/nursery/games/GameScreen.jsx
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
import { FadeSlideIn, AnimatedPressable } from '../../../components/AnimatedUI';

// Import Game Components
import AlphabetMatchGame from './games/AlphabetMatchGame';
import NumberGame from './games/NumberGame';
import ColorGame from './games/ColorGame';
import AnimalQuizGame from './games/AnimalQuizGame';
import FruitGame from './games/FruitGame';
import ShapeGame from './games/ShapeGame';
import BalloonPopGame from './games/BalloonPopGame';
import MemoryMatchGame from './games/MemoryMatchGame';
import AnimalSoundsGame from './games/AnimalSoundsGame';
import StarCatchGame from './games/StarCatchGame';

// ========== CONSTANTS & CATEGORIES ==========
const CATEGORIES = [
  { id: 'all', label: 'All Games', icon: '⭐' },
  { id: 'pop', label: 'Pop & Fun', icon: '🎈' },
  { id: 'learn', label: 'Letters & Numbers', icon: '🔤' },
  { id: 'brain', label: 'Brain & Quiz', icon: '🧠' },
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
    badge: 'NEW 🌟',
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
];

// ========== MODERN 2-COLUMN GAME CARD COMPONENT ==========
const GameCard = memo(({ item, cardWidth, progress, onPress }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, { toValue: 0.94, useNativeDriver: true, speed: 40 }).start();
    Vibration.vibrate(8);
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, speed: 40 }).start();
  };

  const completedCount = progress?.completedCount || 0;
  const totalLevels = progress?.totalLevels || item.totalLevels || 20;
  const isStarted = completedCount > 0;
  const isAllDone = completedCount >= totalLevels;
  const progressPercent = Math.min(100, Math.round((completedCount / totalLevels) * 100));

  return (
    <Animated.View style={[styles.cardWrapper, { width: cardWidth, transform: [{ scale: scaleAnim }] }]}>
      <TouchableOpacity
        activeOpacity={0.82}
        delayPressIn={0}
        delayPressOut={0}
        hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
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
          {/* Glossy Top Sheen Highlight */}
          <LinearGradient
            colors={['rgba(255,255,255,0.35)', 'rgba(255,255,255,0.06)', 'transparent']}
            style={styles.cardGlossOverlay}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
          />

          {/* Decorative Corner Watermark */}
          <View style={styles.cardWatermark} pointerEvents="none">
            <Text style={styles.cardWatermarkText}>🎮</Text>
          </View>

          {/* Top Badge: Shows completed level count or original badge */}
          <View style={[styles.cardBadge, isStarted && styles.cardBadgeCompleted, isAllDone && styles.cardBadgeAllDone]}>
            <Text style={[styles.cardBadgeText, isStarted && styles.cardBadgeTextCompleted]}>
              {isAllDone
                ? '🏆 COMPLETED!'
                : isStarted
                ? '⭐ ' + completedCount + '/' + totalLevels + ' DONE'
                : item.badge}
            </Text>
          </View>

          {/* 3D Glass Icon Circle */}
          <View style={styles.iconCircle}>
            <Text style={styles.cardIcon}>{item.icon}</Text>
            {isAllDone && (
              <View style={styles.cardCheckmarkFloating}>
                <MaterialIcons name="check-circle" size={20} color="#22C55E" />
              </View>
            )}
          </View>

          {/* Titles & Bilingual Label */}
          <View style={styles.cardTextContainer}>
              <Text numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.8} style={styles.cardTitle}>{item.title}</Text>
              <View style={styles.hindiPill}>
                <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={styles.cardHindi}>{item.hindi}</Text>
              </View>
          </View>

          {/* Progress Bar (shows if child has completed at least 1 level) */}
          {isStarted ? (
            <View style={styles.cardProgressBarTrack}>
              <View
                style={[
                  styles.cardProgressBarFill,
                  { width: progressPercent + '%' },
                ]}
              />
            </View>
          ) : (
            <View style={styles.cardEmptySpacer} />
          )}

          {/* 3D Tactile Play Button Capsule */}
          <View style={[
            styles.playCapsule,
            isStarted && styles.playCapsuleContinue,
            isAllDone && styles.playCapsuleDone,
          ]}>
            <MaterialIcons
              name={isAllDone ? 'star' : isStarted ? 'rocket-launch' : 'play-arrow'}
              size={15}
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

// ========== MAIN MODERN GAMES SCREEN ==========
export default function GameScreen({ navigation }) {
  const { width } = useWindowDimensions();
  const { statusBarHeight, bottom: bottomInset, left: leftInset, right: rightInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const safeWidth = Math.max(280, width - (leftInset || 0) - (rightInset || 0));
  const scale = Math.min(Math.max(safeWidth / 375, 0.85), 1.25);
  const columns = safeWidth >= 640 ? 3 : 2;
  const cardWidth = Math.floor((Math.min(safeWidth, 960) - 32 - (columns - 1) * 12) / columns);

  const [activeGame, setActiveGame] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [gameProgress, setGameProgress] = useState({});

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

  useEffect(() => {
    const unsubBlur = navigation?.addListener?.('blur', () => {
      stopAllSpeech();
    });
    return () => {
      unsubBlur && unsubBlur();
      stopAllSpeech();
    };
  }, [navigation, stopAllSpeech]);

  const totalCompletedLevels = useMemo(() => {
    return Object.values(gameProgress).reduce((acc, p) => acc + (p?.completedCount || 0), 0);
  }, [gameProgress]);

  const totalStars = useMemo(() => {
    return Object.values(gameProgress).reduce((acc, p) => acc + (p?.starsCount || 0), 0);
  }, [gameProgress]);

  // Load progress for all 10 games concurrently in parallel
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
          console.warn(`Error loading progress for game ${game.id}:`, e);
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

  const stopAllSpeech = useCallback(() => {
    SoundHelper.stop();
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadAllGamesProgress();
      return () => {
        stopAllSpeech();
      };
    }, [loadAllGamesProgress, stopAllSpeech])
  );

  const handleBackToGames = useCallback(() => {
    stopAllSpeech();
    setActiveGame(null);
    loadAllGamesProgress();
  }, [stopAllSpeech, loadAllGamesProgress]);

  const [voiceLang, setVoiceLang] = useState(
    SoundHelper.getVoiceLanguage ? SoundHelper.getVoiceLanguage() : 'en',
  );

  useEffect(() => {
    SoundHelper.initTts();
  }, []);

  const toggleVoiceLanguage = useCallback(() => {
    try {
      Vibration.vibrate(10);
    } catch (e) {}
    const nextLang = voiceLang === 'en' ? 'hi' : 'en';
    setVoiceLang(nextLang);
    if (SoundHelper.setVoiceLanguage) {
      SoundHelper.setVoiceLanguage(nextLang);
    }
    stopAllSpeech();
    if (nextLang === 'hi') {
      SoundHelper.speak('हिंदी आवाज़ चुनी गई!', { language: 'hi-IN' });
    } else {
      SoundHelper.speak('English voice selected!', { language: 'en-IN' });
    }
  }, [voiceLang, stopAllSpeech]);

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

  const handleGamePress = useCallback(
    game => {
      setActiveGame(game.id);
      requestAnimationFrame(() => {
        try {
          Vibration.vibrate(10);
        } catch (_) {}
        try {
          stopAllSpeech();
          if (voiceLang === 'hi') {
            SoundHelper.speak(`${game.hindi || game.title} शुरू हो रहा है! चलो खेलते हैं!`, { language: 'hi-IN' });
          } else {
            SoundHelper.speak(`Starting ${game.title}! Let us play!`, { language: 'en-IN' });
          }
        } catch (_) {}
      });
    },
    [stopAllSpeech, voiceLang]
  );

  const handleBackPress = useCallback(() => {
    stopAllSpeech();
    navigation.goBack();
  }, [navigation, stopAllSpeech]);

  const speakWelcome = useCallback(() => {
    stopAllSpeech();
    if (voiceLang === 'hi') {
      SoundHelper.speak('नर्सरी प्लेज़ोन में आपका स्वागत है! 10 मज़ेदार खेल खेलें!', { language: 'hi-IN' });
    } else {
      SoundHelper.speak('Welcome to PlayZone! 10 fun games for super smart champions!', { language: 'en-IN' });
    }
  }, [stopAllSpeech, voiceLang]);

  const filteredGames = useMemo(() => {
    if (selectedCategory === 'all') return GAMES_DATA;
    return GAMES_DATA.filter(g => g.category === selectedCategory);
  }, [selectedCategory]);

  if (activeGame) {
    switch (activeGame) {
      case '1': return <AlphabetMatchGame onBack={handleBackToGames} />;
      case '2': return <NumberGame onBack={handleBackToGames} />;
      case '3': return <ColorGame onBack={handleBackToGames} />;
      case '4': return <AnimalQuizGame onBack={handleBackToGames} />;
      case '5': return <FruitGame onBack={handleBackToGames} />;
      case '6': return <ShapeGame onBack={handleBackToGames} />;
      case '7': return <BalloonPopGame onBack={handleBackToGames} grade="Nursery" />;
      case '8': return <MemoryMatchGame onBack={handleBackToGames} />;
      case '9': return <AnimalSoundsGame onBack={handleBackToGames} />;
      case '10': return <StarCatchGame onBack={handleBackToGames} />;
      default: return null;
    }
  }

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
        {/* Nursery Home Pastel Header */}
        <FadeSlideIn duration={170} offsetY={-6}>
          <LinearGradient
            colors={['#A46EFF', '#8243F5', '#6D28D9']}
            style={[
              styles.header,
              {
                minHeight: headerMinHeight,
                paddingHorizontal: Math.round(16 * scale),
                paddingTop: Math.max(statusBarHeight + 10, Math.round(14 * scale)),
                paddingBottom: Math.round(16 * scale),
              },
            ]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            {/* Top navigation & action bar */}
            <View style={styles.headerTopBar}>
              <AnimatedPressable
                onPress={handleBackPress}
                style={styles.backButton}
                activeOpacity={0.8}
              >
                <MaterialIcons name="arrow-back" size={24} color="#6D28D9" />
              </AnimatedPressable>

              <View style={styles.headerRightActions}>
                <AnimatedPressable
                  style={styles.langPill}
                  onPress={toggleVoiceLanguage}
                  activeOpacity={0.8}
                  accessibilityLabel="Toggle voice language"
                >
                  <Text style={{ fontSize: 12 }}>🌐</Text>
                  <Text style={styles.langPillText}>
                    {voiceLang.toUpperCase()}
                  </Text>
                </AnimatedPressable>

                <View>
                  <AnimatedPressable
                    style={[
                      styles.soundPill,
                      !isSoundOn && styles.soundPillOff,
                    ]}
                    onPress={toggleSound}
                    activeOpacity={0.8}
                    accessibilityLabel={isSoundOn ? 'Mute sound' : 'Unmute sound'}
                  >
                    <MaterialIcons
                      name={isSoundOn ? 'volume-up' : 'volume-off'}
                      size={18}
                      color={isSoundOn ? '#FFFFFF' : '#FECACA'}
                    />
                    <Text
                      style={[
                        styles.soundPillText,
                        !isSoundOn && styles.soundPillTextOff,
                      ]}
                    >
                      {isSoundOn ? 'Sound' : 'Muted'}
                    </Text>
                  </AnimatedPressable>
                </View>
              </View>
            </View>

          {/* Title & subtitle full width - clean line, never overlaps */}
          <View style={styles.headerTitleSection}>
            <View style={styles.headerTitleRow}>
              <Text
                style={styles.headerTitle}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.75}
              >
                🎮 Games
              </Text>
            </View>
            <Text
              style={styles.headerSubtitle}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              10 Super Fun Learning Mini-Games for Little Stars! ⭐
            </Text>
          </View>

          {/* Header Stats Overview Bar */}
          <View style={styles.headerStatsRow}>
            <View style={styles.headerStatItem}>
              <Text style={styles.headerStatIcon}>🎮</Text>
              <Text style={styles.headerStatText}>10 Games</Text>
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
        </FadeSlideIn>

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
          initialNumToRender={10}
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
  container: { flex: 1, backgroundColor: '#8243F5' },
  background: { flex: 1 },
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

  // Header
  header: {
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    borderBottomWidth: 1.5,
    borderBottomColor: 'rgba(255, 255, 255, 0.25)',
    justifyContent: 'space-between',
    elevation: 6,
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
  },
  headerTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  headerTitleSection: {
    marginTop: 8,
    marginBottom: 2,
    width: '100%',
  },
  soundPillOff: {
    backgroundColor: 'rgba(0, 0, 0, 0.28)',
    borderColor: 'rgba(254, 202, 202, 0.45)',
  },
  soundPillTextOff: {
    color: '#FECACA',
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#DDD6FE',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerCenter: { flex: 1, marginHorizontal: 12 },
  headerTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  headerTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.2,
  },
  headerLevelPill: {
    backgroundColor: '#FEF08A',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.45)',
  },
  headerLevelPillText: {
    color: '#854D0E',
    fontSize: 10.5,
    fontWeight: '900',
  },
  headerSubtitle: {
    color: 'rgba(255, 255, 255, 0.92)',
    marginTop: 2,
    fontSize: 12.5,
    fontWeight: '600',
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  langPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.42)',
    gap: 4,
  },
  langPillText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 11,
  },
  soundPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.42)',
    gap: 4,
  },
  soundPillText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 11,
  },

  // Header Stats
  headerStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: '#F5F3FF',
    borderRadius: 16,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#DDD6FE',
  },
  headerStatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  headerStatIcon: { fontSize: 13 },
  headerStatText: {
    color: '#5B21B6',
    fontSize: 11,
    fontWeight: '800',
  },
  headerStatDivider: {
    width: 1,
    height: 14,
    backgroundColor: '#DDD6FE',
  },

  // Category Selector
  categoriesSection: {
    paddingVertical: 12,
  },
  categoriesContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderBottomWidth: 3.5,
    borderBottomColor: '#CBD5E1',
    gap: 6,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  categoryPillActive: {
    backgroundColor: '#EAB308',
    borderColor: '#CA8A04',
    borderBottomColor: '#A16207',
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

  // 3D Toy Arcade Game Card
  cardWrapper: {
    borderRadius: 26,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 8,
  },
  cardTouchable: {
    borderRadius: 26,
    overflow: 'hidden',
  },
  cardGradient: {
    borderRadius: 26,
    padding: 13,
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 188,
    position: 'relative',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.4)',
    borderTopWidth: 2,
    borderTopColor: 'rgba(255,255,255,0.55)',
    borderBottomWidth: 5,
    borderBottomColor: 'rgba(0,0,0,0.28)',
    overflow: 'hidden',
  },
  cardGlossOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 52,
  },
  cardWatermark: {
    position: 'absolute',
    right: 8,
    bottom: 24,
    opacity: 0.1,
  },
  cardWatermarkText: {
    fontSize: 48,
  },
  cardBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.28)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.45)',
  },
  cardBadgeCompleted: {
    backgroundColor: 'rgba(34, 197, 94, 0.45)',
    borderColor: '#86EFAC',
  },
  cardBadgeAllDone: {
    backgroundColor: 'rgba(245, 158, 11, 0.55)',
    borderColor: '#FDE047',
  },
  cardBadgeText: {
    color: '#FFFFFF',
    fontSize: 9.5,
    fontWeight: '900',
    letterSpacing: 0.2,
  },
  cardBadgeTextCompleted: {
    color: '#FFFFFF',
    fontWeight: '900',
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(255,255,255,0.28)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2.5,
    borderColor: 'rgba(255,255,255,0.55)',
    marginVertical: 4,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  cardIcon: { fontSize: 34 },
  cardCheckmarkFloating: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    backgroundColor: '#FFFFFF',
    borderRadius: 11,
    elevation: 3,
  },
  cardTextContainer: {
    alignItems: 'center',
    width: '100%',
    marginBottom: 6,
  },
  cardTitle: {
    fontSize: 15.5,
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.25)',
    textShadowOffset: { width: 0, height: 1.5 },
    textShadowRadius: 3,
  },
  hindiPill: {
    backgroundColor: 'rgba(0,0,0,0.22)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    marginTop: 3,
  },
  cardHindi: {
    fontSize: 11,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  cardProgressBarTrack: {
    width: '92%',
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 3,
    marginBottom: 8,
    overflow: 'hidden',
  },
  cardProgressBarFill: {
    height: '100%',
    backgroundColor: '#22C55E',
    borderRadius: 3,
  },
  cardEmptySpacer: {
    height: 6,
    marginBottom: 4,
  },
  playCapsule: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.28)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1.2,
    borderColor: 'rgba(255,255,255,0.4)',
    borderBottomWidth: 3,
    borderBottomColor: 'rgba(0,0,0,0.3)',
    gap: 4,
    minWidth: 90,
  },
  playCapsuleContinue: {
    backgroundColor: '#10B981',
    borderColor: '#86EFAC',
    borderBottomColor: '#047857',
  },
  playCapsuleDone: {
    backgroundColor: '#F59E0B',
    borderColor: '#FDE047',
    borderBottomColor: '#B45309',
  },
  playCapsuleText: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 11.5,
    letterSpacing: 0.5,
  },
});
