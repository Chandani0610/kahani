import SoundHelper from '../../../../utils/SoundHelper';
import classProgressService from '../../../../services/classProgressService';
import SubjectHeaderDoneButton from '../../../../components/SubjectHeaderDoneButton';
import ModernNurseryHeader from '../../../../components/ModernNurseryHeader';
import MascotFooterBanner from '../../../../components/MascotFooterBanner';
import SubjectProgressBanner from '../../../../components/SubjectProgressBanner';
import TopicUnlockBar from '../../../../components/TopicUnlockBar';
import { AnimatedPressable, FadeSlideIn } from '../../../../components/AnimatedUI';
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Vibration,
  StatusBar,
  BackHandler,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useScreenInsets } from '../../../../hooks/useScreenInsets';
import { moderateScale } from '../../../../utils/responsive';


const SCIENCE_TOPIC_QUIZ = {
  living: { q: 'Which of these is a LIVING thing?', opts: ['Toy Car 🚗', 'Puppy 🐶', 'School Bag 🎒'], ans: 'Puppy 🐶' },
  sky: { q: 'How many colors are in a Rainbow?', opts: ['5', '7', '9'], ans: '7' },
  plants: { q: 'Which part of a plant drinks water from the soil?', opts: ['Roots 🌱', 'Flower 🌸', 'Fruit 🥭'], ans: 'Roots 🌱' },
  flowers: { q: 'Which is the National Flower of India?', opts: ['Rose 🌹', 'Lotus 🪷', 'Lily 🌺'], ans: 'Lotus 🪷' },
  animals: { q: 'True or False: A Lion is a wild animal.', opts: ['True', 'False'], ans: 'True' },
  weather: { q: 'Air & Water: We need clean ___ to breathe.', opts: ['Air 🌬️', 'Stone 🪨', 'Plastic'], ans: 'Air 🌬️' },
  body: { q: 'Which sense organ helps us SEE?', opts: ['Ears 👂', 'Eyes 👀', 'Nose 👃'], ans: 'Eyes 👀' },
  food: { q: 'Which food makes our bones strong?', opts: ['Milk 🥛', 'Chips', 'Candy 🍬'], ans: 'Milk 🥛' },
};

const AIR_WATER_CARDS = [
  { title: 'Clean Water 💧', desc: 'We need water to drink, bathe, cook food, and water plants. Never waste water!' },
  { title: 'Fresh Air 🌬️', desc: 'We cannot see air, but we feel it when wind blows! Plants keep the air clean and fresh.' },
];

const DEFAULT_TOPICS = [
  {
    id: 'living',
    name: 'Living Things',
    hindiName: 'सजीव-निर्जीव',
    icon: 'favorite',
    emoji: '🌱',
    color: '#10B981',
    gradient: ['#10B981', '#059669'],
    titleWithEmoji: '🌱 Living & Non-Living (सजीव-निर्जीव)',
    description: 'Learn differences between living creatures that breathe and grow, and non-living objects.',
    highlight: '8 Interactive Cards • Audio Exploration • Real Examples',
  },
  {
    id: 'sky',
    name: 'Day & Night Sky',
    hindiName: 'आसमान व तारे',
    icon: 'nightlight-round',
    emoji: '✨',
    color: '#6366F1',
    gradient: ['#6366F1', '#4F46E5'],
    titleWithEmoji: '✨ Day & Night Sky (आसमान व तारे)',
    description: 'Discover the Sun, Moon, Twinkling Stars, Rainbows and Cloud Wonders in the sky.',
    highlight: 'Sun & Moon • 7 Colors of Rainbow • Twinkling Stars',
  },
  {
    id: 'plants',
    name: 'Plants',
    hindiName: 'पेड़-पौधे',
    icon: 'grass',
    emoji: '🌳',
    color: '#059669',
    gradient: ['#059669', '#047857'],
    titleWithEmoji: '🌳 Plants (पेड़-पौधे)',
    description: 'Explore green plants, tall trees, sweet fruits and how sunlight helps them grow.',
    highlight: 'Sunflowers & Trees • Plant Life • Nature Facts',
  },
  {
    id: 'flowers',
    name: 'Flowers',
    hindiName: 'सुंदर फूल',
    icon: 'local-florist',
    emoji: '🌸',
    color: '#EC4899',
    gradient: ['#EC4899', '#DB2777'],
    titleWithEmoji: '🌸 Flowers (सुंदर फूल)',
    description: 'Discover sweet-smelling colorful flowers including our National Flower Lotus!',
    highlight: '6 Beautiful Flowers • Petals & Scents • National Flower',
  },
  {
    id: 'animals',
    name: 'Animals',
    hindiName: 'प्यारे जानवर',
    icon: 'pets',
    emoji: '🐾',
    color: '#F59E0B',
    gradient: ['#F59E0B', '#D97706'],
    titleWithEmoji: '🐾 Animals (प्यारे जानवर)',
    description: 'Meet the lion king, gentle giants, playful dolphins and colorful butterflies.',
    highlight: 'Wild Animals • Jungle King • Animal Superpowers',
  },
  {
    id: 'weather',
    name: 'Weather',
    hindiName: 'मौसम का जादू',
    icon: 'wb-sunny',
    emoji: '🌤️',
    color: '#0EA5E9',
    gradient: ['#0EA5E9', '#0284C7'],
    titleWithEmoji: '🌤️ Weather (मौसम का जादू)',
    description: 'Understand Sunny days, Rainy breezes, Snowfall, Clouds and Wind changes.',
    highlight: '5 Weather Types • Seasons • Rain & Rainbows',
  },
  {
    id: 'body',
    name: 'Body Parts',
    hindiName: 'शरीर व ज्ञानेंद्रियां',
    icon: 'face',
    emoji: '👤',
    color: '#8B5CF6',
    gradient: ['#8B5CF6', '#7C3AED'],
    titleWithEmoji: '👤 5 Senses & Body (शरीर व ज्ञानेंद्रियां)',
    description: 'Learn about our 5 senses and body parts: eyes, ears, nose, hands and legs.',
    highlight: '5 Sense Organs • Body Parts • Healthy Care',
  },
  {
    id: 'food',
    name: 'Food',
    hindiName: 'सेहतमंद खाना',
    icon: 'restaurant',
    emoji: '🍽️',
    color: '#EF4444',
    gradient: ['#EF4444', '#DC2626'],
    titleWithEmoji: '🍽️ Food (सेहतमंद खाना)',
    description: 'Discover healthy fruits, green vegetables, milk and energizing grains for power.',
    highlight: 'Healthy Eating • Nutrition • Strong Bones',
  },
];

const DEFAULT_LIVING = [
  { name: 'Puppy (पिल्ला) - Living', emoji: '🐶', fact: 'Breathes air, eats yummy food, runs and grows into a dog! (सांस लेता है और बढ़ता है)', color: '#10B981' },
  { name: 'Apple Tree (पेड़) - Living', emoji: '🌳', fact: 'Drinks water through roots, breathes fresh air and makes sweet fruits! (पानी पीता है और फलता है)', color: '#059669' },
  { name: 'Sparrow (चिड़िया) - Living', emoji: '🐦', fact: 'Flies high in the sky, sings cheerful songs and lays tiny eggs! (अंडे देती है और उड़ती है)', color: '#0EA5E9' },
  { name: 'Little Child (छोटा बच्चा) - Living', emoji: '🧒', fact: 'Laughs, learns, plays and grows taller every single birthday! (हंसता है और बड़ा होता है)', color: '#8B5CF6' },
  { name: 'School Bag (बस्ता) - Non-Living', emoji: '🎒', fact: 'Cannot breathe, eat food, or move by itself. We carry it to school! (न सांस लेता है न बढ़ता है)', color: '#F59E0B' },
  { name: 'Wooden Pencil (पेंसिल) - Non-Living', emoji: '✏️', fact: 'Does not feel hurt or cry when sharpened. Helps us write letters! (निर्जीव वस्तु है)', color: '#EF4444' },
  { name: 'Toy Car (खिलौना कार) - Non-Living', emoji: '🚗', fact: 'Cannot move on its own without our hands pushing it! (खुद से नहीं चल सकती)', color: '#EC4899' },
  { name: 'Water Bottle (बोतल) - Non-Living', emoji: '🍶', fact: 'Holds cool water for us, but never feels thirsty itself! (प्यास नहीं लगती इसे)', color: '#14B8A6' },
];

const DEFAULT_SKY = [
  { name: 'The Sun (सूरज दादा)', emoji: '☀️', fact: 'A giant hot yellow star that gives bright daytime light and warmth to Earth! (पूर्व में उगता है)', color: '#F59E0B' },
  { name: 'The Moon (चाँद मामा)', emoji: '🌙', fact: 'Shines gently in the night sky. Sometimes round like a roti, sometimes a thin smile! (आकार बदलता है)', color: '#6366F1' },
  { name: 'Twinkling Stars (तारे)', emoji: '⭐', fact: 'Billions of shining stars sparkle high up like diamonds at bedtime! (टिमटिमाते तारे)', color: '#EC4899' },
  { name: 'Rainbow (इंद्रधनुष)', emoji: '🌈', fact: '7 cheerful colors (VIBGYOR) appearing when sunlight touches gentle raindrops! (सात सुंदर रंग)', color: '#10B981' },
  { name: 'Fluffy Clouds (सफेद बादल)', emoji: '☁️', fact: 'Float across the blue sky like soft balls of cotton candy! (रुई जैसे बादल)', color: '#0EA5E9' },
  { name: 'Thunder & Lightning (बिजली)', emoji: '⚡', fact: 'Flash of bright light and rumbling thunder during stormy monsoon rains! (गरज और चमक)', color: '#F97316' },
];

const DEFAULT_PLANTS = [
  { name: 'Sunflower (सूरजमुखी)', emoji: '🌻', fact: 'Follows the sun with a happy smile all day! (सूरज की ओर देखता है)', color: '#F59E0B' },
  { name: 'Rose Plant (गुलाब)', emoji: '🌹', fact: 'Has sharp thorns to protect its sweet red flowers! (कांटों के बीच खिलता है)', color: '#EF4444' },
  { name: 'Mango Tree (आम का पेड़)', emoji: '🌳', fact: 'Gives us sweet, juicy and yummy mangoes in summer! (मीठे आम देता है)', color: '#10B981' },
  { name: 'Bamboo (बांस)', emoji: '🎋', fact: 'Grows super tall and fast like magic! (बहुत तेज़ी से बढ़ता है)', color: '#14B8A6' },
  { name: 'Tulsi (तुलसी)', emoji: '🌿', fact: 'Keeps us healthy, strong and gives fresh air! (रोगों से बचाती है)', color: '#8B5CF6' },
];

const DEFAULT_FLOWERS = [
  { name: 'Rose (गुलाब)', emoji: '🌹', fact: 'Smells lovely and comes in red, pink and yellow! (सुगंधित और प्यारा फूल)', color: '#EF4444' },
  { name: 'Sunflower (सूरजमुखी)', emoji: '🌻', fact: 'Big yellow petals that turn towards the morning sun! (सूरज का प्यारा दोस्त)', color: '#F59E0B' },
  { name: 'Lotus (कमल)', emoji: '🪷', fact: 'Floats gracefully on water. Our National Flower! (हमारा राष्ट्रीय फूल)', color: '#EC4899' },
  { name: 'Tulip (ट्यूलिप)', emoji: '🌷', fact: 'Looks like a pretty colorful cup in green spring! (प्याली जैसा सुंदर फूल)', color: '#F97316' },
  { name: 'Daisy (डेज़ी)', emoji: '🌼', fact: 'Has neat white petals around a bright yellow sun-center! (सफेद पंखुड़ियों वाला)', color: '#0EA5E9' },
  { name: 'Marigold (गेंदा)', emoji: '🏵️', fact: 'Bright orange flower used in festive garlands! (त्योहारों की शान)', color: '#EAB308' },
];

const DEFAULT_ANIMALS = [
  { name: 'Lion (शेर)', emoji: '🦁', fact: 'King of the jungle with a mighty loud roar! (जंगल का राजा शेर)', color: '#F59E0B' },
  { name: 'Elephant (हाथी)', emoji: '🐘', fact: 'Huge, gentle giant with giant ears and a long trunk! (सूंड़ वाला हाथी दादा)', color: '#64748B' },
  { name: 'Dolphin (डॉल्फ़िन)', emoji: '🐬', fact: 'Super clever sea friend that loves jumping high! (दोस्ताना और चतुर)', color: '#0EA5E9' },
  { name: 'Butterfly (तितली)', emoji: '🦋', fact: 'Flutters from flower to flower with colorful wings! (रंग-बिरंगी तितली)', color: '#8B5CF6' },
  { name: 'Turtle (कछुआ)', emoji: '🐢', fact: 'Carries its hard, safe home shell right on its back! (धीमी चाल, पक्का कवच)', color: '#10B981' },
];

const DEFAULT_WEATHER = [
  { name: 'Sunny Day (धूप)', emoji: '☀️', fact: 'The sun shines bright and warms up our play garden! (चमकीली धूप)', color: '#F59E0B' },
  { name: 'Rainy Day (बारिश)', emoji: '🌧️', fact: 'Pitter-patter raindrops make paper boats sail! (टिप-टिप बरसा पानी)', color: '#0EA5E9' },
  { name: 'Cloudy Day (बादल)', emoji: '☁️', fact: 'Fluffy grey clouds play hide and seek with the sun! (आसमान में रुई के बादल)', color: '#64748B' },
  { name: 'Windy Day (हवादार)', emoji: '💨', fact: 'Cool breezes blow our hair and fly high kites! (हवा में उड़ती पतंग)', color: '#14B8A6' },
  { name: 'Snowy Day (बर्फ़)', emoji: '❄️', fact: 'Soft white snow covers the hills like ice-cream! (सफेद बर्फ की चादर)', color: '#38BDF8' },
];

const DEFAULT_BODY = [
  { name: 'Two Eyes (आँखें)', emoji: '👀', fact: 'We see all the vibrant rainbows, toys and books! (दुनिया देखने के लिए)', color: '#EF4444' },
  { name: 'Two Ears (कान)', emoji: '👂', fact: 'We hear sweet music, bird songs and mummy’s voice! (मीठी आवाज़ें सुनने के लिए)', color: '#F97316' },
  { name: 'One Nose (नाक)', emoji: '👃', fact: 'We smell yummy cakes and fresh red flowers! (सुगंध सूंघने के लिए)', color: '#10B981' },
  { name: 'Mouth & Teeth (मुंह)', emoji: '👄', fact: 'We talk, laugh, sing and chew healthy food! (बातें करने और खाने के लिए)', color: '#EC4899' },
  { name: 'Two Hands (हाथ)', emoji: '🖐️', fact: 'We draw sketches, clap joyfully and give high-fives! (लिखने और ताली बजाने के लिए)', color: '#0EA5E9' },
  { name: 'Two Legs (पैर)', emoji: '🦵', fact: 'We run, jump, dance and race with our best friends! (दौड़ने और कूदने के लिए)', color: '#8B5CF6' },
];

const DEFAULT_FOOD = [
  { name: 'Fruits (फल)', emoji: '🍎', fact: 'Sweet and crunchy treats that keep doctors away! (ताज़े और मीठे फल)', color: '#EF4444' },
  { name: 'Vegetables (सब्जियां)', emoji: '🥗', fact: 'Green veggies make us super-strong and active! (सेहत का खजाना)', color: '#10B981' },
  { name: 'Grains & Rice (अनाज)', emoji: '🌾', fact: 'Give us plenty of energy to study and run in the park! (दौड़-भाग के लिए ऊर्जा)', color: '#F59E0B' },
  { name: 'Milk (दूध)', emoji: '🥛', fact: 'Makes our teeth shine and bones strong as steel! (मजबूत हड्डियों के लिए)', color: '#0EA5E9' },
  { name: 'Pure Water (पानी)', emoji: '💧', fact: 'Keeps our body cool, refreshed and happy all day! (दिन भर 6-8 गिलास पिएं)', color: '#14B8A6' },
];

const FUN_FACTS = {
  living: '🌱 Living things need food, air, and water to grow! Non-living things stay the same forever!',
  sky: '🌌 The Sun is our closest bright star! At night, the Moon shines using sunlight like a giant mirror!',
  plants: '🌱 Plants make their own food using bright sunlight, pure water, and fresh air!',
  flowers: '🌸 Flowers invite cute honeybees and butterflies to make sweet honey and yummy fruits!',
  animals: '🐾 Animals have special superpowers! Some can see in the dark, and some swim super-fast!',
  weather: '🌤️ Weather changes like a magic curtain! When rain and sun meet, a giant rainbow appears!',
  body: '⭐ Our body is like a magical machine! It heals tiny scratches and grows bigger every single year!',
  food: '🍎 Eating colorful fruits and drinking a glass of warm milk makes you a real superhero!',
};

const Class1ScienceScreen = ({ navigation, route }) => {
  const { statusBarHeight, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const [selectedTopic, setSelectedTopic] = useState(route?.params?.topicId || null);
  const [sciQuizAns, setSciQuizAns] = useState({});
  const [completedTopics, setCompletedTopics] = useState([]);
  const [exploredItems, setExploredItems] = useState({});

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

  useEffect(() => {
    let isMounted = true;
    if (selectedTopic) {
      classProgressService.getTopicContentProgress('class1', 'science', selectedTopic).then(prog => {
        if (isMounted && prog && Array.isArray(prog.completedItems)) {
          setExploredItems(prev => ({
            ...prev,
            [selectedTopic]: prog.completedItems.map(Number)
          }));
        }
      });
    }
    return () => { isMounted = false; };
  }, [selectedTopic]);

  const [activeScienceItem, setActiveScienceItem] = useState(null);

  const handleExploreItem = (topicId, index, item, total) => {
    Vibration.vibrate(10);
    setActiveScienceItem(item);
    // Sound silenced per user request
    setExploredItems(prev => {
      const current = prev[topicId] || [];
      if (current.includes(index)) return prev;
      const updated = [...current, index];
      classProgressService.recordTopicContentProgress('class1', 'science', topicId, index, total);
      return { ...prev, [topicId]: updated };
    });
  };
  const [refreshing, setRefreshing] = useState(false);
  const [dataByTopic, setDataByTopic] = useState({
    living: DEFAULT_LIVING,
    sky: DEFAULT_SKY,
    plants: DEFAULT_PLANTS,
    flowers: DEFAULT_FLOWERS,
    animals: DEFAULT_ANIMALS,
    weather: DEFAULT_WEATHER,
    body: DEFAULT_BODY,
    food: DEFAULT_FOOD,
  });

  const loadScienceData = useCallback(() => {
    setDataByTopic({
      living: DEFAULT_LIVING,
      sky: DEFAULT_SKY,
      plants: DEFAULT_PLANTS,
      flowers: DEFAULT_FLOWERS,
      animals: DEFAULT_ANIMALS,
      weather: DEFAULT_WEATHER,
      body: DEFAULT_BODY,
      food: DEFAULT_FOOD,
    });
  }, []);

  useEffect(() => {
    loadScienceData();
  }, [loadScienceData]);

  // Load completed topics on mount
  useEffect(() => {
    let isMounted = true;
    classProgressService.getCompletedTopics('class1', 'science').then((topics) => {
      if (isMounted && Array.isArray(topics)) {
        setCompletedTopics(topics);
      }
    });
    return () => { isMounted = false; };
  }, []);
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    Vibration.vibrate(8);
    await loadScienceData();
    setRefreshing(false);
  }, [loadScienceData]);


  const isTopicLocked = (index, topicId) => {
    if (index === 0) return false;
    const tid = String(topicId);
    if (completedTopics.includes(tid)) return false;
    const prevTopic = DEFAULT_TOPICS[index - 1];
    if (!prevTopic) return false;
    return !completedTopics.includes(String(prevTopic.id));
  };
  const renderTopic = (topicId) => {
    const topicConfig = DEFAULT_TOPICS.find((t) => t.id === topicId);
    const data = dataByTopic[topicId] || [];
    const color = topicConfig ? topicConfig.color : '#10B981';
    const title = topicConfig ? topicConfig.titleWithEmoji : topicId;
    const funFact = FUN_FACTS[topicId] || 'Science is full of amazing discoveries!';

    const currentSpotlight = activeScienceItem || (data && data[0]);

    return (
      <View style={styles.contentContainer}>
        <View style={[styles.sectionHeaderBanner, { backgroundColor: `${color}15`, borderColor: `${color}30` }]}>
          <Text style={[styles.contentTitle, { color }]}>{title}</Text>
          <Text style={styles.sectionSubtitle}>Tap and learn cute fun facts about nature!</Text>
        </View>

        {/* Interactive Spotlight Card */}
        {currentSpotlight && (
          <View style={[styles.scienceSpotlightCard, { borderColor: `${color}40` }]}>
            <View style={[styles.scienceSpotlightEmojiWrap, { backgroundColor: `${color}20` }]}>
              <Text style={{ fontSize: 34 }}>{currentSpotlight.emoji}</Text>
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.scienceSpotlightTitle}>{currentSpotlight.name}</Text>
              <Text style={styles.scienceSpotlightFact}>{currentSpotlight.fact}</Text>
            </View>

          </View>
        )}

        {data.map((item, index) => {
          const itemColor = item.color || color;
          const isExplored = (exploredItems[topicId] || []).includes(index);
          const isSelected = activeScienceItem?.name === item.name;
          return (
            <TouchableOpacity
              key={index}
              activeOpacity={0.88}
              onPress={() => handleExploreItem(topicId, index, item, data.length)}
              style={[
                styles.infoCard,
                { borderLeftColor: itemColor },
                isExplored && { backgroundColor: '#F0FDF4', borderColor: '#86EFAC' },
                isSelected && { borderWidth: 2, borderColor: itemColor, transform: [{ scale: 1.01 }] },
              ]}
            >
              <View style={[styles.emojiCircle, { backgroundColor: `${itemColor}15` }]}>
                <Text style={styles.infoEmoji}>{item.emoji}</Text>
              </View>
              <View style={styles.infoContent}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 2 }}>
                  <Text style={styles.infoName}>{item.name}</Text>
                  <View style={[styles.listenBadge, isExplored && styles.exploredBadge]}>
                    <Text style={[styles.listenBadgeText, isExplored && styles.exploredBadgeText]}>
                      {isExplored ? '✅ Explored' : '🔊 Listen'}
                    </Text>
                  </View>
                </View>
                <Text style={styles.infoFact}>{item.fact}</Text>
              </View>
            </TouchableOpacity>
          );
        })}

        <View style={[styles.funFactBox, { backgroundColor: `${color}15`, borderColor: `${color}40` }]}>
          <View style={styles.funFactHeader}>
            <Text style={styles.funFactIcon}>💡</Text>
            <Text style={[styles.funFactTitle, { color }]}>Super Fun Secret!</Text>
          </View>
          <Text style={styles.funFactText}>{funFact}</Text>
        </View>
      </View>
    );
  };

  const currentTopicConfig = DEFAULT_TOPICS.find((t) => t.id === selectedTopic);
  const currentTopicIndex = DEFAULT_TOPICS.findIndex((t) => t.id === selectedTopic);

  // ==============================================================
  // PAGE 1: MAIN HEADINGS OVERVIEW PAGE (when no topic is selected)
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
        <ModernNurseryHeader
          title={"Little Explorer Club 🌱"}
          subtitle={"Discover plants, animals & our wonderful body!"}
          levelLabel="CLASS 1"
          onBack={() => {
                Vibration.vibrate(10);
                navigation.goBack();
              }}
          rightActions={<SubjectHeaderDoneButton classKey="class1" subjectKey="science" subjectName="Class 1 Science" />}
          stats={[
            { icon: '', label: '🔬 Experiments' },
            { icon: '', label: '🌍 Discovery' },
            { icon: '⭐', label: 'Class 1' },
          ]}
        />

        <ScrollView
          contentContainerStyle={[styles.scrollContent, { paddingBottom: 40 }]}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#10B981']} />}
        >
          <SubjectProgressBanner classKey="class1" subjectKey="science" subjectName="Science" />

          {/* Section Heading Banner */}
          <FadeSlideIn offsetY={10} duration={260}>
          <View style={styles.menuIntroBanner}>
            <Text style={styles.menuIntroEmoji}>🔬✨</Text>
            <View style={styles.menuIntroTextWrap}>
              <Text style={styles.menuIntroTitle}>Science Learning Chapters</Text>
              <Text style={styles.menuIntroSubtitle}>
                Tap any heading below to open its dedicated learning page:
              </Text>
            </View>
          </View>
          </FadeSlideIn>

          {/* 8 Main Headings Cards */}
          <View style={styles.headingsCardList}>
            {DEFAULT_TOPICS.map((topic, index) => {
              const isLocked = isTopicLocked(index, topic.id);
              const isCompleted = completedTopics.includes(String(topic.id));
              return (
                <FadeSlideIn key={topic.id} delay={index * 45} offsetY={12}><AnimatedPressable scaleTo={0.97}
                  activeOpacity={0.88}
                  onPress={() => {
                    if (isLocked) {
                      const prevTopic = index > 0 ? DEFAULT_TOPICS[index - 1] : null;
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
            keyword="Science"
            subtitle="with Joy!"
            rightEmoji="🔬"
            style={{ marginTop: 16, marginBottom: 8 }}
          />
        </ScrollView>
      </View>
    );
  }

  // ==============================================================
  // PAGE 2: DEDICATED SCIENCE TOPIC DETAIL PAGE (when a topic is open)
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
      <ModernNurseryHeader
          title={`${currentTopicConfig?.name} (${currentTopicConfig?.hindiName})`}
          subtitle={currentTopicConfig?.description}
          levelLabel="CLASS 1"
          onBack={() => {
              Vibration.vibrate(10);
              setSelectedTopic(null);
            }}
          rightActions={<SubjectHeaderDoneButton classKey="class1" subjectKey="science" subjectName="Class 1 Science" />}
          stats={[
            { icon: '', label: '🔬 Experiments' },
            { icon: '', label: '🌍 Discovery' },
            { icon: '⭐', label: 'Class 1' },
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
          <Icon name="arrow-back" size={15} color="#10B981" />
          <Text style={styles.breadcrumbBackPillText}>All Headings</Text>
        </TouchableOpacity>
        <Text style={styles.breadcrumbTopicInfo}>
          Heading {currentTopicIndex + 1} of {DEFAULT_TOPICS.length}: {currentTopicConfig?.name}
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: 40 }]}
        showsVerticalScrollIndicator={false}
      >
        {renderTopic(selectedTopic)}

        {selectedTopic === 'weather' && (
          <View style={styles.evsExtraCard}>
            <Text style={styles.evsExtraTitle}>💧 Air & Water in Our Surroundings</Text>
            {AIR_WATER_CARDS.map((aw) => (
              <View key={aw.title} style={styles.evsInfoRow}>
                <Text style={styles.evsInfoTitle}>{aw.title}</Text>
                <Text style={styles.evsInfoDesc}>{aw.desc}</Text>
              </View>
            ))}
          </View>
        )}

        {SCIENCE_TOPIC_QUIZ[selectedTopic] && (() => {
          const qz = SCIENCE_TOPIC_QUIZ[selectedTopic];
          const picked = sciQuizAns[selectedTopic];
          const ok = picked === qz.ans;
          return (
            <View style={styles.evsExtraCard}>
              <Text style={styles.evsExtraTitle}>🧠 Quick Science Check</Text>
              <Text style={styles.evsQuizQ}>{qz.q}</Text>
              <View style={styles.evsQuizOpts}>
                {qz.opts.map((opt) => (
                  <TouchableOpacity
                    key={opt}
                    style={[styles.evsQuizBtn, picked === opt && { backgroundColor: ok ? '#10B981' : '#EF4444' }]}
                    onPress={() => { Vibration.vibrate(8); setSciQuizAns((prev) => ({ ...prev, [selectedTopic]: opt })); }}
                  >
                    <Text style={[styles.evsQuizBtnText, picked === opt && { color: '#FFFFFF' }]}>{opt}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          );
        })()}

        <TopicUnlockBar
          classKey="class1"
          subjectKey="science"
          topicId={selectedTopic}
          topicName={currentTopicConfig?.name || selectedTopic}
          nextTopicId={
            currentTopicIndex < DEFAULT_TOPICS.length - 1
              ? DEFAULT_TOPICS[currentTopicIndex + 1]?.id
              : null
          }
          nextTopicName={
            currentTopicIndex < DEFAULT_TOPICS.length - 1
              ? DEFAULT_TOPICS[currentTopicIndex + 1]?.name
              : ''
          }
          isCompleted={completedTopics.includes(String(selectedTopic))}
          isLastTopic={currentTopicIndex === DEFAULT_TOPICS.length - 1}
          totalTopicsCount={DEFAULT_TOPICS.length}
          accentColor={currentTopicConfig?.color || '#10B981'}
          canUnlock={
            completedTopics.includes(String(selectedTopic)) ||
            ((exploredItems[selectedTopic] || []).length >= (dataByTopic[selectedTopic] || []).length)
          }
          contentProgress={{
            completed: (exploredItems[selectedTopic] || []).length,
            total: (dataByTopic[selectedTopic] || []).length,
            label: 'facts explored',
          }}
          lockReason="Tap and listen to all facts above to complete this lesson!"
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
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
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
    color: '#FFFFFF',
    fontSize: moderateScale(11),
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  title: {
    fontSize: moderateScale(20),
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: moderateScale(12),
    color: 'rgba(255, 255, 255, 0.9)',
    marginTop: 3,
    textAlign: 'center',
  },
  headerSpacer: {
    width: 42,
  },
  topicsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 4,
  },
  topicCard: {
    width: '31%',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    paddingVertical: 12,
    paddingHorizontal: 6,
    marginBottom: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
  },
  topicIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  topicName: {
    color: '#475569',
    fontSize: moderateScale(11.5),
    fontWeight: '700',
    textAlign: 'center',
  },
  contentContainer: {
    marginHorizontal: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
  sectionHeaderBanner: {
    padding: 12,
    borderRadius: 16,
    marginBottom: 14,
    alignItems: 'center',
    borderWidth: 1,
  },
  contentTitle: {
    fontSize: moderateScale(17),
    fontWeight: '800',
    textAlign: 'center',
  },
  sectionSubtitle: {
    fontSize: moderateScale(11.5),
    color: '#64748B',
    marginTop: 2,
    textAlign: 'center',
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 16,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
  },
  emojiCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  infoEmoji: {
    fontSize: moderateScale(22),
  },
  infoContent: {
    flex: 1,
  },
  infoName: {
    fontSize: moderateScale(14),
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 3,
  },
  infoFact: {
    fontSize: moderateScale(12),
    color: '#475569',
    lineHeight: 17,
  },
  funFactBox: {
    padding: 14,
    borderRadius: 16,
    marginTop: 8,
    borderWidth: 1.5,
  },
  funFactHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  funFactIcon: {
    fontSize: 16,
    marginRight: 6,
  },
  funFactTitle: {
    fontSize: moderateScale(13.5),
    fontWeight: '800',
  },
  funFactText: {
    fontSize: moderateScale(12),
    color: '#334155',
    lineHeight: 18,
    fontWeight: '500',
  },
  listenBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  exploredBadge: {
    backgroundColor: '#DCFCE7',
    borderColor: '#86EFAC',
  },
  listenBadgeText: {
    fontSize: moderateScale(10),
    fontWeight: '700',
    color: '#64748B',
  },
  exploredBadgeText: {
    color: '#15803D',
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
  scienceSpotlightCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1.5,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 5,
  },
  scienceSpotlightEmojiWrap: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scienceSpotlightFact: {
    fontSize: moderateScale(12.5),
    color: '#475569',
    lineHeight: 17,
  },
  scienceSpotlightAudioBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 14,
    gap: 4,
  },
  scienceSpotlightAudioText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FFFFFF',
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
  evsExtraCard: {
    marginHorizontal: 16,
    marginTop: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 14,
    borderWidth: 1.5,
    borderColor: '#D1FAE5',
    gap: 8,
  },
  evsExtraTitle: {
    fontSize: 15.5,
    fontWeight: '900',
    color: '#065F46',
  },
  evsInfoRow: {
    backgroundColor: '#F0FDF4',
    borderRadius: 12,
    padding: 10,
  },
  evsInfoTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#047857',
  },
  evsInfoDesc: {
    fontSize: 12.5,
    color: '#334155',
    marginTop: 2,
    lineHeight: 18,
  },
  evsQuizQ: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1E293B',
  },
  evsQuizOpts: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  evsQuizBtn: {
    flex: 1,
    minWidth: 90,
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
  },
  evsQuizBtnText: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#334155',
  },
});

export default Class1ScienceScreen;