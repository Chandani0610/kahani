import SubjectHeaderDoneButton from '../../../../components/SubjectHeaderDoneButton';
import ModernNurseryHeader from '../../../../components/ModernNurseryHeader';
import MascotFooterBanner from '../../../../components/MascotFooterBanner';
import SoundHelper from '../../../../utils/SoundHelper';
import SubjectProgressBanner from '../../../../components/SubjectProgressBanner';
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Vibration, Dimensions, StatusBar, BackHandler } from 'react-native';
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


const Class5QuizScreen = ({ navigation }) => {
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
    navigation.goBack(); // Directly go back without any alert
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
    { id: 'hindi', name: 'Hindi', color: '#7D6608' },
  ];

  // Unique colors for option buttons
  const optionColors = [
    '#C0392B', // Red
    '#1E8449', // Green
    '#2471A3', // Blue
    '#6C3483', // Purple
  ];

  // Unique colors for filter buttons when not selected
  const filterButtonColors = {
    all: '#6C3483',
    english: '#2471A3',
    maths: '#1E8449',
    science: '#27AE60',
    social: '#D35400',
    computer: '#8E44AD',
    hindi: '#7D6608'
  };

  const allQuestions = [
    // ============ ENGLISH (10 Questions) ============
    {
      subject: 'english',
      question: 'Which of the following sentences is in the Passive Voice?',
      options: ['The cat chased the mouse', 'The mouse was chased by the cat', 'The boy caught the ball', 'She writes stories'],
      correct: 1,
    },
    {
      subject: 'english',
      question: 'Which is the correct Present Perfect Tense form of the verb "Go"?',
      options: ['Has/Have went', 'Has/Have gone', 'Is going', 'Will go'],
      correct: 1,
    },
    {
      subject: 'english',
      question: 'Identify the sentence with correct Subject-Verb Agreement:',
      options: ['The bouquet of red roses smell wonderful', 'The bouquet of red roses smells wonderful', 'The bouquet of red roses were smelling', 'The bouquet are wonderful'],
      correct: 1,
    },
    {
      subject: 'english',
      question: 'Complete the sentence: "She has _____ an eloquent poem for the competition."',
      options: ['Wrote', 'Written', 'Writing', 'Writes'],
      correct: 1,
    },
    {
      subject: 'english',
      question: 'Which word is a Coordinating Conjunction in: "He studied hard, yet he was calm"?',
      options: ['Studied', 'Hard', 'Yet', 'Calm'],
      correct: 2,
    },
    {
      subject: 'english',
      question: 'Complete the First Conditional: "If you heat ice, it _____ into water."',
      options: ['Melts', 'Will melt', 'Melted', 'Would melt'],
      correct: 0,
    },
    {
      subject: 'english',
      question: 'What is the meaning of the advanced word "Benevolent"?',
      options: ['Cruel and harsh', 'Kind, generous and helpful', 'Extremely wealthy', 'Silent and shy'],
      correct: 1,
    },
    {
      subject: 'english',
      question: 'Convert Direct to Reported: He said, "I am solving a math puzzle."',
      options: ['He said that he was solving a math puzzle', 'He said that I am solving a math puzzle', 'He says he solves puzzles', 'He said he will solve'],
      correct: 0,
    },
    {
      subject: 'english',
      question: 'Which Modal Auxiliary expresses strong duty or moral obligation?',
      options: ['May', 'Must / Ought to', 'Can', 'Might'],
      correct: 1,
    },
    {
      subject: 'english',
      question: 'What is the meaning of the idiom "Burn the midnight oil"?',
      options: ['To light a lamp at night', 'To study or work hard late into the night', 'To waste electricity', 'To start a campfire'],
      correct: 1,
    },

    // ============ MATHS (10 Questions) ============
    {
      subject: 'maths',
      question: 'What is 15 × 15?',
      options: ['200', '215', '225', '250'],
      correct: 2,
    },
    {
      subject: 'maths',
      question: 'What is 25% of 200?',
      options: ['25', '50', '75', '100'],
      correct: 1,
    },
    {
      subject: 'maths',
      question: 'What is the LCM (Lowest Common Multiple) of 4 and 6?',
      options: ['2', '12', '24', '16'],
      correct: 1,
    },
    {
      subject: 'maths',
      question: 'An angle that measures exactly 90 degrees is called a:',
      options: ['Acute angle', 'Right angle', 'Obtuse angle', 'Straight angle'],
      correct: 1,
    },
    {
      subject: 'maths',
      question: 'What is the volume of a cube with an edge/side of 5 cm?',
      options: ['25 cu cm', '75 cu cm', '100 cu cm', '125 cu cm'],
      correct: 3,
    },
    {
      subject: 'maths',
      question: 'What is the volume of a cuboid box measuring 6 cm × 4 cm × 3 cm?',
      options: ['48 cu cm', '64 cu cm', '72 cu cm', '96 cu cm'],
      correct: 2,
    },
    {
      subject: 'maths',
      question: 'If Cost Price (CP) = ₹150 and Selling Price (SP) = ₹195, what is the profit?',
      options: ['₹35', '₹45', '₹55', '₹65'],
      correct: 1,
    },
    {
      subject: 'maths',
      question: 'What is the average (mean) of numbers 10, 20, and 30?',
      options: ['15', '20', '25', '30'],
      correct: 1,
    },
    {
      subject: 'maths',
      question: 'How many millilitres (mL) are there in 1 Litre of milk?',
      options: ['100 mL', '500 mL', '1000 mL', '10000 mL'],
      correct: 2,
    },
    {
      subject: 'maths',
      question: 'If a merchant buys a chair for ₹500 and sells it for ₹450, what did he incur?',
      options: ['Profit of ₹50', 'Loss of ₹50', 'Profit of ₹100', 'No profit no loss'],
      correct: 1,
    },

    // ============ SCIENCE (10 Questions) ============
    {
      subject: 'science',
      question: 'What is the basic structural and functional unit of all living organisms?',
      options: ['Organ', 'Tissue', 'Cell', 'Bone'],
      correct: 2,
    },
    {
      subject: 'science',
      question: 'Which chemical formula represents Water?',
      options: ['H2O', 'CO2', 'NaCl', 'O2'],
      correct: 0,
    },
    {
      subject: 'science',
      question: 'Which organ in the human body filters liquid waste from blood to form urine?',
      options: ['Lungs', 'Kidneys', 'Liver', 'Heart'],
      correct: 1,
    },
    {
      subject: 'science',
      question: 'How many total bones are there in an adult human skeletal framework?',
      options: ['106 bones', '206 bones', '306 bones', '250 bones'],
      correct: 1,
    },
    {
      subject: 'science',
      question: 'Which part of the brain coordinates voluntary muscle movements and maintains body balance?',
      options: ['Cerebrum', 'Cerebellum', 'Medulla Oblongata', 'Spinal Cord'],
      correct: 1,
    },
    {
      subject: 'science',
      question: 'What type of movable joint allows 360-degree circular motion at the shoulder and hip?',
      options: ['Hinge Joint', 'Ball and Socket Joint', 'Pivot Joint', 'Gliding Joint'],
      correct: 1,
    },
    {
      subject: 'science',
      question: 'Automatic lightning-speed reactions like pulling your hand away from a hot object are called:',
      options: ['Voluntary actions', 'Reflex actions', 'Circulation', 'Respiration'],
      correct: 1,
    },
    {
      subject: 'science',
      question: 'Deficiency of Vitamin C leads to which nutritional disease with bleeding gums?',
      options: ['Beriberi', 'Rickets', 'Scurvy', 'Night Blindness'],
      correct: 2,
    },
    {
      subject: 'science',
      question: 'Which simple machine has the fulcrum in the middle between effort and load (e.g. Scissors)?',
      options: ['Class 1 Lever', 'Class 2 Lever', 'Class 3 Lever', 'Inclined Plane'],
      correct: 0,
    },
    {
      subject: 'science',
      question: 'What is the longest and strongest bone in the human body?',
      options: ['Humerus', 'Femur (Thigh bone)', 'Tibia', 'Rib bone'],
      correct: 1,
    },

    // ============ SOCIAL STUDIES (10 Questions) ============
    {
      subject: 'social',
      question: 'What is the imaginary line dividing Earth into Northern and Southern Hemispheres?',
      options: ['Prime Meridian', 'Equator (0°)', 'Tropic of Cancer', 'Arctic Circle'],
      correct: 1,
    },
    {
      subject: 'social',
      question: 'In which year did India officially adopt its democratic Constitution on 26th January?',
      options: ['1947', '1950', '1952', '1948'],
      correct: 1,
    },
    {
      subject: 'social',
      question: 'Where is the global headquarters of the United Nations (UN) situated?',
      options: ['Geneva, Switzerland', 'New York City, USA', 'London, UK', 'Paris, France'],
      correct: 1,
    },
    {
      subject: 'social',
      question: 'Which historic manmade canal connects the Mediterranean Sea to the Red Sea?',
      options: ['Panama Canal', 'Suez Canal', 'Kiel Canal', 'Grand Canal'],
      correct: 1,
    },
    {
      subject: 'social',
      question: 'Who was the chairman of the Drafting Committee of the Indian Constitution?',
      options: ['Mahatma Gandhi', 'Dr. B.R. Ambedkar', 'Jawaharlal Nehru', 'Sardar Patel'],
      correct: 1,
    },
    {
      subject: 'social',
      question: 'Which agency of the United Nations works worldwide to improve children’s health and education?',
      options: ['WHO', 'UNICEF', 'UNESCO', 'ILO'],
      correct: 1,
    },
    {
      subject: 'social',
      question: 'What is the longest railway line in the world spanning 9,289 km across Russia?',
      options: ['Trans-Siberian Railway', 'Orient Express', 'Indian Railways', 'Eurostar'],
      correct: 0,
    },
    {
      subject: 'social',
      question: 'In 1930, Mahatma Gandhi led which famous historic march to protest the British tax on salt?',
      options: ['Quit India March', 'Dandi Salt March', 'Non-Cooperation March', 'Champaran March'],
      correct: 1,
    },
    {
      subject: 'social',
      question: 'Which imaginary vertical line of 0° Longitude passes through Greenwich, London?',
      options: ['Equator', 'Prime Meridian', 'Tropic of Capricorn', 'Antarctic Circle'],
      correct: 1,
    },
    {
      subject: 'social',
      question: 'What are the three constitutional organs of the Indian Democratic Government?',
      options: ['Army, Navy, Air Force', 'Legislature, Executive, Judiciary', 'Police, Courts, Banks', 'States, Districts, Villages'],
      correct: 1,
    },

    // ============ COMPUTER (10 Questions) ============
    {
      subject: 'computer',
      question: 'In Microsoft Excel, every mathematical formula MUST always begin with which symbol?',
      options: ['Plus (+)', 'Equal to (=)', 'Colon (:)', 'Dollar ($)'],
      correct: 1,
    },
    {
      subject: 'computer',
      question: 'Which Excel formula is used to calculate the sum total of values from cells A1 to A10?',
      options: ['=TOTAL(A1:A10)', '=SUM(A1:A10)', '=ADD(A1:A10)', '=COUNT(A1:A10)'],
      correct: 1,
    },
    {
      subject: 'computer',
      question: 'What is a computer network confined to a single room or school building called?',
      options: ['LAN (Local Area Network)', 'WAN (Wide Area Network)', 'MAN', 'PAN'],
      correct: 0,
    },
    {
      subject: 'computer',
      question: 'In Scratch visual block programming, what is the default cat character called?',
      options: ['Actor', 'Sprite', 'Avatar', 'Turtle'],
      correct: 1,
    },
    {
      subject: 'computer',
      question: 'Storing documents and pictures on remote servers like Google Drive is known as:',
      options: ['Hard disk drive', 'Cloud Storage', 'RAM Memory', 'Floppy disk'],
      correct: 1,
    },
    {
      subject: 'computer',
      question: 'Which of the following represents the largest Wide Area Network (WAN) in the world?',
      options: ['School LAN', 'The Internet', 'Bluetooth', 'Infrared'],
      correct: 1,
    },
    {
      subject: 'computer',
      question: 'Which Scratch block category contains movement blocks like "Move 10 steps" and "Turn 90°"?',
      options: ['Looks (Purple)', 'Motion (Blue)', 'Sound (Pink)', 'Control (Orange)'],
      correct: 1,
    },
    {
      subject: 'computer',
      question: 'What is fraudulent attempt to steal passwords or bank OTPs via fake messages called?',
      options: ['Phishing', 'Surfing', 'Blogging', 'Chatting'],
      correct: 0,
    },
    {
      subject: 'computer',
      question: 'Which key is pressed to start a full-screen Slide Show presentation in PowerPoint?',
      options: ['F1', 'F5', 'F8', 'F11'],
      correct: 1,
    },
    {
      subject: 'computer',
      question: 'What is the permanent digital trail of information left when using the internet called?',
      options: ['Digital Footprint', 'Cookie Jar', 'Cache', 'Download'],
      correct: 0,
    },

    // ============ HINDI (10 Questions) ============
    {
      subject: 'hindi',
      question: 'हिंदी व्याकरण में "संज्ञा" के स्थान पर प्रयोग होने वाले शब्द क्या कहलाते हैं?',
      options: ['विशेषण', 'सर्वनाम', 'क्रिया', 'अव्यय'],
      correct: 1,
    },
    {
      subject: 'hindi',
      question: '"सूर्य" का पर्यायवाची शब्द कौन सा है?',
      options: ['रवि', 'शशि', 'जलज', 'पवन'],
      correct: 0,
    },
    {
      subject: 'hindi',
      question: '"सत्य" का विलोम (उल्टा) शब्द क्या है?',
      options: ['धर्म', 'असत्य', 'झूठा', 'कपट'],
      correct: 1,
    },
    {
      subject: 'hindi',
      question: 'मुहावरे "नौ दो ग्यारह होना" का सही अर्थ क्या है?',
      options: ['गिनती सीखना', 'भाग जाना', 'साथ मिलकर काम करना', 'गुस्सा होना'],
      correct: 1,
    },
    {
      subject: 'hindi',
      question: '"विद्या + आलय" के मेल से कौन सा नया शब्द बनता है (दीर्घ संधि)?',
      options: ['विद्यालाय', 'विद्यालय', 'विद्यलय', 'विद्याआलय'],
      correct: 1,
    },
    {
      subject: 'hindi',
      question: '"कनक" शब्द के कौन से दो अलग-अलग अर्थ होते हैं (अनेकार्थी शब्द)?',
      options: ['सोना और धतूरा', 'चाँदी और लोहा', 'जल और थल', 'दिन और रात'],
      correct: 0,
    },
    {
      subject: 'hindi',
      question: 'श्रुतिसम भिन्नार्थक शब्दों में "दिन" और "दीन" का क्रमशः सही अर्थ क्या है?',
      options: ['दिवस और गरीब', 'गरीब और दिवस', 'रात और दिन', 'सूर्य और चाँद'],
      correct: 0,
    },
    {
      subject: 'hindi',
      question: 'दो व्यक्तियों या पात्रों के बीच होने वाली स्वाभाविक बातचीत को क्या कहते हैं?',
      options: ['निबंध लेखन', 'संवाद लेखन', 'पत्र लेखन', 'विज्ञापन'],
      correct: 1,
    },
    {
      subject: 'hindi',
      question: '"गुरु गोविंद दोऊ खड़े, काके लागूं पाँय" - यह प्रसिद्ध दोहा किस महान संत का है?',
      options: ['संत कबीर दास', 'संत रहीम दास', 'तुलसीदास', 'सूरदास'],
      correct: 0,
    },
    {
      subject: 'hindi',
      question: 'कहावत "नाच न जाने आँगन टेढ़ा" का सही भावार्थ क्या है?',
      options: ['आँगन का टेढ़ा होना', 'अपनी कमी छुपाने के लिए दूसरों में दोष निकालना', 'नृत्य प्रतियोगिता हारना', 'गाना गाना'],
      correct: 1,
    },
  ];

  const filteredQuestions = subjectFilter === 'all' 
    ? allQuestions 
    : allQuestions.filter(q => q.subject === subjectFilter);

  const totalQuestions = filteredQuestions.length;

  const getSubjectColor = (subject) => {
    const colors = {
      english: '#2471A3',
      maths: '#1E8449',
      science: '#27AE60',
      social: '#D35400',
      computer: '#8E44AD',
      hindi: '#7D6608'
    };
    return colors[subject] || '#6C3483';
  };

  const getSubjectBgColor = (subject) => {
    const colors = {
      english: '#EBF5FB',
      maths: '#D5F5E3',
      science: '#E8F5E9',
      social: '#FDEBD0',
      computer: '#F4ECF7',
      hindi: '#FCF3CF'
    };
    return colors[subject] || '#F4ECF7';
  };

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
    if (currentQuestion < totalQuestions - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setSelectedAnswer(null);
    } else {
      setShowResult(true);
      classProgressService.saveQuizProgress('class5', 'quiz', score, totalQuestions);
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
          colors={['#8E44AD', '#6C3483']}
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
                <Text style={styles.gradeBadgeText}>CLASS 5 QUIZ 🧠</Text>
              </View>
              <Text style={styles.title}>Super Quiz Fun</Text>
              <Text style={styles.subtitle}>Test your knowledge across all subjects!</Text>
            </View>
            <SubjectHeaderDoneButton classKey="class5" subjectKey="quiz" subjectName="Class 5 Quiz" />
          </View>
        </LinearGradient>
        <ScrollView 
          contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max((bottomInset || 0) + 20, 40) }]}
          showsVerticalScrollIndicator={false}
        >
        <SubjectProgressBanner classKey="class5" subjectKey="quiz" subjectName="Super Quiz" />
          <View style={styles.noQuestionsContainer}>
            <Text style={styles.noQuestionsEmoji}>😕</Text>
            <Text style={styles.noQuestionsText}>No questions available for this subject</Text>
            <TouchableOpacity 
              style={[styles.showAllButton, { backgroundColor: '#6C3483' }]}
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
    const currentSubject = filteredQuestions[0]?.subject || 'all';
    const subjectColor = getSubjectColor(currentSubject);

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
          colors={['#8E44AD', '#6C3483']}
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
              <Text style={styles.subtitle}>Here is how you performed!</Text>
            </View>
            <View style={styles.headerSpacer} />
          </View>
        </LinearGradient>
        <ScrollView 
          contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max((bottomInset || 0) + 20, 40) }]}
          showsVerticalScrollIndicator={false}
        >
          <FadeSlideIn offsetY={16} duration={360}>
          <View style={[styles.resultContainer, { 
            backgroundColor: getSubjectBgColor(currentSubject),
            borderColor: subjectColor,
            borderWidth: 3
          }]}>
            <Text style={[styles.resultScore, { color: subjectColor }]}>
              {score} / {totalQuestions}
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#ECFDF5', borderColor: '#A7F3D0', borderWidth: 1, paddingVertical: 6, paddingHorizontal: 12, borderRadius: 12, marginVertical: 8 }}>
              <Icon name="verified" size={18} color="#10B981" style={{ marginRight: 6 }} />
              <Text style={{ color: '#047857', fontSize: 13, fontWeight: '700' }}>Quiz Completed & Saved in Storage!</Text>
            </View>
            <View style={styles.resultEmoji}>
              <Text style={styles.resultEmojiText}>
                {score === totalQuestions ? '🌟 Perfect Score! You\'re a genius!' : 
                 score >= totalQuestions * 0.7 ? '👍 Great Job! Keep learning!' : 
                 score >= totalQuestions * 0.5 ? '📚 Good effort! Practice more!' : 
                 '💪 Keep trying! You can do better!'}
              </Text>
            </View>
            <View style={styles.resultStats}>
              <View style={[styles.statItem, { backgroundColor: '#D5F5E3', padding: 10, borderRadius: 10 }]}>
                <Text style={styles.statLabel}>Correct ✅</Text>
                <Text style={[styles.statValue, { color: '#1E8449' }]}>{score}</Text>
              </View>
              <View style={[styles.statItem, { backgroundColor: '#FDEDEC', padding: 10, borderRadius: 10 }]}>
                <Text style={styles.statLabel}>Wrong ❌</Text>
                <Text style={[styles.statValue, { color: '#C0392B' }]}>{totalQuestions - score}</Text>
              </View>
            </View>
            <AnimatedPressable style={[styles.resetQuizButton, { backgroundColor: subjectColor }]} scaleTo={0.95} onPress={handleReset}>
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

  const currentSubject = filteredQuestions[currentQuestion]?.subject || 'all';
  const subjectColor = getSubjectColor(currentSubject);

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
        title="🧠 Class 5 Quiz"
        subtitle={`Question ${currentQuestion + 1} of ${totalQuestions} • Test Your Knowledge!`}
        levelLabel="CLASS 5"
        onBack={handleBack}
        rightActions={
          <SubjectHeaderDoneButton classKey="class5" subjectKey="quiz" subjectName="Class 5 Quiz" />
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
    shadowColor: '#8E44AD',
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
    color: '#8E44AD',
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
    color: '#F4ECF7',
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
    color: '#FFFFFF',
  },
  subjectTagText: {
    fontSize: moderateScale(11),
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  questionText: {
    fontSize: moderateScale(17.5),
    fontWeight: '700',
    color: '#1E293B',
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
    borderColor: 'rgba(255,255,255,0.3)',
  },
  selectedOption: {
    borderColor: '#FFFFFF',
    borderWidth: 3,
    transform: [{ scale: 1.02 }],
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
    fontSize: moderateScale(15),
    color: '#FFFFFF',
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
  funFactBox: {
    padding: 14,
    borderRadius: 16,
    marginTop: 10,
    backgroundColor: 'rgba(255,255,255,0.6)',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  funFactHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  funFactEmoji: {
    fontSize: 20,
  },
  funFactTitle: {
    fontSize: moderateScale(14),
    fontWeight: 'bold',
  },
  funFactText: {
    fontSize: moderateScale(13),
    color: '#2D3436',
    lineHeight: 18,
    fontWeight: '500',
  },
  resultContainer: {
    marginHorizontal: 16,
    marginTop: 14,
    padding: 24,
    borderRadius: 24,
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
  },
  resultEmoji: {
    marginVertical: 14,
  },
  resultEmojiText: {
    fontSize: moderateScale(16),
    color: '#1E293B',
    textAlign: 'center',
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
    color: '#334155',
    textAlign: 'center',
    marginBottom: 18,
    fontWeight: '600',
  },
  showAllButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 25,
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

export default Class5QuizScreen;