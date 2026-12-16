import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  AppState,
  Image,
  Platform,
  StatusBar,
  StyleSheet,
  UIManager,
  requireNativeComponent,
} from 'react-native';
import { WebView } from 'react-native-webview';
import sessionService from '../../services/sessionService';
import api from '../../services/api';

const VIDEO_STARTUP_TIMEOUT_MS = 5000;
const MAX_SPLASH_TIME_MS = 7500;

let resolvedSplashVideoUri = null;
try {
  const asset = Image.resolveAssetSource(require('../../assets/Video/mainscreen1 video.mp4'));
  if (asset && asset.uri) {
    resolvedSplashVideoUri = asset.uri;
  }
} catch (_) {}

const isSplashVideoViewAvailable = () => {
  if (Platform.OS !== 'android') return false;
  try {
    return Boolean(UIManager?.getViewManagerConfig?.('SplashVideoView'));
  } catch (_) {
    return false;
  }
};

const NativeSplashVideoView = isSplashVideoViewAvailable()
  ? requireNativeComponent('SplashVideoView')
  : null;

const buildSplashVideoHtml = (videoSources) => {
  const safeSourcesJson = JSON.stringify(videoSources);
  const initialSrc = String(videoSources[0] || '').replace(/"/g, '&quot;');

  return `<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body {
    width: 100%;
    height: 100%;
    background: #000000;
    overflow: hidden;
    user-select: none;
    -webkit-user-select: none;
  }
  #splashVideo {
    width: 100%;
    height: 100%;
    display: block;
    object-fit: cover;
    background: #000000;
  }
</style>
</head>
<body>
  <video id="splashVideo" autoplay playsinline webkit-playsinline preload="auto" src="${initialSrc}"></video>
  <script>
    var video = document.getElementById('splashVideo');
    var sources = ${safeSourcesJson};
    var sourceIndex = 0;
    var startedSent = false;
    var finishedSent = false;

    function postEvent(type) {
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify({ type: type }));
      }
    }

    function notifyStarted() {
      if (startedSent) return;
      startedSent = true;
      postEvent('playing');
    }

    function notifyEnded() {
      if (finishedSent) return;
      finishedSent = true;
      postEvent('ended');
    }

    function notifyError() {
      if (finishedSent) return;
      finishedSent = true;
      postEvent('error');
    }

    function attemptPlay() {
      if (!video || finishedSent) return;
      try {
        video.muted = false;
        video.volume = 1.0;
        var playPromise = video.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(function() {
            try {
              video.muted = true;
              var mutedPromise = video.play();
              if (mutedPromise && typeof mutedPromise.catch === 'function') {
                mutedPromise.catch(function() {});
              }
            } catch (_) {}
          });
        }
      } catch (_) {}
    }

    function tryNextSource() {
      if (!video || finishedSent) return;
      sourceIndex += 1;
      if (sourceIndex < sources.length) {
        video.src = sources[sourceIndex];
        try { video.load(); } catch (_) {}
        attemptPlay();
      } else {
        notifyError();
      }
    }

    if (video) {
      video.addEventListener('loadeddata', function() {
        notifyStarted();
        attemptPlay();
      });
      video.addEventListener('canplay', function() {
        notifyStarted();
        attemptPlay();
      });
      video.addEventListener('playing', notifyStarted);
      video.addEventListener('timeupdate', function() {
        if (video.currentTime > 0) notifyStarted();
      });
      video.addEventListener('ended', notifyEnded);
      video.addEventListener('error', tryNextSource);

      attemptPlay();
    } else {
      notifyError();
    }
  </script>
</body>
</html>`;
};

export default function SplashScreen({ navigation }) {
  const [nativeFailed, setNativeFailed] = useState(false);
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const webViewRef = useRef(null);
  const isMountedRef = useRef(true);
  const sessionReadyRef = useRef(Boolean(sessionService.isLoaded));
  const videoDoneRef = useRef(false);
  const hasNavigatedRef = useRef(false);
  const startupTimerRef = useRef(null);
  const maxTimerRef = useRef(null);

  const stopWebViewVideo = useCallback(() => {
    try {
      webViewRef.current?.injectJavaScript(`
        (function() {
          try {
            var v = document.getElementById('splashVideo');
            if (v) {
              v.pause();
              v.muted = true;
              v.removeAttribute('src');
              v.load();
            }
          } catch (_) {}
        })();
        true;
      `);
    } catch (_) {}
  }, []);

  const tryNavigate = useCallback(() => {
    if (!isMountedRef.current || hasNavigatedRef.current) return;
    if (!sessionReadyRef.current || !videoDoneRef.current) return;

    hasNavigatedRef.current = true;
    if (startupTimerRef.current) {
      clearTimeout(startupTimerRef.current);
      startupTimerRef.current = null;
    }
    if (maxTimerRef.current) {
      clearTimeout(maxTimerRef.current);
      maxTimerRef.current = null;
    }

    if (sessionService.isAuthenticated()) {
      navigation.replace('Main');
    } else {
      navigation.replace('Welcome');
    }
  }, [navigation]);

  const markVideoDone = useCallback(() => {
    if (videoDoneRef.current) return;
    videoDoneRef.current = true;
    tryNavigate();
  }, [tryNavigate]);

  const clearStartupTimer = useCallback(() => {
    if (startupTimerRef.current) {
      clearTimeout(startupTimerRef.current);
      startupTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    isMountedRef.current = true;

    const appStateSub = AppState?.addEventListener?.('change', (nextState) => {
      if (nextState === 'background' || nextState === 'inactive') {
        stopWebViewVideo();
        markVideoDone();
      }
    });

    startupTimerRef.current = setTimeout(() => {
      markVideoDone();
    }, VIDEO_STARTUP_TIMEOUT_MS);

    maxTimerRef.current = setTimeout(() => {
      markVideoDone();
    }, MAX_SPLASH_TIME_MS);

    const checkSessionAndNavigate = async () => {
      // Trigger endpoint discovery in background so startup navigation isn't delayed
      api.resolveFastestEndpoint(300).catch(() => {});
      if (!sessionService.isLoaded) {
        try {
          await sessionService.loadSession();
        } catch (_) {}
      }

      sessionReadyRef.current = true;
      tryNavigate();
    };

    checkSessionAndNavigate();

    return () => {
      isMountedRef.current = false;
      appStateSub?.remove?.();
      stopWebViewVideo();
      clearStartupTimer();
      if (maxTimerRef.current) {
        clearTimeout(maxTimerRef.current);
        maxTimerRef.current = null;
      }
    };
  }, [clearStartupTimer, markVideoDone, stopWebViewVideo, tryNavigate]);

  const webViewSource = useMemo(() => {
    const isHttpAsset =
      typeof resolvedSplashVideoUri === 'string' &&
      /^https?:\/\//i.test(resolvedSplashVideoUri);

    const androidSources = isHttpAsset
      ? [
          resolvedSplashVideoUri,
          'file:///android_asset/videos/mainscreen1_video.mp4',
          'file:///android_asset/mainscreen1_video.mp4',
          'videos/mainscreen1_video.mp4',
          'android.resource://com.kahanilandapp/raw/src_assets_video_mainscreen1video',
        ]
      : [
          'file:///android_asset/videos/mainscreen1_video.mp4',
          'file:///android_asset/mainscreen1_video.mp4',
          'videos/mainscreen1_video.mp4',
          'android.resource://com.kahanilandapp/raw/src_assets_video_mainscreen1video',
          resolvedSplashVideoUri,
        ];

    const sources =
      Platform.OS === 'android'
        ? androidSources.filter(Boolean)
        : [resolvedSplashVideoUri, 'mainscreen1_video.mp4'].filter(Boolean);

    return {
      html: buildSplashVideoHtml(sources),
      baseUrl: Platform.OS === 'android' && !isHttpAsset ? 'file:///android_asset/' : undefined,
    };
  }, []);

  const handleWebViewMessage = useCallback(
    (event) => {
      try {
        const data = JSON.parse(event?.nativeEvent?.data || '{}');
        if (data.type === 'playing') {
          clearStartupTimer();
        } else if (data.type === 'ended' || data.type === 'error') {
          clearStartupTimer();
          markVideoDone();
        }
      } catch (_) {}
    },
    [clearStartupTimer, markVideoDone]
  );

  const handleNativeVideoEnd = useCallback(() => {
    clearStartupTimer();
    markVideoDone();
  }, [clearStartupTimer, markVideoDone]);

  const handleNativeVideoError = useCallback(() => {
    setNativeFailed(true);
  }, []);

  const useNativePlayer = Boolean(NativeSplashVideoView) && !nativeFailed;

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      {useNativePlayer ? (
        <NativeSplashVideoView
          testID="splash-native-video"
          style={styles.videoView}
          sourceUri={resolvedSplashVideoUri}
          onVideoStart={clearStartupTimer}
          onVideoEnd={handleNativeVideoEnd}
          onVideoError={handleNativeVideoError}
        />
      ) : (
        <WebView
          ref={webViewRef}
          testID="splash-video-webview"
          source={webViewSource}
          style={styles.videoView}
          containerStyle={styles.videoView}
          originWhitelist={['*']}
          allowFileAccess={true}
          allowFileAccessFromFileURLs={true}
          allowUniversalAccessFromFileURLs={true}
          allowsInlineMediaPlayback={true}
          mediaPlaybackRequiresUserAction={false}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          scalesPageToFit={false}
          scrollEnabled={false}
          bounces={false}
          overScrollMode="never"
          showsHorizontalScrollIndicator={false}
          showsVerticalScrollIndicator={false}
          androidHardwareAccelerationDisabled={false}
          cacheEnabled={true}
          cacheMode="LOAD_DEFAULT"
          mixedContentMode="always"
          onMessage={handleWebViewMessage}
          onError={markVideoDone}
        />
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  videoView: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: '#000000',
  },
});
