import SubjectHeaderDoneButton from '../../../../components/SubjectHeaderDoneButton';
import ModernNurseryHeader from '../../../../components/ModernNurseryHeader';
import MascotFooterBanner from '../../../../components/MascotFooterBanner';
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
import SoundHelper from '../../../../utils/SoundHelper';
import { useScreenInsets } from '../../../../hooks/useScreenInsets';
import { moderateScale } from '../../../../utils/responsive';
import classProgressService from '../../../../services/classProgressService';


const Class3QuizScreen = ({ navigation }) => {
  const { statusBarHeight, bottomInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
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

  // Handle back navigation
  const handleBack = () => {
    try {
      SoundHelper.stop();
    } catch (_) {}
    Vibration.vibrate(10);
    if (navigation) {
      navigation.goBack();
    }
  };

  const subjects = [
    { id: 'all', name: 'All', color: '#6C63FF', gradient: ['#6C63FF', '#5A4BD1'] },
    { id: 'english', name: 'English', color: '#45B7D1', gradient: ['#45B7D1', '#0984E3'] },
    { id: 'maths', name: 'Maths', color: '#4ECDC4', gradient: ['#4ECDC4', '#45B7D1'] },
    { id: 'science', name: 'Science', color: '#96CEB4', gradient: ['#96CEB4', '#6C9F8C'] },
    { id: 'social', name: 'Social', color: '#FF9F43', gradient: ['#FF9F43', '#E67E22'] },
    { id: 'computer', name: 'Computer', color: '#DDA0DD', gradient: ['#DDA0DD', '#C084C0'] },
    { id: 'hindi', name: 'Hindi', color: '#F39C12', gradient: ['#F39C12', '#D68910'] },
  ];

  const allQuestions = [
    // ============ ENGLISH (10 Questions) ============
    {
      subject: 'english',
      question: 'Which word is an Adjective that describes something?',
      options: ['Beautiful', 'Quickly', 'House', 'Sing'],
      correct: 0,
      emoji: '✨',
      explanation: 'An adjective describes the quality of a noun (e.g. a beautiful flower).'
    },
    {
      subject: 'english',
      question: 'Which is the past tense of the verb "Go"?',
      options: ['Gone', 'Going', 'Went', 'Goes'],
      correct: 2,
      emoji: '📝',
      explanation: 'The simple past tense of "go" is "went".'
    },
    {
      subject: 'english',
      question: 'What is the antonym (opposite) of "Bright"?',
      options: ['Shiny', 'Dark', 'Clean', 'Smooth'],
      correct: 1,
      emoji: '💡',
      explanation: 'The opposite of bright is dark.'
    },
    {
      subject: 'english',
      question: 'Which sentence has correct punctuation and capitalization?',
      options: ['where are you.', 'Where are you?', 'where are You', 'Where are you!'],
      correct: 1,
      emoji: '❓',
      explanation: 'A question begins with a capital letter and ends with a question mark.'
    },
    {
      subject: 'english',
      question: 'What does the prefix "un-" mean in the word "unhappy"?',
      options: ['Very', 'Not', 'Always', 'Again'],
      correct: 1,
      emoji: '🧩',
      explanation: 'Prefix "un-" means "not" or the opposite (unhappy = not happy).'
    },
    {
      subject: 'english',
      question: 'What is the short contraction for "Do not"?',
      options: ["Don't", "Dont'", "Do'nt", "Did'nt"],
      correct: 0,
      emoji: '✂️',
      explanation: "Do not contracts into Don't with an apostrophe replacing the letter o."
    },
    {
      subject: 'english',
      question: 'Which word has the suffix "-ful" meaning full of?',
      options: ['Helpful', 'Helping', 'Helper', 'Helped'],
      correct: 0,
      emoji: '🌟',
      explanation: 'Helpful means full of help!'
    },
    {
      subject: 'english',
      question: 'Which is the comparative degree of the adjective "Fast"?',
      options: ['Fastest', 'Faster', 'More fast', 'Fastly'],
      correct: 1,
      emoji: '🏃',
      explanation: 'Positive: Fast, Comparative: Faster, Superlative: Fastest.'
    },
    {
      subject: 'english',
      question: 'Which article correctly fits: "I saw _____ elephant at the zoo"?',
      options: ['a', 'an', 'the', 'some'],
      correct: 1,
      emoji: '🐘',
      explanation: 'Use "an" before vowel sounds (e in elephant).'
    },
    {
      subject: 'english',
      question: 'What is the contraction for "We are"?',
      options: ["We're", "Were", "We'r", "Wear"],
      correct: 0,
      emoji: '👥',
      explanation: "We are becomes We're."
    },

    // ============ MATHS (10 Questions) ============
    {
      subject: 'maths',
      question: 'What is 7 × 8?',
      options: ['54', '56', '58', '64'],
      correct: 1,
      emoji: '🧮',
      explanation: '7 times 8 is 56.'
    },
    {
      subject: 'maths',
      question: 'What is 144 ÷ 12?',
      options: ['10', '11', '12', '14'],
      correct: 2,
      emoji: '➗',
      explanation: '144 divided by 12 equals 12.'
    },
    {
      subject: 'maths',
      question: 'How many sides does a Pentagon have?',
      options: ['4', '5', '6', '8'],
      correct: 1,
      emoji: '⬟',
      explanation: 'A pentagon is a 5-sided polygon.'
    },
    {
      subject: 'maths',
      question: 'In Roman numerals, what symbol represents the number 10?',
      options: ['V', 'X', 'L', 'C'],
      correct: 1,
      emoji: '🔟',
      explanation: 'In Roman numerals, X stands for 10.'
    },
    {
      subject: 'maths',
      question: 'In the number 5,842, what is the place value of digit 8?',
      options: ['8', '80', '800', '8000'],
      correct: 2,
      emoji: '🔢',
      explanation: '8 is in the Hundreds place, so its place value is 8 × 100 = 800.'
    },
    {
      subject: 'maths',
      question: 'What is the Roman numeral for 9?',
      options: ['VIIII', 'IX', 'XI', 'IV'],
      correct: 1,
      emoji: '🏛️',
      explanation: 'IX represents 10 - 1 = 9.'
    },
    {
      subject: 'maths',
      question: 'What is the expanded form of 3,456?',
      options: ['300 + 40 + 56', '3000 + 400 + 50 + 6', '3400 + 56', '3000 + 456'],
      correct: 1,
      emoji: '📐',
      explanation: '3000 + 400 + 50 + 6.'
    },
    {
      subject: 'maths',
      question: 'What Roman numeral represents 50?',
      options: ['X', 'V', 'L', 'C'],
      correct: 2,
      emoji: '🎖️',
      explanation: 'L stands for 50 (C stands for 100).'
    },
    {
      subject: 'maths',
      question: 'Riya had 45 pencils and gave 18 to friends. How many are left?',
      options: ['25', '27', '33', '23'],
      correct: 1,
      emoji: '✏️',
      explanation: '45 - 18 = 27 pencils left.'
    },
    {
      subject: 'maths',
      question: 'Which is the smallest 4-digit number?',
      options: ['1000', '9999', '1001', '1111'],
      correct: 0,
      emoji: '🥇',
      explanation: '1000 is the smallest 4-digit number.'
    },

    // ============ SCIENCE (10 Questions) ============
    {
      subject: 'science',
      question: 'Animals that eat only plants and grass are called:',
      options: ['Carnivores', 'Herbivores', 'Omnivores', 'Parasites'],
      correct: 1,
      emoji: '🐄',
      explanation: 'Herbivores (like cows, deer) eat only plants and greens.'
    },
    {
      subject: 'science',
      question: 'Which bird stitches two big green leaves together to make its nest?',
      options: ['Tailor Bird', 'Weaver Bird', 'Woodpecker', 'Eagle'],
      correct: 0,
      emoji: '🪡',
      explanation: 'The Tailor bird uses its beak like a needle to stitch leaves together.'
    },
    {
      subject: 'science',
      question: 'Through which microscopic pores on leaves do plants breathe?',
      options: ['Stomata', 'Roots', 'Bark', 'Petals'],
      correct: 0,
      emoji: '🍃',
      explanation: 'Stomata are tiny openings under leaves used for gas exchange.'
    },
    {
      subject: 'science',
      question: 'Which animal brings swallowed food back to its mouth to chew the cud?',
      options: ['Lion', 'Cow', 'Rabbit', 'Eagle'],
      correct: 1,
      emoji: '🐮',
      explanation: 'Cows and buffaloes chew the cud (जुगाली करना).'
    },
    {
      subject: 'science',
      question: 'What type of beak does a woodpecker have to drill holes in tree trunks?',
      options: ['Chisel-shaped beak', 'Curved hooked beak', 'Broad flat beak', 'Straw beak'],
      correct: 0,
      emoji: '🪵',
      explanation: 'Woodpeckers have strong chisel-shaped beaks to drill wood.'
    },
    {
      subject: 'science',
      question: 'Earth takes how much time to complete ONE rotation on its axis?',
      options: ['12 hours', '24 hours (1 day)', '365 days', '30 days'],
      correct: 1,
      emoji: '🌍',
      explanation: 'Earth rotates once in 24 hours causing day and night.'
    },
    {
      subject: 'science',
      question: 'How many legs does every adult true insect have?',
      options: ['4 legs', '6 legs', '8 legs', '10 legs'],
      correct: 1,
      emoji: '🐜',
      explanation: 'Every true insect has exactly 6 jointed legs.'
    },
    {
      subject: 'science',
      question: 'Which bird lays its eggs secretly in a crow’s nest?',
      options: ['Parrot', 'Cuckoo (कोयल)', 'Pigeon', 'Sparrow'],
      correct: 1,
      emoji: '🐦',
      explanation: 'The clever cuckoo lays eggs in a crow’s nest.'
    },
    {
      subject: 'science',
      question: 'What is the best soil for growing flowering garden plants?',
      options: ['Sandy soil', 'Clayey soil', 'Loamy soil', 'Gravel'],
      correct: 2,
      emoji: '🌻',
      explanation: 'Loamy soil has sand, clay, and rich organic humus.'
    },
    {
      subject: 'science',
      question: 'Turning of water vapor into liquid cloud droplets is called:',
      options: ['Evaporation', 'Condensation', 'Freezing', 'Melting'],
      correct: 1,
      emoji: '☁️',
      explanation: 'Condensation turns vapor into cloud droplets high in the sky.'
    },

    // ============ SOCIAL STUDIES (10 Questions) ============
    {
      subject: 'social',
      question: 'Which is the largest continent on Earth?',
      options: ['Africa', 'Europe', 'Asia', 'Australia'],
      correct: 2,
      emoji: '🌏',
      explanation: 'Asia is the largest continent in both area and population.'
    },
    {
      subject: 'social',
      question: 'What was early humans’ first great accidental discovery?',
      options: ['Electricity', 'Fire', 'Planes', 'Cell phones'],
      correct: 1,
      emoji: '🔥',
      explanation: 'Striking flint stones produced sparks, discovering fire.'
    },
    {
      subject: 'social',
      question: 'How many total states are there in India currently?',
      options: ['25', '28', '29', '30'],
      correct: 1,
      emoji: '🇮🇳',
      explanation: 'India currently has 28 states and 8 union territories.'
    },
    {
      subject: 'social',
      question: 'Which season in India is known as the "King of Seasons"?',
      options: ['Grishma (Summer)', 'Vasant (Spring)', 'Shishir (Winter)', 'Varsha (Monsoon)'],
      correct: 1,
      emoji: '🌸',
      explanation: 'Vasant Ritu (Spring) is called Rituraj, the King of Seasons.'
    },
    {
      subject: 'social',
      question: 'Who heads the elected village Gram Panchayat council in India?',
      options: ['Mayor', 'Sarpanch (Gram Pradhan)', 'Collector', 'Governor'],
      correct: 1,
      emoji: '🗳️',
      explanation: 'The Sarpanch is the head of the Gram Panchayat.'
    },
    {
      subject: 'social',
      question: 'Which ocean is the only one in the world named after a country?',
      options: ['Atlantic Ocean', 'Pacific Ocean', 'Indian Ocean', 'Arctic Ocean'],
      correct: 2,
      emoji: '🌊',
      explanation: 'The Indian Ocean is named after our motherland India.'
    },
    {
      subject: 'social',
      question: 'What is a book containing various maps called?',
      options: ['Dictionary', 'Atlas', 'Encyclopedia', 'Novel'],
      correct: 1,
      emoji: '🗺️',
      explanation: 'A book of maps is called an Atlas.'
    },
    {
      subject: 'social',
      question: 'Which metro city is known as the "Financial Capital of India"?',
      options: ['New Delhi', 'Mumbai', 'Kolkata', 'Chennai'],
      correct: 1,
      emoji: '🏙️',
      explanation: 'Mumbai is the financial capital, home to the Bombay Stock Exchange.'
    },
    {
      subject: 'social',
      question: 'The needle of a magnetic compass always points towards which direction?',
      options: ['East', 'West', 'North', 'South'],
      correct: 2,
      emoji: '🧭',
      explanation: 'A magnetic compass needle always aligns towards the North.'
    },
    {
      subject: 'social',
      question: 'Which festival is celebrated during the golden harvest in autumn/winter?',
      options: ['Diwali', 'Holi', 'Baisakhi', 'Eid'],
      correct: 0,
      emoji: '🪔',
      explanation: 'Diwali is celebrated during Hemant Ritu (autumn/winter harvest).'
    },

    // ============ COMPUTER (10 Questions) ============
    {
      subject: 'computer',
      question: 'In LOGO programming, what does the triangular cursor called?',
      options: ['Rabbit', 'Turtle', 'Arrow', 'Pointer'],
      correct: 1,
      emoji: '🐢',
      explanation: 'The triangular drawing cursor in LOGO is called the Turtle.'
    },
    {
      subject: 'computer',
      question: 'Which LOGO command moves the turtle forward by 100 steps?',
      options: ['FD 100', 'BK 100', 'RT 100', 'LT 100'],
      correct: 0,
      emoji: '⬆️',
      explanation: 'FD stands for FORWARD (e.g. FD 100).'
    },
    {
      subject: 'computer',
      question: 'Which command brings the LOGO turtle back to its center starting position?',
      options: ['CS', 'HOME', 'BYE', 'PU'],
      correct: 1,
      emoji: '🏠',
      explanation: 'HOME returns the turtle to center of canvas.'
    },
    {
      subject: 'computer',
      question: 'Which keyboard shortcut is used to SAVE your document?',
      options: ['Ctrl + P', 'Ctrl + S', 'Ctrl + Z', 'Ctrl + C'],
      correct: 1,
      emoji: '💾',
      explanation: 'Ctrl + S saves your current file.'
    },
    {
      subject: 'computer',
      question: 'Which of the following is an INPUT device?',
      options: ['Monitor', 'Printer', 'Keyboard', 'Speaker'],
      correct: 2,
      emoji: '⌨️',
      explanation: 'Keyboard feeds typed letters and numbers in.'
    },
    {
      subject: 'computer',
      question: 'Which drawing program features the friendly Tux Penguin mascot?',
      options: ['Tux Paint', 'MS Word', 'Notepad', 'Excel'],
      correct: 0,
      emoji: '🐧',
      explanation: 'Tux Paint is designed specifically for children with Tux Penguin.'
    },
    {
      subject: 'computer',
      question: 'Which storage drive is small, portable and connects via USB port?',
      options: ['Hard Disk', 'Pen Drive', 'RAM', 'Motherboard'],
      correct: 1,
      emoji: '💾',
      explanation: 'Pen Drive (USB Flash Drive) is easily carried in pocket.'
    },
    {
      subject: 'computer',
      question: 'What is the long horizontal bar at the very bottom of the Windows desktop?',
      options: ['Title Bar', 'Taskbar', 'Scrollbar', 'Status Bar'],
      correct: 1,
      emoji: '💻',
      explanation: 'The Taskbar holds Start button, clock and active apps.'
    },
    {
      subject: 'computer',
      question: 'Which LOGO command clears the entire drawing screen?',
      options: ['CLEARSCREEN (CS)', 'CLEAN', 'ERASE', 'REMOVE'],
      correct: 0,
      emoji: '🧼',
      explanation: 'CLEARSCREEN (CS) clears canvas and centers turtle.'
    },
    {
      subject: 'computer',
      question: 'Which MS Paint tool fills an entire closed shape with color in one click?',
      options: ['Pencil Tool', 'Fill with Color (Bucket)', 'Eraser', 'Eyedropper'],
      correct: 1,
      emoji: '🪣',
      explanation: 'Fill with Color (Paint Bucket) fills closed shapes instantly.'
    },

    // ============ HINDI (10 Questions) ============
    {
      subject: 'hindi',
      question: 'व्याकरण में किसी व्यक्ति, वस्तु या स्थान के नाम को क्या कहते हैं?',
      options: ['संज्ञा (Noun)', 'सर्वनाम', 'विशेषण', 'क्रिया'],
      correct: 0,
      emoji: '🏷️',
      explanation: 'नाम बताने वाले शब्द को संज्ञा कहते हैं।'
    },
    {
      subject: 'hindi',
      question: '"पानी" (Water) का समानार्थी (पर्यायवाची) शब्द कौन सा है?',
      options: ['जल', 'अग्नि', 'पवन', 'गगन'],
      correct: 0,
      emoji: '💧',
      explanation: 'जल और नीर पानी के पर्यायवाची शब्द हैं।'
    },
    {
      subject: 'hindi',
      question: '"राजा" का सही स्त्रीलिंग शब्द क्या होगा?',
      options: ['रानी', 'राजकुमारी', 'दासी', 'माता'],
      correct: 0,
      emoji: '👑',
      explanation: 'राजा का स्त्रीलिंग रानी होता है।'
    },
    {
      subject: 'hindi',
      question: '"बच्चा" का बहुवचन (Plural) रूप क्या है?',
      options: ['बच्चे', 'बच्चों', 'बच्चियां', 'बच्चू'],
      correct: 0,
      emoji: '👦',
      explanation: 'एक बच्चा, अनेक बच्चे।'
    },
    {
      subject: 'hindi',
      question: 'हिंदी वर्णमाला में "क्ष" किन दो वर्णों के मेल से बनता है?',
      options: ['क् + ष', 'त् + र', 'ज् + ञ', 'श् + र'],
      correct: 0,
      emoji: '🧩',
      explanation: 'क् + ष = क्ष (जैसे: कक्षा, पक्षी)।'
    },
    {
      subject: 'hindi',
      question: 'इनमें से कौन सा शब्द द्वित्व व्यंजन (एक जैसे दो वर्ण) का उदाहरण है?',
      options: ['पत्ता', 'मित्र', 'ज्ञान', 'श्रम'],
      correct: 0,
      emoji: '🍃',
      explanation: 'पत्ता में त् + त = त्त द्वित्व व्यंजन है।'
    },
    {
      subject: 'hindi',
      question: '"हँसना, रोना, पढ़ना, तैरना" व्याकरण में क्या कहलाते हैं?',
      options: ['संज्ञा', 'सर्वनाम', 'क्रिया (काम वाले शब्द)', 'विशेषण'],
      correct: 2,
      emoji: '🏃',
      explanation: 'काम बताने वाले शब्दों को क्रिया कहते हैं।'
    },
    {
      subject: 'hindi',
      question: '"दिन" का विलोम (उलटा) शब्द क्या होगा?',
      options: ['रात', 'सुबह', 'शाम', 'दोपहर'],
      correct: 0,
      emoji: '🌙',
      explanation: 'दिन का विलोम रात होता है।'
    },
    {
      subject: 'hindi',
      question: '"ज्ञान" शब्द में कौन सा संयुक्त व्यंजन है?',
      options: ['क्ष', 'त्र', 'ज्ञ', 'श्र'],
      correct: 2,
      emoji: '🧠',
      explanation: 'ज्ञ (ज् + ञ) ज्ञान में आता है।'
    },
    {
      subject: 'hindi',
      question: 'संख्या "२५" को हिंदी शब्दों में क्या कहते हैं?',
      options: ['बीस', 'पच्चीस', 'तीस', 'पंद्रह'],
      correct: 1,
      emoji: '🔟',
      explanation: '२५ को हिंदी में पच्चीस कहते हैं।'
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
      classProgressService.saveQuizProgress('class3', 'quiz', score, totalQuestions);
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
    const isSelected = subjectFilter === subject.id;
    return (
      <TouchableOpacity
        onPress={() => {
          Vibration.vibrate(10);
          handleSubjectChange(subject.id);
        }}
        style={[styles.filterButton, isSelected && styles.filterButtonActive]}
        activeOpacity={0.85}
      >
        <Text style={[styles.filterText, isSelected && styles.filterTextActive]}>
          {subject.id === 'all' ? '📚' : ''} {subject.name}
        </Text>
      </TouchableOpacity>
    );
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
          colors={['#A46EFF', '#8243F5', '#6D28D9']}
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
                <Text style={styles.gradeBadgeText}>CLASS 3 QUIZ 🧠</Text>
              </View>
              <Text style={styles.title}>Class 3 Quiz</Text>
              <Text style={styles.subtitle}>Test your knowledge! 🌟</Text>
            </View>
            <SubjectHeaderDoneButton classKey="class3" subjectKey="quiz" subjectName="Class 3 Quiz" />
          </View>
        </LinearGradient>

        <ScrollView contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max(bottomInset + 20, 32) }]}>
        <SubjectProgressBanner classKey="class3" subjectKey="quiz" subjectName="Super Quiz" />
          <Animated.View style={[styles.noQuestionsContainer, { opacity: fadeAnim }]}>
            <View style={styles.noQuestionsCard}>
              <Text style={styles.noQuestionsEmoji}>😕</Text>
              <Text style={styles.noQuestionsText}>No questions available for this subject</Text>
              <TouchableOpacity 
                style={styles.backToAllButton}
                onPress={() => handleSubjectChange('all')}
              >
                <LinearGradient
                  colors={['#A46EFF', '#8243F5', '#6D28D9']}
                  style={styles.backButtonGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <Text style={styles.backButtonText}>📚 Show All Questions</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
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
          colors={['#A46EFF', '#8243F5', '#6D28D9']}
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
                <Text style={styles.gradeBadgeText}>CLASS 3 QUIZ 🧠</Text>
              </View>
              <Text style={styles.title}>🎉 Quiz Complete!</Text>
              <Text style={styles.subtitle}>Here's how you did 🌟</Text>
            </View>
            <View style={styles.headerSpacer} />
          </View>
        </LinearGradient>

        <ScrollView contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max(bottomInset + 20, 32) }]}>
          <Animated.View style={[styles.resultContainer, { opacity: fadeAnim, transform: [{ scale: bounceAnim }] }]}>
            <View style={styles.resultCard}>
              <Text style={styles.resultEmoji}>{isGreat ? '🏆' : '😊'}</Text>
              <Text style={styles.resultScore}>
                {score} / {totalQuestions * 10}
              </Text>
              <Text style={styles.resultPercentage}>{percentage}%</Text>
              <View style={styles.resultBar}>
                <View style={[styles.resultBarFill, { width: `${percentage}%`, backgroundColor: isGreat ? '#10B981' : '#F59E0B' }]} />
              </View>
              <Text style={styles.resultMessage}>
                {isGreat ? '🌟 Excellent Work! You\'re a superstar!' : 
                 percentage >= 50 ? '👍 Good Job! Keep learning!' : 
                 '💪 Keep trying! You can do better!'}
              </Text>
              <View style={styles.resultStats}>
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>✅ Correct</Text>
                  <Text style={[styles.statValue, { color: '#10B981' }]}>{score / 10}</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>❌ Wrong</Text>
                  <Text style={[styles.statValue, { color: '#EF4444' }]}>{(totalQuestions * 10 - score) / 10}</Text>
                </View>
              </View>
              <TouchableOpacity style={styles.resetQuizButton} onPress={handleReset}>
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
            </View>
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
        title="🧠 Class 3 Quiz"
        subtitle={`Question ${currentQuestion + 1} of ${totalQuestions} • Test Your Knowledge!`}
        levelLabel="CLASS 3"
        onBack={handleBack}
        rightActions={
          <SubjectHeaderDoneButton classKey="class3" subjectKey="quiz" subjectName="Class 3 Quiz" />
        }
        stats={[
          { icon: '📝', label: `${currentQuestion + 1}/${totalQuestions} Quiz` },
          { icon: '⭐', label: `${score} Score` },
          { icon: '🎯', label: `${Math.max(0, totalQuestions - (currentQuestion + 1))} Left` },
        ]}
      />

      {/* Subject Filter Bar */}
      <View style={styles.lkgLangBarContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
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
        contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max(bottomInset + 24, 36) }]}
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
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    paddingHorizontal: 16,
    paddingBottom: 22,
    elevation: 6,
    shadowColor: '#6C5CE7',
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
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    marginBottom: 4,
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
  scrollContent: {
    width: '100%',
    maxWidth: 860,
    alignSelf: 'center',
    paddingBottom: 30,
  },
  subjectFilter: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#F4F7FD',
  },
  filterScroll: {
    paddingRight: 10,
  },
  filterButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
    marginRight: 8,
  },
  filterButtonActive: {
    backgroundColor: '#6C5CE7',
    borderColor: '#6C5CE7',
  },
  filterText: {
    fontSize: moderateScale(13),
    color: '#64748B',
    fontWeight: '600',
  },
  filterTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  quizContainer: {
    marginHorizontal: 16,
    marginBottom: 16,
  },
  quizCard: {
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
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  questionScore: {
    fontSize: moderateScale(14),
    fontWeight: 'bold',
    color: '#B45309',
    marginLeft: 4,
  },
  progressBar: {
    height: 6,
    backgroundColor: '#E2E8F0',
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
    backgroundColor: '#EDE9FE',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginBottom: 12,
  },
  subjectTagText: {
    fontSize: moderateScale(11),
    fontWeight: '700',
    color: '#6C5CE7',
  },
  questionText: {
    fontSize: moderateScale(17),
    fontWeight: '700',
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
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
  },
  optionLetterBox: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#EDE9FE',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  optionLetter: {
    fontSize: moderateScale(13),
    fontWeight: 'bold',
    color: '#6C5CE7',
  },
  selectedOption: {
    backgroundColor: '#EDE9FE',
    borderColor: '#6C5CE7',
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
    fontSize: moderateScale(15),
    color: '#1E293B',
    flex: 1,
    fontWeight: '500',
  },
  explanationBox: {
    backgroundColor: '#FEF3C7',
    padding: 12,
    borderRadius: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  explanationTitle: {
    fontSize: moderateScale(13),
    fontWeight: 'bold',
    color: '#92400E',
    marginBottom: 4,
  },
  explanationText: {
    fontSize: moderateScale(13),
    color: '#78350F',
    lineHeight: 18,
  },
  nextButton: {
    borderRadius: 12,
    overflow: 'hidden',
    marginTop: 4,
  },
  nextGradient: {
    flexDirection: 'row',
    padding: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  nextButtonText: {
    color: '#fff',
    fontSize: moderateScale(15),
    fontWeight: '700',
    marginRight: 8,
  },
  resultContainer: {
    marginHorizontal: 16,
    marginTop: 10,
  },
  resultCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
  },
  resultEmoji: {
    fontSize: moderateScale(50),
    marginBottom: 8,
  },
  resultScore: {
    fontSize: moderateScale(36),
    fontWeight: 'bold',
    color: '#6C5CE7',
  },
  resultPercentage: {
    fontSize: moderateScale(18),
    color: '#64748B',
    marginBottom: 10,
    fontWeight: '600',
  },
  resultBar: {
    width: '80%',
    height: 8,
    backgroundColor: '#E2E8F0',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 14,
  },
  resultBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  resultMessage: {
    fontSize: moderateScale(16),
    color: '#0F172A',
    textAlign: 'center',
    marginBottom: 16,
    fontWeight: '600',
  },
  resultStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginVertical: 12,
  },
  statItem: {
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  statLabel: {
    fontSize: moderateScale(13),
    color: '#64748B',
    fontWeight: '500',
  },
  statValue: {
    fontSize: moderateScale(22),
    fontWeight: 'bold',
    marginTop: 2,
  },
  resetQuizButton: {
    width: '100%',
    borderRadius: 12,
    overflow: 'hidden',
    marginTop: 16,
  },
  resetGradient: {
    flexDirection: 'row',
    padding: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  resetQuizButtonText: {
    color: '#fff',
    fontSize: moderateScale(15),
    fontWeight: '700',
    marginLeft: 8,
  },
  noQuestionsContainer: {
    marginHorizontal: 16,
    marginTop: 10,
  },
  noQuestionsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 36,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  noQuestionsEmoji: {
    fontSize: moderateScale(50),
    marginBottom: 10,
  },
  noQuestionsText: {
    fontSize: moderateScale(16),
    color: '#64748B',
    textAlign: 'center',
    marginBottom: 16,
    fontWeight: '500',
  },
  backToAllButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  backButtonGradient: {
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  backButtonText: {
    color: '#fff',
    fontSize: moderateScale(14),
    fontWeight: '600',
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

export default Class3QuizScreen;