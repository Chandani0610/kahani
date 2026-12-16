import React, { memo, useCallback, useState, useRef, useEffect, useMemo } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Modal,
  BackHandler,
  StatusBar,
  useWindowDimensions,
  Animated,
  Easing,
} from 'react-native';
import Orientation from 'react-native-orientation-locker';
import { WebView } from 'react-native-webview';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import {
  borderRadius,
  fontSize,
  isTablet,
  responsiveHeight,
  responsiveWidth,
  spacing,
} from '../../utils/responsive';

import { useFocusEffect } from '@react-navigation/native';
import videoService, { extractYouTubeId, OFFICIAL_CHANNEL_VIDEO_IDS } from '../../services/videoService';
import { resolveImageUrl } from '../../config/env';
import { useScreenInsets } from '../../hooks/useScreenInsets';
import { useReducedMotion } from '../../components/AnimatedUI';

const YOUTUBE_ORIGIN = 'https://www.youtube-nocookie.com';

/**
 * Robust YouTube ID extractor for strings, URLs, or video objects.
 */
export const getVideoYouTubeId = (videoItem) => {
  if (!videoItem) return null;
  if (typeof videoItem === 'string') {
    return extractYouTubeId(videoItem);
  }
  return (
    extractYouTubeId(videoItem.youtube_url) ||
    extractYouTubeId(videoItem.youtube_id) ||
    extractYouTubeId(videoItem.id) ||
    extractYouTubeId(videoItem.url) ||
    null
  );
};

// Preload thumbnail images into memory cache
const preloadThumbnails = (videos) => {
  if (!Array.isArray(videos) || videos.length === 0) return;
  try {
    if (typeof Image === 'undefined' || !Image || typeof Image.prefetch !== 'function') return;
    videos.slice(0, 10).forEach((video) => {
      const yId = getVideoYouTubeId(video);
      const url = video?.thumbnail
        ? resolveImageUrl(video.thumbnail)
        : (yId ? `https://img.youtube.com/vi/${yId}/mqdefault.jpg` : null);
      if (url && typeof url === 'string') {
        try {
          Image.prefetch(url)?.catch?.(() => {});
        } catch (_) {}
      }
    });
  } catch (_) {}
};

// YouTube Player Component with direct iframe fallback + YouTube IFrame API integration
const YouTubePlayer = memo(({ videoId, width, height, onEnd, onLoadStart, onLoadEnd, isFullscreen }) => {
  const webViewRef = useRef(null);
  const [isLoading, setIsLoading] = useState(true);
  const hasLoadedInitiallyRef = useRef(false);
  const fadeAnim = useRef(new Animated.Value(1)).current;

  const cleanVideoId = useMemo(() => {
    if (!videoId) return 'ep7wNxSP-rM';
    const raw = typeof videoId === 'object' ? (videoId?.id || videoId?.youtube_url) : videoId;
    return getVideoYouTubeId(raw) || (typeof raw === 'string' && raw.length === 11 ? raw : 'ep7wNxSP-rM');
  }, [videoId]);

  // Fast responsive HTML player with immediate iframe rendering + YouTube API integration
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
        <style>
          * { margin:0; padding:0; box-sizing:border-box; }
          html, body { width:100%; height:100%; background:#000000; overflow:hidden; }
          #player { width:100%; height:100%; position:absolute; top:0; left:0; border:none; background:#000000; }
        </style>
      </head>
      <body>
        <iframe
          id="player"
          width="100%"
          height="100%"
          src="https://www.youtube-nocookie.com/embed/${cleanVideoId}?autoplay=1&playsinline=1&controls=1&rel=0&modestbranding=1&enablejsapi=1&origin=https://www.youtube-nocookie.com&widget_referrer=https://www.youtube-nocookie.com"
          title="KahaniLand Video"
          frameborder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowfullscreen
          onload="if(window.ReactNativeWebView){window.ReactNativeWebView.postMessage('iframe_loaded');}"
        ></iframe>
        <script>
          var tag = document.createElement('script');
          tag.src = "https://www.youtube.com/iframe_api";
          var firstScriptTag = document.getElementsByTagName('script')[0];
          firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);

          var player;
          function onYouTubeIframeAPIReady() {
            try {
              player = new YT.Player('player', {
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
            } catch(e) {
              if (window.ReactNativeWebView) {
                window.ReactNativeWebView.postMessage('ready');
              }
            }
          }

          setTimeout(function() {
            if (window.ReactNativeWebView) {
              window.ReactNativeWebView.postMessage('ready');
            }
          }, 1800);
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
        duration: 250,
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
          if (
            url.startsWith('https://www.youtube-nocookie.com') ||
            url.startsWith('https://www.youtube.com/embed') ||
            url.startsWith('https://www.youtube.com/s/player') ||
            url.startsWith('https://www.youtube.com/iframe_api') ||
            url.includes('googlevideo.com') ||
            url.includes('ytimg.com') ||
            url === 'about:blank' ||
            url.startsWith('data:')
          ) {
            return true;
          }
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
            <ActivityIndicator size="large" color="#6C48DF" />
          </View>
        </Animated.View>
      )}
    </View>
  );
});

// Fullscreen Video Player Component with Smooth Rotation & Controls
export const FullscreenVideoPlayer = memo(({ video, videoId: propVideoId, visible, onClose }) => {
  const { width, height } = useWindowDimensions();
  const { top: topInset } = useScreenInsets();
  const isLandscape = width > height;
  const [showControls, setShowControls] = useState(true);
  const controlsTimerRef = useRef(null);
  const controlsOpacity = useRef(new Animated.Value(1)).current;
  const isControlsVisibleRef = useRef(true);

  const videoId = useMemo(() => {
    if (!video && !propVideoId) return null;
    const target = video || propVideoId;
    return getVideoYouTubeId(target) || (typeof target === 'string' && target.length === 11 ? target : 'ep7wNxSP-rM');
  }, [video, propVideoId]);

  const videoTitle = useMemo(() => {
    if (!video && !propVideoId) return 'KahaniLand Video';
    if (typeof video === 'object' && video?.title) {
      return video.title;
    }
    return 'KahaniLand Video';
  }, [video, propVideoId]);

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

  useEffect(() => {
    if (visible) {
      try {
        Orientation?.unlockAllOrientations?.();
      } catch (_) {}
      resetControlsTimer();
    }
    return () => {
      if (controlsTimerRef.current) clearTimeout(controlsTimerRef.current);
      try {
        Orientation?.lockToPortrait?.();
      } catch (_) {}
    };
  }, [visible, resetControlsTimer]);

  const handleClose = useCallback(() => {
    try {
      Orientation?.lockToPortrait?.();
    } catch (_) {}
    onClose();
  }, [onClose]);

  const handleToggleOrientation = useCallback(() => {
    try {
      if (isLandscape) {
        Orientation?.lockToPortrait?.();
      } else {
        Orientation?.lockToLandscape?.();
      }
    } catch (_) {}
    resetControlsTimer();
  }, [isLandscape, resetControlsTimer]);

  useEffect(() => {
    if (!visible) return;
    const onHardwareBack = () => {
      handleClose();
      return true;
    };
    const subscription = BackHandler.addEventListener('hardwareBackPress', onHardwareBack);
    return () => subscription.remove();
  }, [visible, handleClose]);

  if (!visible || (!video && !propVideoId)) return null;

  return (
    <Modal
      visible={visible}
      transparent={false}
      animationType="fade"
      statusBarTranslucent={false}
      supportedOrientations={['portrait', 'portrait-upside-down', 'landscape', 'landscape-left', 'landscape-right']}
      onRequestClose={handleClose}
    >
      <View style={styles.fullscreenContainer}>
        <View
          style={[StyleSheet.absoluteFill, { backgroundColor: '#000000' }]}
          pointerEvents="none"
        />
        <StatusBar hidden={true} translucent={false} backgroundColor="#000000" />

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
            <View
              style={[
                styles.fullscreenTitleContainer,
                isLandscape ? styles.titleLandscape : styles.titlePortrait,
              ]}
            >
              <Text style={styles.fullscreenTitle} numberOfLines={1}>
                {videoTitle}
              </Text>
            </View>

            <View style={styles.fullscreenButtonsRow}>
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

              <TouchableOpacity
                style={styles.fullscreenCloseButton}
                onPress={handleClose}
                activeOpacity={0.7}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <LinearGradient
                  colors={['#FF6B6B', '#FF8E53']}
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

const BORDER_COLORS = ['#FF4D4D', '#00E5FF', '#FFB300', '#B388FF', '#00E676', '#FF4081'];
const GENRE_TAGS = ['Moral Story', 'Bhakti Kahani', 'Animated Story', 'Friendship Story', 'Magic Tale', 'Bedtime Story', 'Fairy Tale'];

const TrainVideoCard = memo(({ item, index = 0, cardWidth: propCardWidth, onFullscreenPress }) => {
  const getThumbnailUrl = useCallback((videoItem) => {
    if (!videoItem) return 'https://img.youtube.com/vi/ep7wNxSP-rM/mqdefault.jpg';
    let url = videoItem.thumbnail ? resolveImageUrl(videoItem.thumbnail) : null;
    const yId = getVideoYouTubeId(videoItem);

    if (url && typeof url === 'string') {
      if (url.includes('img.youtube.com')) {
        url = url.replace(/\/hqdefault\.jpg|\/sddefault\.jpg/, '/mqdefault.jpg');
      }
      return url;
    }

    if (yId) {
      return `https://img.youtube.com/vi/${yId}/mqdefault.jpg`;
    }
    if (videoItem.id && typeof videoItem.id === 'string' && videoItem.id.startsWith('http')) {
      return videoItem.id;
    }
    return 'https://img.youtube.com/vi/ep7wNxSP-rM/mqdefault.jpg';
  }, []);

  const [thumbUri, setThumbUri] = useState(() => getThumbnailUrl(item));
  const reducedMotion = useReducedMotion();
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const enterAnim = useRef(new Animated.Value(reducedMotion ? 1 : 0)).current;

  useEffect(() => {
    setThumbUri(getThumbnailUrl(item));
  }, [item, getThumbnailUrl]);

  useEffect(() => {
    if (reducedMotion) {
      enterAnim.setValue(1);
      return;
    }
    Animated.timing(enterAnim, {
      toValue: 1,
      duration: 280,
      delay: Math.min(index * 55, 220),
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [enterAnim, index, reducedMotion]);

  const cardWidth = propCardWidth || Math.round(responsiveWidth(46));
  const innerCardWidth = Math.max(Math.round(cardWidth - spacing(1.5)), 120);
  const videoHeight = Math.round((innerCardWidth * 9) / 16);

  const borderColor = BORDER_COLORS[index % BORDER_COLORS.length];
  const genreTag = item?.category || item?.genre || GENRE_TAGS[index % GENRE_TAGS.length];

  const handleCardPress = useCallback(() => {
    if (onFullscreenPress && item) {
      onFullscreenPress(item);
    }
  }, [item, onFullscreenPress]);

  const handlePressIn = useCallback(() => {
    if (reducedMotion) return;
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      friction: 8,
      tension: 100,
      useNativeDriver: true,
    }).start();
  }, [scaleAnim, reducedMotion]);

  const handlePressOut = useCallback(() => {
    if (reducedMotion) return;
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 8,
      tension: 100,
      useNativeDriver: true,
    }).start();
  }, [scaleAnim, reducedMotion]);

  const enterTranslateX = enterAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [18, 0],
  });

  return (
    <Animated.View
      style={[
        styles.cardWrapper,
        {
          opacity: enterAnim,
          transform: [
            { translateX: reducedMotion ? 0 : enterTranslateX },
            { scale: scaleAnim },
          ],
        },
      ]}
    >
      <TouchableOpacity
        activeOpacity={0.88}
        delayPressIn={0}
        delayPressOut={0}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        onPress={handleCardPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
      >
        <View 
          style={[
            styles.card,
            {
              width: cardWidth,
            }
          ]}
        >
          <View style={[styles.videoBox, { height: videoHeight, borderColor: borderColor }]}>
            <Image
              fadeDuration={0}
              progressiveRenderingEnabled={true}
              onError={() => {
                const yId = getVideoYouTubeId(item);
                if (yId && thumbUri !== `https://img.youtube.com/vi/${yId}/mqdefault.jpg`) {
                  setThumbUri(`https://img.youtube.com/vi/${yId}/mqdefault.jpg`);
                } else if (thumbUri !== 'https://img.youtube.com/vi/ep7wNxSP-rM/mqdefault.jpg') {
                  setThumbUri('https://img.youtube.com/vi/ep7wNxSP-rM/mqdefault.jpg');
                }
              }}
              resizeMode="cover"
              source={{ uri: thumbUri }}
              style={styles.thumbnail}
            />

            <View style={styles.hdBadge} pointerEvents="none">
              <Text style={styles.hdBadgeText}>HD</Text>
            </View>

            <View style={styles.playOverlay} pointerEvents="none">
              <LinearGradient
                colors={['#FF6B6B', '#FF8E53']}
                style={styles.playButton}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <MaterialIcons name="play-arrow" size={isTablet() ? 32 : 24} color="#FFFFFF" />
              </LinearGradient>
            </View>
            <View style={styles.cardGlossLine} pointerEvents="none" />
          </View>

          <View style={styles.genreTagPill} pointerEvents="none">
            <LinearGradient
              colors={['#FFE082', '#FFB74D']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.genreTagGradient}
            >
              <Text style={styles.genreTagText} numberOfLines={1}>
                {genreTag}
              </Text>
            </LinearGradient>
          </View>

          <View style={styles.wheelsRow} pointerEvents="none">
            <View style={styles.wheel} />
            <View style={styles.wheelAxle} />
            <View style={styles.wheel} />
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
});

const filterValidVideos = (list) => {
  if (!Array.isArray(list)) return [];
  return list.filter((v) => {
    const yId = getVideoYouTubeId(v);
    return Boolean(yId) && OFFICIAL_CHANNEL_VIDEO_IDS.has(yId);
  });
};

export default function TrainVideo({ onVideoPress, onViewAllPress, onFullscreenChange, isPlaying = false }) {
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const [videoList, setVideoList] = useState(() => {
    const initial = videoService.getInitialVideos() || [];
    const filtered = filterValidVideos(initial);
    return filtered.length > 0 ? filtered : initial;
  });
  const [fullscreenVideo, setFullscreenVideo] = useState(null);

  const flatListRef = useRef(null);
  const currentOffsetRef = useRef(0);
  const isInteractingRef = useRef(false);
  const isReturningRef = useRef(false);
  const isScreenFocusedRef = useRef(true);
  const scrollIntervalRef = useRef(null);
  const resumeTimerRef = useRef(null);
  const returnTimerRef = useRef(null);
  const containerWidthRef = useRef(0);
  const contentWidthRef = useRef(0);
  const hasLoadedRef = useRef(false);
  const isMountedRef = useRef(true);

  // Screen layout constants
  const screenPortraitWidth = Math.min(windowWidth, windowHeight);
  const isTab = screenPortraitWidth >= 768;
  const isLarge = screenPortraitWidth > 1024;
  const cardWidth = isTab
    ? Math.round(screenPortraitWidth * 0.36)
    : isLarge
      ? Math.round(screenPortraitWidth * 0.30)
      : Math.round(screenPortraitWidth * 0.46);

  const snapWidth = cardWidth + spacing(3.5);

  const getMaxScroll = useCallback(() => {
    if (contentWidthRef.current > 0 && containerWidthRef.current > 0) {
      return Math.max(0, contentWidthRef.current - containerWidthRef.current);
    }
    const estimatedContentWidth = (videoList?.length || 0) * snapWidth + spacing(8);
    const estimatedContainerWidth = containerWidthRef.current || screenPortraitWidth;
    return Math.max(0, estimatedContentWidth - estimatedContainerWidth);
  }, [videoList?.length, snapWidth, screenPortraitWidth]);

  const stopAutoScroll = useCallback(() => {
    if (scrollIntervalRef.current) {
      clearInterval(scrollIntervalRef.current);
      scrollIntervalRef.current = null;
    }
  }, []);

  const handleReturnToBeginning = useCallback((maxScroll) => {
    stopAutoScroll();
    isReturningRef.current = true;

    if (returnTimerRef.current) clearTimeout(returnTimerRef.current);
    returnTimerRef.current = setTimeout(() => {
      if (!isMountedRef.current || isInteractingRef.current) {
        isReturningRef.current = false;
        return;
      }

      // Smoothly return to the beginning
      try {
        flatListRef.current?.scrollToOffset({
          offset: 0,
          animated: true,
        });
      } catch (_) {}

      // Wait for smooth return animation to settle (~800ms) plus brief beat (~400ms)
      returnTimerRef.current = setTimeout(() => {
        if (!isMountedRef.current || isInteractingRef.current) {
          isReturningRef.current = false;
          return;
        }
        currentOffsetRef.current = 0;
        isReturningRef.current = false;
        startAutoScroll();
      }, 1200);
    }, 500);
  }, [stopAutoScroll]);

  const startAutoScroll = useCallback(() => {
    stopAutoScroll();
    if (
      !isMountedRef.current ||
      !isScreenFocusedRef.current ||
      fullscreenVideo ||
      isPlaying ||
      isInteractingRef.current ||
      isReturningRef.current ||
      (videoList?.length || 0) <= 1
    ) {
      return;
    }

    const STEP = 1.6; // smooth increment in pixels
    const INTERVAL = 50; // gentle 20fps motion that frees up the JS event loop

    scrollIntervalRef.current = setInterval(() => {
      if (
        !isMountedRef.current ||
        !isScreenFocusedRef.current ||
        !flatListRef.current ||
        fullscreenVideo ||
        isPlaying ||
        isInteractingRef.current ||
        isReturningRef.current ||
        (videoList?.length || 0) <= 1
      ) {
        stopAutoScroll();
        return;
      }

      const maxScroll = getMaxScroll();
      if (maxScroll <= 1) return;

      const nextOffset = currentOffsetRef.current + STEP;

      if (nextOffset >= maxScroll) {
        currentOffsetRef.current = maxScroll;
        handleReturnToBeginning(maxScroll);
        return;
      }

      currentOffsetRef.current = nextOffset;
      try {
        flatListRef.current.scrollToOffset({
          offset: nextOffset,
          animated: false,
        });
      } catch (_) {}
    }, INTERVAL);
  }, [stopAutoScroll, fullscreenVideo, isPlaying, videoList?.length, getMaxScroll, handleReturnToBeginning]);

  const pauseAutoScroll = useCallback(() => {
    isInteractingRef.current = true;
    stopAutoScroll();
    if (returnTimerRef.current) {
      clearTimeout(returnTimerRef.current);
      returnTimerRef.current = null;
    }
    isReturningRef.current = false;
    if (resumeTimerRef.current) {
      clearTimeout(resumeTimerRef.current);
      resumeTimerRef.current = null;
    }
  }, [stopAutoScroll]);

  const queueResumeAutoScroll = useCallback((delay = 1800) => {
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = setTimeout(() => {
      if (isMountedRef.current && isScreenFocusedRef.current && !fullscreenVideo && !isPlaying) {
        isInteractingRef.current = false;
        isReturningRef.current = false;
        const maxScroll = getMaxScroll();
        if (maxScroll > 0 && currentOffsetRef.current >= maxScroll - 5) {
          handleReturnToBeginning(maxScroll);
        } else {
          startAutoScroll();
        }
      }
    }, delay);
  }, [fullscreenVideo, isPlaying, getMaxScroll, handleReturnToBeginning, startAutoScroll]);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      stopAutoScroll();
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
      if (returnTimerRef.current) clearTimeout(returnTimerRef.current);
    };
  }, [stopAutoScroll]);

  const loadVideos = useCallback(async (forceRefresh = false) => {
    try {
      const data = await videoService.fetchVideos({ forceRefresh });
      if (!isMountedRef.current) return;
      if (Array.isArray(data) && data.length > 0) {
        const validOnly = filterValidVideos(data);
        const toSet = validOnly.length > 0 ? validOnly : videoService.getInitialVideos();
        setVideoList((prev) => {
          if (
            prev.length === toSet.length &&
            prev[0]?.id === toSet[0]?.id &&
            prev[prev.length - 1]?.id === toSet[toSet.length - 1]?.id
          ) {
            return prev;
          }
          return toSet;
        });
        if (isMountedRef.current) {
          preloadThumbnails(toSet);
        }
      }
    } catch (err) {
      if (isMountedRef.current) {
        console.warn('Failed to load train videos:', err.message);
      }
    }
  }, []);

  useEffect(() => {
    preloadThumbnails(videoList);
    if (!hasLoadedRef.current) {
      hasLoadedRef.current = true;
      loadVideos(false);
    }
  }, [loadVideos]);

  useFocusEffect(
    useCallback(() => {
      isScreenFocusedRef.current = true;
      try {
        Orientation?.lockToPortrait?.();
      } catch (_) {}
      startAutoScroll();
      return () => {
        isScreenFocusedRef.current = false;
        stopAutoScroll();
      };
    }, [startAutoScroll, stopAutoScroll])
  );

  useEffect(() => {
    if (fullscreenVideo || isPlaying) {
      stopAutoScroll();
    } else {
      startAutoScroll();
    }
    return () => {
      stopAutoScroll();
    };
  }, [fullscreenVideo, isPlaying, startAutoScroll, stopAutoScroll]);

  const handleFullscreen = useCallback((video) => {
    if (onVideoPress) {
      onVideoPress(video);
    } else {
      setFullscreenVideo(video);
    }
    if (onFullscreenChange) {
      onFullscreenChange(true);
    }
  }, [onVideoPress, onFullscreenChange]);

  const handleCloseFullscreen = useCallback(() => {
    try {
      Orientation?.lockToPortrait?.();
    } catch (_) {}
    setFullscreenVideo(null);
    if (onFullscreenChange) {
      onFullscreenChange(false);
    }
  }, [onFullscreenChange]);

  useEffect(() => {
    return () => {
      try {
        Orientation?.lockToPortrait?.();
      } catch (_) {}
      if (onFullscreenChange) {
        onFullscreenChange(false);
      }
    };
  }, [onFullscreenChange]);

  useEffect(() => {
    if (!fullscreenVideo) return;
    const handleHardwareBack = () => {
      handleCloseFullscreen();
      return true;
    };
    const backSubscription = BackHandler.addEventListener('hardwareBackPress', handleHardwareBack);
    return () => backSubscription.remove();
  }, [fullscreenVideo, handleCloseFullscreen]);

  const onScroll = useCallback((event) => {
    const x = event?.nativeEvent?.contentOffset?.x;
    if (typeof x === 'number' && isInteractingRef.current) {
      currentOffsetRef.current = Math.max(0, x);
    }
  }, []);

  const onScrollBeginDrag = useCallback((event) => {
    const x = event?.nativeEvent?.contentOffset?.x;
    if (typeof x === 'number') {
      currentOffsetRef.current = Math.max(0, x);
    }
    pauseAutoScroll();
  }, [pauseAutoScroll]);

  const onScrollEndDrag = useCallback((event) => {
    const x = event?.nativeEvent?.contentOffset?.x;
    if (typeof x === 'number') {
      currentOffsetRef.current = Math.max(0, x);
    }
    const velocityX = Math.abs(event?.nativeEvent?.velocity?.x || 0);
    if (velocityX < 0.1) {
      queueResumeAutoScroll(1800);
    }
  }, [queueResumeAutoScroll]);

  const onMomentumScrollBegin = useCallback((event) => {
    const x = event?.nativeEvent?.contentOffset?.x;
    if (typeof x === 'number') {
      currentOffsetRef.current = Math.max(0, x);
    }
    pauseAutoScroll();
  }, [pauseAutoScroll]);

  const onMomentumScrollEnd = useCallback((event) => {
    const x = event?.nativeEvent?.contentOffset?.x;
    if (typeof x === 'number') {
      currentOffsetRef.current = Math.max(0, x);
    }
    queueResumeAutoScroll(1600);
  }, [queueResumeAutoScroll]);

  const handleScrollLeft = useCallback(() => {
    pauseAutoScroll();
    const maxScroll = getMaxScroll();
    const targetOffset = Math.max(0, currentOffsetRef.current - snapWidth);
    currentOffsetRef.current = targetOffset;
    try {
      flatListRef.current?.scrollToOffset({
        offset: targetOffset,
        animated: true,
      });
    } catch (_) {}
    queueResumeAutoScroll(2500);
  }, [pauseAutoScroll, getMaxScroll, snapWidth, queueResumeAutoScroll]);

  const handleScrollRight = useCallback(() => {
    pauseAutoScroll();
    const maxScroll = getMaxScroll();
    const targetOffset = Math.min(maxScroll, currentOffsetRef.current + snapWidth);
    currentOffsetRef.current = targetOffset;
    try {
      flatListRef.current?.scrollToOffset({
        offset: targetOffset,
        animated: true,
      });
    } catch (_) {}
    if (targetOffset >= maxScroll - 5) {
      if (returnTimerRef.current) clearTimeout(returnTimerRef.current);
      returnTimerRef.current = setTimeout(() => {
        handleReturnToBeginning(maxScroll);
      }, 1200);
    } else {
      queueResumeAutoScroll(2500);
    }
  }, [pauseAutoScroll, getMaxScroll, snapWidth, queueResumeAutoScroll, handleReturnToBeginning]);

  return (
    <View style={styles.section}>
      <TouchableOpacity
        style={styles.navArrowLeft}
        onPress={handleScrollLeft}
        activeOpacity={0.7}
        hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
      >
        <MaterialIcons name="chevron-left" size={24} color="#FFFFFF" />
      </TouchableOpacity>

      <FlatList
        ref={flatListRef}
        contentContainerStyle={styles.list}
        data={videoList}
        decelerationRate={Platform.OS === 'ios' ? 'fast' : 0.98}
        horizontal={true}
        initialNumToRender={videoList.length || 10}
        keyExtractor={(item, index) => String(item?.dbId || item?.id || index)}
        maxToRenderPerBatch={10}
        nestedScrollEnabled={true}
        removeClippedSubviews={false}
        renderItem={({ item, index }) => (
          <TrainVideoCard
            item={item}
            index={index}
            onFullscreenPress={handleFullscreen}
            cardWidth={cardWidth}
          />
        )}
        showsHorizontalScrollIndicator={true}
        persistentScrollbar={Platform.OS === 'android'}
        scrollEventThrottle={16}
        windowSize={11}
        getItemLayout={(data, index) => ({
          length: snapWidth,
          offset: snapWidth * index,
          index,
        })}
        onLayout={(e) => {
          containerWidthRef.current = e.nativeEvent.layout.width;
        }}
        onContentSizeChange={(w) => {
          contentWidthRef.current = w;
        }}
        onTouchStart={pauseAutoScroll}
        onScroll={onScroll}
        onScrollBeginDrag={onScrollBeginDrag}
        onScrollEndDrag={onScrollEndDrag}
        onMomentumScrollBegin={onMomentumScrollBegin}
        onMomentumScrollEnd={onMomentumScrollEnd}
      />

      <TouchableOpacity
        style={styles.navArrowRight}
        onPress={handleScrollRight}
        activeOpacity={0.7}
        hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
      >
        <MaterialIcons name="chevron-right" size={24} color="#FFFFFF" />
      </TouchableOpacity>

      {!onVideoPress && fullscreenVideo && (
        <FullscreenVideoPlayer
          video={fullscreenVideo}
          visible={true}
          onClose={handleCloseFullscreen}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    flex: 1,
    backgroundColor: 'transparent',
    paddingVertical: spacing(0.5),
    position: 'relative',
  },

  list: {
    paddingHorizontal: spacing(4),
    paddingVertical: spacing(1),
  },
  cardWrapper: {
    marginRight: spacing(3.5),
    position: 'relative',
  },
  
  card: {
    backgroundColor: 'transparent',
    borderRadius: borderRadius(16),
    minHeight: responsiveHeight(10),
    paddingBottom: spacing(0.5),
    paddingHorizontal: spacing(1),
    position: 'relative',
    overflow: 'visible',
  },

  videoBox: {
    alignItems: 'center',
    backgroundColor: '#E9E2F2',
    borderRadius: borderRadius(16),
    justifyContent: 'center',
    marginBottom: spacing(0.5),
    marginTop: spacing(0.5),
    overflow: 'hidden',
    width: '100%',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.95)',
    shadowColor: '#5B3794',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 6,
    elevation: 4,
    position: 'relative',
  },
  cardGlossLine: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.65)',
  },
  
  thumbnail: {
    height: '100%',
    width: '100%',
  },
  
  imageLoader: {
    alignItems: 'center',
    bottom: 0,
    justifyContent: 'center',
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  
  playOverlay: {
    alignItems: 'center',
    bottom: 0,
    justifyContent: 'center',
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  
  playButton: {
    alignItems: 'center',
    borderColor: '#FFFFFF',
    borderRadius: 24,
    borderWidth: 2,
    height: isTablet() ? 52 : 42,
    justifyContent: 'center',
    width: isTablet() ? 52 : 42,
    shadowColor: '#FF6B6B',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.35,
    shadowRadius: 5,
    elevation: 4,
  },

  hdBadge: {
    position: 'absolute',
    top: 6,
    left: 6,
    backgroundColor: '#FF2A4B',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#FFFFFF',
    zIndex: 10,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
  },
  hdBadgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  genreTagPill: {
    position: 'absolute',
    bottom: -6,
    left: '8%',
    right: '8%',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 12,
  },
  genreTagGradient: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    borderWidth: 1.2,
    borderColor: '#FFF8E1',
    shadowColor: '#FFA000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 4,
    elevation: 3,
  },
  genreTagText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#5D4037',
    textAlign: 'center',
  },
  wheelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing(2),
    marginTop: 6,
  },
  wheel: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#37474F',
    borderWidth: 2,
    borderColor: '#90A4AE',
    elevation: 2,
  },
  wheelAxle: {
    flex: 1,
    height: 3,
    backgroundColor: '#546E7A',
    marginHorizontal: 4,
  },
  navArrowLeft: {
    position: 'absolute',
    left: 4,
    top: '40%',
    zIndex: 30,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(108, 72, 223, 0.88)',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
    shadowColor: '#6C48DF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
  },
  navArrowRight: {
    position: 'absolute',
    right: 4,
    top: '40%',
    zIndex: 30,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(108, 72, 223, 0.88)',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
    shadowColor: '#6C48DF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
  },
  
  webViewLoader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.25)',
    zIndex: 10,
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
  playerAspectPortrait: {
    width: '100%',
    alignSelf: 'center',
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
    top: Platform.OS === 'android' ? 36 : 48,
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
  },
  
  fullscreenTitleContainer: {
    flex: 1,
    marginRight: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  
  titlePortrait: {
    maxWidth: '75%',
  },
  titleLandscape: {
    maxWidth: '65%',
  },
  fullscreenTitle: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  
  fullscreenLoader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },

  fullscreenButtonOverlay: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 20,
    padding: 8,
    zIndex: 50,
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
});
