// src/screens/lkg/phonics/LkgPhonicsScreen.jsx
import React, { useState, useRef, useEffect, useMemo, useCallback, memo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  FlatList,
  StyleSheet,
  Animated,
  Vibration,
  useWindowDimensions,
  Modal,
  TouchableWithoutFeedback,
  StatusBar,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import SoundHelper from '../../../utils/SoundHelper';
import { useScreenInsets } from '../../../hooks/useScreenInsets';
import { AnimatedPressable } from '../../../components/AnimatedUI';
import ModernNurseryHeader from '../../../components/ModernNurseryHeader';
import MascotFooterBanner from '../../../components/MascotFooterBanner';
import { moderateScale } from '../../../utils/responsive';
import classProgressService from '../../../services/classProgressService';


// ==========================================
// COMPREHENSIVE PHONICS WORDS (A to Z)
// Multiple simple, LKG-friendly English words
// ==========================================
const PHONICS_DATA = [
  {
    letter: 'A',
    color: '#FF6B6B',
    bgPastel: '#FFF0F0',
    borderColor: '#FFCCD5',
    gradient: ['#FFE8EC', '#FFF5F7'],
    accentGradient: ['#FF6B8B', '#FF8E53'],
    accentColor: '#FF6B8B',
    words: [
      { word: 'Apple', emoji: '🍎' },
      { word: 'Ant', emoji: '🐜' },
      { word: 'Aeroplane', emoji: '✈️' },
      { word: 'Alligator', emoji: '🐊' },
    ],
  },
  {
    letter: 'B',
    color: '#4ECDC4',
    bgPastel: '#F0FBF9',
    borderColor: '#B2EBF2',
    gradient: ['#E6FAF7', '#F3FCFB'],
    accentGradient: ['#4ECDC4', '#26D0CE'],
    accentColor: '#20BF6B',
    words: [
      { word: 'Ball', emoji: '⚽' },
      { word: 'Bat', emoji: '🦇' },
      { word: 'Banana', emoji: '🍌' },
      { word: 'Bus', emoji: '🚌' },
    ],
  },
  {
    letter: 'C',
    color: '#45B7D1',
    bgPastel: '#F0F8FC',
    borderColor: '#BAE6FD',
    gradient: ['#E6F4FA', '#F2F9FD'],
    accentGradient: ['#45B7D1', '#2D9CDB'],
    accentColor: '#0984E3',
    words: [
      { word: 'Cat', emoji: '🐱' },
      { word: 'Car', emoji: '🚗' },
      { word: 'Cake', emoji: '🎂' },
      { word: 'Cow', emoji: '🐮' },
    ],
  },
  {
    letter: 'D',
    color: '#96CEB4',
    bgPastel: '#F2FAF6',
    borderColor: '#BBF7D0',
    gradient: ['#E8F6F0', '#F4FBF8'],
    accentGradient: ['#96CEB4', '#2ECC71'],
    accentColor: '#00B894',
    words: [
      { word: 'Dog', emoji: '🐶' },
      { word: 'Duck', emoji: '🦆' },
      { word: 'Doll', emoji: '🪆' },
      { word: 'Drum', emoji: '🥁' },
    ],
  },
  {
    letter: 'E',
    color: '#FFA502',
    bgPastel: '#FFF9EE',
    borderColor: '#FED7AA',
    gradient: ['#FFF3DE', '#FFF8EC'],
    accentGradient: ['#FFA502', '#FF7F50'],
    accentColor: '#F39C12',
    words: [
      { word: 'Elephant', emoji: '🐘' },
      { word: 'Egg', emoji: '🥚' },
      { word: 'Eagle', emoji: '🦅' },
      { word: 'Ear', emoji: '👂' },
    ],
  },
  {
    letter: 'F',
    color: '#DDA0DD',
    bgPastel: '#FAF2FA',
    borderColor: '#F3C4FB',
    gradient: ['#F7E9F7', '#FCF4FC'],
    accentGradient: ['#BA68C8', '#9B59B6'],
    accentColor: '#9B59B6',
    words: [
      { word: 'Fish', emoji: '🐟' },
      { word: 'Fan', emoji: '🪭' },
      { word: 'Fox', emoji: '🦊' },
      { word: 'Frog', emoji: '🐸' },
    ],
  },
  {
    letter: 'G',
    color: '#FF9FF3',
    bgPastel: '#FFF2FD',
    borderColor: '#FBCFE8',
    gradient: ['#FFE8FB', '#FFF4FD'],
    accentGradient: ['#FF9FF3', '#FD79A8'],
    accentColor: '#E84393',
    words: [
      { word: 'Grapes', emoji: '🍇' },
      { word: 'Goat', emoji: '🐐' },
      { word: 'Girl', emoji: '👧' },
      { word: 'Gift', emoji: '🎁' },
    ],
  },
  {
    letter: 'H',
    color: '#54A0FF',
    bgPastel: '#F0F6FF',
    borderColor: '#BFDBFE',
    gradient: ['#E5F0FF', '#F2F7FF'],
    accentGradient: ['#54A0FF', '#2E86DE'],
    accentColor: '#2E86DE',
    words: [
      { word: 'Hat', emoji: '🎩' },
      { word: 'Horse', emoji: '🐴' },
      { word: 'House', emoji: '🏠' },
      { word: 'Hand', emoji: '✋' },
    ],
  },
  {
    letter: 'I',
    color: '#00CEC9',
    bgPastel: '#EDFCFC',
    borderColor: '#A5F3FC',
    gradient: ['#E0F9F9', '#F0FCFC'],
    accentGradient: ['#00CEC9', '#0984E3'],
    accentColor: '#00CEC9',
    words: [
      { word: 'Ice Cream', emoji: '🍦' },
      { word: 'Igloo', emoji: '🧊' },
      { word: 'Island', emoji: '🏝️' },
      { word: 'Ink', emoji: '🖋️' },
    ],
  },
  {
    letter: 'J',
    color: '#FF6348',
    bgPastel: '#FFF2F0',
    borderColor: '#FECACA',
    gradient: ['#FFE7E3', '#FFF4F2'],
    accentGradient: ['#FF6348', '#EE5253'],
    accentColor: '#EE5253',
    words: [
      { word: 'Juice', emoji: '🧃' },
      { word: 'Jam', emoji: '🍓' },
      { word: 'Jug', emoji: '🏺' },
      { word: 'Jacket', emoji: '🧥' },
    ],
  },
  {
    letter: 'K',
    color: '#FD79A8',
    bgPastel: '#FFF0F6',
    borderColor: '#FBCFE8',
    gradient: ['#FFE4F0', '#FFF3F8'],
    accentGradient: ['#FD79A8', '#E84393'],
    accentColor: '#FD79A8',
    words: [
      { word: 'Kite', emoji: '🪁' },
      { word: 'King', emoji: '👑' },
      { word: 'Kangaroo', emoji: '🦘' },
      { word: 'Key', emoji: '🔑' },
    ],
  },
  {
    letter: 'L',
    color: '#00B894',
    bgPastel: '#EDFAF5',
    borderColor: '#A7F3D0',
    gradient: ['#E1F7EF', '#F0FAF6'],
    accentGradient: ['#00B894', '#00A86B'],
    accentColor: '#00A86B',
    words: [
      { word: 'Lion', emoji: '🦁' },
      { word: 'Leaf', emoji: '🍃' },
      { word: 'Lemon', emoji: '🍋' },
      { word: 'Lamp', emoji: '💡' },
    ],
  },
  {
    letter: 'M',
    color: '#0984E3',
    bgPastel: '#EDF5FC',
    borderColor: '#BAE6FD',
    gradient: ['#DFEEFA', '#F0F6FC'],
    accentGradient: ['#0984E3', '#0652DD'],
    accentColor: '#0984E3',
    words: [
      { word: 'Mango', emoji: '🥭' },
      { word: 'Monkey', emoji: '🐒' },
      { word: 'Moon', emoji: '🌙' },
      { word: 'Milk', emoji: '🥛' },
    ],
  },
  {
    letter: 'N',
    color: '#10AC84',
    bgPastel: '#EBF8F4',
    borderColor: '#A7F3D0',
    gradient: ['#DEF3EC', '#EEF9F5'],
    accentGradient: ['#10AC84', '#1DD1A1'],
    accentColor: '#10AC84',
    words: [
      { word: 'Nest', emoji: '🪹' },
      { word: 'Net', emoji: '🥅' },
      { word: 'Nut', emoji: '🥜' },
      { word: 'Nose', emoji: '👃' },
    ],
  },
  {
    letter: 'O',
    color: '#FF9F43',
    bgPastel: '#FFF6EE',
    borderColor: '#FED7AA',
    gradient: ['#FFEEDC', '#FFF7F0'],
    accentGradient: ['#FF9F43', '#EE5A24'],
    accentColor: '#EE5A24',
    words: [
      { word: 'Orange', emoji: '🍊' },
      { word: 'Owl', emoji: '🦉' },
      { word: 'Octopus', emoji: '🐙' },
      { word: 'Onion', emoji: '🧅' },
    ],
  },
  {
    letter: 'P',
    color: '#2ED573',
    bgPastel: '#EFFBF3',
    borderColor: '#BBF7D0',
    gradient: ['#E2F8EB', '#F2FCF5'],
    accentGradient: ['#2ED573', '#10AC84'],
    accentColor: '#2ED573',
    words: [
      { word: 'Parrot', emoji: '🦜' },
      { word: 'Pen', emoji: '🖊️' },
      { word: 'Pencil', emoji: '✏️' },
      { word: 'Pig', emoji: '🐷' },
    ],
  },
  {
    letter: 'Q',
    color: '#A29BFE',
    bgPastel: '#F4F3FF',
    borderColor: '#DDD6FE',
    gradient: ['#ECE9FE', '#F6F5FF'],
    accentGradient: ['#A29BFE', '#6C5CE7'],
    accentColor: '#6C5CE7',
    words: [
      { word: 'Queen', emoji: '👑' },
      { word: 'Quilt', emoji: '🧵' },
      { word: 'Quill', emoji: '🪶' },
      { word: 'Quick', emoji: '⚡' },
    ],
  },
  {
    letter: 'R',
    color: '#FF7675',
    bgPastel: '#FFF2F2',
    borderColor: '#FECACA',
    gradient: ['#FFE6E6', '#FFF4F4'],
    accentGradient: ['#FF7675', '#D63031'],
    accentColor: '#D63031',
    words: [
      { word: 'Rabbit', emoji: '🐰' },
      { word: 'Rose', emoji: '🌹' },
      { word: 'Ring', emoji: '💍' },
      { word: 'Rainbow', emoji: '🌈' },
    ],
  },
  {
    letter: 'S',
    color: '#F1C40F',
    bgPastel: '#FFFCEB',
    borderColor: '#FEF08A',
    gradient: ['#FFF8D1', '#FFFDEE'],
    accentGradient: ['#F1C40F', '#F39C12'],
    accentColor: '#F39C12',
    words: [
      { word: 'Sun', emoji: '☀️' },
      { word: 'Star', emoji: '⭐' },
      { word: 'Ship', emoji: '🚢' },
      { word: 'Snake', emoji: '🐍' },
    ],
  },
  {
    letter: 'T',
    color: '#E67E22',
    bgPastel: '#FEF6EF',
    borderColor: '#FED7AA',
    gradient: ['#FDEEDF', '#FEF7F2'],
    accentGradient: ['#E67E22', '#D35400'],
    accentColor: '#D35400',
    words: [
      { word: 'Tiger', emoji: '🐯' },
      { word: 'Tree', emoji: '🌳' },
      { word: 'Train', emoji: '🚂' },
      { word: 'Tomato', emoji: '🍅' },
    ],
  },
  {
    letter: 'U',
    color: '#6C5CE7',
    bgPastel: '#F3F1FD',
    borderColor: '#DDD6FE',
    gradient: ['#E9E5FC', '#F5F3FD'],
    accentGradient: ['#6C5CE7', '#5B32F0'],
    accentColor: '#6C5CE7',
    words: [
      { word: 'Umbrella', emoji: '☂️' },
      { word: 'Unicorn', emoji: '🦄' },
      { word: 'Urn', emoji: '🏺' },
      { word: 'Uncle', emoji: '👨' },
    ],
  },
  {
    letter: 'V',
    color: '#1B9CFC',
    bgPastel: '#EFF7FF',
    borderColor: '#BAE6FD',
    gradient: ['#E1F0FE', '#F2F8FF'],
    accentGradient: ['#1B9CFC', '#0984E3'],
    accentColor: '#0984E3',
    words: [
      { word: 'Van', emoji: '🚐' },
      { word: 'Vase', emoji: '🏺' },
      { word: 'Violin', emoji: '🎻' },
      { word: 'Vegetables', emoji: '🥕' },
    ],
  },
  {
    letter: 'W',
    color: '#26DE81',
    bgPastel: '#F0FCF5',
    borderColor: '#BBF7D0',
    gradient: ['#E2FAEC', '#F3FCF6'],
    accentGradient: ['#26DE81', '#20BF6B'],
    accentColor: '#20BF6B',
    words: [
      { word: 'Watch', emoji: '⌚' },
      { word: 'Watermelon', emoji: '🍉' },
      { word: 'Window', emoji: '🪟' },
      { word: 'Wheel', emoji: '🛞' },
    ],
  },
  {
    letter: 'X',
    color: '#E056FD',
    bgPastel: '#FCF1FF',
    borderColor: '#F5D0FE',
    gradient: ['#F9E0FE', '#FDF4FF'],
    accentGradient: ['#E056FD', '#BE2EDD'],
    accentColor: '#BE2EDD',
    words: [
      { word: 'Xylophone', emoji: '🎹' },
      { word: 'X-ray', emoji: '🩻' },
      { word: 'Fox', emoji: '🦊' },
      { word: 'Box', emoji: '📦' },
    ],
  },
  {
    letter: 'Y',
    color: '#F0932B',
    bgPastel: '#FEF7EF',
    borderColor: '#FED7AA',
    gradient: ['#FDEEDE', '#FEF8F2'],
    accentGradient: ['#F0932B', '#E67E22'],
    accentColor: '#E67E22',
    words: [
      { word: 'Yo-yo', emoji: '🪀' },
      { word: 'Yak', emoji: '🐂' },
      { word: 'Yacht', emoji: '⛵' },
      { word: 'Yarn', emoji: '🧶' },
    ],
  },
  {
    letter: 'Z',
    color: '#485460',
    bgPastel: '#F3F4F5',
    borderColor: '#D1D5DB',
    gradient: ['#E7E9EB', '#F5F6F7'],
    accentGradient: ['#485460', '#1E272E'],
    accentColor: '#2D3436',
    words: [
      { word: 'Zebra', emoji: '🦓' },
      { word: 'Zoo', emoji: '🦁' },
      { word: 'Zip', emoji: '🤐' },
      { word: 'Zero', emoji: '0️⃣' },
    ],
  },
];

// Single source of truth: 104 words in continuous sequence from A to Z
const ALL_WORDS = PHONICS_DATA.flatMap((item) =>
  item.words.map((w, wIndex) => ({
    id: `${item.letter}_${w.word}`,
    letter: item.letter,
    upper: item.letter,
    lower: item.letter.toLowerCase(),
    word: w.word,
    emoji: w.emoji,
    color: item.color,
    bgPastel: item.bgPastel,
    borderColor: item.borderColor,
    gradient: item.gradient,
    accentGradient: item.accentGradient,
    accentColor: item.accentColor,
    wordIndex: wIndex,
    totalWordsForLetter: item.words.length,
  }))
).map((w, index) => ({ ...w, globalIndex: index }));

// 26 Primary letter cards (1 main word per letter, A to Z) displayed on the Phonics home screen
const PRIMARY_LETTER_CARDS = PHONICS_DATA.map((item, index) => {
  const primaryWord = item.words[0];
  return {
    id: `letter_${item.letter}`,
    letterIndex: index,
    letter: item.letter,
    upper: item.letter,
    lower: item.letter.toLowerCase(),
    word: primaryWord.word,
    emoji: primaryWord.emoji,
    color: item.color,
    bgPastel: item.bgPastel,
    borderColor: item.borderColor,
    gradient: item.gradient,
    accentGradient: item.accentGradient,
    accentColor: item.accentColor,
    words: item.words,
  };
});

const FILTER_LETTERS = ['All', ...PHONICS_DATA.map((p) => p.letter)];

// ==========================================
// MEMOIZED WORD CARD COMPONENT
// ==========================================
const WordCard = memo(({ item, isSoundOn, onPress, onSoundPress }) => {
  const handleCardPress = () => {
    onPress(item);
  };

  const handleSoundPress = (e) => {
    e?.stopPropagation?.();
    onSoundPress(item);
  };

  return (
    <View style={styles.cardWrapper}>
      <TouchableOpacity
        onPress={handleCardPress}
        activeOpacity={0.65}
        delayPressIn={0}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        pressRetentionOffset={{ top: 35, bottom: 35, left: 35, right: 35 }}
        style={styles.cardTouchable}
      >
        <LinearGradient
          colors={item.gradient}
          style={[styles.wordCard, { borderColor: item.borderColor }]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          {/* Top Row: Letter Badge & Cute Sound Icon Button */}
          <View style={styles.cardTopRow}>
            <View style={styles.cardLetterBadge}>
              <Text style={[styles.cardUpperLetter, { color: item.accentColor }]}>
                {item.upper}
              </Text>
              <Text style={[styles.cardLowerLetter, { color: item.accentColor }]}>
                {item.lower}
              </Text>
            </View>

            {/* Sound Icon Button on Card (manual playback only) */}
            <TouchableOpacity
              style={[styles.cardSoundButton, { backgroundColor: item.bgPastel }]}
              onPress={handleSoundPress}
              activeOpacity={0.7}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Icon
                name={isSoundOn ? 'volume-medium' : 'volume-mute'}
                size={20}
                color={item.accentColor}
              />
            </TouchableOpacity>
          </View>

          {/* Middle: LARGE Cute Picture / Emoji Bubble */}
          <View style={[styles.cardPictureBubble, { borderColor: item.borderColor }]}>
            <Text style={styles.cardPictureEmoji}>{item.emoji}</Text>
          </View>

          {/* Bottom: Big Readable English Word */}
          <Text style={styles.cardWordText} numberOfLines={1}>
            {item.word}
          </Text>
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );
});

// ==========================================
// POP-UP DETAIL MODAL
// ==========================================
const PhonicsDetailModal = memo(({
  visible,
  selectedLetter,
  wordIndexInLetter,
  onClose,
  onChangeWordIndex,
  isSoundOn,
}) => {
  const { width: modalWinW, height: modalWinH } = useWindowDimensions();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.85)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  // Gentle Shake and Bounce Animation for Picture
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const bounceAnim = useRef(new Animated.Value(1)).current;
  const pictureAnimRef = useRef(null);

  // Red Shake Animation for Options when user tries to proceed without answering
  const optionsShakeAnim = useRef(new Animated.Value(0)).current;

  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [isDone, setIsDone] = useState(false);
  const [hasAttemptedWithoutAnswer, setHasAttemptedWithoutAnswer] = useState(false);

  // Derive current word from selectedLetter and wordIndexInLetter (0..3)
  const letterData = useMemo(() => {
    return PHONICS_DATA.find((p) => p.letter === selectedLetter) || PHONICS_DATA[0];
  }, [selectedLetter]);

  const letterWords = letterData.words;
  const safeIndex = Math.max(0, Math.min(wordIndexInLetter, letterWords.length - 1));
  const currentWordObj = letterWords[safeIndex] || letterWords[0];

  const currentWordItem = useMemo(() => {
    if (!currentWordObj) return null;
    return {
      letter: letterData.letter,
      upper: letterData.letter,
      lower: letterData.letter.toLowerCase(),
      word: currentWordObj.word,
      emoji: currentWordObj.emoji,
      color: letterData.color,
      bgPastel: letterData.bgPastel,
      borderColor: letterData.borderColor,
      gradient: letterData.gradient,
      accentGradient: letterData.accentGradient,
      accentColor: letterData.accentColor,
      wordIndex: safeIndex,
      totalWordsForLetter: letterWords.length,
    };
  }, [letterData, currentWordObj, safeIndex, letterWords.length]);

  const isFirstWord = safeIndex <= 0;
  const isLastWord = safeIndex >= letterWords.length - 1;

  // Shake the options when unanswered or wrong
  const triggerOptionsShake = useCallback(() => {
    optionsShakeAnim.setValue(0);
    Animated.sequence([
      Animated.timing(optionsShakeAnim, { toValue: -8, duration: 60, useNativeDriver: true }),
      Animated.timing(optionsShakeAnim, { toValue: 8, duration: 60, useNativeDriver: true }),
      Animated.timing(optionsShakeAnim, { toValue: -6, duration: 60, useNativeDriver: true }),
      Animated.timing(optionsShakeAnim, { toValue: 6, duration: 60, useNativeDriver: true }),
      Animated.timing(optionsShakeAnim, { toValue: 0, duration: 60, useNativeDriver: true }),
    ]).start();
  }, [optionsShakeAnim]);

  // Playful picture wobble animation with clean stopping of previous animation
  const triggerPictureAnimation = useCallback(() => {
    if (pictureAnimRef.current) {
      pictureAnimRef.current.stop();
    }
    shakeAnim.setValue(0);
    bounceAnim.setValue(0.85);

    pictureAnimRef.current = Animated.parallel([
      Animated.spring(bounceAnim, {
        toValue: 1,
        friction: 4,
        tension: 80,
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.timing(shakeAnim, { toValue: -6, duration: 60, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 6, duration: 60, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -4, duration: 60, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 4, duration: 60, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 0, duration: 60, useNativeDriver: true }),
      ]),
    ]);
    pictureAnimRef.current.start();
  }, [bounceAnim, shakeAnim]);

  // Modal open animation: reset values cleanly so transitions are always smooth
  useEffect(() => {
    if (visible) {
      fadeAnim.setValue(0);
      scaleAnim.setValue(0.85);
      slideAnim.setValue(30);
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 220, useNativeDriver: true }),
        Animated.spring(scaleAnim, { toValue: 1, friction: 6, tension: 50, useNativeDriver: true }),
        Animated.spring(slideAnim, { toValue: 0, friction: 6, tension: 50, useNativeDriver: true }),
      ]).start();
    } else {
      if (pictureAnimRef.current) {
        pictureAnimRef.current.stop();
      }
    }
  }, [visible, fadeAnim, scaleAnim, slideAnim]);

  // Track opening vs word changing to prevent conflicting entrance animations
  const isFirstOpen = useRef(true);

  // Reset answer, feedback, isDone and automatically speak the word sound on open or word change
  useEffect(() => {
    setSelectedAnswer(null);
    setFeedback(null);
    setIsDone(false);
    setHasAttemptedWithoutAnswer(false);
    let soundTimer = null;

    if (visible) {
      if (!isFirstOpen.current) {
        triggerPictureAnimation();
      } else {
        isFirstOpen.current = false;
      }

      // Auto-play word sound so child hears it first on clicking any word (A to Z)
      if (isSoundOn && currentWordItem?.word) {
        soundTimer = setTimeout(() => {
          try {
            SoundHelper?.speak?.(`${currentWordItem.word}!`);
          } catch (_) {}
        }, 80);
      }
    } else {
      isFirstOpen.current = true;
      try {
        SoundHelper?.stop?.();
      } catch (_) {}
    }

    return () => {
      if (soundTimer) {
        clearTimeout(soundTimer);
      }
    };
  }, [safeIndex, selectedLetter, visible, isSoundOn, currentWordItem, triggerPictureAnimation]);

  // Clean up animation and sound on unmount
  useEffect(() => {
    return () => {
      if (pictureAnimRef.current) {
        pictureAnimRef.current.stop();
      }
      try {
        SoundHelper?.stop?.();
      } catch (_) {}
    };
  }, []);

  // Options derived directly from safeIndex (current word + 1 wrong word from another letter)
  const options = useMemo(() => {
    if (!currentWordItem) return [];
    const otherLetterWords = ALL_WORDS.filter((w) => w.letter !== currentWordItem.letter);
    const seed = (currentWordItem.letter.charCodeAt(0) * 7 + safeIndex * 13 + 5);
    const wrongWord = otherLetterWords[seed % otherLetterWords.length] || otherLetterWords[0];
    return safeIndex % 2 === 0
      ? [currentWordItem, wrongWord]
      : [wrongWord, currentWordItem];
  }, [safeIndex, currentWordItem]);

  if (!currentWordItem) return null;

  // Sound Playback (Plays the word on demand)
  const handlePlaySound = () => {
    if (!isSoundOn) return;
    try {
      SoundHelper?.speak?.(`${currentWordItem.word}!`);
    } catch (_) {}
    triggerPictureAnimation();
  };

  // Word-by-word Next Progression (+1) - strictly blocked until correct answer is chosen!
  // On the 4th word of the letter, Next completes the letter and closes the modal!
  const handleNextWord = () => {
    if (!isDone) {
      setHasAttemptedWithoutAnswer(true);
      triggerOptionsShake();
      setFeedback({
        type: 'wrong',
        message: 'Tap the correct option first! 👆',
      });
      try {
        Vibration.vibrate(100);
      } catch (_) {}
      return;
    }
    if (isLastWord) {
      // 4th word completed! Close popup and return to Phonics home screen
      onClose();
      try {
        Vibration.vibrate(20);
      } catch (_) {}
      return;
    }
    onChangeWordIndex(safeIndex + 1);
    try {
      Vibration.vibrate(20);
    } catch (_) {}
  };

  // Word-by-word Back Progression (-1) within the current letter's 4 words
  const handlePrevWord = () => {
    if (isFirstWord) return;
    onChangeWordIndex(safeIndex - 1);
    try {
      Vibration.vibrate(20);
    } catch (_) {}
  };

  // Option selection (word guessing) - records guess without unlocking Next yet!
  const handleOptionPress = (optionItem) => {
    setSelectedAnswer(optionItem.word);
    setHasAttemptedWithoutAnswer(false);
    setFeedback(null);
    setIsDone(false); // Done button must be pressed to validate and show Next!
    try {
      Vibration.vibrate(25);
    } catch (_) {}
  };

  // User presses Done button: validates if correct option was guessed!
  const handlePressDone = () => {
    if (!selectedAnswer) {
      // User hasn't guessed an option yet -> RED warning on options!
      setHasAttemptedWithoutAnswer(true);
      triggerOptionsShake();
      setFeedback({
        type: 'wrong',
        message: 'Tap the correct option first! 👆',
      });
      try {
        Vibration.vibrate(100);
      } catch (_) {}
      return;
    }

    if (selectedAnswer !== currentWordItem.word) {
      // Wrong guess -> RED warning, Next blocked!
      setIsDone(false);
      setHasAttemptedWithoutAnswer(true);
      triggerOptionsShake();
      setFeedback({
        type: 'wrong',
        message: 'Wrong! Choose the right answer ❌',
        rightAnswer: `Right answer: ${currentWordItem.word}`,
      });
      try {
        Vibration.vibrate(100);
      } catch (_) {}
      return;
    }

    // Correct option selected -> validates and SHOWS NEXT BUTTON!
    setIsDone(true);
    setHasAttemptedWithoutAnswer(false);
    setFeedback({
      type: 'correct',
      message: 'Correct! 🎉',
    });
    triggerPictureAnimation();
    try {
      Vibration.vibrate(30);
    } catch (_) {}
  };

  return (
    <Modal transparent visible={visible} animationType="none" onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.modalOverlay}>
          <TouchableWithoutFeedback>
            <Animated.View
              style={[
                styles.modalCard,
                { maxWidth: Math.min(modalWinW - 24, 460), maxHeight: Math.round(modalWinH * 0.9) },
                {
                  opacity: fadeAnim,
                  transform: [{ scale: scaleAnim }, { translateY: slideAnim }],
                },
              ]}
            >
              <ScrollView
                showsVerticalScrollIndicator={false}
                bounces={false}
                contentContainerStyle={styles.modalScrollContent}
              >
                {/* 1. [ Close ] at Top Right */}
                <View style={styles.modalTopRow}>
                  <TouchableOpacity
                    style={styles.modalCloseButton}
                    onPress={onClose}
                    activeOpacity={0.8}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <Icon name="close" size={24} color="#64748B" />
                  </TouchableOpacity>
                </View>

                {/* 2. Alphabet Prominently at Top with word counter pill */}
                <View style={styles.modalAlphabetBox}>
                  <Text style={[styles.modalAlphabetUpper, { color: currentWordItem.accentColor }]}>
                    {currentWordItem.upper}
                  </Text>
                  <View
                    style={[
                      styles.wordCounterPill,
                      {
                        backgroundColor: currentWordItem.bgPastel,
                        borderColor: currentWordItem.borderColor,
                      },
                    ]}
                  >
                    <Text style={[styles.wordCounterText, { color: currentWordItem.accentColor }]}>
                      Word {safeIndex + 1} of {letterWords.length}
                    </Text>
                  </View>
                </View>

                {/* 3. LARGE PICTURE (with Gentle Shake & Bounce Animation) */}
                <View style={styles.modalPictureWrapper}>
                  <Animated.View
                    style={[
                      styles.modalPictureCircle,
                      {
                        borderColor: currentWordItem.borderColor,
                        transform: [{ scale: bounceAnim }, { translateX: shakeAnim }],
                      },
                    ]}
                  >
                    <Text style={styles.modalLargeEmoji}>{currentWordItem.emoji}</Text>
                  </Animated.View>

                  {/* 4. Large English Word */}
                  <Text style={[styles.modalWordText, { color: currentWordItem.accentColor }]}>
                    {currentWordItem.word}
                  </Text>
                </View>

                {/* 5. 🔊 Cute Speaker Icon (Plays ONLY the word) */}
                <TouchableOpacity
                  style={[
                    styles.popupSpeakerButton,
                    isSoundOn ? styles.popupSpeakerOn : styles.popupSpeakerOff,
                  ]}
                  onPress={handlePlaySound}
                  activeOpacity={0.8}
                >
                  <Icon
                    name={isSoundOn ? 'volume-high' : 'volume-mute'}
                    size={30}
                    color={isSoundOn ? '#0984E3' : '#94A3B8'}
                  />
                </TouchableOpacity>

                {/* 6. Large Rounded Options: [ Correct ] / [ Wrong ] choices */}
                <Animated.View
                  style={[
                    styles.optionsContainer,
                    { transform: [{ translateX: optionsShakeAnim }] },
                  ]}
                >
                  {options.map((opt) => {
                    const isSelected = selectedAnswer === opt.word;

                    let bg = '#F8FAFC';
                    let border = '#E2E8F0';
                    let txtColor = '#1E293B';
                    let statusIcon = null;

                    if (isSelected) {
                      if (isDone) {
                        // Correctly validated after pressing Done!
                        bg = '#DCFCE7';
                        border = '#22C55E';
                        txtColor = '#15803D';
                        statusIcon = '✅';
                      } else if (hasAttemptedWithoutAnswer) {
                        // Done pressed on wrong answer
                        bg = '#FEE2E2';
                        border = '#EF4444';
                        txtColor = '#B91C1C';
                        statusIcon = '❌';
                      } else {
                        // User selected this as their guess (waiting for Done press)
                        bg = '#E0F2FE';
                        border = '#0284C7';
                        txtColor = '#0369A1';
                        statusIcon = '👈';
                      }
                    } else if (hasAttemptedWithoutAnswer && !isDone) {
                      // Red alert on both options when user tries to proceed without answering!
                      bg = '#FEE2E2';
                      border = '#EF4444';
                      txtColor = '#B91C1C';
                      statusIcon = '❌';
                    }

                    return (
                      <TouchableOpacity
                        key={opt.word}
                        onPress={() => handleOptionPress(opt)}
                        activeOpacity={0.75}
                        disabled={isDone}
                        style={[
                          styles.optionCard,
                          {
                            backgroundColor: bg,
                            borderColor: border,
                          },
                        ]}
                      >
                        <Text style={styles.optionEmoji}>{opt.emoji}</Text>
                        <Text style={[styles.optionText, { color: txtColor }]} numberOfLines={1}>
                          {opt.word}
                        </Text>
                        {statusIcon && (
                          <Text style={styles.optionResultIcon}>{statusIcon}</Text>
                        )}
                      </TouchableOpacity>
                    );
                  })}
                </Animated.View>

                {/* 7. Dynamic Answer Feedback (Wrong! / Correct! 🎉) */}
                {feedback && (
                  <View
                    style={[
                      styles.feedbackContainer,
                      feedback.type === 'correct'
                        ? styles.feedbackCorrect
                        : styles.feedbackWrong,
                    ]}
                  >
                    <Text
                      style={[
                        styles.feedbackTitle,
                        feedback.type === 'correct'
                          ? styles.feedbackTitleCorrect
                          : styles.feedbackTitleWrong,
                      ]}
                    >
                      {feedback.message}
                    </Text>
                    {feedback.rightAnswer && (
                      <Text style={styles.feedbackSubtitle}>{feedback.rightAnswer}</Text>
                    )}
                  </View>
                )}

                {/* Bottom Navigation: [ Back ] on left; [ Done ] first, then [ Next ] once done */}
                <View style={styles.modalNavRow}>
                  <TouchableOpacity
                    style={[styles.modalNavButton, isFirstWord && styles.navBtnDisabled]}
                    onPress={handlePrevWord}
                    activeOpacity={isFirstWord ? 1 : 0.8}
                    disabled={isFirstWord}
                  >
                    <LinearGradient
                      colors={isFirstWord ? ['#E2E8F0', '#CBD5E1'] : ['#45B7D1', '#2D9CDB']}
                      style={styles.modalNavGradient}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                    >
                      <Icon
                        name="arrow-back"
                        size={22}
                        color={isFirstWord ? '#94A3B8' : '#FFFFFF'}
                      />
                      <Text
                        style={[
                          styles.modalNavTextBack,
                          isFirstWord && styles.modalNavTextDisabled,
                        ]}
                      >
                        Back
                      </Text>
                    </LinearGradient>
                  </TouchableOpacity>

                  {!isDone ? (
                    <TouchableOpacity
                      style={styles.modalNavButton}
                      onPress={handlePressDone}
                      activeOpacity={0.8}
                    >
                      <LinearGradient
                        colors={['#45B7D1', '#2D9CDB']}
                        style={styles.modalNavGradient}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                      >
                        <Icon name="checkmark-circle" size={22} color="#FFFFFF" />
                        <Text style={styles.modalNavTextNext}>Done</Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity
                      style={styles.modalNavButton}
                      onPress={handleNextWord}
                      activeOpacity={0.8}
                    >
                      <LinearGradient
                        colors={['#4F46E5', '#312E81']}
                        style={styles.modalNavGradient}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                      >
                        <Text style={styles.modalNavTextNext}>Next</Text>
                        <Icon
                          name="arrow-forward"
                          size={22}
                          color="#FFFFFF"
                        />
                      </LinearGradient>
                    </TouchableOpacity>
                  )}
                </View>
              </ScrollView>
            </Animated.View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
});

// ==========================================
// MAIN SCREEN COMPONENT
// ==========================================
export default function LkgPhonicsScreen({ navigation }) {
  const { width: winWidth } = useWindowDimensions();
  const { statusBarHeight, bottomInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const numColumns = winWidth >= 700 ? 3 : 2;
  const [selectedLetter, setSelectedLetter] = useState('A');
  const [currentWordIndexInLetter, setCurrentWordIndexInLetter] = useState(0);
  const [modalVisible, setModalVisible] = useState(false);
  const [isSoundOn, setIsSoundOn] = useState(true);
  const [selectedFilterLetter, setSelectedFilterLetter] = useState('All');

  const flatListRef = useRef(null);
  const isSoundOnRef = useRef(isSoundOn);

  useEffect(() => {
    isSoundOnRef.current = isSoundOn;
  }, [isSoundOn]);

  // Entrance animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(25)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 450, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, friction: 6, tension: 45, useNativeDriver: true }),
    ]).start();

    const unsubscribe = navigation?.addListener?.('blur', () => {
      try {
        SoundHelper?.stop?.();
      } catch (_) {}
    });

    return () => {
      if (unsubscribe) unsubscribe();
      try {
        SoundHelper?.stop?.();
      } catch (_) {}
    };
  }, [navigation, fadeAnim, slideAnim]);

  // Toggle Sound ON / OFF
  const toggleSound = useCallback(() => {
    setIsSoundOn((prev) => {
      const next = !prev;
      if (!next) {
        try {
          SoundHelper?.stop?.();
        } catch (_) {}
      }
      return next;
    });
  }, []);

  // Back to previous screen with sound stop
  const handleGoBack = useCallback(() => {
    try {
      SoundHelper?.stop?.();
    } catch (_) {}
    navigation.goBack();
  }, [navigation]);

  // Open popup for tapped letter card (starts at word 0 of that letter)
  const handleCardPress = useCallback((cardItem) => {
    try {
      SoundHelper?.stop?.();
    } catch (_) {}
    setSelectedLetter(cardItem.letter);
    setCurrentWordIndexInLetter(0);
    setModalVisible(true);
    const letterId = cardItem?.letter || cardItem?.id;
    if (letterId) {
      classProgressService
        .completeTopic('lkg', 'phonics', String(letterId))
        .catch(() => {});
    }
  }, []);

  // Tapping card sound icon plays ONLY the primary word (if sound ON)
  const handleCardSoundPress = useCallback((cardItem) => {
    if (!isSoundOnRef.current) return;
    try {
      SoundHelper?.speak?.(`${cardItem.word}!`);
    } catch (_) {}
  }, []);

  // Change word index within the selected letter's 4 words (0 to 3)
  const handleChangeWordIndex = useCallback((newIndex) => {
    if (newIndex >= 0 && newIndex < 4) {
      setCurrentWordIndexInLetter(newIndex);
    }
  }, []);

  // Close modal and stop audio
  const handleCloseModal = useCallback(() => {
    try {
      SoundHelper?.stop?.();
    } catch (_) {}
    setModalVisible(false);
  }, []);

  // Display only 26 primary letter cards (1 main word per letter, A to Z)
  const displayedWords = useMemo(() => {
    if (selectedFilterLetter === 'All') return PRIMARY_LETTER_CARDS;
    return PRIMARY_LETTER_CARDS.filter((w) => w.letter === selectedFilterLetter);
  }, [selectedFilterLetter]);

  // Quick filter letter selection
  const handleSelectFilterLetter = useCallback((letter) => {
    setSelectedFilterLetter(letter);
    flatListRef.current?.scrollToOffset?.({ offset: 0, animated: false });
  }, []);

  // Render individual WordCard
  const renderItem = useCallback(
    ({ item }) => (
      <WordCard
        item={item}
        isSoundOn={isSoundOn}
        onPress={handleCardPress}
        onSoundPress={handleCardSoundPress}
      />
    ),
    [isSoundOn, handleCardPress, handleCardSoundPress]
  );

  const keyExtractor = useCallback((item) => item.id, []);

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={true} />
      <LinearGradient
        colors={['#ECE4FF', '#F3EEFF', '#EDE6FF']}
        style={styles.background}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
      >
        <View style={styles.ambientCloudTopRight} pointerEvents="none" />
        <View style={styles.ambientCloudTopLeft} pointerEvents="none" />
        {/* Modern Nursery-Style Header */}
        <ModernNurseryHeader
          title="🔤 LKG Phonics"
          subtitle="Tap a letter to hear sounds & words!"
          levelLabel="LKG"
          onBack={handleGoBack}
          rightActions={
            <AnimatedPressable
              style={[
                styles.headerActionPill,
                !isSoundOn && styles.headerActionPillOff,
              ]}
              onPress={toggleSound}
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
            { icon: '🔤', label: '26 Letters' },
            { icon: '🔊', label: isSoundOn ? 'Sound On' : 'Muted' },
            { icon: '✨', label: selectedFilterLetter === 'All' ? 'All Sounds' : `Filter: ${selectedFilterLetter}` },
          ]}
        />

        {/* Alphabet Quick Filter Row */}
        <View style={styles.filterScrollWrapper}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterScrollContent}
          >
            {FILTER_LETTERS.map((l) => {
              const isActive = selectedFilterLetter === l;
              return (
                <TouchableOpacity
                  key={l}
                  onPress={() => handleSelectFilterLetter(l)}
                  activeOpacity={0.75}
                  style={[
                    styles.filterChip,
                    isActive ? styles.filterChipActive : styles.filterChipInactive,
                  ]}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      isActive ? styles.filterChipTextActive : styles.filterChipTextInactive,
                    ]}
                  >
                    {l}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Large Word Cards Grid (2 Columns with Smooth Virtualized Rendering) */}
        <Animated.View
          style={[
            styles.listContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <FlatList
            ref={flatListRef}
            data={displayedWords}
            keyExtractor={keyExtractor}
            renderItem={renderItem}
            key={`phonics-cols-${numColumns}`}
            numColumns={numColumns}
            columnWrapperStyle={styles.columnWrapper}
            contentContainerStyle={[styles.scrollContent, { maxWidth: 820, width: '100%', alignSelf: 'center', paddingBottom: Math.max(bottomInset + 20, 32) }]}
            showsVerticalScrollIndicator={false}
            delaysContentTouches={false}
            canCancelContentTouches={false}
            initialNumToRender={8}
            maxToRenderPerBatch={6}
            windowSize={5}
            removeClippedSubviews={false}
            updateCellsBatchingPeriod={50}
            keyboardShouldPersistTaps="handled"
            ListFooterComponent={
              <MascotFooterBanner
                prefix="Learn "
                keyword="Phonics"
                subtitle="with Joy!"
                rightEmoji="🔤"
                style={{ marginTop: 14, marginBottom: 8 }}
              />
            }
          />
        </Animated.View>
      </LinearGradient>

      {/* Pop-up Detail Modal with 4-Word Navigation for Selected Letter */}
      <PhonicsDetailModal
        visible={modalVisible}
        selectedLetter={selectedLetter}
        wordIndexInLetter={currentWordIndexInLetter}
        onClose={handleCloseModal}
        onChangeWordIndex={handleChangeWordIndex}
        isSoundOn={isSoundOn}
      />
    </SafeAreaView>
  );
}

// ==========================================
// STYLES
// ==========================================
const styles = StyleSheet.create({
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
  container: {
    flex: 1,
    backgroundColor: '#45B7D1',
  },
  background: {
    flex: 1,
  },

  // Header with Sound in Top-Left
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
  headerSoundButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  headerSoundOn: {
    backgroundColor: 'rgba(255,255,255,0.28)',
  },
  headerSoundOff: {
    backgroundColor: 'rgba(239,68,68,0.7)',
  },
  headerTitleContainer: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: moderateScale(22),
    fontWeight: 'bold',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.4)',
  },

  // Quick Alphabet Filter Row
  filterScrollWrapper: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  filterScrollContent: {
    paddingHorizontal: 14,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 18,
    borderWidth: 1.5,
  },
  filterChipActive: {
    backgroundColor: '#45B7D1',
    borderColor: '#38A0B8',
  },
  filterChipInactive: {
    backgroundColor: '#F8FAFC',
    borderColor: '#E2E8F0',
  },
  filterChipText: {
    fontSize: moderateScale(13),
    fontWeight: '800',
  },
  filterChipTextActive: {
    color: '#FFFFFF',
  },
  filterChipTextInactive: {
    color: '#64748B',
  },

  // Scroll Content
  scrollContent: {
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 36,
  },

  // List & Grid
  listContainer: {
    flex: 1,
  },
  columnWrapper: {
    justifyContent: 'space-between',
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  cardWrapper: {
    width: '48%',
    marginBottom: 14,
  },
  cardTouchable: {
    borderRadius: 22,
    overflow: 'hidden',
  },
  wordCard: {
    borderRadius: 22,
    padding: 12,
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 2.5,
    minHeight: 228,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 5,
  },

  // Card Internal Layout
  cardTopRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardLetterBadge: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  cardUpperLetter: {
    fontSize: moderateScale(26),
    fontWeight: '900',
  },
  cardLowerLetter: {
    fontSize: moderateScale(18),
    fontWeight: '800',
  },
  cardSoundButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(0,0,0,0.06)',
  },

  cardPictureBubble: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2.5,
    marginVertical: 6,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  cardPictureEmoji: {
    fontSize: moderateScale(66),
  },
  cardWordText: {
    fontSize: moderateScale(18),
    fontWeight: '900',
    color: '#1E293B',
    textAlign: 'center',
    marginTop: 2,
  },

  // ==========================================
  // MODAL STYLES
  // ==========================================
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 18,
  },
  modalCard: {
    width: '100%',
    maxWidth: 395,
    maxHeight: '90%',
    borderRadius: 28,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
    elevation: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.35,
    shadowRadius: 18,
  },
  modalScrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 22,
    alignItems: 'center',
  },

  // 1. Close Button
  modalTopRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: 2,
  },
  modalCloseButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },

  // 2. Alphabet
  modalAlphabetBox: {
    alignItems: 'center',
    marginBottom: 6,
  },
  modalAlphabetUpper: {
    fontSize: moderateScale(42),
    fontWeight: '900',
    letterSpacing: 1,
  },
  wordCounterPill: {
    paddingHorizontal: 12,
    paddingVertical: 3,
    borderRadius: 12,
    borderWidth: 1.5,
    marginTop: 4,
  },
  wordCounterText: {
    fontSize: moderateScale(13),
    fontWeight: '800',
  },

  // 3. Large Picture & Word (Doubled Size for Kids)
  modalPictureWrapper: {
    alignItems: 'center',
    marginBottom: 8,
  },
  modalPictureCircle: {
    width: 210,
    height: 210,
    borderRadius: 105,
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
  },
  modalLargeEmoji: {
    fontSize: moderateScale(130),
  },
  modalWordText: {
    fontSize: moderateScale(28),
    fontWeight: '900',
    marginTop: 8,
    textAlign: 'center',
    letterSpacing: 0.5,
  },

  // 5. Cute Speaker Icon
  popupSpeakerButton: {
    width: 58,
    height: 58,
    borderRadius: 29,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 8,
    borderWidth: 2.5,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
  },
  popupSpeakerOn: {
    backgroundColor: '#E0F2FE',
    borderColor: '#7DD3FC',
  },
  popupSpeakerOff: {
    backgroundColor: '#F1F5F9',
    borderColor: '#CBD5E1',
  },

  // Options (Correct / Wrong)
  optionsContainer: {
    width: '100%',
    gap: 10,
    marginVertical: 8,
  },
  optionCard: {
    width: '100%',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2.5,
    minHeight: 56,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
  },
  optionEmoji: {
    fontSize: moderateScale(26),
    marginRight: 12,
  },
  optionText: {
    fontSize: moderateScale(18),
    fontWeight: '800',
    flex: 1,
  },
  optionResultIcon: {
    fontSize: 18,
    marginLeft: 8,
  },

  // Feedback (Wrong! / Correct!)
  feedbackContainer: {
    width: '100%',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 16,
    borderWidth: 2,
    alignItems: 'center',
    marginVertical: 6,
  },
  feedbackCorrect: {
    backgroundColor: '#DCFCE7',
    borderColor: '#22C55E',
  },
  feedbackWrong: {
    backgroundColor: '#FEE2E2',
    borderColor: '#EF4444',
  },
  feedbackTitle: {
    fontSize: moderateScale(18),
    fontWeight: '900',
  },
  feedbackTitleCorrect: {
    color: '#15803D',
  },
  feedbackTitleWrong: {
    color: '#B91C1C',
  },
  feedbackSubtitle: {
    fontSize: moderateScale(15),
    fontWeight: '800',
    color: '#991B1B',
    marginTop: 3,
  },

  // Done Button
  modalDoneButton: {
    width: '100%',
    borderRadius: 24,
    overflow: 'hidden',
    marginTop: 6,
    marginBottom: 10,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  modalDoneGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 13,
    gap: 8,
  },
  modalDoneText: {
    color: '#FFFFFF',
    fontSize: moderateScale(18),
    fontWeight: '800',
    letterSpacing: 0.5,
  },

  // Back + Next Navigation Buttons
  modalNavRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  modalNavButton: {
    flex: 1,
    borderRadius: 22,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  navBtnDisabled: {
    opacity: 0.5,
    elevation: 0,
  },
  modalNavGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 8,
  },
  modalNavTextBack: {
    fontSize: moderateScale(16),
    fontWeight: '800',
    color: '#FFFFFF',
  },
  modalNavTextNext: {
    fontSize: moderateScale(16),
    fontWeight: '800',
    color: '#FFFFFF',
  },
  modalNavTextDisabled: {
    color: '#94A3B8',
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