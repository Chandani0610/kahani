// src/screens/ukg/phonics/UkgPhonicsScreen.jsx
import React, { useState, useRef, useEffect, useMemo, useCallback, memo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Animated,
  Vibration,
  Modal,
  StatusBar,
  BackHandler,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import SoundHelper from '../../../utils/SoundHelper';
import safeStorage from '../../../utils/storage';
import { useScreenInsets } from '../../../hooks/useScreenInsets';

const STORAGE_KEY = '@kahaniland_ukg_phonics_progress';

// ============================================================
// 1. COMPREHENSIVE A-Z PHONICS LETTERS (Modern Kid Pastel Theme)
// ============================================================
const PHONICS_LETTERS = [
  {
    id: 'a',
    letter: 'A',
    caseText: 'Aa',
    sound: 'Short A',
    phonetic: '/æ/',
    word: 'Apple',
    emoji: '🍎',
    bgPastel: '#FFF1F2',
    borderColor: '#FECDD3',
    accentColor: '#E11D48',
    gradient: ['#FF6B6B', '#EE5A24'],
    words: [
      { text: 'Apple', emoji: '🍎' },
      { text: 'Ant', emoji: '🐜' },
      { text: 'Axe', emoji: '🪓' },
      { text: 'Alligator', emoji: '🐊' },
      { text: 'Arrow', emoji: '🏹' },
      { text: 'Anchor', emoji: '⚓' },
    ],
    sentence: 'A makes the /æ/ sound, like in Apple and Ant!',
  },
  {
    id: 'b',
    letter: 'B',
    caseText: 'Bb',
    sound: 'B Sound',
    phonetic: '/b/',
    word: 'Ball',
    emoji: '⚽',
    bgPastel: '#F0FDFA',
    borderColor: '#99F6E4',
    accentColor: '#0D9488',
    gradient: ['#2DD4BF', '#0284C7'],
    words: [
      { text: 'Ball', emoji: '⚽' },
      { text: 'Boy', emoji: '👦' },
      { text: 'Bat', emoji: '🦇' },
      { text: 'Bus', emoji: '🚌' },
      { text: 'Bear', emoji: '🐻' },
      { text: 'Bell', emoji: '🔔' },
    ],
    sentence: 'B makes the /b/ sound, like in Ball and Bat!',
  },
  {
    id: 'c',
    letter: 'C',
    caseText: 'Cc',
    sound: 'Hard C',
    phonetic: '/k/',
    word: 'Cat',
    emoji: '🐱',
    bgPastel: '#F0F9FF',
    borderColor: '#BAE6FD',
    accentColor: '#0284C7',
    gradient: ['#38BDF8', '#0284C7'],
    words: [
      { text: 'Cat', emoji: '🐱' },
      { text: 'Car', emoji: '🚗' },
      { text: 'Cup', emoji: '☕' },
      { text: 'Cake', emoji: '🎂' },
      { text: 'Cow', emoji: '🐮' },
      { text: 'Candle', emoji: '🕯️' },
    ],
    sentence: 'C makes the /k/ sound, like in Cat and Car!',
  },
  {
    id: 'd',
    letter: 'D',
    caseText: 'Dd',
    sound: 'D Sound',
    phonetic: '/d/',
    word: 'Dog',
    emoji: '🐕',
    bgPastel: '#F0FDF4',
    borderColor: '#BBF7D0',
    accentColor: '#16A34A',
    gradient: ['#4ADE80', '#16A34A'],
    words: [
      { text: 'Dog', emoji: '🐕' },
      { text: 'Door', emoji: '🚪' },
      { text: 'Doll', emoji: '🪆' },
      { text: 'Duck', emoji: '🦆' },
      { text: 'Drum', emoji: '🥁' },
      { text: 'Donut', emoji: '🍩' },
    ],
    sentence: 'D makes the /d/ sound, like in Dog and Duck!',
  },
  {
    id: 'e',
    letter: 'E',
    caseText: 'Ee',
    sound: 'Short E',
    phonetic: '/e/',
    word: 'Egg',
    emoji: '🥚',
    bgPastel: '#FFFBEB',
    borderColor: '#FDE68A',
    accentColor: '#D97706',
    gradient: ['#FBBF24', '#EA580C'],
    words: [
      { text: 'Egg', emoji: '🥚' },
      { text: 'Elephant', emoji: '🐘' },
      { text: 'Elbow', emoji: '💪' },
      { text: 'Engine', emoji: '🚂' },
      { text: 'Envelope', emoji: '✉️' },
      { text: 'Earth', emoji: '🌍' },
    ],
    sentence: 'E makes the /e/ sound, like in Egg and Elephant!',
  },
  {
    id: 'f',
    letter: 'F',
    caseText: 'Ff',
    sound: 'F Sound',
    phonetic: '/f/',
    word: 'Fish',
    emoji: '🐟',
    bgPastel: '#FAF5FF',
    borderColor: '#E9D5FF',
    accentColor: '#9333EA',
    gradient: ['#C084FC', '#7C3AED'],
    words: [
      { text: 'Fish', emoji: '🐟' },
      { text: 'Fan', emoji: '🪭' },
      { text: 'Fox', emoji: '🦊' },
      { text: 'Frog', emoji: '🐸' },
      { text: 'Flower', emoji: '🌸' },
      { text: 'Flag', emoji: '🚩' },
    ],
    sentence: 'F makes the /f/ sound, like in Fish and Frog!',
  },
  {
    id: 'g',
    letter: 'G',
    caseText: 'Gg',
    sound: 'Hard G',
    phonetic: '/ɡ/',
    word: 'Goat',
    emoji: '🐐',
    bgPastel: '#FDF2F8',
    borderColor: '#FBCFE8',
    accentColor: '#DB2777',
    gradient: ['#F472B6', '#E11D48'],
    words: [
      { text: 'Goat', emoji: '🐐' },
      { text: 'Girl', emoji: '👧' },
      { text: 'Garden', emoji: '🏡' },
      { text: 'Gift', emoji: '🎁' },
      { text: 'Grapes', emoji: '🍇' },
      { text: 'Guitar', emoji: '🎸' },
    ],
    sentence: 'G makes the /ɡ/ sound, like in Goat and Gift!',
  },
  {
    id: 'h',
    letter: 'H',
    caseText: 'Hh',
    sound: 'H Sound',
    phonetic: '/h/',
    word: 'Hat',
    emoji: '🎩',
    bgPastel: '#EFF6FF',
    borderColor: '#BFDBFE',
    accentColor: '#2563EB',
    gradient: ['#60A5FA', '#2563EB'],
    words: [
      { text: 'Hat', emoji: '🎩' },
      { text: 'Hand', emoji: '✋' },
      { text: 'Horse', emoji: '🐴' },
      { text: 'House', emoji: '🏠' },
      { text: 'Hen', emoji: '🐔' },
      { text: 'Heart', emoji: '❤️' },
    ],
    sentence: 'H makes the /h/ sound, like in Hat and Horse!',
  },
  {
    id: 'i',
    letter: 'I',
    caseText: 'Ii',
    sound: 'Short I',
    phonetic: '/ɪ/',
    word: 'Igloo',
    emoji: '🧊',
    bgPastel: '#FFF7ED',
    borderColor: '#FED7AA',
    accentColor: '#EA580C',
    gradient: ['#FB923C', '#EA580C'],
    words: [
      { text: 'Igloo', emoji: '🧊' },
      { text: 'Ink', emoji: '🖋️' },
      { text: 'Insect', emoji: '🐛' },
      { text: 'Island', emoji: '🏝️' },
      { text: 'Iguana', emoji: '🦎' },
      { text: 'Ice cream', emoji: '🍦' },
    ],
    sentence: 'I makes the /ɪ/ sound, like in Igloo and Ink!',
  },
  {
    id: 'j',
    letter: 'J',
    caseText: 'Jj',
    sound: 'J Sound',
    phonetic: '/dʒ/',
    word: 'Jump',
    emoji: '🦘',
    bgPastel: '#EEF2FF',
    borderColor: '#C7D2FE',
    accentColor: '#4F46E5',
    gradient: ['#818CF8', '#4F46E5'],
    words: [
      { text: 'Jump', emoji: '🦘' },
      { text: 'Jug', emoji: '🏺' },
      { text: 'Jelly', emoji: '🍮' },
      { text: 'Jacket', emoji: '🧥' },
      { text: 'Jar', emoji: '🫙' },
      { text: 'Jam', emoji: '🍓' },
    ],
    sentence: 'J makes the /dʒ/ sound, like in Jump and Jug!',
  },
  {
    id: 'k',
    letter: 'K',
    caseText: 'Kk',
    sound: 'K Sound',
    phonetic: '/k/',
    word: 'King',
    emoji: '👑',
    bgPastel: '#FFF1F2',
    borderColor: '#FECDD3',
    accentColor: '#E11D48',
    gradient: ['#FB7185', '#BE123C'],
    words: [
      { text: 'King', emoji: '👑' },
      { text: 'Kite', emoji: '🪁' },
      { text: 'Key', emoji: '🔑' },
      { text: 'Kangaroo', emoji: '🦘' },
      { text: 'Kiwi', emoji: '🥝' },
      { text: 'Kettle', emoji: '🫖' },
    ],
    sentence: 'K makes the /k/ sound, like in King and Kite!',
  },
  {
    id: 'l',
    letter: 'L',
    caseText: 'Ll',
    sound: 'L Sound',
    phonetic: '/l/',
    word: 'Lion',
    emoji: '🦁',
    bgPastel: '#ECFDF5',
    borderColor: '#A7F3D0',
    accentColor: '#059669',
    gradient: ['#34D399', '#059669'],
    words: [
      { text: 'Lion', emoji: '🦁' },
      { text: 'Leaf', emoji: '🍃' },
      { text: 'Lamp', emoji: '💡' },
      { text: 'Lemon', emoji: '🍋' },
      { text: 'Lock', emoji: '🔒' },
      { text: 'Ladder', emoji: '🪜' },
    ],
    sentence: 'L makes the /l/ sound, like in Lion and Leaf!',
  },
  {
    id: 'm',
    letter: 'M',
    caseText: 'Mm',
    sound: 'M Sound',
    phonetic: '/m/',
    word: 'Monkey',
    emoji: '🐒',
    bgPastel: '#F0F9FF',
    borderColor: '#BAE6FD',
    accentColor: '#0284C7',
    gradient: ['#38BDF8', '#0369A1'],
    words: [
      { text: 'Monkey', emoji: '🐒' },
      { text: 'Moon', emoji: '🌙' },
      { text: 'Milk', emoji: '🥛' },
      { text: 'Mango', emoji: '🥭' },
      { text: 'Mouse', emoji: '🐭' },
      { text: 'Map', emoji: '🗺️' },
    ],
    sentence: 'M makes the /m/ sound, like in Monkey and Moon!',
  },
  {
    id: 'n',
    letter: 'N',
    caseText: 'Nn',
    sound: 'N Sound',
    phonetic: '/n/',
    word: 'Nest',
    emoji: '🪹',
    bgPastel: '#F0FDFA',
    borderColor: '#99F6E4',
    accentColor: '#0D9488',
    gradient: ['#2DD4BF', '#0F766E'],
    words: [
      { text: 'Nest', emoji: '🪹' },
      { text: 'Net', emoji: '🥅' },
      { text: 'Nose', emoji: '👃' },
      { text: 'Nut', emoji: '🥜' },
      { text: 'Needle', emoji: '🪡' },
      { text: 'Nurse', emoji: '👩‍⚕️' },
    ],
    sentence: 'N makes the /n/ sound, like in Nest and Net!',
  },
  {
    id: 'o',
    letter: 'O',
    caseText: 'Oo',
    sound: 'Short O',
    phonetic: '/ɒ/',
    word: 'Orange',
    emoji: '🍊',
    bgPastel: '#FFFBEB',
    borderColor: '#FDE68A',
    accentColor: '#D97706',
    gradient: ['#FBBF24', '#D97706'],
    words: [
      { text: 'Orange', emoji: '🍊' },
      { text: 'Owl', emoji: '🦉' },
      { text: 'Octopus', emoji: '🐙' },
      { text: 'Onion', emoji: '🧅' },
      { text: 'Ox', emoji: '🐂' },
      { text: 'Oven', emoji: '🍳' },
    ],
    sentence: 'O makes the /ɒ/ sound, like in Orange and Owl!',
  },
  {
    id: 'p',
    letter: 'P',
    caseText: 'Pp',
    sound: 'P Sound',
    phonetic: '/p/',
    word: 'Pig',
    emoji: '🐷',
    bgPastel: '#FFF1F2',
    borderColor: '#FECDD3',
    accentColor: '#E11D48',
    gradient: ['#FB7185', '#E11D48'],
    words: [
      { text: 'Pig', emoji: '🐷' },
      { text: 'Pen', emoji: '🖊️' },
      { text: 'Pencil', emoji: '✏️' },
      { text: 'Panda', emoji: '🐼' },
      { text: 'Pizza', emoji: '🍕' },
      { text: 'Plant', emoji: '🪴' },
    ],
    sentence: 'P makes the /p/ sound, like in Pig and Pen!',
  },
  {
    id: 'q',
    letter: 'Q',
    caseText: 'Qq',
    sound: 'Qu Sound',
    phonetic: '/kw/',
    word: 'Queen',
    emoji: '👸',
    bgPastel: '#FAF5FF',
    borderColor: '#E9D5FF',
    accentColor: '#7C3AED',
    gradient: ['#A855F7', '#6D28D9'],
    words: [
      { text: 'Queen', emoji: '👸' },
      { text: 'Quilt', emoji: '🧵' },
      { text: 'Quiet', emoji: '🤫' },
      { text: 'Quack', emoji: '🦆' },
      { text: 'Quill', emoji: '🪶' },
      { text: 'Question', emoji: '❓' },
    ],
    sentence: 'Q together with U makes the /kw/ sound, like Queen!',
  },
  {
    id: 'r',
    letter: 'R',
    caseText: 'Rr',
    sound: 'R Sound',
    phonetic: '/r/',
    word: 'Rabbit',
    emoji: '🐰',
    bgPastel: '#ECFDF5',
    borderColor: '#A7F3D0',
    accentColor: '#059669',
    gradient: ['#34D399', '#047857'],
    words: [
      { text: 'Rabbit', emoji: '🐰' },
      { text: 'Rain', emoji: '🌧️' },
      { text: 'Red', emoji: '🔴' },
      { text: 'Robot', emoji: '🤖' },
      { text: 'Ring', emoji: '💍' },
      { text: 'Rose', emoji: '🌹' },
    ],
    sentence: 'R makes the /r/ sound, like in Rabbit and Rain!',
  },
  {
    id: 's',
    letter: 'S',
    caseText: 'Ss',
    sound: 'S Sound',
    phonetic: '/s/',
    word: 'Sun',
    emoji: '☀️',
    bgPastel: '#FFFBEB',
    borderColor: '#FDE68A',
    accentColor: '#D97706',
    gradient: ['#FACC15', '#EA580C'],
    words: [
      { text: 'Sun', emoji: '☀️' },
      { text: 'Star', emoji: '⭐' },
      { text: 'Snake', emoji: '🐍' },
      { text: 'Ship', emoji: '🚢' },
      { text: 'Spoon', emoji: '🥄' },
      { text: 'Sock', emoji: '🧦' },
    ],
    sentence: 'S makes the /s/ sound, like in Sun and Star!',
  },
  {
    id: 't',
    letter: 'T',
    caseText: 'Tt',
    sound: 'T Sound',
    phonetic: '/t/',
    word: 'Tree',
    emoji: '🌳',
    bgPastel: '#F0FDF4',
    borderColor: '#BBF7D0',
    accentColor: '#16A34A',
    gradient: ['#4ADE80', '#15803D'],
    words: [
      { text: 'Tree', emoji: '🌳' },
      { text: 'Tiger', emoji: '🐯' },
      { text: 'Train', emoji: '🚂' },
      { text: 'Turtle', emoji: '🐢' },
      { text: 'Table', emoji: '🪑' },
      { text: 'Tent', emoji: '⛺' },
    ],
    sentence: 'T makes the /t/ sound, like in Tree and Tiger!',
  },
  {
    id: 'u',
    letter: 'U',
    caseText: 'Uu',
    sound: 'Short U',
    phonetic: '/ʌ/',
    word: 'Umbrella',
    emoji: '☂️',
    bgPastel: '#EEF2FF',
    borderColor: '#C7D2FE',
    accentColor: '#4F46E5',
    gradient: ['#818CF8', '#4338CA'],
    words: [
      { text: 'Umbrella', emoji: '☂️' },
      { text: 'Up', emoji: '⬆️' },
      { text: 'Uncle', emoji: '🧔' },
      { text: 'Under', emoji: '⬇️' },
      { text: 'Uniform', emoji: '🥋' },
      { text: 'Unicorn', emoji: '🦄' },
    ],
    sentence: 'U makes the /ʌ/ sound, like in Umbrella and Up!',
  },
  {
    id: 'v',
    letter: 'V',
    caseText: 'Vv',
    sound: 'V Sound',
    phonetic: '/v/',
    word: 'Van',
    emoji: '🚐',
    bgPastel: '#F5F3FF',
    borderColor: '#DDD6FE',
    accentColor: '#6D28D9',
    gradient: ['#8B5CF6', '#5B21B6'],
    words: [
      { text: 'Van', emoji: '🚐' },
      { text: 'Violin', emoji: '🎻' },
      { text: 'Vegetables', emoji: '🥦' },
      { text: 'Volcano', emoji: '🌋' },
      { text: 'Vase', emoji: '🏺' },
      { text: 'Vest', emoji: '🦺' },
    ],
    sentence: 'V makes the /v/ sound, like in Van and Violin!',
  },
  {
    id: 'w',
    letter: 'W',
    caseText: 'Ww',
    sound: 'W Sound',
    phonetic: '/w/',
    word: 'Water',
    emoji: '💧',
    bgPastel: '#F0FDFA',
    borderColor: '#99F6E4',
    accentColor: '#0D9488',
    gradient: ['#2DD4BF', '#0E7490'],
    words: [
      { text: 'Water', emoji: '💧' },
      { text: 'Wheel', emoji: '🛞' },
      { text: 'Window', emoji: '🪟' },
      { text: 'Watch', emoji: '⌚' },
      { text: 'Worm', emoji: '🪱' },
      { text: 'Whale', emoji: '🐋' },
    ],
    sentence: 'W makes the /w/ sound, like in Water and Window!',
  },
  {
    id: 'x',
    letter: 'X',
    caseText: 'Xx',
    sound: 'X Sound',
    phonetic: '/ks/',
    word: 'X-ray',
    emoji: '🩻',
    bgPastel: '#F8FAFC',
    borderColor: '#E2E8F0',
    accentColor: '#475569',
    gradient: ['#94A3B8', '#475569'],
    words: [
      { text: 'X-ray', emoji: '🩻' },
      { text: 'Xylophone', emoji: '🎹' },
      { text: 'Box', emoji: '📦' },
      { text: 'Fox', emoji: '🦊' },
      { text: 'Six', emoji: '6️⃣' },
      { text: 'Mix', emoji: '🥣' },
    ],
    sentence: 'X makes the /ks/ sound, like at the end of Fox and Box!',
  },
  {
    id: 'y',
    letter: 'Y',
    caseText: 'Yy',
    sound: 'Y Sound',
    phonetic: '/j/',
    word: 'Yellow',
    emoji: '🟡',
    bgPastel: '#FFFBEB',
    borderColor: '#FDE68A',
    accentColor: '#D97706',
    gradient: ['#FBBF24', '#EA580C'],
    words: [
      { text: 'Yellow', emoji: '🟡' },
      { text: 'Yak', emoji: '🐂' },
      { text: 'Yarn', emoji: '🧶' },
      { text: 'Yo-yo', emoji: '🪀' },
      { text: 'Yacht', emoji: '⛵' },
      { text: 'Yogurt', emoji: '🥣' },
    ],
    sentence: 'Y makes the /j/ sound, like in Yellow and Yak!',
  },
  {
    id: 'z',
    letter: 'Z',
    caseText: 'Zz',
    sound: 'Z Sound',
    phonetic: '/z/',
    word: 'Zebra',
    emoji: '🦓',
    bgPastel: '#F0FDF4',
    borderColor: '#BBF7D0',
    accentColor: '#16A34A',
    gradient: ['#4ADE80', '#15803D'],
    words: [
      { text: 'Zebra', emoji: '🦓' },
      { text: 'Zero', emoji: '0️⃣' },
      { text: 'Zigzag', emoji: '⚡' },
      { text: 'Zoo', emoji: '🦁' },
      { text: 'Zip', emoji: '🤐' },
      { text: 'Zucchini', emoji: '🥒' },
    ],
    sentence: 'Z makes the /z/ buzzing sound, like Zebra and Zoo!',
  },
];

// ============================================================
// 2. SHORT & LONG VOWEL SOUNDS (Kid Pastel Theme)
// ============================================================
const PHONICS_VOWELS = [
  {
    id: 'v-short-a',
    vowel: 'A',
    type: 'Short Vowel',
    sound: 'Short /æ/',
    phonetic: '/æ/',
    word: 'Cat',
    emoji: '🐱',
    bgPastel: '#FFF1F2',
    borderColor: '#FECDD3',
    accentColor: '#E11D48',
    gradient: ['#FB7185', '#E11D48'],
    words: [
      { text: 'Cat', emoji: '🐱' },
      { text: 'Bat', emoji: '🦇' },
      { text: 'Hat', emoji: '🎩' },
      { text: 'Cap', emoji: '🧢' },
    ],
    rule: 'Short A says /æ/ as in Cat and Hat.',
  },
  {
    id: 'v-long-a',
    vowel: 'A',
    type: 'Long Vowel',
    sound: 'Long /eɪ/',
    phonetic: '/eɪ/',
    word: 'Cake',
    emoji: '🎂',
    bgPastel: '#FDF2F8',
    borderColor: '#FBCFE8',
    accentColor: '#DB2777',
    gradient: ['#F472B6', '#BE185D'],
    words: [
      { text: 'Cake', emoji: '🎂' },
      { text: 'Rain', emoji: '🌧️' },
      { text: 'Gate', emoji: '🚪' },
      { text: 'Train', emoji: '🚂' },
    ],
    rule: 'Magic E gives Long A its own name /eɪ/!',
  },
  {
    id: 'v-short-e',
    vowel: 'E',
    type: 'Short Vowel',
    sound: 'Short /e/',
    phonetic: '/e/',
    word: 'Hen',
    emoji: '🐔',
    bgPastel: '#FFFBEB',
    borderColor: '#FDE68A',
    accentColor: '#D97706',
    gradient: ['#FBBF24', '#D97706'],
    words: [
      { text: 'Hen', emoji: '🐔' },
      { text: 'Bed', emoji: '🛏️' },
      { text: 'Pen', emoji: '🖊️' },
      { text: 'Net', emoji: '🥅' },
    ],
    rule: 'Short E says /e/ as in Hen and Bed.',
  },
  {
    id: 'v-long-e',
    vowel: 'E',
    type: 'Long Vowel',
    sound: 'Long /iː/',
    phonetic: '/iː/',
    word: 'Tree',
    emoji: '🌳',
    bgPastel: '#F0FDF4',
    borderColor: '#BBF7D0',
    accentColor: '#16A34A',
    gradient: ['#4ADE80', '#15803D'],
    words: [
      { text: 'Tree', emoji: '🌳' },
      { text: 'Bee', emoji: '🐝' },
      { text: 'Feet', emoji: '👣' },
      { text: 'Queen', emoji: '👸' },
    ],
    rule: 'Double E makes the long /iː/ sound!',
  },
  {
    id: 'v-short-i',
    vowel: 'I',
    type: 'Short Vowel',
    sound: 'Short /ɪ/',
    phonetic: '/ɪ/',
    word: 'Pig',
    emoji: '🐷',
    bgPastel: '#F0F9FF',
    borderColor: '#BAE6FD',
    accentColor: '#0284C7',
    gradient: ['#38BDF8', '#0284C7'],
    words: [
      { text: 'Pig', emoji: '🐷' },
      { text: 'Pin', emoji: '📍' },
      { text: 'Fish', emoji: '🐟' },
      { text: 'Ring', emoji: '💍' },
    ],
    rule: 'Short I says /ɪ/ as in Pig and Pin.',
  },
  {
    id: 'v-long-i',
    vowel: 'I',
    type: 'Long Vowel',
    sound: 'Long /aɪ/',
    phonetic: '/aɪ/',
    word: 'Kite',
    emoji: '🪁',
    bgPastel: '#EEF2FF',
    borderColor: '#C7D2FE',
    accentColor: '#4F46E5',
    gradient: ['#818CF8', '#4338CA'],
    words: [
      { text: 'Kite', emoji: '🪁' },
      { text: 'Bike', emoji: '🚲' },
      { text: 'Ice', emoji: '🧊' },
      { text: 'Fire', emoji: '🔥' },
    ],
    rule: 'Long I says its letter name /aɪ/ in Kite!',
  },
  {
    id: 'v-short-o',
    vowel: 'O',
    type: 'Short Vowel',
    sound: 'Short /ɒ/',
    phonetic: '/ɒ/',
    word: 'Dog',
    emoji: '🐶',
    bgPastel: '#FFF7ED',
    borderColor: '#FED7AA',
    accentColor: '#EA580C',
    gradient: ['#FB923C', '#C2410C'],
    words: [
      { text: 'Dog', emoji: '🐶' },
      { text: 'Pot', emoji: '🍲' },
      { text: 'Fox', emoji: '🦊' },
      { text: 'Box', emoji: '📦' },
    ],
    rule: 'Short O says /ɒ/ as in Dog and Pot.',
  },
  {
    id: 'v-long-o',
    vowel: 'O',
    type: 'Long Vowel',
    sound: 'Long /oʊ/',
    phonetic: '/oʊ/',
    word: 'Boat',
    emoji: '⛵',
    bgPastel: '#F0FDFA',
    borderColor: '#99F6E4',
    accentColor: '#0D9488',
    gradient: ['#2DD4BF', '#0F766E'],
    words: [
      { text: 'Boat', emoji: '⛵' },
      { text: 'Rose', emoji: '🌹' },
      { text: 'Bone', emoji: '🦴' },
      { text: 'Rope', emoji: '🪢' },
    ],
    rule: 'Long O says /oʊ/ as in Boat and Rose.',
  },
  {
    id: 'v-short-u',
    vowel: 'U',
    type: 'Short Vowel',
    sound: 'Short /ʌ/',
    phonetic: '/ʌ/',
    word: 'Sun',
    emoji: '☀️',
    bgPastel: '#FFFBEB',
    borderColor: '#FDE68A',
    accentColor: '#D97706',
    gradient: ['#FACC15', '#B45309'],
    words: [
      { text: 'Sun', emoji: '☀️' },
      { text: 'Cup', emoji: '☕' },
      { text: 'Tub', emoji: '🛁' },
      { text: 'Duck', emoji: '🦆' },
    ],
    rule: 'Short U says /ʌ/ as in Sun and Cup.',
  },
  {
    id: 'v-long-u',
    vowel: 'U',
    type: 'Long Vowel',
    sound: 'Long /juː/',
    phonetic: '/juː/',
    word: 'Cube',
    emoji: '🧊',
    bgPastel: '#FAF5FF',
    borderColor: '#E9D5FF',
    accentColor: '#7C3AED',
    gradient: ['#C084FC', '#6D28D9'],
    words: [
      { text: 'Cube', emoji: '🧊' },
      { text: 'Mule', emoji: '🫏' },
      { text: 'Tube', emoji: '🧪' },
      { text: 'Flute', emoji: '🪈' },
    ],
    rule: 'Long U says /juː/ as in Cube and Music!',
  },
  {
    id: 'v-short-oo',
    vowel: 'OO',
    type: 'Vowel Team',
    sound: 'Short /ʊ/',
    phonetic: '/ʊ/',
    word: 'Book',
    emoji: '📚',
    bgPastel: '#FFF7ED',
    borderColor: '#FED7AA',
    accentColor: '#EA580C',
    gradient: ['#FB923C', '#C2410C'],
    words: [
      { text: 'Book', emoji: '📚' },
      { text: 'Wood', emoji: '🪵' },
      { text: 'Foot', emoji: '🦶' },
      { text: 'Look', emoji: '👀' },
      { text: 'Cook', emoji: '👨‍🍳' },
      { text: 'Wool', emoji: '🧶' },
    ],
    rule: 'Double O makes the short /ʊ/ sound as in Book and Foot!',
  },
  {
    id: 'v-long-oo',
    vowel: 'OO',
    type: 'Vowel Team',
    sound: 'Long /uː/',
    phonetic: '/uː/',
    word: 'Moon',
    emoji: '🌙',
    bgPastel: '#EEF2FF',
    borderColor: '#C7D2FE',
    accentColor: '#4F46E5',
    gradient: ['#818CF8', '#4338CA'],
    words: [
      { text: 'Moon', emoji: '🌙' },
      { text: 'Spoon', emoji: '🥄' },
      { text: 'Pool', emoji: '🏊' },
      { text: 'Zoo', emoji: '🦁' },
      { text: 'Tool', emoji: '🔧' },
      { text: 'Goose', emoji: '🪿' },
    ],
    rule: 'Double O makes the long /uː/ sound like Moon and Spoon!',
  },
  {
    id: 'v-ai',
    vowel: 'AI',
    type: 'Vowel Team',
    sound: 'Long /eɪ/',
    phonetic: '/eɪ/',
    word: 'Rain',
    emoji: '🌧️',
    bgPastel: '#F0F9FF',
    borderColor: '#BAE6FD',
    accentColor: '#0284C7',
    gradient: ['#38BDF8', '#0284C7'],
    words: [
      { text: 'Rain', emoji: '🌧️' },
      { text: 'Train', emoji: '🚂' },
      { text: 'Tail', emoji: '🐕' },
      { text: 'Paint', emoji: '🎨' },
      { text: 'Sail', emoji: '⛵' },
      { text: 'Mail', emoji: '📬' },
    ],
    rule: 'A and I walk together, and A does the talking /eɪ/!',
  },
  {
    id: 'v-ee',
    vowel: 'EE',
    type: 'Vowel Team',
    sound: 'Long /iː/',
    phonetic: '/iː/',
    word: 'Bee',
    emoji: '🐝',
    bgPastel: '#F0FDF4',
    borderColor: '#BBF7D0',
    accentColor: '#16A34A',
    gradient: ['#4ADE80', '#15803D'],
    words: [
      { text: 'Bee', emoji: '🐝' },
      { text: 'Tree', emoji: '🌳' },
      { text: 'Feet', emoji: '👣' },
      { text: 'Queen', emoji: '👸' },
      { text: 'Green', emoji: '🟢' },
      { text: 'Seed', emoji: '🌱' },
    ],
    rule: 'Double E makes the happy long /iː/ sound in Bee and Tree!',
  },
  {
    id: 'v-oa',
    vowel: 'OA',
    type: 'Vowel Team',
    sound: 'Long /oʊ/',
    phonetic: '/oʊ/',
    word: 'Boat',
    emoji: '⛵',
    bgPastel: '#F0FDFA',
    borderColor: '#99F6E4',
    accentColor: '#0D9488',
    gradient: ['#2DD4BF', '#0F766E'],
    words: [
      { text: 'Boat', emoji: '⛵' },
      { text: 'Coat', emoji: '🧥' },
      { text: 'Soap', emoji: '🧼' },
      { text: 'Goat', emoji: '🐐' },
      { text: 'Road', emoji: '🛣️' },
      { text: 'Toad', emoji: '🐸' },
    ],
    rule: 'O and A team up so O says its long sound /oʊ/!',
  },
  {
    id: 'v-ar',
    vowel: 'AR',
    type: 'R-Vowel',
    sound: 'R-Sound /ɑːr/',
    phonetic: '/ɑːr/',
    word: 'Star',
    emoji: '⭐',
    bgPastel: '#FFFBEB',
    borderColor: '#FDE68A',
    accentColor: '#D97706',
    gradient: ['#FACC15', '#EA580C'],
    words: [
      { text: 'Star', emoji: '⭐' },
      { text: 'Car', emoji: '🚗' },
      { text: 'Park', emoji: '🏞️' },
      { text: 'Barn', emoji: '🛖' },
      { text: 'Farm', emoji: '🚜' },
      { text: 'Shark', emoji: '🦈' },
    ],
    rule: 'Bossy R turns letter A into the open /ɑːr/ sound in Star!',
  },
  {
    id: 'v-or',
    vowel: 'OR',
    type: 'R-Vowel',
    sound: 'R-Sound /ɔːr/',
    phonetic: '/ɔːr/',
    word: 'Fork',
    emoji: '🍴',
    bgPastel: '#FFF1F2',
    borderColor: '#FECDD3',
    accentColor: '#E11D48',
    gradient: ['#FB7185', '#E11D48'],
    words: [
      { text: 'Fork', emoji: '🍴' },
      { text: 'Horn', emoji: '📯' },
      { text: 'Corn', emoji: '🌽' },
      { text: 'Storm', emoji: '⛈️' },
      { text: 'Horse', emoji: '🐴' },
      { text: 'Torch', emoji: '🔦' },
    ],
    rule: 'O followed by R makes the strong /ɔːr/ sound in Fork!',
  },
  {
    id: 'v-oi',
    vowel: 'OI',
    type: 'Diphthong',
    sound: 'OI /ɔɪ/',
    phonetic: '/ɔɪ/',
    word: 'Coin',
    emoji: '🪙',
    bgPastel: '#FFFBEB',
    borderColor: '#FDE68A',
    accentColor: '#D97706',
    gradient: ['#FBBF24', '#D97706'],
    words: [
      { text: 'Coin', emoji: '🪙' },
      { text: 'Oil', emoji: '🛢️' },
      { text: 'Toy', emoji: '🧸' },
      { text: 'Boy', emoji: '👦' },
      { text: 'Joy', emoji: '😊' },
      { text: 'Boil', emoji: '♨️' },
    ],
    rule: 'O and I glide together to say /ɔɪ/ in Coin and Toy!',
  },
  {
    id: 'v-ou',
    vowel: 'OU',
    type: 'Diphthong',
    sound: 'OU /aʊ/',
    phonetic: '/aʊ/',
    word: 'Cloud',
    emoji: '☁️',
    bgPastel: '#F0F9FF',
    borderColor: '#BAE6FD',
    accentColor: '#0284C7',
    gradient: ['#38BDF8', '#0284C7'],
    words: [
      { text: 'Cloud', emoji: '☁️' },
      { text: 'Mouse', emoji: '🐭' },
      { text: 'House', emoji: '🏠' },
      { text: 'Cow', emoji: '🐮' },
      { text: 'Owl', emoji: '🦉' },
      { text: 'Clown', emoji: '🤡' },
    ],
    rule: 'O and U shout /aʊ/ as in Cloud and Mouse!',
  },
  {
    id: 'v-er',
    vowel: 'ER',
    type: 'R-Vowel',
    sound: 'ER /ɜːr/',
    phonetic: '/ɜːr/',
    word: 'Bird',
    emoji: '🐦',
    bgPastel: '#FAF5FF',
    borderColor: '#E9D5FF',
    accentColor: '#7C3AED',
    gradient: ['#C084FC', '#6D28D9'],
    words: [
      { text: 'Bird', emoji: '🐦' },
      { text: 'Girl', emoji: '👧' },
      { text: 'Nurse', emoji: '👩‍⚕️' },
      { text: 'Turtle', emoji: '🐢' },
      { text: 'Fern', emoji: '🌿' },
      { text: 'Shirt', emoji: '👕' },
    ],
    rule: 'ER, IR, and UR all share the same /ɜːr/ sound in Bird and Girl!',
  },
];

// ============================================================
// 3. BLENDS & DIGRAPHS
// ============================================================
const PHONICS_BLENDS = [
  {
    id: 'b-ch',
    sound: 'CH',
    category: 'Digraph',
    phonetic: '/tʃ/',
    word: 'Chair',
    emoji: '🪑',
    bgPastel: '#FFF1F2',
    borderColor: '#FECDD3',
    accentColor: '#E11D48',
    gradient: ['#FB7185', '#E11D48'],
    words: [
      { text: 'Chair', emoji: '🪑' },
      { text: 'Cheese', emoji: '🧀' },
      { text: 'Chick', emoji: '🐥' },
      { text: 'Cherry', emoji: '🍒' },
    ],
    sentence: 'C and H join together to say /tʃ/ as in Chair!',
  },
  {
    id: 'b-sh',
    sound: 'SH',
    category: 'Digraph',
    phonetic: '/ʃ/',
    word: 'Ship',
    emoji: '🚢',
    bgPastel: '#F0F9FF',
    borderColor: '#BAE6FD',
    accentColor: '#0284C7',
    gradient: ['#38BDF8', '#0284C7'],
    words: [
      { text: 'Ship', emoji: '🚢' },
      { text: 'Fish', emoji: '🐟' },
      { text: 'Shoe', emoji: '👟' },
      { text: 'Shell', emoji: '🐚' },
    ],
    sentence: 'S and H combine to whisper /ʃ/ like in Ship and Fish!',
  },
  {
    id: 'b-th',
    sound: 'TH',
    category: 'Digraph',
    phonetic: '/θ/',
    word: 'Thumb',
    emoji: '👍',
    bgPastel: '#F0FDF4',
    borderColor: '#BBF7D0',
    accentColor: '#16A34A',
    gradient: ['#4ADE80', '#15803D'],
    words: [
      { text: 'Thumb', emoji: '👍' },
      { text: 'Three', emoji: '3️⃣' },
      { text: 'Bath', emoji: '🛁' },
      { text: 'Think', emoji: '💡' },
    ],
    sentence: 'T and H create the /θ/ sound as in Thumb and Three!',
  },
  {
    id: 'b-wh',
    sound: 'WH',
    category: 'Digraph',
    phonetic: '/w/',
    word: 'Whale',
    emoji: '🐋',
    bgPastel: '#EFF6FF',
    borderColor: '#BFDBFE',
    accentColor: '#2563EB',
    gradient: ['#60A5FA', '#1D4ED8'],
    words: [
      { text: 'Whale', emoji: '🐋' },
      { text: 'Wheel', emoji: '🛞' },
      { text: 'Whistle', emoji: '😗' },
      { text: 'White', emoji: '⚪' },
    ],
    sentence: 'W and H say /w/ as in Whale and Wheel!',
  },
  {
    id: 'b-ph',
    sound: 'PH',
    category: 'Digraph',
    phonetic: '/f/',
    word: 'Phone',
    emoji: '📱',
    bgPastel: '#FDF2F8',
    borderColor: '#FBCFE8',
    accentColor: '#DB2777',
    gradient: ['#F472B6', '#BE185D'],
    words: [
      { text: 'Phone', emoji: '📱' },
      { text: 'Photo', emoji: '📸' },
      { text: 'Dolphin', emoji: '🐬' },
      { text: 'Elephant', emoji: '🐘' },
    ],
    sentence: 'P and H together sound just like /f/ in Phone!',
  },
  {
    id: 'b-bl',
    sound: 'BL',
    category: 'Blend',
    phonetic: '/bl/',
    word: 'Blue',
    emoji: '💙',
    bgPastel: '#F0FDFA',
    borderColor: '#99F6E4',
    accentColor: '#0D9488',
    gradient: ['#2DD4BF', '#0F766E'],
    words: [
      { text: 'Blue', emoji: '💙' },
      { text: 'Block', emoji: '🧱' },
      { text: 'Blow', emoji: '🌬️' },
      { text: 'Blanket', emoji: '🛌' },
    ],
    sentence: 'B and L blend fast to say /bl/ in Blue!',
  },
  {
    id: 'b-cl',
    sound: 'CL',
    category: 'Blend',
    phonetic: '/kl/',
    word: 'Clock',
    emoji: '⏰',
    bgPastel: '#FFFBEB',
    borderColor: '#FDE68A',
    accentColor: '#D97706',
    gradient: ['#FBBF24', '#D97706'],
    words: [
      { text: 'Clock', emoji: '⏰' },
      { text: 'Cloud', emoji: '☁️' },
      { text: 'Clown', emoji: '🤡' },
      { text: 'Clap', emoji: '👏' },
    ],
    sentence: 'C and L blend to say /kl/ in Clock and Cloud!',
  },
  {
    id: 'b-fl',
    sound: 'FL',
    category: 'Blend',
    phonetic: '/fl/',
    word: 'Flag',
    emoji: '🚩',
    bgPastel: '#FFF1F2',
    borderColor: '#FECDD3',
    accentColor: '#E11D48',
    gradient: ['#FB7185', '#E11D48'],
    words: [
      { text: 'Flag', emoji: '🚩' },
      { text: 'Flower', emoji: '🌸' },
      { text: 'Fly', emoji: '🪰' },
      { text: 'Flame', emoji: '🔥' },
    ],
    sentence: 'F and L blend smoothly to make /fl/ in Flag!',
  },
  {
    id: 'b-gr',
    sound: 'GR',
    category: 'Blend',
    phonetic: '/ɡr/',
    word: 'Grapes',
    emoji: '🍇',
    bgPastel: '#F0FDF4',
    borderColor: '#BBF7D0',
    accentColor: '#16A34A',
    gradient: ['#4ADE80', '#15803D'],
    words: [
      { text: 'Grapes', emoji: '🍇' },
      { text: 'Grass', emoji: '🌿' },
      { text: 'Green', emoji: '🟢' },
      { text: 'Frog', emoji: '🐸' },
    ],
    sentence: 'G and R blend to make /ɡr/ in Grapes and Green!',
  },
  {
    id: 'b-st',
    sound: 'ST',
    category: 'Blend',
    phonetic: '/st/',
    word: 'Star',
    emoji: '⭐',
    bgPastel: '#FFFBEB',
    borderColor: '#FDE68A',
    accentColor: '#D97706',
    gradient: ['#FACC15', '#EA580C'],
    words: [
      { text: 'Star', emoji: '⭐' },
      { text: 'Stop', emoji: '🛑' },
      { text: 'Stamp', emoji: '📮' },
      { text: 'Stairs', emoji: '🪜' },
    ],
    sentence: 'S and T blend into /st/ as in Star and Stop!',
  },
  {
    id: 'b-tr',
    sound: 'TR',
    category: 'Blend',
    phonetic: '/tr/',
    word: 'Train',
    emoji: '🚂',
    bgPastel: '#FAF5FF',
    borderColor: '#E9D5FF',
    accentColor: '#7C3AED',
    gradient: ['#A855F7', '#6D28D9'],
    words: [
      { text: 'Train', emoji: '🚂' },
      { text: 'Tree', emoji: '🌳' },
      { text: 'Truck', emoji: '🚚' },
      { text: 'Triangle', emoji: '📐' },
    ],
    sentence: 'T and R blend together into /tr/ as in Train!',
  },
  {
    id: 'b-sp',
    sound: 'SP',
    category: 'Blend',
    phonetic: '/sp/',
    word: 'Spider',
    emoji: '🕷️',
    bgPastel: '#FFF1F2',
    borderColor: '#FECDD3',
    accentColor: '#E11D48',
    gradient: ['#FB7185', '#E11D48'],
    words: [
      { text: 'Spider', emoji: '🕷️' },
      { text: 'Spoon', emoji: '🥄' },
      { text: 'Spot', emoji: '⚪' },
      { text: 'Spark', emoji: '✨' },
    ],
    sentence: 'S and P blend into /sp/ as in Spider and Spoon!',
  },
  {
    id: 'b-br',
    sound: 'BR',
    category: 'Blend',
    phonetic: '/br/',
    word: 'Bread',
    emoji: '🍞',
    bgPastel: '#FFF7ED',
    borderColor: '#FED7AA',
    accentColor: '#EA580C',
    gradient: ['#FB923C', '#C2410C'],
    words: [
      { text: 'Bread', emoji: '🍞' },
      { text: 'Brush', emoji: '🖌️' },
      { text: 'Brown', emoji: '🟫' },
      { text: 'Broom', emoji: '🧹' },
      { text: 'Brain', emoji: '🧠' },
    ],
    sentence: 'B and R blend together into /br/ in Bread and Brush!',
  },
  {
    id: 'b-cr',
    sound: 'CR',
    category: 'Blend',
    phonetic: '/kr/',
    word: 'Crab',
    emoji: '🦀',
    bgPastel: '#FFF1F2',
    borderColor: '#FECDD3',
    accentColor: '#E11D48',
    gradient: ['#FB7185', '#BE123C'],
    words: [
      { text: 'Crab', emoji: '🦀' },
      { text: 'Crown', emoji: '👑' },
      { text: 'Crayon', emoji: '🖍️' },
      { text: 'Cry', emoji: '😢' },
      { text: 'Crow', emoji: '🐦‍⬛' },
    ],
    sentence: 'C and R blend into /kr/ as in Crab and Crown!',
  },
  {
    id: 'b-dr',
    sound: 'DR',
    category: 'Blend',
    phonetic: '/dr/',
    word: 'Drum',
    emoji: '🥁',
    bgPastel: '#FAF5FF',
    borderColor: '#E9D5FF',
    accentColor: '#7C3AED',
    gradient: ['#C084FC', '#6D28D9'],
    words: [
      { text: 'Drum', emoji: '🥁' },
      { text: 'Dragon', emoji: '🐉' },
      { text: 'Dress', emoji: '👗' },
      { text: 'Drop', emoji: '💧' },
      { text: 'Drink', emoji: '🥤' },
    ],
    sentence: 'D and R roll into /dr/ as in Drum and Dragon!',
  },
  {
    id: 'b-fr',
    sound: 'FR',
    category: 'Blend',
    phonetic: '/fr/',
    word: 'Frog',
    emoji: '🐸',
    bgPastel: '#F0FDF4',
    borderColor: '#BBF7D0',
    accentColor: '#16A34A',
    gradient: ['#4ADE80', '#15803D'],
    words: [
      { text: 'Frog', emoji: '🐸' },
      { text: 'Fruit', emoji: '🍎' },
      { text: 'Friend', emoji: '🧑‍🤝‍🧑' },
      { text: 'Frame', emoji: '🖼️' },
      { text: 'Fries', emoji: '🍟' },
    ],
    sentence: 'F and R blend fast to say /fr/ in Frog and Fruit!',
  },
  {
    id: 'b-pr',
    sound: 'PR',
    category: 'Blend',
    phonetic: '/pr/',
    word: 'Present',
    emoji: '🎁',
    bgPastel: '#FDF2F8',
    borderColor: '#FBCFE8',
    accentColor: '#DB2777',
    gradient: ['#F472B6', '#BE185D'],
    words: [
      { text: 'Present', emoji: '🎁' },
      { text: 'Princess', emoji: '👸' },
      { text: 'Prince', emoji: '🤴' },
      { text: 'Price', emoji: '🏷️' },
      { text: 'Print', emoji: '🖨️' },
    ],
    sentence: 'P and R blend to make /pr/ in Present and Princess!',
  },
  {
    id: 'b-gl',
    sound: 'GL',
    category: 'Blend',
    phonetic: '/ɡl/',
    word: 'Globe',
    emoji: '🌍',
    bgPastel: '#F0FDFA',
    borderColor: '#99F6E4',
    accentColor: '#0D9488',
    gradient: ['#2DD4BF', '#0F766E'],
    words: [
      { text: 'Globe', emoji: '🌍' },
      { text: 'Glass', emoji: '🥛' },
      { text: 'Glue', emoji: '🧴' },
      { text: 'Glove', emoji: '🧤' },
      { text: 'Glow', emoji: '🌟' },
    ],
    sentence: 'G and L glide into /ɡl/ as in Globe and Glue!',
  },
  {
    id: 'b-pl',
    sound: 'PL',
    category: 'Blend',
    phonetic: '/pl/',
    word: 'Plane',
    emoji: '✈️',
    bgPastel: '#EFF6FF',
    borderColor: '#BFDBFE',
    accentColor: '#2563EB',
    gradient: ['#60A5FA', '#1D4ED8'],
    words: [
      { text: 'Plane', emoji: '✈️' },
      { text: 'Plant', emoji: '🪴' },
      { text: 'Plate', emoji: '🍽️' },
      { text: 'Plug', emoji: '🔌' },
      { text: 'Play', emoji: '🎮' },
    ],
    sentence: 'P and L blend into /pl/ as in Plane and Plant!',
  },
  {
    id: 'b-sl',
    sound: 'SL',
    category: 'Blend',
    phonetic: '/sl/',
    word: 'Slide',
    emoji: '🛝',
    bgPastel: '#EEF2FF',
    borderColor: '#C7D2FE',
    accentColor: '#4F46E5',
    gradient: ['#818CF8', '#4338CA'],
    words: [
      { text: 'Slide', emoji: '🛝' },
      { text: 'Sleep', emoji: '😴' },
      { text: 'Slow', emoji: '🐢' },
      { text: 'Sled', emoji: '🛷' },
      { text: 'Slice', emoji: '🍕' },
    ],
    sentence: 'S and L slide into /sl/ as in Slide and Sleep!',
  },
  {
    id: 'b-sk',
    sound: 'SK',
    category: 'Blend',
    phonetic: '/sk/',
    word: 'Skate',
    emoji: '⛸️',
    bgPastel: '#F0F9FF',
    borderColor: '#BAE6FD',
    accentColor: '#0284C7',
    gradient: ['#38BDF8', '#0284C7'],
    words: [
      { text: 'Skate', emoji: '⛸️' },
      { text: 'Sky', emoji: '🌌' },
      { text: 'Skirt', emoji: '👗' },
      { text: 'Skip', emoji: '🦘' },
      { text: 'Skill', emoji: '🎯' },
    ],
    sentence: 'S and K blend sharp into /sk/ as in Skate and Sky!',
  },
  {
    id: 'b-sm',
    sound: 'SM',
    category: 'Blend',
    phonetic: '/sm/',
    word: 'Smile',
    emoji: '😊',
    bgPastel: '#FFFBEB',
    borderColor: '#FDE68A',
    accentColor: '#D97706',
    gradient: ['#FBBF24', '#D97706'],
    words: [
      { text: 'Smile', emoji: '😊' },
      { text: 'Small', emoji: '🐜' },
      { text: 'Smoke', emoji: '💨' },
      { text: 'Smart', emoji: '🧠' },
      { text: 'Smell', emoji: '👃' },
    ],
    sentence: 'S and M blend into /sm/ as in Smile and Smart!',
  },
  {
    id: 'b-sn',
    sound: 'SN',
    category: 'Blend',
    phonetic: '/sn/',
    word: 'Snake',
    emoji: '🐍',
    bgPastel: '#F0FDF4',
    borderColor: '#BBF7D0',
    accentColor: '#16A34A',
    gradient: ['#4ADE80', '#16A34A'],
    words: [
      { text: 'Snake', emoji: '🐍' },
      { text: 'Snail', emoji: '🐌' },
      { text: 'Snow', emoji: '❄️' },
      { text: 'Snack', emoji: '🍿' },
      { text: 'Snap', emoji: '🫰' },
    ],
    sentence: 'S and N snap into /sn/ as in Snake and Snow!',
  },
  {
    id: 'b-sw',
    sound: 'SW',
    category: 'Blend',
    phonetic: '/sw/',
    word: 'Swim',
    emoji: '🏊',
    bgPastel: '#F0FDFA',
    borderColor: '#99F6E4',
    accentColor: '#0D9488',
    gradient: ['#2DD4BF', '#0E7490'],
    words: [
      { text: 'Swim', emoji: '🏊' },
      { text: 'Swan', emoji: '🦢' },
      { text: 'Swing', emoji: '🪁' },
      { text: 'Sweet', emoji: '🍬' },
      { text: 'Switch', emoji: '🔘' },
    ],
    sentence: 'S and W sweep into /sw/ as in Swim and Swing!',
  },
  {
    id: 'b-ck',
    sound: 'CK',
    category: 'Digraph',
    phonetic: '/k/',
    word: 'Duck',
    emoji: '🦆',
    bgPastel: '#FFFBEB',
    borderColor: '#FDE68A',
    accentColor: '#D97706',
    gradient: ['#FACC15', '#EA580C'],
    words: [
      { text: 'Duck', emoji: '🦆' },
      { text: 'Clock', emoji: '⏰' },
      { text: 'Lock', emoji: '🔒' },
      { text: 'Sock', emoji: '🧦' },
      { text: 'Rock', emoji: '🪨' },
    ],
    sentence: 'C and K end words with a crisp /k/ as in Duck and Clock!',
  },
  {
    id: 'b-ng',
    sound: 'NG',
    category: 'Digraph',
    phonetic: '/ŋ/',
    word: 'King',
    emoji: '👑',
    bgPastel: '#FAF5FF',
    borderColor: '#E9D5FF',
    accentColor: '#7C3AED',
    gradient: ['#A855F7', '#6D28D9'],
    words: [
      { text: 'King', emoji: '👑' },
      { text: 'Ring', emoji: '💍' },
      { text: 'Wing', emoji: '🪽' },
      { text: 'Song', emoji: '🎵' },
      { text: 'Sing', emoji: '🎤' },
    ],
    sentence: 'N and G sing together to make /ŋ/ in King and Ring!',
  },
  {
    id: 'b-qu',
    sound: 'QU',
    category: 'Digraph',
    phonetic: '/kw/',
    word: 'Queen',
    emoji: '👸',
    bgPastel: '#FDF2F8',
    borderColor: '#FBCFE8',
    accentColor: '#DB2777',
    gradient: ['#F472B6', '#BE185D'],
    words: [
      { text: 'Queen', emoji: '👸' },
      { text: 'Quilt', emoji: '🧵' },
      { text: 'Quiet', emoji: '🤫' },
      { text: 'Quick', emoji: '⚡' },
      { text: 'Quiz', emoji: '❓' },
    ],
    sentence: 'Q and U always stick together to say /kw/ in Queen!',
  },
];

// ============================================================
// 4. CVC WORD FAMILIES
// ============================================================
const CVC_FAMILIES = [
  {
    id: 'cvc-at',
    family: '-AT',
    sound: '/æt/',
    exampleWord: 'Cat',
    emoji: '🐱',
    bgPastel: '#FFF1F2',
    borderColor: '#FECDD3',
    accentColor: '#E11D48',
    gradient: ['#FB7185', '#E11D48'],
    words: [
      { word: 'Bat', emoji: '🦇', blend: 'B - A - T' },
      { word: 'Cat', emoji: '🐱', blend: 'C - A - T' },
      { word: 'Hat', emoji: '🎩', blend: 'H - A - T' },
      { word: 'Mat', emoji: '🧘', blend: 'M - A - T' },
      { word: 'Rat', emoji: '🐀', blend: 'R - A - T' },
    ],
    sentence: 'The cat in a hat sat on the mat!',
  },
  {
    id: 'cvc-en',
    family: '-EN',
    sound: '/en/',
    exampleWord: 'Hen',
    emoji: '🐔',
    bgPastel: '#FFFBEB',
    borderColor: '#FDE68A',
    accentColor: '#D97706',
    gradient: ['#FBBF24', '#D97706'],
    words: [
      { word: 'Den', emoji: '🦁', blend: 'D - E - N' },
      { word: 'Hen', emoji: '🐔', blend: 'H - E - N' },
      { word: 'Men', emoji: '👨‍👦', blend: 'M - E - N' },
      { word: 'Pen', emoji: '🖊️', blend: 'P - E - N' },
      { word: 'Ten', emoji: '🔟', blend: 'T - E - N' },
    ],
    sentence: 'Ten red hens in the lion den!',
  },
  {
    id: 'cvc-in',
    family: '-IN',
    sound: '/ɪn/',
    exampleWord: 'Pin',
    emoji: '📍',
    bgPastel: '#F0F9FF',
    borderColor: '#BAE6FD',
    accentColor: '#0284C7',
    gradient: ['#38BDF8', '#0284C7'],
    words: [
      { word: 'Bin', emoji: '🗑️', blend: 'B - I - N' },
      { word: 'Fin', emoji: '🦈', blend: 'F - I - N' },
      { word: 'Pin', emoji: '📍', blend: 'P - I - N' },
      { word: 'Tin', emoji: '🥫', blend: 'T - I - N' },
      { word: 'Win', emoji: '🏆', blend: 'W - I - N' },
    ],
    sentence: 'Drop the pin in the tin bin to win!',
  },
  {
    id: 'cvc-op',
    family: '-OP',
    sound: '/ɒp/',
    exampleWord: 'Mop',
    emoji: '🧹',
    bgPastel: '#EEF2FF',
    borderColor: '#C7D2FE',
    accentColor: '#4F46E5',
    gradient: ['#818CF8', '#4F46E5'],
    words: [
      { word: 'Hop', emoji: '🦘', blend: 'H - O - P' },
      { word: 'Mop', emoji: '🧹', blend: 'M - O - P' },
      { word: 'Pop', emoji: '🍿', blend: 'P - O - P' },
      { word: 'Top', emoji: '🎯', blend: 'T - O - P' },
      { word: 'Stop', emoji: '🛑', blend: 'S - T - O - P' },
    ],
    sentence: 'Hop to the top and do not stop!',
  },
  {
    id: 'cvc-ug',
    family: '-UG',
    sound: '/ʌɡ/',
    exampleWord: 'Bug',
    emoji: '🐛',
    bgPastel: '#F0FDF4',
    borderColor: '#BBF7D0',
    accentColor: '#16A34A',
    gradient: ['#4ADE80', '#16A34A'],
    words: [
      { word: 'Bug', emoji: '🐛', blend: 'B - U - G' },
      { word: 'Jug', emoji: '🏺', blend: 'J - U - G' },
      { word: 'Mug', emoji: '☕', blend: 'M - U - G' },
      { word: 'Rug', emoji: '🧶', blend: 'R - U - G' },
      { word: 'Hug', emoji: '🤗', blend: 'H - U - G' },
    ],
    sentence: 'A cute little bug giving a warm hug on the rug!',
  },
  {
    id: 'cvc-an',
    family: '-AN',
    sound: '/æn/',
    exampleWord: 'Pan',
    emoji: '🍳',
    bgPastel: '#FDF2F8',
    borderColor: '#FBCFE8',
    accentColor: '#DB2777',
    gradient: ['#F472B6', '#DB2777'],
    words: [
      { word: 'Can', emoji: '🥫', blend: 'C - A - N' },
      { word: 'Fan', emoji: '🪭', blend: 'F - A - N' },
      { word: 'Man', emoji: '👨', blend: 'M - A - N' },
      { word: 'Pan', emoji: '🍳', blend: 'P - A - N' },
      { word: 'Van', emoji: '🚐', blend: 'V - A - N' },
    ],
    sentence: 'A man in a van with a frying pan!',
  },
  {
    id: 'cvc-ot',
    family: '-OT',
    sound: '/ɒt/',
    exampleWord: 'Pot',
    emoji: '🍲',
    bgPastel: '#FFFBEB',
    borderColor: '#FDE68A',
    accentColor: '#D97706',
    gradient: ['#FACC15', '#EA580C'],
    words: [
      { word: 'Cot', emoji: '🛏️', blend: 'C - O - T' },
      { word: 'Dot', emoji: '🔘', blend: 'D - O - T' },
      { word: 'Hot', emoji: '🔥', blend: 'H - O - T' },
      { word: 'Pot', emoji: '🍲', blend: 'P - O - T' },
      { word: 'Spot', emoji: '🎯', blend: 'S - P - O - T' },
    ],
    sentence: 'The pot on the spot is super hot!',
  },
  {
    id: 'cvc-ap',
    family: '-AP',
    sound: '/æp/',
    exampleWord: 'Cap',
    emoji: '🧢',
    bgPastel: '#FFF1F2',
    borderColor: '#FECDD3',
    accentColor: '#E11D48',
    gradient: ['#FB7185', '#E11D48'],
    words: [
      { word: 'Cap', emoji: '🧢', blend: 'C - A - P' },
      { word: 'Map', emoji: '🗺️', blend: 'M - A - P' },
      { word: 'Nap', emoji: '😴', blend: 'N - A - P' },
      { word: 'Tap', emoji: '🚰', blend: 'T - A - P' },
      { word: 'Lap', emoji: '🏃', blend: 'L - A - P' },
    ],
    sentence: 'Take a quick nap with a cap on your lap!',
  },
  {
    id: 'cvc-ag',
    family: '-AG',
    sound: '/æɡ/',
    exampleWord: 'Bag',
    emoji: '🎒',
    bgPastel: '#F0FDFA',
    borderColor: '#99F6E4',
    accentColor: '#0D9488',
    gradient: ['#2DD4BF', '#0F766E'],
    words: [
      { word: 'Bag', emoji: '🎒', blend: 'B - A - G' },
      { word: 'Rag', emoji: '🧹', blend: 'R - A - G' },
      { word: 'Tag', emoji: '🏷️', blend: 'T - A - G' },
      { word: 'Wag', emoji: '🐕', blend: 'W - A - G' },
      { word: 'Flag', emoji: '🚩', blend: 'F - L - A - G' },
    ],
    sentence: 'A cute puppy wagging by the school bag!',
  },
  {
    id: 'cvc-ad',
    family: '-AD',
    sound: '/æd/',
    exampleWord: 'Dad',
    emoji: '👨',
    bgPastel: '#EFF6FF',
    borderColor: '#BFDBFE',
    accentColor: '#2563EB',
    gradient: ['#60A5FA', '#1D4ED8'],
    words: [
      { word: 'Dad', emoji: '👨', blend: 'D - A - D' },
      { word: 'Mad', emoji: '😡', blend: 'M - A - D' },
      { word: 'Sad', emoji: '😢', blend: 'S - A - D' },
      { word: 'Bad', emoji: '👎', blend: 'B - A - D' },
      { word: 'Pad', emoji: '📝', blend: 'P - A - D' },
    ],
    sentence: 'Dad writes notes on his sketch pad!',
  },
  {
    id: 'cvc-am',
    family: '-AM',
    sound: '/æm/',
    exampleWord: 'Jam',
    emoji: '🍓',
    bgPastel: '#FDF2F8',
    borderColor: '#FBCFE8',
    accentColor: '#DB2777',
    gradient: ['#F472B6', '#BE185D'],
    words: [
      { word: 'Jam', emoji: '🍓', blend: 'J - A - M' },
      { word: 'Ham', emoji: '🍖', blend: 'H - A - M' },
      { word: 'Yam', emoji: '🍠', blend: 'Y - A - M' },
      { word: 'Ram', emoji: '🐏', blend: 'R - A - M' },
      { word: 'Dam', emoji: '🦫', blend: 'D - A - M' },
    ],
    sentence: 'Sweet strawberry jam on tasty bread!',
  },
  {
    id: 'cvc-ed',
    family: '-ED',
    sound: '/ed/',
    exampleWord: 'Bed',
    emoji: '🛏️',
    bgPastel: '#FFF1F2',
    borderColor: '#FECDD3',
    accentColor: '#E11D48',
    gradient: ['#FB7185', '#E11D48'],
    words: [
      { word: 'Bed', emoji: '🛏️', blend: 'B - E - D' },
      { word: 'Red', emoji: '🔴', blend: 'R - E - D' },
      { word: 'Fed', emoji: '🥣', blend: 'F - E - D' },
      { word: 'Led', emoji: '🔦', blend: 'L - E - D' },
      { word: 'Wed', emoji: '💍', blend: 'W - E - D' },
    ],
    sentence: 'The teddy bear sleeps in a warm red bed!',
  },
  {
    id: 'cvc-et',
    family: '-ET',
    sound: '/et/',
    exampleWord: 'Net',
    emoji: '🥅',
    bgPastel: '#F0F9FF',
    borderColor: '#BAE6FD',
    accentColor: '#0284C7',
    gradient: ['#38BDF8', '#0284C7'],
    words: [
      { word: 'Jet', emoji: '✈️', blend: 'J - E - T' },
      { word: 'Net', emoji: '🥅', blend: 'N - E - T' },
      { word: 'Pet', emoji: '🐶', blend: 'P - E - T' },
      { word: 'Wet', emoji: '💦', blend: 'W - E - T' },
      { word: 'Vet', emoji: '🩺', blend: 'V - E - T' },
    ],
    sentence: 'The wet pet went to see the kindly vet!',
  },
  {
    id: 'cvc-eg',
    family: '-EG',
    sound: '/eɡ/',
    exampleWord: 'Leg',
    emoji: '🦵',
    bgPastel: '#FFFBEB',
    borderColor: '#FDE68A',
    accentColor: '#D97706',
    gradient: ['#FBBF24', '#D97706'],
    words: [
      { word: 'Leg', emoji: '🦵', blend: 'L - E - G' },
      { word: 'Peg', emoji: '📌', blend: 'P - E - G' },
      { word: 'Beg', emoji: '🙏', blend: 'B - E - G' },
      { word: 'Egg', emoji: '🥚', blend: 'E - G - G' },
      { word: 'Keg', emoji: '🛢️', blend: 'K - E - G' },
    ],
    sentence: 'Hop on one leg and hang clothes on the peg!',
  },
  {
    id: 'cvc-ig',
    family: '-IG',
    sound: '/ɪɡ/',
    exampleWord: 'Pig',
    emoji: '🐷',
    bgPastel: '#F0FDF4',
    borderColor: '#BBF7D0',
    accentColor: '#16A34A',
    gradient: ['#4ADE80', '#15803D'],
    words: [
      { word: 'Big', emoji: '🐘', blend: 'B - I - G' },
      { word: 'Dig', emoji: '⛏️', blend: 'D - I - G' },
      { word: 'Fig', emoji: '🫐', blend: 'F - I - G' },
      { word: 'Pig', emoji: '🐷', blend: 'P - I - G' },
      { word: 'Wig', emoji: '👱', blend: 'W - I - G' },
    ],
    sentence: 'A big pink pig dancing in a funny wig!',
  },
  {
    id: 'cvc-ip',
    family: '-IP',
    sound: '/ɪp/',
    exampleWord: 'Lip',
    emoji: '👄',
    bgPastel: '#FAF5FF',
    borderColor: '#E9D5FF',
    accentColor: '#7C3AED',
    gradient: ['#C084FC', '#6D28D9'],
    words: [
      { word: 'Dip', emoji: '🥣', blend: 'D - I - P' },
      { word: 'Lip', emoji: '👄', blend: 'L - I - P' },
      { word: 'Rip', emoji: '📜', blend: 'R - I - P' },
      { word: 'Sip', emoji: '🥤', blend: 'S - I - P' },
      { word: 'Tip', emoji: '💡', blend: 'T - I - P' },
    ],
    sentence: 'Take a cool sip of juice through the straw!',
  },
  {
    id: 'cvc-it',
    family: '-IT',
    sound: '/ɪt/',
    exampleWord: 'Sit',
    emoji: '🪑',
    bgPastel: '#EEF2FF',
    borderColor: '#C7D2FE',
    accentColor: '#4F46E5',
    gradient: ['#818CF8', '#4338CA'],
    words: [
      { word: 'Bit', emoji: '🍪', blend: 'B - I - T' },
      { word: 'Fit', emoji: '🏃', blend: 'F - I - T' },
      { word: 'Hit', emoji: '🏏', blend: 'H - I - T' },
      { word: 'Kit', emoji: '🧰', blend: 'K - I - T' },
      { word: 'Sit', emoji: '🪑', blend: 'S - I - T' },
    ],
    sentence: 'Sit on the chair and check the doctor kit!',
  },
  {
    id: 'cvc-og',
    family: '-OG',
    sound: '/ɒɡ/',
    exampleWord: 'Dog',
    emoji: '🐶',
    bgPastel: '#F0FDF4',
    borderColor: '#BBF7D0',
    accentColor: '#16A34A',
    gradient: ['#4ADE80', '#16A34A'],
    words: [
      { word: 'Dog', emoji: '🐶', blend: 'D - O - G' },
      { word: 'Fog', emoji: '🌫️', blend: 'F - O - G' },
      { word: 'Hog', emoji: '🐗', blend: 'H - O - G' },
      { word: 'Jog', emoji: '🏃', blend: 'J - O - G' },
      { word: 'Log', emoji: '🪵', blend: 'L - O - G' },
    ],
    sentence: 'A happy dog went for a jog near the log!',
  },
  {
    id: 'cvc-ox',
    family: '-OX',
    sound: '/ɒks/',
    exampleWord: 'Box',
    emoji: '📦',
    bgPastel: '#FFF7ED',
    borderColor: '#FED7AA',
    accentColor: '#EA580C',
    gradient: ['#FB923C', '#C2410C'],
    words: [
      { word: 'Box', emoji: '📦', blend: 'B - O - X' },
      { word: 'Fox', emoji: '🦊', blend: 'F - O - X' },
      { word: 'Ox', emoji: '🐂', blend: 'O - X' },
      { word: 'Pox', emoji: '🤒', blend: 'P - O - X' },
      { word: 'Six', emoji: '6️⃣', blend: 'S - I - X' },
    ],
    sentence: 'A sly little orange fox inside a cardboard box!',
  },
  {
    id: 'cvc-un',
    family: '-UN',
    sound: '/ʌn/',
    exampleWord: 'Sun',
    emoji: '☀️',
    bgPastel: '#FFFBEB',
    borderColor: '#FDE68A',
    accentColor: '#D97706',
    gradient: ['#FACC15', '#EA580C'],
    words: [
      { word: 'Bun', emoji: '🍞', blend: 'B - U - N' },
      { word: 'Fun', emoji: '🥳', blend: 'F - U - N' },
      { word: 'Run', emoji: '🏃', blend: 'R - U - N' },
      { word: 'Sun', emoji: '☀️', blend: 'S - U - N' },
      { word: 'Nun', emoji: '🕊️', blend: 'N - U - N' },
    ],
    sentence: 'Run in the bright warm sun and have fun!',
  },
  {
    id: 'cvc-ut',
    family: '-UT',
    sound: '/ʌt/',
    exampleWord: 'Hut',
    emoji: '🛖',
    bgPastel: '#F0FDFA',
    borderColor: '#99F6E4',
    accentColor: '#0D9488',
    gradient: ['#2DD4BF', '#0F766E'],
    words: [
      { word: 'Cut', emoji: '✂️', blend: 'C - U - T' },
      { word: 'Hut', emoji: '🛖', blend: 'H - U - T' },
      { word: 'Nut', emoji: '🥜', blend: 'N - U - T' },
      { word: 'Gut', emoji: '🥊', blend: 'G - U - T' },
      { word: 'Rut', emoji: '🛣️', blend: 'R - U - T' },
    ],
    sentence: 'Crack a tasty nut outside the cozy hut!',
  },
  {
    id: 'cvc-ub',
    family: '-UB',
    sound: '/ʌb/',
    exampleWord: 'Tub',
    emoji: '🛁',
    bgPastel: '#EEF2FF',
    borderColor: '#C7D2FE',
    accentColor: '#4F46E5',
    gradient: ['#818CF8', '#4338CA'],
    words: [
      { word: 'Cub', emoji: '🐻', blend: 'C - U - B' },
      { word: 'Rub', emoji: '🧼', blend: 'R - U - B' },
      { word: 'Tub', emoji: '🛁', blend: 'T - U - B' },
      { word: 'Sub', emoji: '🥪', blend: 'S - U - B' },
      { word: 'Hub', emoji: '🚲', blend: 'H - U - B' },
    ],
    sentence: 'A cute bear cub takes a splash in the tub!',
  },
];

// ============================================================
// 5. RHYMING WORD PAIRS
// ============================================================
const RHYME_PAIRS = [
  { id: 'r1', w1: 'Cat', e1: '🐱', w2: 'Hat', e2: '🎩', rhyme: '-AT', bgPastel: '#FFF1F2', borderColor: '#FECDD3', accentColor: '#E11D48', gradient: ['#FB7185', '#E11D48'] },
  { id: 'r2', w1: 'Dog', e1: '🐶', w2: 'Frog', e2: '🐸', rhyme: '-OG', bgPastel: '#F0FDF4', borderColor: '#BBF7D0', accentColor: '#16A34A', gradient: ['#4ADE80', '#15803D'] },
  { id: 'r3', w1: 'Sun', e1: '☀️', w2: 'Run', e2: '🏃', rhyme: '-UN', bgPastel: '#FFFBEB', borderColor: '#FDE68A', accentColor: '#D97706', gradient: ['#FACC15', '#EA580C'] },
  { id: 'r4', w1: 'Star', e1: '⭐', w2: 'Car', e2: '🚗', rhyme: '-AR', bgPastel: '#EFF6FF', borderColor: '#BFDBFE', accentColor: '#2563EB', gradient: ['#60A5FA', '#1D4ED8'] },
  { id: 'r5', w1: 'Bee', e1: '🐝', w2: 'Tree', e2: '🌳', rhyme: '-EE', bgPastel: '#F0FDFA', borderColor: '#99F6E4', accentColor: '#0D9488', gradient: ['#2DD4BF', '#0F766E'] },
  { id: 'r6', w1: 'Fox', e1: '🦊', w2: 'Box', e2: '📦', rhyme: '-OX', bgPastel: '#FDF2F8', borderColor: '#FBCFE8', accentColor: '#DB2777', gradient: ['#F472B6', '#BE185D'] },
  { id: 'r7', w1: 'Boat', e1: '⛵', w2: 'Coat', e2: '🧥', rhyme: '-OAT', bgPastel: '#EEF2FF', borderColor: '#C7D2FE', accentColor: '#4F46E5', gradient: ['#818CF8', '#4338CA'] },
  { id: 'r8', w1: 'King', e1: '👑', w2: 'Ring', e2: '💍', rhyme: '-ING', bgPastel: '#FFFBEB', borderColor: '#FDE68A', accentColor: '#D97706', gradient: ['#FBBF24', '#D97706'] },
  { id: 'r9', w1: 'Hen', e1: '🐔', w2: 'Pen', e2: '🖊️', rhyme: '-EN', bgPastel: '#FFF7ED', borderColor: '#FED7AA', accentColor: '#EA580C', gradient: ['#FB923C', '#C2410C'] },
  { id: 'r10', w1: 'Pig', e1: '🐷', w2: 'Wig', e2: '👱', rhyme: '-IG', bgPastel: '#F0FDF4', borderColor: '#BBF7D0', accentColor: '#16A34A', gradient: ['#4ADE80', '#15803D'] },
  { id: 'r11', w1: 'Moon', e1: '🌙', w2: 'Spoon', e2: '🥄', rhyme: '-OON', bgPastel: '#EEF2FF', borderColor: '#C7D2FE', accentColor: '#4F46E5', gradient: ['#818CF8', '#4338CA'] },
  { id: 'r12', w1: 'Duck', e1: '🦆', w2: 'Truck', e2: '🚚', rhyme: '-UCK', bgPastel: '#FFFBEB', borderColor: '#FDE68A', accentColor: '#D97706', gradient: ['#FACC15', '#EA580C'] },
  { id: 'r13', w1: 'Cake', e1: '🎂', w2: 'Lake', e2: '🏞️', rhyme: '-AKE', bgPastel: '#FDF2F8', borderColor: '#FBCFE8', accentColor: '#DB2777', gradient: ['#F472B6', '#BE185D'] },
  { id: 'r14', w1: 'Blue', e1: '💙', w2: 'Glue', e2: '🧴', rhyme: '-UE', bgPastel: '#F0F9FF', borderColor: '#BAE6FD', accentColor: '#0284C7', gradient: ['#38BDF8', '#0284C7'] },
  { id: 'r15', w1: 'Bell', e1: '🔔', w2: 'Well', e2: '🪣', rhyme: '-ELL', bgPastel: '#FFF1F2', borderColor: '#FECDD3', accentColor: '#E11D48', gradient: ['#FB7185', '#E11D48'] },
  { id: 'r16', w1: 'Bear', e1: '🐻', w2: 'Pear', e2: '🍐', rhyme: '-EAR', bgPastel: '#F0FDFA', borderColor: '#99F6E4', accentColor: '#0D9488', gradient: ['#2DD4BF', '#0F766E'] },
  { id: 'r17', w1: 'Mouse', e1: '🐭', w2: 'House', e2: '🏠', rhyme: '-OUSE', bgPastel: '#EFF6FF', borderColor: '#BFDBFE', accentColor: '#2563EB', gradient: ['#60A5FA', '#1D4ED8'] },
  { id: 'r18', w1: 'Ball', e1: '⚽', w2: 'Wall', e2: '🧱', rhyme: '-ALL', bgPastel: '#FAF5FF', borderColor: '#E9D5FF', accentColor: '#7C3AED', gradient: ['#C084FC', '#6D28D9'], words: [] },
  { id: 'r19', w1: 'Bed', e1: '🛏️', w2: 'Red', e2: '🔴', rhyme: '-ED', bgPastel: '#FFF1F2', borderColor: '#FECDD3', accentColor: '#E11D48', gradient: ['#FB7185', '#BE123C'] },
  { id: 'r20', w1: 'Fish', e1: '🐟', w2: 'Dish', e2: '🍽️', rhyme: '-ISH', bgPastel: '#F0F9FF', borderColor: '#BAE6FD', accentColor: '#0284C7', gradient: ['#38BDF8', '#0284C7'] },
  { id: 'r21', w1: 'Pan', e1: '🍳', w2: 'Van', e2: '🚐', rhyme: '-AN', bgPastel: '#FDF2F8', borderColor: '#FBCFE8', accentColor: '#DB2777', gradient: ['#F472B6', '#DB2777'] },
  { id: 'r22', w1: 'Hop', e1: '🦘', w2: 'Mop', e2: '🧹', rhyme: '-OP', bgPastel: '#EEF2FF', borderColor: '#C7D2FE', accentColor: '#4F46E5', gradient: ['#818CF8', '#4338CA'] },
  { id: 'r23', w1: 'Bug', e1: '🐛', w2: 'Hug', e2: '🤗', rhyme: '-UG', bgPastel: '#F0FDF4', borderColor: '#BBF7D0', accentColor: '#16A34A', gradient: ['#4ADE80', '#16A34A'] },
  { id: 'r24', w1: 'Jet', e1: '✈️', w2: 'Net', e2: '🥅', rhyme: '-ET', bgPastel: '#FFFBEB', borderColor: '#FDE68A', accentColor: '#D97706', gradient: ['#FACC15', '#EA580C'] },
];

// ============================================================
// 6. PHONICS QUIZ QUESTIONS
// ============================================================
const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: 'Which letter sound does 🍎 Apple start with?',
    options: ['Letter A', 'Letter B', 'Letter C', 'Letter D'],
    answer: 'Letter A',
    emoji: '🍎',
    explanation: 'A says /æ/ as in Apple!',
  },
  {
    id: 2,
    question: 'Which word starts with the "SH" sound?',
    options: ['Ship', 'Chair', 'Tree', 'King'],
    answer: 'Ship',
    emoji: '🚢',
    explanation: 'S-H makes the /ʃ/ sound in Ship!',
  },
  {
    id: 3,
    question: 'Which word rhymes with 🐱 "Cat"?',
    options: ['Hat', 'Dog', 'Sun', 'Pig'],
    answer: 'Hat',
    emoji: '🎩',
    explanation: 'Cat and Hat both belong to the -AT family!',
  },
  {
    id: 4,
    question: 'Which word belongs to the "-UG" family?',
    options: ['Bug', 'Pen', 'Hop', 'Car'],
    answer: 'Bug',
    emoji: '🐛',
    explanation: 'Bug ends with U-G!',
  },
  {
    id: 5,
    question: 'What is the vowel in the word ☀️ "Sun"?',
    options: ['Letter U', 'Letter A', 'Letter E', 'Letter O'],
    answer: 'Letter U',
    emoji: '☀️',
    explanation: 'S - U - N has the short vowel U!',
  },
  {
    id: 6,
    question: 'Which word has the "CH" sound?',
    options: ['Cheese', 'Fish', 'Thumb', 'Blue'],
    answer: 'Cheese',
    emoji: '🧀',
    explanation: 'C-H says /tʃ/ as in Cheese!',
  },
  {
    id: 7,
    question: 'Which word rhymes with 🐶 "Dog"?',
    options: ['Frog', 'Bat', 'Egg', 'Cup'],
    answer: 'Frog',
    emoji: '🐸',
    explanation: 'Dog and Frog share the -OG rhyme!',
  },
  {
    id: 8,
    question: 'Which word starts with the "TR" blend?',
    options: ['Train', 'Clock', 'Flag', 'Star'],
    answer: 'Train',
    emoji: '🚂',
    explanation: 'T-R blends together to say /tr/ in Train!',
  },
  {
    id: 9,
    question: 'Which word starts with the "BL" blend?',
    options: ['Blue', 'Grapes', 'Frog', 'Crown'],
    answer: 'Blue',
    emoji: '💙',
    explanation: 'B-L blends to say /bl/ in Blue!',
  },
  {
    id: 10,
    question: 'Which word belongs to the "-IN" family?',
    options: ['Pin', 'Cat', 'Hut', 'Mop'],
    answer: 'Pin',
    emoji: '📍',
    explanation: 'P - I - N belongs to the -IN family!',
  },
  {
    id: 11,
    question: 'Which word rhymes with 🌙 "Moon"?',
    options: ['Spoon', 'Star', 'Bed', 'Cap'],
    answer: 'Spoon',
    emoji: '🥄',
    explanation: 'Moon and Spoon rhyme with -OON!',
  },
  {
    id: 12,
    question: 'What vowel sound is in the word 🎂 "Cake"?',
    options: ['Long A', 'Short A', 'Short E', 'Short U'],
    answer: 'Long A',
    emoji: '🎂',
    explanation: 'Magic E gives A its long /eɪ/ sound in Cake!',
  },
  {
    id: 13,
    question: 'Which digraph is in the word 📱 "Phone"?',
    options: ['PH', 'TH', 'SH', 'CH'],
    answer: 'PH',
    emoji: '📱',
    explanation: 'P-H sounds like /f/ in Phone!',
  },
  {
    id: 14,
    question: 'Which word starts with the "GR" blend?',
    options: ['Grapes', 'Train', 'Smile', 'Clock'],
    answer: 'Grapes',
    emoji: '🍇',
    explanation: 'G-R blends to say /ɡr/ in Grapes!',
  },
  {
    id: 15,
    question: 'Which word belongs to the "-ET" family?',
    options: ['Net', 'Sun', 'Dog', 'Van'],
    answer: 'Net',
    emoji: '🥅',
    explanation: 'N - E - T belongs to the -ET family!',
  },
  {
    id: 16,
    question: 'Which word rhymes with 👑 "King"?',
    options: ['Ring', 'Cup', 'Fan', 'Bat'],
    answer: 'Ring',
    emoji: '💍',
    explanation: 'King and Ring both end with -ING!',
  },
  {
    id: 17,
    question: 'What vowel sound is in the word 🐱 "Cat"?',
    options: ['Short A', 'Long A', 'Short O', 'Long I'],
    answer: 'Short A',
    emoji: '🐱',
    explanation: 'Cat has the short /æ/ vowel sound!',
  },
  {
    id: 18,
    question: 'Which word ends with the "CK" sound?',
    options: ['Duck', 'Chair', 'Ship', 'Drum'],
    answer: 'Duck',
    emoji: '🦆',
    explanation: 'Duck ends with C-K saying /k/!',
  },
  {
    id: 19,
    question: 'Which word starts with the "SP" blend?',
    options: ['Spider', 'Flag', 'Tree', 'Blue'],
    answer: 'Spider',
    emoji: '🕷️',
    explanation: 'S-P blend makes /sp/ as in Spider!',
  },
  {
    id: 20,
    question: 'Which word rhymes with 🐝 "Bee"?',
    options: ['Tree', 'Fish', 'Pan', 'Hop'],
    answer: 'Tree',
    emoji: '🌳',
    explanation: 'Bee and Tree rhyme with -EE!',
  },
  {
    id: 21,
    question: 'Which word belongs to the "-OP" family?',
    options: ['Mop', 'Net', 'Bug', 'Bed'],
    answer: 'Mop',
    emoji: '🧹',
    explanation: 'M - O - P ends with -OP!',
  },
  {
    id: 22,
    question: 'Which word starts with the "TH" sound?',
    options: ['Thumb', 'Shark', 'Phone', 'Whale'],
    answer: 'Thumb',
    emoji: '👍',
    explanation: 'T-H makes the /θ/ sound in Thumb!',
  },
  {
    id: 23,
    question: 'Which word rhymes with 📦 "Box"?',
    options: ['Fox', 'Pig', 'Duck', 'Star'],
    answer: 'Fox',
    emoji: '🦊',
    explanation: 'Fox and Box both end with -OX!',
  },
  {
    id: 24,
    question: 'Which word starts with the "SL" blend?',
    options: ['Slide', 'Drum', 'Crab', 'Present'],
    answer: 'Slide',
    emoji: '🛝',
    explanation: 'S-L blends smoothly to say /sl/ in Slide!',
  },
  {
    id: 25,
    question: 'Which word rhymes with 🦆 "Duck"?',
    options: ['Truck', 'Cake', 'Bell', 'Bear'],
    answer: 'Truck',
    emoji: '🚚',
    explanation: 'Duck and Truck both end with -UCK!',
  },
];

// ============================================================
// TABS CONFIGURATION
// ============================================================
const TABS = [
  { id: 'hub', label: 'All Hub', icon: 'grid-view', badge: '6', color: '#0284C7' },
  { id: 'letters', label: 'A-Z Sounds', icon: 'font-download', badge: `${PHONICS_LETTERS.length}`, color: '#0284C7' },
  { id: 'vowels', label: 'Vowels', icon: 'auto-awesome', badge: `${PHONICS_VOWELS.length}`, color: '#EA580C' },
  { id: 'blends', label: 'Blends', icon: 'extension', badge: `${PHONICS_BLENDS.length}`, color: '#7C3AED' },
  { id: 'cvc', label: 'CVC Families', icon: 'menu-book', badge: `${CVC_FAMILIES.length}`, color: '#059669' },
  { id: 'rhymes', label: 'Rhymes', icon: 'music-note', badge: `${RHYME_PAIRS.length}`, color: '#DB2777' },
  { id: 'quiz', label: 'Play Quiz', icon: 'sports-esports', badge: `${QUIZ_QUESTIONS.length} Qs`, color: '#E11D48' },
];

// ============================================================
// UKG PHONICS HUB ACTIVITIES (COMMON GRID VIEW)
// ============================================================
export const UKG_PHONICS_ACTIVITIES = [
  {
    id: 'letters',
    title: 'A-Z Sounds',
    subtitle: '26 letter sounds, phonetic symbols & words',
    kidSubtitle: 'Say Aa to Zz! 🎈',
    badge: '26 Sounds',
    bigEmoji: '🍎',
    letterBadge: 'Aa',
    icon: '🔤',
    materialIcon: 'volume-up',
    color: '#0284C7',
    gradient: ['#38BDF8', '#0284C7'],
    bgLight: '#F0F9FF',
    borderLight: '#BAE6FD',
    btnText: 'Play Aa-Zz ▶',
    tagline: 'Letter Sounds',
    actionText: 'Listen 🔊',
  },
  {
    id: 'vowels',
    title: 'Magic Vowels',
    subtitle: 'Short & long vowels, vowel teams (OO, EE, AI, OA)',
    kidSubtitle: 'A, E, I, O, U! ✨',
    badge: '20 Vowels',
    bigEmoji: '🌟',
    letterBadge: 'AEIOU',
    icon: '🔠',
    materialIcon: 'auto-awesome',
    color: '#EA580C',
    gradient: ['#FB923C', '#EA580C'],
    bgLight: '#FFF7ED',
    borderLight: '#FED7AA',
    btnText: 'Play Vowels ▶',
    tagline: 'Vowel Rules',
    actionText: 'Learn 🔠',
  },
  {
    id: 'blends',
    title: 'Sound Blends',
    subtitle: '27 consonant blends & digraphs (CH, SH, TH, BL, BR...)',
    kidSubtitle: 'CH, SH, TH Teams 🧩',
    badge: '27 Blends',
    bigEmoji: '🧩',
    letterBadge: 'CH/SH',
    icon: '🧩',
    materialIcon: 'extension',
    color: '#7C3AED',
    gradient: ['#A78BFA', '#7C3AED'],
    bgLight: '#FAF5FF',
    borderLight: '#E9D5FF',
    btnText: 'Play Blends ▶',
    tagline: 'Consonant Teams',
    actionText: 'Explore 🧩',
  },
  {
    id: 'cvc',
    title: 'Word Families',
    subtitle: 'Rhyming 3-letter families (-AT, -EN, -IN, -OP, -UG...)',
    kidSubtitle: 'Cat, Dog & Sun 🐱',
    badge: '9 Families',
    bigEmoji: '🐱',
    letterBadge: '-AT',
    icon: '🐱',
    materialIcon: 'menu-book',
    color: '#059669',
    gradient: ['#34D399', '#059669'],
    bgLight: '#F0FDF4',
    borderLight: '#BBF7D0',
    btnText: 'Blend Words ▶',
    tagline: 'Rhyming Families',
    actionText: 'Blend 🐱',
  },
  {
    id: 'rhymes',
    title: 'Rhyme Magic',
    subtitle: 'Fun rhyming words with matching sound magic',
    kidSubtitle: 'Sing matching words! 🎵',
    badge: '10 Pairs',
    bigEmoji: '🎵',
    letterBadge: 'Rhymes',
    icon: '🎵',
    materialIcon: 'music-note',
    color: '#DB2777',
    gradient: ['#F472B6', '#DB2777'],
    bgLight: '#FDF2F8',
    borderLight: '#FBCFE8',
    btnText: 'Sing Rhymes ▶',
    tagline: 'Rhyme Magic',
    actionText: 'Play 🎵',
  },
  {
    id: 'quiz',
    title: 'Star Challenge',
    subtitle: 'Interactive sound challenge with stars & score',
    kidSubtitle: 'Win golden stars! 🏆',
    badge: 'Win Stars',
    bigEmoji: '🎮',
    letterBadge: '⭐ Quiz',
    icon: '🎮',
    materialIcon: 'sports-esports',
    color: '#E11D48',
    gradient: ['#FB7185', '#E11D48'],
    bgLight: '#FFF1F2',
    borderLight: '#FECDD3',
    btnText: 'Play Quiz ▶',
    tagline: 'Play & Win',
    actionText: 'Challenge 🎮',
  },
];

// ============================================================
// UKG PHONICS HUB GRID ACTIVITY CARD (PLAYFUL TOY FLASHCARD)
// ============================================================
const PhonicsActivityCard = memo(({ activity, onPress, width: cardWidth }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, { toValue: 0.93, friction: 3, tension: 40, useNativeDriver: true }).start();
    try { Vibration.vibrate(8); } catch (_) {}
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, { toValue: 1, friction: 3, tension: 40, useNativeDriver: true }).start();
  };

  return (
    <Animated.View style={[styles.hubCardWrapper, { width: cardWidth, transform: [{ scale: scaleAnim }] }]}>
      <TouchableOpacity
        activeOpacity={0.9}
        delayPressIn={0}
        delayPressOut={0}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={() => onPress(activity)}
        style={[
          styles.hubCardTouchable,
          {
            backgroundColor: activity.bgLight || '#FFFFFF',
            borderColor: activity.borderLight || '#BAE6FD',
          },
        ]}
      >
        {/* Top Header Row with Cute Badge and Speaker */}
        <View style={styles.kidCardTopRow}>
          <View style={[styles.kidBadgePill, { backgroundColor: '#FFFFFF', borderColor: activity.borderLight }]}>
            <Text style={styles.kidBadgeStar}>⭐</Text>
            <Text style={[styles.kidBadgeText, { color: activity.color }]}>{activity.badge}</Text>
          </View>
          <View style={[styles.kidSoundMiniBubble, { backgroundColor: '#FFFFFF', borderColor: activity.borderLight }]}>
            <MaterialIcons name="volume-up" size={14} color={activity.color} />
          </View>
        </View>

        {/* Big Center Character Stage */}
        <View style={styles.kidCharacterStage}>
          <LinearGradient
            colors={activity.gradient || ['#38BDF8', '#0284C7']}
            style={styles.kidCharacterCircle}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Text style={styles.kidBigEmoji}>{activity.bigEmoji || activity.icon}</Text>
          </LinearGradient>
          {activity.letterBadge && (
            <View style={[styles.kidLetterMiniChip, { borderColor: activity.borderLight }]}>
              <Text style={[styles.kidLetterMiniChipText, { color: activity.color }]}>
                {activity.letterBadge}
              </Text>
            </View>
          )}
        </View>

        {/* Card Title & Friendly Kid Subtitle */}
        <View style={styles.kidCardContent}>
          <Text style={styles.kidCardTitle} numberOfLines={1}>
            {activity.title}
          </Text>
          <Text style={styles.kidCardSubtitle} numberOfLines={1}>
            {activity.kidSubtitle || activity.subtitle}
          </Text>
        </View>

        {/* Chunky 3D Toy-like Play Button */}
        <View style={styles.kidButtonWrapper}>
          <LinearGradient
            colors={activity.gradient || ['#38BDF8', '#0284C7']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.kidChunkyPlayBtn}
          >
            <MaterialIcons name="play-arrow" size={16} color="#FFFFFF" />
            <Text style={styles.kidChunkyPlayBtnText}>{activity.btnText || 'PLAY ▶'}</Text>
          </LinearGradient>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
});

// ============================================================
// ANIMATED MEMOIZED CARD COMPONENTS
// ============================================================
const PhonicsLetterCard = memo(({ item, onPress }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, { toValue: 0.92, friction: 4, useNativeDriver: true }).start();
    Vibration.vibrate(8);
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, { toValue: 1, friction: 3, tension: 40, useNativeDriver: true }).start();
  };

  return (
    <Animated.View style={[styles.gridCardWrapper, { transform: [{ scale: scaleAnim }] }]}>
      <TouchableOpacity
        activeOpacity={0.75}
        delayPressIn={0}
        delayPressOut={0}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={() => onPress(item)}
        style={[
          styles.whiteCard,
          { backgroundColor: item.bgPastel, borderColor: item.borderColor },
        ]}
      >
        <View style={styles.cardTopRow}>
          <LinearGradient
            colors={item.gradient}
            style={styles.letterBubble}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Text style={styles.letterBubbleText}>{item.letter}</Text>
          </LinearGradient>
          <View style={[styles.phoneticChip, { borderColor: item.borderColor }]}>
            <Text style={[styles.phoneticChipText, { color: item.accentColor }]}>
              {item.phonetic}
            </Text>
          </View>
        </View>

        <Text style={styles.cardEmoji}>{item.emoji}</Text>
        <Text numberOfLines={1} style={styles.cardWord}>{item.word}</Text>

        <View style={[styles.cardListenButton, { backgroundColor: item.accentColor }]}>
          <MaterialIcons name="volume-up" size={13} color="#FFFFFF" />
          <Text style={styles.cardListenText}>Tap Sound</Text>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
});

const VowelCard = memo(({ item, onPress }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  return (
    <Animated.View style={[styles.gridCardWrapper, { transform: [{ scale: scaleAnim }] }]}>
      <TouchableOpacity
        activeOpacity={0.75}
        delayPressIn={0}
        delayPressOut={0}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        onPressIn={() => Animated.spring(scaleAnim, { toValue: 0.92, friction: 4, useNativeDriver: true }).start()}
        onPressOut={() => Animated.spring(scaleAnim, { toValue: 1, friction: 3, tension: 40, useNativeDriver: true }).start()}
        onPress={() => onPress(item)}
        style={[
          styles.whiteCard,
          { backgroundColor: item.bgPastel, borderColor: item.borderColor },
        ]}
      >
        <View style={styles.cardTopRow}>
          <LinearGradient
            colors={item.gradient}
            style={styles.letterBubble}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Text style={styles.letterBubbleText}>{item.vowel}</Text>
          </LinearGradient>
          <View style={[styles.typeChip, styles.chipBgWhite, { borderColor: item.borderColor }]}>
            <Text style={[styles.typeChipText, { color: item.accentColor }]}>
              {item.type.replace(' Vowel', '')}
            </Text>
          </View>
        </View>

        <Text style={styles.cardEmoji}>{item.emoji}</Text>
        <Text numberOfLines={1} style={styles.cardWord}>{item.word}</Text>
        <Text style={[styles.vowelSoundHint, { color: item.accentColor }]}>
          Sound {item.phonetic}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
});

const BlendCard = memo(({ item, onPress }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  return (
    <Animated.View style={[styles.gridCardWrapper, { transform: [{ scale: scaleAnim }] }]}>
      <TouchableOpacity
        activeOpacity={0.75}
        delayPressIn={0}
        delayPressOut={0}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        onPressIn={() => Animated.spring(scaleAnim, { toValue: 0.92, friction: 4, useNativeDriver: true }).start()}
        onPressOut={() => Animated.spring(scaleAnim, { toValue: 1, friction: 3, tension: 40, useNativeDriver: true }).start()}
        onPress={() => onPress(item)}
        style={[
          styles.whiteCard,
          { backgroundColor: item.bgPastel, borderColor: item.borderColor },
        ]}
      >
        <View style={styles.cardTopRow}>
          <LinearGradient
            colors={item.gradient}
            style={styles.blendBubble}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Text style={styles.blendBubbleText}>{item.sound}</Text>
          </LinearGradient>
          <View style={[styles.typeChip, styles.chipBgWhite, { borderColor: item.borderColor }]}>
            <Text style={[styles.typeChipText, { color: item.accentColor }]}>
              {item.category}
            </Text>
          </View>
        </View>

        <Text style={styles.cardEmoji}>{item.emoji}</Text>
        <Text numberOfLines={1} style={styles.cardWord}>{item.word}</Text>
        <Text style={[styles.vowelSoundHint, { color: item.accentColor }]}>
          Says {item.phonetic}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
});

const CvcCard = memo(({ item, onPress }) => {
  return (
    <TouchableOpacity
      activeOpacity={0.75}
      delayPressIn={0}
      delayPressOut={0}
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      onPress={() => onPress(item)}
      style={[
        styles.cvcRowCard,
        { backgroundColor: item.bgPastel, borderColor: item.borderColor },
      ]}
    >
      <LinearGradient
        colors={item.gradient}
        style={styles.cvcFamilyBadge}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Text style={styles.cvcFamilyText}>{item.family}</Text>
        <Text style={styles.cvcFamilySound}>{item.sound}</Text>
      </LinearGradient>

      <View style={styles.cvcWordsPreview}>
        <Text style={styles.cvcExampleHeader}>Tap to blend words:</Text>
        <View style={styles.cvcWordsList}>
          {item.words.map((w, i) => (
            <View
              key={i}
              style={[styles.cvcMiniPill, styles.chipBgWhite, { borderColor: item.borderColor }]}
            >
              <Text style={styles.cvcMiniPillText}>{w.emoji} {w.word}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={[styles.cvcActionBtn, { backgroundColor: item.accentColor }]}>
        <MaterialIcons name="record-voice-over" size={20} color="#FFFFFF" />
      </View>
    </TouchableOpacity>
  );
});

const RhymeCard = memo(({ item, onPlaySound }) => {
  return (
    <View
      style={[
        styles.rhymeCard,
        { backgroundColor: item.bgPastel, borderColor: item.borderColor },
      ]}
    >
      <View style={styles.rhymeHeader}>
        <View style={[styles.rhymeBadgePill, { backgroundColor: item.accentColor }]}>
          <Text style={styles.rhymeBadgeText}>Rhyme {item.rhyme}</Text>
        </View>
        <TouchableOpacity
          style={[styles.rhymeSoundBtn, { backgroundColor: item.accentColor }]}
          onPress={() => onPlaySound(item)}
          activeOpacity={0.8}
        >
          <MaterialIcons name="volume-up" size={18} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <View style={styles.rhymePairsRow}>
        <View style={styles.rhymeItem}>
          <Text style={styles.rhymeEmoji}>{item.e1}</Text>
          <Text style={styles.rhymeWord}>{item.w1}</Text>
        </View>
        <View style={styles.rhymeBridge}>
          <Text style={styles.rhymeSparkle}>✨</Text>
          <Text style={[styles.rhymePlus, { color: item.accentColor }]}>rhymes with</Text>
          <Text style={styles.rhymeSparkle}>✨</Text>
        </View>
        <View style={styles.rhymeItem}>
          <Text style={styles.rhymeEmoji}>{item.e2}</Text>
          <Text style={styles.rhymeWord}>{item.w2}</Text>
        </View>
      </View>
    </View>
  );
});

// ============================================================
// MAIN SCREEN COMPONENT
// ============================================================
export default function UkgPhonicsScreen({ navigation }) {
  const { statusBarHeight, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const { width } = useWindowDimensions();

  // Common Grid Layout state: null means Grid Hub showing all views/cards
  const [selectedView, setSelectedView] = useState(null);
  const [activeTab, setActiveTab] = useState('letters');
  const [selectedItem, setSelectedItem] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  // Quiz state
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [quizSelectedOption, setQuizSelectedOption] = useState(null);
  const [quizIsAnswered, setQuizIsAnswered] = useState(false);
  const [quizFinished, setQuizFinished] = useState(false);

  const savePhonicsProgress = useCallback(async (index, score) => {
    try {
      await safeStorage.setItem(STORAGE_KEY, {
        quizIndex: index,
        quizScore: score,
        lastUpdated: Date.now(),
      });
    } catch (err) {
      console.warn('Failed to save UKG phonics progress:', err);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    const loadSavedProgress = async () => {
      try {
        const raw = await safeStorage.getItem(STORAGE_KEY);
        if (raw && isMounted) {
          const data = typeof raw === 'string' ? JSON.parse(raw) : raw;
          if (data) {
            const savedIdx = typeof data.quizIndex === 'number' ? data.quizIndex : 0;
            const savedScore = typeof data.quizScore === 'number' ? data.quizScore : 0;
            if (savedIdx > 0 && savedIdx < QUIZ_QUESTIONS.length) {
              setQuizIndex(savedIdx);
              setQuizScore(savedScore);
            }
          }
        }
      } catch (err) {
        console.warn('Failed to load UKG phonics progress:', err);
      }
    };
    loadSavedProgress();
    return () => {
      isMounted = false;
    };
  }, []);

  const stopAllSpeech = useCallback(() => {
    SoundHelper.stop();
  }, []);

  useFocusEffect(
    useCallback(() => {
      return () => {
        stopAllSpeech();
      };
    }, [stopAllSpeech])
  );

  useEffect(() => {
    const unsub = navigation?.addListener?.('blur', () => {
      stopAllSpeech();
    });
    return () => {
      unsub && unsub();
      stopAllSpeech();
    };
  }, [navigation, stopAllSpeech]);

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

  const handleOpenItem = useCallback(
    item => {
      stopAllSpeech();
      setSelectedItem(item);
      setModalVisible(true);

      requestAnimationFrame(() => {
        try {
          Vibration.vibrate(10);
        } catch (e) {}
        const title = item.letter || item.sound || item.family || item.w1;
        const word = item.word || item.exampleWord || '';
        SoundHelper.speak(`${title}! ${word ? `${title} for ${word}!` : ''}`);
      });
    },
    [stopAllSpeech]
  );

  const handleCloseModal = useCallback(() => {
    stopAllSpeech();
    setModalVisible(false);
    setSelectedItem(null);
  }, [stopAllSpeech]);

  const speakItemPronounce = useCallback(() => {
    if (!selectedItem) return;
    stopAllSpeech();
    Vibration.vibrate(8);

    if (selectedItem.letter) {
      SoundHelper.speak(
        `${selectedItem.letter} says ${selectedItem.phonetic}! ${selectedItem.sentence}`
      );
    } else if (selectedItem.vowel) {
      SoundHelper.speak(
        `${selectedItem.type} ${selectedItem.vowel} says ${selectedItem.phonetic}! ${selectedItem.rule}`
      );
    } else if (selectedItem.category) {
      SoundHelper.speak(
        `${selectedItem.sound} says ${selectedItem.phonetic}! ${selectedItem.sentence}`
      );
    } else if (selectedItem.family) {
      SoundHelper.speak(
        `${selectedItem.family} family sounds like ${selectedItem.sound}! ${selectedItem.sentence}`
      );
    }
  }, [selectedItem, stopAllSpeech]);

  const speakWord = useCallback(
    wordObj => {
      stopAllSpeech();
      Vibration.vibrate(8);
      const text = typeof wordObj === 'string' ? wordObj : wordObj.text || wordObj.word;
      SoundHelper.speak(`${text}!`);
    },
    [stopAllSpeech]
  );

  const handlePlayRhyme = useCallback(
    item => {
      stopAllSpeech();
      Vibration.vibrate(8);
      SoundHelper.speak(`${item.w1} rhymes with ${item.w2}! They both end with ${item.rhyme}!`);
    },
    [stopAllSpeech]
  );

  // Quiz logic
  const handleSelectQuizOption = useCallback(
    option => {
      if (quizIsAnswered) return;
      Vibration.vibrate(12);
      setQuizSelectedOption(option);
      setQuizIsAnswered(true);

      const currentQ = QUIZ_QUESTIONS[quizIndex];
      const isCorrect = option === currentQ.answer;

      stopAllSpeech();
      if (isCorrect) {
        const nextScore = quizScore + 1;
        setQuizScore(nextScore);
        savePhonicsProgress(quizIndex, nextScore);
        SoundHelper.speak(`Awesome! That is correct! ${currentQ.explanation}`);
      } else {
        savePhonicsProgress(quizIndex, quizScore);
        SoundHelper.speak(`Good try! The correct answer is ${currentQ.answer}.`);
      }
    },
    [quizIndex, quizIsAnswered, stopAllSpeech, quizScore, savePhonicsProgress]
  );

  const handleNextQuizQuestion = useCallback(() => {
    stopAllSpeech();
    Vibration.vibrate(8);
    if (quizIndex < QUIZ_QUESTIONS.length - 1) {
      const nextIdx = quizIndex + 1;
      setQuizIndex(nextIdx);
      savePhonicsProgress(nextIdx, quizScore);
      setQuizSelectedOption(null);
      setQuizIsAnswered(false);
    } else {
      setQuizFinished(true);
      savePhonicsProgress(QUIZ_QUESTIONS.length, quizScore);
      SoundHelper.speak(
        `Congratulations! You finished the UKG Phonics Quiz with ${quizScore + 1} stars!`
      );
    }
  }, [quizIndex, quizScore, stopAllSpeech, savePhonicsProgress]);

  const handleRestartQuiz = useCallback(() => {
    stopAllSpeech();
    Vibration.vibrate(10);
    safeStorage.removeItem(STORAGE_KEY).catch(() => {});
    setQuizIndex(0);
    setQuizScore(0);
    setQuizSelectedOption(null);
    setQuizIsAnswered(false);
    setQuizFinished(false);
    SoundHelper.speak('Let us play the UKG Phonics Quiz again! Have fun!');
  }, [stopAllSpeech]);

  const currentActivityInfo = useMemo(() => {
    return UKG_PHONICS_ACTIVITIES.find(a => a.id === selectedView) || null;
  }, [selectedView]);

  const handleBackToGrid = useCallback(() => {
    stopAllSpeech();
    try {
      Vibration.vibrate(8);
    } catch (_) {}
    setSelectedView(null);
  }, [stopAllSpeech]);

  const handleActivityPress = useCallback(
    activity => {
      stopAllSpeech();
      try {
        Vibration.vibrate(10);
      } catch (_) {}
      setSelectedView(activity.id);
      setActiveTab(activity.id);
      SoundHelper.speak(`${activity.title}! Let's explore!`);
    },
    [stopAllSpeech]
  );

  const handleTabChange = useCallback(
    tabId => {
      stopAllSpeech();
      try {
        Vibration.vibrate(10);
      } catch (_) {}
      if (tabId === 'hub') {
        setSelectedView(null);
        return;
      }
      setActiveTab(tabId);
      setSelectedView(tabId);
    },
    [stopAllSpeech]
  );

  useEffect(() => {
    const onBackPress = () => {
      if (modalVisible) {
        handleCloseModal();
        return true;
      }
      if (selectedView !== null) {
        handleBackToGrid();
        return true;
      }
      return false;
    };
    const sub = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => sub.remove();
  }, [selectedView, modalVisible, handleBackToGrid, handleCloseModal]);

  const cardGap = 12;
  const horizontalPadding = 16;
  const numColumns = width > 600 ? 3 : 2;
  const cardWidth = Math.floor(
    (width - horizontalPadding * 2 - cardGap * (numColumns - 1)) / numColumns
  );

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="transparent"
        translucent={true}
      />

      {selectedView === null ? (
        <>
          {/* ============================================================ */}
          {/* UKG PHONICS HUB GRID HEADER (CLEAN & RESPONSIVE) */}
          {/* ============================================================ */}
          <LinearGradient
            colors={['#A46EFF', '#8243F5', '#6D28D9']}
            style={[styles.header, { minHeight: headerMinHeight, paddingTop: headerPaddingTop, paddingBottom: headerPaddingBottom,}]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            {/* Top row */}
            <View style={styles.headerTopRow}>
              <TouchableOpacity
                onPress={() => {
                  stopAllSpeech();
                  navigation.goBack();
                }}
                style={styles.backButton}
                activeOpacity={0.8}
                accessibilityLabel="Back to UKG Home"
              >
                <MaterialIcons name="arrow-back" size={24} color="#FFFFFF" />
              </TouchableOpacity>

              <View style={styles.headerCenter}>
                <View style={styles.headerTitleRow}>
                  <Text
                    style={styles.headerTitle}
                    numberOfLines={1}
                    adjustsFontSizeToFit={true}
                    minimumFontScale={0.8}
                  >
                    🔊 UKG Phonics Land
                  </Text>
                  <View style={styles.headerLevelPill}>
                    <Text style={styles.headerLevelPillText}>UKG ⭐</Text>
                  </View>
                </View>
                <Text style={styles.headerSubtitle} numberOfLines={1}>
                  Listen, Speak, Blend & Play! 🎈
                </Text>
              </View>

              <TouchableOpacity
                style={[styles.headerSoundButton, !isSoundOn && styles.headerSoundButtonOff]}
                onPress={toggleSound}
                activeOpacity={0.8}
                accessibilityLabel={isSoundOn ? 'Sound On' : 'Sound Off'}
              >
                <MaterialIcons
                  name={isSoundOn ? 'volume-up' : 'volume-off'}
                  size={22}
                  color={isSoundOn ? '#FFFFFF' : '#FECACA'}
                />
              </TouchableOpacity>
            </View>

            {/* Header Stats Strip (Trophy Badges) */}
            <View style={styles.headerStatsRow}>
              <View style={styles.headerStatBadge}>
                <Text style={styles.headerStatIcon}>🔤</Text>
                <View>
                  <Text style={styles.headerStatNum}>{PHONICS_LETTERS.length}</Text>
                  <Text style={styles.headerStatLabel}>Sounds</Text>
                </View>
              </View>
              <View style={styles.headerStatBadge}>
                <Text style={styles.headerStatIcon}>🔠</Text>
                <View>
                  <Text style={styles.headerStatNum}>{PHONICS_VOWELS.length}</Text>
                  <Text style={styles.headerStatLabel}>Vowels</Text>
                </View>
              </View>
              <View style={styles.headerStatBadge}>
                <Text style={styles.headerStatIcon}>🧩</Text>
                <View>
                  <Text style={styles.headerStatNum}>{PHONICS_BLENDS.length}</Text>
                  <Text style={styles.headerStatLabel}>Blends</Text>
                </View>
              </View>
              <View style={styles.headerStatBadge}>
                <Text style={styles.headerStatIcon}>🐱</Text>
                <View>
                  <Text style={styles.headerStatNum}>{CVC_FAMILIES.length}</Text>
                  <Text style={styles.headerStatLabel}>CVCs</Text>
                </View>
              </View>
            </View>
          </LinearGradient>

          {/* COMMON GRID LAYOUT */}
          <View style={styles.whiteCanvas}>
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
              style={styles.hubScrollView}
              contentContainerStyle={styles.hubScrollContent}
              showsVerticalScrollIndicator={false}
            >
              {/* Playful Hero Banner */}
              <LinearGradient
                colors={['#EFF6FF', '#E0F2FE', '#F0FDFA']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.hubSectionBanner}
              >
                <View style={styles.hubSectionEmojiBubble}>
                  <Text style={styles.hubSectionEmoji}>🎈</Text>
                </View>
                <View style={styles.hubSectionTextWrap}>
                  <View style={styles.hubSectionHeadingRow}>
                    <Text style={styles.hubSectionTitle}>✨ Phonics Fun Land! 🎈</Text>
                    <View style={styles.hubSectionNewBadge}>
                      <Text style={styles.hubSectionNewBadgeText}>UKG ⭐</Text>
                    </View>
                  </View>
                  <Text style={styles.hubSectionSubtitle}>
                    Tap any toy card to listen, speak & play!
                  </Text>
                </View>
                <Text style={styles.hubSectionSparkle}>⭐</Text>
              </LinearGradient>

              <View style={styles.hubGrid}>
                {UKG_PHONICS_ACTIVITIES.map(activity => (
                  <PhonicsActivityCard
                    key={activity.id}
                    activity={activity}
                    width={cardWidth}
                    onPress={handleActivityPress}
                  />
                ))}
              </View>
            </ScrollView>
          </View>
        </>
      ) : (
        <>
          {/* ============================================================ */}
          {/* DEDICATED FULL-PAGE VIEW HEADER */}
          {/* ============================================================ */}
          <LinearGradient
            colors={['#A46EFF', '#8243F5', '#6D28D9']}
            style={[styles.headerDedicated, { minHeight: headerMinHeight, paddingTop: headerPaddingTop, paddingBottom: headerPaddingBottom,}]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            {/* Top row */}
            <View style={styles.headerTopRow}>
              <TouchableOpacity
                onPress={handleBackToGrid}
                style={styles.backButton}
                activeOpacity={0.8}
                accessibilityLabel="Back to UKG Phonics Hub"
              >
                <MaterialIcons name="arrow-back" size={24} color="#FFFFFF" />
              </TouchableOpacity>

              <View style={styles.headerCenter}>
                <Text
                  style={styles.headerTitle}
                  numberOfLines={1}
                  adjustsFontSizeToFit={true}
                  minimumFontScale={0.8}
                >
                  {currentActivityInfo?.icon} {currentActivityInfo?.title || 'UKG Phonics'}
                </Text>
                <Text style={styles.headerSubtitle} numberOfLines={1}>
                  {currentActivityInfo?.subtitle || 'Listen, Speak & Sound Out Words!'}
                </Text>
              </View>

              <TouchableOpacity
                style={[styles.headerSoundButton, !isSoundOn && styles.headerSoundButtonOff]}
                onPress={toggleSound}
                activeOpacity={0.8}
                accessibilityLabel={isSoundOn ? 'Sound On' : 'Sound Off'}
              >
                <MaterialIcons
                  name={isSoundOn ? 'volume-up' : 'volume-off'}
                  size={22}
                  color={isSoundOn ? '#FFFFFF' : '#FECACA'}
                />
              </TouchableOpacity>
            </View>
          </LinearGradient>

          {/* DEDICATED VIEW CANVAS */}
          <View style={styles.whiteCanvas}>
            <LinearGradient
              colors={['#ECE4FF', '#F3EEFF', '#EDE6FF']}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
              style={StyleSheet.absoluteFillObject}
              pointerEvents="none"
            />
            <View style={styles.ambientCloudTopRight} pointerEvents="none" />
            <View style={styles.ambientCloudTopLeft} pointerEvents="none" />
        {/* Horizontal Category Switcher Tabs */}
        <View style={styles.tabsWrapper}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.tabsContainer}
          >
            {TABS.map(tab => {
              const isActive = activeTab === tab.id;
              return (
                <TouchableOpacity
                  key={tab.id}
                  style={[
                    styles.tabButton,
                    isActive && { backgroundColor: tab.color, borderColor: tab.color },
                  ]}
                  onPress={() => handleTabChange(tab.id)}
                  activeOpacity={0.8}
                >
                  <MaterialIcons
                    name={tab.icon}
                    size={17}
                    color={isActive ? '#FFFFFF' : '#64748B'}
                  />
                  <Text style={[styles.tabButtonText, isActive && styles.tabButtonTextActive]}>
                    {tab.label}
                  </Text>
                  <View
                    style={[
                      styles.tabBadge,
                      isActive ? styles.tabBadgeActive : styles.tabBadgeInactive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.tabBadgeText,
                        isActive
                          ? [styles.tabBadgeTextActive, { color: tab.color }]
                          : styles.tabBadgeTextInactive,
                      ]}
                    >
                      {tab.badge}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Scrollable Content */}
        <ScrollView
          delaysContentTouches={false}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* TAB 1: A-Z PHONICS SOUNDS */}
          {activeTab === 'letters' && (
            <View>
              <View style={[styles.bannerBox, styles.bannerLetters]}>
                <Text style={styles.bannerEmoji}>🔤</Text>
                <View style={styles.bannerTextCol}>
                  <Text style={[styles.bannerTitle, styles.bannerLettersTitle]}>
                    A to Z Phonics Adventure
                  </Text>
                  <Text style={styles.bannerSubtitle}>
                    Tap any card to hear the letter sound, phonetic symbol, and clear pronunciation!
                  </Text>
                </View>
              </View>

              <View style={styles.gridContainer}>
                {PHONICS_LETTERS.map(item => (
                  <PhonicsLetterCard
                    key={item.id}
                    item={item}
                    onPress={handleOpenItem}
                  />
                ))}
              </View>
            </View>
          )}

          {/* TAB 2: VOWEL SOUNDS */}
          {activeTab === 'vowels' && (
            <View>
              <View style={[styles.bannerBox, styles.bannerVowels]}>
                <Text style={styles.bannerEmoji}>🔠</Text>
                <View style={styles.bannerTextCol}>
                  <Text style={[styles.bannerTitle, styles.bannerVowelsTitle]}>
                    Short & Long Vowel Sounds
                  </Text>
                  <Text style={styles.bannerSubtitle}>
                    Master vowels with short sounds, long sounds, vowel teams (OO, EE, AI, OA), and R-controlled vowels!
                  </Text>
                </View>
              </View>

              <View style={styles.gridContainer}>
                {PHONICS_VOWELS.map(item => (
                  <VowelCard
                    key={item.id}
                    item={item}
                    onPress={handleOpenItem}
                  />
                ))}
              </View>
            </View>
          )}

          {/* TAB 3: BLENDS & DIGRAPHS */}
          {activeTab === 'blends' && (
            <View>
              <View style={[styles.bannerBox, styles.bannerBlends]}>
                <Text style={styles.bannerEmoji}>🧩</Text>
                <View style={styles.bannerTextCol}>
                  <Text style={[styles.bannerTitle, styles.bannerBlendsTitle]}>
                    Blends & Digraphs
                  </Text>
                  <Text style={styles.bannerSubtitle}>
                    When letters team up! Explore 27 blends and digraphs like CH, SH, TH, BL, BR, CL, CR, FL, DR, and more!
                  </Text>
                </View>
              </View>

              <View style={styles.gridContainer}>
                {PHONICS_BLENDS.map(item => (
                  <BlendCard
                    key={item.id}
                    item={item}
                    onPress={handleOpenItem}
                  />
                ))}
              </View>
            </View>
          )}

          {/* TAB 4: CVC WORD FAMILIES */}
          {activeTab === 'cvc' && (
            <View>
              <View style={[styles.bannerBox, styles.bannerCvc]}>
                <Text style={styles.bannerEmoji}>🐱</Text>
                <View style={styles.bannerTextCol}>
                  <Text style={[styles.bannerTitle, styles.bannerCvcTitle]}>
                    CVC Word Families
                  </Text>
                  <Text style={styles.bannerSubtitle}>
                    Consonant-Vowel-Consonant families like -AT, -EN, -IN, -OP, -UG, -AP, -IG, -ED, -UN! Tap to blend!
                  </Text>
                </View>
              </View>

              <View style={styles.cvcList}>
                {CVC_FAMILIES.map(item => (
                  <CvcCard
                    key={item.id}
                    item={item}
                    onPress={handleOpenItem}
                  />
                ))}
              </View>
            </View>
          )}

          {/* TAB 5: RHYMING WORD PAIRS */}
          {activeTab === 'rhymes' && (
            <View>
              <View style={[styles.bannerBox, styles.bannerRhymes]}>
                <Text style={styles.bannerEmoji}>🎵</Text>
                <View style={styles.bannerTextCol}>
                  <Text style={[styles.bannerTitle, styles.bannerRhymesTitle]}>
                    Rhyming Words Fun
                  </Text>
                  <Text style={styles.bannerSubtitle}>
                    Words that end with the same sound! Tap the speaker to hear the rhyming magic!
                  </Text>
                </View>
              </View>

              <View style={styles.rhymeList}>
                {RHYME_PAIRS.map(item => (
                  <RhymeCard
                    key={item.id}
                    item={item}
                    onPlaySound={handlePlayRhyme}
                  />
                ))}
              </View>
            </View>
          )}

          {/* TAB 6: PHONICS QUIZ GAME */}
          {activeTab === 'quiz' && (
            <View style={styles.quizWrapper}>
              {!quizFinished ? (
                <View style={styles.quizCardWhite}>
                  {/* Header row */}
                  <View style={styles.quizHeaderRow}>
                    <View style={styles.quizProgressBadge}>
                      <Text style={styles.quizProgressText}>
                        Question {quizIndex + 1} of {QUIZ_QUESTIONS.length}
                      </Text>
                    </View>
                    <View style={styles.quizScoreBadge}>
                      <MaterialIcons name="star" size={17} color="#F59E0B" />
                      <Text style={styles.quizScoreText}>Score: {quizScore}</Text>
                    </View>
                  </View>

                  <Text style={styles.quizBigEmoji}>{QUIZ_QUESTIONS[quizIndex].emoji}</Text>
                  <Text style={styles.quizQuestionText}>
                    {QUIZ_QUESTIONS[quizIndex].question}
                  </Text>

                  {/* Options */}
                  <View style={styles.quizOptionsContainer}>
                    {QUIZ_QUESTIONS[quizIndex].options.map((option, idx) => {
                      const isSelected = quizSelectedOption === option;
                      const isCorrectAnswer = option === QUIZ_QUESTIONS[quizIndex].answer;
                      let optBg = '#F8FAFC';
                      let optBorder = '#E2E8F0';
                      let optTextColor = '#1E293B';
                      let iconName = 'radio-button-unchecked';
                      let iconColor = '#94A3B8';

                      if (quizIsAnswered) {
                        if (isCorrectAnswer) {
                          optBg = '#ECFDF5';
                          optBorder = '#10B981';
                          optTextColor = '#065F46';
                          iconName = 'check-circle';
                          iconColor = '#10B981';
                        } else if (isSelected && !isCorrectAnswer) {
                          optBg = '#FEF2F2';
                          optBorder = '#EF4444';
                          optTextColor = '#991B1B';
                          iconName = 'cancel';
                          iconColor = '#EF4444';
                        }
                      }

                      return (
                        <TouchableOpacity
                          key={idx}
                          style={[
                            styles.quizOptionBtn,
                            { backgroundColor: optBg, borderColor: optBorder },
                          ]}
                          onPress={() => handleSelectQuizOption(option)}
                          activeOpacity={0.8}
                        >
                          <MaterialIcons
                            name={iconName}
                            size={22}
                            color={iconColor}
                            style={styles.quizOptionIcon}
                          />
                          <Text style={[styles.quizOptionText, { color: optTextColor }]}>
                            {option}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>

                  {/* Next button */}
                  {quizIsAnswered && (
                    <TouchableOpacity
                      style={styles.quizNextBtn}
                      onPress={handleNextQuizQuestion}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.quizNextBtnText}>
                        {quizIndex < QUIZ_QUESTIONS.length - 1 ? 'Next Question' : 'View Results'}
                      </Text>
                      <MaterialIcons name="arrow-forward" size={20} color="#FFFFFF" />
                    </TouchableOpacity>
                  )}
                </View>
              ) : (
                /* Celebration result card */
                <View style={styles.quizFinishedCardWhite}>
                  <Text style={styles.celebrateEmoji}>🏆</Text>
                  <Text style={styles.celebrateTitle}>Super Phonics Champ!</Text>
                  <Text style={styles.celebrateSubtitle}>
                    You scored {quizScore} out of {QUIZ_QUESTIONS.length} points!
                  </Text>

                  <View style={styles.starsRow}>
                    {Array.from({ length: Math.min(quizScore, 5) }).map((_, i) => (
                      <Text key={i} style={styles.starIconEmoji}>⭐</Text>
                    ))}
                  </View>

                  <TouchableOpacity
                    style={styles.restartQuizBtn}
                    onPress={handleRestartQuiz}
                    activeOpacity={0.8}
                  >
                    <MaterialIcons name="replay" size={22} color="#FFFFFF" />
                    <Text style={styles.restartQuizBtnText}>Play Again</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          )}
        </ScrollView>
      </View>
    </>
  )}

      {/* ============================================================ */}
      {/* INTERACTIVE DETAIL MODAL (MODERN WHITE KID THEME) */}
      {/* ============================================================ */}
      <Modal
        transparent
        visible={modalVisible}
        animationType="fade"
        onRequestClose={handleCloseModal}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={styles.modalBackdrop}
            activeOpacity={1}
            onPress={handleCloseModal}
          />
          {selectedItem && (
            <View style={styles.modalWhiteCard}>
              {/* Close Button */}
              <TouchableOpacity
                style={styles.modalCloseButton}
                onPress={handleCloseModal}
                activeOpacity={0.8}
                hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              >
                <MaterialIcons name="close" size={22} color="#64748B" />
              </TouchableOpacity>

              <ScrollView
                showsVerticalScrollIndicator={false}
                style={styles.modalScrollView}
                contentContainerStyle={styles.modalScrollContent}
              >
                {/* Sound Badge Header */}
                <View style={styles.modalHeaderRow}>
                  <LinearGradient
                    colors={selectedItem.gradient || ['#0284C7', '#0EA5E9']}
                    style={styles.modalBubble}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                  >
                    <Text style={styles.modalBubbleText}>
                      {selectedItem.letter || selectedItem.sound || selectedItem.family}
                    </Text>
                  </LinearGradient>
                  {selectedItem.phonetic && (
                    <View style={styles.modalPhoneticPill}>
                      <Text style={styles.modalPhoneticText}>{selectedItem.phonetic}</Text>
                    </View>
                  )}
                </View>

                <Text style={styles.modalBigEmoji}>{selectedItem.emoji}</Text>
                <Text style={styles.modalWordTitle}>
                  {selectedItem.word || selectedItem.exampleWord || ''}
                </Text>

                {/* Sentence / Rule */}
                {(selectedItem.sentence || selectedItem.rule) && (
                  <View style={styles.modalSentenceBox}>
                    <Text style={styles.modalSentenceText}>
                      {selectedItem.sentence || selectedItem.rule}
                    </Text>
                  </View>
                )}

                {/* Sample Words Pills (tap to speak each!) */}
                {selectedItem.words && selectedItem.words.length > 0 && (
                  <View style={styles.modalWordsSection}>
                    <Text style={styles.modalWordsSectionTitle}>Tap words to pronounce:</Text>
                    <View style={styles.modalWordsGrid}>
                      {selectedItem.words.map((w, idx) => (
                        <TouchableOpacity
                          key={idx}
                          style={styles.modalWordPill}
                          onPress={() => speakWord(w)}
                          activeOpacity={0.8}
                        >
                          <Text style={styles.modalWordPillText}>
                            {w.emoji} {w.text || w.word}
                          </Text>
                          <MaterialIcons
                            name="volume-up"
                            size={15}
                            color="#0284C7"
                            style={styles.pillIconRight}
                          />
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>
                )}

                {/* Pronounce Aloud Button */}
                <TouchableOpacity
                  style={styles.modalPronounceBtn}
                  onPress={speakItemPronounce}
                  activeOpacity={0.8}
                >
                  <MaterialIcons name="record-voice-over" size={22} color="#FFFFFF" />
                  <Text style={styles.modalPronounceBtnText}>Speak Sound & Rule</Text>
                </TouchableOpacity>
              </ScrollView>
            </View>
          )}
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// ============================================================
// STYLES (BRIGHT, MODERN WHITE KID THEME)
// ============================================================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0284C7',
  },

  // ---------------- HEADER (MODERN & RESPONSIVE) ----------------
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
  headerDedicated: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 14,
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
    elevation: 6,
    shadowColor: '#0284C7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    zIndex: 10,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.45)',
  },
  headerCenter: {
    flex: 1,
    marginHorizontal: 10,
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  headerLevelPill: {
    backgroundColor: '#FEF08A',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  headerLevelPillText: {
    color: '#854D0E',
    fontSize: 11,
    fontWeight: '900',
  },
  headerSubtitle: {
    color: 'rgba(255,255,255,0.92)',
    fontSize: 12,
    marginTop: 2,
    fontWeight: '600',
  },
  headerSoundButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.45)',
  },
  headerSoundButtonOff: {
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderColor: 'rgba(254,202,202,0.4)',
  },

  // ---------------- HEADER STATS STRIP (TROPHY BADGES) ----------------
  headerStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
    gap: 6,
  },
  headerStatBadge: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderRadius: 14,
    paddingVertical: 5,
    paddingHorizontal: 4,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
    gap: 4,
  },
  headerStatIcon: {
    fontSize: 13,
  },
  headerStatNum: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '900',
    lineHeight: 13,
  },
  headerStatLabel: {
    color: 'rgba(255,255,255,0.92)',
    fontSize: 9,
    fontWeight: '700',
    lineHeight: 11,
  },

  // ---------------- WHITE CANVAS ----------------
  whiteCanvas: {
    flex: 1,
    backgroundColor: '#ECE4FF',
  },

  // ---------------- UKG PHONICS HUB GRID ----------------
  hubScrollView: {
    flex: 1,
  },
  hubScrollContent: {
    paddingBottom: 40,
  },
  hubSectionBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginTop: 14,
    marginBottom: 12,
    padding: 12,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: '#BAE6FD',
    elevation: 2,
    shadowColor: '#0284C7',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  hubSectionEmojiBubble: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    borderWidth: 1.2,
    borderColor: '#BAE6FD',
    marginRight: 10,
  },
  hubSectionEmoji: {
    fontSize: 24,
  },
  hubSectionTextWrap: {
    flex: 1,
  },
  hubSectionHeadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  hubSectionTitle: {
    fontSize: 15,
    fontWeight: '900',
    color: '#0369A1',
    letterSpacing: 0.2,
  },
  hubSectionNewBadge: {
    backgroundColor: '#FEF08A',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 8,
  },
  hubSectionNewBadgeText: {
    color: '#854D0E',
    fontSize: 10,
    fontWeight: '900',
  },
  hubSectionSubtitle: {
    fontSize: 11.5,
    color: '#475569',
    marginTop: 2,
    lineHeight: 16,
    fontWeight: '500',
  },
  hubSectionSparkle: {
    fontSize: 18,
    marginLeft: 4,
  },
  hubGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 2,
  },
  hubCardWrapper: {
    marginBottom: 14,
  },
  hubCardTouchable: {
    borderRadius: 24,
    borderWidth: 2.5,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    height: 204,
    padding: 10,
    justifyContent: 'space-between',
  },
  kidCardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  kidBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 12,
    borderWidth: 1.2,
    gap: 3,
  },
  kidBadgeStar: {
    fontSize: 9,
  },
  kidBadgeText: {
    fontSize: 9.5,
    fontWeight: '900',
  },
  kidSoundMiniBubble: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.2,
  },
  kidCharacterStage: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 2,
    position: 'relative',
  },
  kidCharacterCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  kidBigEmoji: {
    fontSize: 32,
  },
  kidLetterMiniChip: {
    position: 'absolute',
    bottom: -4,
    right: '18%',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 8,
    borderWidth: 1.2,
    elevation: 2,
  },
  kidLetterMiniChipText: {
    fontSize: 9,
    fontWeight: '900',
  },
  kidCardContent: {
    alignItems: 'center',
    marginVertical: 2,
  },
  kidCardTitle: {
    fontSize: 15,
    fontWeight: '900',
    color: '#0F172A',
    textAlign: 'center',
    letterSpacing: 0.2,
  },
  kidCardSubtitle: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#64748B',
    textAlign: 'center',
    marginTop: 2,
  },
  kidButtonWrapper: {
    width: '100%',
  },
  kidChunkyPlayBtn: {
    height: 33,
    borderRadius: 16.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  kidChunkyPlayBtnText: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  tabsWrapper: {
    paddingVertical: 10,
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    zIndex: 9,
    elevation: 2,
  },
  tabsContainer: {
    paddingHorizontal: 14,
    gap: 8,
  },
  tabButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    gap: 6,
    elevation: 2,
    shadowColor: '#64748B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  tabButtonText: {
    color: '#475569',
    fontSize: 12.5,
    fontWeight: '700',
  },
  tabButtonTextActive: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  tabBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
  },
  tabBadgeActive: {
    backgroundColor: '#FFFFFF',
  },
  tabBadgeInactive: {
    backgroundColor: '#F1F5F9',
  },
  tabBadgeText: {
    fontSize: 10,
    fontWeight: '800',
  },
  tabBadgeTextActive: {
    fontWeight: '900',
  },
  tabBadgeTextInactive: {
    color: '#64748B',
  },
  chipBgWhite: {
    backgroundColor: '#FFFFFF',
  },

  // ---------------- SCROLL CONTENT ----------------
  scrollContent: {
    padding: 14,
    paddingBottom: 40,
  },
  bannerBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 20,
    borderWidth: 1.5,
    marginBottom: 14,
    gap: 12,
  },
  bannerEmoji: {
    fontSize: 32,
  },
  bannerTextCol: {
    flex: 1,
  },
  bannerTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  bannerSubtitle: {
    fontSize: 12,
    color: '#475569',
    marginTop: 2,
    lineHeight: 16,
    fontWeight: '500',
  },
  bannerLetters: {
    backgroundColor: '#F0F9FF',
    borderColor: '#BAE6FD',
  },
  bannerLettersTitle: {
    color: '#0369A1',
  },
  bannerVowels: {
    backgroundColor: '#FFFBEB',
    borderColor: '#FDE68A',
  },
  bannerVowelsTitle: {
    color: '#B45309',
  },
  bannerBlends: {
    backgroundColor: '#FAF5FF',
    borderColor: '#E9D5FF',
  },
  bannerBlendsTitle: {
    color: '#7E22CE',
  },
  bannerCvc: {
    backgroundColor: '#F0FDF4',
    borderColor: '#BBF7D0',
  },
  bannerCvcTitle: {
    color: '#15803D',
  },
  bannerRhymes: {
    backgroundColor: '#FDF2F8',
    borderColor: '#FBCFE8',
  },
  bannerRhymesTitle: {
    color: '#BE185D',
  },

  // ---------------- GRID CARDS (WHITE PASTEL MODERN) ----------------
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  gridCardWrapper: {
    width: '48.2%',
    marginBottom: 12,
  },
  whiteCard: {
    borderRadius: 20,
    padding: 10,
    alignItems: 'center',
    borderWidth: 1.8,
    elevation: 3,
    shadowColor: '#64748B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    height: 160,
    justifyContent: 'space-between',
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    alignItems: 'center',
  },
  letterBubble: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
  },
  letterBubbleText: {
    fontSize: 18,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  phoneticChip: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    borderWidth: 1,
  },
  phoneticChipText: {
    fontSize: 12,
    fontWeight: '800',
  },
  typeChip: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    borderWidth: 1,
  },
  typeChipText: {
    fontSize: 10,
    fontWeight: '800',
  },
  cardEmoji: {
    fontSize: 38,
    marginVertical: 2,
  },
  cardWord: {
    fontSize: 15,
    fontWeight: '900',
    color: '#1E293B',
    letterSpacing: 0.3,
  },
  cardListenButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 2,
    gap: 4,
  },
  cardListenText: {
    fontSize: 10.5,
    color: '#FFFFFF',
    fontWeight: '800',
  },
  vowelSoundHint: {
    fontSize: 10.5,
    fontWeight: '800',
    marginTop: 2,
  },
  blendBubble: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // ---------------- CVC ROWS ----------------
  cvcList: {
    gap: 12,
  },
  cvcRowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 22,
    borderWidth: 2,
    gap: 12,
    elevation: 2,
    shadowColor: '#64748B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  cvcFamilyBadge: {
    width: 60,
    height: 60,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
  },
  cvcFamilyText: {
    fontSize: 18,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  cvcFamilySound: {
    fontSize: 11,
    fontWeight: '800',
    color: '#FFFFFF',
    marginTop: 1,
  },
  cvcWordsPreview: {
    flex: 1,
  },
  cvcExampleHeader: {
    fontSize: 11,
    color: '#475569',
    fontWeight: '700',
    marginBottom: 4,
  },
  cvcWordsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  cvcMiniPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 1,
  },
  cvcMiniPillText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#1E293B',
  },
  cvcActionBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rhymeCard: {
    padding: 14,
    borderRadius: 22,
    borderWidth: 2,
    elevation: 2,
  },
  rhymeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  rhymeBadgePill: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
  },
  rhymeBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  rhymeSoundBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rhymeItem: {
    alignItems: 'center',
  },
  rhymeEmoji: {
    fontSize: 40,
  },
  rhymeWord: {
    fontSize: 17,
    fontWeight: '900',
    color: '#1E293B',
    marginTop: 4,
  },
  rhymeBridge: {
    alignItems: 'center',
    gap: 2,
  },
  rhymeSparkle: {
    fontSize: 12,
  },
  rhymePlus: {
    fontSize: 12,
    fontWeight: '800',
  },

  // ---------------- QUIZ (WHITE THEME) ----------------
  quizWrapper: {
    paddingVertical: 6,
  },
  quizCardWhite: {
    backgroundColor: '#FFFFFF',
    borderRadius: 26,
    padding: 18,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E2E8F0',
    elevation: 4,
    shadowColor: '#64748B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
  },
  quizHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    alignItems: 'center',
    marginBottom: 12,
  },
  quizProgressBadge: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  quizProgressText: {
    color: '#475569',
    fontSize: 12,
    fontWeight: '800',
  },
  quizScoreBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    gap: 4,
  },
  quizScoreText: {
    color: '#B45309',
    fontSize: 12,
    fontWeight: '800',
  },
  quizBigEmoji: {
    fontSize: 58,
    marginVertical: 10,
  },
  quizQuestionText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1E293B',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 18,
  },
  quizOptionsContainer: {
    width: '100%',
    gap: 10,
  },
  quizOptionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 16,
    borderWidth: 2,
  },
  quizOptionIcon: {
    marginRight: 10,
  },
  quizOptionText: {
    fontSize: 15,
    fontWeight: '800',
    flex: 1,
  },
  quizNextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0284C7',
    paddingVertical: 12,
    borderRadius: 16,
    gap: 6,
    marginTop: 18,
    width: '100%',
    elevation: 3,
  },
  quizNextBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
  },
  quizFinishedCardWhite: {
    backgroundColor: '#FFFFFF',
    borderRadius: 26,
    padding: 26,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E2E8F0',
    elevation: 4,
  },
  celebrateEmoji: {
    fontSize: 64,
  },
  celebrateTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#1E293B',
    marginTop: 10,
  },
  celebrateSubtitle: {
    fontSize: 14,
    color: '#64748B',
    fontWeight: '700',
    marginTop: 4,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 6,
    marginVertical: 14,
  },
  starIconEmoji: {
    fontSize: 28,
  },
  restartQuizBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0284C7',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 16,
    gap: 8,
    marginTop: 10,
  },
  restartQuizBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },

  // ---------------- DETAIL MODAL (WHITE THEME) ----------------
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15,23,42,0.6)',
  },
  modalWhiteCard: {
    width: '100%',
    maxWidth: 380,
    maxHeight: '88%',
    borderRadius: 28,
    backgroundColor: '#FFFFFF',
    padding: 18,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
  },
  modalScrollContent: {
    alignItems: 'center',
    paddingTop: 4,
    paddingBottom: 8,
  },
  modalCloseButton: {
    position: 'absolute',
    top: 14,
    right: 14,
    backgroundColor: '#F1F5F9',
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 99,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
  },
  modalBubble: {
    paddingHorizontal: 16,
    paddingVertical: 5,
    borderRadius: 16,
    elevation: 2,
  },
  modalBubbleText: {
    fontSize: 22,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  modalPhoneticPill: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  modalPhoneticText: {
    fontSize: 16,
    color: '#0284C7',
    fontWeight: '800',
  },
  modalBigEmoji: {
    fontSize: 64,
    marginVertical: 8,
  },
  modalWordTitle: {
    fontSize: 25,
    fontWeight: '900',
    color: '#1E293B',
    letterSpacing: 0.5,
  },
  modalSentenceBox: {
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 14,
    marginTop: 8,
    marginBottom: 10,
    width: '100%',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  modalSentenceText: {
    color: '#334155',
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 18,
  },
  modalWordsSection: {
    width: '100%',
    marginVertical: 8,
  },
  modalWordsSectionTitle: {
    color: '#64748B',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 6,
    textAlign: 'center',
  },
  modalWordsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
  },
  modalWordPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F9FF',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#BAE6FD',
  },
  modalWordPillText: {
    color: '#0369A1',
    fontSize: 13,
    fontWeight: '800',
  },
  pillIconRight: {
    marginLeft: 6,
  },
  modalPronounceBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0284C7',
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 16,
    gap: 8,
    marginTop: 10,
    width: '100%',
    elevation: 3,
  },
  modalPronounceBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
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