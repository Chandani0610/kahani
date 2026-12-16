// src/screens/ukg/reading/UkgReadingScreen.jsx
import React, { useState, useRef, useEffect, useCallback, useMemo, memo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Animated,
  Vibration,
  StatusBar,
  useWindowDimensions,
  TextInput,
  Modal,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import SoundHelper from '../../../utils/SoundHelper';
import safeStorage from '../../../utils/storage';
import { useScreenInsets } from '../../../hooks/useScreenInsets';
import { READING_STORIES, READING_CATEGORIES } from './ukgReadingData';

const STORAGE_KEY = '@kahaniland_ukg_reading_progress';

// ============================================================
// STORY CARD COMPONENT (Matches UKG Stories Card UI)
// ============================================================
const StoryCard = memo(({ item, index, onPress }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 350,
      delay: Math.min(index * 45, 600),
      useNativeDriver: true,
    }).start();
  }, [index, fadeAnim]);

  const handlePressIn = () => {
    Animated.spring(scaleAnim, { toValue: 0.95, useNativeDriver: true, speed: 50, bounciness: 4 }).start();
    Vibration.vibrate(8);
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, speed: 40, bounciness: 4 }).start();
  };

  return (
    <Animated.View style={[styles.cardWrapper, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>
      <TouchableOpacity
        onPress={() => onPress(item, index)}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={0.75}
        delayPressIn={0}
        delayPressOut={0}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        style={styles.cardTouchable}
      >
        <View style={[styles.cardContainer, { backgroundColor: item.color || '#0D9488' }]}>
          <LinearGradient
            colors={[item.color || '#0D9488', 'rgba(0,0,0,0.28)']}
            style={StyleSheet.absoluteFillObject}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          />

          <View style={styles.cardHeaderRow}>
            <View style={styles.cardEmojiBadge}>
              <Text style={styles.cardEmoji}>{item.image || item.emoji || '📖'}</Text>
            </View>
            <View style={styles.cardMetaCol}>
              <View style={styles.cardTopPills}>
                <View style={styles.cardNumPill}>
                  <Text style={styles.cardNumText}>#{item.id}</Text>
                </View>
                <View style={styles.readPill}>
                  <MaterialIcons name="auto-stories" size={14} color="#FFFFFF" />
                  <Text style={styles.readPillText}>Read</Text>
                </View>
              </View>
              <Text style={styles.cardCategoryText}>{item.category || 'Reading'}</Text>
            </View>
          </View>

          <Text numberOfLines={1} style={styles.cardTitle}>{item.title}</Text>
          <Text numberOfLines={1} style={styles.cardMoral}>💡 {item.moral || 'Read, learn and grow!'}</Text>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
});

// ============================================================
// MAIN COMPONENT: UkgReadingScreen
// ============================================================
export default function UkgReadingScreen({ navigation }) {
  const { statusBarHeight, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const { width } = useWindowDimensions();
  const scale = Math.min(Math.max(width / 375, 0.85), 1.25);

  // UKG Reading's own dataset (52 curated reading stories)
  const [stories] = useState(READING_STORIES);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [likedStories, setLikedStories] = useState({});
  const [selectedWord, setSelectedWord] = useState(null);
  const [revealedAnswers, setRevealedAnswers] = useState({});
  const [quizScore, setQuizScore] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const saveReadingProgress = useCallback(async (likes, score) => {
    try {
      await safeStorage.setItem(STORAGE_KEY, {
        likedStories: likes,
        quizScore: score,
        lastUpdated: Date.now(),
      });
    } catch (err) {
      console.warn('Failed to save UKG reading progress:', err);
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
            if (data.likedStories && typeof data.likedStories === 'object') {
              setLikedStories(data.likedStories);
            }
            if (typeof data.quizScore === 'number') {
              setQuizScore(data.quizScore);
            }
          }
        }
      } catch (err) {
        console.warn('Failed to load UKG reading progress:', err);
      }
    };
    loadSavedProgress();
    return () => {
      isMounted = false;
    };
  }, []);

  // Animations
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const wordBounceAnim = useRef(new Animated.Value(1)).current;

  // Header Pulse loop
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.08, duration: 900, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 900, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulseAnim]);

  // Filtered stories based on category & search query
  const filteredStories = useMemo(() => {
    let list = stories;
    if (selectedCategory !== 'all') {
      list = list.filter(s => {
        if (selectedCategory === 'animals') return s.category?.includes('Animals');
        if (selectedCategory === 'moral') return s.category?.includes('Moral');
        if (selectedCategory === 'adventure') return s.category?.includes('Adventure');
        if (selectedCategory === 'nature') return s.category?.includes('Nature');
        if (selectedCategory === 'fantasy') return s.category?.includes('Fantasy');
        if (selectedCategory === 'everyday') return s.category?.includes('Everyday');
        return true;
      });
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        s =>
          s.title.toLowerCase().includes(q) ||
          s.category?.toLowerCase().includes(q) ||
          (s.words && s.words.some(w => w.toLowerCase().includes(q))) ||
          (s.moral && s.moral.toLowerCase().includes(q)),
      );
    }
    return list;
  }, [stories, selectedCategory, searchQuery]);

  const selectedStory = filteredStories[currentIndex] || filteredStories[0] || stories[0];

  // Speech controls
  const stopAllSpeech = useCallback(() => {
    setIsPlaying(false);
    SoundHelper.stop();
  }, []);

  useFocusEffect(
    useCallback(() => {
      return () => {
        stopAllSpeech();
      };
    }, [stopAllSpeech]),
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

  // Handle Story Card Press -> Open Modal (Matches UKG Stories UI)
  const handleStoryPress = useCallback(
    (story, index) => {
      stopAllSpeech();
      setCurrentIndex(index);
      setRevealedAnswers({});
      setQuizScore(0);
      setSelectedWord(null);
      setModalVisible(true);
      requestAnimationFrame(() => {
        try {
          Vibration.vibrate(10);
        } catch (e) {}
        SoundHelper.speak(`Let us read ${story.title}!`);
      });
    },
    [stopAllSpeech],
  );

  // Close Story Modal
  const handleCloseModal = useCallback(() => {
    stopAllSpeech();
    setModalVisible(false);
  }, [stopAllSpeech]);

  // Prev / Next Navigation inside Modal
  const handlePreviousStory = useCallback(() => {
    if (!filteredStories.length) return;
    stopAllSpeech();
    Vibration.vibrate(10);
    const prevIdx = (currentIndex - 1 + filteredStories.length) % filteredStories.length;
    setCurrentIndex(prevIdx);
    setRevealedAnswers({});
    setQuizScore(0);
    setSelectedWord(null);
    SoundHelper.speak(filteredStories[prevIdx].title);
  }, [currentIndex, filteredStories, stopAllSpeech]);

  const handleNextStory = useCallback(() => {
    if (!filteredStories.length) return;
    stopAllSpeech();
    Vibration.vibrate(10);
    const nextIdx = (currentIndex + 1) % filteredStories.length;
    setCurrentIndex(nextIdx);
    setRevealedAnswers({});
    setQuizScore(0);
    setSelectedWord(null);
    SoundHelper.speak(filteredStories[nextIdx].title);
  }, [currentIndex, filteredStories, stopAllSpeech]);

  // Toggle Listen Story Audio
  const toggleListenStory = useCallback(() => {
    if (isPlaying) {
      stopAllSpeech();
    } else {
      if (!selectedStory || !selectedStory.content) return;
      stopAllSpeech();
      setIsPlaying(true);
      Vibration.vibrate(12);

      SoundHelper.speak(`${selectedStory.title}. ${selectedStory.content}`, () => {
        setIsPlaying(false);
      });
    }
  }, [isPlaying, selectedStory, stopAllSpeech]);

  // Toggle Like / Favorite
  const toggleLike = useCallback(() => {
    if (!selectedStory) return;
    Vibration.vibrate(10);
    const id = selectedStory.id;
    const isLiked = !likedStories[id];
    const updated = { ...likedStories, [id]: isLiked };
    setLikedStories(updated);
    saveReadingProgress(updated, quizScore);
    SoundHelper.speak(isLiked ? 'Added to your favorite stories!' : 'Removed from favorites!');
  }, [selectedStory, likedStories, quizScore, saveReadingProgress]);

  // Word tap to pronounce
  const handleWordPress = useCallback(
    word => {
      Vibration.vibrate(8);
      setSelectedWord(word);
      stopAllSpeech();
      SoundHelper.speak(word);

      Animated.sequence([
        Animated.spring(wordBounceAnim, { toValue: 1.15, friction: 3, useNativeDriver: true }),
        Animated.spring(wordBounceAnim, { toValue: 1, friction: 3, useNativeDriver: true }),
      ]).start();
    },
    [stopAllSpeech, wordBounceAnim],
  );

  // Speak Moral
  const speakMoral = useCallback(() => {
    if (!selectedStory?.moral) return;
    stopAllSpeech();
    Vibration.vibrate(10);
    SoundHelper.speak(`Moral of the story: ${selectedStory.moral}`);
  }, [selectedStory, stopAllSpeech]);

  // Speak Question
  const handleQuestionPress = useCallback(
    (q, qIdx) => {
      stopAllSpeech();
      Vibration.vibrate(8);
      SoundHelper.speak(`Question ${qIdx + 1}: ${q.question}`);
    },
    [stopAllSpeech],
  );

  // Quiz Option Select
  const handleOptionSelect = useCallback(
    (q, opt, qIdx) => {
      if (revealedAnswers[qIdx]) return;
      stopAllSpeech();
      Vibration.vibrate(10);

      const isCorrect = opt === q.answer;
      setRevealedAnswers(prev => ({ ...prev, [qIdx]: { selected: opt, isCorrect } }));

      if (isCorrect) {
        const nextScore = quizScore + 1;
        setQuizScore(nextScore);
        saveReadingProgress(likedStories, nextScore);
        SoundHelper.speak(`Awesome! ${opt} is correct!`);
      } else {
        SoundHelper.speak(`Good try! The answer is: ${q.answer}`);
      }
    },
    [revealedAnswers, stopAllSpeech, quizScore, likedStories, saveReadingProgress],
  );

  // Pull to refresh
  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 500);
  }, []);

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      {/* PRESERVED EXACT ORIGINAL READING HEADER COLOR: Teal #0D9488 */}
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={true} />
      <LinearGradient
        colors={['#ECE4FF', '#F3EEFF', '#EDE6FF']}
        style={styles.background}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
      >
        <View style={styles.ambientCloudTopRight} pointerEvents="none" />
        <View style={styles.ambientCloudTopLeft} pointerEvents="none" />
        {/* ============================================================ */}
        {/* HEADER (UKG Stories UI with Reading Teal Colors Preserved)   */}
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
                  📖 UKG Reading
                </Text>
                <View style={styles.headerLevelPill}>
                  <Text style={styles.headerLevelPillText}>UKG</Text>
                </View>
              </View>
              <Text style={[styles.headerSubtitle, { fontSize: Math.round(13 * scale) }]} numberOfLines={1}>
                Read words, sentences & moral tales
              </Text>
            </View>

            <View>
              <TouchableOpacity
                style={[
                  styles.soundPill,
                  !isSoundOn && styles.soundPillOff,
                ]}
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

          {/* Search Bar inside Header */}
          <View style={styles.searchBar}>
            <MaterialIcons name="search" size={18} color="#64748B" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search 52 stories, animals, words..."
              placeholderTextColor="#94A3B8"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery ? (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <MaterialIcons name="close" size={16} color="#64748B" />
              </TouchableOpacity>
            ) : null}
          </View>

          {/* Header Stats Overview Strip */}
          <View style={styles.headerStatsRow}>
            <View style={styles.headerStatItem}>
              <Text style={styles.headerStatIcon}>📖</Text>
              <Text style={styles.headerStatText}>{stories.length} Stories</Text>
            </View>
            <View style={styles.headerStatDivider} />
            <View style={styles.headerStatItem}>
              <Text style={styles.headerStatIcon}>🔤</Text>
              <Text style={styles.headerStatText}>260+ Words</Text>
            </View>
            <View style={styles.headerStatDivider} />
            <View style={styles.headerStatItem}>
              <Text style={styles.headerStatIcon}>⭐</Text>
              <Text style={styles.headerStatText}>156 Quizzes</Text>
            </View>
            <View style={styles.headerStatDivider} />
            <View style={styles.headerStatItem}>
              <Text style={styles.headerStatIcon}>💡</Text>
              <Text style={styles.headerStatText}>Morals</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Category Filter Pills */}
        <View style={styles.categoriesWrapper}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesScroll}
          >
            {READING_CATEGORIES.map(cat => {
              const active = selectedCategory === cat.id;
              return (
                <TouchableOpacity
                  key={cat.id}
                  style={[styles.categoryChip, active && styles.categoryChipActive]}
                  onPress={() => {
                    stopAllSpeech();
                    Vibration.vibrate(8);
                    setSelectedCategory(cat.id);
                  }}
                  activeOpacity={0.85}
                >
                  <MaterialIcons
                    name={cat.icon}
                    size={14}
                    color={active ? '#FFFFFF' : '#0D9488'}
                  />
                  <Text style={[styles.categoryChipText, active && styles.categoryChipTextActive]}>
                    {cat.label}
                  </Text>
                  <View
                    style={[
                      styles.categoryChipCount,
                      active ? styles.categoryChipCountActive : styles.categoryChipCountInactive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.categoryChipCountText,
                        active
                          ? styles.categoryChipCountTextActive
                          : styles.categoryChipCountTextInactive,
                      ]}
                    >
                      {cat.count}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* ============================================================ */}
        {/* MAIN STORIES LIST (Matches UKG Stories UI Layout)            */}
        {/* ============================================================ */}
        <ScrollView
          delaysContentTouches={false}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor="#0D9488"
              colors={['#0D9488']}
            />
          }
        >
          {/* Top Banner (Matches UKG Stories Banner) */}
          <View style={styles.bannerBox}>
            <LinearGradient
              colors={['#CCFBF1', '#99F6E4']}
              style={styles.bannerGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={styles.bannerEmoji}>📖</Text>
              <View style={styles.bannerTextCol}>
                <Text style={styles.bannerTitle}>Story Reading Adventures</Text>
                <Text style={styles.bannerSubtitle}>
                  Tap any story to read, listen aloud, and learn valuable morals!
                </Text>
              </View>
            </LinearGradient>
          </View>

          {/* Stories List with StoryCard */}
          <View style={styles.list}>
            {filteredStories.map((item, index) => (
              <StoryCard
                key={item.id}
                item={item}
                index={index}
                onPress={handleStoryPress}
              />
            ))}
          </View>
        </ScrollView>

        {/* ============================================================ */}
        {/* STORY MODAL (Matches UKG Stories Popup Modal UI)             */}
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
            {selectedStory && (
              <View style={styles.modalCardWrapper}>
                <View style={[styles.modalCard, { backgroundColor: selectedStory.color || '#0D9488' }]}>
                  <LinearGradient
                    colors={[selectedStory.color || '#0D9488', 'rgba(0,0,0,0.32)']}
                    style={StyleSheet.absoluteFillObject}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                  />

                  {/* Top Right Close Button */}
                  <TouchableOpacity
                    style={styles.modalCloseButton}
                    onPress={handleCloseModal}
                    activeOpacity={0.8}
                    hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                  >
                    <MaterialIcons name="close" size={24} color="#FFFFFF" />
                  </TouchableOpacity>

                  <Text style={styles.modalEmoji}>
                    {selectedStory.image || selectedStory.emoji || '📖'}
                  </Text>
                  <Text style={styles.modalTitle}>{selectedStory.title}</Text>

                  {/* Category & Read Time Chips */}
                  <View style={styles.tagsRow}>
                    <View style={styles.tagChip}>
                      <Text style={styles.tagChipText}>{selectedStory.category || 'Reading'}</Text>
                    </View>
                    <View style={styles.tagChip}>
                      <Text style={styles.tagChipText}>{selectedStory.readTime || '2 min'}</Text>
                    </View>
                    <View style={styles.tagChip}>
                      <Text style={styles.tagChipText}>Story #{selectedStory.id}</Text>
                    </View>
                  </View>

                  {/* Scrollable Story Content */}
                  <ScrollView
                    style={styles.storyScroll}
                    contentContainerStyle={styles.storyScrollContent}
                    showsVerticalScrollIndicator={false}
                  >
                    {/* Story Paragraph with Interactive Tap-to-Speak Words */}
                    <View style={styles.storyContentBox}>
                      <Text style={styles.storyBodyText}>
                        {(selectedStory.content || '').split(' ').map((w, idx) => {
                          const clean = w.replace(/[^a-zA-Z]/g, '');
                          return (
                            <Text
                              key={idx}
                              onPress={() => clean && handleWordPress(clean)}
                              style={styles.storyWordClickable}
                            >
                              {w}{' '}
                            </Text>
                          );
                        })}
                      </Text>
                    </View>

                    {/* Moral Box */}
                    {selectedStory.moral && (
                      <TouchableOpacity
                        style={styles.moralBox}
                        onPress={speakMoral}
                        activeOpacity={0.85}
                      >
                        <MaterialIcons name="lightbulb" size={20} color="#FFD700" />
                        <View style={styles.moralTextCol}>
                          <Text style={styles.moralLabel}>Moral of the Story:</Text>
                          <Text style={styles.moralText}>"{selectedStory.moral}"</Text>
                        </View>
                        <MaterialIcons name="volume-up" size={16} color="#FFD700" />
                      </TouchableOpacity>
                    )}

                    {/* Key Sight Words Section */}
                    {selectedStory.words && selectedStory.words.length > 0 && (
                      <View style={styles.modalWordsBox}>
                        <View style={styles.modalSectionHeader}>
                          <MaterialIcons name="auto-stories" size={16} color="#FFFFFF" />
                          <Text style={styles.modalSectionTitle}>Sight Words (Tap to hear):</Text>
                        </View>
                        <View style={styles.wordPillsRow}>
                          {selectedStory.words.map((w, wIdx) => {
                            const isWordActive = selectedWord === w;
                            return (
                              <TouchableOpacity
                                key={wIdx}
                                style={[styles.modalWordPill, isWordActive && styles.modalWordPillActive]}
                                onPress={() => handleWordPress(w)}
                                activeOpacity={0.8}
                              >
                                <Text
                                  style={[
                                    styles.modalWordPillText,
                                    isWordActive && styles.modalWordPillTextActive,
                                  ]}
                                >
                                  {w}
                                </Text>
                                <MaterialIcons
                                  name="volume-up"
                                  size={13}
                                  color={isWordActive ? '#FFFFFF' : 'rgba(255,255,255,0.85)'}
                                />
                              </TouchableOpacity>
                            );
                          })}
                        </View>
                      </View>
                    )}

                    {/* Comprehension Quiz Section */}
                    {selectedStory.comprehension && selectedStory.comprehension.length > 0 && (
                      <View style={styles.modalQuizBox}>
                        <View style={styles.modalQuizHeader}>
                          <View style={styles.quizTitleRow}>
                            <MaterialIcons name="psychology" size={18} color="#FFD700" />
                            <Text style={styles.modalQuizTitle}>Quiz & Comprehension</Text>
                          </View>
                          <View style={styles.quizScoreBadge}>
                            <MaterialIcons name="star" size={14} color="#FFD700" />
                            <Text style={styles.quizScoreBadgeText}>
                              {quizScore}/{selectedStory.comprehension.length} Stars
                            </Text>
                          </View>
                        </View>

                        {selectedStory.comprehension.map((q, qIdx) => {
                          const answerStatus = revealedAnswers[qIdx];
                          return (
                            <View key={qIdx} style={styles.modalQuestionCard}>
                              <TouchableOpacity
                                style={styles.modalQuestionRow}
                                onPress={() => handleQuestionPress(q, qIdx)}
                                activeOpacity={0.8}
                              >
                                <Text style={styles.modalQuestionNumBadge}>{qIdx + 1}</Text>
                                <Text style={styles.modalQuestionText}>{q.question}</Text>
                                <MaterialIcons name="volume-up" size={16} color="rgba(255,255,255,0.85)" />
                              </TouchableOpacity>

                              <View style={styles.modalOptionsRow}>
                                {q.options.map((opt, oIdx) => {
                                  const isCorrectAnswer = opt === q.answer;
                                  const isSelected = answerStatus?.selected === opt;
                                  let optStyle = styles.modalOption;
                                  let textColor = '#FFFFFF';
                                  let icon = null;

                                  if (answerStatus) {
                                    if (isCorrectAnswer) {
                                      optStyle = styles.modalOptionCorrect;
                                      icon = <MaterialIcons name="check-circle" size={14} color="#FFFFFF" />;
                                    } else if (isSelected && !isCorrectAnswer) {
                                      optStyle = styles.modalOptionWrong;
                                      icon = <MaterialIcons name="cancel" size={14} color="#FFFFFF" />;
                                    }
                                  }

                                  return (
                                    <TouchableOpacity
                                      key={oIdx}
                                      style={optStyle}
                                      onPress={() => handleOptionSelect(q, opt, qIdx)}
                                      activeOpacity={0.8}
                                      disabled={!!answerStatus}
                                    >
                                      <Text style={[styles.modalOptionText, { color: textColor }]}>
                                        {opt}
                                      </Text>
                                      {icon}
                                    </TouchableOpacity>
                                  );
                                })}
                              </View>
                            </View>
                          );
                        })}
                      </View>
                    )}
                  </ScrollView>

                  {/* Previous, Listen, Next, Like Buttons (Matches UKG Stories Bottom Row) */}
                  <View style={styles.modalButtonsRow}>
                    <TouchableOpacity
                      style={styles.navButton}
                      onPress={handlePreviousStory}
                      activeOpacity={0.8}
                    >
                      <MaterialIcons name="arrow-back" size={20} color="#FFFFFF" />
                      <Text style={styles.navButtonText}>Prev</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.listenButton, isPlaying ? styles.stopButtonBg : styles.playButtonBg]}
                      onPress={toggleListenStory}
                      activeOpacity={0.85}
                    >
                      <MaterialIcons
                        name={isPlaying ? 'pause' : 'volume-up'}
                        size={20}
                        color="#FFFFFF"
                      />
                      <Text style={styles.listenButtonText}>
                        {isPlaying ? 'Pause' : 'Listen'}
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.navButton}
                      onPress={handleNextStory}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.navButtonText}>Next</Text>
                      <MaterialIcons name="arrow-forward" size={20} color="#FFFFFF" />
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[
                        styles.favoriteButton,
                        likedStories[selectedStory.id] && styles.favoriteActive,
                      ]}
                      onPress={toggleLike}
                      activeOpacity={0.85}
                    >
                      <MaterialIcons
                        name={likedStories[selectedStory.id] ? 'favorite' : 'favorite-border'}
                        size={20}
                        color="#FFFFFF"
                      />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            )}
          </View>
        </Modal>
      </LinearGradient>
    </SafeAreaView>
  );
}

// ============================================================
// STYLES
// ============================================================
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D9488' },
  background: { flex: 1 },

  // Header (Preserved exact Teal color)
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
  headerTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerLevelPill: {
    backgroundColor: '#FEF08A',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  headerLevelPillText: {
    color: '#854D0E',
    fontSize: 11,
    fontWeight: '900',
  },
  headerTitle: {
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  headerSubtitle: {
    color: 'rgba(255,255,255,0.92)',
    marginTop: 2,
    fontWeight: '600',
  },
  soundPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.5)',
    gap: 4,
  },
  soundPillOff: {
    backgroundColor: 'rgba(0,0,0,0.28)',
    borderColor: 'rgba(255,255,255,0.25)',
  },
  soundPillText: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  soundPillTextOff: {
    color: '#FECACA',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 14,
    gap: 8,
    marginTop: 10,
    marginBottom: 8,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    fontSize: 12,
    color: '#1E293B',
    padding: 0,
    fontWeight: '600',
  },
  headerStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderRadius: 14,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  headerStatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  headerStatIcon: { fontSize: 12 },
  headerStatText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  headerStatDivider: {
    width: 1,
    height: 12,
    backgroundColor: 'rgba(255,255,255,0.4)',
  },

  // Category Filter Pills
  categoriesWrapper: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    zIndex: 9,
    elevation: 2,
  },
  categoriesScroll: {
    paddingHorizontal: 14,
    gap: 7,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDFA',
    borderWidth: 1.2,
    borderColor: '#99F6E4',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 5,
  },
  categoryChipActive: {
    backgroundColor: '#0D9488',
    borderColor: '#0F766E',
  },
  categoryChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0F766E',
  },
  categoryChipTextActive: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  categoryChipCount: {
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 8,
  },
  categoryChipCountInactive: {
    backgroundColor: '#CCFBF1',
  },
  categoryChipCountActive: {
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  categoryChipCountText: {
    fontSize: 9,
    fontWeight: '800',
  },
  categoryChipCountTextInactive: {
    color: '#0D9488',
  },
  categoryChipCountTextActive: {
    color: '#FFFFFF',
  },

  // Scroll Content
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },

  // Top Banner
  bannerBox: {
    marginBottom: 16,
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: '#99F6E4',
    elevation: 2,
    shadowColor: '#0D9488',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  bannerGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 12,
  },
  bannerEmoji: { fontSize: 32 },
  bannerTextCol: { flex: 1 },
  bannerTitle: { fontSize: 16, fontWeight: '800', color: '#115E59' },
  bannerSubtitle: { fontSize: 12, color: '#0F766E', marginTop: 2 },

  // List of Story Cards
  list: {
    gap: 14,
  },
  cardWrapper: {
    width: '100%',
  },
  cardTouchable: {
    borderRadius: 22,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  cardContainer: {
    padding: 16,
    borderRadius: 20,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 12,
  },
  cardEmojiBadge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTopPills: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  cardNumPill: {
    backgroundColor: 'rgba(0,0,0,0.25)',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 8,
  },
  cardNumText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '900',
  },
  cardCategoryText: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 11,
    fontWeight: '700',
  },
  readPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.25)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
    gap: 4,
  },
  readPillText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 11,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  cardMoral: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.92)',
    marginTop: 4,
    fontWeight: '600',
  },

  // Story Modal (Matches UKG Stories Popup Modal UI)
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.68)',
    padding: 16,
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  modalCardWrapper: {
    width: '100%',
    maxWidth: 420,
    maxHeight: '92%',
    borderRadius: 24,
    overflow: 'hidden',
    elevation: 12,
    zIndex: 20,
  },
  modalCard: {
    padding: 18,
    alignItems: 'center',
    borderRadius: 24,
    flexShrink: 1,
  },
  modalCloseButton: {
    position: 'absolute',
    top: 14,
    right: 14,
    backgroundColor: 'rgba(0,0,0,0.3)',
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 99,
    elevation: 10,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  modalEmoji: {
    fontSize: 44,
    marginTop: 2,
    marginBottom: 4,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
    letterSpacing: 0.3,
    paddingHorizontal: 36,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginVertical: 8,
    justifyContent: 'center',
  },
  tagChipText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  storyScroll: {
    width: '100%',
    maxHeight: 320,
    marginVertical: 4,
  },
  storyScrollContent: {
    paddingBottom: 8,
  },
  storyContentBox: {
    backgroundColor: 'rgba(0,0,0,0.25)',
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
  },
  storyBodyText: {
    fontSize: 15,
    lineHeight: 24,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  storyWordClickable: {
    color: '#FFFFFF',
  },
  moralBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.25)',
    padding: 12,
    borderRadius: 14,
    gap: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,215,0,0.3)',
  },
  moralTextCol: { flex: 1 },
  moralLabel: {
    color: '#FFD700',
    fontSize: 11,
    fontWeight: '800',
    marginBottom: 2,
  },
  moralText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },

  // Modal Words Section
  modalWordsBox: {
    backgroundColor: 'rgba(0,0,0,0.25)',
    borderRadius: 16,
    padding: 12,
    marginBottom: 10,
  },
  modalSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  modalSectionTitle: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  wordPillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  modalWordPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    gap: 4,
  },
  modalWordPillActive: {
    backgroundColor: '#FEF08A',
  },
  modalWordPillText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  modalWordPillTextActive: {
    color: '#854D0E',
    fontWeight: '800',
  },

  // Modal Quiz Section
  modalQuizBox: {
    backgroundColor: 'rgba(0,0,0,0.25)',
    borderRadius: 16,
    padding: 12,
    marginBottom: 6,
  },
  modalQuizHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  quizTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  modalQuizTitle: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  quizScoreBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.2)',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 10,
    gap: 3,
  },
  quizScoreBadgeText: {
    color: '#FFD700',
    fontSize: 10,
    fontWeight: '800',
  },
  modalQuestionCard: {
    backgroundColor: 'rgba(0,0,0,0.18)',
    borderRadius: 12,
    padding: 10,
    marginBottom: 8,
  },
  modalQuestionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  modalQuestionNumBadge: {
    backgroundColor: 'rgba(255,255,255,0.3)',
    color: '#FFFFFF',
    width: 20,
    height: 20,
    borderRadius: 10,
    textAlign: 'center',
    lineHeight: 20,
    fontSize: 10,
    fontWeight: '800',
  },
  modalQuestionText: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  modalOptionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginLeft: 26,
  },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.22)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    gap: 4,
  },
  modalOptionCorrect: {
    backgroundColor: '#10B981',
  },
  modalOptionWrong: {
    backgroundColor: '#EF4444',
  },
  modalOptionText: {
    fontSize: 11,
    fontWeight: '700',
  },

  // Modal Bottom Buttons Row
  modalButtonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 8,
    gap: 8,
  },
  navButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.22)',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 14,
    gap: 4,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  navButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  listenButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 14,
    gap: 6,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  playButtonBg: {
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  stopButtonBg: {
    backgroundColor: '#D63031',
  },
  listenButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  favoriteButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  favoriteActive: {
    backgroundColor: '#FF6B6B',
    borderColor: '#FF8E8E',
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