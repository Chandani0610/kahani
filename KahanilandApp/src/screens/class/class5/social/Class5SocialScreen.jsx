import SoundHelper from '../../../../utils/SoundHelper';
import classProgressService from '../../../../services/classProgressService';
import SubjectHeaderDoneButton from '../../../../components/SubjectHeaderDoneButton';
import ModernNurseryHeader from '../../../../components/ModernNurseryHeader';
import MascotFooterBanner from '../../../../components/MascotFooterBanner';
import SubjectProgressBanner from '../../../../components/SubjectProgressBanner';
import TopicUnlockBar from '../../../../components/TopicUnlockBar';
import { AnimatedPressable, FadeSlideIn } from '../../../../components/AnimatedUI';
import React, { useState, useCallback, useEffect } from 'react';
import {
  BackHandler,
 View, Text, StyleSheet, ScrollView, TouchableOpacity, Vibration, RefreshControl, Dimensions, StatusBar } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useScreenInsets } from '../../../../hooks/useScreenInsets';
import { moderateScale } from '../../../../utils/responsive';


const TOPICS = [
  { id: 'world_transport', name: 'World Transport & Satellites', emoji: '🚢', color: '#0F766E' },
  { id: 'globe_grid', name: 'Globe & Grid', emoji: '🌐', color: '#2563EB' },
  { id: 'continents_oceans', name: '7 Continents & Oceans', emoji: '🌍', color: '#0D9488' },
  { id: 'climate_zones', name: 'Heat & Climate Zones', emoji: '🌡️', color: '#D97706' },
  { id: 'freedom_struggle', name: 'Freedom Struggle', emoji: '⚔️', color: '#DC2626' },
  { id: 'constitution_democracy', name: 'Constitution & Organs', emoji: '⚖️', color: '#7C3AED' },
  { id: 'united_nations', name: 'United Nations (UN)', emoji: '🇺🇳', color: '#0284C7' },
  { id: 'global_conservation', name: 'Global Environment', emoji: '♻️', color: '#059669' },
];

const SectionBannerHeader = ({ emoji, lessonTag, title, subtitle, gradientColors, highlightBadge }) => (
  <LinearGradient
    colors={gradientColors || ['#1E40AF', '#3B82F6']}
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

const Class5SocialScreen = ({ navigation, route }) => {
  const { statusBarHeight, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const [selectedTopic, setSelectedTopic] = useState(route?.params?.topicId || null);
  const [completedTopics, setCompletedTopics] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  // Load completed topics on mount
  useEffect(() => {
    let isMounted = true;
    classProgressService.getCompletedTopics('class5', 'social').then((topics) => {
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
    const prevTopic = TOPICS[index - 1];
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

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 300);
  }, []);

  // 1. World Transport & Space Satellites
  const worldTransportData = [
    {
      title: 'The Suez Canal',
      hindi: 'स्वेज नहर (मिस्र)',
      tag: 'Global Waterway Marvel',
      emoji: '🚢',
      color: '#0F766E',
      overview: 'Opened in November 1869 in Egypt, this 193-km artificial sea-level waterway cuts across the Isthmus of Suez, linking the Mediterranean Sea directly to the Red Sea.',
      keyPoints: [
        'Eliminated the hazardous journey around the entire southern tip of Africa (Cape of Good Hope).',
        'Shortened the sea route between London (Europe) and Mumbai (India) by over 7,000 kilometres!',
        'Handles roughly 12% of entire global trade, carrying thousands of container ships and oil tankers every year.',
        'Operates continuously without locks because both seas are at nearly the same water level.'
      ],
      highlight: '💡 Saves ships 10 to 14 days of sailing time and millions of liters of bunker fuel!'
    },
    {
      title: 'The Panama Canal',
      hindi: 'पनामा नहर (मध्य अमेरिका)',
      tag: 'Continental Lock System',
      emoji: '⚓',
      color: '#0369A1',
      overview: 'Constructed in 1914 across the narrow Isthmus of Panama in Central America, connecting the Atlantic Ocean to the Pacific Ocean.',
      keyPoints: [
        'Uses an ingenious water elevator system of 3 massive locks to lift 100,000-ton ships 26 meters above sea level to Gatun Lake.',
        'Ships avoid navigating the stormy, icy, and treacherous waters of Cape Horn at the bottom of South America.',
        'Cuts the nautical journey between New York on the East Coast and San Francisco on the West Coast by nearly 13,000 km!'
      ],
      highlight: '💡 Functions like a giant hydraulic lift that raises and lowers cargo vessels over mountains!'
    },
    {
      title: 'Trans-Siberian Railway',
      hindi: 'ट्रांस-साइबेरियन रेलमार्ग (रूस)',
      tag: 'Longest Rail Network',
      emoji: '🚆',
      color: '#D97706',
      overview: 'The longest single railway line on Earth, spanning an astonishing 9,289 kilometres across Russia from West to East.',
      keyPoints: [
        'Connects the capital city Moscow in European Russia to the Pacific Ocean port of Vladivostok in Asian Russia.',
        'Crosses 8 time zones, the Ural Mountains, Siberian taiga pine forests, and snowy Lake Baikal.',
        'Takes approximately 7 full days and nights of non-stop train travel to complete the entire route!'
      ],
      highlight: '💡 Spans across two giant continents—Europe and Asia—on a single continuous railway track!'
    },
    {
      title: 'Artificial Satellites & Space Communication',
      hindi: 'कृत्रिम उपग्रह और इंटरनेट क्रांति',
      tag: 'Space-Age Highways',
      emoji: '🛰️',
      color: '#7C3AED',
      overview: 'Human-engineered machines launched by rockets to orbit high above Earth, acting as modern communication relays.',
      keyPoints: [
        'Geostationary communication satellites at 36,000 km altitude broadcast live world events, TV shows, and telephone calls.',
        'GPS (Global Positioning System) constellations help airplanes, ships, cars, and mobile maps navigate with pinpoint accuracy.',
        'Undersea submarine fiber-optic cables work alongside satellites to transmit 99% of international internet data at the speed of light.',
        'India’s space agency ISRO has launched legendary satellites like INSAT, GSAT, and the Chandrayaan lunar missions.'
      ],
      highlight: '💡 Enables instantaneous video calls, weather cyclone warnings, and digital payments across the globe!'
    },
  ];

  // 2. Globe, Latitudes and Longitudes
  const globeGridData = [
    {
      title: 'The Globe & Earth’s Tilted Axis',
      hindi: 'ग्लोब और झुका हुआ अक्ष',
      tag: '3D Miniature Planet',
      emoji: '🌍',
      color: '#2563EB',
      overview: 'A globe is a true three-dimensional spherical model of planet Earth, accurately showing shapes of continents, oceans, and directions.',
      keyPoints: [
        'Earth spins like a top from West to East on an imaginary central line called its Axis.',
        'The axis is tilted at an angle of 23.5° from the perpendicular plane.',
        'The two fixed endpoints of the axis are the North Pole (90° N) and South Pole (90° S).',
        'Rotation on its axis takes 24 hours (1 day) and creates Day and Night.',
        'Revolution around the Sun takes 365¼ days (1 year) and causes the 4 Seasons.'
      ],
      highlight: '💡 Earth’s 23.5° axial tilt is the exact reason why seasons change on our planet throughout the year!'
    },
    {
      title: 'Parallels of Latitude',
      hindi: 'अक्षांश रेखाएं (क्षैतिज वृत्त)',
      tag: 'Horizontal Circles',
      emoji: '🌐',
      color: '#0D9488',
      overview: 'Imaginary horizontal circles running parallel to the central Equator from East to West around the globe.',
      keyPoints: [
        'The Equator (0°) is the largest latitude and divides Earth into the Northern and Southern Hemispheres.',
        'Latitudes never meet or cross each other; their circles gradually decrease in size from Equator to the Poles.',
        'Crucial Latitudes to remember for exams:',
        '  • Tropic of Cancer (23.5° N) — passes right through the center of India!',
        '  • Tropic of Capricorn (23.5° S) — passes through Australia.',
        '  • Arctic Circle (66.5° N) & Antarctic Circle (66.5° S).',
        '  • North Pole (90° N) & South Pole (90° S) — tiny geometric points.'
      ],
      highlight: '💡 There are 181 parallels of latitude in total (90 North + 90 South + 1 Equator).'
    },
    {
      title: 'Meridians of Longitude',
      hindi: 'देशांतर रेखाएं (ऊर्ध्वाधर अर्धवृत्त)',
      tag: 'Vertical Time Lines',
      emoji: '🧭',
      color: '#D97706',
      overview: 'Imaginary vertical semi-circles that run from the North Pole to the South Pole, crossing latitudes at right angles (90°).',
      keyPoints: [
        'All meridians of longitude are equal in length and converge (meet) at both poles.',
        'The Prime Meridian (0°) passes through Greenwich Royal Observatory near London and divides Earth into Eastern and Western Hemispheres.',
        'There are 360 meridians in total (180° East and 180° West).',
        'Longitudes determine Local Time: Earth rotates 360° in 24 hours, so 15° of longitude equals exactly 1 hour of time difference (1° = 4 minutes).',
        'International Date Line (180°) lies in the Pacific Ocean; crossing it changes the calendar date by one full day!'
      ],
      highlight: '💡 Indian Standard Time (IST) is based on 82.5° E longitude passing through Mirzapur (UP), which is 5 hours 30 mins ahead of GMT!'
    },
    {
      title: 'The Geographic Grid',
      hindi: 'भौगोलिक ग्रिड और स्थान निर्धारण',
      tag: 'Coordinate Matrix',
      emoji: '📍',
      color: '#7C3AED',
      overview: 'The network of criss-crossing parallels of latitude and meridians of longitude forms the Geographic Grid.',
      keyPoints: [
        'Every single location on Earth has a unique intersection point of latitude and longitude (e.g. New Delhi is ~28.6° N, 77.2° E).',
        'Used by Google Maps, GPS satellites, airplanes, rescue teams, and ocean ships to navigate directly to any coordinate.',
        'Helps cartographers draw precision digital maps and atlas charts.'
      ],
      highlight: '💡 Without the geographic grid, GPS technology and airplane autopilots could not function!'
    },
  ];

  // 3. Continents and Oceans
  const continentsOceansData = [
    {
      title: 'Asia — The Giant Continent',
      hindi: 'एशिया (विश्व का सबसे बड़ा महाद्वीप)',
      tag: '1/3 of Earth’s Land',
      emoji: '🏔️',
      color: '#DC2626',
      overview: 'Covers one-third of the world’s landmass and is home to over 60% of the world’s human population, including our motherland India and China.',
      keyPoints: [
        'Mount Everest (8,848.86 m) in the Himalayas is the highest mountain peak on Earth.',
        'The Dead Sea shore (-430 m) is the lowest natural land elevation on Earth.',
        'Features vast climatic extremes: frozen Siberian tundra, hot Thar and Arabian deserts, and tropical monsoon rainforests.',
        'Birthplace of ancient Indus Valley civilization and world religions: Hinduism, Buddhism, Jainism, Islam, and Christianity.'
      ],
      highlight: '💡 Both the highest point (Mt. Everest) and lowest point (Dead Sea) on Earth are in Asia!'
    },
    {
      title: 'Africa — The Plateau Continent',
      hindi: 'अफ्रीका (सवाना और नील नदी का घर)',
      tag: 'Second Largest',
      emoji: '🦁',
      color: '#D97706',
      overview: 'The second largest continent and the only continent crossed by the Equator, Tropic of Cancer, and Tropic of Capricorn.',
      keyPoints: [
        'River Nile (6,650 km) is the longest river in the world, flowing northwards into the Mediterranean Sea.',
        'The Sahara Desert is the largest hot desert on Earth, larger than the entire continent of Australia!',
        'Home to rich wildlife reserves (Serengeti, Masai Mara), lions, elephants, giraffes, and Mount Kilimanjaro.',
        'Known as the "Cradle of Humankind" where the earliest human fossils were discovered.'
      ],
      highlight: '💡 Contains the world’s longest river (Nile) and the largest hot desert (Sahara)!'
    },
    {
      title: 'North & South America',
      hindi: 'उत्तरी और दक्षिणी अमेरिका',
      tag: 'The New World',
      emoji: '🦅',
      color: '#059669',
      overview: 'Two giant landmasses of the Western Hemisphere connected by the narrow Isthmus of Panama.',
      keyPoints: [
        'North America: 3rd largest continent; home to Canada, USA, and Mexico; Rocky Mountains, Mississippi River, and the 5 Great Lakes.',
        'South America: 4th largest continent; features the Andes (longest mountain chain on Earth at 7,000 km) and the Amazon River.',
        'The Amazon Rainforest in Brazil produces 20% of Earth’s oxygen and is called the "Lungs of the Planet".',
        'Angel Falls in Venezuela is the highest waterfall in the world (979 m).'
      ],
      highlight: '💡 The Amazon River carries more water volume than the Nile, Yangtze, and Mississippi combined!'
    },
    {
      title: 'Antarctica, Europe & Australia',
      hindi: 'अंटार्कटिका, यूरोप और ऑस्ट्रेलिया',
      tag: 'Distinct Continents',
      emoji: '🐧',
      color: '#0284C7',
      overview: 'Three unique continents representing frozen wilderness, dense industrial civilization, and an island realm.',
      keyPoints: [
        'Antarctica: The frozen "White Continent" covered in a 2-km thick ice sheet. Has no permanent towns; home to penguins, seals, and scientific stations (India’s Maitri & Bharati).',
        'Europe: Bordered by Asia along the Ural Mountains; highly developed cities and historic rivers like Danube, Rhine, and Thames.',
        'Australia: The smallest continent and an Island Continent surrounded by the Indian and Pacific Oceans; famous for Kangaroos, Koalas, and the Great Barrier Reef.'
      ],
      highlight: '💡 Australia is the only continent on Earth that is completely occupied by a single country!'
    },
    {
      title: 'The 5 Giant World Oceans',
      hindi: 'विश्व के 5 महासागर (71% जलमंडल)',
      tag: 'Lifegiving Hydrosphere',
      emoji: '🌊',
      color: '#2563EB',
      overview: 'Massive continuous bodies of saltwater covering roughly 71% of our blue planet’s total surface.',
      keyPoints: [
        'Pacific Ocean: Largest and deepest ocean; contains the Mariana Trench (11,034 m deep). Bigger than all seven continents combined!',
        'Atlantic Ocean: Second largest, distinct S-shaped ocean; the busiest ocean for international trade connecting Americas to Europe.',
        'Indian Ocean: Third largest ocean; the ONLY ocean in the world named after a country (India)!',
        'Southern Ocean: Cold waters ringing Antarctica, dotted with towering floating icebergs.',
        'Arctic Ocean: Smallest and shallowest ocean around the North Pole, mostly covered by polar sea ice.'
      ],
      highlight: '💡 If Mount Everest was placed inside the Pacific’s Mariana Trench, its peak would still be 2 km underwater!'
    },
  ];

  // 4. Heat & Climate Zones
  const climateZonesData = [
    {
      title: 'Torrid Zone (Tropical Zone)',
      hindi: 'उष्ण कटिबंध (सर्वाधिक गर्म क्षेत्र)',
      tag: 'Direct Overhead Sun',
      emoji: '☀️',
      color: '#DC2626',
      overview: 'The tropical belt located between the Tropic of Cancer (23.5° N) and Tropic of Capricorn (23.5° S), centered directly along the Equator.',
      keyPoints: [
        'Receives vertical, direct overhead rays of the sun throughout the year, making it the hottest climate zone on Earth.',
        'Days and nights are of almost equal duration (12 hours each) year-round.',
        'Characterized by high humidity, warm temperatures, and heavy afternoon rainfall ("4 o’clock showers").',
        'Dense evergreen tropical rainforests (Amazon Basin, Congo Basin, Western Ghats of India) thrive here.'
      ],
      highlight: '💡 Southern India and the Andaman & Nicobar islands fall squarely within the Torrid Zone!'
    },
    {
      title: 'Temperate Zone',
      hindi: 'शीतोष्ण कटिबंध (संतुलित मौसम)',
      tag: 'Moderate & Pleasant',
      emoji: '🌤️',
      color: '#D97706',
      overview: 'Lies between the Tropic of Cancer and Arctic Circle in the North, and between Tropic of Capricorn and Antarctic Circle in the South.',
      keyPoints: [
        'The sun’s rays fall at an angle (slanting rays), spreading sunlight over a wider area with gentle warmth.',
        'Enjoys moderate temperatures: neither scorching hot in summer nor freezing cold in winter.',
        'Features 4 distinct seasons: Spring (वसंत), Summer (ग्रीष्म), Autumn (शरद), and Winter (शीत).',
        'Home to the majority of world agriculture, granary grasslands (Prairies, Steppes), and human cities.'
      ],
      highlight: '💡 Northern Indian states like Punjab, Haryana, and Uttar Pradesh lie inside the North Temperate Zone!'
    },
    {
      title: 'Frigid Zone (Polar Zone)',
      hindi: 'शीत कटिबंध (बर्फीला क्षेत्र)',
      tag: 'Extreme Freezing Cold',
      emoji: '❄️',
      color: '#0284C7',
      overview: 'Located between the Arctic Circle (66.5° N) and North Pole (90° N), and between Antarctic Circle (66.5° S) and South Pole (90° S).',
      keyPoints: [
        'The sun’s rays fall at extreme slants and never rise high above the horizon, delivering minimal heat.',
        'Permanently frozen subsoil called Permafrost covers the landscape with thick snow and ice sheets.',
        'Experiences 6 months of continuous daylight in summer and 6 months of continuous night in winter!',
        'Home to cold-adapted fauna: Polar bears, Arctic foxes, walruses, seals, and penguins.'
      ],
      highlight: '💡 In northern Norway, the sun never sets for over 2 months in midsummer—earning it the name "Land of the Midnight Sun"!'
    },
  ];

  // 5. Indian Freedom Struggle
  const freedomStruggleData = [
    {
      title: 'Revolt of 1857 — First War of Independence',
      hindi: '1857 का प्रथम स्वतंत्रता संग्राम',
      tag: 'The Great Uprising',
      emoji: '⚔️',
      color: '#DC2626',
      overview: 'The first united armed uprising by Indian soldiers, kings, and peasants against the oppressive British East India Company.',
      keyPoints: [
        'Sparked on 29 March 1857 by brave sepoy Mangal Pandey at Barrackpore military cantonment.',
        'Courageous leaders rose across the nation: Rani Lakshmibai of Jhansi ("Main apni Jhansi nahi doongi!"), Nana Saheb, Tantia Tope, Begum Hazrat Mahal, and Kunwar Singh.',
        'The last Mughal Emperor, Bahadur Shah Zafar, was proclaimed the symbolic leader of India.',
        'Result: The British Parliament abolished the East India Company and placed India under the direct rule of Queen Victoria.'
      ],
      highlight: '💡 Proved for the first time that united Indians could shake the very foundations of the British Empire!'
    },
    {
      title: 'Mahatma Gandhi & The Non-Violent Mass Movements',
      hindi: 'सत्याग्रह, अहिंसा और जन आंदोलन',
      tag: 'Moral Non-Violence',
      emoji: '🕊️',
      color: '#059669',
      overview: 'Mahatma Gandhi returned from South Africa in 1915 and transformed the freedom struggle into a massive nationwide people’s movement.',
      keyPoints: [
        'Founded on two unshakable pillars: Satya (Truth) and Ahimsa (Non-violence / सत्याग्रह).',
        'Non-Cooperation Movement (1920): Boycotting British courts, government schools, and foreign cloth in favor of Indian Khadi.',
        'Dandi Salt March (1930): Gandhi marched 385 km on foot to Dandi beach to make salt from seawater, defying the unjust British Salt Tax.',
        'Quit India Movement (1942): Gandhi delivered the historic call "Do or Die" (करो या मरो) demanding immediate British departure from India.'
      ],
      highlight: '💡 Demonstrated to the whole world that moral courage, truth, and peaceful unity are stronger than British rifles!'
    },
    {
      title: 'Heroic Revolutionaries & Azad Hind Fauj',
      hindi: 'अमर क्रांतिकारी और आज़ाद हिंद फ़ौज',
      tag: 'Fearless Sacrifice',
      emoji: '⭐',
      color: '#D97706',
      overview: 'Young patriotic visionaries who embraced supreme sacrifice to liberate mother India through daring armed action.',
      keyPoints: [
        'Shaheed Bhagat Singh, Sukhdev, and Rajguru smilingly kissed the gallows for Indian freedom, inspiring millions with "Inquilab Zindabad!".',
        'Chandra Shekhar Azad fought fearlessly in Alfred Park, Allahabad, vowing never to be captured alive by British police.',
        'Netaji Subhash Chandra Bose formed the Indian National Army (INA / आजाद हिंद फौज) with the electrifying slogans "Jai Hind!" and "Give me blood, and I will give you freedom!".',
        'INA soldiers advanced to the borders of Kohima and Imphal, triggering patriotic revolts within the Royal Indian Navy.'
      ],
      highlight: '💡 Netaji Bose’s greeting "Jai Hind" became our cherished national salute of pride and unity!'
    },
    {
      title: 'Freedom Dawn: 15 August 1947',
      hindi: '15 अगस्त 1947: स्वतंत्रता का नया सवेरा',
      tag: 'Historic Midnight Dawn',
      emoji: '🌅',
      color: '#2563EB',
      overview: 'After nearly 200 years of British colonial exploitation, India finally broke its chains and awakened to freedom and sovereignty!',
      keyPoints: [
        'At the stroke of midnight on 14-15 August 1947, India officially achieved its glorious Independence.',
        'Prime Minister Pandit Jawaharlal Nehru delivered his legendary "Tryst with Destiny" speech to the Constituent Assembly.',
        'The Indian Tricolor (Tiranga) was hoisted with immense pride over the historic Red Fort in Old Delhi.',
        'Every year on 15 August, we celebrate Independence Day with flag hoisting, national anthem, and tributes to freedom fighters.'
      ],
      highlight: '💡 India’s hard-won independence inspired decolonization movements across Asia and Africa!'
    },
  ];

  // 6. The Indian Constitution
  const constitutionData = [
    {
      title: 'The Constitution of India',
      hindi: 'भारत का सर्वोच्च विधान (संविधान)',
      tag: 'Supreme Law of the Land',
      emoji: '📜',
      color: '#7C3AED',
      overview: 'The supreme written legal framework that establishes the code, structures, procedures, powers, and duties of government and its citizens.',
      keyPoints: [
        'Drafted by the Constituent Assembly under the visionary chairmanship of Dr. B.R. Ambedkar (Father of the Constitution).',
        'Longest written national constitution in the world, taking 2 years, 11 months, and 18 days of meticulous debate to complete!',
        'Came into legal force on 26 January 1950, which we celebrate nationwide with pomp as Republic Day.',
        'The Preamble proudly declares India to be a "Sovereign, Socialist, Secular, Democratic Republic".'
      ],
      highlight: '💡 Guarantees justice, liberty, equality, and fraternity to every citizen without distinction of caste, religion, or gender!'
    },
    {
      title: 'The 3 Pillars of Democratic Government',
      hindi: 'सरकार के 3 प्रमुख स्तंभ (शक्तियों का पृथक्करण)',
      tag: 'Checks and Balances',
      emoji: '🏛️',
      color: '#0D9488',
      overview: 'To prevent misuse of power, governance in India is divided among three independent and co-equal organs:',
      keyPoints: [
        '1. Legislature (विधायिका - Parliament / संसद): Makes new laws and approves government budget. Comprises Lok Sabha (House of the People) and Rajya Sabha (Council of States).',
        '2. Executive (कार्यपालिका): Implements and administers laws passed by Parliament. Comprises the President, Vice President, Prime Minister, and Council of Ministers.',
        '3. Judiciary (न्यायपालिका): Interprets laws, delivers justice, and resolves disputes. Headed by the Supreme Court of India in New Delhi, High Courts in states, and District Courts.'
      ],
      highlight: '💡 The Supreme Court acts as the Guardian of the Constitution and can strike down unconstitutional laws!'
    },
    {
      title: '6 Fundamental Rights of Citizens',
      hindi: 'नागरिकों के 6 मौलिक अधिकार',
      tag: 'Constitutional Shield',
      emoji: '🛡️',
      color: '#2563EB',
      overview: 'Guaranteed by Part III of the Constitution to protect personal liberty, dignity, and equality for every Indian citizen:',
      keyPoints: [
        'Right to Equality (समानता का अधिकार): All citizens are equal before law; forbids discrimination.',
        'Right to Freedom (स्वतंत्रता का अधिकार): Freedom of speech, peaceful assembly, movement across India, and choice of occupation.',
        'Right against Exploitation (शोषण के विरुद्ध अधिकार): Bans child labor in factories and forced labor.',
        'Right to Freedom of Religion (धार्मिक स्वतंत्रता): Freedom to follow, practice, and preach any religion.',
        'Cultural & Educational Rights: Protects script, culture, and minority institutions.',
        'Right to Constitutional Remedies (संवैधानिक उपचार): Allows citizens to petition the Supreme Court directly if rights are denied.'
      ],
      highlight: '💡 The Right to Education (RTE) makes free and compulsory schooling a fundamental right for all children aged 6 to 14!'
    },
    {
      title: 'Fundamental Duties of Citizens',
      hindi: 'नागरिकों के 11 मौलिक कर्तव्य',
      tag: 'Civic Responsibilities',
      emoji: '🇮🇳',
      color: '#059669',
      overview: 'Added to remind citizens that rights cannot exist without responsible civic duties towards the country.',
      keyPoints: [
        'Respect the National Flag (Tiranga) and the National Anthem (Jana Gana Mana).',
        'Cherish and follow the noble ideals of our national freedom struggle.',
        'Protect and uphold the sovereignty, unity, and territorial integrity of India.',
        'Protect our natural environment, forests, rivers, wildlife, and have compassion for living creatures.',
        'Safeguard public property (trains, monuments, parks) and abjure violence.'
      ],
      highlight: '💡 A truly great nation is built when citizens practice their duties as passionately as they claim their rights!'
    },
  ];

  // 7. United Nations
  const unitedNationsData = [
    {
      title: 'Birth of the United Nations (UN)',
      hindi: 'संयुक्त राष्ट्र की स्थापना (24 अक्टूबर 1945)',
      tag: 'Global Peacekeeping Body',
      emoji: '🇺🇳',
      color: '#0284C7',
      overview: 'Founded on 24 October 1945 in San Francisco by 51 nations in the aftermath of World War II to save future generations from the scourge of war.',
      keyPoints: [
        '24 October is celebrated every year worldwide as United Nations Day.',
        'Today, 193 sovereign countries are proud member nations of the UN.',
        'Headquarters is located on international territory in New York City, USA.',
        'Primary Objectives: Maintain global peace and security, develop friendly relations among nations, solve international humanitarian problems, and uphold human rights.'
      ],
      highlight: '💡 India was one of the original 51 founding members that signed the historic UN Charter in 1945!'
    },
    {
      title: 'The 6 Principal Organs of the UN',
      hindi: 'संयुक्त राष्ट्र के 6 मुख्य अंग',
      tag: 'Organizational Structure',
      emoji: '🌐',
      color: '#2563EB',
      overview: 'The UN conducts international affairs through six coordinated primary organs:',
      keyPoints: [
        'General Assembly: The world parliament where all 193 member countries have 1 equal vote to discuss international policies.',
        'Security Council: Responsible for maintaining world peace; has 15 members, including 5 Permanent Members with Veto Power (USA, Russia, China, UK, France).',
        'Secretariat: The international administrative staff headed by the Secretary-General.',
        'International Court of Justice (ICJ): The World Court based at The Hague (Netherlands) resolving legal disputes between countries.',
        'Economic & Social Council (ECOSOC): Works to eradicate poverty and promote education and healthcare.'
      ],
      highlight: '💡 UN Peacekeeping Forces ("Blue Helmets") are sent to crisis zones around the world to protect civilians and maintain peace!'
    },
    {
      title: 'Specialized UN Agencies for Humanity',
      hindi: 'मानव कल्याण की प्रमुख एजेंसियां',
      tag: 'Specialized Global Arms',
      emoji: '🤝',
      color: '#0D9488',
      overview: 'Dedicated international bodies addressing health, children’s rights, world heritage, and food security:',
      keyPoints: [
        'UNICEF (UN Children’s Fund): Works in 190+ countries for child nutrition, clean drinking water, disease immunization, and primary education.',
        'WHO (World Health Organization): Coordinates global healthcare, fights epidemics (polio, COVID-19), and sets international medicine standards.',
        'UNESCO: Protects international cultural treasures and World Heritage Sites (e.g. Taj Mahal, Ajanta Caves) and supports science and education.',
        'FAO (Food and Agriculture Organization): Leads international efforts to defeat hunger and modernize agricultural farming.'
      ],
      highlight: '💡 Supported by WHO and UNICEF vaccination programs, India was officially certified completely Polio-Free!'
    },
  ];

  // 8. Global Conservation
  const globalConservationData = [
    {
      title: 'The 3 R’s Formula: Reduce, Reuse, Recycle',
      hindi: '3R का स्वर्णिम नियम: कम उपयोग, पुनः उपयोग, पुनर्चक्रण',
      tag: 'Waste Management',
      emoji: '♻️',
      color: '#059669',
      overview: 'The internationally acclaimed hierarchy for managing waste, conserving finite resources, and preventing planetary pollution.',
      keyPoints: [
        '1. Reduce (कम उपयोग): Buy only what is necessary, turn off taps while brushing teeth, switch off fans when leaving rooms, and eliminate single-use plastic bags.',
        '2. Reuse (पुनः उपयोग): Use washable cloth tote bags for grocery shopping, repurpose glass containers for kitchen storage, and donate outgrown books and toys.',
        '3. Recycle (पुनर्चक्रण): Segregate waste into Green (wet organic compost) and Blue (dry recyclable) bins so paper, plastics, glass, and metal cans can be remanufactured.'
      ],
      highlight: '💡 Recycling just one ton of paper saves 17 mature forest trees and 26,000 liters of fresh water!'
    },
    {
      title: 'Renewable Clean Energy Transition',
      hindi: 'अक्षय हरित ऊर्जा की ओर कदम',
      tag: 'Zero-Emission Power',
      emoji: '☀️',
      color: '#D97706',
      overview: 'Transitioning our energy grid away from polluting fossil fuels (coal, diesel) to infinite, clean, and renewable energy sources.',
      keyPoints: [
        'Solar Energy: Converting radiant sunshine directly into clean electricity through rooftop photovoltaic solar panels.',
        'Wind Power: Large coastal and desert wind turbine farms generating green power without emitting toxic smoke or greenhouse gases.',
        'Hydroelectric Power: Harnessing the rushing kinetic flow of water through dam turbines to generate clean electricity.',
        'Electric Vehicles (EVs): Battery-powered metro trains, e-buses, and electric cars that produce zero harmful tailpipe smoke.'
      ],
      highlight: '💡 India houses the world’s largest solar power parks in Bhadla (Rajasthan) and Pavagada (Karnataka)!'
    },
    {
      title: 'Student Action for a Greener Tomorrow',
      hindi: 'पर्यावरण संरक्षण में हमारी भूमिका',
      tag: 'Everyday Eco-Habits',
      emoji: '🌱',
      color: '#0284C7',
      overview: 'Simple everyday eco-conscious choices made by young students create a massive positive ripple effect for Mother Earth.',
      keyPoints: [
        'Plant native saplings during Van Mahotsav in school and neighbourhood parks to absorb carbon dioxide and cool the air.',
        'Harvest rainwater and fix leaking taps immediately to prevent precious clean water from going down the drain.',
        'Walk, cycle, or take school carpools for short distances instead of motor cars.',
        'Say an absolute "NO" to plastic disposables and practice waste segregation under the Swachh Bharat Abhiyan.'
      ],
      highlight: '💡 Earth does not belong to humans alone; we share this wonderful planet with millions of living plants and animals!'
    },
  ];

  const renderTopicSection = (data, sectionTitle, sectionSubtitle, emoji, accentColor = '#2563EB') => {
    const curIdx = TOPICS.findIndex(t => t.id === selectedTopic) + 1;
    return (
    <View style={styles.contentContainer}>
      <SectionBannerHeader
        emoji={emoji}
        lessonTag={`LESSON ${curIdx} • SOCIAL STUDIES 📚`}
        title={sectionTitle}
        subtitle={sectionSubtitle}
        gradientColors={[accentColor, accentColor]}
        highlightBadge="💡 Tap into key concepts, historical milestones & global facts!"
      />

      {data.map((item, index) => (
        <View key={index} style={[styles.infoCard, { borderLeftColor: item.color || accentColor }]}>
          {/* Tag Pill on top */}
          {item.tag && (
            <View style={styles.tagWrap}>
              <View style={[styles.tagBadge, { backgroundColor: `${item.color || accentColor}15` }]}>
                <Text style={[styles.tagText, { color: item.color || accentColor }]}>🏷️ {item.tag}</Text>
              </View>
            </View>
          )}

          {/* Header Row */}
          <View style={styles.cardHeaderRow}>
            <View style={[styles.emojiWrap, { backgroundColor: `${item.color || accentColor}15` }]}>
              <Text style={styles.infoEmoji}>{item.emoji}</Text>
            </View>
            <View style={styles.headerTitleWrap}>
              <Text style={styles.infoName}>{item.title}</Text>
              {item.hindi && (
                <View style={styles.hindiBadge}>
                  <Text style={styles.hindiBadgeText}>{item.hindi}</Text>
                </View>
              )}
            </View>
          </View>

          {/* Overview Paragraph */}
          <Text style={styles.infoDesc}>{item.overview}</Text>

          {/* Formatted Key Points */}
          {item.keyPoints && item.keyPoints.length > 0 && (
            <View style={styles.pointsContainer}>
              <Text style={styles.pointsHeader}>📌 Key Concepts & Facts:</Text>
              {item.keyPoints.map((pt, pIdx) => (
                <View key={pIdx} style={styles.pointRow}>
                  <Text style={styles.bulletDot}>•</Text>
                  <Text style={styles.pointText}>{pt}</Text>
                </View>
              ))}
            </View>
          )}

          {/* Highlight Callout Box */}
          {item.highlight && (
            <View style={[styles.highlightBox, { borderLeftColor: item.color || accentColor }]}>
              <Text style={styles.highlightText}>{item.highlight}</Text>
            </View>
          )}
        </View>
      ))}
    </View>
  );
  };

    const currentTopic = TOPICS.find((t) => t.id === selectedTopic);
  const currentTopicIndex = TOPICS.findIndex((t) => t.id === selectedTopic);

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
          title={"World Heritage & Civics 🌍"}
          subtitle={"The Globe, Continents, Freedom & United Nations!"}
          levelLabel="CLASS 5"
          onBack={handleBack}
          rightActions={<SubjectHeaderDoneButton classKey="class5" subjectKey="social" subjectName="Class 5 Social Science" />}
          stats={[
            { icon: '', label: '🌍 Our World' },
            { icon: '', label: '🏛️ History & Civics' },
            { icon: '⭐', label: 'Class 5' },
          ]}
        />

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.scrollContent, { paddingBottom: 40 }]}>
          <SubjectProgressBanner classKey="class5" subjectKey="social" subjectName="Social Science" />

          <FadeSlideIn offsetY={10} duration={260}>
          <View style={styles.menuIntroBanner}>
            <Text style={styles.menuIntroEmoji}>🌍✨</Text>
            <View style={styles.menuIntroTextWrap}>
              <Text style={styles.menuIntroTitle}>Social Studies Chapters</Text>
              <Text style={styles.menuIntroSubtitle}>Tap any heading below to open its dedicated learning page:</Text>
            </View>
          </View>
          </FadeSlideIn>

          <View style={styles.headingsCardList}>
            {TOPICS.map((topic, index) => {
              const isLocked = isTopicLocked(index, topic.id);
              const isCompleted = completedTopics.includes(String(topic.id));
              const chipColor = topic.color || '#1E40AF';
              return (
                <FadeSlideIn key={topic.id} delay={index * 45} offsetY={12}><AnimatedPressable scaleTo={0.97}
                  activeOpacity={0.88}
                  onPress={() => {
                    if (isLocked) {
                      const prevTopic = index > 0 ? TOPICS[index - 1] : null;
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
                      <Text style={styles.headingEmoji}>{isLocked ? '🔒' : (topic.emoji || '🌍')}</Text>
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
                        {topic.name}
                      </Text>
                      <Text style={styles.headingDescText}>{topic.desc || `Explore ${topic.name} concepts and world history.`}</Text>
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
                </AnimatedPressable></FadeSlideIn>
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
      {/* Child-friendly LinearGradient Header */}
      <ModernNurseryHeader
          title={"World Heritage & Civics 🌍"}
          subtitle={"The Globe, Continents, Freedom & United Nations!"}
          levelLabel="CLASS 5"
          onBack={handleBack}
          rightActions={<SubjectHeaderDoneButton classKey="class5" subjectKey="social" subjectName="Class 5 Social Science" />}
          stats={[
            { icon: '', label: '🌍 Our World' },
            { icon: '', label: '🏛️ History & Civics' },
            { icon: '⭐', label: 'Class 5' },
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
          <Icon name="arrow-back" size={15} color="#1E40AF" />
          <Text style={[styles.breadcrumbBackPillText, { color: '#1E40AF' }]}>All Headings</Text>
        </TouchableOpacity>
        <Text style={styles.breadcrumbTopicInfo}>
          Heading {currentTopicIndex + 1} of {TOPICS.length}: {currentTopic?.name}
        </Text>
      </View>


      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#2563EB" />}
      >
        <SubjectProgressBanner classKey="class5" subjectKey="social" subjectName="Social Science" />
        {/* Render Topic Content */}
        {selectedTopic === 'world_transport' && renderTopicSection(worldTransportData, 'World Transport Routes & Space Satellites', 'How canals, railways, and orbiting satellites unite planet Earth', '🚢', '#0F766E')}
        {selectedTopic === 'globe_grid' && renderTopicSection(globeGridData, 'The Globe, Latitudes & Longitudes', 'Understanding Earth’s tilted axis, imaginary grid lines, and world time zones', '🌐', '#2563EB')}
        {selectedTopic === 'continents_oceans' && renderTopicSection(continentsOceansData, 'The 7 Continents & 5 Giant Oceans', 'Exploring 29% landmass and 71% lifegiving water covering our blue planet', '🌍', '#0D9488')}
        {selectedTopic === 'climate_zones' && renderTopicSection(climateZonesData, 'Major Heat & Climate Zones of Earth', 'How the curve of Earth and sun angles create distinct temperature belts', '🌡️', '#D97706')}
        {selectedTopic === 'freedom_struggle' && renderTopicSection(freedomStruggleData, 'The Indian Freedom Struggle (1857-1947)', 'The heroic saga of courage, sacrifice, non-violence and triumph against British rule', '⚔️', '#DC2626')}
        {selectedTopic === 'constitution_democracy' && renderTopicSection(constitutionData, 'The Indian Constitution & 3 Organs of Govt', 'The supreme law of India, citizens’ fundamental rights, and pillars of democracy', '⚖️', '#7C3AED')}
        {selectedTopic === 'united_nations' && renderTopicSection(unitedNationsData, 'The United Nations & Global Agencies', 'The premier international forum for world peace, healthcare, and human rights', '🇺🇳', '#0284C7')}
        {selectedTopic === 'global_conservation' && renderTopicSection(globalConservationData, 'Global Environment & Resource Conservation', 'Preserving natural resources, fighting pollution, and adopting sustainable green living', '♻️', '#059669')}

        {selectedTopic && (
          <TopicUnlockBar
            classKey="class5"
            subjectKey="social"
            topicId={selectedTopic}
            topicName={TOPICS.find((t) => t.id === selectedTopic)?.name}
            nextTopicId={
              TOPICS.findIndex((t) => t.id === selectedTopic) < TOPICS.length - 1
                ? TOPICS[TOPICS.findIndex((t) => t.id === selectedTopic) + 1]?.id
                : null
            }
            nextTopicName={
              TOPICS.findIndex((t) => t.id === selectedTopic) < TOPICS.length - 1
                ? TOPICS[TOPICS.findIndex((t) => t.id === selectedTopic) + 1]?.name
                : ''
            }
            isCompleted={completedTopics.includes(String(selectedTopic))}
            isLastTopic={TOPICS.findIndex((t) => t.id === selectedTopic) === TOPICS.length - 1}
            totalTopicsCount={TOPICS.length}
            accentColor={TOPICS.find((t) => t.id === selectedTopic)?.color || '#10B981'}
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
  topicsWrapper: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    elevation: 1,
  },
  topicsScroll: {
    paddingHorizontal: 14,
    gap: 8,
  },
  topicChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  chipEmoji: {
    fontSize: 15,
    marginRight: 6,
  },
  chipText: {
    fontSize: moderateScale(12),
    color: '#475569',
    fontWeight: '700',
  },
  chipTextActive: {
    color: '#FFF',
    fontWeight: '800',
  },
  contentContainer: {
    marginHorizontal: 14,
    marginTop: 14,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 5,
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

  contentHeader: {
    padding: 14,
    borderRadius: 16,
    marginBottom: 16,
    alignItems: 'center',
    borderWidth: 1.5,
  },
  contentTitle: {
    fontSize: moderateScale(16.5),
    fontWeight: '800',
    textAlign: 'center',
  },
  contentSubtitle: {
    fontSize: moderateScale(12),
    color: '#64748B',
    marginTop: 3,
    textAlign: 'center',
    lineHeight: 17,
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    marginBottom: 14,
    borderLeftWidth: 4,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 1.5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  tagWrap: {
    marginBottom: 6,
  },
  tagBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  tagText: {
    fontSize: moderateScale(10.5),
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  emojiWrap: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
    marginTop: 1,
  },
  infoEmoji: {
    fontSize: 20,
  },
  headerTitleWrap: {
    flex: 1,
  },
  infoName: {
    fontSize: moderateScale(15),
    fontWeight: '800',
    color: '#1E293B',
    lineHeight: 20,
  },
  hindiBadge: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginTop: 3,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  hindiBadgeText: {
    fontSize: moderateScale(11),
    color: '#475569',
    fontWeight: '700',
  },
  infoDesc: {
    fontSize: moderateScale(12.5),
    color: '#334155',
    lineHeight: 18,
    marginBottom: 8,
  },
  pointsContainer: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 10,
    marginTop: 4,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  pointsHeader: {
    fontSize: moderateScale(11.5),
    fontWeight: '800',
    color: '#1E293B',
    marginBottom: 6,
  },
  pointRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  bulletDot: {
    fontSize: 14,
    color: '#3B82F6',
    marginRight: 6,
    lineHeight: 18,
  },
  pointText: {
    fontSize: moderateScale(12),
    color: '#475569',
    lineHeight: 17,
    flex: 1,
  },
  highlightBox: {
    backgroundColor: '#FFFBEB',
    borderRadius: 8,
    padding: 9,
    marginTop: 2,
    borderLeftWidth: 3,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  highlightText: {
    fontSize: moderateScale(11.5),
    color: '#92400E',
    fontWeight: '600',
    lineHeight: 16,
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

export default Class5SocialScreen;
