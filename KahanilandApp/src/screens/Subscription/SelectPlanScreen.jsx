// KahanilandApp/src/screens/Subscription/SelectPlanScreen.jsx
import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  ActivityIndicator,
  Platform,
  useWindowDimensions,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import { useScreenInsets } from '../../hooks/useScreenInsets';
import subscriptionService from '../../services/subscriptionService';
import {
  AnimatedPressable,
  FadeSlideIn,
  MagicLoadingView,
} from '../../components/AnimatedUI';

const DEFAULT_PLANS = [
  {
    id: 1,
    name: '1 Month Starter',
    price: 99,
    duration_days: 30,
    monthlyRate: '₹99/mo',
    badge: 'FLEXIBLE',
    badgeColor: '#6366F1',
    savings: null,
    highlight: false,
    subtitle: 'Great for trying out the curriculum',
  },
  {
    id: 2,
    name: '3 Months Popular',
    price: 199,
    duration_days: 90,
    monthlyRate: '₹66/mo',
    badge: 'MOST POPULAR',
    badgeColor: '#EC4899',
    savings: 'Save 33%',
    highlight: true,
    subtitle: 'Ideal for continuous school term learning',
  },
  {
    id: 3,
    name: '6 Months Scholar',
    price: 399,
    duration_days: 180,
    monthlyRate: '₹66/mo',
    badge: 'GREAT SAVINGS',
    badgeColor: '#8B5CF6',
    savings: 'Save 35%',
    highlight: false,
    subtitle: 'Deep conceptual growth & semester prep',
  },
  {
    id: 4,
    name: '1 Year Champion',
    price: 999,
    duration_days: 365,
    monthlyRate: '₹83/mo',
    badge: 'BEST VALUE',
    badgeColor: '#10B981',
    savings: 'Save 45%',
    highlight: false,
    subtitle: '365 days of unlimited learning & certificates',
  },
];

const CURRICULUM_BENEFITS = [
  {
    icon: 'book',
    title: 'Animated Moral Stories',
    desc: 'Hundreds of Hindi & English narrated tales with life lessons.',
    color: '#8B5CF6',
  },
  {
    icon: 'videocam',
    title: 'Fun Video Lessons & Rhymes',
    desc: 'Engaging, cheerful videos mapped directly to the syllabus.',
    color: '#EC4899',
  },
  {
    icon: 'game-controller',
    title: 'Quizzes & Tracing Games',
    desc: 'Child-friendly gamified exercises that boost memory retention.',
    color: '#06B6D4',
  },
  {
    icon: 'shield-checkmark',
    title: '100% Ad-Free & Kid-Safe',
    desc: 'No popups, zero distractions, complete peace of mind for parents.',
    color: '#10B981',
  },
];

export default function SelectPlanScreen({ route, navigation }) {
  const {
    classId = 1,
    className = 'Nursery',
    classColor = '#6C48DF',
    ageGroup = 'Ages 2 - 4',
  } = route.params || {};

  const { width } = useWindowDimensions();
  const { top: topInset, bottom: bottomInset, statusBarHeight, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();

  const isSmallPhone = width < 360;
  const isTablet = width >= 768;
  const isMultiCol = width >= 600;

  const [plans, setPlans] = useState(DEFAULT_PLANS);
  const [loading, setLoading] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState(DEFAULT_PLANS[1].id);

  const topSafeArea = Math.max(statusBarHeight || 0, Platform.OS === 'android' ? (StatusBar.currentHeight || 24) : 44);
  const bottomBarPaddingBottom = Math.max(bottomInset + 8, Platform.OS === 'ios' ? 24 : 14);

  const horizontalPadding = isTablet ? 24 : isSmallPhone ? 12 : 16;
  const cardGap = 12;
  const containerMaxWidth = 820;
  const availableWidth = Math.min(width, containerMaxWidth) - horizontalPadding * 2;
  const planCardWidth = isMultiCol ? Math.floor((availableWidth - cardGap) / 2) : '100%';

  useEffect(() => {
    let isMounted = true;
    const loadPlans = async () => {
      try {
        const data = await subscriptionService.getPlans(classId);
        if (isMounted) {
          if (Array.isArray(data) && data.length > 0) {
            const formatted = data.map((p) => {
              const days = Number(p.duration_days) || 30;
              let badge = null;
              let badgeColor = '#6366F1';
              let savings = null;
              let highlight = false;
              let subtitle = 'Full class curriculum access';

              if (days <= 30) {
                badge = 'FLEXIBLE';
                badgeColor = '#6366F1';
                subtitle = 'Great for trying out the curriculum';
              } else if (days <= 90) {
                badge = 'MOST POPULAR';
                badgeColor = '#EC4899';
                savings = 'Save 33%';
                highlight = true;
                subtitle = 'Ideal for continuous school term learning';
              } else if (days <= 180) {
                badge = 'GREAT SAVINGS';
                badgeColor = '#8B5CF6';
                savings = 'Save 35%';
                subtitle = 'Deep conceptual growth & semester prep';
              } else {
                badge = 'BEST VALUE';
                badgeColor = '#10B981';
                savings = 'Save 45%';
                subtitle = '365 days of unlimited learning & certificates';
              }

              const months = Math.max(1, Math.round(days / 30));
              const monthlyRate = `₹${Math.round(p.price / months)}/mo`;

              return {
                ...p,
                badge,
                badgeColor,
                savings,
                highlight,
                subtitle,
                monthlyRate,
              };
            });
            setPlans(formatted);
            const popular = formatted.find((p) => p.highlight) || formatted[0];
            setSelectedPlanId(popular?.id);
          } else {
            setPlans(DEFAULT_PLANS);
            setSelectedPlanId(DEFAULT_PLANS[1].id);
          }
        }
      } catch (err) {
        if (isMounted) {
          setPlans(DEFAULT_PLANS);
          setSelectedPlanId(DEFAULT_PLANS[1].id);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadPlans();
    return () => {
      isMounted = false;
    };
  }, [classId]);

  const selectedPlan = useMemo(() => {
    return plans.find((p) => p.id === selectedPlanId) || plans[0] || DEFAULT_PLANS[1];
  }, [plans, selectedPlanId]);

  const handleProceed = () => {
    if (!selectedPlan) return;
    navigation.navigate('Checkout', {
      classId,
      className,
      classColor,
      plan: selectedPlan,
    });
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
        colors={['#5B36C8', '#7846DF', '#9254DE']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { minHeight: headerMinHeight, paddingTop: headerPaddingTop, paddingBottom: headerPaddingBottom,}]}
      >
        <View style={styles.headerContainer}>
          {/* Top navigation row */}
          <View style={styles.navRow}>
            <TouchableOpacity
              style={[
                styles.navBtn,
                isSmallPhone && { width: 36, height: 36, borderRadius: 18 },
              ]}
              onPress={() => navigation.goBack()}
              activeOpacity={0.8}
              accessibilityLabel="Go back"
            >
              <Icon name="arrow-back" size={isSmallPhone ? 20 : 22} color="#FFFFFF" />
            </TouchableOpacity>

            <View style={styles.navTitleCenter}>
              <View style={styles.stepIndicatorRow}>
                <View style={styles.stepDotActive} />
                <Text style={styles.stepText}>STEP 2 OF 3: SELECT DURATION</Text>
              </View>
              <Text
                style={[
                  styles.headerTitle,
                  isSmallPhone && { fontSize: 18 },
                  isTablet && { fontSize: 24 },
                ]}
              >
                Choose Learning Plan
              </Text>
            </View>
          </View>

          {/* Active Class Capsule */}
          <View
            style={[
              styles.classCapsule,
              isSmallPhone && { paddingHorizontal: 10, paddingVertical: 8, marginTop: 10 },
            ]}
          >
            <View style={styles.classCapsuleDot} />
            <Text style={[styles.classCapsuleText, isSmallPhone && { fontSize: 12 }]}>
              Subscribing for: <Text style={styles.classCapsuleBold}>{className}</Text> ({ageGroup})
            </Text>
          </View>
        </View>
      </LinearGradient>

      {loading && plans.length === 0 ? (
        <MagicLoadingView
          emoji="💎"
          title="Fetching curriculum plans..."
          subtitle="Finding the best value options for you"
          accentColor="#6C48DF"
          style={styles.loadingArea}
        />
      ) : (
        <ScrollView
          style={styles.scrollArea}
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingHorizontal: horizontalPadding,
              paddingBottom: bottomBarPaddingBottom + 94,
            },
          ]}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.contentWrapper}>
            {/* Section Headline */}
            <View style={styles.sectionHeadingBox}>
              <Text
                style={[
                  styles.sectionTitle,
                  isSmallPhone && { fontSize: 17 },
                  isTablet && { fontSize: 22 },
                ]}
              >
                Flexible Access for Every Learner
              </Text>
              <Text style={[styles.sectionSubtitle, isSmallPhone && { fontSize: 12 }]}>
                Pick the duration that fits your schedule. Cancel or renew anytime.
              </Text>
            </View>

            {/* Plans List / Grid */}
            <View style={[styles.plansGrid, isMultiCol && styles.plansGridMulti]}>
              {plans.map((item, index) => {
                const isSelected = item.id === selectedPlanId;

                return (
                  <FadeSlideIn key={item.id} delay={index * 45} offsetY={12}>
                  <AnimatedPressable
                    activeOpacity={0.88}
                    scaleTo={0.97}
                    onPress={() => setSelectedPlanId(item.id)}
                    style={[
                      styles.planCard,
                      { width: planCardWidth },
                      isSmallPhone && { padding: 12 },
                      isSelected && styles.planCardSelected,
                      item.highlight && !isSelected && styles.planCardPopularUnselected,
                    ]}
                  >
                    {/* Top Ribbon Badge */}
                    {item.badge && (
                      <View
                        style={[
                          styles.planBadge,
                          { backgroundColor: item.badgeColor },
                          isSmallPhone && { top: -8, right: 10, paddingHorizontal: 7, paddingVertical: 2 },
                        ]}
                      >
                        <Icon name="sparkles" size={10} color="#FFF" style={{ marginRight: 3 }} />
                        <Text style={[styles.planBadgeText, isSmallPhone && { fontSize: 9 }]}>
                          {item.badge}
                        </Text>
                      </View>
                    )}

                    {/* Main Row */}
                    <View style={styles.cardMainRow}>
                      {/* Selection Radio Circle */}
                      <View
                        style={[
                          styles.radioCircle,
                          isSmallPhone && { width: 20, height: 20, borderRadius: 10, marginRight: 10 },
                          isSelected && styles.radioCircleActive,
                        ]}
                      >
                        {isSelected && <View style={styles.radioInnerDot} />}
                      </View>

                      {/* Info Column */}
                      <View style={styles.planInfoCol}>
                        <View style={styles.titleWithSavingsRow}>
                          <Text
                            style={[
                              styles.planNameText,
                              isSmallPhone && { fontSize: 15 },
                              isTablet && { fontSize: 18 },
                            ]}
                            numberOfLines={1}
                          >
                            {item.name}
                          </Text>
                          {item.savings && (
                            <View style={styles.savingsPill}>
                              <Text style={styles.savingsPillText}>{item.savings}</Text>
                            </View>
                          )}
                        </View>

                        <Text style={[styles.planSubtitleText, isSmallPhone && { fontSize: 11 }]}>
                          {item.subtitle || `${item.duration_days} Days Full Access`}
                        </Text>

                        <View style={styles.metaRow}>
                          <View style={styles.metaBadge}>
                            <Icon name="calendar-outline" size={11} color="#6C48DF" />
                            <Text style={styles.metaBadgeText}>{item.duration_days} Days</Text>
                          </View>
                          <View style={styles.metaBadge}>
                            <Icon name="flash-outline" size={11} color="#10B981" />
                            <Text style={[styles.metaBadgeText, { color: '#059669' }]}>
                              {item.monthlyRate}
                            </Text>
                          </View>
                        </View>
                      </View>

                      {/* Price Column */}
                      <View style={styles.priceColumn}>
                        <View style={styles.priceNumberRow}>
                          <Text style={[styles.currencyChar, isSmallPhone && { fontSize: 14 }]}>
                            ₹
                          </Text>
                          <Text
                            style={[
                              styles.priceValueText,
                              isSmallPhone && { fontSize: 24 },
                              isTablet && { fontSize: 30 },
                            ]}
                          >
                            {item.price}
                          </Text>
                        </View>
                        <Text style={styles.gstInclusiveText}>GST Included</Text>
                      </View>
                    </View>
                  </AnimatedPressable>
                  </FadeSlideIn>
                );
              })}
            </View>

            {/* Curriculum Benefits Showcase */}
            <View style={[styles.benefitsCard, isSmallPhone && { padding: 14 }]}>
              <View style={styles.benefitsHeader}>
                <View style={styles.benefitsHeaderIconWrap}>
                  <Icon name="gift" size={18} color="#6C48DF" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text
                    style={[
                      styles.benefitsHeaderTitle,
                      isSmallPhone && { fontSize: 14 },
                      isTablet && { fontSize: 17 },
                    ]}
                  >
                    What's Unlocked in {className}
                  </Text>
                  <Text style={styles.benefitsHeaderSub}>Everything your child needs to excel</Text>
                </View>
              </View>

              <View style={styles.benefitsGrid}>
                {CURRICULUM_BENEFITS.map((b, idx) => (
                  <View key={idx} style={styles.benefitItemRow}>
                    <View style={[styles.benefitIconBox, { backgroundColor: `${b.color}18` }]}>
                      <Icon name={b.icon} size={18} color={b.color} />
                    </View>
                    <View style={styles.benefitTextCol}>
                      <Text style={[styles.benefitItemTitle, isSmallPhone && { fontSize: 12.5 }]}>
                        {b.title}
                      </Text>
                      <Text style={[styles.benefitItemDesc, isSmallPhone && { fontSize: 11 }]}>
                        {b.desc}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>

            {/* Trust Assurance Seal */}
            <View style={[styles.trustSealBox, isSmallPhone && { padding: 10 }]}>
              <Icon name="shield-checkmark" size={20} color="#10B981" />
              <View style={styles.trustSealTextCol}>
                <Text style={styles.trustSealTitle}>100% Risk Free & Instant Access</Text>
                <Text style={styles.trustSealSub}>
                  No auto-debits without permission. All transactions are SSL encrypted.
                </Text>
              </View>
            </View>
          </View>
        </ScrollView>
      )}

      {/* Floating Sticky Bottom Bar */}
      {!loading && selectedPlan && (
        <View
          style={[
            styles.floatingBottomBar,
            { paddingBottom: bottomBarPaddingBottom },
          ]}
        >
          <View style={styles.bottomBarContainer}>
            <View style={styles.bottomPriceCol}>
              <Text style={[styles.bottomPlanNameLabel, isSmallPhone && { fontSize: 10.5 }]}>
                {selectedPlan.name}
              </Text>
              <View style={styles.bottomPriceRow}>
                <Text style={styles.bottomCurrencyChar}>₹</Text>
                <Text
                  style={[
                    styles.bottomPriceNumber,
                    isSmallPhone && { fontSize: 21 },
                    isTablet && { fontSize: 26 },
                  ]}
                >
                  {selectedPlan.price}
                </Text>
                <Text style={styles.bottomOneTimeTag}>Total</Text>
              </View>
            </View>

            <TouchableOpacity
              style={[
                styles.proceedCTAButton,
                isSmallPhone && { paddingVertical: 11, paddingHorizontal: 16, gap: 6 },
              ]}
              onPress={handleProceed}
              activeOpacity={0.88}
              accessibilityLabel="Proceed to Checkout"
            >
              <Text
                style={[
                  styles.proceedBtnText,
                  isSmallPhone && { fontSize: 13.5 },
                  isTablet && { fontSize: 16 },
                ]}
              >
                Proceed to Checkout
              </Text>
              <Icon name="arrow-forward" size={isSmallPhone ? 16 : 18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ECE4FF',
  },
  header: {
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
    maxWidth: 820,
    width: '100%',
    alignSelf: 'center',
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  navBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navTitleCenter: {
    flex: 1,
    marginLeft: 12,
  },
  stepIndicatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  stepDotActive: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FFEA79',
  },
  stepText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FFEA79',
    letterSpacing: 0.8,
  },
  headerTitle: {
    fontSize: 21,
    fontWeight: '900',
    color: '#FFFFFF',
    marginTop: 1,
    includeFontPadding: false,
  },
  classCapsule: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 9,
    marginTop: 14,
    gap: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  classCapsuleDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10B981',
  },
  classCapsuleText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  classCapsuleBold: {
    fontWeight: '900',
    color: '#FFEA79',
  },
  loadingArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    color: '#6C48DF',
    fontWeight: '700',
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 16,
  },
  contentWrapper: {
    maxWidth: 820,
    width: '100%',
    alignSelf: 'center',
  },
  sectionHeadingBox: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: '900',
    color: '#28135C',
    includeFontPadding: false,
  },
  sectionSubtitle: {
    fontSize: 13,
    color: '#6C5896',
    marginTop: 2,
    fontWeight: '500',
  },
  plansGrid: {
    gap: 12,
  },
  plansGridMulti: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  planCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    borderWidth: 2,
    borderColor: '#ECE4F8',
    position: 'relative',
    elevation: 3,
    shadowColor: '#28135C',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  planCardSelected: {
    borderColor: '#6C48DF',
    backgroundColor: '#FAF7FF',
    shadowColor: '#6C48DF',
    shadowOpacity: 0.18,
    shadowRadius: 10,
  },
  planCardPopularUnselected: {
    borderColor: '#E2D9F3',
  },
  planBadge: {
    position: 'absolute',
    top: -10,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 3.5,
    borderRadius: 10,
    elevation: 2,
  },
  planBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  cardMainRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  radioCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#C4B5FD',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  radioCircleActive: {
    borderColor: '#6C48DF',
    backgroundColor: '#EDE9FE',
  },
  radioInnerDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#6C48DF',
  },
  planInfoCol: {
    flex: 1,
    marginRight: 8,
  },
  titleWithSavingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  planNameText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#28135C',
    includeFontPadding: false,
  },
  savingsPill: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  savingsPillText: {
    color: '#15803D',
    fontSize: 10,
    fontWeight: '800',
  },
  planSubtitleText: {
    fontSize: 11.5,
    color: '#6C5896',
    marginTop: 2,
    fontWeight: '500',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
  },
  metaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3.5,
    backgroundColor: '#F3EEFB',
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 6,
  },
  metaBadgeText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#5B36C8',
  },
  priceColumn: {
    alignItems: 'flex-end',
  },
  priceNumberRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  currencyChar: {
    fontSize: 15,
    fontWeight: '900',
    color: '#28135C',
    marginTop: 4,
    marginRight: 1,
  },
  priceValueText: {
    fontSize: 27,
    fontWeight: '900',
    color: '#28135C',
    includeFontPadding: false,
  },
  gstInclusiveText: {
    fontSize: 10,
    color: '#10B981',
    fontWeight: '700',
    marginTop: 1,
  },
  benefitsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 18,
    marginTop: 22,
    borderWidth: 1.5,
    borderColor: '#ECE4F8',
    elevation: 2,
    shadowColor: '#28135C',
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },
  benefitsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F3EEFB',
    marginBottom: 14,
  },
  benefitsHeaderIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: '#F3EEFB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  benefitsHeaderTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#28135C',
    includeFontPadding: false,
  },
  benefitsHeaderSub: {
    fontSize: 11.5,
    color: '#6C5896',
    marginTop: 1,
  },
  benefitsGrid: {
    gap: 12,
  },
  benefitItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  benefitIconBox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  benefitTextCol: {
    flex: 1,
  },
  benefitItemTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#28135C',
  },
  benefitItemDesc: {
    fontSize: 11.5,
    color: '#6C5896',
    marginTop: 1,
    lineHeight: 16,
  },
  trustSealBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#ECFDF5',
    borderRadius: 16,
    padding: 14,
    marginTop: 16,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  trustSealTextCol: {
    flex: 1,
  },
  trustSealTitle: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#065F46',
  },
  trustSealSub: {
    fontSize: 11,
    color: '#047857',
    marginTop: 1,
    lineHeight: 15,
  },
  floatingBottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1.5,
    borderTopColor: '#ECE4F8',
    elevation: 16,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: -4 },
    paddingTop: 12,
  },
  bottomBarContainer: {
    maxWidth: 820,
    width: '100%',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  bottomPriceCol: {
    justifyContent: 'center',
  },
  bottomPlanNameLabel: {
    fontSize: 11.5,
    color: '#6C5896',
    fontWeight: '700',
  },
  bottomPriceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 2,
    marginTop: 1,
  },
  bottomCurrencyChar: {
    fontSize: 16,
    fontWeight: '900',
    color: '#28135C',
  },
  bottomPriceNumber: {
    fontSize: 24,
    fontWeight: '900',
    color: '#28135C',
    includeFontPadding: false,
  },
  bottomOneTimeTag: {
    fontSize: 11,
    color: '#10B981',
    fontWeight: '800',
    marginLeft: 4,
  },
  proceedCTAButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#6C48DF',
    paddingVertical: 13,
    paddingHorizontal: 22,
    borderRadius: 16,
    gap: 8,
    elevation: 4,
    shadowColor: '#6C48DF',
    shadowOpacity: 0.35,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  proceedBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 0.2,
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
