import SoundHelper from '../../../../utils/SoundHelper';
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
  Alert,
  StatusBar,
  BackHandler,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useScreenInsets } from '../../../../hooks/useScreenInsets';
import { moderateScale } from '../../../../utils/responsive';


const Class2EnglishScreen = ({ navigation, route }) => {
  const [selectedTopic, setSelectedTopic] = useState(route?.params?.topicId || null);
  const { statusBarHeight, bottom: bottomInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
    const [completedTopics, setCompletedTopics] = useState([]);
  const [score, setScore] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [userAnswer, setUserAnswer] = useState('');
  const [selectedGrammarTopic, setSelectedGrammarTopic] = useState(null);
  useEffect(() => {
    if (!selectedTopic) return;
    const onBackPress = () => {
      setSelectedTopic(null);
      return true;
    };
    const sub = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => sub.remove();
  }, [selectedTopic]);

  const [quizAnswers, setQuizAnswers] = useState([]);
  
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
    classProgressService.getCompletedTopics('class2', 'english').then((topics) => {
      if (isMounted && Array.isArray(topics)) {
        setCompletedTopics(topics);
      }
    });
    return () => { isMounted = false; };
  }, []);


  const topics = [
    { id: 'grammar', name: 'Grammar', icon: 'g-translate', emoji: '📚', color: '#FF3366' },
    { id: 'vocabulary', name: 'Vocabulary', icon: 'text-fields', emoji: '📝', color: '#0EA5E9' },
    { id: 'reading', name: 'Reading', icon: 'menu-book', emoji: '📖', color: '#8B5CF6' },
    { id: 'writing', name: 'Writing', icon: 'edit', emoji: '✍️', color: '#10B981' },
  ];

  // 8 Parts of Speech with Complete Definitions and Examples
  const partsOfSpeech = [
    {
      id: 'noun',
      name: 'Noun',
      emoji: '🏷️',
      color: '#FF6B6B',
      definition: 'A noun is a word that names a PERSON, PLACE, ANIMAL, or THING.',
      simpleDefinition: 'A noun is a naming word.',
      examples: ['Apple', 'Boy', 'City', 'Dog', 'Table', 'School', 'Teacher', 'Book', 'Car', 'House', 'Tree', 'River', 'Mountain', 'Ocean', 'Flower'],
      exampleSentences: [
        'The apple is red.',
        'The boy is playing.',
        'I live in a city.',
        'The dog is barking.',
        'The table is wooden.',
        'My teacher is kind.',
        'I read a book.',
        'The car is fast.'
      ],
      sentences: [
        { sentence: 'The ___ is red.', answer: 'Apple' },
        { sentence: 'My ___ is very kind.', answer: 'Teacher' },
        { sentence: 'I go to ___ every day.', answer: 'School' },
      ],
      funFact: 'There are over 100,000 nouns in English!',
      types: ['Common Noun', 'Proper Noun', 'Collective Noun', 'Abstract Noun']
    },
    {
      id: 'verb',
      name: 'Verb',
      emoji: '🏃',
      color: '#4ECDC4',
      definition: 'A verb is a word that shows an ACTION or STATE OF BEING.',
      simpleDefinition: 'A verb is an action word.',
      examples: ['Run', 'Jump', 'Eat', 'Play', 'Sleep', 'Write', 'Read', 'Sing', 'Dance', 'Swim', 'Fly', 'Walk', 'Talk', 'Smile', 'Cry'],
      exampleSentences: [
        'I can run fast.',
        'She likes to read books.',
        'We will sing a song.',
        'The children play outside.',
        'He sleeps early.',
        'Birds fly in the sky.',
        'Fish swim in water.',
        'She dances beautifully.'
      ],
      sentences: [
        { sentence: 'I can ___ fast.', answer: 'Run' },
        { sentence: 'She likes to ___ books.', answer: 'Read' },
        { sentence: 'We will ___ a song.', answer: 'Sing' },
      ],
      funFact: 'Verbs are the action words in every sentence!',
      types: ['Action Verbs', 'Linking Verbs', 'Helping Verbs']
    },
    {
      id: 'adjective',
      name: 'Adjective',
      emoji: '🌈',
      color: '#FFEAA7',
      definition: 'An adjective DESCRIBES a noun and tells us more about it.',
      simpleDefinition: 'An adjective is a describing word.',
      examples: ['Big', 'Small', 'Happy', 'Sad', 'Beautiful', 'Tall', 'Short', 'Bright', 'Dark', 'Fast', 'Slow', 'Hot', 'Cold', 'Sweet', 'Sour'],
      exampleSentences: [
        'The bright sun is shining.',
        'She has a beautiful smile.',
        'He is very tall.',
        'The room is small.',
        'I am happy today.',
        'The coffee is hot.',
        'The ice cream is sweet.',
        'She is a fast runner.'
      ],
      sentences: [
        { sentence: 'The ___ sun is shining.', answer: 'Bright' },
        { sentence: 'She has a ___ smile.', answer: 'Beautiful' },
        { sentence: 'He is very ___.', answer: 'Tall' },
      ],
      funFact: 'Adjectives make our writing more colorful and interesting!',
      types: ['Descriptive Adjectives', 'Quantitative Adjectives', 'Demonstrative Adjectives']
    },
    {
      id: 'adverb',
      name: 'Adverb',
      emoji: '⚡',
      color: '#45B7D1',
      definition: 'An adverb DESCRIBES a verb and tells us HOW, WHEN, or WHERE.',
      simpleDefinition: 'An adverb tells us more about an action.',
      examples: ['Quickly', 'Slowly', 'Happily', 'Loudly', 'Carefully', 'Gently', 'Softly', 'Bravely', 'Easily', 'Suddenly', 'Today', 'Tomorrow', 'Here', 'There', 'Everywhere'],
      exampleSentences: [
        'She ran quickly to school.',
        'He spoke loudly.',
        'Please walk carefully.',
        'The dog ran happily.',
        'She sings beautifully.',
        'He bravely faced the challenge.',
        'She easily solved the puzzle.',
        'The rain suddenly started.'
      ],
      sentences: [
        { sentence: 'She ran ___ to school.', answer: 'Quickly' },
        { sentence: 'He spoke ___.', answer: 'Loudly' },
        { sentence: 'Please walk ___.', answer: 'Carefully' },
      ],
      funFact: 'Adverbs often end with -ly!',
      types: ['Adverbs of Manner', 'Adverbs of Time', 'Adverbs of Place']
    },
    {
      id: 'pronoun',
      name: 'Pronoun',
      emoji: '👤',
      color: '#DDA0DD',
      definition: 'A pronoun REPLACES a noun to avoid repetition in sentences.',
      simpleDefinition: 'A pronoun is a word used instead of a noun.',
      examples: ['I', 'You', 'He', 'She', 'It', 'We', 'They', 'Me', 'Him', 'Her', 'Us', 'Them', 'My', 'Your', 'His', 'Her', 'Our', 'Their'],
      exampleSentences: [
        'I am going to school.',
        'She is my best friend.',
        'They are playing together.',
        'He is a good boy.',
        'We are learning English.',
        'You are very kind.',
        'It is a beautiful day.',
        'This is my book.'
      ],
      sentences: [
        { sentence: '___ am going to school.', answer: 'I' },
        { sentence: '___ is my best friend.', answer: 'She' },
        { sentence: '___ are playing together.', answer: 'They' },
      ],
      funFact: 'Pronouns help us avoid repeating names!',
      types: ['Personal Pronouns', 'Possessive Pronouns', 'Reflexive Pronouns']
    },
    {
      id: 'preposition',
      name: 'Preposition',
      emoji: '📍',
      color: '#FF9F43',
      definition: 'A preposition shows the RELATIONSHIP between a noun and other words.',
      simpleDefinition: 'A preposition tells us where or when something is.',
      examples: ['In', 'On', 'Under', 'Above', 'Behind', 'Next to', 'Between', 'In front of', 'Near', 'Far from', 'At', 'By', 'With', 'Without', 'For'],
      exampleSentences: [
        'The book is on the table.',
        'The cat is under the chair.',
        'I sit next to my friend.',
        'The dog is behind the door.',
        'The bird is above the tree.',
        'She is standing near the window.',
        'The school is far from my house.',
        'He is sitting by the river.'
      ],
      sentences: [
        { sentence: 'The book is ___ the table.', answer: 'On' },
        { sentence: 'The cat is ___ the chair.', answer: 'Under' },
        { sentence: 'I sit ___ my friend.', answer: 'Next to' },
      ],
      funFact: 'Prepositions tell us where things are!',
      types: ['Prepositions of Place', 'Prepositions of Time', 'Prepositions of Direction']
    },
    {
      id: 'conjunction',
      name: 'Conjunction',
      emoji: '🔗',
      color: '#A29BFE',
      definition: 'A conjunction CONNECTS words, phrases, or sentences together.',
      simpleDefinition: 'A conjunction is a joining word.',
      examples: ['And', 'But', 'Or', 'Because', 'So', 'Although', 'If', 'Unless', 'Since', 'While', 'When', 'After', 'Before', 'Until', 'Nor'],
      exampleSentences: [
        'I like apples and oranges.',
        'She is smart but friendly.',
        'He was tired so he went to bed.',
        'I will go if you come.',
        'She is happy because she got a gift.',
        'I will wait until you arrive.',
        'He is tall but his brother is short.',
        'You can have tea or coffee.'
      ],
      sentences: [
        { sentence: 'I like apples ___ oranges.', answer: 'And' },
        { sentence: 'She is smart ___ friendly.', answer: 'But' },
        { sentence: 'He was tired ___ he went to bed.', answer: 'So' },
      ],
      funFact: 'Conjunctions make our sentences flow better!',
      types: ['Coordinating Conjunctions', 'Subordinating Conjunctions', 'Correlative Conjunctions']
    },
    {
      id: 'interjection',
      name: 'Interjection',
      emoji: '💥',
      color: '#FF9FF3',
      definition: 'An interjection is a word that shows strong FEELING or EMOTION.',
      simpleDefinition: 'An interjection expresses sudden emotion.',
      examples: ['Wow!', 'Oh!', 'Oops!', 'Hurray!', 'Alas!', 'Yay!', 'Ouch!', 'Shh!', 'Bravo!', 'Cheers!', 'Goodbye!', 'Hello!', 'Hey!', 'Hi!', 'Huh!'],
      exampleSentences: [
        'Wow! That was amazing.',
        'Oops! I made a mistake.',
        'Hurray! We won the game.',
        'Oh! I forgot my bag.',
        'Yay! It is my birthday.',
        'Bravo! You performed well.',
        'Alas! He is gone.',
        'Ouch! That hurts.'
      ],
      sentences: [
        { sentence: '___! That was amazing.', answer: 'Wow' },
        { sentence: '___! I made a mistake.', answer: 'Oops' },
        { sentence: '___! We won the game.', answer: 'Hurray' },
      ],
      funFact: 'Interjections are often followed by an exclamation mark!',
      types: ['Emotion Interjections', 'Greeting Interjections', 'Surprise Interjections']
    },
  ];

  // Quiz Questions for all parts of speech
  const allQuizQuestions = [
    {
      question: 'Which word is a NOUN?',
      options: ['Run', 'Beautiful', 'School', 'Quickly'],
      correct: 2,
      explanation: '"School" is a noun because it is a place.'
    },
    {
      question: 'Which word is a VERB?',
      options: ['House', 'Jump', 'Happy', 'Table'],
      correct: 1,
      explanation: '"Jump" is a verb because it shows action.'
    },
    {
      question: 'Which word is an ADJECTIVE?',
      options: ['Slowly', 'Beautiful', 'School', 'Eat'],
      correct: 1,
      explanation: '"Beautiful" is an adjective because it describes a noun.'
    },
    {
      question: 'Which word is an ADVERB?',
      options: ['Quickly', 'Apple', 'Happy', 'Under'],
      correct: 0,
      explanation: '"Quickly" is an adverb because it describes how an action is done.'
    },
    {
      question: 'Which word is a PRONOUN?',
      options: ['Dog', 'She', 'Run', 'Big'],
      correct: 1,
      explanation: '"She" is a pronoun because it replaces a noun.'
    },
    {
      question: 'Which word is a PREPOSITION?',
      options: ['On', 'Happily', 'Cat', 'Beautiful'],
      correct: 0,
      explanation: '"On" is a preposition because it shows location.'
    },
    {
      question: 'Which word is a CONJUNCTION?',
      options: ['And', 'Run', 'Beautiful', 'Quickly'],
      correct: 0,
      explanation: '"And" is a conjunction because it joins words together.'
    },
    {
      question: 'Which word is an INTERJECTION?',
      options: ['Wow', 'Run', 'Beautiful', 'On'],
      correct: 0,
      explanation: '"Wow" is an interjection because it shows emotion.'
    },
    {
      question: 'Which word is the plural form of "Child"?',
      options: ['Childs', 'Children', 'Childrens', 'Childies'],
      correct: 1,
      explanation: '"Children" is the correct irregular plural of child.'
    },
    {
      question: 'Complete with a PREPOSITION: The cat is sleeping ___ the table.',
      options: ['under', 'jump', 'sweet', 'loudly'],
      correct: 0,
      explanation: '"Under" tells us the position of the cat.'
    },
    {
      question: 'Which pronoun replaces "Rohan and I"?',
      options: ['He', 'They', 'We', 'She'],
      correct: 2,
      explanation: '"We" is used when speaking about yourself and another person.'
    },
    {
      question: 'Identify the ADJECTIVE in: "The clever fox found food."',
      options: ['Fox', 'Clever', 'Found', 'Food'],
      correct: 1,
      explanation: '"Clever" describes the fox, so it is an adjective.'
    },
    {
      question: 'Which joining word (conjunction) fits: "I ran fast ___ I missed the bus."',
      options: ['so', 'but', 'because', 'or'],
      correct: 1,
      explanation: '"But" connects two contrasting ideas.'
    },
    {
      question: 'Which word is an ADVERB in: "The turtle walks slowly."',
      options: ['Turtle', 'Walks', 'Slowly', 'The'],
      correct: 2,
      explanation: '"Slowly" tells HOW the turtle walks.'
    },
    {
      question: 'Which sentence has correct punctuation at the end?',
      options: ['Where is your bag?', 'Where is your bag.', 'Where is your bag,', 'Where is your bag!'],
      correct: 0,
      explanation: 'A question must always end with a question mark (?).'
    },
    {
      question: 'Which word is a compound word formed by two words?',
      options: ['Sunflower', 'Beautiful', 'Running', 'Elephant'],
      correct: 0,
      explanation: '"Sun" + "flower" join to form the compound word "Sunflower".'
    },
  ];

  const handleGrammarAnswer = (index) => {
    Vibration.vibrate(10);
    const isCorrect = index === allQuizQuestions[currentQuestion].correct;
    
    if (isCorrect) {
      setScore(score + 10);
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
      if (currentQuestion < allQuizQuestions.length - 1) {
        setCurrentQuestion(currentQuestion + 1);
        setShowAnswer(false);
      }
    }, 2000);
  };

  const resetQuiz = () => {
    setCurrentQuestion(0);
    setScore(0);
    setShowAnswer(false);
    Vibration.vibrate(20);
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
    const isLocked = isTopicLocked(index, topic.id);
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
          if (isLocked) {
            const prevTopic = index > 0 ? topics[index - 1] : null;
            classProgressService.showLockedTopicAlert(
              topic.name,
              prevTopic?.name || 'Previous Topic'
            );
            return;
          }
          Vibration.vibrate(8);
          setSelectedTopic(topic.id);
          setCurrentQuestion(0); setScore(0);
        }}
      >
        <View style={[styles.topicIconCircle, { backgroundColor: isSelected ? topic.color : `${topic.color}15` }]}>
          <Icon name={topic.icon} size={24} color={isSelected ? '#fff' : topic.color} />
        </View>
        <Text style={[styles.topicName, isSelected && { color: topic.color, fontWeight: '900' }]}>
          {topic.name}
        </Text>
      </TouchableOpacity>
    );
  };

  // Parts of Speech Card Component
  const PartsOfSpeechCard = ({ part, index }) => {
    const [expanded, setExpanded] = useState(false);
    const [sentenceAnswers, setSentenceAnswers] = useState({});
    const [showSentenceAnswers, setShowSentenceAnswers] = useState({});

    const handleSentenceAnswer = (sentenceIndex, userAnswer) => {
      const correctAnswer = part.sentences[sentenceIndex].answer;
      const isCorrect = userAnswer.toLowerCase() === correctAnswer.toLowerCase();
      
      setSentenceAnswers({
        ...sentenceAnswers,
        [sentenceIndex]: userAnswer
      });
      
      if (isCorrect) {
        setScore(score + 5);
        Alert.alert('✅ Correct!', `Great job! "${userAnswer}" is right!`);
      } else {
        Alert.alert('💡 Try Again!', `The correct answer is "${correctAnswer}"`);
      }
    };

    return (
      <Animated.View style={[styles.partCard, { transform: [{ scale: scaleAnim }] }]}>
        <TouchableOpacity
          style={[styles.partHeader, { backgroundColor: part.color + '15' }]}
          onPress={() => {
            Vibration.vibrate(10);
            setExpanded(!expanded);
            setSelectedGrammarTopic(selectedGrammarTopic === part.id ? null : part.id);
          }}
        >
          <View style={styles.partHeaderLeft}>
            <Text style={styles.partEmoji}>{part.emoji}</Text>
            <View>
              <Text style={[styles.partName, { color: part.color }]}>{part.name}</Text>
              <Text style={styles.partSimpleDef}>{part.simpleDefinition}</Text>
            </View>
          </View>
          <Icon name={expanded ? 'expand-less' : 'expand-more'} size={24} color={part.color} />
        </TouchableOpacity>

        {expanded && (
          <View style={styles.partContent}>
            {/* Definition Section */}
            <View style={styles.partDefinitionBox}>
              <Text style={styles.partDefinitionTitle}>📖 Definition:</Text>
              <Text style={styles.partDefinition}>{part.definition}</Text>
              <View style={styles.simpleDefinitionBox}>
                <Text style={styles.simpleDefinitionLabel}>🔹 Simple Definition:</Text>
                <Text style={styles.simpleDefinition}>{part.simpleDefinition}</Text>
              </View>
              <View style={styles.funFactBox}>
                <Text style={styles.funFactText}>💡 {part.funFact}</Text>
              </View>
            </View>

            {/* Types Section */}
            {part.types && (
              <View style={styles.typesBox}>
                <Text style={styles.typesTitle}>📌 Types of {part.name}:</Text>
                <View style={styles.typesList}>
                  {part.types.map((type, idx) => (
                    <View key={idx} style={[styles.typeChip, { backgroundColor: part.color + '15' }]}>
                      <Text style={[styles.typeText, { color: part.color }]}>{type}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Examples Section */}
            <Text style={styles.partExamplesTitle}>📝 Examples ({part.examples.length} words):</Text>
            <View style={styles.partExamples}>
              {part.examples.map((example, idx) => (
                <View key={idx} style={[styles.exampleChip, { backgroundColor: part.color + '20' }]}>
                  <Text style={[styles.exampleText, { color: part.color }]}>{example}</Text>
                </View>
              ))}
            </View>

            {/* Example Sentences */}
            <Text style={styles.partExamplesTitle}>📖 Example Sentences:</Text>
            {part.exampleSentences.map((sentence, idx) => (
              <View key={idx} style={styles.exampleSentenceBox}>
                <Text style={styles.exampleSentenceText}>• {sentence}</Text>
              </View>
            ))}

            {/* Practice Section */}
            <Text style={styles.partSentencesTitle}>✍️ Practice Sentences:</Text>
            {part.sentences.map((sentence, idx) => (
              <View key={idx} style={styles.sentencePractice}>
                <Text style={styles.sentenceText}>{sentence.sentence}</Text>
                <View style={styles.sentenceInputRow}>
                  <TextInput
                    style={styles.sentenceInput}
                    placeholder="Write your answer..."
                    placeholderTextColor="#6B4B8A"
                    value={sentenceAnswers[idx] || ''}
                    onChangeText={(text) => setSentenceAnswers({...sentenceAnswers, [idx]: text})}
                  />
                  <TouchableOpacity
                    style={[styles.sentenceCheckBtn, { backgroundColor: part.color }]}
                    onPress={() => handleSentenceAnswer(idx, sentenceAnswers[idx] || '')}
                  >
                    <Icon name="check" size={20} color="#fff" />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}
      </Animated.View>
    );
  };

  const renderGrammar = () => (
    <Animated.View style={[styles.topicContainer, { opacity: fadeAnim }]}>
      <LinearGradient
        colors={['rgba(255,255,255,0.08)', 'rgba(255,255,255,0.03)']}
        style={styles.topicContent}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.topicHeader}>
          <Text style={styles.topicTitle}>📚 8 Parts of Speech</Text>
          <View style={styles.scoreBadge}>
            <Text style={styles.scoreBadgeText}>⭐ {score}</Text>
          </View>
        </View>

        <Text style={styles.partsIntro}>
          There are 8 parts of speech in English. Tap each one to learn more! 🎯
        </Text>

        <ScrollView showsVerticalScrollIndicator={false}>
        <SubjectProgressBanner classKey="class2" subjectKey="english" subjectName="English" />
          {partsOfSpeech.map((part, index) => (
            <PartsOfSpeechCard key={part.id} part={part} index={index} />
          ))}
          <MascotFooterBanner
            prefix="Learn "
            keyword="English"
            subtitle="with Joy!"
            rightEmoji="📚"
            style={{ marginTop: 16, marginBottom: 8 }}
          />
        
        
      
        </ScrollView>

        <View style={styles.quizSection}>
          <Text style={styles.quizTitle}>🎯 Grammar Quiz</Text>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${((currentQuestion + 1) / allQuizQuestions.length) * 100}%` }]} />
          </View>
          
          <Text style={styles.questionCounter}>
            Question {currentQuestion + 1} of {allQuizQuestions.length}
          </Text>
          
          <Animated.Text style={[styles.quizQuestionText, { transform: [{ scale: bounceAnim }] }]}>
            {allQuizQuestions[currentQuestion].question}
          </Animated.Text>
          
          <View style={styles.optionsContainer}>
            {allQuizQuestions[currentQuestion].options.map((option, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.optionButton,
                  showAnswer && index === allQuizQuestions[currentQuestion].correct && styles.correctOption,
                  showAnswer && index !== allQuizQuestions[currentQuestion].correct && styles.wrongOption,
                ]}
                onPress={() => handleGrammarAnswer(index)}
                disabled={showAnswer}
              >
                <Text style={styles.optionText}>{option}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {showAnswer && (
            <View style={styles.explanationBox}>
              <Text style={styles.explanationText}>
                💡 {allQuizQuestions[currentQuestion].explanation}
              </Text>
            </View>
          )}

          {currentQuestion === allQuizQuestions.length - 1 && showAnswer && (
            <TouchableOpacity style={styles.resetQuizBtn} onPress={resetQuiz}>
              <LinearGradient
                colors={['#6C63FF', '#5A4BD1']}
                style={styles.resetGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Icon name="refresh" size={20} color="#fff" />
                <Text style={styles.resetQuizText}>🔄 Try Again</Text>
              </LinearGradient>
            </TouchableOpacity>
          )}
        </View>
      </LinearGradient>
    </Animated.View>
  );

  const renderVocabulary = () => (
    <Animated.View style={[styles.topicContainer, { opacity: fadeAnim }]}>
      <LinearGradient
        colors={['rgba(255,255,255,0.08)', 'rgba(255,255,255,0.03)']}
        style={styles.topicContent}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Text style={styles.topicTitle}>📝 Vocabulary Builder</Text>
        {vocabularyWords.map((item, index) => (
          <View key={index} style={styles.vocabCard}>
            <View style={styles.vocabHeader}>
              <Text style={styles.vocabEmoji}>{item.emoji}</Text>
              <Text style={styles.vocabWord}>{item.word}</Text>
            </View>
            <Text style={styles.vocabMeaning}>{item.meaning}</Text>
            <View style={styles.vocabSynonymBox}>
              <Text style={styles.vocabSynonymLabel}>Synonym: </Text>
              <Text style={styles.vocabSynonym}>{item.synonym}</Text>
            </View>
          </View>
        ))}
      </LinearGradient>
    </Animated.View>
  );

  const renderReading = () => (
    <Animated.View style={[styles.topicContainer, { opacity: fadeAnim }]}>
      <LinearGradient
        colors={['rgba(255,255,255,0.08)', 'rgba(255,255,255,0.03)']}
        style={styles.topicContent}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Text style={styles.topicTitle}>📖 Reading Comprehension</Text>
        {readingPassages.map((passage, index) => (
          <View key={index} style={styles.passageCard}>
            <View style={styles.passageHeader}>
              <Text style={styles.passageEmoji}>{passage.emoji}</Text>
              <Text style={styles.passageTitle}>{passage.title}</Text>
            </View>
            <Text style={styles.passageContent}>{passage.content}</Text>
            <View style={styles.passageQuestions}>
              <Text style={styles.questionsTitle}>❓ Questions:</Text>
              {passage.questions.map((q, i) => (
                <View key={i} style={styles.questionItem}>
                  <Text style={styles.questionText}>Q{i+1}: {q.q}</Text>
                  <Text style={styles.answerText}>✅ {q.a}</Text>
                </View>
              ))}
            </View>
            <View style={styles.moralBox}>
              <Text style={styles.moralLabel}>💡 Moral:</Text>
              <Text style={styles.moralText}>{passage.moral}</Text>
            </View>
          </View>
        ))}
      </LinearGradient>
    </Animated.View>
  );

  const renderWriting = () => (
    <Animated.View style={[styles.topicContainer, { opacity: fadeAnim }]}>
      <LinearGradient
        colors={['rgba(255,255,255,0.08)', 'rgba(255,255,255,0.03)']}
        style={styles.topicContent}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Text style={styles.topicTitle}>✍️ Writing Practice</Text>
        {writingPrompts.map((prompt, index) => (
          <View key={index} style={styles.promptCard}>
            <Text style={styles.promptNumber}>{index + 1}.</Text>
            <Text style={styles.promptText}>{prompt}</Text>
          </View>
        ))}
        <View style={styles.writingArea}>
          <Text style={styles.writingLabel}>✏️ Your Answer:</Text>
          <TextInput
            style={styles.writingInput}
            multiline
            numberOfLines={6}
            placeholder="Write your answer here..."
            placeholderTextColor="#6B4B8A"
            value={userAnswer}
            onChangeText={setUserAnswer}
          />
          <TouchableOpacity style={styles.submitButton}>
            <LinearGradient
              colors={['#6C63FF', '#5A4BD1']}
              style={styles.submitGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={styles.submitButtonText}>📤 Submit Writing</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </Animated.View>
  );

  const vocabularyWords = [
    { word: 'Beautiful', meaning: 'Very nice to look at', synonym: 'Pretty', emoji: '🌸' },
    { word: 'Brave', meaning: 'Not afraid of danger', synonym: 'Courageous', emoji: '🦁' },
    { word: 'Clever', meaning: 'Very quick to learn and understand', synonym: 'Intelligent', emoji: '🧠' },
    { word: 'Generous', meaning: 'Willing to give and share freely', synonym: 'Kind', emoji: '🎁' },
    { word: 'Patient', meaning: 'Can wait calmly without getting upset', synonym: 'Tolerant', emoji: '🧘' },
    { word: 'Curious', meaning: 'Eager to know and learn new things', synonym: 'Inquisitive', emoji: '🔍' },
    { word: 'Gentle', meaning: 'Soft, careful, and kind in behavior', synonym: 'Mild', emoji: '🕊️' },
    { word: 'Enormous', meaning: 'Extremely large in size or amount', synonym: 'Huge', emoji: '🐘' },
    { word: 'Tiny', meaning: 'Very small in size', synonym: 'Miniature', emoji: '🐜' },
    { word: 'Honest', meaning: 'Always speaks the truth and never cheats', synonym: 'Truthful', emoji: '⭐' },
    { word: 'Swift', meaning: 'Moving or capable of moving very fast', synonym: 'Speedy', emoji: '🐆' },
    { word: 'Friendly', meaning: 'Pleasant, helpful, and nice to others', synonym: 'Warm', emoji: '🤝' },
    { word: 'Grateful', meaning: 'Feeling or showing warm thanks', synonym: 'Thankful', emoji: '🙏' },
    { word: 'Polite', meaning: 'Having good manners and showing respect', synonym: 'Courteous', emoji: '🎩' },
    { word: 'Cheerful', meaning: 'Noticeably happy, upbeat, and smiling', synonym: 'Joyful', emoji: '😊' },
    { word: 'Bright', meaning: 'Full of light or shining with intelligence', synonym: 'Radiant', emoji: '☀️' },
  ];

  const readingPassages = [
    {
      title: 'The Clever Fox',
      content: 'A clever fox was very hungry. He saw a crow with a piece of cheese. The fox said, "You have a beautiful voice. Please sing for me." The crow opened its mouth to sing and the cheese fell down. The fox grabbed the cheese and ran away.',
      questions: [
        { q: 'Who had the cheese?', a: 'The crow' },
        { q: 'What did the fox want?', a: 'The cheese' },
        { q: 'Why did the crow open its mouth?', a: 'To sing' },
      ],
      moral: "Don't trust sweet words meant to flatter you.",
      emoji: '🦊'
    },
    {
      title: 'The Ant and the Grasshopper',
      content: 'An ant worked hard all summer collecting food. A grasshopper played and sang all day. When cold winter came, the ant had plenty of food to eat, but the grasshopper had nothing. The grasshopper learned that it is important to work hard and plan ahead.',
      questions: [
        { q: 'Who worked hard all summer?', a: 'The ant' },
        { q: 'Who played and sang all day?', a: 'The grasshopper' },
        { q: 'What did the grasshopper learn?', a: 'To work hard and plan ahead' },
      ],
      moral: 'Work hard today to enjoy tomorrow peacefully.',
      emoji: '🐜'
    },
    {
      title: 'The Lion and the Tiny Mouse',
      content: 'A tiny mouse accidentally ran over a sleeping lion’s paw. The lion roared in anger, but the mouse squeaked, "Please spare me, mighty king! Someday I might help you!" The lion chuckled and set him free. Days later, hunters caught the lion in a heavy rope net. The little mouse heard the lion’s roar, ran over, and chewed the thick ropes with his sharp teeth. The mighty lion was free!',
      questions: [
        { q: 'Who woke up the mighty sleeping lion?', a: 'The tiny mouse' },
        { q: 'What did the hunters use to trap the lion?', a: 'A heavy rope net' },
        { q: 'How did the mouse save the lion?', a: 'By chewing the thick ropes' },
      ],
      moral: 'Even the smallest friend can be of great help.',
      emoji: '🐭'
    },
    {
      title: 'The Golden Sunflower',
      content: 'Little Tina planted a sunflower seed in her garden pot. Every single morning, she watered the soil and placed the pot in warm sunshine. Soon, a tiny green shoot appeared. Tina cared for it daily, and it grew taller than her! One bright morning, a huge golden flower bloomed, smiling toward the morning sun. Cute honeybees and butterflies arrived to dance around it.',
      questions: [
        { q: 'What seed did Tina plant in her pot?', a: 'A sunflower seed' },
        { q: 'What did Tina give the plant every morning?', a: 'Water and warm sunshine' },
        { q: 'Which insects visited the golden flower?', a: 'Honeybees and butterflies' },
      ],
      moral: 'Patience and gentle care make beautiful things grow.',
      emoji: '🌻'
    },
  ];

  const writingPrompts = [
    'Write 5 sentences about your best friend.',
    'Write a paragraph about your favorite animal.',
    'Write a short story about a magic pencil.',
    'Describe your dream house in 10 sentences.',
  ];

    const currentTopicConfig = topics.find((t) => t.id === selectedTopic);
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
          subtitle={"Grammar, Words, Reading & Writing Fun!"}
          levelLabel="CLASS 2"
          onBack={() => {
                Vibration.vibrate(10);
                navigation.goBack();
              }}
          rightActions={<SubjectHeaderDoneButton classKey="class2" subjectKey="english" subjectName="Class 2 English" />}
          stats={[
            { icon: '', label: '📚 Grammar & Words' },
            { icon: '', label: '✨ Reading Fun' },
            { icon: '⭐', label: 'Class 2' },
          ]}
        />

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max((bottomInset || 0) + 20, 40) }]}
        >
          <SubjectProgressBanner classKey="class2" subjectKey="english" subjectName="English" />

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
                        {topic.name}
                      </Text>
                      <Text style={styles.headingDescText}>{topic.description}</Text>
                    </View>
                  </View>

                  <View style={styles.headingCardFooter}>
                    <View style={styles.headingHighlightRow}>
                      <Text style={styles.headingHighlightText}>⭐ {topic.highlight}</Text>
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
          title={currentTopicConfig?.name}
          subtitle={currentTopicConfig?.description}
          levelLabel="CLASS 2"
          onBack={() => {
              Vibration.vibrate(10);
              setSelectedTopic(null);
            }}
          rightActions={<SubjectHeaderDoneButton classKey="class2" subjectKey="english" subjectName="Class 2 English" />}
          stats={[
            { icon: '', label: '📚 Grammar & Words' },
            { icon: '', label: '✨ Reading Fun' },
            { icon: '⭐', label: 'Class 2' },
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
          Heading {currentTopicIndex + 1} of {topics.length}: {currentTopicConfig?.name}
        </Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max((bottomInset || 0) + 20, 40) }]}
      >
        {/* Content */}
        {selectedTopic === 'grammar' && renderGrammar()}
        {selectedTopic === 'vocabulary' && renderVocabulary()}
        {selectedTopic === 'reading' && renderReading()}
        {selectedTopic === 'writing' && renderWriting()}

        {selectedTopic && (
          <TopicUnlockBar
            classKey="class2"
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
            accentColor={topics.find((t) => t.id === selectedTopic)?.color || '#FF3366'}
            onComplete={(res, nextId) => {
              if (res?.completedTopics) {
                setCompletedTopics(res.completedTopics);
              } else {
                setCompletedTopics((prev) => (prev.includes(String(selectedTopic)) ? prev : [...prev, String(selectedTopic)]));
              }
              if (nextId) {
                setSelectedTopic(nextId);
              } else {
                setSelectedTopic(null);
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
  topicContainer: {
    marginHorizontal: 16,
    marginTop: 6,
    marginBottom: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 18,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
  topicContent: {
    padding: 0,
  },
  topicHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  topicTitle: {
    fontSize: moderateScale(18),
    fontWeight: '800',
    color: '#1E293B',
    marginBottom: 10,
  },
  scoreBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  scoreBadgeText: {
    color: '#B45309',
    fontSize: moderateScale(13),
    fontWeight: 'bold',
  },
  partsIntro: {
    fontSize: moderateScale(13),
    color: '#64748B',
    marginBottom: 12,
    textAlign: 'center',
  },
  partCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    marginBottom: 10,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
  },
  partHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
  },
  partHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  partEmoji: {
    fontSize: moderateScale(28),
    marginRight: 12,
  },
  partName: {
    fontSize: moderateScale(17),
    fontWeight: 'bold',
  },
  partSimpleDef: {
    fontSize: moderateScale(12),
    color: '#64748B',
    marginTop: 2,
  },
  partContent: {
    padding: 14,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  partDefinitionBox: {
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  partDefinitionTitle: {
    fontSize: moderateScale(13),
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 4,
  },
  partDefinition: {
    fontSize: moderateScale(13),
    color: '#334155',
    lineHeight: 18,
  },
  simpleDefinitionBox: {
    backgroundColor: '#E0F2FE',
    padding: 8,
    borderRadius: 8,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#BAE6FD',
  },
  simpleDefinitionLabel: {
    fontSize: moderateScale(12),
    color: '#0284C7',
    fontWeight: '700',
  },
  simpleDefinition: {
    fontSize: moderateScale(13),
    color: '#0369A1',
    marginTop: 2,
  },
  funFactBox: {
    backgroundColor: '#FFFBEB',
    padding: 8,
    borderRadius: 8,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  funFactText: {
    fontSize: moderateScale(12),
    color: '#92400E',
    fontWeight: '600',
  },
  typesBox: {
    backgroundColor: '#F8FAFC',
    padding: 10,
    borderRadius: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  typesTitle: {
    fontSize: moderateScale(13),
    fontWeight: '700',
    color: '#334155',
    marginBottom: 6,
  },
  typesList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  typeChip: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 6,
    marginBottom: 4,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  typeText: {
    fontSize: moderateScale(11),
    fontWeight: '600',
    color: '#334155',
  },
  partExamplesTitle: {
    fontSize: moderateScale(13),
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 8,
    marginTop: 4,
  },
  partExamples: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 10,
  },
  exampleChip: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    marginRight: 6,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  exampleText: {
    fontSize: moderateScale(12),
    fontWeight: '600',
    color: '#334155',
  },
  exampleSentenceBox: {
    backgroundColor: '#F8FAFC',
    padding: 10,
    borderRadius: 10,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  exampleSentenceText: {
    fontSize: moderateScale(13),
    color: '#334155',
  },
  partSentencesTitle: {
    fontSize: moderateScale(13),
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 8,
    marginTop: 8,
  },
  sentencePractice: {
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  sentenceText: {
    fontSize: moderateScale(14),
    color: '#1E293B',
    fontWeight: '700',
    marginBottom: 6,
  },
  sentenceInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sentenceInput: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    color: '#1E293B',
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    marginRight: 8,
  },
  sentenceCheckBtn: {
    padding: 10,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sentenceAnswerFeedback: {
    fontSize: moderateScale(12),
    color: '#10B981',
    marginTop: 4,
    fontWeight: '600',
  },
  quizSection: {
    marginTop: 14,
    backgroundColor: '#F8FAFC',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  quizTitle: {
    fontSize: moderateScale(17),
    fontWeight: '800',
    color: '#1E293B',
    textAlign: 'center',
    marginBottom: 8,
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
    backgroundColor: '#10B981',
    borderRadius: 3,
  },
  questionCounter: {
    fontSize: moderateScale(12),
    color: '#64748B',
    textAlign: 'center',
    marginBottom: 8,
    fontWeight: '600',
  },
  quizQuestionText: {
    fontSize: moderateScale(16),
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 12,
    textAlign: 'center',
  },
  optionsContainer: {
    marginBottom: 8,
  },
  optionButton: {
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  correctOption: {
    backgroundColor: '#F0FDF4',
    borderColor: '#10B981',
  },
  wrongOption: {
    backgroundColor: '#FEF2F2',
    borderColor: '#EF4444',
  },
  optionText: {
    fontSize: moderateScale(15),
    color: '#1E293B',
    fontWeight: '600',
  },
  explanationBox: {
    backgroundColor: '#FFFBEB',
    padding: 10,
    borderRadius: 10,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  explanationText: {
    fontSize: moderateScale(13),
    color: '#92400E',
    fontWeight: '600',
  },
  resetQuizBtn: {
    marginTop: 12,
    borderRadius: 12,
    overflow: 'hidden',
  },
  resetGradient: {
    flexDirection: 'row',
    padding: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  resetQuizText: {
    color: '#fff',
    fontSize: moderateScale(14),
    fontWeight: '700',
    marginLeft: 8,
  },
  vocabCard: {
    backgroundColor: '#F8FAFC',
    padding: 14,
    borderRadius: 14,
    marginBottom: 10,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  vocabHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  vocabEmoji: {
    fontSize: moderateScale(20),
    marginRight: 8,
  },
  vocabWord: {
    fontSize: moderateScale(17),
    fontWeight: 'bold',
    color: '#0EA5E9',
  },
  vocabMeaning: {
    fontSize: moderateScale(13),
    color: '#334155',
    marginTop: 2,
    lineHeight: 18,
  },
  vocabSynonymBox: {
    flexDirection: 'row',
    marginTop: 4,
  },
  vocabSynonymLabel: {
    fontSize: moderateScale(13),
    color: '#64748B',
    fontWeight: '600',
  },
  vocabSynonym: {
    fontSize: moderateScale(13),
    color: '#059669',
    fontWeight: '700',
  },
  passageCard: {
    backgroundColor: '#F8FAFC',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  passageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  passageEmoji: {
    fontSize: moderateScale(24),
    marginRight: 8,
  },
  passageTitle: {
    fontSize: moderateScale(17),
    fontWeight: 'bold',
    color: '#1E293B',
  },
  passageContent: {
    fontSize: moderateScale(13),
    color: '#334155',
    lineHeight: 20,
    marginBottom: 10,
  },
  passageQuestions: {
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  questionsTitle: {
    fontSize: moderateScale(13),
    fontWeight: 'bold',
    color: '#0284C7',
    marginBottom: 6,
  },
  questionItem: {
    marginBottom: 6,
  },
  questionText: {
    fontSize: moderateScale(13),
    color: '#1E293B',
    fontWeight: '600',
  },
  answerText: {
    fontSize: moderateScale(13),
    color: '#059669',
    marginLeft: 10,
    fontWeight: '700',
  },
  moralBox: {
    backgroundColor: '#FFFBEB',
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  moralLabel: {
    fontSize: moderateScale(13),
    fontWeight: 'bold',
    color: '#B45309',
  },
  moralText: {
    fontSize: moderateScale(12),
    color: '#92400E',
    fontStyle: 'italic',
  },
  promptCard: {
    flexDirection: 'row',
    backgroundColor: '#F8FAFC',
    padding: 14,
    borderRadius: 14,
    marginBottom: 10,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  promptNumber: {
    fontSize: moderateScale(16),
    fontWeight: 'bold',
    color: '#8B5CF6',
    marginRight: 10,
  },
  promptText: {
    fontSize: moderateScale(14),
    color: '#1E293B',
    fontWeight: '600',
    flex: 1,
  },
  writingArea: {
    marginTop: 12,
  },
  writingLabel: {
    fontSize: moderateScale(15),
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 8,
  },
  writingInput: {
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    borderRadius: 14,
    padding: 12,
    fontSize: moderateScale(15),
    backgroundColor: '#FFFFFF',
    minHeight: 120,
    textAlignVertical: 'top',
    color: '#1E293B',
  },
  submitButton: {
    marginTop: 10,
    borderRadius: 12,
    overflow: 'hidden',
  },
  submitGradient: {
    padding: 14,
    alignItems: 'center',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: moderateScale(15),
    fontWeight: '700',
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
    fontSize: moderateScale(50),
    marginBottom: 10,
  },
  welcomeText: {
    fontSize: moderateScale(22),
    fontWeight: 'bold',
    color: '#1E293B',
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

export default Class2EnglishScreen;