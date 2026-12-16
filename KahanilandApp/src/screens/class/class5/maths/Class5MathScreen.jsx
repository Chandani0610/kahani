import SoundHelper from '../../../../utils/SoundHelper';
import TopicUnlockBar from '../../../../components/TopicUnlockBar';
import { AnimatedPressable, FadeSlideIn } from '../../../../components/AnimatedUI';
import SubjectHeaderDoneButton from '../../../../components/SubjectHeaderDoneButton';
import ModernNurseryHeader from '../../../../components/ModernNurseryHeader';
import MascotFooterBanner from '../../../../components/MascotFooterBanner';
import SubjectProgressBanner from '../../../../components/SubjectProgressBanner';
import classProgressService from '../../../../services/classProgressService';
import React, { useState, useEffect } from 'react';
import {
  BackHandler,
 View, Text, StyleSheet, ScrollView, TouchableOpacity, Vibration, Dimensions, StatusBar, Alert } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useScreenInsets } from '../../../../hooks/useScreenInsets';
import { moderateScale } from '../../../../utils/responsive';


const Class5MathsScreen = ({ navigation, route }) => {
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
    { q: 'A shopkeeper bought 450 apples. He sold 275 apples. How many apples are left?', a: 175 },
    { q: 'A school has 28 classrooms. Each classroom has 35 students. How many students are there?', a: 980 },
    { q: 'A book has 240 pages. Riya reads 15 pages per day. How many days will she take?', a: 16 },
    { q: 'A factory produces 1250 toys per day. How many toys are produced in 30 days?', a: 37500 },
  ];
  const [currentWordProblem, setCurrentWordProblem] = useState(wordProblemsList[0]);
  const [wordProblemOptions, setWordProblemOptions] = useState([175, 185, 165, 170]);

  // Handle back navigation - INSTANT BACK WITHOUT ANY POPUP
  // Load completed topics on mount
  useEffect(() => {
    let isMounted = true;
    classProgressService.getCompletedTopics('class5', 'maths').then((topics) => {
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
    { id: 'volume', name: 'Volume & Capacity', icon: 'view-in-ar', color: '#0F766E' },
    { id: 'profit_loss', name: 'Profit & Loss', icon: 'monetization-on', color: '#D97706' },
    { id: 'addition', name: 'Addition', icon: 'add-circle', color: '#1E8449' },
    { id: 'subtraction', name: 'Subtraction', icon: 'remove-circle', color: '#C0392B' },
    { id: 'multiplication', name: 'Multiplication', icon: 'close', color: '#2471A3' },
    { id: 'division', name: 'Division', icon: 'exposure', color: '#D35400' },
    { id: 'fractions', name: 'Fractions', icon: 'pie-chart', color: '#6C3483' },
    { id: 'decimals', name: 'Decimals', icon: 'numbers', color: '#27AE60' },
    { id: 'geometry', name: 'Geometry', icon: 'straighten', color: '#7D6608' },
    { id: 'wordproblems', name: 'Word Problems', icon: 'description', color: '#E67E22' },
    { id: 'percentage', name: 'Percentage', icon: 'percent', color: '#C0392B' },
    { id: 'algebra', name: 'Algebra', icon: 'functions', color: '#1ABC9C' },
  ];

  // Unique colors for option buttons - 4 different colors for 4 options
  const optionColors = [
    '#C0392B', // Red
    '#1E8449', // Green
    '#2471A3', // Blue
    '#6C3483', // Purple
  ];

  const generateQuestion = (op) => {
    let a, b;
    switch(op) {
      case 'addition':
        a = Math.floor(Math.random() * 1000) + 100;
        b = Math.floor(Math.random() * 900) + 100;
        break;
      case 'subtraction':
        a = Math.floor(Math.random() * 1000) + 500;
        b = Math.floor(Math.random() * 400) + 100;
        if (a < b) [a, b] = [b, a];
        break;
      case 'multiplication':
        a = Math.floor(Math.random() * 50) + 1;
        b = Math.floor(Math.random() * 20) + 1;
        break;
      case 'division':
        b = Math.floor(Math.random() * 20) + 2;
        a = b * (Math.floor(Math.random() * 20) + 1);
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
      let offset = Math.floor(Math.random() * 30) + 3;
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
    <View style={[styles.contentContainer, { backgroundColor: '#D5F5E3' }]}>
      <View style={styles.contentHeader}>
        <Text style={[styles.contentTitle, { color: '#27AE60' }]}>🔢 Advanced Decimals & Place Values</Text>
        <Text style={styles.contentHeaderEmoji}>🔢</Text>
      </View>
      <View style={styles.decimalGrid}>
        <View style={[styles.decimalCard, { backgroundColor: '#27AE60' }]}>
          <Text style={styles.decimalValue}>0.01</Text>
          <Text style={styles.decimalName}>One Hundredth (1/100)</Text>
          <Text style={styles.decimalVisualText}>1 part out of 100 equal parts</Text>
          <Text style={styles.decimalCardEmoji}>📊</Text>
        </View>
        <View style={[styles.decimalCard, { backgroundColor: '#1E8449' }]}>
          <Text style={styles.decimalValue}>0.001</Text>
          <Text style={styles.decimalName}>One Thousandth (1/1000)</Text>
          <Text style={styles.decimalVisualText}>1 part out of 1000 equal parts</Text>
          <Text style={styles.decimalCardEmoji}>🔬</Text>
        </View>
        <View style={[styles.decimalCard, { backgroundColor: '#2471A3' }]}>
          <Text style={styles.decimalValue}>3.125</Text>
          <Text style={styles.decimalName}>3 Ones + 1 Tenth + 2 Hundredths + 5 Thousandths</Text>
          <Text style={styles.decimalVisualText}>Expanded Form = 3 + 0.1 + 0.02 + 0.005</Text>
          <Text style={styles.decimalCardEmoji}>📐</Text>
        </View>
        <View style={[styles.decimalCard, { backgroundColor: '#D35400' }]}>
          <Text style={styles.decimalValue}>0.75 = 3/4</Text>
          <Text style={styles.decimalName}>Fraction ⟷ Decimal</Text>
          <Text style={styles.decimalVisualText}>Divide 3 by 4 = 0.75</Text>
          <Text style={styles.decimalCardEmoji}>🔄</Text>
        </View>
      </View>
      <View style={[styles.decimalExample, { backgroundColor: '#A9DFBF' }]}>
        <View style={styles.decimalExampleHeader}>
          <Text style={styles.decimalExampleTitle}>Class 5 Decimal Operations:</Text>
          <Text style={styles.decimalExampleEmoji}>📝</Text>
        </View>
        <Text style={styles.decimalExampleText}>Addition: 14.85 + 7.625 = 22.475</Text>
        <Text style={styles.decimalExampleText}>Subtraction: 30.50 - 12.75 = 17.75</Text>
        <Text style={styles.decimalExampleText}>Multiplication: 2.5 × 1.4 = 3.50</Text>
        <Text style={styles.decimalExampleText}>Division: 15.6 ÷ 3 = 5.2</Text>
      </View>
    </View>
  );

  const renderFractions = () => (
    <View style={[styles.contentContainer, { backgroundColor: '#F4ECF7' }]}>
      <View style={styles.contentHeader}>
        <Text style={[styles.contentTitle, { color: '#6C3483' }]}>📊 Advanced Fractions & Operations</Text>
        <Text style={styles.contentHeaderEmoji}>📊</Text>
      </View>
      <View style={styles.fractionGrid}>
        <View style={[styles.fractionCard, { backgroundColor: '#6C3483' }]}>
          <Text style={styles.fractionDisplay}>3/5</Text>
          <Text style={styles.fractionName}>Proper Fraction</Text>
          <Text style={styles.fractionProp}>Numerator &lt; Denominator</Text>
          <Text style={styles.fractionCardEmoji}>🟢</Text>
        </View>
        <View style={[styles.fractionCard, { backgroundColor: '#1E8449' }]}>
          <Text style={styles.fractionDisplay}>9/4</Text>
          <Text style={styles.fractionName}>Improper Fraction</Text>
          <Text style={styles.fractionProp}>Numerator &gt; Denominator</Text>
          <Text style={styles.fractionCardEmoji}>🟠</Text>
        </View>
        <View style={[styles.fractionCard, { backgroundColor: '#2471A3' }]}>
          <Text style={styles.fractionDisplay}>2 ⅓</Text>
          <Text style={styles.fractionName}>Mixed Fraction</Text>
          <Text style={styles.fractionProp}>Whole number + Proper (7/3)</Text>
          <Text style={styles.fractionCardEmoji}>🟣</Text>
        </View>
      </View>
      <View style={[styles.fractionExample, { backgroundColor: '#E8DAEF' }]}>
        <View style={styles.fractionExampleHeader}>
          <Text style={styles.fractionExampleTitle}>Class 5 Fraction Operations:</Text>
          <Text style={styles.fractionExampleEmoji}>💡</Text>
        </View>
        <Text style={styles.fractionExampleText}>Like Addition: 2/7 + 3/7 = 5/7</Text>
        <Text style={styles.fractionExampleText}>Unlike Addition: 1/2 + 1/3 = (3+2)/6 = 5/6</Text>
        <Text style={styles.fractionExampleText}>Multiplication: 2/3 × 3/4 = 6/12 = 1/2</Text>
        <Text style={styles.fractionExampleText}>Reciprocal & Division: 3/4 ÷ 1/2 = 3/4 × 2/1 = 6/4 = 3/2</Text>
      </View>
    </View>
  );

  const renderPercentage = () => (
    <View style={[styles.contentContainer, { backgroundColor: '#FDEDEC' }]}>
      <View style={styles.contentHeader}>
        <Text style={[styles.contentTitle, { color: '#C0392B' }]}>📈 Percentage</Text>
        <Text style={styles.contentHeaderEmoji}>📈</Text>
      </View>
      <View style={styles.percentageGrid}>
        <View style={[styles.percentageCard, { backgroundColor: '#C0392B' }]}>
          <Text style={styles.percentageValue}>50%</Text>
          <Text style={styles.percentageName}>Half</Text>
          <View style={styles.percentageVisual}>
            <View style={[styles.percentageBar, { width: '50%', backgroundColor: '#FFD700' }]} />
          </View>
          <Text style={styles.percentageCardEmoji}>📊</Text>
        </View>
        <View style={[styles.percentageCard, { backgroundColor: '#2471A3' }]}>
          <Text style={styles.percentageValue}>25%</Text>
          <Text style={styles.percentageName}>Quarter</Text>
          <View style={styles.percentageVisual}>
            <View style={[styles.percentageBar, { width: '25%', backgroundColor: '#FFD700' }]} />
          </View>
          <Text style={styles.percentageCardEmoji}>📊</Text>
        </View>
        <View style={[styles.percentageCard, { backgroundColor: '#1E8449' }]}>
          <Text style={styles.percentageValue}>75%</Text>
          <Text style={styles.percentageName}>Three Quarters</Text>
          <View style={styles.percentageVisual}>
            <View style={[styles.percentageBar, { width: '75%', backgroundColor: '#FFD700' }]} />
          </View>
          <Text style={styles.percentageCardEmoji}>📊</Text>
        </View>
        <View style={[styles.percentageCard, { backgroundColor: '#6C3483' }]}>
          <Text style={styles.percentageValue}>100%</Text>
          <Text style={styles.percentageName}>Full</Text>
          <View style={styles.percentageVisual}>
            <View style={[styles.percentageBar, { width: '100%', backgroundColor: '#FFD700' }]} />
          </View>
          <Text style={styles.percentageCardEmoji}>📊</Text>
        </View>
      </View>
      <View style={[styles.percentageExample, { backgroundColor: '#FADBD8' }]}>
        <View style={styles.percentageExampleHeader}>
          <Text style={styles.percentageExampleTitle}>Percentage Calculations:</Text>
          <Text style={styles.percentageExampleEmoji}>📝</Text>
        </View>
        <Text style={styles.percentageExampleText}>25% of 200 = 50</Text>
        <Text style={styles.percentageExampleText}>10% of 500 = 50</Text>
        <Text style={styles.percentageExampleText}>75% of 100 = 75</Text>
      </View>
    </View>
  );

  const renderAlgebra = () => (
    <View style={[styles.contentContainer, { backgroundColor: '#E8F8F5' }]}>
      <View style={styles.contentHeader}>
        <Text style={[styles.contentTitle, { color: '#1ABC9C' }]}>🔢 Algebra Basics</Text>
        <Text style={styles.contentHeaderEmoji}>🔢</Text>
      </View>
      <View style={styles.algebraGrid}>
        <View style={[styles.algebraCard, { backgroundColor: '#1ABC9C' }]}>
          <Text style={styles.algebraEmoji}>🔤</Text>
          <Text style={styles.algebraName}>Variables</Text>
          <Text style={styles.algebraDesc}>x, y, z represent unknown values</Text>
          <Text style={styles.algebraCardEmoji}>🔤</Text>
        </View>
        <View style={[styles.algebraCard, { backgroundColor: '#2471A3' }]}>
          <Text style={styles.algebraEmoji}>➕</Text>
          <Text style={styles.algebraName}>Expressions</Text>
          <Text style={styles.algebraDesc}>2x + 3, 5y - 2</Text>
          <Text style={styles.algebraCardEmoji}>➕</Text>
        </View>
        <View style={[styles.algebraCard, { backgroundColor: '#1E8449' }]}>
          <Text style={styles.algebraEmoji}>⚖️</Text>
          <Text style={styles.algebraName}>Equations</Text>
          <Text style={styles.algebraDesc}>2x + 3 = 7, x = 2</Text>
          <Text style={styles.algebraCardEmoji}>⚖️</Text>
        </View>
        <View style={[styles.algebraCard, { backgroundColor: '#D35400' }]}>
          <Text style={styles.algebraEmoji}>📐</Text>
          <Text style={styles.algebraName}>Formulas</Text>
          <Text style={styles.algebraDesc}>Perimeter = 2(l + b)</Text>
          <Text style={styles.algebraCardEmoji}>📐</Text>
        </View>
      </View>
      <View style={[styles.algebraExample, { backgroundColor: '#D5F5E3' }]}>
        <View style={styles.algebraExampleHeader}>
          <Text style={styles.algebraExampleTitle}>Solve: 2x + 3 = 7</Text>
          <Text style={styles.algebraExampleEmoji}>✅</Text>
        </View>
        <Text style={styles.algebraExampleText}>Step 1: 2x = 7 - 3 = 4</Text>
        <Text style={styles.algebraExampleText}>Step 2: x = 4 ÷ 2 = 2</Text>
        <Text style={styles.algebraExampleText}>Answer: x = 2</Text>
      </View>
    </View>
  );

  const renderGeometry = () => (
    <View style={[styles.contentContainer, { backgroundColor: '#FCF3CF' }]}>
      <View style={styles.contentHeader}>
        <Text style={[styles.contentTitle, { color: '#7D6608' }]}>📐 Angles, 3D Solids & Volume</Text>
        <Text style={styles.contentHeaderEmoji}>📐</Text>
      </View>
      <View style={styles.geometryGrid}>
        <View style={[styles.geometryCard, { backgroundColor: '#7D6608' }]}>
          <Text style={styles.geometryEmoji}>📐</Text>
          <Text style={styles.geometryName}>Angles & Types</Text>
          <Text style={styles.geometryProps}>{'Acute (< 90°), Right (90°)'}</Text>
          <Text style={styles.geometryFormula}>{'Obtuse (> 90°), Straight (180°)'}</Text>
          <Text style={styles.geometryCardEmoji}>📏</Text>
        </View>
        <View style={[styles.geometryCard, { backgroundColor: '#1E8449' }]}>
          <Text style={styles.geometryEmoji}>📦</Text>
          <Text style={styles.geometryName}>Cuboid & Volume</Text>
          <Text style={styles.geometryProps}>6 rectangular faces, 12 edges</Text>
          <Text style={styles.geometryFormula}>Volume = l × b × h</Text>
          <Text style={styles.geometryCardEmoji}>🧊</Text>
        </View>
        <View style={[styles.geometryCard, { backgroundColor: '#2471A3' }]}>
          <Text style={styles.geometryEmoji}>🎲</Text>
          <Text style={styles.geometryName}>Cube & Volume</Text>
          <Text style={styles.geometryProps}>6 equal square faces</Text>
          <Text style={styles.geometryFormula}>Volume = s × s × s (s³)</Text>
          <Text style={styles.geometryCardEmoji}>🧊</Text>
        </View>
        <View style={[styles.geometryCard, { backgroundColor: '#C0392B' }]}>
          <Text style={styles.geometryEmoji}>🟩</Text>
          <Text style={styles.geometryName}>Perimeter vs Area</Text>
          <Text style={styles.geometryProps}>Perimeter = Boundary distance</Text>
          <Text style={styles.geometryFormula}>Area = Space inside (l × b)</Text>
          <Text style={styles.geometryCardEmoji}>📐</Text>
        </View>
      </View>
    </View>
  );


  // Grade 5 Volume & Capacity
  const volumeExamples = [
    {
      shape: 'Cube (घन)',
      formula: 'Volume = Side × Side × Side = s³',
      example: 'Edge = 4 cm\n• Volume = 4 × 4 × 4 = 64 cu cm (cm³)',
      emoji: '🧊',
      color: '#0F766E'
    },
    {
      shape: 'Cuboid (घनाभ - Box / Room)',
      formula: 'Volume = Length × Breadth × Height = l × b × h',
      example: 'Length = 8 cm, Breadth = 5 cm, Height = 3 cm\n• Volume = 8 × 5 × 3 = 120 cu cm (cm³)',
      emoji: '📦',
      color: '#0369A1'
    },
  ];

  // Grade 5 Profit & Loss
  const profitLossExamples = [
    {
      type: 'Profit (लाभ / फायदा)',
      condition: 'When Selling Price (SP) is GREATER than Cost Price (CP)',
      formula: 'Profit = SP - CP',
      example: 'Riya bought a storybook for ₹120 (CP) and sold it to a friend for ₹150 (SP).\n• Profit = ₹150 - ₹120 = ₹30! 🎉',
      emoji: '📈',
      color: '#10B981'
    },
    {
      type: 'Loss (हानि / नुकसान)',
      condition: 'When Cost Price (CP) is GREATER than Selling Price (SP)',
      formula: 'Loss = CP - SP',
      example: 'A shopkeeper bought a toy for ₹200 (CP) and had to clear it for ₹160 (SP).\n• Loss = ₹200 - ₹160 = ₹40. 📉',
      emoji: '📉',
      color: '#EF4444'
    },
  ];

  const renderVolume = () => (
    <View style={styles.topicContainer}>
      <View style={styles.contentHeader}>
        <Text style={[styles.topicTitle, { color: '#0F766E' }]}>📦 Volume & Capacity</Text>
        <Text style={styles.contentHeaderEmoji}>🧊</Text>
      </View>

      <View style={{ backgroundColor: '#F0FDFA', padding: 12, borderRadius: 12, marginBottom: 14, borderWidth: 1, borderColor: '#CCFBF1' }}>
        <Text style={{ fontSize: moderateScale(13), fontWeight: '800', color: '#115E59' }}>
          💡 What is Volume?
        </Text>
        <Text style={{ fontSize: moderateScale(12), color: '#0F766E', marginTop: 4, lineHeight: 17 }}>
          Volume is the amount of 3-dimensional space occupied by a solid object. Measured in cubic centimeters (cm³) or cubic meters (m³)!\n
          • 1 Litre (L) = 1000 millilitres (mL) = 1000 cm³
        </Text>
      </View>

      {volumeExamples.map((item, idx) => (
        <View key={idx} style={[styles.geometryCard, { backgroundColor: item.color, marginBottom: 12 }]}>
          <Text style={[styles.geometryName, { color: '#FFF' }]}>{item.emoji} {item.shape}</Text>
          <View style={{ backgroundColor: '#FFF', padding: 8, borderRadius: 8, marginVertical: 6 }}>
            <Text style={{ fontSize: moderateScale(12), fontWeight: '800', color: item.color }}>
              Formula: {item.formula}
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

  const renderProfitLoss = () => (
    <View style={styles.topicContainer}>
      <View style={styles.contentHeader}>
        <Text style={[styles.topicTitle, { color: '#D97706' }]}>💰 Profit and Loss (लाभ-हानि)</Text>
        <Text style={styles.contentHeaderEmoji}>🏷️</Text>
      </View>

      <View style={{ backgroundColor: '#FFFBEB', padding: 12, borderRadius: 12, marginBottom: 14, borderWidth: 1, borderColor: '#FDE68A' }}>
        <Text style={{ fontSize: moderateScale(13), fontWeight: '800', color: '#92400E' }}>
          💡 Business Key Terms:
        </Text>
        <Text style={{ fontSize: moderateScale(12), color: '#B45309', marginTop: 4, lineHeight: 17 }}>
          • Cost Price (CP / क्रय मूल्य): Price at which an article is bought.\n
          • Selling Price (SP / विक्रय मूल्य): Price at which an article is sold to a customer.
        </Text>
      </View>

      {profitLossExamples.map((item, idx) => (
        <View key={idx} style={[styles.geometryCard, { backgroundColor: item.color, marginBottom: 12 }]}>
          <Text style={[styles.geometryName, { color: '#FFF' }]}>{item.emoji} {item.type}</Text>
          <Text style={{ fontSize: moderateScale(12), color: '#FFF', marginTop: 2 }}>{item.condition}</Text>
          <View style={{ backgroundColor: '#FFF', padding: 8, borderRadius: 8, marginVertical: 6 }}>
            <Text style={{ fontSize: moderateScale(13), fontWeight: '900', color: item.color }}>
              {item.formula}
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

    return (
      <View style={[styles.contentContainer, { backgroundColor: '#FDEBD0' }]}>
        <View style={styles.contentHeader}>
          <Text style={[styles.contentTitle, { color: '#E67E22' }]}>📝 Word Problems</Text>
          <Text style={styles.contentHeaderEmoji}>📝</Text>
        </View>
        <Text style={styles.problemText}>{problem.q}</Text>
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
              onPress={() => checkAnswer(option, problem.a)}
              disabled={showResult}
            >
              <Text style={styles.optionText}>{option}</Text>
              <Text style={styles.optionEmoji}>✅</Text>
            </AnimatedPressable>
          ))}
        </View>
        {showResult && (
          <View style={[styles.resultBox, { backgroundColor: '#FADBD8' }]}>
            <View style={styles.resultHeader}>
              <Text style={[styles.resultText, { color: isCorrect ? '#1E8449' : '#C0392B' }]}>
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
      addition: { bg: '#D5F5E3', main: '#1E8449', light: '#27AE60' },
      subtraction: { bg: '#FDEDEC', main: '#C0392B', light: '#E74C3C' },
      multiplication: { bg: '#EBF5FB', main: '#2471A3', light: '#2980B9' },
      division: { bg: '#FDEBD0', main: '#D35400', light: '#E67E22' },
    };

    const colorScheme = colors[op];

    return (
      <View style={[styles.contentContainer, { backgroundColor: colorScheme.bg }]}>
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
                { backgroundColor: optionColors[index % optionColors.length] },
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
              <Text style={styles.correctAnswerText}>Answer: {correctAnswer}</Text>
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
          title={"Class 5 Maths"}
          subtitle={"Master mathematics!"}
          levelLabel="CLASS 5"
          onBack={handleBack}
          rightActions={<SubjectHeaderDoneButton classKey="class5" subjectKey="maths" subjectName="Class 5 Maths" />}
          stats={[
            { icon: '', label: '🔢 Numbers & Sums' },
            { icon: '', label: '🎯 Practice' },
            { icon: '⭐', label: 'Class 5' },
          ]}
        />

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.scrollContent, { paddingBottom: 40 }]}>
          <SubjectProgressBanner classKey="class5" subjectKey="maths" subjectName="Maths" />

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
              const chipColor = topic.color || '#1E8449';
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
                    if (topic.id !== 'fractions' && topic.id !== 'decimals' && 
                        topic.id !== 'geometry' && topic.id !== 'wordproblems' &&
                        topic.id !== 'percentage' && topic.id !== 'algebra' &&
                        topic.id !== 'volume' && topic.id !== 'profit_loss') {
                      generateQuestion(topic.id);
                    }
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
                        {topic.name}
                      </Text>
                      <Text style={styles.headingDescText}>{topic.desc || `Explore ${topic.name} and interactive math problems.`}</Text>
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
          title={"Class 5 Maths"}
          subtitle={"Master mathematics!"}
          levelLabel="CLASS 5"
          onBack={handleBack}
          rightActions={<SubjectHeaderDoneButton classKey="class5" subjectKey="maths" subjectName="Class 5 Maths" />}
          stats={[
            { icon: '', label: '🔢 Numbers & Sums' },
            { icon: '', label: '🎯 Practice' },
            { icon: '⭐', label: 'Class 5' },
          ]}
        />

      <ScrollView 
        contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max((bottomInset || 0) + 20, 40) }]}
        showsVerticalScrollIndicator={false}
      >
        <SubjectProgressBanner classKey="class5" subjectKey="maths" subjectName="Maths" />
                {/* Breadcrumb Bar */}
        <View style={styles.breadcrumbBar}>
          <TouchableOpacity
            style={styles.breadcrumbBackPill}
            onPress={() => {
              Vibration.vibrate(8);
              setSelectedTopic(null);
            }}
          >
            <Icon name="arrow-back" size={15} color="#1E8449" />
            <Text style={[styles.breadcrumbBackPillText, { color: '#1E8449' }]}>All Headings</Text>
          </TouchableOpacity>
          <Text style={styles.breadcrumbTopicInfo}>
            Heading {currentTopicIndex + 1} of {topics.length}: {currentTopic?.name}
          </Text>
        </View>


      {selectedTopic === 'volume' && renderVolume()}
      {selectedTopic === 'profit_loss' && renderProfitLoss()}
      {selectedTopic === 'addition' && renderOperation('addition')}
      {selectedTopic === 'subtraction' && renderOperation('subtraction')}
      {selectedTopic === 'multiplication' && renderOperation('multiplication')}
      {selectedTopic === 'division' && renderOperation('division')}
      {selectedTopic === 'fractions' && renderFractions()}
      {selectedTopic === 'decimals' && renderDecimals()}
      {selectedTopic === 'percentage' && renderPercentage()}
      {selectedTopic === 'algebra' && renderAlgebra()}
      {selectedTopic === 'geometry' && renderGeometry()}
      {selectedTopic === 'wordproblems' && renderWordProblems()}

      {!selectedTopic && (
        <View style={styles.welcomeContainer}>
          <Text style={styles.welcomeEmoji}>🧮</Text>
          <Text style={styles.welcomeText}>Welcome to Maths Class!</Text>
          <Text style={styles.welcomeSubtext}>Select a topic to start practicing</Text>
        </View>
      )}

        {selectedTopic && (
          <TopicUnlockBar
            classKey="class5"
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
            accentColor="#8E44AD"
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
                    nextId !== 'percentage' && nextId !== 'algebra' &&
                    nextId !== 'volume' && nextId !== 'profit_loss') {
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
    color: '#1E8449',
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
    color: '#636E72',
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
    color: '#2D3436',
  },
  fractionExampleText: {
    fontSize: 15,
    color: '#6C3483',
    marginTop: 5,
  },
  decimalGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  decimalVisualText: {
    fontSize: moderateScale(12),
    color: 'rgba(255, 255, 255, 0.9)',
    marginTop: 4,
    lineHeight: moderateScale(16),
  },
  fractionProp: {
    fontSize: moderateScale(11.5),
    color: 'rgba(255, 255, 255, 0.85)',
    marginTop: 3,
  },
  topicContainer: {
    marginBottom: 20,
  },
  topicTitle: {
    fontSize: moderateScale(16.5),
    fontWeight: '800',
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
    color: '#2D3436',
  },
  decimalExampleText: {
    fontSize: 15,
    color: '#27AE60',
    marginTop: 5,
  },
  percentageGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  percentageCard: {
    width: '48%',
    padding: 12,
    borderRadius: 10,
    marginBottom: 10,
    alignItems: 'center',
    position: 'relative',
  },
  percentageCardEmoji: {
    position: 'absolute',
    top: 5,
    right: 5,
    fontSize: 12,
  },
  percentageValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFD700',
  },
  percentageName: {
    fontSize: 14,
    color: '#FFFFFF',
    marginTop: 2,
  },
  percentageVisual: {
    width: '100%',
    height: 8,
    backgroundColor: '#DFE6E9',
    borderRadius: 4,
    marginTop: 5,
    overflow: 'hidden',
  },
  percentageBar: {
    height: '100%',
    borderRadius: 4,
  },
  percentageExample: {
    padding: 15,
    borderRadius: 10,
    marginTop: 10,
  },
  percentageExampleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  percentageExampleEmoji: {
    fontSize: 20,
  },
  percentageExampleTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2D3436',
  },
  percentageExampleText: {
    fontSize: 15,
    color: '#C0392B',
    marginTop: 5,
  },
  algebraGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  algebraCard: {
    width: '48%',
    padding: 12,
    borderRadius: 10,
    marginBottom: 10,
    alignItems: 'center',
    position: 'relative',
  },
  algebraCardEmoji: {
    position: 'absolute',
    top: 5,
    right: 5,
    fontSize: 12,
  },
  algebraEmoji: {
    fontSize: 30,
  },
  algebraName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFD700',
    marginTop: 5,
  },
  algebraDesc: {
    fontSize: 12,
    color: '#FFFFFF',
    textAlign: 'center',
  },
  algebraExample: {
    padding: 15,
    borderRadius: 10,
    marginTop: 10,
  },
  algebraExampleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  algebraExampleEmoji: {
    fontSize: 20,
  },
  algebraExampleTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2D3436',
  },
  algebraExampleText: {
    fontSize: 15,
    color: '#1ABC9C',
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
    fontSize: 13,
    color: '#4ECDC4',
    fontWeight: 'bold',
    marginTop: 2,
  },
  problemText: {
    fontSize: 18,
    color: '#2D3436',
    marginBottom: 20,
    textAlign: 'center',
    lineHeight: 28,
  },
  welcomeContainer: {
    margin: 20,
    padding: 36,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  welcomeEmoji: {
    fontSize: 48,
    marginBottom: 10,
  },
  welcomeText: {
    fontSize: moderateScale(20),
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 6,
  },
  welcomeSubtext: {
    fontSize: moderateScale(14),
    color: '#64748B',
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

export default Class5MathsScreen;