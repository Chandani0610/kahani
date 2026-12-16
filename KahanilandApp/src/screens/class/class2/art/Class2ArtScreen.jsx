import AsyncStorage from '@react-native-async-storage/async-storage';
import SoundHelper from '../../../../utils/SoundHelper';
import classProgressService from '../../../../services/classProgressService';
import sessionService from '../../../../services/sessionService';
import safeStorage from '../../../../utils/storage';
import SubjectHeaderDoneButton from '../../../../components/SubjectHeaderDoneButton';
import ModernNurseryHeader from '../../../../components/ModernNurseryHeader';
import MascotFooterBanner from '../../../../components/MascotFooterBanner';
import SubjectProgressBanner from '../../../../components/SubjectProgressBanner';
import TopicUnlockBar from '../../../../components/TopicUnlockBar';
import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  Vibration,
  Dimensions,
  PanResponder,
  Alert,
  StatusBar,
  BackHandler,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import Svg, { Path, ClipPath, Defs, G, Circle } from 'react-native-svg';
import { useScreenInsets } from '../../../../hooks/useScreenInsets';
import { moderateScale } from '../../../../utils/responsive';

const { width } = Dimensions.get('window');

const CANVAS_WIDTH = Math.round(width - 56);
const CANVAS_HEIGHT = 300;

const DOTS_PER_SHAPE = 80;
const HIT_RADIUS = 26;
const MAX_POINT_GAP = 5;

// Ray-casting algorithm to test whether (x, y) is inside the polygon
const isPointInPolygon = (x, y, polygon) => {
  if (!polygon || polygon.length < 3) return false;
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].x;
    const yi = polygon[i].y;
    const xj = polygon[j].x;
    const yj = polygon[j].y;
    const intersect =
      yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
};

// Distance from (x, y) to nearest dot
const distanceToNearestDot = (x, y, arr) => {
  if (!arr || arr.length === 0) return Infinity;
  let best = Infinity;
  for (let i = 0; i < arr.length; i++) {
    const dot = arr[i];
    const dx = dot.x - x;
    const dy = dot.y - y;
    const d = dx * dx + dy * dy;
    if (d < best) best = d;
  }
  return Math.sqrt(best);
};

// Converts an array of points into a smooth SVG path string (defensive against undefined coordinates)
// Convert array of points to smooth SVG path string
const pointsToSvgPath = (points) => {
  if (!points || points.length === 0) return '';
  const len = points.length;
  if (len === 1) {
    const pt = points[0];
    const x = pt.x.toFixed(1);
    const y = pt.y.toFixed(1);
    return `M ${x} ${y} L ${(pt.x + 0.1).toFixed(1)} ${(pt.y + 0.1).toFixed(1)}`;
  }
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 1; i < len; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    const midX = ((prev.x + curr.x) * 0.5).toFixed(1);
    const midY = ((prev.y + curr.y) * 0.5).toFixed(1);
    d += ` Q ${prev.x.toFixed(1)} ${prev.y.toFixed(1)}, ${midX} ${midY}`;
  }
  const last = points[len - 1];
  d += ` L ${last.x.toFixed(1)} ${last.y.toFixed(1)}`;
  return d;
};

// Generates smooth watertight closed SVG path string from dots
const getSketchPathD = (dots) => {
  if (!dots || dots.length < 3) return '';
  const len = dots.length;
  const startMidX = (dots[len - 1].x + dots[0].x) / 2;
  const startMidY = (dots[len - 1].y + dots[0].y) / 2;
  let d = `M ${startMidX} ${startMidY}`;
  for (let i = 0; i < len; i++) {
    const curr = dots[i];
    const next = dots[(i + 1) % len];
    const midX = (curr.x + next.x) / 2;
    const midY = (curr.y + next.y) / 2;
    d += ` Q ${curr.x} ${curr.y}, ${midX} ${midY}`;
  }
  d += ' Z';
  return d;
};

// Continuous polygon interpolation for watertight closed outlines
const polygonPathFn = (pts) => (t) => {
  const segs = pts.length - 1;
  const seg = Math.min(Math.floor(t * segs), segs - 1);
  const frac = (t * segs) - seg;
  return {
    x: pts[seg].x + (pts[seg + 1].x - pts[seg].x) * frac,
    y: pts[seg].y + (pts[seg + 1].y - pts[seg].y) * frac,
  };
};

const generateDots = (pathFn, count) => {
  const dots = [];
  for (let i = 0; i < count; i++) {
    const t = i / count;
    const { x, y } = pathFn(t);
    dots.push({
      id: i,
      x: x * CANVAS_WIDTH,
      y: y * CANVAS_HEIGHT,
    });
  }
  return dots;
};

// Samples an interior grid of check points inside the polygon to ensure true full coloring
const generateInteriorTargets = (outlineDots, countX = 16, countY = 16) => {
  if (!outlineDots || outlineDots.length < 3) return [];
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (let i = 0; i < outlineDots.length; i++) {
    const p = outlineDots[i];
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }
  const targets = [];
  const stepX = (maxX - minX) / (countX + 1);
  const stepY = (maxY - minY) / (countY + 1);
  let id = 0;
  for (let i = 1; i <= countX; i++) {
    for (let j = 1; j <= countY; j++) {
      const px = minX + i * stepX;
      const py = minY + j * stepY;
      if (isPointInPolygon(px, py, outlineDots)) {
        targets.push({ id: id++, x: px, y: py });
      }
    }
  }
  return targets;
};

const CLASS_KEY = 'class2';

const Class2ArtScreen = ({ navigation, route }) => {
  const [selectedCategory, setSelectedCategory] = useState(route?.params?.topicId || null);
  const { statusBarHeight, bottom: bottomInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
    const [completedTopics, setCompletedTopics] = useState([]);
  const [expandedItem, setExpandedItem] = useState(null);
  useEffect(() => {
    if (!selectedCategory) return;
    const onBackPress = () => {
      setSelectedCategory(null);
      return true;
    };
    const sub = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => sub.remove();
  }, [selectedCategory]);


  // Drawing canvas states
  const [drawingColor, setDrawingColor] = useState('#FF4757');
  const [brushSize, setBrushSize] = useState(16);
  const [paths, setPaths] = useState([]);
  const [currentStroke, setCurrentStroke] = useState(null);
  const [isDrawing, setIsDrawing] = useState(false);

  // Tracing task states & interior coverage tracking
  const [selectedTask, setSelectedTask] = useState(null);
  const [dots, setDots] = useState([]);
  const [hitDots, setHitDots] = useState([]);
  const [interiorTargets, setInteriorTargets] = useState([]);
  const [coloredTargets, setColoredTargets] = useState([]);
  const [completedTasks, setCompletedTasks] = useState([]);
  const completedTasksRef = useRef([]);
  const canvasFadeAnim = useRef(new Animated.Value(1)).current;
  const isAdvancingRef = useRef(false);
  const [completionNotice, setCompletionNotice] = useState({
    visible: false,
    finishedName: '',
    finishedEmoji: '',
    nextName: '',
    nextEmoji: '',
  });

  // Store completed drawing tasks persistently in safeStorage with user scoping & classProgressService
  const markTaskCompleted = async (taskId) => {
    if (!taskId) return;
    const current = completedTasksRef.current || completedTasks;
    if (current.includes(taskId)) return;

    const updated = [...current, taskId];
    setCompletedTasks(updated);
    completedTasksRef.current = updated;

    const user = sessionService?.getCurrentUser?.();
    const userId = user?.id && user?.name !== 'Guest Explorer' ? user.id : null;
    const storageKey = userId
      ? `@kahaniland_art_tasks_${userId}_${CLASS_KEY}`
      : `@kahaniland_art_tasks_${CLASS_KEY}`;

    await safeStorage.setItem(storageKey, updated).catch(() => {});
    await AsyncStorage.setItem(`@kahaniland_art_tasks_${CLASS_KEY}`, JSON.stringify(updated)).catch(() => {});

    // Complete topic in classProgressService
    await classProgressService.completeTopic(CLASS_KEY, 'art', taskId, drawingIdeas.length);

    // Rule: "jb tak sb completee n ho tb tk completed n ho"
    const isAllDone = updated.length >= drawingIdeas.length;
    if (isAllDone) {
      await classProgressService.setSubjectCompleted(CLASS_KEY, 'art', true, {
        title: `Class 2 Art Completed`,
      });
    } else {
      await classProgressService.setSubjectCompleted(CLASS_KEY, 'art', false);
    }
  };

  // Automatically advance to the next drawing prompt when complete
  const advanceToNextTask = async () => {
    if (!selectedTask || isAdvancingRef.current) return;
    isAdvancingRef.current = true;

    const finishedTask = selectedTask;
    await markTaskCompleted(finishedTask.id);

    const updatedList = Array.from(new Set([...(completedTasksRef.current || completedTasks), finishedTask.id]));
    const isAllComplete = updatedList.length >= drawingIdeas.length;

    if (isAllComplete) {
      Alert.alert(
        '🏆 All Drawings Completed!',
        `Congratulations! You have completed all ${drawingIdeas.length} drawings in Class 2 Art! Wonderful artist! 🎨✨`,
        [{ text: 'Awesome! 🎉' }]
      );
      isAdvancingRef.current = false;
      return;
    }

    // Find next uncompleted drawing task ("next khud se aa jaye kya draw karna hain")
    const currentIndex = drawingIdeas.findIndex((t) => t.id === finishedTask.id);
    let nextTask = null;
    for (let offset = 1; offset < drawingIdeas.length; offset++) {
      const candidate = drawingIdeas[(currentIndex + offset) % drawingIdeas.length];
      if (!updatedList.includes(candidate.id)) {
        nextTask = candidate;
        break;
      }
    }
    if (!nextTask) {
      nextTask = drawingIdeas[(currentIndex + 1) % drawingIdeas.length];
    }

    // Show exciting next-prompt notice
    setCompletionNotice({
      visible: true,
      finishedName: finishedTask.name,
      finishedEmoji: finishedTask.emoji,
      nextName: nextTask.name,
      nextEmoji: nextTask.emoji,
    });

    setTimeout(() => {
      Animated.timing(canvasFadeAnim, {
        toValue: 0.15,
        duration: 250,
        useNativeDriver: true,
      }).start(() => {
        startTask(nextTask);
        setCompletionNotice((prev) => ({ ...prev, visible: false }));
        Animated.timing(canvasFadeAnim, {
          toValue: 1,
          duration: 350,
          useNativeDriver: true,
        }).start(() => {
          isAdvancingRef.current = false;
        });
      });
    }, 1100);
  };

  // Load persistently stored completed drawing tasks on mount (user-scoped)
  useEffect(() => {
    let isMounted = true;
    const user = sessionService?.getCurrentUser?.();
    const userId = user?.id && user?.name !== 'Guest Explorer' ? user.id : null;
    const storageKey = userId
      ? `@kahaniland_art_tasks_${userId}_${CLASS_KEY}`
      : `@kahaniland_art_tasks_${CLASS_KEY}`;

    safeStorage.getItem(storageKey).then((stored) => {
      if (isMounted && stored) {
        try {
          const parsed = typeof stored === 'string' ? JSON.parse(stored) : stored;
          if (Array.isArray(parsed) && parsed.length > 0) {
            setCompletedTasks(parsed);
            completedTasksRef.current = parsed;
          }
        } catch (_) {}
      }
    }).catch(() => {});

    // Also sync with classProgressService completed topics
    classProgressService.getCompletedTopics(CLASS_KEY, 'art').then((topics) => {
      if (isMounted && Array.isArray(topics) && topics.length > 0) {
        setCompletedTasks((prev) => {
          const merged = Array.from(new Set([...prev, ...topics]));
          completedTasksRef.current = merged;
          return merged;
        });
      }
    });

    return () => {
      isMounted = false;
    };
  }, []);

  // Automatically save and advance to next drawing as soon as sketch coverage reaches completion
  useEffect(() => {
    if (isComplete && selectedTask?.id && !completedTasks.includes(selectedTask.id) && !isAdvancingRef.current) {
      advanceToNextTask();
    }
  }, [isComplete, selectedTask?.id]);
  const [isSketching, setIsSketching] = useState(false);

  // Refs (avoid stale closures)
  // Refs for butter-smooth 60fps drawing & avoiding stale closures
  const isDrawingRef = useRef(false);
  const currentStrokeRef = useRef(null);
  const rafIdRef = useRef(null);
  const hitDotsRef = useRef([]);
  const hitDotsSetRef = useRef(new Set());
  const dotsRef = useRef([]);
  const interiorTargetsRef = useRef([]);
  const coloredTargetsRef = useRef([]);
  const coloredTargetsSetRef = useRef(new Set());
  const hitsChangedRef = useRef(false);
  const drawingColorRef = useRef(drawingColor);
  const brushSizeRef = useRef(brushSize);
  const selectedTaskRef = useRef(selectedTask);
  const scrollViewRef = useRef(null);

  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
  }, []);

  // Load completed topics on mount
  useEffect(() => {
    let isMounted = true;
    classProgressService.getCompletedTopics('class2', 'art').then((topics) => {
      if (isMounted && Array.isArray(topics)) {
        setCompletedTopics(topics);
      }
    });
    return () => { isMounted = false; };
  }, []);


  useEffect(() => {
    return () => {
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
    };
  }, []);

  useEffect(() => {
    hitDotsRef.current = hitDots;
    hitDotsSetRef.current = new Set(hitDots);
  }, [hitDots]);
  useEffect(() => { dotsRef.current = dots; }, [dots]);
  useEffect(() => { interiorTargetsRef.current = interiorTargets; }, [interiorTargets]);
  useEffect(() => {
    coloredTargetsRef.current = coloredTargets;
    coloredTargetsSetRef.current = new Set(coloredTargets);
  }, [coloredTargets]);
  useEffect(() => { drawingColorRef.current = drawingColor; }, [drawingColor]);
  useEffect(() => { brushSizeRef.current = brushSize; }, [brushSize]);
  useEffect(() => { selectedTaskRef.current = selectedTask; }, [selectedTask]);

  const checkDotHits = (x, y) => {
    const arr = dotsRef.current;
    if (!arr || arr.length === 0) return;
    const set = hitDotsSetRef.current;
    const r2 = HIT_RADIUS * HIT_RADIUS;
    for (let i = 0; i < arr.length; i++) {
      const dot = arr[i];
      if (set.has(dot.id)) continue;
      const dx = dot.x - x;
      const dy = dot.y - y;
      if (dx * dx + dy * dy <= r2) {
        set.add(dot.id);
        hitsChangedRef.current = true;
      }
    }
  };

  const checkInteriorColorHits = (x, y, radius) => {
    const targets = interiorTargetsRef.current;
    if (!targets || targets.length === 0) return;
    const set = coloredTargetsSetRef.current;
    const r2 = radius * radius;

    for (let i = 0; i < targets.length; i++) {
      const pt = targets[i];
      if (set.has(pt.id)) continue;
      const dx = pt.x - x;
      const dy = pt.y - y;
      if (dx * dx + dy * dy <= r2) {
        set.add(pt.id);
        hitsChangedRef.current = true;
      }
    }
  };

  const endCurrentStroke = () => {
    scrollViewRef.current?.setNativeProps({ scrollEnabled: true });
    setIsSketching(false);
    if (rafIdRef.current) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    const stroke = currentStrokeRef.current;
    if (stroke && stroke.points && stroke.points.length > 0) {
      const completedPath = {
        ...stroke,
        pathD: stroke.pathD || pointsToSvgPath(stroke.points),
      };
      setPaths((prev) => [...prev, completedPath]);
    }
    currentStrokeRef.current = null;
    setCurrentStroke(null);
    isDrawingRef.current = false;
    setIsDrawing(false);

    if (hitsChangedRef.current) {
      hitsChangedRef.current = false;
      const hList = Array.from(hitDotsSetRef.current);
      const cList = Array.from(coloredTargetsSetRef.current);
      hitDotsRef.current = hList;
      coloredTargetsRef.current = cList;
      setHitDots(hList);
      setColoredTargets(cList);
    }
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onStartShouldSetPanResponderCapture: () => true,
      onMoveShouldSetPanResponderCapture: () => true,
      onPanResponderTerminationRequest: () => false,
      onShouldBlockNativeResponder: () => true,
      onPanResponderGrant: (evt) => {
        scrollViewRef.current?.setNativeProps({ scrollEnabled: false });
        setIsSketching(true);
        isDrawingRef.current = true;
        setIsDrawing(true);
        const { locationX, locationY } = evt.nativeEvent;
        const initX = Math.round(locationX * 10) / 10;
        const initY = Math.round(locationY * 10) / 10;
        const newStroke = {
          color: drawingColorRef.current,
          size: brushSizeRef.current,
          points: [{ x: initX, y: initY }],
          pathD: `M ${initX} ${initY} L ${(initX + 0.1).toFixed(1)} ${(initY + 0.1).toFixed(1)}`,
        };
        currentStrokeRef.current = newStroke;
        setCurrentStroke(newStroke);
        checkDotHits(initX, initY);
        checkInteriorColorHits(initX, initY, Math.max(brushSizeRef.current * 0.52, 8));
        if (hitsChangedRef.current) {
          hitsChangedRef.current = false;
          const hList = Array.from(hitDotsSetRef.current);
          const cList = Array.from(coloredTargetsSetRef.current);
          hitDotsRef.current = hList;
          coloredTargetsRef.current = cList;
          setHitDots(hList);
          setColoredTargets(cList);
        }
      },
      onPanResponderMove: (evt) => {
        scrollViewRef.current?.setNativeProps({ scrollEnabled: false });
        if (!isDrawingRef.current || !currentStrokeRef.current) return;
        const { locationX, locationY } = evt.nativeEvent;
        const pts = currentStrokeRef.current.points;
        const last = pts[pts.length - 1];
        if (!last) return;

        const dx = locationX - last.x;
        const dy = locationY - last.y;
        const distSq = dx * dx + dy * dy;

        // Skip micro-jitter (less than 2.5px movement) for maximum responsiveness
        if (distSq < 6.25) return;

        const dist = Math.sqrt(distSq);
        const brushR = Math.max(brushSizeRef.current * 0.52, 8);

        // Check dots and interior hits smoothly along the move segment
        const hitStep = Math.max(brushR, 12);
        const hitSteps = Math.max(1, Math.ceil(dist / hitStep));
        for (let i = 1; i <= hitSteps; i++) {
          const hx = last.x + (dx * i) / hitSteps;
          const hy = last.y + (dy * i) / hitSteps;
          checkDotHits(hx, hy);
          checkInteriorColorHits(hx, hy, brushR);
        }

        // Add interpolated points if fast stroke, else add current point
        const pathStep = 10;
        if (dist > pathStep * 1.8) {
          const steps = Math.ceil(dist / pathStep);
          for (let i = 1; i <= steps; i++) {
            pts.push({
              x: Math.round((last.x + (dx * i) / steps) * 10) / 10,
              y: Math.round((last.y + (dy * i) / steps) * 10) / 10,
            });
          }
        } else {
          pts.push({
            x: Math.round(locationX * 10) / 10,
            y: Math.round(locationY * 10) / 10,
          });
        }

        // Precompute pathD directly on stroke object
        currentStrokeRef.current.pathD = pointsToSvgPath(pts);

        // Batch 60fps UI update in requestAnimationFrame
        if (!rafIdRef.current) {
          rafIdRef.current = requestAnimationFrame(() => {
            rafIdRef.current = null;
            if (currentStrokeRef.current) {
              setCurrentStroke({ ...currentStrokeRef.current });
            }
            if (hitsChangedRef.current) {
              hitsChangedRef.current = false;
              const hList = Array.from(hitDotsSetRef.current);
              const cList = Array.from(coloredTargetsSetRef.current);
              hitDotsRef.current = hList;
              coloredTargetsRef.current = cList;
              setHitDots(hList);
              setColoredTargets(cList);
            }
          });
        }
      },
      onPanResponderRelease: () => endCurrentStroke(),
      onPanResponderTerminate: () => endCurrentStroke(),
    })
  ).current;

const colors = [
    '#FF4757', // Red
    '#FF6B81', // Pink
    '#FFA502', // Orange
    '#FFD32A', // Yellow
    '#2ED573', // Green
    '#1ABC9C', // Teal
    '#1E90FF', // Sky Blue
    '#3742FA', // Indigo
    '#9B59B6', // Purple
    '#E056FD', // Magenta
    '#8B4513', // Brown
    '#FFFFFF', // White
  ];

    const clearCanvas = () => {
    Vibration.vibrate(10);
    setPaths([]);
    setCurrentStroke(null);
    currentStrokeRef.current = null;
    hitDotsSetRef.current.clear();
    setHitDots([]);
    hitDotsRef.current = [];
    coloredTargetsSetRef.current.clear();
    setColoredTargets([]);
    coloredTargetsRef.current = [];
    hitsChangedRef.current = false;
    setIsDrawing(false);
    isDrawingRef.current = false;
  };

  const recomputeHitsFromPaths = (remainingPaths) => {
    const targets = interiorTargetsRef.current;
    if (!targets || targets.length === 0) {
      coloredTargetsSetRef.current.clear();
      setColoredTargets([]);
      coloredTargetsRef.current = [];
      return;
    }
    const newSet = new Set();
    for (let p = 0; p < remainingPaths.length; p++) {
      const stroke = remainingPaths[p];
      if (!stroke.points) continue;
      const r = Math.max(stroke.size * 0.52, 8);
      const r2 = r * r;
      for (let pt of stroke.points) {
        for (let i = 0; i < targets.length; i++) {
          const target = targets[i];
          if (newSet.has(target.id)) continue;
          const dx = target.x - pt.x;
          const dy = target.y - pt.y;
          if (dx * dx + dy * dy <= r2) {
            newSet.add(target.id);
          }
        }
      }
    }
    coloredTargetsSetRef.current = newSet;
    const arr = Array.from(newSet);
    setColoredTargets(arr);
    coloredTargetsRef.current = arr;
  };

  const undoLast = () => {
    Vibration.vibrate(10);
    setPaths((prev) => {
      const next = prev.slice(0, -1);
      if (next.length === 0) {
        coloredTargetsSetRef.current.clear();
        setColoredTargets([]);
        coloredTargetsRef.current = [];
        hitDotsSetRef.current.clear();
        setHitDots([]);
        hitDotsRef.current = [];
      } else {
        recomputeHitsFromPaths(next);
      }
      return next;
    });
  };

const categories = [
    { id: 'drawing', name: 'Drawing & Coloring', icon: 'brush', emoji: '✏️', color: '#DB2777' },
    { id: 'colors', name: 'Colors Explorer', icon: 'palette', emoji: '🎨', color: '#0EA5E9' },
    { id: 'crafts', name: 'Fun Crafts', icon: 'handyman', emoji: '✂️', color: '#10B981' },
    { id: 'shapes', name: 'Art Shapes', icon: 'star', emoji: '⭐', color: '#F59E0B' },
    { id: 'patterns', name: 'Patterns & Textures', icon: 'grid-on', emoji: '🌀', color: '#8B5CF6' },
  ];

  // ============ SHAPE DEFINITIONS (Watertight Closed Polygons) ============
  const sunPts = [
    { x: 0.50, y: 0.12 }, // Top ray
    { x: 0.59, y: 0.28 }, // Valley
    { x: 0.77, y: 0.23 }, // Upper right ray
    { x: 0.72, y: 0.41 }, // Valley
    { x: 0.88, y: 0.50 }, // Right ray
    { x: 0.72, y: 0.59 }, // Valley
    { x: 0.77, y: 0.77 }, // Lower right ray
    { x: 0.59, y: 0.72 }, // Valley
    { x: 0.50, y: 0.88 }, // Bottom ray
    { x: 0.41, y: 0.72 }, // Valley
    { x: 0.23, y: 0.77 }, // Lower left ray
    { x: 0.28, y: 0.59 }, // Valley
    { x: 0.12, y: 0.50 }, // Left ray
    { x: 0.28, y: 0.41 }, // Valley
    { x: 0.23, y: 0.23 }, // Upper left ray
    { x: 0.41, y: 0.28 }, // Valley
    { x: 0.50, y: 0.12 }, // Close to top ray
  ];

  const housePts = [
    { x: 0.50, y: 0.14 }, // Roof apex
    { x: 0.62, y: 0.24 }, // Chimney base left
    { x: 0.62, y: 0.16 }, // Chimney top left
    { x: 0.70, y: 0.16 }, // Chimney top right
    { x: 0.70, y: 0.31 }, // Chimney base right
    { x: 0.84, y: 0.44 }, // Right eaves tip
    { x: 0.78, y: 0.46 }, // Right wall top
    { x: 0.78, y: 0.86 }, // Right wall bottom
    { x: 0.22, y: 0.86 }, // Base left
    { x: 0.22, y: 0.46 }, // Left wall top
    { x: 0.16, y: 0.44 }, // Left eaves tip
    { x: 0.50, y: 0.14 }, // Roof apex
  ];

  const flowerPts = [
    { x: 0.50, y: 0.14 }, // Top petal apex
    { x: 0.58, y: 0.22 },
    { x: 0.56, y: 0.34 }, // Notch
    { x: 0.72, y: 0.30 }, // Upper right petal
    { x: 0.84, y: 0.42 },
    { x: 0.74, y: 0.52 },
    { x: 0.62, y: 0.48 }, // Notch
    { x: 0.72, y: 0.66 }, // Lower right petal
    { x: 0.66, y: 0.82 },
    { x: 0.54, y: 0.78 },
    { x: 0.50, y: 0.62 }, // Notch
    { x: 0.46, y: 0.78 }, // Lower left petal
    { x: 0.34, y: 0.82 },
    { x: 0.28, y: 0.66 },
    { x: 0.38, y: 0.48 }, // Notch
    { x: 0.26, y: 0.52 }, // Upper left petal
    { x: 0.16, y: 0.42 },
    { x: 0.28, y: 0.30 },
    { x: 0.44, y: 0.34 }, // Notch
    { x: 0.42, y: 0.22 },
    { x: 0.50, y: 0.14 }, // Close to top petal apex
  ];

  const rainbowPts = [
    { x: 0.14, y: 0.78 }, // Outer left base
    { x: 0.16, y: 0.58 },
    { x: 0.26, y: 0.38 },
    { x: 0.38, y: 0.24 },
    { x: 0.50, y: 0.20 }, // Top peak
    { x: 0.62, y: 0.24 },
    { x: 0.74, y: 0.38 },
    { x: 0.84, y: 0.58 },
    { x: 0.86, y: 0.78 }, // Outer right base
    { x: 0.72, y: 0.78 }, // Inner right base
    { x: 0.70, y: 0.62 },
    { x: 0.62, y: 0.46 },
    { x: 0.56, y: 0.38 },
    { x: 0.50, y: 0.36 }, // Inner peak
    { x: 0.44, y: 0.38 },
    { x: 0.38, y: 0.46 },
    { x: 0.30, y: 0.62 },
    { x: 0.28, y: 0.78 }, // Inner left base
    { x: 0.14, y: 0.78 }, // Close to outer left base
  ];

  const fishPts = [
    { x: 0.16, y: 0.50 }, // Snout tip
    { x: 0.24, y: 0.38 },
    { x: 0.36, y: 0.30 }, // Forehead
    { x: 0.44, y: 0.26 },
    { x: 0.52, y: 0.18 }, // Dorsal fin peak
    { x: 0.56, y: 0.30 },
    { x: 0.68, y: 0.40 }, // Tail base upper
    { x: 0.74, y: 0.44 },
    { x: 0.86, y: 0.28 }, // Tail fin top
    { x: 0.80, y: 0.50 }, // Tail notch
    { x: 0.86, y: 0.72 }, // Tail fin bottom
    { x: 0.74, y: 0.56 },
    { x: 0.68, y: 0.60 }, // Tail base lower
    { x: 0.56, y: 0.70 },
    { x: 0.50, y: 0.80 }, // Ventral fin peak
    { x: 0.44, y: 0.74 },
    { x: 0.36, y: 0.70 }, // Belly
    { x: 0.24, y: 0.62 },
    { x: 0.16, y: 0.50 }, // Close to snout
  ];

  const starPts = [
    { x: 0.50, y: 0.12 }, // Top
    { x: 0.59, y: 0.38 },
    { x: 0.88, y: 0.38 }, // Right
    { x: 0.64, y: 0.56 },
    { x: 0.74, y: 0.88 }, // Bottom right
    { x: 0.50, y: 0.70 },
    { x: 0.26, y: 0.88 }, // Bottom left
    { x: 0.36, y: 0.56 },
    { x: 0.12, y: 0.38 }, // Left
    { x: 0.41, y: 0.38 },
    { x: 0.50, y: 0.12 }, // Close to top
  ];

  const treePts = [
    { x: 0.44, y: 0.86 }, // Trunk bottom left
    { x: 0.44, y: 0.64 }, // Trunk top left
    { x: 0.32, y: 0.66 }, // Lower left foliage puff
    { x: 0.22, y: 0.58 },
    { x: 0.18, y: 0.46 }, // Mid-left foliage
    { x: 0.22, y: 0.34 },
    { x: 0.32, y: 0.24 }, // Upper left foliage
    { x: 0.42, y: 0.18 },
    { x: 0.50, y: 0.14 }, // Canopy peak
    { x: 0.58, y: 0.18 },
    { x: 0.68, y: 0.24 }, // Upper right foliage
    { x: 0.78, y: 0.34 },
    { x: 0.82, y: 0.46 }, // Mid-right foliage
    { x: 0.78, y: 0.58 },
    { x: 0.68, y: 0.66 }, // Lower right foliage puff
    { x: 0.56, y: 0.64 }, // Trunk top right
    { x: 0.56, y: 0.86 }, // Trunk bottom right
    { x: 0.44, y: 0.86 }, // Trunk base
  ];

  const butterflyPts = [
    { x: 0.50, y: 0.18 }, // Head top
    { x: 0.56, y: 0.24 },
    { x: 0.74, y: 0.18 }, // Upper right wing peak
    { x: 0.86, y: 0.28 },
    { x: 0.84, y: 0.44 },
    { x: 0.68, y: 0.48 },
    { x: 0.56, y: 0.50 }, // Wing notch right
    { x: 0.68, y: 0.54 },
    { x: 0.78, y: 0.66 }, // Lower right wing peak
    { x: 0.74, y: 0.78 },
    { x: 0.60, y: 0.78 },
    { x: 0.54, y: 0.68 },
    { x: 0.50, y: 0.80 }, // Body bottom
    { x: 0.46, y: 0.68 },
    { x: 0.40, y: 0.78 },
    { x: 0.26, y: 0.78 },
    { x: 0.22, y: 0.66 }, // Lower left wing peak
    { x: 0.32, y: 0.54 },
    { x: 0.44, y: 0.50 }, // Wing notch left
    { x: 0.32, y: 0.48 },
    { x: 0.16, y: 0.44 },
    { x: 0.14, y: 0.28 },
    { x: 0.26, y: 0.18 }, // Upper left wing peak
    { x: 0.44, y: 0.24 },
    { x: 0.50, y: 0.18 }, // Close to head top
  ];

  const balloonPts = [
    { x: 0.50, y: 0.76 }, // Balloon bottom apex
    { x: 0.42, y: 0.72 },
    { x: 0.32, y: 0.62 },
    { x: 0.24, y: 0.46 }, // Mid left
    { x: 0.24, y: 0.32 },
    { x: 0.34, y: 0.18 }, // Top left
    { x: 0.50, y: 0.14 }, // Balloon crown
    { x: 0.66, y: 0.18 }, // Top right
    { x: 0.76, y: 0.32 },
    { x: 0.76, y: 0.46 }, // Mid right
    { x: 0.68, y: 0.62 },
    { x: 0.58, y: 0.72 },
    { x: 0.54, y: 0.80 }, // Knot right
    { x: 0.50, y: 0.80 }, // Knot bottom
    { x: 0.46, y: 0.80 }, // Knot left
    { x: 0.50, y: 0.76 }, // Close to balloon bottom
  ];

  const cloudPts = [
    { x: 0.20, y: 0.72 }, // Base left
    { x: 0.14, y: 0.62 }, // Left puff
    { x: 0.16, y: 0.48 },
    { x: 0.26, y: 0.42 },
    { x: 0.32, y: 0.32 }, // Upper left puff
    { x: 0.42, y: 0.26 },
    { x: 0.52, y: 0.30 },
    { x: 0.62, y: 0.28 }, // Upper right puff
    { x: 0.72, y: 0.34 },
    { x: 0.78, y: 0.44 },
    { x: 0.86, y: 0.52 }, // Right puff
    { x: 0.84, y: 0.66 },
    { x: 0.76, y: 0.72 },
    { x: 0.62, y: 0.74 }, // Base right
    { x: 0.48, y: 0.72 }, // Base center
    { x: 0.34, y: 0.74 }, // Base left-center
    { x: 0.20, y: 0.72 }, // Close to base left
  ];

  const shapeDefs = {
    sun: polygonPathFn(sunPts),
    house: polygonPathFn(housePts),
    flower: polygonPathFn(flowerPts),
    rainbow: polygonPathFn(rainbowPts),
    fish: polygonPathFn(fishPts),
    star: polygonPathFn(starPts),
    tree: polygonPathFn(treePts),
    butterfly: polygonPathFn(butterflyPts),
    balloon: polygonPathFn(balloonPts),
    cloud: polygonPathFn(cloudPts),
  };

  const drawingIdeas = [
    { id: 'sun', name: 'Sun', emoji: '☀️', tip: 'Color inside the smiling radiant sun!' },
    { id: 'house', name: 'House', emoji: '🏠', tip: 'Color inside the cozy sweet house!' },
    { id: 'flower', name: 'Flower', emoji: '🌺', tip: 'Color inside the blooming petals!' },
    { id: 'rainbow', name: 'Rainbow', emoji: '🌈', tip: 'Color inside the magical rainbow arch!' },
    { id: 'fish', name: 'Fish', emoji: '🐟', tip: 'Color inside the cheerful swimming fish!' },
    { id: 'star', name: 'Star', emoji: '⭐', tip: 'Color inside the twinkling star!' },
    { id: 'tree', name: 'Tree', emoji: '🌳', tip: 'Color inside the apple tree canopy & trunk!' },
    { id: 'butterfly', name: 'Butterfly', emoji: '🦋', tip: 'Color inside the beautiful butterfly wings!' },
    { id: 'balloon', name: 'Balloon', emoji: '🎈', tip: 'Color inside the party balloon!' },
    { id: 'cloud', name: 'Cloud', emoji: '☁️', tip: 'Color inside the peaceful fluffy cloud!' },
  ];

    const startTask = (task) => {
    Vibration.vibrate(10);
    setSelectedTask(task);
    setPaths([]);
    setCurrentStroke(null);
    currentStrokeRef.current = null;
    hitDotsSetRef.current.clear();
    setHitDots([]);
    hitDotsRef.current = [];
    coloredTargetsSetRef.current.clear();
    setColoredTargets([]);
    coloredTargetsRef.current = [];
    hitsChangedRef.current = false;
    setIsDrawing(false);
    isDrawingRef.current = false;
    const newDots = generateDots(shapeDefs[task.id], DOTS_PER_SHAPE);
    setDots(newDots);
    dotsRef.current = newDots;
    const newInterior = generateInteriorTargets(newDots, 14, 14);
    setInteriorTargets(newInterior);
    interiorTargetsRef.current = newInterior;
  };

  useEffect(() => {
    if (drawingIdeas.length > 0) {
      startTask(drawingIdeas[0]);
    }
  }, []);

  const colorTheory = [
    { name: 'Primary Colors', emoji: '🔴', colors: 'Red, Yellow, Blue', funFact: 'Primary colors cannot be mixed from other colors!' },
    { name: 'Secondary Colors', emoji: '🟢', colors: 'Green, Orange, Purple', funFact: 'Secondary colors are made by mixing primary colors!' },
    { name: 'Warm Colors', emoji: '🔥', colors: 'Red, Orange, Yellow', funFact: 'Warm colors make us feel warm and happy!' },
    { name: 'Cool Colors', emoji: '❄️', colors: 'Blue, Green, Purple', funFact: 'Cool colors make us feel calm and relaxed!' },
  ];

  const craftProjects = [
    { name: 'Paper Folding', emoji: '📄', difficulty: 'Easy', funFact: 'Paper folding is also called origami!' },
    { name: 'Origami', emoji: '🦢', difficulty: 'Medium', funFact: 'Origami started in Japan!' },
    { name: 'Paper Cutting', emoji: '✂️', difficulty: 'Medium', funFact: 'Paper cutting is a form of art!' },
    { name: 'Clay Modeling', emoji: '🏺', difficulty: 'Hard', funFact: 'Clay modeling is a very old art form!' },
  ];

  const artStyles = [
    { name: 'Abstract', emoji: '🎨', description: 'Non-representational art', funFact: 'Abstract art expresses feelings and ideas!' },
    { name: 'Landscape', emoji: '🌄', description: 'Scenery and nature', funFact: 'Landscape art shows beautiful nature scenes!' },
    { name: 'Portrait', emoji: '👤', description: 'Drawing people', funFact: "Portraits capture a person's expression!" },
    { name: 'Still Life', emoji: '🍎', description: 'Objects and arrangements', funFact: 'Still life shows everyday objects!' },
  ];

  const patterns = [
    { name: 'Wavy', emoji: '〰️', description: 'Smooth flowing lines', funFact: 'Waves are found in oceans!' },
    { name: 'Checkered', emoji: '⬛⬜', description: 'Square grid pattern', funFact: 'Checkered patterns are used in chess!' },
    { name: 'Spiral', emoji: '🌀', description: 'Curved circular pattern', funFact: 'Spirals are found in seashells!' },
    { name: 'Dotted', emoji: '⚫⚪', description: 'Pattern with dots', funFact: 'Dots can create amazing art!' },
  ];


  const isTopicLocked = (index, topicId) => {
    if (index === 0) return false;
    const tid = String(topicId);
    if (completedTopics.includes(tid)) return false;
    const prevTopic = categories[index - 1];
    if (!prevTopic) return false;
    return !completedTopics.includes(String(prevTopic.id));
  };
  const TopicCard = ({ category, index }) => {
    const isSelected = selectedCategory === category.id;

    return (
      <View style={styles.categoryCardWrapper}>
        <TouchableOpacity
          style={[
            styles.categoryCardTouchable,
            isSelected && { borderColor: category.color, backgroundColor: '#FFFFFF' },
          ]}
          onPress={() => {
          if (isTopicLocked(index, category.id)) {
            Vibration.vibrate(15);
            // Sound silenced per user request
            return;
          }
          Vibration.vibrate(8);
          setSelectedCategory(category.id);
          
          setSelectedTask(null);
        }}
          activeOpacity={0.8}
        >
          <View style={[styles.categoryIconContainer, { backgroundColor: `${category.color}15` }]}>
            <Icon name={category.icon} size={24} color={category.color} />
          </View>
          <View style={styles.categoryTextContainer}>
            <Text style={[styles.categoryTitle, isSelected && { color: category.color }]}>
              {category.name}
            </Text>
            <Text style={styles.categorySubtitle}>
              {category.emoji} Create
            </Text>
          </View>
          {isSelected && (
            <View style={[styles.activeIndicator, { backgroundColor: category.color }]}>
              <Icon name="check" size={14} color="#fff" />
            </View>
          )}
        </TouchableOpacity>
      </View>
    );
  };

  const sketchPathD = selectedTask ? getSketchPathD(dots) : '';
  const clipId = `sketchClip2_${selectedTask ? selectedTask.id : 'default'}`;
  const hasStrokes = paths.length > 0 || (currentStroke && currentStroke.points && currentStroke.points.length > 0);
  const totalInterior = interiorTargets.length;
  const coloredCount = hasStrokes ? coloredTargets.length : 0;
  const interiorRatio = (hasStrokes && totalInterior > 0) ? coloredCount / totalInterior : 0;

  // Real interior fill percentage: Only shows 100% when drawing inside sketch is genuinely fully complete (>= 95%)
  const isDrawingFullyDone = completedTasks.length > 0 || isComplete || completedTopics.includes('drawing');

  const isComplete = selectedTask
    ? (hasStrokes && totalInterior > 0 && interiorRatio >= 0.88)
    : (paths.length >= 8);

  const displayPercent = selectedTask
    ? (totalInterior > 0 && hasStrokes
        ? (isComplete
            ? 100
            : Math.min(99, Math.round((interiorRatio / 0.88) * 100)))
        : 0)
    : 0;

  // Decorative authentic object details that overlay cleanly over the colored sketch
  const renderDecorativeOverlay = () => {
    if (!selectedTask) return null;
    const w = CANVAS_WIDTH;
    const h = CANVAS_HEIGHT;

    switch (selectedTask.id) {
      case 'sun':
        return (
          <G pointerEvents="none">
            {/* Friendly smiling face */}
            <Circle cx={w * 0.44} cy={h * 0.46} r={moderateScale(4)} fill="#2D3436" />
            <Circle cx={w * 0.43} cy={h * 0.45} r={moderateScale(1.2)} fill="#FFFFFF" />
            <Circle cx={w * 0.56} cy={h * 0.46} r={moderateScale(4)} fill="#2D3436" />
            <Circle cx={w * 0.55} cy={h * 0.45} r={moderateScale(1.2)} fill="#FFFFFF" />
            {/* Rosy cheeks */}
            <Circle cx={w * 0.40} cy={h * 0.52} r={moderateScale(4.5)} fill="rgba(255, 107, 129, 0.45)" />
            <Circle cx={w * 0.60} cy={h * 0.52} r={moderateScale(4.5)} fill="rgba(255, 107, 129, 0.45)" />
            {/* Cheerful mouth */}
            <Path
              d={`M ${w * 0.45} ${h * 0.53} Q ${w * 0.50} ${h * 0.60} ${w * 0.55} ${h * 0.53}`}
              stroke="#2D3436"
              strokeWidth={moderateScale(2.5)}
              strokeLinecap="round"
              fill="none"
            />
          </G>
        );

      case 'house':
        return (
          <G pointerEvents="none">
            {/* Roof divider line */}
            <Path
              d={`M ${w * 0.22} ${h * 0.46} L ${w * 0.78} ${h * 0.46}`}
              stroke="rgba(255, 255, 255, 0.7)"
              strokeWidth={moderateScale(2)}
            />
            {/* Door */}
            <Path
              d={`M ${w * 0.44} ${h * 0.86} L ${w * 0.44} ${h * 0.62} L ${w * 0.56} ${h * 0.62} L ${w * 0.56} ${h * 0.86}`}
              stroke="#FFFFFF"
              strokeWidth={moderateScale(2)}
              fill="rgba(255, 255, 255, 0.15)"
            />
            <Circle cx={w * 0.53} cy={h * 0.74} r={moderateScale(2)} fill="#FFEAA7" />
            {/* Window */}
            <Path
              d={`M ${w * 0.62} ${h * 0.54} L ${w * 0.72} ${h * 0.54} L ${w * 0.72} ${h * 0.66} L ${w * 0.62} ${h * 0.66} Z`}
              stroke="#FFFFFF"
              strokeWidth={moderateScale(1.8)}
              fill="rgba(255, 255, 255, 0.2)"
            />
            <Path
              d={`M ${w * 0.67} ${h * 0.54} L ${w * 0.67} ${h * 0.66} M ${w * 0.62} ${h * 0.60} L ${w * 0.72} ${h * 0.60}`}
              stroke="#FFFFFF"
              strokeWidth={moderateScale(1.2)}
            />
            {/* Attic circle window */}
            <Circle cx={w * 0.50} cy={h * 0.32} r={moderateScale(7)} stroke="#FFFFFF" strokeWidth={moderateScale(1.8)} fill="rgba(255, 255, 255, 0.2)" />
          </G>
        );

      case 'flower':
        return (
          <G pointerEvents="none">
            {/* Center disc */}
            <Circle cx={w * 0.50} cy={h * 0.49} r={moderateScale(14)} fill="#FFD32A" stroke="#FFA502" strokeWidth={moderateScale(2)} />
            {/* Smiling face inside flower */}
            <Circle cx={w * 0.47} cy={h * 0.47} r={moderateScale(2)} fill="#2D3436" />
            <Circle cx={w * 0.53} cy={h * 0.47} r={moderateScale(2)} fill="#2D3436" />
            <Path
              d={`M ${w * 0.46} ${h * 0.51} Q ${w * 0.50} ${h * 0.55} ${w * 0.54} ${h * 0.51}`}
              stroke="#2D3436"
              strokeWidth={moderateScale(1.6)}
              strokeLinecap="round"
              fill="none"
            />
          </G>
        );

      case 'rainbow':
        return (
          <G pointerEvents="none">
            {/* Left cloud base */}
            <Circle cx={w * 0.20} cy={h * 0.76} r={moderateScale(12)} fill="#FFFFFF" />
            <Circle cx={w * 0.26} cy={h * 0.74} r={moderateScale(10)} fill="#FFFFFF" />
            {/* Right cloud base */}
            <Circle cx={w * 0.80} cy={h * 0.76} r={moderateScale(12)} fill="#FFFFFF" />
            <Circle cx={w * 0.74} cy={h * 0.74} r={moderateScale(10)} fill="#FFFFFF" />
            {/* Intermediate arc guide lines */}
            <Path
              d={`M ${w * 0.20} ${h * 0.76} Q ${w * 0.50} ${h * 0.38} ${w * 0.80} ${h * 0.76}`}
              stroke="rgba(255, 255, 255, 0.4)"
              strokeWidth={moderateScale(1.5)}
              strokeDasharray="4,4"
              fill="none"
            />
          </G>
        );

      case 'fish':
        return (
          <G pointerEvents="none">
            {/* Big friendly eye */}
            <Circle cx={w * 0.28} cy={h * 0.45} r={moderateScale(6.5)} fill="#FFFFFF" />
            <Circle cx={w * 0.27} cy={h * 0.45} r={moderateScale(3.5)} fill="#2D3436" />
            <Circle cx={w * 0.26} cy={h * 0.43} r={moderateScale(1.2)} fill="#FFFFFF" />
            {/* Smiling mouth */}
            <Path
              d={`M ${w * 0.17} ${h * 0.52} Q ${w * 0.21} ${h * 0.55} ${w * 0.24} ${h * 0.50}`}
              stroke="#2D3436"
              strokeWidth={moderateScale(2)}
              strokeLinecap="round"
              fill="none"
            />
            {/* Gill curve */}
            <Path
              d={`M ${w * 0.36} ${h * 0.38} Q ${w * 0.40} ${h * 0.50} ${w * 0.36} ${h * 0.62}`}
              stroke="rgba(255, 255, 255, 0.6)"
              strokeWidth={moderateScale(2)}
              strokeLinecap="round"
              fill="none"
            />
          </G>
        );

      case 'star':
        return (
          <G pointerEvents="none">
            {/* Smiling kawaii eyes */}
            <Circle cx={w * 0.45} cy={h * 0.48} r={moderateScale(3.5)} fill="#2D3436" />
            <Circle cx={w * 0.44} cy={h * 0.46} r={moderateScale(1)} fill="#FFFFFF" />
            <Circle cx={w * 0.55} cy={h * 0.48} r={moderateScale(3.5)} fill="#2D3436" />
            <Circle cx={w * 0.54} cy={h * 0.46} r={moderateScale(1)} fill="#FFFFFF" />
            {/* Cheerful mouth */}
            <Path
              d={`M ${w * 0.46} ${h * 0.55} Q ${w * 0.50} ${h * 0.62} ${w * 0.54} ${h * 0.55}`}
              stroke="#2D3436"
              strokeWidth={moderateScale(2)}
              strokeLinecap="round"
              fill="none"
            />
          </G>
        );

      case 'tree':
        return (
          <G pointerEvents="none">
            {/* Trunk bark texture */}
            <Path
              d={`M ${w * 0.49} ${h * 0.68} L ${w * 0.49} ${h * 0.82} M ${w * 0.52} ${h * 0.72} L ${w * 0.52} ${h * 0.84}`}
              stroke="rgba(255, 255, 255, 0.4)"
              strokeWidth={moderateScale(1.8)}
              strokeLinecap="round"
            />
            {/* Red apples in foliage */}
            <Circle cx={w * 0.36} cy={h * 0.38} r={moderateScale(5.5)} fill="#FF4757" />
            <Circle cx={w * 0.60} cy={h * 0.36} r={moderateScale(5.5)} fill="#FF4757" />
            <Circle cx={w * 0.48} cy={h * 0.28} r={moderateScale(5.5)} fill="#FF4757" />
            <Circle cx={w * 0.42} cy={h * 0.50} r={moderateScale(5.5)} fill="#FF4757" />
            <Circle cx={w * 0.62} cy={h * 0.52} r={moderateScale(5.5)} fill="#FF4757" />
          </G>
        );

      case 'butterfly':
        return (
          <G pointerEvents="none">
            {/* Antennae */}
            <Path
              d={`M ${w * 0.49} ${h * 0.24} Q ${w * 0.44} ${h * 0.16} ${w * 0.40} ${h * 0.12}`}
              stroke="#FFFFFF"
              strokeWidth={moderateScale(2)}
              strokeLinecap="round"
              fill="none"
            />
            <Circle cx={w * 0.40} cy={h * 0.12} r={moderateScale(2.5)} fill="#FFEAA7" />
            <Path
              d={`M ${w * 0.51} ${h * 0.24} Q ${w * 0.56} ${h * 0.16} ${w * 0.60} ${h * 0.12}`}
              stroke="#FFFFFF"
              strokeWidth={moderateScale(2)}
              strokeLinecap="round"
              fill="none"
            />
            <Circle cx={w * 0.60} cy={h * 0.12} r={moderateScale(2.5)} fill="#FFEAA7" />
            {/* Body stripe lines */}
            <Path
              d={`M ${w * 0.48} ${h * 0.38} L ${w * 0.52} ${h * 0.38} M ${w * 0.48} ${h * 0.48} L ${w * 0.52} ${h * 0.48} M ${w * 0.48} ${h * 0.58} L ${w * 0.52} ${h * 0.58}`}
              stroke="#2D3436"
              strokeWidth={moderateScale(1.8)}
              strokeLinecap="round"
            />
            {/* Wing decorative spots */}
            <Circle cx={w * 0.34} cy={h * 0.36} r={moderateScale(6)} fill="rgba(255, 255, 255, 0.4)" />
            <Circle cx={w * 0.66} cy={h * 0.36} r={moderateScale(6)} fill="rgba(255, 255, 255, 0.4)" />
            <Circle cx={w * 0.36} cy={h * 0.66} r={moderateScale(4)} fill="rgba(255, 255, 255, 0.4)" />
            <Circle cx={w * 0.64} cy={h * 0.66} r={moderateScale(4)} fill="rgba(255, 255, 255, 0.4)" />
          </G>
        );

      case 'balloon':
        return (
          <G pointerEvents="none">
            {/* Highlight shine curve */}
            <Path
              d={`M ${w * 0.34} ${h * 0.26} Q ${w * 0.32} ${h * 0.40} ${w * 0.36} ${h * 0.54}`}
              stroke="#FFFFFF"
              strokeWidth={moderateScale(3.5)}
              strokeLinecap="round"
              fill="none"
              opacity={0.65}
            />
            {/* Wavy hanging string */}
            <Path
              d={`M ${w * 0.50} ${h * 0.80} Q ${w * 0.45} ${h * 0.86} ${w * 0.52} ${h * 0.92} Q ${w * 0.56} ${h * 0.97} ${w * 0.50} ${h * 0.99}`}
              stroke="#FFFFFF"
              strokeWidth={moderateScale(2)}
              strokeLinecap="round"
              fill="none"
            />
          </G>
        );

      case 'cloud':
        return (
          <G pointerEvents="none">
            {/* Cute sleeping eyes */}
            <Path
              d={`M ${w * 0.38} ${h * 0.52} Q ${w * 0.42} ${h * 0.56} ${w * 0.46} ${h * 0.52}`}
              stroke="#2D3436"
              strokeWidth={moderateScale(2.2)}
              strokeLinecap="round"
              fill="none"
            />
            <Path
              d={`M ${w * 0.54} ${h * 0.52} Q ${w * 0.58} ${h * 0.56} ${w * 0.62} ${h * 0.52}`}
              stroke="#2D3436"
              strokeWidth={moderateScale(2.2)}
              strokeLinecap="round"
              fill="none"
            />
            {/* Cute smile */}
            <Path
              d={`M ${w * 0.47} ${h * 0.60} Q ${w * 0.50} ${h * 0.64} ${w * 0.53} ${h * 0.60}`}
              stroke="#2D3436"
              strokeWidth={moderateScale(1.8)}
              strokeLinecap="round"
              fill="none"
            />
            {/* Rosy cheeks */}
            <Circle cx={w * 0.34} cy={h * 0.56} r={moderateScale(4)} fill="rgba(255, 107, 129, 0.4)" />
            <Circle cx={w * 0.66} cy={h * 0.56} r={moderateScale(4)} fill="rgba(255, 107, 129, 0.4)" />
          </G>
        );

      default:
        return null;
    }
  };

  // ================= DRAWING SECTION =================
  const renderDrawing = () => (
    <Animated.View style={[styles.contentContainer, { opacity: fadeAnim }]}>
      <LinearGradient
        colors={['rgba(255,255,255,0.08)', 'rgba(255,255,255,0.03)']}
        style={styles.contentGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.contentHeader}>
          <Text style={styles.contentEmoji}>🎨</Text>
          <Text style={styles.contentTitle}>Draw & Color the Sketch</Text>
        </View>

        <View style={styles.progressRow}>
          <Text style={styles.progressText}>
            ✅ Completed: {completedTasks.length} / {drawingIdeas.length}
          </Text>
        </View>

        <Text style={styles.taskLabel}>👇 Choose a Sketch to Color:</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.taskScroll}>
        <SubjectProgressBanner classKey="class2" subjectKey="art" subjectName="Art & Craft" />
          {drawingIdeas.map((task) => {
            const done = completedTasks.includes(task.id);
            const active = selectedTask?.id === task.id;
            return (
              <TouchableOpacity
                key={task.id}
                style={[
                  styles.taskChip,
                  active && styles.taskChipActive,
                  done && styles.taskChipDone,
                ]}
                onPress={() => startTask(task)}
              >
                <Text style={styles.taskChipEmoji}>{task.emoji}</Text>
                <Text style={styles.taskChipText}>{task.name}</Text>
                {done && (
                  <Icon name="check-circle" size={14} color="#4CAF50" style={{ marginLeft: 4 }} />
                )}
              </TouchableOpacity>
            );
          })}
          <MascotFooterBanner
            prefix="Learn "
            keyword="Art"
            subtitle="with Joy!"
            rightEmoji="🎨"
            style={{ marginTop: 16, marginBottom: 8 }}
          />
        
        
      
        </ScrollView>

        {selectedTask && (
          <View style={styles.nextPromptCard}>
            <View style={styles.nextPromptTop}>
              <View style={styles.nextPromptBadge}>
                <Text style={styles.nextPromptBadgeText}>
                  {completedTasks.includes(selectedTask.id) ? 'DONE ✅' : `DRAWING ${completedTasks.length + 1} OF ${drawingIdeas.length}`}
                </Text>
              </View>
              <Text style={styles.nextPromptCountText}>
                {completedTasks.length} / {drawingIdeas.length} Completed
              </Text>
            </View>
            <Text style={styles.nextPromptMainTitle}>
              {selectedTask.emoji} Draw & Color: {selectedTask.name}
            </Text>
            <Text style={styles.nextPromptTipText}>
              💡 {selectedTask.tip}
            </Text>
          </View>
        )}

        {completionNotice.visible && (
          <View style={styles.transitionToast}>
            <Text style={styles.toastEmoji}>🎉</Text>
            <View style={styles.toastTextCol}>
              <Text style={styles.toastTitle}>"{completionNotice.finishedName}" Saved!</Text>
              <Text style={styles.toastSubtitle}>Next: Draw & Color the {completionNotice.nextName} {completionNotice.nextEmoji}...</Text>
            </View>
          </View>
        )}

        {selectedTask ? (
          <View style={styles.taskTipBox}>
            <Text style={styles.taskTipTitle}>
              {selectedTask.emoji} Color & Draw: {selectedTask.name}
            </Text>
            <Text style={styles.taskTipText}>💡 {selectedTask.tip} (मनपसंद रंगों से भरें! ✨)</Text>
          </View>
        ) : null}

        {selectedTask && (
          <View style={styles.traceProgressWrap}>
            <View style={styles.traceProgressBg}>
              <View
                style={[
                  styles.traceProgressFill,
                  { width: `${displayPercent}%` },
                  isComplete && { backgroundColor: '#4CAF50' },
                ]}
              />
            </View>
            <Text style={styles.traceProgressText}>
              {isComplete
                ? '🎉 100% Inside Colored! Ready to Save!'
                : `🎨 Color Inside: ${displayPercent}% (अंदर पूरा रंग भरें!)`}
            </Text>
          </View>
        )}

        {/* Canvas - Rendered using Svg with ClipPath for zero color bleed */}
        <Animated.View
          style={[styles.canvasContainer, { opacity: canvasFadeAnim }]}
          {...panResponder.panHandlers}
        >
          <Svg
            key={selectedTask ? selectedTask.id : 'free'}
            width="100%"
            height={CANVAS_HEIGHT}
            viewBox={`0 0 ${CANVAS_WIDTH} ${CANVAS_HEIGHT}`}
            style={styles.canvasSvg}
            pointerEvents="none"
          >
            <Defs>
              {sketchPathD ? (
                <ClipPath id={clipId}>
                  <Path d={sketchPathD} fill="#000" fillRule="evenodd" />
                </ClipPath>
              ) : null}
            </Defs>

            {/* Sketch Background Area (visible paper coloring area) */}
            {sketchPathD ? (
              <Path
                d={sketchPathD}
                fill="rgba(255, 255, 255, 0.08)"
                stroke="#FFEAA7"
                strokeWidth={2}
                strokeDasharray="5,4"
              />
            ) : null}

            {/* Drawn Strokes strictly clipped inside sketch */}
            <G clipPath={selectedTask && sketchPathD ? `url(#${clipId})` : undefined}>
              {paths.map((path, index) => (
                <Path
                  key={`path_${index}`}
                  d={path.pathD}
                  stroke={path.color}
                  strokeWidth={path.size}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              ))}
              {currentStroke && currentStroke.points && currentStroke.points.length > 0 && (
                <Path
                  d={currentStroke.pathD || pointsToSvgPath(currentStroke.points)}
                  stroke={currentStroke.color}
                  strokeWidth={currentStroke.size}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              )}
            </G>

            {/* Sketch Outline on top so outline remains crisp and clear */}
            {sketchPathD ? (
              <Path
                d={sketchPathD}
                stroke="#FFFFFF"
                strokeWidth={2.5}
                fill="none"
              />
            ) : null}

            {/* Decorative authentic object details (eyes, smiles, wheels, bark, etc.) */}
            {renderDecorativeOverlay()}

            {/* Guide dots along boundary */}
            {dots.map((dot) => {
              const hit = hitDots.includes(dot.id);
              return (
                <Circle
                  key={dot.id}
                  cx={dot.x}
                  cy={dot.y}
                  r={hit ? 3.5 : 2.5}
                  fill={hit ? '#4ECDC4' : 'rgba(255, 255, 255, 0.45)'}
                />
              );
            })}
          </Svg>
        </Animated.View>

        {/* Prominent Color Palette Section - Positioned right below the Canvas */}
        <View style={styles.colorPaletteSection}>
          <View style={styles.paletteHeaderRow}>
            <Text style={styles.paletteTitle}>🎨 Pick Color (रंग चुनें):</Text>
            <View style={[styles.activeColorIndicator, { backgroundColor: drawingColor }]}>
              <View style={styles.activeColorDot} />
            </View>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.colorPalette}
            contentContainerStyle={styles.colorPaletteContent}
          >
            {colors.map((color) => (
              <TouchableOpacity
                key={color}
                style={[
                  styles.colorOption,
                  { backgroundColor: color },
                  drawingColor === color && styles.colorOptionSelected,
                ]}
                onPress={() => {
                  Vibration.vibrate(6);
                  setDrawingColor(color);
                }}
                activeOpacity={0.8}
              >
                {drawingColor === color && (
                  <Icon
                    name="check"
                    size={20}
                    color={color === '#FFFFFF' || color === '#FFD32A' ? '#000' : '#fff'}
                  />
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Brush Controls & Quick Size Presets */}
        <View style={styles.brushControlSection}>
          <Text style={styles.brushSectionLabel}>🖌️ Brush Size:</Text>
          <View style={styles.brushPresetsRow}>
            {[
              { label: 'Thin', size: 8 },
              { label: 'Medium', size: 16 },
              { label: 'Thick', size: 26 },
            ].map((preset) => {
              const active = brushSize === preset.size;
              return (
                <TouchableOpacity
                  key={preset.label}
                  style={[styles.brushPresetBtn, active && styles.brushPresetBtnActive]}
                  onPress={() => {
                    Vibration.vibrate(6);
                    setBrushSize(preset.size);
                  }}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.brushPresetText, active && styles.brushPresetTextActive]}>
                    {preset.label} ({preset.size}px)
                  </Text>
                </TouchableOpacity>
              );
            })}
            <View style={styles.brushSizeAdjustRow}>
              <TouchableOpacity
                style={styles.brushSizeBtn}
                onPress={() => {
                  Vibration.vibrate(5);
                  if (brushSize > 4) setBrushSize(brushSize - 2);
                }}
              >
                <Icon name="remove" size={18} color="#fff" />
              </TouchableOpacity>
              <View
                style={[
                  styles.brushPreview,
                  {
                    width: Math.min(26, brushSize),
                    height: Math.min(26, brushSize),
                    borderRadius: Math.min(13, brushSize / 2),
                    backgroundColor: drawingColor,
                  },
                ]}
              />
              <TouchableOpacity
                style={styles.brushSizeBtn}
                onPress={() => {
                  Vibration.vibrate(5);
                  if (brushSize < 34) setBrushSize(brushSize + 2);
                }}
              >
                <Icon name="add" size={18} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={styles.actionButtons}>
          <TouchableOpacity style={styles.actionBtn} onPress={undoLast}>
            <Icon name="undo" size={24} color="#fff" />
            <Text style={styles.actionBtnText}>Undo</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} onPress={clearCanvas}>
            <Icon name="delete" size={24} color="#FF6B6B" />
            <Text style={[styles.actionBtnText, { color: '#FF6B6B' }]}>Clear</Text>
          </TouchableOpacity>
        </View>

        {selectedTask && (
          <TouchableOpacity
            style={[
              styles.iDrewButton,
              (!isComplete || completedTasks.includes(selectedTask.id)) &&
                styles.iDrewButtonDisabled,
            ]}
            onPress={() => {
              if (!isComplete && displayPercent < 70) {
                Alert.alert(
                  'Color a bit more! 🎨',
                  `Fill more color inside the ${selectedTask.name} to finish. You're at ${displayPercent}%.`
                );
                return;
              }
              Vibration.vibrate(20);
              advanceToNextTask();
            }}
          >
            <Icon name="check-circle" size={22} color="#fff" />
            <Text style={styles.iDrewButtonText}>
              {completedTasks.includes(selectedTask.id)
                ? 'Saved! Next Drawing ⏭️'
                : 'I Drew It! Save & Next 🎨'}
            </Text>
          </TouchableOpacity>
        )}

        {completedTasks.length > 0 && (
          <View style={styles.completedBox}>
            <Text style={styles.completedTitle}>
              🖼️ My Drawings ({completedTasks.length})
            </Text>
            <View style={styles.completedGrid}>
              {completedTasks.map((taskId) => {
                const task = drawingIdeas.find((t) => t.id === taskId);
                if (!task) return null;
                return (
                  <View key={taskId} style={styles.completedChip}>
                    <Text style={styles.completedEmoji}>{task.emoji}</Text>
                    <Text style={styles.completedText}>{task.name}</Text>
                  </View>
                );
              })}
            </View>
          </View>
        )}
      </LinearGradient>
    </Animated.View>
  );

  const renderColors = () => (
    <Animated.View style={[styles.contentContainer, { opacity: fadeAnim }]}>
      <LinearGradient
        colors={['rgba(255,255,255,0.08)', 'rgba(255,255,255,0.03)']}
        style={styles.contentGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.contentHeader}>
          <Text style={styles.contentEmoji}>🎨</Text>
          <Text style={styles.contentTitle}>Color Theory</Text>
        </View>

        {colorTheory.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={styles.colorCard}
            onPress={() => {
              Vibration.vibrate(10);
              setExpandedItem(expandedItem === `color_${index}` ? null : `color_${index}`);
            }}
          >
            <View style={styles.colorCardContent}>
              <Text style={styles.colorEmoji}>{item.emoji}</Text>
              <View style={styles.colorInfo}>
                <Text style={styles.colorName}>{item.name}</Text>
                <Text style={styles.colorList}>{item.colors}</Text>
              </View>
              <Icon
                name={expandedItem === `color_${index}` ? 'expand-less' : 'expand-more'}
                size={24}
                color="#D4C4E8"
              />
            </View>
            {expandedItem === `color_${index}` && (
              <View style={styles.colorDetail}>
                <Text style={styles.colorFunFact}>💡 {item.funFact}</Text>
              </View>
            )}
          </TouchableOpacity>
        ))}

        <View style={styles.colorWheel}>
          <Text style={styles.colorWheelTitle}>🌈 Color Wheel:</Text>
          <LinearGradient
            colors={['rgba(255,255,255,0.05)', 'rgba(255,255,255,0.02)']}
            style={styles.colorWheelCircle}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Text style={styles.colorWheelText}>🔴 🟡 🔵</Text>
          </LinearGradient>
          <Text style={styles.colorWheelSubtext}>Primary Colors</Text>
        </View>
      </LinearGradient>
    </Animated.View>
  );

  const renderCrafts = () => (
    <Animated.View style={[styles.contentContainer, { opacity: fadeAnim }]}>
      <LinearGradient
        colors={['rgba(255,255,255,0.08)', 'rgba(255,255,255,0.03)']}
        style={styles.contentGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.contentHeader}>
          <Text style={styles.contentEmoji}>✂️</Text>
          <Text style={styles.contentTitle}>Craft Projects</Text>
        </View>

        {craftProjects.map((craft, index) => (
          <TouchableOpacity
            key={index}
            style={styles.craftCard}
            onPress={() => {
              Vibration.vibrate(10);
              setExpandedItem(expandedItem === `craft_${index}` ? null : `craft_${index}`);
            }}
          >
            <View style={styles.craftCardContent}>
              <Text style={styles.craftEmoji}>{craft.emoji}</Text>
              <View style={styles.craftInfo}>
                <Text style={styles.craftName}>{craft.name}</Text>
                <Text
                  style={[
                    styles.craftDifficulty,
                    craft.difficulty === 'Easy' && styles.difficultyEasy,
                    craft.difficulty === 'Medium' && styles.difficultyMedium,
                    craft.difficulty === 'Hard' && styles.difficultyHard,
                  ]}
                >
                  Difficulty: {craft.difficulty}
                </Text>
              </View>
              <Icon
                name={expandedItem === `craft_${index}` ? 'expand-less' : 'expand-more'}
                size={24}
                color="#D4C4E8"
              />
            </View>
            {expandedItem === `craft_${index}` && (
              <View style={styles.craftDetail}>
                <Text style={styles.craftFunFact}>💡 {craft.funFact}</Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </LinearGradient>
    </Animated.View>
  );

  const renderShapes = () => (
    <Animated.View style={[styles.contentContainer, { opacity: fadeAnim }]}>
      <LinearGradient
        colors={['rgba(255,255,255,0.08)', 'rgba(255,255,255,0.03)']}
        style={styles.contentGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.contentHeader}>
          <Text style={styles.contentEmoji}>⭐</Text>
          <Text style={styles.contentTitle}>Shapes in Art</Text>
        </View>

        {artStyles.map((style, index) => (
          <TouchableOpacity
            key={index}
            style={styles.styleCard}
            onPress={() => {
              Vibration.vibrate(10);
              setExpandedItem(expandedItem === `style_${index}` ? null : `style_${index}`);
            }}
          >
            <View style={styles.styleCardContent}>
              <Text style={styles.styleEmoji}>{style.emoji}</Text>
              <View style={styles.styleInfo}>
                <Text style={styles.styleName}>{style.name}</Text>
                <Text style={styles.styleDescription}>{style.description}</Text>
              </View>
              <Icon
                name={expandedItem === `style_${index}` ? 'expand-less' : 'expand-more'}
                size={24}
                color="#D4C4E8"
              />
            </View>
            {expandedItem === `style_${index}` && (
              <View style={styles.styleDetail}>
                <Text style={styles.styleFunFact}>💡 {style.funFact}</Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </LinearGradient>
    </Animated.View>
  );

  const renderPatterns = () => (
    <Animated.View style={[styles.contentContainer, { opacity: fadeAnim }]}>
      <LinearGradient
        colors={['rgba(255,255,255,0.08)', 'rgba(255,255,255,0.03)']}
        style={styles.contentGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.contentHeader}>
          <Text style={styles.contentEmoji}>🌀</Text>
          <Text style={styles.contentTitle}>Patterns</Text>
        </View>

        <View style={styles.patternGrid}>
          {patterns.map((pattern, index) => (
            <TouchableOpacity
              key={index}
              style={styles.patternItem}
              onPress={() => {
                Vibration.vibrate(10);
                setExpandedItem(expandedItem === `pattern_${index}` ? null : `pattern_${index}`);
              }}
            >
              <Text style={styles.patternEmoji}>{pattern.emoji}</Text>
              <Text style={styles.patternName}>{pattern.name}</Text>
              {expandedItem === `pattern_${index}` && (
                <View style={styles.patternDetail}>
                  <Text style={styles.patternDescription}>{pattern.description}</Text>
                  <Text style={styles.patternFunFact}>💡 {pattern.funFact}</Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>
      </LinearGradient>
    </Animated.View>
  );

    const currentCategoryConfig = categories.find((c) => c.id === selectedCategory);
  const currentCategoryIndex = categories.findIndex((c) => c.id === selectedCategory);

  // PAGE 1: MAIN ACTIVITIES OVERVIEW
  if (!selectedCategory) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
        <LinearGradient
          colors={['#ECE4FF', '#F3EEFF', '#EDE6FF']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={StyleSheet.absoluteFillObject}
          pointerEvents="none"
        />
        <View style={styles.ambientCloudTopRight} pointerEvents="none" />
        <View style={styles.ambientCloudTopLeft} pointerEvents="none" />
        <ModernNurseryHeader
          title={"Creative Studio"}
          subtitle={"Draw, color sketches & explore crafts! 🌟"}
          levelLabel="CLASS 2"
          onBack={() => {
                Vibration.vibrate(10);
                navigation.goBack();
              }}
          rightActions={<SubjectHeaderDoneButton
              classKey="class2"
              subjectKey="art"
              subjectName="Class 2 Art"
            />}
          stats={[
            { icon: '', label: '🎨 Creative Art' },
            { icon: '', label: '✏️ Fun Projects' },
            { icon: '⭐', label: 'Class 2' },
          ]}
        />

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomInset + 30 }]}
        >
          <SubjectProgressBanner classKey="class2" subjectKey="art" subjectName="Art & Craft" />

          <View style={styles.menuIntroBanner}>
            <Text style={styles.menuIntroEmoji}>🎨✨</Text>
            <View style={styles.menuIntroTextWrap}>
              <Text style={styles.menuIntroTitle}>Choose an Art Chapter</Text>
              <Text style={styles.menuIntroSubtitle}>Tap any art activity below to open its dedicated studio canvas or craft workshop:</Text>
            </View>
          </View>

          <View style={styles.headingsCardList}>
            {categories.map((cat, index) => {
              const isLocked = isTopicLocked(index, cat.id);
              const isCompleted = completedTopics.includes(String(cat.id));
              const chipColor = cat.color || '#DB2777';
              return (
                <TouchableOpacity
                  key={cat.id}
                  activeOpacity={0.88}
                  onPress={() => {
                    if (isLocked) {
                      const prevCat = index > 0 ? categories[index - 1] : null;
                      classProgressService.showLockedTopicAlert(cat.name, prevCat?.name || 'Previous Activity');
                      return;
                    }
                    Vibration.vibrate(10);
                    setSelectedCategory(cat.id);
                  }}
                  style={[
                    styles.mainHeadingCard,
                    { borderLeftColor: chipColor },
                    isLocked && styles.mainHeadingCardLocked,
                    isCompleted && styles.mainHeadingCardCompleted,
                  ]}
                >
                  <View style={styles.headingCardTop}>
                    <View style={[styles.headingIconCircle, { backgroundColor: isLocked ? '#E2E8F0' : `${chipColor}18` }]}>
                      <Text style={styles.headingEmoji}>{isLocked ? '🔒' : cat.emoji}</Text>
                    </View>
                    <View style={styles.headingTitleCol}>
                      <View style={styles.headingBadgeRow}>
                        <View style={[styles.chapterPill, { backgroundColor: isLocked ? '#E2E8F0' : `${chipColor}20` }]}>
                          <Text style={[styles.chapterPillText, { color: isLocked ? '#64748B' : chipColor }]}>
                            ACTIVITY {index + 1}
                          </Text>
                        </View>
                        {isCompleted ? (
                          <View style={styles.completedPill}>
                            <Icon name="check-circle" size={13} color="#10B981" />
                            <Text style={styles.completedPillText}>Completed</Text>
                          </View>
                        ) : isLocked ? (
                          <View style={styles.lockedPill}>
                            <Icon name="lock" size={13} color="#94A3B8" />
                            <Text style={styles.lockedPillText}>Locked</Text>
                          </View>
                        ) : (
                          <View style={styles.openPill}>
                            <Text style={styles.openPillText}>▶️ Ready to Create</Text>
                          </View>
                        )}
                      </View>
                      <Text style={[styles.headingNameText, isLocked && { color: '#64748B' }]}>
                        {cat.name} ({cat.hindiName})
                      </Text>
                      <Text style={styles.headingDescText}>{cat.description}</Text>
                    </View>
                  </View>

                  <View style={styles.headingCardFooter}>
                    <View style={styles.headingHighlightRow}>
                      <Text style={styles.headingHighlightText}>⭐ {cat.highlight}</Text>
                    </View>
                    <View style={[
                      styles.openPageBtn,
                      { backgroundColor: isLocked ? '#94A3B8' : (isCompleted ? '#10B981' : chipColor) }
                    ]}>
                      <Text style={styles.openPageBtnText}>
                        {isLocked ? 'Locked 🔒' : (isCompleted ? 'Review Studio ➔' : 'Open Activity ➔')}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </ScrollView>
      </View>
    );
  }

  // PAGE 2: DEDICATED ART ACTIVITY STUDIO
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <LinearGradient
        colors={['#ECE4FF', '#F3EEFF', '#EDE6FF']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={StyleSheet.absoluteFillObject}
        pointerEvents="none"
      />
      <View style={styles.ambientCloudTopRight} pointerEvents="none" />
      <View style={styles.ambientCloudTopLeft} pointerEvents="none" />
      <ModernNurseryHeader
          title={`${currentCategoryConfig?.name} (${currentCategoryConfig?.hindiName})`}
          subtitle={currentCategoryConfig?.description}
          levelLabel="CLASS 2"
          onBack={() => {
              Vibration.vibrate(10);
              setSelectedCategory(null);
            }}
          rightActions={<SubjectHeaderDoneButton
            classKey="class2"
            subjectKey="art"
            subjectName="Class 2 Art"
          />}
          stats={[
            { icon: '', label: '🎨 Creative Art' },
            { icon: '', label: '✏️ Fun Projects' },
            { icon: '⭐', label: 'Class 2' },
          ]}
        />

      {/* Breadcrumb Bar */}
      <View style={styles.breadcrumbBar}>
        <TouchableOpacity
          style={styles.breadcrumbBackPill}
          onPress={() => {
            Vibration.vibrate(8);
            setSelectedCategory(null);
          }}
        >
          <Icon name="arrow-back" size={15} color="#DB2777" />
          <Text style={[styles.breadcrumbBackPillText, { color: '#DB2777' }]}>All Activities</Text>
        </TouchableOpacity>
        <Text style={styles.breadcrumbTopicInfo}>
          Activity {currentCategoryIndex + 1} of {categories.length}: {currentCategoryConfig?.name}
        </Text>
      </View>

      <ScrollView
        ref={scrollViewRef}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomInset + 30 }]}
        scrollEnabled={!isDrawing && !isSketching}
      >
        {selectedCategory === 'drawing' && renderDrawing()}
        {selectedCategory === 'colors' && renderColors()}
        {selectedCategory === 'crafts' && renderCrafts()}
        {selectedCategory === 'shapes' && renderShapes()}
        {selectedCategory === 'patterns' && renderPatterns()}

        {selectedCategory && (
          <TopicUnlockBar
            classKey="class2"
            subjectKey="art"
            topicId={selectedCategory}
            topicName={categories.find((c) => c.id === selectedCategory)?.name}
            nextTopicId={
              categories.findIndex((c) => c.id === selectedCategory) < categories.length - 1
                ? categories[categories.findIndex((c) => c.id === selectedCategory) + 1]?.id
                : null
            }
            nextTopicName={
              categories.findIndex((c) => c.id === selectedCategory) < categories.length - 1
                ? categories[categories.findIndex((c) => c.id === selectedCategory) + 1]?.name
                : ''
            }
            isCompleted={completedTopics.includes(String(selectedCategory))}
            isLastTopic={categories.findIndex((c) => c.id === selectedCategory) === categories.length - 1}
            totalTopicsCount={categories.length}
            accentColor="#DB2777"
            onComplete={(res, nextId) => {
              if (res?.completedTopics) {
                setCompletedTopics(res.completedTopics);
              } else {
                setCompletedTopics((prev) => (prev.includes(String(selectedCategory)) ? prev : [...prev, String(selectedCategory)]));
              }
              if (nextId) {
                setSelectedCategory(nextId);
              } else {
                setSelectedCategory(null);
              }
            }}
          />
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  menuIntroBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 14,
    marginBottom: 12,
    padding: 15,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: '#E0E7FF',
    elevation: 4,
    shadowColor: '#4338CA',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  menuIntroEmoji: {
    fontSize: moderateScale(30),
    marginRight: 13,
  },
  menuIntroTextWrap: {
    flex: 1,
  },
  menuIntroTitle: {
    fontSize: moderateScale(16),
    fontWeight: '900',
    color: '#0F172A',
    letterSpacing: 0.3,
  },
  menuIntroSubtitle: {
    fontSize: moderateScale(12),
    fontWeight: '600',
    color: '#6366F1',
    marginTop: 3,
  },
  headingsCardList: {
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 20,
  },
  mainHeadingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 16,
    marginBottom: 15,
    borderLeftWidth: 6,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    elevation: 4,
    shadowColor: '#1E293B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
  },
  mainHeadingCardCompleted: {
    borderColor: '#86EFAC',
    backgroundColor: '#F0FDF4',
    borderLeftColor: '#10B981',
    shadowColor: '#10B981',
    shadowOpacity: 0.12,
  },
  headingCardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  headingIconCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 13,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.95)',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  headingEmoji: {
    fontSize: moderateScale(27),
  },
  headingTitleCol: {
    flex: 1,
  },
  headingBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 5,
  },
  chapterPill: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 1,
  },
  chapterPillText: {
    fontSize: moderateScale(10.5),
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  completedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCFCE7',
    borderWidth: 1,
    borderColor: '#86EFAC',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    gap: 3.5,
  },
  completedPillText: {
    fontSize: moderateScale(11),
    fontWeight: '800',
    color: '#15803D',
  },
  lockedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    gap: 3.5,
  },
  lockedPillText: {
    fontSize: moderateScale(11),
    fontWeight: '800',
    color: '#64748B',
  },
  openPill: {
    backgroundColor: '#EEF2FF',
    borderWidth: 1,
    borderColor: '#C7D2FE',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  openPillText: {
    fontSize: moderateScale(11),
    fontWeight: '800',
    color: '#4338CA',
  },
  cardSpeakerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
    marginLeft: 'auto',
    elevation: 1.5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  cardSpeakerPillText: {
    fontSize: moderateScale(11),
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  headingNameText: {
    fontSize: moderateScale(17),
    fontWeight: '900',
    color: '#0F172A',
    marginBottom: 3,
    letterSpacing: 0.2,
  },
  headingDescText: {
    fontSize: moderateScale(12.5),
    fontWeight: '500',
    color: '#475569',
    lineHeight: 18,
  },
  headingCardFooter: {
    marginTop: 13,
    paddingTop: 11,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  headingHighlightRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 4.5,
    borderRadius: 10,
    marginRight: 6,
  },
  headingHighlightText: {
    fontSize: moderateScale(11.5),
    fontWeight: '700',
    color: '#475569',
  },
  openPageBtn: {
    paddingHorizontal: 15,
    paddingVertical: 8.5,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.16,
    shadowRadius: 4,
  },
  openPageBtnText: {
    color: '#FFFFFF',
    fontSize: moderateScale(12.5),
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  breadcrumbBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 11,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1.5,
    borderBottomColor: '#F1F5F9',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
  },
  breadcrumbBackPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    gap: 5,
    elevation: 1.5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 2,
  },
  breadcrumbBackPillText: {
    fontSize: moderateScale(12.5),
    fontWeight: '900',
    color: '#059669',
  },
  breadcrumbTopicInfo: {
    fontSize: moderateScale(12),
    fontWeight: '800',
    color: '#475569',
  },

  container: {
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gradeBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    paddingHorizontal: 12,
    paddingVertical: 3.5,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    marginBottom: 4,
    alignSelf: 'center',
  },
  gradeBadgeText: {
    color: '#FFFFFF',
    fontSize: moderateScale(11),
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  title: {
    fontSize: moderateScale(22),
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: moderateScale(13),
    color: 'rgba(255, 255, 255, 0.9)',
    marginTop: 3,
    textAlign: 'center',
  },
  headerSpacer: {
    width: 42,
  },
  scrollContent: {
    width: '100%',
    maxWidth: 860,
    alignSelf: 'center',
    paddingTop: 16,
    paddingHorizontal: 16,
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  categoryCardWrapper: {
    width: '48%',
    marginBottom: 12,
  },
  categoryCardTouchable: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    position: 'relative',
  },
  categoryIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  categoryTextContainer: {
    flex: 1,
  },
  categoryTitle: {
    fontSize: moderateScale(14),
    fontWeight: '700',
    color: '#1E293B',
  },
  categorySubtitle: {
    fontSize: moderateScale(11),
    color: '#64748B',
    marginTop: 2,
  },
  activeIndicator: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contentContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    marginBottom: 20,
  },
  contentGradient: {
    padding: 0,
  },
  contentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
    flexWrap: 'wrap',
  },
  contentEmoji: {
    fontSize: moderateScale(26),
    marginRight: 10,
  },
  contentTitle: {
    fontSize: moderateScale(18),
    fontWeight: '800',
    color: '#0F172A',
  },
  progressRow: {
    alignItems: 'center',
    marginBottom: 8,
  },
  progressText: {
    color: '#059669',
    fontSize: moderateScale(13),
    fontWeight: '800',
  },
  taskLabel: {
    color: '#334155',
    fontSize: moderateScale(13),
    fontWeight: '700',
    marginBottom: 8,
  },
  taskScroll: {
    marginBottom: 14,
  },
  taskChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  taskChipActive: {
    backgroundColor: '#FDF2F8',
    borderColor: '#DB2777',
  },
  taskChipDone: {
    borderColor: '#10B981',
  },
  taskChipEmoji: {
    fontSize: 16,
    marginRight: 5,
  },
  taskChipText: {
    color: '#334155',
    fontSize: moderateScale(12),
    fontWeight: '700',
  },
  taskTipBox: {
    backgroundColor: '#FDF2F8',
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#DB2777',
  },
  taskTipTitle: {
    color: '#9D174D',
    fontSize: moderateScale(13),
    fontWeight: '800',
    marginBottom: 3,
  },
  taskTipText: {
    color: '#64748B',
    fontSize: moderateScale(12),
    lineHeight: 18,
  },
  traceProgressWrap: {
    marginBottom: 12,
  },
  traceProgressBg: {
    height: 8,
    backgroundColor: '#F1F5F9',
    borderRadius: 4,
    overflow: 'hidden',
  },
  traceProgressFill: {
    height: '100%',
    backgroundColor: '#DB2777',
    borderRadius: 4,
  },
  traceProgressText: {
    color: '#64748B',
    fontSize: moderateScale(11),
    textAlign: 'center',
    marginTop: 4,
    fontWeight: '700',
  },
  canvasContainer: {
    width: '100%',
    height: CANVAS_HEIGHT,
    backgroundColor: '#0F172A',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#CBD5E1',
  },
  canvasSvg: {
    width: '100%',
    height: CANVAS_HEIGHT,
  },
  colorPaletteSection: {
    marginTop: 14,
    marginBottom: 10,
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  paletteHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  paletteTitle: {
    color: '#1E293B',
    fontSize: moderateScale(13),
    fontWeight: '800',
  },
  activeColorIndicator: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: '#CBD5E1',
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeColorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
  },
  colorPalette: {
    flexDirection: 'row',
  },
  colorPaletteContent: {
    paddingVertical: 2,
    paddingHorizontal: 2,
  },
  colorOption: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginRight: 10,
    borderWidth: 2,
    borderColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
  },
  colorOptionSelected: {
    borderColor: '#0F172A',
    borderWidth: 3,
    transform: [{ scale: 1.1 }],
  },
  brushControlSection: {
    marginTop: 6,
    marginBottom: 12,
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  brushSectionLabel: {
    color: '#334155',
    fontSize: moderateScale(12),
    fontWeight: '800',
    marginBottom: 8,
  },
  brushPresetsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  brushPresetBtn: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginRight: 8,
    marginBottom: 4,
  },
  brushPresetBtnActive: {
    backgroundColor: '#FDF2F8',
    borderColor: '#DB2777',
  },
  brushPresetText: {
    color: '#475569',
    fontSize: moderateScale(11),
    fontWeight: '600',
  },
  brushPresetTextActive: {
    color: '#BE185D',
    fontWeight: '800',
  },
  brushSizeAdjustRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 'auto',
  },
  brushSizeBtn: {
    backgroundColor: '#FFFFFF',
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  brushPreview: {
    marginHorizontal: 8,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 6,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    elevation: 1,
  },
  actionBtnText: {
    color: '#475569',
    fontSize: moderateScale(13),
    marginLeft: 6,
    fontWeight: '700',
  },
  iDrewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#10B981',
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 14,
  },
  iDrewButtonDisabled: {
    backgroundColor: '#94A3B8',
  },
  iDrewButtonText: {
    color: '#FFFFFF',
    fontSize: moderateScale(15),
    fontWeight: '800',
    marginLeft: 8,
  },
  completedBox: {
    marginTop: 14,
    backgroundColor: '#F0FDF4',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#DCFCE7',
  },
  completedTitle: {
    color: '#15803D',
    fontSize: moderateScale(14),
    fontWeight: '800',
    marginBottom: 8,
  },
  completedGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  completedChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    marginRight: 6,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  completedEmoji: {
    fontSize: 14,
    marginRight: 4,
  },
  completedText: {
    color: '#166534',
    fontSize: moderateScale(12),
    fontWeight: '700',
  },
  colorCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
  },
  colorCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
  },
  colorEmoji: {
    fontSize: moderateScale(26),
    marginRight: 12,
  },
  colorInfo: {
    flex: 1,
  },
  colorName: {
    fontSize: moderateScale(15),
    fontWeight: '700',
    color: '#1E293B',
  },
  colorList: {
    fontSize: moderateScale(12),
    color: '#64748B',
    marginTop: 2,
  },
  colorDetail: {
    padding: 12,
    backgroundColor: '#FFFBEB',
    borderTopWidth: 1,
    borderColor: '#FDE68A',
  },
  colorFunFact: {
    fontSize: moderateScale(13),
    color: '#B45309',
    fontWeight: '600',
  },
  colorWheel: {
    marginTop: 12,
    padding: 16,
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  colorWheelTitle: {
    fontSize: moderateScale(15),
    fontWeight: '800',
    color: '#1E293B',
    marginBottom: 10,
  },
  colorWheelCircle: {
    padding: 12,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
  },
  colorWheelText: {
    fontSize: moderateScale(28),
    letterSpacing: 10,
  },
  colorWheelSubtext: {
    fontSize: moderateScale(12),
    color: '#64748B',
    marginTop: 6,
    fontWeight: '600',
  },
  craftCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
  },
  craftCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
  },
  craftEmoji: {
    fontSize: moderateScale(26),
    marginRight: 12,
  },
  craftInfo: {
    flex: 1,
  },
  craftName: {
    fontSize: moderateScale(15),
    fontWeight: '700',
    color: '#1E293B',
  },
  craftDifficulty: {
    fontSize: moderateScale(12),
    color: '#64748B',
    marginTop: 2,
  },
  difficultyEasy: {
    backgroundColor: '#DCFCE7',
    color: '#15803D',
  },
  difficultyMedium: {
    backgroundColor: '#FEF3C7',
    color: '#B45309',
  },
  difficultyHard: {
    backgroundColor: '#FEE2E2',
    color: '#B91C1C',
  },
  craftDetail: {
    padding: 12,
    backgroundColor: '#FFFBEB',
    borderTopWidth: 1,
    borderColor: '#FDE68A',
  },
  craftFunFact: {
    fontSize: moderateScale(13),
    color: '#B45309',
    fontWeight: '600',
  },
  styleCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
  },
  styleCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
  },
  styleEmoji: {
    fontSize: moderateScale(26),
    marginRight: 12,
  },
  styleInfo: {
    flex: 1,
  },
  styleName: {
    fontSize: moderateScale(15),
    fontWeight: '700',
    color: '#1E293B',
  },
  styleDescription: {
    fontSize: moderateScale(12),
    color: '#64748B',
    marginTop: 2,
  },
  styleDetail: {
    padding: 12,
    backgroundColor: '#FFFBEB',
    borderTopWidth: 1,
    borderColor: '#FDE68A',
  },
  styleFunFact: {
    fontSize: moderateScale(13),
    color: '#B45309',
    fontWeight: '600',
  },
  patternGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  patternItem: {
    width: '48%',
    backgroundColor: '#F8FAFC',
    padding: 14,
    borderRadius: 14,
    marginBottom: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  patternEmoji: {
    fontSize: moderateScale(26),
    marginBottom: 4,
  },
  patternName: {
    fontSize: moderateScale(14),
    fontWeight: '700',
    color: '#1E293B',
  },
  patternDetail: {
    marginTop: 8,
    alignItems: 'center',
  },
  patternDescription: {
    fontSize: moderateScale(11),
    color: '#64748B',
    textAlign: 'center',
  },
  patternFunFact: {
    fontSize: moderateScale(11),
    color: '#B45309',
    marginTop: 4,
    textAlign: 'center',
    fontWeight: '600',
  },
  welcomeContainer: {
    marginTop: 8,
    marginBottom: 20,
  },
  welcomeCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 30,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
  },
  welcomeEmoji: {
    fontSize: moderateScale(48),
    marginBottom: 10,
  },
  welcomeTitle: {
    fontSize: moderateScale(18),
    fontWeight: '800',
    color: '#0F172A',
  },
  welcomeSubtitle: {
    fontSize: moderateScale(13),
    color: '#64748B',
    marginTop: 4,
    textAlign: 'center',
  },
  drawingRequiredBar: {
    marginHorizontal: 16,
    marginVertical: 14,
  },
  drawingRequiredTouch: {
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  drawingRequiredGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(251, 191, 36, 0.45)',
    borderRadius: 16,
  },
  drawingRequiredIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(251, 191, 36, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 1,
    borderColor: '#FBBF24',
  },
  drawingRequiredContent: {
    flex: 1,
  },
  drawingRequiredTitle: {
    color: '#FBBF24',
    fontSize: moderateScale(13.5),
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  drawingRequiredSub: {
    color: '#E2E8F0',
    fontSize: moderateScale(11.5),
    fontWeight: '600',
    marginTop: 2,
  },
  drawingLockPill: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(251, 191, 36, 0.5)',
    marginLeft: 8,
  },
  nextPromptCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 10,
    borderWidth: 1.5,
    borderColor: '#FDE047',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  nextPromptTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  nextPromptBadge: {
    backgroundColor: '#FEF08A',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  nextPromptBadgeText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#854D0E',
    letterSpacing: 0.5,
  },
  nextPromptCountText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#059669',
  },
  nextPromptMainTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: '#1E293B',
    marginTop: 2,
  },
  nextPromptTipText: {
    fontSize: 12,
    color: '#475569',
    fontWeight: '600',
    marginTop: 2,
  },
  transitionToast: {
    backgroundColor: '#10B981',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 4,
  },
  toastEmoji: {
    fontSize: 24,
    marginRight: 10,
  },
  toastTextCol: {
    flex: 1,
  },
  toastTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  toastSubtitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#ECFDF5',
    marginTop: 1,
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

export default Class2ArtScreen;