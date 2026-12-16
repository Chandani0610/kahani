import React, { useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Animated,
  useWindowDimensions,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import { useScreenInsets } from '../../hooks/useScreenInsets';

const parentIcon = require('../../assets/menulisticon/parent.png');

const ParentZoneScreen = ({ navigation }) => {
  const { top: topInset, statusBarHeight, bottom: bottomInset, isTablet, width, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();

  const childName = 'Mintu';
  const childClass = 'UKG';
  const overallProgress = 92;

  const skills = [
    { name: 'Reading', progress: 60, color: '#4D96FF' },
    { name: 'Writing', progress: 50, color: '#6BCB77' },
    { name: 'Mathematics', progress: 40, color: '#FFD93D' },
    { name: 'Creativity', progress: 30, color: '#FF6B6B' },
    { name: 'Communication', progress: 20, color: '#6C48DF' },
  ];

  const weeklyData = [
    { day: 'Mon', value: 0 },
    { day: 'Tue', value: 10 },
    { day: 'Wed', value: 20 },
    { day: 'Thu', value: 30 },
    { day: 'Fri', value: 40 },
  ];

  const achievements = [
    { name: 'Gold Star', emoji: '🌟' },
    { name: 'Reading Champion', emoji: '📚' },
    { name: 'Creative Artist', emoji: '🎨' },
    { name: 'Story Lover', emoji: '📖' },
  ];

  // Single Featured Progress Report Card Component
  const ProgressReportCard = () => {
    const scale = useRef(new Animated.Value(1)).current;
    const translateY = useRef(new Animated.Value(0)).current;

    const handlePressIn = () => {
      Animated.parallel([
        Animated.spring(scale, { toValue: 0.97, useNativeDriver: true, speed: 50 }),
        Animated.spring(translateY, { toValue: -2, useNativeDriver: true, speed: 50 }),
      ]).start();
    };

    const handlePressOut = () => {
      Animated.parallel([
        Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 50 }),
        Animated.spring(translateY, { toValue: 0, useNativeDriver: true, speed: 50 }),
      ]).start();
    };

    return (
      <Animated.View
        style={[
          styles.progressCardWrapper,
          { transform: [{ scale }, { translateY }] },
        ]}
      >
        <TouchableOpacity
          activeOpacity={0.92}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          onPress={() => navigation?.navigate('ProgressReport')}
          style={styles.progressCardTouch}
        >
          <LinearGradient
            colors={['#5B34DA', '#6C48DF', '#8E44AD']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.progressCardGradient}
          >
            {/* Top row */}
            <View style={styles.progressCardTopRow}>
              <View style={styles.progressIconBox}>
                <Ionicons name="bar-chart" size={isTablet ? 30 : 26} color="#FFFFFF" />
              </View>
              <View style={styles.progressBadge}>
                <Text style={styles.progressBadgeText}>DETAILED REPORT ✨</Text>
              </View>
            </View>

            {/* Middle info */}
            <View style={styles.progressCardBody}>
              <Text style={[styles.progressCardTitle, { fontSize: isTablet ? 20 : 17.5 }]}>
                Child Progress Report
              </Text>
              <Text style={[styles.progressCardSubtitle, { fontSize: isTablet ? 14 : 12.5 }]}>
                Track {childName}'s subject-wise mastery, daily attendance, mood & milestones.
              </Text>
            </View>

            {/* Bottom quick stats & Action CTA */}
            <View style={styles.progressCardFooter}>
              <View style={styles.progressPillsRow}>
                <View style={styles.progressPill}>
                  <Text style={styles.progressPillText}>📚 All Subjects</Text>
                </View>
                <View style={styles.progressPill}>
                  <Text style={styles.progressPillText}>🎯 {overallProgress}% Score</Text>
                </View>
                <View style={styles.progressPill}>
                  <Text style={styles.progressPillText}>⭐ Stars</Text>
                </View>
              </View>

              <View style={styles.progressActionBtn}>
                <Text style={styles.progressActionText}>View</Text>
                <Ionicons name="arrow-forward" size={15} color="#5B34DA" />
              </View>
            </View>
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  // Increased image size, max 110
  const imageSize = Math.min(width * 0.25, 110);

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right']}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={true} />
      <View style={styles.container}>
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
        <LinearGradient
          colors={['#6C48DF', '#8E44AD']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.header, { minHeight: headerMinHeight, paddingTop: headerPaddingTop, paddingBottom: headerPaddingBottom,}]}
        >
          <View style={styles.headerRow}>
            {navigation?.canGoBack?.() && (
              <TouchableOpacity
                onPress={() => navigation.goBack()}
                style={styles.backButton}
                hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                accessible={true}
                accessibilityLabel="Go back"
              >
                <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
              </TouchableOpacity>
            )}
            <View style={styles.headerLeft}>
              <Text style={[styles.headerTitle, { fontSize: isTablet ? 26 : 21 }]}>
                Parent Zone
              </Text>
              <Text style={[styles.headerSubtitle, { fontSize: isTablet ? 15 : 12.5 }]}>
                Stay connected with your child's learning journey.
              </Text>
            </View>
            <View style={styles.headerRight}>
              <Image
                source={parentIcon}
                style={[
                  styles.headerImage,
                  {
                    width: isTablet ? 144 : 110,
                    height: isTablet ? 96 : 73,
                  },
                ]}
                resizeMode="contain"
              />
            </View>
          </View>
        </LinearGradient>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(bottomInset + 20, 30) },
          ]}
          style={styles.scrollView}
        >
          {/* Child Profile Card */}
          <TouchableOpacity
            style={styles.childCard}
            activeOpacity={0.88}
            onPress={() => navigation?.navigate('ProgressReport')}
          >
            <View style={styles.childRow}>
              <View style={styles.childInfo}>
                <Text style={styles.childName}>{childName}</Text>
                <Text style={styles.childDetail}>Class: {childClass}</Text>
              </View>
              <View style={styles.childProgress}>
                <Text style={styles.childProgressLabel}>Overall Progress</Text>
                <Text style={styles.childProgressValue}>{overallProgress}%</Text>
                <View style={styles.childProgressBar}>
                  <View style={[styles.childProgressFill, { width: `${overallProgress}%` }]} />
                </View>
              </View>
            </View>
          </TouchableOpacity>

          {/* Single Featured Progress Report Card */}
          <ProgressReportCard />

          {/* Performance Analytics */}
          <View style={styles.sectionWrapper}>
            <Text style={[styles.sectionTitle, { fontSize: isTablet ? 22 : 18 }]}>
              📊 Child Performance Analytics
            </Text>
            <View style={styles.analyticsCard}>
              {skills.map((skill) => (
                <View key={skill.name} style={styles.skillRow}>
                  <Text style={[styles.skillName, { fontSize: isTablet ? 16 : 13 }]}>
                    {skill.name}
                  </Text>
                  <View style={styles.skillBarContainer}>
                    <View
                      style={[
                        styles.skillBar,
                        { width: `${skill.progress}%`, backgroundColor: skill.color },
                      ]}
                    />
                  </View>
                  <Text style={[styles.skillPercent, { fontSize: isTablet ? 16 : 13 }]}>
                    {skill.progress}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* Weekly Activity */}
          <View style={styles.sectionWrapper}>
            <Text style={[styles.sectionTitle, { fontSize: isTablet ? 22 : 18 }]}>
              📈 Weekly Learning Activity
            </Text>
            <View style={styles.weeklyCard}>
              {weeklyData.map((item) => (
                <View key={item.day} style={styles.weeklyRow}>
                  <Text style={[styles.weeklyDay, { fontSize: isTablet ? 16 : 12 }]}>
                    {item.day}
                  </Text>
                  <View style={styles.weeklyBarContainer}>
                    <View
                      style={[
                        styles.weeklyBar,
                        { width: `${item.value}%`, backgroundColor: '#4D96FF' },
                      ]}
                    />
                  </View>
                  <Text style={[styles.weeklyValue, { fontSize: isTablet ? 16 : 12 }]}>
                    {item.value}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* Achievements */}
          <View style={styles.sectionWrapper}>
            <Text style={[styles.sectionTitle, { fontSize: isTablet ? 22 : 18 }]}>
              🏆 Achievements
            </Text>
            <View style={styles.achievementGrid}>
              {achievements.map((item) => (
                <View key={item.name} style={styles.achievementCard}>
                  <Text style={[styles.achievementEmoji, { fontSize: isTablet ? 38 : 30 }]}>
                    {item.emoji}
                  </Text>
                  <Text style={[styles.achievementName, { fontSize: isTablet ? 16 : 13 }]}>
                    {item.name}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={[styles.poweredBy, { fontSize: isTablet ? 14 : 12 }]}>
              Powered by TechnoVani Pvt. Ltd.
            </Text>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

// ----- Updated Styles -----
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#ECE4FF',
  },
  container: {
    flex: 1,
    backgroundColor: '#ECE4FF',
  },
  header: {
    paddingTop: 6,
    paddingBottom: 10,
    paddingHorizontal: 16,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    shadowColor: '#6C48DF',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 8,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    marginRight: 10,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.35)',
  },
  headerLeft: {
    flex: 1,
    marginRight: 8,
  },
  headerTitle: {
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  headerSubtitle: {
    color: '#E0D0F0',
    letterSpacing: 0.2,
    lineHeight: 17,
  },
  headerRight: {
    marginLeft: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerImage: {
    // Sized responsively in JSX maintaining natural 3:2 aspect ratio
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 14,
    paddingBottom: 30,
    maxWidth: 680,
    width: '100%',
    alignSelf: 'center',
  },
  childCard: {
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 6,
    borderWidth: 0.5,
    borderColor: 'rgba(0,0,0,0.03)',
  },
  childRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  childInfo: {
    flex: 1,
  },
  childName: {
    fontSize: 22,
    fontWeight: '700',
    color: '#2D1B4E',
  },
  childDetail: {
    fontSize: 14,
    color: '#716681',
    marginTop: 2,
  },
  childProgress: {
    alignItems: 'center',
    marginLeft: 12,
  },
  childProgressLabel: {
    fontSize: 11,
    color: '#A993C4',
    letterSpacing: 0.5,
  },
  childProgressValue: {
    fontSize: 24,
    fontWeight: '800',
    color: '#6C48DF',
  },
  childProgressBar: {
    width: 90,
    height: 8,
    backgroundColor: '#E8D5F5',
    borderRadius: 4,
    marginTop: 4,
    overflow: 'hidden',
  },
  childProgressFill: {
    height: 8,
    borderRadius: 4,
    backgroundColor: '#6C48DF',
  },
  // Single Progress Report Feature Card
  progressCardWrapper: {
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 14,
    borderRadius: 22,
    shadowColor: '#5B34DA',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 10,
    elevation: 6,
  },
  progressCardTouch: {
    borderRadius: 22,
    overflow: 'hidden',
  },
  progressCardGradient: {
    padding: 18,
    borderRadius: 22,
  },
  progressCardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  progressIconBox: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.2,
    borderColor: 'rgba(255, 255, 255, 0.35)',
  },
  progressBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.35)',
  },
  progressBadgeText: {
    color: '#FFFFFF',
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  progressCardBody: {
    marginBottom: 14,
  },
  progressCardTitle: {
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  progressCardSubtitle: {
    color: '#E0E7FF',
    marginTop: 4,
    lineHeight: 18,
    fontWeight: '500',
  },
  progressCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.2)',
  },
  progressPillsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  progressPill: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 9,
    paddingVertical: 3.5,
    borderRadius: 10,
  },
  progressPillText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  progressActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 14,
    gap: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    elevation: 2,
  },
  progressActionText: {
    color: '#5B34DA',
    fontSize: 12.5,
    fontWeight: '800',
  },
  sectionWrapper: {
    paddingHorizontal: 16,
    marginTop: 12,
    marginBottom: 6,
  },
  sectionTitle: {
    fontWeight: '700',
    color: '#2D1B4E',
    marginBottom: 12,
    letterSpacing: 0.3,
  },
  analyticsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.10,
    shadowRadius: 6,
    elevation: 4,
    borderWidth: 0.5,
    borderColor: 'rgba(0,0,0,0.03)',
  },
  skillRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  skillName: {
    width: 90,
    fontWeight: '600',
    color: '#2D1B4E',
  },
  skillBarContainer: {
    flex: 1,
    height: 8,
    backgroundColor: '#E8D5F5',
    borderRadius: 4,
    marginHorizontal: 10,
    overflow: 'hidden',
  },
  skillBar: {
    height: 8,
    borderRadius: 4,
  },
  skillPercent: {
    fontWeight: '600',
    color: '#2D1B4E',
    width: 35,
    textAlign: 'right',
  },
  weeklyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.10,
    shadowRadius: 6,
    elevation: 4,
    borderWidth: 0.5,
    borderColor: 'rgba(0,0,0,0.03)',
  },
  weeklyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  weeklyDay: {
    width: 45,
    fontWeight: '600',
    color: '#2D1B4E',
  },
  weeklyBarContainer: {
    flex: 1,
    height: 8,
    backgroundColor: '#E8D5F5',
    borderRadius: 4,
    marginHorizontal: 10,
    overflow: 'hidden',
  },
  weeklyBar: {
    height: 8,
    borderRadius: 4,
  },
  weeklyValue: {
    fontWeight: '600',
    color: '#2D1B4E',
    width: 35,
    textAlign: 'right',
  },
  achievementGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  achievementCard: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.10,
    shadowRadius: 5,
    elevation: 4,
    borderWidth: 0.5,
    borderColor: 'rgba(0,0,0,0.04)',
  },
  
  achievementEmoji: {
    marginRight: 10,
  },
  achievementName: {
    fontWeight: '600', 
    color: '#2D1B4E',
    flex: 1,
  },
  footer: {
    padding: 16,
    alignItems: 'center',
  },
  poweredBy: {
    color: '#A993C4',
    fontStyle: 'italic',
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

export default ParentZoneScreen;  
