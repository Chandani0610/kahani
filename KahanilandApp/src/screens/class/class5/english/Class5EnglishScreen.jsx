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
 View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Vibration, Dimensions, StatusBar, Alert } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useScreenInsets } from '../../../../hooks/useScreenInsets';
import { moderateScale } from '../../../../utils/responsive';


const Class5EnglishScreen = ({ navigation, route }) => {
  const { statusBarHeight, bottom: bottomInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const [selectedTopic, setSelectedTopic] = useState(route?.params?.topicId || null);
  const [completedTopics, setCompletedTopics] = useState([]);
  const [score, setScore] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [userAnswer, setUserAnswer] = useState('');
  const [currentEssay, setCurrentEssay] = useState('');

  // Handle back navigation - INSTANT BACK WITHOUT ANY POPUP
  // Load completed topics on mount
  useEffect(() => {
    let isMounted = true;
    classProgressService.getCompletedTopics('class5', 'english').then((topics) => {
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
    { id: 'grammar', name: 'Grammar', icon: 'g-translate', color: '#6C3483', bgColor: '#D7BDE2' },
    { id: 'conditionals', name: 'Conditionals & Clauses', icon: 'alt-route', color: '#0F766E', bgColor: '#CCFBF1' },
    { id: 'vocabulary', name: 'Vocabulary', icon: 'text-fields', color: '#2471A3', bgColor: '#AED6F1' },
    { id: 'reading', name: 'Reading', icon: 'menu-book', color: '#1E8449', bgColor: '#A9DFBF' },
    { id: 'writing', name: 'Writing', icon: 'edit', color: '#D35400', bgColor: '#F5CBA7' },
    { id: 'literature', name: 'Literature', icon: 'auto-stories', color: '#C0392B', bgColor: '#F1948A' },
    { id: 'speaking', name: 'Speaking', icon: 'record-voice-over', color: '#E67E22', bgColor: '#F9E79F' },
    { id: 'composition', name: 'Composition', icon: 'description', color: '#27AE60', bgColor: '#A3E4D7' },
    { id: 'poetry', name: 'Poetry', icon: 'music-note', color: '#1ABC9C', bgColor: '#A3E4D7' },
  ];

  // Different colors for grammar topics
  const grammarTopicColors = [
    '#6C3483', '#2471A3', '#1E8449', '#D35400', '#C0392B', '#E67E22'
  ];

  // Different colors for vocabulary words
  const vocabColors = [
    '#6C3483', '#2471A3', '#1E8449', '#D35400', '#C0392B', '#E67E22', '#27AE60', '#1ABC9C'
  ];

  // Different colors for literature stories
  const literatureColors = [
    '#C0392B', '#2471A3', '#1E8449', '#D35400'
  ];

  // Different colors for poems
  const poemColors = [
    '#1ABC9C', '#6C3483'
  ];

  // Different colors for composition topics
  const compositionColors = [
    '#6C3483', '#2471A3', '#1E8449', '#D35400', '#C0392B', '#E67E22'
  ];

  // Different colors for speaking topics
  const speakingColors = [
    '#6C3483', '#2471A3', '#1E8449', '#D35400', '#C0392B', '#E67E22'
  ];

  // Grammar Topics - Grade 5 Advanced Curriculum
  const grammarTopics = [
    {
      title: 'Perfect Tenses',
      definition: 'Perfect tenses express actions that are completed prior to another time.',
      examples: [
        'Present Perfect (has/have + V3): She has completed her masterpiece.',
        'Present Perfect: We have lived in this vibrant city for five years.',
        'Past Perfect (had + V3): The train had departed before we reached.',
        'Past Perfect: He had finished his dinner when guests arrived.',
        'Future Perfect (will have + V3): By next year, I will have graduated.',
        'Signal words: already, just, yet, ever, never, since, for'
      ]
    },
    {
      title: 'Active & Passive Voice',
      definition: 'Active: The subject performs the action. Passive: The subject receives the action.',
      examples: [
        'Active: Shakespeare wrote Romeo and Juliet.',
        'Passive: Romeo and Juliet was written by Shakespeare.',
        'Active: The scientists discovered a new galaxy.',
        'Passive: A new galaxy was discovered by the scientists.',
        'Active: Students will plant fifty trees tomorrow.',
        'Passive: Fifty trees will be planted by students tomorrow.'
      ]
    },
    {
      title: 'Direct & Reported Speech',
      definition: 'Direct speech quotes exact words. Reported speech conveys speech without quotation marks.',
      examples: [
        'Direct: Teacher said, "Honesty is rewarded."',
        'Reported: Teacher said that honesty is rewarded.',
        'Direct: Rahul said, "I am solving a difficult puzzle."',
        'Reported: Rahul said that he was solving a difficult puzzle.',
        'Direct: She asked, "Can you assist me with this calculation?"',
        'Reported: She asked if I could assist her with that calculation.'
      ]
    },
    {
      title: 'Subject-Verb Agreement',
      definition: 'A singular subject takes a singular verb; a plural subject takes a plural verb.',
      examples: [
        'Singular: The bouquet of roses smells wonderful.',
        'Plural: Both the cat and the dog are sleeping peacefully.',
        'Indefinite Pronouns: Everyone is responsible for cleanliness.',
        'Collective Nouns: The committee has reached a consensus.',
        'Either/Or: Neither the teacher nor the students were present.',
        'Each/Every: Each of the participants receives a certificate.'
      ]
    },
    {
      title: 'Modal Auxiliaries',
      definition: 'Modal verbs express ability, permission, obligation, or possibility.',
      examples: [
        'Ability (can/could): She can solve complex equations swiftly.',
        'Permission (may/can): May I present my project findings?',
        'Obligation (must/should): Citizens must obey traffic regulations.',
        'Advice (ought to): We ought to respect all living creatures.',
        'Possibility (might): It might storm heavily later tonight.'
      ]
    },
    {
      title: 'Idioms & Phrasal Verbs',
      definition: 'Idioms have figurative meanings. Phrasal verbs combine a verb with a preposition.',
      examples: [
        'A piece of cake: The math examination was a piece of cake.',
        'Break the ice: A cheerful joke helped break the ice at the event.',
        'Burn the midnight oil: She burned the midnight oil to excel.',
        'Look after: Older siblings must look after younger ones.',
        'Give up: Never give up on your dreams despite setbacks.',
        'Turn down: He turned down the offer politely.'
      ]
    },
  ];

  // Vocabulary Words - Grade 5 Advanced Level
  const vocabularyWords = [
    { 
      word: 'Eloquent', 
      meaning: 'Fluent, graceful, and persuasive in speaking or writing', 
      sentence: 'Dr. Kalam gave an eloquent speech that inspired millions of youth.',
      synonym: 'Articulate',
      antonym: 'Inarticulate'
    },
    { 
      word: 'Resilient', 
      meaning: 'Able to recover quickly from difficulties and adapt to change', 
      sentence: 'The resilient villagers rebuilt their homes after the severe cyclone.',
      synonym: 'Tough',
      antonym: 'Fragile'
    },
    { 
      word: 'Meticulous', 
      meaning: 'Showing extreme care, precision, and attention to every detail', 
      sentence: 'The scientist conducted meticulous research before publishing.',
      synonym: 'Thorough',
      antonym: 'Careless'
    },
    { 
      word: 'Compassionate', 
      meaning: 'Feeling or showing deep sympathy and kindness towards others', 
      sentence: 'Mother Teresa was known worldwide for her compassionate heart.',
      synonym: 'Empathetic',
      antonym: 'Callous'
    },
    { 
      word: 'Diligent', 
      meaning: 'Showing steady, conscientious, and hardworking effort in duties', 
      sentence: 'Through diligent study, Aryan secured top rank in the olympiad.',
      synonym: 'Industrious',
      antonym: 'Lazy'
    },
    { 
      word: 'Vulnerable', 
      meaning: 'Exposed to the possibility of being attacked or harmed', 
      sentence: 'Baby turtles are vulnerable to predators as they head to sea.',
      synonym: 'Defenseless',
      antonym: 'Protected'
    },
    { 
      word: 'Optimistic', 
      meaning: 'Hopeful, cheerful, and confident about favorable future outcomes', 
      sentence: 'Despite the tough match, our captain remained optimistic.',
      synonym: 'Hopeful',
      antonym: 'Pessimistic'
    },
    { 
      word: 'Versatile', 
      meaning: 'Able to adapt easily to many different functions or activities', 
      sentence: 'A smartphone is a versatile device used for study and communication.',
      synonym: 'Adaptable',
      antonym: 'Inflexible'
    },
  ];

  // Reading Passage
  const readingPassage = {
    title: 'The Power of Education',
    content: 'Education is the most powerful weapon that can change the world. It is the key to unlocking the golden door of freedom. Education empowers individuals, strengthens communities, and builds nations. In ancient times, education was limited to a few privileged people. Today, education is recognized as a fundamental human right. It opens doors to opportunities that would otherwise remain closed. Education gives us knowledge, skills, and confidence to face the challenges of life. It enables us to dream big and work towards achieving our goals. Nelson Mandela once said, "Education is the most powerful weapon you can use to change the world." Indeed, education transforms lives and shapes the future of humanity.',
    questions: [
      { q: 'What is the most powerful weapon that can change the world?', a: 'Education' },
      { q: 'What does education give us?', a: 'Knowledge, skills, and confidence' },
      { q: 'Who said, "Education is the most powerful weapon you can use to change the world"?', a: 'Nelson Mandela' },
      { q: 'In ancient times, who had access to education?', a: 'A few privileged people' },
      { q: 'What is education recognized as today?', a: 'A fundamental human right' },
    ],
    moral: 'Education is the most powerful tool for personal and societal transformation.'
  };

  // Literature Stories
  const literatureStories = [
    {
      title: 'The Merchant of Venice',
      summary: 'A wealthy merchant, Antonio, borrows money from Shylock, a Jewish moneylender. When Antonio cannot repay the loan, Shylock demands a pound of his flesh as payment. Portia, disguised as a lawyer, saves Antonio through a clever legal argument.',
      message: 'Mercy and justice are both important in society.',
      characters: ['Antonio', 'Shylock', 'Portia', 'Bassanio']
    },
    {
      title: 'The Adventures of Tom Sawyer',
      summary: 'A young boy named Tom Sawyer lives with his Aunt Polly in Missouri. He and his friend Huckleberry Finn have various adventures, including witnessing a murder, getting lost in a cave, and finding treasure.',
      message: 'Childhood is a time of adventure, learning, and growth.',
      characters: ['Tom Sawyer', 'Huckleberry Finn', 'Aunt Polly', 'Becky Thatcher']
    },
    {
      title: 'The Jungle Book',
      summary: 'Mowgli, a young boy, is raised by wolves in the jungle. He learns the laws of the jungle from Baloo the bear and Bagheera the panther. Mowgli faces many challenges, including the tiger Shere Khan who wants to kill him.',
      message: 'We can learn valuable lessons from different cultures and communities.',
      characters: ['Mowgli', 'Baloo', 'Bagheera', 'Shere Khan', 'Kaa']
    },
    {
      title: 'Anne of Green Gables',
      summary: 'Anne Shirley, an orphan, is adopted by brother and sister Matthew and Marilla Cuthbert. Anne\'s vivid imagination, dramatic personality, and intelligence bring joy and challenges to the Cuthberts.',
      message: 'Optimism, imagination, and hard work can overcome any obstacle.',
      characters: ['Anne Shirley', 'Matthew Cuthbert', 'Marilla Cuthbert', 'Diana Barry']
    },
  ];

  // Poems
  const poems = [
    {
      title: 'The Road Not Taken',
      author: 'Robert Frost',
      content: `Two roads diverged in a yellow wood,
      And sorry I could not travel both
      And be one traveler, long I stood
      And looked down one as far as I could
      To where it bent in the undergrowth;

      Then took the other, as just as fair,
      And having perhaps the better claim,
      Because it was grassy and wanted wear;
      Though as for that the passing there
      Had worn them really about the same,

      And both that morning equally lay
      In leaves no step had trodden black.
      Oh, I kept the first for another day!
      Yet knowing how way leads on to way,
      I doubted if I should ever come back.

      I shall be telling this with a sigh
      Somewhere ages and ages hence:
      Two roads diverged in a wood, and I—
      I took the one less traveled by,
      And that has made all the difference.`,
      meaning: 'Choices in life determine our future; taking the unconventional path can lead to a unique and fulfilling life.'
    },
    {
      title: 'If—',
      author: 'Rudyard Kipling',
      content: `If you can keep your head when all about you
      Are losing theirs and blaming it on you,
      If you can trust yourself when all men doubt you,
      But make allowance for their doubting too;
      If you can wait and not be tired by waiting,
      Or being lied about, don't deal in lies,
      Or being hated, don't give way to hating,
      And yet don't look too good, nor talk too wise:

      If you can dream—and not make dreams your master;
      If you can think—and not make thoughts your aim;
      If you can meet with Triumph and Disaster
      And treat those two impostors just the same;
      If you can bear to hear the truth you've spoken
      Twisted by knaves to make a trap for fools,
      Or watch the things you gave your life to, broken,
      And stoop and build 'em up with worn-out tools:

      If you can make one heap of all your winnings
      And risk it on one turn of pitch-and-toss,
      And lose, and start again at your beginnings
      And never breathe a word about your loss;
      If you can force your heart and nerve and sinew
      To serve your turn long after they are gone,
      And so hold on when there is nothing in you
      Except the Will which says to them: "Hold on!"

      If you can talk with crowds and keep your virtue,
      Or walk with Kings—nor lose the common touch,
      If neither foes nor loving friends can hurt you,
      If all men count with you, but none too much;
      If you can fill the unforgiving minute
      With sixty seconds' worth of distance run,
      Yours is the Earth and everything that's in it,
      And—which is more—you'll be a Man, my son!`,
      meaning: 'Virtues like patience, integrity, resilience, and humility lead to becoming a complete and admirable person.'
    },
  ];

  // Grammar Quiz Questions
  const grammarQuestions = [
    {
      question: 'Which of these is a conjunction?',
      options: ['And', 'In', 'He', 'Quickly'],
      correct: 0,
    },
    {
      question: 'What is the past tense of "write"?',
      options: ['Write', 'Writing', 'Wrote', 'Written'],
      correct: 2,
    },
    {
      question: 'Which sentence is in passive voice?',
      options: ['I eat an apple', 'The apple is eaten by me', 'I am eating an apple', 'I will eat an apple'],
      correct: 1,
    },
    {
      question: 'What is the indirect speech of: He said, "I am happy"',
      options: ['He said I am happy', 'He said that he was happy', 'He said that I am happy', 'He said I was happy'],
      correct: 1,
    },
    {
      question: 'Which is a conditional sentence?',
      options: ['I eat food', 'If it rains, I will stay home', 'I am eating', 'I ate food'],
      correct: 1,
    },
    {
      question: 'What is the plural of "child"?',
      options: ['Childs', 'Children', 'Childes', 'Childrens'],
      correct: 1,
    },
  ];

  // Composition Topics
  const compositionTopics = [
    { topic: 'Write an essay on "The Importance of Education"', emoji: '📚' },
    { topic: 'Describe your role model and explain why they inspire you', emoji: '🌟' },
    { topic: 'Write about a historical event that changed the world', emoji: '🌍' },
    { topic: 'Explain why we should protect the environment', emoji: '🌱' },
    { topic: 'Write about your favorite book and its impact on you', emoji: '📖' },
    { topic: 'Describe a significant event that changed your life', emoji: '💫' },
  ];

  // Speaking Topics
  const speakingTopics = [
    { topic: 'The Importance of Education in Modern Society', emoji: '🎓' },
    { topic: 'Climate Change and Its Impact on Our Planet', emoji: '🌍' },
    { topic: 'The Role of Technology in Our Lives', emoji: '💻' },
    { topic: 'Why We Should Preserve Our Cultural Heritage', emoji: '🏛️' },
    { topic: 'The Value of Hard Work and Determination', emoji: '💪' },
    { topic: 'How to Achieve Your Dreams', emoji: '⭐' },
  ];

  // Grammar Quiz Handler
  const handleGrammarAnswer = (index) => {
    Vibration.vibrate(10);
    if (index === grammarQuestions[currentQuestion].correct) {
      setScore(score + 1);
    }
    setShowAnswer(true);
    setTimeout(() => {
      if (currentQuestion < grammarQuestions.length - 1) {
        setCurrentQuestion((prev) => prev + 1);
        setShowAnswer(false);
      }
    }, 1500);
  };

  // Render Grammar Section
  const renderGrammar = () => (
    <View style={[styles.topicContainer, { backgroundColor: '#D7BDE2', borderColor: '#6C3483', borderWidth: 2 }]}>
      <View style={styles.contentHeader}>
        <Text style={[styles.topicTitle, { color: '#6C3483' }]}>📚 Advanced Grammar</Text>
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
        <Text style={[styles.quizTitle, { color: '#6C3483' }]}>🎯 Grammar Quiz</Text>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${((currentQuestion + 1) / grammarQuestions.length) * 100}%`, backgroundColor: '#6C3483' }]} />
        </View>
        <Text style={[styles.scoreText, { color: '#6C3483' }]}>⭐ Score: {score} / {grammarQuestions.length}</Text>
        <Text style={[styles.questionText, { color: '#2D3436' }]}>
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


  // Grade 5 Conditionals & Conjunctions
  const conditionalsList = [
    {
      type: 'Zero Conditional (General Scientific Truths)',
      formula: 'If + Present Simple, ... Present Simple',
      examples: [
        'If you heat pure water to 100°C, it boils.',
        'If you drop a stone, it falls down due to gravity.',
        'Plants wither and die if they do not receive sunlight.'
      ],
      emoji: '🔬',
      color: '#0F766E'
    },
    {
      type: 'First Conditional (Real Future Possibilities)',
      formula: 'If + Present Simple, ... Will + Verb',
      examples: [
        'If it storms heavily tomorrow, our sports day will be postponed.',
        'If you practice piano diligently, you will perform brilliantly.',
        'We will miss the morning train if we wake up late.'
      ],
      emoji: '⚡',
      color: '#0369A1'
    },
    {
      type: 'Second Conditional (Imaginary / Hypothetical Situations)',
      formula: 'If + Past Simple, ... Would + Verb',
      examples: [
        'If I had wings like a bird, I would fly across Mount Everest.',
        'If she were the Prime Minister, she would build hundred libraries.',
        'If we lived on Mars, we would jump ten feet high!'
      ],
      emoji: '🚀',
      color: '#6D28D9'
    },
  ];

  const conjunctionsList = [
    {
      type: 'Coordinating Conjunctions (FANBOYS)',
      desc: 'Join words, phrases, or equal independent clauses:',
      items: [
        'For: Reason ("We stayed indoors, for it was freezing.")',
        'And: Addition ("She loves reading books and writing poetry.")',
        'Nor: Negative choice ("He neither phoned nor wrote an email.")',
        'But: Contrast ("He ran swiftly, but missed the school bus.")',
        'Or: Alternative ("Would you prefer hot cocoa or warm milk?")',
        'Yet: Surprise contrast ("The puzzle was difficult, yet she solved it.")',
        'So: Consequence ("The sky was overcast, so we carried umbrellas.")'
      ],
      color: '#B45309'
    },
    {
      type: 'Subordinating Conjunctions (Dependent Clauses)',
      desc: 'Connect an independent clause to a dependent clause:',
      items: [
        'Although / Even though: ("Although it was dark, they continued hiking.")',
        'Because / Since: ("We cheered loudly because our school won.")',
        'Unless: ("You cannot succeed unless you persevere.")',
        'While / Whereas: ("She read calmly while her brother painted.")'
      ],
      color: '#4338CA'
    },
  ];

  const renderConditionals = () => (
    <View style={[styles.topicContainer, { backgroundColor: '#CCFBF1', borderColor: '#0F766E' }]}>
      <View style={styles.contentHeader}>
        <Text style={[styles.topicTitle, { color: '#0F766E' }]}>🔀 Conditionals & Clauses</Text>
        <Text style={styles.contentHeaderEmoji}>🧭</Text>
      </View>

      <Text style={{ fontSize: moderateScale(13), color: '#115E59', marginBottom: 12, lineHeight: 18 }}>
        Conditional sentences describe what happens (result) when a specific condition is fulfilled!
      </Text>

      {conditionalsList.map((item, idx) => (
        <View key={idx} style={[styles.grammarTopicCard, { backgroundColor: item.color, marginBottom: 12 }]}>
          <Text style={[styles.grammarTopicTitle, { color: '#FFF' }]}>{item.emoji} {item.type}</Text>
          <View style={{ backgroundColor: 'rgba(255, 255, 255, 0.2)', padding: 6, borderRadius: 6, marginVertical: 4 }}>
            <Text style={{ fontSize: moderateScale(11), color: '#FFF', fontWeight: '800' }}>Pattern: {item.formula}</Text>
          </View>
          {item.examples.map((ex, eIdx) => (
            <Text key={eIdx} style={[styles.grammarExample, { color: '#F0FDFA', marginTop: 3 }]}>
              • {ex}
            </Text>
          ))}
        </View>
      ))}

      <Text style={{ fontSize: moderateScale(15), fontWeight: '800', color: '#134E4A', marginTop: 10, marginBottom: 8 }}>
        🔗 Types of Conjunctions:
      </Text>
      {conjunctionsList.map((item, idx) => (
        <View key={idx} style={[styles.grammarTopicCard, { backgroundColor: item.color, marginBottom: 12 }]}>
          <Text style={[styles.grammarTopicTitle, { color: '#FFF' }]}>{item.type}</Text>
          <Text style={{ fontSize: moderateScale(12), color: '#FEF3C7', marginVertical: 4 }}>{item.desc}</Text>
          {item.items.map((line, lIdx) => (
            <Text key={lIdx} style={{ fontSize: moderateScale(11), color: '#FFF', marginTop: 2 }}>
              • {line}
            </Text>
          ))}
        </View>
      ))}
    </View>
  );

  // Render Vocabulary Section
  const renderVocabulary = () => (
    <View style={[styles.topicContainer, { backgroundColor: '#AED6F1', borderColor: '#2471A3', borderWidth: 2 }]}>
      <View style={styles.contentHeader}>
        <Text style={[styles.topicTitle, { color: '#2471A3' }]}>📝 Advanced Vocabulary</Text>
        <Text style={styles.contentHeaderEmoji}>📖</Text>
      </View>
      {vocabularyWords.map((item, index) => (
        <View key={index} style={[styles.vocabCard, { backgroundColor: vocabColors[index % vocabColors.length] }]}>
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
    <View style={[styles.topicContainer, { backgroundColor: '#A9DFBF', borderColor: '#1E8449', borderWidth: 2 }]}>
      <View style={styles.contentHeader}>
        <Text style={[styles.topicTitle, { color: '#1E8449' }]}>📖 Advanced Reading</Text>
        <Text style={styles.contentHeaderEmoji}>📚</Text>
      </View>
      <View style={[styles.passageCard, { backgroundColor: '#1E8449' }]}>
        <View style={styles.passageHeader}>
          <Text style={styles.passageTitle}>{readingPassage.title}</Text>
          <Text style={styles.passageCardEmoji}>🌟</Text>
        </View>
        <Text style={styles.passageContent}>{readingPassage.content}</Text>
        <View style={[styles.passageQuestions, { backgroundColor: '#27AE60' }]}>
          <View style={styles.questionsHeader}>
            <Text style={[styles.questionsTitle, { color: '#1A0A3E' }]}>Comprehension Questions:</Text>
            <Text style={styles.questionsEmoji}>❓</Text>
          </View>
          {readingPassage.questions.map((q, i) => {
            const questionColors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7'];
            return (
              <View key={i} style={[styles.questionItemWrapper, { backgroundColor: questionColors[i % questionColors.length] }]}>
                <Text style={[styles.passageQuestionText, { color: '#1A0A3E' }]}>Q{i+1}: {q.q}</Text>
                <Text style={[styles.answerText, { color: '#1A0A3E' }]}>A: {q.a}</Text>
              </View>
            );
          })}
        </View>
        <View style={[styles.moralBox, { backgroundColor: '#2ECC71' }]}>
          <View style={styles.moralHeader}>
            <Text style={[styles.moralLabel, { color: '#1A0A3E' }]}>Key Takeaway:</Text>
            <Text style={styles.moralEmoji}>💫</Text>
          </View>
          <Text style={[styles.moralText, { color: '#1A0A3E' }]}>{readingPassage.moral}</Text>
        </View>
      </View>
    </View>
  );

  // Render Literature Section
  const renderLiterature = () => (
    <View style={[styles.topicContainer, { backgroundColor: '#F1948A', borderColor: '#C0392B', borderWidth: 2 }]}>
      <View style={styles.contentHeader}>
        <Text style={[styles.topicTitle, { color: '#C0392B' }]}>📚 Literature</Text>
        <Text style={styles.contentHeaderEmoji}>🎭</Text>
      </View>
      {literatureStories.map((story, index) => (
        <View key={index} style={[styles.literatureCard, { backgroundColor: literatureColors[index % literatureColors.length] }]}>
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

  // Render Poetry Section
  const renderPoetry = () => (
    <View style={[styles.topicContainer, { backgroundColor: '#A3E4D7', borderColor: '#1ABC9C', borderWidth: 2 }]}>
      <View style={styles.contentHeader}>
        <Text style={[styles.topicTitle, { color: '#1ABC9C' }]}>🎵 Poetry</Text>
        <Text style={styles.contentHeaderEmoji}>🎵</Text>
      </View>
      {poems.map((poem, index) => (
        <View key={index} style={[styles.poemCard, { backgroundColor: poemColors[index % poemColors.length] }]}>
          <View style={styles.poemHeader}>
            <Text style={styles.poemTitle}>{poem.title}</Text>
            <Text style={styles.poemCardEmoji}>📜</Text>
          </View>
          <Text style={styles.poemAuthor}>by {poem.author}</Text>
          <Text style={styles.poemContent}>{poem.content}</Text>
          <View style={[styles.poemMeaningBox, { backgroundColor: '#D7BDE2' }]}>
            <View style={styles.poemMeaningHeader}>
              <Text style={[styles.poemMeaningTitle, { color: '#6C3483' }]}>📖 Meaning:</Text>
              <Text style={styles.poemMeaningEmoji}>💡</Text>
            </View>
            <Text style={styles.poemMeaning}>{poem.meaning}</Text>
          </View>
        </View>
      ))}
    </View>
  );

  // Render Writing Section
  const renderWriting = () => (
    <View style={[styles.topicContainer, { backgroundColor: '#F5CBA7', borderColor: '#D35400', borderWidth: 2 }]}>
      <View style={styles.contentHeader}>
        <Text style={[styles.topicTitle, { color: '#D35400' }]}>✍️ Essay Writing</Text>
        <Text style={styles.contentHeaderEmoji}>📝</Text>
      </View>
      <View style={styles.writingPrompts}>
        <View style={styles.writingPromptHeader}>
          <Text style={[styles.writingPromptTitle, { color: '#D35400' }]}>Essay Topics:</Text>
          <Text style={styles.writingPromptHeaderEmoji}>✨</Text>
        </View>
        {compositionTopics.map((item, index) => (
          <View key={index} style={[styles.writingPromptCard, { backgroundColor: compositionColors[index % compositionColors.length] }]}>
            <Text style={styles.writingPromptEmoji}>{item.emoji}</Text>
            <Text style={styles.writingPrompt}>{item.topic}</Text>
            <Text style={styles.writingPromptCardEmoji}>✏️</Text>
          </View>
        ))}
      </View>
      <View style={styles.writingArea}>
        <View style={styles.writingLabelHeader}>
          <Text style={[styles.writingLabel, { color: '#D35400' }]}>Write Your Essay:</Text>
          <Text style={styles.writingLabelEmoji}>📝</Text>
        </View>
        <TextInput
          style={[styles.writingInput, { backgroundColor: '#FFF5EE', borderColor: '#D35400', color: '#2D3436' }]}
          multiline
          numberOfLines={12}
          placeholder="Write your essay here... (Minimum 200 words)"
          placeholderTextColor="#B2BEC3"
          value={userAnswer}
          onChangeText={setUserAnswer}
        />
        <View style={styles.wordCount}>
          <Text style={[styles.wordCountText, { color: '#D35400' }]}>
            Words: {userAnswer.split(' ').filter(w => w.length > 0).length}
          </Text>
          <Text style={styles.wordCountEmoji}>📊</Text>
        </View>
        <TouchableOpacity style={[styles.submitButton, { backgroundColor: '#D35400' }]}>
          <Text style={styles.submitButtonText}>Submit Essay</Text>
          <Text style={styles.submitButtonEmoji}>✅</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  // Render Composition Section
  const renderComposition = () => (
    <View style={[styles.topicContainer, { backgroundColor: '#A3E4D7', borderColor: '#27AE60', borderWidth: 2 }]}>
      <View style={styles.contentHeader}>
        <Text style={[styles.topicTitle, { color: '#27AE60' }]}>📝 Composition</Text>
        <Text style={styles.contentHeaderEmoji}>📝</Text>
      </View>
      <View style={styles.compositionTips}>
        <View style={styles.compositionTipHeader}>
          <Text style={[styles.compositionTipTitle, { color: '#27AE60' }]}>✍️ Essay Writing Structure:</Text>
          <Text style={styles.compositionTipEmoji}>📚</Text>
        </View>
        <View style={[styles.compositionTip, { backgroundColor: '#82E0AA' }]}>
          <Text style={styles.compositionTipNumber}>1️⃣</Text>
          <Text style={[styles.compositionTipText, { color: '#2D3436' }]}>Introduction: Hook the reader, state your thesis</Text>
        </View>
        <View style={[styles.compositionTip, { backgroundColor: '#58D68D' }]}>
          <Text style={styles.compositionTipNumber}>2️⃣</Text>
          <Text style={[styles.compositionTipText, { color: '#2D3436' }]}>Body Paragraph 1: Main point with evidence</Text>
        </View>
        <View style={[styles.compositionTip, { backgroundColor: '#82E0AA' }]}>
          <Text style={styles.compositionTipNumber}>3️⃣</Text>
          <Text style={[styles.compositionTipText, { color: '#2D3436' }]}>Body Paragraph 2: Supporting argument</Text>
        </View>
        <View style={[styles.compositionTip, { backgroundColor: '#58D68D' }]}>
          <Text style={styles.compositionTipNumber}>4️⃣</Text>
          <Text style={[styles.compositionTipText, { color: '#2D3436' }]}>Body Paragraph 3: Counter-argument or additional point</Text>
        </View>
        <View style={[styles.compositionTip, { backgroundColor: '#82E0AA' }]}>
          <Text style={styles.compositionTipNumber}>5️⃣</Text>
          <Text style={[styles.compositionTipText, { color: '#2D3436' }]}>Conclusion: Summarize and restate thesis</Text>
        </View>
      </View>
      
      <View style={styles.essayTopics}>
        <View style={styles.essayTopicsHeader}>
          <Text style={[styles.essayTopicsTitle, { color: '#27AE60' }]}>🎯 Essay Topics:</Text>
          <Text style={styles.essayTopicsEmoji}>✨</Text>
        </View>
        {compositionTopics.map((item, index) => (
          <TouchableOpacity key={index} style={[styles.essayTopicCard, { backgroundColor: compositionColors[index % compositionColors.length] }]}>
            <Text style={styles.essayTopicEmoji}>{item.emoji}</Text>
            <Text style={styles.essayTopicText}>{item.topic}</Text>
            <Text style={styles.essayTopicCardEmoji}>📝</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  // Render Speaking Section
  const renderSpeaking = () => (
    <View style={[styles.topicContainer, { backgroundColor: '#F9E79F', borderColor: '#E67E22', borderWidth: 2 }]}>
      <View style={styles.contentHeader}>
        <Text style={[styles.topicTitle, { color: '#E67E22' }]}>🗣️ Public Speaking</Text>
        <Text style={styles.contentHeaderEmoji}>🎤</Text>
      </View>
      <View style={styles.speakingTopics}>
        {speakingTopics.map((item, index) => (
          <View key={index} style={[styles.speakingCard, { backgroundColor: speakingColors[index % speakingColors.length] }]}>
            <Text style={styles.speakingEmoji}>{item.emoji}</Text>
            <Text style={[styles.speakingTopic, { color: '#FFFFFF' }]}>{item.topic}</Text>
            <Text style={styles.speakingCardEmoji}>🗣️</Text>
          </View>
        ))}
      </View>
      <View style={[styles.speakingTips, { backgroundColor: '#FAD7A1' }]}>
        <View style={styles.speakingTipsHeader}>
          <Text style={[styles.speakingTipsTitle, { color: '#7D6608' }]}>💡 Public Speaking Tips:</Text>
          <Text style={styles.speakingTipsEmoji}>🎯</Text>
        </View>
        <Text style={[styles.speakingTip, { color: '#7D6608' }]}>• Know your audience and topic thoroughly</Text>
        <Text style={[styles.speakingTip, { color: '#7D6608' }]}>• Structure your speech with a clear beginning, middle, and end</Text>
        <Text style={[styles.speakingTip, { color: '#7D6608' }]}>• Use examples and stories to make your points memorable</Text>
        <Text style={[styles.speakingTip, { color: '#7D6608' }]}>• Practice your speech multiple times</Text>
        <Text style={[styles.speakingTip, { color: '#7D6608' }]}>• Use confident body language and eye contact</Text>
        <Text style={[styles.speakingTip, { color: '#7D6608' }]}>• Speak clearly and at a moderate pace</Text>
        <Text style={[styles.speakingTip, { color: '#7D6608' }]}>• Engage your audience with questions</Text>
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
          title={"Class 5 English"}
          subtitle={"Master the English language!"}
          levelLabel="CLASS 5"
          onBack={handleBack}
          rightActions={<SubjectHeaderDoneButton classKey="class5" subjectKey="english" subjectName="Class 5 English" />}
          stats={[
            { icon: '', label: '📚 Grammar & Words' },
            { icon: '', label: '✨ Reading Fun' },
            { icon: '⭐', label: 'Class 5' },
          ]}
        />

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.scrollContent, { paddingBottom: 40 }]}>
          <SubjectProgressBanner classKey="class5" subjectKey="english" subjectName="English" />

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
              const chipColor = topic.color || '#6C3483';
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
                    if (topic.id === 'grammar') {
                      setCurrentQuestion(0);
                      setScore(0);
                      setShowAnswer(false);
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
                      <Text style={styles.headingDescText}>{topic.desc || `Explore ${topic.name} grammar and language activities.`}</Text>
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
          title={"Class 5 English"}
          subtitle={"Master the English language!"}
          levelLabel="CLASS 5"
          onBack={handleBack}
          rightActions={<SubjectHeaderDoneButton classKey="class5" subjectKey="english" subjectName="Class 5 English" />}
          stats={[
            { icon: '', label: '📚 Grammar & Words' },
            { icon: '', label: '✨ Reading Fun' },
            { icon: '⭐', label: 'Class 5' },
          ]}
        />

      <ScrollView 
        contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max((bottomInset || 0) + 20, 36) }]}
        showsVerticalScrollIndicator={false}
      >
        <SubjectProgressBanner classKey="class5" subjectKey="english" subjectName="English" />
                {/* Breadcrumb Bar */}
        <View style={styles.breadcrumbBar}>
          <TouchableOpacity
            style={styles.breadcrumbBackPill}
            onPress={() => {
              Vibration.vibrate(8);
              setSelectedTopic(null);
            }}
          >
            <Icon name="arrow-back" size={15} color="#6C3483" />
            <Text style={[styles.breadcrumbBackPillText, { color: '#6C3483' }]}>All Headings</Text>
          </TouchableOpacity>
          <Text style={styles.breadcrumbTopicInfo}>
            Heading {currentTopicIndex + 1} of {topics.length}: {currentTopic?.name}
          </Text>
        </View>


      {selectedTopic === 'grammar' && renderGrammar()}
      {selectedTopic === 'conditionals' && renderConditionals()}
      {selectedTopic === 'vocabulary' && renderVocabulary()}
      {selectedTopic === 'reading' && renderReading()}
      {selectedTopic === 'literature' && renderLiterature()}
      {selectedTopic === 'poetry' && renderPoetry()}
      {selectedTopic === 'writing' && renderWriting()}
      {selectedTopic === 'composition' && renderComposition()}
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
            classKey="class5"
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
            accentColor="#16A085"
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
    paddingHorizontal: 10,
    marginBottom: 12,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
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
    backgroundColor: '#EDE7F6',
    borderColor: '#A29BFE',
    borderWidth: 2.5,
    elevation: 5,
  },
  topicName: {
    fontSize: 15,
    color: '#636E72',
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
    color: '#F0F3F4',
    marginLeft: 4,
    marginBottom: 4,
    lineHeight: 18,
  },
  quizSectionBox: {
    marginTop: 15,
    paddingTop: 15,
    borderTopWidth: 1.5,
    borderTopColor: 'rgba(108,52,131,0.25)',
  },
  quizTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#F0F8FF',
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
    textAlign: 'center',
    marginBottom: 10,
  },
  questionText: {
    fontSize: 17,
    fontWeight: '600',
    marginBottom: 15,
    lineHeight: 23,
  },
  optionsContainer: {
    marginBottom: 10,
  },
  optionButton: {
    padding: 13,
    borderRadius: 10,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  optionEmoji: {
    fontSize: 18,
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
    fontSize: 16,
    color: '#FFFFFF',
    flex: 1,
    fontWeight: '600',
  },
  restartQuizBtn: {
    backgroundColor: '#6C3483',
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
  },
  passageCardEmoji: {
    fontSize: 24,
  },
  passageTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFD700',
    marginBottom: 8,
  },
  passageContent: {
    fontSize: 15,
    color: '#FFFFFF',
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
    padding: 8,
    borderRadius: 6,
    marginBottom: 6,
  },
  passageQuestionText: {
    fontSize: 14,
  },
  answerText: {
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 10,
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
  // Poetry Styles
  poemCard: {
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
  },
  poemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  poemCardEmoji: {
    fontSize: 20,
  },
  poemTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFD700',
    textAlign: 'center',
  },
  poemAuthor: {
    fontSize: 14,
    color: '#B8A9D4',
    textAlign: 'center',
    marginBottom: 10,
  },
  poemContent: {
    fontSize: 14,
    color: '#FFFFFF',
    lineHeight: 24,
    fontStyle: 'italic',
    marginBottom: 10,
  },
  poemMeaningBox: {
    padding: 12,
    borderRadius: 8,
  },
  poemMeaningHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  poemMeaningEmoji: {
    fontSize: 20,
  },
  poemMeaningTitle: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  poemMeaning: {
    fontSize: 14,
    color: '#2D3436',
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
  writingPromptCardEmoji: {
    fontSize: 16,
    marginLeft: 8,
  },
  writingPromptEmoji: {
    fontSize: 20,
    marginRight: 10,
  },
  writingPrompt: {
    fontSize: 14,
    color: '#FFFFFF',
    flex: 1,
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
    minHeight: 200,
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
  // Composition Styles
  compositionTips: {
    marginBottom: 15,
  },
  compositionTipHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  compositionTipEmoji: {
    fontSize: 20,
  },
  compositionTipTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  compositionTip: {
    flexDirection: 'row',
    padding: 10,
    borderRadius: 8,
    marginBottom: 6,
    alignItems: 'center',
  },
  compositionTipNumber: {
    fontSize: 16,
    marginRight: 10,
  },
  compositionTipText: {
    fontSize: 14,
    flex: 1,
  },
  essayTopics: {
    marginTop: 10,
  },
  essayTopicsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  essayTopicsEmoji: {
    fontSize: 20,
  },
  essayTopicsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  essayTopicCard: {
    flexDirection: 'row',
    padding: 12,
    borderRadius: 10,
    marginBottom: 8,
    alignItems: 'center',
  },
  essayTopicCardEmoji: {
    fontSize: 16,
    marginLeft: 8,
  },
  essayTopicEmoji: {
    fontSize: 20,
    marginRight: 10,
  },
  essayTopicText: {
    fontSize: 14,
    color: '#FFFFFF',
    flex: 1,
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
  speakingCardEmoji: {
    fontSize: 18,
    marginLeft: 8,
  },
  speakingEmoji: {
    fontSize: 24,
    marginRight: 12,
  },
  speakingTopic: {
    fontSize: 16,
    flex: 1,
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

export default Class5EnglishScreen;