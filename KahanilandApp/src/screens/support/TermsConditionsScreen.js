// ============================================================================
//  TermsConditionsScreen.js
//  KahaniLand — Terms & Conditions
// ============================================================================

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import useScreenInsets from '../../hooks/useScreenInsets';
import { AnimatedPressable, FadeSlideIn } from '../../components/AnimatedUI';

const KEY_PROMISES = [
  { icon: 'sparkles', color: '#7C3AED', bg: '#EDE9FE', title: 'Family Safe', desc: 'Curated for children' },
  { icon: 'refresh-circle', color: '#059669', bg: '#DCFCE7', title: 'Cancel Anytime', desc: 'No hidden conditions' },
  { icon: 'shield', color: '#0284C7', bg: '#E0F2FE', title: 'Safe Content', desc: '100% wholesome learning' },
  { icon: 'help-buoy', color: '#D97706', bg: '#FEF3C7', title: 'Parent Care', desc: 'Prompt support help' },
];

const TERMS_SECTIONS = [
  {
    id: 'acceptance',
    icon: 'checkmark-circle',
    iconColor: '#059669',
    iconBg: '#DCFCE7',
    title: '1. Agreement & Acceptance of Terms',
    content:
      'Welcome to KahaniLand. By downloading, accessing, or using the KahaniLand mobile application or related services, you (as a parent or legal guardian) agree to be bound by these Terms and Conditions on behalf of yourself and your family. If you do not agree with any portion of these terms, please discontinue use of the app.',
  },
  {
    id: 'supervision',
    icon: 'people',
    iconColor: '#7C3AED',
    iconBg: '#EDE9FE',
    title: '2. Parental Supervision & Account Setup',
    content:
      'KahaniLand is an educational entertainment app created for young children under adult supervision:',
    bullets: [
      'Accounts, subscriptions, and settings must be created and managed by an adult parent or legal guardian.',
      'Parents are responsible for setting healthy screen-time limits and supervising child interactions.',
      'We provide built-in Parental Gate locks to ensure children cannot make accidental in-app purchases or navigate away from the app.',
    ],
  },
  {
    id: 'subscriptions',
    icon: 'card',
    iconColor: '#D97706',
    iconBg: '#FEF3C7',
    title: '3. Subscriptions, Payments & Coin Packs',
    content:
      'We believe in fair, clear, and transparent pricing for quality children education:',
    bullets: [
      'Subscription Plans: Premium subscriptions unlock unlimited rhymes, stories, and educational math games.',
      'Payment Processing: All payments are processed securely through Google Play Billing or authorized RBI-compliant payment gateways.',
      'Easy Cancellation: You may cancel auto-renewing subscriptions anytime directly in Google Play Subscriptions or by reaching out to support@kahaniland.com before the renewal date.',
      'Learning Coins: Virtual coins and stars earned inside games cannot be exchanged for real monetary currency and are meant for learning motivation.',
    ],
  },
  {
    id: 'ip',
    icon: 'cube',
    iconColor: '#0284C7',
    iconBg: '#E0F2FE',
    title: '4. Intellectual Property & Content Rights',
    content:
      'All materials provided in KahaniLand—including character illustrations, animated stories, voice narrations, background music, educational worksheets, interactive games, logos, and software code—are the intellectual property of TechnoVani Pvt. Ltd. and are protected by applicable copyright and trademark laws. You receive a personal, non-exclusive, non-transferable license strictly for family learning purposes.',
  },
  {
    id: 'conduct',
    icon: 'shield-checkmark',
    iconColor: '#DC2626',
    iconBg: '#FEE2E2',
    title: '5. Acceptable Use & Conduct',
    content:
      'To preserve a safe, secure, and reliable educational platform for all children, you agree not to:',
    bullets: [
      'Decompile, reverse-engineer, copy, or rip multimedia audio/video content from the app.',
      'Bypass parental gates, security mechanisms, or authentication tokens.',
      'Use the app or its brand trademarks for commercial distribution without explicit written consent.',
    ],
  },
  {
    id: 'availability',
    icon: 'cloud-done',
    iconColor: '#059669',
    iconBg: '#DCFCE7',
    title: '6. Service Reliability & Updates',
    content:
      'We continuously improve KahaniLand with new animated stories, phonics levels, and fun memory games. We strive for high uptime and will provide periodic software updates to enhance security and device compatibility.',
  },
  {
    id: 'contact',
    icon: 'mail',
    iconColor: '#7C3AED',
    iconBg: '#F3E8FF',
    title: '7. Legal Contact & Support Helpdesk',
    content:
      'For any questions regarding billing receipts, license terms, or partnership inquiries, our team is glad to assist you:',
    email: 'legal@kahaniland.com',
    secondaryContact: 'support@kahaniland.com',
  },
];

const TermsConditionsScreen = ({ navigation }) => {
  const { top: topInset, bottom: bottomInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right']}>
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

      {/* Top Gradient Header */}
      <LinearGradient
        colors={['#581C87', '#6D28D9', '#7C3AED']}
        style={[styles.headerBanner, { minHeight: headerMinHeight, paddingTop: headerPaddingTop, paddingBottom: headerPaddingBottom,}]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.heroDecoCircle1} />
        <View style={styles.heroDecoCircle2} />

        <View style={styles.headerTopBar}>
          <AnimatedPressable scaleTo={0.9}
            style={styles.backButton}
            onPress={() => navigation?.goBack?.()}
            activeOpacity={0.8}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
          </AnimatedPressable>

          <View style={styles.headerTitleCol}>
            <View style={styles.headerBadgeRow}>
              <View style={styles.headerTagPill}>
                <Text style={styles.headerTagText}>📜 LEGAL & SERVICE AGREEMENT</Text>
              </View>
            </View>
            <Text style={styles.headerMainTitle}>Terms & Conditions</Text>
            <Text style={styles.headerSubtitleText}>
              Transparent guidelines for the KahaniLand family
            </Text>
          </View>
        </View>
      </LinearGradient>

      {/* Main Content */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(bottomInset + 24, 40) },
        ]}
      >
        {/* Key Promises Grid */}
        <View style={styles.highlightsGrid}>
          {KEY_PROMISES.map((item, idx) => (
            <View key={idx} style={styles.highlightCard}>
              <View style={[styles.highlightIconBox, { backgroundColor: item.bg }]}>
                <Ionicons name={item.icon} size={18} color={item.color} />
              </View>
              <Text style={styles.highlightTitle}>{item.title}</Text>
              <Text style={styles.highlightDesc}>{item.desc}</Text>
            </View>
          ))}
        </View>

        {/* Intro Card */}
        <View style={styles.introCard}>
          <Text style={styles.introBadge}>⚖️ TRANSPARENT & FAIR PROMISE</Text>
          <Text style={styles.introText}>
            These Terms define our mutual commitments to keep KahaniLand a safe, high-quality, and delightful learning destination for young children.
          </Text>
        </View>

        {/* Structured Sections */}
        <FadeSlideIn delay={0} offsetY={12} duration={280}>
<View style={styles.sectionsContainer}>
          {TERMS_SECTIONS.map((sec, idx) => (
            <FadeSlideIn key={sec.id} delay={0} offsetY={12} duration={280}>
<View style={styles.sectionCard}>
              <View style={styles.sectionTitleRow}>
                <View style={[styles.sectionIconBadge, { backgroundColor: sec.iconBg }]}>
                  <Ionicons name={sec.icon} size={18} color={sec.iconColor} />
                </View>
                <Text style={styles.sectionTitle}>{sec.title}</Text>
              </View>

              <Text style={styles.paragraphText}>{sec.content}</Text>

              {/* Bullet list if available */}
              {sec.bullets && (
                <View style={styles.bulletList}>
                  {sec.bullets.map((bText, bIdx) => (
                    <View key={bIdx} style={styles.bulletRow}>
                      <View style={styles.bulletDot} />
                      <Text style={styles.bulletText}>{bText}</Text>
                    </View>
                  ))}
                </View>
              )}

              {/* Email Pill if present */}
              {sec.email && (
                <View style={styles.emailPillContainer}>
                  <View style={styles.emailPill}>
                    <Ionicons name="mail" size={16} color="#7C3AED" style={{ marginRight: 8 }} />
                    <Text style={styles.emailPillText}>{sec.email}</Text>
                  </View>
                </View>
              )}
            </View>
</FadeSlideIn>
          ))}
        </View>
</FadeSlideIn>

        {/* Last Updated Card */}
        <View style={styles.updateCard}>
          <Ionicons name="calendar-outline" size={16} color="#64748B" style={{ marginRight: 6 }} />
          <Text style={styles.updateCardText}>
            Effective Date: January 2026 • Version 1.6.5
          </Text>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.poweredBy}>Crafted with ❤️ by TechnoVani Pvt. Ltd.</Text>
          <Text style={styles.version}>KahaniLand App Version 1.6.5</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default TermsConditionsScreen;

// ============================================================================
//  STYLES
// ============================================================================
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#ECE4FF',
  },

  // Header Banner
  headerBanner: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    overflow: 'hidden',
    position: 'relative',
  },
  heroDecoCircle1: {
    position: 'absolute',
    top: -40,
    right: -40,
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  heroDecoCircle2: {
    position: 'absolute',
    bottom: -30,
    left: 20,
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  headerTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  headerTitleCol: {
    flex: 1,
  },
  headerBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  headerTagPill: {
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
  },
  headerTagText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#F3E8FF',
    letterSpacing: 0.5,
  },
  headerMainTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.3,
  },
  headerSubtitleText: {
    fontSize: 12,
    color: '#E9D5FF',
    marginTop: 2,
    fontWeight: '500',
  },

  // Scroll Content
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },

  // Highlights Grid
  highlightsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 16,
    gap: 8,
  },
  highlightCard: {
    width: '48.5%',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 12,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
  },
  highlightIconBox: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  highlightTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1E293B',
    marginBottom: 2,
  },
  highlightDesc: {
    fontSize: 11,
    color: '#64748B',
    lineHeight: 15,
  },

  // Intro Card
  introCard: {
    backgroundColor: '#FAF5FF',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E9D5FF',
    marginBottom: 16,
  },
  introBadge: {
    fontSize: 11,
    fontWeight: '800',
    color: '#7C3AED',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  introText: {
    fontSize: 13,
    color: '#4C1D95',
    lineHeight: 20,
    fontWeight: '500',
  },

  // Sections
  sectionsContainer: {
    gap: 12,
  },
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionIconBadge: {
    width: 32,
    height: 32,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  sectionTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#0F172A',
    flex: 1,
    letterSpacing: -0.2,
  },
  paragraphText: {
    fontSize: 13,
    lineHeight: 21,
    color: '#475569',
  },

  // Bullets
  bulletList: {
    marginTop: 10,
    gap: 8,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  bulletDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#7C3AED',
    marginTop: 7,
    marginRight: 10,
  },
  bulletText: {
    fontSize: 12.5,
    lineHeight: 19,
    color: '#334155',
    flex: 1,
  },

  // Email Pill
  emailPillContainer: {
    marginTop: 14,
  },
  emailPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3E8FF',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: '#D8B4FE',
  },
  emailPillText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#6D28D9',
  },

  // Update Card
  updateCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginTop: 16,
  },
  updateCardText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '600',
  },

  // Footer
  footer: {
    alignItems: 'center',
    marginTop: 18,
    paddingBottom: 10,
  },
  poweredBy: {
    fontSize: 12,
    color: '#94A3B8',
    fontWeight: '500',
  },
  version: {
    fontSize: 11,
    color: '#CBD5E1',
    marginTop: 3,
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