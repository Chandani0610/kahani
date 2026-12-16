import SubjectHeaderDoneButton from '../../../../components/SubjectHeaderDoneButton';
import ModernNurseryHeader from '../../../../components/ModernNurseryHeader';
import MascotFooterBanner from '../../../../components/MascotFooterBanner';
import SoundHelper from '../../../../utils/SoundHelper';
import SubjectProgressBanner from '../../../../components/SubjectProgressBanner';
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Vibration, Dimensions, StatusBar, BackHandler } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useScreenInsets } from '../../../../hooks/useScreenInsets';
import { moderateScale } from '../../../../utils/responsive';
import classProgressService from '../../../../services/classProgressService';
import {
  AnimatedPressable,
  AnimatedProgressBar,
  CelebrationConfetti,
  FadeSlideIn,
  useShakeAnimation,
} from '../../../../components/AnimatedUI';


const Class4QuizScreen = ({ navigation }) => {
  const { statusBarHeight, bottom: bottomInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [subjectFilter, setSubjectFilter] = useState('all');
  const { shakeStyle, triggerShake } = useShakeAnimation();

  // Handle back navigation - INSTANT BACK WITHOUT ANY POPUP
  const handleBack = () => {
    try { SoundHelper.stop(); } catch (_) {}
    Vibration.vibrate(10);
    navigation.goBack();
  };

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      try { SoundHelper.stop(); } catch (_) {}
      if (navigation?.canGoBack?.()) {
        navigation.goBack();
        return true;
      }
      return false;
    });
    return () => {
      sub.remove();
      try { SoundHelper.stop(); } catch (_) {}
    };
  }, [navigation]);
  
  const subjects = [
    { id: 'all', name: 'All', color: '#6C3483' },
    { id: 'english', name: 'English', color: '#2471A3' },
    { id: 'maths', name: 'Maths', color: '#1E8449' },
    { id: 'science', name: 'Science', color: '#27AE60' },
    { id: 'social', name: 'Social', color: '#D35400' },
    { id: 'computer', name: 'Computer', color: '#8E44AD' },
    { id: 'hindi', name: 'Hindi', color: '#D4AC0D' },
  ];

  // Different colors for answer options
  const answerColors = [
    '#FF6B6B', // Red
    '#4ECDC4', // Teal
    '#45B7D1', // Blue
    '#96CEB4', // Light Green
    '#FFEAA7', // Yellow
    '#DDA0DD', // Plum
    '#FF8A5C', // Orange
    '#A29BFE', // Lavender
    '#FD79A8', // Pink
    '#00B894', // Mint
    '#FDCB6E', // Gold
    '#E17055', // Coral
    '#00CEC9', // Dark Teal
    '#6C5CE7', // Purple
    '#FAB1A0', // Peach
    '#81ECEC', // Light Blue
  ];

  const allQuestions = [
    // ============ ENGLISH (10 Questions) ============
    {
      subject: 'english',
      question: 'Which of the following is an Abstract Noun that names a feeling or quality?',
      options: ['Table', 'Bravery', 'River', 'Pencil'],
      correct: 1,
    },
    {
      subject: 'english',
      question: 'What type of sentence is: "Please close the classroom door quietly"?',
      options: ['Declarative', 'Interrogative', 'Imperative (Command/Request)', 'Exclamatory'],
      correct: 2,
    },
    {
      subject: 'english',
      question: 'Which sentence is in the Future Tense?',
      options: ['I played football', 'I play football', 'I will play football', 'I was playing football'],
      correct: 2,
    },
    {
      subject: 'english',
      question: 'What is a synonym for "Huge"?',
      options: ['Tiny', 'Gigantic', 'Narrow', 'Little'],
      correct: 1,
    },
    {
      subject: 'english',
      question: 'What is the meaning of the idiom "A piece of cake"?',
      options: ['A sweet bakery slice', 'Something very easy to do', 'A difficult puzzle', 'A birthday party'],
      correct: 1,
    },
    {
      subject: 'english',
      question: 'Which Collective Noun completes: "A _____ of lions was resting under the banyan tree"?',
      options: ['Flock', 'Pride', 'Swarm', 'Pack'],
      correct: 1,
    },
    {
      subject: 'english',
      question: 'Complete the simile: "He remained as cool as a _____ during the difficult test."',
      options: ['Iceberg', 'Cucumber', 'Winter', 'Snowman'],
      correct: 1,
    },
    {
      subject: 'english',
      question: 'In the sentence "The golden eagle flew across the blue sky", what is the Subject?',
      options: ['The golden eagle', 'Flew across', 'The blue sky', 'Sky'],
      correct: 0,
    },
    {
      subject: 'english',
      question: 'Which is the superlative degree of the adjective "Good"?',
      options: ['Gooder', 'Better', 'Best', 'Most good'],
      correct: 2,
    },
    {
      subject: 'english',
      question: 'What does the idiom "Break the ice" mean?',
      options: ['To crack ice cubes', 'To start conversation in a friendly way', 'To feel cold', 'To break glass'],
      correct: 1,
    },

    // ============ MATHS (10 Questions) ============
    {
      subject: 'maths',
      question: 'What is 25 × 4?',
      options: ['75', '100', '125', '150'],
      correct: 1,
    },
    {
      subject: 'maths',
      question: 'What is 3/4 + 1/4 equal to?',
      options: ['1/2', '1', '4/8', '2'],
      correct: 1,
    },
    {
      subject: 'maths',
      question: 'How many centimeters (cm) are in 1 meter?',
      options: ['10 cm', '50 cm', '100 cm', '1000 cm'],
      correct: 2,
    },
    {
      subject: 'maths',
      question: 'What is the perimeter of a square with a side length of 6 cm?',
      options: ['12 cm', '18 cm', '24 cm', '36 cm'],
      correct: 2,
    },
    {
      subject: 'maths',
      question: 'Which of the following is the ONLY even prime number in mathematics?',
      options: ['0', '2', '4', '6'],
      correct: 1,
    },
    {
      subject: 'maths',
      question: 'What is the area of a rectangle with length 8 cm and breadth 5 cm?',
      options: ['26 sq cm', '40 sq cm', '30 sq cm', '48 sq cm'],
      correct: 1,
    },
    {
      subject: 'maths',
      question: 'Which of these numbers is a COMPOSITE number?',
      options: ['2', '3', '5', '9'],
      correct: 3,
    },
    {
      subject: 'maths',
      question: 'What are all the factors of number 12?',
      options: ['1, 2, 3, 4, 6, 12', '2, 4, 6, 8, 12', '1, 12', '3, 4, 6'],
      correct: 0,
    },
    {
      subject: 'maths',
      question: 'What is the decimal equivalent of fraction 1/2?',
      options: ['0.2', '0.5', '0.25', '0.05'],
      correct: 1,
    },
    {
      subject: 'maths',
      question: 'The number 1 is:',
      options: ['Prime only', 'Composite only', 'Neither prime nor composite', 'Both prime and composite'],
      correct: 2,
    },

    // ============ SCIENCE (10 Questions) ============
    {
      subject: 'science',
      question: 'Which human organ system breaks down food to give us energy?',
      options: ['Digestive System', 'Circulatory System', 'Respiratory System', 'Nervous System'],
      correct: 0,
    },
    {
      subject: 'science',
      question: 'What is the boiling point of pure water at sea level?',
      options: ['50°C', '80°C', '100°C', '120°C'],
      correct: 2,
    },
    {
      subject: 'science',
      question: 'Which state of matter has a fixed volume but takes the shape of its container?',
      options: ['Solid', 'Liquid', 'Gas', 'Plasma'],
      correct: 1,
    },
    {
      subject: 'science',
      question: 'During photosynthesis, which gas is absorbed by green leaves from the air?',
      options: ['Oxygen', 'Carbon Dioxide', 'Nitrogen', 'Helium'],
      correct: 1,
    },
    {
      subject: 'science',
      question: 'How many permanent teeth does a normal adult human have in total?',
      options: ['20 teeth', '28 teeth', '32 teeth', '36 teeth'],
      correct: 2,
    },
    {
      subject: 'science',
      question: 'What is the hardest substance in the entire human body?',
      options: ['Femur bone', 'Enamel of teeth', 'Fingernails', 'Skull'],
      correct: 1,
    },
    {
      subject: 'science',
      question: 'Which sharp pointed teeth are specialized for tearing food?',
      options: ['Incisors', 'Canines', 'Premolars', 'Molars'],
      correct: 1,
    },
    {
      subject: 'science',
      question: 'Which friendly bacterium turns warm milk into sweet curd?',
      options: ['Amoeba', 'Lactobacillus', 'Yeast', 'Virus'],
      correct: 1,
    },
    {
      subject: 'science',
      question: 'What invisible force pulls falling balls and apples down toward the Earth?',
      options: ['Friction', 'Gravitational Force', 'Magnetic Force', 'Muscular Force'],
      correct: 1,
    },
    {
      subject: 'science',
      question: 'What chemical turns blue-black in the presence of starch produced during photosynthesis?',
      options: ['Salt water', 'Iodine solution', 'Vinegar', 'Alcohol'],
      correct: 1,
    },

    // ============ SOCIAL STUDIES (10 Questions) ============
    {
      subject: 'social',
      question: 'Which mountain range guards the northern border of India?',
      options: ['Aravalli Range', 'Himalayas', 'Western Ghats', 'Satpura Range'],
      correct: 1,
    },
    {
      subject: 'social',
      question: 'What is the Great Indian Desert located in western Rajasthan called?',
      options: ['Sahara Desert', 'Thar Desert', 'Gobi Desert', 'Kalahari Desert'],
      correct: 1,
    },
    {
      subject: 'social',
      question: 'Which fertile soil brought down by Himalayan rivers makes the Northern Plains the "Food Bowl of India"?',
      options: ['Black Soil', 'Alluvial Soil', 'Red Soil', 'Laterite Soil'],
      correct: 1,
    },
    {
      subject: 'social',
      question: 'The minimum age required to vote in Indian democratic elections is:',
      options: ['16 years', '18 years', '21 years', '25 years'],
      correct: 1,
    },
    {
      subject: 'social',
      question: 'Where is India’s oldest operating oil refinery and oil well located?',
      options: ['Mumbai High', 'Digboi (Assam)', 'Jharia', 'Bokaro'],
      correct: 1,
    },
    {
      subject: 'social',
      question: 'Which moisture-bearing winds bring summer monsoon rains across India from June to September?',
      options: ['North-East Monsoon', 'South-West Monsoon', 'Western Disturbances', 'Loo'],
      correct: 1,
    },
    {
      subject: 'social',
      question: 'Which state in India is the largest by land area?',
      options: ['Uttar Pradesh', 'Rajasthan', 'Madhya Pradesh', 'Maharashtra'],
      correct: 1,
    },
    {
      subject: 'social',
      question: 'Which mineral is called the "Black Diamond" and is mined in Jharia and Raniganj?',
      options: ['Iron ore', 'Coal', 'Gold', 'Bauxite'],
      correct: 1,
    },
    {
      subject: 'social',
      question: 'The hot, dry, dusty afternoon summer winds blowing across northern India are called:',
      options: ['Breeze', 'Loo', 'Cyclone', 'Typhoon'],
      correct: 1,
    },
    {
      subject: 'social',
      question: 'Which volcanic black soil in the Deccan Plateau is ideal for growing bumper cotton crops?',
      options: ['Black Soil (Regur)', 'Alluvial Soil', 'Sandy Soil', 'Mountain Soil'],
      correct: 0,
    },

    // ============ COMPUTER (10 Questions) ============
    {
      subject: 'computer',
      question: 'In computer programming, what is a step-by-step procedure to solve a problem called?',
      options: ['Hardware', 'Algorithm', 'Browser', 'Folder'],
      correct: 1,
    },
    {
      subject: 'computer',
      question: 'Which geometrical symbol represents START and STOP in a flowchart?',
      options: ['Rectangle', 'Oval', 'Diamond', 'Parallelogram'],
      correct: 1,
    },
    {
      subject: 'computer',
      question: 'Which flowchart symbol is used for testing conditions and taking DECISIONS?',
      options: ['Oval', 'Diamond', 'Rectangle', 'Circle'],
      correct: 1,
    },
    {
      subject: 'computer',
      question: 'Which key is pressed on the keyboard to start a full-screen PowerPoint Slide Show?',
      options: ['F1', 'F5', 'F8', 'F12'],
      correct: 1,
    },
    {
      subject: 'computer',
      question: 'Which of the following is a widely used Web Browser application?',
      options: ['Google Chrome', 'MS Excel', 'Notepad', 'Calculator'],
      correct: 0,
    },
    {
      subject: 'computer',
      question: 'Which keyboard shortcut is used to align selected text to the CENTER in MS Word?',
      options: ['Ctrl + L', 'Ctrl + E', 'Ctrl + R', 'Ctrl + J'],
      correct: 1,
    },
    {
      subject: 'computer',
      question: 'What is the unique web address of a website known as (e.g. https://www.kahaniland.com)?',
      options: ['URL', 'RAM', 'CPU', 'USB'],
      correct: 0,
    },
    {
      subject: 'computer',
      question: 'Where do mistakenly deleted files and folders go before permanent deletion?',
      options: ['My Documents', 'Recycle Bin', 'Control Panel', 'Start Menu'],
      correct: 1,
    },
    {
      subject: 'computer',
      question: 'In an email, which icon allows you to attach homework documents or pictures?',
      options: ['Scissors', 'Paperclip', 'Magnifier', 'Star'],
      correct: 1,
    },
    {
      subject: 'computer',
      question: 'Which flowchart symbol represents INPUT (taking data) and OUTPUT (showing results)?',
      options: ['Parallelogram', 'Rectangle', 'Circle', 'Triangle'],
      correct: 0,
    },

    // ============ HINDI (10 Questions) ============
    {
      subject: 'hindi',
      question: 'जो शब्द संज्ञा या सर्वनाम की विशेषता (खूबी) बताते हैं, उन्हें क्या कहते हैं?',
      options: ['विशेषण', 'क्रिया', 'कारक', 'काल'],
      correct: 0,
    },
    {
      subject: 'hindi',
      question: 'जो काम आने वाले समय (कल) में होगा, उसे कौन सा काल कहते हैं?',
      options: ['भूतकाल', 'वर्तमान काल', 'भविष्यत काल', 'इनमें से कोई नहीं'],
      correct: 2,
    },
    {
      subject: 'hindi',
      question: 'मुहावरे "आँखों का तारा" का सही अर्थ क्या है?',
      options: ['बहुत प्यारा होना', 'तारे गिनना', 'दूर देखना', 'गुस्सा करना'],
      correct: 0,
    },
    {
      subject: 'hindi',
      question: '"जो कभी न मरे" - अनेक शब्दों के लिए एक सही शब्द कौन सा है?',
      options: ['अमर', 'अजर', 'विद्वान', 'साहसी'],
      correct: 0,
    },
    {
      subject: 'hindi',
      question: '"पेड़ से पत्ता गिरा" - वाक्य में "पेड़ से" में कौन सा कारक है?',
      options: ['कर्ता कारक', 'कर्म कारक', 'अपादान कारक (अलग होना)', 'करण कारक'],
      correct: 2,
    },
    {
      subject: 'hindi',
      question: 'हिंदी व्याकरण में कुल कितने कारक भेद माने गए हैं?',
      options: ['५', '६', '८ (आठ कारक)', '१०'],
      correct: 2,
    },
    {
      subject: 'hindi',
      question: '"सुपुत्र" शब्द में कौन सा उपसर्ग लगा है?',
      options: ['सु', 'पुत्र', 'स', 'कु'],
      correct: 0,
    },
    {
      subject: 'hindi',
      question: '"चमकदार" शब्द में कौन सा प्रत्यय जुड़ा हुआ है?',
      options: ['चमक', 'दार', 'र', 'दारक'],
      correct: 1,
    },
    {
      subject: 'hindi',
      question: 'कर्ता कारक का मुख्य विभक्ति चिह्न (परसर्ग) कौन सा है?',
      options: ['को', 'से', 'ने', 'के लिए'],
      correct: 2,
    },
    {
      subject: 'hindi',
      question: '"जिसका आचरण अच्छा हो" - वाक्यांश के लिए एक शब्द क्या होगा?',
      options: ['सदाचारी', 'दुराचारी', 'अधर्मी', 'स्वार्थी'],
      correct: 0,
    },
  ];

  const filteredQuestions = subjectFilter === 'all' 
    ? allQuestions 
    : allQuestions.filter(q => q.subject === subjectFilter);

  const totalQuestions = filteredQuestions.length;

  const handleAnswer = (index) => {
    if (selectedAnswer !== null) return;
    Vibration.vibrate(10);
    setSelectedAnswer(index);
    const isCorrect = index === filteredQuestions[currentQuestion]?.correct;
    if (isCorrect) {
      setScore(prev => prev + 1);
      // Sound silenced per user request
    } else {
      triggerShake();
      // Sound silenced per user request
    }
  };

  const handleNext = () => {
    Vibration.vibrate(10);
    if (currentQuestion < totalQuestions - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setSelectedAnswer(null);
    } else {
      setShowResult(true);
      classProgressService.saveQuizProgress('class4', 'quiz', score, totalQuestions);
    }
  };

  const handleReset = () => {
    Vibration.vibrate(20);
    setCurrentQuestion(0);
    setScore(0);
    setSelectedAnswer(null);
    setShowResult(false);
  };

  const handleSubjectChange = (subjectId) => {
    Vibration.vibrate(15);
    setSubjectFilter(subjectId);
    setCurrentQuestion(0);
    setScore(0);
    setSelectedAnswer(null);
    setShowResult(false);
  };

  if (totalQuestions === 0) {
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
        <LinearGradient
          colors={['#6C3483', '#512E5F']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.header, { minHeight: headerMinHeight, paddingTop: headerPaddingTop, paddingBottom: headerPaddingBottom,}]}
        >
          <View style={styles.headerRow}>
            <TouchableOpacity onPress={handleBack} style={styles.backButton}>
              <Icon name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>
            <View style={styles.headerTextContainer}>
              <View style={styles.gradeBadge}>
                <Text style={styles.gradeBadgeText}>CLASS 4 QUIZ 🏆</Text>
              </View>
              <Text style={styles.title}>Class 4 Quiz</Text>
              <Text style={styles.subtitle}>Test your knowledge!</Text>
            </View>
            <SubjectHeaderDoneButton classKey="class4" subjectKey="quiz" subjectName="Class 4 Quiz" />
          </View>
        </LinearGradient>
        <ScrollView 
          contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max((bottomInset || 0) + 20, 40) }]}
          showsVerticalScrollIndicator={false}
        >
        <SubjectProgressBanner classKey="class4" subjectKey="quiz" subjectName="Super Quiz" />
          <View style={styles.noQuestionsContainer}>
            <Text style={styles.noQuestionsEmoji}>😕</Text>
            <Text style={styles.noQuestionsText}>No questions available for this subject</Text>
            <TouchableOpacity 
              style={styles.showAllButton}
              onPress={() => handleSubjectChange('all')}
            >
              <Text style={styles.showAllButtonText}>Show All Questions</Text>
              <Text style={styles.showAllButtonEmoji}>🔄</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    );
  }

  if (showResult) {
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
        <LinearGradient
          colors={['#6C3483', '#512E5F']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.header, { minHeight: headerMinHeight, paddingTop: headerPaddingTop, paddingBottom: headerPaddingBottom,}]}
        >
          <View style={styles.headerRow}>
            <TouchableOpacity onPress={handleBack} style={styles.backButton}>
              <Icon name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>
            <View style={styles.headerTextContainer}>
              <View style={styles.gradeBadge}>
                <Text style={styles.gradeBadgeText}>RESULT 🏆</Text>
              </View>
              <Text style={styles.title}>Quiz Complete! 🎉</Text>
              <Text style={styles.subtitle}>Here's how you did</Text>
            </View>
            <View style={styles.headerSpacer} />
          </View>
        </LinearGradient>
        <ScrollView 
          contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max((bottomInset || 0) + 20, 40) }]}
          showsVerticalScrollIndicator={false}
        >
          <FadeSlideIn offsetY={16} duration={360}>
          <View style={styles.resultContainer}>
            <Text style={styles.resultScore}>
              {score} / {totalQuestions}
            </Text>
            <View style={styles.resultEmoji}>
              <Text style={styles.resultEmojiText}>
                {score === totalQuestions ? '🌟 Perfect Score! You\'re a genius!' : 
                 score >= totalQuestions * 0.7 ? '👍 Great Job! Keep learning!' : 
                 score >= totalQuestions * 0.5 ? '📚 Good effort! Practice more!' : 
                 '💪 Keep trying! You can do better!'}
              </Text>
            </View>
            <View style={styles.resultStats}>
              <View style={[styles.statItem, { backgroundColor: '#E8F5E9' }]}>
                <Text style={styles.statLabel}>Correct ✅</Text>
                <Text style={[styles.statValue, { color: '#2E7D32' }]}>{score}</Text>
              </View>
              <View style={[styles.statItem, { backgroundColor: '#FFEBEE' }]}>
                <Text style={styles.statLabel}>Wrong ❌</Text>
                <Text style={[styles.statValue, { color: '#C62828' }]}>{totalQuestions - score}</Text>
              </View>
            </View>
            <AnimatedPressable style={styles.resetQuizButton} scaleTo={0.95} onPress={handleReset}>
              <Text style={styles.resetQuizButtonText}>Try Again</Text>
              <Text style={styles.resetQuizButtonEmoji}>🔄</Text>
            </AnimatedPressable>
          </View>
          </FadeSlideIn>
        </ScrollView>
        <CelebrationConfetti active={score >= totalQuestions * 0.5} />
      </View>
    );
  }

  const currentSubject = filteredQuestions[currentQuestion].subject;
  const subjectColor = subjects.find(s => s.id === currentSubject)?.color || '#6C3483';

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
      <ModernNurseryHeader
        title="🧠 Class 4 Quiz"
        subtitle={`Question ${currentQuestion + 1} of ${totalQuestions} • Test Your Knowledge!`}
        levelLabel="CLASS 4"
        onBack={handleBack}
        rightActions={
          <SubjectHeaderDoneButton classKey="class4" subjectKey="quiz" subjectName="Class 4 Quiz" />
        }
        stats={[
          { icon: '📝', label: `${currentQuestion + 1}/${totalQuestions} Quiz` },
          { icon: '⭐', label: `${score} Score` },
          { icon: '🎯', label: `${Math.max(0, totalQuestions - (currentQuestion + 1))} Left` },
        ]}
      />

      <View style={styles.lkgLangBarContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.lkgSubjectFilterScroll}
        >
          {subjects.map((subject) => {
            const active = subjectFilter === subject.id;
            return (
              <TouchableOpacity
                key={subject.id}
                style={[
                  styles.lkgFilterChip,
                  active && styles.lkgFilterChipActive,
                ]}
                onPress={() => handleSubjectChange(subject.id)}
              >
                <Text
                  style={[
                    styles.lkgFilterChipText,
                    active && styles.lkgFilterChipTextActive,
                  ]}
                >
                  {subject.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <View style={styles.lkgProgressContainer}>
        <View style={styles.lkgProgressLabelRow}>
          <Text style={styles.lkgProgressText}>
            Progress: {currentQuestion + 1} of {totalQuestions}
          </Text>
          <Text style={styles.lkgProgressPercent}>
            {Math.round(((currentQuestion + 1) / totalQuestions) * 100)}%
          </Text>
        </View>
        <AnimatedProgressBar
          progress={((currentQuestion + 1) / totalQuestions) * 100}
          trackStyle={styles.lkgProgressTrack}
          fillStyle={styles.lkgProgressFill}
          color="#10B981"
        />
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.lkgScrollContent,
          { paddingBottom: Math.max((bottomInset || 0) + 18, 28) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.lkgQuestionCard}>
          <View style={styles.lkgQuestionTopRow}>
            <View style={styles.lkgQNumPill}>
              <Text style={styles.lkgQNumText}>
                Q {currentQuestion + 1}/{totalQuestions}
              </Text>
            </View>
            <View style={[styles.lkgMascotBadge, { backgroundColor: `${subjectColor}20` }]}>
              <Text style={[styles.lkgMascotText, { color: subjectColor }]}>
                📚 {filteredQuestions[currentQuestion].subject.toUpperCase()}
              </Text>
            </View>
          </View>

          <Text style={styles.lkgQuestionMainText}>
            {filteredQuestions[currentQuestion].question}
          </Text>
        </View>

        <View style={styles.lkgOptions2x2Grid}>
          {filteredQuestions[currentQuestion].options.map((option, index) => {
            const isSelected = selectedAnswer === index;
            const isCorrect = index === filteredQuestions[currentQuestion].correct;
            const isRevealed = selectedAnswer !== null;

            const pastelPalettes = [
              ['#FDF4FF', '#FAE8FF'],
              ['#EFF6FF', '#DBEAFE'],
              ['#ECFDF5', '#D1FAE5'],
              ['#FFF7ED', '#FFEDD5'],
            ];
            const accentBorders = ['#D946EF', '#3B82F6', '#10B981', '#F97316'];

            let cardColors = pastelPalettes[index % 4];
            let borderColor = accentBorders[index % 4];
            let textColor = '#1E293B';

            if (isRevealed) {
              if (isCorrect) {
                cardColors = ['#10B981', '#059669'];
                borderColor = '#047857';
                textColor = '#FFFFFF';
              } else if (isSelected && !isCorrect) {
                cardColors = ['#EF4444', '#DC2626'];
                borderColor = '#B91C1C';
                textColor = '#FFFFFF';
              } else {
                cardColors = ['#F1F5F9', '#E2E8F0'];
                borderColor = '#CBD5E1';
                textColor = '#94A3B8';
              }
            }

            return (
              <FadeSlideIn
                key={`${currentQuestion}_${index}`}
                delay={index * 35}
                offsetY={8}
                style={[styles.lkgOptionTileWrapper, shakeStyle]}
              >
                <AnimatedPressable
                  scaleTo={0.95}
                  onPress={() => handleAnswer(index)}
                  disabled={selectedAnswer !== null}
                >
                  <LinearGradient
                    colors={cardColors}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={[styles.lkgOptionTileCard, { borderColor }]}
                  >
                    <View
                      style={[
                        styles.lkgOptionLetterBadge,
                        {
                          backgroundColor: isRevealed
                            ? 'rgba(255,255,255,0.28)'
                            : borderColor,
                        },
                      ]}
                    >
                      <Text style={styles.lkgOptionLetterText}>
                        {String.fromCharCode(65 + index)}
                      </Text>
                    </View>

                    <Text
                      style={[styles.lkgOptionTileText, { color: textColor }]}
                      numberOfLines={3}
                      adjustsFontSizeToFit
                      minimumFontScale={0.75}
                    >
                      {option}
                    </Text>

                    {isRevealed && isCorrect && (
                      <View style={styles.lkgResultIconBadge}>
                        <Text style={styles.lkgResultIconText}>✓</Text>
                      </View>
                    )}
                    {isRevealed && isSelected && !isCorrect && (
                      <View
                        style={[
                          styles.lkgResultIconBadge,
                          { backgroundColor: '#991B1B' },
                        ]}
                      >
                        <Text style={styles.lkgResultIconText}>✕</Text>
                      </View>
                    )}
                  </LinearGradient>
                </AnimatedPressable>
              </FadeSlideIn>
            );
          })}
        </View>

        <View style={styles.lkgBottomNavRow}>
          <View style={styles.lkgDotsTracker}>
            {Array.from({ length: Math.min(totalQuestions, 5) }).map((_, idx) => {
              const stepIdx =
                totalQuestions <= 5
                  ? idx
                  : Math.floor((currentQuestion / totalQuestions) * 5) === idx
                    ? currentQuestion
                    : -1;
              const isCurrent =
                totalQuestions <= 5
                  ? idx === currentQuestion
                  : Math.floor((currentQuestion / totalQuestions) * 5) === idx;
              const isPast =
                totalQuestions <= 5
                  ? idx < currentQuestion
                  : idx < Math.floor((currentQuestion / totalQuestions) * 5);

              return (
                <View
                  key={idx}
                  style={[
                    styles.lkgTrackerDot,
                    isPast && styles.lkgTrackerDotDone,
                    isCurrent && styles.lkgTrackerDotActive,
                  ]}
                />
              );
            })}
          </View>

          <AnimatedPressable
            scaleTo={0.96}
            onPress={handleNext}
            disabled={selectedAnswer === null}
            style={{ opacity: selectedAnswer === null ? 0.55 : 1 }}
          >
            <LinearGradient
              colors={
                selectedAnswer === null
                  ? ['#94A3B8', '#64748B']
                  : ['#4F46E5', '#7C3AED']
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.lkgNextActionBtn}
            >
              <Text style={styles.lkgNextActionText}>
                {currentQuestion < totalQuestions - 1 ? 'Next ➔' : 'Finish 🏆'}
              </Text>
            </LinearGradient>
          </AnimatedPressable>
        </View>
              <MascotFooterBanner
          prefix="Play "
          keyword="Quiz"
          subtitle="with Fun!"
          rightEmoji="🧠"
          style={{ marginTop: 14, marginBottom: 8 }}
        />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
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
    paddingHorizontal: 16,
    paddingBottom: 20,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    elevation: 4,
    shadowColor: '#6C3483',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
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
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    marginBottom: 4,
  },
  gradeBadgeText: {
    color: '#6C3483',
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
    color: '#F5EEF8',
    marginTop: 2,
    textAlign: 'center',
  },
  headerSpacer: {
    width: 38,
  },
  subjectFilter: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: 'transparent',
  },
  filterButton: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  filterEmoji: {
    fontSize: 12,
    marginLeft: 5,
    color: '#FFFFFF',
  },
  filterText: {
    fontSize: moderateScale(13),
    fontWeight: '600',
  },
  filterTextActive: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  quizContainer: {
    marginHorizontal: 16,
    marginTop: 4,
    padding: 20,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
  questionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  questionNumber: {
    fontSize: moderateScale(13.5),
    fontWeight: '700',
  },
  questionScore: {
    fontSize: moderateScale(15),
    fontWeight: '800',
  },
  progressBar: {
    height: 8,
    backgroundColor: 'rgba(0,0,0,0.06)',
    borderRadius: 4,
    marginBottom: 14,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  subjectTag: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  subjectTagEmoji: {
    fontSize: 12,
    marginLeft: 5,
  },
  subjectTagText: {
    fontSize: moderateScale(11),
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  questionText: {
    fontSize: moderateScale(17.5),
    fontWeight: '700',
    lineHeight: 24,
    marginBottom: 18,
  },
  optionsContainer: {
    marginBottom: 16,
  },
  optionButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    marginBottom: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    borderWidth: 2,
  },
  selectedOption: {
    borderColor: '#FFFFFF',
    borderWidth: 3,
    transform: [{ scale: 1.02 }],
  },
  correctOption: {
    borderColor: '#2ECC71',
    borderWidth: 3,
  },
  wrongOption: {
    borderColor: '#E74C3C',
    borderWidth: 3,
  },
  optionText: {
    fontSize: moderateScale(15),
    flex: 1,
    fontWeight: '700',
  },
  nextButton: {
    flexDirection: 'row',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  nextButtonText: {
    color: '#fff',
    fontSize: moderateScale(16),
    fontWeight: '800',
    marginRight: 8,
  },
  nextButtonEmoji: {
    fontSize: 20,
  },
  resultContainer: {
    marginHorizontal: 16,
    marginTop: 14,
    padding: 24,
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
  resultScore: {
    fontSize: moderateScale(42),
    fontWeight: 'bold',
    color: '#6C3483',
  },
  resultEmoji: {
    marginVertical: 14,
  },
  resultEmojiText: {
    fontSize: moderateScale(16),
    textAlign: 'center',
    color: '#1E293B',
    fontWeight: '600',
    lineHeight: 22,
  },
  resultStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginVertical: 15,
  },
  statItem: {
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    width: '48%',
  },
  statLabel: {
    fontSize: moderateScale(13),
    fontWeight: '700',
    color: '#475569',
  },
  statValue: {
    fontSize: moderateScale(26),
    fontWeight: 'bold',
    marginTop: 4,
  },
  resetQuizButton: {
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 25,
    backgroundColor: '#6C3483',
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  resetQuizButtonText: {
    color: '#fff',
    fontSize: moderateScale(15),
    fontWeight: '700',
    marginRight: 8,
  },
  resetQuizButtonEmoji: {
    fontSize: 18,
  },
  noQuestionsContainer: {
    marginHorizontal: 16,
    marginTop: 20,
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
  noQuestionsEmoji: {
    fontSize: 48,
    marginBottom: 10,
  },
  noQuestionsText: {
    fontSize: moderateScale(16),
    textAlign: 'center',
    marginBottom: 18,
    color: '#334155',
    fontWeight: '600',
  },
  showAllButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 25,
    backgroundColor: '#6C3483',
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  showAllButtonText: {
    color: '#fff',
    fontSize: moderateScale(14),
    fontWeight: '700',
    marginRight: 8,
  },
  showAllButtonEmoji: {
    fontSize: 16,
    color: '#fff',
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
  lkgHeader: {
    paddingHorizontal: 14,
    paddingBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    elevation: 6,
    shadowColor: '#312E81',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
  },
  lkgBackBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lkgHeaderBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 2,
  },
  lkgHeaderBadgeText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  lkgHeaderSub: {
    fontSize: 11,
    color: '#E0E7FF',
    fontWeight: '700',
  },
  lkgHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  lkgScorePill: {
    backgroundColor: '#FDE047',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    elevation: 2,
  },
  lkgScoreText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#854D0E',
  },
  lkgLangBarContainer: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  lkgSubjectFilterScroll: {
    gap: 8,
    paddingRight: 8,
  },
  lkgFilterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  lkgFilterChipActive: {
    backgroundColor: '#4F46E5',
    borderColor: '#4F46E5',
  },
  lkgFilterChipText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#475569',
  },
  lkgFilterChipTextActive: {
    color: '#FFFFFF',
  },
  lkgProgressContainer: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 4,
  },
  lkgProgressLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  lkgProgressText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#475569',
  },
  lkgProgressPercent: {
    fontSize: 11,
    fontWeight: '900',
    color: '#059669',
  },
  lkgProgressTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: '#E2E8F0',
    overflow: 'hidden',
  },
  lkgProgressFill: {
    height: '100%',
    borderRadius: 4,
  },
  lkgScrollContent: {
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  lkgQuestionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1.5,
    borderColor: '#E0E7FF',
    elevation: 4,
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
  },
  lkgQNumPill: {
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#C7D2FE',
  },
  lkgQNumText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#4338CA',
  },
  lkgMascotBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  lkgMascotText: {
    fontSize: 11,
    fontWeight: '800',
  },
  lkgQuestionMainText: {
    fontSize: 19,
    fontWeight: '900',
    color: '#1E293B',
    textAlign: 'center',
    lineHeight: 26,
    paddingHorizontal: 4,
    marginVertical: 4,
  },
  lkgOptions2x2Grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 16,
  },
  lkgOptionTileWrapper: {
    width: '48.3%',
  },
  lkgOptionTileCard: {
    borderRadius: 18,
    borderWidth: 2,
    padding: 12,
    minHeight: 84,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    elevation: 3,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  lkgOptionLetterBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lkgOptionTileText: {
    fontSize: 15,
    fontWeight: '900',
    textAlign: 'center',
    marginTop: 14,
    paddingHorizontal: 4,
  },
  lkgResultIconBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#065F46',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lkgBottomNavRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 4,
  },
  lkgDotsTracker: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  lkgTrackerDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#CBD5E1',
  },
  lkgTrackerDotDone: {
    backgroundColor: '#10B981',
  },
  lkgTrackerDotActive: {
    width: 22,
    backgroundColor: '#4F46E5',
  },
  lkgNextActionBtn: {
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 16,
    elevation: 4,
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
  },
  lkgNextActionText: {
    fontSize: 15,
    fontWeight: '900',
    color: '#FFFFFF',
  },
});

export default Class4QuizScreen;