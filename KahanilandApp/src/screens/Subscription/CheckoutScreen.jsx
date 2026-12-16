// KahanilandApp/src/screens/Subscription/CheckoutScreen.jsx
import React, { useState } from 'react';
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
import { useAuth } from '../../context/AuthContext';
import { useSubscription } from '../../context/SubscriptionContext';
import { AnimatedPressable, FadeSlideIn } from '../../components/AnimatedUI';

const PAYMENT_METHODS = [
  {
    id: 'DUMMY_TEST',
    title: 'Instant Dummy Payment',
    subtitle: 'Free test unlock · No real money charged',
    icon: 'sparkles',
    badge: 'DUMMY MODE',
    badgeColor: '#8B5CF6',
    color: '#8B5CF6',
  },
  {
    id: 'UPI',
    title: 'UPI Fast Checkout',
    subtitle: 'Google Pay, PhonePe, Paytm, BHIM UPI',
    icon: 'flash',
    badge: 'RECOMMENDED',
    badgeColor: '#10B981',
    color: '#00BAF2',
  },
  {
    id: 'CARD',
    title: 'Debit / Credit Card',
    subtitle: 'Visa, MasterCard, RuPay (All Indian Banks)',
    icon: 'card',
    badge: null,
    badgeColor: null,
    color: '#6C48DF',
  },
  {
    id: 'NETBANKING',
    title: 'Net Banking',
    subtitle: 'HDFC, SBI, ICICI, Axis & 50+ Banks',
    icon: 'business',
    badge: null,
    badgeColor: null,
    color: '#F59E0B',
  },
];

export default function CheckoutScreen({ route, navigation }) {
  const {
    classId = 1,
    className = 'Class 1',
    classColor = '#6C48DF',
    plan = {},
  } = route.params || {};

  const { width } = useWindowDimensions();
  const { top: topInset, bottom: bottomInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const { user } = useAuth();
  const { purchasePlan, activateDummySubscription } = useSubscription();

  const isSmallPhone = width < 360;
  const isTablet = width >= 768;

  const [selectedMethod, setSelectedMethod] = useState('DUMMY_TEST');
  const [processing, setProcessing] = useState(false);

  const planPrice = Number(plan.price) || 99;
  const planDays = plan.duration_days || 30;

  const topSafeArea = Math.max(topInset, Platform.OS === 'ios' ? 44 : (StatusBar.currentHeight || 20));
  const bottomBarPaddingBottom = Math.max(bottomInset + 8, Platform.OS === 'ios' ? 24 : 14);
  const horizontalPadding = isTablet ? 24 : isSmallPhone ? 12 : 16;
  const containerMaxWidth = 800;

  const handlePay = async () => {
    try {
      setProcessing(true);
      let backendRes = null;
      try {
        backendRes = await purchasePlan({
          class_id: classId,
          plan_id: plan.id,
          payment_method: selectedMethod === 'DUMMY_TEST' ? 'UPI' : selectedMethod,
          payment_details: {
            app_client: 'mobile_kahaniland',
            channel: selectedMethod,
            dummy_mode: true,
          },
        });
      } catch (_) {
        backendRes = null;
      }

      if (backendRes && backendRes.success) {
        setProcessing(false);
        navigation.navigate('PaymentSuccess', {
          transactionId: backendRes.data?.payment?.transaction_id || `DUMMY_TXN_${Date.now()}`,
          subscription: backendRes.data?.subscription,
          className,
          planName: plan.name,
          amount: planPrice,
          startDate: backendRes.data?.subscription?.start_date || new Date().toISOString(),
          endDate: backendRes.data?.subscription?.end_date,
        });
        return;
      }

      // Fallback / Dummy mode local activation
      await new Promise((resolve) => setTimeout(resolve, 650));
      const dummySub = activateDummySubscription({
        class_id: classId,
        class_name: className,
        plan,
      });
      setProcessing(false);
      navigation.navigate('PaymentSuccess', {
        transactionId: `DUMMY_TXN_${Date.now()}`,
        subscription: dummySub,
        className,
        planName: plan.name || 'Demo Curriculum Pass',
        amount: planPrice,
        startDate: dummySub.start_date,
        endDate: dummySub.end_date,
      });
    } catch (err) {
      setProcessing(false);
      const dummySub = activateDummySubscription({
        class_id: classId,
        class_name: className,
        plan,
      });
      navigation.navigate('PaymentSuccess', {
        transactionId: `DUMMY_TXN_${Date.now()}`,
        subscription: dummySub,
        className,
        planName: plan.name || 'Demo Curriculum Pass',
        amount: planPrice,
        startDate: dummySub.start_date,
        endDate: dummySub.end_date,
      });
    }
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
          <View style={styles.navRow}>
            <TouchableOpacity
              style={[
                styles.navBtn,
                isSmallPhone && { width: 36, height: 36, borderRadius: 18 },
              ]}
              onPress={() => navigation.goBack()}
              activeOpacity={0.8}
              disabled={processing}
              accessibilityLabel="Go back"
            >
              <Icon name="arrow-back" size={isSmallPhone ? 20 : 22} color="#FFFFFF" />
            </TouchableOpacity>

            <View style={styles.navTitleCenter}>
              <View style={styles.stepIndicatorRow}>
                <View style={styles.stepDotActive} />
                <Text style={styles.stepText}>STEP 3 OF 3: FINAL REVIEW</Text>
              </View>
              <Text
                style={[
                  styles.headerTitle,
                  isSmallPhone && { fontSize: 18 },
                  isTablet && { fontSize: 24 },
                ]}
              >
                Secure Checkout
              </Text>
            </View>

            <View style={styles.secureHeaderBadge}>
              <Icon name="flask" size={14} color="#FDE047" />
              <Text style={styles.secureBadgeText}>DEMO</Text>
            </View>
          </View>
        </View>
      </LinearGradient>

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
        <View style={[styles.contentWrapper, { maxWidth: containerMaxWidth }]}>
          {/* Dummy Payment Notice Banner */}
          <View
            style={{
              backgroundColor: '#F5F3FF',
              borderRadius: 18,
              paddingVertical: 10,
              paddingHorizontal: 14,
              borderWidth: 1.5,
              borderColor: '#C4B5FD',
              marginBottom: 14,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <View
              style={{
                width: 34,
                height: 34,
                borderRadius: 17,
                backgroundColor: '#EDE9FE',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={{ fontSize: 17 }}>🧪</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 13, fontWeight: '900', color: '#5B21B6' }}>
                Dummy / Test Payment Mode Active
              </Text>
              <Text style={{ fontSize: 11.5, fontWeight: '600', color: '#6D28D9', marginTop: 1 }}>
                No real money will be charged · Instant test unlock!
              </Text>
            </View>
          </View>

          {/* Ticket / Receipt Styled Order Summary Card */}
          <View style={[styles.ticketCard, isSmallPhone && { padding: 14 }]}>
            {/* Ticket Header */}
            <View style={styles.ticketHeader}>
              <View style={[styles.classColorChip, { backgroundColor: classColor }]}>
                <Text style={styles.classColorChipText}>{className}</Text>
              </View>
              <View style={styles.durationPill}>
                <Icon name="calendar-outline" size={12} color="#6C48DF" />
                <Text style={styles.durationPillText}>{planDays} Days Access</Text>
              </View>
            </View>

            <Text style={[styles.ticketPlanTitle, isSmallPhone && { fontSize: 16 }]}>
              {plan.name || 'Full Curriculum Plan'}
            </Text>
            <Text style={styles.ticketSubtitle}>
              Unlock all chapters, quizzes, animated videos and certificates
            </Text>

            {/* Dotted Perforation Line */}
            <View style={styles.dottedDividerRow}>
              <View style={styles.dottedCutoutLeft} />
              <View style={styles.dottedLine} />
              <View style={styles.dottedCutoutRight} />
            </View>

            {/* Price Line Items */}
            <View style={styles.billItemsArea}>
              <View style={styles.billRow}>
                <Text style={[styles.billLabel, isSmallPhone && { fontSize: 12 }]}>
                  Curriculum Subscription
                </Text>
                <Text style={[styles.billValue, isSmallPhone && { fontSize: 13 }]}>₹{planPrice}</Text>
              </View>

              <View style={styles.billRow}>
                <Text style={[styles.billLabel, isSmallPhone && { fontSize: 12 }]}>
                  Ad-Free Child Safety Shield
                </Text>
                <Text style={[styles.billFreeTag, isSmallPhone && { fontSize: 11 }]}>FREE</Text>
              </View>

              <View style={styles.billRow}>
                <Text style={[styles.billLabel, isSmallPhone && { fontSize: 12 }]}>
                  GST / Govt. Taxes
                </Text>
                <Text style={[styles.billIncludedTag, isSmallPhone && { fontSize: 11 }]}>
                  Included (₹0)
                </Text>
              </View>

              <View style={styles.solidDivider} />

              <View style={styles.grandTotalRow}>
                <View>
                  <Text style={[styles.grandTotalLabel, isSmallPhone && { fontSize: 14 }]}>
                    Total Amount Due
                  </Text>
                  <Text style={styles.oneTimePaymentNote}>One-time payment · No surprise fees</Text>
                </View>
                <Text
                  style={[
                    styles.grandTotalValue,
                    isSmallPhone && { fontSize: 22 },
                    isTablet && { fontSize: 28 },
                  ]}
                >
                  ₹{planPrice}
                </Text>
              </View>
            </View>
          </View>

          {/* Student Profile Linking Card */}
          <View style={[styles.studentCard, isSmallPhone && { padding: 12 }]}>
            <View style={styles.studentCardHeader}>
              <Icon name="person-circle-outline" size={18} color="#6C48DF" />
              <Text style={styles.studentCardTitle}>Linked Learner Account</Text>
            </View>

            <View style={styles.studentRow}>
              <View
                style={[
                  styles.studentAvatar,
                  isSmallPhone && { width: 38, height: 38, borderRadius: 19 },
                ]}
              >
                <Text style={[styles.avatarInitial, isSmallPhone && { fontSize: 16 }]}>
                  {user?.name ? user.name.charAt(0).toUpperCase() : 'S'}
                </Text>
              </View>
              <View style={styles.studentInfoCol}>
                <Text
                  style={[styles.studentName, isSmallPhone && { fontSize: 14 }]}
                  numberOfLines={1}
                >
                  {user?.name || 'Kahaniland Student'}
                </Text>
                <Text style={[styles.studentContact, isSmallPhone && { fontSize: 11 }]}>
                  {user?.phone || user?.email || 'Logged In Account'}
                </Text>
              </View>
              <View style={styles.verifiedBadge}>
                <Icon name="checkmark-circle" size={14} color="#10B981" />
                <Text style={styles.verifiedBadgeText}>Active</Text>
              </View>
            </View>
          </View>

          {/* Payment Method Selector */}
          <View style={[styles.methodsCard, isSmallPhone && { padding: 14 }]}>
            <View style={styles.methodsHeader}>
              <Icon name="card-outline" size={18} color="#6C48DF" />
              <Text style={styles.methodsTitle}>Select Payment Method</Text>
            </View>

            <View style={styles.methodsList}>
              {PAYMENT_METHODS.map((method, index) => {
                const isSelected = selectedMethod === method.id;

                return (
                  <FadeSlideIn key={method.id} delay={index * 45} offsetY={10}>
                  <AnimatedPressable
                    activeOpacity={0.88}
                    scaleTo={0.97}
                    style={[
                      styles.methodItem,
                      isSmallPhone && { padding: 10 },
                      isSelected && styles.methodItemSelected,
                    ]}
                    onPress={() => setSelectedMethod(method.id)}
                    disabled={processing}
                  >
                    <View
                      style={[
                        styles.radioCircle,
                        isSmallPhone && { width: 18, height: 18, borderRadius: 9, marginRight: 8 },
                        isSelected && styles.radioCircleActive,
                      ]}
                    >
                      {isSelected && <View style={styles.radioInnerDot} />}
                    </View>

                    <View
                      style={[
                        styles.methodIconBox,
                        { backgroundColor: `${method.color}15` },
                        isSmallPhone && { width: 34, height: 34, borderRadius: 10, marginRight: 8 },
                      ]}
                    >
                      <Icon name={method.icon} size={isSmallPhone ? 16 : 18} color={method.color} />
                    </View>

                    <View style={styles.methodInfoCol}>
                      <View style={styles.methodTitleRow}>
                        <Text style={[styles.methodTitleText, isSmallPhone && { fontSize: 13 }]}>
                          {method.title}
                        </Text>
                        {method.badge && (
                          <View
                            style={[
                              styles.methodBadge,
                              { backgroundColor: `${method.badgeColor}20` },
                            ]}
                          >
                            <Text
                              style={[
                                styles.methodBadgeText,
                                { color: method.badgeColor },
                                isSmallPhone && { fontSize: 8.5 },
                              ]}
                            >
                              {method.badge}
                            </Text>
                          </View>
                        )}
                      </View>
                      <Text
                        style={[styles.methodSubtitleText, isSmallPhone && { fontSize: 10.5 }]}
                        numberOfLines={1}
                      >
                        {method.subtitle}
                      </Text>
                    </View>
                  </AnimatedPressable>
                  </FadeSlideIn>
                );
              })}
            </View>
          </View>

          {/* Trust Guarantees */}
          <View style={styles.trustBadgesRow}>
            <View style={styles.trustBadgeItem}>
              <Icon name="shield-checkmark-outline" size={15} color="#059669" />
              <Text style={styles.trustBadgeText}>256-Bit SSL</Text>
            </View>
            <View style={styles.trustBadgeDot} />
            <View style={styles.trustBadgeItem}>
              <Icon name="flash-outline" size={15} color="#059669" />
              <Text style={styles.trustBadgeText}>Instant Unlock</Text>
            </View>
            <View style={styles.trustBadgeDot} />
            <View style={styles.trustBadgeItem}>
              <Icon name="ribbon-outline" size={15} color="#059669" />
              <Text style={styles.trustBadgeText}>Kid Safe</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Floating Bottom Pay Bar */}
      <View
        style={[
          styles.floatingBottomBar,
          { paddingBottom: bottomBarPaddingBottom },
        ]}
      >
        <View style={[styles.bottomBarContainer, { maxWidth: containerMaxWidth }]}>
          <View style={styles.bottomPriceCol}>
            <Text style={[styles.bottomPayLabel, isSmallPhone && { fontSize: 10.5 }]}>
              Payable Now
            </Text>
            <Text
              style={[
                styles.bottomPayPrice,
                isSmallPhone && { fontSize: 21 },
                isTablet && { fontSize: 26 },
              ]}
            >
              ₹{planPrice}
            </Text>
          </View>

          <AnimatedPressable
            style={[
              styles.payButton,
              isSmallPhone && { paddingVertical: 11, paddingHorizontal: 16, gap: 6 },
              processing && styles.payButtonDisabled,
            ]}
            scaleTo={0.95}
            onPress={handlePay}
            disabled={processing}
            activeOpacity={0.88}
            accessibilityLabel={`Pay Rupees ${planPrice} and start learning`}
          >
            {processing ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <>
                <Icon name="sparkles" size={isSmallPhone ? 15 : 17} color="#FFFFFF" />
                <Text
                  style={[
                    styles.payButtonText,
                    isSmallPhone && { fontSize: 13.5 },
                    isTablet && { fontSize: 16 },
                  ]}
                >
                  Complete Dummy Payment 🚀
                </Text>
              </>
            )}
          </AnimatedPressable>
        </View>
      </View>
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
    maxWidth: 800,
    width: '100%',
    alignSelf: 'center',
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
    marginHorizontal: 12,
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
  secureHeaderBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 10,
  },
  secureBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 16,
  },
  contentWrapper: {
    width: '100%',
    alignSelf: 'center',
  },
  ticketCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 18,
    borderWidth: 1.5,
    borderColor: '#ECE4F8',
    elevation: 3,
    shadowColor: '#28135C',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  ticketHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  classColorChip: {
    paddingHorizontal: 12,
    paddingVertical: 4.5,
    borderRadius: 10,
  },
  classColorChipText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
  },
  durationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F3EEFB',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
  },
  durationPillText: {
    color: '#6C48DF',
    fontSize: 11,
    fontWeight: '700',
  },
  ticketPlanTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#28135C',
    includeFontPadding: false,
  },
  ticketSubtitle: {
    fontSize: 12,
    color: '#6C5896',
    marginTop: 3,
    fontWeight: '500',
  },
  dottedDividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 14,
    position: 'relative',
  },
  dottedCutoutLeft: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#F5F2FC',
    marginLeft: -25,
  },
  dottedLine: {
    flex: 1,
    height: 1,
    borderStyle: 'dashed',
    borderWidth: 1,
    borderColor: '#D8CCE8',
    marginHorizontal: 8,
  },
  dottedCutoutRight: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#F5F2FC',
    marginRight: -25,
  },
  billItemsArea: {},
  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  billLabel: {
    fontSize: 13,
    color: '#6C5896',
    fontWeight: '500',
  },
  billValue: {
    fontSize: 13.5,
    color: '#28135C',
    fontWeight: '700',
  },
  billFreeTag: {
    fontSize: 11.5,
    color: '#10B981',
    fontWeight: '900',
  },
  billIncludedTag: {
    fontSize: 11.5,
    color: '#059669',
    fontWeight: '700',
  },
  solidDivider: {
    height: 1,
    backgroundColor: '#F3EEFB',
    marginVertical: 12,
  },
  grandTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  grandTotalLabel: {
    fontSize: 15,
    fontWeight: '900',
    color: '#28135C',
    includeFontPadding: false,
  },
  oneTimePaymentNote: {
    fontSize: 11,
    color: '#6C5896',
    marginTop: 1,
  },
  grandTotalValue: {
    fontSize: 25,
    fontWeight: '900',
    color: '#10B981',
    includeFontPadding: false,
  },
  studentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    marginTop: 14,
    borderWidth: 1.5,
    borderColor: '#ECE4F8',
    elevation: 2,
    shadowColor: '#28135C',
    shadowOpacity: 0.05,
    shadowRadius: 6,
  },
  studentCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 10,
  },
  studentCardTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#28135C',
  },
  studentRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  studentAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#EDE9FE',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarInitial: {
    fontSize: 18,
    fontWeight: '900',
    color: '#6C48DF',
  },
  studentInfoCol: {
    flex: 1,
  },
  studentName: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#28135C',
    includeFontPadding: false,
  },
  studentContact: {
    fontSize: 11.5,
    color: '#6C5896',
    marginTop: 2,
    fontWeight: '500',
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 3.5,
    borderRadius: 8,
  },
  verifiedBadgeText: {
    color: '#15803D',
    fontSize: 10.5,
    fontWeight: '800',
  },
  methodsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    marginTop: 14,
    borderWidth: 1.5,
    borderColor: '#ECE4F8',
    elevation: 2,
    shadowColor: '#28135C',
    shadowOpacity: 0.05,
    shadowRadius: 6,
  },
  methodsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  methodsTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#28135C',
  },
  methodsList: {
    gap: 10,
  },
  methodItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#ECE4F8',
    backgroundColor: '#FFFFFF',
  },
  methodItemSelected: {
    borderColor: '#6C48DF',
    backgroundColor: '#FAF7FF',
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#C4B5FD',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  radioCircleActive: {
    borderColor: '#6C48DF',
    backgroundColor: '#EDE9FE',
  },
  radioInnerDot: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
    backgroundColor: '#6C48DF',
  },
  methodIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  methodInfoCol: {
    flex: 1,
  },
  methodTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  methodTitleText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#28135C',
    includeFontPadding: false,
  },
  methodBadge: {
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 6,
  },
  methodBadgeText: {
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  methodSubtitleText: {
    fontSize: 11,
    color: '#6C5896',
    marginTop: 2,
    fontWeight: '500',
  },
  trustBadgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 14,
    flexWrap: 'wrap',
  },
  trustBadgeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  trustBadgeText: {
    fontSize: 11.5,
    color: '#047857',
    fontWeight: '700',
  },
  trustBadgeDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#A7F3D0',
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
  bottomPayLabel: {
    fontSize: 11,
    color: '#6C5896',
    fontWeight: '700',
  },
  bottomPayPrice: {
    fontSize: 23,
    fontWeight: '900',
    color: '#10B981',
    includeFontPadding: false,
  },
  payButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#10B981',
    paddingVertical: 13,
    paddingHorizontal: 22,
    borderRadius: 16,
    gap: 8,
    elevation: 4,
    shadowColor: '#10B981',
    shadowOpacity: 0.35,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  payButtonDisabled: {
    backgroundColor: '#6EE7B7',
  },
  payButtonText: {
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
