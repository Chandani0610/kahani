import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { resolveImageUrl } from '../config/env';
import { useReducedMotion } from './AnimatedUI';

const getYoutubeThumbUrl = (videoId, quality = 'hqdefault') =>
  `https://img.youtube.com/vi/${videoId}/${quality}.jpg`;

const ShortsCard = memo(
  ({ item, cardWidth, onPress }) => {
    const [loaded, setLoaded] = useState(false);

    const getThumbnailUrl = useCallback((videoItem) => {
      if (!videoItem) return null;
      if (videoItem.thumbnail) return resolveImageUrl(videoItem.thumbnail);
      if (videoItem.thumbnail_url) return resolveImageUrl(videoItem.thumbnail_url);
      if (videoItem.id) {
        if (String(videoItem.id).startsWith('http')) return videoItem.id;
        return getYoutubeThumbUrl(videoItem.id, 'hqdefault');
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

    const cardHeight = Math.round(cardWidth * (16 / 9));

    useEffect(() => {
      isMountedRef.current = true;
      return () => {
        isMountedRef.current = false;
      };
    }, []);

    const handleImageLoad = useCallback(() => {
      if (!isMountedRef.current) return;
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
      if (onPress) onPress(item);
    }, [item, onPress]);

    const handleImageError = useCallback(() => {
      if (item?.id && !String(item.id).startsWith('http')) {
        const hq = getYoutubeThumbUrl(item.id, 'hqdefault');
        const mq = getYoutubeThumbUrl(item.id, 'mqdefault');
        const def = getYoutubeThumbUrl(item.id, 'default');
        if (thumbUri !== hq) {
          setThumbUri(hq);
        } else if (thumbUri !== mq) {
          setThumbUri(mq);
        } else if (thumbUri !== def) {
          setThumbUri(def);
        }
      }
    }, [item?.id, thumbUri]);

    if (!item) return null;

    return (
      <Animated.View
        style={[
          styles.cardContainer,
          {
            width: cardWidth,
            height: cardHeight,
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
          style={styles.touchable}
          accessible
          accessibilityRole="button"
          accessibilityLabel={`Play Short ${item.title || 'video'}`}
        >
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

          {/* Top Bar: Shorts Badge & Duration */}
          <View style={styles.topRow} pointerEvents="none">
            <View style={styles.shortsBadge}>
              <Ionicons name="flash" size={11} color="#FFFFFF" />
              <Text style={styles.shortsBadgeText} maxFontSizeMultiplier={1.1}>
                SHORT
              </Text>
            </View>

            {Boolean(item.duration) && (
              <View style={styles.durationPill}>
                <Text style={styles.durationText} maxFontSizeMultiplier={1.1}>
                  {item.duration}
                </Text>
              </View>
            )}
          </View>

          {/* Center Play Indicator */}
          <View style={styles.playOverlay} pointerEvents="none">
            <View style={styles.playCircle}>
              <MaterialIcons name="play-arrow" size={26} color="#E11D48" />
            </View>
          </View>

          {/* Bottom Gradient + Title & Meta */}
          <LinearGradient
            colors={['transparent', 'rgba(15, 10, 42, 0.52)', 'rgba(15, 10, 42, 0.92)']}
            locations={[0, 0.45, 1]}
            style={styles.bottomGradient}
            pointerEvents="none"
          >
            <Text
              numberOfLines={2}
              style={styles.titleText}
              maxFontSizeMultiplier={1.15}
            >
              {item.title || 'Untitled Short'}
            </Text>

            <View style={styles.metaRow}>
              <View style={styles.categoryPill}>
                <Text
                  numberOfLines={1}
                  style={styles.categoryText}
                  maxFontSizeMultiplier={1.1}
                >
                  {item.category || 'Shorts'}
                </Text>
              </View>

              {Boolean(item.views) && (
                <View style={styles.viewsPill}>
                  <Ionicons name="eye-outline" size={11} color="#E9D5FF" />
                  <Text
                    numberOfLines={1}
                    style={styles.viewsText}
                    maxFontSizeMultiplier={1.1}
                  >
                    {item.views}
                  </Text>
                </View>
              )}
            </View>
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>
    );
  },
  (prevProps, nextProps) =>
    prevProps.item?.id === nextProps.item?.id &&
    prevProps.item?.title === nextProps.item?.title &&
    prevProps.cardWidth === nextProps.cardWidth &&
    prevProps.index === nextProps.index
);

const styles = StyleSheet.create({
  cardContainer: {
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    backgroundColor: '#1E1B4B',
    overflow: 'hidden',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.16,
    shadowRadius: 9,
    elevation: 5,
  },
  touchable: {
    flex: 1,
    position: 'relative',
  },
  placeholderBg: {
    backgroundColor: '#1E1B4B',
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  topRow: {
    position: 'absolute',
    top: 8,
    left: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  shortsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#E11D48',
    paddingHorizontal: 8,
    paddingVertical: 3.5,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.7)',
  },
  shortsBadgeText: {
    color: '#FFFFFF',
    fontSize: 9.5,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  durationPill: {
    backgroundColor: 'rgba(15, 10, 42, 0.78)',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 8,
  },
  durationText: {
    color: '#FFFFFF',
    fontSize: 9.5,
    fontWeight: '800',
  },
  playOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: '22%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    borderWidth: 2,
    borderColor: '#FCE7F3',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#E11D48',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.28,
    shadowRadius: 6,
    elevation: 6,
  },
  bottomGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: 28,
    paddingHorizontal: 10,
    paddingBottom: 10,
    justifyContent: 'flex-end',
    gap: 6,
  },
  titleText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '800',
    lineHeight: 16.5,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  categoryPill: {
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    borderRadius: 8,
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    flexShrink: 1,
  },
  categoryText: {
    color: '#FDE047',
    fontSize: 10,
    fontWeight: '800',
  },
  viewsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    flexShrink: 0,
  },
  viewsText: {
    color: '#E9D5FF',
    fontSize: 10,
    fontWeight: '700',
  },
});

export default ShortsCard;
