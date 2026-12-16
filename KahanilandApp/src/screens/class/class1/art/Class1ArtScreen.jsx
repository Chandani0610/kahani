import AsyncStorage from '@react-native-async-storage/async-storage';
import classProgressService from '../../../../services/classProgressService';
import sessionService from '../../../../services/sessionService';
import safeStorage from '../../../../utils/storage';
import SoundHelper from '../../../../utils/SoundHelper';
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
import Svg, { Path, Circle, Defs, ClipPath, G } from 'react-native-svg';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useScreenInsets } from '../../../../hooks/useScreenInsets';
import { moderateScale } from '../../../../utils/responsive';

const { width } = Dimensions.get('window');

const CANVAS_WIDTH = width - 40;
const CANVAS_HEIGHT = 280;
const DOTS_PER_SHAPE = 90;
const HIT_RADIUS = 26;
const MAX_POINT_GAP = 5;

// Ray-casting algorithm to test if a point is strictly inside the closed polygon
const isPointInPolygon = (x, y, polygon) => {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].x;
    const yi = polygon[i].y;
    const xj = polygon[j].x;
    const yj = polygon[j].y;
    const intersect = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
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

const CLASS_KEY = 'class1';

const Class1ArtScreen = ({ navigation, route }) => {
  const { statusBarHeight, bottom: bottomInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const [selectedCategory, setSelectedCategory] = useState(route?.params?.topicId || null);
  const [completedTopics, setCompletedTopics] = useState([]);
  const [expandedItem, setExpandedItem] = useState(null);

  // Hardware back button support: when inside an activity page, return to main headings overview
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
        title: `Class 1 Art Completed`,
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
        `Congratulations! You have completed all ${drawingIdeas.length} drawings in Class 1 Art! Wonderful artist! 🎨✨`,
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
    {
      id: 'drawing',
      name: 'Drawing & Coloring',
      hindiName: 'चित्रकला व रंग',
      icon: 'brush',
      emoji: '🎨',
      color: '#EC4899',
      gradient: ['#EC4899', '#DB2777'],
      description: 'Interactive canvas with dots tracing, smooth Bézier coloring and auto-advance.',
      highlight: '10 Guided Sketches • Smooth Brushes • Auto-Save in Progress',
    },
    {
      id: 'colors',
      name: 'Colors Explorer',
      hindiName: 'रंगों की दुनिया',
      icon: 'palette',
      emoji: '🌈',
      color: '#8B5CF6',
      gradient: ['#8B5CF6', '#7C3AED'],
      description: 'Learn primary and secondary colors with real-world examples and facts.',
      highlight: 'Vibrant Color Palette • Color Meanings • Audio Guide',
    },
    {
      id: 'crafts',
      name: 'Fun Crafts',
      hindiName: 'कागज़ की कला',
      icon: 'handyman',
      emoji: '✂️',
      color: '#10B981',
      gradient: ['#10B981', '#059669'],
      description: 'Step-by-step paper folding, origami boats and easy craft activities.',
      highlight: 'Paper Crafts • Origami Boat • Creative Hands',
    },
    {
      id: 'shapes',
      name: 'Art Shapes',
      hindiName: 'आकृतियों से चित्र',
      icon: 'star',
      emoji: '📐',
      color: '#F59E0B',
      gradient: ['#F59E0B', '#D97706'],
      description: 'Turn circles, triangles and squares into smiling animals, houses and trees.',
      highlight: 'Geometric Art • Creative Figures • Shape Drawing',
    },
  ];

  // Helper to interpolate smoothly along a closed polygon array
  const polygonPathFn = (pts) => (t) => {
    const segs = pts.length - 1;
    const seg = Math.min(Math.floor(t * segs), segs - 1);
    const frac = (t * segs) - seg;
    const p1 = pts[seg];
    const p2 = pts[seg + 1];
    return {
      x: p1.x + (p2.x - p1.x) * frac,
      y: p1.y + (p2.y - p1.y) * frac,
    };
  };

  // ============ CLASS 1 SHAPE SILHOUETTES (Smooth Watertight Closed Polygons) ============
  const applePts = [
    { x: 0.50, y: 0.26 },
    { x: 0.42, y: 0.22 },
    { x: 0.32, y: 0.23 },
    { x: 0.22, y: 0.32 },
    { x: 0.18, y: 0.46 },
    { x: 0.20, y: 0.62 },
    { x: 0.27, y: 0.74 },
    { x: 0.38, y: 0.82 },
    { x: 0.46, y: 0.83 },
    { x: 0.50, y: 0.78 },
    { x: 0.54, y: 0.83 },
    { x: 0.62, y: 0.82 },
    { x: 0.73, y: 0.74 },
    { x: 0.80, y: 0.62 },
    { x: 0.82, y: 0.46 },
    { x: 0.78, y: 0.32 },
    { x: 0.68, y: 0.23 },
    { x: 0.58, y: 0.22 },
    { x: 0.50, y: 0.26 },
  ];

  const starPts = [
    { x: 0.50, y: 0.16 }, // Top point
    { x: 0.59, y: 0.35 },
    { x: 0.82, y: 0.38 }, // Right-top point
    { x: 0.65, y: 0.54 },
    { x: 0.70, y: 0.78 }, // Right-bottom point
    { x: 0.50, y: 0.66 }, // Bottom notch
    { x: 0.30, y: 0.78 }, // Left-bottom point
    { x: 0.35, y: 0.54 },
    { x: 0.18, y: 0.38 }, // Left-top point
    { x: 0.41, y: 0.35 },
    { x: 0.50, y: 0.16 }, // Back to top
  ];

  const carPts = [
    { x: 0.34, y: 0.28 }, // Roof front
    { x: 0.60, y: 0.28 }, // Roof rear
    { x: 0.72, y: 0.46 }, // Rear window
    { x: 0.86, y: 0.50 }, // Trunk
    { x: 0.88, y: 0.66 }, // Rear bumper
    { x: 0.84, y: 0.76 }, // Rear base
    { x: 0.76, y: 0.76 }, // Rear wheel right
    { x: 0.72, y: 0.64 }, // Rear wheel arch
    { x: 0.64, y: 0.76 }, // Rear wheel left
    { x: 0.38, y: 0.76 }, // Underside
    { x: 0.34, y: 0.64 }, // Front wheel arch
    { x: 0.26, y: 0.76 }, // Front wheel left
    { x: 0.16, y: 0.76 }, // Front base
    { x: 0.12, y: 0.66 }, // Front bumper
    { x: 0.14, y: 0.50 }, // Hood
    { x: 0.26, y: 0.48 }, // Windshield base
    { x: 0.34, y: 0.28 }, // Roof front
  ];

  const icecreamPts = [
    { x: 0.50, y: 0.15 }, // Scoop swirl top
    { x: 0.60, y: 0.18 },
    { x: 0.68, y: 0.26 }, // Scoop right
    { x: 0.72, y: 0.38 },
    { x: 0.70, y: 0.50 }, // Scoop bottom right
    { x: 0.66, y: 0.54 }, // Cone right edge
    { x: 0.53, y: 0.84 },
    { x: 0.50, y: 0.88 }, // Cone bottom tip
    { x: 0.47, y: 0.84 },
    { x: 0.34, y: 0.54 }, // Cone left edge
    { x: 0.30, y: 0.50 }, // Scoop bottom left
    { x: 0.28, y: 0.38 },
    { x: 0.32, y: 0.26 }, // Scoop left
    { x: 0.40, y: 0.18 },
    { x: 0.50, y: 0.15 }, // Back to top
  ];

  const fishPts = [
    { x: 0.18, y: 0.50 }, // Snout tip
    { x: 0.24, y: 0.38 }, // Head top
    { x: 0.36, y: 0.28 },
    { x: 0.48, y: 0.24 }, // Dorsal fin peak
    { x: 0.56, y: 0.30 },
    { x: 0.68, y: 0.42 }, // Tail wrist top
    { x: 0.84, y: 0.26 }, // Tail fin top
    { x: 0.76, y: 0.50 }, // Tail notch
    { x: 0.84, y: 0.74 }, // Tail fin bottom
    { x: 0.68, y: 0.58 }, // Tail wrist bottom
    { x: 0.56, y: 0.70 },
    { x: 0.46, y: 0.74 }, // Ventral fin peak
    { x: 0.34, y: 0.68 },
    { x: 0.24, y: 0.60 }, // Head bottom
    { x: 0.18, y: 0.50 }, // Snout tip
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
    { x: 0.50, y: 0.14 }, // Top petal apex
  ];

  const moonPts = [
    { x: 0.46, y: 0.16 }, // Top horn
    { x: 0.58, y: 0.20 },
    { x: 0.70, y: 0.30 },
    { x: 0.78, y: 0.45 }, // Outer right
    { x: 0.78, y: 0.55 },
    { x: 0.70, y: 0.70 },
    { x: 0.58, y: 0.80 },
    { x: 0.46, y: 0.84 }, // Bottom horn
    { x: 0.50, y: 0.74 },
    { x: 0.54, y: 0.62 }, // Inner crescent
    { x: 0.54, y: 0.38 },
    { x: 0.50, y: 0.26 },
    { x: 0.46, y: 0.16 }, // Top horn
  ];

  const boatPts = [
    { x: 0.48, y: 0.16 }, // Top of sail
    { x: 0.72, y: 0.52 }, // Sail bottom right
    { x: 0.50, y: 0.52 }, // Mast base right
    { x: 0.84, y: 0.56 }, // Hull top right
    { x: 0.72, y: 0.82 }, // Hull bottom right
    { x: 0.28, y: 0.82 }, // Hull bottom left
    { x: 0.16, y: 0.56 }, // Hull top left
    { x: 0.46, y: 0.52 }, // Mast base left
    { x: 0.46, y: 0.18 }, // Mast top left
    { x: 0.48, y: 0.16 }, // Sail top
  ];

  const mushroomPts = [
    { x: 0.50, y: 0.16 }, // Cap top
    { x: 0.64, y: 0.20 },
    { x: 0.78, y: 0.30 },
    { x: 0.84, y: 0.44 }, // Cap overhang right
    { x: 0.72, y: 0.50 }, // Cap bottom right
    { x: 0.62, y: 0.50 }, // Stem top right
    { x: 0.60, y: 0.82 }, // Stem bottom right
    { x: 0.40, y: 0.82 }, // Stem bottom left
    { x: 0.38, y: 0.50 }, // Stem top left
    { x: 0.28, y: 0.50 }, // Cap bottom left
    { x: 0.16, y: 0.44 }, // Cap overhang left
    { x: 0.22, y: 0.30 },
    { x: 0.36, y: 0.20 },
    { x: 0.50, y: 0.16 }, // Cap top
  ];

  const balloonPts = [
    { x: 0.50, y: 0.18 }, // Balloon top
    { x: 0.64, y: 0.22 },
    { x: 0.74, y: 0.34 },
    { x: 0.74, y: 0.50 }, // Mid right
    { x: 0.66, y: 0.64 },
    { x: 0.54, y: 0.74 },
    { x: 0.56, y: 0.78 }, // Knot right
    { x: 0.50, y: 0.76 },
    { x: 0.44, y: 0.78 }, // Knot left
    { x: 0.46, y: 0.74 },
    { x: 0.34, y: 0.64 },
    { x: 0.26, y: 0.50 }, // Mid left
    { x: 0.26, y: 0.34 },
    { x: 0.36, y: 0.22 },
    { x: 0.50, y: 0.18 }, // Balloon top
  ];

  const shapeDefs = {
    apple: polygonPathFn(applePts),
    star: polygonPathFn(starPts),
    car: polygonPathFn(carPts),
    icecream: polygonPathFn(icecreamPts),
    fish: polygonPathFn(fishPts),
    flower: polygonPathFn(flowerPts),
    moon: polygonPathFn(moonPts),
    boat: polygonPathFn(boatPts),
    mushroom: polygonPathFn(mushroomPts),
    balloon: polygonPathFn(balloonPts),
  };

  const drawingIdeas = [
    { id: 'apple', name: 'Apple', emoji: '🍎', tip: 'Color inside the juicy red apple!' },
    { id: 'star', name: 'Star', emoji: '⭐', tip: 'Color inside the shiny golden star!' },
    { id: 'car', name: 'Car', emoji: '🚗', tip: 'Color inside the cute toy car!' },
    { id: 'icecream', name: 'Ice Cream', emoji: '🍦', tip: 'Color inside the sweet ice cream cone!' },
    { id: 'fish', name: 'Fish', emoji: '🐟', tip: 'Color inside the friendly swimming fish!' },
    { id: 'flower', name: 'Flower', emoji: '🌸', tip: 'Color inside the blooming petals!' },
    { id: 'moon', name: 'Moon', emoji: '🌙', tip: 'Color inside the glowing crescent moon!' },
    { id: 'boat', name: 'Boat', emoji: '⛵', tip: 'Color inside the floating sailboat!' },
    { id: 'mushroom', name: 'Mushroom', emoji: '🍄', tip: 'Color inside the cute forest mushroom!' },
    { id: 'balloon', name: 'Balloon', emoji: '🎈', tip: 'Color inside the celebration balloon!' },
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

  const colorData = [
    { name: 'Red', color: '#FF4757', emoji: '🔴', fact: 'Apples, strawberries and roses are red!' },
    { name: 'Blue', color: '#1E90FF', emoji: '🔵', fact: 'The sky and deep ocean look blue!' },
    { name: 'Green', color: '#2ED573', emoji: '🟢', fact: 'Leaves and grass are natural green!' },
    { name: 'Yellow', color: '#FFD32A', emoji: '🟡', fact: 'The bright sun and ripe bananas are yellow!' },
    { name: 'Orange', color: '#FFA502', emoji: '🟠', fact: 'Oranges and carrots are orange!' },
    { name: 'Purple', color: '#9B59B6', emoji: '🟣', fact: 'Grapes and lavender flowers are purple!' },
  ];

  const craftIdeas = [
    { name: 'Paper Folding (Origami)', emoji: '📄', tip: 'Fold a square paper in half to make simple shapes!' },
    { name: 'Paper Boat', emoji: '⛵', tip: 'Make neat creases so your paper boat floats!' },
    { name: 'Paper Cutting', emoji: '✂️', tip: 'Fold paper and cut round shapes for snowflakes!' },
    { name: 'Greeting Card', emoji: '💌', tip: 'Fold card paper and draw sweet flowers inside!' },
  ];

  const shapeData = [
    { name: 'Circle', emoji: '⚪', desc: 'Round like a coin or clock' },
    { name: 'Square', emoji: '⬛', desc: 'Four equal sides like a dice' },
    { name: 'Triangle', emoji: '🔺', desc: 'Three sharp corners like a slice of pizza' },
    { name: 'Star', emoji: '⭐', desc: 'Five twinkling points in the sky' },
  ];



  useEffect(() => {
    let isMounted = true;
    classProgressService.getCompletedTopics('class1', 'art').then((cats) => {
      if (isMounted && Array.isArray(cats)) setCompletedTopics(cats);
    });
    return () => { isMounted = false; };
  }, []);

  const isTopicLocked = (index, catId) => {
    if (index === 0) return false;
    const tid = String(catId);
    if (completedTopics.includes(tid)) return false;
    const prevCat = categories[index - 1];
    if (!prevCat) return false;
    return !completedTopics.includes(String(prevCat.id));
  };
  const TopicCard = ({ category, index }) => {
    const isSelected = selectedCategory === category.id;
    const locked = isTopicLocked(index, category.id);
    const isDone = completedTopics.includes(String(category.id));
    return (
      <TouchableOpacity
        key={category.id}
        activeOpacity={0.8}
        style={[
          styles.categoryCard,
          isSelected && styles.selectedCategoryCard,
          isSelected && { borderColor: category.color },
          locked && { opacity: 0.6, backgroundColor: '#F1F5F9' },
        ]}
        onPress={() => {
          if (locked) {
            Vibration.vibrate([0, 50, 50, 50]);
            const prevName = categories[index - 1]?.name || 'previous topic';
            Alert.alert(
              'Topic Locked 🔒',
              `Please complete "${prevName}" first to unlock this topic!`,
              [{ text: 'OK' }]
            );
            return;
          }
          Vibration.vibrate(8);
          setSelectedCategory(category.id);
          setExpandedItem(null);
          if (category.id === 'drawing') {
            if (!selectedTask && drawingIdeas.length > 0) {
              startTask(drawingIdeas[0]);
            }
          }
        }}
      >
        <View style={[styles.categoryIconCircle, { backgroundColor: isSelected ? category.color : `${category.color}15` }]}>
          <Icon name={locked ? 'lock' : category.icon} size={24} color={isSelected ? '#fff' : (locked ? '#64748B' : category.color)} />
        </View>
        <Text style={[styles.categoryName, isSelected && { color: category.color, fontWeight: '800' }]}>
          {category.name} {locked ? '🔒' : (isDone ? '✅' : '')}
        </Text>
      </TouchableOpacity>
    );
  };

  const sketchPathD = selectedTask ? getSketchPathD(dots) : '';
  const clipId = `sketchClip1_${selectedTask ? selectedTask.id : 'default'}`;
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
          <Text style={styles.contentEmoji}>✏️</Text>
          <Text style={styles.contentTitle}>Class 1 Coloring & Drawing</Text>
        </View>

        <View style={styles.progressRow}>
          <Text style={styles.progressText}>
            ✅ Completed: {completedTasks.length} / {drawingIdeas.length}
          </Text>
        </View>

        <Text style={styles.taskLabel}>👇 Choose a Sketch to Color:</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.taskScroll}>
        <SubjectProgressBanner classKey="class1" subjectKey="art" subjectName="Art & Craft" />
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
              {selectedTask.emoji} Color inside the {selectedTask.name}
            </Text>
            <Text style={styles.taskTipText}>💡 {selectedTask.tip} (Color stays inside the sketch! ✨)</Text>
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
                ? '🎉 100% Inside Colored! Ready to Save Artwork!'
                : `🎨 Color Inside: ${displayPercent}% (अंदर पूरा रंग भरें!)`}
            </Text>
          </View>
        )}

        {/* Canvas - Rendered using Svg with ClipPath so color strictly stays inside sketch */}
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

            {sketchPathD ? (
              <Path
                d={sketchPathD}
                fill="rgba(255, 255, 255, 0.08)"
                stroke="#FFEAA7"
                strokeWidth={2}
                strokeDasharray="5,4"
              />
            ) : null}

            {/* Drawn strokes strictly clipped inside sketch */}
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

            {/* 1. Apple: Stem & Green Leaf */}
            {selectedTask?.id === 'apple' && (
              <G>
                <Path
                  d={`M ${CANVAS_WIDTH * 0.50} ${CANVAS_HEIGHT * 0.26} Q ${CANVAS_WIDTH * 0.52} ${CANVAS_HEIGHT * 0.16}, ${CANVAS_WIDTH * 0.56} ${CANVAS_HEIGHT * 0.13}`}
                  stroke="#8B4513"
                  strokeWidth={4.5}
                  strokeLinecap="round"
                  fill="none"
                />
                <Path
                  d={`M ${CANVAS_WIDTH * 0.53} ${CANVAS_HEIGHT * 0.18} Q ${CANVAS_WIDTH * 0.63} ${CANVAS_HEIGHT * 0.13}, ${CANVAS_WIDTH * 0.68} ${CANVAS_HEIGHT * 0.18} Q ${CANVAS_WIDTH * 0.61} ${CANVAS_HEIGHT * 0.22}, ${CANVAS_WIDTH * 0.53} ${CANVAS_HEIGHT * 0.18}`}
                  stroke="#2ED573"
                  strokeWidth={1.5}
                  fill="#2ED573"
                />
              </G>
            )}

            {/* 2. Star: Cute Eyes & Smile in Center */}
            {selectedTask?.id === 'star' && (
              <G>
                <Circle cx={CANVAS_WIDTH * 0.45} cy={CANVAS_HEIGHT * 0.46} r={3.5} fill="#333" />
                <Circle cx={CANVAS_WIDTH * 0.55} cy={CANVAS_HEIGHT * 0.46} r={3.5} fill="#333" />
                <Path
                  d={`M ${CANVAS_WIDTH * 0.44} ${CANVAS_HEIGHT * 0.54} Q ${CANVAS_WIDTH * 0.50} ${CANVAS_HEIGHT * 0.60}, ${CANVAS_WIDTH * 0.56} ${CANVAS_HEIGHT * 0.54}`}
                  stroke="#333"
                  strokeWidth={2}
                  strokeLinecap="round"
                  fill="none"
                />
              </G>
            )}

            {/* 3. Car: Wheels, Hubcaps & Window Line */}
            {selectedTask?.id === 'car' && (
              <G>
                <Circle cx={CANVAS_WIDTH * 0.30} cy={CANVAS_HEIGHT * 0.74} r={12} fill="#2C3A47" />
                <Circle cx={CANVAS_WIDTH * 0.30} cy={CANVAS_HEIGHT * 0.74} r={5.5} fill="#D2DAE2" />
                <Circle cx={CANVAS_WIDTH * 0.70} cy={CANVAS_HEIGHT * 0.74} r={12} fill="#2C3A47" />
                <Circle cx={CANVAS_WIDTH * 0.70} cy={CANVAS_HEIGHT * 0.74} r={5.5} fill="#D2DAE2" />
                <Path
                  d={`M ${CANVAS_WIDTH * 0.48} ${CANVAS_HEIGHT * 0.28} L ${CANVAS_WIDTH * 0.48} ${CANVAS_HEIGHT * 0.48}`}
                  stroke="rgba(255, 255, 255, 0.6)"
                  strokeWidth={2}
                />
                <Circle cx={CANVAS_WIDTH * 0.15} cy={CANVAS_HEIGHT * 0.56} r={4} fill="#FFD32A" />
              </G>
            )}

            {/* 4. Ice Cream: Waffle Cone Grids & Top Cherry */}
            {selectedTask?.id === 'icecream' && (
              <G>
                <Path
                  d={`M ${CANVAS_WIDTH * 0.38} ${CANVAS_HEIGHT * 0.60} L ${CANVAS_WIDTH * 0.56} ${CANVAS_HEIGHT * 0.76} M ${CANVAS_WIDTH * 0.44} ${CANVAS_HEIGHT * 0.56} L ${CANVAS_WIDTH * 0.53} ${CANVAS_HEIGHT * 0.84} M ${CANVAS_WIDTH * 0.62} ${CANVAS_HEIGHT * 0.60} L ${CANVAS_WIDTH * 0.44} ${CANVAS_HEIGHT * 0.76} M ${CANVAS_WIDTH * 0.56} ${CANVAS_HEIGHT * 0.56} L ${CANVAS_WIDTH * 0.47} ${CANVAS_HEIGHT * 0.84}`}
                  stroke="rgba(139, 69, 19, 0.4)"
                  strokeWidth={1.5}
                />
                <Circle cx={CANVAS_WIDTH * 0.50} cy={CANVAS_HEIGHT * 0.13} r={7} fill="#FF4757" />
                <Path
                  d={`M ${CANVAS_WIDTH * 0.50} ${CANVAS_HEIGHT * 0.10} Q ${CANVAS_WIDTH * 0.54} ${CANVAS_HEIGHT * 0.06}, ${CANVAS_WIDTH * 0.58} ${CANVAS_HEIGHT * 0.08}`}
                  stroke="#8B4513"
                  strokeWidth={2}
                  strokeLinecap="round"
                  fill="none"
                />
              </G>
            )}

            {/* 5. Fish: Eye, Smile & Gill */}
            {selectedTask?.id === 'fish' && (
              <G>
                <Circle cx={CANVAS_WIDTH * 0.28} cy={CANVAS_HEIGHT * 0.44} r={5} fill="#fff" />
                <Circle cx={CANVAS_WIDTH * 0.28} cy={CANVAS_HEIGHT * 0.44} r={2.5} fill="#111" />
                <Path
                  d={`M ${CANVAS_WIDTH * 0.22} ${CANVAS_HEIGHT * 0.52} Q ${CANVAS_WIDTH * 0.24} ${CANVAS_HEIGHT * 0.56}, ${CANVAS_WIDTH * 0.27} ${CANVAS_HEIGHT * 0.54}`}
                  stroke="#2C3A47"
                  strokeWidth={2}
                  strokeLinecap="round"
                  fill="none"
                />
                <Path
                  d={`M ${CANVAS_WIDTH * 0.38} ${CANVAS_HEIGHT * 0.36} Q ${CANVAS_WIDTH * 0.42} ${CANVAS_HEIGHT * 0.50}, ${CANVAS_WIDTH * 0.38} ${CANVAS_HEIGHT * 0.64}`}
                  stroke="rgba(255, 255, 255, 0.5)"
                  strokeWidth={2}
                  fill="none"
                />
              </G>
            )}

            {/* 6. Flower: Yellow Center Disc & Smile */}
            {selectedTask?.id === 'flower' && (
              <G>
                <Circle cx={CANVAS_WIDTH * 0.50} cy={CANVAS_HEIGHT * 0.48} r={17} fill="#FFD32A" stroke="#FFA502" strokeWidth={2} />
                <Circle cx={CANVAS_WIDTH * 0.46} cy={CANVAS_HEIGHT * 0.46} r={2} fill="#333" />
                <Circle cx={CANVAS_WIDTH * 0.54} cy={CANVAS_HEIGHT * 0.46} r={2} fill="#333" />
                <Path
                  d={`M ${CANVAS_WIDTH * 0.46} ${CANVAS_HEIGHT * 0.51} Q ${CANVAS_WIDTH * 0.50} ${CANVAS_HEIGHT * 0.55}, ${CANVAS_WIDTH * 0.54} ${CANVAS_HEIGHT * 0.51}`}
                  stroke="#333"
                  strokeWidth={1.5}
                  strokeLinecap="round"
                  fill="none"
                />
              </G>
            )}

            {/* 7. Moon: Sleepy Eye & Night Star */}
            {selectedTask?.id === 'moon' && (
              <G>
                <Path
                  d={`M ${CANVAS_WIDTH * 0.58} ${CANVAS_HEIGHT * 0.46} Q ${CANVAS_WIDTH * 0.63} ${CANVAS_HEIGHT * 0.50}, ${CANVAS_WIDTH * 0.68} ${CANVAS_HEIGHT * 0.46}`}
                  stroke="rgba(255, 255, 255, 0.6)"
                  strokeWidth={2}
                  strokeLinecap="round"
                  fill="none"
                />
                <Circle cx={CANVAS_WIDTH * 0.32} cy={CANVAS_HEIGHT * 0.32} r={3} fill="#FFEAA7" />
                <Circle cx={CANVAS_WIDTH * 0.26} cy={CANVAS_HEIGHT * 0.62} r={2.5} fill="#FFEAA7" />
              </G>
            )}

            {/* 8. Boat: Mast & Hull Accent */}
            {selectedTask?.id === 'boat' && (
              <G>
                <Path
                  d={`M ${CANVAS_WIDTH * 0.48} ${CANVAS_HEIGHT * 0.16} L ${CANVAS_WIDTH * 0.48} ${CANVAS_HEIGHT * 0.56}`}
                  stroke="#8B4513"
                  strokeWidth={3}
                  strokeLinecap="round"
                />
                <Path
                  d={`M ${CANVAS_WIDTH * 0.22} ${CANVAS_HEIGHT * 0.68} L ${CANVAS_WIDTH * 0.78} ${CANVAS_HEIGHT * 0.68}`}
                  stroke="rgba(255, 255, 255, 0.5)"
                  strokeWidth={2}
                />
              </G>
            )}

            {/* 9. Mushroom: White Polka Dots & Cap Divider */}
            {selectedTask?.id === 'mushroom' && (
              <G>
                <Circle cx={CANVAS_WIDTH * 0.50} cy={CANVAS_HEIGHT * 0.30} r={7} fill="rgba(255, 255, 255, 0.85)" />
                <Circle cx={CANVAS_WIDTH * 0.36} cy={CANVAS_HEIGHT * 0.36} r={6} fill="rgba(255, 255, 255, 0.85)" />
                <Circle cx={CANVAS_WIDTH * 0.64} cy={CANVAS_HEIGHT * 0.36} r={6} fill="rgba(255, 255, 255, 0.85)" />
                <Path
                  d={`M ${CANVAS_WIDTH * 0.28} ${CANVAS_HEIGHT * 0.50} L ${CANVAS_WIDTH * 0.72} ${CANVAS_HEIGHT * 0.50}`}
                  stroke="rgba(0, 0, 0, 0.2)"
                  strokeWidth={2}
                />
              </G>
            )}

            {/* 10. Balloon: Curvy Ribbon String & Reflection */}
            {selectedTask?.id === 'balloon' && (
              <G>
                <Path
                  d={`M ${CANVAS_WIDTH * 0.50} ${CANVAS_HEIGHT * 0.78} Q ${CANVAS_WIDTH * 0.55} ${CANVAS_HEIGHT * 0.84}, ${CANVAS_WIDTH * 0.47} ${CANVAS_HEIGHT * 0.90} Q ${CANVAS_WIDTH * 0.43} ${CANVAS_HEIGHT * 0.94}, ${CANVAS_WIDTH * 0.51} ${CANVAS_HEIGHT * 0.98}`}
                  stroke="#FFEAA7"
                  strokeWidth={2}
                  strokeLinecap="round"
                  fill="none"
                />
                <Path
                  d={`M ${CANVAS_WIDTH * 0.40} ${CANVAS_HEIGHT * 0.28} Q ${CANVAS_WIDTH * 0.44} ${CANVAS_HEIGHT * 0.24}, ${CANVAS_WIDTH * 0.48} ${CANVAS_HEIGHT * 0.24}`}
                  stroke="rgba(255, 255, 255, 0.6)"
                  strokeWidth={3}
                  strokeLinecap="round"
                  fill="none"
                />
              </G>
            )}

            {/* Sketch Outline on top so outline stays crisp and clear */}
            {sketchPathD ? (
              <Path
                d={sketchPathD}
                stroke="#FFEAA7"
                strokeWidth={3}
                strokeDasharray="6,4"
                fill="none"
              />
            ) : null}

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

        {/* Color Palette Section - Always visible right below canvas */}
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
                <Icon name="remove" size={18} color="#334155" />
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
                <Icon name="add" size={18} color="#334155" />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={styles.actionButtons}>
          <TouchableOpacity style={styles.actionBtn} onPress={undoLast}>
            <Icon name="undo" size={24} color="#475569" />
            <Text style={styles.actionBtnText}>Undo</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} onPress={clearCanvas}>
            <Icon name="delete" size={24} color="#EF4444" />
            <Text style={[styles.actionBtnText, { color: '#EF4444' }]}>Clear</Text>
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

  const renderColors = () => {
    const activeColorItem = colorData.find((_, idx) => expandedItem === `color_${idx}`) || colorData[0];
    return (
      <Animated.View style={[styles.contentContainer, { opacity: fadeAnim }]}>
        <LinearGradient
          colors={['rgba(255,255,255,0.08)', 'rgba(255,255,255,0.03)']}
          style={styles.contentGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.contentHeader}>
            <Text style={styles.contentEmoji}>🎨</Text>
            <View>
              <Text style={styles.contentTitle}>Learn Basic Colors</Text>
              <Text style={{ fontSize: moderateScale(12), color: '#64748B', marginTop: 2 }}>Tap any color to view details & facts</Text>
            </View>
          </View>

          {/* Hero Spotlight Color Card */}
          {activeColorItem && (
            <View style={[styles.colorSpotlightCard, { borderColor: `${activeColorItem.color}50` }]}>
              <View style={[styles.colorSpotlightCircle, { backgroundColor: activeColorItem.color }]}>
                <Text style={styles.colorSpotlightEmoji}>{activeColorItem.emoji}</Text>
              </View>
              <View style={styles.colorSpotlightBody}>
                <View style={styles.colorSpotlightBadgeRow}>
                  <Text style={[styles.colorSpotlightBadge, { color: activeColorItem.color }]}>Selected Color</Text>

                </View>
                <Text style={styles.colorSpotlightTitle}>{activeColorItem.name}</Text>
                <Text style={styles.colorSpotlightDesc}>{activeColorItem.fact}</Text>
              </View>
            </View>
          )}

          {colorData.map((item, index) => {
            const isSelected = expandedItem === `color_${index}`;
            return (
              <TouchableOpacity
                key={index}
                style={[
                  styles.colorCard,
                  isSelected && { borderColor: item.color, backgroundColor: `${item.color}0D`, transform: [{ scale: 1.01 }] },
                ]}
                activeOpacity={0.85}
                onPress={() => {
                  Vibration.vibrate(10);
                  setExpandedItem(expandedItem === `color_${index}` ? null : `color_${index}`);
                }}
              >
                <View style={styles.colorCardContent}>
                  <View style={[styles.colorCircleSmall, { backgroundColor: item.color }]}>
                    <Text style={styles.colorEmoji}>{item.emoji}</Text>
                  </View>
                  <View style={styles.colorInfo}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Text style={[styles.colorName, isSelected && { color: item.color }]}>{item.name}</Text>

                    </View>
                    <Text style={styles.colorList}>{item.fact}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
        </LinearGradient>
      </Animated.View>
    );
  };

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
          <View>
            <Text style={styles.contentTitle}>Simple Craft Ideas</Text>
            <Text style={{ fontSize: moderateScale(12), color: '#64748B', marginTop: 2 }}>Tap any craft to explore creative tips</Text>
          </View>
        </View>

        {craftIdeas.map((craft, index) => (
          <TouchableOpacity
            key={index}
            style={styles.craftCard}
            activeOpacity={0.85}
            onPress={() => {
              Vibration.vibrate(10);
            }}
          >
            <View style={styles.craftCardContent}>
              <Text style={styles.craftEmoji}>{craft.emoji}</Text>
              <View style={styles.craftInfo}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Text style={styles.craftName}>{craft.name}</Text>

                </View>
                <Text style={styles.craftDifficulty}>💡 {craft.tip}</Text>
              </View>
            </View>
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
          <View>
            <Text style={styles.contentTitle}>Shapes Around Us</Text>
            <Text style={{ fontSize: moderateScale(12), color: '#64748B', marginTop: 2 }}>Tap any shape to explore and learn</Text>
          </View>
        </View>

        {shapeData.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={styles.styleCard}
            activeOpacity={0.85}
            onPress={() => {
              Vibration.vibrate(10);
            }}
          >
            <View style={styles.styleCardContent}>
              <Text style={styles.styleEmoji}>{item.emoji}</Text>
              <View style={styles.styleInfo}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Text style={styles.styleName}>{item.name}</Text>

                </View>
                <Text style={styles.styleDescription}>{item.desc}</Text>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </LinearGradient>
    </Animated.View>
  );

  // ==============================================================
  // PAGE 1: MAIN ACTIVITIES OVERVIEW (When no activity is selected)
  // ==============================================================
  if (!selectedCategory) {
    return (
      <View style={styles.rootContainer}>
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
        {/* Cheerful Curved Gradient Header */}
        <ModernNurseryHeader
          title={"Creative Studio"}
          subtitle={"Drawing, Colors, Crafts & Magic Shapes!"}
          levelLabel="CLASS 1"
          onBack={() => {
                Vibration.vibrate(10);
                navigation.goBack();
              }}
          rightActions={<SubjectHeaderDoneButton
              classKey="class1"
              subjectKey="art"
              subjectName="Class 1 Art"
              onBeforeToggle={(willBeCompleted) => {
                if (willBeCompleted && completedTasks.length < drawingIdeas.length) {
                  Alert.alert(
                    'Art Incomplete 🎨',
                    `Please complete all drawings (${completedTasks.length}/${drawingIdeas.length} completed) before marking Art as done!`,
                    [{ text: 'Continue Drawing ✏️' }]
                  );
                  return false;
                }
                return true;
              }}
            />}
          stats={[
            { icon: '', label: '🎨 Creative Art' },
            { icon: '', label: '✏️ Fun Projects' },
            { icon: '⭐', label: 'Class 1' },
          ]}
        />

        <ScrollView
          style={styles.container}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max((bottomInset || 0) + 20, 40) }]}
          showsVerticalScrollIndicator={false}
        >
          <SubjectProgressBanner
            classKey="class1"
            subjectKey="art"
            subjectName="Art & Craft"
            totalTopics={categories.length}
            accentColor="#DB2777"
          />

          <View style={styles.menuIntroBanner}>
            <View style={styles.menuIntroEmojiCircle}>
              <Text style={styles.menuIntroEmoji}>🎨</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.menuIntroTitle}>Choose an Art Chapter</Text>
              <Text style={styles.menuIntroSub}>
                Tap any activity card below to open its dedicated creative studio!
              </Text>
            </View>
          </View>

          <View style={styles.headingsCardList}>
            {categories.map((cat, index) => {
              const locked = isTopicLocked(index, cat.id);
              const isDone = completedTopics.includes(String(cat.id));
              return (
                <TouchableOpacity
                  key={cat.id}
                  activeOpacity={0.88}
                  style={[
                    styles.mainHeadingCard,
                    { borderLeftColor: cat.color },
                    locked && styles.mainHeadingCardLocked,
                    isDone && styles.mainHeadingCardCompleted,
                  ]}
                  onPress={() => {
                    if (locked) {
                      Vibration.vibrate([0, 50, 50, 50]);
                      const prevCat = categories[index - 1];
                      Alert.alert(
                        'Activity Locked 🔒',
                        `Pehle "${prevCat?.name || 'Previous Activity'}" pura karein, fir yeh unlock hoga!`,
                        [{ text: 'OK' }]
                      );
                      return;
                    }
                    Vibration.vibrate(10);
                    setSelectedCategory(cat.id);
                    setExpandedItem(null);
                    if (cat.id === 'drawing') {
                      if (!selectedTask && drawingIdeas.length > 0) {
                        startTask(drawingIdeas[0]);
                      }
                    }
                  }}
                >
                  <View style={styles.headingCardTop}>
                    <View
                      style={[
                        styles.headingIconCircle,
                        {
                          backgroundColor: locked ? '#F1F5F9' : `${cat.color}15`,
                          borderColor: locked ? '#CBD5E1' : `${cat.color}35`,
                        },
                      ]}
                    >
                      <Text style={styles.headingEmoji}>{locked ? '🔒' : cat.emoji}</Text>
                    </View>
                    <View style={styles.headingTitleCol}>
                      <View style={styles.headingBadgeRow}>
                        <View
                          style={[
                            styles.chapterPill,
                            {
                              backgroundColor: locked ? '#F1F5F9' : `${cat.color}15`,
                              borderColor: locked ? '#CBD5E1' : `${cat.color}40`,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.chapterPillText,
                              { color: locked ? '#64748B' : cat.color },
                            ]}
                          >
                            ACTIVITY {index + 1}
                          </Text>
                        </View>
                        {isDone ? (
                          <View style={styles.completedPill}>
                            <Icon name="check-circle" size={13} color="#059669" />
                            <Text style={styles.completedPillText}>Completed</Text>
                          </View>
                        ) : locked ? (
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
                      <Text style={[styles.headingNameText, locked && { color: '#64748B' }]}>
                        {cat.name} {cat.hindiName ? `(${cat.hindiName})` : ''}
                      </Text>
                      <Text style={styles.headingDescText}>{cat.description}</Text>
                    </View>
                  </View>

                  <View style={styles.headingCardFooter}>
                    <View style={styles.headingHighlightRow}>
                      <Icon name={cat.icon || 'palette'} size={14} color={locked ? '#94A3B8' : cat.color} />
                      <Text style={styles.headingHighlightText} numberOfLines={1}>
                        {cat.highlight}
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.openPageBtn,
                        { backgroundColor: locked ? '#94A3B8' : cat.color },
                      ]}
                    >
                      <Text style={styles.openPageBtnText}>
                        {locked ? 'Locked 🔒' : 'Open Activity ➔'}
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

  // ==============================================================
  // PAGE 2: DEDICATED ART ACTIVITY DETAIL PAGE (when an activity is open)
  // ==============================================================
  const currentCategoryConfig = categories.find((c) => c.id === selectedCategory) || categories[0];
  const currentCategoryIndex = categories.findIndex((c) => c.id === selectedCategory);

  return (
    <View style={styles.rootContainer}>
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
      {/* Cheerful Curved Gradient Header */}
      <ModernNurseryHeader
          title={`${currentCategoryConfig?.name} (${currentCategoryConfig?.hindiName})`}
          subtitle={currentCategoryConfig?.description}
          levelLabel="CLASS 1"
          onBack={() => {
              Vibration.vibrate(10);
              setSelectedCategory(null);
            }}
          rightActions={<SubjectHeaderDoneButton
            classKey="class1"
            subjectKey="art"
            subjectName="Class 1 Art"
            onBeforeToggle={(willBeCompleted) => {
              if (willBeCompleted && completedTasks.length < drawingIdeas.length) {
                Alert.alert(
                  'Art Incomplete 🎨',
                  `Please complete all drawings (${completedTasks.length}/${drawingIdeas.length} completed) before marking Art as done!`,
                  [{ text: 'Continue Drawing ✏️' }]
                );
                return false;
              }
              return true;
            }}
          />}
          stats={[
            { icon: '', label: '🎨 Creative Art' },
            { icon: '', label: '✏️ Fun Projects' },
            { icon: '⭐', label: 'Class 1' },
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
          <Text style={styles.breadcrumbBackPillText}>All Activities</Text>
        </TouchableOpacity>
        <Text style={styles.breadcrumbTopicInfo}>
          Activity {currentCategoryIndex + 1} of {categories.length}: {currentCategoryConfig?.name}
        </Text>
      </View>

      <ScrollView
        ref={scrollViewRef}
        style={styles.container}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max((bottomInset || 0) + 20, 40) }]}
        scrollEnabled={!isDrawing && !isSketching}
      >
        {selectedCategory === 'drawing' && renderDrawing()}
        {selectedCategory === 'colors' && renderColors()}
        {selectedCategory === 'crafts' && renderCrafts()}
        {selectedCategory === 'shapes' && renderShapes()}
      
        {selectedCategory === 'drawing' && !isDrawingFullyDone ? (
          <View style={styles.drawingRequiredBar}>
            <TouchableOpacity
              activeOpacity={0.88}
              onPress={() => {
                Vibration.vibrate(15);
                Alert.alert(
                  '🎨 Drawing Incomplete! (ड्राइंग पूरी करें)',
                  `Next activity par jaane ke liye pehle sketch ke andar pura rang bharein (100% color complete karein)!\n\nCurrent coloring progress: ${displayPercent}%.\n\nPlease finish coloring the sketch to unlock the next topic!`
                );
              }}
              style={styles.drawingRequiredTouch}
            >
              <LinearGradient
                colors={['#334155', '#1E293B']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.drawingRequiredGradient}
              >
                <View style={styles.drawingRequiredIconWrap}>
                  <Icon name="brush" size={22} color="#FBBF24" />
                </View>
                <View style={styles.drawingRequiredContent}>
                  <Text style={styles.drawingRequiredTitle}>
                    🎨 Color Inside to 100% to Unlock Next
                  </Text>
                  <Text style={styles.drawingRequiredSub}>
                    {displayPercent > 0
                      ? `Current coloring: ${displayPercent}% (अंदर पूरा रंग भरें!)`
                      : 'Sketch ke andar rang bharein tabhi Next khulega! ✨'}
                  </Text>
                </View>
                <View style={styles.drawingLockPill}>
                  <Icon name="lock" size={16} color="#FBBF24" />
                </View>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        ) : selectedCategory ? (
          <TopicUnlockBar
            classKey="class1"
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
                setSelectedTask(null);
              }
            }}
          />
        ) : null}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  rootContainer: {
    flex: 1,
    backgroundColor: '#ECE4FF',
  },
  menuIntroBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 14,
    marginBottom: 12,
    padding: 14,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#FCE7F3',
    elevation: 3,
    shadowColor: '#DB2777',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  menuIntroEmojiCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FDF2F8',
    borderWidth: 1.5,
    borderColor: '#FBCFE8',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  menuIntroEmoji: {
    fontSize: moderateScale(24),
  },
  menuIntroTextWrap: {
    flex: 1,
  },
  menuIntroTitle: {
    fontSize: moderateScale(15.5),
    fontWeight: '900',
    color: '#0F172A',
    letterSpacing: 0.3,
  },
  menuIntroSub: {
    fontSize: moderateScale(12),
    fontWeight: '600',
    color: '#BE185D',
    marginTop: 2,
    lineHeight: 16,
  },
  menuIntroSubtitle: {
    fontSize: moderateScale(12),
    fontWeight: '600',
    color: '#BE185D',
    marginTop: 2,
    lineHeight: 16,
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
    backgroundColor: 'transparent',
  },
  scrollContent: {
    width: '100%',
    maxWidth: 860,
    alignSelf: 'center',
    paddingBottom: 40,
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
    padding: 6,
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderRadius: 20,
  },
  headerTextContainer: {
    flex: 1,
    alignItems: 'center',
  },
  gradeBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    paddingHorizontal: 12,
    paddingVertical: 3.5,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.42)',
    marginBottom: 5,
    alignSelf: 'center',
  },
  gradeBadgeText: {
    color: '#FFFFFF',
    fontSize: moderateScale(11),
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  title: {
    fontSize: moderateScale(22.5),
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
    letterSpacing: 0.3,
    textShadowColor: 'rgba(0, 0, 0, 0.15)',
    textShadowOffset: { width: 0, height: 1.5 },
    textShadowRadius: 3,
  },
  subtitle: {
    fontSize: moderateScale(12.5),
    color: 'rgba(255, 255, 255, 0.95)',
    marginTop: 3,
    textAlign: 'center',
    fontWeight: '600',
  },
  headerSpacer: {
    width: 38,
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 6,
  },
  categoryCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    marginBottom: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
  },
  selectedCategoryCard: {
    backgroundColor: '#FFFFFF',
    elevation: 5,
    shadowOpacity: 0.12,
    shadowRadius: 6,
    transform: [{ scale: 1.02 }],
  },
  categoryIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  categoryName: {
    color: '#334155',
    fontSize: moderateScale(13),
    fontWeight: '700',
  },
  contentContainer: {
    marginHorizontal: 16,
    marginTop: 6,
    marginBottom: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 18,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
  contentGradient: {
    padding: 0,
  },
  contentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  contentEmoji: {
    fontSize: moderateScale(26),
    marginRight: 10,
  },
  contentTitle: {
    fontSize: moderateScale(18),
    fontWeight: '800',
    color: '#1E293B',
  },
  progressRow: {
    alignItems: 'center',
    marginBottom: 10,
  },
  progressText: {
    color: '#059669',
    fontSize: moderateScale(13),
    fontWeight: '700',
  },
  taskLabel: {
    color: '#475569',
    fontSize: moderateScale(13),
    fontWeight: '700',
    marginBottom: 8,
  },
  taskScroll: {
    marginBottom: 12,
  },
  taskChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  taskChipActive: {
    backgroundColor: '#FDF2F8',
    borderColor: '#DB2777',
  },
  taskChipDone: {
    borderColor: '#10B981',
    backgroundColor: '#F0FDF4',
  },
  taskChipEmoji: {
    fontSize: 16,
    marginRight: 5,
  },
  taskChipText: {
    color: '#475569',
    fontSize: moderateScale(12),
    fontWeight: '600',
  },
  taskTipBox: {
    backgroundColor: '#FFFBEB',
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    borderLeftWidth: 3,
    borderLeftColor: '#F59E0B',
  },
  taskTipTitle: {
    color: '#B45309',
    fontSize: moderateScale(13),
    fontWeight: '700',
    marginBottom: 2,
  },
  taskTipText: {
    color: '#92400E',
    fontSize: moderateScale(12),
    lineHeight: 16,
  },
  emptyTipBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  emptyTipText: {
    color: '#64748B',
    fontSize: moderateScale(12),
    fontStyle: 'italic',
    textAlign: 'center',
  },
  traceProgressWrap: {
    marginBottom: 10,
  },
  traceProgressBg: {
    height: 8,
    backgroundColor: '#E2E8F0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  traceProgressFill: {
    height: '100%',
    backgroundColor: '#10B981',
    borderRadius: 4,
  },
  traceProgressText: {
    color: '#64748B',
    fontSize: moderateScale(11),
    textAlign: 'center',
    marginTop: 4,
    fontWeight: '600',
  },
  canvasControlBar: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: 8,
    marginTop: 2,
  },
  lockScrollBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  lockScrollBtnActive: {
    backgroundColor: '#ECFDF5',
    borderColor: '#10B981',
  },
  lockScrollText: {
    color: '#334155',
    fontSize: moderateScale(12),
    fontWeight: '600',
    marginLeft: 6,
  },
  canvasContainer: {
    width: '100%',
    height: CANVAS_HEIGHT,
    backgroundColor: '#0F172A',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#E2E8F0',
  },
  canvasSvg: {
    width: '100%',
    height: CANVAS_HEIGHT,
  },
  colorPaletteSection: {
    marginTop: 14,
    marginBottom: 8,
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1.5,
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
    fontWeight: '700',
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
    backgroundColor: '#FFFFFF',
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
    borderWidth: 2.5,
    borderColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  colorOptionSelected: {
    borderColor: '#DB2777',
    borderWidth: 3.5,
    transform: [{ scale: 1.1 }],
  },
  brushControlSection: {
    marginTop: 6,
    marginBottom: 12,
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  brushSectionLabel: {
    color: '#334155',
    fontSize: moderateScale(12),
    fontWeight: '700',
    marginBottom: 6,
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
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    marginRight: 8,
    marginBottom: 4,
  },
  brushPresetBtnActive: {
    backgroundColor: '#FDF2F8',
    borderColor: '#DB2777',
  },
  brushPresetText: {
    color: '#64748B',
    fontSize: moderateScale(11),
    fontWeight: '600',
  },
  brushPresetTextActive: {
    color: '#DB2777',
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
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
  },
  brushPreview: {
    marginHorizontal: 8,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 4,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  actionBtnText: {
    color: '#475569',
    fontSize: moderateScale(13),
    fontWeight: '700',
    marginLeft: 6,
  },
  iDrewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#10B981',
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 14,
    elevation: 2,
  },
  iDrewButtonDisabled: {
    backgroundColor: '#94A3B8',
  },
  iDrewButtonText: {
    color: '#FFFFFF',
    fontSize: moderateScale(15),
    fontWeight: '700',
    marginLeft: 8,
  },
  completedBox: {
    marginTop: 14,
    backgroundColor: '#F0FDF4',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1.5,
    borderColor: '#BBF7D0',
  },
  completedTitle: {
    color: '#166534',
    fontSize: moderateScale(14),
    fontWeight: '700',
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
    borderRadius: 15,
    marginRight: 6,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: '#86EFAC',
  },
  completedEmoji: {
    fontSize: 14,
    marginRight: 4,
  },
  completedText: {
    color: '#166534',
    fontSize: moderateScale(12),
    fontWeight: '600',
  },
  colorCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    marginBottom: 10,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
  },
  colorCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
  },
  colorEmoji: {
    fontSize: moderateScale(28),
    marginRight: 12,
  },
  colorInfo: {
    flex: 1,
  },
  colorName: {
    fontSize: moderateScale(16),
    fontWeight: '700',
    color: '#1E293B',
  },
  colorList: {
    fontSize: moderateScale(13),
    color: '#64748B',
    marginTop: 2,
  },
  craftCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    marginBottom: 10,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  craftCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
  },
  craftEmoji: {
    fontSize: moderateScale(28),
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
  styleCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    marginBottom: 10,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  styleCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
  },
  styleEmoji: {
    fontSize: moderateScale(28),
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
  colorSpotlightCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#E2E8F0',
    elevation: 3,
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  colorSpotlightCircle: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  colorSpotlightEmoji: {
    fontSize: moderateScale(26),
  },
  colorSpotlightBody: {
    flex: 1,
  },
  colorSpotlightBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  colorSpotlightBadge: {
    fontSize: moderateScale(10.5),
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  colorSpotlightAudioBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
    gap: 4,
  },
  colorSpotlightAudioText: {
    color: '#FFFFFF',
    fontSize: moderateScale(11),
    fontWeight: '800',
  },
  colorSpotlightTitle: {
    fontSize: moderateScale(17),
    fontWeight: '800',
    color: '#0F172A',
  },
  colorSpotlightDesc: {
    fontSize: moderateScale(12),
    color: '#475569',
    marginTop: 2,
    lineHeight: 16,
  },
  colorCircleSmall: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  speakerMiniPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 4,
  },
  speakerMiniText: {
    fontSize: moderateScale(11),
    fontWeight: '700',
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

export default Class1ArtScreen;