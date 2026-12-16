import SubjectHeaderDoneButton from '../../../../components/SubjectHeaderDoneButton';
import ModernNurseryHeader from '../../../../components/ModernNurseryHeader';
import MascotFooterBanner from '../../../../components/MascotFooterBanner';
import SubjectProgressBanner from '../../../../components/SubjectProgressBanner';
import TopicUnlockBar from '../../../../components/TopicUnlockBar';
import { AnimatedPressable, FadeSlideIn } from '../../../../components/AnimatedUI';
import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  StatusBar,
  Vibration,
  BackHandler,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useScreenInsets } from '../../../../hooks/useScreenInsets';
import { moderateScale } from '../../../../utils/responsive';
import safeStorage from '../../../../utils/storage';
import classProgressService from '../../../../services/classProgressService';
import SoundHelper from '../../../../utils/SoundHelper';

const SAVED_WORDS_STORAGE_KEY = '@kahaniland_class1_english_saved_words';


const Class1EnglishScreen = ({ navigation, route }) => {
  const { statusBarHeight, bottom: bottomInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const [selectedTopic, setSelectedTopic] = useState(route?.params?.topicId || null);

  // Hardware back button support: when inside a topic page, return to main headings menu
  useEffect(() => {
    if (!selectedTopic) return;
    const onBackPress = () => {
      setSelectedTopic(null);
      return true;
    };
    const sub = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => sub.remove();
  }, [selectedTopic]);
  const [completedTopics, setCompletedTopics] = useState([]);
  const [userAnswer, setUserAnswer] = useState('');
  const [showAnswer, setShowAnswer] = useState(false);
  const [score, setScore] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [practiceWord, setPracticeWord] = useState('');
  const [savedWords, setSavedWords] = useState([]);
  const inputRef = useRef(null);
  const [wordSavedFeedback, setWordSavedFeedback] = useState(false);
  const [isLowerCase, setIsLowerCase] = useState(false);
  const [activeAlphabetItem, setActiveAlphabetItem] = useState(null);
  const [grammarTeaserSolved, setGrammarTeaserSolved] = useState(false);
  const [activeWordIndex, setActiveWordIndex] = useState(0);

    // Load completed topics on mount
  useEffect(() => {
    let isMounted = true;
    classProgressService.getCompletedTopics('class1', 'english').then((topics) => {
      if (isMounted && Array.isArray(topics)) {
        setCompletedTopics(topics);
      }
    });
    return () => { isMounted = false; };
  }, []);

  // Load saved words from safeStorage on mount
  useEffect(() => {
    let isMounted = true;
    safeStorage.getItem(SAVED_WORDS_STORAGE_KEY).then((val) => {
      if (isMounted && val) {
        try {
          const parsed = typeof val === 'string' ? JSON.parse(val) : val;
          if (Array.isArray(parsed)) setSavedWords(parsed);
        } catch (_) {}
      }
    });
    return () => { isMounted = false; };
  }, []);

  // Save word in one go to safeStorage & classProgressService without closing keyboard
  const handleSaveWord = useCallback(async () => {
    const clean = (practiceWord || '').trim();
    if (!clean) return;

    Vibration.vibrate(10);
    const updated = savedWords.includes(clean) ? savedWords : [...savedWords, clean];
    setSavedWords(updated);
    setPracticeWord('');
    setWordSavedFeedback(true);
    setTimeout(() => setWordSavedFeedback(false), 2000);

    // Save in storage
    await safeStorage.setItem(SAVED_WORDS_STORAGE_KEY, updated);

    // Save subject progress in storage so Class 1 English shows completed
    await classProgressService.setSubjectCompleted('class1', 'english', true, {
      wordsCount: updated.length,
      lastWord: clean,
    });

    // Sound silenced per user request

    // Keep keyboard open and active!
    setTimeout(() => {
      inputRef.current?.focus();
    }, 50);
  }, [practiceWord, savedWords]);

  const handleDeleteSavedWord = useCallback(async (wordToDelete) => {
    Vibration.vibrate(8);
    const updated = savedWords.filter((w) => w !== wordToDelete);
    setSavedWords(updated);
    await safeStorage.setItem(SAVED_WORDS_STORAGE_KEY, updated);
  }, [savedWords]);

  const handleBackspace = useCallback(() => {
    Vibration.vibrate(8);
    setPracticeWord((prev) => (prev ? prev.slice(0, -1) : ''));
    inputRef.current?.focus();
  }, []);

  const handleClearPracticeWord = useCallback(() => {
    Vibration.vibrate(8);
    setPracticeWord('');
    inputRef.current?.focus();
  }, []);

  // Sentence Practice Modal States
  const [practiceModalVisible, setPracticeModalVisible] = useState(false);
  const [currentSentenceIndex, setCurrentSentenceIndex] = useState(0);
  const [typedSentence, setTypedSentence] = useState('');
  const [completedSentences, setCompletedSentences] = useState([]);
  const [feedback, setFeedback] = useState(null);

  const topics = [
    {
      id: 'alphabet',
      name: 'Alphabet',
      hindiName: 'अक्षर ज्ञान',
      pageTitle: '🔤 Alphabet Learning & Writing',
      pageSubtitle: 'A to Z Letters, Phonetics & Word Practice',
      icon: 'abc',
      emoji: '🔤',
      color: '#FF69B4',
      gradient: ['#FF69B4', '#FF3366'],
      lightColor: '#FFE5EC',
      description: 'Learn letters A to Z with phonetic sounds, tap letters and practice writing words.',
      highlight: '26 Letters • Writing Pad • Auto-Save in Storage',
    },
    {
      id: 'words',
      name: 'Words',
      hindiName: 'सरल शब्द',
      pageTitle: '📝 Learn New Words',
      pageSubtitle: 'Rich Vocabulary with Emojis & Word Meanings',
      icon: 'text-fields',
      emoji: '📝',
      color: '#059669',
      gradient: ['#10B981', '#059669'],
      lightColor: '#E5F6FD',
      description: 'Build your vocabulary with classroom tools, living nature and everyday objects.',
      highlight: '18 Words • Emojis & Meanings • Practice Writing',
    },
    {
      id: 'sentences',
      name: 'Sentences',
      hindiName: 'वाक्य अभ्यास',
      pageTitle: '💬 Sentence Writing Practice',
      pageSubtitle: '4-Line English Notebook Guidelines',
      icon: 'format-quote',
      emoji: '💬',
      color: '#0284C7',
      gradient: ['#38BDF8', '#0284C7'],
      lightColor: '#E3F2FD',
      description: 'Learn proper sentences: capital letter at start, space between words and full stop.',
      highlight: '4-Line Notebook • Word Taps • Sentence Checker',
    },
    {
      id: 'grammar',
      name: 'Grammar',
      hindiName: 'व्याकरण व क्विज़',
      pageTitle: '🧠 Grammar Fun & Quiz',
      pageSubtitle: 'Nouns, Verbs, Plurals & Interactive Quiz',
      icon: 'g-translate',
      emoji: '🧠',
      color: '#7C3AED',
      gradient: ['#8B5CF6', '#7C3AED'],
      lightColor: '#EDE7F6',
      description: 'Test your English basics: naming words, action words, plurals and fun quiz.',
      highlight: 'Quiz Questions • Instant Audio Chime • Score Tracker',
    },
  ];


  const isTopicLocked = (index, topicId) => {
    if (index === 0) return false;
    const tid = String(topicId);
    if (completedTopics.includes(tid)) return false;
    const prevTopic = topics[index - 1];
    if (!prevTopic) return false;
    return !completedTopics.includes(String(prevTopic.id));
  };

  const alphabetData = [
    { letter: 'A', phonics: 'A for Apple', emoji: '🍎', sample: 'Apple' },
    { letter: 'B', phonics: 'B for Ball', emoji: '⚽', sample: 'Ball' },
    { letter: 'C', phonics: 'C for Cat', emoji: '🐱', sample: 'Cat' },
    { letter: 'D', phonics: 'D for Dog', emoji: '🐶', sample: 'Dog' },
    { letter: 'E', phonics: 'E for Elephant', emoji: '🐘', sample: 'Elephant' },
    { letter: 'F', phonics: 'F for Fish', emoji: '🐟', sample: 'Fish' },
    { letter: 'G', phonics: 'G for Grapes', emoji: '🍇', sample: 'Grapes' },
    { letter: 'H', phonics: 'H for Hat', emoji: '🎩', sample: 'Hat' },
    { letter: 'I', phonics: 'I for Ice Cream', emoji: '🍦', sample: 'Ice cream' },
    { letter: 'J', phonics: 'J for Jug', emoji: '🫖', sample: 'Jug' },
    { letter: 'K', phonics: 'K for Kite', emoji: '🪁', sample: 'Kite' },
    { letter: 'L', phonics: 'L for Lion', emoji: '🦁', sample: 'Lion' },
    { letter: 'M', phonics: 'M for Mango', emoji: '🥭', sample: 'Mango' },
    { letter: 'N', phonics: 'N for Nest', emoji: '🪺', sample: 'Nest' },
    { letter: 'O', phonics: 'O for Orange', emoji: '🍊', sample: 'Orange' },
    { letter: 'P', phonics: 'P for Pencil', emoji: '✏️', sample: 'Pencil' },
    { letter: 'Q', phonics: 'Q for Queen', emoji: '👑', sample: 'Queen' },
    { letter: 'R', phonics: 'R for Rainbow', emoji: '🌈', sample: 'Rainbow' },
    { letter: 'S', phonics: 'S for Sun', emoji: '☀️', sample: 'Sun' },
    { letter: 'T', phonics: 'T for Tree', emoji: '🌳', sample: 'Tree' },
    { letter: 'U', phonics: 'U for Umbrella', emoji: '☂️', sample: 'Umbrella' },
    { letter: 'V', phonics: 'V for Van', emoji: '🚐', sample: 'Van' },
    { letter: 'W', phonics: 'W for Watch', emoji: '⌚', sample: 'Watch' },
    { letter: 'X', phonics: 'X for Xylophone', emoji: '🎵', sample: 'Xylophone' },
    { letter: 'Y', phonics: 'Y for Yacht', emoji: '⛵', sample: 'Yacht' },
    { letter: 'Z', phonics: 'Z for Zebra', emoji: '🦓', sample: 'Zebra' },
  ];

  const wordData = [
    // Classroom & Learning Tools
    { word: 'Pencil', emoji: '✏️', meaning: 'Used for writing and drawing neatly' },
    { word: 'Eraser', emoji: '🧹', meaning: 'Rubs out pencil marks and mistakes' },
    { word: 'Crayon', emoji: '🖍️', meaning: 'Wax color stick for coloring pictures' },
    { word: 'Notebook', emoji: '📓', meaning: 'Book with clean pages for writing notes' },
    { word: 'School', emoji: '🏫', meaning: 'A place where children learn and play' },
    { word: 'Teacher', emoji: '👩‍🏫', meaning: 'Guides us and teaches good lessons' },
    // Nature & Living Friends
    { word: 'Duck', emoji: '🦆', meaning: 'A friendly bird that swims and quacks' },
    { word: 'Frog', emoji: '🐸', meaning: 'A green animal that hops near ponds' },
    { word: 'Rabbit', emoji: '🐰', meaning: 'Cute animal with long ears that hops' },
    { word: 'Flower', emoji: '🌸', meaning: 'Colorful and sweet-smelling plant bloom' },
    { word: 'Leaf', emoji: '🍃', meaning: 'Green part of a tree that makes food' },
    { word: 'Cloud', emoji: '☁️', meaning: 'White and fluffy puff in the blue sky' },
    { word: 'Rain', emoji: '🌧️', meaning: 'Water droplets falling from rain clouds' },
    // Everyday Objects & Food
    { word: 'Kite', emoji: '🪁', meaning: 'Flies high in the open windy sky' },
    { word: 'Clock', emoji: '⏰', meaning: 'Tells us the exact time of day' },
    { word: 'Milk', emoji: '🥛', meaning: 'Healthy white drink that makes bones strong' },
    { word: 'Apple', emoji: '🍎', meaning: 'Sweet and crunchy red juicy fruit' },
    { word: 'Mango', emoji: '🥭', meaning: 'King of fruits, sweet and yellow' },
    // Actions & Good Habits
    { word: 'Smile', emoji: '😊', meaning: 'Happy and joyful curve on our face' },
    { word: 'Clap', emoji: '👏', meaning: 'Strike hands together to cheer friends' },
    { word: 'Brush', emoji: '🪥', meaning: 'Cleans teeth morning and night' },
    { word: 'Wash', emoji: '🧼', meaning: 'Cleans hands with fresh water and soap' },
    { word: 'Share', emoji: '🎁', meaning: 'Give toys and books to play together' },
    { word: 'Help', emoji: '🤝', meaning: 'Lend a kind hand to family and friends' },
  ];

  const sentenceData = useMemo(() => [
    { id: 1, text: 'This is my pencil.', emoji: '✏️', words: ['This', 'is', 'my', 'pencil.'] },
    { id: 2, text: 'I am a happy child.', emoji: '🧒', words: ['I', 'am', 'a', 'happy', 'child.'] },
    { id: 3, text: 'The kite flies high.', emoji: '🪁', words: ['The', 'kite', 'flies', 'high.'] },
    { id: 4, text: 'I wash my hands.', emoji: '🧼', words: ['I', 'wash', 'my', 'hands.'] },
    { id: 5, text: 'The frog hops fast.', emoji: '🐸', words: ['The', 'frog', 'hops', 'fast.'] },
    { id: 6, text: 'She has a pink bag.', emoji: '🎒', words: ['She', 'has', 'a', 'pink', 'bag.'] },
    { id: 7, text: 'A duck swims in water.', emoji: '🦆', words: ['A', 'duck', 'swims', 'in', 'water.'] },
    { id: 8, text: 'We go to school together.', emoji: '🏫', words: ['We', 'go', 'to', 'school', 'together.'] },
    { id: 9, text: 'Look at the blue cloud.', emoji: '☁️', words: ['Look', 'at', 'the', 'blue', 'cloud.'] },
    { id: 10, text: 'The rabbit likes crunchy carrots.', emoji: '🥕', words: ['The', 'rabbit', 'likes', 'crunchy', 'carrots.'] },
    { id: 11, text: 'I brush my teeth daily.', emoji: '🪥', words: ['I', 'brush', 'my', 'teeth', 'daily.'] },
    { id: 12, text: 'He plays with a red ball.', emoji: '⚽', words: ['He', 'plays', 'with', 'a', 'red', 'ball.'] },
    { id: 13, text: 'The sun is shining bright.', emoji: '☀️', words: ['The', 'sun', 'is', 'shining', 'bright.'] },
    { id: 14, text: 'Birds sing in the tree.', emoji: '🐦', words: ['Birds', 'sing', 'in', 'the', 'tree.'] },
    { id: 15, text: 'I love to share my toys.', emoji: '🧸', words: ['I', 'love', 'to', 'share', 'my', 'toys.'] },
    { id: 16, text: 'Rain drops fall softly.', emoji: '🌧️', words: ['Rain', 'drops', 'fall', 'softly.'] },
    { id: 17, text: 'Open the big blue door.', emoji: '🚪', words: ['Open', 'the', 'big', 'blue', 'door.'] },
    { id: 18, text: 'I drink warm milk.', emoji: '🥛', words: ['I', 'drink', 'warm', 'milk.'] },
    { id: 19, text: 'Stars twinkle in the dark night.', emoji: '⭐', words: ['Stars', 'twinkle', 'in', 'the', 'dark', 'night.'] },
    { id: 20, text: 'We love our family.', emoji: '👨‍👩‍👧', words: ['We', 'love', 'our', 'family.'] },
  ], []);

  const grammarQuestions = [
    {
      question: 'Fill in the blank: I ___ a student.',
      options: ['am', 'is', 'are', 'was'],
      correct: 0,
    },
    {
      question: 'Fill in the blank: She ___ reading a book.',
      options: ['is', 'am', 'are', 'were'],
      correct: 0,
    },
    {
      question: 'Choose the correct article: This is ___ orange.',
      options: ['a', 'an', 'the', 'two'],
      correct: 1,
    },
    {
      question: 'Choose the correct article: I have ___ red pencil.',
      options: ['an', 'a', 'in', 'on'],
      correct: 1,
    },
    {
      question: 'What is the opposite of "Big"?',
      options: ['Tall', 'Small', 'Fat', 'Heavy'],
      correct: 1,
    },
    {
      question: 'What is the opposite of "Up"?',
      options: ['High', 'Down', 'Sky', 'Out'],
      correct: 1,
    },
    {
      question: 'What is the opposite of "Hot"?',
      options: ['Cold', 'Warm', 'Fire', 'Sun'],
      correct: 0,
    },
    {
      question: 'What is the plural of "Cat"?',
      options: ['Cats', 'Cates', 'Cating', 'Caties'],
      correct: 0,
    },
    {
      question: 'What is the plural of "Box"?',
      options: ['Boxs', 'Boxes', 'Boxen', 'Boxing'],
      correct: 1,
    },
    {
      question: 'Which word is a naming word (Noun)?',
      options: ['Jump', 'School', 'Fast', 'Sing'],
      correct: 1,
    },
    {
      question: 'Which word is an action word (Verb)?',
      options: ['Table', 'Run', 'Chair', 'Pencil'],
      correct: 1,
    },
    {
      question: 'Which pronoun is used for a boy?',
      options: ['She', 'It', 'He', 'They'],
      correct: 2,
    },
    {
      question: 'Which pronoun is used for a girl?',
      options: ['He', 'She', 'Him', 'His'],
      correct: 1,
    },
    {
      question: 'Which word rhymes with "Ring"?',
      options: ['Wing', 'Car', 'Pen', 'Book'],
      correct: 0,
    },
    {
      question: 'Which word rhymes with "Frog"?',
      options: ['Log', 'Sun', 'Hat', 'Pin'],
      correct: 0,
    },
    {
      question: 'Which word rhymes with "Pin"?',
      options: ['Win', 'Cup', 'Dog', 'Red'],
      correct: 0,
    },
    {
      question: 'Fill in the blank: The bird sits ___ the tree branch.',
      options: ['on', 'into', 'under', 'between'],
      correct: 0,
    },
    {
      question: 'Every good sentence begins with a ___ letter.',
      options: ['Small', 'Capital', 'Cursive', 'Number'],
      correct: 1,
    },
    {
      question: 'What punctuation mark comes at the end of a sentence?',
      options: ['Comma (,)', 'Full Stop (.)', 'Hyphen (-)', 'Plus (+)'],
      correct: 1,
    },
    {
      question: 'How many vowels are there in English? (A, E, I, O, U)',
      options: ['3', '5', '7', '10'],
      correct: 1,
    },
  ];

  const alphabetColors = [
    '#FF6B6B', '#FF9F43', '#FECA57', '#48DBFB', '#0ABDE3', 
    '#10AC84', '#EE5A24', '#5F27CD', '#341F97', '#FF6B6B',
    '#FF9F43', '#FECA57', '#48DBFB', '#0ABDE3', '#10AC84',
    '#EE5A24', '#5F27CD', '#341F97', '#FF6B6B', '#FF9F43',
    '#FECA57', '#48DBFB', '#0ABDE3', '#10AC84', '#EE5A24', '#5F27CD'
  ];

  const wordColors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
    '#DDA0DD', '#FF8A5C', '#A29BFE'
  ];

  const sentenceColors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
    '#DDA0DD', '#FF8A5C', '#A29BFE'
  ];

  const optionColors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#A29BFE'
  ];

  const handleAnswer = (index) => {
    if (showAnswer) return;
    setUserAnswer(index);
    if (index === grammarQuestions[currentQuestion].correct) {
      setScore(score + 1);
      Vibration.vibrate(20);
      // Sound silenced per user request
    } else {
      Vibration.vibrate([0, 30, 60, 30]);
      // Sound silenced per user request
    }
    setShowAnswer(true);
    setTimeout(() => {
      if (currentQuestion < grammarQuestions.length - 1) {
        setCurrentQuestion(currentQuestion + 1);
        setShowAnswer(false);
        setUserAnswer(null);
      }
    }, 1500);
  };

  const handleNextWord = () => {
    if (practiceWord.trim().length > 0) {
      setSavedWords([...savedWords, practiceWord.trim()]);
      setPracticeWord('');
    }
  };

  // Sentence modal handlers
  const openPracticeModal = useCallback((index = 0) => {
    const targetIdx = typeof index === 'number' && index >= 0 && index < sentenceData.length ? index : 0;
    setCurrentSentenceIndex(targetIdx);
    setTypedSentence('');
    setFeedback(null);
    setPracticeModalVisible(true);
  }, [sentenceData]);

  const closePracticeModal = useCallback(() => {
    setPracticeModalVisible(false);
  }, []);

  const goToSentence = useCallback((index) => {
    if (index >= 0 && index < sentenceData.length) {
      setCurrentSentenceIndex(index);
      setTypedSentence('');
      setFeedback(null);
    }
  }, [sentenceData]);

  const handleWordTap = useCallback((word) => {
    setFeedback(null);
    setTypedSentence(prev => {
      const trimmed = prev.trim();
      return trimmed ? `${trimmed} ${word}` : word;
    });
  }, []);

  const handleClearTyped = useCallback(() => {
    setTypedSentence('');
    setFeedback(null);
  }, []);

  const handleCheckSentence = useCallback(() => {
    const current = sentenceData[currentSentenceIndex];
    const targetText = current.text.trim();
    const userText = typedSentence.trim();

    if (!userText) {
      setFeedback({
        type: 'error',
        message: '✍️ Please write or tap the words above first!',
      });
      return;
    }

    const cleanUser = userText.toLowerCase().replace(/[.,!?;:'"]/g, '').replace(/\s+/g, ' ');
    const cleanTarget = targetText.toLowerCase().replace(/[.,!?;:'"]/g, '').replace(/\s+/g, ' ');

    if (cleanUser === cleanTarget) {
      const isExact = userText === targetText;
      setCompletedSentences(prev => (prev.includes(current.id) ? prev : [...prev, current.id]));

      if (isExact) {
        setFeedback({
          type: 'success',
          message: '🌟 Perfect! Correct capitalization and full stop! ⭐⭐⭐',
        });
      } else {
        setFeedback({
          type: 'success',
          message: `🎉 Great job! Tip: Remember capital letter and full stop (.): "${targetText}"`,
        });
      }
    } else {
      setFeedback({
        type: 'error',
        message: `❌ Not quite right. Target: "${targetText}". Try again!`,
      });
    }
  }, [currentSentenceIndex, sentenceData, typedSentence]);

  const handleNextInModal = useCallback(() => {
    if (currentSentenceIndex < sentenceData.length - 1) {
      goToSentence(currentSentenceIndex + 1);
    } else {
      setFeedback({
        type: 'success',
        message: `🏆 Awesome! You completed all ${sentenceData.length} sentences! 🌟`,
      });
    }
  }, [currentSentenceIndex, goToSentence, sentenceData.length]);

  const handleLetterTap = (item) => {
    Vibration.vibrate(8);
    const charToAppend = isLowerCase ? item.letter.toLowerCase() : item.letter;
    setActiveAlphabetItem(item);
    setPracticeWord((prev) => (prev || '') + charToAppend);
    // Sound silenced per user request
    // Keep keyboard focused so keyboard doesn't dismiss!
    inputRef.current?.focus();
  };

  const renderAlphabet = () => {
    const currentSpotlight = activeAlphabetItem || alphabetData[0];
    return (
      <View style={[styles.topicContainer, styles.alphabetContainer]}>
        <Text style={styles.topicTitle}>🔤 Learn Alphabets (अक्षर सीखें)</Text>
        
        {/* Interactive Spotlight Card */}
        <View style={styles.alphabetSpotlightCard}>
          <View style={styles.spotlightEmojiCircle}>
            <Text style={styles.spotlightEmoji}>{currentSpotlight.emoji}</Text>
          </View>
          <View style={styles.spotlightTextCol}>
            <Text style={styles.spotlightLetterTitle}>
              {isLowerCase ? currentSpotlight.letter.toLowerCase() : currentSpotlight.letter} • {currentSpotlight.sample}
            </Text>
            <Text style={styles.spotlightPhonicsSubtitle}>
              "{currentSpotlight.phonics}"
            </Text>
          </View>

        </View>

        {/* Case Switcher: UPPERCASE vs lowercase */}
        <View style={styles.caseToggleRow}>
          <TouchableOpacity
            style={[styles.caseToggleBtn, !isLowerCase && styles.caseToggleBtnActive]}
            onPress={() => { Vibration.vibrate(6); setIsLowerCase(false); }}
          >
            <Text style={[styles.caseToggleBtnText, !isLowerCase && styles.caseToggleBtnTextActive]}>
              🔤 UPPERCASE (A-Z)
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.caseToggleBtn, isLowerCase && styles.caseToggleBtnActive]}
            onPress={() => { Vibration.vibrate(6); setIsLowerCase(true); }}
          >
            <Text style={[styles.caseToggleBtnText, isLowerCase && styles.caseToggleBtnTextActive]}>
              🔡 lowercase (a-z)
            </Text>
          </TouchableOpacity>
        </View>

        {/* Interactive Alphabet Grid */}
        <View style={styles.alphabetGrid}>
          {alphabetData.map((item, index) => {
            const displayChar = isLowerCase ? item.letter.toLowerCase() : item.letter;
            const isSelected = activeAlphabetItem?.letter === item.letter;
            return (
              <TouchableOpacity 
                key={item.letter} 
                activeOpacity={0.7}
                onPress={() => handleLetterTap(item)}
                style={[
                  styles.letterBox, 
                  styles.alphabetLetterBox,
                  { backgroundColor: alphabetColors[index % alphabetColors.length] },
                  isSelected && { borderColor: '#FFFFFF', borderWidth: 2.5, transform: [{ scale: 1.05 }] }
                ]}
              >
                <Text style={styles.letterText}>{displayChar}</Text>
                <Text style={styles.letterEmojiSub}>{item.emoji}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* 1-Tap Word Builder Presets */}
        <View style={styles.presetWordRow}>
          <Text style={styles.presetWordLabel}>💡 Tap to Build Word:</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 4 }}>
            {['CAT', 'DOG', 'SUN', 'STAR', 'APPLE', 'TREE', 'BOOK'].map((pw) => (
              <TouchableOpacity
                key={pw}
                style={styles.presetWordChip}
                onPress={() => {
                  Vibration.vibrate(8);
                  setPracticeWord(pw);
                  inputRef.current?.focus();
                }}
              >
                <Text style={styles.presetWordChipText}>+ {pw}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Practice Writing Pad */}
        <View style={styles.practiceSection}>
          <Text style={styles.practiceTitle}>Practice Writing (Tap letters or type on keyboard):</Text>

          <View style={styles.inputContainerRow}>
            <TextInput
              ref={inputRef}
              style={[styles.practiceInput, styles.alphabetInput]}
              placeholder="Type or tap letters..."
              placeholderTextColor="#FFB3C6"
              value={practiceWord}
              onChangeText={setPracticeWord}
              textAlign="center"
              autoCapitalize="characters"
              blurOnSubmit={false}
              returnKeyType="done"
              onSubmitEditing={handleSaveWord}
            />
            {practiceWord.length > 0 && (
              <TouchableOpacity
                style={styles.backspaceIconBtn}
                onPress={handleBackspace}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Icon name="backspace" size={20} color="#FF3366" />
              </TouchableOpacity>
            )}
          </View>

          <View style={styles.practiceBtnRow}>
            <TouchableOpacity
              style={[styles.nextButton, !practiceWord.trim() && { opacity: 0.7 }]}
              onPress={handleSaveWord}
              activeOpacity={0.8}
            >
              <Icon name="save" size={18} color="#FFFFFF" style={{ marginRight: 6 }} />
              <Text style={styles.nextButtonText}>Save Word (एक बार में सेव)</Text>
            </TouchableOpacity>

            {practiceWord.length > 0 && (
              <TouchableOpacity
                style={styles.clearWordBtn}
                onPress={handleClearPracticeWord}
              >
                <Text style={styles.clearWordBtnText}>Clear</Text>
              </TouchableOpacity>
            )}
          </View>

          {wordSavedFeedback && (
            <View style={styles.savedFeedbackBadge}>
              <Icon name="check-circle" size={15} color="#10B981" />
              <Text style={styles.savedFeedbackBadgeText}>Word Saved in Storage! ✅</Text>
            </View>
          )}

          {savedWords.length > 0 && (
            <View style={styles.savedWordsContainer}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', width: '100%', marginBottom: 6 }}>
                <Text style={styles.savedWordsTitle}>📝 Your Saved Words ({savedWords.length}):</Text>
                <Text style={{ fontSize: 11, color: '#10B981', fontWeight: '700' }}>✓ Saved in Storage</Text>
              </View>
              <View style={styles.savedWordsList}>
                {savedWords.map((word, index) => (
                  <View key={index} style={styles.savedWordChip}>
                    <Text style={styles.savedWordText}>{word}</Text>
                    <TouchableOpacity
                      onPress={() => handleDeleteSavedWord(word)}
                      hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                      style={{ marginLeft: 6 }}
                    >
                      <Icon name="close" size={13} color="#FF6B6B" />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            </View>
          )}
        </View>
      </View>
    );
  };

  const renderWords = () => {
    const activeWord = wordData[activeWordIndex] || wordData[0];
    return (
      <View style={[styles.topicContainer, styles.wordsContainer]}>
        <View style={styles.interactiveInstructionBanner}>
          <Text style={styles.interactiveInstructionEmoji}>👆🔊</Text>
          <Text style={styles.interactiveInstructionText}>
            Tap any word card to hear its clear pronunciation and meaning!
          </Text>
        </View>

        {/* Hero Word Spotlight Card */}
        {activeWord && (
          <View style={styles.wordSpotlightCard}>
            <View style={styles.wordSpotlightEmojiWrap}>
              <Text style={styles.wordSpotlightEmoji}>{activeWord.emoji}</Text>
            </View>
            <View style={styles.wordSpotlightBody}>
              <View style={styles.wordSpotlightBadgeRow}>
                <Text style={styles.wordSpotlightBadge}>Word Spotlight</Text>

              </View>
              <Text style={styles.wordSpotlightTitle}>{activeWord.word}</Text>
              <Text style={styles.wordSpotlightMeaning}>{activeWord.meaning}</Text>
            </View>
          </View>
        )}

        <Text style={styles.topicTitle}>📝 Learn New Words (नए शब्द सीखें)</Text>
        {wordData.map((item, index) => {
          const isActive = activeWordIndex === index;
          return (
            <TouchableOpacity 
              key={index} 
              activeOpacity={0.84}
              onPress={() => {
                Vibration.vibrate(8);
                setActiveWordIndex(index);
              }}
              style={[
                styles.wordCard, 
                styles.wordsWordCard,
                { backgroundColor: wordColors[index % wordColors.length] },
                isActive && styles.wordCardActive,
              ]}
            >
              <Text style={styles.wordEmoji}>{item.emoji}</Text>
              <View style={styles.wordInfo}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Text style={styles.wordText}>{item.word}</Text>

                </View>
                <Text style={styles.wordMeaning}>{item.meaning}</Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    );
  };

  const renderSentences = () => (
    <View style={[styles.topicContainer, styles.sentencesContainer]}>
      <Text style={styles.topicTitle}>📖 Simple Sentences</Text>
      <View style={[styles.sentenceCard, styles.sentencesSentenceCard]}>
        {sentenceData.map((item, index) => {
          const isDone = completedSentences.includes(item.id);
          return (
            <View
              key={item.id}
              style={[
                styles.sentenceItem,
                { backgroundColor: sentenceColors[index % sentenceColors.length] },
              ]}
            >

              <Text style={styles.sentenceNumber}>{index + 1}.</Text>
              <Text style={styles.sentenceText}>{item.emoji} {item.text}</Text>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => openPracticeModal(index)}
                style={styles.sentencePracticeTouch}
              >
                {isDone ? (
                  <View style={styles.completedBadge}>
                    <Icon name="check-circle" size={20} color="#2ECC71" />
                  </View>
                ) : (
                  <View style={styles.practiceItemIcon}>
                    <Icon name="edit" size={16} color="#FFFFFF" />
                  </View>
                )}
              </TouchableOpacity>
            </View>
          );
        })}
      </View>
      <TouchableOpacity
        style={[styles.practiceButton, styles.sentencesButton]}
        onPress={() => openPracticeModal(0)}
        activeOpacity={0.8}
      >
        <Icon name="edit" size={20} color="#FFFFFF" style={styles.buttonIcon} />
        <Text style={styles.practiceButtonText}>Practice Writing Sentences</Text>
      </TouchableOpacity>
    </View>
  );

  const renderGrammar = () => (
    <View style={[styles.topicContainer, styles.grammarContainer]}>
      <Text style={styles.topicTitle}>📚 Grammar Practice</Text>
      <View style={styles.progressBar}>
        <View style={[styles.progressFill, { width: `${((currentQuestion + 1) / grammarQuestions.length) * 100}%` }]} />
      </View>
      <View style={styles.scoreDisplay}>
        <Text style={styles.scoreText}>⭐ Score: {score}</Text>
      </View>
      <View style={styles.questionCardHeaderRow}>
        <Text style={styles.questionText}>{grammarQuestions[currentQuestion].question}</Text>

      </View>
      <View style={styles.optionsContainer}>
        {grammarQuestions[currentQuestion].options.map((option, index) => (
          <AnimatedPressable scaleTo={0.96}
            key={index}
            style={[
              styles.optionButton,
              { backgroundColor: optionColors[index % optionColors.length] },
              showAnswer && index === grammarQuestions[currentQuestion].correct && styles.correctOption,
              showAnswer && userAnswer === index && index !== grammarQuestions[currentQuestion].correct && styles.wrongOption,
            ]}
            onPress={() => handleAnswer(index)}
            disabled={showAnswer}
          >
            <Text style={styles.optionText}>{option}</Text>
          </AnimatedPressable>
        ))}
      </View>
      {showAnswer && (
        <View style={styles.feedbackContainer}>
          <Text style={styles.feedbackText}>
            {userAnswer === grammarQuestions[currentQuestion].correct 
              ? '✅ Correct! Well done!' : '❌ Try again!'}
          </Text>
        </View>
      )}
      {currentQuestion === grammarQuestions.length - 1 && showAnswer && (
        <TouchableOpacity
          style={styles.restartQuizButton}
          onPress={() => {
            setCurrentQuestion(0);
            setScore(0);
            setShowAnswer(false);
            setUserAnswer(null);
          }}
          activeOpacity={0.8}
        >
          <Icon name="replay" size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
          <Text style={styles.restartQuizButtonText}>Play Again / Restart Quiz 🔄</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  const currentSentence = sentenceData[currentSentenceIndex] || sentenceData[0];
  const isCurrentDone = completedSentences.includes(currentSentence.id);

  const renderPracticeModal = () => (
    <Modal
      visible={practiceModalVisible}
      animationType="slide"
      transparent={false}
      onRequestClose={closePracticeModal}
    >
      <View style={styles.modalContainer}>
        <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={true} />

        {/* Modal Header */}
        <View style={[styles.modalHeader, { paddingTop: Math.max(statusBarHeight, 16) }]}>
          <TouchableOpacity
            style={styles.modalBackButton}
            onPress={closePracticeModal}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Icon name="arrow-back" size={26} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={styles.modalHeaderTitleBox}>
            <Text style={styles.modalHeaderTitle}>Practice Writing Sentences</Text>
            <Text style={styles.modalHeaderSubtitle}>
              Sentence {currentSentenceIndex + 1} of {sentenceData.length}
            </Text>
          </View>
          <View style={styles.modalHeaderSpacer} />
        </View>

        {/* Progress bar */}
        <View style={styles.modalProgressBar}>
          <View
            style={[
              styles.modalProgressFill,
              { width: `${((currentSentenceIndex + 1) / sentenceData.length) * 100}%` },
            ]}
          />
        </View>

        <ScrollView
          style={styles.modalScroll}
          contentContainerStyle={styles.modalScrollContent}
          keyboardShouldPersistTaps="handled"
        >
        <SubjectProgressBanner classKey="class1" subjectKey="english" subjectName="English" />
          {/* Target Sentence Card */}
          <View style={styles.targetCard}>
            <View style={styles.targetHeaderRow}>
              <Text style={styles.targetEmoji}>{currentSentence.emoji}</Text>
              <View style={styles.targetTextContainer}>
                <Text style={styles.targetLabel}>Sentence to Write:</Text>
                <Text style={styles.targetSentence}>{currentSentence.text}</Text>
              </View>
            </View>

            {isCurrentDone && (
              <View style={styles.donePill}>
                <Icon name="check-circle" size={16} color="#2ECC71" />
                <Text style={styles.donePillText}>Completed! ⭐</Text>
              </View>
            )}
          </View>

          {/* Notebook Guidelines Box */}
          <View style={styles.notebookCard}>
            <View style={styles.notebookHeader}>
              <Icon name="create" size={18} color="#6C48DF" />
              <Text style={styles.notebookHeaderTitle}>Write Here (with capital & full stop):</Text>
              {typedSentence.length > 0 && (
                <TouchableOpacity onPress={handleClearTyped} style={styles.clearTouch}>
                  <Icon name="backspace" size={16} color="#E74C3C" />
                  <Text style={styles.clearTouchText}>Clear</Text>
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.notebookLinesWrapper}>
              <View style={styles.guideLineRed} />
              <View style={styles.guideLineBlueDashed} />
              <View style={styles.guideLineBlue} />
              <View style={styles.guideLineRed} />

              <TextInput
                style={styles.notebookInput}
                placeholder={`Type "${currentSentence.text}"...`}
                placeholderTextColor="#A0AEC0"
                value={typedSentence}
                onChangeText={(text) => {
                  setTypedSentence(text);
                  setFeedback(null);
                }}
                autoCapitalize="sentences"
                multiline
                textAlignVertical="center"
              />
            </View>
          </View>

          {/* Quick Word Tap Chips */}
          <View style={styles.wordBankContainer}>
            <Text style={styles.wordBankTitle}>💡 Or tap words to build the sentence:</Text>
            <View style={styles.wordBankList}>
              {currentSentence.words.map((word, wIdx) => (
                <TouchableOpacity
                  key={`${word}-${wIdx}`}
                  style={styles.wordChip}
                  onPress={() => handleWordTap(word)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.wordChipText}>{word}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Feedback banner */}
          {feedback && (
            <View
              style={[
                styles.feedbackBox,
                feedback.type === 'success' ? styles.feedbackSuccess : styles.feedbackError,
              ]}
            >
              <Text
                style={[
                  styles.feedbackBoxText,
                  feedback.type === 'success' ? styles.feedbackSuccessText : styles.feedbackErrorText,
                ]}
              >
                {feedback.message}
              </Text>
            </View>
          )}

          {/* Action Buttons */}
          <View style={styles.modalActionRow}>
            <TouchableOpacity
              style={styles.checkButton}
              onPress={handleCheckSentence}
              activeOpacity={0.8}
            >
              <Icon name="done-all" size={20} color="#FFFFFF" style={styles.btnIcon} />
              <Text style={styles.checkButtonText}>Check Sentence</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.nextSentenceButton}
              onPress={handleNextInModal}
              activeOpacity={0.8}
            >
              <Text style={styles.nextSentenceButtonText}>
                {currentSentenceIndex < sentenceData.length - 1 ? 'Next' : 'Finish'}
              </Text>
              <Icon
                name={currentSentenceIndex < sentenceData.length - 1 ? 'arrow-forward' : 'check'}
                size={20}
                color="#FFFFFF"
                style={styles.btnIconRight}
              />
            </TouchableOpacity>
          </View>

          {/* Sentence Quick-Select Selector */}
          <View style={styles.quickSelectorBox}>
            <Text style={styles.quickSelectorTitle}>
              All Sentences ({completedSentences.length}/{sentenceData.length} Done):
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.quickSelectorList}>
              {sentenceData.map((item, idx) => {
                const isActive = idx === currentSentenceIndex;
                const isItemDone = completedSentences.includes(item.id);
                return (
                  <TouchableOpacity
                    key={item.id}
                    onPress={() => goToSentence(idx)}
                    style={[
                      styles.quickPill,
                      isActive && styles.quickPillActive,
                      isItemDone && styles.quickPillDone,
                    ]}
                  >
                    <Text
                      style={[
                        styles.quickPillText,
                        isActive && styles.quickPillTextActive,
                        isItemDone && styles.quickPillTextDone,
                      ]}
                    >
                      {item.emoji} {idx + 1}
                    </Text>
                  </TouchableOpacity>
                );
              })}
          <MascotFooterBanner
            prefix="Learn "
            keyword="English"
            subtitle="with Joy!"
            rightEmoji="📚"
            style={{ marginTop: 16, marginBottom: 8 }}
          />
            </ScrollView>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );

  const currentTopicConfig = topics.find((t) => t.id === selectedTopic);
  const currentTopicIndex = topics.findIndex((t) => t.id === selectedTopic);

  // ==============================================================
  // PAGE 1: MAIN HEADINGS OVERVIEW PAGE (when no topic is open)
  // ==============================================================
  if (!selectedTopic) {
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
          title={"Playful English"}
          subtitle={"Alphabet, Words, Sentences & Grammar!"}
          levelLabel="CLASS 1"
          onBack={() => {
                Vibration.vibrate(10);
                navigation.goBack();
              }}
          rightActions={<SubjectHeaderDoneButton classKey="class1" subjectKey="english" subjectName="Class 1 English" />}
          stats={[
            { icon: '', label: '📚 Grammar & Words' },
            { icon: '', label: '✨ Reading Fun' },
            { icon: '⭐', label: 'Class 1' },
          ]}
        />

        <ScrollView
          style={styles.container}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max(bottomInset + 20, 40) }]}
          showsVerticalScrollIndicator={false}
        >
          <SubjectProgressBanner classKey="class1" subjectKey="english" subjectName="English" />

          {/* Section Heading Banner */}
          <FadeSlideIn offsetY={10} duration={260}>
          <View style={styles.menuIntroBanner}>
            <Text style={styles.menuIntroEmoji}>📖✨</Text>
            <View style={styles.menuIntroTextWrap}>
              <Text style={styles.menuIntroTitle}>English Learning Chapters</Text>
              <Text style={styles.menuIntroSubtitle}>
                Tap any heading below to open its dedicated learning page:
              </Text>
            </View>
          </View>
          </FadeSlideIn>

          {/* 4 Interactive Main Headings Cards */}
          <View style={styles.headingsCardList}>
            {topics.map((topic, index) => {
              const isLocked = isTopicLocked(index, topic.id);
              const isCompleted = completedTopics.includes(String(topic.id));
              return (
                <FadeSlideIn key={topic.id} delay={index * 45} offsetY={12}><AnimatedPressable scaleTo={0.97}
                  activeOpacity={0.88}
                  onPress={() => {
                    if (isLocked) {
                      const prevTopic = index > 0 ? topics[index - 1] : null;
                      classProgressService.showLockedTopicAlert(
                        topic.name,
                        prevTopic?.name || 'Previous Topic'
                      );
                      return;
                    }
                    Vibration.vibrate(10);
                    setSelectedTopic(topic.id);
                    setCurrentQuestion(0);
                    setScore(0);
                    setShowAnswer(false);
                  }}
                  style={[
                    styles.mainHeadingCard,
                    { borderLeftColor: topic.color },
                    isLocked && styles.mainHeadingCardLocked,
                    isCompleted && styles.mainHeadingCardCompleted,
                  ]}
                >
                  <View style={styles.headingCardTop}>
                    <View style={[styles.headingIconCircle, { backgroundColor: isLocked ? '#E2E8F0' : `${topic.color}18` }]}>
                      <Text style={styles.headingEmoji}>{isLocked ? '🔒' : topic.emoji}</Text>
                    </View>
                    <View style={styles.headingTitleCol}>
                      <View style={styles.headingBadgeRow}>
                        <View style={[styles.chapterPill, { backgroundColor: isLocked ? '#E2E8F0' : `${topic.color}20` }]}>
                          <Text style={[styles.chapterPillText, { color: isLocked ? '#64748B' : topic.color }]}>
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
                        {topic.name} ({topic.hindiName})
                      </Text>
                      <Text style={styles.headingDescText}>{topic.description}</Text>
                    </View>
                  </View>

                  {/* Interactive Mini-Preview Widgets on the Card */}
                  {topic.id === 'alphabet' && (
                    <View style={styles.cardInteractivePreviewStrip}>
                      <Text style={styles.previewStripTitle}>🔤 Tap Letter to Hear:</Text>
                      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
                        {alphabetData.slice(0, 7).map((item) => (
                          <TouchableOpacity
                            key={item.letter}
                            style={styles.miniLetterPill}
                            onPress={() => {
                              Vibration.vibrate(8);
                            }}
                          >
                            <Text style={styles.miniLetterPillText}>{item.letter} {item.emoji}</Text>
                          </TouchableOpacity>
                        ))}
                      </ScrollView>
                    </View>
                  )}

                  {topic.id === 'words' && (
                    <View style={styles.cardInteractivePreviewStrip}>
                      <Text style={styles.previewStripTitle}>📝 Tap Word to Pronounce:</Text>
                      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
                        {wordData.slice(0, 5).map((item) => (
                          <TouchableOpacity
                            key={item.word}
                            style={styles.miniWordPill}
                            onPress={() => {
                              Vibration.vibrate(8);
                            }}
                          >
                            <Text style={styles.miniWordPillText}>{item.emoji} {item.word}</Text>
                          </TouchableOpacity>
                        ))}
                      </ScrollView>
                    </View>
                  )}

                  {topic.id === 'sentences' && (
                    <View style={styles.cardInteractivePreviewStrip}>
                      <Text style={styles.previewStripTitle}>💬 Listen to Sentence:</Text>
                      <View style={styles.miniSentencePill}>
                        <Text style={styles.miniSentencePillText}>"{sentenceData[0].text}"</Text>
                      </View>
                    </View>
                  )}

                  {topic.id === 'grammar' && (
                    <View style={styles.cardInteractivePreviewStrip}>
                      <Text style={styles.previewStripTitle}>🧠 Mini Challenge: Tap the Verb (Action Word):</Text>
                      <View style={{ flexDirection: 'row', gap: 8, marginTop: 2 }}>
                        <TouchableOpacity
                          style={[styles.miniChallengeBtn, grammarTeaserSolved && styles.miniChallengeBtnSuccess]}
                          onPress={() => {
                            setGrammarTeaserSolved(true);
                          }}
                        >
                          <Text style={[styles.miniChallengeBtnText, grammarTeaserSolved && { color: '#15803D' }]}>
                            💃 Dance {grammarTeaserSolved ? '⭐ Correct!' : ''}
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.miniChallengeBtn}
                          onPress={() => {
                            // Sound silenced per user request
                          }}
                        >
                          <Text style={styles.miniChallengeBtnText}>🪑 Table</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  )}

                  <View style={styles.headingCardFooter}>
                    <View style={styles.headingHighlightRow}>
                      <Text style={styles.headingHighlightText}>⭐ {topic.highlight}</Text>
                    </View>
                    <View style={[
                      styles.openPageBtn,
                      { backgroundColor: isLocked ? '#94A3B8' : (isCompleted ? '#10B981' : topic.color) }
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
        </ScrollView>
      </View>
    );
  }

  // ==============================================================
  // PAGE 2: DEDICATED TOPIC DETAIL PAGE (when a heading is clicked)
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
          title={currentTopicConfig?.pageTitle || currentTopicConfig?.name}
          subtitle={currentTopicConfig?.pageSubtitle || 'Step-by-step learning'}
          levelLabel="CLASS 1"
          onBack={() => {
              Vibration.vibrate(8);
              setSelectedTopic(null);
            }}
          rightActions={<SubjectHeaderDoneButton classKey="class1" subjectKey="english" subjectName="Class 1 English" />}
          stats={[
            { icon: '', label: '📚 Grammar & Words' },
            { icon: '', label: '✨ Reading Fun' },
            { icon: '⭐', label: 'Class 1' },
          ]}
        />

      <ScrollView
        style={styles.container}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max(bottomInset + 20, 40) }]}
        keyboardShouldPersistTaps="always"
        keyboardDismissMode="none"
        showsVerticalScrollIndicator={false}
      >
        {/* Navigation Breadcrumb inside Topic Page */}
        <View style={styles.topicBreadcrumbBar}>
          <TouchableOpacity
            style={styles.backToMenuPill}
            onPress={() => {
              Vibration.vibrate(8);
              setSelectedTopic(null);
            }}
          >
            <Icon name="arrow-back" size={15} color="#FF3366" style={{ marginRight: 4 }} />
            <Text style={styles.backToMenuPillText}>All Headings</Text>
          </TouchableOpacity>
          <View style={styles.topicStepChip}>
            <Text style={styles.topicStepChipText}>
              Heading {currentTopicIndex + 1} of {topics.length} • {completedTopics.includes(String(selectedTopic)) ? '✅ Completed' : 'In Progress'}
            </Text>
          </View>
        </View>

        {selectedTopic === 'alphabet' && renderAlphabet()}
        {selectedTopic === 'words' && renderWords()}
        {selectedTopic === 'sentences' && renderSentences()}
        {selectedTopic === 'grammar' && renderGrammar()}

        {selectedTopic && (
          <TopicUnlockBar
            classKey="class1"
            subjectKey="english"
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
            accentColor={topics.find((t) => t.id === selectedTopic)?.color || '#FF69B4'}
            canUnlock={
              completedTopics.includes(String(selectedTopic)) ||
              (selectedTopic === 'alphabet' ? (practiceWord.length > 0 || (savedWords && savedWords.length > 0)) :
               selectedTopic === 'words' ? (savedWords && savedWords.length >= 2) :
               selectedTopic === 'sentences' ? (completedSentences && completedSentences.length >= 3) :
               selectedTopic === 'grammar' ? (currentQuestion >= 3) : true)
            }
            contentProgress={
              selectedTopic === 'words'
                ? { completed: Math.min(2, savedWords.length), total: 2, label: 'Words Practiced' }
                : selectedTopic === 'sentences'
                ? { completed: Math.min(3, completedSentences.length), total: 3, label: 'Sentences Solved' }
                : selectedTopic === 'grammar'
                ? { completed: Math.min(grammarQuestions.length, currentQuestion + 1), total: grammarQuestions.length, label: 'Questions Solved' }
                : null
            }
            lockReason={
              selectedTopic === 'words'
                ? 'Please practice and save at least 2 words above before unlocking Sentences!'
                : selectedTopic === 'sentences'
                ? 'Please practice and solve at least 3 sentences in the practice modal before unlocking Grammar!'
                : selectedTopic === 'grammar'
                ? `Please answer grammar questions (${currentQuestion + 1}/${grammarQuestions.length} completed) to finish English!`
                : 'Please complete the learning activity above to unlock next topic!'
            }
            onComplete={(res, nextId) => {
              if (res?.completedTopics) {
                setCompletedTopics(res.completedTopics);
              } else {
                setCompletedTopics((prev) => (prev.includes(String(selectedTopic)) ? prev : [...prev, String(selectedTopic)]));
              }
              if (nextId) {
                setSelectedTopic(nextId);
              }
            }}
          />
        )}
      </ScrollView>
      {renderPracticeModal()}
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
    color: '#FF3366',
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
    color: '#FFF0F5',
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
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 6,
  },
  topicCard: {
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
  selectedTopic: {
    backgroundColor: '#FFFFFF',
    elevation: 5,
    shadowOpacity: 0.12,
    shadowRadius: 6,
    transform: [{ scale: 1.02 }],
  },
  topicIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  topicName: {
    color: '#334155',
    fontSize: moderateScale(16.5),
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: 0.2,
  },
  selectedTopicName: {
    fontWeight: '900',
  },
  topicContainer: {
    marginHorizontal: 16,
    marginTop: 6,
    marginBottom: 20,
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
  alphabetContainer: {
    backgroundColor: '#FFF0F5',
    borderColor: '#FF69B4',
  },
  alphabetLetterBox: {
    borderColor: '#FFFFFF',
    borderWidth: 1,
  },
  alphabetInput: {
    borderColor: '#FF69B4',
    backgroundColor: '#FFE5EC',
  },
  wordsContainer: {
    backgroundColor: '#E5F6FD',
    borderColor: '#4ECDC4',
  },
  wordsWordCard: {
    borderColor: '#FFFFFF',
    borderWidth: 1,
  },
  sentencesContainer: {
    backgroundColor: '#E3F2FD',
    borderColor: '#45B7D1',
  },
  sentencesSentenceCard: {
    backgroundColor: 'transparent',
    borderColor: '#45B7D1',
  },
  sentencesButton: {
    backgroundColor: '#45B7D1',
  },
  grammarContainer: {
    backgroundColor: '#EDE7F6',
    borderColor: '#A29BFE',
  },
  topicTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#2D3436',
    marginBottom: 15,
    textAlign: 'center',
  },
  alphabetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginBottom: 15,
  },
  letterBox: {
    width: 35,
    height: 35,
    borderRadius: 8,
    margin: 3,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  letterText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  inputContainerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 4,
  },
  backspaceIconBtn: {
    marginLeft: 10,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FFE4EC',
    justifyContent: 'center',
    alignItems: 'center',
  },
  practiceBtnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    gap: 10,
  },
  clearWordBtn: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  clearWordBtnText: {
    color: '#64748B',
    fontSize: moderateScale(13),
    fontWeight: '700',
  },
  savedFeedbackBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    borderColor: '#A7F3D0',
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    marginTop: 8,
    gap: 6,
  },
  savedFeedbackBadgeText: {
    color: '#047857',
    fontSize: moderateScale(13),
    fontWeight: '700',
  },
  practiceSection: {
    marginTop: 10,
    alignItems: 'center',
  },
  practiceTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3436',
    marginBottom: 10,
  },
  practiceInput: {
    width: 200,
    height: 60,
    borderWidth: 2,
    borderRadius: 10,
    fontSize: 20,
    color: '#2D3436',
    paddingHorizontal: 10,
  },
  nextButton: {
    marginTop: 12,
    backgroundColor: '#FF69B4',
    paddingVertical: 10,
    paddingHorizontal: 40,
    borderRadius: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  nextButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  savedWordsContainer: {
    marginTop: 20,
    width: '100%',
    alignItems: 'center',
  },
  savedWordsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3436',
    marginBottom: 10,
  },
  savedWordsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  savedWordText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  wordCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 10,
    marginBottom: 8,
    borderWidth: 1,
  },
  wordEmoji: {
    fontSize: 30,
    marginRight: 15,
  },
  wordInfo: {
    flex: 1,
  },
  wordText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  wordMeaning: {
    fontSize: 14,
    color: '#FFFFFF',
    opacity: 0.9,
  },
  sentenceCard: {
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
  },
  sentenceItem: {
    flexDirection: 'row',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginBottom: 6,
    alignItems: 'center',
  },
  sentenceNumber: {
    fontSize: 16,
    color: '#FFFFFF',
    marginRight: 10,
    width: 25,
    fontWeight: 'bold',
  },
  sentenceText: {
    fontSize: 16,
    color: '#FFFFFF',
    flex: 1,
    fontWeight: '500',
  },
  practiceButton: {
    padding: 15,
    borderRadius: 10,
    marginTop: 15,
    alignItems: 'center',
  },
  practiceButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  progressBar: {
    height: 6,
    backgroundColor: '#E0E0E0',
    borderRadius: 3,
    marginBottom: 15,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#A29BFE',
    borderRadius: 3,
  },
  scoreDisplay: {
    alignItems: 'center',
    marginBottom: 15,
  },
  scoreText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#A29BFE',
  },
  questionText: {
    fontSize: 18,
    color: '#2D3436',
    marginBottom: 20,
    textAlign: 'center',
  },
  optionsContainer: {
    marginBottom: 15,
  },
  optionButton: {
    padding: 12,
    borderRadius: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  correctOption: {
    backgroundColor: '#4ECDC4',
    borderColor: '#4ECDC4',
  },
  wrongOption: {
    backgroundColor: '#FF6B6B',
    borderColor: '#FF6B6B',
  },
  optionText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  feedbackContainer: {
    alignItems: 'center',
    marginTop: 10,
  },
  feedbackText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4ECDC4',
  },
  welcomeContainer: {
    marginHorizontal: 16,
    marginTop: 10,
    marginBottom: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
  },
  welcomeEmoji: {
    fontSize: 50,
    marginBottom: 10,
  },
  welcomeText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1E293B',
  },
  welcomeSubtext: {
    fontSize: 16,
    color: '#64748B',
    marginTop: 5,
  },
  rootContainer: {
    flex: 1,
    backgroundColor: '#ECE4FF',
  },
  completedBadge: {
    marginLeft: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  practiceItemIcon: {
    marginLeft: 6,
    padding: 3,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
  },
  buttonIcon: {
    marginRight: 8,
  },
  btnIcon: {
    marginRight: 6,
  },
  btnIconRight: {
    marginLeft: 6,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#F4F7FD',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#45B7D1',
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
  modalBackButton: {
    padding: 6,
  },
  modalHeaderTitleBox: {
    flex: 1,
    alignItems: 'center',
  },
  modalHeaderTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  modalHeaderSubtitle: {
    fontSize: 13,
    color: '#E0F7FA',
    marginTop: 2,
  },
  modalHeaderSpacer: {
    width: 38,
  },
  modalProgressBar: {
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    width: '100%',
  },
  modalProgressFill: {
    height: '100%',
    backgroundColor: '#2ECC71',
  },
  modalScroll: {
    flex: 1,
  },
  modalScrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  targetCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  targetHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  targetEmoji: {
    fontSize: 32,
    marginRight: 12,
  },
  targetTextContainer: {
    flex: 1,
  },
  targetLabel: {
    fontSize: 12,
    color: '#636E72',
    textTransform: 'uppercase',
    fontWeight: '600',
    marginBottom: 2,
  },
  targetSentence: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2D3436',
  },
  donePill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#E8F8F5',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
    marginTop: 10,
  },
  donePillText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#2ECC71',
    marginLeft: 6,
  },
  notebookCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  notebookHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  notebookHeaderTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2D3436',
    flex: 1,
    marginLeft: 6,
  },
  clearTouch: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: '#FDEDEC',
  },
  clearTouchText: {
    fontSize: 12,
    color: '#E74C3C',
    fontWeight: '600',
    marginLeft: 4,
  },
  notebookLinesWrapper: {
    backgroundColor: '#FFFDE7',
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
    paddingHorizontal: 12,
    paddingVertical: 8,
    position: 'relative',
    minHeight: 80,
    justifyContent: 'center',
  },
  guideLineBlueDashed: {
    position: 'absolute',
    left: 8,
    right: 8,
    height: 1,
    backgroundColor: 'rgba(52, 152, 219, 0.25)',
  },
  guideLineBlue: {
    position: 'absolute',
    left: 8,
    right: 8,
    height: 1,
    backgroundColor: 'rgba(52, 152, 219, 0.35)',
  },
  notebookInput: {
    fontSize: 18,
    color: '#2D3436',
    fontWeight: '500',
    lineHeight: 26,
    paddingVertical: 6,
  },
  wordBankContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  wordBankTitle: {
    fontSize: 13,
    color: '#334155',
    fontWeight: '700',
    marginBottom: 10,
  },
  wordBankList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  wordChip: {
    backgroundColor: '#45B7D1',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    marginRight: 8,
    marginBottom: 8,
  },
  wordChipText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  feedbackBox: {
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    alignItems: 'center',
  },
  feedbackSuccess: {
    backgroundColor: '#D4EFDF',
    borderWidth: 1,
    borderColor: '#2ECC71',
  },
  feedbackError: {
    backgroundColor: '#FADBD8',
    borderWidth: 1,
    borderColor: '#E74C3C',
  },
  feedbackBoxText: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  feedbackSuccessText: {
    color: '#196F3D',
  },
  feedbackErrorText: {
    color: '#922B21',
  },
  modalActionRow: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  checkButton: {
    flex: 1,
    backgroundColor: '#2ECC71',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    elevation: 2,
    marginRight: 10,
  },
  checkButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  nextSentenceButton: {
    flex: 1,
    backgroundColor: '#6C48DF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    elevation: 2,
  },
  nextSentenceButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  quickSelectorBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  quickSelectorTitle: {
    fontSize: 13,
    color: '#334155',
    fontWeight: '700',
    marginBottom: 8,
  },
  quickSelectorList: {
    flexDirection: 'row',
    paddingVertical: 4,
  },
  quickPill: {
    backgroundColor: '#F1F5F9',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  quickPillActive: {
    backgroundColor: '#45B7D1',
    borderColor: '#45B7D1',
  },
  quickPillDone: {
    borderColor: '#2ECC71',
    backgroundColor: '#E8F8F5',
  },
  quickPillText: {
    color: '#64748B',
    fontSize: 13,
    fontWeight: '600',
  },
  quickPillTextActive: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  quickPillTextDone: {
    color: '#2ECC71',
  },
  restartQuizButton: {
    marginTop: 16,
    backgroundColor: '#6C48DF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 14,
    elevation: 3,
    shadowColor: '#6C48DF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  restartQuizButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  headingsMenuContainer: {
    paddingHorizontal: 16,
    paddingTop: 12,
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
  topicBreadcrumbBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    marginBottom: 8,
  },
  backToMenuPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFE4EC',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  backToMenuPillText: {
    fontSize: moderateScale(11),
    fontWeight: '800',
    color: '#FF3366',
  },
  topicStepChip: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  topicStepChipText: {
    fontSize: moderateScale(11),
    fontWeight: '700',
    color: '#475569',
  },
  alphabetSpotlightCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF0F5',
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1.5,
    borderColor: '#FFB3C6',
  },
  spotlightEmojiCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  spotlightEmoji: {
    fontSize: moderateScale(24),
  },
  spotlightTextCol: {
    flex: 1,
  },
  spotlightLetterTitle: {
    fontSize: moderateScale(15),
    fontWeight: '800',
    color: '#1E293B',
  },
  spotlightPhonicsSubtitle: {
    fontSize: moderateScale(12),
    color: '#FF3366',
    fontWeight: '700',
    marginTop: 1,
  },
  spotlightListenBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF3366',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 4,
  },
  spotlightListenBtnText: {
    fontSize: moderateScale(11),
    fontWeight: '800',
    color: '#FFFFFF',
  },
  caseToggleRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 12,
  },
  caseToggleBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  caseToggleBtnActive: {
    backgroundColor: '#FF3366',
    borderColor: '#FF3366',
  },
  caseToggleBtnText: {
    fontSize: moderateScale(11.5),
    fontWeight: '700',
    color: '#64748B',
  },
  caseToggleBtnTextActive: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  letterEmojiSub: {
    fontSize: moderateScale(12),
    marginTop: 2,
  },
  presetWordRow: {
    marginTop: 12,
    marginBottom: 8,
  },
  presetWordLabel: {
    fontSize: moderateScale(12),
    fontWeight: '800',
    color: '#475569',
    marginBottom: 6,
  },
  presetWordChip: {
    backgroundColor: '#FFF0F5',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FFB3C6',
  },
  presetWordChipText: {
    fontSize: moderateScale(12),
    fontWeight: '800',
    color: '#FF3366',
  },
  interactiveInstructionBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#86EFAC',
    marginBottom: 12,
    gap: 8,
  },
  interactiveInstructionEmoji: {
    fontSize: moderateScale(18),
  },
  interactiveInstructionText: {
    flex: 1,
    fontSize: moderateScale(11.5),
    color: '#15803D',
    fontWeight: '700',
    lineHeight: 16,
  },
  listenPillSmall: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    gap: 3,
  },
  listenPillSmallText: {
    fontSize: moderateScale(10),
    fontWeight: '800',
    color: '#FFFFFF',
  },
  sentenceSpeakerBtn: {
    padding: 6,
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: 14,
    marginRight: 8,
  },
  sentencePracticeTouch: {
    marginLeft: 6,
  },
  questionCardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  questionSpeakerBtn: {
    padding: 6,
    backgroundColor: '#EDE9FE',
    borderRadius: 14,
    marginLeft: 8,
  },
  cardInteractivePreviewStrip: {
    marginTop: 10,
    padding: 10,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  previewStripTitle: {
    fontSize: moderateScale(11),
    fontWeight: '800',
    color: '#475569',
    marginBottom: 6,
  },
  miniLetterPill: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FFB3C6',
  },
  miniLetterPillText: {
    fontSize: moderateScale(11),
    fontWeight: '800',
    color: '#FF3366',
  },
  miniWordPill: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#86EFAC',
  },
  miniWordPillText: {
    fontSize: moderateScale(11),
    fontWeight: '700',
    color: '#059669',
  },
  miniSentencePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#BAE6FD',
  },
  miniSentencePillText: {
    fontSize: moderateScale(11),
    fontWeight: '700',
    color: '#0284C7',
  },
  miniChallengeBtn: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#C4B5FD',
  },
  miniChallengeBtnSuccess: {
    backgroundColor: '#DCFCE7',
    borderColor: '#86EFAC',
  },
  miniChallengeBtnText: {
    fontSize: moderateScale(11),
    fontWeight: '800',
    color: '#7C3AED',
  },
  wordSpotlightCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#C7D2FE',
    elevation: 3,
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
  },
  wordSpotlightEmojiWrap: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  wordSpotlightEmoji: {
    fontSize: 32,
  },
  wordSpotlightBody: {
    flex: 1,
  },
  wordSpotlightBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  wordSpotlightBadge: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#4F46E5',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  wordSpotlightAudioBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4F46E5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
    gap: 4,
  },
  wordSpotlightAudioText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  wordSpotlightTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1E1B4B',
  },
  wordSpotlightMeaning: {
    fontSize: 12.5,
    color: '#475569',
    marginTop: 2,
    lineHeight: 17,
  },
  wordCardActive: {
    borderWidth: 2,
    borderColor: '#4F46E5',
    transform: [{ scale: 1.01 }],
  },
  listenPillSmallActive: {
    backgroundColor: '#4338CA',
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

export default Class1EnglishScreen;