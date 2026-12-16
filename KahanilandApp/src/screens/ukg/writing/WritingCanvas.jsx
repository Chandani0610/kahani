// src/screens/ukg/writing/WritingCanvas.jsx
import React, {
  useState,
  useRef,
  useEffect,
  useMemo,
  useCallback,
  forwardRef,
  useImperativeHandle,
} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  PanResponder,
  Vibration,
} from 'react-native';
import Svg, {
  Path,
  Line,
  Text as SvgText,
  G,
  Rect,
  Defs,
  ClipPath,
} from 'react-native-svg';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import SoundHelper from '../../../utils/SoundHelper';
import { AnimatedPressable } from '../../../components/AnimatedUI';

// ==========================================
// SINGLE PENCIL CONFIGURATION (ONE COLOR & ONE SIZE)
// ==========================================
export const PENCIL_COLOR = '#1E293B'; // Classic Graphite Dark Lead (Only 1 color)
export const PENCIL_WIDTH_CLIPPED = 32; // Bold pencil lead width to fill larger letters comfortably
export const PENCIL_WIDTH_NORMAL = 6;
export const ERASER_COLOR = '#E2E8F0'; // Matches bold stencil background
export const ERASER_WIDTH = 36;

export const PENCIL_TOOLS = [
  { id: 'lead', name: 'Pencil', color: PENCIL_COLOR, label: '✏️ Pencil', desc: 'Graphite' },
  { id: 'eraser', name: 'Rubber', color: ERASER_COLOR, isEraser: true, label: '🧽 Rubber', desc: 'Eraser' },
];

export const PENCIL_LEAD_SIZES = [
  { id: 'standard', label: 'Pencil Lead', widthNormal: PENCIL_WIDTH_NORMAL, widthClipped: PENCIL_WIDTH_CLIPPED },
];

// Smooth Quadratic Bezier Path Generator for fine pencil strokes
const createSmoothPath = (points) => {
  if (!points || !Array.isArray(points) || points.length === 0) return '';
  if (points.length === 1) {
    const pt = points[0];
    if (!pt || typeof pt.x !== 'number' || typeof pt.y !== 'number') return '';
    return `M ${pt.x} ${pt.y} L ${pt.x + 0.1} ${pt.y + 0.1}`;
  }
  if (points.length === 2) {
    const p0 = points[0];
    const p1 = points[1];
    if (!p0 || !p1) return '';
    return `M ${p0.x} ${p0.y} L ${p1.x} ${p1.y}`;
  }

  let path = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    if (!p0 || !p1) continue;
    const midX = (p0.x + p1.x) / 2;
    const midY = (p0.y + p1.y) / 2;
    path += ` Q ${p0.x} ${p0.y} ${midX} ${midY}`;
  }
  const last = points[points.length - 1];
  if (last) {
    path += ` L ${last.x} ${last.y}`;
  }
  return path;
};

// Split sentences or long words into lines if needed
const formatGuideLines = (rawText) => {
  const text = String(rawText || '').trim();
  if (!text) return [];

  if (text.includes('\n')) {
    return text.split('\n').map(s => s.trim()).filter(Boolean);
  }

  if (text.length <= 13) {
    return [text];
  }

  const words = text.split(' ');
  if (words.length <= 1) return [text];

  const mid = Math.ceil(words.length / 2);
  const line1 = words.slice(0, mid).join(' ');
  const line2 = words.slice(mid).join(' ');
  return [line1, line2];
};

const WritingCanvas = forwardRef(
  (
    {
      guideText = '',
      showFourLines = false,
      canvasHeight = 220,
      initialToolId = 'lead',
      clipToText = true,
      onStrokesChange,
      containerStyle,
      showControls = true,
    },
    ref
  ) => {
    const [canvasWidth, setCanvasWidth] = useState(350);
    const [strokes, setStrokes] = useState([]);
    const [currentStroke, setCurrentStroke] = useState(null);
    const [activeToolId, setActiveToolId] = useState(initialToolId); // 'lead' | 'eraser'

    // Dynamic unique ClipPath ID per word to avoid SVG caching/bleed
    const clipId = useMemo(
      () => 'pencilClip_' + Math.random().toString(36).substring(2, 9),
      [guideText]
    );

    const canvasWidthRef = useRef(canvasWidth);
    const canvasHeightRef = useRef(canvasHeight);
    const activeToolRef = useRef(
      PENCIL_TOOLS.find(t => t.id === activeToolId) || PENCIL_TOOLS[0]
    );
    const clipToTextRef = useRef(clipToText && Boolean(guideText));
    const currentStrokeRef = useRef(null);
    const rafIdRef = useRef(null);
    const mountedRef = useRef(true);

    useEffect(() => {
      canvasWidthRef.current = canvasWidth;
    }, [canvasWidth]);

    useEffect(() => {
      canvasHeightRef.current = canvasHeight;
    }, [canvasHeight]);

    useEffect(() => {
      clipToTextRef.current = clipToText && Boolean(guideText);
    }, [clipToText, guideText]);

    useEffect(() => {
      const tool = PENCIL_TOOLS.find(t => t.id === activeToolId) || PENCIL_TOOLS[0];
      activeToolRef.current = tool;
    }, [activeToolId]);

    useEffect(() => {
      mountedRef.current = true;
      return () => {
        mountedRef.current = false;
        if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
      };
    }, []);

    // Safe onStrokesChange notification in effect (avoids setState during render)
    const onStrokesChangeRef = useRef(onStrokesChange);
    useEffect(() => {
      onStrokesChangeRef.current = onStrokesChange;
    }, [onStrokesChange]);

    useEffect(() => {
      if (onStrokesChangeRef.current) {
        onStrokesChangeRef.current(strokes.length);
      }
    }, [strokes.length]);

    // Clear pencil strokes when word changes
    useEffect(() => {
      setStrokes([]);
      setCurrentStroke(null);
      currentStrokeRef.current = null;
    }, [guideText]);

    const handleClear = useCallback(() => {
      Vibration.vibrate(8);
      setStrokes([]);
      setCurrentStroke(null);
      currentStrokeRef.current = null;
      SoundHelper.speak('Page erased! Write again with your pencil!');
    }, []);

    const handleUndo = useCallback(() => {
      Vibration.vibrate(8);
      setStrokes(prev => prev.slice(0, -1));
    }, []);

    useImperativeHandle(ref, () => ({
      clear: handleClear,
      undo: handleUndo,
      getStrokesCount: () => strokes.length,
    }), [handleClear, handleUndo, strokes.length]);

    const clampCoord = (x, y) => {
      const margin = 2;
      const w = canvasWidthRef.current;
      const h = canvasHeightRef.current;
      return {
        x: Math.max(margin, Math.min(w - margin, x)),
        y: Math.max(margin, Math.min(h - margin, y)),
      };
    };

    // PanResponder for smooth pencil strokes
    const panResponder = useMemo(
      () =>
        PanResponder.create({
          onStartShouldSetPanResponder: () => true,
          onMoveShouldSetPanResponder: () => true,
          onStartShouldSetPanResponderCapture: () => true,
          onMoveShouldSetPanResponderCapture: () => true,

          onPanResponderGrant: evt => {
            const { locationX, locationY } = evt.nativeEvent;
            if (typeof locationX !== 'number' || typeof locationY !== 'number') return;
            const w = canvasWidthRef.current;
            const h = canvasHeightRef.current;
            if (locationX < 0 || locationY < 0 || locationX > w || locationY > h) return;

            const pt = clampCoord(locationX, locationY);
            const tool = activeToolRef.current;
            const isClipped = clipToTextRef.current;

            // Single fixed stroke width (comfortable lead that cleanly covers the letter stem)
            const strokeWidth = tool.isEraser
              ? (isClipped ? ERASER_WIDTH : 22)
              : (isClipped ? PENCIL_WIDTH_CLIPPED : PENCIL_WIDTH_NORMAL);

            const stroke = {
              color: tool.color,
              width: strokeWidth,
              isEraser: !!tool.isEraser,
              points: [pt],
            };
            currentStrokeRef.current = stroke;
            setCurrentStroke(stroke);
          },

          onPanResponderMove: evt => {
            if (!currentStrokeRef.current) return;
            const { locationX, locationY } = evt.nativeEvent;
            if (typeof locationX !== 'number' || typeof locationY !== 'number') return;

            const pt = clampCoord(locationX, locationY);
            const pts = currentStrokeRef.current.points;
            const last = pts[pts.length - 1];
            if (last && Math.hypot(pt.x - last.x, pt.y - last.y) < 1.5) {
              return;
            }
            pts.push(pt);

            if (!rafIdRef.current) {
              rafIdRef.current = requestAnimationFrame(() => {
                rafIdRef.current = null;
                if (mountedRef.current && currentStrokeRef.current) {
                  setCurrentStroke({ ...currentStrokeRef.current });
                }
              });
            }
          },

          onPanResponderRelease: () => {
            if (rafIdRef.current) {
              cancelAnimationFrame(rafIdRef.current);
              rafIdRef.current = null;
            }
            if (currentStrokeRef.current && currentStrokeRef.current.points.length > 0) {
              const finishedStroke = { ...currentStrokeRef.current };
              setStrokes(prev => [...prev, finishedStroke]);
            }
            currentStrokeRef.current = null;
            setCurrentStroke(null);
          },

          onPanResponderTerminate: () => {
            if (rafIdRef.current) {
              cancelAnimationFrame(rafIdRef.current);
              rafIdRef.current = null;
            }
            currentStrokeRef.current = null;
            setCurrentStroke(null);
          },
        }),
      []
    );

    // Compute lines for single vs multiline guide text
    const guideLines = useMemo(() => formatGuideLines(guideText), [guideText]);
    const isMultiLine = guideLines.length > 1;

    // Ruling geometry (Clean soft slate lines, NO RED LINES)
    const rulingData = useMemo(() => {
      const h = canvasHeight;
      if (!isMultiLine) {
        const setH = Math.min(h * 0.50, 115);
        const gap = setH / 3;
        const line1 = h * 0.5 - gap * 1.5;
        const line2 = line1 + gap;
        const line3 = line1 + gap * 2;
        const line4 = line1 + gap * 3;

        return {
          sets: [
            { line1, line2, line3, line4, baselineY: line3 - 3 },
          ],
        };
      } else {
        const setH = Math.min(h * 0.32, 70);
        const gap = setH / 3;
        const s1Line1 = h * 0.22 - gap * 1.5;
        const s1Line2 = s1Line1 + gap;
        const s1Line3 = s1Line1 + gap * 2;
        const s1Line4 = s1Line1 + gap * 3;

        const s2Line1 = h * 0.68 - gap * 1.5;
        const s2Line2 = s2Line1 + gap;
        const s2Line3 = s2Line1 + gap * 2;
        const s2Line4 = s2Line1 + gap * 3;

        return {
          sets: [
            { line1: s1Line1, line2: s1Line2, line3: s1Line3, line4: s1Line4, baselineY: s1Line3 - 2 },
            { line1: s2Line1, line2: s2Line2, line3: s2Line3, line4: s2Line4, baselineY: s2Line3 - 2 },
          ],
        };
      }
    }, [canvasHeight, isMultiLine]);

    // BOLD and UNIFORM Guide Font Size (Enlarged for prominent tracing)
    const guideFontSize = useMemo(() => {
      if (isMultiLine) return Math.min(canvasHeight * 0.20, 42);
      const text = String(guideText || '').trim();
      const len = text.length;
      if (len <= 0) return 68;
      // Increased bold size 68px (up from 52px) for standard words (Apple, Ball, One, Cat)
      const maxAvailableW = (canvasWidth > 0 ? canvasWidth : 350) * 0.90;
      const estimatedW = len * 39;
      if (estimatedW > maxAvailableW) {
        return Math.max(34, Math.round((maxAvailableW / len) * 1.55));
      }
      return 68;
    }, [guideText, canvasHeight, canvasWidth, isMultiLine]);

    const isClipActive = clipToText && Boolean(guideText);

    return (
      <View style={[styles.wrapper, containerStyle]}>
        {/* CLEAN WHITE NOTEBOOK SLATE */}
        <View
          style={[styles.notebookPage, { height: canvasHeight }]}
          onLayout={e => {
            const w = Math.round(e.nativeEvent.layout.width);
            if (w > 0 && w !== canvasWidth) {
              setCanvasWidth(w);
            }
          }}
          {...panResponder.panHandlers}
        >
          <Svg
            width={canvasWidth}
            height={canvasHeight}
            style={StyleSheet.absoluteFillObject}
          >
            {/* Real Clean Paper Background */}
            <Rect
              x="0"
              y="0"
              width={canvasWidth}
              height={canvasHeight}
              fill="#FFFFFF"
              rx="18"
            />

            {/* SVG ClipPath: Strictly limits drawing so pencil ONLY writes inside the bold letters */}
            <Defs>
              {isClipActive && (
                <ClipPath id={clipId}>
                  {guideLines.map((lineText, idx) => {
                    const textY = isMultiLine
                      ? (idx === 0 ? canvasHeight * 0.32 : canvasHeight * 0.68)
                      : canvasHeight * 0.5;
                    const letterSpacing = isMultiLine ? 2 : (lineText.length <= 4 ? 6 : 4);

                    return (
                      <SvgText
                        key={`clip-line-${idx}`}
                        x={canvasWidth * 0.5}
                        y={textY}
                        textAnchor="middle"
                        alignmentBaseline="central"
                        fontSize={guideFontSize}
                        fontWeight="bold"
                        fontFamily="sans-serif"
                        letterSpacing={letterSpacing}
                      >
                        {lineText}
                      </SvgText>
                    );
                  })}
                </ClipPath>
              )}
            </Defs>

            {/* School Ruling: Clean soft slate lines if requested, ZERO RED LINES */}
            {showFourLines && (
              <G>
                {rulingData.sets.map((set, idx) => (
                  <G key={`ruling-set-${idx}`}>
                    <Line
                      x1="12"
                      y1={set.line1}
                      x2={canvasWidth - 12}
                      y2={set.line1}
                      stroke="#CBD5E1"
                      strokeWidth="1.2"
                    />
                    <Line
                      x1="12"
                      y1={set.line2}
                      x2={canvasWidth - 12}
                      y2={set.line2}
                      stroke="#CBD5E1"
                      strokeWidth="1.0"
                      strokeDasharray="4, 4"
                    />
                    <Line
                      x1="12"
                      y1={set.line3}
                      x2={canvasWidth - 12}
                      y2={set.line3}
                      stroke="#94A3B8"
                      strokeWidth="1.2"
                    />
                    <Line
                      x1="12"
                      y1={set.line4}
                      x2={canvasWidth - 12}
                      y2={set.line4}
                      stroke="#CBD5E1"
                      strokeWidth="1.2"
                    />
                  </G>
                ))}
              </G>
            )}

            {/* FULL WORD BOLD TRACING GUIDE STENCIL (ONE UNIFORM BOLD COLOR & SIZE) */}
            {Boolean(guideText) &&
              guideLines.map((lineText, idx) => {
                const textY = isMultiLine
                  ? (idx === 0 ? canvasHeight * 0.32 : canvasHeight * 0.68)
                  : canvasHeight * 0.5;
                const letterSpacing = isMultiLine ? 2 : (lineText.length <= 4 ? 6 : 4);

                return (
                  <G key={`guide-stencil-${idx}`}>
                    {/* Solid Bold Letter Template Ready for Tracing */}
                    <SvgText
                      x={canvasWidth * 0.5}
                      y={textY}
                      textAnchor="middle"
                      alignmentBaseline="central"
                      fontSize={guideFontSize}
                      fontWeight="bold"
                      fontFamily="sans-serif"
                      fill="#E2E8F0"
                      stroke="#94A3B8"
                      strokeWidth={2.5}
                      letterSpacing={letterSpacing}
                    >
                      {lineText}
                    </SvgText>
                  </G>
                );
              })}

            {/* PENCIL STROKES: STRICTLY CLIPPED TO ONLY THE LETTERS (NEVER BLEEDS OUTSIDE) */}
            <G clipPath={isClipActive ? `url(#${clipId})` : undefined}>
              {/* Completed Pencil Strokes */}
              {strokes.map((stroke, index) => {
                const d = createSmoothPath(stroke.points);
                if (!d) return null;
                return (
                  <Path
                    key={`stroke-${index}`}
                    d={d}
                    stroke={stroke.color}
                    strokeWidth={stroke.width}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                  />
                );
              })}

              {/* Active Drawing Stroke */}
              {currentStroke && (
                <Path
                  d={createSmoothPath(currentStroke.points)}
                  stroke={currentStroke.color}
                  strokeWidth={currentStroke.width}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              )}
            </G>
          </Svg>

          {/* Slate Top Badge */}
          <View style={styles.copybookHeaderRow} pointerEvents="none">
            <View style={styles.pencilBadge}>
              <MaterialIcons name="edit" size={12} color="#334155" />
              <Text style={styles.pencilBadgeText}>✏️ Pencil Writing Slate</Text>
            </View>
            <Text style={styles.pencilLeadText}>
              Pencil • {strokes.length} strokes
            </Text>
          </View>
        </View>

        {/* PENCIL TOOLBAR (ONE COLOR & ONE SIZE) */}
        {showControls && (
          <View style={styles.controlsArea}>
            <View style={styles.singlePencilBar}>
              {/* Pencil Tool (Only One Color: Dark Graphite Lead) */}
              <AnimatedPressable
                style={[
                  styles.toolItemBtn,
                  activeToolId === 'lead' && styles.toolItemBtnActive,
                ]}
                onPress={() => {
                  Vibration.vibrate(6);
                  setActiveToolId('lead');
                }}
                activeOpacity={0.85}
                scaleTo={0.93}
              >
                <MaterialIcons
                  name="edit"
                  size={17}
                  color={activeToolId === 'lead' ? '#FFFFFF' : '#334155'}
                />
                <Text
                  style={[
                    styles.toolItemText,
                    activeToolId === 'lead' && styles.toolItemTextActive,
                  ]}
                >
                  ✏️ Pencil
                </Text>
              </AnimatedPressable>

              {/* Rubber / Eraser (Cleanly restores bold stencil) */}
              <AnimatedPressable
                style={[
                  styles.toolItemBtn,
                  activeToolId === 'eraser' && styles.toolItemBtnActive,
                ]}
                onPress={() => {
                  Vibration.vibrate(6);
                  setActiveToolId('eraser');
                  SoundHelper.speak('Rubber eraser! Rub over mistakes to erase!');
                }}
                activeOpacity={0.85}
                scaleTo={0.93}
              >
                <MaterialIcons
                  name="auto-fix-normal"
                  size={17}
                  color={activeToolId === 'eraser' ? '#FFFFFF' : '#475569'}
                />
                <Text
                  style={[
                    styles.toolItemText,
                    activeToolId === 'eraser' && styles.toolItemTextActive,
                  ]}
                >
                  🧽 Rubber
                </Text>
              </AnimatedPressable>

              {/* Undo Last Stroke */}
              <AnimatedPressable
                style={[
                  styles.toolItemBtn,
                  styles.toolActionBtn,
                  strokes.length === 0 && styles.btnDisabled,
                ]}
                onPress={handleUndo}
                disabled={strokes.length === 0}
                activeOpacity={0.85}
                scaleTo={0.93}
              >
                <MaterialIcons
                  name="undo"
                  size={17}
                  color={strokes.length === 0 ? '#94A3B8' : '#334155'}
                />
                <Text
                  style={[
                    styles.toolActionText,
                    strokes.length === 0 && styles.textDisabled,
                  ]}
                >
                  Undo
                </Text>
              </AnimatedPressable>

              {/* Clear Entire Page */}
              <AnimatedPressable
                style={[
                  styles.toolItemBtn,
                  styles.toolActionBtn,
                  styles.clearBtn,
                  strokes.length === 0 && styles.btnDisabled,
                ]}
                onPress={handleClear}
                disabled={strokes.length === 0}
                activeOpacity={0.85}
                scaleTo={0.93}
              >
                <MaterialIcons
                  name="delete-outline"
                  size={17}
                  color={strokes.length === 0 ? '#94A3B8' : '#DC2626'}
                />
                <Text
                  style={[
                    styles.toolActionText,
                    { color: strokes.length === 0 ? '#94A3B8' : '#DC2626' },
                  ]}
                >
                  Clear
                </Text>
              </AnimatedPressable>
            </View>
          </View>
        )}
      </View>
    );
  }
);

export default WritingCanvas;

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  notebookPage: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
    position: 'relative',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
  },
  copybookHeaderRow: {
    position: 'absolute',
    top: 8,
    left: 10,
    right: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pencilBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(241, 245, 249, 0.92)',
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  pencilBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#334155',
  },
  pencilLeadText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#64748B',
    backgroundColor: 'rgba(255,255,255,0.92)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  controlsArea: {
    marginTop: 8,
    width: '100%',
  },
  singlePencilBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    padding: 4,
    gap: 6,
  },
  toolItemBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 5,
  },
  toolItemBtnActive: {
    backgroundColor: '#1E293B',
    borderColor: '#1E293B',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.18,
    shadowRadius: 2,
  },
  toolItemText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#334155',
  },
  toolItemTextActive: {
    color: '#FFFFFF',
  },
  toolActionBtn: {
    backgroundColor: '#FFFFFF',
  },
  clearBtn: {
    borderColor: '#FECDD3',
    backgroundColor: '#FFF5F5',
  },
  btnDisabled: {
    opacity: 0.45,
  },
  toolActionText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#334155',
  },
  textDisabled: {
    color: '#94A3B8',
  },
});
