// src/screens/ukg/Drawing/UKGLetterTracing.jsx
// UKG Capital Letters Tracing - A to Z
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

export const UKG_LETTER_TRACING_STORAGE_KEY = '@kahaniland_ukg_letter_tracing';

// ============================================================
// CONSTANTS & LETTER METRICS
// ============================================================

const THEME_COLOR = '#2563EB';
const THEME_GRADIENT = ['#3B82F6', '#2563EB', '#1D4ED8'];

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

const PHONICS_DATA = {
  A: { word: 'Astronaut', emoji: '👨‍🚀' },
  B: { word: 'Butterfly', emoji: '🦋' },
  C: { word: 'Computer', emoji: '💻' },
  D: { word: 'Dinosaur', emoji: '🦖' },
  E: { word: 'Elephant', emoji: '🐘' },
  F: { word: 'Flamingo', emoji: '🦩' },
  G: { word: 'Giraffe', emoji: '🦒' },
  H: { word: 'Helicopter', emoji: '🚁' },
  I: { word: 'Iceberg', emoji: '🧊' },
  J: { word: 'Jellyfish', emoji: '🪼' },
  K: { word: 'Kangaroo', emoji: '🦘' },
  L: { word: 'Leopard', emoji: '🐆' },
  M: { word: 'Mountain', emoji: '🏔️' },
  N: { word: 'Night Sky', emoji: '🌌' },
  O: { word: 'Octopus', emoji: '🐙' },
  P: { word: 'Penguin', emoji: '🐧' },
  Q: { word: 'Question', emoji: '❓' },
  R: { word: 'Rainbow', emoji: '🌈' },
  S: { word: 'Sunflower', emoji: '🌻' },
  T: { word: 'Telescope', emoji: '🔭' },
  U: { word: 'Universe', emoji: '🪐' },
  V: { word: 'Volcano', emoji: '🌋' },
  W: { word: 'Waterfall', emoji: '🌊' },
  X: { word: 'X-Ray Fish', emoji: '🦴' },
  Y: { word: 'Yellow Submarine', emoji: '🚤' },
  Z: { word: 'Zeppelin', emoji: '🎈' },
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

const VIEWBOX_WIDTH = 400;
const VIEWBOX_HEIGHT = 380;

const BASE_TOUCH_RADIUS = 42;
const DOT_SPACING = 22;
const MAX_FORWARD = 25;

// Uppercase paths scaled & centered for 400x380
const LETTER_PATHS = {
  A: 'M200 40 L100 330 M200 40 L300 330 M135 235 L265 235',
  B: 'M120 40 L120 330 M120 40 L220 40 C280 40 280 175 220 175 L120 175 M120 175 L225 175 C295 175 295 330 225 330 L120 330',
  C: 'M290 95 C255 40 145 40 120 185 C100 295 240 330 290 275',
  D: 'M120 40 L120 330 M120 40 L210 40 C300 40 300 330 210 330 L120 330',
  E: 'M290 40 L120 40 L120 330 L290 330 M120 185 L260 185',
  F: 'M290 40 L120 40 L120 330 M120 185 L260 185',
  G: 'M290 95 C255 40 145 40 120 185 C100 295 240 330 290 275 L290 190 L210 190',
  H: 'M120 40 L120 330 M280 40 L280 330 M120 185 L280 185',
  I: 'M200 40 L200 330 M130 40 L270 40 M130 330 L270 330',
  J: 'M260 40 L260 260 C260 320 210 335 160 335 C120 335 110 300 110 270 M180 40 L300 40',
  K: 'M120 40 L120 330 M280 40 L120 185 L280 330',
  L: 'M130 40 L130 330 L280 330',
  M: 'M100 330 L100 40 L200 220 L300 40 L300 330',
  N: 'M120 330 L120 40 L280 330 L280 40',
  O: 'M200 40 C110 40 110 330 200 330 C290 330 290 40 200 40 Z',
  P: 'M120 330 L120 40 M120 40 L220 40 C285 40 285 190 220 190 L120 190',
  Q: 'M200 40 C110 40 110 330 200 330 C290 330 290 40 200 40 Z M230 250 L290 330',
  R: 'M120 330 L120 40 M120 40 L220 40 C285 40 285 185 220 185 L120 185 M190 185 L285 330',
  S: 'M280 100 C250 40 150 40 140 120 C130 200 270 190 270 260 C270 330 150 330 120 270',
  T: 'M110 40 L290 40 M200 40 L200 330',
  U: 'M120 40 L120 240 C120 330 280 330 280 240 L280 40',
  V: 'M110 40 L200 330 L290 40',
  W: 'M90 40 L135 330 L200 170 L265 330 L310 40',
  X: 'M110 40 L290 330 M290 40 L110 330',
  Y: 'M110 40 L200 185 L290 40 M200 185 L200 330',
  Z: 'M110 40 L290 40 L110 330 L290 330',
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

  for (let i = 0; i < commands.length; i++) {
    const cmd = commands[i];
    const { type, args } = cmd;

    switch (type) {
      case 'M':
      case 'm': {
        currX = args[0];
        currY = args[1];
        points.push({ x: currX, y: currY });
        break;
      }
      case 'L':
      case 'l': {
        for (let j = 0; j < args.length; j += 2) {
          const destX = args[j];
          const destY = args[j + 1];
          const dx = destX - currX;
          const dy = destY - currY;
          const dist = Math.hypot(dx, dy);
          const steps = Math.max(4, Math.ceil(dist / 6));

          for (let s = 1; s <= steps; s++) {
            const t = s / steps;
            points.push({ x: currX + dx * t, y: currY + dy * t });
          }
          currX = destX;
          currY = destY;
        }
        break;
      }
      case 'C': {
        for (let j = 0; j < args.length; j += 6) {
          const cp1x = args[j];
          const cp1y = args[j + 1];
          const cp2x = args[j + 2];
          const cp2y = args[j + 3];
          const destX = args[j + 4];
          const destY = args[j + 5];

          const startX = currX;
          const startY = currY;
          const dist = Math.hypot(destX - startX, destY - startY);
          const steps = Math.max(10, Math.ceil(dist / 5));

          for (let s = 1; s <= steps; s++) {
            const t = s / steps;
            const mt = 1 - t;
            const x =
              mt * mt * mt * startX +
              3 * mt * mt * t * cp1x +
              3 * mt * t * t * cp2x +
              t * t * t * destX;
            const y =
              mt * mt * mt * startY +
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
      case 'Z':
      case 'z': {
        if (points.length > 0) {
          const first = points[0];
          const dx = first.x - currX;
          const dy = first.y - currY;
          const dist = Math.hypot(dx, dy);
          const steps = Math.max(4, Math.ceil(dist / 6));
          for (let s = 1; s <= steps; s++) {
            const t = s / steps;
            points.push({ x: currX + dx * t, y: currY + dy * t });
          }
          currX = first.x;
          currY = first.y;
        }
        break;
      }
      default:
        break;
    }
  }
  return points;
};

const resamplePoints = (points, spacing = 16) => {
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
    .filter((stroke) => stroke.length > 0)
    .map((stroke) => resamplePoints(stroke, DOT_SPACING));
};

const UKG_LETTER_CACHE = {};
const getLetterStrokes = (letter) => {
  if (!UKG_LETTER_CACHE[letter] && LETTER_PATHS[letter]) {
    UKG_LETTER_CACHE[letter] = parsePathIntoStrokes(LETTER_PATHS[letter]);
  }
  return UKG_LETTER_CACHE[letter] || [];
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

// ============================================================
// MAIN COMPONENT
// ============================================================

const UKGLetterTracing = ({ onComplete, onBack }) => {
  const navigation = useNavigation();
  const { topInset = 0, bottomInset = 0, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const { width } = useWindowDimensions();
  const scale = Math.min(Math.max(width / 375, 0.85), 1.25);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // 1. All useState hooks
  const [currentIndex, setCurrentIndex] = useState(0);
  const [completedLetters, setCompletedLetters] = useState([]);
  const [strokeProgress, setStrokeProgress] = useState([]);
  const [activeStrokeIndex, setActiveStrokeIndex] = useState(0);
  const [selectedColor, setSelectedColor] = useState('#FF4757');
  const [lineWidth, setLineWidth] = useState(22);
  const [strokeColors, setStrokeColors] = useState({});
  const [strokeWidths, setStrokeWidths] = useState({});
  const [completed, setCompleted] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [showHint, setShowHint] = useState(true);
  const [scrollEnabled, setScrollEnabled] = useState(true);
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

  // 2. All useRef hooks
  const currentIndexRef = useRef(currentIndex);
  currentIndexRef.current = currentIndex;
  const completedLettersRef = useRef(completedLetters);
  completedLettersRef.current = completedLetters;
  const canvasViewRef = useRef(null);
  const canvasOriginRef = useRef({ x: 0, y: 0 });
  const activeGestureRef = useRef(null);
  const canvasSizeRef = useRef({ width: 400, height: 380 });
  const activeStrokeRef = useRef(0);
  const strokeProgressRef = useRef([]);
  const isTracingRef = useRef(false);
  const mountedRef = useRef(true);
  const celebrateTimeoutRef = useRef(null);
  const rafIdRef = useRef(null);
  const bounceAnim = useRef(new Animated.Value(0)).current;
  const currentStrokesRef = useRef([]);
  const lineWidthRef = useRef(lineWidth);
  const strokeColorsRef = useRef({});
  const strokeWidthsRef = useRef({});
  const isCelebratingRef = useRef(false);
  const nextHandlerRef = useRef(null);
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
          completedLetters: completedList || completedLettersRef.current || [],
          currentIndex: idx,
          lastUpdated: Date.now(),
        };
        await safeStorage.setItem(UKG_LETTER_TRACING_STORAGE_KEY, payload);
        const uid = getUserId();
        if (uid) {
          await safeStorage.setItem(`${UKG_LETTER_TRACING_STORAGE_KEY}_user_${uid}`, payload);
        }
      } catch (err) {
        console.warn('[UKGLetterTracing] Failed to save progress:', err);
      }
    },
    [getUserId]
  );

  const loadSavedProgress = useCallback(async () => {
    try {
      const uid = getUserId();
      let raw = null;
      if (uid) {
        raw = await safeStorage.getItem(`${UKG_LETTER_TRACING_STORAGE_KEY}_user_${uid}`);
      }
      if (!raw) {
        raw = await safeStorage.getItem(UKG_LETTER_TRACING_STORAGE_KEY);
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
      console.warn('[UKGLetterTracing] Failed to load progress:', err);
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

  // Current Letter Metadata
  const currentLetter = LETTERS[currentIndex];
  const phonics = PHONICS_DATA[currentLetter] || { word: currentLetter, emoji: '⭐' };
  const currentLetterProgress = ((currentIndex + 1) / LETTERS.length) * 100;

  // 3. useMemo hooks
  const currentStrokes = useMemo(() => getLetterStrokes(currentLetter), [currentLetter]);
  currentStrokesRef.current = currentStrokes;

  const strokeGuidePaths = useMemo(() => {
    return currentStrokes.map((stroke) => {
      if (!stroke || stroke.length === 0) return '';
      let d = `M ${stroke[0].x} ${stroke[0].y}`;
      for (let i = 1; i < stroke.length; i++) {
        d += ` L ${stroke[i].x} ${stroke[i].y}`;
      }
      return d;
    });
  }, [currentStrokes]);

  const isDrawingComplete = (() => {
    if (strokeProgress.length === 0) return false;
    return strokeProgress.every((progress, index) => {
      const stroke = currentStrokes[index];
      return stroke ? progress >= stroke.length : false;
    });
  })();

  // Handlers
  const handleClear = () => {
    strokePathCacheRef.current = {};
    if (celebrateTimeoutRef.current) clearTimeout(celebrateTimeoutRef.current);
    const strokes = currentStrokesRef.current;
    const initialProgress = strokes.map(() => 0);
    strokeProgressRef.current = initialProgress;
    setStrokeProgress(initialProgress);
    activeStrokeRef.current = 0;
    setActiveStrokeIndex(0);
    strokeColorsRef.current = {};
    setStrokeColors({});
    strokeWidthsRef.current = {};
    setStrokeWidths({});
    isTracingRef.current = false;
    setCompleted(false);
    setShowCelebration(false);
    setShowHint(true);
    isCelebratingRef.current = false;
    safeSpeak("Let's try again! You can do it!");
  };

  const handleNext = () => {
    if (!isDrawingComplete) return;

    if (celebrateTimeoutRef.current) clearTimeout(celebrateTimeoutRef.current);
    setShowCelebration(false);
    isCelebratingRef.current = false;

    if (currentIndex >= LETTERS.length - 1) {
      strokePathCacheRef.current = {};
      strokeColorsRef.current = {};
      setStrokeColors({});
      strokeWidthsRef.current = {};
      setStrokeWidths({});
      setCurrentIndex(0);
      saveProgress(completedLettersRef.current, 0);
      safeSpeak("Great job! Let's start again from letter A!");
      if (onComplete) {
        onComplete({ type: 'letter', message: '🔄 Completed all letters! Starting again from A!' });
      }
    } else {
      strokePathCacheRef.current = {};
      strokeColorsRef.current = {};
      setStrokeColors({});
      strokeWidthsRef.current = {};
      setStrokeWidths({});
      const nextIndex = currentIndex + 1;
      const strokes = getLetterStrokes(LETTERS[nextIndex]);
      const initialProgress = strokes.map(() => 0);
      strokeProgressRef.current = initialProgress;
      setStrokeProgress(initialProgress);
      activeStrokeRef.current = 0;
      setActiveStrokeIndex(0);
      setCompleted(false);
      isTracingRef.current = false;
      setShowHint(true);
      isCelebratingRef.current = false;
      setCurrentIndex(nextIndex);
      saveProgress(completedLettersRef.current, nextIndex);
    }
  };

  const handlePrevious = () => {
    if (celebrateTimeoutRef.current) clearTimeout(celebrateTimeoutRef.current);
    setShowCelebration(false);
    isCelebratingRef.current = false;

    if (currentIndex > 0) {
      strokePathCacheRef.current = {};
      strokeColorsRef.current = {};
      setStrokeColors({});
      strokeWidthsRef.current = {};
      setStrokeWidths({});
      const prevIndex = currentIndex - 1;
      const strokes = getLetterStrokes(LETTERS[prevIndex]);
      const initialProgress = strokes.map(() => 0);
      strokeProgressRef.current = initialProgress;
      setStrokeProgress(initialProgress);
      activeStrokeRef.current = 0;
      setActiveStrokeIndex(0);
      setCompleted(false);
      isTracingRef.current = false;
      setShowHint(true);
      isCelebratingRef.current = false;
      setCurrentIndex(prevIndex);
      saveProgress(completedLettersRef.current, prevIndex);
    }
  };

  nextHandlerRef.current = handleNext;

  // 4. Effects
  useEffect(() => {
    if (celebrateTimeoutRef.current) clearTimeout(celebrateTimeoutRef.current);
    strokePathCacheRef.current = {};
    strokeColorsRef.current = {};
    setStrokeColors({});
    strokeWidthsRef.current = {};
    setStrokeWidths({});
    const strokes = getLetterStrokes(LETTERS[currentIndex]);
    currentStrokesRef.current = strokes;
    const initialProgress = strokes.map(() => 0);
    strokeProgressRef.current = initialProgress;
    setStrokeProgress(initialProgress);
    activeStrokeRef.current = 0;
    setActiveStrokeIndex(0);
    isTracingRef.current = false;
    setCompleted(false);
    setShowCelebration(false);
    setShowHint(true);
    isCelebratingRef.current = false;

    safeSpeak(`${LETTERS[currentIndex]} for ${PHONICS_DATA[LETTERS[currentIndex]]?.word || ''}! Touch and trace it!`);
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
      if (celebrateTimeoutRef.current) clearTimeout(celebrateTimeoutRef.current);
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
      try {
        SoundHelper.stop();
      } catch (e) {}
    };
  }, []);

  // Advance Stroke Helper
  const advanceCurrentStroke = (strokeIdx, newProgress) => {
    const strokes = currentStrokesRef.current;
    const stroke = strokes[strokeIdx];
    if (!stroke) return;

    const clamped = Math.max(0, Math.min(newProgress, stroke.length));
    if (clamped <= strokeProgressRef.current[strokeIdx]) return;

    strokeProgressRef.current[strokeIdx] = clamped;

    if (!rafIdRef.current) {
      rafIdRef.current = requestAnimationFrame(() => {
        rafIdRef.current = null;
        if (mountedRef.current) {
          setStrokeProgress([...strokeProgressRef.current]);
        }
      });
    }

    setShowHint(false);

    if (clamped >= stroke.length) {
      if (stroke && stroke.length > 0) {
        let fullPath = `M ${stroke[0].x} ${stroke[0].y}`;
        for (let i = 1; i < stroke.length; i++) {
          fullPath += ` L ${stroke[i].x} ${stroke[i].y}`;
        }
        strokePathCacheRef.current[strokeIdx] = fullPath;
      }
      const nextStrokeIdx = strokeIdx + 1;
      if (nextStrokeIdx < strokes.length) {
        activeStrokeRef.current = nextStrokeIdx;
        setActiveStrokeIndex(nextStrokeIdx);
        safeSpeak('Great! Now trace line ' + (nextStrokeIdx + 1));
      } else {
        setCompleted(true);
        isTracingRef.current = false;

        const currentL = LETTERS[currentIndex];
        const updatedLetters = Array.from(new Set([...completedLettersRef.current, currentL]));
        setCompletedLetters(updatedLetters);
        completedLettersRef.current = updatedLetters;
        saveProgress(updatedLetters, currentIndex);

        if (!isCelebratingRef.current) {
          isCelebratingRef.current = true;
          setShowCelebration(true);
        }

        safeSpeak(`Hooray! You traced letter ${LETTERS[currentIndex]}!`);

        if (celebrateTimeoutRef.current) clearTimeout(celebrateTimeoutRef.current);
        celebrateTimeoutRef.current = setTimeout(() => {
          if (mountedRef.current && nextHandlerRef.current) {
            nextHandlerRef.current();
          }
        }, 2500);
      }
    }
  };

  const getViewBoxCoords = (locationX, locationY) => {
    const { width: cWidth, height: cHeight } = canvasSizeRef.current;
    if (!cWidth || !cHeight) return { x: 0, y: 0 };

    const cScale = Math.min(cWidth / VIEWBOX_WIDTH, cHeight / VIEWBOX_HEIGHT);
    const offsetX = (cWidth - VIEWBOX_WIDTH * cScale) / 2;
    const offsetY = (cHeight - VIEWBOX_HEIGHT * cScale) / 2;

    const x = (locationX - offsetX) / cScale;
    const y = (locationY - offsetY) / cScale;

    return {
      x: Math.max(0, Math.min(VIEWBOX_WIDTH, x)),
      y: Math.max(0, Math.min(VIEWBOX_HEIGHT, y)),
    };
  };

  // 5. PanResponder (ONLY TOUCH & DRAG TO DRAW)
  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false,

        onPanResponderGrant: (e) => {
          if (!mountedRef.current || completed || isCelebratingRef.current) return;
          setScrollEnabled(false);

          let startX = e.nativeEvent.locationX;
          let startY = e.nativeEvent.locationY;
          if (typeof startX !== 'number' || isNaN(startX) || typeof startY !== 'number' || isNaN(startY)) {
            startX = (e.nativeEvent.pageX || 0) - (canvasOriginRef.current?.x || 0);
            startY = (e.nativeEvent.pageY || 0) - (canvasOriginRef.current?.y || 0);
          }
          activeGestureRef.current = { startX, startY };

          const touchPoint = getViewBoxCoords(startX, startY);
          const strokeIdx = activeStrokeRef.current;
          const stroke = currentStrokesRef.current[strokeIdx];
          if (!stroke || !stroke.length) return;

          if (!strokeColorsRef.current[strokeIdx]) {
            strokeColorsRef.current[strokeIdx] = selectedColor;
            setStrokeColors({ ...strokeColorsRef.current });
          }
          if (!strokeWidthsRef.current[strokeIdx]) {
            strokeWidthsRef.current[strokeIdx] = lineWidthRef.current;
            setStrokeWidths({ ...strokeWidthsRef.current });
          }

          const dynamicRadius = Math.max(48, BASE_TOUCH_RADIUS + (lineWidthRef.current - 22) * 0.4);
          const currentP = strokeProgressRef.current[strokeIdx] || 0;

          if (currentP === 0) {
            let nearestDist = Infinity;
            let nearestIdx = -1;
            const lookAhead = Math.min(18, stroke.length);

            for (let i = 0; i < lookAhead; i++) {
              const dot = stroke[i];
              const dist = Math.hypot(touchPoint.x - dot.x, touchPoint.y - dot.y);
              if (dist < nearestDist) {
                nearestDist = dist;
                nearestIdx = i;
              }
            }

            if (nearestDist <= dynamicRadius * 2.2) {
              isTracingRef.current = true;
              advanceCurrentStroke(strokeIdx, Math.max(1, nearestIdx));
            }
          } else {
            const lastActiveIdx = Math.min(Math.max(0, currentP - 1), stroke.length - 1);
            const anchorDot = stroke[lastActiveIdx];
            const distToAnchor = Math.hypot(touchPoint.x - anchorDot.x, touchPoint.y - anchorDot.y);

            if (distToAnchor <= dynamicRadius * 2.5) {
              isTracingRef.current = true;
            }
          }
        },

        onPanResponderMove: (e, gestureState) => {
          if (!mountedRef.current || completed || isCelebratingRef.current) return;
          const strokeIdx = activeStrokeRef.current;
          const stroke = currentStrokesRef.current[strokeIdx];
          if (!stroke || !stroke.length) return;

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
          const dynamicRadius = Math.max(50, BASE_TOUCH_RADIUS + (lineWidthRef.current - 22) * 0.4);
          const currentP = strokeProgressRef.current[strokeIdx] || 0;

          if (!isTracingRef.current) {
            if (currentP === 0) {
              const lookAhead = Math.min(18, stroke.length);
              for (let i = 0; i < lookAhead; i++) {
                const dot = stroke[i];
                if (Math.hypot(touchPoint.x - dot.x, touchPoint.y - dot.y) <= dynamicRadius * 1.8) {
                  isTracingRef.current = true;
                  advanceCurrentStroke(strokeIdx, Math.max(1, i));
                  break;
                }
              }
            } else {
              const lastActiveIdx = Math.min(Math.max(0, currentP - 1), stroke.length - 1);
              const anchorDot = stroke[lastActiveIdx];
              if (Math.hypot(touchPoint.x - anchorDot.x, touchPoint.y - anchorDot.y) <= dynamicRadius * 2.2) {
                isTracingRef.current = true;
              }
            }
          }

          if (!isTracingRef.current) return;
          if (currentP >= stroke.length) return;

          const maxAllowed = Math.min(stroke.length, currentP + MAX_FORWARD);

          for (let i = currentP; i < maxAllowed; i++) {
            const dot = stroke[i];
            const dist = Math.hypot(touchPoint.x - dot.x, touchPoint.y - dot.y);
            if (dist <= dynamicRadius) {
              const nextVal = i + 1;
              if (nextVal >= stroke.length - 2) {
                advanceCurrentStroke(strokeIdx, stroke.length);
                break;
              } else {
                advanceCurrentStroke(strokeIdx, nextVal);
              }
            }
          }
        },

        onPanResponderRelease: () => {
          isTracingRef.current = false;
          activeGestureRef.current = null;
          setScrollEnabled(true);
        },

        onPanResponderTerminate: () => {
          isTracingRef.current = false;
          activeGestureRef.current = null;
          setScrollEnabled(true);
        },
      }),
    [completed]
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
                  🔤 Letter Tracing
                </Text>
                <View style={styles.headerLevelPill}>
                  <Text style={styles.headerLevelPillText}>UKG</Text>
                </View>
              </View>
              <Text style={[styles.headerSubtitle, { fontSize: Math.round(14 * scale) }]} numberOfLines={1}>
                Letter '{currentLetter}' for {phonics.word} • A to Z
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
          scrollEnabled={scrollEnabled}
        >
        {/* PROGRESS BAR */}
        <View style={styles.progressBarContainer}>
          <View style={[styles.progressBar, { width: `${currentLetterProgress}%`, backgroundColor: THEME_COLOR }]} />
        </View>

        {/* INTERACTIVE LETTER & PHONICS CARD */}
        <TouchableOpacity
          style={styles.letterInfoCard}
          onPress={() => safeSpeak(`${currentLetter} is for ${phonics.word}!`)}
          activeOpacity={0.8}
        >
          <View style={styles.letterBadge}>
            <Text style={styles.letterBadgeText}>{currentLetter}</Text>
          </View>
          <View style={styles.letterEmojiBadge}>
            <Text style={styles.letterEmoji}>{phonics.emoji}</Text>
          </View>
          <View style={styles.letterTextContainer}>
            <Text style={styles.letterTitle}>Letter {currentLetter}</Text>
            <Text style={styles.letterPhonics}>{phonics.word} • Tap to hear</Text>
          </View>
          <View style={styles.counterBadge}>
            <Text style={styles.counterText}>
              {completed ? '⭐ Done' : `${currentIndex + 1} / 26`}
            </Text>
          </View>
        </TouchableOpacity>

        {/* TOOLBAR: COLOR BLOBS & THICKNESS */}
        <View style={styles.toolsBar}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.colorScroll}>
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

        {/* CANVAS */}
        <View
          ref={canvasViewRef}
          style={styles.canvasContainer}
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
            {/* Guide Soft Background Tracks */}
            {currentStrokes.map((stroke, sIdx) => {
              const guideD = strokeGuidePaths[sIdx];
              if (!guideD) return null;
              const pathStrokeWidth = strokeWidths[sIdx] || lineWidth;
              const isActive = sIdx === activeStrokeIndex;
              return (
                <Path
                  key={`guide-bg-${sIdx}`}
                  d={guideD}
                  fill="none"
                  stroke="#E2E8F0"
                  strokeWidth={Math.max(18, pathStrokeWidth + 10)}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={isActive ? 0.95 : 0.5}
                />
              );
            })}

            {/* Modern Crisp Dotted Guide Tracks */}
            {currentStrokes.map((stroke, sIdx) => {
              const guideD = strokeGuidePaths[sIdx];
              if (!guideD) return null;
              const isActive = sIdx === activeStrokeIndex;
              return (
                <Path
                  key={`guide-dash-${sIdx}`}
                  d={guideD}
                  fill="none"
                  stroke={isActive ? '#3B82F6' : '#94A3B8'}
                  strokeWidth="4"
                  strokeDasharray="6,12"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={isActive ? 1.0 : 0.45}
                />
              );
            })}

            {/* Traced Continuous Paths */}
            {currentStrokes.map((stroke, sIdx) => {
              const p = strokeProgress[sIdx] || 0;
              if (p < 1) return null;
              const pathData =
                p >= stroke.length && strokePathCacheRef.current[sIdx]
                  ? strokePathCacheRef.current[sIdx]
                  : (() => {
                      const pointsToDraw = stroke.slice(0, p);
                      let pd = `M ${pointsToDraw[0].x} ${pointsToDraw[0].y}`;
                      for (let i = 1; i < pointsToDraw.length; i++) {
                        pd += ` L ${pointsToDraw[i].x} ${pointsToDraw[i].y}`;
                      }
                      return pd;
                    })();
              const pathStrokeColor = strokeColors[sIdx] || selectedColor;
              const pathStrokeWidth = strokeWidths[sIdx] || lineWidth;
              return (
                <Path
                  key={`traced-${sIdx}`}
                  d={pathData}
                  fill="none"
                  stroke={pathStrokeColor}
                  strokeWidth={pathStrokeWidth}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              );
            })}

            {/* Glowing Active Start Pointer Circle */}
            {!completed && currentStrokes[activeStrokeIndex] && (
              (() => {
                const stroke = currentStrokes[activeStrokeIndex];
                const p = strokeProgress[activeStrokeIndex] || 0;
                const activeDot = stroke[Math.min(p, stroke.length - 1)];
                if (!activeDot) return null;
                return (
                  <G>
                    <Circle
                      cx={activeDot.x}
                      cy={activeDot.y}
                      r={20}
                      fill={THEME_COLOR}
                      opacity={0.25}
                    />
                    <Circle
                      cx={activeDot.x}
                      cy={activeDot.y}
                      r={10}
                      fill={THEME_COLOR}
                      stroke="#FFFFFF"
                      strokeWidth={3}
                    />
                  </G>
                );
              })()
            )}
          </Svg>

          {/* Touch Hint */}
          {showHint && !isDrawingComplete && (
            <View style={styles.hintBox} pointerEvents="none">
              <Text style={styles.hintEmoji}>👆</Text>
              <Text style={styles.hintTitle}>Touch the glowing dot and trace!</Text>
            </View>
          )}

          {/* Celebration */}
          {showCelebration && (
            <Animated.View
              style={[styles.celebrationOverlay, { transform: [{ scale: bounceAnim }] }]}
              pointerEvents="none"
            >
              <Text style={styles.celebrationEmoji}>🎉 ⭐ 🌟</Text>
              <Text style={styles.celebrationTitle}>Hooray! Great Job!</Text>
              <Text style={styles.celebrationSubtitle}>You traced letter {currentLetter}!</Text>
            </Animated.View>
          )}
        </View>

        {/* NAVIGATION CONTROLS DOCK */}
        <View style={styles.controlsRow}>
          <TouchableOpacity
            style={[styles.navBtn, currentIndex === 0 && styles.navBtnDisabled]}
            disabled={currentIndex === 0}
            onPress={handlePrevious}
            activeOpacity={0.7}
          >
            <Icon name="arrow-back-ios" size={16} color={currentIndex === 0 ? '#94A3B8' : THEME_COLOR} />
            <Text style={[styles.navBtnText, currentIndex === 0 && styles.navBtnTextDisabled]}>Previous</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.clearBtn} onPress={handleClear} activeOpacity={0.7}>
            <Icon name="refresh" size={18} color="#EF4444" />
            <Text style={styles.clearBtnText}>Clear</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.navBtn,
              styles.nextBtn,
              !isDrawingComplete && styles.navBtnDisabled,
              isDrawingComplete && styles.nextBtnActive,
            ]}
            disabled={!isDrawingComplete}
            onPress={handleNext}
            activeOpacity={0.7}
          >
            <Text style={[styles.navBtnText, styles.nextBtnText, !isDrawingComplete && styles.navBtnTextDisabled]}>
              {isDrawingComplete ? 'Next ⭐' : 'Next'}
            </Text>
            <Icon name="arrow-forward-ios" size={16} color={!isDrawingComplete ? '#94A3B8' : '#FFFFFF'} />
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
  progressBarContainer: {
    height: 6,
    backgroundColor: '#DBEAFE',
    borderRadius: 3,
    marginBottom: 12,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#2563EB',
  },
  letterInfoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 8,
    elevation: 2,
    borderWidth: 1.5,
    borderColor: '#BFDBFE',
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  letterBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#DBEAFE',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#93C5FD',
  },
  letterBadgeText: {
    fontSize: 24,
    fontWeight: '900',
    color: THEME_COLOR,
  },
  letterEmojiBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  letterEmoji: {
    fontSize: 22,
  },
  letterTextContainer: {
    flex: 1,
    marginLeft: 10,
  },
  letterTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1E293B',
  },
  letterPhonics: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 1,
    fontWeight: '600',
  },
  counterBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: '#EFF6FF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  counterText: {
    fontSize: 12,
    fontWeight: '800',
    color: THEME_COLOR,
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
    borderColor: '#2563EB',
    backgroundColor: '#DBEAFE',
    elevation: 1,
  },
  presetText: {
    fontSize: 11,
    color: '#64748B',
  },
  presetTextSelected: {
    color: '#2563EB',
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
    backgroundColor: '#2563EB',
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
    height: 360,
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 2,
    borderColor: '#BFDBFE',
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    marginBottom: 16,
  },
  hintBox: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.7)',
  },
  hintEmoji: {
    fontSize: 40,
    marginBottom: 6,
  },
  hintTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#555',
  },
  celebrationOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(37, 99, 235, 0.92)',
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
    color: '#EBF5FB',
    marginTop: 6,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 4,
  },
  navBtn: {
    flex: 1,
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#BFDBFE',
    elevation: 2,
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    gap: 4,
  },
  navBtnDisabled: {
    opacity: 0.45,
    borderColor: '#E2E8F0',
    elevation: 0,
  },
  navBtnText: {
    fontSize: 13.5,
    fontWeight: '800',
    color: THEME_COLOR,
  },
  navBtnTextDisabled: {
    color: '#94A3B8',
  },
  clearBtn: {
    flex: 1,
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEF2F2',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#FECDD3',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    gap: 4,
  },
  clearBtnText: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#EF4444',
  },
  nextBtn: {
    backgroundColor: THEME_COLOR,
    borderColor: THEME_COLOR,
  },
  nextBtnActive: {
    backgroundColor: '#10B981',
    borderColor: '#059669',
    elevation: 3,
    shadowColor: '#10B981',
    shadowOpacity: 0.3,
  },
  nextBtnText: {
    color: '#FFFFFF',
    fontWeight: '900',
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

export default UKGLetterTracing;
