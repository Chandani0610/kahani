// KahanilandApp/src/screens/Subscription/MySubscriptionsScreen.jsx
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  RefreshControl,
  ActivityIndicator,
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

const CLASS_ROUTE_MAP = {
  '1': 'NurseryHome',
  '2': 'LkgHome',
  '3': 'UkgHome',
  '4': 'Class1Home',
  '5': 'Class2Home',
  '6': 'Class3Home',
  '7': 'Class4Home',
  '8': 'Class5Home',
  'Nursery': 'NurseryHome',
  'LKG': 'LkgHome',
  'UKG': 'UkgHome',
  'Class 1': 'Class1Home',
  'Class 2': 'Class2Home',
  'Class 3': 'Class3Home',
  'Class 4': 'Class4Home',
  'Class 5': 'Class5Home',
};

const CLASS_THEMES = {
  '1': { color: '#FF6B6B', gradient: ['#FF9F43', '#FF5252'], emoji: '🦁' },
  '2': { color: '#10B981', gradient: ['#00C9A7', '#1D976C'], emoji: '🦕' },
  '3': { color: '#EC4899', gradient: ['#FF6584', '#F35588'], emoji: '🐘' },
  '4': { color: '#6366F1', gradient: ['#6C48DF', '#4834D4'], emoji: '👧' },
  '5': { color: '#0284C7', gradient: ['#0984E3', '#00CEC9'], emoji: '🌍' },
  '6': { color: '#D97706', gradient: ['#F39C12', '#E67E22'], emoji: '🧪' },
  '7': { color: '#059669', gradient: ['#10B981', '#059669'], emoji: '📚' },
  '8': { color: '#DC2626', gradient: ['#EF4444', '#DC2626'], emoji: '🎓' },
  'Nursery': { color: '#FF6B6B', gradient: ['#FF9F43', '#FF5252'], emoji: '🦁' },
  'LKG': { color: '#10B981', gradient: ['#00C9A7', '#1D976C'], emoji: '🦕' },
  'UKG': { color: '#EC4899', gradient: ['#FF6584', '#F35588'], emoji: '🐘' },
  'Class 1': { color: '#6366F1', gradient: ['#6C48DF', '#4834D4'], emoji: '👧' },
  'Class 2': { color: '#0284C7', gradient: ['#0984E3', '#00CEC9'], emoji: '🌍' },
  'Class 3': { color: '#D97706', gradient: ['#F39C12', '#E67E22'], emoji: '🧪' },
  'Class 4': { color: '#059669', gradient: ['#10B981', '#059669'], emoji: '📚' },
  'Class 5': { color: '#DC2626', gradient: ['#EF4444', '#DC2626'], emoji: '🎓' },
};

export default function MySubscriptionsScreen({ navigation }) {
  const { width } = useWindowDimensions();
  const { top: topInset, bottom: bottomInset, statusBarHeight, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const { subscriptions, loading, refreshSubscriptions } = useSubscription();
  const { user } = useAuth();

  const isSmallPhone = width < 360;
  const isTablet = width >= 768;
  const isLargeTablet = width >= 1024;

  const columns = isLargeTablet ? 3 : width >= 640 ? 2 : 1;
  const horizontalPadding = isTablet ? 24 : isSmallPhone ? 12 : 16;
  const cardGap = isTablet ? 16 : 14;
  const maxContentWidth = 1120;
  const availableContentWidth = Math.min(width, maxContentWidth) - horizontalPadding * 2;
  const cardWidth = columns > 1
    ? Math.floor((availableContentWidth - (columns - 1) * cardGap) / columns)
    : '100%';

  const topSafeArea = Math.max(
    statusBarHeight || 0,
    Platform.OS === 'android' ? (StatusBar.currentHeight || 24) : 44
  );

  const activeCount = subscriptions.filter(
    (s) => s.status === 'active' && (s.days_remaining === undefined || s.days_remaining >= 0)
  ).length;

  const handleOpenClass = (item) => {
    const route =
      CLASS_ROUTE_MAP[String(item.class_id)] ||
      CLASS_ROUTE_MAP[item.class_name] ||
      'Main';
    try {
      navigation.navigate(route);
    } catch (e) {
      navigation.navigate('Main');
    }
  };

  const handleRenew = (item) => {
    navigation.navigate('SelectPlan', {
      classId: item.class_id,
      className: item.class_name || `Class ${item.class_id}`,
    });
  };

  const formatDate = (isoString) => {
    if (!isoString) return '—';
    try {
      return new Date(isoString).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    } catch (e) {
      return isoString;
    }
  };

  const renderSubscriptionCard = ({ item, index }) => {
    const isActive =
      item.status === 'active' &&
      (item.days_remaining === undefined || item.days_remaining >= 0);

    const theme =
      CLASS_THEMES[String(item.class_id)] ||
      CLASS_THEMES[item.class_name] ||
      CLASS_THEMES['4'];

    const daysLeft = item.days_remaining !== undefined ? Number(item.days_remaining) : 30;

    return (
      <FadeSlideIn
        delay={Math.min(index, 6) * 50}
        offsetY={14}
        style={[
          styles.cardWrapper,
          {
            width: cardWidth,
            marginBottom: cardGap,
          },
        ]}
      >
        <View style={styles.passCard}>
          {/* Card Top Stripe */}
          <LinearGradient
            colors={theme.gradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.cardHeaderStrip}
          >
            <View style={styles.cardHeaderRow}>
              <View style={styles.emojiBadgeCircle}>
                <Text style={styles.emojiBadgeText}>{theme.emoji}</Text>
              </View>

              <View style={styles.classTitleCol}>
                <Text style={styles.cardClassName}>
                  {item.class_name || `Class ${item.class_id}`}
                </Text>
                <Text style={styles.cardPlanName}>{item.plan_name || 'Curriculum Pass'}</Text>
              </View>

              <View
                style={[
                  styles.statusBadge,
                  isActive ? styles.statusBadgeActive : styles.statusBadgeExpired,
                ]}
              >
                <Icon
                  name={isActive ? 'checkmark-circle' : 'alert-circle'}
                  size={12}
                  color="#FFFFFF"
                />
                <Text style={styles.statusBadgeText}>{isActive ? 'ACTIVE' : 'EXPIRED'}</Text>
              </View>
            </View>
          </LinearGradient>

          {/* Card Content Area */}
          <View style={[styles.cardContent, isSmallPhone && { padding: 12 }]}>
            {/* Validity Pill Banner */}
            <View
              style={[
                styles.validityPillBanner,
                { backgroundColor: isActive ? '#ECFDF5' : '#FEF2F2' },
              ]}
            >
              <Icon
                name={isActive ? 'time' : 'time-outline'}
                size={15}
                color={isActive ? '#059669' : '#DC2626'}
              />
              <Text
                style={[
                  styles.validityBannerText,
                  { color: isActive ? '#065F46' : '#B91C1C' },
                  isSmallPhone && { fontSize: 11.5 },
                ]}
              >
                {isActive
                  ? `${daysLeft} Day${daysLeft !== 1 ? 's' : ''} Remaining Access`
                  : 'Subscription Expired · Renew to Continue'}
              </Text>
            </View>

            {/* Dates Grid */}
            <View style={styles.datesGrid}>
              <View style={styles.dateCol}>
                <Text style={[styles.dateLabel, isSmallPhone && { fontSize: 10 }]}>Activated On</Text>
                <Text style={[styles.dateValue, isSmallPhone && { fontSize: 11.5 }]}>
                  {formatDate(item.start_date)}
                </Text>
              </View>

              <View style={styles.dateCol}>
                <Text style={[styles.dateLabel, isSmallPhone && { fontSize: 10 }]}>Valid Until</Text>
                <Text style={[styles.dateValue, isSmallPhone && { fontSize: 11.5 }]}>
                  {formatDate(item.end_date)}
                </Text>
              </View>

              <View style={styles.dateCol}>
                <Text style={[styles.dateLabel, isSmallPhone && { fontSize: 10 }]}>Status</Text>
                <Text
                  style={[
                    styles.dateValueBold,
                    { color: isActive ? '#10B981' : '#EF4444' },
                    isSmallPhone && { fontSize: 11.5 },
                  ]}
                >
                  {isActive ? 'Active' : 'Expired'}
                </Text>
              </View>
            </View>

            <View style={styles.cardDivider} />

            {/* Action Button */}
            {isActive ? (
              <AnimatedPressable
                style={[styles.launchClassBtn, { backgroundColor: theme.color }]}
                scaleTo={0.96}
                onPress={() => handleOpenClass(item)}
                activeOpacity={0.88}
                accessibilityLabel="Enter Class Lessons"
              >
                <Icon name="play" size={15} color="#FFFFFF" />
                <Text style={styles.launchClassBtnText}>Launch Lessons & Stories 🚀</Text>
              </AnimatedPressable>
            ) : (
              <AnimatedPressable
                style={styles.renewAccessBtn}
                scaleTo={0.96}
                onPress={() => handleRenew(item)}
                activeOpacity={0.88}
                accessibilityLabel="Renew Access"
              >
                <Icon name="refresh" size={15} color="#6C48DF" />
                <Text style={styles.renewAccessBtnText}>Renew Class Access 🔄</Text>
              </AnimatedPressable>
            )}
          </View>
        </View>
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

      {/* Header */}
      <LinearGradient
        colors={['#4A23A4', '#6C48DF', '#8B5CF6']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.topHeader, { paddingTop: topSafeArea + 8 }]}
      >
        <View style={styles.headerContainer}>
          <View style={styles.navRow}>
            <TouchableOpacity
              style={[
                styles.navBtn,
                isSmallPhone && { width: 38, height: 38, borderRadius: 19 },
              ]}
              onPress={() => (navigation.canGoBack?.() ? navigation.goBack() : navigation.navigate('Home'))}
              activeOpacity={0.8}
              accessibilityLabel="Go back"
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Icon name="arrow-back" size={isSmallPhone ? 20 : 22} color="#FFFFFF" />
            </TouchableOpacity>

            <View style={styles.headerTitleCol}>
              <View style={styles.headerTagRow}>
                <Icon name="sparkles" size={11} color="#FFEA79" />
                <Text style={styles.headerTagText}>KAHANILAND PASS</Text>
              </View>
              <Text
                style={[
                  styles.headerTitle,
                  isSmallPhone && { fontSize: 18 },
                  isTablet && { fontSize: 24 },
                ]}
                numberOfLines={1}
              >
                Subscriptions
              </Text>
              <Text style={styles.headerSubtitle} numberOfLines={1}>
                Manage passes & curriculum access
              </Text>
            </View>

            <TouchableOpacity
              style={[
                styles.addPlanBtn,
                isSmallPhone && { height: 36, borderRadius: 18 },
              ]}
              onPress={() => navigation.navigate('SelectClass')}
              activeOpacity={0.85}
              accessibilityLabel="Browse All Classes & Plans"
            >
              <LinearGradient
                colors={['#FF9F43', '#FF5252']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.addPlanGradient}
              >
                <Icon name="add-circle" size={isSmallPhone ? 15 : 17} color="#FFFFFF" />
                <Text style={[styles.addPlanBtnText, isSmallPhone && { fontSize: 12 }]}>Plans</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>

          {/* Stats Bar */}
          <View
            style={[
              styles.statsBarCard,
              isSmallPhone && { paddingHorizontal: 12, paddingVertical: 8, marginTop: 10 },
            ]}
          >
            <View style={styles.statsLeftRow}>
              <View style={styles.statsIconCircle}>
                <Icon name="shield-checkmark" size={18} color="#FFD700" />
              </View>
              <View style={styles.statsTextCol}>
                <Text style={[styles.statsMainText, isSmallPhone && { fontSize: 12 }]}>
                  {user?.name ? `${user.name}'s Learning Passes` : 'Active Class Subscriptions'}
                </Text>
                <Text style={styles.statsSubText}>
                  {activeCount > 0 ? '100% Ad-Free & Child-Safe Learning' : 'Subscribe to unlock all class stories & lessons'}
                </Text>
              </View>
            </View>

            <View style={[styles.activePillBadge, activeCount === 0 && styles.activePillBadgeInactive]}>
              <Text style={styles.activePillBadgeText}>
                {activeCount > 0 ? `⭐ ${activeCount} Active` : 'No Passes'}
              </Text>
            </View>
          </View>
        </View>
      </LinearGradient>

      {/* Subscriptions Grid List */}
      <View style={styles.listOuter}>
        <FlatList
          data={subscriptions}
          keyExtractor={(item, index) => String(item.id || index)}
          initialNumToRender={8}
          maxToRenderPerBatch={6}
          windowSize={5}
          updateCellsBatchingPeriod={40}
          removeClippedSubviews={Platform.OS === 'android'}
          renderItem={renderSubscriptionCard}
          numColumns={columns}
          key={`subs-grid-${columns}`}
          columnWrapperStyle={columns > 1 ? styles.columnWrapper : undefined}
          contentContainerStyle={[
            styles.listContainer,
            {
              paddingHorizontal: horizontalPadding,
              paddingBottom: Math.max(bottomInset + 24, 40),
            },
          ]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={loading}
              onRefresh={refreshSubscriptions}
              colors={['#6C48DF']}
            />
          }
          ListEmptyComponent={
            !loading && (
              <FadeSlideIn offsetY={16} duration={320}>
              <View style={styles.emptyContainer}>
                <View
                  style={[
                    styles.emptyIconCircle,
                    isSmallPhone && { width: 68, height: 68, borderRadius: 34 },
                    isTablet && { width: 96, height: 96, borderRadius: 48 },
                  ]}
                >
                  <Icon
                    name="book"
                    size={isSmallPhone ? 32 : isTablet ? 46 : 38}
                    color="#6C48DF"
                  />
                </View>
                <Text
                  style={[
                    styles.emptyHeading,
                    isSmallPhone && { fontSize: 17 },
                    isTablet && { fontSize: 22 },
                  ]}
                >
                  No Active Passes Yet 🎒
                </Text>
                <Text
                  style={[
                    styles.emptySub,
                    isSmallPhone && { fontSize: 12, lineHeight: 17 },
                    isTablet && { fontSize: 14.5, lineHeight: 21 },
                  ]}
                >
                  Unlock all chapters, moral stories, animated lectures & reward quizzes by subscribing to your class!
                </Text>

                {/* Feature Highlights Pills */}
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginBottom: 16, paddingHorizontal: 8 }}>
                  {[
                    { emoji: '🎬', label: 'HD Videos' },
                    { emoji: '📖', label: 'Moral Stories' },
                    { emoji: '🎮', label: 'Brain Games' },
                    { emoji: '🧪', label: 'Dummy Checkout' },
                  ].map((feat) => (
                    <View
                      key={feat.label}
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 5,
                        backgroundColor: '#FFFFFF',
                        paddingHorizontal: 10,
                        paddingVertical: 6,
                        borderRadius: 14,
                        borderWidth: 1,
                        borderColor: '#DDD6FE',
                      }}
                    >
                      <Text style={{ fontSize: 13 }}>{feat.emoji}</Text>
                      <Text style={{ fontSize: 11.5, fontWeight: '800', color: '#5B21B6' }}>{feat.label}</Text>
                    </View>
                  ))}
                </View>

                <AnimatedPressable
                  style={[
                    styles.exploreClassesBtn,
                    isSmallPhone && { paddingVertical: 11, paddingHorizontal: 20 },
                  ]}
                  scaleTo={0.96}
                  onPress={() => navigation.navigate('SelectClass')}
                  activeOpacity={0.88}
                  accessibilityLabel="Browse Classes & Plans"
                >
                  <Icon name="compass" size={17} color="#FFFFFF" />
                  <Text style={styles.exploreClassesBtnText}>Browse Curriculum Classes</Text>
                </AnimatedPressable>
              </View>
              </FadeSlideIn>
            )
          }
          ListFooterComponent={
            subscriptions.length > 0 && (
              <View style={styles.footerArea}>
                <TouchableOpacity
                  style={[
                    styles.addAnotherPassBtn,
                    isSmallPhone && { paddingVertical: 11, paddingHorizontal: 18 },
                  ]}
                  onPress={() => navigation.navigate('SelectClass')}
                  activeOpacity={0.88}
                  accessibilityLabel="Subscribe to Another Class"
                >
                  <Icon name="add-circle-outline" size={18} color="#6C48DF" />
                  <Text style={styles.addAnotherPassBtnText}>Subscribe to Another Class</Text>
                </TouchableOpacity>
              </View>
            )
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
  navBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.35)',
    marginRight: 12,
  },
  headerTitleCol: {
    flex: 1,
    justifyContent: 'center',
  },
  headerTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(0, 0, 0, 0.18)',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 10,
    marginBottom: 2,
  },
  headerTagText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FFEA79',
    letterSpacing: 0.8,
  },
  headerTitle: {
    fontSize: 21,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.2,
    includeFontPadding: false,
  },
  headerSubtitle: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.85)',
    marginTop: 1,
    fontWeight: '500',
    includeFontPadding: false,
  },
  addPlanBtn: {
    borderRadius: 20,
    overflow: 'hidden',
    marginLeft: 10,
    elevation: 3,
    shadowColor: '#FF5252',
    shadowOpacity: 0.35,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },
  addPlanGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  addPlanBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  statsBarCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginTop: 12,
    borderWidth: 1.2,
    borderColor: 'rgba(255, 255, 255, 0.28)',
  },
  statsLeftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  activePillBadge: {
    backgroundColor: '#10B981',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FFFFFF',
  },
  activePillBadgeInactive: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    borderColor: 'rgba(255, 255, 255, 0.4)',
  },
  activePillBadgeText: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '900',
  },
  statsIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsTextCol: {
    flex: 1,
  },
  statsMainText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
    includeFontPadding: false,
  },
  statsSubText: {
    color: 'rgba(255, 255, 255, 0.88)',
    fontSize: 11.5,
    marginTop: 1,
    fontWeight: '600',
  },
  statsHighlight: {
    color: '#FFEA79',
    fontWeight: '900',
  },
  listOuter: {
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
  passCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#28135C',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    borderWidth: 1.5,
    borderColor: '#ECE4F8',
  },
  cardHeaderStrip: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  emojiBadgeCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  emojiBadgeText: {
    fontSize: 20,
  },
  classTitleCol: {
    flex: 1,
    marginLeft: 12,
  },
  cardClassName: {
    fontSize: 18,
    fontWeight: '900',
    color: '#FFFFFF',
    includeFontPadding: false,
  },
  cardPlanName: {
    fontSize: 11.5,
    color: 'rgba(255, 255, 255, 0.92)',
    marginTop: 1,
    fontWeight: '600',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 3.5,
    borderRadius: 10,
  },
  statusBadgeActive: {
    backgroundColor: '#10B981',
  },
  statusBadgeExpired: {
    backgroundColor: '#EF4444',
  },
  statusBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  cardContent: {
    padding: 16,
  },
  validityPillBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    marginBottom: 12,
  },
  validityBannerText: {
    fontSize: 12.5,
    fontWeight: '800',
    flex: 1,
  },
  datesGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  dateCol: {
    flex: 1,
  },
  dateLabel: {
    fontSize: 11,
    color: '#6C5896',
    fontWeight: '600',
    marginBottom: 2,
  },
  dateValue: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#28135C',
  },
  dateValueBold: {
    fontSize: 12.5,
    fontWeight: '900',
  },
  cardDivider: {
    height: 1,
    backgroundColor: '#F3EEFB',
    marginBottom: 12,
  },
  launchClassBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 14,
    gap: 8,
    elevation: 2,
  },
  launchClassBtnText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '900',
  },
  renewAccessBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#6C48DF',
    paddingVertical: 11,
    borderRadius: 14,
    gap: 8,
    backgroundColor: '#FAF7FF',
  },
  renewAccessBtnText: {
    color: '#6C48DF',
    fontSize: 13.5,
    fontWeight: '800',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    paddingHorizontal: 20,
    maxWidth: 520,
    alignSelf: 'center',
  },
  emptyIconCircle: {
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: '#EDE9FE',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
    elevation: 2,
    shadowColor: '#6C48DF',
    shadowOpacity: 0.15,
    shadowRadius: 6,
  },
  emptyHeading: {
    fontSize: 19,
    fontWeight: '900',
    color: '#28135C',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySub: {
    fontSize: 13,
    color: '#6C5896',
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: 22,
    fontWeight: '500',
  },
  exploreClassesBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#6C48DF',
    paddingVertical: 13,
    paddingHorizontal: 24,
    borderRadius: 16,
    gap: 8,
    elevation: 3,
  },
  exploreClassesBtnText: {
    color: '#FFFFFF',
    fontSize: 14.5,
    fontWeight: '800',
  },
  footerArea: {
    marginTop: 10,
    alignItems: 'center',
  },
  addAnotherPassBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 22,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#6C48DF',
    backgroundColor: '#FFFFFF',
    gap: 8,
    elevation: 1,
  },
  addAnotherPassBtnText: {
    color: '#6C48DF',
    fontSize: 14,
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
