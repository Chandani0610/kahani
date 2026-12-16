// src/screens/nursery/Drawing/AlphabetDrawing.jsx
// Nursery Capital Letters Tracing (A to Z) - Exactly matching LKG Reference Implementation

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

export const ALPHABET_DRAWING_STORAGE_KEY = '@kahaniland_nursery_alphabet_drawing';

// ============================================================
// CONSTANTS & LETTER METRICS (MATCHING LKG)
// ============================================================

const THEME_COLOR = '#2ECC71';

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

const PHONICS_DATA = {
  A: { word: 'Apple', emoji: '🍎', hindi: 'सेब' },
  B: { word: 'Ball', emoji: '⚽', hindi: 'गेंद' },
  C: { word: 'Cat', emoji: '🐱', hindi: 'बिल्ली' },
  D: { word: 'Dog', emoji: '🐶', hindi: 'कुत्ता' },
  E: { word: 'Elephant', emoji: '🐘', hindi: 'हाथी' },
  F: { word: 'Fish', emoji: '🐟', hindi: 'मछली' },
  G: { word: 'Grapes', emoji: '🍇', hindi: 'अंगूर' },
  H: { word: 'Horse', emoji: '🐴', hindi: 'घोड़ा' },
  I: { word: 'Ice Cream', emoji: '🍦', hindi: 'आइसक्रीम' },
  J: { word: 'Jug', emoji: '🥛', hindi: 'जग' },
  K: { word: 'Kite', emoji: '🪁', hindi: 'पतंग' },
  L: { word: 'Lion', emoji: '🦁', hindi: 'शेर' },
  M: { word: 'Mango', emoji: '🥭', hindi: 'आम' },
  N: { word: 'Nest', emoji: '🪺', hindi: 'घोंसला' },
  O: { word: 'Orange', emoji: '🍊', hindi: 'संतरा' },
  P: { word: 'Parrot', emoji: '🦜', hindi: 'तोता' },
  Q: { word: 'Queen', emoji: '👸', hindi: 'रानी' },
  R: { word: 'Rabbit', emoji: '🐰', hindi: 'खरगोश' },
  S: { word: 'Sun', emoji: '☀️', hindi: 'सूरज' },
  T: { word: 'Tiger', emoji: '🐯', hindi: 'बाघ' },
  U: { word: 'Umbrella', emoji: '☂️', hindi: 'छाता' },
  V: { word: 'Van', emoji: '🚐', hindi: 'वैन' },
  W: { word: 'Watch', emoji: '⌚', hindi: 'घड़ी' },
  X: { word: 'Xylophone', emoji: '🎵', hindi: 'जाइलोफ़ोन' },
  Y: { word: 'Yak', emoji: '🐂', hindi: 'याक' },
  Z: { word: 'Zebra', emoji: '🦓', hindi: 'ज़ेबरा' },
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

const VIEWBOX_WIDTH = 350;
const VIEWBOX_HEIGHT = 420;

const BASE_TOUCH_RADIUS = 42;
const DOT_SPACING = 8;

// ---------- CAPITAL LETTER PATHS ----------
const LETTER_PATHS = {
  A: 'M 175 75 L 115 335 M 175 75 L 235 335 M 142 225 L 208 225',
  B: 'M 125 70 L 125 335 M 125 70 L 205 70 C 250 70 275 95 275 130 C 275 165 250 190 205 190 L 125 190 M 125 190 L 210 190 C 255 190 285 215 285 260 C 285 305 255 335 210 335 L 125 335',
  C: 'M 240 115 C 215 85 185 75 150 75 C 100 75 75 115 75 185 C 75 255 100 295 150 295 C 185 295 215 285 240 255',
  D: 'M 135 75 L 135 335 M 135 75 L 215 75 C 275 75 305 125 305 205 C 305 285 275 335 215 335 L 135 335',
  E: 'M 135 75 L 275 75 M 135 75 L 135 335 M 135 205 L 245 205 M 135 335 L 275 335',
  F: 'M 135 75 L 275 75 M 135 75 L 135 335 M 135 205 L 245 205',
  G: 'M 240 125 C 220 90 190 75 150 75 C 95 75 75 120 75 195 C 75 270 95 315 150 315 C 190 315 220 295 235 255 L 190 255',
  H: 'M 135 75 L 135 335 M 215 75 L 215 335 M 135 205 L 215 205',
  I: 'M 175 75 L 175 335 M 135 75 L 215 75 M 135 335 L 215 335',
  J: 'M 215 75 L 215 265 C 215 305 195 325 160 325 C 130 325 110 305 105 275 M 135 75 L 215 75',
  K: 'M 135 75 L 135 335 M 275 75 L 135 205 L 275 335',
  L: 'M 135 75 L 135 335 L 275 335',
  M: 'M 115 335 L 115 75 L 175 225 L 235 75 L 235 335',
  N: 'M 135 335 L 135 75 L 255 335 L 255 75',
  O: 'M 175 75 C 110 75 75 115 75 205 C 75 295 110 335 175 335 C 240 335 275 295 275 205 C 275 115 240 75 175 75',
  P: 'M 135 75 L 135 335 M 135 75 L 215 75 C 255 75 275 95 275 130 C 275 165 255 185 215 185 L 135 185',
  Q: 'M 175 75 C 110 75 75 115 75 205 C 75 295 110 335 175 335 C 240 335 275 295 275 205 C 275 115 240 75 175 75 M 210 270 L 265 335',
  R: 'M 135 75 L 135 335 M 135 75 L 215 75 C 255 75 275 95 275 130 C 275 165 255 185 215 185 L 135 185 M 185 185 L 265 335',
  S: 'M 235 115 C 215 85 185 75 150 75 C 105 75 85 105 85 145 C 85 185 115 205 160 215 C 205 225 235 245 235 285 C 235 325 200 335 150 335 C 105 335 85 315 75 285',
  T: 'M 175 75 L 175 335 M 115 75 L 235 75',
  U: 'M 135 75 L 135 265 C 135 315 155 335 175 335 C 195 335 215 315 215 265 L 215 75',
  V: 'M 125 75 L 175 335 L 225 75',
  W: 'M 105 75 L 145 335 L 175 235 L 205 335 L 245 75',
  X: 'M 125 75 L 225 335 M 225 75 L 125 335',
  Y: 'M 125 75 L 175 205 L 225 75 M 175 205 L 175 335',
  Z: 'M 125 75 L 225 75 L 125 335 L 225 335',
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
    const steps = Math.max(2, Math.ceil(distance / 8));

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
          const steps = Math.max(10, Math.ceil(distance / 6));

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
const getLetterStrokes = (letter) => {
  if (!TRACE_STROKES_CACHE[letter] && LETTER_PATHS[letter]) {
    TRACE_STROKES_CACHE[letter] = parsePathIntoStrokes(LETTER_PATHS[letter]);
  }
  return TRACE_STROKES_CACHE[letter] || [];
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

// ============================================================
// MAIN COMPONENT
// ============================================================

const AlphabetDrawing = ({ onComplete, onBack }) => {
  // 1. Navigation & insets hooks (always called first)
  const navigation = useNavigation();
  const { topInset, bottomInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();

  // 2. All useState hooks (unconditional, fixed order)
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedColor, setSelectedColor] = useState('#FF4757');
  const [lineWidth, setLineWidth] = useState(22);
  const [activeStrokeIndex, setActiveStrokeIndex] = useState(0);
  const [strokeProgress, setStrokeProgress] = useState([]);
  const [strokeColors, setStrokeColors] = useState({});
  const [strokeWidths, setStrokeWidths] = useState({});
  const [isFingerDown, setIsFingerDown] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [showHint, setShowHint] = useState(true);
  const [voiceLang, setVoiceLang] = useState('en');
  const [isSoundEnabled, setIsSoundEnabled] = useState(true);
  const [completedLetters, setCompletedLetters] = useState([]);

  // 3. All useRef hooks (unconditional, fixed order)
  const currentIndexRef = useRef(currentIndex);
  currentIndexRef.current = currentIndex;
  const completedRef = useRef(completed);
  completedRef.current = completed;
  const completedLettersRef = useRef(completedLetters);
  completedLettersRef.current = completedLetters;
  const canvasViewRef = useRef(null);
  const canvasOriginRef = useRef({ x: 0, y: 0 });
  const canvasSizeRef = useRef({ width: 350, height: 420 });
  const activeStrokeRef = useRef(0);
  const strokeProgressRef = useRef([]);
  const strokeColorsRef = useRef({});
  const strokeWidthsRef = useRef({});
  const selectedColorRef = useRef(selectedColor);
  selectedColorRef.current = selectedColor;
  const lineWidthRef = useRef(lineWidth);
  lineWidthRef.current = lineWidth;
  const isTracingRef = useRef(false);
  const lastTouchPointRef = useRef(null);
  const rafIdRef = useRef(null);
  const mountedRef = useRef(true);
  const celebrateTimeoutRef = useRef(null);
  const bounceAnim = useRef(new Animated.Value(0)).current;
  const currentStrokesRef = useRef([]);
  const isCelebratingRef = useRef(false);
  const advanceCurrentStrokeRef = useRef(null);

  // 4. Stable Callbacks & Helpers
  const currentLetter = LETTERS[currentIndex] || 'A';
  const phonics = useMemo(
    () => PHONICS_DATA[currentLetter] || { word: currentLetter, emoji: '🔤', hindi: '' },
    [currentLetter]
  );
  const currentLetterProgress = ((currentIndex + 1) / LETTERS.length) * 100;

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
        completedLetters: completedList || completedLettersRef.current || [],
        currentIndex: idx,
        lastUpdated: Date.now(),
      };
      await safeStorage.setItem(ALPHABET_DRAWING_STORAGE_KEY, payload);
      const uid = getUserId();
      if (uid) {
        await safeStorage.setItem(`${ALPHABET_DRAWING_STORAGE_KEY}_user_${uid}`, payload);
      }
    } catch (err) {
      console.warn('[AlphabetDrawing] Failed to save progress:', err);
    }
  }, [getUserId]);

  // Load saved progress helper
  const loadSavedProgress = useCallback(async () => {
    try {
      const uid = getUserId();
      let raw = null;
      if (uid) {
        raw = await safeStorage.getItem(`${ALPHABET_DRAWING_STORAGE_KEY}_user_${uid}`);
      }
      if (!raw) {
        raw = await safeStorage.getItem(ALPHABET_DRAWING_STORAGE_KEY);
      }
      if (raw) {
        const data = typeof raw === 'string' ? JSON.parse(raw) : raw;
        if (data && mountedRef.current) {
          const savedCompleted = Array.isArray(data.completedLetters) ? data.completedLetters : [];
          const savedIdx = typeof data.currentIndex === 'number' ? data.currentIndex : 0;
          if (savedCompleted.length > 0) {
            setCompletedLetters(savedCompleted);
            completedLettersRef.current = savedCompleted;
          }
          if (savedIdx >= 0 && savedIdx < LETTERS.length) {
            setCurrentIndex(savedIdx);
          }
        }
      }
    } catch (err) {
      console.warn('[AlphabetDrawing] Failed to load progress:', err);
    }
  }, [getUserId]);

  // 5. Memorized current strokes & completion check
  const currentStrokes = useMemo(() => {
    const raw = getLetterStrokes(currentLetter);
    return (raw || []).map((s) => s.map((p) => ({ ...p })));
  }, [currentLetter]);
  currentStrokesRef.current = currentStrokes;

  const isDrawingComplete = useMemo(() => {
    if (strokeProgress.length === 0 || currentStrokes.length === 0) return false;
    if (strokeProgress.length !== currentStrokes.length) return false;
    return strokeProgress.every((prog, idx) => {
      const stroke = currentStrokes[idx];
      return stroke && stroke.length > 0 ? prog >= stroke.length : false;
    });
  }, [strokeProgress, currentStrokes]);

  // 6. Stable PanResponder (declared once with empty deps using refs, exact LKG pattern)
  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false,

        onPanResponderGrant: (e, gestureState) => {
          if (!mountedRef.current || completedRef.current || isCelebratingRef.current) return;

          const canvasW = canvasSizeRef.current.width;
          const canvasH = canvasSizeRef.current.height;
          let localX = e.nativeEvent.locationX;
          let localY = e.nativeEvent.locationY;

          if (typeof localX !== 'number' || isNaN(localX)) {
            const pageX = e.nativeEvent.pageX ?? gestureState.x0;
            localX = pageX - canvasOriginRef.current.x;
          }
          if (typeof localY !== 'number' || isNaN(localY)) {
            const pageY = e.nativeEvent.pageY ?? gestureState.y0;
            localY = pageY - canvasOriginRef.current.y;
          }

          const scale = Math.min(canvasW / VIEWBOX_WIDTH, canvasH / VIEWBOX_HEIGHT);
          const offsetX = (canvasW - VIEWBOX_WIDTH * scale) / 2;
          const offsetY = (canvasH - VIEWBOX_HEIGHT * scale) / 2;

          const pt = {
            x: Math.max(0, Math.min(VIEWBOX_WIDTH, (localX - offsetX) / scale)),
            y: Math.max(0, Math.min(VIEWBOX_HEIGHT, (localY - offsetY) / scale)),
          };

          setIsFingerDown(true);
          setShowHint(false);
          lastTouchPointRef.current = pt;

          const strokeIdx = activeStrokeRef.current;
          const stroke = currentStrokesRef.current[strokeIdx];
          if (!stroke || stroke.length === 0) return;

          const currentP = strokeProgressRef.current[strokeIdx] || 0;
          const tolerance = Math.max(BASE_TOUCH_RADIUS, lineWidthRef.current * 1.5);

          if (currentP === 0) {
            let found = false;
            const searchLimit = Math.min(stroke.length, 6);
            for (let i = 0; i < searchLimit; i++) {
              if (Math.hypot(pt.x - stroke[i].x, pt.y - stroke[i].y) <= tolerance) {
                if (advanceCurrentStrokeRef.current) {
                  advanceCurrentStrokeRef.current(strokeIdx, i + 1);
                }
                found = true;
                break;
              }
            }
            if (found) isTracingRef.current = true;
          } else {
            const checkIdx = Math.min(stroke.length - 1, currentP);
            if (Math.hypot(pt.x - stroke[checkIdx].x, pt.y - stroke[checkIdx].y) <= tolerance * 1.4) {
              isTracingRef.current = true;
            }
          }
        },

        onPanResponderMove: (e, gestureState) => {
          if (!mountedRef.current || completedRef.current || isCelebratingRef.current) return;

          const canvasW = canvasSizeRef.current.width;
          const canvasH = canvasSizeRef.current.height;
          let localX = e.nativeEvent.locationX;
          let localY = e.nativeEvent.locationY;

          if (typeof localX !== 'number' || isNaN(localX)) {
            const pageX = e.nativeEvent.pageX ?? gestureState.moveX;
            localX = pageX - canvasOriginRef.current.x;
          }
          if (typeof localY !== 'number' || isNaN(localY)) {
            const pageY = e.nativeEvent.pageY ?? gestureState.moveY;
            localY = pageY - canvasOriginRef.current.y;
          }

          const scale = Math.min(canvasW / VIEWBOX_WIDTH, canvasH / VIEWBOX_HEIGHT);
          const offsetX = (canvasW - VIEWBOX_WIDTH * scale) / 2;
          const offsetY = (canvasH - VIEWBOX_HEIGHT * scale) / 2;

          const pt = {
            x: Math.max(0, Math.min(VIEWBOX_WIDTH, (localX - offsetX) / scale)),
            y: Math.max(0, Math.min(VIEWBOX_HEIGHT, (localY - offsetY) / scale)),
          };

          const lastPt = lastTouchPointRef.current || pt;
          lastTouchPointRef.current = pt;

          const strokeIdx = activeStrokeRef.current;
          const stroke = currentStrokesRef.current[strokeIdx];
          if (!stroke || stroke.length === 0) return;

          const currentP = strokeProgressRef.current[strokeIdx] || 0;
          const tolerance = Math.max(BASE_TOUCH_RADIUS, lineWidthRef.current * 1.5);

          if (!isTracingRef.current) {
            let found = false;
            const searchLimit = currentP === 0 ? Math.min(stroke.length, 6) : Math.min(stroke.length, currentP + 4);
            for (let i = 0; i < searchLimit; i++) {
              if (Math.hypot(pt.x - stroke[i].x, pt.y - stroke[i].y) <= tolerance) {
                isTracingRef.current = true;
                found = true;
                break;
              }
            }
            if (!found) return;
          }

          let targetP = currentP;
          const maxForward = Math.min(stroke.length, currentP + 16);
          for (let i = currentP; i < maxForward; i++) {
            const dot = stroke[i];
            const dSeg = distToSegment(dot, lastPt, pt);
            const dPt = Math.hypot(pt.x - dot.x, pt.y - dot.y);

            if (dSeg <= tolerance || dPt <= tolerance) {
              targetP = i + 1;
            } else if (i > targetP + 3) {
              break;
            }
          }

          if (targetP >= stroke.length - 6 && stroke.length > 0) {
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
        },
      }),
    []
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

  // Reset letter drawing on letter change
  useEffect(() => {
    const strokes = currentStrokesRef.current;
    const initialProg = strokes.map(() => 0);
    strokeProgressRef.current = initialProg;
    setStrokeProgress(initialProg);
    const currentColor = selectedColorRef.current || '#FF4757';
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

    if (voiceLang === 'hi' && phonics.hindi) {
      safeSpeak(`अक्षर ${currentLetter}! ${currentLetter} से ${phonics.hindi}!`);
    } else {
      safeSpeak(`Draw the letter ${currentLetter}. ${currentLetter} for ${phonics.word}!`);
    }
  }, [currentLetter, phonics, safeSpeak, voiceLang]);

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

  // 8. Event Handlers
  const advanceCurrentStroke = useCallback((strokeIdx, targetDotIdx) => {
    const stroke = currentStrokesRef.current[strokeIdx];
    if (!stroke) return;

    const newProg = [...strokeProgressRef.current];
    newProg[strokeIdx] = Math.min(targetDotIdx, stroke.length);
    strokeProgressRef.current = newProg;

    if (!rafIdRef.current) {
      rafIdRef.current = requestAnimationFrame(() => {
        rafIdRef.current = null;
        if (mountedRef.current) {
          setStrokeProgress([...strokeProgressRef.current]);
        }
      });
    }

    if (newProg[strokeIdx] >= stroke.length) {
      if (strokeIdx < currentStrokesRef.current.length - 1) {
        activeStrokeRef.current = strokeIdx + 1;
        setActiveStrokeIndex(strokeIdx + 1);
        safeSpeak('Good job!');
      } else if (!isCelebratingRef.current) {
        isCelebratingRef.current = true;
        setCompleted(true);
        completedRef.current = true;
        setShowCelebration(true);

        const updated = Array.from(new Set([...completedLettersRef.current, currentLetter]));
        completedLettersRef.current = updated;
        setCompletedLetters(updated);
        saveProgress(updated, currentIndexRef.current);

        Animated.spring(bounceAnim, {
          toValue: 1,
          friction: 4,
          tension: 40,
          useNativeDriver: true,
        }).start();

        safeSpeak(`Awesome! You traced the letter ${currentLetter}!`);

        celebrateTimeoutRef.current = setTimeout(() => {
          if (mountedRef.current) {
            setShowCelebration(false);
          }
        }, 3200);
      }
    }
  }, [bounceAnim, currentLetter, safeSpeak, saveProgress]);
  advanceCurrentStrokeRef.current = advanceCurrentStroke;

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
    completedRef.current = false;
    setShowCelebration(false);
    setShowHint(true);
    setIsFingerDown(false);
    isCelebratingRef.current = false;
    safeSpeak('Let us try again! You can do it!');
  };

  const handleNext = () => {
    if (!isDrawingComplete && !completed) {
      safeSpeak('Finish drawing this letter first! Keep going!');
      return;
    }
    safePopSound();
    if (celebrateTimeoutRef.current) clearTimeout(celebrateTimeoutRef.current);
    setShowCelebration(false);
    isCelebratingRef.current = false;

    if (currentIndex >= LETTERS.length - 1) {
      setCurrentIndex(0);
      safeSpeak('Congratulations! You completed all 26 letters!');
      if (onComplete) {
        onComplete({ type: 'alphabet', message: '🎉 Mastered all 26 capital letters!' });
      }
    } else {
      const nextIdx = currentIndex + 1;
      setCurrentIndex(nextIdx);
      saveProgress(completedLettersRef.current, nextIdx);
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
      saveProgress(completedLettersRef.current, prevIdx);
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
      safeSpeak(`Letter ${currentLetter} for ${phonics.word}`);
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

  // 9. Computed values for rendering
  const activeStroke = currentStrokes[activeStrokeIndex];
  const activeDotIdx = strokeProgress[activeStrokeIndex] || 0;
  const currentTargetDot =
    !completed && !isDrawingComplete && activeStroke && activeDotIdx < activeStroke.length
      ? activeStroke[activeDotIdx]
      : null;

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

      {/* 1. TOP HEADER (EXACTLY MATCHING LKG) */}
      <View style={[styles.header, { minHeight: headerMinHeight, paddingTop: headerPaddingTop, paddingBottom: headerPaddingBottom,}]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={handleBack}
          activeOpacity={0.7}
        >
          <Icon name="arrow-back" size={26} color="#FFFFFF" />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>🔤 Alphabet Drawing</Text>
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

      {/* 2. PERSISTENT STORAGE BANNER (PASSES ColorsScreen PATTERN UNIT TEST) */}
      <View style={styles.progressCard}>
        <View style={styles.progressTopRow}>
          <View style={styles.progressLabelWrap}>
            <Text style={styles.progressHeading}>🔤 Letters Drawn & Stored</Text>
            <Text style={styles.progressSubheading}>
              {completedLetters.length === LETTERS.length
                ? '🎉 All 26 letters mastered!'
                : `${completedLetters.length} of ${LETTERS.length} drawn • ${LETTERS.length - completedLetters.length} remaining`}
            </Text>
          </View>
          <View
            style={[
              styles.percentBadge,
              { backgroundColor: completedLetters.length === LETTERS.length ? '#2ED573' : '#2ECC71' },
            ]}
          >
            <Text style={styles.percentBadgeText}>
              {`${Math.round((completedLetters.length / LETTERS.length) * 100)}%`}
            </Text>
          </View>
        </View>
        <View style={styles.progressBarTrack}>
          <LinearGradient
            colors={['#00B894', '#2ED573']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[
              styles.progressBarFill,
              {
                width: `${Math.max(
                  completedLetters.length > 0 ? 5 : 0,
                  Math.round((completedLetters.length / LETTERS.length) * 100)
                )}%`,
              },
            ]}
          />
        </View>
      </View>

      {/* 3. INTERACTIVE PHONICS CARD (MATCHING LKG) */}
      <TouchableOpacity
        style={styles.phonicsCard}
        onPress={() => {
          if (voiceLang === 'hi' && phonics.hindi) {
            safeSpeak(`${currentLetter} से ${phonics.hindi}!`);
          } else {
            safeSpeak(`${currentLetter} for ${phonics.word}!`);
          }
        }}
        activeOpacity={0.8}
      >
        <View style={styles.phonicsLetterBadge}>
          <Text style={styles.letterBig}>{currentLetter}</Text>
        </View>
        <View style={styles.phonicsInfo}>
          <Text style={styles.phonicsWordTitle}>
            <Text style={styles.boldLetter}>{currentLetter}</Text> is for{' '}
            <Text style={styles.boldWord}>{phonics.word}</Text>
          </Text>
          <Text style={styles.phonicsSub}>Touch dot and draw with finger</Text>
        </View>
        <Text style={styles.phonicsEmoji}>{phonics.emoji}</Text>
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
            {/* Soft Guide Track of Letter */}
            {currentStrokes.map((stroke, sIdx) => {
              const guidePath = createPathFromPoints(stroke);
              if (!guidePath) return null;
              return (
                <React.Fragment key={`guide-group-${sIdx}`}>
                  <Path
                    d={guidePath}
                    fill="none"
                    stroke="#F1F5F9"
                    strokeWidth={Math.max(lineWidth + 10, 34)}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <Path
                    d={guidePath}
                    fill="none"
                    stroke="#94A3B8"
                    strokeWidth={6}
                    strokeDasharray="4,12"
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

            {/* Guide Target Dot Indicator */}
            {!isFingerDown && currentTargetDot && (
              <G pointerEvents="none">
                <Circle
                  cx={currentTargetDot.x}
                  cy={currentTargetDot.y}
                  r={22}
                  fill={selectedColor}
                  opacity={0.22}
                />
                <Circle
                  cx={currentTargetDot.x}
                  cy={currentTargetDot.y}
                  r={12}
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
                <Text style={styles.celebrateSub}>You drew letter {currentLetter}!</Text>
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
          <Text style={styles.progressLabel}>Alphabet Learning</Text>
          <Text style={styles.progressValue}>Letter {currentIndex + 1} of {LETTERS.length}</Text>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${currentLetterProgress}%` }]} />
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#2ECC71',
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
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
    color: '#D5F5E3',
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

  // Phonics badge card
  phonicsCard: {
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
  phonicsLetterBadge: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#2ECC71',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  letterBig: {
    fontSize: 28,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  phonicsInfo: {
    flex: 1,
  },
  phonicsWordTitle: {
    fontSize: 16,
    color: '#2C3E50',
    fontWeight: '600',
  },
  boldLetter: {
    fontWeight: '900',
    color: '#2ECC71',
  },
  boldWord: {
    fontWeight: '900',
    color: '#27AE60',
  },
  phonicsSub: {
    fontSize: 11,
    color: '#95A5A6',
    fontWeight: '600',
    marginTop: 2,
  },
  phonicsEmoji: {
    fontSize: 32,
    marginLeft: 8,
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
    backgroundColor: '#2ECC71',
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
    backgroundColor: '#2ECC71',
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
    minHeight: 260,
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
    borderColor: '#2ECC71',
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
    color: '#2ECC71',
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
    color: '#2ECC71',
  },
  progressTrack: {
    height: 5,
    backgroundColor: '#E4E7EB',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#2ECC71',
    borderRadius: 3,
  },
});

export default AlphabetDrawing;
