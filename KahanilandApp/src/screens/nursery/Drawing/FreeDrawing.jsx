// src/screens/nursery/Drawing/FreeDrawing.jsx
// Nursery Free Drawing Studio - Exactly matching LKG Reference Implementation

import React, {
  useEffect,
  useRef,
  useState,
  useMemo,
  useCallback,
  memo,
} from 'react';

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  PanResponder,
  ScrollView,
  Animated,
  useWindowDimensions,
  Modal,
  Alert,
  FlatList,
  StatusBar,
  Platform,
} from 'react-native';

import { useNavigation, useFocusEffect } from '@react-navigation/native';
import Svg, { Path } from 'react-native-svg';
import Icon from 'react-native-vector-icons/MaterialIcons';
import Orientation from 'react-native-orientation-locker';
import LinearGradient from 'react-native-linear-gradient';
import SoundHelper from '../../../utils/SoundHelper';
import { safeStorage } from '../../../utils/storage';
import { sessionService } from '../../../services/sessionService';
import { useScreenInsets } from '../../../hooks/useScreenInsets';

export const FREE_DRAWING_STORAGE_KEY = '@kahaniland_nursery_free_drawing';
export const FREE_DRAWING_GALLERY_KEY = '@kahaniland_nursery_saved_drawings';

// ============================================================
// CONSTANTS & PALETTE (EXACTLY MATCHING LKG)
// ============================================================

const THEME_COLOR = '#0284C7';

const COLORS = [
  { name: 'Red', color: '#FF4757' },
  { name: 'Orange', color: '#FFA502' },
  { name: 'Yellow', color: '#FFD32A' },
  { name: 'Green', color: '#2ED573' },
  { name: 'Teal', color: '#1ABC9C' },
  { name: 'Sky Blue', color: '#00D2D3' },
  { name: 'Blue', color: '#1E90FF' },
  { name: 'Indigo', color: '#3742FA' },
  { name: 'Purple', color: '#9B59B6' },
  { name: 'Pink', color: '#FF6B81' },
  { name: 'Hot Pink', color: '#FF1493' },
  { name: 'Brown', color: '#8B4513' },
  { name: 'Gold', color: '#ECCC68' },
  { name: 'Grey', color: '#747D8C' },
  { name: 'Black', color: '#000000' },
];

const PRESET_WIDTHS = [
  { label: 'Fine', value: 6 },
  { label: 'Normal', value: 12 },
  { label: 'Thick', value: 20 },
  { label: 'Bold', value: 30 },
];

// ============================================================
// ACCURATE 1:1 FINGER-TRACKING PATH GENERATOR (LKG PROVEN LOGIC)
// ============================================================
const createDirectPath = (points) => {
  if (!points || points.length === 0) return '';
  const p0 = points[0];

  // Single point (tap/click): renders a crisp circular dot of diameter = strokeWidth
  if (points.length === 1) {
    return `M ${p0.x.toFixed(1)} ${p0.y.toFixed(1)} L ${(p0.x + 0.05).toFixed(2)} ${p0.y.toFixed(1)}`;
  }

  let d = `M ${p0.x.toFixed(1)} ${p0.y.toFixed(1)}`;
  for (let i = 1; i < points.length; i++) {
    const pt = points[i];
    d += ` L ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
  }
  return d;
};

const formatDrawingDate = (timestamp) => {
  if (!timestamp) return 'Drawing';
  try {
    const d = new Date(timestamp);
    if (isNaN(d.getTime())) return 'Drawing';
    const now = new Date();
    const isToday = d.toDateString() === now.toDateString();
    const hours = d.getHours();
    const minutes = d.getMinutes().toString().padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const formattedHours = (hours % 12 || 12).toString();
    const timeStr = `${formattedHours}:${minutes} ${ampm}`;
    if (isToday) {
      return `Today, ${timeStr}`;
    }
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${months[d.getMonth()]} ${d.getDate()}, ${timeStr}`;
  } catch (_) {
    return 'Drawing';
  }
};

// ============================================================
// MEMOIZED COMPLETED STROKES COMPONENT (MATCHING LKG)
// ============================================================
const CompletedStrokes = memo(({ strokes }) => {
  return (
    <>
      {strokes.map((stroke, idx) => (
        <Path
          key={`stroke-${idx}`}
          d={stroke.pathD}
          fill="none"
          stroke={stroke.color}
          strokeWidth={stroke.isEraser ? stroke.width + 10 : stroke.width}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </>
  );
});

// ============================================================
// MAIN COMPONENT
// ============================================================

const FreeDrawing = ({ onComplete, onBack }) => {
  const navigation = useNavigation();
  const { topInset, bottomInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();

  // Canvas dynamic dimensions (1:1 with screen points, zero scaling offset)
  const [canvasDimensions, setCanvasDimensions] = useState({
    width: Math.max(320, Math.round(screenWidth - 24)),
    height: Math.max(360, Math.round(screenHeight * 0.50)),
  });

  const [completedStrokes, setCompletedStrokes] = useState([]);
  const [currentStroke, setCurrentStroke] = useState(null);
  const [currentStrokePath, setCurrentStrokePath] = useState('');
  const [selectedColor, setSelectedColor] = useState('#FF4757');
  const [isEraser, setIsEraser] = useState(false);
  const [lineWidth, setLineWidth] = useState(12);
  const [isDrawing, setIsDrawing] = useState(false);
  const [isFingerDown, setIsFingerDown] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [showHint, setShowHint] = useState(true);
  const [isSoundEnabled, setIsSoundEnabled] = useState(() =>
    SoundHelper.isSoundEnabled ? SoundHelper.isSoundEnabled() : true
  );
  const [savedDrawings, setSavedDrawings] = useState([]);
  const [isGalleryVisible, setIsGalleryVisible] = useState(false);
  const [isDeleteAllModalVisible, setIsDeleteAllModalVisible] = useState(false);

  // Undo / Redo history stacks
  const redoStackRef = useRef([]);

  // Refs for zero-latency gesture handling
  const canvasRef = useRef(null);
  const canvasOriginRef = useRef({ x: 0, y: 0 });
  const activeGestureRef = useRef(null);
  const canvasSizeRef = useRef({
    width: Math.max(320, Math.round(screenWidth - 24)),
    height: Math.max(360, Math.round(screenHeight * 0.50)),
  });
  const pathsRef = useRef([]);
  const currentStrokeRef = useRef(null);
  const selectedColorRef = useRef(selectedColor);
  const isEraserRef = useRef(false);
  const lastColorRef = useRef('#FF4757');
  const lineWidthRef = useRef(lineWidth);
  const celebrateTimeoutRef = useRef(null);
  const bounceAnim = useRef(new Animated.Value(0)).current;
  const mountedRef = useRef(true);
  const rafIdRef = useRef(null);

  // Keep refs in sync
  selectedColorRef.current = selectedColor;
  isEraserRef.current = isEraser;
  lineWidthRef.current = lineWidth;

  const getUserId = () => {
    try {
      return sessionService?.getCurrentUser?.()?.id || null;
    } catch (e) {
      return null;
    }
  };

  const safeSpeak = useCallback((text) => {
    try {
      if (SoundHelper.isSoundEnabled && !SoundHelper.isSoundEnabled()) return;
      SoundHelper.speak(text);
    } catch (_) {}
  }, []);

  const safePopSound = useCallback(() => {
    try {
      if (SoundHelper.playPopSound) {
        SoundHelper.playPopSound();
      }
    } catch (_) {}
  }, []);

  // Load saved drawings gallery (LKG feature adapted to Nursery keys)
  const loadGalleryDrawings = useCallback(async () => {
    try {
      const uid = getUserId();
      let raw = null;
      if (uid) {
        raw = await safeStorage.getItem(`${FREE_DRAWING_GALLERY_KEY}_user_${uid}`);
      }
      if (!raw) {
        raw = await safeStorage.getItem(FREE_DRAWING_GALLERY_KEY);
      }
      if (raw) {
        const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
        if (Array.isArray(parsed)) {
          setSavedDrawings(parsed);
        }
      }
    } catch (e) {
      console.warn('[FreeDrawing] Failed loading gallery drawings:', e);
    }
  }, []);

  // Save drawing progress (persists active drawing state for instant restore)
  const saveDrawingState = useCallback(async (strokes, color, width) => {
    try {
      const payload = {
        paths: strokes || pathsRef.current || [],
        selectedColor: color || selectedColorRef.current,
        lineWidth: typeof width === 'number' ? width : lineWidthRef.current,
        lastUpdated: Date.now(),
      };
      await safeStorage.setItem(FREE_DRAWING_STORAGE_KEY, payload);
      const uid = getUserId();
      if (uid) {
        await safeStorage.setItem(`${FREE_DRAWING_STORAGE_KEY}_user_${uid}`, payload);
      }
    } catch (err) {
      console.warn('[FreeDrawing] Failed to save drawing state:', err);
    }
  }, []);

  // Load saved active drawing on mount
  const loadSavedDrawing = useCallback(async () => {
    try {
      const uid = getUserId();
      let raw = null;
      if (uid) {
        raw = await safeStorage.getItem(`${FREE_DRAWING_STORAGE_KEY}_user_${uid}`);
      }
      if (!raw) {
        raw = await safeStorage.getItem(FREE_DRAWING_STORAGE_KEY);
      }
      if (raw) {
        const data = typeof raw === 'string' ? JSON.parse(raw) : raw;
        if (data && Array.isArray(data.paths) && data.paths.length > 0) {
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
      console.warn('[FreeDrawing] Failed to load drawing:', err);
    }
  }, []);

  useEffect(() => {
    loadSavedDrawing();
    loadGalleryDrawings();
    const unsub = sessionService?.subscribe?.(() => {
      loadSavedDrawing();
      loadGalleryDrawings();
    });
    return () => {
      unsub && unsub();
    };
  }, [loadSavedDrawing, loadGalleryDrawings]);

  useFocusEffect(
    useCallback(() => {
      loadSavedDrawing();
      loadGalleryDrawings();
    }, [loadSavedDrawing, loadGalleryDrawings])
  );

  useEffect(() => {
    mountedRef.current = true;
    if (Orientation && typeof Orientation.lockToPortrait === 'function') {
      try {
        Orientation.lockToPortrait();
      } catch (_) {}
    }
    const timer = setTimeout(() => {
      safeSpeak('Free Drawing! Let your creativity flow! Touch anywhere to draw or make dots!');
    }, 120);

    return () => {
      clearTimeout(timer);
      mountedRef.current = false;
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
      if (celebrateTimeoutRef.current) clearTimeout(celebrateTimeoutRef.current);
      currentStrokeRef.current = null;
      try {
        SoundHelper.stop();
      } catch (_) {}
    };
  }, [safeSpeak]);

  useEffect(() => {
    if (showCelebration) {
      Animated.spring(bounceAnim, {
        toValue: 1,
        friction: 5,
        tension: 40,
        useNativeDriver: true,
      }).start();
      celebrateTimeoutRef.current = setTimeout(() => {
        Animated.timing(bounceAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }).start(() => setShowCelebration(false));
      }, 3500);
    }
  }, [showCelebration, bounceAnim]);

  const handleCanvasLayout = (e) => {
    const { width, height } = e.nativeEvent.layout;
    if (width > 0 && height > 0) {
      const roundedW = Math.round(width);
      const roundedH = Math.round(height);
      setCanvasDimensions({ width: roundedW, height: roundedH });
      canvasSizeRef.current = { width: roundedW, height: roundedH };
      if (canvasRef.current && canvasRef.current.measureInWindow) {
        canvasRef.current.measureInWindow((x, y) => {
          if (typeof x === 'number' && typeof y === 'number' && !isNaN(x) && !isNaN(y)) {
            canvasOriginRef.current = { x: Math.round(x), y: Math.round(y) };
          }
        });
      }
    }
  };

  // ============================================================
  // ROCK-SOLID PAN RESPONDER (ACCURATE 1:1 FINGER DELTA TRACKING)
  // ============================================================
  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false,

        // On Touch Down: Instantly render dot at exact touch location
        onPanResponderGrant: (e, gestureState) => {
          const canvasWidth = canvasSizeRef.current.width;
          const canvasHeight = canvasSizeRef.current.height;

          let startX = e.nativeEvent.locationX;
          let startY = e.nativeEvent.locationY;

          if (typeof startX !== 'number' || isNaN(startX)) {
            const pageX = e.nativeEvent.pageX ?? gestureState.x0;
            startX = pageX - canvasOriginRef.current.x;
          }
          if (typeof startY !== 'number' || isNaN(startY)) {
            const pageY = e.nativeEvent.pageY ?? gestureState.y0;
            startY = pageY - canvasOriginRef.current.y;
          }

          startX = Math.max(0, Math.min(canvasWidth, Math.round(startX * 10) / 10));
          startY = Math.max(0, Math.min(canvasHeight, Math.round(startY * 10) / 10));

          activeGestureRef.current = {
            startX,
            startY,
          };

          const pt = { x: startX, y: startY };
          const isEraserStroke = isEraserRef.current;
          const strokeColor = isEraserStroke ? '#FFFFFF' : selectedColorRef.current;

          const newStroke = {
            points: [pt],
            color: strokeColor,
            width: lineWidthRef.current,
            isEraser: isEraserStroke,
          };
          currentStrokeRef.current = newStroke;

          const dotPath = createDirectPath([pt]);
          setCurrentStroke(newStroke);
          setCurrentStrokePath(dotPath);
          setIsFingerDown(true);
          setIsDrawing(true);
          setShowHint(false);
          redoStackRef.current = [];
        },

        // On Touch Move: Follow finger with pure delta tracking from gestureState.dx / dy
        onPanResponderMove: (e, gestureState) => {
          if (!currentStrokeRef.current || !activeGestureRef.current) return;

          const { startX, startY } = activeGestureRef.current;
          const canvasWidth = canvasSizeRef.current.width;
          const canvasHeight = canvasSizeRef.current.height;

          const rawX = startX + gestureState.dx;
          const rawY = startY + gestureState.dy;

          const pt = {
            x: Math.max(0, Math.min(canvasWidth, Math.round(rawX * 10) / 10)),
            y: Math.max(0, Math.min(canvasHeight, Math.round(rawY * 10) / 10)),
          };

          const pts = currentStrokeRef.current.points;
          const last = pts[pts.length - 1];

          const stepDx = pt.x - last.x;
          const stepDy = pt.y - last.y;
          const distSq = stepDx * stepDx + stepDy * stepDy;

          // Record point if moved at least 1.5px
          if (distSq >= 2.25) {
            pts.push(pt);

            if (!rafIdRef.current) {
              rafIdRef.current = requestAnimationFrame(() => {
                rafIdRef.current = null;
                if (mountedRef.current && currentStrokeRef.current) {
                  const pathD = createDirectPath(currentStrokeRef.current.points);
                  setCurrentStrokePath(pathD);
                }
              });
            }
          }
        },

        // On Touch Up: Commit stroke accurately
        onPanResponderRelease: (e, gestureState) => {
          if (rafIdRef.current) {
            cancelAnimationFrame(rafIdRef.current);
            rafIdRef.current = null;
          }

          if (currentStrokeRef.current && activeGestureRef.current) {
            const { startX, startY } = activeGestureRef.current;
            const canvasWidth = canvasSizeRef.current.width;
            const canvasHeight = canvasSizeRef.current.height;

            const finalPt = {
              x: Math.max(0, Math.min(canvasWidth, Math.round((startX + gestureState.dx) * 10) / 10)),
              y: Math.max(0, Math.min(canvasHeight, Math.round((startY + gestureState.dy) * 10) / 10)),
            };

            const pts = currentStrokeRef.current.points;
            if (pts.length > 0) {
              const last = pts[pts.length - 1];
              const dx = finalPt.x - last.x;
              const dy = finalPt.y - last.y;
              if (dx * dx + dy * dy >= 2.25) {
                pts.push(finalPt);
              }
            }

            if (currentStrokeRef.current.points.length >= 1) {
              const pathD = createDirectPath(currentStrokeRef.current.points);
              const newStrokeItem = {
                ...currentStrokeRef.current,
                points: [...currentStrokeRef.current.points],
                pathD,
              };
              pathsRef.current.push(newStrokeItem);
              const updated = [...pathsRef.current];
              setCompletedStrokes(updated);
              saveDrawingState(updated, selectedColorRef.current, lineWidthRef.current);
            }
          }

          currentStrokeRef.current = null;
          activeGestureRef.current = null;
          setCurrentStroke(null);
          setCurrentStrokePath('');
          setIsFingerDown(false);
          setIsDrawing(false);
        },

        onPanResponderTerminate: () => {
          if (rafIdRef.current) {
            cancelAnimationFrame(rafIdRef.current);
            rafIdRef.current = null;
          }
          if (currentStrokeRef.current && currentStrokeRef.current.points.length >= 1) {
            const pathD = createDirectPath(currentStrokeRef.current.points);
            const newStrokeItem = {
              ...currentStrokeRef.current,
              points: [...currentStrokeRef.current.points],
              pathD,
            };
            pathsRef.current.push(newStrokeItem);
            const updated = [...pathsRef.current];
            setCompletedStrokes(updated);
            saveDrawingState(updated, selectedColorRef.current, lineWidthRef.current);
          }
          currentStrokeRef.current = null;
          activeGestureRef.current = null;
          setCurrentStroke(null);
          setCurrentStrokePath('');
          setIsFingerDown(false);
          setIsDrawing(false);
        },
      }),
    [saveDrawingState]
  );

  // ============================================================
  // ACTIONS: UNDO, REDO, CLEAR, SAVE, GALLERY
  // ============================================================

  const handleUndo = () => {
    safePopSound();
    if (pathsRef.current.length > 0) {
      const popped = pathsRef.current.pop();
      redoStackRef.current.push(popped);
      const updated = [...pathsRef.current];
      setCompletedStrokes(updated);
      saveDrawingState(updated, selectedColorRef.current, lineWidthRef.current);
      safeSpeak('Undo');
    }
  };

  const handleClear = () => {
    safePopSound();
    pathsRef.current = [];
    redoStackRef.current = [];
    setCompletedStrokes([]);
    setCurrentStroke(null);
    setCurrentStrokePath('');
    setShowHint(true);
    saveDrawingState([], selectedColorRef.current, lineWidthRef.current);
    safeSpeak('Canvas cleared! Start fresh!');
  };

  const handleSave = async () => {
    safePopSound();
    if (completedStrokes.length === 0) {
      safeSpeak('Draw something first to save!');
      return;
    }

    try {
      const uid = getUserId();
      const newDrawing = {
        id: `drawing_${Date.now()}`,
        timestamp: Date.now(),
        strokes: [...completedStrokes],
        dimensions: { ...canvasDimensions },
      };

      const updatedGallery = [newDrawing, ...savedDrawings.slice(0, 49)];
      setSavedDrawings(updatedGallery);
      await safeStorage.setItem(FREE_DRAWING_GALLERY_KEY, updatedGallery);
      if (uid) {
        await safeStorage.setItem(`${FREE_DRAWING_GALLERY_KEY}_user_${uid}`, updatedGallery);
      }

      setShowCelebration(true);
      safeSpeak('Great job! Your beautiful drawing is saved!');
      if (onComplete) {
        onComplete({ type: 'freedrawing', strokesCount: completedStrokes.length });
      }
    } catch (err) {
      console.warn('[FreeDrawing] Failed saving drawing to gallery:', err);
      Alert.alert('Save Drawing', 'Failed to save drawing to gallery.');
    }
  };

  const handleLoadDrawing = (drawing) => {
    safePopSound();
    if (drawing && Array.isArray(drawing.strokes)) {
      pathsRef.current = [...drawing.strokes];
      redoStackRef.current = [];
      setCompletedStrokes([...drawing.strokes]);
      setShowHint(false);
      saveDrawingState(drawing.strokes, selectedColorRef.current, lineWidthRef.current);
      setIsGalleryVisible(false);
      safeSpeak('Drawing loaded on slate!');
    }
  };

  const handleDeleteDrawing = async (id) => {
    safePopSound();
    try {
      const uid = getUserId();
      const filtered = savedDrawings.filter((d) => d.id !== id);
      setSavedDrawings(filtered);
      await safeStorage.setItem(FREE_DRAWING_GALLERY_KEY, filtered);
      if (uid) {
        await safeStorage.setItem(`${FREE_DRAWING_GALLERY_KEY}_user_${uid}`, filtered);
      }
      safeSpeak('Drawing deleted!');
    } catch (e) {
      console.warn('[FreeDrawing] Failed deleting drawing:', e);
    }
  };

  const handleDeleteAllDrawings = () => {
    if (!savedDrawings || savedDrawings.length === 0) return;
    safePopSound();
    setIsDeleteAllModalVisible(true);
  };

  const confirmDeleteAll = async () => {
    safePopSound();
    try {
      const uid = getUserId();
      setSavedDrawings([]);
      await safeStorage.setItem(FREE_DRAWING_GALLERY_KEY, []);
      if (uid) {
        await safeStorage.setItem(`${FREE_DRAWING_GALLERY_KEY}_user_${uid}`, []);
      }
      setIsDeleteAllModalVisible(false);
      safeSpeak('All drawings deleted!');
    } catch (err) {
      console.warn('[FreeDrawing] Failed deleting all drawings:', err);
    }
  };

  const handleBack = () => {
    safePopSound();
    currentStrokeRef.current = null;
    try {
      SoundHelper.stop();
    } catch (_) {}
    if (onBack) {
      onBack();
    } else {
      navigation.goBack();
    }
  };

  const toggleSound = () => {
    safePopSound();
    const next = !isSoundEnabled;
    setIsSoundEnabled(next);
    if (SoundHelper.setSoundEnabled) {
      SoundHelper.setSoundEnabled(next);
    }
    if (next) {
      safeSpeak('Sound on!');
    }
  };

  const handleToggleEraser = () => {
    safePopSound();
    if (isEraser) {
      setIsEraser(false);
      isEraserRef.current = false;
      const matched = COLORS.find((c) => c.color === selectedColor);
      safeSpeak(`${matched ? matched.name : 'Color'} brush`);
    } else {
      lastColorRef.current = selectedColor;
      setIsEraser(true);
      isEraserRef.current = true;
      safeSpeak('Eraser tool');
    }
  };

  const handleColorSelect = (color, colorName) => {
    safePopSound();
    setIsEraser(false);
    isEraserRef.current = false;
    setSelectedColor(color);
    selectedColorRef.current = color;
    lastColorRef.current = color;
    if (currentStrokeRef.current) {
      currentStrokeRef.current.color = color;
      currentStrokeRef.current.isEraser = false;
    }
    safeSpeak(`${colorName}`);
  };

  const handleWidthSelect = (width, label) => {
    safePopSound();
    setLineWidth(width);
    lineWidthRef.current = width;
    if (currentStrokeRef.current) {
      currentStrokeRef.current.width = width;
    }
    if (isEraser) {
      safeSpeak(`${label} eraser`);
    } else {
      safeSpeak(`${label} line`);
    }
  };

  const vbW = canvasDimensions.width;
  const vbH = canvasDimensions.height;

  return (
    <View style={styles.container}>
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

      {/* HEADER (EXACTLY MATCHING LKG) */}
      <LinearGradient
        colors={['#0284C7', '#0EA5E9', '#38BDF8']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { minHeight: headerMinHeight, paddingTop: headerPaddingTop, paddingBottom: headerPaddingBottom,}]}
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={handleBack}
          activeOpacity={0.7}
        >
          <Icon name="arrow-back" size={26} color="#FFFFFF" />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>🎨 Free Drawing Studio</Text>
          <Text style={styles.headerSubtitle}>Touch to draw • Click for cute dots ✨</Text>
        </View>

        <View style={styles.headerRightActions}>
          <TouchableOpacity
            style={styles.headerGalleryBtn}
            onPress={() => {
              safePopSound();
              setIsGalleryVisible(true);
            }}
            activeOpacity={0.7}
            accessibilityLabel="Saved Drawings"
          >
            <Icon name="photo-library" size={21} color="#FFFFFF" />
            {savedDrawings.length > 0 && (
              <View style={styles.headerGalleryBadge}>
                <Text style={styles.headerGalleryBadgeText}>{savedDrawings.length}</Text>
              </View>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.soundButton, !isSoundEnabled && styles.soundButtonMuted]}
            onPress={toggleSound}
            activeOpacity={0.7}
            accessibilityLabel={isSoundEnabled ? 'Sound On' : 'Sound Off'}
          >
            <Icon
              name={isSoundEnabled ? 'volume-up' : 'volume-off'}
              size={22}
              color="#FFFFFF"
            />
            <View style={[styles.soundBadge, { backgroundColor: isSoundEnabled ? '#2ED573' : '#FF4757' }]}>
              <Text style={styles.soundBadgeText}>{isSoundEnabled ? 'ON' : 'OFF'}</Text>
            </View>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {/* COMPACT CLEAN ART STUDIO INFO BAR (MATCHING LKG & UNIT TESTS) */}
      <View style={styles.artCard}>
        <View style={styles.artBadge}>
          <Text style={styles.artBadgeEmoji}>🎨</Text>
        </View>
        <View style={styles.artInfo}>
          <Text style={styles.artTitle}>
            Kid's <Text style={styles.boldArt}>Magic Slate</Text>
          </Text>
          {/* Exact phrase matching tests as a single string: Saved • X strokes */}
          <Text style={styles.artSub}>
            {`Saved • ${completedStrokes.length} ${completedStrokes.length === 1 ? 'stroke' : 'strokes'}`}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.artCardSavedBtn}
          onPress={() => {
            safePopSound();
            setIsGalleryVisible(true);
          }}
          activeOpacity={0.7}
        >
          <Icon name="photo-library" size={15} color={THEME_COLOR} />
          <Text style={styles.artCardSavedText}>Saved: {savedDrawings.length}</Text>
        </TouchableOpacity>
        <View style={styles.strokeCountBadge}>
          <Text style={styles.strokeCountNumber}>{completedStrokes.length}</Text>
          <Text style={styles.strokeCountText}>{completedStrokes.length === 1 ? 'Stroke' : 'Strokes'}</Text>
        </View>
      </View>

      {/* TOOLBAR: COLOR BLOBS, ERASER & THICKNESS (EXACTLY MATCHING LKG) */}
      <View style={styles.toolsBar}>
        <View style={styles.paletteRow}>
          {/* Dedicated Eraser Tool Button (Pinned & Always Visible) */}
          <TouchableOpacity
            style={[
              styles.eraserToolBtn,
              isEraser && styles.eraserToolBtnActive,
            ]}
            onPress={handleToggleEraser}
            activeOpacity={0.7}
            accessibilityLabel="Eraser Tool"
          >
            <View style={[styles.eraserIconWrap, isEraser && styles.eraserIconWrapActive]}>
              <Icon
                name="auto-fix-high"
                size={17}
                color={isEraser ? '#FFFFFF' : THEME_COLOR}
              />
            </View>
            <Text style={[styles.eraserToolText, isEraser && styles.eraserToolTextActive]}>
              Eraser
            </Text>
          </TouchableOpacity>

          <View style={styles.paletteDivider} />

          {/* Color Blobs */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.colorScroll}
            keyboardShouldPersistTaps="handled"
          >
            {COLORS.map((c) => {
              const isSelected = !isEraser && selectedColor === c.color;
              return (
                <TouchableOpacity
                  key={c.color}
                  style={[
                    styles.colorBlob,
                    { backgroundColor: c.color },
                    isSelected && (c.color === '#000000' ? styles.colorBlobSelectedDark : styles.colorBlobSelected),
                  ]}
                  onPress={() => handleColorSelect(c.color, c.name)}
                  activeOpacity={0.7}
                >
                  {isSelected && <Text style={styles.checkWhite}>✓</Text>}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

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
          <View style={styles.stepperContainer}>
            <TouchableOpacity
              style={styles.stepBtn}
              onPress={() => {
                safePopSound();
                setLineWidth((prev) => {
                  const next = Math.max(prev - 2, 4);
                  lineWidthRef.current = next;
                  return next;
                });
              }}
              activeOpacity={0.6}
            >
              <Text style={styles.stepBtnText}>–</Text>
            </TouchableOpacity>

            <View style={styles.stepValueBadge}>
              <View
                style={[
                  styles.stepDotPreview,
                  {
                    width: Math.min(Math.max(lineWidth / 2.2, 4), 16),
                    height: Math.min(Math.max(lineWidth / 2.2, 4), 16),
                    backgroundColor: isEraser ? '#94A3B8' : selectedColor,
                  },
                ]}
              />
              <Text style={styles.stepValueText}>{lineWidth}px</Text>
            </View>

            <TouchableOpacity
              style={[styles.stepBtn, styles.stepBtnAdd]}
              onPress={() => {
                safePopSound();
                setLineWidth((prev) => {
                  const next = Math.min(prev + 2, 46);
                  lineWidthRef.current = next;
                  return next;
                });
              }}
              activeOpacity={0.6}
            >
              <Text style={[styles.stepBtnText, styles.stepBtnTextAdd]}>+</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* DRAWING PAPER CANVAS (MATCHING LKG) */}
      <View style={styles.canvasWrapper}>
        <View
          ref={canvasRef}
          style={[
            styles.drawingPaper,
            isFingerDown && styles.drawingPaperActive,
          ]}
          onLayout={handleCanvasLayout}
          collapsable={false}
        >
          <Svg
            width="100%"
            height="100%"
            viewBox={`0 0 ${vbW} ${vbH}`}
            pointerEvents="none"
          >
            <CompletedStrokes strokes={completedStrokes} />
            {currentStroke && currentStrokePath ? (
              <Path
                d={currentStrokePath}
                fill="none"
                stroke={currentStroke.color}
                strokeWidth={currentStroke.isEraser ? currentStroke.width + 10 : currentStroke.width}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : null}
          </Svg>

          {/* Empty Canvas Hint */}
          {showHint && completedStrokes.length === 0 && !currentStroke && (
            <View style={styles.canvasEmptyHint} pointerEvents="none">
              <Text style={styles.canvasEmptyEmoji}>🎨</Text>
              <Text style={styles.canvasEmptyTitle}>Start drawing here!</Text>
              <Text style={styles.canvasEmptySub}>Touch to draw • Click for cute dots ✨</Text>
            </View>
          )}

          {/* Dedicated Transparent Touch Gesture Overlay (Leaf View, No Target-Swapping) */}
          <View
            style={StyleSheet.absoluteFill}
            collapsable={false}
            {...panResponder.panHandlers}
          />

          {/* CELEBRATION OVERLAY */}
          {showCelebration && (
            <Animated.View
              style={[
                styles.celebrationOverlay,
                { transform: [{ scale: bounceAnim }] },
              ]}
              pointerEvents="box-none"
            >
              <View style={styles.celebrateCard}>
                <Text style={styles.celebrateEmoji}>🌟 🎨 🏆</Text>
                <Text style={styles.celebrateTitle}>Masterpiece Saved! ⭐</Text>
                <Text style={styles.celebrateSub}>
                  Your creative drawing has been safely stored in your gallery!
                </Text>
                <View style={styles.celebrateBtnRow}>
                  <TouchableOpacity
                    style={styles.celebrateKeepBtn}
                    onPress={() => {
                      safePopSound();
                      setShowCelebration(false);
                    }}
                    activeOpacity={0.7}
                  >
                    <Icon name="brush" size={15} color="#0284C7" />
                    <Text style={styles.celebrateKeepText}>Keep Drawing</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.celebrateGalleryBtn}
                    onPress={() => {
                      safePopSound();
                      setShowCelebration(false);
                      setIsGalleryVisible(true);
                    }}
                    activeOpacity={0.7}
                  >
                    <Icon name="photo-library" size={15} color="#FFFFFF" />
                    <Text style={styles.celebrateGalleryText}>View Saved</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </Animated.View>
          )}
        </View>
      </View>

      {/* FOOTER CONTROLS (EXACTLY MATCHING LKG) */}
      <View style={[styles.footerControls, { marginBottom: Math.max(bottomInset, 12) }]}>
        <TouchableOpacity
          style={[
            styles.kidBtn,
            styles.btnUndo,
            completedStrokes.length === 0 && styles.btnDisabled,
          ]}
          disabled={completedStrokes.length === 0}
          onPress={handleUndo}
          activeOpacity={0.7}
        >
          <Icon name="undo" size={20} color="#FFFFFF" />
          <Text style={styles.kidBtnText}>Undo</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.kidBtn, styles.btnClear]}
          onPress={handleClear}
          activeOpacity={0.7}
        >
          <Icon name="refresh" size={20} color="#FFFFFF" />
          <Text style={styles.kidBtnText}>Clear</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.kidBtn, styles.btnGallery]}
          onPress={() => {
            safePopSound();
            setIsGalleryVisible(true);
          }}
          activeOpacity={0.7}
        >
          <Icon name="photo-library" size={19} color="#FFFFFF" />
          <Text style={styles.kidBtnText}>Saved ({savedDrawings.length})</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.kidBtn,
            completedStrokes.length > 0 ? styles.btnSave : styles.btnDisabled,
          ]}
          onPress={handleSave}
          activeOpacity={completedStrokes.length > 0 ? 0.7 : 0.85}
        >
          <Icon name="save" size={20} color="#FFFFFF" />
          <Text style={styles.kidBtnText}>Save</Text>
        </TouchableOpacity>
      </View>

      {/* SAVED DRAWINGS GALLERY MODAL */}
      <Modal
        visible={isGalleryVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsGalleryVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.galleryModalContainer}>
            <LinearGradient
              colors={['#0284C7', '#0EA5E9', '#38BDF8']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.galleryModalHeader}
            >
              <View style={styles.galleryHeaderLeft}>
                <View style={styles.galleryHeaderIconWrap}>
                  <Icon name="photo-library" size={22} color="#0284C7" />
                </View>
                <View>
                  <Text style={styles.galleryModalTitle}>Saved Drawings Gallery 🎨</Text>
                  <Text style={styles.galleryModalSubtitle}>
                    {savedDrawings.length === 0
                      ? 'No drawings saved yet'
                      : `${savedDrawings.length} ${savedDrawings.length === 1 ? 'drawing' : 'drawings'} saved`}
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                style={styles.galleryModalCloseBtn}
                onPress={() => {
                  safePopSound();
                  setIsGalleryVisible(false);
                }}
                activeOpacity={0.7}
              >
                <Icon name="close" size={24} color="#FFFFFF" />
              </TouchableOpacity>
            </LinearGradient>

            {savedDrawings.length > 0 && (
              <View style={styles.galleryActionBar}>
                <Text style={styles.galleryActionHint}>
                  Tap drawing to open • Tap 🗑️ to delete
                </Text>
                <TouchableOpacity
                  style={styles.deleteAllBtn}
                  onPress={handleDeleteAllDrawings}
                  activeOpacity={0.7}
                >
                  <Icon name="delete-sweep" size={18} color="#EF4444" />
                  <Text style={styles.deleteAllText}>Delete All</Text>
                </TouchableOpacity>
              </View>
            )}

            {savedDrawings.length === 0 ? (
              <View style={styles.emptyGalleryBox}>
                <Text style={styles.emptyGalleryEmoji}>🎨</Text>
                <Text style={styles.emptyGalleryTitle}>No Saved Drawings Yet!</Text>
                <Text style={styles.emptyGalleryDesc}>
                  Draw whatever you like on the magic slate and tap the "Save" button to keep it safe here! ✨
                </Text>
                <TouchableOpacity
                  style={styles.emptyStartBtn}
                  onPress={() => {
                    safePopSound();
                    setIsGalleryVisible(false);
                  }}
                  activeOpacity={0.7}
                >
                  <Text style={styles.emptyStartBtnText}>Start Drawing Now ✏️</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <FlatList
                data={savedDrawings}
                keyExtractor={(item) => item.id}
                initialNumToRender={8}
                maxToRenderPerBatch={6}
                windowSize={5}
                updateCellsBatchingPeriod={40}
                removeClippedSubviews={false}
                contentContainerStyle={styles.galleryListContent}
                renderItem={({ item, index }) => (
                  <View style={styles.galleryCard}>
                    <TouchableOpacity
                      style={styles.galleryThumbnailBox}
                      onPress={() => handleLoadDrawing(item)}
                      activeOpacity={0.8}
                    >
                      <Svg
                        width="100%"
                        height="100%"
                        viewBox={`0 0 ${item.dimensions?.width || 350} ${item.dimensions?.height || 450}`}
                        pointerEvents="none"
                      >
                        {Array.isArray(item.strokes) &&
                          item.strokes.map((s, idx) => (
                            <Path
                              key={`thumb-s-${idx}`}
                              d={s.pathD}
                              fill="none"
                              stroke={s.color}
                              strokeWidth={s.isEraser ? s.width + 8 : s.width}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          ))}
                      </Svg>
                    </TouchableOpacity>

                    <View style={styles.galleryCardDetails}>
                      <View style={styles.galleryCardMeta}>
                        <Text style={styles.galleryCardNumber}>Drawing #{savedDrawings.length - index}</Text>
                        <Text style={styles.galleryCardDate}>{formatDrawingDate(item.timestamp)}</Text>
                        <Text style={styles.galleryCardStrokes}>
                          {item.strokes?.length || 0} strokes
                        </Text>
                      </View>

                      <View style={styles.galleryCardActionRow}>
                        <TouchableOpacity
                          style={styles.galleryLoadBtn}
                          onPress={() => handleLoadDrawing(item)}
                          activeOpacity={0.7}
                        >
                          <Icon name="open-in-new" size={16} color="#FFFFFF" />
                          <Text style={styles.galleryLoadBtnText}>Open</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.galleryDeleteBtn}
                          onPress={() => handleDeleteDrawing(item.id)}
                          activeOpacity={0.7}
                        >
                          <Icon name="delete-outline" size={18} color="#EF4444" />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                )}
              />
            )}
          </View>
        </View>
      </Modal>

      {/* DELETE ALL CONFIRMATION MODAL */}
      <Modal
        visible={isDeleteAllModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setIsDeleteAllModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.confirmModalBox}>
            <Text style={styles.confirmModalEmoji}>🗑️</Text>
            <Text style={styles.confirmModalTitle}>Delete All Drawings?</Text>
            <Text style={styles.confirmModalDesc}>
              Are you sure you want to delete all {savedDrawings.length} saved drawings? This cannot be undone.
            </Text>
            <View style={styles.confirmModalBtnRow}>
              <TouchableOpacity
                style={styles.confirmCancelBtn}
                onPress={() => setIsDeleteAllModalVisible(false)}
                activeOpacity={0.7}
              >
                <Text style={styles.confirmCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.confirmDeleteBtn}
                onPress={confirmDeleteAll}
                activeOpacity={0.7}
              >
                <Text style={styles.confirmDeleteText}>Delete All</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

// ============================================================
// STYLES (EXACTLY MATCHING LKG DRAWING STUDIO)
// ============================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ECE4FF',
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

  // HEADER
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    elevation: 4,
    shadowColor: THEME_COLOR,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.22,
    shadowRadius: 6,
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.45)',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 8,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  headerSubtitle: {
    fontSize: 11,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.95)',
    marginTop: 1,
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerGalleryBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.45)',
    position: 'relative',
  },
  headerGalleryBadge: {
    position: 'absolute',
    top: -3,
    right: -3,
    backgroundColor: '#FF4757',
    borderRadius: 9,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  headerGalleryBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
  soundButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    paddingVertical: 5,
    paddingHorizontal: 8,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.45)',
    gap: 4,
  },
  soundButtonMuted: {
    backgroundColor: 'rgba(0, 0, 0, 0.18)',
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  soundBadge: {
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 8,
  },
  soundBadgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '900',
  },

  // ART STUDIO INFO CARD
  artCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 12,
    marginTop: 8,
    marginBottom: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1.5 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  artBadge: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#E0F2FE',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  artBadgeEmoji: {
    fontSize: 20,
  },
  artInfo: {
    flex: 1,
  },
  artTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1E293B',
  },
  boldArt: {
    color: THEME_COLOR,
  },
  artSub: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
    marginTop: 1,
  },
  artCardSavedBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F9FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#BAE6FD',
    marginRight: 8,
    gap: 4,
  },
  artCardSavedText: {
    fontSize: 11,
    fontWeight: '700',
    color: THEME_COLOR,
  },
  strokeCountBadge: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  strokeCountNumber: {
    fontSize: 12,
    fontWeight: '900',
    color: '#0F172A',
  },
  strokeCountText: {
    fontSize: 8.5,
    fontWeight: '700',
    color: '#64748B',
  },

  // TOOLBAR
  toolsBar: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 12,
    marginBottom: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1.5 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  paletteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  eraserToolBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    gap: 4,
  },
  eraserToolBtnActive: {
    backgroundColor: THEME_COLOR,
    borderColor: '#0369A1',
  },
  eraserIconWrap: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  eraserIconWrapActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
  },
  eraserToolText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#334155',
  },
  eraserToolTextActive: {
    color: '#FFFFFF',
  },
  paletteDivider: {
    width: 1,
    height: 24,
    backgroundColor: '#E2E8F0',
    marginHorizontal: 8,
  },
  colorScroll: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingRight: 6,
  },
  colorBlob: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.5,
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.08)',
  },
  colorBlobSelected: {
    borderWidth: 2.5,
    borderColor: '#0F172A',
    transform: [{ scale: 1.15 }],
  },
  colorBlobSelectedDark: {
    borderWidth: 2.5,
    borderColor: '#FFD32A',
    transform: [{ scale: 1.15 }],
  },
  checkWhite: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
  },
  thicknessRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  presetGroup: {
    flexDirection: 'row',
    gap: 5,
  },
  presetChip: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  presetChipSelected: {
    backgroundColor: THEME_COLOR,
    borderColor: '#0284C7',
  },
  presetText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
  },
  presetTextSelected: {
    color: '#FFFFFF',
  },
  stepperContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 2,
  },
  stepBtn: {
    width: 26,
    height: 26,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 1,
  },
  stepBtnAdd: {
    backgroundColor: THEME_COLOR,
  },
  stepBtnText: {
    fontSize: 15,
    fontWeight: '900',
    color: '#1E293B',
    lineHeight: 18,
  },
  stepBtnTextAdd: {
    color: '#FFFFFF',
  },
  stepValueBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    gap: 4,
  },
  stepDotPreview: {
    borderRadius: 8,
  },
  stepValueText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#0F172A',
  },

  // CANVAS
  canvasWrapper: {
    flex: 1,
    paddingHorizontal: 12,
    paddingBottom: 6,
  },
  drawingPaper: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    borderWidth: 2,
    borderColor: '#E2E8F0',
    position: 'relative',
  },
  drawingPaperActive: {
    borderColor: THEME_COLOR,
  },
  canvasEmptyHint: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  canvasEmptyEmoji: {
    fontSize: 42,
    marginBottom: 6,
  },
  canvasEmptyTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#94A3B8',
  },
  canvasEmptySub: {
    fontSize: 12,
    fontWeight: '600',
    color: '#CBD5E1',
    marginTop: 2,
  },

  // CELEBRATION
  celebrationOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
  },
  celebrateCard: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 22,
    paddingVertical: 18,
    borderRadius: 24,
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#0284C7',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    borderWidth: 2,
    borderColor: '#BAE6FD',
  },
  celebrateEmoji: {
    fontSize: 32,
    marginBottom: 6,
  },
  celebrateTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: '#0369A1',
  },
  celebrateSub: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#64748B',
    textAlign: 'center',
    marginTop: 3,
    marginBottom: 12,
    maxWidth: 240,
  },
  celebrateBtnRow: {
    flexDirection: 'row',
    gap: 8,
  },
  celebrateKeepBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F9FF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#BAE6FD',
    gap: 4,
  },
  celebrateKeepText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#0284C7',
  },
  celebrateGalleryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0284C7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 4,
  },
  celebrateGalleryText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  // FOOTER CONTROLS
  footerControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    gap: 8,
  },
  kidBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 14,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    gap: 4,
  },
  btnUndo: {
    backgroundColor: '#64748B',
  },
  btnClear: {
    backgroundColor: '#EF4444',
  },
  btnGallery: {
    backgroundColor: '#8B5CF6',
  },
  btnSave: {
    backgroundColor: '#10B981',
  },
  btnDisabled: {
    backgroundColor: '#CBD5E1',
    elevation: 0,
    opacity: 0.65,
  },
  kidBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '800',
  },

  // GALLERY MODAL
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 20,
  },
  galleryModalContainer: {
    width: '100%',
    maxHeight: '88%',
    backgroundColor: '#FAF7FD',
    borderRadius: 24,
    overflow: 'hidden',
    elevation: 8,
  },
  galleryModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  galleryHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  galleryHeaderIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  galleryModalTitle: {
    fontSize: 15.5,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  galleryModalSubtitle: {
    fontSize: 11,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.9)',
  },
  galleryModalCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  galleryActionBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#F1F5F9',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  galleryActionHint: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
  },
  deleteAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  deleteAllText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#EF4444',
  },
  emptyGalleryBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  emptyGalleryEmoji: {
    fontSize: 50,
    marginBottom: 8,
  },
  emptyGalleryTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: '#1E293B',
  },
  emptyGalleryDesc: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 16,
    maxWidth: 260,
  },
  emptyStartBtn: {
    backgroundColor: THEME_COLOR,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 14,
  },
  emptyStartBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  galleryListContent: {
    padding: 12,
    gap: 10,
  },
  galleryCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 10,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 12,
  },
  galleryThumbnailBox: {
    width: 90,
    height: 90,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
  },
  galleryCardDetails: {
    flex: 1,
    justifyContent: 'space-between',
  },
  galleryCardMeta: {
    gap: 2,
  },
  galleryCardNumber: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#0F172A',
  },
  galleryCardDate: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
  },
  galleryCardStrokes: {
    fontSize: 10.5,
    fontWeight: '600',
    color: '#94A3B8',
  },
  galleryCardActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  galleryLoadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME_COLOR,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 10,
    gap: 4,
  },
  galleryLoadBtnText: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '700',
  },
  galleryDeleteBtn: {
    padding: 4,
  },

  // CONFIRM MODAL
  confirmModalBox: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 20,
    alignItems: 'center',
    maxWidth: 300,
    width: '100%',
  },
  confirmModalEmoji: {
    fontSize: 36,
    marginBottom: 6,
  },
  confirmModalTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: '#0F172A',
  },
  confirmModalDesc: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 16,
  },
  confirmModalBtnRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
  confirmCancelBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
  },
  confirmCancelText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#64748B',
  },
  confirmDeleteBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#EF4444',
    alignItems: 'center',
  },
  confirmDeleteText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});

export default FreeDrawing;
