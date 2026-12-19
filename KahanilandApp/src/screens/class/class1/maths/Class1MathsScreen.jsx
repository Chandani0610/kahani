import SoundHelper from '../../../../utils/SoundHelper';
import classProgressService from '../../../../services/classProgressService';
import SubjectHeaderDoneButton from '../../../../components/SubjectHeaderDoneButton';
import ModernNurseryHeader from '../../../../components/ModernNurseryHeader';
import MascotFooterBanner from '../../../../components/MascotFooterBanner';
import SubjectProgressBanner from '../../../../components/SubjectProgressBanner';
import TopicUnlockBar from '../../../../components/TopicUnlockBar';
import { AnimatedPressable, FadeSlideIn } from '../../../../components/AnimatedUI';
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Vibration, Dimensions, StatusBar, BackHandler } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useScreenInsets } from '../../../../hooks/useScreenInsets';
import { moderateScale } from '../../../../utils/responsive';


const ONES_WORDS = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
const TENS_WORDS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
const numberToEnglishWord = (n) => {
  if (n === 100) return 'One Hundred';
  if (n < 20) return ONES_WORDS[n] || String(n);
  const t = Math.floor(n / 10);
  const o = n % 10;
  return o === 0 ? TENS_WORDS[t] : `${TENS_WORDS[t]}-${ONES_WORDS[o]}`;
};

const SKIP_COUNTING_SETS = [
  { label: 'By 2s', nums: [2, 4, 6, 8, 10, 12, 14, 16, 18, 20], color: '#0EA5E9' },
  { label: 'By 5s', nums: [5, 10, 15, 20, 25, 30, 35, 40, 45, 50], color: '#10B981' },
  { label: 'By 10s', nums: [10, 20, 30, 40, 50, 60, 70, 80, 90, 100], color: '#8B5CF6' },
];

const BEFORE_AFTER_PUZZLES = [
  { prompt: 'What comes BEFORE 15?', options: ['13', '14', '16'], answer: '14' },
  { prompt: 'What comes AFTER 29?', options: ['28', '30', '31'], answer: '30' },
  { prompt: 'What comes BETWEEN 44 and 46?', options: ['43', '45', '47'], answer: '45' },
];

const INDIAN_MONEY_ITEMS = [
  { value: '₹1', label: '1 Rupee Coin', emoji: '🪙', color: '#64748B' },
  { value: '₹2', label: '2 Rupees Coin', emoji: '🪙', color: '#475569' },
  { value: '₹5', label: '5 Rupees Coin', emoji: '🪙', color: '#D97706' },
  { value: '₹10', label: '10 Rupees Note', emoji: '💵', color: '#92400E' },
  { value: '₹20', label: '20 Rupees Note', emoji: '💵', color: '#EA580C' },
  { value: '₹50', label: '50 Rupees Note', emoji: '💵', color: '#0284C7' },
  { value: '₹100', label: '100 Rupees Note', emoji: '💵', color: '#7C3AED' },
];

const CLOCK_TIMES = [
  { time: '3:00', label: "3 O'Clock", emoji: '🕒', desc: 'Short hand on 3, long hand on 12' },
  { time: '6:00', label: "6 O'Clock", emoji: '🕕', desc: 'Short hand on 6, long hand on 12' },
  { time: '9:00', label: "9 O'Clock", emoji: '🕘', desc: 'Short hand on 9, long hand on 12' },
  { time: '12:00', label: "12 O'Clock", emoji: '🕛', desc: 'Both hands on 12 (Noon)' },
];

const MEASUREMENT_CARDS = [
  { title: 'Long & Short', emoji: '📏', example: 'A train 🚆 is LONG, a pencil ✏️ is SHORT.', color: '#0EA5E9' },
  { title: 'Heavy & Light', emoji: '⚖️', example: 'An elephant 🐘 is HEAVY, a feather 🪶 is LIGHT.', color: '#10B981' },
  { title: 'Tall & Short', emoji: '🦒', example: 'A giraffe 🦒 is TALL, a rabbit 🐰 is SHORT.', color: '#F59E0B' },
];

const Class1MathsScreen = ({ navigation, route }) => {
  const { statusBarHeight, bottom: bottomInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const [selectedOperation, setSelectedOperation] = useState(route?.params?.topicId || null);
  const [completedTopics, setCompletedTopics] = useState([]);

  // Hardware back button support: when inside an operation page, return to main headings overview
  useEffect(() => {
    if (!selectedOperation) return;
    const onBackPress = () => {
      setSelectedOperation(null);
      return true;
    };
    const sub = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => sub.remove();
  }, [selectedOperation]);

  useEffect(() => {
    let isMounted = true;
    classProgressService.getCompletedTopics('class1', 'maths').then((cats) => {
      if (isMounted && Array.isArray(cats)) setCompletedTopics(cats);
    });
    return () => { isMounted = false; };
  }, []);
  const [score, setScore] = useState(0);
  const [num1, setNum1] = useState(5);
  const [num2, setNum2] = useState(3);
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);
  const [currentOptions, setCurrentOptions] = useState([8, 6, 9, 7]);

  // Comparison states
  const [compareNum1, setCompareNum1] = useState(12);
  const [compareNum2, setCompareNum2] = useState(8);
  const [compareFeedback, setCompareFeedback] = useState(null);
  const [compareSelected, setCompareSelected] = useState(null);

  // Interactive spotlight states
  const [activeCountingNum, setActiveCountingNum] = useState(14);
  const [countingRangeStart, setCountingRangeStart] = useState(1);
  const [activeSkipIdx, setActiveSkipIdx] = useState(0);
  const [beforeAfterAns, setBeforeAfterAns] = useState({});
  const [orderChoice, setOrderChoice] = useState(null);
  const [wordProblemChoice, setWordProblemChoice] = useState(null);
  const [activeShape, setActiveShape] = useState(null);


  const isTopicLocked = (index, opId) => {
    if (index === 0) return false;
    const tid = String(opId);
    if (completedTopics.includes(tid)) return false;
    const prevOp = operations[index - 1];
    if (!prevOp) return false;
    return !completedTopics.includes(String(prevOp.id));
  };

  const operations = [
    {
      id: 'addition',
      name: 'Addition',
      hindiName: 'जोड़',
      icon: 'add-circle',
      color: '#FF6B6B',
      gradient: ['#FF6B6B', '#FF8E53'],
      emoji: '➕',
      description: 'Learn addition with playful sum problems, score stars and instant celebration!',
      highlight: 'Sum Problems • Visual Math • Interactive Practice',
    },
    {
      id: 'subtraction',
      name: 'Subtraction',
      hindiName: 'घटाव',
      icon: 'remove-circle',
      color: '#4ECDC4',
      gradient: ['#4ECDC4', '#26D0CE'],
      emoji: '➖',
      description: 'Practice subtraction and discover how many items are left behind!',
      highlight: 'Difference Problems • Number Skills • Instant Feedback',
    },
    {
      id: 'counting',
      name: 'Counting 1-20',
      hindiName: 'गिनती',
      icon: 'format-list-numbered',
      color: '#45B7D1',
      gradient: ['#45B7D1', '#2D98DA'],
      emoji: '🔢',
      description: 'Count numbers 1 to 20 with English and Hindi names, plus clear audio pronunciation.',
      highlight: '1 to 20 Numbers • English & Hindi Names • Voice Pronunciation',
    },
    {
      id: 'compare',
      name: 'Compare (><=)',
      hindiName: 'तुलना',
      icon: 'compare-arrows',
      color: '#FF9F43',
      gradient: ['#FF9F43', '#FF793F'],
      emoji: '⚖️',
      description: 'Compare two numbers with greater than, less than or equal to crocodile hungry mouth rule!',
      highlight: 'Greater / Less Than • Crocodile Rule • Practice Quiz',
    },
    {
      id: 'shapes',
      name: 'Shapes & 3D',
      hindiName: 'आकृतियाँ',
      icon: 'star',
      color: '#A29BFE',
      gradient: ['#A29BFE', '#6C5CE7'],
      emoji: '📐',
      description: 'Explore 2D and 3D shapes: Circle, Triangle, Cube, Cone, Cylinder and Sphere!',
      highlight: '12 Geometric Shapes • 2D & 3D Shapes • Real Examples',
    },
  ];

  const shapes = [
    { name: 'Circle (वृत्त)', emoji: '⭕', sides: 0, desc: 'Round with no corners (like a plate)' },
    { name: 'Triangle (त्रिभुज)', emoji: '🔺', sides: 3, desc: '3 straight sides (like a pizza slice)' },
    { name: 'Square (वर्ग)', emoji: '🟨', sides: 4, desc: '4 equal sides (like a carrom board)' },
    { name: 'Rectangle (आयत)', emoji: '🟩', sides: 4, desc: '2 long & 2 short sides (like a book)' },
    { name: 'Star (तारा)', emoji: '⭐', sides: 5, desc: '5 shining points (like twinkling stars)' },
    { name: 'Oval (अंडाकार)', emoji: '🥚', sides: 0, desc: 'Egg-shaped curved line (like an egg)' },
    { name: 'Diamond (समचतुर्भुज)', emoji: '💎', sides: 4, desc: 'Tilted diamond shape (like a flying kite)' },
    { name: 'Heart (दिल)', emoji: '💖', sides: 0, desc: 'Cute curved heart shape of love' },
    { name: 'Cube 3D (घन)', emoji: '🧊', sides: 6, desc: '6 square flat faces (like a playing dice)' },
    { name: 'Cone 3D (शंकु)', emoji: '🍦', sides: 1, desc: 'Pointed top and round base (like an ice cream cone)' },
    { name: 'Cylinder 3D (बेलन)', emoji: '🥫', sides: 3, desc: 'Round body with 2 flat circular ends (like a juice can)' },
    { name: 'Sphere 3D (गोला)', emoji: '⚽', sides: 0, desc: 'Perfect round 3D ball (like football & earth)' },
  ];

  // Different colors for each shape
  const shapeColors = [
    '#FF6B6B', '#FF9F43', '#FECA57', '#4ECDC4', '#A29BFE', '#EC4899', '#38BDF8', '#10B981',
    '#6366F1', '#F59E0B', '#14B8A6', '#EC4899'
  ];

  const countingData = [
    { num: 1, word: 'One', hindi: 'एक' },
    { num: 2, word: 'Two', hindi: 'दो' },
    { num: 3, word: 'Three', hindi: 'तीन' },
    { num: 4, word: 'Four', hindi: 'चार' },
    { num: 5, word: 'Five', hindi: 'पाँच' },
    { num: 6, word: 'Six', hindi: 'छह' },
    { num: 7, word: 'Seven', hindi: 'सात' },
    { num: 8, word: 'Eight', hindi: 'आठ' },
    { num: 9, word: 'Nine', hindi: 'नौ' },
    { num: 10, word: 'Ten', hindi: 'दस' },
    { num: 11, word: 'Eleven', hindi: 'ग्यारह' },
    { num: 12, word: 'Twelve', hindi: 'बारह' },
    { num: 13, word: 'Thirteen', hindi: 'तेरह' },
    { num: 14, word: 'Fourteen', hindi: 'चौदह' },
    { num: 15, word: 'Fifteen', hindi: 'पंद्रह' },
    { num: 16, word: 'Sixteen', hindi: 'सोलह' },
    { num: 17, word: 'Seventeen', hindi: 'सत्रह' },
    { num: 18, word: 'Eighteen', hindi: 'अट्ठारह' },
    { num: 19, word: 'Nineteen', hindi: 'उन्नीस' },
    { num: 20, word: 'Twenty', hindi: 'बीस' },
  ];

  // Different colors for counting numbers
  const countingColors = [
    '#FF6B6B', '#FF9F43', '#FECA57', '#4ECDC4', '#45B7D1',
    '#A29BFE', '#FF8A5C', '#00B894', '#6C5CE7', '#FD79A8',
    '#F97316', '#3B82F6', '#8B5CF6', '#10B981', '#EC4899',
    '#14B8A6', '#F59E0B', '#6366F1', '#06B6D4', '#E11D48'
  ];

  // Different colors for operation cards
  const operationColors = {
    addition: '#FF6B6B',
    subtraction: '#4ECDC4',
    counting: '#45B7D1',
    shapes: '#A29BFE'
  };

  // Different colors for option buttons
  const optionColors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#A29BFE'
  ];

  const generateQuestion = (op) => {
    let a = Math.floor(Math.random() * 9) + 1;
    let b = Math.floor(Math.random() * 9) + 1;
    if (op === 'subtraction' && a < b) {
      [a, b] = [b, a];
    }
    const ans = op === 'addition' ? a + b : a - b;
    setNum1(a);
    setNum2(b);
    setShowResult(false);
    setIsCorrect(false);
    setSelectedOption(null);
    setCurrentOptions(generateOptions(ans));
  };

  const getAnswer = (op) => {
    switch(op) {
      case 'addition': return num1 + num2;
      case 'subtraction': return num1 - num2;
      default: return 0;
    }
  };

  const generateOptions = (correctAnswer) => {
    let options = [correctAnswer];
    while (options.length < 4) {
      let randomOffset = Math.floor(Math.random() * 5) + 1;
      let newOption = correctAnswer + (Math.random() > 0.5 ? randomOffset : -randomOffset);
      if (newOption >= 0 && !options.includes(newOption)) {
        options.push(newOption);
      }
    }
    return options.sort(() => Math.random() - 0.5);
  };

  const checkAnswer = (userAnswer, correctAnswer) => {
    setSelectedOption(userAnswer);
    if (userAnswer === correctAnswer) {
      setScore((s) => s + 1);
      setIsCorrect(true);
      Vibration.vibrate(15);
      // Sound silenced per user request
    } else {
      setIsCorrect(false);
      Vibration.vibrate(25);
      // Sound silenced per user request
    }
    setShowResult(true);
    setTimeout(() => {
      generateQuestion(selectedOperation);
    }, 2000);
  };

  const generateCompareQuestion = () => {
    let a = Math.floor(Math.random() * 20) + 1;
    let b = Math.floor(Math.random() * 20) + 1;
    if (Math.random() < 0.25) {
      b = a;
    }
    setCompareNum1(a);
    setCompareNum2(b);
    setCompareFeedback(null);
    setCompareSelected(null);
  };

  const handleCompareChoice = (choice) => {
    setCompareSelected(choice);
    const correct = compareNum1 > compareNum2 ? '>' : compareNum1 < compareNum2 ? '<' : '=';
    if (choice === correct) {
      setScore(s => s + 1);
      Vibration.vibrate(15);
      // Sound silenced per user request
      setCompareFeedback({
        isCorrect: true,
        text: `🎉 Correct! ${compareNum1} is ${correct === '>' ? 'greater than' : correct === '<' ? 'less than' : 'equal to'} ${compareNum2}! ⭐`,
      });
    } else {
      Vibration.vibrate(25);
      // Sound silenced per user request
      setCompareFeedback({
        isCorrect: false,
        text: `❌ Not quite! Correct answer is: ${compareNum1} ${correct} ${compareNum2}`,
      });
    }
    setTimeout(() => {
      generateCompareQuestion();
    }, 2000);
  };

  const renderCounting = () => {
    const currentSpotlight = countingData.find((c) => c.num === activeCountingNum) || countingData[0];
    return (
      <View style={[styles.contentContainer, {
        backgroundColor: '#F0F9FF',
        borderColor: '#38BDF8',
        borderWidth: 2,
        borderRadius: 22,
        padding: 16,
      }]}>
        <Text style={[styles.contentTitle, { color: '#0284C7', marginBottom: 4 }]}>
          🔢 Counting & Number Names 1 to 20 (गिनती)
        </Text>
        <Text style={{ fontSize: 13, color: '#64748B', marginBottom: 12 }}>
          Tap any number below to hear its pronunciation and see visual stars!
        </Text>

        {/* Interactive Spotlight Card */}
        <View style={styles.countingSpotlightCard}>
          <View style={styles.countingSpotlightBadge}>
            <Text style={styles.countingSpotlightBigNum}>{currentSpotlight.num}</Text>
          </View>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={styles.countingSpotlightWord}>{currentSpotlight.word}</Text>
            <Text style={styles.countingSpotlightHindi}>{currentSpotlight.hindi} (हिंदी)</Text>
            <View style={styles.countingDotsRow}>
              {Array.from({ length: Math.min(10, currentSpotlight.num) }).map((_, i) => (
                <Text key={i} style={{ fontSize: 14 }}>⭐</Text>
              ))}
              {currentSpotlight.num > 10 && (
                <Text style={{ fontSize: 11, color: '#0284C7', fontWeight: 'bold', marginLeft: 4 }}>
                  +{currentSpotlight.num - 10} more
                </Text>
              )}
            </View>
          </View>

        </View>

        {/* 1-100 Number Range Tabs */}
        <View style={styles.rangeTabRow}>
          {[1, 21, 41, 61, 81].map((start) => (
            <TouchableOpacity
              key={start}
              style={[styles.rangeTabPill, countingRangeStart === start && styles.rangeTabPillActive]}
              onPress={() => { Vibration.vibrate(6); setCountingRangeStart(start); }}
            >
              <Text style={[styles.rangeTabText, countingRangeStart === start && styles.rangeTabTextActive]} numberOfLines={1}>
                {start}–{start + 19}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.countingGrid}>
          {Array.from({ length: 20 }, (_, idx) => countingRangeStart + idx).map((numVal) => {
            const existing = countingData.find((c) => c.num === numVal);
            const wordLabel = existing ? existing.word : numberToEnglishWord(numVal);
            const isSelected = activeCountingNum === numVal;
            return (
              <TouchableOpacity
                key={numVal}
                activeOpacity={0.75}
                onPress={() => {
                  Vibration.vibrate(8);
                  setActiveCountingNum(numVal);
                }}
                style={[
                  styles.countingBox,
                  { backgroundColor: countingColors[(numVal - 1) % countingColors.length] },
                  isSelected && { borderWidth: 3, borderColor: '#0284C7', transform: [{ scale: 1.04 }] },
                ]}
              >
                <Text style={styles.countingNumber}>{numVal}</Text>
                <Text style={styles.countingWordText} numberOfLines={1} adjustsFontSizeToFit>{wordLabel}</Text>
                {existing?.hindi ? (
                  <Text style={styles.countingHindiText}>{existing.hindi}</Text>
                ) : null}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Interactive Place Value: Tens & Ones */}
        {(() => {
          const pvNum = activeCountingNum || 14;
          const tens = Math.floor(pvNum / 10);
          const ones = pvNum % 10;
          return (
            <View style={styles.placeValueCard}>
              <Text style={styles.placeValueTitle}>🧱 Place Value of {pvNum} ({numberToEnglishWord(pvNum)})</Text>
              <View style={styles.placeValueRow}>
                <View style={styles.pvCol}>
                  <Text style={styles.pvDigit}>{tens}</Text>
                  <Text style={styles.pvLabel}>{tens === 1 ? 'Ten' : 'Tens'}</Text>
                  <Text style={styles.pvBlocks}>{'🔟'.repeat(Math.min(tens, 10)) || '—'}</Text>
                </View>
                <Text style={styles.pvPlus}>+</Text>
                <View style={styles.pvCol}>
                  <Text style={styles.pvDigit}>{ones}</Text>
                  <Text style={styles.pvLabel}>{ones === 1 ? 'One' : 'Ones'}</Text>
                  <Text style={styles.pvBlocks}>{'🟦'.repeat(ones) || '0'}</Text>
                </View>
              </View>
            </View>
          );
        })()}

        {/* Skip Counting */}
        <View style={styles.placeValueCard}>
          <Text style={styles.placeValueTitle}>🦘 Skip Counting</Text>
          <View style={styles.rangeTabRow}>
            {SKIP_COUNTING_SETS.map((sk, idx) => (
              <TouchableOpacity
                key={sk.label}
                style={[styles.rangeTabPill, activeSkipIdx === idx && { backgroundColor: sk.color, borderColor: sk.color }]}
                onPress={() => { Vibration.vibrate(6); setActiveSkipIdx(idx); }}
              >
                <Text style={[styles.rangeTabText, activeSkipIdx === idx && styles.rangeTabTextActive]}>{sk.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={styles.skipNumsWrap}>
            {SKIP_COUNTING_SETS[activeSkipIdx].nums.map((n) => (
              <View key={n} style={[styles.skipNumChip, { borderColor: SKIP_COUNTING_SETS[activeSkipIdx].color }]}>
                <Text style={[styles.skipNumText, { color: SKIP_COUNTING_SETS[activeSkipIdx].color }]}>{n}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>
    );
  };

  const renderCompare = () => (
    <View style={[styles.contentContainer, {
      backgroundColor: '#FFFBEB',
      borderColor: '#F59E0B',
      borderWidth: 2,
      borderRadius: 22,
      padding: 16,
    }]}>
      <View style={styles.scoreDisplay}>
        <Text style={[styles.scoreText, { color: '#D97706' }]}>⭐ Score: {score}</Text>

        <TouchableOpacity style={[styles.resetButton, { backgroundColor: '#F59E0B' }]} onPress={() => setScore(0)}>
          <Text style={styles.resetButtonText}>Reset</Text>
        </TouchableOpacity>
      </View>

      <Text style={[styles.contentTitle, { color: '#D97706', marginBottom: 4 }]}>
        ⚖️ Compare Numbers (बड़ा या छोटा?)
      </Text>
      <Text style={styles.compareHintText}>
        Choose &gt; (Greater), &lt; (Less), or = (Equal)
      </Text>

      <View style={styles.compareCard}>
        <View style={styles.compareNumberBox}>
          <Text style={styles.compareNumberText}>{compareNum1}</Text>
        </View>

        <View style={styles.compareSymbolBox}>
          <Text style={styles.compareSymbolText}>
            {compareSelected || '?'}
          </Text>
        </View>

        <View style={styles.compareNumberBox}>
          <Text style={styles.compareNumberText}>{compareNum2}</Text>
        </View>
      </View>

      <View style={styles.compareButtonsRow}>
        {[
          { symbol: '>', label: 'Greater (>)' },
          { symbol: '=', label: 'Equal (=)' },
          { symbol: '<', label: 'Less (<)' },
        ].map((item) => (
          <TouchableOpacity
            key={item.symbol}
            activeOpacity={0.8}
            onPress={() => handleCompareChoice(item.symbol)}
            style={[
              styles.compareChoiceButton,
              compareSelected === item.symbol && styles.compareChoiceSelected,
            ]}
          >
            <Text style={styles.compareChoiceSymbol}>{item.symbol}</Text>
            <Text style={styles.compareChoiceLabel}>{item.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {compareFeedback && (
        <View style={[styles.resultBox, { backgroundColor: compareFeedback.isCorrect ? '#E8F5E9' : '#FFEBEE', marginTop: 14 }]}>
          <Text style={[styles.resultText, { color: compareFeedback.isCorrect ? '#10B981' : '#EF4444' }]}>
            {compareFeedback.text}
          </Text>
        </View>
      )}

      <TouchableOpacity
        style={[styles.newQuestionButton, { backgroundColor: '#F59E0B', marginTop: 14 }]}
        onPress={generateCompareQuestion}
      >
        <Text style={styles.newQuestionButtonText}>New Pair 🎲</Text>
      </TouchableOpacity>

      <View style={[styles.funFactBox, { backgroundColor: '#FEF3C7', borderColor: '#FDE68A', marginTop: 14 }]}>
        <Text style={[styles.funFactTitle, { color: '#D97706' }]}>💡 Croco Tip!</Text>
        <Text style={styles.funFactText}>
          The alligator mouth &gt; always opens to eat the bigger, juicier number! 🐊
        </Text>
      </View>

      {/* Before, After & Between */}
      <View style={[styles.placeValueCard, { marginTop: 14, borderColor: '#FDE68A' }]}>
        <Text style={[styles.placeValueTitle, { color: '#D97706' }]}>🔢 Before, After & Between</Text>
        {BEFORE_AFTER_PUZZLES.map((pz, idx) => {
          const chosen = beforeAfterAns[idx];
          const ok = chosen === pz.answer;
          return (
            <View key={pz.prompt} style={styles.baPuzzleRow}>
              <Text style={styles.baPrompt}>{pz.prompt}</Text>
              <View style={styles.baOptsRow}>
                {pz.options.map((opt) => (
                  <TouchableOpacity
                    key={opt}
                    style={[
                      styles.baOptBtn,
                      chosen === opt && { backgroundColor: ok ? '#10B981' : '#EF4444' },
                    ]}
                    onPress={() => { Vibration.vibrate(6); setBeforeAfterAns((p) => ({ ...p, [idx]: opt })); }}
                  >
                    <Text style={[styles.baOptText, chosen === opt && { color: '#FFFFFF' }]}>{opt}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          );
        })}
      </View>

      {/* Ascending & Descending Order */}
      <View style={[styles.placeValueCard, { marginTop: 12, borderColor: '#FDE68A' }]}>
        <Text style={[styles.placeValueTitle, { color: '#D97706' }]}>📶 Ascending Order (Small → Big)</Text>
        <Text style={styles.baPrompt}>Arrange 18, 7, 25, 12 from smallest to biggest:</Text>
        <View style={styles.baOptsRow}>
          {['7, 12, 18, 25', '25, 18, 12, 7'].map((opt) => (
            <TouchableOpacity
              key={opt}
              style={[
                styles.baOptBtn,
                { flex: 1 },
                orderChoice === opt && { backgroundColor: opt === '7, 12, 18, 25' ? '#10B981' : '#EF4444' },
              ]}
              onPress={() => { Vibration.vibrate(6); setOrderChoice(opt); }}
            >
              <Text style={[styles.baOptText, orderChoice === opt && { color: '#FFFFFF' }]}>{opt}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
  );

  const renderShapes = () => (
    <View style={[styles.contentContainer, { 
      backgroundColor: '#FAF5FF',
      borderColor: '#A855F7',
      borderWidth: 2,
      borderRadius: 22,
      padding: 16,
    }]}>
      <Text style={[styles.contentTitle, { color: '#9333EA', marginBottom: 4 }]}>
        📐 Learn Shapes (आकृतियाँ)
      </Text>
      <Text style={{ fontSize: 13, color: '#64748B', marginBottom: 12 }}>
        Tap any 2D or 3D shape below to hear its name, sides and fun real-world examples!
      </Text>

      {shapes.map((shape, index) => {
        const isSelected = activeShape === shape.name;
        return (
          <TouchableOpacity 
            key={index} 
            activeOpacity={0.8}
            onPress={() => {
              Vibration.vibrate(8);
              setActiveShape(shape.name);
            }}
            style={[
              styles.shapeCard,
              { backgroundColor: shapeColors[index % shapeColors.length] },
              isSelected && { borderWidth: 2.5, borderColor: '#7C3AED', transform: [{ scale: 1.02 }] },
            ]}
          >
            <Text style={styles.shapeEmoji}>{shape.emoji}</Text>
            <View style={styles.shapeInfo}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Text style={styles.shapeName}>{shape.name}</Text>

              </View>
              <Text style={styles.shapeSides}>
                {shape.name.includes('Star') ? `${shape.sides} points (कोने)` : `${shape.sides} sides (भुजाएँ)`} • {shape.desc}
              </Text>
            </View>
          </TouchableOpacity>
        );
      })}

      <View style={[styles.funFactBox, { backgroundColor: '#F3E8FF', borderColor: '#E9D5FF', marginTop: 14 }]}>
        <Text style={[styles.funFactTitle, { color: '#9333EA' }]}>💡 Shapes Fun Fact!</Text>
        <Text style={styles.funFactText}>
          Shapes are everywhere around us - from the circle of the sun to the square of a window! 🌍
        </Text>
      </View>

      {/* Measurement */}
      <View style={[styles.placeValueCard, { marginTop: 14, borderColor: '#DDD6FE' }]}>
        <Text style={[styles.placeValueTitle, { color: '#7C3AED' }]}>📏 Measurement Basics</Text>
        {MEASUREMENT_CARDS.map((m) => (
          <View key={m.title} style={[styles.measureRow, { borderLeftColor: m.color }]}>
            <Text style={styles.measureTitle}>{m.emoji} {m.title}</Text>
            <Text style={styles.measureEx}>{m.example}</Text>
          </View>
        ))}
      </View>

      {/* Time - Clock Basics */}
      <View style={[styles.placeValueCard, { marginTop: 12, borderColor: '#DDD6FE' }]}>
        <Text style={[styles.placeValueTitle, { color: '#7C3AED' }]}>🕒 Time & Clock Basics</Text>
        <View style={styles.clockGrid}>
          {CLOCK_TIMES.map((c) => (
            <View key={c.time} style={styles.clockCard}>
              <Text style={styles.clockEmoji}>{c.emoji}</Text>
              <Text style={styles.clockLabel}>{c.label}</Text>
              <Text style={styles.clockDesc}>{c.desc}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Days & Months */}
      <View style={[styles.placeValueCard, { marginTop: 12, borderColor: '#DDD6FE' }]}>
        <Text style={[styles.placeValueTitle, { color: '#7C3AED' }]}>📅 7 Days & 12 Months</Text>
        <Text style={styles.measureEx}>
          Days: Mon • Tue • Wed • Thu • Fri • Sat • Sun
        </Text>
        <Text style={[styles.measureEx, { marginTop: 4 }]}>
          Months: Jan • Feb • Mar • Apr • May • Jun • Jul • Aug • Sep • Oct • Nov • Dec
        </Text>
      </View>

      {/* Indian Money */}
      <View style={[styles.placeValueCard, { marginTop: 12, borderColor: '#DDD6FE' }]}>
        <Text style={[styles.placeValueTitle, { color: '#7C3AED' }]}>🪙 Indian Money (Coins & Notes)</Text>
        <View style={styles.skipNumsWrap}>
          {INDIAN_MONEY_ITEMS.map((m) => (
            <View key={m.value} style={[styles.moneyPill, { borderColor: m.color }]}>
              <Text style={[styles.moneyVal, { color: m.color }]}>{m.emoji} {m.value}</Text>
              <Text style={styles.moneyLbl}>{m.label}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );

  const renderOperation = (op) => {
    const correctAnswer = getAnswer(op);
    const options = currentOptions;
    const opColor = op === 'addition' ? '#FF6B6B' : '#4ECDC4';
    const bgColor = op === 'addition' ? '#FFF5F5' : '#F0FDFA';
    const visualEmoji = op === 'addition' ? '🍎' : '⭐';

    return (
      <View style={[styles.contentContainer, { 
        backgroundColor: bgColor,
        borderColor: opColor,
        borderWidth: 2,
        borderRadius: 22,
        padding: 16,
      }]}>
        <View style={styles.scoreDisplay}>
          <Text style={[styles.scoreText, { color: opColor }]}>⭐ Score: {score}</Text>

          <TouchableOpacity style={[styles.resetButton, { backgroundColor: opColor }]} onPress={() => setScore(0)}>
            <Text style={styles.resetButtonText}>Reset</Text>
          </TouchableOpacity>
        </View>

        {/* Visual Math Counter: Kids can count the objects! */}
        <View style={styles.visualCounterBox}>
          <View style={styles.visualGroupWrap}>
            {Array.from({ length: Math.min(10, num1) }).map((_, i) => (
              <Text key={`v1_${i}`} style={styles.visualMathEmoji}>{visualEmoji}</Text>
            ))}
          </View>
          <View style={[styles.visualMathOpCircle, { backgroundColor: `${opColor}20` }]}>
            <Text style={[styles.visualMathOpText, { color: opColor }]}>
              {op === 'addition' ? '+' : '−'}
            </Text>
          </View>
          <View style={styles.visualGroupWrap}>
            {Array.from({ length: Math.min(10, num2) }).map((_, i) => (
              <Text key={`v2_${i}`} style={styles.visualMathEmoji}>{visualEmoji}</Text>
            ))}
          </View>
        </View>

        <Text style={[styles.questionNumber, { color: opColor }]}>
          {num1} {op === 'addition' ? '+' : '-'} {num2} = ?
        </Text>

        <View style={styles.optionsGrid}>
          {options.map((option, index) => (
            <AnimatedPressable scaleTo={0.96}
              key={index}
              style={[
                styles.optionButton,
                { backgroundColor: optionColors[index % optionColors.length] },
                selectedOption === option && showResult && isCorrect && styles.correctOption,
                selectedOption === option && showResult && !isCorrect && styles.wrongOption,
              ]}
              onPress={() => checkAnswer(option, correctAnswer)}
              disabled={showResult}
            >
              <Text style={styles.optionText}>{option}</Text>
            </AnimatedPressable>
          ))}
        </View>

        {showResult && (
          <View style={[styles.resultBox, { backgroundColor: isCorrect ? '#E8F5E9' : '#FFEBEE' }]}>
            <Text style={[styles.resultText, { color: isCorrect ? '#10B981' : '#EF4444' }]}>
              {isCorrect ? '✅ Correct! Well done! ⭐⭐⭐' : '❌ Try again!'}
            </Text>
            {!isCorrect && (
              <Text style={[styles.correctAnswerText, { color: '#FF6B6B' }]}>
                Answer: {correctAnswer}
              </Text>
            )}
          </View>
        )}

        <TouchableOpacity 
          style={[styles.newQuestionButton, { backgroundColor: opColor }]}
          onPress={() => generateQuestion(selectedOperation)}
        >
          <Text style={styles.newQuestionButtonText}>New Question</Text>
        </TouchableOpacity>

        <View style={[styles.funFactBox, { backgroundColor: `${opColor}15`, borderColor: `${opColor}30`, marginTop: 14 }]}>
          <Text style={[styles.funFactTitle, { color: opColor }]}>💡 Fun Fact</Text>
          <Text style={styles.funFactText}>
            {op === 'addition' && 'Addition combines cute fruits and stars together to find the grand total! 🍎➕🍎'}
            {op === 'subtraction' && 'Subtraction helps us take away items and count what remains behind! 🎈➖🎈'}
          </Text>
        </View>

        {op === 'addition' && (
          <View style={[styles.placeValueCard, { marginTop: 12, borderColor: '#FECACA' }]}>
            <Text style={[styles.placeValueTitle, { color: '#DC2626' }]}>🧺 Equal Groups (Intro to Multiplication)</Text>
            <Text style={styles.measureEx}>2 groups of 3 apples (🍎🍎🍎 + 🍎🍎🍎) = 6 apples!</Text>
            <Text style={[styles.placeValueTitle, { color: '#DC2626', marginTop: 10 }]}>📝 Simple Word Problem</Text>
            <Text style={styles.measureEx}>Riya has 4 mangoes 🥭. Aman gives her 3 more. How many mangoes in all?</Text>
            <View style={[styles.baOptsRow, { marginTop: 8 }]}>
              {['6', '7', '8'].map((opt) => (
                <TouchableOpacity
                  key={opt}
                  style={[
                    styles.baOptBtn,
                    wordProblemChoice === opt && { backgroundColor: opt === '7' ? '#10B981' : '#EF4444' },
                  ]}
                  onPress={() => { Vibration.vibrate(6); setWordProblemChoice(opt); }}
                >
                  <Text style={[styles.baOptText, wordProblemChoice === opt && { color: '#FFFFFF' }]}>{opt} 🥭</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}
      </View>
    );
  };

  const currentOp = operations.find((o) => o.id === selectedOperation);
  const currentOpIndex = operations.findIndex((o) => o.id === selectedOperation);

  // ==============================================================
  // PAGE 1: MAIN HEADINGS OVERVIEW PAGE (when no operation is selected)
  // ==============================================================
  if (!selectedOperation) {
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
          title={"Playful Numbers"}
          subtitle={"Addition, Subtraction, Counting & Shapes!"}
          levelLabel="CLASS 1"
          onBack={() => {
                Vibration.vibrate(10);
                navigation.goBack();
              }}
          rightActions={<SubjectHeaderDoneButton classKey="class1" subjectKey="maths" subjectName="Class 1 Maths" />}
          stats={[
            { icon: '', label: '🔢 Numbers & Sums' },
            { icon: '', label: '🎯 Practice' },
            { icon: '⭐', label: 'Class 1' },
          ]}
        />

        <ScrollView 
          style={styles.container}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max((bottomInset || 0) + 20, 36) }]}
          showsVerticalScrollIndicator={false}
        >
          <SubjectProgressBanner classKey="class1" subjectKey="maths" subjectName="Maths" />

          {/* Section Heading Banner */}
          <FadeSlideIn offsetY={10} duration={260}>
          <View style={styles.menuIntroBanner}>
            <Text style={styles.menuIntroEmoji}>🧮✨</Text>
            <View style={styles.menuIntroTextWrap}>
              <Text style={styles.menuIntroTitle}>Maths Learning Chapters</Text>
              <Text style={styles.menuIntroSubtitle}>
                Tap any heading below to open its dedicated learning page:
              </Text>
            </View>
          </View>
          </FadeSlideIn>

          {/* 5 Main Headings Cards */}
          <View style={styles.headingsCardList}>
            {operations.map((op, index) => {
              const isLocked = isTopicLocked(index, op.id);
              const isCompleted = completedTopics.includes(String(op.id));
              return (
                <FadeSlideIn key={op.id} delay={index * 45} offsetY={12}><AnimatedPressable scaleTo={0.97}
                  activeOpacity={0.88}
                  onPress={() => {
                    if (isLocked) {
                      const prevOp = index > 0 ? operations[index - 1] : null;
                      classProgressService.showLockedTopicAlert(
                        op.name,
                        prevOp?.name || 'Previous Topic'
                      );
                      return;
                    }
                    Vibration.vibrate(10);
                    setSelectedOperation(op.id);
                    if (op.id === 'addition' || op.id === 'subtraction') {
                      generateQuestion(op.id);
                    }
                  }}
                  style={[
                    styles.mainHeadingCard,
                    { borderLeftColor: op.color },
                    isLocked && styles.mainHeadingCardLocked,
                    isCompleted && styles.mainHeadingCardCompleted,
                  ]}
                >
                  <View style={styles.headingCardTop}>
                    <View style={[styles.headingIconCircle, { backgroundColor: isLocked ? '#E2E8F0' : `${op.color}18` }]}>
                      <Text style={styles.headingEmoji}>{isLocked ? '🔒' : op.emoji}</Text>
                    </View>
                    <View style={styles.headingTitleCol}>
                      <View style={styles.headingBadgeRow}>
                        <View style={[styles.chapterPill, { backgroundColor: isLocked ? '#E2E8F0' : `${op.color}20` }]}>
                          <Text style={[styles.chapterPillText, { color: isLocked ? '#64748B' : op.color }]}>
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
                        {op.name} ({op.hindiName})
                      </Text>
                      <Text style={styles.headingDescText}>{op.description}</Text>
                    </View>
                  </View>

                  <View style={styles.headingCardFooter}>
                    <View style={styles.headingHighlightRow}>
                      <Text style={styles.headingHighlightText}>⭐ {op.highlight}</Text>
                    </View>
                    <View style={[
                      styles.openPageBtn,
                      { backgroundColor: isLocked ? '#94A3B8' : (isCompleted ? '#10B981' : op.color) }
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
          <MascotFooterBanner
            prefix="Learn "
            keyword="Math"
            subtitle="with Joy!"
            rightEmoji="🔢"
            style={{ marginTop: 16, marginBottom: 8 }}
          />
        </ScrollView>
      </View>
    );
  }

  // ==============================================================
  // PAGE 2: DEDICATED OPERATION PAGE (when an operation is selected)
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
          title={`${currentOp?.name} (${currentOp?.hindiName})`}
          subtitle={currentOp?.description}
          levelLabel="CLASS 1"
          onBack={() => {
              Vibration.vibrate(10);
              setSelectedOperation(null);
            }}
          rightActions={<SubjectHeaderDoneButton classKey="class1" subjectKey="maths" subjectName="Class 1 Maths" />}
          stats={[
            { icon: '', label: '🔢 Numbers & Sums' },
            { icon: '', label: '🎯 Practice' },
            { icon: '⭐', label: 'Class 1' },
          ]}
        />

      {/* Breadcrumb Bar */}
      <View style={styles.breadcrumbBar}>
        <TouchableOpacity
          style={styles.breadcrumbBackPill}
          onPress={() => {
            Vibration.vibrate(8);
            setSelectedOperation(null);
          }}
        >
          <Icon name="arrow-back" size={15} color="#00B894" />
          <Text style={styles.breadcrumbBackPillText}>All Headings</Text>
        </TouchableOpacity>
        <Text style={styles.breadcrumbTopicInfo}>
          Heading {currentOpIndex + 1} of {operations.length}: {currentOp?.name}
        </Text>
      </View>

      <ScrollView 
        style={styles.container}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max((bottomInset || 0) + 20, 36) }]}
        showsVerticalScrollIndicator={false}
      >
        {selectedOperation === 'addition' && renderOperation('addition')}
        {selectedOperation === 'subtraction' && renderOperation('subtraction')}
        {selectedOperation === 'counting' && renderCounting()}
        {selectedOperation === 'compare' && renderCompare()}
        {selectedOperation === 'shapes' && renderShapes()}

        <TopicUnlockBar
          classKey="class1"
          subjectKey="maths"
          topicId={selectedOperation}
          topicName={currentOp?.name || selectedOperation}
          nextTopicId={
            currentOpIndex < operations.length - 1
              ? operations[currentOpIndex + 1]?.id
              : null
          }
          nextTopicName={
            currentOpIndex < operations.length - 1
              ? operations[currentOpIndex + 1]?.name
              : ''
          }
          isCompleted={completedTopics.includes(String(selectedOperation))}
          isLastTopic={currentOpIndex === operations.length - 1}
          totalTopicsCount={operations.length}
          accentColor={currentOp?.color || '#00B894'}
          canUnlock={
            completedTopics.includes(String(selectedOperation)) ||
            (selectedOperation === 'addition' ? (score >= 3) :
             selectedOperation === 'subtraction' ? (score >= 3) :
             selectedOperation === 'counting' ? true :
             selectedOperation === 'compare' ? (compareSelected !== null) :
             true)
          }
          contentProgress={
            selectedOperation === 'addition'
              ? { completed: Math.min(3, score), total: 3, label: 'Questions Solved' }
              : selectedOperation === 'subtraction'
              ? { completed: Math.min(3, score), total: 3, label: 'Questions Solved' }
              : null
          }
          lockReason={
            selectedOperation === 'addition'
              ? 'Please solve at least 3 addition questions correctly to unlock Subtraction!'
              : selectedOperation === 'subtraction'
              ? 'Please solve at least 3 subtraction questions correctly to unlock Counting!'
              : 'Please complete the math activity above before advancing!'
          }
          onComplete={(res, nextId) => {
            if (res?.completedTopics) {
              setCompletedTopics(res.completedTopics);
            } else {
              setCompletedTopics((prev) => (prev.includes(String(selectedOperation)) ? prev : [...prev, String(selectedOperation)]));
            }
            if (nextId) {
              setSelectedOperation(nextId);
              if (nextId === 'addition' || nextId === 'subtraction') {
                generateQuestion(nextId);
              }
            } else {
              setSelectedOperation(null);
            }
          }}
        />
      </ScrollView>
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
    color: '#00B894',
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
    color: '#E8F8F5',
    marginTop: 2,
    textAlign: 'center',
  },
  headerSpacer: {
    width: 38,
  },
  operationsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 6,
  },
  operationCard: {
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
  selectedOperationCard: {
    backgroundColor: '#FFFFFF',
    elevation: 5,
    shadowOpacity: 0.12,
    shadowRadius: 6,
    transform: [{ scale: 1.02 }],
  },
  opIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  operationName: {
    color: '#334155',
    fontSize: moderateScale(16.5),
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: 0.2,
  },
  contentContainer: {
    marginHorizontal: 16,
    marginTop: 6,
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
  contentTitle: {
    fontSize: moderateScale(18),
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 16,
  },
  scoreDisplay: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  scoreText: {
    fontSize: moderateScale(16),
    fontWeight: '800',
  },
  resetButton: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 12,
  },
  resetButtonText: {
    color: '#fff',
    fontSize: moderateScale(12),
    fontWeight: '700',
  },
  questionNumber: {
    fontSize: moderateScale(32),
    fontWeight: '900',
    textAlign: 'center',
    marginVertical: 14,
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  optionButton: {
    width: '48%',
    paddingVertical: 14,
    borderRadius: 16,
    marginBottom: 12,
    alignItems: 'center',
    elevation: 2,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  correctOption: {
    borderWidth: 3,
    borderColor: '#2ECC71',
    transform: [{ scale: 1.03 }],
  },
  wrongOption: {
    borderWidth: 3,
    borderColor: '#E74C3C',
    opacity: 0.8,
  },
  optionText: {
    fontSize: moderateScale(22),
    fontWeight: '800',
    color: '#FFFFFF',
  },
  resultBox: {
    alignItems: 'center',
    marginTop: 14,
    padding: 14,
    borderRadius: 16,
  },
  resultText: {
    fontSize: moderateScale(16),
    fontWeight: 'bold',
  },
  correctAnswerText: {
    fontSize: moderateScale(14),
    fontWeight: '700',
    marginTop: 4,
  },
  newQuestionButton: {
    paddingVertical: 14,
    borderRadius: 16,
    marginTop: 14,
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  newQuestionButtonText: {
    color: '#fff',
    fontSize: moderateScale(16),
    fontWeight: '800',
  },
  funFactBox: {
    backgroundColor: '#FFFBEA',
    borderWidth: 1,
    borderColor: '#FEF08A',
    padding: 14,
    borderRadius: 16,
    marginTop: 14,
  },
  funFactTitle: {
    fontSize: moderateScale(14),
    fontWeight: '800',
    marginBottom: 4,
  },
  funFactText: {
    fontSize: moderateScale(13),
    color: '#78350F',
    lineHeight: 20,
    fontWeight: '500',
  },
  countingGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  countingBox: {
    width: '30%',
    paddingVertical: 12,
    paddingHorizontal: 6,
    borderRadius: 16,
    marginBottom: 10,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  countingNumber: {
    fontSize: moderateScale(22),
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  countingWordText: {
    fontSize: moderateScale(12),
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: 2,
  },
  countingHindiText: {
    fontSize: moderateScale(11),
    color: '#FFFFFF',
    opacity: 0.9,
    marginTop: 1,
  },
  countingDots: {
    fontSize: moderateScale(13),
    color: '#FFFFFF',
    marginTop: 4,
    opacity: 0.95,
  },
  compareHintText: {
    fontSize: moderateScale(13),
    color: '#B45309',
    textAlign: 'center',
    marginBottom: 14,
    fontWeight: '600',
  },
  compareCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    marginVertical: 12,
  },
  compareNumberBox: {
    width: moderateScale(70),
    height: moderateScale(70),
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FDE68A',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  compareNumberText: {
    fontSize: moderateScale(28),
    fontWeight: '900',
    color: '#D97706',
  },
  compareSymbolBox: {
    width: moderateScale(60),
    height: moderateScale(60),
    borderRadius: 30,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#F59E0B',
  },
  compareSymbolText: {
    fontSize: moderateScale(28),
    fontWeight: '900',
    color: '#B45309',
  },
  compareButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 14,
  },
  compareChoiceButton: {
    flex: 1,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E2E8F0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
  },
  compareChoiceSelected: {
    backgroundColor: '#FEF3C7',
    borderColor: '#F59E0B',
  },
  compareChoiceSymbol: {
    fontSize: moderateScale(22),
    fontWeight: '900',
    color: '#D97706',
  },
  compareChoiceLabel: {
    fontSize: moderateScale(11),
    fontWeight: '700',
    color: '#475569',
    marginTop: 2,
  },
  shapeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 18,
    marginBottom: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  shapeEmoji: {
    fontSize: 32,
    marginRight: 14,
  },
  shapeInfo: {
    flex: 1,
  },
  shapeName: {
    fontSize: moderateScale(16),
    fontWeight: '700',
    color: '#FFFFFF',
  },
  shapeSides: {
    fontSize: moderateScale(13),
    color: '#FFFFFF',
    opacity: 0.95,
    marginTop: 2,
  },
  welcomeContainer: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 10,
    padding: 32,
    borderRadius: 24,
    alignItems: 'center',
    elevation: 2,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
  },
  welcomeEmoji: {
    fontSize: 52,
    marginBottom: 12,
  },
  welcomeText: {
    fontSize: moderateScale(20),
    fontWeight: 'bold',
    color: '#1E293B',
    textAlign: 'center',
  },
  welcomeSubtext: {
    fontSize: moderateScale(14),
    color: '#64748B',
    marginTop: 6,
    textAlign: 'center',
    lineHeight: 20,
  },
  rootContainer: {
    flex: 1,
    backgroundColor: '#ECE4FF',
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
  breadcrumbBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 11,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1.5,
    borderBottomColor: '#F1F5F9',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
  },
  breadcrumbBackPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    gap: 5,
    elevation: 1.5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 2,
  },
  breadcrumbBackPillText: {
    fontSize: moderateScale(12.5),
    fontWeight: '900',
    color: '#059669',
  },
  breadcrumbTopicInfo: {
    fontSize: moderateScale(12),
    fontWeight: '800',
    color: '#475569',
  },
  countingSpotlightCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 12,
    marginBottom: 14,
    borderWidth: 1.5,
    borderColor: '#BAE6FD',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  countingSpotlightBadge: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#0284C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  countingSpotlightWord: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
  },
  countingSpotlightHindi: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0284C7',
  },
  countingDotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginTop: 3,
  },
  countingSpotlightAudioBtn: {
    backgroundColor: '#0284C7',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 12,
    gap: 4,
  },
  countingSpotlightAudioText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  hearEquationBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  hearEquationText: {
    fontSize: 12,
    fontWeight: '800',
  },
  visualCounterBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginVertical: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 12,
  },
  visualGroupWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    maxWidth: 120,
    gap: 2,
  },
  visualMathEmoji: {
    fontSize: 20,
    marginHorizontal: 1,
  },
  visualMathOpCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shapeSpeakerIconWrap: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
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
  rangeTabRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 12,
  },
  rangeTabPill: {
    flex: 1,
    paddingVertical: 7,
    paddingHorizontal: 4,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#BAE6FD',
    alignItems: 'center',
  },
  rangeTabPillActive: {
    backgroundColor: '#0284C7',
    borderColor: '#0284C7',
  },
  rangeTabText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#0369A1',
  },
  rangeTabTextActive: {
    color: '#FFFFFF',
  },
  placeValueCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1.5,
    borderColor: '#BAE6FD',
    marginTop: 12,
  },
  placeValueTitle: {
    fontSize: 15,
    fontWeight: '900',
    color: '#0284C7',
    marginBottom: 8,
  },
  placeValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  pvCol: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    padding: 10,
  },
  pvDigit: {
    fontSize: 26,
    fontWeight: '900',
    color: '#0F172A',
  },
  pvLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: '#475569',
  },
  pvBlocks: {
    fontSize: 13,
    marginTop: 4,
    textAlign: 'center',
  },
  pvPlus: {
    fontSize: 22,
    fontWeight: '900',
    color: '#64748B',
    marginHorizontal: 8,
  },
  skipNumsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
  },
  skipNumChip: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  skipNumText: {
    fontSize: 15,
    fontWeight: '900',
  },
  baPuzzleRow: {
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    gap: 6,
  },
  baPrompt: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#1E293B',
  },
  baOptsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  baOptBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
  },
  baOptText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#334155',
  },
  measureRow: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 10,
    borderLeftWidth: 4,
    marginBottom: 8,
  },
  measureTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: '#1E293B',
  },
  measureEx: {
    fontSize: 12.5,
    color: '#475569',
    marginTop: 2,
    lineHeight: 18,
  },
  clockGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  clockCard: {
    width: '48%',
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    padding: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EDE9FE',
  },
  clockEmoji: {
    fontSize: 28,
  },
  clockLabel: {
    fontSize: 14,
    fontWeight: '900',
    color: '#5B21B6',
    marginTop: 2,
  },
  clockDesc: {
    fontSize: 11,
    color: '#475569',
    textAlign: 'center',
    marginTop: 2,
  },
  moneyPill: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 8,
    alignItems: 'center',
    minWidth: 96,
  },
  moneyVal: {
    fontSize: 15,
    fontWeight: '900',
  },
  moneyLbl: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
    marginTop: 2,
  },
});

export default Class1MathsScreen;