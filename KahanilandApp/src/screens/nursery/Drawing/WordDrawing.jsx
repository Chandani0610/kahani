// src/screens/nursery/Drawing/WordDrawing.jsx
// Nursery Words Tracing - Exactly matching LKG Reference Implementation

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
  Platform,
} from 'react-native';

import { useNavigation, useFocusEffect } from '@react-navigation/native';
import Svg, { Path, Circle, G } from 'react-native-svg';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import Orientation from 'react-native-orientation-locker';
import SoundHelper from '../../../utils/SoundHelper';
import { safeStorage } from '../../../utils/storage';
import { sessionService } from '../../../services/sessionService';
import { useScreenInsets } from '../../../hooks/useScreenInsets';

export const WORD_DRAWING_STORAGE_KEY = '@kahaniland_nursery_word_drawing';

// ============================================================
// CONSTANTS & WORD METRICS (MATCHING LKG)
// ============================================================

const THEME_COLOR = '#6C48DF';

const WORDS = ['CAT', 'DOG', 'SUN', 'CAR', 'BIRD', 'FISH', 'TREE', 'MOON'];

const WORD_DATA = {
  CAT: { word: 'Cat', emoji: '🐱', phonics: 'C - A - T spells Cat', hindi: 'बिल्ली' },
  DOG: { word: 'Dog', emoji: '🐶', phonics: 'D - O - G spells Dog', hindi: 'कुत्ता' },
  SUN: { word: 'Sun', emoji: '☀️', phonics: 'S - U - N spells Sun', hindi: 'सूरज' },
  CAR: { word: 'Car', emoji: '🚗', phonics: 'C - A - R spells Car', hindi: 'गाड़ी' },
  BIRD: { word: 'Bird', emoji: '🐦', phonics: 'B - I - R - D spells Bird', hindi: 'चिड़िया' },
  FISH: { word: 'Fish', emoji: '🐟', phonics: 'F - I - S - H spells Fish', hindi: 'मछली' },
  TREE: { word: 'Tree', emoji: '🌳', phonics: 'T - R - E - E spells Tree', hindi: 'पेड़' },
  MOON: { word: 'Moon', emoji: '🌙', phonics: 'M - O - O - N spells Moon', hindi: 'चाँद' },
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

const BASE_TOUCH_RADIUS = 42;
const DOT_SPACING = 6;

// ---------- LETTER SVG PATHS (MATCHING LKG WORD TRACING) ----------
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
// PURE SVG PATH PARSING & SAMPLING (EXACTLY MATCHING LKG)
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
      strokes.push(translatedStroke);
    });
  });
  WORD_STROKES_CACHE[word] = strokes;
  return strokes;
};

const distToSegment = (p, v, w) => {
  const dx = w.x - v.x;
  const dy = w.y - v.y;
  const l2 = dx * dx + dy * dy;
  if (l2 === 0) return Math.hypot(p.x - v.x, p.y - v.y);
  let t = ((p.x - v.x) * dx + (p.y - v.y) * dy) / l2;
  t = Math.max(0, Math.min(1, t));
  const projX = v.x + t * dx;
  const projY = v.y + t * dy;
  return Math.hypot(p.x - projX, p.y - projY);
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

// Quadratic Bezier smoothing for silky smooth continuous stroke paths
const createSmoothPath = (points) => {
  if (!points || !Array.isArray(points) || points.length === 0) return '';
  if (points.length === 1) {
    const pt = points[0];
    return `M ${pt.x.toFixed(1)} ${pt.y.toFixed(1)} L ${(pt.x + 0.1).toFixed(1)} ${(pt.y + 0.1).toFixed(1)}`;
  }
  if (points.length === 2) {
    return `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)} L ${points[1].x.toFixed(1)} ${points[1].y.toFixed(1)}`;
  }

  let path = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 1; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const midX = (p0.x + p1.x) / 2;
    const midY = (p0.y + p1.y) / 2;
    path += ` Q ${p0.x.toFixed(1)} ${p0.y.toFixed(1)} ${midX.toFixed(1)} ${midY.toFixed(1)}`;
  }
  const last = points[points.length - 1];
  path += ` L ${last.x.toFixed(1)} ${last.y.toFixed(1)}`;
  return path;
};

// ============================================================
// MAIN COMPONENT
// ============================================================

const WordDrawing = ({ onComplete, onBack }) => {
  // 1. Navigation & Screen insets safely
  const navigation = useNavigation();
  const { topInset = 0, bottomInset = 0, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();

  // 2. All useState hooks grouped together
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedColor, setSelectedColor] = useState('#6C48DF');
  const [lineWidth, setLineWidth] = useState(22);
  const [activeStrokeIndex, setActiveStrokeIndex] = useState(0);
  const [strokeProgress, setStrokeProgress] = useState([]);
  const [strokeColors, setStrokeColors] = useState({});
  const [strokeWidths, setStrokeWidths] = useState({});
  const [isFingerDown, setIsFingerDown] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [showHint, setShowHint] = useState(true);

  const [voiceLang, setVoiceLang] = useState(
    SoundHelper.getVoiceLanguage ? SoundHelper.getVoiceLanguage() : 'en'
  );

  const [isSoundEnabled, setIsSoundEnabled] = useState(
    SoundHelper.isSoundEnabled ? SoundHelper.isSoundEnabled() : true
  );

  const [completedWords, setCompletedWords] = useState([]);

  // 3. All useRef hooks grouped together
  const currentIndexRef = useRef(0);
  currentIndexRef.current = currentIndex;
  const completedWordsRef = useRef([]);
  completedWordsRef.current = completedWords;
  const completedRef = useRef(false);
  completedRef.current = completed;
  const advanceCurrentStrokeRef = useRef(null);

  const canvasViewRef = useRef(null);
  const canvasOriginRef = useRef({ x: 0, y: 0 });
  const canvasSizeRef = useRef({ width: 380, height: 240 });
  const activeStrokeRef = useRef(0);
  const strokeProgressRef = useRef([]);
  const strokeColorsRef = useRef({});
  const strokeWidthsRef = useRef({});
  const selectedColorRef = useRef(selectedColor);
  selectedColorRef.current = selectedColor;
  const isTracingRef = useRef(false);
  const activeGestureRef = useRef({ startX: 0, startY: 0 });
  const lastTouchPointRef = useRef(null);
  const rafIdRef = useRef(null);
  const mountedRef = useRef(true);
  const celebrateTimeoutRef = useRef(null);
  const bounceAnim = useRef(new Animated.Value(0)).current;
  const currentStrokesRef = useRef([]);
  const lineWidthRef = useRef(lineWidth);
  lineWidthRef.current = lineWidth;
  const isCelebratingRef = useRef(false);

  // 4. Word metrics and callbacks
  const currentWord = WORDS[currentIndex] || 'CAT';
  const wordData = useMemo(
    () => WORD_DATA[currentWord] || { word: currentWord, emoji: '📝', phonics: currentWord, hindi: '' },
    [currentWord]
  );
  const currentWordProgress = ((currentIndex + 1) / WORDS.length) * 100;

  const getUserId = useCallback(() => {
    try {
      return sessionService?.getCurrentUser?.()?.id || null;
    } catch (e) {
      return null;
    }
  }, []);

  const safeSpeak = useCallback((text) => {
    try {
      if (SoundHelper.isSoundEnabled && !SoundHelper.isSoundEnabled()) return;
      SoundHelper.speak(text);
    } catch (_) {}
  }, []);

  const safePopSound = useCallback(() => {
    try {
      if (SoundHelper.playPopSound) SoundHelper.playPopSound();
    } catch (_) {}
  }, []);

  // Save progress helper
  const saveProgress = useCallback(async (completedList, activeIdx) => {
    try {
      const idx = typeof activeIdx === 'number' ? activeIdx : currentIndexRef.current;
      const payload = {
        completedWords: completedList || completedWordsRef.current || [],
        currentIndex: idx,
        lastUpdated: Date.now(),
      };
      await safeStorage.setItem(WORD_DRAWING_STORAGE_KEY, payload);
      const uid = getUserId();
      if (uid) {
        await safeStorage.setItem(`${WORD_DRAWING_STORAGE_KEY}_user_${uid}`, payload);
      }
    } catch (err) {
      console.warn('[WordDrawing] Failed to save progress:', err);
    }
  }, [getUserId]);

  // Load saved progress helper
  const loadSavedProgress = useCallback(async () => {
    try {
      const uid = getUserId();
      let raw = null;
      if (uid) {
        raw = await safeStorage.getItem(`${WORD_DRAWING_STORAGE_KEY}_user_${uid}`);
      }
      if (!raw) {
        raw = await safeStorage.getItem(WORD_DRAWING_STORAGE_KEY);
      }
      if (raw) {
        const data = typeof raw === 'string' ? JSON.parse(raw) : raw;
        if (data && mountedRef.current) {
          const savedCompleted = Array.isArray(data.completedWords) ? data.completedWords : [];
          const savedIdx = typeof data.currentIndex === 'number' ? data.currentIndex : 0;
          if (savedCompleted.length > 0) {
            setCompletedWords(savedCompleted);
            completedWordsRef.current = savedCompleted;
          }
          if (savedIdx >= 0 && savedIdx < WORDS.length) {
            setCurrentIndex(savedIdx);
          }
        }
      }
    } catch (err) {
      console.warn('[WordDrawing] Failed to load progress:', err);
    }
  }, [getUserId]);

  // 5. Memorized current strokes & completion check
  const currentStrokes = useMemo(() => {
    const raw = getWordStrokes(currentWord);
    return (raw || []).map((s) => s.map((p) => ({ ...p })));
  }, [currentWord]);
  currentStrokesRef.current = currentStrokes;

  // Precomputed O(1) SVG smooth path strings for instant zero-allocation tracing
  const strokePathLookup = useMemo(() => {
    return currentStrokes.map((stroke) => {
      const lookup = [''];
      if (!stroke || stroke.length === 0) return lookup;
      for (let count = 1; count <= stroke.length; count++) {
        lookup.push(createSmoothPath(stroke.slice(0, count)));
      }
      return lookup;
    });
  }, [currentStrokes]);

  const isDrawingComplete = useMemo(() => {
    if (strokeProgress.length === 0 || currentStrokes.length === 0) return false;
    if (strokeProgress.length !== currentStrokes.length) return false;
    return strokeProgress.every((prog, idx) => {
      const stroke = currentStrokes[idx];
      return stroke && stroke.length > 0 ? prog >= stroke.length : false;
    });
  }, [strokeProgress, currentStrokes]);

  // ViewBox coordinate converter: maps canvas layout coordinates to viewBox space
  const getViewBoxCoords = useCallback((canvasX, canvasY) => {
    const canvasW = canvasSizeRef.current.width || VIEWBOX_WIDTH;
    const canvasH = canvasSizeRef.current.height || VIEWBOX_HEIGHT;

    const scale = Math.min(canvasW / VIEWBOX_WIDTH, canvasH / VIEWBOX_HEIGHT);
    const offsetX = (canvasW - VIEWBOX_WIDTH * scale) / 2;
    const offsetY = (canvasH - VIEWBOX_HEIGHT * scale) / 2;

    return {
      x: Math.max(0, Math.min(VIEWBOX_WIDTH, (canvasX - offsetX) / scale)),
      y: Math.max(0, Math.min(VIEWBOX_HEIGHT, (canvasY - offsetY) / scale)),
    };
  }, []);

  // 6. Stable PanResponder (butter-smooth, finger-accurate tracing)
  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false,

        onPanResponderGrant: (e, gestureState) => {
          if (!mountedRef.current || completedRef.current || isCelebratingRef.current) return;

          const canvasW = canvasSizeRef.current.width || VIEWBOX_WIDTH;
          const canvasH = canvasSizeRef.current.height || VIEWBOX_HEIGHT;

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

          startX = Math.max(0, Math.min(canvasW, startX));
          startY = Math.max(0, Math.min(canvasH, startY));

          activeGestureRef.current = { startX, startY };

          const pt = getViewBoxCoords(startX, startY);
          lastTouchPointRef.current = pt;
          setIsFingerDown(true);
          setShowHint(false);

          const strokes = currentStrokesRef.current;
          if (!strokes || strokes.length === 0) return;

          const currentIdx = activeStrokeRef.current;
          const currentP = strokeProgressRef.current[currentIdx] || 0;
          const tolerance = Math.max(46, BASE_TOUCH_RADIUS + (lineWidthRef.current - 22) * 0.4);

          // Find candidate stroke to trace:
          // 1. If active stroke is in-progress (0 < currentP < length), check if touch is near it
          let chosenStrokeIdx = -1;
          const activeStroke = strokes[currentIdx];
          if (activeStroke && currentP > 0 && currentP < activeStroke.length) {
            const minCheck = Math.max(0, currentP - 6);
            const maxCheck = Math.min(activeStroke.length - 1, currentP + 14);
            for (let i = minCheck; i <= maxCheck; i++) {
              if (Math.hypot(pt.x - activeStroke[i].x, pt.y - activeStroke[i].y) <= tolerance * 1.35) {
                chosenStrokeIdx = currentIdx;
                break;
              }
            }
          }

          // 2. If not continuing active stroke, find nearest unfinished stroke for current letter
          if (chosenStrokeIdx === -1) {
            const currentLetterIdx = activeStroke ? (activeStroke[0]?.letterIndex ?? 0) : 0;
            let bestDist = Infinity;
            let bestIdx = -1;
            let shouldReverse = false;

            strokes.forEach((st, idx) => {
              const prog = strokeProgressRef.current[idx] || 0;
              if (prog >= st.length) return; // already finished
              if (st[0]?.letterIndex !== currentLetterIdx) return; // stay on active letter

              const startDot = st[0];
              const endDot = st[st.length - 1];
              const dStart = startDot ? Math.hypot(pt.x - startDot.x, pt.y - startDot.y) : Infinity;
              const dEnd = endDot ? Math.hypot(pt.x - endDot.x, pt.y - endDot.y) : Infinity;
              const minD = Math.min(dStart, dEnd);

              if (minD < bestDist && minD <= tolerance) {
                bestDist = minD;
                bestIdx = idx;
                shouldReverse = (prog === 0 && dEnd < dStart && dEnd <= tolerance);
              }
            });

            if (bestIdx !== -1) {
              chosenStrokeIdx = bestIdx;
              if (shouldReverse) {
                strokes[bestIdx].reverse();
              }
              activeStrokeRef.current = bestIdx;
              setActiveStrokeIndex(bestIdx);
            }
          }

          // 3. If a valid stroke was touched, mark tracing active and advance
          if (chosenStrokeIdx !== -1) {
            isTracingRef.current = true;
            const stroke = strokes[chosenStrokeIdx];
            const p = strokeProgressRef.current[chosenStrokeIdx] || 0;
            if (p === 0) {
              if (advanceCurrentStrokeRef.current) {
                advanceCurrentStrokeRef.current(chosenStrokeIdx, 1);
              }
            } else {
              let nearestP = p;
              const searchEnd = Math.min(stroke.length, p + 14);
              for (let i = p; i < searchEnd; i++) {
                if (Math.hypot(pt.x - stroke[i].x, pt.y - stroke[i].y) <= tolerance) {
                  nearestP = i + 1;
                }
              }
              if (nearestP > p && advanceCurrentStrokeRef.current) {
                advanceCurrentStrokeRef.current(chosenStrokeIdx, nearestP);
              }
            }
          } else {
            isTracingRef.current = false;
          }
        },

        onPanResponderMove: (e, gestureState) => {
          if (!mountedRef.current || completedRef.current || isCelebratingRef.current) return;

          const canvasW = canvasSizeRef.current.width || VIEWBOX_WIDTH;
          const canvasH = canvasSizeRef.current.height || VIEWBOX_HEIGHT;

          const gesture = activeGestureRef.current;
          let curX, curY;
          if (gesture && typeof gesture.startX === 'number') {
            curX = gesture.startX + (gestureState?.dx || 0);
            curY = gesture.startY + (gestureState?.dy || 0);
          } else if (typeof e.nativeEvent.locationX === 'number' && !isNaN(e.nativeEvent.locationX)) {
            curX = e.nativeEvent.locationX;
            curY = e.nativeEvent.locationY;
          } else {
            curX = (e.nativeEvent.pageX || 0) - (canvasOriginRef.current?.x || 0);
            curY = (e.nativeEvent.pageY || 0) - (canvasOriginRef.current?.y || 0);
          }

          curX = Math.max(0, Math.min(canvasW, curX));
          curY = Math.max(0, Math.min(canvasH, curY));

          const pt = getViewBoxCoords(curX, curY);
          const lastPt = lastTouchPointRef.current || pt;
          lastTouchPointRef.current = pt;

          const strokes = currentStrokesRef.current;
          if (!strokes || strokes.length === 0) return;

          const strokeIdx = activeStrokeRef.current;
          const stroke = strokes[strokeIdx];
          if (!stroke || stroke.length === 0) return;

          const currentP = strokeProgressRef.current[strokeIdx] || 0;
          if (currentP >= stroke.length) return;

          const tolerance = Math.max(46, BASE_TOUCH_RADIUS + (lineWidthRef.current - 22) * 0.4);

          // If not currently tracing, see if touch has entered near current dot
          if (!isTracingRef.current) {
            const targetDot = stroke[currentP] || stroke[0];
            if (targetDot) {
              const d = Math.hypot(pt.x - targetDot.x, pt.y - targetDot.y);
              const dSeg = distToSegment(targetDot, lastPt, pt);
              if (Math.min(d, dSeg) <= tolerance * 1.25) {
                isTracingRef.current = true;
              }
            }
            if (!isTracingRef.current) return;
          }

          // Smooth forward progression along the stroke:
          let targetP = currentP;
          const maxSearch = Math.min(stroke.length, currentP + 28);
          for (let i = currentP; i < maxSearch; i++) {
            const dot = stroke[i];
            const dPt = Math.hypot(pt.x - dot.x, pt.y - dot.y);
            const dSeg = distToSegment(dot, lastPt, pt);
            const minDist = Math.min(dPt, dSeg);

            if (minDist <= tolerance) {
              targetP = i + 1;
            } else if (i + 1 < maxSearch) {
              // Check lookahead for curved letters / rapid swipe
              const nextDot = stroke[i + 1];
              const dNextPt = Math.hypot(pt.x - nextDot.x, pt.y - nextDot.y);
              const dNextSeg = distToSegment(nextDot, lastPt, pt);
              if (Math.min(dNextPt, dNextSeg) <= tolerance) {
                targetP = i + 2;
                i++; // skip over
                continue;
              }
              break;
            } else {
              break;
            }
          }

          // Clean snap when close to end of stroke
          if (targetP >= stroke.length - 4 && stroke.length > 0) {
            const endDot = stroke[stroke.length - 1];
            if (
              Math.hypot(pt.x - endDot.x, pt.y - endDot.y) <= tolerance * 1.4 ||
              distToSegment(endDot, lastPt, pt) <= tolerance * 1.4
            ) {
              targetP = stroke.length;
            }
          }

          if (targetP > currentP && advanceCurrentStrokeRef.current) {
            advanceCurrentStrokeRef.current(strokeIdx, targetP);
          }
        },

        onPanResponderRelease: () => {
          if (rafIdRef.current) {
            cancelAnimationFrame(rafIdRef.current);
            rafIdRef.current = null;
          }
          if (mountedRef.current) {
            setStrokeProgress([...strokeProgressRef.current]);
          }
          isTracingRef.current = false;
          setIsFingerDown(false);
          lastTouchPointRef.current = null;
          activeGestureRef.current = null;
        },

        onPanResponderTerminate: () => {
          if (rafIdRef.current) {
            cancelAnimationFrame(rafIdRef.current);
            rafIdRef.current = null;
          }
          if (mountedRef.current) {
            setStrokeProgress([...strokeProgressRef.current]);
          }
          isTracingRef.current = false;
          setIsFingerDown(false);
          lastTouchPointRef.current = null;
          activeGestureRef.current = null;
        },
      }),
    [getViewBoxCoords]
  );

  // 7. Effects & Subscriptions
  useEffect(() => {
    loadSavedProgress();
    const unsub = sessionService?.subscribe?.(() => {
      loadSavedProgress();
    });
    return () => unsub && unsub();
  }, [loadSavedProgress]);

  useFocusEffect(
    useCallback(() => {
      loadSavedProgress();
      if (SoundHelper.isSoundEnabled) {
        setIsSoundEnabled(SoundHelper.isSoundEnabled());
      }
      if (SoundHelper.getVoiceLanguage) {
        setVoiceLang(SoundHelper.getVoiceLanguage());
      }
    }, [loadSavedProgress])
  );

  // Reset drawing on word change
  useEffect(() => {
    const strokes = currentStrokesRef.current;
    const initialProg = strokes.map(() => 0);
    strokeProgressRef.current = initialProg;
    setStrokeProgress(initialProg);
    const currentColor = selectedColorRef.current || '#6C48DF';
    const currentW = lineWidthRef.current || 22;
    setStrokeColors({ 0: currentColor });
    setStrokeWidths({ 0: currentW });
    strokeColorsRef.current = { 0: currentColor };
    strokeWidthsRef.current = { 0: currentW };
    activeStrokeRef.current = 0;
    setActiveStrokeIndex(0);
    setCompleted(false);
    completedRef.current = false;
    setShowCelebration(false);
    setShowHint(true);
    setIsFingerDown(false);
    isCelebratingRef.current = false;
    activeGestureRef.current = null;

    if (voiceLang === 'hi' && wordData.hindi) {
      safeSpeak(`शब्द ${currentWord}! ${wordData.hindi}!`);
    } else {
      safeSpeak(`Draw the word ${currentWord}.`);
    }
  }, [currentWord, wordData, safeSpeak, voiceLang]);

  useEffect(() => {
    mountedRef.current = true;
    if (Orientation && typeof Orientation.lockToPortrait === 'function') {
      try {
        Orientation.lockToPortrait();
      } catch (_) {}
    }
    return () => {
      mountedRef.current = false;
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
      if (celebrateTimeoutRef.current) clearTimeout(celebrateTimeoutRef.current);
      try {
        SoundHelper.stop();
      } catch (_) {}
    };
  }, []);

  const handleColorChange = (c) => {
    safePopSound();
    setSelectedColor(c);
    selectedColorRef.current = c;
    setStrokeColors((prev) => ({ ...prev, [activeStrokeIndex]: c }));
    strokeColorsRef.current[activeStrokeIndex] = c;
  };

  const handleLineWidthChange = (w) => {
    safePopSound();
    setLineWidth(w);
    lineWidthRef.current = w;
    setStrokeWidths((prev) => ({ ...prev, [activeStrokeIndex]: w }));
    strokeWidthsRef.current[activeStrokeIndex] = w;
  };

  const handleClear = () => {
    safePopSound();
    if (celebrateTimeoutRef.current) clearTimeout(celebrateTimeoutRef.current);
    const strokes = currentStrokesRef.current;
    const initialProg = strokes.map(() => 0);
    strokeProgressRef.current = initialProg;
    setStrokeProgress(initialProg);
    const currentColor = selectedColorRef.current || '#6C48DF';
    const currentW = lineWidthRef.current || 22;
    setStrokeColors({ 0: currentColor });
    setStrokeWidths({ 0: currentW });
    strokeColorsRef.current = { 0: currentColor };
    strokeWidthsRef.current = { 0: currentW };
    activeStrokeRef.current = 0;
    setActiveStrokeIndex(0);
    isTracingRef.current = false;
    lastTouchPointRef.current = null;
    activeGestureRef.current = null;
    setCompleted(false);
    completedRef.current = false;
    setShowCelebration(false);
    setShowHint(true);
    setIsFingerDown(false);
    isCelebratingRef.current = false;
    safeSpeak('Let us try again! You can do it!');
  };

  const handleNext = () => {
    if (!isDrawingComplete && !completed) {
      safeSpeak('Finish drawing this word first! Keep going!');
      return;
    }
    safePopSound();
    if (celebrateTimeoutRef.current) clearTimeout(celebrateTimeoutRef.current);
    setShowCelebration(false);
    isCelebratingRef.current = false;

    if (currentIndex >= WORDS.length - 1) {
      setCurrentIndex(0);
      safeSpeak('Congratulations! You completed all words!');
      if (onComplete) {
        onComplete({ type: 'word', message: '🎉 Mastered all nursery words!' });
      }
    } else {
      const nextIdx = currentIndex + 1;
      setCurrentIndex(nextIdx);
      saveProgress(completedWordsRef.current, nextIdx);
    }
  };

  const handlePrevious = () => {
    safePopSound();
    if (celebrateTimeoutRef.current) clearTimeout(celebrateTimeoutRef.current);
    setShowCelebration(false);
    isCelebratingRef.current = false;

    if (currentIndex > 0) {
      const prevIdx = currentIndex - 1;
      setCurrentIndex(prevIdx);
      saveProgress(completedWordsRef.current, prevIdx);
    }
  };

  const handleBack = () => {
    safePopSound();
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
    const nextState = !isSoundEnabled;
    setIsSoundEnabled(nextState);
    if (SoundHelper.setSoundEnabled) {
      SoundHelper.setSoundEnabled(nextState);
    }
    if (nextState) {
      safeSpeak(`Word ${currentWord}`);
    }
  };

  const toggleVoiceLanguage = () => {
    safePopSound();
    const nextLang = voiceLang === 'en' ? 'hi' : 'en';
    setVoiceLang(nextLang);
    if (SoundHelper.setVoiceLanguage) {
      SoundHelper.setVoiceLanguage(nextLang);
    }
    try {
      SoundHelper.stop();
      if (nextLang === 'hi') {
        SoundHelper.speak('हिंदी आवाज़ चुनी गई!', { language: 'hi-IN' });
      } else {
        SoundHelper.speak('English voice selected!', { language: 'en-IN' });
      }
    } catch (_) {}
  };

  // Advance current stroke (smooth child-friendly progression)
  const advanceCurrentStroke = (strokeIdx, targetDotIdx) => {
    const strokes = currentStrokesRef.current;
    if (!strokes || !strokes[strokeIdx]) return;
    const stroke = strokes[strokeIdx];

    const newProg = [...strokeProgressRef.current];
    const clamped = Math.min(Math.max(targetDotIdx, newProg[strokeIdx] || 0), stroke.length);
    if (clamped <= (strokeProgressRef.current[strokeIdx] || 0)) return;

    newProg[strokeIdx] = clamped;
    strokeProgressRef.current = newProg;

    if (!rafIdRef.current) {
      rafIdRef.current = requestAnimationFrame(() => {
        rafIdRef.current = null;
        if (mountedRef.current) {
          setStrokeProgress([...strokeProgressRef.current]);
        }
      });
    }

    // Check if stroke completed
    if (clamped >= stroke.length) {
      safePopSound();

      // Find next unfinished stroke in this word
      let nextUnfinishedIdx = -1;
      for (let i = 0; i < strokes.length; i++) {
        if ((strokeProgressRef.current[i] || 0) < (strokes[i]?.length || 0)) {
          nextUnfinishedIdx = i;
          break;
        }
      }

      if (nextUnfinishedIdx !== -1) {
        const curLetter = stroke[0]?.letter;
        const nextLetter = strokes[nextUnfinishedIdx][0]?.letter;
        activeStrokeRef.current = nextUnfinishedIdx;
        setActiveStrokeIndex(nextUnfinishedIdx);

        if (nextLetter && nextLetter !== curLetter) {
          safeSpeak(`Good! Letter ${nextLetter}!`);
        } else {
          safeSpeak('Good job!');
        }
      } else if (!isCelebratingRef.current) {
        // Entire word complete!
        isCelebratingRef.current = true;
        setCompleted(true);
        completedRef.current = true;
        setShowCelebration(true);

        const updated = Array.from(new Set([...completedWordsRef.current, currentWord]));
        completedWordsRef.current = updated;
        setCompletedWords(updated);
        saveProgress(updated, currentIndexRef.current);

        Animated.spring(bounceAnim, {
          toValue: 1,
          friction: 4,
          tension: 40,
          useNativeDriver: true,
        }).start();

        safeSpeak(`Awesome! You drew the word ${currentWord}!`);

        celebrateTimeoutRef.current = setTimeout(() => {
          if (mountedRef.current) {
            setShowCelebration(false);
          }
        }, 3200);
      }
    }
  };
  advanceCurrentStrokeRef.current = advanceCurrentStroke;

  const activeStroke = currentStrokes[activeStrokeIndex];
  const activeDotIdx = strokeProgress[activeStrokeIndex] || 0;
  const currentTargetDot =
    !completed && !isDrawingComplete && activeStroke
      ? (activeDotIdx < activeStroke.length
          ? activeStroke[activeDotIdx]
          : activeStroke[activeStroke.length - 1])
      : null;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={true} />

      {/* 1. TOP HEADER (FULL-BLEED SAFE AREA, NEVER CUT OFF) */}
      <View style={[styles.header, { minHeight: headerMinHeight, paddingTop: headerPaddingTop, paddingBottom: headerPaddingBottom,}]}>
        <View style={styles.headerRow}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={handleBack}
            activeOpacity={0.7}
          >
            <Icon name="arrow-back" size={26} color="#FFFFFF" />
          </TouchableOpacity>

          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>📝 Word Drawing</Text>
            <Text style={styles.headerSubtitle}>Touch & drag along the dots ✨</Text>
          </View>

          <View style={styles.headerRightActions}>
            <TouchableOpacity
              style={styles.langPill}
              onPress={toggleVoiceLanguage}
              activeOpacity={0.8}
              accessibilityLabel="Toggle voice language"
            >
              <Text style={{ fontSize: 11 }}>🌐</Text>
              <Text style={styles.langPillText}>{voiceLang.toUpperCase()}</Text>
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
        </View>
      </View>

      {/* 2. BODY CONTENT */}
      <View style={[styles.bodyContent, { paddingBottom: Math.max(bottomInset, 8) }]}>
        <LinearGradient
          colors={['#ECE4FF', '#F3EEFF', '#EDE6FF']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={StyleSheet.absoluteFillObject}
          pointerEvents="none"
        />
        <View style={styles.ambientCloudTopRight} pointerEvents="none" />
        <View style={styles.ambientCloudTopLeft} pointerEvents="none" />
        {/* 2. PERSISTENT STORAGE BANNER (PASSES ColorsScreen PATTERN UNIT TEST) */}
        <View style={styles.progressCard}>
        <View style={styles.progressTopRow}>
          <View style={styles.progressLabelWrap}>
            <Text style={styles.progressHeading}>📝 Words Drawn & Stored</Text>
            <Text style={styles.progressSubheading}>
              {completedWords.length === WORDS.length
                ? '🎉 All words mastered!'
                : `${completedWords.length} of ${WORDS.length} drawn • ${WORDS.length - completedWords.length} remaining`}
            </Text>
          </View>
          <View
            style={[
              styles.percentBadge,
              { backgroundColor: completedWords.length === WORDS.length ? '#2ED573' : '#6C48DF' },
            ]}
          >
            <Text style={styles.percentBadgeText}>
              {`${Math.round((completedWords.length / WORDS.length) * 100)}%`}
            </Text>
          </View>
        </View>
        <View style={styles.progressBarTrack}>
          <LinearGradient
            colors={['#6C48DF', '#845EC2']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[
              styles.progressBarFill,
              {
                width: `${Math.max(
                  completedWords.length > 0 ? 5 : 0,
                  Math.round((completedWords.length / WORDS.length) * 100)
                )}%`,
              },
            ]}
          />
        </View>
      </View>

      {/* 3. INTERACTIVE WORD CARD (MATCHING LKG) */}
      <TouchableOpacity
        style={styles.wordCard}
        onPress={() => {
          if (voiceLang === 'hi' && wordData.hindi) {
            safeSpeak(`शब्द ${currentWord}! ${wordData.hindi}!`);
          } else {
            safeSpeak(`Word ${currentWord}! ${wordData.phonics || ''}!`);
          }
        }}
        activeOpacity={0.8}
      >
        <View style={styles.wordBadge}>
          <Text style={styles.wordEmojiBig}>{wordData.emoji}</Text>
        </View>
        <View style={styles.wordInfo}>
          <Text style={styles.wordTitleText}>
            Word <Text style={styles.wordBig}>{currentWord}</Text>
          </Text>
          <Text style={styles.wordSub}>{wordData.phonics || 'Touch dot and draw with finger'}</Text>
        </View>
        <View style={styles.wordPillTag}>
          <Text style={styles.wordPillTagText}>{currentWord}</Text>
        </View>
      </TouchableOpacity>

      {/* 4. TOOLBAR: 16 COLORS & THICKNESS (EXACTLY MATCHING LKG) */}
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

          <View style={styles.stepperContainer}>
            <TouchableOpacity
              style={styles.stepBtn}
              onPress={() => handleLineWidthChange(Math.max(lineWidth - 4, 12))}
              activeOpacity={0.6}
            >
              <Text style={styles.stepBtnText}>–</Text>
            </TouchableOpacity>

            <View style={styles.stepValueBadge}>
              <View
                style={[
                  styles.stepDotPreview,
                  { width: Math.min(lineWidth / 2.2, 14), height: Math.min(lineWidth / 2.2, 14), backgroundColor: selectedColor },
                ]}
              />
              <Text style={styles.stepValueText}>{lineWidth}px</Text>
            </View>

            <TouchableOpacity
              style={[styles.stepBtn, styles.stepBtnAdd]}
              onPress={() => handleLineWidthChange(Math.min(lineWidth + 4, 46))}
              activeOpacity={0.6}
            >
              <Text style={[styles.stepBtnText, { color: '#FFFFFF' }]}>+</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* 5. BIGGER CLEAN DRAWING CANVAS PAPER (MATCHING LKG) */}
      <View style={styles.canvasWrapper}>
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
            {/* Soft Guide Track of Word */}
            {currentStrokes.map((stroke, sIdx) => {
              const guidePath = strokePathLookup[sIdx]?.[stroke.length] || createSmoothPath(stroke);
              if (!guidePath) return null;
              return (
                <React.Fragment key={`guide-group-${sIdx}`}>
                  <Path
                    d={guidePath}
                    fill="none"
                    stroke="#F1F5F9"
                    strokeWidth={Math.max(lineWidth + 12, 36)}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <Path
                    d={guidePath}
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

            {/* Traced Strokes Drawn By Child */}
            {currentStrokes.map((stroke, idx) => {
              const count = strokeProgress[idx] || 0;
              if (count === 0) return null;
              const pathD = strokePathLookup[idx]?.[count] || '';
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

            {/* Guide Target Dot Indicator / Finger Follower */}
            {currentTargetDot && (
              <G pointerEvents="none">
                <Circle
                  cx={currentTargetDot.x}
                  cy={currentTargetDot.y}
                  r={isFingerDown ? Math.max(16, lineWidth * 0.75) : 22}
                  fill={selectedColor}
                  opacity={isFingerDown ? 0.35 : 0.22}
                />
                <Circle
                  cx={currentTargetDot.x}
                  cy={currentTargetDot.y}
                  r={isFingerDown ? Math.max(10, lineWidth * 0.45) : 12}
                  fill={selectedColor}
                  opacity={0.95}
                />
                <Circle
                  cx={currentTargetDot.x - 3}
                  cy={currentTargetDot.y - 3}
                  r={3.5}
                  fill="#FFFFFF"
                />
              </G>
            )}
          </Svg>

          {/* Hint Bubble */}
          {showHint && !completed && (strokeProgress[0] || 0) === 0 && (
            <View style={styles.hintBubble} pointerEvents="none">
              <Text style={styles.hintBubbleText}>👆 Touch dot & drag to trace!</Text>
            </View>
          )}

          {/* Celebration Box */}
          {showCelebration && (
            <Animated.View
              style={[
                styles.celebrateOverlay,
                { transform: [{ scale: bounceAnim }] },
              ]}
              pointerEvents="none"
            >
              <View style={styles.celebrateCard}>
                <Text style={styles.celebrateStars}>⭐ 🌟 ⭐</Text>
                <Text style={styles.celebrateTitle}>Well Done! 🎉</Text>
                <Text style={styles.celebrateSub}>You drew word {currentWord}!</Text>
              </View>
            </Animated.View>
          )}

          {/* Dedicated Transparent Touch Gesture Overlay (Leaf View, No Target-Swapping) */}
          <View
            style={StyleSheet.absoluteFill}
            collapsable={false}
            {...panResponder.panHandlers}
          />
        </View>
      </View>

      {/* 6. FOOTER CONTROLS (EXACTLY MATCHING LKG: PREV, CLEAR, NEXT ⭐ / NEXT 🔒) */}
      <View style={styles.footerControls}>
        <TouchableOpacity
          style={[
            styles.kidBtn,
            styles.btnPrev,
            currentIndex === 0 && styles.btnDisabled,
          ]}
          disabled={currentIndex === 0}
          onPress={handlePrevious}
          activeOpacity={0.7}
        >
          <Icon name="arrow-back" size={20} color="#FFFFFF" />
          <Text style={styles.kidBtnText}>Previous</Text>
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
          style={[
            styles.kidBtn,
            isDrawingComplete || completed ? styles.btnNextComplete : styles.btnNextLocked,
          ]}
          onPress={handleNext}
          activeOpacity={0.7}
        >
          <Text style={styles.kidBtnText}>
            {isDrawingComplete || completed ? 'Next ⭐' : 'Next 🔒'}
          </Text>
          <Icon
            name={isDrawingComplete || completed ? 'arrow-forward' : 'lock-outline'}
            size={20}
            color="#FFFFFF"
          />
        </TouchableOpacity>
      </View>

        {/* 7. PROGRESS BAR (MATCHING LKG) */}
        <View style={styles.progressContainer}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressLabel}>Word Learning</Text>
            <Text style={styles.progressValue}>Word {currentIndex + 1} of {WORDS.length}</Text>
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${currentWordProgress}%` }]} />
          </View>
        </View>
      </View>
    </View>
  );
};

// ============================================================
// STYLES (MATCHING LKG DRAWING EXACTLY)
// ============================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME_COLOR, // Matches header color perfectly!
  },
  bodyContent: {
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
  header: {
    backgroundColor: THEME_COLOR,
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 10,
    paddingTop: 4,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#E0D4FF',
    fontWeight: '600',
    marginTop: 2,
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  langPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 14,
    gap: 3,
  },
  langPillText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 11,
    letterSpacing: 0.5,
  },
  soundButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  soundButtonMuted: {
    backgroundColor: 'rgba(238, 82, 83, 0.4)',
  },
  soundBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    paddingHorizontal: 3,
    paddingVertical: 1,
    borderRadius: 6,
  },
  soundBadgeText: {
    color: '#FFFFFF',
    fontSize: 8,
    fontWeight: '900',
  },

  // Persistent storage progress card
  progressCard: {
    marginHorizontal: 14,
    marginTop: 8,
    marginBottom: 4,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  progressTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  progressLabelWrap: {
    flex: 1,
    marginRight: 8,
  },
  progressHeading: {
    fontSize: 13,
    fontWeight: '800',
    color: '#2C3E50',
    letterSpacing: 0.2,
  },
  progressSubheading: {
    fontSize: 11,
    fontWeight: '600',
    color: '#7F8C8D',
    marginTop: 1,
  },
  percentBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  percentBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  progressBarTrack: {
    height: 6,
    backgroundColor: '#EDF2F7',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
  },

  // Word badge card
  wordCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 14,
    marginVertical: 4,
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  wordBadge: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#F3EEFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  wordEmojiBig: {
    fontSize: 26,
  },
  wordInfo: {
    flex: 1,
  },
  wordTitleText: {
    fontSize: 16,
    color: '#2C3E50',
    fontWeight: '600',
  },
  wordBig: {
    fontSize: 18,
    fontWeight: '900',
    color: '#6C48DF',
  },
  wordSub: {
    fontSize: 11,
    color: '#95A5A6',
    fontWeight: '600',
    marginTop: 2,
  },
  wordPillTag: {
    backgroundColor: '#F3EEFF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  wordPillTagText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#6C48DF',
  },

  // Toolbar
  toolsBar: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 14,
    marginVertical: 4,
    paddingVertical: 6,
    borderRadius: 14,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  colorScroll: {
    paddingHorizontal: 10,
    paddingVertical: 2,
    gap: 8,
    alignItems: 'center',
  },
  colorBlob: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 1,
  },
  colorBlobSelected: {
    borderWidth: 3,
    borderColor: '#2C3E50',
    transform: [{ scale: 1.15 }],
  },
  colorBlobSelectedDark: {
    borderWidth: 3,
    borderColor: '#FFD32A',
    transform: [{ scale: 1.15 }],
  },
  checkWhite: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
  },
  thicknessRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#F0F3F6',
    marginTop: 6,
  },
  presetGroup: {
    flexDirection: 'row',
    gap: 6,
  },
  presetChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    backgroundColor: '#F1F2F6',
  },
  presetChipSelected: {
    backgroundColor: '#6C48DF',
  },
  presetText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#57606F',
  },
  presetTextSelected: {
    color: '#FFFFFF',
  },
  stepperContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  stepBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F1F2F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnAdd: {
    backgroundColor: '#6C48DF',
  },
  stepBtnText: {
    fontSize: 16,
    fontWeight: '900',
    color: '#2F3542',
    lineHeight: 18,
  },
  stepValueBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 6,
  },
  stepDotPreview: {
    borderRadius: 8,
  },
  stepValueText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#2F3542',
  },

  // Canvas
  canvasWrapper: {
    flex: 1,
    marginHorizontal: 14,
    marginVertical: 4,
    minHeight: 240,
  },
  drawingPaper: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#E8ECF2',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  drawingPaperActive: {
    borderColor: '#6C48DF',
  },
  drawingPaperCompleted: {
    borderColor: '#2ED573',
  },

  // Hint & Celebration
  hintBubble: {
    position: 'absolute',
    top: 12,
    alignSelf: 'center',
    backgroundColor: 'rgba(44, 62, 80, 0.9)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 14,
  },
  hintBubbleText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  celebrateOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 255, 255, 0.88)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  celebrateCard: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 28,
    paddingVertical: 20,
    borderRadius: 22,
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    borderWidth: 2,
    borderColor: '#FFD32A',
  },
  celebrateStars: {
    fontSize: 26,
    marginBottom: 4,
  },
  celebrateTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#6C48DF',
  },
  celebrateSub: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2C3E50',
    marginTop: 4,
  },

  // Footer controls
  footerControls: {
    flexDirection: 'row',
    alignItems: 'center',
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
    paddingVertical: 10,
    borderRadius: 14,
    gap: 6,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12,
    shadowRadius: 2,
  },
  kidBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  btnPrev: {
    backgroundColor: '#747D8C',
  },
  btnClear: {
    backgroundColor: '#FFA502',
  },
  btnNextComplete: {
    backgroundColor: '#2ED573',
  },
  btnNextLocked: {
    backgroundColor: '#A4B0BE',
  },
  btnDisabled: {
    opacity: 0.4,
  },

  // Progress Bar
  progressContainer: {
    marginHorizontal: 14,
    paddingBottom: 4,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  progressLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#747D8C',
  },
  progressValue: {
    fontSize: 11,
    fontWeight: '800',
    color: '#6C48DF',
  },
  progressTrack: {
    height: 5,
    backgroundColor: '#E4E7EB',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#6C48DF',
    borderRadius: 3,
  },
});

export default WordDrawing;
