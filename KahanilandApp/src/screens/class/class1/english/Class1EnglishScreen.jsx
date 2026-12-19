import SubjectHeaderDoneButton from '../../../../components/SubjectHeaderDoneButton';
import ModernNurseryHeader from '../../../../components/ModernNurseryHeader';
import MascotFooterBanner from '../../../../components/MascotFooterBanner';
import SubjectProgressBanner from '../../../../components/SubjectProgressBanner';
import TopicUnlockBar from '../../../../components/TopicUnlockBar';
import { AnimatedPressable, FadeSlideIn } from '../../../../components/AnimatedUI';
import React, { memo, useState, useCallback, useMemo, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  StatusBar,
  Vibration,
  BackHandler,
  Animated,
  PanResponder,
  KeyboardAvoidingView,
  Platform,
  useWindowDimensions,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useScreenInsets } from '../../../../hooks/useScreenInsets';
import { moderateScale } from '../../../../utils/responsive';
import safeStorage from '../../../../utils/storage';
import classProgressService from '../../../../services/classProgressService';
import SoundHelper from '../../../../utils/SoundHelper';
import { CuteAppleIllustration } from '../../../common/AlphabetLearningScreen';
import { ALPHABET_BY_LETTER } from '../../../../data/alphabetData';

const SAVED_WORDS_STORAGE_KEY = '@kahaniland_class1_english_saved_words';

// Exact pastel card themes matching Nursery Alphabet Learning Page
const NURSERY_PASTEL_THEMES = [
  { gradient: ['#FFFFFF', '#FFE8EE'], accent: '#DC2626', pillBg: '#FEE2E2', border: '#FDA4AF', shadow: '#FB7185' },
  { gradient: ['#FFFFFF', '#E8F2FF'], accent: '#1D4ED8', pillBg: '#DBEAFE', border: '#93C5FD', shadow: '#60A5FA' },
  { gradient: ['#FFFFFF', '#E6FAEE'], accent: '#15803D', pillBg: '#DCFCE7', border: '#86EFAC', shadow: '#4ADE80' },
  { gradient: ['#FFFFFF', '#FFF0E0'], accent: '#EA580C', pillBg: '#FFEDD5', border: '#FDBA74', shadow: '#FB923C' },
  { gradient: ['#FFFFFF', '#F3E8FF'], accent: '#7C3AED', pillBg: '#F3E8FF', border: '#D8B4FE', shadow: '#A78BFA' },
];

const CLASS1_ALPHABET_DATA = [
  { letter: 'A', phonics: 'A for Apple', emoji: '🍎', sample: 'Apple' },
  { letter: 'B', phonics: 'B for Ball', emoji: '⚽', sample: 'Ball' },
  { letter: 'C', phonics: 'C for Cat', emoji: '🐱', sample: 'Cat' },
  { letter: 'D', phonics: 'D for Dog', emoji: '🐶', sample: 'Dog' },
  { letter: 'E', phonics: 'E for Elephant', emoji: '🐘', sample: 'Elephant' },
  { letter: 'F', phonics: 'F for Fish', emoji: '🐟', sample: 'Fish' },
  { letter: 'G', phonics: 'G for Grapes', emoji: '🍇', sample: 'Grapes' },
  { letter: 'H', phonics: 'H for Hat', emoji: '🎩', sample: 'Hat' },
  { letter: 'I', phonics: 'I for Ice Cream', emoji: '🍦', sample: 'Ice cream' },
  { letter: 'J', phonics: 'J for Jug', emoji: '🫖', sample: 'Jug' },
  { letter: 'K', phonics: 'K for Kite', emoji: '🪁', sample: 'Kite' },
  { letter: 'L', phonics: 'L for Lion', emoji: '🦁', sample: 'Lion' },
  { letter: 'M', phonics: 'M for Mango', emoji: '🥭', sample: 'Mango' },
  { letter: 'N', phonics: 'N for Nest', emoji: '🪺', sample: 'Nest' },
  { letter: 'O', phonics: 'O for Orange', emoji: '🍊', sample: 'Orange' },
  { letter: 'P', phonics: 'P for Pencil', emoji: '✏️', sample: 'Pencil' },
  { letter: 'Q', phonics: 'Q for Queen', emoji: '👑', sample: 'Queen' },
  { letter: 'R', phonics: 'R for Rainbow', emoji: '🌈', sample: 'Rainbow' },
  { letter: 'S', phonics: 'S for Sun', emoji: '☀️', sample: 'Sun' },
  { letter: 'T', phonics: 'T for Tree', emoji: '🌳', sample: 'Tree' },
  { letter: 'U', phonics: 'U for Umbrella', emoji: '☂️', sample: 'Umbrella' },
  { letter: 'V', phonics: 'V for Van', emoji: '🚐', sample: 'Van' },
  { letter: 'W', phonics: 'W for Watch', emoji: '⌚', sample: 'Watch' },
  { letter: 'X', phonics: 'X for Xylophone', emoji: '🎵', sample: 'Xylophone' },
  { letter: 'Y', phonics: 'Y for Yacht', emoji: '⛵', sample: 'Yacht' },
  { letter: 'Z', phonics: 'Z for Zebra', emoji: '🦓', sample: 'Zebra' },
];

const VOWELS_SET = new Set(['A', 'E', 'I', 'O', 'U']);

const CVC_RHYMING_FAMILIES = [
  { family: '-at', words: ['Cat', 'Bat', 'Hat', 'Mat'], emoji: '🐱', color: '#FF6B6B' },
  { family: '-an', words: ['Fan', 'Man', 'Van', 'Pan'], emoji: '🚐', color: '#0EA5E9' },
  { family: '-ig', words: ['Big', 'Dig', 'Pig', 'Wig'], emoji: '🐷', color: '#EC4899' },
  { family: '-un', words: ['Sun', 'Bun', 'Fun', 'Run'], emoji: '☀️', color: '#F59E0B' },
];

const CLASS1_SIGHT_WORDS = [
  'the', 'and', 'is', 'are', 'this', 'that', 'have', 'with', 'here', 'come', 'look', 'play',
];

const MISSING_LETTER_PUZZLES = [
  { pattern: 'A _ P L E', answer: 'P', options: ['P', 'B', 'T'], full: 'APPLE', emoji: '🍎' },
  { pattern: 'B _ L L', answer: 'A', options: ['E', 'A', 'O'], full: 'BALL', emoji: '⚽' },
  { pattern: 'F I _ H', answer: 'S', options: ['C', 'S', 'Z'], full: 'FISH', emoji: '🐟' },
  { pattern: 'T R _ E', answer: 'E', options: ['A', 'I', 'E'], full: 'TREE', emoji: '🌳' },
];

const ARTICLE_EXERCISES = [
  { word: 'apple', emoji: '🍎', answer: 'an', reason: 'Starts with vowel sound "a"' },
  { word: 'ball', emoji: '⚽', answer: 'a', reason: 'Starts with consonant sound "b"' },
  { word: 'umbrella', emoji: '☂️', answer: 'an', reason: 'Starts with vowel sound "u"' },
  { word: 'sun', emoji: '☀️', answer: 'the', reason: 'There is only one Sun' },
];

const GRAMMAR_CONCEPT_CARDS = [
  { title: 'Naming Words (Nouns)', emoji: '🏷️', desc: 'Names of people, places, animals, or things.', examples: 'Boy, School, Dog, Book', color: '#0EA5E9' },
  { title: 'Action Words (Verbs)', emoji: '🏃', desc: 'Words that show an action we do.', examples: 'Run, Jump, Read, Sing', color: '#10B981' },
  { title: 'Singular & Plural', emoji: '🍎🍏', desc: 'One = Singular, Many = Plural (+s / +es).', examples: 'Cat → Cats, Box → Boxes', color: '#F59E0B' },
];

/**
 * Memoized Nursery-reference Alphabet Card so drawing or modal updates never re-render the 26-card grid.
 */
const NurseryAlphabetCard = memo(({
  item,
  index,
  isSelected,
  isLowerCase,
  cardWidth,
  cardHeight,
  illustrationSize,
  speakerBtnSize,
  onPress,
  onSpeak,
}) => {
  const themeIndex = (item.letter.charCodeAt(0) - 65) % NURSERY_PASTEL_THEMES.length;
  const pastel = NURSERY_PASTEL_THEMES[Math.max(0, themeIndex)];
  const rich = ALPHABET_BY_LETTER[item.letter];
  const wordStr = String(item.sample || '');
  const wordFirstChar = wordStr.slice(0, 1);
  const wordRest = wordStr.slice(1);
  const displayLetter = isLowerCase
    ? item.letter.toLowerCase()
    : `${item.letter}${item.letter.toLowerCase()}`;

  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel={`${item.letter} for ${item.sample}`}
      activeOpacity={0.85}
      onPress={() => onPress(item, index)}
      style={[styles.nurseryCardAnimWrapper, { width: cardWidth, height: cardHeight }]}
    >
      <View style={[styles.nurseryCardOuter, { shadowColor: pastel.shadow }]}>
        <LinearGradient
          colors={pastel.gradient}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={[
            styles.nurseryCardFace,
            {
              borderColor: isSelected ? '#7C3AED' : pastel.border,
              borderWidth: isSelected ? 2 : 1.5,
            },
          ]}
        >
          <View style={styles.nurseryCardTopRow}>
            <Text
              style={[
                styles.nurseryLetterText,
                {
                  fontSize: Math.round(cardWidth * 0.23),
                  lineHeight: Math.round(cardWidth * 0.26),
                  color: pastel.accent,
                },
              ]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.75}
            >
              {displayLetter}
            </Text>

            <TouchableOpacity
              onPress={() => onSpeak(item)}
              activeOpacity={0.75}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityLabel={`Speak ${item.letter}`}
              style={[
                styles.nurserySpeakerBadge,
                {
                  width: speakerBtnSize,
                  height: speakerBtnSize,
                  borderRadius: speakerBtnSize / 2,
                },
              ]}
            >
              <Icon
                name="volume-up"
                size={Math.max(11, Math.round(speakerBtnSize * 0.58))}
                color="#FFFFFF"
              />
            </TouchableOpacity>
          </View>

          <View style={styles.nurseryCenterShowcase}>
            {item.letter === 'A' ? (
              <CuteAppleIllustration size={illustrationSize} />
            ) : (
              <Text
                style={{
                  fontSize: Math.round(illustrationSize * 0.88),
                  lineHeight: Math.round(illustrationSize * 1.02),
                  textAlign: 'center',
                }}
              >
                {item.emoji}
              </Text>
            )}
          </View>

          <View style={styles.nurseryCardBottomPanel}>
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.72}
              style={[
                styles.nurseryWordText,
                { fontSize: Math.max(11, Math.round(cardWidth * 0.125)) },
              ]}
            >
              <Text style={{ color: pastel.accent }}>{wordFirstChar}</Text>
              <Text style={{ color: '#1E293B' }}>{wordRest}</Text>
            </Text>
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.72}
              style={[
                styles.nurseryHindiText,
                { fontSize: Math.max(9.5, Math.round(cardWidth * 0.095)) },
              ]}
            >
              {rich?.hindiWord || rich?.hindiRoman || ''}
            </Text>
          </View>
        </LinearGradient>
      </View>
    </TouchableOpacity>
  );
});

/**
 * Self-contained interactive SVG + PanResponder writing canvas.
 * Isolates stroke state locally so 60fps drawing never re-renders the parent screen or modal header.
 */
const AlphabetWordCanvas = memo(({ word, accentColor = '#7C3AED', resetKey, canvasHeight = 146 }) => {
  const [strokes, setStrokes] = useState([]);
  const [currentPath, setCurrentPath] = useState('');
  const currentPathRef = useRef('');
  const lastPointRef = useRef(null);

  useEffect(() => {
    currentPathRef.current = '';
    lastPointRef.current = null;
    setStrokes([]);
    setCurrentPath('');
  }, [word, resetKey]);

  const commitActiveStroke = useCallback(() => {
    if (currentPathRef.current) {
      const finished = currentPathRef.current;
      setStrokes((prev) => [...prev, finished]);
      currentPathRef.current = '';
      lastPointRef.current = null;
      setCurrentPath('');
    }
  }, []);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: (evt) => {
          const { locationX, locationY } = evt.nativeEvent;
          lastPointRef.current = { x: locationX, y: locationY };
          const startPath = `M ${locationX.toFixed(1)} ${locationY.toFixed(1)}`;
          currentPathRef.current = startPath;
          setCurrentPath(startPath);
        },
        onPanResponderMove: (evt) => {
          const { locationX, locationY } = evt.nativeEvent;
          if (!currentPathRef.current) return;
          const prev = lastPointRef.current;
          if (prev) {
            const dx = locationX - prev.x;
            const dy = locationY - prev.y;
            // Filter sub-2px jitter for smooth performance on low-end Android devices
            if (dx * dx + dy * dy < 4) return;
          }
          lastPointRef.current = { x: locationX, y: locationY };
          const nextPath = `${currentPathRef.current} L ${locationX.toFixed(1)} ${locationY.toFixed(1)}`;
          currentPathRef.current = nextPath;
          setCurrentPath(nextPath);
        },
        onPanResponderRelease: commitActiveStroke,
        onPanResponderTerminate: commitActiveStroke,
      }),
    [commitActiveStroke]
  );

  return (
    <View
      style={[
        styles.writingCanvasBox,
        { height: canvasHeight, borderColor: `${accentColor}55` },
      ]}
      {...panResponder.panHandlers}
    >
      <View style={styles.writingGuideLines} pointerEvents="none">
        <View style={[styles.guideLine, styles.alphaGuideLineRed]} />
        <View style={[styles.guideLine, styles.alphaGuideLineBlue]} />
        <View style={[styles.guideLine, styles.alphaGuideLineBlue]} />
        <View style={[styles.guideLine, styles.alphaGuideLineRed]} />
      </View>

      <View style={styles.writingGuideWordWrap} pointerEvents="none">
        <Text
          style={styles.writingGuideWordText}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.45}
        >
          {word}
        </Text>
      </View>

      <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
        {strokes.map((d, idx) => (
          <Path
            key={`stroke-${idx}`}
            d={d}
            stroke={accentColor}
            strokeWidth={5}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        ))}
        {currentPath ? (
          <Path
            d={currentPath}
            stroke={accentColor}
            strokeWidth={5}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        ) : null}
      </Svg>

      {strokes.length === 0 && !currentPath && (
        <View style={styles.writingHintPill} pointerEvents="none">
          <Text style={styles.writingHintText} numberOfLines={1}>
            ✍️ Trace or write "{word}" here
          </Text>
        </View>
      )}
    </View>
  );
});


const Class1EnglishScreen = ({ navigation, route }) => {
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const { statusBarHeight, bottom: bottomInset } = useScreenInsets();
  const [selectedTopic, setSelectedTopic] = useState(route?.params?.topicId || null);

  // Hardware back button support: when inside a topic page, return to main headings menu
  useEffect(() => {
    if (!selectedTopic) return;
    const onBackPress = () => {
      setSelectedTopic(null);
      return true;
    };
    const sub = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => sub.remove();
  }, [selectedTopic]);
  const [completedTopics, setCompletedTopics] = useState([]);
  const [userAnswer, setUserAnswer] = useState('');
  const [showAnswer, setShowAnswer] = useState(false);
  const [score, setScore] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [practiceWord, setPracticeWord] = useState('');
  const [savedWords, setSavedWords] = useState([]);
  const inputRef = useRef(null);
  const [wordSavedFeedback, setWordSavedFeedback] = useState(false);
  const [isLowerCase, setIsLowerCase] = useState(false);
  const [activeAlphabetItem, setActiveAlphabetItem] = useState(null);
  const [alphabetModalVisible, setAlphabetModalVisible] = useState(false);
  const [selectedAlphabetIndex, setSelectedAlphabetIndex] = useState(0);
  const [canvasResetKey, setCanvasResetKey] = useState(0);
  const [popupPracticeMode, setPopupPracticeMode] = useState('draw');
  const [popupTypedWord, setPopupTypedWord] = useState('');
  const [popupWordSaved, setPopupWordSaved] = useState(false);
  const modalFadeAnim = useRef(new Animated.Value(0)).current;
  const modalScaleAnim = useRef(new Animated.Value(0.9)).current;
  const timersRef = useRef([]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((t) => clearTimeout(t));
    };
  }, []);
  const [grammarTeaserSolved, setGrammarTeaserSolved] = useState(false);
  const [activeWordIndex, setActiveWordIndex] = useState(0);
  const [letterFilter, setLetterFilter] = useState('all'); // 'all' | 'vowels' | 'consonants'
  const [wordsSubTab, setWordsSubTab] = useState('picture'); // 'picture' | 'rhyming' | 'sight'
  const [missingAnswers, setMissingAnswers] = useState({});
  const [articleAnswers, setArticleAnswers] = useState({});
  const [compAnswer, setCompAnswer] = useState(null);

    // Load completed topics on mount
  useEffect(() => {
    let isMounted = true;
    classProgressService.getCompletedTopics('class1', 'english').then((topics) => {
      if (isMounted && Array.isArray(topics)) {
        setCompletedTopics(topics);
      }
    });
    return () => { isMounted = false; };
  }, []);

  // Load saved words from safeStorage on mount
  useEffect(() => {
    let isMounted = true;
    safeStorage.getItem(SAVED_WORDS_STORAGE_KEY).then((val) => {
      if (isMounted && val) {
        try {
          const parsed = typeof val === 'string' ? JSON.parse(val) : val;
          if (Array.isArray(parsed)) setSavedWords(parsed);
        } catch (_) {}
      }
    });
    return () => { isMounted = false; };
  }, []);

  // Save word in one go to safeStorage & classProgressService without closing keyboard
  const handleSaveWord = useCallback(async () => {
    const clean = (practiceWord || '').trim();
    if (!clean) return;

    Vibration.vibrate(10);
    const updated = savedWords.includes(clean) ? savedWords : [...savedWords, clean];
    setSavedWords(updated);
    setPracticeWord('');
    setWordSavedFeedback(true);
    setTimeout(() => setWordSavedFeedback(false), 2000);

    // Save in storage
    await safeStorage.setItem(SAVED_WORDS_STORAGE_KEY, updated);

    // Save subject progress in storage so Class 1 English shows completed
    await classProgressService.setSubjectCompleted('class1', 'english', true, {
      wordsCount: updated.length,
      lastWord: clean,
    });

    // Sound silenced per user request

    // Keep keyboard open and active!
    setTimeout(() => {
      inputRef.current?.focus();
    }, 50);
  }, [practiceWord, savedWords]);

  const handleDeleteSavedWord = useCallback(async (wordToDelete) => {
    Vibration.vibrate(8);
    const updated = savedWords.filter((w) => w !== wordToDelete);
    setSavedWords(updated);
    await safeStorage.setItem(SAVED_WORDS_STORAGE_KEY, updated);
  }, [savedWords]);

  const handleBackspace = useCallback(() => {
    Vibration.vibrate(8);
    setPracticeWord((prev) => (prev ? prev.slice(0, -1) : ''));
    inputRef.current?.focus();
  }, []);

  const handleClearPracticeWord = useCallback(() => {
    Vibration.vibrate(8);
    setPracticeWord('');
    inputRef.current?.focus();
  }, []);

  // Sentence Practice Modal States
  const [practiceModalVisible, setPracticeModalVisible] = useState(false);
  const [currentSentenceIndex, setCurrentSentenceIndex] = useState(0);
  const [typedSentence, setTypedSentence] = useState('');
  const [completedSentences, setCompletedSentences] = useState([]);
  const [feedback, setFeedback] = useState(null);

  const topics = [
    {
      id: 'alphabet',
      name: 'Alphabet',
      hindiName: 'अक्षर ज्ञान',
      pageTitle: '🔤 Alphabet Learning & Writing',
      pageSubtitle: 'A to Z Letters, Phonetics & Word Practice',
      icon: 'abc',
      emoji: '🔤',
      color: '#FF69B4',
      gradient: ['#FF69B4', '#FF3366'],
      lightColor: '#FFE5EC',
      description: 'Learn letters A to Z with phonetic sounds, tap letters and practice writing words.',
      highlight: '26 Letters • Writing Pad • Auto-Save in Storage',
    },
    {
      id: 'words',
      name: 'Words',
      hindiName: 'सरल शब्द',
      pageTitle: '📝 Learn New Words',
      pageSubtitle: 'Rich Vocabulary with Emojis & Word Meanings',
      icon: 'text-fields',
      emoji: '📝',
      color: '#059669',
      gradient: ['#10B981', '#059669'],
      lightColor: '#E5F6FD',
      description: 'Build your vocabulary with classroom tools, living nature and everyday objects.',
      highlight: '18 Words • Emojis & Meanings • Practice Writing',
    },
    {
      id: 'sentences',
      name: 'Sentences',
      hindiName: 'वाक्य अभ्यास',
      pageTitle: '💬 Sentence Writing Practice',
      pageSubtitle: '4-Line English Notebook Guidelines',
      icon: 'format-quote',
      emoji: '💬',
      color: '#0284C7',
      gradient: ['#38BDF8', '#0284C7'],
      lightColor: '#E3F2FD',
      description: 'Learn proper sentences: capital letter at start, space between words and full stop.',
      highlight: '4-Line Notebook • Word Taps • Sentence Checker',
    },
    {
      id: 'grammar',
      name: 'Grammar',
      hindiName: 'व्याकरण व क्विज़',
      pageTitle: '🧠 Grammar Fun & Quiz',
      pageSubtitle: 'Nouns, Verbs, Plurals & Interactive Quiz',
      icon: 'g-translate',
      emoji: '🧠',
      color: '#7C3AED',
      gradient: ['#8B5CF6', '#7C3AED'],
      lightColor: '#EDE7F6',
      description: 'Test your English basics: naming words, action words, plurals and fun quiz.',
      highlight: 'Quiz Questions • Instant Audio Chime • Score Tracker',
    },
  ];


  const isTopicLocked = (index, topicId) => {
    if (index === 0) return false;
    const tid = String(topicId);
    if (completedTopics.includes(tid)) return false;
    const prevTopic = topics[index - 1];
    if (!prevTopic) return false;
    return !completedTopics.includes(String(prevTopic.id));
  };

  const alphabetData = CLASS1_ALPHABET_DATA;
  /* Legacy inline reference preserved via CLASS1_ALPHABET_DATA */
  const _unusedLegacyRef = false && [
    { letter: 'A', phonics: 'A for Apple', emoji: '🍎', sample: 'Apple' },
    { letter: 'B', phonics: 'B for Ball', emoji: '⚽', sample: 'Ball' },
    { letter: 'C', phonics: 'C for Cat', emoji: '🐱', sample: 'Cat' },
    { letter: 'D', phonics: 'D for Dog', emoji: '🐶', sample: 'Dog' },
    { letter: 'E', phonics: 'E for Elephant', emoji: '🐘', sample: 'Elephant' },
    { letter: 'F', phonics: 'F for Fish', emoji: '🐟', sample: 'Fish' },
    { letter: 'G', phonics: 'G for Grapes', emoji: '🍇', sample: 'Grapes' },
    { letter: 'H', phonics: 'H for Hat', emoji: '🎩', sample: 'Hat' },
    { letter: 'I', phonics: 'I for Ice Cream', emoji: '🍦', sample: 'Ice cream' },
    { letter: 'J', phonics: 'J for Jug', emoji: '🫖', sample: 'Jug' },
    { letter: 'K', phonics: 'K for Kite', emoji: '🪁', sample: 'Kite' },
    { letter: 'L', phonics: 'L for Lion', emoji: '🦁', sample: 'Lion' },
    { letter: 'M', phonics: 'M for Mango', emoji: '🥭', sample: 'Mango' },
    { letter: 'N', phonics: 'N for Nest', emoji: '🪺', sample: 'Nest' },
    { letter: 'O', phonics: 'O for Orange', emoji: '🍊', sample: 'Orange' },
    { letter: 'P', phonics: 'P for Pencil', emoji: '✏️', sample: 'Pencil' },
    { letter: 'Q', phonics: 'Q for Queen', emoji: '👑', sample: 'Queen' },
    { letter: 'R', phonics: 'R for Rainbow', emoji: '🌈', sample: 'Rainbow' },
    { letter: 'S', phonics: 'S for Sun', emoji: '☀️', sample: 'Sun' },
    { letter: 'T', phonics: 'T for Tree', emoji: '🌳', sample: 'Tree' },
    { letter: 'U', phonics: 'U for Umbrella', emoji: '☂️', sample: 'Umbrella' },
    { letter: 'V', phonics: 'V for Van', emoji: '🚐', sample: 'Van' },
    { letter: 'W', phonics: 'W for Watch', emoji: '⌚', sample: 'Watch' },
    { letter: 'X', phonics: 'X for Xylophone', emoji: '🎵', sample: 'Xylophone' },
    { letter: 'Y', phonics: 'Y for Yacht', emoji: '⛵', sample: 'Yacht' },
    { letter: 'Z', phonics: 'Z for Zebra', emoji: '🦓', sample: 'Zebra' },
  ];
  void _unusedLegacyRef;

  const wordData = [
    // Classroom & Learning Tools
    { word: 'Pencil', emoji: '✏️', meaning: 'Used for writing and drawing neatly' },
    { word: 'Eraser', emoji: '🧹', meaning: 'Rubs out pencil marks and mistakes' },
    { word: 'Crayon', emoji: '🖍️', meaning: 'Wax color stick for coloring pictures' },
    { word: 'Notebook', emoji: '📓', meaning: 'Book with clean pages for writing notes' },
    { word: 'School', emoji: '🏫', meaning: 'A place where children learn and play' },
    { word: 'Teacher', emoji: '👩‍🏫', meaning: 'Guides us and teaches good lessons' },
    // Nature & Living Friends
    { word: 'Duck', emoji: '🦆', meaning: 'A friendly bird that swims and quacks' },
    { word: 'Frog', emoji: '🐸', meaning: 'A green animal that hops near ponds' },
    { word: 'Rabbit', emoji: '🐰', meaning: 'Cute animal with long ears that hops' },
    { word: 'Flower', emoji: '🌸', meaning: 'Colorful and sweet-smelling plant bloom' },
    { word: 'Leaf', emoji: '🍃', meaning: 'Green part of a tree that makes food' },
    { word: 'Cloud', emoji: '☁️', meaning: 'White and fluffy puff in the blue sky' },
    { word: 'Rain', emoji: '🌧️', meaning: 'Water droplets falling from rain clouds' },
    // Everyday Objects & Food
    { word: 'Kite', emoji: '🪁', meaning: 'Flies high in the open windy sky' },
    { word: 'Clock', emoji: '⏰', meaning: 'Tells us the exact time of day' },
    { word: 'Milk', emoji: '🥛', meaning: 'Healthy white drink that makes bones strong' },
    { word: 'Apple', emoji: '🍎', meaning: 'Sweet and crunchy red juicy fruit' },
    { word: 'Mango', emoji: '🥭', meaning: 'King of fruits, sweet and yellow' },
    // Actions & Good Habits
    { word: 'Smile', emoji: '😊', meaning: 'Happy and joyful curve on our face' },
    { word: 'Clap', emoji: '👏', meaning: 'Strike hands together to cheer friends' },
    { word: 'Brush', emoji: '🪥', meaning: 'Cleans teeth morning and night' },
    { word: 'Wash', emoji: '🧼', meaning: 'Cleans hands with fresh water and soap' },
    { word: 'Share', emoji: '🎁', meaning: 'Give toys and books to play together' },
    { word: 'Help', emoji: '🤝', meaning: 'Lend a kind hand to family and friends' },
  ];

  const sentenceData = useMemo(() => [
    { id: 1, text: 'This is my pencil.', emoji: '✏️', words: ['This', 'is', 'my', 'pencil.'] },
    { id: 2, text: 'I am a happy child.', emoji: '🧒', words: ['I', 'am', 'a', 'happy', 'child.'] },
    { id: 3, text: 'The kite flies high.', emoji: '🪁', words: ['The', 'kite', 'flies', 'high.'] },
    { id: 4, text: 'I wash my hands.', emoji: '🧼', words: ['I', 'wash', 'my', 'hands.'] },
    { id: 5, text: 'The frog hops fast.', emoji: '🐸', words: ['The', 'frog', 'hops', 'fast.'] },
    { id: 6, text: 'She has a pink bag.', emoji: '🎒', words: ['She', 'has', 'a', 'pink', 'bag.'] },
    { id: 7, text: 'A duck swims in water.', emoji: '🦆', words: ['A', 'duck', 'swims', 'in', 'water.'] },
    { id: 8, text: 'We go to school together.', emoji: '🏫', words: ['We', 'go', 'to', 'school', 'together.'] },
    { id: 9, text: 'Look at the blue cloud.', emoji: '☁️', words: ['Look', 'at', 'the', 'blue', 'cloud.'] },
    { id: 10, text: 'The rabbit likes crunchy carrots.', emoji: '🥕', words: ['The', 'rabbit', 'likes', 'crunchy', 'carrots.'] },
    { id: 11, text: 'I brush my teeth daily.', emoji: '🪥', words: ['I', 'brush', 'my', 'teeth', 'daily.'] },
    { id: 12, text: 'He plays with a red ball.', emoji: '⚽', words: ['He', 'plays', 'with', 'a', 'red', 'ball.'] },
    { id: 13, text: 'The sun is shining bright.', emoji: '☀️', words: ['The', 'sun', 'is', 'shining', 'bright.'] },
    { id: 14, text: 'Birds sing in the tree.', emoji: '🐦', words: ['Birds', 'sing', 'in', 'the', 'tree.'] },
    { id: 15, text: 'I love to share my toys.', emoji: '🧸', words: ['I', 'love', 'to', 'share', 'my', 'toys.'] },
    { id: 16, text: 'Rain drops fall softly.', emoji: '🌧️', words: ['Rain', 'drops', 'fall', 'softly.'] },
    { id: 17, text: 'Open the big blue door.', emoji: '🚪', words: ['Open', 'the', 'big', 'blue', 'door.'] },
    { id: 18, text: 'I drink warm milk.', emoji: '🥛', words: ['I', 'drink', 'warm', 'milk.'] },
    { id: 19, text: 'Stars twinkle in the dark night.', emoji: '⭐', words: ['Stars', 'twinkle', 'in', 'the', 'dark', 'night.'] },
    { id: 20, text: 'We love our family.', emoji: '👨‍👩‍👧', words: ['We', 'love', 'our', 'family.'] },
  ], []);

  const grammarQuestions = [
    {
      question: 'Fill in the blank: I ___ a student.',
      options: ['am', 'is', 'are', 'was'],
      correct: 0,
    },
    {
      question: 'Fill in the blank: She ___ reading a book.',
      options: ['is', 'am', 'are', 'were'],
      correct: 0,
    },
    {
      question: 'Choose the correct article: This is ___ orange.',
      options: ['a', 'an', 'the', 'two'],
      correct: 1,
    },
    {
      question: 'Choose the correct article: I have ___ red pencil.',
      options: ['an', 'a', 'in', 'on'],
      correct: 1,
    },
    {
      question: 'What is the opposite of "Big"?',
      options: ['Tall', 'Small', 'Fat', 'Heavy'],
      correct: 1,
    },
    {
      question: 'What is the opposite of "Up"?',
      options: ['High', 'Down', 'Sky', 'Out'],
      correct: 1,
    },
    {
      question: 'What is the opposite of "Hot"?',
      options: ['Cold', 'Warm', 'Fire', 'Sun'],
      correct: 0,
    },
    {
      question: 'What is the plural of "Cat"?',
      options: ['Cats', 'Cates', 'Cating', 'Caties'],
      correct: 0,
    },
    {
      question: 'What is the plural of "Box"?',
      options: ['Boxs', 'Boxes', 'Boxen', 'Boxing'],
      correct: 1,
    },
    {
      question: 'Which word is a naming word (Noun)?',
      options: ['Jump', 'School', 'Fast', 'Sing'],
      correct: 1,
    },
    {
      question: 'Which word is an action word (Verb)?',
      options: ['Table', 'Run', 'Chair', 'Pencil'],
      correct: 1,
    },
    {
      question: 'Which pronoun is used for a boy?',
      options: ['She', 'It', 'He', 'They'],
      correct: 2,
    },
    {
      question: 'Which pronoun is used for a girl?',
      options: ['He', 'She', 'Him', 'His'],
      correct: 1,
    },
    {
      question: 'Which word rhymes with "Ring"?',
      options: ['Wing', 'Car', 'Pen', 'Book'],
      correct: 0,
    },
    {
      question: 'Which word rhymes with "Frog"?',
      options: ['Log', 'Sun', 'Hat', 'Pin'],
      correct: 0,
    },
    {
      question: 'Which word rhymes with "Pin"?',
      options: ['Win', 'Cup', 'Dog', 'Red'],
      correct: 0,
    },
    {
      question: 'Fill in the blank: The bird sits ___ the tree branch.',
      options: ['on', 'into', 'under', 'between'],
      correct: 0,
    },
    {
      question: 'Every good sentence begins with a ___ letter.',
      options: ['Small', 'Capital', 'Cursive', 'Number'],
      correct: 1,
    },
    {
      question: 'What punctuation mark comes at the end of a sentence?',
      options: ['Comma (,)', 'Full Stop (.)', 'Hyphen (-)', 'Plus (+)'],
      correct: 1,
    },
    {
      question: 'How many vowels are there in English? (A, E, I, O, U)',
      options: ['3', '5', '7', '10'],
      correct: 1,
    },
    {
      question: 'Choose the correct article: "I eat ___ apple every day."',
      options: ['a', 'an', 'the', 'none'],
      correct: 1,
    },
    {
      question: 'What is the plural (many) of "Book"?',
      options: ['Book', 'Bookes', 'Books', 'Booking'],
      correct: 2,
    },
    {
      question: 'True or False: "Run" is an Action Word (Verb).',
      options: ['True', 'False'],
      correct: 0,
    },
    {
      question: 'Which word rhymes with "Cat"?',
      options: ['Dog', 'Hat', 'Sun', 'Pen'],
      correct: 1,
    },
  ];

  const alphabetColors = [
    '#FF6B6B', '#FF9F43', '#FECA57', '#48DBFB', '#0ABDE3', 
    '#10AC84', '#EE5A24', '#5F27CD', '#341F97', '#FF6B6B',
    '#FF9F43', '#FECA57', '#48DBFB', '#0ABDE3', '#10AC84',
    '#EE5A24', '#5F27CD', '#341F97', '#FF6B6B', '#FF9F43',
    '#FECA57', '#48DBFB', '#0ABDE3', '#10AC84', '#EE5A24', '#5F27CD'
  ];

  const wordColors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
    '#DDA0DD', '#FF8A5C', '#A29BFE'
  ];

  const sentenceColors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
    '#DDA0DD', '#FF8A5C', '#A29BFE'
  ];

  const optionColors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#A29BFE'
  ];

  const handleAnswer = (index) => {
    if (showAnswer) return;
    setUserAnswer(index);
    if (index === grammarQuestions[currentQuestion].correct) {
      setScore(score + 1);
      Vibration.vibrate(20);
      // Sound silenced per user request
    } else {
      Vibration.vibrate([0, 30, 60, 30]);
      // Sound silenced per user request
    }
    setShowAnswer(true);
    setTimeout(() => {
      if (currentQuestion < grammarQuestions.length - 1) {
        setCurrentQuestion(currentQuestion + 1);
        setShowAnswer(false);
        setUserAnswer(null);
      }
    }, 1500);
  };

  const handleNextWord = () => {
    if (practiceWord.trim().length > 0) {
      setSavedWords([...savedWords, practiceWord.trim()]);
      setPracticeWord('');
    }
  };

  // Sentence modal handlers
  const openPracticeModal = useCallback((index = 0) => {
    const targetIdx = typeof index === 'number' && index >= 0 && index < sentenceData.length ? index : 0;
    setCurrentSentenceIndex(targetIdx);
    setTypedSentence('');
    setFeedback(null);
    setPracticeModalVisible(true);
  }, [sentenceData]);

  const closePracticeModal = useCallback(() => {
    setPracticeModalVisible(false);
  }, []);

  const goToSentence = useCallback((index) => {
    if (index >= 0 && index < sentenceData.length) {
      setCurrentSentenceIndex(index);
      setTypedSentence('');
      setFeedback(null);
    }
  }, [sentenceData]);

  const handleWordTap = useCallback((word) => {
    setFeedback(null);
    setTypedSentence(prev => {
      const trimmed = prev.trim();
      return trimmed ? `${trimmed} ${word}` : word;
    });
  }, []);

  const handleClearTyped = useCallback(() => {
    setTypedSentence('');
    setFeedback(null);
  }, []);

  const handleCheckSentence = useCallback(() => {
    const current = sentenceData[currentSentenceIndex];
    const targetText = current.text.trim();
    const userText = typedSentence.trim();

    if (!userText) {
      setFeedback({
        type: 'error',
        message: '✍️ Please write or tap the words above first!',
      });
      return;
    }

    const cleanUser = userText.toLowerCase().replace(/[.,!?;:'"]/g, '').replace(/\s+/g, ' ');
    const cleanTarget = targetText.toLowerCase().replace(/[.,!?;:'"]/g, '').replace(/\s+/g, ' ');

    if (cleanUser === cleanTarget) {
      const isExact = userText === targetText;
      setCompletedSentences(prev => (prev.includes(current.id) ? prev : [...prev, current.id]));

      if (isExact) {
        setFeedback({
          type: 'success',
          message: '🌟 Perfect! Correct capitalization and full stop! ⭐⭐⭐',
        });
      } else {
        setFeedback({
          type: 'success',
          message: `🎉 Great job! Tip: Remember capital letter and full stop (.): "${targetText}"`,
        });
      }
    } else {
      setFeedback({
        type: 'error',
        message: `❌ Not quite right. Target: "${targetText}". Try again!`,
      });
    }
  }, [currentSentenceIndex, sentenceData, typedSentence]);

  const handleNextInModal = useCallback(() => {
    if (currentSentenceIndex < sentenceData.length - 1) {
      goToSentence(currentSentenceIndex + 1);
    } else {
      setFeedback({
        type: 'success',
        message: `🏆 Awesome! You completed all ${sentenceData.length} sentences! 🌟`,
      });
    }
  }, [currentSentenceIndex, goToSentence, sentenceData.length]);

  const speakAlphabetItem = useCallback((item) => {
    if (!item) return;
    try {
      const rich = ALPHABET_BY_LETTER[item.letter];
      SoundHelper.stop();
      if (SoundHelper.speakLetter) {
        SoundHelper.speakLetter(
          rich || { letter: item.letter, word: item.sample, hindiWord: '' },
          SoundHelper.getVoiceLanguage ? SoundHelper.getVoiceLanguage() : 'en'
        );
      }
    } catch (_) {}
  }, []);

  const openAlphabetModal = useCallback((item, index) => {
    Vibration.vibrate(8);
    setActiveAlphabetItem(item);
    setSelectedAlphabetIndex(index);
    setCanvasResetKey((k) => k + 1);
    setPopupTypedWord('');
    setPopupWordSaved(false);
    setAlphabetModalVisible(true);
    modalFadeAnim.setValue(0);
    modalScaleAnim.setValue(0.92);
    Animated.parallel([
      Animated.timing(modalFadeAnim, { toValue: 1, duration: 170, useNativeDriver: true }),
      Animated.spring(modalScaleAnim, { toValue: 1, friction: 8, tension: 95, useNativeDriver: true }),
    ]).start();
  }, [modalFadeAnim, modalScaleAnim]);

  const closeAlphabetModal = useCallback(() => {
    Vibration.vibrate(6);
    Animated.parallel([
      Animated.timing(modalFadeAnim, { toValue: 0, duration: 130, useNativeDriver: true }),
      Animated.timing(modalScaleAnim, { toValue: 0.92, duration: 130, useNativeDriver: true }),
    ]).start(() => {
      setAlphabetModalVisible(false);
    });
  }, [modalFadeAnim, modalScaleAnim]);

  const goToAdjacentAlphabet = useCallback((delta) => {
    Vibration.vibrate(8);
    setSelectedAlphabetIndex((prevIdx) => {
      const nextIdx = (prevIdx + delta + CLASS1_ALPHABET_DATA.length) % CLASS1_ALPHABET_DATA.length;
      setActiveAlphabetItem(CLASS1_ALPHABET_DATA[nextIdx]);
      return nextIdx;
    });
    setCanvasResetKey((k) => k + 1);
    setPopupTypedWord('');
    setPopupWordSaved(false);
  }, []);

  const handleClearCanvas = useCallback(() => {
    Vibration.vibrate(8);
    setCanvasResetKey((k) => k + 1);
    setPopupTypedWord('');
  }, []);

  const handlePracticeAgainCanvas = useCallback(() => {
    Vibration.vibrate(10);
    setCanvasResetKey((k) => k + 1);
    setPopupTypedWord('');
    setPopupWordSaved(false);
  }, []);

  const handleSavePracticedWord = useCallback(async (wordToSave) => {
    const clean = String(wordToSave || '').trim();
    if (!clean) return;
    Vibration.vibrate(10);
    const updated = savedWords.includes(clean) ? savedWords : [...savedWords, clean];
    setSavedWords(updated);
    setPopupWordSaved(true);
    await safeStorage.setItem(SAVED_WORDS_STORAGE_KEY, updated);
    await classProgressService.setSubjectCompleted('class1', 'english', true, {
      wordsCount: updated.length,
      lastWord: clean,
    });
  }, [savedWords]);

  const handleLetterTap = (item, index) => {
    openAlphabetModal(item, index);
  };

  const renderAlphabet = () => {
    const currentSpotlight = activeAlphabetItem || alphabetData[0];
    const currentSpotlightIdx = Math.max(
      0,
      alphabetData.findIndex((a) => a.letter === currentSpotlight.letter)
    );
    const spotlightRich = ALPHABET_BY_LETTER[currentSpotlight.letter];

    // Exact Nursery Alphabet card grid metrics
    const columns = 3;
    const gap = Math.max(8, Math.min(14, Math.round(windowWidth * 0.025)));
    const availableGridWidth = Math.min(windowWidth, 680) - 32 - 36;
    const cardWidth = Math.floor((availableGridWidth - gap * (columns - 1)) / columns);
    const cardHeight = Math.floor(cardWidth * 1.15);
    const illustrationSize = Math.max(34, Math.round(cardWidth * 0.42));
    const speakerBtnSize = Math.max(20, Math.round(cardWidth * 0.19));

    return (
      <View style={[styles.topicContainer, styles.alphabetContainerModern]}>
        <Text style={styles.topicTitle}>🔤 Learn Alphabets (अक्षर सीखें)</Text>
        <Text style={styles.alphabetHelperSubtitle}>
          Tap any letter card to see its word, picture & practice writing!
        </Text>

        {/* Interactive Spotlight Card (KahaniLand Home Lavender-Purple Theme) */}
        <TouchableOpacity
          activeOpacity={0.88}
          onPress={() => openAlphabetModal(currentSpotlight, currentSpotlightIdx)}
          style={styles.alphabetSpotlightCardModern}
        >
          <View style={styles.spotlightEmojiCircleModern}>
            {currentSpotlight.letter === 'A' ? (
              <CuteAppleIllustration size={38} />
            ) : (
              <Text style={styles.spotlightEmoji}>{currentSpotlight.emoji}</Text>
            )}
          </View>
          <View style={styles.spotlightTextCol}>
            <Text style={styles.spotlightLetterTitleModern}>
              {isLowerCase ? currentSpotlight.letter.toLowerCase() : currentSpotlight.letter} • {currentSpotlight.sample}
              {spotlightRich?.hindiWord ? ` (${spotlightRich.hindiWord})` : ''}
            </Text>
            <Text style={styles.spotlightPhonicsSubtitleModern}>
              "{currentSpotlight.phonics}" • Tap to practice writing ✍️
            </Text>
          </View>
          <View style={styles.spotlightPracticePill}>
            <Icon name="edit" size={16} color="#FFFFFF" />
          </View>
        </TouchableOpacity>

        {/* Vowels & Consonants Filter */}
        <View style={styles.vowelFilterRow}>
          {[
            { id: 'all', label: 'All (26)' },
            { id: 'vowels', label: 'Vowels (A E I O U)' },
            { id: 'consonants', label: 'Consonants (21)' },
          ].map((tab) => (
            <TouchableOpacity
              key={tab.id}
              style={[styles.vowelFilterChip, letterFilter === tab.id && styles.vowelFilterChipActive]}
              onPress={() => { Vibration.vibrate(6); setLetterFilter(tab.id); }}
            >
              <Text style={[styles.vowelFilterText, letterFilter === tab.id && styles.vowelFilterTextActive]} numberOfLines={1}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Case Switcher: UPPERCASE vs lowercase */}
        <View style={styles.caseToggleRow}>
          <TouchableOpacity
            style={[styles.caseToggleBtn, !isLowerCase && styles.caseToggleBtnActiveModern]}
            onPress={() => { Vibration.vibrate(6); setIsLowerCase(false); }}
          >
            <Text style={[styles.caseToggleBtnText, !isLowerCase && styles.caseToggleBtnTextActive]}>
              🔤 UPPERCASE (A-Z)
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.caseToggleBtn, isLowerCase && styles.caseToggleBtnActiveModern]}
            onPress={() => { Vibration.vibrate(6); setIsLowerCase(true); }}
          >
            <Text style={[styles.caseToggleBtnText, isLowerCase && styles.caseToggleBtnTextActive]}>
              🔡 lowercase (a-z)
            </Text>
          </TouchableOpacity>
        </View>

        {/* Nursery-Reference Alphabet Cards Grid (A-Z) */}
        <View style={[styles.nurseryGridWrap, { gap }]}>
          {CLASS1_ALPHABET_DATA.filter((item) => {
            if (letterFilter === 'vowels') return VOWELS_SET.has(item.letter);
            if (letterFilter === 'consonants') return !VOWELS_SET.has(item.letter);
            return true;
          }).map((item) => {
            const origIdx = CLASS1_ALPHABET_DATA.findIndex((a) => a.letter === item.letter);
            return (
            <NurseryAlphabetCard
              key={item.letter}
              item={item}
              index={origIdx}
              isSelected={activeAlphabetItem?.letter === item.letter}
              isLowerCase={isLowerCase}
              cardWidth={cardWidth}
              cardHeight={cardHeight}
              illustrationSize={illustrationSize}
              speakerBtnSize={speakerBtnSize}
              onPress={openAlphabetModal}
              onSpeak={speakAlphabetItem}
            />
            );
          })}
        </View>

      </View>
    );
  };

  const renderWords = () => {
    const activeWord = wordData[activeWordIndex] || wordData[0];
    return (
      <View style={[styles.topicContainer, styles.wordsContainer]}>
        <View style={styles.subTabRow}>
          {[
            { id: 'picture', label: '🖼️ Picture Words' },
            { id: 'rhyming', label: '🎵 Rhyming & CVC' },
            { id: 'sight', label: '🧩 Sight & Missing' },
          ].map((tab) => (
            <TouchableOpacity
              key={tab.id}
              style={[styles.subTabPill, wordsSubTab === tab.id && styles.subTabPillActive]}
              onPress={() => { Vibration.vibrate(6); setWordsSubTab(tab.id); }}
            >
              <Text style={[styles.subTabText, wordsSubTab === tab.id && styles.subTabTextActive]} numberOfLines={1} adjustsFontSizeToFit>
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {wordsSubTab === 'rhyming' && (
          <View style={styles.curriculumSectionBox}>
            <Text style={styles.topicTitle}>🎵 3-Letter CVC & Rhyming Words</Text>
            {CVC_RHYMING_FAMILIES.map((fam) => (
              <View key={fam.family} style={[styles.cvcFamilyCard, { borderLeftColor: fam.color }]}>
                <View style={styles.cvcFamilyHeader}>
                  <Text style={styles.cvcFamilyEmoji}>{fam.emoji}</Text>
                  <Text style={[styles.cvcFamilyTitle, { color: fam.color }]}>"{fam.family}" Word Family</Text>
                </View>
                <View style={styles.cvcWordsRow}>
                  {fam.words.map((w) => (
                    <TouchableOpacity
                      key={w}
                      style={[styles.cvcWordChip, { borderColor: fam.color + '55' }]}
                      onPress={() => {
                        Vibration.vibrate(8);
                        try { SoundHelper.speakText ? SoundHelper.speakText(w) : null; } catch (_) {}
                      }}
                    >
                      <Text style={styles.cvcWordChipText}>{w}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            ))}
          </View>
        )}

        {wordsSubTab === 'sight' && (
          <View style={styles.curriculumSectionBox}>
            <Text style={styles.topicTitle}>👀 Class 1 Sight Words</Text>
            <View style={styles.sightWordsGrid}>
              {CLASS1_SIGHT_WORDS.map((sw) => (
                <TouchableOpacity
                  key={sw}
                  style={styles.sightWordChip}
                  onPress={() => Vibration.vibrate(6)}
                >
                  <Text style={styles.sightWordText}>{sw}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={[styles.topicTitle, { marginTop: 14 }]}>🧩 Fill the Missing Letter</Text>
            {MISSING_LETTER_PUZZLES.map((pz, idx) => {
              const picked = missingAnswers[idx];
              const isRight = picked === pz.answer;
              return (
                <View key={pz.full} style={styles.puzzleCard}>
                  <View style={styles.puzzleTopRow}>
                    <Text style={styles.puzzleEmoji}>{pz.emoji}</Text>
                    <Text style={styles.puzzlePattern}>{isRight ? pz.full : pz.pattern}</Text>
                  </View>
                  <View style={styles.puzzleOptionsRow}>
                    {pz.options.map((opt) => (
                      <TouchableOpacity
                        key={opt}
                        style={[
                          styles.puzzleOptBtn,
                          picked === opt && (isRight ? styles.puzzleOptCorrect : styles.puzzleOptWrong),
                        ]}
                        onPress={() => {
                          Vibration.vibrate(8);
                          setMissingAnswers((prev) => ({ ...prev, [idx]: opt }));
                        }}
                      >
                        <Text style={[styles.puzzleOptText, picked === opt && { color: '#FFFFFF' }]}>{opt}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {wordsSubTab === 'picture' && (<>
        <View style={styles.interactiveInstructionBanner}>
          <Text style={styles.interactiveInstructionEmoji}>👆🔊</Text>
          <Text style={styles.interactiveInstructionText}>
            Tap any word card to hear its clear pronunciation and meaning!
          </Text>
        </View>

        {/* Hero Word Spotlight Card */}
        {activeWord && (
          <View style={styles.wordSpotlightCard}>
            <View style={styles.wordSpotlightEmojiWrap}>
              <Text style={styles.wordSpotlightEmoji}>{activeWord.emoji}</Text>
            </View>
            <View style={styles.wordSpotlightBody}>
              <View style={styles.wordSpotlightBadgeRow}>
                <Text style={styles.wordSpotlightBadge}>Word Spotlight</Text>

              </View>
              <Text style={styles.wordSpotlightTitle}>{activeWord.word}</Text>
              <Text style={styles.wordSpotlightMeaning}>{activeWord.meaning}</Text>
            </View>
          </View>
        )}

        <Text style={styles.topicTitle}>📝 Learn New Words (नए शब्द सीखें)</Text>
        {wordData.map((item, index) => {
          const isActive = activeWordIndex === index;
          return (
            <TouchableOpacity 
              key={index} 
              activeOpacity={0.84}
              onPress={() => {
                Vibration.vibrate(8);
                setActiveWordIndex(index);
              }}
              style={[
                styles.wordCard, 
                styles.wordsWordCard,
                { backgroundColor: wordColors[index % wordColors.length] },
                isActive && styles.wordCardActive,
              ]}
            >
              <Text style={styles.wordEmoji}>{item.emoji}</Text>
              <View style={styles.wordInfo}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Text style={styles.wordText}>{item.word}</Text>

                </View>
                <Text style={styles.wordMeaning}>{item.meaning}</Text>
              </View>
            </TouchableOpacity>
          );
        })}
        </>)}
      </View>
    );
  };

  const renderSentences = () => (
    <View style={[styles.topicContainer, styles.sentencesContainer]}>
      <Text style={styles.topicTitle}>📖 Simple Sentences</Text>
      <View style={[styles.sentenceCard, styles.sentencesSentenceCard]}>
        {sentenceData.map((item, index) => {
          const isDone = completedSentences.includes(item.id);
          return (
            <View
              key={item.id}
              style={[
                styles.sentenceItem,
                { backgroundColor: sentenceColors[index % sentenceColors.length] },
              ]}
            >

              <Text style={styles.sentenceNumber}>{index + 1}.</Text>
              <Text style={styles.sentenceText}>{item.emoji} {item.text}</Text>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => openPracticeModal(index)}
                style={styles.sentencePracticeTouch}
              >
                {isDone ? (
                  <View style={styles.completedBadge}>
                    <Icon name="check-circle" size={20} color="#2ECC71" />
                  </View>
                ) : (
                  <View style={styles.practiceItemIcon}>
                    <Icon name="edit" size={16} color="#FFFFFF" />
                  </View>
                )}
              </TouchableOpacity>
            </View>
          );
        })}
      </View>
      <TouchableOpacity
        style={[styles.practiceButton, styles.sentencesButton]}
        onPress={() => openPracticeModal(0)}
        activeOpacity={0.8}
      >
        <Icon name="edit" size={20} color="#FFFFFF" style={styles.buttonIcon} />
        <Text style={styles.practiceButtonText}>Practice Writing Sentences</Text>
      </TouchableOpacity>

      {/* Articles: A, An, The */}
      <View style={styles.articlesCard}>
        <Text style={styles.articlesTitle}>✨ Articles: A, An, The</Text>
        <Text style={styles.articlesSubtitle}>
          Use "an" before vowels (a, e, i, o, u), "a" before consonants, and "the" for special unique things!
        </Text>
        {ARTICLE_EXERCISES.map((ex, idx) => {
          const chosen = articleAnswers[idx];
          const ok = chosen === ex.answer;
          return (
            <View key={ex.word} style={styles.articleRow}>
              <Text style={styles.articlePrompt}>{ex.emoji} ___ {ex.word}</Text>
              <View style={styles.articleBtnGroup}>
                {['a', 'an', 'the'].map((art) => (
                  <TouchableOpacity
                    key={art}
                    style={[
                      styles.articleBtn,
                      chosen === art && (ok ? styles.puzzleOptCorrect : styles.puzzleOptWrong),
                    ]}
                    onPress={() => {
                      Vibration.vibrate(6);
                      setArticleAnswers((prev) => ({ ...prev, [idx]: art }));
                    }}
                  >
                    <Text style={[styles.articleBtnText, chosen === art && { color: '#FFFFFF' }]}>{art}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          );
        })}
      </View>

      {/* Picture Reading Comprehension */}
      <View style={styles.articlesCard}>
        <Text style={styles.articlesTitle}>📖 Picture Reading: Riya's Red Kite 🪁</Text>
        <Text style={styles.compPassage}>
          Riya has a bright red kite. She flies her kite in the green park on Sunday. The wind is cool and happy birds sing in the tree.
        </Text>
        <Text style={styles.compQuestion}>Q: What color is Riya's kite?</Text>
        <View style={styles.articleBtnGroup}>
          {['Blue', 'Red', 'Yellow'].map((opt) => (
            <TouchableOpacity
              key={opt}
              style={[
                styles.articleBtn,
                { flex: 1 },
                compAnswer === opt && (opt === 'Red' ? styles.puzzleOptCorrect : styles.puzzleOptWrong),
              ]}
              onPress={() => { Vibration.vibrate(8); setCompAnswer(opt); }}
            >
              <Text style={[styles.articleBtnText, compAnswer === opt && { color: '#FFFFFF' }]}>{opt}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
  );

  const renderGrammar = () => (
    <View style={[styles.topicContainer, styles.grammarContainer]}>
      <Text style={styles.topicTitle}>📚 Grammar Concepts & Practice</Text>
      <View style={styles.grammarConceptsWrap}>
        {GRAMMAR_CONCEPT_CARDS.map((card) => (
          <View key={card.title} style={[styles.grammarConceptCard, { borderLeftColor: card.color }]}>
            <Text style={styles.grammarConceptTitle}>{card.emoji} {card.title}</Text>
            <Text style={styles.grammarConceptDesc}>{card.desc}</Text>
            <Text style={[styles.grammarConceptEx, { color: card.color }]}>Examples: {card.examples}</Text>
          </View>
        ))}
      </View>
      <View style={styles.progressBar}>
        <View style={[styles.progressFill, { width: `${((currentQuestion + 1) / grammarQuestions.length) * 100}%` }]} />
      </View>
      <View style={styles.scoreDisplay}>
        <Text style={styles.scoreText}>⭐ Score: {score}</Text>
      </View>
      <View style={styles.questionCardHeaderRow}>
        <Text style={styles.questionText}>{grammarQuestions[currentQuestion].question}</Text>

      </View>
      <View style={styles.optionsContainer}>
        {grammarQuestions[currentQuestion].options.map((option, index) => (
          <AnimatedPressable scaleTo={0.96}
            key={index}
            style={[
              styles.optionButton,
              { backgroundColor: optionColors[index % optionColors.length] },
              showAnswer && index === grammarQuestions[currentQuestion].correct && styles.correctOption,
              showAnswer && userAnswer === index && index !== grammarQuestions[currentQuestion].correct && styles.wrongOption,
            ]}
            onPress={() => handleAnswer(index)}
            disabled={showAnswer}
          >
            <Text style={styles.optionText}>{option}</Text>
          </AnimatedPressable>
        ))}
      </View>
      {showAnswer && (
        <View style={styles.feedbackContainer}>
          <Text style={styles.feedbackText}>
            {userAnswer === grammarQuestions[currentQuestion].correct 
              ? '✅ Correct! Well done!' : '❌ Try again!'}
          </Text>
        </View>
      )}
      {currentQuestion === grammarQuestions.length - 1 && showAnswer && (
        <TouchableOpacity
          style={styles.restartQuizButton}
          onPress={() => {
            setCurrentQuestion(0);
            setScore(0);
            setShowAnswer(false);
            setUserAnswer(null);
          }}
          activeOpacity={0.8}
        >
          <Icon name="replay" size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
          <Text style={styles.restartQuizButtonText}>Play Again / Restart Quiz 🔄</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  const currentSentence = sentenceData[currentSentenceIndex] || sentenceData[0];
  const isCurrentDone = completedSentences.includes(currentSentence.id);

  const renderAlphabetModal = () => {
    const item = CLASS1_ALPHABET_DATA[selectedAlphabetIndex] || CLASS1_ALPHABET_DATA[0];
    const themeIndex = (item.letter.charCodeAt(0) - 65) % NURSERY_PASTEL_THEMES.length;
    const pastel = NURSERY_PASTEL_THEMES[Math.max(0, themeIndex)];
    const rich = ALPHABET_BY_LETTER[item.letter];
    const wordDisplay = item.sample || rich?.word || '';

    const isCompactHeight = windowHeight < 660;
    const isNarrowWidth = windowWidth < 360;
    const safeTop = Math.max(statusBarHeight || 0, 12);
    const safeBottom = Math.max(bottomInset || 0, 12);
    const modalMaxHeight = Math.max(320, windowHeight - safeTop - safeBottom - 16);
    const modalWidth = Math.min(windowWidth - (isNarrowWidth ? 16 : 28), 460);
    const canvasHeight = isCompactHeight ? 114 : 146;
    const illustBoxSize = isCompactHeight || isNarrowWidth ? 68 : 82;

    return (
      <Modal
        visible={alphabetModalVisible}
        transparent
        animationType="none"
        statusBarTranslucent
        onRequestClose={closeAlphabetModal}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={[styles.alphaModalOverlay, { paddingTop: safeTop, paddingBottom: safeBottom }]}
        >
          <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={closeAlphabetModal} />
          <Animated.View
            style={[
              styles.alphaModalCard,
              {
                width: modalWidth,
                maxHeight: modalMaxHeight,
                opacity: modalFadeAnim,
                transform: [{ scale: modalScaleAnim }],
              },
            ]}
          >
            {/* Top Banner Header */}
            <LinearGradient
              colors={['#7C3AED', '#5B21B6']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.alphaModalHeader}
            >
              <View style={styles.alphaModalHeaderLeft}>
                <View style={styles.alphaModalLetterBadge}>
                  <Text style={styles.alphaModalLetterBadgeText}>
                    {item.letter} {item.letter.toLowerCase()}
                  </Text>
                </View>
                <View style={styles.alphaModalHeaderTextWrap}>
                  <Text style={styles.alphaModalHeaderTitle} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
                    {item.phonics}
                  </Text>
                  {rich?.hindiWord ? (
                    <Text style={styles.alphaModalHeaderSub} numberOfLines={1}>
                      {rich.hindiWord} • {selectedAlphabetIndex + 1} of {CLASS1_ALPHABET_DATA.length}
                    </Text>
                  ) : null}
                </View>
              </View>

              <View style={styles.alphaModalHeaderActions}>
                <TouchableOpacity
                  style={styles.alphaModalIconBtn}
                  onPress={() => speakAlphabetItem(item)}
                  accessibilityLabel={`Listen ${item.phonics}`}
                >
                  <Icon name="volume-up" size={20} color="#FFFFFF" />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.alphaModalIconBtn}
                  onPress={closeAlphabetModal}
                  accessibilityLabel="Close alphabet popup"
                >
                  <Icon name="close" size={20} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
            </LinearGradient>

            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={[styles.alphaModalBody, isCompactHeight && { padding: 12, gap: 9 }]}
              bounces={false}
            >
              {/* Word & Illustration Showcase */}
              <LinearGradient
                colors={pastel.gradient}
                style={[styles.alphaModalShowcase, { borderColor: pastel.border }, isCompactHeight && { padding: 10, gap: 10 }]}
              >
                <View style={[styles.alphaModalIllustBox, { width: illustBoxSize, height: illustBoxSize }]}>
                  {item.letter === 'A' ? (
                    <CuteAppleIllustration size={Math.round(illustBoxSize * 0.82)} />
                  ) : (
                    <Text style={[styles.alphaModalEmoji, isCompactHeight && { fontSize: 44 }]}>{item.emoji}</Text>
                  )}
                </View>
                <View style={styles.alphaModalWordCol}>
                  <Text style={[styles.alphaModalBigLetter, { color: pastel.accent }]}>
                    {item.letter} <Text style={styles.alphaModalForText}>for</Text>
                  </Text>
                  <Text style={[styles.alphaModalWordTitle, isNarrowWidth && { fontSize: 22 }]} numberOfLines={1} adjustsFontSizeToFit>
                    <Text style={{ color: pastel.accent }}>{wordDisplay.slice(0, 1)}</Text>
                    <Text style={{ color: '#1E293B' }}>{wordDisplay.slice(1)}</Text>
                  </Text>
                  {rich?.sentence ? (
                    <Text style={styles.alphaModalSentence} numberOfLines={2}>
                      {rich.sentence}
                    </Text>
                  ) : null}
                </View>
              </LinearGradient>

              {/* Practice Mode Switcher: Draw vs Type with Keyboard */}
              <View style={styles.alphaModeSwitchRow}>
                <TouchableOpacity
                  style={[
                    styles.alphaModeSwitchBtn,
                    popupPracticeMode === 'draw' && styles.alphaModeSwitchBtnActive,
                  ]}
                  onPress={() => { Vibration.vibrate(6); setPopupPracticeMode('draw'); }}
                  activeOpacity={0.85}
                >
                  <Text
                    style={[
                      styles.alphaModeSwitchText,
                      popupPracticeMode === 'draw' && styles.alphaModeSwitchTextActive,
                    ]}
                    numberOfLines={1}
                  >
                    ✍️ Trace & Draw
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.alphaModeSwitchBtn,
                    popupPracticeMode === 'type' && styles.alphaModeSwitchBtnActive,
                  ]}
                  onPress={() => { Vibration.vibrate(6); setPopupPracticeMode('type'); }}
                  activeOpacity={0.85}
                >
                  <Text
                    style={[
                      styles.alphaModeSwitchText,
                      popupPracticeMode === 'type' && styles.alphaModeSwitchTextActive,
                    ]}
                    numberOfLines={1}
                  >
                    ⌨️ Type with Keyboard
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Child-Friendly Instructions */}
              <View style={styles.alphaInstructionPill}>
                <Text style={styles.alphaInstructionText}>
                  {popupPracticeMode === 'draw'
                    ? `✏️ Trace or write "${wordDisplay}" in the box below!`
                    : `⌨️ Type "${wordDisplay}" using your keyboard!`}
                </Text>
              </View>

              {popupPracticeMode === 'draw' ? (
                <AlphabetWordCanvas
                  word={wordDisplay}
                  accentColor={pastel.accent}
                  resetKey={canvasResetKey}
                  canvasHeight={canvasHeight}
                />
              ) : (
                <View style={styles.alphaTypeBox}>
                  <View style={[styles.alphaTypeInputWrap, { borderColor: `${pastel.accent}66` }]}>
                    <TextInput
                      style={styles.alphaTypeInput}
                      value={popupTypedWord}
                      onChangeText={(txt) => {
                        setPopupTypedWord(txt);
                        if (popupWordSaved) setPopupWordSaved(false);
                      }}
                      placeholder={`Type ${wordDisplay}...`}
                      placeholderTextColor="#94A3B8"
                      autoCapitalize="words"
                      autoCorrect={false}
                      returnKeyType="done"
                      textAlign="center"
                      onSubmitEditing={() =>
                        handleSavePracticedWord((popupTypedWord.trim() || wordDisplay).toUpperCase())
                      }
                    />
                    {popupTypedWord.length > 0 && (
                      <TouchableOpacity
                        onPress={() => setPopupTypedWord('')}
                        style={styles.alphaTypeClearIcon}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        <Icon name="close" size={18} color="#64748B" />
                      </TouchableOpacity>
                    )}
                  </View>
                  {popupTypedWord.trim().length > 0 && (
                    <View
                      style={[
                        styles.alphaTypeMatchPill,
                        popupTypedWord.trim().toLowerCase() === wordDisplay.toLowerCase()
                          ? styles.alphaTypeMatchSuccess
                          : styles.alphaTypeMatchHint,
                      ]}
                    >
                      <Text
                        style={[
                          styles.alphaTypeMatchText,
                          popupTypedWord.trim().toLowerCase() === wordDisplay.toLowerCase()
                            ? { color: '#15803D' }
                            : { color: '#5B21B6' },
                        ]}
                      >
                        {popupTypedWord.trim().toLowerCase() === wordDisplay.toLowerCase()
                          ? `🌟 Perfect! You typed "${wordDisplay}"!`
                          : `💡 Keep typing: "${wordDisplay}"`}
                      </Text>
                    </View>
                  )}
                </View>
              )}

              {/* Canvas Action Controls: Clear, Practice Again, Save */}
              <View style={styles.alphaCanvasBtnRow}>
                <TouchableOpacity style={styles.alphaCanvasSecondaryBtn} onPress={handleClearCanvas}>
                  <Icon name="backspace" size={16} color="#DC2626" />
                  <Text style={[styles.alphaCanvasBtnText, { color: '#DC2626' }]} numberOfLines={1} adjustsFontSizeToFit>
                    Clear
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.alphaCanvasAgainBtn} onPress={handlePracticeAgainCanvas}>
                  <Icon name="refresh" size={16} color="#7C3AED" />
                  <Text style={[styles.alphaCanvasBtnText, { color: '#7C3AED' }]} numberOfLines={1} adjustsFontSizeToFit>
                    Practice Again
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.alphaCanvasSaveBtn, popupWordSaved && { backgroundColor: '#059669' }]}
                  onPress={() =>
                    handleSavePracticedWord(
                      (popupPracticeMode === 'type' && popupTypedWord.trim()
                        ? popupTypedWord.trim()
                        : wordDisplay
                      ).toUpperCase()
                    )
                  }
                >
                  <Icon name={popupWordSaved ? 'check-circle' : 'star'} size={16} color="#FFFFFF" />
                  <Text style={[styles.alphaCanvasBtnText, { color: '#FFFFFF' }]} numberOfLines={1} adjustsFontSizeToFit>
                    {popupWordSaved ? 'Saved!' : 'Save'}
                  </Text>
                </TouchableOpacity>
              </View>
            </ScrollView>

            {/* Previous & Next Letter Navigation */}
            <View style={styles.alphaModalNavFooter}>
              <TouchableOpacity
                style={styles.alphaNavBtn}
                onPress={() => goToAdjacentAlphabet(-1)}
                activeOpacity={0.85}
              >
                <Icon name="chevron-left" size={20} color="#5B21B6" />
                <Text style={styles.alphaNavBtnText} numberOfLines={1}>Previous</Text>
              </TouchableOpacity>

              <View style={styles.alphaNavCounterPill}>
                <Text style={styles.alphaNavCounterText} numberOfLines={1}>
                  {item.letter} • {selectedAlphabetIndex + 1}/26
                </Text>
              </View>

              <TouchableOpacity
                style={[styles.alphaNavBtn, styles.alphaNavBtnPrimary]}
                onPress={() => goToAdjacentAlphabet(1)}
                activeOpacity={0.85}
              >
                <Text style={styles.alphaNavBtnPrimaryText} numberOfLines={1}>Next</Text>
                <Icon name="chevron-right" size={20} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </Animated.View>
        </KeyboardAvoidingView>
      </Modal>
    );
  };

  const renderPracticeModal = () => (
    <Modal
      visible={practiceModalVisible}
      animationType="slide"
      transparent={false}
      onRequestClose={closePracticeModal}
    >
      <View style={styles.modalContainer}>
        <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={true} />

        {/* Modal Header */}
        <View style={[styles.modalHeader, { paddingTop: Math.max(statusBarHeight, 16) }]}>
          <TouchableOpacity
            style={styles.modalBackButton}
            onPress={closePracticeModal}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Icon name="arrow-back" size={26} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={styles.modalHeaderTitleBox}>
            <Text style={styles.modalHeaderTitle}>Practice Writing Sentences</Text>
            <Text style={styles.modalHeaderSubtitle}>
              Sentence {currentSentenceIndex + 1} of {sentenceData.length}
            </Text>
          </View>
          <View style={styles.modalHeaderSpacer} />
        </View>

        {/* Progress bar */}
        <View style={styles.modalProgressBar}>
          <View
            style={[
              styles.modalProgressFill,
              { width: `${((currentSentenceIndex + 1) / sentenceData.length) * 100}%` },
            ]}
          />
        </View>

        <ScrollView
          style={styles.modalScroll}
          contentContainerStyle={styles.modalScrollContent}
          keyboardShouldPersistTaps="handled"
        >
        <SubjectProgressBanner classKey="class1" subjectKey="english" subjectName="English" />
          {/* Target Sentence Card */}
          <View style={styles.targetCard}>
            <View style={styles.targetHeaderRow}>
              <Text style={styles.targetEmoji}>{currentSentence.emoji}</Text>
              <View style={styles.targetTextContainer}>
                <Text style={styles.targetLabel}>Sentence to Write:</Text>
                <Text style={styles.targetSentence}>{currentSentence.text}</Text>
              </View>
            </View>

            {isCurrentDone && (
              <View style={styles.donePill}>
                <Icon name="check-circle" size={16} color="#2ECC71" />
                <Text style={styles.donePillText}>Completed! ⭐</Text>
              </View>
            )}
          </View>

          {/* Notebook Guidelines Box */}
          <View style={styles.notebookCard}>
            <View style={styles.notebookHeader}>
              <Icon name="create" size={18} color="#6C48DF" />
              <Text style={styles.notebookHeaderTitle}>Write Here (with capital & full stop):</Text>
              {typedSentence.length > 0 && (
                <TouchableOpacity onPress={handleClearTyped} style={styles.clearTouch}>
                  <Icon name="backspace" size={16} color="#E74C3C" />
                  <Text style={styles.clearTouchText}>Clear</Text>
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.notebookLinesWrapper}>
              <View style={styles.guideLineRed} />
              <View style={styles.guideLineBlueDashed} />
              <View style={styles.guideLineBlue} />
              <View style={styles.guideLineRed} />

              <TextInput
                style={styles.notebookInput}
                placeholder={`Type "${currentSentence.text}"...`}
                placeholderTextColor="#A0AEC0"
                value={typedSentence}
                onChangeText={(text) => {
                  setTypedSentence(text);
                  setFeedback(null);
                }}
                autoCapitalize="sentences"
                multiline
                textAlignVertical="center"
              />
            </View>
          </View>

          {/* Quick Word Tap Chips */}
          <View style={styles.wordBankContainer}>
            <Text style={styles.wordBankTitle}>💡 Or tap words to build the sentence:</Text>
            <View style={styles.wordBankList}>
              {currentSentence.words.map((word, wIdx) => (
                <TouchableOpacity
                  key={`${word}-${wIdx}`}
                  style={styles.wordChip}
                  onPress={() => handleWordTap(word)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.wordChipText}>{word}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Feedback banner */}
          {feedback && (
            <View
              style={[
                styles.feedbackBox,
                feedback.type === 'success' ? styles.feedbackSuccess : styles.feedbackError,
              ]}
            >
              <Text
                style={[
                  styles.feedbackBoxText,
                  feedback.type === 'success' ? styles.feedbackSuccessText : styles.feedbackErrorText,
                ]}
              >
                {feedback.message}
              </Text>
            </View>
          )}

          {/* Action Buttons */}
          <View style={styles.modalActionRow}>
            <TouchableOpacity
              style={styles.checkButton}
              onPress={handleCheckSentence}
              activeOpacity={0.8}
            >
              <Icon name="done-all" size={20} color="#FFFFFF" style={styles.btnIcon} />
              <Text style={styles.checkButtonText}>Check Sentence</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.nextSentenceButton}
              onPress={handleNextInModal}
              activeOpacity={0.8}
            >
              <Text style={styles.nextSentenceButtonText}>
                {currentSentenceIndex < sentenceData.length - 1 ? 'Next' : 'Finish'}
              </Text>
              <Icon
                name={currentSentenceIndex < sentenceData.length - 1 ? 'arrow-forward' : 'check'}
                size={20}
                color="#FFFFFF"
                style={styles.btnIconRight}
              />
            </TouchableOpacity>
          </View>

          {/* Sentence Quick-Select Selector */}
          <View style={styles.quickSelectorBox}>
            <Text style={styles.quickSelectorTitle}>
              All Sentences ({completedSentences.length}/{sentenceData.length} Done):
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.quickSelectorList}>
              {sentenceData.map((item, idx) => {
                const isActive = idx === currentSentenceIndex;
                const isItemDone = completedSentences.includes(item.id);
                return (
                  <TouchableOpacity
                    key={item.id}
                    onPress={() => goToSentence(idx)}
                    style={[
                      styles.quickPill,
                      isActive && styles.quickPillActive,
                      isItemDone && styles.quickPillDone,
                    ]}
                  >
                    <Text
                      style={[
                        styles.quickPillText,
                        isActive && styles.quickPillTextActive,
                        isItemDone && styles.quickPillTextDone,
                      ]}
                    >
                      {item.emoji} {idx + 1}
                    </Text>
                  </TouchableOpacity>
                );
              })}
          <MascotFooterBanner
            prefix="Learn "
            keyword="English"
            subtitle="with Joy!"
            rightEmoji="📚"
            style={{ marginTop: 16, marginBottom: 8 }}
          />
            </ScrollView>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );

  const currentTopicConfig = topics.find((t) => t.id === selectedTopic);
  const currentTopicIndex = topics.findIndex((t) => t.id === selectedTopic);

  // ==============================================================
  // PAGE 1: MAIN HEADINGS OVERVIEW PAGE (when no topic is open)
  // ==============================================================
  if (!selectedTopic) {
    return (
      <View style={styles.rootContainer}>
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
          title={"Playful English"}
          subtitle={"Alphabet, Words, Sentences & Grammar!"}
          levelLabel="CLASS 1"
          onBack={() => {
                Vibration.vibrate(10);
                navigation.goBack();
              }}
          rightActions={<SubjectHeaderDoneButton classKey="class1" subjectKey="english" subjectName="Class 1 English" />}
          stats={[
            { icon: '', label: '📚 Grammar & Words' },
            { icon: '', label: '✨ Reading Fun' },
            { icon: '⭐', label: 'Class 1' },
          ]}
        />

        <ScrollView
          style={styles.container}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max(bottomInset + 20, 40) }]}
          showsVerticalScrollIndicator={false}
        >
          <SubjectProgressBanner classKey="class1" subjectKey="english" subjectName="English" />

          {/* Section Heading Banner */}
          <FadeSlideIn offsetY={10} duration={260}>
          <View style={styles.menuIntroBanner}>
            <Text style={styles.menuIntroEmoji}>📖✨</Text>
            <View style={styles.menuIntroTextWrap}>
              <Text style={styles.menuIntroTitle}>English Learning Chapters</Text>
              <Text style={styles.menuIntroSubtitle}>
                Tap any heading below to open its dedicated learning page:
              </Text>
            </View>
          </View>
          </FadeSlideIn>

          {/* 4 Interactive Main Headings Cards */}
          <View style={styles.headingsCardList}>
            {topics.map((topic, index) => {
              const isLocked = isTopicLocked(index, topic.id);
              const isCompleted = completedTopics.includes(String(topic.id));
              return (
                <FadeSlideIn key={topic.id} delay={index * 45} offsetY={12}><AnimatedPressable scaleTo={0.97}
                  activeOpacity={0.88}
                  onPress={() => {
                    if (isLocked) {
                      const prevTopic = index > 0 ? topics[index - 1] : null;
                      classProgressService.showLockedTopicAlert(
                        topic.name,
                        prevTopic?.name || 'Previous Topic'
                      );
                      return;
                    }
                    Vibration.vibrate(10);
                    setSelectedTopic(topic.id);
                    setCurrentQuestion(0);
                    setScore(0);
                    setShowAnswer(false);
                  }}
                  style={[
                    styles.mainHeadingCard,
                    { borderLeftColor: topic.color },
                    isLocked && styles.mainHeadingCardLocked,
                    isCompleted && styles.mainHeadingCardCompleted,
                  ]}
                >
                  <View style={styles.headingCardTop}>
                    <View style={[styles.headingIconCircle, { backgroundColor: isLocked ? '#E2E8F0' : `${topic.color}18` }]}>
                      <Text style={styles.headingEmoji}>{isLocked ? '🔒' : topic.emoji}</Text>
                    </View>
                    <View style={styles.headingTitleCol}>
                      <View style={styles.headingBadgeRow}>
                        <View style={[styles.chapterPill, { backgroundColor: isLocked ? '#E2E8F0' : `${topic.color}20` }]}>
                          <Text style={[styles.chapterPillText, { color: isLocked ? '#64748B' : topic.color }]}>
                            HEADING {index + 1}
                          </Text>
                        </View>
                        {isCompleted ? (
                          <View style={styles.completedPill}>
                            <Icon name="check-circle" size={13} color="#10B981" />
                            <Text style={styles.completedPillText}>Completed</Text>
                          </View>
                        ) : isLocked ? (
                          <View style={styles.lockedPill}>
                            <Icon name="lock" size={13} color="#94A3B8" />
                            <Text style={styles.lockedPillText}>Locked</Text>
                          </View>
                        ) : (
                          <View style={styles.openPill}>
                            <Text style={styles.openPillText}>▶️ Ready to Learn</Text>
                          </View>
                        )}
                      </View>
                      <Text style={[styles.headingNameText, isLocked && { color: '#64748B' }]}>
                        {topic.name} ({topic.hindiName})
                      </Text>
                      <Text style={styles.headingDescText}>{topic.description}</Text>
                    </View>
                  </View>

                  {/* Interactive Mini-Preview Widgets on the Card */}
                  {topic.id === 'alphabet' && (
                    <View style={styles.cardInteractivePreviewStrip}>
                      <Text style={styles.previewStripTitle}>🔤 Tap Letter to Hear:</Text>
                      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
                        {alphabetData.slice(0, 7).map((item) => (
                          <TouchableOpacity
                            key={item.letter}
                            style={styles.miniLetterPill}
                            onPress={() => {
                              Vibration.vibrate(8);
                            }}
                          >
                            <Text style={styles.miniLetterPillText}>{item.letter} {item.emoji}</Text>
                          </TouchableOpacity>
                        ))}
                      </ScrollView>
                    </View>
                  )}

                  {topic.id === 'words' && (
                    <View style={styles.cardInteractivePreviewStrip}>
                      <Text style={styles.previewStripTitle}>📝 Tap Word to Pronounce:</Text>
                      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
                        {wordData.slice(0, 5).map((item) => (
                          <TouchableOpacity
                            key={item.word}
                            style={styles.miniWordPill}
                            onPress={() => {
                              Vibration.vibrate(8);
                            }}
                          >
                            <Text style={styles.miniWordPillText}>{item.emoji} {item.word}</Text>
                          </TouchableOpacity>
                        ))}
                      </ScrollView>
                    </View>
                  )}

                  {topic.id === 'sentences' && (
                    <View style={styles.cardInteractivePreviewStrip}>
                      <Text style={styles.previewStripTitle}>💬 Listen to Sentence:</Text>
                      <View style={styles.miniSentencePill}>
                        <Text style={styles.miniSentencePillText}>"{sentenceData[0].text}"</Text>
                      </View>
                    </View>
                  )}

                  {topic.id === 'grammar' && (
                    <View style={styles.cardInteractivePreviewStrip}>
                      <Text style={styles.previewStripTitle}>🧠 Mini Challenge: Tap the Verb (Action Word):</Text>
                      <View style={{ flexDirection: 'row', gap: 8, marginTop: 2 }}>
                        <TouchableOpacity
                          style={[styles.miniChallengeBtn, grammarTeaserSolved && styles.miniChallengeBtnSuccess]}
                          onPress={() => {
                            setGrammarTeaserSolved(true);
                          }}
                        >
                          <Text style={[styles.miniChallengeBtnText, grammarTeaserSolved && { color: '#15803D' }]}>
                            💃 Dance {grammarTeaserSolved ? '⭐ Correct!' : ''}
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.miniChallengeBtn}
                          onPress={() => {
                            // Sound silenced per user request
                          }}
                        >
                          <Text style={styles.miniChallengeBtnText}>🪑 Table</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  )}

                  <View style={styles.headingCardFooter}>
                    <View style={styles.headingHighlightRow}>
                      <Text style={styles.headingHighlightText}>⭐ {topic.highlight}</Text>
                    </View>
                    <View style={[
                      styles.openPageBtn,
                      { backgroundColor: isLocked ? '#94A3B8' : (isCompleted ? '#10B981' : topic.color) }
                    ]}>
                      <Text style={styles.openPageBtnText}>
                        {isLocked ? 'Locked 🔒' : (isCompleted ? 'Review Page ➔' : 'Open Page ➔')}
                      </Text>
                    </View>
                  </View>
                </AnimatedPressable></FadeSlideIn>
              );
            })}
          </View>
        </ScrollView>
      </View>
    );
  }

  // ==============================================================
  // PAGE 2: DEDICATED TOPIC DETAIL PAGE (when a heading is clicked)
  // ==============================================================
  return (
    <View style={styles.rootContainer}>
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
          title={currentTopicConfig?.pageTitle || currentTopicConfig?.name}
          subtitle={currentTopicConfig?.pageSubtitle || 'Step-by-step learning'}
          levelLabel="CLASS 1"
          onBack={() => {
              Vibration.vibrate(8);
              setSelectedTopic(null);
            }}
          rightActions={<SubjectHeaderDoneButton classKey="class1" subjectKey="english" subjectName="Class 1 English" />}
          stats={[
            { icon: '', label: '📚 Grammar & Words' },
            { icon: '', label: '✨ Reading Fun' },
            { icon: '⭐', label: 'Class 1' },
          ]}
        />

      <ScrollView
        style={styles.container}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max(bottomInset + 20, 40) }]}
        keyboardShouldPersistTaps="always"
        keyboardDismissMode="none"
        showsVerticalScrollIndicator={false}
      >
        {/* Navigation Breadcrumb inside Topic Page */}
        <View style={styles.topicBreadcrumbBar}>
          <TouchableOpacity
            style={styles.backToMenuPill}
            onPress={() => {
              Vibration.vibrate(8);
              setSelectedTopic(null);
            }}
          >
            <Icon name="arrow-back" size={15} color="#FF3366" style={{ marginRight: 4 }} />
            <Text style={styles.backToMenuPillText}>All Headings</Text>
          </TouchableOpacity>
          <View style={styles.topicStepChip}>
            <Text style={styles.topicStepChipText}>
              Heading {currentTopicIndex + 1} of {topics.length} • {completedTopics.includes(String(selectedTopic)) ? '✅ Completed' : 'In Progress'}
            </Text>
          </View>
        </View>

        {selectedTopic === 'alphabet' && renderAlphabet()}
        {selectedTopic === 'words' && renderWords()}
        {selectedTopic === 'sentences' && renderSentences()}
        {selectedTopic === 'grammar' && renderGrammar()}

        {selectedTopic && (
          <TopicUnlockBar
            classKey="class1"
            subjectKey="english"
            topicId={selectedTopic}
            topicName={topics.find((t) => t.id === selectedTopic)?.name}
            nextTopicId={
              topics.findIndex((t) => t.id === selectedTopic) < topics.length - 1
                ? topics[topics.findIndex((t) => t.id === selectedTopic) + 1]?.id
                : null
            }
            nextTopicName={
              topics.findIndex((t) => t.id === selectedTopic) < topics.length - 1
                ? topics[topics.findIndex((t) => t.id === selectedTopic) + 1]?.name
                : ''
            }
            isCompleted={completedTopics.includes(String(selectedTopic))}
            isLastTopic={topics.findIndex((t) => t.id === selectedTopic) === topics.length - 1}
            totalTopicsCount={topics.length}
            accentColor={topics.find((t) => t.id === selectedTopic)?.color || '#FF69B4'}
            canUnlock={
              completedTopics.includes(String(selectedTopic)) ||
              (selectedTopic === 'alphabet' ? (activeAlphabetItem !== null || (savedWords && savedWords.length > 0)) :
               selectedTopic === 'words' ? (savedWords && savedWords.length >= 2) :
               selectedTopic === 'sentences' ? (completedSentences && completedSentences.length >= 3) :
               selectedTopic === 'grammar' ? (currentQuestion >= 3) : true)
            }
            contentProgress={
              selectedTopic === 'words'
                ? { completed: Math.min(2, savedWords.length), total: 2, label: 'Words Practiced' }
                : selectedTopic === 'sentences'
                ? { completed: Math.min(3, completedSentences.length), total: 3, label: 'Sentences Solved' }
                : selectedTopic === 'grammar'
                ? { completed: Math.min(grammarQuestions.length, currentQuestion + 1), total: grammarQuestions.length, label: 'Questions Solved' }
                : null
            }
            lockReason={
              selectedTopic === 'words'
                ? 'Please practice and save at least 2 words above before unlocking Sentences!'
                : selectedTopic === 'sentences'
                ? 'Please practice and solve at least 3 sentences in the practice modal before unlocking Grammar!'
                : selectedTopic === 'grammar'
                ? `Please answer grammar questions (${currentQuestion + 1}/${grammarQuestions.length} completed) to finish English!`
                : 'Please complete the learning activity above to unlock next topic!'
            }
            onComplete={(res, nextId) => {
              if (res?.completedTopics) {
                setCompletedTopics(res.completedTopics);
              } else {
                setCompletedTopics((prev) => (prev.includes(String(selectedTopic)) ? prev : [...prev, String(selectedTopic)]));
              }
              if (nextId) {
                setSelectedTopic(nextId);
              }
            }}
          />
        )}
      </ScrollView>
      {renderPracticeModal()}
      {renderAlphabetModal()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  scrollContent: {
    width: '100%',
    maxWidth: 860,
    alignSelf: 'center',
    paddingBottom: 36,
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    padding: 6,
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderRadius: 20,
  },
  headerTextContainer: {
    flex: 1,
    alignItems: 'center',
  },
  gradeBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    paddingHorizontal: 12,
    paddingVertical: 3.5,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    marginBottom: 4,
    alignSelf: 'center',
  },
  gradeBadgeText: {
    color: '#FF3366',
    fontSize: moderateScale(11),
    fontWeight: '800',
  },
  title: {
    fontSize: moderateScale(22),
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: moderateScale(12.5),
    color: '#FFF0F5',
    marginTop: 2,
    textAlign: 'center',
  },
  headerSpacer: {
    width: 38,
  },
  topicsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 6,
  },
  topicCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    marginBottom: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
  },
  selectedTopic: {
    backgroundColor: '#FFFFFF',
    elevation: 5,
    shadowOpacity: 0.12,
    shadowRadius: 6,
    transform: [{ scale: 1.02 }],
  },
  topicIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  topicName: {
    color: '#334155',
    fontSize: moderateScale(16.5),
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: 0.2,
  },
  selectedTopicName: {
    fontWeight: '900',
  },
  topicContainer: {
    marginHorizontal: 16,
    marginTop: 6,
    marginBottom: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 18,
    borderWidth: 1.5,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
  alphabetContainer: {
    backgroundColor: '#FFF0F5',
    borderColor: '#FF69B4',
  },
  alphabetLetterBox: {
    borderColor: '#FFFFFF',
    borderWidth: 1,
  },
  alphabetInput: {
    borderColor: '#FF69B4',
    backgroundColor: '#FFE5EC',
  },
  wordsContainer: {
    backgroundColor: '#E5F6FD',
    borderColor: '#4ECDC4',
  },
  wordsWordCard: {
    borderColor: '#FFFFFF',
    borderWidth: 1,
  },
  sentencesContainer: {
    backgroundColor: '#E3F2FD',
    borderColor: '#45B7D1',
  },
  sentencesSentenceCard: {
    backgroundColor: 'transparent',
    borderColor: '#45B7D1',
  },
  sentencesButton: {
    backgroundColor: '#45B7D1',
  },
  grammarContainer: {
    backgroundColor: '#EDE7F6',
    borderColor: '#A29BFE',
  },
  topicTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#2D3436',
    marginBottom: 15,
    textAlign: 'center',
  },
  alphabetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginBottom: 15,
  },
  letterBox: {
    width: 35,
    height: 35,
    borderRadius: 8,
    margin: 3,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  letterText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  inputContainerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 4,
  },
  backspaceIconBtn: {
    marginLeft: 10,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FFE4EC',
    justifyContent: 'center',
    alignItems: 'center',
  },
  practiceBtnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    gap: 10,
  },
  clearWordBtn: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  clearWordBtnText: {
    color: '#64748B',
    fontSize: moderateScale(13),
    fontWeight: '700',
  },
  savedFeedbackBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    borderColor: '#A7F3D0',
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    marginTop: 8,
    gap: 6,
  },
  savedFeedbackBadgeText: {
    color: '#047857',
    fontSize: moderateScale(13),
    fontWeight: '700',
  },
  practiceSection: {
    marginTop: 10,
    alignItems: 'center',
  },
  practiceTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3436',
    marginBottom: 10,
  },
  practiceInput: {
    width: 200,
    height: 60,
    borderWidth: 2,
    borderRadius: 10,
    fontSize: 20,
    color: '#2D3436',
    paddingHorizontal: 10,
  },
  nextButton: {
    marginTop: 12,
    backgroundColor: '#FF69B4',
    paddingVertical: 10,
    paddingHorizontal: 40,
    borderRadius: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  nextButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  savedWordsContainer: {
    marginTop: 20,
    width: '100%',
    alignItems: 'center',
  },
  savedWordsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3436',
    marginBottom: 10,
  },
  savedWordsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  savedWordText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  wordCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 10,
    marginBottom: 8,
    borderWidth: 1,
  },
  wordEmoji: {
    fontSize: 30,
    marginRight: 15,
  },
  wordInfo: {
    flex: 1,
  },
  wordText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  wordMeaning: {
    fontSize: 14,
    color: '#FFFFFF',
    opacity: 0.9,
  },
  sentenceCard: {
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
  },
  sentenceItem: {
    flexDirection: 'row',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginBottom: 6,
    alignItems: 'center',
  },
  sentenceNumber: {
    fontSize: 16,
    color: '#FFFFFF',
    marginRight: 10,
    width: 25,
    fontWeight: 'bold',
  },
  sentenceText: {
    fontSize: 16,
    color: '#FFFFFF',
    flex: 1,
    fontWeight: '500',
  },
  practiceButton: {
    padding: 15,
    borderRadius: 10,
    marginTop: 15,
    alignItems: 'center',
  },
  practiceButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  progressBar: {
    height: 6,
    backgroundColor: '#E0E0E0',
    borderRadius: 3,
    marginBottom: 15,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#A29BFE',
    borderRadius: 3,
  },
  scoreDisplay: {
    alignItems: 'center',
    marginBottom: 15,
  },
  scoreText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#A29BFE',
  },
  questionText: {
    fontSize: 18,
    color: '#2D3436',
    marginBottom: 20,
    textAlign: 'center',
  },
  optionsContainer: {
    marginBottom: 15,
  },
  optionButton: {
    padding: 12,
    borderRadius: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  correctOption: {
    backgroundColor: '#4ECDC4',
    borderColor: '#4ECDC4',
  },
  wrongOption: {
    backgroundColor: '#FF6B6B',
    borderColor: '#FF6B6B',
  },
  optionText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  feedbackContainer: {
    alignItems: 'center',
    marginTop: 10,
  },
  feedbackText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4ECDC4',
  },
  welcomeContainer: {
    marginHorizontal: 16,
    marginTop: 10,
    marginBottom: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
  },
  welcomeEmoji: {
    fontSize: 50,
    marginBottom: 10,
  },
  welcomeText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1E293B',
  },
  welcomeSubtext: {
    fontSize: 16,
    color: '#64748B',
    marginTop: 5,
  },
  rootContainer: {
    flex: 1,
    backgroundColor: '#ECE4FF',
  },
  completedBadge: {
    marginLeft: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  practiceItemIcon: {
    marginLeft: 6,
    padding: 3,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
  },
  buttonIcon: {
    marginRight: 8,
  },
  btnIcon: {
    marginRight: 6,
  },
  btnIconRight: {
    marginLeft: 6,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#F4F7FD',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#45B7D1',
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
  modalBackButton: {
    padding: 6,
  },
  modalHeaderTitleBox: {
    flex: 1,
    alignItems: 'center',
  },
  modalHeaderTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  modalHeaderSubtitle: {
    fontSize: 13,
    color: '#E0F7FA',
    marginTop: 2,
  },
  modalHeaderSpacer: {
    width: 38,
  },
  modalProgressBar: {
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    width: '100%',
  },
  modalProgressFill: {
    height: '100%',
    backgroundColor: '#2ECC71',
  },
  modalScroll: {
    flex: 1,
  },
  modalScrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  targetCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  targetHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  targetEmoji: {
    fontSize: 32,
    marginRight: 12,
  },
  targetTextContainer: {
    flex: 1,
  },
  targetLabel: {
    fontSize: 12,
    color: '#636E72',
    textTransform: 'uppercase',
    fontWeight: '600',
    marginBottom: 2,
  },
  targetSentence: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2D3436',
  },
  donePill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#E8F8F5',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
    marginTop: 10,
  },
  donePillText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#2ECC71',
    marginLeft: 6,
  },
  notebookCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  notebookHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  notebookHeaderTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2D3436',
    flex: 1,
    marginLeft: 6,
  },
  clearTouch: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: '#FDEDEC',
  },
  clearTouchText: {
    fontSize: 12,
    color: '#E74C3C',
    fontWeight: '600',
    marginLeft: 4,
  },
  notebookLinesWrapper: {
    backgroundColor: '#FFFDE7',
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
    paddingHorizontal: 12,
    paddingVertical: 8,
    position: 'relative',
    minHeight: 80,
    justifyContent: 'center',
  },
  guideLineBlueDashed: {
    position: 'absolute',
    left: 8,
    right: 8,
    height: 1,
    backgroundColor: 'rgba(52, 152, 219, 0.25)',
  },
  guideLineBlue: {
    position: 'absolute',
    left: 8,
    right: 8,
    height: 1,
    backgroundColor: 'rgba(52, 152, 219, 0.35)',
  },
  notebookInput: {
    fontSize: 18,
    color: '#2D3436',
    fontWeight: '500',
    lineHeight: 26,
    paddingVertical: 6,
  },
  wordBankContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  wordBankTitle: {
    fontSize: 13,
    color: '#334155',
    fontWeight: '700',
    marginBottom: 10,
  },
  wordBankList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  wordChip: {
    backgroundColor: '#45B7D1',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    marginRight: 8,
    marginBottom: 8,
  },
  wordChipText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  feedbackBox: {
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    alignItems: 'center',
  },
  feedbackSuccess: {
    backgroundColor: '#D4EFDF',
    borderWidth: 1,
    borderColor: '#2ECC71',
  },
  feedbackError: {
    backgroundColor: '#FADBD8',
    borderWidth: 1,
    borderColor: '#E74C3C',
  },
  feedbackBoxText: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  feedbackSuccessText: {
    color: '#196F3D',
  },
  feedbackErrorText: {
    color: '#922B21',
  },
  modalActionRow: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  checkButton: {
    flex: 1,
    backgroundColor: '#2ECC71',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    elevation: 2,
    marginRight: 10,
  },
  checkButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  nextSentenceButton: {
    flex: 1,
    backgroundColor: '#6C48DF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    elevation: 2,
  },
  nextSentenceButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  quickSelectorBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  quickSelectorTitle: {
    fontSize: 13,
    color: '#334155',
    fontWeight: '700',
    marginBottom: 8,
  },
  quickSelectorList: {
    flexDirection: 'row',
    paddingVertical: 4,
  },
  quickPill: {
    backgroundColor: '#F1F5F9',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  quickPillActive: {
    backgroundColor: '#45B7D1',
    borderColor: '#45B7D1',
  },
  quickPillDone: {
    borderColor: '#2ECC71',
    backgroundColor: '#E8F8F5',
  },
  quickPillText: {
    color: '#64748B',
    fontSize: 13,
    fontWeight: '600',
  },
  quickPillTextActive: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  quickPillTextDone: {
    color: '#2ECC71',
  },
  restartQuizButton: {
    marginTop: 16,
    backgroundColor: '#6C48DF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 14,
    elevation: 3,
    shadowColor: '#6C48DF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  restartQuizButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  headingsMenuContainer: {
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  menuIntroBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 14,
    marginBottom: 12,
    padding: 15,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: '#E0E7FF',
    elevation: 4,
    shadowColor: '#4338CA',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  menuIntroEmoji: {
    fontSize: moderateScale(30),
    marginRight: 13,
  },
  menuIntroTextWrap: {
    flex: 1,
  },
  menuIntroTitle: {
    fontSize: moderateScale(16),
    fontWeight: '900',
    color: '#0F172A',
    letterSpacing: 0.3,
  },
  menuIntroSubtitle: {
    fontSize: moderateScale(12),
    fontWeight: '600',
    color: '#6366F1',
    marginTop: 3,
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
  topicBreadcrumbBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    marginBottom: 8,
  },
  backToMenuPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFE4EC',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  backToMenuPillText: {
    fontSize: moderateScale(11),
    fontWeight: '800',
    color: '#FF3366',
  },
  topicStepChip: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  topicStepChipText: {
    fontSize: moderateScale(11),
    fontWeight: '700',
    color: '#475569',
  },
  alphabetSpotlightCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF0F5',
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1.5,
    borderColor: '#FFB3C6',
  },
  spotlightEmojiCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  spotlightEmoji: {
    fontSize: moderateScale(24),
  },
  spotlightTextCol: {
    flex: 1,
  },
  spotlightLetterTitle: {
    fontSize: moderateScale(15),
    fontWeight: '800',
    color: '#1E293B',
  },
  spotlightPhonicsSubtitle: {
    fontSize: moderateScale(12),
    color: '#FF3366',
    fontWeight: '700',
    marginTop: 1,
  },
  spotlightListenBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF3366',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 4,
  },
  spotlightListenBtnText: {
    fontSize: moderateScale(11),
    fontWeight: '800',
    color: '#FFFFFF',
  },
  caseToggleRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 12,
  },
  caseToggleBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  caseToggleBtnActive: {
    backgroundColor: '#FF3366',
    borderColor: '#FF3366',
  },
  caseToggleBtnText: {
    fontSize: moderateScale(11.5),
    fontWeight: '700',
    color: '#64748B',
  },
  caseToggleBtnTextActive: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  letterEmojiSub: {
    fontSize: moderateScale(12),
    marginTop: 2,
  },
  presetWordRow: {
    marginTop: 12,
    marginBottom: 8,
  },
  presetWordLabel: {
    fontSize: moderateScale(12),
    fontWeight: '800',
    color: '#475569',
    marginBottom: 6,
  },
  presetWordChip: {
    backgroundColor: '#FFF0F5',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FFB3C6',
  },
  presetWordChipText: {
    fontSize: moderateScale(12),
    fontWeight: '800',
    color: '#FF3366',
  },
  interactiveInstructionBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#86EFAC',
    marginBottom: 12,
    gap: 8,
  },
  interactiveInstructionEmoji: {
    fontSize: moderateScale(18),
  },
  interactiveInstructionText: {
    flex: 1,
    fontSize: moderateScale(11.5),
    color: '#15803D',
    fontWeight: '700',
    lineHeight: 16,
  },
  listenPillSmall: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    gap: 3,
  },
  listenPillSmallText: {
    fontSize: moderateScale(10),
    fontWeight: '800',
    color: '#FFFFFF',
  },
  sentenceSpeakerBtn: {
    padding: 6,
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: 14,
    marginRight: 8,
  },
  sentencePracticeTouch: {
    marginLeft: 6,
  },
  questionCardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  questionSpeakerBtn: {
    padding: 6,
    backgroundColor: '#EDE9FE',
    borderRadius: 14,
    marginLeft: 8,
  },
  cardInteractivePreviewStrip: {
    marginTop: 10,
    padding: 10,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  previewStripTitle: {
    fontSize: moderateScale(11),
    fontWeight: '800',
    color: '#475569',
    marginBottom: 6,
  },
  miniLetterPill: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FFB3C6',
  },
  miniLetterPillText: {
    fontSize: moderateScale(11),
    fontWeight: '800',
    color: '#FF3366',
  },
  miniWordPill: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#86EFAC',
  },
  miniWordPillText: {
    fontSize: moderateScale(11),
    fontWeight: '700',
    color: '#059669',
  },
  miniSentencePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#BAE6FD',
  },
  miniSentencePillText: {
    fontSize: moderateScale(11),
    fontWeight: '700',
    color: '#0284C7',
  },
  miniChallengeBtn: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#C4B5FD',
  },
  miniChallengeBtnSuccess: {
    backgroundColor: '#DCFCE7',
    borderColor: '#86EFAC',
  },
  miniChallengeBtnText: {
    fontSize: moderateScale(11),
    fontWeight: '800',
    color: '#7C3AED',
  },
  wordSpotlightCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#C7D2FE',
    elevation: 3,
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
  },
  wordSpotlightEmojiWrap: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  wordSpotlightEmoji: {
    fontSize: 32,
  },
  wordSpotlightBody: {
    flex: 1,
  },
  wordSpotlightBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  wordSpotlightBadge: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#4F46E5',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  wordSpotlightAudioBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4F46E5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
    gap: 4,
  },
  wordSpotlightAudioText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  wordSpotlightTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1E1B4B',
  },
  wordSpotlightMeaning: {
    fontSize: 12.5,
    color: '#475569',
    marginTop: 2,
    lineHeight: 17,
  },
  wordCardActive: {
    borderWidth: 2,
    borderColor: '#4F46E5',
    transform: [{ scale: 1.01 }],
  },
  listenPillSmallActive: {
    backgroundColor: '#4338CA',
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
  // Modern Class 1 Alphabet Container & Nursery-Matching Card Styles
  alphabetContainerModern: {
    backgroundColor: '#F5F3FF',
    borderColor: '#DDD6FE',
  },
  alphabetHelperSubtitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#5B21B6',
    textAlign: 'center',
    marginTop: -8,
    marginBottom: 14,
  },
  alphabetSpotlightCardModern: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 12,
    marginBottom: 14,
    borderWidth: 1.5,
    borderColor: '#DDD6FE',
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
    gap: 12,
  },
  spotlightEmojiCircleModern: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#F3E8FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  spotlightLetterTitleModern: {
    fontSize: 17,
    fontWeight: '900',
    color: '#1E1B4B',
  },
  spotlightPhonicsSubtitleModern: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#6D28D9',
    marginTop: 2,
  },
  spotlightPracticePill: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  caseToggleBtnActiveModern: {
    backgroundColor: '#7C3AED',
    borderColor: '#7C3AED',
  },
  nurseryGridWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginBottom: 18,
  },
  nurseryCardAnimWrapper: {
    borderRadius: 18,
  },
  nurseryCardOuter: {
    flex: 1,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 8,
    elevation: 4,
  },
  nurseryCardFace: {
    flex: 1,
    borderRadius: 18,
    overflow: 'hidden',
    justifyContent: 'space-between',
    paddingTop: 5,
    paddingBottom: 6,
    paddingHorizontal: 6,
  },
  nurseryCardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 22,
  },
  nurseryLetterText: {
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  nurserySpeakerBadge: {
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#1D4ED8',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.25,
    shadowRadius: 2,
    elevation: 2,
  },
  nurseryCenterShowcase: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nurseryCardBottomPanel: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  nurseryWordText: {
    color: '#1E293B',
    fontWeight: '800',
    textAlign: 'center',
  },
  nurseryHindiText: {
    color: '#475569',
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 1,
  },
  // Alphabet Learning & Writing Popup Styles
  alphaModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.62)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  alphaModalCard: {
    width: '100%',
    maxWidth: 460,
    maxHeight: '90%',
    backgroundColor: '#FFFFFF',
    borderRadius: 26,
    overflow: 'hidden',
    shadowColor: '#1E1B4B',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.28,
    shadowRadius: 20,
    elevation: 12,
  },
  alphaModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  alphaModalHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    minWidth: 0,
    paddingRight: 8,
  },
  alphaModalHeaderTextWrap: {
    flex: 1,
    minWidth: 0,
  },
  alphaModalLetterBadge: {
    backgroundColor: 'rgba(255,255,255,0.22)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  alphaModalLetterBadgeText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '900',
  },
  alphaModalHeaderTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  alphaModalHeaderSub: {
    color: '#EDE9FE',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 1,
  },
  alphaModalHeaderActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  alphaModalIconBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  alphaModalBody: {
    padding: 16,
    gap: 12,
  },
  alphaModalShowcase: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    padding: 14,
    borderWidth: 1.5,
    gap: 14,
  },
  alphaModalIllustBox: {
    width: 82,
    height: 82,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  alphaModalEmoji: {
    fontSize: 54,
    textAlign: 'center',
  },
  alphaModalWordCol: {
    flex: 1,
    minWidth: 0,
  },
  alphaModalBigLetter: {
    fontSize: 22,
    fontWeight: '900',
  },
  alphaModalForText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#64748B',
  },
  alphaModalWordTitle: {
    fontSize: 26,
    fontWeight: '900',
    marginTop: 2,
  },
  alphaModalSentence: {
    fontSize: 12,
    color: '#475569',
    marginTop: 4,
    lineHeight: 16,
  },
  alphaInstructionPill: {
    backgroundColor: '#F5F3FF',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#DDD6FE',
  },
  alphaInstructionText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#5B21B6',
    textAlign: 'center',
  },
  writingCanvasBox: {
    height: 150,
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 2,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  writingGuideLines: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'space-evenly',
    paddingVertical: 22,
  },
  guideLine: {
    height: 1,
    width: '100%',
  },
  alphaGuideLineRed: {
    backgroundColor: 'rgba(244, 63, 94, 0.28)',
  },
  alphaGuideLineBlue: {
    backgroundColor: 'rgba(59, 130, 246, 0.28)',
  },
  writingGuideWordWrap: {
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  writingGuideWordText: {
    fontSize: 54,
    fontWeight: '800',
    color: 'rgba(148, 163, 184, 0.34)',
    letterSpacing: 3,
    textAlign: 'center',
  },
  writingHintPill: {
    position: 'absolute',
    bottom: 8,
    backgroundColor: 'rgba(245, 243, 255, 0.92)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
  },
  writingHintText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#6D28D9',
  },
  alphaCanvasBtnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  alphaCanvasSecondaryBtn: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: 12,
  },
  alphaCanvasAgainBtn: {
    flex: 1.25,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: '#F5F3FF',
    borderWidth: 1,
    borderColor: '#DDD6FE',
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: 12,
  },
  alphaCanvasSaveBtn: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: '#7C3AED',
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: 12,
  },
  alphaCanvasBtnText: {
    fontSize: 12.5,
    fontWeight: '800',
  },
  alphaModalNavFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#F8FAFC',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  alphaNavBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 14,
    backgroundColor: '#EDE9FE',
  },
  alphaNavBtnText: {
    color: '#5B21B6',
    fontSize: 13.5,
    fontWeight: '800',
  },
  alphaNavBtnPrimary: {
    backgroundColor: '#7C3AED',
  },
  alphaNavBtnPrimaryText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '800',
  },
  alphaNavCounterPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  alphaNavCounterText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#475569',
  },
  alphaModeSwitchRow: {
    flexDirection: 'row',
    gap: 8,
  },
  alphaModeSwitchBtn: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  alphaModeSwitchBtnActive: {
    backgroundColor: '#7C3AED',
    borderColor: '#7C3AED',
  },
  alphaModeSwitchText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#475569',
  },
  alphaModeSwitchTextActive: {
    color: '#FFFFFF',
  },
  alphaTypeBox: {
    gap: 8,
  },
  alphaTypeInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 2,
    borderRadius: 16,
    paddingHorizontal: 14,
    minHeight: 56,
  },
  alphaTypeInput: {
    flex: 1,
    fontSize: 22,
    fontWeight: '800',
    color: '#1E1B4B',
    paddingVertical: 10,
  },
  alphaTypeClearIcon: {
    padding: 6,
  },
  alphaTypeMatchPill: {
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 7,
    alignItems: 'center',
  },
  alphaTypeMatchSuccess: {
    backgroundColor: '#DCFCE7',
    borderWidth: 1,
    borderColor: '#86EFAC',
  },
  alphaTypeMatchHint: {
    backgroundColor: '#F5F3FF',
    borderWidth: 1,
    borderColor: '#DDD6FE',
  },
  alphaTypeMatchText: {
    fontSize: 12.5,
    fontWeight: '800',
    textAlign: 'center',
  },
  vowelFilterRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 10,
  },
  vowelFilterChip: {
    flex: 1,
    paddingVertical: 7,
    paddingHorizontal: 6,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DDD6FE',
    alignItems: 'center',
  },
  vowelFilterChipActive: {
    backgroundColor: '#5B21B6',
    borderColor: '#5B21B6',
  },
  vowelFilterText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#5B21B6',
  },
  vowelFilterTextActive: {
    color: '#FFFFFF',
  },
  subTabRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 14,
  },
  subTabPill: {
    flex: 1,
    paddingVertical: 9,
    paddingHorizontal: 6,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#BAE6FD',
    alignItems: 'center',
  },
  subTabPillActive: {
    backgroundColor: '#0284C7',
    borderColor: '#0284C7',
  },
  subTabText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#0369A1',
  },
  subTabTextActive: {
    color: '#FFFFFF',
  },
  curriculumSectionBox: {
    gap: 10,
  },
  cvcFamilyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    borderLeftWidth: 5,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cvcFamilyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  cvcFamilyEmoji: {
    fontSize: 22,
  },
  cvcFamilyTitle: {
    fontSize: 15,
    fontWeight: '900',
  },
  cvcWordsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  cvcWordChip: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  cvcWordChipText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#1E293B',
  },
  sightWordsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
  },
  sightWordChip: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#7DD3FC',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  sightWordText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0369A1',
  },
  puzzleCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: '#BAE6FD',
  },
  puzzleTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  puzzleEmoji: {
    fontSize: 26,
  },
  puzzlePattern: {
    fontSize: 19,
    fontWeight: '900',
    letterSpacing: 2,
    color: '#1E293B',
  },
  puzzleOptionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  puzzleOptBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
  },
  puzzleOptCorrect: {
    backgroundColor: '#10B981',
  },
  puzzleOptWrong: {
    backgroundColor: '#EF4444',
  },
  puzzleOptText: {
    fontSize: 15,
    fontWeight: '900',
    color: '#334155',
  },
  articlesCard: {
    marginTop: 14,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1.5,
    borderColor: '#BAE6FD',
    gap: 8,
  },
  articlesTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: '#0369A1',
  },
  articlesSubtitle: {
    fontSize: 12.5,
    color: '#475569',
    lineHeight: 17,
  },
  articleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  articlePrompt: {
    fontSize: 15,
    fontWeight: '800',
    color: '#1E293B',
  },
  articleBtnGroup: {
    flexDirection: 'row',
    gap: 6,
  },
  articleBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
  },
  articleBtnText: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#334155',
  },
  compPassage: {
    fontSize: 13.5,
    lineHeight: 20,
    color: '#1E293B',
    backgroundColor: '#F0F9FF',
    padding: 10,
    borderRadius: 12,
  },
  compQuestion: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0F172A',
  },
  grammarConceptsWrap: {
    gap: 8,
    marginBottom: 14,
  },
  grammarConceptCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    borderLeftWidth: 5,
    borderWidth: 1,
    borderColor: '#DDD6FE',
  },
  grammarConceptTitle: {
    fontSize: 15,
    fontWeight: '900',
    color: '#1E1B4B',
  },
  grammarConceptDesc: {
    fontSize: 12.5,
    color: '#475569',
    marginTop: 2,
  },
  grammarConceptEx: {
    fontSize: 12.5,
    fontWeight: '800',
    marginTop: 4,
  },
});

export default Class1EnglishScreen;