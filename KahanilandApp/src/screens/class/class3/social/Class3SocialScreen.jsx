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
import SoundHelper from '../../../../utils/SoundHelper';
import { useScreenInsets } from '../../../../hooks/useScreenInsets';
import { moderateScale } from '../../../../utils/responsive';


const SectionBannerHeader = ({ emoji, lessonTag, title, subtitle, gradientColors, highlightBadge }) => (
  <LinearGradient
    colors={gradientColors || ['#FF6B6B', '#FF8E53']}
    start={{ x: 0, y: 0 }}
    end={{ x: 1, y: 1 }}
    style={styles.sectionBanner}
  >
    <View style={styles.sectionBannerTopRow}>
      <View style={styles.sectionBannerEmojiBox}>
        <Text style={styles.sectionBannerEmoji}>{emoji}</Text>
      </View>
      <View style={styles.sectionBannerTextWrap}>
        {lessonTag ? (
          <View style={styles.sectionTopicTag}>
            <Text style={styles.sectionTopicTagText}>{lessonTag}</Text>
          </View>
        ) : null}
        <Text style={styles.sectionBannerTitle}>{title}</Text>
        <Text style={styles.sectionBannerSubtitle}>{subtitle}</Text>
      </View>
    </View>
    {highlightBadge ? (
      <View style={styles.sectionBannerFooter}>
        <View style={styles.sectionHighlightPill}>
          <Text style={styles.sectionHighlightText}>{highlightBadge}</Text>
        </View>
      </View>
    ) : null}
  </LinearGradient>
);

const Class3SocialScreen = ({ navigation, route }) => {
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
    classProgressService.getCompletedTopics('class3', 'social').then((topics) => {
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
    { id: 'seasons_india', name: 'Seasons of India', icon: 'wb-sunny', emoji: '🌸', gradient: ['#FF6B6B', '#FF8E53'] },
    { id: 'earth_planet', name: 'Our Planet Earth', icon: 'public', emoji: '🌍', gradient: ['#0284C7', '#0EA5E9'] },
    { id: 'continents_oceans', name: 'Continents & Oceans', icon: 'map', emoji: '🗺️', gradient: ['#0083B0', '#00B4DB'] },
    { id: 'india_overview', name: 'Our Country India', icon: 'flag', emoji: '🇮🇳', gradient: ['#F97316', '#EA580C'] },
    { id: 'metro_cities', name: '4 Metro Cities', icon: 'location-city', emoji: '🏙️', gradient: ['#8B5CF6', '#6D28D9'] },
    { id: 'early_humans', name: 'Early Humans', icon: 'fireplace', emoji: '📜', gradient: ['#D97706', '#F59E0B'] },
    { id: 'village_panchayat', name: 'Village & Panchayat', icon: 'account-balance', emoji: '🗳️', gradient: ['#059669', '#10B981'] },
    { id: 'maps_symbols', name: 'Maps & Directions', icon: 'explore', emoji: '🧭', gradient: ['#EC4899', '#DB2777'] },
    { id: 'indian_occupations', name: 'Indian Occupations', icon: 'work', emoji: '🧵', gradient: ['#7C3AED', '#4F46E5'] },
  ];

  // 9. Six Seasons of India (Class 3 Core Social Studies)
  const seasonsIndiaData = [
    {
      title: '1. Vasant Ritu (वसंत ऋतु - Spring)',
      emoji: '🌸',
      description: 'Occurs in February and March. Known as the King of Seasons! Weather is pleasant—neither too hot nor too cold. Colorful flowers bloom in gardens, baby birds chirp, and farmers celebrate Basant Panchami and joyful Holi.',
      insight: 'Fresh green leaves sprout on trees replacing dry winter foliage!',
      color: '#FF6B6B',
    },
    {
      title: '2. Grishma Ritu (ग्रीष्म ऋतु - Summer)',
      emoji: '☀️',
      description: 'Spans April to June. Days are long and sunny. We wear light airy cotton clothes, relish sweet juicy mangoes and watermelons, and enjoy refreshing coconut water and lemonade to stay cool.',
      insight: 'Cotton clothes absorb sweat and keep our skin cool in hot weather!',
      color: '#FF9F43',
    },
    {
      title: '3. Varsha Ritu (वर्षा ऋतु - Monsoon)',
      emoji: '🌧️',
      description: 'July and August bring cool monsoon clouds blowing from the sea. Pitter-patter rain brings joy to parched crops and farmers. Children sail paper boats, use colorful umbrellas, and peacocks dance with open feathers!',
      insight: 'Nearly 70% of Indian farmers depend directly on monsoon rains for farming!',
      color: '#00B4DB',
    },
    {
      title: '4. Sharad Ritu (शरद ऋतु - Autumn)',
      emoji: '🍁',
      description: 'September and October bring crystal clear blue skies and pleasant autumn breezes. Ponds are filled with blooming white lotuses. India celebrates major cultural festivals: Navratri, Durga Puja, and Dussehra.',
      insight: 'The monsoon clouds clear away and evenings turn delightfully cool!',
      color: '#F39C12',
    },
    {
      title: '5. Hemant Ritu (हेमंत ऋतु - Pre-Winter)',
      emoji: '🌾',
      description: 'November and December mark the harvest season. Fields of golden wheat and rice shimmer. Mornings have mild chilly dew drops. Families celebrate Diwali with glittering earthen lamps and sweet festive snacks.',
      insight: 'Farmers harvest their summer crops and celebrate with thanksgiving feasts!',
      color: '#D97706',
    },
    {
      title: '6. Shishir Ritu (शिशिर ऋतु - Winter)',
      emoji: '❄️',
      description: 'January and February bring the coldest weather. Snow covers the northern Himalayas while plains experience cold breezes. We wear warm woolen sweaters, coats, mufflers, drink warm soups, and celebrate Republic Day.',
      insight: 'Wool comes from sheep fleece and traps body heat to keep us cozy and warm!',
      color: '#6F86D6',
    },
  ];

  // 1. The Earth - Our Living Planet
  const earthPlanetData = [
    {
      title: 'Shape of the Earth (पृथ्वी का आकार)',
      emoji: '🌐',
      description: 'The Earth is spherical like a giant orange, slightly flattened at the North and South Poles. In 1519, the brave explorer Ferdinand Magellan sailed west continuously and proved Earth is round by returning to the same starting point!',
      insight: 'From outer space, astronauts describe Earth as a shining blue marble!',
      color: '#48C6EF',
    },
    {
      title: 'Globe vs Map (ग्लोब और नक्शा)',
      emoji: '🗺️',
      description: '• Globe: A 3-dimensional round spherical model of Earth; shows correct shape and positions of continents.\n• Map: A 2-dimensional flat drawing of Earth or parts of it on paper; convenient to fold and carry in a school bag.',
      insight: 'A book containing various geographical maps is called an ATLAS!',
      color: '#6F86D6',
    },
    {
      title: 'The Atmosphere (वायुमंडल)',
      emoji: '🌬️',
      description: 'A protective blanket of gases (air) that wraps around our Earth like a shield. It contains life-giving oxygen for breathing and traps just enough warmth so Earth never freezes solid.',
      insight: 'Without the atmosphere, life could never exist on Earth!',
      color: '#00B4DB',
    },
    {
      title: 'The Horizon and Coast (क्षितिज और तट)',
      emoji: '🌅',
      description: '• Horizon (क्षितिज): The distant circular line where the sky and the land (or sea) appear to meet.\n• Coast (समुद्र तट): The boundary strip where the land meets the ocean or sea water.',
      insight: 'As a ship sails away towards the horizon, its lower hull disappears first before the mast!',
      color: '#0083B0',
    },
  ];

  // 2. Continents & Oceans
  const continentsOceansData = [
    {
      title: 'The Blue Planet (71% Water, 29% Land)',
      emoji: '💧',
      description: 'Nearly three-fourths of Earth’s surface is covered with water bodies (oceans, seas, rivers), while only about one-fourth is land. That is why Earth is called the Blue Planet.',
      insight: 'Only 3% of all Earth’s water is fresh water; 97% is salty ocean water!',
      color: '#00B4DB',
    },
    {
      title: 'The 7 Continents (7 महाद्वीप)',
      emoji: '🏔️',
      description: 'Huge landmasses on Earth separated by oceans:\n1. Asia (Largest & most populated)\n2. Africa (Second largest, home to Nile)\n3. North America\n4. South America (Amazon rainforest)\n5. Antarctica (White frozen continent of ice)\n6. Europe\n7. Australia (Smallest island continent)',
      insight: 'Antarctica has zero native human population; only scientists live there temporarily!',
      color: '#0083B0',
    },
    {
      title: 'The 5 Oceans (5 महासागर)',
      emoji: '🌊',
      description: 'Vast continuous expanses of saltwater:\n1. Pacific Ocean: Largest and deepest ocean.\n2. Atlantic Ocean: Busiest ocean for shipping.\n3. Indian Ocean: The only ocean named after a country (India)!\n4. Southern Ocean: Encircles freezing Antarctica.\n5. Arctic Ocean: Smallest and coldest around North Pole.',
      insight: 'The deepest trench in the Pacific Ocean is the Mariana Trench (~11 km deep)!',
      color: '#4A00E0',
    },
  ];

  // 3. Our Country India - Overview & Diversity
  const indiaOverviewData = [
    {
      title: 'Location & Geographic Boundaries',
      emoji: '🇮🇳',
      description: 'India is located in the southern part of Asia. It is surrounded by the towering snow-capped Himalayas in the North, the Arabian Sea in the West, the Bay of Bengal in the East, and the Indian Ocean in the South.',
      insight: 'The southern part of India is called a PENINSULA because it is surrounded by water on 3 sides!',
      color: '#FF9966',
    },
    {
      title: 'Our 7 Land Neighbors',
      emoji: '🤝',
      description: 'India shares borders with 7 neighboring countries: Pakistan and Afghanistan in the north-west; China, Nepal, and Bhutan in the north; Bangladesh and Myanmar in the east. Sri Lanka and Maldives are our island neighbors to the south.',
      insight: 'India shares its longest land border with Bangladesh!',
      color: '#FF5E62',
    },
    {
      title: '28 States & 8 Union Territories',
      emoji: '🏛️',
      description: 'To govern efficiently, India is divided into 28 States and 8 Union Territories (UTs). New Delhi is the National Capital Territory of India.',
      insight: 'Rajasthan is the largest state by area, and Goa is the smallest state!',
      color: '#E74C3C',
    },
    {
      title: 'Unity in Diversity (अनेकता में एकता)',
      emoji: '🕊️',
      description: 'Indians speak over 22 official languages (Hindi, Bengali, Tamil, Telugu, Marathi, etc.), wear colorful regional dresses, eat distinct cuisines, and celebrate diverse festivals, yet remain united under one tricolor flag as proud Indians.',
      insight: '"Unity in Diversity" is the greatest cultural strength of India!',
      color: '#C0392B',
    },
  ];

  // 4. Four Metro Cities of India
  const metroCitiesData = [
    {
      title: 'Delhi (दिल्ली) - The National Capital',
      emoji: '🏛️',
      description: 'Situated on the banks of river Yamuna. Heart of Indian governance. Historic monuments include Red Fort, India Gate, Qutub Minar, Lotus Temple, and Rashtrapati Bhavan. Known for its world-class modern Metro Rail network.',
      insight: 'The Prime Minister of India hoists the National Flag at the Red Fort on Independence Day!',
      color: '#8E2DE2',
    },
    {
      title: 'Mumbai (मुंबई) - The Financial Capital',
      emoji: '🌆',
      description: 'Capital of Maharashtra, facing the Arabian Sea. India’s financial and entertainment hub (Bollywood). Famous landmarks: Gateway of India, Marine Drive (Queen’s Necklace), Elephanta Caves, and the punctual Mumbai Dabbawalas.',
      insight: 'The first train in India ran between Mumbai (Bori Bunder) and Thane in 1853!',
      color: '#4A00E0',
    },
    {
      title: 'Kolkata (कोलकाता) - The City of Joy',
      emoji: '🚊',
      description: 'Capital of West Bengal on the banks of river Hooghly. Famous for the iconic cantilever Howrah Bridge, Victoria Memorial, sweet Rasgullas, and India’s only operating heritage electric Tram cars. Durga Puja is celebrated here with grand pandals.',
      insight: 'Kolkata was the capital of British India until 1911 when it moved to Delhi!',
      color: '#6C5CE7',
    },
    {
      title: 'Chennai (चेन्नई) - Cultural Gateway of South',
      emoji: '🌴',
      description: 'Capital of Tamil Nadu located on the Coromandel Coast of the Bay of Bengal. Famous for Marina Beach (the second longest natural beach in the world), ancient Kapaleeshwarar Temple, classical Carnatic music, Bharatanatyam, and crisp Dosas.',
      insight: 'Chennai was earlier known as Madras and is a world center for automobile engineering!',
      color: '#5F27CD',
    },
  ];

  // 5. Early Humans & Great Inventions
  const earlyHumansData = [
    {
      title: 'Cave Life & Hunter-Gatherers',
      emoji: '🏹',
      description: 'Hundreds of thousands of years ago, early humans lived in natural rock caves. They did not know farming or cooking. They hunted wild animals using sharp chipped stones and gathered wild berries, roots, and nuts.',
      insight: 'Early humans painted running bisons and hunting scenes on cave walls like in Bhimbetka (MP)!',
      color: '#F7971E',
    },
    {
      title: 'The Accidental Discovery of Fire',
      emoji: '🔥',
      description: 'While shaping stone tools, early humans accidentally struck two hard flint stones together, creating bright sparks that ignited dry leaves. Fire gave them warmth in freezing winters, kept fierce predators away at night, and taught them to roast delicious tender meat.',
      insight: 'Fire was early man’s first great invention, changing their lives forever!',
      color: '#E67E22',
    },
    {
      title: 'The Revolutionary Invention of the Wheel',
      emoji: '🪵',
      description: 'Early humans observed round tree logs rolling down slopes easily. They cut slices of tree trunks to create round wooden discs, inventing the WHEEL. This allowed heavy carts to be pulled easily and gave rise to the potter’s wheel for clay pots.',
      insight: 'The wheel made transportation fast and laid the foundation for all modern vehicles and machines!',
      color: '#D35400',
    },
    {
      title: 'Beginning of Farming & Settled Life',
      emoji: '🌾',
      description: 'Early humans noticed that seeds tossed on moist soil grew into new food-bearing plants. They started sowing wheat and barley near rivers. Because crops take months to grow, they built mud huts and settled together, forming the first human villages.',
      insight: 'Farming turned wandering hunter-gatherers into civilized settled community members!',
      color: '#F39C12',
    },
  ];

  // 6. Village Life & Gram Panchayat
  const villagePanchayatData = [
    {
      title: 'Life in an Indian Village (गाँव का जीवन)',
      emoji: '🏡',
      description: 'Villages are peaceful, pollution-free settlements surrounded by lush green crop fields. Villagers wake up early, farm the land, rear cattle for milk, and live as a tightly knit, cooperative community.',
      insight: 'More than 65% of India’s population lives in rural villages!',
      color: '#11998E',
    },
    {
      title: 'The Gram Sabha (ग्राम सभा)',
      emoji: '👥',
      description: 'The general assembly of all adult men and women in the village who are 18 years of age and above. They meet regularly to discuss village problems, water supply, and select their leaders.',
      insight: 'Gram Sabha is direct democracy in action at the grassroots village level!',
      color: '#38EF7D',
    },
    {
      title: 'The Gram Panchayat & Sarpanch (ग्राम पंचायत)',
      emoji: '🗳️',
      description: 'The executive committee elected by the Gram Sabha for a term of 5 years. Members are called Panchas (usually 5 to 15 members). The elected head of the Panchayat is called the Sarpanch or Gram Pradhan.',
      insight: 'At least one-third of seats in every Gram Panchayat are reserved for women leaders!',
      color: '#27AE60',
    },
    {
      title: 'Key Duties of the Panchayat',
      emoji: '🚰',
      description: '• Supplying clean potable drinking water through handpumps and wells.\n• Constructing and repairing village roads and streetlights.\n• Maintaining cleanliness and proper drainage.\n• Running village primary schools and health centers.',
      insight: 'Panchayats also plant trees and organize annual cattle fairs!',
      color: '#1E8449',
    },
  ];

  // 7. Maps, Directions & Symbols
  const mapsSymbolsData = [
    {
      title: 'The 4 Cardinal & 4 Sub-Directions',
      emoji: '🧭',
      description: '• 4 Cardinal Directions: North (N), South (S), East (E), West (W).\n• 4 Intermediate Sub-Directions: North-East (NE - between North & East), North-West (NW), South-East (SE), South-West (SW).',
      insight: 'A magnetic compass needle always aligns with the magnetic North-South axis!',
      color: '#FC466B',
    },
    {
      title: 'Map Orientation: North is Always Up',
      emoji: '⬆️',
      description: 'On any standard geographical map, the top edge represents NORTH, the bottom edge represents SOUTH, the right hand side represents EAST, and the left hand side represents WEST.',
      insight: 'Look for an arrow marked "N" at the top-right corner of every map!',
      color: '#3F5EFB',
    },
    {
      title: 'The Map Scale (नक्शे का पैमाना)',
      emoji: '📏',
      description: 'Because real distances of hundreds of kilometers cannot fit on a paper, maps use a scale. For example, 1 centimeter on the map may represent 100 kilometers on actual ground.',
      insight: 'Scale ensures all cities and mountains are drawn in exact proportion!',
      color: '#8E44AD',
    },
    {
      title: 'Map Key / Legend & Standard Colors',
      emoji: '🎨',
      description: 'Universal colors and symbols used on maps:\n• BLUE: Water bodies (oceans, seas, rivers)\n• GREEN: Low fertile plains and lush forests\n• BROWN: Hills and high mountains\n• YELLOW: Sandy dry deserts\n• Double dashed lines: Railway tracks.',
      insight: 'The explanatory box containing map symbols is called the LEGEND or Map Key!',
      color: '#6C5CE7',
    },
  ];

  // 8. Indian Occupations
  const occupationsData = [
    {
      title: 'Farming / Agriculture (कृषि - रीढ़ की हड्डी)',
      emoji: '🌾',
      description: 'The primary occupation of India. Farmers cultivate food crops like rice, wheat, pulses, maize, vegetables, and cash crops like cotton and sugarcane to feed our huge nation.',
      insight: 'India is one of the world’s largest producers of rice, wheat, and spices!',
      color: '#7F00FF',
    },
    {
      title: 'Animal Husbandry & Dairy Farming',
      emoji: '🐄',
      description: 'Rearing domestic animals for livelihood: cows and buffaloes for milk (dairy farming), sheep for wool, hens for eggs (poultry), and bees for honey (apiculture).',
      insight: 'India is the world’s largest producer of milk thanks to the White Revolution!',
      color: '#E100FF',
    },
    {
      title: 'Coastal Fishing (मत्स्य पालन)',
      emoji: '🐟',
      description: 'People living along India’s extensive 7,500 km coastline catch fish, prawns, and crabs using boats and nets. Many work in fish processing and export factories.',
      insight: 'Fishing provides vital protein food and livelihood to millions along coastal states!',
      color: '#A29BFE',
    },
    {
      title: 'Handicrafts, Pottery & Service Professions',
      emoji: '🏺',
      description: 'Traditional artisans weave exquisite silk/cotton sarees, shape earthenware pots, and carve wooden crafts. In modern towns, millions work as teachers, doctors, software engineers, and bankers.',
      insight: 'Indian handloom carpets and Kashmiri pashmina shawls are famous worldwide!',
      color: '#6C5CE7',
    },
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
        <ModernNurseryHeader
          title={"Heritage & Our World 🌍"}
          subtitle={"Earth, Continents, India & Early Humans!"}
          levelLabel="CLASS 3"
          onBack={handleBack}
          rightActions={<SubjectHeaderDoneButton classKey="class3" subjectKey="social" subjectName="Class 3 Social Science" />}
          stats={[
            { icon: '', label: '🌍 Our World' },
            { icon: '', label: '🏛️ History & Civics' },
            { icon: '⭐', label: 'Class 3' },
          ]}
        />

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.scrollContent, { paddingBottom: 40 }]}>
          <SubjectProgressBanner classKey="class3" subjectKey="social" subjectName="Social Science" />

          <View style={styles.menuIntroBanner}>
            <Text style={styles.menuIntroEmoji}>🌍✨</Text>
            <View style={styles.menuIntroTextWrap}>
              <Text style={styles.menuIntroTitle}>Social Studies Learning Chapters</Text>
              <Text style={styles.menuIntroSubtitle}>Tap any heading below to open its dedicated learning page:</Text>
            </View>
          </View>

          <View style={styles.headingsCardList}>
            {topics.map((topic, index) => {
              const isLocked = isTopicLocked(index, topic.id);
              const isCompleted = completedTopics.includes(String(topic.id));
              const chipColor = topic.color || (topic.gradient ? topic.gradient[0] : '#D97706');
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
                </TouchableOpacity>
              );
            })}
          </View>
          <MascotFooterBanner
            prefix="Learn "
            keyword="Social"
            subtitle="with Joy!"
            rightEmoji="🌍"
            style={{ marginTop: 16, marginBottom: 8 }}
          />
        </ScrollView>
      </View>
    );
  }

  // PAGE 2: DEDICATED SOCIAL TOPIC DETAIL PAGE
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
      {/* Child-friendly Header */}
      <ModernNurseryHeader
          title={"Heritage & Our World 🌍"}
          subtitle={"Earth, Continents, India & Early Humans!"}
          levelLabel="CLASS 3"
          onBack={handleBack}
          rightActions={<SubjectHeaderDoneButton classKey="class3" subjectKey="social" subjectName="Class 3 Social Science" />}
          stats={[
            { icon: '', label: '🌍 Our World' },
            { icon: '', label: '🏛️ History & Civics' },
            { icon: '⭐', label: 'Class 3' },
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
          <Icon name="arrow-back" size={15} color="#D97706" />
          <Text style={[styles.breadcrumbBackPillText, { color: '#D97706' }]}>All Headings</Text>
        </TouchableOpacity>
        <Text style={styles.breadcrumbTopicInfo}>
          Heading {currentTopicIndex + 1} of {topics.length}: {currentTopic?.name}
        </Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <SubjectProgressBanner classKey="class3" subjectKey="social" subjectName="Social Science" />
        {/* Horizontal Topic Chips */}
        <View style={styles.topicsWrapper}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.topicsScroll}
          >
            {topics.map((topic, index) => {
              const isSelected = selectedTopic === topic.id;
              const isLocked = isTopicLocked(index, topic.id);
              const isCompleted = completedTopics.includes(String(topic.id));
              const chipColor = topic.gradient ? topic.gradient[0] : (topic.color || '#0284C7');
              return (
                <TouchableOpacity
                  key={topic.id}
                  activeOpacity={0.8}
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
                    if (typeof setExpandedItem === 'function') setExpandedItem(null);
                  }}
                  style={[
                    styles.topicChip,
                    isSelected && { backgroundColor: chipColor, borderColor: chipColor },
                    isLocked && { opacity: 0.62, borderColor: '#CBD5E1' }
                  ]}
                >
                  <Text style={styles.chipEmoji}>{isLocked ? '🔒' : topic.emoji}</Text>
                  <Text style={[styles.chipText, isSelected && styles.chipTextActive, isLocked && { color: '#64748B' }]}>
                    {topic.name} {isCompleted ? '✅' : (isLocked ? '🔒' : '')}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

          {/* Content Area with smooth fade */}
          <Animated.View style={[styles.contentContainer, { opacity: fadeAnim }]}>
            {/* 9. SEASONS OF INDIA */}
            {selectedTopic === 'seasons_india' && (
              <View>
                <SectionBannerHeader
                  emoji="🌸"
                  lessonTag="LESSON 1 • SEASONS OF INDIA 🌦️"
                  title="The Six Seasons of India (ऋतुएँ)"
                  subtitle="India has 6 traditional seasons, each bringing unique weather, clothing, seasonal fruits, and vibrant festivals!"
                  gradientColors={['#FF6B6B', '#FF8E53']}
                  highlightBadge="🌸 Vasant • Grishma • Varsha • Sharad • Hemant • Shishir!"
                />

                {seasonsIndiaData.map((item, idx) => (
                  <TouchableOpacity
                    key={idx}
                    activeOpacity={0.9}
                    onPress={() => {
                      Vibration.vibrate(8);
                      setExpandedItem(expandedItem === `season_${idx}` ? null : `season_${idx}`);
                    }}
                    style={[styles.topicDetailCard, { borderLeftColor: item.color }]}
                  >
                    <View style={styles.cardHeaderRow}>
                      <Text style={styles.cardEmoji}>{item.emoji}</Text>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.cardTitle, { color: item.color }]}>{item.title}</Text>
                      </View>
                      <Icon
                        name={expandedItem === `season_${idx}` ? 'keyboard-arrow-up' : 'keyboard-arrow-down'}
                        size={24}
                        color="#64748B"
                      />
                    </View>

                    <Text style={styles.cardDesc}>{item.description}</Text>

                    {expandedItem === `season_${idx}` && (
                      <View style={[styles.insightBox, { backgroundColor: `${item.color}15` }]}>
                        <Text style={[styles.insightText, { color: item.color }]}>
                          💡 Did You Know: {item.insight}
                        </Text>
                      </View>
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* 1. OUR PLANET EARTH */}
            {selectedTopic === 'earth_planet' && (
              <View>
                <SectionBannerHeader
                  emoji="🌍"
                  lessonTag="LESSON 2 • OUR PLANET EARTH 🪐"
                  title="The Earth - Our Living Planet (हमारी पृथ्वी)"
                  subtitle="The only known planet in the universe blessed with life, oceans, atmosphere, and natural wonders."
                  gradientColors={['#0284C7', '#0EA5E9']}
                  highlightBadge="🌍 71% Water • Atmosphere • Rotation & Revolution!"
                />

                {earthPlanetData.map((item, idx) => (
                  <TouchableOpacity
                    key={idx}
                    activeOpacity={0.9}
                    onPress={() => {
                      Vibration.vibrate(8);
                      setExpandedItem(expandedItem === idx ? null : idx);
                    }}
                    style={[styles.infoCard, { borderLeftColor: item.color, borderLeftWidth: 4 }]}
                  >
                    <View style={styles.infoCardHeader}>
                      <Text style={styles.infoEmoji}>{item.emoji}</Text>
                      <View style={styles.infoTextContainer}>
                        <Text style={styles.infoTitle}>{item.title}</Text>
                        <Text style={styles.infoSnippet} numberOfLines={expandedItem === idx ? 0 : 2}>
                          {item.description}
                        </Text>
                      </View>
                      <Icon
                        name={expandedItem === idx ? 'expand-less' : 'expand-more'}
                        size={24}
                        color="#D4C4E8"
                      />
                    </View>
                    {expandedItem === idx && (
                      <View style={styles.expandedBox}>
                        <Text style={styles.insightText}>✨ {item.insight}</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* 2. CONTINENTS & OCEANS */}
            {selectedTopic === 'continents_oceans' && (
              <View>
                <SectionBannerHeader
                  emoji="🗺️"
                  lessonTag="LESSON 3 • CONTINENTS & OCEANS 🌊"
                  title="Continents & Oceans of the World (महाद्वीप व महासागर)"
                  subtitle="Explore the 7 massive continents and 5 deep oceans that divide our blue home planet."
                  gradientColors={['#0083B0', '#00B4DB']}
                  highlightBadge="🗺️ Asia, Africa, Europe • Pacific, Atlantic & Indian Oceans!"
                />

                {continentsOceansData.map((item, idx) => (
                  <TouchableOpacity
                    key={idx}
                    activeOpacity={0.9}
                    onPress={() => {
                      Vibration.vibrate(8);
                      setExpandedItem(expandedItem === idx ? null : idx);
                    }}
                    style={[styles.infoCard, { borderLeftColor: item.color, borderLeftWidth: 4 }]}
                  >
                    <View style={styles.infoCardHeader}>
                      <Text style={styles.infoEmoji}>{item.emoji}</Text>
                      <View style={styles.infoTextContainer}>
                        <Text style={styles.infoTitle}>{item.title}</Text>
                        <Text style={styles.infoSnippet} numberOfLines={expandedItem === idx ? 0 : 3}>
                          {item.description}
                        </Text>
                      </View>
                      <Icon
                        name={expandedItem === idx ? 'expand-less' : 'expand-more'}
                        size={24}
                        color="#D4C4E8"
                      />
                    </View>
                    {expandedItem === idx && (
                      <View style={styles.expandedBox}>
                        <Text style={styles.insightText}>🌊 {item.insight}</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* 3. OUR COUNTRY INDIA */}
            {selectedTopic === 'india_overview' && (
              <View>
                <SectionBannerHeader
                  emoji="🇮🇳"
                  lessonTag="LESSON 4 • OUR COUNTRY INDIA 🇮🇳"
                  title="Our Country India - Geography & Diversity (हमारा प्यारा भारत)"
                  subtitle="From snow-clad Himalayan peaks to palm-fringed southern shores, discover India's geography and culture."
                  gradientColors={['#F97316', '#EA580C']}
                  highlightBadge="🏔️ Himalayas, Northern Plains, Thar Desert & Coastal Plains!"
                />

                {indiaOverviewData.map((item, idx) => (
                  <TouchableOpacity
                    key={idx}
                    activeOpacity={0.9}
                    onPress={() => {
                      Vibration.vibrate(8);
                      setExpandedItem(expandedItem === idx ? null : idx);
                    }}
                    style={[styles.infoCard, { borderLeftColor: item.color, borderLeftWidth: 4 }]}
                  >
                    <View style={styles.infoCardHeader}>
                      <Text style={styles.infoEmoji}>{item.emoji}</Text>
                      <View style={styles.infoTextContainer}>
                        <Text style={styles.infoTitle}>{item.title}</Text>
                        <Text style={styles.infoSnippet} numberOfLines={expandedItem === idx ? 0 : 2}>
                          {item.description}
                        </Text>
                      </View>
                      <Icon
                        name={expandedItem === idx ? 'expand-less' : 'expand-more'}
                        size={24}
                        color="#D4C4E8"
                      />
                    </View>
                    {expandedItem === idx && (
                      <View style={styles.expandedBox}>
                        <Text style={styles.insightText}>🇮🇳 {item.insight}</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* 4. FOUR METRO CITIES */}
            {selectedTopic === 'metro_cities' && (
              <View>
                <SectionBannerHeader
                  emoji="🏙️"
                  lessonTag="LESSON 5 • 4 METRO CITIES 🏛️"
                  title="The Four Great Metro Cities of India (चार महानगर)"
                  subtitle="Explore Delhi, Mumbai, Kolkata, and Chennai - the premier historic metropolises of India!"
                  gradientColors={['#8B5CF6', '#6D28D9']}
                  highlightBadge="🏛️ Delhi (Capital) • Mumbai • Kolkata • Chennai!"
                />

                {metroCitiesData.map((item, idx) => (
                  <TouchableOpacity
                    key={idx}
                    activeOpacity={0.9}
                    onPress={() => {
                      Vibration.vibrate(8);
                      setExpandedItem(expandedItem === idx ? null : idx);
                    }}
                    style={[styles.infoCard, { borderLeftColor: item.color, borderLeftWidth: 4 }]}
                  >
                    <View style={styles.infoCardHeader}>
                      <Text style={styles.infoEmoji}>{item.emoji}</Text>
                      <View style={styles.infoTextContainer}>
                        <Text style={styles.infoTitle}>{item.title}</Text>
                        <Text style={styles.infoSnippet} numberOfLines={expandedItem === idx ? 0 : 3}>
                          {item.description}
                        </Text>
                      </View>
                      <Icon
                        name={expandedItem === idx ? 'expand-less' : 'expand-more'}
                        size={24}
                        color="#D4C4E8"
                      />
                    </View>
                    {expandedItem === idx && (
                      <View style={styles.expandedBox}>
                        <Text style={styles.insightText}>🏛️ {item.insight}</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* 5. EARLY HUMANS */}
            {selectedTopic === 'early_humans' && (
              <View>
                <SectionBannerHeader
                  emoji="📜"
                  lessonTag="LESSON 6 • STORY OF EARLY HUMANS 🪵"
                  title="The Story of Early Humans (आदिमानव की कहानी)"
                  subtitle="From wandering cave hunters to the world-changing discoveries of fire, the wheel, and farming."
                  gradientColors={['#D97706', '#F59E0B']}
                  highlightBadge="🔥 Discovery of Fire • Stone Tools • The Invention of Wheel!"
                />

                {earlyHumansData.map((item, idx) => (
                  <TouchableOpacity
                    key={idx}
                    activeOpacity={0.9}
                    onPress={() => {
                      Vibration.vibrate(8);
                      setExpandedItem(expandedItem === idx ? null : idx);
                    }}
                    style={[styles.infoCard, { borderLeftColor: item.color, borderLeftWidth: 4 }]}
                  >
                    <View style={styles.infoCardHeader}>
                      <Text style={styles.infoEmoji}>{item.emoji}</Text>
                      <View style={styles.infoTextContainer}>
                        <Text style={styles.infoTitle}>{item.title}</Text>
                        <Text style={styles.infoSnippet} numberOfLines={expandedItem === idx ? 0 : 3}>
                          {item.description}
                        </Text>
                      </View>
                      <Icon
                        name={expandedItem === idx ? 'expand-less' : 'expand-more'}
                        size={24}
                        color="#D4C4E8"
                      />
                    </View>
                    {expandedItem === idx && (
                      <View style={styles.expandedBox}>
                        <Text style={styles.insightText}>🔥 {item.insight}</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* 6. VILLAGE & PANCHAYAT */}
            {selectedTopic === 'village_panchayat' && (
              <View>
                <SectionBannerHeader
                  emoji="🗳️"
                  lessonTag="LESSON 7 • VILLAGE LIFE & PANCHAYAT 🌾"
                  title="Village Life & Gram Panchayat (ग्राम पंचायत)"
                  subtitle="Discover rural India, the Gram Sabha assembly, and how the elected Panchayat serves villages."
                  gradientColors={['#059669', '#10B981']}
                  highlightBadge="🗳️ Sarpanch • Gram Panchayat • Clean Water & Village Roads!"
                />

                {villagePanchayatData.map((item, idx) => (
                  <TouchableOpacity
                    key={idx}
                    activeOpacity={0.9}
                    onPress={() => {
                      Vibration.vibrate(8);
                      setExpandedItem(expandedItem === idx ? null : idx);
                    }}
                    style={[styles.infoCard, { borderLeftColor: item.color, borderLeftWidth: 4 }]}
                  >
                    <View style={styles.infoCardHeader}>
                      <Text style={styles.infoEmoji}>{item.emoji}</Text>
                      <View style={styles.infoTextContainer}>
                        <Text style={styles.infoTitle}>{item.title}</Text>
                        <Text style={styles.infoSnippet} numberOfLines={expandedItem === idx ? 0 : 3}>
                          {item.description}
                        </Text>
                      </View>
                      <Icon
                        name={expandedItem === idx ? 'expand-less' : 'expand-more'}
                        size={24}
                        color="#D4C4E8"
                      />
                    </View>
                    {expandedItem === idx && (
                      <View style={styles.expandedBox}>
                        <Text style={styles.insightText}>🌾 {item.insight}</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* 7. MAPS & DIRECTIONS */}
            {selectedTopic === 'maps_symbols' && (
              <View>
                <SectionBannerHeader
                  emoji="🧭"
                  lessonTag="LESSON 8 • MAPS & DIRECTIONS 🗺️"
                  title="Maps, Directions & Map Symbols (मानचित्र और दिशाएं)"
                  subtitle="Learn how 8 directions, map scale, and universal color legends help us read any map like a pro."
                  gradientColors={['#EC4899', '#DB2777']}
                  highlightBadge="🧭 North-East, South-West • Blue=Water • Green=Plains • Brown=Hills!"
                />

                {mapsSymbolsData.map((item, idx) => (
                  <TouchableOpacity
                    key={idx}
                    activeOpacity={0.9}
                    onPress={() => {
                      Vibration.vibrate(8);
                      setExpandedItem(expandedItem === idx ? null : idx);
                    }}
                    style={[styles.infoCard, { borderLeftColor: item.color, borderLeftWidth: 4 }]}
                  >
                    <View style={styles.infoCardHeader}>
                      <Text style={styles.infoEmoji}>{item.emoji}</Text>
                      <View style={styles.infoTextContainer}>
                        <Text style={styles.infoTitle}>{item.title}</Text>
                        <Text style={styles.infoSnippet} numberOfLines={expandedItem === idx ? 0 : 3}>
                          {item.description}
                        </Text>
                      </View>
                      <Icon
                        name={expandedItem === idx ? 'expand-less' : 'expand-more'}
                        size={24}
                        color="#D4C4E8"
                      />
                    </View>
                    {expandedItem === idx && (
                      <View style={styles.expandedBox}>
                        <Text style={styles.insightText}>📍 {item.insight}</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* 8. INDIAN OCCUPATIONS */}
            {selectedTopic === 'indian_occupations' && (
              <View>
                <SectionBannerHeader
                  emoji="🧵"
                  lessonTag="LESSON 9 • OCCUPATIONS IN INDIA 🚜"
                  title="Occupations of People in India (हमारे व्यवसाय व काम)"
                  subtitle="From dedicated farmers and coastal fishermen to skilled handloom weavers and modern engineers."
                  gradientColors={['#7C3AED', '#4F46E5']}
                  highlightBadge="🚜 Farming, Cattle Rearing, Handloom Weaving & Mining!"
                />

                {occupationsData.map((item, idx) => (
                  <TouchableOpacity
                    key={idx}
                    activeOpacity={0.9}
                    onPress={() => {
                      Vibration.vibrate(8);
                      setExpandedItem(expandedItem === idx ? null : idx);
                    }}
                    style={[styles.infoCard, { borderLeftColor: item.color, borderLeftWidth: 4 }]}
                  >
                    <View style={styles.infoCardHeader}>
                      <Text style={styles.infoEmoji}>{item.emoji}</Text>
                      <View style={styles.infoTextContainer}>
                        <Text style={styles.infoTitle}>{item.title}</Text>
                        <Text style={styles.infoSnippet} numberOfLines={expandedItem === idx ? 0 : 3}>
                          {item.description}
                        </Text>
                      </View>
                      <Icon
                        name={expandedItem === idx ? 'expand-less' : 'expand-more'}
                        size={24}
                        color="#D4C4E8"
                      />
                    </View>
                    {expandedItem === idx && (
                      <View style={styles.expandedBox}>
                        <Text style={styles.insightText}>💡 {item.insight}</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </Animated.View>
        
        {selectedTopic && (
          <TopicUnlockBar
            classKey="class3"
            subjectKey="social"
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
    color: '#fff',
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
  topicsWrapper: {
    paddingVertical: 12,
  },
  topicsScroll: {
    paddingHorizontal: 14,
    gap: 8,
  },
  topicChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  chipEmoji: {
    fontSize: 16,
    marginRight: 6,
  },
  chipText: {
    fontSize: moderateScale(12.5),
    color: '#475569',
    fontWeight: '700',
  },
  chipTextActive: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  contentContainer: {
    marginHorizontal: 14,
    marginTop: 4,
  },
  sectionBanner: {
    borderRadius: 22,
    padding: 16,
    marginBottom: 14,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.16,
    shadowRadius: 6,
  },
  sectionBannerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionBannerEmojiBox: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.45)',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  sectionBannerEmoji: {
    fontSize: moderateScale(26),
  },
  sectionBannerTextWrap: {
    flex: 1,
  },
  sectionTopicTag: {
    backgroundColor: 'rgba(255, 255, 255, 0.28)',
    alignSelf: 'flex-start',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 10,
    marginBottom: 4,
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.4)',
  },
  sectionTopicTagText: {
    color: '#FFFFFF',
    fontSize: moderateScale(10),
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  sectionBannerTitle: {
    fontSize: moderateScale(16.5),
    fontWeight: '900',
    color: '#FFFFFF',
    textShadowColor: 'rgba(0, 0, 0, 0.25)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  sectionBannerSubtitle: {
    fontSize: moderateScale(12),
    color: 'rgba(255, 255, 255, 0.94)',
    marginTop: 3,
    lineHeight: moderateScale(16.5),
    fontWeight: '500',
  },
  sectionBannerFooter: {
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.2)',
  },
  sectionHighlightPill: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignSelf: 'flex-start',
  },
  sectionHighlightText: {
    color: '#FFFFFF',
    fontSize: moderateScale(11),
    fontWeight: '700',
  },
  topicDetailCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  cardEmoji: {
    fontSize: moderateScale(26),
    marginRight: 10,
  },
  cardTitle: {
    fontSize: moderateScale(15),
    fontWeight: '800',
  },
  cardDesc: {
    fontSize: moderateScale(12.5),
    color: '#334155',
    lineHeight: moderateScale(18),
  },
  insightBox: {
    marginTop: 10,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
  },
  infoCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoEmoji: {
    fontSize: moderateScale(26),
    marginRight: 10,
  },
  infoTextContainer: {
    flex: 1,
  },
  infoTitle: {
    fontSize: moderateScale(14.5),
    fontWeight: '800',
    color: '#1E293B',
    marginBottom: 2,
  },
  infoSnippet: {
    fontSize: moderateScale(12.5),
    color: '#475569',
    lineHeight: moderateScale(17),
  },
  expandedBox: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    backgroundColor: '#EFF6FF',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  insightText: {
    fontSize: moderateScale(12),
    color: '#1D4ED8',
    lineHeight: moderateScale(17),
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

export default Class3SocialScreen;
