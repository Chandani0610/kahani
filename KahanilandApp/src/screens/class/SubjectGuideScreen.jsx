import React, { useMemo, useState, useEffect, useCallback } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  RefreshControl,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useFocusEffect } from '@react-navigation/native';
import { getLevel, getSubject } from '../../data/curriculumData';
import { useScreenInsets } from '../../hooks/useScreenInsets';
import SoundHelper from '../../utils/SoundHelper';
import safeStorage from '../../utils/storage';
import classProgressService from '../../services/classProgressService';
import curriculumService from '../../services/curriculumService';
import { AnimatedPressable, CelebrationConfetti, FadeSlideIn } from '../../components/AnimatedUI';

const LessonStep = ({ color, icon, label, onPress, text, isClass1to5, index = 0 }) => (
  <FadeSlideIn delay={index * 50} offsetY={10}>
    <AnimatedPressable activeOpacity={0.86} scaleTo={0.96} onPress={onPress} style={styles.lessonStep}>
      <View style={[styles.stepIcon, { backgroundColor: color }]}>
        <MaterialIcons name={icon} size={21} color="#FFFFFF" />
      </View>
      <View style={styles.stepCopy}>
        <Text style={[styles.stepLabel, { color }]}>{label}</Text>
        <Text style={styles.stepText}>{text}</Text>
      </View>
      {!isClass1to5 && <MaterialIcons name="volume-up" size={20} color={color} />}
    </AnimatedPressable>
  </FadeSlideIn>
);

export default function SubjectGuideScreen({ navigation, route }) {
  const { top: topInset, bottom: bottomInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const levelId = route?.params?.levelId;
  const subjectId = route?.params?.subjectId || route?.params?.subjectKey || route?.params?.subject_key;
  const level = useMemo(() => getLevel(levelId), [levelId]);
  const isClass1to5 = /^class[1-5]/i.test(levelId);
  const subject = useMemo(() => getSubject(levelId, subjectId), [levelId, subjectId]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [completed, setCompleted] = useState([]);
  const guideStorageKey = `@kahaniland_guide_${levelId}_${subjectId}`;

  useEffect(() => {
    let isMounted = true;
    safeStorage.getItem(guideStorageKey).then((val) => {
      if (isMounted && val) {
        try {
          const parsed = typeof val === 'string' ? JSON.parse(val) : val;
          if (Array.isArray(parsed)) setCompleted(parsed);
        } catch (_) {}
      }
    });
    return () => { isMounted = false; };
  }, [guideStorageKey]);
  const [topicsList, setTopicsList] = useState(subject?.topics || []);
  const [refreshing, setRefreshing] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);

  const loadLessons = useCallback(async () => {
    if (levelId && subjectId) {
      const lessons = await curriculumService.fetchLessons(levelId, subjectId);
      if (Array.isArray(lessons) && lessons.length > 0) {
        setTopicsList(lessons);
      }
    }
  }, [levelId, subjectId]);

  useEffect(() => {
    loadLessons();
  }, [loadLessons]);

  useFocusEffect(
    useCallback(() => {
      loadLessons();
    }, [loadLessons])
  );

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadLessons();
    setRefreshing(false);
  }, [loadLessons]);

  if (!subject) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
        <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />
        <LinearGradient
          colors={['#ECE4FF', '#F3EEFF', '#EDE6FF']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={StyleSheet.absoluteFillObject}
          pointerEvents="none"
        />
        <View style={styles.ambientCloudTopRight} pointerEvents="none" />
        <View style={styles.ambientCloudTopLeft} pointerEvents="none" />
        <View style={styles.missing}>
          <Text style={styles.missingText}>This subject is not available for {level.label}.</Text>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.doneButton}>
            <Text style={styles.doneText}>Go back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const selected = topicsList[selectedIndex] || topicsList[0] || {
    title: 'Start Learning',
    emoji: '📚',
    explain: 'Explore this guided step.',
    activity: 'Try out the exercise.',
    remember: 'Keep practicing to master it.',
  };
  const speakTopic = item => {
    if (isClass1to5) return;
    // Sound silenced
  };

  const isTopicLocked = (index) => {
    if (index === 0) return false;
    return !completed.includes(index - 1) && !completed.includes(index);
  };

  const chooseTopic = (item, index) => {
    if (isTopicLocked(index)) {
      // Sound silenced per user request
      return;
    }
    setSelectedIndex(index);
  };

  const finishTopic = () => {
    const nextCompleted = completed.includes(selectedIndex) ? completed : [...completed, selectedIndex];
    setCompleted(nextCompleted);
    setShowCelebration(false);
    setTimeout(() => setShowCelebration(true), 20);
    safeStorage.setItem(guideStorageKey, nextCompleted).catch(() => {});
    if (levelId && subjectId) {
      classProgressService.completeTopic(levelId, subjectId, selectedIndex, topicsList.length).catch(() => {});
    }
    const nextIdx = selectedIndex + 1;
    if (nextIdx < topicsList.length) {
      setSelectedIndex(nextIdx);
    }
    try {
      SoundHelper.stop();
    } catch (_) {}
    if (levelId && subjectId && selected?.title) {
      curriculumService.recordLessonProgress({
        class_key: levelId,
        subject_key: subjectId,
        lesson_title: selected.title,
      });
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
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
      <View style={[styles.header, { minHeight: headerMinHeight, backgroundColor: subject.color, paddingTop: headerPaddingTop, paddingBottom: headerPaddingBottom,}]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.roundButton}>
          <MaterialIcons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={styles.headerCopy}>
          <Text style={styles.title}>{subject.emoji} {level.label} {subject.name}</Text>
          <Text style={styles.subtitle}>Listen → understand → practise → remember</Text>
        </View>
        {!isClass1to5 && (
          <TouchableOpacity onPress={() => speakTopic(selected)} style={styles.roundButton}>
            <MaterialIcons name="volume-up" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        )}
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: Math.max(bottomInset + 20, 35) }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor="#6C48DF"
            colors={['#FF6B6B', '#4ECDC4']}
          />
        }
      >
        <Text style={styles.chooseTitle}>Choose a class-based topic</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {topicsList.map((item, index) => {
            const locked = isTopicLocked(index);
            const isDone = completed.includes(index);
            return (
              <TouchableOpacity
                key={item.title || index}
                onPress={() => chooseTopic(item, index)}
                style={[
                  styles.topicChip,
                  selectedIndex === index && { backgroundColor: subject.color, borderColor: subject.color },
                  locked && { opacity: 0.65, borderColor: '#64748B' },
                ]}
              >
                <Text style={styles.topicEmoji}>{locked ? '🔒' : item.emoji}</Text>
                <Text style={styles.topicChipText}>{item.title}</Text>
                {isDone ? (
                  <MaterialIcons name="check-circle" size={16} color="#73E0A8" />
                ) : locked ? (
                  <MaterialIcons name="lock" size={14} color="#94A3B8" />
                ) : null}
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <View style={styles.topicHero}>
          <Text style={styles.heroEmoji}>{selected.emoji}</Text>
          <Text style={styles.heroTitle}>{selected.title}</Text>
          {!isClass1to5 && (
            <TouchableOpacity onPress={() => speakTopic(selected)} style={[styles.listenButton, { backgroundColor: subject.color }]}>
              <MaterialIcons name="record-voice-over" size={21} color="#FFFFFF" />
              <Text style={styles.listenText}>Hear full guide</Text>
            </TouchableOpacity>
          )}
        </View>

        <LessonStep
          index={0}
          color={subject.color}
          icon="school"
          label="1. Learn"
          isClass1to5={isClass1to5}
          onPress={() => {}}
          text={selected.explain}
        />
        <LessonStep
          index={1}
          color="#EE8A3E"
          icon="extension"
          label="2. Try it"
          isClass1to5={isClass1to5}
          onPress={() => {}}
          text={selected.activity}
        />
        <LessonStep
          index={2}
          color="#38A56C"
          icon="lightbulb"
          label="3. Remember"
          isClass1to5={isClass1to5}
          onPress={() => {}}
          text={selected.remember}
        />

        <AnimatedPressable onPress={finishTopic} scaleTo={0.96} style={[styles.doneButton, { backgroundColor: subject.color }]}>
          <MaterialIcons name="check-circle" size={23} color="#FFFFFF" />
          <Text style={styles.doneText}>
            {completed.includes(selectedIndex) ? 'Completed — practise again' : 'I completed this topic'}
          </Text>
        </AnimatedPressable>

        <AnimatedPressable
          onPress={() => navigation.navigate('DottedTracing', { levelId: level.id })}
          scaleTo={0.97}
          style={styles.traceLink}
        >
          <MaterialIcons name="gesture" size={24} color="#FFD866" />
          <View style={styles.traceCopy}>
            <Text style={styles.traceTitle}>Open dotted practice drawer</Text>
            <Text style={styles.traceSubtitle}>Trace letters, numbers, and shapes with your finger.</Text>
          </View>
          <MaterialIcons name="chevron-right" size={25} color="#FFFFFF" />
        </AnimatedPressable>
      </ScrollView>
      <CelebrationConfetti active={showCelebration} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { backgroundColor: '#ECE4FF', flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  headerCopy: { flex: 1, marginHorizontal: 11 },
  title: { color: '#FFFFFF', fontSize: 18, fontWeight: '900' },
  subtitle: { color: 'rgba(255,255,255,0.85)', fontSize: 10, marginTop: 2 },
  content: { padding: 15, paddingBottom: 35 },
  chooseTitle: { color: '#1E1B4B', fontSize: 16, fontWeight: '800', marginBottom: 9 },
  topicChip: {
    alignItems: 'center',
    backgroundColor: '#382154',
    borderColor: '#674C84',
    borderRadius: 15,
    borderWidth: 1,
    flexDirection: 'row',
    marginRight: 9,
    maxWidth: 190,
    minHeight: 52,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  topicEmoji: { fontSize: 20, marginRight: 7 },
  topicChipText: { color: '#FFFFFF', flexShrink: 1, fontSize: 12, fontWeight: '800', marginRight: 5 },
  topicHero: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    elevation: 5,
    marginTop: 16,
    padding: 18,
  },
  heroEmoji: { fontSize: 48 },
  heroTitle: { color: '#2D1B4E', fontSize: 23, fontWeight: '900', marginTop: 4, textAlign: 'center' },
  listenButton: {
    alignItems: 'center',
    borderRadius: 20,
    flexDirection: 'row',
    marginTop: 12,
    paddingHorizontal: 16,
    paddingVertical: 9,
  },
  listenText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800', marginLeft: 7 },
  lessonStep: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 17,
    flexDirection: 'row',
    marginTop: 11,
    padding: 13,
  },
  stepIcon: { alignItems: 'center', borderRadius: 17, height: 44, justifyContent: 'center', width: 44 },
  stepCopy: { flex: 1, marginHorizontal: 11 },
  stepLabel: { fontSize: 12, fontWeight: '900', textTransform: 'uppercase' },
  stepText: { color: '#4E405D', fontSize: 13, lineHeight: 19, marginTop: 3 },
  doneButton: {
    alignItems: 'center',
    borderRadius: 22,
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 14,
    padding: 14,
  },
  doneText: { color: '#FFFFFF', fontSize: 14, fontWeight: '900', marginLeft: 7 },
  traceLink: {
    alignItems: 'center',
    backgroundColor: '#3D275D',
    borderColor: '#684E87',
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    marginTop: 18,
    padding: 14,
  },
  traceCopy: { flex: 1, marginHorizontal: 11 },
  traceTitle: { color: '#FFFFFF', fontSize: 14, fontWeight: '900' },
  traceSubtitle: { color: '#CFC1E2', fontSize: 10, lineHeight: 14, marginTop: 2 },
  missing: { alignItems: 'center', flex: 1, justifyContent: 'center', padding: 25 },
  missingText: { color: '#1E1B4B', fontSize: 18, textAlign: 'center' },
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
