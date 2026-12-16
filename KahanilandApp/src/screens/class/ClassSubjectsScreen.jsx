import React, { useMemo, useState, useCallback, useEffect , Fragment } from 'react';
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
import { getLevel } from '../../data/curriculumData';
import { useScreenInsets } from '../../hooks/useScreenInsets';
import SoundHelper from '../../utils/SoundHelper';
import curriculumService from '../../services/curriculumService';
import { AnimatedPressable, FadeSlideIn } from '../../components/AnimatedUI';

const SubjectCard = ({ level, navigation, subject, isClass1to5, index = 0 }) => {
  const sName = subject.name || subject.subject_name || 'Subject';
  const sIcon = subject.emoji || subject.icon || '📚';
  const sColor = subject.color || '#4ECDC4';
  const sKey = subject.id || subject.subject_key;
  const topics = subject.topics || [];

  const openSubject = () => {
    if (sKey === 'tracing' || subject.screen_name === 'DottedTracing') {
      navigation.navigate('DottedTracing', { levelId: level.id });
      return;
    }
    navigation.navigate('SubjectGuide', {
      levelId: level.id,
      subjectId: sKey,
    });
  };

  return (
    <FadeSlideIn delay={index * 45} offsetY={14}>
      <AnimatedPressable
        accessibilityLabel={`Open ${level.label} ${sName}`}
        accessibilityRole="button"
        activeOpacity={0.86}
        scaleTo={0.96}
        onPress={openSubject}
        style={[styles.subjectCard, { borderColor: sColor }]}
      >
        <View style={[styles.subjectIcon, { backgroundColor: sColor }]}>
          <Text style={styles.subjectEmoji}>{sIcon}</Text>
        </View>
        <View style={styles.subjectCopy}>
          <Text style={styles.subjectName}>{sName}</Text>
          <Text numberOfLines={2} style={styles.subjectDescription}>
            {(topics || []).map(item => item?.title || item).join(' • ') ||
              'Letters, numbers, and shapes'}
          </Text>
          <Text style={[styles.lessonCount, { color: sColor }]}>
            {subject.lessons || topics.length || 'Guided'} learning steps
          </Text>
        </View>
        {!isClass1to5 && <MaterialIcons name="volume-up" size={20} color={sColor} />}
      </AnimatedPressable>
    </FadeSlideIn>
  );
};

export default function ClassSubjectsScreen({ navigation, route }) {
  const { top: topInset, bottom: bottomInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const levelId = route?.params?.levelId || 'nursery';
  const level = useMemo(() => getLevel(levelId), [levelId]);
  const isClass1to5 = /^class[1-5]/i.test(levelId);
  const [subjectsList, setSubjectsList] = useState(level.subjects || []);
  const [refreshing, setRefreshing] = useState(false);

  const loadSubjects = useCallback(async () => {
    const data = await curriculumService.fetchSubjectsByClass(levelId);
    if (Array.isArray(data) && data.length > 0) {
      setSubjectsList(data);
    }
  }, [levelId]);

  useEffect(() => {
    loadSubjects();
  }, [loadSubjects]);

  useFocusEffect(
    useCallback(() => {
      loadSubjects();
    }, [loadSubjects]),
  );

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadSubjects();
    setRefreshing(false);
  }, [loadSubjects]);

  const speakGuide = () => {
    if (isClass1to5) return;
    SoundHelper.speak(`${level.label}. ${level.goal} ${level.dailyGuide}`);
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
      <View style={[styles.header, { minHeight: headerMinHeight, paddingTop: headerPaddingTop, paddingBottom: headerPaddingBottom,}]}>
        <AnimatedPressable
          accessibilityLabel="Go back"
          onPress={() => navigation.goBack()}
          style={styles.roundButton}
        >
          <MaterialIcons name="arrow-back" size={24} color="#FFFFFF" />
        </AnimatedPressable>
        <View style={styles.headerCopy}>
          <Text style={styles.title}>{level.label} Learning</Text>
          <Text style={styles.age}>{level.ageGuide}</Text>
        </View>
        {!isClass1to5 && (
          <AnimatedPressable
            accessibilityLabel="Hear class guide"
            onPress={speakGuide}
            style={styles.roundButton}
          >
            <MaterialIcons name="volume-up" size={24} color="#FFD866" />
          </AnimatedPressable>
        )}
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(bottomInset + 20, 32) },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor="#FFD700"
            colors={['#4ECDC4', '#FF6B6B']}
          />
        }
      >
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={speakGuide}
          style={styles.guideCard}
        >
          <View style={styles.guideTop}>
            <Text style={styles.guideTitle}>⭐ Class-wise guide</Text>
            {!isClass1to5 && <Text style={styles.tapToHear}>Tap to hear</Text>}
          </View>
          <Text style={styles.goal}>{level.goal}</Text>
          <View style={styles.dailyRow}>
            <MaterialIcons name="schedule" size={20} color="#6C48DF" />
            <Text style={styles.dailyText}>{level.dailyGuide}</Text>
          </View>
        </TouchableOpacity>

        <View style={styles.pathRow}>
          {['Choose', 'Listen', 'Learn', 'Practise'].map((step, index) => (
            <React.Fragment key={step}>
              <View style={styles.pathStep}>
                <Text style={styles.pathNumber}>{index + 1}</Text>
                <Text style={styles.pathLabel}>{step}</Text>
              </View>
              {index < 3 && <View style={styles.pathLine} />}
            </React.Fragment>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Subjects for {level.label}</Text>
        <Text style={styles.sectionSubtitle}>
          Every subject and lesson card speaks when tapped.
        </Text>
        {subjectsList.map((subject, index) => (
          <SubjectCard
            key={subject.id || subject.subject_key}
            index={index}
            isClass1to5={isClass1to5}
            level={level}
            navigation={navigation}
            subject={subject}
          />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { backgroundColor: '#ECE4FF', flex: 1 },
  content: { paddingBottom: 32 },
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
  headerCopy: { flex: 1, marginHorizontal: 12 },
  title: { color: '#FFFFFF', fontSize: 22, fontWeight: '900' },
  age: { color: '#E4D8FF', fontSize: 12, marginTop: 2 },
  guideCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    elevation: 5,
    margin: 15,
    padding: 17,
  },
  guideTop: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  guideTitle: { color: '#2D1B4E', fontSize: 18, fontWeight: '900' },
  tapToHear: { color: '#6C48DF', fontSize: 11, fontWeight: '800' },
  goal: { color: '#655675', fontSize: 14, lineHeight: 20, marginTop: 8 },
  dailyRow: {
    alignItems: 'center',
    backgroundColor: '#F3EEFC',
    borderRadius: 13,
    flexDirection: 'row',
    marginTop: 12,
    padding: 11,
  },
  dailyText: {
    color: '#443454',
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
    marginLeft: 8,
  },
  pathRow: {
    alignItems: 'center',
    flexDirection: 'row',
    marginHorizontal: 18,
    marginBottom: 18,
  },
  pathStep: { alignItems: 'center' },
  pathNumber: {
    backgroundColor: '#6C48DF',
    borderRadius: 15,
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
    height: 30,
    lineHeight: 30,
    textAlign: 'center',
    width: 30,
  },
  pathLabel: { color: '#4C1D95', fontSize: 9, fontWeight: '700', marginTop: 4 },
  pathLine: {
    backgroundColor: '#765A9A',
    flex: 1,
    height: 2,
    marginHorizontal: 3,
  },
  sectionTitle: {
    color: '#1E1B4B',
    fontSize: 21,
    fontWeight: '900',
    marginHorizontal: 15,
  },
  sectionSubtitle: {
    color: '#5B4B7A',
    fontSize: 12,
    marginHorizontal: 15,
    marginBottom: 12,
    marginTop: 3,
  },
  subjectCard: {
    alignItems: 'center',
    backgroundColor: '#352050',
    borderLeftWidth: 5,
    borderRadius: 17,
    elevation: 3,
    flexDirection: 'row',
    marginBottom: 11,
    marginHorizontal: 15,
    minHeight: 92,
    padding: 13,
  },
  subjectIcon: {
    alignItems: 'center',
    borderRadius: 18,
    height: 58,
    justifyContent: 'center',
    width: 58,
  },
  subjectEmoji: { fontSize: 28 },
  subjectCopy: { flex: 1, marginHorizontal: 12 },
  subjectName: { color: '#FFFFFF', fontSize: 17, fontWeight: '900' },
  subjectDescription: {
    color: '#D7CBE8',
    fontSize: 11,
    lineHeight: 15,
    marginTop: 3,
  },
  lessonCount: { fontSize: 10, fontWeight: '800', marginTop: 5 },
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
