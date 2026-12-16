// src/screens/common/RhymesLearningScreen.jsx
import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Vibration,
  Modal,
  useWindowDimensions,
  Platform,
  Image,
  TextInput,
  StatusBar,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import SoundHelper from '../../utils/SoundHelper';
import classProgressService from '../../services/classProgressService';
import { useScreenInsets } from '../../hooks/useScreenInsets';
import { FadeSlideIn, AnimatedPressable } from '../../components/AnimatedUI';

const rhymesHeroImg = require('../../assets/images/classes/rhymes.png');
const MONKEY_MASCOT = require('../../assets/redesign/hero_class1_monkey.png');

// ============================================================
// 16 CLASSIC LKG RHYMES WITH LYRICS, ACTIONS, HINDI TITLES & THEMES
// ============================================================
const RHYMES_DATA = [
  {
    id: 1,
    title: 'Twinkle Twinkle Little Star',
    hindiTitle: 'ट्विंकल ट्विंकल लिटिल स्टार',
    emoji: '⭐',
    secondaryEmoji: '✨',
    category: 'Magical',
    gradient: ['#F59E0B', '#D97706'],
    bgLight: '#FFFBEB',
    accent: '#B45309',
    lyrics: [
      'Twinkle, twinkle, little star,',
      'How I wonder what you are!',
      'Up above the world so high,',
      'Like a diamond in the sky.',
      'Twinkle, twinkle, little star,',
      'How I wonder what you are!',
    ],
    actions: [
      'Twinkle fingers high in the air ✨',
      'Look up with big wonder eyes 👀',
      'Point high up to the blue sky 👆',
      'Make a diamond shape with hands 💎',
      'Twinkle fingers gently again ✨',
      'Smile and point to self happily 😊',
    ],
    duration: 50,
  },
  {
    id: 2,
    title: 'Baa Baa Black Sheep',
    hindiTitle: 'बाबा ब्लैक शीप',
    emoji: '🐑',
    secondaryEmoji: '🧶',
    category: 'Magical',
    gradient: ['#6366F1', '#4F46E5'],
    bgLight: '#EEF2FF',
    accent: '#4338CA',
    lyrics: [
      'Baa, baa, black sheep,',
      'Have you any wool?',
      'Yes sir, yes sir,',
      'Three bags full.',
      'One for the master,',
      'And one for the dame,',
      'And one for the little boy',
      'Who lives down the lane.',
    ],
    actions: [
      'Make cute sheep sound "Baa Baa" 🐑',
      'Ask gesture with open palms ❓',
      'Nod head happily "Yes Yes" 👦',
      'Show 3 fingers proudly 🖐️',
      'Point to the noble master 🎩',
      'Bow to the lovely dame 👗',
      'Point to the little boy 🧒',
      'Point down the green lane 🏡',
    ],
    duration: 45,
  },
  {
    id: 3,
    title: 'Humpty Dumpty',
    hindiTitle: 'हम्प्टी डम्प्टी',
    emoji: '🥚',
    secondaryEmoji: '🧱',
    category: 'Magical',
    gradient: ['#EC4899', '#DB2777'],
    bgLight: '#FDF2F8',
    accent: '#BE185D',
    lyrics: [
      'Humpty Dumpty sat on a wall,',
      'Humpty Dumpty had a great fall.',
      "All the king's horses,",
      "And all the king's men,",
      "Couldn't put Humpty",
      'Together again!',
    ],
    actions: [
      'Sit comfortably on a pretend wall 🧱',
      'Fall down gently with hands 💥',
      'Gallop like a royal horse 🐴',
      'March like strong brave soldiers 💂',
      'Shake head sideways "No No" ❌',
      'Open arms with a cute shrug 🤷',
    ],
    duration: 40,
  },
  {
    id: 4,
    title: 'Jack and Jill',
    hindiTitle: 'जैक एंड जिल',
    emoji: '🏔️',
    secondaryEmoji: '🪣',
    category: 'Magical',
    gradient: ['#06B6D4', '#0891B2'],
    bgLight: '#ECFEFF',
    accent: '#0E7490',
    lyrics: [
      'Jack and Jill went up the hill,',
      'To fetch a pail of water.',
      'Jack fell down and broke his crown,',
      'And Jill came tumbling after.',
    ],
    actions: [
      'March upward like climbing a hill 🏔️',
      'Hold a heavy bucket of water 🪣',
      'Pretend to tumble down gently 🤸',
      'Roll hands tumbling after 🌀',
    ],
    duration: 35,
  },
  {
    id: 5,
    title: 'The Wheels on the Bus',
    hindiTitle: 'पहिए घूमें गोल-गोल',
    emoji: '🚌',
    secondaryEmoji: '🔄',
    category: 'Action',
    gradient: ['#10B981', '#059669'],
    bgLight: '#ECFDF5',
    accent: '#047857',
    lyrics: [
      'The wheels on the bus go round and round,',
      'Round and round, round and round.',
      'The wipers on the bus go swish, swish, swish,',
      'The horn on the bus goes beep, beep, beep,',
      'All through the town!',
    ],
    actions: [
      'Roll hands round and round fast 🔄',
      'Keep rolling round and round! 🚌',
      'Move hands like wipers swish swish 🌧️',
      'Beep the horn on nose beep beep 📢',
      'Wave hands to the happy town 👋',
    ],
    duration: 55,
  },
  {
    id: 6,
    title: 'If You Are Happy and You Know It',
    hindiTitle: 'अगर आप खुश हैं तो ताली बजाएं',
    emoji: '😊',
    secondaryEmoji: '👏',
    category: 'Action',
    gradient: ['#F97316', '#EA580C'],
    bgLight: '#FFF7ED',
    accent: '#C2410C',
    lyrics: [
      "If you're happy and you know it, clap your hands!",
      "If you're happy and you know it, clap your hands!",
      "If you're happy and you know it, and you really want to show it,",
      "If you're happy and you know it, clap your hands!",
    ],
    actions: [
      'Clap hands twice loudly 👏 👏',
      'Clap hands twice again 👏 👏',
      'Big bright smile with hands on chest 💖',
      'Jump and clap happily together! 🎉',
    ],
    duration: 50,
  },
  {
    id: 7,
    title: 'Row Row Row Your Boat',
    hindiTitle: 'नाव चलाओ धीरे-धीरे',
    emoji: '🚣',
    secondaryEmoji: '🌊',
    category: 'Action',
    gradient: ['#3B82F6', '#2563EB'],
    bgLight: '#EFF6FF',
    accent: '#1D4ED8',
    lyrics: [
      'Row, row, row your boat,',
      'Gently down the stream,',
      'Merrily, merrily, merrily, merrily,',
      'Life is but a dream!',
    ],
    actions: [
      'Pull oars like rowing a wooden boat 🛶',
      'Wave arms like a gentle flowing river 🌊',
      'Laugh and clap merrily 😄',
      'Rest head on hands dreamily 😴',
    ],
    duration: 40,
  },
  {
    id: 8,
    title: 'Johny Johny Yes Papa',
    hindiTitle: 'जॉनी जॉनी यस पापा',
    emoji: '👶',
    secondaryEmoji: '🍬',
    category: 'Action',
    gradient: ['#EF4444', '#DC2626'],
    bgLight: '#FEF2F2',
    accent: '#B91C1C',
    lyrics: [
      'Johny, Johny!',
      'Yes, Papa?',
      'Eating sugar?',
      'No, Papa!',
      'Telling lies?',
      'No, Papa!',
      'Open your mouth!',
      'Ha! Ha! Ha!',
    ],
    actions: [
      'Call out with hand to mouth 🗣️',
      'Look innocent "Yes Papa" 👦',
      'Pretend to eat sweet sugar 🍬',
      'Shake head sideways "No Papa" ❌',
      'Look surprised with big eyes 👀',
      'Shake head again 🙅',
      'Point to open mouth 😮',
      'Laugh out loud clapping hands! 😆',
    ],
    duration: 45,
  },
  {
    id: 9,
    title: 'Incy Wincy Spider',
    hindiTitle: 'नन्ही मकड़ी',
    emoji: '🕷️',
    secondaryEmoji: '🕸️',
    category: 'Magical',
    gradient: ['#8B5CF6', '#7C3AED'],
    bgLight: '#F5F3FF',
    accent: '#6D28D9',
    lyrics: [
      'Incy Wincy spider climbed up the water spout.',
      'Down came the rain and washed the spider out.',
      'Out came the sun and dried up all the rain,',
      'And Incy Wincy spider climbed up the spout again!',
    ],
    actions: [
      'Fingers crawl upward like a tiny spider 🕷️',
      'Wiggle fingers down like heavy rain 🌧️',
      'Make a big round circle for the sun ☀️',
      'Fingers crawl up happily again! 🕸️',
    ],
    duration: 40,
  },
  {
    id: 10,
    title: 'Hickory Dickory Dock',
    hindiTitle: 'टिक-टिक घड़ी',
    emoji: '⏰',
    secondaryEmoji: '🐭',
    category: 'Action',
    gradient: ['#14B8A6', '#0D9488'],
    bgLight: '#F0FDFA',
    accent: '#0F766E',
    lyrics: [
      'Hickory dickory dock,',
      'The mouse ran up the clock.',
      'The clock struck one, the mouse ran down,',
      'Hickory dickory dock!',
    ],
    actions: [
      'Swing arms like a grandfather clock 🕰️',
      'Fingers scamper up like a tiny mouse 🐭',
      'Clap hands loudly on "One!" 🔔',
      'Fingers scamper down fast! 💨',
    ],
    duration: 35,
  },
  {
    id: 11,
    title: 'Ringa Ringa Roses',
    hindiTitle: 'रिंगा-रिंगा रोज़ेज़',
    emoji: '🌸',
    secondaryEmoji: '💐',
    category: 'Action',
    gradient: ['#F43F5E', '#E11D48'],
    bgLight: '#FFF1F2',
    accent: '#BE123C',
    lyrics: [
      'Ringa, ringa, roses,',
      'A pocket full of posies.',
      'A-tishoo! A-tishoo!',
      'We all fall down!',
    ],
    actions: [
      'Hold imaginary hands and circle around 💃',
      'Point to cute pocket of fresh flowers 💐',
      'Pretend to sneeze cute "A-tishoo!" 🤧',
      'Gently sit or fall down laughing! 🤸',
    ],
    duration: 35,
  },
  {
    id: 12,
    title: 'Old MacDonald Had a Farm',
    hindiTitle: 'ओल्ड मैकडोनाल्ड का फार्म',
    emoji: '🚜',
    secondaryEmoji: '🐮',
    category: 'Magical',
    gradient: ['#84CC16', '#65A30D'],
    bgLight: '#F7FEE7',
    accent: '#4D7C0F',
    lyrics: [
      'Old MacDonald had a farm, E-I-E-I-O!',
      'And on his farm he had a cow, E-I-E-I-O!',
      'With a moo moo here and a moo moo there,',
      'Here a moo, there a moo, everywhere a moo moo!',
      'Old MacDonald had a farm, E-I-E-I-O!',
    ],
    actions: [
      'Steer an imaginary tractor wheel 🚜',
      'Pretend to have cow horns on head 🐮',
      'Moo to the left and moo to the right 🌾',
      'Jump and dance happily! 🎉',
      'Wave farmer hat high 👋',
    ],
    duration: 55,
  },
  {
    id: 13,
    title: 'London Bridge is Falling Down',
    hindiTitle: 'लंदन ब्रिज गिर रहा है',
    emoji: '🌉',
    secondaryEmoji: '🏰',
    category: 'Action',
    gradient: ['#0284C7', '#0369A1'],
    bgLight: '#F0F9FF',
    accent: '#075985',
    lyrics: [
      'London Bridge is falling down,',
      'Falling down, falling down.',
      'London Bridge is falling down,',
      'My fair lady!',
    ],
    actions: [
      'Hold hands high to make a bridge arch 🌉',
      'Lower hands down gently ⬇️',
      'Hold bridge arch again 🌉',
      'Bow like a lovely gentle princess 👑',
    ],
    duration: 35,
  },
  {
    id: 14,
    title: 'One Two Buckle My Shoe',
    hindiTitle: 'एक दो जूते का फीता बांधो',
    emoji: '👟',
    secondaryEmoji: '🚪',
    category: 'Action',
    gradient: ['#D946EF', '#C026D3'],
    bgLight: '#FDF4FF',
    accent: '#A21CAF',
    lyrics: [
      'One, two, buckle my shoe;',
      'Three, four, knock at the door;',
      'Five, six, pick up sticks;',
      'Seven, eight, lay them straight;',
      'Nine, ten, a big fat hen!',
    ],
    actions: [
      'Count 1, 2 and touch your shoes 👟',
      'Count 3, 4 and knock on pretend door ✊',
      'Count 5, 6 and pretend to pick up sticks 🪵',
      'Count 7, 8 and lay sticks straight in a row 📏',
      'Count 9, 10 and flap arms like a big hen! 🐔',
    ],
    duration: 45,
  },
  {
    id: 15,
    title: 'Five Little Monkeys',
    hindiTitle: 'पांच नन्हे बंदर बिस्तर पर कूदे',
    emoji: '🐒',
    secondaryEmoji: '🛏️',
    category: 'Action',
    gradient: ['#F59E0B', '#EA580C'],
    bgLight: '#FFFBEB',
    accent: '#C2410C',
    lyrics: [
      'Five little monkeys jumping on the bed,',
      'One fell off and bumped his head!',
      'Mama called the doctor and the doctor said,',
      '"No more monkeys jumping on the bed!"',
    ],
    actions: [
      'Hold up 5 fingers and jump like monkeys 🐒',
      'Hold head and make an "Ouch!" face 🤕',
      'Pretend to hold a phone like Mama 📱',
      'Wag index finger strictly "No more jumping!" ☝️',
    ],
    duration: 45,
  },
  {
    id: 16,
    title: 'Rain Rain Go Away',
    hindiTitle: 'बारिश बारिश दूर जाओ',
    emoji: '🌧️',
    secondaryEmoji: '🌈',
    category: 'Magical',
    gradient: ['#06B6D4', '#3B82F6'],
    bgLight: '#F0FDFA',
    accent: '#1D4ED8',
    lyrics: [
      'Rain, rain, go away,',
      'Come again another day.',
      'Little Johnny wants to play,',
      'Rain, rain, go away!',
    ],
    actions: [
      'Wiggle fingers down like falling rain 🌧️',
      'Wave hands gently shooing the clouds 👋',
      'Point to yourself wanting to play outside 🏃',
      'Draw a big colorful rainbow in the air! 🌈',
    ],
    duration: 40,
  },
];

// ============================================================
// CUTE RHYME CARD COMPONENT
// ============================================================
const RhymeCard = React.memo(({ rhyme, isFav, onOpen, onToggleFav, isTablet }) => (
  <View style={[styles.cardWrapper, isTablet && styles.cardWrapperTablet]}>
    <TouchableOpacity
      style={[styles.cardContainer, { borderColor: rhyme.gradient[0] }]}
      activeOpacity={0.88}
      onPress={() => onOpen(rhyme)}
    >
      <LinearGradient
        colors={['#FFFFFF', rhyme.bgLight]}
        style={styles.cardInner}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        {/* Top Accent Strip */}
        <LinearGradient
          colors={rhyme.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.cardTopStrip}
        />

        {/* Top Badges Row */}
        <View style={styles.cardTopBar}>
          <View style={[styles.cardCategoryPill, { backgroundColor: rhyme.gradient[0] }]}>
            <Text style={styles.cardCategoryPillText}>
              {rhyme.category === 'Magical' ? '✨ Magical' : '💃 Action'}
            </Text>
          </View>

          <View style={styles.cardTopRightActions}>
            <View style={styles.cardDurationBadge}>
              <Icon name="time-outline" size={12} color="#64748B" />
              <Text style={styles.cardDurationText}>{rhyme.duration}s</Text>
            </View>

            <TouchableOpacity
              onPress={() => onToggleFav(rhyme.id)}
              style={[styles.cardFavBtn, isFav && styles.cardFavBtnActive]}
              activeOpacity={0.7}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Icon
                name={isFav ? 'heart' : 'heart-outline'}
                size={18}
                color={isFav ? '#EF4444' : '#94A3B8'}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Center Content Row */}
        <View style={styles.cardMainRow}>
          {/* Big Glowing Emoji Avatar with Double Ring */}
          <View style={[styles.cardEmojiRing, { borderColor: rhyme.gradient[0] }]}>
            <LinearGradient
              colors={[rhyme.bgLight, '#FFFFFF']}
              style={styles.cardEmojiCircle}
            >
              <Text style={styles.cardEmojiText}>{rhyme.emoji}</Text>
              <View style={[styles.cardMiniBadge, { backgroundColor: rhyme.gradient[0] }]}>
                <Text style={styles.cardMiniBadgeText}>{rhyme.secondaryEmoji}</Text>
              </View>
            </LinearGradient>
          </View>

          {/* Titles & Snippet */}
          <View style={styles.cardInfoCenter}>
            <Text style={styles.cardTitleText} numberOfLines={1}>
              {rhyme.title}
            </Text>
            <Text style={[styles.cardHindiTitleText, { color: rhyme.accent }]} numberOfLines={1}>
              {rhyme.hindiTitle}
            </Text>

            {rhyme.actions && rhyme.actions[0] && (
              <View style={[styles.cardActionBubble, { borderColor: rhyme.gradient[0] + '40' }]}>
                <Text style={styles.cardActionBubbleText} numberOfLines={1}>
                  🎭 {rhyme.actions[0]}
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Bottom Play Action Bar */}
        <View style={styles.cardBottomBar}>
          <View style={styles.linesCountPill}>
            <View style={[styles.linesDot, { backgroundColor: rhyme.gradient[0] }]} />
            <Text style={[styles.linesCountText, { color: rhyme.accent }]}>
              {rhyme.lyrics.length} Verses
            </Text>
          </View>

          <LinearGradient
            colors={rhyme.gradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.cardPlayButton}
          >
            <Icon name="play-circle" size={16} color="#FFFFFF" style={styles.cardPlayIconMargin} />
            <Text style={styles.cardPlayButtonText}>Sing Along 🎤</Text>
          </LinearGradient>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  </View>
));

// ============================================================
// MAIN COMPONENT
// ============================================================
export default function RhymesLearningScreen({ navigation, level = 'LKG' }) {
  const levelLabel = level || 'LKG';
  const levelKey = levelLabel.toLowerCase();
  const { width } = useWindowDimensions();
  const { statusBarHeight, bottom: bottomInset = 0, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const scale = Math.min(Math.max(width / 375, 0.85), 1.25);
  const horizontalPadding = Math.round(16 * scale);
  const isTablet = width >= 768;

  const [activeFilter, setActiveFilter] = useState('all'); // 'all' | 'magical' | 'action' | 'favorites'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRhymeIndex, setSelectedRhymeIndex] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentLine, setCurrentLine] = useState(0);
  const [modalVisible, setModalVisible] = useState(false);
  const [guideModalVisible, setGuideModalVisible] = useState(false);
  const [favoriteRhymes, setFavoriteRhymes] = useState([1, 5, 12]);

  const lineIntervalRef = useRef(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Gentle breathing animation for musical mascot
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.06,
          duration: 1600,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1600,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [pulseAnim]);

  // Sound cleanup
  const stopAllAudio = useCallback(() => {
    SoundHelper.stop();
    if (lineIntervalRef.current) {
      clearInterval(lineIntervalRef.current);
      lineIntervalRef.current = null;
    }
    setIsPlaying(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      return () => {
        stopAllAudio();
      };
    }, [stopAllAudio])
  );

  useEffect(() => {
    const unsub = navigation?.addListener?.('blur', () => {
      stopAllAudio();
    });
    return () => {
      unsub && unsub();
      stopAllAudio();
    };
  }, [navigation, stopAllAudio]);

  const toggleFavorite = useCallback((rhymeId) => {
    Vibration.vibrate(15);
    SoundHelper.playPopSound();
    setFavoriteRhymes((prev) =>
      prev.includes(rhymeId) ? prev.filter((id) => id !== rhymeId) : [...prev, rhymeId]
    );
  }, []);

  const openRhymeReader = useCallback(
    (rhyme) => {
      stopAllAudio();
      Vibration.vibrate(12);
      SoundHelper.playPopSound();
      const idx = RHYMES_DATA.findIndex((r) => r.id === rhyme.id);
      setSelectedRhymeIndex(idx >= 0 ? idx : 0);
      setCurrentLine(0);
      setModalVisible(true);
      SoundHelper.speak(`Let us sing along: ${rhyme.title}!`);
      const rhymeTopicId = rhyme?.id || rhyme?.title;
      if (rhymeTopicId) {
        classProgressService
          .completeTopic(levelKey, 'rhymes', String(rhymeTopicId))
          .catch(() => {});
      }
    },
    [stopAllAudio, levelKey]
  );

  const closeRhymeReader = useCallback(() => {
    stopAllAudio();
    SoundHelper.playPopSound();
    setModalVisible(false);
    setSelectedRhymeIndex(null);
  }, [stopAllAudio]);

  const selectedRhyme = useMemo(() => {
    if (selectedRhymeIndex === null || selectedRhymeIndex < 0) return null;
    return RHYMES_DATA[selectedRhymeIndex] || null;
  }, [selectedRhymeIndex]);

  // Navigate next / previous rhyme inside the reader modal
  const handleNextRhyme = useCallback(() => {
    if (selectedRhymeIndex === null) return;
    stopAllAudio();
    Vibration.vibrate(10);
    SoundHelper.playPopSound();
    const nextIdx = (selectedRhymeIndex + 1) % RHYMES_DATA.length;
    setSelectedRhymeIndex(nextIdx);
    setCurrentLine(0);
    SoundHelper.speak(`Next song: ${RHYMES_DATA[nextIdx].title}!`);
  }, [selectedRhymeIndex, stopAllAudio]);

  const handlePrevRhyme = useCallback(() => {
    if (selectedRhymeIndex === null) return;
    stopAllAudio();
    Vibration.vibrate(10);
    SoundHelper.playPopSound();
    const prevIdx = (selectedRhymeIndex - 1 + RHYMES_DATA.length) % RHYMES_DATA.length;
    setSelectedRhymeIndex(prevIdx);
    setCurrentLine(0);
    SoundHelper.speak(`Previous song: ${RHYMES_DATA[prevIdx].title}!`);
  }, [selectedRhymeIndex, stopAllAudio]);

  // Read / Sing-Along Line by Line with smooth pacing & encouragement
  const playRhymeVoice = useCallback(
    (rhyme) => {
      if (isPlaying) {
        stopAllAudio();
        SoundHelper.playPopSound();
        return;
      }

      setIsPlaying(true);
      setCurrentLine(0);
      SoundHelper.playPopSound();
      SoundHelper.speak(rhyme.lyrics[0]);

      let idx = 0;
      lineIntervalRef.current = setInterval(() => {
        idx += 1;
        if (idx < rhyme.lyrics.length) {
          setCurrentLine(idx);
          SoundHelper.speak(rhyme.lyrics[idx]);
        } else {
          stopAllAudio();
          setCurrentLine(0);
          SoundHelper.speak('Super singing! You are a superstar singer! ⭐');
        }
      }, 3800);
    },
    [isPlaying, stopAllAudio]
  );

  const handleLineTap = useCallback((line, index) => {
    Vibration.vibrate(10);
    SoundHelper.playPopSound();
    setCurrentLine(index);
    SoundHelper.speak(line);
  }, []);

  // Pick a random surprise rhyme
  const handleSurpriseMe = useCallback(() => {
    Vibration.vibrate(15);
    SoundHelper.playPopSound();
    const randomIdx = Math.floor(Math.random() * RHYMES_DATA.length);
    openRhymeReader(RHYMES_DATA[randomIdx]);
  }, [openRhymeReader]);

  // Filtered & Searched Rhymes
  const displayedRhymes = useMemo(() => {
    let list = RHYMES_DATA;

    if (activeFilter === 'magical') {
      list = list.filter((r) => r.category === 'Magical');
    } else if (activeFilter === 'action') {
      list = list.filter((r) => r.category === 'Action');
    } else if (activeFilter === 'favorites') {
      list = list.filter((r) => favoriteRhymes.includes(r.id));
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          r.hindiTitle.toLowerCase().includes(q) ||
          r.category.toLowerCase().includes(q)
      );
    }

    return list;
  }, [activeFilter, favoriteRhymes, searchQuery]);

  const filterTabs = [
    { key: 'all', label: 'All Songs', icon: 'musical-notes', count: RHYMES_DATA.length },
    { key: 'magical', label: 'Sweet & Magic', icon: 'sparkles', count: RHYMES_DATA.filter((r) => r.category === 'Magical').length },
    { key: 'action', label: 'Action & Dance', icon: 'body', count: RHYMES_DATA.filter((r) => r.category === 'Action').length },
    { key: 'favorites', label: 'Favorites', icon: 'heart', count: favoriteRhymes.length },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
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
      {/* Top Header (Animals/Shapes Nursery Master Style) */}
      <FadeSlideIn duration={170} offsetY={-6}>
        <LinearGradient
          colors={['#A46EFF', '#8243F5', '#6D28D9']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[
            styles.header,
            {
              minHeight: headerMinHeight,
              paddingHorizontal: horizontalPadding,
              paddingTop: headerPaddingTop,
              paddingBottom: headerPaddingBottom,
            },
          ]}
        >
          {/* Top navigation & action bar */}
          <View style={styles.headerTopBar}>
            <AnimatedPressable
              onPress={() => {
                stopAllAudio();
                SoundHelper.playPopSound();
                navigation.goBack();
              }}
              style={[
                styles.headerBackBtn,
                {
                  width: Math.round(40 * scale),
                  height: Math.round(40 * scale),
                  borderRadius: Math.round(20 * scale),
                },
              ]}
              activeOpacity={0.8}
            >
              <Icon name="arrow-back" size={Math.round(22 * scale)} color="#6D28D9" />
            </AnimatedPressable>

            <View style={styles.headerRightActions}>
              <AnimatedPressable
                onPress={handleSurpriseMe}
                style={styles.headerActionPill}
                activeOpacity={0.8}
                accessibilityLabel="Play surprise rhyme"
              >
                <Text style={{ fontSize: Math.round(12 * scale) }}>🎲</Text>
                <Text style={[styles.headerActionPillText, { fontSize: Math.round(11 * scale) }]}>
                  Surprise
                </Text>
              </AnimatedPressable>

              <AnimatedPressable
                onPress={() => {
                  Vibration.vibrate(10);
                  SoundHelper.playPopSound();
                  setGuideModalVisible(true);
                  SoundHelper.speak('Welcome to Rhyme Time! Sing along, clap hands and enjoy!');
                }}
                style={styles.headerActionPill}
                activeOpacity={0.8}
                accessibilityLabel="Rhyme guide"
              >
                <Icon name="sparkles" size={Math.round(14 * scale)} color="#FEF08A" />
                <Text style={[styles.headerActionPillText, { fontSize: Math.round(11 * scale) }]}>
                  Guide
                </Text>
              </AnimatedPressable>
            </View>
          </View>

          {/* Title & subtitle */}
          <View style={styles.headerTitleSection}>
            <View style={styles.headerTitleRow}>
              <Text
                style={[styles.headerTitle, { fontSize: Math.round(19.5 * scale) }]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.75}
              >
                {`🎶 ${levelLabel} Rhymes`}
              </Text>
              <View style={styles.headerLevelPill}>
                <Text style={styles.headerLevelPillText}>{(levelLabel || 'NURSERY').toUpperCase()}</Text>
              </View>
            </View>
            <Text
              style={[styles.headerSub, { fontSize: Math.round(12.5 * scale) }]}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              Sing, Clap, Dance & Learn Along!
            </Text>
          </View>

          {/* Header Stats Strip */}
          <View style={styles.headerStatsRow}>
            <View style={styles.headerStatItem}>
              <Text style={styles.headerStatIcon}>🎵</Text>
              <Text style={styles.headerStatText}>{RHYMES_DATA.length} Rhymes</Text>
            </View>
            <View style={styles.headerStatDivider} />
            <View style={styles.headerStatItem}>
              <Text style={styles.headerStatIcon}>❤️</Text>
              <Text style={styles.headerStatText}>{favoriteRhymes.length} Favorites</Text>
            </View>
            <View style={styles.headerStatDivider} />
            <View style={styles.headerStatItem}>
              <Text style={styles.headerStatIcon}>🎤</Text>
              <Text style={styles.headerStatText}>Karaoke Ready</Text>
            </View>
          </View>
        </LinearGradient>
      </FadeSlideIn>

      {/* Main Scrollable Content */}
      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max(bottomInset + 24, 40) }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        removeClippedSubviews={false}
      >
        {/* Welcome Music Hero Stage Banner with Rhymes Art Illustration */}
        <LinearGradient
          colors={['#7C3AED', '#EC4899', '#F43F5E']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.welcomeBanner}
        >
          {/* Decorative Sparkles & Note Icons in background */}
          <Text style={styles.bgDecoNote1}>🎵</Text>
          <Text style={styles.bgDecoNote2}>✨</Text>
          <Text style={styles.bgDecoNote3}>⭐</Text>

          <View style={styles.bannerRow}>
            <View style={styles.bannerTextCol}>
              <View style={styles.bannerBadgePill}>
                <Text style={styles.bannerBadge}>✨ Nursery Rhyme Wonderland ✨</Text>
              </View>
              <Text style={styles.bannerTitle}>Sing Along Fun! 🎤</Text>
              <Text style={styles.bannerSub}>गीत गाओ, ताली बजाओ और नाचो! 🌈</Text>

              {/* Banner Action Buttons */}
              <View style={styles.bannerActionsRow}>
                <TouchableOpacity
                  style={styles.bannerSurpriseBtn}
                  onPress={handleSurpriseMe}
                  activeOpacity={0.8}
                >
                  <Text style={styles.bannerSurpriseBtnText}>🎲 Surprise Song!</Text>
                </TouchableOpacity>

                <View style={styles.bannerTotalCountPill}>
                  <Text style={styles.bannerTotalCountText}>🎵 {RHYMES_DATA.length} Songs</Text>
                </View>
              </View>
            </View>

            {/* Cute High-Res Rhymes Mascot Art */}
            <Animated.View style={[styles.bannerArtBox, { transform: [{ scale: pulseAnim }] }]}>
              <Image
                source={rhymesHeroImg}
                style={styles.bannerHeroImage}
                resizeMode="contain"
              />
            </Animated.View>
          </View>
        </LinearGradient>

        {/* Cute Search Bar */}
        <View style={styles.searchBarContainer}>
          <Icon name="search" size={20} color="#94A3B8" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search rhyme (e.g. Star, Sheep, Bus...)"
            placeholderTextColor="#94A3B8"
            value={searchQuery}
            onChangeText={setSearchQuery}
            clearButtonMode="while-editing"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity
              onPress={() => {
                SoundHelper.playPopSound();
                setSearchQuery('');
              }}
              style={styles.searchClearBtn}
            >
              <Icon name="close-circle" size={18} color="#94A3B8" />
            </TouchableOpacity>
          )}
        </View>

        {/* Filter Pills Row */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersContainer}
        >
          {filterTabs.map((tab) => {
            const isActive = activeFilter === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                onPress={() => {
                  Vibration.vibrate(8);
                  SoundHelper.playPopSound();
                  setActiveFilter(tab.key);
                }}
                style={[
                  styles.filterTabPill,
                  isActive && styles.filterTabPillActive,
                ]}
                activeOpacity={0.75}
              >
                <Icon
                  name={tab.icon}
                  size={15}
                  color={isActive ? '#FFFFFF' : '#64748B'}
                />
                <Text
                  style={[
                    styles.filterTabLabel,
                    isActive && styles.filterTabLabelActive,
                  ]}
                >
                  {tab.label}
                </Text>
                <View
                  style={[
                    styles.filterTabCountBadge,
                    isActive && styles.filterTabCountBadgeActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.filterTabCountText,
                      isActive && styles.filterTabCountTextActive,
                    ]}
                  >
                    {tab.count}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
          {/* Monkey Mascot Footer Banner */}
        <View style={[styles.screenFooterBannerWrap, { marginTop: 14 }]}>
          <LinearGradient
            colors={['#E0E7FF', '#F3E8FF', '#FCE7F3']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0.5 }}
            style={styles.screenFooterBanner}
          >
            <Image
              source={MONKEY_MASCOT}
              style={styles.screenFooterMascot}
              resizeMode="contain"
            />
            <Text style={styles.screenFooterStarLeft}>⭐</Text>
            <View style={styles.screenFooterTextCol}>
              <Text style={styles.screenFooterTitle} numberOfLines={1} adjustsFontSizeToFit>
                <Text style={{ color: '#4F46E5' }}>Sing </Text>
                <Text style={{ color: '#EF4444' }}>R</Text>
                <Text style={{ color: '#F97316' }}>h</Text>
                <Text style={{ color: '#EAB308' }}>y</Text>
                <Text style={{ color: '#22C55E' }}>m</Text>
                <Text style={{ color: '#3B82F6' }}>e</Text>
                <Text style={{ color: '#8B5CF6' }}>s</Text>
              </Text>
              <Text style={styles.screenFooterSubtitle}>with Joy!</Text>
            </View>
            <Text style={styles.screenFooterIconRight}>🎶</Text>
          </LinearGradient>
        </View>
      </ScrollView>

        {/* Section Header */}
        <View style={styles.sectionHeaderRow}>
          <View>
            <Text style={styles.sectionTitle}>
              {activeFilter === 'all' && `🌟 All ${levelLabel} Rhymes`}
              {activeFilter === 'magical' && '⭐ Sweet Nursery Songs'}
              {activeFilter === 'action' && '💃 Action & Movement Rhymes'}
              {activeFilter === 'favorites' && '❤️ Your Favorite Rhymes'}
            </Text>
            <Text style={styles.sectionSub}>
              {activeFilter === 'all' && 'Tap any song to sing aloud with karaoke voice!'}
              {activeFilter === 'magical' && 'प्यारी और मनमोहक बाल कविताएँ'}
              {activeFilter === 'action' && 'नाचो, कूदो, अभिनय करो और गाओ'}
              {activeFilter === 'favorites' && 'आपके पसंदीदा गाने'}
            </Text>
          </View>
        </View>

        {/* Rhymes Cards List / Responsive Grid */}
        <View style={styles.rhymesGridContainer}>
          {displayedRhymes.map((r) => (
            <RhymeCard
              key={r.id}
              rhyme={r}
              isFav={favoriteRhymes.includes(r.id)}
              onOpen={openRhymeReader}
              onToggleFav={toggleFavorite}
              isTablet={isTablet}
            />
          ))}

          {displayedRhymes.length === 0 && (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyEmoji}>❤️</Text>
              <Text style={styles.emptyTitle}>
                {searchQuery ? 'No Rhymes Found!' : 'No Favorite Rhymes Yet!'}
              </Text>
              <Text style={styles.emptySub}>
                {searchQuery
                  ? 'Try searching with another word or clear the search box.'
                  : 'Tap the heart on any rhyme to add it to your favorites list!'}
              </Text>
            </View>
          )}
        </View>

        {/* SUPER SINGING TIPS SECTION */}
        <View style={styles.cuteTipsContainer}>
          <LinearGradient
            colors={['#FFFBEB', '#FEF3C7']}
            style={styles.cuteTipsGradient}
          >
            <View style={styles.tipsHeaderRow}>
              <View style={styles.tipsMascotCircle}>
                <Text style={styles.tipsMascot}>🐥</Text>
              </View>
              <View style={styles.tipsTitlesGroup}>
                <Text style={styles.cuteTipsTitle}>🎤 Super Singing Tips!</Text>
                <Text style={styles.cuteTipsHindi}>गाने के प्यारे नियम (Little Rockstars Club)</Text>
              </View>
            </View>

            <View style={styles.tipCardRow}>
              <View style={[styles.tipMiniCard, styles.tipMiniRed]}>
                <Text style={styles.tipMiniEmoji}>👏</Text>
                <Text style={styles.tipMiniBold}>1. Clap to the Beat!</Text>
                <Text style={styles.tipMiniSub}>ताल से ताल मिलाकर गाएं</Text>
              </View>

              <View style={[styles.tipMiniCard, styles.tipMiniIndigo]}>
                <Text style={styles.tipMiniEmoji}>🎭</Text>
                <Text style={styles.tipMiniBold}>2. Do Hand Actions!</Text>
                <Text style={styles.tipMiniSub}>हाथों से अभिनय करें</Text>
              </View>
            </View>

            <View style={styles.tipCardRow}>
              <View style={[styles.tipMiniCard, styles.tipMiniGreen]}>
                <Text style={styles.tipMiniEmoji}>😊</Text>
                <Text style={styles.tipMiniBold}>3. Big Sweet Smiles!</Text>
                <Text style={styles.tipMiniSub}>मुस्कुराते हुए गाएं</Text>
              </View>

              <View style={[styles.tipMiniCard, styles.tipMiniPurple]}>
                <Text style={styles.tipMiniEmoji}>⭐</Text>
                <Text style={styles.tipMiniBold}>4. Practice Daily!</Text>
                <Text style={styles.tipMiniSub}>रोज़ याद करें</Text>
              </View>
            </View>
          </LinearGradient>
        </View>
        {/* Monkey Mascot Footer Banner */}
        <View style={[styles.screenFooterBannerWrap, { marginTop: 14 }]}>
          <LinearGradient
            colors={['#E0E7FF', '#F3E8FF', '#FCE7F3']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0.5 }}
            style={styles.screenFooterBanner}
          >
            <Image
              source={MONKEY_MASCOT}
              style={styles.screenFooterMascot}
              resizeMode="contain"
            />
            <Text style={styles.screenFooterStarLeft}>⭐</Text>
            <View style={styles.screenFooterTextCol}>
              <Text style={styles.screenFooterTitle} numberOfLines={1} adjustsFontSizeToFit>
                <Text style={{ color: '#4F46E5' }}>Sing </Text>
                <Text style={{ color: '#EF4444' }}>R</Text>
                <Text style={{ color: '#F97316' }}>h</Text>
                <Text style={{ color: '#EAB308' }}>y</Text>
                <Text style={{ color: '#22C55E' }}>m</Text>
                <Text style={{ color: '#3B82F6' }}>e</Text>
                <Text style={{ color: '#8B5CF6' }}>s</Text>
              </Text>
              <Text style={styles.screenFooterSubtitle}>with Joy!</Text>
            </View>
            <Text style={styles.screenFooterIconRight}>🎶</Text>
          </LinearGradient>
        </View>
      </ScrollView>

      {/* POPUP 1: RHYME TIME GUIDE MODAL */}
      <Modal
        visible={guideModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setGuideModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.guideModalCard}>
            <LinearGradient
              colors={['#EC4899', '#8B5CF6']}
              style={styles.guideModalHeader}
            >
              <Text style={styles.guideModalEmoji}>🎵 🌟 🐥</Text>
              <Text style={styles.guideModalTitle}>Welcome to Rhyme Time!</Text>
              <Text style={styles.guideModalSub}>राइम टाइम में आपका स्वागत है!</Text>
            </LinearGradient>

            <View style={styles.guideModalBody}>
              <View style={styles.guidePointRow}>
                <Text style={styles.guidePointIcon}>❤️</Text>
                <Text style={styles.guidePointText}>
                  Tap the <Text style={styles.guideBoldText}>Heart</Text> to save your favorite rhymes!
                </Text>
              </View>

              <View style={styles.guidePointRow}>
                <Text style={styles.guidePointIcon}>🎤</Text>
                <Text style={styles.guidePointText}>
                  Tap <Text style={styles.guideBoldText}>Sing Along</Text> to listen to the sweet voice line by line!
                </Text>
              </View>

              <View style={styles.guidePointRow}>
                <Text style={styles.guidePointIcon}>🎭</Text>
                <Text style={styles.guidePointText}>
                  Follow the <Text style={styles.guideBoldText}>Actions Guide</Text> to dance and act!
                </Text>
              </View>

              <View style={styles.guidePointRow}>
                <Text style={styles.guidePointIcon}>👆</Text>
                <Text style={styles.guidePointText}>
                  Tap <Text style={styles.guideBoldText}>Any Line</Text> directly to hear it spoken instantly!
                </Text>
              </View>

              <TouchableOpacity
                style={styles.guideCloseBtn}
                onPress={() => {
                  SoundHelper.playPopSound();
                  setGuideModalVisible(false);
                }}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={['#10B981', '#059669']}
                  style={styles.guideCloseGrad}
                >
                  <Text style={styles.guideCloseText}>Got It! Let's Sing! 🚀</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* POPUP 2: INTERACTIVE RHYME READER MODAL */}
      <Modal
        visible={modalVisible && selectedRhyme !== null}
        transparent
        animationType="slide"
        onRequestClose={closeRhymeReader}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.readerModalCard}>
            {selectedRhyme && (
              <>
                {/* Header with Theme Gradient */}
                <LinearGradient
                  colors={selectedRhyme.gradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.readerHeader}
                >
                  <View style={styles.readerHeaderTopRow}>
                    <View style={styles.readerCategoryBadge}>
                      <Text style={styles.readerCategoryBadgeText}>
                        {selectedRhyme.category === 'Magical' ? '✨ Magical' : '💃 Action'}
                      </Text>
                    </View>

                    <View style={styles.readerHeaderActions}>
                      <TouchableOpacity
                        onPress={() => toggleFavorite(selectedRhyme.id)}
                        style={styles.readerFavBtn}
                        activeOpacity={0.7}
                      >
                        <Icon
                          name={favoriteRhymes.includes(selectedRhyme.id) ? 'heart' : 'heart-outline'}
                          size={22}
                          color={favoriteRhymes.includes(selectedRhyme.id) ? '#EF4444' : '#FFFFFF'}
                        />
                      </TouchableOpacity>

                      <TouchableOpacity
                        onPress={closeRhymeReader}
                        style={styles.readerCloseBtn}
                        activeOpacity={0.7}
                      >
                        <Icon name="close" size={20} color="#FFFFFF" />
                      </TouchableOpacity>
                    </View>
                  </View>

                  <View style={styles.readerTitleBox}>
                    <View style={styles.readerEmojiCircle}>
                      <Text style={styles.readerEmojiHeader}>{selectedRhyme.emoji}</Text>
                    </View>
                    <Text style={styles.readerTitleText}>{selectedRhyme.title}</Text>
                    <Text style={styles.readerHindiText}>{selectedRhyme.hindiTitle}</Text>
                  </View>
                </LinearGradient>

                <ScrollView
                  style={styles.readerScroll}
                  showsVerticalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                  nestedScrollEnabled={true}
                  removeClippedSubviews={false}
                >
                  {/* Sing Along Master Karaoke Button */}
                  <TouchableOpacity
                    style={styles.singAlongMasterBtn}
                    onPress={() => playRhymeVoice(selectedRhyme)}
                    activeOpacity={0.85}
                  >
                    <LinearGradient
                      colors={isPlaying ? ['#EF4444', '#DC2626'] : selectedRhyme.gradient}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.singAlongMasterGrad}
                    >
                      <Icon
                        name={isPlaying ? 'stop-circle' : 'volume-high'}
                        size={24}
                        color="#FFFFFF"
                        style={styles.masterPlayIconMargin}
                      />
                      <Text style={styles.singAlongMasterText}>
                        {isPlaying ? 'Stop Voice ⏹️' : 'Sing Along Karaoke! 🎤'}
                      </Text>
                    </LinearGradient>
                  </TouchableOpacity>

                  {/* Karaoke Progress Indicator */}
                  {isPlaying && (
                    <View style={styles.karaokeProgressBox}>
                      <View style={styles.karaokeProgressRow}>
                        <Text style={[styles.karaokeProgressText, { color: selectedRhyme.accent }]}>
                          🎤 Singing Line {currentLine + 1} of {selectedRhyme.lyrics.length}
                        </Text>
                        <Text style={styles.karaokePercentText}>
                          {Math.round(((currentLine + 1) / selectedRhyme.lyrics.length) * 100)}%
                        </Text>
                      </View>
                      <View style={styles.karaokeTrack}>
                        <View
                          style={[
                            styles.karaokeBar,
                            {
                              backgroundColor: selectedRhyme.gradient[0],
                              width: `${((currentLine + 1) / selectedRhyme.lyrics.length) * 100}%`,
                            },
                          ]}
                        />
                      </View>
                    </View>
                  )}

                  <Text style={styles.tapLineHintText}>
                    💡 Tap any line below to hear it spoken aloud!
                  </Text>

                  {/* Lyrics List */}
                  <View style={styles.lyricsList}>
                    {selectedRhyme.lyrics.map((line, idx) => {
                      const isActive = currentLine === idx;
                      return (
                        <TouchableOpacity
                          key={idx}
                          onPress={() => handleLineTap(line, idx)}
                          activeOpacity={0.8}
                          style={[
                            styles.lyricLineCard,
                            isActive && {
                              borderColor: selectedRhyme.gradient[0],
                              backgroundColor: selectedRhyme.bgLight,
                              elevation: 3,
                              shadowColor: selectedRhyme.gradient[0],
                              shadowOpacity: 0.2,
                              shadowRadius: 6,
                            },
                          ]}
                        >
                          <View
                            style={[
                              styles.lyricLineNumber,
                              isActive && { backgroundColor: selectedRhyme.gradient[0] },
                            ]}
                          >
                            <Text
                              style={[
                                styles.lyricNumText,
                                isActive && { color: '#FFFFFF' },
                              ]}
                            >
                              {idx + 1}
                            </Text>
                          </View>

                          <View style={styles.lyricContentCol}>
                            <Text
                              style={[
                                styles.lyricLineText,
                                isActive && [
                                  styles.boldActiveText,
                                  { color: selectedRhyme.gradient[0] },
                                ],
                              ]}
                            >
                              {line}
                            </Text>
                            {selectedRhyme.actions[idx] && (
                              <View
                                style={[
                                  styles.lyricActionBubble,
                                  isActive && {
                                    backgroundColor: selectedRhyme.gradient[0] + '18',
                                    borderColor: selectedRhyme.gradient[0] + '40',
                                  },
                                ]}
                              >
                                <Text
                                  style={[
                                    styles.lyricActionText,
                                    isActive && { color: selectedRhyme.accent, fontWeight: '700' },
                                  ]}
                                >
                                  🎭 {selectedRhyme.actions[idx]}
                                </Text>
                              </View>
                            )}
                          </View>

                          <Icon
                            name={isActive ? 'volume-high' : 'volume-medium-outline'}
                            size={22}
                            color={isActive ? selectedRhyme.gradient[0] : '#94A3B8'}
                          />
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                  {/* Monkey Mascot Footer Banner */}
        <View style={[styles.screenFooterBannerWrap, { marginTop: 14 }]}>
          <LinearGradient
            colors={['#E0E7FF', '#F3E8FF', '#FCE7F3']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0.5 }}
            style={styles.screenFooterBanner}
          >
            <Image
              source={MONKEY_MASCOT}
              style={styles.screenFooterMascot}
              resizeMode="contain"
            />
            <Text style={styles.screenFooterStarLeft}>⭐</Text>
            <View style={styles.screenFooterTextCol}>
              <Text style={styles.screenFooterTitle} numberOfLines={1} adjustsFontSizeToFit>
                <Text style={{ color: '#4F46E5' }}>Sing </Text>
                <Text style={{ color: '#EF4444' }}>R</Text>
                <Text style={{ color: '#F97316' }}>h</Text>
                <Text style={{ color: '#EAB308' }}>y</Text>
                <Text style={{ color: '#22C55E' }}>m</Text>
                <Text style={{ color: '#3B82F6' }}>e</Text>
                <Text style={{ color: '#8B5CF6' }}>s</Text>
              </Text>
              <Text style={styles.screenFooterSubtitle}>with Joy!</Text>
            </View>
            <Text style={styles.screenFooterIconRight}>🎶</Text>
          </LinearGradient>
        </View>
      </ScrollView>

                {/* Reader Bottom Navigation Bar */}
                <View style={styles.readerBottomBar}>
                  <TouchableOpacity
                    style={styles.readerNavBtn}
                    onPress={handlePrevRhyme}
                    activeOpacity={0.75}
                  >
                    <Icon name="play-skip-back" size={16} color="#FFFFFF" />
                    <Text style={styles.readerNavBtnText}>Previous</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.readerDoneBtn}
                    onPress={closeRhymeReader}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.readerDoneBtnText}>Done 👍</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.readerNavBtn}
                    onPress={handleNextRhyme}
                    activeOpacity={0.75}
                  >
                    <Text style={styles.readerNavBtnText}>Next</Text>
                    <Icon name="play-skip-forward" size={16} color="#FFFFFF" />
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// ============================================================
// STYLES
// ============================================================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ECE4FF',
  },

  // Header (Animals/Shapes Nursery Master Style)
  header: {
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    borderBottomWidth: 1.5,
    borderBottomColor: 'rgba(255, 255, 255, 0.25)',
    elevation: 6,
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 10,
    justifyContent: 'space-between',
  },
  headerTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  headerBackBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#DDD6FE',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  headerActionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    gap: 4,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.42)',
  },
  headerActionPillText: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  headerTitleSection: {
    marginTop: 8,
    marginBottom: 2,
    width: '100%',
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
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.45)',
  },
  headerLevelPillText: {
    color: '#854D0E',
    fontSize: 10.5,
    fontWeight: '900',
  },
  headerTitle: {
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.2,
  },
  headerSub: {
    color: 'rgba(255, 255, 255, 0.92)',
    fontWeight: '600',
    marginTop: 2,
  },
  headerStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: '#F5F3FF',
    borderRadius: 16,
    paddingVertical: 7,
    paddingHorizontal: 10,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#DDD6FE',
  },
  headerStatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  headerStatIcon: {
    fontSize: 13,
  },
  headerStatText: {
    color: '#5B21B6',
    fontSize: 11,
    fontWeight: '800',
  },
  headerStatDivider: {
    width: 1,
    height: 14,
    backgroundColor: '#DDD6FE',
  },

  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  screenFooterBannerWrap: {
    width: '100%',
    borderRadius: 22,
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 10,
    elevation: 4,
  },
  screenFooterBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: '#DDD6FE',
    paddingHorizontal: 14,
    paddingVertical: 10,
    minHeight: 74,
    overflow: 'hidden',
  },
  screenFooterMascot: {
    width: 64,
    height: 64,
    marginRight: 4,
  },
  screenFooterStarLeft: {
    fontSize: 18,
    marginRight: 6,
  },
  screenFooterTextCol: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  screenFooterTitle: {
    fontSize: 20,
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  screenFooterSubtitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#6D28D9',
    textAlign: 'center',
    marginTop: -1,
  },
  screenFooterIconRight: {
    fontSize: 28,
    marginLeft: 8,
  },

  // Welcome Hero Banner
  welcomeBanner: {
    borderRadius: 26,
    padding: 18,
    marginBottom: 16,
    elevation: 6,
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
    shadowRadius: 10,
    position: 'relative',
    overflow: 'hidden',
  },
  bgDecoNote1: {
    position: 'absolute',
    top: 6,
    right: 90,
    fontSize: 24,
    opacity: 0.25,
  },
  bgDecoNote2: {
    position: 'absolute',
    bottom: 8,
    left: 110,
    fontSize: 20,
    opacity: 0.25,
  },
  bgDecoNote3: {
    position: 'absolute',
    top: 14,
    left: 180,
    fontSize: 16,
    opacity: 0.25,
  },
  bannerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bannerTextCol: {
    flex: 1,
    paddingRight: 6,
  },
  bannerBadgePill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    paddingHorizontal: 10,
    paddingVertical: 3.5,
    borderRadius: 12,
    marginBottom: 6,
  },
  bannerBadge: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  bannerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.2,
  },
  bannerSub: {
    fontSize: 13,
    color: '#FCE7F3',
    marginTop: 2,
    fontWeight: '600',
  },
  bannerActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
  },
  bannerSurpriseBtn: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 14,
    elevation: 2,
  },
  bannerSurpriseBtnText: {
    color: '#7C3AED',
    fontSize: 12,
    fontWeight: '800',
  },
  bannerTotalCountPill: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#DDD6FE',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 14,
  },
  bannerTotalCountText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  bannerArtBox: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 6,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.4)',
  },
  bannerHeroImage: {
    width: 82,
    height: 82,
  },

  // Search Bar
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === 'ios' ? 10 : 4,
    marginBottom: 14,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 13.5,
    color: '#1E293B',
    paddingVertical: 6,
  },
  searchClearBtn: {
    padding: 4,
  },

  // Category Filter Pills
  filtersContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 2,
    marginBottom: 16,
    gap: 8,
  },
  filterTabPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    gap: 6,
    elevation: 1,
  },
  filterTabPillActive: {
    backgroundColor: '#7C3AED',
    borderColor: '#6D28D9',
  },
  filterTabLabel: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#475569',
  },
  filterTabLabelActive: {
    color: '#FFFFFF',
  },
  filterTabCountBadge: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 7,
    paddingVertical: 1.5,
    borderRadius: 8,
  },
  filterTabCountBadgeActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  filterTabCountText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#64748B',
  },
  filterTabCountTextActive: {
    color: '#FFFFFF',
  },

  // Section Header
  sectionHeaderRow: {
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1E293B',
    letterSpacing: 0.2,
  },
  sectionSub: {
    fontSize: 12.5,
    color: '#64748B',
    fontWeight: '500',
    marginTop: 2,
  },

  // Rhymes Grid / Cards
  rhymesGridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  cardWrapper: {
    width: '100%',
    marginBottom: 14,
  },
  cardWrapperTablet: {
    width: '48.5%',
  },
  cardContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    borderWidth: 1.5,
    overflow: 'hidden',
  },
  cardInner: {
    padding: 14,
    paddingTop: 12,
  },
  cardTopStrip: {
    height: 4,
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  cardTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    marginTop: 2,
  },
  cardCategoryPill: {
    paddingHorizontal: 9,
    paddingVertical: 3.5,
    borderRadius: 10,
  },
  cardCategoryPillText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  cardTopRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cardDurationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: 'rgba(0, 0, 0, 0.04)',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 8,
  },
  cardDurationText: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '700',
  },
  cardFavBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(0, 0, 0, 0.03)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardFavBtnActive: {
    backgroundColor: '#FEE2E2',
  },
  cardMainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardEmojiRing: {
    width: 66,
    height: 66,
    borderRadius: 33,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    elevation: 2,
  },
  cardEmojiCircle: {
    width: 58,
    height: 58,
    borderRadius: 29,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  cardEmojiText: {
    fontSize: 32,
  },
  cardMiniBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  cardMiniBadgeText: {
    fontSize: 10,
  },
  cardInfoCenter: {
    flex: 1,
  },
  cardTitleText: {
    fontSize: 16.5,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: 0.1,
  },
  cardHindiTitleText: {
    fontSize: 13,
    fontWeight: '700',
    marginTop: 2,
  },
  cardActionBubble: {
    backgroundColor: 'rgba(0, 0, 0, 0.04)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    marginTop: 6,
    alignSelf: 'flex-start',
    borderWidth: 1,
  },
  cardActionBubbleText: {
    fontSize: 11,
    color: '#475569',
    fontWeight: '600',
  },
  cardBottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  linesCountPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  linesDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  linesCountText: {
    fontSize: 11.5,
    fontWeight: '800',
  },
  cardPlayButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 14,
    elevation: 2,
  },
  cardPlayIconMargin: {
    marginRight: 4,
  },
  cardPlayButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },

  // Empty State
  emptyContainer: {
    width: '100%',
    alignItems: 'center',
    paddingVertical: 36,
    paddingHorizontal: 20,
  },
  emptyEmoji: {
    fontSize: 40,
    marginBottom: 8,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1E293B',
  },
  emptySub: {
    fontSize: 12.5,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 4,
  },

  // Cute Tips Container
  cuteTipsContainer: {
    marginTop: 20,
    borderRadius: 26,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#FDE68A',
    elevation: 3,
  },
  cuteTipsGradient: {
    padding: 18,
  },
  tipsHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  tipsMascotCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#FEF3C7',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
    borderWidth: 1.5,
    borderColor: '#FCD34D',
  },
  tipsMascot: {
    fontSize: 26,
  },
  tipsTitlesGroup: {
    flex: 1,
  },
  cuteTipsTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#92400E',
  },
  cuteTipsHindi: {
    fontSize: 12,
    color: '#B45309',
    fontWeight: '600',
    marginTop: 1,
  },
  tipCardRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  tipMiniCard: {
    flex: 1,
    padding: 12,
    borderRadius: 16,
    alignItems: 'center',
  },
  tipMiniEmoji: {
    fontSize: 22,
    marginBottom: 4,
  },
  tipMiniBold: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#1E293B',
    textAlign: 'center',
  },
  tipMiniSub: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
    textAlign: 'center',
  },
  tipMiniRed: {
    backgroundColor: '#FEE2E2',
  },
  tipMiniIndigo: {
    backgroundColor: '#E0E7FF',
  },
  tipMiniGreen: {
    backgroundColor: '#DCFCE7',
  },
  tipMiniPurple: {
    backgroundColor: '#F3E8FF',
  },

  // Modal Common
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },

  // Guide Modal
  guideModalCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    overflow: 'hidden',
    elevation: 8,
  },
  guideModalHeader: {
    padding: 22,
    alignItems: 'center',
  },
  guideModalEmoji: {
    fontSize: 38,
    marginBottom: 6,
  },
  guideModalTitle: {
    fontSize: 21,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  guideModalSub: {
    fontSize: 13,
    color: '#FDF2F8',
    fontWeight: '600',
    marginTop: 2,
  },
  guideModalBody: {
    padding: 20,
    gap: 12,
  },
  guidePointRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  guidePointIcon: {
    fontSize: 22,
    marginRight: 10,
  },
  guidePointText: {
    flex: 1,
    fontSize: 13.5,
    color: '#334155',
    lineHeight: 19,
  },
  guideBoldText: {
    fontWeight: '800',
    color: '#0F172A',
  },
  guideCloseBtn: {
    borderRadius: 16,
    overflow: 'hidden',
    marginTop: 6,
  },
  guideCloseGrad: {
    paddingVertical: 13,
    alignItems: 'center',
  },
  guideCloseText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },

  // Reader Modal
  readerModalCard: {
    width: '100%',
    maxWidth: 460,
    maxHeight: '92%',
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    overflow: 'hidden',
    elevation: 10,
  },
  readerHeader: {
    padding: 18,
    paddingTop: 16,
  },
  readerHeaderTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  readerCategoryBadge: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#DDD6FE',
    paddingHorizontal: 10,
    paddingVertical: 3.5,
    borderRadius: 10,
  },
  readerCategoryBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  readerHeaderActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  readerFavBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  readerCloseBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  readerTitleBox: {
    alignItems: 'center',
    paddingVertical: 4,
  },
  readerEmojiCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#DDD6FE',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  readerEmojiHeader: {
    fontSize: 34,
  },
  readerTitleText: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
    marginTop: 2,
    textAlign: 'center',
    letterSpacing: 0.2,
  },
  readerHindiText: {
    fontSize: 14,
    color: '#FEF3C7',
    fontWeight: '700',
    marginTop: 2,
  },
  readerScroll: {
    padding: 16,
  },
  singAlongMasterBtn: {
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 10,
    elevation: 3,
  },
  singAlongMasterGrad: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 13,
    paddingHorizontal: 16,
  },
  masterPlayIconMargin: {
    marginRight: 8,
  },
  singAlongMasterText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 16,
    letterSpacing: 0.2,
  },

  // Karaoke Progress
  karaokeProgressBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    padding: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  karaokeProgressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  karaokeProgressText: {
    fontSize: 12,
    fontWeight: '800',
  },
  karaokePercentText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
  },
  karaokeTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: '#E2E8F0',
    overflow: 'hidden',
  },
  karaokeBar: {
    height: '100%',
    borderRadius: 3,
  },

  tapLineHintText: {
    textAlign: 'center',
    fontSize: 12,
    color: '#64748B',
    marginBottom: 14,
    fontWeight: '600',
  },
  lyricsList: {
    gap: 10,
    paddingBottom: 20,
  },
  lyricLineCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 18,
    padding: 12,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  lyricLineNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  lyricNumText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#64748B',
  },
  lyricContentCol: {
    flex: 1,
    paddingRight: 6,
  },
  lyricLineText: {
    fontSize: 15,
    color: '#1E293B',
    fontWeight: '700',
    lineHeight: 20,
  },
  lyricActionBubble: {
    backgroundColor: 'rgba(0, 0, 0, 0.04)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    marginTop: 4,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  lyricActionText: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
  },
  boldActiveText: {
    fontWeight: '800',
  },

  // Reader Bottom Navigation Bar
  readerBottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    backgroundColor: '#FFFFFF',
  },
  readerNavBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: '#6366F1',
    elevation: 1,
  },
  readerNavBtnText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  readerDoneBtn: {
    backgroundColor: '#10B981',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 14,
    elevation: 2,
  },
  readerDoneBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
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
