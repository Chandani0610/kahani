import classProgressService from '../../../../services/classProgressService';
import SoundHelper from '../../../../utils/SoundHelper';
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


const Class1ComputerScreen = ({ navigation, route }) => {
  const { statusBarHeight, bottom: bottomInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const [selectedTopic, setSelectedTopic] = useState(route?.params?.topicId || null);
  const [completedTopics, setCompletedTopics] = useState([]);
  const [activePart, setActivePart] = useState(null);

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
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
  }, []);



  useEffect(() => {
    let isMounted = true;
    classProgressService.getCompletedTopics('class1', 'computer').then((topics) => {
      if (isMounted && Array.isArray(topics)) setCompletedTopics(topics);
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
  const topics = [
    {
      id: 'parts',
      name: 'Main Parts',
      hindiName: 'कम्प्यूटर के भाग',
      icon: 'computer',
      emoji: '🖥️',
      color: '#0284C7',
      gradient: ['#0284C7', '#0EA5E9'],
      description: 'Explore Monitor, CPU, Keyboard, Mouse and Speakers with voice narration and pictures.',
      highlight: 'Monitor, CPU, Mouse, Keyboard • Sound Exploration • Hardware Basics',
    },
    {
      id: 'machines',
      name: 'Smart Machine',
      hindiName: 'जादुई मशीन',
      icon: 'memory',
      emoji: '⚙️',
      color: '#F97316',
      gradient: ['#F97316', '#FB923C'],
      description: 'Understand why computer is a smart electronic machine and places where it helps us.',
      highlight: 'Machines vs Computer • Electricity • Where Computers Work',
    },
    {
      id: 'mouse',
      name: 'Mouse Skills',
      hindiName: 'माउस चलाना',
      icon: 'mouse',
      emoji: '🖱️',
      color: '#06B6D4',
      gradient: ['#06B6D4', '#22D3EE'],
      description: 'Learn Single Click, Double Click, Right Click and Scroll Wheel mastery.',
      highlight: 'Clicking & Dragging • Scroll Wheel • Hand Practice',
    },
    {
      id: 'keys',
      name: 'Keyboard Keys',
      hindiName: 'कीबोर्ड कीस',
      icon: 'keyboard',
      emoji: '⌨️',
      color: '#8B5CF6',
      gradient: ['#8B5CF6', '#A78BFA'],
      description: 'Discover Alphabet Keys, Number Keys, Spacebar, Enter and Backspace.',
      highlight: 'Alphabet & Number Keys • Spacebar • Enter & Backspace',
    },
    {
      id: 'manners',
      name: "Do's & Don'ts",
      hindiName: 'अच्छी आदतें',
      icon: 'verified',
      emoji: '🛡️',
      color: '#10B981',
      gradient: ['#10B981', '#34D399'],
      description: 'Computer lab safety rules: clean hands, gentle touch and correct posture.',
      highlight: 'Lab Safety • Clean Hands • Proper Posture',
    },
  ];


  const computerPlaces = [
    { place: 'School & Lab (विद्यालय)', role: 'Teachers teach and students learn fun lessons and type letters!', emoji: '🏫', color: '#0284C7' },
    { place: 'Home (घर पर)', role: 'Do homework, watch cartoon stories, draw pictures, and play learning games!', emoji: '🏡', color: '#10B981' },
    { place: 'Hospital (अस्पताल)', role: 'Doctors keep patient health records and print medical reports!', emoji: '🏥', color: '#EF4444' },
    { place: 'Bank (बैंक)', role: 'Cashiers deposit and withdraw money safely and accurately!', emoji: '🏦', color: '#F59E0B' },
    { place: 'Shopping Mall & Shop (दुकानें)', role: 'Cashiers scan barcodes and print colorful shopping bills!', emoji: '🛒', color: '#8B5CF6' },
    { place: 'Airport & Railway Station (स्टेशन)', role: 'Staff book tickets and track airplane and train timings!', emoji: '✈️', color: '#EC4899' },
  ];

  // 1. Computer Parts & Interactive Explorer
  const computerParts = [
    { id: 'monitor', name: 'Monitor', emoji: '🖥️', desc: 'Looks like a TV screen! It shows pictures, words, cartoons, and games.', voice: 'Monitor! It shows pictures and cartoons on screen!' },
    { id: 'cpu', name: 'CPU Box', emoji: '💻', desc: 'The Brain of the computer! It thinks fast and does all the work.', voice: 'CPU! It is the brain of the computer!' },
    { id: 'keyboard', name: 'Keyboard', emoji: '⌨️', desc: 'Has lots of small buttons called keys. Used to type your name and numbers.', voice: 'Keyboard! Used to type words and numbers!' },
    { id: 'mouse', name: 'Mouse', emoji: '🖱️', desc: 'Has 2 buttons and a wheel. Used to point, click, and draw pictures.', voice: 'Mouse! Used to point and click on things!' },
    { id: 'speakers', name: 'Speakers', emoji: '🔊', desc: 'Gives out sound so you can listen to sweet rhymes, songs, and video sounds.', voice: 'Speakers! Helps you listen to songs and rhymes!' },
  ];

  // 2. Machines Around Us
  const machines = [
    { name: 'Computer', emoji: '🖥️', role: 'Smart machine! Works on electricity and helps us learn & play.', isComputer: true },
    { name: 'Bicycle', emoji: '🚲', role: 'Helps us travel fast using pedal power.', isComputer: false },
    { name: 'Refrigerator', emoji: '❄️', role: 'Keeps our food fresh and cold.', isComputer: false },
    { name: 'Ceiling Fan', emoji: '🌀', role: 'Gives cool air when it is hot outside.', isComputer: false },
    { name: 'Washing Machine', emoji: '🧺', role: 'Washes our dirty clothes quickly.', isComputer: false },
  ];

  // 3. Mouse Skills
  const mouseActions = [
    { action: 'Single Click (Left)', emoji: '👆', desc: 'Press left button once to select an icon or game.' },
    { action: 'Double Click', emoji: '✌️', desc: 'Press left button twice quickly to open a folder or program.' },
    { action: 'Right Click', emoji: '👉', desc: 'Press right button to open special options and menus.' },
    { action: 'Scroll Wheel', emoji: '🔄', desc: 'Roll the tiny middle wheel to move a page up and down.' },
  ];

  // 4. Keyboard Keys
  const keyboardKeys = [
    { name: 'Alphabet Keys (A to Z)', count: '26 Keys', emoji: '🔤', desc: 'Used for typing names, poems, and stories.' },
    { name: 'Number Keys (0 to 9)', count: '10 Keys', emoji: '🔢', desc: 'Used for typing math numbers, age, and phone numbers.' },
    { name: 'Spacebar Key', count: 'Longest Key', emoji: '␣', desc: 'Gives a blank space between two words.' },
    { name: 'Enter Key', count: '2 Keys', emoji: '↩️', desc: 'Moves your cursor to the next line.' },
    { name: 'Backspace Key', count: 'Eraser Key', emoji: '⌫', desc: 'Erases letters to the left of the cursor like an eraser.' },
  ];

  // 5. Computer Manners
  const manners = [
    { rule: 'Keep hands clean and dry before touching computer', type: 'do', emoji: '🧼' },
    { rule: 'Press keyboard buttons gently and softly', type: 'do', emoji: '🎹' },
    { rule: 'Sit straight with good posture in front of the screen', type: 'do', emoji: '🪑' },
    { rule: 'Never eat or drink juice near the keyboard', type: 'dont', emoji: '🥤' },
    { rule: 'Do not pull wires or cables behind the CPU', type: 'dont', emoji: '🔌' },
    { rule: 'Always cover computer with dust cloth after use', type: 'do', emoji: '🛡️' },
  ];

  const handlePartTap = (part) => {
    Vibration.vibrate(20);
    setActivePart(part.id);
    // Sound silenced per user request
  };

  const activePartData = computerParts.find((p) => p.id === activePart) || computerParts[0];
  const currentTopicConfig = topics.find((t) => t.id === selectedTopic);
  const currentTopicIndex = topics.findIndex((t) => t.id === selectedTopic);

  // ==============================================================
  // PAGE 1: MAIN HEADINGS OVERVIEW PAGE (when no chapter is selected)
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
          title={"Smart Machine"}
          subtitle={"Parts, Mouse, Keys & Fun Computer Skills!"}
          levelLabel="CLASS 1"
          onBack={() => {
                Vibration.vibrate(10);
                navigation.goBack();
              }}
          rightActions={<SubjectHeaderDoneButton classKey="class1" subjectKey="computer" subjectName="Class 1 Computer" />}
          stats={[
            { icon: '', label: '💻 Tech Skills' },
            { icon: '', label: '🖱️ Interactive' },
            { icon: '⭐', label: 'Class 1' },
          ]}
        />

        <ScrollView
          style={styles.container}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max((bottomInset || 0) + 20, 40) }]}
          showsVerticalScrollIndicator={false}
        >
          <SubjectProgressBanner classKey="class1" subjectKey="computer" subjectName="Computer" />

          {/* Section Heading Banner */}
          <View style={styles.menuIntroBanner}>
            <Text style={styles.menuIntroEmoji}>💻✨</Text>
            <View style={styles.menuIntroTextWrap}>
              <Text style={styles.menuIntroTitle}>Computer Learning Chapters</Text>
              <Text style={styles.menuIntroSubtitle}>
                Tap any heading below to open its dedicated learning page:
              </Text>
            </View>
          </View>

          {/* 5 Main Headings Cards */}
          <View style={styles.headingsCardList}>
            {topics.map((t, index) => {
              const isLocked = isTopicLocked(index, t.id);
              const isCompleted = completedTopics.includes(String(t.id));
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
                  }}
                  style={[
                    styles.mainHeadingCard,
                    { borderLeftColor: t.color },
                    isLocked && styles.mainHeadingCardLocked,
                    isCompleted && styles.mainHeadingCardCompleted,
                  ]}
                >
                  <View style={styles.headingCardTop}>
                    <View style={[styles.headingIconCircle, { backgroundColor: isLocked ? '#E2E8F0' : `${t.color}18` }]}>
                      <Text style={styles.headingEmoji}>{isLocked ? '🔒' : t.emoji}</Text>
                    </View>
                    <View style={styles.headingTitleCol}>
                      <View style={styles.headingBadgeRow}>
                        <View style={[styles.chapterPill, { backgroundColor: isLocked ? '#E2E8F0' : `${t.color}20` }]}>
                          <Text style={[styles.chapterPillText, { color: isLocked ? '#64748B' : t.color }]}>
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
                      { backgroundColor: isLocked ? '#94A3B8' : (isCompleted ? '#10B981' : t.color) }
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
            keyword="Computers"
            subtitle="with Joy!"
            rightEmoji="💻"
            style={{ marginTop: 16, marginBottom: 8 }}
          />
        </ScrollView>
      </View>
    );
  }

  // ==============================================================
  // PAGE 2: DEDICATED COMPUTER TOPIC DETAIL PAGE (when a chapter is open)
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
      {/* Cheerful Curved Gradient Header */}
      <ModernNurseryHeader
          title={`${currentTopicConfig?.name} (${currentTopicConfig?.hindiName})`}
          subtitle={currentTopicConfig?.description}
          levelLabel="CLASS 1"
          onBack={() => {
              Vibration.vibrate(10);
              setSelectedTopic(null);
            }}
          rightActions={<SubjectHeaderDoneButton classKey="class1" subjectKey="computer" subjectName="Class 1 Computer" />}
          stats={[
            { icon: '', label: '💻 Tech Skills' },
            { icon: '', label: '🖱️ Interactive' },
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
          <Icon name="arrow-back" size={15} color="#0284C7" />
          <Text style={styles.breadcrumbBackPillText}>All Headings</Text>
        </TouchableOpacity>
        <Text style={styles.breadcrumbTopicInfo}>
          Heading {currentTopicIndex + 1} of {topics.length}: {currentTopicConfig?.name}
        </Text>
      </View>

      <ScrollView
        style={styles.container}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max((bottomInset || 0) + 20, 40) }]}
        showsVerticalScrollIndicator={false}
      >

      {/* SECTION 1: MAIN PARTS & INTERACTIVE EXPLORER */}
      {selectedTopic === 'parts' && (
        <Animated.View style={[styles.contentCard, { opacity: fadeAnim }]}>
          <View style={styles.contentHeader}>
            <Text style={styles.sectionEmoji}>🖥️</Text>
            <View>
              <Text style={styles.sectionTitle}>Tap Any Part to Learn & Hear!</Text>
              <Text style={styles.sectionSubtitle}>कम्प्यूटर के मुख्य भाग पर टैप करें</Text>
            </View>
          </View>

          {/* Hero Hardware Spotlight Card */}
          {activePartData && (
            <View style={styles.hardwareSpotlightCard}>
              <View style={styles.hardwareSpotlightEmojiWrap}>
                <Text style={styles.hardwareSpotlightEmoji}>{activePartData.emoji}</Text>
              </View>
              <View style={styles.hardwareSpotlightBody}>
                <View style={styles.hardwareSpotlightBadgeRow}>
                  <Text style={styles.hardwareSpotlightBadge}>Hardware Spotlight</Text>

                </View>
                <Text style={styles.hardwareSpotlightTitle}>{activePartData.name}</Text>
                <Text style={styles.hardwareSpotlightDesc}>{activePartData.desc}</Text>
              </View>
            </View>
          )}

          <View style={styles.partsGrid}>
            {computerParts.map((part) => {
              const isActive = (activePart || 'monitor') === part.id;
              return (
                <TouchableOpacity
                  key={part.id}
                  style={[styles.partItemCard, isActive && styles.partItemCardActive]}
                  onPress={() => handlePartTap(part)}
                  activeOpacity={0.8}
                >
                  <View style={styles.partCardTopRow}>
                    <Text style={styles.partItemEmoji}>{part.emoji}</Text>

                  </View>
                  <Text style={[styles.partItemName, isActive && { color: '#0284C7' }]}>{part.name}</Text>
                  <Text style={styles.partItemDesc}>{part.desc}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </Animated.View>
      )}

      {/* SECTION 2: SMART MACHINE */}
      {selectedTopic === 'machines' && (
        <Animated.View style={[styles.contentCard, { opacity: fadeAnim }]}>
          <View style={styles.contentHeader}>
            <Text style={styles.sectionEmoji}>⚡</Text>
            <View>
              <Text style={styles.sectionTitle}>What is a Machine?</Text>
              <Text style={styles.sectionSubtitle}>मशीनें हमारा काम आसान बनाती हैं</Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.factHeroBox}
            activeOpacity={0.85}
            onPress={() => {
              Vibration.vibrate(12);
            }}
          >
            <Text style={styles.factHeroEmoji}>🤖</Text>
            <Text style={styles.factHeroText}>
              A Computer is a <Text style={{ color: '#EA580C', fontWeight: 'bold' }}>Smart Machine</Text>! It runs on electricity, works very fast, and never gets tired or bored!
            </Text>

          </TouchableOpacity>

          {machines.map((m, idx) => (
            <TouchableOpacity
              key={idx}
              activeOpacity={0.8}
              onPress={() => {
                Vibration.vibrate(10);
              }}
              style={[styles.infoRowCard, m.isComputer && styles.infoRowCardHighlight]}
            >
              <Text style={styles.infoRowEmoji}>{m.emoji}</Text>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Text style={styles.infoRowTitle}>{m.name}</Text>
                  {m.isComputer && (
                    <View style={styles.starBadge}>
                      <Text style={styles.starBadgeText}>Smart!</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.infoRowDesc}>{m.role}</Text>
              </View>

            </TouchableOpacity>
          ))}
        </Animated.View>
      )}

      {/* SECTION 3: MOUSE SKILLS */}
      {selectedTopic === 'mouse' && (
        <Animated.View style={[styles.contentCard, { opacity: fadeAnim }]}>
          <View style={styles.contentHeader}>
            <Text style={styles.sectionEmoji}>🖱️</Text>
            <View>
              <Text style={styles.sectionTitle}>Fun with Computer Mouse</Text>
              <Text style={styles.sectionSubtitle}>माउस के क्लिक और उपयोग</Text>
            </View>
          </View>

          <View style={styles.mouseDiagramCard}>
            <Text style={{ fontSize: moderateScale(42), textAlign: 'center' }}>🖱️</Text>
            <Text style={styles.mouseDiagramTitle}>Hold the mouse gently with your palm!</Text>
            <Text style={styles.mouseDiagramSub}>Index finger on Left button • Middle finger on Right button</Text>

            {/* Interactive Click Test Buttons */}
            <View style={styles.mouseClickTestRow}>
              <TouchableOpacity
                style={styles.mouseTestBtn}
                onPress={() => {
                  Vibration.vibrate(20);
                }}
              >
                <Text style={styles.mouseTestBtnText}>👆 Left Click</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.mouseTestBtn, { backgroundColor: '#E0F2FE', borderColor: '#7DD3FC' }]}
                onPress={() => {
                  Vibration.vibrate([0, 20, 40, 20]);
                }}
              >
                <Text style={[styles.mouseTestBtnText, { color: '#0369A1' }]}>✌️ Double Click</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.mouseTestBtn, { backgroundColor: '#FEF3C7', borderColor: '#FCD34D' }]}
                onPress={() => {
                  Vibration.vibrate(20);
                }}
              >
                <Text style={[styles.mouseTestBtnText, { color: '#B45309' }]}>👉 Right Click</Text>
              </TouchableOpacity>
            </View>
          </View>

          {mouseActions.map((item, idx) => (
            <TouchableOpacity
              key={idx}
              activeOpacity={0.8}
              onPress={() => {
                Vibration.vibrate(10);
              }}
              style={styles.infoRowCard}
            >
              <Text style={styles.infoRowEmoji}>{item.emoji}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.infoRowTitle}>{item.action}</Text>
                <Text style={styles.infoRowDesc}>{item.desc}</Text>
              </View>

            </TouchableOpacity>
          ))}
        </Animated.View>
      )}

      {/* SECTION 4: KEYBOARD KEYS */}
      {selectedTopic === 'keys' && (
        <Animated.View style={[styles.contentCard, { opacity: fadeAnim }]}>
          <View style={styles.contentHeader}>
            <Text style={styles.sectionEmoji}>⌨️</Text>
            <View>
              <Text style={styles.sectionTitle}>Meet Keyboard Buttons (Keys)</Text>
              <Text style={styles.sectionSubtitle}>कीबोर्ड के मुख्य बटन</Text>
            </View>
          </View>

          {keyboardKeys.map((k, idx) => (
            <TouchableOpacity
              key={idx}
              activeOpacity={0.8}
              onPress={() => {
                Vibration.vibrate(10);
              }}
              style={styles.infoRowCard}
            >
              <Text style={styles.infoRowEmoji}>{k.emoji}</Text>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text style={styles.infoRowTitle}>{k.name}</Text>
                  <Text style={styles.keyCountTag}>{k.count}</Text>
                </View>
                <Text style={styles.infoRowDesc}>{k.desc}</Text>
              </View>

            </TouchableOpacity>
          ))}
        </Animated.View>
      )}

      {/* SECTION: PLACES WHERE COMPUTERS ARE USED */}
      {selectedTopic === 'places' && (
        <Animated.View style={[styles.contentCard, { opacity: fadeAnim }]}>
          <View style={styles.contentHeader}>
            <Text style={styles.sectionEmoji}>📍</Text>
            <View>
              <Text style={styles.sectionTitle}>Where Are Computers Used?</Text>
              <Text style={styles.sectionSubtitle}>कंप्यूटर उपयोग की महत्वपूर्ण जगहें</Text>
            </View>
          </View>

          <View style={[styles.factHeroBox, { backgroundColor: '#FDF2F8', borderColor: '#FBCFE8' }]}>
            <Text style={styles.factHeroEmoji}>💡</Text>
            <Text style={[styles.factHeroText, { color: '#9D174D' }]}>
              Computers help people everywhere—at school, in banks, hospitals, shops, and homes!
            </Text>
          </View>

          {computerPlaces.map((p, idx) => (
            <TouchableOpacity
              key={idx}
              activeOpacity={0.8}
              onPress={() => {
                Vibration.vibrate(10);
              }}
              style={[styles.infoRowCard, { borderLeftWidth: 4, borderLeftColor: p.color }]}
            >
              <Text style={styles.infoRowEmoji}>{p.emoji}</Text>
              <View style={{ flex: 1 }}>
                <Text style={[styles.infoRowTitle, { color: p.color }]}>{p.place}</Text>
                <Text style={styles.infoRowDesc}>{p.role}</Text>
              </View>

            </TouchableOpacity>
          ))}
        </Animated.View>
      )}

      {/* SECTION 5: MANNERS (DO'S & DON'TS) */}
      {selectedTopic === 'manners' && (
        <Animated.View style={[styles.contentCard, { opacity: fadeAnim }]}>
          <View style={styles.contentHeader}>
            <Text style={styles.sectionEmoji}>🌟</Text>
            <View>
              <Text style={styles.sectionTitle}>Computer Lab Manners</Text>
              <Text style={styles.sectionSubtitle}>कम्प्यूटर के अच्छे नियम (Do's and Don'ts)</Text>
            </View>
          </View>

          {manners.map((m, idx) => (
            <TouchableOpacity
              key={idx}
              activeOpacity={0.8}
              onPress={() => {
                Vibration.vibrate(10);
              }}
              style={[
                styles.mannerCard,
                m.type === 'do' ? styles.mannerCardDo : styles.mannerCardDont,
              ]}
            >
              <Text style={styles.infoRowEmoji}>{m.emoji}</Text>
              <View style={{ flex: 1 }}>
                <Text style={[styles.mannerBadgeText, m.type === 'dont' && { color: '#991B1B' }]}>
                  {m.type === 'do' ? '✅ DO (करें):' : '❌ DON\'T (न करें):'}
                </Text>
                <Text style={styles.mannerRuleText}>{m.rule}</Text>
              </View>

            </TouchableOpacity>
          ))}
        </Animated.View>
      )}
      
        
        {selectedTopic && (
          <TopicUnlockBar
            classKey="class1"
            subjectKey="computer"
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
            accentColor="#0284C7"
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
    padding: 6,
    backgroundColor: 'rgba(255,255,255,0.22)',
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
    color: '#0284C7',
    fontSize: moderateScale(11),
    fontWeight: '800',
  },
  title: {
    fontSize: moderateScale(22),
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: moderateScale(12.5),
    color: '#E0F2FE',
    marginTop: 2,
    textAlign: 'center',
  },
  headerSpacer: {
    width: 38,
  },
  topicsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 6,
  },
  topicCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    marginBottom: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
  },
  selectedTopic: {
    backgroundColor: '#FFFFFF',
    elevation: 5,
    shadowOpacity: 0.12,
    shadowRadius: 6,
    transform: [{ scale: 1.02 }],
  },
  topicIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  topicName: {
    color: '#334155',
    fontSize: moderateScale(13),
    fontWeight: '700',
  },
  contentCard: {
    marginHorizontal: 16,
    marginTop: 6,
    marginBottom: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 18,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
  contentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  sectionEmoji: {
    fontSize: moderateScale(28),
    marginRight: 12,
  },
  sectionTitle: {
    color: '#1E293B',
    fontSize: moderateScale(16),
    fontWeight: '800',
  },
  sectionSubtitle: {
    color: '#64748B',
    fontSize: moderateScale(12),
    marginTop: 2,
  },
  partsGrid: {
    gap: 12,
  },
  partItemCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  partItemCardActive: {
    borderColor: '#0284C7',
    backgroundColor: '#F0F9FF',
  },
  partItemEmoji: {
    fontSize: moderateScale(28),
    marginBottom: 6,
  },
  partItemName: {
    color: '#1E293B',
    fontSize: moderateScale(16),
    fontWeight: '700',
  },
  partItemDesc: {
    color: '#475569',
    fontSize: moderateScale(13),
    marginTop: 4,
    lineHeight: 18,
  },
  soundIndicatorPill: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    backgroundColor: '#E0F2FE',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  soundIndicatorText: {
    color: '#0284C7',
    fontSize: moderateScale(11),
    fontWeight: '700',
    marginLeft: 4,
  },
  factHeroBox: {
    backgroundColor: '#FFF7ED',
    borderRadius: 16,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
    borderWidth: 1.5,
    borderColor: '#FFEDD5',
  },
  factHeroEmoji: {
    fontSize: moderateScale(28),
    marginRight: 10,
  },
  factHeroText: {
    flex: 1,
    color: '#9A3412',
    fontSize: moderateScale(13),
    lineHeight: 18,
  },
  infoRowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  infoRowCardHighlight: {
    borderColor: '#FDBA74',
    backgroundColor: '#FFF7ED',
  },
  infoRowEmoji: {
    fontSize: moderateScale(24),
    marginRight: 12,
  },
  infoRowTitle: {
    color: '#1E293B',
    fontSize: moderateScale(14),
    fontWeight: '700',
  },
  infoRowDesc: {
    color: '#64748B',
    fontSize: moderateScale(12),
    marginTop: 2,
    lineHeight: 16,
  },
  starBadge: {
    backgroundColor: '#EA580C',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    marginLeft: 6,
  },
  starBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  mouseDiagramCard: {
    backgroundColor: '#F0FDFA',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    marginBottom: 14,
    borderWidth: 1.5,
    borderColor: '#CCFBF1',
  },
  mouseDiagramTitle: {
    color: '#0F766E',
    fontSize: moderateScale(14),
    fontWeight: '700',
    marginTop: 6,
    textAlign: 'center',
  },
  mouseDiagramSub: {
    color: '#115E59',
    fontSize: moderateScale(12),
    marginTop: 3,
    textAlign: 'center',
  },
  keyCountTag: {
    backgroundColor: '#EFF6FF',
    color: '#1D4ED8',
    fontSize: moderateScale(10),
    fontWeight: '700',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  mannerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1.5,
  },
  mannerCardDo: {
    backgroundColor: '#F0FDF4',
    borderColor: '#BBF7D0',
  },
  mannerCardDont: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
  },
  mannerBadgeText: {
    color: '#166534',
    fontSize: moderateScale(11),
    fontWeight: '800',
  },
  mannerRuleText: {
    color: '#334155',
    fontSize: moderateScale(13),
    marginTop: 2,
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
  hardwareSpotlightCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F9FF',
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#BAE6FD',
    elevation: 3,
    shadowColor: '#0284C7',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
  },
  hardwareSpotlightEmojiWrap: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  hardwareSpotlightEmoji: {
    fontSize: moderateScale(34),
  },
  hardwareSpotlightBody: {
    flex: 1,
  },
  hardwareSpotlightBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  hardwareSpotlightBadge: {
    fontSize: moderateScale(10.5),
    fontWeight: '800',
    color: '#0284C7',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  hardwareSpotlightAudioBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0284C7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
    gap: 4,
  },
  hardwareSpotlightAudioText: {
    color: '#FFFFFF',
    fontSize: moderateScale(11),
    fontWeight: '800',
  },
  hardwareSpotlightTitle: {
    fontSize: moderateScale(17),
    fontWeight: '800',
    color: '#0F172A',
  },
  hardwareSpotlightDesc: {
    fontSize: moderateScale(12),
    color: '#334155',
    marginTop: 2,
    lineHeight: 16,
  },
  partCardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  speakerMiniPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 4,
  },
  speakerMiniPillActive: {
    backgroundColor: '#E0F2FE',
    borderColor: '#BAE6FD',
  },
  speakerMiniText: {
    fontSize: moderateScale(11),
    fontWeight: '700',
    color: '#64748B',
  },
  soundMiniBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FED7AA',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 6,
  },
  speakerMiniIconOnly: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  mouseClickTestRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
    justifyContent: 'center',
  },
  mouseTestBtnText: {
    fontSize: moderateScale(12),
    fontWeight: '800',
    color: '#0F766E',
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

export default Class1ComputerScreen;