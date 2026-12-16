// src/screens/lkg/writing/LkgWritingScreen.jsx
import React, { useState, useRef, useEffect, useMemo, useCallback, forwardRef, useImperativeHandle } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  PanResponder,
  Animated,
  Vibration,
  useWindowDimensions,
  StatusBar,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path, Text as SvgText, Circle, G } from 'react-native-svg';
import Icon from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import Orientation from 'react-native-orientation-locker';
import SoundHelper from '../../../utils/SoundHelper';
import { useScreenInsets } from '../../../hooks/useScreenInsets';
import { AnimatedPressable } from '../../../components/AnimatedUI';
import ModernNurseryHeader from '../../../components/ModernNurseryHeader';
import MascotFooterBanner from '../../../components/MascotFooterBanner';
import { moderateScale } from '../../../utils/responsive';
import classProgressService from '../../../services/classProgressService';
import drawingSoundManager, {
  getDrawingSoundEnabled,
  setDrawingSoundEnabled,
  subscribeDrawingSound,
  safeSpeak as managerSpeak,
} from '../Drawing/drawingSoundManager';


// ==========================================
// 24 VIBRANT CRAYON COLORS
// ==========================================
const CRAYON_COLORS = [
  '#EF4444', '#F43F5E', '#FF6B81', '#EC4899', '#D946EF', '#A855F7',
  '#8B5CF6', '#6366F1', '#3B82F6', '#0EA5E9', '#06B6D4', '#14B8A6',
  '#10B981', '#22C55E', '#84CC16', '#EAB308', '#F59E0B', '#F97316',
  '#FF5722', '#8D6E63', '#5D4037', '#64748B', '#0F172A', '#C084FC',
];

const BRUSH_SIZES = [
  { id: 'thin', label: 'Thin ✏️', desc: 'Patla', width: 14, guideWidth: 6, tolerance: 28 },
  { id: 'fatty', label: 'Fatty 🖌️', desc: 'Mota', width: 28, guideWidth: 10, tolerance: 38 },
];

// ==========================================
// LETTERS DATA (A to Z)
// ==========================================
const LETTER_EMOJIS = {
  A: '🍎', B: '⚽', C: '🐱', D: '🐶', E: '🐘', F: '🐟',
  G: '🍇', H: '🎩', I: '🍦', J: '🧃', K: '🪁', L: '🦁',
  M: '🥭', N: '🪹', O: '🍊', P: '🦜', Q: '👑', R: '🐰',
  S: '☀️', T: '🐯', U: '☂️', V: '🚐', W: '⌚', X: '🎹',
  Y: '🪀', Z: '🦓',
};

const LETTERS_DATA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((letter) => ({
  id: letter,
  display: letter,
  title: `Letter ${letter}`,
  soundText: `Letter ${letter}!`,
  emoji: LETTER_EMOJIS[letter] || '✏️',
}));

// ==========================================
// NUMBERS DATA (1 to 100)
// ==========================================
const NUMBERS_DATA = Array.from({ length: 100 }, (_, i) => {
  const num = i + 1;
  return {
    id: String(num),
    display: String(num),
    title: `Number ${num}`,
    soundText: `Number ${num}!`,
    emoji: '🔢',
  };
});

// ==========================================
// WORDS DATA
// ==========================================
const WORDS_LIST = [
  { word: 'APPLE', emoji: '🍎' }, { word: 'BALL', emoji: '⚽' },
  { word: 'CAT', emoji: '🐱' }, { word: 'DOG', emoji: '🐶' },
  { word: 'FISH', emoji: '🐟' }, { word: 'SUN', emoji: '☀️' },
  { word: 'MANGO', emoji: '🥭' }, { word: 'TREE', emoji: '🌳' },
  { word: 'BIRD', emoji: '🐦' }, { word: 'COW', emoji: '🐮' },
  { word: 'MILK', emoji: '🥛' }, { word: 'BOOK', emoji: '📖' },
  { word: 'PEN', emoji: '🖊️' }, { word: 'CAR', emoji: '🚗' },
  { word: 'BUS', emoji: '🚌' }, { word: 'HAT', emoji: '🎩' },
  { word: 'FAN', emoji: '🪭' }, { word: 'CUP', emoji: '☕' },
  { word: 'BAT', emoji: '🦇' }, { word: 'TOY', emoji: '🧸' },
  { word: 'RED', emoji: '🔴' }, { word: 'BLUE', emoji: '🔵' },
  { word: 'GREEN', emoji: '🟢' }, { word: 'STAR', emoji: '⭐' },
  { word: 'MOON', emoji: '🌙' }, { word: 'FROG', emoji: '🐸' },
  { word: 'GOAT', emoji: '🐐' }, { word: 'LION', emoji: '🦁' },
  { word: 'TIGER', emoji: '🐯' }, { word: 'RABBIT', emoji: '🐰' },
];

const WORDS_DATA = WORDS_LIST.map((item) => ({
  id: item.word,
  display: item.word,
  title: `Word: ${item.word}`,
  soundText: item.word.toLowerCase(),
  emoji: item.emoji,
}));

// ==========================================
// HIGH QUALITY STROKE PATH DEFINITIONS (0-350 x 0-420 viewBox)
// ==========================================
const GLYPH_STROKE_PATHS = {
  // ----- NUMBERS 0-10 -----
  '0': ['M175 75 C120 75 90 120 90 210 C90 300 120 345 175 345 C230 345 260 300 260 210 C260 120 230 75 175 75 Z'],
  '1': ['M135 125 L175 80 L175 340'],
  '2': ['M105 145 C105 100 140 75 185 75 C235 75 265 105 265 150 C265 195 235 215 205 235 L150 275 C130 290 115 305 105 325 L270 325'],
  '3': ['M105 105 C135 80 175 75 205 85 C245 95 260 125 250 155 C242 180 220 195 185 200 C225 202 255 220 262 255 C270 300 235 335 185 340 C145 343 115 330 95 305'],
  '4': ['M210 80 L105 240 L260 240', 'M210 80 L210 345'],
  '5': ['M245 80 L125 80 L120 195 C140 180 160 175 185 175 C230 175 255 205 255 255 C255 305 220 345 170 345 C135 345 105 325 90 300'],
  '6': ['M230 95 C210 80 190 75 170 75 C120 75 95 130 95 220 C95 295 125 345 175 345 C225 345 255 305 255 260 C255 215 225 185 175 185 C130 185 105 215 105 260'],
  '7': ['M100 85 L255 85 L160 345'],
  '8': [
    'M175 75 C130 75 105 105 105 145 C105 185 135 205 175 210 C215 215 245 190 245 145 C245 105 220 75 175 75',
    'M175 210 C130 215 100 245 100 285 C100 325 130 345 175 345 C220 345 250 325 250 285 C250 245 220 215 175 210',
  ],
  '9': [
    'M245 180 C245 130 220 85 175 85 C130 85 105 120 105 170 C105 220 130 250 175 250 C215 250 245 220 245 175',
    'M245 175 L245 280 C245 325 215 345 175 345 C145 345 120 330 105 305',
  ],
  '10': [
    'M85 135 L115 100 L115 325',
    'M85 325 L145 325',
    'M230 80 C185 80 165 125 165 205 C165 285 185 330 230 330 C275 330 295 285 295 205 C295 125 275 80 230 80 Z',
  ],

  // ----- LETTERS A-Z -----
  'A': ['M175 75 L115 335', 'M175 75 L235 335', 'M135 235 L215 235'],
  'B': [
    'M125 75 L125 335',
    'M125 75 L200 75 C255 75 270 100 270 135 C270 170 250 195 200 195 L125 195',
    'M125 195 L205 195 C260 195 275 220 275 265 C275 310 250 335 205 335 L125 335',
  ],
  'C': ['M250 115 C220 80 185 70 150 75 C100 85 75 130 75 205 C75 280 100 325 150 335 C190 345 225 330 250 295'],
  'D': [
    'M130 75 L130 335',
    'M130 75 L195 75 C265 75 295 125 295 205 C295 285 265 335 195 335 L130 335',
  ],
  'E': [
    'M130 75 L130 335',
    'M130 75 L260 75',
    'M130 205 L235 205',
    'M130 335 L260 335',
  ],
  'F': [
    'M130 75 L130 335',
    'M130 75 L260 75',
    'M130 205 L230 205',
  ],
  'G': ['M250 115 C220 80 185 70 150 75 C100 85 75 130 75 205 C75 280 100 325 150 335 C195 345 235 330 255 285 L255 225 L195 225'],
  'H': ['M125 75 L125 335', 'M225 75 L225 335', 'M125 205 L225 205'],
  'I': ['M130 75 L220 75', 'M175 75 L175 335', 'M130 335 L220 335'],
  'J': ['M130 75 L230 75', 'M205 75 L205 270 C205 315 185 335 150 335 C120 335 105 315 100 285'],
  'K': ['M130 75 L130 335', 'M255 75 L130 205', 'M160 175 L260 335'],
  'L': ['M135 75 L135 335 L255 335'],
  'M': ['M100 335 L100 75', 'M100 75 L175 230', 'M175 230 L250 75', 'M250 75 L250 335'],
  'N': ['M115 335 L115 75', 'M115 75 L235 335', 'M235 335 L235 75'],
  'O': ['M175 75 C115 75 80 120 80 205 C80 290 115 335 175 335 C235 335 270 290 270 205 C270 120 235 75 175 75 Z'],
  'P': [
    'M130 75 L130 335',
    'M130 75 L200 75 C255 75 270 100 270 140 C270 180 250 205 200 205 L130 205',
  ],
  'Q': [
    'M175 75 C115 75 80 120 80 205 C80 290 115 335 175 335 C235 335 270 290 270 205 C270 120 235 75 175 75 Z',
    'M205 270 L265 335',
  ],
  'R': [
    'M130 75 L130 335',
    'M130 75 L200 75 C255 75 270 100 270 140 C270 180 250 200 200 200 L130 200',
    'M180 200 L260 335',
  ],
  'S': ['M240 115 C220 85 185 75 150 75 C105 75 85 105 85 145 C85 185 115 205 160 215 C205 225 235 245 235 285 C235 325 200 335 150 335 C105 335 85 315 75 285'],
  'T': ['M110 75 L240 75', 'M175 75 L175 335'],
  'U': ['M130 75 L130 265 C130 315 150 335 175 335 C200 335 220 315 220 265 L220 75'],
  'V': ['M120 75 L175 335', 'M175 335 L230 75'],
  'W': ['M95 75 L130 335', 'M130 335 L175 205', 'M175 205 L220 335', 'M220 335 L255 75'],
  'X': ['M120 75 L230 335', 'M230 75 L120 335'],
  'Y': ['M120 75 L175 205', 'M230 75 L175 205', 'M175 205 L175 335'],
  'Z': ['M120 75 L230 75', 'M230 75 L120 335', 'M120 335 L230 335'],
};

// ==========================================
// SVG PATH SAMPLING & MATH
// ==========================================
// ==========================================
// SVG PATH SAMPLING & MATH
// ==========================================
const parseSvgPath = (pathStr) => {
  const commands = [];
  const commandRegex = /([MmLlHhVvCcQqSsTtAaZz])([^MmLlHhVvCcQqSsTtZz]*)/g;
  let m;
  while ((m = commandRegex.exec(pathStr)) !== null) {
    const type = m[1].toUpperCase();
    const numbers = m[2].match(/-?(?:\d*\.)?\d+(?:[eE][-+]?\d+)?/g);
    const args = numbers ? numbers.map(Number) : [];
    commands.push({ type, args });
  }
  return commands;
};

const samplePathPoints = (commands, step = 8) => {
  const points = [];
  let currX = 0;
  let currY = 0;
  let startX = 0;
  let startY = 0;

  const addLine = (x, y) => {
    const dx = x - currX;
    const dy = y - currY;
    const distance = Math.hypot(dx, dy);
    const steps = Math.max(2, Math.ceil(distance / step));

    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      points.push({
        x: Math.round((currX + dx * t) * 10) / 10,
        y: Math.round((currY + dy * t) * 10) / 10,
      });
    }
    currX = x;
    currY = y;
  };

  for (let idx = 0; idx < commands.length; idx++) {
    const command = commands[idx];
    const type = command.type;
    const args = command.args;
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
          const steps = Math.max(8, Math.ceil(distance / step));

          for (let s = 1; s <= steps; s++) {
            const t = s / steps;
            const mt = 1 - t;
            const x = mt * mt * mt * startCX + 3 * mt * mt * t * cp1x + 3 * mt * t * t * cp2x + t * t * t * destX;
            const y = mt * mt * mt * startCY + 3 * mt * mt * t * cp1y + 3 * mt * t * t * cp2y + t * t * t * destY;
            points.push({
              x: Math.round(x * 10) / 10,
              y: Math.round(y * 10) / 10,
            });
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
          const steps = Math.max(8, Math.ceil(distance / step));

          for (let s = 1; s <= steps; s++) {
            const t = s / steps;
            const mt = 1 - t;
            const x = mt * mt * startQX + 2 * mt * t * cpx + t * t * destX;
            const y = mt * mt * startQY + 2 * mt * t * cpy + t * t * destY;
            points.push({
              x: Math.round(x * 10) / 10,
              y: Math.round(y * 10) / 10,
            });
          }
          currX = destX;
          currY = destY;
        }
        break;
      }
      case 'Z': {
        addLine(startX, startY);
        break;
      }
      default:
        break;
    }
  }
  return points;
};

// Exact point-to-point path builder: 100% matches guide line geometry without bezier corner-cutting
const createPathFromPoints = (points) => {
  if (!points || !Array.isArray(points) || points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y} L ${points[0].x + 0.1} ${points[0].y + 0.1}`;
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i++) {
    d += ` L ${points[i].x} ${points[i].y}`;
  }
  return d;
};

// Distance from point to line segment
function distToSegmentSquared(p, v, w) {
  const dx = w.x - v.x;
  const dy = w.y - v.y;
  const l2 = dx * dx + dy * dy;
  if (l2 === 0) return (p.x - v.x) * (p.x - v.x) + (p.y - v.y) * (p.y - v.y);
  let t = ((p.x - v.x) * dx + (p.y - v.y) * dy) / l2;
  t = Math.max(0, Math.min(1, t));
  const projX = v.x + t * dx;
  const projY = v.y + t * dy;
  return (p.x - projX) * (p.x - projX) + (p.y - projY) * (p.y - projY);
}

function distToSegment(p, v, w) {
  return Math.sqrt(distToSegmentSquared(p, v, w));
}

const STROKE_CACHE = {};
function buildSingleGlyphStrokeData(glyph) {
  if (STROKE_CACHE[glyph]) return STROKE_CACHE[glyph];
  const paths = GLYPH_STROKE_PATHS[glyph];
  if (!paths || paths.length === 0) return null;
  const data = paths.map((pathStr) => {
    const commands = parseSvgPath(pathStr);
    const dots = samplePathPoints(commands, 8);
    const fullPathD = createPathFromPoints(dots);
    return {
      dots: dots,
      pathStr: fullPathD,
      fullPathD: fullPathD,
    };
  });
  STROKE_CACHE[glyph] = data;
  return data;
}

function buildMultiDigitStrokes(display) {
  const digits = display.split('');
  const numDigits = digits.length;
  const scaleX = numDigits === 2 ? 0.46 : 0.32;
  const scaleY = numDigits === 2 ? 0.58 : 0.46;
  const digitW = 350 * scaleX;
  const gap = numDigits === 2 ? 16 : 8;
  const totalW = numDigits * digitW + (numDigits - 1) * gap;
  const startX = (350 - totalW) / 2;
  const startY = (420 - 420 * scaleY) / 2;

  const result = [];
  digits.forEach((d, di) => {
    const rawStrokes = buildSingleGlyphStrokeData(d);
    if (!rawStrokes) return;
    const xOff = startX + di * (digitW + gap);
    rawStrokes.forEach((s) => {
      const scaledDots = s.dots.map((p) => ({
        x: Math.round((xOff + p.x * scaleX) * 10) / 10,
        y: Math.round((startY + p.y * scaleY) * 10) / 10,
      }));
      const fullPathD = createPathFromPoints(scaledDots);
      result.push({
        dots: scaledDots,
        pathStr: fullPathD,
        fullPathD: fullPathD,
      });
    });
  });
  return result;
}

function buildWordStrokes(word) {
  if (!word) return null;
  const letters = word.toUpperCase().split('');
  const numLetters = letters.length;
  if (numLetters === 0) return null;

  const maxAvailableW = 320;
  const maxAvailableH = 300;

  const unitW = numLetters * 190 + (numLetters - 1) * 16;
  const scaleByW = maxAvailableW / unitW;
  const scaleByH = maxAvailableH / 270;
  const scale = Math.min(scaleByW, scaleByH, 0.48);

  const glyphW = 190 * scale;
  const gap = 16 * scale;
  const totalW = numLetters * glyphW + (numLetters - 1) * gap;
  const totalH = 270 * scale;

  const startX = (350 - totalW) / 2;
  const startY = (420 - totalH) / 2;

  const result = [];
  letters.forEach((char, charIdx) => {
    const rawStrokes = buildSingleGlyphStrokeData(char);
    if (!rawStrokes) return;
    const charLeft = startX + charIdx * (glyphW + gap);

    rawStrokes.forEach((stroke, strokeIdx) => {
      const scaledDots = stroke.dots.map((p) => ({
        x: Math.round((charLeft + (p.x - 80) * scale) * 10) / 10,
        y: Math.round((startY + (p.y - 75) * scale) * 10) / 10,
      }));
      const fullPathD = createPathFromPoints(scaledDots);
      result.push({
        dots: scaledDots,
        pathStr: fullPathD,
        fullPathD: fullPathD,
        char: char,
        charIdx: charIdx,
        strokeIdx: strokeIdx,
        totalChars: numLetters,
      });
    });
  });
  return result;
}

function buildStrokeData(item, category) {
  if (!item) return null;
  const display = item.display || item.id || '';
  if (category === 'words') {
    return buildWordStrokes(display);
  }
  if (display.length === 1 || display === '10') {
    return buildSingleGlyphStrokeData(display);
  }
  return buildMultiDigitStrokes(display);
}

const safeSpeak = (text, onDone) => {
  try {
    managerSpeak(text, onDone);
  } catch (_) {}
};

const safeStopSound = () => {
  try {
    if (SoundHelper && typeof SoundHelper.stop === 'function') {
      SoundHelper.stop();
    }
  } catch (_) {}
};

// ==========================================
// DEDICATED HIGH-PERFORMANCE WRITING CANVAS
// ==========================================
const WritingCanvas = forwardRef(({
  strokes,
  selectedColor,
  brushSize,
  currentItem,
  category,
  onActivityComplete,
}, ref) => {
  const { width: canvasWinW } = useWindowDimensions();
  const initialCanvasW = Math.max(260, Math.min(canvasWinW, 820) - 24);
  const [activeStrokeIndex, setActiveStrokeIndex] = useState(0);
  const [strokeProgress, setStrokeProgress] = useState([]);
  const [strokeColors, setStrokeColors] = useState({});
  const [strokeWidths, setStrokeWidths] = useState({});
  const [canvasDimensions, setCanvasDimensions] = useState({ width: initialCanvasW, height: 380 });
  const [isActivityDone, setIsActivityDone] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [warningMessage, setWarningMessage] = useState(null);

  const canvasRef = useRef(null);
  const canvasDimensionsRef = useRef({ width: initialCanvasW, height: 380 });
  const activeStrokeRef = useRef(0);
  const strokeProgressRef = useRef([]);
  const strokeColorsRef = useRef({});
  const strokeWidthsRef = useRef({});
  const currentStrokesRef = useRef([]);
  const isTracingRef = useRef(false);
  const touchOriginRef = useRef({ x: 0, y: 0 });
  const lastTouchRef = useRef(null);
  const isAllDoneRef = useRef(false);
  const celebratedRef = useRef(false);

  const selectedColorRef = useRef(selectedColor);
  const brushSizeRef = useRef(brushSize);
  const rafIdRef = useRef(null);
  const warningTimerRef = useRef(null);
  const celebrateTimerRef = useRef(null);
  const mountedRef = useRef(true);
  const doneAnim = useRef(new Animated.Value(0)).current;

  // Sync ref values
  useEffect(() => {
    selectedColorRef.current = selectedColor;
    const curIdx = activeStrokeRef.current;
    strokeColorsRef.current[curIdx] = selectedColor;
    setStrokeColors((prev) => {
      const next = { ...prev };
      next[curIdx] = selectedColor;
      return next;
    });
  }, [selectedColor]);

  useEffect(() => {
    brushSizeRef.current = brushSize;
    const brushCfg = BRUSH_SIZES.find((b) => b.id === brushSize) || BRUSH_SIZES[1];
    const curIdx = activeStrokeRef.current;
    strokeWidthsRef.current[curIdx] = brushCfg.width;
    setStrokeWidths((prev) => {
      const next = { ...prev };
      next[curIdx] = brushCfg.width;
      return next;
    });
  }, [brushSize]);

  useEffect(() => {
    canvasDimensionsRef.current = canvasDimensions;
  }, [canvasDimensions]);

  // Deep clone strokes to avoid mutating shared cache on reversal
  const clonedStrokes = useMemo(() => {
    if (!strokes) return [];
    return strokes.map((s) => ({
      dots: (s.dots || []).map((p) => ({ x: p.x, y: p.y })),
      pathStr: s.pathStr,
      fullPathD: s.fullPathD,
      char: s.char,
      charIdx: s.charIdx,
      strokeIdx: s.strokeIdx,
      totalChars: s.totalChars,
    }));
  }, [strokes]);

  currentStrokesRef.current = clonedStrokes;

  // Reset / initialize canvas state when strokes/item changes
  const resetSlate = useCallback(() => {
    if (rafIdRef.current) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    if (warningTimerRef.current) {
      clearTimeout(warningTimerRef.current);
      warningTimerRef.current = null;
    }
    if (celebrateTimerRef.current) {
      clearTimeout(celebrateTimerRef.current);
      celebrateTimerRef.current = null;
    }

    const initialProgress = (clonedStrokes || []).map(() => 0);
    strokeProgressRef.current = initialProgress;
    setStrokeProgress(initialProgress);

    activeStrokeRef.current = 0;
    setActiveStrokeIndex(0);

    const currentColor = selectedColorRef.current || '#3B82F6';
    const brushCfg = BRUSH_SIZES.find((b) => b.id === brushSizeRef.current) || BRUSH_SIZES[1];
    const initialColors = { 0: currentColor };
    const initialWidths = { 0: brushCfg.width };
    strokeColorsRef.current = initialColors;
    strokeWidthsRef.current = initialWidths;
    setStrokeColors(initialColors);
    setStrokeWidths(initialWidths);

    isTracingRef.current = false;
    touchOriginRef.current = { x: 0, y: 0 };
    lastTouchRef.current = null;
    isAllDoneRef.current = false;
    celebratedRef.current = false;
    setIsActivityDone(false);
    setShowCelebration(false);
    setWarningMessage(null);
    doneAnim.setValue(0);
  }, [clonedStrokes, doneAnim]);

  useEffect(() => {
    resetSlate();
  }, [resetSlate]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
      if (warningTimerRef.current) clearTimeout(warningTimerRef.current);
      if (celebrateTimerRef.current) clearTimeout(celebrateTimerRef.current);
    };
  }, []);

  const triggerCelebration = useCallback(() => {
    if (celebratedRef.current) return;
    celebratedRef.current = true;
    setShowCelebration(true);
    Animated.spring(doneAnim, { toValue: 1, friction: 5, tension: 50, useNativeDriver: true }).start();

    const titleText = (currentItem && currentItem.title) || '';
    safeSpeak('Super writing! ' + titleText);
    try { Vibration.vibrate(50); } catch (_) {}

    if (celebrateTimerRef.current) clearTimeout(celebrateTimerRef.current);
    celebrateTimerRef.current = setTimeout(() => {
      if (mountedRef.current) {
        Animated.timing(doneAnim, { toValue: 0, duration: 300, useNativeDriver: true }).start(() => {
          if (mountedRef.current) {
            setShowCelebration(false);
          }
        });
      }
    }, 2500);
  }, [doneAnim, currentItem]);

  // Imperative handle for parent screen actions (Clear, Done)
  useImperativeHandle(ref, () => ({
    clear: () => {
      resetSlate();
      safeSpeak('Slate cleaned, try again.');
    },
    handleDone: () => {
      if (warningTimerRef.current) {
        clearTimeout(warningTimerRef.current);
        warningTimerRef.current = null;
      }
      if (!isAllDoneRef.current) {
        setWarningMessage('Finish tracing all the dotted strokes first! ✏️');
        try { Vibration.vibrate(35); } catch (_) {}
        safeSpeak('Please finish tracing all strokes first.');
        warningTimerRef.current = setTimeout(() => {
          if (mountedRef.current) setWarningMessage(null);
        }, 3000);
        return false;
      }
      triggerCelebration();
      return true;
    },
    isCompleted: () => isAllDoneRef.current,
  }));

  // Direct, rock-solid SVG viewBox coordinate mapping
  const getViewBoxCoords = useCallback((touchX, touchY) => {
    const { width: cw, height: ch } = canvasDimensionsRef.current;
    if (!cw || !ch) return { x: 0, y: 0 };

    const scale = Math.min(cw / 350, ch / 420);
    const offsetX = (cw - 350 * scale) / 2;
    const offsetY = (ch - 420 * scale) / 2;

    const svgX = (touchX - offsetX) / scale;
    const svgY = (touchY - offsetY) / scale;

    return {
      x: Math.max(0, Math.min(350, svgX)),
      y: Math.max(0, Math.min(420, svgY)),
    };
  }, []);

  // Advance Stroke Helper
  const advanceCurrentStroke = useCallback((strokeIdx, newProgress) => {
    const strokesList = currentStrokesRef.current;
    if (!strokesList || !strokesList[strokeIdx]) return;
    const stroke = strokesList[strokeIdx];
    const totalDots = stroke.dots ? stroke.dots.length : 0;
    if (totalDots === 0) return;

    const clamped = Math.max(0, Math.min(newProgress, totalDots));
    const currentProgress = strokeProgressRef.current[strokeIdx] || 0;
    if (clamped <= currentProgress) return;

    const currentColor = selectedColorRef.current || '#3B82F6';
    const brushCfg = BRUSH_SIZES.find((b) => b.id === brushSizeRef.current) || BRUSH_SIZES[1];
    const currentW = brushCfg.width;

    if (!strokeColorsRef.current[strokeIdx]) {
      strokeColorsRef.current[strokeIdx] = currentColor;
      setStrokeColors((prev) => {
        const next = { ...prev };
        next[strokeIdx] = currentColor;
        return next;
      });
    }
    if (!strokeWidthsRef.current[strokeIdx]) {
      strokeWidthsRef.current[strokeIdx] = currentW;
      setStrokeWidths((prev) => {
        const next = { ...prev };
        next[strokeIdx] = currentW;
        return next;
      });
    }

    strokeProgressRef.current[strokeIdx] = clamped;

    if (!rafIdRef.current) {
      rafIdRef.current = requestAnimationFrame(() => {
        rafIdRef.current = null;
        if (mountedRef.current) {
          setStrokeProgress([...strokeProgressRef.current]);
        }
      });
    }

    if (clamped >= totalDots) {
      const nextStrokeIdx = strokeIdx + 1;
      if (nextStrokeIdx < strokesList.length) {
        activeStrokeRef.current = nextStrokeIdx;
        setActiveStrokeIndex(nextStrokeIdx);

        if (category === 'words') {
          const currentStrokeItem = stroke;
          const nextStrokeItem = strokesList[nextStrokeIdx];
          if (nextStrokeItem && nextStrokeItem.char && nextStrokeItem.char !== currentStrokeItem.char) {
            safeSpeak('Good! Letter ' + nextStrokeItem.char + '.');
          } else {
            safeSpeak('Good!');
          }
        } else {
          safeSpeak('Good!');
        }
      } else {
        // Strictly verify that ALL strokes are 100% finished
        const allStrokesFinished = strokesList.length > 0 && strokesList.every((st, idx) => {
          const p = idx === strokeIdx ? clamped : (strokeProgressRef.current[idx] || 0);
          const total = (st && st.dots && st.dots.length) || (st && st.points && st.points.length) || 0;
          return total > 0 && p >= total;
        });

        if (!allStrokesFinished) {
          return;
        }

        isAllDoneRef.current = true;
        setIsActivityDone(true);
        if (onActivityComplete) {
          onActivityComplete();
        }
        triggerCelebration();
      }
    }
  }, [category, onActivityComplete, triggerCelebration]);

  // High-performance PanResponder: runs locally inside WritingCanvas
  const panResponder = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onStartShouldSetPanResponderCapture: () => false,
    onMoveShouldSetPanResponderCapture: () => false,

    onPanResponderGrant: (e, gestureState) => {
      if (!mountedRef.current || isAllDoneRef.current || celebratedRef.current) return;
      if (warningTimerRef.current) {
        clearTimeout(warningTimerRef.current);
        warningTimerRef.current = null;
      }
      setWarningMessage(null);

      const locX = e.nativeEvent.locationX;
      const locY = e.nativeEvent.locationY;
      touchOriginRef.current = { x: locX, y: locY };

      const pt = getViewBoxCoords(locX, locY);
      lastTouchRef.current = pt;

      const strokeIdx = activeStrokeRef.current;
      const strokesList = currentStrokesRef.current;
      if (!strokesList || !strokesList[strokeIdx]) return;
      const stroke = strokesList[strokeIdx];
      const dots = stroke.dots;
      if (!dots || dots.length === 0) return;

      const brushCfg = BRUSH_SIZES.find((b) => b.id === brushSizeRef.current) || BRUSH_SIZES[1];
      const tolerance = brushCfg.tolerance + 6;

      const currentP = strokeProgressRef.current[strokeIdx] || 0;

      if (currentP === 0) {
        const startDot = dots[0];
        const endDot = dots[dots.length - 1];
        const dStart = Math.hypot(pt.x - startDot.x, pt.y - startDot.y);
        const dEnd = Math.hypot(pt.x - endDot.x, pt.y - endDot.y);
        if (dEnd < dStart && dEnd <= tolerance * 1.6) {
          dots.reverse();
        }

        let nearestDist = Infinity;
        let nearestIdx = -1;
        const lookAhead = Math.min(4, dots.length);
        for (let i = 0; i < lookAhead; i++) {
          const d = Math.hypot(pt.x - dots[i].x, pt.y - dots[i].y);
          if (d < nearestDist) {
            nearestDist = d;
            nearestIdx = i;
          }
        }

        if (nearestDist <= tolerance * 1.6) {
          isTracingRef.current = true;
          advanceCurrentStroke(strokeIdx, Math.min(2, Math.max(1, nearestIdx + 1)));
        }
      } else if (currentP < dots.length) {
        const minCheck = Math.max(0, currentP - 2);
        const maxCheck = Math.min(dots.length - 1, currentP + 5);
        let canResume = false;
        let resumeIdx = currentP;

        for (let i = minCheck; i <= maxCheck; i++) {
          const d = Math.hypot(pt.x - dots[i].x, pt.y - dots[i].y);
          if (d <= tolerance * 1.6) {
            canResume = true;
            if (i >= currentP) {
              resumeIdx = Math.max(resumeIdx, i + 1);
            }
          }
        }

        if (canResume) {
          isTracingRef.current = true;
          if (resumeIdx > currentP) {
            advanceCurrentStroke(strokeIdx, resumeIdx);
          }
        }
      }
    },

    onPanResponderMove: (e, gestureState) => {
      if (!mountedRef.current || isAllDoneRef.current || celebratedRef.current) return;

      const strokeIdx = activeStrokeRef.current;
      const strokesList = currentStrokesRef.current;
      if (!strokesList || !strokesList[strokeIdx]) return;
      const stroke = strokesList[strokeIdx];
      const dots = stroke.dots;
      if (!dots || dots.length === 0) return;

      let currentP = strokeProgressRef.current[strokeIdx] || 0;
      if (currentP >= dots.length) return;

      const { width: cw, height: ch } = canvasDimensionsRef.current;
      const currentTouchX = Math.max(0, Math.min(cw, touchOriginRef.current.x + gestureState.dx));
      const currentTouchY = Math.max(0, Math.min(ch, touchOriginRef.current.y + gestureState.dy));
      const pt = getViewBoxCoords(currentTouchX, currentTouchY);
      const lastPt = lastTouchRef.current || pt;
      lastTouchRef.current = pt;

      const brushCfg = BRUSH_SIZES.find((b) => b.id === brushSizeRef.current) || BRUSH_SIZES[1];
      const tolerance = brushCfg.tolerance + 6;

      if (!isTracingRef.current) {
        const curDot = dots[currentP];
        if (curDot && Math.hypot(pt.x - curDot.x, pt.y - curDot.y) <= tolerance * 1.5) {
          isTracingRef.current = true;
        } else {
          return;
        }
      }

      let targetP = currentP;
      while (targetP < dots.length) {
        const dot = dots[targetP];
        const d = distToSegment(dot, lastPt, pt);
        if (d <= tolerance || Math.hypot(pt.x - dot.x, pt.y - dot.y) <= tolerance) {
          targetP++;
        } else {
          break;
        }
      }

      if (targetP > currentP) {
        advanceCurrentStroke(strokeIdx, targetP);
      }
    },

    onPanResponderRelease: () => {
      isTracingRef.current = false;
      if (isAllDoneRef.current && !celebratedRef.current) {
        triggerCelebration();
      }
    },

    onPanResponderTerminate: () => {
      isTracingRef.current = false;
    },
  }), [getViewBoxCoords, advanceCurrentStroke, triggerCelebration]);

  const brushCfg = BRUSH_SIZES.find((b) => b.id === brushSize) || BRUSH_SIZES[1];
  const activeStroke = (clonedStrokes && clonedStrokes[activeStrokeIndex]) || null;
  const activeProgress = strokeProgress[activeStrokeIndex] || 0;
  const activeStartDot = activeStroke && activeStroke.dots
    ? (activeStroke.dots[Math.min(activeProgress, activeStroke.dots.length - 1)] || activeStroke.dots[0])
    : null;

  const badgeText = useMemo(() => {
    if (isActivityDone) {
      return category === 'words' ? 'Word Completed! ⭐' : 'Completed! ⭐';
    }
    if (!clonedStrokes || clonedStrokes.length === 0) return '';
    if (category === 'words' && activeStroke && activeStroke.char) {
      return 'Tracing "' + activeStroke.char + '" (' + (activeStroke.charIdx + 1) + '/' + activeStroke.totalChars + ') • Stroke ' + (activeStroke.strokeIdx + 1);
    }
    const currNum = Math.min(activeStrokeIndex + 1, clonedStrokes.length);
    return 'Stroke ' + currNum + ' / ' + clonedStrokes.length;
  }, [isActivityDone, category, clonedStrokes, activeStroke, activeStrokeIndex]);

  return (
    <View style={styles.slateContainer}>
      <View
        ref={canvasRef}
        style={styles.slateInner}
        onLayout={(e) => {
          const { width: w, height: h } = e.nativeEvent.layout;
          if (w > 0 && h > 0) {
            setCanvasDimensions({ width: w, height: h });
            canvasDimensionsRef.current = { width: w, height: h };
          }
        }}
        {...panResponder.panHandlers}
      >
        <Svg
          width={canvasDimensions.width}
          height={canvasDimensions.height}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
          viewBox="0 0 350 420"
          preserveAspectRatio="xMidYMid meet"
        >
          {/* 1. Dotted guide strokes for all strokes */}
          {clonedStrokes && clonedStrokes.map((s, idx) => {
            const isFinished = (strokeProgress[idx] || 0) >= (s.dots ? s.dots.length : 1);
            const isCurrent = idx === activeStrokeIndex && !isActivityDone;
            return (
              <Path
                key={'guide-' + idx}
                d={s.fullPathD || s.pathStr}
                fill="none"
                stroke={isFinished ? '#10B981' : isCurrent ? '#3B82F6' : '#CBD5E1'}
                strokeWidth={isCurrent ? brushCfg.guideWidth : Math.max(4, brushCfg.guideWidth - 2)}
                strokeDasharray="6,8"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={isFinished ? 0.35 : isCurrent ? 0.85 : 0.45}
              />
            );
          })}

          {/* 2. Filled traced strokes drawn so far */}
          {clonedStrokes && clonedStrokes.map((s, idx) => {
            const count = strokeProgress[idx] || 0;
            if (count === 0 || !s.dots) return null;
            const tracedPoints = s.dots.slice(0, count);
            const tracedD = createPathFromPoints(tracedPoints);
            const color = strokeColors[idx] || selectedColor;
            const strokeWidth = strokeWidths[idx] || brushCfg.width;
            return (
              <Path
                key={'traced-' + idx}
                d={tracedD}
                fill="none"
                stroke={color}
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={0.96}
              />
            );
          })}

          {/* 3. Pulsing Start / Target Indicator for active stroke */}
          {!isActivityDone && activeStartDot && (
            <G pointerEvents="none">
              <Circle
                cx={activeStartDot.x}
                cy={activeStartDot.y}
                r={18}
                fill="#10B981"
                opacity={0.3}
              />
              <Circle
                cx={activeStartDot.x}
                cy={activeStartDot.y}
                r={12}
                fill="#10B981"
                stroke="#FFFFFF"
                strokeWidth={2.5}
                opacity={0.95}
              />
              <Circle
                cx={activeStartDot.x}
                cy={activeStartDot.y}
                r={4}
                fill="#FFFFFF"
              />
              <SvgText
                x={activeStartDot.x}
                y={activeStartDot.y - 18}
                fontSize={13}
                fontWeight="900"
                fill="#059669"
                textAnchor="middle"
              >
                {category === 'words' && activeStroke && activeStroke.char
                  ? ('Start ' + activeStroke.char)
                  : ('Start ' + (activeStrokeIndex + 1))}
              </SvgText>
            </G>
          )}
        </Svg>
      </View>

      {/* Progress / Stroke Badge */}
      <View style={styles.coverageBadge} pointerEvents="none">
        <Icon
          name={isActivityDone ? 'checkmark-circle' : 'color-palette'}
          size={14}
          color={isActivityDone ? '#059669' : '#0284C7'}
        />
        <Text style={[styles.coverageBadgeText, isActivityDone && styles.coverageBadgeTextReady]}>
          {badgeText}
        </Text>
      </View>

      {/* Incomplete Warning Banner */}
      {warningMessage && (
        <View style={styles.incompleteWarningBanner} pointerEvents="none">
          <Icon name="brush" size={18} color="#D97706" />
          <Text style={styles.incompleteWarningText}>{warningMessage}</Text>
        </View>
      )}

      {/* Done Celebration Popup */}
      {showCelebration && (
        <Animated.View style={[styles.doneCelebrationCard, { transform: [{ scale: doneAnim }] }]} pointerEvents="none">
          <Text style={styles.doneEmoji}>🎉</Text>
          <Text style={styles.doneTitle}>Great Job!</Text>
          <Text style={styles.doneSubtitle}>⭐ Well Done!</Text>
        </Animated.View>
      )}
    </View>
  );
});

// ==========================================
// MAIN SCREEN COMPONENT
// ==========================================
export default function LkgWritingScreen({ navigation }) {
  const { width: winWidth } = useWindowDimensions();
  const { statusBarHeight, bottomInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const [category, setCategory] = useState('letters');
  const [currentIndex, setCurrentIndex] = useState(0);

  // Sound manager sync
  const [isSoundOn, setIsSoundOn] = useState(getDrawingSoundEnabled());

  useEffect(() => {
    setIsSoundOn(getDrawingSoundEnabled());
    const unsubscribe = subscribeDrawingSound((enabled) => {
      setIsSoundOn(enabled);
    });
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  const handleToggleSound = () => {
    const nextVal = !isSoundOn;
    setIsSoundOn(nextVal);
    setDrawingSoundEnabled(nextVal);
    try { Vibration.vibrate(25); } catch (_) {}
    if (nextVal) {
      safeSpeak((currentItemRef.current && currentItemRef.current.soundText) || 'Sound on');
    }
  };

  // Controls
  const [selectedColor, setSelectedColor] = useState(CRAYON_COLORS[8]);
  const [brushSize, setBrushSize] = useState('fatty');
  const [isDone, setIsDone] = useState(false);

  const canvasRef = useRef(null);
  const currentItemRef = useRef(null);
  const mountedRef = useRef(true);

  // Lock to portrait and cleanup sounds on unmount
  useEffect(() => {
    mountedRef.current = true;
    if (Orientation && typeof Orientation.lockToPortrait === 'function') {
      try { Orientation.lockToPortrait(); } catch (_) {}
    }
    return () => {
      mountedRef.current = false;
      safeStopSound();
    };
  }, []);

  const items = useMemo(() => {
    if (category === 'letters') return LETTERS_DATA;
    if (category === 'numbers') return NUMBERS_DATA;
    return WORDS_DATA;
  }, [category]);

  const safeIndex = Math.max(0, Math.min(currentIndex, items.length - 1));
  const currentItem = items[safeIndex] || items[0];
  currentItemRef.current = currentItem;
  const isFirstItem = safeIndex <= 0;
  const isLastItem = safeIndex >= items.length - 1;

  // Build stroke data for current item
  const traceStrokeData = useMemo(() => {
    return buildStrokeData(currentItem, category);
  }, [currentItem, category]);

  useEffect(() => {
    setIsDone(false);
    safeSpeak('Trace ' + currentItem.title);
  }, [currentItem, category]);

  const handleCategoryChange = (newCat) => {
    if (newCat === category) return;
    setCategory(newCat);
    setCurrentIndex(0);
    setIsDone(false);
    try { Vibration.vibrate(20); } catch (_) {}
  };

  const handleNext = () => {
    if (isLastItem) return;
    setCurrentIndex((p) => p + 1);
    setIsDone(false);
    try { Vibration.vibrate(20); } catch (_) {}
  };

  const handleBack = () => {
    if (isFirstItem) return;
    setCurrentIndex((p) => p - 1);
    setIsDone(false);
    try { Vibration.vibrate(20); } catch (_) {}
  };

  const handleClear = () => {
    if (canvasRef.current && canvasRef.current.clear) {
      canvasRef.current.clear();
    }
    setIsDone(false);
    try { Vibration.vibrate(25); } catch (_) {}
  };

  const handleDone = () => {
    if (canvasRef.current && canvasRef.current.handleDone) {
      canvasRef.current.handleDone();
    }
  };

  const handleSpeakItem = () => {
    safeSpeak(currentItem.soundText);
  };

  const handleBrushSizeChange = (newSize) => {
    setBrushSize(newSize);
    try { Vibration.vibrate(15); } catch (_) {}
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={true} />
      <ModernNurseryHeader
        title="✏️ LKG Writing"
        subtitle="Trace letters, numbers & words!"
        levelLabel="LKG"
        onBack={() => navigation.goBack()}
        rightActions={
          <AnimatedPressable
            style={[styles.headerActionPill, !isSoundOn && styles.headerActionPillOff]}
            onPress={handleToggleSound}
            activeOpacity={0.8}
            accessibilityLabel={isSoundOn ? 'Mute sound' : 'Unmute sound'}
          >
            <Icon
              name={isSoundOn ? 'volume-high' : 'volume-mute'}
              size={16}
              color={isSoundOn ? '#FFFFFF' : '#FECACA'}
            />
            <Text style={[styles.headerActionPillText, !isSoundOn && { color: '#FECACA' }]}>
              {isSoundOn ? 'Sound' : 'Muted'}
            </Text>
          </AnimatedPressable>
        }
        stats={[
          { icon: '✏️', label: `${safeIndex + 1}/${items.length} Item` },
          { icon: '📚', label: category === 'letters' ? 'Letters' : category === 'numbers' ? 'Numbers' : 'Words' },
          { icon: '🔊', label: isSoundOn ? 'Sound On' : 'Muted' },
        ]}
      />
      <LinearGradient
        colors={['#ECE4FF', '#F3EEFF', '#EDE6FF']}
        style={[styles.background, { maxWidth: 820, width: '100%', alignSelf: 'center', paddingBottom: Math.max(bottomInset + 8, 12) }]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
      >
        <View style={styles.ambientCloudTopRight} pointerEvents="none" />
        <View style={styles.ambientCloudTopLeft} pointerEvents="none" />

        {/* CATEGORY TABS */}
        <View style={styles.categoryRow}>
          {['letters', 'numbers', 'words'].map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[styles.categoryTab, category === cat && styles.categoryTabActive]}
              onPress={() => handleCategoryChange(cat)}
              activeOpacity={0.8}
            >
              <Text style={[styles.categoryTabText, category === cat && styles.categoryTabTextActive]}>
                {cat === 'letters' ? '🔤 Letters' : cat === 'numbers' ? '🔢 Numbers' : '📝 Words'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* TOP CONTROL CARD */}
        <View style={styles.topControlCard}>
          <TouchableOpacity style={styles.currentItemLeft} onPress={handleSpeakItem} activeOpacity={0.7}>
            <Text style={styles.currentItemEmoji}>{currentItem.emoji}</Text>
            <Text style={styles.currentItemTitle}>{currentItem.title}</Text>
            <View style={styles.speakerPill}>
              <Icon name="volume-medium" size={16} color="#0284C7" />
            </View>
          </TouchableOpacity>

          <View style={styles.brushModeSelector}>
            {BRUSH_SIZES.map((b) => (
              <TouchableOpacity
                key={b.id}
                style={[styles.brushModeBtn, brushSize === b.id && styles.brushModeBtnActive]}
                onPress={() => handleBrushSizeChange(b.id)}
                activeOpacity={0.7}
              >
                <Text style={[styles.brushModeBtnText, brushSize === b.id && styles.brushModeBtnTextActive]}>
                  {b.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* CRAYON PALETTE */}
        <View style={styles.paletteContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.crayonScrollContent}>
            {CRAYON_COLORS.map((c, i) => (
              <TouchableOpacity
                key={`cr-${i}`}
                style={[styles.crayonCircle, { backgroundColor: c }, selectedColor === c && styles.crayonCircleSelected]}
                onPress={() => setSelectedColor(c)}
                activeOpacity={0.7}
              />
            ))}
          </ScrollView>
        </View>

        {/* ISOLATED HIGH-PERFORMANCE SLATE CANVAS */}
        <WritingCanvas
          ref={canvasRef}
          strokes={traceStrokeData}
          selectedColor={selectedColor}
          brushSize={brushSize}
          currentItem={currentItem}
          category={category}
          onActivityComplete={() => {
            setIsDone(true);
            const topicId = currentItem?.id || currentItem?.title || `${category}_${safeIndex}`;
            classProgressService
              .completeTopic('lkg', 'writing', String(topicId))
              .catch(() => {});
          }}
        />

        {/* BOTTOM ACTION BAR */}
        <View style={styles.bottomBarRow}>
          <TouchableOpacity style={styles.clearBtn} onPress={handleClear} activeOpacity={0.8}>
            <LinearGradient
              colors={['#FFEAA7', '#FDCB6E']}
              style={styles.bottomBtnGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Icon name="trash-outline" size={18} color="#8A5A00" />
              <Text style={styles.clearBtnText}>Clear</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.backNavBtn, isFirstItem && styles.navBtnDisabled]}
            onPress={handleBack}
            activeOpacity={isFirstItem ? 1 : 0.8}
            disabled={isFirstItem}
          >
            <LinearGradient
              colors={isFirstItem ? ['#E2E8F0', '#CBD5E1'] : ['#45B7D1', '#2D9CDB']}
              style={styles.bottomBtnGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Icon name="arrow-back" size={18} color={isFirstItem ? '#94A3B8' : '#FFFFFF'} />
              <Text style={[styles.navBtnText, isFirstItem && styles.navBtnTextDisabled]}>Back</Text>
            </LinearGradient>
          </TouchableOpacity>

          {!isDone ? (
            <TouchableOpacity style={styles.doneActionBtn} onPress={handleDone} activeOpacity={0.8}>
              <LinearGradient
                colors={['#10B981', '#059669']}
                style={styles.bottomBtnGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Icon name="checkmark-circle" size={20} color="#FFFFFF" />
                <Text style={styles.doneBtnText}>Done ✓</Text>
              </LinearGradient>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[styles.nextActionBtn, isLastItem && styles.navBtnDisabled]}
              onPress={handleNext}
              activeOpacity={isLastItem ? 1 : 0.8}
              disabled={isLastItem}
            >
              <LinearGradient
                colors={isLastItem ? ['#E2E8F0', '#CBD5E1'] : ['#4F46E5', '#312E81']}
                style={styles.bottomBtnGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Text style={[styles.nextBtnText, isLastItem && styles.navBtnTextDisabled]}>Next</Text>
                <Icon name="arrow-forward" size={20} color={isLastItem ? '#94A3B8' : '#FFFFFF'} />
              </LinearGradient>
            </TouchableOpacity>
          )}
        </View>

        <MascotFooterBanner
          prefix="Learn "
          keyword="Writing"
          subtitle="with Fun!"
          rightEmoji="✏️"
          compact
          style={{ marginTop: 8 }}
        />
      </LinearGradient>
    </SafeAreaView>
  );
}

// ==========================================
// STYLES
// ==========================================
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ECE4FF' },
  background: { flex: 1, paddingHorizontal: 12, paddingTop: 10, paddingBottom: 8 },
  headerActionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    gap: 4,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.42)',
  },
  headerActionPillOff: {
    backgroundColor: 'rgba(0, 0, 0, 0.28)',
    borderColor: 'rgba(254, 202, 202, 0.45)',
  },
  headerActionPillText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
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
  headerBackButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.22)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  headerTitleBox: { alignItems: 'center' },
  headerTitle: { fontSize: moderateScale(18), fontWeight: 'bold', color: '#FFFFFF', letterSpacing: 0.4 },
  headerSubtitle: { fontSize: moderateScale(12), fontWeight: '800', color: 'rgba(255,255,255,0.9)', marginTop: 1 },
  headerSoundButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.22)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  headerSoundButtonMuted: {
    backgroundColor: 'rgba(239, 68, 68, 0.35)',
    borderColor: 'rgba(239, 68, 68, 0.7)',
  },
  categoryRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8, marginBottom: 6 },
  categoryTab: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  categoryTabActive: { backgroundColor: '#0284C7', borderColor: '#0369A1' },
  categoryTabText: { fontSize: moderateScale(13), fontWeight: '800', color: '#64748B' },
  categoryTabTextActive: { color: '#FFFFFF' },
  topControlCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#E0F2FE',
    marginBottom: 6,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 2,
  },
  currentItemLeft: { flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1 },
  currentItemEmoji: { fontSize: moderateScale(22) },
  currentItemTitle: { fontSize: moderateScale(16), fontWeight: '900', color: '#0F172A' },
  speakerPill: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#F0F9FF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#BAE6FD',
  },
  brushModeSelector: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 14,
    padding: 2.5,
    gap: 3,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  brushModeBtn: { paddingHorizontal: 8, paddingVertical: 4.5, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  brushModeBtnActive: {
    backgroundColor: '#0284C7',
    elevation: 2,
    shadowColor: '#0284C7',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.25,
    shadowRadius: 2,
  },
  brushModeBtnText: { fontSize: moderateScale(11), fontWeight: '700', color: '#64748B' },
  brushModeBtnTextActive: { color: '#FFFFFF', fontWeight: '900' },
  paletteContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 7,
    paddingHorizontal: 6,
    marginBottom: 6,
    borderWidth: 1.5,
    borderColor: '#E0F2FE',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 2,
  },
  crayonScrollContent: { alignItems: 'center', gap: 8, paddingHorizontal: 4 },
  crayonCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
  },
  crayonCircleSelected: { borderWidth: 3.5, borderColor: '#0F172A', transform: [{ scale: 1.2 }] },
  slateContainer: {
    flex: 1,
    minHeight: 360,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderWidth: 4,
    borderColor: '#0284C7',
    overflow: 'hidden',
    position: 'relative',
    elevation: 4,
    shadowColor: '#0284C7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    marginVertical: 4,
  },
  slateInner: {
    flex: 1,
    width: '100%',
    height: '100%',
    position: 'relative',
  },
  doneCelebrationCard: {
    position: 'absolute',
    alignSelf: 'center',
    top: '26%',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 30,
    paddingVertical: 20,
    borderRadius: 24,
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#86EFAC',
    elevation: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    zIndex: 30,
  },
  doneEmoji: { fontSize: moderateScale(38) },
  doneTitle: { fontSize: moderateScale(22), fontWeight: '900', color: '#15803D', marginTop: 4 },
  doneSubtitle: { fontSize: moderateScale(14), fontWeight: '800', color: '#16A34A', marginTop: 2 },
  bottomBarRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4, marginBottom: 2 },
  clearBtn: {
    flex: 0.9,
    borderRadius: 18,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  clearBtnText: { fontSize: moderateScale(14), fontWeight: '800', color: '#8A5A00' },
  backNavBtn: {
    flex: 0.9,
    borderRadius: 18,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  doneActionBtn: {
    flex: 1.4,
    borderRadius: 18,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#059669',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  doneBtnText: { fontSize: moderateScale(15), fontWeight: '900', color: '#FFFFFF', letterSpacing: 0.3 },
  nextActionBtn: {
    flex: 1.4,
    borderRadius: 18,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  nextBtnText: { fontSize: moderateScale(15), fontWeight: '900', color: '#FFFFFF', letterSpacing: 0.3 },
  bottomBtnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 11,
    gap: 6,
  },
  navBtnDisabled: { opacity: 0.55, elevation: 0 },
  navBtnText: { fontSize: moderateScale(14), fontWeight: '800', color: '#FFFFFF' },
  navBtnTextDisabled: { color: '#94A3B8' },
  coverageBadge: {
    position: 'absolute',
    top: 12,
    right: 14,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F9FF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#BAE6FD',
    gap: 5,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    zIndex: 5,
  },
  coverageBadgeText: { fontSize: moderateScale(11), fontWeight: '700', color: '#0369A1' },
  coverageBadgeTextReady: { color: '#059669', fontWeight: '900' },
  incompleteWarningBanner: {
    position: 'absolute',
    top: 12,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#F59E0B',
    gap: 8,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    zIndex: 10,
  },
  incompleteWarningText: { fontSize: moderateScale(12), fontWeight: '800', color: '#92400E' },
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