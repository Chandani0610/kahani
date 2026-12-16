import classProgressService from '../../../../services/classProgressService';
import SubjectHeaderDoneButton from '../../../../components/SubjectHeaderDoneButton';
import ModernNurseryHeader from '../../../../components/ModernNurseryHeader';
import MascotFooterBanner from '../../../../components/MascotFooterBanner';
import SubjectProgressBanner from '../../../../components/SubjectProgressBanner';
import TopicUnlockBar from '../../../../components/TopicUnlockBar';
import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  Vibration,
  Alert,
  Modal,
  FlatList,
  StatusBar,
  BackHandler,
} from 'react-native';

import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import SoundHelper from '../../../../utils/SoundHelper';
import { useScreenInsets } from '../../../../hooks/useScreenInsets';
import { moderateScale } from '../../../../utils/responsive';


const Class3MathsScreen = ({ navigation, route }) => {
  const { statusBarHeight, bottomInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const [selectedTopic, setSelectedTopic] = useState(route?.params?.topicId || null);
  const [completedTopics, setCompletedTopics] = useState([]);
  const [score, setScore] = useState(0);
  const [num1, setNum1] = useState(0);
  const [num2, setNum2] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);
  const [questionCount, setQuestionCount] = useState(0);
  const [expandedItem, setExpandedItem] = useState(null);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [modalContent, setModalContent] = useState(null);
  
  // Word Problems state
  const wordProblems = [
    { q: 'Riya has 25 apples. She gives 10 to her friend. How many apples does she have left?', a: 15 },
    { q: 'There are 12 students in a row. If there are 4 rows, how many students are there?', a: 48 },
    { q: 'A packet has 8 chocolates. How many chocolates are in 5 packets?', a: 40 },
    { q: 'A farmer has 36 cows. He sells 12. How many cows does he have now?', a: 24 },
    { q: 'If a book has 80 pages and you read 25 pages, how many pages are left?', a: 55 },
    { q: 'There are 45 students in a class. 18 are boys. How many are girls?', a: 27 },
    { q: 'A garden has 24 roses and 36 sunflowers. How many flowers in total?', a: 60 },
    { q: '7 friends share 42 candies equally. How many candies does each get?', a: 6 },
  ];
  
  const [currentProblem, setCurrentProblem] = useState(wordProblems[0]);
  const [completedProblems, setCompletedProblems] = useState([]);
  const [currentOptions, setCurrentOptions] = useState([]);
  const [wordProblemOptions, setWordProblemOptions] = useState([15, 20, 10, 18]);
  
  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const bounceAnim = useRef(new Animated.Value(1)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
  }, []);

  // Handle back navigation - smooth instant back
  // Load completed topics on mount
  useEffect(() => {
    let isMounted = true;
    classProgressService.getCompletedTopics('class3', 'maths').then((topics) => {
      if (isMounted && Array.isArray(topics)) {
        setCompletedTopics(topics);
      }
    });
    return () => { isMounted = false; };
  }, []);
  
  useEffect(() => {
    if (!selectedTopic) return;
    const onBackPress = () => {
      setSelectedTopic(null);
      return true;
    };
    const sub = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => sub.remove();
  }, [selectedTopic]);

  const handleBack = () => {
    if (selectedTopic) {
      setSelectedTopic(null);
      return;
    }
    try {
      SoundHelper.stop();
    } catch (_) {}
    Vibration.vibrate(10);
    navigation.goBack();
  };

  const topics = [
    { id: 'placevalue', name: '4-Digit Place Value', icon: 'pin', emoji: '🔢', color: '#4F46E5' },
    { id: 'roman', name: 'Roman Numerals', icon: 'looks-one', emoji: '🏛️', color: '#D97706' },
    { id: 'addition', name: 'Addition', icon: 'add-circle', emoji: '➕', color: '#10B981' },
    { id: 'subtraction', name: 'Subtraction', icon: 'remove-circle', emoji: '➖', color: '#EF4444' },
    { id: 'multiplication', name: 'Multiplication', icon: 'close', emoji: '✖️', color: '#3B82F6' },
    { id: 'division', name: 'Division', icon: 'exposure', emoji: '➗', color: '#F59E0B' },
    { id: 'fractions', name: 'Fractions', icon: 'pie-chart', emoji: '🍕', color: '#8B5CF6' },
    { id: 'geometry', name: 'Geometry', icon: 'straighten', emoji: '📐', color: '#EC4899' },
    { id: 'measurement', name: 'Measurement', icon: 'straighten', emoji: '📏', color: '#06B6D4' },
    { id: 'wordproblems', name: 'Word Problems', icon: 'description', emoji: '📝', color: '#F97316' },
  ];

  const generateQuestion = (op) => {
    if (op === 'wordproblems') {
      const remaining = wordProblems.filter(p => !completedProblems.some(c => c.q === p.q));
      const pool = remaining.length > 0 ? remaining : wordProblems;
      const nextProblem = pool[Math.floor(Math.random() * pool.length)];
      setCurrentProblem(nextProblem);
      setWordProblemOptions(generateOptions(nextProblem.a));
      setShowResult(false);
      setIsCorrect(false);
      setSelectedOption(null);
      setQuestionCount(prev => prev + 1);
      return;
    }

    let a, b;
    switch(op) {
      case 'addition':
        a = Math.floor(Math.random() * 100) + 1;
        b = Math.floor(Math.random() * 100) + 1;
        break;
      case 'subtraction':
        a = Math.floor(Math.random() * 100) + 50;
        b = Math.floor(Math.random() * 50) + 1;
        if (a < b) [a, b] = [b, a];
        break;
      case 'multiplication':
        a = Math.floor(Math.random() * 12) + 1;
        b = Math.floor(Math.random() * 12) + 1;
        break;
      case 'division':
        b = Math.floor(Math.random() * 12) + 1;
        a = b * (Math.floor(Math.random() * 12) + 1);
        break;
      default:
        a = 0;
        b = 0;
    }
    setNum1(a);
    setNum2(b);
    setShowResult(false);
    setIsCorrect(false);
    setSelectedOption(null);
    setQuestionCount(prev => prev + 1);
    let ans = 0;
    switch(op) {
      case 'addition': ans = a + b; break;
      case 'subtraction': ans = a - b; break;
      case 'multiplication': ans = a * b; break;
      case 'division': ans = a / b; break;
    }
    setCurrentOptions(generateOptions(ans));
  };

  const getAnswer = (op) => {
    switch(op) {
      case 'addition': return num1 + num2;
      case 'subtraction': return num1 - num2;
      case 'multiplication': return num1 * num2;
      case 'division': return num1 / num2;
      default: return 0;
    }
  };

  const generateOptions = (correctAnswer) => {
    let options = [correctAnswer];
    while (options.length < 4) {
      let offset = Math.floor(Math.random() * 15) + 2;
      let newOption = correctAnswer + (Math.random() > 0.5 ? offset : -offset);
      if (newOption >= 0 && !options.includes(newOption)) {
        options.push(newOption);
      }
    }
    return options.sort(() => Math.random() - 0.5);
  };

  const checkAnswer = (userAnswer, correctAnswer) => {
    Vibration.vibrate(10);
    setSelectedOption(userAnswer);
    if (userAnswer === correctAnswer) {
      const newScore = score + 10;
      setScore(newScore);
      const newStreak = streak + 1;
      setStreak(newStreak);
      if (newStreak > bestStreak) setBestStreak(newStreak);
      setIsCorrect(true);
      
      // Celebration animation
      Animated.sequence([
        Animated.timing(bounceAnim, {
          toValue: 1.3,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.spring(bounceAnim, {
          toValue: 1,
          friction: 3,
          useNativeDriver: true,
        }),
      ]).start();

      // Check for achievement
      if (newStreak === 5) {
        showAchievementModal('🌟 Streak Master!', 'You got 5 correct answers in a row!');
      } else if (newScore === 100) {
        showAchievementModal('🏆 Century!', 'You scored 100 points!');
      }
    } else {
      setIsCorrect(false);
      setStreak(0);
      // Shake animation for wrong answer
      Animated.sequence([
        Animated.timing(shakeAnim, {
          toValue: 10,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: -10,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: 0,
          duration: 100,
          useNativeDriver: true,
        }),
      ]).start();
    }
    setShowResult(true);
    setTimeout(() => {
      if (selectedTopic) generateQuestion(selectedTopic);
    }, 2000);
  };

  const resetQuiz = () => {
    Alert.alert(
      'Reset Quiz',
      'Are you sure you want to reset your score and progress?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Reset', 
          onPress: () => {
            setScore(0);
            setQuestionCount(0);
            setStreak(0);
            setBestStreak(0);
            setShowResult(false);
            setSelectedOption(null);
            Vibration.vibrate(20);
          },
          style: 'destructive'
        }
      ]
    );
  };

  const showAchievementModal = (title, message) => {
    setModalContent({ title, message });
    setShowModal(true);
    Vibration.vibrate([50, 100, 50, 100]);
  };


  const isTopicLocked = (index, topicId) => {
    if (index === 0) return false;
    const tid = String(topicId);
    if (completedTopics.includes(tid)) return false;
    const prevTopic = topics[index - 1];
    if (!prevTopic) return false;
    return !completedTopics.includes(String(prevTopic.id));
  };
  const TopicCard = ({ topic, index }) => {
    const isSelected = selectedTopic === topic.id;

    return (
      <View style={styles.topicCardWrapper}>
        <TouchableOpacity
          style={[
            styles.topicCard,
            isSelected && styles.topicCardSelected,
          ]}
          onPress={() => {
            if (isTopicLocked(index, topic.id)) {
              classProgressService.showLockedTopicAlert(topic.name, topics[index - 1]?.name);
              return;
            }
            Vibration.vibrate(15);
            setSelectedTopic(topic.id);
            if (topic.id !== 'fractions' && topic.id !== 'geometry' && topic.id !== 'measurement') {
              generateQuestion(topic.id);
            }
            setQuestionCount(0);
            setShowResult(false);
            setSelectedOption(null);
          }}
          activeOpacity={0.85}
        >
          <View style={[styles.topicIconCircle, { backgroundColor: `${topic.color}18` }]}>
            <Text style={styles.topicEmoji}>{topic.emoji}</Text>
          </View>
          <Text style={[styles.topicName, isSelected && styles.topicNameSelected]}>
            {topic.name} {completedTopics.includes(String(topic.id)) ? '✅' : (isTopicLocked(index, topic.id) ? '🔒' : '')}
          </Text>
          {isSelected && (
            <View style={styles.activeBadge}>
              <Icon name="check" size={12} color="#fff" />
            </View>
          )}
        </TouchableOpacity>
      </View>
    );
  };

  const renderFractions = () => (
    <Animated.View style={[styles.contentContainer, { opacity: fadeAnim }]}>
      <View style={styles.contentCard}>
        <View style={styles.contentHeader}>
          <Text style={styles.contentEmoji}>🍕</Text>
          <Text style={styles.contentTitle}>Fractions</Text>
        </View>

        <View style={styles.fractionGrid}>
          <View style={styles.fractionCard}>
            <Text style={styles.fractionDisplay}>1/2</Text>
            <View style={styles.fractionVisual}>
              <View style={[styles.fractionHalf, { backgroundColor: '#10B981' }]} />
              <View style={[styles.fractionHalf, { backgroundColor: '#E2E8F0' }]} />
            </View>
            <Text style={styles.fractionName}>One Half</Text>
          </View>
          <View style={styles.fractionCard}>
            <Text style={styles.fractionDisplay}>1/3</Text>
            <View style={styles.fractionVisual}>
              <View style={[styles.fractionThird, { backgroundColor: '#EF4444' }]} />
              <View style={[styles.fractionThird, { backgroundColor: '#E2E8F0' }]} />
              <View style={[styles.fractionThird, { backgroundColor: '#E2E8F0' }]} />
            </View>
            <Text style={styles.fractionName}>One Third</Text>
          </View>
          <View style={styles.fractionCard}>
            <Text style={styles.fractionDisplay}>1/4</Text>
            <View style={styles.fractionVisual}>
              <View style={[styles.fractionFourth, { backgroundColor: '#3B82F6' }]} />
              <View style={[styles.fractionFourth, { backgroundColor: '#E2E8F0' }]} />
              <View style={[styles.fractionFourth, { backgroundColor: '#E2E8F0' }]} />
              <View style={[styles.fractionFourth, { backgroundColor: '#E2E8F0' }]} />
            </View>
            <Text style={styles.fractionName}>One Fourth</Text>
          </View>
        </View>

        <View style={styles.fractionExample}>
          <Text style={styles.fractionExampleTitle}>📝 Equivalent Fractions:</Text>
          <Text style={styles.fractionExampleText}>1/2 = 2/4 = 3/6 = 4/8</Text>
        </View>

        <View style={styles.fractionExample}>
          <Text style={styles.fractionExampleTitle}>🎯 Practice Tip:</Text>
          <Text style={styles.fractionExampleText}>When numerator = denominator, fraction = 1</Text>
        </View>
      </View>
    </Animated.View>
  );

  const renderGeometry = () => (
    <Animated.View style={[styles.contentContainer, { opacity: fadeAnim }]}>
      <View style={styles.contentCard}>
        <View style={styles.contentHeader}>
          <Text style={styles.contentEmoji}>📐</Text>
          <Text style={styles.contentTitle}>Geometry</Text>
        </View>

        <View style={styles.geometryGrid}>
          {[
            { emoji: '⬛', name: 'Square', props: '4 equal sides' },
            { emoji: '▬', name: 'Rectangle', props: '4 sides, opposite equal' },
            { emoji: '🔺', name: 'Triangle', props: '3 sides' },
            { emoji: '⭕', name: 'Circle', props: 'No sides' },
            { emoji: '⬡', name: 'Hexagon', props: '6 sides' },
            { emoji: '⭐', name: 'Star', props: '10 sides' },
          ].map((shape, index) => (
            <View key={index} style={styles.geometryCard}>
              <Text style={styles.geometryEmoji}>{shape.emoji}</Text>
              <Text style={styles.geometryName}>{shape.name}</Text>
              <Text style={styles.geometryProps}>{shape.props}</Text>
            </View>
          ))}
        </View>

        <View style={styles.fractionExample}>
          <Text style={styles.fractionExampleTitle}>📐 2D Shapes Properties:</Text>
          <Text style={styles.fractionExampleText}>• Square: 4 equal sides, 4 corners</Text>
          <Text style={styles.fractionExampleText}>• Triangle: 3 sides, 3 corners</Text>
          <Text style={styles.fractionExampleText}>• Circle: 0 sides, 0 corners</Text>
        </View>
      </View>
    </Animated.View>
  );

  const renderMeasurement = () => (
    <Animated.View style={[styles.contentContainer, { opacity: fadeAnim }]}>
      <View style={styles.contentCard}>
        <View style={styles.contentHeader}>
          <Text style={styles.contentEmoji}>📏</Text>
          <Text style={styles.contentTitle}>Measurement</Text>
        </View>

        <View style={styles.measurementGrid}>
          {[
            { emoji: '📏', name: 'Length', unit: 'mm, cm, m, km', conversion: '1 m = 100 cm' },
            { emoji: '⚖️', name: 'Weight', unit: 'mg, g, kg', conversion: '1 kg = 1000 g' },
            { emoji: '🕐', name: 'Time', unit: 'sec, min, hr', conversion: '1 hr = 60 min' },
            { emoji: '💧', name: 'Volume', unit: 'ml, L', conversion: '1 L = 1000 ml' },
          ].map((item, index) => (
            <TouchableOpacity
              key={index}
              style={styles.measurementCard}
              onPress={() => {
                Vibration.vibrate(10);
                setExpandedItem(expandedItem === `meas_${index}` ? null : `meas_${index}`);
              }}
            >
              <Text style={styles.measurementEmoji}>{item.emoji}</Text>
              <Text style={styles.measurementName}>{item.name}</Text>
              <Text style={styles.measurementUnit}>{item.unit}</Text>
              {expandedItem === `meas_${index}` && (
                <View style={styles.measurementDetail}>
                  <Text style={styles.measurementConversion}>{item.conversion}</Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.fractionExample}>
          <Text style={styles.fractionExampleTitle}>💡 Quick Conversions:</Text>
          <Text style={styles.fractionExampleText}>• 1 km = 1000 m</Text>
          <Text style={styles.fractionExampleText}>• 1 m = 100 cm</Text>
          <Text style={styles.fractionExampleText}>• 1 kg = 1000 g</Text>
        </View>
      </View>
    </Animated.View>
  );

  const renderWordProblems = () => {
    const options = wordProblemOptions.length === 4 && wordProblemOptions.includes(currentProblem.a)
      ? wordProblemOptions
      : generateOptions(currentProblem.a);

    return (
      <Animated.View style={[styles.contentContainer, { opacity: fadeAnim }]}>
        <View style={styles.contentCard}>
          <View style={styles.contentHeader}>
            <Text style={styles.contentEmoji}>📝</Text>
            <Text style={styles.contentTitle}>Word Problems</Text>
          </View>

          <View style={styles.scoreDisplay}>
            <View style={styles.scoreLeft}>
              <Icon name="star" size={20} color="#F59E0B" />
              <Text style={styles.scoreText}>Score: {score}</Text>
            </View>
            <View style={styles.scoreRight}>
              <Text style={styles.questionCount}>Completed: {completedProblems.length}</Text>
            </View>
          </View>

          <Text style={styles.problemText}>{currentProblem.q}</Text>

          <View style={styles.optionsGrid}>
            {options.map((option, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.optionButton,
                  selectedOption === option && showResult && isCorrect && styles.correctOption,
                  selectedOption === option && showResult && !isCorrect && styles.wrongOption,
                ]}
                onPress={() => {
                  if (!showResult) {
                    checkAnswer(option, currentProblem.a);
                    if (option === currentProblem.a && !completedProblems.some(c => c.q === currentProblem.q)) {
                      setCompletedProblems(prev => [...prev, currentProblem]);
                    }
                  }
                }}
                disabled={showResult}
              >
                <Text style={styles.optionText}>{option}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {showResult && (
            <Animated.View style={[styles.resultBox, { transform: [{ scale: bounceAnim }] }]}>
              <Text style={[styles.resultText, { color: isCorrect ? '#10B981' : '#EF4444' }]}>
                {isCorrect ? '✅ Correct! Well done!' : '❌ Try again!'}
              </Text>
              {!isCorrect && (
                <Text style={styles.correctAnswerText}>Answer: {currentProblem.a}</Text>
              )}
            </Animated.View>
          )}

          <TouchableOpacity 
            style={styles.newQuestionButton}
            onPress={() => {
              Vibration.vibrate(10);
              generateQuestion('wordproblems');
            }}
          >
            <LinearGradient
              colors={['#10B981', '#059669']}
              style={styles.newQuestionGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Icon name="refresh" size={20} color="#fff" />
              <Text style={styles.newQuestionButtonText}>New Problem</Text>
            </LinearGradient>
          </TouchableOpacity>

          {completedProblems.length > 0 && (
            <TouchableOpacity 
              style={[styles.newQuestionButton, { marginTop: 10 }]}
              onPress={() => {
                setCompletedProblems([]);
                Vibration.vibrate(10);
                generateQuestion('wordproblems');
              }}
            >
              <LinearGradient
                colors={['#EF4444', '#DC2626']}
                style={styles.newQuestionGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Icon name="delete" size={20} color="#fff" />
                <Text style={styles.newQuestionButtonText}>Reset Progress</Text>
              </LinearGradient>
            </TouchableOpacity>
          )}
        </View>
      </Animated.View>
    );
  };


  // Roman Numerals Data
  const romanRules = [
    { rule: 'Rule 1: Repetition (जोड़ना)', desc: 'I, X, C can be repeated up to 3 times to add (III = 3, XX = 20, XXX = 30). V and L are NEVER repeated!', emoji: '➕' },
    { rule: 'Rule 2: Smaller on Right (जोड़)', desc: 'When a smaller Roman symbol is written to the right of a greater symbol, its value is ADDED. (VI = 5 + 1 = 6, XV = 10 + 5 = 15, XII = 12).', emoji: '➡️' },
    { rule: 'Rule 3: Smaller on Left (घटाव)', desc: 'When a smaller Roman symbol is written to the left of a greater symbol, its value is SUBTRACTED. (IV = 5 - 1 = 4, IX = 10 - 1 = 9, XL = 50 - 10 = 40, XC = 100 - 10 = 90).', emoji: '⬅️' },
  ];

  const romanSymbols = [
    { roman: 'I', hindu: '1' },
    { roman: 'V', hindu: '5' },
    { roman: 'X', hindu: '10' },
    { roman: 'L', hindu: '50' },
    { roman: 'C', hindu: '100' },
  ];

  const romanExamples = [
    { roman: 'I', hindu: 1 }, { roman: 'II', hindu: 2 }, { roman: 'III', hindu: 3 }, { roman: 'IV', hindu: 4 },
    { roman: 'V', hindu: 5 }, { roman: 'VI', hindu: 6 }, { roman: 'VII', hindu: 7 }, { roman: 'VIII', hindu: 8 },
    { roman: 'IX', hindu: 9 }, { roman: 'X', hindu: 10 }, { roman: 'XIV', hindu: 14 }, { roman: 'XIX', hindu: 19 },
    { roman: 'XX', hindu: 20 }, { roman: 'XXX', hindu: 30 }, { roman: 'XL', hindu: 40 }, { roman: 'L', hindu: 50 },
    { roman: 'LX', hindu: 60 }, { roman: 'LXX', hindu: 70 }, { roman: 'LXXX', hindu: 80 }, { roman: 'XC', hindu: 90 },
    { roman: 'C', hindu: 100 }
  ];

  // 4-Digit Place Value Data
  const placeValueExamples = [
    {
      num: 4825,
      th: 4, h: 8, t: 2, o: 5,
      expanded: '4000 + 800 + 20 + 5',
      words: 'Four Thousand Eight Hundred Twenty-Five',
    },
    {
      num: 7309,
      th: 7, h: 3, t: 0, o: 9,
      expanded: '7000 + 300 + 0 + 9',
      words: 'Seven Thousand Three Hundred Nine',
    },
    {
      num: 9062,
      th: 9, h: 0, t: 6, o: 2,
      expanded: '9000 + 0 + 60 + 2',
      words: 'Nine Thousand Sixty-Two',
    },
    {
      num: 5418,
      th: 5, h: 4, t: 1, o: 8,
      expanded: '5000 + 400 + 10 + 8',
      words: 'Five Thousand Four Hundred Eighteen',
    },
  ];

  const renderPlaceValue = () => (
    <Animated.View style={[styles.contentContainer, { opacity: fadeAnim }]}>
      <View style={styles.contentCard}>
        <View style={styles.operationHeader}>
          <Text style={styles.operationEmoji}>🔢</Text>
          <Text style={styles.contentTitle}>4-Digit Place Value</Text>
        </View>

        <Text style={{ fontSize: moderateScale(13), color: '#64748B', marginBottom: 14, lineHeight: 18 }}>
          In 4-digit numbers, each digit has a place: Thousands (Th), Hundreds (H), Tens (T), and Ones (O)!
        </Text>

        <View style={{ backgroundColor: '#EEF2FF', borderRadius: 16, padding: 14, marginBottom: 16, borderWidth: 1, borderColor: '#C7D2FE' }}>
          <Text style={{ fontSize: moderateScale(14), fontWeight: '800', color: '#4338CA', marginBottom: 6 }}>
            💡 Face Value vs Place Value:
          </Text>
          <Text style={{ fontSize: moderateScale(12), color: '#3730A3', lineHeight: 17 }}>
            • Face Value is the digit itself (Face value of 8 in 4825 is 8).\n
            • Place Value = Face Value × Position (Place value of 8 in Hundreds place is 8 × 100 = 800!).
          </Text>
        </View>

        {placeValueExamples.map((item, index) => (
          <View
            key={index}
            style={{
              backgroundColor: '#F8FAFC',
              borderRadius: 16,
              padding: 14,
              marginBottom: 14,
              borderWidth: 1,
              borderColor: '#E2E8F0',
            }}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <Text style={{ fontSize: moderateScale(20), fontWeight: '900', color: '#4F46E5' }}>{item.num}</Text>
              <Text style={{ fontSize: moderateScale(12), fontWeight: '700', color: '#64748B' }}>{item.words}</Text>
            </View>

            {/* Columns Th, H, T, O */}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 }}>
              <View style={{ flex: 1, backgroundColor: '#E0E7FF', padding: 8, borderRadius: 10, alignItems: 'center', marginHorizontal: 2 }}>
                <Text style={{ fontSize: moderateScale(10), fontWeight: '800', color: '#3730A3' }}>Thousands (Th)</Text>
                <Text style={{ fontSize: moderateScale(18), fontWeight: '900', color: '#1E1B4B' }}>{item.th}</Text>
                <Text style={{ fontSize: moderateScale(9), color: '#4338CA' }}>{item.th * 1000}</Text>
              </View>
              <View style={{ flex: 1, backgroundColor: '#FEF3C7', padding: 8, borderRadius: 10, alignItems: 'center', marginHorizontal: 2 }}>
                <Text style={{ fontSize: moderateScale(10), fontWeight: '800', color: '#92400E' }}>Hundreds (H)</Text>
                <Text style={{ fontSize: moderateScale(18), fontWeight: '900', color: '#78350F' }}>{item.h}</Text>
                <Text style={{ fontSize: moderateScale(9), color: '#B45309' }}>{item.h * 100}</Text>
              </View>
              <View style={{ flex: 1, backgroundColor: '#D1FAE5', padding: 8, borderRadius: 10, alignItems: 'center', marginHorizontal: 2 }}>
                <Text style={{ fontSize: moderateScale(10), fontWeight: '800', color: '#065F46' }}>Tens (T)</Text>
                <Text style={{ fontSize: moderateScale(18), fontWeight: '900', color: '#064E3B' }}>{item.t}</Text>
                <Text style={{ fontSize: moderateScale(9), color: '#047857' }}>{item.t * 10}</Text>
              </View>
              <View style={{ flex: 1, backgroundColor: '#FCE7F3', padding: 8, borderRadius: 10, alignItems: 'center', marginHorizontal: 2 }}>
                <Text style={{ fontSize: moderateScale(10), fontWeight: '800', color: '#9D174D' }}>Ones (O)</Text>
                <Text style={{ fontSize: moderateScale(18), fontWeight: '900', color: '#831843' }}>{item.o}</Text>
                <Text style={{ fontSize: moderateScale(9), color: '#BE185D' }}>{item.o * 1}</Text>
              </View>
            </View>

            <View style={{ backgroundColor: '#FFF', padding: 8, borderRadius: 8, borderWidth: 1, borderColor: '#CBD5E1' }}>
              <Text style={{ fontSize: moderateScale(12), color: '#334155' }}>
                <Text style={{ fontWeight: '800' }}>Expanded Form: </Text>
                {item.expanded}
              </Text>
            </View>
          </View>
        ))}
      </View>
    </Animated.View>
  );

  const renderRoman = () => (
    <Animated.View style={[styles.contentContainer, { opacity: fadeAnim }]}>
      <View style={styles.contentCard}>
        <View style={styles.operationHeader}>
          <Text style={styles.operationEmoji}>🏛️</Text>
          <Text style={styles.contentTitle}>Roman Numerals (1 to 100)</Text>
        </View>

        <Text style={{ fontSize: moderateScale(13), color: '#64748B', marginBottom: 14, lineHeight: 18 }}>
          Ancient Romans used 7 letters of the alphabet as numbers. In Class 3, we learn I, V, X, L, and C!
        </Text>

        {/* 5 Key Symbols */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-around', backgroundColor: '#FEF3C7', padding: 12, borderRadius: 14, marginBottom: 14, borderWidth: 1, borderColor: '#FDE68A' }}>
          {romanSymbols.map((s, idx) => (
            <View key={idx} style={{ alignItems: 'center' }}>
              <Text style={{ fontSize: moderateScale(22), fontWeight: '900', color: '#B45309' }}>{s.roman}</Text>
              <Text style={{ fontSize: moderateScale(12), fontWeight: '700', color: '#92400E' }}>= {s.hindu}</Text>
            </View>
          ))}
        </View>

        {/* 3 Golden Rules */}
        <Text style={{ fontSize: moderateScale(14), fontWeight: '800', color: '#1E293B', marginBottom: 8 }}>
          📜 3 Golden Rules:
        </Text>
        {romanRules.map((r, idx) => (
          <View key={idx} style={{ backgroundColor: '#F8FAFC', padding: 10, borderRadius: 12, marginBottom: 8, borderWidth: 1, borderColor: '#E2E8F0' }}>
            <Text style={{ fontSize: moderateScale(13), fontWeight: '800', color: '#D97706' }}>{r.emoji} {r.rule}</Text>
            <Text style={{ fontSize: moderateScale(12), color: '#475569', marginTop: 4 }}>{r.desc}</Text>
          </View>
        ))}

        {/* Grid of Examples */}
        <Text style={{ fontSize: moderateScale(14), fontWeight: '800', color: '#1E293B', marginTop: 10, marginBottom: 8 }}>
          🎯 Practice Chart:
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
          {romanExamples.map((ex, idx) => (
            <View
              key={idx}
              style={{
                width: '31%',
                backgroundColor: '#FFF',
                borderRadius: 12,
                padding: 10,
                marginBottom: 8,
                alignItems: 'center',
                borderWidth: 1,
                borderColor: '#E2E8F0',
                elevation: 1,
              }}
            >
              <Text style={{ fontSize: moderateScale(16), fontWeight: '900', color: '#B45309' }}>{ex.roman}</Text>
              <Text style={{ fontSize: moderateScale(12), fontWeight: '700', color: '#64748B' }}>= {ex.hindu}</Text>
            </View>
          ))}
        </View>
      </View>
    </Animated.View>
  );

  const renderOperation = (op) => {
    const correctAnswer = getAnswer(op);
    const options = currentOptions.length === 4 ? currentOptions : generateOptions(correctAnswer);
    const symbol = op === 'addition' ? '+' : op === 'subtraction' ? '-' : op === 'multiplication' ? '×' : '÷';
    const opEmoji = op === 'addition' ? '➕' : op === 'subtraction' ? '➖' : op === 'multiplication' ? '✖️' : '➗';

    return (
      <Animated.View style={[styles.contentContainer, { opacity: fadeAnim }]}>
        <View style={styles.contentCard}>
          <View style={styles.operationHeader}>
            <Text style={styles.operationEmoji}>{opEmoji}</Text>
            <Text style={styles.contentTitle}>{op.charAt(0).toUpperCase() + op.slice(1)}</Text>
          </View>

          <View style={styles.scoreDisplay}>
            <View style={styles.scoreLeft}>
              <Icon name="star" size={20} color="#F59E0B" />
              <Text style={styles.scoreText}>Score: {score}</Text>
              {streak > 0 && (
                <View style={styles.streakBadge}>
                  <Icon name="whatshot" size={16} color="#EF4444" />
                  <Text style={styles.streakText}>{streak}</Text>
                </View>
              )}
            </View>
            <View style={styles.scoreRight}>
              <Text style={styles.questionCount}>Q{questionCount}</Text>
              {bestStreak > 0 && (
                <Text style={styles.bestStreakText}>🏆 {bestStreak}</Text>
              )}
              <TouchableOpacity style={styles.resetButton} onPress={resetQuiz}>
                <Icon name="refresh" size={16} color="#EF4444" />
                <Text style={styles.resetButtonText}>Reset</Text>
              </TouchableOpacity>
            </View>
          </View>

          <Animated.View 
            style={[
              styles.questionBox, 
              { 
                transform: [
                  { scale: bounceAnim },
                  { translateX: shakeAnim }
                ] 
              }
            ]}
          >
            <Text style={styles.questionNumber}>
              {num1} {symbol} {num2} = ?
            </Text>
          </Animated.View>

          <View style={styles.optionsGrid}>
            {options.map((option, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.optionButton,
                  selectedOption === option && showResult && isCorrect && styles.correctOption,
                  selectedOption === option && showResult && !isCorrect && styles.wrongOption,
                ]}
                onPress={() => checkAnswer(option, correctAnswer)}
                disabled={showResult}
              >
                <Text style={styles.optionText}>{option}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {showResult && (
            <Animated.View style={[styles.resultBox, { transform: [{ scale: bounceAnim }] }]}>
              <Text style={[styles.resultText, { color: isCorrect ? '#10B981' : '#EF4444' }]}>
                {isCorrect ? '✅ Correct! Well done! 🎉' : '❌ Try again!'}
              </Text>
              {!isCorrect && (
                <Text style={styles.correctAnswerText}>Answer: {correctAnswer}</Text>
              )}
            </Animated.View>
          )}

          <TouchableOpacity 
            style={styles.newQuestionButton}
            onPress={() => {
              Vibration.vibrate(10);
              generateQuestion(selectedTopic);
            }}
          >
            <LinearGradient
              colors={['#10B981', '#059669']}
              style={styles.newQuestionGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Icon name="refresh" size={20} color="#fff" />
              <Text style={styles.newQuestionButtonText}>New Question</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </Animated.View>
    );
  };

    const currentTopic = topics.find((t) => t.id === selectedTopic);
  const currentTopicIndex = topics.findIndex((t) => t.id === selectedTopic);

  // PAGE 1: MAIN HEADINGS OVERVIEW PAGE
  if (!selectedTopic) {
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
        <ModernNurseryHeader
          title={"Class 3 Maths"}
          subtitle={"Let's practice maths with fun! 🌟"}
          levelLabel="CLASS 3"
          onBack={handleBack}
          rightActions={<SubjectHeaderDoneButton classKey="class3" subjectKey="maths" subjectName="Class 3 Maths" />}
          stats={[
            { icon: '', label: '🔢 Numbers & Sums' },
            { icon: '', label: '🎯 Practice' },
            { icon: '⭐', label: 'Class 3' },
          ]}
        />

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.scrollContent, { paddingBottom: 40 }]}>
          <SubjectProgressBanner classKey="class3" subjectKey="maths" subjectName="Maths" />

          <View style={styles.menuIntroBanner}>
            <Text style={styles.menuIntroEmoji}>🧮✨</Text>
            <View style={styles.menuIntroTextWrap}>
              <Text style={styles.menuIntroTitle}>Maths Learning Chapters</Text>
              <Text style={styles.menuIntroSubtitle}>Tap any heading below to open its dedicated learning page:</Text>
            </View>
          </View>

          <View style={styles.headingsCardList}>
            {topics.map((topic, index) => {
              const isLocked = isTopicLocked(index, topic.id);
              const isCompleted = completedTopics.includes(String(topic.id));
              const chipColor = topic.color || '#10B981';
              return (
                <TouchableOpacity
                  key={topic.id}
                  activeOpacity={0.88}
                  onPress={() => {
                    if (isLocked) {
                      const prevTopic = index > 0 ? topics[index - 1] : null;
                      classProgressService.showLockedTopicAlert(topic.name, prevTopic?.name || 'Previous Topic');
                      return;
                    }
                    Vibration.vibrate(10);
                    setSelectedTopic(topic.id);
                  }}
                  style={[
                    styles.mainHeadingCard,
                    { borderLeftColor: chipColor },
                    isLocked && styles.mainHeadingCardLocked,
                    isCompleted && styles.mainHeadingCardCompleted,
                  ]}
                >
                  <View style={styles.headingCardTop}>
                    <View style={[styles.headingIconCircle, { backgroundColor: isLocked ? '#E2E8F0' : `${chipColor}18` }]}>
                      <Text style={styles.headingEmoji}>{isLocked ? '🔒' : topic.emoji}</Text>
                    </View>
                    <View style={styles.headingTitleCol}>
                      <View style={styles.headingBadgeRow}>
                        <View style={[styles.chapterPill, { backgroundColor: isLocked ? '#E2E8F0' : `${chipColor}20` }]}>
                          <Text style={[styles.chapterPillText, { color: isLocked ? '#64748B' : chipColor }]}>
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
                        {topic.name} {topic.hindiName ? `(${topic.hindiName})` : ''}
                      </Text>
                      <Text style={styles.headingDescText}>{topic.desc || topic.description || ''}</Text>
                    </View>
                  </View>

                  <View style={styles.headingCardFooter}>
                    <View style={styles.headingHighlightRow}>
                      <Text style={styles.headingHighlightText}>⭐ {topic.highlight || topic.name}</Text>
                    </View>
                    <View style={[
                      styles.openPageBtn,
                      { backgroundColor: isLocked ? '#94A3B8' : (isCompleted ? '#10B981' : chipColor) }
                    ]}>
                      <Text style={styles.openPageBtnText}>
                        {isLocked ? 'Locked 🔒' : (isCompleted ? 'Review Page ➔' : 'Open Page ➔')}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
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

  // PAGE 2: DEDICATED MATHS TOPIC DETAIL PAGE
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
      <ModernNurseryHeader
          title={"Class 3 Maths"}
          subtitle={"Let's practice maths with fun! 🌟"}
          levelLabel="CLASS 3"
          onBack={handleBack}
          rightActions={<SubjectHeaderDoneButton classKey="class3" subjectKey="maths" subjectName="Class 3 Maths" />}
          stats={[
            { icon: '', label: '🔢 Numbers & Sums' },
            { icon: '', label: '🎯 Practice' },
            { icon: '⭐', label: 'Class 3' },
          ]}
        />

      {/* Breadcrumb Bar */}
      <View style={styles.breadcrumbBar}>
        <TouchableOpacity
          style={styles.breadcrumbBackPill}
          onPress={() => {
            Vibration.vibrate(8);
            setSelectedTopic(null);
          }}
        >
          <Icon name="arrow-back" size={15} color="#10B981" />
          <Text style={[styles.breadcrumbBackPillText, { color: '#10B981' }]}>All Headings</Text>
        </TouchableOpacity>
        <Text style={styles.breadcrumbTopicInfo}>
          Heading {currentTopicIndex + 1} of {topics.length}: {currentTopic?.name}
        </Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max(bottomInset + 20, 32) }]}
      >
        <SubjectProgressBanner classKey="class3" subjectKey="maths" subjectName="Maths" />
        {/* Topics Grid */}
        <View style={styles.topicsGrid}>
          {topics.map((topic, index) => (
            <TopicCard key={topic.id} topic={topic} index={index} />
          ))}
        </View>

        {/* Content */}
        {selectedTopic === 'placevalue' && renderPlaceValue()}
        {selectedTopic === 'roman' && renderRoman()}
        {selectedTopic === 'addition' && renderOperation('addition')}
        {selectedTopic === 'subtraction' && renderOperation('subtraction')}
        {selectedTopic === 'multiplication' && renderOperation('multiplication')}
        {selectedTopic === 'division' && renderOperation('division')}
        {selectedTopic === 'fractions' && renderFractions()}
        {selectedTopic === 'geometry' && renderGeometry()}
        {selectedTopic === 'measurement' && renderMeasurement()}
        {selectedTopic === 'wordproblems' && renderWordProblems()}

        {!selectedTopic && (
          <Animated.View style={[styles.welcomeContainer, { opacity: fadeAnim }]}>
            <View style={styles.welcomeCard}>
              <Text style={styles.welcomeEmoji}>🧮</Text>
              <Text style={styles.welcomeText}>Welcome to Maths Class!</Text>
              <Text style={styles.welcomeSubtext}>Select a topic to start practicing 🚀</Text>
              {bestStreak > 0 && (
                <Text style={styles.welcomeSubtext}>Best Streak: 🔥 {bestStreak}</Text>
              )}
            </View>
          </Animated.View>
        )}
      
        
        {selectedTopic && (
          <TopicUnlockBar
            classKey="class3"
            subjectKey="maths"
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
            accentColor={topics.find((t) => t.id === selectedTopic)?.color || '#10B981'}
            onComplete={(res, nextId) => {
              if (res?.completedTopics) {
                setCompletedTopics(res.completedTopics);
              } else {
                setCompletedTopics((prev) => (prev.includes(String(selectedTopic)) ? prev : [...prev, String(selectedTopic)]));
              }
              if (nextId) {
                setSelectedTopic(nextId);
                if (nextId !== 'fractions' && nextId !== 'geometry' && nextId !== 'measurement') {
                  generateQuestion(nextId);
                }
                setQuestionCount(0);
                setShowResult(false);
              }
            }}
          />
        )}
      
        </ScrollView>

      {/* Achievement Modal */}
      <Modal
        transparent
        visible={showModal}
        animationType="fade"
        onRequestClose={() => setShowModal(false)}
      >
        <View style={styles.modalOverlay}>
          <Animated.View style={[styles.modalContent, { transform: [{ scale: bounceAnim }] }]}>
            <LinearGradient
              colors={['#10B981', '#059669']}
              style={styles.modalGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Text style={styles.modalEmoji}>🎉</Text>
              <Text style={styles.modalTitle}>{modalContent?.title}</Text>
              <Text style={styles.modalMessage}>{modalContent?.message}</Text>
              <TouchableOpacity 
                style={styles.modalButton}
                onPress={() => setShowModal(false)}
              >
                <Text style={styles.modalButtonText}>Awesome! 👏</Text>
              </TouchableOpacity>
            </LinearGradient>
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({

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

  container: {
    flex: 1,
    backgroundColor: '#ECE4FF',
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
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTextContainer: {
    flex: 1,
    alignItems: 'center',
  },
  headerSpacer: {
    width: 42,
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
    color: '#fff',
    fontSize: moderateScale(11),
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  title: {
    fontSize: moderateScale(22),
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: moderateScale(13),
    color: 'rgba(255, 255, 255, 0.9)',
    marginTop: 2,
    textAlign: 'center',
  },
  headerStats: {
    flexDirection: 'row',
    marginTop: 6,
    gap: 12,
    justifyContent: 'center',
  },
  headerStat: {
    color: '#fff',
    fontSize: moderateScale(12),
    fontWeight: '700',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  scrollContent: {
    width: '100%',
    maxWidth: 860,
    alignSelf: 'center',
    paddingBottom: 30,
  },
  topicsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    padding: 16,
  },
  topicCardWrapper: {
    width: '48%',
    marginBottom: 12,
  },
  topicCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 90,
    position: 'relative',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  topicCardSelected: {
    borderColor: '#10B981',
    borderWidth: 2,
    backgroundColor: '#F0FDF4',
  },
  topicIconCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  topicEmoji: {
    fontSize: moderateScale(22),
  },
  topicName: {
    fontSize: moderateScale(16),
    fontWeight: '800',
    color: '#1E293B',
    textAlign: 'center',
    letterSpacing: 0.2,
  },
  topicNameSelected: {
    color: '#10B981',
    fontWeight: '900',
  },
  activeBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#10B981',
    justifyContent: 'center',
    alignItems: 'center',
  },
  contentContainer: {
    marginHorizontal: 16,
    marginBottom: 16,
  },
  contentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
  },
  contentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  contentEmoji: {
    fontSize: moderateScale(26),
    marginRight: 10,
  },
  contentTitle: {
    fontSize: moderateScale(18),
    fontWeight: 'bold',
    color: '#0F172A',
  },
  operationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  operationEmoji: {
    fontSize: moderateScale(26),
    marginRight: 10,
  },
  scoreDisplay: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  scoreLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  scoreRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  scoreText: {
    fontSize: moderateScale(14),
    fontWeight: 'bold',
    color: '#059669',
    marginLeft: 4,
  },
  streakBadge: {
    flexDirection: 'row',
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    alignItems: 'center',
  },
  streakText: {
    color: '#EF4444',
    fontSize: moderateScale(12),
    fontWeight: 'bold',
    marginLeft: 2,
  },
  bestStreakText: {
    color: '#F59E0B',
    fontSize: moderateScale(13),
    fontWeight: 'bold',
  },
  questionCount: {
    fontSize: moderateScale(13),
    color: '#64748B',
    fontWeight: '600',
  },
  resetButton: {
    flexDirection: 'row',
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignItems: 'center',
  },
  resetButtonText: {
    color: '#EF4444',
    fontSize: moderateScale(12),
    fontWeight: '600',
    marginLeft: 3,
  },
  questionBox: {
    backgroundColor: '#F8FAFC',
    padding: 18,
    borderRadius: 14,
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  questionNumber: {
    fontSize: moderateScale(30),
    fontWeight: 'bold',
    color: '#0F172A',
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  optionButton: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
  },
  correctOption: {
    backgroundColor: '#DCFCE7',
    borderColor: '#22C55E',
  },
  wrongOption: {
    backgroundColor: '#FEE2E2',
    borderColor: '#EF4444',
  },
  optionText: {
    fontSize: moderateScale(18),
    fontWeight: '600',
    color: '#1E293B',
  },
  resultBox: {
    alignItems: 'center',
    marginTop: 12,
    padding: 12,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  resultText: {
    fontSize: moderateScale(16),
    fontWeight: 'bold',
  },
  correctAnswerText: {
    fontSize: moderateScale(14),
    color: '#64748B',
    marginTop: 4,
  },
  newQuestionButton: {
    marginTop: 14,
    borderRadius: 12,
    overflow: 'hidden',
  },
  newQuestionGradient: {
    flexDirection: 'row',
    padding: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  newQuestionButtonText: {
    color: '#fff',
    fontSize: moderateScale(15),
    fontWeight: '600',
    marginLeft: 8,
  },
  fractionGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 15,
  },
  fractionCard: {
    alignItems: 'center',
    flex: 1,
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 12,
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  fractionDisplay: {
    fontSize: moderateScale(18),
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 6,
  },
  fractionVisual: {
    flexDirection: 'row',
    width: 70,
    height: 26,
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: 6,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  fractionHalf: {
    flex: 1,
    height: '100%',
  },
  fractionThird: {
    flex: 1,
    height: '100%',
  },
  fractionFourth: {
    flex: 1,
    height: '100%',
  },
  fractionName: {
    fontSize: moderateScale(12),
    color: '#64748B',
    fontWeight: '500',
  },
  fractionExample: {
    backgroundColor: '#F8FAFC',
    padding: 14,
    borderRadius: 12,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  fractionExampleTitle: {
    fontSize: moderateScale(13),
    fontWeight: 'bold',
    color: '#0F172A',
  },
  fractionExampleText: {
    fontSize: moderateScale(13),
    color: '#059669',
    marginTop: 4,
    lineHeight: 20,
  },
  geometryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  geometryCard: {
    width: '31%',
    backgroundColor: '#F8FAFC',
    padding: 10,
    borderRadius: 12,
    marginBottom: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  geometryEmoji: {
    fontSize: moderateScale(26),
  },
  geometryName: {
    fontSize: moderateScale(12),
    fontWeight: '600',
    color: '#1E293B',
    marginTop: 4,
  },
  geometryProps: {
    fontSize: moderateScale(10),
    color: '#64748B',
    textAlign: 'center',
    marginTop: 2,
  },
  measurementGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  measurementCard: {
    width: '48%',
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  measurementEmoji: {
    fontSize: moderateScale(26),
  },
  measurementName: {
    fontSize: moderateScale(13),
    fontWeight: '600',
    color: '#1E293B',
    marginTop: 4,
  },
  measurementUnit: {
    fontSize: moderateScale(11),
    color: '#64748B',
    marginTop: 2,
  },
  measurementDetail: {
    marginTop: 4,
  },
  measurementConversion: {
    fontSize: moderateScale(11),
    color: '#059669',
    fontWeight: '600',
  },
  problemText: {
    fontSize: moderateScale(16),
    color: '#0F172A',
    marginBottom: 16,
    textAlign: 'center',
    lineHeight: 24,
    fontWeight: '500',
  },
  welcomeContainer: {
    marginHorizontal: 16,
    marginTop: 10,
  },
  welcomeCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 32,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  welcomeEmoji: {
    fontSize: moderateScale(50),
    marginBottom: 10,
  },
  welcomeText: {
    fontSize: moderateScale(20),
    fontWeight: 'bold',
    color: '#0F172A',
  },
  welcomeSubtext: {
    fontSize: moderateScale(14),
    color: '#64748B',
    marginTop: 6,
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '85%',
    borderRadius: 20,
    overflow: 'hidden',
  },
  modalGradient: {
    padding: 28,
    alignItems: 'center',
  },
  modalEmoji: {
    fontSize: moderateScale(50),
    marginBottom: 10,
  },
  modalTitle: {
    fontSize: moderateScale(22),
    fontWeight: 'bold',
    color: '#fff',
  },
  modalMessage: {
    fontSize: moderateScale(15),
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 20,
  },
  modalButton: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  modalButtonText: {
    color: '#fff',
    fontSize: moderateScale(15),
    fontWeight: 'bold',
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

export default Class3MathsScreen;