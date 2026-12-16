// src/screens/ukg/games/games/WordMatchQuestGame.jsx
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Vibration,
  useWindowDimensions,
  Platform,
  StatusBar,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import SoundHelper from '../../../../utils/SoundHelper';
import { useScreenInsets } from '../../../../hooks/useScreenInsets';
import safeStorage from '../../../../utils/storage';
import {
  AnimatedPressable,
  AnimatedProgressBar,
  CelebrationConfetti,
  FadeSlideIn,
  useShakeAnimation,
} from '../../../../components/AnimatedUI';

const STORAGE_KEY = '@kahaniland_ukg_word_match_quest_progress';

// 25 Themed UKG Word Match Levels
const MATCH_LEVELS = [
  // Levels 1-5: Pets & Friendly Animals
  {
    level: 1,
    title: 'Cute Pets',
    hindi: 'प्यारे पालतू',
    theme: '🐱',
    pairs: [
      { id: 1, left: '🐱', right: 'Cat', hindi: 'बिल्ली' },
      { id: 2, left: '🐶', right: 'Dog', hindi: 'कुत्ता' },
      { id: 3, left: '🐰', right: 'Rabbit', hindi: 'खरगोश' },
      { id: 4, left: '🐟', right: 'Fish', hindi: 'मछली' },
    ],
  },
  {
    level: 2,
    title: 'Farm Animals',
    hindi: 'खेत के जानवर',
    theme: '🐮',
    pairs: [
      { id: 1, left: '🐮', right: 'Cow', hindi: 'गाय' },
      { id: 2, left: '🐴', right: 'Horse', hindi: 'घोड़ा' },
      { id: 3, left: '🐷', right: 'Pig', hindi: 'सुअर' },
      { id: 4, left: '🐑', right: 'Sheep', hindi: 'भेड़' },
    ],
  },
  {
    level: 3,
    title: 'Jungle Kings',
    hindi: 'जंगली जानवर',
    theme: '🦁',
    pairs: [
      { id: 1, left: '🦁', right: 'Lion', hindi: 'शेर' },
      { id: 2, left: '🐯', right: 'Tiger', hindi: 'बाघ' },
      { id: 3, left: '🐘', right: 'Elephant', hindi: 'हाथी' },
      { id: 4, left: '🐒', right: 'Monkey', hindi: 'बंदर' },
    ],
  },
  {
    level: 4,
    title: 'Sweet Fruits',
    hindi: 'मीठे फल',
    theme: '🍎',
    pairs: [
      { id: 1, left: '🍎', right: 'Apple', hindi: 'सेब' },
      { id: 2, left: '🍌', right: 'Banana', hindi: 'केला' },
      { id: 3, left: '🍇', right: 'Grapes', hindi: 'अंगूर' },
      { id: 4, left: '🥭', right: 'Mango', hindi: 'आम' },
    ],
  },
  {
    level: 5,
    title: 'Juicy Fruits',
    hindi: 'रसीले फल',
    theme: '🍓',
    pairs: [
      { id: 1, left: '🍓', right: 'Strawberry', hindi: 'स्ट्रॉबेरी' },
      { id: 2, left: '🍉', right: 'Watermelon', hindi: 'तरबूज' },
      { id: 3, left: '🍊', right: 'Orange', hindi: 'संतरा' },
      { id: 4, left: '🍍', right: 'Pineapple', hindi: 'अनानास' },
    ],
  },

  // Levels 6-10: Nature, Colors & Weather
  {
    level: 6,
    title: 'Sky & Nature',
    hindi: 'आसमान व प्रकृति',
    theme: '☀️',
    pairs: [
      { id: 1, left: '☀️', right: 'Sun', hindi: 'सूरज' },
      { id: 2, left: '🌙', right: 'Moon', hindi: 'चाँद' },
      { id: 3, left: '⭐', right: 'Star', hindi: 'तारा' },
      { id: 4, left: '☁️', right: 'Cloud', hindi: 'बादल' },
    ],
  },
  {
    level: 7,
    title: 'Earth & Trees',
    hindi: 'पेड़-पौधे',
    theme: '🌳',
    pairs: [
      { id: 1, left: '🌳', right: 'Tree', hindi: 'पेड़' },
      { id: 2, left: '🌸', right: 'Flower', hindi: 'फूल' },
      { id: 3, left: '🍀', right: 'Leaf', hindi: 'पत्ती' },
      { id: 4, left: '🌈', right: 'Rainbow', hindi: 'इंद्रधनुष' },
    ],
  },
  {
    level: 8,
    title: 'Rainbow Colors',
    hindi: 'रंग पहचान',
    theme: '🎨',
    pairs: [
      { id: 1, left: '🔴', right: 'Red', hindi: 'लाल' },
      { id: 2, left: '🔵', right: 'Blue', hindi: 'नीला' },
      { id: 3, left: '🟢', right: 'Green', hindi: 'हरा' },
      { id: 4, left: '🟡', right: 'Yellow', hindi: 'पीला' },
    ],
  },
  {
    level: 9,
    title: 'More Colors',
    hindi: 'और भी रंग',
    theme: '🟣',
    pairs: [
      { id: 1, left: '🟣', right: 'Purple', hindi: 'बैंगनी' },
      { id: 2, left: '🟠', right: 'Orange', hindi: 'नारंगी' },
      { id: 3, left: '⚪', right: 'White', hindi: 'सफ़ेद' },
      { id: 4, left: '⚫', right: 'Black', hindi: 'काला' },
    ],
  },
  {
    level: 10,
    title: 'Flying Birds',
    hindi: 'उड़ने वाले पक्षी',
    theme: '🐦',
    pairs: [
      { id: 1, left: '🐦', right: 'Sparrow', hindi: 'चिड़िया' },
      { id: 2, left: '🦜', right: 'Parrot', hindi: 'तोता' },
      { id: 3, left: '🦆', right: 'Duck', hindi: 'बत्तख' },
      { id: 4, left: '🦉', right: 'Owl', hindi: 'उल्लू' },
    ],
  },

  // Levels 11-15: Vehicles & School
  {
    level: 11,
    title: 'Road Vehicles',
    hindi: 'सड़क वाहन',
    theme: '🚗',
    pairs: [
      { id: 1, left: '🚗', right: 'Car', hindi: 'कार' },
      { id: 2, left: '🚌', right: 'Bus', hindi: 'बस' },
      { id: 3, left: '🚲', right: 'Bicycle', hindi: 'साइकिल' },
      { id: 4, left: '🚚', right: 'Truck', hindi: 'ट्रक' },
    ],
  },
  {
    level: 12,
    title: 'Fast Travel',
    hindi: 'तेज़ वाहन',
    theme: '✈️',
    pairs: [
      { id: 1, left: '🚆', right: 'Train', hindi: 'ट्रेन' },
      { id: 2, left: '✈️', right: 'Airplane', hindi: 'हवाई जहाज़' },
      { id: 3, left: '⛵', right: 'Boat', hindi: 'नाव' },
      { id: 4, left: '🚀', right: 'Rocket', hindi: 'रॉकेट' },
    ],
  },
  {
    level: 13,
    title: 'School Bag',
    hindi: 'स्कूल का बस्ता',
    theme: '🎒',
    pairs: [
      { id: 1, left: '🎒', right: 'School Bag', hindi: 'बस्ता' },
      { id: 2, left: '📚', right: 'Books', hindi: 'किताबें' },
      { id: 3, left: '✏️', right: 'Pencil', hindi: 'पेंसिल' },
      { id: 4, left: '📏', right: 'Ruler', hindi: 'पैमाना' },
    ],
  },
  {
    level: 14,
    title: 'Stationery Items',
    hindi: 'स्टेशनरी सामान',
    theme: '🎨',
    pairs: [
      { id: 1, left: '✂️', right: 'Scissors', hindi: 'कैंची' },
      { id: 2, left: '🖍️', right: 'Crayon', hindi: 'क्रेयॉन' },
      { id: 3, left: '📌', right: 'Pin', hindi: 'पिन' },
      { id: 4, left: '📝', right: 'Note', hindi: 'नोट' },
    ],
  },
  {
    level: 15,
    title: 'My Body',
    hindi: 'शरीर के अंग',
    theme: '👀',
    pairs: [
      { id: 1, left: '👀', right: 'Eyes', hindi: 'आँखें' },
      { id: 2, left: '👂', right: 'Ears', hindi: 'कान' },
      { id: 3, left: '👃', right: 'Nose', hindi: 'नाक' },
      { id: 4, left: '👄', right: 'Mouth', hindi: 'मुँह' },
    ],
  },

  // Levels 16-20: Yummy Foods & Sea Animals
  {
    level: 16,
    title: 'Yummy Treats',
    hindi: 'स्वादिष्ट खाना',
    theme: '🍕',
    pairs: [
      { id: 1, left: '🍕', right: 'Pizza', hindi: 'पिज़्ज़ा' },
      { id: 2, left: '🍔', right: 'Burger', hindi: 'बर्गर' },
      { id: 3, left: '🍦', right: 'Ice Cream', hindi: 'आइसक्रीम' },
      { id: 4, left: '🍩', right: 'Donut', hindi: 'डोनट' },
    ],
  },
  {
    level: 17,
    title: 'Healthy Kitchen',
    hindi: 'पौष्टिक रसोई',
    theme: '🥛',
    pairs: [
      { id: 1, left: '🥛', right: 'Milk', hindi: 'दूध' },
      { id: 2, left: '🍞', right: 'Bread', hindi: 'ब्रेड' },
      { id: 3, left: '🥚', right: 'Egg', hindi: 'अंडा' },
      { id: 4, left: '🧀', right: 'Cheese', hindi: 'पनीर' },
    ],
  },
  {
    level: 18,
    title: 'Under the Sea',
    hindi: 'समुद्र के जीव',
    theme: '🐬',
    pairs: [
      { id: 1, left: '🐬', right: 'Dolphin', hindi: 'डॉलफिन' },
      { id: 2, left: '🐋', right: 'Whale', hindi: 'व्हेल' },
      { id: 3, left: '🐙', right: 'Octopus', hindi: 'ऑक्टोपस' },
      { id: 4, left: '🦀', right: 'Crab', hindi: 'केकड़ा' },
    ],
  },
  {
    level: 19,
    title: 'Ocean Explorers',
    hindi: 'गहरे सागर में',
    theme: '🦈',
    pairs: [
      { id: 1, left: '🦈', right: 'Shark', hindi: 'शार्क' },
      { id: 2, left: '🐢', right: 'Turtle', hindi: 'कछुआ' },
      { id: 3, left: '🦐', right: 'Shrimp', hindi: 'झींगा' },
      { id: 4, left: '🐚', right: 'Seashell', hindi: 'सीप' },
    ],
  },
  {
    level: 20,
    title: 'Tiny Insects',
    hindi: 'छोटे कीड़े-मकोड़े',
    theme: '🦋',
    pairs: [
      { id: 1, left: '🦋', right: 'Butterfly', hindi: 'तितली' },
      { id: 2, left: '🐝', right: 'Honeybee', hindi: 'मधुमक्खी' },
      { id: 3, left: '🐜', right: 'Ant', hindi: 'चींटी' },
      { id: 4, left: '🐞', right: 'Ladybug', hindi: 'लेडीबग' },
    ],
  },

  // Levels 21-25: 5 Pairs Mastery Challenge!
  {
    level: 21,
    title: 'Sports & Toys',
    hindi: 'खेल-कूद के खिलौने',
    theme: '⚽',
    pairs: [
      { id: 1, left: '⚽', right: 'Football', hindi: 'फुटबॉल' },
      { id: 2, left: '🏀', right: 'Basketball', hindi: 'बास्केटबॉल' },
      { id: 3, left: '🎾', right: 'Tennis', hindi: 'टेनिस' },
      { id: 4, left: '🪁', right: 'Kite', hindi: 'पतंग' },
      { id: 5, left: '🧸', right: 'Teddy Bear', hindi: 'टेडी बियर' },
    ],
  },
  {
    level: 22,
    title: 'Vegetable Basket',
    hindi: 'सब्ज़ियों की टोकरी',
    theme: '🥕',
    pairs: [
      { id: 1, left: '🥕', right: 'Carrot', hindi: 'गाजर' },
      { id: 2, left: '🥔', right: 'Potato', hindi: 'आलू' },
      { id: 3, left: '🍅', right: 'Tomato', hindi: 'टमाटर' },
      { id: 4, left: '🌽', right: 'Corn', hindi: 'भुट्टा' },
      { id: 5, left: '🥦', right: 'Broccoli', hindi: 'ब्रोकोली' },
    ],
  },
  {
    level: 23,
    title: 'Home & Rooms',
    hindi: 'घर की चीज़ें',
    theme: '🏠',
    pairs: [
      { id: 1, left: '🏠', right: 'House', hindi: 'घर' },
      { id: 2, left: '🛏️', right: 'Bed', hindi: 'बिस्तर' },
      { id: 3, left: '🚪', right: 'Door', hindi: 'दरवाज़ा' },
      { id: 4, left: '🪑', right: 'Chair', hindi: 'कुर्सी' },
      { id: 5, left: '⏰', right: 'Clock', hindi: 'घड़ी' },
    ],
  },
  {
    level: 24,
    title: 'Clothes We Wear',
    hindi: 'हमारे कपड़े',
    theme: '👕',
    pairs: [
      { id: 1, left: '👕', right: 'T-Shirt', hindi: 'टी-शर्ट' },
      { id: 2, left: '👖', right: 'Pants', hindi: 'पैंट' },
      { id: 3, left: '👗', right: 'Dress', hindi: 'फ्रॉक' },
      { id: 4, left: '👟', right: 'Shoes', hindi: 'जूते' },
      { id: 5, left: '🧢', right: 'Cap', hindi: 'टोपी' },
    ],
  },
  {
    level: 25,
    title: 'Grand Champions',
    hindi: 'सुपर स्टार पहेली',
    theme: '👑',
    pairs: [
      { id: 1, left: '👑', right: 'Crown', hindi: 'मुकुट' },
      { id: 2, left: '💎', right: 'Diamond', hindi: 'हीरा' },
      { id: 3, left: '🎁', right: 'Gift', hindi: 'उपहार' },
      { id: 4, left: '🏆', right: 'Trophy', hindi: 'ट्रॉफी' },
      { id: 5, left: '🎈', right: 'Balloon', hindi: 'ग़ुब्बारा' },
    ],
  },
];

export default function WordMatchQuestGame({ onBack }) {
  const { width: winWidth, height: winHeight } = useWindowDimensions();
  const { topInset, bottomInset, isTablet, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const scale = Math.min(Math.max(Math.min(winWidth, winHeight) / 390, 0.85), 1.25);
  const contentMaxW = Math.min(winWidth, 720);
  const optionBtnWidth = Math.floor((contentMaxW - 32 - (isTablet ? 36 : 12)) / (isTablet ? 4 : 2));
  const levelTileSize = Math.floor((Math.min(winWidth * 0.9, 520) - 70) / 5);
  const [currentLevelIndex, setCurrentLevelIndex] = useState(0);
  const [unlockedLevel, setUnlockedLevel] = useState(1);
  const [levelStars, setLevelStars] = useState({});
  const [selectedLeft, setSelectedLeft] = useState(null);
  const [selectedRight, setSelectedRight] = useState(null);
  const [matchedIds, setMatchedIds] = useState([]);
  const [shuffledRights, setShuffledRights] = useState([]);
  const [showWinModal, setShowWinModal] = useState(false);
  const [showLevelModal, setShowLevelModal] = useState(false);
  const [score, setScore] = useState(0);
  const { shakeStyle, triggerShake } = useShakeAnimation();

  const currentLvl = MATCH_LEVELS[currentLevelIndex] || MATCH_LEVELS[0];

  // Initialize and shuffle right column for fairness
  useEffect(() => {
    setSelectedLeft(null);
    setSelectedRight(null);
    setMatchedIds([]);
    const shuffled = [...currentLvl.pairs].sort(() => Math.random() - 0.5);
    setShuffledRights(shuffled);
  }, [currentLevelIndex, currentLvl.pairs]);

  // Load progress
  useEffect(() => {
    let isMounted = true;
    const loadProgress = async () => {
      try {
        const raw = await safeStorage.getItem(STORAGE_KEY);
        if (raw && isMounted) {
          const data = typeof raw === 'string' ? JSON.parse(raw) : raw;
          if (data) {
            if (typeof data.unlockedLevel === 'number') {
              setUnlockedLevel(Math.min(MATCH_LEVELS.length, Math.max(1, data.unlockedLevel)));
            }
            if (data.levelStars && typeof data.levelStars === 'object') {
              setLevelStars(data.levelStars);
            }
            if (typeof data.score === 'number') {
              setScore(data.score);
            }
          }
        }
      } catch (e) {
        console.warn('Error loading WordMatchQuest progress:', e);
      }
    };
    loadProgress();
    return () => {
      isMounted = false;
    };
  }, []);

  const saveProgress = useCallback(async (newUnlocked, newStars, newScore) => {
    try {
      await safeStorage.setItem(STORAGE_KEY, {
        unlockedLevel: newUnlocked,
        levelStars: newStars,
        score: newScore,
        lastUpdated: Date.now(),
      });
    } catch (e) {
      console.warn('Error saving WordMatchQuest progress:', e);
    }
  }, []);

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

  const speakLevel = useCallback(() => {
    SoundHelper.stop();
    SoundHelper.speak(`${currentLvl.title}! Tap each picture emoji and connect with its matching word!`);
  }, [currentLvl.title]);

  useEffect(() => {
    speakLevel();
  }, [currentLevelIndex, speakLevel]);

  // Left card tapped
  const handleLeftPress = (item) => {
    if (matchedIds.includes(item.id)) return;
    Vibration.vibrate(8);
    SoundHelper.stop();
    setSelectedLeft(item.id);
    SoundHelper.speak(item.right);

    if (selectedRight !== null) {
      checkMatch(item.id, selectedRight);
    }
  };

  // Right card tapped
  const handleRightPress = (item) => {
    if (matchedIds.includes(item.id)) return;
    Vibration.vibrate(8);
    SoundHelper.stop();
    setSelectedRight(item.id);
    SoundHelper.speak(item.right);

    if (selectedLeft !== null) {
      checkMatch(selectedLeft, item.id);
    }
  };

  const checkMatch = (leftId, rightId) => {
    if (leftId === rightId) {
      // Correct pair match!
      Vibration.vibrate(12);
      const nextMatched = [...matchedIds, leftId];
      setMatchedIds(nextMatched);
      setSelectedLeft(null);
      setSelectedRight(null);

      const foundItem = currentLvl.pairs.find(p => p.id === leftId);
      SoundHelper.speak(`Super match! ${foundItem?.right || ''}!`);

      if (nextMatched.length === currentLvl.pairs.length) {
        // Entire level completed!
        Vibration.vibrate([20, 150, 180]);
        SoundHelper.speak(`Outstanding! You matched all pairs in ${currentLvl.title}!`);

        const lvlNum = currentLvl.level;
        const newStars = { ...levelStars, [lvlNum]: 3 };
        const nextUnlocked = Math.max(unlockedLevel, Math.min(MATCH_LEVELS.length, lvlNum + 1));
        const nextScore = score + 30;

        setLevelStars(newStars);
        setUnlockedLevel(nextUnlocked);
        setScore(nextScore);
        saveProgress(nextUnlocked, newStars, nextScore);

        setTimeout(() => {
          setShowWinModal(true);
        }, 650);
      }
    } else {
      // Wrong match
      triggerShake();
      Vibration.vibrate(35);
      SoundHelper.speak('Not a match! Try again!');
      setSelectedLeft(null);
      setSelectedRight(null);
    }
  };

  const handleNextLevel = () => {
    setShowWinModal(false);
    if (currentLevelIndex < MATCH_LEVELS.length - 1) {
      setCurrentLevelIndex(idx => idx + 1);
    } else {
      setShowLevelModal(true);
    }
  };

  const handleSelectLevel = (idx) => {
    setCurrentLevelIndex(idx);
    setShowLevelModal(false);
    setShowWinModal(false);
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={true} />

      <LinearGradient
        colors={['#A46EFF', '#8243F5', '#6D28D9']}
        style={[styles.header, {
            minHeight: headerMinHeight,
            paddingHorizontal: Math.round(16 * scale),
            paddingTop: headerPaddingTop,
            paddingBottom: headerPaddingBottom,
          },
        ]}
      >
        <View style={styles.headerTop}>
          <TouchableOpacity
            onPress={onBack}
            style={[
              styles.headerBtn,
              {
                width: Math.round(44 * scale),
                height: Math.round(44 * scale),
                borderRadius: Math.round(22 * scale),
              },
            ]}
            activeOpacity={0.8}
          >
            <MaterialIcons name="arrow-back" size={Math.round(26 * scale)} color="#FFFFFF" />
          </TouchableOpacity>

          <View style={styles.headerCenter}>
            <View style={styles.headerTitleRow}>
              <Text style={[styles.headerTitle, { fontSize: Math.round(23 * scale) }]} numberOfLines={1} adjustsFontSizeToFit={true} minimumFontScale={0.75}>📚 Word Match Quest</Text>
              <View style={styles.levelBadge}>
                <Text style={styles.levelBadgeText}>LVL {currentLvl.level}</Text>
              </View>
            </View>
            <Text style={[styles.headerSubtitle, { fontSize: Math.round(13 * scale) }]}>{currentLvl.title} ({currentLvl.hindi})</Text>
          </View>

          <View style={styles.headerRightActions}>
            <TouchableOpacity
              onPress={() => setShowLevelModal(true)}
              style={[
                styles.headerBtn,
                {
                  width: Math.round(44 * scale),
                  height: Math.round(44 * scale),
                  borderRadius: Math.round(22 * scale),
                },
              ]}
              activeOpacity={0.8}
            >
              <MaterialIcons name="grid-view" size={Math.round(22 * scale)} color="#FFFFFF" />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={toggleSound}
              style={[
                styles.headerBtn,
                !isSoundOn && styles.headerBtnOff,
                {
                  width: Math.round(44 * scale),
                  height: Math.round(44 * scale),
                  borderRadius: Math.round(22 * scale),
                },
              ]}
              activeOpacity={0.8}
            >
              <MaterialIcons
                name={isSoundOn ? 'volume-up' : 'volume-off'}
                size={Math.round(22 * scale)}
                color={isSoundOn ? '#FFFFFF' : '#FECACA'}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Progress track */}
        <AnimatedProgressBar
          progress={(currentLvl.level / MATCH_LEVELS.length) * 100}
          trackStyle={styles.progressBarTrack}
          fillStyle={styles.progressBarFill}
          color="#FEF08A"
        />
      </LinearGradient>

      <View style={styles.bodyWrapper}>
        <LinearGradient
          colors={['#ECE4FF', '#F3EEFF', '#EDE6FF']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={StyleSheet.absoluteFillObject}
          pointerEvents="none"
        />
        <View style={styles.ambientCloudTopRight} pointerEvents="none" />
        <View style={styles.ambientCloudTopLeft} pointerEvents="none" />
      <ScrollView contentContainerStyle={[styles.content, { maxWidth: 720, width: '100%', alignSelf: 'center', paddingBottom: Math.max(bottomInset + 20, 28) }]} showsVerticalScrollIndicator={false}>
        {/* Instruction Card */}
        <FadeSlideIn offsetY={8} duration={240}>
        <View style={styles.instructionBanner}>
          <Text style={styles.instructionText}>
            Tap a picture emoji on the left, then tap its matching word on the right:
          </Text>
        </View>
        </FadeSlideIn>

        {/* 2-Column Matching Board */}
        <FadeSlideIn key={`board-${currentLvl.level}`} offsetY={12} duration={280} style={shakeStyle}>
        <View style={styles.matchingBoard}>
          {/* Left Column: Emojis */}
          <View style={styles.col}>
            {currentLvl.pairs.map(item => {
              const isMatched = matchedIds.includes(item.id);
              const isSelected = selectedLeft === item.id;

              return (
                <AnimatedPressable
                  key={`left-${item.id}`}
                  style={[
                    styles.chip,
                    styles.chipLeft,
                    isSelected && styles.chipSelected,
                    isMatched && styles.chipMatched,
                  ]}
                  scaleTo={0.94}
                  onPress={() => handleLeftPress(item)}
                  disabled={isMatched}
                  activeOpacity={0.8}
                >
                  <Text style={styles.chipEmoji}>{item.left}</Text>
                  {isMatched && (
                    <View style={styles.matchedCheckCircle}>
                      <MaterialIcons name="check" size={14} color="#FFFFFF" />
                    </View>
                  )}
                </AnimatedPressable>
              );
            })}
          </View>

          {/* Right Column: Words */}
          <View style={styles.col}>
            {shuffledRights.map(item => {
              const isMatched = matchedIds.includes(item.id);
              const isSelected = selectedRight === item.id;

              return (
                <AnimatedPressable
                  key={`right-${item.id}`}
                  style={[
                    styles.chip,
                    styles.chipRight,
                    isSelected && styles.chipSelected,
                    isMatched && styles.chipMatched,
                  ]}
                  scaleTo={0.94}
                  onPress={() => handleRightPress(item)}
                  disabled={isMatched}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.chipWord, isMatched && styles.chipWordMatched]}>
                    {item.right}
                  </Text>
                  <Text style={styles.chipHindi}>{item.hindi}</Text>
                  {isMatched && (
                    <View style={styles.matchedCheckCircle}>
                      <MaterialIcons name="check" size={14} color="#FFFFFF" />
                    </View>
                  )}
                </AnimatedPressable>
              );
            })}
          </View>
        </View>
        </FadeSlideIn>
      </ScrollView>
      </View>

      {/* Level Complete Celebration Modal */}
      <Modal visible={showWinModal} transparent animationType="fade" onRequestClose={() => setShowWinModal(false)}>
        <View style={styles.modalOverlay}>
          <FadeSlideIn offsetY={18} initialScale={0.9} duration={300}>
          <View style={styles.winCard}>
            <TouchableOpacity
              onPress={() => setShowWinModal(false)}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityLabel="Close popup"
              style={{
                position: 'absolute',
                top: 12,
                right: 12,
                width: 34,
                height: 34,
                borderRadius: 17,
                backgroundColor: '#F1F5F9',
                justifyContent: 'center',
                alignItems: 'center',
                zIndex: 10,
              }}
            >
              <MaterialIcons name="close" size={20} color="#475569" />
            </TouchableOpacity>
            <Text style={styles.winEmoji}>{currentLvl.theme || '🌟'}</Text>
            <Text style={styles.winTitle}>Level {currentLvl.level} Cleared!</Text>
            <Text style={styles.winTheme}>{currentLvl.title} Matched!</Text>

            <View style={styles.starsRow}>
              <Text style={styles.starIcon}>⭐</Text>
              <Text style={styles.starIcon}>⭐</Text>
              <Text style={styles.starIcon}>⭐</Text>
            </View>

            <AnimatedPressable style={styles.nextBtn} scaleTo={0.94} onPress={handleNextLevel} activeOpacity={0.85}>
              <LinearGradient colors={['#14B8A6', '#0D9488']} style={styles.nextBtnGradient}>
                <Text style={styles.nextBtnText}>Next Level 🚀</Text>
                <MaterialIcons name="arrow-forward" size={20} color="#FFFFFF" />
              </LinearGradient>
            </AnimatedPressable>
          </View>
          </FadeSlideIn>
          <CelebrationConfetti active={showWinModal} />
        </View>
      </Modal>

      {/* Level Select Modal */}
      <Modal visible={showLevelModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.levelModalCard}>
            <View style={styles.levelModalHeader}>
              <Text style={styles.levelModalTitle}>Select Level (1-25)</Text>
              <TouchableOpacity onPress={() => setShowLevelModal(false)}>
                <MaterialIcons name="close" size={26} color="#64748B" />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.levelGrid} showsVerticalScrollIndicator={false}>
              {MATCH_LEVELS.map((lvl, idx) => {
                const isUnlocked = lvl.level <= unlockedLevel;
                const isCurrent = idx === currentLevelIndex;
                const hasStars = levelStars[lvl.level] || 0;

                return (
                  <TouchableOpacity
                    key={lvl.level}
                    style={[
                      styles.levelTile,
                      { width: levelTileSize, height: levelTileSize },
                      !isUnlocked && styles.levelTileLocked,
                      isCurrent && styles.levelTileCurrent,
                    ]}
                    onPress={() => isUnlocked && handleSelectLevel(idx)}
                    disabled={!isUnlocked}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.levelTileNum, !isUnlocked && styles.levelTileNumLocked]}>
                      {lvl.level}
                    </Text>
                    <Text style={styles.levelTileStars}>
                      {isUnlocked && hasStars > 0 ? '⭐⭐⭐' : isUnlocked ? '⭐' : '🔒'}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D9488' },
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
  headerBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  headerBtnOff: {
    backgroundColor: 'rgba(0,0,0,0.35)',
    borderColor: 'rgba(254,202,202,0.4)',
  },
  headerCenter: { flex: 1, marginHorizontal: 12 },
  headerTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  headerTitle: { fontSize: 17, fontWeight: '900', color: '#FFFFFF' },
  levelBadge: {
    backgroundColor: '#FEF08A',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 8,
  },
  levelBadgeText: { color: '#854D0E', fontSize: 10, fontWeight: '900' },
  headerSubtitle: { color: 'rgba(255,255,255,0.92)', fontSize: 12, fontWeight: '600', marginTop: 2 },
  headerRightActions: { flexDirection: 'row', gap: 8 },
  progressBarTrack: {
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: 3,
    marginTop: 14,
    overflow: 'hidden',
  },
  progressBarFill: { height: '100%', backgroundColor: '#FEF08A', borderRadius: 3 },
  content: {
    padding: 16,
    backgroundColor: 'transparent',
    flexGrow: 1,
  },
  instructionBanner: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#CCFBF1',
    elevation: 2,
  },
  instructionText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#0F766E',
    textAlign: 'center',
  },
  matchingBoard: {
    flexDirection: 'row',
    gap: 14,
  },
  col: {
    flex: 1,
    gap: 12,
  },
  chip: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingVertical: 14,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#E2E8F0',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    minHeight: 74,
    position: 'relative',
  },
  chipLeft: {
    backgroundColor: '#FFFFFF',
  },
  chipRight: {
    backgroundColor: '#FFFFFF',
  },
  chipSelected: {
    borderColor: '#0D9488',
    backgroundColor: '#CCFBF1',
  },
  chipMatched: {
    borderColor: '#16A34A',
    backgroundColor: '#DCFCE7',
    opacity: 0.7,
  },
  chipEmoji: { fontSize: 36 },
  chipWord: { fontSize: 16, fontWeight: '900', color: '#0F172A', textAlign: 'center' },
  chipWordMatched: { color: '#15803D' },
  chipHindi: { fontSize: 11, fontWeight: '700', color: '#64748B', marginTop: 2, textAlign: 'center' },
  matchedCheckCircle: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#16A34A',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  winCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    padding: 28,
    alignItems: 'center',
    width: '90%',
    maxWidth: 360,
    elevation: 10,
  },
  winEmoji: { fontSize: 56, marginBottom: 8 },
  winTitle: { fontSize: 22, fontWeight: '900', color: '#0F172A', marginBottom: 4 },
  winTheme: { fontSize: 18, fontWeight: '800', color: '#0D9488', marginBottom: 16 },
  starsRow: { flexDirection: 'row', gap: 6, marginBottom: 20 },
  starIcon: { fontSize: 32 },
  nextBtn: { width: '100%', borderRadius: 18, overflow: 'hidden', elevation: 4 },
  nextBtnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    gap: 8,
  },
  nextBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '900' },
  levelModalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    padding: 20,
    width: '95%',
    maxHeight: '80%',
    elevation: 10,
  },
  levelModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  levelModalTitle: { fontSize: 18, fontWeight: '900', color: '#0F172A' },
  levelGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'center',
    paddingBottom: 20,
  },
  levelTile: {
    width: 54,
    height: 54,
    backgroundColor: '#CCFBF1',
    borderWidth: 2,
    borderColor: '#99F6E4',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  levelTileCurrent: {
    borderColor: '#0D9488',
    backgroundColor: '#99F6E4',
  },
  levelTileNum: { fontSize: 15, fontWeight: '900', color: '#0F172A' },
  levelTileNumLocked: { color: '#94A3B8' },
  levelTileStars: { fontSize: 9, marginTop: 2 },
  bodyWrapper: { flex: 1, backgroundColor: '#ECE4FF', overflow: 'hidden' },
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
