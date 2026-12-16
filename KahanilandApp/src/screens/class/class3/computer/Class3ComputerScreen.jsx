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


const Class3ComputerScreen = ({ navigation, route }) => {
  const { statusBarHeight, bottomInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const [selectedTopic, setSelectedTopic] = useState(route?.params?.topicId || null);
  const [completedTopics, setCompletedTopics] = useState([]);
  const [expandedItem, setExpandedItem] = useState(null);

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

  useEffect(() => {
    if (!selectedTopic) return;
    const onBackPress = () => {
      setSelectedTopic(null);
      return true;
    };
    const sub = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => sub.remove();
  }, [selectedTopic]);

  // Hardware Sorter Game states
  const [sorterIndex, setSorterIndex] = useState(0);
  const [sorterScore, setSorterScore] = useState(0);
  const [sorterFeedback, setSorterFeedback] = useState(null);

  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
  }, []);

  // Load completed topics on mount
  useEffect(() => {
    let isMounted = true;
    classProgressService.getCompletedTopics('class3', 'computer').then((topics) => {
      if (isMounted && Array.isArray(topics)) {
        setCompletedTopics(topics);
      }
    });
    return () => { isMounted = false; };
  }, []);


  const topics = [
    { id: 'logo_turtle', name: 'LOGO Turtle', icon: 'navigation', emoji: '🐢', color: '#10B981' },
    { id: 'tuxpaint', name: 'Tux Paint Magic', icon: 'brush', emoji: '🐧', color: '#8B5CF6' },
    { id: 'devices', name: 'Input & Output', icon: 'settings-input-component', emoji: '⚙️', color: '#0284C7' },
    { id: 'storage', name: 'Storage Devices', icon: 'save', emoji: '💾', color: '#059669' },
    { id: 'windows', name: 'Windows Desktop', icon: 'desktop-windows', emoji: '🪟', color: '#3B82F6' },
    { id: 'paint', name: 'MS Paint Tools', icon: 'palette', emoji: '🎨', color: '#F59E0B' },
    { id: 'shortcuts', name: 'Keyboard Shortcuts', icon: 'keyboard', emoji: '⌨️', color: '#EC4899' },
    { id: 'sorter', name: 'Hardware Game', icon: 'videogame-asset', emoji: '🎮', color: '#D97706' },
  ];

  // 7. LOGO Turtle Programming (Class 3 Core Computer)
  const logoPrimitives = [
    { cmd: 'FORWARD (FD)', meaning: 'Moves the turtle forward by given steps', example: 'FD 100 (walks 100 steps ahead)', emoji: '⬆️', color: '#10B981' },
    { cmd: 'BACK (BK)', meaning: 'Moves the turtle backward without turning', example: 'BK 50 (steps back 50 steps)', emoji: '⬇️', color: '#EF4444' },
    { cmd: 'RIGHT (RT)', meaning: 'Turns the turtle head clockwise by degrees', example: 'RT 90 (turns 90° right corner)', emoji: '↪️', color: '#3B82F6' },
    { cmd: 'LEFT (LT)', meaning: 'Turns the turtle head anti-clockwise', example: 'LT 90 (turns 90° left corner)', emoji: '↩️', color: '#8B5CF6' },
    { cmd: 'HOME', meaning: 'Brings turtle back to center of screen', example: 'HOME (returns to starting spot)', emoji: '🏠', color: '#F59E0B' },
    { cmd: 'CLEARSCREEN (CS)', meaning: 'Clears drawing canvas & resets turtle', example: 'CS (gives a clean blank canvas)', emoji: '🧼', color: '#06B6D4' },
    { cmd: 'PENUP (PU) / PENDOWN (PD)', meaning: 'Lifts turtle pen to move without drawing / puts pen down to draw', example: 'PU then FD 50 then PD', emoji: '✒️', color: '#EC4899' },
  ];

  const logoShapes = [
    {
      shape: 'Drawing a Square (चार कोनों वाला वर्ग)',
      code: 'REPEAT 4 [ FD 100  RT 90 ]',
      desc: 'Moves forward 100 steps and turns right 90 degrees 4 times!',
      emoji: '⏹️'
    },
    {
      shape: 'Drawing an Equilateral Triangle (त्रिभुज)',
      code: 'REPEAT 3 [ FD 100  RT 120 ]',
      desc: 'Moves forward 100 and turns right 120 degrees 3 times!',
      emoji: '🔺'
    },
    {
      shape: 'Drawing a Circle (गोल पहिया)',
      code: 'REPEAT 360 [ FD 1  RT 1 ]',
      desc: 'Takes 1 tiny step and turns 1 degree 360 times!',
      emoji: '⚪'
    },
  ];

  // 8. Tux Paint Magic Tools (Class 3 Core Computer)
  const tuxPaintTools = [
    { name: 'Tux Stamp Tool (रंगीन मुहरें)', desc: 'Place readymade rubber stamps of animals, fruits, trees, birds and spacecraft onto your canvas!', emoji: '🦭', color: '#8B5CF6' },
    { name: 'Magic: Rainbow & Real Chalk', desc: 'Draw dazzling arches with full rainbow spectrum or write on screen just like chalk on a blackboard.', emoji: '🌈', color: '#EC4899' },
    { name: 'Magic: Grass & Flowers', desc: 'Drag across bottom of screen to sprout realistic lush green grass and blooming red garden flowers!', emoji: '🌷', color: '#10B981' },
    { name: 'Magic: Brick Wall & Foam', desc: 'Stamp realistic red brick patterns to build houses, castles, and bubbly bath foam.', emoji: '🧱', color: '#F97316' },
    { name: 'Magic: Sparkles & Drip', desc: 'Add glowing stars and magic dust, or make wet paint colors drip down like melting ice cream.', emoji: '✨', color: '#F59E0B' },
  ];

  // 1. Input vs Output
  const hardwareDevices = [
    { type: 'Input', name: 'Keyboard', emoji: '⌨️', role: 'Sends typed letters, numbers, and symbols into the computer.' },
    { type: 'Input', name: 'Optical Mouse', emoji: '🖱️', role: 'Sends pointer coordinates and clicks to select items on screen.' },
    { type: 'Input', name: 'Microphone', emoji: '🎙️', role: 'Sends your voice and audio recordings into the computer.' },
    { type: 'Input', name: 'Scanner', emoji: '🖨️', role: 'Scans paper photos and documents to make digital copies.' },
    { type: 'Input', name: 'Webcam', emoji: '📹', role: 'Captures live video for online classes and video calling.' },
    { type: 'Output', name: 'Monitor (VDU)', emoji: '🖥️', role: 'Visual Display Unit showing pictures, text, and videos to you.' },
    { type: 'Output', name: 'Color Printer', emoji: '📄', role: 'Prints text and drawings onto physical paper (Hard Copy).' },
    { type: 'Output', name: 'Speakers & Headphones', emoji: '🎧', role: 'Converts digital signals into audible sound for your ears.' },
    { type: 'Output', name: 'Projector', emoji: '📽️', role: 'Projects big computer display onto huge classroom screens.' },
  ];

  // 2. Storage Devices
  const storageDevices = [
    { name: 'Hard Disk (HDD / SSD)', emoji: '💽', desc: 'Main storage inside the CPU cabinet. Stores Windows OS and all software permanently.' },
    { name: 'Pen Drive (USB Flash Drive)', emoji: '💾', desc: 'Small, lightweight portable drive you can carry in your pocket to transfer files.' },
    { name: 'Memory Card (SD Card)', emoji: '💳', desc: 'Tiny card used in smartphones, digital cameras, and tablets.' },
    { name: 'RAM (Random Access Memory)', emoji: '⚡', desc: 'Temporary memory! Holds apps while computer is turned ON; clears when turned OFF.' },
  ];

  // 3. Windows & Desktop
  const desktopConcepts = [
    { name: 'Operating System (OS)', emoji: '🪟', desc: 'Windows is the software manager that lets hardware and humans communicate easily.' },
    { name: 'Desktop & Wallpaper', emoji: '🖼️', desc: 'The first screen you see after turning on computer. Wallpaper is the background picture.' },
    { name: 'Desktop Icons', emoji: '📁', desc: 'Small labeled pictures on desktop representing apps like "This PC" and "Recycle Bin".' },
    { name: 'Taskbar & Start Button', emoji: '📍', desc: 'Long bar at the very bottom of screen containing Start Menu, clock, and open apps.' },
    { name: 'Safe Shut Down', emoji: '🔌', desc: 'Click Start → Power → Shut Down. Never turn off main power switch directly!' },
  ];

  // 4. MS Paint Tools
  const paintTools = [
    { name: 'Pencil Tool', emoji: '✏️', desc: 'Draws freehand thin lines just like a real pencil.' },
    { name: 'Fill with Color (Bucket)', emoji: '🪣', desc: 'Fills any closed shape with selected color with a single click.' },
    { name: 'Eraser Tool', emoji: '🧼', desc: 'Erases any mistakes on the canvas.' },
    { name: 'Shapes Tool', emoji: '⭐', desc: 'Draws ready-made geometric shapes like rectangles, stars, hearts, and ovals.' },
    { name: 'Color Picker (Eyedropper)', emoji: '🧪', desc: 'Picks an exact color from any drawing to use again.' },
    { name: 'Magnifier (Zoom)', emoji: '🔍', desc: 'Zooms in to draw fine tiny details.' },
  ];

  // 5. Shortcuts
  const shortcutList = [
    { keys: 'Ctrl + S', action: 'Save File', emoji: '💾', tip: 'Saves your current file so you never lose your work!' },
    { keys: 'Ctrl + C', action: 'Copy', emoji: '📋', tip: 'Copies selected text or picture to clipboard.' },
    { keys: 'Ctrl + V', action: 'Paste', emoji: '📌', tip: 'Pastes copied item at current cursor location.' },
    { keys: 'Ctrl + Z', action: 'Undo', emoji: '↩️', tip: 'Undoes your last accidental mistake!' },
    { keys: 'Ctrl + P', action: 'Print', emoji: '🖨️', tip: 'Sends document to printer for printing.' },
  ];

  // 6. Hardware Sorter Game Data
  const sorterItems = [
    { name: 'Microphone', emoji: '🎙️', correct: 'Input', hint: 'Takes your voice IN to computer' },
    { name: 'Speaker', emoji: '🔊', correct: 'Output', hint: 'Gives sound OUT to you' },
    { name: 'Keyboard', emoji: '⌨️', correct: 'Input', hint: 'Feeds text IN' },
    { name: 'Printer', emoji: '🖨️', correct: 'Output', hint: 'Prints paper OUT' },
    { name: 'Pen Drive', emoji: '💾', correct: 'Storage', hint: 'Saves files inside memory' },
    { name: 'Monitor', emoji: '🖥️', correct: 'Output', hint: 'Displays pictures OUT' },
    { name: 'Webcam', emoji: '📹', correct: 'Input', hint: 'Sends video IN' },
    { name: 'Hard Disk', emoji: '💽', correct: 'Storage', hint: 'Stores Windows & files' },
  ];

  const handleSorterAnswer = (choice) => {
    const current = sorterItems[sorterIndex];
    if (choice === current.correct) {
      Vibration.vibrate(20);
      setSorterScore((prev) => prev + 10);
      setSorterFeedback({ status: 'correct', msg: `🎉 Correct! ${current.name} is a ${current.correct} device!` });
    } else {
      Vibration.vibrate(40);
      setSorterFeedback({ status: 'wrong', msg: `❌ Oops! ${current.name} is actually a ${current.correct} device.` });
    }
    setTimeout(() => {
      setSorterFeedback(null);
      setSorterIndex((prev) => (prev + 1) % sorterItems.length);
    }, 1500);
  };


  const isTopicLocked = (index, topicId) => {
    if (index === 0) return false;
    const tid = String(topicId);
    if (completedTopics.includes(tid)) return false;
    const prevTopic = topics[index - 1];
    if (!prevTopic) return false;
    return !completedTopics.includes(String(prevTopic.id));
  };
  const TopicCard = ({ topic, index }) => {
    const isSelected = selectedTopic === topic.id;
    return (
      <View style={styles.topicCardWrapper}>
        <TouchableOpacity
          style={[
            styles.topicCard,
            isSelected && styles.topicCardSelected,
          ]}
          onPress={() => {
            if (isTopicLocked(index, topic.id)) {
              classProgressService.showLockedTopicAlert(topic.name, topics[index - 1]?.name);
              return;
            }
            Vibration.vibrate(12);
            setSelectedTopic(topic.id);
            setExpandedItem(null);
          }}
          activeOpacity={0.85}
        >
          <View style={[styles.topicIconCircle, { backgroundColor: `${topic.color}18` }]}>
            <Text style={styles.topicEmoji}>{topic.emoji}</Text>
          </View>
          <Text style={[styles.topicName, isSelected && styles.topicNameSelected]}>
            {topic.name} {completedTopics.includes(String(topic.id)) ? '✅' : (isTopicLocked(index, topic.id) ? '🔒' : '')}
          </Text>
          {isSelected && (
            <View style={styles.activeBadge}>
              <Icon name="check" size={12} color="#fff" />
            </View>
          )}
        </TouchableOpacity>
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
          title={"Class 3 Computer"}
          subtitle={"Hardware, Windows & MS Paint! 🚀"}
          levelLabel="CLASS 3"
          onBack={handleBack}
          rightActions={<SubjectHeaderDoneButton classKey="class3" subjectKey="computer" subjectName="Class 3 Computer" />}
          stats={[
            { icon: '', label: '💻 Tech Skills' },
            { icon: '', label: '🖱️ Interactive' },
            { icon: '⭐', label: 'Class 3' },
          ]}
        />

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.scrollContent, { paddingBottom: 40 }]}>
          <SubjectProgressBanner classKey="class3" subjectKey="computer" subjectName="Computer" />

          <View style={styles.menuIntroBanner}>
            <Text style={styles.menuIntroEmoji}>💻✨</Text>
            <View style={styles.menuIntroTextWrap}>
              <Text style={styles.menuIntroTitle}>Computer Learning Chapters</Text>
              <Text style={styles.menuIntroSubtitle}>Tap any heading below to open its dedicated learning page:</Text>
            </View>
          </View>

          <View style={styles.headingsCardList}>
            {topics.map((topic, index) => {
              const isLocked = isTopicLocked(index, topic.id);
              const isCompleted = completedTopics.includes(String(topic.id));
              const chipColor = topic.color || '#0284C7';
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
            keyword="Computers"
            subtitle="with Joy!"
            rightEmoji="💻"
            style={{ marginTop: 16, marginBottom: 8 }}
          />
        </ScrollView>
      </View>
    );
  }

  // PAGE 2: DEDICATED COMPUTER TOPIC DETAIL PAGE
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
          title={"Class 3 Computer"}
          subtitle={"Hardware, Windows & MS Paint! 🚀"}
          levelLabel="CLASS 3"
          onBack={() => {
              try {
                SoundHelper.stop();
              } catch (_) {}
              Vibration.vibrate(10);
              navigation.goBack();
            }}
          rightActions={<SubjectHeaderDoneButton classKey="class3" subjectKey="computer" subjectName="Class 3 Computer" />}
          stats={[
            { icon: '', label: '💻 Tech Skills' },
            { icon: '', label: '🖱️ Interactive' },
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
          <Icon name="arrow-back" size={15} color="#0284C7" />
          <Text style={[styles.breadcrumbBackPillText, { color: '#0284C7' }]}>All Headings</Text>
        </TouchableOpacity>
        <Text style={styles.breadcrumbTopicInfo}>
          Heading {currentTopicIndex + 1} of {topics.length}: {currentTopic?.name}
        </Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max(bottomInset + 20, 32) }]}
      >
        <SubjectProgressBanner classKey="class3" subjectKey="computer" subjectName="Computer" />
          <View style={styles.topicsGrid}>
            {topics.map((t) => (
              <TopicCard key={t.id} topic={t} />
            ))}
          </View>

          {/* SECTION 0: LOGO TURTLE */}
          {selectedTopic === 'logo_turtle' && (
            <Animated.View style={[styles.contentCard, { opacity: fadeAnim }]}>
              <View style={styles.contentHeader}>
                <Text style={styles.sectionEmoji}>🐢</Text>
                <View>
                  <Text style={styles.sectionTitle}>LOGO Turtle Graphics</Text>
                  <Text style={styles.sectionSubtitle}>कछुए के साथ कोडिंग और चित्र बनाना</Text>
                </View>
              </View>

              <View style={{ backgroundColor: '#ECFDF5', padding: 14, borderRadius: 14, marginBottom: 14, borderWidth: 1, borderColor: '#A7F3D0' }}>
                <Text style={{ fontSize: moderateScale(14), fontWeight: '800', color: '#065F46', marginBottom: 4 }}>
                  💡 What is LOGO?
                </Text>
                <Text style={{ fontSize: moderateScale(12), color: '#047857', lineHeight: 17 }}>
                  LOGO stands for Logic Oriented Graphic Oriented. The small triangle on the screen is called the TURTLE. When you give commands (called Primitives), the turtle walks with a pen and draws shapes!
                </Text>
              </View>

              <Text style={{ fontSize: moderateScale(15), fontWeight: '800', color: '#0F172A', marginBottom: 10 }}>
                📜 Essential LOGO Primitives:
              </Text>

              {logoPrimitives.map((p, idx) => (
                <View key={idx} style={[styles.infoRowCard, { borderLeftColor: p.color, borderLeftWidth: 4 }]}>
                  <Text style={styles.infoRowEmoji}>{p.emoji}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.infoRowTitle, { color: p.color }]}>{p.cmd}</Text>
                    <Text style={{ fontSize: moderateScale(12), color: '#475569', marginTop: 2 }}>{p.meaning}</Text>
                    <View style={{ backgroundColor: '#F1F5F9', padding: 4, borderRadius: 6, marginTop: 4 }}>
                      <Text style={{ fontSize: moderateScale(11), color: '#334155', fontWeight: '700', fontFamily: 'monospace' }}>
                        💻 Command: {p.example}
                      </Text>
                    </View>
                  </View>
                </View>
              ))}

              <Text style={{ fontSize: moderateScale(15), fontWeight: '800', color: '#0F172A', marginTop: 14, marginBottom: 10 }}>
                🎨 Magic Drawings with REPEAT:
              </Text>

              {logoShapes.map((s, idx) => (
                <View key={idx} style={{ backgroundColor: '#F8FAFC', padding: 12, borderRadius: 12, marginBottom: 10, borderWidth: 1, borderColor: '#E2E8F0' }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                    <Text style={{ fontSize: moderateScale(18), marginRight: 8 }}>{s.emoji}</Text>
                    <Text style={{ fontSize: moderateScale(14), fontWeight: '800', color: '#1E293B' }}>{s.shape}</Text>
                  </View>
                  <View style={{ backgroundColor: '#1E293B', padding: 8, borderRadius: 8, marginVertical: 6 }}>
                    <Text style={{ fontSize: moderateScale(13), color: '#38BDF8', fontWeight: '800', fontFamily: 'monospace' }}>
                      {s.code}
                    </Text>
                  </View>
                  <Text style={{ fontSize: moderateScale(11), color: '#64748B' }}>{s.desc}</Text>
                </View>
              ))}
            </Animated.View>
          )}

          {/* SECTION 0.5: TUX PAINT */}
          {selectedTopic === 'tuxpaint' && (
            <Animated.View style={[styles.contentCard, { opacity: fadeAnim }]}>
              <View style={styles.contentHeader}>
                <Text style={styles.sectionEmoji}>🐧</Text>
                <View>
                  <Text style={styles.sectionTitle}>Tux Paint Magic Tools</Text>
                  <Text style={styles.sectionSubtitle}>पेंगुइन टक्स का जादुई चित्रकारी स्टूडियो</Text>
                </View>
              </View>

              <View style={{ backgroundColor: '#F5F3FF', padding: 14, borderRadius: 14, marginBottom: 14, borderWidth: 1, borderColor: '#DDD6FE' }}>
                <Text style={{ fontSize: moderateScale(14), fontWeight: '800', color: '#5B21B6', marginBottom: 4 }}>
                  🎨 Award-Winning Kids Drawing Software
                </Text>
                <Text style={{ fontSize: moderateScale(12), color: '#6D28D9', lineHeight: 17 }}>
                  Tux Paint features fun sound effects when you select tools, and the lovable Tux Penguin at the bottom guides you on how to draw!
                </Text>
              </View>

              {tuxPaintTools.map((tool, idx) => (
                <View key={idx} style={[styles.infoRowCard, { borderLeftColor: tool.color, borderLeftWidth: 4 }]}>
                  <Text style={styles.infoRowEmoji}>{tool.emoji}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.infoRowTitle, { color: tool.color }]}>{tool.name}</Text>
                    <Text style={{ fontSize: moderateScale(12), color: '#475569', marginTop: 4 }}>{tool.desc}</Text>
                  </View>
                </View>
              ))}
            </Animated.View>
          )}

          {/* SECTION 1: INPUT & OUTPUT */}
          {selectedTopic === 'devices' && (
            <Animated.View style={[styles.contentCard, { opacity: fadeAnim }]}>
              <View style={styles.contentHeader}>
                <Text style={styles.sectionEmoji}>⚙️</Text>
                <View>
                  <Text style={styles.sectionTitle}>Input vs Output Devices</Text>
                  <Text style={styles.sectionSubtitle}>डेटा भेजने और परिणाम देखने वाले यंत्र</Text>
                </View>
              </View>

              <View style={styles.dualCompareRow}>
                <View style={[styles.dualBox, { backgroundColor: 'rgba(255, 107, 107, 0.15)', borderColor: '#FF6B6B' }]}>
                  <Text style={styles.dualBoxTitle}>📥 Input Devices</Text>
                  <Text style={styles.dualBoxText}>Sends data & instructions into the CPU.</Text>
                </View>
                <View style={[styles.dualBox, { backgroundColor: 'rgba(78, 205, 196, 0.15)', borderColor: '#4ECDC4' }]}>
                  <Text style={styles.dualBoxTitle}>📤 Output Devices</Text>
                  <Text style={styles.dualBoxText}>Shows final results & sound to the user.</Text>
                </View>
              </View>

              {hardwareDevices.map((item, idx) => (
                <View key={idx} style={styles.infoRowCard}>
                  <Text style={styles.infoRowEmoji}>{item.emoji}</Text>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Text style={styles.infoRowTitle}>{item.name}</Text>
                      <View style={[styles.typeTag, item.type === 'Input' ? styles.typeTagInput : styles.typeTagOutput]}>
                        <Text style={styles.typeTagText}>{item.type}</Text>
                      </View>
                    </View>
                    <Text style={styles.infoRowDesc}>{item.role}</Text>
                  </View>
                </View>
              ))}
            </Animated.View>
          )}

          {/* SECTION 2: STORAGE DEVICES */}
          {selectedTopic === 'storage' && (
            <Animated.View style={[styles.contentCard, { opacity: fadeAnim }]}>
              <View style={styles.contentHeader}>
                <Text style={styles.sectionEmoji}>💾</Text>
                <View>
                  <Text style={styles.sectionTitle}>How Computers Store Data</Text>
                  <Text style={styles.sectionSubtitle}>कम्प्यूटर की मेमोरी और स्टोरेज</Text>
                </View>
              </View>

              {storageDevices.map((item, idx) => (
                <View key={idx} style={styles.infoRowCard}>
                  <Text style={styles.infoRowEmoji}>{item.emoji}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.infoRowTitle}>{item.name}</Text>
                    <Text style={styles.infoRowDesc}>{item.desc}</Text>
                  </View>
                </View>
              ))}
            </Animated.View>
          )}

          {/* SECTION 3: WINDOWS DESKTOP */}
          {selectedTopic === 'windows' && (
            <Animated.View style={[styles.contentCard, { opacity: fadeAnim }]}>
              <View style={styles.contentHeader}>
                <Text style={styles.sectionEmoji}>🪟</Text>
                <View>
                  <Text style={styles.sectionTitle}>Understanding Windows Desktop</Text>
                  <Text style={styles.sectionSubtitle}>डेस्कटॉप, टास्कबार और स्टार्ट मेनू</Text>
                </View>
              </View>

              {desktopConcepts.map((item, idx) => (
                <View key={idx} style={styles.infoRowCard}>
                  <Text style={styles.infoRowEmoji}>{item.emoji}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.infoRowTitle}>{item.name}</Text>
                    <Text style={styles.infoRowDesc}>{item.desc}</Text>
                  </View>
                </View>
              ))}
            </Animated.View>
          )}

          {/* SECTION 4: MS PAINT TOOLS */}
          {selectedTopic === 'paint' && (
            <Animated.View style={[styles.contentCard, { opacity: fadeAnim }]}>
              <View style={styles.contentHeader}>
                <Text style={styles.sectionEmoji}>🎨</Text>
                <View>
                  <Text style={styles.sectionTitle}>MS Paint Drawing Tools</Text>
                  <Text style={styles.sectionSubtitle}>डिजिटल आर्ट और चित्रकारी के औजार</Text>
                </View>
              </View>

              {paintTools.map((item, idx) => (
                <View key={idx} style={styles.infoRowCard}>
                  <Text style={styles.infoRowEmoji}>{item.emoji}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.infoRowTitle}>{item.name}</Text>
                    <Text style={styles.infoRowDesc}>{item.desc}</Text>
                  </View>
                </View>
              ))}
            </Animated.View>
          )}

          {/* SECTION 5: KEYBOARD SHORTCUTS */}
          {selectedTopic === 'shortcuts' && (
            <Animated.View style={[styles.contentCard, { opacity: fadeAnim }]}>
              <View style={styles.contentHeader}>
                <Text style={styles.sectionEmoji}>⌨️</Text>
                <View>
                  <Text style={styles.sectionTitle}>Magic Keyboard Shortcuts</Text>
                  <Text style={styles.sectionSubtitle}>कम्प्यूटर के जादुई शॉर्टकट्स</Text>
                </View>
              </View>

              {shortcutList.map((item, idx) => (
                <View key={idx} style={styles.infoRowCard}>
                  <Text style={styles.infoRowEmoji}>{item.emoji}</Text>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Text style={styles.infoRowTitle}>{item.action}</Text>
                      <View style={styles.keyCapBadge}>
                        <Text style={styles.keyCapText}>{item.keys}</Text>
                      </View>
                    </View>
                    <Text style={styles.infoRowDesc}>{item.tip}</Text>
                  </View>
                </View>
              ))}
            </Animated.View>
          )}

          {/* SECTION 6: HARDWARE SORTER GAME */}
          {selectedTopic === 'sorter' && (
            <Animated.View style={[styles.contentCard, { opacity: fadeAnim }]}>
              <View style={styles.contentHeader}>
                <Text style={styles.sectionEmoji}>🎮</Text>
                <View>
                  <Text style={styles.sectionTitle}>Hardware Sorter Challenge</Text>
                  <Text style={styles.sectionSubtitle}>Identify: Input, Output, or Storage?</Text>
                </View>
              </View>

              <View style={styles.gameScoreRow}>
                <Text style={styles.gameScoreText}>⭐ Score: {sorterScore} pts</Text>
                <Text style={styles.gameRoundText}>Question #{sorterIndex + 1} / {sorterItems.length}</Text>
              </View>

              <View style={styles.gameCardHero}>
                <Text style={styles.gameHeroEmoji}>{sorterItems[sorterIndex].emoji}</Text>
                <Text style={styles.gameHeroName}>{sorterItems[sorterIndex].name}</Text>
                <Text style={styles.gameHeroHint}>💡 Hint: {sorterItems[sorterIndex].hint}</Text>
              </View>

              {sorterFeedback && (
                <View style={[styles.feedbackBanner, sorterFeedback.status === 'correct' ? styles.feedbackCorrect : styles.feedbackWrong]}>
                  <Text style={styles.feedbackText}>{sorterFeedback.msg}</Text>
                </View>
              )}

              <Text style={styles.choicePromptText}>Is this device Input, Output, or Storage?</Text>
              <View style={styles.gameButtonsRow}>
                <TouchableOpacity
                  style={[styles.gameChoiceBtn, { backgroundColor: '#FF6B6B' }]}
                  onPress={() => handleSorterAnswer('Input')}
                  activeOpacity={0.8}
                >
                  <Text style={styles.gameChoiceBtnText}>📥 Input</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.gameChoiceBtn, { backgroundColor: '#4ECDC4' }]}
                  onPress={() => handleSorterAnswer('Output')}
                  activeOpacity={0.8}
                >
                  <Text style={styles.gameChoiceBtnText}>📤 Output</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.gameChoiceBtn, { backgroundColor: '#A29BFE' }]}
                  onPress={() => handleSorterAnswer('Storage')}
                  activeOpacity={0.8}
                >
                  <Text style={styles.gameChoiceBtnText}>💾 Storage</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          )}
        
        
        {selectedTopic && (
          <TopicUnlockBar
            classKey="class3"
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
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTextContainer: {
    flex: 1,
    alignItems: 'center',
  },
  headerSpacer: {
    width: 42,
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
    color: '#fff',
    fontSize: moderateScale(11),
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  title: {
    fontSize: moderateScale(22),
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: moderateScale(13),
    color: 'rgba(255, 255, 255, 0.9)',
    marginTop: 2,
    textAlign: 'center',
  },
  scrollContent: {
    width: '100%',
    maxWidth: 860,
    alignSelf: 'center',
    paddingBottom: 30,
  },
  topicsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    padding: 16,
  },
  topicCardWrapper: {
    width: '48%',
    marginBottom: 12,
  },
  topicCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 90,
    position: 'relative',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  topicCardSelected: {
    borderColor: '#0284C7',
    borderWidth: 2,
    backgroundColor: '#F0F9FF',
  },
  topicIconCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  topicEmoji: {
    fontSize: moderateScale(22),
  },
  topicName: {
    fontSize: moderateScale(13),
    fontWeight: '700',
    color: '#1E293B',
    textAlign: 'center',
  },
  topicNameSelected: {
    color: '#0284C7',
  },
  activeBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#10B981',
    justifyContent: 'center',
    alignItems: 'center',
  },
  contentCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
  },
  contentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionEmoji: {
    fontSize: moderateScale(28),
    marginRight: 10,
  },
  sectionTitle: {
    color: '#0F172A',
    fontSize: moderateScale(16),
    fontWeight: '700',
  },
  sectionSubtitle: {
    color: '#64748B',
    fontSize: moderateScale(12),
    marginTop: 2,
  },
  dualCompareRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    gap: 8,
  },
  dualBox: {
    flex: 1,
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
  },
  dualBoxTitle: {
    color: '#0F172A',
    fontSize: moderateScale(13),
    fontWeight: '700',
    marginBottom: 4,
  },
  dualBoxText: {
    color: '#475569',
    fontSize: moderateScale(11),
    lineHeight: 15,
  },
  infoRowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  infoRowEmoji: {
    fontSize: moderateScale(26),
    marginRight: 12,
  },
  infoRowTitle: {
    color: '#1E293B',
    fontSize: moderateScale(14),
    fontWeight: '700',
  },
  infoRowDesc: {
    color: '#475569',
    fontSize: moderateScale(12),
    marginTop: 2,
    lineHeight: 16,
  },
  typeTag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  typeTagInput: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  typeTagOutput: {
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  typeTagText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#1E293B',
  },
  keyCapBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  keyCapText: {
    color: '#92400E',
    fontSize: moderateScale(11),
    fontWeight: '700',
  },
  gameScoreRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  gameScoreText: {
    color: '#059669',
    fontSize: moderateScale(13),
    fontWeight: '700',
  },
  gameRoundText: {
    color: '#0284C7',
    fontSize: moderateScale(12),
    fontWeight: '600',
  },
  gameCardHero: {
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  gameHeroEmoji: {
    fontSize: moderateScale(50),
    marginBottom: 8,
  },
  gameHeroName: {
    color: '#0F172A',
    fontSize: moderateScale(18),
    fontWeight: 'bold',
  },
  gameHeroHint: {
    color: '#64748B',
    fontSize: moderateScale(12),
    marginTop: 4,
    fontStyle: 'italic',
  },
  choicePromptText: {
    color: '#0F172A',
    fontSize: moderateScale(13),
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 10,
  },
  gameButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  gameChoiceBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 2,
  },
  gameChoiceBtnText: {
    color: '#fff',
    fontSize: moderateScale(13),
    fontWeight: 'bold',
  },
  feedbackBanner: {
    padding: 10,
    borderRadius: 10,
    marginBottom: 10,
    alignItems: 'center',
  },
  feedbackCorrect: {
    backgroundColor: '#DCFCE7',
    borderWidth: 1,
    borderColor: '#22C55E',
  },
  feedbackWrong: {
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#EF4444',
  },
  feedbackText: {
    color: '#0F172A',
    fontSize: moderateScale(12),
    fontWeight: '700',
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

export default Class3ComputerScreen;