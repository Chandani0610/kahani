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


const MYSELF_POINTS = [
  '🌟 My Name, Age & Class (Class 1)',
  '🏫 My School Name & Favourite Subject',
  '🍎 My Favourite Fruit, Game & Best Friend',
];

const TRANSPORT_MODES = [
  { mode: 'Land Transport', examples: 'Bus 🚌 • Car 🚗 • Train 🚆 • Bicycle 🚲', color: '#0EA5E9' },
  { mode: 'Water Transport', examples: 'Boat ⛵ • Ship 🚢', color: '#14B8A6' },
  { mode: 'Air Transport', examples: 'Aeroplane ✈️ • Helicopter 🚁', color: '#8B5CF6' },
];

const SAFETY_RULES = [
  '🔴 Red Light = STOP • 🟡 Yellow = WAIT • 🟢 Green = GO',
  '🚶 Always cross the road at the Zebra Crossing with an adult.',
  '⚡ Never touch electric switches or sharp scissors alone.',
];

const CLOTHES_SEASONS = [
  '☀️ Summer: Light cotton clothes keep us cool.',
  '❄️ Winter: Woollen sweaters and caps keep us warm.',
  '🌧️ Rainy: Raincoats and umbrellas keep us dry.',
];

const SOCIAL_TOPIC_QUIZ = {
  family: { q: 'Who tells us bedtime stories and loves us?', opts: ['Grandparents 👴👵', 'Strangers'], ans: 'Grandparents 👴👵' },
  home_rooms: { q: 'Where do we cook warm and healthy food?', opts: ['Kitchen 🍳', 'Bedroom 🛏️'], ans: 'Kitchen 🍳' },
  habits: { q: 'What does the GREEN traffic light mean?', opts: ['Stop 🔴', 'Go 🟢', 'Wait 🟡'], ans: 'Go 🟢' },
  school: { q: 'Where do we read story books quietly at school?', opts: ['Library 📚', 'Playground ⚽'], ans: 'Library 📚' },
  community: { q: 'Who grows grains, fruits, and vegetables for us?', opts: ['Farmer 🧑‍🌾', 'Pilot ✈️'], ans: 'Farmer 🧑‍🌾' },
  festivals: { q: 'Which festival is known as the Festival of Lights?', opts: ['Holi 🎨', 'Diwali 🪔'], ans: 'Diwali 🪔' },
};

const DEFAULT_TOPICS = [
  {
    id: 'family',
    name: 'Family',
    hindiName: 'हमारा परिवार',
    icon: 'people',
    emoji: '👨‍👩‍👧‍👦',
    color: '#EF4444',
    gradient: ['#EF4444', '#DC2626'],
    title: 'Our Sweet Family (हमारा प्यारा परिवार)',
    description: 'Learn about our loving parents, siblings and grandparents who care for us.',
    highlight: 'Family Members • Love & Care • Bedtime Tales',
  },
  {
    id: 'home_rooms',
    name: 'My Home',
    hindiName: 'मेरा प्यारा घर',
    icon: 'home',
    emoji: '🏡',
    color: '#8B5CF6',
    gradient: ['#8B5CF6', '#7C3AED'],
    title: 'Rooms in My Home (मेरा प्यारा घर)',
    description: 'Explore the rooms of our home: living room, kitchen, bedroom and garden.',
    highlight: '7 Rooms in Home • Cleanliness • Daily Living',
  },
  {
    id: 'habits',
    name: 'Good Habits',
    hindiName: 'अच्छी आदतें',
    icon: 'auto-awesome',
    emoji: '✨',
    color: '#10B981',
    gradient: ['#10B981', '#059669'],
    title: 'Magic Words & Habits (जादुई शब्द व अच्छी आदतें)',
    description: 'Master 4 magic words (Please, Thank You, Sorry, Excuse Me) and healthy habits.',
    highlight: '4 Magic Words • Hygiene • Sharing & Politeness',
  },
  {
    id: 'school',
    name: 'School',
    hindiName: 'हमारा स्कूल',
    icon: 'school',
    emoji: '🏫',
    color: '#0EA5E9',
    gradient: ['#0EA5E9', '#0284C7'],
    title: 'Our Happy School (हमारा सुंदर स्कूल)',
    description: 'Discover teachers, classroom, library, playground and friends at school.',
    highlight: 'Classroom & Library • Fun Playground • Teachers',
  },
  {
    id: 'community',
    name: 'Helpers',
    hindiName: 'हमारे मददगार',
    icon: 'location-city',
    emoji: '👥',
    color: '#059669',
    gradient: ['#059669', '#047857'],
    title: 'Community Helpers (हमारे मददगार)',
    description: 'Meet community helpers: doctors, police, firefighters, farmers and drivers.',
    highlight: '6 Community Helpers • Service • Respect & Gratitude',
  },
  {
    id: 'festivals',
    name: 'Festivals',
    hindiName: 'त्योहारों की खुशियाँ',
    icon: 'celebration',
    emoji: '🎉',
    color: '#F59E0B',
    gradient: ['#F59E0B', '#D97706'],
    title: 'Joyful Festivals (त्योहारों की खुशियाँ)',
    description: 'Celebrate Indian festivals of light, colors, brotherhood and freedom.',
    highlight: 'Diwali, Holi, Eid, Christmas • Unity & Joy • Sweets',
  },
];

const DEFAULT_ROOMS = [
  { name: 'Living Room (बैठक)', emoji: '🛋️', role: 'Where our whole family sits together, talks and watches cartoon! (मेहमानों के बैठने का कमरा)', color: '#0EA5E9' },
  { name: 'Kitchen (रसोई घर)', emoji: '🍳', role: 'Where mummy and daddy cook warm, delicious and healthy meals! (स्वादिष्ट खाना पकाने की जगह)', color: '#EF4444' },
  { name: 'Bedroom (शयन कक्ष)', emoji: '🛏️', role: 'Where we sleep peacefully at night and dream sweet dreams! (सोने और आराम करने का कमरा)', color: '#8B5CF6' },
  { name: 'Dining Room (भोजन कक्ष)', emoji: '🍽️', role: 'Where all family members sit at the table and enjoy meals! (साथ मिलकर खाना खाने का स्थान)', color: '#F59E0B' },
  { name: 'Bathroom (स्नानघर)', emoji: '🚿', role: 'Where we brush our teeth, take a bubbly bath and wash hands! (नहाने और स्वच्छता का कमरा)', color: '#10B981' },
  { name: 'Study Room (पढ़ाई का कमरा)', emoji: '📖', role: 'Where we do our school homework, draw pictures and read! (शांति से पढ़ाई करने का कमरा)', color: '#EC4899' },
  { name: 'Balcony / Garden (बगीचा)', emoji: '🪴', role: 'Where fresh cool breeze blows and pretty potted flowers bloom! (खुली ताज़ी हवा और पौधे)', color: '#14B8A6' },
];

const DEFAULT_HABITS = [
  { name: '"Thank You" (धन्यवाद)', emoji: '🙏', role: 'Say this magic word whenever someone helps you or gives a gift! (मदद मिलने पर बोलें)', color: '#10B981' },
  { name: '"Please" (कृपया)', emoji: '🤲', role: 'Always say "Please" politely when asking for help or an item! (कुछ मांगते समय बोलें)', color: '#0EA5E9' },
  { name: '"Sorry" (माफ़ कीजिए)', emoji: '🥺', role: 'Say "Sorry" bravely if you make a mistake or accidentally hurt someone! (गलती होने पर बोलें)', color: '#EF4444' },
  { name: '"Excuse Me" (सुनिए)', emoji: '🙋', role: 'Say when you need to pass through, sneeze or politely get attention! (बात शुरू करने से पहले)', color: '#8B5CF6' },
  { name: 'Brush Twice a Day', emoji: '🪥', role: 'Brush in the morning and before sleeping for shiny white teeth! (दिन में दो बार ब्रश करें)', color: '#38BDF8' },
  { name: 'Wash Hands (हाथ धोना)', emoji: '🧼', role: 'Wash hands with soap before eating food and after playing outside! (कीटाणुओं से बचाव)', color: '#F59E0B' },
  { name: 'Early to Bed & Rise', emoji: '⏰', role: 'Sleep early at night and wake up early with a cheerful morning smile! (स्वस्थ और चुस्त रहने के लिए)', color: '#F97316' },
  { name: 'Share with Friends', emoji: '🤝', role: 'Sharing crayons and toys makes playtime double the happiness! (बांटने से खुशियां बढ़ती हैं)', color: '#EC4899' },
];

const DEFAULT_FAMILY = [
  { name: 'Father (पिताजी)', emoji: '👨', role: 'Loves us and guides our family with care! (प्यार और सहारा)', color: '#EF4444' },
  { name: 'Mother (माताजी)', emoji: '👩', role: 'Cooks yummy food and hugs us tight! (ममता और दुलार)', color: '#F97316' },
  { name: 'Brother (भाई)', emoji: '👦', role: 'Plays board games and shares toys! (मज़ेदार खेल का साथी)', color: '#F59E0B' },
  { name: 'Sister (दीदी/बहन)', emoji: '👧', role: 'Helps with drawings and sings sweet songs! (प्यारी सहेली)', color: '#EC4899' },
  { name: 'Grandfather (दादाजी)', emoji: '👴', role: 'Tells bedtime fairy tales and takes us to park! (रोचक कहानियों का पिटारा)', color: '#10B981' },
  { name: 'Grandmother (दादीजी)', emoji: '👵', role: 'Gives sweet laddoos and endless blessings! (स्नेह और प्यार)', color: '#8B5CF6' },
];

const DEFAULT_SCHOOL = [
  { name: 'Teacher (गुरुजी / मैडम)', emoji: '👩‍🏫', role: 'Teaches us reading, writing and good manners! (ज्ञान की रोशनी)', color: '#0EA5E9' },
  { name: 'Principal (प्रधानाचार्य)', emoji: '👨‍💼', role: 'Guides our school and cares for every child! (स्कूल के मार्गदर्शक)', color: '#3B82F6' },
  { name: 'Classroom (कक्षा)', emoji: '🏫', role: 'Where we sit, learn, recite poems and laugh! (सीखने की सुंदर जगह)', color: '#10B981' },
  { name: 'Library (पुस्तकालय)', emoji: '📚', role: 'Full of colourful picture books and story tales! (सपनों की किताबें)', color: '#F59E0B' },
  { name: 'Playground (खेल का मैदान)', emoji: '⚽', role: 'Where we run, swing, kick balls and cheer! (झूले और खेलकूद)', color: '#EC4899' },
  { name: 'Water Cooler & Tiffin', emoji: '🍱', role: 'Where we share sweet snacks with best friends! (लंच बॉक्स और पानी)', color: '#14B8A6' },
];

const DEFAULT_COMMUNITY = [
  { name: 'Doctor (डॉक्टर)', emoji: '👨‍⚕️', role: 'Cures fevers and keeps our smiles bright! (सेहत के रखवाले)', color: '#0EA5E9' },
  { name: 'Police Officer (पुलिस)', emoji: '👮', role: 'Protects our town and keeps everybody safe! (सुरक्षा के पहरेदार)', color: '#3B82F6' },
  { name: 'Firefighter (दमकल कर्मी)', emoji: '🧑‍🚒', role: 'Bravely sprays water to put out dangerous fire! (वीर और साहसी)', color: '#EF4444' },
  { name: 'Farmer (किसान भाई)', emoji: '🧑‍🌾', role: 'Grows sweet wheat, juicy fruits and crunchy veggies! (अन्नदाता)', color: '#10B981' },
  { name: 'Bus Driver (ड्राइवर)', emoji: '🚌', role: 'Drives us safely to school every morning! (सुरक्षित सफ़र)', color: '#F59E0B' },
  { name: 'Sweeper / Cleaner', emoji: '🧹', role: 'Keeps our streets clean, neat and hygienic! (स्वच्छता के दूत)', color: '#8B5CF6' },
];

const DEFAULT_FESTIVALS = [
  { name: 'Diwali (दीपावली)', emoji: '🪔', role: 'Festival of sparkling diyas, rangoli and sweets! (रोशनी का त्योहार)', color: '#F59E0B' },
  { name: 'Holi (होली)', emoji: '🎨', role: 'Joyous splash of bright colours and gulal! (रंगों का उल्लास)', color: '#EC4899' },
  { name: 'Eid (ईद)', emoji: '🌙', role: 'Sharing sweet sewaiyan and warm hugs of brotherhood! (प्यार और भाईचारा)', color: '#10B981' },
  { name: 'Christmas (क्रिसमस)', emoji: '🎄', role: 'Santa Claus, twinkling stars and sweet cakes! (खुशियों की सौगात)', color: '#EF4444' },
  { name: 'Independence Day', emoji: '🇮🇳', role: 'Tricolor flag hoisting and patriotic songs! (तिरंगे की शान - 15 अगस्त)', color: '#F97316' },
  { name: 'Raksha Bandhan', emoji: '🏵️', role: 'Sisters tie sacred threads of love to brothers! (भाई-बहन का अटूट प्यार)', color: '#8B5CF6' },
];

const DID_YOU_KNOW = {
  family: '👨‍👩‍👧‍👦 Family is our superhero team! Helping mummy and daddy makes home the happiest place!',
  home_rooms: '🏡 A neat and tidy home keeps everyone healthy and happy! Always put toys back in their place!',
  habits: '✨ The 4 magic words (Please, Thank You, Sorry, Excuse Me) open every golden door of friendship!',
  school: '🏫 In school, every new day brings a new adventure, cheerful friends and fun stories!',
  community: '👥 Always say "Thank You" with a smile to our helpers, drivers and sweepers!',
  festivals: '🎉 All festivals teach us to love each other, share sweets and spread happiness!',
};

const SectionBannerHeader = ({ emoji, lessonTag, title, subtitle, gradientColors, highlightBadge }) => (
  <LinearGradient
    colors={gradientColors || ['#EA580C', '#F97316']}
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

const Class1SocialScreen = ({ navigation, route }) => {
  const { statusBarHeight, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const [selectedTopic, setSelectedTopic] = useState(route?.params?.topicId || null);
  const [socQuizAns, setSocQuizAns] = useState({});
  const [expandedItem, setExpandedItem] = useState(null);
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
      classProgressService.getTopicContentProgress('class1', 'social', selectedTopic).then(prog => {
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

  const [activeSocialItem, setActiveSocialItem] = useState(null);

  const handleExploreItem = (topicId, index, item, total) => {
    Vibration.vibrate(10);
    setActiveSocialItem(item);
    // Sound silenced per user request
    setExploredItems(prev => {
      const current = prev[topicId] || [];
      if (current.includes(index)) return prev;
      const updated = [...current, index];
      classProgressService.recordTopicContentProgress('class1', 'social', topicId, index, total);
      return { ...prev, [topicId]: updated };
    });
  };
  const [refreshing, setRefreshing] = useState(false);
  const [dataByTopic, setDataByTopic] = useState({
    family: DEFAULT_FAMILY,
    home_rooms: DEFAULT_ROOMS,
    habits: DEFAULT_HABITS,
    school: DEFAULT_SCHOOL,
    community: DEFAULT_COMMUNITY,
    festivals: DEFAULT_FESTIVALS,
  });

  const loadSocialData = useCallback(() => {
    setDataByTopic({
      family: DEFAULT_FAMILY,
      home_rooms: DEFAULT_ROOMS,
      habits: DEFAULT_HABITS,
      school: DEFAULT_SCHOOL,
      community: DEFAULT_COMMUNITY,
      festivals: DEFAULT_FESTIVALS,
    });
  }, []);

  useEffect(() => {
    loadSocialData();
  }, [loadSocialData]);

  // Load completed topics on mount
  useEffect(() => {
    let isMounted = true;
    classProgressService.getCompletedTopics('class1', 'social').then((topics) => {
      if (isMounted && Array.isArray(topics)) {
        setCompletedTopics(topics);
      }
    });
    return () => { isMounted = false; };
  }, []);
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    Vibration.vibrate(8);
    await loadSocialData();
    setRefreshing(false);
  }, [loadSocialData]);


  const isTopicLocked = (index, topicId) => {
    if (index === 0) return false;
    const tid = String(topicId);
    if (completedTopics.includes(tid)) return false;
    const prevTopic = DEFAULT_TOPICS[index - 1];
    if (!prevTopic) return false;
    return !completedTopics.includes(String(prevTopic.id));
  };
  const renderTopic = (topicId) => {
    const topicConfig = DEFAULT_TOPICS.find((t) => t.id === topicId) || {};
    const title = topicConfig.title || topicId;
    const color = topicConfig.color || '#F97316';
    const data = dataByTopic[topicId] || [];
    const funFact = DID_YOU_KNOW[topicId] || 'Learning together helps us grow!';
    const topicIdx = DEFAULT_TOPICS.findIndex(t => t.id === topicId) + 1;

    return (
      <View style={styles.contentContainer}>
        <SectionBannerHeader
          emoji={topicConfig.emoji || '🏡'}
          lessonTag={`LESSON ${topicIdx} • ${(topicConfig.name || '').toUpperCase()} ✨`}
          title={title}
          subtitle="Tap each card below to explore and learn with fun!"
          gradientColors={[color, color]}
          highlightBadge={funFact}
        />

        {/* Interactive Spotlight Card */}
        {activeSocialItem && (
          <View style={[styles.socialSpotlightCard, { borderColor: `${color}40` }]}>
            <View style={[styles.socialSpotlightEmojiWrap, { backgroundColor: `${color}20` }]}>
              <Text style={{ fontSize: 34 }}>{activeSocialItem.emoji}</Text>
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.socialSpotlightTitle}>{activeSocialItem.name}</Text>
              <Text style={styles.socialSpotlightRole}>{activeSocialItem.role}</Text>
            </View>

          </View>
        )}

        {data.map((item, index) => {
          const itemColor = item.color || color;
          const isExp = expandedItem === `${topicId}_${index}`;
          const isExplored = (exploredItems[topicId] || []).includes(index);
          const isSelected = activeSocialItem?.name === item.name;
          return (
            <TouchableOpacity
              key={index}
              activeOpacity={0.88}
              onPress={() => {
                handleExploreItem(topicId, index, item, data.length);
                setExpandedItem(isExp ? null : `${topicId}_${index}`);
              }}
              style={[
                styles.infoCard,
                { borderLeftColor: itemColor },
                isExplored && { backgroundColor: '#F0FDF4', borderColor: '#86EFAC' },
                isSelected && { borderWidth: 2, borderColor: itemColor, transform: [{ scale: 1.01 }] },
              ]}
            >
              <View style={styles.cardHeaderRow}>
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
                  <Text style={styles.infoRole}>{item.role}</Text>
                </View>
                <Icon
                  name={isExp ? 'keyboard-arrow-up' : 'keyboard-arrow-down'}
                  size={24}
                  color={itemColor}
                />
              </View>
              {isExp && (
                <View style={[styles.interactiveBox, { backgroundColor: `${itemColor}10`, borderColor: `${itemColor}30` }]}>
                  <Text style={[styles.interactiveText, { color: itemColor }]}>
                    🌟 Wonderful! Practice this habit every day with family and teachers!
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}

        <View style={[styles.funFactBox, { backgroundColor: `${color}15`, borderColor: `${color}40` }]}>
          <View style={styles.funFactHeader}>
            <Text style={styles.funFactIcon}>💡</Text>
            <Text style={[styles.funFactTitle, { color }]}>Golden Moral Rule!</Text>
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
          title={"Happy World & Family"}
          subtitle={"Family, School, Helpers & Festivals!"}
          levelLabel="CLASS 1"
          onBack={() => {
                Vibration.vibrate(10);
                navigation.goBack();
              }}
          rightActions={<SubjectHeaderDoneButton classKey="class1" subjectKey="social" subjectName="Class 1 Social" />}
          stats={[
            { icon: '', label: '🌍 Our World' },
            { icon: '', label: '🏛️ History & Civics' },
            { icon: '⭐', label: 'Class 1' },
          ]}
        />

        <ScrollView
          contentContainerStyle={[styles.scrollContent, { paddingBottom: 40 }]}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#F97316']} />}
        >
          <SubjectProgressBanner classKey="class1" subjectKey="social" subjectName="Social Science" />

          {/* Section Heading Banner */}
          <FadeSlideIn offsetY={10} duration={260}>
          <View style={styles.menuIntroBanner}>
            <Text style={styles.menuIntroEmoji}>🌍✨</Text>
            <View style={styles.menuIntroTextWrap}>
              <Text style={styles.menuIntroTitle}>Social Science Chapters</Text>
              <Text style={styles.menuIntroSubtitle}>
                Tap any heading below to open its dedicated learning page:
              </Text>
            </View>
          </View>
          </FadeSlideIn>

          {/* 6 Main Headings Cards */}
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
            keyword="Social"
            subtitle="with Joy!"
            rightEmoji="🌍"
            style={{ marginTop: 16, marginBottom: 8 }}
          />
        </ScrollView>
      </View>
    );
  }

  // ==============================================================
  // PAGE 2: DEDICATED SOCIAL SCIENCE DETAIL PAGE (when a topic is open)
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
          rightActions={<SubjectHeaderDoneButton classKey="class1" subjectKey="social" subjectName="Class 1 Social" />}
          stats={[
            { icon: '', label: '🌍 Our World' },
            { icon: '', label: '🏛️ History & Civics' },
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
          <Icon name="arrow-back" size={15} color="#EA580C" />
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

        {selectedTopic === 'family' && (
          <View style={styles.evsExtraCard}>
            <Text style={styles.evsExtraTitle}>🧒 Myself (About Me)</Text>
            {MYSELF_POINTS.map((pt) => (
              <Text key={pt} style={styles.evsBulletText}>{pt}</Text>
            ))}
          </View>
        )}

        {selectedTopic === 'habits' && (
          <View style={styles.evsExtraCard}>
            <Text style={styles.evsExtraTitle}>🚦 Safety Rules & Clothes by Season</Text>
            {SAFETY_RULES.map((sr) => (
              <Text key={sr} style={styles.evsBulletText}>{sr}</Text>
            ))}
            <Text style={[styles.evsExtraTitle, { marginTop: 8 }]}>👕 Clothes We Wear</Text>
            {CLOTHES_SEASONS.map((cl) => (
              <Text key={cl} style={styles.evsBulletText}>{cl}</Text>
            ))}
          </View>
        )}

        {selectedTopic === 'community' && (
          <View style={styles.evsExtraCard}>
            <Text style={styles.evsExtraTitle}>🚌 Means of Transport</Text>
            {TRANSPORT_MODES.map((tr) => (
              <View key={tr.mode} style={[styles.evsTransportRow, { borderLeftColor: tr.color }]}>
                <Text style={[styles.evsTransportTitle, { color: tr.color }]}>{tr.mode}</Text>
                <Text style={styles.evsBulletText}>{tr.examples}</Text>
              </View>
            ))}
          </View>
        )}

        {SOCIAL_TOPIC_QUIZ[selectedTopic] && (() => {
          const qz = SOCIAL_TOPIC_QUIZ[selectedTopic];
          const picked = socQuizAns[selectedTopic];
          const ok = picked === qz.ans;
          return (
            <View style={styles.evsExtraCard}>
              <Text style={styles.evsExtraTitle}>🧠 Quick EVS Check</Text>
              <Text style={styles.evsQuizQ}>{qz.q}</Text>
              <View style={styles.evsQuizOpts}>
                {qz.opts.map((opt) => (
                  <TouchableOpacity
                    key={opt}
                    style={[styles.evsQuizBtn, picked === opt && { backgroundColor: ok ? '#10B981' : '#EF4444' }]}
                    onPress={() => { Vibration.vibrate(8); setSocQuizAns((prev) => ({ ...prev, [selectedTopic]: opt })); }}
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
          subjectKey="social"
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
            label: 'lessons explored',
          }}
          lockReason="Tap and learn all lessons above to complete this topic!"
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
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  interactiveBox: {
    marginTop: 8,
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  interactiveText: {
    fontSize: moderateScale(11.5),
    fontWeight: '700',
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
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    paddingVertical: 12,
    paddingHorizontal: 10,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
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
    marginRight: 10,
  },
  topicName: {
    color: '#475569',
    fontSize: moderateScale(13),
    fontWeight: '700',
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
    fontSize: moderateScale(16.5),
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
  infoRole: {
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
  socialSpotlightCard: {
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
  socialSpotlightEmojiWrap: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  socialSpotlightRole: {
    fontSize: moderateScale(12.5),
    color: '#475569',
    lineHeight: 17,
  },
  socialSpotlightAudioBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 14,
    gap: 4,
  },
  socialSpotlightAudioText: {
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
    borderColor: '#FED7AA',
    gap: 6,
  },
  evsExtraTitle: {
    fontSize: 15.5,
    fontWeight: '900',
    color: '#9A3412',
  },
  evsBulletText: {
    fontSize: 13,
    color: '#334155',
    lineHeight: 19,
    fontWeight: '600',
  },
  evsTransportRow: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 10,
    borderLeftWidth: 4,
    marginTop: 4,
  },
  evsTransportTitle: {
    fontSize: 14,
    fontWeight: '900',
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
    marginTop: 4,
  },
  evsQuizBtn: {
    flex: 1,
    minWidth: 110,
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

export default Class1SocialScreen;