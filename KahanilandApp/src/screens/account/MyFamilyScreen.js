import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
  TouchableOpacity,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import { useScreenInsets } from '../../hooks/useScreenInsets';
import {
  AnimatedPressable,
  AnimatedProgressBar,
  FadeSlideIn,
} from '../../components/AnimatedUI';

const MyFamilyScreen = ({ navigation }) => {
  const { top: topInset, statusBarHeight, bottom: bottomInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const familyName = 'Mintu Family';
  const childrenCount = 2;
  const familyScore = 88;

  const members = [
    {
      id: 'father',
      name: 'Father',
      role: 'Motivator',
      relation: 'Father',
      age: 38,
      class: 'Parent',
      progress: 85,
      favorite: 'Art',
      status: 'Super Mentor',
      emoji: '👨',
    },
    {
      id: 'mother',
      name: 'Mother',
      role: 'Learning Support',
      relation: 'Mother',
      age: 35,
      class: 'Parent',
      progress: 92,
      favorite: 'English',
      status: 'Reading Guide',
      emoji: '👩',
    },
    {
      id: 'daughter',
      name: 'Emma',
      role: 'Class 2',
      relation: 'Daughter',
      age: 7,
      class: 'Class 2',
      progress: 92,
      favorite: 'English',
      status: 'Reading Star',
      emoji: '👧',
    },
    {
      id: 'son',
      name: 'Noah',
      role: 'Nursery',
      relation: 'Son',
      age: 4,
      class: 'Nursery',
      progress: 85,
      favorite: 'Art',
      status: 'Curious Explorer',
      emoji: '👦',
    },
  ];

  return (
    <View style={styles.safeArea}>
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
            {navigation?.canGoBack() && (
              <AnimatedPressable
                onPress={() => navigation.goBack()}
                style={styles.backButton}
                scaleTo={0.9}
                activeOpacity={0.7}
              >
                <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
              </AnimatedPressable>
            )}
            <View style={styles.headerTextContainer}>
              <Text style={styles.headerTitle}>👨‍👩‍👦 My Family</Text>
              <Text style={styles.headerSubtitle}>Learning together, growing together.</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Scrollable Content */}
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max(bottomInset + 20, 32) }]}
          style={styles.scrollView}
        >
          {/* Family Profile Card */}
          <FadeSlideIn offsetY={14} duration={300}>
          <View style={styles.profileCard}>
            <View style={styles.profileRow}>
              <View style={styles.profileInfo}>
                <Text style={styles.familyName}>{familyName}</Text>
                <Text style={styles.familyDetail}>Children: {childrenCount} Active Learners</Text>
                <Text style={styles.familyDetail}>Monthly Learning Score</Text>
              </View>
              <View style={styles.familyProgress}>
                <Text style={styles.familyProgressLabel}>Family Progress</Text>
                <Text style={styles.familyProgressValue}>{familyScore}%</Text>
                <AnimatedProgressBar
                  progress={familyScore}
                  trackStyle={styles.progressBar}
                  fillStyle={styles.progressFill}
                  color="#6C48DF"
                />
              </View>
            </View>
          </View>
          </FadeSlideIn>

          {/* Family Members */}
          <View style={styles.sectionWrapper}>
            <Text style={styles.sectionTitle}>👨‍👩‍👧‍👦 Family Members</Text>
            {members.map((member, index) => (
              <FadeSlideIn key={member.id} delay={index * 55} offsetY={12}>
              <View style={styles.memberCard}>
                <View style={styles.memberHeader}>
                  <Text style={styles.memberEmoji}>{member.emoji}</Text>
                  <View style={styles.memberHeaderInfo}>
                    <Text style={styles.memberName}>{member.name}</Text>
                    <Text style={styles.memberRole}>{member.role} • {member.relation}</Text>
                  </View>
                  <View style={styles.memberStatusBadge}>
                    <Text style={styles.memberStatusLabel}>{member.status}</Text>
                  </View>
                </View>
                <View style={styles.memberDetails}>
                  <Text style={styles.memberDetail}>Current Class: <Text style={styles.boldText}>{member.class}</Text></Text>
                  <Text style={styles.memberDetail}>Learning Progress: <Text style={styles.boldText}>{member.progress}%</Text></Text>
                  <Text style={styles.memberDetail}>Favorite Subject: <Text style={styles.boldText}>{member.favorite}</Text></Text>
                </View>
              </View>
              </FadeSlideIn>
            ))}
          </View>

          {/* Photo Memories */}
          <View style={styles.sectionWrapper}>
            <Text style={styles.sectionTitle}>📸 Photo Memories</Text>
            <View style={styles.photoCard}>
              <Text style={styles.photoPlaceholder}>📷 Add your family learning memories</Text>
            </View>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.poweredBy}>Powered by KahaniLand</Text>
          </View>
        </ScrollView>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#6C48DF',
  },
  container: {
    flex: 1,
    backgroundColor: '#ECE4FF',
  },
  header: {
    paddingTop: 12,
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 5,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginRight: 12,
    padding: 6,
  },
  headerTextContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#E0D0F0',
    marginTop: 2,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 14,
    paddingBottom: 30,
  },
  profileCard: {
    marginHorizontal: 16,
    marginBottom: 14,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
  profileRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  profileInfo: {
    flex: 1,
  },
  familyName: {
    fontSize: 19,
    fontWeight: '700',
    color: '#2D1B4E',
  },
  familyDetail: {
    fontSize: 13,
    color: '#716681',
    marginTop: 3,
  },
  familyProgress: {
    alignItems: 'center',
    marginLeft: 12,
  },
  familyProgressLabel: {
    fontSize: 11,
    color: '#A993C4',
  },
  familyProgressValue: {
    fontSize: 22,
    fontWeight: '800',
    color: '#6C48DF',
  },
  progressBar: {
    width: 80,
    height: 6,
    backgroundColor: '#E8D5F5',
    borderRadius: 3,
    marginTop: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: 6,
    borderRadius: 3,
    backgroundColor: '#6C48DF',
  },
  sectionWrapper: {
    paddingHorizontal: 16,
    marginTop: 10,
    marginBottom: 4,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#2D1B4E',
    marginBottom: 10,
  },
  memberCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
  },
  memberHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  memberEmoji: {
    fontSize: 28,
    marginRight: 10,
  },
  memberHeaderInfo: {
    flex: 1,
  },
  memberName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2D1B4E',
  },
  memberRole: {
    fontSize: 12,
    color: '#8E44AD',
    marginTop: 1,
  },
  memberStatusBadge: {
    backgroundColor: '#EDE7F6',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  memberStatusLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#6C48DF',
  },
  memberDetails: {
    borderTopWidth: 0.5,
    borderTopColor: '#F0E6F6',
    paddingTop: 8,
  },
  memberDetail: {
    fontSize: 12,
    color: '#554A66',
    marginTop: 2,
  },
  boldText: {
    fontWeight: '600',
    color: '#2D1B4E',
  },
  photoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderStyle: 'dashed',
    borderWidth: 1.5,
    borderColor: '#C4B5D6',
  },
  photoPlaceholder: {
    fontSize: 14,
    color: '#8A7B9B',
  },
  footer: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 10,
  },
  poweredBy: {
    fontSize: 12,
    color: '#A993C4',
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

export default MyFamilyScreen;