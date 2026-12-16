// src/screens/nursery/games/games/MemoryMatchGame.jsx
import React, { useState, useEffect, useCallback, useRef } from 'react';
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

const STORAGE_KEY = '@kahaniland_memory_match_progress';

// ========== 50 NURSERY ANIMAL PAIRS POOL ==========
const ANIMAL_PAIRS = [
  { id: 'cat', name: 'Cat', hindi: 'बिल्ली', emoji: '🐱', sound: 'Meow! Cute Kitty!' },
  { id: 'dog', name: 'Dog', hindi: 'कुत्ता', emoji: '🐶', sound: 'Woof! Friendly Puppy!' },
  { id: 'lion', name: 'Lion', hindi: 'शेर', emoji: '🦁', sound: 'Roar! Brave Lion!' },
  { id: 'bunny', name: 'Bunny', hindi: 'खरगोश', emoji: '🐰', sound: 'Hop hop! Cute Bunny!' },
  { id: 'panda', name: 'Panda', hindi: 'पांडा', emoji: '🐼', sound: 'Yum! Sweet Panda!' },
  { id: 'monkey', name: 'Monkey', hindi: 'बंदर', emoji: '🐵', sound: 'Ooh aah! Silly Monkey!' },
  { id: 'elephant', name: 'Elephant', hindi: 'हाथी', emoji: '🐘', sound: 'Pawoo! Gentle Elephant!' },
  { id: 'tiger', name: 'Tiger', hindi: 'बाघ', emoji: '🐯', sound: 'Grrr! Brave Tiger!' },
  { id: 'bear', name: 'Bear', hindi: 'भालू', emoji: '🐻', sound: 'Growl! Sweet Bear!' },
  { id: 'frog', name: 'Frog', hindi: 'मेंढक', emoji: '🐸', sound: 'Ribbit! Happy Frog!' },
  { id: 'fox', name: 'Fox', hindi: 'लोमड़ी', emoji: '🦊', sound: 'Yip yip! Clever Fox!' },
  { id: 'pig', name: 'Pig', hindi: 'सूअर', emoji: '🐷', sound: 'Oink oink! Cute Piggy!' },
  { id: 'cow', name: 'Cow', hindi: 'गाय', emoji: '🐮', sound: 'Moo moo! Gentle Cow!' },
  { id: 'sheep', name: 'Sheep', hindi: 'भेड़', emoji: '🐑', sound: 'Baa baa! Woolly Sheep!' },
  { id: 'horse', name: 'Horse', hindi: 'घोड़ा', emoji: '🐴', sound: 'Neigh! Galloping Horse!' },
  { id: 'duck', name: 'Duck', hindi: 'बत्तख', emoji: '🦆', sound: 'Quack! Swimming Duck!' },
  { id: 'rooster', name: 'Rooster', hindi: 'मुर्गा', emoji: '🐓', sound: 'Cock-a-doodle-doo! Morning Rooster!' },
  { id: 'hen', name: 'Hen', hindi: 'मुर्गी', emoji: '🐔', sound: 'Cluck cluck! Mother Hen!' },
  { id: 'goat', name: 'Goat', hindi: 'बकरी', emoji: '🐐', sound: 'Maa maa! Climbing Goat!' },
  { id: 'donkey', name: 'Donkey', hindi: 'गधा', emoji: '🫏', sound: 'Hee-haw! Patient Donkey!' },
  { id: 'camel', name: 'Camel', hindi: 'ऊँट', emoji: '🐪', sound: 'Grunt! Desert Camel!' },
  { id: 'giraffe', name: 'Giraffe', hindi: 'जिराफ़', emoji: '🦒', sound: 'Bleat! Tall Giraffe!' },
  { id: 'zebra', name: 'Zebra', hindi: 'ज़ेब्रा', emoji: '🦓', sound: 'Whinny! Striped Zebra!' },
  { id: 'deer', name: 'Deer', hindi: 'हिरण', emoji: '🦌', sound: 'Snort! Gentle Deer!' },
  { id: 'wolf', name: 'Wolf', hindi: 'भेड़िया', emoji: '🐺', sound: 'Awoooo! Moonlit Wolf!' },
  { id: 'hippo', name: 'Hippo', hindi: 'दरियाई घोड़ा', emoji: '🦛', sound: 'Grunt! Water Hippo!' },
  { id: 'rhino', name: 'Rhino', hindi: 'गैंडा', emoji: '🦏', sound: 'Bellow! Mighty Rhino!' },
  { id: 'kangaroo', name: 'Kangaroo', hindi: 'कंगारू', emoji: '🦘', sound: 'Boing boing! Bouncing Kangaroo!' },
  { id: 'koala', name: 'Koala', hindi: 'कोआला', emoji: '🐨', sound: 'Yawn! Sleepy Koala!' },
  { id: 'owl', name: 'Owl', hindi: 'उल्लू', emoji: '🦉', sound: 'Hoo hoo! Wise Owl!' },
  { id: 'penguin', name: 'Penguin', hindi: 'पेंगुइन', emoji: '🐧', sound: 'Honk! Waddling Penguin!' },
  { id: 'dolphin', name: 'Dolphin', hindi: 'डॉल्फ़िन', emoji: '🐬', sound: 'Click click! Happy Dolphin!' },
  { id: 'whale', name: 'Whale', hindi: 'व्हेल', emoji: '🐳', sound: 'Whoosh! Giant Whale!' },
  { id: 'peacock', name: 'Peacock', hindi: 'मोर', emoji: '🦚', sound: 'Pee-how! Dancing Peacock!' },
  { id: 'bee', name: 'Honeybee', hindi: 'मधुमक्खी', emoji: '🐝', sound: 'Buzzzz! Busy Honeybee!' },
  { id: 'butterfly', name: 'Butterfly', hindi: 'तितली', emoji: '🦋', sound: 'Flutter! Pretty Butterfly!' },
  { id: 'turtle', name: 'Turtle', hindi: 'कछुआ', emoji: '🐢', sound: 'Slow and steady Turtle!' },
  { id: 'crocodile', name: 'Crocodile', hindi: 'मगरमच्छ', emoji: '🐊', sound: 'Snap snap! River Crocodile!' },
  { id: 'squirrel', name: 'Squirrel', hindi: 'गिलहरी', emoji: '🐿️', sound: 'Chitter! Nutty Squirrel!' },
  { id: 'hedgehog', name: 'Hedgehog', hindi: 'साही', emoji: '🦔', sound: 'Snuffle! Spiky Hedgehog!' },
  { id: 'hamster', name: 'Hamster', hindi: 'हैम्स्टर', emoji: '🐹', sound: 'Squeak! Chubby Hamster!' },
  { id: 'mouse', name: 'Mouse', hindi: 'चूहा', emoji: '🐭', sound: 'Squeak squeak! Tiny Mouse!' },
  { id: 'parrot', name: 'Parrot', hindi: 'तोता', emoji: '🦜', sound: 'Squawk! Colorful Parrot!' },
  { id: 'flamingo', name: 'Flamingo', hindi: 'राजहंस', emoji: '🦩', sound: 'Honk! Pink Flamingo!' },
  { id: 'swan', name: 'Swan', hindi: 'हंस', emoji: '🦢', sound: 'Graceful white Swan!' },
  { id: 'sloth', name: 'Sloth', hindi: 'स्लॉथ', emoji: '🦥', sound: 'Relaxed gentle Sloth!' },
  { id: 'otter', name: 'Otter', hindi: 'ऊदबिलाव', emoji: '🦦', sound: 'Splish splash! Playful Otter!' },
  { id: 'octopus', name: 'Octopus', hindi: 'ऑक्टोपस', emoji: '🐙', sound: 'Eight arms! Ocean Octopus!' },
  { id: 'crab', name: 'Crab', hindi: 'केकड़ा', emoji: '🦀', sound: 'Click clack! Beach Crab!' },
  { id: 'ladybug', name: 'Ladybug', hindi: 'लेडीबग', emoji: '🐞', sound: 'Little spotted Ladybug!' },
];

const LEVELS = [
  { level: 1, pairs: 1, label: 'Lvl 1 (1 Pair • 2 Cards)' },
  { level: 2, pairs: 2, label: 'Lvl 2 (2 Pairs • 4 Cards)' },
  { level: 3, pairs: 3, label: 'Lvl 3 (3 Pairs • 6 Cards)' },
  { level: 4, pairs: 4, label: 'Lvl 4 (4 Pairs • 8 Cards)' },
  { level: 5, pairs: 5, label: 'Lvl 5 (5 Pairs • 10 Cards)' },
  { level: 6, pairs: 6, label: 'Lvl 6 (6 Pairs • 12 Cards)' },
  { level: 7, pairs: 7, label: 'Lvl 7 (7 Pairs • 14 Cards)' },
  { level: 8, pairs: 8, label: 'Lvl 8 • 8 Pairs (16 Cards)' },
  { level: 9, pairs: 9, label: 'Lvl 9 • 9 Pairs (18 Cards)' },
  { level: 10, pairs: 10, label: 'Lvl 10 (10 Pairs • 20 Cards)' },
];

export default function MemoryMatchGame({ onBack }) {
  const { statusBarHeight, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const { width } = useWindowDimensions();

  // Levels from 1 to 10 pairs
  const [pairCount, setPairCount] = useState(1);
  const [unlockedLevel, setUnlockedLevel] = useState(1);
  const [levelStars, setLevelStars] = useState({});
  const [cards, setCards] = useState([]);
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState([]);
  const [moves, setMoves] = useState(0);
  const [phase, setPhase] = useState('preview'); // 'preview' | 'playing'
  const [previewSeconds, setPreviewSeconds] = useState(2);
  const [feedback, setFeedback] = useState(null); // null | 'start' | 'match' | 'mismatch'
  const [won, setWon] = useState(false);

  const previewTimerRef = useRef(null);
  const previewIntervalRef = useRef(null);
  const feedbackTimerRef = useRef(null);

  // Load saved progress on mount so child resumes from where they left off (matching AlphabetScreen pattern)
  useEffect(() => {
    let isMounted = true;
    const loadSavedProgress = async () => {
      try {
        const raw = await safeStorage.getItem(STORAGE_KEY);
        if (raw && isMounted) {
          const data = typeof raw === 'string' ? JSON.parse(raw) : raw;
          if (data) {
            const savedIndex = typeof data.currentTargetIndex === 'number'
              ? data.currentTargetIndex
              : (typeof data.currentLevel === 'number' ? data.currentLevel : 1);
            const savedUnlocked = typeof data.unlockedLevel === 'number'
              ? data.unlockedLevel
              : (savedIndex > 1 ? savedIndex : 1);

            if (savedUnlocked > 1) setUnlockedLevel(Math.min(10, savedUnlocked));
            if (savedIndex > 0 && savedIndex <= 10) {
              setPairCount(savedIndex); // Resumes where child left off!
            }
            if (data.levelStars && typeof data.levelStars === 'object') {
              setLevelStars(data.levelStars);
            }
          }
        }
      } catch (err) {
        console.warn('Error loading memory match progress:', err);
      }
    };
    loadSavedProgress();
    return () => {
      isMounted = false;
    };
  }, []);

  const saveProgress = async (lvl, stars = 3) => {
    try {
      const nextUnlocked = Math.max(unlockedLevel, Math.min(10, lvl + 1));
      const nextStars = { ...levelStars, [lvl]: Math.max(levelStars[lvl] || 0, stars) };
      const nextTargetIndex = Math.min(10, lvl + 1);
      setUnlockedLevel(nextUnlocked);
      setLevelStars(nextStars);
      await safeStorage.setItem(STORAGE_KEY, {
        currentTargetIndex: nextTargetIndex,
        currentLevel: nextTargetIndex,
        unlockedLevel: nextUnlocked,
        levelStars: nextStars,
        lastUpdated: Date.now(),
      });
    } catch (err) {
      console.warn('Error saving memory match progress:', err);
    }
  };

  // Card sizing based on column count and level
  const columns = pairCount <= 2 ? 2 : pairCount === 3 ? 3 : 4;
  const cardWidth =
    columns === 2
      ? Math.min((width - 64) / 2, 130)
      : columns === 3
      ? Math.min((width - 56) / 3, 95)
      : Math.min((width - 52) / 4, 76);
  const cardHeight = cardWidth * 1.24;
  const emojiSize = columns === 2 ? 46 : columns === 3 ? 36 : 28;
  const nameSize = columns === 2 ? 14 : columns === 3 ? 12 : 10;
  const hindiSize = columns === 2 ? 12 : columns === 3 ? 10 : 9;

  const initGame = useCallback((targetPairs = pairCount) => {
    if (previewTimerRef.current) clearTimeout(previewTimerRef.current);
    if (previewIntervalRef.current) clearInterval(previewIntervalRef.current);
    if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);

    // Pick targetPairs random animals from the 50 animals pool
    const shuffledAnimals = [...ANIMAL_PAIRS].sort(() => Math.random() - 0.5);
    const selected = shuffledAnimals.slice(0, targetPairs);
    const cardPool = [...selected, ...selected]
      .map((item, index) => ({
        uniqueId: `${item.id}-${index}-${Date.now()}-${Math.random()}`,
        ...item,
      }))
      .sort(() => Math.random() - 0.5);

    setCards(cardPool);
    setFlipped([]);
    setMatched([]);
    setMoves(0);
    setWon(false);
    setFeedback(null);
    setPhase('preview');

    const previewDuration = Math.min(5000, Math.max(2000, 1500 + targetPairs * 250));
    const initialSecs = Math.ceil(previewDuration / 1000);
    setPreviewSeconds(initialSecs);
    previewIntervalRef.current = setInterval(() => {
      setPreviewSeconds(prev => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    previewTimerRef.current = setTimeout(() => {
      if (previewIntervalRef.current) clearInterval(previewIntervalRef.current);
      setPhase('playing');
      setFeedback('start');
    }, previewDuration);

    const isHi = SoundHelper.getVoiceLanguage && SoundHelper.getVoiceLanguage().startsWith('hi');
    if (isHi) {
      SoundHelper.speak(`मेमोरी मैच लेवल ${targetPairs}! पहले सभी कार्ड देखें और याद करें!`, { language: 'hi-IN' });
    } else {
      SoundHelper.speak(`Level ${targetPairs}! Look and remember all cards first!`, { language: 'en-IN' });
    }
  }, [pairCount]);

  useEffect(() => {
    initGame(pairCount);
    return () => {
      if (previewTimerRef.current) clearTimeout(previewTimerRef.current);
      if (previewIntervalRef.current) clearInterval(previewIntervalRef.current);
      if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    };
  }, [pairCount, initGame]);

  const changePairCount = (newCount) => {
    if (newCount > unlockedLevel) {
      Vibration.vibrate(40);
      const isHi = SoundHelper.getVoiceLanguage && SoundHelper.getVoiceLanguage().startsWith('hi');
      if (isHi) {
        SoundHelper.speak(`लेवल ${newCount} अभी बंद है! पहले लेवल ${unlockedLevel} पूरा कीजिए!`, { language: 'hi-IN' });
      } else {
        SoundHelper.speak(`Level ${newCount} is locked! Complete Level ${unlockedLevel} first!`, { language: 'en-IN' });
      }
      return;
    }
    if (newCount === pairCount) {
      initGame(newCount);
    } else {
      setPairCount(newCount);
    }
  };

  const handleNextLevel = () => {
    if (pairCount < 10) {
      setPairCount(prev => prev + 1);
    } else {
      initGame(10);
    }
  };

  const handleCardPress = (index) => {
    if (phase !== 'playing' || flipped.length === 2) return;
    if (flipped.includes(index) || matched.includes(cards[index].id)) return;

    Vibration.vibrate(12);
    const newFlipped = [...flipped, index];
    setFlipped(newFlipped);

    if (newFlipped.length === 2) {
      setMoves(m => m + 1);
      const [firstIdx, secondIdx] = newFlipped;
      const card1 = cards[firstIdx];
      const card2 = cards[secondIdx];
      const isHi = SoundHelper.getVoiceLanguage && SoundHelper.getVoiceLanguage().startsWith('hi');

      if (card1.id === card2.id) {
        // MATCH!
        Vibration.vibrate([0, 20, 60, 20]);
        if (isHi) {
          SoundHelper.speak(`जोड़ी मिल गई! ${card1.hindi || card1.name}! ${card1.sound}`, { language: 'hi-IN' });
        } else {
          SoundHelper.speak(`Match! ${card1.name}! ${card1.sound}`, { language: 'en-IN' });
        }
        const nextMatched = [...matched, card1.id];
        setMatched(nextMatched);
        setFlipped([]);
        setFeedback('match');
        if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
        feedbackTimerRef.current = setTimeout(() => setFeedback(null), 1200);

        if (nextMatched.length === pairCount) {
          setWon(true);
          Vibration.vibrate([0, 30, 80, 40]);
          saveProgress(pairCount, 3);
          if (pairCount < 10) {
            if (isHi) {
              SoundHelper.speak(`शानदार! लेवल ${pairCount} पूरा हो गया! अगला लेवल खेलें!`, { language: 'hi-IN' });
            } else {
              SoundHelper.speak(`Awesome! Level ${pairCount} complete! Tap Next Level to play Level ${pairCount + 1}!`, { language: 'en-IN' });
            }
          } else {
            if (isHi) {
              SoundHelper.speak('ग्रैंड चैंपियन! आपने सभी 10 लेवल पूरे कर लिए! बहुत तेज़ याददाश्त!', { language: 'hi-IN' });
            } else {
              SoundHelper.speak('Grand Champion! You finished all 10 Levels! Fantastic memory!', { language: 'en-IN' });
            }
          }
        }
      } else {
        // No match - flip back
        if (isHi) {
          SoundHelper.speak('फिर कोशिश कीजिए!', { language: 'hi-IN' });
        } else {
          SoundHelper.speak('Try again!', { language: 'en-IN' });
        }
        setFeedback('mismatch');
        setTimeout(() => {
          setFlipped([]);
          setFeedback(null);
        }, 850);
      }
    }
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

      {/* Header */}
      <LinearGradient colors={['#A46EFF', '#8243F5', '#6D28D9']} style={[styles.header, { minHeight: headerMinHeight, paddingTop: headerPaddingTop, paddingBottom: headerPaddingBottom,}]}>
        <AnimatedPressable scaleTo={0.9} onPress={onBack} style={styles.backBtn} activeOpacity={0.8}>
          <MaterialIcons name="arrow-back" size={24} color="#6D28D9" />
        </AnimatedPressable>
        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle}>🧠 Memory Match</Text>
          <Text style={styles.headerSubtitle}>
            Level {pairCount} • {pairCount} {pairCount === 1 ? 'Pair' : 'Pairs'} ({pairCount * 2} Cards)
          </Text>
        </View>
        <View style={styles.scorePill}>
          <Text style={styles.scoreText}>Pairs: {matched.length}/{pairCount}</Text>
        </View>
      </LinearGradient>

      {/* Level / Pairs Selector (Horizontal Scroll 1 to 10) */}
      <View style={styles.modeTabsContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.modeTabsRow}
        >
          {LEVELS.map(mode => {
            const isActive = pairCount === mode.pairs;
            const isUnlocked = mode.level <= unlockedLevel;
            const stars = levelStars[mode.level] || 0;
            const isCompleted = stars > 0 || mode.level < unlockedLevel;
            return (
              <TouchableOpacity
                key={mode.level}
                style={[
                  styles.modeTab,
                  isCompleted && { borderColor: '#16A34A', borderWidth: 1.5 },
                  isActive && styles.modeTabActive,
                  !isUnlocked && { opacity: 0.6 },
                ]}
                onPress={() => changePairCount(mode.pairs)}
                activeOpacity={0.8}
              >
                <Text style={[styles.modeTabText, isActive && styles.modeTabTextActive]}>
                  {!isUnlocked ? '🔒 ' : isActive ? '⭐ ' : isCompleted ? '✅ ' : ''}{mode.label}{stars > 0 ? ` (${stars}★)` : ''}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Info Bar / Rich Status Banner */}
      <View
        style={[
          styles.infoBar,
          phase === 'preview' && { backgroundColor: '#FFFBEB', borderColor: '#FCD34D', borderWidth: 1.5 },
          feedback === 'match' && { backgroundColor: '#ECFDF5', borderColor: '#6EE7B7', borderWidth: 1.5 },
          feedback === 'mismatch' && { backgroundColor: '#FFF1F2', borderColor: '#FDA4AF', borderWidth: 1.5 },
        ]}
      >
        <Text
          style={[
            styles.promptText,
            phase === 'preview' && { color: '#B45309' },
            feedback === 'match' && { color: '#047857' },
            feedback === 'mismatch' && { color: '#BE123C' },
          ]}
        >
          {won
            ? (pairCount < 10 ? `🏆 Level ${pairCount} Complete! Tap Next Level 🌟` : '🏆 All 10 Levels Cleared! Champion! 🌟')
            : phase === 'preview'
              ? `👀 Memorize the Cards! Closing in ${previewSeconds}s...`
              : feedback === 'match'
                ? '🎉 Great Match! Keep going!'
                : feedback === 'mismatch'
                  ? '🙈 Oops, Not a Match! Try again!'
                  : feedback === 'start'
                    ? '🎯 Cards Closed — Start Matching!'
                    : `Level ${pairCount}: Tap cards to find twin pairs!`}
        </Text>
        <Text style={styles.movesText}>Moves: {moves} • Matching from 50 Animals</Text>
      </View>

      {/* Cards Grid */}
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.cardsGrid}>
          {cards.map((card, idx) => {
            const isFlipped = phase === 'preview' || flipped.includes(idx) || matched.includes(card.id);
            const isMatched = matched.includes(card.id);

            return (
              <TouchableOpacity
                key={card.uniqueId}
                style={[
                  styles.card,
                  { width: cardWidth, height: cardHeight },
                  phase === 'preview' && { borderColor: '#F59E0B', borderWidth: 2 },
                  isMatched && styles.matchedCard,
                ]}
                onPress={() => handleCardPress(idx)}
                disabled={phase !== 'playing'}
                activeOpacity={0.8}
              >
                {isFlipped ? (
                  <LinearGradient
                    colors={isMatched ? ['#A7F3D0', '#6EE7B7'] : ['#FFFFFF', '#F1F5F9']}
                    style={styles.cardFront}
                  >
                    <Text style={[styles.cardEmoji, { fontSize: emojiSize }]}>
                      {card.emoji}
                    </Text>
                    <Text style={[styles.cardName, { fontSize: nameSize }]} numberOfLines={1}>{card.name}</Text>
                    <Text style={[styles.cardHindi, { fontSize: hindiSize }]} numberOfLines={1}>{card.hindi}</Text>
                  </LinearGradient>
                ) : (
                  <LinearGradient colors={['#6366F1', '#4338CA']} style={styles.cardBack}>
                    <Text style={[styles.cardBackStar, { fontSize: columns === 2 ? 38 : columns === 3 ? 30 : 24 }]}>⭐</Text>
                    <Text style={[styles.cardBackPrompt, { fontSize: columns === 2 ? 13 : columns === 3 ? 11 : 9 }]}>TAP</Text>
                  </LinearGradient>
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Won Celebration Card */}
        {won && (
          <FadeSlideIn offsetY={16} initialScale={0.9} duration={300}>
<View style={styles.celebrationCard}>
            {/* CLOSE ICON IN TOP OF RIGHT */}
            <TouchableOpacity
              style={styles.celebrationCloseIconTopRight}
              onPress={() => setWon(false)}
              activeOpacity={0.8}
            >
              <MaterialIcons name="close" size={20} color="#64748B" />
            </TouchableOpacity>

            <Text style={styles.celebrationEmoji}>🎉 🏆 ⭐</Text>
            <Text style={styles.celebrationTitle}>Level {pairCount} Complete!</Text>
            <Text style={styles.celebrationSubtitle}>
              {pairCount < 10
                ? `शानदार! आपने लेवल ${pairCount} पूरा कर लिया! (${pairCount} Pairs Matched)`
                : 'शानदार! आपने सभी 10 लेवल्स पूरे कर लिए! आप मेमोरी चैंपियन हैं!'}
            </Text>
            <View style={styles.celebrationBadge}>
              <Text style={styles.celebrationBadgeText}>⭐ Completed in {moves} moves!</Text>
            </View>

            {/* Next Level Button (When pairCount < 10) */}
            {pairCount < 10 ? (
              <AnimatedPressable scaleTo={0.94}
                style={styles.nextLevelBtn}
                onPress={handleNextLevel}
                activeOpacity={0.8}
              >
                <LinearGradient colors={['#10B981', '#059669']} style={styles.nextLevelGradient}>
                  <Text style={styles.nextLevelBtnText}>Next Level ➡️ (Level {pairCount + 1})</Text>
                  <MaterialIcons name="arrow-forward" size={22} color="#FFFFFF" />
                </LinearGradient>
              </AnimatedPressable>
            ) : (
              <AnimatedPressable scaleTo={0.94}
                style={styles.nextLevelBtn}
                onPress={() => changePairCount(1)}
                activeOpacity={0.8}
              >
                <LinearGradient colors={['#F59E0B', '#D97706']} style={styles.nextLevelGradient}>
                  <Text style={styles.nextLevelBtnText}>Restart from Level 1 🌟</Text>
                  <MaterialIcons name="replay" size={22} color="#FFFFFF" />
                </LinearGradient>
              </AnimatedPressable>
            )}

            {/* Celebration Play Again & Exit Buttons */}
            <View style={styles.celebrationActionsRow}>
              <AnimatedPressable scaleTo={0.94}
                style={styles.celebrationActionBtn}
                onPress={() => initGame(pairCount)}
                activeOpacity={0.8}
              >
                <LinearGradient colors={['#6366F1', '#4F46E5']} style={styles.celebrationActionGradient}>
                  <MaterialIcons name="replay" size={20} color="#FFFFFF" />
                  <Text style={styles.celebrationActionText}>Play Again</Text>
                </LinearGradient>
              </AnimatedPressable>

              <AnimatedPressable scaleTo={0.94}
                style={styles.celebrationActionBtn}
                onPress={onBack}
                activeOpacity={0.8}
              >
                <LinearGradient colors={['#EF4444', '#DC2626']} style={styles.celebrationActionGradient}>
                  <MaterialIcons name="exit-to-app" size={20} color="#FFFFFF" />
                  <Text style={styles.celebrationActionText}>Exit Game</Text>
                </LinearGradient>
              </AnimatedPressable>
            </View>
          </View>
</FadeSlideIn>
        )}

        {/* Bottom Actions Row (while playing) */}
        {!won && (
          <View style={styles.bottomBar}>
            <AnimatedPressable scaleTo={0.94} style={styles.actionBtn} onPress={() => initGame(pairCount)} activeOpacity={0.8}>
              <LinearGradient colors={['#6366F1', '#4F46E5']} style={styles.actionGradient}>
                <MaterialIcons name="refresh" size={22} color="#FFFFFF" />
                <Text style={styles.actionBtnText}>Restart Level</Text>
              </LinearGradient>
            </AnimatedPressable>
            <AnimatedPressable scaleTo={0.94} style={styles.actionBtn} onPress={onBack} activeOpacity={0.8}>
              <LinearGradient colors={['#EF4444', '#DC2626']} style={styles.actionGradient}>
                <MaterialIcons name="exit-to-app" size={22} color="#FFFFFF" />
                <Text style={styles.actionBtnText}>Exit Game</Text>
              </LinearGradient>
            </AnimatedPressable>
          </View>
        )}
      </ScrollView>
      <CelebrationConfetti active={won} />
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
  headerTitleWrap: { flex: 1, marginLeft: 14 },
  headerTitle: { fontSize: 19, fontWeight: '900', color: '#FFFFFF', letterSpacing: 0.2 },
  headerSubtitle: { fontSize: 12.5, color: 'rgba(255, 255, 255, 0.92)', fontWeight: '700', marginTop: 1 },
  scorePill: {
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.42)',
  },
  scoreText: { color: '#FFFFFF', fontWeight: '900', fontSize: 13 },
  modeTabsContainer: {
    marginTop: 10,
    marginBottom: 4,
  },
  modeTabsRow: {
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modeTab: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#C7D2FE',
    elevation: 2,
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  modeTabActive: {
    backgroundColor: '#4F46E5',
    borderColor: '#3730A3',
  },
  modeTabText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#4F46E5',
  },
  modeTabTextActive: {
    color: '#FFFFFF',
  },
  infoBar: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 6,
    alignItems: 'center',
  },
  promptText: { fontSize: 16, fontWeight: '900', color: '#3730A3', textAlign: 'center' },
  movesText: { fontSize: 12, color: '#6366F1', fontWeight: '700', marginTop: 3 },
  scrollContent: {
    paddingHorizontal: 12,
    paddingBottom: 32,
    alignItems: 'center',
  },
  cardsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10,
    marginTop: 6,
    marginBottom: 16,
  },
  card: {
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 5,
  },
  matchedCard: {
    transform: [{ scale: 0.95 }],
    borderWidth: 2,
    borderColor: '#10B981',
    borderRadius: 16,
  },
  cardFront: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    padding: 4,
  },
  cardEmoji: {},
  cardName: { fontWeight: '800', color: '#1E293B', marginTop: 2 },
  cardHindi: { fontWeight: '700', color: '#64748B' },
  cardBack: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 16,
  },
  cardBackStar: {},
  cardBackPrompt: { fontWeight: '900', color: 'rgba(255,255,255,0.85)', marginTop: 2 },
  celebrationCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 18,
    alignItems: 'center',
    marginVertical: 12,
    width: '100%',
    maxWidth: 340,
    elevation: 5,
    borderWidth: 2,
    borderColor: '#86EFAC',
    position: 'relative',
  },
  celebrationCloseIconTopRight: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  celebrationEmoji: { fontSize: 32, marginBottom: 4 },
  celebrationTitle: { fontSize: 20, fontWeight: '900', color: '#15803D' },
  celebrationSubtitle: { fontSize: 13, color: '#4B5563', fontWeight: '600', marginTop: 4, textAlign: 'center' },
  celebrationBadge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 12,
    marginTop: 8,
  },
  celebrationBadgeText: { fontSize: 13, fontWeight: '900', color: '#166534' },
  nextLevelBtn: {
    width: '100%',
    borderRadius: 18,
    overflow: 'hidden',
    marginTop: 14,
    elevation: 4,
  },
  nextLevelGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 13,
    paddingHorizontal: 16,
    gap: 8,
  },
  nextLevelBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  celebrationActionsRow: {
    flexDirection: 'row',
    width: '100%',
    marginTop: 10,
    gap: 8,
  },
  celebrationActionBtn: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 3,
  },
  celebrationActionGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 11,
    paddingHorizontal: 8,
    gap: 6,
  },
  celebrationActionText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  bottomBar: {
    flexDirection: 'row',
    width: '100%',
    maxWidth: 360,
    marginTop: 8,
    gap: 10,
  },
  actionBtn: {
    flex: 1,
    borderRadius: 20,
    overflow: 'hidden',
    elevation: 4,
  },
  actionGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    gap: 6,
  },
  actionBtnText: { color: '#FFFFFF', fontWeight: '900', fontSize: 14 },
});
