// src/screens/ukg/Drawing/UKGFreeTracing.jsx
// UKG Free Drawing - Let your creativity flow!

import React, {
  useEffect,
  useRef,
  useState,
  useMemo,
  useCallback,
} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  PanResponder,
  ScrollView,
  Animated,
  StatusBar,
  Vibration,
  useWindowDimensions,
  Platform,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import Svg, { Path } from 'react-native-svg';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import Orientation from 'react-native-orientation-locker';
import SoundHelper from '../../../utils/SoundHelper';
import { safeStorage } from '../../../utils/storage';
import { sessionService } from '../../../services/sessionService';
import { useScreenInsets } from '../../../hooks/useScreenInsets';

export const UKG_FREE_TRACING_STORAGE_KEY = '@kahaniland_ukg_free_drawing';

const THEME_COLOR = '#059669';
const THEME_GRADIENT = ['#10B981', '#059669', '#047857'];

const COLORS = [
  { name: 'Red', color: '#FF4757' },
  { name: 'Orange', color: '#FFA502' },
  { name: 'Yellow', color: '#FFD32A' },
  { name: 'Green', color: '#2ED573' },
  { name: 'Teal', color: '#1ABC9C' },
  { name: 'Blue', color: '#1E90FF' },
  { name: 'Purple', color: '#9B59B6' },
  { name: 'Pink', color: '#FF6B81' },
];

const PRESET_WIDTHS = [
  { label: 'Thin', value: 14 },
  { label: 'Medium', value: 22 },
  { label: 'Thick', value: 32 },
];

const VIEWBOX_WIDTH = 360;
const VIEWBOX_HEIGHT = 400;

const safeSpeak = (text, onDone) => {
  try {
    if (SoundHelper && SoundHelper.isSoundEnabled && !SoundHelper.isSoundEnabled()) {
      if (onDone) onDone();
      return;
    }
    if (SoundHelper && typeof SoundHelper.speak === 'function') {
      let handled = false;
      const callbackWrapper = () => {
        if (!handled) {
          handled = true;
          if (onDone) onDone();
        }
      };

      const res = SoundHelper.speak(text, callbackWrapper);
      if (res && typeof res.then === 'function') {
        res.then(callbackWrapper).catch(callbackWrapper);
        return;
      }

      if (onDone) {
        const wordCount = (text || '').trim().split(/\s+/).length;
        const duration = Math.max(1400, wordCount * 420 + 600);
        setTimeout(callbackWrapper, duration);
      }
      return;
    }
  } catch (err) {}

  if (onDone) {
    const wordCount = (text || '').trim().split(/\s+/).length;
    const duration = Math.max(1400, wordCount * 420 + 600);
    setTimeout(onDone, duration);
  }
};

const createSmoothPath = (points) => {
  if (!points || points.length === 0) return '';
  const p0 = points[0];
  if (points.length === 1) {
    return `M ${p0.x.toFixed(1)} ${p0.y.toFixed(1)} L ${(p0.x + 0.05).toFixed(2)} ${p0.y.toFixed(1)}`;
  }
  let path = `M ${p0.x.toFixed(1)} ${p0.y.toFixed(1)}`;
  for (let i = 1; i < points.length; i++) {
    path += ` L ${points[i].x.toFixed(1)} ${points[i].y.toFixed(1)}`;
  }
  return path;
};

const UKGFreeTracing = ({ onComplete, onBack }) => {
  const navigation = useNavigation();
  const { topInset = 0, bottomInset = 0, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const { width } = useWindowDimensions();
  const scale = width / 390;

  // Pulse animation for sound button
  const pulseAnim = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.08,
          duration: 900,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 900,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulseAnim]);

  useFocusEffect(
    useCallback(() => {
      return () => {
        try {
          SoundHelper.stop();
        } catch (e) {}
      };
    }, [])
  );

  // 1. States
  const [completedStrokes, setCompletedStrokes] = useState([]);
  const [currentStroke, setCurrentStroke] = useState(null);
  const [selectedColor, setSelectedColor] = useState('#2ED573');
  const [lineWidth, setLineWidth] = useState(22);
  const [isDrawing, setIsDrawing] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [showHint, setShowHint] = useState(true);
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

  // 2. Refs
  const canvasSizeRef = useRef({ width: 360, height: 400 });
  const canvasOriginRef = useRef({ x: 0, y: 0 });
  const canvasViewRef = useRef(null);
  const activeGestureRef = useRef(null);
  const pathsRef = useRef([]);
  const currentStrokeRef = useRef(null);
  const selectedColorRef = useRef(selectedColor);
  const lineWidthRef = useRef(lineWidth);
  const celebrateTimeoutRef = useRef(null);
  const bounceAnim = useRef(new Animated.Value(0)).current;
  const mountedRef = useRef(true);
  const rafIdRef = useRef(null);

  selectedColorRef.current = selectedColor;
  lineWidthRef.current = lineWidth;

  const getUserId = useCallback(() => {
    try {
      return sessionService?.getCurrentUser?.()?.id || null;
    } catch (e) {
      return null;
    }
  }, []);

  const saveDrawingState = useCallback(
    async (strokes, color, width) => {
      try {
        const payload = {
          paths: strokes || pathsRef.current || [],
          selectedColor: color || selectedColorRef.current,
          lineWidth: typeof width === 'number' ? width : lineWidthRef.current,
          lastUpdated: Date.now(),
        };
        await safeStorage.setItem(UKG_FREE_TRACING_STORAGE_KEY, payload);
        const uid = getUserId();
        if (uid) {
          await safeStorage.setItem(`${UKG_FREE_TRACING_STORAGE_KEY}_user_${uid}`, payload);
        }
      } catch (err) {
        console.warn('[UKGFreeTracing] Failed to save drawing state:', err);
      }
    },
    [getUserId]
  );

  const loadSavedDrawing = useCallback(async () => {
    try {
      const uid = getUserId();
      let raw = null;
      if (uid) {
        raw = await safeStorage.getItem(`${UKG_FREE_TRACING_STORAGE_KEY}_user_${uid}`);
      }
      if (!raw) {
        raw = await safeStorage.getItem(UKG_FREE_TRACING_STORAGE_KEY);
      }
      if (raw) {
        const data = typeof raw === 'string' ? JSON.parse(raw) : raw;
        if (data && Array.isArray(data.paths) && data.paths.length > 0 && mountedRef.current) {
          pathsRef.current = data.paths;
          setCompletedStrokes(data.paths);
          setShowHint(false);
        }
        if (data && data.selectedColor) {
          setSelectedColor(data.selectedColor);
          selectedColorRef.current = data.selectedColor;
        }
        if (data && typeof data.lineWidth === 'number') {
          setLineWidth(data.lineWidth);
          lineWidthRef.current = data.lineWidth;
        }
      }
    } catch (err) {
      console.warn('[UKGFreeTracing] Failed to load drawing:', err);
    }
  }, [getUserId]);

  useEffect(() => {
    loadSavedDrawing();
    const unsub = sessionService?.subscribe?.(() => {
      loadSavedDrawing();
    });
    return () => unsub && unsub();
  }, [loadSavedDrawing]);

  useFocusEffect(
    useCallback(() => {
      loadSavedDrawing();
      return () => {
        try {
          SoundHelper.stop();
        } catch (e) {}
      };
    }, [loadSavedDrawing])
  );

  // 3. Effects
  useEffect(() => {
    mountedRef.current = true;
    if (Orientation && typeof Orientation.lockToPortrait === 'function') {
      try {
        Orientation.lockToPortrait();
      } catch (e) {
        // ignore
      }
    }
    safeSpeak('UKG Free Drawing! Pick your favorite colors and create your masterpiece!');

    return () => {
      mountedRef.current = false;
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
      if (celebrateTimeoutRef.current) clearTimeout(celebrateTimeoutRef.current);
      currentStrokeRef.current = null;
      try {
        SoundHelper.stop();
      } catch (e) {}
    };
  }, []);

  useEffect(() => {
    if (showCelebration) {
      Animated.spring(bounceAnim, {
        toValue: 1,
        friction: 5,
        tension: 40,
        useNativeDriver: true,
      }).start();
    } else {
      bounceAnim.setValue(0);
    }
  }, [showCelebration, bounceAnim]);

  // Coordinate mapping
  const getViewBoxCoords = (rawX, rawY) => {
    const { width: cWidth, height: cHeight } = canvasSizeRef.current;
    if (!cWidth || !cHeight) return { x: rawX, y: rawY };

    const cScale = Math.min(cWidth / VIEWBOX_WIDTH, cHeight / VIEWBOX_HEIGHT);
    const offsetX = (cWidth - VIEWBOX_WIDTH * cScale) / 2;
    const offsetY = (cHeight - VIEWBOX_HEIGHT * cScale) / 2;

    const x = (rawX - offsetX) / cScale;
    const y = (rawY - offsetY) / cScale;

    return {
      x: Math.max(0, Math.min(VIEWBOX_WIDTH, x)),
      y: Math.max(0, Math.min(VIEWBOX_HEIGHT, y)),
    };
  };

  // 4. PanResponder with rock-solid delta gesture tracking (prevents Android coordinate jitter & broken strokes)
  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false,

        onPanResponderGrant: (e, gestureState) => {
          let startX = e.nativeEvent.locationX;
          let startY = e.nativeEvent.locationY;
          if (typeof startX !== 'number' || isNaN(startX)) {
            const pageX = e.nativeEvent.pageX ?? gestureState.x0;
            startX = pageX - (canvasOriginRef.current.x || 0);
          }
          if (typeof startY !== 'number' || isNaN(startY)) {
            const pageY = e.nativeEvent.pageY ?? gestureState.y0;
            startY = pageY - (canvasOriginRef.current.y || 0);
          }

          activeGestureRef.current = { startX, startY };

          const pt = getViewBoxCoords(startX, startY);
          const newStroke = {
            points: [pt],
            color: selectedColorRef.current,
            width: lineWidthRef.current,
          };
          currentStrokeRef.current = newStroke;
          setCurrentStroke(newStroke);
          setIsDrawing(true);
          setShowHint(false);
        },

        onPanResponderMove: (e, gestureState) => {
          if (!currentStrokeRef.current || !activeGestureRef.current) return;
          const currentX = activeGestureRef.current.startX + gestureState.dx;
          const currentY = activeGestureRef.current.startY + gestureState.dy;

          const pt = getViewBoxCoords(currentX, currentY);
          const pts = currentStrokeRef.current.points;
          const last = pts[pts.length - 1];
          const dist = Math.hypot(pt.x - last.x, pt.y - last.y);

          if (dist >= 1.5) {
            pts.push(pt);
            if (!rafIdRef.current) {
              rafIdRef.current = requestAnimationFrame(() => {
                rafIdRef.current = null;
                if (mountedRef.current && currentStrokeRef.current) {
                  setCurrentStroke({ ...currentStrokeRef.current });
                }
              });
            }
          }
        },

        onPanResponderRelease: () => {
          if (rafIdRef.current) {
            cancelAnimationFrame(rafIdRef.current);
            rafIdRef.current = null;
          }
          if (currentStrokeRef.current && currentStrokeRef.current.points.length >= 1) {
            const pathD = createSmoothPath(currentStrokeRef.current.points);
            pathsRef.current.push({ ...currentStrokeRef.current, pathD });
            setCompletedStrokes([...pathsRef.current]);
            saveDrawingState(pathsRef.current, selectedColorRef.current, lineWidthRef.current);
          }
          activeGestureRef.current = null;
          currentStrokeRef.current = null;
          setCurrentStroke(null);
          setIsDrawing(false);
        },

        onPanResponderTerminate: () => {
          if (rafIdRef.current) {
            cancelAnimationFrame(rafIdRef.current);
            rafIdRef.current = null;
          }
          if (currentStrokeRef.current && currentStrokeRef.current.points.length >= 1) {
            const pathD = createSmoothPath(currentStrokeRef.current.points);
            pathsRef.current.push({ ...currentStrokeRef.current, pathD });
            setCompletedStrokes([...pathsRef.current]);
            saveDrawingState(pathsRef.current, selectedColorRef.current, lineWidthRef.current);
          }
          activeGestureRef.current = null;
          currentStrokeRef.current = null;
          setCurrentStroke(null);
          setIsDrawing(false);
        },
      }),
    [saveDrawingState]
  );

  // Handlers
  const handleClear = () => {
    try { Vibration.vibrate(10); } catch (e) {}
    if (rafIdRef.current) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    if (celebrateTimeoutRef.current) clearTimeout(celebrateTimeoutRef.current);
    pathsRef.current = [];
    currentStrokeRef.current = null;
    setCompletedStrokes([]);
    setCurrentStroke(null);
    setShowCelebration(false);
    setShowHint(true);
    saveDrawingState([], selectedColorRef.current, lineWidthRef.current);
    safeSpeak('Canvas cleared! Start fresh!');
  };

  const handleUndo = () => {
    try { Vibration.vibrate(8); } catch (e) {}
    if (pathsRef.current.length > 0) {
      pathsRef.current.pop();
      setCompletedStrokes([...pathsRef.current]);
      saveDrawingState(pathsRef.current, selectedColorRef.current, lineWidthRef.current);
      safeSpeak('Undone');
    }
  };

  const handleComplete = () => {
    try { Vibration.vibrate([0, 40, 60, 40]); } catch (e) {}
    if (celebrateTimeoutRef.current) clearTimeout(celebrateTimeoutRef.current);
    setShowCelebration(true);
    safeSpeak('Wonderful artwork! You are a great artist!');

    if (onComplete) {
      onComplete({ type: 'free', message: '🎨 Great artwork! Keep creating!' });
    }

    celebrateTimeoutRef.current = setTimeout(() => {
      if (mountedRef.current) {
        setShowCelebration(false);
      }
    }, 3000);
  };

  const handleBack = () => {
    try { Vibration.vibrate(8); } catch (e) {}
    currentStrokeRef.current = null;
    try {
      SoundHelper.stop();
    } catch (e) {}
    if (onBack) {
      onBack();
    } else {
      navigation.goBack();
    }
  };

  const handleColorSelect = (color, colorName) => {
    try { Vibration.vibrate(8); } catch (e) {}
    setSelectedColor(color);
    if (currentStrokeRef.current) {
      currentStrokeRef.current.color = color;
      setCurrentStroke({ ...currentStrokeRef.current });
    }
    safeSpeak(`${colorName}`);
  };

  const handleWidthSelect = (widthVal, label) => {
    try { Vibration.vibrate(8); } catch (e) {}
    setLineWidth(widthVal);
    if (currentStrokeRef.current) {
      currentStrokeRef.current.width = widthVal;
      setCurrentStroke({ ...currentStrokeRef.current });
    }
    if (label) safeSpeak(`${label} line`);
  };

  const onCanvasLayout = useCallback((e) => {
    const { width: lWidth, height: lHeight } = e.nativeEvent.layout;
    if (lWidth > 0 && lHeight > 0) {
      canvasSizeRef.current = { width: Math.round(lWidth), height: Math.round(lHeight) };
      if (canvasViewRef.current && canvasViewRef.current.measureInWindow) {
        canvasViewRef.current.measureInWindow((x, y) => {
          if (typeof x === 'number' && typeof y === 'number' && !isNaN(x) && !isNaN(y)) {
            canvasOriginRef.current = { x: Math.round(x), y: Math.round(y) };
          }
        });
      }
    }
  }, []);

  return (
    <View style={[styles.container, { backgroundColor: THEME_COLOR }]}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={true} />

      {/* HEADER (NEVER CUT OFF FROM TOP) */}
      <LinearGradient
        colors={['#A46EFF', '#8243F5', '#6D28D9']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, {
            minHeight: headerMinHeight,
            paddingHorizontal: Math.round(16 * scale),
            paddingTop: headerPaddingTop,
            paddingBottom: headerPaddingBottom,
          },
        ]}
      >
          <View style={styles.headerTopRow}>
            <TouchableOpacity
              style={[
                styles.backButton,
                {
                  width: Math.round(48 * scale),
                  height: Math.round(48 * scale),
                  borderRadius: Math.round(24 * scale),
                },
              ]}
              onPress={handleBack}
              activeOpacity={0.7}
            >
              <Icon name="arrow-back" size={Math.round(28 * scale)} color="#FFFFFF" />
            </TouchableOpacity>

            <View style={styles.headerCenter}>
              <View style={styles.headerTitleRow}>
                <Text
                  style={[styles.headerTitle, { fontSize: Math.round(25 * scale) }]} adjustsFontSizeToFit={true} minimumFontScale={0.75}
                  numberOfLines={1}
                >
                  🎨 Free Drawing
                </Text>
                <View style={styles.headerLevelPill}>
                  <Text style={styles.headerLevelPillText}>UKG</Text>
                </View>
              </View>
              <Text style={[styles.headerSubtitle, { fontSize: Math.round(14 * scale) }]} numberOfLines={1}>
                UKG Art Studio • Touch & draw freely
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
                <Icon
                  name={isSoundOn ? 'volume-up' : 'volume-off'}
                  size={Math.round(22 * scale)}
                  color={isSoundOn ? '#FFFFFF' : '#FECACA'}
                />
                <Text
                  style={[
                    styles.soundPillText,
                    !isSoundOn && styles.soundPillTextOff,
                    { fontSize: Math.round(12 * scale) },
                  ]}
                >
                  {isSoundOn ? 'Sound ON' : 'Sound OFF'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </LinearGradient>

      {/* MAIN BODY CONTENT WRAPPER */}
      <View style={styles.bodyContent}>
        <LinearGradient
          colors={['#ECE4FF', '#F3EEFF', '#EDE6FF']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={StyleSheet.absoluteFillObject}
          pointerEvents="none"
        />
        <View style={styles.ambientCloudTopRight} pointerEvents="none" />
        <View style={styles.ambientCloudTopLeft} pointerEvents="none" />
        <ScrollView
          style={styles.scrollArea}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max(bottomInset + 20, 36) }]}
          showsVerticalScrollIndicator={false}
        >
        {/* TOOLBAR: COLOR BLOBS & THICKNESS */}
        <View style={styles.toolsBar}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.colorScroll}
          >
            {COLORS.map((c) => {
              const isSelected = selectedColor === c.color;
              return (
                <TouchableOpacity
                  key={c.color}
                  style={[
                    styles.colorBlob,
                    { backgroundColor: c.color },
                    isSelected && styles.colorBlobSelected,
                  ]}
                  onPress={() => handleColorSelect(c.color, c.name)}
                  activeOpacity={0.7}
                >
                  {isSelected && <Text style={styles.checkWhite}>✓</Text>}
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Thickness Controls */}
          <View style={styles.thicknessRow}>
            <View style={styles.presetGroup}>
              {PRESET_WIDTHS.map((opt) => {
                const isSelected = lineWidth === opt.value;
                return (
                  <TouchableOpacity
                    key={opt.label}
                    style={[
                      styles.presetChip,
                      isSelected && styles.presetChipSelected,
                    ]}
                    onPress={() => handleWidthSelect(opt.value, opt.label)}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.presetText,
                        isSelected && styles.presetTextSelected,
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Stepper Buttons: [-] and [+] */}
            <View style={[styles.stepperContainer, { height: 40 }]}>
              <TouchableOpacity
                style={[styles.stepBtn, { height: 34, width: 34 }]}
                onPress={() => handleWidthSelect(Math.max(lineWidth - 4, 12))}
                activeOpacity={0.6}
              >
                <Text style={styles.stepBtnText}>–</Text>
              </TouchableOpacity>

              <View style={styles.stepValueBadge}>
                <View
                  style={[
                    styles.stepDotPreview,
                    {
                      width: Math.min(lineWidth / 2, 14),
                      height: Math.min(lineWidth / 2, 14),
                      backgroundColor: selectedColor,
                    },
                  ]}
                />
                <Text style={styles.stepValueText}>{lineWidth}px</Text>
              </View>

              <TouchableOpacity
                style={[styles.stepBtn, styles.stepBtnAdd]}
                onPress={() => handleWidthSelect(Math.min(lineWidth + 4, 50))}
                activeOpacity={0.6}
              >
                <Text style={[styles.stepBtnText, { color: '#FFFFFF' }]}>+</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* DRAWING CANVAS */}
        <View
          ref={canvasViewRef}
          style={[styles.canvasContainer, { height: Math.min(width * 0.95, 380) }]}
          onLayout={onCanvasLayout}
          {...panResponder.panHandlers}
        >
          <Svg
            width="100%"
            height="100%"
            viewBox={`0 0 ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`}
            preserveAspectRatio="xMidYMid meet"
            pointerEvents="none"
          >
            {/* Completed Strokes */}
            {completedStrokes.map((stroke, index) => {
              const d = stroke.pathD || createSmoothPath(stroke.points);
              if (!d) return null;
              return (
                <Path
                  key={`stroke-${index}`}
                  d={d}
                  fill="none"
                  stroke={stroke.color}
                  strokeWidth={stroke.width}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              );
            })}

            {/* Current Active Stroke */}
            {currentStroke && currentStroke.points.length > 0 && (
              <Path
                d={createSmoothPath(currentStroke.points)}
                fill="none"
                stroke={currentStroke.color}
                strokeWidth={currentStroke.width}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
          </Svg>

          {/* Hint Overlay */}
          {showHint && completedStrokes.length === 0 && !isDrawing && (
            <View style={styles.hintBox} pointerEvents="none">
              <Text style={styles.hintEmoji}>🎨</Text>
              <Text style={styles.hintTitle}>Touch & draw anywhere!</Text>
              <Text style={styles.hintSubtitle}>Create your favorite picture</Text>
            </View>
          )}

          {/* Celebration Overlay */}
          {showCelebration && (
            <Animated.View
              style={[
                styles.celebrationOverlay,
                { transform: [{ scale: bounceAnim }] },
              ]}
              pointerEvents="none"
            >
              <Text style={styles.celebrationEmoji}>🎉 🌟 🎨</Text>
              <Text style={styles.celebrationTitle}>Beautiful Artwork!</Text>
              <Text style={styles.celebrationSubtitle}>You are a wonderful artist!</Text>
            </Animated.View>
          )}
        </View>

        {/* ACTIONS */}
        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={handleUndo}
            activeOpacity={0.7}
          >
            <Icon name="undo" size={20} color={THEME_COLOR} />
            <Text style={styles.actionBtnText}>Undo</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionBtn}
            onPress={handleClear}
            activeOpacity={0.7}
          >
            <Icon name="delete-outline" size={20} color="#E74C3C" />
            <Text style={[styles.actionBtnText, { color: '#E74C3C' }]}>Clear</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.finishBtn, { backgroundColor: THEME_COLOR }]}
            onPress={handleComplete}
            activeOpacity={0.8}
          >
            <Icon name="check-circle" size={22} color="#FFFFFF" />
            <Text style={styles.finishBtnText}>Finish Art</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME_COLOR,
  },
  bodyContent: {
    flex: 1,
    backgroundColor: '#ECE4FF',
  },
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
  headerCenter: {
    flex: 1,
    marginHorizontal: 12,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerLevelPill: {
    backgroundColor: '#FEF08A',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 12,
  },
  headerLevelPillText: {
    color: '#854D0E',
    fontSize: 11.5,
    fontWeight: '900',
  },
  headerTitle: {
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  headerSubtitle: {
    color: 'rgba(255,255,255,0.92)',
    marginTop: 3,
    fontWeight: '600',
  },
  soundPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 22,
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
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 30,
  },
  toolsBar: {
    paddingHorizontal: 4,
    paddingVertical: 6,
  },
  colorScroll: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  colorBlob: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
  },
  colorBlobSelected: {
    borderWidth: 3.5,
    borderColor: '#0F172A',
    transform: [{ scale: 1.15 }],
  },
  checkWhite: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
  },
  thicknessRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
    gap: 6,
  },
  presetGroup: {
    flex: 1,
    flexDirection: 'row',
    gap: 4,
  },
  presetChip: {
    flex: 1,
    paddingVertical: 7,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    height: 40,
  },
  presetChipSelected: {
    borderColor: '#059669',
    backgroundColor: '#D1FAE5',
    elevation: 1,
  },
  presetText: {
    fontSize: 11,
    color: '#64748B',
  },
  presetTextSelected: {
    color: '#059669',
    fontWeight: 'bold',
  },
  stepperContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    paddingHorizontal: 4,
    paddingVertical: 3,
    gap: 4,
    height: 40,
  },
  stepBtn: {
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    height: 34,
    width: 34,
  },
  stepBtnAdd: {
    backgroundColor: '#059669',
  },
  stepBtnText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#334155',
    lineHeight: 22,
  },
  stepValueBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 5,
  },
  stepDotPreview: {
    borderRadius: 10,
    maxHeight: 14,
    maxWidth: 14,
  },
  stepValueText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#334155',
  },
  canvasContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 2,
    borderColor: '#A7F3D0',
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#059669',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    marginBottom: 16,
  },
  hintBox: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.85)',
  },
  hintEmoji: {
    fontSize: 48,
    marginBottom: 8,
  },
  hintTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#555',
  },
  hintSubtitle: {
    fontSize: 13,
    color: '#888',
    marginTop: 4,
  },
  celebrationOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(5, 150, 105, 0.95)',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20,
    padding: 20,
  },
  celebrationEmoji: {
    fontSize: 52,
    marginBottom: 10,
  },
  celebrationTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  celebrationSubtitle: {
    fontSize: 15,
    color: '#E0D6FF',
    marginTop: 6,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#A7F3D0',
    elevation: 2,
  },
  actionBtnText: {
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 6,
    color: THEME_COLOR,
  },
  finishBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 22,
    borderRadius: 14,
    elevation: 3,
  },
  finishBtnText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginLeft: 6,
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

export default UKGFreeTracing;