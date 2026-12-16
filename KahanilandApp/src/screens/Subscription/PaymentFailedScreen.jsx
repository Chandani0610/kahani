// KahanilandApp/src/screens/Subscription/PaymentFailedScreen.jsx
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Platform,
  useWindowDimensions,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import { useScreenInsets } from '../../hooks/useScreenInsets';
import { AnimatedPressable, FadeSlideIn } from '../../components/AnimatedUI';

export default function PaymentFailedScreen({ route, navigation }) {
  const {
    errorMessage = 'Transaction could not be completed. Please check your payment details or try another method.',
    className = 'Class',
    plan = {},
    classId = 1,
  } = route.params || {};

  const { width } = useWindowDimensions();
  const { top: topInset, bottom: bottomInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();

  const isSmallPhone = width < 360;
  const isTablet = width >= 768;

  const topSafeArea = Math.max(topInset + 8, Platform.OS === 'ios' ? 56 : (StatusBar.currentHeight || 20) + 16);
  const horizontalPadding = isTablet ? 24 : isSmallPhone ? 12 : 16;
  const containerMaxWidth = 720;

  const handleTryAgain = () => {
    navigation.navigate('Checkout', {
      classId,
      className,
      plan,
    });
  };

  const handleSelectPlan = () => {
    navigation.navigate('SelectPlan', {
      classId,
      className,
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

      {/* Top Banner */}
      <LinearGradient
        colors={['#DC2626', '#EF4444', '#F43F5E']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.heroBanner, { minHeight: headerMinHeight, paddingTop: headerPaddingTop},
          isSmallPhone && { paddingBottom: headerPaddingBottom},
        ]}
      >
        <View style={[styles.heroContainer, { maxWidth: containerMaxWidth }]}>
          <View
            style={[
              styles.iconOuterRing,
              isSmallPhone && { width: 68, height: 68, borderRadius: 34 },
              isTablet && { width: 92, height: 92, borderRadius: 46 },
            ]}
          >
            <View
              style={[
                styles.iconInnerCircle,
                isSmallPhone && { width: 54, height: 54, borderRadius: 27 },
                isTablet && { width: 74, height: 74, borderRadius: 37 },
              ]}
            >
              <Icon
                name="alert-circle"
                size={isSmallPhone ? 30 : isTablet ? 44 : 36}
                color="#DC2626"
              />
            </View>
          </View>

          <Text
            style={[
              styles.heroHeading,
              isSmallPhone && { fontSize: 19 },
              isTablet && { fontSize: 26 },
            ]}
          >
            Payment Not Completed
          </Text>
          <Text
            style={[
              styles.heroSubtitle,
              isSmallPhone && { fontSize: 11.5, lineHeight: 16 },
              isTablet && { fontSize: 14.5, lineHeight: 21 },
            ]}
          >
            Don't worry, your money is safe! If any amount was deducted, your bank will auto-refund it within 3-5 business days.
          </Text>
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingHorizontal: horizontalPadding,
            paddingBottom: Math.max(bottomInset + 24, 38),
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.contentWrapper, { maxWidth: containerMaxWidth }]}>
          {/* Transaction Notice Card */}
          <FadeSlideIn offsetY={14} duration={320}>
          <View style={[styles.detailsCard, isSmallPhone && { padding: 14 }]}>
            <View style={styles.cardHeaderRow}>
              <Icon name="receipt-outline" size={18} color="#DC2626" />
              <Text
                style={[
                  styles.detailsTitle,
                  isSmallPhone && { fontSize: 14 },
                  isTablet && { fontSize: 17 },
                ]}
              >
                Attempt Details
              </Text>
            </View>
            <View style={styles.divider} />

            <View style={styles.detailRow}>
              <Text style={[styles.detailLabel, isSmallPhone && { fontSize: 12 }]}>Curriculum Class</Text>
              <Text style={[styles.detailValueBold, isSmallPhone && { fontSize: 13 }]}>{className}</Text>
            </View>

            {plan.name && (
              <View style={styles.detailRow}>
                <Text style={[styles.detailLabel, isSmallPhone && { fontSize: 12 }]}>Selected Plan</Text>
                <Text style={[styles.detailValue, isSmallPhone && { fontSize: 12 }]}>{plan.name}</Text>
              </View>
            )}

            {plan.price && (
              <View style={styles.detailRow}>
                <Text style={[styles.detailLabel, isSmallPhone && { fontSize: 12 }]}>Amount</Text>
                <Text style={[styles.detailValuePrice, isSmallPhone && { fontSize: 14 }]}>₹{plan.price}</Text>
              </View>
            )}

            <View
              style={[
                styles.errorBox,
                isSmallPhone && { padding: 9, marginTop: 8 },
              ]}
            >
              <Icon name="information-circle" size={17} color="#DC2626" />
              <Text
                style={[
                  styles.errorText,
                  isSmallPhone && { fontSize: 11, lineHeight: 15 },
                ]}
              >
                {errorMessage}
              </Text>
            </View>
          </View>
          </FadeSlideIn>

          {/* Quick Solutions Card */}
          <FadeSlideIn delay={80} offsetY={14} duration={320}>
          <View style={[styles.tipsCard, isSmallPhone && { padding: 14 }]}>
            <View style={styles.tipsHeaderRow}>
              <Icon name="bulb-outline" size={18} color="#F59E0B" />
              <Text
                style={[
                  styles.tipsTitle,
                  isSmallPhone && { fontSize: 13.5 },
                  isTablet && { fontSize: 16 },
                ]}
              >
                Quick Solutions to Complete Access:
              </Text>
            </View>

            <View style={styles.tipItemRow}>
              <Icon name="checkmark-circle" size={15} color="#10B981" />
              <Text style={[styles.tipItemText, isSmallPhone && { fontSize: 11.5 }]}>
                Try paying via <Text style={{ fontWeight: '800' }}>UPI (PhonePe, GPay, Paytm)</Text> for instant processing.
              </Text>
            </View>

            <View style={styles.tipItemRow}>
              <Icon name="checkmark-circle" size={15} color="#10B981" />
              <Text style={[styles.tipItemText, isSmallPhone && { fontSize: 11.5 }]}>
                Ensure your internet connection is active and stable.
              </Text>
            </View>

            <View style={styles.tipItemRow}>
              <Icon name="checkmark-circle" size={15} color="#10B981" />
              <Text style={[styles.tipItemText, isSmallPhone && { fontSize: 11.5 }]}>
                Double-check your bank card expiry date and CVV if using a card.
              </Text>
            </View>
          </View>
          </FadeSlideIn>

          {/* Action Buttons */}
          <AnimatedPressable
            style={[
              styles.primaryRetryBtn,
              isSmallPhone && { paddingVertical: 12, gap: 6 },
            ]}
            scaleTo={0.96}
            onPress={handleTryAgain}
            activeOpacity={0.88}
            accessibilityLabel="Try Again"
          >
            <Icon name="refresh" size={isSmallPhone ? 17 : 19} color="#FFFFFF" />
            <Text
              style={[
                styles.primaryRetryBtnText,
                isSmallPhone && { fontSize: 14 },
                isTablet && { fontSize: 16 },
              ]}
            >
              Try Payment Again 🔄
            </Text>
          </AnimatedPressable>

          <AnimatedPressable
            style={[
              styles.secondaryChangeBtn,
              isSmallPhone && { paddingVertical: 11, gap: 6 },
            ]}
            scaleTo={0.96}
            onPress={handleSelectPlan}
            activeOpacity={0.88}
            accessibilityLabel="Choose Another Plan"
          >
            <Icon name="options-outline" size={isSmallPhone ? 16 : 18} color="#6C48DF" />
            <Text
              style={[
                styles.secondaryChangeBtnText,
                isSmallPhone && { fontSize: 13 },
                isTablet && { fontSize: 15 },
              ]}
            >
              Choose Another Plan / Duration
            </Text>
          </AnimatedPressable>

          <AnimatedPressable
            style={styles.tertiaryHomeBtn}
            scaleTo={0.96}
            onPress={() => navigation.navigate('Main')}
            activeOpacity={0.88}
            accessibilityLabel="Back to Home"
          >
            <Text style={[styles.tertiaryHomeBtnText, isSmallPhone && { fontSize: 13 }]}>
              Back to Home Screen 🏠
            </Text>
          </AnimatedPressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ECE4FF',
  },
  heroBanner: {
    paddingBottom: 26,
    paddingHorizontal: 20,
    alignItems: 'center',
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    elevation: 8,
    shadowColor: '#DC2626',
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  heroContainer: {
    width: '100%',
    alignSelf: 'center',
    alignItems: 'center',
  },
  iconOuterRing: {
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  iconInnerCircle: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  heroHeading: {
    fontSize: 21,
    fontWeight: '900',
    color: '#FFFFFF',
    marginBottom: 5,
    textAlign: 'center',
    includeFontPadding: false,
  },
  heroSubtitle: {
    fontSize: 12.5,
    color: 'rgba(255, 255, 255, 0.95)',
    textAlign: 'center',
    paddingHorizontal: 10,
    lineHeight: 18,
    fontWeight: '600',
    includeFontPadding: false,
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
  detailsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 18,
    borderWidth: 1.5,
    borderColor: '#ECE4F8',
    elevation: 3,
    shadowColor: '#28135C',
    shadowOpacity: 0.06,
    shadowRadius: 6,
    marginBottom: 16,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailsTitle: {
    fontSize: 15,
    fontWeight: '900',
    color: '#28135C',
    includeFontPadding: false,
  },
  divider: {
    height: 1,
    backgroundColor: '#F3EEFB',
    marginVertical: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 13,
    color: '#6C5896',
    fontWeight: '500',
  },
  detailValue: {
    fontSize: 13,
    color: '#28135C',
    fontWeight: '600',
  },
  detailValueBold: {
    fontSize: 14,
    color: '#28135C',
    fontWeight: '800',
  },
  detailValuePrice: {
    fontSize: 15,
    color: '#DC2626',
    fontWeight: '800',
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FEF2F2',
    borderRadius: 12,
    padding: 12,
    marginTop: 10,
    gap: 8,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  errorText: {
    flex: 1,
    fontSize: 12,
    color: '#B91C1C',
    lineHeight: 16,
    fontWeight: '600',
  },
  tipsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 18,
    borderWidth: 1.5,
    borderColor: '#ECE4F8',
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#28135C',
    shadowOpacity: 0.05,
    shadowRadius: 6,
  },
  tipsHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  tipsTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#28135C',
  },
  tipItemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginTop: 8,
  },
  tipItemText: {
    flex: 1,
    fontSize: 12,
    color: '#4B3F72',
    lineHeight: 17,
    fontWeight: '500',
  },
  primaryRetryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#DC2626',
    paddingVertical: 14,
    borderRadius: 16,
    gap: 8,
    marginBottom: 12,
    elevation: 4,
    shadowColor: '#DC2626',
    shadowOpacity: 0.35,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  primaryRetryBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 0.2,
  },
  secondaryChangeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 13,
    borderRadius: 16,
    gap: 8,
    borderWidth: 1.5,
    borderColor: '#6C48DF',
    marginBottom: 12,
  },
  secondaryChangeBtnText: {
    color: '#6C48DF',
    fontSize: 14,
    fontWeight: '800',
  },
  tertiaryHomeBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
  },
  tertiaryHomeBtnText: {
    color: '#6C5896',
    fontSize: 14,
    fontWeight: '700',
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
