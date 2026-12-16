import React, { useState, useCallback } from 'react';
import {View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  
  StatusBar,
  Alert} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import useScreenInsets from '../../hooks/useScreenInsets';
import { AnimatedPressable, FadeSlideIn } from '../../components/AnimatedUI';

// ------------------------------------------------------------
// 1. CONFIGURATION (FAQ Data)
// ------------------------------------------------------------
const FAQ_DATA = [
  {
    id: 1,
    question: 'How to start learning?',
    answer: 'Go to the Home tab and select a story to begin your learning journey!',
  },
  {
    id: 2,
    question: 'How to earn rewards?',
    answer: 'Complete interactive activities, quizzes, and reading challenges to earn points and badges!',
  },
  {
    id: 3,
    question: 'Is there parental control?',
    answer: 'Yes! You can set up parental controls in the "Parent Zone" section under Settings.',
  },
  {
    id: 4,
    question: 'How to invite friends?',
    answer: 'Navigate to the "Invite" option in your profile to share the app with friends and family.',
  },
  {
    id: 5,
    question: 'How to track my progress?',
    answer: 'Your learning progress is automatically tracked and visible on your Profile dashboard.',
  },
];

// Help options data
const HELP_OPTIONS = [
  {
    id: 'contact',
    icon: 'call-outline',
    title: 'Contact Us',
    subtitle: 'Phone support available',
    action: () => Alert.alert('Contact Us', 'Call us at +91-12345-67890'),
  },
  {
    id: 'chat',
    icon: 'chatbubble-outline',
    title: 'Chat With Us',
    subtitle: 'Live chat with our team',
    action: () => Alert.alert('Chat With Us', 'Chat window will open shortly.'),
  },
  {
    id: 'email',
    icon: 'mail-outline',
    title: 'Email Support',
    subtitle: 'We’ll respond within 24 hours',
    action: () => Alert.alert('Email Support', 'support@technovani.com'),
  },
  {
    id: 'report',
    icon: 'flag-outline',
    title: 'Report a Problem',
    subtitle: 'Help us improve the app',
    action: () => Alert.alert('Report a Problem', 'Please describe the issue in detail.'),
  },
];

// ------------------------------------------------------------
// 2. SUB-COMPONENT (FAQ Item)
// ------------------------------------------------------------
const FaqItem = ({ item, isExpanded, onToggle }) => (
  <AnimatedPressable scaleTo={0.97}
    style={[styles.faqItem, isExpanded && styles.faqItemExpanded]}
    onPress={onToggle}
    activeOpacity={0.7}
  >
    <View style={styles.faqQuestionRow}>
      <Text style={styles.faqQuestion}>{item.question}</Text>
      <Ionicons
        name={isExpanded ? 'chevron-up' : 'chevron-down'}
        size={20}
        color="#6C48DF"
      />
    </View>
    {isExpanded && (
      <View style={styles.faqAnswerContainer}>
        <Text style={styles.faqAnswer}>{item.answer}</Text>
      </View>
    )}
  </AnimatedPressable>
);

// ------------------------------------------------------------
// 3. SUB-COMPONENT (Help Option Item)
// ------------------------------------------------------------
const HelpOptionItem = ({ icon, title, subtitle, onPress }) => (
  <AnimatedPressable scaleTo={0.97} style={styles.helpOptionItem} onPress={onPress} activeOpacity={0.7}>
    <View style={styles.helpOptionLeft}>
      <View style={styles.helpOptionIconContainer}>
        <Ionicons name={icon} size={22} color="#6C48DF" />
      </View>
      <View style={styles.helpOptionTextContainer}>
        <Text style={styles.helpOptionTitle}>{title}</Text>
        <Text style={styles.helpOptionSubtitle}>{subtitle}</Text>
      </View>
    </View>
    <Ionicons name="chevron-forward" size={20} color="#B09AC4" />
  </AnimatedPressable>
);

// ------------------------------------------------------------
// 4. MAIN COMPONENT
// ------------------------------------------------------------
const HelpCenterScreen = ({ navigation }) => {
  const { top: topInset, bottom: bottomInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const [expandedId, setExpandedId] = useState(null);

  const toggleExpand = useCallback((id) => {
    setExpandedId((prev) => (prev === id ? null : id));
  }, []);

  const handleHelpOptionPress = (action) => {
    action();
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />
      <LinearGradient
        colors={['#ECE4FF', '#F3EEFF', '#EDE6FF']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={StyleSheet.absoluteFillObject}
        pointerEvents="none"
      />
      <View style={styles.ambientCloudTopRight} pointerEvents="none" />
      <View style={styles.ambientCloudTopLeft} pointerEvents="none" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max(bottomInset + 20, 30) }]}
      >
        {/* Header */}
        <View style={[styles.header, { minHeight: headerMinHeight, paddingTop: headerPaddingTop, marginTop: Math.max(topInset + 8, 20) , paddingBottom: headerPaddingBottom,}]}>
          {navigation?.canGoBack?.() && (
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={{ position: 'absolute', top: 16, left: 16, zIndex: 2, padding: 6, borderRadius: 20, backgroundColor: '#F8F0FF' }}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            >
              <Ionicons name="arrow-back" size={24} color="#6C48DF" />
            </TouchableOpacity>
          )}
          <View style={styles.headerIconContainer}>
            <Ionicons name="help-circle" size={32} color="#6C48DF" />
          </View>
          <Text style={styles.headerTitle}>Help Center</Text>
          <Text style={styles.headerSubtitle}>
            Find answers to commonly asked questions
          </Text>
        </View>

        {/* FAQ Section */}
        <FadeSlideIn delay={0} offsetY={12} duration={280}>
<View style={styles.section}>
          <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>
          <View style={styles.card}>
            {FAQ_DATA.map((item) => (
              <FaqItem
                key={item.id}
                item={item}
                isExpanded={expandedId === item.id}
                onToggle={() => toggleExpand(item.id)}
              />
            ))}
          </View>
        </View>
</FadeSlideIn>

        {/* Help Options Section */}
        <FadeSlideIn delay={45} offsetY={12} duration={280}>
<View style={styles.section}>
          <Text style={styles.sectionTitle}>Still need help?</Text>
          <View style={styles.card}>
            {HELP_OPTIONS.map((option) => (
              <HelpOptionItem
                key={option.id}
                icon={option.icon}
                title={option.title}
                subtitle={option.subtitle}
                onPress={() => handleHelpOptionPress(option.action)}
              />
            ))}
          </View>
        </View>
</FadeSlideIn>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.poweredBy}>Powered by TechnoVani Pvt. Ltd.</Text>
          <Text style={styles.version}>Version 2.1.0</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

// ------------------------------------------------------------
// 5. STYLES (Updated with help options)
// ------------------------------------------------------------
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#ECE4FF',
  },
  scrollContent: {
    paddingBottom: 30,
  },

  // Header
  header: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 10,
    padding: 24,
    borderRadius: 20,
    alignItems: 'center',
    shadowColor: '#6C48DF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  headerIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#F8F0FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#2D1B4E',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#A993C4',
    marginTop: 4,
    textAlign: 'center',
  },

  // Section
  section: {
    marginTop: 16,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D1B4E',
    marginBottom: 10,
    letterSpacing: 0.3,
  },

  // Card & FAQ Items
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
    overflow: 'hidden',
  },
  faqItem: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0EDF5',
  },
  faqItemExpanded: {
    borderBottomColor: 'transparent',
  },
  faqQuestionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  faqQuestion: {
    fontSize: 15,
    fontWeight: '500',
    color: '#2D1B4E',
    flex: 1,
    marginRight: 12,
  },
  faqAnswerContainer: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0EDF5',
  },
  faqAnswer: {
    fontSize: 14,
    lineHeight: 20,
    color: '#6C48DF',
  },

  // Help Option Items
  helpOptionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0EDF5',
  },
  helpOptionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  helpOptionIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F8F0FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  helpOptionTextContainer: {
    flex: 1,
  },
  helpOptionTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#2D1B4E',
  },
  helpOptionSubtitle: {
    fontSize: 13,
    color: '#A993C4',
    marginTop: 2,
  },

  // Footer
  footer: {
    marginTop: 24,
    paddingVertical: 16,
    alignItems: 'center',
  },
  poweredBy: {
    fontSize: 13,
    color: '#A993C4',
  },
  version: {
    fontSize: 11,
    color: '#C4B5D4',
    marginTop: 4,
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

export default HelpCenterScreen;