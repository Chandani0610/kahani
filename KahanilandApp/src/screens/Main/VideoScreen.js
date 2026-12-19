import React, {
  memo,
  useCallback,
  useMemo,
  useState,
  useRef,
  useEffect,
} from 'react';
import {
  ActivityIndicator,
  AppState,
  FlatList,
  Image,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
  PermissionsAndroid,
  Linking,
  Modal,
  Animated,
  Easing,
  RefreshControl,
  BackHandler,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { WebView } from 'react-native-webview';
import Orientation from 'react-native-orientation-locker';
import LinearGradient from 'react-native-linear-gradient';
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';
import videoService, { extractYouTubeId } from '../../services/videoService';
import { resolveImageUrl } from '../../config/env';
import { useScreenInsets } from '../../hooks/useScreenInsets';
import {
  AnimatedPressable,
  MagicEmptyState,
  MagicLoadingView,
  useReducedMotion,
} from '../../components/AnimatedUI';
import ShortsCard from '../../components/ShortsCard';

const LOGO_IMAGE = require('../../assets/images/kahaniland.png');

const triggerHaptic = (type = 'impactLight') => {
  try {
    ReactNativeHapticFeedback.trigger(type, {
      enableVibrateFallback: true,
      ignoreAndroidSystemSettings: false,
    });
  } catch (_) {}
};

// ==================================================
// LAYOUT & THEME CONSTANTS (MATCHING HOMESCREEN)
// ==================================================
const HORIZONTAL_PADDING = 14;
const GRID_GAP = 10;
const CARD_INFO_HEIGHT = 72;
const CONTENT_MAX_WIDTH = 920;
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes
const FOCUS_REFRESH_TTL = 5 * 60 * 1000; // 5 min focus refresh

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

// ============ THUMBNAIL URL HELPER ============
const getYoutubeThumbUrl = (videoId, quality = 'mqdefault') => {
  // mqdefault = 320x180 (true 16:9, ~12KB, fast loading)
  // hqdefault = 480x360 (fallback / player poster)
  return `https://img.youtube.com/vi/${videoId}/${quality}.jpg`;
};

// ============ PRELOAD THUMBNAILS (OPTIMIZED - PARALLEL) ============
const preloadThumbnails = (videos) => {
  if (!Array.isArray(videos) || videos.length === 0) return;

  const urls = videos
    .slice(0, 6) // ✅ first 6 only to reduce network & memory load
    .map((video) => {
      if (!video?.id) return null;
      if (video.thumbnail) return resolveImageUrl(video.thumbnail);
      if (video.id.startsWith('http')) return video.id;
      return getYoutubeThumbUrl(video.id, 'mqdefault');
    })
    .filter(Boolean);

  // ✅ Parallel preload — safe prefetch
  urls.forEach((url) => {
    try {
      if (typeof Image !== 'undefined' && Image && typeof Image.prefetch === 'function') {
        Image.prefetch(url)?.catch?.(() => {});
      }
    } catch (_) {}
  });
};

// ============ DOWNLOAD ============
const downloadVideoDirect = async (videoId, title, setProgress) => {
  let interval = null;
  try {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
          {
            title: 'Storage Permission',
            message: 'Needed to download videos.',
            buttonPositive: 'OK',
            buttonNegative: 'Cancel',
          }
        );
        if (granted !== PermissionsAndroid.RESULTS.GRANTED) return false;
      } catch (err) {
        return false;
      }
    }

    let progress = 0;
    interval = setInterval(() => {
      progress += Math.random() * 8;
      if (progress >= 100) {
        progress = 100;
        if (interval) clearInterval(interval);
        setProgress(100);
        setTimeout(() => setProgress(0), 1000);
      }
      setProgress(Math.min(progress, 100));
    }, 200);

    const cleanId = extractYouTubeId(videoId) || videoId;
    const downloadUrl = `https://www.ssyoutube.com/watch?v=${cleanId}`;
    const canOpen = await Linking.canOpenURL(downloadUrl);
    if (canOpen) {
      await Linking.openURL(downloadUrl);
      return true;
    }
    if (interval) clearInterval(interval);
    return false;
  } catch (error) {
    if (interval) clearInterval(interval);
    console.error('Download error:', error);
    return false;
  }
};

const YOUTUBE_ORIGIN = 'https://www.youtube-nocookie.com';

// ============ HARDWARE-ACCELERATED YOUTUBE PLAYER (SMOOTH ROTATION) ============
const YouTubePlayer = memo(({ videoId, width, height, onEnd, onLoadStart, onLoadEnd, isFullscreen }) => {
  const webViewRef = useRef(null);
  const [isLoading, setIsLoading] = useState(true);
  const hasLoadedInitiallyRef = useRef(false);
  const fadeAnim = useRef(new Animated.Value(1)).current;

  const cleanVideoId = useMemo(() => {
    if (!videoId) return 'ep7wNxSP-rM';
    return extractYouTubeId(videoId) || videoId;
  }, [videoId]);

  // Fast responsive HTML player with YouTube IFrame API integration and zero cross-domain lookup latency
  const webViewSource = useMemo(() => ({
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
        <link rel="preconnect" href="https://www.youtube-nocookie.com" crossorigin>
        <link rel="preconnect" href="https://www.youtube.com" crossorigin>
        <link rel="preconnect" href="https://googlevideo.com" crossorigin>
        <link rel="preconnect" href="https://i.ytimg.com" crossorigin>
        <link rel="dns-prefetch" href="https://www.youtube-nocookie.com">
        <link rel="dns-prefetch" href="https://www.youtube.com">
        <link rel="dns-prefetch" href="https://googlevideo.com">
        <link rel="dns-prefetch" href="https://i.ytimg.com">
        <style>
          * { margin:0; padding:0; box-sizing:border-box; }
          html, body { width:100%; height:100%; background:#000000; overflow:hidden; }
          #player { width:100%; height:100%; position:absolute; top:0; left:0; border:none; background:#000000; }
        </style>
      </head>
      <body>
        <div id="player"></div>
        <script>
          var tag = document.createElement('script');
          tag.src = "https://www.youtube.com/iframe_api";
          var firstScriptTag = document.getElementsByTagName('script')[0];
          firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);

          var player;
          function onYouTubeIframeAPIReady() {
            player = new YT.Player('player', {
              width: '100%',
              height: '100%',
              videoId: '${cleanVideoId}',
              playerVars: {
                autoplay: 1,
                playsinline: 1,
                controls: 1,
                rel: 0,
                modestbranding: 1,
                fs: 0,
                disablekb: 1,
                iv_load_policy: 3,
                enablejsapi: 1,
                origin: 'https://www.youtube-nocookie.com'
              },
              events: {
                'onReady': function(e) {
                  try { e.target.playVideo(); } catch(_) {}
                  if (window.ReactNativeWebView) {
                    window.ReactNativeWebView.postMessage('ready');
                  }
                },
                'onStateChange': function(e) {
                  if (window.ReactNativeWebView) {
                    if (e.data === 1) { // PLAYING
                      window.ReactNativeWebView.postMessage('playing');
                    } else if (e.data === 0) { // ENDED
                      window.ReactNativeWebView.postMessage('ended');
                    }
                  }
                },
                'onError': function(e) {
                  if (window.ReactNativeWebView) {
                    window.ReactNativeWebView.postMessage('error');
                  }
                }
              }
            });
          }

          // Safety fallback timeout to release loading state if network is constrained
          setTimeout(function() {
            if (window.ReactNativeWebView) {
              window.ReactNativeWebView.postMessage('ready');
            }
          }, 2500);
        </script>
      </body>
      </html>
    `,
    baseUrl: YOUTUBE_ORIGIN,
  }), [cleanVideoId]);

  const handleMessage = useCallback((event) => {
    const data = event?.nativeEvent?.data;
    if (data === 'playing' || data === 'ready' || data === 'iframe_loaded') {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 320,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }).start(() => {
        setIsLoading(false);
      });
    }
    if (data === 'ended' && onEnd) {
      onEnd();
    }
    if (data === 'error') {
      setIsLoading(false);
    }
  }, [fadeAnim, onEnd]);

  const handleLoadStart = useCallback(() => {
    if (!hasLoadedInitiallyRef.current) {
      setIsLoading(true);
      if (onLoadStart) onLoadStart();
    }
  }, [onLoadStart]);

  const handleLoadEnd = useCallback(() => {
    hasLoadedInitiallyRef.current = true;
    if (onLoadEnd) onLoadEnd();
  }, [onLoadEnd]);

  const handleError = useCallback((error) => {
    console.log('WebView video player error:', error);
    hasLoadedInitiallyRef.current = true;
    setIsLoading(false);
  }, []);

  return (
    <View style={[styles.fullscreenPlayerFill, { backgroundColor: '#000000' }]}>
      <WebView
        ref={webViewRef}
        source={webViewSource}
        style={[styles.fullscreenPlayerFill, { backgroundColor: '#000000' }]}
        containerStyle={{ backgroundColor: '#000000' }}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        databaseEnabled={true}
        thirdPartyCookiesEnabled={true}
        scalesPageToFit={true}
        allowsInlineMediaPlayback={true}
        mediaPlaybackRequiresUserAction={false}
        allowsFullscreenVideo={true}
        onMessage={handleMessage}
        onLoadStart={handleLoadStart}
        onLoadEnd={handleLoadEnd}
        onError={handleError}
        startInLoadingState={false}
        userAgent={
          Platform.OS === 'android'
            ? 'Mozilla/5.0 (Linux; Android 13; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Mobile Safari/537.36'
            : undefined
        }
        mixedContentMode="always"
        androidLayerType={Platform.OS === 'android' ? 'hardware' : undefined}
        androidHardwareAccelerationDisabled={false}
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
        overScrollMode="never"
        scrollEnabled={false}
        onShouldStartLoadWithRequest={(request) => {
          const url = (request.url || '').toLowerCase();
          // Never allow external YouTube or browser redirects!
          if (
            url.includes('youtube.com/watch') ||
            url.includes('youtu.be/') ||
            url.includes('youtube.com/redirect') ||
            url.includes('youtube.com/channel') ||
            url.includes('youtube.com/user') ||
            url.includes('accounts.google.com')
          ) {
            return false;
          }
          return true;
        }}
        cacheEnabled={true}
        cacheMode="LOAD_DEFAULT"
      />
      {isLoading && (
        <Animated.View
          style={[StyleSheet.absoluteFill, { opacity: fadeAnim }]}
          pointerEvents="none"
        >
          <Image
            source={{ uri: `https://img.youtube.com/vi/${cleanVideoId}/mqdefault.jpg` }}
            style={StyleSheet.absoluteFill}
            resizeMode="cover"
            fadeDuration={0}
          />
          <View style={styles.webViewLoader}>
            <ActivityIndicator size="large" color="#8B5CF6" />
          </View>
        </Animated.View>
      )}
    </View>
  );
});

// ============ FULLSCREEN PLAYER (WITH SMOOTH ROTATION & CONTROLS) ============
const FullscreenVideoPlayer = memo(({ visible, video, onClose }) => {
  const { width, height } = useWindowDimensions();
  const { top: topInset, isTablet } = useScreenInsets();
  const isLandscape = width > height;
  const [showControls, setShowControls] = useState(true);
  const controlsTimerRef = useRef(null);
  const controlsOpacity = useRef(new Animated.Value(1)).current;
  const isControlsVisibleRef = useRef(true);

  const videoId = useMemo(() => {
    if (!video) return null;
    const raw = typeof video === 'object' ? (video.id || video.youtube_url) : video;
    return extractYouTubeId(raw) || (typeof raw === 'string' && raw.length === 11 ? raw : 'ep7wNxSP-rM');
  }, [video]);

  const videoTitle = useMemo(() => {
    if (!video) return 'KahaniLand Video';
    if (typeof video === 'object') {
      return video.title || 'KahaniLand Video';
    }
    return 'KahaniLand Video';
  }, [video]);

  const showControlsAnim = useCallback(() => {
    isControlsVisibleRef.current = true;
    setShowControls(true);
    Animated.timing(controlsOpacity, {
      toValue: 1,
      duration: 200,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start();
  }, [controlsOpacity]);

  const hideControlsAnim = useCallback(() => {
    Animated.timing(controlsOpacity, {
      toValue: 0,
      duration: 300,
      easing: Easing.in(Easing.ease),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) {
        isControlsVisibleRef.current = false;
        setShowControls(false);
      }
    });
  }, [controlsOpacity]);

  const resetControlsTimer = useCallback(() => {
    showControlsAnim();
    if (controlsTimerRef.current) clearTimeout(controlsTimerRef.current);
    controlsTimerRef.current = setTimeout(() => {
      hideControlsAnim();
    }, 4000);
  }, [hideControlsAnim, showControlsAnim]);

  const handleToggleControls = useCallback(() => {
    if (isControlsVisibleRef.current) {
      if (controlsTimerRef.current) clearTimeout(controlsTimerRef.current);
      hideControlsAnim();
    } else {
      resetControlsTimer();
    }
  }, [hideControlsAnim, resetControlsTimer]);

  // Allow auto-rotation during fullscreen and cleanly restore portrait on exit
  useEffect(() => {
    if (visible) {
      try {
        if (video?.video_type === 'SHORT') {
          Orientation?.lockToPortrait?.();
        } else {
          Orientation?.unlockAllOrientations?.();
        }
      } catch (_) {}
      resetControlsTimer();
    }
    return () => {
      if (controlsTimerRef.current) clearTimeout(controlsTimerRef.current);
      try {
        if (!isTablet) { Orientation?.lockToPortrait?.(); } else { Orientation?.unlockAllOrientations?.(); }
      } catch (_) {}
    };
  }, [visible, video?.video_type, resetControlsTimer]);

  const handleClose = useCallback(() => {
    try {
      if (!isTablet) { Orientation?.lockToPortrait?.(); } else { Orientation?.unlockAllOrientations?.(); }
    } catch (_) {}
    onClose();
  }, [onClose]);

  // One-touch rotation toggle between portrait and landscape
  const handleToggleOrientation = useCallback(() => {
    try {
      if (isLandscape) {
        if (!isTablet) { Orientation?.lockToPortrait?.(); } else { Orientation?.unlockAllOrientations?.(); }
      } else {
        Orientation?.lockToLandscape?.();
      }
    } catch (_) {}
    resetControlsTimer();
  }, [isLandscape, resetControlsTimer]);

  // Handle hardware back button on Android
  useEffect(() => {
    if (!visible) return;
    const onHardwareBack = () => {
      handleClose();
      return true;
    };
    const subscription = BackHandler.addEventListener('hardwareBackPress', onHardwareBack);
    return () => subscription.remove();
  }, [visible, handleClose]);

  if (!visible || !video) return null;

  return (
    <Modal
      visible={visible}
      transparent={false}
      animationType="fade"
      statusBarTranslucent={true}
      hardwareAccelerated={true}
      supportedOrientations={[
        'portrait',
        'portrait-upside-down',
        'landscape',
        'landscape-left',
        'landscape-right',
      ]}
      onRequestClose={handleClose}
    >
      <View style={styles.fullscreenContainer}>
        {/* Solid pitch black backdrop across the entire window */}
        <View
          style={[StyleSheet.absoluteFill, { backgroundColor: '#000000' }]}
          pointerEvents="none"
        />
        <StatusBar
          hidden={true}
          translucent={true}
          backgroundColor="transparent"
        />

        {/* Video Player Box - Landscape 100%, Portrait 16:9 centered */}
        <TouchableOpacity
          activeOpacity={1}
          style={styles.fullscreenVideoContainer}
          onPress={handleToggleControls}
        >
          <View
            style={[
              styles.playerAspectBox,
              isLandscape
                ? styles.playerAspectLandscape
                : { width: '100%', height: Math.round((width * 9) / 16) },
            ]}
          >
            <YouTubePlayer
              videoId={videoId}
              isFullscreen={true}
              onEnd={handleClose}
            />
          </View>
        </TouchableOpacity>

        {/* Top Controls Bar - auto-hides with smooth transition */}
        {showControls && (
          <Animated.View
            style={[
              styles.fullscreenControlsBar,
              isLandscape
                ? styles.fullscreenControlsBarLandscape
                : [
                    styles.fullscreenControlsBarPortrait,
                    { top: Math.max(topInset + 6, 26) },
                  ],
              { opacity: controlsOpacity },
            ]}
            pointerEvents={showControls ? 'box-none' : 'none'}
          >
            {/* Title */}
            <View
              style={[
                styles.fullscreenTitleContainer,
                isLandscape ? styles.titleLandscape : styles.titlePortrait,
              ]}
            >
              <Text style={styles.fullscreenTitleText} numberOfLines={1}>
                {videoTitle}
              </Text>
            </View>

            {/* Action Buttons Row */}
            <View style={styles.fullscreenButtonsRow}>
              {/* Rotate Button */}
              <TouchableOpacity
                style={styles.fullscreenActionButton}
                onPress={handleToggleOrientation}
                activeOpacity={0.7}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <MaterialIcons
                  name={isLandscape ? 'screen-lock-portrait' : 'screen-lock-landscape'}
                  size={22}
                  color="#FFFFFF"
                />
              </TouchableOpacity>

              {/* Close Button */}
              <TouchableOpacity
                style={styles.fullscreenCloseButton}
                onPress={handleClose}
                activeOpacity={0.7}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <LinearGradient
                  colors={['#8B5CF6', '#6D28D9']}
                  style={styles.closeButtonGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <MaterialIcons name="close" size={22} color="#FFFFFF" />
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </Animated.View>
        )}
      </View>
    </Modal>
  );
});

// ============ VIDEO CARD (HOME LAVENDER PASTEL THEME) ============
const VideoCard = memo(
  ({ item, index = 0, cardWidth, onDownloadStart, onFullscreen }) => {
    const [loaded, setLoaded] = useState(false);
    const [downloading, setDownloading] = useState(false);
    const [downloadProgress, setDownloadProgress] = useState(0);

    const theme = VIDEO_CARD_THEMES[index % VIDEO_CARD_THEMES.length];

    const getThumbnailUrl = useCallback((videoItem) => {
      if (!videoItem) return null;
      if (videoItem.thumbnail) return resolveImageUrl(videoItem.thumbnail);
      if (videoItem.id) {
        if (videoItem.id.startsWith('http')) return videoItem.id;
        // mqdefault (320x180) native 16:9, loads 4x faster without black bars
        return getYoutubeThumbUrl(videoItem.id, 'mqdefault');
      }
      return null;
    }, []);

    const [thumbUri, setThumbUri] = useState(() => getThumbnailUrl(item));

    useEffect(() => {
      setThumbUri(getThumbnailUrl(item));
      setLoaded(false);
    }, [item, getThumbnailUrl]);

    const reducedMotion = useReducedMotion();
    const cardScale = useRef(new Animated.Value(1)).current;
    const thumbOpacity = useRef(new Animated.Value(0)).current;
    const lastPressRef = useRef(0);
    const isMountedRef = useRef(true);

    const innerThumbWidth = Math.max(80, cardWidth - 12);
    const mediaHeight = Math.round((innerThumbWidth * 9) / 16);
    const totalHeight = mediaHeight + CARD_INFO_HEIGHT;

    useEffect(() => {
      isMountedRef.current = true;
      return () => {
        isMountedRef.current = false;
      };
    }, []);

    const handleImageLoad = useCallback(() => {
      if (isMountedRef.current) {
        setLoaded(true);
        if (reducedMotion) {
          thumbOpacity.setValue(1);
        } else {
          Animated.timing(thumbOpacity, {
            toValue: 1,
            duration: 220,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
          }).start();
        }
      }
    }, [reducedMotion, thumbOpacity]);

    const onPressIn = useCallback(() => {
      if (reducedMotion) return;
      Animated.spring(cardScale, {
        toValue: 0.96,
        friction: 8,
        tension: 120,
        useNativeDriver: true,
      }).start();
    }, [cardScale, reducedMotion]);

    const onPressOut = useCallback(() => {
      if (reducedMotion) return;
      Animated.spring(cardScale, {
        toValue: 1,
        friction: 7,
        tension: 100,
        useNativeDriver: true,
      }).start();
    }, [cardScale, reducedMotion]);

    const handlePlay = useCallback(() => {
      const now = Date.now();
      if (now - lastPressRef.current < 600) return;
      lastPressRef.current = now;
      if (onFullscreen) onFullscreen(item);
    }, [item, onFullscreen]);

    const handleDownload = useCallback(async () => {
      if (downloading) return;
      setDownloading(true);
      setDownloadProgress(0);
      try {
        const success = await downloadVideoDirect(
          item.id,
          item.title,
          (p) => {
            if (isMountedRef.current) setDownloadProgress(p);
          }
        );
        if (isMountedRef.current) {
          if (!success) {
            setDownloading(false);
            setDownloadProgress(0);
          } else {
            if (onDownloadStart) onDownloadStart(item.id);
            setTimeout(() => {
              if (isMountedRef.current) {
                setDownloading(false);
                setDownloadProgress(0);
              }
            }, 3000);
          }
        }
      } catch (e) {
        if (isMountedRef.current) {
          setDownloading(false);
          setDownloadProgress(0);
        }
      }
    }, [downloading, item, onDownloadStart]);

    const handleImageError = useCallback(() => {
      if (item?.id && !item.id.startsWith('http')) {
        const fallback = getYoutubeThumbUrl(item.id, 'hqdefault');
        if (thumbUri !== fallback) {
          setThumbUri(fallback);
        } else {
          const fallbackDefault = getYoutubeThumbUrl(item.id, 'default');
          if (thumbUri !== fallbackDefault) setThumbUri(fallbackDefault);
        }
      }
    }, [item?.id, thumbUri]);

    if (!item) return null;

    return (
      <Animated.View
        style={[
          styles.videoCard,
          {
            width: cardWidth,
            minHeight: totalHeight,
            backgroundColor: theme.bg,
            transform: [{ scale: cardScale }],
          },
        ]}
      >
        <TouchableOpacity
          activeOpacity={0.92}
          onPress={handlePlay}
          onPressIn={onPressIn}
          onPressOut={onPressOut}
          delayPressIn={40}
          style={styles.videoCardInnerTouch}
          accessible
          accessibilityRole="button"
          accessibilityLabel={`Play ${item.title || 'video'}`}
        >
          <View style={[styles.videoBox, { height: mediaHeight }]}>
            {!loaded && (
              <View style={[StyleSheet.absoluteFill, styles.placeholderBg]} />
            )}

            <Animated.Image
              fadeDuration={0}
              onLoadEnd={handleImageLoad}
              onError={handleImageError}
              resizeMode="cover"
              source={{ uri: thumbUri, cache: 'force-cache' }}
              style={[styles.thumbnail, { opacity: thumbOpacity }]}
              progressiveRenderingEnabled={true}
            />

            <View style={styles.playOverlay} pointerEvents="none">
              <View style={styles.playButton}>
                <MaterialIcons name="play-arrow" size={24} color="#7C3AED" />
              </View>
            </View>

            <View style={styles.duration} pointerEvents="none">
              <Text style={styles.durationText} maxFontSizeMultiplier={1.15}>
                {item.video_type === 'SHORT' ? 'SHORT' : (item.duration || '00:00')}
              </Text>
            </View>

            <LinearGradient
              colors={['transparent', 'rgba(30, 27, 75, 0.36)']}
              style={styles.thumbGradient}
              pointerEvents="none"
            />
          </View>

          <View style={styles.videoInfoCompact}>
            <Text
              numberOfLines={2}
              style={styles.videoTitleCompact}
              maxFontSizeMultiplier={1.15}
            >
              {item.title || 'Untitled'}
            </Text>

            <View style={styles.videoMetaRow}>
              <View style={styles.categoryBadgeSmall}>
                <Text
                  numberOfLines={1}
                  style={[styles.categoryBadgeText, { color: theme.tagColor }]}
                  maxFontSizeMultiplier={1.15}
                >
                  {item.category || 'Stories'}
                </Text>
              </View>

              <View style={styles.actionsRow}>
                {Boolean(item.views) && (
                  <View style={styles.videoViewsPill}>
                    <Text
                      numberOfLines={1}
                      style={styles.videoViewsText}
                      maxFontSizeMultiplier={1.1}
                    >
                      {item.views}
                    </Text>
                  </View>
                )}

                <TouchableOpacity
                  onPress={handleDownload}
                  style={[
                    styles.actionButtonSmall,
                    downloading && styles.downloadingButtonSmall,
                  ]}
                  activeOpacity={0.7}
                  disabled={downloading}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  accessible
                  accessibilityRole="button"
                  accessibilityLabel={`Download ${item.title || 'video'}`}
                >
                  {downloading ? (
                    <View style={styles.downloadProgressContainer}>
                      <View
                        style={[
                          styles.downloadProgressBar,
                          { width: `${downloadProgress}%` },
                        ]}
                      />
                      <Text style={styles.progressText} maxFontSizeMultiplier={1.05}>
                        {Math.round(downloadProgress)}%
                      </Text>
                    </View>
                  ) : (
                    <MaterialIcons
                      name="file-download"
                      size={14}
                      color="#6D28D9"
                    />
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  },
  (prevProps, nextProps) => {
    return (
      prevProps.item?.id === nextProps.item?.id &&
      prevProps.cardWidth === nextProps.cardWidth &&
      prevProps.index === nextProps.index
    );
  }
);

// ============ CATEGORY THEMES (COHESIVE LAVENDER-VIOLET PALETTE) ============
const CATEGORY_THEMES = {
  All: {
    activeGradient: ['#8B5CF6', '#6D28D9'],
    shadow: '#6D28D9',
  },
  Stories: {
    activeGradient: ['#A855F7', '#7C3AED'],
    shadow: '#7C3AED',
  },
  Storytelling: {
    activeGradient: ['#A855F7', '#7C3AED'],
    shadow: '#7C3AED',
  },
  Rhymes: {
    activeGradient: ['#EC4899', '#9333EA'],
    shadow: '#C026D3',
  },
  Music: {
    activeGradient: ['#EC4899', '#9333EA'],
    shadow: '#C026D3',
  },
  Learning: {
    activeGradient: ['#3B82F6', '#6366F1'],
    shadow: '#4F46E5',
  },
  Educational: {
    activeGradient: ['#3B82F6', '#6366F1'],
    shadow: '#4F46E5',
  },
  Entertainment: {
    activeGradient: ['#F59E0B', '#D97706'],
    shadow: '#D97706',
  },
  Animation: {
    activeGradient: ['#7C3AED', '#4F46E5'],
    shadow: '#6D28D9',
  },
  Art: {
    activeGradient: ['#7C3AED', '#4F46E5'],
    shadow: '#6D28D9',
  },
  Science: {
    activeGradient: ['#10B981', '#059669'],
    shadow: '#059669',
  },
  Documentary: {
    activeGradient: ['#6D28D9', '#4338CA'],
    shadow: '#4338CA',
  },
};

const DEFAULT_CATEGORY_THEME = {
  activeGradient: ['#8B5CF6', '#6D28D9'],
  shadow: '#6D28D9',
};

// ============ CATEGORY CHIP ============
const CategoryChip = memo(({ category, isActive, onPress, onSelect }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = useCallback(() => {
    Animated.spring(scaleAnim, {
      toValue: 0.92,
      friction: 5,
      tension: 120,
      useNativeDriver: true,
    }).start();
  }, [scaleAnim]);

  const handlePressOut = useCallback(() => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 5,
      tension: 120,
      useNativeDriver: true,
    }).start();
  }, [scaleAnim]);

  const handlePress = useCallback(() => {
    triggerHaptic('selection');
    if (onSelect) {
      onSelect(category?.id);
    } else if (onPress) {
      onPress(category?.id);
    }
  }, [category?.id, onSelect, onPress]);

  if (!category) return null;

  const theme = CATEGORY_THEMES[category?.id] || DEFAULT_CATEGORY_THEME;

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={0.85}
        delayPressIn={40}
        style={styles.filterTouchable}
      >
        <LinearGradient
          colors={
            isActive
              ? theme.activeGradient
              : ['rgba(255, 255, 255, 0.96)', 'rgba(246, 243, 255, 0.94)']
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0.8 }}
          style={[
            styles.filter,
            isActive
              ? [styles.filterActive, { shadowColor: theme.shadow }]
              : styles.filterInactive,
          ]}
        >
          {/* Cute Emoji Bubble */}
          <View
            style={[
              styles.filterEmojiBubble,
              isActive
                ? styles.filterEmojiBubbleActive
                : styles.filterEmojiBubbleInactive,
            ]}
          >
            <Text style={styles.filterEmoji}>{category.emoji || '✨'}</Text>
          </View>

          <Text
            style={[styles.filterText, isActive && styles.filterTextActive]}
            numberOfLines={1}
          >
            {category.label || ''}
          </Text>

          {/* Cute subtle glowing dot for active item */}
          {isActive && <View style={styles.filterActiveDot} />}
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
});

// ============ MAIN SCREEN ============
export default function VideoScreen({ navigation, route }) {
  const {
    top: topInset,
    bottom: bottomInset,
    left: leftInset,
    right: rightInset,
    statusBarHeight,
    insets,
    isTablet,
  } = useScreenInsets();
  const { width, height } = useWindowDimensions();

  const isLandscape = width > height;
  const isCompactPhone = width < 360;
  const isTabletDevice = isTablet || Math.min(width, height) >= 700;
  const safeHorizontalWidth = Math.max(0, width - leftInset - rightInset);
  const containerWidth = Math.min(safeHorizontalWidth, CONTENT_MAX_WIDTH);
  const columns = isTabletDevice || (isLandscape && width >= 700) ? 3 : 2;
  const totalGap = GRID_GAP * (columns - 1);
  const cardWidth = Math.floor(
    (containerWidth - HORIZONTAL_PADDING * 2 - totalGap) / columns
  );

  const classId = route?.params?.classId ?? null;
  const classKey = route?.params?.classKey ?? null;
  const className = route?.params?.className ?? null;

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedVideoType, setSelectedVideoType] = useState('ALL'); // 'ALL' | 'SHORT' | 'LONG'
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [fullscreenVideo, setFullscreenVideo] = useState(null);
  const [videoList, setVideoList] = useState(() => videoService.getInitialVideos(classId) || []);
  const [isLoading, setIsLoading] = useState(() => !videoList || videoList.length === 0);
  const [refreshing, setRefreshing] = useState(false);
  const flatListRef = useRef(null);
  const isMountedRef = useRef(true);

  const hasLoadedRef = useRef(false);
  const lastFetchRef = useRef(0);
  const hasDataRef = useRef(false);
  const videoListRef = useRef([]);

  useEffect(() => {
    videoListRef.current = videoList;
    if (videoList.length > 0) hasDataRef.current = true;
  }, [videoList]);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (route?.params?.initialVideo) {
      setFullscreenVideo(route.params.initialVideo);
    }
  }, [route?.params?.initialVideo]);

  const loadVideos = useCallback(async (forceRefresh = false) => {
    try {
      const now = Date.now();

      if (
        !forceRefresh &&
        videoListRef.current.length > 0 &&
        now - lastFetchRef.current < CACHE_TTL
      ) {
        if (isMountedRef.current) setIsLoading(false);
        return;
      }

      const data = await videoService.fetchVideos({ forceRefresh, classId, classKey });
      if (isMountedRef.current && Array.isArray(data)) {
        setVideoList(data);
        lastFetchRef.current = Date.now();
        preloadThumbnails(data);
      }
    } catch (e) {
      console.log('loadVideos error:', e);
    } finally {
      if (isMountedRef.current) setIsLoading(false);
    }
  }, [classId, classKey]);

  useEffect(() => {
    if (!hasLoadedRef.current) {
      hasLoadedRef.current = true;
      if (Array.isArray(videoList) && videoList.length > 0) {
        preloadThumbnails(videoList);
      }
      loadVideos(true);
    }

    // Refresh on app foreground
    const appStateSub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        loadVideos(true);
      }
    });

    // Gentle 60s background polling while screen is open
    const pollTimer = setInterval(() => {
      if (AppState.currentState === 'active') {
        loadVideos(true);
      }
    }, 60000);

    return () => {
      appStateSub?.remove?.();
      clearInterval(pollTimer);
    };
  }, [loadVideos, videoList]);

  useFocusEffect(
    useCallback(() => {
      if (!hasLoadedRef.current) return;
      const now = Date.now();
      if (!lastFetchRef.current || now - lastFetchRef.current > FOCUS_REFRESH_TTL) {
        loadVideos(false);
      }
    }, [loadVideos])
  );

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadVideos(true);
    if (isMountedRef.current) setRefreshing(false);
  }, [loadVideos]);

  const categories = useMemo(() => {
    const categoryEmojis = {
      All: '🌟',
      Stories: '📚',
      Storytelling: '📖',
      Rhymes: '🎵',
      Music: '🎶',
      Learning: '🧠',
      Educational: '🎓',
      Entertainment: '🎭',
      Animation: '🎨',
      Art: '🖌️',
      Science: '🔬',
      Documentary: '🌍',
    };

    const categoryDisplayNames = {
      All: 'All Stories',
      Stories: 'Stories',
      Storytelling: 'Storytelling',
      Rhymes: 'Rhymes',
      Music: 'Music',
      Learning: 'Learning',
      Educational: 'Educational',
      Entertainment: 'Entertainment',
      Animation: 'Animation',
      Art: 'Art',
      Science: 'Science',
      Documentary: 'Documentary',
    };

    const categorySet = new Set();
    const safeList = Array.isArray(videoList) ? videoList : [];
    safeList.forEach((v) => {
      const cat = v?.category && v.category.trim();
      if (cat) {
        categorySet.add(cat);
      }
    });

    const list = [
      {
        id: 'All',
        label: 'All Stories',
        emoji: '🌟',
      },
    ];
    categorySet.forEach((cat) => {
      list.push({
        id: cat,
        label: categoryDisplayNames[cat] || cat,
        emoji: categoryEmojis[cat] || '✨',
      });
    });

    return list;
  }, [videoList]);

  const isShortVideo = useCallback(
    (item) =>
      String(item?.video_type || '').toUpperCase() === 'SHORT' ||
      String(item?.youtube_url || '').includes('/shorts/'),
    []
  );

  const shortsCount = useMemo(
    () => videoList.filter((item) => isShortVideo(item)).length,
    [videoList, isShortVideo]
  );
  const longsCount = useMemo(
    () => videoList.filter((item) => !isShortVideo(item)).length,
    [videoList, isShortVideo]
  );

  const filteredVideos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return videoList.filter((item) => {
      if (classId !== null && classId !== undefined && classId !== '') {
        if (Number(item?.class_id) !== Number(classId)) return false;
      }
      const shortItem = isShortVideo(item);
      const matchesType =
        selectedVideoType === 'ALL' ||
        (selectedVideoType === 'SHORT' && shortItem) ||
        (selectedVideoType === 'LONG' && !shortItem);
      if (!matchesType) return false;

      const matchesCat =
        selectedCategory === 'All' ||
        (item?.category &&
          item.category.toLowerCase().trim() === selectedCategory.toLowerCase().trim());
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        (item?.title || '').toLowerCase().includes(q) ||
        (item?.category || '').toLowerCase().includes(q)
      );
    });
  }, [searchQuery, selectedCategory, selectedVideoType, videoList, isShortVideo, classId]);

  const featuredVideo = useMemo(
    () => (filteredVideos.length > 0 ? filteredVideos[0] : null),
    [filteredVideos]
  );

  // Ensure orientation and transparent status bar adapt properly on feed screen
  useFocusEffect(
    useCallback(() => {
      try {
        if (Platform.OS === 'android') {
          StatusBar.setTranslucent?.(true);
          StatusBar.setBackgroundColor?.('transparent');
          StatusBar.setBarStyle?.('dark-content');
        }
        if (!isTablet) {
          Orientation?.lockToPortrait?.();
        } else {
          Orientation?.unlockAllOrientations?.();
        }
      } catch (_) {}
      return () => {
        try {
          if (!isTablet) {
            Orientation?.lockToPortrait?.();
          } else {
            Orientation?.unlockAllOrientations?.();
          }
        } catch (_) {}
      };
    }, [isTablet])
  );

  useEffect(() => {
    return () => {
      try {
        if (!isTablet) {
          Orientation?.lockToPortrait?.();
        } else {
          Orientation?.unlockAllOrientations?.();
        }
      } catch (_) {}
    };
  }, [isTablet]);

  const handleFullscreen = useCallback((video) => {
    if (video) {
      setFullscreenVideo(video);
    }
  }, []);

  const handleCloseFullscreen = useCallback(() => {
    try {
      if (Platform.OS === 'android') {
        StatusBar.setTranslucent?.(true);
        StatusBar.setBackgroundColor?.('transparent');
        StatusBar.setBarStyle?.('dark-content');
      }
      if (!isTablet) {
        Orientation?.lockToPortrait?.();
      } else {
        Orientation?.unlockAllOrientations?.();
      }
    } catch (_) {}
    setFullscreenVideo(null);
  }, [isTablet]);

  const handleCategorySelect = useCallback((categoryId) => {
    setSelectedCategory(categoryId);
    if (flatListRef.current) {
      flatListRef.current.scrollToOffset({ offset: 0, animated: false });
    }
  }, []);

  const handleToggleSearch = useCallback(() => {
    setSearchOpen((prev) => {
      if (prev) setSearchQuery('');
      return !prev;
    });
  }, []);

  const handlePlayRandom = useCallback(() => {
    triggerHaptic('impactLight');
    const pool = filteredVideos.length > 0 ? filteredVideos : videoList;
    if (Array.isArray(pool) && pool.length > 0) {
      const randomVid = pool[Math.floor(Math.random() * pool.length)];
      handleFullscreen(randomVid);
      return;
    }
    const fallbackVid = videoService.getRandomVideo?.(selectedCategory);
    if (fallbackVid) handleFullscreen(fallbackVid);
  }, [filteredVideos, handleFullscreen, selectedCategory, videoList]);

  const handleBack = useCallback(() => {
    if (fullscreenVideo) {
      handleCloseFullscreen();
    } else {
      try {
        if (!isTablet) {
          Orientation?.lockToPortrait?.();
        } else {
          Orientation?.unlockAllOrientations?.();
        }
      } catch (_) {}
      navigation.goBack();
    }
  }, [fullscreenVideo, handleCloseFullscreen, isTablet, navigation]);

  const handleDownloadStart = useCallback((videoId) => {
    console.log('Download started for video:', videoId);
  }, []);

  const keyExtractor = useCallback(
    (item, index) => String(item?.dbId || item?.id || index),
    []
  );

  const renderItem = useCallback(
    ({ item, index }) =>
      isShortVideo(item) ? (
        <ShortsCard
          index={index}
          cardWidth={cardWidth}
          item={item}
          onPress={handleFullscreen}
        />
      ) : (
        <VideoCard
          index={index}
          cardWidth={cardWidth}
          item={item}
          onDownloadStart={handleDownloadStart}
          onFullscreen={handleFullscreen}
        />
      ),
    [cardWidth, handleDownloadStart, handleFullscreen, isShortVideo]
  );

  const showSpotlight = Boolean(!searchOpen && !isLandscape && featuredVideo);
  const spotlightHeight = isCompactPhone ? 104 : 112;
  const spotlightThumbWidth = isCompactPhone ? 96 : 118;
  const spotlightThumbHeight = Math.round((spotlightThumbWidth * 9) / 16);

  const renderHeader = useCallback(() => {
    if (filteredVideos.length === 0) return null;

    const featuredThumb = featuredVideo
      ? featuredVideo.thumbnail
        ? resolveImageUrl(featuredVideo.thumbnail)
        : getYoutubeThumbUrl(featuredVideo.id, 'mqdefault')
      : null;

    return (
      <View style={styles.listHeaderWrap}>
        {showSpotlight && featuredVideo && (
          <TouchableOpacity
            activeOpacity={0.92}
            onPress={() => handleFullscreen(featuredVideo)}
            style={[styles.spotlightWrapper, { minHeight: spotlightHeight }]}
            accessible
            accessibilityRole="button"
            accessibilityLabel={`Watch featured video ${featuredVideo.title || ''}`}
          >
            <LinearGradient
              colors={['#A46EFF', '#8243F5', '#6D28D9']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.spotlightCard}
            >
              <View style={styles.spotlightLeftCol}>
                <View style={styles.spotlightTagRow}>
                  <View style={styles.spotlightBadgePill}>
                    <MaterialIcons name="auto-awesome" size={12} color="#FEF08A" />
                    <Text style={styles.spotlightBadgeText} maxFontSizeMultiplier={1.1}>
                      Featured Pick
                    </Text>
                  </View>
                  <View style={styles.spotlightDurationPill}>
                    <Text style={styles.spotlightDurationText} maxFontSizeMultiplier={1.1}>
                      {featuredVideo.duration || '01:00'}
                    </Text>
                  </View>
                </View>

                <Text
                  style={[
                    styles.spotlightTitle,
                    isCompactPhone && styles.spotlightTitleCompact,
                  ]}
                  numberOfLines={2}
                  maxFontSizeMultiplier={1.15}
                >
                  {featuredVideo.title || 'KahaniLand Video'}
                </Text>

                <View style={styles.spotlightActionRow}>
                  <View style={styles.spotlightPlayPill}>
                    <MaterialIcons name="play-arrow" size={14} color="#6D28D9" />
                    <Text style={styles.spotlightPlayText} maxFontSizeMultiplier={1.1}>
                      Watch Now
                    </Text>
                  </View>
                  {Boolean(featuredVideo.category) && (
                    <Text
                      style={styles.spotlightCategoryText}
                      numberOfLines={1}
                      maxFontSizeMultiplier={1.1}
                    >
                      {featuredVideo.category}
                    </Text>
                  )}
                </View>
              </View>

              {Boolean(featuredThumb) && (
                <View
                  style={[
                    styles.spotlightThumbFrame,
                    { width: spotlightThumbWidth, height: spotlightThumbHeight },
                  ]}
                >
                  <Image
                    source={{ uri: featuredThumb, cache: 'force-cache' }}
                    style={styles.spotlightThumbImg}
                    resizeMode="cover"
                    fadeDuration={0}
                  />
                  <View style={styles.spotlightThumbPlayOverlay} pointerEvents="none">
                    <View style={styles.spotlightThumbPlayCircle}>
                      <MaterialIcons name="play-arrow" size={18} color="#7C3AED" />
                    </View>
                  </View>
                </View>
              )}
            </LinearGradient>
          </TouchableOpacity>
        )}

        {/* Section Header matching HomeScreen */}
        <View style={styles.sectionHeaderRow}>
          <TouchableOpacity
            onPress={() => setSelectedVideoType('ALL')}
            activeOpacity={0.85}
            style={styles.sectionTitleRow}
            accessible
            accessibilityRole="button"
            accessibilityLabel="Show all videos"
          >
            <View style={styles.sectionPlayCircle}>
              <MaterialIcons name="play-arrow" size={15} color="#FFFFFF" />
            </View>
            <Text
              numberOfLines={1}
              style={styles.sectionTitle}
              maxFontSizeMultiplier={1.15}
            >
              {selectedCategory === 'All' ? (className ? `${className} Videos` : 'Explore Videos') : selectedCategory}
            </Text>
          </TouchableOpacity>

          <View style={styles.typeTabsInlineRow}>
            {[
              { key: 'SHORT', label: `⚡ Shorts (${shortsCount})` },
              { key: 'LONG', label: `🎬 Long (${longsCount})` },
            ].map((tab) => {
              const active = selectedVideoType === tab.key;
              return (
                <TouchableOpacity
                  key={tab.key}
                  onPress={() =>
                    setSelectedVideoType((prev) => (prev === tab.key ? 'ALL' : tab.key))
                  }
                  activeOpacity={0.85}
                  style={[styles.typeTabChip, active && styles.typeTabChipActive]}
                  accessible
                  accessibilityRole="button"
                  accessibilityLabel={tab.label}
                >
                  <Text
                    style={[styles.typeTabText, active && styles.typeTabTextActive]}
                    maxFontSizeMultiplier={1.1}
                  >
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </View>
    );
  }, [
    featuredVideo,
    filteredVideos.length,
    handleFullscreen,
    isCompactPhone,
    longsCount,
    selectedCategory,
    selectedVideoType,
    shortsCount,
    showSpotlight,
    spotlightHeight,
    spotlightThumbHeight,
    spotlightThumbWidth,
  ]);

  const renderEmpty = useCallback(() => {
    if (!hasDataRef.current && isLoading) {
      return (
        <MagicLoadingView
          emoji="🎬"
          title="Loading videos..."
          subtitle="Fetching fun KahaniLand stories & rhymes!"
          accentColor="#7C3AED"
          style={styles.emptyContainer}
        />
      );
    }
    return (
      <MagicEmptyState
        emoji="🎞️"
        title={searchQuery.trim() ? 'No matching videos' : 'No videos in this category'}
        subtitle={
          searchQuery.trim()
            ? 'Try another search word or clear the filter!'
            : 'Try selecting another category to explore more videos!'
        }
        accentColor="#7C3AED"
        style={styles.emptyContainer}
      />
    );
  }, [isLoading, searchQuery]);

  const renderFooter = useCallback(
    () => <View style={styles.listFooterSpacer} />,
    []
  );

  const headerTopPadding = isLandscape
    ? Math.max(insets?.top || 8, 8)
    : Math.max(
        (statusBarHeight ||
          topInset ||
          (Platform.OS === 'android' ? StatusBar.currentHeight || 22 : 22)) + 6,
        18
      );
  const headerBtnSize = isCompactPhone ? 36 : 38;
  const brandLogoHeight = isCompactPhone ? 34 : 38;
  const brandLogoWidth = Math.round(brandLogoHeight * 1.45);

  return (
    <View style={styles.screenRoot}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="transparent"
        translucent={true}
      />
      <View
        style={[
          styles.screenContent,
          fullscreenVideo ? styles.screenHiddenBehindModal : null,
        ]}
        pointerEvents={fullscreenVideo ? 'none' : 'auto'}
      >
        <LinearGradient
          colors={['#ECE4FF', '#F3EEFF', '#EDE6FF']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={styles.backgroundImage}
        >
          <View style={styles.ambientCloudTopRight} pointerEvents="none" />
          <View style={styles.ambientCloudTopLeft} pointerEvents="none" />

          <View
            style={[
              styles.safeArea,
              {
                paddingLeft: leftInset,
                paddingRight: rightInset,
              },
            ]}
          >
            <View style={[styles.container, { maxWidth: CONTENT_MAX_WIDTH }]}>

              {/* Top Navigation Bar matching HomeScreen */}
              <View style={[styles.topNavBar, { paddingTop: headerTopPadding }]}>
                <View style={styles.topNavBarRow}>
                  <View style={styles.topHeaderLeft}>
                    <AnimatedPressable
                      onPress={handleBack}
                      style={[
                        styles.headerCircleBtn,
                        {
                          width: headerBtnSize,
                          height: headerBtnSize,
                          borderRadius: headerBtnSize / 2,
                        },
                      ]}
                      activeOpacity={0.85}
                      scaleTo={0.9}
                      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                      accessibilityLabel="Go back"
                    >
                      <MaterialIcons name="arrow-back" size={20} color="#1E1B4B" />
                    </AnimatedPressable>

                    <Image
                      source={LOGO_IMAGE}
                      style={{ width: brandLogoWidth, height: brandLogoHeight }}
                      resizeMode="contain"
                      fadeDuration={0}
                    />
                  </View>

                  <View style={styles.topHeaderRight}>
                    <TouchableOpacity
                      onPress={handlePlayRandom}
                      activeOpacity={0.85}
                      style={[
                        styles.headerCircleBtn,
                        {
                          width: headerBtnSize,
                          height: headerBtnSize,
                          borderRadius: headerBtnSize / 2,
                        },
                      ]}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      accessible
                      accessibilityRole="button"
                      accessibilityLabel="Play random video"
                    >
                      <MaterialIcons name="shuffle" size={19} color="#7C3AED" />
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={handleToggleSearch}
                      activeOpacity={0.85}
                      style={[
                        styles.searchCircleBtnWrap,
                        { borderRadius: headerBtnSize / 2 },
                      ]}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      accessible
                      accessibilityRole="button"
                      accessibilityLabel="Search videos"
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
                        <MaterialIcons
                          name={searchOpen ? 'close' : 'search'}
                          size={19}
                          color="#FFFFFF"
                        />
                      </LinearGradient>
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Expandable Search Bar matching HomeScreen */}
                {searchOpen && (
                  <View style={styles.searchBarContainer}>
                    <MaterialIcons
                      name="search"
                      size={18}
                      color="#7C3AED"
                      style={styles.searchInputIcon}
                    />
                    <TextInput
                      value={searchQuery}
                      onChangeText={setSearchQuery}
                      placeholder="Search stories, rhymes, learning..."
                      placeholderTextColor="#94A3B8"
                      style={styles.searchInput}
                      autoFocus
                      returnKeyType="search"
                    />
                    {searchQuery.length > 0 && (
                      <TouchableOpacity
                        onPress={() => setSearchQuery('')}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                        accessibilityLabel="Clear search"
                      >
                        <MaterialIcons name="cancel" size={18} color="#94A3B8" />
                      </TouchableOpacity>
                    )}
                  </View>
                )}
              </View>

              {/* Category Filter Chips Strip */}
              <View style={styles.headerBlock}>
                <ScrollView
                  horizontal
                  contentContainerStyle={styles.filters}
                  showsHorizontalScrollIndicator={false}
                  bounces={true}
                >
                  {categories.map((category) => (
                    <CategoryChip
                      key={category.id}
                      category={category}
                      isActive={selectedCategory === category.id}
                      onSelect={handleCategorySelect}
                    />
                  ))}
                </ScrollView>
              </View>

              <FlatList
                ref={flatListRef}
                data={filteredVideos}
                key={columns}
                numColumns={columns}
                keyExtractor={keyExtractor}
                ListHeaderComponent={renderHeader}
                contentContainerStyle={[
                  styles.grid,
                  {
                    paddingTop: 4,
                    paddingBottom: Math.max(bottomInset + 20, 24),
                  },
                ]}
                columnWrapperStyle={styles.gridRow}
                ItemSeparatorComponent={null}
                renderItem={renderItem}
                initialNumToRender={8}
                maxToRenderPerBatch={6}
                windowSize={5}
                updateCellsBatchingPeriod={40}
                removeClippedSubviews={Platform.OS === 'android'}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={renderEmpty}
                ListFooterComponent={renderFooter}
                refreshControl={
                  <RefreshControl
                    refreshing={refreshing}
                    onRefresh={handleRefresh}
                    tintColor="#7C3AED"
                    colors={['#8B5CF6', '#6D28D9']}
                  />
                }
                scrollEventThrottle={16}
                decelerationRate="normal"
              />
            </View>
          </View>
        </LinearGradient>
      </View>

      <FullscreenVideoPlayer
        visible={!!fullscreenVideo}
        video={fullscreenVideo}
        onClose={handleCloseFullscreen}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screenRoot: {
    flex: 1,
    backgroundColor: '#ECE4FF',
  },
  screenContent: {
    flex: 1,
  },
  screenHiddenBehindModal: {
    opacity: 0,
  },
  backgroundImage: { flex: 1, width: '100%', height: '100%' },
  safeArea: { flex: 1, backgroundColor: 'transparent' },
  container: {
    flex: 1,
    width: '100%',
    alignSelf: 'center',
  },

  // Top Header Bar (matching HomeScreen)
  topNavBar: {
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingBottom: 6,
    backgroundColor: 'transparent',
    zIndex: 10,
  },
  topNavBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.14,
    shadowRadius: 6,
    elevation: 4,
  },
  searchCircleBtnWrap: {
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
    shadowRadius: 8,
    elevation: 5,
  },
  searchCircleBtn: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Expandable Search Bar (matching HomeScreen)
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === 'ios' ? 10 : 4,
    marginTop: 8,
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

  // Category Chips Strip
  headerBlock: {
    paddingBottom: 2,
    backgroundColor: 'transparent',
  },
  filters: {
    gap: 8,
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingVertical: 8,
    alignItems: 'center',
  },
  filterTouchable: {
    borderRadius: 22,
  },
  filter: {
    paddingLeft: 8,
    paddingRight: 14,
    paddingVertical: 7,
    borderRadius: 22,
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
  },
  filterInactive: {
    borderWidth: 1.5,
    borderColor: '#E9D5FF',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  filterActive: {
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 6,
  },
  filterEmojiBubble: {
    width: 26,
    height: 26,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 7,
  },
  filterEmojiBubbleActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.5)',
  },
  filterEmojiBubbleInactive: {
    backgroundColor: 'rgba(124, 58, 237, 0.09)',
    borderWidth: 1,
    borderColor: 'rgba(124, 58, 237, 0.14)',
  },
  filterEmoji: {
    fontSize: 13.5,
  },
  filterText: {
    color: '#1E1B4B',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  filterTextActive: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 13,
    letterSpacing: 0.25,
  },
  filterActiveDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#FFFFFF',
    marginLeft: 6,
  },

  // List Header (Spotlight + Section Header)
  listHeaderWrap: {
    width: '100%',
  },
  spotlightWrapper: {
    borderRadius: 20,
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.22,
    shadowRadius: 10,
    elevation: 6,
    marginTop: 2,
    marginBottom: 12,
  },
  spotlightCard: {
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.35)',
  },
  spotlightLeftCol: {
    flex: 1,
    justifyContent: 'center',
    gap: 6,
  },
  spotlightTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  spotlightBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 10,
  },
  spotlightBadgeText: {
    color: '#FFFFFF',
    fontSize: 10.5,
    fontWeight: '800',
  },
  spotlightDurationPill: {
    backgroundColor: 'rgba(30, 27, 75, 0.32)',
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 8,
  },
  spotlightDurationText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  spotlightTitle: {
    color: '#FFFFFF',
    fontSize: 14.5,
    fontWeight: '800',
    lineHeight: 19,
  },
  spotlightTitleCompact: {
    fontSize: 13.5,
    lineHeight: 17.5,
  },
  spotlightActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  spotlightPlayPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    flexShrink: 0,
  },
  spotlightPlayText: {
    color: '#6D28D9',
    fontSize: 11,
    fontWeight: '800',
  },
  spotlightCategoryText: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 11,
    fontWeight: '700',
    flexShrink: 1,
  },
  spotlightThumbFrame: {
    borderRadius: 14,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.9)',
    overflow: 'hidden',
    backgroundColor: '#1E1B4B',
    position: 'relative',
    flexShrink: 0,
  },
  spotlightThumbImg: {
    width: '100%',
    height: '100%',
  },
  spotlightThumbPlayOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.14)',
  },
  spotlightThumbPlayCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Section Header (matching HomeScreen)
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    minHeight: 34,
    paddingVertical: 4,
    marginBottom: 8,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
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
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#1E1B4B',
    flexShrink: 1,
  },

  // Grid & Pastel Video Cards (matching HomeScreen VideoStripCard)
  grid: {
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: 6,
    paddingBottom: 20,
  },
  gridRow: {
    justifyContent: 'space-between',
    alignItems: 'stretch',
    marginBottom: GRID_GAP,
    gap: GRID_GAP,
  },
  listFooterSpacer: {
    height: 16,
  },

  videoCard: {
    borderRadius: 20,
    padding: 6,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  videoCardInnerTouch: {
    flex: 1,
    justifyContent: 'space-between',
  },
  videoBox: {
    alignItems: 'center',
    backgroundColor: '#1E1B4B',
    justifyContent: 'center',
    overflow: 'hidden',
    width: '100%',
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    position: 'relative',
  },
  placeholderBg: {
    backgroundColor: '#1E1B4B',
  },
  thumbnail: {
    height: '100%',
    width: '100%',
    resizeMode: 'cover',
  },
  thumbGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '38%',
  },
  playOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playButton: {
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    borderColor: '#E9D5FF',
    borderRadius: 19,
    borderWidth: 1.5,
    height: 36,
    justifyContent: 'center',
    width: 36,
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.28,
    shadowRadius: 6,
    elevation: 6,
  },
  duration: {
    backgroundColor: 'rgba(30, 27, 75, 0.82)',
    borderRadius: 8,
    bottom: 5,
    paddingHorizontal: 6,
    paddingVertical: 2,
    position: 'absolute',
    right: 5,
  },
  durationText: {
    color: '#FFFFFF',
    fontSize: 9.5,
    fontWeight: '800',
  },
  videoInfoCompact: {
    flex: 1,
    minHeight: CARD_INFO_HEIGHT - 4,
    paddingHorizontal: 3,
    paddingTop: 6,
    paddingBottom: 2,
    justifyContent: 'space-between',
    gap: 5,
  },
  videoTitleCompact: {
    color: '#1E1B4B',
    fontSize: 12,
    fontWeight: '800',
    lineHeight: 16,
  },
  videoMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  categoryBadgeSmall: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    flexShrink: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  categoryBadgeText: {
    fontSize: 9.5,
    fontWeight: '800',
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flexShrink: 0,
  },
  videoViewsPill: {
    backgroundColor: 'rgba(255, 255, 255, 0.78)',
    borderRadius: 9,
    paddingHorizontal: 5,
    paddingVertical: 2,
  },
  videoViewsText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#475569',
  },
  actionButtonSmall: {
    padding: 3,
    backgroundColor: '#FFFFFF',
    borderRadius: 11,
    borderWidth: 1,
    borderColor: '#E9D5FF',
    minWidth: 23,
    minHeight: 23,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  downloadingButtonSmall: {
    minWidth: 34,
    backgroundColor: '#7C3AED',
    borderColor: '#7C3AED',
  },
  downloadProgressContainer: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  downloadProgressBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 10,
  },
  progressText: {
    fontSize: 7.5,
    color: '#FFFFFF',
    fontWeight: '800',
    zIndex: 1,
  },

  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    gap: 12,
  },
  fullscreenContainer: {
    flex: 1,
    backgroundColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullscreenVideoContainer: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000000',
  },
  fullscreenPlayerFill: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: '#000000',
  },
  playerAspectBox: {
    backgroundColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  playerAspectLandscape: {
    width: '100%',
    height: '100%',
  },
  fullscreenControlsBar: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 100,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  fullscreenControlsBarPortrait: {
    top: Platform.OS === 'android' ? 32 : 44,
  },
  fullscreenControlsBarLandscape: {
    top: 14,
    left: 20,
    right: 20,
  },
  fullscreenButtonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  fullscreenActionButton: {
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    borderRadius: 22,
    padding: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  fullscreenCloseButton: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  closeButtonGradient: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  fullscreenTitleContainer: {
    flex: 1,
    marginRight: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  titlePortrait: {
    maxWidth: '70%',
  },
  titleLandscape: {
    maxWidth: '75%',
  },
  fullscreenTitleText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  webViewLoader: {
    ...StyleSheet.absoluteFillObject,
  },
  typeTabsInlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 0,
  },
  typeTabChip: {
    paddingHorizontal: 10,
    paddingVertical: 4.5,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderWidth: 1,
    borderColor: '#DDD6FE',
  },
  typeTabChipActive: {
    backgroundColor: '#7C3AED',
    borderColor: '#6D28D9',
  },
  typeTabText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#5B21B6',
  },
  typeTabTextActive: {
    color: '#FFFFFF',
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