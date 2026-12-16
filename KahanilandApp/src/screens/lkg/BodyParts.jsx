// src/screens/lkg/BodyParts.jsx
// LKG Body Parts Learning Screen - Interactive, Child-Friendly & Educational

import React, { useState, useRef, useEffect, useCallback, memo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  Animated,
  Vibration,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import Orientation from 'react-native-orientation-locker';
import SoundHelper from '../../utils/SoundHelper';
import { useScreenInsets } from '../../hooks/useScreenInsets';
import { moderateScale } from '../../utils/responsive';
import classProgressService from '../../services/classProgressService';
import { AnimatedPressable } from '../../components/AnimatedUI';
import ModernNurseryHeader from '../../components/ModernNurseryHeader';
import MascotFooterBanner from '../../components/MascotFooterBanner';


// ============================================================
// 12 BODY PARTS DATA FOR LKG
// ============================================================
const BODY_PARTS = [
  {
    id: 'head',
    name: 'Head',
    nameHi: 'सिर',
    emoji: '👦',
    sentence: 'We think with our head.',
    sentenceHi: 'हम सिर से सोचते और नई बातें सीखते हैं।',
    action: 'Think & Nod 🧠',
    gradient: ['#FF5E7E', '#FF9966'],
    accentShadow: '#FF5E7E',
  },
  {
    id: 'eyes',
    name: 'Eyes',
    nameHi: 'आँखें',
    emoji: '👀',
    sentence: 'We see with our eyes.',
    sentenceHi: 'हम आँखों से सुंदर रंग और खिलौने देखते हैं।',
    action: 'Look & Blink ✨',
    gradient: ['#0284C7', '#38BDF8'],
    accentShadow: '#0284C7',
  },
  {
    id: 'ears',
    name: 'Ears',
    nameHi: 'कान',
    emoji: '👂',
    sentence: 'We hear with our ears.',
    sentenceHi: 'हम कानों से मीठा संगीत और आवाज़ें सुनते हैं।',
    action: 'Listen & Sing 🎶',
    gradient: ['#7C3AED', '#A78BFA'],
    accentShadow: '#7C3AED',
  },
  {
    id: 'nose',
    name: 'Nose',
    nameHi: 'नाक',
    emoji: '👃',
    sentence: 'We smell with our nose.',
    sentenceHi: 'हम नाक से ताज़े फूलों की खुशबू सूंघते हैं।',
    action: 'Smell Flowers 🌸',
    gradient: ['#EC4899', '#F472B6'],
    accentShadow: '#EC4899',
  },
  {
    id: 'mouth',
    name: 'Mouth',
    nameHi: 'मुँह',
    emoji: '👄',
    sentence: 'We speak and eat with our mouth.',
    sentenceHi: 'हम मुँह से मीठी बातें बोलते और खाना खाते हैं।',
    action: 'Smile & Talk 😊',
    gradient: ['#F59E0B', '#FBBF24'],
    accentShadow: '#F59E0B',
  },
  {
    id: 'teeth',
    name: 'Teeth',
    nameHi: 'दाँत',
    emoji: '🦷',
    sentence: 'We chew our food with our teeth.',
    sentenceHi: 'हम दाँतों से खाना चबाते हैं और मुस्कुराते हैं।',
    action: 'Chew & Bright Smile ⭐',
    gradient: ['#059669', '#34D399'],
    accentShadow: '#059669',
  },
  {
    id: 'hands',
    name: 'Hands',
    nameHi: 'हाथ',
    emoji: '🖐️',
    sentence: 'We hold things with our hands.',
    sentenceHi: 'हम हाथों से खिलौने पकड़ते और तालियाँ बजाते हैं।',
    action: 'Clap & Wave 👏',
    gradient: ['#06B6D4', '#22D3EE'],
    accentShadow: '#06B6D4',
  },
  {
    id: 'fingers',
    name: 'Fingers',
    nameHi: 'उँगलियाँ',
    emoji: '✌️',
    sentence: 'We count and touch with our fingers.',
    sentenceHi: 'हम उँगलियों से संख्या गिनते और चित्र बनाते हैं।',
    action: 'Count 1 to 5 🔢',
    gradient: ['#6366F1', '#818CF8'],
    accentShadow: '#6366F1',
  },
  {
    id: 'legs',
    name: 'Legs',
    nameHi: 'पैर',
    emoji: '🦵',
    sentence: 'We walk and run with our legs.',
    sentenceHi: 'हम पैरों से चलते, दौड़ते और कूद लगाते हैं।',
    action: 'Run & Jump 🏃',
    gradient: ['#D946EF', '#E879F9'],
    accentShadow: '#D946EF',
  },
  {
    id: 'feet',
    name: 'Feet',
    nameHi: 'पैर के पंजे',
    emoji: '🦶',
    sentence: 'We stand on our feet.',
    sentenceHi: 'हम अपने पैरों पर सीधे खड़े होते और नाचते हैं।',
    action: 'Stand & Tap 👟',
    gradient: ['#14B8A6', '#2DD4BF'],
    accentShadow: '#14B8A6',
  },
  {
    id: 'knees',
    name: 'Knees',
    nameHi: 'घुटने',
    emoji: '🧎',
    sentence: 'We bend our legs with our knees.',
    sentenceHi: 'घुटने हमें झुकने, बैठने और खेलने में मदद करते हैं।',
    action: 'Bend & Stretch 🤸',
    gradient: ['#EA580C', '#FB923C'],
    accentShadow: '#EA580C',
  },
  {
    id: 'shoulders',
    name: 'Shoulders',
    nameHi: 'कंधे',
    emoji: '🤷',
    sentence: 'We carry our bag on our shoulders.',
    sentenceHi: 'हम अपने कंधों पर स्कूल का बस्ता लटकाते हैं।',
    action: 'Shrug & Carry 🎒',
    gradient: ['#84CC16', '#A3E635'],
    accentShadow: '#84CC16',
  },
];

// ============================================================
// BODY PART CARD COMPONENT
// ============================================================
const BodyPartCard = memo(({ item, index, isActive, onSelect }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, { toValue: 0.95, useNativeDriver: true, speed: 45 }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, speed: 45 }).start();
  };

  return (
    <Animated.View
      style={[
        styles.cardOuter,
        {
          opacity: fadeAnim,
          transform: [{ scale: scaleAnim }],
        },
      ]}
    >
      <TouchableOpacity
        activeOpacity={0.82}
        delayPressIn={0}
        delayPressOut={0}
        hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={() => onSelect(item)}
        style={styles.cardTouch}
      >
        <LinearGradient
          colors={item.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0.8 }}
          style={[
            styles.cardGradient,
            { shadowColor: item.accentShadow },
            isActive && styles.activeCardGradient,
          ]}
        >
          {/* Gloss Top Sheen */}
          <LinearGradient
            colors={['rgba(255,255,255,0.32)', 'rgba(255,255,255,0.06)', 'transparent']}
            style={styles.cardGloss}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
          />

          {/* Top Pill Row */}
          <View style={styles.cardTopRow}>
            <View style={styles.indexBadge}>
              <Text style={styles.indexBadgeText}>#{index + 1}</Text>
            </View>
            <View style={styles.actionPill}>
              <Text style={styles.actionPillText}>{item.action}</Text>
            </View>
            <View style={styles.speakerPill}>
              <MaterialIcons name="volume-up" size={14} color="#FFFFFF" />
              <Text style={styles.speakerPillText}>Tap</Text>
            </View>
          </View>

          {/* Main Content Row */}
          <View style={styles.cardBody}>
            {/* Attractive Emoji Illustration Box */}
            <View style={styles.emojiBox}>
              <Text style={styles.bodyEmoji}>{item.emoji}</Text>
            </View>

            {/* Name & Sentence Col */}
            <View style={styles.textCol}>
              <View style={styles.nameRow}>
                <Text style={styles.partName} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={styles.partNameHi} numberOfLines={1}>
                  ({item.nameHi})
                </Text>
              </View>

              {/* Simple English Learning Sentence */}
              <View style={styles.sentenceBox}>
                <Text style={styles.sentenceText} numberOfLines={2}>
                  {item.sentence}
                </Text>
              </View>
            </View>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
});

// ============================================================
// MAIN BODYPARTS COMPONENT
// ============================================================
const BodyParts = () => {
  const navigation = useNavigation();
  const { top: topInset, bottom: bottomInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();

  const [voiceLang, setVoiceLang] = useState(
    SoundHelper.getVoiceLanguage ? SoundHelper.getVoiceLanguage() : 'en'
  );

  const [isSoundOn, setIsSoundOn] = useState(
    SoundHelper.isSoundEnabled ? SoundHelper.isSoundEnabled() : true
  );

  const [activePartId, setActivePartId] = useState(null);
  const mascotPulse = useRef(new Animated.Value(1)).current;

  // Portrait orientation lock & Sound Lifecycle
  useEffect(() => {
    if (Orientation && typeof Orientation.lockToPortrait === 'function') {
      try {
        Orientation.lockToPortrait();
      } catch (_) {}
    }

    const timer = setTimeout(() => {
      if (SoundHelper.isSoundEnabled && SoundHelper.isSoundEnabled()) {
        if (voiceLang === 'hi') {
          SoundHelper.speak('शरीर के अंगों में आपका स्वागत है! किसी भी कार्ड को छूकर सुनिए!', { language: 'hi-IN' });
        } else {
          SoundHelper.speak('Welcome to Body Parts! Tap any card to learn what it does!', { language: 'en-IN' });
        }
      }
    }, 350);

    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(mascotPulse, {
          toValue: 1.08,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(mascotPulse, {
          toValue: 0.94,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    );
    pulseLoop.start();

    return () => {
      clearTimeout(timer);
      pulseLoop.stop();
      try {
        SoundHelper.stop();
      } catch (_) {}
    };
  }, [mascotPulse, voiceLang]);

  useFocusEffect(
    useCallback(() => {
      if (SoundHelper.isSoundEnabled) {
        setIsSoundOn(SoundHelper.isSoundEnabled());
      }
      if (SoundHelper.getVoiceLanguage) {
        setVoiceLang(SoundHelper.getVoiceLanguage());
      }
      return () => {
        try {
          SoundHelper.stop();
        } catch (_) {}
      };
    }, [])
  );

  const stopAllSpeech = useCallback(() => {
    try {
      SoundHelper.stop();
    } catch (_) {}
  }, []);

  const handleBack = () => {
    stopAllSpeech();
    try {
      Vibration.vibrate(12);
    } catch (_) {}
    navigation.goBack();
  };

  const handleToggleSound = () => {
    try {
      Vibration.vibrate(18);
    } catch (_) {}
    const nextState = !isSoundOn;
    setIsSoundOn(nextState);
    if (SoundHelper.setSoundEnabled) {
      SoundHelper.setSoundEnabled(nextState);
    }
    if (nextState) {
      try {
        SoundHelper.speak('Sound on!');
      } catch (_) {}
    } else {
      stopAllSpeech();
    }
  };

  const toggleVoiceLanguage = () => {
    try {
      Vibration.vibrate(14);
    } catch (_) {}
    const nextLang = voiceLang === 'en' ? 'hi' : 'en';
    setVoiceLang(nextLang);
    if (SoundHelper.setVoiceLanguage) {
      SoundHelper.setVoiceLanguage(nextLang);
    }
    stopAllSpeech();
    if (nextLang === 'hi') {
      SoundHelper.speak('हिंदी आवाज़ चुनी गई!', { language: 'hi-IN' });
    } else {
      SoundHelper.speak('English voice selected!', { language: 'en-IN' });
    }
  };

  const handleSelectPart = useCallback(
    item => {
      try {
        Vibration.vibrate(20);
        stopAllSpeech();
      } catch (_) {}

      setActivePartId(item.id);
      const partTopicId = item?.id || item?.name;
      if (partTopicId) {
        classProgressService
          .completeTopic('lkg', 'bodyparts', String(partTopicId))
          .catch(() => {});
      }

      const targetLang = voiceLang === 'hi' ? 'hi-IN' : 'en-IN';
      const spokenText =
        voiceLang === 'hi'
          ? `${item.name}! ${item.sentenceHi}`
          : `${item.name}! ${item.sentence}`;

      SoundHelper.speak(spokenText, { language: targetLang });

      setTimeout(() => {
        setActivePartId(null);
      }, 2500);
    },
    [stopAllSpeech, voiceLang]
  );

  return (
    <View style={styles.safeArea}>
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
        title="🧍 Body Parts"
        subtitle="Explore & Learn What Body Parts Do!"
        levelLabel="LKG"
        onBack={handleBack}
        rightActions={
          <>
            <AnimatedPressable
              style={styles.headerActionPill}
              onPress={toggleVoiceLanguage}
              activeOpacity={0.8}
              accessibilityLabel="Toggle voice language"
            >
              <Text style={{ fontSize: 12 }}>🌐</Text>
              <Text style={styles.headerActionPillText}>{voiceLang.toUpperCase()}</Text>
            </AnimatedPressable>
            <AnimatedPressable
              style={[styles.headerActionPill, !isSoundOn && styles.headerActionPillOff]}
              activeOpacity={0.8}
              onPress={handleToggleSound}
              accessibilityLabel={isSoundOn ? 'Mute sound' : 'Unmute sound'}
            >
              <Icon
                name={isSoundOn ? 'volume-high' : 'volume-mute'}
                size={16}
                color={isSoundOn ? '#FFFFFF' : '#FECACA'}
              />
              <Text style={[styles.headerActionPillText, !isSoundOn && { color: '#FECACA' }]}>
                {isSoundOn ? 'Sound' : 'Muted'}
              </Text>
            </AnimatedPressable>
          </>
        }
        stats={[
          { icon: '🧍', label: `${BODY_PARTS.length} Body Parts` },
          { icon: '🌐', label: voiceLang === 'en' ? 'English' : 'हिंदी' },
          { icon: '🔊', label: isSoundOn ? 'Sound On' : 'Muted' },
        ]}
      />

      {/* MAIN SCROLLABLE CONTENT */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(bottomInset + 50, 85) },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        overScrollMode="never"
      >
        {/* HERO BANNER */}
        <View style={[styles.heroBanner, { minHeight: headerMinHeight, paddingTop: headerPaddingTop, paddingBottom: headerPaddingBottom, justifyContent: 'center' }]}>
          <LinearGradient
            colors={['#F0FDF4', '#DCFCE7', '#BBF7D0']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.heroGradient}
          >
            <View style={styles.heroContentRow}>
              <View style={styles.heroLeft}>
                <View style={styles.heroPill}>
                  <Text style={styles.heroPillText}>✨ My Amazing Body ✨</Text>
                </View>
                <Text style={styles.heroTitle}>Hello Little Explorer! 🌟</Text>
                <Text style={styles.heroSubtitle}>
                  Tap any card below to hear its name and fun learning sentence!
                </Text>
              </View>

              <Animated.View
                style={[
                  styles.heroMascotBox,
                  { transform: [{ scale: mascotPulse }] },
                ]}
              >
                <Text style={styles.heroMascotEmoji}>🧍</Text>
              </Animated.View>
            </View>

            {/* Quick Strip */}
            <View style={styles.heroFeaturesRow}>
              <View style={styles.heroFeaturePill}>
                <Text style={styles.heroFeatureText}>👀 12 Body Parts</Text>
              </View>
              <View style={styles.heroFeaturePill}>
                <Text style={styles.heroFeatureText}>🗣️ Voice Audio</Text>
              </View>
              <View style={styles.heroFeaturePill}>
                <Text style={styles.heroFeatureText}>⭐ Simple Sentences</Text>
              </View>
            </View>
          </LinearGradient>
        </View>

        {/* SECTION HEADER */}
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleRow}>
            <Text style={styles.sectionIcon}>✨</Text>
            <Text style={styles.sectionTitle}>12 Body Parts Cards</Text>
          </View>
          <Text style={styles.sectionSubtitle}>
            Tap any card to speak & learn in English! 🔊
          </Text>
        </View>

        {/* BODY PARTS CARDS LIST */}
        <View style={styles.cardsContainer}>
          {BODY_PARTS.map((item, idx) => (
            <BodyPartCard
              key={item.id}
              item={item}
              index={idx}
              isActive={activePartId === item.id}
              onSelect={handleSelectPart}
            />
          ))}
        </View>

        {/* MOTIVATIONAL FOOTER CARD */}
        <View style={styles.bottomCard}>
          <LinearGradient
            colors={['#EFF6FF', '#DBEAFE', '#BFDBFE']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.bottomGradient}
          >
            <Text style={styles.bottomEmoji}>🌟 🧘 🏆</Text>
            <Text style={styles.bottomTitle}>Take Good Care of Your Body! ⭐</Text>
            <Text style={styles.bottomText}>
              Eat healthy food, drink fresh water, exercise daily, and smile bright! 🌈
            </Text>
          </LinearGradient>
        </View>

        <MascotFooterBanner
          prefix="Learn "
          keyword="Body Parts"
          subtitle="with Joy!"
          rightEmoji="🧍"
          style={{ marginTop: 14 }}
        />
      </ScrollView>
    </View>
  );
};

// ============================================================
// STYLES
// ============================================================
const styles = StyleSheet.create({
  headerActionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    gap: 4,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.42)',
  },
  headerActionPillOff: {
    backgroundColor: 'rgba(0, 0, 0, 0.28)',
    borderColor: 'rgba(254, 202, 202, 0.45)',
  },
  headerActionPillText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  safeArea: {
    flex: 1,
    backgroundColor: '#ECE4FF',
  },

  // HEADER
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
  headerTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.24)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.45)',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 8,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  headerTitle: {
    fontSize: moderateScale(16.5),
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.3,
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  headerLevelPill: {
    backgroundColor: '#FEF08A',
    paddingHorizontal: 7,
    paddingVertical: 1.5,
    borderRadius: 8,
  },
  headerLevelPillText: {
    color: '#854D0E',
    fontSize: 9.5,
    fontWeight: '900',
    letterSpacing: 0.2,
  },
  headerSubtitle: {
    fontSize: moderateScale(11),
    fontWeight: '700',
    color: '#F0F9FF',
    marginTop: 2,
    letterSpacing: 0.2,
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  langPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.24)',
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1.2,
    borderColor: 'rgba(255, 255, 255, 0.45)',
    gap: 3,
  },
  langPillText: {
    color: '#FFFFFF',
    fontSize: 10.5,
    fontWeight: '800',
  },
  soundButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.24)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.2,
    borderColor: 'rgba(255, 255, 255, 0.45)',
  },
  soundButtonMuted: {
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },

  // SCROLL CONTENT
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 14,
    paddingTop: 12,
  },

  // HERO BANNER
  heroBanner: {
    marginBottom: 14,
    borderRadius: 22,
    elevation: 3,
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
  },
  heroGradient: {
    padding: 14,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: '#86EFAC',
  },
  heroContentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroLeft: {
    flex: 1,
    paddingRight: 10,
  },
  heroPill: {
    alignSelf: 'flex-start',
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 9,
    paddingVertical: 2.5,
    borderRadius: 10,
    marginBottom: 4,
    borderWidth: 1,
    borderColor: '#86EFAC',
  },
  heroPillText: {
    fontSize: moderateScale(10.5),
    fontWeight: '800',
    color: '#065F46',
  },
  heroTitle: {
    fontSize: moderateScale(16.5),
    fontWeight: '900',
    color: '#065F46',
    marginBottom: 2,
  },
  heroSubtitle: {
    fontSize: moderateScale(11.5),
    fontWeight: '600',
    color: '#047857',
    lineHeight: 16,
  },
  heroMascotBox: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: '#DCFCE7',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#86EFAC',
  },
  heroMascotEmoji: {
    fontSize: 34,
  },
  heroFeaturesRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#86EFAC',
  },
  heroFeaturePill: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#86EFAC',
  },
  heroFeatureText: {
    fontSize: moderateScale(10.5),
    fontWeight: '700',
    color: '#047857',
  },

  // SECTION HEADER
  sectionHeader: {
    marginBottom: 10,
    paddingHorizontal: 2,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sectionIcon: {
    fontSize: 15,
  },
  sectionTitle: {
    fontSize: moderateScale(15.5),
    fontWeight: '900',
    color: '#1E293B',
    letterSpacing: 0.2,
  },
  sectionSubtitle: {
    fontSize: moderateScale(11.5),
    fontWeight: '600',
    color: '#64748B',
    marginTop: 1,
  },

  // CARDS LIST
  cardsContainer: {
    gap: 11,
    marginBottom: 14,
  },
  cardOuter: {
    borderRadius: 20,
    elevation: 4,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.22,
    shadowRadius: 6,
  },
  cardTouch: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  cardGradient: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 20,
    borderBottomWidth: 4,
    borderBottomColor: 'rgba(0, 0, 0, 0.22)',
    borderTopWidth: 1.2,
    borderTopColor: 'rgba(255, 255, 255, 0.45)',
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    position: 'relative',
    overflow: 'hidden',
    minHeight: 96,
    justifyContent: 'center',
  },
  cardGloss: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 38,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  indexBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.24)',
    paddingHorizontal: 7,
    paddingVertical: 1.5,
    borderRadius: 8,
    borderWidth: 0.8,
    borderColor: 'rgba(255, 255, 255, 0.4)',
  },
  indexBadgeText: {
    color: '#FFFFFF',
    fontSize: moderateScale(10),
    fontWeight: '900',
  },
  actionPill: {
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    borderWidth: 0.8,
    borderColor: 'rgba(255, 255, 255, 0.4)',
  },
  actionPillText: {
    color: '#FFFFFF',
    fontSize: moderateScale(10),
    fontWeight: '800',
  },
  speakerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.22)',
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 10,
    gap: 3,
  },
  speakerPillText: {
    color: '#FFFFFF',
    fontSize: moderateScale(10),
    fontWeight: '800',
  },
  cardBody: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  emojiBox: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(255, 255, 255, 0.26)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.8,
    borderColor: 'rgba(255, 255, 255, 0.55)',
    elevation: 2,
  },
  bodyEmoji: {
    fontSize: 30,
  },
  textCol: {
    flex: 1,
    justifyContent: 'center',
  },
  partName: {
    fontSize: moderateScale(17),
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.3,
    textShadowColor: 'rgba(0, 0, 0, 0.25)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  partNameHi: {
    fontSize: moderateScale(12),
    fontWeight: '700',
    color: 'rgba(255, 255, 255, 0.92)',
  },
  sentenceBox: {
    backgroundColor: 'rgba(0, 0, 0, 0.16)',
    paddingHorizontal: 8,
    paddingVertical: 3.5,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginTop: 2,
  },
  sentenceText: {
    fontSize: moderateScale(12),
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.1,
  },

  // BOTTOM MOTIVATIONAL CARD
  bottomCard: {
    borderRadius: 18,
    elevation: 2,
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
  },
  bottomGradient: {
    padding: 14,
    borderRadius: 18,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#BFDBFE',
  },
  bottomEmoji: {
    fontSize: 24,
    marginBottom: 3,
  },
  bottomTitle: {
    fontSize: moderateScale(14),
    fontWeight: '900',
    color: '#1E40AF',
    marginBottom: 3,
  },
  bottomText: {
    fontSize: moderateScale(11),
    fontWeight: '600',
    color: '#2563EB',
    textAlign: 'center',
    lineHeight: 15,
    paddingHorizontal: 6,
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

export default BodyParts;
