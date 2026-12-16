// KahanilandApp/src/screens/Subscription/PaymentSuccessScreen.jsx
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
import {
  AnimatedPressable,
  CelebrationConfetti,
  FadeSlideIn,
  PulseView,
} from '../../components/AnimatedUI';

const CLASS_ROUTE_MAP = {
  'Nursery': 'NurseryHome',
  'LKG': 'LkgHome',
  'UKG': 'UkgHome',
  'Class 1': 'Class1Home',
  'Class 2': 'Class2Home',
  'Class 3': 'Class3Home',
  'Class 4': 'Class4Home',
  'Class 5': 'Class5Home',
};

export default function PaymentSuccessScreen({ route, navigation }) {
  const {
    transactionId = `TXN_${Date.now()}`,
    className = 'Curriculum Class',
    planName = 'Learning Plan',
    amount = 99,
    startDate = new Date().toISOString(),
    endDate = null,
  } = route.params || {};

  const { width } = useWindowDimensions();
  const { top: topInset, bottom: bottomInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();

  const isSmallPhone = width < 360;
  const isTablet = width >= 768;

  const topSafeArea = Math.max(topInset + 8, Platform.OS === 'ios' ? 56 : (StatusBar.currentHeight || 20) + 16);
  const horizontalPadding = isTablet ? 24 : isSmallPhone ? 12 : 16;
  const containerMaxWidth = 720;

  const formattedEndDate = endDate
    ? new Date(endDate).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : 'Active';

  const classScreen = CLASS_ROUTE_MAP[className] || 'Main';

  const handleStartLearning = () => {
    try {
      navigation.navigate(classScreen);
    } catch (e) {
      navigation.navigate('Main');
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

      {/* Top Celebration Hero Header */}
      <LinearGradient
        colors={['#059669', '#10B981', '#34D399']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.heroBanner, { minHeight: headerMinHeight, paddingTop: headerPaddingTop},
          isSmallPhone && { paddingBottom: headerPaddingBottom},
        ]}
      >
        <View style={[styles.heroContainer, { maxWidth: containerMaxWidth }]}>
          {/* Glowing Checkmark Badge */}
          <PulseView minScale={0.97} maxScale={1.06} duration={1400}>
          <View
            style={[
              styles.checkOuterRing,
              isSmallPhone && { width: 70, height: 70, borderRadius: 35 },
              isTablet && { width: 96, height: 96, borderRadius: 48 },
            ]}
          >
            <View
              style={[
                styles.checkInnerCircle,
                isSmallPhone && { width: 56, height: 56, borderRadius: 28 },
                isTablet && { width: 78, height: 78, borderRadius: 39 },
              ]}
            >
              <Icon
                name="checkmark-done"
                size={isSmallPhone ? 30 : isTablet ? 46 : 38}
                color="#059669"
              />
            </View>
          </View>
          </PulseView>

          <Text
            style={[
              styles.heroHeading,
              isSmallPhone && { fontSize: 20 },
              isTablet && { fontSize: 28 },
            ]}
          >
            Payment Successful! 🎉
          </Text>
          <Text
            style={[
              styles.heroSubtitle,
              isSmallPhone && { fontSize: 12, lineHeight: 17 },
              isTablet && { fontSize: 15, lineHeight: 22 },
            ]}
          >
            Welcome to {className}! Your access pass is active and all learning adventures are unlocked.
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
          {/* Digital Membership Pass Card */}
          <FadeSlideIn offsetY={16} duration={340}>
          <View style={[styles.passCard, isSmallPhone && { padding: 14 }]}>
            <View style={styles.passTopRow}>
              <View>
                <Text style={styles.passBrandTag}>KAHANILAND OFFICIAL PASS</Text>
                <Text
                  style={[
                    styles.passClassTitle,
                    isSmallPhone && { fontSize: 17 },
                    isTablet && { fontSize: 22 },
                  ]}
                >
                  {className}
                </Text>
              </View>
              <View style={styles.activeSealPill}>
                <Icon name="shield-checkmark" size={13} color="#FFFFFF" />
                <Text style={styles.activeSealText}>ACTIVE</Text>
              </View>
            </View>

            <View style={styles.passDottedSeparator} />

            <View style={styles.passDetailsList}>
              <View style={styles.passDetailRow}>
                <Text style={[styles.detailLabel, isSmallPhone && { fontSize: 12 }]}>Subscribed Plan</Text>
                <Text style={[styles.detailValue, isSmallPhone && { fontSize: 12 }]}>{planName}</Text>
              </View>

              <View style={styles.passDetailRow}>
                <Text style={[styles.detailLabel, isSmallPhone && { fontSize: 12 }]}>Amount Paid</Text>
                <Text style={[styles.amountValueText, isSmallPhone && { fontSize: 15 }]}>
                  ₹{amount} (Paid)
                </Text>
              </View>

              <View style={styles.passDetailRow}>
                <Text style={[styles.detailLabel, isSmallPhone && { fontSize: 12 }]}>Valid Until</Text>
                <Text style={[styles.expiryValueText, isSmallPhone && { fontSize: 12 }]}>
                  {formattedEndDate}
                </Text>
              </View>

              <View style={styles.passDetailRow}>
                <Text style={[styles.detailLabel, isSmallPhone && { fontSize: 12 }]}>Transaction ID</Text>
                <Text
                  style={[
                    styles.txnValueText,
                    isSmallPhone && { fontSize: 10 },
                    { maxWidth: '58%', textAlign: 'right' },
                  ]}
                  numberOfLines={1}
                  ellipsizeMode="middle"
                >
                  {transactionId}
                </Text>
              </View>
            </View>
          </View>
          </FadeSlideIn>

          {/* Quick Explorer Section */}
          <FadeSlideIn delay={90} offsetY={14} duration={320}>
          <View style={[styles.quickExploreCard, isSmallPhone && { padding: 14 }]}>
            <Text
              style={[
                styles.quickExploreTitle,
                isSmallPhone && { fontSize: 14 },
                isTablet && { fontSize: 17 },
              ]}
            >
              🌟 Recommended in {className}:
            </Text>

            <View style={styles.exploreItemsList}>
              <View style={styles.exploreRow}>
                <View style={[styles.exploreIconBox, { backgroundColor: '#EDE9FE' }]}>
                  <Icon name="book" size={16} color="#6C48DF" />
                </View>
                <View style={styles.exploreTextCol}>
                  <Text style={styles.exploreItemName}>Animated Stories Library</Text>
                  <Text style={styles.exploreItemSub}>Moral tales & read-along storybooks</Text>
                </View>
              </View>

              <View style={styles.exploreRow}>
                <View style={[styles.exploreIconBox, { backgroundColor: '#FCE7F3' }]}>
                  <Icon name="videocam" size={16} color="#EC4899" />
                </View>
                <View style={styles.exploreTextCol}>
                  <Text style={styles.exploreItemName}>Curriculum Video Lessons</Text>
                  <Text style={styles.exploreItemSub}>Concept explanation & cheerful rhymes</Text>
                </View>
              </View>

              <View style={styles.exploreRow}>
                <View style={[styles.exploreIconBox, { backgroundColor: '#CFFAFE' }]}>
                  <Icon name="game-controller" size={16} color="#06B6D4" />
                </View>
                <View style={styles.exploreTextCol}>
                  <Text style={styles.exploreItemName}>Interactive Quizzes & Stars</Text>
                  <Text style={styles.exploreItemSub}>Earn rewards after every lesson</Text>
                </View>
              </View>
            </View>
          </View>
          </FadeSlideIn>

          {/* Action CTAs */}
          <AnimatedPressable
            style={[
              styles.primaryLaunchBtn,
              isSmallPhone && { paddingVertical: 12, gap: 6 },
            ]}
            scaleTo={0.96}
            onPress={handleStartLearning}
            activeOpacity={0.88}
            accessibilityLabel={`Launch ${className} Lessons`}
          >
            <Icon name="rocket" size={isSmallPhone ? 18 : 20} color="#FFFFFF" />
            <Text
              style={[
                styles.primaryLaunchBtnText,
                isSmallPhone && { fontSize: 14 },
                isTablet && { fontSize: 17 },
              ]}
            >
              Start Learning in {className} 🚀
            </Text>
          </AnimatedPressable>

          <AnimatedPressable
            style={[
              styles.secondaryPassesBtn,
              isSmallPhone && { paddingVertical: 11, gap: 6 },
            ]}
            scaleTo={0.96}
            onPress={() => navigation.navigate('MySubscriptions')}
            activeOpacity={0.88}
            accessibilityLabel="View All My Subscriptions"
          >
            <Icon name="bookmarks-outline" size={isSmallPhone ? 16 : 18} color="#6C48DF" />
            <Text
              style={[
                styles.secondaryPassesBtnText,
                isSmallPhone && { fontSize: 13 },
                isTablet && { fontSize: 15 },
              ]}
            >
              View My Passes & Subscriptions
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
      <CelebrationConfetti active={true} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ECE4FF',
  },
  heroBanner: {
    paddingBottom: 28,
    paddingHorizontal: 20,
    alignItems: 'center',
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    elevation: 8,
    shadowColor: '#059669',
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  heroContainer: {
    width: '100%',
    alignSelf: 'center',
    alignItems: 'center',
  },
  checkOuterRing: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  checkInnerCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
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
    fontSize: 22,
    fontWeight: '900',
    color: '#FFFFFF',
    marginBottom: 6,
    textAlign: 'center',
    includeFontPadding: false,
  },
  heroSubtitle: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.95)',
    textAlign: 'center',
    paddingHorizontal: 12,
    lineHeight: 19,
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
  passCard: {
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
    marginBottom: 16,
  },
  passTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  passBrandTag: {
    fontSize: 10,
    fontWeight: '800',
    color: '#6C48DF',
    letterSpacing: 0.8,
  },
  passClassTitle: {
    fontSize: 19,
    fontWeight: '900',
    color: '#28135C',
    marginTop: 2,
    includeFontPadding: false,
  },
  activeSealPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#10B981',
    paddingHorizontal: 10,
    paddingVertical: 4.5,
    borderRadius: 10,
  },
  activeSealText: {
    color: '#FFFFFF',
    fontSize: 10.5,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  passDottedSeparator: {
    height: 1,
    borderStyle: 'dashed',
    borderWidth: 1,
    borderColor: '#E2D9F3',
    marginVertical: 14,
  },
  passDetailsList: {
    gap: 10,
  },
  passDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: 13,
    color: '#6C5896',
    fontWeight: '500',
  },
  detailValue: {
    fontSize: 13.5,
    color: '#28135C',
    fontWeight: '700',
  },
  amountValueText: {
    fontSize: 15,
    color: '#10B981',
    fontWeight: '900',
  },
  expiryValueText: {
    fontSize: 13.5,
    color: '#28135C',
    fontWeight: '800',
  },
  txnValueText: {
    fontSize: 11,
    color: '#6C5896',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    fontWeight: '700',
  },
  quickExploreCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 18,
    borderWidth: 1.5,
    borderColor: '#ECE4F8',
    elevation: 2,
    shadowColor: '#28135C',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    marginBottom: 20,
  },
  quickExploreTitle: {
    fontSize: 15,
    fontWeight: '900',
    color: '#28135C',
    marginBottom: 12,
  },
  exploreItemsList: {
    gap: 12,
  },
  exploreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  exploreIconBox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  exploreTextCol: {
    flex: 1,
  },
  exploreItemName: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#28135C',
  },
  exploreItemSub: {
    fontSize: 11.5,
    color: '#6C5896',
    marginTop: 1,
  },
  primaryLaunchBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#6C48DF',
    paddingVertical: 14,
    borderRadius: 16,
    gap: 8,
    marginBottom: 12,
    elevation: 4,
    shadowColor: '#6C48DF',
    shadowOpacity: 0.35,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  primaryLaunchBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 0.2,
  },
  secondaryPassesBtn: {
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
  secondaryPassesBtnText: {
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
