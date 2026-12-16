// src/screens/lkg/Drawing/NumbersTracing.jsx
// LKG Numbers Tracing - Numbers 1 to 100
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
  StatusBar,
  ScrollView,
  Animated,
  Modal,
} from 'react-native';

import { useNavigation } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import Svg, { Path, Circle, G, Text as SvgText } from 'react-native-svg';
import Icon from 'react-native-vector-icons/MaterialIcons';
import Orientation from 'react-native-orientation-locker';
import SoundHelper from '../../../utils/SoundHelper';
import { useScreenInsets } from '../../../hooks/useScreenInsets';
import {
  getDrawingSoundEnabled,
  setDrawingSoundEnabled,
  subscribeDrawingSound,
  safeSpeak,
} from './drawingSoundManager';

// ============================================================
// CONSTANTS & NUMBER METRICS
// ============================================================

const THEME_COLOR = '#FF6B6B';

const NUMBERS = Array.from({ length: 100 }, (_, i) => String(i + 1));

const UNITS_WORDS = [
  '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
  'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen',
];

const TENS_WORDS = [
  '', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety',
];

const NUMBER_EMOJIS = [
  '🍎', '🦆', '🚗', '🌟', '🎈', '🐱', '🐶', '🍓', '🚀', '⚽',
  '🍦', '🎨', '🌈', '🦋', '🦁', '🎁', '🍭', '🍉', '🍩', '🧁',
  '🍪', '🛸', '🚲', '🧸', '🦖', '🐳', '👑', '🥳', '🏆', '🎉',
  '🍇', '🌸', '🌻', '🍒', '🐠', '🛵', '🐥', '🍬', '🎂', '🍧',
  '🦊', '🐻', '🐼', '🐨', '🐯', '🐰', '🐸', '🐒', '🐔', '🐧',
  '⛵', '🚁', '🚂', '🚒', '🚑', '🚜', '🏎️', '🛹', '🛴', '🎺',
  '🎸', '🥁', '🏀', '🏈', '⚾', '🎾', '🎳', '🪁', '💎', '🔔',
  '🍏', '🍊', '🍋', '🍌', '🍍', '🥭', '🍐', '🍑', '🥝', '🍅',
  '🥥', '🥑', '🍆', '🥕', '🌽', '🌶️', '🧀', '🥞', '🍕', '🌮',
  '🥪', '🥨', '🥐', '🧁', '🍨', '🍿', '🍩', '🍫', '🍬', '💯',
];

const getNumberWord = (num) => {
  if (num === 100) return 'One Hundred';
  if (num < 20) return UNITS_WORDS[num];
  const tens = Math.floor(num / 10);
  const ones = num % 10;
  return ones === 0 ? TENS_WORDS[tens] : `${TENS_WORDS[tens]}-${UNITS_WORDS[ones]}`;
};

const NUMBER_DATA = {};
for (let i = 1; i <= 100; i++) {
  NUMBER_DATA[String(i)] = {
    word: getNumberWord(i),
    emoji: NUMBER_EMOJIS[i - 1] || '⭐',
  };
}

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

const VIEWBOX_WIDTH = 500;
const VIEWBOX_HEIGHT = 400;

const DOT_SPACING = 8;
const CORRIDOR_RADIUS = 42;
const DOT_HIT_RADIUS = 28;

// Centered offsets for two digits in 500x400
const TENS_OFFSET = -25;
const ONES_OFFSET = 175;

// ============================================================
// DIGIT SVG PATHS - OPTIMIZED FOR TWO-DIGIT DISPLAY
// ============================================================

const DIGIT_PATHS = {
  '0': 'M175 75 C120 75 90 120 90 210 C90 300 120 345 175 345 C230 345 260 300 260 210 C260 120 230 75 175 75 Z',
  '1': 'M135 125 L175 80 L175 340',
  '2': 'M105 145 C105 100 140 75 185 75 C235 75 265 105 265 150 C265 195 235 215 205 235 L150 275 C130 290 115 305 105 325 L270 325',
  '3': 'M105 105 C135 80 175 75 205 85 C245 95 260 125 250 155 C242 180 220 195 185 200 C225 202 255 220 262 255 C270 300 235 335 185 340 C145 343 115 330 95 305',
  '4': 'M210 80 L105 240 L260 240 M210 80 L210 345',
  '5': 'M245 80 L125 80 L120 195 C140 180 160 175 185 175 C230 175 255 205 255 255 C255 305 220 345 170 345 C135 345 105 325 90 300',
  '6': 'M230 95 C210 80 190 75 170 75 C120 75 95 130 95 220 C95 295 125 345 175 345 C225 345 255 305 255 260 C255 215 225 185 175 185 C130 185 105 215 105 260',
  '7': 'M100 85 L255 85 L160 345',
  '8': 'M175 75 C130 75 105 105 105 145 C105 185 135 205 175 210 C215 215 245 190 245 145 C245 105 220 75 175 75 M175 210 C130 215 100 245 100 285 C100 325 130 345 175 345 C220 345 250 325 250 285 C250 245 220 215 175 210',
  '9': 'M245 180 C245 130 220 85 175 85 C130 85 105 120 105 170 C105 220 130 250 175 250 C215 250 245 220 245 175 M245 175 L245 280 C245 325 215 345 175 345 C145 345 120 330 105 305',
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
    const steps = Math.max(3, Math.ceil(distance / 6));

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
          const steps = Math.max(12, Math.ceil(distance / 5));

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

const DIGIT_STROKES_CACHE = {};
const getDigitStrokes = (digit) => {
  if (!DIGIT_STROKES_CACHE[digit] && DIGIT_PATHS[digit]) {
    DIGIT_STROKES_CACHE[digit] = parsePathIntoStrokes(DIGIT_PATHS[digit]);
  }
  return DIGIT_STROKES_CACHE[digit] || [];
};

const NUMBER_STROKES_CACHE = {};
const getNumberStrokes = (numberStr) => {
  if (!numberStr) return [];
  if (NUMBER_STROKES_CACHE[numberStr]) {
    return NUMBER_STROKES_CACHE[numberStr];
  }
  const len = numberStr.length;
  let strokes = [];

  if (len === 1) {
    const digit = numberStr[0];
    const offset = digit === '1' ? 85 : 75;
    strokes = (getDigitStrokes(digit) || []).map((stroke) =>
      stroke.map((p) => ({ x: p.x + offset, y: p.y }))
    );
  } else if (len === 2) {
    const tensDigit = numberStr[0];
    const onesDigit = numberStr[1];
    const tensStrokes = (getDigitStrokes(tensDigit) || []).map((stroke) =>
      stroke.map((p) => ({ x: p.x + TENS_OFFSET, y: p.y }))
    );
    const onesStrokes = (getDigitStrokes(onesDigit) || []).map((stroke) =>
      stroke.map((p) => ({ x: p.x + ONES_OFFSET, y: p.y }))
    );
    strokes = [...tensStrokes, ...onesStrokes];
  } else if (len === 3) {
    const scale = 0.78;
    const slotCenters = [80, 225, 385];
    for (let i = 0; i < 3; i++) {
      const digit = numberStr[i];
      const slotX = slotCenters[i];
      const digitStrokes = (getDigitStrokes(digit) || []).map((stroke) =>
        stroke.map((p) => ({
          x: (p.x - 175) * scale + slotX,
          y: (p.y - 210) * scale + 210,
        }))
      );
      strokes.push(...digitStrokes);
    }
  }

  NUMBER_STROKES_CACHE[numberStr] = strokes;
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

// ============================================================
// MEMOIZED DRAWING CANVAS
// ============================================================

const TracingCanvas = React.memo(({
  canvasViewRef,
  onLayout,
  panHandlers,
  isFingerDown,
  completed,
  currentNumber,
  currentStrokes,
  strokeProgress,
  activeStrokeIndex,
  strokeColors,
  strokeWidths,
  selectedColor,
  lineWidth,
  currentTargetDot,
  showHint,
  showGoodToast,
  showCelebration,
  bounceAnim,
  strokePathLookup,
}) => {
  return (
    <View
      ref={canvasViewRef}
      style={[
        styles.drawingPaper,
        isFingerDown && styles.drawingPaperActive,
        completed && styles.drawingPaperCompleted,
      ]}
      onLayout={onLayout}
    >
      <Svg
        width="100%"
        height="100%"
        viewBox={`0 0 ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`}
        preserveAspectRatio="xMidYMid meet"
        pointerEvents="none"
      >
        {/* Educational Place Value Labels & Column Dividers */}
        {currentNumber.length === 2 && (
          <>
            <Path
              d={`M ${VIEWBOX_WIDTH / 2} 30 L ${VIEWBOX_WIDTH / 2} ${VIEWBOX_HEIGHT - 30}`}
              stroke="#E2E8F0"
              strokeWidth={1.5}
              strokeDasharray="6,6"
              opacity={0.7}
            />
            <SvgText
              x={VIEWBOX_WIDTH / 4 + 10}
              y={50}
              fontSize="14"
              fontWeight="bold"
              fill="#94A3B8"
              textAnchor="middle"
              letterSpacing="1"
            >
              TENS
            </SvgText>
            <SvgText
              x={(VIEWBOX_WIDTH * 3) / 4 - 10}
              y={50}
              fontSize="14"
              fontWeight="bold"
              fill="#94A3B8"
              textAnchor="middle"
              letterSpacing="1"
            >
              ONES
            </SvgText>
          </>
        )}

        {currentNumber.length === 1 && (
          <SvgText
            x={VIEWBOX_WIDTH / 2}
            y={50}
            fontSize="14"
            fontWeight="bold"
            fill="#94A3B8"
            textAnchor="middle"
            letterSpacing="1"
          >
            ONES
          </SvgText>
        )}

        {currentNumber.length === 3 && (
          <>
            <Path
              d={`M 152 30 L 152 ${VIEWBOX_HEIGHT - 30}`}
              stroke="#E2E8F0"
              strokeWidth={1.5}
              strokeDasharray="6,6"
              opacity={0.5}
            />
            <Path
              d={`M 305 30 L 305 ${VIEWBOX_HEIGHT - 30}`}
              stroke="#E2E8F0"
              strokeWidth={1.5}
              strokeDasharray="6,6"
              opacity={0.5}
            />
            <SvgText
              x={80}
              y={50}
              fontSize="12"
              fontWeight="bold"
              fill="#94A3B8"
              textAnchor="middle"
              letterSpacing="0.8"
            >
              HUNDREDS
            </SvgText>
            <SvgText
              x={225}
              y={50}
              fontSize="12"
              fontWeight="bold"
              fill="#94A3B8"
              textAnchor="middle"
              letterSpacing="0.8"
            >
              TENS
            </SvgText>
            <SvgText
              x={385}
              y={50}
              fontSize="12"
              fontWeight="bold"
              fill="#94A3B8"
              textAnchor="middle"
              letterSpacing="0.8"
            >
              ONES
            </SvgText>
          </>
        )}

        {/* 0. Soft Guide Track of the Number */}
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

        {/* 2. Traced Strokes Drawn By Child (100% matched to writing screen logic) */}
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

        {/* 3. Guide Start Target Indicator (Shown only when not tracing) */}
        {!isFingerDown && currentTargetDot && (
          <G key="target-guide-dot" pointerEvents="none">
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

      {/* HINT */}
      {showHint && !completed && (strokeProgress[0] || 0) === 0 && (
        <View style={styles.hintBubble} pointerEvents="none">
          <Text style={styles.hintBubbleText}>👆 Touch dot & drag to draw!</Text>
        </View>
      )}

      {/* "GOOD! 👍" TOAST */}
      {showGoodToast && !completed && (
        <View style={styles.goodToastBubble} pointerEvents="none">
          <Text style={styles.goodToastEmoji}>👍</Text>
          <Text style={styles.goodToastText}>Good Job! Keep going! 🌟</Text>
        </View>
      )}

      {/* CELEBRATION BOX */}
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
        {...panHandlers}
      />
    </View>
  );
});

// ============================================================
// MAIN COMPONENT
// ============================================================

const NumbersTracing = ({ onComplete, onBack }) => {
  const navigation = useNavigation();
  const { topInset, bottomInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();

  // 1. All useState hooks
  const [currentIndex, setCurrentIndex] = useState(0);
  const [activeStrokeIndex, setActiveStrokeIndex] = useState(0);
  const [strokeProgress, setStrokeProgress] = useState(() => getNumberStrokes(NUMBERS[0]).map(() => 0));
  const [completedStrokePaths, setCompletedStrokePaths] = useState({});
  const [activeStrokePath, setActiveStrokePath] = useState('');
  const [selectedColor, setSelectedColor] = useState('#FF4757');
  const [lineWidth, setLineWidth] = useState(22);
  const [strokeColors, setStrokeColors] = useState({});
  const [strokeWidths, setStrokeWidths] = useState({});
  const [completed, setCompleted] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [showGoodToast, setShowGoodToast] = useState(false);
  const [showHint, setShowHint] = useState(true);
  const [isFingerDown, setIsFingerDown] = useState(false);
  const [isSoundEnabled, setIsSoundEnabled] = useState(getDrawingSoundEnabled);
  const [showNumberPicker, setShowNumberPicker] = useState(false);

  // 2. All useRef hooks
  const canvasSizeRef = useRef({ width: 500, height: 400 });
  const canvasViewRef = useRef(null);
  const canvasOriginRef = useRef({ x: 0, y: 0 });
  const activeGestureRef = useRef({ startX: 0, startY: 0 });
  const lastTouchPointRef = useRef(null);
  const strokeDrawnPointsRef = useRef({});
  const completedStrokePathsRef = useRef({});
  const activeStrokePathRef = useRef('');
  const activeStrokeRef = useRef(0);
  const strokeProgressRef = useRef(getNumberStrokes(NUMBERS[0]).map(() => 0));
  const strokeColorsRef = useRef({});
  const strokeWidthsRef = useRef({});
  const selectedColorRef = useRef('#FF4757');
  const lineWidthRef = useRef(22);
  const isTracingRef = useRef(false);
  const rafIdRef = useRef(null);
  const mountedRef = useRef(true);
  const celebrateTimeoutRef = useRef(null);
  const goodToastTimeoutRef = useRef(null);
  const bounceAnim = useRef(new Animated.Value(0)).current;
  const currentStrokesRef = useRef(getNumberStrokes(NUMBERS[0]));
  const isCelebratingRef = useRef(false);
  const advanceCurrentStrokeRef = useRef(null);
  const isSoundEnabledRef = useRef(getDrawingSoundEnabled());

  // Keep refs in sync
  selectedColorRef.current = selectedColor;
  lineWidthRef.current = lineWidth;
  strokeColorsRef.current = strokeColors;
  strokeWidthsRef.current = strokeWidths;

  // Sound sync & subscribe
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

  const toggleSound = () => {
    const nextState = !getDrawingSoundEnabled();
    setDrawingSoundEnabled(nextState);
    if (nextState) {
      safeSpeak(`Number ${currentNumber}, ${numberInfo.word}`);
    }
  };

  // Current number metadata
  const currentNumber = NUMBERS[currentIndex];
  const numberInfo = NUMBER_DATA[currentNumber] || { word: currentNumber, emoji: '🔢' };
  const currentNumberProgress = ((currentIndex + 1) / NUMBERS.length) * 100;

  // Strokes for current number
  const currentStrokes = useMemo(() => {
    const raw = getNumberStrokes(currentNumber);
    return (raw || []).map((s) => s.map((p) => ({ ...p })));
  }, [currentNumber]);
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

  // Strict completion check: all strokes must be 100% completed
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

  // Reset entire canvas for current number
  const handleClear = () => {
    if (celebrateTimeoutRef.current) clearTimeout(celebrateTimeoutRef.current);
    if (goodToastTimeoutRef.current) clearTimeout(goodToastTimeoutRef.current);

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
    setShowGoodToast(false);
    setShowHint(true);
    setIsFingerDown(false);
    isCelebratingRef.current = false;
    safeSpeak("Good try, sweetie! Let us try again! You can do it!");
  };

  const handleNext = () => {
    if (!isDrawingComplete) return;

    if (celebrateTimeoutRef.current) clearTimeout(celebrateTimeoutRef.current);
    if (goodToastTimeoutRef.current) clearTimeout(goodToastTimeoutRef.current);
    setShowCelebration(false);
    setShowGoodToast(false);
    isCelebratingRef.current = false;

    if (currentIndex >= NUMBERS.length - 1) {
      setCurrentIndex(0);
      safeSpeak("Great job, sweetie! Let us start the next one!");
      if (onComplete) {
        onComplete({ type: 'number', message: '🎉 Completed all numbers 1 to 100! Starting again!' });
      }
    } else {
      const nextIndex = currentIndex + 1;
      const strokes = getNumberStrokes(NUMBERS[nextIndex]);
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
      setCompleted(false);
      setIsFingerDown(false);
      isTracingRef.current = false;
      setShowHint(true);
      isCelebratingRef.current = false;

      setCurrentIndex(nextIndex);
    }
  };

  const handlePrevious = () => {
    if (currentIndex <= 0) return;

    if (celebrateTimeoutRef.current) clearTimeout(celebrateTimeoutRef.current);
    if (goodToastTimeoutRef.current) clearTimeout(goodToastTimeoutRef.current);
    setShowCelebration(false);
    setShowGoodToast(false);
    isCelebratingRef.current = false;

    const prevIndex = currentIndex - 1;
    const strokes = getNumberStrokes(NUMBERS[prevIndex]);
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
    setCompleted(false);
    setIsFingerDown(false);
    isTracingRef.current = false;
    setShowHint(true);
    isCelebratingRef.current = false;

    setCurrentIndex(prevIndex);
  };

  const handleSelectNumber = (index) => {
    setShowNumberPicker(false);
    if (index === currentIndex) return;

    if (celebrateTimeoutRef.current) clearTimeout(celebrateTimeoutRef.current);
    if (goodToastTimeoutRef.current) clearTimeout(goodToastTimeoutRef.current);

    const strokes = getNumberStrokes(NUMBERS[index]);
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
    setShowGoodToast(false);
    isCelebratingRef.current = false;

    setCurrentIndex(index);
  };

  // When changing number, clean up and prompt kid
  useEffect(() => {
    if (celebrateTimeoutRef.current) clearTimeout(celebrateTimeoutRef.current);
    if (goodToastTimeoutRef.current) clearTimeout(goodToastTimeoutRef.current);

    const strokes = getNumberStrokes(NUMBERS[currentIndex]);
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
    setShowGoodToast(false);
    setShowHint(true);
    setIsFingerDown(false);
    isCelebratingRef.current = false;

    const currentNum = NUMBERS[currentIndex];
    const info = NUMBER_DATA[currentNum] || { word: currentNum };
    const speechTimer = setTimeout(() => {
      safeSpeak(`Trace number ${currentNum}! ${info.word}! Touch and trace it!`);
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
      } catch (e) {}
    }
    return () => {
      mountedRef.current = false;
      if (celebrateTimeoutRef.current) clearTimeout(celebrateTimeoutRef.current);
      if (goodToastTimeoutRef.current) clearTimeout(goodToastTimeoutRef.current);
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
      try {
        SoundHelper.stop();
      } catch (e) {}
    };
  }, []);

  // Stroke completion helper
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
        // Intermediate stroke completed
        activeStrokeRef.current = nextStrokeIdx;
        setActiveStrokeIndex(nextStrokeIdx);

        setShowGoodToast(true);
        if (goodToastTimeoutRef.current) clearTimeout(goodToastTimeoutRef.current);
        goodToastTimeoutRef.current = setTimeout(() => {
          if (mountedRef.current) setShowGoodToast(false);
        }, 1500);
        safeSpeak('Good!');
      } else {
        // Check if all strokes of the number are genuinely complete
        const allStrokesFinished = strokes.length > 0 && strokes.every((st, idx) => {
          const p = idx === strokeIdx ? clamped : (strokeProgressRef.current[idx] || 0);
          return st && st.length > 0 && p >= st.length;
        });

        if (!allStrokesFinished) return;

        setCompleted(true);
        isTracingRef.current = false;
        setIsFingerDown(false);
        setShowGoodToast(false);

        if (!isCelebratingRef.current) {
          isCelebratingRef.current = true;
          setShowCelebration(true);
        }

        safeSpeak(`Well done, sweetie! You traced number ${currentNumber}! Wonderful!`);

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

  // Layout callback
  const handleCanvasLayout = useCallback((e) => {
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
  }, []);

  // PanResponder with 100% accurate, butter-smooth finger tracking (same as Writing screen)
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

          const tolerance = 68;
          const currentP = strokeProgressRef.current[strokeIdx] || 0;

          if (currentP === 0) {
            const startDot = stroke[0];
            const endDot = stroke[stroke.length - 1];
            if (startDot && endDot) {
              const dStart = Math.hypot(pt.x - startDot.x, pt.y - startDot.y);
              const dEnd = Math.hypot(pt.x - endDot.x, pt.y - endDot.y);
              if (dEnd < dStart && dEnd <= tolerance * 1.6) {
                stroke.reverse();
              }
            }

            let nearestDist = Infinity;
            let nearestIdx = -1;
            const lookAhead = Math.min(18, stroke.length);
            for (let i = 0; i < lookAhead; i++) {
              const d = Math.hypot(pt.x - stroke[i].x, pt.y - stroke[i].y);
              if (d < nearestDist) {
                nearestDist = d;
                nearestIdx = i;
              }
            }

            if (nearestDist <= tolerance * 1.6) {
              isTracingRef.current = true;
              setIsFingerDown(true);
              setShowHint(false);
              advanceCurrentStroke(strokeIdx, Math.min(nearestIdx + 1, stroke.length));
              setStrokeProgress([...strokeProgressRef.current]);
            } else {
              isTracingRef.current = false;
            }
          } else if (currentP < stroke.length) {
            const minCheck = Math.max(0, currentP - 4);
            const maxCheck = Math.min(stroke.length - 1, currentP + 14);
            let canResume = false;
            let resumeIdx = currentP;

            for (let i = minCheck; i <= maxCheck; i++) {
              const d = Math.hypot(pt.x - stroke[i].x, pt.y - stroke[i].y);
              if (d <= tolerance * 1.6) {
                canResume = true;
                if (i >= currentP) {
                  resumeIdx = Math.max(resumeIdx, i + 1);
                }
              }
            }

            if (canResume) {
              isTracingRef.current = true;
              setIsFingerDown(true);
              setShowHint(false);
              if (resumeIdx > currentP) {
                advanceCurrentStroke(strokeIdx, resumeIdx);
                setStrokeProgress([...strokeProgressRef.current]);
              }
            } else {
              isTracingRef.current = false;
            }
          }
        },

        onPanResponderMove: (e, gestureState) => {
          if (!mountedRef.current || completed || isCelebratingRef.current) return;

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

          const tolerance = 68;

          if (!isTracingRef.current) {
            const checkEnd = Math.min(stroke.length, currentP + 12);
            let found = false;
            for (let i = Math.max(0, currentP - 3); i < checkEnd; i++) {
              const dot = stroke[i];
              if (
                Math.hypot(pt.x - dot.x, pt.y - dot.y) <= tolerance * 1.5 ||
                distToSegment(dot, lastPt, pt) <= tolerance * 1.5
              ) {
                isTracingRef.current = true;
                setIsFingerDown(true);
                setShowHint(false);
                currentP = Math.max(currentP, i);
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

          // Clean finish near the end of the stroke on fast swipes
          if (targetP >= stroke.length - 6 && stroke.length > 0) {
            const endDot = stroke[stroke.length - 1];
            if (
              Math.hypot(pt.x - endDot.x, pt.y - endDot.y) <= tolerance * 1.4 ||
              distToSegment(endDot, lastPt, pt) <= tolerance * 1.4
            ) {
              targetP = stroke.length;
            }
          }

          if (targetP > currentP) {
            advanceCurrentStroke(strokeIdx, targetP);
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
    [completed]
  );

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
          <Text style={styles.headerTitle}>🔢 Number Tracing</Text>
          <Text style={styles.headerSubtitle}>Numbers 1 to 100 • Touch & drag</Text>
        </View>

        <View style={styles.headerRightActions}>
          <TouchableOpacity
            style={styles.gridPickerButton}
            onPress={() => setShowNumberPicker(true)}
            activeOpacity={0.7}
            accessibilityLabel="Pick number from 1 to 100"
          >
            <Icon name="apps" size={24} color="#FFFFFF" />
          </TouchableOpacity>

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
      </View>
    ),
    [isSoundEnabled]
  );

  // Memoized Number Card: untouched during finger movement
  const phonicsCardElement = useMemo(
    () => (
      <TouchableOpacity
        style={styles.phonicsCard}
        onPress={() => safeSpeak(`Number ${currentNumber} is ${numberInfo.word}`)}
        activeOpacity={0.8}
      >
        <TouchableOpacity
          style={styles.phonicsLetterBadge}
          onPress={() => setShowNumberPicker(true)}
          activeOpacity={0.7}
        >
          <Text style={styles.letterBig}>{currentNumber}</Text>
          <Text style={styles.badgePickText}>1-100 ▾</Text>
        </TouchableOpacity>
        <View style={styles.phonicsInfo}>
          <Text style={styles.phonicsWordTitle}>
            Number <Text style={styles.boldLetter}>{currentNumber}</Text> is{' '}
            <Text style={styles.boldWord}>{numberInfo.word}</Text>
          </Text>
          <Text style={styles.phonicsSub}>Touch dot and draw with finger</Text>
        </View>
        <Text style={styles.phonicsEmoji}>{numberInfo.emoji}</Text>
      </TouchableOpacity>
    ),
    [currentNumber, numberInfo]
  );

  // Memoized Tools Bar: 16 color buttons and thickness slider bypass re-renders during tracing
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
          <Text style={styles.progressLabel}>Numbers Learning (1 to 100)</Text>
          <TouchableOpacity onPress={() => setShowNumberPicker(true)} activeOpacity={0.7}>
            <Text style={styles.progressValue}>
              {currentIndex + 1} of {NUMBERS.length} ▾
            </Text>
          </TouchableOpacity>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${currentNumberProgress}%` }]} />
        </View>
      </View>
    ),
    [currentIndex, currentNumberProgress]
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

      {/* 2. KID NUMBER PHONICS CARD (MEMOIZED) */}
      {phonicsCardElement}

      {/* 3. TOOLBAR: COLOR BLOBS & THICKNESS (MEMOIZED) */}
      {toolsBarElement}

      {/* 4. HIGH-PERFORMANCE MEMOIZED CANVAS (INSTANT O(1) PATH LOOKUP) */}
      <TracingCanvas
        canvasViewRef={canvasViewRef}
        onLayout={handleCanvasLayout}
        panHandlers={panResponder.panHandlers}
        isFingerDown={isFingerDown}
        completed={completed}
        currentNumber={currentNumber}
        currentStrokes={currentStrokes}
        strokeProgress={strokeProgress}
        activeStrokeIndex={activeStrokeIndex}
        strokeColors={strokeColors}
        strokeWidths={strokeWidths}
        selectedColor={selectedColor}
        lineWidth={lineWidth}
        currentTargetDot={currentTargetDot}
        showHint={showHint}
        showGoodToast={showGoodToast}
        showCelebration={showCelebration}
        bounceAnim={bounceAnim}
        strokePathLookup={strokePathLookup}
      />

      {/* 5. FOOTER CONTROLS (MEMOIZED) */}
      {footerElement}

      {/* 6. PROGRESS BAR (MEMOIZED) */}
      {progressBarElement}

      {/* 7. NUMBER PICKER MODAL (Rendered only when visible for performance) */}
      {showNumberPicker && (
        <Modal
          visible={showNumberPicker}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setShowNumberPicker(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalCard}>
              <View style={styles.modalHeader}>
                <View style={styles.modalTitleBox}>
                  <Text style={styles.modalTitleEmoji}>🔢</Text>
                  <View>
                    <Text style={styles.modalTitleText}>Pick a Number (1 - 100)</Text>
                    <Text style={styles.modalSubtitleText}>Tap any number to trace</Text>
                  </View>
                </View>
                <TouchableOpacity
                  style={styles.modalCloseBtn}
                  onPress={() => setShowNumberPicker(false)}
                  activeOpacity={0.7}
                >
                  <Icon name="close" size={24} color="#64748B" />
                </TouchableOpacity>
              </View>

              <ScrollView
                contentContainerStyle={styles.numberGrid}
                showsVerticalScrollIndicator={true}
                keyboardShouldPersistTaps="handled"
                nestedScrollEnabled={true}
                removeClippedSubviews={false}
              >
                {NUMBERS.map((numStr, idx) => {
                  const isSelected = idx === currentIndex;
                  const info = NUMBER_DATA[numStr] || { word: numStr, emoji: '⭐' };
                  return (
                    <TouchableOpacity
                      key={`pick-${numStr}`}
                      style={[
                        styles.numberGridBtn,
                        isSelected && styles.numberGridBtnSelected,
                      ]}
                      onPress={() => handleSelectNumber(idx)}
                      activeOpacity={0.7}
                    >
                      <Text
                        style={[
                          styles.numberGridText,
                          isSelected && styles.numberGridTextSelected,
                        ]}
                      >
                        {numStr}
                      </Text>
                      <Text style={styles.numberGridEmoji}>{info.emoji}</Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          </View>
        </Modal>
      )}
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
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  gridPickerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center',
    alignItems: 'center',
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
  badgePickText: {
    fontSize: 9,
    fontWeight: 'bold',
    color: THEME_COLOR,
    marginTop: -2,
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
    width: 64,
    height: 56,
    borderRadius: 20,
    backgroundColor: '#F1ECFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  letterBig: {
    fontSize: 30,
    fontWeight: 'bold',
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
  goodToastBubble: {
    position: 'absolute',
    top: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 24,
    backgroundColor: '#10B981',
    elevation: 8,
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    zIndex: 15,
  },
  goodToastEmoji: {
    fontSize: 20,
  },
  goodToastText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
    letterSpacing: 0.3,
  },
  celebrateOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 25,
    padding: 16,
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
  btnRestart: {
    backgroundColor: '#8B5CF6',
    elevation: 4,
    shadowColor: '#8B5CF6',
    shadowOpacity: 0.35,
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalCard: {
    width: '100%',
    maxWidth: 440,
    maxHeight: '80%',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 16,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
  },
  modalTitleBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  modalTitleEmoji: {
    fontSize: 26,
  },
  modalTitleText: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#1E293B',
  },
  modalSubtitleText: {
    fontSize: 12,
    color: '#64748B',
  },
  modalCloseBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  numberGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingVertical: 12,
    gap: 8,
  },
  numberGridBtn: {
    width: '18%',
    aspectRatio: 1,
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 1,
  },
  numberGridBtnSelected: {
    backgroundColor: '#F1ECFF',
    borderColor: THEME_COLOR,
    borderWidth: 2.5,
    transform: [{ scale: 1.05 }],
  },
  numberGridText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#334155',
  },
  numberGridTextSelected: {
    color: THEME_COLOR,
  },
  numberGridEmoji: {
    fontSize: 10,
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

export default NumbersTracing;
