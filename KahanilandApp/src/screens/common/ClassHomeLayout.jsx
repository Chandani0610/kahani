// src/screens/common/ClassHomeLayout.jsx

import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  Easing,
  Vibration,
  Image,
  TextInput,
  useWindowDimensions,
  Platform,
  StatusBar,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import Ionicons from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import Svg, {
  Path,
  Circle,
  Polygon,
  Rect,
  Defs,
  LinearGradient as SvgLinearGradient,
  Stop,
} from 'react-native-svg';
import Orientation from 'react-native-orientation-locker';
import SoundHelper from '../../utils/SoundHelper';
import { useScreenInsets } from '../../hooks/useScreenInsets';
import { USE_NATIVE_DRIVER, useReducedMotion } from '../../components/AnimatedUI';
import classProgressService from '../../services/classProgressService';
import sessionService from '../../services/sessionService';
import NotificationModal from './NotificationModal';
import AnimatedHeroStage from './AnimatedHeroStage';

// ============================================================
// SHARED REDESIGNED ASSETS
// ============================================================
const LOGO_IMAGE = require('../../assets/images/kahaniland.png');
const ART_ABC_IMG = require('../../assets/redesign/nursery_art_abc.png');
const ART_123_IMG = require('../../assets/redesign/nursery_art_123.png');
const ART_COLORS_IMG = require('../../assets/redesign/nursery_art_colors.png');
const ART_SHAPES_IMG = require('../../assets/redesign/nursery_art_shapes.png');

const readingCardImg = require('../../assets/images/classes/class2.png');
const storiesCardImg = require('../../assets/images/classes/stories.png');
const rhymesCardImg = require('../../assets/images/classes/rhymes.png');
const quizCardImg = require('../../assets/images/classes/quiz.png');
const gamesCardImg = require('../../assets/images/classes/Games.png');
const drawingCardImg = require('../../assets/images/classes/colours.png');

const BOTTOM_NAV_ICONS = {
  Home: require('../../assets/icons/home.png'),
  Games: require('../../assets/icons/game.png'),
  Videos: require('../../assets/icons/video1.png'),
  Subscription: require('../../assets/icons/sub.png'),
  Profile: require('../../assets/icons/profile.png'),
};

const BOTTOM_TABS = [
  { id: 'Home', label: 'Home' },
  { id: 'Games', label: 'Games' },
  { id: 'Videos', label: 'Videos' },
  { id: 'Subscription', label: 'Subscription' },
  { id: 'Profile', label: 'Profile' },
];

// ============================================================
// CRISP VECTOR ICONS
// ============================================================
const TargetBullseyeSvg = ({ size = 32 }) => (
  <Svg width={size} height={size} viewBox="0 0 36 36">
    <Circle cx="18" cy="18" r="16" fill="#EF4444" />
    <Circle cx="18" cy="18" r="11.5" fill="#FFFFFF" />
    <Circle cx="18" cy="18" r="7" fill="#EF4444" />
    <Circle cx="18" cy="18" r="3" fill="#FFFFFF" />
    <Path d="M18 18 L29 7" stroke="#94A3B8" strokeWidth="2.4" strokeLinecap="round" />
    <Polygon points="29,7 24,7 29,12" fill="#38BDF8" />
  </Svg>
);

const GoldenGoalStarSvg = ({ size = 40 }) => (
  <Svg width={size} height={size} viewBox="0 0 44 44">
    <Defs>
      <SvgLinearGradient id="starGrad" x1="0" y1="0" x2="0" y2="1">
        <Stop offset="0%" stopColor="#FFE55C" />
        <Stop offset="100%" stopColor="#F59E0B" />
      </SvgLinearGradient>
    </Defs>
    <Path
      d="M22 4 L27.2 14.8 L39 16.4 L30.4 24.7 L32.5 36.4 L22 30.8 L11.5 36.4 L13.6 24.7 L5 16.4 L16.8 14.8 Z"
      fill="url(#starGrad)"
      stroke="#FEF08A"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <Path d="M7 9 L8 11.5 L10.5 12.5 L8 13.5 L7 16 L6 13.5 L3.5 12.5 L6 11.5 Z" fill="#FDE047" />
    <Path d="M36 30 L36.8 32 L38.8 32.8 L36.8 33.6 L36 35.6 L35.2 33.6 L33.2 32.8 L35.2 32 Z" fill="#FEF08A" />
  </Svg>
);

const CornerStarSvg = ({ size = 12 }) => (
  <Svg width={size} height={size} viewBox="0 0 16 16">
    <Path
      d="M8 1 L10.1 5.4 L15 6.1 L11.5 9.5 L12.3 14.4 L8 12.1 L3.7 14.4 L4.5 9.5 L1 6.1 L5.9 5.4 Z"
      fill="#FACC15"
    />
  </Svg>
);

const SparkleBadgeSvg = ({ size = 14 }) => (
  <Svg width={size} height={size} viewBox="0 0 16 16">
    <Path
      d="M8 1 L9.8 6.2 L15 8 L9.8 9.8 L8 15 L6.2 9.8 L1 8 L6.2 6.2 Z"
      fill="#FFFFFF"
    />
  </Svg>
);

const BooksStatSvg = ({ size = 28 }) => (
  <Svg width={size} height={size} viewBox="0 0 32 32">
    <Rect x="5" y="18" width="22" height="6" rx="2" fill="#3B82F6" />
    <Rect x="7" y="19.5" width="16" height="2" rx="1" fill="#BFDBFE" />
    <Rect x="6" y="12" width="20" height="6" rx="2" fill="#10B981" />
    <Rect x="8" y="13.5" width="14" height="2" rx="1" fill="#A7F3D0" />
    <Rect x="4" y="6" width="21" height="6" rx="2" fill="#EF4444" />
    <Rect x="6" y="7.5" width="15" height="2" rx="1" fill="#FECACA" />
  </Svg>
);

const StarStatSvg = ({ size = 28 }) => (
  <Svg width={size} height={size} viewBox="0 0 32 32">
    <Path
      d="M16 4 L19.6 11.6 L28 12.8 L21.9 18.7 L23.4 27 L16 23 L8.6 27 L10.1 18.7 L4 12.8 L12.4 11.6 Z"
      fill="#FBBF24"
      stroke="#F59E0B"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
    <Circle cx="5" cy="7" r="1.4" fill="#FDE047" />
    <Circle cx="27" cy="23" r="1.4" fill="#FBBF24" />
  </Svg>
);

const TrophyStatSvg = ({ size = 28 }) => (
  <Svg width={size} height={size} viewBox="0 0 32 32">
    <Path d="M9 7 H23 V14 C23 18.2 19.8 21 16 21 C12.2 21 9 18.2 9 14 Z" fill="#FBBF24" />
    <Path d="M9 9 H6 C5 9 5 14 8.5 14.5" fill="none" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
    <Path d="M23 9 H26 C27 9 27 14 23.5 14.5" fill="none" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
    <Rect x="14" y="21" width="4" height="4" fill="#F59E0B" />
    <Rect x="10" y="25" width="12" height="3" rx="1.5" fill="#D97706" />
  </Svg>
);

// ============================================================
// SUBJECT ARTWORK
// ============================================================
const SubjectArtwork = React.memo(({ subject }) => {
  const artKey = subject.artType;

  switch (artKey) {
    case 'abc':
      return (
        <Image source={ART_ABC_IMG} style={styles.featuredArtImage} resizeMode="contain" fadeDuration={0} />
      );
    case '123':
      return (
        <Image source={ART_123_IMG} style={styles.featuredArtImage} resizeMode="contain" fadeDuration={0} />
      );
    case 'colors':
      return (
        <Image source={ART_COLORS_IMG} style={styles.featuredArtImageWide} resizeMode="contain" fadeDuration={0} />
      );
    case 'shapes':
      return (
        <Image source={ART_SHAPES_IMG} style={styles.featuredArtImageWide} resizeMode="contain" fadeDuration={0} />
      );
    case 'drawing':
      return (
        <Image source={drawingCardImg} style={styles.secondaryArtImage} resizeMode="contain" fadeDuration={0} />
      );
    case 'stories':
      return (
        <Image source={storiesCardImg} style={styles.secondaryArtImage} resizeMode="contain" fadeDuration={0} />
      );
    case 'rhymes':
      return (
        <Image source={rhymesCardImg} style={styles.secondaryArtImage} resizeMode="contain" fadeDuration={0} />
      );
    case 'reading':
      return (
        <Image source={readingCardImg} style={styles.secondaryArtImage} resizeMode="contain" fadeDuration={0} />
      );
    case 'games':
      return (
        <Image source={gamesCardImg} style={styles.secondaryArtImage} resizeMode="contain" fadeDuration={0} />
      );
    case 'quiz':
      return (
        <Image source={quizCardImg} style={styles.secondaryArtImage} resizeMode="contain" fadeDuration={0} />
      );
    case 'phonics':
      return (
        <View style={styles.emojiArtRow}>
          <Text style={styles.artApple}>🍎</Text>
          <View style={styles.phonicsBlock}>
            <Text style={styles.phonicsBlockText}>A</Text>
          </View>
        </View>
      );
    case 'writing':
      return (
        <View style={styles.emojiArtRow}>
          <View style={styles.writingPad}>
            <Text style={styles.writingPadText}>A</Text>
          </View>
          <Text style={styles.artPencil}>✏️</Text>
          <Text style={styles.artBee}>🐝</Text>
        </View>
      );
    case 'math_equation': {
      const midVal = subject.mathMid !== undefined ? subject.mathMid : '3';
      return (
        <View style={styles.emojiArtRow}>
          <Text style={styles.mathLeftText}>{subject.mathLeft || '2'}</Text>
          <Text style={styles.mathOpText}>{subject.mathOp || '+'}</Text>
          {midVal ? <Text style={styles.mathMidText}>{midVal}</Text> : null}
          {subject.mathRight ? (
            <>
              <Text style={styles.mathEqText}>=</Text>
              <Text style={styles.mathRightText}>{subject.mathRight}</Text>
            </>
          ) : null}
        </View>
      );
    }
    case 'hindi':
      return (
        <View style={styles.hindiArtCol}>
          <View style={styles.emojiArtRow}>
            <Text style={styles.hindiLetterA}>अ</Text>
            <Text style={styles.hindiLetterAa}>आ</Text>
            <Text style={styles.hindiLetterI}>इ</Text>
          </View>
        </View>
      );
    case 'science':
      return (
        <View style={styles.emojiArtRow}>
          <Text style={styles.artEmojiBig}>🔬</Text>
          <Text style={styles.artEmojiMid}>🌱</Text>
        </View>
      );
    case 'social':
      return (
        <View style={styles.emojiArtRow}>
          <Text style={styles.artEmojiBig}>🌍</Text>
          <Text style={styles.artEmojiMid}>🗺️</Text>
        </View>
      );
    case 'computer':
      return (
        <View style={styles.emojiArtRow}>
          <Text style={styles.artEmojiBig}>💻</Text>
          <Text style={styles.artEmojiMid}>🖱️</Text>
        </View>
      );
    case 'bodyparts':
      return (
        <View style={styles.emojiArtRow}>
          <Text style={styles.artEmojiBig}>🧍</Text>
          <Text style={styles.artEmojiMid}>👀</Text>
        </View>
      );
    case 'animals':
      return (
        <View style={styles.emojiArtRow}>
          <Text style={styles.artEmojiBig}>🦁</Text>
          <Text style={styles.artEmojiMid}>🐘</Text>
        </View>
      );
    case 'birds':
      return (
        <View style={styles.emojiArtRow}>
          <Text style={styles.artEmojiBig}>🦜</Text>
          <Text style={styles.artEmojiMid}>🦚</Text>
        </View>
      );
    case 'fruits':
      return (
        <View style={styles.emojiArtRow}>
          <Text style={styles.artEmojiBig}>🍎</Text>
          <Text style={styles.artEmojiMid}>🍓</Text>
        </View>
      );
    case 'vegetables':
      return (
        <View style={styles.emojiArtRow}>
          <Text style={styles.artEmojiBig}>🥕</Text>
          <Text style={styles.artEmojiMid}>🥦</Text>
        </View>
      );
    case 'family':
      return (
        <View style={styles.emojiArtRow}>
          <Text style={styles.artEmojiSolo}>👨‍👩‍👧‍👦</Text>
        </View>
      );
    default:
      return (
        <View style={styles.emojiArtRow}>
          <Text style={styles.artEmojiSolo}>{subject.emoji || '📚'}</Text>
        </View>
      );
  }
});

// ============================================================
// SUBJECT CARD
// ============================================================
const SubjectCard = React.memo(({
  subject,
  index,
  classKey,
  cardScaleAnim,
  navigateToSubject,
  isLandscape,
  progressData,
}) => {
  const reducedMotion = useReducedMotion();
  const enterAnim = useRef(new Animated.Value(reducedMotion ? 1 : 0)).current;

  const sKey = classProgressService.normalizeSubjectKey(subject.screen || subject.name);
  const totalTopics =
    progressData?.totalCount ||
    classProgressService.getTotalTopicsCount(classKey, sKey) ||
    subject.lessons ||
    10;
  const completedTopicsCount = Array.isArray(progressData?.completedTopics)
    ? progressData.completedTopics.length
    : 0;
  const rawDone = progressData?.doneCount != null ? progressData.doneCount : completedTopicsCount;
  const isFullyCompleted = Boolean(
    (totalTopics > 0 && rawDone >= totalTopics) ||
    (progressData?.completed && (progressData?.doneCount != null || sKey === 'quiz' || completedTopicsCount >= totalTopics))
  );
  const doneTopicsCount = isFullyCompleted ? totalTopics : Math.min(rawDone, totalTopics);
  const progressPercent = totalTopics > 0
    ? Math.min(100, Math.round((doneTopicsCount / totalTopics) * 100))
    : (isFullyCompleted ? 100 : 0);

  useEffect(() => {
    if (reducedMotion) {
      enterAnim.setValue(1);
      return;
    }

    const anim = Animated.timing(enterAnim, {
      toValue: 1,
      duration: 170,
      delay: Math.min(index * 16, 90),
      easing: Easing.out(Easing.cubic),
      useNativeDriver: USE_NATIVE_DRIVER,
    });
    anim.start();

    return () => {
      anim.stop();
    };
  }, [enterAnim, index, reducedMotion]);

  const handlePressIn = useCallback(() => {
    if (reducedMotion || !cardScaleAnim) return;
    Animated.timing(cardScaleAnim, {
      toValue: 0.95,
      duration: 50,
      useNativeDriver: USE_NATIVE_DRIVER,
    }).start();
  }, [cardScaleAnim, reducedMotion]);

  const handlePressOut = useCallback(() => {
    if (reducedMotion || !cardScaleAnim) return;
    Animated.timing(cardScaleAnim, {
      toValue: 1,
      duration: 80,
      useNativeDriver: USE_NATIVE_DRIVER,
    }).start();
  }, [cardScaleAnim, reducedMotion]);

  const handlePress = useCallback(() => {
    navigateToSubject(subject.screen, subject.params);
  }, [subject.screen, subject.params, navigateToSubject]);

  const finalScale = cardScaleAnim || 1;
  const enterY = enterAnim.interpolate({ inputRange: [0, 1], outputRange: [8, 0] });

  return (
    <View style={[styles.cardWrapper, isLandscape && styles.cardWrapperLandscape]}>
      <TouchableOpacity
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={0.75}
        delayPressIn={0}
        delayPressOut={0}
        hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
        pressRetentionOffset={{ top: 36, bottom: 36, left: 36, right: 36 }}
        style={styles.cardTouchable}
        accessible
        accessibilityRole="button"
        accessibilityLabel={`${subject.name}, ${subject.tagline}`}
      >
        <Animated.View
          style={[
            styles.cardOuter,
            {
              opacity: enterAnim,
              transform: [
                { translateY: reducedMotion ? 0 : enterY },
                { scale: finalScale },
              ],
            },
          ]}
        >
          <LinearGradient
            colors={subject.cardGradient || ['#FFF8FA', '#FFF0F5']}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={[
              styles.cardFace,
              isFullyCompleted && styles.cardFaceCompleted,
            ]}
          >
            {/* Top Artwork Area with Corner Stars */}
            <View style={styles.cardTopPart}>
              <View style={styles.cardCornerStars} pointerEvents="none">
                <CornerStarSvg size={11} />
                {isFullyCompleted ? (
                  <View style={styles.completedPillMini}>
                    <Icon name="check-circle" size={11} color="#10B981" />
                    <Text style={styles.completedPillMiniText}>Completed</Text>
                  </View>
                ) : (
                  <CornerStarSvg size={11} />
                )}
              </View>
              <View style={styles.artContainer}>
                <SubjectArtwork subject={subject} />
              </View>
            </View>

            {/* White Inner Content Panel */}
            <View style={styles.cardBottomPart}>
              <Text style={styles.subjectName} numberOfLines={1}>
                {subject.name}
              </Text>
              <Text style={styles.subjectTagline} numberOfLines={1}>
                {subject.tagline}
              </Text>

              {/* Progress Info */}
              <View style={styles.cardProgressWrap}>
                <View style={styles.cardProgressInfo}>
                  <Text
                    style={styles.cardProgressLabel}
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    minimumFontScale={0.75}
                  >
                    {`${doneTopicsCount}/${totalTopics} Completed`}
                  </Text>
                  <Text style={[styles.cardProgressPercent, isFullyCompleted && styles.cardProgressPercentCompleted]}>
                    {progressPercent}%
                  </Text>
                </View>
                <View style={styles.cardProgressBarTrack}>
                  <View
                    style={[
                      styles.cardProgressBarFill,
                      isFullyCompleted && styles.cardProgressBarFillCompleted,
                      {
                        width: `${Math.max(doneTopicsCount > 0 ? 6 : 0, progressPercent)}%`,
                      },
                    ]}
                  />
                </View>
              </View>

              {/* Purple Pill Action Button */}
              <LinearGradient
                colors={isFullyCompleted ? ['#10B981', '#059669'] : ['#8B5CF6', '#6D28D9']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.learnButton}
              >
                <Text style={styles.learnButtonText} numberOfLines={1}>
                  {isFullyCompleted ? 'Review ✨' : 'Play & Learn ✨'}
                </Text>
                <View style={styles.arrowBadge}>
                  <Icon name={isFullyCompleted ? 'check' : 'arrow-forward'} size={12} color="#FFFFFF" />
                </View>
              </LinearGradient>
            </View>
          </LinearGradient>
        </Animated.View>
      </TouchableOpacity>
    </View>
  );
});

// ============================================================
// BOTTOM NAVIGATION BAR
// ============================================================
const ClassBottomNav = React.memo(({ bottomInset, onTabPress }) => {
  const navPaddingBottom = Math.max(bottomInset, Platform.OS === 'ios' ? 16 : 8);

  return (
    <View style={[styles.bottomNavWrapper, { paddingBottom: navPaddingBottom }]}>
      <View style={styles.bottomNavRow}>
        {BOTTOM_TABS.map((tab) => {
          const isActive = tab.id === 'Home';
          return (
            <TouchableOpacity
              key={tab.id}
              onPress={() => onTabPress(tab.id)}
              activeOpacity={0.8}
              style={styles.bottomNavItem}
              accessible
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
              accessibilityLabel={tab.label}
            >
              <View style={[styles.bottomNavIconCircle, isActive && styles.bottomNavIconCircleActive]}>
                <Image
                  source={BOTTOM_NAV_ICONS[tab.id]}
                  style={[
                    styles.bottomNavIconImage,
                    tab.id === 'Subscription' && styles.bottomNavSubIconImage,
                    isActive && styles.bottomNavIconImageActive,
                  ]}
                  resizeMode="contain"
                  fadeDuration={0}
                />
              </View>
              <Text
                style={[styles.bottomNavLabel, isActive && styles.bottomNavLabelActive]}
                numberOfLines={1}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
});

// ============================================================
// MAIN REUSABLE CLASS HOME LAYOUT
// ============================================================
const ClassHomeLayout = ({
  classKey,
  classTitle,
  heroTagline = 'Learn • Play • Grow 💜',
  subjects = [],
  activitiesStatValue = '100+',
  quizzesStatValue = '50',
  progressMode = 'standard', // 'early' for nursery/lkg/ukg, 'standard' for class1..class5
  fallbackRoute = 'Main',
  searchPlaceholder = 'Search subjects & activities...',
}) => {
  const { statusBarHeight, insets, bottom: bottomInset } = useScreenInsets();
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  const navigation = useNavigation();
  const scrollViewRef = useRef(null);

  const headerTopPadding = Math.max(
    statusBarHeight || insets?.top || (Platform.OS === 'android' ? StatusBar.currentHeight || 24 : 24),
    18
  ) + 6;

  // User & Modal states
  const [currentUser, setCurrentUser] = useState(() => sessionService.getCurrentUser());
  const [notificationCount, setNotificationCount] = useState(3);
  const [notificationModalVisible, setNotificationModalVisible] = useState(false);
  const [notifMounted, setNotifMounted] = useState(false);

  // Search & Scroll states
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activitiesOffsetY, setActivitiesOffsetY] = useState(0);

  // Progress state
  const [completedSubjects, setCompletedSubjects] = useState({});

  const cardScaleAnims = useRef(subjects.map(() => new Animated.Value(1)));
  if (cardScaleAnims.current.length !== subjects.length) {
    cardScaleAnims.current = subjects.map(() => new Animated.Value(1));
  }

  const [isScreenFocused, setIsScreenFocused] = useState(true);
  const isNavigatingRef = useRef(false);

  useEffect(() => {
    const unsubscribe = sessionService.subscribe((user) => {
      setCurrentUser(user);
    });
    return unsubscribe;
  }, []);

  const loadProgress = useCallback(async () => {
    try {
      const data = progressMode === 'early'
        ? await classProgressService.getEarlyClassProgress(classKey)
        : await classProgressService.getClassProgress(classKey);
      if (data?.completedSubjects) {
        setCompletedSubjects(data.completedSubjects);
      }
    } catch (_) {}
  }, [classKey, progressMode]);

  useEffect(() => {
    loadProgress();
    const unsub = classProgressService.subscribe((payload) => {
      if (!payload?.classKey || payload.classKey === classKey) {
        loadProgress();
      }
    });
    return unsub;
  }, [loadProgress, classKey]);

  useEffect(() => {
    if (Orientation && typeof Orientation.lockToPortrait === 'function') {
      try {
        Orientation.lockToPortrait();
      } catch (error) {
        console.warn('Orientation lock failed:', error);
      }
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      isNavigatingRef.current = false;
      setIsScreenFocused(true);
      loadProgress();
      if (cardScaleAnims.current) {
        cardScaleAnims.current.forEach((anim) => {
          if (anim) {
            anim.stopAnimation();
            anim.setValue(1);
          }
        });
      }
      return () => {
        isNavigatingRef.current = false;
        setIsScreenFocused(false);
        try {
          SoundHelper.stop();
        } catch (_) {}
      };
    }, [loadProgress])
  );

  // Friendly greeting name
  const greetingName = useMemo(() => {
    const rawName = currentUser?.name;
    if (!rawName || rawName === 'Guest Explorer') return 'Explorer';
    const trimmed = String(rawName).trim();
    if (trimmed.length <= 12) return trimmed;
    return trimmed.split(/\s+/)[0];
  }, [currentUser]);

  // Daily goal progress computation across class subjects
  const { completedLessonsCount, dailyGoalPercent } = useMemo(() => {
    let completedCount = 0;
    let totalRatioSum = 0;

    subjects.forEach((sub) => {
      const sKey = classProgressService.normalizeSubjectKey(sub.screen || sub.name);
      const p = completedSubjects[sKey];
      const total = p?.totalCount || classProgressService.getTotalTopicsCount(classKey, sKey) || sub.lessons || 10;
      const topicsDone = Array.isArray(p?.completedTopics) ? p.completedTopics.length : 0;
      const done = p?.doneCount != null ? p.doneCount : topicsDone;
      const isDone = Boolean(
        (total > 0 && done >= total) ||
        (p?.completed && (p?.doneCount != null || sKey === 'quiz' || topicsDone >= total))
      );
      if (isDone) {
        completedCount += 1;
        totalRatioSum += 1;
      } else if (total > 0 && done > 0) {
        totalRatioSum += Math.min(1, done / total);
      }
    });

    const pct = subjects.length > 0
      ? Math.min(100, Math.round((totalRatioSum / subjects.length) * 100))
      : 0;

    return {
      completedLessonsCount: completedCount,
      dailyGoalPercent: pct,
    };
  }, [completedSubjects, subjects, classKey]);

  const filteredSubjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return subjects;
    return subjects.filter((s) =>
      s.name.toLowerCase().includes(q) ||
      (s.tagline || '').toLowerCase().includes(q) ||
      (s.description || '').toLowerCase().includes(q)
    );
  }, [subjects, searchQuery]);

  // Navigation handlers
  const navigateToSubject = useCallback((screenName, params) => {
    if (isNavigatingRef.current) return;
    isNavigatingRef.current = true;
    setTimeout(() => {
      isNavigatingRef.current = false;
    }, 350);

    const targetScreen = (screenName === 'NurseryNumber' || screenName === 'NurseryNumbers')
      ? 'NurseryNumbers'
      : screenName;

    try {
      SoundHelper.stop();
    } catch (_) {}

    try {
      if (params && typeof params === 'object') {
        navigation.navigate(targetScreen, params);
      } else {
        navigation.navigate(targetScreen);
      }
    } catch (err) {
      console.warn('Navigation error:', err);
      try {
        navigation.navigate(fallbackRoute);
      } catch (_) {}
    }

    requestAnimationFrame(() => {
      try {
        Vibration.vibrate(8);
      } catch (_) {}
    });
  }, [navigation, fallbackRoute]);

  const handleBackPress = useCallback(() => {
    isNavigatingRef.current = false;
    try {
      SoundHelper.stop();
    } catch (_) {}
    try {
      Vibration.vibrate(10);
    } catch (_) {}
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate(fallbackRoute);
    }
  }, [navigation, fallbackRoute]);

  const handleOpenNotifications = useCallback(() => {
    setNotifMounted(true);
    setNotificationModalVisible(true);
  }, []);

  const handleCloseNotifications = useCallback(() => {
    setNotificationModalVisible(false);
  }, []);

  const handleToggleSearch = useCallback(() => {
    setSearchOpen((prev) => {
      if (prev) setSearchQuery('');
      return !prev;
    });
  }, []);

  const handleSeeAllPress = useCallback(() => {
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollTo({
        y: Math.max(0, activitiesOffsetY + 210),
        animated: true,
      });
    }
  }, [activitiesOffsetY]);

  const handleBottomTabPress = useCallback((tabId) => {
    try {
      Vibration.vibrate(8);
    } catch (_) {}

    const navMap = {
      Home: 'Main',
      Videos: 'VideoScreen',
      Games: 'GameScreen',
      Subscription: 'MySubscriptions',
      Profile: 'UserProfile',
    };
    const target = navMap[tabId];
    if (target) {
      try {
        navigation.navigate(target);
      } catch (_) {}
    }
  }, [navigation]);

  const heroStageWidth = isLandscape
    ? Math.min(width * 0.28, 220)
    : Math.min(width * 0.49, 206);

  const bottomNavTotalHeight = 64 + Math.max(bottomInset, Platform.OS === 'ios' ? 16 : 8);

  return (
    <LinearGradient
      colors={['#ECE4FF', '#F3EEFF', '#EDE6FF']}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={styles.safeArea}
    >
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />

      {/* Soft Ambient Pastel Clouds Behind Hero */}
      <View style={styles.ambientCloudTopRight} pointerEvents="none" />
      <View style={styles.ambientCloudTopLeft} pointerEvents="none" />

      {/* Main Scrollable Content (Single ScrollView) */}
      <ScrollView
        ref={scrollViewRef}
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: headerTopPadding,
            paddingBottom: bottomNavTotalHeight + 18,
          },
        ]}
        delaysContentTouches={false}
        canCancelContentTouches={false}
        keyboardShouldPersistTaps="handled"
        removeClippedSubviews={false}
        overScrollMode="never"
        scrollEventThrottle={16}
      >
        {/* TOP BAR */}
        <View style={styles.topHeaderRow}>
          <View style={styles.topHeaderLeft}>
            <TouchableOpacity
              onPress={handleBackPress}
              activeOpacity={0.85}
              style={styles.headerCircleBtn}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessible
              accessibilityRole="button"
              accessibilityLabel="Go back"
            >
              <Icon name="arrow-back" size={22} color="#5B21B6" />
            </TouchableOpacity>

            <Image
              source={LOGO_IMAGE}
              style={styles.brandLogo}
              resizeMode="contain"
              fadeDuration={0}
            />
          </View>

          <View style={styles.topHeaderRight}>
            <TouchableOpacity
              onPress={handleOpenNotifications}
              activeOpacity={0.85}
              style={styles.headerCircleBtn}
              accessible
              accessibilityRole="button"
              accessibilityLabel="Notifications"
            >
              <Ionicons name="notifications" size={21} color="#7C3AED" />
              {notificationCount > 0 && (
                <View style={styles.notifBadge}>
                  <Text style={styles.notifBadgeText}>
                    {notificationCount > 99 ? '99+' : notificationCount}
                  </Text>
                </View>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleToggleSearch}
              activeOpacity={0.85}
              style={styles.searchCircleBtnWrap}
              accessible
              accessibilityRole="button"
              accessibilityLabel="Search activities"
            >
              <LinearGradient
                colors={['#8B5CF6', '#6D28D9']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.searchCircleBtn}
              >
                <Ionicons name={searchOpen ? 'close' : 'search'} size={20} color="#FFFFFF" />
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>

        {/* OPTIONAL SEARCH BAR */}
        {searchOpen && (
          <View style={styles.searchBarContainer}>
            <Ionicons name="search" size={18} color="#7C3AED" style={styles.searchInputIcon} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder={searchPlaceholder}
              placeholderTextColor="#94A3B8"
              style={styles.searchInput}
              autoFocus
              returnKeyType="search"
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Ionicons name="close-circle" size={18} color="#94A3B8" />
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* HERO GREETING SECTION */}
        <View style={[styles.heroSection, isLandscape && styles.heroSectionLandscape]}>
          <View style={styles.heroLeftCol}>
            <View style={styles.greetingPill}>
              <Text style={styles.greetingPillText} numberOfLines={1}>
                {`Hi, ${greetingName}! 👋`}
              </Text>
            </View>

            <Text style={styles.welcomeTitle}>Welcome to</Text>
            <Text style={styles.classTitle} numberOfLines={1} adjustsFontSizeToFit>
              {classTitle}
            </Text>
            <Text style={styles.heroTagline}>{heroTagline}</Text>
          </View>

          <View style={styles.heroRightCol}>
            <AnimatedHeroStage
              classKey={classKey}
              classTitle={classTitle}
              greetingName={greetingName}
              stageWidth={heroStageWidth}
              isFocused={isScreenFocused}
            />
          </View>
        </View>

        {/* DAILY GOAL BANNER CARD */}
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => navigation.navigate('ProgressReport')}
          style={styles.dailyGoalWrapper}
          accessible
          accessibilityRole="button"
          accessibilityLabel="Daily Goal progress"
        >
          <LinearGradient
            colors={['#A46EFF', '#8243F5', '#6D28D9']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.dailyGoalCard}
          >
            <View style={styles.dailyGoalTopRow}>
              <View style={styles.dailyGoalTargetCircle}>
                <TargetBullseyeSvg size={24} />
              </View>

              <View style={styles.dailyGoalTextCol}>
                <Text style={styles.dailyGoalTitle}>Daily Goal</Text>
                <Text style={styles.dailyGoalSubtitle} numberOfLines={1}>
                  Keep it up! You're doing great.
                </Text>
              </View>

              <GoldenGoalStarSvg size={28} />
            </View>

            <View style={styles.dailyGoalBottomRow}>
              <View style={styles.dailyGoalTrack}>
                <View
                  style={[
                    styles.dailyGoalFill,
                    { width: `${Math.max(dailyGoalPercent > 0 ? 8 : 0, dailyGoalPercent)}%` },
                  ]}
                />
              </View>

              <View style={styles.dailyGoalCountPill}>
                <Text style={styles.dailyGoalCountText}>
                  {`${completedLessonsCount} / ${subjects.length} Lessons`}
                </Text>
              </View>
            </View>
          </LinearGradient>
        </TouchableOpacity>

        {/* STATS SUMMARY CARD (WHITE 3-COLUMN BAR) */}
        <View style={styles.statsCard}>
          <View style={styles.statColumn}>
            <BooksStatSvg size={24} />
            <View style={styles.statTextGroup}>
              <Text style={styles.statValue} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>
                {`${subjects.length}`}
              </Text>
              <Text style={styles.statLabel} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>
                Subjects
              </Text>
            </View>
          </View>

          <View style={styles.statDivider} />

          <View style={styles.statColumn}>
            <StarStatSvg size={24} />
            <View style={styles.statTextGroup}>
              <Text style={styles.statValue} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>
                {activitiesStatValue}
              </Text>
              <Text style={styles.statLabel} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>
                Activities
              </Text>
            </View>
          </View>

          <View style={styles.statDivider} />

          <View style={styles.statColumn}>
            <TrophyStatSvg size={24} />
            <View style={styles.statTextGroup}>
              <Text style={styles.statValue} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>
                {quizzesStatValue}
              </Text>
              <Text style={styles.statLabel} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>
                Quizzes
              </Text>
            </View>
          </View>
        </View>

        {/* FUN LEARNING ACTIVITIES HEADER */}
        <View
          style={styles.activitiesHeaderRow}
          onLayout={(e) => setActivitiesOffsetY(e.nativeEvent.layout.y)}
        >
          <View style={styles.activitiesTitleRow}>
            <LinearGradient
              colors={['#8B5CF6', '#6D28D9']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.activitiesSparkleCircle}
            >
              <SparkleBadgeSvg size={14} />
            </LinearGradient>
            <Text style={styles.activitiesTitle} numberOfLines={1}>
              Fun Learning Activities
            </Text>
          </View>

          <TouchableOpacity
            onPress={handleSeeAllPress}
            activeOpacity={0.85}
            style={styles.seeAllPill}
            accessible
            accessibilityRole="button"
            accessibilityLabel="See all activities"
          >
            <Text style={styles.seeAllText}>See all</Text>
            <Icon name="chevron-right" size={16} color="#5B21B6" />
          </TouchableOpacity>
        </View>

        {/* 2-COLUMN ACTIVITIES GRID */}
        {filteredSubjects.length === 0 ? (
          <View style={styles.emptySearchCard}>
            <Text style={styles.emptySearchEmoji}>🔍</Text>
            <Text style={styles.emptySearchTitle}>No activity matched "{searchQuery}"</Text>
            <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.emptyResetBtn}>
              <Text style={styles.emptyResetBtnText}>Show All Activities</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.subjectsGrid}>
            {filteredSubjects.map((subject, index) => {
              const sKey = classProgressService.normalizeSubjectKey(subject.screen || subject.name);
              const originalIdx = subjects.findIndex((s) => s.id === subject.id);
              return (
                <SubjectCard
                  key={subject.id}
                  subject={subject}
                  index={index}
                  classKey={classKey}
                  cardScaleAnim={
                    cardScaleAnims.current && originalIdx >= 0
                      ? cardScaleAnims.current[originalIdx]
                      : null
                  }
                  navigateToSubject={navigateToSubject}
                  isLandscape={isLandscape}
                  progressData={completedSubjects[sKey]}
                />
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* BOTTOM NAVIGATION BAR */}
      <ClassBottomNav bottomInset={bottomInset} onTabPress={handleBottomTabPress} />

      {/* LAZY-MOUNTED MODALS */}
      {notifMounted && (
        <NotificationModal
          visible={notificationModalVisible}
          onClose={handleCloseNotifications}
          topOffset={headerTopPadding - 10}
          onUnreadCountChange={setNotificationCount}
        />
      )}
    </LinearGradient>
  );
};

// ============================================================
// STYLES
// ============================================================
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#EFE9FF',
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
  },

  // Top Header
  topHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  topHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  topHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerCircleBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 4,
    position: 'relative',
  },
  brandLogo: {
    width: 72,
    height: 52,
  },
  notifBadge: {
    position: 'absolute',
    top: -3,
    right: -3,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#EF4444',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  notifBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
  searchCircleBtnWrap: {
    borderRadius: 21,
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
    shadowRadius: 8,
    elevation: 5,
  },
  searchCircleBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Search Bar
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === 'ios' ? 10 : 4,
    marginBottom: 10,
    borderWidth: 1.5,
    borderColor: '#DDD6FE',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  searchInputIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 13.5,
    color: '#1E1B4B',
    fontWeight: '600',
  },

  // Hero Greeting Section
  heroSection: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginTop: 2,
    marginBottom: -4,
    zIndex: 2,
  },
  heroSectionLandscape: {
    paddingHorizontal: 16,
  },
  heroLeftCol: {
    flex: 1,
    paddingBottom: 14,
    paddingRight: 4,
  },
  greetingPill: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 18,
    marginBottom: 8,
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  greetingPillText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#5B21B6',
  },
  welcomeTitle: {
    fontSize: 21,
    fontWeight: '600',
    color: '#1E1B4B',
    lineHeight: 25,
  },
  classTitle: {
    fontSize: 38,
    fontWeight: '900',
    color: '#6D28D9',
    lineHeight: 42,
    letterSpacing: -0.6,
  },
  heroTagline: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#7C6FA6',
    marginTop: 3,
  },
  heroRightCol: {
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
    marginRight: -4,
  },

  // Daily Goal Banner
  dailyGoalWrapper: {
    borderRadius: 18,
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.22,
    shadowRadius: 10,
    elevation: 7,
    marginBottom: 10,
    zIndex: 3,
  },
  dailyGoalCard: {
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.32)',
  },
  dailyGoalTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dailyGoalTargetCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.20)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.28)',
  },
  dailyGoalTextCol: {
    flex: 1,
    marginHorizontal: 10,
  },
  dailyGoalTitle: {
    fontSize: 15.5,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.2,
    lineHeight: 19,
  },
  dailyGoalSubtitle: {
    fontSize: 11,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.92)',
    marginTop: 1,
  },
  dailyGoalBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 7,
    gap: 8,
  },
  dailyGoalTrack: {
    flex: 1,
    height: 7,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.28)',
    overflow: 'hidden',
  },
  dailyGoalFill: {
    height: '100%',
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
  },
  dailyGoalCountPill: {
    backgroundColor: 'rgba(255, 255, 255, 0.24)',
    paddingHorizontal: 10,
    paddingVertical: 2.5,
    borderRadius: 12,
  },
  dailyGoalCountText: {
    color: '#FFFFFF',
    fontSize: 10.5,
    fontWeight: '700',
  },

  // White Stats Card
  statsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingVertical: 12,
    paddingHorizontal: 8,
    marginBottom: 16,
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
  },
  statColumn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  statTextGroup: {
    marginLeft: 6,
    flexShrink: 1,
    alignItems: 'flex-start',
  },
  statValue: {
    fontSize: 17,
    fontWeight: Platform.OS === 'android' ? 'bold' : '800',
    color: '#5B21B6',
    lineHeight: 20,
  },
  statLabel: {
    fontSize: 10.5,
    fontWeight: '600',
    color: '#64748B',
    lineHeight: 13,
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: '#EDE9FE',
  },

  // Section Header
  activitiesHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  activitiesTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
  },
  activitiesSparkleCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  activitiesTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#1E1B4B',
    flexShrink: 1,
  },
  seeAllPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E9D5FF',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  seeAllText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#5B21B6',
    marginRight: 2,
  },

  // 2-Column Activity Grid
  subjectsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  cardWrapper: {
    width: '48.2%',
    marginBottom: 14,
  },
  cardWrapperLandscape: {
    width: '31.8%',
    marginBottom: 14,
  },
  cardTouchable: {
    borderRadius: 20,
  },
  cardOuter: {
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.11,
    shadowRadius: 10,
    elevation: 5,
  },
  cardFace: {
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    overflow: 'hidden',
    justifyContent: 'space-between',
  },
  cardFaceCompleted: {
    borderColor: '#10B981',
  },
  cardTopPart: {
    paddingTop: 10,
    paddingBottom: 6,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
    height: 92,
    position: 'relative',
  },
  cardCornerStars: {
    position: 'absolute',
    top: 8,
    left: 10,
    right: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 2,
  },
  completedPillMini: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    gap: 3,
  },
  completedPillMiniText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#059669',
  },
  artContainer: {
    width: '100%',
    height: 74,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featuredArtImage: {
    width: 112,
    height: 70,
  },
  featuredArtImageWide: {
    width: 126,
    height: 66,
  },
  secondaryArtImage: {
    width: 78,
    height: 70,
  },
  emojiArtRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  artEmojiSolo: {
    fontSize: 44,
  },
  artEmojiBig: {
    fontSize: 38,
  },
  artEmojiMid: {
    fontSize: 30,
    marginLeft: 4,
  },
  artApple: {
    fontSize: 38,
    marginRight: 6,
  },
  phonicsBlock: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#C4B5FD',
    alignItems: 'center',
    justifyContent: 'center',
  },
  phonicsBlockText: {
    fontSize: 22,
    fontWeight: '900',
    color: '#7C3AED',
  },
  writingPad: {
    width: 38,
    height: 44,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#93C5FD',
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  writingPadText: {
    fontSize: 22,
    fontWeight: '900',
    color: '#0284C7',
  },
  artPencil: {
    fontSize: 26,
    marginLeft: 4,
  },
  artBee: {
    fontSize: 18,
    marginLeft: 2,
  },
  mathLeftText: {
    fontSize: 28,
    fontWeight: '900',
    color: '#EF4444',
  },
  mathOpText: {
    fontSize: 24,
    fontWeight: '900',
    color: '#F59E0B',
    marginHorizontal: 3,
  },
  mathMidText: {
    fontSize: 28,
    fontWeight: '900',
    color: '#10B981',
  },
  mathEqText: {
    fontSize: 22,
    fontWeight: '900',
    color: '#64748B',
    marginHorizontal: 3,
  },
  mathRightText: {
    fontSize: 28,
    fontWeight: '900',
    color: '#3B82F6',
  },
  hindiArtCol: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  hindiLetterA: {
    fontSize: 32,
    fontWeight: '900',
    color: '#EC4899',
  },
  hindiLetterAa: {
    fontSize: 32,
    fontWeight: '900',
    color: '#8B5CF6',
    marginHorizontal: 4,
  },
  hindiLetterI: {
    fontSize: 32,
    fontWeight: '900',
    color: '#0EA5E9',
  },

  // White Inner Panel inside Card
  cardBottomPart: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    marginHorizontal: 7,
    marginBottom: 7,
    paddingHorizontal: 10,
    paddingTop: 9,
    paddingBottom: 9,
  },
  subjectName: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1E1B4B',
    marginBottom: 2,
  },
  subjectTagline: {
    fontSize: 10.5,
    fontWeight: '500',
    color: '#64748B',
    marginBottom: 8,
  },
  cardProgressWrap: {
    width: '100%',
    marginBottom: 9,
  },
  cardProgressInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  cardProgressLabel: {
    fontSize: 9.5,
    fontWeight: '600',
    color: '#64748B',
    flex: 1,
  },
  cardProgressPercent: {
    fontSize: 10,
    fontWeight: '800',
    color: '#6D28D9',
    marginLeft: 4,
  },
  cardProgressPercentCompleted: {
    color: '#10B981',
  },
  cardProgressBarTrack: {
    height: 4.5,
    backgroundColor: '#EDE9FE',
    borderRadius: 3,
    overflow: 'hidden',
  },
  cardProgressBarFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: '#7C3AED',
  },
  cardProgressBarFillCompleted: {
    backgroundColor: '#10B981',
  },
  learnButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 7,
    paddingLeft: 12,
    paddingRight: 7,
    borderRadius: 18,
    width: '100%',
  },
  learnButtonText: {
    fontSize: 11.5,
    color: '#FFFFFF',
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  arrowBadge: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.24)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Empty Search State
  emptySearchCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    marginTop: 8,
  },
  emptySearchEmoji: {
    fontSize: 34,
    marginBottom: 8,
  },
  emptySearchTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1E1B4B',
    marginBottom: 12,
    textAlign: 'center',
  },
  emptyResetBtn: {
    backgroundColor: '#7C3AED',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
  },
  emptyResetBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '700',
  },

  // White Bottom Navigation Bar
  bottomNavWrapper: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingTop: 8,
    shadowColor: '#4C1D95',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 16,
    borderTopWidth: 1,
    borderTopColor: '#F3EEFF',
  },
  bottomNavRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 6,
  },
  bottomNavItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomNavIconCircle: {
    width: 44,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  bottomNavIconCircleActive: {
    backgroundColor: '#EDE9FE',
  },
  bottomNavIconImage: {
    width: 30,
    height: 30,
    borderRadius: 7,
  },
  bottomNavSubIconImage: {
    width: 32,
    height: 32,
  },
  bottomNavIconImageActive: {
    transform: [{ scale: 1.06 }],
  },
  bottomNavLabel: {
    fontSize: 10.5,
    fontWeight: '600',
    color: '#94A3B8',
  },
  bottomNavLabelActive: {
    color: '#6D28D9',
    fontWeight: '800',
  },
});

export default ClassHomeLayout;
