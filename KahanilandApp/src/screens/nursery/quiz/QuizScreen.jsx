// src/screens/nursery/quiz/QuizScreen.jsx
import React, { useState, useRef, useEffect, useCallback, memo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Animated,
  Vibration,
  Platform,
  StatusBar,
  Modal,
  useWindowDimensions,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import SoundHelper from '../../../utils/SoundHelper';
import quizService from '../../../services/quizService';
import safeStorage from '../../../utils/storage';
import { useScreenInsets } from '../../../hooks/useScreenInsets';
import { AnimatedPressable, CelebrationConfetti, FadeSlideIn } from '../../../components/AnimatedUI';

const STORAGE_KEY = '@kahaniland_nursery_quiz_progress';
const MONKEY_MASCOT = require('../../../assets/redesign/hero_class1_monkey.png');

// ========== NURSERY QUIZ QUESTIONS (52 VISUAL, KID-FRIENDLY QUESTIONS) ==========
const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: 'What color is the warm sun in the sky?',
    options: ['Red', 'Yellow', 'Blue', 'Green'],
    correct: 1,
    emoji: '☀️',
    hint: 'It shines warm in the daytime sky!',
  },
  {
    id: 2,
    question: 'How many legs does a cute puppy or kitty have?',
    options: ['2', '3', '4', '5'],
    correct: 2,
    emoji: '🐾',
    hint: 'Count the four soft paws!',
  },
  {
    id: 3,
    question: 'Which of these is a sweet crunchy red fruit?',
    options: ['Carrot', 'Apple', 'Potato', 'Onion'],
    correct: 1,
    emoji: '🍎',
    hint: 'An apple a day keeps doctor away!',
  },
  {
    id: 4,
    question: 'What shape is round with NO corners?',
    options: ['Square', 'Triangle', 'Circle', 'Star'],
    correct: 2,
    emoji: '⭕',
    hint: 'Round like a ball and clock!',
  },
  {
    id: 5,
    question: 'Which sweet animal says Meow Meow?',
    options: ['Dog', 'Cat', 'Cow', 'Lion'],
    correct: 1,
    emoji: '🐱',
    hint: 'Soft purrs and playful whiskers!',
  },
  {
    id: 6,
    question: 'What color is fresh green grass and tree leaves?',
    options: ['Green', 'Pink', 'Orange', 'Black'],
    correct: 0,
    emoji: '🟢',
    hint: 'Look at the beautiful green trees!',
  },
  {
    id: 7,
    question: 'What shape has 3 pointy corners like a pizza slice?',
    options: ['Circle', 'Rectangle', 'Triangle', 'Oval'],
    correct: 2,
    emoji: '🔺',
    hint: 'Count the 3 corners!',
  },
  {
    id: 8,
    question: 'Which crunchy orange vegetable does bunny love?',
    options: ['Banana', 'Carrot', 'Grapes', 'Apple'],
    correct: 1,
    emoji: '🥕',
    hint: 'Bunnies munch it with a crunch!',
  },
  {
    id: 9,
    question: 'Which bird can talk and say Hello like you?',
    options: ['Penguin', 'Parrot', 'Owl', 'Duck'],
    correct: 1,
    emoji: '🦜',
    hint: 'Green feathers and sweet chatter!',
  },
  {
    id: 10,
    question: 'What is 1 plus 1?',
    options: ['1', '2', '3', '4'],
    correct: 1,
    emoji: '✌️',
    hint: 'Hold up one finger on each hand!',
  },
  {
    id: 11,
    question: 'Who gives the warmest hugs and tells bedtime stories?',
    options: ['Mommy', 'Tiger', 'Clock', 'Car'],
    correct: 0,
    emoji: '👩',
    hint: 'Loving Mommy gives sweet hugs!',
  },
  {
    id: 12,
    question: 'What shape twinkles high in the dark night sky?',
    options: ['Square', 'Star', 'Diamond', 'Circle'],
    correct: 1,
    emoji: '⭐',
    hint: 'Twinkle twinkle little star!',
  },
  {
    id: 13,
    question: 'Which giant animal has a long trunk and big ears?',
    options: ['Elephant', 'Monkey', 'Rabbit', 'Cat'],
    correct: 0,
    emoji: '🐘',
    hint: 'He trumpets with his long trunk!',
  },
  {
    id: 14,
    question: 'Which cute bird waddles on ice and swims in snow?',
    options: ['Sparrow', 'Penguin', 'Eagle', 'Flamingo'],
    correct: 1,
    emoji: '🐧',
    hint: 'Black and white cute waddler!',
  },
  {
    id: 15,
    question: 'Which yellow fruit is monkey’s favorite snack?',
    options: ['Banana', 'Tomato', 'Lemon', 'Coconut'],
    correct: 0,
    emoji: '🍌',
    hint: 'Easy to peel and super sweet!',
  },
  {
    id: 16,
    question: 'What color is the daytime sky and cool ocean?',
    options: ['Blue', 'Red', 'Yellow', 'Purple'],
    correct: 0,
    emoji: '🔵',
    hint: 'Look up on a sunny summer day!',
  },
  {
    id: 17,
    question: 'Which sweet shape represents love and hugs?',
    options: ['Square', 'Heart', 'Triangle', 'Oval'],
    correct: 1,
    emoji: '❤️',
    hint: 'Valentine love shape!',
  },
  {
    id: 18,
    question: 'Which vegetable looks like magical little green trees?',
    options: ['Potato', 'Corn', 'Broccoli', 'Eggplant'],
    correct: 2,
    emoji: '🥦',
    hint: 'Superpower green trees!',
  },
  {
    id: 19,
    question: 'Which farm friend says Moo Moo and gives fresh milk?',
    options: ['Dog', 'Sheep', 'Cow', 'Horse'],
    correct: 2,
    emoji: '🐮',
    hint: 'Gentle friend eating green grass!',
  },
  {
    id: 20,
    question: 'How many fingers do you have on one hand?',
    options: ['3', '4', '5', '6'],
    correct: 2,
    emoji: '🖐️',
    hint: 'Count them: 1, 2, 3, 4, 5!',
  },
  {
    id: 21,
    question: 'Which brave animal is called the King of the Jungle?',
    options: ['Bunny', 'Lion', 'Duck', 'Squirrel'],
    correct: 1,
    emoji: '🦁',
    hint: 'Golden mane and a mighty roar!',
  },
  {
    id: 22,
    question: 'Which fruit has green striped skin and sweet red inside?',
    options: ['Watermelon', 'Pear', 'Plum', 'Orange'],
    correct: 0,
    emoji: '🍉',
    hint: 'Cooling giant summer melon!',
  },
  {
    id: 23,
    question: 'What shape has 4 equal sides like a square box or dice?',
    options: ['Circle', 'Square', 'Triangle', 'Oval'],
    correct: 1,
    emoji: '🟦',
    hint: 'All four sides are exactly equal!',
  },
  {
    id: 24,
    question: 'Which royal bird spreads giant colorful dancing feathers?',
    options: ['Peacock', 'Sparrow', 'Crow', 'Pigeon'],
    correct: 0,
    emoji: '🦚',
    hint: 'Dances when the rain falls!',
  },
  {
    id: 25,
    question: 'Who drives the big bus taking children safely to school?',
    options: ['Bus Driver', 'Chef', 'Farmer', 'Gardener'],
    correct: 0,
    emoji: '🚌',
    hint: 'The wheels on the bus go round and round!',
  },
  {
    id: 26,
    question: 'What color is a ripe sweet strawberry?',
    options: ['Blue', 'Black', 'Red', 'Yellow'],
    correct: 2,
    emoji: '🍓',
    hint: 'Bright ruby red with tiny seeds!',
  },
  {
    id: 27,
    question: 'Which vegetable grows underground and makes yummy fries?',
    options: ['Tomato', 'Potato', 'Spinach', 'Cucumber'],
    correct: 1,
    emoji: '🥔',
    hint: 'Warm comforting brown earth veggie!',
  },
  {
    id: 28,
    question: 'Which friendly bird says Quack Quack in the pond?',
    options: ['Eagle', 'Duck', 'Owl', 'Rooster'],
    correct: 1,
    emoji: '🦆',
    hint: 'Paddles with yellow webbed feet!',
  },
  {
    id: 29,
    question: 'What shape looks like a smiling banana or night moon?',
    options: ['Crescent', 'Square', 'Triangle', 'Hexagon'],
    correct: 0,
    emoji: '🌙',
    hint: 'A sliver smiling in the dark sky!',
  },
  {
    id: 30,
    question: 'How many eyes do you have to see colors and shapes?',
    options: ['1', '2', '3', '4'],
    correct: 1,
    emoji: '👀',
    hint: 'Blink, blink: two sparkling eyes!',
  },
  {
    id: 31,
    question: 'Who helps check your heartbeat and cure little coughs?',
    options: ['Doctor', 'Firefighter', 'Farmer', 'Chef'],
    correct: 0,
    emoji: '👨‍⚕️',
    hint: 'Listens with a friendly stethoscope!',
  },
  {
    id: 32,
    question: 'Which animal hops high and carries a baby in its pouch?',
    options: ['Kangaroo', 'Bear', 'Elephant', 'Hippo'],
    correct: 0,
    emoji: '🦘',
    hint: 'Boing boing with baby joey inside!',
  },
  {
    id: 33,
    question: 'Which giant animal has a long trunk and big floppy ears?',
    options: ['Monkey', 'Elephant', 'Rabbit', 'Tiger'],
    correct: 1,
    emoji: '🐘',
    hint: 'Trumpets with a long gray trunk!',
  },
  {
    id: 34,
    question: 'What shape twinkles high in the dark night sky?',
    options: ['Circle', 'Star', 'Square', 'Oval'],
    correct: 1,
    emoji: '⭐',
    hint: 'Twinkle twinkle little star!',
  },
  {
    id: 35,
    question: 'Which sweet fruit is long, yellow, and easy to peel?',
    options: ['Banana', 'Apple', 'Orange', 'Grape'],
    correct: 0,
    emoji: '🍌',
    hint: 'Monkeys and toddlers love peeling it!',
  },
  {
    id: 36,
    question: 'Which wise bird stays awake at night and says Hoo-Hoo?',
    options: ['Parrot', 'Owl', 'Duck', 'Pigeon'],
    correct: 1,
    emoji: '🦉',
    hint: 'Big round eyes watching in the moonlight!',
  },
  {
    id: 37,
    question: 'What color is the clear daytime sky and deep ocean water?',
    options: ['Red', 'Green', 'Blue', 'Yellow'],
    correct: 2,
    emoji: '🔵',
    hint: 'Look up at the clear sunny sky!',
  },
  {
    id: 38,
    question: 'Which vegetable looks like a magical little green tree?',
    options: ['Broccoli', 'Carrot', 'Potato', 'Onion'],
    correct: 0,
    emoji: '🥦',
    hint: 'Tiny green trees packed with vitamins!',
  },
  {
    id: 39,
    question: 'Who bakes warm cookies and tells sweet bedtime stories?',
    options: ['Grandmother', 'Bus Driver', 'Police', 'Firefighter'],
    correct: 0,
    emoji: '👵',
    hint: 'Sweet grandma with warm loving hugs!',
  },
  {
    id: 40,
    question: 'Which black and white animal loves eating green bamboo?',
    options: ['Lion', 'Panda', 'Horse', 'Wolf'],
    correct: 1,
    emoji: '🐼',
    hint: 'Cuddly black and white bamboo friend!',
  },
  {
    id: 41,
    question: 'What shape shows love and looks like a sweet Valentine?',
    options: ['Heart', 'Square', 'Triangle', 'Rectangle'],
    correct: 0,
    emoji: '❤️',
    hint: 'Thump-thump, full of warmth and love!',
  },
  {
    id: 42,
    question: 'Which flightless bird waddles on ice and wears a black tuxedo?',
    options: ['Penguin', 'Eagle', 'Flamingo', 'Duck'],
    correct: 0,
    emoji: '🐧',
    hint: 'Slides on its tummy across cold snow!',
  },
  {
    id: 43,
    question: 'Which golden vegetable pops into fluffy white popcorn?',
    options: ['Sweet Corn', 'Tomato', 'Cucumber', 'Eggplant'],
    correct: 0,
    emoji: '🌽',
    hint: 'Yellow kernels that go pop pop pop!',
  },
  {
    id: 44,
    question: 'Who drives the shiny red fire truck with a loud siren?',
    options: ['Firefighter', 'Gardener', 'Doctor', 'Teacher'],
    correct: 0,
    emoji: '👨‍🚒',
    hint: 'Rushes to rescue with ladders and hoses!',
  },
  {
    id: 45,
    question: 'Which fruit is called the Sweet King of Fruits?',
    options: ['Mango', 'Lemon', 'Coconut', 'Cherry'],
    correct: 0,
    emoji: '🥭',
    hint: 'Golden juicy sweetness in summer!',
  },
  {
    id: 46,
    question: 'What color is a juicy sweet carrot and autumn pumpkin?',
    options: ['Orange', 'Purple', 'Blue', 'Black'],
    correct: 0,
    emoji: '🟧',
    hint: 'Bright color named after a citrus fruit!',
  },
  {
    id: 47,
    question: 'Which animal has black and white stripes like a walking barcode?',
    options: ['Zebra', 'Elephant', 'Giraffe', 'Bear'],
    correct: 0,
    emoji: '🦓',
    hint: 'Gallops across the African savannah!',
  },
  {
    id: 48,
    question: 'What shape is stretched round like a chicken egg?',
    options: ['Oval', 'Cube', 'Triangle', 'Star'],
    correct: 0,
    emoji: '🥚',
    hint: 'Like an egg or shiny smooth pebble!',
  },
  {
    id: 49,
    question: 'Which bird has pretty pink feathers and stands on one thin leg?',
    options: ['Flamingo', 'Crow', 'Owl', 'Duck'],
    correct: 0,
    emoji: '🦩',
    hint: 'Balances gracefully in shallow waters!',
  },
  {
    id: 50,
    question: 'Which glossy purple vegetable wears a cute green hat on top?',
    options: ['Eggplant', 'Potato', 'Garlic', 'Radish'],
    correct: 0,
    emoji: '🍆',
    hint: 'Also known as Brinjal and Aubergine!',
  },
  {
    id: 51,
    question: 'Who reads magical picture books and teaches the ABC song?',
    options: ['Teacher', 'Bus Driver', 'Pilot', 'Chef'],
    correct: 0,
    emoji: '👩‍🏫',
    hint: 'Guides our learning with smiles every day!',
  },
  {
    id: 52,
    question: 'Which rhyme is about an egg that sat on a high stone wall?',
    options: ['Humpty Dumpty', 'Twinkle Star', 'Baa Baa Sheep', 'Jack and Jill'],
    correct: 0,
    emoji: '🥚',
    hint: 'Had a great fall and could not be rebuilt!',
  },
];

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

const OPTION_THEMES = [
  {
    letter: 'A',
    badgeColor: '#FF4757',
    idleBg: '#FFF1F2',
    idleBorder: '#FECDD3',
  },
  {
    letter: 'B',
    badgeColor: '#00CEC9',
    idleBg: '#F0FDFA',
    idleBorder: '#99F6E4',
  },
  {
    letter: 'C',
    badgeColor: '#F59E0B',
    idleBg: '#FFFBEB',
    idleBorder: '#FDE68A',
  },
  {
    letter: 'D',
    badgeColor: '#8B5CF6',
    idleBg: '#F5F3FF',
    idleBorder: '#DDD6FE',
  },
];

// ========== COMPACT SINGLE-SCREEN QUESTION & OPTIONS VIEW (NO SCROLLING) ==========
const QuestionCard = memo(({
  question,
  index,
  total,
  score,
  selectedOption,
  onSelect,
  isAnswered,
  onHearQuestion,
  onNext,
  onPrevious,
  isLast,
  isCompactHeight,
}) => {
  const progressPercent = Math.min(100, Math.max(2, Math.round(((index + 1) / total) * 100)));
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    setShowHint(false);
  }, [index]);

  // 5-dot quick tracker around current index
  const questionDots = React.useMemo(() => {
    let start = Math.max(0, index - 2);
    let end = Math.min(total, start + 5);
    if (end - start < 5 && total >= 5) start = Math.max(0, end - 5);
    const dots = [];
    for (let i = start; i < end; i++) {
      dots.push({ idx: i, isCur: i === index });
    }
    return dots;
  }, [index, total]);

  return (
    <View style={styles.lkgMainFlex}>
      {/* Progress Section (LKG Style) */}
      <View style={styles.lkgProgressContainer}>
        <View style={styles.lkgProgressInfoRow}>
          <Text style={styles.lkgProgressLabelText} numberOfLines={1}>
            {`Progress: ${index + 1} of ${total}`}
          </Text>
          <Text style={styles.lkgProgressPercentText}>{progressPercent}%</Text>
        </View>
        <View style={styles.lkgProgressTrack}>
          <View style={[styles.lkgProgressFill, { width: `${progressPercent}%` }]} />
        </View>
      </View>

      <View style={[styles.lkgContentArea, isCompactHeight && { paddingTop: 8, paddingBottom: 8 }]}>
        {/* Question Arena Card (LKG Style) */}
        <View style={[styles.lkgQuestionCard, isCompactHeight && { padding: 12, marginBottom: 10 }]}>
          <View style={styles.lkgQuestionHeaderRow}>
            <View style={styles.lkgQBadgePill}>
              <Text style={styles.lkgQBadgeText}>{`Q ${index + 1}/${total}`}</Text>
            </View>

            <View style={[styles.lkgQuestionMascotBadge, isCompactHeight && { width: 40, height: 40, borderRadius: 20 }]}>
              <Text style={[styles.lkgQuestionMascotEmoji, isCompactHeight && { fontSize: 22 }]}>{question.emoji}</Text>
            </View>

            <TouchableOpacity
              onPress={onHearQuestion}
              style={styles.lkgSoundListenBtn}
              activeOpacity={0.75}
              accessibilityLabel="Hear question"
            >
              <MaterialIcons name="volume-up" size={15} color="#4F46E5" />
              <Text style={styles.lkgSoundListenText}>Listen</Text>
            </TouchableOpacity>
          </View>

          <Text
            style={[styles.lkgQuestionMainText, isCompactHeight && { fontSize: 17, lineHeight: 23 }]}
            adjustsFontSizeToFit
            minimumFontScale={0.8}
          >
            {question.question}
          </Text>

          {question.hint ? (
            <>
              <TouchableOpacity
                style={styles.lkgHintToggleBtn}
                onPress={() => setShowHint(prev => !prev)}
                activeOpacity={0.75}
              >
                <Text style={styles.lkgHintToggleText}>
                  {showHint ? 'Hide Hint 🙈' : 'Need a Hint? 💡'}
                </Text>
              </TouchableOpacity>
              {showHint && (
                <View style={styles.lkgHintBox}>
                  <Text style={styles.lkgHintBoxText}>{question.hint}</Text>
                </View>
              )}
            </>
          ) : null}
        </View>

        {/* 2x2 Vibrant Option Tiles (LKG Style) */}
        <View style={styles.lkgOptionsSection}>
          <Text style={styles.lkgPickPromptTitle}>Choose the correct answer 👇</Text>
          <View style={styles.lkgOptions2x2Grid}>
            {question.options.map((option, optIdx) => {
              const theme = OPTION_THEMES[optIdx] || OPTION_THEMES[0];
              const isCorrectOption = optIdx === question.correct;
              const isSelectedOption = selectedOption === optIdx;

              let gradColors = [theme.idleBg, '#FFFFFF'];
              let borderColor = theme.idleBorder;
              let textColor = '#0F172A';

              if (isAnswered) {
                if (isCorrectOption) {
                  gradColors = ['#D1FAE5', '#A7F3D0'];
                  borderColor = '#10B981';
                  textColor = '#065F46';
                } else if (isSelectedOption) {
                  gradColors = ['#FFE4E6', '#FECDD3'];
                  borderColor = '#F43F5E';
                  textColor = '#9F1239';
                } else {
                  gradColors = ['#F8FAFC', '#F1F5F9'];
                  borderColor = '#E2E8F0';
                  textColor = '#94A3B8';
                }
              }

              return (
                <AnimatedPressable
                  key={optIdx}
                  scaleTo={0.95}
                  style={[styles.lkgOptionTileWrapper, { shadowColor: theme.badgeColor }]}
                  onPress={() => onSelect(optIdx)}
                  disabled={isAnswered}
                  activeOpacity={0.85}
                  accessibilityRole="button"
                  accessibilityLabel={`Option ${theme.letter}: ${option}`}
                >
                  <LinearGradient
                    colors={gradColors}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={[
                      styles.lkgOptionGradient,
                      isCompactHeight && { minHeight: 74, padding: 9 },
                      { borderColor },
                    ]}
                  >
                    <View style={styles.lkgOptionTopRow}>
                      <View style={[styles.lkgOptionIndexBadge, { backgroundColor: theme.badgeColor }]}>
                        <Text style={styles.lkgOptionIndexText}>{theme.letter}</Text>
                      </View>
                      {isAnswered && isCorrectOption && (
                        <View style={styles.lkgBadgeCorrectCircle}>
                          <Text style={styles.lkgBadgeStatusText}>✓</Text>
                        </View>
                      )}
                      {isAnswered && isSelectedOption && !isCorrectOption && (
                        <View style={styles.lkgBadgeWrongCircle}>
                          <Text style={styles.lkgBadgeStatusText}>✕</Text>
                        </View>
                      )}
                    </View>
                    <Text
                      style={[styles.lkgOptionLabelText, { color: textColor }]}
                      numberOfLines={2}
                      adjustsFontSizeToFit
                      minimumFontScale={0.75}
                    >
                      {option}
                    </Text>
                  </LinearGradient>
                </AnimatedPressable>
              );
            })}
          </View>
        </View>

        {/* Bottom Navigation Bar with 5-Dot Tracker (LKG Style) */}
        <View style={styles.lkgBottomNavRow}>
          <TouchableOpacity
            style={[styles.lkgNavBackBtn, index === 0 && styles.lkgNavBtnDisabled]}
            onPress={onPrevious}
            disabled={index === 0 || !onPrevious}
            activeOpacity={0.75}
            accessibilityLabel="Previous Question"
          >
            <MaterialIcons name="chevron-left" size={18} color={index === 0 ? '#94A3B8' : '#4F46E5'} />
            <Text style={[styles.lkgNavBackBtnText, index === 0 && { color: '#94A3B8' }]}>Back</Text>
          </TouchableOpacity>

          <View style={styles.lkgDotsTracker}>
            {questionDots.map(dot => (
              <View
                key={dot.idx}
                style={[styles.lkgDotIndicator, dot.isCur && styles.lkgDotIndicatorCurrent]}
              >
                <Text style={[styles.lkgDotIndicatorText, dot.isCur && { color: '#FFFFFF' }]}>
                  {dot.idx + 1}
                </Text>
              </View>
            ))}
          </View>

          <TouchableOpacity
            style={styles.lkgNavNextBtn}
            onPress={onNext}
            activeOpacity={0.85}
            accessibilityLabel={isLast ? 'Finish Quiz' : 'Next Question'}
          >
            <LinearGradient
              colors={isLast ? ['#F59E0B', '#D97706'] : isAnswered ? ['#10B981', '#059669'] : ['#4F46E5', '#6366F1']}
              style={styles.lkgNavNextGrad}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={styles.lkgNavNextBtnText} numberOfLines={1}>
                {isLast ? 'Finish 🏆' : 'Next ➔'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
});

// ========== QUIZ FEEDBACK MODAL ==========
const QuizFeedbackModal = ({ visible, isCorrect, question, onPrevious, onNext, isLast, onHear, onClose }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 240, useNativeDriver: true }),
        Animated.spring(slideAnim, { toValue: 0, friction: 6, tension: 80, useNativeDriver: true }),
        Animated.spring(scaleAnim, { toValue: 1, friction: 6, useNativeDriver: true }),
      ]).start();
    } else {
      fadeAnim.setValue(0);
      slideAnim.setValue(50);
      scaleAnim.setValue(0.9);
    }
  }, [visible, fadeAnim, slideAnim, scaleAnim]);

  if (!question) return null;

  const correctOptionText = question.options ? question.options[question.correct] : '';
  const correctLetter = OPTION_LETTERS[question.correct] || '';
  const isRightAnswer = !!isCorrect;

  return (
    <Modal transparent visible={visible} animationType="none" onRequestClose={onClose || onNext}>
      <View style={styles.modalOverlay}>
        <TouchableOpacity style={styles.modalBackdrop} activeOpacity={1} onPress={onClose} />
        <Animated.View
          style={[
            styles.modalContent,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }, { scale: scaleAnim }],
            },
          ]}
        >
          <View style={[styles.modalCard, { backgroundColor: isRightAnswer ? '#00B894' : '#FF6B6B' }]}>
            <LinearGradient
              colors={isRightAnswer ? ['#00B894', '#057A55'] : ['#FF6B6B', '#D63031']}
              style={StyleSheet.absoluteFillObject}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            />

            <TouchableOpacity
              style={styles.modalCloseButton}
              onPress={onClose}
              activeOpacity={0.7}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            >
              <MaterialIcons name="close" size={24} color="#FFFFFF" />
            </TouchableOpacity>

            <View style={styles.modalEmojiCircle}>
              <Text style={styles.modalFeedbackEmoji}>{isRightAnswer ? '🎉' : '💡'}</Text>
            </View>

            <View style={styles.modalTagBadge}>
              <Text style={styles.modalTagBadgeText}>
                {isRightAnswer ? '🌟 SUPER STAR!' : '💪 KEEP GOING!'}
              </Text>
            </View>

            <Text style={styles.modalFeedbackTitle}>
              {isRightAnswer ? 'That\'s Right! Amazing!' : 'Nice Try! Good Effort!'}
            </Text>

            <Text style={styles.modalQuestionReviewText} numberOfLines={2}>
              "{question.question}"
            </Text>

            {/* Answer Display Box */}
            <View style={styles.modalAnswerBox}>
              <Text style={styles.modalAnswerLabel}>CORRECT ANSWER</Text>
              <View style={styles.modalAnswerValueRow}>
                <View style={styles.modalAnswerLetterBadge}>
                  <Text style={styles.modalAnswerLetterText}>{correctLetter}</Text>
                </View>
                <Text style={styles.modalAnswerValue}>
                  {correctOptionText} {question.emoji}
                </Text>
              </View>
            </View>

            <View style={styles.modalActionsRow}>
              {onPrevious ? (
                <TouchableOpacity
                  style={styles.modalNavButton}
                  onPress={onPrevious}
                  activeOpacity={0.8}
                >
                  <LinearGradient
                    colors={isRightAnswer ? ['#FECA57', '#FF9F43'] : ['#FFA502', '#FF6B6B']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.modalNextGradient}
                  >
                    <MaterialIcons name="arrow-back" size={18} color="#FFFFFF" />
                    <Text style={styles.modalNextButtonText}>Prev</Text>
                  </LinearGradient>
                </TouchableOpacity>
              ) : null}

              <TouchableOpacity
                style={styles.modalHearButton}
                onPress={onHear}
                activeOpacity={0.8}
              >
                <MaterialIcons name="volume-up" size={20} color="#FFFFFF" />
                <Text style={styles.modalHearButtonText}>Listen</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.modalNextButton}
                onPress={onNext}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={isRightAnswer ? ['#FECA57', '#FF9F43'] : ['#FFA502', '#FF6B6B']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.modalNextGradient}
                >
                  <Text style={styles.modalNextButtonText}>
                    {isLast ? 'Results' : 'Next'}
                  </Text>
                  <MaterialIcons name="arrow-forward" size={18} color="#FFFFFF" />
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

// ========== COMPLETION CARD ==========
const CompletionView = ({ score, total, onReset, onBack }) => {
  const percentage = Math.round((score / total) * 100);
  const isSuper = percentage >= 60;
  const stars = percentage >= 80 ? '⭐⭐⭐⭐⭐' : percentage >= 50 ? '⭐⭐⭐⭐' : '⭐⭐⭐';

  return (
    <View style={styles.completeContainer}>
      <LinearGradient
        colors={isSuper ? ['#FF6B6B', '#F39C12', '#4834D4'] : ['#6C5CE7', '#A29BFE', '#E17055']}
        style={styles.completeGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.completeEmojiCircle}>
          <Text style={styles.completeEmoji}>{isSuper ? '🏆' : '⭐'}</Text>
        </View>

        <Text style={styles.completeTitle}>{isSuper ? 'Quiz Champion!' : 'Super Effort!'}</Text>
        <Text style={styles.completeStars}>{stars}</Text>

        <Text style={styles.completeSubtitle}>
          You scored {score} out of {total} questions!
        </Text>

        <View style={styles.scorePill}>
          <Text style={styles.scorePillText}>{percentage}% Correct</Text>
        </View>

        <View style={styles.completeButtonsRow}>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={onReset}
            activeOpacity={0.8}
            accessibilityLabel="Play Again"
          >
            <MaterialIcons name="replay" size={22} color="#FFFFFF" />
            <Text style={styles.buttonText}>Play Again 🚀</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.homeButton}
            onPress={onBack}
            activeOpacity={0.8}
            accessibilityLabel="Exit Quiz"
          >
            <MaterialIcons name="arrow-back" size={22} color="#FFFFFF" />
            <Text style={styles.buttonText}>Exit Quiz</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </View>
  );
};

// ========== MAIN QUIZ SCREEN ==========
export default function QuizScreen({ navigation }) {
  const { width, height } = useWindowDimensions();
  const { statusBarHeight = 0, bottom: bottomInset = 0, insets, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const scale = Math.min(Math.max(width / 375, 0.85), 1.25);
  const horizontalPadding = Math.round(16 * scale);
  const isCompactHeight = height < 680;
  const headerTopPad = Math.max(
    statusBarHeight || insets?.top || (Platform.OS === 'android' ? StatusBar.currentHeight || 20 : 12),
    10,
  );
  const [questions, setQuestions] = useState(QUIZ_QUESTIONS);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [feedbackModalVisible, setFeedbackModalVisible] = useState(false);
  const [lastIsCorrect, setLastIsCorrect] = useState(false);

  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.08, duration: 900, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 900, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulseAnim]);

  const stopAllSpeech = useCallback(() => {
    SoundHelper.stop();
  }, []);

  useEffect(() => {
    SoundHelper.initTts();
    return () => {
      stopAllSpeech();
    };
  }, [stopAllSpeech]);

  const [voiceLang, setVoiceLang] = useState(
    SoundHelper.getVoiceLanguage ? SoundHelper.getVoiceLanguage() : 'en'
  );

  const toggleVoiceLanguage = useCallback(() => {
    try {
      Vibration.vibrate(10);
    } catch (e) {}
    const nextLang = voiceLang === 'en' ? 'hi' : 'en';
    setVoiceLang(nextLang);
    if (SoundHelper.setVoiceLanguage) {
      SoundHelper.setVoiceLanguage(nextLang);
    }
    stopAllSpeech();
    if (nextLang === 'hi') {
      SoundHelper.speak('हिंदी आवाज़ चुनी गई!', { language: 'hi-IN' });
    } else {
      SoundHelper.speak('English voice selected!', { language: 'en-IN' });
    }
  }, [voiceLang, stopAllSpeech]);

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
        stopAllSpeech();
      } catch (e) {}
    }
  }, [isSoundOn, stopAllSpeech]);

  const speakText = useCallback(
    text => {
      if (!text) return;
      const cleanText = String(text).trim();
      if (!cleanText) return;
      stopAllSpeech();
      SoundHelper.speak(cleanText, { language: voiceLang === 'hi' ? 'hi-IN' : 'en-IN' });
    },
    [stopAllSpeech, voiceLang],
  );

  const currentQ = questions[currentIndex] || questions[0];

  const speakCurrentQuestion = useCallback(
    qObj => {
      const q = qObj || currentQ;
      if (!q) return;
      const questionText = voiceLang === 'hi' && q.questionHi ? q.questionHi : q.question;
      if (!questionText) return;
      speakText(questionText);
    },
    [currentQ, speakText, voiceLang],
  );

  useFocusEffect(
    useCallback(() => {
      // If quiz was marked completed, reset so re-entering starts fresh from Q1
      if (isCompleted) {
        setIsCompleted(false);
        setCurrentIndex(0);
        setSelectedOption(null);
        setIsAnswered(false);
      }
      return () => {
        stopAllSpeech();
      };
    }, [isCompleted, stopAllSpeech]),
  );

  useEffect(() => {
    const unsubBlur = navigation?.addListener?.('blur', () => {
      stopAllSpeech();
    });
    const unsubBeforeRemove = navigation?.addListener?.('beforeRemove', () => {
      stopAllSpeech();
    });
    return () => {
      unsubBlur && unsubBlur();
      unsubBeforeRemove && unsubBeforeRemove();
      stopAllSpeech();
    };
  }, [navigation, stopAllSpeech]);

  const handleBack = useCallback(() => {
    stopAllSpeech();
    navigation?.goBack();
  }, [navigation, stopAllSpeech]);

  // Load questions safely - keep all 52 rich visual Nursery questions!
  const loadQuestions = useCallback(async () => {
    try {
      const data = await Promise.race([
        quizService.fetchQuestions('nursery', 'quiz'),
        new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 1200)),
      ]);
      // Only accept external questions if it has at least 50 valid nursery questions
      // Never overwrite 52 visual questions with small (e.g. 4-item) grammar fallbacks
      if (
        data &&
        Array.isArray(data) &&
        data.length >= 50 &&
        data[0].class_key === 'nursery' &&
        !data[0].question.includes('Past tense') &&
        !data[0].question.includes('Identify the adverb') &&
        !data[0].question.includes('plural of')
      ) {
        const mapped = data.map((q, idx) => ({
          id: q.id || idx,
          question: q.question,
          options: q.options || [q.option_a, q.option_b, q.option_c, q.option_d].filter(Boolean),
          correct: q.correct_answer !== undefined ? q.correct_answer : 0,
          emoji: q.emoji || '❓',
          hint: q.hint || '',
        }));
        setQuestions(mapped);
      }
    } catch (e) {
      // Keep rich default QUIZ_QUESTIONS on error or offline
    }
  }, []);

  useEffect(() => {
    loadQuestions();
  }, [loadQuestions]);

  // Load saved progress on mount
  useEffect(() => {
    let isMounted = true;
    const loadSavedProgress = async () => {
      try {
        const raw = await safeStorage.getItem(STORAGE_KEY);
        if (raw && isMounted) {
          const data = typeof raw === 'string' ? JSON.parse(raw) : raw;
          if (data) {
            const savedIndex = typeof data.currentIndex === 'number' ? data.currentIndex : 0;
            const savedScore = typeof data.score === 'number' ? data.score : 0;
            // Only resume if strictly before the last question to prevent instant completion
            if (savedIndex > 0 && savedIndex < questions.length - 1) {
              setCurrentIndex(savedIndex);
              setScore(savedScore);
            } else {
              setCurrentIndex(0);
            }
          }
        }
      } catch (err) {
        console.warn('Failed to load quiz progress:', err);
      }
    };
    loadSavedProgress();
    return () => {
      isMounted = false;
    };
  }, [questions.length]);

  const saveProgress = useCallback(async (updatedIndex, updatedScore) => {
    try {
      await safeStorage.setItem(STORAGE_KEY, {
        currentIndex: updatedIndex,
        score: updatedScore,
        lastUpdated: Date.now(),
      });
    } catch (err) {
      console.warn('Failed to save quiz progress:', err);
    }
  }, []);

  const handleSelectOption = useCallback(
    optIdx => {
      if (isAnswered) return;
      setSelectedOption(optIdx);
      setIsAnswered(true);

      const isCorrect = optIdx === currentQ.correct;
      setLastIsCorrect(isCorrect);

      let newScore = score;
      if (isCorrect) {
        newScore = score + 1;
        setScore(newScore);
        Vibration.vibrate(30);
        const cheer = voiceLang === 'hi' ? 'शाबाश! सही जवाब! सुपर स्टार!' : 'Yay! That is right! Super star!';
        speakText(cheer);
      } else {
        Vibration.vibrate(60);
        const rightAnswer = currentQ.options[currentQ.correct];
        const tryAgain = voiceLang === 'hi' ? `कोशिश अच्छी थी! सही जवाब है ${rightAnswer}!` : `Nice try! The correct answer is ${rightAnswer}!`;
        speakText(tryAgain);
      }

      saveProgress(currentIndex, newScore);
      setFeedbackModalVisible(true);
    },
    [currentIndex, currentQ, isAnswered, saveProgress, score, speakText, voiceLang],
  );

  const handleNext = useCallback(() => {
    stopAllSpeech();
    setFeedbackModalVisible(false);

    if (currentIndex < questions.length - 1) {
      const nextIndex = currentIndex + 1;
      setCurrentIndex(nextIndex);
      setSelectedOption(null);
      setIsAnswered(false);
      saveProgress(nextIndex, score);

      const nextQ = questions[nextIndex];
      if (nextQ) {
        speakCurrentQuestion(nextQ);
      }
    } else {
      setIsCompleted(true);
      Vibration.vibrate([100, 100, 200]);
      const champMsg = voiceLang === 'hi'
        ? 'बधाई हो! आपने सभी सवाल पूरे कर लिए! सुपर स्टार!'
        : 'Congratulations! You completed the quiz! Champion!';
      speakText(champMsg);
      try {
        quizService.saveProgress(null, 'nursery', 'quiz', score, questions.length);
        safeStorage.removeItem(STORAGE_KEY).catch(() => {});
      } catch (e) {}
    }
  }, [currentIndex, questions, saveProgress, score, speakCurrentQuestion, speakText, stopAllSpeech, voiceLang]);

  const handlePreviousQuestion = useCallback(() => {
    stopAllSpeech();
    setFeedbackModalVisible(false);

    if (currentIndex > 0) {
      const prevIdx = currentIndex - 1;
      setCurrentIndex(prevIdx);
      setSelectedOption(null);
      setIsAnswered(false);

      const prevQ = questions[prevIdx];
      if (prevQ) {
        speakCurrentQuestion(prevQ);
      }
    }
  }, [currentIndex, questions, speakCurrentQuestion, stopAllSpeech]);

  const handleReset = useCallback(async () => {
    stopAllSpeech();
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setScore(0);
    setIsCompleted(false);
    setFeedbackModalVisible(false);
    try {
      await safeStorage.removeItem(STORAGE_KEY);
    } catch (e) {}
    speakText(voiceLang === 'hi' ? 'चलो क्विज फिर से शुरू करते हैं!' : 'Let us start the quiz again!');
    if (questions[0]) {
      setTimeout(() => {
        speakCurrentQuestion(questions[0]);
      }, 400);
    }
  }, [questions, speakCurrentQuestion, speakText, stopAllSpeech, voiceLang]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadQuestions();
    setRefreshing(false);
  }, [loadQuestions]);

  if (isCompleted) {
    return (
      <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
        <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={true} />
        <FadeSlideIn offsetY={16} duration={340} style={{ flex: 1 }}>
          <CompletionView
            score={score}
            total={questions.length}
            onReset={handleReset}
            onBack={handleBack}
          />
        </FadeSlideIn>
        <CelebrationConfetti active={true} />
      </SafeAreaView>
    );
  }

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

        {/* Modern Nursery Master Header (Animals/Shapes Style) */}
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
                onPress={handleBack}
                style={[
                  styles.backButton,
                  {
                    width: Math.round(40 * scale),
                    height: Math.round(40 * scale),
                    borderRadius: Math.round(20 * scale),
                  },
                ]}
                activeOpacity={0.8}
                accessibilityLabel="Go back"
              >
                <MaterialIcons name="arrow-back" size={Math.round(24 * scale)} color="#6D28D9" />
              </AnimatedPressable>

              <View style={styles.headerRightActions}>
                <AnimatedPressable
                  style={styles.restartPill}
                  onPress={toggleVoiceLanguage}
                  activeOpacity={0.8}
                  accessibilityLabel="Toggle voice language"
                >
                  <Text style={{ fontSize: Math.round(12 * scale) }}>🌐</Text>
                  <Text style={[styles.restartPillText, { fontSize: Math.round(11 * scale) }]}>
                    {voiceLang.toUpperCase()}
                  </Text>
                </AnimatedPressable>

                <AnimatedPressable
                  style={[
                    styles.soundPill,
                    !isSoundOn && styles.soundPillOff,
                  ]}
                  onPress={toggleSound}
                  activeOpacity={0.8}
                  accessibilityLabel={isSoundOn ? 'Mute sound' : 'Unmute sound'}
                >
                  <MaterialIcons
                    name={isSoundOn ? 'volume-up' : 'volume-off'}
                    size={Math.round(16 * scale)}
                    color={isSoundOn ? '#FFFFFF' : '#FECACA'}
                  />
                  <Text
                    style={[
                      styles.soundPillText,
                      !isSoundOn && styles.soundPillTextOff,
                      { fontSize: Math.round(11 * scale) },
                    ]}
                  >
                    {isSoundOn ? 'Sound' : 'Muted'}
                  </Text>
                </AnimatedPressable>

                <AnimatedPressable
                  style={styles.restartPill}
                  onPress={handleReset}
                  activeOpacity={0.8}
                  accessibilityLabel="Reset quiz"
                >
                  <MaterialIcons name="refresh" size={Math.round(16 * scale)} color="#FFFFFF" />
                  <Text style={[styles.restartPillText, { fontSize: Math.round(11 * scale) }]}>
                    Reset
                  </Text>
                </AnimatedPressable>
              </View>
            </View>

            {/* Title & subtitle */}
            <View style={styles.headerTitleSection}>
              <View style={styles.headerTitleRow}>
                <Text
                  style={[styles.title, { fontSize: Math.round(19.5 * scale) }]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.75}
                >
                  🧠 Nursery Quiz
                </Text>
                <View style={styles.headerLevelPill}>
                  <Text style={styles.headerLevelPillText}>NURSERY</Text>
                </View>
              </View>
              <Text
                style={[styles.subtitle, { fontSize: Math.round(12.5 * scale) }]}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {`Question ${currentIndex + 1} of ${questions.length} • Fun Visual Challenges!`}
              </Text>
            </View>

            {/* Header Stats Strip */}
            <View style={styles.headerStatsRow}>
              <View style={styles.headerStatItem}>
                <Text style={styles.headerStatIcon}>📝</Text>
                <Text style={styles.headerStatText}>
                  {`${currentIndex + 1}/${questions.length} Quiz`}
                </Text>
              </View>
              <View style={styles.headerStatDivider} />
              <View style={styles.headerStatItem}>
                <Text style={styles.headerStatIcon}>⭐</Text>
                <Text style={styles.headerStatText}>{`${score} Score`}</Text>
              </View>
              <View style={styles.headerStatDivider} />
              <View style={styles.headerStatItem}>
                <Text style={styles.headerStatIcon}>🎯</Text>
                <Text style={styles.headerStatText}>
                  {`${Math.max(0, questions.length - (currentIndex + (isAnswered ? 1 : 0)))} Left`}
                </Text>
              </View>
            </View>
          </LinearGradient>
        </FadeSlideIn>

        <ScrollView
          style={styles.oneScreenBody}
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: 'space-between',
            paddingBottom: Math.max(bottomInset + 16, 22),
          }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <QuestionCard
            question={currentQ}
            index={currentIndex}
            total={questions.length}
            score={score}
            selectedOption={selectedOption}
            onSelect={handleSelectOption}
            isAnswered={isAnswered}
            onHearQuestion={() => speakCurrentQuestion(currentQ)}
            onNext={handleNext}
            onPrevious={currentIndex > 0 ? handlePreviousQuestion : null}
            isLast={currentIndex === questions.length - 1}
            isCompactHeight={isCompactHeight}
          />

          {/* Monkey Mascot Footer Banner */}
          <View style={[styles.screenFooterBannerWrap, { paddingHorizontal: 14, marginTop: isCompactHeight ? 6 : 10 }]}>
            <LinearGradient
              colors={['#E0E7FF', '#F3E8FF', '#FCE7F3']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0.5 }}
              style={[styles.screenFooterBanner, isCompactHeight && { minHeight: 58, paddingVertical: 6 }]}
            >
              <Image
                source={MONKEY_MASCOT}
                style={[styles.screenFooterMascot, isCompactHeight && { width: 48, height: 48 }]}
                resizeMode="contain"
              />
              <Text style={styles.screenFooterStarLeft}>⭐</Text>
              <View style={styles.screenFooterTextCol}>
                <Text style={[styles.screenFooterTitle, isCompactHeight && { fontSize: 17 }]} numberOfLines={1} adjustsFontSizeToFit>
                  <Text style={{ color: '#4F46E5' }}>Play </Text>
                  <Text style={{ color: '#EF4444' }}>Q</Text>
                  <Text style={{ color: '#F97316' }}>u</Text>
                  <Text style={{ color: '#22C55E' }}>i</Text>
                  <Text style={{ color: '#8B5CF6' }}>z</Text>
                </Text>
                <Text style={[styles.screenFooterSubtitle, isCompactHeight && { fontSize: 15 }]}>with Fun!</Text>
              </View>
              <Text style={[styles.screenFooterIconRight, isCompactHeight && { fontSize: 22 }]}>🧠</Text>
            </LinearGradient>
          </View>
        </ScrollView>
      </LinearGradient>

      {/* FEEDBACK MODAL */}
      <QuizFeedbackModal
        visible={feedbackModalVisible}
        isCorrect={lastIsCorrect}
        question={currentQ}
        onPrevious={currentIndex > 0 ? handlePreviousQuestion : null}
        onNext={handleNext}
        isLast={currentIndex === questions.length - 1}
        onHear={() => speakCurrentQuestion(currentQ)}
        onClose={() => setFeedbackModalVisible(false)}
      />
    </SafeAreaView>
  );
}

// ========== STYLES ==========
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
  background: { flex: 1 },
  header: {
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    borderBottomWidth: 1.5,
    borderBottomColor: 'rgba(255, 255, 255, 0.25)',
    elevation: 6,
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    justifyContent: 'space-between',
  },
  headerTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  headerTitleSection: {
    marginTop: 8,
    marginBottom: 2,
    width: '100%',
  },
  soundPillOff: {
    backgroundColor: 'rgba(0, 0, 0, 0.28)',
    borderColor: 'rgba(254, 202, 202, 0.45)',
  },
  soundPillTextOff: {
    color: '#FECACA',
  },
  backButton: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#DDD6FE',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerCenter: { flex: 1, marginHorizontal: 12 },
  headerTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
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
  title: {
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.2,
  },
  subtitle: {
    color: 'rgba(255, 255, 255, 0.92)',
    marginTop: 2,
    fontWeight: '600',
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  restartPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 14,
    gap: 3,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.42)',
  },
  restartPillText: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  soundPill: {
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
  soundPillText: {
    color: '#FFFFFF',
    fontWeight: '800',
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
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 30,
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

  // Question Card Styles
  questionCardContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 26,
    padding: 20,
    borderWidth: 2,
    borderColor: '#CBD5E1',
    elevation: 8,
    shadowColor: '#334155',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    borderBottomWidth: 4.5,
    borderBottomColor: '#94A3B8',
  },
  statsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  questionBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  questionBadgeEmoji: { fontSize: 13 },
  questionBadgeText: { color: '#475569', fontWeight: '800', fontSize: 12 },
  scorePillBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  scorePillEmoji: { fontSize: 13 },
  scorePillNumber: { color: '#D97706', fontWeight: '900', fontSize: 12 },
  hearQuestionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 3,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  hearQuestionText: { color: '#2563EB', fontWeight: '800', fontSize: 12 },

  // Progress Bar
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
  },
  progressBarTrack: {
    flex: 1,
    height: 10,
    backgroundColor: '#E2E8F0',
    borderRadius: 5,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 5,
  },
  progressText: {
    color: '#D97706',
    fontSize: 12,
    fontWeight: '800',
    minWidth: 34,
  },

  // Question Header
  questionEmojiBubble: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#FEF9C3',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 14,
    borderWidth: 2.8,
    borderColor: '#FDE047',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
  },
  questionEmoji: { fontSize: 40 },
  questionTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#1E293B',
    textAlign: 'center',
    marginBottom: 10,
    lineHeight: 27,
  },
  hintContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 6,
    marginBottom: 16,
    alignSelf: 'center',
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  questionHint: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#92400E',
  },

  // Options List
  optionsList: {
    gap: 10,
    marginBottom: 18,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 18,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderBottomColor: 'rgba(0, 0, 0, 0.2)',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 3,
  },
  optionLetterBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  optionLetterText: {
    fontSize: 15,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  optionText: {
    flex: 1,
    fontSize: 17,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  optionIcon: {
    marginLeft: 8,
  },

  // Navigation Buttons
  screenNavRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    width: '100%',
  },
  screenPrevButton: {
    borderRadius: 18,
    overflow: 'hidden',
    elevation: 3,
  },
  screenPrevGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 12,
    gap: 6,
  },
  screenPrevText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  screenNextButton: {
    borderRadius: 18,
    overflow: 'hidden',
    elevation: 4,
  },
  screenNextGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    gap: 8,
  },
  screenNextText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 0.3,
  },

  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 18,
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  modalContent: {
    width: '100%',
    maxWidth: 380,
  },
  modalCard: {
    borderRadius: 28,
    padding: 22,
    alignItems: 'center',
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
    elevation: 14,
  },
  modalCloseButton: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 99,
  },
  modalEmojiCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  modalFeedbackEmoji: { fontSize: 38 },
  modalTagBadge: {
    backgroundColor: 'rgba(0,0,0,0.22)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 8,
  },
  modalTagBadgeText: {
    fontSize: 13,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  modalFeedbackTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 6,
  },
  modalQuestionReviewText: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.92)',
    textAlign: 'center',
    marginBottom: 12,
  },
  modalAnswerBox: {
    backgroundColor: 'rgba(0,0,0,0.25)',
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 14,
    width: '100%',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalAnswerLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: 'rgba(255,255,255,0.7)',
    letterSpacing: 1,
    marginBottom: 4,
  },
  modalAnswerValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modalAnswerLetterBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FFD700',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalAnswerLetterText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#2C1A4A',
  },
  modalAnswerValue: {
    fontSize: 16,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  modalActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    width: '100%',
  },
  modalNavButton: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
  },
  modalHearButton: {
    flex: 1.1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.4)',
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  modalHearButtonText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  modalNextButton: {
    flex: 1.1,
    borderRadius: 16,
    overflow: 'hidden',
  },
  modalNextGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 12,
    paddingHorizontal: 10,
  },
  modalNextButtonText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },

  // Completion View
  completeContainer: {
    flex: 1,
    padding: 16,
    justifyContent: 'center',
  },
  completeGradient: {
    borderRadius: 28,
    padding: 24,
    alignItems: 'center',
    elevation: 8,
  },
  completeEmojiCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  completeEmoji: { fontSize: 48 },
  completeTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  completeStars: {
    fontSize: 24,
    marginBottom: 12,
  },
  completeSubtitle: {
    fontSize: 15,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.92)',
    marginBottom: 14,
  },
  scorePill: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    marginBottom: 24,
  },
  scorePillText: {
    fontSize: 16,
    fontWeight: '900',
    color: '#FFD700',
  },
  completeButtonsRow: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  retryButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#00B894',
    paddingVertical: 13,
    borderRadius: 18,
    gap: 6,
  },
  homeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF6B6B',
    paddingVertical: 13,
    borderRadius: 18,
    gap: 6,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },

  // ========== SINGLE-SCREEN NO-SCROLL QUIZ STYLES ==========
  compactHeaderBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 6,
  },
  compactHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 8,
    marginRight: 8,
  },
  backButtonCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 4,
  },
  compactHeaderTitle: {
    fontSize: 19,
    fontWeight: '900',
    color: '#1E1B4B',
    flexShrink: 1,
  },
  compactHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  headerActionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 4,
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  headerActionPillMuted: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  headerActionPillText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#5B21B6',
  },
  oneScreenBody: {
    flex: 1,
  },
  quizOneScreenContent: {
    flex: 1,
    justifyContent: 'space-between',
    gap: 8,
  },
  oneLineStatsBar: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 7,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  oneLineStatsText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#5B21B6',
    textAlign: 'center',
  },
  compactProgressCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 7,
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 5,
    elevation: 2,
  },
  compactProgressMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  compactProgressLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#475569',
    flex: 1,
    marginRight: 8,
  },
  compactProgressPct: {
    fontSize: 11.5,
    fontWeight: '900',
    color: '#6D28D9',
  },
  pastelQuestionCard: {
    flex: 1,
    borderRadius: 22,
    padding: 14,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    justifyContent: 'center',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.11,
    shadowRadius: 10,
    elevation: 5,
  },
  questionCardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  compactEmojiBubble: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  compactEmojiText: {
    fontSize: 28,
  },
  compactQuestionTitle: {
    fontSize: 17.5,
    fontWeight: '900',
    color: '#1E1B4B',
    lineHeight: 24,
    textAlign: 'left',
    flexShrink: 1,
  },
  compactHintPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginTop: 8,
    gap: 5,
    alignSelf: 'flex-start',
  },
  compactHintText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#92400E',
    flexShrink: 1,
  },
  optionsGrid2Col: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 8,
  },
  optionGridCard: {
    width: '48.6%',
    minHeight: 56,
    borderRadius: 18,
    borderWidth: 2,
    paddingHorizontal: 10,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  optionGridText: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '800',
  },
  fixedBottomActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  // ========== LKG-MATCHED QUIZ STYLES ==========
  lkgHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingBottom: 14,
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
  lkgHeaderBackBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#DDD6FE',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 3,
  },
  lkgHeaderCenter: {
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 8,
  },
  lkgHeaderTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  lkgHeaderLevelPill: {
    backgroundColor: '#FEF08A',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  lkgHeaderLevelPillText: {
    color: '#854D0E',
    fontSize: 9.5,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  lkgHeaderTitleBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    paddingHorizontal: 12,
    paddingVertical: 3,
    borderRadius: 16,
    borderWidth: 1.2,
    borderColor: 'rgba(255, 255, 255, 0.35)',
  },
  lkgHeaderTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  lkgHeaderSub: {
    fontSize: 11.5,
    color: '#E0E7FF',
    fontWeight: '700',
    marginTop: 3,
  },
  lkgHeaderRightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  lkgHeaderScorePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#FDE68A',
    gap: 3,
  },
  lkgHeaderScoreIcon: { fontSize: 12 },
  lkgHeaderScoreText: {
    color: '#92400E',
    fontSize: 13,
    fontWeight: '900',
  },
  lkgHeaderSoundBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.2,
    borderColor: 'rgba(255, 255, 255, 0.38)',
  },
  lkgLangBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  lkgLangSelectorBox: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 16,
    padding: 3,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  lkgLangSegmentBtn: {
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 13,
  },
  lkgLangSegmentBtnActive: {
    backgroundColor: '#4F46E5',
    elevation: 2,
  },
  lkgLangSegmentText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748B',
  },
  lkgLangSegmentTextActive: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  lkgLevelBadge: {
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 11,
    paddingVertical: 4.5,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#C7D2FE',
  },
  lkgLevelBadgeText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#4F46E5',
  },
  lkgMainFlex: {
    flex: 1,
  },
  lkgProgressContainer: {
    paddingHorizontal: 14,
    paddingTop: 8,
    paddingBottom: 7,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  lkgProgressInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  lkgProgressLabelText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },
  lkgProgressPercentText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#10B981',
  },
  lkgProgressTrack: {
    width: '100%',
    height: 8,
    backgroundColor: '#E2E8F0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  lkgProgressFill: {
    height: '100%',
    backgroundColor: '#10B981',
    borderRadius: 4,
  },
  lkgContentArea: {
    flex: 1,
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 8,
    justifyContent: 'space-between',
  },
  lkgQuestionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 14,
    borderWidth: 1.5,
    borderColor: '#E0E7FF',
    elevation: 4,
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  lkgQuestionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  lkgQBadgePill: {
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#C7D2FE',
  },
  lkgQBadgeText: {
    color: '#4338CA',
    fontSize: 12,
    fontWeight: '800',
  },
  lkgQuestionMascotBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  lkgQuestionMascotEmoji: { fontSize: 25 },
  lkgSoundListenBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    gap: 4,
    borderWidth: 1,
    borderColor: '#C7D2FE',
  },
  lkgSoundListenText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#4F46E5',
  },
  lkgQuestionMainText: {
    fontSize: 19,
    fontWeight: '800',
    color: '#0F172A',
    lineHeight: 26,
    textAlign: 'center',
    marginVertical: 2,
  },
  lkgHintToggleBtn: {
    alignSelf: 'center',
    marginTop: 8,
    paddingVertical: 4,
    paddingHorizontal: 12,
    backgroundColor: '#FFFBEB',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  lkgHintToggleText: {
    fontSize: 12,
    color: '#D97706',
    fontWeight: '800',
  },
  lkgHintBox: {
    backgroundColor: '#FFFDF0',
    padding: 9,
    borderRadius: 12,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  lkgHintBoxText: {
    fontSize: 12,
    color: '#92400E',
    fontWeight: '600',
    textAlign: 'center',
  },
  lkgOptionsSection: {
    justifyContent: 'center',
  },
  lkgPickPromptTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#475569',
    marginBottom: 7,
  },
  lkgOptions2x2Grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 9,
  },
  lkgOptionTileWrapper: {
    width: '48.3%',
    borderRadius: 20,
    elevation: 3,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 5,
  },
  lkgOptionGradient: {
    padding: 11,
    minHeight: 88,
    justifyContent: 'space-between',
    borderRadius: 20,
    borderWidth: 1.8,
  },
  lkgOptionTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  lkgOptionIndexBadge: {
    width: 26,
    height: 26,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.75)',
  },
  lkgOptionIndexText: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 12.5,
  },
  lkgBadgeCorrectCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#10B981',
    justifyContent: 'center',
    alignItems: 'center',
  },
  lkgBadgeWrongCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#EF4444',
    justifyContent: 'center',
    alignItems: 'center',
  },
  lkgBadgeStatusText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  lkgOptionLabelText: {
    fontSize: 15,
    fontWeight: '800',
    lineHeight: 20,
  },
  lkgBottomNavRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  lkgNavBackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EEF2FF',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#C7D2FE',
    minWidth: 72,
  },
  lkgNavBtnDisabled: {
    backgroundColor: '#F8FAFC',
    borderColor: '#E2E8F0',
    opacity: 0.55,
  },
  lkgNavBackBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#4F46E5',
  },
  lkgDotsTracker: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  lkgDotIndicator: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  lkgDotIndicatorCurrent: {
    backgroundColor: '#4F46E5',
    borderColor: '#3730A3',
  },
  lkgDotIndicatorText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#64748B',
  },
  lkgNavNextBtn: {
    flex: 1,
    maxWidth: 130,
    borderRadius: 18,
    overflow: 'hidden',
    elevation: 3,
  },
  lkgNavNextGrad: {
    paddingVertical: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lkgNavNextBtnText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '800',
  },
});