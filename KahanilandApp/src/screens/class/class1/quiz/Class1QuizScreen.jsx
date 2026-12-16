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


const Class1QuizScreen = ({ navigation }) => {
  const { statusBarHeight, bottom: bottomInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [subjectFilter, setSubjectFilter] = useState('all');
  const { shakeStyle, triggerShake } = useShakeAnimation();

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
    { id: 'all', name: 'All', color: '#6C5CE7' },
    { id: 'english', name: 'English', color: '#FF6B6B' },
    { id: 'maths', name: 'Maths', color: '#4ECDC4' },
    { id: 'science', name: 'Science', color: '#45B7D1' },
    { id: 'social', name: 'Social', color: '#FF9F43' },
    { id: 'hindi', name: 'Hindi', color: '#FDCB6E' },
    { id: 'computer', name: 'Computer', color: '#A29BFE' },
  ];

  // Different colors for filter buttons when not selected
  const filterButtonColors = {
    all: '#EDE9FE',
    english: '#FEE2E2',
    maths: '#E0F2FE',
    science: '#DCFCE7',
    social: '#FFEDD5',
    hindi: '#FEF9C3',
    computer: '#F3E8FF'
  };

  const allQuestions = [
    // English Questions
    {
      subject: 'english',
      question: 'What is the first letter of the English alphabet?',
      options: ['A', 'B', 'C', 'Z'],
      correct: 0,
    },
    {
      subject: 'english',
      question: 'Which word rhymes with "Cat"?',
      options: ['Dog', 'Bat', 'Sun', 'Pen'],
      correct: 1,
    },
    {
      subject: 'english',
      question: 'What is the plural of "Book"?',
      options: ['Books', 'Bookes', 'Boking', 'Bookies'],
      correct: 0,
    },
    {
      subject: 'english',
      question: 'Which of these letters is a vowel?',
      options: ['K', 'E', 'M', 'T'],
      correct: 1,
    },
    {
      subject: 'english',
      question: 'Choose the correct article: ___ umbrella keeps us dry in rain.',
      options: ['An', 'A', 'Two', 'Of'],
      correct: 0,
    },
    {
      subject: 'english',
      question: 'What is the opposite of "Cold"?',
      options: ['Hot', 'Ice', 'Water', 'Snow'],
      correct: 0,
    },
    {
      subject: 'english',
      question: 'Which word rhymes with "Pin"?',
      options: ['Win', 'Hat', 'Cup', 'Box'],
      correct: 0,
    },
    {
      subject: 'english',
      question: 'Fill in the blank: The puppy wags ___ tail.',
      options: ['its', 'his', 'her', 'their'],
      correct: 0,
    },
    {
      subject: 'english',
      question: 'Which of the following is an action word (verb)?',
      options: ['Dance', 'Table', 'Bottle', 'House'],
      correct: 0,
    },
    {
      subject: 'english',
      question: 'What is the plural form of "Tree"?',
      options: ['Trees', 'Treez', 'Treees', 'Treing'],
      correct: 0,
    },
    // Maths Questions
    {
      subject: 'maths',
      question: 'What is 2 + 3?',
      options: ['4', '5', '6', '7'],
      correct: 1,
    },
    {
      subject: 'maths',
      question: 'How many sides does a triangle have?',
      options: ['2', '3', '4', '5'],
      correct: 1,
    },
    {
      subject: 'maths',
      question: 'What number comes right after 19?',
      options: ['18', '20', '21', '22'],
      correct: 1,
    },
    {
      subject: 'maths',
      question: 'How many fingers do you have on two hands?',
      options: ['5', '8', '10', '12'],
      correct: 2,
    },
    {
      subject: 'maths',
      question: 'Which number is greater: 15 or 8?',
      options: ['15', '8', 'Both are equal', 'None'],
      correct: 0,
    },
    {
      subject: 'maths',
      question: 'What is 7 - 4?',
      options: ['2', '3', '4', '5'],
      correct: 1,
    },
    {
      subject: 'maths',
      question: 'Which 3D shape looks like a round football?',
      options: ['Cube', 'Sphere', 'Cone', 'Cylinder'],
      correct: 1,
    },
    {
      subject: 'maths',
      question: 'How many corners does a circle have?',
      options: ['0', '1', '2', '4'],
      correct: 0,
    },
    {
      subject: 'maths',
      question: 'What is 10 + 6?',
      options: ['14', '15', '16', '17'],
      correct: 2,
    },
    {
      subject: 'maths',
      question: 'Which number comes between 13 and 15?',
      options: ['12', '14', '16', '17'],
      correct: 1,
    },
    // Science Questions
    {
      subject: 'science',
      question: 'Which animal gives us milk?',
      options: ['Dog', 'Cat', 'Cow', 'Lion'],
      correct: 2,
    },
    {
      subject: 'science',
      question: 'Which sense organ helps us see things?',
      options: ['Ears', 'Eyes', 'Nose', 'Hands'],
      correct: 1,
    },
    {
      subject: 'science',
      question: 'What is a baby dog called?',
      options: ['Kitten', 'Puppy', 'Calf', 'Cub'],
      correct: 1,
    },
    {
      subject: 'science',
      question: 'What gives us heat and light during the day?',
      options: ['Moon', 'Sun', 'Stars', 'Lamp'],
      correct: 1,
    },
    {
      subject: 'science',
      question: 'Which of these is a living thing?',
      options: ['Apple Tree', 'Toy Car', 'Pencil', 'School Bag'],
      correct: 0,
    },
    {
      subject: 'science',
      question: 'Which sense organ helps us taste yummy ice cream?',
      options: ['Ears', 'Nose', 'Tongue', 'Skin'],
      correct: 2,
    },
    {
      subject: 'science',
      question: 'How many colors are there in a rainbow?',
      options: ['5', '6', '7', '8'],
      correct: 2,
    },
    {
      subject: 'science',
      question: 'Which of these cannot breathe or grow?',
      options: ['Bird', 'Puppy', 'School Bag', 'Rose plant'],
      correct: 2,
    },
    {
      subject: 'science',
      question: 'What do green plants drink through their roots?',
      options: ['Milk', 'Water', 'Juice', 'Honey'],
      correct: 1,
    },
    {
      subject: 'science',
      question: 'What is the National Bird of India?',
      options: ['Peacock', 'Pigeon', 'Crow', 'Parrot'],
      correct: 0,
    },
    // Social Questions
    {
      subject: 'social',
      question: 'Who teaches us in school?',
      options: ['Doctor', 'Teacher', 'Pilot', 'Chef'],
      correct: 1,
    },
    {
      subject: 'social',
      question: 'Where do we go when we fall sick?',
      options: ['Park', 'Hospital', 'Cinema', 'Market'],
      correct: 1,
    },
    {
      subject: 'social',
      question: 'What is the National Flower of India?',
      options: ['Rose', 'Lotus', 'Marigold', 'Sunflower'],
      correct: 1,
    },
    {
      subject: 'social',
      question: 'How many colors are in the Indian National Flag?',
      options: ['2', '3', '4', '5'],
      correct: 1,
    },
    {
      subject: 'social',
      question: 'Which magic word should you say when someone gives you a gift?',
      options: ['Please', 'Thank You', 'Sorry', 'Excuse Me'],
      correct: 1,
    },
    {
      subject: 'social',
      question: 'In which room of our home is yummy food cooked?',
      options: ['Bedroom', 'Bathroom', 'Kitchen', 'Balcony'],
      correct: 2,
    },
    {
      subject: 'social',
      question: 'What should we say politely if we accidentally bump into someone?',
      options: ['Sorry', 'Thank You', 'Welcome', 'No'],
      correct: 0,
    },
    {
      subject: 'social',
      question: 'Who bravely puts out dangerous fire in an emergency?',
      options: ['Doctor', 'Firefighter', 'Postman', 'Teacher'],
      correct: 1,
    },
    {
      subject: 'social',
      question: 'Which festival is celebrated with glowing diyas and rangoli?',
      options: ['Holi', 'Diwali', 'Eid', 'Christmas'],
      correct: 1,
    },
    {
      subject: 'social',
      question: 'Where do children read colorful story books in school?',
      options: ['Playground', 'Library', 'Canteen', 'Bus'],
      correct: 1,
    },
    // Hindi Questions
    {
      subject: 'hindi',
      question: 'हिंदी वर्णमाला का पहला स्वर कौन सा है?',
      options: ['अ', 'क', 'ख', 'ग'],
      correct: 0,
    },
    {
      subject: 'hindi',
      question: '"आम" (Mango) शब्द में कौन सी मात्रा है?',
      options: ['आ की मात्रा', 'इ की मात्रा', 'उ की मात्रा', 'कोई नहीं'],
      correct: 0,
    },
    {
      subject: 'hindi',
      question: '"फल" शब्द में कुल कितने अक्षर हैं?',
      options: ['1', '2', '3', '4'],
      correct: 1,
    },
    {
      subject: 'hindi',
      question: '"दिन" का उलटा (विलोम) शब्द क्या होता है?',
      options: ['सुबह', 'रात', 'शाम', 'दोपहर'],
      correct: 1,
    },
    {
      subject: 'hindi',
      question: 'दो अक्षर से मिलकर बना सरल शब्द कौन सा है?',
      options: ['कमल', 'घर', 'मटर', 'सड़क'],
      correct: 1,
    },
    {
      subject: 'hindi',
      question: '"न" से कौन सा शब्द बनता है?',
      options: ['नल', 'बस', 'रथ', 'जग'],
      correct: 0,
    },
    {
      subject: 'hindi',
      question: 'संख्या "५" को हिंदी शब्दों में क्या कहते हैं?',
      options: ['चार', 'पाँच', 'छह', 'सात'],
      correct: 1,
    },
    {
      subject: 'hindi',
      question: '"मछली जल की ____ है।" सही शब्द चुनो:',
      options: ['दोस्त', 'रानी', 'राजा', 'सहेली'],
      correct: 1,
    },
    {
      subject: 'hindi',
      question: 'सवेरे पूर्व दिशा से क्या निकलता है?',
      options: ['चाँद', 'सूरज', 'तारे', 'बादल'],
      correct: 1,
    },
    {
      subject: 'hindi',
      question: '"उपवन" शब्द में कुल कितने अक्षर हैं?',
      options: ['2', '3', '4', '5'],
      correct: 2,
    },
    // Computer Questions
    {
      subject: 'computer',
      question: 'Which computer part looks like a TV screen?',
      options: ['Mouse', 'Monitor', 'Keyboard', 'Printer'],
      correct: 1,
    },
    {
      subject: 'computer',
      question: 'Which part is called the Brain of the computer?',
      options: ['CPU', 'Monitor', 'Mouse', 'Speakers'],
      correct: 0,
    },
    {
      subject: 'computer',
      question: 'What do we use to type letters and numbers?',
      options: ['Mouse', 'Keyboard', 'Screen', 'Webcam'],
      correct: 1,
    },
    {
      subject: 'computer',
      question: 'Which device has a wheel and buttons to click?',
      options: ['Keyboard', 'Mouse', 'CPU', 'Microphone'],
      correct: 1,
    },
    {
      subject: 'computer',
      question: 'Which part of a computer prints pictures on paper?',
      options: ['Speakers', 'Printer', 'Mouse', 'Keyboard'],
      correct: 1,
    },
    {
      subject: 'computer',
      question: 'Which is the longest key on the computer keyboard?',
      options: ['Enter Key', 'Spacebar Key', 'Backspace Key', 'Shift Key'],
      correct: 1,
    },
    {
      subject: 'computer',
      question: 'Where do teachers and students use computers to study?',
      options: ['Swimming Pool', 'School & Computer Lab', 'Playground', 'Garden'],
      correct: 1,
    },
    {
      subject: 'computer',
      question: 'What should you do before touching the computer?',
      options: ['Eat snacks', 'Wash and dry hands', 'Pour water', 'Pull cables'],
      correct: 1,
    },
    {
      subject: 'computer',
      question: 'Which device is worn over ears to listen to sounds quietly?',
      options: ['Headphones', 'Printer', 'Monitor', 'Scanner'],
      correct: 0,
    },
    {
      subject: 'computer',
      question: 'A computer runs on which type of power?',
      options: ['Petrol', 'Electricity', 'Water', 'Wind'],
      correct: 1,
    },
  ];

  // Different colors for option buttons
  const optionColors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#A29BFE'
  ];

  const filteredQuestions = subjectFilter === 'all' 
    ? allQuestions 
    : allQuestions.filter(q => q.subject === subjectFilter);

  const totalQuestions = filteredQuestions.length;

  const getSubjectColor = (subject) => {
    const colors = {
      english: '#FF6B6B',
      maths: '#4ECDC4',
      science: '#45B7D1',
      social: '#FF9F43',
      hindi: '#FDCB6E',
      computer: '#A29BFE'
    };
    return colors[subject] || '#A29BFE';
  };

  const getSubjectBgColor = (subject) => {
    const colors = {
      english: '#FDF2F2',
      maths: '#E5F6FD',
      science: '#E8F5E9',
      social: '#FFF3E0',
      hindi: '#FFFBEA',
      computer: '#EDE7F6'
    };
    return colors[subject] || '#EDE7F6';
  };

  const handleAnswer = (index) => {
    if (selectedAnswer !== null) return;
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
      classProgressService.saveQuizProgress('class1', 'quiz', score, totalQuestions);
    }
  };

  const handleReset = () => {
    setCurrentQuestion(0);
    setScore(0);
    setSelectedAnswer(null);
    setShowResult(false);
  };

  const handleSubjectChange = (subjectId) => {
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
                <Text style={styles.gradeBadgeText}>CLASS 1 QUIZ 🧠</Text>
              </View>
              <Text style={styles.title}>Super Quiz Fun</Text>
              <Text style={styles.subtitle}>Test your knowledge across all subjects!</Text>
            </View>
            <SubjectHeaderDoneButton classKey="class1" subjectKey="quiz" subjectName="Class 1 Quiz" />
          </View>
        </LinearGradient>
        <ScrollView 
          style={styles.container}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max((bottomInset || 0) + 20, 40) }]}
          showsVerticalScrollIndicator={false}
        >
        <SubjectProgressBanner classKey="class1" subjectKey="quiz" subjectName="Super Quiz" />
          <View style={styles.noQuestionsContainer}>
            <Text style={styles.noQuestionsEmoji}>😕</Text>
            <Text style={styles.noQuestionsText}>No questions available for this subject</Text>
            <TouchableOpacity 
              style={[styles.backButtonAction, { backgroundColor: '#6C5CE7' }]}
              onPress={() => handleSubjectChange('all')}
            >
              <Text style={styles.backButtonActionText}>Show All Questions</Text>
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
                <Text style={styles.gradeBadgeText}>RESULT 🏆</Text>
              </View>
              <Text style={styles.title}>Quiz Complete! 🎉</Text>
              <Text style={styles.subtitle}>Here is how you performed!</Text>
            </View>
            <View style={styles.headerSpacer} />
          </View>
        </LinearGradient>
        <ScrollView 
          style={styles.container}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max((bottomInset || 0) + 20, 40) }]}
          showsVerticalScrollIndicator={false}
        >
          <FadeSlideIn offsetY={16} duration={360}>
          <View style={[styles.resultContainer, { 
            backgroundColor: '#FFFFFF',
            borderColor: subjectColor,
            borderWidth: 2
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
              <View style={[styles.statItem, { backgroundColor: '#E8F5E9', padding: 12, borderRadius: 16 }]}>
                <Text style={styles.statLabel}>Correct ✅</Text>
                <Text style={[styles.statValue, { color: '#4ECDC4' }]}>{score}</Text>
              </View>
              <View style={[styles.statItem, { backgroundColor: '#FFEBEE', padding: 12, borderRadius: 16 }]}>
                <Text style={styles.statLabel}>Wrong ❌</Text>
                <Text style={[styles.statValue, { color: '#FF6B6B' }]}>{totalQuestions - score}</Text>
              </View>
            </View>
            <AnimatedPressable style={[styles.resetQuizButton, { backgroundColor: subjectColor }]} scaleTo={0.95} onPress={handleReset}>
              <Text style={styles.resetQuizButtonText}>Try Again</Text>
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
        title="🧠 Class 1 Quiz"
        subtitle={`Question ${currentQuestion + 1} of ${totalQuestions} • Test Your Knowledge!`}
        levelLabel="CLASS 1"
        onBack={() => { try { SoundHelper.stop(); } catch (_) {} Vibration.vibrate(10); navigation.goBack(); }}
        rightActions={
          <SubjectHeaderDoneButton classKey="class1" subjectKey="quiz" subjectName="Class 1 Quiz" />
        }
        stats={[
          { icon: '📝', label: `${currentQuestion + 1}/${totalQuestions} Quiz` },
          { icon: '⭐', label: `${score} Score` },
          { icon: '🎯', label: `${Math.max(0, totalQuestions - (currentQuestion + 1))} Left` },
        ]}
      />

      {/* Subject Filter Bar (LKG Bar Style) */}
      <View style={styles.lkgLangBarContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {subjects.map((subject) => (
            <TouchableOpacity
              key={subject.id}
              style={[
                styles.lkgCatChip,
                subjectFilter === subject.id && styles.lkgCatChipActive,
              ]}
              onPress={() => handleSubjectChange(subject.id)}
            >
              <Text
                style={[
                  styles.lkgCatChipText,
                  subjectFilter === subject.id && styles.lkgCatChipTextActive,
                ]}
              >
                {subject.name}
              </Text>
            </TouchableOpacity>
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
        style={styles.container}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max((bottomInset || 0) + 24, 40) }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Question Arena Card (LKG Style) */}
        <View style={styles.lkgQuestionCard}>
          <View style={styles.lkgQuestionHeaderRow}>
            <View style={styles.lkgQBadgePill}>
              <Text style={styles.lkgQBadgeText}>{`Q ${currentQuestion + 1}/${totalQuestions}`}</Text>
            </View>
            <View style={[styles.lkgSubjectPill, { backgroundColor: subjectColor }]}>
              <Text style={styles.lkgSubjectPillText}>{currentSubject.toUpperCase()}</Text>
            </View>
          </View>

          <Text style={styles.lkgQuestionMainText}>
            {filteredQuestions[currentQuestion].question}
          </Text>
        </View>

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
                <AnimatedPressable
                  key={`${currentQuestion}_${index}`}
                  scaleTo={0.95}
                  style={[styles.lkgOptionTileWrapper, { shadowColor: badgePalette }]}
                  onPress={() => handleAnswer(index)}
                  disabled={selectedAnswer !== null}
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
                </AnimatedPressable>
              );
            })}
          </View>
        </View>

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
    color: '#6C5CE7',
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
    color: '#EDE9FE',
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
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  filterText: {
    fontSize: moderateScale(13),
    color: '#475569',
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
    borderWidth: 1.5,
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
    marginBottom: 12,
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
  },
  selectedOption: {
    borderWidth: 3,
    borderColor: '#FFFFFF',
    transform: [{ scale: 1.02 }],
  },
  correctOption: {
    backgroundColor: '#10B981',
    borderColor: '#059669',
  },
  wrongOption: {
    backgroundColor: '#EF4444',
    borderColor: '#DC2626',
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
  funFactBox: {
    backgroundColor: '#FFFBEA',
    borderWidth: 1,
    borderColor: '#FEF08A',
    padding: 14,
    borderRadius: 16,
    marginTop: 14,
  },
  funFactTitle: {
    fontSize: moderateScale(13.5),
    fontWeight: '800',
    color: '#B45309',
    marginBottom: 4,
  },
  funFactText: {
    fontSize: moderateScale(13),
    color: '#78350F',
    lineHeight: 19,
    fontWeight: '500',
  },
  resultContainer: {
    marginHorizontal: 16,
    marginTop: 10,
    padding: 24,
    borderRadius: 24,
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
  resultScore: {
    fontSize: moderateScale(48),
    fontWeight: '900',
    marginVertical: 4,
  },
  resultEmoji: {
    marginVertical: 12,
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
    justifyContent: 'space-around',
    width: '100%',
    marginVertical: 14,
    gap: 12,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statLabel: {
    fontSize: moderateScale(13),
    color: '#475569',
    fontWeight: '600',
  },
  statValue: {
    fontSize: moderateScale(24),
    fontWeight: '800',
    marginTop: 4,
  },
  resetQuizButton: {
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 20,
    marginTop: 10,
    elevation: 3,
  },
  resetQuizButtonText: {
    color: '#fff',
    fontSize: moderateScale(16),
    fontWeight: '800',
  },
  noQuestionsContainer: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 14,
    padding: 36,
    borderRadius: 24,
    alignItems: 'center',
    elevation: 2,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  noQuestionsEmoji: {
    fontSize: 52,
    marginBottom: 12,
  },
  noQuestionsText: {
    fontSize: moderateScale(16),
    color: '#475569',
    textAlign: 'center',
    marginBottom: 18,
    fontWeight: '600',
  },
  backButtonAction: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 18,
  },
  backButtonActionText: {
    color: '#fff',
    fontSize: moderateScale(14),
    fontWeight: '700',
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
  lkgCatChip: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 12,
    paddingVertical: 5.5,
    borderRadius: 14,
    marginRight: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  lkgCatChipActive: {
    backgroundColor: '#4F46E5',
    borderColor: '#4F46E5',
  },
  lkgCatChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },
  lkgCatChipTextActive: {
    color: '#FFFFFF',
    fontWeight: '800',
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
  lkgSubjectPill: {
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

export default Class1QuizScreen;