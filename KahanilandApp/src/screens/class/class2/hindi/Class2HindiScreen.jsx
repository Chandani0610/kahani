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
  StatusBar,
  BackHandler,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useScreenInsets } from '../../../../hooks/useScreenInsets';
import { moderateScale } from '../../../../utils/responsive';


const Class2HindiScreen = ({ navigation, route }) => {
  const [selectedTopic, setSelectedTopic] = useState(route?.params?.topicId || null);
  const { statusBarHeight, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
    const [completedTopics, setCompletedTopics] = useState([]);
  const [expandedItem, setExpandedItem] = useState(null);
  useEffect(() => {
    if (!selectedTopic) return;
    const onBackPress = () => {
      setSelectedTopic(null);
      return true;
    };
    const sub = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => sub.remove();
  }, [selectedTopic]);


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
    classProgressService.getCompletedTopics('class2', 'hindi').then((topics) => {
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
  const handleBack = () => {
    Vibration.vibrate(10);
    navigation.goBack();
  };

  const topics = [
    { id: 'matra_gyan', name: 'बारह मात्राएँ', icon: 'text-fields', emoji: '📝', gradient: ['#FF6B6B', '#EE5A24'] },
    { id: 'shabd_rachna', name: 'शब्द रचना', icon: 'auto-stories', emoji: '🔤', gradient: ['#FF9F43', '#F39C12'] },
    { id: 'sanyukt_vyanjan', name: 'संयुक्त व्यंजन', icon: 'link', emoji: '👫', gradient: ['#4ECDC4', '#00B894'] },
    { id: 'ginti_11_20', name: 'गिनती (११-२०)', icon: 'format-list-numbered', emoji: '🔟', gradient: ['#A29BFE', '#6C5CE7'] },
    { id: 'dino_aur_rituen', name: 'दिन व ऋतुएं', icon: 'wb-sunny', emoji: '📅', gradient: ['#45B7D1', '#0984E3'] },
    { id: 'bal_kavitaen', name: 'बाल कविताएँ', icon: 'music-note', emoji: '🎵', gradient: ['#FD79A8', '#E84393'] },
    { id: 'bal_kahaniyan', name: 'बाल कहानियाँ', icon: 'menu-book', emoji: '📖', gradient: ['#00CEC9', '#0984E3'] },
  ];

  // 1. बारह मात्राएँ (Grade 2 Level - Simple Kid Language)
  const matraList = [
    {
      matra: 'अ',
      symbol: 'अमात्रिक (बिना मात्रा वाले सीधे शब्द)',
      sound: 'अ (छोटा स्वर)',
      examples: 'घर 🏡, जल 💧, फल 🍎, बस 🚌, सच ✨',
      sentence: 'अमन घर चल कर मीठा फल चख।',
      color: '#FF6B6B',
    },
    {
      matra: 'आ',
      symbol: 'ा (आ की मात्रा - एक सीधा डंडा)',
      sound: 'आ (मुँह खोलकर बोलो "आ")',
      examples: 'कान 👂, हाथ ✋, नाक 👃, आम 🥭, राजा 👑, छाता ☂️',
      sentence: 'राधा आम खाकर रंग-बिरंगा छाता ला।',
      color: '#FF9F43',
    },
    {
      matra: 'इ',
      symbol: 'ि (छोटी इ - अक्षर से पहले डंडा और ऊपर मुकुट)',
      sound: 'इ (जल्दी से बोलो "इ")',
      examples: 'दिन ☀️, किताब 📚, सिर 👦, गिलास 🥛, चिड़िया 🐦',
      sentence: 'रवि किताब पढ़कर पानी का गिलास रख।',
      color: '#F39C12',
    },
    {
      matra: 'ई',
      symbol: 'ी (बड़ी ई - अक्षर के बाद डंडा और टोपी)',
      sound: 'ई (लंबा खींचकर बोलो "ई")',
      examples: 'पानी 💧, मछली 🐟, हाथी 🐘, खीर 🥣, तीर 🏹, सीटी 🎺',
      sentence: 'मीना मीठी खीर खाकर सीटी बजा।',
      color: '#E74C3C',
    },
    {
      matra: 'उ',
      symbol: 'ु (छोटा उ - नीचे बाईं ओर छोटी पूँछ)',
      sound: 'उ (हल्का होंठ गोल करो)',
      examples: 'पुल 🌉, गुलाब 🌹, साबुन 🧼, मुख 😊, धनुष 🏹, गुड़िया 🪆',
      sentence: 'कुसुम साबुन लगाकर अपना मुख धो।',
      color: '#00B894',
    },
    {
      matra: 'ऊ',
      symbol: 'ू (बड़ा ऊ - नीचे दाईं ओर मुड़ी पूँछ)',
      sound: 'ऊ (लंबा बोलो "ऊ")',
      examples: 'फूल 🌸, दूध 🥛, भालू 🐻, सूरज ☀️, झूला 🎪, तराजू ⚖️',
      sentence: 'भालू झूला झूलकर गरम-गरम दूध पी।',
      color: '#0984E3',
    },
    {
      matra: 'ऋ',
      symbol: 'ृ (ऋ की मात्रा - नीचे छोटा "C")',
      sound: 'ऋ (ऋषि जैसी आवाज)',
      examples: 'गृह (घर) 🏡, वृक्ष (पेड़) 🌳, मृग (हिरण) 🦌, कृषक 🧑‍🌾',
      sentence: 'कृषक बड़े वृक्ष के पास नन्हे मृग को देख।',
      color: '#10AC84',
    },
    {
      matra: 'ए',
      symbol: 'े (ए की मात्रा - सिर पर एक सींग)',
      sound: 'ए (मीठी ध्वनि)',
      examples: 'सेब 🍎, केला 🍌, पेड़ 🌲, शेर 🦁, मेला 🎡, खेल ⚽',
      sentence: 'रमेश सुंदर मेले में मीठे केले खा।',
      color: '#6C5CE7',
    },
    {
      matra: 'ऐ',
      symbol: 'ै (ऐ की मात्रा - सिर पर दो सींग)',
      sound: 'ऐ (जैसे बैल)',
      examples: 'बैल 🐂, पैर 🦶, थैला 🎒, सैनिक 💂, मैदान 🏟️',
      sentence: 'बहादुर सैनिक थैला लेकर खेल के मैदान में गया।',
      color: '#8E44AD',
    },
    {
      matra: 'ओ',
      symbol: 'ो (ओ की मात्रा - डंडा और ऊपर एक सींग)',
      sound: 'ओ (होंठ पूरा गोल करो)',
      examples: 'मोर 🦚, तोता 🦜, ढोल 🥁, कोयल 🐦, समोसा 🥟',
      sentence: 'रंग-बिरंगा मोर वन में ढोल की ताल पर नाचा।',
      color: '#D35400',
    },
    {
      matra: 'औ',
      symbol: 'ौ (औ की मात्रा - डंडा और ऊपर दो सींग)',
      sound: 'औ (जैसे औरत)',
      examples: 'पौधा 🌱, नौका ⛵, कौआ 🦅, खिलौना 🧸, तौलिया 🧖',
      sentence: 'गौरी नया खिलौना लेकर लकड़ी की नौका पर बैठी।',
      color: '#C0392B',
    },
    {
      matra: 'अं व अँ',
      symbol: 'ं (अनुस्वार बिंदी) / ँ (चन्द्रबिन्दु)',
      sound: 'अं (नाक से प्यारी आवाज)',
      examples: 'पतंग 🪁, बंदर 🐒, शंख 🐚 / चाँद 🌙, आँख 👀, दाँत 🦷',
      sentence: 'रात को चाँद निकला और नटखट बंदर पतंग उड़ाने लगा।',
      color: '#E84393',
    },
  ];

  // 2. शब्द रचना
  const shabdRachna = [
    {
      type: 'दो अक्षर वाले शब्द (2-Letter Words)',
      count: '२ अक्षरों की जोड़ी',
      examples: [
        { word: 'घर', split: 'घ + र', emoji: '🏡' },
        { word: 'जल', split: 'ज + ल', emoji: '💧' },
        { word: 'फल', split: 'फ + ल', emoji: '🍎' },
        { word: 'बस', split: 'ब + स', emoji: '🚌' },
        { word: 'नल', split: 'न + ल', emoji: '🚰' },
        { word: 'खत', split: 'ख + त', emoji: '✉️' },
      ],
      sentence: 'जय घर चल। नल पर जल भर।',
      color: '#FF6B6B',
    },
    {
      type: 'तीन अक्षर वाले शब्द (3-Letter Words)',
      count: '३ अक्षरों की टोली',
      examples: [
        { word: 'कमल', split: 'क + म + ल', emoji: '🪷' },
        { word: 'नयन', split: 'न + य + न', emoji: '👀' },
        { word: 'बत्तख', split: 'ब + त् + त + ख', emoji: '🦆' },
        { word: 'सड़क', split: 'स + ड़ + क', emoji: '🛣️' },
        { word: 'कलम', split: 'क + ल + म', emoji: '✒️' },
        { word: 'मटर', split: 'म + ट + र', emoji: '🫛' },
      ],
      sentence: 'कमल सड़क पर मत चल। गरम मटर चख।',
      color: '#FF9F43',
    },
    {
      type: 'चार अक्षर वाले शब्द (4-Letter Words)',
      count: '४ अक्षरों का मेला',
      examples: [
        { word: 'अचकन', split: 'अ + च + क + न', emoji: '🧥' },
        { word: 'बरगद', split: 'ब + र + ग + द', emoji: '🌳' },
        { word: 'शरबत', split: 'श + र + ब + त', emoji: '🥤' },
        { word: 'थर्मस', split: 'थ + र + म + स', emoji: '🍶' },
        { word: 'कसरत', split: 'क + स + र + त', emoji: '🏋️' },
        { word: 'पनघट', split: 'प + न + घ + ट', emoji: '⛲' },
      ],
      sentence: 'अनवर अचकन पहन। बरगद के पास कसरत कर।',
      color: '#00B894',
    },
  ];

  // 3. संयुक्त व द्वित्व व्यंजन
  const sanyuktData = [
    {
      name: 'संयुक्त व्यंजन (Super-Hero Letters!)',
      desc: 'जब दो अक्षर आपस में मिलकर एक नया ताकतवर अक्षर बना लेते हैं:',
      items: [
        { letter: 'क्ष (क + ष)', words: 'कक्षा 🏫, क्षमा 🙏, रक्षा 🛡️, वृक्ष 🌳', emoji: '🦸‍♂️' },
        { letter: 'त्र (त + र)', words: 'पत्र ✉️, मित्र 👫, त्रिशूल 🔱, छात्र 🎒', emoji: '📐' },
        { letter: 'ज्ञ (ज + ञ)', words: 'ज्ञान 🧠, ज्ञानी 📚, आज्ञा ✋, विज्ञान 🔬', emoji: '💡' },
        { letter: 'श्र (श + र)', words: 'श्रम 💪, विश्राम 🛋️, श्रीमान 👨, आश्रम 🏡', emoji: '⭐' },
      ],
      color: '#4ECDC4',
    },
    {
      name: 'द्वित्व व्यंजन (Double Letter Friends)',
      desc: 'जब एक ही अक्षर दो बार लगातार प्यार से गले मिले (पहला आधा, दूसरा पूरा):',
      items: [
        { letter: 'च्च (च् + च)', words: 'बच्चा 👶, सच्चा 🌟, कच्चा 🍏', emoji: '👶' },
        { letter: 'ल्ल (ल् + ल)', words: 'बिल्ली 🐱, दिल्ली 🏛️, रसगुल्ला 🍬', emoji: '🐱' },
        { letter: 'त्त (त् + त)', words: 'पत्ता 🍃, कुत्ता 🐕, उत्तर 📝', emoji: '🐕' },
        { letter: 'म्म (म् + म)', words: 'चम्मच 🥄, अम्मा 👩, हिम्मत 💪', emoji: '🥄' },
        { letter: 'ट्ट (ट् + ट)', words: 'लट्टू 🪀, छुट्टी 🏖️, खट्टा 🍋', emoji: '🪀' },
        { letter: 'ब्ब (ब् + ब)', words: 'डिब्बा 📦, गुब्बारा 🎈, मुरब्बा 🍯', emoji: '🎈' },
      ],
      color: '#A29BFE',
    },
  ];

  // 4. हिंदी गिनती (११ से २०)
  const ginti11to20 = [
    { no: '११', word: 'ग्यारह', en: 'Eleven', meaning: '१० और १' },
    { no: '१२', word: 'बारह', en: 'Twelve', meaning: '१० और २' },
    { no: '१३', word: 'तेरह', en: 'Thirteen', meaning: '१० और ३' },
    { no: '१४', word: 'चौदह', en: 'Fourteen', meaning: '१० और ४' },
    { no: '१५', word: 'पंद्रह', en: 'Fifteen', meaning: '१० और ५' },
    { no: '१६', word: 'सोलह', en: 'Sixteen', meaning: '१० और ६' },
    { no: '१७', word: 'सत्रह', en: 'Seventeen', meaning: '१० और ७' },
    { no: '१८', word: 'अठारह', en: 'Eighteen', meaning: '१० और ८' },
    { no: '१९', word: 'उन्नीस', en: 'Nineteen', meaning: '२० में एक कम' },
    { no: '२०', word: 'बीस', en: 'Twenty', meaning: 'पूरी दो दहाइयां' },
  ];

  // 5. सप्ताह के दिन और ऋतुएं
  const dinoRituenData = [
    {
      title: 'सप्ताह के सात प्यारे दिन',
      emoji: '📅',
      items: [
        { day: 'सोमवार', en: 'Monday', note: 'स्कूल जाने का पहला दिन 🎒' },
        { day: 'मंगलवार', en: 'Tuesday', note: 'पढ़ाई और खेल का दिन ⚽' },
        { day: 'बुधवार', en: 'Wednesday', note: 'हफ्ते का बीच वाला दिन 🎨' },
        { day: 'गुरुवार', en: 'Thursday', note: 'गुरुजी से कहानी सुनने का दिन 📖' },
        { day: 'शुक्रवार', en: 'Friday', note: 'शनिवार की तैयारी का दिन 🌟' },
        { day: 'शनिवार', en: 'Saturday', note: 'खेलकूद और मस्ती का दिन 🪀' },
        { day: 'रविवार', en: 'Sunday', note: 'सबकी प्यारी छुट्टी का दिन! 🏖️' },
      ],
      color: '#45B7D1',
    },
    {
      title: 'चार मज़ेदार ऋतुएं (Seasons)',
      emoji: '🌦️',
      items: [
        { day: 'ग्रीष्म (गर्मी)', en: 'Summer', note: 'सूरज की तेज धूप, मीठे-मीठे आम और ठंडी आइसक्रीम! 🍦' },
        { day: 'वर्षा (बरसात)', en: 'Monsoon', note: 'काले बादल, छम-छम बारिश, कागज की नाव और रंगीन छाता! ☔' },
        { day: 'शीत (सर्दी)', en: 'Winter', note: 'ठंडी हवाएं, गरम-गरम स्वेटर, मूंगफली और मीठी गाजर का हलवा! 🥣' },
        { day: 'वसंत (बसंत)', en: 'Spring', note: 'हर तरफ खिले रंग-बिरंगे फूल, न ज्यादा ठंड न गर्मी, मौसम का राजा! 🌸' },
      ],
      color: '#FF6B6B',
    },
  ];

  // 6. बाल कविताएँ
  const balKavitaenData = [
    {
      title: 'सूरज जल्दी आना जी ☀️',
      poet: 'रमेश तैलंग',
      lines: `एक कटोरी भरकर गोरी,
धूप हमें भी लाना जी!
सूरज जल्दी आना जी!

जमकर बैठा यहाँ कुहासा,
आर-पार न दिखता है,
ऐसे भी क्या कभी किसी के,
घर में कोई टिकता है?
सच-सच जरा बताना जी!
सूरज जल्दी आना जी!`,
      moral: 'सर्दियों की सुबह गुनगुनी धूप सबको बहुत प्यारी लगती है।',
      color: '#FF9F43',
    },
    {
      title: 'म्याऊँ-म्याऊँ! 🐱',
      poet: 'धर्मपाल शास्त्री',
      lines: `सोई-सोई एक रात मैं,
एक रात मैं सोई-सोई,
रोई एकाएक बिलखकर,
एकाएक बिलखकर रोई।

रोती क्यों न? मुझे नाक पर,
मुझे नाक की एक नोक पर,
काट गई थी चूहिया एक,
चूहिया काट गई चूंटी भर!`,
      moral: 'नटखट चूहिया की शरारत और बच्चे का प्यारा डर।',
      color: '#FD79A8',
    },
    {
      title: 'भालू ने खेली फुटबॉल ⚽',
      poet: 'हरिकृष्ण देवसरे',
      lines: `सर्दियों का मौसम था।
सुबह का वक्त, चारों ओर कोहरा ही कोहरा।
एक शेर का बच्चा सिमटकर,
गोल-मटोल बना जामुन के पेड़ के नीचे सोया था।

भालू साहब सैर पर निकले थे,
नज़र पड़ी तो समझा फुटबॉल है,
उछाल दिया अपने पैर से!
हड़बड़ी में शेर का बच्चा दहाड़ा और डाल पकड़ ली!`,
      moral: 'बिना सोचे-समझे किसी अनजान चीज़ को छेड़ना नहीं चाहिए।',
      color: '#00B894',
    },
  ];

  // 7. बाल कहानियाँ
  const balKahaniyanData = [
    {
      title: 'प्यासा कौआ (The Thirsty Crow)',
      emoji: '🦅',
      story: 'एक कौआ बहुत प्यासा था। वह पानी ढूँढते-ढूँढते एक सुंदर बगीचे में पहुँचा। वहाँ उसे एक मटका दिखा। पर मटके में पानी बहुत नीचे था, कौए की चोंच वहाँ तक नहीं पहुँच पा रही थी।\n\nकौए ने सोचा और पास पड़े छोटे-छोटे कंकड़ अपनी चोंच से उठाकर एक-एक करके मटके में डालने लगा। धीरे-धीरे पानी ऊपर आ गया! कौए ने खुशी-खुशी ठंडा पानी पिया और काँव-काँव करता आसमान में उड़ गया।',
      shiksha: 'जहाँ चाह, वहाँ राह! (थोड़ी सी अक्ल और मेहनत से हर मुश्किल हल हो जाती है!)',
      color: '#4ECDC4',
    },
    {
      title: 'शेर और चतुर खरगोश (The Clever Rabbit)',
      emoji: '🐰',
      story: 'जंगल का घमंडी शेर रोज एक जानवर खा जाता था। एक दिन नन्हे चतुर खरगोश की बारी आई। वह जानबूझकर शेर के पास देर से पहुँचा और बोला—"महाराज! रास्ते में मुझे दूसरा शेर मिल गया था, वह खुद को असली राजा बता रहा था।"\n\nशेर गुस्से में दहाड़कर बोला—"कहाँ है वह? मुझे दिखाओ!" खरगोश शेर को गहरे कुएं के पास ले गया। जब शेर ने कुएं में देखा, तो उसे पानी में अपनी ही परछाई दिखी। उसने दुश्मन समझकर कुएं में छलांग लगा दी और मारा गया!',
      shiksha: 'अक्ल हमेशा बड़ी होती है! (Wisdom is stronger than force)',
      color: '#A29BFE',
    },
  ];

  // 8. विलोम शब्द (कक्षा २ स्तर - उल्टे अर्थ वाले शब्द)
  const vilomShabdData = [
    { word1: 'बड़ा 🐘', word2: 'छोटा 🐜', sentence: 'हाथी बड़ा है, चींटी छोटी है।' },
    { word1: 'दिन ☀️', word2: 'रात 🌙', sentence: 'दिन में धूप निकलती है, रात में चाँद चमकता है।' },
    { word1: 'गरम ☕', word2: 'ठंडा 🍦', sentence: 'चाय गरम है, आइसक्रीम ठंडी है।' },
    { word1: 'हँसना 😄', word2: 'रोना 😭', sentence: 'सदा हँसते रहो, कभी मत रोओ।' },
    { word1: 'पास 📍', word2: 'दूर 🔭', sentence: 'स्कूल घर के पास है, नानी का घर दूर है।' },
    { word1: 'ऊपर ⬆️', word2: 'नीचे ⬇️', sentence: 'पतंग ऊपर उड़ी, पत्थर नीचे गिरा।' },
    { word1: 'अंदर 🚪', word2: 'बाहर 🌳', sentence: 'कमरे के अंदर आओ, बाहर मत खेलो।' },
    { word1: 'सच 🌟', word2: 'झूठ ❌', sentence: 'सदा सच बोलो, झूठ कभी मत कहो।' },
    { word1: 'मित्र 🤝', word2: 'शत्रु ⚔️', sentence: 'सबको अपना मित्र बनाओ, कोई शत्रु न रहे।' },
    { word1: 'नया ✨', word2: 'पुराना 📦', sentence: 'यह बस्ता नया है, वह पुराना खिलौना है।' },
    { word1: 'चढ़ना 🧗', word2: 'उतरना 🏃', sentence: 'सीढ़ियाँ ध्यान से चढ़ना और उतरना चाहिए।' },
    { word1: 'आगे ⏩', word2: 'पीछे ⏪', sentence: 'हमेशा आगे बढ़ो, पीछे मुड़कर मत डरो।' },
  ];

  // 9. पर्यायवाची शब्द (समान अर्थ वाले शब्द)
  const paryayvachiData = [
    { mukhya: 'सूरज ☀️', synonyms: ['सूर्य', 'दिनकर', 'रवि', 'भानु'], sentence: 'रवि की किरणें सवेरा लाती हैं।' },
    { mukhya: 'पानी 💧', synonyms: ['जल', 'नीर', 'वारि', 'तोय'], sentence: 'जल ही हमारा सच्चा जीवन है।' },
    { mukhya: 'हवा 🍃', synonyms: ['पवन', 'वायु', 'समीर', 'अनिल'], sentence: 'सुबह ठंडी पवन बहती है।' },
    { mukhya: 'पेड़ 🌳', synonyms: ['वृक्ष', 'तरु', 'पादप', 'विटप'], sentence: 'वृक्ष हमें मीठे फल और छाया देते हैं।' },
    { mukhya: 'घर 🏡', synonyms: ['गृह', 'भवन', 'सदन', 'आलय'], sentence: 'हमारा प्यारा गृह बहुत सुंदर है।' },
    { mukhya: 'आँख 👀', synonyms: ['नेत्र', 'नयन', 'चक्षु', 'लोचन'], sentence: 'नयन से हम सारा संसार देखते हैं।' },
    { mukhya: 'फूल 🌸', synonyms: ['पुष्प', 'सुमन', 'कुसुम', 'प्रसून'], sentence: 'बगीचे में रंग-बिरंगे पुष्प खिले हैं।' },
    { mukhya: 'दोस्त 🤝', synonyms: ['मित्र', 'सखा', 'साथी', 'मीत'], sentence: 'कृष्ण और सुदामा पक्के मित्र थे।' },
    { mukhya: 'चाँद 🌙', synonyms: ['चंद्रमा', 'शशि', 'मयंक', 'राकेश'], sentence: 'रात को चंद्रमा अमृत जैसी चांदनी बरसाता है।' },
    { mukhya: 'धरती 🌍', synonyms: ['पृथ्वी', 'भू', 'धरा', 'भूमि'], sentence: 'हमारी धरती माँ बहुत प्यारी है।' },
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
          title={"हिंदी सारंगी व व्याकरण"}
          subtitle={"मात्राएँ, शब्द, गिनती और कहानियाँ 📖"}
          levelLabel="CLASS 2"
          onBack={handleBack}
          rightActions={<SubjectHeaderDoneButton classKey="class2" subjectKey="hindi" subjectName="Class 2 Hindi" />}
          stats={[
            { icon: '', label: '🪔 हिंदी ज्ञान' },
            { icon: '', label: '📖 पठन अभ्यास' },
            { icon: '⭐', label: 'Class 2' },
          ]}
        />

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          <SubjectProgressBanner classKey="class2" subjectKey="hindi" subjectName="Hindi" />

          <View style={styles.menuIntroBanner}>
            <Text style={styles.menuIntroEmoji}>🕉️📖</Text>
            <View style={styles.menuIntroTextWrap}>
              <Text style={styles.menuIntroTitle}>हिंदी सीखने के मुख्य पाठ</Text>
              <Text style={styles.menuIntroSubtitle}>किसी भी पाठ पर टैप करके उसका पेज खोलें:</Text>
            </View>
          </View>

          <View style={styles.headingsCardList}>
            {topics.map((t, index) => {
              const isLocked = isTopicLocked(index, t.id);
              const isCompleted = completedTopics.includes(String(t.id));
              const chipColor = t.gradient ? t.gradient[0] : (t.color || '#8B5CF6');
              return (
                <TouchableOpacity
                  key={t.id}
                  activeOpacity={0.88}
                  onPress={() => {
                    if (isLocked) {
                      const prevTopic = index > 0 ? topics[index - 1] : null;
                      classProgressService.showLockedTopicAlert(t.name, prevTopic?.name || 'पिछला पाठ');
                      return;
                    }
                    Vibration.vibrate(10);
                    setSelectedTopic(t.id);
                    if (typeof setExpandedItem === 'function') setExpandedItem(null);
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
                      <Text style={styles.headingEmoji}>{isLocked ? '🔒' : t.emoji}</Text>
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
                            <Text style={styles.lockedPillText}>बंद है</Text>
                          </View>
                        ) : (
                          <View style={styles.openPill}>
                            <Text style={styles.openPillText}>▶️ पढ़ने के लिए तैयार</Text>
                          </View>
                        )}
                      </View>
                      <Text style={[styles.headingNameText, isLocked && { color: '#64748B' }]}>
                        {t.name} {t.hindiName && t.hindiName !== t.name ? `(${t.hindiName})` : ''}
                      </Text>
                      <Text style={styles.headingDescText}>{t.description}</Text>
                    </View>
                  </View>

                  <View style={styles.headingCardFooter}>
                    <View style={styles.headingHighlightRow}>
                      <Text style={styles.headingHighlightText}>⭐ {t.highlight}</Text>
                    </View>
                    <View style={[
                      styles.openPageBtn,
                      { backgroundColor: isLocked ? '#94A3B8' : (isCompleted ? '#10B981' : chipColor) }
                    ]}>
                      <Text style={styles.openPageBtnText}>
                        {isLocked ? 'बंद है 🔒' : (isCompleted ? 'पुनरावृत्ति ➔' : 'पाठ खोलें ➔')}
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
          title={`${currentTopicConfig?.name} ${currentTopicConfig?.hindiName && currentTopicConfig.hindiName !== currentTopicConfig.name ? `(${currentTopicConfig.hindiName})` : ''}`}
          subtitle={currentTopicConfig?.description}
          levelLabel="CLASS 2"
          onBack={() => {
              Vibration.vibrate(10);
              setSelectedTopic(null);
            }}
          rightActions={<SubjectHeaderDoneButton classKey="class2" subjectKey="hindi" subjectName="Class 2 Hindi" />}
          stats={[
            { icon: '', label: '🪔 हिंदी ज्ञान' },
            { icon: '', label: '📖 पठन अभ्यास' },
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
          <Icon name="arrow-back" size={15} color="#8B5CF6" />
          <Text style={[styles.breadcrumbBackPillText, { color: '#8B5CF6' }]}>सभी पाठ</Text>
        </TouchableOpacity>
        <Text style={styles.breadcrumbTopicInfo}>
          पाठ {currentTopicIndex + 1} / {topics.length}: {currentTopicConfig?.name}
        </Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Content Container */}
        <Animated.View style={[styles.contentContainer, { opacity: fadeAnim }]}>
          {/* 8. VILOM SHABD */}
          {selectedTopic === 'vilom_shabd' && (
            <View>
              <View style={styles.sectionHeaderBox}>
                <Text style={styles.sectionTitle}>↔️ विलोम शब्द (उलटे अर्थ वाले शब्द)</Text>
                <Text style={styles.sectionDesc}>
                  जो शब्द एक-दूसरे का ठीक उलटा अर्थ बताते हैं, उन्हें विलोम (विपरीतार्थी) शब्द कहते हैं!
                </Text>
              </View>

              <View style={styles.vilomGrid}>
                {vilomShabdData.map((v, idx) => (
                  <View key={idx} style={styles.vilomCard}>
                    <View style={styles.vilomPairRow}>
                      <View style={styles.vilomWordBox1}>
                        <Text style={styles.vilomWordText}>{v.word1}</Text>
                      </View>
                      <Text style={styles.vilomCrossText}>✖️</Text>
                      <View style={styles.vilomWordBox2}>
                        <Text style={styles.vilomWordText}>{v.word2}</Text>
                      </View>
                    </View>
                    <Text style={styles.vilomSentence}>💡 {v.sentence}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* 9. PARYAYVACHI */}
          {selectedTopic === 'paryayvachi' && (
            <View>
              <View style={styles.sectionHeaderBox}>
                <Text style={styles.sectionTitle}>🌺 पर्यायवाची शब्द (समान अर्थ वाले शब्द)</Text>
                <Text style={styles.sectionDesc}>
                  एक ही वस्तु के अलग-अलग प्यारे नाम! इन सभी नामों का एक ही समान अर्थ होता है:
                </Text>
              </View>

              {paryayvachiData.map((item, idx) => (
                <View key={idx} style={styles.paryayCard}>
                  <View style={styles.paryayHeaderRow}>
                    <Text style={styles.paryayMainWord}>{item.mukhya}</Text>
                    <Text style={styles.paryayBadge}>समान अर्थ</Text>
                  </View>
                  <View style={styles.paryayChipsRow}>
                    {item.synonyms.map((syn, sIdx) => (
                      <View key={sIdx} style={styles.paryayChip}>
                        <Text style={styles.paryayChipText}>{syn}</Text>
                      </View>
                    ))}
                  </View>
                  <Text style={styles.paryaySentence}>📖 वाक्य: {item.sentence}</Text>
                </View>
              ))}
            </View>
          )}

          {/* 1. MATRA GYAN */}
          {selectedTopic === 'matra_gyan' && (
            <View>
              <View style={styles.sectionHeaderBox}>
                <Text style={styles.sectionTitle}>📝 बारह मात्राएँ (मात्रा ज्ञान)</Text>
                <Text style={styles.sectionDesc}>
                  स्वर की मात्रा जब व्यंजन से मिलती है, तो शब्द बनते हैं। नीचे हर मात्रा को ध्यान से पढ़ें:
                </Text>
              </View>

              {matraList.map((m, idx) => (
                <View key={idx} style={[styles.matraCard, { borderLeftColor: m.color }]}>
                  <View style={styles.matraHeaderRow}>
                    <View style={[styles.matraBadge, { backgroundColor: m.color }]}>
                      <Text style={styles.matraLetter}>{m.matra}</Text>
                    </View>
                    <View style={styles.matraTitleCol}>
                      <Text style={styles.matraSymbolName}>{m.symbol}</Text>
                      <Text style={styles.matraSound}>ध्वनि: {m.sound}</Text>
                    </View>
                  </View>

                  <View style={styles.matraBody}>
                    <View style={styles.exampleRow}>
                      <Text style={styles.exampleLabel}>उदाहरण शब्द:</Text>
                      <Text style={styles.exampleText}>{m.examples}</Text>
                    </View>
                    <View style={styles.sentenceBox}>
                      <Text style={styles.sentenceText}>💡 {m.sentence}</Text>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* 2. SHABD RACHNA */}
          {selectedTopic === 'shabd_rachna' && (
            <View>
              <View style={styles.sectionHeaderBox}>
                <Text style={styles.sectionTitle}>🔤 शब्द रचना (२, ३ व ४ अक्षर वाले शब्द)</Text>
                <Text style={styles.sectionDesc}>
                  अक्षरों को जोड़कर बनाओ नए-नए शब्द और पढ़ो मजेदार वाक्य!
                </Text>
              </View>

              {shabdRachna.map((item, idx) => (
                <View key={idx} style={[styles.shabdSectionCard, { borderLeftColor: item.color, borderLeftWidth: 4 }]}>
                  <View style={styles.shabdSectionHeader}>
                    <Text style={styles.shabdSectionTitle}>{item.type}</Text>
                    <Text style={[styles.shabdCountBadge, { color: item.color }]}>{item.count}</Text>
                  </View>

                  <View style={styles.wordsGrid}>
                    {item.examples.map((ex, eIdx) => (
                      <View key={eIdx} style={styles.singleWordCard}>
                        <Text style={styles.singleWordEmoji}>{ex.emoji}</Text>
                        <Text style={styles.singleWordText}>{ex.word}</Text>
                        <Text style={styles.singleWordSplit}>{ex.split}</Text>
                      </View>
                    ))}
                  </View>

                  <View style={styles.practiceSentenceBox}>
                    <Text style={styles.practiceSentenceLabel}>साथ में बोलो:</Text>
                    <Text style={styles.practiceSentenceText}>{item.sentence}</Text>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* 3. SANYUKT VYANJAN */}
          {selectedTopic === 'sanyukt_vyanjan' && (
            <View>
              <View style={styles.sectionHeaderBox}>
                <Text style={styles.sectionTitle}>👫 संयुक्त व द्वित्व व्यंजन (सुपर-हीरो अक्षर)</Text>
                <Text style={styles.sectionDesc}>
                  जब दो अक्षर मिलकर एक नया मजबूत अक्षर बनाते हैं:
                </Text>
              </View>

              {sanyuktData.map((item, idx) => (
                <View key={idx} style={[styles.sanyuktCard, { borderLeftColor: item.color, borderLeftWidth: 4 }]}>
                  <Text style={styles.sanyuktTitle}>{item.name}</Text>
                  <Text style={styles.sanyuktDesc}>{item.desc}</Text>

                  <View style={styles.sanyuktList}>
                    {item.items.map((sub, sIdx) => (
                      <View key={sIdx} style={styles.sanyuktItemRow}>
                        <Text style={styles.sanyuktItemEmoji}>{sub.emoji}</Text>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.sanyuktItemLetter}>{sub.letter}</Text>
                          <Text style={styles.sanyuktItemWords}>{sub.words}</Text>
                        </View>
                      </View>
                    ))}
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* 4. GINTI 11-20 */}
          {selectedTopic === 'ginti_11_20' && (
            <View>
              <View style={styles.sectionHeaderBox}>
                <Text style={styles.sectionTitle}>🔟 हिंदी गिनती (११ से २० तक)</Text>
                <Text style={styles.sectionDesc}>
                  आओ मिलकर जोर से पढ़ें और याद करें:
                </Text>
              </View>

              <View style={styles.gintiGrid}>
                {ginti11to20.map((item, idx) => (
                  <View key={idx} style={styles.gintiCard}>
                    <Text style={styles.gintiNo}>{item.no}</Text>
                    <Text style={styles.gintiWord}>{item.word}</Text>
                    <Text style={styles.gintiEn}>{item.en}</Text>
                    <Text style={styles.gintiMeaning}>{item.meaning}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* 5. DINO AUR RITUEN */}
          {selectedTopic === 'dino_aur_rituen' && (
            <View>
              <View style={styles.sectionHeaderBox}>
                <Text style={styles.sectionTitle}>📅 सप्ताह के दिन और भारत की ऋतुएं</Text>
                <Text style={styles.sectionDesc}>
                  हफ्ते के सात दिन और मौसम की चार सुंदर ऋतुएं:
                </Text>
              </View>

              {dinoRituenData.map((item, idx) => (
                <View key={idx} style={[styles.calendarCard, { borderLeftColor: item.color, borderLeftWidth: 4 }]}>
                  <View style={styles.calendarHeader}>
                    <Text style={styles.calendarEmoji}>{item.emoji}</Text>
                    <Text style={styles.calendarTitle}>{item.title}</Text>
                  </View>

                  <View style={styles.calendarList}>
                    {item.items.map((sub, sIdx) => (
                      <View key={sIdx} style={styles.calendarItemRow}>
                        <View style={styles.dayDot} />
                        <View style={{ flex: 1 }}>
                          <View style={styles.dayTitleRow}>
                            <Text style={styles.dayName}>{sub.day}</Text>
                            <Text style={styles.dayEn}>({sub.en})</Text>
                          </View>
                          <Text style={styles.dayNote}>{sub.note}</Text>
                        </View>
                      </View>
                    ))}
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* 6. BAL KAVITAEN */}
          {selectedTopic === 'bal_kavitaen' && (
            <View>
              <View style={styles.sectionHeaderBox}>
                <Text style={styles.sectionTitle}>🎵 प्रसिद्ध बाल कविताएँ (गाओ और झूमो!)</Text>
                <Text style={styles.sectionDesc}>
                  हाथ हिलाकर ताल के साथ बोलो:
                </Text>
              </View>

              {balKavitaenData.map((poem, idx) => (
                <View key={idx} style={[styles.poemCard, { borderLeftColor: poem.color, borderLeftWidth: 4 }]}>
                  <View style={styles.poemHeader}>
                    <Text style={styles.poemTitle}>{poem.title}</Text>
                    <Text style={styles.poetName}>रचयिता: {poem.poet}</Text>
                  </View>
                  <View style={styles.poemTextBox}>
                    <Text style={styles.poemLines}>{poem.lines}</Text>
                  </View>
                  <View style={styles.moralBox}>
                    <Text style={styles.moralText}>💡 क्या सीखा: {poem.moral}</Text>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* 7. BAL KAHANIYAN */}
          {selectedTopic === 'bal_kahaniyan' && (
            <View>
              <View style={styles.sectionHeaderBox}>
                <Text style={styles.sectionTitle}>📖 प्यारी बाल कहानियाँ</Text>
                <Text style={styles.sectionDesc}>
                  सुनो, पढ़ो और अच्छी सीख पाओ:
                </Text>
              </View>

              {balKahaniyanData.map((story, idx) => (
                <View key={idx} style={[styles.storyCard, { borderLeftColor: story.color, borderLeftWidth: 4 }]}>
                  <View style={styles.storyHeader}>
                    <Text style={styles.storyEmoji}>{story.emoji}</Text>
                    <Text style={styles.storyTitle}>{story.title}</Text>
                  </View>
                  <Text style={styles.storyText}>{story.story}</Text>
                  <View style={styles.shikshaBox}>
                    <Text style={styles.shikshaText}>🌟 प्यारी सीख: {story.shiksha}</Text>
                  </View>
                </View>
              ))}
            </View>
          )}
        </Animated.View>

        {selectedTopic && (
          <TopicUnlockBar
            classKey="class2"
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
            accentColor={topics.find((t) => t.id === selectedTopic)?.color || '#8B5CF6'}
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
  topicsWrapper: {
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
  contentContainer: {
    marginHorizontal: moderateScale(14),
  },
  sectionHeaderBox: {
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
  matraCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: moderateScale(14),
    marginBottom: moderateScale(10),
    borderWidth: 1,
    borderColor: '#EDF2F7',
    elevation: 2,
  },
  matraHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  matraBadge: {
    width: moderateScale(38),
    height: moderateScale(38),
    borderRadius: moderateScale(19),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: moderateScale(10),
  },
  matraBadgeText: {
    fontSize: moderateScale(18),
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  matraInfo: {
    flex: 1,
  },
  matraName: {
    fontSize: moderateScale(15),
    fontWeight: '700',
    color: '#2D3748',
  },
  matraSound: {
    fontSize: moderateScale(11.5),
    color: '#718096',
    marginTop: 2,
  },
  examplesBox: {
    backgroundColor: '#F7FAFC',
    borderRadius: 10,
    padding: moderateScale(10),
    marginTop: moderateScale(8),
    borderWidth: 1,
    borderColor: '#EDF2F7',
  },
  exampleTitle: {
    fontSize: moderateScale(11),
    fontWeight: '700',
    color: '#4A5568',
    marginBottom: 2,
  },
  examplesText: {
    fontSize: moderateScale(13.5),
    color: '#2D3748',
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  sentenceBox: {
    backgroundColor: '#FFF9F5',
    borderRadius: 10,
    padding: moderateScale(10),
    marginTop: moderateScale(8),
    borderWidth: 1,
    borderColor: '#FEEBC8',
  },
  sentenceLabel: {
    fontSize: moderateScale(11),
    fontWeight: '700',
    color: '#DD6B20',
    marginBottom: 2,
  },
  sentenceText: {
    fontSize: moderateScale(13),
    color: '#744210',
    lineHeight: moderateScale(18),
  },
  shabdSectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: moderateScale(14),
    marginBottom: moderateScale(12),
    borderWidth: 1,
    borderColor: '#EDF2F7',
    elevation: 2,
  },
  shabdSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: moderateScale(10),
  },
  shabdSectionTitle: {
    fontSize: moderateScale(15),
    fontWeight: '700',
    color: '#2D3748',
  },
  shabdCountBadge: {
    fontSize: moderateScale(12),
    fontWeight: '600',
  },
  wordsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  singleWordCard: {
    width: '31%',
    backgroundColor: '#F7FAFC',
    borderRadius: 12,
    paddingVertical: moderateScale(10),
    alignItems: 'center',
    marginBottom: moderateScale(8),
    borderWidth: 1,
    borderColor: '#EDF2F7',
  },
  singleWordEmoji: {
    fontSize: moderateScale(22),
    marginBottom: 2,
  },
  singleWordText: {
    fontSize: moderateScale(15),
    fontWeight: '700',
    color: '#2D3748',
  },
  singleWordSplit: {
    fontSize: moderateScale(10),
    color: '#718096',
    marginTop: 2,
  },
  practiceSentenceBox: {
    backgroundColor: '#FFFAF0',
    borderRadius: 10,
    padding: moderateScale(10),
    marginTop: moderateScale(6),
    borderWidth: 1,
    borderColor: '#FEEBC8',
  },
  practiceSentenceLabel: {
    fontSize: moderateScale(11),
    fontWeight: '700',
    color: '#DD6B20',
    marginBottom: 2,
  },
  practiceSentenceText: {
    fontSize: moderateScale(13),
    color: '#744210',
    fontWeight: '600',
  },
  sanyuktCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: moderateScale(14),
    marginBottom: moderateScale(12),
    borderWidth: 1,
    borderColor: '#EDF2F7',
    elevation: 2,
  },
  sanyuktTitle: {
    fontSize: moderateScale(15.5),
    fontWeight: '700',
    color: '#2D3748',
    marginBottom: 4,
  },
  sanyuktDesc: {
    fontSize: moderateScale(12),
    color: '#718096',
    marginBottom: moderateScale(10),
  },
  sanyuktList: {
    gap: moderateScale(8),
  },
  sanyuktItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F7FAFC',
    borderRadius: 10,
    padding: moderateScale(10),
    borderWidth: 1,
    borderColor: '#EDF2F7',
  },
  sanyuktItemEmoji: {
    fontSize: moderateScale(22),
    marginRight: moderateScale(10),
  },
  sanyuktItemLetter: {
    fontSize: moderateScale(14),
    fontWeight: '700',
    color: '#319795',
  },
  sanyuktItemWords: {
    fontSize: moderateScale(12.5),
    color: '#2D3748',
    marginTop: 2,
  },
  gintiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  gintiCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: moderateScale(12),
    marginBottom: moderateScale(10),
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EDF2F7',
    elevation: 2,
  },
  gintiNo: {
    fontSize: moderateScale(26),
    fontWeight: 'bold',
    color: '#FF6B6B',
    marginBottom: 2,
  },
  gintiWord: {
    fontSize: moderateScale(15),
    fontWeight: '700',
    color: '#2D3748',
  },
  gintiEn: {
    fontSize: moderateScale(11.5),
    color: '#6B46C1',
    marginTop: 2,
  },
  gintiMeaning: {
    fontSize: moderateScale(10.5),
    color: '#718096',
    marginTop: 2,
  },
  calendarCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: moderateScale(14),
    marginBottom: moderateScale(12),
    borderWidth: 1,
    borderColor: '#EDF2F7',
    elevation: 2,
  },
  calendarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: moderateScale(10),
  },
  calendarEmoji: {
    fontSize: moderateScale(24),
    marginRight: moderateScale(8),
  },
  calendarTitle: {
    fontSize: moderateScale(15.5),
    fontWeight: '700',
    color: '#2D3748',
  },
  calendarList: {
    gap: moderateScale(6),
  },
  calendarItemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#F7FAFC',
    borderRadius: 10,
    padding: moderateScale(10),
    borderWidth: 1,
    borderColor: '#EDF2F7',
  },
  dayDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#3182CE',
    marginTop: 5,
    marginRight: moderateScale(8),
  },
  dayTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dayName: {
    fontSize: moderateScale(14),
    fontWeight: '700',
    color: '#2D3748',
    marginRight: 6,
  },
  dayEn: {
    fontSize: moderateScale(12),
    color: '#319795',
  },
  dayNote: {
    fontSize: moderateScale(12),
    color: '#718096',
    marginTop: 2,
    lineHeight: moderateScale(16),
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
  poemHeader: {
    marginBottom: moderateScale(8),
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
  },
  poemTextBox: {
    backgroundColor: '#FFF5F7',
    borderRadius: 12,
    padding: moderateScale(12),
    marginBottom: moderateScale(8),
    borderWidth: 1,
    borderColor: '#FED7E2',
  },
  poemLines: {
    fontSize: moderateScale(13.5),
    color: '#702459',
    lineHeight: moderateScale(22),
    fontStyle: 'italic',
  },
  moralBox: {
    backgroundColor: '#EDF2F7',
    borderRadius: 8,
    padding: moderateScale(8),
  },
  moralText: {
    fontSize: moderateScale(12),
    color: '#4A5568',
    fontWeight: '500',
  },
  storyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: moderateScale(14),
    marginBottom: moderateScale(12),
    borderWidth: 1,
    borderColor: '#EDF2F7',
    elevation: 2,
  },
  storyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: moderateScale(8),
  },
  storyEmoji: {
    fontSize: moderateScale(26),
    marginRight: moderateScale(8),
  },
  storyTitle: {
    fontSize: moderateScale(16),
    fontWeight: '700',
    color: '#2D3748',
  },
  storyText: {
    fontSize: moderateScale(13),
    color: '#4A5568',
    lineHeight: moderateScale(20),
    marginBottom: moderateScale(10),
  },
  vilomGrid: {
    gap: 10,
  },
  vilomCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  vilomPairRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  vilomWordBox1: {
    flex: 1,
    backgroundColor: '#EEF2FF',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  vilomWordText: {
    fontSize: moderateScale(15),
    fontWeight: '800',
    color: '#4338CA',
  },
  vilomCrossText: {
    paddingHorizontal: 10,
    fontSize: moderateScale(16),
    color: '#94A3B8',
    fontWeight: '900',
  },
  vilomWordBox2: {
    flex: 1,
    backgroundColor: '#FEF3C7',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  vilomSentence: {
    fontSize: moderateScale(12.5),
    color: '#475569',
    lineHeight: moderateScale(17),
    fontStyle: 'italic',
  },
  paryayCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  paryayHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  paryayMainWord: {
    fontSize: moderateScale(16.5),
    fontWeight: '900',
    color: '#0F172A',
  },
  paryayBadge: {
    fontSize: moderateScale(11),
    fontWeight: '700',
    color: '#8B5CF6',
    backgroundColor: '#F5F3FF',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  paryayChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8,
  },
  paryayChip: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  paryayChipText: {
    fontSize: moderateScale(13),
    fontWeight: '700',
    color: '#334155',
  },
  paryaySentence: {
    fontSize: moderateScale(12),
    color: '#64748B',
    lineHeight: moderateScale(16),
  },

  shikshaBox: {
    backgroundColor: '#E6FFFA',
    borderRadius: 10,
    padding: moderateScale(10),
    borderWidth: 1,
    borderColor: '#B2F5EA',
  },
  shikshaText: {
    fontSize: moderateScale(12.5),
    color: '#234E52',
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
});

export default Class2HindiScreen;