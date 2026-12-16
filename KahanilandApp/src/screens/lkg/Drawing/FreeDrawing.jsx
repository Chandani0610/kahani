// src/screens/lkg/Drawing/FreeDrawing.jsx
// LKG Free Drawing - Ultra-smooth 60FPS Finger Tracking & Instant Touch Dots!

import React, {
  useEffect,
  useRef,
  useState,
  useMemo,
  memo,
} from 'react';

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  PanResponder,
  StatusBar,
  ScrollView,
  Animated,
  useWindowDimensions,
  Modal,
  Alert,
  FlatList,
} from 'react-native';

import { useNavigation } from '@react-navigation/native';
import Svg, { Path, Rect } from 'react-native-svg';
import Icon from 'react-native-vector-icons/MaterialIcons';
import Orientation from 'react-native-orientation-locker';
import LinearGradient from 'react-native-linear-gradient';
import SoundHelper from '../../../utils/SoundHelper';
import { safeStorage } from '../../../utils/storage';
import { useScreenInsets } from '../../../hooks/useScreenInsets';
import {
  getDrawingSoundEnabled,
  setDrawingSoundEnabled,
  subscribeDrawingSound,
  safeSpeak,
} from './drawingSoundManager';

// ============================================================
// CONSTANTS & PALETTE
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
// ACCURATE 1:1 FINGER-TRACKING PATH GENERATOR
// ============================================================
/**
 * Renders direct 1:1 polyline paths with round joins and round caps.
 * Mathematically guarantees that straight finger movements produce
 * 100% straight strokes without corner-cutting, bending, or upward hooks!
 * Single tap renders a crisp circular dot with diameter = strokeWidth.
 */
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

// Format timestamp for display in saved drawings gallery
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
// MEMOIZED COMPLETED STROKES COMPONENT
// Solid, vibrant, rich strokes without hollow tube or highlight artifacts!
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

const FreeTracing = ({ onComplete, onBack }) => {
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
  const [isSoundEnabled, setIsSoundEnabled] = useState(getDrawingSoundEnabled);
  const [savedDrawings, setSavedDrawings] = useState([]);
  const [isGalleryVisible, setIsGalleryVisible] = useState(false);
  const [savedSuccessDrawing, setSavedSuccessDrawing] = useState(null);
  const [pendingLoadDrawing, setPendingLoadDrawing] = useState(null);
  const [pendingDeleteDrawing, setPendingDeleteDrawing] = useState(null);
  const [isDeleteAllModalVisible, setIsDeleteAllModalVisible] = useState(false);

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
  const isSoundEnabledRef = useRef(getDrawingSoundEnabled());

  // Keep refs in sync
  selectedColorRef.current = selectedColor;
  isEraserRef.current = isEraser;
  lineWidthRef.current = lineWidth;

  useEffect(() => {
    isSoundEnabledRef.current = isSoundEnabled;
  }, [isSoundEnabled]);

  useEffect(() => {
    const unsubscribe = subscribeDrawingSound((enabled) => {
      setIsSoundEnabled(enabled);
      isSoundEnabledRef.current = enabled;
    });
    return () => {
      unsubscribe();
    };
  }, []);

  const loadSavedDrawings = async () => {
    try {
      const raw = await safeStorage.getItem('@lkg_saved_drawings');
      if (raw) {
        const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
        if (Array.isArray(parsed)) {
          setSavedDrawings(parsed);
        }
      }
    } catch (e) {
      console.warn('[FreeDrawing] Failed loading saved drawings:', e);
    }
  };

  useEffect(() => {
    loadSavedDrawings();
  }, []);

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

  const handleCanvasLayout = (e) => {
    const { width, height } = e.nativeEvent.layout;
    if (width > 0 && height > 0) {
      const w = Math.round(width);
      const h = Math.round(height);
      canvasSizeRef.current = { width: w, height: h };
      setCanvasDimensions({ width: w, height: h });
      if (canvasRef.current && canvasRef.current.measureInWindow) {
        canvasRef.current.measureInWindow((x, y) => {
          if (typeof x === 'number' && typeof y === 'number') {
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
              pathsRef.current.push({
                ...currentStrokeRef.current,
                points: [...currentStrokeRef.current.points],
                pathD,
              });
              setCompletedStrokes([...pathsRef.current]);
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
            pathsRef.current.push({
              ...currentStrokeRef.current,
              points: [...currentStrokeRef.current.points],
              pathD,
            });
            setCompletedStrokes([...pathsRef.current]);
          }
          currentStrokeRef.current = null;
          activeGestureRef.current = null;
          setCurrentStroke(null);
          setCurrentStrokePath('');
          setIsFingerDown(false);
          setIsDrawing(false);
        },
      }),
    []
  );

  // Handlers
  const toggleSound = () => {
    SoundHelper.playPopSound();
    const nextState = !getDrawingSoundEnabled();
    setDrawingSoundEnabled(nextState);
    if (nextState) {
      safeSpeak('Sound is on! Have fun drawing!');
    }
  };

  const handleClear = () => {
    SoundHelper.playPopSound();
    if (rafIdRef.current) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    if (celebrateTimeoutRef.current) clearTimeout(celebrateTimeoutRef.current);
    pathsRef.current = [];
    currentStrokeRef.current = null;
    setCompletedStrokes([]);
    setCurrentStroke(null);
    setCurrentStrokePath('');
    setShowCelebration(false);
    setShowHint(true);
    safeSpeak('Canvas cleared! Draw anything you like!');
  };

  const handleUndo = () => {
    SoundHelper.playPopSound();
    if (pathsRef.current.length > 0) {
      pathsRef.current.pop();
      setCompletedStrokes([...pathsRef.current]);
      safeSpeak('Undone');
    }
  };

  const handleSave = async () => {
    SoundHelper.playPopSound();
    const hasDrawn = pathsRef.current && pathsRef.current.length > 0;
    if (!hasDrawn) {
      safeSpeak('Draw or color something on the canvas first! You can do it!');
      return;
    }

    // Save artwork to safeStorage
    try {
      const drawingItem = {
        id: `drawing_${Date.now()}`,
        timestamp: Date.now(),
        date: new Date().toISOString(),
        strokesCount: pathsRef.current.length,
        strokes: pathsRef.current.map((s) => ({
          id: s.id,
          points: s.points ? [...s.points] : [],
          color: s.color,
          width: s.width,
          isEraser: !!s.isEraser,
          pathD: s.pathD || (s.points ? createDirectPath(s.points) : ''),
        })),
        width: canvasSizeRef.current?.width || 500,
        height: canvasSizeRef.current?.height || 400,
      };

      await safeStorage.setItem('@lkg_latest_free_drawing', drawingItem);

      const rawSaved = await safeStorage.getItem('@lkg_saved_drawings');
      let savedList = [];
      if (rawSaved) {
        try {
          savedList = typeof rawSaved === 'string' ? JSON.parse(rawSaved) : rawSaved;
          if (!Array.isArray(savedList)) savedList = [];
        } catch (_) {
          savedList = [];
        }
      }
      savedList.unshift(drawingItem);
      if (savedList.length > 50) {
        savedList = savedList.slice(0, 50);
      }
      await safeStorage.setItem('@lkg_saved_drawings', savedList);
      setSavedDrawings(savedList);
      setSavedSuccessDrawing(drawingItem);

      if (celebrateTimeoutRef.current) clearTimeout(celebrateTimeoutRef.current);

      setShowCelebration(true);
      safeSpeak('Well done, sweetie! Drawing saved!');

      if (onComplete) {
        onComplete({ type: 'free', message: '🎨 Well done! Drawing saved!' });
      }

      celebrateTimeoutRef.current = setTimeout(() => {
        if (mountedRef.current) {
          setShowCelebration(false);
        }
      }, 4000);
    } catch (saveErr) {
      console.warn('[FreeDrawing] Failed saving artwork:', saveErr);
    }
  };

  const handleComplete = handleSave;

  const handleLoadDrawing = (drawing) => {
    SoundHelper.playPopSound();
    if (!drawing) return;
    setPendingLoadDrawing(drawing);
  };

  const confirmLoadDrawing = (drawing) => {
    SoundHelper.playPopSound();
    if (!drawing || !drawing.strokes) return;

    pathsRef.current = drawing.strokes.map((s, idx) => ({
      id: s.id || `loaded_${idx}_${Date.now()}`,
      points: s.points ? [...s.points] : [],
      color: s.color || '#FF4757',
      width: s.width || 12,
      isEraser: !!s.isEraser,
      pathD: s.pathD || (s.points ? createDirectPath(s.points) : ''),
    }));
    setCompletedStrokes([...pathsRef.current]);
    setShowHint(false);
    setPendingLoadDrawing(null);
    setIsGalleryVisible(false);
    safeSpeak('Drawing loaded onto canvas! Have fun!');
  };

  const handleDeleteDrawing = (drawing) => {
    SoundHelper.playPopSound();
    if (!drawing) return;
    setPendingDeleteDrawing(drawing);
  };

  const confirmDeleteDrawing = async (drawingId) => {
    SoundHelper.playPopSound();
    try {
      const updated = savedDrawings.filter((d) => d.id !== drawingId);
      setSavedDrawings(updated);
      await safeStorage.setItem('@lkg_saved_drawings', updated);
      if (savedSuccessDrawing && savedSuccessDrawing.id === drawingId) {
        setSavedSuccessDrawing(null);
      }
      setPendingDeleteDrawing(null);
      safeSpeak('Drawing deleted!');
    } catch (err) {
      console.warn('[FreeDrawing] Failed deleting drawing:', err);
    }
  };

  const handleDeleteAllDrawings = () => {
    if (!savedDrawings || savedDrawings.length === 0) return;
    SoundHelper.playPopSound();
    setIsDeleteAllModalVisible(true);
  };

  const confirmDeleteAll = async () => {
    SoundHelper.playPopSound();
    try {
      setSavedDrawings([]);
      await safeStorage.setItem('@lkg_saved_drawings', []);
      setSavedSuccessDrawing(null);
      setIsDeleteAllModalVisible(false);
      safeSpeak('All drawings deleted!');
    } catch (err) {
      console.warn('[FreeDrawing] Failed deleting all drawings:', err);
    }
  };

  const handleBack = () => {
    SoundHelper.playPopSound();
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

  const handleToggleEraser = () => {
    SoundHelper.playPopSound();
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
    SoundHelper.playPopSound();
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
    SoundHelper.playPopSound();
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

  const hasDrawings = completedStrokes.length > 0 || isDrawing;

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
      {/* HEADER */}
      <LinearGradient
        colors={['#A46EFF', '#8243F5', '#6D28D9']}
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
              SoundHelper.playPopSound();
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

      {/* COMPACT CLEAN ART STUDIO INFO BAR */}
      <View style={styles.artCard}>
        <View style={styles.artBadge}>
          <Text style={styles.artBadgeEmoji}>🎨</Text>
        </View>
        <View style={styles.artInfo}>
          <Text style={styles.artTitle}>
            Kid's <Text style={styles.boldArt}>Magic Slate</Text>
          </Text>
          <Text style={styles.artSub}>Draw smooth lines • Tap to make dots</Text>
        </View>
        <TouchableOpacity
          style={styles.artCardSavedBtn}
          onPress={() => {
            SoundHelper.playPopSound();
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

      {/* TOOLBAR: COLOR BLOBS, ERASER & THICKNESS */}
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
                SoundHelper.playPopSound();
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
                    width: Math.min(Math.max(lineWidth / 2, 6), 16),
                    height: Math.min(Math.max(lineWidth / 2, 6), 16),
                    backgroundColor: isEraser ? '#64748B' : selectedColor,
                    borderWidth: isEraser ? 1 : 0,
                    borderColor: '#94A3B8',
                  },
                ]}
              />
              <Text style={styles.stepValueText}>{lineWidth}px</Text>
            </View>

            <TouchableOpacity
              style={[styles.stepBtn, styles.stepBtnAdd]}
              onPress={() => {
                SoundHelper.playPopSound();
                setLineWidth((prev) => {
                  const next = Math.min(prev + 2, 44);
                  lineWidthRef.current = next;
                  return next;
                });
              }}
              activeOpacity={0.6}
            >
              <Text style={[styles.stepBtnText, { color: '#FFFFFF' }]}>+</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* DRAWING CANVAS (MAXIMIZED VERTICAL DRAWING SPACE) */}
      <View
        style={[
          styles.drawingPaper,
          isFingerDown && styles.drawingPaperActive,
        ]}
      >
        <View
          ref={canvasRef}
          style={styles.canvasSurface}
          collapsable={false}
          onLayout={handleCanvasLayout}
        >
          <Svg
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          >
            {/* COMPLETED STROKES (MEMOIZED FOR 60FPS SMOOTHNESS, SOLID CLEAN LINES) */}
            <CompletedStrokes strokes={completedStrokes} />

            {/* CURRENT ACTIVE STROKE / INSTANT DOT */}
            {currentStrokePath ? (
              <Path
                d={currentStrokePath}
                fill="none"
                stroke={currentStroke?.color || (isEraser ? '#FFFFFF' : selectedColor)}
                strokeWidth={
                  currentStroke?.isEraser
                    ? (currentStroke?.width || lineWidth) + 10
                    : (currentStroke?.width || lineWidth)
                }
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : null}
          </Svg>

          {/* EMPTY CANVAS START HINT */}
          {showHint && !hasDrawings && (
            <View style={styles.startHint} pointerEvents="none">
              <Text style={styles.startEmoji}>🎨</Text>
              <Text style={styles.startHintTitle}>Start drawing or tap for dots!</Text>
              <Text style={styles.startHintSub}>Move your finger freely on the canvas</Text>
            </View>
          )}

          {/* DEDICATED TRANSPARENT TOUCH GESTURE OVERLAY (LEAF VIEW, NO TARGET-SWAPPING) */}
          <View
            style={StyleSheet.absoluteFill}
            collapsable={false}
            {...panResponder.panHandlers}
          />

          {/* CELEBRATION BOX (SHOWN WHEN DRAWING IS SAVED) */}
          {showCelebration && (
            <Animated.View
              style={[
                styles.celebrateOverlay,
                {
                  transform: [{ scale: bounceAnim }],
                },
              ]}
              pointerEvents="box-none"
            >
              <View style={styles.celebrateCard}>
                <Text style={styles.celebrateStars}>⭐ 🌟 🎨 🌟 ⭐</Text>
                <Text style={styles.celebrateTitle}>Super Artist!</Text>
                <Text style={styles.celebrateSub}>Drawing Saved to Gallery! ✨</Text>

                {savedSuccessDrawing && (
                  <View style={styles.savedThumbWrap}>
                    <Svg
                      viewBox={`0 0 ${savedSuccessDrawing.width || 400} ${savedSuccessDrawing.height || 300}`}
                      style={styles.savedThumbSvg}
                    >
                      <Rect
                        x="0"
                        y="0"
                        width={savedSuccessDrawing.width || 400}
                        height={savedSuccessDrawing.height || 300}
                        fill="#FFFFFF"
                      />
                      {savedSuccessDrawing.strokes?.map((s, sIdx) => {
                        const d = s.pathD || (s.points ? createDirectPath(s.points) : '');
                        if (!d) return null;
                        return (
                          <Path
                            key={`saved-thumb-${sIdx}`}
                            d={d}
                            fill="none"
                            stroke={s.isEraser ? '#FFFFFF' : s.color}
                            strokeWidth={Math.max((s.width || 12) * 0.9, 3)}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        );
                      })}
                    </Svg>
                  </View>
                )}

                <View style={styles.celebrateActionsRow}>
                  <TouchableOpacity
                    style={styles.celebrateKeepBtn}
                    onPress={() => {
                      SoundHelper.playPopSound();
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
                      SoundHelper.playPopSound();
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

      {/* FOOTER CONTROLS (CLEAN ELEVATION ABOVE ANDROID NAVIGATION BAR) */}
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
            SoundHelper.playPopSound();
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
            {/* Modal Header */}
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
                  SoundHelper.playPopSound();
                  setIsGalleryVisible(false);
                }}
                activeOpacity={0.7}
              >
                <Icon name="close" size={24} color="#FFFFFF" />
              </TouchableOpacity>
            </LinearGradient>

            {/* Action Bar when drawings exist */}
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

            {/* Gallery Content */}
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
                    SoundHelper.playPopSound();
                    setIsGalleryVisible(false);
                  }}
                  activeOpacity={0.7}
                >
                  <Icon name="brush" size={20} color="#FFFFFF" />
                  <Text style={styles.emptyStartBtnText}>Start Drawing Now ✍️</Text>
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
                numColumns={2}
                contentContainerStyle={styles.galleryListContent}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => (
                  <View style={styles.drawingCard}>
                    {/* Drawing Thumbnail / Canvas Preview */}
                    <TouchableOpacity
                      style={styles.thumbnailContainer}
                      onPress={() => handleLoadDrawing(item)}
                      activeOpacity={0.85}
                    >
                      <Svg
                        viewBox={`0 0 ${item.width || 400} ${item.height || 300}`}
                        style={styles.thumbnailSvg}
                      >
                        <Rect
                          x="0"
                          y="0"
                          width={item.width || 400}
                          height={item.height || 300}
                          fill="#FFFFFF"
                        />
                        {item.strokes?.map((s, sIdx) => {
                          const d = s.pathD || (s.points ? createDirectPath(s.points) : '');
                          if (!d) return null;
                          return (
                            <Path
                              key={`th-${item.id}-${sIdx}`}
                              d={d}
                              fill="none"
                              stroke={s.isEraser ? '#FFFFFF' : s.color}
                              strokeWidth={Math.max((s.width || 12) * 0.9, 3)}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          );
                        })}
                      </Svg>
                      <View style={styles.tapToOpenBadge}>
                        <Icon name="touch-app" size={13} color="#0284C7" />
                        <Text style={styles.tapToOpenText}>Open</Text>
                      </View>
                    </TouchableOpacity>

                    {/* Meta info */}
                    <View style={styles.cardMetaRow}>
                      <Text style={styles.cardDateText} numberOfLines={1}>
                        {formatDrawingDate(item.timestamp)}
                      </Text>
                      <Text style={styles.cardStrokesText}>
                        {item.strokesCount || item.strokes?.length || 0} st
                      </Text>
                    </View>

                    {/* Action buttons: Load Drawing and Delete */}
                    <View style={styles.cardActionsRow}>
                      <TouchableOpacity
                        style={styles.cardOpenBtn}
                        onPress={() => handleLoadDrawing(item)}
                        activeOpacity={0.7}
                      >
                        <Icon name="brush" size={15} color="#FFFFFF" />
                        <Text style={styles.cardOpenBtnText}>Load Drawing</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.cardDeleteBtn}
                        onPress={() => handleDeleteDrawing(item)}
                        activeOpacity={0.7}
                      >
                        <Icon name="delete" size={15} color="#EF4444" />
                        <Text style={styles.cardDeleteBtnText}>Delete</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                )}
              />
            )}
          </View>
        </View>
      </Modal>

      {/* 1. BEAUTIFUL CUSTOM "LOAD DRAWING" MODAL */}
      <Modal
        visible={!!pendingLoadDrawing}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setPendingLoadDrawing(null)}
      >
        <View style={styles.confirmBackdrop}>
          <View style={styles.confirmCard}>
            <LinearGradient
              colors={['#0284C7', '#0EA5E9', '#38BDF8']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.confirmHeader}
            >
              <View style={styles.confirmHeaderIconWrap}>
                <Icon name="brush" size={22} color="#0284C7" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.confirmTitle}>Load Drawing 🎨</Text>
                <Text style={styles.confirmSubtitle}>Bring this artwork back to canvas!</Text>
              </View>
              <TouchableOpacity
                style={styles.confirmCloseBtn}
                onPress={() => {
                  SoundHelper.playPopSound();
                  setPendingLoadDrawing(null);
                }}
                activeOpacity={0.7}
              >
                <Icon name="close" size={20} color="#FFFFFF" />
              </TouchableOpacity>
            </LinearGradient>

            {pendingLoadDrawing && (
              <View style={styles.confirmBody}>
                <View style={styles.loadPreviewFrame}>
                  <Svg
                    viewBox={`0 0 ${pendingLoadDrawing.width || 400} ${pendingLoadDrawing.height || 300}`}
                    style={styles.loadPreviewSvg}
                  >
                    <Rect
                      x="0"
                      y="0"
                      width={pendingLoadDrawing.width || 400}
                      height={pendingLoadDrawing.height || 300}
                      fill="#FFFFFF"
                    />
                    {pendingLoadDrawing.strokes?.map((s, sIdx) => {
                      const d = s.pathD || (s.points ? createDirectPath(s.points) : '');
                      if (!d) return null;
                      return (
                        <Path
                          key={`load-preview-${pendingLoadDrawing.id}-${sIdx}`}
                          d={d}
                          fill="none"
                          stroke={s.isEraser ? '#FFFFFF' : s.color}
                          strokeWidth={Math.max((s.width || 12) * 0.9, 3)}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      );
                    })}
                  </Svg>
                  <View style={styles.loadPreviewBadge}>
                    <Text style={styles.loadPreviewBadgeText}>
                      {formatDrawingDate(pendingLoadDrawing.timestamp)} • {pendingLoadDrawing.strokesCount || pendingLoadDrawing.strokes?.length || 0} strokes
                    </Text>
                  </View>
                </View>

                <Text style={styles.confirmMessage}>
                  Load this drawing onto your magic slate? You can continue drawing, coloring, and adding more details! ✨
                </Text>

                {completedStrokes.length > 0 && (
                  <View style={styles.confirmNoticeBox}>
                    <Icon name="info-outline" size={16} color="#0284C7" />
                    <Text style={styles.confirmNoticeText}>
                      Your current canvas drawing will be replaced by this saved drawing.
                    </Text>
                  </View>
                )}

                <View style={styles.confirmActionsRow}>
                  <TouchableOpacity
                    style={styles.confirmCancelBtn}
                    onPress={() => {
                      SoundHelper.playPopSound();
                      setPendingLoadDrawing(null);
                    }}
                    activeOpacity={0.7}
                  >
                    <Icon name="close" size={18} color="#64748B" />
                    <Text style={styles.confirmCancelText}>Cancel</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.confirmSuccessBtn}
                    onPress={() => confirmLoadDrawing(pendingLoadDrawing)}
                    activeOpacity={0.7}
                  >
                    <Icon name="brush" size={18} color="#FFFFFF" />
                    <Text style={styles.confirmSuccessText}>Load Drawing 🎨</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>
        </View>
      </Modal>

      {/* 2. BEAUTIFUL CUSTOM "DELETE DRAWING" MODAL */}
      <Modal
        visible={!!pendingDeleteDrawing}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setPendingDeleteDrawing(null)}
      >
        <View style={styles.confirmBackdrop}>
          <View style={styles.confirmCard}>
            <LinearGradient
              colors={['#EF4444', '#F87171']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.confirmHeader}
            >
              <View style={[styles.confirmHeaderIconWrap, { backgroundColor: '#FEE2E2' }]}>
                <Icon name="delete" size={22} color="#EF4444" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.confirmTitle}>Delete Drawing? 🗑️</Text>
                <Text style={styles.confirmSubtitle}>Remove from saved gallery</Text>
              </View>
              <TouchableOpacity
                style={styles.confirmCloseBtn}
                onPress={() => {
                  SoundHelper.playPopSound();
                  setPendingDeleteDrawing(null);
                }}
                activeOpacity={0.7}
              >
                <Icon name="close" size={20} color="#FFFFFF" />
              </TouchableOpacity>
            </LinearGradient>

            {pendingDeleteDrawing && (
              <View style={styles.confirmBody}>
                <View style={[styles.loadPreviewFrame, { height: 120, borderColor: '#FECACA' }]}>
                  <Svg
                    viewBox={`0 0 ${pendingDeleteDrawing.width || 400} ${pendingDeleteDrawing.height || 300}`}
                    style={styles.loadPreviewSvg}
                  >
                    <Rect
                      x="0"
                      y="0"
                      width={pendingDeleteDrawing.width || 400}
                      height={pendingDeleteDrawing.height || 300}
                      fill="#FFFFFF"
                    />
                    {pendingDeleteDrawing.strokes?.map((s, sIdx) => {
                      const d = s.pathD || (s.points ? createDirectPath(s.points) : '');
                      if (!d) return null;
                      return (
                        <Path
                          key={`del-preview-${pendingDeleteDrawing.id}-${sIdx}`}
                          d={d}
                          fill="none"
                          stroke={s.isEraser ? '#FFFFFF' : s.color}
                          strokeWidth={Math.max((s.width || 12) * 0.9, 3)}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      );
                    })}
                  </Svg>
                </View>

                <Text style={styles.confirmMessage}>
                  Are you sure you want to delete this drawing? It will be removed from your gallery.
                </Text>

                <View style={styles.confirmActionsRow}>
                  <TouchableOpacity
                    style={styles.confirmCancelBtn}
                    onPress={() => {
                      SoundHelper.playPopSound();
                      setPendingDeleteDrawing(null);
                    }}
                    activeOpacity={0.7}
                  >
                    <Icon name="close" size={18} color="#64748B" />
                    <Text style={styles.confirmCancelText}>Keep It</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.confirmSuccessBtn, { backgroundColor: '#EF4444' }]}
                    onPress={() => confirmDeleteDrawing(pendingDeleteDrawing.id)}
                    activeOpacity={0.7}
                  >
                    <Icon name="delete-forever" size={18} color="#FFFFFF" />
                    <Text style={styles.confirmSuccessText}>Yes, Delete 🗑️</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>
        </View>
      </Modal>

      {/* 3. BEAUTIFUL CUSTOM "DELETE ALL" MODAL */}
      <Modal
        visible={isDeleteAllModalVisible}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setIsDeleteAllModalVisible(false)}
      >
        <View style={styles.confirmBackdrop}>
          <View style={styles.confirmCard}>
            <LinearGradient
              colors={['#EF4444', '#DC2626']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.confirmHeader}
            >
              <View style={[styles.confirmHeaderIconWrap, { backgroundColor: '#FEE2E2' }]}>
                <Icon name="delete-sweep" size={22} color="#EF4444" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.confirmTitle}>Delete All Drawings? 🗑️</Text>
                <Text style={styles.confirmSubtitle}>Clear entire saved gallery</Text>
              </View>
              <TouchableOpacity
                style={styles.confirmCloseBtn}
                onPress={() => {
                  SoundHelper.playPopSound();
                  setIsDeleteAllModalVisible(false);
                }}
                activeOpacity={0.7}
              >
                <Icon name="close" size={20} color="#FFFFFF" />
              </TouchableOpacity>
            </LinearGradient>

            <View style={styles.confirmBody}>
              <Text style={styles.confirmMessage}>
                Are you sure you want to delete all {savedDrawings.length} saved drawings? This will clear your gallery and cannot be undone.
              </Text>

              <View style={styles.confirmActionsRow}>
                <TouchableOpacity
                  style={styles.confirmCancelBtn}
                  onPress={() => {
                    SoundHelper.playPopSound();
                    setIsDeleteAllModalVisible(false);
                  }}
                  activeOpacity={0.7}
                >
                  <Icon name="close" size={18} color="#64748B" />
                  <Text style={styles.confirmCancelText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.confirmSuccessBtn, { backgroundColor: '#EF4444' }]}
                  onPress={confirmDeleteAll}
                  activeOpacity={0.7}
                >
                  <Icon name="delete-forever" size={18} color="#FFFFFF" />
                  <Text style={styles.confirmSuccessText}>Delete All 🗑️</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

// ============================================================
// STYLES
// ============================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ECE4FF',
  },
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
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCenter: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#FFFFFF',
    letterSpacing: 0.4,
  },
  headerSubtitle: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.95)',
    marginTop: 1,
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerGalleryBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  headerGalleryBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: '#EF4444',
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 3,
    borderWidth: 1,
    borderColor: '#FFFFFF',
  },
  headerGalleryBadgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: 'bold',
  },
  soundButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  soundButtonMuted: {
    backgroundColor: 'rgba(239, 68, 68, 0.8)',
  },
  soundBadge: {
    position: 'absolute',
    bottom: -3,
    right: -3,
    borderRadius: 6,
    paddingHorizontal: 3,
    paddingVertical: 1,
    borderWidth: 1,
    borderColor: '#FFFFFF',
  },
  soundBadgeText: {
    fontSize: 8,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  artCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 12,
    marginTop: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#BAE6FD',
    elevation: 2,
    shadowColor: '#0284C7',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  artBadge: {
    width: 38,
    height: 38,
    borderRadius: 14,
    backgroundColor: '#F0F9FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#BAE6FD',
  },
  artBadgeEmoji: {
    fontSize: 20,
  },
  artInfo: {
    flex: 1,
  },
  artTitle: {
    fontSize: 15,
    color: '#1E293B',
  },
  boldArt: {
    fontWeight: 'bold',
    fontSize: 16,
    color: THEME_COLOR,
  },
  artSub: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 1,
  },
  artCardSavedBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F9FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#BAE6FD',
    marginRight: 6,
    gap: 4,
  },
  artCardSavedText: {
    fontSize: 12,
    color: THEME_COLOR,
    fontWeight: '700',
  },
  strokeCountBadge: {
    alignItems: 'center',
    backgroundColor: '#F0F9FF',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#BAE6FD',
  },
  strokeCountNumber: {
    fontSize: 13,
    fontWeight: 'bold',
    color: THEME_COLOR,
  },
  strokeCountText: {
    fontSize: 9,
    fontWeight: '600',
    color: '#64748B',
  },
  toolsBar: {
    paddingHorizontal: 12,
    paddingTop: 6,
    paddingBottom: 4,
  },
  paletteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 3,
  },
  eraserToolBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#BAE6FD',
    borderRadius: 18,
    paddingHorizontal: 10,
    height: 36,
    gap: 5,
    elevation: 2,
    shadowColor: '#0284C7',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12,
    shadowRadius: 2,
  },
  eraserToolBtnActive: {
    backgroundColor: THEME_COLOR,
    borderColor: THEME_COLOR,
    elevation: 3,
    transform: [{ scale: 1.04 }],
  },
  eraserIconWrap: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#F0F9FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  eraserIconWrapActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
  },
  eraserToolText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#0369A1',
  },
  eraserToolTextActive: {
    color: '#FFFFFF',
  },
  paletteDivider: {
    width: 1.5,
    height: 24,
    backgroundColor: '#E2E8F0',
    marginHorizontal: 8,
    borderRadius: 1,
  },
  colorScroll: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 3,
  },
  colorBlob: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginRight: 8,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
  },
  colorBlobSelected: {
    borderWidth: 3,
    borderColor: '#0F172A',
    transform: [{ scale: 1.14 }],
  },
  colorBlobSelectedDark: {
    borderWidth: 3,
    borderColor: '#FFD700',
    transform: [{ scale: 1.14 }],
  },
  checkWhite: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 13,
  },
  thicknessRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
    gap: 6,
  },
  presetGroup: {
    flex: 1,
    flexDirection: 'row',
    gap: 4,
  },
  presetChip: {
    flex: 1,
    paddingVertical: 5,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    height: 36,
  },
  presetChipSelected: {
    borderColor: THEME_COLOR,
    backgroundColor: '#E0F2FE',
    elevation: 1,
  },
  presetText: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
  },
  presetTextSelected: {
    color: THEME_COLOR,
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
    paddingVertical: 2,
    gap: 4,
    height: 36,
  },
  stepBtn: {
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    height: 28,
    width: 28,
  },
  stepBtnAdd: {
    backgroundColor: THEME_COLOR,
  },
  stepBtnText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#334155',
    lineHeight: 20,
  },
  stepValueBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 4,
  },
  stepDotPreview: {
    borderRadius: 8,
  },
  stepValueText: {
    fontSize: 11.5,
    fontWeight: 'bold',
    color: '#334155',
  },
  drawingPaper: {
    flex: 1,
    marginHorizontal: 12,
    marginVertical: 4,
    minHeight: 260,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#BAE6FD',
    overflow: 'hidden',
    position: 'relative',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  drawingPaperActive: {
    borderColor: THEME_COLOR,
  },
  canvasSurface: {
    flex: 1,
    width: '100%',
    height: '100%',
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  startHint: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    pointerEvents: 'none',
  },
  startEmoji: {
    fontSize: 40,
    marginBottom: 4,
  },
  startHintTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: THEME_COLOR,
  },
  startHintSub: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 2,
  },
  celebrateOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 25,
    padding: 16,
  },
  celebrateCard: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 18,
    borderRadius: 24,
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#10B981',
    elevation: 10,
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    width: '100%',
    maxWidth: 320,
  },
  celebrateStars: {
    fontSize: 24,
    marginBottom: 4,
    letterSpacing: 3,
  },
  celebrateTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#10B981',
    letterSpacing: 0.4,
  },
  celebrateSub: {
    fontSize: 13,
    color: '#334155',
    marginTop: 2,
    fontWeight: '600',
    textAlign: 'center',
  },
  savedThumbWrap: {
    width: '100%',
    height: 110,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#D1FAE5',
    overflow: 'hidden',
    marginTop: 10,
    marginBottom: 12,
  },
  savedThumbSvg: {
    width: '100%',
    height: '100%',
  },
  celebrateActionsRow: {
    flexDirection: 'row',
    gap: 8,
    width: '100%',
    marginTop: 4,
  },
  celebrateKeepBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: '#F0F9FF',
    borderWidth: 1,
    borderColor: '#BAE6FD',
    paddingVertical: 9,
    borderRadius: 14,
  },
  celebrateKeepText: {
    fontSize: 12,
    color: '#0284C7',
    fontWeight: 'bold',
  },
  celebrateGalleryBtn: {
    flex: 1.2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: '#10B981',
    paddingVertical: 9,
    borderRadius: 14,
    elevation: 2,
  },
  celebrateGalleryText: {
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  footerControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    paddingTop: 4,
    gap: 6,
  },
  kidBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 18,
    gap: 4,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
  },
  btnUndo: {
    backgroundColor: '#3B82F6',
  },
  btnClear: {
    backgroundColor: '#F59E0B',
  },
  btnGallery: {
    backgroundColor: '#8B5CF6',
  },
  btnSave: {
    backgroundColor: '#10B981',
  },
  btnFinish: {
    backgroundColor: '#10B981',
  },
  btnDisabled: {
    backgroundColor: '#94A3B8',
    opacity: 0.45,
    elevation: 0,
  },
  kidBtnText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 13,
    letterSpacing: 0.2,
  },
  // Saved Drawings Modal & Gallery Styles
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    justifyContent: 'flex-end',
  },
  galleryModalContainer: {
    backgroundColor: '#F8FAFC',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: '88%',
    minHeight: '62%',
    overflow: 'hidden',
  },
  galleryModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  galleryHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  galleryHeaderIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
  },
  galleryModalTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  galleryModalSubtitle: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.9)',
    marginTop: 2,
  },
  galleryModalCloseBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  galleryActionBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  galleryActionHint: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },
  deleteAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: '#FEE2E2',
    borderRadius: 10,
  },
  deleteAllText: {
    fontSize: 12,
    color: '#EF4444',
    fontWeight: 'bold',
  },
  emptyGalleryBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    minHeight: 280,
  },
  emptyGalleryEmoji: {
    fontSize: 56,
    marginBottom: 12,
  },
  emptyGalleryTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 8,
  },
  emptyGalleryDesc: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
    maxWidth: 300,
  },
  emptyStartBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#0284C7',
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 24,
    elevation: 3,
  },
  emptyStartBtnText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
  },
  galleryListContent: {
    padding: 10,
    paddingBottom: 30,
  },
  drawingCard: {
    flex: 0.5,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 8,
    margin: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  thumbnailContainer: {
    height: 115,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    overflow: 'hidden',
    position: 'relative',
  },
  thumbnailSvg: {
    width: '100%',
    height: '100%',
  },
  tapToOpenBadge: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: 'rgba(240, 249, 255, 0.92)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    borderWidth: 0.5,
    borderColor: '#BAE6FD',
  },
  tapToOpenText: {
    fontSize: 9.5,
    color: '#0284C7',
    fontWeight: 'bold',
  },
  cardMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    paddingHorizontal: 2,
  },
  cardDateText: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
    flex: 1,
  },
  cardStrokesText: {
    fontSize: 10.5,
    color: '#94A3B8',
    fontWeight: '600',
  },
  cardActionsRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 8,
  },
  cardOpenBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: '#0284C7',
    paddingVertical: 7,
    borderRadius: 10,
  },
  cardOpenBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  cardDeleteBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FECACA',
    paddingVertical: 7,
    borderRadius: 10,
  },
  cardDeleteBtnText: {
    color: '#EF4444',
    fontSize: 12,
    fontWeight: 'bold',
  },
  // Custom Confirmation Modals (Load Drawing, Delete Drawing, Delete All)
  confirmBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  confirmCard: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    overflow: 'hidden',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
  },
  confirmHeaderIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  confirmSubtitle: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.9)',
    marginTop: 1,
  },
  confirmCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmBody: {
    padding: 16,
    alignItems: 'center',
  },
  loadPreviewFrame: {
    width: '100%',
    height: 160,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#BAE6FD',
    overflow: 'hidden',
    marginBottom: 12,
    position: 'relative',
    elevation: 2,
  },
  loadPreviewSvg: {
    width: '100%',
    height: '100%',
  },
  loadPreviewBadge: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    backgroundColor: 'rgba(2, 132, 199, 0.92)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  loadPreviewBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: 'bold',
  },
  confirmMessage: {
    fontSize: 13.5,
    color: '#334155',
    textAlign: 'center',
    lineHeight: 19,
    fontWeight: '500',
    marginBottom: 10,
  },
  confirmNoticeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F0F9FF',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#BAE6FD',
    marginBottom: 14,
    width: '100%',
  },
  confirmNoticeText: {
    fontSize: 11.5,
    color: '#0284C7',
    fontWeight: '600',
    flex: 1,
  },
  confirmActionsRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
  confirmCancelBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  confirmCancelText: {
    fontSize: 14,
    color: '#64748B',
    fontWeight: 'bold',
  },
  confirmSuccessBtn: {
    flex: 1.3,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: 16,
    backgroundColor: '#0284C7',
    elevation: 3,
    shadowColor: '#0284C7',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  confirmSuccessText: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: 'bold',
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


export default FreeTracing;
