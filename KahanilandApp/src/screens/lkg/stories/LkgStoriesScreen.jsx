// src/screens/lkg/stories/LkgStoriesScreen.jsx
import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Vibration,
  Modal,
  BackHandler,
  Animated,
  StatusBar,
  RefreshControl,
  Share,
  ActivityIndicator,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import { WebView } from 'react-native-webview';
import SoundHelper from '../../../utils/SoundHelper';
import { useScreenInsets } from '../../../hooks/useScreenInsets';
import storyService, {
  getStoryImageUrl,
  getCategoryFallbackImage,
  formatStoryParagraphs,
} from '../../../services/storyService';
import classProgressService from '../../../services/classProgressService';
import {
  AnimatedPressable,
  MagicEmptyState,
  MagicLoadingView,
  useReducedMotion,
} from '../../../components/AnimatedUI';
import ModernNurseryHeader from '../../../components/ModernNurseryHeader';
import MascotFooterBanner from '../../../components/MascotFooterBanner';

const storyWonderlandImg = require('../../../assets/images/classes/class2.png');
const defaultStoryCoverImg = require('../../../assets/images/classes/stories.png');

// Font sizes for comfortable kid reading
const FONT_PRESETS = {
  sm: { fontSize: 16, lineHeight: 26 },
  md: { fontSize: 18, lineHeight: 30 },
  lg: { fontSize: 21, lineHeight: 34 },
  xl: { fontSize: 24, lineHeight: 38 },
};

// ============================================================
// HARDWARE-ACCELERATED NATIVE STORY IMAGE COMPONENT
// Fast native image rendering with instant cached loading & fallback
// ============================================================
const StoryImage = React.memo(({
  uri,
  style,
  borderRadius = 16,
  resizeMode = 'cover',
}) => {
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [uri]);

  const cleanUri = useMemo(() => {
    if (!uri) return '';
    if (typeof uri === 'string') return uri.trim();
    if (typeof uri === 'object' && uri.uri) return String(uri.uri).trim();
    return '';
  }, [uri]);

  if (!cleanUri || imageFailed) {
    return (
      <View style={[styles.storyImageFallbackBox, { borderRadius }, style]}>
        <Image
          source={defaultStoryCoverImg}
          style={styles.storyImageFallbackImg}
          resizeMode={resizeMode}
          fadeDuration={0}
        />
      </View>
    );
  }

  return (
    <View style={[styles.storyImageWrapper, { borderRadius }, style]} pointerEvents="none">
      <Image
        source={{ uri: cleanUri }}
        style={[styles.storyImageFallbackImg, { borderRadius }]}
        resizeMode={resizeMode}
        onError={() => setImageFailed(true)}
        fadeDuration={0}
      />
    </View>
  );
});

// ============================================================
// STORY CARD COMPONENT (Matching Frontend Cards with Exact Images)
// ============================================================
const StoryCard = React.memo(({ story, index, lang, onOpenStory, cardWidth, levelLabel = 'LKG' }) => {
  const reducedMotion = useReducedMotion();
  const [imageError, setImageError] = useState(false);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const pressScaleAnim = useRef(new Animated.Value(1)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const enterAnim = useRef(new Animated.Value(reducedMotion ? 1 : 0)).current;

  useEffect(() => {
    if (reducedMotion) {
      enterAnim.setValue(1);
      shakeAnim.setValue(0);
      return;
    }

    Animated.timing(enterAnim, {
      toValue: 1,
      duration: 300,
      delay: Math.min(index * 45, 260),
      useNativeDriver: true,
    }).start();

    const delay = (index % 4) * 450 + 300;
    const shakeLoop = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(shakeAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: -1,
          duration: 220,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.delay(3200 + (index % 3) * 600),
      ])
    );
    shakeLoop.start();

    return () => shakeLoop.stop();
  }, [index, shakeAnim, enterAnim, reducedMotion]);

  const handlePressIn = useCallback(() => {
    if (reducedMotion) return;
    Animated.spring(pressScaleAnim, {
      toValue: 0.95,
      useNativeDriver: true,
      friction: 7,
      tension: 100,
    }).start();
  }, [pressScaleAnim, reducedMotion]);

  const handlePressOut = useCallback(() => {
    if (reducedMotion) return;
    Animated.spring(pressScaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      friction: 7,
      tension: 100,
    }).start();
  }, [pressScaleAnim, reducedMotion]);

  const rotation = shakeAnim.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: ['-1.5deg', '0deg', '1.5deg'],
  });

  const translateY = enterAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [14, 0],
  });

  const translateX = shakeAnim.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: [-1.5, 0, 1.5],
  });

  const cardTitle = useMemo(() => {
    if (lang === 'hi' && story.titleHi) return story.titleHi;
    return story.title || 'Untitled Story';
  }, [lang, story.title, story.titleHi]);

  const cardDescription = useMemo(() => {
    if (lang === 'hi' && story.synopsisHi) return story.synopsisHi;
    return story.description || story.story?.substring(0, 110) || 'Explore this magical illustrated story adventure!';
  }, [lang, story.description, story.synopsisHi, story.story]);

  const resolvedImageUrl = useMemo(() => {
    if (imageError) {
      return getCategoryFallbackImage(story.category);
    }
    return getStoryImageUrl(story, getCategoryFallbackImage(story.category));
  }, [imageError, story]);

  const formattedReadTime = useMemo(() => {
    if (!story.read_time) return '5 Min';
    const rt = String(story.read_time);
    return rt.toLowerCase().includes('min') ? rt : `${rt} Min`;
  }, [story.read_time]);

  return (
    <Animated.View
      style={[
        styles.storyCardWrapper,
        cardWidth ? { width: cardWidth } : null,
        {
          opacity: enterAnim,
          transform: [
            { scale: pulseAnim },
            { scale: pressScaleAnim },
            { rotate: rotation },
            { translateY: reducedMotion ? 0 : translateY },
          ],
        },
      ]}
    >
      <TouchableOpacity
        style={[
          styles.storyCardContainer,
          {
            borderColor: (story.color || '#E11D48') + '45',
            shadowColor: story.color || '#E11D48',
          },
        ]}
        onPress={() => onOpenStory(story)}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={0.88}
        delayPressIn={0}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <LinearGradient
          colors={['#FFFFFF', '#FFFFFF', '#FFF1F2']}
          style={styles.storyCardInner}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          {/* Card Top Row: Story Sequence Number & Category Pill */}
          <View style={styles.cardTopRow}>
            <LinearGradient
              colors={['#FB7185', '#E11D48']}
              style={styles.storyNumberBadge}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={styles.storyNumberText}>
                📖 Story {index < 9 ? `0${index + 1}` : index + 1}
              </Text>
            </LinearGradient>

            <View
              style={[
                styles.storyTagBadge,
                {
                  backgroundColor: (story.color || '#E11D48') + '15',
                  borderColor: (story.color || '#E11D48') + '40',
                },
              ]}
            >
              <Text
                style={[styles.storyTagText, { color: story.color || '#BE123C' }]}
                numberOfLines={1}
              >
                ✨ {story.category || 'Moral Story'}
              </Text>
            </View>
          </View>

          {/* Card Cover Illustration (Exact Image from Website/Admin Panel) */}
          <View style={styles.cardImageContainer}>
            <StoryImage
              uri={resolvedImageUrl}
              style={styles.cardImage}
              borderRadius={18}
              resizeMode="cover"
            />
            <View style={styles.cardImageOverlay}>
              <View style={styles.cardImageBookIcon}>
                <Icon name="book" size={16} color="#FFFFFF" />
              </View>
            </View>
          </View>

          {/* Story Titles & Synopsis */}
          <View style={styles.storyCardContent}>
            <Text style={styles.storyEnTitle} numberOfLines={1}>
              {cardTitle}
            </Text>
            {lang === 'en' && story.titleHi ? (
              <Text
                style={[styles.storyHindiTitle, { color: story.color || '#BE123C' }]}
                numberOfLines={1}
              >
                {story.titleHi}
              </Text>
            ) : null}
            <Text style={styles.storyDescriptionText} numberOfLines={2}>
              {cardDescription}
            </Text>
          </View>

          {/* Divider */}
          <View
            style={[
              styles.cardDivider,
              { backgroundColor: (story.color || '#E11D48') + '22' },
            ]}
          />

          {/* Card Bottom Row: Metadata & Read Action */}
          <View style={styles.cardBottomRow}>
            <View style={styles.cardFeaturesRow}>
              <View style={styles.featurePill}>
                <Text style={styles.featurePillEmoji}>🎈</Text>
                <Text style={styles.featurePillText}>{story.age_group || levelLabel}</Text>
              </View>
              <View style={styles.featurePill}>
                <Icon name="time-outline" size={12} color="#BE123C" />
                <Text style={styles.featurePillText}>{formattedReadTime}</Text>
              </View>
            </View>

            {/* Read Story Action Button */}
            <View style={styles.readBtnTouch}>
              <LinearGradient
                colors={['#FB7185', '#E11D48']}
                style={styles.openBookBtn}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Text style={styles.openBookText}>
                  {lang === 'en' ? 'Read 📖✨' : 'पढ़ें 📖✨'}
                </Text>
              </LinearGradient>
            </View>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
});

// ============================================================
// MAIN LKG STORIES SCREEN
// ============================================================
export default function LkgStoriesScreen({ navigation, route }) {
  const { width: winWidth, height: winHeight } = useWindowDimensions();
  const { topInset, statusBarHeight, bottomInset, isTablet, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const contentMaxWidth = Math.min(winWidth, 820);
  const isTwoCol = isTablet || winWidth >= 600;
  const storyCardWidth = isTwoCol ? Math.floor((contentMaxWidth - 32 - 16) / 2) : undefined;
  // Class-specific initial instantaneous load (defaults to LKG; reusable via route.params)
  const STORY_CLASS_KEY = route?.params?.classKey || 'LKG';
  const levelLabel = route?.params?.levelLabel || 'LKG';
  const headerTitle = route?.params?.headerTitle || '📖 LKG Stories';
  const progressClassKey = STORY_CLASS_KEY.toLowerCase().replace(/\s+/g, '');
  const initialStories = storyService.getInitialStories(STORY_CLASS_KEY);
  const [stories, setStories] = useState(initialStories);
  const [loading, setLoading] = useState(initialStories.length === 0);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  // Active story for Reader Modal
  const [activeStory, setActiveStory] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  // Reader Settings
  const [lang, setLang] = useState('en'); // 'en' | 'hi'
  const [fontSizeKey, setFontSizeKey] = useState('md'); // sm, md, lg, xl
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [likedMap, setLikedMap] = useState({});
  const [imageErrorInModal, setImageErrorInModal] = useState(false);

  // Fetch / Sync with Backend (Admin Panel as single source of truth)
  const loadStoriesFromBackend = useCallback(async (isPullRefresh = false) => {
    try {
      if (isPullRefresh) {
        setRefreshing(true);
      } else {
        setStories((current) => {
          if (!current || current.length === 0) {
            setLoading(true);
          }
          return current;
        });
      }
      setError(null);

      const data = await storyService.fetchStories({
        classKey: STORY_CLASS_KEY,
        forceRefresh: true,
      });
      const cleanData = Array.isArray(data)
        ? data.filter((s) => !storyService.isDummyWithoutImage(s))
        : [];
      setStories(cleanData);
    } catch (err) {
      console.warn('⚠️ Error fetching stories from backend:', err?.message || err);
      setStories((current) => {
        if (!current || current.length === 0) {
          const fallbackClean = storyService.getInitialStories(STORY_CLASS_KEY);
          if (fallbackClean.length === 0) {
            setError('Could not load stories. Please check your internet connection and try again.');
          }
          return fallbackClean;
        }
        return current;
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Listen to background cache updates for this class only
  useEffect(() => {
    const unsub = storyService.subscribeToStories?.((updated, updatedClassKey) => {
      if (
        Array.isArray(updated) &&
        (!updatedClassKey || updatedClassKey === progressClassKey || updatedClassKey === 'all')
      ) {
        setStories(updated.filter((s) => !storyService.isDummyWithoutImage(s)));
      }
    });
    return () => {
      unsub && unsub();
    };
  }, [progressClassKey]);

  // Audio Narration Cleanup
  const stopAudio = useCallback(() => {
    SoundHelper.stop();
    setIsSpeaking(false);
  }, []);

  // Automatically refresh stories from backend when screen is focused (single source of truth)
  useFocusEffect(
    useCallback(() => {
      loadStoriesFromBackend(false);
      return () => {
        stopAudio();
      };
    }, [loadStoriesFromBackend, stopAudio])
  );

  const visibleStories = useMemo(() => {
    if (!Array.isArray(stories)) return [];
    return stories.filter((s) => !storyService.isDummyWithoutImage(s));
  }, [stories]);

  useEffect(() => {
    const unsub = navigation?.addListener?.('blur', () => {
      stopAudio();
    });
    return () => {
      unsub && unsub();
      stopAudio();
    };
  }, [navigation, stopAudio]);

  // Android Back Handler
  useEffect(() => {
    const onBack = () => {
      if (modalVisible) {
        stopAudio();
        setModalVisible(false);
        setActiveStory(null);
        return true;
      }
      return false;
    };
    const sub = BackHandler.addEventListener('hardwareBackPress', onBack);
    return () => sub.remove();
  }, [modalVisible, stopAudio]);

  // Open Story Modal
  const handleOpenStory = useCallback(
    (story) => {
      stopAudio();
      setImageErrorInModal(false);
      try {
        Vibration.vibrate(12);
      } catch (_) {}
      setActiveStory(story);
      setModalVisible(true);
      const storyTopicId = story?.id || story?._id || story?.title;
      if (storyTopicId) {
        classProgressService
          .completeTopic(progressClassKey, 'stories', String(storyTopicId))
          .catch(() => {});
      }

      setTimeout(() => {
        const title = lang === 'hi' ? (story.titleHi || story.title) : story.title;
        const intro = lang === 'hi' ? `${title}! आइए सुनते हैं!` : `${title}! Let us listen!`;
        SoundHelper.speak(intro);
      }, 120);
    },
    [lang, stopAudio, progressClassKey]
  );

  const handleCloseModal = useCallback(() => {
    stopAudio();
    setModalVisible(false);
    setActiveStory(null);
  }, [stopAudio]);

  // Active Story Derived Properties for Modal
  const activeTitle = useMemo(() => {
    if (!activeStory) return '';
    if (lang === 'hi' && activeStory.titleHi) return activeStory.titleHi;
    return activeStory.title || '';
  }, [activeStory, lang]);

  const activeDescription = useMemo(() => {
    if (!activeStory) return '';
    if (lang === 'hi' && activeStory.synopsisHi) return activeStory.synopsisHi;
    return activeStory.description || '';
  }, [activeStory, lang]);

  const activeParagraphs = useMemo(() => {
    if (!activeStory) return [];
    if (lang === 'hi') {
      if (Array.isArray(activeStory.paragraphsHi) && activeStory.paragraphsHi.length > 0) {
        return activeStory.paragraphsHi;
      }
      if (activeStory.storyHi) {
        return activeStory.storyHi.split(/\n\s*\n/).filter(Boolean);
      }
    }
    const raw = activeStory.story || activeStory.content || '';
    if (!raw) return [activeStory.description || 'Once upon a time...'];
    const parsed = formatStoryParagraphs(raw);
    return parsed.length > 0 ? parsed : [activeStory.description || 'Once upon a time...'];
  }, [activeStory, lang]);

  const activeMoral = useMemo(() => {
    if (!activeStory) return '';
    if (lang === 'hi' && activeStory.moralHi) return activeStory.moralHi;
    return activeStory.moral || 'Kindness, courage, and honesty always light the way.';
  }, [activeStory, lang]);

  const activeTheme = useMemo(() => {
    if (!activeStory) return '';
    if (lang === 'hi' && activeStory.themeHi) return activeStory.themeHi;
    return activeStory.themeEn || 'Kindness • Friendship • Gratitude • Humility';
  }, [activeStory, lang]);

  const activeModalImage = useMemo(() => {
    if (!activeStory) return '';
    if (imageErrorInModal) {
      return getCategoryFallbackImage(activeStory.category);
    }
    return getStoryImageUrl(activeStory, getCategoryFallbackImage(activeStory.category));
  }, [activeStory, imageErrorInModal]);

  // Audio Read Aloud (Full story narration in English or Hindi)
  const handleToggleVoice = useCallback(() => {
    if (!activeStory) return;
    try {
      Vibration.vibrate(10);
    } catch (_) {}

    if (isSpeaking) {
      stopAudio();
    } else {
      stopAudio();
      setIsSpeaking(true);

      const isHi = lang === 'hi';
      const speechLang = isHi ? 'hi-IN' : 'en-IN';
      const title = activeTitle || activeStory.title || '';
      const desc = activeDescription || activeStory.description || '';
      const storyText =
        activeParagraphs && activeParagraphs.length > 0
          ? activeParagraphs.join('. ')
          : desc;
      const moralText = activeMoral
        ? (isHi ? `कहानी की सीख: ${activeMoral}` : `Moral of the story: ${activeMoral}`)
        : '';

      const narrationText = [title, desc, storyText, moralText]
        .filter(Boolean)
        .join('. ');

      setTimeout(() => {
        SoundHelper.speak(narrationText, { language: speechLang }, () => {
          setIsSpeaking(false);
        });
      }, 70);
    }
  }, [activeStory, activeTitle, activeDescription, activeParagraphs, activeMoral, isSpeaking, lang, stopAudio]);

  // Switch Language
  const handleLanguageSwitch = useCallback(
    (newLang) => {
      if (newLang === lang) return;
      stopAudio();
      setLang(newLang);
    },
    [lang, stopAudio]
  );

  // Next / Previous Navigation inside Reader Modal
  const handlePrevStory = useCallback(() => {
    if (!activeStory || stories.length === 0) return;
    stopAudio();
    setImageErrorInModal(false);
    try {
      Vibration.vibrate(10);
    } catch (_) {}
    const currIdx = stories.findIndex((s) => s.id === activeStory.id);
    const prevIdx = (currIdx - 1 + stories.length) % stories.length;
    setActiveStory(stories[prevIdx]);
  }, [activeStory, stories, stopAudio]);

  const handleNextStory = useCallback(() => {
    if (!activeStory || stories.length === 0) return;
    stopAudio();
    setImageErrorInModal(false);
    try {
      Vibration.vibrate(10);
    } catch (_) {}
    const currIdx = stories.findIndex((s) => s.id === activeStory.id);
    const nextIdx = (currIdx + 1) % stories.length;
    setActiveStory(stories[nextIdx]);
  }, [activeStory, stories, stopAudio]);

  // Handle Like
  const handleLike = useCallback(() => {
    if (!activeStory) return;
    const sId = String(activeStory.id || activeStory.dbId);
    setLikedMap((prev) => ({
      ...prev,
      [sId]: !prev[sId],
    }));
  }, [activeStory]);

  // Handle Share
  const handleShare = useCallback(async () => {
    if (!activeStory) return;
    try {
      await Share.share({
        title: activeStory.title,
        message: `Read the story "${activeStory.title}" on KahaniLand!\n${activeStory.description}`,
      });
    } catch (_) {}
  }, [activeStory]);



  const activeLikesCount = useMemo(() => {
    if (!activeStory) return 12;
    const sId = String(activeStory.id || activeStory.dbId);
    const baseLikes = activeStory.likes || 12;
    return likedMap[sId] ? baseLikes + 1 : baseLikes;
  }, [activeStory, likedMap]);

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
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

      <ModernNurseryHeader
        title={headerTitle}
        subtitle={
          lang === 'en'
            ? 'Explore Magical Moral Stories & Audio Tales!'
            : 'जादुई नैतिक कहानियाँ और ऑडियो कथाएँ पढ़ें!'
        }
        levelLabel={levelLabel}
        onBack={() => {
          stopAudio();
          navigation.goBack();
        }}
        rightActions={
          <>
            <AnimatedPressable
              style={styles.headerActionPill}
              onPress={() => {
                try {
                  Vibration.vibrate(10);
                } catch (_) {}
                handleLanguageSwitch(lang === 'en' ? 'hi' : 'en');
              }}
              activeOpacity={0.8}
              accessibilityLabel="Toggle language"
            >
              <Text style={{ fontSize: 12 }}>🌐</Text>
              <Text style={styles.headerActionPillText}>{lang.toUpperCase()}</Text>
            </AnimatedPressable>
            <AnimatedPressable
              style={styles.headerActionPill}
              onPress={() => loadStoriesFromBackend(true)}
              activeOpacity={0.8}
              accessibilityLabel="Refresh stories"
            >
              <Icon name="refresh" size={15} color="#FFFFFF" />
              <Text style={styles.headerActionPillText}>Refresh</Text>
            </AnimatedPressable>
          </>
        }
        stats={[
          { icon: '📚', label: loading && stories.length === 0 ? 'Loading...' : `${visibleStories.length} Stories` },
          { icon: '🌐', label: lang === 'en' ? 'English' : 'हिंदी' },
          { icon: '🎧', label: 'Audio Ready' },
        ]}
      />

      {/* Kid-Friendly Story Wonderland Card */}
      <View style={{ paddingHorizontal: 16, maxWidth: 820, width: '100%', alignSelf: 'center' }}>
        <View style={styles.progressCard}>
          <View style={styles.progressTopRow}>
            <View style={styles.progressLabelWrap}>
              <Text style={styles.progressHeading}>
                {lang === 'en' ? '✨ Story Wonderland' : '✨ कहानियों की जादुई दुनिया'}
              </Text>
              <Text style={styles.progressSubheading}>
                {lang === 'en' ? 'Tap any story card to read & listen! 🎧' : 'किसी भी कहानी को पढ़ने के लिए टैप करें! 🎧'}
              </Text>
            </View>
            {visibleStories.length > 0 && (
              <TouchableOpacity
                onPress={() => {
                  const pick = visibleStories[Math.floor(Math.random() * visibleStories.length)];
                  if (pick) handleOpenStory(pick);
                }}
                activeOpacity={0.85}
                style={styles.surpriseMiniBtn}
              >
                <Text style={styles.surpriseMiniBtnText}>🎲 Surprise</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>

      {/* Main List of Stories */}
      <ScrollView
        style={styles.storiesScrollView}
        contentContainerStyle={[styles.scrollContent, { maxWidth: 820, width: '100%', alignSelf: 'center', paddingBottom: Math.max(bottomInset + 24, 36) }]}
        showsVerticalScrollIndicator={false}
        delaysContentTouches={false}
        canCancelContentTouches={true}
        keyboardShouldPersistTaps="always"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadStoriesFromBackend(true)}
            colors={['#E11D48']}
            tintColor="#E11D48"
          />
        }
      >
        {/* Section Header Row with Language Switcher */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionHeaderTitle}>
            {lang === 'en' ? 'Choose a Story to Read 📚' : 'कहानी चुनें और पढ़ें 📚'}
          </Text>
          <TouchableOpacity
            style={styles.langSwitchPill}
            onPress={() => {
              try {
                Vibration.vibrate(10);
              } catch (_) {}
              handleLanguageSwitch(lang === 'en' ? 'hi' : 'en');
            }}
            activeOpacity={0.8}
          >
            <View style={styles.langPillInner}>
              <Icon name="language" size={15} color="#E11D48" style={{ marginRight: 5 }} />
              <Text style={styles.langSwitchPillText}>
                {lang === 'en' ? 'हिंदी' : 'English'}
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* LOADING STATE */}
        {loading && stories.length === 0 && (
          <View style={styles.centerStateContainer}>
            <ActivityIndicator size="large" color="#E11D48" />
            <Text style={styles.loadingStateText}>
              {lang === 'en' ? 'Loading stories from KahaniLand...' : 'कहानियां लोड हो रही हैं...'}
            </Text>
          </View>
        )}

        {/* ERROR STATE */}
        {!loading && error && stories.length === 0 && (
          <MagicEmptyState
            emoji="😕"
            title={lang === 'en' ? 'Unable to Load Stories' : 'कहानियां लोड नहीं हो सकीं'}
            subtitle={error}
            actionLabel={lang === 'en' ? 'Retry' : 'पुनः प्रयास करें'}
            onAction={() => loadStoriesFromBackend(false)}
            accentColor="#E11D48"
            style={styles.centerStateContainer}
          />
        )}

        {/* EMPTY STATE */}
        {!loading && !error && visibleStories.length === 0 && (
          <MagicEmptyState
            emoji="📚"
            title={lang === 'en' ? 'No stories available' : 'कोई कहानी उपलब्ध नहीं है'}
            subtitle={
              lang === 'en'
                ? 'Stories will appear here once added to the library.'
                : 'लाइब्रेरी में कहानियां जोड़े जाने के बाद यहां दिखाई देंगी।'
            }
            actionLabel={lang === 'en' ? 'Refresh' : 'रिफ्रेश करें'}
            onAction={() => loadStoriesFromBackend(false)}
            accentColor="#E11D48"
            style={styles.centerStateContainer}
          />
        )}

        {/* Stories Cards Grid */}
        {!loading && visibleStories.length > 0 && (
          <View style={[styles.cardsGrid, isTwoCol && { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }]}>
            {visibleStories.map((story, index) => (
              <StoryCard
                key={story.id || index}
                story={story}
                index={index}
                lang={lang}
                onOpenStory={handleOpenStory}
                cardWidth={storyCardWidth}
                levelLabel={levelLabel}
              />
            ))}
          </View>
        )}

        <MascotFooterBanner
          prefix="Read "
          keyword="Stories"
          subtitle="with Joy!"
          rightEmoji="📖"
          style={{ marginTop: 14 }}
        />
      </ScrollView>

      {/* POPUP: COMPLETE STORY READER MODAL (Matching Frontend StoryDetail.jsx) */}
      <Modal
        visible={modalVisible && activeStory !== null}
        transparent
        animationType="fade"
        onRequestClose={handleCloseModal}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.storyPopupCard, { maxWidth: Math.min(winWidth - 16, 680), maxHeight: Math.round(winHeight * 0.92) }]}>
            {activeStory && (
              <>
                {/* Modal Top Action Bar */}
                <LinearGradient
                  colors={['#FB7185', '#E11D48']}
                  style={styles.popupHeader}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <TouchableOpacity
                    onPress={handleCloseModal}
                    style={styles.popupCloseBtn}
                    activeOpacity={0.7}
                  >
                    <Icon name="close" size={24} color="#FFFFFF" />
                  </TouchableOpacity>

                  <View style={styles.popupHeaderCenter}>
                    <Text style={styles.popupHeaderTitle} numberOfLines={1}>
                      {activeTitle}
                    </Text>
                    <Text style={styles.popupHeaderSub} numberOfLines={1}>
                      {activeStory.category || 'Moral Story'}
                    </Text>
                  </View>

                  {/* Modal Language Switcher */}
                  <TouchableOpacity
                    style={styles.popupLangBtn}
                    onPress={() => {
                      try {
                        Vibration.vibrate(10);
                      } catch (_) {}
                      handleLanguageSwitch(lang === 'en' ? 'hi' : 'en');
                    }}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.popupLangBtnText}>
                      {lang === 'en' ? 'हिंदी' : 'English'}
                    </Text>
                  </TouchableOpacity>
                </LinearGradient>

                {/* Modal Content ScrollView */}
                <ScrollView
                  style={styles.popupScroll}
                  contentContainerStyle={styles.popupScrollContent}
                  showsVerticalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                  nestedScrollEnabled={true}
                >
                  {/* Story Artwork Frame (Exact Image from Website/Backend) */}
                  <View style={styles.modalImageWrapper}>
                    <StoryImage
                      uri={activeModalImage}
                      style={styles.modalCoverImage}
                      borderRadius={20}
                      resizeMode="cover"
                    />
                    {/* Floating Category Pill on Top Left */}
                    <View style={styles.modalCategoryPill}>
                      <Text style={styles.modalCategoryText}>
                        ⭐ {activeStory.category || 'Moral Story'}
                      </Text>
                    </View>

                    {/* Bottom Like & Share Strip */}
                    <View style={styles.modalImageBottomBar}>
                      <TouchableOpacity
                        style={[
                          styles.likeButton,
                          likedMap[String(activeStory.id || activeStory.dbId)] && styles.likeButtonActive,
                        ]}
                        onPress={handleLike}
                        activeOpacity={0.8}
                      >
                        <Icon
                          name={likedMap[String(activeStory.id || activeStory.dbId)] ? 'heart' : 'heart-outline'}
                          size={18}
                          color="#FFFFFF"
                        />
                        <Text style={styles.likeButtonText}>Like {activeLikesCount}</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.shareButton}
                        onPress={handleShare}
                        activeOpacity={0.8}
                      >
                        <Icon name="share-social-outline" size={17} color="#BE123C" />
                        <Text style={styles.shareButtonText}>Share</Text>
                      </TouchableOpacity>
                    </View>
                  </View>

                  {/* Metadata Bar (Matching Frontend Chips) */}
                  <View style={styles.metaChipsRow}>
                    <View style={styles.metaChip}>
                      <Icon name="eye-outline" size={13} color="#0284C7" />
                      <Text style={styles.metaChipText}>{activeStory.views || 140} Readers</Text>
                    </View>
                    <View style={[styles.metaChip, { backgroundColor: '#FEF3C7', borderColor: '#FDE68A' }]}>
                      <Icon name="time-outline" size={13} color="#D97706" />
                      <Text style={[styles.metaChipText, { color: '#B45309' }]}>
                        {activeStory.read_time || '5 Min'}
                      </Text>
                    </View>
                    <View style={[styles.metaChip, { backgroundColor: '#FCE7F3', borderColor: '#FBCFE8' }]}>
                      <Icon name="people-outline" size={13} color="#DB2777" />
                      <Text style={[styles.metaChipText, { color: '#BE185D' }]}>
                        {activeStory.age_group || levelLabel}
                      </Text>
                    </View>
                  </View>

                  {/* "About This Story" Box (Matching Frontend Website) */}
                  <View style={styles.aboutStoryBox}>
                    <View style={styles.boxHeaderRow}>
                      <View style={styles.boxHeaderBadge}>
                        <Text style={styles.boxHeaderBadgeText}>📖</Text>
                      </View>
                      <Text style={styles.boxHeaderTitle}>
                        {lang === 'hi' ? 'कहानी के बारे में' : 'About This Story'}
                      </Text>
                    </View>
                    <Text style={styles.boxBodyText}>{activeDescription}</Text>
                  </View>

                  {/* "Key Theme" Box (Matching Frontend Website) */}
                  <View style={styles.keyThemeBox}>
                    <View style={styles.boxHeaderRow}>
                      <View style={[styles.boxHeaderBadge, { backgroundColor: '#E11D48' }]}>
                        <Text style={styles.boxHeaderBadgeText}>🍃</Text>
                      </View>
                      <Text style={styles.boxHeaderTitle}>
                        {lang === 'hi' ? 'मुख्य सीख / विषय' : 'Key Theme'}
                      </Text>
                    </View>
                    <View style={styles.themePillWrapper}>
                      <Text style={styles.themePillText}>⭐ {activeTheme}</Text>
                    </View>
                  </View>

                  {/* Reading Sanctuary: Audio Narration & Font Size Controls */}
                  <View style={styles.readingSanctuaryHeader}>
                    <View style={styles.sanctuaryTitleCol}>
                      <Text style={styles.sanctuaryTitle}>{activeTitle}</Text>
                      <Text style={styles.sanctuarySubtitle}>
                        {lang === 'hi' ? 'पूरी कहानी पढ़ें 🪄' : 'Read the whole story 🪄'}
                      </Text>
                    </View>

                    {/* Audio Listen Aloud Bar */}
                    <TouchableOpacity
                      style={styles.audioNarrateBtn}
                      onPress={handleToggleVoice}
                      activeOpacity={0.8}
                    >
                      <LinearGradient
                        colors={isSpeaking ? ['#EF4444', '#DC2626'] : ['#FB7185', '#E11D48']}
                        style={styles.audioNarrateGrad}
                      >
                        <Icon
                          name={isSpeaking ? 'stop' : 'volume-high'}
                          size={18}
                          color="#FFFFFF"
                          style={{ marginRight: 6 }}
                        />
                        <Text style={styles.audioNarrateText}>
                          {isSpeaking
                            ? (lang === 'hi' ? 'रोकें ⏹️' : 'Stop Narration ⏹️')
                            : (lang === 'hi' ? 'कहानी सुनें 🎧' : 'Listen Story 🎧')}
                        </Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  </View>

                  {/* Font Size Selector (Matching Frontend Website) */}
                  <View style={styles.fontSizeSelectorRow}>
                    <Text style={styles.fontSizeLabel}>TEXT SIZE:</Text>
                    {['sm', 'md', 'lg', 'xl'].map((sizeKey) => (
                      <TouchableOpacity
                        key={sizeKey}
                        style={[
                          styles.fontSizeBtn,
                          fontSizeKey === sizeKey && styles.fontSizeBtnActive,
                        ]}
                        onPress={() => setFontSizeKey(sizeKey)}
                        activeOpacity={0.7}
                      >
                        <Text
                          style={[
                            styles.fontSizeBtnText,
                            fontSizeKey === sizeKey && styles.fontSizeBtnTextActive,
                          ]}
                        >
                          {sizeKey.toUpperCase()}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  {/* Story Text Paragraphs with Drop-Cap Styling */}
                  <View style={styles.storyParagraphContainer}>
                    {activeParagraphs.map((para, idx) => (
                      <View key={idx} style={styles.paraBox}>
                        <Text
                          style={[
                            styles.paraText,
                            FONT_PRESETS[fontSizeKey],
                          ]}
                        >
                          {idx === 0 && para.length > 0 && (
                            <Text
                              style={[
                                styles.dropCapText,
                                { color: activeStory.color || '#E11D48' },
                              ]}
                            >
                              {para.charAt(0)}{' '}
                            </Text>
                          )}
                          {idx === 0 ? para.slice(1) : para}
                        </Text>
                      </View>
                    ))}
                  </View>

                  {/* "Secret Wisdom / Moral of the Story" Box (Matching Frontend Website) */}
                  <View style={styles.moralBox}>
                    <View style={styles.moralHeaderRow}>
                      <Text style={styles.moralEmoji}>🌟</Text>
                      <Text style={styles.moralTitle}>
                        {lang === 'hi'
                          ? 'कहानी की सीख (Moral of the Story)'
                          : 'Secret Wisdom / Moral of the Story'}
                      </Text>
                    </View>
                    <Text style={styles.moralText}>"{activeMoral}"</Text>
                  </View>

                  {/* Celebration Card */}
                  <View style={styles.celebrationBox}>
                    <Text style={styles.celebrationEmoji}>🎉🏆✨</Text>
                    <Text style={styles.celebrationTitle}>
                      {lang === 'hi' ? '🎉 कहानी पूरी हो गई!' : '🎉 Story Completed!'}
                    </Text>
                    <Text style={styles.celebrationSubtitle}>
                      {lang === 'hi'
                        ? 'शानदार! आपने पूरी कहानी समाप्त कर ली।'
                        : 'Wonderful! You finished the entire story.'}
                    </Text>
                  </View>

                  {/* Navigation Buttons: Previous / Next */}
                  <View style={styles.popupBtnRow}>
                    <TouchableOpacity
                      style={styles.popupNavBtn}
                      onPress={handlePrevStory}
                      activeOpacity={0.8}
                    >
                      <LinearGradient
                        colors={['#0284C7', '#0369A1']}
                        style={styles.popupNavGrad}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                      >
                        <Icon name="arrow-back" size={18} color="#FFFFFF" />
                        <Text style={styles.popupNavText}>
                          {lang === 'en' ? 'Previous' : 'पिछली'}
                        </Text>
                      </LinearGradient>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.popupNavBtn}
                      onPress={handleNextStory}
                      activeOpacity={0.8}
                    >
                      <LinearGradient
                        colors={['#FB7185', '#E11D48']}
                        style={styles.popupNavGrad}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                      >
                        <Text style={styles.popupNavText}>
                          {lang === 'en' ? 'Next' : 'अगली'}
                        </Text>
                        <Icon name="arrow-forward" size={18} color="#FFFFFF" />
                      </LinearGradient>
                    </TouchableOpacity>
                  </View>

                  {/* Close Modal Button */}
                  <TouchableOpacity
                    style={styles.popupDoneBtn}
                    onPress={handleCloseModal}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.popupDoneText}>
                      {lang === 'en' ? 'Close ✕' : 'बंद करें ✕'}
                    </Text>
                  </TouchableOpacity>
                </ScrollView>
              </>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// ============================================================
// STYLES
// ============================================================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ECE4FF',
  },

  // LKG Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  headerBackBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 8,
  },
  headerTitle: {
    fontSize: 19,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  headerSub: {
    fontSize: 12,
    color: '#FFE4E6',
    fontWeight: '600',
  },
  headerRightBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.4)',
  },
  headerRightBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },

  // Fixed Welcome Banner
  headerActionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    gap: 4,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.42)',
  },
  headerActionPillText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  progressCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginTop: 10,
    marginBottom: 4,
    borderWidth: 1.5,
    borderColor: '#DDD6FE',
    elevation: 4,
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  progressTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  progressLabelWrap: {
    flex: 1,
  },
  progressHeading: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#1E293B',
  },
  progressSubheading: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
    fontWeight: '600',
  },
  surpriseMiniBtn: {
    backgroundColor: '#F5F3FF',
    borderWidth: 1.5,
    borderColor: '#C4B5FD',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
  },
  surpriseMiniBtnText: {
    color: '#6D28D9',
    fontSize: 11.5,
    fontWeight: '900',
  },
  fixedBannerContainer: {
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 4,
    backgroundColor: '#F8FAFC',
  },
  welcomeBanner: {
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 13,
    elevation: 4,
    shadowColor: '#E11D48',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.22,
    shadowRadius: 6,
  },
  bannerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bannerTextCol: {
    flex: 1,
    paddingRight: 10,
  },
  bannerTag: {
    fontSize: 10.5,
    fontWeight: '900',
    color: '#FFE4E6',
    letterSpacing: 0.8,
  },
  bannerTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FFFFFF',
    marginTop: 2,
  },
  bannerSub: {
    fontSize: 12.5,
    color: '#FFF1F2',
    marginTop: 2,
    fontWeight: '600',
  },
  bannerImage: {
    width: 68,
    height: 68,
  },

  // Main Scrollable Area
  storiesScrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 14,
    paddingTop: 8,
    paddingBottom: 40,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    marginTop: 4,
  },
  sectionHeaderTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: '#1E293B',
  },
  langSwitchPill: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#FECDD3',
    elevation: 2,
    shadowColor: '#E11D48',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
  },
  langPillInner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  langSwitchPillText: {
    color: '#BE123C',
    fontSize: 13,
    fontWeight: '800',
  },

  // Stories Grid
  cardsGrid: {
    gap: 14,
  },
  storyCardWrapper: {
    width: '100%',
  },
  storyCardContainer: {
    borderRadius: 24,
    borderWidth: 1.8,
    elevation: 4,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.16,
    shadowRadius: 8,
    backgroundColor: '#FFFFFF',
  },
  storyCardInner: {
    borderRadius: 22,
    padding: 14,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  storyNumberBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4.5,
    borderRadius: 12,
  },
  storyNumberText: {
    fontSize: 11.5,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  storyTagBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
  },
  storyTagText: {
    fontSize: 11.5,
    fontWeight: '800',
  },

  // Card Image Frame
  cardImageContainer: {
    width: '100%',
    height: 185,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: '#F1F5F9',
    position: 'relative',
    marginBottom: 12,
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  cardImageOverlay: {
    position: 'absolute',
    bottom: 8,
    right: 8,
  },
  cardImageBookIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(225, 29, 72, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Hardware accelerated StoryImage fallback styles
  storyImageWrapper: {
    width: '100%',
    height: '100%',
    overflow: 'hidden',
    backgroundColor: '#F1F5F9',
    position: 'relative',
  },
  storyImageWebView: {
    width: '100%',
    height: '100%',
    backgroundColor: 'transparent',
  },
  storyImagePlaceholderBox: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
  },
  storyImageFallbackBox: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
  },
  storyImageFallbackImg: {
    width: '100%',
    height: '100%',
  },

  // Card Content
  storyCardContent: {
    marginBottom: 10,
  },
  storyEnTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#0F172A',
    marginBottom: 2,
  },
  storyHindiTitle: {
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 6,
  },
  storyDescriptionText: {
    fontSize: 13,
    color: '#475569',
    lineHeight: 19,
    fontWeight: '500',
  },
  cardDivider: {
    height: 1,
    width: '100%',
    marginBottom: 10,
  },
  cardBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardFeaturesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  featurePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF1F2',
    paddingHorizontal: 9,
    paddingVertical: 4.5,
    borderRadius: 10,
    gap: 4,
    borderWidth: 1,
    borderColor: '#FFE4E6',
  },
  featurePillEmoji: {
    fontSize: 11,
  },
  featurePillText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#9F1239',
  },
  readBtnTouch: {
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#E11D48',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  openBookBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // ==========================================
  // FULL STORY READER POPUP MODAL STYLES
  // ==========================================
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
    justifyContent: 'flex-end',
  },
  storyPopupCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    maxHeight: '92%',
    height: '92%',
    overflow: 'hidden',
  },
  popupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  popupCloseBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  popupHeaderCenter: {
    flex: 1,
    marginHorizontal: 10,
    alignItems: 'center',
  },
  popupHeaderTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  popupHeaderSub: {
    fontSize: 12,
    color: '#FFE4E6',
    fontWeight: '600',
  },
  popupLangBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.4)',
  },
  popupLangBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '800',
  },

  popupScroll: {
    flex: 1,
  },
  popupScrollContent: {
    padding: 16,
    paddingBottom: 40,
  },

  // Modal Image Frame
  modalImageWrapper: {
    width: '100%',
    height: 230,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#000000',
    position: 'relative',
    marginBottom: 12,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },
  modalCoverImage: {
    width: '100%',
    height: '100%',
  },
  modalCategoryPill: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    paddingHorizontal: 10,
    paddingVertical: 4.5,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  modalCategoryText: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '800',
  },
  modalImageBottomBar: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    right: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  likeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 4,
  },
  likeButtonActive: {
    backgroundColor: 'rgba(225, 29, 72, 0.9)',
    borderColor: '#FECDD3',
  },
  likeButtonText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '800',
  },
  shareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF1F2',
    borderWidth: 1,
    borderColor: '#FECDD3',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 4,
  },
  shareButtonText: {
    color: '#9F1239',
    fontSize: 12.5,
    fontWeight: '800',
  },

  // Meta Chips
  metaChipsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F9FF',
    borderWidth: 1,
    borderColor: '#BAE6FD',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 5,
    gap: 5,
  },
  metaChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0369A1',
  },

  // About Box & Key Theme Box
  aboutStoryBox: {
    backgroundColor: '#FFF1F2',
    borderWidth: 1.5,
    borderColor: '#FECDD3',
    borderRadius: 20,
    padding: 14,
    marginBottom: 12,
  },
  keyThemeBox: {
    backgroundColor: '#FFF5F5',
    borderWidth: 1.5,
    borderColor: '#FDA4AF',
    borderRadius: 20,
    padding: 14,
    marginBottom: 16,
  },
  boxHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  boxHeaderBadge: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#E11D48',
    justifyContent: 'center',
    alignItems: 'center',
  },
  boxHeaderBadgeText: {
    fontSize: 13,
  },
  boxHeaderTitle: {
    fontSize: 15,
    fontWeight: '900',
    color: '#881337',
  },
  boxBodyText: {
    fontSize: 13.5,
    lineHeight: 20,
    color: '#4C0519',
    fontWeight: '500',
  },
  themePillWrapper: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#FECDD3',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  themePillText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#9F1239',
  },

  // Reading Sanctuary & Audio Controls
  readingSanctuaryHeader: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    padding: 14,
    marginBottom: 14,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  sanctuaryTitleCol: {
    marginBottom: 10,
  },
  sanctuaryTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#0F172A',
  },
  sanctuarySubtitle: {
    fontSize: 12.5,
    color: '#64748B',
    marginTop: 2,
    fontWeight: '600',
  },
  audioNarrateBtn: {
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#E11D48',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  audioNarrateGrad: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  audioNarrateText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
  },

  // Font Size Selector
  fontSizeSelectorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    padding: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  fontSizeLabel: {
    fontSize: 11,
    fontWeight: '900',
    color: '#64748B',
    marginLeft: 6,
    letterSpacing: 0.5,
  },
  fontSizeBtn: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 10,
  },
  fontSizeBtnActive: {
    backgroundColor: '#E11D48',
  },
  fontSizeBtnText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#64748B',
  },
  fontSizeBtnTextActive: {
    color: '#FFFFFF',
    fontWeight: '900',
  },

  // Paragraphs
  storyParagraphContainer: {
    marginBottom: 16,
  },
  paraBox: {
    marginBottom: 14,
  },
  paraText: {
    color: '#1E293B',
    fontWeight: '400',
    letterSpacing: 0.2,
  },
  dropCapText: {
    fontSize: 34,
    fontWeight: '900',
    lineHeight: 38,
  },

  // Moral Box
  moralBox: {
    backgroundColor: '#FFFBEB',
    borderWidth: 2,
    borderColor: '#FCD34D',
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#F59E0B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  moralHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  moralEmoji: {
    fontSize: 18,
  },
  moralTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: '#92400E',
    letterSpacing: 0.3,
  },
  moralText: {
    fontSize: 15,
    lineHeight: 23,
    fontWeight: '800',
    color: '#78350F',
    fontStyle: 'italic',
  },

  // Celebration Box
  celebrationBox: {
    backgroundColor: '#FFF1F2',
    borderWidth: 1,
    borderColor: '#FECDD3',
    borderRadius: 20,
    padding: 16,
    alignItems: 'center',
    marginBottom: 18,
  },
  celebrationEmoji: {
    fontSize: 28,
    marginBottom: 4,
  },
  celebrationTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#881337',
  },
  celebrationSubtitle: {
    fontSize: 13,
    color: '#9F1239',
    fontWeight: '600',
    marginTop: 2,
  },

  // Modal Bottom Navigation Buttons
  popupBtnRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  popupNavBtn: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 2,
  },
  popupNavGrad: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 11,
    gap: 6,
  },
  popupNavText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
  },
  popupDoneBtn: {
    backgroundColor: '#F1F5F9',
    borderRadius: 16,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  popupDoneText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#475569',
  },
  centerStateContainer: {
    paddingVertical: 50,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stateIconCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  stateTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1E293B',
    textAlign: 'center',
    marginBottom: 8,
  },
  stateSub: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
    paddingHorizontal: 12,
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
  },
  retryBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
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
