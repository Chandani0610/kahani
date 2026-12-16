import SubjectHeaderDoneButton from '../../../../components/SubjectHeaderDoneButton';
import ModernNurseryHeader from '../../../../components/ModernNurseryHeader';
import MascotFooterBanner from '../../../../components/MascotFooterBanner';
import SoundHelper from '../../../../utils/SoundHelper';
import SubjectProgressBanner from '../../../../components/SubjectProgressBanner';
import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  Vibration,
  StatusBar,
  BackHandler,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useScreenInsets } from '../../../../hooks/useScreenInsets';
import { moderateScale } from '../../../../utils/responsive';
import classProgressService from '../../../../services/classProgressService';


const Class2QuizScreen = ({ navigation }) => {
  const { statusBarHeight, bottom: bottomInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [subjectFilter, setSubjectFilter] = useState('all');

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
  
  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const bounceAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        friction: 3,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const subjects = [
    { id: 'all', name: 'All', color: '#6C5CE7', gradient: ['#6C5CE7', '#8E44AD'] },
    { id: 'english', name: 'English', color: '#FF3366', gradient: ['#FF3366', '#FF6B8B'] },
    { id: 'maths', name: 'Maths', color: '#10B981', gradient: ['#10B981', '#059669'] },
    { id: 'science', name: 'Science', color: '#0EA5E9', gradient: ['#0EA5E9', '#0284C7'] },
    { id: 'social', name: 'Social', color: '#F59E0B', gradient: ['#F59E0B', '#D97706'] },
    { id: 'hindi', name: 'Hindi', color: '#EC4899', gradient: ['#EC4899', '#DB2777'] },
    { id: 'computer', name: 'Computer', color: '#8B5CF6', gradient: ['#8B5CF6', '#7C3AED'] },
  ];

  const allQuestions = [
    // English Questions
    {
      subject: 'english',
      question: 'Which word is a naming word (Noun)?',
      options: ['Run', 'Elephant', 'Blue', 'Quickly'],
      correct: 1,
      emoji: '🐘',
      explanation: 'An elephant is an animal, so it is a naming word (noun).'
    },
    {
      subject: 'english',
      question: 'What is the opposite (antonym) of "Hot"?',
      options: ['Warm', 'Cold', 'Boiling', 'Sunny'],
      correct: 1,
      emoji: '❄️',
      explanation: 'Cold is the exact opposite of hot.'
    },
    {
      subject: 'english',
      question: 'What is the plural of "Tooth"?',
      options: ['Tooths', 'Teeth', 'Teethes', 'Toothies'],
      correct: 1,
      emoji: '🦷',
      explanation: 'The plural of tooth is teeth.'
    },
    {
      subject: 'english',
      question: 'Which word is an action word (Verb)?',
      options: ['Jump', 'Table', 'Red', 'Grass'],
      correct: 0,
      emoji: '🏃',
      explanation: 'Jump shows an action, so it is a verb.'
    },
    {
      subject: 'english',
      question: 'Which word is an Adverb describing how someone speaks?',
      options: ['Loudly', 'Book', 'Red', 'Chair'],
      correct: 0,
      emoji: '⚡',
      explanation: 'Loudly describes the manner in which someone speaks.'
    },
    {
      subject: 'english',
      question: 'Which word correctly completes: "The frog jumped ___ the pond"?',
      options: ['into', 'under', 'slowly', 'bright'],
      correct: 0,
      emoji: '🐸',
      explanation: '"Into" is the preposition showing movement inside.'
    },
    {
      subject: 'english',
      question: 'Which pronoun replaces "Riya" in a sentence?',
      options: ['He', 'She', 'It', 'They'],
      correct: 1,
      emoji: '👧',
      explanation: '"She" is the pronoun used for a girl.'
    },
    {
      subject: 'english',
      question: 'Which of these is a describing word (Adjective)?',
      options: ['Sweet', 'Mango', 'Eat', 'Quickly'],
      correct: 0,
      emoji: '🍭',
      explanation: '"Sweet" describes the taste of something.'
    },
    {
      subject: 'english',
      question: 'What is the past tense of "Go"?',
      options: ['Goed', 'Went', 'Going', 'Gone'],
      correct: 1,
      emoji: '🏃',
      explanation: '"Went" is the simple past tense form of go.'
    },
    {
      subject: 'english',
      question: 'Which punctuation mark is used at the end of an asking question?',
      options: ['Full Stop (.)', 'Question Mark (?)', 'Comma (,)', 'Exclamation (!)'],
      correct: 1,
      emoji: '❓',
      explanation: 'Questions always end with a question mark (?).'
    },
    // Maths Questions
    {
      subject: 'maths',
      question: 'What is 12 + 8?',
      options: ['18', '19', '20', '21'],
      correct: 2,
      emoji: '➕',
      explanation: '12 + 8 = 20.'
    },
    {
      subject: 'maths',
      question: 'What is 5 × 4?',
      options: ['15', '20', '25', '30'],
      correct: 1,
      emoji: '✖️',
      explanation: '5 groups of 4 make 20.'
    },
    {
      subject: 'maths',
      question: 'Which shape has NO corners and is completely round?',
      options: ['Square', 'Circle', 'Triangle', 'Rectangle'],
      correct: 1,
      emoji: '⭕',
      explanation: 'A circle is a round shape with zero corners.'
    },
    {
      subject: 'maths',
      question: 'How many hours are there in one complete day?',
      options: ['12', '24', '36', '48'],
      correct: 1,
      emoji: '⏰',
      explanation: 'There are 24 hours in one day and night cycle.'
    },
    {
      subject: 'maths',
      question: 'Which of the following numbers is an EVEN number?',
      options: ['13', '17', '18', '21'],
      correct: 2,
      emoji: '⚖️',
      explanation: '18 ends in 8, so it is an even number that can form pairs.'
    },
    {
      subject: 'maths',
      question: 'How many Paise make 1 Indian Rupee (₹1)?',
      options: ['50 Paise', '100 Paise', '200 Paise', '10 Paise'],
      correct: 1,
      emoji: '🪙',
      explanation: '1 Rupee is equal to 100 paise.'
    },
    {
      subject: 'maths',
      question: 'What is the fraction for half of an apple?',
      options: ['1/4', '1/2', '3/4', '2/1'],
      correct: 1,
      emoji: '🍎',
      explanation: 'Half is written as 1/2 in fractions.'
    },
    {
      subject: 'maths',
      question: 'If you count by 5s, what number comes after 15?',
      options: ['18', '20', '25', '30'],
      correct: 1,
      emoji: '🦘',
      explanation: 'Skip counting by 5s: 5, 10, 15, 20.'
    },
    {
      subject: 'maths',
      question: 'What is 45 - 20?',
      options: ['20', '25', '30', '35'],
      correct: 1,
      emoji: '➖',
      explanation: '45 - 20 = 25.'
    },
    {
      subject: 'maths',
      question: 'How many centimeters (cm) are in 1 meter?',
      options: ['10 cm', '50 cm', '100 cm', '1000 cm'],
      correct: 2,
      emoji: '📏',
      explanation: '1 meter = 100 centimeters.'
    },
    // Science Questions
    {
      subject: 'science',
      question: 'Where do birds build their home to lay eggs?',
      options: ['Cave', 'Nest', 'River', 'Burrow'],
      correct: 1,
      emoji: '🪺',
      explanation: 'Birds weave and build nests to keep their eggs safe.'
    },
    {
      subject: 'science',
      question: 'Which part of the plant absorbs water and minerals from soil?',
      options: ['Leaves', 'Flower', 'Roots', 'Stem'],
      correct: 2,
      emoji: '🌱',
      explanation: 'Roots absorb water and nutrients from the soil.'
    },
    {
      subject: 'science',
      question: 'How many sense organs do humans have?',
      options: ['3', '4', '5', '6'],
      correct: 2,
      emoji: '👁️',
      explanation: 'We have 5 sense organs: eyes, ears, nose, tongue, and skin.'
    },
    {
      subject: 'science',
      question: 'Which animal can live both on land and in water?',
      options: ['Fish', 'Frog', 'Eagle', 'Camel'],
      correct: 1,
      emoji: '🐸',
      explanation: 'Frogs are amphibians that live both on land and in water.'
    },
    {
      subject: 'science',
      question: 'Which internal organ inside our head helps us think and learn?',
      options: ['Heart', 'Brain', 'Lungs', 'Stomach'],
      correct: 1,
      emoji: '🧠',
      explanation: 'The brain controls our thinking, feelings, and memory.'
    },
    {
      subject: 'science',
      question: 'Which organ beats non-stop and pumps blood to our whole body?',
      options: ['Heart', 'Lungs', 'Bones', 'Liver'],
      correct: 0,
      emoji: '❤️',
      explanation: 'The heart pumps blood through our entire body 24x7.'
    },
    {
      subject: 'science',
      question: 'What type of plant is a Pumpkin with heavy fruits that crawls on ground?',
      options: ['Tree', 'Shrub', 'Creeper', 'Herb'],
      correct: 2,
      emoji: '🎃',
      explanation: 'Creepers have weak stems and crawl along the ground.'
    },
    {
      subject: 'science',
      question: 'Moving air is called what?',
      options: ['Breeze', 'Wind', 'Storm', 'Smoke'],
      correct: 1,
      emoji: '🌬️',
      explanation: 'Air in motion is called wind.'
    },
    {
      subject: 'science',
      question: 'Which precious rock is the hardest natural substance on Earth?',
      options: ['Chalk', 'Coal', 'Diamond', 'Slate'],
      correct: 2,
      emoji: '💎',
      explanation: 'Diamond is the hardest mineral known on Earth.'
    },
    {
      subject: 'science',
      question: 'Which clothes should we wear during the hot summer season?',
      options: ['Woolen coat', 'Raincoat', 'Light cotton clothes', 'Leather jacket'],
      correct: 2,
      emoji: '☀️',
      explanation: 'Cotton clothes absorb sweat and keep our body cool.'
    },
    // Social Questions
    {
      subject: 'social',
      question: 'Who protects our borders and keeps our nation safe?',
      options: ['Soldier', 'Tailor', 'Carpenter', 'Cook'],
      correct: 0,
      emoji: '🎖️',
      explanation: 'Soldiers guard our borders to protect our country.'
    },
    {
      subject: 'social',
      question: 'Who delivers letters and parcels to our doorstep?',
      options: ['Doctor', 'Postman', 'Pilot', 'Teacher'],
      correct: 1,
      emoji: '📮',
      explanation: 'Postmen deliver letters from the post office.'
    },
    {
      subject: 'social',
      question: 'What is the National Bird of India?',
      options: ['Parrot', 'Peacock', 'Pigeon', 'Sparrow'],
      correct: 1,
      emoji: '🦚',
      explanation: 'The Peacock is the National Bird of India.'
    },
    {
      subject: 'social',
      question: 'On which date do we celebrate Republic Day in India?',
      options: ['15th August', '26th January', '2nd October', '5th September'],
      correct: 1,
      emoji: '🇮🇳',
      explanation: 'Republic Day is celebrated every year on 26th January.'
    },
    {
      subject: 'social',
      question: 'What type of house is made of mud, bamboo, and dry straw?',
      options: ['Pucca house', 'Kutcha house', 'Igloo', 'Houseboat'],
      correct: 1,
      emoji: '🛖',
      explanation: 'A kutcha house (hut) is built using mud and straw.'
    },
    {
      subject: 'social',
      question: 'Which means of transport is the fastest in the world?',
      options: ['Train', 'Ship', 'Aeroplane', 'Bus'],
      correct: 2,
      emoji: '✈️',
      explanation: 'Aeroplanes are the fastest means of long-distance transport.'
    },
    {
      subject: 'social',
      question: 'What is the color of the middle stripe of the Indian National Flag?',
      options: ['Saffron', 'White', 'Green', 'Navy Blue'],
      correct: 1,
      emoji: '🇮🇳',
      explanation: 'The middle stripe is white with the blue Ashoka Chakra.'
    },
    {
      subject: 'social',
      question: 'What does the YELLOW traffic light indicate?',
      options: ['Stop', 'Wait / Get Ready', 'Go fast', 'Turn back'],
      correct: 1,
      emoji: '🟡',
      explanation: 'Yellow light means wait or get ready.'
    },
    {
      subject: 'social',
      question: 'Where does the Sun rise every morning?',
      options: ['North', 'East', 'West', 'South'],
      correct: 1,
      emoji: '🌅',
      explanation: 'The Sun always rises in the East.'
    },
    {
      subject: 'social',
      question: 'Which emergency vehicle rushes sick people to the hospital with a siren?',
      options: ['Fire Engine', 'Police Van', 'Ambulance', 'School Bus'],
      correct: 2,
      emoji: '🚑',
      explanation: 'An ambulance transports sick and injured patients.'
    },
    // Hindi Questions
    {
      subject: 'hindi',
      question: 'कौन सा शब्द सही मात्रा वाला है?',
      options: ['किताब', 'कतब', 'कतिब', 'केताब'],
      correct: 0,
      emoji: '📚',
      explanation: 'किताब (Book) सही मात्रा वाला शब्द है।'
    },
    {
      subject: 'hindi',
      question: '"सूरज" (Sun) का पर्यायवाची नाम क्या है?',
      options: ['दिनकर', 'चाँद', 'तारा', 'बादल'],
      correct: 0,
      emoji: '☀️',
      explanation: 'दिनकर सूरज का पर्यायवाची नाम है।'
    },
    {
      subject: 'hindi',
      question: '"मित्र" का उलटा (विलोम) शब्द क्या होता है?',
      options: ['शत्रु', 'दोस्त', 'सखा', 'भाई'],
      correct: 0,
      emoji: '🤝',
      explanation: 'मित्र का विलोम शब्द शत्रु होता है।'
    },
    {
      subject: 'hindi',
      question: 'हिंदी गिनती में "१५" को क्या कहते हैं?',
      options: ['बारह', 'चौदह', 'पंद्रह', 'सोलह'],
      correct: 2,
      emoji: '🔟',
      explanation: '१५ को पंद्रह कहते हैं।'
    },
    {
      subject: 'hindi',
      question: '"सच" का विलोम (उलटा) शब्द क्या है?',
      options: ['झूठ', 'मीठा', 'रात', 'गंदा'],
      correct: 0,
      emoji: '🌟',
      explanation: 'सच का विलोम शब्द झूठ होता है।'
    },
    {
      subject: 'hindi',
      question: '"पानी" का पर्यायवाची शब्द इनमें से कौन सा है?',
      options: ['अग्नि', 'जल', 'हवा', 'सूरज'],
      correct: 1,
      emoji: '💧',
      explanation: 'जल पानी का पर्यायवाची शब्द है।'
    },
    {
      subject: 'hindi',
      question: 'हिंदी में संयुक्त व्यंजन कौन सा है?',
      options: ['क', 'क्ष', 'म', 'न'],
      correct: 1,
      emoji: '👫',
      explanation: 'क्ष एक संयुक्त व्यंजन है जो क् + ष से मिलकर बनता है।'
    },
    {
      subject: 'hindi',
      question: 'सप्ताह का पहला कार्य दिवस कौन सा माना जाता है?',
      options: ['रविवार', 'सोमवार', 'बुधवार', 'शनिवार'],
      correct: 1,
      emoji: '📅',
      explanation: 'सोमवार सप्ताह का पहला कार्य दिवस माना जाता है।'
    },
    {
      subject: 'hindi',
      question: 'हिंदी गिनती में "२०" को क्या कहते हैं?',
      options: ['अट्ठारह', 'उन्नीस', 'बीस', 'इक्कीस'],
      correct: 2,
      emoji: '🔟',
      explanation: '२० को बीस कहते हैं।'
    },
    {
      subject: 'hindi',
      question: '"बड़ा" का विलोम शब्द क्या है?',
      options: ['छोटा', 'मोटा', 'लंबा', 'सुंदर'],
      correct: 0,
      emoji: '↔️',
      explanation: 'बड़ा का विलोम शब्द छोटा होता है।'
    },
    // Computer Questions
    {
      subject: 'computer',
      question: 'Which key on the keyboard gives space between two words?',
      options: ['Enter Key', 'Spacebar', 'Backspace', 'Shift Key'],
      correct: 1,
      emoji: '⌨️',
      explanation: 'Spacebar is the longest key on the keyboard and adds space.'
    },
    {
      subject: 'computer',
      question: 'What does CPU stand for?',
      options: ['Central Processing Unit', 'Central Power Unit', 'Computer Personal Unit', 'Core Program Unit'],
      correct: 0,
      emoji: '💻',
      explanation: 'CPU stands for Central Processing Unit.'
    },
    {
      subject: 'computer',
      question: 'Which computer device is used to print pictures and text on paper?',
      options: ['Monitor', 'Printer', 'Mouse', 'Keyboard'],
      correct: 1,
      emoji: '🖨️',
      explanation: 'A printer prints pictures and documents on paper.'
    },
    {
      subject: 'computer',
      question: 'Which key acts like an eraser to erase letters to the left?',
      options: ['Enter Key', 'Backspace', 'Spacebar', 'Caps Lock'],
      correct: 1,
      emoji: '⌫',
      explanation: 'Backspace key erases letters like an eraser.'
    },
    {
      subject: 'computer',
      question: 'Which of these is an INPUT device?',
      options: ['Monitor', 'Keyboard', 'Printer', 'Speakers'],
      correct: 1,
      emoji: '⌨️',
      explanation: 'A keyboard is used to input text into the computer.'
    },
    {
      subject: 'computer',
      question: 'Which device is an OUTPUT device that plays sound and music?',
      options: ['Speakers', 'Mouse', 'Microphone', 'Scanner'],
      correct: 0,
      emoji: '🔊',
      explanation: 'Speakers give out audio sound output.'
    },
    {
      subject: 'computer',
      question: 'What does the "I" in IPO cycle stand for?',
      options: ['Internet', 'Input', 'Inside', 'Information'],
      correct: 1,
      emoji: '🔄',
      explanation: 'IPO stands for Input, Process, Output.'
    },
    {
      subject: 'computer',
      question: 'Which tiny device can you plug into a USB port to carry files in your pocket?',
      options: ['Hard Disk', 'Pen Drive', 'Monitor', 'Printer'],
      correct: 1,
      emoji: '🗂️',
      explanation: 'Pen drives are small portable USB storage sticks.'
    },
    {
      subject: 'computer',
      question: 'Which software is specially made for drawing and coloring pictures on a computer?',
      options: ['MS Paint', 'MS Word', 'Calculator', 'Notepad'],
      correct: 0,
      emoji: '🎨',
      explanation: 'MS Paint is used for digital drawing and art.'
    },
    {
      subject: 'computer',
      question: 'What should you never do while sitting near a computer keyboard?',
      options: ['Sit straight', 'Eat food or drink juice', 'Type gently', 'Look at screen'],
      correct: 1,
      emoji: '🚫',
      explanation: 'Spilling drinks or crumbs can damage the computer keyboard.'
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
      setScore(prev => prev + 10);
      // Sound silenced per user request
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
    } else {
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
      classProgressService.saveQuizProgress('class2', 'quiz', score, totalQuestions);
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

  const SubjectFilterButton = ({ subject }) => {
    const isActive = subjectFilter === subject.id;

    return (
      <TouchableOpacity
        onPress={() => handleSubjectChange(subject.id)}
        style={{ marginRight: 8 }}
        activeOpacity={0.8}
      >
        <LinearGradient
          colors={isActive ? subject.gradient : ['#FFFFFF', '#FFFFFF']}
          style={[
            styles.filterButton,
            isActive && styles.filterButtonActive,
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Text 
            style={[
              styles.filterText,
              isActive && styles.filterTextActive,
            ]}
          >
            {subject.id === 'all' ? '📚' : ''} {subject.name}
          </Text>
        </LinearGradient>
      </TouchableOpacity>
    );
  };

  if (totalQuestions === 0) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
        <LinearGradient
          colors={['#ECE4FF', '#F3EEFF', '#EDE6FF']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={StyleSheet.absoluteFillObject}
          pointerEvents="none"
        />
        <View style={styles.ambientCloudTopRight} pointerEvents="none" />
        <View style={styles.ambientCloudTopLeft} pointerEvents="none" />

        {/* Curved Header */}
        <LinearGradient
          colors={['#A46EFF', '#8243F5', '#6D28D9']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.header, { minHeight: headerMinHeight, paddingTop: headerPaddingTop, paddingBottom: headerPaddingBottom,}]}
        >
          <View style={styles.headerRow}>
            <TouchableOpacity 
              style={styles.backButton} 
              onPress={() => {
                Vibration.vibrate(10);
                navigation.goBack();
              }}
            >
              <Icon name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>
            <View style={styles.headerTextContainer}>
              <View style={styles.gradeBadge}>
                <Text style={styles.gradeBadgeText}>CLASS 2 QUIZ 🧠</Text>
              </View>
              <Text style={styles.title}>Quiz Challenge</Text>
              <Text style={styles.subtitle}>Test your knowledge! 🌟</Text>
            </View>
            <SubjectHeaderDoneButton classKey="class2" subjectKey="quiz" subjectName="Class 2 Quiz" />
          </View>
        </LinearGradient>

        <ScrollView contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomInset + 30 }]}>
        <SubjectProgressBanner classKey="class2" subjectKey="quiz" subjectName="Super Quiz" />
          <Animated.View style={[styles.noQuestionsCard, { opacity: fadeAnim }]}>
            <Text style={styles.noQuestionsEmoji}>😕</Text>
            <Text style={styles.noQuestionsTitle}>No questions found</Text>
            <Text style={styles.noQuestionsText}>No questions available for this subject right now.</Text>
            <TouchableOpacity 
              style={styles.showAllButton}
              onPress={() => handleSubjectChange('all')}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={['#A46EFF', '#8243F5', '#6D28D9']}
                style={styles.showAllGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Text style={styles.showAllButtonText}>📚 Show All Questions</Text>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        </ScrollView>
      </View>
    );
  }

  if (showResult) {
    const percentage = Math.round((score / (totalQuestions * 10)) * 100);
    const isGreat = percentage >= 70;
    
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
        <LinearGradient
          colors={['#ECE4FF', '#F3EEFF', '#EDE6FF']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={StyleSheet.absoluteFillObject}
          pointerEvents="none"
        />
        <View style={styles.ambientCloudTopRight} pointerEvents="none" />
        <View style={styles.ambientCloudTopLeft} pointerEvents="none" />

        {/* Curved Header */}
        <LinearGradient
          colors={['#A46EFF', '#8243F5', '#6D28D9']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.header, { minHeight: headerMinHeight, paddingTop: headerPaddingTop, paddingBottom: headerPaddingBottom,}]}
        >
          <View style={styles.headerRow}>
            <TouchableOpacity 
              style={styles.backButton} 
              onPress={() => {
                Vibration.vibrate(10);
                navigation.goBack();
              }}
            >
              <Icon name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>
            <View style={styles.headerTextContainer}>
              <View style={styles.gradeBadge}>
                <Text style={styles.gradeBadgeText}>CLASS 2 QUIZ 🧠</Text>
              </View>
              <Text style={styles.title}>Quiz Complete! 🎉</Text>
              <Text style={styles.subtitle}>Here is your performance report</Text>
            </View>
            <View style={styles.headerSpacer} />
          </View>
        </LinearGradient>
        
        <ScrollView contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomInset + 30 }]}>
          <Animated.View style={[styles.resultCard, { opacity: fadeAnim, transform: [{ scale: bounceAnim }] }]}>
            <Text style={styles.resultEmoji}>{isGreat ? '🏆' : '😊'}</Text>
            <Text style={styles.resultScore}>
              {score} / {totalQuestions * 10}
            </Text>
            <Text style={styles.resultPercentage}>{percentage}% Score</Text>
            
            <View style={styles.resultBar}>
              <View
                style={[
                  styles.resultBarFill,
                  { width: `${percentage}%`, backgroundColor: isGreat ? '#10B981' : '#F59E0B' },
                ]}
              />
            </View>

            <Text style={styles.resultMessage}>
              {isGreat ? '🌟 Excellent Work! You are a superstar!' : 
               percentage >= 50 ? '👍 Good Job! Keep learning and growing!' : 
               '💪 Keep practicing! You will do better next time!'}
            </Text>

            <View style={styles.resultStats}>
              <View style={[styles.statItem, styles.statItemCorrect]}>
                <Text style={styles.statLabel}>✅ Correct</Text>
                <Text style={[styles.statValue, { color: '#059669' }]}>{score / 10}</Text>
              </View>
              <View style={[styles.statItem, styles.statItemWrong]}>
                <Text style={styles.statLabel}>❌ Wrong</Text>
                <Text style={[styles.statValue, { color: '#DC2626' }]}>{(totalQuestions * 10 - score) / 10}</Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.resetQuizButton}
              onPress={handleReset}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={['#A46EFF', '#8243F5', '#6D28D9']}
                style={styles.resetGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Icon name="refresh" size={20} color="#fff" />
                <Text style={styles.resetQuizButtonText}>Try Again</Text>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        </ScrollView>
      </View>
    );
  }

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
        title="🧠 Class 2 Quiz"
        subtitle={`Question ${currentQuestion + 1} of ${totalQuestions} • Test Your Knowledge!`}
        levelLabel="CLASS 2"
        onBack={() => { try { SoundHelper.stop(); } catch (_) {} Vibration.vibrate(10); navigation.goBack(); }}
        rightActions={
          <SubjectHeaderDoneButton classKey="class2" subjectKey="quiz" subjectName="Class 2 Quiz" />
        }
        stats={[
          { icon: '📝', label: `${currentQuestion + 1}/${totalQuestions} Quiz` },
          { icon: '⭐', label: `${score} Score` },
          { icon: '🎯', label: `${Math.max(0, totalQuestions - (currentQuestion + 1))} Left` },
        ]}
      />

      {/* Subject Filter Bar */}
      <View style={styles.lkgLangBarContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.subjectFilterContent}>
          {subjects.map((subject) => (
            <SubjectFilterButton key={subject.id} subject={subject} />
          ))}
        </ScrollView>
      </View>

      {/* Progress Bar (LKG Style) */}
      <View style={styles.lkgProgressContainer}>
        <View style={styles.lkgProgressInfoRow}>
          <Text style={styles.lkgProgressLabelText}>
            {`Progress: ${currentQuestion + 1} of ${totalQuestions}`}
          </Text>
          <Text style={styles.lkgProgressPercentText}>
            {Math.round(((currentQuestion + 1) / totalQuestions) * 100)}%
          </Text>
        </View>
        <View style={styles.lkgProgressTrack}>
          <View
            style={[
              styles.lkgProgressFill,
              { width: `${Math.round(((currentQuestion + 1) / totalQuestions) * 100)}%` },
            ]}
          />
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomInset + 30 }]}
      >
        {/* Question Arena Card (LKG Style) */}
        <Animated.View style={[styles.lkgQuestionCard, { opacity: fadeAnim }]}>
          <View style={styles.lkgQuestionHeaderRow}>
            <View style={styles.lkgQBadgePill}>
              <Text style={styles.lkgQBadgeText}>{`Q ${currentQuestion + 1}/${totalQuestions}`}</Text>
            </View>
            <View style={styles.lkgQuestionMascotBadge}>
              <Text style={styles.lkgQuestionMascotEmoji}>
                {filteredQuestions[currentQuestion].emoji || '❓'}
              </Text>
            </View>
            <View style={styles.lkgSubjectPill}>
              <Text style={styles.lkgSubjectPillText}>
                {filteredQuestions[currentQuestion].subject.toUpperCase()}
              </Text>
            </View>
          </View>

          <Animated.Text style={[styles.lkgQuestionMainText, { transform: [{ scale: bounceAnim }] }]}>
            {filteredQuestions[currentQuestion].question}
          </Animated.Text>
        </Animated.View>

        {/* 2x2 Vibrant Option Tiles (LKG Style) */}
        <View style={styles.lkgOptionsSection}>
          <Text style={styles.lkgPickPromptTitle}>Choose the correct answer 👇</Text>
          <View style={styles.lkgOptions2x2Grid}>
            {filteredQuestions[currentQuestion].options.map((option, index) => {
              const isSelected = selectedAnswer === index;
              const isCorrectOpt = index === filteredQuestions[currentQuestion].correct;
              const isWrongOpt = isSelected && !isCorrectOpt;
              const badgePalette = ['#FF6B6B', '#0EA5E9', '#F59E0B', '#8B5CF6'][index % 4];
              let gradColors = ['#F8FAFC', '#FFFFFF'];
              let borderColor = '#E2E8F0';
              let textColor = '#0F172A';

              if (selectedAnswer !== null) {
                if (isCorrectOpt) {
                  gradColors = ['#D1FAE5', '#A7F3D0'];
                  borderColor = '#10B981';
                  textColor = '#065F46';
                } else if (isWrongOpt) {
                  gradColors = ['#FFE4E6', '#FECDD3'];
                  borderColor = '#F43F5E';
                  textColor = '#9F1239';
                } else {
                  gradColors = ['#F8FAFC', '#F1F5F9'];
                  textColor = '#94A3B8';
                }
              }

              return (
                <TouchableOpacity
                  key={index}
                  style={[styles.lkgOptionTileWrapper, { shadowColor: badgePalette }]}
                  onPress={() => handleAnswer(index)}
                  disabled={selectedAnswer !== null}
                  activeOpacity={0.85}
                >
                  <LinearGradient
                    colors={gradColors}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={[styles.lkgOptionGradient, { borderColor }]}
                  >
                    <View style={styles.lkgOptionTopRow}>
                      <View style={[styles.lkgOptionIndexBadge, { backgroundColor: badgePalette }]}>
                        <Text style={styles.lkgOptionIndexText}>{['A', 'B', 'C', 'D'][index]}</Text>
                      </View>
                      {selectedAnswer !== null && isCorrectOpt && (
                        <View style={styles.lkgBadgeCorrectCircle}>
                          <Text style={styles.lkgBadgeStatusText}>✓</Text>
                        </View>
                      )}
                      {selectedAnswer !== null && isWrongOpt && (
                        <View style={styles.lkgBadgeWrongCircle}>
                          <Text style={styles.lkgBadgeStatusText}>✕</Text>
                        </View>
                      )}
                    </View>
                    <Text style={[styles.lkgOptionLabelText, { color: textColor }]} numberOfLines={3} adjustsFontSizeToFit minimumFontScale={0.75}>
                      {option}
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {selectedAnswer !== null && (
          <Animated.View style={[styles.explanationBox, { marginHorizontal: 16, transform: [{ scale: bounceAnim }] }]}>
            <Text style={styles.explanationTitle}>💡 Explanation:</Text>
            <Text style={styles.explanationText}>
              {filteredQuestions[currentQuestion].explanation}
            </Text>
          </Animated.View>
        )}

        {/* Bottom Navigation Bar (LKG Style) */}
        <View style={styles.lkgBottomNavRow}>
          <View style={styles.lkgDotsTracker}>
            {Array.from({ length: Math.min(5, totalQuestions) }, (_, dIdx) => {
              const start = Math.max(0, Math.min(totalQuestions - 5, currentQuestion - 2));
              const qNum = start + dIdx;
              const isCur = qNum === currentQuestion;
              return (
                <View key={qNum} style={[styles.lkgDotIndicator, isCur && styles.lkgDotIndicatorCurrent]}>
                  <Text style={[styles.lkgDotIndicatorText, isCur && { color: '#FFFFFF' }]}>{qNum + 1}</Text>
                </View>
              );
            })}
          </View>

          {selectedAnswer !== null && (
            <TouchableOpacity style={styles.lkgNavNextBtn} onPress={handleNext} activeOpacity={0.85}>
              <LinearGradient
                colors={currentQuestion < totalQuestions - 1 ? ['#10B981', '#059669'] : ['#F59E0B', '#D97706']}
                style={styles.lkgNavNextGrad}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Text style={styles.lkgNavNextBtnText}>
                  {currentQuestion < totalQuestions - 1 ? 'Next ➔' : 'Finish 🏆'}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          )}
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
  header: {
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingBottom: 24,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    elevation: 6,
    shadowColor: '#6C5CE7',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gradeBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 6,
  },
  gradeBadgeText: {
    color: '#FFFFFF',
    fontSize: moderateScale(11),
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  title: {
    fontSize: moderateScale(22),
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: moderateScale(13),
    color: 'rgba(255, 255, 255, 0.9)',
    marginTop: 3,
    textAlign: 'center',
  },
  headerSpacer: {
    width: 42,
  },
  subjectFilter: {
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  subjectFilterContent: {
    paddingHorizontal: 16,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  filterButtonActive: {
    borderColor: 'transparent',
    elevation: 2,
    shadowColor: '#6C5CE7',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  filterText: {
    fontSize: moderateScale(13),
    color: '#475569',
    fontWeight: '700',
  },
  filterTextActive: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  scrollContent: {
    width: '100%',
    maxWidth: 860,
    alignSelf: 'center',
    paddingTop: 16,
    paddingHorizontal: 16,
  },
  quizCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    marginBottom: 20,
  },
  questionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  questionInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  questionEmoji: {
    fontSize: moderateScale(24),
    marginRight: 8,
  },
  questionNumber: {
    fontSize: moderateScale(13),
    color: '#64748B',
    fontWeight: '700',
  },
  scoreBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  questionScore: {
    fontSize: moderateScale(13),
    fontWeight: '800',
    color: '#B45309',
    marginLeft: 4,
  },
  progressBar: {
    height: 6,
    backgroundColor: '#F1F5F9',
    borderRadius: 3,
    marginBottom: 12,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#6C5CE7',
    borderRadius: 3,
  },
  subjectTag: {
    alignSelf: 'flex-start',
    backgroundColor: '#F3E8FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E9D5FF',
  },
  subjectTagText: {
    fontSize: moderateScale(11),
    fontWeight: '800',
    color: '#7E22CE',
  },
  questionText: {
    fontSize: moderateScale(17),
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 16,
    lineHeight: 24,
  },
  optionsContainer: {
    marginBottom: 12,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 14,
    marginBottom: 10,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  selectedOption: {
    backgroundColor: '#F3E8FF',
    borderColor: '#8B5CF6',
  },
  correctOption: {
    backgroundColor: '#DCFCE7',
    borderColor: '#16A34A',
  },
  wrongOption: {
    backgroundColor: '#FEE2E2',
    borderColor: '#DC2626',
  },
  optionLetterBox: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  selectedOptionLetterBox: {
    backgroundColor: '#8B5CF6',
  },
  correctOptionLetterBox: {
    backgroundColor: '#16A34A',
  },
  wrongOptionLetterBox: {
    backgroundColor: '#DC2626',
  },
  optionLetter: {
    fontSize: moderateScale(13),
    fontWeight: '800',
    color: '#475569',
  },
  selectedOptionLetter: {
    color: '#FFFFFF',
  },
  correctOptionLetter: {
    color: '#FFFFFF',
  },
  wrongOptionLetter: {
    color: '#FFFFFF',
  },
  optionText: {
    fontSize: moderateScale(14),
    color: '#1E293B',
    flex: 1,
    fontWeight: '600',
  },
  selectedOptionText: {
    color: '#6D28D9',
    fontWeight: '700',
  },
  correctOptionText: {
    color: '#15803D',
    fontWeight: '700',
  },
  wrongOptionText: {
    color: '#B91C1C',
    fontWeight: '700',
  },
  explanationBox: {
    backgroundColor: '#FFFBEB',
    padding: 14,
    borderRadius: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  explanationTitle: {
    fontSize: moderateScale(13),
    fontWeight: '800',
    color: '#B45309',
    marginBottom: 4,
  },
  explanationText: {
    fontSize: moderateScale(13),
    color: '#78350F',
    lineHeight: 18,
  },
  nextButton: {
    borderRadius: 14,
    overflow: 'hidden',
  },
  nextGradient: {
    flexDirection: 'row',
    paddingVertical: 14,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 14,
  },
  nextButtonText: {
    color: '#FFFFFF',
    fontSize: moderateScale(15),
    fontWeight: '800',
    marginRight: 8,
  },
  resultCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },
  resultEmoji: {
    fontSize: moderateScale(54),
    marginBottom: 8,
  },
  resultScore: {
    fontSize: moderateScale(42),
    fontWeight: '900',
    color: '#6C5CE7',
  },
  resultPercentage: {
    fontSize: moderateScale(18),
    color: '#64748B',
    fontWeight: '700',
    marginBottom: 10,
  },
  resultBar: {
    width: '100%',
    height: 8,
    backgroundColor: '#F1F5F9',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 16,
  },
  resultBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  resultMessage: {
    fontSize: moderateScale(15),
    color: '#334155',
    textAlign: 'center',
    marginBottom: 18,
    fontWeight: '600',
    lineHeight: 22,
  },
  resultStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 20,
  },
  statItem: {
    width: '48%',
    padding: 14,
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 1,
  },
  statItemCorrect: {
    backgroundColor: '#ECFDF5',
    borderColor: '#A7F3D0',
  },
  statItemWrong: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
  },
  statLabel: {
    fontSize: moderateScale(13),
    color: '#475569',
    fontWeight: '700',
    marginBottom: 4,
  },
  statValue: {
    fontSize: moderateScale(24),
    fontWeight: '900',
  },
  resetQuizButton: {
    width: '100%',
    borderRadius: 14,
    overflow: 'hidden',
  },
  resetGradient: {
    flexDirection: 'row',
    paddingVertical: 14,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 14,
  },
  resetQuizButtonText: {
    color: '#FFFFFF',
    fontSize: moderateScale(15),
    fontWeight: '800',
    marginLeft: 8,
  },
  noQuestionsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 32,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 2,
  },
  noQuestionsEmoji: {
    fontSize: moderateScale(48),
    marginBottom: 10,
  },
  noQuestionsTitle: {
    fontSize: moderateScale(18),
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 6,
  },
  noQuestionsText: {
    fontSize: moderateScale(13),
    color: '#64748B',
    textAlign: 'center',
    marginBottom: 20,
  },
  showAllButton: {
    borderRadius: 14,
    overflow: 'hidden',
  },
  showAllGradient: {
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 14,
  },
  showAllButtonText: {
    color: '#FFFFFF',
    fontSize: moderateScale(14),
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
  lkgHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingBottom: 12,
    elevation: 5,
    shadowColor: '#4338CA',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
  },
  lkgHeaderBackBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.2,
    borderColor: 'rgba(255, 255, 255, 0.38)',
  },
  lkgHeaderCenter: {
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 8,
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
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  lkgHeaderSub: {
    fontSize: 11.5,
    color: '#E0E7FF',
    fontWeight: '700',
    marginTop: 3,
  },
  lkgHeaderScorePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#FDE68A',
    gap: 4,
  },
  lkgHeaderScoreIcon: { fontSize: 12 },
  lkgHeaderScoreText: {
    color: '#92400E',
    fontSize: 13,
    fontWeight: '900',
  },
  lkgLangBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  lkgProgressContainer: {
    paddingHorizontal: 16,
    paddingTop: 9,
    paddingBottom: 8,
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
  lkgQuestionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 16,
    marginHorizontal: 16,
    marginTop: 12,
    borderWidth: 1.5,
    borderColor: '#E0E7FF',
    elevation: 4,
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    marginBottom: 14,
  },
  lkgQuestionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  lkgQBadgePill: {
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 10,
    paddingVertical: 5,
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
  lkgSubjectPill: {
    backgroundColor: '#4F46E5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  lkgSubjectPillText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  lkgQuestionMainText: {
    fontSize: 19,
    fontWeight: '800',
    color: '#0F172A',
    lineHeight: 26,
    textAlign: 'center',
    marginVertical: 4,
  },
  lkgOptionsSection: {
    marginHorizontal: 16,
    marginBottom: 14,
  },
  lkgPickPromptTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#475569',
    marginBottom: 8,
  },
  lkgOptions2x2Grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 10,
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
    padding: 12,
    minHeight: 96,
    justifyContent: 'space-between',
    borderRadius: 20,
    borderWidth: 1.8,
  },
  lkgOptionTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  lkgOptionIndexBadge: {
    width: 27,
    height: 27,
    borderRadius: 13.5,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.75)',
  },
  lkgOptionIndexText: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 13,
  },
  lkgBadgeCorrectCircle: {
    width: 25,
    height: 25,
    borderRadius: 12.5,
    backgroundColor: '#10B981',
    justifyContent: 'center',
    alignItems: 'center',
  },
  lkgBadgeWrongCircle: {
    width: 25,
    height: 25,
    borderRadius: 12.5,
    backgroundColor: '#EF4444',
    justifyContent: 'center',
    alignItems: 'center',
  },
  lkgBadgeStatusText: {
    fontSize: 13,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  lkgOptionLabelText: {
    fontSize: 14.5,
    fontWeight: '800',
    lineHeight: 20,
  },
  lkgBottomNavRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 16,
    marginTop: 8,
    gap: 8,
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
    maxWidth: 135,
    borderRadius: 18,
    overflow: 'hidden',
    elevation: 3,
  },
  lkgNavNextGrad: {
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default Class2QuizScreen;