import AsyncStorage from '@react-native-async-storage/async-storage';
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
import Svg, { Path, Circle, Defs, ClipPath, G } from 'react-native-svg';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import SoundHelper from '../../../../utils/SoundHelper';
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

const distanceToNearestDot = (x, y, dots) => {
  if (!dots || dots.length === 0) return Infinity;
  let minD2 = Infinity;
  for (let i = 0; i < dots.length; i++) {
    const dx = dots[i].x - x;
    const dy = dots[i].y - y;
    const d2 = dx * dx + dy * dy;
    if (d2 < minD2) minD2 = d2;
  }
  return Math.sqrt(minD2);
};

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

const CLASS_KEY = 'class3';

const Class3ArtScreen = ({ navigation, route }) => {
  const { statusBarHeight, bottomInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const [selectedCategory, setSelectedCategory] = useState(route?.params?.topicId || null);
  const [completedTopics, setCompletedTopics] = useState([]);
  const [expandedItem, setExpandedItem] = useState(null);

  // Drawing canvas states
  const [drawingColor, setDrawingColor] = useState('#1E90FF');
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
        title: `Class 3 Art Completed`,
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
        `Congratulations! You have completed all ${drawingIdeas.length} drawings in Class 3 Art! Wonderful artist! 🎨✨`,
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

  // Refs for butter smooth 60fps drawing & avoiding stale closures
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
    classProgressService.getCompletedTopics('class3', 'art').then((topics) => {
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
    {
      id: 'drawing',
      name: 'Drawing',
      hindiName: 'चित्रकला',
      description: 'Sketch and color rockets, vehicles, sea animals and creative objects.',
      highlight: 'Creative Sketching & Canvas',
      icon: 'brush',
      emoji: '🎨',
      color: '#DB2777',
      gradient: ['#DB2777', '#F472B6'],
    },
    {
      id: 'colors',
      name: 'Colors',
      hindiName: 'रंग ज्ञान',
      description: 'Explore primary, secondary, warm, cool and complementary colors.',
      highlight: 'Color Mixing & Theory',
      icon: 'palette',
      emoji: '🌈',
      color: '#0284C7',
      gradient: ['#0284C7', '#38BDF8'],
    },
    {
      id: 'crafts',
      name: 'Crafts',
      hindiName: 'हस्तशिल्प',
      description: 'Paper crafts, origami birds, collage art and DIY creative projects.',
      highlight: 'Origami & Paper Craft',
      icon: 'handyman',
      emoji: '✂️',
      color: '#F59E0B',
      gradient: ['#F59E0B', '#FBBF24'],
    },
    {
      id: 'patterns',
      name: 'Patterns',
      hindiName: 'पैटर्न और डिज़ाइन',
      description: 'Mandala motifs, repeating symmetry, tile patterns and textures.',
      highlight: 'Mandala & Symmetry Patterns',
      icon: 'grid-on',
      emoji: '🌀',
      color: '#8B5CF6',
      gradient: ['#8B5CF6', '#A78BFA'],
    },
  ];

  // ============ CLASS 3 SHAPE DEFINITIONS (Vehicles, Sea Life & Structures) ============
  const shapeDefs = {
    rocket: (t) => {
      const pts = [
        { x: 0.50, y: 0.14 },
        { x: 0.62, y: 0.38 },
        { x: 0.62, y: 0.66 },
        { x: 0.76, y: 0.82 },
        { x: 0.58, y: 0.78 },
        { x: 0.50, y: 0.86 },
        { x: 0.42, y: 0.78 },
        { x: 0.24, y: 0.82 },
        { x: 0.38, y: 0.66 },
        { x: 0.38, y: 0.38 },
        { x: 0.50, y: 0.14 },
      ];
      const segs = pts.length - 1;
      const seg = Math.min(Math.floor(t * segs), segs - 1);
      const frac = (t * segs) - seg;
      return { x: pts[seg].x + (pts[seg + 1].x - pts[seg].x) * frac, y: pts[seg].y + (pts[seg + 1].y - pts[seg].y) * frac };
    },
    sailboat: (t) => {
      const pts = [
        { x: 0.50, y: 0.18 },
        { x: 0.78, y: 0.60 },
        { x: 0.52, y: 0.60 },
        { x: 0.85, y: 0.66 },
        { x: 0.72, y: 0.86 },
        { x: 0.28, y: 0.86 },
        { x: 0.15, y: 0.66 },
        { x: 0.48, y: 0.60 },
        { x: 0.24, y: 0.54 },
        { x: 0.50, y: 0.18 },
      ];
      const segs = pts.length - 1;
      const seg = Math.min(Math.floor(t * segs), segs - 1);
      const frac = (t * segs) - seg;
      return { x: pts[seg].x + (pts[seg + 1].x - pts[seg].x) * frac, y: pts[seg].y + (pts[seg + 1].y - pts[seg].y) * frac };
    },
    airplane: (t) => {
      const pts = [
        { x: 0.50, y: 0.12 },
        { x: 0.54, y: 0.38 },
        { x: 0.88, y: 0.52 },
        { x: 0.54, y: 0.58 },
        { x: 0.53, y: 0.78 },
        { x: 0.68, y: 0.86 },
        { x: 0.50, y: 0.84 },
        { x: 0.32, y: 0.86 },
        { x: 0.47, y: 0.78 },
        { x: 0.46, y: 0.58 },
        { x: 0.12, y: 0.52 },
        { x: 0.46, y: 0.38 },
        { x: 0.50, y: 0.12 },
      ];
      const segs = pts.length - 1;
      const seg = Math.min(Math.floor(t * segs), segs - 1);
      const frac = (t * segs) - seg;
      return { x: pts[seg].x + (pts[seg + 1].x - pts[seg].x) * frac, y: pts[seg].y + (pts[seg + 1].y - pts[seg].y) * frac };
    },
    dolphin: (t) => {
      const pts = [
        { x: 0.16, y: 0.58 }, // Snout tip
        { x: 0.24, y: 0.50 }, // Melon/head
        { x: 0.38, y: 0.40 }, // Neck
        { x: 0.50, y: 0.36 }, // Dorsal base
        { x: 0.56, y: 0.22 }, // Dorsal fin peak
        { x: 0.60, y: 0.38 }, // Dorsal trailing edge
        { x: 0.74, y: 0.46 }, // Tail stock
        { x: 0.88, y: 0.40 }, // Fluke upper tip
        { x: 0.84, y: 0.52 }, // Fluke notch
        { x: 0.90, y: 0.64 }, // Fluke lower tip
        { x: 0.76, y: 0.56 }, // Tail stock lower
        { x: 0.60, y: 0.58 }, // Belly curve
        { x: 0.46, y: 0.68 }, // Pectoral fin tip
        { x: 0.40, y: 0.58 }, // Chest
        { x: 0.28, y: 0.62 }, // Throat
        { x: 0.16, y: 0.58 }, // Snout tip
      ];
      const segs = pts.length - 1;
      const seg = Math.min(Math.floor(t * segs), segs - 1);
      const frac = (t * segs) - seg;
      return { x: pts[seg].x + (pts[seg + 1].x - pts[seg].x) * frac, y: pts[seg].y + (pts[seg + 1].y - pts[seg].y) * frac };
    },
    castle: (t) => {
      const pts = [
        { x: 0.20, y: 0.85 },
        { x: 0.20, y: 0.40 },
        { x: 0.24, y: 0.40 },
        { x: 0.24, y: 0.35 },
        { x: 0.28, y: 0.35 },
        { x: 0.28, y: 0.40 },
        { x: 0.35, y: 0.40 },
        { x: 0.38, y: 0.48 },
        { x: 0.44, y: 0.48 },
        { x: 0.44, y: 0.25 },
        { x: 0.50, y: 0.15 },
        { x: 0.56, y: 0.25 },
        { x: 0.56, y: 0.48 },
        { x: 0.62, y: 0.48 },
        { x: 0.65, y: 0.40 },
        { x: 0.72, y: 0.40 },
        { x: 0.72, y: 0.35 },
        { x: 0.76, y: 0.35 },
        { x: 0.76, y: 0.40 },
        { x: 0.80, y: 0.40 },
        { x: 0.80, y: 0.85 },
        { x: 0.58, y: 0.85 },
        { x: 0.58, y: 0.65 },
        { x: 0.42, y: 0.65 },
        { x: 0.42, y: 0.85 },
        { x: 0.20, y: 0.85 },
      ];
      const segs = pts.length - 1;
      const seg = Math.min(Math.floor(t * segs), segs - 1);
      const frac = (t * segs) - seg;
      return { x: pts[seg].x + (pts[seg + 1].x - pts[seg].x) * frac, y: pts[seg].y + (pts[seg + 1].y - pts[seg].y) * frac };
    },
    parachute: (t) => {
      if (t < 0.6) {
        const p = t / 0.6;
        const angle = Math.PI - p * Math.PI;
        return { x: 0.50 + 0.34 * Math.cos(angle), y: 0.46 - 0.26 * Math.sin(angle) };
      } else {
        const p = (t - 0.6) / 0.4;
        const pts = [
          { x: 0.84, y: 0.46 },
          { x: 0.54, y: 0.82 },
          { x: 0.46, y: 0.82 },
          { x: 0.16, y: 0.46 },
        ];
        const segs = pts.length - 1;
        const s = Math.min(Math.floor(p * segs), segs - 1);
        const f = (p * segs) - s;
        return { x: pts[s].x + (pts[s + 1].x - pts[s].x) * f, y: pts[s].y + (pts[s + 1].y - pts[s].y) * f };
      }
    },
    owl: (t) => {
      const pts = [
        { x: 0.50, y: 0.22 }, // Crown center dip
        { x: 0.64, y: 0.14 }, // Right ear tuft tip
        { x: 0.62, y: 0.28 }, // Right cheek top
        { x: 0.74, y: 0.44 }, // Right wing shoulder
        { x: 0.74, y: 0.72 }, // Right wing lower
        { x: 0.60, y: 0.86 }, // Right talon base
        { x: 0.40, y: 0.86 }, // Left talon base
        { x: 0.26, y: 0.72 }, // Left wing lower
        { x: 0.26, y: 0.44 }, // Left wing shoulder
        { x: 0.38, y: 0.28 }, // Left cheek top
        { x: 0.36, y: 0.14 }, // Left ear tuft tip
        { x: 0.50, y: 0.22 }, // Crown center dip
      ];
      const segs = pts.length - 1;
      const seg = Math.min(Math.floor(t * segs), segs - 1);
      const frac = (t * segs) - seg;
      return { x: pts[seg].x + (pts[seg + 1].x - pts[seg].x) * frac, y: pts[seg].y + (pts[seg + 1].y - pts[seg].y) * frac };
    },
    teapot: (t) => {
      const pts = [
        { x: 0.50, y: 0.25 },
        { x: 0.62, y: 0.35 },
        { x: 0.78, y: 0.38 },
        { x: 0.84, y: 0.55 },
        { x: 0.72, y: 0.68 },
        { x: 0.66, y: 0.78 },
        { x: 0.34, y: 0.78 },
        { x: 0.20, y: 0.55 },
        { x: 0.28, y: 0.42 },
        { x: 0.38, y: 0.35 },
        { x: 0.50, y: 0.25 },
      ];
      const segs = pts.length - 1;
      const seg = Math.min(Math.floor(t * segs), segs - 1);
      const frac = (t * segs) - seg;
      return { x: pts[seg].x + (pts[seg + 1].x - pts[seg].x) * frac, y: pts[seg].y + (pts[seg + 1].y - pts[seg].y) * frac };
    },
    helicopter: (t) => {
      const pts = [
        { x: 0.20, y: 0.22 }, // Rotor blade left top
        { x: 0.80, y: 0.22 }, // Rotor blade right top
        { x: 0.80, y: 0.26 }, // Rotor blade right bottom
        { x: 0.52, y: 0.26 }, // Rotor mast right
        { x: 0.52, y: 0.36 }, // Cabin roof
        { x: 0.76, y: 0.46 }, // Nose windshield
        { x: 0.74, y: 0.70 }, // Cabin chin & floor
        { x: 0.48, y: 0.70 }, // Cabin rear
        { x: 0.16, y: 0.52 }, // Tail boom end
        { x: 0.14, y: 0.42 }, // Tail fin top
        { x: 0.20, y: 0.46 }, // Tail boom top
        { x: 0.46, y: 0.46 }, // Engine hump
        { x: 0.48, y: 0.36 }, // Cabin roof
        { x: 0.48, y: 0.26 }, // Rotor mast left
        { x: 0.20, y: 0.26 }, // Rotor blade left bottom
        { x: 0.20, y: 0.22 }, // Rotor blade left top
      ];
      const segs = pts.length - 1;
      const seg = Math.min(Math.floor(t * segs), segs - 1);
      const frac = (t * segs) - seg;
      return { x: pts[seg].x + (pts[seg + 1].x - pts[seg].x) * frac, y: pts[seg].y + (pts[seg + 1].y - pts[seg].y) * frac };
    },
    turtle: (t) => {
      const pts = [
        { x: 0.50, y: 0.18 },
        { x: 0.56, y: 0.32 },
        { x: 0.76, y: 0.34 },
        { x: 0.70, y: 0.52 },
        { x: 0.78, y: 0.72 },
        { x: 0.56, y: 0.78 },
        { x: 0.50, y: 0.86 },
        { x: 0.44, y: 0.78 },
        { x: 0.22, y: 0.72 },
        { x: 0.30, y: 0.52 },
        { x: 0.24, y: 0.34 },
        { x: 0.44, y: 0.32 },
        { x: 0.50, y: 0.18 },
      ];
      const segs = pts.length - 1;
      const seg = Math.min(Math.floor(t * segs), segs - 1);
      const frac = (t * segs) - seg;
      return { x: pts[seg].x + (pts[seg + 1].x - pts[seg].x) * frac, y: pts[seg].y + (pts[seg + 1].y - pts[seg].y) * frac };
    },
  };

  const drawingIdeas = [
    { id: 'rocket', name: 'Rocket', emoji: '🚀', tip: 'Color inside the space rocket!' },
    { id: 'sailboat', name: 'Sailboat', emoji: '⛵', tip: 'Color inside the hull and sails!' },
    { id: 'airplane', name: 'Airplane', emoji: '✈️', tip: 'Color inside the flying airplane!' },
    { id: 'dolphin', name: 'Dolphin', emoji: '🐬', tip: 'Color inside the leaping dolphin!' },
    { id: 'castle', name: 'Castle', emoji: '🏰', tip: 'Color inside the castle towers!' },
    { id: 'parachute', name: 'Parachute', emoji: '🪂', tip: 'Color inside the round parachute!' },
    { id: 'owl', name: 'Owl', emoji: '🦉', tip: 'Color inside the wise owl!' },
    { id: 'teapot', name: 'Teapot', emoji: '🫖', tip: 'Color inside the teapot and handle!' },
    { id: 'helicopter', name: 'Helicopter', emoji: '🚁', tip: 'Color inside the chopper and rotor!' },
    { id: 'turtle', name: 'Turtle', emoji: '🐢', tip: 'Color inside the swimming sea turtle!' },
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
    { name: 'Color Shades', emoji: '🎨', colors: 'Tint (add white), Shade (add black)', funFact: 'Adding white makes pastels!' },
    { name: 'Warm vs Cool', emoji: '🌡️', colors: 'Warm excites, Cool calms down', funFact: 'Blue skies and red fire!' },
    { name: 'Complementary', emoji: '🔄', colors: 'Red & Green, Blue & Orange', funFact: 'Complementary colors make each other pop!' },
  ];

  const craftProjects = [
    { name: 'Clay Modeling', emoji: '🏺', difficulty: 'Medium', funFact: 'Roll clay into spheres and coils to build figures!' },
    { name: 'Paper Collage', emoji: '🎨', difficulty: 'Easy', funFact: 'Tear colored papers and glue them into mosaic art!' },
    { name: 'Origami Swan', emoji: '🦢', difficulty: 'Medium', funFact: 'Origami started as a ceremonial art in Japan!' },
  ];

  const patterns = [
    { name: 'Checkerboard', emoji: '🏁', description: 'Alternating light and dark squares' },
    { name: 'Chevron Zigzag', emoji: '⚡', description: 'Dynamic V-shaped repeating lines' },
    { name: 'Spirals & Waves', emoji: '🌀', description: 'Natural curves found in shells and water' },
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
            styles.categoryCard,
            isSelected && styles.categoryCardSelected,
          ]}
          onPress={() => {
            Vibration.vibrate(15);
            setSelectedCategory(category.id);
            setExpandedItem(null);
            if (category.id === 'drawing') {
              if (!selectedTask && drawingIdeas.length > 0) {
                startTask(drawingIdeas[0]);
              }
            }
          }}
          activeOpacity={0.85}
        >
          <View style={[styles.categoryIconCircle, { backgroundColor: `${category.color}18` }]}>
            <Text style={styles.categoryEmoji}>{category.emoji}</Text>
          </View>
          <Text style={[styles.categoryName, isSelected && styles.categoryNameSelected]}>
            {category.name} {completedTopics.includes(String(category.id)) ? '✅' : (isTopicLocked(index, category.id) ? '🔒' : '')}
          </Text>
          {isSelected && (
            <View style={styles.activeBadge}>
              <Icon name="check" size={12} color="#fff" />
            </View>
          )}
        </TouchableOpacity>
      </View>
    );
  };

  const clipId = `sketchClip3_${selectedTask ? selectedTask.id : 'default'}`;
  const sketchPathD = selectedTask ? getSketchPathD(dots) : '';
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

  const renderDrawing = () => (
    <Animated.View style={[styles.contentContainer, { opacity: fadeAnim }]}>
      <View style={styles.contentCard}>
        <View style={styles.contentHeader}>
          <Text style={styles.contentEmoji}>🎨</Text>
          <Text style={styles.contentTitle}>Class 3 Drawing & Sketching</Text>
        </View>

        <View style={styles.progressRow}>
          <Text style={styles.progressText}>
            ✅ Completed: {completedTasks.length} / {drawingIdeas.length}
          </Text>
        </View>

        <Text style={styles.taskLabel}>👇 Choose a Sketch to Color:</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.taskScroll}>
        <SubjectProgressBanner classKey="class3" subjectKey="art" subjectName="Art & Craft" />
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

        {/* Canvas with SVG ClipPath for zero color bleed */}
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
                stroke="none"
              />
            ) : null}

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

            {/* Crisp sketch outline rendered on top so borders remain clearly visible */}
            {sketchPathD ? (
              <Path
                d={sketchPathD}
                stroke="#FFFFFF"
                strokeWidth={2.5}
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
      </View>
    </Animated.View>
  );

  const renderColors = () => (
    <Animated.View style={[styles.contentContainer, { opacity: fadeAnim }]}>
      <View style={styles.contentCard}>
        <View style={styles.contentHeader}>
          <Text style={styles.contentEmoji}>🎨</Text>
          <Text style={styles.contentTitle}>Color Theory & Mixing</Text>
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
                color="#64748B"
              />
            </View>
            {expandedItem === `color_${index}` && (
              <View style={styles.colorDetail}>
                <Text style={styles.colorFunFact}>💡 {item.funFact}</Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </View>
    </Animated.View>
  );

  const renderCrafts = () => (
    <Animated.View style={[styles.contentContainer, { opacity: fadeAnim }]}>
      <View style={styles.contentCard}>
        <View style={styles.contentHeader}>
          <Text style={styles.contentEmoji}>✂️</Text>
          <Text style={styles.contentTitle}>Class 3 Craft Ideas</Text>
        </View>

        {craftProjects.map((craft, index) => (
          <View key={index} style={styles.craftCard}>
            <View style={styles.craftCardContent}>
              <Text style={styles.craftEmoji}>{craft.emoji}</Text>
              <View style={styles.craftInfo}>
                <Text style={styles.craftName}>{craft.name}</Text>
                <Text style={styles.craftDifficulty}>💡 {craft.funFact}</Text>
              </View>
            </View>
          </View>
        ))}
      </View>
    </Animated.View>
  );

  const renderPatterns = () => (
    <Animated.View style={[styles.contentContainer, { opacity: fadeAnim }]}>
      <View style={styles.contentCard}>
        <View style={styles.contentHeader}>
          <Text style={styles.contentEmoji}>🌀</Text>
          <Text style={styles.contentTitle}>Art Patterns</Text>
        </View>

        {patterns.map((item, index) => (
          <View key={index} style={styles.styleCard}>
            <View style={styles.styleCardContent}>
              <Text style={styles.styleEmoji}>{item.emoji}</Text>
              <View style={styles.styleInfo}>
                <Text style={styles.styleName}>{item.name}</Text>
                <Text style={styles.styleDescription}>{item.description}</Text>
              </View>
            </View>
          </View>
        ))}
      </View>
    </Animated.View>
  );

    const currentCategory = categories.find((c) => c.id === selectedCategory);
  const currentCategoryIndex = categories.findIndex((c) => c.id === selectedCategory);

  // PAGE 1: MAIN ACTIVITIES OVERVIEW PAGE
  if (!selectedCategory) {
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
        <ModernNurseryHeader
          title={"Creative Studio"}
          subtitle={"Explore & Create Amazing Art! ✨"}
          levelLabel="CLASS 3"
          onBack={() => {
                try {
                  SoundHelper.stop();
                } catch (_) {}
                Vibration.vibrate(10);
                navigation.goBack();
              }}
          rightActions={<SubjectHeaderDoneButton classKey="class3" subjectKey="art" subjectName="Class 3 Art" />}
          stats={[
            { icon: '', label: '🎨 Creative Art' },
            { icon: '', label: '✏️ Fun Projects' },
            { icon: '⭐', label: 'Class 3' },
          ]}
        />

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.scrollContent, { paddingBottom: 40 }]}>
          <SubjectProgressBanner classKey="class3" subjectKey="art" subjectName="Art & Craft" />

          <View style={styles.menuIntroBanner}>
            <View style={styles.menuIntroEmojiCircle}>
              <Text style={styles.menuIntroEmoji}>🎨</Text>
            </View>
            <View style={styles.menuIntroTextWrap}>
              <Text style={styles.menuIntroTitle}>Choose an Art Chapter</Text>
              <Text style={styles.menuIntroSubtitle}>चार मुख्य कला अध्याय में से चुनें और अपना स्टूडियो खोलें:</Text>
            </View>
          </View>

          <View style={styles.headingsCardList}>
            {categories.map((cat, index) => {
              const isLocked = isTopicLocked(index, cat.id);
              const isCompleted = completedTopics.includes(String(cat.id));
              const chipColor = cat.color || (cat.gradient && cat.gradient[0]) || '#DB2777';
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
                    <View
                      style={[
                        styles.headingIconCircle,
                        {
                          backgroundColor: isLocked ? '#F1F5F9' : `${chipColor}15`,
                          borderColor: isLocked ? '#CBD5E1' : `${chipColor}35`,
                        },
                      ]}
                    >
                      <Text style={styles.headingEmoji}>{isLocked ? '🔒' : (cat.emoji || '🎨')}</Text>
                    </View>
                    <View style={styles.headingTitleCol}>
                      <View style={styles.headingBadgeRow}>
                        <View
                          style={[
                            styles.chapterPill,
                            {
                              backgroundColor: isLocked ? '#F1F5F9' : `${chipColor}15`,
                              borderColor: isLocked ? '#CBD5E1' : `${chipColor}40`,
                            },
                          ]}
                        >
                          <Text style={[styles.chapterPillText, { color: isLocked ? '#64748B' : chipColor }]}>
                            ACTIVITY {index + 1}
                          </Text>
                        </View>
                        {isCompleted ? (
                          <View style={styles.completedPill}>
                            <Icon name="check-circle" size={13} color="#059669" />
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
                        {cat.name} {cat.hindiName ? `(${cat.hindiName})` : ''}
                      </Text>
                      <Text style={styles.headingDescText}>{cat.description || cat.desc || ''}</Text>
                    </View>
                  </View>

                  <View style={styles.headingCardFooter}>
                    <View style={styles.headingHighlightRow}>
                      <Icon name={cat.icon || 'palette'} size={14} color={isLocked ? '#94A3B8' : chipColor} />
                      <Text style={styles.headingHighlightText} numberOfLines={1}>
                        ⭐ {cat.highlight || cat.name}
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.openPageBtn,
                        { backgroundColor: isLocked ? '#94A3B8' : (isCompleted ? '#059669' : chipColor) },
                      ]}
                    >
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
      <ModernNurseryHeader
          title={currentCategory?.name || 'Class 3 Art'} Studio
          subtitle={"Explore & Create Amazing Art! ✨"}
          levelLabel="CLASS 3"
          onBack={() => {
              if (selectedCategory) {
                setSelectedCategory(null);
                return;
              }
              try {
                SoundHelper.stop();
              } catch (_) {}
              Vibration.vibrate(10);
              navigation.goBack();
            }}
          rightActions={<SubjectHeaderDoneButton
            classKey="class3"
            subjectKey="art"
            subjectName="Class 3 Art"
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
            { icon: '⭐', label: 'Class 3' },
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
          Activity {currentCategoryIndex + 1} of {categories.length}: {currentCategory?.name}
        </Text>
      </View>

      <ScrollView
        ref={scrollViewRef}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max(bottomInset + 20, 32) }]}
        scrollEnabled={!isDrawing && !isSketching}
      >
        <View style={styles.categoriesGrid}>
          {categories.map((category, index) => (
            <TopicCard key={category.id} category={category} index={index} />
          ))}
        </View>

        {selectedCategory === 'drawing' && renderDrawing()}
        {selectedCategory === 'colors' && renderColors()}
        {selectedCategory === 'crafts' && renderCrafts()}
        {selectedCategory === 'patterns' && renderPatterns()}
      
        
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
            classKey="class3"
            subjectKey="art"
            topicId={selectedCategory}
            topicName={categories.find((t) => t.id === selectedCategory)?.name}
            nextTopicId={
              categories.findIndex((t) => t.id === selectedCategory) < categories.length - 1
                ? categories[categories.findIndex((t) => t.id === selectedCategory) + 1]?.id
                : null
            }
            nextTopicName={
              categories.findIndex((t) => t.id === selectedCategory) < categories.length - 1
                ? categories[categories.findIndex((t) => t.id === selectedCategory) + 1]?.name
                : ''
            }
            isCompleted={completedTopics.includes(String(selectedCategory))}
            isLastTopic={categories.findIndex((t) => t.id === selectedCategory) === categories.length - 1}
            totalTopicsCount={categories.length}
            accentColor={categories.find((t) => t.id === selectedCategory)?.color || '#10B981'}
            onComplete={(res, nextId) => {
              if (res?.completedTopics) {
                setCompletedTopics(res.completedTopics);
              } else {
                setCompletedTopics((prev) => (prev.includes(String(selectedCategory)) ? prev : [...prev, String(selectedCategory)]));
              }
              if (nextId) {
                setSelectedCategory(nextId);
              }
            }}
          />
        ) : null}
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
  menuIntroSubtitle: {
    fontSize: moderateScale(12),
    fontWeight: '600',
    color: '#BE185D',
    marginTop: 2,
    lineHeight: 16,
  },
  menuIntroSub: {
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

  container: { flex: 1, backgroundColor: '#ECE4FF' },
  scrollContent: {
    width: '100%',
    maxWidth: 860,
    alignSelf: 'center', paddingBottom: 80 },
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
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTextContainer: { flex: 1, alignItems: 'center' },
  headerSpacer: { width: 42 },
  gradeBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 13,
    paddingVertical: 4,
    borderRadius: 14,
    borderWidth: 1.2,
    borderColor: 'rgba(255, 255, 255, 0.5)',
    marginBottom: 5,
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
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  subtitle: {
    fontSize: moderateScale(12.5),
    color: '#FFE4E6',
    marginTop: 2,
    textAlign: 'center',
    fontWeight: '600',
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    padding: 16,
  },
  categoryCardWrapper: { width: '48%', marginBottom: 12 },
  categoryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 90,
    position: 'relative',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  categoryCardSelected: {
    borderColor: '#DB2777',
    borderWidth: 2,
    backgroundColor: '#FDF2F8',
  },
  categoryIconCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryEmoji: { fontSize: moderateScale(22) },
  categoryName: {
    fontSize: moderateScale(13),
    fontWeight: '700',
    color: '#1E293B',
    textAlign: 'center',
  },
  categoryNameSelected: {
    color: '#DB2777',
  },
  activeBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: '#10B981',
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  contentContainer: {
    marginHorizontal: 16,
    marginBottom: 16,
  },
  contentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
  },
  contentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  contentEmoji: { fontSize: moderateScale(26), marginRight: 10 },
  contentTitle: {
    fontSize: moderateScale(18),
    fontWeight: 'bold',
    color: '#0F172A',
  },
  progressRow: { alignItems: 'center', marginBottom: 8 },
  progressText: {
    color: '#059669',
    fontSize: moderateScale(13),
    fontWeight: '700',
  },
  taskLabel: {
    color: '#0F172A',
    fontSize: moderateScale(13),
    fontWeight: '600',
    marginBottom: 8,
  },
  taskScroll: { marginBottom: 12 },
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
    borderWidth: 1.5,
  },
  taskChipDone: { borderColor: '#10B981' },
  taskChipEmoji: { fontSize: 16, marginRight: 5 },
  taskChipText: {
    color: '#1E293B',
    fontSize: moderateScale(12),
    fontWeight: '600',
  },
  taskTipBox: {
    backgroundColor: '#FEF3C7',
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
    borderLeftWidth: 3,
    borderLeftColor: '#F59E0B',
  },
  taskTipTitle: {
    color: '#92400E',
    fontSize: moderateScale(13),
    fontWeight: '700',
    marginBottom: 3,
  },
  taskTipText: {
    color: '#78350F',
    fontSize: moderateScale(12),
    lineHeight: 17,
  },
  emptyTipBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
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
  traceProgressWrap: { marginBottom: 10 },
  traceProgressBg: {
    height: 8,
    backgroundColor: '#E2E8F0',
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
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  lockScrollBtnActive: {
    backgroundColor: '#DCFCE7',
    borderColor: '#22C55E',
  },
  lockScrollText: {
    color: '#1E293B',
    fontSize: moderateScale(12),
    fontWeight: '600',
    marginLeft: 6,
  },
  canvasContainer: {
    width: '100%',
    height: CANVAS_HEIGHT,
    backgroundColor: '#0F172A',
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#CBD5E1',
    elevation: 4,
  },
  canvasSvg: {
    width: '100%',
    height: CANVAS_HEIGHT,
  },
  colorPaletteSection: {
    marginTop: 14,
    marginBottom: 8,
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    padding: 10,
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
    color: '#0F172A',
    fontSize: moderateScale(13),
    fontWeight: '700',
  },
  activeColorIndicator: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: '#E2E8F0',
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
    borderWidth: 2.5,
    borderColor: '#CBD5E1',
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
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  brushSectionLabel: {
    color: '#0F172A',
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
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    marginRight: 6,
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
    color: '#DB2777',
    fontWeight: '700',
  },
  brushSizeAdjustRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 'auto',
  },
  brushSizeBtn: {
    backgroundColor: '#FFFFFF',
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  brushPreview: { marginHorizontal: 8 },
  actionButtons: { flexDirection: 'row', justifyContent: 'space-around' },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  actionBtnText: {
    color: '#1E293B',
    fontSize: moderateScale(14),
    marginLeft: 6,
    fontWeight: '600',
  },
  iDrewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#10B981',
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 14,
  },
  iDrewButtonDisabled: { backgroundColor: '#A7F3D0' },
  iDrewButtonText: {
    color: '#fff',
    fontSize: moderateScale(15),
    fontWeight: '700',
    marginLeft: 8,
  },
  completedBox: {
    marginTop: 14,
    backgroundColor: '#F0FDF4',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  completedTitle: {
    color: '#15803D',
    fontSize: moderateScale(14),
    fontWeight: '700',
    marginBottom: 8,
  },
  completedGrid: { flexDirection: 'row', flexWrap: 'wrap' },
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
  completedEmoji: { fontSize: 14, marginRight: 4 },
  completedText: {
    color: '#166534',
    fontSize: moderateScale(12),
    fontWeight: '600',
  },
  colorCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
  },
  colorCardContent: { flexDirection: 'row', alignItems: 'center', padding: 12 },
  colorEmoji: { fontSize: moderateScale(28), marginRight: 12 },
  colorInfo: { flex: 1 },
  colorName: {
    fontSize: moderateScale(15),
    fontWeight: '600',
    color: '#1E293B',
  },
  colorList: { fontSize: moderateScale(13), color: '#64748B' },
  colorDetail: { padding: 12, paddingTop: 0, borderTopWidth: 1, borderTopColor: '#F1F5F9' },
  colorFunFact: { fontSize: moderateScale(12), color: '#D97706', marginTop: 4 },
  craftCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  craftCardContent: { flexDirection: 'row', alignItems: 'center', padding: 12 },
  craftEmoji: { fontSize: moderateScale(28), marginRight: 12 },
  craftInfo: { flex: 1 },
  craftName: {
    fontSize: moderateScale(15),
    fontWeight: '600',
    color: '#1E293B',
  },
  craftDifficulty: { fontSize: moderateScale(12), color: '#64748B', marginTop: 2 },
  styleCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  styleCardContent: { flexDirection: 'row', alignItems: 'center', padding: 12 },
  styleEmoji: { fontSize: moderateScale(28), marginRight: 12 },
  styleInfo: { flex: 1 },
  styleName: {
    fontSize: moderateScale(15),
    fontWeight: '600',
    color: '#1E293B',
  },
  styleDescription: { fontSize: moderateScale(12), color: '#64748B', marginTop: 2 },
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

export default Class3ArtScreen;