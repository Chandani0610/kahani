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


const Class3ScienceScreen = ({ navigation, route }) => {
  const { statusBarHeight, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const [selectedTopic, setSelectedTopic] = useState(route?.params?.topicId || null);
  const [completedTopics, setCompletedTopics] = useState([]);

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
    classProgressService.getCompletedTopics('class3', 'science').then((topics) => {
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
    { id: 'animal_habits', name: 'Animal Food Habits', icon: 'pets', emoji: '🐮', color: '#10B981' },
    { id: 'birds_nests', name: 'Birds Nests & Eggs', icon: 'egg', emoji: '🪺', color: '#F59E0B' },
    { id: 'living_nonliving', name: 'Living & Non-Living', icon: 'filter-vintage', emoji: '🪨', color: '#059669' },
    { id: 'parts_of_leaf', name: 'Roots & Leaves', icon: 'eco', emoji: '🍃', color: '#14B8A6' },
    { id: 'birds_beaks', name: 'Birds & Beaks', icon: 'flutter-dash', emoji: '🦅', color: '#D97706' },
    { id: 'insects_world', name: 'Insects & Bugs', icon: 'pest-control', emoji: '🪲', color: '#EF4444' },
    { id: 'soil_weathering', name: 'Soil & Rocks', icon: 'landscape', emoji: '⛰️', color: '#B45309' },
    { id: 'water_states', name: 'Water Cycle', icon: 'water-drop', emoji: '💧', color: '#0EA5E9' },
    { id: 'sun_earth_moon', name: 'Sun, Earth & Moon', icon: 'brightness-6', emoji: '☀️', color: '#8B5CF6' },
    { id: 'sense_internal_organs', name: 'Our Body Organs', icon: 'psychology', emoji: '🧠', color: '#EC4899' },
  ];


  // 9. Animal Eating Habits (Class 3 Core Science)
  const animalHabitsData = [
    {
      category: 'Herbivores (शाकाहारी जन्तु)',
      definition: 'Plant-eating animals. They have sharp front cutting teeth (incisors) and broad, flat back chewing teeth (molars).',
      examples: 'Cow, Buffalo, Goat, Horse, Deer, Elephant, Giraffe',
      emoji: '🐄',
      color: '#10B981',
      fact: 'Cows and buffaloes swallow food first, then bring it back to their mouth to chew calmly. This is called "Chewing the cud" (जुगाली करना)!'
    },
    {
      category: 'Carnivores (मांसाहारी जन्तु)',
      definition: 'Flesh-eating animals. They have long, sharp, curved canine teeth to tear meat, and powerful jaw muscles.',
      examples: 'Lion, Tiger, Leopard, Wolf, Crocodile, Snake',
      emoji: '🐅',
      color: '#EF4444',
      fact: 'Tigers have night vision 6 times sharper than humans for hunting in the dark!'
    },
    {
      category: 'Omnivores (सर्वाहारी जन्तु)',
      definition: 'Animals that eat BOTH plants and other animals flesh.',
      examples: 'Bear, Crow, Human being, Dog, Sparrow, Cockroach',
      emoji: '🐻',
      color: '#F59E0B',
      fact: 'Bears love sweet wild berries, honey combs as well as fresh river fish!'
    },
    {
      category: 'Gnawing Animals (कुतरने वाले जीव)',
      definition: 'Have very sharp front teeth called incisors that grow continuously throughout their life.',
      examples: 'Rabbit, Squirrel, Rat, Beaver',
      emoji: '🐿️',
      color: '#8B5CF6',
      fact: 'If squirrels don’t gnaw on nuts and wood, their front teeth would grow too long!'
    },
    {
      category: 'Swallowing Whole (निगलने वाले जन्तु)',
      definition: 'Animals that do not chew their food at all; they swallow their prey whole.',
      examples: 'Snake (Python, Cobra), Frog, Lizard',
      emoji: '🐍',
      color: '#06B6D4',
      fact: 'A snake can open its flexible elastic mouth wide enough to swallow an egg much larger than its head!'
    },
    {
      category: 'Scavengers & Cleaners (सफाईकर्मी)',
      definition: 'Feed on the flesh of already dead animals, keeping nature and forests clean and disease-free!',
      examples: 'Vulture (गिद्ध), Hyena (लकड़बग्घा), Jackal',
      emoji: '🦅',
      color: '#D97706',
      fact: 'Vultures have super-strong stomach acids that destroy deadly bacteria easily!'
    },
  ];

  // 10. Birds Nests & Caring for Young (Class 3 Core Science)
  const birdsNestsData = [
    {
      bird: 'Weaver Bird (बया पक्षी)',
      nest: 'Hanging Bottle Nest',
      desc: 'The male weaver bird weaves dry grass into an upside-down flask nest hanging from tree branches with a safe tunnel opening at the bottom!',
      emoji: '🪺',
      color: '#F59E0B'
    },
    {
      bird: 'Tailor Bird (दर्जी चिड़िया)',
      nest: 'Stitched Leaf Cradle',
      desc: 'Uses its sharp beak like a sewing needle and threads plant fiber or cotton thread to stitch two large green leaves together into a cozy pouch!',
      emoji: '🪡',
      color: '#10B981'
    },
    {
      bird: 'Woodpecker (कठफोड़वा)',
      nest: 'Tree Trunk Hole',
      desc: 'Drills deep into the hard wooden trunk of a tall tree using its chisel-shaped beak to make a hollow nesting home.',
      emoji: '🪵',
      color: '#B45309'
    },
    {
      bird: 'Penguin (पेंगुइन)',
      nest: 'Pebble Nest on Ice',
      desc: 'Since no twigs or leaves exist in freezing Antarctica, penguins collect smooth pebbles and stones to keep their eggs off the cold ice.',
      emoji: '🐧',
      color: '#0284C7'
    },
    {
      bird: 'The Clever Cuckoo (कोयल)',
      nest: 'Lays Eggs in Crow’s Nest!',
      desc: 'The cuckoo never builds her own nest! She smartly lays her eggs in a mother crow’s nest, and the unsuspecting crow raises the cuckoo chicks!',
      emoji: '🐦',
      color: '#6366F1'
    },
  ];

  // 1. Living vs Non-Living
  const livingTraits = [
    { trait: 'They Breathe Air (साँस लेते हैं)', living: 'Humans breathe via lungs, fish via gills, green leaves via stomata.', nonliving: 'Chairs, rocks, toys and cars do not breathe at all!', emoji: '🌬️' },
    { trait: 'They Need Food & Water (भोजन और पानी)', living: 'Animals eat yummy food; plants make their own sweet glucose using sunlight.', nonliving: 'Pencils and school bags never feel hungry or thirsty!', emoji: '🍎' },
    { trait: 'They Grow & Change (बढ़ते हैं)', living: 'A tiny seed sprouts into a giant banyan tree; a kitten becomes a big cat.', nonliving: 'Your wooden study table never grows taller on its own.', emoji: '🌱' },
    { trait: 'They Move on Their Own (चलते-फिरते हैं)', living: 'Puppies run, birds fly high, and sunflower turns towards the morning sun.', nonliving: 'A football only rolls when kicked by a player.', emoji: '🏃' },
    { trait: 'They Have Cute Babies (संतान उत्पन्न करना)', living: 'Dogs have puppies, birds lay eggs in nests, plants grow seeds.', nonliving: 'A storybook cannot make more tiny baby books!', emoji: '👶' },
    { trait: 'They Feel & React (महसूस करते हैं)', living: 'You smile when tickled; touch-me-not plant gently closes its leaves.', nonliving: 'A rock feels zero pain when dropped on the floor.', emoji: '✋' },
  ];

  // 2. Roots & Leaves
  const leafData = [
    { title: 'Tap Root System (मूसला जड़)', desc: 'One thick, strong main root growing deep down with tiny root hairs. Seen in Carrots, Radish, and Mustard plants.', emoji: '🥕', color: '#F97316' },
    { title: 'Fibrous Root System (झकड़ा जड़)', desc: 'A bushy bunch of thin, equal-sized roots growing together from the base. Seen in Wheat, Rice, and Garden grass.', emoji: '🌾', color: '#EAB308' },
    { title: 'Leaf Blade / Lamina (पत्ती का फलक)', desc: 'The broad, flat, green surface of the leaf that traps warm sunlight to make yummy plant food!', emoji: '🍃', color: '#10B981' },
    { title: 'Veins (पत्तियों की नसें)', desc: 'Tiny green pipeline tubes spreading across the leaf that transport water and minerals to every cell.', emoji: '🌿', color: '#059669' },
    { title: 'Stomata (पत्तियों की छोटी नाक)', desc: 'Microscopic tiny holes on the underside of leaves through which the plant breathes fresh air in and out!', emoji: '🔬', color: '#0EA5E9' },
    { title: 'Chlorophyll (हरा जादू)', desc: 'The natural green pigment that captures sunlight energy to prepare food during Photosynthesis!', emoji: '☀️', color: '#84CC16' },
  ];

  // 3. Birds, Beaks & Feet
  const birdAdaptations = [
    { type: 'Hooked Beak (मुड़ा हुआ चोंच)', bird: 'Eagle, Vulture, Hawk', function: 'Sharp, curved and super-strong for tearing food easily.', emoji: '🦅', color: '#D97706' },
    { type: 'Curved Beak (तोते की चोंच)', bird: 'Parrot (तोता)', function: 'Strong and curved for cracking open hard nuts and scooping sweet guava pulp.', emoji: '🦜', color: '#10B981' },
    { type: 'Chisel Beak (कठफोड़वा की चोंच)', bird: 'Woodpecker (कठफोड़वा)', function: 'Long, heavy and pointed like a nail to drill holes in hard tree bark for bugs.', emoji: '🪵', color: '#B45309' },
    { type: 'Broad Flat Beak (बत्तख की चोंच)', bird: 'Duck (बत्तख)', function: 'Has tiny side strainers to filter mud and water while catching tiny river snacks.', emoji: '🦆', color: '#0EA5E9' },
    { type: 'Perching Claws (टहनी पकड़ने वाले पंजे)', bird: 'Sparrow, Crow, Pigeon', function: 'Three toes in front and one behind to lock onto branches tightly even while sleeping!', emoji: '🐦', color: '#6366F1' },
    { type: 'Webbed Feet (तैरने वाले जालीदार पैर)', bird: 'Duck, Swan', function: 'Stretchy skin between toes acts like swimming paddles to glide smoothly on water!', emoji: '🦢', color: '#06B6D4' },
  ];

  // 4. Insects World
  const insectData = [
    { section: '3 Body Parts (तीन अंग)', desc: 'Head (eyes & antennae), Thorax (legs & wings attached), and Abdomen (digestion).', emoji: '🐜', color: '#EF4444' },
    { section: '6 Jointed Legs (छह पैर)', desc: 'Every true insect in nature has exactly 6 legs and a tough protective outer coat called an exoskeleton.', emoji: '🦗', color: '#F97316' },
    { section: 'Busy Honeybees (मधुमक्खी)', desc: 'Live in cooperative hives. Worker bees fly to thousands of flowers to gather sweet nectar and make golden honey!', emoji: '🐝', color: '#F59E0B' },
    { section: 'Helpful vs Naughty Bugs', desc: 'Ladybugs protect garden crops from pests, silkworms spin silk. But mosquitoes spread illnesses, so keep puddles clean!', emoji: '🐞', color: '#10B981' },
  ];

  // 5. Soil and Weathering
  const soilData = [
    { type: 'How Soil is Formed (मिट्टी कैसे बनती है)', desc: 'Huge rocks slowly break down over thousands of years by the action of sunshine, rain, wind, and roots (Weathering).', emoji: '⏳', color: '#B45309' },
    { type: 'Sandy Soil (रेतीली मिट्टी)', desc: 'Large, rough sand particles. Water drains right through it; found in warm deserts and sea beaches.', emoji: '🏜️', color: '#F59E0B' },
    { type: 'Clayey Soil (चिकनी मिट्टी)', desc: 'Very fine, tightly packed sticky soil. Holds lots of water; used to sculpt smooth clay pots and toys!', emoji: '🏺', color: '#D97706' },
    { type: 'Loamy Soil (उर्वर दोमट मिट्टी)', desc: 'The absolute best garden soil! Perfect balance of sand, clay, and dark humus (leaf compost).', emoji: '🌻', color: '#10B981' },
    { type: 'Earthworm: Farmer’s Best Pal', desc: 'Earthworms tunnel through soil, making it loose, airy, and super fertile for plant roots to breathe!', emoji: '🪱', color: '#EC4899' },
  ];

  // 6. Water States & Cycle
  const waterCycleSteps = [
    { step: '1. Evaporation (भाप बनना)', desc: 'The warm Sun heats up puddles, lakes, and oceans, turning liquid water into invisible vapor rising high!', emoji: '☀️', color: '#F59E0B' },
    { step: '2. Condensation (बादल बनना)', desc: 'High up in the cool sky, floating water vapor cools down and clusters into fluffy water clouds!', emoji: '☁️', color: '#0EA5E9' },
    { step: '3. Precipitation (बारिश की बूँदें)', desc: 'When cloud droplets become too heavy to float, they shower down as pitter-patter rain, hail, or soft snow!', emoji: '🌧️', color: '#6366F1' },
    { step: '4. Collection (पानी का जमाव)', desc: 'Rainwater flows into joyful rivers and oceans, ready for the endless magical water cycle to start again!', emoji: '🌊', color: '#06B6D4' },
  ];

  // 7. Sun, Earth & Moon
  const astronomyData = [
    { title: 'Earth’s Rotation: Day & Night', desc: 'Earth spins on its tilted axis like a spinning top once every 24 hours. The side facing the Sun has bright Day; the opposite side has starry Night!', emoji: '🌍', color: '#0EA5E9' },
    { title: 'Earth’s Revolution: 4 Seasons', desc: 'Earth journeys around the Sun in a large oval path taking 365 days (1 whole year), creating Summer, Monsoon, Autumn & Winter!', emoji: '🗓️', color: '#F59E0B' },
    { title: 'The Moon (चाँद मामा)', desc: 'Earth’s natural space buddy! It has no air or lakes of its own, but shines brightly by reflecting sunlight.', emoji: '🌙', color: '#8B5CF6' },
    { title: 'Phases of the Moon (चाँद के रूप)', desc: 'From invisible New Moon (अमावस्या) to cute crescent smile, half moon, and radiant Full Moon (पूर्णिमा)!', emoji: '🌕', color: '#FCD34D' },
  ];

  // 8. Senses & Internal Organs
  const organData = [
    { organ: 'The Brain (दिमाग)', role: 'The Master Super-Computer', desc: 'Safely protected inside the skull; controls your memory, bright ideas, laughter, and body movements.', emoji: '🧠', color: '#EC4899' },
    { organ: 'The Heart (दिल)', role: 'Non-stop Blood Engine', desc: 'Fist-sized muscular hero in your chest that pumps fresh blood and oxygen 24/7 without ever taking a break!', emoji: '❤️', color: '#EF4444' },
    { organ: 'The Lungs (फेफड़े)', role: 'Two Breathing Balloons', desc: 'Two spongy lungs in the chest expand when you breathe in fresh oxygen and gently squeeze out waste air.', emoji: '🫁', color: '#10B981' },
    { organ: 'The Stomach (पेट)', role: 'The Food Mixer Pouch', desc: 'A stretchy pouch that churns and breaks down yummy meals with digestive juices into body-building energy!', emoji: '🫄', color: '#F59E0B' },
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
          title={"Science Wonder Lab 🔬"}
          subtitle={"Living World, Birds, Water Cycle & Body Organs!"}
          levelLabel="CLASS 3"
          onBack={handleBack}
          rightActions={<SubjectHeaderDoneButton classKey="class3" subjectKey="science" subjectName="Class 3 Science" />}
          stats={[
            { icon: '', label: '🔬 Experiments' },
            { icon: '', label: '🌍 Discovery' },
            { icon: '⭐', label: 'Class 3' },
          ]}
        />

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.scrollContent, { paddingBottom: 40 }]}>
          <SubjectProgressBanner classKey="class3" subjectKey="science" subjectName="Science" />

          <View style={styles.menuIntroBanner}>
            <Text style={styles.menuIntroEmoji}>🔬✨</Text>
            <View style={styles.menuIntroTextWrap}>
              <Text style={styles.menuIntroTitle}>Science Learning Chapters</Text>
              <Text style={styles.menuIntroSubtitle}>Tap any heading below to open its dedicated learning page:</Text>
            </View>
          </View>

          <View style={styles.headingsCardList}>
            {topics.map((topic, index) => {
              const isLocked = isTopicLocked(index, topic.id);
              const isCompleted = completedTopics.includes(String(topic.id));
              const chipColor = topic.color || (topic.gradient ? topic.gradient[0] : '#7C3AED');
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
            keyword="Science"
            subtitle="with Joy!"
            rightEmoji="🔬"
            style={{ marginTop: 16, marginBottom: 8 }}
          />
        </ScrollView>
      </View>
    );
  }

  // PAGE 2: DEDICATED SCIENCE TOPIC DETAIL PAGE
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
          title={"Science Wonder Lab 🔬"}
          subtitle={"Living World, Birds, Water Cycle & Body Organs!"}
          levelLabel="CLASS 3"
          onBack={handleBack}
          rightActions={<SubjectHeaderDoneButton classKey="class3" subjectKey="science" subjectName="Class 3 Science" />}
          stats={[
            { icon: '', label: '🔬 Experiments' },
            { icon: '', label: '🌍 Discovery' },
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
          <Icon name="arrow-back" size={15} color="#7C3AED" />
          <Text style={[styles.breadcrumbBackPillText, { color: '#7C3AED' }]}>All Headings</Text>
        </TouchableOpacity>
        <Text style={styles.breadcrumbTopicInfo}>
          Heading {currentTopicIndex + 1} of {topics.length}: {currentTopic?.name}
        </Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <SubjectProgressBanner classKey="class3" subjectKey="science" subjectName="Science" />
        {/* Horizontal Topics Carousel */}
        <View style={styles.topicSelectorWrapper}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.topicsScroll}>
            {topics.map((t, index) => {
              const isSelected = selectedTopic === t.id;
              const isLocked = isTopicLocked(index, t.id);
              const isCompleted = completedTopics.includes(String(t.id));
              const chipColor = t.gradient ? t.gradient[0] : (t.color || '#0284C7');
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
                  }}
                  style={[
                    styles.topicChip,
                    isSelected && { backgroundColor: chipColor, borderColor: chipColor },
                    isLocked && { opacity: 0.62, borderColor: '#CBD5E1' }
                  ]}
                >
                  <Text style={styles.chipEmoji}>{isLocked ? '🔒' : t.emoji}</Text>
                  <Text style={[styles.chipText, isSelected && styles.chipTextActive, isLocked && { color: '#64748B' }]}>
                    {t.name} {isCompleted ? '✅' : (isLocked ? '🔒' : '')}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Content Body */}
        <Animated.View style={[styles.contentCard, { opacity: fadeAnim }]}>
          {/* 9. ANIMAL EATING HABITS */}
          {selectedTopic === 'animal_habits' && (
            <View>
              <View style={[styles.sectionHeader, { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' }]}>
                <Text style={[styles.sectionTitle, { color: '#065F46' }]}>🐮 Animal Food Habits & Classification</Text>
                <Text style={styles.sectionDesc}>
                  Animals eat different food depending on the shape of their teeth, jaws, and nature!
                </Text>
              </View>

              {animalHabitsData.map((item, idx) => (
                <View key={idx} style={[styles.itemCard, { borderLeftColor: item.color }]}>
                  <View style={styles.itemHeaderRow}>
                    <Text style={styles.itemEmoji}>{item.emoji}</Text>
                    <Text style={[styles.itemName, { color: item.color }]}>{item.category}</Text>
                  </View>
                  <Text style={styles.itemDesc}>{item.definition}</Text>
                  <View style={{ backgroundColor: '#F8FAFC', padding: 8, borderRadius: 8, marginVertical: 6 }}>
                    <Text style={{ fontSize: moderateScale(12), color: '#334155', fontWeight: '700' }}>
                      🐾 Examples: {item.examples}
                    </Text>
                  </View>
                  <Text style={{ fontSize: moderateScale(11), color: '#64748B', fontStyle: 'italic' }}>
                    💡 Fun Fact: {item.fact}
                  </Text>
                </View>
              ))}
            </View>
          )}

          {/* 10. BIRDS NESTS & EGGS */}
          {selectedTopic === 'birds_nests' && (
            <View>
              <View style={[styles.sectionHeader, { backgroundColor: '#FFFBEB', borderColor: '#FDE68A' }]}>
                <Text style={[styles.sectionTitle, { color: '#92400E' }]}>🪺 Birds Nests & Caring for the Young</Text>
                <Text style={styles.sectionDesc}>
                  Birds build master architecture nests to lay delicate eggs and protect baby chicks!
                </Text>
              </View>

              {birdsNestsData.map((item, idx) => (
                <View key={idx} style={[styles.itemCard, { borderLeftColor: item.color }]}>
                  <View style={styles.itemHeaderRow}>
                    <Text style={styles.itemEmoji}>{item.emoji}</Text>
                    <View>
                      <Text style={[styles.itemName, { color: item.color }]}>{item.bird}</Text>
                      <Text style={{ fontSize: moderateScale(12), color: '#64748B', fontWeight: '600' }}>Nest Type: {item.nest}</Text>
                    </View>
                  </View>
                  <Text style={[styles.itemDesc, { marginTop: 6 }]}>{item.desc}</Text>
                </View>
              ))}
            </View>
          )}

          {/* 1. LIVING VS NON-LIVING */}
          {selectedTopic === 'living_nonliving' && (
            <View>
              <View style={[styles.sectionHeader, { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' }]}>
                <Text style={[styles.sectionTitle, { color: '#065F46' }]}>🪨 Living vs Non-Living Things</Text>
                <Text style={styles.sectionDesc}>
                  Living things possess the gift of breath, growth and feelings. Non-living things cannot grow or feel!
                </Text>
              </View>

              {livingTraits.map((item, idx) => (
                <View key={idx} style={[styles.itemCard, { borderLeftColor: '#10B981' }]}>
                  <View style={styles.itemHeaderRow}>
                    <Text style={styles.itemEmoji}>{item.emoji}</Text>
                    <Text style={styles.itemName}>{item.trait}</Text>
                  </View>
                  <View style={styles.traitBoxGreen}>
                    <Text style={styles.livingText}>🟢 Living: {item.living}</Text>
                  </View>
                  <View style={styles.traitBoxGrey}>
                    <Text style={styles.nonLivingText}>⚪ Non-Living: {item.nonliving}</Text>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* 2. ROOTS & LEAVES */}
          {selectedTopic === 'parts_of_leaf' && (
            <View>
              <View style={[styles.sectionHeader, { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' }]}>
                <Text style={[styles.sectionTitle, { color: '#065F46' }]}>🍃 Root Systems & Leaf Anatomy</Text>
                <Text style={styles.sectionDesc}>
                  Roots drink underground water; green leaves act as nature’s cheerful kitchen!
                </Text>
              </View>

              {leafData.map((item, idx) => (
                <View key={idx} style={[styles.itemCard, { borderLeftColor: item.color }]}>
                  <View style={styles.itemHeaderRow}>
                    <Text style={styles.itemEmoji}>{item.emoji}</Text>
                    <Text style={styles.itemName}>{item.title}</Text>
                  </View>
                  <Text style={styles.itemDesc}>{item.desc}</Text>
                </View>
              ))}
            </View>
          )}

          {/* 3. BIRDS & BEAKS */}
          {selectedTopic === 'birds_beaks' && (
            <View>
              <View style={[styles.sectionHeader, { backgroundColor: '#FFFBEB', borderColor: '#FDE68A' }]}>
                <Text style={[styles.sectionTitle, { color: '#92400E' }]}>🦅 Birds, Beaks & Feet Adaptations</Text>
                <Text style={styles.sectionDesc}>
                  Birds don’t have teeth! Their beaks and claws are specially shaped for catching food.
                </Text>
              </View>

              {birdAdaptations.map((item, idx) => (
                <View key={idx} style={[styles.itemCard, { borderLeftColor: item.color }]}>
                  <View style={styles.itemHeaderRow}>
                    <Text style={styles.itemEmoji}>{item.emoji}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.itemName}>{item.type}</Text>
                      <Text style={[styles.birdExamples, { color: item.color }]}>Found in: {item.bird}</Text>
                    </View>
                  </View>
                  <Text style={styles.itemDesc}>🔍 Superpower: {item.function}</Text>
                </View>
              ))}
            </View>
          )}

          {/* 4. INSECTS */}
          {selectedTopic === 'insects_world' && (
            <View>
              <View style={[styles.sectionHeader, { backgroundColor: '#FEF2F2', borderColor: '#FECACA' }]}>
                <Text style={[styles.sectionTitle, { color: '#991B1B' }]}>🪲 The Fascinating World of Insects</Text>
                <Text style={styles.sectionDesc}>
                  Insects are the most numerous creatures on Earth, with 6 jointed legs and cool superpowers!
                </Text>
              </View>

              {insectData.map((item, idx) => (
                <View key={idx} style={[styles.itemCard, { borderLeftColor: item.color }]}>
                  <View style={styles.itemHeaderRow}>
                    <Text style={styles.itemEmoji}>{item.emoji}</Text>
                    <Text style={styles.itemName}>{item.section}</Text>
                  </View>
                  <Text style={styles.itemDesc}>{item.desc}</Text>
                </View>
              ))}
            </View>
          )}

          {/* 5. SOIL & ROCKS */}
          {selectedTopic === 'soil_weathering' && (
            <View>
              <View style={[styles.sectionHeader, { backgroundColor: '#FFFBEB', borderColor: '#FDE68A' }]}>
                <Text style={[styles.sectionTitle, { color: '#92400E' }]}>⛰️ Soil, Rocks & Earthworm Pals</Text>
                <Text style={styles.sectionDesc}>
                  Soil gives plants a strong foundation and nourishment to grow tall and strong!
                </Text>
              </View>

              {soilData.map((item, idx) => (
                <View key={idx} style={[styles.itemCard, { borderLeftColor: item.color }]}>
                  <View style={styles.itemHeaderRow}>
                    <Text style={styles.itemEmoji}>{item.emoji}</Text>
                    <Text style={styles.itemName}>{item.type}</Text>
                  </View>
                  <Text style={styles.itemDesc}>{item.desc}</Text>
                </View>
              ))}
            </View>
          )}

          {/* 6. WATER CYCLE */}
          {selectedTopic === 'water_states' && (
            <View>
              <View style={[styles.sectionHeader, { backgroundColor: '#F0F9FF', borderColor: '#BAE6FD' }]}>
                <Text style={[styles.sectionTitle, { color: '#0369A1' }]}>💧 The Endless Water Cycle</Text>
                <Text style={styles.sectionDesc}>
                  Water travels in an amazing sky-and-earth circle that never stops!
                </Text>
              </View>

              {waterCycleSteps.map((item, idx) => (
                <View key={idx} style={[styles.itemCard, { borderLeftColor: item.color }]}>
                  <View style={styles.itemHeaderRow}>
                    <Text style={styles.itemEmoji}>{item.emoji}</Text>
                    <Text style={styles.itemName}>{item.step}</Text>
                  </View>
                  <Text style={styles.itemDesc}>{item.desc}</Text>
                </View>
              ))}
            </View>
          )}

          {/* 7. SUN, EARTH & MOON */}
          {selectedTopic === 'sun_earth_moon' && (
            <View>
              <View style={[styles.sectionHeader, { backgroundColor: '#F5F3FF', borderColor: '#DDD6FE' }]}>
                <Text style={[styles.sectionTitle, { color: '#5B21B6' }]}>☀️ Sun, Earth & Moon Adventures</Text>
                <Text style={styles.sectionDesc}>
                  Day and night, shifting seasons, and glowing moon phases in space!
                </Text>
              </View>

              {astronomyData.map((item, idx) => (
                <View key={idx} style={[styles.itemCard, { borderLeftColor: item.color }]}>
                  <View style={styles.itemHeaderRow}>
                    <Text style={styles.itemEmoji}>{item.emoji}</Text>
                    <Text style={styles.itemName}>{item.title}</Text>
                  </View>
                  <Text style={styles.itemDesc}>{item.desc}</Text>
                </View>
              ))}
            </View>
          )}

          {/* 8. SENSES & ORGANS */}
          {selectedTopic === 'sense_internal_organs' && (
            <View>
              <View style={[styles.sectionHeader, { backgroundColor: '#FDF2F8', borderColor: '#FBCFE8' }]}>
                <Text style={[styles.sectionTitle, { color: '#9D174D' }]}>🧠 Our Amazing Internal Organs</Text>
                <Text style={styles.sectionDesc}>
                  Inside our body, powerful organs work together 24 hours a day like a dream team!
                </Text>
              </View>

              {organData.map((item, idx) => (
                <View key={idx} style={[styles.itemCard, { borderLeftColor: item.color }]}>
                  <View style={styles.itemHeaderRow}>
                    <Text style={styles.itemEmoji}>{item.emoji}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.itemName}>{item.organ}</Text>
                      <Text style={[styles.organRole, { color: item.color }]}>⭐ {item.role}</Text>
                    </View>
                  </View>
                  <Text style={styles.itemDesc}>{item.desc}</Text>
                </View>
              ))}
            </View>
          )}
        </Animated.View>
      
        {selectedTopic && (
          <TopicUnlockBar
            classKey="class3"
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
    marginBottom: 6,
  },
  itemEmoji: {
    fontSize: 22,
    marginRight: 8,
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
  },
  traitBoxGreen: {
    backgroundColor: '#ECFDF5',
    padding: 8,
    borderRadius: 8,
    marginBottom: 6,
  },
  livingText: {
    fontSize: moderateScale(12),
    color: '#065F46',
    fontWeight: '600',
    lineHeight: 17,
  },
  traitBoxGrey: {
    backgroundColor: '#F8FAFC',
    padding: 8,
    borderRadius: 8,
  },
  nonLivingText: {
    fontSize: moderateScale(12),
    color: '#64748B',
    fontWeight: '500',
    lineHeight: 17,
  },
  birdExamples: {
    fontSize: moderateScale(12),
    fontWeight: '700',
    marginTop: 2,
  },
  organRole: {
    fontSize: moderateScale(12),
    fontWeight: '700',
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

export default Class3ScienceScreen;