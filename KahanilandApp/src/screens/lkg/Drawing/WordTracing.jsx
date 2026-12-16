// src/screens/lkg/Drawing/WordTracing.jsx
// LKG Word Tracing
// Next button disabled until drawing complete, Previous always works with cleared drawing

import React, {
  useEffect,
  useRef,
  useState,
  useMemo,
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
} from 'react-native';

import { useNavigation } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import Svg, { Path, Circle, G } from 'react-native-svg';
import Icon from 'react-native-vector-icons/MaterialIcons';
import Orientation from 'react-native-orientation-locker';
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
// CONSTANTS & WORD METRICS
// ============================================================

const THEME_COLOR = '#6C48DF';

const WORDS = [
  'CAT',
  'DOG',
  'SUN',
  'CAR',
  'BIRD',
  'FISH',
  'TREE',
  'MOON',
  'STAR',
  'FROG',
];

const WORD_DATA = {
  CAT: { word: 'Cat', emoji: '🐱', phonics: 'C - A - T spells Cat' },
  DOG: { word: 'Dog', emoji: '🐶', phonics: 'D - O - G spells Dog' },
  SUN: { word: 'Sun', emoji: '☀️', phonics: 'S - U - N spells Sun' },
  CAR: { word: 'Car', emoji: '🚗', phonics: 'C - A - R spells Car' },
  BIRD: { word: 'Bird', emoji: '🐦', phonics: 'B - I - R - D spells Bird' },
  FISH: { word: 'Fish', emoji: '🐟', phonics: 'F - I - S - H spells Fish' },
  TREE: { word: 'Tree', emoji: '🌳', phonics: 'T - R - E - E spells Tree' },
  MOON: { word: 'Moon', emoji: '🌙', phonics: 'M - O - O - N spells Moon' },
  STAR: { word: 'Star', emoji: '⭐', phonics: 'S - T - A - R spells Star' },
  FROG: { word: 'Frog', emoji: '🐸', phonics: 'F - R - O - G spells Frog' },
};

const COLORS = [
  { name: 'Black', color: '#000000' },
  { name: 'Red', color: '#FF4757' },
  { name: 'Orange', color: '#FFA502' },
  { name: 'Yellow', color: '#FFD32A' },
  { name: 'Lime', color: '#7BED9F' },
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
];

const PRESET_WIDTHS = [
  { label: 'Thin', value: 14 },
  { label: 'Medium', value: 22 },
  { label: 'Thick', value: 32 },
];

const VIEWBOX_WIDTH = 380;
const VIEWBOX_HEIGHT = 240;

const BASE_TOUCH_RADIUS = 38;
const DOT_SPACING = 8;
const MAX_FORWARD = 25;

// ============================================================
// LETTER SVG PATHS (UPPERCASE)
// ============================================================

const LETTER_PATHS = {
  A: 'M30 10 L5 145 M30 10 L55 145 M14 100 L46 100',
  B: 'M8 10 L8 145 M8 10 L35 10 C52 10 58 20 58 35 C58 50 48 62 35 62 L8 62 M8 62 L36 62 C53 62 60 76 60 94 C60 112 50 145 34 145 L8 145',
  C: 'M55 25 C47 14 38 10 27 10 C10 10 3 32 3 77 C3 122 10 145 27 145 C39 145 48 140 55 128',
  D: 'M8 10 L8 145 M8 10 L32 10 C50 10 58 32 58 77 C58 122 50 145 32 145 L8 145',
  E: 'M55 10 L8 10 L8 145 L55 145 M8 77 L45 77',
  F: 'M55 10 L8 10 L8 145 M8 77 L45 77',
  G: 'M55 28 C48 15 38 10 27 10 C10 10 3 32 3 77 C3 122 12 145 29 145 C43 145 52 133 55 115 L34 115',
  H: 'M8 10 L8 145 M55 10 L55 145 M8 77 L55 77',
  I: 'M30 10 L30 145 M10 10 L50 10 M10 145 L50 145',
  J: 'M50 10 L50 112 C50 135 42 145 28 145 C13 145 5 135 5 116 M10 10 L50 10',
  K: 'M8 10 L8 145 M55 10 L8 77 L55 145',
  L: 'M8 10 L8 145 L55 145',
  M: 'M5 145 L5 10 L30 90 L55 10 L55 145',
  N: 'M8 145 L8 10 L55 145 L55 10',
  O: 'M30 10 C12 10 3 32 3 77 C3 122 12 145 30 145 C48 145 57 122 57 77 C57 32 48 10 30 10',
  P: 'M8 145 L8 10 M8 10 L34 10 C50 10 58 22 58 42 C58 62 50 74 34 74 L8 74',
  Q: 'M30 10 C12 10 3 32 3 77 C3 122 12 145 30 145 C48 145 57 122 57 77 C57 32 48 10 30 10 M40 112 L58 145',
  R: 'M8 145 L8 10 M8 10 L34 10 C50 10 58 22 58 42 C58 62 50 74 34 74 L8 74 M32 74 L58 145',
  S: 'M53 25 C45 14 37 10 26 10 C12 10 5 20 5 35 C5 53 17 63 31 70 C45 77 55 87 55 105 C55 130 43 145 27 145 C15 145 7 139 2 128',
  T: 'M5 10 L55 10 M30 10 L30 145',
  U: 'M8 10 L8 105 C8 132 15 145 30 145 C45 145 52 132 52 105 L52 10',
  V: 'M5 10 L30 145 L55 10',
  W: 'M3 10 L15 145 L30 75 L45 145 L57 10',
  X: 'M5 10 L55 145 M55 10 L5 145',
  Y: 'M5 10 L30 75 L55 10 M30 75 L30 145',
  Z: 'M5 10 L55 10 L5 145 L55 145',
};

// ============================================================
// PURE HELPER FUNCTIONS
// ============================================================

const parseSvgPath = (pathStr) => {
  const commands = [];
  const commandRegex = /([MmLlHhVvCcQqSsTtAaZz])([^MmLlHhVvCcQqSsTtZz]*)/g;
  let match;

  while ((match = commandRegex.exec(pathStr)) !== null) {
    const type = match[1];
    const argsString = match[2];
    const numbers = argsString.match(/-?(?:\d*\.)?\d+(?:[eE][-+]?\d+)?/g);
    const args = numbers ? numbers.map(Number) : [];
    commands.push({ type, args });
  }
  return commands;
};

const samplePathPoints = (commands) => {
  const points = [];
  let currX = 0;
  let currY = 0;
  let startX = 0;
  let startY = 0;

  const addLine = (x, y) => {
    const dx = x - currX;
    const dy = y - currY;
    const distance = Math.hypot(dx, dy);
    const steps = Math.max(2, Math.ceil(distance / 7));

    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      points.push({ x: currX + dx * t, y: currY + dy * t });
    }
    currX = x;
    currY = y;
  };

  for (const command of commands) {
    const { type, args } = command;
    switch (type) {
      case 'M': {
        for (let i = 0; i < args.length; i += 2) {
          currX = args[i];
          currY = args[i + 1];
          startX = currX;
          startY = currY;
          points.push({ x: currX, y: currY });
        }
        break;
      }
      case 'L': {
        for (let i = 0; i < args.length; i += 2) {
          addLine(args[i], args[i + 1]);
        }
        break;
      }
      case 'C': {
        for (let i = 0; i < args.length; i += 6) {
          const cp1x = args[i];
          const cp1y = args[i + 1];
          const cp2x = args[i + 2];
          const cp2y = args[i + 3];
          const destX = args[i + 4];
          const destY = args[i + 5];
          const startCX = currX;
          const startCY = currY;
          const distance = Math.hypot(destX - startCX, destY - startCY);
          const steps = Math.max(8, Math.ceil(distance / 6));

          for (let s = 1; s <= steps; s++) {
            const t = s / steps;
            const mt = 1 - t;
            const x = mt * mt * mt * startCX + 3 * mt * mt * t * cp1x + 3 * mt * t * t * cp2x + t * t * t * destX;
            const y = mt * mt * mt * startCY + 3 * mt * mt * t * cp1y + 3 * mt * t * t * cp2y + t * t * t * destY;
            points.push({ x, y });
          }
          currX = destX;
          currY = destY;
        }
        break;
      }
      case 'Q': {
        for (let i = 0; i < args.length; i += 4) {
          const cpx = args[i];
          const cpy = args[i + 1];
          const destX = args[i + 2];
          const destY = args[i + 3];
          const startCX = currX;
          const startCY = currY;
          const distance = Math.hypot(destX - startCX, destY - startCY);
          const steps = Math.max(6, Math.ceil(distance / 6));

          for (let s = 1; s <= steps; s++) {
            const t = s / steps;
            const mt = 1 - t;
            const x = mt * mt * startCX + 2 * mt * t * cpx + t * t * destX;
            const y = mt * mt * startCY + 2 * mt * t * cpy + t * t * destY;
            points.push({ x, y });
          }
          currX = destX;
          currY = destY;
        }
        break;
      }
      case 'Z':
      case 'z': {
        addLine(startX, startY);
        break;
      }
      default:
        break;
    }
  }
  return points;
};

const resamplePoints = (points, spacing = DOT_SPACING) => {
  if (!points || points.length < 2) return points || [];

  const result = [{ x: points[0].x, y: points[0].y }];
  let previous = points[0];
  let accumulated = 0;

  for (let i = 1; i < points.length; i++) {
    const current = points[i];
    let dx = current.x - previous.x;
    let dy = current.y - previous.y;
    let distance = Math.hypot(dx, dy);
    if (distance === 0) continue;

    while (accumulated + distance >= spacing) {
      const remaining = spacing - accumulated;
      const ratio = remaining / distance;
      const newPoint = {
        x: previous.x + dx * ratio,
        y: previous.y + dy * ratio,
      };
      result.push(newPoint);
      previous = newPoint;
      dx = current.x - previous.x;
      dy = current.y - previous.y;
      distance = Math.hypot(dx, dy);
      accumulated = 0;
      if (distance === 0) break;
    }
    accumulated += distance;
    previous = current;
  }

  const lastPoint = points[points.length - 1];
  const lastResampled = result[result.length - 1];
  if (Math.hypot(lastPoint.x - lastResampled.x, lastPoint.y - lastResampled.y) > spacing * 0.45) {
    result.push({ x: lastPoint.x, y: lastPoint.y });
  }
  return result;
};

const parsePathIntoStrokes = (pathStr) => {
  const commands = parseSvgPath(pathStr);
  const strokeCommandsList = [];
  let currentCommands = [];

  for (const cmd of commands) {
    if ((cmd.type === 'M' || cmd.type === 'm') && currentCommands.length > 0) {
      strokeCommandsList.push(currentCommands);
      currentCommands = [cmd];
    } else {
      currentCommands.push(cmd);
    }
  }
  if (currentCommands.length > 0) strokeCommandsList.push(currentCommands);

  return strokeCommandsList
    .map((cmds) => {
      const sampled = samplePathPoints(cmds);
      return resamplePoints(sampled, DOT_SPACING);
    })
    .filter((stroke) => stroke.length > 0);
};

const TRACE_STROKES_CACHE = {};
const getCharStrokes = (char) => {
  if (!TRACE_STROKES_CACHE[char] && LETTER_PATHS[char]) {
    TRACE_STROKES_CACHE[char] = parsePathIntoStrokes(LETTER_PATHS[char]);
  }
  return TRACE_STROKES_CACHE[char] || [];
};

const WORD_STROKES_CACHE = {};
const getWordStrokes = (word) => {
  if (!word) return [];
  if (WORD_STROKES_CACHE[word]) return WORD_STROKES_CACHE[word];
  const letters = word.split('');
  const count = letters.length;
  const letterWidth = 55;
  const letterHeight = 135;
  const spacing = count <= 3 ? 32 : 22;
  const totalWidth = count * letterWidth + (count - 1) * spacing;
  const startX = (VIEWBOX_WIDTH - totalWidth) / 2;
  const startY = (VIEWBOX_HEIGHT - letterHeight) / 2;

  const strokes = [];
  letters.forEach((char, letterIdx) => {
    const charStrokes = getCharStrokes(char);
    const offsetX = startX + letterIdx * (letterWidth + spacing);
    const offsetY = startY;

    charStrokes.forEach((stroke, strokeIdx) => {
      const translatedStroke = stroke.map((p) => ({
        x: p.x + offsetX,
        y: p.y + offsetY,
        letter: char,
        letterIndex: letterIdx,
        strokeIndex: strokeIdx,
      }));
      if (translatedStroke.length > 0) {
        strokes.push(translatedStroke);
      }
    });
  });

  WORD_STROKES_CACHE[word] = strokes;
  return strokes;
};

const distToSegmentSquared = (p, v, w) => {
  const dx = w.x - v.x;
  const dy = w.y - v.y;
  const l2 = dx * dx + dy * dy;
  if (l2 === 0) return (p.x - v.x) * (p.x - v.x) + (p.y - v.y) * (p.y - v.y);
  let t = ((p.x - v.x) * dx + (p.y - v.y) * dy) / l2;
  t = Math.max(0, Math.min(1, t));
  const projX = v.x + t * dx;
  const projY = v.y + t * dy;
  return (p.x - projX) * (p.x - projX) + (p.y - projY) * (p.y - projY);
};

const distToSegment = (p, v, w) => {
  return Math.sqrt(distToSegmentSquared(p, v, w));
};

const createPathFromPoints = (points) => {
  if (!points || !Array.isArray(points) || points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y} L ${points[0].x + 0.1} ${points[0].y + 0.1}`;
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i++) {
    d += ` L ${points[i].x} ${points[i].y}`;
  }
  return d;
};

// ============================================================
// MAIN COMPONENT
// ============================================================

const WordTracing = ({ onComplete, onBack }) => {
  const navigation = useNavigation();
  const { topInset, bottomInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();

  // 1. All useState hooks - MUST be in same order every render
  const [currentIndex, setCurrentIndex] = useState(0);
  const [activeStrokeIndex, setActiveStrokeIndex] = useState(0);
  const [strokeProgress, setStrokeProgress] = useState(() => getWordStrokes(WORDS[0]).map(() => 0));
  const [selectedColor, setSelectedColor] = useState('#FF4757');
  const [lineWidth, setLineWidth] = useState(22);
  const [strokeColors, setStrokeColors] = useState({});
  const [strokeWidths, setStrokeWidths] = useState({});
  const [completed, setCompleted] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [showHint, setShowHint] = useState(true);
  const [isFingerDown, setIsFingerDown] = useState(false);
  const [isSoundEnabled, setIsSoundEnabled] = useState(getDrawingSoundEnabled);

  // 2. All useRef hooks - MUST be in same order every render
  const canvasSizeRef = useRef({ width: 380, height: 240 });
  const canvasViewRef = useRef(null);
  const canvasOriginRef = useRef({ x: 0, y: 0 });
  const lastTouchPointRef = useRef(null);
  const activeGestureRef = useRef({ startX: 0, startY: 0 });
  const activeStrokeRef = useRef(0);
  const strokeProgressRef = useRef(getWordStrokes(WORDS[0]).map(() => 0));
  const strokeColorsRef = useRef({});
  const strokeWidthsRef = useRef({});
  const selectedColorRef = useRef('#FF4757');
  selectedColorRef.current = selectedColor;
  strokeColorsRef.current = strokeColors;
  strokeWidthsRef.current = strokeWidths;
  const isTracingRef = useRef(false);
  const rafIdRef = useRef(null);
  const mountedRef = useRef(true);
  const timeoutRef = useRef(null);
  const celebrateTimeoutRef = useRef(null);
  const bounceAnim = useRef(new Animated.Value(0)).current;
  const currentStrokesRef = useRef([]);
  const lineWidthRef = useRef(lineWidth);
  lineWidthRef.current = lineWidth;
  const isCelebratingRef = useRef(false);
  const nextHandlerRef = useRef(null);
  const advanceCurrentStrokeRef = useRef(null);
  const strokePathCacheRef = useRef({});
  const isSoundEnabledRef = useRef(getDrawingSoundEnabled());

  // Current word metadata
  const currentWord = WORDS[currentIndex];
  const wordInfo = WORD_DATA[currentWord] || { word: currentWord, emoji: '📝', phonics: currentWord };
  const currentWordProgress = ((currentIndex + 1) / WORDS.length) * 100;

  // 3. All useMemo hooks - MUST be in same order every render
  const currentStrokes = useMemo(() => {
    const raw = getWordStrokes(currentWord);
    return (raw || []).map((s) => s.map((p) => ({ ...p })));
  }, [currentWord]);
  currentStrokesRef.current = currentStrokes;

  // Precomputed O(1) SVG incremental path strings for instant, zero-allocation tracing
  const strokePathLookup = useMemo(() => {
    return currentStrokes.map((stroke) => {
      const lookup = [''];
      if (!stroke || stroke.length === 0) return lookup;
      let d = `M ${stroke[0].x} ${stroke[0].y}`;
      lookup.push(`M ${stroke[0].x} ${stroke[0].y} L ${stroke[0].x + 0.1} ${stroke[0].y + 0.1}`);
      for (let i = 1; i < stroke.length; i++) {
        d += ` L ${stroke[i].x} ${stroke[i].y}`;
        lookup.push(d);
      }
      return lookup;
    });
  }, [currentStrokes]);

  // Check if all strokes are complete - computed value (not a hook)
  const isDrawingComplete = (() => {
    if (strokeProgress.length === 0 || currentStrokes.length === 0) return false;
    if (strokeProgress.length !== currentStrokes.length) return false;
    return strokeProgress.every((progress, index) => {
      const stroke = currentStrokes[index];
      return stroke && stroke.length > 0 ? progress >= stroke.length : false;
    });
  })();

  const handleColorChange = (c) => {
    setSelectedColor(c);
    selectedColorRef.current = c;
    setStrokeColors((prev) => ({ ...prev, [activeStrokeIndex]: c }));
    strokeColorsRef.current[activeStrokeIndex] = c;
  };

  const handleLineWidthChange = (w) => {
    setLineWidth(w);
    lineWidthRef.current = w;
    setStrokeWidths((prev) => ({ ...prev, [activeStrokeIndex]: w }));
    strokeWidthsRef.current[activeStrokeIndex] = w;
  };

  const handleBack = () => {
    try {
      SoundHelper.stop();
    } catch (e) {}
    if (onBack) {
      onBack();
    } else {
      navigation.goBack();
    }
  };

  // Handlers - defined before useEffects so they can be referenced
  const handleClear = () => {
    strokePathCacheRef.current = {};
    if (celebrateTimeoutRef.current) clearTimeout(celebrateTimeoutRef.current);
    const strokes = currentStrokesRef.current;
    const initialProgress = strokes.map(() => 0);
    strokeProgressRef.current = initialProgress;
    setStrokeProgress(initialProgress);
    const currentColor = selectedColorRef.current || '#FF4757';
    const currentW = lineWidthRef.current || 22;
    setStrokeColors({ 0: currentColor });
    setStrokeWidths({ 0: currentW });
    strokeColorsRef.current = { 0: currentColor };
    strokeWidthsRef.current = { 0: currentW };
    activeStrokeRef.current = 0;
    setActiveStrokeIndex(0);
    isTracingRef.current = false;
    lastTouchPointRef.current = null;
    setCompleted(false);
    setShowCelebration(false);
    setShowHint(true);
    setIsFingerDown(false);
    isCelebratingRef.current = false;
    safeSpeak("Good try, sweetie! Let us try again! You can do it!");
  };

  const handleNext = () => {
    // Only allow next if drawing is complete
    if (!isDrawingComplete) return;
    
    if (celebrateTimeoutRef.current) clearTimeout(celebrateTimeoutRef.current);
    setShowCelebration(false);
    isCelebratingRef.current = false;
    
    if (currentIndex >= WORDS.length - 1) {
      strokePathCacheRef.current = {};
      setCurrentIndex(0);
      safeSpeak("Great job, sweetie! Let us start again from the first word!");
      if (onComplete) {
        onComplete({ type: 'word', message: '🎉 Completed all words! Starting again!' });
      }
    } else {
      // Clear current drawing before moving to next
      strokePathCacheRef.current = {};
      const nextIndex = currentIndex + 1;
      const strokes = getWordStrokes(WORDS[nextIndex]);
      const initialProgress = strokes.map(() => 0);
      strokeProgressRef.current = initialProgress;
      setStrokeProgress(initialProgress);
      // Retain selected color and width for next word
      const currentColor = selectedColorRef.current || '#FF4757';
      const currentW = lineWidthRef.current || 22;
      setStrokeColors({ 0: currentColor });
      setStrokeWidths({ 0: currentW });
      strokeColorsRef.current = { 0: currentColor };
      strokeWidthsRef.current = { 0: currentW };
      activeStrokeRef.current = 0;
      setActiveStrokeIndex(0);
      setCompleted(false);
      setIsFingerDown(false);
      isTracingRef.current = false;
      lastTouchPointRef.current = null;
      setShowHint(true);
      isCelebratingRef.current = false;
      
      setCurrentIndex(nextIndex);
    }
  };

  const handlePrevious = () => {
    if (celebrateTimeoutRef.current) clearTimeout(celebrateTimeoutRef.current);
    setShowCelebration(false);
    isCelebratingRef.current = false;
    
    if (currentIndex > 0) {
      // Clear current drawing before moving to previous
      strokePathCacheRef.current = {};
      const prevIndex = currentIndex - 1;
      const strokes = getWordStrokes(WORDS[prevIndex]);
      const initialProgress = strokes.map(() => 0);
      strokeProgressRef.current = initialProgress;
      setStrokeProgress(initialProgress);
      // Retain selected color and width for previous word
      const currentColor = selectedColorRef.current || '#FF4757';
      const currentW = lineWidthRef.current || 22;
      setStrokeColors({ 0: currentColor });
      setStrokeWidths({ 0: currentW });
      strokeColorsRef.current = { 0: currentColor };
      strokeWidthsRef.current = { 0: currentW };
      activeStrokeRef.current = 0;
      setActiveStrokeIndex(0);
      setCompleted(false);
      setIsFingerDown(false);
      isTracingRef.current = false;
      lastTouchPointRef.current = null;
      setShowHint(true);
      isCelebratingRef.current = false;
      
      setCurrentIndex(prevIndex);
    }
  };

  const toggleSound = () => {
    const nextState = !getDrawingSoundEnabled();
    setDrawingSoundEnabled(nextState);
    if (nextState) {
      safeSpeak(`Word ${currentWord}, ${wordInfo.word}`);
    }
  };

  // Store handleNext in ref for use in advanceCurrentStroke
  // This MUST be done before useEffect hooks
  nextHandlerRef.current = handleNext;

  // 4. All useEffect hooks - MUST be in same order every render
  // Sync sound ref & subscribe to shared drawingSoundManager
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

  useEffect(() => {
    if (celebrateTimeoutRef.current) clearTimeout(celebrateTimeoutRef.current);
    strokePathCacheRef.current = {};
    const strokes = getWordStrokes(WORDS[currentIndex]);
    currentStrokesRef.current = strokes;
    const initialProgress = strokes.map(() => 0);
    strokeProgressRef.current = initialProgress;
    setStrokeProgress(initialProgress);
    const currentColor = selectedColorRef.current || '#FF4757';
    const currentW = lineWidthRef.current || 22;
    setStrokeColors({ 0: currentColor });
    setStrokeWidths({ 0: currentW });
    strokeColorsRef.current = { 0: currentColor };
    strokeWidthsRef.current = { 0: currentW };
    activeStrokeRef.current = 0;
    setActiveStrokeIndex(0);
    isTracingRef.current = false;
    lastTouchPointRef.current = null;
    setCompleted(false);
    setShowCelebration(false);
    setShowHint(true);
    setIsFingerDown(false);
    isCelebratingRef.current = false;

    const activeWord = WORDS[currentIndex];
    const info = WORD_DATA[activeWord] || { word: activeWord };
    const speechTimer = setTimeout(() => {
      safeSpeak(`Trace the word ${info.word}! ${activeWord}! Touch and trace each letter!`);
    }, 120);
    return () => clearTimeout(speechTimer);
  }, [currentIndex]);

  useEffect(() => {
    if (showCelebration) {
      Animated.spring(bounceAnim, {
        toValue: 1,
        friction: 4,
        tension: 50,
        useNativeDriver: true,
      }).start();
    } else {
      bounceAnim.setValue(0);
    }
  }, [showCelebration, bounceAnim]);

  useEffect(() => {
    mountedRef.current = true;
    if (Orientation && typeof Orientation.lockToPortrait === 'function') {
      try {
        Orientation.lockToPortrait();
      } catch (e) {
        // ignore
      }
    }
    return () => {
      mountedRef.current = false;
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (celebrateTimeoutRef.current) clearTimeout(celebrateTimeoutRef.current);
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
      try {
        SoundHelper.stop();
      } catch (e) {}
    };
  }, []);

  // Advance Stroke Helper - defined after useEffects
  const advanceCurrentStroke = (strokeIdx, newProgress) => {
    const strokes = currentStrokesRef.current;
    if (!strokes || !strokes[strokeIdx]) return;
    const stroke = strokes[strokeIdx];
    const totalDots = stroke.length || 1;

    const clamped = Math.max(0, Math.min(newProgress, totalDots));
    if (clamped <= strokeProgressRef.current[strokeIdx]) return;

    const currentColor = selectedColorRef.current || '#FF4757';
    const currentW = lineWidthRef.current || 22;

    if (!strokeColorsRef.current[strokeIdx]) {
      setStrokeColors((prev) => ({ ...prev, [strokeIdx]: currentColor }));
      setStrokeWidths((prev) => ({ ...prev, [strokeIdx]: currentW }));
      strokeColorsRef.current[strokeIdx] = currentColor;
      strokeWidthsRef.current[strokeIdx] = currentW;
    }

    strokeProgressRef.current[strokeIdx] = clamped;
    if (mountedRef.current) {
      setStrokeProgress([...strokeProgressRef.current]);
    }

    setShowHint(false);

    if (clamped >= totalDots) {
      const nextStrokeIdx = strokeIdx + 1;
      if (nextStrokeIdx < strokes.length) {
        activeStrokeRef.current = nextStrokeIdx;
        setActiveStrokeIndex(nextStrokeIdx);

        const currentLetter = (stroke[0] && stroke[0].letter) || '';
        const nextLetter = (strokes[nextStrokeIdx] && strokes[nextStrokeIdx][0] && strokes[nextStrokeIdx][0].letter) || '';
        if (nextLetter && nextLetter !== currentLetter) {
          safeSpeak(`Good! Letter ${nextLetter}.`);
        } else {
          safeSpeak('Good!');
        }
      } else {
        // Step 1: Strictly verify that EVERY stroke in this word is 100% finished
        const allStrokesFinished = strokes.length > 0 && strokes.every((st, idx) => {
          const p = idx === strokeIdx ? clamped : (strokeProgressRef.current[idx] || 0);
          return st && st.length > 0 && p >= st.length;
        });

        if (!allStrokesFinished) {
          return;
        }

        setCompleted(true);
        isTracingRef.current = false;
        setIsFingerDown(false);

        // Step 2: Show celebration popup ONLY when genuinely 100% complete
        if (!isCelebratingRef.current) {
          isCelebratingRef.current = true;
          setShowCelebration(true);
        }

        // Speak praise in the background (doesn't block celebration)
        safeSpeak(`Well done, sweetie! You traced the word ${currentWord}! Wonderful!`);

        // Auto-dismiss popup after 1.8 seconds (does NOT navigate away; Next button is unlocked in footer)
        if (celebrateTimeoutRef.current) clearTimeout(celebrateTimeoutRef.current);
        celebrateTimeoutRef.current = setTimeout(() => {
          if (mountedRef.current) {
            setShowCelebration(false);
            isCelebratingRef.current = false;
          }
        }, 1800);
      }
    }
  };
  advanceCurrentStrokeRef.current = advanceCurrentStroke;

  const getViewBoxCoords = (canvasX, canvasY, width, height) => {
    if (!width || !height) return { x: 0, y: 0 };

    const scale = Math.min(width / VIEWBOX_WIDTH, height / VIEWBOX_HEIGHT);
    const offsetX = (width - VIEWBOX_WIDTH * scale) / 2;
    const offsetY = (height - VIEWBOX_HEIGHT * scale) / 2;

    const x = (canvasX - offsetX) / scale;
    const y = (canvasY - offsetY) / scale;
    
    return {
      x: Math.max(0, Math.min(VIEWBOX_WIDTH, x)),
      y: Math.max(0, Math.min(VIEWBOX_HEIGHT, y)),
    };
  };

  // 5. PanResponder (100% accurate, butter-smooth finger tracking - same as Writing screen)
  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false,

        onPanResponderGrant: (e, gestureState) => {
          if (!mountedRef.current || completed || isCelebratingRef.current) return;

          const canvasWidth = canvasSizeRef.current.width;
          const canvasHeight = canvasSizeRef.current.height;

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

          startX = Math.max(0, Math.min(canvasWidth, startX));
          startY = Math.max(0, Math.min(canvasHeight, startY));

          activeGestureRef.current = { startX, startY };

          const pt = getViewBoxCoords(startX, startY, canvasWidth, canvasHeight);
          lastTouchPointRef.current = pt;

          const strokeIdx = activeStrokeRef.current;
          const strokes = currentStrokesRef.current;
          if (!strokes || !strokes[strokeIdx]) return;
          const stroke = strokes[strokeIdx];
          if (!stroke || stroke.length === 0) return;

          const currentP = strokeProgressRef.current[strokeIdx] || 0;
          const START_TOLERANCE = 30; // Finger must touch directly on the word's active dot

          if (currentP === 0) {
            const startDot = stroke[0];
            const endDot = stroke[stroke.length - 1];
            const dStart = startDot ? Math.hypot(pt.x - startDot.x, pt.y - startDot.y) : Infinity;
            const dEnd = endDot ? Math.hypot(pt.x - endDot.x, pt.y - endDot.y) : Infinity;

            // Only start if touch is directly on the start or end dot of the letter
            if (dStart <= START_TOLERANCE || dEnd <= START_TOLERANCE) {
              if (dEnd < dStart && dEnd <= START_TOLERANCE) {
                stroke.reverse();
              }
              isTracingRef.current = true;
              setIsFingerDown(true);
              setShowHint(false);
              advanceCurrentStroke(strokeIdx, 1);
            } else {
              isTracingRef.current = false;
              setIsFingerDown(false);
            }
          } else if (currentP < stroke.length) {
            // Only resume if touch is placed directly back on the current dot of the letter
            const activeDot = stroke[currentP] || stroke[currentP - 1];
            const dActive = activeDot ? Math.hypot(pt.x - activeDot.x, pt.y - activeDot.y) : Infinity;

            if (dActive <= START_TOLERANCE * 1.25) {
              isTracingRef.current = true;
              setIsFingerDown(true);
              setShowHint(false);
            } else {
              isTracingRef.current = false;
              setIsFingerDown(false);
            }
          }
        },

        onPanResponderMove: (e, gestureState) => {
          if (!mountedRef.current || completed || isCelebratingRef.current) return;

          // Do NOT color or trace if touch did not start directly on the word
          if (!isTracingRef.current) return;

          const strokeIdx = activeStrokeRef.current;
          const strokes = currentStrokesRef.current;
          if (!strokes || !strokes[strokeIdx]) return;
          const stroke = strokes[strokeIdx];
          if (!stroke || stroke.length === 0) return;

          let currentP = strokeProgressRef.current[strokeIdx] || 0;
          if (currentP >= stroke.length) return;

          const canvasWidth = canvasSizeRef.current.width;
          const canvasHeight = canvasSizeRef.current.height;

          const canvasX = Math.max(0, Math.min(canvasWidth, activeGestureRef.current.startX + gestureState.dx));
          const canvasY = Math.max(0, Math.min(canvasHeight, activeGestureRef.current.startY + gestureState.dy));
          const pt = getViewBoxCoords(canvasX, canvasY, canvasWidth, canvasHeight);

          const lastPt = lastTouchPointRef.current || pt;
          lastTouchPointRef.current = pt;

          const corridorTolerance = 32;

          let targetP = currentP;
          while (targetP < stroke.length) {
            const dot = stroke[targetP];
            const dSeg = distToSegment(dot, lastPt, pt);
            const dPt = Math.hypot(pt.x - dot.x, pt.y - dot.y);

            if (dSeg <= corridorTolerance || dPt <= corridorTolerance) {
              targetP++;
            } else if (targetP + 1 < stroke.length) {
              const nextDot = stroke[targetP + 1];
              if (
                distToSegment(nextDot, lastPt, pt) <= corridorTolerance ||
                Math.hypot(pt.x - nextDot.x, pt.y - nextDot.y) <= corridorTolerance
              ) {
                targetP += 2;
                continue;
              }
              break;
            } else {
              break;
            }
          }

          // Clean finish near the end of the stroke on fast swipes
          if (targetP >= stroke.length - 4 && stroke.length > 0) {
            const endDot = stroke[stroke.length - 1];
            if (
              Math.hypot(pt.x - endDot.x, pt.y - endDot.y) <= corridorTolerance * 1.3 ||
              distToSegment(endDot, lastPt, pt) <= corridorTolerance * 1.3
            ) {
              targetP = stroke.length;
            }
          }

          if (targetP > currentP) {
            advanceCurrentStroke(strokeIdx, targetP);
          }
        },

        onPanResponderRelease: () => {
          isTracingRef.current = false;
          setIsFingerDown(false);
          lastTouchPointRef.current = null;
        },

        onPanResponderTerminate: () => {
          isTracingRef.current = false;
          setIsFingerDown(false);
          lastTouchPointRef.current = null;
        },
      }),
    [completed]
  );

  // 6. Computed values for rendering - after all hooks
  const activeStroke = currentStrokes[activeStrokeIndex];
  const activeDotIdx = strokeProgress[activeStrokeIndex] || 0;
  const currentTargetDot =
    !completed && !isDrawingComplete && activeStroke && activeDotIdx < activeStroke.length
      ? activeStroke[activeDotIdx]
      : null;

  // Memoized Header: avoids re-rendering during 60/120Hz finger tracing
  const headerElement = useMemo(
    () => (
      <View style={[styles.header, { minHeight: headerMinHeight, paddingTop: headerPaddingTop, paddingBottom: headerPaddingBottom,}]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={handleBack}
          activeOpacity={0.7}
        >
          <Icon name="arrow-back" size={28} color="#FFFFFF" />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>📝 Word Tracing</Text>
          <Text style={styles.headerSubtitle}>Trace each letter • Touch & drag</Text>
        </View>

        <TouchableOpacity
          style={[styles.soundButton, !isSoundEnabled && styles.soundButtonMuted]}
          onPress={toggleSound}
          activeOpacity={0.7}
          accessibilityLabel={isSoundEnabled ? 'Sound On' : 'Sound Off'}
        >
          <Icon
            name={isSoundEnabled ? 'volume-up' : 'volume-off'}
            size={24}
            color="#FFFFFF"
          />
          <View style={[styles.soundBadge, { backgroundColor: isSoundEnabled ? '#2ED573' : '#FF4757' }]}>
            <Text style={styles.soundBadgeText}>{isSoundEnabled ? 'ON' : 'OFF'}</Text>
          </View>
        </TouchableOpacity>
      </View>
    ),
    [isSoundEnabled]
  );

  // Memoized Word Card
  const wordCardElement = useMemo(
    () => (
      <TouchableOpacity
        style={styles.phonicsCard}
        onPress={() => safeSpeak(`${currentWord}! ${wordInfo.phonics || wordInfo.word}`)}
        activeOpacity={0.8}
      >
        <View style={styles.phonicsLetterBadge}>
          <Text style={styles.letterBig}>{currentWord}</Text>
        </View>
        <View style={styles.phonicsInfo}>
          <Text style={styles.phonicsWordTitle}>
            Word <Text style={styles.boldLetter}>{currentWord}</Text> is{' '}
            <Text style={styles.boldWord}>{wordInfo.word}</Text>
          </Text>
          <Text style={styles.phonicsSub}>Touch dot and trace each letter</Text>
        </View>
        <Text style={styles.phonicsEmoji}>{wordInfo.emoji}</Text>
      </TouchableOpacity>
    ),
    [currentWord, wordInfo]
  );

  // Memoized Tools Bar
  const toolsBarElement = useMemo(
    () => (
      <View style={styles.toolsBar}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.colorScroll}
          keyboardShouldPersistTaps="handled"
        >
          {COLORS.map((c) => {
            const isSelected = selectedColor === c.color;
            return (
              <TouchableOpacity
                key={c.color}
                style={[
                  styles.colorBlob,
                  { backgroundColor: c.color },
                  isSelected && (c.color === '#000000' ? styles.colorBlobSelectedDark : styles.colorBlobSelected),
                ]}
                onPress={() => handleColorChange(c.color)}
                activeOpacity={0.7}
              >
                {isSelected && <Text style={styles.checkWhite}>✓</Text>}
              </TouchableOpacity>
            );
          })}
        </ScrollView>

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
                  onPress={() => handleLineWidthChange(opt.value)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.presetText, isSelected && styles.presetTextSelected]}>
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={[styles.stepperContainer, { height: 40 }]}>
            <TouchableOpacity
              style={[styles.stepBtn, { height: 34, width: 34 }]}
              onPress={() => handleLineWidthChange(Math.max(lineWidth - 4, 12))}
              activeOpacity={0.6}
            >
              <Text style={styles.stepBtnText}>–</Text>
            </TouchableOpacity>

            <View style={styles.stepValueBadge}>
              <View
                style={[
                  styles.stepDotPreview,
                  { width: Math.min(lineWidth / 2, 14), height: Math.min(lineWidth / 2, 14), backgroundColor: selectedColor },
                ]}
              />
              <Text style={styles.stepValueText}>{lineWidth}px</Text>
            </View>

            <TouchableOpacity
              style={[styles.stepBtn, styles.stepBtnAdd]}
              onPress={() => handleLineWidthChange(Math.min(lineWidth + 4, 50))}
              activeOpacity={0.6}
            >
              <Text style={[styles.stepBtnText, { color: '#FFFFFF' }]}>+</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    ),
    [selectedColor, lineWidth]
  );

  // Memoized Footer Controls
  const footerElement = useMemo(
    () => (
      <View style={styles.footerControls}>
        <TouchableOpacity
          style={[
            styles.kidBtn,
            styles.btnPrev,
            currentIndex === 0 && styles.btnPrevDisabled,
          ]}
          disabled={currentIndex === 0}
          onPress={handlePrevious}
          activeOpacity={0.7}
        >
          <Icon name="arrow-back" size={22} color="#FFFFFF" />
          <Text style={styles.kidBtnText}>Previous</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.kidBtn, styles.btnClear]}
          onPress={handleClear}
          activeOpacity={0.7}
        >
          <Icon name="refresh" size={22} color="#FFFFFF" />
          <Text style={styles.kidBtnText}>Clear</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.kidBtn,
            isDrawingComplete ? styles.btnNextComplete : styles.btnNextLocked,
          ]}
          disabled={!isDrawingComplete}
          onPress={handleNext}
          activeOpacity={0.7}
        >
          <Text style={styles.kidBtnText}>
            {isDrawingComplete ? 'Next ⭐' : 'Next 🔒'}
          </Text>
          <Icon
            name={isDrawingComplete ? 'arrow-forward' : 'lock-outline'}
            size={22}
            color="#FFFFFF"
          />
        </TouchableOpacity>
      </View>
    ),
    [currentIndex, isDrawingComplete]
  );

  // Memoized Progress Bar
  const progressBarElement = useMemo(
    () => (
      <View style={styles.progressContainer}>
        <View style={styles.progressHeader}>
          <Text style={styles.progressLabel}>Word Learning</Text>
          <Text style={styles.progressValue}>{currentIndex + 1} of {WORDS.length}</Text>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${currentWordProgress}%` }]} />
        </View>
      </View>
    ),
    [currentIndex, currentWordProgress]
  );

  return (
    <View style={[styles.container, { paddingBottom: Math.max(bottomInset, 8) }]}>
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
      {/* 1. HEADER (MEMOIZED) */}
      {headerElement}

      {/* 2. WORD CARD (MEMOIZED) */}
      {wordCardElement}

      {/* 3. TOOLBAR (MEMOIZED) */}
      {toolsBarElement}

      {/* 4. DRAWING CANVAS */}
      <View
        ref={canvasViewRef}
        style={[
          styles.drawingPaper,
          isFingerDown && styles.drawingPaperActive,
          completed && styles.drawingPaperCompleted,
        ]}
        onLayout={(e) => {
          const { width, height } = e.nativeEvent.layout;
          if (width > 0 && height > 0) {
            canvasSizeRef.current = { width: Math.round(width), height: Math.round(height) };
            if (canvasViewRef.current && canvasViewRef.current.measureInWindow) {
              canvasViewRef.current.measureInWindow((x, y) => {
                if (typeof x === 'number' && typeof y === 'number' && !isNaN(x) && !isNaN(y)) {
                  canvasOriginRef.current = { x: Math.round(x), y: Math.round(y) };
                }
              });
            }
          }
        }}
      >
        <Svg
          width="100%"
          height="100%"
          viewBox={`0 0 ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`}
          preserveAspectRatio="xMidYMid meet"
          pointerEvents="none"
        >
          {/* Faint Complete Guide Strokes in Background */}
          {currentStrokes.map((stroke, strokeIdx) => {
            const pathD = createPathFromPoints(stroke);
            if (!pathD) return null;
            return (
              <React.Fragment key={`guide-group-${strokeIdx}`}>
                <Path
                  d={pathD}
                  fill="none"
                  stroke="#F1F5F9"
                  strokeWidth={Math.max(lineWidth + 10, 30)}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <Path
                  d={pathD}
                  fill="none"
                  stroke="#94A3B8"
                  strokeWidth={5}
                  strokeDasharray="4,10"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={0.7}
                />
              </React.Fragment>
            );
          })}

          {/* TRACED STROKES DRAWN BY CHILD (100% matched to writing screen logic) */}
          {currentStrokes.map((stroke, idx) => {
            const count = strokeProgress[idx] || 0;
            if (count === 0) return null;
            const pathD = createPathFromPoints(stroke.slice(0, count));
            if (!pathD) return null;

            const strokeColor = strokeColors[idx] || selectedColor;
            const strokeW = strokeWidths[idx] || lineWidth;

            return (
              <G key={`traced-stroke-${idx}`}>
                <Path
                  d={pathD}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth={strokeW}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={0.96}
                />
                <Path
                  d={pathD}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth={Math.max(3, strokeW * 0.22)}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={0.35}
                />
              </G>
            );
          })}

          {/* Guide Start Target Indicator (Shown only when not tracing) */}
          {!isFingerDown && currentTargetDot && (
            <G pointerEvents="none">
              <Circle
                cx={currentTargetDot.x}
                cy={currentTargetDot.y}
                r={20}
                fill={selectedColor}
                opacity={0.22}
              />
              <Circle
                cx={currentTargetDot.x}
                cy={currentTargetDot.y}
                r={11}
                fill={selectedColor}
                opacity={0.95}
              />
              <Circle
                cx={currentTargetDot.x - 3}
                cy={currentTargetDot.y - 3}
                r={3}
                fill="#FFFFFF"
              />
            </G>
          )}
        </Svg>

        {/* HINT */}
        {showHint && !completed && (strokeProgress[0] || 0) === 0 && (
          <View style={styles.hintBubble} pointerEvents="none">
            <Text style={styles.hintBubbleText}>👆 Touch dot & drag to draw!</Text>
          </View>
        )}

        {/* CELEBRATION BOX - CLEAN, MINIMAL WELL DONE */}
        {showCelebration && (
          <Animated.View
            style={[
              styles.celebrateOverlay,
              {
                transform: [{ scale: bounceAnim }],
              },
            ]}
            pointerEvents="none"
          >
            <View style={styles.celebrateCard}>
              <Text style={styles.celebrateStars}>⭐ 🌟 ⭐</Text>
              <Text style={styles.celebrateTitle}>Well Done!</Text>
            </View>
          </Animated.View>
        )}

        {/* DEDICATED TRANSPARENT TOUCH GESTURE OVERLAY (LEAF VIEW, NO TARGET-SWAPPING) */}
        <View
          style={StyleSheet.absoluteFill}
          collapsable={false}
          {...panResponder.panHandlers}
        />
      </View>

      {/* 5. FOOTER (MEMOIZED) */}
      {footerElement}

      {/* 6. PROGRESS (MEMOIZED) */}
      {progressBarElement}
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
  headerCenter: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  headerSubtitle: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.92)',
    marginTop: 1,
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
  phonicsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 12,
    marginTop: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: '#E2E8F0',
    elevation: 2,
  },
  phonicsLetterBadge: {
    minWidth: 70,
    paddingHorizontal: 10,
    height: 56,
    borderRadius: 18,
    backgroundColor: '#F1ECFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  letterBig: {
    fontSize: 26,
    fontWeight: 'bold',
    letterSpacing: 2,
    color: THEME_COLOR,
  },
  phonicsInfo: {
    flex: 1,
  },
  phonicsWordTitle: {
    fontSize: 18,
    color: '#1E293B',
  },
  boldLetter: {
    fontWeight: 'bold',
    fontSize: 20,
    color: THEME_COLOR,
  },
  boldWord: {
    fontWeight: 'bold',
    fontSize: 20,
    color: THEME_COLOR,
  },
  phonicsSub: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 2,
  },
  phonicsEmoji: {
    fontSize: 36,
  },
  toolsBar: {
    paddingHorizontal: 12,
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
  colorBlobSelectedDark: {
    borderWidth: 3.5,
    borderColor: '#FFD700',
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
    borderColor: THEME_COLOR,
    backgroundColor: '#F1ECFF',
    elevation: 1,
  },
  presetText: {
    fontSize: 11,
    color: '#64748B',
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
    backgroundColor: THEME_COLOR,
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
  drawingPaper: {
    flex: 1,
    marginHorizontal: 12,
    marginVertical: 4,
    minHeight: 200,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 2.5,
    borderColor: '#CBD5E1',
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
  },
  drawingPaperActive: {
    borderColor: THEME_COLOR,
  },
  drawingPaperCompleted: {
    borderColor: '#2ED573',
  },
  hintBubble: {
    position: 'absolute',
    bottom: 12,
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 18,
    backgroundColor: THEME_COLOR,
    elevation: 4,
  },
  hintBubbleText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  celebrateOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.35)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 20,
  },
  celebrateCard: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 36,
    paddingVertical: 20,
    borderRadius: 24,
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#10B981',
    elevation: 8,
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  celebrateStars: {
    fontSize: 28,
    marginBottom: 6,
    letterSpacing: 4,
  },
  celebrateTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#10B981',
    letterSpacing: 0.5,
  },
  footerControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 6,
    gap: 8,
  },
  kidBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 22,
    gap: 6,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
  },
  btnPrev: {
    backgroundColor: '#3B82F6',
  },
  btnPrevDisabled: {
    backgroundColor: '#94A3B8',
    opacity: 0.45,
    elevation: 0,
  },
  btnClear: {
    backgroundColor: '#F59E0B',
  },
  btnNextComplete: {
    backgroundColor: '#10B981',
    elevation: 6,
    shadowColor: '#10B981',
    shadowOpacity: 0.4,
  },
  btnNextLocked: {
    backgroundColor: '#A78BFA',
    opacity: 0.65,
    elevation: 0,
  },
  kidBtnText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
    letterSpacing: 0.3,
  },
  btnClearText: {
    fontWeight: 'bold',
    fontSize: 15,
    color: '#FFFFFF',
  },
  progressContainer: {
    paddingHorizontal: 16,
    paddingVertical: 4,
    marginBottom: 4,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  progressLabel: {
    fontSize: 11,
    color: '#64748B',
  },
  progressValue: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#334155',
  },
  progressTrack: {
    height: 7,
    backgroundColor: '#E2E8F0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
    backgroundColor: THEME_COLOR,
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

export default WordTracing;