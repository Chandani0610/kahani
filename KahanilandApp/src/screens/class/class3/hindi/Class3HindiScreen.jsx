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
import SoundHelper from '../../../../utils/SoundHelper';
import { useScreenInsets } from '../../../../hooks/useScreenInsets';
import { moderateScale } from '../../../../utils/responsive';


const Class3HindiScreen = ({ navigation, route }) => {
  const { statusBarHeight, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const [selectedTopic, setSelectedTopic] = useState(route?.params?.topicId || null);
  const [completedTopics, setCompletedTopics] = useState([]);
  const [expandedItem, setExpandedItem] = useState(null);
  const [quizScore, setQuizScore] = useState(0);
  const [selectedQuizAnswer, setSelectedQuizAnswer] = useState({});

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
    classProgressService.getCompletedTopics('class3', 'hindi').then((topics) => {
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
    { id: 'sanyukt_vyanjan', name: 'संयुक्त व द्वित्व वर्ण', icon: 'extension', emoji: '🧩', gradient: ['#6C5CE7', '#8E44AD'] },
    { id: 'kriya_basic', name: 'काम वाले शब्द (क्रिया)', icon: 'directions-run', emoji: '🏃', gradient: ['#00B894', '#00CEC9'] },
    { id: 'sangya', name: 'संज्ञा (Noun)', icon: 'label', emoji: '🏷️', gradient: ['#FF6B6B', '#FF8E53'] },
    { id: 'sarvanam', name: 'सर्वनाम (Pronoun)', icon: 'person', emoji: '👤', gradient: ['#A29BFE', '#6C5CE7'] },
    { id: 'ling', name: 'लिंग (Gender)', icon: 'wc', emoji: '👫', gradient: ['#4ECDC4', '#2BCBBA'] },
    { id: 'vachan', name: 'वचन (Number)', icon: 'filter-none', emoji: '🔢', gradient: ['#FF9F43', '#F39C12'] },
    { id: 'vilom', name: 'उलटे शब्द (विलोम)', icon: 'swap-horiz', emoji: '🔄', gradient: ['#F368E0', '#B53471'] },
    { id: 'paryayvachi', name: 'समानार्थी (पर्यायवाची)', icon: 'collections-bookmark', emoji: '📚', gradient: ['#45B7D1', '#0984E3'] },
    { id: 'kahaniyan', name: 'मज़ेदार कहानियाँ', icon: 'menu-book', emoji: '📖', gradient: ['#00B894', '#00CEC9'] },
    { id: 'kavitaen', name: 'सुंदर कविताएँ', icon: 'music-note', emoji: '🎵', gradient: ['#FD79A8', '#E84393'] },
    { id: 'gadyansh', name: 'अपठित गद्यांश', icon: 'description', emoji: '📝', gradient: ['#FFA502', '#E67E22'] },
    { id: 'ginti', name: 'गिनती (१-३०)', icon: 'format-list-numbered', emoji: '🔟', gradient: ['#6C5CE7', '#8E44AD'] },
  ];

  // 11. संयुक्त व्यंजन एवं द्वित्व व्यंजन (Class 3 Core Hindi)
  const sanyuktVyanjanData = [
    {
      letter: 'क्ष (क् + ष)',
      words: ['कक्षा (Class)', 'पक्षी (Bird)', 'वृक्ष (Tree)', 'क्षमा (Forgive)'],
      sentence: 'पेड़ पर सुंदर पक्षी चहक रहे हैं। 🦜',
      emoji: '🌳',
      color: '#FF6B6B'
    },
    {
      letter: 'त्र (त् + र)',
      words: ['मित्र (Friend)', 'चित्र (Picture)', 'पत्र (Letter)', 'त्रिशूल (Trishul)'],
      sentence: 'रोहन मेरा सबसे सच्चा मित्र है। 👦',
      emoji: '🎨',
      color: '#4ECDC4'
    },
    {
      letter: 'ज्ञ (ज् + ञ)',
      words: ['ज्ञानी (Wise)', 'ज्ञान (Knowledge)', 'यज्ञ (Yagya)', 'विज्ञान (Science)'],
      sentence: 'किताबें पढ़ने से ज्ञान बढ़ता है। 📚',
      emoji: '🧠',
      color: '#FFA502'
    },
    {
      letter: 'श्र (श् + र)',
      words: ['श्रमिक (Worker)', 'विश्राम (Rest)', 'श्रीमान (Mister)', 'परिश्रम (Hard work)'],
      sentence: 'सफलता पाने के लिए परिश्रम करो। 🥇',
      emoji: '💼',
      color: '#6C5CE7'
    },
  ];

  const dvitvaVyanjanData = [
    { combo: 'क्क (क् + क)', word: 'पक्का (Strong / Pakka)', example: 'यह पक्की सड़क है। 🛣️' },
    { combo: 'च्च (च् + च)', word: 'सच्चा (Truthful / Saccha)', example: 'सच्चा मित्र हमेशा मदद करता है। 🤝' },
    { combo: 'त्त (त् + त)', word: 'पत्ता (Green Leaf / Patta)', example: 'पेड़ से हरा पत्ता गिरा। 🍃' },
    { combo: 'ल्ल (ल् + ल)', word: 'बिल्ली (Cat / Billi)', example: 'सफ़ेद बिल्ली दूध पीती है। 🐱' },
    { combo: 'ब्ब (ब् + ब)', word: 'डिब्बा (Box / Dibba)', example: 'टिफिन का डिब्बा खोलो। 🍱' },
    { combo: 'म्म (म् + म)', word: 'चम्मच (Spoon / Chammach)', example: 'चम्मच से गरम खीर खाओ। 🥄' },
  ];

  // 12. क्रिया - काम वाले शब्द (Class 3 Core Hindi)
  const kriyaBasicData = [
    {
      action: 'पढ़ना (Reading)',
      meaning: 'पुस्तकों से ज्ञान पाना',
      example: 'अमन रोज़ सुबह बाल-पत्रिका पढ़ता है। 📖',
      emoji: '📖',
      color: '#0984E3'
    },
    {
      action: 'लिखना (Writing)',
      example: 'सलोनी सुंदर सुलेख लिखती है। ✍️',
      meaning: 'कापी पर विचार दर्ज करना',
      emoji: '✍️',
      color: '#00B894'
    },
    {
      action: 'दौड़ना (Running)',
      meaning: 'तेज़ कदमों से आगे बढ़ना',
      example: 'चीता जंगल में बहुत तेज़ दौड़ता है। 🐆',
      emoji: '🏃',
      color: '#E17055'
    },
    {
      action: 'तैरना (Swimming)',
      meaning: 'पानी में आगे बढ़ना',
      example: 'छोटी मछलियाँ नदी में तैरती हैं। 🐟',
      emoji: '🏊',
      color: '#00CEC9'
    },
    {
      action: 'उड़ना (Flying)',
      meaning: 'आसमान में पंख फैलाना',
      example: 'रंग-बिरंगी तितली फूलों पर उड़ती है। 🦋',
      emoji: '🕊️',
      color: '#6C5CE7'
    },
    {
      action: 'हँसना (Laughing)',
      meaning: 'खुशी से मुस्कुराना व खिलखिलाना',
      example: 'चुटकला सुनकर सारे बच्चे खिलखिलाकर हँसे। 😄',
      emoji: '😂',
      color: '#FD79A8'
    },
  ];

  // 1. संज्ञा (Grade 3 Child-Friendly)
  const sangyaTypes = [
    {
      type: 'व्यक्तिवाचक संज्ञा (Special Name)',
      def: 'किसी खास दोस्त, शहर या नदी का अपना असली नाम! 🌟',
      examples: ['राम', 'गंगा', 'दिल्ली', 'हिमालय', 'भारत'],
      emoji: '🏛️',
      color: '#FF6B6B',
    },
    {
      type: 'जातिवाचक संज्ञा (Group / Common Name)',
      def: 'पूरी टोली या जाति का एक साझा नाम! 🌳',
      examples: ['लड़का', 'नदी', 'पेड़', 'शहर', 'पशु'],
      emoji: '🌳',
      color: '#4ECDC4',
    },
    {
      type: 'भाववाचक संज्ञा (Feeling Name)',
      def: 'दिल का प्यारा एहसास जिसे छू नहीं सकते, बस महसूस करते हैं! 💖',
      examples: ['बचपन', 'सुंदरता', 'मिठास', 'मित्रता', 'खुशी'],
      emoji: '💖',
      color: '#FFA502',
    },
  ];

  // 2. सर्वनाम
  const sarvanamWords = [
    { word: 'मैं / हम', usage: 'अपने लिए बोलने वाले प्यारे शब्द (उदा. मैं रोज़ दूध पीता हूँ। 🥛)', tag: 'उत्तम पुरुष' },
    { word: 'तुम / आप', usage: 'सामने वाले दोस्त या बड़ों से बात करते समय (उदा. आप कैसे हैं? 😊)', tag: 'मध्यम पुरुष' },
    { word: 'वह / वे', usage: 'किसी तीसरे साथी के बारे में बात करते समय (उदा. वह खेल रहा है। ⚽)', tag: 'अन्य पुरुष' },
    { word: 'यह / ये', usage: 'पास रखी प्यारी चीज़ के लिए (उदा. यह मेरी सुंदर किताब है। 📚)', tag: 'निश्चयवाचक' },
    { word: 'कोई / कुछ', usage: 'जब पक्का न पता हो (उदा. दरवाज़े पर कोई खड़ा है! 🚪)', tag: 'अनिश्चयवाचक' },
    { word: 'कौन / क्या', usage: 'सवाल पूछने वाले जादुई शब्द (उदा. तुम्हारा नाम क्या है? ❓)', tag: 'प्रश्नवाचक' },
  ];

  // 3. लिंग
  const lingPairs = [
    { puling: 'लड़का', striling: 'लड़की', emoji: '👦👧' },
    { puling: 'शेर', striling: 'शेरनी', emoji: '🦁' },
    { puling: 'राजा', striling: 'रानी', emoji: '👑' },
    { puling: 'मोर', striling: 'मोरनी', emoji: '🦚' },
    { puling: 'पिता', striling: 'माता', emoji: '👨‍👩‍👧' },
    { puling: 'भाई', striling: 'बहन', emoji: '👫' },
    { puling: 'बैल', striling: 'गाय', emoji: '🐂🐄' },
    { puling: 'धोबी', striling: 'धोबिन', emoji: '🧺' },
    { puling: 'घोड़ा', striling: 'घोड़ी', emoji: '🐴' },
    { puling: 'हाथी', striling: 'हथिनी', emoji: '🐘' },
    { puling: 'शिक्षक', striling: 'शिक्षिका', emoji: '👨‍🏫👩‍🏫' },
    { puling: 'बकरा', striling: 'बकरी', emoji: '🐐' },
  ];

  // 4. वचन
  const vachanPairs = [
    { ekvachan: 'किताब (एक)', bahuvachan: 'किताबें (अनेक)', emoji: '📚' },
    { ekvachan: 'लड़का (एक)', bahuvachan: 'लड़के (अनेक)', emoji: '👦👦' },
    { ekvachan: 'पत्ता (एक)', bahuvachan: 'पत्ते (अनेक)', emoji: '🍃' },
    { ekvachan: 'आँख (एक)', bahuvachan: 'आँखें (दो)', emoji: '👀' },
    { ekvachan: 'नदी (एक)', bahuvachan: 'नदियाँ (अनेक)', emoji: '🌊' },
    { ekvachan: 'चिड़िया (एक)', bahuvachan: 'चिड़ियाँ (अनेक)', emoji: '🐦' },
    { ekvachan: 'तितली (एक)', bahuvachan: 'तितलियाँ (अनेक)', emoji: '🦋' },
    { ekvachan: 'तारा (एक)', bahuvachan: 'तारे (अनेक)', emoji: '⭐' },
    { ekvachan: 'पौधा (एक)', bahuvachan: 'पौधे (अनेक)', emoji: '🌱' },
    { ekvachan: 'गुड़िया (एक)', bahuvachan: 'गुड़ियाँ (अनेक)', emoji: '🪆' },
  ];

  // 5. विलोम शब्द
  const vilomWords = [
    { word: 'दिन', vilom: 'रात', emoji: '☀️🌙' },
    { word: 'बड़ा', vilom: 'छोटा', emoji: '🐘🐭' },
    { word: 'गरम', vilom: 'ठंडा', emoji: '🔥❄️' },
    { word: 'ऊपर', vilom: 'नीचे', emoji: '⬆️⬇️' },
    { word: 'सुख', vilom: 'दुख', emoji: '😊😢' },
    { word: 'सच', vilom: 'झूठ', emoji: '👍👎' },
    { word: 'अच्छा', vilom: 'बुरा', emoji: '🌟💔' },
    { word: 'अमीर', vilom: 'गरीब', emoji: '💎🪙' },
    { word: 'मित्र', vilom: 'शत्रु', emoji: '🤝⚔️' },
    { word: 'नया', vilom: 'पुराना', emoji: '✨📦' },
    { word: 'हँसना', vilom: 'रोना', emoji: '😄😭' },
  ];

  // 6. पर्यायवाची शब्द
  const paryayvachiWords = [
    { word: 'पानी', paryay: 'जल, नीर, वारि', emoji: '💧' },
    { word: 'सूर्य', paryay: 'सूरज, दिनकर, भास्कर', emoji: '☀️' },
    { word: 'हवा', paryay: 'पवन, समीर, वायु', emoji: '💨' },
    { word: 'पेड़', paryay: 'वृक्ष, तरु, पादप', emoji: '🌳' },
    { word: 'फूल', paryay: 'पुष्प, सुमन, कुसुम', emoji: '🌸' },
    { word: 'आँख', paryay: 'नेत्र, नयन, चक्षु', emoji: '👁️' },
    { word: 'घर', paryay: 'गृह, आलय, सदन', emoji: '🏠' },
    { word: 'आकाश', paryay: 'गगन, नभ, अंबर', emoji: '🌌' },
    { word: 'माता', paryay: 'माँ, जननी, अम्मा', emoji: '👩' },
  ];

  // 7. बाल कहानियाँ
  const kahaniyanList = [
    {
      title: 'शेर और नन्हा चूहा 🦁🐭',
      moral: 'किसी को छोटा मत समझो, नन्हा दोस्त भी बड़ा काम कर सकता है!',
      content:
        'जंगल में एक विशाल शेर सो रहा था। एक छोटा नटखट चूहा उसके शरीर पर फुदकने लगा। शेर की नींद टूट गई और उसने गुस्से में चूहे को पंजे में पकड़ लिया। चूहे ने हाथ जोड़कर कहा—"महाराज, मुझे छोड़ दीजिए, कभी मैं भी आपके काम आऊँगा।" शेर हँसा और तरस खाकर उसे छोड़ दिया। कुछ दिन बाद शेर एक शिकारी के मज़बूत जाल में फँस गया। वह ज़ोर-ज़ोर से दहाड़ने लगा। नन्हे चूहे ने शेर की आवाज़ सुनी और झटपट दौड़ आया। उसने अपने तेज़ दाँतों से जाल की रस्सियां काट डालीं और शेर को आज़ाद कर दिया। दोनों पक्के दोस्त बन गए।',
    },
    {
      title: 'चालाक लोमड़ी और कौवा 🦊🦅',
      moral: 'झूठी तारीफ करने वालों की बातों में कभी नहीं आना चाहिए!',
      content:
        'एक कौवे को कहीं से स्वादिष्ट रोटी का टुकड़ा मिला। वह पेड़ की डाल पर बैठकर रोटी खाने लगा। तभी वहाँ एक भूखी चालाक लोमड़ी आई। रोटी देखकर लोमड़ी के मुँह में पानी आ गया। उसने मीठी आवाज़ में कहा—"कौवे भैया! आप कितने सुंदर हैं और आपकी आवाज़ कितनी सुरीली है! ज़रा एक प्यारा सा गाना तो सुनाइए।" कौवा अपनी झूठी तारीफ सुनकर बहुत खुश हुआ और काँव-काँव करने लगा। जैसे ही उसने मुँह खोला, रोटी नीचे गिर गई और लोमड़ी रोटी लेकर भाग गई!',
    },
    {
      title: 'एकता में बल (किसान और चार बेटे) 🌾',
      moral: 'मिलजुलकर रहने में ही असली ताकत है!',
      content:
        'एक बूढ़े किसान के चार बेटे थे जो आपस में हमेशा लड़ते रहते थे। एक दिन किसान ने चारों को एक-एक पतली लकड़ी देकर तोड़ने को कहा। सबने आसानी से लकड़ी तोड़ दी। फिर किसान ने चार लकड़ियों का एक गट्ठर बाँधकर दिया और तोड़ने को कहा। कोई भी बेटा उस गट्ठर को नहीं तोड़ सका। किसान ने समझाया—"जब तक तुम चारों अलग रहोगे, कोई भी तुम्हें हरा देगा। लेकिन जब मिलकर एक साथ रहोगे, तो कोई तुम्हारा बाल भी बांका नहीं कर सकेगा।"',
    },
  ];

  // 8. कविताएँ
  const kavitaenList = [
    {
      title: 'प्रकृति का संदेश 🏔️🌊',
      poet: 'सोहनलाल द्विवेदी',
      lines:
        'पर्वत कहता शीश उठाकर, तुम भी ऊँचे बन जाओ।\nसागर कहता है लहराकर, मन में गहराई लाओ।\nसमझ रहे हो क्या कहती हैं, उठ-उठ गिर-गिर तरल तरंग?\nभर लो भर लो अपने मन में, मीठी-मीठी मृदुल उमंग!\nपृथ्वी कहती धैर्य न छोड़ो, कितना ही हो सिर पर भार,\nनभ कहता है फैलो इतना, ढक लो तुम सारा संसार।',
      meaning: 'प्रकृति हमें पर्वत जैसा ऊँचा, सागर जैसा गहरा और नभ जैसा विशाल बनने की सीख देती है।',
    },
    {
      title: 'हम नन्हे-नन्हे बच्चे हैं 🇮🇳👦',
      poet: 'सोहनलाल द्विवेदी',
      lines:
        'हम नन्हे-नन्हे बच्चे हैं, नादान उम्र के कच्चे हैं,\nपर अपनी धुन के सच्चे हैं, भारत की शान बढ़ाएंगे!\nहम पथ पर आगे बढ़ते जाएंगे, हिम्मत का पाठ पढ़ाएंगे,\nजननी की जय-जय गाएंगे, तिरंगा हाथ लहराएंगे!',
      meaning: 'बच्चे देश के सच्चे वीर और भविष्य का मान-सम्मान हैं।',
    },
  ];

  // 9. गद्यांश
  const gadyanshPassage = {
    title: 'हमारा प्यारा राष्ट्रीय ध्वज तिरंगा',
    emoji: '🇮🇳',
    text:
      'हमारा राष्ट्रीय ध्वज तिरंगा भारत की आज़ादी और एकता का गौरव है। इसमें तीन सुंदर रंग हैं। सबसे ऊपर केसरिया रंग है, जो साहस का प्रतीक है। बीच में सफ़ेद रंग शांति का संदेश देता है। सबसे नीचे हरा रंग हमारी हरी-भरी खुशहाल धरती को दर्शाता है। सफ़ेद पट्टी के बीच में नीले रंग का २४ तीलियों वाला अशोक चक्र होता है, जो हमें हमेशा आगे बढ़ते रहने की सीख देता है।',
    questions: [
      { q: 'तिरंगे में सबसे ऊपर कौन सा रंग है?', a: 'केसरिया (साहस का प्रतीक)' },
      { q: 'अशोक चक्र में कितनी तीलियाँ होती हैं?', a: '२४ (चौबीस तीलियाँ)' },
      { q: 'सफ़ेद रंग किस बात का प्रतीक है?', a: 'शांति और सच्चाई का प्रतीक' },
      { q: 'हरा रंग क्या दर्शाता है?', a: 'धरती की खुशहाली व हरियाली' },
    ],
  };

  // 10. गिनती
  const gintiData = [
    { no: '१', word: 'एक', en: '1' },
    { no: '२', word: 'दो', en: '2' },
    { no: '३', word: 'तीन', en: '3' },
    { no: '४', word: 'चार', en: '4' },
    { no: '५', word: 'पाँच', en: '5' },
    { no: '६', word: 'छह', en: '6' },
    { no: '७', word: 'सात', en: '7' },
    { no: '८', word: 'आठ', en: '8' },
    { no: '९', word: 'नौ', en: '9' },
    { no: '१०', word: 'दस', en: '10' },
    { no: '११', word: 'ग्यारह', en: '11' },
    { no: '१२', word: 'बारह', en: '12' },
    { no: '१३', word: 'तेरह', en: '13' },
    { no: '१४', word: 'चौदह', en: '14' },
    { no: '१५', word: 'पंद्रह', en: '15' },
    { no: '१६', word: 'सोलह', en: '16' },
    { no: '१७', word: 'सत्रह', en: '17' },
    { no: '१८', word: 'अठारह', en: '18' },
    { no: '१९', word: 'उन्नीस', en: '19' },
    { no: '२०', word: 'बीस', en: '20' },
    { no: '२१', word: 'इक्कीस', en: '21' },
    { no: '२२', word: 'बाईस', en: '22' },
    { no: '२३', word: 'तेईस', en: '23' },
    { no: '२४', word: 'चौबीस', en: '24' },
    { no: '२५', word: 'पच्चीस', en: '25' },
    { no: '२६', word: 'छब्बीस', en: '26' },
    { no: '२७', word: 'सत्ताईस', en: '27' },
    { no: '२८', word: 'अट्ठाईस', en: '28' },
    { no: '२९', word: 'उनतीस', en: '29' },
    { no: '३०', word: 'तीस', en: '30' },
  ];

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
        <View style={[styles.header, { minHeight: headerMinHeight, paddingTop: headerPaddingTop, paddingBottom: headerPaddingBottom, justifyContent: 'center' }]}>
          <ModernNurseryHeader
          title={"हिंदी व्याकरण व साहित्य"}
          subtitle={"संज्ञा, कहानियाँ, कविताएँ और गिनती 📚"}
          levelLabel="CLASS 3"
          onBack={handleBack}
          rightActions={<SubjectHeaderDoneButton classKey="class3" subjectKey="hindi" subjectName="Class 3 Hindi" />}
          stats={[
            { icon: '', label: '🪔 हिंदी ज्ञान' },
            { icon: '', label: '📖 पठन अभ्यास' },
            { icon: '⭐', label: 'Class 3' },
          ]}
        />
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.scrollContent, { paddingBottom: 40 }]}>
          <SubjectProgressBanner classKey="class3" subjectKey="hindi" subjectName="Hindi" />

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
              const chipColor = topic.color || '#6C5CE7';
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
                      <Text style={styles.headingEmoji}>{isLocked ? '🔒' : topic.emoji}</Text>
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
          title={"हिंदी व्याकरण व साहित्य"}
          subtitle={"संज्ञा, कहानियाँ, कविताएँ और गिनती 📚"}
          levelLabel="CLASS 3"
          onBack={handleBack}
          rightActions={<SubjectHeaderDoneButton classKey="class3" subjectKey="hindi" subjectName="Class 3 Hindi" />}
          stats={[
            { icon: '', label: '🪔 हिंदी ज्ञान' },
            { icon: '', label: '📖 पठन अभ्यास' },
            { icon: '⭐', label: 'Class 3' },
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
          <Icon name="arrow-back" size={15} color="#6C5CE7" />
          <Text style={[styles.breadcrumbBackPillText, { color: '#6C5CE7' }]}>सभी पाठ</Text>
        </TouchableOpacity>
        <Text style={styles.breadcrumbTopicInfo}>
          पाठ {currentTopicIndex + 1} of {topics.length}: {currentTopic?.name}
        </Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <SubjectProgressBanner classKey="class3" subjectKey="hindi" subjectName="Hindi" />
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

        {/* Content Body with Animation */}
        <Animated.View style={[styles.contentCard, { opacity: fadeAnim }]}>
          {/* 11. SANYUKT & DVITVA VYANJAN */}
          {selectedTopic === 'sanyukt_vyanjan' && (
            <View>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>🧩 संयुक्त व्यंजन (क्ष, त्र, ज्ञ, श्र)</Text>
                <Text style={styles.sectionDesc}>
                  दो अलग-अलग व्यंजनों के मिलने से बने चार खास संयुक्त वर्ण:
                </Text>
              </View>

              {sanyuktVyanjanData.map((item, idx) => (
                <View key={idx} style={[styles.infoCard, { borderLeftColor: item.color, borderLeftWidth: 4 }]}>
                  <View style={styles.cardTopRow}>
                    <Text style={styles.cardEmoji}>{item.emoji}</Text>
                    <Text style={[styles.cardTitle, { color: item.color }]}>{item.letter}</Text>
                  </View>
                  <View style={styles.examplesContainer}>
                    <Text style={styles.examplesLabel}>उदाहरण शब्द:</Text>
                    <View style={styles.tagWrap}>
                      {item.words.map((w, wIdx) => (
                        <View key={wIdx} style={styles.tag}>
                          <Text style={styles.tagText}>{w}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                  <Text style={{ fontSize: moderateScale(13), color: '#2D3436', marginTop: 8, fontStyle: 'italic' }}>
                    वाक्य: {item.sentence}
                  </Text>
                </View>
              ))}

              <View style={[styles.sectionHeader, { marginTop: 16 }]}>
                <Text style={styles.sectionTitle}>👯 द्वित्व व्यंजन (एक जैसे दो वर्ण)</Text>
                <Text style={styles.sectionDesc}>
                  जब एक ही वर्ण आधा और फिर पूरा मिलकर बोला जाए:
                </Text>
              </View>

              <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                {dvitvaVyanjanData.map((item, idx) => (
                  <View
                    key={idx}
                    style={{
                      width: '48%',
                      backgroundColor: '#FFF',
                      borderRadius: 14,
                      padding: 12,
                      marginBottom: 10,
                      borderWidth: 1,
                      borderColor: '#E2E8F0',
                      elevation: 1,
                    }}
                  >
                    <Text style={{ fontSize: moderateScale(15), fontWeight: '900', color: '#6C5CE7' }}>{item.combo}</Text>
                    <Text style={{ fontSize: moderateScale(16), fontWeight: '800', color: '#2D3436', marginTop: 4 }}>{item.word}</Text>
                    <Text style={{ fontSize: moderateScale(11), color: '#636E72', marginTop: 4 }}>{item.example}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* 12. KRIYA BASIC */}
          {selectedTopic === 'kriya_basic' && (
            <View>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>🏃 काम बताने वाले शब्द (क्रिया)</Text>
                <Text style={styles.sectionDesc}>
                  जिस शब्द से किसी काम के करने या होने का पता चले, उसे क्रिया कहते हैं!
                </Text>
              </View>

              {kriyaBasicData.map((item, idx) => (
                <View key={idx} style={[styles.infoCard, { borderLeftColor: item.color, borderLeftWidth: 4 }]}>
                  <View style={styles.cardTopRow}>
                    <Text style={styles.cardEmoji}>{item.emoji}</Text>
                    <Text style={[styles.cardTitle, { color: item.color }]}>{item.action}</Text>
                  </View>
                  <Text style={styles.cardDef}>अर्थ: {item.meaning}</Text>
                  <View style={{ backgroundColor: '#F8FAFC', padding: 8, borderRadius: 8, marginTop: 6 }}>
                    <Text style={{ fontSize: moderateScale(13), color: '#2D3436', fontWeight: '600' }}>
                      उदा: {item.example}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* 1. SANGYA */}
          {selectedTopic === 'sangya' && (
            <View>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>🏷️ संज्ञा मतलब नाम का जादू!</Text>
                <Text style={styles.sectionDesc}>
                  इस दुनिया में जिस भी दोस्त, जगह या प्यारी चीज़ का नाम होता है, वही संज्ञा है!
                </Text>
              </View>

              {sangyaTypes.map((item, idx) => (
                <View key={idx} style={[styles.infoCard, { borderLeftColor: item.color, borderLeftWidth: 4 }]}>
                  <View style={styles.cardTopRow}>
                    <Text style={styles.cardEmoji}>{item.emoji}</Text>
                    <Text style={styles.cardTitle}>{item.type}</Text>
                  </View>
                  <Text style={styles.cardDef}>{item.def}</Text>
                  <View style={styles.examplesContainer}>
                    <Text style={styles.examplesLabel}>उदाहरण:</Text>
                    <View style={styles.tagWrap}>
                      {item.examples.map((ex, eIdx) => (
                        <View key={eIdx} style={styles.tag}>
                          <Text style={styles.tagText}>{ex}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* 2. SARVANAM */}
          {selectedTopic === 'sarvanam' && (
            <View>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>👤 सर्वनाम - नाम की जगह आने वाले शब्द</Text>
                <Text style={styles.sectionDesc}>
                  बार-बार नाम न बोलकर प्यार से बुलाने वाले जादुई शब्द (जैसे: मैं, तुम, वह, आप):
                </Text>
              </View>

              {sarvanamWords.map((item, idx) => (
                <View key={idx} style={styles.infoCard}>
                  <View style={styles.cardTopRow}>
                    <Text style={[styles.cardTitle, { color: '#6C5CE7' }]}>{item.word}</Text>
                    <View style={styles.badgePill}>
                      <Text style={styles.badgePillText}>{item.tag}</Text>
                    </View>
                  </View>
                  <Text style={styles.cardDef}>{item.usage}</Text>
                </View>
              ))}
            </View>
          )}

          {/* 3. LING */}
          {selectedTopic === 'ling' && (
            <View>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>👫 लिंग (पुल्लिंग और स्त्रीलिंग)</Text>
                <Text style={styles.sectionDesc}>
                  लड़का या लड़की की सुंदर पहचान कराने वाले शब्द:
                </Text>
              </View>

              <View style={styles.gridTwo}>
                {lingPairs.map((item, idx) => (
                  <View key={idx} style={styles.pairCard}>
                    <Text style={styles.pairEmoji}>{item.emoji}</Text>
                    <View style={styles.pairTextRow}>
                      <Text style={styles.pairPuling}>{item.puling}</Text>
                      <Text style={styles.pairArrow}>⇄</Text>
                      <Text style={styles.pairStriling}>{item.striling}</Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* 4. VACHAN */}
          {selectedTopic === 'vachan' && (
            <View>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>🔢 वचन (एकवचन और बहुवचन)</Text>
                <Text style={styles.sectionDesc}>
                  जब चीज़ एक हो तो एकवचन, और जब बहुत सारी हों तो बहुवचन!
                </Text>
              </View>

              <View style={styles.gridTwo}>
                {vachanPairs.map((item, idx) => (
                  <View key={idx} style={styles.pairCard}>
                    <Text style={styles.pairEmoji}>{item.emoji}</Text>
                    <View style={styles.vachanTextCol}>
                      <Text style={styles.pairEkvachan}>{item.ekvachan}</Text>
                      <Text style={styles.pairBahuvachan}>{item.bahuvachan}</Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* 5. VILOM */}
          {selectedTopic === 'vilom' && (
            <View>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>🔄 उलटे अर्थ वाले शब्द (विलोम शब्द)</Text>
                <Text style={styles.sectionDesc}>
                  एक-दूसरे का बिल्कुल उल्टा मतलब बताने वाले मजेदार शब्द:
                </Text>
              </View>

              <View style={styles.gridTwo}>
                {vilomWords.map((item, idx) => (
                  <View key={idx} style={styles.pairCard}>
                    <Text style={styles.pairEmoji}>{item.emoji}</Text>
                    <View style={styles.pairTextRow}>
                      <Text style={styles.pairWord}>{item.word}</Text>
                      <Text style={styles.pairArrow}>✖</Text>
                      <Text style={styles.pairVilom}>{item.vilom}</Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* 6. PARYAYVACHI */}
          {selectedTopic === 'paryayvachi' && (
            <View>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>📚 पर्यायवाची शब्द (एक चीज़ के कई नाम)</Text>
                <Text style={styles.sectionDesc}>
                  एक ही वस्तु के अलग-अलग प्यारे नाम:
                </Text>
              </View>

              {paryayvachiWords.map((item, idx) => (
                <View key={idx} style={styles.infoCard}>
                  <View style={styles.cardTopRow}>
                    <Text style={styles.cardEmoji}>{item.emoji}</Text>
                    <Text style={[styles.cardTitle, { color: '#0984E3' }]}>{item.word}</Text>
                  </View>
                  <Text style={styles.paryayText}>अन्य नाम: {item.paryay}</Text>
                </View>
              ))}
            </View>
          )}

          {/* 7. KAHANIYAN */}
          {selectedTopic === 'kahaniyan' && (
            <View>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>📖 मज़ेदार बाल कहानियाँ</Text>
                <Text style={styles.sectionDesc}>
                  कहानियाँ सुनो और अच्छी सीख पाओ:
                </Text>
              </View>

              {kahaniyanList.map((story, idx) => (
                <View key={idx} style={styles.storyCard}>
                  <Text style={styles.storyTitle}>{story.title}</Text>
                  <Text style={styles.storyContent}>{story.content}</Text>
                  <View style={styles.shikshaBox}>
                    <Text style={styles.shikshaText}>🌟 सीख: {story.moral}</Text>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* 8. KAVITAEN */}
          {selectedTopic === 'kavitaen' && (
            <View>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>🎵 सुंदर बाल कविताएँ</Text>
                <Text style={styles.sectionDesc}>
                  गाकर पढ़ने वाली मीठी कविताएँ:
                </Text>
              </View>

              {kavitaenList.map((poem, idx) => (
                <View key={idx} style={styles.poemCard}>
                  <Text style={styles.poemTitle}>{poem.title}</Text>
                  <Text style={styles.poetName}>कवि: {poem.poet}</Text>
                  <View style={styles.poemBox}>
                    <Text style={styles.poemLines}>{poem.lines}</Text>
                  </View>
                  <View style={styles.meaningBox}>
                    <Text style={styles.meaningText}>💡 भावार्थ: {poem.meaning}</Text>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* 9. GADYANSH */}
          {selectedTopic === 'gadyansh' && (
            <View>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>📝 अपठित गद्यांश (पढ़ो और उत्तर दो)</Text>
                <Text style={styles.sectionDesc}>
                  पैराग्राफ को ध्यान से पढ़ो और नीचे दिए प्रश्नों के उत्तर समझो:
                </Text>
              </View>

              <View style={styles.storyCard}>
                <Text style={styles.storyTitle}>{gadyanshPassage.title} {gadyanshPassage.emoji}</Text>
                <Text style={styles.storyContent}>{gadyanshPassage.text}</Text>
                <View style={styles.qaContainer}>
                  <Text style={styles.qaHeading}>प्रश्नोत्तर:</Text>
                  {gadyanshPassage.questions.map((item, qIdx) => (
                    <View key={qIdx} style={styles.qaItem}>
                      <Text style={styles.questionText}>प्र. {item.q}</Text>
                      <Text style={styles.answerText}>उ. {item.a}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </View>
          )}

          {/* 10. GINTI */}
          {selectedTopic === 'ginti' && (
            <View>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>🔟 हिंदी गिनती (१ से ३० तक)</Text>
                <Text style={styles.sectionDesc}>
                  अंक और शब्दों को पहचानो:
                </Text>
              </View>

              <View style={styles.gintiGrid}>
                {gintiData.map((item, idx) => (
                  <View key={idx} style={styles.gintiCard}>
                    <Text style={styles.gintiNo}>{item.no}</Text>
                    <Text style={styles.gintiWord}>{item.word}</Text>
                    <Text style={styles.gintiEn}>({item.en})</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
        </Animated.View>
      
        {selectedTopic && (
          <TopicUnlockBar
            classKey="class3"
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
    color: '#6C5CE7',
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
    color: '#F4F7FD',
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
    borderColor: '#6C5CE7',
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
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: moderateScale(14),
    marginBottom: moderateScale(10),
    borderWidth: 1,
    borderColor: '#EDF2F7',
    elevation: 2,
  },
  cardTopRow: {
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
  cardDef: {
    fontSize: moderateScale(13),
    color: '#4A5568',
    lineHeight: moderateScale(18),
    marginBottom: 8,
  },
  examplesContainer: {
    backgroundColor: '#F7FAFC',
    borderRadius: 10,
    padding: moderateScale(10),
    borderWidth: 1,
    borderColor: '#EDF2F7',
  },
  examplesLabel: {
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
  badgePill: {
    backgroundColor: '#EBF4FF',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    marginLeft: 'auto',
  },
  badgePillText: {
    fontSize: moderateScale(10.5),
    color: '#3182CE',
    fontWeight: '700',
  },
  gridTwo: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  pairCard: {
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
  pairEmoji: {
    fontSize: moderateScale(22),
    marginBottom: 4,
  },
  pairTextRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pairPuling: {
    fontSize: moderateScale(13.5),
    fontWeight: '700',
    color: '#2B6CB0',
  },
  pairArrow: {
    fontSize: moderateScale(12),
    color: '#A0AEC0',
    marginHorizontal: 4,
  },
  pairStriling: {
    fontSize: moderateScale(13.5),
    fontWeight: '700',
    color: '#D53F8C',
  },
  vachanTextCol: {
    alignItems: 'center',
  },
  pairEkvachan: {
    fontSize: moderateScale(13),
    fontWeight: '700',
    color: '#2D3748',
  },
  pairBahuvachan: {
    fontSize: moderateScale(13),
    fontWeight: '700',
    color: '#DD6B20',
    marginTop: 2,
  },
  pairWord: {
    fontSize: moderateScale(13.5),
    fontWeight: '700',
    color: '#2D3748',
  },
  pairVilom: {
    fontSize: moderateScale(13.5),
    fontWeight: '700',
    color: '#E53E3E',
  },
  paryayText: {
    fontSize: moderateScale(13),
    color: '#2D3748',
    fontWeight: '600',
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
  qaContainer: {
    marginTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#EDF2F7',
    paddingTop: 10,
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
  gintiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  gintiCard: {
    width: '31%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: moderateScale(10),
    alignItems: 'center',
    marginBottom: moderateScale(8),
    borderWidth: 1,
    borderColor: '#EDF2F7',
    elevation: 2,
  },
  gintiNo: {
    fontSize: moderateScale(20),
    fontWeight: 'bold',
    color: '#6C5CE7',
    marginBottom: 2,
  },
  gintiWord: {
    fontSize: moderateScale(13),
    fontWeight: '700',
    color: '#2D3748',
  },
  gintiEn: {
    fontSize: moderateScale(10.5),
    color: '#718096',
    marginTop: 2,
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

export default Class3HindiScreen;