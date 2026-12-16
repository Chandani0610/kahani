// src/screens/ukg/Drawing/WordTracing.jsx
// UKG Word Tracing - Simple 4-6 letter words
// Next button disabled until drawing complete, Previous always works with cleared drawing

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
import Svg, { Path, Circle, G } from 'react-native-svg';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import Orientation from 'react-native-orientation-locker';
import SoundHelper from '../../../utils/SoundHelper';
import { safeStorage } from '../../../utils/storage';
import { sessionService } from '../../../services/sessionService';
import { useScreenInsets } from '../../../hooks/useScreenInsets';

export const UKG_WORD_TRACING_STORAGE_KEY = '@kahaniland_ukg_word_tracing';

// ============================================================
// CONSTANTS & WORD METRICS
// ============================================================

const THEME_COLOR = '#7C3AED';
const THEME_GRADIENT = ['#8B5CF6', '#7C3AED', '#6D28D9'];

const WORDS = [
  'APPLE',
  'BALL',
  'HOUSE',
  'SCHOOL',
  'FLOWER',
  'GARDEN',
  'MONKEY',
  'PENCIL',
  'RABBIT',
  'TIGER',
];

const WORD_DATA = {
  APPLE: { word: 'Apple', emoji: '🍎', phonics: 'A - P - P - L - E spells Apple' },
  BALL: { word: 'Ball', emoji: '⚽', phonics: 'B - A - L - L spells Ball' },
  HOUSE: { word: 'House', emoji: '🏠', phonics: 'H - O - U - S - E spells House' },
  SCHOOL: { word: 'School', emoji: '🏫', phonics: 'S - C - H - O - O - L spells School' },
  FLOWER: { word: 'Flower', emoji: '🌸', phonics: 'F - L - O - W - E - R spells Flower' },
  GARDEN: { word: 'Garden', emoji: '🌳', phonics: 'G - A - R - D - E - N spells Garden' },
  MONKEY: { word: 'Monkey', emoji: '🐵', phonics: 'M - O - N - K - E - Y spells Monkey' },
  PENCIL: { word: 'Pencil', emoji: '✏️', phonics: 'P - E - N - C - I - L spells Pencil' },
  RABBIT: { word: 'Rabbit', emoji: '🐰', phonics: 'R - A - B - B - I - T spells Rabbit' },
  TIGER: { word: 'Tiger', emoji: '🐯', phonics: 'T - I - G - E - R spells Tiger' },
};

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

const VIEWBOX_WIDTH = 380;
const VIEWBOX_HEIGHT = 240;

const BASE_TOUCH_RADIUS = 36;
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

  const addLine = (x, y) => {
    const dx = x - currX;
    const dy = y - currY;
    const distance = Math.hypot(dx, dy);
    const steps = Math.max(2, Math.ceil(distance / 6));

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
            const x =
              mt * mt * mt * startCX +
              3 * mt * mt * t * cp1x +
              3 * mt * t * t * cp2x +
              t * t * t * destX;
            const y =
              mt * mt * mt * startCY +
              3 * mt * mt * t * cp1y +
              3 * mt * t * t * cp2y +
              t * t * t * destY;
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
          const startQX = currX;
          const startQY = currY;
          const distance = Math.hypot(destX - startQX, destY - startQY);
          const steps = Math.max(6, Math.ceil(distance / 6));

          for (let s = 1; s <= steps; s++) {
            const t = s / steps;
            const mt = 1 - t;
            const x = mt * mt * startQX + 2 * mt * t * cpx + t * t * destX;
            const y = mt * mt * startQY + 2 * mt * t * cpy + t * t * destY;
            points.push({ x, y });
          }
          currX = destX;
          currY = destY;
        }
        break;
      }
      default:
        break;
    }
  }
  return points;
};

const resamplePoints = (points, spacing = 12) => {
  if (!points || points.length < 2) return points || [];

  const result = [{ x: points[0].x, y: points[0].y }];
  let prev = points[0];
  let accumulated = 0;

  for (let i = 1; i < points.length; i++) {
    const curr = points[i];
    let dx = curr.x - prev.x;
    let dy = curr.y - prev.y;
    let segDist = Math.hypot(dx, dy);

    if (segDist === 0) continue;

    while (accumulated + segDist >= spacing) {
      const remain = spacing - accumulated;
      const ratio = remain / segDist;
      const nx = prev.x + dx * ratio;
      const ny = prev.y + dy * ratio;
      result.push({ x: nx, y: ny });
      prev = { x: nx, y: ny };
      dx = curr.x - prev.x;
      dy = curr.y - prev.y;
      segDist = Math.hypot(dx, dy);
      accumulated = 0;
    }
    accumulated += segDist;
    prev = curr;
  }

  const last = points[points.length - 1];
  const rLast = result[result.length - 1];
  if (Math.hypot(last.x - rLast.x, last.y - rLast.y) > spacing * 0.4) {
    result.push({ x: last.x, y: last.y });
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
    .map((cmds) => samplePathPoints(cmds))
    .filter((stroke) => stroke.length > 0);
};

const RAW_LETTER_STROKES_CACHE = {};
const getRawCharStrokes = (char) => {
  if (!RAW_LETTER_STROKES_CACHE[char] && LETTER_PATHS[char]) {
    RAW_LETTER_STROKES_CACHE[char] = parsePathIntoStrokes(LETTER_PATHS[char]);
  }
  return RAW_LETTER_STROKES_CACHE[char] || [];
};

// Centered, scale-adaptive multi-letter stroke builder for 4 to 6 letter words
const UKG_WORD_STROKES_CACHE = {};
const getWordStrokes = (word) => {
  if (!word) return [];
  if (UKG_WORD_STROKES_CACHE[word]) return UKG_WORD_STROKES_CACHE[word];
  const letters = word.split('');
  const count = letters.length;

  const baseWidth = 55;
  const baseHeight = 135;
  const maxAllowedWidth = 350;

  const targetSpacing = Math.max(8, Math.min(22, Math.floor(110 / Math.max(count, 1))));
  const unscaledTotal = count * baseWidth + (count - 1) * targetSpacing;
  const scale = unscaledTotal > maxAllowedWidth
    ? maxAllowedWidth / unscaledTotal
    : (count <= 4 ? 0.95 : 0.85);

  const scaledWidth = baseWidth * scale;
  const scaledSpacing = targetSpacing * scale;
  const totalWidth = count * scaledWidth + (count - 1) * scaledSpacing;

  const startX = (VIEWBOX_WIDTH - totalWidth) / 2;
  const startY = (VIEWBOX_HEIGHT - baseHeight * scale) / 2;

  const strokes = [];

  letters.forEach((char, letterIdx) => {
    const rawStrokes = getRawCharStrokes(char);
    const offsetX = startX + letterIdx * (scaledWidth + scaledSpacing);
    const offsetY = startY;

    rawStrokes.forEach((rawStroke, strokeIdx) => {
      const scaledPoints = rawStroke.map((pt) => ({
        x: offsetX + pt.x * scale,
        y: offsetY + (pt.y - 10) * scale,
      }));

      const resampled = resamplePoints(scaledPoints, 18).map((p) => ({
        ...p,
        letter: char,
        letterIndex: letterIdx,
        strokeIndex: strokeIdx,
      }));

      if (resampled.length > 0) {
        strokes.push(resampled);
      }
    });
  });

  UKG_WORD_STROKES_CACHE[word] = strokes;
  return strokes;
};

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
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  if (points.length === 2) return `M ${points[0].x} ${points[0].y} L ${points[1].x} ${points[1].y}`;

  let path = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    path += ` Q ${p0.x} ${p0.y} ${(p0.x + p1.x) / 2} ${(p0.y + p1.y) / 2}`;
  }
  const last = points[points.length - 1];
  path += ` L ${last.x} ${last.y}`;
  return path;
};

// ============================================================
// MAIN COMPONENT
// ============================================================

const UKGWordTracing = ({ onComplete, onBack }) => {
  const navigation = useNavigation();
  const { topInset = 0, bottomInset = 0, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const { width } = useWindowDimensions();
  const scale = Math.min(Math.max(width / 375, 0.85), 1.25);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // 1. All useState hooks - MUST be in same order every render
  const [currentIndex, setCurrentIndex] = useState(0);
  const [completedWords, setCompletedWords] = useState([]);
  const [strokeProgress, setStrokeProgress] = useState([]);
  const [selectedColor, setSelectedColor] = useState('#FF4757');
  const [lineWidth, setLineWidth] = useState(22);
  const [strokeColors, setStrokeColors] = useState({});
  const [strokeWidths, setStrokeWidths] = useState({});
  const [completed, setCompleted] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [showHint, setShowHint] = useState(true);
  const [isFingerDown, setIsFingerDown] = useState(false);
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

  // Pulse animation for sound button
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.08, duration: 900, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 900, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulseAnim]);

  // 2. All useRef hooks - MUST be in same order every render
  const currentIndexRef = useRef(currentIndex);
  currentIndexRef.current = currentIndex;
  const completedWordsRef = useRef(completedWords);
  completedWordsRef.current = completedWords;
  const canvasViewRef = useRef(null);
  const canvasOriginRef = useRef({ x: 0, y: 0 });
  const activeGestureRef = useRef(null);
  const canvasSizeRef = useRef({ width: 380, height: 240 });
  const activeStrokeRef = useRef(0);
  const strokeProgressRef = useRef([]);
  const isTracingRef = useRef(false);
  const mountedRef = useRef(true);
  const celebrateTimeoutRef = useRef(null);
  const bounceAnim = useRef(new Animated.Value(0)).current;
  const currentStrokesRef = useRef([]);
  const lineWidthRef = useRef(lineWidth);
  const strokeColorsRef = useRef({});
  const strokeWidthsRef = useRef({});
  const wordScrollRef = useRef(null);
  const isCelebratingRef = useRef(false);
  const nextHandlerRef = useRef(null);
  const rafIdRef = useRef(null);
  const strokePathCacheRef = useRef({});

  const getUserId = useCallback(() => {
    try {
      return sessionService?.getCurrentUser?.()?.id || null;
    } catch (e) {
      return null;
    }
  }, []);

  const saveProgress = useCallback(
    async (completedList, activeIdx) => {
      try {
        const idx = typeof activeIdx === 'number' ? activeIdx : currentIndexRef.current;
        const payload = {
          completedWords: completedList || completedWordsRef.current || [],
          currentIndex: idx,
          lastUpdated: Date.now(),
        };
        await safeStorage.setItem(UKG_WORD_TRACING_STORAGE_KEY, payload);
        const uid = getUserId();
        if (uid) {
          await safeStorage.setItem(`${UKG_WORD_TRACING_STORAGE_KEY}_user_${uid}`, payload);
        }
      } catch (err) {
        console.warn('[WordTracing] Failed to save progress:', err);
      }
    },
    [getUserId]
  );

  const loadSavedProgress = useCallback(async () => {
    try {
      const uid = getUserId();
      let raw = null;
      if (uid) {
        raw = await safeStorage.getItem(`${UKG_WORD_TRACING_STORAGE_KEY}_user_${uid}`);
      }
      if (!raw) {
        raw = await safeStorage.getItem(UKG_WORD_TRACING_STORAGE_KEY);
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
      console.warn('[WordTracing] Failed to load progress:', err);
    }
  }, [getUserId]);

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
      return () => {
        try {
          SoundHelper.stop();
        } catch (e) {}
      };
    }, [loadSavedProgress])
  );

  lineWidthRef.current = lineWidth;

  const handleColorChange = (newColor) => {
    setSelectedColor(newColor);
    const strokeIdx = activeStrokeRef.current;
    strokeColorsRef.current[strokeIdx] = newColor;
    setStrokeColors({ ...strokeColorsRef.current });
  };

  const handleLineWidthChange = (newWidth) => {
    setLineWidth(newWidth);
    const strokeIdx = activeStrokeRef.current;
    strokeWidthsRef.current[strokeIdx] = newWidth;
    setStrokeWidths({ ...strokeWidthsRef.current });
  };

  // Metadata for current Word
  const currentWord = WORDS[currentIndex];
  const wordInfo = WORD_DATA[currentWord] || { word: currentWord, emoji: '📝', phonics: currentWord };
  const currentProgress = ((currentIndex + 1) / WORDS.length) * 100;

  // 3. All useMemo hooks - MUST be in same order every render
  const currentStrokes = useMemo(() => getWordStrokes(currentWord), [currentWord]);
  currentStrokesRef.current = currentStrokes;

  // Check if all strokes are complete - computed value (not a hook)
  const isDrawingComplete = (() => {
    if (strokeProgress.length === 0) return false;
    return strokeProgress.every((progress, index) => {
      const stroke = currentStrokes[index];
      return stroke ? progress >= stroke.length : false;
    });
  })();

  // Handlers - defined before useEffects so they can be referenced
  const handleClear = () => {
    strokePathCacheRef.current = {};
    if (celebrateTimeoutRef.current) clearTimeout(celebrateTimeoutRef.current);
    const strokes = currentStrokesRef.current;
    const initialProgress = strokes.map(() => 0);
    strokeProgressRef.current = initialProgress;
    setStrokeProgress(initialProgress);
    activeStrokeRef.current = 0;
    strokeColorsRef.current = {};
    setStrokeColors({});
    strokeWidthsRef.current = {};
    setStrokeWidths({});
    setCompleted(false);
    setShowCelebration(false);
    setShowHint(true);
    setIsFingerDown(false);
    isTracingRef.current = false;
    isCelebratingRef.current = false;
    safeSpeak("Let's try again! You can do it!");
  };

  const handleNext = () => {
    // Only allow next if drawing is complete
    if (!isDrawingComplete) return;
    
    if (celebrateTimeoutRef.current) clearTimeout(celebrateTimeoutRef.current);
    setShowCelebration(false);
    isCelebratingRef.current = false;
    
    if (currentIndex >= WORDS.length - 1) {
      strokePathCacheRef.current = {};
      strokeColorsRef.current = {};
      setStrokeColors({});
      strokeWidthsRef.current = {};
      setStrokeWidths({});
      setCurrentIndex(0);
      saveProgress(completedWordsRef.current, 0);
      safeSpeak("Great job! Let's start again from the first word!");
      if (onComplete) {
        onComplete({ type: 'word', message: '🎉 Completed all words! Starting again!' });
      }
    } else {
      // Clear current drawing before moving to next
      strokePathCacheRef.current = {};
      strokeColorsRef.current = {};
      setStrokeColors({});
      strokeWidthsRef.current = {};
      setStrokeWidths({});
      const nextIndex = currentIndex + 1;
      const strokes = getWordStrokes(WORDS[nextIndex]);
      const initialProgress = strokes.map(() => 0);
      strokeProgressRef.current = initialProgress;
      setStrokeProgress(initialProgress);
      activeStrokeRef.current = 0;
      setCompleted(false);
      setIsFingerDown(false);
      isTracingRef.current = false;
      setShowHint(true);
      isCelebratingRef.current = false;
      
      setCurrentIndex(nextIndex);
      saveProgress(completedWordsRef.current, nextIndex);
    }
  };

  const handlePrevious = () => {
    if (celebrateTimeoutRef.current) clearTimeout(celebrateTimeoutRef.current);
    setShowCelebration(false);
    isCelebratingRef.current = false;
    
    if (currentIndex > 0) {
      // Clear current drawing before moving to previous
      strokePathCacheRef.current = {};
      strokeColorsRef.current = {};
      setStrokeColors({});
      strokeWidthsRef.current = {};
      setStrokeWidths({});
      const prevIndex = currentIndex - 1;
      const strokes = getWordStrokes(WORDS[prevIndex]);
      const initialProgress = strokes.map(() => 0);
      strokeProgressRef.current = initialProgress;
      setStrokeProgress(initialProgress);
      activeStrokeRef.current = 0;
      setCompleted(false);
      setIsFingerDown(false);
      isTracingRef.current = false;
      setShowHint(true);
      isCelebratingRef.current = false;
      
      setCurrentIndex(prevIndex);
      saveProgress(completedWordsRef.current, prevIndex);
    }
  };

  const handleSelectWord = (index) => {
    if (index !== currentIndex) {
      // Clear current drawing before moving to selected
      strokePathCacheRef.current = {};
      strokeColorsRef.current = {};
      setStrokeColors({});
      strokeWidthsRef.current = {};
      setStrokeWidths({});
      const strokes = getWordStrokes(WORDS[index]);
      const initialProgress = strokes.map(() => 0);
      strokeProgressRef.current = initialProgress;
      setStrokeProgress(initialProgress);
      activeStrokeRef.current = 0;
      setCompleted(false);
      setIsFingerDown(false);
      isTracingRef.current = false;
      setShowCelebration(false);
      isCelebratingRef.current = false;
      setShowHint(true);
      
      setCurrentIndex(index);
      saveProgress(completedWordsRef.current, index);
    }
  };

  // Store handleNext in ref for use in advanceCurrentStroke
  nextHandlerRef.current = handleNext;

  // 4. All useEffect hooks - MUST be in same order every render
  useEffect(() => {
    if (celebrateTimeoutRef.current) clearTimeout(celebrateTimeoutRef.current);
    strokePathCacheRef.current = {};
    strokeColorsRef.current = {};
    setStrokeColors({});
    strokeWidthsRef.current = {};
    setStrokeWidths({});
    const strokes = getWordStrokes(WORDS[currentIndex]);
    currentStrokesRef.current = strokes;
    const initialProgress = strokes.map(() => 0);
    strokeProgressRef.current = initialProgress;
    setStrokeProgress(initialProgress);
    activeStrokeRef.current = 0;
    setCompleted(false);
    setShowCelebration(false);
    setIsFingerDown(false);
    isTracingRef.current = false;
    isCelebratingRef.current = false;
    setShowHint(true);

    // Auto-scroll horizontal selector to keep active word in view
    if (wordScrollRef.current) {
      wordScrollRef.current.scrollTo({
        x: Math.max(0, currentIndex * 72 - 100),
        animated: true,
      });
    }

    const activeWord = WORDS[currentIndex];
    const info = WORD_DATA[activeWord] || { word: activeWord };
    safeSpeak(`Trace the word ${info.word}! ${activeWord}! Touch and trace each letter!`);
  }, [currentIndex]);

  useEffect(() => {
    let timer;
    if (showCelebration) {
      Animated.spring(bounceAnim, {
        toValue: 1,
        friction: 5,
        tension: 40,
        useNativeDriver: true,
      }).start();

      // Automatically advance to the next word after showing celebration
      timer = setTimeout(() => {
        handleNext();
      }, 2500);
    } else {
      bounceAnim.setValue(0);
    }

    return () => {
      if (timer) clearTimeout(timer);
    };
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
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
      if (celebrateTimeoutRef.current) clearTimeout(celebrateTimeoutRef.current);
      try {
        SoundHelper.stop();
      } catch (e) {}
    };
  }, []);

  // Coordinate converter - SIMPLIFIED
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

  // Advance trace progress
  const advanceCurrentStroke = (strokeIdx, targetP) => {
    const strokes = currentStrokesRef.current;
    const stroke = strokes[strokeIdx];
    if (!stroke) return;

    const clampedP = Math.min(targetP, stroke.length);
    if (clampedP <= (strokeProgressRef.current[strokeIdx] || 0)) return;

    strokeProgressRef.current[strokeIdx] = clampedP;
    if (!rafIdRef.current) {
      rafIdRef.current = requestAnimationFrame(() => {
        rafIdRef.current = null;
        if (mountedRef.current) {
          setStrokeProgress([...strokeProgressRef.current]);
        }
      });
    }

    if (clampedP >= stroke.length) {
      strokePathCacheRef.current[strokeIdx] = createSmoothPath(stroke);
      const nextStrokeIdx = strokeIdx + 1;

      if (nextStrokeIdx < strokes.length) {
        activeStrokeRef.current = nextStrokeIdx;
        isTracingRef.current = false;
      } else {
        setCompleted(true);
        isTracingRef.current = false;
        setIsFingerDown(false);

        const activeWord = WORDS[currentIndex];
        const info = WORD_DATA[activeWord] || { word: activeWord };

        const updated = Array.from(new Set([...completedWordsRef.current, activeWord]));
        setCompletedWords(updated);
        completedWordsRef.current = updated;
        saveProgress(updated, currentIndex);

        // IMPORTANT: Show celebration IMMEDIATELY, don't wait for speech
        if (!isCelebratingRef.current) {
          isCelebratingRef.current = true;
          setShowCelebration(true);
        }

        // Speak praise in the background (doesn't block celebration)
        safeSpeak(`Awesome job tracing ${info.word}! ${activeWord}!`);

        if (onComplete) {
          onComplete({
            type: 'word',
            word: activeWord,
            message: `🎉 Completed word ${activeWord}!`,
          });
        }
      }
    }
  };

  // 5. PanResponder - useMemo with empty dependency array
  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false,

        onPanResponderGrant: (e) => {
          if (completed || isCelebratingRef.current) return;
          const strokeIdx = activeStrokeRef.current;
          const stroke = currentStrokesRef.current[strokeIdx];
          if (!stroke || !stroke.length) return;

          let startX = e.nativeEvent.locationX;
          let startY = e.nativeEvent.locationY;
          if (typeof startX !== 'number' || isNaN(startX) || typeof startY !== 'number' || isNaN(startY)) {
            startX = (e.nativeEvent.pageX || 0) - (canvasOriginRef.current?.x || 0);
            startY = (e.nativeEvent.pageY || 0) - (canvasOriginRef.current?.y || 0);
          }
          activeGestureRef.current = { startX, startY };

          if (!strokeColorsRef.current[strokeIdx]) {
            strokeColorsRef.current[strokeIdx] = selectedColor;
            setStrokeColors({ ...strokeColorsRef.current });
          }
          if (!strokeWidthsRef.current[strokeIdx]) {
            strokeWidthsRef.current[strokeIdx] = lineWidthRef.current;
            setStrokeWidths({ ...strokeWidthsRef.current });
          }

          const currentP = strokeProgressRef.current[strokeIdx] || 0;
          if (currentP >= stroke.length) return;

          const touchPoint = getViewBoxCoords(startX, startY);
          const expectedDot = stroke[currentP];
          if (!expectedDot) return;

          const dynamicRadius = Math.max(48, BASE_TOUCH_RADIUS + (lineWidthRef.current - 22) * 0.4);
          const dist = Math.hypot(touchPoint.x - expectedDot.x, touchPoint.y - expectedDot.y);
          const tolerance = dynamicRadius + 22;

          if (dist <= tolerance) {
            isTracingRef.current = true;
            setIsFingerDown(true);
            setShowHint(false);

            let targetP = currentP;
            for (let step = 0; step <= MAX_FORWARD; step++) {
              const candidate = currentP + step;
              if (candidate >= stroke.length) {
                targetP = stroke.length;
                break;
              }
              const candidateDot = stroke[candidate];
              const cDist = Math.hypot(touchPoint.x - candidateDot.x, touchPoint.y - candidateDot.y);
              if (cDist <= tolerance + step * 3) {
                targetP = candidate + 1;
              } else {
                break;
              }
            }
            if (targetP > currentP) {
              if (targetP >= stroke.length - 2) {
                advanceCurrentStroke(strokeIdx, stroke.length);
              } else {
                advanceCurrentStroke(strokeIdx, targetP);
              }
            }
          }
        },

        onPanResponderMove: (e, gestureState) => {
          if (completed || isCelebratingRef.current) return;

          const strokeIdx = activeStrokeRef.current;
          const stroke = currentStrokesRef.current[strokeIdx];
          if (!stroke || !stroke.length) return;

          const currentP = strokeProgressRef.current[strokeIdx] || 0;
          if (currentP >= stroke.length) return;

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

          const touchPoint = getViewBoxCoords(curX, curY);
          const expectedDot = stroke[currentP];
          if (!expectedDot) return;

          const dynamicRadius = Math.max(50, BASE_TOUCH_RADIUS + (lineWidthRef.current - 22) * 0.4);
          const dist = Math.hypot(touchPoint.x - expectedDot.x, touchPoint.y - expectedDot.y);
          const tolerance = dynamicRadius + 24;

          if (dist <= tolerance) {
            isTracingRef.current = true;
            setIsFingerDown(true);
            let targetP = currentP;

            for (let step = 0; step <= MAX_FORWARD; step++) {
              const candidate = currentP + step;
              if (candidate >= stroke.length) {
                targetP = stroke.length;
                break;
              }
              const candidateDot = stroke[candidate];
              const cDist = Math.hypot(touchPoint.x - candidateDot.x, touchPoint.y - candidateDot.y);
              if (cDist <= tolerance + step * 3) {
                targetP = candidate + 1;
              } else {
                break;
              }
            }

            if (targetP > currentP) {
              if (targetP >= stroke.length - 2) {
                advanceCurrentStroke(strokeIdx, stroke.length);
              } else {
                advanceCurrentStroke(strokeIdx, targetP);
              }
            }
          }
        },

        onPanResponderRelease: () => {
          setIsFingerDown(false);
          isTracingRef.current = false;
          activeGestureRef.current = null;
        },
        onPanResponderTerminate: () => {
          setIsFingerDown(false);
          isTracingRef.current = false;
          activeGestureRef.current = null;
        },
      }),
    []
  );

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

  // 6. Computed values for rendering - after all hooks
  const activeStrokeIndex = (() => {
    for (let i = 0; i < currentStrokes.length; i++) {
      const progress = strokeProgress[i] || 0;
      if (progress < (currentStrokes[i]?.length || 0)) {
        return i;
      }
    }
    return Math.max(0, currentStrokes.length - 1);
  })();

  const activeStroke = currentStrokes[activeStrokeIndex];
  const activeDotIdx = strokeProgress[activeStrokeIndex] || 0;
  const currentTargetDot =
    !completed && activeStroke && activeDotIdx < activeStroke.length
      ? activeStroke[activeDotIdx]
      : null;

  const handleBack = () => {
    Vibration.vibrate(8);
    try {
      SoundHelper.stop();
    } catch (e) {}
    if (onBack) {
      onBack();
    } else {
      navigation.goBack();
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: THEME_COLOR }]}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={true} />

      {/* MODERN GRADIENT HEADER MATCHING VIEW THEME COLOR (NEVER CUT OFF FROM TOP) */}
      <LinearGradient
        colors={['#A46EFF', '#8243F5', '#6D28D9']}
        style={[styles.header, {
            minHeight: headerMinHeight,
            paddingHorizontal: Math.round(16 * scale),
            paddingTop: headerPaddingTop,
            paddingBottom: headerPaddingBottom,
          },
        ]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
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
              activeOpacity={0.8}
            >
              <Icon name="arrow-back" size={Math.round(28 * scale)} color="#FFFFFF" />
            </TouchableOpacity>

            <View style={styles.headerCenter}>
              <View style={styles.headerTitleRow}>
                <Text
                  style={[styles.headerTitle, { fontSize: Math.round(25 * scale) }]} adjustsFontSizeToFit={true} minimumFontScale={0.75}
                  numberOfLines={1}
                >
                  📝 Word Tracing
                </Text>
                <View style={styles.headerLevelPill}>
                  <Text style={styles.headerLevelPillText}>UKG</Text>
                </View>
              </View>
              <Text style={[styles.headerSubtitle, { fontSize: Math.round(14 * scale) }]} numberOfLines={1}>
                Trace '{currentWord}' • Word {currentIndex + 1} of {WORDS.length}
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
        {/* HORIZONTAL WORD SELECTOR CHIPS */}
        <View style={styles.allWordsContainer}>
        <ScrollView
          ref={wordScrollRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.allWordsScrollContent}
        >
          {WORDS.map((w, idx) => {
            const isSelected = idx === currentIndex;
            return (
              <TouchableOpacity
                key={w}
                style={[
                  styles.wordChip,
                  isSelected && styles.wordChipActive,
                ]}
                onPress={() => handleSelectWord(idx)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.wordChipText,
                    isSelected && styles.wordChipTextActive,
                  ]}
                >
                  {w}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* FIXED CLEAN KID WORD CARD */}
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

      {/* TOOLBAR: COLOR BLOBS (CHANGES DRAWING STROKE ONLY) & THICKNESS */}
      <View style={styles.toolsBar}>
        {/* Color Blobs: Selecting a color only changes the drawing line */}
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
                onPress={() => handleColorChange(c.color)}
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
                  onPress={() => handleLineWidthChange(opt.value)}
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
              onPress={() => handleLineWidthChange(Math.max(lineWidth - 4, 12))}
              activeOpacity={0.6}
            >
              <Text style={styles.stepBtnText}>–</Text>
            </TouchableOpacity>

            <View style={styles.stepValueBadge}>
              {/* Preview dot accurately displays the active drawing ink color */}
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
              onPress={() => handleLineWidthChange(Math.min(lineWidth + 4, 50))}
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
        style={[
          styles.drawingPaper,
          isFingerDown && styles.drawingPaperActive,
          completed && styles.drawingPaperCompleted,
        ]}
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
          {/* Faint Complete Guide Strokes in Background */}
          {currentStrokes.map((stroke, strokeIdx) => {
            const pathD = createSmoothPath(stroke);
            if (!pathD) return null;
            return (
              <Path
                key={`guide-bg-${strokeIdx}`}
                d={pathD}
                fill="none"
                stroke="#94A3B8"
                strokeWidth={2}
                strokeDasharray="4,6"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={0.3}
              />
            );
          })}

          {/* Tracing Dots */}
          {currentStrokes.map((stroke, strokeIdx) => {
            const completedInStroke = strokeProgress[strokeIdx] || 0;
            const isActiveStroke = strokeIdx === activeStrokeIndex;

            return (
              <G key={`stroke-dots-${strokeIdx}`}>
                {stroke.map((pt, dotIdx) => {
                  if (dotIdx < completedInStroke) return null;
                  return (
                    <Circle
                      key={`dot-${strokeIdx}-${dotIdx}`}
                      cx={pt.x}
                      cy={pt.y}
                      r={7.5}
                      fill={isActiveStroke ? '#FFFFFF' : '#F1F5F9'}
                      stroke={isActiveStroke ? '#94A3B8' : '#CBD5E1'}
                      strokeWidth={2}
                    />
                  );
                })}
              </G>
            );
          })}

          {/* TRACED STROKES DRAWN BY CHILD - USES per-stroke color/width */}
          {currentStrokes.map((stroke, idx) => {
            const count = strokeProgress[idx] || 0;
            if (count === 0) return null;
            const pathD =
              count >= stroke.length && strokePathCacheRef.current[idx]
                ? strokePathCacheRef.current[idx]
                : createSmoothPath(stroke.slice(0, count));
            if (!pathD) return null;

            const strokeColor = strokeColors[idx] || selectedColor;
            const strokeWidth = strokeWidths[idx] || lineWidth;

            return (
              <G key={`traced-${idx}`}>
                <Path
                  d={pathD}
                  fill="none"
                  stroke="rgba(0,0,0,0.08)"
                  strokeWidth={strokeWidth + 6}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  transform="translate(2, 3)"
                />
                <Path
                  d={pathD}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth={strokeWidth}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <Path
                  d={pathD}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth={Math.max(3, strokeWidth * 0.22)}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  transform="translate(-1.5, -2)"
                  opacity={0.6}
                />
              </G>
            );
          })}

          {/* Pulsing Guide Target Dot */}
          {currentTargetDot && (
            <G>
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
                cx={currentTargetDot.x - 2.5}
                cy={currentTargetDot.y - 2.5}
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

        {/* CELEBRATION BOX - SHOWS IMMEDIATELY WHEN COMPLETED */}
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
              <Text style={styles.celebrateTitle}>You Did It!</Text>
              <Text style={styles.celebrateSub}>Awesome job tracing word {currentWord}!</Text>
            </View>
          </Animated.View>
        )}
      </View>

      {/* FOOTER CONTROLS - CLEAN & THEMED */}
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
          <Icon name="arrow-back" size={22} color="#FFFFFF" />
          <Text style={styles.kidBtnText}>Prev</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.kidBtn, styles.btnClear]}
          onPress={handleClear}
          activeOpacity={0.7}
        >
          <Icon name="refresh" size={22} color={THEME_COLOR} />
          <Text style={styles.btnClearText}>Clear</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.kidBtn,
            styles.btnNext,
            !isDrawingComplete && styles.btnDisabled,
          ]}
          disabled={!isDrawingComplete}
          onPress={handleNext}
          activeOpacity={0.7}
        >
          <Text style={styles.kidBtnText}>Next</Text>
          <Icon name="arrow-forward" size={22} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* PROGRESS BAR */}
      <View style={styles.progressContainer}>
        <View style={styles.progressHeader}>
          <Text style={styles.progressLabel}>Word Learning</Text>
          <Text style={styles.progressValue}>
            {currentIndex + 1} of {WORDS.length}
          </Text>
        </View>
        <View style={styles.progressTrack}>
          <View
            style={[styles.progressFill, { width: `${currentProgress}%` }]}
          />
        </View>
      </View>
      </View>
    </View>
  );
};

// ============================================================
// STYLES
// ============================================================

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
  allWordsContainer: {
    backgroundColor: '#FAF5FF',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#DDD6FE',
  },
  allWordsScrollContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    gap: 6,
  },
  wordChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DDD6FE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  wordChipActive: {
    backgroundColor: '#7C3AED',
    borderColor: '#6D28D9',
    elevation: 2,
    transform: [{ scale: 1.05 }],
  },
  wordChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6D28D9',
  },
  wordChipTextActive: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
  phonicsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 12,
    marginTop: 4,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#DDD6FE',
    elevation: 2,
  },
  phonicsLetterBadge: {
    minWidth: 54,
    paddingHorizontal: 8,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#EDE9FE',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#C4B5FD',
  },
  letterBig: {
    fontSize: 20,
    fontWeight: 'bold',
    letterSpacing: 2,
    color: '#6D28D9',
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
    color: '#7C3AED',
  },
  boldWord: {
    fontWeight: 'bold',
    fontSize: 20,
    color: '#7C3AED',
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
    borderColor: '#7C3AED',
    backgroundColor: '#EDE9FE',
    elevation: 1,
  },
  presetText: {
    fontSize: 11,
    color: '#64748B',
  },
  presetTextSelected: {
    color: '#6D28D9',
    fontWeight: 'bold',
  },
  stepperContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#DDD6FE',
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
    backgroundColor: '#7C3AED',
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
    minHeight: 160,
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 2.5,
    borderColor: '#DDD6FE',
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
  },
  drawingPaperActive: {
    borderColor: '#7C3AED',
    elevation: 5,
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
    backgroundColor: '#7C3AED',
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
    backgroundColor: 'rgba(255, 255, 255, 0.88)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 20,
  },
  celebrateCard: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 32,
    paddingVertical: 24,
    borderRadius: 24,
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#2ED573',
    elevation: 6,
  },
  celebrateStars: {
    fontSize: 32,
    marginBottom: 6,
  },
  celebrateTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2ED573',
  },
  celebrateSub: {
    fontSize: 14,
    color: '#475569',
    marginTop: 4,
    textAlign: 'center',
  },
  footerControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  kidBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
    gap: 6,
  },
  btnPrev: {
    backgroundColor: '#64748B',
  },
  btnClear: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#7C3AED',
  },
  btnNext: {
    backgroundColor: '#7C3AED',
  },
  btnDisabled: {
    backgroundColor: '#CBD5E1',
    opacity: 0.6,
  },
  kidBtnText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
  btnClearText: {
    fontWeight: 'bold',
    fontSize: 14,
    color: '#7C3AED',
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

export default UKGWordTracing;