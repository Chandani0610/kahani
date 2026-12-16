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
  Animated,
  Vibration,
  BackHandler,
  StatusBar,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useScreenInsets } from '../../../../hooks/useScreenInsets';
import { moderateScale } from '../../../../utils/responsive';


const Class4HindiScreen = ({ navigation, route }) => {
  const { statusBarHeight, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const [selectedTopic, setSelectedTopic] = useState(route?.params?.topicId || null);
  const [completedTopics, setCompletedTopics] = useState([]);
  const [expandedItem, setExpandedItem] = useState(null);

  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    fadeAnim.setValue(0);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 400,
      useNativeDriver: true,
    }).start();
  }, [selectedTopic]);


  // Load completed topics on mount
  useEffect(() => {
    let isMounted = true;
    classProgressService.getCompletedTopics('class4', 'hindi').then((topics) => {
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
    { id: 'karak_class4', name: 'कारक व परसर्ग (८ भेद)', icon: 'account-tree', emoji: '⛓️', gradient: ['#FF6B6B', '#EE5A24'] },
    { id: 'upsarg_pratyay', name: 'उपसर्ग व प्रत्यय', icon: 'extension', emoji: '🧩', gradient: ['#6C5CE7', '#8E44AD'] },
    { id: 'visheshan', name: 'विशेषण (खूबी वाले शब्द)', icon: 'auto-awesome', emoji: '✨', gradient: ['#3498DB', '#2980B9'] },
    { id: 'kriya_kaal', name: 'क्रिया और काल', icon: 'schedule', emoji: '⏳', gradient: ['#00B894', '#00CEC9'] },
    { id: 'muhavare', name: 'चटपटे मुहावरे', icon: 'psychology', emoji: '💡', gradient: ['#E67E22', '#D35400'] },
    { id: 'anek_shabd', name: 'अनेक का एक शब्द', icon: 'format-quote', emoji: '🎯', gradient: ['#2ECC71', '#27AE60'] },
    { id: 'shuddh_ashuddh', name: 'सही वर्तनी (Spelling)', icon: 'spellcheck', emoji: '✍️', gradient: ['#9B59B6', '#8E44AD'] },
    { id: 'patra_lekhan', name: 'प्रार्थना पत्र लेखन', icon: 'mail', emoji: '✉️', gradient: ['#1ABC9C', '#16A085'] },
    { id: 'kavitaen', name: 'प्रेरक बाल कविताएँ', icon: 'music-note', emoji: '📜', gradient: ['#F39C12', '#D68910'] },
    { id: 'gadyansh', name: 'अपठित गद्यांश', icon: 'menu-book', emoji: '📖', gradient: ['#E74C3C', '#C0392B'] },
    { id: 'shabd_bhandar', name: 'विलोम व पर्यायवाची', icon: 'translate', emoji: '📚', gradient: ['#16A085', '#117A65'] },
  ];


  // 10. कारक और उनके चिह्न (Class 4 Core Hindi Grammar)
  const karakEightData = [
    { name: '१. कर्ता कारक (काम करने वाला)', sign: 'ने', example: 'रोहन ने सुंदर चित्र बनाया।', emoji: '👤', color: '#FF6B6B' },
    { name: '२. कर्म कारक (जिसपर असर पड़े)', sign: 'को', example: 'अध्यापक ने छात्र को समझाया।', emoji: '🎯', color: '#FF9F43' },
    { name: '३. करण कारक (काम का साधन/औज़ार)', sign: 'से / के द्वारा', example: 'मीना चम्मच से खीर खाती है।', emoji: '✒️', color: '#F1C40F' },
    { name: '४. संप्रदान कारक (जिसके लिए काम हो)', sign: 'को / के लिए', example: 'माँ बच्चे के लिए खिलौना लाई।', emoji: '🎁', color: '#2ECC71' },
    { name: '५. अपादान कारक (अलग होने पर)', sign: 'से (अलग होना)', example: 'पेड़ से मीठा आम नीचे गिरा।', emoji: '🍂', color: '#3498DB' },
    { name: '६. संबंध कारक (आपसी रिश्ता)', sign: 'का, के, की', example: 'यह आरव का प्यारा बस्ता है।', emoji: '🤝', color: '#9B59B6' },
    { name: '७. अधिकरण कारक (काम का स्थान/आधार)', sign: 'में, पर', example: 'चिड़िया पेड़ की डाल पर बैठी है।', emoji: '🏠', color: '#1ABC9C' },
    { name: '८. संबोधन कारक (पुकारना या बुलाना)', sign: 'हे! अरे!', example: 'अरे दोस्त! इधर तो आओ।', emoji: '📢', color: '#E74C3C' },
  ];

  // 11. उपसर्ग और प्रत्यय (Class 4 Core Hindi Grammar)
  const upsargData = [
    { prefix: 'अ- (अभाव/नही)', examples: ['अ + सत्य = असत्य', 'अ + ज्ञान = अज्ञान', 'अ + धर्म = अधर्म'] },
    { prefix: 'सु- (अच्छा/सुंदर)', examples: ['सु + पुत्र = सुपुत्र', 'सु + गंध = सुगंध', 'सु + विचार = सुविचार'] },
    { prefix: 'कु- (बुरा/खराब)', examples: ['कु + पुत्र = कुपुत्र', 'कु + संग = कुसंग', 'कु + कर्म = कुकर्म'] },
    { prefix: 'अन- (बिना/नहीं)', examples: ['अन + पढ़ = अनपढ़', 'अन + जान = अनजान', 'अन + देखा = अनदेखा'] },
    { prefix: 'उप- (समीप/छोटा)', examples: ['उप + वन = उपवन', 'उप + नाम = उपनाम', 'उप + मंत्री = उपमंत्री'] },
  ];

  const pratyayData = [
    { suffix: '-ता (भाव दर्शाना)', examples: ['सुंदर + ता = सुंदरता', 'मित्र + ता = मित्रता', 'सफल + ता = सफलता'] },
    { suffix: '-दार (युक्त होना)', examples: ['चमक + दार = चमकदार', 'दुकान + दार = दुकानदार', 'हवा + दार = हवादार'] },
    { suffix: '-आई (क्रिया से भाव)', examples: ['पढ़ + आई = पढ़ाई', 'लिख + आई = लिखाई', 'भल + आई = भलाई'] },
    { suffix: '-वान (वाला)', examples: ['धन + वान = धनवान', 'बल + वान = बलवान', 'गुण + वान = गुणवान'] },
  ];

  // 1. विशेषण (Child-Friendly Explanations)
  const visheshanTypes = [
    {
      type: 'गुणवाचक विशेषण (कैसा है?)',
      desc: 'जो शब्द किसी भी चीज़ का रंग, रूप, स्वाद या आकार बताते हैं।',
      examples: ['सुंदर फूल 🌸', 'मीठा आम 🥭', 'बहादुर सिपाही 💂', 'लाल सेब 🍎'],
      emoji: '🌸',
      color: '#FF6B6B',
    },
    {
      type: 'संख्यावाचक विशेषण (कितने हैं?)',
      desc: 'जो शब्द बताते हैं कि चीज़ें कितनी हैं (गिनती)।',
      examples: ['चार पुस्तकें 📚', 'दस रुपए 💵', 'कुछ बच्चे 👦', 'पहला स्थान 🥇'],
      emoji: '🔢',
      color: '#3498DB',
    },
    {
      type: 'परिमाणवाचक विशेषण (नाप-तौल कितना?)',
      desc: 'जो शब्द किसी चीज़ की मात्रा या वजन बताते हैं।',
      examples: ['दो लीटर दूध 🥛', 'एक किलो चीनी 🧂', 'थोड़ा सा पानी 💧'],
      emoji: '⚖️',
      color: '#E67E22',
    },
    {
      type: 'सार्वनामिक विशेषण (इशारे वाले शब्द)',
      desc: 'जो शब्द संज्ञा से पहले आकर उसकी तरफ इशारा करते हैं।',
      examples: ['वह लड़का मेरा दोस्त है 👉', 'यह हमारा प्यारा घर है 🏡'],
      emoji: '👉',
      color: '#2ECC71',
    },
  ];

  // 2. काल और क्रिया
  const kaalTypes = [
    {
      name: 'भूतकाल (Past - जो बीत गया)',
      def: 'जो काम पहले ही हो चुका है।',
      example: 'कल हमने मेला देखा था। मैंने सारा खाना खा लिया। 😋',
      emoji: '⏮️',
    },
    {
      name: 'वर्तमान काल (Present - जो अभी हो रहा है)',
      def: 'जो काम अभी इस समय चल रहा है।',
      example: 'बच्चे मैदान में खेल रहे हैं। हम हिंदी पढ़ रहे हैं। 📖',
      emoji: '▶️',
    },
    {
      name: 'भविष्यत काल (Future - जो कल होगा)',
      def: 'जो काम आने वाले कल में होगा।',
      example: 'कल हम चिड़ियाघर देखने जाएँगे। कल बारिश होगी। 🌧️',
      emoji: '⏭️',
    },
  ];

  const kriyaBhed = [
    {
      type: 'सकर्मक क्रिया (साथ में चीज़ हो)',
      desc: 'जिस काम के साथ कोई वस्तु जुड़ी हो (क्या खाया? क्या पढ़ा?)।',
      example: 'रोहन सेब खाता है। (खाया: सेब 🍎)',
    },
    {
      type: 'अकर्मक क्रिया (सीधा असर)',
      desc: 'जहाँ काम का असर सीधे करने वाले पर हो।',
      example: 'चिड़िया आकाश में उड़ती है। बच्चा हँस रहा है। 😄',
    },
  ];

  // 3. मुहावरे
  const muhavareList = [
    { phrase: 'आँखों का तारा होना', meaning: 'बहुत प्यारा होना', usage: 'रोहन अपनी दादी की आँखों का तारा है।', emoji: '⭐' },
    { phrase: 'नौ दो ग्यारह होना', meaning: 'तुरंत भाग जाना', usage: 'डंडा देखते ही नटखट बंदर नौ दो ग्यारह हो गया।', emoji: '🏃' },
    { phrase: 'दाँत खट्टे करना', meaning: 'पूरी तरह हरा देना', usage: 'भारतीय क्रिकेट टीम ने मैच में विरोधियों के दाँत खट्टे कर दिए।', emoji: '⚔️' },
    { phrase: 'फूला न समाना', meaning: 'बहुत अधिक खुश होना', usage: 'दौड़ प्रतियोगिता जीतने पर आरव फूला न समाया।', emoji: '😄' },
    { phrase: 'पीठ थपथपाना', meaning: 'शाबाशी देना', usage: 'अच्छे अंक लाने पर शिक्षक ने मेरी पीठ थपथपाई।', emoji: '👏' },
    { phrase: 'ईद का चाँद होना', meaning: 'बहुत दिनों बाद दिखाई देना', usage: 'अरे दोस्त! तुम तो बिल्कुल ईद का चाँद हो गए हो।', emoji: '🌙' },
    { phrase: 'हाथ बटाना', meaning: 'काम में मदद करना', usage: 'हमें घर के छोटे-छोटे कामों में माँ का हाथ बटाना चाहिए।', emoji: '🤝' },
  ];

  // 4. अनेक शब्दों के लिए एक शब्द
  const anekShabdList = [
    { anek: 'जो देश की सीमा पर रक्षा करता है', ek: 'सैनिक', emoji: '💂' },
    { anek: 'जो खेत में अन्न उगाता है', ek: 'किसान', emoji: '🌾' },
    { anek: 'जो बीमारों का इलाज करता है', ek: 'चिकित्सक (डॉक्टर)', emoji: '🩺' },
    { anek: 'जो बच्चों को अच्छी शिक्षा देता है', ek: 'शिक्षक (अध्यापक)', emoji: '👨‍🏫' },
    { anek: 'जो कभी न मरे', ek: 'अमर', emoji: '✨' },
    { anek: 'जो कक्षा में साथ में पढ़ता हो', ek: 'सहपाठी', emoji: '🎒' },
    { anek: 'प्रतिदिन होने वाला काम', ek: 'दैनिक', emoji: '📅' },
    { anek: 'सप्ताह में एक बार होने वाला', ek: 'साप्ताहिक', emoji: '🗓️' },
    { anek: 'वर्ष में एक बार आने वाला', ek: 'वार्षिक', emoji: '🎂' },
  ];

  // 5. शुद्ध-अशुद्ध वर्तनी
  const shuddhList = [
    { ashuddh: 'आर्शीवाद', shuddh: 'आशीर्वाद' },
    { ashuddh: 'कविइत्री', shuddh: 'कवयित्री' },
    { ashuddh: 'परिक्षा', shuddh: 'परीक्षा' },
    { ashuddh: 'उज्वल', shuddh: 'उज्ज्वल' },
    { ashuddh: 'त्यौहार', shuddh: 'त्योहार' },
    { ashuddh: 'विद्दालय', shuddh: 'विद्यालय' },
    { ashuddh: 'क्रपा', shuddh: 'कृपा' },
    { ashuddh: 'बिमारी', shuddh: 'बीमारी' },
  ];

  // 6. पत्र लेखन
  const patraFormat = {
    title: 'बीमारी के कारण २ दिन के अवकाश हेतु प्रार्थना पत्र (Leave Application)',
    format: `सेवा में,\nप्रधानाचार्य महोदय,\nकेंद्रीय विद्यालय, नई दिल्ली।\n\nविषय: दो दिन के अवकाश हेतु प्रार्थना पत्र।\n\nआदरणीय महोदय,\nसविनय निवेदन है कि मुझे कल रात से तेज़ बुखार आ गया है। डॉक्टर ने मुझे दो दिन आराम करने की सलाह दी है। इसलिए मैं विद्यालय आने में असमर्थ हूँ।\n\nकृपया मुझे दो दिन का अवकाश प्रदान करने की कृपा करें।\n\nधन्यवाद!\nआपका आज्ञाकारी शिष्य,\nनाम: अनमोल शर्मा\nकक्षा: ४ 'अ'`,
  };

  // 7. प्रेरक कविताएँ
  const kavitaenList = [
    {
      title: 'पुष्प की अभिलाषा 🌸',
      poet: 'माखनलाल चतुर्वेदी',
      lines:
        'चाह नहीं, मैं सुरबाला के गहनों में गूँथा जाऊँ,\nचाह नहीं, प्रेमी-माला में बिंध प्यारी को ललचाऊँ!\n\nमुझे तोड़ लेना वनमाली! उस पथ पर देना तुम फेंक,\nमातृभूमि पर शीश चढ़ाने जिस पथ जावें वीर अनेक!',
      meaning: 'फूल देश के वीर जवानों के चरणों में समर्पित होकर खुश होना चाहता है।',
    },
    {
      title: 'कोशिश करने वालों की कभी हार नहीं होती 🐜',
      poet: 'हरिवंश राय बच्चन',
      lines:
        'लहरों से डर कर नौका पार नहीं होती,\nकोशिश करने वालों की कभी हार नहीं होती!\nनन्हीं चींटी जब दाना लेकर चलती है,\nचढ़ती दीवारों पर, सौ बार फिसलती है।\nमन का विश्वास रगों में साहस भरता है,\nआखिर उसकी मेहनत बेकार नहीं होती,\nकोशिश करने वालों की कभी हार नहीं होती!',
      meaning: 'जो बच्चे कभी हिम्मत नहीं हारते और बार-बार कोशिश करते हैं, वे हमेशा जीतते हैं!',
    },
  ];

  // 8. अपठित गद्यांश
  const gadyanshPassage = {
    title: 'पेड़ हमारे सच्चे मित्र हैं 🌳',
    text:
      'पेड़ धरती का सबसे सुंदर उपहार हैं। वे हमें मीठे फल, सुंदर फूल, ठंडी छाया और लकड़ी देते हैं। सबसे बड़ी बात यह है कि पेड़ हमें साँस लेने के लिए ताज़ा ऑक्सीजन गैस देते हैं और गंदी हवा को साफ करते हैं। पेड़ों पर नन्हे पक्षी अपना घोंसला बनाते हैं। हमें अधिक से अधिक पेड़ लगाने चाहिए और उनकी प्यार से देखभाल करनी चाहिए।',
    questions: [
      { q: 'पेड़ हमें साँस लेने के लिए क्या देते हैं?', a: 'ताज़ा ऑक्सीजन गैस' },
      { q: 'पेड़ों पर कौन अपना घर बनाता है?', a: 'नन्हे पक्षी घोंसला बनाते हैं' },
      { q: 'हमें पेड़ों के लिए क्या करना चाहिए?', a: 'अधिक से अधिक पेड़ लगाने चाहिए और उनकी देखभाल करनी चाहिए' },
    ],
  };

  // 9. शब्द भंडार
  const shabdBhandar = {
    vilom: [
      { w: 'आशा', v: 'निराशा' },
      { w: 'आदर', v: 'अनादर' },
      { w: 'उचित', v: 'अनुचित' },
      { w: 'कोमल', v: 'कठोर' },
      { w: 'जय', v: 'पराजय' },
      { w: 'सुलभ', v: 'दुर्लभ' },
    ],
    paryay: [
      { w: 'अमृत', p: 'सुधा, पीयूष' },
      { w: 'अग्नि', p: 'आग, पावक' },
      { w: 'कमल', p: 'जलज, पंकज, सरोज' },
      { w: 'गंगा', p: 'भागीरथी, सुरसरि' },
      { w: 'चंद्रमा', p: 'चाँद, शशि, राकेश' },
    ],
  };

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
          title={"हिंदी व्याकरण व रचना"}
          subtitle={"विशेषण, काल, मुहावरे और पत्र लेखन ✨"}
          levelLabel="CLASS 4"
          onBack={handleBack}
          rightActions={<SubjectHeaderDoneButton classKey="class4" subjectKey="hindi" subjectName="Class 4 Hindi" />}
          stats={[
            { icon: '', label: '🪔 हिंदी ज्ञान' },
            { icon: '', label: '📖 पठन अभ्यास' },
            { icon: '⭐', label: 'Class 4' },
          ]}
        />

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.scrollContent, { paddingBottom: 40 }]}>
          <SubjectProgressBanner classKey="class4" subjectKey="hindi" subjectName="Hindi" />

          <View style={styles.menuIntroBanner}>
            <Text style={styles.menuIntroEmoji}>📖✨</Text>
            <View style={styles.menuIntroTextWrap}>
              <Text style={styles.menuIntroTitle}>हिंदी पाठ सूची</Text>
              <Text style={styles.menuIntroSubtitle}>नीचे दिए गए किसी भी पाठ पर टैप करके उसका पेज खोलें:</Text>
            </View>
          </View>

          <View style={styles.headingsCardList}>
            {topics.map((topic, index) => {
              const isLocked = isTopicLocked(index, topic.id);
              const isCompleted = completedTopics.includes(String(topic.id));
              const chipColor = topic.color || '#EE5A24';
              return (
                <TouchableOpacity
                  key={topic.id}
                  activeOpacity={0.88}
                  onPress={() => {
                    if (isLocked) {
                      const prevTopic = index > 0 ? topics[index - 1] : null;
                      classProgressService.showLockedTopicAlert(topic.name, prevTopic?.name || 'पिछला पाठ');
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
                      <Text style={styles.headingEmoji}>{isLocked ? '🔒' : (topic.emoji || '📖')}</Text>
                    </View>
                    <View style={styles.headingTitleCol}>
                      <View style={styles.headingBadgeRow}>
                        <View style={[styles.chapterPill, { backgroundColor: isLocked ? '#E2E8F0' : `${chipColor}20` }]}>
                          <Text style={[styles.chapterPillText, { color: isLocked ? '#64748B' : chipColor }]}>
                            पाठ {index + 1}
                          </Text>
                        </View>
                        {isCompleted ? (
                          <View style={styles.completedPill}>
                            <Icon name="check-circle" size={13} color="#10B981" />
                            <Text style={styles.completedPillText}>पूरा हुआ</Text>
                          </View>
                        ) : isLocked ? (
                          <View style={styles.lockedPill}>
                            <Icon name="lock" size={13} color="#94A3B8" />
                            <Text style={styles.lockedPillText}>लॉक्ड</Text>
                          </View>
                        ) : (
                          <View style={styles.openPill}>
                            <Text style={styles.openPillText}>▶️ पढ़ें</Text>
                          </View>
                        )}
                      </View>
                      <Text style={[styles.headingNameText, isLocked && { color: '#64748B' }]}>
                        {topic.name}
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
                        {isLocked ? 'लॉक्ड 🔒' : (isCompleted ? 'दोहराएं ➔' : 'पेज खोलें ➔')}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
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

  // PAGE 2: DEDICATED HINDI TOPIC DETAIL PAGE
return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#ECE4FF', '#F3EEFF', '#EDE6FF']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={StyleSheet.absoluteFillObject}
        pointerEvents="none"
      />
      <View style={styles.ambientCloudTopRight} pointerEvents="none" />
      <View style={styles.ambientCloudTopLeft} pointerEvents="none" />
      {/* Header */}
      <View style={[styles.header, { minHeight: headerMinHeight, paddingTop: headerPaddingTop, paddingBottom: headerPaddingBottom, justifyContent: 'center' }]}>
        <ModernNurseryHeader
          title={"हिंदी व्याकरण व रचना"}
          subtitle={"विशेषण, काल, मुहावरे और पत्र लेखन ✨"}
          levelLabel="CLASS 4"
          onBack={handleBack}
          rightActions={<SubjectHeaderDoneButton classKey="class4" subjectKey="hindi" subjectName="Class 4 Hindi" />}
          stats={[
            { icon: '', label: '🪔 हिंदी ज्ञान' },
            { icon: '', label: '📖 पठन अभ्यास' },
            { icon: '⭐', label: 'Class 4' },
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
          <Icon name="arrow-back" size={15} color="#EE5A24" />
          <Text style={[styles.breadcrumbBackPillText, { color: '#EE5A24' }]}>सभी पाठ</Text>
        </TouchableOpacity>
        <Text style={styles.breadcrumbTopicInfo}>
          पाठ {currentTopicIndex + 1} of {topics.length}: {currentTopic?.name}
        </Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <SubjectProgressBanner classKey="class4" subjectKey="hindi" subjectName="Hindi" />
        {/* Topics Scroll */}
        <View style={styles.topicSelectorWrapper}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.topicsScroll}>
            {topics.map((t, index) => {
              const isSelected = selectedTopic === t.id;
              const isLocked = isTopicLocked(index, t.id);
              const isCompleted = completedTopics.includes(String(t.id));
              return (
                <TouchableOpacity
                  key={t.id}
                  activeOpacity={0.8}
                  onPress={() => {
                    if (isLocked) {
                      const prevTopic = index > 0 ? topics[index - 1] : null;
                      classProgressService.showLockedTopicAlert(
                        t.name || 'Topic',
                        prevTopic?.name || 'Previous Topic'
                      );
                      return;
                    }
                    Vibration.vibrate(8);
                    setSelectedTopic(t.id);
                    if (typeof setExpandedItem === 'function') setExpandedItem(null);
                  }}
                  style={[styles.topicChip, isSelected && styles.topicChipActive, isLocked && { opacity: 0.62, borderColor: '#CBD5E1' }]}
                >
                  <LinearGradient
                    colors={isSelected ? t.gradient : ['#FFFFFF', '#FFFFFF']}
                    style={styles.topicChipGradient}
                  >
                    <Text style={styles.chipEmoji}>{isLocked ? '🔒' : t.emoji}</Text>
                    <Text style={[styles.chipText, isSelected && styles.chipTextActive, isLocked && { color: '#64748B' }]}>
                      {t.name} {isCompleted ? '✅' : (isLocked ? '🔒' : '')}
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Content Body */}
        <Animated.View style={[styles.contentCard, { opacity: fadeAnim }]}>
          {/* 10. KARAK */}
          {selectedTopic === 'karak_class4' && (
            <View>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>⛓️ कारक एवं उनके परसर्ग (८ भेद)</Text>
                <Text style={styles.sectionDesc}>
                  संज्ञा या सर्वनाम के जिस रूप से उसका संबंध वाक्य के अन्य शब्दों से जाना जाए, उसे कारक कहते हैं!
                </Text>
              </View>

              {karakEightData.map((item, idx) => (
                <View key={idx} style={[styles.infoCard, { borderLeftColor: item.color, borderLeftWidth: 4 }]}>
                  <View style={styles.cardHeaderRow}>
                    <Text style={styles.cardEmoji}>{item.emoji}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.cardTitle, { color: item.color }]}>{item.name}</Text>
                      <View style={{ backgroundColor: '#F1F5F9', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, alignSelf: 'flex-start', marginTop: 3 }}>
                        <Text style={{ fontSize: moderateScale(12), fontWeight: '800', color: '#1E293B' }}>विभक्ति चिह्न: "{item.sign}"</Text>
                      </View>
                    </View>
                  </View>
                  <Text style={[styles.cardDef, { marginTop: 6 }]}>
                    उदा: {item.example}
                  </Text>
                </View>
              ))}
            </View>
          )}

          {/* 11. UPSARG & PRATYAY */}
          {selectedTopic === 'upsarg_pratyay' && (
            <View>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>🧩 उपसर्ग (आगे) और प्रत्यय (पीछे)</Text>
                <Text style={styles.sectionDesc}>
                  उपसर्ग मूल शब्द के आगे जुड़ते हैं; प्रत्यय मूल शब्द के पीछे जुड़कर नया शब्द बनाते हैं!
                </Text>
              </View>

              <Text style={{ fontSize: moderateScale(15), fontWeight: '800', color: '#6C5CE7', marginBottom: 8 }}>
                ⬅️ मुख्य उपसर्ग (Prefix):
              </Text>
              {upsargData.map((item, idx) => (
                <View key={idx} style={[styles.infoCard, { borderLeftColor: '#6C5CE7', borderLeftWidth: 4, marginBottom: 8 }]}>
                  <Text style={{ fontSize: moderateScale(15), fontWeight: '900', color: '#6C5CE7' }}>{item.prefix}</Text>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 4 }}>
                    {item.examples.map((ex, eIdx) => (
                      <View key={eIdx} style={{ backgroundColor: '#EDE9FE', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, marginRight: 6, marginTop: 4 }}>
                        <Text style={{ fontSize: moderateScale(12), color: '#5B21B6', fontWeight: '700' }}>{ex}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              ))}

              <Text style={{ fontSize: moderateScale(15), fontWeight: '800', color: '#FF6B6B', marginTop: 12, marginBottom: 8 }}>
                ➡️ मुख्य प्रत्यय (Suffix):
              </Text>
              {pratyayData.map((item, idx) => (
                <View key={idx} style={[styles.infoCard, { borderLeftColor: '#FF6B6B', borderLeftWidth: 4, marginBottom: 8 }]}>
                  <Text style={{ fontSize: moderateScale(15), fontWeight: '900', color: '#FF6B6B' }}>{item.suffix}</Text>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 4 }}>
                    {item.examples.map((ex, eIdx) => (
                      <View key={eIdx} style={{ backgroundColor: '#FEE2E2', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, marginRight: 6, marginTop: 4 }}>
                        <Text style={{ fontSize: moderateScale(12), color: '#991B1B', fontWeight: '700' }}>{ex}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* 1. VISHESHAN */}
          {selectedTopic === 'visheshan' && (
            <View>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>✨ विशेषण मतलब खूबी बताने वाले सुपर-शब्द!</Text>
                <Text style={styles.sectionDesc}>
                  जो शब्द किसी भी चीज़, फल या दोस्त की अच्छाई, रंग या संख्या बताते हैं:
                </Text>
              </View>

              {visheshanTypes.map((item, idx) => (
                <View key={idx} style={[styles.infoCard, { borderLeftColor: item.color, borderLeftWidth: 4 }]}>
                  <View style={styles.cardHeaderRow}>
                    <Text style={styles.cardEmoji}>{item.emoji}</Text>
                    <Text style={styles.cardTitle}>{item.type}</Text>
                  </View>
                  <Text style={styles.cardDesc}>{item.desc}</Text>
                  <View style={styles.exampleBox}>
                    <Text style={styles.exampleLabel}>उदाहरण:</Text>
                    <View style={styles.tagWrap}>
                      {item.examples.map((ex, i) => (
                        <View key={i} style={styles.tag}>
                          <Text style={styles.tagText}>{ex}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* 2. KRIYA & KAAL */}
          {selectedTopic === 'kriya_kaal' && (
            <View>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>⏳ काम और समय का मजेदार चक्र!</Text>
                <Text style={styles.sectionDesc}>
                  काम किस समय हुआ—कल, आज या आने वाले कल?
                </Text>
              </View>

              <Text style={styles.subSectionTitle}>समय के तीन रूप (काल):</Text>
              {kaalTypes.map((k, idx) => (
                <View key={idx} style={styles.kaalCard}>
                  <View style={styles.cardHeaderRow}>
                    <Text style={styles.cardEmoji}>{k.emoji}</Text>
                    <Text style={styles.cardTitle}>{k.name}</Text>
                  </View>
                  <Text style={styles.cardDesc}>{k.def}</Text>
                  <Text style={styles.kaalExample}>💡 जैसे: {k.example}</Text>
                </View>
              ))}

              <Text style={[styles.subSectionTitle, { marginTop: 14 }]}>क्रिया के रूप:</Text>
              {kriyaBhed.map((kb, idx) => (
                <View key={idx} style={styles.kriyaCard}>
                  <Text style={styles.kriyaType}>{kb.type}</Text>
                  <Text style={styles.cardDesc}>{kb.desc}</Text>
                  <Text style={styles.kaalExample}>जैसे: {kb.example}</Text>
                </View>
              ))}
            </View>
          )}

          {/* 3. MUHAVARE */}
          {selectedTopic === 'muhavare' && (
            <View>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>💡 बातों के चटपटे मुहावरे!</Text>
                <Text style={styles.sectionDesc}>
                  मुहावरों से बातें बड़ी मजेदार और असरदार बन जाती हैं:
                </Text>
              </View>

              {muhavareList.map((m, idx) => (
                <View key={idx} style={styles.muhavareCard}>
                  <View style={styles.muhHeaderRow}>
                    <Text style={styles.cardEmoji}>{m.emoji}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.muhPhrase}>{m.phrase}</Text>
                      <Text style={styles.muhMeaning}>अर्थ: {m.meaning}</Text>
                    </View>
                  </View>
                  <View style={styles.muhUsageBox}>
                    <Text style={styles.muhUsageText}>वाक्य: "{m.usage}"</Text>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* 4. ANEK SHABD */}
          {selectedTopic === 'anek_shabd' && (
            <View>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>🎯 अनेक शब्दों के लिए एक शब्द</Text>
                <Text style={styles.sectionDesc}>
                  बड़ी बात को संक्षेप में एक सुंदर शब्द में कहना:
                </Text>
              </View>

              {anekShabdList.map((item, idx) => (
                <View key={idx} style={styles.anekItem}>
                  <Text style={styles.cardEmoji}>{item.emoji}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.anekDesc}>{item.anek}</Text>
                    <Text style={styles.anekResult}>👉 {item.ek}</Text>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* 5. SHUDDH ASHUDDH */}
          {selectedTopic === 'shuddh_ashuddh' && (
            <View>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>✍️ सही वर्तनी सीखो (Spelling Fun)</Text>
                <Text style={styles.sectionDesc}>
                  गलत लिखने से बचो और सही शब्द लिखना सीखो:
                </Text>
              </View>

              <View style={styles.shuddhGrid}>
                {shuddhList.map((item, idx) => (
                  <View key={idx} style={styles.shuddhCard}>
                    <Text style={styles.ashuddhText}>❌ {item.ashuddh}</Text>
                    <Text style={styles.arrowIcon}>➔</Text>
                    <Text style={styles.shuddhText}>✅ {item.shuddh}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* 6. PATRA LEKHAN */}
          {selectedTopic === 'patra_lekhan' && (
            <View>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>✉️ प्रार्थना पत्र कैसे लिखें?</Text>
                <Text style={styles.sectionDesc}>
                  जब स्कूल से छुट्टी चाहिए हो, तो प्रधानाचार्य जी को ऐसे पत्र लिखें:
                </Text>
              </View>

              <View style={styles.patraCard}>
                <Text style={styles.patraTitle}>{patraFormat.title}</Text>
                <View style={styles.patraBox}>
                  <Text style={styles.patraText}>{patraFormat.format}</Text>
                </View>
              </View>
            </View>
          )}

          {/* 7. KAVITAEN */}
          {selectedTopic === 'kavitaen' && (
            <View>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>📜 प्रेरक बाल कविताएँ</Text>
                <Text style={styles.sectionDesc}>
                  जोश और हिम्मत जगाने वाली सुंदर कविताएँ:
                </Text>
              </View>

              {kavitaenList.map((k, idx) => (
                <View key={idx} style={styles.poemCard}>
                  <Text style={styles.poemTitle}>{k.title}</Text>
                  <Text style={styles.poetName}>कवि: {k.poet}</Text>
                  <View style={styles.poemBox}>
                    <Text style={styles.poemLines}>{k.lines}</Text>
                  </View>
                  <View style={styles.meaningBox}>
                    <Text style={styles.meaningText}>💡 सीख: {k.meaning}</Text>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* 8. GADYANSH */}
          {selectedTopic === 'gadyansh' && (
            <View>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>📖 अपठित गद्यांश (पढ़ो और समझो)</Text>
                <Text style={styles.sectionDesc}>
                  पैराग्राफ को ध्यान से पढ़कर प्रश्नों के उत्तर खोजो:
                </Text>
              </View>

              <View style={styles.storyCard}>
                <Text style={styles.storyTitle}>{gadyanshPassage.title}</Text>
                <Text style={styles.storyContent}>{gadyanshPassage.text}</Text>
                <View style={styles.qaContainer}>
                  <Text style={styles.qaHeading}>प्रश्नोत्तर:</Text>
                  {gadyanshPassage.questions.map((q, qIdx) => (
                    <View key={qIdx} style={styles.qaItem}>
                      <Text style={styles.questionText}>प्र.{qIdx + 1} {q.q}</Text>
                      <Text style={styles.answerText}>उ. {q.a}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </View>
          )}

          {/* 9. SHABD BHANDAR */}
          {selectedTopic === 'shabd_bhandar' && (
            <View>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>📚 विलोम व पर्यायवाची शब्द</Text>
                <Text style={styles.sectionDesc}>
                  कक्षा ४ के उपयोगी शब्द:
                </Text>
              </View>

              <Text style={styles.subSectionTitle}>उलटे शब्द (विलोम):</Text>
              <View style={styles.bhandarGrid}>
                {shabdBhandar.vilom.map((item, idx) => (
                  <View key={idx} style={styles.bhandarCard}>
                    <Text style={styles.bhandarWord}>{item.w}</Text>
                    <Text style={styles.bhandarCross}>✖</Text>
                    <Text style={styles.bhandarTarget}>{item.v}</Text>
                  </View>
                ))}
              </View>

              <Text style={[styles.subSectionTitle, { marginTop: 14 }]}>समानार्थी (पर्यायवाची):</Text>
              {shabdBhandar.paryay.map((item, idx) => (
                <View key={idx} style={styles.paryayRow}>
                  <Text style={styles.paryayMain}>{item.w}:</Text>
                  <Text style={styles.paryaySub}>{item.p}</Text>
                </View>
              ))}
            </View>
          )}
        </Animated.View>
      
        {selectedTopic && (
          <TopicUnlockBar
            classKey="class4"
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
    fontSize: moderateScale(20),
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
  topicSelectorWrapper: {
    marginBottom: 10,
  },
  topicsScroll: {
    paddingHorizontal: moderateScale(12),
    paddingBottom: moderateScale(4),
  },
  topicChip: {
    marginHorizontal: moderateScale(4),
    borderRadius: moderateScale(20),
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#E2E8F0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
  },
  topicChipActive: {
    borderColor: '#FF6B6B',
    transform: [{ scale: 1.02 }],
    elevation: 4,
  },
  topicChipGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: moderateScale(14),
    paddingVertical: moderateScale(8),
    borderRadius: moderateScale(20),
  },
  chipEmoji: {
    fontSize: moderateScale(16),
    marginRight: moderateScale(6),
  },
  chipText: {
    color: '#4A5568',
    fontSize: moderateScale(13),
    fontWeight: '700',
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
  contentCard: {
    marginHorizontal: moderateScale(14),
  },
  sectionHeader: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: moderateScale(14),
    marginBottom: moderateScale(12),
    borderWidth: 1,
    borderColor: '#EDF2F7',
    elevation: 2,
  },
  sectionTitle: {
    fontSize: moderateScale(16),
    fontWeight: '700',
    color: '#2D3748',
    marginBottom: 4,
  },
  sectionDesc: {
    fontSize: moderateScale(12.5),
    color: '#718096',
    lineHeight: moderateScale(17),
  },
  subSectionTitle: {
    fontSize: moderateScale(14),
    fontWeight: '700',
    color: '#2D3748',
    marginBottom: 8,
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: moderateScale(14),
    marginBottom: moderateScale(10),
    borderWidth: 1,
    borderColor: '#EDF2F7',
    elevation: 2,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  cardEmoji: {
    fontSize: moderateScale(22),
    marginRight: 8,
  },
  cardTitle: {
    fontSize: moderateScale(15.5),
    fontWeight: '700',
    color: '#2D3748',
  },
  cardDesc: {
    fontSize: moderateScale(13),
    color: '#4A5568',
    lineHeight: moderateScale(18),
    marginBottom: 8,
  },
  exampleBox: {
    backgroundColor: '#F7FAFC',
    borderRadius: 10,
    padding: moderateScale(10),
    borderWidth: 1,
    borderColor: '#EDF2F7',
  },
  exampleLabel: {
    fontSize: moderateScale(11.5),
    fontWeight: '700',
    color: '#718096',
    marginBottom: 6,
  },
  tagWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  tag: {
    backgroundColor: '#EDF2F7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  tagText: {
    fontSize: moderateScale(12),
    color: '#2D3748',
    fontWeight: '600',
  },
  kaalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: moderateScale(12),
    marginBottom: moderateScale(10),
    borderWidth: 1,
    borderColor: '#EDF2F7',
    elevation: 2,
  },
  kaalExample: {
    fontSize: moderateScale(12.5),
    color: '#2B6CB0',
    fontWeight: '600',
    marginTop: 4,
  },
  cardDef: {
    fontSize: moderateScale(13),
    color: '#475569',
    lineHeight: moderateScale(18),
  },

  kriyaCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: moderateScale(12),
    marginBottom: moderateScale(10),
    borderWidth: 1,
    borderColor: '#EDF2F7',
    elevation: 2,
  },
  kriyaType: {
    fontSize: moderateScale(14),
    fontWeight: '700',
    color: '#319795',
    marginBottom: 4,
  },
  muhavareCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: moderateScale(12),
    marginBottom: moderateScale(10),
    borderWidth: 1,
    borderColor: '#EDF2F7',
    elevation: 2,
  },
  muhHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  muhPhrase: {
    fontSize: moderateScale(15),
    fontWeight: '700',
    color: '#2D3748',
  },
  muhMeaning: {
    fontSize: moderateScale(12.5),
    color: '#DD6B20',
    marginTop: 2,
    fontWeight: '600',
  },
  muhUsageBox: {
    backgroundColor: '#FFFAF0',
    borderRadius: 8,
    padding: moderateScale(8),
    marginTop: moderateScale(8),
  },
  muhUsageText: {
    fontSize: moderateScale(12.5),
    color: '#744210',
    fontStyle: 'italic',
  },
  anekItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: moderateScale(12),
    marginBottom: moderateScale(8),
    borderWidth: 1,
    borderColor: '#EDF2F7',
    elevation: 2,
  },
  anekDesc: {
    fontSize: moderateScale(13),
    color: '#4A5568',
  },
  anekResult: {
    fontSize: moderateScale(14),
    fontWeight: '700',
    color: '#38A169',
    marginTop: 2,
  },
  shuddhGrid: {
    gap: 8,
  },
  shuddhCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#EDF2F7',
    elevation: 2,
  },
  ashuddhText: {
    fontSize: moderateScale(13),
    color: '#E53E3E',
    fontWeight: '600',
  },
  arrowIcon: {
    fontSize: moderateScale(12),
    color: '#A0AEC0',
  },
  shuddhText: {
    fontSize: moderateScale(13.5),
    color: '#38A169',
    fontWeight: '700',
  },
  patraCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: moderateScale(14),
    borderWidth: 1,
    borderColor: '#EDF2F7',
    elevation: 2,
  },
  patraTitle: {
    fontSize: moderateScale(14.5),
    fontWeight: '700',
    color: '#2D3748',
    marginBottom: 8,
  },
  patraBox: {
    backgroundColor: '#F7FAFC',
    borderRadius: 12,
    padding: moderateScale(12),
    borderWidth: 1,
    borderColor: '#EDF2F7',
  },
  patraText: {
    fontSize: moderateScale(13),
    color: '#2D3748',
    lineHeight: moderateScale(20),
  },
  poemCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: moderateScale(14),
    marginBottom: moderateScale(12),
    borderWidth: 1,
    borderColor: '#EDF2F7',
    elevation: 2,
  },
  poemTitle: {
    fontSize: moderateScale(16),
    fontWeight: '700',
    color: '#2D3748',
  },
  poetName: {
    fontSize: moderateScale(12),
    color: '#D53F8C',
    marginTop: 2,
    marginBottom: 6,
  },
  poemBox: {
    backgroundColor: '#FFF5F7',
    borderRadius: 12,
    padding: moderateScale(12),
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#FED7E2',
  },
  poemLines: {
    fontSize: moderateScale(13.5),
    color: '#702459',
    lineHeight: moderateScale(22),
    fontStyle: 'italic',
  },
  meaningBox: {
    backgroundColor: '#EDF2F7',
    borderRadius: 8,
    padding: moderateScale(8),
  },
  meaningText: {
    fontSize: moderateScale(12),
    color: '#4A5568',
    fontWeight: '500',
  },
  storyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: moderateScale(14),
    borderWidth: 1,
    borderColor: '#EDF2F7',
    elevation: 2,
  },
  storyTitle: {
    fontSize: moderateScale(16),
    fontWeight: '700',
    color: '#2D3748',
    marginBottom: 6,
  },
  storyContent: {
    fontSize: moderateScale(13),
    color: '#4A5568',
    lineHeight: moderateScale(20),
    marginBottom: 10,
  },
  qaContainer: {
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#EDF2F7',
    paddingTop: 8,
  },
  qaHeading: {
    fontSize: moderateScale(14),
    fontWeight: '700',
    color: '#2D3748',
    marginBottom: 6,
  },
  qaItem: {
    marginBottom: 8,
    backgroundColor: '#F7FAFC',
    borderRadius: 8,
    padding: 8,
  },
  questionText: {
    fontSize: moderateScale(12.5),
    fontWeight: '700',
    color: '#2B6CB0',
  },
  answerText: {
    fontSize: moderateScale(12.5),
    color: '#2D3748',
    marginTop: 2,
  },
  bhandarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  bhandarCard: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: moderateScale(10),
    marginBottom: moderateScale(8),
    borderWidth: 1,
    borderColor: '#EDF2F7',
    elevation: 2,
  },
  bhandarWord: {
    fontSize: moderateScale(13),
    fontWeight: '700',
    color: '#2D3748',
  },
  bhandarCross: {
    fontSize: moderateScale(10),
    color: '#E53E3E',
    marginHorizontal: 6,
  },
  bhandarTarget: {
    fontSize: moderateScale(13),
    fontWeight: '700',
    color: '#E53E3E',
  },
  paryayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: moderateScale(10),
    marginBottom: moderateScale(6),
    borderWidth: 1,
    borderColor: '#EDF2F7',
    elevation: 2,
  },
  paryayMain: {
    fontSize: moderateScale(13.5),
    fontWeight: '700',
    color: '#2B6CB0',
    marginRight: 6,
  },
  paryaySub: {
    fontSize: moderateScale(13),
    color: '#4A5568',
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

export default Class4HindiScreen;