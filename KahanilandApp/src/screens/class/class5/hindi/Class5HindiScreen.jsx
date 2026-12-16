import SoundHelper from '../../../../utils/SoundHelper';
import classProgressService from '../../../../services/classProgressService';
import SubjectHeaderDoneButton from '../../../../components/SubjectHeaderDoneButton';
import ModernNurseryHeader from '../../../../components/ModernNurseryHeader';
import MascotFooterBanner from '../../../../components/MascotFooterBanner';
import SubjectProgressBanner from '../../../../components/SubjectProgressBanner';
import TopicUnlockBar from '../../../../components/TopicUnlockBar';
import React, { useState, useRef, useEffect } from 'react';
import {
  StatusBar,

  BackHandler,

  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  Vibration,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useScreenInsets } from '../../../../hooks/useScreenInsets';
import { moderateScale } from '../../../../utils/responsive';


const Class5HindiScreen = ({ navigation, route }) => {
  const { statusBarHeight, bottom: bottomInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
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
    classProgressService.getCompletedTopics('class5', 'hindi').then((topics) => {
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
    { id: 'samvaad_anekarthi', name: 'संवाद व अनेकार्थी', icon: 'forum', emoji: '💬', gradient: ['#00B894', '#00CEC9'] },
    { id: 'karak', name: 'कारक (८ कड़ियां)', icon: 'account-tree', emoji: '⛓️', gradient: ['#FF6B6B', '#EE5A24'] },
    { id: 'upsarg_pratyay', name: 'उपसर्ग व प्रत्यय', icon: 'extension', emoji: '🧩', gradient: ['#6C5CE7', '#8E44AD'] },
    { id: 'viram_chihn', name: 'विराम चिह्न', icon: 'edit-note', emoji: '❓', gradient: ['#3498DB', '#2980B9'] },
    { id: 'sandhi', name: 'वर्णों की संधि', icon: 'join-inner', emoji: '🔗', gradient: ['#2ECC71', '#27AE60'] },
    { id: 'lokoktiyan', name: 'मज़ेदार कहावतें', icon: 'lightbulb', emoji: '💡', gradient: ['#E67E22', '#D35400'] },
    { id: 'nibandh', name: 'निबंध लेखन', icon: 'article', emoji: '📝', gradient: ['#F39C12', '#D68910'] },
    { id: 'dohe', name: 'कबीर-रहीम के दोहे', icon: 'format-quote', emoji: '📜', gradient: ['#1ABC9C', '#16A085'] },
    { id: 'gadyansh', name: 'अपठित गद्यांश', icon: 'menu-book', emoji: '📖', gradient: ['#E74C3C', '#C0392B'] },
  ];


  // 9. संवाद लेखन व अनेकार्थी शब्द (Class 5 Core Hindi)
  const samvaadData = [
    {
      title: 'संवाद १: डॉक्टर और नन्हे मरीज (रोहन) के बीच',
      emoji: '🩺',
      dialogues: [
        'डॉक्टर: आओ रोहन! बताओ क्या परेशानी है बेटा?',
        'रोहन: डॉक्टर अंकल, कल रात से मेरे पेट में बहुत दर्द हो रहा है।',
        'डॉक्टर: क्या कल तुमने बाज़ार से खुली चाट या बासी समोसे खाए थे?',
        'रोहन: (झिझकते हुए) जी अंकल, स्कूल के बाहर से आइसक्रीम और चाट खा ली थी।',
        'डॉक्टर: बाहर का खुला खाना खाने से पेट में हानिकारक कीटाणु चले जाते हैं। मैं दवा दे रहा हूँ, गुनगुना पानी पियो और हमेशा साफ़ घर का खाना खाओ!',
        'रोहन: धन्यवाद डॉक्टर अंकल! अब मैं कभी बाहर की खुली चीज़ें नहीं खाऊँगा।'
      ],
      color: '#00B894'
    },
    {
      title: 'संवाद २: दो हरे-भरे पेड़ों (बरगद और नीम) के बीच',
      emoji: '🌳',
      dialogues: [
        'बरगद: मित्र नीम! देखो आज सड़क पर कितना तेज़ काला धुआँ उड़ रहा है!',
        'नीम: हाँ दादा बरगद, इंसान अपनी गाड़ियाँ खूब चला रहे हैं और हमें बेरहमी से काट रहे हैं।',
        'बरगद: वे भूल रहे हैं कि हम ही उनके लिए प्राणवायु (ऑक्सीजन) बनाते हैं और बारिश लाते हैं।',
        'नीम: काश बच्चे अपने जन्मदिन पर एक-एक नन्हा पौधा लगाएं और हमारी रक्षा करें!',
        'बरगद: ज़रूर नीम भाई! समझदार बच्चे ही धरती को फिर से हरी-भरी खुशहाल बनाएंगे।'
      ],
      color: '#0984E3'
    },
  ];

  const anekarthiData = [
    { word: 'कनक', meanings: 'सोना (Gold), धतूरा (Poisonous fruit), गेहूँ का आटा' },
    { word: 'पत्र', meanings: 'पत्ता (Tree leaf), चिट्ठी (Mail letter)' },
    { word: 'तीर', meanings: 'बाण (Arrow), नदी का किनारा (River bank)' },
    { word: 'हार', meanings: 'फूलों की सुंदर माला (Garland), खेल में पराजय (Defeat)' },
    { word: 'कुल', meanings: 'वंश / खानदान (Family lineage), सब / कुल मिलाकर (Total)' },
    { word: 'कर', meanings: 'हाथ (Hand), सूरज की किरण (Ray), सरकारी टैक्स (Tax)' },
  ];

  const shrutisamaData = [
    { pair: 'दिन - दीन', m1: 'दिन = दिवस / वार (Day)', m2: 'दीन = गरीब / लाचार (Poor)' },
    { pair: 'गृह - ग्रह', m1: 'गृह = प्यारा घर / मकान (Home)', m2: 'ग्रह = सूर्य का चक्कर लगाने वाला तारा/पिंड (Planet)' },
    { pair: 'कुल - कूल', m1: 'कुल = वंश / पूरा (Lineage/Total)', m2: 'कूल = नदी का किनारा (Bank/Shore)' },
  ];

  // 1. कारक (Child-Friendly Explanations)
  const karakData = [
    {
      name: '१. कर्ता कारक (काम करने वाला हीरो)',
      sign: 'ने',
      def: 'वाक्य में जो काम को करता है।',
      example: 'राम ने रावण को समझाया। चीकू ने मीठा केला खाया। 🍌',
      emoji: '👤',
      color: '#FF6B6B',
    },
    {
      name: '२. कर्म कारक (जिसपर काम का असर पड़े)',
      sign: 'को',
      def: 'जिस वस्तु या प्राणी पर काम का फल पड़ता है।',
      example: 'बिल्ली ने चूहे को पकड़ा। माँ ने बच्चे को बुलाया। 🐱🐭',
      emoji: '🎯',
      color: '#FF9F43',
    },
    {
      name: '३. करण कारक (काम का मददगार औज़ार)',
      sign: 'से / के द्वारा',
      def: 'जिस साधन या चीज़ की मदद से हम काम करते हैं।',
      example: 'रोहन पेंसिल से लिखता है। मीना चम्मच से खीर खाती है। ✏️🥄',
      emoji: '✒️',
      color: '#F1C40F',
    },
    {
      name: '४. संप्रदान कारक (प्यार से किसी को कुछ देना)',
      sign: 'को / के लिए',
      def: 'जिसके लिए कोई काम किया जाए या कोई चीज़ भेंट की जाए।',
      example: 'आरव नानी के लिए गरम चाय लाया। मित्र के लिए सुंदर उपहार। 🎁',
      emoji: '🎁',
      color: '#2ECC71',
    },
    {
      name: '५. अपादान कारक (जुदा होकर अलग गिरना)',
      sign: 'से (अलग होने पर)',
      def: 'जहाँ कोई चीज़ किसी से बिछुड़कर दूर हो जाए।',
      example: 'पेड़ से टपका मीठा आम। गंगा हिमालय से निकलती है। 🥭🏔️',
      emoji: '🍂',
      color: '#1ABC9C',
    },
    {
      name: '६. संबंध कारक (आपस का प्यारा रिश्ता)',
      sign: 'का, की, के / रा, री, रे',
      def: 'दो चीज़ों या लोगों के बीच का संबंध बताने वाला।',
      example: 'यह मोहन का नया बस्ता है। रोहन की तेज साइकिल। 🎒🚲',
      emoji: '🤝',
      color: '#3498DB',
    },
    {
      name: '७. अधिकरण कारक (ठिकाना या जगह)',
      sign: 'में / पर',
      def: 'जहाँ कोई बैठा हो या चीज़ रखी हो।',
      example: 'पेड़ की डाल पर चिड़िया बैठी है। अलमारी में खिलौने हैं। 🐦🧸',
      emoji: '📍',
      color: '#9B59B6',
    },
    {
      name: '८. संबोधन कारक (पुकारने या बुलाने के लिए)',
      sign: 'हे! / अरे! / ओ!',
      def: 'किसी को आवाज़ देकर अपनी ओर बुलाना।',
      example: 'अरे दोस्त! इधर आओ, मिलकर खेलते हैं! 📢',
      emoji: '📢',
      color: '#E91E63',
    },
  ];

  // 2. उपसर्ग व प्रत्यय
  const upsargList = [
    { up: 'सु- (अच्छा)', meaning: 'सु + गंध = सुगंध (अच्छी महक)', examples: 'सुपुत्र, सुंदर, सुविचार 🌸' },
    { up: 'अ- (नहीं/बिना)', meaning: 'अ + मर = अमर (जो न मरे)', examples: 'अटल, अधर्म, अकाल ⏳' },
    { up: 'प्र- (आगे/अधिक)', meaning: 'प्र + गति = प्रगति (आगे बढ़ना)', examples: 'प्रकाश, प्रयास, प्रसिद्ध 🚀' },
    { up: 'अन- (उलटा/बिना)', meaning: 'अन + पढ़ = अनपढ़ (बिना पढ़ा)', examples: 'अनहोनी, अनजान, अनदेखा ❓' },
  ];

  const pratyayList = [
    { pr: '-ता (भाव बनाना)', meaning: 'सुंदर + ता = सुंदरता', examples: 'मित्रता, मानवता, सरलता 💖' },
    { pr: '-ई (बड़ा रूप)', meaning: 'हँस + ई = हँसी', examples: 'खुशी, खेती, दोस्ती 😊' },
    { pr: '-वाला (करने वाला)', meaning: 'दूध + वाला = दूधवाला', examples: 'सब्जीवाला, फलवाला, गाड़ीवाला 🥛' },
    { pr: '-आवट (सजावट रूप)', meaning: 'सज + आवट = सजावट', examples: 'बनावट, लिखावट, रुकावट 🎨' },
  ];

  // 3. विराम चिह्न
  const viramChihnList = [
    { name: 'पूर्णविराम (।)', sign: '।', usage: 'बात पूरी होने पर रुकना (उदा. हम स्कूल जाते हैं।)' },
    { name: 'अल्पविराम (,)', sign: ',', usage: 'थोड़ी सी देर साँस लेने के लिए (उदा. आम, सेब, केला और अंगूर)' },
    { name: 'प्रश्नवाचक चिह्न (?)', sign: '?', usage: 'जब कोई सवाल पूछा जाए (उदा. तुम्हारा नाम क्या है?)' },
    { name: 'विस्मयादिबोधक चिह्न (!)', sign: '!', usage: 'अरे वाह! खुशी या अचरज होने पर (उदा. वाह! कितना सुंदर बगीचा है!)' },
    { name: 'उद्धरण चिह्न (" ")', sign: '" "', usage: 'किसी के कहे हुए शब्द वैसे के वैसे लिखना (उदा. नेताजी ने कहा—"तुम मुझे खून दो...")' },
  ];

  // 4. संधि
  const sandhiList = [
    { rule: 'हिम + आलय = हिमालय', detail: 'बर्फ का घर (अ + आ = आ)', emoji: '🏔️' },
    { rule: 'विद्या + आलय = विद्यालय', detail: 'ज्ञान का मंदिर (आ + आ = आ)', emoji: '🏫' },
    { rule: 'सूर्य + उदय = सूर्योदय', detail: 'सूरज का निकलना (अ + उ = ओ)', emoji: '🌅' },
    { rule: 'देव + इंद्र = देवेंद्र', detail: 'देवताओं के राजा (अ + इ = ए)', emoji: '👑' },
  ];

  // 5. लोकोक्तियाँ
  const lokoktiyanList = [
    {
      kahaawat: 'नाच न जाने आँगन टेढ़ा',
      meaning: 'खुद काम न आए, तो दूसरों या चीज़ों में कमी निकालना।',
      example: 'जब रोहन से चित्र नहीं बना, तो बोला—रंग ही खराब हैं! यह तो वही बात हुई—नाच न जाने आँगन टेढ़ा!',
      emoji: '💃',
    },
    {
      kahaawat: 'अधजल गगरी छलकत जाए',
      meaning: 'कम ज्ञान वाला व्यक्ति बहुत ज्यादा दिखावा करता है।',
      example: 'समीर को दो ही पंक्तियाँ याद थीं, फिर भी सबसे आगे कूद रहा था। सच है—अधजल गगरी छलकत जाए।',
      emoji: '🏺',
    },
    {
      kahaawat: 'जैसी करनी वैसी भरनी',
      meaning: 'जैसा काम करोगे, वैसा ही फल मिलेगा।',
      example: 'चूहे ने शेर की मदद की तो शेर ने भी उसे बचाया। सच कहा है—जैसी करनी वैसी भरनी।',
      emoji: '⚖️',
    },
    {
      kahaawat: 'दूर के ढोल सुहावने',
      meaning: 'दूर से हर चीज़ अच्छी लगती है, पास आने पर असलियत पता चलती है।',
      example: 'विदेश जाने का सपना देखने वाले को वहाँ की मेहनत नहीं दिखती। दूर के ढोल सुहावने होते हैं।',
      emoji: '🥁',
    },
  ];

  // 6. निबंध लेखन
  const nibandhModels = [
    {
      title: 'पेड़ हमारे सबसे अच्छे मित्र हैं 🌳',
      emoji: '🌲',
      outline:
        '१. परिचय: पेड़ धरती का सबसे सुंदर उपहार हैं।\n२. लाभ: वे हमें मीठे फल, लकड़ी, औषधियां और ठंडी छाया देते हैं।\n३. जीवनदाता: पेड़ हमें साँस लेने के लिए ताज़ा ऑक्सीजन देते हैं और प्रदूषण रोकते हैं।\n४. सीख: हम सबको जन्मदिन पर कम से कम एक पौधा जरूर लगाना चाहिए!',
    },
    {
      title: 'मेरा प्रिय त्योहार: रोशनी की दिवाली 🪔',
      emoji: '🪔',
      outline:
        '१. परिचय: दिवाली भारत का सबसे बड़ा और प्रकाश का पावन त्योहार है।\n२. कारण: इस दिन भगवान श्री राम १४ वर्ष का वनवास पूरा कर अयोध्या लौटे थे।\n३. खुशियाँ: सब नए कपड़े पहनते हैं, घर में दीये जलाते हैं और मिठाइयाँ बाँटते हैं।\n४. संदेश: बुराई पर अच्छाई और अंधकार पर उजाले की जीत!',
    },
  ];

  // 7. कबीर व रहीम के दोहे
  const doheList = [
    {
      poet: 'कबीरदास जी',
      couplet: 'गुरु गोविंद दोऊ खड़े, काके लागूं पांय।\nबलिहारी गुरु आपने, गोविंद दियो बताय॥',
      meaning: 'अगर गुरु और भगवान दोनों सामने हों, तो पहले गुरु के पैर छूने चाहिए, क्योंकि गुरु ने ही भगवान तक पहुँचने का रास्ता दिखाया है। 🙏',
      emoji: '🙏',
    },
    {
      poet: 'रहीम दास जी',
      couplet: 'रहिमन देखि बड़ेन को, लघु न दीजिए डारि।\nजहाँ काम आवै सुई, कहा करे तरवारि॥',
      meaning: 'बड़ों या अमीरों को देखकर छोटे या गरीब दोस्तों का मज़ाक मत उड़ाओ। जहाँ छोटी सी सुई काम आती है, वहाँ भारी तलवार कुछ नहीं कर सकती! 🪡',
      emoji: '🪡',
    },
    {
      poet: 'रहीम दास जी',
      couplet: 'तरुवर फल नहिं खात है, सरवर पियहि न पान।\nकहि रहीम पर काज हित, संपति सचहिं सुजान॥',
      meaning: 'पेड़ कभी अपने फल खुद नहीं खाते और नदियां अपना पानी खुद नहीं पीतीं। भले लोग भी दूसरों की भलाई के लिए ही धन जमा करते हैं। 🌳',
      emoji: '🌳',
    },
  ];

  // 8. अपठित गद्यांश
  const gadyanshData = {
    title: 'स्वामी विवेकानंद की अद्भुत एकाग्रता 🧘‍♂️',
    emoji: '🧘‍♂️',
    text:
      'स्वामी विवेकानंद जी भारत के महान संत थे। वे बहुत मेहनती और सच्चे थे। एक बार वे एक पुस्तकालय गए और एक मोटी किताब पढ़ने के लिए लाए। अगले ही दिन वे किताब वापस करने पहुँच गए। पुस्तकालय अध्यक्ष को लगा कि स्वामीजी किताब सिर्फ दिखाने के लिए ले गए थे। उसने परीक्षा लेने के लिए उस किताब से कठिन सवाल पूछे। स्वामीजी ने न केवल सभी उत्तर सही-सही दिए, बल्कि यह भी बता दिया कि वह बात किस पेज पर लिखी है! स्वामीजी ने मुस्कुराकर कहा—"जब मन पूरी तरह एकाग्र होता है, तो कोई भी पढ़ाई बहुत जल्दी याद हो जाती है।" उनका प्यारा संदेश था—"उठो, जागो और तब तक मत रुको जब तक अपना सपना पूरा न कर लो!"',
    questions: [
      { q: 'स्वामीजी ने किताब के सवालों के उत्तर कैसे दिए?', a: 'बिल्कुल सही उत्तर दिए और पेज नंबर भी बता दिया!' },
      { q: 'मन एकाग्र होने से क्या फायदा होता है?', a: 'पढ़ाई बहुत जल्दी और आसानी से याद हो जाती है।' },
      { q: 'स्वामीजी का प्रसिद्ध संदेश क्या था?', a: '"उठो, जागो और तब तक मत रुको जब तक अपना लक्ष्य प्राप्त न हो जाए!"' },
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
        <View style={[styles.header, { minHeight: headerMinHeight, paddingTop: headerPaddingTop, paddingBottom: headerPaddingBottom, justifyContent: 'center' }]}>
          <ModernNurseryHeader
          title={"हिंदी व्याकरण व साहित्य"}
          subtitle={"कारक, संधि, दोहे, निबंध व भाषा ज्ञान 🌟"}
          levelLabel="CLASS 5"
          onBack={handleBack}
          rightActions={<SubjectHeaderDoneButton classKey="class5" subjectKey="hindi" subjectName="Class 5 Hindi" />}
          stats={[
            { icon: '', label: '🪔 हिंदी ज्ञान' },
            { icon: '', label: '📖 पठन अभ्यास' },
            { icon: '⭐', label: 'Class 5' },
          ]}
        />
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.scrollContent, { paddingBottom: 40 }]}>
          <SubjectProgressBanner classKey="class5" subjectKey="hindi" subjectName="Hindi" />

          <View style={styles.menuIntroBanner}>
            <Text style={styles.menuIntroEmoji}>📚✨</Text>
            <View style={styles.menuIntroTextWrap}>
              <Text style={styles.menuIntroTitle}>हिंदी विषय के मुख्य पाठ</Text>
              <Text style={styles.menuIntroSubtitle}>किसी भी पाठ पर टैप करके उसका पेज खोलें:</Text>
            </View>
          </View>

          <View style={styles.headingsCardList}>
            {topics.map((topic, index) => {
              const isLocked = isTopicLocked(index, topic.id);
              const isCompleted = completedTopics.includes(String(topic.id));
              const chipColor = (topic.gradient && topic.gradient[0]) || '#FF6B6B';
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
                      <Text style={styles.headingDescText}>{topic.desc || `कक्षा ५ हिंदी पाठ - ${topic.name}`}</Text>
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
                        {isLocked ? 'Locked 🔒' : (isCompleted ? 'रिव्यू पेज ➔' : 'पेज खोलें ➔')}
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
          subtitle={"कारक, संधि, दोहे, निबंध व भाषा ज्ञान 🌟"}
          levelLabel="CLASS 5"
          onBack={handleBack}
          rightActions={<SubjectHeaderDoneButton classKey="class5" subjectKey="hindi" subjectName="Class 5 Hindi" />}
          stats={[
            { icon: '', label: '🪔 हिंदी ज्ञान' },
            { icon: '', label: '📖 पठन अभ्यास' },
            { icon: '⭐', label: 'Class 5' },
          ]}
        />
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max((bottomInset || 0) + 20, 36) }]}
      >
        <SubjectProgressBanner classKey="class5" subjectKey="hindi" subjectName="Hindi" />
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
            <Text style={[styles.breadcrumbBackPillText, { color: '#FF6B6B' }]}>सभी पाठ</Text>
          </TouchableOpacity>
          <Text style={styles.breadcrumbTopicInfo}>
            पाठ {currentTopicIndex + 1} of {topics.length}: {currentTopic?.name}
          </Text>
        </View>


        {/* Content Body */}
        <Animated.View style={[styles.contentCard, { opacity: fadeAnim }]}>
          {/* 9. SAMVAAD & ANEKARTHI */}
          {selectedTopic === 'samvaad_anekarthi' && (
            <View>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>💬 संवाद लेखन (Dialogue Writing)</Text>
                <Text style={styles.sectionDesc}>
                  दो लोगों या पात्रों के बीच होने वाली रोचक और स्वाभाविक बातचीत को संवाद कहते हैं:
                </Text>
              </View>

              {samvaadData.map((s, idx) => (
                <View key={idx} style={[styles.infoCard, { borderLeftColor: s.color, borderLeftWidth: 4, marginBottom: 14 }]}>
                  <View style={styles.cardHeaderRow}>
                    <Text style={styles.cardEmoji}>{s.emoji}</Text>
                    <Text style={[styles.cardTitle, { color: s.color }]}>{s.title}</Text>
                  </View>
                  <View style={{ backgroundColor: '#F8FAFC', borderRadius: 10, padding: 10, marginTop: 8 }}>
                    {s.dialogues.map((d, dIdx) => (
                      <Text key={dIdx} style={{ fontSize: moderateScale(12), color: '#334155', marginBottom: 6, lineHeight: 17 }}>
                        {d}
                      </Text>
                    ))}
                  </View>
                </View>
              ))}

              <View style={[styles.sectionHeader, { marginTop: 10 }]}>
                <Text style={styles.sectionTitle}>🎯 अनेकार्थी शब्द (एक शब्द - अनेक अर्थ)</Text>
                <Text style={styles.sectionDesc}>
                  वे शब्द जिनके एक से अधिक अलग-अलग अर्थ निकलते हैं:
                </Text>
              </View>

              <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                {anekarthiData.map((item, idx) => (
                  <View key={idx} style={{ width: '48%', backgroundColor: '#FFF', padding: 10, borderRadius: 12, marginBottom: 10, borderWidth: 1, borderColor: '#E2E8F0', elevation: 1 }}>
                    <Text style={{ fontSize: moderateScale(16), fontWeight: '900', color: '#00B894' }}>{item.word}</Text>
                    <Text style={{ fontSize: moderateScale(11), color: '#64748B', marginTop: 4, lineHeight: 15 }}>{item.meanings}</Text>
                  </View>
                ))}
              </View>

              <View style={[styles.sectionHeader, { marginTop: 10 }]}>
                <Text style={styles.sectionTitle}>👂 श्रुतिसम भिन्नार्थक शब्द</Text>
                <Text style={styles.sectionDesc}>
                  सुनने में लगभग एक जैसे, लेकिन अर्थ में बिल्कुल भिन्न शब्द:
                </Text>
              </View>

              {shrutisamaData.map((item, idx) => (
                <View key={idx} style={[styles.infoCard, { borderLeftColor: '#6C5CE7', borderLeftWidth: 4, marginBottom: 8 }]}>
                  <Text style={{ fontSize: moderateScale(15), fontWeight: '800', color: '#6C5CE7' }}>{item.pair}</Text>
                  <Text style={{ fontSize: moderateScale(12), color: '#2D3436', marginTop: 2 }}>• {item.m1}</Text>
                  <Text style={{ fontSize: moderateScale(12), color: '#2D3436', marginTop: 1 }}>• {item.m2}</Text>
                </View>
              ))}
            </View>
          )}

          {/* 1. KARAK */}
          {selectedTopic === 'karak' && (
            <View>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>⛓️ कारक मतलब वाक्यों को जोड़ने वाली कड़ियां!</Text>
                <Text style={styles.sectionDesc}>
                  शब्दों के बीच का रिश्ता बताने वाले ८ जादुई चिह्न:
                </Text>
              </View>

              {karakData.map((k, idx) => (
                <View key={idx} style={[styles.infoCard, { borderLeftColor: k.color, borderLeftWidth: 4 }]}>
                  <View style={styles.cardHeaderRow}>
                    <Text style={styles.cardEmoji}>{k.emoji}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.cardTitle}>{k.name}</Text>
                      <View style={styles.signBadge}>
                        <Text style={styles.signBadgeText}>चिह्न: "{k.sign}"</Text>
                      </View>
                    </View>
                  </View>
                  <Text style={styles.cardDesc}>{k.def}</Text>
                  <View style={styles.exampleBox}>
                    <Text style={styles.exampleText}>💡 जैसे: {k.example}</Text>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* 2. UPSARG & PRATYAY */}
          {selectedTopic === 'upsarg_pratyay' && (
            <View>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>🧩 शब्दों के आगे और पीछे जुड़ने वाले चमत्कारी टुकड़े!</Text>
                <Text style={styles.sectionDesc}>
                  उपसर्ग आगे जुड़कर और प्रत्यय पीछे जुड़कर नया शब्द बना देते हैं:
                </Text>
              </View>

              <Text style={styles.subSectionTitle}>१. उपसर्ग (जो शब्द के आगे जुड़ते हैं):</Text>
              {upsargList.map((item, idx) => (
                <View key={idx} style={styles.subCard}>
                  <Text style={styles.subCardTitle}>{item.up}</Text>
                  <Text style={styles.subCardMeaning}>जोड़: {item.meaning}</Text>
                  <Text style={styles.subCardExamples}>उदाहरण: {item.examples}</Text>
                </View>
              ))}

              <Text style={[styles.subSectionTitle, { marginTop: 14 }]}>२. प्रत्यय (जो शब्द के पीछे जुड़ते हैं):</Text>
              {pratyayList.map((item, idx) => (
                <View key={idx} style={styles.subCard}>
                  <Text style={[styles.subCardTitle, { color: '#8E44AD' }]}>{item.pr}</Text>
                  <Text style={styles.subCardMeaning}>जोड़: {item.meaning}</Text>
                  <Text style={styles.subCardExamples}>उदाहरण: {item.examples}</Text>
                </View>
              ))}
            </View>
          )}

          {/* 3. VIRAM CHIHNA */}
          {selectedTopic === 'viram_chihn' && (
            <View>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>🛑 विराम चिह्न (रुकने वाले प्यारे निशान)</Text>
                <Text style={styles.sectionDesc}>
                  गाड़ी के ब्रेक की तरह बोलते और लिखते समय कहाँ रुकना है:
                </Text>
              </View>

              {viramChihnList.map((v, idx) => (
                <View key={idx} style={styles.infoCard}>
                  <View style={styles.cardHeaderRow}>
                    <View style={styles.viramSignCircle}>
                      <Text style={styles.viramSignText}>{v.sign}</Text>
                    </View>
                    <Text style={styles.cardTitle}>{v.name}</Text>
                  </View>
                  <Text style={styles.cardDesc}>{v.usage}</Text>
                </View>
              ))}
            </View>
          )}

          {/* 4. SANDHI */}
          {selectedTopic === 'sandhi' && (
            <View>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>🔗 वर्णों की संधि (अक्षरों का जादुई मेल)</Text>
                <Text style={styles.sectionDesc}>
                  दो ध्वनियों के मिलने से बनने वाले नए शब्द:
                </Text>
              </View>

              {sandhiList.map((s, idx) => (
                <View key={idx} style={styles.infoCard}>
                  <View style={styles.cardHeaderRow}>
                    <Text style={styles.cardEmoji}>{s.emoji}</Text>
                    <Text style={[styles.cardTitle, { color: '#27AE60' }]}>{s.rule}</Text>
                  </View>
                  <Text style={styles.cardDesc}>💡 अर्थ: {s.detail}</Text>
                </View>
              ))}
            </View>
          )}

          {/* 5. LOKOKTIYAN */}
          {selectedTopic === 'lokoktiyan' && (
            <View>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>💡 दादी-नानी की पुरानी मजेदार कहावतें!</Text>
                <Text style={styles.sectionDesc}>
                  लोकोक्तियों से बातों में मज़ा और वजन आ जाता है:
                </Text>
              </View>

              {lokoktiyanList.map((l, idx) => (
                <View key={idx} style={styles.infoCard}>
                  <View style={styles.cardHeaderRow}>
                    <Text style={styles.cardEmoji}>{l.emoji}</Text>
                    <Text style={styles.cardTitle}>{l.kahaawat}</Text>
                  </View>
                  <Text style={styles.cardDesc}>🌟 मतलब: {l.meaning}</Text>
                  <View style={styles.exampleBox}>
                    <Text style={styles.exampleText}>वाक्य: "{l.example}"</Text>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* 6. NIBANDH */}
          {selectedTopic === 'nibandh' && (
            <View>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>📝 निबंध कैसे लिखें?</Text>
                <Text style={styles.sectionDesc}>
                  मुख्य बिंदु समझकर अपने सुंदर शब्दों में लिखो:
                </Text>
              </View>

              {nibandhModels.map((item, idx) => (
                <View key={idx} style={styles.storyCard}>
                  <Text style={styles.storyTitle}>{item.title}</Text>
                  <View style={styles.outlineBox}>
                    <Text style={styles.outlineText}>{item.outline}</Text>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* 7. DOHE */}
          {selectedTopic === 'dohe' && (
            <View>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>📜 कबीर व रहीम के अमर दोहे</Text>
                <Text style={styles.sectionDesc}>
                  गाओ और मीठे दोहों का प्यारा मतलब समझो:
                </Text>
              </View>

              {doheList.map((d, idx) => (
                <View key={idx} style={styles.poemCard}>
                  <Text style={styles.poemTitle}>{d.poet}</Text>
                  <View style={styles.poemBox}>
                    <Text style={styles.poemLines}>{d.couplet}</Text>
                  </View>
                  <View style={styles.meaningBox}>
                    <Text style={styles.meaningText}>🌟 सरल अर्थ: {d.meaning}</Text>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* 8. GADYANSH */}
          {selectedTopic === 'gadyansh' && (
            <View>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>📖 अपठित गद्यांश (पढ़ो और उत्तर दो)</Text>
                <Text style={styles.sectionDesc}>
                  कहानी पढ़कर प्रश्नों के उत्तर खोजो:
                </Text>
              </View>

              <View style={styles.storyCard}>
                <Text style={styles.storyTitle}>{gadyanshData.title} {gadyanshData.emoji}</Text>
                <Text style={styles.storyContent}>{gadyanshData.text}</Text>
                <View style={styles.qaContainer}>
                  <Text style={styles.qaHeading}>प्रश्नोत्तर:</Text>
                  {gadyanshData.questions.map((q, qIdx) => (
                    <View key={qIdx} style={styles.qaItem}>
                      <Text style={styles.questionText}>प्र.{qIdx + 1} {q.q}</Text>
                      <Text style={styles.answerText}>उ. {q.a}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </View>
          )}
        </Animated.View>
      
        {selectedTopic && (
          <TopicUnlockBar
            classKey="class5"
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
  signBadge: {
    backgroundColor: '#FED7D7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginTop: 2,
  },
  signBadgeText: {
    fontSize: moderateScale(11),
    color: '#C53030',
    fontWeight: '700',
  },
  cardDesc: {
    fontSize: moderateScale(13),
    color: '#4A5568',
    lineHeight: moderateScale(18),
    marginBottom: 6,
  },
  exampleBox: {
    backgroundColor: '#F7FAFC',
    borderRadius: 10,
    padding: moderateScale(10),
    borderWidth: 1,
    borderColor: '#EDF2F7',
  },
  exampleText: {
    fontSize: moderateScale(12.5),
    color: '#2B6CB0',
    fontWeight: '600',
  },
  subCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: moderateScale(12),
    marginBottom: moderateScale(8),
    borderWidth: 1,
    borderColor: '#EDF2F7',
    elevation: 2,
  },
  subCardTitle: {
    fontSize: moderateScale(15),
    fontWeight: '700',
    color: '#319795',
  },
  subCardMeaning: {
    fontSize: moderateScale(12.5),
    color: '#2D3748',
    marginTop: 2,
  },
  subCardExamples: {
    fontSize: moderateScale(12),
    color: '#718096',
    marginTop: 2,
  },
  viramSignCircle: {
    width: moderateScale(32),
    height: moderateScale(32),
    borderRadius: moderateScale(16),
    backgroundColor: '#EBF8FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: moderateScale(8),
  },
  viramSignText: {
    fontSize: moderateScale(18),
    fontWeight: 'bold',
    color: '#3182CE',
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
  outlineBox: {
    backgroundColor: '#F7FAFC',
    borderRadius: 10,
    padding: moderateScale(12),
    borderWidth: 1,
    borderColor: '#EDF2F7',
  },
  outlineText: {
    fontSize: moderateScale(12.5),
    color: '#2D3748',
    lineHeight: moderateScale(19),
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
  poemBox: {
    backgroundColor: '#FFF5F7',
    borderRadius: 12,
    padding: moderateScale(12),
    marginVertical: 8,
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

export default Class5HindiScreen;