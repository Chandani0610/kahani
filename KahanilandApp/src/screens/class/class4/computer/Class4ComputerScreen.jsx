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


const Class4ComputerScreen = ({ navigation, route }) => {
  const { statusBarHeight, bottomInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const [selectedTopic, setSelectedTopic] = useState(route?.params?.topicId || null);
  const [completedTopics, setCompletedTopics] = useState([]);

  // Interactive Word Formatting Playground states
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  const [isUnderline, setIsUnderline] = useState(false);
  const [selectedTextColor, setSelectedTextColor] = useState('#0F172A');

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

  const [textAlign, setTextAlign] = useState('center');
  const [fontSizeLevel, setFontSizeLevel] = useState('medium');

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
    classProgressService.getCompletedTopics('class4', 'computer').then((topics) => {
      if (isMounted && Array.isArray(topics)) {
        setCompletedTopics(topics);
      }
    });
    return () => { isMounted = false; };
  }, []);


  const topics = [
    { id: 'flowcharts', name: 'Algorithms & Flowcharts', icon: 'account-tree', emoji: '📊', gradient: ['#6C5CE7', '#8E44AD'] },
    { id: 'powerpoint', name: 'MS PowerPoint', icon: 'slideshow', emoji: '📽️', gradient: ['#FF6B6B', '#EE5A24'] },
    { id: 'word', name: 'MS Word & Docs', icon: 'description', emoji: '📝', gradient: ['#45B7D1', '#0984E3'] },
    { id: 'playground', name: 'Word Playground', icon: 'format-paint', emoji: '🎨', gradient: ['#FF9F43', '#E67E22'] },
    { id: 'internet', name: 'Browsers & Search', icon: 'language', emoji: '🌐', gradient: ['#2ED573', '#26AF5F'] },
    { id: 'email', name: 'Email & Netiquette', icon: 'mail', emoji: '📧', gradient: ['#A29BFE', '#6C63FF'] },
    { id: 'files', name: 'Files & Folders', icon: 'folder', emoji: '📁', gradient: ['#00CEC9', '#0984E3'] },
  ];


  // Grade 4 Algorithms & Flowcharts
  const flowchartSymbols = [
    { name: 'Start / Stop Box (Oval)', role: 'Marks the beginning and end of any flowchart', emoji: '🛑', color: '#10B981' },
    { name: 'Input / Output Box (Parallelogram)', role: 'Accepts input (e.g. Read A, B) or displays result (e.g. Print Sum)', emoji: '📥', color: '#0EA5E9' },
    { name: 'Process Box (Rectangle)', role: 'Represents calculations and actions (e.g. Sum = A + B)', emoji: '⚙️', color: '#F59E0B' },
    { name: 'Decision Box (Diamond)', role: 'Tests a condition with two outcomes (Yes/True or No/False)', emoji: '💎', color: '#8B5CF6' },
    { name: 'Flow Lines & Arrows', role: 'Connects symbols showing the exact direction of program flow', emoji: '➡️', color: '#64748B' },
  ];

  const sampleAlgorithm = [
    { step: 'Step 1: Start', desc: 'Begin the process' },
    { step: 'Step 2: Input Numbers', desc: 'Take first number A and second number B' },
    { step: 'Step 3: Process / Add', desc: 'Calculate Sum = A + B' },
    { step: 'Step 4: Output / Print', desc: 'Display the calculated Sum on screen' },
    { step: 'Step 5: Stop', desc: 'End the algorithm execution' },
  ];

  // Grade 4 PowerPoint Essentials
  const pptConcepts = [
    { name: 'What is a Slide?', emoji: '🖼️', desc: 'An individual page of a presentation containing text, pictures, shapes, and charts.' },
    { name: 'Starting Slide Show (F5)', emoji: '📽️', desc: 'Press key F5 to start full-screen presentation from Slide 1; press Esc to exit.' },
    { name: 'Slide Transitions vs Animations', emoji: '✨', desc: 'Transitions are visual motion when moving between slides. Animations are motion applied to text and images on a slide.' },
    { name: 'Inserting Shapes & WordArt', emoji: '🎨', desc: 'Use Insert tab to add 3D stars, arrows, callout banners, and decorative WordArt text.' },
  ];

  // 1. MS Word Concepts
  const wordConcepts = [
    { name: 'Ribbon & Tabs', emoji: '🎀', desc: 'Home, Insert, Page Layout, View tabs group all formatting tools logically.' },
    { name: 'Text Formatting (Font)', emoji: '🔤', desc: 'Change font family (Arial, Times New Roman), size (12pt, 16pt), and font color.' },
    { name: 'Bold, Italic & Underline', emoji: '✒️', desc: 'Bold makes text thicker, Italic slants text, and Underline draws a line underneath.' },
    { name: 'Paragraph Alignment', emoji: '📄', desc: 'Align Left (Ctrl+L), Center (Ctrl+E), Align Right (Ctrl+R), or Justify (Ctrl+J).' },
    { name: 'Bullets & Numbering', emoji: '🔢', desc: 'Creates neat lists with dots, checkmarks, or numbered points 1, 2, 3.' },
    { name: 'Cut, Copy & Paste', emoji: '✂️', desc: 'Cut (Ctrl+X) removes text to paste elsewhere; Copy (Ctrl+C) duplicates text.' },
  ];

  // 2. Browser vs Search Engine
  const internetConcepts = [
    { name: 'Web Browser (The Viewer)', emoji: '🧭', examples: 'Google Chrome, Mozilla Firefox, Microsoft Edge, Safari', desc: 'Application software installed on your PC to view websites and pages.' },
    { name: 'Search Engine (The Finder)', emoji: '🔍', examples: 'Google Search, Bing, DuckDuckGo, Yahoo', desc: 'A special website that scans the World Wide Web to find answers to your questions.' },
    { name: 'Parts of a URL', emoji: '🔗', examples: 'https://www.kahaniland.com', desc: 'Protocol (https://) + Domain name (kahaniland.com) = Unique address of a website.' },
    { name: 'Browser Navigation', emoji: '⏮️', examples: 'Back, Forward, Reload, Bookmark', desc: 'Use Back arrow to go to previous page; star icon to Bookmark favorite websites.' },
  ];

  // 3. Email & Communication
  const emailConcepts = [
    { name: 'Email Address Structure', emoji: '📧', desc: 'Format: username@gmail.com. Has username, "@" symbol, and host domain name.' },
    { name: 'Inbox vs Sent Items', emoji: '📬', desc: 'Inbox stores received letters; Sent folder keeps copies of letters you mailed.' },
    { name: 'Compose & Subject Line', emoji: '✍️', desc: 'Compose opens a blank email. The Subject line summarizes what the email is about.' },
    { name: 'Attachments (Paperclip)', emoji: '📎', desc: 'Allows you to attach digital drawings, PDF files, and photos with your message.' },
    { name: 'Good Netiquette', emoji: '🤝', desc: 'Always write polite greetings, avoid writing in ALL CAPS (shouting), and never share passwords!' },
  ];

  // 4. File and Folder Management
  const fileConcepts = [
    { name: 'What is a File?', emoji: '📄', desc: 'A collection of digital data saved under a single name (.docx, .jpg, .mp3, .pdf).' },
    { name: 'What is a Folder?', emoji: '📁', desc: 'A virtual directory or drawer used to store and organize related files neatly.' },
    { name: 'Creating & Renaming', emoji: '🏷️', desc: 'Right-click empty space → New → Folder. Press F2 or right-click to Rename.' },
    { name: 'The Recycle Bin', emoji: '🗑️', desc: 'Trash can for deleted files. You can Restore mistakenly deleted files, or Empty it.' },
  ];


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
            Vibration.vibrate(8);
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

  const getPreviewFontSize = () => {
    if (fontSizeLevel === 'small') return moderateScale(14);
    if (fontSizeLevel === 'large') return moderateScale(22);
    return moderateScale(17);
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
          title={"Word & Internet"}
          subtitle={"Word Formatting, Internet & Emails! 🌟"}
          levelLabel="CLASS 4"
          onBack={handleBack}
          rightActions={<SubjectHeaderDoneButton classKey="class4" subjectKey="computer" subjectName="Class 4 Computer" />}
          stats={[
            { icon: '', label: '💻 Tech Skills' },
            { icon: '', label: '🖱️ Interactive' },
            { icon: '⭐', label: 'Class 4' },
          ]}
        />

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.scrollContent, { paddingBottom: 40 }]}>
          <SubjectProgressBanner classKey="class4" subjectKey="computer" subjectName="Computer" />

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

      {/* Header */}
      <ModernNurseryHeader
          title={"Word & Internet"}
          subtitle={"Word Formatting, Internet & Emails! 🌟"}
          levelLabel="CLASS 4"
          onBack={() => {
              Vibration.vibrate(10);
              navigation.goBack();
            }}
          rightActions={<SubjectHeaderDoneButton classKey="class4" subjectKey="computer" subjectName="Class 4 Computer" />}
          stats={[
            { icon: '', label: '💻 Tech Skills' },
            { icon: '', label: '🖱️ Interactive' },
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
          <Icon name="arrow-back" size={15} color="#0284C7" />
          <Text style={[styles.breadcrumbBackPillText, { color: '#0284C7' }]}>All Headings</Text>
        </TouchableOpacity>
        <Text style={styles.breadcrumbTopicInfo}>
          Heading {currentTopicIndex + 1} of {topics.length}: {currentTopic?.name}
        </Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(bottomInset + 20, 32) },
        ]}
      >
        <SubjectProgressBanner classKey="class4" subjectKey="computer" subjectName="Computer" />
        {/* Topics Grid */}
        <View style={styles.topicsGrid}>
          {topics.map((t) => (
            <TopicCard key={t.id} topic={t} />
          ))}
        </View>

        {/* SECTION 0: ALGORITHMS & FLOWCHARTS */}
        {selectedTopic === 'flowcharts' && (
          <Animated.View style={[styles.contentCard, { opacity: fadeAnim }]}>
            <View style={styles.contentHeader}>
              <Text style={styles.sectionEmoji}>📊</Text>
              <View>
                <Text style={styles.sectionTitle}>Algorithms & Flowcharts</Text>
                <Text style={styles.sectionSubtitle}>समस्या हल करने का चरणबद्ध नक्शा</Text>
              </View>
            </View>

            <View style={{ backgroundColor: '#EEF2FF', padding: 12, borderRadius: 12, marginBottom: 14, borderWidth: 1, borderColor: '#C7D2FE' }}>
              <Text style={{ fontSize: moderateScale(13), fontWeight: '800', color: '#3730A3' }}>
                💡 What is an Algorithm?
              </Text>
              <Text style={{ fontSize: moderateScale(12), color: '#4338CA', marginTop: 4, lineHeight: 17 }}>
                An Algorithm is a step-by-step sequence of instructions in plain English to accomplish a task. A Flowchart is the diagrammatic / graphical representation of an algorithm!
              </Text>
            </View>

            <Text style={{ fontSize: moderateScale(14), fontWeight: '800', color: '#0F172A', marginBottom: 8 }}>
              📐 5 Standard Flowchart Symbols:
            </Text>
            {flowchartSymbols.map((item, idx) => (
              <View key={idx} style={[styles.infoRowCard, { borderLeftColor: item.color, borderLeftWidth: 4 }]}>
                <Text style={styles.infoRowEmoji}>{item.emoji}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.infoRowTitle, { color: item.color }]}>{item.name}</Text>
                  <Text style={{ fontSize: moderateScale(12), color: '#475569', marginTop: 2 }}>{item.role}</Text>
                </View>
              </View>
            ))}

            <Text style={{ fontSize: moderateScale(14), fontWeight: '800', color: '#0F172A', marginTop: 12, marginBottom: 8 }}>
              📝 Example: Algorithm to Add Two Numbers:
            </Text>
            {sampleAlgorithm.map((item, idx) => (
              <View key={idx} style={{ backgroundColor: '#F8FAFC', padding: 10, borderRadius: 10, marginBottom: 6, borderWidth: 1, borderColor: '#E2E8F0', flexDirection: 'row', alignItems: 'center' }}>
                <View style={{ backgroundColor: '#6C5CE7', width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 10 }}>
                  <Text style={{ color: '#FFF', fontSize: 12, fontWeight: '800' }}>{idx + 1}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: moderateScale(13), fontWeight: '800', color: '#1E293B' }}>{item.step}</Text>
                  <Text style={{ fontSize: moderateScale(11), color: '#64748B' }}>{item.desc}</Text>
                </View>
              </View>
            ))}
          </Animated.View>
        )}

        {/* SECTION 0.5: MS POWERPOINT */}
        {selectedTopic === 'powerpoint' && (
          <Animated.View style={[styles.contentCard, { opacity: fadeAnim }]}>
            <View style={styles.contentHeader}>
              <Text style={styles.sectionEmoji}>📽️</Text>
              <View>
                <Text style={styles.sectionTitle}>MS PowerPoint Presentations</Text>
                <Text style={styles.sectionSubtitle}>स्लाइड और एनिमेशन का जादू</Text>
              </View>
            </View>

            {pptConcepts.map((item, idx) => (
              <View key={idx} style={[styles.infoRowCard, { borderLeftColor: '#FF6B6B', borderLeftWidth: 4 }]}>
                <Text style={styles.infoRowEmoji}>{item.emoji}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.infoRowTitle, { color: '#FF6B6B' }]}>{item.name}</Text>
                  <Text style={{ fontSize: moderateScale(12), color: '#475569', marginTop: 2 }}>{item.desc}</Text>
                </View>
              </View>
            ))}
          </Animated.View>
        )}

        {/* SECTION 1: MS WORD BASICS */}
        {selectedTopic === 'word' && (
          <Animated.View style={[styles.contentCard, { opacity: fadeAnim }]}>
            <View style={styles.contentHeader}>
              <Text style={styles.sectionEmoji}>📝</Text>
              <View>
                <Text style={styles.sectionTitle}>Word Processing Essentials</Text>
                <Text style={styles.sectionSubtitle}>वर्ड डॉक्यूमेंट और टेक्स्ट फॉर्मेटिंग</Text>
              </View>
            </View>

            {wordConcepts.map((item, idx) => (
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

        {/* SECTION 2: INTERACTIVE WORD PLAYGROUND */}
        {selectedTopic === 'playground' && (
          <Animated.View style={[styles.contentCard, { opacity: fadeAnim }]}>
            <View style={styles.contentHeader}>
              <Text style={styles.sectionEmoji}>🎨</Text>
              <View>
                <Text style={styles.sectionTitle}>Interactive Formatting Playground</Text>
                <Text style={styles.sectionSubtitle}>लाइव टेक्स्ट स्टाइलिंग का अनुभव करें</Text>
              </View>
            </View>

            {/* Live Preview Box */}
            <View style={styles.playgroundPreviewCard}>
              <Text
                style={[
                  styles.playgroundPreviewText,
                  {
                    fontSize: getPreviewFontSize(),
                    color: selectedTextColor,
                    textAlign: textAlign,
                    fontWeight: isBold ? 'bold' : 'normal',
                    fontStyle: isItalic ? 'italic' : 'normal',
                    textDecorationLine: isUnderline ? 'underline' : 'none',
                  },
                ]}
              >
                Kahaniland Learning is Awesome! ⭐
              </Text>
              <Text style={styles.previewSubCaption}>
                Font: Arial • {fontSizeLevel.toUpperCase()} • Align: {textAlign.toUpperCase()}
              </Text>
            </View>

            {/* Formatting Toolbar */}
            <Text style={styles.controlSectionLabel}>1. Style Toggles (B / I / U):</Text>
            <View style={styles.toolbarRow}>
              <TouchableOpacity
                style={[styles.toolBtn, isBold && styles.toolBtnActive]}
                onPress={() => { Vibration.vibrate(8); setIsBold(!isBold); }}
              >
                <Text style={[styles.toolBtnText, { fontWeight: 'bold' }]}>B (Bold)</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.toolBtn, isItalic && styles.toolBtnActive]}
                onPress={() => { Vibration.vibrate(8); setIsItalic(!isItalic); }}
              >
                <Text style={[styles.toolBtnText, { fontStyle: 'italic' }]}>I (Italic)</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.toolBtn, isUnderline && styles.toolBtnActive]}
                onPress={() => { Vibration.vibrate(8); setIsUnderline(!isUnderline); }}
              >
                <Text style={[styles.toolBtnText, { textDecorationLine: 'underline' }]}>U (Underline)</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.controlSectionLabel}>2. Alignment:</Text>
            <View style={styles.toolbarRow}>
              {['left', 'center', 'right'].map((align) => (
                <TouchableOpacity
                  key={align}
                  style={[styles.toolBtn, textAlign === align && styles.toolBtnActive]}
                  onPress={() => { Vibration.vibrate(8); setTextAlign(align); }}
                >
                  <Text style={styles.toolBtnText}>{align.toUpperCase()}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.controlSectionLabel}>3. Font Size:</Text>
            <View style={styles.toolbarRow}>
              {['small', 'medium', 'large'].map((size) => (
                <TouchableOpacity
                  key={size}
                  style={[styles.toolBtn, fontSizeLevel === size && styles.toolBtnActive]}
                  onPress={() => { Vibration.vibrate(8); setFontSizeLevel(size); }}
                >
                  <Text style={styles.toolBtnText}>{size.toUpperCase()}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.controlSectionLabel}>4. Text Color:</Text>
            <View style={styles.colorPillsRow}>
              {['#0F172A', '#DC2626', '#2563EB', '#16A34A', '#9333EA', '#D97706'].map((c) => (
                <TouchableOpacity
                  key={c}
                  style={[styles.colorBubble, { backgroundColor: c }, selectedTextColor === c && styles.colorBubbleActive]}
                  onPress={() => { Vibration.vibrate(8); setSelectedTextColor(c); }}
                />
              ))}
            </View>
          </Animated.View>
        )}

        {/* SECTION 3: BROWSERS & SEARCH ENGINES */}
        {selectedTopic === 'internet' && (
          <Animated.View style={[styles.contentCard, { opacity: fadeAnim }]}>
            <View style={styles.contentHeader}>
              <Text style={styles.sectionEmoji}>🌐</Text>
              <View>
                <Text style={styles.sectionTitle}>Web Browsers vs Search Engines</Text>
                <Text style={styles.sectionSubtitle}>वेब ब्राउज़र और सर्च इंजन का अंतर</Text>
              </View>
            </View>

            {internetConcepts.map((item, idx) => (
              <View key={idx} style={styles.infoRowCard}>
                <Text style={styles.infoRowEmoji}>{item.emoji}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.infoRowTitle}>{item.name}</Text>
                  {item.examples && <Text style={styles.examplesTag}>Examples: {item.examples}</Text>}
                  <Text style={styles.infoRowDesc}>{item.desc}</Text>
                </View>
              </View>
            ))}
          </Animated.View>
        )}

        {/* SECTION 4: EMAIL & NETIQUETTE */}
        {selectedTopic === 'email' && (
          <Animated.View style={[styles.contentCard, { opacity: fadeAnim }]}>
            <View style={styles.contentHeader}>
              <Text style={styles.sectionEmoji}>📧</Text>
              <View>
                <Text style={styles.sectionTitle}>Email Basics & Netiquette</Text>
                <Text style={styles.sectionSubtitle}>ईमेल और इंटरनेट शिष्टाचार</Text>
              </View>
            </View>

            {emailConcepts.map((item, idx) => (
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

        {/* SECTION 5: FILES & FOLDERS */}
        {selectedTopic === 'files' && (
          <Animated.View style={[styles.contentCard, { opacity: fadeAnim }]}>
            <View style={styles.contentHeader}>
              <Text style={styles.sectionEmoji}>📁</Text>
              <View>
                <Text style={styles.sectionTitle}>File & Folder Management</Text>
                <Text style={styles.sectionSubtitle}>फाइलों और फ़ोल्डरों का सही प्रबंधन</Text>
              </View>
            </View>

            {fileConcepts.map((item, idx) => (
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
            classKey="class4"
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
  examplesTag: {
    color: '#0284C7',
    fontSize: moderateScale(11),
    fontWeight: '600',
    marginTop: 2,
  },
  infoRowDesc: {
    color: '#475569',
    fontSize: moderateScale(12),
    marginTop: 2,
    lineHeight: 17,
  },
  playgroundPreviewCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    minHeight: 110,
    justifyContent: 'center',
    elevation: 1,
  },
  playgroundPreviewText: {
    lineHeight: 28,
  },
  previewSubCaption: {
    color: '#64748B',
    fontSize: moderateScale(11),
    textAlign: 'center',
    marginTop: 10,
    fontWeight: '600',
  },
  controlSectionLabel: {
    color: '#1E293B',
    fontSize: moderateScale(12),
    fontWeight: '700',
    marginTop: 8,
    marginBottom: 6,
  },
  toolbarRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  toolBtn: {
    flex: 1,
    backgroundColor: '#F1F5F9',
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  toolBtnActive: {
    backgroundColor: '#E0F2FE',
    borderColor: '#0284C7',
  },
  toolBtnText: {
    color: '#0F172A',
    fontSize: moderateScale(12),
    fontWeight: '600',
  },
  colorPillsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
    marginBottom: 4,
  },
  colorBubble: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    borderColor: '#CBD5E1',
  },
  colorBubbleActive: {
    borderColor: '#0284C7',
    borderWidth: 3.5,
    transform: [{ scale: 1.15 }],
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

export default Class4ComputerScreen;