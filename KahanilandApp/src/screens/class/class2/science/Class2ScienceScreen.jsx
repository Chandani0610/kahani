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


const Class2ScienceScreen = ({ navigation, route }) => {
  const [selectedTopic, setSelectedTopic] = useState(route?.params?.topicId || null);
  const { statusBarHeight, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
    const [completedTopics, setCompletedTopics] = useState([]);
  const [expandedItem, setExpandedItem] = useState(null);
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


  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    fadeAnim.setValue(0);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 350,
      useNativeDriver: true,
    }).start();
  }, [selectedTopic]);


  // Load completed topics on mount
  useEffect(() => {
    let isMounted = true;
    classProgressService.getCompletedTopics('class2', 'science').then((topics) => {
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
    { id: 'plant_types', name: 'Types of Plants', icon: 'grass', emoji: '🌿', gradient: ['#10B981', '#059669'] },
    { id: 'animal_homes', name: 'Animal Homes', icon: 'home', emoji: '🏡', gradient: ['#F59E0B', '#D97706'] },
    { id: 'animal_babies', name: 'Animals & Babies', icon: 'pets', emoji: '🐾', gradient: ['#EC4899', '#DB2777'] },
    { id: 'air_water', name: 'Air & Water', icon: 'air', emoji: '🌬️', gradient: ['#0EA5E9', '#0284C7'] },
    { id: 'seasons_clothes', name: 'Seasons & Clothes', icon: 'wb-sunny', emoji: '🌦️', gradient: ['#8B5CF6', '#6D28D9'] },
    { id: 'healthy_safety', name: 'Health & Safety', icon: 'health-and-safety', emoji: '🧼', gradient: ['#14B8A6', '#0D9488'] },
  ];

  // 1. Types of Plants (Grade 2 Level)
  const plantTypes = [
    {
      type: 'Trees (पेड़)',
      emoji: '🌳',
      desc: 'Big, tall and strong plants with a hard, thick brown wooden stem called a TRUNK. They give us cool shade and sweet fruits!',
      examples: 'Banyan tree, Mango tree, Neem tree, Coconut tree',
      color: '#10B981',
    },
    {
      type: 'Shrubs (झाड़ियाँ)',
      emoji: '🌹',
      desc: 'Medium-sized bushy plants with thin wooden stems branching close to the soil.',
      examples: 'Rose, Hibiscus (गुड़हल), Tulsi, Jasmine, Cotton plant',
      color: '#F59E0B',
    },
    {
      type: 'Herbs (शाक / छोटे पौधे)',
      emoji: '🌿',
      desc: 'Small cute plants with soft, green, delicate stems. They live for one season.',
      examples: 'Mint (पुदीना), Coriander (धनिया), Spinach (पालक), Grass',
      color: '#14B8A6',
    },
    {
      type: 'Climbers (बेल / पर्वतारोही)',
      emoji: '🪴',
      desc: 'Plants with weak stems that cannot stand straight. They climb up with support of sticks or walls!',
      examples: 'Money plant, Green pea plant, Sweet grapevine',
      color: '#8B5CF6',
    },
    {
      type: 'Creepers (जमीन पर रेंगने वाले)',
      emoji: '🍉',
      desc: 'Plants with delicate stems that crawl along the ground because they grow super heavy fruits!',
      examples: 'Watermelon (तरबूज), Pumpkin (कद्दू), Lauki (लौकी)',
      color: '#EF4444',
    },
  ];

  // 2. Animal Homes (Grade 2 Level)
  const animalHomes = [
    { animal: 'Lion / Tiger', home: 'Den (गुफा)', emoji: '🦁', homeEmoji: '🪨', funFact: 'Lions sleep peacefully up to 20 hours in their den!' },
    { animal: 'Sweet Bird', home: 'Nest (घोंसला)', emoji: '🐦', homeEmoji: '🪺', funFact: 'Birds build cozy nests using twigs, dry grass, and cotton.' },
    { animal: 'Cute Rabbit', home: 'Burrow (बिल)', emoji: '🐰', homeEmoji: '🕳️', funFact: 'Rabbits dig cool underground tunnels to hide safely.' },
    { animal: 'Strong Horse', home: 'Stable (अस्तबल)', emoji: '🐴', homeEmoji: '🛖', funFact: 'Horses can sleep both standing upright and lying down!' },
    { animal: 'Gentle Cow', home: 'Shed (गौशाला)', emoji: '🐄', homeEmoji: '🏠', funFact: 'Cows give us fresh healthy milk every morning.' },
    { animal: 'Loyal Dog', home: 'Kennel', emoji: '🐶', homeEmoji: '🐕', funFact: 'Dogs protect our homes and are our most faithful friends.' },
    { animal: 'Clever Spider', home: 'Web (जाला)', emoji: '🕷️', homeEmoji: '🕸️', funFact: 'Spiders spin shiny silky webs to catch tiny bugs.' },
    { animal: 'Honeybee', home: 'Beehive (छत्ता)', emoji: '🐝', homeEmoji: '🍯', funFact: 'Thousands of worker bees team up to make sweet golden honey.' },
  ];

  // 3. Animal Babies
  const animalBabies = [
    { parent: 'Dog', baby: 'Puppy', parentEmoji: '🐕', babyEmoji: '🐶' },
    { parent: 'Cat', baby: 'Kitten', parentEmoji: '🐈', babyEmoji: '🐱' },
    { parent: 'Cow', baby: 'Calf', parentEmoji: '🐄', babyEmoji: '🐮' },
    { parent: 'Lion', baby: 'Cub', parentEmoji: '🦁', babyEmoji: '🦁' },
    { parent: 'Hen', baby: 'Chick', parentEmoji: '🐔', babyEmoji: '🐥' },
    { parent: 'Duck', baby: 'Duckling', parentEmoji: '🦆', babyEmoji: '🐣' },
    { parent: 'Sheep', baby: 'Lamb', parentEmoji: '🐑', babyEmoji: '🐑' },
    { parent: 'Frog', baby: 'Tadpole', parentEmoji: '🐸', babyEmoji: '🐟' },
    { parent: 'Horse', baby: 'Foal', parentEmoji: '🐎', babyEmoji: '🐴' },
    { parent: 'Kangaroo', baby: 'Joey', parentEmoji: '🦘', babyEmoji: '🦘' },
  ];

  // 4. Air and Water
  const airWaterData = [
    {
      title: 'Air is All Around Us! (हवा)',
      emoji: '🌬️',
      desc: 'We cannot see air, but we can feel it when it blows gently on our face. Moving air is called WIND!',
      facts: [
        '🌸 Gentle and pleasant wind is called a Breeze.',
        '⚡ Fast, strong and stormy wind is called a Gale or Storm.',
        '🎈 Air takes up space and fills balloons, footballs, and car tyres.',
      ],
      color: '#0EA5E9',
    },
    {
      title: 'Water is Pure Magic! (पानी)',
      emoji: '💧',
      desc: 'All living creatures, green plants and birds need clean water to stay alive and healthy!',
      facts: [
        '🌧️ Natural Sources: Rain, sweet rivers, ponds, and cool mountain lakes.',
        '🥛 Daily Uses: Drinking, cooking yummy food, bathing, and watering gardens.',
        '🚰 Eco Habit: Never keep taps running while brushing! Save every precious drop!',
      ],
      color: '#14B8A6',
    },
  ];

  // 5. Seasons & Clothing
  const seasonsData = [
    {
      season: 'Summer Season (गर्मी)',
      weather: 'Hot, bright and sunny days with sunshine.',
      clothes: 'Light, breezy cotton clothes that keep us cool and absorb sweat.',
      foods: 'Sweet watermelon, juicy mangoes, cool lemonade, and ice-cream!',
      emoji: '☀️',
      color: '#F59E0B',
    },
    {
      season: 'Winter Season (सर्दी)',
      weather: 'Cold, chilly mornings with misty breezes.',
      clothes: 'Warm woolen sweaters, cozy jackets, colourful caps, and mittens.',
      foods: 'Steaming vegetable soup, crunchy nuts, warm milk with halwa!',
      emoji: '❄️',
      color: '#0EA5E9',
    },
    {
      season: 'Monsoon Season (बरसात)',
      weather: 'Rainy days with grey clouds, lightning, and puddles.',
      clothes: 'Waterproof raincoats, sturdy gum boots, and bright umbrellas.',
      foods: 'Crispy warm pakoras, roasted bhutta (corn), and ginger soup.',
      emoji: '🌧️',
      color: '#8B5CF6',
    },
  ];

  // 6. Health & Safety Rules
  const safetyRules = [
    { rule: 'Brush Twice Every Day', emoji: '🪥', desc: 'Brush once in the morning and once before bedtime to keep tooth fairies happy!' },
    { rule: 'Wash Hands with Soap', emoji: '🧼', desc: 'Wash palms thoroughly before eating and right after returning from the playground.' },
    { rule: 'Safety Inside Home', emoji: '🏠', desc: 'Never touch electric switches with wet hands, and stay away from hot stoves or sharp scissors.' },
    { rule: 'Road Crossing Rules', emoji: '🚦', desc: 'Always walk on the footpath and hold an elder’s hand to cross at the Zebra Crossing.' },
    { rule: 'Traffic Light Secrets', emoji: '🚥', desc: '🔴 Red says STOP! 🟡 Yellow says WAIT! 🟢 Green says GO!' },
  ];

  // 7. Internal Organs of Human Body (Grade 2 Core Chapter)
  const internalOrgans = [
    {
      name: 'Brain (दिमाग / मस्तिष्क)',
      emoji: '🧠',
      location: 'Inside our hard protective skull on top of the head.',
      function: 'The Master Computer! Helps us think, remember, feel emotions, solve sums, and directs body parts to move.',
      funFact: 'Your brain never rests completely, even while you dream sweet dreams!',
      color: '#EC4899',
    },
    {
      name: 'Heart (हृदय / दिल)',
      emoji: '❤️',
      location: 'Located in the middle of our chest, slightly tilted to the left.',
      function: 'Pumps fresh, oxygen-rich red blood to every single finger, toe, and organ in our body non-stop!',
      funFact: 'A healthy heart beats about 72 to 80 times every single minute!',
      color: '#EF4444',
    },
    {
      name: 'Lungs (फेफड़े)',
      emoji: '🫁',
      location: 'Two soft, spongy pink balloons inside the ribcage.',
      function: 'Take in fresh oxygen when we breathe in (inhale) and push out stale carbon dioxide when we breathe out (exhale).',
      funFact: 'Taking deep breaths in fresh morning garden air keeps our lungs super happy!',
      color: '#0EA5E9',
    },
    {
      name: 'Stomach (आमाशय / पेट)',
      emoji: '🥣',
      location: 'A stretchy J-shaped muscular bag right below the chest.',
      function: 'Acts like a magical mixer-grinder! Churns and breaks down yummy food into tiny nutrients for energy.',
      funFact: 'Chewing food slowly and drinking water helps your stomach digest easily!',
      color: '#F59E0B',
    },
    {
      name: 'Bones & Skeleton (हड्डियाँ व कंकाल)',
      emoji: '🦴',
      location: 'All over our body beneath muscles.',
      function: '206 strong bones join together to form the Skeleton, giving our body perfect shape, strength and protection.',
      funFact: 'Drinking fresh milk gives calcium to build rock-hard bones!',
      color: '#8B5CF6',
    },
    {
      name: 'Muscles (मांसपेशियां)',
      emoji: '💪',
      location: 'Attached to bones all across the body.',
      function: 'More than 600 muscles stretch and contract to help us smile, blink, run, kick football, and wave hello!',
      funFact: 'It takes 17 muscles to smile, but 43 muscles to frown—so keep smiling!',
      color: '#10B981',
    },
  ];

  // 8. Rocks and Minerals (Grade 2 Core Chapter)
  const rocksMinerals = [
    {
      name: 'Marble (संगीमर्मर)',
      emoji: '🏛️',
      type: 'Smooth Hard Metamorphic Rock',
      use: 'White and polished stone used to build grand monuments like the Taj Mahal and temple floors.',
      color: '#64748B',
    },
    {
      name: 'Granite (ग्रेनाइट)',
      emoji: '🪨',
      type: 'Very Hard Igneous Rock',
      use: 'Tough and scratch-resistant rock used for durable kitchen countertops and building pillars.',
      color: '#475569',
    },
    {
      name: 'Chalk (खड़िया)',
      emoji: '🖍️',
      type: 'Soft White Sedimentary Rock',
      use: 'Soft and powdery limestone rock used by school teachers to write neatly on classroom blackboards.',
      color: '#0EA5E9',
    },
    {
      name: 'Coal (कोयला)',
      emoji: '🚂',
      type: 'Dark Black Fossil Mineral',
      use: 'Formed from ancient buried plants over millions of years; burned as fuel to produce electricity and heat.',
      color: '#334155',
    },
    {
      name: 'Diamond (हीरा)',
      emoji: '💎',
      type: 'Hardest Natural Mineral on Earth',
      use: 'Sparkling precious gemstone used in royal jewelry and sharp industrial glass-cutters.',
      color: '#06B6D4',
    },
    {
      name: 'Slate (स्लेट)',
      emoji: '🖤',
      type: 'Smooth Flat Layered Rock',
      use: 'Splits easily into thin sheets; used for children’s writing slates and village house roofing.',
      color: '#71717A',
    },
  ];

    const currentTopicConfig = topics.find((t) => t.id === selectedTopic);
  const currentTopicIndex = topics.findIndex((t) => t.id === selectedTopic);

  // ==============================================================
  // PAGE 1: MAIN HEADINGS OVERVIEW PAGE (when no topic is selected)
  // ==============================================================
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
          title={"Nature & Living World"}
          subtitle={"Plants, Animals, Seasons & Good Habits!"}
          levelLabel="CLASS 2"
          onBack={handleBack}
          rightActions={<SubjectHeaderDoneButton classKey="class2" subjectKey="science" subjectName="Class 2 Science" />}
          stats={[
            { icon: '', label: '🔬 Experiments' },
            { icon: '', label: '🌍 Discovery' },
            { icon: '⭐', label: 'Class 2' },
          ]}
        />

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          <SubjectProgressBanner classKey="class2" subjectKey="science" subjectName="Science" />

          {/* Section Heading Banner */}
          <View style={styles.menuIntroBanner}>
            <Text style={styles.menuIntroEmoji}>🔬✨</Text>
            <View style={styles.menuIntroTextWrap}>
              <Text style={styles.menuIntroTitle}>Science Learning Chapters</Text>
              <Text style={styles.menuIntroSubtitle}>
                Tap any heading below to open its dedicated learning page:
              </Text>
            </View>
          </View>

          {/* 6 Main Headings Cards */}
          <View style={styles.headingsCardList}>
            {topics.map((t, index) => {
              const isLocked = isTopicLocked(index, t.id);
              const isCompleted = completedTopics.includes(String(t.id));
              const chipColor = t.gradient ? t.gradient[0] : (t.color || '#0284C7');
              return (
                <TouchableOpacity
                  key={t.id}
                  activeOpacity={0.88}
                  onPress={() => {
                    if (isLocked) {
                      const prevTopic = index > 0 ? topics[index - 1] : null;
                      classProgressService.showLockedTopicAlert(
                        t.name,
                        prevTopic?.name || 'Previous Topic'
                      );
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
                        {t.name} ({t.hindiName})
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
  // PAGE 2: DEDICATED TOPIC DETAIL PAGE (when a topic is open)
  // ==============================================================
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
          title={`${currentTopicConfig?.name} (${currentTopicConfig?.hindiName})`}
          subtitle={currentTopicConfig?.description}
          levelLabel="CLASS 2"
          onBack={() => {
              Vibration.vibrate(10);
              setSelectedTopic(null);
            }}
          rightActions={<SubjectHeaderDoneButton classKey="class2" subjectKey="science" subjectName="Class 2 Science" />}
          stats={[
            { icon: '', label: '🔬 Experiments' },
            { icon: '', label: '🌍 Discovery' },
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
          <Icon name="arrow-back" size={15} color="#0284C7" />
          <Text style={styles.breadcrumbBackPillText}>All Headings</Text>
        </TouchableOpacity>
        <Text style={styles.breadcrumbTopicInfo}>
          Heading {currentTopicIndex + 1} of {topics.length}: {currentTopicConfig?.name}
        </Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Content Body */}
        <Animated.View style={[styles.contentCard, { opacity: fadeAnim }]}>
          {/* 1. PLANT TYPES */}
          {selectedTopic === 'plant_types' && (
            <View>
              <View style={[styles.sectionHeader, { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' }]}>
                <Text style={[styles.sectionTitle, { color: '#065F46' }]}>🌿 Types of Plants Around Us</Text>
                <Text style={styles.sectionDesc}>
                  Plants come in all shapes and sizes: some are giant trees, while others are small and bushy!
                </Text>
              </View>

              {plantTypes.map((p, idx) => (
                <View key={idx} style={[styles.itemCard, { borderLeftColor: p.color }]}>
                  <View style={styles.itemHeaderRow}>
                    <View style={[styles.itemEmojiWrap, { backgroundColor: `${p.color}15` }]}>
                      <Text style={styles.itemEmoji}>{p.emoji}</Text>
                    </View>
                    <View style={styles.itemTextWrap}>
                      <Text style={styles.itemTitle}>{p.type}</Text>
                      <Text style={styles.itemSubtitle}>Examples: {p.examples}</Text>
                    </View>
                  </View>
                  <Text style={styles.itemDesc}>{p.desc}</Text>
                </View>
              ))}
            </View>
          )}

          {/* 2. ANIMAL HOMES */}
          {selectedTopic === 'animal_homes' && (
            <View>
              <View style={[styles.sectionHeader, { backgroundColor: '#FFFBEB', borderColor: '#FDE68A' }]}>
                <Text style={[styles.sectionTitle, { color: '#92400E' }]}>🏡 Where Animals Live (Animal Shelters)</Text>
                <Text style={styles.sectionDesc}>
                  Just like us, animals need homes to protect themselves from rain, cold, heat, and enemies!
                </Text>
              </View>

              {animalHomes.map((a, idx) => (
                <View key={idx} style={[styles.itemCard, { borderLeftColor: '#F59E0B' }]}>
                  <View style={styles.itemHeaderRow}>
                    <View style={[styles.itemEmojiWrap, { backgroundColor: '#FEF3C7' }]}>
                      <Text style={styles.itemEmoji}>{a.emoji}</Text>
                    </View>
                    <View style={styles.itemTextWrap}>
                      <Text style={styles.itemTitle}>{a.animal} lives in a {a.home} {a.homeEmoji}</Text>
                      <Text style={styles.itemSubtitle}>Shelter Fact: {a.funFact}</Text>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* 3. ANIMALS AND THEIR BABIES */}
          {selectedTopic === 'animal_babies' && (
            <View>
              <View style={[styles.sectionHeader, { backgroundColor: '#FDF2F8', borderColor: '#FBCFE8' }]}>
                <Text style={[styles.sectionTitle, { color: '#9D174D' }]}>🐾 Animals & Their Cute Little Babies</Text>
                <Text style={styles.sectionDesc}>
                  Tap any animal pair to hear what mommy animal calls her little baby!
                </Text>
              </View>

              <View style={styles.gridContainer}>
                {animalBabies.map((b, idx) => (
                  <TouchableOpacity
                    key={idx}
                    activeOpacity={0.8}
                    onPress={() => {
                      Vibration.vibrate(8);
                    }}
                    style={styles.gridCard}
                  >
                    <View style={styles.babyPairRow}>
                      <Text style={styles.parentEmoji}>{b.parentEmoji}</Text>
                      <Text style={styles.heartArrow}>➡️</Text>
                      <Text style={styles.babyEmoji}>{b.babyEmoji}</Text>
                    </View>
                    <Text style={styles.babyCardTitle}>{b.parent} & {b.baby}</Text>
                    <Text style={styles.babyCardSub}>Baby: {b.baby}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {/* 4. AIR AND WATER */}
          {selectedTopic === 'air_water' && (
            <View>
              <View style={[styles.sectionHeader, { backgroundColor: '#F0F9FF', borderColor: '#BAE6FD' }]}>
                <Text style={[styles.sectionTitle, { color: '#0369A1' }]}>🌬️ Air & Water: Our Life Savers 💧</Text>
                <Text style={styles.sectionDesc}>
                  Air and water are precious natural gifts. Every living creature needs them to breathe and live!
                </Text>
              </View>

              {airWaterData.map((w, idx) => (
                <View key={idx} style={[styles.itemCard, { borderLeftColor: '#0EA5E9' }]}>
                  <View style={styles.itemHeaderRow}>
                    <View style={[styles.itemEmojiWrap, { backgroundColor: '#E0F2FE' }]}>
                      <Text style={styles.itemEmoji}>{w.emoji}</Text>
                    </View>
                    <View style={styles.itemTextWrap}>
                      <Text style={styles.itemTitle}>{w.title}</Text>
                      <Text style={styles.itemDesc}>{w.desc}</Text>
                    </View>
                  </View>
                  <View style={styles.bulletBox}>
                    {w.facts.map((f, fIdx) => (
                      <Text key={fIdx} style={styles.bulletText}>{f}</Text>
                    ))}
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* 5. SEASONS AND CLOTHES */}
          {selectedTopic === 'seasons_clothes' && (
            <View>
              <View style={[styles.sectionHeader, { backgroundColor: '#FAF5FF', borderColor: '#E9D5FF' }]}>
                <Text style={[styles.sectionTitle, { color: '#6B21A8' }]}>🌦️ Seasons & What Clothes We Wear</Text>
                <Text style={styles.sectionDesc}>
                  We wear different types of clothes to stay comfortable in different weather seasons!
                </Text>
              </View>

              {seasonsData.map((s, idx) => (
                <View key={idx} style={[styles.itemCard, { borderLeftColor: s.color }]}>
                  <View style={styles.itemHeaderRow}>
                    <View style={[styles.itemEmojiWrap, { backgroundColor: `${s.color}15` }]}>
                      <Text style={styles.itemEmoji}>{s.emoji}</Text>
                    </View>
                    <View style={styles.itemTextWrap}>
                      <Text style={styles.itemTitle}>{s.season}</Text>
                      <Text style={styles.itemSubtitle}>Months: {s.months}</Text>
                    </View>
                  </View>
                  <Text style={styles.itemDesc}>{s.desc}</Text>
                  <View style={[styles.tagRow, { backgroundColor: `${s.color}10`, padding: 8, borderRadius: 10, marginTop: 6 }]}>
                    <Text style={[styles.tagLabel, { color: s.color }]}>👕 Clothes: {s.clothes}</Text>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* 6. HEALTH, HYGIENE & SAFETY */}
          {selectedTopic === 'healthy_safety' && (
            <View>
              <View style={[styles.sectionHeader, { backgroundColor: '#F0FDFA', borderColor: '#99F6E4' }]}>
                <Text style={[styles.sectionTitle, { color: '#0F766E' }]}>🧼 Healthy Habits & Safety First!</Text>
                <Text style={styles.sectionDesc}>
                  Follow these gold safety rules at home, school, and playground to stay strong and healthy!
                </Text>
              </View>

              {safetyRules.map((r, idx) => (
                <View key={idx} style={styles.safetyCard}>
                  <Text style={styles.safetyEmoji}>{r.emoji}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.safetyTitle}>{r.rule}</Text>
                    <Text style={styles.safetyDesc}>{r.desc}</Text>
                  </View>
                </View>
              ))}
            </View>
          )}
        </Animated.View>

        {selectedTopic && (
          <TopicUnlockBar
            classKey="class2"
            subjectKey="science"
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
    color: '#FFF',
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
  topicSelectorWrapper: {
    marginTop: 14,
    marginBottom: 10,
  },
  topicsScroll: {
    paddingHorizontal: 16,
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
    elevation: 1,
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
    fontSize: moderateScale(13),
    color: '#475569',
    fontWeight: '700',
  },
  chipTextActive: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  contentCard: {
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
  sectionHeader: {
    padding: 12,
    borderRadius: 16,
    marginBottom: 14,
    borderWidth: 1,
  },
  sectionTitle: {
    fontSize: moderateScale(16.5),
    fontWeight: '800',
    marginBottom: 4,
  },
  sectionDesc: {
    fontSize: moderateScale(12),
    color: '#475569',
    lineHeight: 18,
  },
  itemCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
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
  itemHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  itemEmojiWrap: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  itemEmoji: {
    fontSize: 20,
  },
  itemName: {
    fontSize: moderateScale(15),
    fontWeight: '800',
    color: '#1E293B',
    flex: 1,
  },
  itemDesc: {
    fontSize: moderateScale(12.5),
    color: '#475569',
    lineHeight: 18,
    marginBottom: 8,
  },
  examplePill: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    borderRadius: 10,
  },
  exampleLabel: {
    fontSize: moderateScale(11.5),
    fontWeight: '800',
  },
  exampleText: {
    fontSize: moderateScale(11.5),
    color: '#334155',
    flex: 1,
    fontWeight: '600',
  },
  animalHomeCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
  },
  animalHomeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  homeBadge: {
    fontSize: moderateScale(12),
    color: '#D97706',
    fontWeight: '700',
    marginTop: 2,
  },
  funFactBox: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  funFactText: {
    fontSize: moderateScale(12),
    color: '#059669',
    fontWeight: '600',
  },
  pairsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'space-between',
  },
  pairCard: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FDF2F8',
    borderRadius: 14,
    padding: 10,
    borderWidth: 1,
    borderColor: '#FBCFE8',
  },
  parentCol: {
    alignItems: 'center',
    flex: 1,
  },
  babyCol: {
    alignItems: 'center',
    flex: 1,
  },
  pairEmoji: {
    fontSize: 22,
    marginBottom: 2,
  },
  parentName: {
    fontSize: moderateScale(11),
    color: '#475569',
    fontWeight: '700',
  },
  babyName: {
    fontSize: moderateScale(11.5),
    color: '#BE185D',
    fontWeight: '800',
  },
  airWaterCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    elevation: 1,
  },
  factsList: {
    backgroundColor: '#F8FAFC',
    padding: 10,
    borderRadius: 12,
    gap: 5,
    marginTop: 4,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  factBullet: {
    fontSize: moderateScale(12),
    color: '#334155',
    lineHeight: 18,
  },
  seasonCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    elevation: 1,
  },
  seasonDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  seasonBadge: {
    fontSize: moderateScale(11),
    fontWeight: '800',
    color: '#64748B',
    width: 75,
  },
  seasonDetailText: {
    fontSize: moderateScale(12),
    color: '#1E293B',
    flex: 1,
  },
  safetyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  safetyEmoji: {
    fontSize: 26,
    marginRight: 10,
  },
  safetyTitle: {
    fontSize: moderateScale(13.5),
    fontWeight: '800',
    color: '#0F766E',
    marginBottom: 2,
  },
  safetyDesc: {
    fontSize: moderateScale(12),
    color: '#475569',
    lineHeight: 17,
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

export default Class2ScienceScreen;