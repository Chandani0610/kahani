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
  TextInput,
  Animated,
  Vibration,
  StatusBar,
  Alert,
  BackHandler,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import SoundHelper from '../../../../utils/SoundHelper';
import { useScreenInsets } from '../../../../hooks/useScreenInsets';
import { moderateScale } from '../../../../utils/responsive';


const Class3EnglishScreen = ({ navigation, route }) => {
  const { statusBarHeight, bottom: bottomInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const [selectedTopic, setSelectedTopic] = useState(route?.params?.topicId || null);
  const [completedTopics, setCompletedTopics] = useState([]);
  const [score, setScore] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [userAnswer, setUserAnswer] = useState('');
  const [writingPrompt, setWritingPrompt] = useState('');
  const [expandedItem, setExpandedItem] = useState(null);
  
  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const bounceAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
  }, []);

  // Load completed topics on mount
  useEffect(() => {
    let isMounted = true;
    classProgressService.getCompletedTopics('class3', 'english').then((topics) => {
      if (isMounted && Array.isArray(topics)) {
        setCompletedTopics(topics);
      }
    });
    return () => { isMounted = false; };
  }, []);


  const topics = [
    { id: 'grammar', name: 'Grammar', icon: 'g-translate', emoji: '📚', color: '#FF3366' },
    { id: 'prefixes', name: 'Prefix & Suffix', icon: 'extension', emoji: '🧩', color: '#6366F1' },
    { id: 'contractions', name: 'Contractions', icon: 'compress', emoji: '✂️', color: '#EC4899' },
    { id: 'vocabulary', name: 'Vocabulary', icon: 'text-fields', emoji: '📝', color: '#0EA5E9' },
    { id: 'reading', name: 'Reading', icon: 'menu-book', emoji: '📖', color: '#8B5CF6' },
    { id: 'writing', name: 'Writing', icon: 'edit', emoji: '✍️', color: '#10B981' },
    { id: 'literature', name: 'Literature', icon: 'auto-stories', emoji: '📚', color: '#F59E0B' },
  ];

  const grammarTopics = [
    {
      title: 'Nouns & Pronouns',
      definition: 'Nouns name people, places, things. Pronouns replace nouns.',
      examples: ['Nouns: boy, city, table', 'Pronouns: he, she, it, they'],
      funFact: 'Nouns are the most common words in English!'
    },
    {
      title: 'Verbs & Tenses',
      definition: 'Verbs show action. Tenses show time of action.',
      examples: ['Present: play', 'Past: played', 'Future: will play'],
      funFact: 'There are 12 different tenses in English!'
    },
    {
      title: 'Adjectives & Adverbs',
      definition: 'Adjectives describe nouns. Adverbs describe verbs.',
      examples: ['Adjective: beautiful', 'Adverb: slowly'],
      funFact: 'Adjectives make writing more interesting!'
    },
    {
      title: 'Prepositions & Conjunctions',
      definition: 'Prepositions show position. Conjunctions connect words.',
      examples: ['Preposition: in, on, at', 'Conjunction: and, but, or'],
      funFact: 'Prepositions tell us where things are!'
    },
    {
      title: 'Degrees of Comparison',
      definition: 'Positive describes one thing; Comparative compares two (-er); Superlative compares three or more (-est).',
      examples: ['Tall -> Taller -> Tallest', 'Sweet -> Sweeter -> Sweetest', 'Fast -> Faster -> Fastest'],
      funFact: 'Some adjectives change completely: Good -> Better -> Best!'
    },
    {
      title: 'Articles (A, An, The)',
      definition: 'Use "A" before consonant sounds, "An" before vowel sounds (a, e, i, o, u), and "The" for specific things.',
      examples: ['A book, a mango', 'An apple, an elephant', 'The sun, the moon, the Ganga river'],
      funFact: 'We say "an umbrella" but "a uniform" because of the starting sound!'
    },
  ];

  // Grade 3 Prefixes & Suffixes
  const prefixSuffixData = [
    {
      type: 'Prefix (उपसर्ग)',
      symbol: 'un- (Not / Opposite)',
      examples: ['un + happy = unhappy (not happy)', 'un + kind = unkind (not kind)', 'un + lock = unlock (open lock)'],
      meaning: 'Turns a word into its opposite!',
      color: '#6366F1'
    },
    {
      type: 'Prefix (उपसर्ग)',
      symbol: 're- (Again / Back)',
      examples: ['re + write = rewrite (write again)', 're + play = replay (play again)', 're + build = rebuild (build again)'],
      meaning: 'Doing the action once more!',
      color: '#0EA5E9'
    },
    {
      type: 'Prefix (उपसर्ग)',
      symbol: 'dis- (Not / Opposite)',
      examples: ['dis + agree = disagree (not agreeing)', 'dis + appear = disappear (vanish)', 'dis + honest = dishonest (not honest)'],
      meaning: 'Shows reverse or negative state.',
      color: '#F43F5E'
    },
    {
      type: 'Suffix (प्रत्यय)',
      symbol: '-ful (Full of)',
      examples: ['help + ful = helpful (full of help)', 'care + ful = careful (full of care)', 'play + ful = playful (full of play)'],
      meaning: 'Adds the quality of having plenty.',
      color: '#10B981'
    },
    {
      type: 'Suffix (प्रत्यय)',
      symbol: '-less (Without / Lacking)',
      examples: ['care + less = careless (without care)', 'fear + less = fearless (without fear)', 'hope + less = hopeless (without hope)'],
      meaning: 'Means lacking something completely.',
      color: '#F59E0B'
    },
    {
      type: 'Suffix (प्रत्यय)',
      symbol: '-ly (In a certain way)',
      examples: ['quick + ly = quickly (in a fast way)', 'slow + ly = slowly (in a slow way)', 'brave + ly = bravely (in a brave way)'],
      meaning: 'Turns an adjective into an adverb!',
      color: '#8B5CF6'
    },
  ];

  // Grade 3 Contractions
  const contractionData = [
    { full: 'Do not', short: "Don't", example: "Don't touch the hot tea cup! ☕", emoji: '🛑' },
    { full: 'Can not', short: "Can't", example: "Penguins can't fly, but they can swim swiftly! 🐧", emoji: '❄️' },
    { full: 'I am', short: "I'm", example: "I'm excited for the school picnic today! 🎒", emoji: '🌟' },
    { full: 'We are', short: "We're", example: "We're going to the zoo this weekend! 🦁", emoji: '🚌' },
    { full: 'It is', short: "It's", example: "It's raining outside, take an umbrella! 🌧️", emoji: '☔' },
    { full: 'Will not', short: "Won't", example: "I won't forget my homework notebook. 📓", emoji: '✨' },
    { full: 'They are', short: "They're", example: "They're playing joyful football in the park. ⚽", emoji: '🏃' },
    { full: 'You are', short: "You're", example: "You're a brilliant young reader! 📖", emoji: '🥇' },
  ];

  const vocabularyWords = [
    { word: 'Adventure', meaning: 'An exciting and daring experience', sentence: 'We went on an adventure through the pine woods.', funFact: 'Adventure comes from Latin adventura!' },
    { word: 'Courage', meaning: 'Being brave when facing fear or difficulty', sentence: 'She showed great courage by speaking the truth.', funFact: 'Courage means doing the right thing!' },
    { word: 'Knowledge', meaning: 'Information and skills learned through study', sentence: 'Reading good books gives us deep knowledge.', funFact: 'Knowledge grows when shared with friends!' },
    { word: 'Responsibility', meaning: 'Taking duty and care of things', sentence: 'Watering the garden plants is my responsibility.', funFact: 'Responsibility builds trustworthy character!' },
    { word: 'Community', meaning: 'A group of people living together in harmony', sentence: 'Our school community planted twenty neem trees.', funFact: 'Community comes from common + unity!' },
    { word: 'Curious', meaning: 'Eager to learn or know more about things', sentence: 'The curious kitten peered inside the cardboard box.', funFact: 'Curious kids make the best inventors!' },
    { word: 'Generous', meaning: 'Willing to give and share freely with others', sentence: 'Grandma was generous and shared warm cookies with all.', funFact: 'Generosity creates happiness around us!' },
    { word: 'Patient', meaning: 'Able to wait calmly without getting upset', sentence: 'Be patient while waiting for your turn in line.', funFact: 'Patience is a great virtue in games and life!' },
    { word: 'Brilliant', meaning: 'Exceptionally clever, bright or talented', sentence: 'Aryan had a brilliant idea for the science fair.', funFact: 'Brilliant also describes shining diamonds!' },
    { word: 'Fragile', meaning: 'Delicate and easily broken if dropped', sentence: 'Handle the glass vase carefully as it is fragile.', funFact: 'Eggs and bubbles are perfectly fragile!' },
    { word: 'Enormous', meaning: 'Extremely large in size or quantity', sentence: 'An enormous blue whale swam peacefully in the ocean.', funFact: 'Blue whales are the largest creatures ever!' },
    { word: 'Grateful', meaning: 'Feeling thankful for help or kindness received', sentence: 'I am grateful to my teachers for their caring guidance.', funFact: 'Gratitude brings positive feelings!' },
    { word: 'Delight', meaning: 'Great joy, happiness and pleasure', sentence: 'The puppy jumped with pure delight when its human came home.', funFact: 'Delight comes from old French delit!' },
    { word: 'Honest', meaning: 'Telling the truth and not cheating', sentence: 'An honest student always plays fair games.', funFact: 'Honesty builds strong trust between friends!' },
    { word: 'Peculiar', meaning: 'Strange, unusual or distinctive', sentence: 'The chameleon has a peculiar long tongue that snaps bugs.', funFact: 'Chameleons can also look in two directions at once!' },
    { word: 'Journey', meaning: 'Traveling from one place to another', sentence: 'The spaceship began its long journey to the Moon.', funFact: 'Journey originally meant a single day of travel!' },
  ];

  const readingComprehension = {
    title: 'The Wise Owl',
    content: 'In a dense forest lived a wise old owl. All the animals came to her for advice. One day, a little rabbit came crying. "I lost my way home," said the rabbit. The owl asked, "What do you remember about your home?" The rabbit said, "There\'s a big rock and a stream." The owl guided the rabbit using these landmarks. The rabbit found his way home and thanked the wise owl.',
    questions: [
      { q: 'Who lived in the dense forest?', a: 'A wise old owl' },
      { q: 'Why was the rabbit crying?', a: 'He lost his way home' },
      { q: 'What landmarks did the rabbit remember?', a: 'A big rock and a stream' },
    ],
    moral: 'Observing details can help you find your way.',
    funFact: 'Owls can turn their heads 270 degrees!'
  };

  const literatureStories = [
    {
      title: 'The Ugly Duckling',
      summary: 'A duckling is teased for being different but grows into a beautiful swan.',
      message: 'Don\'t judge by appearance.',
      funFact: 'This story was written by Hans Christian Andersen!'
    },
    {
      title: 'The Monkey and the Crocodile',
      summary: 'A monkey outsmarts a crocodile with quick thinking.',
      message: 'Intelligence over strength.',
      funFact: 'This is a famous Indian folktale!'
    },
    {
      title: 'The North Wind and the Sun',
      summary: 'The sun wins over the wind by being gentle.',
      message: 'Kindness is more effective than force.',
      funFact: 'This is one of Aesop\'s famous fables!'
    },
  ];

  const grammarQuestions = [
    {
      question: 'What is a noun?',
      options: ['Action word', 'Naming word', 'Describing word', 'Connecting word'],
      correct: 1,
      explanation: 'A noun is a naming word for people, places, or things.'
    },
    {
      question: 'Which is a pronoun?',
      options: ['Table', 'Run', 'He', 'Beautiful'],
      correct: 2,
      explanation: 'He is a pronoun because it replaces a noun.'
    },
    {
      question: 'What is the past tense of "go"?',
      options: ['Go', 'Going', 'Went', 'Gone'],
      correct: 2,
      explanation: 'The past tense of go is went.'
    },
    {
      question: 'Which word is an adjective?',
      options: ['Run', 'Beautiful', 'Quickly', 'Is'],
      correct: 1,
      explanation: 'Beautiful is an adjective because it describes a noun.'
    },
    {
      question: 'Which is a preposition?',
      options: ['And', 'In', 'He', 'Slowly'],
      correct: 1,
      explanation: 'In is a preposition because it shows position.'
    },
  ];

  const handleGrammarAnswer = (index) => {
    Vibration.vibrate(10);
    const isCorrect = index === grammarQuestions[currentQuestion].correct;
    
    if (isCorrect) {
      setScore(prev => prev + 10);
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
    }
    setShowAnswer(true);
    setTimeout(() => {
      if (currentQuestion < grammarQuestions.length - 1) {
        setCurrentQuestion(prev => prev + 1);
        setShowAnswer(false);
      } else {
        setQuizCompleted(true);
      }
    }, 1800);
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
      <TouchableOpacity
        key={topic.id}
        activeOpacity={0.8}
        style={[
          styles.topicCard,
          isSelected && styles.selectedTopic,
          isSelected && { borderColor: topic.color },
        ]}
        onPress={() => {
          if (isTopicLocked(index, topic.id)) {
            classProgressService.showLockedTopicAlert(topic.name, topics[index - 1]?.name);
            return;
          }
          Vibration.vibrate(8);
          setSelectedTopic(topic.id);
          setCurrentQuestion(0);
          setScore(0);
          setShowAnswer(false);
          setQuizCompleted(false);
          setExpandedItem(null);
        }}
      >
        <View
          style={[
            styles.topicIconCircle,
            { backgroundColor: isSelected ? topic.color : `${topic.color}15` },
          ]}
        >
          <Icon name={topic.icon} size={24} color={isSelected ? '#fff' : topic.color} />
        </View>
        <Text
          style={[
            styles.topicName,
            isSelected && { color: topic.color, fontWeight: '900' },
          ]}
        >
          {topic.name} {completedTopics.includes(String(topic.id)) ? '✅' : (isTopicLocked(index, topic.id) ? '🔒' : '')}
        </Text>
        <Text style={styles.topicSubtitle}>
          {topic.emoji} Learn
        </Text>
        {isSelected && (
          <View style={[styles.activeBadge, { backgroundColor: topic.color }]}>
            <Icon name="check" size={12} color="#fff" />
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const renderGrammar = () => (
    <Animated.View style={[styles.topicContainer, { opacity: fadeAnim }]}>
      <View style={styles.contentCard}>
        <View style={styles.contentHeader}>
          <Text style={styles.contentEmoji}>📚</Text>
          <Text style={styles.contentTitle}>Grammar Practice</Text>
        </View>
        
        {grammarTopics.map((topic, index) => (
          <TouchableOpacity
            key={index}
            style={styles.grammarCard}
            onPress={() => {
              Vibration.vibrate(10);
              setExpandedItem(expandedItem === `grammar_${index}` ? null : `grammar_${index}`);
            }}
          >
            <View style={styles.grammarCardContent}>
              <Text style={styles.grammarTitle}>{topic.title}</Text>
              <Icon name={expandedItem === `grammar_${index}` ? 'expand-less' : 'expand-more'} size={24} color="#64748B" />
            </View>
            {expandedItem === `grammar_${index}` && (
              <View style={styles.grammarDetail}>
                <Text style={styles.grammarDefinition}>{topic.definition}</Text>
                {topic.examples.map((example, i) => (
                  <Text key={i} style={styles.grammarExample}>• {example}</Text>
                ))}
                <Text style={styles.grammarFunFact}>💡 {topic.funFact}</Text>
              </View>
            )}
          </TouchableOpacity>
        ))}

        <View style={styles.quizSection}>
          <Text style={styles.quizTitle}>🎯 Grammar Quiz</Text>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${((currentQuestion + 1) / grammarQuestions.length) * 100}%` }]} />
          </View>
          <Text style={styles.scoreText}>⭐ Score: {score}</Text>
          
          {quizCompleted ? (
            <View style={styles.quizCompletedCard}>
              <Text style={styles.quizCompletedEmoji}>🏆</Text>
              <Text style={styles.quizCompletedTitle}>Great Job! Quiz Completed!</Text>
              <Text style={styles.quizCompletedScore}>You scored {score} / {grammarQuestions.length * 10} points! 🌟</Text>
              <TouchableOpacity
                style={styles.restartQuizButton}
                onPress={() => {
                  Vibration.vibrate(15);
                  setCurrentQuestion(0);
                  setScore(0);
                  setShowAnswer(false);
                  setQuizCompleted(false);
                }}
              >
                <LinearGradient
                  colors={['#FF3366', '#FF6B8B']}
                  style={styles.restartQuizGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <Icon name="refresh" size={20} color="#fff" />
                  <Text style={styles.restartQuizButtonText}>Play Again</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <Animated.Text style={[styles.quizQuestionText, { transform: [{ scale: bounceAnim }] }]}>
                {grammarQuestions[currentQuestion].question}
              </Animated.Text>
              
              <View style={styles.optionsContainer}>
                {grammarQuestions[currentQuestion].options.map((option, index) => (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.optionButton,
                      showAnswer && index === grammarQuestions[currentQuestion].correct && styles.correctOption,
                      showAnswer && index !== grammarQuestions[currentQuestion].correct && styles.wrongOption,
                    ]}
                    onPress={() => handleGrammarAnswer(index)}
                    disabled={showAnswer}
                  >
                    <Text style={[
                      styles.optionText,
                      showAnswer && index === grammarQuestions[currentQuestion].correct && styles.correctOptionText,
                      showAnswer && index !== grammarQuestions[currentQuestion].correct && styles.wrongOptionText,
                    ]}>{option}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              {showAnswer && (
                <View style={styles.explanationBox}>
                  <Text style={styles.explanationText}>
                    💡 {grammarQuestions[currentQuestion].explanation}
                  </Text>
                </View>
              )}
            </>
          )}
        </View>
      </View>
    </Animated.View>
  );

  const renderVocabulary = () => (
    <Animated.View style={[styles.topicContainer, { opacity: fadeAnim }]}>
      <View style={styles.contentCard}>
        <View style={styles.contentHeader}>
          <Text style={styles.contentEmoji}>📝</Text>
          <Text style={styles.contentTitle}>Vocabulary Builder</Text>
        </View>

        {vocabularyWords.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={styles.vocabCard}
            onPress={() => {
              Vibration.vibrate(10);
              setExpandedItem(expandedItem === `vocab_${index}` ? null : `vocab_${index}`);
            }}
          >
            <View style={styles.vocabCardContent}>
              <Text style={styles.vocabWord}>{item.word}</Text>
              <Icon name={expandedItem === `vocab_${index}` ? 'expand-less' : 'expand-more'} size={24} color="#64748B" />
            </View>
            {expandedItem === `vocab_${index}` && (
              <View style={styles.vocabDetail}>
                <Text style={styles.vocabMeaning}>{item.meaning}</Text>
                <Text style={styles.vocabSentence}>"{item.sentence}"</Text>
                <Text style={styles.vocabFunFact}>💡 {item.funFact}</Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </View>
    </Animated.View>
  );

  const renderPrefixes = () => (
    <Animated.View style={[styles.topicContainer, { opacity: fadeAnim }]}>
      <View style={styles.contentCard}>
        <View style={styles.contentHeader}>
          <Text style={styles.contentEmoji}>🧩</Text>
          <Text style={styles.contentTitle}>Prefixes & Suffixes</Text>
        </View>
        <Text style={styles.sectionSubtitle}>
          Prefixes attach at the BEGINNING; Suffixes attach at the END to create new words!
        </Text>

        {prefixSuffixData.map((item, index) => (
          <View key={index} style={[styles.vocabCard, { borderLeftColor: item.color, borderLeftWidth: 4 }]}>
            <View style={styles.vocabCardContent}>
              <View>
                <Text style={[styles.vocabWord, { color: item.color }]}>{item.symbol}</Text>
                <Text style={{ fontSize: moderateScale(12), color: '#64748B', fontWeight: '700' }}>{item.type}</Text>
              </View>
            </View>
            <View style={styles.vocabDetail}>
              <Text style={styles.vocabMeaning}>💡 {item.meaning}</Text>
              {item.examples.map((ex, i) => (
                <Text key={i} style={styles.grammarExample}>• {ex}</Text>
              ))}
            </View>
          </View>
        ))}
      </View>
    </Animated.View>
  );

  const renderContractions = () => (
    <Animated.View style={[styles.topicContainer, { opacity: fadeAnim }]}>
      <View style={styles.contentCard}>
        <View style={styles.contentHeader}>
          <Text style={styles.contentEmoji}>✂️</Text>
          <Text style={styles.contentTitle}>Word Contractions</Text>
        </View>
        <Text style={styles.sectionSubtitle}>
          An apostrophe (') joins two words together into one friendly shortcut!
        </Text>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
          {contractionData.map((item, index) => (
            <View
              key={index}
              style={{
                width: '48%',
                backgroundColor: '#F8FAFC',
                borderRadius: 14,
                padding: 12,
                marginBottom: 12,
                borderWidth: 1,
                borderColor: '#E2E8F0',
              }}
            >
              <Text style={{ fontSize: moderateScale(22) }}>{item.emoji}</Text>
              <Text style={{ fontSize: moderateScale(16), fontWeight: '900', color: '#EC4899', marginTop: 4 }}>
                {item.short}
              </Text>
              <Text style={{ fontSize: moderateScale(13), color: '#64748B', fontWeight: '600' }}>
                = {item.full}
              </Text>
              <Text style={{ fontSize: moderateScale(11), color: '#334155', marginTop: 6, fontStyle: 'italic' }}>
                {item.example}
              </Text>
            </View>
          ))}
        </View>
      </View>
    </Animated.View>
  );

  const renderReading = () => (
    <Animated.View style={[styles.topicContainer, { opacity: fadeAnim }]}>
      <View style={styles.contentCard}>
        <View style={styles.contentHeader}>
          <Text style={styles.contentEmoji}>📖</Text>
          <Text style={styles.contentTitle}>Reading Comprehension</Text>
        </View>

        <View style={styles.passageCard}>
          <Text style={styles.passageTitle}>{readingComprehension.title}</Text>
          <Text style={styles.passageContent}>{readingComprehension.content}</Text>
          
          <View style={styles.passageQuestions}>
            <Text style={styles.questionsTitle}>❓ Comprehension Questions:</Text>
            {readingComprehension.questions.map((q, i) => (
              <TouchableOpacity
                key={i}
                style={styles.questionItem}
                onPress={() => {
                  Vibration.vibrate(10);
                  setExpandedItem(expandedItem === `q_${i}` ? null : `q_${i}`);
                }}
              >
                <Text style={styles.questionText}>Q{i+1}: {q.q}</Text>
                {expandedItem === `q_${i}` && (
                  <Text style={styles.answerText}>✅ {q.a}</Text>
                )}
                <Icon name={expandedItem === `q_${i}` ? 'expand-less' : 'expand-more'} size={20} color="#64748B" />
              </TouchableOpacity>
            ))}
          </View>
          
          <View style={styles.moralBox}>
            <Text style={styles.moralLabel}>💡 Moral:</Text>
            <Text style={styles.moralText}>{readingComprehension.moral}</Text>
          </View>
          
          <View style={styles.funFactBox}>
            <Text style={styles.funFactText}>✨ Fun Fact: {readingComprehension.funFact}</Text>
          </View>
        </View>
      </View>
    </Animated.View>
  );

  const renderLiterature = () => (
    <Animated.View style={[styles.topicContainer, { opacity: fadeAnim }]}>
      <View style={styles.contentCard}>
        <View style={styles.contentHeader}>
          <Text style={styles.contentEmoji}>📚</Text>
          <Text style={styles.contentTitle}>Literature</Text>
        </View>

        {literatureStories.map((story, index) => (
          <TouchableOpacity
            key={index}
            style={styles.literatureCard}
            onPress={() => {
              Vibration.vibrate(10);
              setExpandedItem(expandedItem === `story_${index}` ? null : `story_${index}`);
            }}
          >
            <View style={styles.literatureCardContent}>
              <Text style={styles.literatureTitle}>{story.title}</Text>
              <Icon name={expandedItem === `story_${index}` ? 'expand-less' : 'expand-more'} size={24} color="#64748B" />
            </View>
            {expandedItem === `story_${index}` && (
              <View style={styles.literatureDetail}>
                <Text style={styles.literatureSummary}>{story.summary}</Text>
                <Text style={styles.literatureMessage}>💡 {story.message}</Text>
                <Text style={styles.literatureFunFact}>✨ {story.funFact}</Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </View>
    </Animated.View>
  );

  const handleSubmitWriting = () => {
    Vibration.vibrate(15);
    if (!userAnswer.trim()) {
      Alert.alert('Write Something First! ✍️', 'Please type your sentence or story before submitting.');
      return;
    }
    Alert.alert(
      'Awesome Work! ⭐🌟',
      'Your writing response has been submitted! Keep up the creative writing!',
      [{ text: 'Great!', onPress: () => setUserAnswer('') }]
    );
  };

  const renderWriting = () => (
    <Animated.View style={[styles.topicContainer, { opacity: fadeAnim }]}>
      <View style={styles.contentCard}>
        <View style={styles.contentHeader}>
          <Text style={styles.contentEmoji}>✍️</Text>
          <Text style={styles.contentTitle}>Writing Practice</Text>
        </View>

        <View style={styles.writingPrompts}>
          <Text style={styles.writingPromptTitle}>📝 Writing Prompts:</Text>
          {['Write a paragraph about your favorite season.',
            'Describe your best friend.',
            'Write a short story about a magical tree.',
            'What would you do if you could fly?'
          ].map((prompt, index) => (
            <Text key={index} style={styles.writingPrompt}>
              {index + 1}. {prompt}
            </Text>
          ))}
        </View>

        <View style={styles.writingArea}>
          <Text style={styles.writingLabel}>✏️ Your Response:</Text>
          <TextInput
            style={styles.writingInput}
            multiline
            numberOfLines={8}
            placeholder="Write your answer here..."
            placeholderTextColor="#94A3B8"
            value={userAnswer}
            onChangeText={setUserAnswer}
          />
          <TouchableOpacity style={styles.submitButton} onPress={handleSubmitWriting}>
            <LinearGradient
              colors={['#FF3366', '#FF6B8B']}
              style={styles.submitGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Icon name="send" size={20} color="#fff" />
              <Text style={styles.submitButtonText}>Submit Writing</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    </Animated.View>
  );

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
          title={"Playful English"}
          subtitle={"Grammar, Words, Reading & Stories!"}
          levelLabel="CLASS 3"
          onBack={() => {
                try {
                  SoundHelper.stop();
                } catch (_) {}
                Vibration.vibrate(10);
                navigation.goBack();
              }}
          rightActions={<SubjectHeaderDoneButton classKey="class3" subjectKey="english" subjectName="Class 3 English" />}
          stats={[
            { icon: '', label: '📚 Grammar & Words' },
            { icon: '', label: '✨ Reading Fun' },
            { icon: '⭐', label: 'Class 3' },
          ]}
        />

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.scrollContent, { paddingBottom: 40 }]}>
          <SubjectProgressBanner classKey="class3" subjectKey="english" subjectName="English" />

          <View style={styles.menuIntroBanner}>
            <Text style={styles.menuIntroEmoji}>📚✨</Text>
            <View style={styles.menuIntroTextWrap}>
              <Text style={styles.menuIntroTitle}>English Learning Chapters</Text>
              <Text style={styles.menuIntroSubtitle}>Tap any heading below to open its dedicated learning page:</Text>
            </View>
          </View>

          <View style={styles.headingsCardList}>
            {topics.map((topic, index) => {
              const isLocked = isTopicLocked(index, topic.id);
              const isCompleted = completedTopics.includes(String(topic.id));
              const chipColor = topic.color || '#FF3366';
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
            keyword="English"
            subtitle="with Joy!"
            rightEmoji="📚"
            style={{ marginTop: 16, marginBottom: 8 }}
          />
        </ScrollView>
      </View>
    );
  }

  // PAGE 2: DEDICATED ENGLISH TOPIC DETAIL PAGE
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
          title={"Playful English"}
          subtitle={"Grammar, Words, Reading & Stories!"}
          levelLabel="CLASS 3"
          onBack={() => {
              if (selectedTopic) {
                setSelectedTopic(null);
                return;
              }
              try {
                SoundHelper.stop();
              } catch (_) {}
              Vibration.vibrate(10);
              navigation.goBack();
            }}
          rightActions={<SubjectHeaderDoneButton classKey="class3" subjectKey="english" subjectName="Class 3 English" />}
          stats={[
            { icon: '', label: '📚 Grammar & Words' },
            { icon: '', label: '✨ Reading Fun' },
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
          <Icon name="arrow-back" size={15} color="#FF3366" />
          <Text style={[styles.breadcrumbBackPillText, { color: '#FF3366' }]}>All Headings</Text>
        </TouchableOpacity>
        <Text style={styles.breadcrumbTopicInfo}>
          Heading {currentTopicIndex + 1} of {topics.length}: {currentTopic?.name}
        </Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max((bottomInset || 0) + 20, 32) }]}
      >
        <SubjectProgressBanner classKey="class3" subjectKey="english" subjectName="English" />
        {/* Topics Grid */}
        <View style={styles.topicsGrid}>
          {topics.map((topic, index) => (
            <TopicCard key={topic.id} topic={topic} index={index} />
          ))}
        </View>

        {/* Content */}
        {selectedTopic === 'grammar' && renderGrammar()}
        {selectedTopic === 'prefixes' && renderPrefixes()}
        {selectedTopic === 'contractions' && renderContractions()}
        {selectedTopic === 'vocabulary' && renderVocabulary()}
        {selectedTopic === 'reading' && renderReading()}
        {selectedTopic === 'writing' && renderWriting()}
        {selectedTopic === 'literature' && renderLiterature()}

        {!selectedTopic && (
          <Animated.View style={[styles.welcomeContainer, { opacity: fadeAnim }]}>
            <View style={styles.welcomeCard}>
              <Text style={styles.welcomeEmoji}>📚</Text>
              <Text style={styles.welcomeText}>Welcome to English Class!</Text>
              <Text style={styles.welcomeSubtext}>Select a topic above to start learning 🚀</Text>
            </View>
          </Animated.View>
        )}
      
        
        {selectedTopic && (
          <TopicUnlockBar
            classKey="class3"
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
            accentColor={topics.find((t) => t.id === selectedTopic)?.color || '#10B981'}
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
    color: '#FF3366',
    fontSize: moderateScale(11),
    fontWeight: '800',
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
    minHeight: 96,
    position: 'relative',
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
  topicSubtitle: {
    fontSize: moderateScale(12),
    fontWeight: '600',
    color: '#64748B',
    marginTop: 2,
    textAlign: 'center',
  },
  activeBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  topicContainer: {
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
  sectionSubtitle: {
    fontSize: moderateScale(13),
    color: '#64748B',
    marginBottom: 14,
    lineHeight: 18,
    fontWeight: '500',
  },
  contentTitle: {
    fontSize: moderateScale(18),
    fontWeight: 'bold',
    color: '#0F172A',
  },
  grammarCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
  },
  grammarCardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
  },
  grammarTitle: {
    fontSize: moderateScale(15),
    fontWeight: '600',
    color: '#1E293B',
  },
  grammarDetail: {
    padding: 14,
    paddingTop: 0,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  grammarDefinition: {
    fontSize: moderateScale(13),
    color: '#475569',
    marginBottom: 6,
    lineHeight: 18,
  },
  grammarExample: {
    fontSize: moderateScale(13),
    color: '#334155',
    marginLeft: 6,
    marginBottom: 3,
  },
  grammarFunFact: {
    fontSize: moderateScale(12),
    color: '#D97706',
    marginTop: 6,
    fontWeight: '500',
  },
  quizSection: {
    marginTop: 16,
    backgroundColor: '#F8FAFC',
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  quizTitle: {
    fontSize: moderateScale(16),
    fontWeight: 'bold',
    color: '#0F172A',
    textAlign: 'center',
    marginBottom: 10,
  },
  progressBar: {
    height: 6,
    backgroundColor: '#E2E8F0',
    borderRadius: 3,
    marginBottom: 8,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#FF3366',
    borderRadius: 3,
  },
  scoreText: {
    fontSize: moderateScale(13),
    fontWeight: 'bold',
    color: '#FF3366',
    textAlign: 'center',
    marginBottom: 10,
  },
  quizQuestionText: {
    fontSize: moderateScale(15),
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 12,
  },
  optionsContainer: {
    marginBottom: 8,
  },
  optionButton: {
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 10,
    marginBottom: 8,
    borderWidth: 1,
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
    fontSize: moderateScale(14),
    color: '#334155',
    fontWeight: '500',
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
    backgroundColor: '#FEF3C7',
    padding: 10,
    borderRadius: 8,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  explanationText: {
    fontSize: moderateScale(12),
    color: '#92400E',
    lineHeight: 17,
  },
  quizCompletedCard: {
    backgroundColor: '#FFF0F5',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#FFB6C1',
    marginTop: 8,
  },
  quizCompletedEmoji: {
    fontSize: moderateScale(42),
    marginBottom: 8,
  },
  quizCompletedTitle: {
    fontSize: moderateScale(17),
    fontWeight: '800',
    color: '#BE185D',
    marginBottom: 6,
    textAlign: 'center',
  },
  quizCompletedScore: {
    fontSize: moderateScale(14),
    fontWeight: '700',
    color: '#059669',
    marginBottom: 16,
    textAlign: 'center',
  },
  restartQuizButton: {
    borderRadius: 12,
    overflow: 'hidden',
    width: '70%',
  },
  restartQuizGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  restartQuizButtonText: {
    color: '#FFFFFF',
    fontSize: moderateScale(14),
    fontWeight: '700',
    marginLeft: 6,
  },
  vocabCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
  },
  vocabCardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
  },
  vocabWord: {
    fontSize: moderateScale(16),
    fontWeight: 'bold',
    color: '#0284C7',
  },
  vocabDetail: {
    padding: 14,
    paddingTop: 0,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  vocabMeaning: {
    fontSize: moderateScale(13),
    color: '#475569',
    marginBottom: 4,
  },
  vocabSentence: {
    fontSize: moderateScale(13),
    color: '#334155',
    fontStyle: 'italic',
    marginTop: 4,
  },
  vocabFunFact: {
    fontSize: moderateScale(12),
    color: '#D97706',
    marginTop: 4,
    fontWeight: '500',
  },
  passageCard: {
    backgroundColor: '#F8FAFC',
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  passageTitle: {
    fontSize: moderateScale(16),
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 8,
  },
  passageContent: {
    fontSize: moderateScale(13),
    color: '#334155',
    lineHeight: 20,
    marginBottom: 12,
  },
  passageQuestions: {
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  questionsTitle: {
    fontSize: moderateScale(13),
    fontWeight: 'bold',
    color: '#0284C7',
    marginBottom: 8,
  },
  questionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginBottom: 8,
    padding: 4,
  },
  questionText: {
    flex: 1,
    fontSize: moderateScale(13),
    color: '#1E293B',
  },
  answerText: {
    fontSize: moderateScale(13),
    color: '#16A34A',
    marginLeft: 8,
    width: '100%',
    marginTop: 2,
    fontWeight: '600',
  },
  moralBox: {
    backgroundColor: '#FEF3C7',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FDE68A',
    marginBottom: 8,
  },
  moralLabel: {
    fontSize: moderateScale(12),
    fontWeight: 'bold',
    color: '#92400E',
  },
  moralText: {
    fontSize: moderateScale(12),
    color: '#92400E',
    fontStyle: 'italic',
    marginTop: 2,
  },
  funFactBox: {
    backgroundColor: '#E0F2FE',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#BAE6FD',
  },
  funFactText: {
    fontSize: moderateScale(12),
    color: '#0369A1',
  },
  literatureCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
  },
  literatureCardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
  },
  literatureTitle: {
    fontSize: moderateScale(15),
    fontWeight: '600',
    color: '#D97706',
  },
  literatureDetail: {
    padding: 14,
    paddingTop: 0,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  literatureSummary: {
    fontSize: moderateScale(13),
    color: '#334155',
    lineHeight: 18,
  },
  literatureMessage: {
    fontSize: moderateScale(12),
    color: '#B45309',
    fontStyle: 'italic',
    marginTop: 4,
  },
  literatureFunFact: {
    fontSize: moderateScale(12),
    color: '#0284C7',
    marginTop: 4,
  },
  writingPrompts: {
    backgroundColor: '#F8FAFC',
    padding: 14,
    borderRadius: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  writingPromptTitle: {
    fontSize: moderateScale(14),
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 8,
  },
  writingPrompt: {
    fontSize: moderateScale(13),
    color: '#475569',
    marginBottom: 4,
  },
  writingArea: {
    marginTop: 6,
  },
  writingLabel: {
    fontSize: moderateScale(13),
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 8,
  },
  writingInput: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    padding: 12,
    fontSize: moderateScale(14),
    backgroundColor: '#FFFFFF',
    minHeight: 120,
    textAlignVertical: 'top',
    color: '#0F172A',
  },
  submitButton: {
    marginTop: 12,
    borderRadius: 12,
    overflow: 'hidden',
  },
  submitGradient: {
    flexDirection: 'row',
    padding: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: moderateScale(15),
    fontWeight: '600',
    marginLeft: 8,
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

export default Class3EnglishScreen;