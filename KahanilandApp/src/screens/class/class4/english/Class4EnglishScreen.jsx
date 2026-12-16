import TopicUnlockBar from '../../../../components/TopicUnlockBar';
import { AnimatedPressable, FadeSlideIn } from '../../../../components/AnimatedUI';
import SubjectHeaderDoneButton from '../../../../components/SubjectHeaderDoneButton';
import ModernNurseryHeader from '../../../../components/ModernNurseryHeader';
import MascotFooterBanner from '../../../../components/MascotFooterBanner';
import SubjectProgressBanner from '../../../../components/SubjectProgressBanner';
import classProgressService from '../../../../services/classProgressService';
import SoundHelper from '../../../../utils/SoundHelper';
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Vibration, Dimensions, StatusBar, Alert,
  BackHandler,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useScreenInsets } from '../../../../hooks/useScreenInsets';
import { moderateScale } from '../../../../utils/responsive';


const Class4EnglishScreen = ({ navigation, route }) => { // Add navigation prop
  const { statusBarHeight, bottom: bottomInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const [selectedTopic, setSelectedTopic] = useState(route?.params?.topicId || null);
  const [completedTopics, setCompletedTopics] = useState([]);
  const [score, setScore] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [userAnswer, setUserAnswer] = useState('');
  const [writingPromptIndex, setWritingPromptIndex] = useState(0);

  // Handle back navigation - INSTANT BACK WITHOUT ANY POPUP
  // Load completed topics on mount
  useEffect(() => {
    let isMounted = true;
    classProgressService.getCompletedTopics('class4', 'english').then((topics) => {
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
    navigation.goBack();
  };
  
  const topics = [
    { id: 'grammar', name: 'Grammar', icon: 'g-translate', color: '#C0392B', lightColor: '#FADBD8' },
    { id: 'idioms', name: 'Idioms & Similes', icon: 'psychology', color: '#8E44AD', lightColor: '#F4ECF7' },
    { id: 'vocabulary', name: 'Vocabulary', icon: 'text-fields', color: '#2471A3', lightColor: '#D6EAF8' },
    { id: 'reading', name: 'Reading', icon: 'menu-book', color: '#1E8449', lightColor: '#D5F5E3' },
    { id: 'literature', name: 'Literature', icon: 'auto-stories', color: '#D35400', lightColor: '#FDEBD0' },
    { id: 'writing', name: 'Writing', icon: 'edit', color: '#6C3483', lightColor: '#E8DAEF' },
    { id: 'speaking', name: 'Speaking', icon: 'record-voice-over', color: '#7D6608', lightColor: '#FCF3CF' },
  ];

  // Different colors for grammar topics
  const grammarTopicColors = [
    '#C0392B', // Types of Sentences - Red
    '#2471A3', // Collective & Abstract Nouns - Blue
    '#1E8449', // Degrees of Comparison - Green
    '#D35400', // Verbs & Helping Verbs - Orange
    '#6C3483', // Tenses - Purple
    '#2E4053', // Prepositions & Conjunctions - Slate Blue
  ];

  // Grammar Topics - Grade 4 Curriculum
  const grammarTopics = [
    {
      title: 'Types of Sentences',
      definition: 'A sentence expresses a complete thought. There are 4 main types in English.',
      examples: [
        'Declarative (Statement): The sun rises in the east.',
        'Interrogative (Question): Where are you going today?',
        'Imperative (Command/Request): Please pass the water bottle.',
        'Exclamatory (Emotion): What a magnificent goal!',
        'Subject: Who or what does the action (e.g., The little puppy)',
        'Predicate: What the subject does (e.g., chased the bright ball)'
      ]
    },
    {
      title: 'Collective & Abstract Nouns',
      definition: 'Collective nouns name groups. Abstract nouns name feelings, qualities, or ideas.',
      examples: [
        'Collective: A pride of lions resting in the shade',
        'Collective: A flock of birds migrating south',
        'Collective: A swarm of bees, a herd of elephants',
        'Abstract: Honesty is the best policy.',
        'Abstract: The soldier was praised for his bravery.',
        'Abstract: Kindness, friendship, childhood, truth'
      ]
    },
    {
      title: 'Degrees of Comparison',
      definition: 'Adjectives have three degrees to compare qualities of nouns.',
      examples: [
        'Positive: Rohan is a tall boy.',
        'Comparative (-er/more): Amit is taller than Rohan.',
        'Superlative (-est/most): Kabir is the tallest boy in school.',
        'Irregular: good -> better -> best',
        'Irregular: bad -> worse -> worst',
        'Multi-syllable: famous -> more famous -> most famous'
      ]
    },
    {
      title: 'Verbs & Helping Verbs',
      definition: 'Action verbs tell what someone does. Helping verbs support the main verb.',
      examples: [
        'Action Verbs: dance, leap, write, solve, explore',
        'Helping Verbs (is/am/are): She is solving math problems.',
        'Helping Verbs (was/were): They were laughing cheerfully.',
        'Helping Verbs (has/have/had): We have completed the science project.',
        'Helping Verbs (do/does/did): Do you want to join our game?'
      ]
    },
    {
      title: 'Tenses (Simple & Continuous)',
      definition: 'Tenses show whether an action happens in the past, present, or future.',
      examples: [
        'Simple Present: Birds build nests in spring.',
        'Present Continuous: Birds are building nests right now.',
        'Simple Past: She painted a lovely landscape yesterday.',
        'Past Continuous: She was painting when the bell rang.',
        'Simple Future: We will visit the planetarium tomorrow.'
      ]
    },
    {
      title: 'Prepositions & Conjunctions',
      definition: 'Prepositions show position or time. Conjunctions connect words or clauses.',
      examples: [
        'Preposition (Place): The keys are under the sofa.',
        'Preposition (Time): Our school assembly begins at 8 AM.',
        'Preposition: between two chairs, among all friends',
        'Conjunction (and): I enjoy cricket and badminton.',
        'Conjunction (but): He ran fast but missed the school bus.',
        'Conjunction (because): We cheered because our team won.'
      ]
    },
  ];

  // Vocabulary Words with different colors - Grade 4 Level
  const vocabularyWords = [
    { 
      word: 'Curious', 
      meaning: 'Eager to know, discover, and learn new things', 
      sentence: 'The curious student asked many thoughtful questions.',
      synonym: 'Inquisitive',
      antonym: 'Indifferent',
      color: '#FF6B6B'
    },
    { 
      word: 'Generous', 
      meaning: 'Willing to give, share, and help others freely', 
      sentence: 'The generous baker shared fresh loaves with the community.',
      synonym: 'Charitable',
      antonym: 'Stingy',
      color: '#4ECDC4'
    },
    { 
      word: 'Delightful', 
      meaning: 'Giving great pleasure, happiness, and charm', 
      sentence: 'We enjoyed a delightful family picnic near the lake.',
      synonym: 'Charming',
      antonym: 'Unpleasant',
      color: '#45B7D1'
    },
    { 
      word: 'Enormous', 
      meaning: 'Very large in size, volume, or extent', 
      sentence: 'An enormous blue whale emerged gracefully from the ocean.',
      synonym: 'Gigantic',
      antonym: 'Tiny',
      color: '#96CEB4'
    },
    { 
      word: 'Ancient', 
      meaning: 'Belonging to times long past in history', 
      sentence: 'The museum displays ancient coins and clay pottery.',
      synonym: 'Historic',
      antonym: 'Modern',
      color: '#FFEAA7'
    },
    { 
      word: 'Polite', 
      meaning: 'Having or showing respectful and well-mannered behavior', 
      sentence: 'Always maintain polite manners when greeting elders.',
      synonym: 'Courteous',
      antonym: 'Rude',
      color: '#DDA0DD'
    },
    { 
      word: 'Brilliant', 
      meaning: 'Exceptionally clever, radiant, or talented', 
      sentence: 'Riya proposed a brilliant solution to reduce plastic waste.',
      synonym: 'Radiant',
      antonym: 'Dull',
      color: '#FF8A5C'
    },
    { 
      word: 'Courageous', 
      meaning: 'Brave and willing to face difficult challenges', 
      sentence: 'The courageous young boy saved his puppy from the swift stream.',
      synonym: 'Fearless',
      antonym: 'Timid',
      color: '#A29BFE'
    },
  ];

  // Reading Passage with colors
  const readingColors = {
    title: '#FFD700',
    content: '#FFFFFF',
    questionBg: ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7'],
    questionText: '#1A0A3E',
    answerText: '#1A0A3E',
    moralBg: '#2ECC71',
    moralLabel: '#1A0A3E',
    moralText: '#1A0A3E'
  };

  // Reading Passage
  const readingPassage = {
    title: 'The Secret of the Forest',
    content: 'Deep in the heart of the dense forest lay a hidden treasure. Many had tried to find it, but none had succeeded. One day, a young girl named Maya decided to explore the forest. She followed a path that no one had taken before. She saw beautiful birds, colorful flowers, and heard the gentle sound of a waterfall. After walking for hours, she discovered a cave. Inside the cave, she found not gold or jewels, but ancient scrolls containing stories of the forest\'s history. Maya realized that the real treasure was knowledge, not gold.',
    questions: [
      { q: 'What did Maya find in the cave?', a: 'Ancient scrolls' },
      { q: 'What was the real treasure according to Maya?', a: 'Knowledge' },
      { q: 'How long did Maya walk?', a: 'For hours' },
      { q: 'What did Maya see in the forest?', a: 'Beautiful birds, colorful flowers' },
      { q: 'What did the scrolls contain?', a: 'Stories of the forest\'s history' },
    ],
    moral: 'Knowledge is the greatest treasure of all.'
  };

  // Literature Stories with different colors
  const literatureStories = [
    {
      title: 'The Selfish Giant',
      summary: 'A giant who is selfish learns the value of sharing and kindness. He builds a wall around his garden to keep children out, but spring never comes. When he finally lets the children in, spring returns. The giant realizes that sharing brings happiness.',
      message: 'Selfishness brings loneliness; kindness brings happiness.',
      characters: ['The Giant', 'The Children', 'The Little Boy'],
      color: '#FF6B6B'
    },
    {
      title: 'The Giving Tree',
      summary: 'A tree gives everything to a boy throughout his life without expecting anything in return. The tree gives its apples, branches, and trunk to make the boy happy. In the end, the tree is just a stump, but the boy, now an old man, comes to rest on it.',
      message: 'Unconditional love and sacrifice are the purest forms of love.',
      characters: ['The Tree', 'The Boy'],
      color: '#4ECDC4'
    },
    {
      title: 'Alice in Wonderland',
      summary: 'A girl named Alice falls into a magical world through a rabbit hole. She meets strange and wonderful characters like the White Rabbit, the Cheshire Cat, and the Queen of Hearts. She has many adventures and grows both taller and smaller.',
      message: 'Imagination can take you to wonderful places.',
      characters: ['Alice', 'White Rabbit', 'Cheshire Cat', 'Queen of Hearts', 'Mad Hatter'],
      color: '#45B7D1'
    },
  ];

  // Grammar Quiz Questions - Grade 4
  const grammarQuestions = [
    {
      question: 'Which word is a collective noun for lions?',
      options: ['Flock', 'Pride', 'Swarm', 'Herd'],
      correct: 1,
    },
    {
      question: 'What type of sentence is: "Please close the door"?',
      options: ['Declarative', 'Interrogative', 'Imperative', 'Exclamatory'],
      correct: 2,
    },
    {
      question: 'What is the superlative degree of "good"?',
      options: ['Gooder', 'Better', 'Best', 'Most good'],
      correct: 2,
    },
    {
      question: 'Which of the following is an Abstract Noun?',
      options: ['Table', 'Bravery', 'River', 'Pencil'],
      correct: 1,
    },
    {
      question: 'Choose the correct preposition: "The cat jumped ___ the chair."',
      options: ['onto', 'under', 'between', 'during'],
      correct: 0,
    },
    {
      question: 'Identify the helping verb in: "She is writing a letter."',
      options: ['She', 'is', 'writing', 'letter'],
      correct: 1,
    },
  ];

  // Writing Prompts
  const writingPrompts = [
    'Write a descriptive paragraph about a sunset.',
    'Write a story about an adventure in a magical forest.',
    'Describe your favorite festival and how you celebrate it.',
    'Write a letter to your future self.',
    'Describe your dream vacation destination.',
    'Write a paragraph about the importance of education.',
  ];

  // Speaking Topics with different colors
  const speakingTopics = [
    { topic: 'My Favorite Book', emoji: '📚', color: '#FF6B6B' },
    { topic: 'My Dream Vacation', emoji: '✈️', color: '#4ECDC4' },
    { topic: 'My Best Friend', emoji: '👫', color: '#45B7D1' },
    { topic: 'A Memorable Experience', emoji: '🌟', color: '#96CEB4' },
    { topic: 'My Ambition in Life', emoji: '💫', color: '#FFEAA7' },
    { topic: 'The Importance of Education', emoji: '🎓', color: '#DDA0DD' },
  ];

  // Grammar Quiz Handler
  const handleGrammarAnswer = (index) => {
    if (index === grammarQuestions[currentQuestion].correct) {
      setScore(prev => prev + 1);
    }
    setShowAnswer(true);
    setTimeout(() => {
      if (currentQuestion < grammarQuestions.length - 1) {
        setCurrentQuestion(prev => prev + 1);
        setShowAnswer(false);
      }
    }, 1500);
  };

  // Render Grammar Section
  const renderGrammar = () => (
    <View style={[styles.topicContainer, { backgroundColor: '#FADBD8', borderColor: '#C0392B' }]}>
      <View style={styles.contentHeader}>
        <Text style={[styles.topicTitle, { color: '#C0392B' }]}>📚 Grammar Practice</Text>
        <Text style={styles.contentHeaderEmoji}>📖</Text>
      </View>
      
      {/* Vertical list of Grammar Topic Cards - Full width, no horizontal cut-off */}
      <View style={styles.grammarTopicsContainer}>
        {grammarTopics.map((topic, index) => (
          <View key={index} style={[styles.grammarTopicCard, { backgroundColor: grammarTopicColors[index % grammarTopicColors.length] }]}>
            <View style={styles.grammarCardHeader}>
              <Text style={styles.grammarTopicTitle}>{topic.title}</Text>
              <Text style={styles.grammarCardEmoji}>✨</Text>
            </View>
            <Text style={styles.grammarDefinition}>{topic.definition}</Text>
            <View style={styles.grammarExamplesContainer}>
              <Text style={styles.grammarExamplesHeader}>Examples:</Text>
              {topic.examples.map((example, i) => (
                <Text key={i} style={styles.grammarExample}>• {example}</Text>
              ))}
            </View>
          </View>
        ))}
      </View>

      {/* Grammar Quiz Section */}
      <View style={styles.quizSectionBox}>
        <Text style={[styles.quizTitle, { color: '#C0392B' }]}>🎯 Grammar Quiz</Text>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${((currentQuestion + 1) / grammarQuestions.length) * 100}%`, backgroundColor: '#C0392B' }]} />
        </View>
        <Text style={[styles.scoreText, { color: '#C0392B' }]}>⭐ Score: {score} / {grammarQuestions.length}</Text>
        <Text style={styles.quizQuestionText}>
          {currentQuestion + 1}. {grammarQuestions[currentQuestion].question}
        </Text>
        
        <View style={styles.optionsContainer}>
          {grammarQuestions[currentQuestion].options.map((option, index) => {
            const optionColors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4'];
            const isCorrect = index === grammarQuestions[currentQuestion].correct;
            return (
              <AnimatedPressable scaleTo={0.96}
                key={index}
                style={[
                  styles.optionButton,
                  { backgroundColor: optionColors[index % optionColors.length] },
                  showAnswer && isCorrect && styles.correctOption,
                  showAnswer && !isCorrect && styles.wrongOption,
                ]}
                onPress={() => handleGrammarAnswer(index)}
                disabled={showAnswer}
                activeOpacity={0.8}
              >
                <Text style={styles.optionText}>{option}</Text>
                <Text style={styles.optionEmoji}>
                  {showAnswer ? (isCorrect ? '✅' : '❌') : '👉'}
                </Text>
              </AnimatedPressable>
            );
          })}
        </View>

        {currentQuestion === grammarQuestions.length - 1 && showAnswer && (
          <TouchableOpacity
            style={styles.restartQuizBtn}
            onPress={() => {
              setCurrentQuestion(0);
              setScore(0);
              setShowAnswer(false);
            }}
          >
            <Icon name="refresh" size={20} color="#fff" />
            <Text style={styles.restartQuizText}>Restart Quiz</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );


  // Grade 4 Idioms & Similes
  const similesList = [
    { simile: 'As brave as a lion 🦁', meaning: 'Showing great courage without fear', example: 'The brave firefighter entered the building.' },
    { simile: 'As busy as a bee 🐝', meaning: 'Extremely active and working hard', example: 'Mom is as busy as a bee during festival prep.' },
    { simile: 'As cool as a cucumber 🥒', meaning: 'Very calm and composed under pressure', example: 'He stayed as cool as a cucumber during the quiz.' },
    { simile: 'As light as a feather 🪶', meaning: 'Weighing very little, easy to lift', example: 'The fluffy cloud balloon felt as light as a feather.' },
    { simile: 'As wise as an owl 🦉', meaning: 'Having great intelligence and judgment', example: 'Grandfather is as wise as an owl.' },
  ];

  const idiomsList = [
    { idiom: 'A piece of cake 🍰', meaning: 'Something very easy to do', example: 'The class 4 math quiz was a piece of cake!' },
    { idiom: 'Once in a blue moon 🌕', meaning: 'Something that happens very rarely', example: 'It snows in our city only once in a blue moon.' },
    { idiom: 'Spill the beans 🫘', meaning: 'To reveal a surprise or secret accidentally', example: 'Rohan spilled the beans about the surprise party.' },
    { idiom: 'Break the ice 🧊', meaning: 'To say something friendly to ease awkwardness', example: 'A cheerful riddle helped break the ice.' },
    { idiom: 'Cost an arm and a leg 💎', meaning: 'Extremely expensive', example: 'That real diamond necklace costs an arm and a leg.' },
    { idiom: 'Raining cats and dogs 🌧️', meaning: 'Raining very heavily outside', example: 'Take your raincoat, it is raining cats and dogs!' },
  ];

  const renderIdioms = () => (
    <View style={[styles.topicContainer, { backgroundColor: '#F4ECF7', borderColor: '#8E44AD' }]}>
      <View style={styles.contentHeader}>
        <Text style={[styles.topicTitle, { color: '#8E44AD' }]}>💡 Idioms & Similes</Text>
        <Text style={styles.contentHeaderEmoji}>🎭</Text>
      </View>

      <Text style={{ fontSize: moderateScale(14), fontWeight: '800', color: '#6C3483', marginBottom: 6 }}>
        ✨ Similes (Comparing with "As... As"):
      </Text>
      {similesList.map((item, idx) => (
        <View key={idx} style={[styles.grammarTopicCard, { backgroundColor: '#8E44AD', marginBottom: 10 }]}>
          <Text style={[styles.grammarTopicTitle, { color: '#FFF' }]}>{item.simile}</Text>
          <Text style={[styles.grammarTopicDef, { color: '#F4ECF7', marginTop: 4 }]}>Meaning: {item.meaning}</Text>
          <Text style={[styles.grammarExample, { color: '#E8DAEF', fontStyle: 'italic', marginTop: 4 }]}>
            • "{item.example}"
          </Text>
        </View>
      ))}

      <Text style={{ fontSize: moderateScale(14), fontWeight: '800', color: '#6C3483', marginTop: 14, marginBottom: 6 }}>
        🎩 Figurative Idioms:
      </Text>
      {idiomsList.map((item, idx) => (
        <View key={idx} style={[styles.grammarTopicCard, { backgroundColor: '#2E4053', marginBottom: 10 }]}>
          <Text style={[styles.grammarTopicTitle, { color: '#FFF' }]}>{item.idiom}</Text>
          <Text style={[styles.grammarTopicDef, { color: '#EAEDED', marginTop: 4 }]}>Meaning: {item.meaning}</Text>
          <Text style={[styles.grammarExample, { color: '#D5D8DC', fontStyle: 'italic', marginTop: 4 }]}>
            • "{item.example}"
          </Text>
        </View>
      ))}
    </View>
  );

  // Render Vocabulary Section
  const renderVocabulary = () => (
    <View style={[styles.topicContainer, { backgroundColor: '#D6EAF8', borderColor: '#2471A3' }]}>
      <View style={styles.contentHeader}>
        <Text style={[styles.topicTitle, { color: '#2471A3' }]}>📝 Vocabulary Builder</Text>
        <Text style={styles.contentHeaderEmoji}>📖</Text>
      </View>
      {vocabularyWords.map((item, index) => (
        <View key={index} style={[styles.vocabCard, { backgroundColor: item.color }]}>
          <View style={styles.vocabHeader}>
            <Text style={styles.vocabWord}>{item.word}</Text>
            <Text style={styles.vocabCardEmoji}>💡</Text>
          </View>
          <Text style={styles.vocabMeaning}>{item.meaning}</Text>
          <Text style={styles.vocabSentence}>"{item.sentence}"</Text>
          <View style={styles.vocabSynAnt}>
            <Text style={styles.vocabSyn}>Synonym: {item.synonym}</Text>
            <Text style={styles.vocabAnt}>Antonym: {item.antonym}</Text>
          </View>
        </View>
      ))}
    </View>
  );

  // Render Reading Section
  const renderReading = () => (
    <View style={[styles.topicContainer, { backgroundColor: '#D5F5E3', borderColor: '#1E8449' }]}>
      <View style={styles.contentHeader}>
        <Text style={[styles.topicTitle, { color: '#1E8449' }]}>📖 Reading Comprehension</Text>
        <Text style={styles.contentHeaderEmoji}>📚</Text>
      </View>
      <View style={[styles.passageCard, { backgroundColor: '#1E8449' }]}>
        <View style={styles.passageHeader}>
          <Text style={[styles.passageTitle, { color: readingColors.title }]}>{readingPassage.title}</Text>
          <Text style={styles.passageCardEmoji}>🌟</Text>
        </View>
        <Text style={[styles.passageContent, { color: readingColors.content }]}>{readingPassage.content}</Text>
        
        <View style={[styles.passageQuestions, { backgroundColor: '#27AE60' }]}>
          <View style={styles.questionsHeader}>
            <Text style={[styles.questionsTitle, { color: readingColors.questionText }]}>Comprehension Questions:</Text>
            <Text style={styles.questionsEmoji}>❓</Text>
          </View>
          {readingPassage.questions.map((q, i) => (
            <View key={i} style={[styles.questionItemWrapper, { backgroundColor: readingColors.questionBg[i % readingColors.questionBg.length] }]}>
              <Text style={[styles.questionText, { color: readingColors.questionText }]}>Q{i+1}: {q.q}</Text>
              <Text style={[styles.answerText, { color: readingColors.answerText }]}>✨ A: {q.a}</Text>
            </View>
          ))}
        </View>
        
        <View style={[styles.moralBox, { backgroundColor: readingColors.moralBg }]}>
          <View style={styles.moralHeader}>
            <Text style={[styles.moralLabel, { color: readingColors.moralLabel }]}>💫 Moral:</Text>
            <Text style={styles.moralEmoji}>⭐</Text>
          </View>
          <Text style={[styles.moralText, { color: readingColors.moralText }]}>{readingPassage.moral}</Text>
        </View>
      </View>
    </View>
  );

  // Render Literature Section
  const renderLiterature = () => (
    <View style={[styles.topicContainer, { backgroundColor: '#FDEBD0', borderColor: '#D35400' }]}>
      <View style={styles.contentHeader}>
        <Text style={[styles.topicTitle, { color: '#D35400' }]}>📚 Literature</Text>
        <Text style={styles.contentHeaderEmoji}>🎭</Text>
      </View>
      {literatureStories.map((story, index) => (
        <View key={index} style={[styles.literatureCard, { backgroundColor: story.color }]}>
          <View style={styles.literatureHeader}>
            <Text style={styles.literatureTitle}>{story.title}</Text>
            <Text style={styles.literatureCardEmoji}>📖</Text>
          </View>
          <Text style={styles.literatureSummary}>{story.summary}</Text>
          <Text style={styles.literatureCharacters}>
            🎭 Characters: {story.characters.join(', ')}
          </Text>
          <Text style={styles.literatureMessage}>💡 {story.message}</Text>
        </View>
      ))}
    </View>
  );

  // Render Writing Section
  const renderWriting = () => (
    <View style={[styles.topicContainer, { backgroundColor: '#E8DAEF', borderColor: '#6C3483' }]}>
      <View style={styles.contentHeader}>
        <Text style={[styles.topicTitle, { color: '#6C3483' }]}>✍️ Writing Practice</Text>
        <Text style={styles.contentHeaderEmoji}>📝</Text>
      </View>
      <View style={styles.writingPrompts}>
        <View style={styles.writingPromptHeader}>
          <Text style={[styles.writingPromptTitle, { color: '#6C3483' }]}>Writing Prompts:</Text>
          <Text style={styles.writingPromptHeaderEmoji}>✨</Text>
        </View>
        {writingPrompts.slice(writingPromptIndex, writingPromptIndex + 3).map((prompt, index) => {
          const promptColors = ['#FF6B6B', '#4ECDC4', '#45B7D1'];
          return (
            <View key={index} style={[styles.writingPromptCard, { backgroundColor: promptColors[index % promptColors.length] }]}>
              <Text style={styles.writingPromptNumber}>{writingPromptIndex + index + 1}.</Text>
              <Text style={styles.writingPromptText}>{prompt}</Text>
              <Text style={styles.writingPromptCardEmoji}>✏️</Text>
            </View>
          );
        })}
        <TouchableOpacity 
          style={[styles.promptNavButton, { backgroundColor: '#6C3483' }]}
          onPress={() => setWritingPromptIndex((writingPromptIndex + 1) % (writingPrompts.length - 2))}
        >
          <Text style={styles.promptNavText}>Next Prompts →</Text>
          <Text style={styles.promptNavEmoji}>➡️</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.writingArea}>
        <View style={styles.writingLabelHeader}>
          <Text style={[styles.writingLabel, { color: '#6C3483' }]}>Your Response:</Text>
          <Text style={styles.writingLabelEmoji}>📝</Text>
        </View>
        <TextInput
          style={[styles.writingInput, { backgroundColor: '#F4ECF7', borderColor: '#6C3483', color: '#2D3436' }]}
          multiline
          numberOfLines={10}
          placeholder="Write your answer here..."
          placeholderTextColor="#7D3C98"
          value={userAnswer}
          onChangeText={setUserAnswer}
        />
        <View style={styles.wordCount}>
          <Text style={[styles.wordCountText, { color: '#6C3483' }]}>
            Words: {userAnswer.split(' ').filter(w => w.length > 0).length}
          </Text>
          <Text style={styles.wordCountEmoji}>📊</Text>
        </View>
        <TouchableOpacity style={[styles.submitButton, { backgroundColor: '#6C3483' }]}>
          <Text style={styles.submitButtonText}>Submit Writing</Text>
          <Text style={styles.submitButtonEmoji}>✅</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  // Render Speaking Section
  const renderSpeaking = () => (
    <View style={[styles.topicContainer, { backgroundColor: '#FCF3CF', borderColor: '#7D6608' }]}>
      <View style={styles.contentHeader}>
        <Text style={[styles.topicTitle, { color: '#7D6608' }]}>🗣️ Speaking Practice</Text>
        <Text style={styles.contentHeaderEmoji}>🎤</Text>
      </View>
      <View style={styles.speakingTopics}>
        {speakingTopics.map((item, index) => (
          <View key={index} style={[styles.speakingCard, { backgroundColor: item.color }]}>
            <Text style={styles.speakingEmoji}>{item.emoji}</Text>
            <Text style={[styles.speakingTopic, { color: '#FFFFFF' }]}>{item.topic}</Text>
            <Text style={styles.speakingCardEmoji}>🗣️</Text>
          </View>
        ))}
      </View>
      <View style={[styles.speakingTips, { backgroundColor: '#F9E79F' }]}>
        <View style={styles.speakingTipsHeader}>
          <Text style={[styles.speakingTipsTitle, { color: '#7D6608' }]}>💡 Speaking Tips:</Text>
          <Text style={styles.speakingTipsEmoji}>🎯</Text>
        </View>
        <Text style={[styles.speakingTip, { color: '#7D6608' }]}>• Practice speaking clearly and confidently</Text>
        <Text style={[styles.speakingTip, { color: '#7D6608' }]}>• Use new vocabulary words in your speech</Text>
        <Text style={[styles.speakingTip, { color: '#7D6608' }]}>• Speak in complete sentences</Text>
        <Text style={[styles.speakingTip, { color: '#7D6608' }]}>• Make eye contact while speaking</Text>
        <Text style={[styles.speakingTip, { color: '#7D6608' }]}>• Use gestures to express yourself</Text>
        <Text style={[styles.speakingTip, { color: '#7D6608' }]}>• Practice with a partner or record yourself</Text>
      </View>
    </View>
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
          title={"Language & Literature"}
          subtitle={"Grammar, Reading, Vocabulary & Writing!"}
          levelLabel="CLASS 4"
          onBack={() => {
                try {
                  SoundHelper.stop();
                } catch (_) {}
                Vibration.vibrate(10);
                navigation.goBack();
              }}
          rightActions={<SubjectHeaderDoneButton classKey="class4" subjectKey="english" subjectName="Class 4 English" />}
          stats={[
            { icon: '', label: '📚 Grammar & Words' },
            { icon: '', label: '✨ Reading Fun' },
            { icon: '⭐', label: 'Class 4' },
          ]}
        />

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.scrollContent, { paddingBottom: 40 }]}>
          <SubjectProgressBanner classKey="class4" subjectKey="english" subjectName="English" />

          <FadeSlideIn offsetY={10} duration={260}>
          <View style={styles.menuIntroBanner}>
            <Text style={styles.menuIntroEmoji}>📚✨</Text>
            <View style={styles.menuIntroTextWrap}>
              <Text style={styles.menuIntroTitle}>English Learning Chapters</Text>
              <Text style={styles.menuIntroSubtitle}>Tap any heading below to open its dedicated learning page:</Text>
            </View>
          </View>
          </FadeSlideIn>

          <View style={styles.headingsCardList}>
            {topics.map((topic, index) => {
              const isLocked = isTopicLocked(index, topic.id);
              const isCompleted = completedTopics.includes(String(topic.id));
              const chipColor = topic.color || '#2471A3';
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
                        <Icon name={isLocked ? 'lock' : (topic.icon || 'menu-book')} size={24} color={isLocked ? '#64748B' : chipColor} />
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
          title={"Language & Literature"}
          subtitle={"Grammar, Reading, Vocabulary & Writing!"}
          levelLabel="CLASS 4"
          onBack={handleBack}
          rightActions={<SubjectHeaderDoneButton classKey="class4" subjectKey="english" subjectName="Class 4 English" />}
          stats={[
            { icon: '', label: '📚 Grammar & Words' },
            { icon: '', label: '✨ Reading Fun' },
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
          <Icon name="arrow-back" size={15} color="#2471A3" />
          <Text style={[styles.breadcrumbBackPillText, { color: '#2471A3' }]}>All Headings</Text>
        </TouchableOpacity>
        <Text style={styles.breadcrumbTopicInfo}>
          Heading {currentTopicIndex + 1} of {topics.length}: {currentTopic?.name}
        </Text>
      </View>

      <ScrollView 
        contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max((bottomInset || 0) + 20, 36) }]}
        showsVerticalScrollIndicator={false}
      >
        <SubjectProgressBanner classKey="class4" subjectKey="english" subjectName="English" />
        <View style={styles.topicsGrid}>
        {topics.map((topic, index) => {
          const isLocked = isTopicLocked(index, topic.id);
          const isCompleted = completedTopics.includes(String(topic.id));
          return (
            <FadeSlideIn key={topic.id} delay={index * 45} offsetY={12}><AnimatedPressable scaleTo={0.97}
              activeOpacity={0.8}
              style={[
                styles.topicCard, 
                { backgroundColor: topic.lightColor },
                selectedTopic === topic.id && styles.selectedTopic,
                selectedTopic === topic.id && { borderColor: topic.color, borderWidth: 3 },
                isLocked && { opacity: 0.6, backgroundColor: '#F1F5F9' }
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
                if (topic.id === 'grammar') {
                  setCurrentQuestion(0);
                  setScore(0);
                  setShowAnswer(false);
                }
              }}
            >
              <Icon name={isLocked ? 'lock' : topic.icon} size={26} color={isLocked ? '#64748B' : topic.color} />
              <Text style={[
                styles.topicName,
                selectedTopic === topic.id && styles.selectedTopicName,
                selectedTopic === topic.id && { color: topic.color }
              ]}>
                {topic.name}
              </Text>
              <Text style={styles.topicCardEmoji}>{isLocked ? '🔒' : (isCompleted ? '✅' : '✨')}</Text>
            </AnimatedPressable></FadeSlideIn>
          );
        })}
      </View>

      {selectedTopic === 'grammar' && renderGrammar()}
      {selectedTopic === 'idioms' && renderIdioms()}
      {selectedTopic === 'vocabulary' && renderVocabulary()}
      {selectedTopic === 'reading' && renderReading()}
      {selectedTopic === 'literature' && renderLiterature()}
      {selectedTopic === 'writing' && renderWriting()}
      {selectedTopic === 'speaking' && renderSpeaking()}

      {!selectedTopic && (
        <View style={styles.welcomeContainer}>
          <Text style={styles.welcomeEmoji}>📚</Text>
          <Text style={styles.welcomeText}>Welcome to English Class!</Text>
          <Text style={styles.welcomeSubtext}>Select a topic above to start learning</Text>
        </View>
      )}

        {selectedTopic && (
          <TopicUnlockBar
            classKey="class4"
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
            accentColor="#2471A3"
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
  scrollContent: {
    width: '100%',
    maxWidth: 860,
    alignSelf: 'center',
    paddingBottom: 36,
  },
  // Header Styles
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
    color: '#2471A3',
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
    color: '#EBF5FB',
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
    paddingVertical: 14,
    paddingHorizontal: 10,
    marginBottom: 12,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    position: 'relative',
    minHeight: 82,
  },
  topicCardEmoji: {
    position: 'absolute',
    top: 6,
    right: 8,
    fontSize: 14,
  },
  selectedTopic: {
    backgroundColor: '#FFFFFF',
    elevation: 6,
    shadowOpacity: 0.25,
    shadowRadius: 6,
  },
  topicName: {
    fontSize: 15.5,
    color: '#2D3436',
    marginTop: 6,
    textAlign: 'center',
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  selectedTopicName: {
    fontWeight: '900',
  },
  topicContainer: {
    margin: 15,
    padding: 20,
    borderRadius: 15,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    borderWidth: 2,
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
  topicTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    flex: 1,
  },
  // Grammar Styles
  grammarTopicsContainer: {
    marginBottom: 15,
  },
  grammarTopicCard: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 14,
    width: '100%',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  grammarCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  grammarCardEmoji: {
    fontSize: 20,
  },
  grammarTopicDef: {
    fontSize: moderateScale(13),
    color: '#334155',
    lineHeight: moderateScale(18),
  },

  grammarTopicTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFD700',
    flex: 1,
  },
  grammarDefinition: {
    fontSize: 14,
    color: '#FFFFFF',
    marginBottom: 10,
    lineHeight: 20,
    fontWeight: '500',
  },
  grammarExamplesContainer: {
    backgroundColor: 'rgba(0,0,0,0.18)',
    padding: 12,
    borderRadius: 8,
  },
  grammarExamplesHeader: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#FFEAA7',
    marginBottom: 6,
  },
  grammarExample: {
    fontSize: 13,
    color: '#FDFEFE',
    marginLeft: 4,
    marginBottom: 4,
    lineHeight: 18,
  },
  quizSectionBox: {
    marginTop: 15,
    paddingTop: 15,
    borderTopWidth: 1.5,
    borderTopColor: 'rgba(192,57,43,0.25)',
  },
  quizTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
  },
  progressBar: {
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.6)',
    borderRadius: 4,
    marginBottom: 10,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  scoreText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#C0392B',
    textAlign: 'center',
    marginBottom: 10,
  },
  quizQuestionText: {
    fontSize: 17,
    color: '#2D3436',
    marginBottom: 15,
    fontWeight: '600',
    lineHeight: 23,
  },
  optionsContainer: {
    marginBottom: 10,
  },
  optionButton: {
    padding: 13,
    borderRadius: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  optionEmoji: {
    fontSize: 18,
    marginLeft: 8,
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
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '600',
    flex: 1,
  },
  restartQuizBtn: {
    backgroundColor: '#C0392B',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    elevation: 3,
  },
  restartQuizText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
    marginLeft: 6,
  },
  // Vocabulary Styles
  vocabCard: {
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
  },
  vocabHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  vocabCardEmoji: {
    fontSize: 20,
  },
  vocabWord: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFD700',
  },
  vocabMeaning: {
    fontSize: 15,
    color: '#FFFFFF',
    marginTop: 4,
  },
  vocabSentence: {
    fontSize: 14,
    color: '#AED6F1',
    fontStyle: 'italic',
    marginTop: 4,
  },
  vocabSynAnt: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 6,
  },
  vocabSyn: {
    fontSize: 13,
    color: '#2ECC71',
    marginRight: 15,
  },
  vocabAnt: {
    fontSize: 13,
    color: '#E74C3C',
  },
  // Reading Styles
  passageCard: {
    padding: 15,
    borderRadius: 10,
  },
  passageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  passageCardEmoji: {
    fontSize: 24,
  },
  passageTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  passageContent: {
    fontSize: 15,
    lineHeight: 24,
    marginBottom: 10,
  },
  passageQuestions: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
  },
  questionsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  questionsEmoji: {
    fontSize: 20,
  },
  questionsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  questionItemWrapper: {
    padding: 10,
    borderRadius: 8,
    marginBottom: 6,
  },
  questionText: {
    fontSize: 14,
  },
  answerText: {
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 10,
    marginTop: 2,
  },
  moralBox: {
    padding: 12,
    borderRadius: 8,
  },
  moralHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  moralEmoji: {
    fontSize: 20,
  },
  moralLabel: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  moralText: {
    fontSize: 14,
    fontStyle: 'italic',
  },
  // Literature Styles
  literatureCard: {
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
  },
  literatureHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  literatureCardEmoji: {
    fontSize: 20,
  },
  literatureTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFD700',
  },
  literatureSummary: {
    fontSize: 14,
    color: '#FFFFFF',
    marginTop: 5,
    lineHeight: 20,
  },
  literatureCharacters: {
    fontSize: 13,
    color: '#2ECC71',
    marginTop: 5,
  },
  literatureMessage: {
    fontSize: 14,
    color: '#FFD700',
    fontStyle: 'italic',
    marginTop: 5,
  },
  // Writing Styles
  writingPrompts: {
    marginBottom: 15,
  },
  writingPromptHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  writingPromptHeaderEmoji: {
    fontSize: 20,
  },
  writingPromptTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  writingPromptCard: {
    flexDirection: 'row',
    padding: 12,
    borderRadius: 10,
    marginBottom: 8,
    alignItems: 'center',
  },
  writingPromptNumber: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#FFD700',
    marginRight: 10,
    width: 25,
  },
  writingPromptText: {
    fontSize: 14,
    color: '#FFFFFF',
    flex: 1,
  },
  writingPromptCardEmoji: {
    fontSize: 16,
    marginLeft: 8,
  },
  promptNavButton: {
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 5,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  promptNavEmoji: {
    fontSize: 16,
    color: '#FFFFFF',
  },
  writingArea: {
    marginTop: 10,
  },
  writingLabelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  writingLabelEmoji: {
    fontSize: 20,
  },
  writingLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  writingInput: {
    borderWidth: 2,
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    minHeight: 180,
    textAlignVertical: 'top',
  },
  wordCount: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 5,
  },
  wordCountText: {
    fontSize: 12,
  },
  wordCountEmoji: {
    fontSize: 16,
  },
  submitButton: {
    padding: 12,
    borderRadius: 10,
    marginTop: 10,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  submitButtonEmoji: {
    fontSize: 18,
    color: '#FFFFFF',
  },
  // Speaking Styles
  speakingTopics: {
    marginBottom: 15,
  },
  speakingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 10,
    marginBottom: 8,
  },
  speakingEmoji: {
    fontSize: 24,
    marginRight: 12,
  },
  speakingTopic: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
  },
  speakingCardEmoji: {
    fontSize: 18,
    marginLeft: 8,
  },
  speakingTips: {
    padding: 15,
    borderRadius: 10,
  },
  speakingTipsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  speakingTipsEmoji: {
    fontSize: 20,
  },
  speakingTipsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  speakingTip: {
    fontSize: 14,
    marginBottom: 5,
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

export default Class4EnglishScreen;