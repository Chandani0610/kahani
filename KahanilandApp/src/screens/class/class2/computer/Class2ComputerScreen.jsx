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
  TextInput,
  Keyboard,
  StatusBar,
  BackHandler,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useScreenInsets } from '../../../../hooks/useScreenInsets';
import { moderateScale } from '../../../../utils/responsive';


const Class2ComputerScreen = ({ navigation, route }) => {
  const [selectedTopic, setSelectedTopic] = useState(route?.params?.topicId || null);
  const { statusBarHeight, bottom: bottomInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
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

  
  // Interactive Typing states
  const [typedText, setTypedText] = useState('');
  const [selectedPracticeIndex, setSelectedPracticeIndex] = useState(0);
  const [isTypingFocused, setIsTypingFocused] = useState(false);
  const typingInputRef = useRef(null);

  const typingPractices = [
    { id: 'homerow', label: 'Home Row', emoji: '⌨️', target: 'ASDF JKL;' },
    { id: 'cat', label: 'Cat', emoji: '🐱', target: 'CAT' },
    { id: 'dog', label: 'Dog', emoji: '🐶', target: 'DOG' },
    { id: 'sun', label: 'Sun', emoji: '☀️', target: 'SUN' },
    { id: 'star', label: 'Star', emoji: '⭐', target: 'STAR' },
    { id: 'book', label: 'Book', emoji: '📚', target: 'BOOK' },
    { id: 'mouse', label: 'Mouse', emoji: '🖱️', target: 'MOUSE' },
    { id: 'screen', label: 'Screen', emoji: '🖥️', target: 'SCREEN' },
    { id: 'cpu', label: 'CPU', emoji: '💻', target: 'CPU' },
    { id: 'computer', label: 'Computer', emoji: '💻', target: 'COMPUTER' },
    { id: 'free', label: 'Free Typing', emoji: '✨', target: '' },
  ];

  const currentPractice = typingPractices[selectedPracticeIndex] || typingPractices[0];
  const targetText = currentPractice.target;
  const cleanTyped = typedText.trim().toUpperCase();
  const cleanTarget = targetText.trim().toUpperCase();
  const isMatched = cleanTarget.length > 0 && cleanTyped === cleanTarget;

  const handleTypingChange = (text) => {
    setTypedText(text);
    const upper = text.trim().toUpperCase();
    if (cleanTarget.length > 0 && upper === cleanTarget) {
      Vibration.vibrate(25);
    }
  };

  const handleOnScreenKeyTap = (char) => {
    Vibration.vibrate(8);
    if (char === '⌫') {
      setTypedText((prev) => prev.slice(0, -1));
    } else if (char === 'Space') {
      setTypedText((prev) => prev + ' ');
    } else {
      const next = typedText + char;
      handleTypingChange(next);
    }
  };

  const nextPracticeWord = () => {
    Vibration.vibrate(12);
    setTypedText('');
    setSelectedPracticeIndex((prev) => (prev + 1) % typingPractices.length);
  };
  
  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const bounceAnim = useRef(new Animated.Value(1)).current;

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
    classProgressService.getCompletedTopics('class2', 'computer').then((topics) => {
      if (isMounted && Array.isArray(topics)) {
        setCompletedTopics(topics);
      }
    });
    return () => { isMounted = false; };
  }, []);


  const topics = [
    { id: 'parts', name: 'Main Parts', icon: 'computer', emoji: '💻', color: '#0284C7' },
    { id: 'devices', name: 'Input/Output', icon: 'devices', emoji: '🔌', color: '#EC4899' },
    { id: 'ipo_cycle', name: 'IPO Cycle', icon: 'sync', emoji: '🔄', color: '#10B981' },
    { id: 'software', name: 'Software', icon: 'apps', emoji: '📱', color: '#14B8A6' },
    { id: 'internet', name: 'Internet', icon: 'wifi', emoji: '🌐', color: '#8B5CF6' },
    { id: 'typing', name: 'Typing', icon: 'keyboard', emoji: '⌨️', color: '#F59E0B' },
  ];

  const computerParts = [
    { name: 'Monitor', emoji: '🖥️', function: 'Displays information', funFact: 'Monitor is like a TV for computers!' },
    { name: 'CPU', emoji: '💻', function: 'Processes data', funFact: 'CPU is the brain of the computer!' },
    { name: 'Keyboard', emoji: '⌨️', function: 'Input device for typing', funFact: 'Keyboard has 104 keys!' },
    { name: 'Mouse', emoji: '🖱️', function: 'Pointing and selecting', funFact: 'Mouse was invented in 1968!' },
    { name: 'Printer', emoji: '🖨️', function: 'Prints on paper', funFact: 'Printers can print in color!' },
    { name: 'Speakers', emoji: '🔊', function: 'Output sound', funFact: 'Speakers convert electrical signals to sound!' },
  ];

  const softwareTypes = [
    { name: 'Word Processor', emoji: '📝', examples: 'MS Word, Google Docs', funFact: 'Used for writing documents!' },
    { name: 'Drawing Software', emoji: '🎨', examples: 'MS Paint, Tux Paint', funFact: 'Used for creating art!' },
    { name: 'Games', emoji: '🎮', examples: 'Educational games', funFact: 'Games make learning fun!' },
    { name: 'Browsers', emoji: '🌐', examples: 'Chrome, Firefox', funFact: 'Used to browse the internet!' },
  ];

  const internetSafety = [
    { rule: 'Always ask parents before using internet', emoji: '👨‍👩‍👦', funFact: 'Parents keep us safe online!' },
    { rule: "Don't share personal information", emoji: '🔒', funFact: 'Personal info is private!' },
    { rule: 'Use safe websites', emoji: '✅', funFact: 'Safe websites have a lock icon!' },
    { rule: "Don't click on unknown links", emoji: '🚫', funFact: 'Unknown links can be dangerous!' },
  ];

  const typingTips = [
    { tip: 'Sit up straight', emoji: '🧍', funFact: 'Good posture helps typing!' },
    { tip: 'Place fingers on home row', emoji: '⌨️', funFact: 'Home row keys are A S D F J K L ;' },
    { tip: 'Look at the screen, not the keyboard', emoji: '👀', funFact: 'Touch typing is faster!' },
    { tip: 'Take breaks every 15 minutes', emoji: '⏸️', funFact: 'Breaks help your eyes relax!' },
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
          style={[
            styles.topicCardTouchable,
            isSelected && { borderColor: topic.color, backgroundColor: '#FFFFFF' },
          ]}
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
          activeOpacity={0.8}
        >
          <View style={[styles.topicIconContainer, { backgroundColor: `${topic.color}15` }]}>
            <Icon name={topic.icon} size={26} color={topic.color} />
          </View>
          <View style={styles.topicTextContainer}>
            <Text style={[styles.topicTitle, isSelected && { color: topic.color }]}>
              {topic.name}
            </Text>
            <Text style={styles.topicSubtitle}>
              {topic.emoji} Learn
            </Text>
          </View>
          {isSelected && (
            <View style={[styles.activeIndicator, { backgroundColor: topic.color }]}>
              <Icon name="check" size={14} color="#fff" />
            </View>
          )}
        </TouchableOpacity>
      </View>
    );
  };

  const renderDevices = () => (
    <Animated.View style={[styles.contentCard, { opacity: fadeAnim }]}>
      <View style={styles.contentCardHeader}>
        <Text style={styles.contentCardTitle}>🔌 Input, Output & Storage Devices</Text>
        <Text style={styles.contentCardSubtitle}>How information goes in, comes out, and is saved!</Text>
      </View>

      <Text style={styles.categorySectionTitle}>📥 Input Devices (डेटा अंदर भेजने वाले):</Text>
      {[
        { name: 'Keyboard', emoji: '⌨️', role: 'Input device used to type letters, numbers, and words into computer.' },
        { name: 'Mouse', emoji: '🖱️', role: 'Pointing input device used to select icons and draw pictures.' },
        { name: 'Microphone', emoji: '🎤', role: 'Audio input device used to record voice, songs and talk to friends.' },
        { name: 'Scanner', emoji: '📄', role: 'Copies printed photos and book pages directly into computer screen.' },
        { name: 'Webcam', emoji: '📷', role: 'Camera input device for live video calls and school online classes.' },
      ].map((item, idx) => (
        <View key={idx} style={[styles.itemCard, { borderLeftColor: '#EC4899', borderLeftWidth: 4 }]}>
          <View style={styles.itemCardContent}>
            <Text style={styles.itemEmoji}>{item.emoji}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.itemName}>{item.name}</Text>
              <Text style={styles.itemFunction}>{item.role}</Text>
            </View>
          </View>
        </View>
      ))}

      <Text style={[styles.categorySectionTitle, { marginTop: 14 }]}>📤 Output Devices (परिणाम बाहर देने वाले):</Text>
      {[
        { name: 'Monitor (Screen)', emoji: '🖥️', role: 'Visual output device that shows results, movies, and drawings.' },
        { name: 'Printer', emoji: '🖨️', role: 'Prints computer work and color pictures on real white paper sheets.' },
        { name: 'Speakers', emoji: '🔊', role: 'Sound output device that plays rhymes, cartoons, and music out loud.' },
        { name: 'Headphones', emoji: '🎧', role: 'Personal sound output device worn over ears for quiet listening.' },
      ].map((item, idx) => (
        <View key={idx} style={[styles.itemCard, { borderLeftColor: '#0EA5E9', borderLeftWidth: 4 }]}>
          <View style={styles.itemCardContent}>
            <Text style={styles.itemEmoji}>{item.emoji}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.itemName}>{item.name}</Text>
              <Text style={styles.itemFunction}>{item.role}</Text>
            </View>
          </View>
        </View>
      ))}

      <Text style={[styles.categorySectionTitle, { marginTop: 14 }]}>💾 Storage Devices (सुरक्षित सहेजने वाले):</Text>
      {[
        { name: 'Hard Disk', emoji: '💽', role: 'Main storage inside CPU box; stores Windows, games, and large files.' },
        { name: 'Pen Drive (USB)', emoji: '🗂️', role: 'Pocket-sized tiny stick; easy to carry poems and drawings anywhere!' },
        { name: 'Compact Disc (CD)', emoji: '💿', role: 'Shiny round disc used to store music albums, rhymes, and videos.' },
      ].map((item, idx) => (
        <View key={idx} style={[styles.itemCard, { borderLeftColor: '#10B981', borderLeftWidth: 4 }]}>
          <View style={styles.itemCardContent}>
            <Text style={styles.itemEmoji}>{item.emoji}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.itemName}>{item.name}</Text>
              <Text style={styles.itemFunction}>{item.role}</Text>
            </View>
          </View>
        </View>
      ))}
    </Animated.View>
  );

  const renderIpoCycle = () => (
    <Animated.View style={[styles.contentCard, { opacity: fadeAnim }]}>
      <View style={styles.contentCardHeader}>
        <Text style={styles.contentCardTitle}>🔄 The IPO Cycle (इनपुट ➡️ प्रोसेस ➡️ आउटपुट)</Text>
        <Text style={styles.contentCardSubtitle}>The golden 3-step secret of how every computer works!</Text>
      </View>

      <View style={styles.ipoFormulaBox}>
        <View style={styles.ipoPillBox}>
          <Text style={[styles.ipoPill, { backgroundColor: '#EC4899' }]}>1. INPUT</Text>
          <Text style={styles.ipoArrow}>➡️</Text>
          <Text style={[styles.ipoPill, { backgroundColor: '#F59E0B' }]}>2. PROCESS</Text>
          <Text style={styles.ipoArrow}>➡️</Text>
          <Text style={[styles.ipoPill, { backgroundColor: '#10B981' }]}>3. OUTPUT</Text>
        </View>
        <Text style={styles.ipoSubtext}>Data goes in ➡️ CPU works on it ➡️ Result comes out!</Text>
      </View>

      <Text style={styles.categorySectionTitle}>🌟 Real-Life Fun Examples:</Text>
      {[
        {
          title: 'Making Fresh Orange Juice 🥤',
          input: 'Fresh Oranges & Sugar (Input)',
          process: 'Electric Juicer Grinder spins (Process)',
          output: 'Delicious Cold Juice in Glass (Output)',
          emoji: '🍊',
          color: '#F97316',
        },
        {
          title: 'Washing Dirty Uniform 👕',
          input: 'Dirty Clothes & Soap Powder (Input)',
          process: 'Washing Machine washes & spins (Process)',
          output: 'Clean, Fresh Smelling Clothes (Output)',
          emoji: '🧺',
          color: '#0EA5E9',
        },
        {
          title: 'Solving a Math Sum (4 + 5 = 9) 🧮',
          input: 'Type 4, +, 5 using keyboard (Input)',
          process: 'CPU adds the numbers together (Process)',
          output: 'Number 9 displayed on monitor (Output)',
          emoji: '💻',
          color: '#10B981',
        },
      ].map((ex, idx) => (
        <View key={idx} style={[styles.ipoCard, { borderColor: ex.color }]}>
          <Text style={[styles.ipoCardTitle, { color: ex.color }]}>{ex.emoji} {ex.title}</Text>
          <View style={styles.ipoStepRow}>
            <Text style={styles.ipoStepTag}>📥 Input:</Text>
            <Text style={styles.ipoStepVal}>{ex.input}</Text>
          </View>
          <View style={styles.ipoStepRow}>
            <Text style={styles.ipoStepTag}>⚙️ Process:</Text>
            <Text style={styles.ipoStepVal}>{ex.process}</Text>
          </View>
          <View style={styles.ipoStepRow}>
            <Text style={styles.ipoStepTag}>📤 Output:</Text>
            <Text style={styles.ipoStepVal}>{ex.output}</Text>
          </View>
        </View>
      ))}
    </Animated.View>
  );

  const renderParts = () => (
    <Animated.View style={[styles.contentCard, { opacity: fadeAnim }]}>
      <View style={styles.contentCardHeader}>
        <Text style={styles.contentCardTitle}>💻 Computer Parts</Text>
        <Text style={styles.contentCardSubtitle}>Essential hardware components and their uses</Text>
      </View>

      {computerParts.map((part, index) => (
        <TouchableOpacity
          key={index}
          style={styles.itemCard}
          onPress={() => {
            Vibration.vibrate(10);
            setExpandedItem(expandedItem === `part_${index}` ? null : `part_${index}`);
          }}
          activeOpacity={0.8}
        >
          <View style={styles.itemCardContent}>
            <Text style={styles.itemEmoji}>{part.emoji}</Text>
            <View style={styles.itemInfo}>
              <Text style={styles.itemName}>{part.name}</Text>
              <Text style={styles.itemSubtitle}>{part.function}</Text>
            </View>
            <Icon
              name={expandedItem === `part_${index}` ? 'expand-less' : 'expand-more'}
              size={22}
              color="#64748B"
            />
          </View>
          {expandedItem === `part_${index}` && (
            <View style={styles.factBox}>
              <Text style={styles.factText}>💡 {part.funFact}</Text>
            </View>
          )}
        </TouchableOpacity>
      ))}
    </Animated.View>
  );

  const renderSoftware = () => (
    <Animated.View style={[styles.contentCard, { opacity: fadeAnim }]}>
      <View style={styles.contentCardHeader}>
        <Text style={styles.contentCardTitle}>📱 Software & Programs</Text>
        <Text style={styles.contentCardSubtitle}>Applications that help us work, create and play</Text>
      </View>

      {softwareTypes.map((software, index) => (
        <TouchableOpacity
          key={index}
          style={styles.itemCard}
          onPress={() => {
            Vibration.vibrate(10);
            setExpandedItem(expandedItem === `software_${index}` ? null : `software_${index}`);
          }}
          activeOpacity={0.8}
        >
          <View style={styles.itemCardContent}>
            <Text style={styles.itemEmoji}>{software.emoji}</Text>
            <View style={styles.itemInfo}>
              <Text style={styles.itemName}>{software.name}</Text>
              <Text style={styles.itemSubtitle}>{software.examples}</Text>
            </View>
            <Icon
              name={expandedItem === `software_${index}` ? 'expand-less' : 'expand-more'}
              size={22}
              color="#64748B"
            />
          </View>
          {expandedItem === `software_${index}` && (
            <View style={styles.factBox}>
              <Text style={styles.factText}>💡 {software.funFact}</Text>
            </View>
          )}
        </TouchableOpacity>
      ))}
    </Animated.View>
  );

  const renderInternet = () => (
    <Animated.View style={[styles.contentCard, { opacity: fadeAnim }]}>
      <View style={styles.contentCardHeader}>
        <Text style={styles.contentCardTitle}>🌐 Internet Safety</Text>
        <Text style={styles.contentCardSubtitle}>Important rules to stay safe and smart online</Text>
      </View>

      {internetSafety.map((item, index) => (
        <TouchableOpacity
          key={index}
          style={styles.itemCard}
          onPress={() => {
            Vibration.vibrate(10);
            setExpandedItem(expandedItem === `safety_${index}` ? null : `safety_${index}`);
          }}
          activeOpacity={0.8}
        >
          <View style={styles.itemCardContent}>
            <Text style={styles.itemEmoji}>{item.emoji}</Text>
            <Text style={styles.safetyRuleText}>{item.rule}</Text>
            <Icon
              name={expandedItem === `safety_${index}` ? 'expand-less' : 'expand-more'}
              size={22}
              color="#64748B"
            />
          </View>
          {expandedItem === `safety_${index}` && (
            <View style={styles.factBox}>
              <Text style={styles.factText}>💡 {item.funFact}</Text>
            </View>
          )}
        </TouchableOpacity>
      ))}

      <View style={styles.reminderBox}>
        <Text style={styles.reminderTitle}>💡 Golden Rule</Text>
        <Text style={styles.reminderText}>The internet is fun, but always ask parents and stay safe! 🔒</Text>
      </View>
    </Animated.View>
  );

  const renderTyping = () => {
    const homeRowKeys = ['A', 'S', 'D', 'F', 'Space', 'J', 'K', 'L', ';', '⌫'];

    return (
      <Animated.View style={[styles.contentCard, { opacity: fadeAnim }]}>
        <View style={styles.contentCardHeader}>
          <Text style={styles.contentCardTitle}>⌨️ Interactive Typing Practice</Text>
          <Text style={styles.contentCardSubtitle}>Learn key positions & practice words</Text>
        </View>

        {/* Practice Selectors */}
        <Text style={styles.typingSectionLabel}>👇 Choose Word to Practice:</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.practiceSelectorScroll}
          contentContainerStyle={styles.practiceSelectorContent}
        >
        <SubjectProgressBanner classKey="class2" subjectKey="computer" subjectName="Computer" />
          {typingPractices.map((practice, idx) => {
            const active = selectedPracticeIndex === idx;
            return (
              <TouchableOpacity
                key={practice.id}
                style={[styles.practiceChip, active && styles.practiceChipActive]}
                onPress={() => {
                  Vibration.vibrate(8);
                  setSelectedPracticeIndex(idx);
                  setTypedText('');
                  typingInputRef.current?.focus();
                }}
                activeOpacity={0.8}
              >
                <Text style={styles.practiceChipEmoji}>{practice.emoji}</Text>
                <Text style={[styles.practiceChipText, active && styles.practiceChipTextActive]}>
                  {practice.label}
                </Text>
              </TouchableOpacity>
            );
          })}
          <MascotFooterBanner
            prefix="Learn "
            keyword="Computers"
            subtitle="with Joy!"
            rightEmoji="💻"
            style={{ marginTop: 16, marginBottom: 8 }}
          />
        
        
      
        </ScrollView>

        {/* Target Prompt Box */}
        {targetText.length > 0 ? (
          <View style={styles.targetCard}>
            <View style={styles.targetHeaderRow}>
              <Text style={styles.targetCardLabel}>🎯 Target Word / Letters:</Text>
              {isMatched && (
                <View style={styles.matchedBadge}>
                  <Text style={styles.matchedBadgeText}>⭐ MATCHED!</Text>
                </View>
              )}
            </View>
            <View style={styles.targetLettersRow}>
              {targetText.split('').map((char, cIdx) => {
                const typedChar = typedText[cIdx]?.toUpperCase();
                const isCharMatch = typedChar === char.toUpperCase();
                return (
                  <View
                    key={cIdx}
                    style={[
                      styles.targetLetterBox,
                      char === ' ' && styles.targetLetterBoxSpace,
                      isCharMatch && styles.targetLetterBoxMatched,
                    ]}
                  >
                    <Text
                      style={[
                        styles.targetLetterText,
                        isCharMatch && styles.targetLetterTextMatched,
                      ]}
                    >
                      {char === ' ' ? '␣' : char}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        ) : (
          <View style={styles.targetCard}>
            <Text style={styles.targetCardLabel}>✨ Free Typing Mode</Text>
            <Text style={styles.freeTypingSubtext}>
              Type your name, any words, or sentences freely! 🚀
            </Text>
          </View>
        )}

        {/* REAL CLICKABLE TYPING BOX */}
        <TouchableOpacity
          activeOpacity={0.95}
          onPress={() => {
            Vibration.vibrate(10);
            typingInputRef.current?.focus();
          }}
          style={[
            styles.typingBoxWrapper,
            isTypingFocused && styles.typingBoxWrapperFocused,
            isMatched && styles.typingBoxWrapperSuccess,
          ]}
        >
          <View style={styles.typingBoxHeader}>
            <View style={styles.typingBoxHeaderLeft}>
              <View
                style={[
                  styles.typingStatusIndicator,
                  isMatched && { backgroundColor: '#10B981' },
                ]}
              />
              <Text style={styles.typingBoxHeaderText}>
                {isMatched
                  ? '🎉 Perfect Match!'
                  : isTypingFocused
                  ? 'Typing now... ⌨️'
                  : '👉 Tap here to type'}
              </Text>
            </View>
            {typedText.length > 0 && (
              <TouchableOpacity
                onPress={() => {
                  Vibration.vibrate(8);
                  setTypedText('');
                }}
                style={styles.clearTextBtn}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Icon name="backspace" size={16} color="#EF4444" />
                <Text style={styles.clearTextBtnText}>Clear</Text>
              </TouchableOpacity>
            )}
          </View>

          <TextInput
            ref={typingInputRef}
            style={styles.typingInputField}
            value={typedText}
            onChangeText={handleTypingChange}
            placeholder={targetText ? `Type "${targetText}" here...` : 'Type anything here...'}
            placeholderTextColor="#94A3B8"
            autoCapitalize="characters"
            autoCorrect={false}
            spellCheck={false}
            multiline={false}
            onFocus={() => setIsTypingFocused(true)}
            onBlur={() => setIsTypingFocused(false)}
          />

          <View style={styles.typingBoxFooter}>
            <Text style={styles.typingCounterText}>
              Letters: {typedText.length}
              {targetText ? ` / ${targetText.length}` : ''}
            </Text>
            <Text style={styles.typingBoxHint}>
              {isTypingFocused ? 'Keep going! 🚀' : 'Touch to open keyboard'}
            </Text>
          </View>
        </TouchableOpacity>

        {/* Success Banner */}
        {isMatched && (
          <View style={styles.successBanner}>
            <Text style={styles.successBannerEmoji}>🎉 ⭐ 🌟</Text>
            <Text style={styles.successBannerTitle}>Shabash! Perfect Typing!</Text>
            <TouchableOpacity style={styles.nextWordBtn} onPress={nextPracticeWord}>
              <Text style={styles.nextWordBtnText}>Next Practice Word 👉</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Interactive On-Screen Home Row Keys */}
        <View style={styles.interactiveKeyboard}>
          <Text style={styles.interactiveKeyboardTitle}>
            ⌨️ Tap Keys to Type (Home Row):
          </Text>
          <View style={styles.keyboardKeysRow}>
            {homeRowKeys.map((k, kIdx) => (
              <TouchableOpacity
                key={kIdx}
                style={[
                  styles.keyboardKeyBtn,
                  k === 'Space' && styles.keyboardKeyBtnSpace,
                  k === '⌫' && styles.keyboardKeyBtnBackspace,
                ]}
                onPress={() => handleOnScreenKeyTap(k)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.keyboardKeyText,
                    k === 'Space' && styles.keyboardKeyTextSmall,
                    k === '⌫' && styles.keyboardKeyTextRed,
                  ]}
                >
                  {k}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <Text style={styles.keyboardSubtext}>
            Place your fingers on A S D F and J K L ; to type fast! 🚀
          </Text>
        </View>

        {/* Typing Tips Accordion */}
        <View style={styles.tipsSection}>
          <Text style={styles.tipsSectionTitle}>💡 Typing Tips for Class 2:</Text>
          {typingTips.map((tip, index) => (
            <TouchableOpacity
              key={index}
              style={styles.itemCard}
              onPress={() => {
                Vibration.vibrate(10);
                setExpandedItem(expandedItem === `tip_${index}` ? null : `tip_${index}`);
              }}
              activeOpacity={0.8}
            >
              <View style={styles.itemCardContent}>
                <Text style={styles.itemEmoji}>{tip.emoji}</Text>
                <Text style={styles.safetyRuleText}>{tip.tip}</Text>
                <Icon
                  name={expandedItem === `tip_${index}` ? 'expand-less' : 'expand-more'}
                  size={22}
                  color="#64748B"
                />
              </View>
              {expandedItem === `tip_${index}` && (
                <View style={styles.factBox}>
                  <Text style={styles.factText}>💡 {tip.funFact}</Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>
      </Animated.View>
    );
  };

    const currentTopicConfig = topics.find((t) => t.id === selectedTopic);
  const currentTopicIndex = topics.findIndex((t) => t.id === selectedTopic);

  // PAGE 1: MAIN HEADINGS OVERVIEW PAGE
  if (!selectedTopic) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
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
          title={"Smart Computing"}
          subtitle={"Learn parts, software, internet & typing! 🌟"}
          levelLabel="CLASS 2"
          onBack={() => {
                Vibration.vibrate(10);
                navigation.goBack();
              }}
          rightActions={<SubjectHeaderDoneButton classKey="class2" subjectKey="computer" subjectName="Class 2 Computer" />}
          stats={[
            { icon: '', label: '💻 Tech Skills' },
            { icon: '', label: '🖱️ Interactive' },
            { icon: '⭐', label: 'Class 2' },
          ]}
        />

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomInset + 30 }]}
          keyboardShouldPersistTaps="handled"
        >
          <SubjectProgressBanner classKey="class2" subjectKey="computer" subjectName="Computer" />

          <View style={styles.menuIntroBanner}>
            <Text style={styles.menuIntroEmoji}>💻✨</Text>
            <View style={styles.menuIntroTextWrap}>
              <Text style={styles.menuIntroTitle}>Computer Learning Chapters</Text>
              <Text style={styles.menuIntroSubtitle}>Tap any heading below to open its dedicated learning page:</Text>
            </View>
          </View>

          <View style={styles.headingsCardList}>
            {topics.map((t, index) => {
              const isLocked = isTopicLocked(index, t.id);
              const isCompleted = completedTopics.includes(String(t.id));
              const chipColor = t.color || '#0284C7';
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
                        {t.name}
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
        </ScrollView>
      </View>
    );
  }

  // PAGE 2: DEDICATED COMPUTER TOPIC DETAIL PAGE
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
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
          title={currentTopicConfig?.name}
          subtitle={currentTopicConfig?.description}
          levelLabel="CLASS 2"
          onBack={() => {
              Vibration.vibrate(10);
              setSelectedTopic(null);
            }}
          rightActions={<SubjectHeaderDoneButton classKey="class2" subjectKey="computer" subjectName="Class 2 Computer" />}
          stats={[
            { icon: '', label: '💻 Tech Skills' },
            { icon: '', label: '🖱️ Interactive' },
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
          <Text style={[styles.breadcrumbBackPillText, { color: '#0284C7' }]}>All Headings</Text>
        </TouchableOpacity>
        <Text style={styles.breadcrumbTopicInfo}>
          Heading {currentTopicIndex + 1} of {topics.length}: {currentTopicConfig?.name}
        </Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomInset + 30 }]}
        keyboardShouldPersistTaps="handled"
      >
        {/* Content */}
        {selectedTopic === 'parts' && renderParts()}
        {selectedTopic === 'devices' && renderDevices()}
        {selectedTopic === 'ipo_cycle' && renderIpoCycle()}
        {selectedTopic === 'software' && renderSoftware()}
        {selectedTopic === 'internet' && renderInternet()}
        {selectedTopic === 'typing' && renderTyping()}

        {selectedTopic && (
          <TopicUnlockBar
            classKey="class2"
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
            accentColor={topics.find((t) => t.id === selectedTopic)?.color || '#0284C7'}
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
    width: 42,
    height: 42,
    borderRadius: 21,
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
    fontSize: moderateScale(11),
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  title: {
    fontSize: moderateScale(22),
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: moderateScale(13),
    color: 'rgba(255, 255, 255, 0.9)',
    marginTop: 3,
    textAlign: 'center',
  },
  headerSpacer: {
    width: 42,
  },
  scrollContent: {
    width: '100%',
    maxWidth: 860,
    alignSelf: 'center',
    paddingTop: 16,
    paddingHorizontal: 16,
  },
  topicsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  topicCardWrapper: {
    width: '48%',
    marginBottom: 12,
  },
  topicCardTouchable: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    position: 'relative',
  },
  topicIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  topicTextContainer: {
    flex: 1,
  },
  topicTitle: {
    fontSize: moderateScale(14),
    fontWeight: '700',
    color: '#1E293B',
  },
  topicSubtitle: {
    fontSize: moderateScale(11),
    color: '#64748B',
    marginTop: 2,
  },
  activeIndicator: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    marginBottom: 20,
  },
  contentCardHeader: {
    marginBottom: 16,
  },
  contentCardTitle: {
    fontSize: moderateScale(18),
    fontWeight: '800',
    color: '#0F172A',
  },
  contentCardSubtitle: {
    fontSize: moderateScale(13),
    color: '#64748B',
    marginTop: 2,
  },
  itemCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
  },
  itemCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
  },
  itemEmoji: {
    fontSize: moderateScale(26),
    marginRight: 12,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: moderateScale(15),
    fontWeight: '700',
    color: '#1E293B',
  },
  itemSubtitle: {
    fontSize: moderateScale(12),
    color: '#64748B',
    marginTop: 2,
  },
  safetyRuleText: {
    flex: 1,
    fontSize: moderateScale(14),
    color: '#1E293B',
    fontWeight: '600',
  },
  factBox: {
    padding: 12,
    backgroundColor: '#FFFBEB',
    borderTopWidth: 1,
    borderColor: '#FDE68A',
  },
  factText: {
    fontSize: moderateScale(13),
    color: '#B45309',
    fontWeight: '600',
  },
  reminderBox: {
    backgroundColor: '#F0FDF4',
    padding: 14,
    borderRadius: 14,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#DCFCE7',
  },
  reminderTitle: {
    fontSize: moderateScale(14),
    fontWeight: '800',
    color: '#15803D',
    marginBottom: 4,
  },
  reminderText: {
    fontSize: moderateScale(13),
    color: '#166534',
    fontWeight: '600',
  },
  typingSectionLabel: {
    fontSize: moderateScale(13),
    fontWeight: '700',
    color: '#334155',
    marginBottom: 8,
  },
  practiceSelectorScroll: {
    marginBottom: 14,
  },
  practiceSelectorContent: {
    paddingRight: 10,
  },
  practiceChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  practiceChipActive: {
    backgroundColor: '#E0F2FE',
    borderColor: '#0284C7',
  },
  practiceChipEmoji: {
    fontSize: 14,
    marginRight: 5,
  },
  practiceChipText: {
    fontSize: moderateScale(12),
    color: '#475569',
    fontWeight: '600',
  },
  practiceChipTextActive: {
    color: '#0369A1',
    fontWeight: '800',
  },
  targetCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  targetHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  targetCardLabel: {
    fontSize: moderateScale(13),
    fontWeight: '800',
    color: '#0284C7',
  },
  matchedBadge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#86EFAC',
  },
  matchedBadgeText: {
    color: '#15803D',
    fontSize: moderateScale(11),
    fontWeight: '800',
  },
  targetLettersRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  targetLetterBox: {
    minWidth: 32,
    height: 40,
    paddingHorizontal: 8,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 6,
    marginBottom: 6,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  targetLetterBoxSpace: {
    minWidth: 24,
    backgroundColor: '#F1F5F9',
  },
  targetLetterBoxMatched: {
    backgroundColor: '#DCFCE7',
    borderColor: '#16A34A',
  },
  targetLetterText: {
    fontSize: moderateScale(18),
    fontWeight: '800',
    color: '#1E293B',
  },
  targetLetterTextMatched: {
    color: '#15803D',
  },
  freeTypingSubtext: {
    fontSize: moderateScale(13),
    color: '#64748B',
    marginTop: 4,
  },
  typingBoxWrapper: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    marginBottom: 14,
  },
  typingBoxWrapperFocused: {
    borderColor: '#0284C7',
    shadowColor: '#0284C7',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
  },
  typingBoxWrapperSuccess: {
    borderColor: '#10B981',
    backgroundColor: '#F0FDF4',
  },
  typingBoxHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  typingBoxHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  typingStatusIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#0284C7',
    marginRight: 6,
  },
  typingBoxHeaderText: {
    fontSize: moderateScale(12),
    color: '#64748B',
    fontWeight: '700',
  },
  clearTextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  clearTextBtnText: {
    fontSize: moderateScale(11),
    color: '#EF4444',
    marginLeft: 3,
    fontWeight: '700',
  },
  typingInputField: {
    fontSize: moderateScale(20),
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: 2,
    paddingVertical: 10,
    paddingHorizontal: 12,
    minHeight: 52,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  typingBoxFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  typingCounterText: {
    fontSize: moderateScale(11),
    color: '#64748B',
    fontWeight: '600',
  },
  typingBoxHint: {
    fontSize: moderateScale(11),
    color: '#0284C7',
    fontStyle: 'italic',
    fontWeight: '600',
  },
  successBanner: {
    backgroundColor: '#ECFDF5',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    marginBottom: 14,
    borderWidth: 1.5,
    borderColor: '#10B981',
  },
  successBannerEmoji: {
    fontSize: moderateScale(26),
    marginBottom: 4,
  },
  successBannerTitle: {
    fontSize: moderateScale(16),
    fontWeight: '800',
    color: '#059669',
    marginBottom: 10,
  },
  nextWordBtn: {
    backgroundColor: '#10B981',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 14,
  },
  nextWordBtnText: {
    color: '#FFFFFF',
    fontSize: moderateScale(13),
    fontWeight: '800',
  },
  interactiveKeyboard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  interactiveKeyboardTitle: {
    fontSize: moderateScale(13),
    fontWeight: '800',
    color: '#1E293B',
    marginBottom: 10,
  },
  keyboardKeysRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  keyboardKeyBtn: {
    width: 32,
    height: 42,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    margin: 3,
    borderBottomWidth: 3,
    borderBottomColor: '#CBD5E1',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 1,
  },
  keyboardKeyBtnSpace: {
    width: 68,
    backgroundColor: '#E0F2FE',
    borderColor: '#BAE6FD',
    borderBottomColor: '#7DD3FC',
  },
  keyboardKeyBtnBackspace: {
    width: 38,
    backgroundColor: '#FEE2E2',
    borderColor: '#FECACA',
    borderBottomColor: '#FCA5A5',
  },
  keyboardKeyText: {
    fontSize: moderateScale(15),
    fontWeight: '800',
    color: '#1E293B',
  },
  keyboardKeyTextSmall: {
    fontSize: moderateScale(11),
    color: '#0284C7',
  },
  keyboardKeyTextRed: {
    color: '#DC2626',
  },
  keyboardSubtext: {
    fontSize: moderateScale(12),
    color: '#64748B',
    marginTop: 10,
    textAlign: 'center',
  },
  tipsSection: {
    marginTop: 6,
  },
  tipsSectionTitle: {
    fontSize: moderateScale(14),
    fontWeight: '800',
    color: '#1E293B',
    marginBottom: 10,
  },
  categorySectionTitle: {
    fontSize: moderateScale(15),
    fontWeight: '800',
    color: '#1E293B',
    marginVertical: 10,
  },
  itemFunction: {
    fontSize: moderateScale(12.5),
    color: '#475569',
    lineHeight: moderateScale(17),
    marginTop: 4,
  },
  ipoFormulaBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
  },
  ipoPillBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 6,
  },
  ipoPill: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: moderateScale(11),
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  ipoArrow: {
    fontSize: moderateScale(14),
    fontWeight: '900',
    color: '#64748B',
  },
  ipoSubtext: {
    fontSize: moderateScale(12),
    color: '#64748B',
    textAlign: 'center',
  },
  ipoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  ipoCardTitle: {
    fontSize: moderateScale(15),
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 8,
  },
  ipoStepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  ipoStepTag: {
    fontSize: moderateScale(11),
    fontWeight: '800',
    color: '#475569',
    width: 65,
  },
  ipoStepVal: {
    flex: 1,
    fontSize: moderateScale(12.5),
    color: '#1E293B',
    fontWeight: '600',
  },

  welcomeContainer: {
    marginTop: 8,
    marginBottom: 20,
  },
  welcomeCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 30,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
  },
  welcomeEmoji: {
    fontSize: moderateScale(48),
    marginBottom: 10,
  },
  welcomeTitle: {
    fontSize: moderateScale(18),
    fontWeight: '800',
    color: '#0F172A',
  },
  welcomeSubtitle: {
    fontSize: moderateScale(13),
    color: '#64748B',
    marginTop: 4,
    textAlign: 'center',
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

export default Class2ComputerScreen;