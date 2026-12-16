import React, { useRef, useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Animated,
  Pressable,
  Image,
  StatusBar,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import sessionService from '../../services/sessionService';
import quizService from '../../services/quizService';
import curriculumService from '../../services/curriculumService';
import classProgressService from '../../services/classProgressService';
import { getLevel } from '../../data/curriculumData';
import { useScreenInsets } from '../../hooks/useScreenInsets';

// Local Assets
const leelaImage = require('../../assets/welcome/leela.png');

const SUBJECT_PALETTES = {
  english: { color: '#FF6B6B', light: '#FFF1F2', border: '#FECDD3' },
  maths: { color: '#0D9488', light: '#F0FDFA', border: '#99F6E4' },
  evs: { color: '#10B981', light: '#F0FDF4', border: '#A7F3D0' },
  science: { color: '#0284C7', light: '#F0F9FF', border: '#BAE6FD' },
  social: { color: '#EA580C', light: '#FFF7ED', border: '#FED7AA' },
  hindi: { color: '#D97706', light: '#FFFBEB', border: '#FDE68A' },
  computer: { color: '#7C3AED', light: '#F5F3FF', border: '#DDD6FE' },
  art: { color: '#DB2777', light: '#FDF2F8', border: '#FBCFE8' },
  phonics: { color: '#2563EB', light: '#EFF6FF', border: '#BFDBFE' },
  reading: { color: '#9333EA', light: '#FAF5FF', border: '#E9D5FF' },
  general: { color: '#CA8A04', light: '#FEFCE8', border: '#FEF08A' },
  tracing: { color: '#6366F1', light: '#EEF2FF', border: '#C7D2FE' },
};

const SUBJECT_CONFIG = {
  english: { label: 'English', iconName: 'menu-book', emoji: '📚' },
  maths: { label: 'Maths', iconName: 'calculate', emoji: '🔢' },
  evs: { label: 'EVS', iconName: 'eco', emoji: '🌿' },
  art: { label: 'Art & Craft', iconName: 'palette', emoji: '🎨' },
  tracing: { label: 'Dotted Tracing', iconName: 'edit', emoji: '✏️' },
  science: { label: 'Science', iconName: 'science', emoji: '🔬' },
  social: { label: 'Social Studies', iconName: 'public', emoji: '🌍' },
  hindi: { label: 'Hindi', iconName: 'translate', emoji: '🪷' },
  computer: { label: 'Computer', iconName: 'computer', emoji: '💻' },
  phonics: { label: 'Phonics', iconName: 'record-voice-over', emoji: '🔊' },
  reading: { label: 'Reading', iconName: 'auto-stories', emoji: '📖' },
  general: { label: 'General Knowledge', iconName: 'lightbulb', emoji: '💡' },
};

const getSubjectMeta = (rawKey = '', rawName = '') => {
  const k = (rawKey || '').toLowerCase().replace(/[\s_-]+/g, '');
  const n = (rawName || '').toLowerCase();
  for (const [key, val] of Object.entries(SUBJECT_CONFIG)) {
    if (k === key || k.startsWith(key) || n.includes(key)) {
      return val;
    }
  }
  if (k.includes('trace') || n.includes('trace') || n.includes('dotted')) return SUBJECT_CONFIG.tracing;
  if (k.includes('math') || n.includes('math')) return SUBJECT_CONFIG.maths;
  if (k.includes('craft') || n.includes('craft') || n.includes('draw')) return SUBJECT_CONFIG.art;
  if (k.includes('nature') || n.includes('environ') || n.includes('evs')) return SUBJECT_CONFIG.evs;
  return { label: rawName || 'Subject', iconName: 'menu-book', emoji: '📚' };
};

export default function ProgressScreen({ navigation }) {
  const { top: topInset, statusBarHeight, bottom: bottomInset, isTablet, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const [currentUser, setCurrentUser] = useState(sessionService.getCurrentUser());
  const [userProgress, setUserProgress] = useState([]);
  const [detailedProgress, setDetailedProgress] = useState(null);
  const [classProgress, setClassProgress] = useState(null);

  useEffect(() => {
    let active = true;
    const userClass = (
      detailedProgress?.subscribed_class_key ||
      currentUser?.class_level ||
      'class1'
    ).toLowerCase();

    const loadLocalProgress = async () => {
      try {
        const p = await classProgressService.getClassProgress(userClass);
        if (active && p) setClassProgress(p);
      } catch (_) {}
    };

    loadLocalProgress();
    const unsub = classProgressService.subscribe(() => {
      loadLocalProgress();
    });

    return () => {
      active = false;
      unsub();
    };
  }, [currentUser?.class_level, detailedProgress?.subscribed_class_key]);

  useEffect(() => {
    const unsub = sessionService.subscribe((user) => {
      setCurrentUser(user);
    });
    return unsub;
  }, []);

  useEffect(() => {
    let active = true;
    const studentId = currentUser?.id || 1;

    quizService.getUserProgress(studentId).then((records) => {
      if (active && Array.isArray(records)) {
        setUserProgress(records);
      }
    });

    curriculumService.fetchUserProgress(studentId).then((res) => {
      if (active && res) {
        setDetailedProgress(res);
      }
    });

    return () => {
      active = false;
    };
  }, [currentUser?.id]);

  const studentScore = useMemo(() => {
    if (detailedProgress?.subscribed_class_percentage !== undefined) {
      return detailedProgress.subscribed_class_percentage;
    }
    if (userProgress && userProgress.length > 0) {
      const totalEarned = userProgress.reduce((sum, p) => sum + (Number(p.score) || 0), 0);
      const totalPossible = userProgress.reduce((sum, p) => sum + (Number(p.total_questions) || 1), 0);
      return Math.round((totalEarned / Math.max(totalPossible, 1)) * 100);
    }
    return 88;
  }, [detailedProgress, userProgress]);

  const subjects = useMemo(() => {
    const userClass = (
      detailedProgress?.subscribed_class_key ||
      currentUser?.class_level ||
      'nursery'
    ).toLowerCase();
    const lvl = getLevel(userClass);

    // If detailed curriculum subjects exist from backend
    const backendSubjects = detailedProgress?.subscribed_class?.subjects;
    if (backendSubjects && Object.keys(backendSubjects).length > 0) {
      return Object.values(backendSubjects).map((s) => {
        const key = s.subject_key?.toLowerCase() || '';
        const meta = getSubjectMeta(key, s.subject_name);
        const palette = SUBJECT_PALETTES[key] || {
          color: '#0D9488',
          light: '#F0FDFA',
          border: '#99F6E4',
        };
        const pct = Math.min(
          100,
          Math.round((s.completed_lessons / (s.total_lessons || 1)) * 100)
        );

        return {
          id: key,
          name: meta.label || s.subject_name,
          iconName: meta.iconName,
          emoji: meta.emoji,
          score: pct,
          color: palette.color,
          light: palette.light,
          border: palette.border,
          screen_name: s.screen_name,
        };
      });
    }

    // Fallback: local curriculum subjects for this student's subscribed class
    return (lvl.subjects || []).map((s) => {
      const key = s.id?.toLowerCase() || '';
      const meta = getSubjectMeta(key, s.name);
      const palette = SUBJECT_PALETTES[key] || {
        color: '#0D9488',
        light: '#F0FDFA',
        border: '#99F6E4',
      };
      const quizMatch = userProgress.find((p) => p.subject_key?.toLowerCase() === key);
      const score = quizMatch
        ? Math.round((quizMatch.score / (quizMatch.total_questions || 1)) * 100)
        : 85;

      return {
        id: key,
        name: meta.label || s.name,
        iconName: meta.iconName,
        emoji: meta.emoji,
        score,
        color: palette.color,
        light: palette.light,
        border: palette.border,
        screen_name: s.screen_name,
      };
    });
  }, [detailedProgress, currentUser?.class_level, userProgress, classProgress]);

  const handleSubjectPress = (subject) => {
    const userClass = (
      detailedProgress?.subscribed_class_key ||
      currentUser?.class_level ||
      'nursery'
    ).toLowerCase();
    const sKey = subject.id || subject.subject_key || subject.key;

    if (sKey === 'tracing' || subject.screen_name === 'DottedTracing' || sKey?.includes('trace')) {
      navigation?.navigate('DottedTracing', { levelId: userClass });
      return;
    }
    navigation?.navigate('SubjectGuide', {
      levelId: userClass,
      subjectId: sKey,
    });
  };

  const totalStars = currentUser?.total_stars ?? currentUser?.stars_earned ?? 45;
  const classLabel =
    detailedProgress?.subscribed_class_label ||
    (currentUser?.class_level ? currentUser.class_level.toUpperCase() : 'Nursery');

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right']}>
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

      {/* TOP HEADER */}
      <LinearGradient
        colors={['#5B34DA', '#7C3AED', '#9333EA']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.headerWrapper, { minHeight: headerMinHeight, paddingTop: headerPaddingTop, paddingBottom: headerPaddingBottom,}]}
      >
        <View style={[styles.header, { minHeight: headerMinHeight, paddingTop: headerPaddingTop, paddingBottom: headerPaddingBottom, justifyContent: 'center' }]}>
          <Pressable
            onPress={() => navigation?.goBack()}
            style={({ pressed }) => [
              styles.backButton,
              pressed && styles.pressedButton,
            ]}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
          </Pressable>

          <View style={styles.headerCenter}>
            <Text style={[styles.headerTitle, isTablet && styles.headerTitleTablet]}>
              📊 Progress Report
            </Text>
            <Text style={[styles.headerSubtitle, isTablet && styles.headerSubtitleTablet]}>
              Learning Journey & Achievements
            </Text>
          </View>

          <View style={styles.headerCharacter}>
            <Image
              source={leelaImage}
              style={[styles.headerImage, isTablet && styles.headerImageTablet]}
              resizeMode="contain"
            />
          </View>
        </View>
      </LinearGradient>

      {/* SCROLLABLE DASHBOARD CONTENT */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(bottomInset + 20, 35) },
        ]}
        style={styles.scrollView}
      >
        {/* STUDENT HERO PROFILE CARD */}
        <View style={styles.welcomeCard}>
          <View style={styles.welcomeTopRow}>
            <View style={styles.welcomeAvatar}>
              <Text style={styles.welcomeEmoji}>🦁</Text>
            </View>
            <View style={styles.welcomeInfo}>
              <Text style={styles.welcomeGreeting}>
                Hi, {currentUser?.name || 'Aarav'}! 👋
              </Text>
              <Text style={styles.welcomeSub}>
                {classLabel} Class Student
              </Text>
            </View>
            <View style={styles.classLevelPill}>
              <Text style={styles.classLevelText}>{classLabel}</Text>
            </View>
          </View>

          <View style={styles.heroStatsRow}>
            <View style={styles.heroStatItem}>
              <Text style={styles.heroStatIcon}>⭐</Text>
              <View>
                <Text style={styles.heroStatValue}>{totalStars}</Text>
                <Text style={styles.heroStatLabel}>Stars Earned</Text>
              </View>
            </View>

            <View style={styles.heroStatDivider} />

            <View style={styles.heroStatItem}>
              <Text style={styles.heroStatIcon}>🎯</Text>
              <View>
                <Text style={styles.heroStatValue}>{studentScore}%</Text>
                <Text style={styles.heroStatLabel}>Total Score</Text>
              </View>
            </View>

            <View style={styles.heroStatDivider} />

            <View style={styles.heroStatItem}>
              <Text style={styles.heroStatIcon}>📚</Text>
              <View>
                <Text style={styles.heroStatValue}>{subjects.length}</Text>
                <Text style={styles.heroStatLabel}>Active Subjects</Text>
              </View>
            </View>
          </View>
        </View>

        {/* OVERALL MASTERY PROGRESS CARD */}
        <LinearGradient
          colors={['#4F46E5', '#6366F1', '#7C3AED']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.overallCard}
        >
          <View style={styles.overallTopRow}>
            <View style={styles.overallLeft}>
              <View style={styles.overallBadge}>
                <Text style={styles.overallBadgeText}>OVERALL JOURNEY</Text>
              </View>
              <Text style={styles.overallTitle}>Mastery Score</Text>
              <Text style={styles.overallScoreText}>{studentScore}%</Text>
              <Text style={styles.overallSubtitle}>
                {studentScore >= 80
                  ? '🌟 Super Champion! Exceptional learning!'
                  : studentScore >= 50
                  ? '👏 Great progress! Keep practicing daily!'
                  : '💪 Good start! Practice makes you perfect!'}
              </Text>
            </View>

            <View style={styles.gaugeOuter}>
              <View style={styles.gaugeMiddle}>
                <View style={styles.gaugeInner}>
                  <Text style={styles.gaugeEmoji}>
                    {studentScore >= 80 ? '🌟' : '🚀'}
                  </Text>
                  <Text style={styles.gaugePercent}>{studentScore}%</Text>
                  <Text style={styles.gaugeLabel}>Mastery</Text>
                </View>
              </View>
            </View>
          </View>

          <View style={styles.overallProgressContainer}>
            <View style={styles.overallProgressTrack}>
              <View
                style={[
                  styles.overallProgressFill,
                  { width: `${Math.min(studentScore, 100)}%` },
                ]}
              />
            </View>
            <View style={styles.overallProgressLabels}>
              <Text style={styles.overallProgressStart}>Started (0%)</Text>
              <Text style={styles.overallProgressEnd}>Goal (100%)</Text>
            </View>
          </View>
        </LinearGradient>

        {/* SECTION HEADER: SUBJECTS */}
        <View style={styles.sectionHeader}>
          <View style={styles.sectionIconBadge}>
            <Text style={styles.sectionEmoji}>🎒</Text>
          </View>
          <View>
            <Text style={styles.sectionTitle}>My Learning Journey</Text>
            <Text style={styles.sectionSubtitle}>
              Tap any subject card to review details ✨
            </Text>
          </View>
        </View>

        {/* 2-COLUMN SUBJECTS GRID */}
        <View style={styles.subjectGrid}>
          {subjects.map((item, index) => (
            <ThreeDSubjectCard
              key={item.id || index}
              item={item}
              onPress={handleSubjectPress}
              isTablet={isTablet}
            />
          ))}
        </View>

        {/* DAILY PERFORMANCE: BEHAVIOR & ATTENDANCE */}
        <View style={styles.infoRow}>
          <View style={styles.infoCard}>
            <View style={[styles.infoIconBox, { backgroundColor: '#DCFCE7' }]}>
              <Text style={styles.infoEmoji}>😊</Text>
            </View>
            <Text style={styles.infoLabel}>BEHAVIOR & MOOD</Text>
            <Text style={styles.infoValueGreen}>Excellent 🌟</Text>
            <Text style={styles.infoSmall}>Kind, curious & active</Text>
          </View>

          <View style={styles.infoCard}>
            <View style={[styles.infoIconBox, { backgroundColor: '#E0F2FE' }]}>
              <Text style={styles.infoEmoji}>📅</Text>
            </View>
            <Text style={styles.infoLabel}>ATTENDANCE</Text>
            <Text style={styles.infoValueBlue}>22 / 24 Days</Text>
            <Text style={styles.infoSmall}>92% Regular attendance</Text>
          </View>
        </View>

        {/* TEACHER MOTIVATIONAL CARD (LEELA DIDI) */}
        <View style={styles.leelaCard}>
          <View style={styles.leelaAvatar}>
            <Image
              source={leelaImage}
              style={styles.leelaImageSmall}
              resizeMode="contain"
            />
          </View>
          <View style={styles.leelaTextContainer}>
            <View style={styles.leelaBadge}>
              <Text style={styles.leelaBadgeText}>LEELA DIDI'S MESSAGE ✨</Text>
            </View>
            <Text style={styles.leelaTitle}>You're doing fantastic! 💜</Text>
            <Text style={styles.leelaMessage}>
              Keep learning, keep exploring, and keep smiling every single day!
            </Text>
          </View>
          <Text style={styles.flower}>🌸</Text>
        </View>

        {/* MILESTONE TROPHY ACHIEVEMENT CARD */}
        <View style={styles.achievementCard}>
          <View style={styles.trophyBox}>
            <Text style={styles.trophy}>🏆</Text>
          </View>
          <View style={styles.achievementContent}>
            <Text style={styles.achievementSmall}>ACHIEVEMENT UNLOCKED 🌟</Text>
            <Text style={styles.achievementTitle}>Little Star Champion</Text>
            <Text style={styles.achievementDescription}>
              You completed {studentScore}% of your journey with {totalStars} stars earned!
            </Text>
          </View>
        </View>

        {/* FOOTER ENCOURAGEMENT */}
        <View style={styles.footer}>
          <Text style={styles.cloudLeft}>☁️</Text>
          <View style={styles.footerCenter}>
            <Text style={styles.footerTitle}>Keep Growing!</Text>
            <Text style={styles.footerText}>
              Every little step makes you stronger 💚
            </Text>
          </View>
          <Text style={styles.footerAnimal}>🦒</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ============================================================
// MEMOIZED FAST RESPONSIVE SUBJECT CARD
// ============================================================
const ThreeDSubjectCard = React.memo(({ item, onPress, isTablet }) => {
  const scale = useRef(new Animated.Value(1)).current;
  const translateY = useRef(new Animated.Value(0)).current;

  const pressIn = () => {
    Animated.parallel([
      Animated.spring(scale, { toValue: 0.96, useNativeDriver: true }),
      Animated.spring(translateY, { toValue: 2, useNativeDriver: true }),
    ]).start();
  };

  const pressOut = () => {
    Animated.parallel([
      Animated.spring(scale, { toValue: 1, friction: 4, tension: 120, useNativeDriver: true }),
      Animated.spring(translateY, { toValue: 0, friction: 4, tension: 120, useNativeDriver: true }),
    ]).start();
  };

  return (
    <Animated.View
      style={[
        styles.subjectCardWrapper,
        isTablet && styles.subjectCardWrapperTablet,
        { transform: [{ scale }, { translateY }] },
      ]}
    >
      <Pressable
        onPressIn={pressIn}
        onPressOut={pressOut}
        onPress={() => onPress && onPress(item)}
        style={({ pressed }) => [
          styles.subjectCard,
          {
            backgroundColor: item.light || '#FFFFFF',
            borderColor: item.border || item.color || '#4ECDC4',
          },
          pressed && styles.subjectCardPressed,
        ]}
      >
        <View style={styles.subjectCardHeader}>
          <View
            style={[
              styles.subjectIconBox,
              isTablet && styles.subjectIconBoxTablet,
              { backgroundColor: item.color },
            ]}
          >
            <MaterialIcons
              name={item.iconName || 'menu-book'}
              size={isTablet ? 32 : 28}
              color="#FFFFFF"
            />
          </View>
          <View style={[styles.scorePill, { backgroundColor: item.color }]}>
            <Text style={styles.scorePillText}>{item.score}%</Text>
          </View>
        </View>

        <Text
          style={styles.subjectName}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.85}
        >
          {item.name}
        </Text>
        <Text style={styles.completedText}>
          {item.isDone
            ? '✅ 100% Completed'
            : item.totalTopics
            ? `${item.doneTopics || 0}/${item.totalTopics} Done • ${item.incompleteTopics || 0} Left`
            : `${item.score}% Completed`}
        </Text>

        <View style={styles.cardProgressTrack}>
          <View
            style={[
              styles.cardProgressFill,
              {
                width: `${Math.min(item.score, 100)}%`,
                backgroundColor: item.color,
              },
            ]}
          />
        </View>

        <View style={styles.cardBottom}>
          <Text style={styles.keepText}>
            {item.score >= 80 ? 'Mastered! 🌟' : 'Keep going!'}
          </Text>
          <Ionicons
            name={item.score >= 80 ? 'checkmark-circle' : 'checkmark-circle-outline'}
            size={16}
            color={item.color}
          />
        </View>
      </Pressable>
    </Animated.View>
  );
});

// ============================================================
// STYLES (Clean, Modern, Preschool-Friendly Dashboard)
// ============================================================
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#ECE4FF',
  },

  // Top Header
  headerWrapper: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 16,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    shadowColor: '#5B34DA',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.2,
    borderColor: 'rgba(255, 255, 255, 0.35)',
  },
  pressedButton: {
    transform: [{ scale: 0.94 }],
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  headerTitleTablet: {
    fontSize: 22,
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#E0E7FF',
    marginTop: 2,
    fontWeight: '600',
  },
  headerSubtitleTablet: {
    fontSize: 14,
  },
  headerCharacter: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerImage: {
    width: 48,
    height: 48,
  },
  headerImageTablet: {
    width: 58,
    height: 58,
  },

  scrollView: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 14,
    maxWidth: 680,
    width: '100%',
    alignSelf: 'center',
  },

  // Student Hero Profile Card
  welcomeCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    elevation: 3,
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
  welcomeTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  welcomeAvatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#FEF3C7',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#FDE68A',
    marginRight: 12,
  },
  welcomeEmoji: {
    fontSize: 26,
  },
  welcomeInfo: {
    flex: 1,
  },
  welcomeGreeting: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1E293B',
  },
  welcomeSub: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 2,
    fontWeight: '600',
  },
  classLevelPill: {
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#C7D2FE',
  },
  classLevelText: {
    color: '#4F46E5',
    fontSize: 12,
    fontWeight: '800',
  },
  heroStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  heroStatItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  heroStatIcon: {
    fontSize: 20,
  },
  heroStatValue: {
    fontSize: 15,
    fontWeight: '800',
    color: '#1E293B',
  },
  heroStatLabel: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
  },
  heroStatDivider: {
    width: 1,
    height: 24,
    backgroundColor: '#CBD5E1',
  },

  // Overall Progress Card
  overallCard: {
    borderRadius: 24,
    padding: 18,
    marginBottom: 18,
    elevation: 5,
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  overallTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  overallLeft: {
    flex: 1,
    paddingRight: 10,
  },
  overallBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    marginBottom: 6,
  },
  overallBadgeText: {
    color: '#FFFFFF',
    fontSize: 10.5,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  overallTitle: {
    color: '#E0E7FF',
    fontSize: 14,
    fontWeight: '700',
  },
  overallScoreText: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: '900',
    marginTop: 2,
    letterSpacing: 0.5,
  },
  overallSubtitle: {
    color: '#EDE9FE',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
    lineHeight: 16,
  },
  gaugeOuter: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.35)',
  },
  gaugeMiddle: {
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: 'rgba(255, 255, 255, 0.35)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  gaugeInner: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
  },
  gaugeEmoji: {
    fontSize: 17,
  },
  gaugePercent: {
    color: '#4F46E5',
    fontSize: 15,
    fontWeight: '900',
    marginTop: 1,
  },
  gaugeLabel: {
    color: '#64748B',
    fontSize: 9.5,
    fontWeight: '800',
  },
  overallProgressContainer: {
    marginTop: 2,
  },
  overallProgressTrack: {
    height: 9,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    borderRadius: 5,
    overflow: 'hidden',
  },
  overallProgressFill: {
    height: '100%',
    backgroundColor: '#34D399',
    borderRadius: 5,
  },
  overallProgressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 5,
  },
  overallProgressStart: {
    color: '#EDE9FE',
    fontSize: 11,
    fontWeight: '600',
  },
  overallProgressEnd: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },

  // Section Header
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionIconBadge: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: '#FEF3C7',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FDE68A',
    marginRight: 10,
  },
  sectionEmoji: {
    fontSize: 22,
  },
  sectionTitle: {
    fontSize: 17,
    color: '#1E293B',
    fontWeight: '800',
  },
  sectionSubtitle: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 2,
    fontWeight: '500',
  },

  // Subject Grid
  subjectGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  subjectCardWrapper: {
    width: '48.2%',
    marginBottom: 12,
  },
  subjectCardWrapperTablet: {
    width: '31.8%',
  },
  subjectCard: {
    borderRadius: 20,
    padding: 12,
    borderWidth: 1.6,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
  },
  subjectCardPressed: {
    opacity: 0.92,
  },
  subjectCardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  subjectIconBox: {
    width: 56,
    height: 56,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
  },
  subjectIconBoxTablet: {
    width: 64,
    height: 64,
    borderRadius: 20,
  },
  scorePill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 12,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  scorePillText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
  },
  subjectName: {
    color: '#1E293B',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  completedText: {
    color: '#64748B',
    fontSize: 11.5,
    marginTop: 3,
    fontWeight: '600',
  },
  cardProgressTrack: {
    width: '100%',
    height: 7,
    borderRadius: 4,
    backgroundColor: '#E2E8F0',
    marginTop: 8,
    overflow: 'hidden',
  },
  cardProgressFill: {
    height: '100%',
    borderRadius: 4,
  },
  cardBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  keepText: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '600',
  },

  // Daily Performance Metrics
  infoRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  infoCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 13,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  infoIconBox: {
    width: 40,
    height: 40,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoEmoji: {
    fontSize: 22,
  },
  infoLabel: {
    color: '#64748B',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  infoValueGreen: {
    color: '#059669',
    fontSize: 14.5,
    fontWeight: '800',
    marginTop: 2,
  },
  infoValueBlue: {
    color: '#0284C7',
    fontSize: 14.5,
    fontWeight: '800',
    marginTop: 2,
  },
  infoSmall: {
    color: '#64748B',
    fontSize: 11.5,
    marginTop: 2,
    fontWeight: '500',
  },

  // Leela Didi Motivational Note
  leelaCard: {
    backgroundColor: '#FAF5FF',
    borderRadius: 22,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#E9D5FF',
    marginBottom: 14,
    elevation: 2,
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 5,
  },
  leelaAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#DDD6FE',
    overflow: 'hidden',
  },
  leelaImageSmall: {
    width: 44,
    height: 44,
  },
  leelaTextContainer: {
    flex: 1,
    marginLeft: 12,
  },
  leelaBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#7C3AED',
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 8,
  },
  leelaBadgeText: {
    color: '#FFFFFF',
    fontSize: 9.5,
    fontWeight: '800',
  },
  leelaTitle: {
    color: '#4C1D95',
    fontSize: 14.5,
    fontWeight: '800',
    marginTop: 4,
  },
  leelaMessage: {
    color: '#64748B',
    fontSize: 12,
    lineHeight: 17,
    marginTop: 2,
    fontWeight: '500',
  },
  flower: {
    fontSize: 22,
  },

  // Milestone Achievement Card
  achievementCard: {
    backgroundColor: '#FFFDF0',
    borderRadius: 22,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#FDE68A',
    marginBottom: 14,
    elevation: 2,
    shadowColor: '#F59E0B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 5,
  },
  trophyBox: {
    width: 50,
    height: 50,
    borderRadius: 18,
    backgroundColor: '#FEF3C7',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.2,
    borderColor: '#FCD34D',
  },
  trophy: {
    fontSize: 27,
  },
  achievementContent: {
    flex: 1,
    marginLeft: 12,
  },
  achievementSmall: {
    color: '#B45309',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  achievementTitle: {
    color: '#78350F',
    fontSize: 15,
    fontWeight: '800',
    marginTop: 2,
  },
  achievementDescription: {
    color: '#92400E',
    fontSize: 12,
    marginTop: 2,
    lineHeight: 16,
    fontWeight: '500',
  },

  // Footer
  footer: {
    backgroundColor: '#F0FDF4',
    borderRadius: 22,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderWidth: 1.5,
    borderColor: '#BBF7D0',
  },
  cloudLeft: {
    fontSize: 28,
  },
  footerCenter: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  footerTitle: {
    color: '#065F46',
    fontSize: 15,
    fontWeight: '800',
  },
  footerText: {
    color: '#047857',
    fontSize: 12,
    marginTop: 2,
    fontWeight: '600',
    textAlign: 'center',
  },
  footerAnimal: {
    fontSize: 36,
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
