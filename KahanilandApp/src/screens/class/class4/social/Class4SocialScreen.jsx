import SoundHelper from '../../../../utils/SoundHelper';
import classProgressService from '../../../../services/classProgressService';
import SubjectHeaderDoneButton from '../../../../components/SubjectHeaderDoneButton';
import ModernNurseryHeader from '../../../../components/ModernNurseryHeader';
import MascotFooterBanner from '../../../../components/MascotFooterBanner';
import SubjectProgressBanner from '../../../../components/SubjectProgressBanner';
import TopicUnlockBar from '../../../../components/TopicUnlockBar';
import { AnimatedPressable, FadeSlideIn } from '../../../../components/AnimatedUI';
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Vibration,
  StatusBar,
  BackHandler,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useScreenInsets } from '../../../../hooks/useScreenInsets';
import { moderateScale } from '../../../../utils/responsive';


const Class4SocialScreen = ({ navigation, route }) => {
  const { statusBarHeight, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const [selectedTopic, setSelectedTopic] = useState(route?.params?.topicId || null);
  const [completedTopics, setCompletedTopics] = useState([]);

  // Load completed topics on mount
  useEffect(() => {
    let isMounted = true;
    classProgressService.getCompletedTopics('class4', 'social').then((topics) => {
      if (isMounted && Array.isArray(topics)) {
        setCompletedTopics(topics);
      }
    });
    return () => {
      isMounted = false;
    };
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
    Vibration.vibrate(10);
    navigation.goBack();
  };

  const topics = [
    { id: 'minerals_energy', name: 'Minerals & Energy', emoji: '⛏️', icon: 'diamond', color: '#D97706' },
    { id: 'climate_india', name: 'Climate & Monsoon', emoji: '🌧️', icon: 'cloud', color: '#0284C7' },
    { id: 'physical_divisions', name: 'Physical Divisions', emoji: '🏔️', icon: 'terrain', color: '#10B981' },
    { id: 'states_capitals', name: 'States & UTs', emoji: '🏛️', icon: 'location-city', color: '#0EA5E9' },
    { id: 'soils_forests', name: 'Soils & Forests', emoji: '🌾', icon: 'nature', color: '#059669' },
    { id: 'rivers_crops', name: 'Rivers & Crops', emoji: '🌊', icon: 'water', color: '#06B6D4' },
    { id: 'local_governance', name: 'Local Governance', emoji: '🏢', icon: 'account-balance', color: '#F59E0B' },
    { id: 'culture_festivals', name: 'Culture & Heritage', emoji: '🎭', icon: 'celebration', color: '#EC4899' },
    { id: 'transport_comm', name: 'Transport & Post', emoji: '🚂', icon: 'directions-bus', color: '#8B5CF6' },
    { id: 'national_symbols', name: 'National Pride', emoji: '🇮🇳', icon: 'flag', color: '#EF4444' },
  ];

  // 1. Minerals & Energy Resources of India (Class 4 Core Social Studies)
  const mineralsEnergy = [
    {
      name: 'Metallic Minerals',
      hindi: 'धात्विक खनिज',
      emoji: '⛏️',
      desc: 'Iron ore is mined in Odisha, Jharkhand and Chhattisgarh to manufacture steel; Bauxite makes lightweight aluminium; Copper is vital for electrical wiring and motors.',
      fact: "India is one of the top producers of iron ore in the world, supplying steel for bridges, trains and skyscrapers!",
      color: '#D97706',
    },
    {
      name: 'Coal (Black Diamond)',
      hindi: 'कोयला (काला हीरा)',
      emoji: '🪨',
      desc: 'Major fossil fuel mined in Jharia and Bokaro (Jharkhand), and Raniganj (West Bengal). Used to generate steam electricity in massive thermal power plants.',
      fact: "Coal is nicknamed 'Black Diamond' because of its immense value in providing electricity and running industrial factories.",
      color: '#4B5563',
    },
    {
      name: 'Petroleum & Natural Gas',
      hindi: 'खनिज तेल व प्राकृतिक गैस',
      emoji: '🛢️',
      desc: 'Liquid mineral oil refined into petrol, diesel, kerosene and LPG cooking gas. Drilled offshore at Mumbai High in the Arabian Sea and Digboi in Assam.',
      fact: "Digboi in Assam is India's oldest operating oil refinery, running continuously for well over 100 years!",
      color: '#059669',
    },
    {
      name: 'Clean Renewable Energy Sources',
      hindi: 'नवीकरणीय स्वच्छ ऊर्जा',
      emoji: '☀️',
      desc: 'Solar parks in Rajasthan, wind turbine farms in Tamil Nadu and Gujarat harness endless sunshine and ocean breezes without polluting our clean air!',
      fact: "Solar energy and wind energy never run out, making them nature's gift for a pollution-free future.",
      color: '#F59E0B',
    },
  ];

  // 2. Climate & Monsoons of India
  const climateIndia = [
    {
      name: 'Weather vs Climate',
      hindi: 'मौसम बनाम जलवायु',
      emoji: '🌡️',
      desc: 'Weather is day-to-day atmospheric conditions (cloudy, sunny, rainy today). Climate is the average weather pattern of a region recorded over 30 to 35 long years.',
      fact: 'Weather can change within just a few hours, while climate remains steady for generations!',
      color: '#0284C7',
    },
    {
      name: 'South-West Monsoon Winds',
      hindi: 'दक्षिण-पश्चिम मानसून',
      emoji: '🌧️',
      desc: 'Moisture-laden winds blow from the Arabian Sea and Bay of Bengal across India from June to September, bringing lifegiving rainfall for agriculture.',
      fact: 'Mawsynram in Meghalaya receives the highest annual rainfall in the entire world thanks to monsoon winds!',
      color: '#2563EB',
    },
    {
      name: 'Summer Winds: The Hot Loo',
      hindi: 'गर्म हवाएं (लू)',
      emoji: '🔥',
      desc: 'In May and June, scorching, dry, dusty winds blow during afternoon hours across northern plains. Children drink sweet raw mango Aam Panna to stay hydrated.',
      fact: 'Aam Panna and cool watermelon slices protect our bodies from dehydration during harsh summer months.',
      color: '#DC2626',
    },
    {
      name: 'Western Disturbances in Winter',
      hindi: 'शीतकालीन वर्षा व बर्फबारी',
      emoji: '❄️',
      desc: 'Cyclonic winds from the Mediterranean Sea bring light winter rain to northern plains and heavy snowfall in Himalayas, highly beneficial for winter wheat.',
      fact: 'Winter rainfall is called Mawath in northern India and is considered liquid gold for the wheat crop!',
      color: '#0D9488',
    },
  ];

  // 3. Physical Divisions of India
  const physicalDivisions = [
    {
      name: 'The Northern Mountains',
      hindi: 'हिमालय पर्वत श्रृंखला',
      emoji: '🏔️',
      desc: 'Extends from Kashmir to Arunachal Pradesh in three giant snowy ranges: Himadri (snow peaks), Himachal (pine valleys), and Shiwalik (foothills). Feeds holy rivers!',
      fact: 'Mount Everest (8,848m) and Kanchenjunga crown this majestic Himalayan fortress protecting India.',
      color: '#10B981',
    },
    {
      name: 'The Northern Fertile Plains',
      hindi: 'उत्तर के उपजाऊ मैदान',
      emoji: '🌾',
      desc: 'Rich alluvial soil brought down by Ganga, Yamuna, and Brahmaputra rivers. Known as the Food Bowl of India because of bumper crops of wheat, rice and sugarcane.',
      fact: 'Flat terrain and abundant fresh water make the Northern Plains the most populous and fertile region of India.',
      color: '#059669',
    },
    {
      name: 'The Great Indian Desert',
      hindi: 'थार रेगिस्तान',
      emoji: '🏜️',
      desc: 'Located in western Rajasthan with yellow sand dunes, warm sunshine, and cool starry nights. The friendly camel is celebrated as the Ship of the Desert!',
      fact: 'Camels have padded feet and store water to travel effortlessly across desert dunes without sinking in sand.',
      color: '#F59E0B',
    },
    {
      name: 'The Southern Plateau',
      hindi: 'दक्कन का पठार',
      emoji: '⛰️',
      desc: 'A large triangular elevated landmass bounded by the Western and Eastern Ghats. Rich in cotton-growing black soil, gold mines, and breathtaking waterfalls.',
      fact: 'The Deccan Plateau is one of the oldest and most stable geological landforms on the surface of the Earth!',
      color: '#EF4444',
    },
    {
      name: 'The Coastal Plains & Coral Islands',
      hindi: 'तटीय मैदान व द्वीप समूह',
      emoji: '🏝️',
      desc: 'Palm-fringed coastal beaches along the Arabian Sea and Bay of Bengal. Two beautiful island jewels: Andaman & Nicobar, and Lakshadweep Islands!',
      fact: 'Lakshadweep Islands are made entirely of tiny living coral animal deposits called atolls in the Arabian Sea.',
      color: '#0EA5E9',
    },
  ];

  // 4. States & UTs
  const statesAndUTs = [
    {
      name: '28 States & 8 Union Territories',
      hindi: '28 राज्य व 8 केंद्र शासित प्रदेश',
      emoji: '🏛️',
      desc: 'India is a vast democratic republic divided into 28 states and 8 union territories for smooth, caring administration and regional development.',
      fact: 'Each state has its own unique language, traditional attire, festivals and local state capital.',
      color: '#0EA5E9',
    },
    {
      name: 'New Delhi (National Capital)',
      hindi: 'राष्ट्रीय राजधानी क्षेत्र (दिल्ली)',
      emoji: '🇮🇳',
      desc: 'The seat of the Central Government featuring Rashtrapati Bhavan, Parliament House (Sansad Bhavan), and the historic India Gate memorial.',
      fact: 'The President, Prime Minister, and Supreme Court justices all reside and work in New Delhi.',
      color: '#EF4444',
    },
    {
      name: 'Largest & Smallest States',
      hindi: 'क्षेत्रफल व आकार',
      emoji: '📏',
      desc: 'Rajasthan is the largest state by area with desert forts; Goa is the smallest and cutest coastal state famous for sandy beaches and historic churches.',
      fact: 'Uttar Pradesh is the most populous state, while Sikkim is the least populous and cleanest organic state.',
      color: '#F59E0B',
    },
    {
      name: 'Seven Sisters of Northeast',
      hindi: 'पूर्वोत्तर की सात बहनें',
      emoji: '🌸',
      desc: 'Assam, Meghalaya, Tripura, Mizoram, Manipur, Nagaland, and Arunachal Pradesh renowned for lush green tea gardens, orchids, and living root bridges.',
      fact: 'Meghalaya means Abode of Clouds in Sanskrit because gentle white clouds float right through hillside homes!',
      color: '#10B981',
    },
  ];

  // 5. Soils & Forests
  const soilsAndForests = [
    {
      name: 'Alluvial Soil',
      hindi: 'जलोढ़ मिट्टी',
      emoji: '🌾',
      desc: 'Extremely fertile silt and clay deposited by flowing rivers in northern and coastal plains. Ideal for bumper harvests of rice, wheat, pulses and sugarcane.',
      fact: 'Alluvial soil gets naturally replenished every year by river flood silts, making artificial fertilizers unnecessary.',
      color: '#059669',
    },
    {
      name: 'Black Soil (Lava Soil)',
      hindi: 'काली मिट्टी (रेगुर)',
      emoji: '🌱',
      desc: 'Formed from weathered volcanic lava basalt rocks in the Deccan Plateau. Famous for retaining moisture and growing bumper cotton and soybean crops.',
      fact: 'Black soil develops deep natural cracks during hot summer, which allows the soil to naturally aerate itself!',
      color: '#10B981',
    },
    {
      name: 'Red & Laterite Soil',
      hindi: 'लाल व लैटेराइट मिट्टी',
      emoji: '🧱',
      desc: 'Rich in iron oxides which impart a warm red tone. Excellent for growing millets, tea, coffee, rubber, and delicious roasted cashew nuts.',
      fact: 'Laterite bricks are cut directly from soft wet red soil and harden like stone in sunshine to build homes.',
      color: '#EF4444',
    },
    {
      name: 'Evergreen vs Deciduous Forests',
      hindi: 'सदाबहार व पतझड़ वन',
      emoji: '🌳',
      desc: 'Evergreen forests stay green year-round in heavy rain zones (Western Ghats). Deciduous (Monsoon) forests shed leaves in dry summer (Teak, Sal, Sandalwood).',
      fact: 'Teak and Sal wood from deciduous forests are renowned across the world for making sturdy furniture that lasts decades.',
      color: '#059669',
    },
  ];

  // 6. Rivers & Agriculture
  const riversAndAgriculture = [
    {
      name: 'Himalayan Snow-Fed Rivers',
      hindi: 'सदाबहार हिमनद नदियां',
      emoji: '🌊',
      desc: 'Perennial rivers like Ganga, Yamuna, and Brahmaputra originate from melting mountain glaciers (Gangotri, Yamunotri) and flow with pure water all year.',
      fact: 'The Ganga river basin supports more than 400 million people with drinking water, irrigation and fish farming.',
      color: '#06B6D4',
    },
    {
      name: 'Peninsular Rain-Fed Rivers',
      hindi: 'प्रायद्वीपीय मौसमी नदियां',
      emoji: '🛶',
      desc: 'Godavari (Dakshin Ganga), Krishna, Kaveri, Narmada, and Tapi depend on monsoon rain showers and flow through scenic Deccan Plateau valleys.',
      fact: 'Godavari is the longest river in Peninsular India, stretching over 1,465 kilometers into the Bay of Bengal.',
      color: '#0EA5E9',
    },
    {
      name: 'Kharif vs Rabi Crops',
      hindi: 'खरीफ व रबी की फसलें',
      emoji: '🌽',
      desc: 'Kharif: Sown in monsoon (June) and harvested in autumn (Rice, Maize, Cotton). Rabi: Sown in winter (November) and harvested in spring (Wheat, Mustard, Gram).',
      fact: 'Golden mustard fields blooming in January are the classic sign of the approaching spring Rabi harvest!',
      color: '#10B981',
    },
  ];

  // 7. Local Governance
  const localGovernance = [
    {
      name: 'Gram Panchayat',
      hindi: 'ग्राम पंचायत (ग्रामीण स्वशासन)',
      emoji: '🗳️',
      desc: 'Elected village local council headed by the Sarpanch. Provides clean drinking water, village streetlights, schools, paved roads and health clinics.',
      fact: 'At least one-third of seats in every Gram Panchayat in India are constitutionally reserved for women leaders!',
      color: '#F59E0B',
    },
    {
      name: 'Municipal Corporation',
      hindi: 'नगर निगम व नगरपालिका',
      emoji: '🏢',
      desc: 'Local body governing towns and large cities headed by the Mayor. Takes care of city roads, clean water supply, garbage recycling, public parks, and hospitals.',
      fact: 'Municipal sanitation workers are city heroes who keep our neighborhoods spotless, clean and hygienic.',
      color: '#0EA5E9',
    },
    {
      name: 'Democratic Voting Power',
      hindi: 'हमारा वोट, हमारी ताकत',
      emoji: '👆',
      desc: 'Every Indian citizen aged 18 years or above has the sacred democratic right to cast their secret vote in elections using Electronic Voting Machines (EVM).',
      fact: "India is the world's largest democracy with nearly 1 billion eligible citizens exercising their vote peacefully!",
      color: '#EF4444',
    },
  ];

  // 8. Culture & Heritage
  const cultureHeritage = [
    {
      name: 'Classical Dance Traditions',
      hindi: 'शास्त्रीय नृत्य परंपरा',
      emoji: '💃',
      desc: 'Bharatanatyam (Tamil Nadu), Kathak (North India), Kathakali (Kerala), Odissi (Odisha), and Manipuri (Manipur) tell sacred story epics through mudras.',
      fact: 'Kathakali dancers wear spectacular elaborate face paint that takes over 4 hours of meticulous artistry to apply!',
      color: '#EC4899',
    },
    {
      name: 'Harvest Festivals of Gratitude',
      hindi: 'फसल उत्सव (कृतज्ञता का पर्व)',
      emoji: '🌾',
      desc: 'Baisakhi in Punjab, Pongal in Tamil Nadu, Onam in Kerala, Bihu in Assam, and Makar Sankranti across India celebrate nature bounty and farmer toil.',
      fact: 'During Onam in Kerala, grand Snake Boats called Chundan Vallam race on backwaters cheered by thousands of spectators!',
      color: '#F59E0B',
    },
    {
      name: 'World Heritage Wonders',
      hindi: 'विश्व धरोहर स्मारक',
      emoji: '🕌',
      desc: 'Taj Mahal (Agra), Red Fort (Delhi), Qutub Minar, Sun Temple (Konark), and Meenakshi Temple (Madurai) stand as everlasting marvels of Indian architecture.',
      fact: 'The Taj Mahal was constructed using pure white Makrana marble that softly changes colors at sunrise, noon and under the full moon.',
      color: '#8B5CF6',
    },
  ];

  // 9. Transport & Communication
  const transportCommunication = [
    {
      name: 'Indian Railways',
      hindi: 'भारतीय रेल (देश की जीवन रेखा)',
      emoji: '🚂',
      desc: 'Lifeline of the nation connecting snowy mountains to sunny beaches, carrying over 20 million smiling travelers every single day across 68,000 km of track.',
      fact: "Indian Railways operates the world's highest railway arch bridge suspended over the mighty Chenab river in Jammu & Kashmir!",
      color: '#8B5CF6',
    },
    {
      name: 'National Highways & Airways',
      hindi: 'राजमार्ग व वायुमार्ग',
      emoji: '✈️',
      desc: 'Smooth 4-lane and 6-lane expressways connect state capitals; passenger airplanes fly across the sky in just 2 hours connecting distant corners!',
      fact: 'The Golden Quadrilateral highway connects the four mega-cities: Delhi, Mumbai, Chennai, and Kolkata.',
      color: '#0EA5E9',
    },
    {
      name: 'India Post & Digital India',
      hindi: 'भारतीय डाक व डिजिटल भारत',
      emoji: '📮',
      desc: 'India Post has red post-boxes even on floating houseboats in Kashmir; smartphones connect children to online classes instantly through high-speed fiber!',
      fact: "India Post operates the world's highest post office at Hikkim, Himachal Pradesh at an altitude of 14,567 feet!",
      color: '#EF4444',
    },
  ];

  // 10. National Symbols
  const nationalSymbols = [
    {
      name: 'Tiranga (National Flag)',
      hindi: 'हमारा राष्ट्रीय तिरंगा',
      emoji: '🇮🇳',
      desc: 'Saffron represents courage and sacrifice; White stands for peace, truth and purity with 24-spoke navy blue Ashoka Chakra; Green symbolizes prosperity and agricultural fertility.',
      fact: 'The 24 spokes of the Ashoka Chakra represent the 24 hours of active, progressive duty and righteous action.',
      color: '#F59E0B',
    },
    {
      name: 'National Anthem & Song',
      hindi: 'राष्ट्रगान व राष्ट्रगीत',
      emoji: '🎵',
      desc: 'Jana Gana Mana was composed by Nobel laureate Rabindranath Tagore; Vande Mataram was penned by Bankim Chandra Chattopadhyay during the freedom struggle.',
      fact: 'Our National Anthem takes exactly 52 seconds to sing with dignified posture and patriotic respect.',
      color: '#0EA5E9',
    },
    {
      name: 'National Animal, Bird & Flower',
      hindi: 'राष्ट्रीय पशु, पक्षी व पुष्प',
      emoji: '🐯',
      desc: 'National Animal: Royal Bengal Tiger (strength and agility); National Bird: Indian Peacock (beauty and grace); National Flower: Sacred Lotus (purity and victory over obstacles).',
      fact: 'The sacred Lotus grows in muddy river ponds yet blossoms into a pristine, fragrant, pure white and pink flower.',
      color: '#EF4444',
    },
  ];

  const renderSection = (data, title, emoji) => {
    const currentTopicObj = topics.find((t) => t.id === selectedTopic);
    const accentColor = currentTopicObj?.color || '#D97706';

    return (
      <View style={styles.contentContainer}>
        {/* Section Banner Header */}
        <LinearGradient
          colors={[accentColor, `${accentColor}E6`]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.sectionBanner}
        >
          <View style={styles.sectionBannerEmojiBox}>
            <Text style={styles.sectionBannerEmoji}>{emoji}</Text>
          </View>
          <View style={styles.sectionBannerTextWrap}>
            <View style={styles.sectionTopicTag}>
              <Text style={styles.sectionTopicTagText}>CHAPTER CONTENT 📚</Text>
            </View>
            <Text style={styles.sectionBannerTitle}>{title}</Text>
            <Text style={styles.sectionBannerSubtitle}>Explore key geography, culture & fun facts</Text>
          </View>
        </LinearGradient>

        {/* Concept Cards */}
        {data.map((item, index) => (
          <View key={index} style={[styles.infoCard, { borderLeftColor: item.color || accentColor }]}>
            {/* Meta Row: Concept Number Tag + Hindi Badge */}
            <View style={styles.conceptMetaRow}>
              <View style={styles.conceptTagPill}>
                <Text style={styles.conceptTagText}>🏷️ Concept {index + 1}</Text>
              </View>
              {item.hindi ? (
                <View style={[styles.hindiBadgePill, { backgroundColor: `${item.color || accentColor}14` }]}>
                  <Text style={[styles.hindiBadgeText, { color: item.color || accentColor }]}>
                    {item.hindi}
                  </Text>
                </View>
              ) : null}
            </View>

            {/* Card Title Row */}
            <View style={styles.cardHeaderRow}>
              <View style={[styles.emojiWrap, { backgroundColor: `${item.color || accentColor}18` }]}>
                <Text style={styles.infoEmoji}>{item.emoji}</Text>
              </View>
              <View style={styles.titleTextWrap}>
                <Text style={styles.infoName}>{item.name}</Text>
              </View>
            </View>

            {/* Description Body */}
            <View style={styles.descBox}>
              <Text style={styles.infoDesc}>{item.desc}</Text>
            </View>

            {/* Key Fact / Fun Note Highlight */}
            {item.fact ? (
              <View
                style={[
                  styles.keyFactBox,
                  {
                    backgroundColor: `${item.color || accentColor}0C`,
                    borderColor: `${item.color || accentColor}35`,
                  },
                ]}
              >
                <View style={styles.keyFactHeader}>
                  <Text style={styles.keyFactIcon}>💡</Text>
                  <Text style={[styles.keyFactLabel, { color: item.color || accentColor }]}>
                    Key Fact (याद रखें):
                  </Text>
                </View>
                <Text style={styles.keyFactText}>{item.fact}</Text>
              </View>
            ) : null}
          </View>
        ))}
      </View>
    );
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
        <ModernNurseryHeader
          title={"Incredible India 🇮🇳"}
          subtitle={"Our Land, People, Rivers & Heritage!"}
          levelLabel="CLASS 4"
          onBack={handleBack}
          rightActions={<SubjectHeaderDoneButton classKey="class4" subjectKey="social" subjectName="Class 4 Social Science" />}
          stats={[
            { icon: '', label: '🌍 Our World' },
            { icon: '', label: '🏛️ History & Civics' },
            { icon: '⭐', label: 'Class 4' },
          ]}
        />

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.scrollContent, { paddingBottom: 40 }]}>
          <SubjectProgressBanner classKey="class4" subjectKey="social" subjectName="Social Science" />

          <FadeSlideIn offsetY={10} duration={260}>
          <View style={styles.menuIntroBanner}>
            <Text style={styles.menuIntroEmoji}>🌍✨</Text>
            <View style={styles.menuIntroTextWrap}>
              <Text style={styles.menuIntroTitle}>Social Studies Learning Chapters</Text>
              <Text style={styles.menuIntroSubtitle}>Tap any heading below to open its dedicated learning page:</Text>
            </View>
          </View>
          </FadeSlideIn>

          <View style={styles.headingsCardList}>
            {topics.map((topic, index) => {
              const isLocked = isTopicLocked(index, topic.id);
              const isCompleted = completedTopics.includes(String(topic.id));
              const chipColor = topic.color || '#D97706';
              return (
                <FadeSlideIn key={topic.id} delay={index * 45} offsetY={12}><AnimatedPressable scaleTo={0.97}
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
          title={"Incredible India 🇮🇳"}
          subtitle={"Our Land, People, Rivers & Heritage!"}
          levelLabel="CLASS 4"
          onBack={handleBack}
          rightActions={<SubjectHeaderDoneButton classKey="class4" subjectKey="social" subjectName="Class 4 Social Science" />}
          stats={[
            { icon: '', label: '🌍 Our World' },
            { icon: '', label: '🏛️ History & Civics' },
            { icon: '⭐', label: 'Class 4' },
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

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <SubjectProgressBanner classKey="class4" subjectKey="social" subjectName="Social Science" />
        {/* Horizontal Scrollable Topics Selector Bar */}
        <View style={styles.topicsSection}>
          <View style={styles.topicsHeaderRow}>
            <Text style={styles.topicsHeaderTitle}>🗺️ Explore Learning Topics:</Text>
            <View style={styles.topicsCountBadge}>
              <Text style={styles.topicsCountText}>{topics.length} Topics</Text>
            </View>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.topicsScroll}
          >
            {topics.map((topic, index) => {
              const isSelected = selectedTopic === topic.id;
              const isLocked = isTopicLocked(index, topic.id);
              const isCompleted = completedTopics.includes(String(topic.id));
              const chipColor = topic.color || '#D97706';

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
                  }}
                  style={[
                    styles.topicChip,
                    isSelected && { backgroundColor: chipColor, borderColor: chipColor, elevation: 4 },
                    isLocked && styles.topicChipLocked,
                  ]}
                >
                  <Text style={styles.chipEmoji}>{isLocked ? '🔒' : topic.emoji}</Text>
                  <Text
                    style={[
                      styles.chipText,
                      isSelected && styles.chipTextActive,
                      isLocked && { color: '#64748B' },
                    ]}
                  >
                    {topic.name}
                  </Text>
                  {isCompleted && !isLocked && (
                    <View style={styles.completedMiniPill}>
                      <Text style={styles.completedMiniText}>✓</Text>
                    </View>
                  )}
                  {isLocked && (
                    <View style={styles.lockedMiniPill}>
                      <Text style={styles.lockedMiniText}>🔒</Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Render Topic Sections */}
        {selectedTopic === 'minerals_energy' &&
          renderSection(mineralsEnergy, 'Mineral & Energy Wealth of India', '⛏️')}
        {selectedTopic === 'climate_india' &&
          renderSection(climateIndia, 'Climate & Monsoon Winds of India', '🌧️')}
        {selectedTopic === 'physical_divisions' &&
          renderSection(physicalDivisions, 'Physical Divisions of India', '🏔️')}
        {selectedTopic === 'states_capitals' &&
          renderSection(statesAndUTs, '28 States & 8 Union Territories', '🏛️')}
        {selectedTopic === 'soils_forests' &&
          renderSection(soilsAndForests, 'Soils & Natural Vegetation of India', '🌾')}
        {selectedTopic === 'rivers_crops' &&
          renderSection(riversAndAgriculture, 'Major Rivers & Agriculture Seasons', '🌊')}
        {selectedTopic === 'local_governance' &&
          renderSection(localGovernance, 'Gram Panchayat & Municipalities', '🏢')}
        {selectedTopic === 'culture_festivals' &&
          renderSection(cultureHeritage, 'Dances, Harvest Festivals & Monuments', '🎭')}
        {selectedTopic === 'transport_comm' &&
          renderSection(transportCommunication, 'Railways, Roadways & India Post', '🚂')}
        {selectedTopic === 'national_symbols' &&
          renderSection(nationalSymbols, 'National Symbols & National Pride', '🇮🇳')}

        {selectedTopic && (
          <TopicUnlockBar
            classKey="class4"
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
                setCompletedTopics((prev) =>
                  prev.includes(String(selectedTopic)) ? prev : [...prev, String(selectedTopic)]
                );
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
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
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
  topicsSection: {
    paddingTop: 14,
    paddingBottom: 10,
  },
  topicsHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  topicsHeaderTitle: {
    fontSize: moderateScale(13.5),
    fontWeight: '800',
    color: '#1E293B',
  },
  topicsCountBadge: {
    backgroundColor: '#E0E7FF',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  topicsCountText: {
    fontSize: moderateScale(11),
    fontWeight: '800',
    color: '#4338CA',
  },
  topicsScroll: {
    paddingHorizontal: 16,
    gap: 8,
  },
  topicChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 2,
  },
  topicChipLocked: {
    opacity: 0.65,
    borderColor: '#CBD5E1',
    backgroundColor: '#F8FAFC',
  },
  chipEmoji: {
    fontSize: moderateScale(15),
    marginRight: 6,
  },
  chipText: {
    fontSize: moderateScale(12.5),
    fontWeight: '700',
    color: '#334155',
  },
  chipTextActive: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  completedMiniPill: {
    marginLeft: 6,
    backgroundColor: '#10B981',
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockedMiniPill: {
    marginLeft: 4,
  },
  lockedMiniText: {
    fontSize: 10,
  },
  contentContainer: {
    marginHorizontal: 14,
    marginTop: 6,
    marginBottom: 14,
  },
  sectionBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 20,
    marginBottom: 14,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  sectionBannerEmojiBox: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  sectionBannerEmoji: {
    fontSize: 24,
  },
  sectionBannerTextWrap: {
    flex: 1,
  },
  sectionTopicTag: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    marginBottom: 3,
  },
  sectionTopicTagText: {
    color: '#FFFFFF',
    fontSize: moderateScale(9.5),
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  sectionBannerTitle: {
    fontSize: moderateScale(16.5),
    fontWeight: '900',
    color: '#FFFFFF',
  },
  sectionBannerSubtitle: {
    fontSize: moderateScale(11.5),
    color: 'rgba(255, 255, 255, 0.92)',
    marginTop: 2,
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    marginBottom: 14,
    borderLeftWidth: 5,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  conceptMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  conceptTagPill: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 0.5,
    borderColor: '#E2E8F0',
  },
  conceptTagText: {
    fontSize: moderateScale(10.5),
    fontWeight: '800',
    color: '#475569',
  },
  hindiBadgePill: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 10,
  },
  hindiBadgeText: {
    fontSize: moderateScale(11),
    fontWeight: '800',
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  emojiWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  infoEmoji: {
    fontSize: 22,
  },
  titleTextWrap: {
    flex: 1,
  },
  infoName: {
    fontSize: moderateScale(15),
    fontWeight: '800',
    color: '#0F172A',
    lineHeight: 21,
  },
  descBox: {
    marginBottom: 10,
  },
  infoDesc: {
    fontSize: moderateScale(13),
    color: '#334155',
    lineHeight: 20,
  },
  keyFactBox: {
    padding: 10,
    borderRadius: 14,
    borderWidth: 1,
  },
  keyFactHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 3,
  },
  keyFactIcon: {
    fontSize: 13,
    marginRight: 4,
  },
  keyFactLabel: {
    fontSize: moderateScale(11.5),
    fontWeight: '800',
  },
  keyFactText: {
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

export default Class4SocialScreen;
