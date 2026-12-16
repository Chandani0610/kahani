// ============================================================
// ========== HOME SCREEN - LAVENDER MAGICAL DESIGN ===========
// ============================================================
import React, {
  useState,
  useRef,
  useCallback,
  useEffect,
  useMemo,
  memo,
} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
  TouchableOpacity,
  Vibration,
  StatusBar,
  Image,
  TextInput,
  Alert,
  Animated,
  Easing,
  Platform,
  AppState,
  useWindowDimensions,
} from 'react-native';
import Svg, {
  Path,
  Circle,
  Polygon,
  Defs,
  LinearGradient as SvgLinearGradient,
  Stop,
} from 'react-native-svg';
import LinearGradient from 'react-native-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import Orientation from 'react-native-orientation-locker';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Icon from 'react-native-vector-icons/MaterialIcons';

// ============================================================
// ========== COMMON COMPONENTS & SERVICES ====================
// ============================================================
import BottomNavBar from '../common/BottomNavBar';
import HamburgerMenu from '../common/HamburgerMenu';
import NotificationModal from '../common/NotificationModal';
import ProfileMenuModal from '../common/ProfileMenuModal';
import AboutScreen from '../about/AboutScreen';
import { FullscreenVideoPlayer, getVideoYouTubeId } from '../common/TrainVideo';
import sessionService from '../../services/sessionService';
import videoService, { OFFICIAL_CHANNEL_VIDEO_IDS } from '../../services/videoService';
import { resolveImageUrl } from '../../config/env';
import { useScreenInsets } from '../../hooks/useScreenInsets';
import { useReducedMotion } from '../../components/AnimatedUI';

// ============================================================
// ========== ASSETS ==========================================
// ============================================================
const LOGO_IMAGE = require('../../assets/images/kahaniland.png');
const HERO_GIRL_IMG = require('../../assets/redesign/hero_girl_wave.png');

const CLASS_CARDS = [
  {
    id: '1',
    key: 'nursery',
    name: 'Nursery',
    bgColor: '#FDE047',
    pillColor: '#FEF9C3',
    image: require('../../assets/images/nursery.png'),
  },
  {
    id: '2',
    key: 'lkg',
    name: 'LKG',
    bgColor: '#7DD3FC',
    pillColor: '#E0F2FE',
    image: require('../../assets/images/classes/class2.png'),
  },
  {
    id: '3',
    key: 'ukg',
    name: 'UKG',
    bgColor: '#F9A8D4',
    pillColor: '#FCE7F3',
    image: require('../../assets/images/classes/class1.png'),
  },
  {
    id: '4',
    key: 'class1',
    name: 'Class 1',
    bgColor: '#C4B5FD',
    pillColor: '#EDE9FE',
    image: require('../../assets/images/classes/class5.png'),
  },
  {
    id: '5',
    key: 'class2',
    name: 'Class 2',
    bgColor: '#6EE7B7',
    pillColor: '#D1FAE5',
    image: require('../../assets/images/classes/class3.png'),
  },
  {
    id: '6',
    key: 'class3',
    name: 'Class 3',
    bgColor: '#FDBA74',
    pillColor: '#FFEDD5',
    image: require('../../assets/images/classes/class4.png'),
  },
  {
    id: '7',
    key: 'class4',
    name: 'Class 4',
    bgColor: '#93C5FD',
    pillColor: '#DBEAFE',
    image: require('../../assets/redesign/hero_class4_fox.png'),
  },
  {
    id: '8',
    key: 'class5',
    name: 'Class 5',
    bgColor: '#FDA4AF',
    pillColor: '#FFE4E6',
    image: require('../../assets/redesign/hero_class5_lion.png'),
  },
];

const CLASS_NAV_MAP = {
  '1': { screen: 'NurseryHome', label: 'Nursery' },
  '2': { screen: 'LkgHome', label: 'LKG' },
  '3': { screen: 'UkgHome', label: 'UKG' },
  '4': { screen: 'Class1Home', label: 'Class 1' },
  '5': { screen: 'Class2Home', label: 'Class 2' },
  '6': { screen: 'Class3Home', label: 'Class 3' },
  '7': { screen: 'Class4Home', label: 'Class 4' },
  '8': { screen: 'Class5Home', label: 'Class 5' },
  nursery: { screen: 'NurseryHome', label: 'Nursery' },
  lkg: { screen: 'LkgHome', label: 'LKG' },
  ukg: { screen: 'UkgHome', label: 'UKG' },
  class1: { screen: 'Class1Home', label: 'Class 1' },
  class2: { screen: 'Class2Home', label: 'Class 2' },
  class3: { screen: 'Class3Home', label: 'Class 3' },
  class4: { screen: 'Class4Home', label: 'Class 4' },
  class5: { screen: 'Class5Home', label: 'Class 5' },
};

// ============================================================
// ========== CRISP VECTOR ICONS ==============================
// ============================================================
const TargetBullseyeSvg = ({ size = 26 }) => (
  <Svg width={size} height={size} viewBox="0 0 36 36">
    <Circle cx="18" cy="18" r="16" fill="#EF4444" />
    <Circle cx="18" cy="18" r="11.5" fill="#FFFFFF" />
    <Circle cx="18" cy="18" r="7" fill="#EF4444" />
    <Circle cx="18" cy="18" r="3" fill="#FFFFFF" />
    <Path d="M18 18 L29 7" stroke="#94A3B8" strokeWidth="2.4" strokeLinecap="round" />
    <Polygon points="29,7 24,7 29,12" fill="#38BDF8" />
  </Svg>
);

const GoldenGoalStarSvg = ({ size = 32 }) => (
  <Svg width={size} height={size} viewBox="0 0 44 44">
    <Defs>
      <SvgLinearGradient id="homeStarGrad" x1="0" y1="0" x2="0" y2="1">
        <Stop offset="0%" stopColor="#FFE55C" />
        <Stop offset="100%" stopColor="#F59E0B" />
      </SvgLinearGradient>
    </Defs>
    <Path
      d="M22 4 L27.2 14.8 L39 16.4 L30.4 24.7 L32.5 36.4 L22 30.8 L11.5 36.4 L13.6 24.7 L5 16.4 L16.8 14.8 Z"
      fill="url(#homeStarGrad)"
      stroke="#FEF08A"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <Path d="M7 9 L8 11.5 L10.5 12.5 L8 13.5 L7 16 L6 13.5 L3.5 12.5 L6 11.5 Z" fill="#FDE047" />
    <Path d="M36 30 L36.8 32 L38.8 32.8 L36.8 33.6 L36 35.6 L35.2 33.6 L33.2 32.8 L35.2 32 Z" fill="#FEF08A" />
  </Svg>
);

// ============================================================
// ========== VIDEO STRIP CARD ================================
// ============================================================
const filterOfficialVideos = (list) => {
  if (!Array.isArray(list)) return [];
  const filtered = list.filter((v) => {
    const yId = getVideoYouTubeId(v);
    if (!yId) return false;
    return Boolean(v?.dbId) || v?.video_source === 'YOUTUBE' || OFFICIAL_CHANNEL_VIDEO_IDS.has(yId);
  });
  return filtered.length > 0 ? filtered : list;
};

const getVideoThumbnailUri = (item) => {
  if (!item) return 'https://img.youtube.com/vi/ep7wNxSP-rM/mqdefault.jpg';
  const yId = getVideoYouTubeId(item);
  let url = item.thumbnail ? resolveImageUrl(item.thumbnail) : null;
  if (url && typeof url === 'string') {
    if (url.includes('img.youtube.com')) {
      url = url.replace(/\/hqdefault\.jpg|\/sddefault\.jpg/, '/mqdefault.jpg');
    }
    return url;
  }
  if (yId) return `https://img.youtube.com/vi/${yId}/mqdefault.jpg`;
  return 'https://img.youtube.com/vi/ep7wNxSP-rM/mqdefault.jpg';
};

const IS_JEST = typeof process !== 'undefined' && Boolean(process.env?.JEST_WORKER_ID);

const VIDEO_CARD_THEMES = [
  {
    bg: '#FEF08A',
    tagColor: '#B45309',
  },
  {
    bg: '#FBCFE8',
    tagColor: '#BE185D',
  },
  {
    bg: '#BAE6FD',
    tagColor: '#0369A1',
  },
  {
    bg: '#A7F3D0',
    tagColor: '#047857',
  },
];

const VideoStripCard = memo(({ item, index, cardWidth, thumbHeight: customThumbHeight, onPress }) => {
  const [thumbUri, setThumbUri] = useState(() => getVideoThumbnailUri(item));

  useEffect(() => {
    setThumbUri(getVideoThumbnailUri(item));
  }, [item]);

  const theme = VIDEO_CARD_THEMES[index % VIDEO_CARD_THEMES.length];
  const thumbHeight = customThumbHeight || Math.round((cardWidth - 14) * (9 / 16));

  return (
    <TouchableOpacity
      onPress={() => onPress?.(item)}
      activeOpacity={0.86}
      delayPressIn={0}
      style={[styles.videoCard, { width: cardWidth, backgroundColor: theme.bg }]}
      accessible
      accessibilityRole="button"
      accessibilityLabel={`Play ${item.title || 'video'}`}
    >
      <View style={[styles.videoThumbBox, { height: thumbHeight }]}>
        <Image
          source={{ uri: thumbUri }}
          style={styles.videoThumbImg}
          resizeMode="contain"
          fadeDuration={0}
          onError={() => {
            const yId = getVideoYouTubeId(item);
            const fallback = yId
              ? `https://img.youtube.com/vi/${yId}/mqdefault.jpg`
              : 'https://img.youtube.com/vi/ep7wNxSP-rM/mqdefault.jpg';
            if (thumbUri !== fallback) setThumbUri(fallback);
          }}
        />

        {/* Bubbly Duration Pill */}
        <View style={styles.videoDurationPill} pointerEvents="none">
          <Text style={styles.videoDurationText}>
            {item.duration || '01:00'}
          </Text>
        </View>
      </View>

      <Text style={styles.videoCardTitle} numberOfLines={1}>
        {item.title || 'Fun Learning Video'}
      </Text>

      <View style={styles.videoMetaRow}>
        <View style={styles.videoCategoryPill}>
          <Text style={[styles.videoCategoryText, { color: theme.tagColor }]} numberOfLines={1}>
            {item.category || 'Stories'}
          </Text>
        </View>
        <View style={styles.videoViewsPill}>
          <Text style={styles.videoViewsText} numberOfLines={1}>
            {item.views || '1.5K'}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
});

// ============================================================
// ========== CLASS SHOWCASE CARD =============================
// ============================================================
const ClassShowcaseCard = memo(({ item, cardWidth, cardHeight: customCardHeight, onPress }) => {
  const cardHeight = customCardHeight || Math.round(cardWidth * 1.32);
  const haloSize = Math.round(Math.min(cardWidth, cardHeight) * 0.72);

  return (
    <TouchableOpacity
      onPress={() => onPress?.(item.id)}
      activeOpacity={0.86}
      delayPressIn={0}
      style={[
        styles.classShowcaseCard,
        {
          width: cardWidth,
          height: cardHeight,
          backgroundColor: item.bgColor,
        },
      ]}
      accessible
      accessibilityRole="button"
      accessibilityLabel={`Open ${item.name}`}
    >
      {/* Subtle Star Sparkles */}
      <Text style={styles.classCardStarLeft} pointerEvents="none">✦</Text>
      <Text style={styles.classCardStarRight} pointerEvents="none">✦</Text>

      <View style={styles.classCardArtWrap}>
        <View
          style={[
            styles.classCardArtHalo,
            {
              width: haloSize,
              height: haloSize,
              borderRadius: haloSize / 2,
            },
          ]}
          pointerEvents="none"
        />
        <Image
          source={item.image}
          style={styles.classCardArtImg}
          resizeMode="contain"
          fadeDuration={0}
        />
      </View>

      <View style={styles.classCardLabelPill}>
        <Text
          style={styles.classCardLabelText}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.82}
        >
          {item.name}
        </Text>
      </View>
    </TouchableOpacity>
  );
});

// ============================================================
// ========== MAIN HOME SCREEN ================================
// ============================================================
export default function HomeScreen({ navigation }) {
  const { bottom: bottomInset, statusBarHeight, insets } = useScreenInsets();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const reducedMotion = useReducedMotion();

  const headerTopPadding = Math.max(
    statusBarHeight || insets?.top || (Platform.OS === 'android' ? StatusBar.currentHeight || 22 : 22),
    14
  );

  const [currentUser, setCurrentUser] = useState(() => sessionService.getCurrentUser());
  const [profileImage, setProfileImage] = useState(null);
  const [userName, setUserName] = useState(
    sessionService.getCurrentUser()?.name || 'Explorer'
  );
  const [notificationCount, setNotificationCount] = useState(3);
  const [activeNavItem, setActiveNavItem] = useState('Home');

  // Search state
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Videos state
  const [videos, setVideos] = useState(() =>
    filterOfficialVideos(videoService.getInitialVideos())
  );

  // Modal states
  const [drawerVisible, setDrawerVisible] = useState(false);
  const drawerScrollOffset = useRef(0);
  const shouldReopenDrawer = useRef(false);
  const [fullscreenVideo, setFullscreenVideo] = useState(null);
  const [profileModalVisible, setProfileModalVisible] = useState(false);
  const [notificationModalVisible, setNotificationModalVisible] = useState(false);
  const [aboutModalVisible, setAboutModalVisible] = useState(false);

  const isNavigatingRef = useRef(false);
  const heroFloatAnim = useRef(new Animated.Value(0)).current;
  const videoListRef = useRef(null);
  const videoScrollIndexRef = useRef(0);
  const isVideoAutoScrollPausedRef = useRef(false);
  const videoResumeTimerRef = useRef(null);

  useEffect(() => {
    const unsubscribe = sessionService.subscribe((user) => {
      setCurrentUser(user);
      if (user?.name) {
        setUserName(user.name);
      }
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    let mounted = true;
    const refreshHomeVideos = (forceRefresh = false) => {
      videoService
        .fetchVideos({ forceRefresh })
        .then((list) => {
          if (mounted && Array.isArray(list) && list.length > 0) {
            setVideos(filterOfficialVideos(list));
          }
        })
        .catch(() => {});
    };

    refreshHomeVideos(false);

    const appStateSub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        refreshHomeVideos(true);
      }
    });

    return () => {
      mounted = false;
      appStateSub?.remove?.();
    };
  }, []);

  // Gentle floating animation for the waving girl host
  useEffect(() => {
    if (reducedMotion) {
      heroFloatAnim.setValue(0);
      return undefined;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(heroFloatAnim, {
          toValue: 1,
          duration: 1800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(heroFloatAnim, {
          toValue: 0,
          duration: 1800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [heroFloatAnim, reducedMotion]);

  useFocusEffect(
    useCallback(() => {
      try {
        Orientation?.lockToPortrait?.();
      } catch (_) {}
      isNavigatingRef.current = false;
      setActiveNavItem('Home');

      if (shouldReopenDrawer.current) {
        setDrawerVisible(true);
        shouldReopenDrawer.current = false;
      }

      let active = true;
      videoService
        .fetchVideos({ forceRefresh: true })
        .then((list) => {
          if (active && Array.isArray(list) && list.length > 0) {
            setVideos(filterOfficialVideos(list));
          }
        })
        .catch(() => {});

      return () => {
        active = false;
      };
    }, [])
  );

  // Friendly short greeting name
  const greetingName = useMemo(() => {
    const raw = String(currentUser?.name || userName || '').trim();
    if (!raw || raw === 'Guest Explorer') return 'Explorer';
    return raw.length <= 12 ? raw : raw.split(/\s+/)[0];
  }, [currentUser, userName]);

  // Filtered videos & classes when search is used
  const filteredVideos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return videos;
    return videos.filter(
      (v) =>
        (v.title || '').toLowerCase().includes(q) ||
        (v.category || '').toLowerCase().includes(q)
    );
  }, [videos, searchQuery]);

  const displayedVideos = useMemo(
    () =>
      filteredVideos.filter(
        (v) =>
          String(v?.video_type || '').toUpperCase() !== 'SHORT' &&
          !String(v?.youtube_url || '').includes('/shorts/')
      ),
    [filteredVideos]
  );

  const filteredClasses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return CLASS_CARDS;
    return CLASS_CARDS.filter((c) => c.name.toLowerCase().includes(q));
  }, [searchQuery]);

  // Handlers
  const handleDrawerOpen = useCallback(() => {
    setDrawerVisible(true);
    shouldReopenDrawer.current = false;
  }, []);

  const handleDrawerClose = useCallback(() => {
    setDrawerVisible(false);
    shouldReopenDrawer.current = false;
  }, []);

  const handleDrawerScroll = useCallback((event) => {
    drawerScrollOffset.current = event.nativeEvent.contentOffset.y;
  }, []);

  const handleBeforeNavigate = useCallback(() => {
    shouldReopenDrawer.current = true;
  }, []);

  const handleClassPress = useCallback(
    (classId) => {
      const normId =
        typeof classId === 'string'
          ? classId.toLowerCase().replace(/[\s_-]+/g, '')
          : `${classId}`;
      const target = CLASS_NAV_MAP[normId] || CLASS_NAV_MAP[classId];

      if (!target) {
        Alert.alert('📚 Class', 'Coming Soon! 🚀', [{ text: 'OK' }]);
        return;
      }

      if (isNavigatingRef.current) return;
      isNavigatingRef.current = true;

      try {
        Vibration.vibrate(10);
      } catch (_) {}

      try {
        navigation.navigate(target.screen);
      } catch (_) {
        isNavigatingRef.current = false;
        Alert.alert(`📚 ${target.label}`, 'Coming Soon! 🚀', [{ text: 'OK' }]);
      }

      setTimeout(() => {
        isNavigatingRef.current = false;
      }, 450);
    },
    [navigation]
  );

  const handleVideoPress = useCallback((video) => {
    if (video) {
      setFullscreenVideo(video);
    }
  }, []);

  const handleCloseFullscreen = useCallback(() => {
    try {
      Orientation?.lockToPortrait?.();
    } catch (_) {}
    setFullscreenVideo(null);
  }, []);

  const handleNotificationPress = useCallback(() => {
    setNotificationModalVisible(true);
  }, []);

  const handleCloseNotification = useCallback(() => {
    setNotificationModalVisible(false);
  }, []);

  const handleCloseProfile = useCallback(() => {
    setProfileModalVisible(false);
  }, []);

  const handleOpenAbout = useCallback(() => {
    setAboutModalVisible(true);
  }, []);

  const handleCloseAbout = useCallback(() => {
    setAboutModalVisible(false);
  }, []);

  const handleToggleSearch = useCallback(() => {
    setSearchOpen((prev) => {
      if (prev) setSearchQuery('');
      return !prev;
    });
  }, []);

  const handleNavItemPress = useCallback(
    (itemId) => {
      setActiveNavItem(itemId);
      if (itemId === 'Home') return;

      const navMap = {
        Games: 'GameScreen',
        Videos: 'VideoScreen',
        Subscription: 'MySubscriptions',
        Profile: 'UserProfile',
      };

      const screenName = navMap[itemId];
      if (screenName) {
        try {
          navigation.navigate(screenName);
        } catch (_) {}
      }
    },
    [navigation]
  );

  // Daily Goal progress (12 / 14 Lessons matching visual spec)
  const completedLessons = 12;
  const targetLessons = 14;
  const dailyGoalPercent = Math.min(100, Math.round((completedLessons / targetLessons) * 100));

  const clamp = (val, min, max) => Math.min(max, Math.max(min, val));
  const bottomNavHeight = 60 + Math.max(bottomInset, Platform.OS === 'ios' ? 16 : 8);
  const usableScreenHeight = Math.max(480, screenHeight - headerTopPadding - bottomNavHeight);
  const isCompactHeight = usableScreenHeight < 640;

  const headerBtnSize = Math.round(clamp(usableScreenHeight * 0.054, 34, 38));
  const brandLogoHeight = Math.round(clamp(usableScreenHeight * 0.056, 36, 42));
  const brandLogoWidth = Math.round(brandLogoHeight * 1.45);
  const heroHeight = Math.round(clamp(usableScreenHeight * 0.19, 108, 134));
  const heroGirlWidth = Math.round(heroHeight * 1.07);

  const classGridGap = screenWidth < 360 ? 7 : 8;
  const classColumns = 4;
  const classGridWidth = Math.max(0, screenWidth - 32);
  const classCardWidth = Math.floor(
    (classGridWidth - classGridGap * (classColumns - 1)) / classColumns
  );

  // Keep video card compact with an exact 16:9 thumbnail box (zero cropping), giving maximum room to Classes
  const fixedChromeHeight = isCompactHeight ? 128 : 136;
  const mediaAndGridBudget = Math.max(
    230,
    usableScreenHeight - Math.max(headerBtnSize, brandLogoHeight) - heroHeight - fixedChromeHeight
  );
  const videoThumbHeight = Math.round(clamp(mediaAndGridBudget * 0.19, 58, 68));
  const videoThumbWidth = Math.round(videoThumbHeight * (16 / 9));
  const videoCardWidth = Math.min(Math.round(screenWidth * 0.42), videoThumbWidth + 14);
  const estimatedVideoCardHeight = videoThumbHeight + 48;
  const classesGridBudget = Math.max(152, mediaAndGridBudget - estimatedVideoCardHeight - 6);
  const maxClassCardHeight = Math.floor((classesGridBudget - classGridGap) / 2);
  const idealClassCardHeight = Math.round(classCardWidth * 1.34);
  const classCardHeight = Math.round(
    clamp(Math.min(idealClassCardHeight, maxClassCardHeight), 76, 118)
  );
  const videoItemStride = videoCardWidth + 10;

  useEffect(() => {
    videoScrollIndexRef.current = 0;
  }, [searchQuery]);

  useEffect(() => {
    if (
      IS_JEST ||
      fullscreenVideo ||
      searchQuery.trim().length > 0 ||
      displayedVideos.length <= 1
    ) {
      return undefined;
    }

    const timer = setInterval(() => {
      if (isVideoAutoScrollPausedRef.current) return;
      const visibleCards = Math.max(1, Math.floor((screenWidth - 16) / videoItemStride));
      const maxIndex = Math.max(0, displayedVideos.length - visibleCards);
      if (maxIndex === 0) return;

      const nextIndex =
        videoScrollIndexRef.current >= maxIndex ? 0 : videoScrollIndexRef.current + 1;
      videoScrollIndexRef.current = nextIndex;

      videoListRef.current?.scrollToOffset({
        offset: nextIndex * videoItemStride,
        animated: true,
      });
    }, 2800);

    return () => {
      clearInterval(timer);
      if (videoResumeTimerRef.current) {
        clearTimeout(videoResumeTimerRef.current);
        videoResumeTimerRef.current = null;
      }
    };
  }, [displayedVideos.length, fullscreenVideo, screenWidth, searchQuery, videoItemStride]);

  const handleVideoScrollBeginDrag = useCallback(() => {
    isVideoAutoScrollPausedRef.current = true;
    if (videoResumeTimerRef.current) {
      clearTimeout(videoResumeTimerRef.current);
      videoResumeTimerRef.current = null;
    }
  }, []);

  const handleVideoScrollSettle = useCallback(
    (event) => {
      const offsetX = event?.nativeEvent?.contentOffset?.x || 0;
      if (videoItemStride > 0) {
        videoScrollIndexRef.current = Math.max(0, Math.round(offsetX / videoItemStride));
      }
      if (videoResumeTimerRef.current) {
        clearTimeout(videoResumeTimerRef.current);
      }
      videoResumeTimerRef.current = setTimeout(() => {
        isVideoAutoScrollPausedRef.current = false;
      }, 4000);
    },
    [videoItemStride]
  );

  const heroFloatY = heroFloatAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -4],
  });

  return (
    <View style={styles.screenRoot}>
      <View
        style={[
          styles.screenContent,
          fullscreenVideo && styles.screenHiddenBehindModal,
        ]}
      >
        <StatusBar
          barStyle="dark-content"
          backgroundColor="transparent"
          translucent={true}
        />

        <LinearGradient
          colors={['#ECE4FF', '#F3EEFF', '#EDE6FF']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={styles.gradientBg}
        >
          {/* Soft Ambient Pastel Clouds */}
          <View style={styles.ambientCloudTopRight} pointerEvents="none" />
          <View style={styles.ambientCloudTopLeft} pointerEvents="none" />

          <ScrollView
            style={styles.mainScroll}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[
              styles.scrollContent,
              !searchOpen && styles.scrollContentSpaced,
              {
                minHeight: screenHeight,
                paddingTop: headerTopPadding,
                paddingBottom: bottomNavHeight + 10,
              },
            ]}
            keyboardShouldPersistTaps="handled"
            delaysContentTouches={false}
          >
            {/* TOP HEADER BAR */}
            <View style={styles.topHeaderRow}>
              <View style={styles.topHeaderLeft}>
                <TouchableOpacity
                  onPress={handleDrawerOpen}
                  activeOpacity={0.85}
                  style={[
                    styles.headerCircleBtn,
                    {
                      width: headerBtnSize,
                      height: headerBtnSize,
                      borderRadius: headerBtnSize / 2,
                    },
                  ]}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  accessible
                  accessibilityRole="button"
                  accessibilityLabel="Open menu"
                >
                  <Ionicons name="menu" size={20} color="#1E1B4B" />
                </TouchableOpacity>

                <Image
                  source={LOGO_IMAGE}
                  style={{ width: brandLogoWidth, height: brandLogoHeight }}
                  resizeMode="contain"
                  fadeDuration={0}
                />
              </View>

              <View style={styles.topHeaderRight}>
                <TouchableOpacity
                  onPress={handleNotificationPress}
                  activeOpacity={0.85}
                  style={[
                    styles.headerCircleBtn,
                    {
                      width: headerBtnSize,
                      height: headerBtnSize,
                      borderRadius: headerBtnSize / 2,
                    },
                  ]}
                  accessible
                  accessibilityRole="button"
                  accessibilityLabel="Notifications"
                >
                  <Ionicons name="notifications" size={19} color="#7C3AED" />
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
                  style={[styles.searchCircleBtnWrap, { borderRadius: headerBtnSize / 2 }]}
                  accessible
                  accessibilityRole="button"
                  accessibilityLabel="Search videos and classes"
                >
                  <LinearGradient
                    colors={['#8B5CF6', '#6D28D9']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={[
                      styles.searchCircleBtn,
                      {
                        width: headerBtnSize,
                        height: headerBtnSize,
                        borderRadius: headerBtnSize / 2,
                      },
                    ]}
                  >
                    <Ionicons
                      name={searchOpen ? 'close' : 'search'}
                      size={19}
                      color="#FFFFFF"
                    />
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>

            {/* EXPANDABLE SEARCH BAR */}
            {searchOpen && (
              <View style={styles.searchBarContainer}>
                <Ionicons
                  name="search"
                  size={18}
                  color="#7C3AED"
                  style={styles.searchInputIcon}
                />
                <TextInput
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  placeholder="Search videos, Nursery, LKG, Class 1..."
                  placeholderTextColor="#94A3B8"
                  style={styles.searchInput}
                  autoFocus
                  returnKeyType="search"
                />
                {searchQuery.length > 0 && (
                  <TouchableOpacity
                    onPress={() => setSearchQuery('')}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <Ionicons name="close-circle" size={18} color="#94A3B8" />
                  </TouchableOpacity>
                )}
              </View>
            )}

            {/* HERO + DAILY GOAL BLOCK */}
            <View>
              {/* HERO GREETING SECTION */}
              <View style={styles.heroSection}>
                <View style={styles.heroLeftCol}>
                  <View style={styles.greetingPill}>
                    <Text style={styles.greetingPillText} numberOfLines={1}>
                      {`Hi, ${greetingName}! 👋`}
                    </Text>
                  </View>

                  <Text
                    style={[
                      styles.heroHeadline,
                      isCompactHeight && styles.heroHeadlineCompact,
                    ]}
                  >
                    {'Ready to\nlearn something\n'}
                    <Text style={styles.heroHeadlineAccent}>awesome</Text>
                    {' today?'}
                  </Text>
                </View>

                <Animated.View
                  style={[
                    styles.heroRightCol,
                    { transform: [{ translateY: reducedMotion ? 0 : heroFloatY }] },
                  ]}
                >
                  <Image
                    source={HERO_GIRL_IMG}
                    style={{ width: heroGirlWidth, height: heroHeight }}
                    resizeMode="contain"
                    fadeDuration={0}
                  />
                </Animated.View>
              </View>

              {/* DAILY GOAL BANNER CARD */}
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => navigation.navigate('Rewards')}
                style={styles.dailyGoalWrapper}
                accessible
                accessibilityRole="button"
                accessibilityLabel="View Daily Goal and Rewards"
              >
                <LinearGradient
                  colors={['#A46EFF', '#8243F5', '#6D28D9']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.dailyGoalCard}
                >
                  <View style={styles.dailyGoalTopRow}>
                    <View style={styles.dailyGoalTargetCircle}>
                      <TargetBullseyeSvg size={20} />
                    </View>

                    <View style={styles.dailyGoalTextCol}>
                      <Text style={styles.dailyGoalTitle}>Daily Goal</Text>
                      <Text style={styles.dailyGoalSubtitle} numberOfLines={1}>
                        Keep it up! You're doing great.
                      </Text>
                    </View>

                    <GoldenGoalStarSvg size={24} />
                  </View>

                  <View style={styles.dailyGoalBottomRow}>
                    <View style={styles.dailyGoalTrack}>
                      <View
                        style={[
                          styles.dailyGoalFill,
                          { width: `${dailyGoalPercent}%` },
                        ]}
                      />
                    </View>

                    <View style={styles.dailyGoalCountPill}>
                      <Text style={styles.dailyGoalCountText}>
                        {`${completedLessons} / ${targetLessons} Lessons`}
                      </Text>
                    </View>
                  </View>
                </LinearGradient>
              </TouchableOpacity>
            </View>

            {/* ALL VIDEOS SECTION */}
            <View>
              <View style={styles.sectionHeaderRow}>
                <View style={styles.sectionTitleRow}>
                  <View style={styles.sectionPlayCircle}>
                    <Ionicons name="play" size={12} color="#FFFFFF" style={styles.playIconNudge} />
                  </View>
                  <Text style={styles.sectionTitle}>All Videos</Text>
                </View>

                <TouchableOpacity
                  onPress={() => navigation.navigate('VideoScreen')}
                  activeOpacity={0.85}
                  style={styles.seeAllPill}
                  accessible
                  accessibilityRole="button"
                  accessibilityLabel="See all videos"
                >
                  <Text style={styles.seeAllText}>See all</Text>
                  <Icon name="chevron-right" size={15} color="#5B21B6" />
                </TouchableOpacity>
              </View>

              {displayedVideos.length === 0 ? (
                <View style={styles.emptySearchBox}>
                  <Text style={styles.emptySearchText}>
                    No videos matched "{searchQuery}"
                  </Text>
                </View>
              ) : (
                <FlatList
                  ref={videoListRef}
                  data={displayedVideos}
                  keyExtractor={(item, idx) => `${item.id || idx}-${idx}`}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.horizontalListContent}
                  onScrollBeginDrag={handleVideoScrollBeginDrag}
                  onScrollEndDrag={handleVideoScrollSettle}
                  onMomentumScrollEnd={handleVideoScrollSettle}
                  getItemLayout={(_, index) => ({
                    length: videoItemStride,
                    offset: videoItemStride * index,
                    index,
                  })}
                  renderItem={({ item, index }) => (
                    <VideoStripCard
                      item={item}
                      index={index}
                      cardWidth={videoCardWidth}
                      thumbHeight={videoThumbHeight}
                      onPress={handleVideoPress}
                    />
                  )}
                />
              )}
            </View>

            {/* CLASSES SECTION */}
            <View>
              <View style={styles.sectionHeaderRow}>
                <View style={styles.sectionTitleRow}>
                  <Ionicons
                    name="school"
                    size={20}
                    color="#6D28D9"
                    style={styles.classesHeaderIcon}
                  />
                  <Text style={styles.sectionTitle}>Classes</Text>
                </View>

                <TouchableOpacity
                  onPress={() => navigation.navigate('MyClasses')}
                  activeOpacity={0.85}
                  style={styles.seeAllPill}
                  accessible
                  accessibilityRole="button"
                  accessibilityLabel="See all classes"
                >
                  <Text style={styles.seeAllText}>See all</Text>
                  <Icon name="chevron-right" size={15} color="#5B21B6" />
                </TouchableOpacity>
              </View>

              {filteredClasses.length === 0 ? (
                <View style={styles.emptySearchBox}>
                  <Text style={styles.emptySearchText}>
                    No classes matched "{searchQuery}"
                  </Text>
                </View>
              ) : (
                <View
                  style={[
                    styles.classesGrid,
                    filteredClasses.length >= classColumns &&
                    filteredClasses.length % classColumns === 0
                      ? styles.classesGridBetween
                      : styles.classesGridStart,
                    {
                      rowGap: classGridGap,
                      columnGap: classGridGap,
                    },
                  ]}
                >
                  {filteredClasses.map((item) => (
                    <ClassShowcaseCard
                      key={item.id}
                      item={item}
                      cardWidth={classCardWidth}
                      cardHeight={classCardHeight}
                      onPress={handleClassPress}
                    />
                  ))}
                </View>
              )}
            </View>
          </ScrollView>

          {/* BOTTOM NAVIGATION BAR */}
          <BottomNavBar
            activeItem={activeNavItem}
            onItemPress={handleNavItemPress}
            profileImage={profileImage}
            userName={greetingName}
          />
        </LinearGradient>

        {/* DRAWER & MODALS */}
        <HamburgerMenu
          visible={drawerVisible}
          onClose={handleDrawerClose}
          onBeforeNavigate={handleBeforeNavigate}
          userName={userName}
          profileImage={profileImage}
          navigation={navigation}
          savedScrollOffset={drawerScrollOffset.current}
          onScroll={handleDrawerScroll}
          onAboutPress={handleOpenAbout}
        />

        <ProfileMenuModal
          visible={profileModalVisible}
          onClose={handleCloseProfile}
          profileImage={profileImage}
          userName={userName}
          onImageSelect={setProfileImage}
          onNameChange={setUserName}
          navigation={navigation}
        />

        <NotificationModal
          visible={notificationModalVisible}
          onClose={handleCloseNotification}
          topOffset={headerTopPadding - 10}
          onUnreadCountChange={setNotificationCount}
        />

        <AboutScreen visible={aboutModalVisible} onClose={handleCloseAbout} />
      </View>

      {/* FULLSCREEN VIDEO PLAYER */}
      <FullscreenVideoPlayer
        video={fullscreenVideo}
        visible={!!fullscreenVideo}
        onClose={handleCloseFullscreen}
      />
    </View>
  );
}

// ============================================================
// ========== STYLES ==========================================
// ============================================================
const styles = StyleSheet.create({
  screenRoot: {
    flex: 1,
    backgroundColor: '#ECE4FF',
  },
  screenContent: {
    flex: 1,
    backgroundColor: '#ECE4FF',
  },
  screenHiddenBehindModal: {
    opacity: 0,
  },
  gradientBg: {
    flex: 1,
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
  mainScroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    flexGrow: 1,
  },
  scrollContentSpaced: {
    justifyContent: 'space-between',
  },

  // Top Header
  topHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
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
    width: 38,
    height: 38,
    borderRadius: 19,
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
  notifBadge: {
    position: 'absolute',
    top: -3,
    right: -3,
    minWidth: 17,
    height: 17,
    borderRadius: 8.5,
    backgroundColor: '#EF4444',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  notifBadgeText: {
    color: '#FFFFFF',
    fontSize: 9.5,
    fontWeight: '800',
  },
  searchCircleBtnWrap: {
    borderRadius: 19,
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
    shadowRadius: 8,
    elevation: 5,
  },
  searchCircleBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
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
    marginBottom: 8,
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
    marginBottom: -2,
    zIndex: 2,
  },
  heroLeftCol: {
    flex: 1,
    paddingBottom: 14,
    paddingRight: 2,
  },
  greetingPill: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 13,
    paddingVertical: 5.5,
    borderRadius: 19,
    marginBottom: 8,
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  greetingPillText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#5B21B6',
  },
  heroHeadline: {
    fontSize: 22.5,
    fontWeight: '500',
    color: '#1E1B4B',
    lineHeight: 28,
    letterSpacing: -0.35,
  },
  heroHeadlineCompact: {
    fontSize: 20,
    lineHeight: 24.5,
  },
  heroHeadlineAccent: {
    color: '#7C3AED',
    fontWeight: '700',
  },
  heroRightCol: {
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
    marginRight: -8,
  },

  // Daily Goal Banner
  dailyGoalWrapper: {
    borderRadius: 18,
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
    marginBottom: 4,
    zIndex: 3,
  },
  dailyGoalCard: {
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.32)',
  },
  dailyGoalTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dailyGoalTargetCircle: {
    width: 31,
    height: 31,
    borderRadius: 15.5,
    backgroundColor: 'rgba(255, 255, 255, 0.20)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.28)',
  },
  dailyGoalTextCol: {
    flex: 1,
    marginHorizontal: 9,
  },
  dailyGoalTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.2,
    lineHeight: 17,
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
    marginTop: 5,
    gap: 8,
  },
  dailyGoalTrack: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.28)',
    overflow: 'hidden',
  },
  dailyGoalFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: '#FFFFFF',
  },
  dailyGoalCountPill: {
    backgroundColor: 'rgba(255, 255, 255, 0.24)',
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 10,
  },
  dailyGoalCountText: {
    color: '#FFFFFF',
    fontSize: 10.5,
    fontWeight: '700',
  },

  // Section Headers
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  classesHeaderSpacing: {
    marginTop: 7,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionPlayCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 7,
  },
  playIconNudge: {
    marginLeft: 1.5,
  },
  classesHeaderIcon: {
    marginRight: 7,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1E1B4B',
  },
  seeAllPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 3.5,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E9D5FF',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  seeAllText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#5B21B6',
    marginRight: 2,
  },

  // Horizontal Lists
  horizontalListContent: {
    paddingRight: 16,
    gap: 10,
    paddingBottom: 2,
  },

  // Kid-Type Video Strip Card
  videoCard: {
    borderRadius: 18,
    padding: 5,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 7,
    elevation: 4,
  },
  videoThumbBox: {
    width: '100%',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    overflow: 'hidden',
    backgroundColor: '#1E1B4B',
    position: 'relative',
  },
  videoThumbImg: {
    width: '100%',
    height: '100%',
  },
  videoDurationPill: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    backgroundColor: 'rgba(15, 23, 42, 0.78)',
    borderRadius: 8,
    paddingHorizontal: 5,
    paddingVertical: 1.5,
  },
  videoDurationText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
  },
  videoCardTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#1E1B4B',
    paddingHorizontal: 2,
    marginTop: 4,
    marginBottom: 3,
  },
  videoMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 1,
  },
  videoCategoryPill: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    paddingHorizontal: 7,
    paddingVertical: 1.5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  videoCategoryText: {
    fontSize: 9.5,
    fontWeight: '800',
  },
  videoViewsPill: {
    backgroundColor: 'rgba(255, 255, 255, 0.78)',
    borderRadius: 9,
    paddingHorizontal: 5,
    paddingVertical: 1.5,
  },
  videoViewsText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#475569',
  },

  // Classes Grid (2 rows x 4 columns)
  classesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingBottom: 2,
  },
  classesGridBetween: {
    justifyContent: 'space-between',
  },
  classesGridStart: {
    justifyContent: 'flex-start',
  },

  // Class Showcase Card
  classShowcaseCard: {
    borderRadius: 20,
    borderWidth: 2.5,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 7,
    paddingBottom: 6,
    paddingHorizontal: 5,
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 7,
    elevation: 4,
    position: 'relative',
    overflow: 'hidden',
  },
  classCardStarLeft: {
    position: 'absolute',
    left: 5,
    top: 5,
    fontSize: 9,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  classCardStarRight: {
    position: 'absolute',
    right: 5,
    top: 5,
    fontSize: 9,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  classCardArtWrap: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  classCardArtHalo: {
    position: 'absolute',
    backgroundColor: 'rgba(255, 255, 255, 0.42)',
  },
  classCardArtImg: {
    width: '84%',
    height: '88%',
  },
  classCardLabelPill: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 4,
    paddingHorizontal: 4,
    width: '94%',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07,
    shadowRadius: 3,
    elevation: 2,
  },
  classCardLabelText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#1E1B4B',
    textAlign: 'center',
  },

  emptySearchBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 14,
    alignItems: 'center',
    marginBottom: 8,
  },
  emptySearchText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
  },
});
