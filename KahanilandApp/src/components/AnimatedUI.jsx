// src/components/AnimatedUI.jsx
// Lightweight, 60fps native-driver animation primitives with reduced-motion support.
import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const AnimatedTouchableOpacity = Animated.createAnimatedComponent(TouchableOpacity);
const IS_JEST = typeof process !== 'undefined' && Boolean(process.env?.JEST_WORKER_ID);
export const USE_NATIVE_DRIVER = !IS_JEST;

// Module-level singleton cache for reduced-motion so dozens of cards/buttons
// don't each trigger separate native bridge calls and event subscriptions.
let cachedReducedMotion = IS_JEST;
let reduceMotionInitialized = false;
const reduceMotionListeners = new Set();

function initReduceMotionListener() {
  if (reduceMotionInitialized || IS_JEST) return;
  reduceMotionInitialized = true;
  try {
    if (typeof AccessibilityInfo?.isReduceMotionEnabled === 'function') {
      AccessibilityInfo.isReduceMotionEnabled()
        .then((enabled) => {
          const next = Boolean(enabled);
          if (next !== cachedReducedMotion) {
            cachedReducedMotion = next;
            reduceMotionListeners.forEach((cb) => cb(next));
          }
        })
        .catch(() => {});
    }
    if (typeof AccessibilityInfo?.addEventListener === 'function') {
      AccessibilityInfo.addEventListener('reduceMotionChanged', (enabled) => {
        const next = Boolean(enabled);
        if (next !== cachedReducedMotion) {
          cachedReducedMotion = next;
          reduceMotionListeners.forEach((cb) => cb(next));
        }
      });
    }
  } catch (_) {}
}

/**
 * Shared hook that reads and subscribes to the OS reduced-motion setting.
 */
export function useReducedMotion() {
  const [reducedMotion, setReducedMotion] = useState(cachedReducedMotion);

  useEffect(() => {
    if (IS_JEST) return undefined;
    initReduceMotionListener();
    if (cachedReducedMotion !== reducedMotion) {
      setReducedMotion(cachedReducedMotion);
    }
    reduceMotionListeners.add(setReducedMotion);
    return () => {
      reduceMotionListeners.delete(setReducedMotion);
    };
  }, [reducedMotion]);

  return reducedMotion;
}

/**
 * Tactile pressable button/card with smooth spring scale feedback.
 */
export const AnimatedPressable = memo(({
  children,
  style,
  scaleTo = 0.95,
  activeOpacity = 0.9,
  disabled = false,
  onPress,
  onPressIn,
  onPressOut,
  delayPressIn = 0,
  ...rest
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const reducedMotion = useReducedMotion();

  const handlePressIn = useCallback(
    (e) => {
      if (!disabled && !reducedMotion) {
        Animated.spring(scaleAnim, {
          toValue: scaleTo,
          friction: 10,
          tension: 260,
          useNativeDriver: USE_NATIVE_DRIVER,
        }).start();
      }
      onPressIn?.(e);
    },
    [disabled, reducedMotion, scaleAnim, scaleTo, onPressIn]
  );

  const handlePressOut = useCallback(
    (e) => {
      if (!reducedMotion) {
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 9,
          tension: 220,
          useNativeDriver: USE_NATIVE_DRIVER,
        }).start();
      } else {
        scaleAnim.setValue(1);
      }
      onPressOut?.(e);
    },
    [reducedMotion, scaleAnim, onPressOut]
  );

  return (
    <AnimatedTouchableOpacity
      {...rest}
      disabled={disabled}
      activeOpacity={activeOpacity}
      delayPressIn={delayPressIn}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[style, { transform: [{ scale: scaleAnim }] }]}
    >
      {children}
    </AnimatedTouchableOpacity>
  );
});

/**
 * Lightweight single-value entrance wrapper with crisp fade + subtle slide/scale.
 * Caps stagger delay and duration so screens load quickly with zero lag.
 */
export const FadeSlideIn = memo(({
  children,
  delay = 0,
  duration = 170,
  offsetY = 8,
  offsetX = 0,
  initialScale = 1,
  style,
}) => {
  const reducedMotion = useReducedMotion();
  const progress = useRef(new Animated.Value(reducedMotion ? 1 : 0)).current;

  useEffect(() => {
    if (reducedMotion) {
      progress.setValue(1);
      return;
    }

    const cappedDelay = Math.min(Math.max(delay, 0), 90);
    const cappedDuration = Math.min(Math.max(duration, 100), 220);
    const anim = Animated.timing(progress, {
      toValue: 1,
      duration: cappedDuration,
      delay: cappedDelay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: USE_NATIVE_DRIVER,
    });
    anim.start();
    return () => anim.stop();
  }, [reducedMotion, delay, duration, progress]);

  if (reducedMotion) {
    return <View style={style}>{children}</View>;
  }

  const transforms = [];
  if (offsetX !== 0) {
    const clampedX = Math.max(-16, Math.min(16, offsetX));
    transforms.push({
      translateX: progress.interpolate({
        inputRange: [0, 1],
        outputRange: [clampedX, 0],
      }),
    });
  }
  if (offsetY !== 0) {
    const clampedY = Math.max(-12, Math.min(12, offsetY));
    transforms.push({
      translateY: progress.interpolate({
        inputRange: [0, 1],
        outputRange: [clampedY, 0],
      }),
    });
  }
  if (initialScale !== 1) {
    transforms.push({
      scale: progress.interpolate({
        inputRange: [0, 1],
        outputRange: [initialScale, 1],
      }),
    });
  }

  const opacity = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0.25, 1],
  });

  return (
    <Animated.View style={[style, { opacity }, transforms.length > 0 && { transform: transforms }]}>
      {children}
    </Animated.View>
  );
});

/**
 * Gentle continuous vertical floating container (respects reduced motion).
 */
export const FloatingView = memo(({
  children,
  range = 4,
  duration = 1800,
  delay = 0,
  style,
}) => {
  const reducedMotion = useReducedMotion();
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reducedMotion) {
      anim.setValue(0);
      return;
    }
    let loop;
    const timer = setTimeout(() => {
      loop = Animated.loop(
        Animated.sequence([
          Animated.timing(anim, {
            toValue: -range,
            duration,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
          Animated.timing(anim, {
            toValue: 0,
            duration,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
        ])
      );
      loop.start();
    }, delay);

    return () => {
      clearTimeout(timer);
      loop?.stop();
    };
  }, [reducedMotion, range, duration, delay, anim]);

  return (
    <Animated.View style={[style, { transform: [{ translateY: anim }] }]}>
      {children}
    </Animated.View>
  );
});

/**
 * Subtle breathing pulse container (respects reduced motion).
 */
export const PulseView = memo(({
  children,
  minScale = 0.98,
  maxScale = 1.05,
  duration = 1200,
  style,
}) => {
  const reducedMotion = useReducedMotion();
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (reducedMotion) {
      scale.setValue(1);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(scale, {
          toValue: maxScale,
          duration,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(scale, {
          toValue: minScale,
          duration,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [reducedMotion, minScale, maxScale, duration, scale]);

  return (
    <Animated.View style={[style, { transform: [{ scale }] }]}>
      {children}
    </Animated.View>
  );
});

/**
 * Smooth animated horizontal progress bar fill.
 */
export const AnimatedProgressBar = memo(({
  progress = 0,
  trackStyle,
  fillStyle,
  color = '#10B981',
  duration = 420,
}) => {
  const reducedMotion = useReducedMotion();
  const clamped = Math.max(0, Math.min(100, Number(progress) || 0));
  const widthAnim = useRef(new Animated.Value(reducedMotion ? clamped : 0)).current;

  useEffect(() => {
    if (reducedMotion) {
      widthAnim.setValue(clamped);
      return;
    }
    Animated.timing(widthAnim, {
      toValue: clamped,
      duration,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [clamped, duration, reducedMotion, widthAnim]);

  const widthInterpolate = widthAnim.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={[styles.progressTrack, trackStyle]}>
      <Animated.View
        style={[
          styles.progressFill,
          { backgroundColor: color, width: widthInterpolate },
          fillStyle,
        ]}
      />
    </View>
  );
});

/**
 * Lightweight animated loading placeholder for stories, videos, and data screens.
 */
export const MagicLoadingView = memo(({
  emoji = '✨',
  title = 'Loading magic...',
  subtitle = 'Getting your learning adventure ready!',
  accentColor = '#7C3AED',
  style,
}) => {
  const reducedMotion = useReducedMotion();
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reducedMotion) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 700,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 700,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [reducedMotion, pulse]);

  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1.1] });
  const barOpacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.45, 0.95] });

  return (
    <View style={[styles.stateContainer, style]}>
      <Animated.View
        style={[
          styles.loadingOrb,
          { borderColor: accentColor, transform: [{ scale: reducedMotion ? 1 : scale }] },
        ]}
      >
        <Text style={styles.stateEmoji}>{emoji}</Text>
      </Animated.View>
      <Text style={styles.stateTitle}>{title}</Text>
      {subtitle ? <Text style={styles.stateSubtitle}>{subtitle}</Text> : null}
      <View style={styles.shimmerRow}>
        <Animated.View style={[styles.shimmerPill, { backgroundColor: accentColor, opacity: reducedMotion ? 0.7 : barOpacity }]} />
        <Animated.View style={[styles.shimmerPillShort, { backgroundColor: accentColor, opacity: reducedMotion ? 0.5 : barOpacity }]} />
      </View>
    </View>
  );
});

/**
 * Friendly animated empty state with optional action button.
 */
export const MagicEmptyState = memo(({
  emoji = '🌟',
  title = 'Nothing here yet!',
  subtitle = 'Check back soon for new surprises.',
  actionLabel,
  onAction,
  accentColor = '#7C3AED',
  style,
}) => {
  return (
    <FadeSlideIn offsetY={16} initialScale={0.94} style={[styles.stateContainer, style]}>
      <FloatingView range={5} duration={1900}>
        <View style={[styles.emptyOrb, { borderColor: `${accentColor}40` }]}>
          <Text style={styles.stateEmoji}>{emoji}</Text>
        </View>
      </FloatingView>
      <Text style={styles.stateTitle}>{title}</Text>
      {subtitle ? <Text style={styles.stateSubtitle}>{subtitle}</Text> : null}
      {actionLabel && onAction ? (
        <AnimatedPressable
          onPress={onAction}
          style={[styles.emptyBtn, { backgroundColor: accentColor }]}
        >
          <Text style={styles.emptyBtnText}>{actionLabel}</Text>
        </AnimatedPressable>
      ) : null}
    </FadeSlideIn>
  );
});

const CONFETTI_PIECES = [
  { dx: -110, dy: -130, color: '#FFD700', rot: '-35deg', size: 10 },
  { dx: -75, dy: -165, color: '#FF6B6B', rot: '25deg', size: 8 },
  { dx: -35, dy: -185, color: '#4ECDC4', rot: '-20deg', size: 11 },
  { dx: 0, dy: -195, color: '#A855F7', rot: '40deg', size: 9 },
  { dx: 40, dy: -180, color: '#10B981', rot: '-45deg', size: 10 },
  { dx: 80, dy: -160, color: '#F59E0B', rot: '30deg', size: 8 },
  { dx: 115, dy: -125, color: '#EC4899', rot: '-25deg', size: 10 },
  { dx: -95, dy: -75, color: '#38BDF8', rot: '50deg', size: 8 },
  { dx: -50, dy: -105, color: '#FBBF24', rot: '-55deg', size: 9 },
  { dx: 55, dy: -100, color: '#34D399', rot: '45deg', size: 9 },
  { dx: 95, dy: -70, color: '#FB7185', rot: '-30deg', size: 8 },
  { dx: 15, dy: -145, color: '#60A5FA', rot: '20deg', size: 10 },
];

/**
 * Lightweight confetti particle burst for game wins, level completions & rewards.
 */
export const CelebrationConfetti = memo(({ active = false, originY = '55%' }) => {
  const reducedMotion = useReducedMotion();
  const progress = useRef(new Animated.Value(0)).current;
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!active || reducedMotion) {
      setVisible(false);
      return;
    }

    setVisible(true);
    progress.setValue(0);
    const anim = Animated.timing(progress, {
      toValue: 1,
      duration: 1250,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: USE_NATIVE_DRIVER,
    });
    anim.start(({ finished }) => {
      if (finished) {
        setVisible(false);
      }
    });

    return () => anim.stop();
  }, [active, reducedMotion, progress]);

  if (!visible) return null;

  const opacity = progress.interpolate({
    inputRange: [0, 0.15, 0.75, 1],
    outputRange: [0, 1, 1, 0],
  });

  return (
    <View style={[StyleSheet.absoluteFill, styles.confettiOverlay]} pointerEvents="none">
      <View style={[styles.confettiOrigin, { top: originY }]}>
        {CONFETTI_PIECES.map((p, idx) => {
          const translateX = progress.interpolate({
            inputRange: [0, 1],
            outputRange: [0, p.dx],
          });
          const translateY = progress.interpolate({
            inputRange: [0, 0.55, 1],
            outputRange: [0, p.dy, p.dy + 85],
          });
          const scale = progress.interpolate({
            inputRange: [0, 0.25, 1],
            outputRange: [0.3, 1.15, 0.6],
          });
          const rotate = progress.interpolate({
            inputRange: [0, 1],
            outputRange: ['0deg', p.rot],
          });

          return (
            <Animated.View
              key={idx}
              style={[
                styles.confettiDot,
                {
                  width: p.size,
                  height: p.size,
                  borderRadius: idx % 2 === 0 ? p.size / 2 : 2,
                  backgroundColor: p.color,
                  opacity,
                  transform: [{ translateX }, { translateY }, { scale }, { rotate }],
                },
              ]}
            />
          );
        })}
      </View>
    </View>
  );
});

/**
 * Reusable hook for crisp horizontal error/wrong-answer shake feedback.
 */
export function useShakeAnimation() {
  const reducedMotion = useReducedMotion();
  const shakeX = useRef(new Animated.Value(0)).current;

  const triggerShake = useCallback(() => {
    if (reducedMotion) return;
    shakeX.setValue(0);
    Animated.sequence([
      Animated.timing(shakeX, { toValue: -8, duration: 55, useNativeDriver: USE_NATIVE_DRIVER }),
      Animated.timing(shakeX, { toValue: 8, duration: 55, useNativeDriver: USE_NATIVE_DRIVER }),
      Animated.timing(shakeX, { toValue: -6, duration: 50, useNativeDriver: USE_NATIVE_DRIVER }),
      Animated.timing(shakeX, { toValue: 6, duration: 50, useNativeDriver: USE_NATIVE_DRIVER }),
      Animated.timing(shakeX, { toValue: 0, duration: 45, useNativeDriver: USE_NATIVE_DRIVER }),
    ]).start();
  }, [reducedMotion, shakeX]);

  return {
    shakeStyle: { transform: [{ translateX: shakeX }] },
    triggerShake,
  };
}

const styles = StyleSheet.create({
  progressTrack: {
    height: 8,
    backgroundColor: 'rgba(148, 163, 184, 0.25)',
    borderRadius: 6,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 6,
  },
  stateContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 36,
    paddingHorizontal: 24,
  },
  loadingOrb: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    borderWidth: 2.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  emptyOrb: {
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  stateEmoji: {
    fontSize: 34,
  },
  stateTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#1E293B',
    textAlign: 'center',
    marginBottom: 4,
  },
  stateSubtitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 18,
  },
  shimmerRow: {
    marginTop: 14,
    alignItems: 'center',
    gap: 6,
  },
  shimmerPill: {
    width: 120,
    height: 7,
    borderRadius: 4,
  },
  shimmerPillShort: {
    width: 76,
    height: 6,
    borderRadius: 3,
  },
  emptyBtn: {
    marginTop: 16,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    elevation: 3,
  },
  emptyBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  confettiOverlay: {
    zIndex: 9999,
    alignItems: 'center',
  },
  confettiOrigin: {
    position: 'absolute',
    left: '50%',
    width: 1,
    height: 1,
  },
  confettiDot: {
    position: 'absolute',
  },
});
