// ClassHome.jsx
import React, { useRef, useEffect, useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Animated,
  RefreshControl,
  Platform,
  StatusBar,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';

// ============================================================
// ========== RESPONSIVE HELPERS ==========
// ============================================================
import {
  responsiveWidth,
  responsiveHeight,
  fontSize,
  spacing,
  borderRadius,
  isTablet,
  isLargeScreen,
} from '../../utils/responsive';

import curriculumService from '../../services/curriculumService';
import classProgressService from '../../services/classProgressService';
import sessionService from '../../services/sessionService';
import { useScreenInsets } from '../../hooks/useScreenInsets';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

// ============================================================
// ========== CONSTANTS ==========
// ============================================================
const CLASS_IMAGES = {
  nursery: require('../../assets/images/nursery.png'),
  lkg: require('../../assets/images/LKG.png'),
  ukg: require('../../assets/images/UKG.png'),
  class1: require('../../assets/images/classes/class1.png'),
  class2: require('../../assets/images/classes/class2.png'),
  class3: require('../../assets/images/classes/class3.png'),
  class4: require('../../assets/images/classes/class4.png'),
  class5: require('../../assets/images/classes/class5.png'),
};

// ============================================================
// ========== CLASS CARD COMPONENT (MEMOIZED & NATIVE) ==========
// ============================================================
const ClassCard = React.memo(({ name, gradient, index, imageSource, onPress, levelId, progress }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const imageFadeAnim = useRef(new Animated.Value(0)).current;
  const imageScaleAnim = useRef(new Animated.Value(0.85)).current;

  const cardSize = isTablet() ? responsiveWidth(20) : responsiveWidth(22);
  const imageSize = isTablet() ? responsiveWidth(12) : responsiveWidth(14);
  const cardFontSize = isTablet() ? fontSize(15) : fontSize(12);

  // Normalize class key to detect Class 1 to 5 only
  const cleanKey = String(levelId || name || '').toLowerCase().replace(/[\s_-]+/g, '');
  const isClass1to5 = /^class[1-5]$/.test(cleanKey);

  const percentage = progress?.percentage || 0;
  const completedSubjects = progress?.completedSubjectsCount || 0;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(imageFadeAnim, {
        toValue: 1,
        duration: 350,
        delay: Math.min(index * 35, 200),
        useNativeDriver: true,
      }),
      Animated.spring(imageScaleAnim, {
        toValue: 1,
        tension: 60,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  }, [imageFadeAnim, imageScaleAnim, index]);

  const handlePressIn = useCallback(() => {
    Animated.spring(scaleAnim, {
      toValue: 0.94,
      bounciness: 4,
      speed: 60,
      useNativeDriver: true,
    }).start();
  }, [scaleAnim]);

  const handlePressOut = useCallback(() => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      bounciness: 6,
      speed: 40,
      useNativeDriver: true,
    }).start();
  }, [scaleAnim]);

  return (
    <TouchableOpacity
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      activeOpacity={0.92}
      style={[styles.classCardWrapper, { width: cardSize }]}
    >
      <Animated.View
        style={[
          styles.classCard,
          {
            backgroundColor: gradient[0],
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        <View style={styles.classCardGlass}>
          <View style={styles.classCardGlassShine} />
        </View>

        <Animated.View
          style={[
            styles.classImageContainer,
            {
              opacity: imageFadeAnim,
              transform: [{ scale: imageScaleAnim }],
              width: imageSize,
              height: imageSize,
            },
          ]}
        >
          <Image source={imageSource} style={styles.classImage} resizeMode="contain" />
          <View style={styles.classImageShadow} />
        </Animated.View>

        <View style={styles.classInfoContainer}>
          <Text style={[styles.classCardName, { fontSize: cardFontSize }]} numberOfLines={1}>
            {name}
          </Text>

          {/* Show completion progress ONLY for Class 1 to 5 */}
          {isClass1to5 && (
            <View style={styles.classProgressContainer}>
              <View
                style={[
                  styles.classProgressPill,
                  percentage === 100 && styles.classProgressPillDone,
                ]}
              >
                <Text
                  style={[
                    styles.classProgressText,
                    percentage === 100 && styles.classProgressTextDone,
                  ]}
                  numberOfLines={1}
                >
                  {percentage === 100
                    ? '🏆 100% Completed'
                    : percentage > 0
                    ? `⭐ ${percentage}% Completed`
                    : '🎯 0% Completed'}
                </Text>
              </View>

              <View style={styles.classProgressBarTrack}>
                <View
                  style={[
                    styles.classProgressBarFill,
                    {
                      width: `${Math.max(percentage > 0 ? 8 : 0, percentage)}%`,
                      backgroundColor:
                        percentage === 100
                          ? '#10B981'
                          : percentage > 0
                          ? '#FFD700'
                          : 'rgba(255,255,255,0.3)',
                    },
                  ]}
                />
              </View>
            </View>
          )}
        </View>

        <View style={styles.classCardReflection} />
      </Animated.View>
    </TouchableOpacity>
  );
});

// ============================================================
// ========== MAIN COMPONENT ==========
// ============================================================
const ClassHome = ({ navigation }) => {
  const { top: topInset, bottom: bottomInset } = useScreenInsets();
  const defaultClasses = [
    { id: '1', name: 'Nursery', gradient: ['#FFE66D', '#FF9F1C'], imageKey: 'nursery', levelId: 'nursery' },
    { id: '2', name: 'LKG', gradient: ['#4ECDC4', '#44A08D'], imageKey: 'lkg', levelId: 'lkg' },
    { id: '3', name: 'UKG', gradient: ['#FF6B6B', '#EE5A24'], imageKey: 'ukg', levelId: 'ukg' },
    { id: '4', name: 'Class 1', gradient: ['#6C48DF', '#8E44AD'], imageKey: 'class1', levelId: 'class1' },
    { id: '5', name: 'Class 2', gradient: ['#3498DB', '#2980B9'], imageKey: 'class2', levelId: 'class2' },
    { id: '6', name: 'Class 3', gradient: ['#F39C12', '#E67E22'], imageKey: 'class3', levelId: 'class3' },
    { id: '7', name: 'Class 4', gradient: ['#2ECC71', '#27AE60'], imageKey: 'class4', levelId: 'class4' },
    { id: '8', name: 'Class 5', gradient: ['#E74C3C', '#C0392B'], imageKey: 'class5', levelId: 'class5' },
  ];

  const [classesList, setClassesList] = useState(defaultClasses);
  const [classProgressMap, setClassProgressMap] = useState({});
  const [learningStats, setLearningStats] = useState({
    totalStars: 0,
    totalXp: 0,
    level: 1,
    streakDays: 1,
    totalTopicsDone: 0,
    totalSubjectsDone: 0,
  });
  const [currentUser, setCurrentUser] = useState(sessionService.getCurrentUser());
  const [refreshing, setRefreshing] = useState(false);

  // Load progress for Class 1 through Class 5
  const loadAllProgress = useCallback(async () => {
    try {
      const map = await classProgressService.getAllClassProgress();
      setClassProgressMap(map);
      const stats = await classProgressService.getUserLearningStats();
      if (stats) {
        setLearningStats(stats);
      }
    } catch (_) {}
  }, []);

  // Compute overall average percentage across Class 1 to 5
  const overallClass1to5Pct = useMemo(() => {
    let sum = 0;
    for (let i = 1; i <= 5; i++) {
      sum += classProgressMap[`class${i}`]?.percentage || 0;
    }
    return Math.round(sum / 5);
  }, [classProgressMap]);

  const loadClasses = useCallback(async () => {
    const backendClasses = await curriculumService.fetchClasses();
    if (Array.isArray(backendClasses) && backendClasses.length > 0) {
      setClassesList(
        backendClasses.map((c, idx) => ({
          id: c.id?.toString() || `${idx + 1}`,
          name: c.class_name,
          levelId: c.class_key || c.level_id,
          gradient: [c.gradient_start || '#4ECDC4', c.gradient_end || '#44A08D'],
          imageKey: c.image_key || c.class_key || 'nursery',
        }))
      );
    }
  }, []);

  // Listen to session changes (login / logout)
  useEffect(() => {
    const unsub = sessionService.subscribe((user) => {
      setCurrentUser(user);
      loadAllProgress();
    });
    return unsub;
  }, [loadAllProgress]);

  // Listen to progress updates
  useEffect(() => {
    const unsub = classProgressService.subscribe(() => {
      loadAllProgress();
    });
    return unsub;
  }, [loadAllProgress]);

  useEffect(() => {
    loadClasses();
    loadAllProgress();
  }, [loadClasses, loadAllProgress]);

  useFocusEffect(
    useCallback(() => {
      loadClasses();
      loadAllProgress();
      if (currentUser?.id && currentUser?.name !== 'Guest Explorer') {
        classProgressService.syncUserProgress(currentUser.id).catch(() => {});
      }
    }, [loadClasses, loadAllProgress, currentUser?.id, currentUser?.name])
  );

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadClasses();
    if (currentUser?.id && currentUser?.name !== 'Guest Explorer') {
      await classProgressService.syncUserProgress(currentUser.id);
    }
    await loadAllProgress();
    setRefreshing(false);
  }, [loadClasses, loadAllProgress, currentUser?.id, currentUser?.name]);

  // ============================================================
  // ========== HANDLE CLASS PRESS ==========
  // ============================================================
  const handleClassPress = (item) => {
    const classNav = {
      '1': 'NurseryHome',
      '2': 'LkgHome',
      '3': 'UkgHome',
      '4': 'Class1Home',
      '5': 'Class2Home',
      '6': 'Class3Home',
      '7': 'Class4Home',
      '8': 'Class5Home',
      'nursery': 'NurseryHome',
      'lkg': 'LkgHome',
      'ukg': 'UkgHome',
      'class1': 'Class1Home',
      'class2': 'Class2Home',
      'class3': 'Class3Home',
      'class4': 'Class4Home',
      'class5': 'Class5Home',
    };

    const normKey = (key) =>
      typeof key === 'string' ? key.toLowerCase().replace(/[\s_-]+/g, '') : `${key}`;

    const targetScreen =
      classNav[normKey(item?.levelId)] ||
      classNav[item?.levelId] ||
      classNav[normKey(item?.name)] ||
      classNav[item?.name] ||
      classNav[item?.id];
    if (targetScreen) {
      navigation.navigate(targetScreen);
    } else {
      const levelId = item?.levelId || 'nursery';
      navigation.navigate('ClassSubjects', { levelId });
    }
  };

  const columnsPerRow = isTablet() ? 4 : isLargeScreen() ? 6 : 4;
  const rows = [];
  for (let i = 0; i < classesList.length; i += columnsPerRow) {
    rows.push(classesList.slice(i, i + columnsPerRow));
  }

  const normClassKey = (item) =>
    String(item?.levelId || item?.name || '').toLowerCase().replace(/[\s_-]+/g, '');

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      removeClippedSubviews={false}
      scrollEventThrottle={16}
      overScrollMode="never"
      contentContainerStyle={[
        styles.contentContainer,
        { paddingTop: topInset + 10, paddingBottom: Math.max(bottomInset + 20, 24) },
      ]}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={handleRefresh}
          tintColor="#FFD700"
          colors={['#4ECDC4', '#FF6B6B']}
        />
      }
    >
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />
      {/* Header bar */}
      <View style={styles.topNavRow}>
        {navigation?.canGoBack?.() && (
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backBtn}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <MaterialIcons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        )}
        <Text style={styles.headerTitle}>All Classes</Text>
      </View>

      {/* Logged-in Student ID & Class 1-5 Learning Progress Banner */}
      {currentUser?.id && currentUser?.name !== 'Guest Explorer' && (
        <View style={styles.studentBannerCard}>
          <LinearGradient
            colors={['rgba(108, 72, 223, 0.95)', 'rgba(142, 68, 173, 0.95)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.studentBannerGradient}
          >
            <View style={styles.studentBannerTop}>
              <View style={styles.studentBannerLeft}>
                <View style={styles.studentAvatarBox}>
                  <Text style={styles.studentAvatarText}>{currentUser.avatar || '🐼'}</Text>
                </View>
                <View style={styles.studentTextCol}>
                  <Text style={styles.studentIdLabel}>
                    Student ID: {currentUser.phone || currentUser.email || currentUser.id}
                  </Text>
                  <Text style={styles.studentNameText} numberOfLines={1}>
                    {currentUser.name} ✨
                  </Text>
                  <Text style={styles.studentSubtitle}>
                    Class 1–5 Mastery • Level {learningStats.level || 1}
                  </Text>
                </View>
              </View>
              <View style={styles.studentBannerRight}>
                <View style={styles.studentScoreCircle}>
                  <Text style={styles.studentScoreNumber}>{overallClass1to5Pct}%</Text>
                  <Text style={styles.studentScoreLabel}>Total</Text>
                </View>
              </View>
            </View>

            {/* Educational Gamification Stats Bar */}
            <View style={styles.studentStatsRow}>
              <View style={styles.studentStatChip}>
                <Text style={styles.studentStatChipText}>⭐ {learningStats.totalStars || 0} Stars</Text>
              </View>
              <View style={styles.studentStatChip}>
                <Text style={styles.studentStatChipText}>⚡ {learningStats.totalXp || 0} XP</Text>
              </View>
              <View style={styles.studentStatChip}>
                <Text style={styles.studentStatChipText}>🔥 {learningStats.streakDays || 1}d Streak</Text>
              </View>
              <View style={styles.studentStatChip}>
                <Text style={styles.studentStatChipText}>🏆 {learningStats.totalTopicsDone || 0} Topics</Text>
              </View>
            </View>
          </LinearGradient>
        </View>
      )}

      {/* Classes Grid */}
      {rows.map((row, rowIndex) => (
        <View key={rowIndex} style={styles.classesRow}>
          {row.map((item, idx) => {
            const cKey = normClassKey(item);
            return (
              <ClassCard
                key={item.id}
                name={item.name}
                gradient={item.gradient}
                index={rowIndex * columnsPerRow + idx}
                imageSource={CLASS_IMAGES[item.imageKey] || CLASS_IMAGES.nursery}
                levelId={item.levelId || item.imageKey}
                progress={classProgressMap[cKey]}
                onPress={() => handleClassPress(item)}
              />
            );
          })}
        </View>
      ))}
    </ScrollView>
  );
};

// ============================================================
// ========== STYLES ==========
// ============================================================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  contentContainer: {
    paddingVertical: spacing(4),
  },
  topNavRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    textShadowColor: 'rgba(0,0,0,0.4)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  studentBannerCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
  },
  studentBannerGradient: {
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  studentBannerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  studentStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.2)',
  },
  studentStatChip: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  studentStatChipText: {
    fontSize: fontSize(10),
    fontWeight: '800',
    color: '#FFFFFF',
  },
  studentBannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  studentAvatarBox: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  studentAvatarText: {
    fontSize: 22,
  },
  studentTextCol: {
    flex: 1,
  },
  studentIdLabel: {
    fontSize: fontSize(10),
    color: '#E0E7FF',
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  studentNameText: {
    fontSize: fontSize(15),
    fontWeight: '800',
    color: '#FFFFFF',
  },
  studentSubtitle: {
    fontSize: fontSize(11),
    color: '#FDE68A',
    fontWeight: '700',
    marginTop: 1,
  },
  studentBannerRight: {
    marginLeft: 10,
  },
  studentScoreCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderWidth: 2,
    borderColor: '#FFD700',
    justifyContent: 'center',
    alignItems: 'center',
  },
  studentScoreNumber: {
    fontSize: fontSize(13),
    fontWeight: '900',
    color: '#FFFFFF',
  },
  studentScoreLabel: {
    fontSize: fontSize(8),
    fontWeight: '700',
    color: '#FEF08A',
    textTransform: 'uppercase',
  },
  classesRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: spacing(isTablet() ? 6 : 3),
    paddingHorizontal: spacing(2),
  },
  classCardWrapper: {
    marginHorizontal: spacing(isTablet() ? 4 : 3),
    alignItems: 'center',
    overflow: 'visible',
  },
  classCard: {
    width: '100%',
    aspectRatio: isTablet() ? 0.74 : 0.72,
    borderRadius: borderRadius(20),
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingTop: spacing(isTablet() ? 6 : 3),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.3)',
    position: 'relative',
    overflow: 'hidden',
  },
  classCardGlass: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: borderRadius(20),
    overflow: 'hidden',
  },
  classCardGlassShine: {
    position: 'absolute',
    top: -responsiveHeight(5),
    left: -responsiveWidth(10),
    right: -responsiveWidth(10),
    height: responsiveHeight(8),
    backgroundColor: 'rgba(255,255,255,0.2)',
    transform: [{ rotate: '25deg' }],
    borderRadius: borderRadius(10),
  },
  classCardReflection: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '25%',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderBottomLeftRadius: borderRadius(20),
    borderBottomRightRadius: borderRadius(20),
  },
  classImageContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    zIndex: 3,
    marginTop: spacing(1.5),
  },
  classImage: {
    width: '100%',
    height: '100%',
    borderRadius: borderRadius(12),
  },
  classImageShadow: {
    position: 'absolute',
    bottom: -responsiveHeight(1),
    left: '10%',
    width: '80%',
    height: responsiveHeight(1.5),
    backgroundColor: 'rgba(0,0,0,0.15)',
    borderRadius: 20,
    zIndex: 1,
  },
  classInfoContainer: {
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
    paddingHorizontal: 4,
    paddingTop: 3,
    paddingBottom: spacing(2),
  },
  classCardName: {
    fontSize: fontSize(12),
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
    zIndex: 2,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  classProgressContainer: {
    width: '100%',
    alignItems: 'center',
    marginTop: 2,
  },
  classProgressPill: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    paddingHorizontal: 5,
    paddingVertical: 1.5,
    borderRadius: 8,
    alignSelf: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
  },
  classProgressPillDone: {
    backgroundColor: '#DCFCE7',
  },
  classProgressText: {
    color: '#B45309',
    fontSize: fontSize(8.5),
    fontWeight: '800',
  },
  classProgressTextDone: {
    color: '#059669',
  },
  classProgressBarTrack: {
    width: '78%',
    height: 3.5,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    borderRadius: 2,
    marginTop: 3,
    overflow: 'hidden',
  },
  classProgressBarFill: {
    height: '100%',
    borderRadius: 2,
  },
});

export default ClassHome;
