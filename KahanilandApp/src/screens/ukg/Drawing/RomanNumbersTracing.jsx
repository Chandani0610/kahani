// src/screens/ukg/Drawing/RomanNumbersTracing.jsx
// UKG Roman Numbers Tracing - Roman Numerals I to L (1 to 50)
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

export const ROMAN_NUMBERS_TRACING_STORAGE_KEY = '@kahaniland_ukg_roman_numbers_tracing';

// ============================================================
// CONSTANTS & NUMERAL METRICS
// ============================================================

const THEME_COLOR = '#EE5A24';
const THEME_GRADIENT = ['#FF6B6B', '#EE5A24', '#D84315'];

const NUMBERS = [
  'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X',
  'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX',
  'XXI', 'XXII', 'XXIII', 'XXIV', 'XXV', 'XXVI', 'XXVII', 'XXVIII', 'XXIX', 'XXX',
  'XXXI', 'XXXII', 'XXXIII', 'XXXIV', 'XXXV', 'XXXVI', 'XXXVII', 'XXXVIII', 'XXXIX', 'XL',
  'XLI', 'XLII', 'XLIII', 'XLIV', 'XLV', 'XLVI', 'XLVII', 'XLVIII', 'XLIX', 'L',
];

const NUMBER_WORDS = [
  '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
  'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen', 'Twenty',
  'Twenty-One', 'Twenty-Two', 'Twenty-Three', 'Twenty-Four', 'Twenty-Five', 'Twenty-Six', 'Twenty-Seven', 'Twenty-Eight', 'Twenty-Nine', 'Thirty',
  'Thirty-One', 'Thirty-Two', 'Thirty-Three', 'Thirty-Four', 'Thirty-Five', 'Thirty-Six', 'Thirty-Seven', 'Thirty-Eight', 'Thirty-Nine', 'Forty',
  'Forty-One', 'Forty-Two', 'Forty-Three', 'Forty-Four', 'Forty-Five', 'Forty-Six', 'Forty-Seven', 'Forty-Eight', 'Forty-Nine', 'Fifty',
];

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
const VIEWBOX_HEIGHT = 220;

const BASE_TOUCH_RADIUS = 36;
const MAX_FORWARD = 25;

// ============================================================
// LETTER SVG PATHS - ROMAN NUMERAL CHARACTERS
// ============================================================

const LETTER_PATHS = {
  I: 'M30 10 L30 145 M10 10 L50 10 M10 145 L50 145',
  V: 'M5 10 L30 145 L55 10',
  X: 'M5 10 L55 145 M55 10 L5 145',
  L: 'M8 10 L8 145 L55 145',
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

const RAW_LETTER_STROKES = {};
Object.keys(LETTER_PATHS).forEach((letter) => {
  RAW_LETTER_STROKES[letter] = parsePathIntoStrokes(LETTER_PATHS[letter]);
});

// Centered, scale-adaptive multi-letter stroke builder
const ROMAN_STROKES_CACHE = {};
const getRomanStrokes = (romanStr) => {
  if (!romanStr) return [];
  if (ROMAN_STROKES_CACHE[romanStr]) return ROMAN_STROKES_CACHE[romanStr];
  const letters = romanStr.split('');
  const count = letters.length;

  const baseWidth = 55;
  const baseHeight = 135;
  const maxAllowedWidth = 340;

  const targetSpacing = Math.max(8, Math.min(22, Math.floor(130 / Math.max(count, 1))));
  const unscaledTotal = count * baseWidth + (count - 1) * targetSpacing;
  const scale = unscaledTotal > maxAllowedWidth
    ? maxAllowedWidth / unscaledTotal
    : (count <= 2 ? 1.05 : 0.95);

  const scaledWidth = baseWidth * scale;
  const scaledSpacing = targetSpacing * scale;
  const totalWidth = count * scaledWidth + (count - 1) * scaledSpacing;

  const startX = (VIEWBOX_WIDTH - totalWidth) / 2;
  const startY = (VIEWBOX_HEIGHT - baseHeight * scale) / 2;

  const strokes = [];

  letters.forEach((char, letterIdx) => {
    const rawStrokes = RAW_LETTER_STROKES[char] || [];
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

  ROMAN_STROKES_CACHE[romanStr] = strokes;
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

const RomanNumbersTracing = ({ onComplete, onBack }) => {
  const navigation = useNavigation();
  const { topInset = 0, bottomInset = 0, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const { width } = useWindowDimensions();
  const scale = Math.min(Math.max(width / 375, 0.85), 1.25);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // 1. All useState hooks - MUST be in same order every render
  const [currentIndex, setCurrentIndex] = useState(0);
  const [completedNumbers, setCompletedNumbers] = useState([]);
  const [activeStrokeIndex, setActiveStrokeIndex] = useState(0);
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
  const completedNumbersRef = useRef(completedNumbers);
  completedNumbersRef.current = completedNumbers;
  const canvasViewRef = useRef(null);
  const canvasOriginRef = useRef({ x: 0, y: 0 });
  const activeGestureRef = useRef(null);
  const canvasSizeRef = useRef({ width: 380, height: 220 });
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
  const romanScrollRef = useRef(null);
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
          completedNumbers: completedList || completedNumbersRef.current || [],
          currentIndex: idx,
          lastUpdated: Date.now(),
        };
        await safeStorage.setItem(ROMAN_NUMBERS_TRACING_STORAGE_KEY, payload);
        const uid = getUserId();
        if (uid) {
          await safeStorage.setItem(`${ROMAN_NUMBERS_TRACING_STORAGE_KEY}_user_${uid}`, payload);
        }
      } catch (err) {
        console.warn('[RomanNumbersTracing] Failed to save progress:', err);
      }
    },
    [getUserId]
  );

  const loadSavedProgress = useCallback(async () => {
    try {
      const uid = getUserId();
      let raw = null;
      if (uid) {
        raw = await safeStorage.getItem(`${ROMAN_NUMBERS_TRACING_STORAGE_KEY}_user_${uid}`);
      }
      if (!raw) {
        raw = await safeStorage.getItem(ROMAN_NUMBERS_TRACING_STORAGE_KEY);
      }
      if (raw) {
        const data = typeof raw === 'string' ? JSON.parse(raw) : raw;
        if (data && mountedRef.current) {
          const savedCompleted = Array.isArray(data.completedNumbers) ? data.completedNumbers : [];
          const savedIdx = typeof data.currentIndex === 'number' ? data.currentIndex : 0;
          if (savedCompleted.length > 0) {
            setCompletedNumbers(savedCompleted);
            completedNumbersRef.current = savedCompleted;
          }
          if (savedIdx >= 0 && savedIdx < NUMBERS.length) {
            setCurrentIndex(savedIdx);
          }
        }
      }
    } catch (err) {
      console.warn('[RomanNumbersTracing] Failed to load progress:', err);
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

  // Metadata for current Roman numeral
  const currentRoman = NUMBERS[currentIndex];
  const arabicNumber = currentIndex + 1;
  const numberWord = NUMBER_WORDS[arabicNumber] || String(arabicNumber);
  const currentProgress = ((currentIndex + 1) / NUMBERS.length) * 100;

  // 3. All useMemo hooks - MUST be in same order every render
  const currentStrokes = useMemo(() => getRomanStrokes(currentRoman), [currentRoman]);
  currentStrokesRef.current = currentStrokes;

  // Check if all strokes are complete - computed value (not a hook)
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
    setIsFingerDown(false);
    isCelebratingRef.current = false;
    safeSpeak("Let's try again! You can do it!");
  };

  const handleNext = () => {
    // Only allow next if drawing is complete
    if (!isDrawingComplete) return;
    
    if (celebrateTimeoutRef.current) clearTimeout(celebrateTimeoutRef.current);
    setShowCelebration(false);
    isCelebratingRef.current = false;
    
    if (currentIndex >= NUMBERS.length - 1) {
      strokePathCacheRef.current = {};
      strokeColorsRef.current = {};
      setStrokeColors({});
      strokeWidthsRef.current = {};
      setStrokeWidths({});
      setCurrentIndex(0);
      saveProgress(completedNumbersRef.current, 0);
      safeSpeak("Congratulations! You completed all Roman numerals from I to L! Let's start again!");
      if (onComplete) {
        onComplete({ type: 'roman-number', message: '🎉 Completed all Roman numerals from I to L!' });
      }
    } else {
      // Clear current drawing before moving to next
      strokePathCacheRef.current = {};
      strokeColorsRef.current = {};
      setStrokeColors({});
      strokeWidthsRef.current = {};
      setStrokeWidths({});
      const nextIndex = currentIndex + 1;
      const strokes = getRomanStrokes(NUMBERS[nextIndex]);
      const initialProgress = strokes.map(() => 0);
      strokeProgressRef.current = initialProgress;
      setStrokeProgress(initialProgress);
      activeStrokeRef.current = 0;
      setActiveStrokeIndex(0);
      setCompleted(false);
      setIsFingerDown(false);
      isTracingRef.current = false;
      setShowHint(true);
      isCelebratingRef.current = false;
      
      setCurrentIndex(nextIndex);
      saveProgress(completedNumbersRef.current, nextIndex);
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
      const strokes = getRomanStrokes(NUMBERS[prevIndex]);
      const initialProgress = strokes.map(() => 0);
      strokeProgressRef.current = initialProgress;
      setStrokeProgress(initialProgress);
      activeStrokeRef.current = 0;
      setActiveStrokeIndex(0);
      setCompleted(false);
      setIsFingerDown(false);
      isTracingRef.current = false;
      setShowHint(true);
      isCelebratingRef.current = false;
      
      setCurrentIndex(prevIndex);
      saveProgress(completedNumbersRef.current, prevIndex);
    }
  };

  const handleSelectRoman = (index) => {
    if (index !== currentIndex) {
      // Clear current drawing before moving to selected
      strokePathCacheRef.current = {};
      strokeColorsRef.current = {};
      setStrokeColors({});
      strokeWidthsRef.current = {};
      setStrokeWidths({});
      const strokes = getRomanStrokes(NUMBERS[index]);
      const initialProgress = strokes.map(() => 0);
      strokeProgressRef.current = initialProgress;
      setStrokeProgress(initialProgress);
      activeStrokeRef.current = 0;
      setActiveStrokeIndex(0);
      setCompleted(false);
      setIsFingerDown(false);
      isTracingRef.current = false;
      setShowCelebration(false);
      isCelebratingRef.current = false;
      setShowHint(true);
      
      setCurrentIndex(index);
      saveProgress(completedNumbersRef.current, index);
    }
  };

  // Store handleNext in ref for use in advanceCurrentStroke
  // This MUST be done before useEffect hooks
  nextHandlerRef.current = handleNext;

  // 4. All useEffect hooks - MUST be in same order every render
  useEffect(() => {
    if (celebrateTimeoutRef.current) clearTimeout(celebrateTimeoutRef.current);
    strokePathCacheRef.current = {};
    strokeColorsRef.current = {};
    setStrokeColors({});
    strokeWidthsRef.current = {};
    setStrokeWidths({});
    const strokes = getRomanStrokes(NUMBERS[currentIndex]);
    currentStrokesRef.current = strokes;
    const initialProgress = strokes.map(() => 0);
    strokeProgressRef.current = initialProgress;
    setStrokeProgress(initialProgress);
    activeStrokeRef.current = 0;
    setActiveStrokeIndex(0);
    isTracingRef.current = false;
    setCompleted(false);
    setShowCelebration(false);
    setIsFingerDown(false);
    isCelebratingRef.current = false;
    setShowHint(true);

    // Auto-scroll horizontal selector to keep active Roman numeral in view
    if (romanScrollRef.current) {
      romanScrollRef.current.scrollTo({
        x: Math.max(0, currentIndex * 52 - 120),
        animated: true,
      });
    }

    const roman = NUMBERS[currentIndex];
    const num = currentIndex + 1;
    const word = NUMBER_WORDS[num] || String(num);
    safeSpeak(`Trace Roman numeral ${roman}! That is number ${num}, ${word}!`);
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

      // Auto-advance after celebration with a delay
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
        setActiveStrokeIndex(nextStrokeIdx);
        isTracingRef.current = false;
      } else {
        setCompleted(true);
        isTracingRef.current = false;
        setIsFingerDown(false);

        const activeRoman = NUMBERS[currentIndex];
        const num = currentIndex + 1;
        const word = NUMBER_WORDS[num] || String(num);

        const updated = Array.from(new Set([...completedNumbersRef.current, activeRoman]));
        setCompletedNumbers(updated);
        completedNumbersRef.current = updated;
        saveProgress(updated, currentIndex);

        // IMPORTANT: Show celebration IMMEDIATELY, don't wait for speech
        if (!isCelebratingRef.current) {
          isCelebratingRef.current = true;
          setShowCelebration(true);
        }

        // Speak praise in the background (doesn't block celebration)
        safeSpeak(`Excellent! You traced Roman numeral ${activeRoman}! Number ${num}, ${word}!`);

        if (onComplete) {
          onComplete({
            type: 'roman-number',
            roman: activeRoman,
            number: num,
            message: `🎉 Completed Roman numeral ${activeRoman} (${num})!`,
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

  // 6. Computed values for rendering
  const activeStroke = currentStrokes[activeStrokeIndex];
  const activeDotIdx = strokeProgress[activeStrokeIndex] || 0;
  const currentTargetDot =
    activeStroke && activeDotIdx < activeStroke.length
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
                  🔢 Roman Numerals
                </Text>
                <View style={styles.headerLevelPill}>
                  <Text style={styles.headerLevelPillText}>UKG</Text>
                </View>
              </View>
              <Text style={[styles.headerSubtitle, { fontSize: Math.round(14 * scale) }]} numberOfLines={1}>
                Numeral {currentRoman} ({arabicNumber}) • I to L (1–50)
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
        {/* HORIZONTAL ROMAN NUMERAL SELECTOR */}
        <View style={styles.allRomanContainer}>
        <ScrollView
          ref={romanScrollRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.allRomanScrollContent}
        >
          {NUMBERS.map((num, idx) => {
            const isSelected = idx === currentIndex;
            return (
              <TouchableOpacity
                key={num}
                style={[
                  styles.romanChip,
                  isSelected && styles.romanChipActive,
                ]}
                onPress={() => handleSelectRoman(idx)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.romanChipText,
                    isSelected && styles.romanChipTextActive,
                  ]}
                >
                  {num}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* FIXED CLEAN KID ROMAN CARD */}
      <TouchableOpacity
        style={styles.phonicsCard}
        onPress={() => safeSpeak(`Roman numeral ${currentRoman}! Number ${arabicNumber}, ${numberWord}!`)}
        activeOpacity={0.8}
      >
        <View style={styles.phonicsLetterBadge}>
          <Text style={styles.letterBig}>{currentRoman}</Text>
        </View>
        <View style={styles.phonicsInfo}>
          <Text style={styles.phonicsWordTitle}>
            Roman <Text style={styles.boldLetter}>{currentRoman}</Text> is{' '}
            <Text style={styles.boldWord}>{arabicNumber} ({numberWord})</Text>
          </Text>
          <Text style={styles.phonicsSub}>Touch dot and trace each stroke</Text>
        </View>
        <Text style={styles.phonicsEmoji}>🏛️</Text>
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
              <G key={`stroke-${strokeIdx}`}>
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
              <Text style={styles.celebrateSub}>
                Awesome job tracing Roman numeral {currentRoman} ({arabicNumber})!
              </Text>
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
          <Text style={styles.progressLabel}>Roman Numerals Learning</Text>
          <Text style={styles.progressValue}>
            {currentIndex + 1} of {NUMBERS.length}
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
  allRomanContainer: {
    backgroundColor: '#FFF7ED',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#FED7AA',
  },
  allRomanScrollContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    gap: 6,
  },
  romanChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#FED7AA',
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 42,
  },
  romanChipActive: {
    backgroundColor: '#EE5A24',
    borderColor: '#C2410C',
    elevation: 2,
    transform: [{ scale: 1.05 }],
  },
  romanChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#9A3412',
  },
  romanChipTextActive: {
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
    borderColor: '#FED7AA',
    elevation: 2,
  },
  phonicsLetterBadge: {
    minWidth: 54,
    paddingHorizontal: 8,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#FFEDD5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#FDBA74',
  },
  letterBig: {
    fontSize: 20,
    fontWeight: 'bold',
    letterSpacing: 1.5,
    color: '#C2410C',
  },
  phonicsInfo: {
    flex: 1,
  },
  phonicsWordTitle: {
    fontSize: 17,
    color: '#1E293B',
  },
  boldLetter: {
    fontWeight: 'bold',
    fontSize: 19,
    color: '#EA580C',
  },
  boldWord: {
    fontWeight: 'bold',
    fontSize: 19,
    color: '#EA580C',
  },
  phonicsSub: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 2,
  },
  phonicsEmoji: {
    fontSize: 34,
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
    borderColor: '#EE5A24',
    backgroundColor: '#FFEDD5',
    elevation: 1,
  },
  presetText: {
    fontSize: 11,
    color: '#64748B',
  },
  presetTextSelected: {
    color: '#C2410C',
    fontWeight: 'bold',
  },
  stepperContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#FED7AA',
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
    backgroundColor: '#EE5A24',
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
    borderColor: '#FED7AA',
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#EE5A24',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
  },
  drawingPaperActive: {
    borderColor: '#EE5A24',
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
    backgroundColor: '#EE5A24',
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
    borderColor: '#EE5A24',
  },
  btnNext: {
    backgroundColor: '#EE5A24',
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
    color: THEME_COLOR,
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

export default RomanNumbersTracing;