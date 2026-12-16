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


const SectionBannerHeader = ({ emoji, lessonTag, title, subtitle, gradientColors, highlightBadge }) => (
  <LinearGradient
    colors={gradientColors || ['#FF6B6B', '#EE5A24']}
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

const Class2SocialScreen = ({ navigation, route }) => {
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
    classProgressService.getCompletedTopics('class2', 'social').then((topics) => {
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
    { id: 'houses_shelters', name: 'Types of Houses', icon: 'home', emoji: '🏡', gradient: ['#FF6B6B', '#EE5A24'] },
    { id: 'neighborhood_places', name: 'Neighborhood', icon: 'storefront', emoji: '🏘️', gradient: ['#06B6D4', '#0284C7'] },
    { id: 'directions_compass', name: 'Directions', icon: 'explore', emoji: '🧭', gradient: ['#10B981', '#059669'] },
    { id: 'safety_traffic', name: 'Safety & Traffic', icon: 'traffic', emoji: '🚦', gradient: ['#FF9F43', '#D35400'] },
    { id: 'good_manners', name: 'Good Manners', icon: 'volunteer-activism', emoji: '🤝', gradient: ['#A29BFE', '#6C5CE7'] },
    { id: 'games_recreation', name: 'Games & Play', icon: 'sports-esports', emoji: '🎲', gradient: ['#F368E0', '#B53471'] },
    { id: 'transport', name: 'Transport', icon: 'directions-bus', emoji: '🚆', gradient: ['#0284C7', '#0369A1'] },
    { id: 'national_symbols', name: 'National Symbols', icon: 'flag', emoji: '🇮🇳', gradient: ['#F97316', '#C2410C'] },
  ];

  // 1. Types of Houses & Shelters (Grade 2)
  const houseTypes = [
    {
      name: 'Kutcha House (कच्चा घर)',
      emoji: '🛖',
      description: 'Made of mud, bamboo, dry straw, and leaves with a thatched roof. Mostly found in rural villages. Cool in summers but needs regular repairs.',
      funFact: 'Huts made of mud stay naturally cool during hot summer days!',
      color: '#E17055',
    },
    {
      name: 'Pucca House (पक्का घर)',
      emoji: '🏢',
      description: 'Built strongly using bricks, cement, sand, steel rods, and stones. Common in towns and cities. Strong, long-lasting, and withstands storms.',
      funFact: 'Flats, bungalows, and multi-storey buildings are all pucca houses!',
      color: '#0984E3',
    },
    {
      name: 'Caravan (पहियों पर घर)',
      emoji: '🚐',
      description: 'A portable mobile house built inside a van or towed by a vehicle. It has small beds, a kitchen, and can move anywhere.',
      funFact: 'Nomads, gypsies, and travelers use caravans to live while on the move!',
      color: '#00B894',
    },
    {
      name: 'Tent (तंबू)',
      emoji: '⛺',
      description: 'A temporary shelter made of strong canvas cloth or nylon supported by poles and ropes. Easy to fold and carry.',
      funFact: 'Soldiers, mountaineers, and campers set up tents during forest expeditions!',
      color: '#F39C12',
    },
    {
      name: 'Igloo (बर्फ का घर)',
      emoji: '🧊',
      description: 'A dome-shaped house made of hard ice and snow blocks. The small tunnel entrance keeps freezing polar winds outside.',
      funFact: 'Inuits (Eskimos) build igloos in Arctic frozen lands; warm inside despite outside snow!',
      color: '#74B9FF',
    },
    {
      name: 'Houseboat (नाव का घर)',
      emoji: '🚤',
      description: 'A floating wooden house gently resting on lakes and backwaters. Furnished with living rooms, bedrooms, and balconies.',
      funFact: 'Tourists enjoy staying in traditional houseboats in Dal Lake (Kashmir) and Kerala!',
      color: '#6C5CE7',
    },
    {
      name: 'Stilt House (बांस के खंभों पर घर)',
      emoji: '🪵',
      description: 'Houses constructed high above ground on sturdy bamboo or wooden poles. Built with sloping roofs to drain rainwater.',
      funFact: 'Common in Assam and heavy rainfall areas to protect families from flooding and snakes!',
      color: '#8E44AD',
    },
  ];

  // 2. My Neighborhood & Public Places (Grade 2)
  const neighborhoodPlaces = [
    {
      name: 'Neighborhood Market (बाजार)',
      emoji: '🛒',
      description: 'A collection of nearby shops where we buy daily essentials like vegetables, fresh fruits, milk, bread, and stationery.',
      funFact: 'Local shopkeepers know our neighbors and provide quick daily supplies!',
      color: '#FF6B6B',
    },
    {
      name: 'Bank & ATM Booth (बैंक और एटीएम)',
      emoji: '🏦',
      description: 'A secure place where people deposit their hard-earned money and valuable gold. ATMs allow us to withdraw cash 24 hours a day.',
      funFact: 'ATM stands for Automated Teller Machine!',
      color: '#4ECDC4',
    },
    {
      name: 'Police Station (थाना)',
      emoji: '👮',
      description: 'Police officers work here day and night to maintain law, order, and peace. They protect citizens from theft and help in emergencies.',
      funFact: 'Dialing 112 in India immediately connects you to emergency police assistance!',
      color: '#0984E3',
    },
    {
      name: 'Fire Station (दमकल केंद्र)',
      emoji: '🚒',
      description: 'Stationed with bright red fire trucks, long ladders, water pumps, and brave firefighters trained to extinguish dangerous fires.',
      funFact: 'Firefighters slide down smooth metal brass poles inside the station to respond quickly!',
      color: '#E74C3C',
    },
    {
      name: 'Hospital & Clinic (अस्पताल)',
      emoji: '🏥',
      description: 'Where doctors and compassionate nurses treat sick and injured people. Equipped with medical medicines, testing labs, and ambulances.',
      funFact: 'Ambulances have sirens and flashing lights to clear traffic swiftly!',
      color: '#2ECC71',
    },
    {
      name: 'Community Park (पार्क)',
      emoji: '🌳',
      description: 'A green open garden with flowering bushes, swings, and jogging tracks. Neighbors walk here and children play happily.',
      funFact: 'Green parks provide clean oxygen and keep our neighborhood air fresh!',
      color: '#27AE60',
    },
  ];

  // 3. Directions & Compass Basics (Grade 2)
  const directionsBasics = [
    {
      name: 'The 4 Main Directions (चार दिशाएं)',
      emoji: '🧭',
      description: 'There are four primary cardinal directions that guide travelers everywhere on Earth: North (उत्तर), South (दक्षिण), East (पूर्व), and West (पश्चिम).',
      funFact: 'Directions help us locate cities, schools, and homes on any map!',
      color: '#2E7D32',
    },
    {
      name: 'East (पूर्व) - Where the Sun Rises',
      emoji: '🌅',
      description: 'Every morning, the golden Sun rises in the East. If you stand facing the morning sunrise, you are directly looking towards the East.',
      funFact: 'Roosters crow in the morning facing the rising sun in the East!',
      color: '#F39C12',
    },
    {
      name: 'West (पश्चिम) - Where the Sun Sets',
      emoji: '🌇',
      description: 'In the evening, the Sun sets down in the West. When facing East towards the morning sun, West is directly behind your back.',
      funFact: 'Evening birds fly back to their nests westward as the sun begins to set!',
      color: '#D35400',
    },
    {
      name: 'North (उत्तर) and South (दक्षिण)',
      emoji: '🧭',
      description: 'When you stand facing the morning Sun with arms stretched wide: your left hand points toward North, and your right hand points toward South.',
      funFact: 'The mighty Himalayan snow mountains lie to the North of India!',
      color: '#16A085',
    },
    {
      name: 'The Magnetic Compass (दिशा-सूचक यंत्र)',
      emoji: '🧭',
      description: 'A round handheld navigation instrument containing a magnetized pointer needle. The needle always points towards the North Pole.',
      funFact: 'Sailors in old wooden ships crossed vast oceans using just a magnetic compass and the stars!',
      color: '#8E44AD',
    },
  ];

  // 4. Safety Rules & Traffic Signals (Grade 2)
  const safetyRules = [
    {
      name: 'The 3 Traffic Lights (ट्रैफिक सिग्नल)',
      emoji: '🚦',
      description: '• RED Light means STOP completely.\n• YELLOW Light means SLOW DOWN and WAIT.\n• GREEN Light means GO safely.',
      funFact: 'Always wait for the pedestrian green signal before stepping on the road!',
      color: '#E74C3C',
    },
    {
      name: 'Zebra Crossing (ज़ेबरा क्रॉसिंग)',
      emoji: '🦓',
      description: 'Wide black and white painted stripes across roads where vehicles must stop to let children and pedestrians cross safely.',
      funFact: 'Named Zebra crossing because its striped pattern looks just like zebra skin!',
      color: '#2C3E50',
    },
    {
      name: 'Walking on the Footpath (फुटपाथ)',
      emoji: '🚶',
      description: 'Always walk on the raised paved footpath. Never play, run, or chase a football onto a busy traffic road.',
      funFact: 'If there is no footpath, walk facing oncoming traffic on the extreme side!',
      color: '#3498DB',
    },
    {
      name: 'Safety at Home (घर पर सुरक्षा)',
      emoji: '🔌',
      description: '• Never touch electrical plugs or switches with wet hands.\n• Do not play with sharp kitchen knives, scissors, or matchsticks.\n• Never swallow medicines without parents’ permission.',
      funFact: 'Water conducts electricity; drying your hands before touching switches prevents shocks!',
      color: '#E67E22',
    },
    {
      name: 'School Bus Safety (स्कूल बस में सुरक्षा)',
      emoji: '🚌',
      description: 'Stand in a disciplined queue while boarding the school bus. Never push friends, and never stick your head or hands out of moving windows.',
      funFact: 'Always fasten your seatbelt and wait for the bus to stop fully before standing!',
      color: '#F1C40F',
    },
  ];

  // 5. Good Manners & Civic Habits (Grade 2)
  const goodManners = [
    {
      name: 'The Magic Words (जादुई शब्द)',
      emoji: '✨',
      description: '• "PLEASE": When asking someone for help or a toy.\n• "THANK YOU": When receiving a gift, food, or help.\n• "SORRY": When you make a mistake or hurt someone accidentally.\n• "EXCUSE ME": To get attention politely.',
      funFact: 'Speaking politely with magic words makes people love and respect you!',
      color: '#6C5CE7',
    },
    {
      name: 'Cleanliness & Swachhata (स्वच्छता)',
      emoji: '🗑️',
      description: 'Always throw fruit peels, chocolate wrappers, and paper shreds inside the dustbin. Keep our classroom, home, and neighborhood neat and tidy.',
      funFact: 'Green dustbins are for wet food waste; blue dustbins are for dry plastic and paper!',
      color: '#27AE60',
    },
    {
      name: 'Respecting Elders & Helping Others (आदर और सहायता)',
      emoji: '👵',
      description: 'Touch feet or greet grandparents and teachers with respect. Offer your seat to elderly people in buses and share toys with classmates.',
      funFact: 'A small act of kindness brings a big warm smile to someone’s face! ❤️',
      color: '#E84393',
    },
    {
      name: 'Saving Water & Electricity (संसाधन बचाओ)',
      emoji: '💧',
      description: 'Turn off the tap while brushing your teeth; report leaking taps. Turn off fans and tube-lights whenever you leave an empty room.',
      funFact: 'A dripping tap wastes up to 20 litres of clean drinking water every single day!',
      color: '#0984E3',
    },
  ];

  // 6. Games & Recreation (Grade 2)
  const gamesRecreation = [
    {
      name: 'Indoor Games (घर के अंदर के खेल)',
      emoji: '♟️',
      description: 'Games played comfortably inside homes on tables or floor mats, like Ludo, Chess, Carrom, Snakes & Ladders, and Scrabble.',
      funFact: 'Chess was invented in ancient India under the name "Chaturanga"!',
      color: '#B53471',
    },
    {
      name: 'Outdoor Games (मैदान के खेल)',
      emoji: '⚽',
      description: 'Active sports played in parks and playgrounds: Cricket, Football, Kho-Kho, Kabaddi, Badminton, and Hide-and-Seek.',
      funFact: 'Running in outdoor sports strengthens our bones, muscles, and heart lungs!',
      color: '#2ECC71',
    },
    {
      name: 'Creative Hobbies & Arts (रचनात्मक शौक)',
      emoji: '🎨',
      description: 'Coloring pictures, sketching, paper origami crafts, singing songs, playing musical instruments, and reading illustrated storybooks.',
      funFact: 'Reading stories every night before bed improves memory and imagination!',
      color: '#E67E22',
    },
    {
      name: 'Educational Outings (मजेदार यात्राएं)',
      emoji: '🦁',
      description: 'Visiting the Zoological Park (Zoo) to see wild animals, exploring the Science Center, or watching a colorful puppet show with family.',
      funFact: 'Seeing real elephants and giraffes at the zoo teaches us animal love and compassion!',
      color: '#8E44AD',
    },
  ];

  // 7. Means of Transport (Grade 2 Core Chapter)
  const transportData = [
    {
      name: 'Land Transport (सड़क व रेल परिवहन)',
      emoji: '🚌',
      description: 'Vehicles that run on roads and tracks: Bicycles 🚲, Scooters 🛵, Cars 🚗, Buses 🚌, and Trains 🚆 (carry hundreds of passengers on iron railway tracks).',
      funFact: 'Trains are the most popular long-distance land transport across India!',
      color: '#0284C7',
    },
    {
      name: 'Water Transport (जल परिवहन)',
      emoji: '🚢',
      description: 'Means of travel that sail over water: Boats ⛵ on lakes and rivers, Ferries for river crossing, and huge Ocean Ships 🚢 that travel to distant countries.',
      funFact: 'Ships are the oldest means of traveling across big oceans!',
      color: '#0EA5E9',
    },
    {
      name: 'Air Transport (वायु परिवहन)',
      emoji: '✈️',
      description: 'The FASTEST means of transport! Aeroplanes ✈️ fly high above clouds. Helicopters 🚁 can land on small hilltops to rescue people.',
      funFact: 'Aeroplanes were invented by the Wright Brothers in 1903!',
      color: '#8B5CF6',
    },
    {
      name: 'Emergency & Special Vehicles (विशेष वाहन)',
      emoji: '🚑',
      description: '• Ambulance 🚑: Rushes sick and injured people to hospital with loud sirens.\n• Fire Engine 🚒: Carries brave firefighters and water tanks to put out fires.\n• Mail Van 🚐: Transports letters and parcels.',
      funFact: 'Always give way to an ambulance on the road so it can save lives!',
      color: '#EF4444',
    },
  ];

  // 8. National Symbols of India (Grade 2 Core Chapter)
  const nationalSymbols = [
    {
      name: 'National Flag - Tiranga (तिरंगा)',
      emoji: '🇮🇳',
      description: 'Three horizontal stripes: Saffron (Courage & Sacrifice), White (Peace & Truth with 24-spoke Navy Blue Ashoka Chakra), and Green (Prosperity & Fertility).',
      funFact: 'The ratio of width to length of our National Flag is 2:3!',
      color: '#F97316',
    },
    {
      name: 'National Animal - Royal Bengal Tiger',
      emoji: '🐅',
      description: 'The majestic Tiger represents grace, agility, and supreme power in our rich Indian forests.',
      funFact: 'Project Tiger was launched in India in 1973 to protect our tigers!',
      color: '#EA580C',
    },
    {
      name: 'National Bird - Indian Peacock (मोर)',
      emoji: '🦚',
      description: 'Famous for its iridescent blue-green plumage and fan-shaped crest of feathers; dances joyfully when rain arrives.',
      funFact: 'Only male peafowl are called peacocks and have long colorful tails!',
      color: '#0284C7',
    },
    {
      name: 'National Flower - Lotus (कमल)',
      emoji: '🪷',
      description: 'A sacred pink water flower that blooms clean and pure even in muddy water, signifying purity of heart.',
      funFact: 'Lotus leaves have a wax-like coating so water droplets roll right off!',
      color: '#EC4899',
    },
    {
      name: 'National Tree - Banyan Tree (बरगद)',
      emoji: '🌳',
      description: 'A massive evergreen tree with aerial prop roots that grow down into the soil like wooden pillars, living for centuries.',
      funFact: 'The Great Banyan Tree in Kolkata is over 250 years old and covers an entire forest!',
      color: '#10B981',
    },
    {
      name: 'National Fruit - Mango (आम)',
      emoji: '🥭',
      description: 'The sweet, juicy and aromatic King of Fruits, native to India since ancient times.',
      funFact: 'India grows more than 100 delicious varieties of mangoes!',
      color: '#F59E0B',
    },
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
          title={"Happy Community & Home 🏡"}
          subtitle={"Our Homes, Neighborhood & Good Habits!"}
          levelLabel="CLASS 2"
          onBack={handleBack}
          rightActions={<SubjectHeaderDoneButton classKey="class2" subjectKey="social" subjectName="Class 2 Social Science" />}
          stats={[
            { icon: '', label: '🌍 Our World' },
            { icon: '', label: '🏛️ History & Civics' },
            { icon: '⭐', label: 'Class 2' },
          ]}
        />

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          <SubjectProgressBanner classKey="class2" subjectKey="social" subjectName="Social Science" />

          <View style={styles.menuIntroBanner}>
            <Text style={styles.menuIntroEmoji}>🌍✨</Text>
            <View style={styles.menuIntroTextWrap}>
              <Text style={styles.menuIntroTitle}>Social Science Chapters</Text>
              <Text style={styles.menuIntroSubtitle}>Tap any heading below to open its dedicated learning page:</Text>
            </View>
          </View>

          <View style={styles.headingsCardList}>
            {topics.map((t, index) => {
              const isLocked = isTopicLocked(index, t.id);
              const isCompleted = completedTopics.includes(String(t.id));
              const chipColor = t.gradient ? t.gradient[0] : (t.color || '#D97706');
              return (
                <TouchableOpacity
                  key={t.id}
                  activeOpacity={0.88}
                  onPress={() => {
                    if (isLocked) {
                      const prevTopic = index > 0 ? topics[index - 1] : null;
                      classProgressService.showLockedTopicAlert(t.name, prevTopic?.name || 'Previous Topic');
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
      <ModernNurseryHeader
          title={`${currentTopicConfig?.name} (${currentTopicConfig?.hindiName})`}
          subtitle={currentTopicConfig?.description}
          levelLabel="CLASS 2"
          onBack={() => {
              Vibration.vibrate(10);
              setSelectedTopic(null);
            }}
          rightActions={<SubjectHeaderDoneButton classKey="class2" subjectKey="social" subjectName="Class 2 Social Science" />}
          stats={[
            { icon: '', label: '🌍 Our World' },
            { icon: '', label: '🏛️ History & Civics' },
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
          <Icon name="arrow-back" size={15} color="#D97706" />
          <Text style={[styles.breadcrumbBackPillText, { color: '#D97706' }]}>All Headings</Text>
        </TouchableOpacity>
        <Text style={styles.breadcrumbTopicInfo}>
          Heading {currentTopicIndex + 1} of {topics.length}: {currentTopicConfig?.name}
        </Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <Animated.View style={[styles.contentCard, { opacity: fadeAnim }]}>
          {/* 1. TYPES OF HOUSES */}
          {selectedTopic === 'houses_shelters' && (
            <View>
              <SectionBannerHeader
                emoji="🏡"
                lessonTag="LESSON 1 • HOUSES & SHELTERS"
                title={`"Types of Houses (विभिन्न प्रकार के घर)"`}
                subtitle="Explore kutcha, pucca, caravans, tents, igloos, and houseboats that keep us safe."
                gradientColors={['#FF6B6B', '#EE5A24']}
                highlightBadge="🏠 6 House Types • Building Materials & Stilt Houses!"
              />
              {houseTypes.map((house, idx) => (
                <TouchableOpacity
                  key={idx}
                  activeOpacity={0.9}
                  onPress={() => {
                    Vibration.vibrate(8);
                    setExpandedItem(expandedItem === idx ? null : idx);
                  }}
                  style={[styles.infoCard, { borderLeftColor: house.color, borderLeftWidth: 4 }]}
                >
                  <View style={styles.infoCardHeader}>
                    <Text style={styles.infoEmoji}>{house.emoji}</Text>
                    <View style={styles.infoTextContainer}>
                      <Text style={styles.infoTitle}>{house.name}</Text>
                      <Text style={styles.infoSnippet} numberOfLines={expandedItem === idx ? 0 : 2}>
                        {house.description}
                      </Text>
                    </View>
                    <Icon name={expandedItem === idx ? 'expand-less' : 'expand-more'} size={24} color="#D4C4E8" />
                  </View>
                  {expandedItem === idx && (
                    <View style={styles.expandedBox}>
                      <Text style={styles.funFactText}>💡 {house.funFact}</Text>
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* 2. NEIGHBORHOOD PLACES */}
          {selectedTopic === 'neighborhood_places' && (
            <View>
              <SectionBannerHeader
                emoji="🏘️"
                lessonTag="LESSON 2 • NEIGHBORHOOD SERVICES"
                title={`"Places in Our Neighborhood (हमारा आस-पड़ोस)"`}
                subtitle="Learn about the essential community helpers and centers that make our lives easy and safe."
                gradientColors={['#06B6D4', '#0284C7']}
                highlightBadge="🏥 Hospital, Police, Bank, Fire Station & Post Office!"
              />
              {neighborhoodPlaces.map((place, idx) => (
                <TouchableOpacity
                  key={idx}
                  activeOpacity={0.9}
                  onPress={() => {
                    Vibration.vibrate(8);
                    setExpandedItem(expandedItem === idx ? null : idx);
                  }}
                  style={[styles.infoCard, { borderLeftColor: place.color, borderLeftWidth: 4 }]}
                >
                  <View style={styles.infoCardHeader}>
                    <Text style={styles.infoEmoji}>{place.emoji}</Text>
                    <View style={styles.infoTextContainer}>
                      <Text style={styles.infoTitle}>{place.name}</Text>
                      <Text style={styles.infoSnippet} numberOfLines={expandedItem === idx ? 0 : 2}>
                        {place.description}
                      </Text>
                    </View>
                    <Icon name={expandedItem === idx ? 'expand-less' : 'expand-more'} size={24} color="#D4C4E8" />
                  </View>
                  {expandedItem === idx && (
                    <View style={styles.expandedBox}>
                      <Text style={styles.funFactText}>📞 {place.funFact}</Text>
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* 3. DIRECTIONS & COMPASS */}
          {selectedTopic === 'directions_compass' && (
            <View>
              <SectionBannerHeader
                emoji="🧭"
                lessonTag="LESSON 3 • DIRECTIONS & MAPS"
                title={`"Finding Directions (दिशाएँ और पहचान)"`}
                subtitle="Understand the 4 main cardinal directions and how the rising sun helps us navigate."
                gradientColors={['#10B981', '#059669']}
                highlightBadge="🧭 4 Cardinal Directions • North, South, East & West!"
              />
              {directionsBasics.map((dir, idx) => (
                <TouchableOpacity
                  key={idx}
                  activeOpacity={0.9}
                  onPress={() => {
                    Vibration.vibrate(8);
                    setExpandedItem(expandedItem === idx ? null : idx);
                  }}
                  style={[styles.infoCard, { borderLeftColor: dir.color, borderLeftWidth: 4 }]}
                >
                  <View style={styles.infoCardHeader}>
                    <Text style={styles.infoEmoji}>{dir.emoji}</Text>
                    <View style={styles.infoTextContainer}>
                      <Text style={styles.infoTitle}>{dir.name}</Text>
                      <Text style={styles.infoSnippet} numberOfLines={expandedItem === idx ? 0 : 2}>
                        {dir.description}
                      </Text>
                    </View>
                    <Icon name={expandedItem === idx ? 'expand-less' : 'expand-more'} size={24} color="#D4C4E8" />
                  </View>
                  {expandedItem === idx && (
                    <View style={styles.expandedBox}>
                      <Text style={styles.funFactText}>🧭 {dir.funFact}</Text>
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* 4. SAFETY & TRAFFIC RULES */}
          {selectedTopic === 'safety_traffic' && (
            <View>
              <SectionBannerHeader
                emoji="🚦"
                lessonTag="LESSON 4 • SAFETY & TRAFFIC"
                title={`"Traffic Rules & Road Safety (सुरक्षा नियम)"`}
                subtitle="Important road habits: traffic light meanings, zebra crossing, and footpath walking."
                gradientColors={['#FF9F43', '#D35400']}
                highlightBadge="🔴 Red: Stop • 🟡 Yellow: Wait • 🟢 Green: Go!"
              />
              {safetyRules.map((rule, idx) => (
                <TouchableOpacity
                  key={idx}
                  activeOpacity={0.9}
                  onPress={() => {
                    Vibration.vibrate(8);
                    setExpandedItem(expandedItem === idx ? null : idx);
                  }}
                  style={[styles.infoCard, { borderLeftColor: rule.color, borderLeftWidth: 4 }]}
                >
                  <View style={styles.infoCardHeader}>
                    <Text style={styles.infoEmoji}>{rule.emoji}</Text>
                    <View style={styles.infoTextContainer}>
                      <Text style={styles.infoTitle}>{rule.name}</Text>
                      <Text style={styles.infoSnippet} numberOfLines={expandedItem === idx ? 0 : 2}>
                        {rule.description}
                      </Text>
                    </View>
                    <Icon name={expandedItem === idx ? 'expand-less' : 'expand-more'} size={24} color="#D4C4E8" />
                  </View>
                  {expandedItem === idx && (
                    <View style={styles.expandedBox}>
                      <Text style={styles.funFactText}>🚦 {rule.funFact}</Text>
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* 5. GOOD MANNERS */}
          {selectedTopic === 'good_manners' && (
            <View>
              <SectionBannerHeader
                emoji="🤝"
                lessonTag="LESSON 5 • ETIQUETTE & VALUES"
                title={`"Golden Habits & Magic Words (अच्छी आदतें)"`}
                subtitle="Master polite words: Please, Thank You, Sorry, and respectful behavior with friends and elders."
                gradientColors={['#A29BFE', '#6C5CE7']}
                highlightBadge="✨ 4 Magic Words • Kindness & Respect Everywhere!"
              />
              {goodManners.map((manner, idx) => (
                <TouchableOpacity
                  key={idx}
                  activeOpacity={0.9}
                  onPress={() => {
                    Vibration.vibrate(8);
                    setExpandedItem(expandedItem === idx ? null : idx);
                  }}
                  style={[styles.infoCard, { borderLeftColor: manner.color, borderLeftWidth: 4 }]}
                >
                  <View style={styles.infoCardHeader}>
                    <Text style={styles.infoEmoji}>{manner.emoji}</Text>
                    <View style={styles.infoTextContainer}>
                      <Text style={styles.infoTitle}>{manner.name}</Text>
                      <Text style={styles.infoSnippet} numberOfLines={expandedItem === idx ? 0 : 2}>
                        {manner.description}
                      </Text>
                    </View>
                    <Icon name={expandedItem === idx ? 'expand-less' : 'expand-more'} size={24} color="#D4C4E8" />
                  </View>
                  {expandedItem === idx && (
                    <View style={styles.expandedBox}>
                      <Text style={styles.funFactText}>🌟 {manner.funFact}</Text>
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* 6. GAMES & RECREATION */}
          {selectedTopic === 'games_recreation' && (
            <View>
              <SectionBannerHeader
                emoji="🎲"
                lessonTag="LESSON 6 • GAMES & RECREATION 🏆"
                title={`"Games, Sports & Recreation (खेलकूद और मनोरंजन)"`}
                subtitle="Playing games keeps our body fit and mind cheerful. Discover indoor and outdoor fun activities!"
                gradientColors={['#F368E0', '#B53471']}
                highlightBadge="⚽ Indoor & Outdoor Sports • Teamwork & Joyful Play!"
              />
              {gamesRecreation.map((item, idx) => (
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
                      <Text style={styles.infoTitle}>{item.name}</Text>
                      <Text style={styles.infoSnippet} numberOfLines={expandedItem === idx ? 0 : 2}>
                        {item.description}
                      </Text>
                    </View>
                    <Icon name={expandedItem === idx ? 'expand-less' : 'expand-more'} size={24} color="#D4C4E8" />
                  </View>
                  {expandedItem === idx && (
                    <View style={styles.expandedBox}>
                      <Text style={styles.funFactText}>🏆 {item.funFact}</Text>
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* 7. TRANSPORT & VEHICLES */}
          {selectedTopic === 'transport' && (
            <View>
              <SectionBannerHeader
                emoji="🚆"
                lessonTag="LESSON 7 • TRANSPORTATION"
                title={`"Modes of Transport (यातायात के साधन)"`}
                subtitle="Discover how we travel through Land, Water, and Air with vehicles big and small."
                gradientColors={['#0284C7', '#0369A1']}
                highlightBadge="🚗 Land • 🚢 Water • ✈️ Air Transport Systems!"
              />
              {transportData.map((item, idx) => (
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
                      <Text style={styles.infoTitle}>{item.name}</Text>
                      <Text style={styles.infoSnippet} numberOfLines={expandedItem === idx ? 0 : 2}>
                        {item.description}
                      </Text>
                    </View>
                    <Icon name={expandedItem === idx ? 'expand-less' : 'expand-more'} size={24} color="#D4C4E8" />
                  </View>
                  {expandedItem === idx && (
                    <View style={styles.expandedBox}>
                      <Text style={styles.funFactText}>🚆 {item.funFact}</Text>
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* 8. NATIONAL SYMBOLS */}
          {selectedTopic === 'national_symbols' && (
            <View>
              <SectionBannerHeader
                emoji="🇮🇳"
                lessonTag="LESSON 8 • NATIONAL PRIDE"
                title={`"National Symbols of India (राष्ट्रीय प्रतीक)"`}
                subtitle="Symbols that represent our pride, culture, and sovereign democratic nation India."
                gradientColors={['#F97316', '#C2410C']}
                highlightBadge="🇮🇳 Tiranga • 🐅 Tiger • 🦚 Peacock • 🪷 Lotus!"
              />
              {nationalSymbols.map((item, idx) => (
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
                      <Text style={styles.infoTitle}>{item.name}</Text>
                      <Text style={styles.infoSnippet} numberOfLines={expandedItem === idx ? 0 : 2}>
                        {item.description}
                      </Text>
                    </View>
                    <Icon name={expandedItem === idx ? 'expand-less' : 'expand-more'} size={24} color="#D4C4E8" />
                  </View>
                  {expandedItem === idx && (
                    <View style={styles.expandedBox}>
                      <Text style={styles.funFactText}>⭐ {item.funFact}</Text>
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          )}
        </Animated.View>

        {selectedTopic && (
          <TopicUnlockBar
            classKey="class2"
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
            accentColor={topics.find((t) => t.id === selectedTopic)?.color || '#D97706'}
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
    backgroundColor: '#FFFBEB',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  expandedContent: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  expandedDesc: {
    fontSize: moderateScale(12.5),
    color: '#334155',
    lineHeight: moderateScale(18),
    marginBottom: 8,
  },
  funFactBox: {
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  funFactText: {
    fontSize: moderateScale(12),
    color: '#92400E',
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

export default Class2SocialScreen;