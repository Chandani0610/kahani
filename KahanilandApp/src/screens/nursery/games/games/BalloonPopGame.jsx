// src/screens/nursery/games/games/BalloonPopGame.jsx
import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Vibration,
  useWindowDimensions,
  Platform,
  StatusBar,
  Modal,
  ScrollView,
  Animated,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import SoundHelper from '../../../../utils/SoundHelper';
import safeStorage from '../../../../utils/storage';
import { useScreenInsets } from '../../../../hooks/useScreenInsets';
import {
  AnimatedPressable,
  CelebrationConfetti,
  FadeSlideIn,
  useShakeAnimation,
} from '../../../../components/AnimatedUI';

// 24 Rich Balloon Colors
const BALLOON_COLORS = [
  { color: '#FF4757', border: '#D63031', name: 'Ruby Red', textColor: '#FFFFFF' },
  { color: '#2ED573', border: '#20BF6B', name: 'Grass Green', textColor: '#FFFFFF' },
  { color: '#1E90FF', border: '#0984E3', name: 'Sky Blue', textColor: '#FFFFFF' },
  { color: '#FFA502', border: '#E67E22', name: 'Bright Yellow', textColor: '#1E293B' },
  { color: '#9C88FF', border: '#8C7AE6', name: 'Lavender', textColor: '#FFFFFF' },
  { color: '#FF6B81', border: '#EE5253', name: 'Cotton Pink', textColor: '#FFFFFF' },
  { color: '#00D2D3', border: '#01A3A4', name: 'Ocean Cyan', textColor: '#FFFFFF' },
  { color: '#FF7F50', border: '#FA8231', name: 'Coral Orange', textColor: '#FFFFFF' },
  { color: '#EAB308', border: '#CA8A04', name: 'Golden Sun', textColor: '#1E293B' },
  { color: '#8B5CF6', border: '#6D28D9', name: 'Magic Violet', textColor: '#FFFFFF' },
  { color: '#10B981', border: '#059669', name: 'Emerald', textColor: '#FFFFFF' },
  { color: '#F43F5E', border: '#E11D48', name: 'Rose Petal', textColor: '#FFFFFF' },
  { color: '#06B6D4', border: '#0891B2', name: 'Aqua Splash', textColor: '#FFFFFF' },
  { color: '#F97316', border: '#EA580C', name: 'Tangerine', textColor: '#FFFFFF' },
  { color: '#84CC16', border: '#65A30D', name: 'Lime Zest', textColor: '#1E293B' },
  { color: '#EC4899', border: '#DB2777', name: 'Barbie Pink', textColor: '#FFFFFF' },
  { color: '#6366F1', border: '#4F46E5', name: 'Indigo Star', textColor: '#FFFFFF' },
  { color: '#14B8A6', border: '#0D9488', name: 'Teal Mint', textColor: '#FFFFFF' },
  { color: '#D946EF', border: '#C026D3', name: 'Fuchsia Fun', textColor: '#FFFFFF' },
  { color: '#3B82F6', border: '#2563EB', name: 'Royal Blue', textColor: '#FFFFFF' },
  { color: '#EF4444', border: '#DC2626', name: 'Cherry Red', textColor: '#FFFFFF' },
  { color: '#A855F7', border: '#9333EA', name: 'Purple Dream', textColor: '#FFFFFF' },
  { color: '#22C55E', border: '#16A34A', name: 'Jungle Green', textColor: '#FFFFFF' },
  { color: '#FB923C', border: '#F97316', name: 'Peach Glow', textColor: '#1E293B' },
];

// ========== NURSERY ITEM POOL (Cute Animals, Fruits, Toys & Surprises) ==========
const NURSERY_PAIRS_POOL = [
  // Cute Animals
  { id: 'cat', name: 'Cat', hindi: 'बिल्ली', emoji: '🐱' },
  { id: 'dog', name: 'Dog', hindi: 'कुत्ता', emoji: '🐶' },
  { id: 'lion', name: 'Lion', hindi: 'शेर', emoji: '🦁' },
  { id: 'bunny', name: 'Bunny', hindi: 'खरगोश', emoji: '🐰' },
  { id: 'panda', name: 'Panda', hindi: 'पांडा', emoji: '🐼' },
  { id: 'monkey', name: 'Monkey', hindi: 'बंदर', emoji: '🐵' },
  { id: 'frog', name: 'Frog', hindi: 'मेंढक', emoji: '🐸' },
  { id: 'elephant', name: 'Elephant', hindi: 'हाथी', emoji: '🐘' },
  { id: 'chick', name: 'Chick', hindi: 'चूज़ा', emoji: '🐥' },
  { id: 'giraffe', name: 'Giraffe', hindi: 'जिराफ़', emoji: '🦒' },
  { id: 'bear', name: 'Bear', hindi: 'भालू', emoji: '🐻' },
  { id: 'duck', name: 'Duck', hindi: 'बत्तख', emoji: '🦆' },
  // Yummy Fruits
  { id: 'apple', name: 'Apple', hindi: 'सेब', emoji: '🍎' },
  { id: 'banana', name: 'Banana', hindi: 'केला', emoji: '🍌' },
  { id: 'strawberry', name: 'Strawberry', hindi: 'स्ट्रॉबेरी', emoji: '🍓' },
  { id: 'mango', name: 'Mango', hindi: 'आम', emoji: '🥭' },
  { id: 'grapes', name: 'Grapes', hindi: 'अंगूर', emoji: '🍇' },
  { id: 'watermelon', name: 'Watermelon', hindi: 'तरबूज', emoji: '🍉' },
  { id: 'orange', name: 'Orange', hindi: 'संतरा', emoji: '🍊' },
  { id: 'cherry', name: 'Cherry', hindi: 'चेरी', emoji: '🍒' },
  // Fun Toys & Sweet Gifts
  { id: 'teddy', name: 'Teddy', hindi: 'टेडी', emoji: '🧸' },
  { id: 'car', name: 'Toy Car', hindi: 'कार', emoji: '🚗' },
  { id: 'rocket', name: 'Rocket', hindi: 'रॉकेट', emoji: '🚀' },
  { id: 'lollipop', name: 'Lollipop', hindi: 'लॉलीपॉप', emoji: '🍭' },
  { id: 'icecream', name: 'Ice Cream', hindi: 'आइसक्रीम', emoji: '🍦' },
  { id: 'star', name: 'Star', hindi: 'तारा', emoji: '⭐' },
  { id: 'gift', name: 'Gift Box', hindi: 'उपहार', emoji: '🎁' },
  { id: 'rainbow', name: 'Rainbow', hindi: 'इंद्रधनुष', emoji: '🌈' },
  { id: 'unicorn', name: 'Unicorn', hindi: 'यूनिकॉर्न', emoji: '🦄' },
  { id: 'crown', name: 'Crown', hindi: 'मुकुट', emoji: '👑' },
  { id: 'flower', name: 'Flower', hindi: 'फूल', emoji: '🌸' },
  { id: 'donut', name: 'Donut', hindi: 'डोनट', emoji: '🍩' },
];

// ========== UKG ITEM POOL (Phonics Letters, Numbers, Shapes & Discovery) ==========
const UKG_PAIRS_POOL = [
  // Phonics & Alphabet Letters
  { id: 'letter_a', name: 'A for Apple', hindi: 'A - सेब', emoji: '🅰️', subtext: 'Apple' },
  { id: 'letter_b', name: 'B for Ball', hindi: 'B - गेंद', emoji: '🅱️', subtext: 'Ball' },
  { id: 'letter_c', name: 'C for Cat', hindi: 'C - बिल्ली', emoji: '🅲', subtext: 'Cat' },
  { id: 'letter_d', name: 'D for Dog', hindi: 'D - कुत्ता', emoji: '🅳', subtext: 'Dog' },
  { id: 'letter_e', name: 'E for Elephant', hindi: 'E - हाथी', emoji: '🅴', subtext: 'Elephant' },
  { id: 'letter_f', name: 'F for Fish', hindi: 'F - मछली', emoji: '🅵', subtext: 'Fish' },
  { id: 'letter_g', name: 'G for Giraffe', hindi: 'G - जिराफ़', emoji: '🅶', subtext: 'Giraffe' },
  { id: 'letter_h', name: 'H for Hat', hindi: 'H - टोपी', emoji: '🅷', subtext: 'Hat' },
  { id: 'letter_m', name: 'M for Monkey', hindi: 'M - बंदर', emoji: '🅼', subtext: 'Monkey' },
  { id: 'letter_o', name: 'O for Owl', hindi: 'O - उल्लू', emoji: '🅾️', subtext: 'Owl' },
  { id: 'letter_p', name: 'P for Parrot', hindi: 'P - तोता', emoji: '🅿️', subtext: 'Parrot' },
  { id: 'letter_s', name: 'S for Star', hindi: 'S - तारा', emoji: '🆂', subtext: 'Star' },
  { id: 'letter_t', name: 'T for Tiger', hindi: 'T - बाघ', emoji: '🆃', subtext: 'Tiger' },
  { id: 'letter_z', name: 'Z for Zebra', hindi: 'Z - ज़ेब्रा', emoji: '🆉', subtext: 'Zebra' },
  // Numbers
  { id: 'num_1', name: 'Number 1', hindi: 'संख्या 1', emoji: '1️⃣', subtext: 'One' },
  { id: 'num_2', name: 'Number 2', hindi: 'संख्या 2', emoji: '2️⃣', subtext: 'Two' },
  { id: 'num_3', name: 'Number 3', hindi: 'संख्या 3', emoji: '3️⃣', subtext: 'Three' },
  { id: 'num_4', name: 'Number 4', hindi: 'संख्या 4', emoji: '4️⃣', subtext: 'Four' },
  { id: 'num_5', name: 'Number 5', hindi: 'संख्या 5', emoji: '5️⃣', subtext: 'Five' },
  { id: 'num_6', name: 'Number 6', hindi: 'संख्या 6', emoji: '6️⃣', subtext: 'Six' },
  { id: 'num_7', name: 'Number 7', hindi: 'संख्या 7', emoji: '7️⃣', subtext: 'Seven' },
  { id: 'num_8', name: 'Number 8', hindi: 'संख्या 8', emoji: '8️⃣', subtext: 'Eight' },
  { id: 'num_9', name: 'Number 9', hindi: 'संख्या 9', emoji: '9️⃣', subtext: 'Nine' },
  { id: 'num_10', name: 'Number 10', hindi: 'संख्या 10', emoji: '🔟', subtext: 'Ten' },
  // Shapes & Geometry
  { id: 'shape_circle', name: 'Circle', hindi: 'गोल', emoji: '🔴', subtext: 'Round' },
  { id: 'shape_square', name: 'Square', hindi: 'चौकोर', emoji: '🟦', subtext: '4 Sides' },
  { id: 'shape_triangle', name: 'Triangle', hindi: 'त्रिकोण', emoji: '🔺', subtext: '3 Sides' },
  { id: 'shape_star', name: 'Star', hindi: 'तारा', emoji: '⭐', subtext: '5 Points' },
  { id: 'shape_diamond', name: 'Diamond', hindi: 'हीरा', emoji: '🔶', subtext: 'Diamond' },
  { id: 'shape_heart', name: 'Heart', hindi: 'दिल', emoji: '💖', subtext: 'Heart' },
  // Science & Discovery
  { id: 'adv_rocket', name: 'Space Rocket', hindi: 'अंतरिक्ष रॉकेट', emoji: '🚀', subtext: 'Space' },
  { id: 'adv_planet', name: 'Saturn Planet', hindi: 'शनि ग्रह', emoji: '🪐', subtext: 'Planet' },
  { id: 'adv_rainbow', name: 'Rainbow Colors', hindi: 'इंद्रधनुष', emoji: '🌈', subtext: '7 Colors' },
  { id: 'adv_dolphin', name: 'Ocean Dolphin', hindi: 'डॉल्फ़िन', emoji: '🐬', subtext: 'Ocean' },
  { id: 'adv_butterfly', name: 'Butterfly', hindi: 'तितली', emoji: '🦋', subtext: 'Wings' },
  { id: 'adv_trophy', name: 'Gold Trophy', hindi: 'स्वर्ण ट्रॉफी', emoji: '🏆', subtext: 'Champion' },
];

// ========== 20 NURSERY LEVELS (Progressive 2 to 8 Pairs) ==========
const NURSERY_LEVELS = [
  { level: 1, pairs: 2, title: 'Cute Starter 🎈', label: 'Lvl 1 (2 Pairs • 4 Balloons)' },
  { level: 2, pairs: 2, title: 'Baby Animals 🐱', label: 'Lvl 2 (2 Pairs • 4 Balloons)' },
  { level: 3, pairs: 3, title: 'Sweet Fruits 🍎', label: 'Lvl 3 (3 Pairs • 6 Balloons)' },
  { level: 4, pairs: 3, title: 'Toy Box 🧸', label: 'Lvl 4 (3 Pairs • 6 Balloons)' },
  { level: 5, pairs: 3, title: 'Candyland 🍭', label: 'Lvl 5 (3 Pairs • 6 Balloons)' },
  { level: 6, pairs: 4, title: 'Jungle Party 🦁', label: 'Lvl 6 (4 Pairs • 8 Balloons)' },
  { level: 7, pairs: 4, title: 'Rainbow Fun 🌈', label: 'Lvl 7 (4 Pairs • 8 Balloons)' },
  { level: 8, pairs: 4, title: 'Garden Bloom 🌸', label: 'Lvl 8 (4 Pairs • 8 Balloons)' },
  { level: 9, pairs: 5, title: 'Ocean Splash 🐬', label: 'Lvl 9 (5 Pairs • 10 Balloons)' },
  { level: 10, pairs: 5, title: 'Starry Sky ⭐', label: 'Lvl 10 (5 Pairs • 10 Balloons)' },
  { level: 11, pairs: 5, title: 'Yummy Treats 🍦', label: 'Lvl 11 (5 Pairs • 10 Balloons)' },
  { level: 12, pairs: 6, title: 'Zoo Safari 🐘', label: 'Lvl 12 (6 Pairs • 12 Balloons)' },
  { level: 13, pairs: 6, title: 'Magic Kingdom 🏰', label: 'Lvl 13 (6 Pairs • 12 Balloons)' },
  { level: 14, pairs: 6, title: 'Rocket Flight 🚀', label: 'Lvl 14 (6 Pairs • 12 Balloons)' },
  { level: 15, pairs: 7, title: 'Happy Forest 🐼', label: 'Lvl 15 (7 Pairs • 14 Balloons)' },
  { level: 16, pairs: 7, title: 'Wonderland 🦄', label: 'Lvl 16 (7 Pairs • 14 Balloons)' },
  { level: 17, pairs: 8, title: 'Champion Pop 🏆', label: 'Lvl 17 (8 Pairs • 16 Balloons)' },
  { level: 18, pairs: 8, title: 'Super Buster 💥', label: 'Lvl 18 (8 Pairs • 16 Balloons)' },
  { level: 19, pairs: 8, title: 'Mega Matching 🌟', label: 'Lvl 19 (8 Pairs • 16 Balloons)' },
  { level: 20, pairs: 8, title: 'Balloon Master 👑', label: 'Lvl 20 (8 Pairs • 16 Balloons)' },
];

// ========== 20 UKG LEVELS (Progressive 2 to 10 Pairs) ==========
const UKG_LEVELS = [
  { level: 1, pairs: 2, title: 'Phonics Starter 🅰️', label: 'Lvl 1 (2 Pairs • 4 Balloons)' },
  { level: 2, pairs: 3, title: 'Numbers Play 🔢', label: 'Lvl 2 (3 Pairs • 6 Balloons)' },
  { level: 3, pairs: 3, title: 'Shapes Quest 🔺', label: 'Lvl 3 (3 Pairs • 6 Balloons)' },
  { level: 4, pairs: 4, title: 'Phonics Match 🔤', label: 'Lvl 4 (4 Pairs • 8 Balloons)' },
  { level: 5, pairs: 4, title: 'Animal Kingdom 🦁', label: 'Lvl 5 (4 Pairs • 8 Balloons)' },
  { level: 6, pairs: 5, title: 'Space Explorer 🚀', label: 'Lvl 6 (5 Pairs • 10 Balloons)' },
  { level: 7, pairs: 5, title: 'Colors & Shapes 🎨', label: 'Lvl 7 (5 Pairs • 10 Balloons)' },
  { level: 8, pairs: 6, title: 'Wild Safari 🐯', label: 'Lvl 8 (6 Pairs • 12 Balloons)' },
  { level: 9, pairs: 6, title: 'Counting Dash 🔟', label: 'Lvl 9 (6 Pairs • 12 Balloons)' },
  { level: 10, pairs: 6, title: 'Ocean Wonders 🐬', label: 'Lvl 10 (6 Pairs • 12 Balloons)' },
  { level: 11, pairs: 7, title: 'Mega Phonics 🅰️', label: 'Lvl 11 (7 Pairs • 14 Balloons)' },
  { level: 12, pairs: 7, title: 'Galaxy Quest 🪐', label: 'Lvl 12 (7 Pairs • 14 Balloons)' },
  { level: 13, pairs: 7, title: 'Shape Master 🔷', label: 'Lvl 13 (7 Pairs • 14 Balloons)' },
  { level: 14, pairs: 8, title: 'Brain Buster 🧠', label: 'Lvl 14 (8 Pairs • 16 Balloons)' },
  { level: 15, pairs: 8, title: 'Word & Phonics 🔤', label: 'Lvl 15 (8 Pairs • 16 Balloons)' },
  { level: 16, pairs: 8, title: 'Super Quest 🌟', label: 'Lvl 16 (8 Pairs • 16 Balloons)' },
  { level: 17, pairs: 9, title: 'Math & Magic ⚡', label: 'Lvl 17 (9 Pairs • 18 Balloons)' },
  { level: 18, pairs: 9, title: 'Champion League 🏆', label: 'Lvl 18 (9 Pairs • 18 Balloons)' },
  { level: 19, pairs: 10, title: 'Ultimate Quest 💎', label: 'Lvl 19 (10 Pairs • 20 Balloons)' },
  { level: 20, pairs: 10, title: 'UKG Grand Champion 👑', label: 'Lvl 20 (10 Pairs • 20 Balloons)' },
];

export default function BalloonPopGame({ onBack, grade = 'Nursery' }) {
  const { statusBarHeight, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const isUKG = grade === 'UKG';
  const STORAGE_KEY = isUKG
    ? '@kahaniland_ukg_balloon_match_progress_v3'
    : '@kahaniland_balloon_match_progress_v3';
  const LEGACY_STORAGE_KEY = isUKG
    ? '@ukg_balloon_levels_v2'
    : '@kahaniland_balloon_pop_progress';

  const LEVELS = isUKG ? UKG_LEVELS : NURSERY_LEVELS;
  const ITEM_POOL = isUKG ? UKG_PAIRS_POOL : NURSERY_PAIRS_POOL;

  const { width } = useWindowDimensions();

  // Levels & Progress
  const [currentLevel, setCurrentLevel] = useState(1);
  const [unlockedLevel, setUnlockedLevel] = useState(1);
  const [levelStars, setLevelStars] = useState({});
  const [showLevelModal, setShowLevelModal] = useState(false);

  // Matching Game State
  const [balloons, setBalloons] = useState([]);
  const [firstPick, setFirstPick] = useState(null);
  const [matchedPairsCount, setMatchedPairsCount] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [won, setWon] = useState(false);

  // Synchronous control refs against rapid tapping & memory leaks
  const balloonsRef = useRef([]);
  const firstPickRef = useRef(null);
  const isEvaluatingRef = useRef(false);
  const activeTimersRef = useRef([]);

  useEffect(() => {
    balloonsRef.current = balloons;
  }, [balloons]);

  useEffect(() => {
    firstPickRef.current = firstPick;
  }, [firstPick]);

  // Teardown timers on unmount
  useEffect(() => {
    return () => {
      activeTimersRef.current.forEach(timerId => clearTimeout(timerId));
      activeTimersRef.current = [];
    };
  }, []);

  const activeLevelData = LEVELS[currentLevel - 1] || LEVELS[0];
  const targetPairs = activeLevelData.pairs;
  const totalBalloons = targetPairs * 2;

  // Responsive Grid Dimensions
  const columns = totalBalloons <= 4 ? 2 : totalBalloons <= 6 ? 3 : 4;
  const availableWidth = width - 36;
  const balloonWidth = Math.min(
    availableWidth / columns - 8,
    columns === 2 ? 140 : columns === 3 ? 105 : 82
  );
  const balloonHeight = balloonWidth * 1.32;
  const emojiSize = columns === 2 ? 46 : columns === 3 ? 34 : 26;

  // Load Saved Progress
  useEffect(() => {
    let isMounted = true;
    const loadSavedProgress = async () => {
      try {
        let raw = await safeStorage.getItem(STORAGE_KEY);
        if (!raw) {
          raw = await safeStorage.getItem(LEGACY_STORAGE_KEY);
        }
        if (raw && isMounted) {
          const data = typeof raw === 'string' ? JSON.parse(raw) : raw;
          if (data) {
            const savedIndex = typeof data.currentTargetIndex === 'number'
              ? data.currentTargetIndex
              : (typeof data.currentLevel === 'number' ? data.currentLevel : 1);
            const savedUnlocked = typeof data.unlockedLevel === 'number'
              ? data.unlockedLevel
              : (savedIndex > 1 ? savedIndex : 1);

            if (savedUnlocked > 1) setUnlockedLevel(Math.min(20, savedUnlocked));
            if (savedIndex > 0 && savedIndex <= 20) {
              setCurrentLevel(savedIndex);
            }
            if (data.levelStars && typeof data.levelStars === 'object') {
              setLevelStars(data.levelStars);
            }
            if (typeof data.score === 'number' && data.score > 0) {
              setScore(data.score);
            }
          }
        }
      } catch (err) {
        console.warn('Error loading balloon match progress:', err);
      }
    };
    loadSavedProgress();
    return () => {
      isMounted = false;
    };
  }, [STORAGE_KEY, LEGACY_STORAGE_KEY]);

  const saveProgress = async (lvl, stars = 3) => {
    try {
      const nextUnlocked = Math.max(unlockedLevel, Math.min(20, lvl + 1));
      const nextStars = { ...levelStars, [lvl]: Math.max(levelStars[lvl] || 0, stars) };
      const nextTargetIndex = Math.min(20, lvl + 1);
      setUnlockedLevel(nextUnlocked);
      setLevelStars(nextStars);
      await safeStorage.setItem(STORAGE_KEY, {
        currentTargetIndex: nextTargetIndex,
        currentLevel: nextTargetIndex,
        unlockedLevel: nextUnlocked,
        levelStars: nextStars,
        score,
        lastUpdated: Date.now(),
      });
    } catch (err) {
      console.warn('Error saving balloon progress:', err);
    }
  };

  // Build Pairs and Shuffle Balloons
  const createBalloonsForPairs = useCallback((pairsCount) => {
    const shuffledItems = [...ITEM_POOL].sort(() => Math.random() - 0.5);
    const chosenItems = shuffledItems.slice(0, pairsCount);

    const generatedBalloons = [];
    chosenItems.forEach((item, itemIdx) => {
      // 2 balloons per item (pair)
      for (let copy = 0; copy < 2; copy++) {
        const colorObj = BALLOON_COLORS[(itemIdx * 2 + copy) % BALLOON_COLORS.length];
        generatedBalloons.push({
          uniqueId: `${item.id}-${copy}-${Date.now()}-${Math.random()}`,
          pairId: item.id,
          item,
          colorObj,
          state: 'unpopped', // 'unpopped' | 'popped' | 'matched'
        });
      }
    });

    // Fisher-Yates shuffle
    for (let i = generatedBalloons.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [generatedBalloons[i], generatedBalloons[j]] = [generatedBalloons[j], generatedBalloons[i]];
    }

    return generatedBalloons;
  }, [ITEM_POOL]);

  // Initialize or Reset Current Level
  const initLevel = useCallback((lvlNum) => {
    // Clear active flip-back timers
    activeTimersRef.current.forEach(timerId => clearTimeout(timerId));
    activeTimersRef.current = [];

    isEvaluatingRef.current = false;
    setFirstPick(null);
    firstPickRef.current = null;
    setMatchedPairsCount(0);
    setWon(false);

    const pairsCount = LEVELS[lvlNum - 1]?.pairs || 2;
    const freshBalloons = createBalloonsForPairs(pairsCount).map(b => ({ ...b, state: 'popped' }));
    isEvaluatingRef.current = true;
    balloonsRef.current = freshBalloons;
    setBalloons(freshBalloons);

    const previewDuration = Math.min(4500, Math.max(2000, 1400 + pairsCount * 220));
    const previewTimer = setTimeout(() => {
      const closedBalloons = balloonsRef.current.map(b => ({
        ...b,
        state: b.state === 'matched' ? 'matched' : 'unpopped',
      }));
      balloonsRef.current = closedBalloons;
      setBalloons(closedBalloons);
      isEvaluatingRef.current = false;
    }, previewDuration);
    activeTimersRef.current.push(previewTimer);

    const isHi = SoundHelper.getVoiceLanguage && SoundHelper.getVoiceLanguage().startsWith('hi');
    if (isHi) {
      SoundHelper.speak(
        `लेवल ${lvlNum}! ${pairsCount} जोड़ियाँ ढूँढिए! गुब्बारे फोड़िए!`,
        { language: 'hi-IN' }
      );
    } else {
      SoundHelper.speak(
        `Level ${lvlNum}! Pop balloons and match ${pairsCount} pairs!`,
        { language: 'en-IN' }
      );
    }
  }, [LEVELS, createBalloonsForPairs]);

  useEffect(() => {
    initLevel(currentLevel);
  }, [currentLevel, initLevel]);

  const changeLevel = (lvl) => {
    if (lvl > unlockedLevel) {
      Vibration.vibrate(40);
      const isHi = SoundHelper.getVoiceLanguage && SoundHelper.getVoiceLanguage().startsWith('hi');
      if (isHi) {
        SoundHelper.speak(`लेवल ${lvl} अभी लॉक है! पहले लेवल ${lvl - 1} पूरा कीजिए!`, { language: 'hi-IN' });
      } else {
        SoundHelper.speak(`Level ${lvl} is locked! Complete level ${lvl - 1} first!`, { language: 'en-IN' });
      }
      return;
    }
    setCurrentLevel(lvl);
  };

  // Primary Interactive Balloon Pop + Matching Logic
  const handleBalloonPress = (index) => {
    // Guard against multi-touch race condition or post-win taps
    if (isEvaluatingRef.current || won) return;

    const currentBalloons = balloonsRef.current || balloons;
    const target = currentBalloons[index];
    if (!target || target.state !== 'unpopped') return;

    const currentFirstPick = firstPickRef.current;
    if (currentFirstPick && currentFirstPick.uniqueId === target.uniqueId) return;

    // Immediate Pop Sound & Quick Haptic Pop Pulse
    SoundHelper.playPopSound();
    Vibration.vibrate(14);

    // Synchronously update ref & state to reveal item inside popped balloon
    const updated = [...currentBalloons];
    updated[index] = { ...target, state: 'popped' };
    balloonsRef.current = updated;
    setBalloons(updated);

    if (!currentFirstPick) {
      // 1st Balloon of the Pair tapped
      const pickObj = { index, ...target };
      firstPickRef.current = pickObj;
      setFirstPick(pickObj);

      const isHi = SoundHelper.getVoiceLanguage && SoundHelper.getVoiceLanguage().startsWith('hi');
      const itemName = target.item.hindi || target.item.name;
      if (isHi) {
        SoundHelper.speak(`${itemName}! इसका जोड़ीदार ढूँढो!`, { language: 'hi-IN' });
      } else {
        SoundHelper.speak(`${target.item.name}! Find its pair!`, { language: 'en-IN' });
      }
    } else {
      // 2nd Balloon tapped - Lock multi-tap immediately to evaluate pair
      isEvaluatingRef.current = true;
      const isHi = SoundHelper.getVoiceLanguage && SoundHelper.getVoiceLanguage().startsWith('hi');

      if (currentFirstPick.pairId === target.pairId) {
        // ========== MATCH SUCCESS! ==========
        Vibration.vibrate([0, 30, 45, 30]);

        const praiseListHi = ['शानदार!', 'बहुत बढ़िया!', 'शाबाश!', 'कमाल कर दिया!'];
        const praiseListEn = ['Awesome!', 'Super!', 'Great Job!', 'Brilliant!'];
        const praise = isHi
          ? praiseListHi[Math.floor(Math.random() * praiseListHi.length)]
          : praiseListEn[Math.floor(Math.random() * praiseListEn.length)];

        const itemName = target.item.hindi || target.item.name;
        if (isHi) {
          SoundHelper.speak(`${praise} सही जोड़ी मिली! ${itemName}!`, { language: 'hi-IN' });
        } else {
          SoundHelper.speak(`${praise} Matched ${target.item.name}!`, { language: 'en-IN' });
        }

        // Mark both as permanently matched
        const matchedBalloons = [...balloonsRef.current];
        matchedBalloons[currentFirstPick.index] = {
          ...matchedBalloons[currentFirstPick.index],
          state: 'matched',
        };
        matchedBalloons[index] = {
          ...matchedBalloons[index],
          state: 'matched',
        };
        balloonsRef.current = matchedBalloons;
        setBalloons(matchedBalloons);

        // Score & Streak
        const nextStreak = streak + 1;
        setStreak(nextStreak);
        const pointsWon = 20 + nextStreak * 5;
        setScore(prev => prev + pointsWon);

        const nextMatchedCount = matchedPairsCount + 1;
        setMatchedPairsCount(nextMatchedCount);

        // Reset first pick & release evaluation lock
        firstPickRef.current = null;
        setFirstPick(null);
        isEvaluatingRef.current = false;

        // Check for Level Completion
        if (nextMatchedCount >= targetPairs) {
          const winTimer = setTimeout(() => {
            setWon(true);
            Vibration.vibrate([0, 60, 80, 100]);
            if (isHi) {
              SoundHelper.speak(
                `हुर्रे! लेवल ${currentLevel} पूरा हो गया! बहुत खूब चैंपियन!`,
                { language: 'hi-IN' }
              );
            } else {
              SoundHelper.speak(
                `Hooray! Level ${currentLevel} completed! Excellent job champion!`,
                { language: 'en-IN' }
              );
            }
            saveProgress(currentLevel, 3);
          }, 450);
          activeTimersRef.current.push(winTimer);
        }
      } else {
        // ========== MISMATCH - HIDE BOTH ITEMS BACK ==========
        setStreak(0);
        Vibration.vibrate(30);

        if (isHi) {
          SoundHelper.speak('अरे! दोबारा कोशिश करो!', { language: 'hi-IN' });
        } else {
          SoundHelper.speak('Oops! Try again!', { language: 'en-IN' });
        }

        // Allow child to see both revealed items for ~950ms before wrapping them back into balloons
        const resetTimer = setTimeout(() => {
          const resetBalloons = [...balloonsRef.current];
          if (
            resetBalloons[currentFirstPick.index] &&
            resetBalloons[currentFirstPick.index].state !== 'matched'
          ) {
            resetBalloons[currentFirstPick.index] = {
              ...resetBalloons[currentFirstPick.index],
              state: 'unpopped',
            };
          }
          if (
            resetBalloons[index] &&
            resetBalloons[index].state !== 'matched'
          ) {
            resetBalloons[index] = {
              ...resetBalloons[index],
              state: 'unpopped',
            };
          }

          balloonsRef.current = resetBalloons;
          setBalloons(resetBalloons);

          firstPickRef.current = null;
          setFirstPick(null);
          isEvaluatingRef.current = false;
        }, 950);
        activeTimersRef.current.push(resetTimer);
      }
    }
  };

  const handleNextLevel = () => {
    if (currentLevel < 20) {
      setCurrentLevel(prev => prev + 1);
    } else {
      initLevel(currentLevel);
    }
  };

  const selectLevelFromModal = (lvl) => {
    if (lvl > unlockedLevel) {
      Vibration.vibrate(50);
      SoundHelper.speak(`Level ${lvl} is locked! Complete level ${lvl - 1} first!`);
      return;
    }
    setCurrentLevel(lvl);
    setShowLevelModal(false);
  };

  return (
    <View style={styles.container}>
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

      {/* Main Header */}
      <LinearGradient colors={['#A46EFF', '#8243F5', '#6D28D9']} style={[styles.header, { minHeight: headerMinHeight, paddingTop: headerPaddingTop, paddingBottom: headerPaddingBottom,}]}>
        <AnimatedPressable scaleTo={0.9} onPress={onBack} style={styles.backBtn} activeOpacity={0.8}>
          <MaterialIcons name="arrow-back" size={24} color="#6D28D9" />
        </AnimatedPressable>

        <View style={styles.headerTitleWrap}>
          <View style={styles.titleRow}>
            <Text style={styles.headerTitle}>🎈 Balloon Match</Text>
            <View style={styles.gradeBadge}>
              <Text style={styles.gradeBadgeText}>{isUKG ? 'UKG' : 'Nursery'}</Text>
            </View>
          </View>
          <Text style={styles.headerSubtitle}>{activeLevelData.title}</Text>
        </View>

        <TouchableOpacity
          style={styles.levelCapsule}
          onPress={() => setShowLevelModal(true)}
          activeOpacity={0.8}
        >
          <MaterialIcons name="grid-view" size={16} color="#FFFFFF" />
          <Text style={styles.levelCapsuleText}>Lvl {currentLevel}/20</Text>
        </TouchableOpacity>
      </LinearGradient>

      {/* Horizontal Level Selector (20 Levels) */}
      <View style={styles.levelTabsContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.levelTabsRow}
        >
          {LEVELS.map(lvl => {
            const isActive = currentLevel === lvl.level;
            const isUnlocked = lvl.level <= unlockedLevel;
            const stars = levelStars[lvl.level] || 0;
            const isCompleted = stars > 0 || lvl.level < unlockedLevel;
            return (
              <TouchableOpacity
                key={`lvl-tab-${lvl.level}`}
                style={[
                  styles.levelTab,
                  isActive && styles.levelTabActive,
                  !isUnlocked && styles.levelTabLocked,
                ]}
                onPress={() => changeLevel(lvl.level)}
                activeOpacity={isUnlocked ? 0.8 : 1}
              >
                <Text style={[styles.levelTabText, isActive && styles.levelTabTextActive]}>
                  {isActive ? '⭐ ' : isCompleted ? '✅ ' : ''}{lvl.label}
                </Text>
                {!isUnlocked && (
                  <MaterialIcons name="lock" size={12} color="#94A3B8" style={{ marginLeft: 4 }} />
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Progress, Target & Score Bar */}
      <View style={styles.infoBar}>
        <View style={styles.infoRow}>
          <Text style={styles.infoTarget}>
            🎯 Pairs: <Text style={styles.infoTargetBold}>{matchedPairsCount}/{targetPairs}</Text>
          </Text>

          {streak > 1 && (
            <View style={styles.streakBadge}>
              <Text style={styles.streakText}>🔥 {streak}x Streak!</Text>
            </View>
          )}

          <Text style={styles.scoreText}>⭐ {score} pts</Text>
        </View>

        <View style={styles.progressBarTrack}>
          <View
            style={[
              styles.progressBarFill,
              { width: `${Math.min(100, (matchedPairsCount / targetPairs) * 100)}%` },
            ]}
          />
        </View>

        <View style={styles.hintRow}>
          <Text style={styles.infoHint}>
            {won
              ? '🏆 Level Complete! Excellent Job!'
              : firstPick
              ? `🔍 Now pop another balloon to match ${firstPick.item.name}!`
              : '🎈 Pop balloons to find matching pairs!'}
          </Text>
        </View>
      </View>

      {/* Sky Game Area with Responsive Balloon Grid */}
      <LinearGradient colors={['#E0F2FE', '#BAE6FD', '#7DD3FC']} style={styles.skyArea}>
        <View style={styles.cloudsRow}>
          <Text style={styles.cloudEmoji}>☁️</Text>
          <Text style={styles.sunEmoji}>☀️</Text>
          <Text style={styles.cloudEmoji}>☁️</Text>
        </View>

        <ScrollView
          contentContainerStyle={styles.balloonGrid}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="always"
          nestedScrollEnabled={true}
        >
          {balloons.map((b, idx) => {
            const isUnpopped = b.state === 'unpopped';
            const isPopped = b.state === 'popped';
            const isMatched = b.state === 'matched';
            const isFirstSelected = firstPick && firstPick.uniqueId === b.uniqueId;

            return (
              <View
                key={b.uniqueId}
                style={[styles.balloonSlot, { width: balloonWidth, height: balloonHeight }]}
              >
                {isUnpopped ? (
                  /* ================= UNPOPPED BALLOON ================= */
                  <AnimatedPressable scaleTo={0.92}
                    style={[
                      styles.balloonBubble,
                      {
                        backgroundColor: b.colorObj.color,
                        borderColor: b.colorObj.border,
                        width: balloonWidth * 0.94,
                        height: balloonHeight * 0.86,
                        borderRadius: (balloonWidth * 0.94) / 2,
                      },
                    ]}
                    onPress={() => handleBalloonPress(idx)}
                    activeOpacity={0.7}
                    delayPressIn={0}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <View style={styles.shineReflection} />
                    <Text style={styles.unpoppedTease}>🎈</Text>
                    <Text
                      numberOfLines={1}
                      style={[styles.balloonColorName, { color: b.colorObj.textColor }]}
                    >
                      {b.colorObj.name.split(' ')[0]}
                    </Text>
                    <Text style={styles.balloonTie}>▼</Text>
                    <View style={styles.balloonString} />
                  </AnimatedPressable>
                ) : isPopped ? (
                  /* ================= REVEALED GIFT / ITEM ================= */
                  <View
                    style={[
                      styles.revealedCard,
                      {
                        width: balloonWidth * 0.94,
                        height: balloonHeight * 0.86,
                        borderColor: isFirstSelected ? '#F43F5E' : '#3B82F6',
                      },
                    ]}
                  >
                    <View style={styles.popBadge}>
                      <Text style={styles.popBadgeText}>💥 POP!</Text>
                    </View>
                    <Text style={[styles.giftEmoji, { fontSize: emojiSize }]}>{b.item.emoji}</Text>
                    <Text numberOfLines={1} style={styles.giftName}>
                      {b.item.name}
                    </Text>
                    {b.item.subtext ? (
                      <Text numberOfLines={1} style={styles.giftSubtext}>
                        {b.item.subtext}
                      </Text>
                    ) : (
                      <Text numberOfLines={1} style={styles.giftHindi}>
                        {b.item.hindi}
                      </Text>
                    )}
                  </View>
                ) : isMatched ? (
                  /* ================= MATCHED ITEM CARD ================= */
                  <View
                    style={[
                      styles.matchedCard,
                      {
                        width: balloonWidth * 0.94,
                        height: balloonHeight * 0.86,
                      },
                    ]}
                  >
                    <View style={styles.matchedBadge}>
                      <Text style={styles.matchedBadgeText}>✅ MATCH!</Text>
                    </View>
                    <Text style={[styles.giftEmoji, { fontSize: emojiSize }]}>{b.item.emoji}</Text>
                    <Text numberOfLines={1} style={styles.matchedName}>
                      {b.item.name}
                    </Text>
                  </View>
                ) : null}
              </View>
            );
          })}
        </ScrollView>

        {/* Bottom Control Bar */}
        <View style={styles.bottomBar}>
          <AnimatedPressable scaleTo={0.94}
            style={styles.actionBtn}
            onPress={() => setShowLevelModal(true)}
            activeOpacity={0.8}
          >
            <LinearGradient colors={['#6366F1', '#4F46E5']} style={styles.actionGradient}>
              <MaterialIcons name="apps" size={20} color="#FFFFFF" />
              <Text style={styles.actionBtnText}>All Levels (1-20)</Text>
            </LinearGradient>
          </AnimatedPressable>

          <AnimatedPressable scaleTo={0.94}
            style={styles.actionBtn}
            onPress={() => initLevel(currentLevel)}
            activeOpacity={0.8}
          >
            <LinearGradient colors={['#F43F5E', '#BE123C']} style={styles.actionGradient}>
              <MaterialIcons name="refresh" size={20} color="#FFFFFF" />
              <Text style={styles.actionBtnText}>Restart Level</Text>
            </LinearGradient>
          </AnimatedPressable>
        </View>
      </LinearGradient>

      {/* WIN POPUP MODAL */}
      <Modal visible={won} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <FadeSlideIn offsetY={16} initialScale={0.9} duration={300}>
<View style={styles.winCard}>
            {/* CLOSE ICON IN TOP RIGHT */}
            <TouchableOpacity
              style={styles.winCloseIconTopRight}
              onPress={() => setWon(false)}
              activeOpacity={0.8}
            >
              <MaterialIcons name="close" size={22} color="#FFFFFF" />
            </TouchableOpacity>

            <LinearGradient colors={['#F43F5E', '#BE123C']} style={styles.winHeader}>
              <Text style={styles.winCrown}>👑</Text>
              <Text style={styles.winTitle}>LEVEL {currentLevel} CLEARED!</Text>
              <Text style={styles.winSubtitle}>शानदार! सभी जोड़ियाँ मिला दीं!</Text>
            </LinearGradient>

            <View style={styles.winBody}>
              <View style={styles.starsRow}>
                <Text style={styles.starIcon}>⭐</Text>
                <Text style={styles.starIcon}>⭐</Text>
                <Text style={styles.starIcon}>⭐</Text>
              </View>

              <Text style={styles.winScoreText}>
                You matched all {targetPairs} pairs! 🎉
              </Text>
              <Text style={styles.winScoreSub}>
                Total Score: <Text style={styles.winScoreBold}>{score} points</Text>
              </Text>

              <View style={styles.winButtonsCol}>
                {currentLevel < 20 ? (
                  <AnimatedPressable scaleTo={0.94}
                    style={styles.nextLevelBtn}
                    onPress={handleNextLevel}
                    activeOpacity={0.85}
                  >
                    <LinearGradient colors={['#10B981', '#059669']} style={styles.btnGradient}>
                      <Text style={styles.btnGradientText}>Next Level {currentLevel + 1} ➔</Text>
                    </LinearGradient>
                  </AnimatedPressable>
                ) : (
                  <View style={styles.finalChampBanner}>
                    <Text style={styles.finalChampText}>🏆 BALLOON MASTER CHAMPION! 🏆</Text>
                  </View>
                )}

                <TouchableOpacity
                  style={styles.chooseLevelBtn}
                  onPress={() => {
                    setWon(false);
                    setShowLevelModal(true);
                  }}
                  activeOpacity={0.85}
                >
                  <LinearGradient colors={['#3B82F6', '#1D4ED8']} style={styles.btnGradient}>
                    <Text style={styles.btnGradientText}>Choose Level (1-20) 📋</Text>
                  </LinearGradient>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.replayBtn}
                  onPress={() => initLevel(currentLevel)}
                  activeOpacity={0.85}
                >
                  <Text style={styles.replayBtnText}>Replay Level 🔄</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
</FadeSlideIn>
<CelebrationConfetti active={won} />
        </View>
      </Modal>

      {/* 20 LEVELS SELECTOR MODAL */}
      <Modal visible={showLevelModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.levelModalCard}>
            <LinearGradient colors={['#F43F5E', '#BE123C']} style={styles.levelModalHeader}>
              <View>
                <Text style={styles.levelModalTitle}>🎈 Select Level (1 - 20)</Text>
                <Text style={styles.levelModalSubtitle}>अपना स्तर चुनें • {grade}</Text>
              </View>
              <TouchableOpacity
                onPress={() => setShowLevelModal(false)}
                style={styles.modalCloseBtn}
              >
                <MaterialIcons name="close" size={24} color="#FFFFFF" />
              </TouchableOpacity>
            </LinearGradient>

            <ScrollView contentContainerStyle={styles.levelGrid} showsVerticalScrollIndicator={false}>
              {LEVELS.map(lvl => {
                const isUnlocked = lvl.level <= unlockedLevel;
                const isCurrent = lvl.level === currentLevel;
                const stars = levelStars[lvl.level] || 0;
                const isCompleted = stars > 0 || lvl.level < unlockedLevel;

                return (
                  <TouchableOpacity
                    key={lvl.level}
                    style={[
                      styles.levelTile,
                      isCompleted && { borderColor: '#16A34A', borderWidth: 2 },
                      !isUnlocked && styles.levelTileLocked,
                      isCurrent && styles.levelTileActive,
                    ]}
                    onPress={() => selectLevelFromModal(lvl.level)}
                    activeOpacity={isUnlocked ? 0.75 : 1}
                  >
                    <LinearGradient
                      colors={
                        isCurrent
                          ? ['#F43F5E', '#BE123C']
                          : isCompleted
                          ? ['#F0FDF4', '#DCFCE7']
                          : isUnlocked
                          ? ['#FFFFFF', '#F1F5F9']
                          : ['#E2E8F0', '#CBD5E1']
                      }
                      style={styles.levelTileGradient}
                    >
                      <View style={styles.levelTileTop}>
                        <Text
                          style={[
                            styles.levelTileNum,
                            isCurrent && styles.levelTileNumActive,
                            !isUnlocked && styles.levelTileNumLocked,
                          ]}
                        >
                          {lvl.level}
                        </Text>
                        {!isUnlocked ? (
                          <MaterialIcons name="lock" size={16} color="#64748B" />
                        ) : isCompleted ? (
                          <MaterialIcons name="check-circle" size={16} color="#16A34A" />
                        ) : null}
                      </View>

                      <Text
                        numberOfLines={1}
                        style={[
                          styles.levelTileLabel,
                          isCurrent && styles.levelTileLabelActive,
                        ]}
                      >
                        {lvl.pairs} Pairs
                      </Text>

                      <View style={styles.tileStarsRow}>
                        <Text style={styles.tileStarIcon}>{stars >= 1 ? '⭐' : '☆'}</Text>
                        <Text style={styles.tileStarIcon}>{stars >= 2 ? '⭐' : '☆'}</Text>
                        <Text style={styles.tileStarIcon}>{stars >= 3 ? '⭐' : '☆'}</Text>
                      </View>
                    </LinearGradient>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Headless Web Audio player for instantaneous polyphonic balloon pops */}
      <SoundHelper.PopSoundPlayer />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ECE4FF' },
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
    paddingBottom: 14,
    paddingTop: 12,
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
    borderBottomWidth: 1.5,
    borderBottomColor: 'rgba(255, 255, 255, 0.25)',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 6,
  },
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#DDD6FE',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerTitleWrap: { flex: 1, marginLeft: 12 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  headerTitle: { fontSize: 19, fontWeight: '900', color: '#FFFFFF', letterSpacing: 0.2 },
  gradeBadge: {
    backgroundColor: '#FFE4E6',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FECDD3',
  },
  gradeBadgeText: { fontSize: 11, fontWeight: '900', color: '#BE123C' },
  headerSubtitle: { fontSize: 12.5, color: 'rgba(255, 255, 255, 0.92)', fontWeight: '700', marginTop: 1 },
  levelCapsule: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 18,
    gap: 5,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.42)',
  },
  levelCapsuleText: { color: '#FFFFFF', fontWeight: '900', fontSize: 13 },

  /* Horizontal Level Tabs */
  levelTabsContainer: {
    backgroundColor: '#FFE4E6',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#FECDD3',
  },
  levelTabsRow: {
    paddingHorizontal: 12,
    alignItems: 'center',
    gap: 8,
  },
  levelTab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#FDA4AF',
  },
  levelTabActive: {
    backgroundColor: '#E11D48',
    borderColor: '#BE123C',
    transform: [{ scale: 1.02 }],
  },
  levelTabLocked: { opacity: 0.55, backgroundColor: '#F1F5F9' },
  levelTabText: { fontSize: 12, fontWeight: '800', color: '#9F1239' },
  levelTabTextActive: { color: '#FFFFFF', fontWeight: '900' },

  /* Info / Progress Bar */
  infoBar: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#BAE6FD',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  infoTarget: { fontSize: 14, fontWeight: '700', color: '#0F172A' },
  infoTargetBold: { fontSize: 16, fontWeight: '900', color: '#E11D48' },
  streakBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  streakText: { fontSize: 12, fontWeight: '900', color: '#D97706' },
  scoreText: { color: '#FFFFFF', fontWeight: '900', fontSize: 13 },
  progressBarTrack: {
    width: '100%',
    height: 8,
    backgroundColor: '#E2E8F0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: { height: '100%', backgroundColor: '#F43F5E', borderRadius: 4 },
  hintRow: { marginTop: 6, alignItems: 'center' },
  infoHint: { fontSize: 12, fontWeight: '800', color: '#0369A1' },

  /* Sky Game Area */
  skyArea: { flex: 1, paddingHorizontal: 10, justifyContent: 'space-between' },
  cloudsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: 4,
  },
  cloudEmoji: { fontSize: 26 },
  sunEmoji: { fontSize: 30 },
  balloonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingBottom: 10,
    paddingTop: 4,
  },
  balloonSlot: {
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 4,
  },

  /* Unpopped Balloon State */
  balloonBubble: {
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2.5,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.22,
    shadowRadius: 4,
    position: 'relative',
  },
  shineReflection: {
    position: 'absolute',
    top: 6,
    left: 8,
    width: 12,
    height: 16,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.45)',
    transform: [{ rotate: '-30deg' }],
  },
  unpoppedTease: { fontSize: 22, opacity: 0.88 },
  balloonColorName: {
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.3,
    marginTop: 2,
  },
  balloonTie: {
    position: 'absolute',
    bottom: -11,
    fontSize: 13,
    color: '#475569',
  },
  balloonString: {
    position: 'absolute',
    bottom: -22,
    width: 1.5,
    height: 12,
    backgroundColor: '#64748B',
  },

  /* Revealed Gift Card */
  revealedCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2.5,
    elevation: 5,
    shadowColor: '#BE123C',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    padding: 4,
    position: 'relative',
  },
  popBadge: {
    position: 'absolute',
    top: -8,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#F59E0B',
  },
  popBadgeText: { fontSize: 8, fontWeight: '900', color: '#D97706' },
  giftEmoji: { marginBottom: 2 },
  giftName: { fontSize: 10, fontWeight: '900', color: '#0F172A', textAlign: 'center' },
  giftHindi: { fontSize: 9, fontWeight: '700', color: '#64748B', textAlign: 'center' },
  giftSubtext: { fontSize: 9, fontWeight: '800', color: '#E11D48', textAlign: 'center' },

  /* Matched Card */
  matchedCard: {
    backgroundColor: '#F0FDF4',
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2.5,
    borderColor: '#10B981',
    elevation: 4,
    padding: 4,
    position: 'relative',
  },
  matchedBadge: {
    position: 'absolute',
    top: -8,
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#16A34A',
  },
  matchedBadgeText: { fontSize: 8, fontWeight: '900', color: '#16A34A' },
  matchedName: { fontSize: 10, fontWeight: '900', color: '#065F46', textAlign: 'center' },

  /* Bottom Controls */
  bottomBar: {
    flexDirection: 'row',
    paddingHorizontal: 8,
    paddingBottom: 16,
    gap: 10,
  },
  actionBtn: { flex: 1, borderRadius: 20, overflow: 'hidden', elevation: 3 },
  actionGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 11,
    gap: 6,
  },
  actionBtnText: { color: '#FFFFFF', fontWeight: '900', fontSize: 14 },

  /* WIN MODAL */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  winCard: {
    width: '90%',
    maxWidth: 360,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    overflow: 'hidden',
    elevation: 10,
    position: 'relative',
  },
  winCloseIconTopRight: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  winHeader: {
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 16,
  },
  winCrown: { fontSize: 44, marginBottom: 4 },
  winTitle: { fontSize: 20, fontWeight: '900', color: '#FFFFFF', letterSpacing: 0.5 },
  winSubtitle: { fontSize: 13, color: '#FFE4E6', fontWeight: '700', marginTop: 2 },
  winBody: { padding: 20, alignItems: 'center' },
  starsRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  starIcon: { fontSize: 32 },
  winScoreText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
    textAlign: 'center',
    marginBottom: 4,
  },
  winScoreSub: {
    fontSize: 13,
    fontWeight: '700',
    color: '#64748B',
    marginBottom: 16,
  },
  winScoreBold: { color: '#0284C7', fontWeight: '900' },
  winButtonsCol: { width: '100%', gap: 10 },
  nextLevelBtn: { borderRadius: 16, overflow: 'hidden' },
  chooseLevelBtn: { borderRadius: 16, overflow: 'hidden' },
  btnGradient: {
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnGradientText: { color: '#FFFFFF', fontWeight: '900', fontSize: 15 },
  finalChampBanner: {
    backgroundColor: '#FEF08A',
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#EAB308',
  },
  finalChampText: { color: '#854D0E', fontWeight: '900', fontSize: 14 },
  replayBtn: {
    paddingVertical: 10,
    alignItems: 'center',
  },
  replayBtnText: { color: '#64748B', fontWeight: '800', fontSize: 14 },

  /* LEVEL SELECTOR MODAL */
  levelModalCard: {
    width: '94%',
    maxHeight: '80%',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    overflow: 'hidden',
    elevation: 10,
  },
  levelModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  levelModalTitle: { fontSize: 18, fontWeight: '900', color: '#FFFFFF' },
  levelModalSubtitle: { fontSize: 12, color: '#FFE4E6', fontWeight: '700', marginTop: 2 },
  modalCloseBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  levelGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 14,
    justifyContent: 'space-between',
  },
  levelTile: {
    width: '23%',
    aspectRatio: 1,
    marginBottom: 10,
    borderRadius: 14,
    overflow: 'hidden',
    elevation: 2,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  levelTileLocked: { opacity: 0.65, borderColor: '#CBD5E1' },
  levelTileActive: { borderColor: '#BE123C', borderWidth: 2.5 },
  levelTileGradient: {
    flex: 1,
    padding: 6,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  levelTileTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },
  levelTileNum: { fontSize: 16, fontWeight: '900', color: '#0F172A' },
  levelTileNumActive: { color: '#FFFFFF' },
  levelTileNumLocked: { color: '#64748B' },
  levelTileLabel: { fontSize: 9, fontWeight: '800', color: '#475569' },
  levelTileLabelActive: { color: '#FFE4E6' },
  tileStarsRow: { flexDirection: 'row', gap: 1 },
  tileStarIcon: { fontSize: 10 },
});
