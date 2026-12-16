import TopicUnlockBar from '../../../../components/TopicUnlockBar';
import { AnimatedPressable, FadeSlideIn } from '../../../../components/AnimatedUI';
import SubjectHeaderDoneButton from '../../../../components/SubjectHeaderDoneButton';
import ModernNurseryHeader from '../../../../components/ModernNurseryHeader';
import MascotFooterBanner from '../../../../components/MascotFooterBanner';
import SubjectProgressBanner from '../../../../components/SubjectProgressBanner';
import classProgressService from '../../../../services/classProgressService';
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Vibration, Dimensions, StatusBar, Alert,
  BackHandler,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useScreenInsets } from '../../../../hooks/useScreenInsets';
import { moderateScale } from '../../../../utils/responsive';


const Class4MathsScreen = ({ navigation, route }) => {
  const { statusBarHeight, bottom: bottomInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const [selectedTopic, setSelectedTopic] = useState(route?.params?.topicId || null);
  const [completedTopics, setCompletedTopics] = useState([]);
  const [score, setScore] = useState(0);
  const [num1, setNum1] = useState(0);
  const [num2, setNum2] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);
  const [currentOptions, setCurrentOptions] = useState([]);
  const wordProblemsList = [
    { q: 'A fruit seller had 234 apples. He sold 123 apples. How many apples are left?', a: 111 },
    { q: 'There are 24 students in a class. Each student needs 5 notebooks. How many notebooks are needed?', a: 120 },
    { q: 'A garden has 156 flowers. 48 flowers are red. How many flowers are not red?', a: 108 },
    { q: 'A shopkeeper has 250 chocolates. He packs them in boxes of 10. How many boxes does he need?', a: 25 },
  ];
  const [currentWordProblem, setCurrentWordProblem] = useState(wordProblemsList[0]);
  const [wordProblemOptions, setWordProblemOptions] = useState([111, 125, 95, 118]);

  // Handle back navigation - INSTANT BACK WITHOUT ANY POPUP
  // Load completed topics on mount
  useEffect(() => {
    let isMounted = true;
    classProgressService.getCompletedTopics('class4', 'maths').then((topics) => {
      if (isMounted && Array.isArray(topics)) {
        setCompletedTopics(topics);
      }
    });
    return () => { isMounted = false; };
  }, []);

  const isTopicLocked = (index, topicId) => {
    if (index === 0) return false;
    const tid = String(topicId);
    if (completedTopics.includes(tid)) return false;
    const prevTopic = topics[index - 1];
    if (!prevTopic) return false;
    return !completedTopics.includes(String(prevTopic.id));
  };
  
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
    Vibration.vibrate(10);
    navigation.goBack(); // Directly go back without any alert or popup
  };
  
  const topics = [
    { id: 'factors', name: 'Factors & Primes', icon: 'grid-on', color: '#4F46E5', lightColor: '#EEF2FF' },
    { id: 'perimeter_area', name: 'Perimeter & Area', icon: 'crop-square', color: '#D97706', lightColor: '#FEF3C7' },
    { id: 'addition', name: 'Addition', icon: 'add-circle', color: '#27AE60', lightColor: '#D5F5E3' },
    { id: 'subtraction', name: 'Subtraction', icon: 'remove-circle', color: '#E74C3C', lightColor: '#FDEDEC' },
    { id: 'multiplication', name: 'Multiplication', icon: 'close', color: '#2980B9', lightColor: '#EBF5FB' },
    { id: 'division', name: 'Division', icon: 'exposure', color: '#E67E22', lightColor: '#FDEBD0' },
    { id: 'fractions', name: 'Fractions', icon: 'pie-chart', color: '#8E44AD', lightColor: '#F4ECF7' },
    { id: 'decimals', name: 'Decimals', icon: 'numbers', color: '#1ABC9C', lightColor: '#E8F8F5' },
    { id: 'geometry', name: 'Geometry', icon: 'straighten', color: '#F39C12', lightColor: '#FCF3CF' },
    { id: 'wordproblems', name: 'Word Problems', icon: 'description', color: '#E67E22', lightColor: '#FDEBD0' },
  ];

  // Different colors for addition options
  const additionColors = [
    '#FF6B6B', '#FF4757', '#FF6348', '#FF7F50', '#FFA502',
    '#FF9F43', '#FECA57', '#FFD93D', '#FFEAA7', '#F6E58D',
    '#4ECDC4', '#45B7D1', '#54A0FF', '#2ED573', '#7BED9F',
    '#70A1FF', '#1E90FF', '#00CEC9', '#55EFC4', '#00B894',
    '#A29BFE', '#6C5CE7', '#FD79A8', '#DDA0DD', '#FF9FF3',
    '#F368E0', '#E17055', '#D63031', '#FF7675', '#FAB1A0'
  ];

  // Different colors for subtraction options
  const subtractionColors = [
    '#FF6B6B', '#FF4757', '#FF6348', '#FF7F50', '#FFA502',
    '#FF9F43', '#FECA57', '#FFD93D', '#FFEAA7', '#F6E58D',
    '#4ECDC4', '#45B7D1', '#54A0FF', '#2ED573', '#7BED9F',
    '#70A1FF', '#1E90FF', '#00CEC9', '#55EFC4', '#00B894',
    '#A29BFE', '#6C5CE7', '#FD79A8', '#DDA0DD', '#FF9FF3',
    '#F368E0', '#E17055', '#D63031', '#FF7675', '#FAB1A0'
  ];

  // Different colors for multiplication options
  const multiplicationColors = [
    '#FF6B6B', '#FF4757', '#FF6348', '#FF7F50', '#FFA502',
    '#FF9F43', '#FECA57', '#FFD93D', '#FFEAA7', '#F6E58D',
    '#4ECDC4', '#45B7D1', '#54A0FF', '#2ED573', '#7BED9F',
    '#70A1FF', '#1E90FF', '#00CEC9', '#55EFC4', '#00B894',
    '#A29BFE', '#6C5CE7', '#FD79A8', '#DDA0DD', '#FF9FF3',
    '#F368E0', '#E17055', '#D63031', '#FF7675', '#FAB1A0'
  ];

  // Different colors for division options
  const divisionColors = [
    '#FF6B6B', '#FF4757', '#FF6348', '#FF7F50', '#FFA502',
    '#FF9F43', '#FECA57', '#FFD93D', '#FFEAA7', '#F6E58D',
    '#4ECDC4', '#45B7D1', '#54A0FF', '#2ED573', '#7BED9F',
    '#70A1FF', '#1E90FF', '#00CEC9', '#55EFC4', '#00B894',
    '#A29BFE', '#6C5CE7', '#FD79A8', '#DDA0DD', '#FF9FF3',
    '#F368E0', '#E17055', '#D63031', '#FF7675', '#FAB1A0'
  ];

  // Different colors for fractions
  const fractionColors = [
    '#FF6B6B', '#FF4757', '#FF6348', '#FF7F50', '#FFA502',
    '#FF9F43', '#FECA57', '#FFD93D', '#FFEAA7', '#F6E58D',
    '#4ECDC4', '#45B7D1', '#54A0FF', '#2ED573', '#7BED9F',
    '#70A1FF', '#1E90FF', '#00CEC9', '#55EFC4', '#00B894',
    '#A29BFE', '#6C5CE7', '#FD79A8', '#DDA0DD', '#FF9FF3',
    '#F368E0', '#E17055', '#D63031', '#FF7675', '#FAB1A0'
  ];

  const generateQuestion = (op) => {
    let a, b;
    switch(op) {
      case 'addition':
        a = Math.floor(Math.random() * 500) + 100;
        b = Math.floor(Math.random() * 400) + 100;
        break;
      case 'subtraction':
        a = Math.floor(Math.random() * 500) + 200;
        b = Math.floor(Math.random() * 300) + 100;
        if (a < b) [a, b] = [b, a];
        break;
      case 'multiplication':
        a = Math.floor(Math.random() * 20) + 1;
        b = Math.floor(Math.random() * 20) + 1;
        break;
      case 'division':
        b = Math.floor(Math.random() * 15) + 2;
        a = b * (Math.floor(Math.random() * 15) + 1);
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
      let offset = Math.floor(Math.random() * 20) + 2;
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
      setScore(score + 1);
      setIsCorrect(true);
    } else {
      setIsCorrect(false);
    }
    setShowResult(true);
    setTimeout(() => {
      generateQuestion(selectedTopic);
    }, 2000);
  };

  const renderDecimals = () => (
    <View style={[styles.contentContainer, { backgroundColor: '#E8F8F5', borderColor: '#1ABC9C', borderWidth: 2 }]}>
      <View style={styles.contentHeader}>
        <Text style={[styles.contentTitle, { color: '#1ABC9C' }]}>🔢 Decimals</Text>
        <Text style={styles.contentHeaderEmoji}>🔢</Text>
      </View>
      <View style={styles.decimalGrid}>
        <View style={[styles.decimalCard, { backgroundColor: '#1ABC9C' }]}>
          <Text style={styles.decimalValue}>0.1</Text>
          <Text style={styles.decimalName}>One Tenth</Text>
          <View style={styles.decimalVisual}>
            <View style={[styles.decimalBar, { width: '10%', backgroundColor: '#FFD700' }]} />
          </View>
          <Text style={styles.decimalCardEmoji}>📊</Text>
        </View>
        <View style={[styles.decimalCard, { backgroundColor: '#16A085' }]}>
          <Text style={styles.decimalValue}>0.25</Text>
          <Text style={styles.decimalName}>One Quarter</Text>
          <View style={styles.decimalVisual}>
            <View style={[styles.decimalBar, { width: '25%', backgroundColor: '#FFD700' }]} />
          </View>
          <Text style={styles.decimalCardEmoji}>📊</Text>
        </View>
        <View style={[styles.decimalCard, { backgroundColor: '#1E8449' }]}>
          <Text style={styles.decimalValue}>0.5</Text>
          <Text style={styles.decimalName}>One Half</Text>
          <View style={styles.decimalVisual}>
            <View style={[styles.decimalBar, { width: '50%', backgroundColor: '#FFD700' }]} />
          </View>
          <Text style={styles.decimalCardEmoji}>📊</Text>
        </View>
        <View style={[styles.decimalCard, { backgroundColor: '#0E6655' }]}>
          <Text style={styles.decimalValue}>0.75</Text>
          <Text style={styles.decimalName}>Three Quarters</Text>
          <View style={styles.decimalVisual}>
            <View style={[styles.decimalBar, { width: '75%', backgroundColor: '#FFD700' }]} />
          </View>
          <Text style={styles.decimalCardEmoji}>📊</Text>
        </View>
      </View>
      <View style={[styles.decimalExample, { backgroundColor: '#D1F2EB' }]}>
        <View style={styles.decimalExampleHeader}>
          <Text style={[styles.decimalExampleTitle, { color: '#1ABC9C' }]}>Decimal to Fraction:</Text>
          <Text style={styles.decimalExampleEmoji}>📝</Text>
        </View>
        <Text style={[styles.decimalExampleText, { color: '#1ABC9C' }]}>0.5 = 5/10 = 1/2</Text>
        <Text style={[styles.decimalExampleText, { color: '#1ABC9C' }]}>0.25 = 25/100 = 1/4</Text>
        <Text style={[styles.decimalExampleText, { color: '#1ABC9C' }]}>0.75 = 75/100 = 3/4</Text>
      </View>
    </View>
  );

  const renderFractions = () => (
    <View style={[styles.contentContainer, { backgroundColor: '#F4ECF7', borderColor: '#8E44AD', borderWidth: 2 }]}>
      <View style={styles.contentHeader}>
        <Text style={[styles.contentTitle, { color: '#8E44AD' }]}>📊 Fractions</Text>
        <Text style={styles.contentHeaderEmoji}>📊</Text>
      </View>
      <View style={styles.fractionGrid}>
        <View style={[styles.fractionCard, { backgroundColor: fractionColors[0] }]}>
          <Text style={styles.fractionDisplay}>1/2</Text>
          <View style={styles.fractionVisual}>
            <View style={[styles.fractionHalf, { backgroundColor: '#FFD700' }]} />
            <View style={[styles.fractionHalf, { backgroundColor: '#DFE6E9' }]} />
          </View>
          <Text style={styles.fractionName}>One Half</Text>
          <Text style={styles.fractionCardEmoji}>🔢</Text>
        </View>
        <View style={[styles.fractionCard, { backgroundColor: fractionColors[1] }]}>
          <Text style={styles.fractionDisplay}>1/3</Text>
          <View style={styles.fractionVisual}>
            <View style={[styles.fractionThird, { backgroundColor: '#FFD700' }]} />
            <View style={[styles.fractionThird, { backgroundColor: '#DFE6E9' }]} />
            <View style={[styles.fractionThird, { backgroundColor: '#DFE6E9' }]} />
          </View>
          <Text style={styles.fractionName}>One Third</Text>
          <Text style={styles.fractionCardEmoji}>🔢</Text>
        </View>
        <View style={[styles.fractionCard, { backgroundColor: fractionColors[2] }]}>
          <Text style={styles.fractionDisplay}>2/3</Text>
          <View style={styles.fractionVisual}>
            <View style={[styles.fractionThird, { backgroundColor: '#FFD700' }]} />
            <View style={[styles.fractionThird, { backgroundColor: '#FFD700' }]} />
            <View style={[styles.fractionThird, { backgroundColor: '#DFE6E9' }]} />
          </View>
          <Text style={styles.fractionName}>Two Thirds</Text>
          <Text style={styles.fractionCardEmoji}>🔢</Text>
        </View>
        <View style={[styles.fractionCard, { backgroundColor: fractionColors[3] }]}>
          <Text style={styles.fractionDisplay}>1/4</Text>
          <View style={styles.fractionVisual}>
            <View style={[styles.fractionFourth, { backgroundColor: '#FFD700' }]} />
            <View style={[styles.fractionFourth, { backgroundColor: '#DFE6E9' }]} />
            <View style={[styles.fractionFourth, { backgroundColor: '#DFE6E9' }]} />
            <View style={[styles.fractionFourth, { backgroundColor: '#DFE6E9' }]} />
          </View>
          <Text style={styles.fractionName}>One Fourth</Text>
          <Text style={styles.fractionCardEmoji}>🔢</Text>
        </View>
        <View style={[styles.fractionCard, { backgroundColor: fractionColors[4] }]}>
          <Text style={styles.fractionDisplay}>3/4</Text>
          <View style={styles.fractionVisual}>
            <View style={[styles.fractionFourth, { backgroundColor: '#FFD700' }]} />
            <View style={[styles.fractionFourth, { backgroundColor: '#FFD700' }]} />
            <View style={[styles.fractionFourth, { backgroundColor: '#FFD700' }]} />
            <View style={[styles.fractionFourth, { backgroundColor: '#DFE6E9' }]} />
          </View>
          <Text style={styles.fractionName}>Three Fourths</Text>
          <Text style={styles.fractionCardEmoji}>🔢</Text>
        </View>
        <View style={[styles.fractionCard, { backgroundColor: fractionColors[5] }]}>
          <Text style={styles.fractionDisplay}>1/5</Text>
          <View style={styles.fractionVisual}>
            <View style={[styles.fractionFifth, { backgroundColor: '#FFD700' }]} />
            <View style={[styles.fractionFifth, { backgroundColor: '#DFE6E9' }]} />
            <View style={[styles.fractionFifth, { backgroundColor: '#DFE6E9' }]} />
            <View style={[styles.fractionFifth, { backgroundColor: '#DFE6E9' }]} />
            <View style={[styles.fractionFifth, { backgroundColor: '#DFE6E9' }]} />
          </View>
          <Text style={styles.fractionName}>One Fifth</Text>
          <Text style={styles.fractionCardEmoji}>🔢</Text>
        </View>
      </View>
      <View style={[styles.fractionExample, { backgroundColor: '#E8DAEF' }]}>
        <View style={styles.fractionExampleHeader}>
          <Text style={[styles.fractionExampleTitle, { color: '#8E44AD' }]}>Equivalent Fractions:</Text>
          <Text style={styles.fractionExampleEmoji}>📝</Text>
        </View>
        <Text style={[styles.fractionExampleText, { color: '#8E44AD' }]}>1/2 = 2/4 = 3/6 = 4/8 = 5/10</Text>
        <Text style={[styles.fractionExampleText, { color: '#8E44AD' }]}>1/3 = 2/6 = 3/9 = 4/12</Text>
        <Text style={[styles.fractionExampleText, { color: '#8E44AD' }]}>1/4 = 2/8 = 3/12 = 4/16</Text>
      </View>
    </View>
  );

  const renderGeometry = () => (
    <View style={[styles.contentContainer, { backgroundColor: '#FCF3CF', borderColor: '#F39C12', borderWidth: 2 }]}>
      <View style={styles.contentHeader}>
        <Text style={[styles.contentTitle, { color: '#F39C12' }]}>📐 Geometry</Text>
        <Text style={styles.contentHeaderEmoji}>📐</Text>
      </View>
      <View style={styles.geometryGrid}>
        <View style={[styles.geometryCard, { backgroundColor: '#F39C12' }]}>
          <Text style={styles.geometryEmoji}>⬛</Text>
          <Text style={styles.geometryName}>Square</Text>
          <Text style={styles.geometryProps}>4 equal sides</Text>
          <Text style={styles.geometryFormula}>Area = s²</Text>
          <Text style={styles.geometryCardEmoji}>📐</Text>
        </View>
        <View style={[styles.geometryCard, { backgroundColor: '#E67E22' }]}>
          <Text style={styles.geometryEmoji}>▬</Text>
          <Text style={styles.geometryName}>Rectangle</Text>
          <Text style={styles.geometryProps}>4 sides</Text>
          <Text style={styles.geometryFormula}>Area = l × b</Text>
          <Text style={styles.geometryCardEmoji}>📐</Text>
        </View>
        <View style={[styles.geometryCard, { backgroundColor: '#D35400' }]}>
          <Text style={styles.geometryEmoji}>🔺</Text>
          <Text style={styles.geometryName}>Triangle</Text>
          <Text style={styles.geometryProps}>3 sides</Text>
          <Text style={styles.geometryFormula}>Area = ½ × b × h</Text>
          <Text style={styles.geometryCardEmoji}>📐</Text>
        </View>
        <View style={[styles.geometryCard, { backgroundColor: '#E74C3C' }]}>
          <Text style={styles.geometryEmoji}>⭕</Text>
          <Text style={styles.geometryName}>Circle</Text>
          <Text style={styles.geometryProps}>No sides</Text>
          <Text style={styles.geometryFormula}>Area = πr²</Text>
          <Text style={styles.geometryCardEmoji}>📐</Text>
        </View>
      </View>
    </View>
  );


  // Grade 4 Factors, Multiples & Primes
  const factorExamples = [
    { num: 12, factors: [1, 2, 3, 4, 6, 12], desc: 'Numbers that divide 12 completely without any remainder' },
    { num: 18, factors: [1, 2, 3, 6, 9, 18], desc: 'Factors of 18' },
    { num: 24, factors: [1, 2, 3, 4, 6, 8, 12, 24], desc: 'Factors of 24' },
    { num: 36, factors: [1, 2, 3, 4, 6, 9, 12, 18, 36], desc: 'Factors of 36' },
  ];

  const primeCompositeRules = [
    {
      type: 'Prime Numbers (अभाज्य संख्याएँ)',
      rule: 'Numbers that have EXACTLY two factors: 1 and itself!',
      examples: '2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47...',
      specialFact: '🌟 2 is the ONLY even prime number in mathematics! All other primes are odd.',
      color: '#4F46E5'
    },
    {
      type: 'Composite Numbers (भाज्य संख्याएँ)',
      rule: 'Numbers that have MORE than two factors!',
      examples: '4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21...',
      specialFact: '🌟 4 is the smallest composite number!',
      color: '#059669'
    },
    {
      type: 'Special Rule for Number 1',
      rule: 'Number 1 has only ONE factor (1 itself).',
      examples: '1',
      specialFact: '⚠️ 1 is NEITHER prime NOR composite!',
      color: '#D97706'
    },
  ];

  // Grade 4 Perimeter & Area
  const perimeterAreaConcepts = [
    {
      shape: 'Rectangle (आयत)',
      emoji: '▭',
      perimeterFormula: 'Perimeter = 2 × (Length + Breadth)',
      areaFormula: 'Area = Length × Breadth',
      example: 'Length = 6 cm, Breadth = 4 cm\n• Perimeter = 2 × (6 + 4) = 20 cm\n• Area = 6 × 4 = 24 sq cm (cm²)',
      color: '#D97706'
    },
    {
      shape: 'Square (वर्ग)',
      emoji: '⏹️',
      perimeterFormula: 'Perimeter = 4 × Side',
      areaFormula: 'Area = Side × Side',
      example: 'Side = 5 cm\n• Perimeter = 4 × 5 = 20 cm\n• Area = 5 × 5 = 25 sq cm (cm²)',
      color: '#2563EB'
    },
  ];

  const renderFactors = () => (
    <View style={[styles.contentContainer, { backgroundColor: '#EEF2FF', borderColor: '#4F46E5', borderWidth: 2 }]}>
      <View style={styles.contentHeader}>
        <Text style={[styles.contentTitle, { color: '#4F46E5' }]}>🔢 Factors, Multiples & Primes</Text>
        <Text style={styles.contentHeaderEmoji}>🎯</Text>
      </View>

      <Text style={{ fontSize: moderateScale(13), color: '#4338CA', marginBottom: 12, lineHeight: 18 }}>
        A factor divides a number completely with zero remainder. A multiple is the result of multiplying a number by 1, 2, 3...
      </Text>

      {/* Prime vs Composite Rules */}
      {primeCompositeRules.map((item, idx) => (
        <View key={idx} style={[styles.geometryCard, { backgroundColor: item.color, marginBottom: 12 }]}>
          <Text style={[styles.geometryName, { color: '#FFF' }]}>{item.type}</Text>
          <Text style={{ fontSize: moderateScale(12), color: '#E0E7FF', marginTop: 4 }}>{item.rule}</Text>
          <View style={{ backgroundColor: '#FFF', padding: 8, borderRadius: 8, marginTop: 6 }}>
            <Text style={{ fontSize: moderateScale(12), color: item.color, fontWeight: '700' }}>
              List: {item.examples}
            </Text>
          </View>
          <Text style={{ fontSize: moderateScale(11), color: '#FEF3C7', marginTop: 6, fontStyle: 'italic' }}>
            {item.specialFact}
          </Text>
        </View>
      ))}

      {/* Factor Breakdown Cards */}
      <Text style={{ fontSize: moderateScale(14), fontWeight: '800', color: '#1E1B4B', marginTop: 8, marginBottom: 8 }}>
        📋 Factor Chart Examples:
      </Text>
      {factorExamples.map((item, idx) => (
        <View key={idx} style={{ backgroundColor: '#FFF', borderRadius: 12, padding: 12, marginBottom: 8, borderWidth: 1, borderColor: '#C7D2FE' }}>
          <Text style={{ fontSize: moderateScale(15), fontWeight: '900', color: '#4F46E5' }}>Number: {item.num}</Text>
          <Text style={{ fontSize: moderateScale(12), color: '#334155', marginTop: 2 }}>{item.desc}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 6 }}>
            {item.factors.map((f, fIdx) => (
              <View key={fIdx} style={{ backgroundColor: '#EEF2FF', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, marginRight: 6, marginBottom: 4 }}>
                <Text style={{ fontSize: moderateScale(12), fontWeight: '700', color: '#4338CA' }}>{f}</Text>
              </View>
            ))}
          </View>
        </View>
      ))}
    </View>
  );

  const renderPerimeterArea = () => (
    <View style={[styles.contentContainer, { backgroundColor: '#FEF3C7', borderColor: '#D97706', borderWidth: 2 }]}>
      <View style={styles.contentHeader}>
        <Text style={[styles.contentTitle, { color: '#B45309' }]}>📏 Perimeter & Area</Text>
        <Text style={styles.contentHeaderEmoji}>📐</Text>
      </View>

      <View style={{ backgroundColor: '#FFF', padding: 12, borderRadius: 12, marginBottom: 14, borderWidth: 1, borderColor: '#FDE68A' }}>
        <Text style={{ fontSize: moderateScale(13), fontWeight: '800', color: '#92400E' }}>
          💡 Understanding the Difference:
        </Text>
        <Text style={{ fontSize: moderateScale(12), color: '#78350F', marginTop: 4, lineHeight: 17 }}>
          • Perimeter = Length of boundary around a closed figure (measured in cm, m).\n
          • Area = The surface space enclosed inside the boundary (measured in sq cm, sq m).
        </Text>
      </View>

      {perimeterAreaConcepts.map((item, idx) => (
        <View key={idx} style={[styles.geometryCard, { backgroundColor: item.color, marginBottom: 14 }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
            <Text style={{ fontSize: moderateScale(22), marginRight: 8 }}>{item.emoji}</Text>
            <Text style={[styles.geometryName, { color: '#FFF' }]}>{item.shape}</Text>
          </View>
          <View style={{ backgroundColor: '#FFF', padding: 8, borderRadius: 8, marginBottom: 6 }}>
            <Text style={{ fontSize: moderateScale(12), fontWeight: '800', color: item.color }}>
              {item.perimeterFormula}
            </Text>
            <Text style={{ fontSize: moderateScale(12), fontWeight: '800', color: item.color, marginTop: 2 }}>
              {item.areaFormula}
            </Text>
          </View>
          <View style={{ backgroundColor: 'rgba(255, 255, 255, 0.2)', padding: 8, borderRadius: 8 }}>
            <Text style={{ fontSize: moderateScale(11), color: '#FFF', lineHeight: 16 }}>
              {item.example}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );


  const renderWordProblems = () => {
    const problem = currentWordProblem;
    const options = wordProblemOptions.length === 4 ? wordProblemOptions : generateOptions(problem.a);
    
    // Different colors for word problems options
    const wordProblemColors = [
      '#FF6B6B', '#FF4757', '#FF6348', '#FF7F50', '#FFA502',
      '#FF9F43', '#FECA57', '#FFD93D', '#FFEAA7', '#F6E58D',
      '#4ECDC4', '#45B7D1', '#54A0FF', '#2ED573', '#7BED9F',
      '#70A1FF', '#1E90FF', '#00CEC9', '#55EFC4', '#00B894',
      '#A29BFE', '#6C5CE7', '#FD79A8', '#DDA0DD', '#FF9FF3',
      '#F368E0', '#E17055', '#D63031', '#FF7675', '#FAB1A0'
    ];

    return (
      <View style={[styles.contentContainer, { backgroundColor: '#FDEBD0', borderColor: '#E67E22', borderWidth: 2 }]}>
        <View style={styles.contentHeader}>
          <Text style={[styles.contentTitle, { color: '#E67E22' }]}>📝 Word Problems</Text>
          <Text style={styles.contentHeaderEmoji}>📝</Text>
        </View>
        <Text style={[styles.problemText, { color: '#2D3436' }]}>{problem.q}</Text>
        <View style={styles.optionsGrid}>
          {options.map((option, index) => (
            <AnimatedPressable scaleTo={0.96}
              key={index}
              style={[
                styles.optionButton,
                { backgroundColor: wordProblemColors[index % wordProblemColors.length] },
                selectedOption === option && showResult && isCorrect && styles.correctOption,
                selectedOption === option && showResult && !isCorrect && styles.wrongOption,
              ]}
              onPress={() => checkAnswer(option, problem.a)}
              disabled={showResult}
            >
              <Text style={styles.optionText}>{option}</Text>
              <Text style={styles.optionEmoji}>✅</Text>
            </AnimatedPressable>
          ))}
        </View>
        {showResult && (
          <View style={[styles.resultBox, { backgroundColor: '#FDEBD0' }]}>
            <View style={styles.resultHeader}>
              <Text style={[styles.resultText, { color: isCorrect ? '#E67E22' : '#C0392B' }]}>
                {isCorrect ? '✅ Correct! Well done!' : '❌ Try again!'}
              </Text>
              <Text style={styles.resultEmoji}>{isCorrect ? '🎉' : '💪'}</Text>
            </View>
          </View>
        )}
        <TouchableOpacity 
          style={[styles.newQuestionButton, { backgroundColor: '#E67E22' }]}
          onPress={() => {
            const nextIdx = Math.floor(Math.random() * wordProblemsList.length);
            const nextProb = wordProblemsList[nextIdx];
            setCurrentWordProblem(nextProb);
            setWordProblemOptions(generateOptions(nextProb.a));
            setShowResult(false);
            setIsCorrect(false);
            setSelectedOption(null);
          }}
        >
          <Text style={styles.newQuestionButtonText}>New Problem</Text>
          <Text style={styles.buttonEmoji}>🔄</Text>
        </TouchableOpacity>
      </View>
    );
  };

  const renderOperation = (op) => {
    const correctAnswer = getAnswer(op);
    const options = currentOptions.length === 4 ? currentOptions : generateOptions(correctAnswer);
    const symbol = op === 'addition' ? '+' : op === 'subtraction' ? '-' : op === 'multiplication' ? '×' : '÷';
    
    const colors = {
      addition: { bg: '#D5F5E3', main: '#27AE60', light: '#2ECC71', border: '#1E8449' },
      subtraction: { bg: '#FDEDEC', main: '#E74C3C', light: '#EC7063', border: '#C0392B' },
      multiplication: { bg: '#EBF5FB', main: '#2980B9', light: '#5DADE2', border: '#2471A3' },
      division: { bg: '#FDEBD0', main: '#E67E22', light: '#F0B27A', border: '#D35400' },
    };

    const colorScheme = colors[op];

    // Select appropriate color array based on operation
    let optionColors;
    switch(op) {
      case 'addition':
        optionColors = additionColors;
        break;
      case 'subtraction':
        optionColors = subtractionColors;
        break;
      case 'multiplication':
        optionColors = multiplicationColors;
        break;
      case 'division':
        optionColors = divisionColors;
        break;
      default:
        optionColors = additionColors;
    }

    return (
      <View style={[styles.contentContainer, { backgroundColor: colorScheme.bg, borderColor: colorScheme.border, borderWidth: 2 }]}>
        <View style={styles.contentHeader}>
          <Text style={[styles.contentTitle, { color: colorScheme.main }]}>
            {op === 'addition' && '➕'} {op === 'subtraction' && '➖'} 
            {op === 'multiplication' && '✖️'} {op === 'division' && '➗'} 
            {op.charAt(0).toUpperCase() + op.slice(1)}
          </Text>
          <Text style={styles.contentHeaderEmoji}>
            {op === 'addition' && '➕'} {op === 'subtraction' && '➖'} 
            {op === 'multiplication' && '✖️'} {op === 'division' && '➗'}
          </Text>
        </View>

        <View style={styles.scoreDisplay}>
          <Text style={[styles.scoreText, { color: colorScheme.main }]}>⭐ Score: {score}</Text>
          <TouchableOpacity style={[styles.resetButton, { backgroundColor: colorScheme.main }]} onPress={() => setScore(0)}>
            <Text style={styles.resetButtonText}>Reset</Text>
            <Text style={styles.resetButtonEmoji}>🔄</Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.questionNumber, { color: colorScheme.main }]}>
          {num1} {symbol} {num2} = ?
        </Text>

        <View style={styles.optionsGrid}>
          {options.map((option, index) => (
            <AnimatedPressable scaleTo={0.96}
              key={index}
              style={[
                styles.optionButton,
                { 
                  backgroundColor: optionColors[index % optionColors.length]
                },
                selectedOption === option && showResult && isCorrect && styles.correctOption,
                selectedOption === option && showResult && !isCorrect && styles.wrongOption,
              ]}
              onPress={() => checkAnswer(option, correctAnswer)}
              disabled={showResult}
            >
              <Text style={styles.optionText}>{option}</Text>
              <Text style={styles.optionEmoji}>✅</Text>
            </AnimatedPressable>
          ))}
        </View>

        {showResult && (
          <View style={[styles.resultBox, { backgroundColor: colorScheme.bg }]}>
            <View style={styles.resultHeader}>
              <Text style={[styles.resultText, { color: isCorrect ? colorScheme.main : '#C0392B' }]}>
                {isCorrect ? '✅ Correct! Well done!' : '❌ Try again!'}
              </Text>
              <Text style={styles.resultEmoji}>{isCorrect ? '🎉' : '💪'}</Text>
            </View>
            {!isCorrect && (
              <Text style={[styles.correctAnswerText, { color: colorScheme.main }]}>Answer: {correctAnswer}</Text>
            )}
          </View>
        )}

        <TouchableOpacity 
          style={[styles.newQuestionButton, { backgroundColor: colorScheme.main }]}
          onPress={() => generateQuestion(selectedTopic)}
        >
          <Text style={styles.newQuestionButtonText}>New Question</Text>
          <Text style={styles.buttonEmoji}>🔄</Text>
        </TouchableOpacity>
      </View>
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
          title={"Maths Adventures"}
          subtitle={"Operations, Fractions, Decimals & Geometry!"}
          levelLabel="CLASS 4"
          onBack={handleBack}
          rightActions={<SubjectHeaderDoneButton classKey="class4" subjectKey="maths" subjectName="Class 4 Maths" />}
          stats={[
            { icon: '', label: '🔢 Numbers & Sums' },
            { icon: '', label: '🎯 Practice' },
            { icon: '⭐', label: 'Class 4' },
          ]}
        />

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.scrollContent, { paddingBottom: 40 }]}>
          <SubjectProgressBanner classKey="class4" subjectKey="maths" subjectName="Maths" />

          <FadeSlideIn offsetY={10} duration={260}>
          <View style={styles.menuIntroBanner}>
            <Text style={styles.menuIntroEmoji}>🧮✨</Text>
            <View style={styles.menuIntroTextWrap}>
              <Text style={styles.menuIntroTitle}>Maths Learning Chapters</Text>
              <Text style={styles.menuIntroSubtitle}>Tap any heading below to open its dedicated learning page:</Text>
            </View>
          </View>
          </FadeSlideIn>

          <View style={styles.headingsCardList}>
            {topics.map((topic, index) => {
              const isLocked = isTopicLocked(index, topic.id);
              const isCompleted = completedTopics.includes(String(topic.id));
              const chipColor = topic.color || '#4F46E5';
              return (
                <FadeSlideIn key={topic.id} delay={index * 45} offsetY={12}><AnimatedPressable scaleTo={0.97}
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
                      {topic.emoji ? (
                        <Text style={styles.headingEmoji}>{isLocked ? '🔒' : topic.emoji}</Text>
                      ) : (
                        <Icon name={isLocked ? 'lock' : (topic.icon || 'star')} size={24} color={isLocked ? '#64748B' : chipColor} />
                      )}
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
          title={"Maths Adventures"}
          subtitle={"Operations, Fractions, Decimals & Geometry!"}
          levelLabel="CLASS 4"
          onBack={handleBack}
          rightActions={<SubjectHeaderDoneButton classKey="class4" subjectKey="math" subjectName="Class 4 Maths" />}
          stats={[
            { icon: '', label: '🔢 Numbers & Sums' },
            { icon: '', label: '🎯 Practice' },
            { icon: '⭐', label: 'Class 4' },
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
          <Icon name="arrow-back" size={15} color="#4F46E5" />
          <Text style={[styles.breadcrumbBackPillText, { color: '#4F46E5' }]}>All Headings</Text>
        </TouchableOpacity>
        <Text style={styles.breadcrumbTopicInfo}>
          Heading {currentTopicIndex + 1} of {topics.length}: {currentTopic?.name}
        </Text>
      </View>

      <ScrollView 
        contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max((bottomInset || 0) + 20, 40) }]}
        showsVerticalScrollIndicator={false}
      >
        <SubjectProgressBanner classKey="class4" subjectKey="math" subjectName="Maths" />
        <View style={styles.topicsGrid}>
        {topics.map((topic, index) => {
          const isLocked = isTopicLocked(index, topic.id);
          const isCompleted = completedTopics.includes(String(topic.id));
          return (
            <FadeSlideIn key={topic.id} delay={index * 45} offsetY={12}><AnimatedPressable scaleTo={0.97}
              activeOpacity={0.8}
              style={[
                styles.topicCard, 
                { backgroundColor: topic.color },
                isLocked && { opacity: 0.6, backgroundColor: '#64748B' }
              ]}
              onPress={() => {
                if (isLocked) {
                  const prevTopic = index > 0 ? topics[index - 1] : null;
                  classProgressService.showLockedTopicAlert(
                    topic.name || 'Topic',
                    prevTopic?.name || 'Previous Topic'
                  );
                  return;
                }
                Vibration.vibrate(8);
                setSelectedTopic(topic.id);
                if (topic.id !== 'fractions' && topic.id !== 'decimals' && 
                    topic.id !== 'geometry' && topic.id !== 'wordproblems' &&
                    topic.id !== 'factors' && topic.id !== 'perimeter_area') {
                  generateQuestion(topic.id);
                }
              }}
            >
              <Icon name={isLocked ? 'lock' : topic.icon} size={24} color="#fff" />
              <Text style={styles.topicName}>{topic.name}</Text>
              <Text style={styles.topicCardEmoji}>{isLocked ? '🔒' : (isCompleted ? '✅' : '✨')}</Text>
            </AnimatedPressable></FadeSlideIn>
          );
        })}
      </View>

      {selectedTopic === 'factors' && renderFactors()}
      {selectedTopic === 'perimeter_area' && renderPerimeterArea()}
      {selectedTopic === 'addition' && renderOperation('addition')}
      {selectedTopic === 'subtraction' && renderOperation('subtraction')}
      {selectedTopic === 'multiplication' && renderOperation('multiplication')}
      {selectedTopic === 'division' && renderOperation('division')}
      {selectedTopic === 'fractions' && renderFractions()}
      {selectedTopic === 'decimals' && renderDecimals()}
      {selectedTopic === 'geometry' && renderGeometry()}
      {selectedTopic === 'wordproblems' && renderWordProblems()}

      {!selectedTopic && (
        <View style={[styles.welcomeContainer, { backgroundColor: '#F5F5F5' }]}>
          <Text style={styles.welcomeEmoji}>🧮</Text>
          <Text style={styles.welcomeText}>Welcome to Maths Class!</Text>
          <Text style={styles.welcomeSubtext}>Select a topic to start practicing</Text>
          <Text style={styles.welcomeRightEmoji}>✨</Text>
        </View>
      )}

        {selectedTopic && (
          <TopicUnlockBar
            classKey="class4"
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
            accentColor="#E74C3C"
            onComplete={(res, nextId) => {
              if (res?.completedTopics) {
                setCompletedTopics(res.completedTopics);
              } else {
                setCompletedTopics((prev) => (prev.includes(String(selectedTopic)) ? prev : [...prev, String(selectedTopic)]));
              }
              if (nextId) {
                setSelectedTopic(nextId);
                if (nextId !== 'fractions' && nextId !== 'decimals' && 
                    nextId !== 'geometry' && nextId !== 'wordproblems' &&
                    nextId !== 'factors' && nextId !== 'perimeter_area') {
                  generateQuestion(nextId);
                }
              }
            }}
          />
        )}
      </ScrollView>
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
  scrollContent: {
    width: '100%',
    maxWidth: 860,
    alignSelf: 'center',
    paddingBottom: 40,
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
    color: '#E74C3C',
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
    color: '#FDEDEC',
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
    padding: 15,
  },
  topicCard: {
    width: '48%',
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 8,
    marginBottom: 12,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
    position: 'relative',
    minHeight: 78,
  },
  topicCardEmoji: {
    position: 'absolute',
    top: 6,
    right: 8,
    fontSize: 14,
    color: '#FFFFFF',
  },
  topicName: {
    color: '#fff',
    fontSize: 15.5,
    fontWeight: '800',
    marginTop: 4,
    textAlign: 'center',
    letterSpacing: 0.2,
  },
  contentContainer: {
    margin: 15,
    padding: 20,
    borderRadius: 15,
    elevation: 3,
  },
  contentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  contentHeaderEmoji: {
    fontSize: 28,
    marginLeft: 10,
  },
  contentTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    flex: 1,
  },
  scoreDisplay: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  scoreText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  resetButton: {
    paddingHorizontal: 15,
    paddingVertical: 5,
    borderRadius: 15,
    flexDirection: 'row',
    alignItems: 'center',
  },
  resetButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginRight: 5,
  },
  resetButtonEmoji: {
    fontSize: 14,
    color: '#fff',
  },
  questionNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  optionButton: {
    width: '48%',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  optionEmoji: {
    fontSize: 16,
    marginLeft: 8,
    color: '#FFFFFF',
  },
  correctOption: {
    backgroundColor: '#2ECC71',
    borderColor: '#2ECC71',
  },
  wrongOption: {
    backgroundColor: '#E74C3C',
    borderColor: '#E74C3C',
  },
  optionText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
    flex: 1,
  },
  resultBox: {
    alignItems: 'center',
    marginTop: 15,
    padding: 15,
    borderRadius: 10,
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },
  resultEmoji: {
    fontSize: 24,
  },
  resultText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  correctAnswerText: {
    fontSize: 16,
    marginTop: 5,
  },
  newQuestionButton: {
    padding: 12,
    borderRadius: 10,
    marginTop: 15,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  buttonEmoji: {
    fontSize: 18,
    color: '#fff',
  },
  fractionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
  },
  fractionCard: {
    alignItems: 'center',
    width: '45%',
    marginBottom: 15,
    padding: 10,
    borderRadius: 10,
    position: 'relative',
  },
  fractionCardEmoji: {
    position: 'absolute',
    top: 5,
    right: 5,
    fontSize: 12,
  },
  fractionDisplay: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFD700',
    marginBottom: 5,
  },
  fractionVisual: {
    flexDirection: 'row',
    width: 80,
    height: 30,
    borderRadius: 5,
    overflow: 'hidden',
    marginBottom: 5,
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
  fractionFifth: {
    flex: 1,
    height: '100%',
  },
  fractionName: {
    fontSize: 12,
    color: '#FFFFFF',
  },
  fractionExample: {
    padding: 15,
    borderRadius: 10,
    marginTop: 10,
  },
  fractionExampleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  fractionExampleEmoji: {
    fontSize: 20,
  },
  fractionExampleTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  fractionExampleText: {
    fontSize: 15,
    marginTop: 5,
  },
  decimalGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  decimalCard: {
    width: '48%',
    padding: 12,
    borderRadius: 10,
    marginBottom: 10,
    alignItems: 'center',
    position: 'relative',
  },
  decimalCardEmoji: {
    position: 'absolute',
    top: 5,
    right: 5,
    fontSize: 12,
  },
  decimalValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFD700',
  },
  decimalName: {
    fontSize: 14,
    color: '#FFFFFF',
    marginTop: 2,
  },
  decimalVisual: {
    width: '100%',
    height: 8,
    backgroundColor: '#DFE6E9',
    borderRadius: 4,
    marginTop: 5,
    overflow: 'hidden',
  },
  decimalBar: {
    height: '100%',
    borderRadius: 4,
  },
  decimalExample: {
    padding: 15,
    borderRadius: 10,
    marginTop: 10,
  },
  decimalExampleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  decimalExampleEmoji: {
    fontSize: 20,
  },
  decimalExampleTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  decimalExampleText: {
    fontSize: 15,
    marginTop: 5,
  },
  geometryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  geometryCard: {
    width: '48%',
    padding: 12,
    borderRadius: 10,
    marginBottom: 10,
    alignItems: 'center',
    position: 'relative',
  },
  geometryCardEmoji: {
    position: 'absolute',
    top: 5,
    right: 5,
    fontSize: 12,
  },
  geometryEmoji: {
    fontSize: 30,
  },
  geometryName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFD700',
    marginTop: 5,
  },
  geometryProps: {
    fontSize: 12,
    color: '#FFFFFF',
  },
  geometryFormula: {
    fontSize: 14,
    color: '#4ECDC4',
    fontWeight: 'bold',
    marginTop: 3,
  },
  problemText: {
    fontSize: 18,
    marginBottom: 20,
    textAlign: 'center',
    lineHeight: 28,
  },
  welcomeContainer: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 14,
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
  welcomeRightEmoji: {
    fontSize: moderateScale(32),
    marginLeft: 10,
  },

  welcomeSubtext: {
    fontSize: moderateScale(14),
    color: '#64748B',
    marginTop: 6,
    textAlign: 'center',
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

export default Class4MathsScreen;