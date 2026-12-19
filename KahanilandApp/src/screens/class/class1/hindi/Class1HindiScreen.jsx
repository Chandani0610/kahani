import SoundHelper from '../../../../utils/SoundHelper';
import classProgressService from '../../../../services/classProgressService';
import SubjectHeaderDoneButton from '../../../../components/SubjectHeaderDoneButton';
import ModernNurseryHeader from '../../../../components/ModernNurseryHeader';
import MascotFooterBanner from '../../../../components/MascotFooterBanner';
import SubjectProgressBanner from '../../../../components/SubjectProgressBanner';
import TopicUnlockBar from '../../../../components/TopicUnlockBar';
import { AnimatedPressable, FadeSlideIn } from '../../../../components/AnimatedUI';
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Vibration,
  StatusBar,
  BackHandler,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useScreenInsets } from '../../../../hooks/useScreenInsets';
import { moderateScale } from '../../../../utils/responsive';


const HINDI_MATRAS = [
  { matra: 'ा', name: 'आ की मात्रा', example: 'आम 🥭', color: '#EF4444' },
  { matra: 'ि', name: 'इ की मात्रा', example: 'किताब 📖', color: '#F59E0B' },
  { matra: 'ी', name: 'ई की मात्रा', example: 'मछली 🐟', color: '#10B981' },
  { matra: 'ु', name: 'उ की मात्रा', example: 'गुलाब 🌹', color: '#0EA5E9' },
  { matra: 'ू', name: 'ऊ की मात्रा', example: 'फूल 🌸', color: '#8B5CF6' },
  { matra: 'े', name: 'ए की मात्रा', example: 'सेब 🍎', color: '#EC4899' },
  { matra: 'ै', name: 'ऐ की मात्रा', example: 'थैला 👜', color: '#14B8A6' },
  { matra: 'ो', name: 'ओ की मात्रा', example: 'मोर 🦚', color: '#6366F1' },
  { matra: 'ौ', name: 'औ की मात्रा', example: 'पौधा 🌱', color: '#D97706' },
];

const AKSHAR_WORD_GROUPS = [
  { title: 'दो अक्षर वाले शब्द', words: ['घर', 'नल', 'बस', 'फल', 'जग', 'रथ'], color: '#0EA5E9' },
  { title: 'तीन अक्षर वाले शब्द', words: ['कमल', 'मटर', 'कलम', 'सड़क', 'नमक', 'शहद'], color: '#10B981' },
  { title: 'चार अक्षर वाले शब्द', words: ['अजगर', 'बरगद', 'थर्मस', 'कटहल', 'उपवन', 'अदरक'], color: '#8B5CF6' },
];

const VILOM_WORDS = [
  { a: 'दिन', b: 'रात', emoji: '☀️🌙' },
  { a: 'बड़ा', b: 'छोटा', emoji: '🐘🐭' },
  { a: 'हँसना', b: 'रोना', emoji: '😊😢' },
  { a: 'ऊपर', b: 'नीचे', emoji: '⬆️⬇️' },
];

const SAMANARTHI_WORDS = [
  { a: 'सूर्य', b: 'सूरज', emoji: '☀️' },
  { a: 'जल', b: 'पानी', emoji: '💧' },
  { a: 'फूल', b: 'पुष्प', emoji: '🌸' },
  { a: 'घर', b: 'गृह', emoji: '🏠' },
];

const HINDI_FILL_PUZZLES = [
  { prompt: '🍎 अ _ र', answer: 'ना', options: ['ना', 'म', 'ल'], full: 'अनार' },
  { prompt: '🪷 क _ ल', answer: 'म', options: ['म', 'र', 'ज'], full: 'कमल' },
  { prompt: '🥭 आ _', answer: 'म', options: ['म', 'ल', 'न'], full: 'आम' },
];

const HINDI_11_TO_20 = [
  '११ ग्यारह', '१२ बारह', '१३ तेरह', '१४ चौदह', '१५ पंद्रह',
  '१६ सोलह', '१७ सत्रह', '१८ अठारह', '१९ उन्नीस', '२० बीस',
];

const Class1HindiScreen = ({ navigation, route }) => {
  const { statusBarHeight, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const [selectedTopic, setSelectedTopic] = useState(route?.params?.topicId || null);
  const [completedTopics, setCompletedTopics] = useState([]);

  // Hardware back button support: when inside a topic page, return to main headings overview
  useEffect(() => {
    if (!selectedTopic) return;
    const onBackPress = () => {
      setSelectedTopic(null);
      return true;
    };
    const sub = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => sub.remove();
  }, [selectedTopic]);

  // Varnamala practice states
  const [currentLetterIndex, setCurrentLetterIndex] = useState(0);
  const [typedLetter, setTypedLetter] = useState('');
  const [completedLetters, setCompletedLetters] = useState([]);
  const [showAnswer, setShowAnswer] = useState(false);
  const [varnamalaFilter, setVarnamalaFilter] = useState('all'); // 'all' | 'swar' | 'vyanjan'
  const [selectedMatraIdx, setSelectedMatraIdx] = useState(0);
  const [hindiFillAns, setHindiFillAns] = useState({});
  const [storyQuizAns, setStoryQuizAns] = useState(null);

  // Load completed topics on mount
  useEffect(() => {
    let isMounted = true;
    classProgressService.getCompletedTopics('class1', 'hindi').then((topics) => {
      if (isMounted && Array.isArray(topics)) {
        setCompletedTopics(topics);
      }
    });
    return () => { isMounted = false; };
  }, []);
  const handleBack = () => {
    Vibration.vibrate(10);
    navigation.goBack();
  };


  const isTopicLocked = (index, topicId) => {
    if (index === 0) return false;
    const tid = String(topicId);
    if (completedTopics.includes(tid)) return false;
    const prevTopic = topics[index - 1];
    if (!prevTopic) return false;
    return !completedTopics.includes(String(prevTopic.id));
  };
  const topics = [
    {
      id: 'varnamala',
      name: 'वर्णमाला सीखो',
      hindiName: 'अक्षर ज्ञान',
      icon: 'abc',
      emoji: '🔤',
      color: '#FF6B6B',
      gradient: ['#FF6B6B', '#FF8E53'],
      description: 'अ से ह तक वर्णमाला के सभी अक्षर पहचानो, बोलो और सुंदर लेखन का अभ्यास करो।',
      highlight: 'स्वर और व्यंजन • सचित्र वर्णमाला • लेखन अभ्यास',
    },
    {
      id: 'words',
      name: 'सरल शब्द',
      hindiName: '२-३ अक्षरों के शब्द',
      icon: 'text-fields',
      emoji: '🥭',
      color: '#4ECDC4',
      gradient: ['#4ECDC4', '#2BCBBA'],
      description: 'घर, नल, बस, फल जैसे सरल और प्यारे शब्दों को चित्र और अर्थ के साथ सीखो।',
      highlight: 'चित्र व शब्द • शब्द अर्थ • रोज़मर्रा के शब्द',
    },
    {
      id: 'sentences',
      name: 'छोटे वाक्य',
      hindiName: 'बोलना व पढ़ना',
      icon: 'format-quote',
      emoji: '📖',
      color: '#45B7D1',
      gradient: ['#45B7D1', '#2D98DA'],
      description: 'सरल और मीठे वाक्य मिलकर पढ़ो और शुद्ध हिंदी में बोलना और समझना सीखो।',
      highlight: 'सुंदर वाक्य • पठन कौशल • ज्ञानवर्धक बातें',
    },
    {
      id: 'numbers',
      name: 'गिनती (१-१०)',
      hindiName: 'अंक व शब्द',
      icon: 'format-list-numbered',
      emoji: '🔟',
      color: '#A55EEA',
      gradient: ['#A55EEA', '#8854D0'],
      description: 'खेल-खेल में १ से १० तक गिनती उंगलियों पर गिनो और मज़ा करो।',
      highlight: '१ से १० गिनती • अंक व शब्द • उंगलियों पर गिनना',
    },
  ];

  const varnamala = [
    { hindi: 'अ', english: 'a', word: 'अ से अनार 🍎' },
    { hindi: 'आ', english: 'aa', word: 'आ से आम 🥭' },
    { hindi: 'इ', english: 'i', word: 'इ से इमली 🌿' },
    { hindi: 'ई', english: 'ee', word: 'ई से ईख 🎋' },
    { hindi: 'उ', english: 'u', word: 'उ से उल्लू 🦉' },
    { hindi: 'ऊ', english: 'oo', word: 'ऊ से ऊन 🧶' },
    { hindi: 'ए', english: 'e', word: 'ए से एड़ी 🦶' },
    { hindi: 'ऐ', english: 'ai', word: 'ऐ से ऐनक 👓' },
    { hindi: 'ओ', english: 'o', word: 'ओ से ओखली 🥣' },
    { hindi: 'औ', english: 'au', word: 'औ से औरत 👩' },
    { hindi: 'क', english: 'ka', word: 'क से कबूतर 🕊️' },
    { hindi: 'ख', english: 'kha', word: 'ख से खरगोश 🐰' },
    { hindi: 'ग', english: 'ga', word: 'ग से गमला 🪴' },
    { hindi: 'घ', english: 'gha', word: 'घ से घड़ी ⏰' },
    { hindi: 'च', english: 'cha', word: 'च से चम्मच 🥄' },
    { hindi: 'छ', english: 'chha', word: 'छ से छाता ☂️' },
    { hindi: 'ज', english: 'ja', word: 'ज से जग 🫖' },
    { hindi: 'झ', english: 'jha', word: 'झ से झंडा 🚩' },
    { hindi: 'ट', english: 'ta', word: 'ट से टमाटर 🍅' },
    { hindi: 'ठ', english: 'tha', word: 'ठ से ठठेरा 🔨' },
    { hindi: 'ड', english: 'da', word: 'ड से डमरू 🪘' },
    { hindi: 'ढ', english: 'dha', word: 'ढ से ढक्कन 📦' },
    { hindi: 'त', english: 'ta', word: 'त से तरबूज 🍉' },
    { hindi: 'थ', english: 'tha', word: 'थ से थर्मस 🍶' },
    { hindi: 'द', english: 'da', word: 'द से दवात 🖋️' },
    { hindi: 'ध', english: 'dha', word: 'ध से धनुष 🏹' },
    { hindi: 'न', english: 'na', word: 'न से नल 🚰' },
    { hindi: 'प', english: 'pa', word: 'प से पतंग 🪁' },
    { hindi: 'फ', english: 'pha', word: 'फ से फल 🍎' },
    { hindi: 'ब', english: 'ba', word: 'ब से बत्तख 🦆' },
    { hindi: 'भ', english: 'bha', word: 'भ से भालू 🐻' },
    { hindi: 'म', english: 'ma', word: 'म से मछली 🐟' },
    { hindi: 'य', english: 'ya', word: 'य से यज्ञ 🧘' },
    { hindi: 'र', english: 'ra', word: 'र से रथ 🎪' },
    { hindi: 'ल', english: 'la', word: 'ल से लट्टू 🪀' },
    { hindi: 'व', english: 'va', word: 'व से वक 🦩' },
    { hindi: 'श', english: 'sha', word: 'श से शलजम 🥗' },
    { hindi: 'ष', english: 'sha', word: 'ष से षट्कोण ⬡' },
    { hindi: 'स', english: 'sa', word: 'स से सेब 🍏' },
    { hindi: 'ह', english: 'ha', word: 'ह से हाथी 🐘' },
  ];

  const hindiWords = [
    { word: 'घर', emoji: '🏠', meaning: 'मेरा प्यारा घर (Home)' },
    { word: 'नल', emoji: '🚰', meaning: 'नल से टपका जल (Water Tap)' },
    { word: 'बस', emoji: '🚌', meaning: 'स्कूल की पीली बस (Bus)' },
    { word: 'फल', emoji: '🍎', meaning: 'ताज़ा मीठा फल (Fruit)' },
    { word: 'जल', emoji: '💧', meaning: 'शीतल निर्मल जल (Water)' },
    { word: 'कमल', emoji: '🪷', meaning: 'राष्ट्रीय फूल कमल (Lotus)' },
    { word: 'मटर', emoji: '🟢', meaning: 'मीठी हरी मटर (Peas)' },
    { word: 'कलम', emoji: '✒️', meaning: 'लिखने वाली कलम (Pen)' },
    { word: 'सड़क', emoji: '🛣️', meaning: 'सीधी लंबी सड़क (Road)' },
    { word: 'बत्तख', emoji: '🦆', meaning: 'पानी में तैरती बत्तख (Duck)' },
    { word: 'आम', emoji: '🥭', meaning: 'मीठा रसीला आम (Mango)' },
    { word: 'छाता', emoji: '☂️', meaning: 'बारिश का रंगीन छाता (Umbrella)' },
    { word: 'किताब', emoji: '📚', meaning: 'कहानियों की सुंदर किताब (Book)' },
    { word: 'फूल', emoji: '🌺', meaning: 'बगीचे का खुशबूदार फूल (Flower)' },
    { word: 'दूध', emoji: '🥛', meaning: 'ताकत देने वाला सफेद दूध (Milk)' },
    { word: 'रोटी', emoji: '🫓', meaning: 'गरमा-गरम गोल रोटी (Roti)' },
    { word: 'तितली', emoji: '🦋', meaning: 'रंग-बिरंगी नन्ही तितली (Butterfly)' },
    { word: 'सूरज', emoji: '☀️', meaning: 'सवेरे चमकता सूरज (Sun)' },
    { word: 'चिड़िया', emoji: '🐦', meaning: 'चीं-चीं गाती चिड़िया (Sparrow)' },
    { word: 'गुलाब', emoji: '🌹', meaning: 'लाल महकता गुलाब (Rose)' },
    { word: 'हाथी', emoji: '🐘', meaning: 'लंबी सूंड़ वाला हाथी (Elephant)' },
    { word: 'मछली', emoji: '🐟', meaning: 'जल की नटखट रानी (Fish)' },
    { word: 'पतंग', emoji: '🪁', meaning: 'आसमान में उड़ती पतंग (Kite)' },
    { word: 'सेब', emoji: '🍎', meaning: 'लाल मीठा रसीला सेब (Apple)' },
  ];

  const hindiNumbers = [
    { number: '१', word: 'एक', english: 'One', emoji: '☀️', desc: 'एक सूरज (One)' },
    { number: '२', word: 'दो', english: 'Two', emoji: '👀', desc: 'दो आँखें (Two)' },
    { number: '३', word: 'तीन', english: 'Three', emoji: '🛺', desc: 'तीन पहिये (Three)' },
    { number: '४', word: 'चार', english: 'Four', emoji: '🚗', desc: 'चार पहिये (Four)' },
    { number: '५', word: 'पाँच', english: 'Five', emoji: '🖐️', desc: 'पाँच उंगलियाँ (Five)' },
    { number: '६', word: 'छह', english: 'Six', emoji: '🎲', desc: 'छह बिंदियां (Six)' },
    { number: '७', word: 'सात', english: 'Seven', emoji: '🌈', desc: 'इंद्रधनुष के रंग (Seven)' },
    { number: '८', word: 'आठ', english: 'Eight', emoji: '🐙', desc: 'आठ पैर ऑक्टोपस (Eight)' },
    { number: '९', word: 'नौ', english: 'Nine', emoji: '💎', desc: 'नौ नगीने (Nine)' },
    { number: '१०', word: 'दस', english: 'Ten', emoji: '👐', desc: 'दोनों हाथों की उंगलियाँ (Ten)' },
  ];

  const hindiSentences = [
    { text: 'यह मेरा प्यारा घर है।', emoji: '🏡', tip: 'अपने घर के बारे में बोलो!' },
    { text: 'मुझे मीठा आम बहुत पसंद है।', emoji: '🥭', tip: 'आम फलों का राजा है!' },
    { text: 'हम रोज खुशी-खुशी स्कूल जाते हैं।', emoji: '🎒', tip: 'स्कूल में नए दोस्त बनते हैं!' },
    { text: 'तितली फूलों पर नाचती है।', emoji: '🌸', tip: 'तितली के सुंदर पंख होते हैं!' },
    { text: 'सूरज निकला, सवेरा हुआ।', emoji: '☀️', tip: 'सुबह उठकर नमस्ते बोलो!' },
    { text: 'अमन, नल पर जल भर।', emoji: '🚰', tip: 'दो अक्षर वाले सरल शब्द सीखो!' },
    { text: 'रमन अब घर चल।', emoji: '🏠', tip: 'बिना मात्रा का सरल वाक्य!' },
    { text: 'कलम पकड़ कर लिख।', emoji: '✒️', tip: 'सुंदर लिखावट बनाओ!' },
    { text: 'सड़क पर मत भाग।', emoji: '🛣️', tip: 'सड़क पर संभल कर चलो!' },
    { text: 'मटर और गाजर खा।', emoji: '🥕', tip: 'हरी सब्जियां सेहत बनाती हैं!' },
    { text: 'मछली जल की रानी है।', emoji: '🐟', tip: 'जीवन उसका पानी है!' },
    { text: 'चिड़िया चहक-चहक कर गाती है।', emoji: '🐦', tip: 'मीठा-मीठा गीत सुनाती है!' },
    { text: 'बारिश आई, छाता तान।', emoji: '☂️', tip: 'रिमझिम-रिमझिम बारिश की बूंदें!' },
    { text: 'माँ ने गरम-गरम हलवा बनाया।', emoji: '🍲', tip: 'माँ का प्यार सबसे मीठा!' },
    { text: 'पापा बाज़ार से खिलौने लाए।', emoji: '🧸', tip: 'खिलौनों से मिलकर खेलो!' },
    { text: 'हम सब मिलकर दीप जलाएंगे।', emoji: '🪔', tip: 'चारों ओर खुशियां फैलाएंगे!' },
  ];

  const currentLetter = varnamala[currentLetterIndex];

  const checkAndNext = () => {
    const trimmed = typedLetter.trim();
    if (!trimmed) {
      Alert.alert('अरे!', 'पहले नीचे बॉक्स में अक्षर लिखो ना!');
      return;
    }

    const isCorrect =
      trimmed === currentLetter.hindi ||
      trimmed.toLowerCase() === currentLetter.english.toLowerCase();

    if (!isCorrect) {
      setShowAnswer(true);
      Vibration.vibrate(20);
      // Sound silenced per user request
      Alert.alert(
        'फिर से कोशिश करो! 🌟',
        `आपने लिखा "${trimmed}". सही अक्षर है "${currentLetter.hindi}" (${currentLetter.english}).`
      );
      return;
    }

    Vibration.vibrate(10);
    // Sound silenced per user request
    if (!completedLetters.includes(currentLetterIndex)) {
      setCompletedLetters([...completedLetters, currentLetterIndex]);
    }

    setShowAnswer(false);
    setTypedLetter('');

    if (currentLetterIndex < varnamala.length - 1) {
      setCurrentLetterIndex(currentLetterIndex + 1);
    } else {
      Alert.alert('🎉 अरे वाह! शाबाश!', 'आपने पूरी वर्णमाला पूरी कर ली! बहुत बढ़िया!');
    }
  };

  const skipLetter = () => {
    Vibration.vibrate(5);
    setShowAnswer(false);
    setTypedLetter('');
    if (currentLetterIndex < varnamala.length - 1) {
      setCurrentLetterIndex(currentLetterIndex + 1);
    } else {
      Alert.alert('🎉 शाबाश!', 'वर्णमाला समाप्त हुई!');
    }
  };

  const resetPractice = () => {
    Vibration.vibrate(10);
    setCurrentLetterIndex(0);
    setTypedLetter('');
    setCompletedLetters([]);
    setShowAnswer(false);
  };

  const currentTopicConfig = topics.find((t) => t.id === selectedTopic);
  const currentTopicIndex = topics.findIndex((t) => t.id === selectedTopic);

  // ==============================================================
  // PAGE 1: MAIN HEADINGS OVERVIEW PAGE (when no lesson is selected)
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
        <View style={[styles.header, { minHeight: headerMinHeight, paddingTop: headerPaddingTop, paddingBottom: headerPaddingBottom, justifyContent: 'center' }]}>
          <ModernNurseryHeader
          title={"हिंदी सीखें मज़े से!"}
          subtitle={"अक्षर, शब्द, गिनती और प्यारे वाक्य 🌟"}
          levelLabel="CLASS 1"
          onBack={handleBack}
          rightActions={<SubjectHeaderDoneButton classKey="class1" subjectKey="hindi" subjectName="Class 1 Hindi" />}
          stats={[
            { icon: '', label: '🪔 हिंदी ज्ञान' },
            { icon: '', label: '📖 पठन अभ्यास' },
            { icon: '⭐', label: 'Class 1' },
          ]}
        />
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.scrollContent, { paddingBottom: 40 }]}>
          <SubjectProgressBanner classKey="class1" subjectKey="hindi" subjectName="Hindi" />

          {/* Section Heading Banner */}
          <FadeSlideIn offsetY={10} duration={260}>
          <View style={styles.menuIntroBanner}>
            <Text style={styles.menuIntroEmoji}>📚✨</Text>
            <View style={styles.menuIntroTextWrap}>
              <Text style={styles.menuIntroTitle}>हिंदी सीखने के मुख्य पाठ</Text>
              <Text style={styles.menuIntroSubtitle}>
                नीचे दिए गए किसी भी पाठ पर टैप करके उसका पेज खोलें:
              </Text>
            </View>
          </View>
          </FadeSlideIn>

          {/* 4 Main Headings Cards */}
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
                            पाठ {index + 1}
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

                  <View style={styles.headingCardFooter}>
                    <View style={styles.headingHighlightRow}>
                      <Text style={styles.headingHighlightText}>⭐ {topic.highlight}</Text>
                    </View>
                    <View style={[
                      styles.openPageBtn,
                      { backgroundColor: isLocked ? '#94A3B8' : (isCompleted ? '#10B981' : topic.color) }
                    ]}>
                      <Text style={styles.openPageBtnText}>
                        {isLocked ? 'Locked 🔒' : (isCompleted ? 'पुनरावलोकन ➔' : 'पाठ खोलें ➔')}
                      </Text>
                    </View>
                  </View>
                </AnimatedPressable></FadeSlideIn>
              );
            })}
          </View>
          <MascotFooterBanner
            prefix="Learn "
            keyword="Hindi"
            subtitle="with Joy!"
            rightEmoji="🪔"
            style={{ marginTop: 16, marginBottom: 8 }}
          />
        </ScrollView>
      </View>
    );
  }

  // ==============================================================
  // PAGE 2: DEDICATED HINDI TOPIC DETAIL PAGE (when a lesson is open)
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
      {/* Friendly Header */}
      <View style={[styles.header, { minHeight: headerMinHeight, paddingTop: headerPaddingTop, paddingBottom: headerPaddingBottom, justifyContent: 'center' }]}>
        <ModernNurseryHeader
          title={currentTopicConfig?.name}
          subtitle={currentTopicConfig?.description}
          levelLabel="CLASS 1"
          onBack={() => {
                Vibration.vibrate(10);
                setSelectedTopic(null);
              }}
          rightActions={<SubjectHeaderDoneButton classKey="class1" subjectKey="hindi" subjectName="Class 1 Hindi" />}
          stats={[
            { icon: '', label: '🪔 हिंदी ज्ञान' },
            { icon: '', label: '📖 पठन अभ्यास' },
            { icon: '⭐', label: 'Class 1' },
          ]}
        />
      </View>

      {/* Breadcrumb Bar */}
      <View style={styles.breadcrumbBar}>
        <TouchableOpacity
          style={styles.breadcrumbBackPill}
          onPress={() => {
            Vibration.vibrate(8);
            setSelectedTopic(null);
          }}
        >
          <Icon name="arrow-back" size={15} color="#FF6B6B" />
          <Text style={styles.breadcrumbBackPillText}>सभी पाठ</Text>
        </TouchableOpacity>
        <Text style={styles.breadcrumbTopicInfo}>
          पाठ {currentTopicIndex + 1} of {topics.length}: {currentTopicConfig?.name}
        </Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.scrollContent, { paddingBottom: 40 }]}>

        {/* 1. VARNAMALA PRACTICE */}
        {selectedTopic === 'varnamala' && (
          <View style={styles.contentContainer}>
            <View style={styles.sectionHeaderBox}>
              <Text style={styles.contentTitle}>🔤 खेल-खेल में वर्णमाला सीखो!</Text>
              <Text style={styles.contentSubDesc}>अक्षर देखो, बोलो और लिखो!</Text>
            </View>

            {/* Progress bar */}
            <View style={styles.progressBarContainer}>
              <View
                style={[
                  styles.progressBar,
                  { width: `${((currentLetterIndex + 1) / varnamala.length) * 100}%` },
                ]}
              />
            </View>
            <Text style={styles.progressText}>
              अक्षर {currentLetterIndex + 1} / {varnamala.length} (शाबाश!)
            </Text>

            {/* Current letter practice card */}
            <View style={styles.practiceCard}>
              <Text style={styles.practiceLabel}>इस अक्षर को पहचानो और लिखो:</Text>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => {
                  Vibration.vibrate(8);
                }}
                style={styles.bigLetterBox}
              >
                <Text style={styles.bigLetterText}>{currentLetter.hindi}</Text>
                <Text style={styles.bigLetterEnglish}>{currentLetter.english}</Text>
                <Text style={styles.bigLetterWord}>{currentLetter.word}</Text>

              </TouchableOpacity>

              <TextInput
                style={styles.practiceInput}
                placeholder="यहाँ लिखो..."
                placeholderTextColor="#A0AEC0"
                value={typedLetter}
                onChangeText={setTypedLetter}
                maxLength={4}
                textAlign="center"
                autoCorrect={false}
              />

              {showAnswer && (
                <Text style={styles.answerHint}>
                  सही उत्तर: {currentLetter.hindi} ({currentLetter.english})
                </Text>
              )}

              <View style={styles.buttonRow}>
                <TouchableOpacity style={[styles.actionButton, styles.skipButton]} onPress={skipLetter}>
                  <Icon name="skip-next" size={20} color="#FFF" />
                  <Text style={styles.actionButtonText}>अगला</Text>
                </TouchableOpacity>

                <TouchableOpacity style={[styles.actionButton, styles.nextButton]} onPress={checkAndNext}>
                  <Text style={styles.actionButtonText}>जाँचो व आगे बढ़ो</Text>
                  <Icon name="check" size={20} color="#FFF" />
                </TouchableOpacity>
              </View>

              <TouchableOpacity style={styles.resetButton} onPress={resetPractice}>
                <Icon name="refresh" size={18} color="#718096" />
                <Text style={styles.resetButtonText}>शुरू से खेलो</Text>
              </TouchableOpacity>
            </View>

            {/* स्वर / व्यंजन Filter */}
            <View style={styles.hindiFilterRow}>
              {[
                { id: 'all', label: 'सभी अक्षर' },
                { id: 'swar', label: 'स्वर (अ–औ)' },
                { id: 'vyanjan', label: 'व्यंजन (क–ह)' },
              ].map((tab) => (
                <TouchableOpacity
                  key={tab.id}
                  style={[styles.hindiFilterChip, varnamalaFilter === tab.id && styles.hindiFilterChipActive]}
                  onPress={() => { Vibration.vibrate(6); setVarnamalaFilter(tab.id); }}
                >
                  <Text style={[styles.hindiFilterText, varnamalaFilter === tab.id && styles.hindiFilterTextActive]}>
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* All letters grid */}
            <Text style={styles.subSectionTitle}>सभी अक्षर (टैप करके सीखो):</Text>
            <View style={styles.varnamalaGrid}>
              {varnamala.filter((_, idx) => {
                if (varnamalaFilter === 'swar') return idx < 10;
                if (varnamalaFilter === 'vyanjan') return idx >= 10;
                return true;
              }).map((item) => {
                const index = varnamala.findIndex((v) => v.hindi === item.hindi);
                const isDone = completedLetters.includes(index);
                const isCurrent = index === currentLetterIndex;
                return (
                  <TouchableOpacity
                    key={index}
                    onPress={() => {
                      Vibration.vibrate(6);
                      setCurrentLetterIndex(index);
                      setTypedLetter('');
                      setShowAnswer(false);
                      // Sound silenced per user request
                    }}
                    style={[
                      styles.letterBox,
                      isCurrent && styles.currentLetterBox,
                      isDone && styles.doneLetterBox,
                    ]}
                  >
                    {isDone && (
                      <View style={styles.checkBadge}>
                        <Icon name="check" size={10} color="#FFF" />
                      </View>
                    )}
                    <Text style={styles.letterText}>{item.hindi}</Text>
                    <Text style={styles.letterEnglish}>{item.english}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* मात्राएँ अभ्यास */}
            <View style={styles.hindiExtraCard}>
              <Text style={styles.hindiExtraTitle}>✨ मात्राएँ सीखो (Matras)</Text>
              <View style={styles.matraGrid}>
                {HINDI_MATRAS.map((m, idx) => (
                  <TouchableOpacity
                    key={m.name}
                    style={[
                      styles.matraChip,
                      { borderColor: m.color },
                      selectedMatraIdx === idx && { backgroundColor: m.color },
                    ]}
                    onPress={() => { Vibration.vibrate(6); setSelectedMatraIdx(idx); }}
                  >
                    <Text style={[styles.matraSym, { color: selectedMatraIdx === idx ? '#FFFFFF' : m.color }]}>
                      {m.matra}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <View style={styles.matraInfoPill}>
                <Text style={styles.matraInfoText}>
                  {HINDI_MATRAS[selectedMatraIdx].name} • उदाहरण: {HINDI_MATRAS[selectedMatraIdx].example}
                </Text>
              </View>
            </View>

            <View style={styles.hindiExtraCard}>
              <Text style={styles.hindiExtraTitle}>🔢 ११ से २० तक हिंदी गिनती</Text>
              <View style={styles.matraGrid}>
                {HINDI_11_TO_20.map((item) => (
                  <View key={item} style={styles.aksharWordPill}>
                    <Text style={styles.aksharWordText}>{item}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
        )}

        {/* 2. WORDS */}
        {selectedTopic === 'words' && (
          <View style={styles.contentContainer}>
            <View style={styles.sectionHeaderBox}>
              <Text style={styles.contentTitle}>🥭 प्यारे-प्यारे सरल शब्द</Text>
              <Text style={styles.contentSubDesc}>चित्र देखो, शब्द पढ़ो और मतलब जानो!</Text>
            </View>

            <View style={styles.wordsGrid}>
              {hindiWords.map((item, index) => (
                <TouchableOpacity
                  key={index}
                  activeOpacity={0.8}
                  onPress={() => {
                    Vibration.vibrate(8);
                  }}
                  style={styles.wordCard}
                >
                  <Text style={styles.wordEmoji}>{item.emoji}</Text>
                  <View style={styles.wordInfo}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Text style={styles.wordText}>{item.word}</Text>

                    </View>
                    <Text style={styles.wordMeaning}>{item.meaning}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>

            {/* दो, तीन व चार अक्षर वाले शब्द */}
            {AKSHAR_WORD_GROUPS.map((grp) => (
              <View key={grp.title} style={[styles.hindiExtraCard, { borderLeftWidth: 5, borderLeftColor: grp.color }]}>
                <Text style={[styles.hindiExtraTitle, { color: grp.color }]}>🔤 {grp.title}</Text>
                <View style={styles.matraGrid}>
                  {grp.words.map((w) => (
                    <View key={w} style={[styles.aksharWordPill, { borderColor: grp.color + '55' }]}>
                      <Text style={styles.aksharWordText}>{w}</Text>
                    </View>
                  ))}
                </View>
              </View>
            ))}

            {/* खाली स्थान भरो */}
            <View style={styles.hindiExtraCard}>
              <Text style={styles.hindiExtraTitle}>🧩 खाली स्थान भरो (शब्द बनाओ)</Text>
              {HINDI_FILL_PUZZLES.map((pz, idx) => {
                const chosen = hindiFillAns[idx];
                const ok = chosen === pz.answer;
                return (
                  <View key={pz.full} style={styles.hindiPuzzleRow}>
                    <Text style={styles.hindiPuzzlePrompt}>{ok ? pz.full : pz.prompt}</Text>
                    <View style={styles.hindiPuzzleOpts}>
                      {pz.options.map((opt) => (
                        <TouchableOpacity
                          key={opt}
                          style={[styles.hindiPuzzleBtn, chosen === opt && { backgroundColor: ok ? '#10B981' : '#EF4444' }]}
                          onPress={() => { Vibration.vibrate(6); setHindiFillAns((prev) => ({ ...prev, [idx]: opt })); }}
                        >
                          <Text style={[styles.hindiPuzzleBtnText, chosen === opt && { color: '#FFFFFF' }]}>{opt}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>
                );
              })}
            </View>

            {/* विलोम व समानार्थी शब्द */}
            <View style={styles.hindiExtraCard}>
              <Text style={styles.hindiExtraTitle}>🔄 विलोम शब्द (उल्टे अर्थ)</Text>
              <View style={styles.vilomGrid}>
                {VILOM_WORDS.map((v) => (
                  <View key={v.a} style={styles.vilomChip}>
                    <Text style={styles.vilomText}>{v.emoji} {v.a} ↔ {v.b}</Text>
                  </View>
                ))}
              </View>
              <Text style={[styles.hindiExtraTitle, { marginTop: 12 }]}>🌟 समानार्थी शब्द (एक जैसे अर्थ)</Text>
              <View style={styles.vilomGrid}>
                {SAMANARTHI_WORDS.map((s) => (
                  <View key={s.a} style={styles.vilomChip}>
                    <Text style={styles.vilomText}>{s.emoji} {s.a} = {s.b}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
        )}

        {/* 3. SENTENCES */}
        {selectedTopic === 'sentences' && (
          <View style={styles.contentContainer}>
            <View style={styles.sectionHeaderBox}>
              <Text style={styles.contentTitle}>📖 छोटे और मीठे वाक्य</Text>
              <Text style={styles.contentSubDesc}>आओ मिलकर जोर से पढ़ें!</Text>
            </View>

            {hindiSentences.map((sentence, index) => (
              <TouchableOpacity
                key={index}
                activeOpacity={0.8}
                onPress={() => {
                  Vibration.vibrate(8);
                }}
                style={styles.sentenceItem}
              >
                <Text style={styles.sentenceEmoji}>{sentence.emoji}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.sentenceText}>{sentence.text}</Text>
                  <Text style={styles.sentenceTip}>💡 {sentence.tip}</Text>
                </View>

              </TouchableOpacity>
            ))}

            {/* छोटी कविता */}
            <View style={styles.hindiExtraCard}>
              <Text style={styles.hindiExtraTitle}>🦋 छोटी कविता: तितली रानी</Text>
              <Text style={styles.poemText}>
                तितली उड़ी बस पर चढ़ी,{'\n'}
                सीट न मिली तो रोने लगी!{'\n'}
                ड्राइवर ने बोला आजा मेरे पास,{'\n'}
                तितली बोली हट बदमाश! 🦋✨
              </Text>
            </View>

            {/* छोटी कहानी + प्रश्न */}
            <View style={styles.hindiExtraCard}>
              <Text style={styles.hindiExtraTitle}>🐦 छोटी कहानी: प्यासा कौआ</Text>
              <Text style={styles.poemText}>
                एक कौआ बहुत प्यासा था। उसने घड़े में थोड़ा पानी देखा। उसने छोटे-छोटे कंकड़ घड़े में डाले। पानी ऊपर आ गया और कौए ने पानी पी लिया!
              </Text>
              <Text style={styles.storyQuestion}>प्रश्न: कौए ने घड़े में क्या डाला?</Text>
              <View style={styles.hindiPuzzleOpts}>
                {['पत्ते', 'कंकड़', 'फूल'].map((opt) => (
                  <TouchableOpacity
                    key={opt}
                    style={[
                      styles.hindiPuzzleBtn,
                      { flex: 1 },
                      storyQuizAns === opt && { backgroundColor: opt === 'कंकड़' ? '#10B981' : '#EF4444' },
                    ]}
                    onPress={() => { Vibration.vibrate(8); setStoryQuizAns(opt); }}
                  >
                    <Text style={[styles.hindiPuzzleBtnText, storyQuizAns === opt && { color: '#FFFFFF' }]}>{opt}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        )}

        {/* 4. NUMBERS */}
        {selectedTopic === 'numbers' && (
          <View style={styles.contentContainer}>
            <View style={styles.sectionHeaderBox}>
              <Text style={styles.contentTitle}>🔟 खेल-खेल में गिनती (१ से १०)</Text>
              <Text style={styles.contentSubDesc}>उंगलियों पर गिनो और मज़ा करो!</Text>
            </View>

            <View style={styles.numbersGrid}>
              {hindiNumbers.map((item, index) => (
                <TouchableOpacity
                  key={index}
                  activeOpacity={0.8}
                  onPress={() => {
                    Vibration.vibrate(8);
                  }}
                  style={styles.numberCard}
                >
                  <Text style={styles.numberEmoji}>{item.emoji}</Text>
                  <View style={styles.numberInfo}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Text style={styles.numberDigit}>{item.number}</Text>

                    </View>
                    <Text style={styles.numberWord}>{item.word}</Text>
                    <Text style={styles.numberDesc}>{item.desc}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}
      
        
        {selectedTopic && (
          <TopicUnlockBar
            classKey="class1"
            subjectKey="hindi"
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
            accentColor="#FF6B6B"
            canUnlock={
              completedTopics.includes(String(selectedTopic)) ||
              (selectedTopic === 'varnamala' ? (currentLetterIndex >= 1 || completedLetters.length > 0) : true)
            }
            contentProgress={
              selectedTopic === 'varnamala'
                ? { completed: Math.min(3, completedLetters.length || (currentLetterIndex + 1)), total: 3, label: 'Akshar Practiced' }
                : null
            }
            lockReason={
              selectedTopic === 'varnamala'
                ? 'Pehle kam se kam 3 akshar (वर्ण) seekhein aur practice karein!'
                : selectedTopic === 'shabd'
                ? 'Pehle kam se kam 3 shabd seekhein tabhi ginti unlock hogi!'
                : selectedTopic === 'ginti'
                ? 'Pehle ginti ke abhyas poore karein tabhi vakya unlock honge!'
                : 'Pehle is topic ki activities poori karein!'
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
    paddingBottom: 30,
  },
  header: {
    justifyContent: 'center',
    width: '100%',
    overflow: 'hidden',
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    elevation: 6,
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 10,
  },
  headerGradient: {
    minHeight: 112,
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 16,
    justifyContent: 'center',
  },
  backButton: {
    padding: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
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
    color: '#FF6B6B',
    fontSize: moderateScale(11),
    fontWeight: '800',
  },
  title: {
    fontSize: moderateScale(21),
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: moderateScale(12.5),
    color: '#FFF5F0',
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
    paddingHorizontal: 14,
    marginBottom: 8,
  },
  topicCard: {
    width: '48%',
    borderRadius: 16,
    marginBottom: 10,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    borderWidth: 2,
    borderColor: '#E2E8F0',
  },
  topicCardActive: {
    borderColor: '#FF6B6B',
    elevation: 4,
  },
  topicGradient: {
    paddingVertical: 12,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topicName: {
    color: '#2D3748',
    fontSize: moderateScale(13.5),
    fontWeight: '700',
  },
  topicNameActive: {
    color: '#FFFFFF',
  },
  contentContainer: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 14,
    padding: 16,
    borderRadius: 20,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    borderWidth: 1,
    borderColor: '#EDF2F7',
  },
  sectionHeaderBox: {
    alignItems: 'center',
    marginBottom: 14,
  },
  contentTitle: {
    fontSize: moderateScale(18),
    fontWeight: 'bold',
    color: '#2D3748',
    textAlign: 'center',
  },
  contentSubDesc: {
    fontSize: moderateScale(12.5),
    color: '#718096',
    marginTop: 2,
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: '#EDF2F7',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 6,
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#48BB78',
    borderRadius: 4,
  },
  progressText: {
    textAlign: 'center',
    color: '#718096',
    fontSize: moderateScale(11.5),
    fontWeight: '600',
    marginBottom: 12,
  },
  practiceCard: {
    backgroundColor: '#FFF9F5',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#FEEBC8',
  },
  practiceLabel: {
    fontSize: moderateScale(13),
    fontWeight: '600',
    color: '#C05621',
    marginBottom: 8,
  },
  bigLetterBox: {
    width: moderateScale(110),
    height: moderateScale(110),
    backgroundColor: '#FF6B6B',
    borderRadius: moderateScale(55),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    elevation: 4,
    shadowColor: '#FF6B6B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  bigLetterText: {
    fontSize: moderateScale(42),
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  bigLetterEnglish: {
    fontSize: moderateScale(13),
    color: '#FFF5F0',
    fontWeight: '700',
  },
  bigLetterWord: {
    fontSize: moderateScale(10.5),
    color: '#FFF8DC',
    marginTop: 2,
  },
  practiceInput: {
    width: '75%',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingVertical: 10,
    fontSize: moderateScale(22),
    color: '#2D3748',
    borderWidth: 2,
    borderColor: '#CBD5E0',
    marginBottom: 10,
  },
  answerHint: {
    fontSize: moderateScale(13),
    color: '#E53E3E',
    fontWeight: 'bold',
    marginBottom: 10,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    justifyContent: 'center',
    marginBottom: 8,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 14,
  },
  skipButton: {
    backgroundColor: '#A0AEC0',
  },
  nextButton: {
    backgroundColor: '#38A169',
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: moderateScale(13),
    marginHorizontal: 4,
  },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 6,
    marginTop: 4,
  },
  resetButtonText: {
    color: '#718096',
    fontSize: moderateScale(12),
    marginLeft: 4,
  },
  subSectionTitle: {
    fontSize: moderateScale(14),
    fontWeight: '700',
    color: '#2D3748',
    marginBottom: 10,
  },
  varnamalaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  letterBox: {
    width: '18%',
    aspectRatio: 1,
    backgroundColor: '#EDF2F7',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    position: 'relative',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  currentLetterBox: {
    borderColor: '#FF6B6B',
    backgroundColor: '#FFF5F5',
    transform: [{ scale: 1.05 }],
  },
  doneLetterBox: {
    backgroundColor: '#C6F6D5',
    borderColor: '#38A169',
  },
  checkBadge: {
    position: 'absolute',
    top: 2,
    right: 2,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#38A169',
    justifyContent: 'center',
    alignItems: 'center',
  },
  letterText: {
    fontSize: moderateScale(18),
    fontWeight: 'bold',
    color: '#2D3748',
  },
  letterEnglish: {
    fontSize: moderateScale(9),
    color: '#718096',
  },
  wordsGrid: {
    gap: 8,
  },
  wordCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F7FAFC',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  wordEmoji: {
    fontSize: moderateScale(30),
    marginRight: 12,
  },
  wordInfo: {
    flex: 1,
  },
  wordText: {
    fontSize: moderateScale(17),
    fontWeight: 'bold',
    color: '#2D3748',
  },
  wordMeaning: {
    fontSize: moderateScale(12),
    color: '#4A5568',
    marginTop: 2,
  },
  sentenceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F7FAFC',
    borderRadius: 14,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  sentenceEmoji: {
    fontSize: moderateScale(28),
    marginRight: 10,
  },
  sentenceText: {
    fontSize: moderateScale(15),
    fontWeight: '700',
    color: '#2D3748',
  },
  sentenceTip: {
    fontSize: moderateScale(11.5),
    color: '#718096',
    marginTop: 2,
  },
  numbersGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  numberCard: {
    width: '48%',
    backgroundColor: '#F7FAFC',
    borderRadius: 14,
    padding: 12,
    alignItems: 'center',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  numberEmoji: {
    fontSize: moderateScale(24),
    marginBottom: 4,
  },
  numberDigit: {
    fontSize: moderateScale(26),
    fontWeight: 'bold',
    color: '#FF6B6B',
  },
  numberWord: {
    fontSize: moderateScale(15),
    fontWeight: '700',
    color: '#2D3748',
  },
  numberDesc: {
    fontSize: moderateScale(11),
    color: '#718096',
    marginTop: 2,
  },
  rootContainer: {
    flex: 1,
    backgroundColor: '#ECE4FF',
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
  listenHintPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF7ED',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 8,
    gap: 4,
  },
  listenHintText: {
    fontSize: moderateScale(11),
    fontWeight: '700',
    color: '#EA580C',
  },
  hindiSpeakerPill: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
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
  hindiFilterRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 12,
    marginBottom: 8,
  },
  hindiFilterChip: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#FECACA',
    alignItems: 'center',
  },
  hindiFilterChipActive: {
    backgroundColor: '#EF4444',
    borderColor: '#EF4444',
  },
  hindiFilterText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#DC2626',
  },
  hindiFilterTextActive: {
    color: '#FFFFFF',
  },
  hindiExtraCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    marginTop: 12,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  hindiExtraTitle: {
    fontSize: 15.5,
    fontWeight: '900',
    color: '#1E293B',
    marginBottom: 10,
  },
  matraGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  matraChip: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1.5,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  matraSym: {
    fontSize: 22,
    fontWeight: '900',
  },
  matraInfoPill: {
    marginTop: 10,
    backgroundColor: '#F5F3FF',
    borderRadius: 12,
    padding: 10,
    alignItems: 'center',
  },
  matraInfoText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#5B21B6',
  },
  aksharWordPill: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  aksharWordText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#1E293B',
  },
  hindiPuzzleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  hindiPuzzlePrompt: {
    fontSize: 16,
    fontWeight: '900',
    color: '#1E293B',
  },
  hindiPuzzleOpts: {
    flexDirection: 'row',
    gap: 8,
  },
  hindiPuzzleBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
  },
  hindiPuzzleBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#334155',
  },
  vilomGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  vilomChip: {
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  vilomText: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#166534',
  },
  poemText: {
    fontSize: 14.5,
    lineHeight: 22,
    color: '#334155',
    backgroundColor: '#FFFBEB',
    padding: 12,
    borderRadius: 12,
    fontWeight: '600',
  },
  storyQuestion: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0F172A',
    marginTop: 10,
    marginBottom: 8,
  },
});

export default Class1HindiScreen;