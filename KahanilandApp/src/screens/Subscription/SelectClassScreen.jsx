// KahanilandApp/src/screens/Subscription/SelectClassScreen.jsx
import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Image,
  FlatList,
  Platform,
  useWindowDimensions,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import { useScreenInsets } from '../../hooks/useScreenInsets';
import { useSubscription } from '../../context/SubscriptionContext';
import { useAuth } from '../../context/AuthContext';
import { AnimatedPressable, FadeSlideIn } from '../../components/AnimatedUI';

const CLASSES = [
  {
    id: 1,
    name: 'Nursery',
    category: 'early',
    ageGroup: 'Ages 2 - 4',
    gradient: ['#FF9F43', '#FF5252'],
    color: '#FF6B6B',
    accentBg: '#FFF3EE',
    emoji: '🦁',
    highlights: ['Alphabet & Phonics', 'Rhymes & Songs', 'Shape Tracing'],
    description: 'Letters, numbers, colors, joyful rhymes & interactive shape drawing.',
    image: require('../../assets/images/nursery.png'),
    route: 'NurseryHome',
  },
  {
    id: 2,
    name: 'LKG',
    category: 'early',
    ageGroup: 'Ages 3 - 5',
    gradient: ['#00C9A7', '#1D976C'],
    color: '#10B981',
    accentBg: '#ECFDF5',
    emoji: '🦕',
    highlights: ['Phonics & Words', 'Counting & Math', 'Picture Stories'],
    description: 'Word sounds, playful early math, animated moral stories & tracing.',
    image: require('../../assets/images/LKG.png'),
    route: 'LkgHome',
  },
  {
    id: 3,
    name: 'UKG',
    category: 'early',
    ageGroup: 'Ages 4 - 6',
    gradient: ['#FF6584', '#F35588'],
    color: '#EC4899',
    accentBg: '#FDF2F8',
    emoji: '🐘',
    highlights: ['Advanced Tracing', 'Sentence Building', 'Math Puzzles'],
    description: 'Complete word writing, reading fluency, fun additions & bedtime tales.',
    image: require('../../assets/images/UKG.png'),
    route: 'UkgHome',
  },
  {
    id: 4,
    name: 'Class 1',
    category: 'primary',
    ageGroup: 'Ages 5 - 7',
    gradient: ['#6C48DF', '#4834D4'],
    color: '#6366F1',
    accentBg: '#EEF2FF',
    emoji: '👧',
    highlights: ['English & Hindi', 'Maths & Science', 'Computer & Arts'],
    description: 'Complete 8 core school subjects with video lectures and interactive practice.',
    image: require('../../assets/images/classes/class1.png'),
    route: 'Class1Home',
  },
  {
    id: 5,
    name: 'Class 2',
    category: 'primary',
    ageGroup: 'Ages 6 - 8',
    gradient: ['#0984E3', '#00CEC9'],
    color: '#0284C7',
    accentBg: '#F0F9FF',
    emoji: '🌍',
    highlights: ['Story Comprehension', 'Multiplication', 'Social Studies'],
    description: 'Curriculum-aligned chapters, quizzes, moral stories and subject tests.',
    image: require('../../assets/images/classes/class2.png'),
    route: 'Class2Home',
  },
  {
    id: 6,
    name: 'Class 3',
    category: 'primary',
    ageGroup: 'Ages 7 - 9',
    gradient: ['#F39C12', '#E67E22'],
    color: '#D97706',
    accentBg: '#FFFBEB',
    emoji: '🧪',
    highlights: ['Science Experiments', 'Grammar Rules', 'Logical Reasoning'],
    description: 'Concept building through animated guides, memory flashcards and tests.',
    image: require('../../assets/images/classes/class3.png'),
    route: 'Class3Home',
  },
  {
    id: 7,
    name: 'Class 4',
    category: 'primary',
    ageGroup: 'Ages 8 - 10',
    gradient: ['#10B981', '#059669'],
    color: '#059669',
    accentBg: '#ECFDF5',
    emoji: '📚',
    highlights: ['Detailed Chapters', 'Mental Math', 'EVS & Environment'],
    description: 'In-depth practice across CBSE/ICSE fundamentals with instant reports.',
    image: require('../../assets/images/classes/class4.png'),
    route: 'Class4Home',
  },
  {
    id: 8,
    name: 'Class 5',
    category: 'primary',
    ageGroup: 'Ages 9 - 11',
    gradient: ['#EF4444', '#DC2626'],
    color: '#DC2626',
    accentBg: '#FEF2F2',
    emoji: '🎓',
    highlights: ['Middle School Prep', 'Science & Logic', 'Speed Math'],
    description: 'Advanced learning modules designed to build top confidence for middle school.',
    image: require('../../assets/images/classes/class5.png'),
    route: 'Class5Home',
  },
];

const CATEGORY_TABS = [
  { key: 'all', label: 'All Classes', icon: 'sparkles' },
  { key: 'early', label: 'Early Years (Nursery - UKG)', icon: 'balloon' },
  { key: 'primary', label: 'Primary (Class 1 - 5)', icon: 'school' },
];

export default function SelectClassScreen({ navigation }) {
  const { width } = useWindowDimensions();
  const { top: topInset, bottom: bottomInset, statusBarHeight, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const { hasActiveClass, activeClassIds } = useSubscription();
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState('all');

  // Screen breakpoints
  const isSmallPhone = width < 360;
  const isTablet = width >= 768;
  const isLargeTablet = width >= 1024;

  // Responsive columns
  const columns = isLargeTablet ? 3 : width >= 640 ? 2 : 1;
  const horizontalPadding = isTablet ? 24 : isSmallPhone ? 12 : 16;
  const cardGap = isTablet ? 16 : 14;
  const maxContentWidth = 1120;
  const availableContentWidth = Math.min(width, maxContentWidth) - horizontalPadding * 2;
  const cardWidth = columns > 1
    ? Math.floor((availableContentWidth - (columns - 1) * cardGap) / columns)
    : '100%';

  const topSafeArea = Math.max(statusBarHeight || 0, Platform.OS === 'android' ? (StatusBar.currentHeight || 24) : 44);

  const filteredClasses = useMemo(() => {
    if (activeTab === 'all') return CLASSES;
    return CLASSES.filter((c) => c.category === activeTab);
  }, [activeTab]);

  const handleSelectClass = (item) => {
    navigation.navigate('SelectPlan', {
      classId: item.id,
      className: item.name,
      classColor: item.color,
      ageGroup: item.ageGroup,
      isSubscribed: hasActiveClass(item.id),
      classRoute: item.route,
    });
  };

  const renderClassCard = ({ item, index }) => {
    const isSubscribed = hasActiveClass(item.id);

    return (
      <FadeSlideIn
        delay={Math.min(index, 6) * 45}
        offsetY={14}
        style={[
          styles.cardWrapper,
          {
            width: cardWidth,
            marginBottom: cardGap,
          },
        ]}
      >
        <AnimatedPressable
          activeOpacity={0.9}
          scaleTo={0.96}
          style={styles.card}
          onPress={() => handleSelectClass(item)}
        >
          {/* Card Hero Banner */}
          <LinearGradient
            colors={item.gradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[
              styles.cardTopBanner,
              isSmallPhone && { padding: 10 },
            ]}
          >
            <View style={styles.bannerRow}>
              {/* Emoji Badge */}
              <View style={[styles.emojiCircle, isSmallPhone && { width: 34, height: 34 }]}>
                <Text style={[styles.emojiText, isSmallPhone && { fontSize: 18 }]}>
                  {item.emoji}
                </Text>
              </View>

              {/* Title & Age */}
              <View style={styles.bannerTitleCol}>
                <Text
                  style={[
                    styles.cardClassName,
                    isSmallPhone && { fontSize: 16 },
                    isTablet && { fontSize: 20 },
                  ]}
                >
                  {item.name}
                </Text>
                <View style={styles.ageBadge}>
                  <Icon name="time-outline" size={11} color="rgba(255,255,255,0.9)" />
                  <Text style={[styles.ageBadgeText, isSmallPhone && { fontSize: 10 }]}>
                    {item.ageGroup}
                  </Text>
                </View>
              </View>

              {/* Status or Plans Badge */}
              {isSubscribed ? (
                <View style={styles.activePill}>
                  <Icon name="checkmark-circle" size={13} color="#FFFFFF" />
                  <Text style={styles.activePillText}>UNLOCKED</Text>
                </View>
              ) : (
                <View style={styles.plansCountPill}>
                  <Text style={styles.plansCountText}>4 Plans</Text>
                </View>
              )}
            </View>
          </LinearGradient>

          {/* Card Body */}
          <View style={[styles.cardBody, isSmallPhone && { padding: 12 }]}>
            {/* Top row with Class Mascot Thumb & Description */}
            <View style={styles.thumbAndDescRow}>
              <View style={[styles.mascotThumbWrapper, { backgroundColor: item.accentBg }]}>
                <Image
                  source={item.image}
                  style={[
                    styles.mascotThumb,
                    isSmallPhone && { width: 44, height: 44 },
                    isTablet && { width: 56, height: 56 },
                  ]}
                  resizeMode="contain"
                />
              </View>
              <Text
                style={[
                  styles.cardDescription,
                  isSmallPhone && { fontSize: 12, lineHeight: 16 },
                  isTablet && { fontSize: 13.5, lineHeight: 19 },
                ]}
                numberOfLines={2}
              >
                {item.description}
              </Text>
            </View>

            {/* Key Curriculum Highlights Tag Pills */}
            <View style={styles.highlightsContainer}>
              {item.highlights.map((h, idx) => (
                <View key={idx} style={[styles.highlightPill, { backgroundColor: item.accentBg }]}>
                  <Icon name="sparkles" size={10} color={item.color} />
                  <Text style={[styles.highlightText, { color: item.color }]}>{h}</Text>
                </View>
              ))}
            </View>

            {/* Card Action Row */}
            <View style={styles.cardFooterDivider} />
            <View style={styles.cardActionArea}>
              {isSubscribed ? (
                <View style={[styles.dualBtnRow, isSmallPhone && { flexDirection: 'column' }]}>
                  <TouchableOpacity
                    style={[styles.openClassBtn, { backgroundColor: item.color }]}
                    onPress={() => navigation.navigate(item.route)}
                    activeOpacity={0.85}
                  >
                    <Icon name="play-circle" size={16} color="#FFF" />
                    <Text style={styles.openClassBtnText}>Launch Lessons</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.managePlanBtn, { borderColor: item.color }]}
                    onPress={() => handleSelectClass(item)}
                    activeOpacity={0.85}
                  >
                    <Text style={[styles.managePlanBtnText, { color: item.color }]}>
                      Plan Details
                    </Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity
                  style={[styles.primarySelectBtn, { backgroundColor: item.color }]}
                  onPress={() => handleSelectClass(item)}
                  activeOpacity={0.88}
                >
                  <View style={styles.selectBtnLeft}>
                    <Text style={styles.fromPriceLabel}>From ₹99/mo</Text>
                    <Text style={styles.selectBtnTitle}>View Plans</Text>
                  </View>
                  <View style={styles.selectBtnRightArrow}>
                    <Icon name="arrow-forward" size={16} color="#FFF" />
                  </View>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </AnimatedPressable>
      </FadeSlideIn>
    );
  };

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

      {/* Cheerful Gradient Top Header */}
      <LinearGradient
        colors={['#5B36C8', '#7846DF', '#9254DE']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.topHeader, { paddingTop: topSafeArea + 8 }]}
      >
        <View style={styles.headerContainer}>
          {/* Top navigation row */}
          <View style={styles.navRow}>
            <TouchableOpacity
              style={[
                styles.navIconBtn,
                isSmallPhone && { width: 36, height: 36, borderRadius: 18 },
              ]}
              onPress={() => navigation.goBack()}
              activeOpacity={0.8}
              accessibilityLabel="Go back"
            >
              <Icon name="arrow-back" size={isSmallPhone ? 20 : 22} color="#FFFFFF" />
            </TouchableOpacity>

            <View style={styles.navTitleCenter}>
              <View style={styles.superTitleRow}>
                <Icon name="school" size={13} color="#FFEA79" />
                <Text style={styles.superTitleText}>KAHANILAND CURRICULUM</Text>
              </View>
              <Text
                style={[
                  styles.mainTitleText,
                  isSmallPhone && { fontSize: 18 },
                  isTablet && { fontSize: 24 },
                ]}
              >
                Choose Your Class
              </Text>
            </View>

            <TouchableOpacity
              style={[
                styles.navIconBtn,
                isSmallPhone && { width: 36, height: 36, borderRadius: 18 },
              ]}
              onPress={() => navigation.navigate('MySubscriptions')}
              activeOpacity={0.8}
              accessibilityLabel="My Subscriptions"
            >
              <Icon name="bookmarks-outline" size={isSmallPhone ? 18 : 20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          {/* User Active Status Banner */}
          <View
            style={[
              styles.infoPillCard,
              isSmallPhone && { paddingHorizontal: 10, paddingVertical: 8, marginTop: 10 },
            ]}
          >
            <View style={styles.infoPillIconCircle}>
              <Icon name="ribbon" size={16} color="#FFD700" />
            </View>
            <View style={styles.infoPillTextCol}>
              <Text style={[styles.infoPillTitle, isSmallPhone && { fontSize: 11 }]}>
                {activeClassIds.length > 0
                  ? `You have ${activeClassIds.length} Active Class Subscription${activeClassIds.length > 1 ? 's' : ''}`
                  : 'All classes include full stories, animated videos & games'}
              </Text>
              <Text style={[styles.infoPillSub, isSmallPhone && { fontSize: 10 }]}>
                Unlimited learning · 100% ad-free & child safe
              </Text>
            </View>
          </View>

          {/* Category Filter Pill Buttons */}
          <View style={styles.tabRow}>
            {CATEGORY_TABS.map((tab) => {
              const isSelected = activeTab === tab.key;
              return (
                <TouchableOpacity
                  key={tab.key}
                  style={[
                    styles.tabButton,
                    isSelected && styles.tabButtonActive,
                    isSmallPhone && { paddingHorizontal: 8, paddingVertical: 5 },
                  ]}
                  onPress={() => setActiveTab(tab.key)}
                  activeOpacity={0.85}
                >
                  <Icon
                    name={tab.icon}
                    size={isSmallPhone ? 11 : 13}
                    color={isSelected ? '#5B36C8' : 'rgba(255,255,255,0.85)'}
                  />
                  <Text
                    style={[
                      styles.tabButtonText,
                      isSelected && styles.tabButtonTextActive,
                      isSmallPhone && { fontSize: 10 },
                    ]}
                  >
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </LinearGradient>

      {/* Main Grid List */}
      <View style={styles.listOuterArea}>
        <FlatList
          data={filteredClasses}
          keyExtractor={(item) => String(item.id)}
          initialNumToRender={8}
          maxToRenderPerBatch={6}
          windowSize={5}
          updateCellsBatchingPeriod={40}
          removeClippedSubviews={Platform.OS === 'android'}
          renderItem={renderClassCard}
          numColumns={columns}
          key={`classes-grid-${columns}-${activeTab}`}
          columnWrapperStyle={columns > 1 ? styles.columnWrapper : undefined}
          contentContainerStyle={[
            styles.listContainer,
            {
              paddingHorizontal: horizontalPadding,
              paddingBottom: Math.max(bottomInset + 24, 38),
            },
          ]}
          showsVerticalScrollIndicator={false}
          ListFooterComponent={
            <View style={styles.didYouKnowCard}>
              <View style={styles.didYouKnowHeader}>
                <Icon name="bulb" size={20} color="#F59E0B" />
                <Text style={styles.didYouKnowTitle}>Family & Multi-Child Access</Text>
              </View>
              <Text style={styles.didYouKnowText}>
                You can activate subscriptions for more than one class on the same account! Perfect if you have kids in different grades.
              </Text>
              <TouchableOpacity
                style={styles.mySubsLinkBtn}
                onPress={() => navigation.navigate('MySubscriptions')}
                activeOpacity={0.85}
              >
                <Text style={styles.mySubsLinkText}>View My Active Subscriptions</Text>
                <Icon name="chevron-forward" size={14} color="#6C48DF" />
              </TouchableOpacity>
            </View>
          }
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ECE4FF',
  },
  topHeader: {
    paddingBottom: 16,
    paddingHorizontal: 16,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    elevation: 8,
    shadowColor: '#3F1899',
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  headerContainer: {
    maxWidth: 1120,
    width: '100%',
    alignSelf: 'center',
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  navIconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navTitleCenter: {
    flex: 1,
    marginHorizontal: 12,
  },
  superTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  superTitleText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FFEA79',
    letterSpacing: 0.8,
  },
  mainTitleText: {
    fontSize: 21,
    fontWeight: '900',
    color: '#FFFFFF',
    marginTop: 1,
    includeFontPadding: false,
  },
  infoPillCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginTop: 14,
    gap: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  infoPillIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoPillTextCol: {
    flex: 1,
  },
  infoPillTitle: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '700',
    includeFontPadding: false,
  },
  infoPillSub: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: 11,
    marginTop: 1,
    includeFontPadding: false,
  },
  tabRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 14,
    flexWrap: 'wrap',
  },
  tabButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
  },
  tabButtonActive: {
    backgroundColor: '#FFFFFF',
  },
  tabButtonText: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 11.5,
    fontWeight: '700',
  },
  tabButtonTextActive: {
    color: '#5B36C8',
    fontWeight: '800',
  },
  listOuterArea: {
    flex: 1,
  },
  listContainer: {
    paddingTop: 16,
    maxWidth: 1120,
    width: '100%',
    alignSelf: 'center',
  },
  columnWrapper: {
    justifyContent: 'space-between',
  },
  cardWrapper: {
    alignSelf: 'stretch',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#28135C',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    borderWidth: 1.5,
    borderColor: '#ECE4F8',
  },
  cardTopBanner: {
    paddingHorizontal: 16,
    paddingVertical: 13,
  },
  bannerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  emojiCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  emojiText: {
    fontSize: 22,
  },
  bannerTitleCol: {
    flex: 1,
    marginLeft: 12,
  },
  cardClassName: {
    fontSize: 19,
    fontWeight: '900',
    color: '#FFFFFF',
    includeFontPadding: false,
  },
  ageBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  ageBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: 'rgba(255, 255, 255, 0.95)',
  },
  activePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#10B981',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  activePillText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  plansCountPill: {
    backgroundColor: 'rgba(255, 255, 255, 0.28)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  plansCountText: {
    color: '#FFFFFF',
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  cardBody: {
    padding: 16,
  },
  thumbAndDescRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  mascotThumbWrapper: {
    width: 62,
    height: 62,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#ECE4F8',
  },
  mascotThumb: {
    width: 50,
    height: 50,
  },
  cardDescription: {
    flex: 1,
    fontSize: 13,
    color: '#4B3F72',
    lineHeight: 18,
    fontWeight: '600',
  },
  highlightsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 12,
  },
  highlightPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  highlightText: {
    fontSize: 11,
    fontWeight: '700',
  },
  cardFooterDivider: {
    height: 1,
    backgroundColor: '#F3EEFB',
    marginVertical: 13,
  },
  cardActionArea: {},
  primarySelectBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 14,
  },
  selectBtnLeft: {
    justifyContent: 'center',
  },
  fromPriceLabel: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 10.5,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  selectBtnTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
    marginTop: 1,
  },
  selectBtnRightArrow: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dualBtnRow: {
    flexDirection: 'row',
    gap: 8,
  },
  openClassBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 11,
    borderRadius: 12,
    gap: 6,
  },
  openClassBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  managePlanBtn: {
    flex: 1,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 12,
  },
  managePlanBtnText: {
    fontSize: 13,
    fontWeight: '800',
  },
  didYouKnowCard: {
    backgroundColor: '#EDE7F6',
    borderRadius: 18,
    padding: 16,
    marginTop: 8,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#D1C4E9',
    maxWidth: 1120,
    width: '100%',
    alignSelf: 'center',
  },
  didYouKnowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  didYouKnowTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#321675',
  },
  didYouKnowText: {
    fontSize: 12.5,
    color: '#5C3AA5',
    lineHeight: 18,
    fontWeight: '500',
  },
  mySubsLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 10,
    alignSelf: 'flex-start',
  },
  mySubsLinkText: {
    color: '#6C48DF',
    fontSize: 13,
    fontWeight: '800',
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
