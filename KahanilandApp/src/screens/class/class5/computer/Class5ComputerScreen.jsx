import SoundHelper from '../../../../utils/SoundHelper';
import classProgressService from '../../../../services/classProgressService';
import SubjectHeaderDoneButton from '../../../../components/SubjectHeaderDoneButton';
import ModernNurseryHeader from '../../../../components/ModernNurseryHeader';
import MascotFooterBanner from '../../../../components/MascotFooterBanner';
import SubjectProgressBanner from '../../../../components/SubjectProgressBanner';
import TopicUnlockBar from '../../../../components/TopicUnlockBar';
import React, { useState, useRef, useEffect } from 'react';
import {
  BackHandler,

  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  Vibration,
  Alert,
  StatusBar,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useScreenInsets } from '../../../../hooks/useScreenInsets';
import { moderateScale } from '../../../../utils/responsive';


// ============ CLASS 5 SCRATCH BLOCK PALETTE DEFINITIONS ============
const SCRATCH_BLOCKS = [
  // MOTION (Blue)
  {
    id: 'move_forward',
    category: 'motion',
    label: 'Move 25 Steps',
    labelHi: '25 कदम आगे बढ़ो',
    icon: 'arrow-forward',
    color: '#4D97FF',
    action: 'move',
  },
  {
    id: 'turn_right',
    category: 'motion',
    label: 'Turn Right 90°',
    labelHi: 'दाएं 90° घूमो',
    icon: 'rotate-right',
    color: '#4D97FF',
    action: 'turn_right',
  },
  {
    id: 'turn_left',
    category: 'motion',
    label: 'Turn Left 90°',
    labelHi: 'बाएं 90° घूमो',
    icon: 'rotate-left',
    color: '#4D97FF',
    action: 'turn_left',
  },
  {
    id: 'jump_up',
    category: 'motion',
    label: 'Jump Up & Down',
    labelHi: 'ऊंची छलांग लगाओ',
    icon: 'arrow-upward',
    color: '#4D97FF',
    action: 'jump',
  },

  // LOOKS (Purple)
  {
    id: 'say_hello',
    category: 'looks',
    label: 'Say "Hello! 😺"',
    labelHi: 'बोलो "नमस्ते!"',
    icon: 'chat-bubble',
    color: '#9966FF',
    action: 'say_hello',
  },
  {
    id: 'think_hmm',
    category: 'looks',
    label: 'Think "Hmm... 🤔"',
    labelHi: 'सोचो "हम्म..."',
    icon: 'psychology',
    color: '#9966FF',
    action: 'think_hmm',
  },
  {
    id: 'say_coding',
    category: 'looks',
    label: 'Say "I Love Coding! 🚀"',
    labelHi: 'बोलो "कोडिंग मजेदार है!"',
    icon: 'campaign',
    color: '#9966FF',
    action: 'say_coding',
  },
  {
    id: 'change_costume',
    category: 'looks',
    label: 'Next Costume 🐾',
    labelHi: 'कॉस्ट्यूम बदलो',
    icon: 'style',
    color: '#9966FF',
    action: 'costume',
  },

  // SOUND (Orange)
  {
    id: 'play_meow',
    category: 'sound',
    label: 'Play "Meow!" 🐱',
    labelHi: 'आवाज़ "म्याऊं!"',
    icon: 'volume-up',
    color: '#FF8C1A',
    action: 'meow',
  },
  {
    id: 'play_cheer',
    category: 'sound',
    label: 'Play "Hurray! 🎉"',
    labelHi: 'ताली और हुर्रे बोलो',
    icon: 'celebration',
    color: '#FF8C1A',
    action: 'cheer',
  },

  // CONTROL (Amber)
  {
    id: 'spin_360',
    category: 'control',
    label: 'Spin 360° Round 🌀',
    labelHi: 'पूरा 360° गोल घूमो',
    icon: 'refresh',
    color: '#E67E22',
    action: 'spin',
  },
  {
    id: 'wait_sec',
    category: 'control',
    label: 'Wait 1 Sec ⏱️',
    labelHi: '1 सेकंड रुको',
    icon: 'timer',
    color: '#E67E22',
    action: 'wait',
  },
];

// 3 Guided Coding Missions for Class 5
const MISSIONS = [
  {
    id: 'dance',
    title: 'Dance Party',
    titleHi: '🕺 कैट डांस पार्टी',
    badge: '🏆 Dance Maestro',
    goalHi: 'कैट को आगे बढ़ाएं, घुमाएं और म्याऊं कराएं!',
    initialBlocks: ['move_forward', 'turn_right', 'play_meow', 'spin_360', 'play_cheer'],
    requiredActions: ['move', 'turn_right', 'meow'],
  },
  {
    id: 'greet',
    title: 'Friendly Greeting',
    titleHi: '💬 कैट से नमस्ते',
    badge: '🏆 Storyteller Coder',
    goalHi: 'कैट को नमस्ते बोलना और सोचना सिखाएं!',
    initialBlocks: ['say_hello', 'think_hmm', 'say_coding', 'change_costume'],
    requiredActions: ['say_hello', 'think_hmm'],
  },
  {
    id: 'jump',
    title: 'Super Jump & Spin',
    titleHi: '🚀 सुपर कैट छलांग',
    badge: '🏆 Space Acrobat',
    goalHi: 'कैट को ऊंची छलांग, 360° स्पिन और जश्न सिखाएं!',
    initialBlocks: ['jump_up', 'spin_360', 'play_cheer', 'say_coding'],
    requiredActions: ['jump', 'spin'],
  },
];

const CATEGORIES = [
  { id: 'all', label: 'All (सभी)', color: '#6C5CE7' },
  { id: 'motion', label: '🔵 Motion (चलना)', color: '#4D97FF' },
  { id: 'looks', label: '🟣 Looks (दिखना)', color: '#9966FF' },
  { id: 'sound', label: '🟡 Sound (आवाज़)', color: '#FF8C1A' },
  { id: 'control', label: '🟠 Control (कंट्रोल)', color: '#E67E22' },
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const Class5ComputerScreen = ({ navigation, route }) => {
  const { statusBarHeight, bottomInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const [selectedTopic, setSelectedTopic] = useState(route?.params?.topicId || null);
  const [completedTopics, setCompletedTopics] = useState([]);

  // Animated Sprite values
  const spriteXAnim = useRef(new Animated.Value(0)).current;
  const spriteYAnim = useRef(new Animated.Value(0)).current;
  const spriteRotAnim = useRef(new Animated.Value(0)).current;
  const spriteScaleAnim = useRef(new Animated.Value(1)).current;

  // Simulator states
  const [spriteCoords, setSpriteCoords] = useState({ x: 0, y: 0, dir: 90 });
  const [costumeEmoji, setCostumeEmoji] = useState('🐱');
  const [speechBubble, setSpeechBubble] = useState(null);
  const [script, setScript] = useState([
    'move_forward',
    'turn_right',
    'play_meow',
    'spin_360',
    'play_cheer',
  ]);
  const [isRunning, setIsRunning] = useState(false);
  const [activeStepIndex, setActiveStepIndex] = useState(null);
  const [selectedMission, setSelectedMission] = useState('dance');
  const [completedMissions, setCompletedMissions] = useState([]);
  const [paletteCategory, setPaletteCategory] = useState('all');

  const isRunningRef = useRef(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
    return () => {
      isRunningRef.current = false;
    };
  }, []);

  // Load completed topics on mount
  useEffect(() => {
    let isMounted = true;
    classProgressService.getCompletedTopics('class5', 'computer').then((topics) => {
      if (isMounted && Array.isArray(topics)) {
        setCompletedTopics(topics);
      }
    });
    return () => { isMounted = false; };
  }, []);


  const topics = [
    { id: 'coding', name: 'Scratch Coding', icon: 'code', emoji: '🧩', gradient: ['#FF9F43', '#E67E22'] },
    { id: 'networks_cloud', name: 'Networks & Cloud', icon: 'cloud', emoji: '☁️', gradient: ['#0284C7', '#0369A1'] },
    { id: 'powerpoint', name: 'PowerPoint Slides', icon: 'slideshow', emoji: '📽️', gradient: ['#FF6B6B', '#EE5A24'] },
    { id: 'excel', name: 'Excel Formulas', icon: 'table-chart', emoji: '📊', gradient: ['#2ED573', '#26AF5F'] },
    { id: 'cyber', name: 'Cyber Security', icon: 'security', emoji: '🛡️', gradient: ['#A29BFE', '#6C63FF'] },
  ];


  // 5. Networks and Cloud Computing (Class 5 Core Computer)
  const networkConcepts = [
    { name: 'LAN (Local Area Network)', emoji: '🏢', desc: 'Connects computers within a small geographical area like your school computer lab, office floor, or home.' },
    { name: 'WAN (Wide Area Network)', emoji: '🌐', desc: 'Spans across cities, entire countries, or the whole world! The INTERNET is the largest and ultimate WAN.' },
    { name: 'Cloud Storage (क्लाउड स्टोरेज)', emoji: '☁️', desc: 'Instead of saving files on a single computer hard drive, your files are stored safely on remote internet servers (e.g. Google Drive, OneDrive) accessible anywhere!' },
    { name: 'Wi-Fi vs Ethernet Cable', emoji: '📶', desc: 'Wi-Fi transmits digital data through invisible radio waves without wires. Ethernet uses high-speed blue cables plugged into LAN ports.' },
    { name: 'Search Engines vs Websites', emoji: '🔍', desc: 'Google and Bing are Search Engines scanning the globe; school websites and YouTube are destination Web Portals.' },
  ];

  // 1. Scratch Block Coding
  const codingConcepts = [
    { name: 'What is an Algorithm?', emoji: '📋', desc: 'A step-by-step sequence of instructions written to solve a problem or complete a task.' },
    { name: 'Flowchart Symbols', emoji: '📊', desc: 'Start/End (Oval), Input/Output (Parallelogram), Action (Rectangle), Decision (Diamond).' },
    { name: 'Scratch Sprites & Stage', emoji: '🐱', desc: 'The Sprite is the actor/character (like the Scratch Cat), and the Stage is where it performs.' },
    { name: 'Block Categories', emoji: '🧱', desc: 'Motion (blue), Looks (purple), Sound (pink), Events (yellow), and Control Loops (orange).' },
    { name: 'Loops & Conditionals', emoji: '🔄', desc: 'Repeat 10 (runs code multiple times), and "If... Then" (makes smart decisions).' },
  ];

  // 2. PowerPoint
  const presentationConcepts = [
    { name: 'Slide Layouts', emoji: '🖼️', desc: 'Title Slide, Title and Content, Two Content, and Blank slide layouts.' },
    { name: 'Slide Transitions vs Animations', emoji: '✨', desc: 'Transitions are visual effects between slides; Animations are motion applied to text and images on a slide.' },
    { name: 'Shortcuts for Slide Show', emoji: '⌨️', desc: 'Press F5 to start from Slide 1; press Shift + F5 from current slide; press Esc to exit.' },
    { name: 'Inserting Media', emoji: '🎵', desc: 'Insert audio narration, video clips, tables, and SmartArt diagrams.' },
  ];

  // 3. Excel Spreadsheets
  const spreadsheetConcepts = [
    { name: 'Rows, Columns & Cells', emoji: '📐', desc: 'Rows are horizontal (1, 2, 3), Columns are vertical (A, B, C). Cell B4 is the intersection of Col B & Row 4.' },
    { name: 'All Formulas Start with "="', emoji: '🟰', desc: 'Every calculation in Excel must begin with an equal sign, e.g. =A1 + B1.' },
    { name: '=SUM( ) Function', emoji: '➕', desc: 'Quickly adds a range of numbers: =SUM(A1:A10) calculates the total.' },
    { name: '=AVERAGE( ) Function', emoji: '📈', desc: 'Calculates the mean average score of selected numbers: =AVERAGE(B2:B8).' },
    { name: '=MAX( ) & =MIN( )', emoji: '🏆', desc: '=MAX finds the highest number; =MIN finds the smallest number in a column.' },
  ];

  // 4. Cyber Security & Safety
  const cyberConcepts = [
    { name: 'Unbreakable Passwords', emoji: '🔑', desc: 'Use at least 8 characters with lowercase, UPPERCASE, digits (0-9), and symbols (@, #, $).' },
    { name: 'Malware & Viruses', emoji: '🦠', desc: 'Malicious software designed to damage computer files. Always keep Antivirus updated!' },
    { name: 'Phishing Traps', emoji: '🎣', desc: 'Fake emails and links pretending to be banks or schools. Never click or share OTPs!' },
    { name: 'Digital Footprint', emoji: '👣', desc: 'Everything you post, search, or share online leaves a permanent record on the internet.' },
  ];

  // Sequential Execution of Script
  const handleRunScript = async () => {
    if (isRunningRef.current) return;
    if (script.length === 0) {
      Alert.alert(
        'Script is Empty! 🧩',
        'Please add some Scratch blocks from the palette below! (नीचे दिए गए ब्लॉक्स को जोड़ें)'
      );
      return;
    }

    Vibration.vibrate(20);
    setIsRunning(true);
    isRunningRef.current = true;

    // Reset sprite visually before running
    spriteXAnim.setValue(0);
    spriteYAnim.setValue(0);
    spriteRotAnim.setValue(0);
    spriteScaleAnim.setValue(1);
    setSpriteCoords({ x: 0, y: 0, dir: 90 });
    setSpeechBubble(null);

    let currentX = 0;
    let currentY = 0;
    let currentRot = 0;

    for (let i = 0; i < script.length; i++) {
      if (!isRunningRef.current) break;
      const blockId = script[i];
      const block = SCRATCH_BLOCKS.find((b) => b.id === blockId);
      if (!block) continue;

      setActiveStepIndex(i);
      Vibration.vibrate(10);

      switch (block.action) {
        case 'move': {
          currentX = currentX > 100 ? -70 : currentX + 35;
          setSpriteCoords((prev) => ({ ...prev, x: currentX }));
          Animated.spring(spriteXAnim, {
            toValue: currentX,
            useNativeDriver: true,
            friction: 6,
          }).start();
          setCostumeEmoji((prev) => (prev === '🐱' ? '😸' : '🐱'));
          break;
        }
        case 'turn_right': {
          currentRot += 90;
          setSpriteCoords((prev) => ({ ...prev, dir: (prev.dir + 90) % 360 }));
          Animated.timing(spriteRotAnim, {
            toValue: currentRot,
            duration: 350,
            useNativeDriver: true,
          }).start();
          break;
        }
        case 'turn_left': {
          currentRot -= 90;
          setSpriteCoords((prev) => ({ ...prev, dir: (prev.dir - 90 + 360) % 360 }));
          Animated.timing(spriteRotAnim, {
            toValue: currentRot,
            duration: 350,
            useNativeDriver: true,
          }).start();
          break;
        }
        case 'jump': {
          currentY = -45;
          Animated.sequence([
            Animated.parallel([
              Animated.timing(spriteYAnim, {
                toValue: -45,
                duration: 220,
                useNativeDriver: true,
              }),
              Animated.spring(spriteScaleAnim, {
                toValue: 1.25,
                useNativeDriver: true,
              }),
            ]),
            Animated.parallel([
              Animated.timing(spriteYAnim, {
                toValue: 0,
                duration: 220,
                useNativeDriver: true,
              }),
              Animated.spring(spriteScaleAnim, {
                toValue: 1,
                useNativeDriver: true,
              }),
            ]),
          ]).start();
          
          break;
        }
        case 'say_hello': {
          setSpeechBubble({ text: 'Hello Friend! 😺', type: 'say' });
          
          break;
        }
        case 'think_hmm': {
          setSpeechBubble({ text: 'Hmm... 🤔', type: 'think' });
          
          break;
        }
        case 'say_coding': {
          setSpeechBubble({ text: 'Coding is Super Fun! 🚀', type: 'say' });
          
          break;
        }
        case 'costume': {
          setCostumeEmoji((prev) => (prev === '🐱' ? '😻' : '🐱'));
          Animated.sequence([
            Animated.timing(spriteScaleAnim, { toValue: 1.3, duration: 150, useNativeDriver: true }),
            Animated.timing(spriteScaleAnim, { toValue: 1, duration: 150, useNativeDriver: true }),
          ]).start();
          break;
        }
        case 'meow': {
          setSpeechBubble({ text: 'Meow! 🐾', type: 'say' });
          
          break;
        }
        case 'cheer': {
          setSpeechBubble({ text: 'Hurray! 🎉', type: 'say' });
          
          break;
        }
        case 'spin': {
          currentRot += 360;
          Animated.timing(spriteRotAnim, {
            toValue: currentRot,
            duration: 500,
            useNativeDriver: true,
          }).start();
          break;
        }
        case 'wait': {
          break;
        }
        default:
          break;
      }

      await sleep(750);
    }

    setIsRunning(false);
    isRunningRef.current = false;
    setActiveStepIndex(null);

    setTimeout(() => {
      setSpeechBubble(null);
    }, 1800);

    // Check mission completion
    if (selectedMission && selectedMission !== 'free') {
      const curMission = MISSIONS.find((m) => m.id === selectedMission);
      if (curMission) {
        const scriptActions = script.map((id) => {
          const b = SCRATCH_BLOCKS.find((x) => x.id === id);
          return b?.action;
        });
        const passed = curMission.requiredActions.every((act) => scriptActions.includes(act));
        if (passed && !completedMissions.includes(curMission.id)) {
          setCompletedMissions((prev) => [...prev, curMission.id]);
          Alert.alert(
            '🎉 Mission Complete! (शाबाश!)',
            `You solved the "${curMission.title}" mission!\n\nAward: ${curMission.badge} 🌟`
          );
          
        }
      }
    }
  };

  const handleResetScript = () => {
    Vibration.vibrate(10);
    isRunningRef.current = false;
    setIsRunning(false);
    setActiveStepIndex(null);
    spriteXAnim.setValue(0);
    spriteYAnim.setValue(0);
    spriteRotAnim.setValue(0);
    spriteScaleAnim.setValue(1);
    setSpriteCoords({ x: 0, y: 0, dir: 90 });
    setSpeechBubble(null);
    setCostumeEmoji('🐱');
  };

  const handleAddBlock = (blockId) => {
    Vibration.vibrate(10);
    if (script.length >= 8) {
      Alert.alert('Script Limit', 'Maximum 8 blocks in a sequence! Press ▶️ Run Code to test.');
      return;
    }
    setScript((prev) => [...prev, blockId]);
  };

  const handleRemoveBlock = (index) => {
    Vibration.vibrate(10);
    if (isRunning) return;
    setScript((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleClearScript = () => {
    Vibration.vibrate(15);
    if (isRunning) return;
    setScript([]);
  };

  const handleSelectMission = (mission) => {
    Vibration.vibrate(10);
    if (isRunning) return;
    setSelectedMission(mission.id);
    setScript(mission.initialBlocks || []);
    handleResetScript();
  };

  const filteredBlocks =
    paletteCategory === 'all'
      ? SCRATCH_BLOCKS
      : SCRATCH_BLOCKS.filter((b) => b.category === paletteCategory);

  const spinInterpolate = spriteRotAnim.interpolate({
    inputRange: [-3600, 3600],
    outputRange: ['-3600deg', '3600deg'],
  });


    const handleBack = () => {
    if (selectedTopic) {
      setSelectedTopic(null);
      return;
    }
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
    const isLocked = isTopicLocked(index, topic.id);
    return (
      <View style={styles.topicCardWrapper}>
        <TouchableOpacity
          style={styles.topicCardTouchable}
          onPress={() => {
            if (isLocked) {
              const prevTopic = index > 0 ? topics[index - 1] : null;
              classProgressService.showLockedTopicAlert(
                topic.name,
                prevTopic?.name || 'Previous Topic'
              );
              return;
            }
            try { SoundHelper.stop(); } catch (_) {}
            setSelectedTopic(topic.id);
          }}
          activeOpacity={0.88}
        >
          <LinearGradient
            colors={topic.gradient}
            style={[styles.topicCard, isSelected && styles.selectedTopicCard]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Text style={styles.topicEmoji}>{topic.emoji}</Text>
            <Icon name={topic.icon} size={24} color="#fff" />
            <Text style={styles.topicName}>{topic.name}</Text>
            {isSelected && (
              <View style={styles.activeBadge}>
                <Text style={styles.activeBadgeText}>✓</Text>
              </View>
            )}
          </LinearGradient>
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
          title={"Coding & Spreadsheets"}
          subtitle={"Coding, Presentations & Excel! 🚀"}
          levelLabel="CLASS 5"
          onBack={handleBack}
          rightActions={<SubjectHeaderDoneButton classKey="class5" subjectKey="computer" subjectName="Class 5 Computer" />}
          stats={[
            { icon: '', label: '💻 Tech Skills' },
            { icon: '', label: '🖱️ Interactive' },
            { icon: '⭐', label: 'Class 5' },
          ]}
        />

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.scrollContent, { paddingBottom: 40 }]}>
          <SubjectProgressBanner classKey="class5" subjectKey="computer" subjectName="Computer" />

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
              const chipColor = (topic.gradient && topic.gradient[0]) || '#0284C7';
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
                      <Text style={styles.headingEmoji}>{isLocked ? '🔒' : (topic.emoji || '💻')}</Text>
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
                      <Text style={styles.headingDescText}>{topic.desc || `Explore ${topic.name} and hands-on activities.`}</Text>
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

      {/* Header */}
      <ModernNurseryHeader
          title={"Coding & Spreadsheets"}
          subtitle={"Coding, Presentations & Excel! 🚀"}
          levelLabel="CLASS 5"
          onBack={handleBack}
          rightActions={<SubjectHeaderDoneButton classKey="class5" subjectKey="computer" subjectName="Class 5 Computer" />}
          stats={[
            { icon: '', label: '💻 Tech Skills' },
            { icon: '', label: '🖱️ Interactive' },
            { icon: '⭐', label: 'Class 5' },
          ]}
        />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(bottomInset + 20, 32) },
        ]}
      >
        <SubjectProgressBanner classKey="class5" subjectKey="computer" subjectName="Computer" />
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


          {/* SECTION 1: SCRATCH CODING & SIMULATOR */}
          {selectedTopic === 'coding' && (
            <Animated.View style={[styles.contentCard, { opacity: fadeAnim }]}>
              <View style={styles.contentHeader}>
                <Text style={styles.sectionEmoji}>🧩</Text>
                <View>
                  <Text style={styles.sectionTitle}>Scratch Block Coding Studio</Text>
                  <Text style={styles.sectionSubtitle}>विजुअल ब्लॉक कोडिंग, एल्गोरिदम और मिशन्स</Text>
                </View>
              </View>

              {/* Quick Guide Card */}
              <View style={styles.guideCard}>
                <View style={styles.guideHeaderRow}>
                  <Text style={styles.guideEmoji}>💡</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.guideTitle}>Scratch कोडिंग कैसे करें? (Quick Guide)</Text>
                    <Text style={styles.guideSub}>3 आसान चरणों में बिल्ली (Cat 🐱) को प्रोग्राम करें:</Text>
                  </View>
                </View>
                <View style={styles.guideStepsRow}>
                  <View style={styles.guideStepItem}>
                    <Text style={styles.guideStepNum}>1️⃣ मिशन चुनें</Text>
                    <Text style={styles.guideStepSub}>Pick Goal</Text>
                  </View>
                  <Icon name="arrow-forward" size={14} color="#FFEAA7" />
                  <View style={styles.guideStepItem}>
                    <Text style={styles.guideStepNum}>2️⃣ ब्लॉक्स जोड़ें</Text>
                    <Text style={styles.guideStepSub}>Add Blocks</Text>
                  </View>
                  <Icon name="arrow-forward" size={14} color="#FFEAA7" />
                  <View style={styles.guideStepItem}>
                    <Text style={styles.guideStepNum}>3️⃣ 🚩 चलाएं</Text>
                    <Text style={styles.guideStepSub}>Run Code</Text>
                  </View>
                </View>
              </View>

              {/* Guided Missions Carousel */}
              <View style={styles.missionsSection}>
                <View style={styles.missionsHeader}>
                  <Text style={styles.missionsTitle}>🎯 Coding Missions (मज़ेदार लक्ष्य):</Text>
                  <Text style={styles.missionsSubtitle}>
                    {completedMissions.length} / 3 Finished ✅
                  </Text>
                </View>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.missionsScroll}>
                  {MISSIONS.map((m) => {
                    const isSelected = selectedMission === m.id;
                    const isDone = completedMissions.includes(m.id);
                    return (
                      <TouchableOpacity
                        key={m.id}
                        style={[
                          styles.missionCard,
                          isSelected && styles.missionCardSelected,
                          isDone && styles.missionCardDone,
                        ]}
                        onPress={() => handleSelectMission(m)}
                        activeOpacity={0.85}
                      >
                        <View style={styles.missionCardTop}>
                          <Text style={styles.missionCardTitle}>{m.titleHi}</Text>
                          {isDone && <Icon name="check-circle" size={18} color="#2ED573" />}
                        </View>
                        <Text style={styles.missionCardGoal}>🎯 {m.goalHi}</Text>
                        <View style={styles.missionCardBottom}>
                          <Text style={styles.missionBadgeText}>{m.badge}</Text>
                          <View
                            style={[
                              styles.loadMissionBtn,
                              isSelected && styles.loadMissionBtnActive,
                            ]}
                          >
                            <Text style={styles.loadMissionBtnText}>
                              {isSelected ? 'Active ⚡' : 'Load 📥'}
                            </Text>
                          </View>
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                  <TouchableOpacity
                    style={[
                      styles.missionCard,
                      selectedMission === 'free' && styles.missionCardSelected,
                    ]}
                    onPress={() => {
                      setSelectedMission('free');
                      handleResetScript();
                    }}
                    activeOpacity={0.85}
                  >
                    <View style={styles.missionCardTop}>
                      <Text style={styles.missionCardTitle}>🛠️ Free Studio</Text>
                    </View>
                    <Text style={styles.missionCardGoal}>🎯 अपनी मर्जी से कोई भी कोड बनाकर खेलें!</Text>
                    <View style={styles.missionCardBottom}>
                      <Text style={styles.missionBadgeText}>🌟 Free Creator</Text>
                      <View style={styles.loadMissionBtn}>
                        <Text style={styles.loadMissionBtnText}>Open 🚀</Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                
        
      
        </ScrollView>
              </View>

              {/* Stage (Canvas & Controls) */}
              <View style={styles.scratchStage}>
                {/* Top Control Bar */}
                <View style={styles.stageTopBar}>
                  <TouchableOpacity
                    style={[styles.greenFlagBtn, isRunning && styles.greenFlagBtnRunning]}
                    onPress={handleRunScript}
                    disabled={isRunning}
                    activeOpacity={0.85}
                  >
                    <Icon name={isRunning ? 'hourglass-empty' : 'play-arrow'} size={22} color="#fff" />
                    <Text style={styles.greenFlagText}>
                      {isRunning
                        ? `Running (${(activeStepIndex ?? 0) + 1}/${script.length})...`
                        : '🚩 Run Code (चलाएं)'}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.stopBtn}
                    onPress={handleResetScript}
                    activeOpacity={0.85}
                  >
                    <Icon name="stop" size={18} color="#fff" />
                    <Text style={styles.stopText}>Reset</Text>
                  </TouchableOpacity>
                </View>

                {/* Coordinates & Status */}
                <View style={styles.coordsRow}>
                  <Text style={styles.coordsText}>
                    📍 Cat | X: {spriteCoords.x} | Y: {spriteCoords.y} | Dir: {spriteCoords.dir}°
                  </Text>
                  <Text style={styles.coordsStatus}>
                    {isRunning ? '🟢 Active' : '⚪ Ready'}
                  </Text>
                </View>

                {/* Stage Canvas View */}
                <View style={styles.stageCanvas}>
                  <View style={styles.stageGridX} />
                  <View style={styles.stageGridY} />

                  {speechBubble ? (
                    <View
                      style={[
                        styles.speechBubbleCard,
                        speechBubble.type === 'think' && styles.thoughtBubbleCard,
                      ]}
                    >
                      <Text style={styles.speechBubbleText}>{speechBubble.text}</Text>
                    </View>
                  ) : null}

                  <Animated.View
                    style={[
                      styles.spriteAvatarWrap,
                      {
                        transform: [
                          { translateX: spriteXAnim },
                          { translateY: spriteYAnim },
                          { rotate: spinInterpolate },
                          { scale: spriteScaleAnim },
                        ],
                      },
                    ]}
                  >
                    <Text style={{ fontSize: moderateScale(56) }}>{costumeEmoji}</Text>
                  </Animated.View>
                </View>
              </View>

              {/* Script Editor Stack */}
              <View style={styles.scriptArea}>
                <View style={styles.scriptAreaHeader}>
                  <View>
                    <Text style={styles.scriptAreaTitle}>📜 Script Stack (आपकी कोडिंग स्क्रिप्ट):</Text>
                    <Text style={styles.scriptAreaSub}>क्रमबद्ध निर्देश जो बिल्ली एक-एक करके करेगी</Text>
                  </View>
                  {script.length > 0 && !isRunning && (
                    <TouchableOpacity onPress={handleClearScript} style={styles.scriptClearBtn}>
                      <Icon name="delete-outline" size={16} color="#FF6B6B" />
                      <Text style={styles.scriptClearText}>Clear</Text>
                    </TouchableOpacity>
                  )}
                </View>

                {/* Header Flag Event Block */}
                <View style={styles.whenFlagBlock}>
                  <Text style={styles.whenFlagIcon}>🚩</Text>
                  <Text style={styles.whenFlagText}>When Green Flag Clicked (जब हरा झंडा दबे)</Text>
                </View>

                {/* Block Stack List */}
                {script.length === 0 ? (
                  <View style={styles.emptyScriptCard}>
                    <Text style={styles.emptyScriptEmoji}>👇</Text>
                    <Text style={styles.emptyScriptTitle}>स्क्रिप्ट अभी खाली है! (No blocks added)</Text>
                    <Text style={styles.emptyScriptSub}>
                      नीचे पैलेट से रंगीन ब्लॉक्स पर टैप करके जोड़ें या ऊपर से कोई मिशन लोड करें!
                    </Text>
                  </View>
                ) : (
                  script.map((blockId, index) => {
                    const block = SCRATCH_BLOCKS.find((b) => b.id === blockId);
                    if (!block) return null;
                    const isActive = isRunning && activeStepIndex === index;
                    return (
                      <View
                        key={`${blockId}_${index}`}
                        style={[
                          styles.scriptBlockItem,
                          { backgroundColor: block.color },
                          isActive && styles.scriptBlockItemActive,
                        ]}
                      >
                        <View style={styles.scriptBlockLeft}>
                          <Text style={styles.scriptBlockStepNum}>{index + 1}.</Text>
                          <Icon name={block.icon} size={18} color="#fff" style={{ marginRight: 6 }} />
                          <View>
                            <Text style={styles.scriptBlockLabel}>{block.label}</Text>
                            <Text style={styles.scriptBlockLabelHi}>{block.labelHi}</Text>
                          </View>
                        </View>
                        {isActive ? (
                          <View style={styles.activeStepPill}>
                            <Text style={styles.activeStepText}>▶ Active</Text>
                          </View>
                        ) : !isRunning ? (
                          <TouchableOpacity
                            onPress={() => handleRemoveBlock(index)}
                            style={styles.removeBlockBtn}
                          >
                            <Icon name="close" size={16} color="#fff" />
                          </TouchableOpacity>
                        ) : null}
                      </View>
                    );
                  })
                )}
              </View>

              {/* Block Palette Section */}
              <View style={styles.paletteSection}>
                <Text style={styles.paletteTitle}>🎨 Block Palette (कोडिंग ब्लॉक्स चुनें):</Text>
                <Text style={styles.paletteSubtitle}>
                  ब्लॉक पर टैप करके अपनी स्क्रिप्ट में जोड़ें (+ Tap to add block):
                </Text>

                {/* Category Filter Pills */}
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={styles.categoryFilterScroll}
                >
                  {CATEGORIES.map((cat) => {
                    const active = paletteCategory === cat.id;
                    return (
                      <TouchableOpacity
                        key={cat.id}
                        style={[
                          styles.catFilterChip,
                          active && { backgroundColor: cat.color, borderColor: '#fff' },
                        ]}
                        onPress={() => {
                          Vibration.vibrate(6);
                          setPaletteCategory(cat.id);
                        }}
                      >
                        <Text style={[styles.catFilterText, active && styles.catFilterTextActive]}>
                          {cat.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>

                {/* Palette Grid */}
                <View style={styles.paletteGrid}>
                  {filteredBlocks.map((block) => (
                    <TouchableOpacity
                      key={block.id}
                      style={[styles.paletteBlockCard, { backgroundColor: block.color }]}
                      onPress={() => handleAddBlock(block.id)}
                      activeOpacity={0.8}
                      disabled={isRunning}
                    >
                      <View style={styles.paletteBlockHeader}>
                        <Icon name={block.icon} size={18} color="#fff" />
                        <View style={styles.addPill}>
                          <Text style={styles.addPillText}>+ Add</Text>
                        </View>
                      </View>
                      <Text style={styles.paletteBlockName}>{block.label}</Text>
                      <Text style={styles.paletteBlockNameHi}>{block.labelHi}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Essential Concepts Section */}
              <Text style={[styles.blockPaletteTitle, { marginTop: 18 }]}>
                📚 Essential Coding Concepts (क्लास 5 कंप्यूटर):
              </Text>
              {codingConcepts.map((item, idx) => (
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

          {/* SECTION 1.5: NETWORKS & CLOUD */}
          {selectedTopic === 'networks_cloud' && (
            <Animated.View style={[styles.contentCard, { opacity: fadeAnim }]}>
              <View style={styles.contentHeader}>
                <Text style={styles.sectionEmoji}>☁️</Text>
                <View>
                  <Text style={styles.sectionTitle}>Computer Networks & Cloud</Text>
                  <Text style={styles.sectionSubtitle}>LAN, WAN, इंटरनेट और क्लाउड स्टोरेज</Text>
                </View>
              </View>

              <View style={{ backgroundColor: '#F0F9FF', padding: 12, borderRadius: 12, marginBottom: 14, borderWidth: 1, borderColor: '#BAE6FD' }}>
                <Text style={{ fontSize: moderateScale(13), fontWeight: '800', color: '#0369A1' }}>
                  💡 What is a Computer Network?
                </Text>
                <Text style={{ fontSize: moderateScale(12), color: '#0284C7', marginTop: 4, lineHeight: 17 }}>
                  When two or more computers are linked together to share files, printers, internet connection, and data, they form a NETWORK!
                </Text>
              </View>

              {networkConcepts.map((item, idx) => (
                <View key={idx} style={[styles.infoRowCard, { borderLeftColor: '#0284C7', borderLeftWidth: 4 }]}>
                  <Text style={styles.infoRowEmoji}>{item.emoji}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.infoRowTitle, { color: '#0284C7' }]}>{item.name}</Text>
                    <Text style={styles.infoRowDesc}>{item.desc}</Text>
                  </View>
                </View>
              ))}
            </Animated.View>
          )}

          {/* SECTION 2: POWERPOINT */}
          {selectedTopic === 'powerpoint' && (
            <Animated.View style={[styles.contentCard, { opacity: fadeAnim }]}>
              <View style={styles.contentHeader}>
                <Text style={styles.sectionEmoji}>📽️</Text>
                <View>
                  <Text style={styles.sectionTitle}>MS PowerPoint Presentations</Text>
                  <Text style={styles.sectionSubtitle}>स्लाइड शो, लेआउट और एनिमेशन</Text>
                </View>
              </View>

              {presentationConcepts.map((item, idx) => (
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

          {/* SECTION 3: EXCEL FORMULAS */}
          {selectedTopic === 'excel' && (
            <Animated.View style={[styles.contentCard, { opacity: fadeAnim }]}>
              <View style={styles.contentHeader}>
                <Text style={styles.sectionEmoji}>📊</Text>
                <View>
                  <Text style={styles.sectionTitle}>MS Excel & Spreadsheets</Text>
                  <Text style={styles.sectionSubtitle}>रो, कॉलम और गणितीय सूत्र (Formulas)</Text>
                </View>
              </View>

              {spreadsheetConcepts.map((item, idx) => (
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

          {/* SECTION 4: CYBER SECURITY */}
          {selectedTopic === 'cyber' && (
            <Animated.View style={[styles.contentCard, { opacity: fadeAnim }]}>
              <View style={styles.contentHeader}>
                <Text style={styles.sectionEmoji}>🛡️</Text>
                <View>
                  <Text style={styles.sectionTitle}>Cyber Security & Ethics</Text>
                  <Text style={styles.sectionSubtitle}>ऑनलाइन सुरक्षा, वायरस और पासवर्ड नियम</Text>
                </View>
              </View>

              {cyberConcepts.map((item, idx) => (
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
        
        
        {selectedTopic && (
          <TopicUnlockBar
            classKey="class5"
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
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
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
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  title: {
    fontSize: moderateScale(20),
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: moderateScale(13),
    color: 'rgba(255, 255, 255, 0.9)',
    marginTop: 2,
    textAlign: 'center',
  },
  headerSpacer: {
    width: 40,
  },
  scrollContent: {
    width: '100%',
    maxWidth: 860,
    alignSelf: 'center',
    paddingBottom: 32,
  },
  topicsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  topicCardWrapper: {
    width: '48%',
    marginBottom: 12,
  },
  topicCardTouchable: {
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  topicCard: {
    padding: 14,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 88,
    position: 'relative',
  },
  selectedTopicCard: {
    borderWidth: 2.5,
    borderColor: '#FFFFFF',
  },
  topicEmoji: {
    fontSize: moderateScale(22),
    marginBottom: 4,
  },
  topicName: {
    color: '#FFFFFF',
    fontSize: moderateScale(13),
    fontWeight: '700',
    marginTop: 4,
    textAlign: 'center',
  },
  activeBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: '#FFFFFF',
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
  },
  activeBadgeText: {
    color: '#0284C7',
    fontSize: 11,
    fontWeight: 'bold',
  },
  contentCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  contentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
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
    marginTop: 1,
  },

  // Guide banner
  guideCard: {
    backgroundColor: '#EFF6FF',
    borderRadius: 14,
    padding: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  guideHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  guideEmoji: {
    fontSize: moderateScale(22),
    marginRight: 8,
  },
  guideTitle: {
    color: '#1E40AF',
    fontSize: moderateScale(13),
    fontWeight: '700',
  },
  guideSub: {
    color: '#3B82F6',
    fontSize: moderateScale(11),
    marginTop: 2,
  },
  guideStepsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#DBEAFE',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
  guideStepItem: {
    alignItems: 'center',
    flex: 1,
  },
  guideStepNum: {
    color: '#1E3A8A',
    fontSize: moderateScale(11),
    fontWeight: '700',
  },
  guideStepSub: {
    color: '#2563EB',
    fontSize: moderateScale(9),
    marginTop: 1,
  },

  // Missions section
  missionsSection: {
    marginBottom: 14,
  },
  missionsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  missionsTitle: {
    color: '#0F172A',
    fontSize: moderateScale(13),
    fontWeight: '700',
  },
  missionsSubtitle: {
    color: '#059669',
    fontSize: moderateScale(11),
    fontWeight: '600',
  },
  missionsScroll: {
    flexDirection: 'row',
  },
  missionCard: {
    width: moderateScale(200),
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    padding: 12,
    marginRight: 10,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    justifyContent: 'space-between',
  },
  missionCardSelected: {
    borderColor: '#0284C7',
    backgroundColor: '#F0F9FF',
  },
  missionCardDone: {
    borderColor: '#10B981',
  },
  missionCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  missionCardTitle: {
    color: '#0F172A',
    fontSize: moderateScale(13),
    fontWeight: '700',
    flex: 1,
  },
  missionCardGoal: {
    color: '#475569',
    fontSize: moderateScale(11),
    lineHeight: 15,
    marginVertical: 4,
  },
  missionCardBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  missionBadgeText: {
    color: '#D97706',
    fontSize: moderateScale(10),
    fontWeight: '600',
  },
  loadMissionBtn: {
    backgroundColor: '#E2E8F0',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  loadMissionBtnActive: {
    backgroundColor: '#0284C7',
  },
  loadMissionBtnText: {
    color: '#fff',
    fontSize: moderateScale(10),
    fontWeight: '700',
  },

  // Scratch Stage
  scratchStage: {
    backgroundColor: '#0F172A',
    borderRadius: 16,
    padding: 12,
    marginBottom: 14,
    borderWidth: 2,
    borderColor: '#38BDF8',
    elevation: 4,
  },
  stageTopBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  greenFlagBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#10B981',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    elevation: 3,
  },
  greenFlagBtnRunning: {
    backgroundColor: '#F59E0B',
  },
  greenFlagText: {
    color: '#fff',
    fontSize: moderateScale(12),
    fontWeight: 'bold',
    marginLeft: 4,
  },
  stopBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EF4444',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  stopText: {
    color: '#fff',
    fontSize: moderateScale(12),
    fontWeight: '700',
    marginLeft: 3,
  },
  coordsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginBottom: 8,
  },
  coordsText: {
    color: '#38BDF8',
    fontSize: moderateScale(10),
    fontWeight: '600',
    fontFamily: 'monospace',
  },
  coordsStatus: {
    color: '#FDE047',
    fontSize: moderateScale(10),
    fontWeight: '700',
  },
  stageCanvas: {
    height: 170,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  stageGridX: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '50%',
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  stageGridY: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: '50%',
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  speechBubbleCard: {
    backgroundColor: '#fff',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 12,
    position: 'absolute',
    top: 14,
    borderWidth: 2,
    borderColor: '#4D97FF',
    elevation: 3,
    zIndex: 10,
  },
  thoughtBubbleCard: {
    borderColor: '#9966FF',
    borderRadius: 16,
    borderStyle: 'dashed',
  },
  speechBubbleText: {
    color: '#111',
    fontSize: moderateScale(12),
    fontWeight: 'bold',
  },
  spriteAvatarWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  scriptAreaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  scriptAreaTitle: {
    color: '#0F172A',
    fontSize: moderateScale(13),
    fontWeight: '700',
  },
  scriptAreaSub: {
    color: '#64748B',
    fontSize: moderateScale(10),
    marginTop: 1,
  },
  scriptClearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  scriptClearText: {
    color: '#DC2626',
    fontSize: moderateScale(11),
    fontWeight: '600',
    marginLeft: 2,
  },
  whenFlagBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFBF00',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    marginBottom: 4,
  },
  whenFlagIcon: {
    fontSize: moderateScale(16),
    marginRight: 6,
  },
  whenFlagText: {
    color: '#000',
    fontSize: moderateScale(12),
    fontWeight: 'bold',
  },
  emptyScriptCard: {
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderStyle: 'dashed',
  },
  emptyScriptEmoji: {
    fontSize: moderateScale(24),
    marginBottom: 4,
  },
  emptyScriptTitle: {
    color: '#0F172A',
    fontSize: moderateScale(12),
    fontWeight: '700',
  },
  emptyScriptSub: {
    color: '#64748B',
    fontSize: moderateScale(10),
    textAlign: 'center',
    marginTop: 2,
  },
  scriptBlockItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 4,
    elevation: 2,
    borderLeftWidth: 4,
    borderLeftColor: '#fff',
  },
  scriptBlockItemActive: {
    borderWidth: 2,
    borderColor: '#FFD700',
    backgroundColor: '#FFA502',
  },
  scriptBlockLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  scriptBlockStepNum: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: moderateScale(11),
    fontWeight: 'bold',
    marginRight: 6,
    width: 18,
  },
  scriptBlockLabel: {
    color: '#fff',
    fontSize: moderateScale(11),
    fontWeight: 'bold',
  },
  scriptBlockLabelHi: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: moderateScale(9),
    marginTop: 1,
  },
  activeStepPill: {
    backgroundColor: '#FFD700',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  activeStepText: {
    color: '#000',
    fontSize: moderateScale(9),
    fontWeight: 'bold',
  },
  removeBlockBtn: {
    padding: 4,
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: 12,
  },

  // Palette Section
  paletteSection: {
    marginTop: 6,
  },
  paletteTitle: {
    color: '#0F172A',
    fontSize: moderateScale(13),
    fontWeight: '700',
  },
  paletteSubtitle: {
    color: '#64748B',
    fontSize: moderateScale(10),
    marginTop: 1,
    marginBottom: 8,
  },
  categoryFilterScroll: {
    marginBottom: 10,
  },
  catFilterChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
    marginRight: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  catFilterText: {
    color: '#64748B',
    fontSize: moderateScale(11),
    fontWeight: '600',
  },
  catFilterTextActive: {
    color: '#fff',
    fontWeight: 'bold',
  },
  paletteGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  paletteBlockCard: {
    width: '48.5%',
    padding: 10,
    borderRadius: 10,
    marginBottom: 8,
    elevation: 2,
  },
  paletteBlockHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  addPill: {
    backgroundColor: 'rgba(0,0,0,0.25)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  addPillText: {
    color: '#fff',
    fontSize: moderateScale(9),
    fontWeight: 'bold',
  },
  paletteBlockName: {
    color: '#fff',
    fontSize: moderateScale(11),
    fontWeight: 'bold',
  },
  paletteBlockNameHi: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: moderateScale(9),
    marginTop: 1,
  },
  blockPaletteTitle: {
    color: '#0F172A',
    fontSize: moderateScale(13),
    fontWeight: '700',
    marginBottom: 8,
  },
  infoRowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  infoRowEmoji: {
    fontSize: moderateScale(26),
    marginRight: 12,
  },
  infoRowTitle: {
    color: '#0F172A',
    fontSize: moderateScale(14),
    fontWeight: '700',
  },
  infoRowDesc: {
    color: '#475569',
    fontSize: moderateScale(12),
    marginTop: 2,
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

export default Class5ComputerScreen;