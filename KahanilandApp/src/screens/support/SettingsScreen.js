// ============================================================================
//  SettingsScreen.js
//  KahaniLand — App Settings & Audio Preferences
// ============================================================================

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  StatusBar,
  Modal,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import useScreenInsets from '../../hooks/useScreenInsets';
import { AnimatedPressable, FadeSlideIn } from '../../components/AnimatedUI';
import { useAuth } from '../../context/AuthContext';
import { useSubscription } from '../../context/SubscriptionContext';
import safeStorage from '../../utils/storage';
import { setSoundEnabled, isSoundEnabled } from '../../utils/SoundHelper';

const TIME_LIMIT_OPTIONS = [30, 45, 60, 90, 120];
const LANGUAGE_OPTIONS = [
  { code: 'en', label: 'English', native: 'English', flag: '🇬🇧' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी', flag: '🇮🇳' },
];

const SETTINGS_STORAGE_KEY = '@kahaniland_settings_preferences';

export default function SettingsScreen({ navigation }) {
  const { width } = useWindowDimensions();
  const { top: topInset, bottom: bottomInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const { user } = useAuth();
  const { subscriptions } = useSubscription();

  // Screen breakpoints
  const isSmallPhone = width < 360;
  const isTablet = width >= 768;
  const containerMaxWidth = 820;
  const horizontalPadding = isTablet ? 24 : isSmallPhone ? 12 : 16;

  // Settings State
  const [preferences, setPreferences] = useState({
    sound: true,
    bgMusic: true,
    voiceNarration: true,
    screenTime: true,
    notifications: true,
  });

  const [dailyLimit, setDailyLimit] = useState(60);
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const [timeModalVisible, setTimeModalVisible] = useState(false);
  const [langModalVisible, setLangModalVisible] = useState(false);

  // Load persisted settings on mount
  useEffect(() => {
    let isMounted = true;
    const loadSettings = async () => {
      try {
        const raw = await safeStorage.getItem(SETTINGS_STORAGE_KEY);
        if (raw && isMounted) {
          const parsed = JSON.parse(raw);
          if (parsed.preferences) setPreferences(parsed.preferences);
          if (parsed.dailyLimit) setDailyLimit(parsed.dailyLimit);
          if (parsed.selectedLanguage) setSelectedLanguage(parsed.selectedLanguage);
          if (parsed.preferences?.sound !== undefined) {
            setSoundEnabled(parsed.preferences.sound);
          }
        } else {
          const soundOn = isSoundEnabled();
          setPreferences((prev) => ({ ...prev, sound: soundOn }));
        }
      } catch (err) {
        console.warn('[SettingsScreen] Failed to load preferences:', err?.message);
      }
    };
    loadSettings();
    return () => {
      isMounted = false;
    };
  }, []);

  // Save settings helper
  const savePreferencesToStorage = async (newPrefs, newLimit, newLang) => {
    try {
      await safeStorage.setItem(
        SETTINGS_STORAGE_KEY,
        JSON.stringify({
          preferences: newPrefs,
          dailyLimit: newLimit !== undefined ? newLimit : dailyLimit,
          selectedLanguage: newLang !== undefined ? newLang : selectedLanguage,
        })
      );
    } catch (_) {}
  };

  const handleToggle = useCallback(
    (key) => {
      setPreferences((prev) => {
        const updated = { ...prev, [key]: !prev[key] };
        if (key === 'sound') {
          setSoundEnabled(updated.sound);
        }
        savePreferencesToStorage(updated, dailyLimit, selectedLanguage);
        return updated;
      });
    },
    [dailyLimit, selectedLanguage]
  );

  const handleNavigation = useCallback(
    (screen, params) => {
      if (screen && navigation?.navigate) {
        try {
          navigation.navigate(screen, params);
        } catch (e) {
          console.warn(`[SettingsScreen] Navigation to "${screen}" failed:`, e?.message);
        }
      }
    },
    [navigation]
  );

  const activeClassName = useMemo(() => {
    if (subscriptions && subscriptions.length > 0) {
      const active = subscriptions.find(
        (s) => s.status === 'active' && (s.days_remaining === undefined || s.days_remaining >= 0)
      );
      if (active) return active.class_name || `Class ${active.class_id}`;
    }
    if (user?.class_level) return `Class ${user.class_level.toUpperCase()}`;
    return 'Nursery - Class 5';
  }, [subscriptions, user]);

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

      {/* Vibrant Gradient Header */}
      <LinearGradient
        colors={['#4C1D95', '#6D28D9', '#8B5CF6']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.headerBanner, { minHeight: headerMinHeight, paddingTop: headerPaddingTop,},
        ]}
      >
        <View style={[styles.headerContainer, { maxWidth: containerMaxWidth , paddingBottom: headerPaddingBottom,}]}>
          <View style={styles.headerTopBar}>
            <AnimatedPressable scaleTo={0.9}
              style={[
                styles.backButton,
                isSmallPhone && { width: 36, height: 36, borderRadius: 18 },
              ]}
              onPress={() => navigation?.goBack?.()}
              activeOpacity={0.8}
              accessibilityLabel="Go back"
            >
              <Ionicons name="arrow-back" size={isSmallPhone ? 20 : 22} color="#FFFFFF" />
            </AnimatedPressable>

            <View style={styles.headerTitleCol}>
              <View style={styles.headerBadgeRow}>
                <View style={styles.headerTagPill}>
                  <Ionicons name="settings-sharp" size={12} color="#FFEA79" />
                  <Text style={styles.headerTagText}>APP PREFERENCES</Text>
                </View>
              </View>
              <Text
                style={[
                  styles.headerMainTitle,
                  isSmallPhone && { fontSize: 18 },
                  isTablet && { fontSize: 24 },
                ]}
              >
                Settings
              </Text>
              <Text style={[styles.headerSubtitleText, isSmallPhone && { fontSize: 11 }]}>
                Audio controls, screen time & learning preferences
              </Text>
            </View>
          </View>
        </View>
      </LinearGradient>

      {/* Main Settings Scrollable Content */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingHorizontal: horizontalPadding,
            paddingBottom: Math.max(bottomInset + 28, 44),
          },
        ]}
      >
        <View style={[styles.contentWrapper, { maxWidth: containerMaxWidth }]}>
          {/* Student Profile Card */}
          <View style={[styles.profileCard, isSmallPhone && { padding: 12 }]}>
            <LinearGradient
              colors={['#FFFFFF', '#FAF5FF', '#F3E8FF']}
              style={styles.profileGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <View style={styles.avatarWrapper}>
                <LinearGradient
                  colors={['#FF9F43', '#FF5252']}
                  style={[
                    styles.avatar,
                    isSmallPhone && { width: 50, height: 50, borderRadius: 25 },
                  ]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <Text style={[styles.avatarEmoji, isSmallPhone && { fontSize: 24 }]}>🦁</Text>
                </LinearGradient>
                <View style={styles.avatarStarBadge}>
                  <Ionicons name="star" size={10} color="#FFFFFF" />
                </View>
              </View>

              <View style={styles.profileInfo}>
                <View style={styles.nameRow}>
                  <Text
                    style={[
                      styles.profileName,
                      isSmallPhone && { fontSize: 15 },
                      isTablet && { fontSize: 18 },
                    ]}
                    numberOfLines={1}
                  >
                    {user?.name || 'Little Explorer'}
                  </Text>
                  <View style={styles.gradeBadge}>
                    <Text style={styles.gradeBadgeText}>{activeClassName} 🎈</Text>
                  </View>
                </View>

                <Text
                  style={[styles.profileSub, isSmallPhone && { fontSize: 11 }]}
                  numberOfLines={1}
                >
                  {user?.email || user?.phone || 'student@kahaniland.com'}
                </Text>
              </View>

              <TouchableOpacity
                style={styles.editProfileBtn}
                onPress={() => handleNavigation('UserProfile')}
                activeOpacity={0.8}
              >
                <Ionicons name="create-outline" size={14} color="#6D28D9" />
                <Text style={styles.editProfileBtnText}>Edit</Text>
              </TouchableOpacity>
            </LinearGradient>
          </View>

          {/* ================================================================ */}
          {/* SECTION 1: AUDIO & SOUND */}
          {/* ================================================================ */}
          <FadeSlideIn delay={0} offsetY={12} duration={280}>
<View style={styles.section}>
            <View style={styles.sectionHeaderRow}>
              <View style={[styles.sectionIconBadge, { backgroundColor: '#EDE9FE' }]}>
                <Ionicons name="volume-high" size={16} color="#7C3AED" />
              </View>
              <Text style={styles.sectionTitle}>Sound & Audio</Text>
            </View>

            <View style={styles.card}>
              {/* Sound Effects */}
              <View style={styles.settingItem}>
                <View style={styles.settingLeft}>
                  <View style={[styles.itemIconCircle, { backgroundColor: '#FEF3C7' }]}>
                    <Ionicons name="musical-notes" size={18} color="#D97706" />
                  </View>
                  <View style={styles.settingTextCol}>
                    <Text style={[styles.settingName, isSmallPhone && { fontSize: 13 }]}>
                      Sound Effects & Celebrations
                    </Text>
                    <Text style={[styles.settingDesc, isSmallPhone && { fontSize: 10.5 }]}>
                      Balloon pops, coin chimes & praise sounds
                    </Text>
                  </View>
                </View>
                <Switch
                  value={preferences.sound}
                  onValueChange={() => handleToggle('sound')}
                  trackColor={{ false: '#CBD5E1', true: '#7C3AED' }}
                  thumbColor="#FFFFFF"
                />
              </View>

              {/* Background Music */}
              <View style={[styles.settingItem, styles.borderTop]}>
                <View style={styles.settingLeft}>
                  <View style={[styles.itemIconCircle, { backgroundColor: '#FCE7F3' }]}>
                    <Ionicons name="disc" size={18} color="#DB2777" />
                  </View>
                  <View style={styles.settingTextCol}>
                    <Text style={[styles.settingName, isSmallPhone && { fontSize: 13 }]}>
                      Playful Background Music
                    </Text>
                    <Text style={[styles.settingDesc, isSmallPhone && { fontSize: 10.5 }]}>
                      Gentle, calming melodies in learning games
                    </Text>
                  </View>
                </View>
                <Switch
                  value={preferences.bgMusic}
                  onValueChange={() => handleToggle('bgMusic')}
                  trackColor={{ false: '#CBD5E1', true: '#7C3AED' }}
                  thumbColor="#FFFFFF"
                />
              </View>

              {/* Voice Narration */}
              <View style={[styles.settingItem, styles.borderTop]}>
                <View style={styles.settingLeft}>
                  <View style={[styles.itemIconCircle, { backgroundColor: '#DCFCE7' }]}>
                    <Ionicons name="mic" size={18} color="#059669" />
                  </View>
                  <View style={styles.settingTextCol}>
                    <Text style={[styles.settingName, isSmallPhone && { fontSize: 13 }]}>
                      Voice Narration & Phonics
                    </Text>
                    <Text style={[styles.settingDesc, isSmallPhone && { fontSize: 10.5 }]}>
                      Reads story text and letter sounds aloud
                    </Text>
                  </View>
                </View>
                <Switch
                  value={preferences.voiceNarration}
                  onValueChange={() => handleToggle('voiceNarration')}
                  trackColor={{ false: '#CBD5E1', true: '#7C3AED' }}
                  thumbColor="#FFFFFF"
                />
              </View>
            </View>
          </View>
</FadeSlideIn>

          {/* ================================================================ */}
          {/* SECTION 2: SCREEN TIME & LANGUAGE */}
          {/* ================================================================ */}
          <FadeSlideIn delay={45} offsetY={12} duration={280}>
<View style={styles.section}>
            <View style={styles.sectionHeaderRow}>
              <View style={[styles.sectionIconBadge, { backgroundColor: '#FFEDD5' }]}>
                <Ionicons name="hourglass-outline" size={16} color="#EA580C" />
              </View>
              <Text style={styles.sectionTitle}>Screen Time & Preferences</Text>
            </View>

            <View style={styles.card}>
              {/* Daily Playtime Reminder */}
              <View style={styles.settingItem}>
                <View style={styles.settingLeft}>
                  <View style={[styles.itemIconCircle, { backgroundColor: '#EDE9FE' }]}>
                    <Ionicons name="timer" size={18} color="#7C3AED" />
                  </View>
                  <View style={styles.settingTextCol}>
                    <Text style={[styles.settingName, isSmallPhone && { fontSize: 13 }]}>
                      Daily Playtime Reminder
                    </Text>
                    <Text style={[styles.settingDesc, isSmallPhone && { fontSize: 10.5 }]}>
                      Gentle friendly alert when daily minutes end
                    </Text>
                  </View>
                </View>
                <Switch
                  value={preferences.screenTime}
                  onValueChange={() => handleToggle('screenTime')}
                  trackColor={{ false: '#CBD5E1', true: '#7C3AED' }}
                  thumbColor="#FFFFFF"
                />
              </View>

              {/* Set Limit Button */}
              {preferences.screenTime && (
                <AnimatedPressable scaleTo={0.97}
                  style={[styles.settingItem, styles.borderTop]}
                  onPress={() => setTimeModalVisible(true)}
                  activeOpacity={0.7}
                >
                  <View style={styles.settingLeft}>
                    <View style={[styles.itemIconCircle, { backgroundColor: '#E0F2FE' }]}>
                      <Ionicons name="time-outline" size={18} color="#0284C7" />
                    </View>
                    <View style={styles.settingTextCol}>
                      <Text style={[styles.settingName, isSmallPhone && { fontSize: 13 }]}>
                        Allowed Daily Minutes
                      </Text>
                      <Text style={[styles.settingDesc, isSmallPhone && { fontSize: 10.5 }]}>
                        Tap to change continuous playtime cap
                      </Text>
                    </View>
                  </View>
                  <View style={styles.limitValueBadge}>
                    <Text style={styles.limitValueText}>{dailyLimit} Minutes</Text>
                    <Ionicons name="chevron-forward" size={14} color="#7C3AED" style={{ marginLeft: 4 }} />
                  </View>
                </AnimatedPressable>
              )}

              {/* App Language */}
              <AnimatedPressable scaleTo={0.97}
                style={[styles.settingItem, styles.borderTop]}
                onPress={() => setLangModalVisible(true)}
                activeOpacity={0.7}
              >
                <View style={styles.settingLeft}>
                  <View style={[styles.itemIconCircle, { backgroundColor: '#DCFCE7' }]}>
                    <Ionicons name="language" size={18} color="#059669" />
                  </View>
                  <View style={styles.settingTextCol}>
                    <Text style={[styles.settingName, isSmallPhone && { fontSize: 13 }]}>
                      Learning Language
                    </Text>
                    <Text style={[styles.settingDesc, isSmallPhone && { fontSize: 10.5 }]}>
                      Story voices & interface language
                    </Text>
                  </View>
                </View>
                <View style={styles.limitValueBadge}>
                  <Text style={styles.limitValueText}>
                    {selectedLanguage === 'en' ? '🇬🇧 English' : '🇮🇳 हिन्दी'}
                  </Text>
                  <Ionicons name="chevron-forward" size={14} color="#7C3AED" style={{ marginLeft: 4 }} />
                </View>
              </AnimatedPressable>

              {/* Push Notifications */}
              <View style={[styles.settingItem, styles.borderTop]}>
                <View style={styles.settingLeft}>
                  <View style={[styles.itemIconCircle, { backgroundColor: '#F3E8FF' }]}>
                    <Ionicons name="notifications" size={18} color="#7C3AED" />
                  </View>
                  <View style={styles.settingTextCol}>
                    <Text style={[styles.settingName, isSmallPhone && { fontSize: 13 }]}>
                      Daily Learning Reminders
                    </Text>
                    <Text style={[styles.settingDesc, isSmallPhone && { fontSize: 10.5 }]}>
                      Encouraging daily learning habit notifications
                    </Text>
                  </View>
                </View>
                <Switch
                  value={preferences.notifications}
                  onValueChange={() => handleToggle('notifications')}
                  trackColor={{ false: '#CBD5E1', true: '#7C3AED' }}
                  thumbColor="#FFFFFF"
                />
              </View>
            </View>
          </View>
</FadeSlideIn>

          {/* ================================================================ */}
          {/* SECTION 3: SAFETY, LEGAL & HELP */}
          {/* ================================================================ */}
          <FadeSlideIn delay={90} offsetY={12} duration={280}>
<View style={styles.section}>
            <View style={styles.sectionHeaderRow}>
              <View style={[styles.sectionIconBadge, { backgroundColor: '#EDE9FE' }]}>
                <Ionicons name="help-buoy" size={16} color="#7C3AED" />
              </View>
              <Text style={styles.sectionTitle}>Safety, Legal & Support</Text>
            </View>

            <View style={styles.card}>
              {/* Help Center */}
              <AnimatedPressable scaleTo={0.97}
                style={styles.settingItem}
                onPress={() => handleNavigation('HelpCenter')}
                activeOpacity={0.7}
              >
                <View style={styles.settingLeft}>
                  <View style={[styles.itemIconCircle, { backgroundColor: '#E0F2FE' }]}>
                    <Ionicons name="chatbubbles-outline" size={18} color="#0284C7" />
                  </View>
                  <View style={styles.settingTextCol}>
                    <Text style={[styles.settingName, isSmallPhone && { fontSize: 13 }]}>
                      Parent Help Center & FAQs
                    </Text>
                    <Text style={[styles.settingDesc, isSmallPhone && { fontSize: 10.5 }]}>
                      Guides, learning tips & support assistance
                    </Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
              </AnimatedPressable>

              {/* Feedback */}
              <AnimatedPressable scaleTo={0.97}
                style={[styles.settingItem, styles.borderTop]}
                onPress={() => handleNavigation('Feedback')}
                activeOpacity={0.7}
              >
                <View style={styles.settingLeft}>
                  <View style={[styles.itemIconCircle, { backgroundColor: '#FEF3C7' }]}>
                    <Ionicons name="star-outline" size={18} color="#D97706" />
                  </View>
                  <View style={styles.settingTextCol}>
                    <Text style={[styles.settingName, isSmallPhone && { fontSize: 13 }]}>
                      Feedback & Suggestions
                    </Text>
                    <Text style={[styles.settingDesc, isSmallPhone && { fontSize: 10.5 }]}>
                      Share what your child loves or wants next
                    </Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
              </AnimatedPressable>

              {/* Child Privacy Policy */}
              <AnimatedPressable scaleTo={0.97}
                style={[styles.settingItem, styles.borderTop]}
                onPress={() => handleNavigation('PrivacyPolicy')}
                activeOpacity={0.7}
              >
                <View style={styles.settingLeft}>
                  <View style={[styles.itemIconCircle, { backgroundColor: '#DCFCE7' }]}>
                    <Ionicons name="shield-outline" size={18} color="#059669" />
                  </View>
                  <View style={styles.settingTextCol}>
                    <Text style={[styles.settingName, isSmallPhone && { fontSize: 13 }]}>
                      Child Privacy Policy (COPPA)
                    </Text>
                    <Text style={[styles.settingDesc, isSmallPhone && { fontSize: 10.5 }]}>
                      100% child safe, zero tracking & data privacy
                    </Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
              </AnimatedPressable>

              {/* Terms and Conditions */}
              <AnimatedPressable scaleTo={0.97}
                style={[styles.settingItem, styles.borderTop]}
                onPress={() => handleNavigation('TermsConditions')}
                activeOpacity={0.7}
              >
                <View style={styles.settingLeft}>
                  <View style={[styles.itemIconCircle, { backgroundColor: '#F3E8FF' }]}>
                    <Ionicons name="document-text-outline" size={18} color="#7C3AED" />
                  </View>
                  <View style={styles.settingTextCol}>
                    <Text style={[styles.settingName, isSmallPhone && { fontSize: 13 }]}>
                      Terms of Service
                    </Text>
                    <Text style={[styles.settingDesc, isSmallPhone && { fontSize: 10.5 }]}>
                      Educational guidelines & app terms
                    </Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
              </AnimatedPressable>
            </View>
          </View>
</FadeSlideIn>

          {/* Brand Footer */}
          <View style={styles.footer}>
            <View style={styles.footerMascotRow}>
              <Text style={styles.footerMascot}>🏰</Text>
              <Text style={styles.footerBrandName}>KahaniLand Kids Learning</Text>
            </View>
            <Text style={styles.poweredBy}>Crafted with ❤️ for children by TechnoVani Pvt. Ltd.</Text>
            <Text style={styles.version}>App Version 1.6.5 · Safe for Ages 2-11</Text>
          </View>
        </View>
      </ScrollView>

      {/* ================================================================ */}
      {/* TIME LIMIT MODAL DIALOG */}
      {/* ================================================================ */}
      <Modal
        visible={timeModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setTimeModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={styles.modalBackdrop}
            activeOpacity={1}
            onPress={() => setTimeModalVisible(false)}
          />
          <View style={[styles.dialogCard, { maxWidth: 440 }]}>
            <View style={styles.dialogHeader}>
              <View style={[styles.dialogIconBadge, { backgroundColor: '#EDE9FE' }]}>
                <Ionicons name="timer" size={26} color="#7C3AED" />
              </View>
              <Text style={styles.dialogTitle}>Daily Screen Time Limit</Text>
              <Text style={styles.dialogSubtitle}>
                Select maximum continuous playtime for your child per day:
              </Text>
            </View>

            <View style={styles.optionsList}>
              {TIME_LIMIT_OPTIONS.map((mins) => {
                const isSelected = dailyLimit === mins;
                return (
                  <TouchableOpacity
                    key={mins}
                    style={[styles.optionRow, isSelected && styles.optionRowSelected]}
                    onPress={() => {
                      setDailyLimit(mins);
                      savePreferencesToStorage(preferences, mins, selectedLanguage);
                      setTimeModalVisible(false);
                    }}
                    activeOpacity={0.7}
                  >
                    <View style={styles.optionTextRow}>
                      <Ionicons
                        name="hourglass-outline"
                        size={16}
                        color={isSelected ? '#7C3AED' : '#64748B'}
                      />
                      <Text style={[styles.optionLabel, isSelected && styles.optionLabelSelected]}>
                        {mins} Minutes {mins === 60 ? '(Recommended)' : ''}
                      </Text>
                    </View>
                    {isSelected && <Ionicons name="checkmark-circle" size={20} color="#7C3AED" />}
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity
              style={styles.dialogCloseBtn}
              onPress={() => setTimeModalVisible(false)}
              activeOpacity={0.8}
            >
              <Text style={styles.dialogCloseText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ================================================================ */}
      {/* LANGUAGE SELECT MODAL DIALOG */}
      {/* ================================================================ */}
      <Modal
        visible={langModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setLangModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={styles.modalBackdrop}
            activeOpacity={1}
            onPress={() => setLangModalVisible(false)}
          />
          <View style={[styles.dialogCard, { maxWidth: 440 }]}>
            <View style={styles.dialogHeader}>
              <View style={[styles.dialogIconBadge, { backgroundColor: '#DCFCE7' }]}>
                <Ionicons name="language" size={26} color="#059669" />
              </View>
              <Text style={styles.dialogTitle}>Select Learning Language</Text>
              <Text style={styles.dialogSubtitle}>
                Choose interface and story narration language:
              </Text>
            </View>

            <View style={styles.optionsList}>
              {LANGUAGE_OPTIONS.map((lang) => {
                const isSelected = selectedLanguage === lang.code;
                return (
                  <TouchableOpacity
                    key={lang.code}
                    style={[styles.optionRow, isSelected && styles.optionRowSelected]}
                    onPress={() => {
                      setSelectedLanguage(lang.code);
                      savePreferencesToStorage(preferences, dailyLimit, lang.code);
                      setLangModalVisible(false);
                    }}
                    activeOpacity={0.7}
                  >
                    <View style={styles.optionTextRow}>
                      <Text style={styles.flagEmoji}>{lang.flag}</Text>
                      <View>
                        <Text style={[styles.optionLabel, isSelected && styles.optionLabelSelected]}>
                          {lang.label}
                        </Text>
                        <Text style={styles.optionSubLabel}>{lang.native}</Text>
                      </View>
                    </View>
                    {isSelected && <Ionicons name="checkmark-circle" size={20} color="#7C3AED" />}
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity
              style={styles.dialogCloseBtn}
              onPress={() => setLangModalVisible(false)}
              activeOpacity={0.8}
            >
              <Text style={styles.dialogCloseText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#ECE4FF',
  },
  headerBanner: {
    paddingHorizontal: 16,
    paddingBottom: 22,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    elevation: 8,
    shadowColor: '#3F1899',
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  headerContainer: {
    width: '100%',
    alignSelf: 'center',
  },
  headerTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  headerTitleCol: {
    flex: 1,
  },
  headerBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  headerTagPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 10,
  },
  headerTagText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FFEA79',
    letterSpacing: 0.7,
  },
  headerMainTitle: {
    fontSize: 21,
    fontWeight: '900',
    color: '#FFFFFF',
    marginTop: 2,
    includeFontPadding: false,
  },
  headerSubtitleText: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.88)',
    marginTop: 2,
    fontWeight: '500',
  },
  scrollContent: {
    paddingTop: 16,
  },
  contentWrapper: {
    width: '100%',
    alignSelf: 'center',
  },
  profileCard: {
    borderRadius: 22,
    overflow: 'hidden',
    marginBottom: 18,
    elevation: 3,
    shadowColor: '#28135C',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    borderWidth: 1.5,
    borderColor: '#ECE4F8',
    backgroundColor: '#FFFFFF',
  },
  profileGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  avatarWrapper: {
    position: 'relative',
    marginRight: 14,
  },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    elevation: 3,
  },
  avatarEmoji: {
    fontSize: 26,
  },
  avatarStarBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  profileInfo: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  profileName: {
    fontSize: 16.5,
    fontWeight: '900',
    color: '#1E1B4B',
    includeFontPadding: false,
  },
  gradeBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  gradeBadgeText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#B45309',
  },
  profileSub: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 2,
    fontWeight: '500',
  },
  editProfileBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EDE9FE',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DDD6FE',
  },
  editProfileBtnText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#6D28D9',
  },
  section: {
    marginBottom: 18,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    paddingHorizontal: 2,
  },
  sectionIconBadge: {
    width: 28,
    height: 28,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  sectionTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#28135C',
    letterSpacing: -0.2,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: '#ECE4F8',
    elevation: 2,
    shadowColor: '#28135C',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 13,
    paddingHorizontal: 16,
  },
  borderTop: {
    borderTopWidth: 1,
    borderTopColor: '#F3EEFB',
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 10,
  },
  itemIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  settingTextCol: {
    flex: 1,
  },
  settingName: {
    fontSize: 14,
    fontWeight: '800',
    color: '#28135C',
    includeFontPadding: false,
  },
  settingDesc: {
    fontSize: 11.5,
    color: '#6C5896',
    marginTop: 2,
    fontWeight: '500',
  },
  limitValueBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3EEFB',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  limitValueText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#7C3AED',
  },
  footer: {
    alignItems: 'center',
    marginTop: 4,
    paddingBottom: 16,
  },
  footerMascotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  footerMascot: {
    fontSize: 18,
    marginRight: 6,
  },
  footerBrandName: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#475569',
  },
  poweredBy: {
    fontSize: 11.5,
    color: '#94A3B8',
    fontWeight: '500',
  },
  version: {
    fontSize: 11,
    color: '#CBD5E1',
    marginTop: 2,
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  dialogCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 22,
    elevation: 20,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 16,
  },
  dialogHeader: {
    alignItems: 'center',
    marginBottom: 16,
  },
  dialogIconBadge: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  dialogTitle: {
    fontSize: 17.5,
    fontWeight: '900',
    color: '#0F172A',
    includeFontPadding: false,
  },
  dialogSubtitle: {
    fontSize: 12.5,
    color: '#64748B',
    marginTop: 4,
    textAlign: 'center',
    lineHeight: 17,
  },
  optionsList: {
    marginBottom: 14,
    gap: 8,
  },
  optionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  optionRowSelected: {
    backgroundColor: '#F3E8FF',
    borderColor: '#8B5CF6',
  },
  optionTextRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  flagEmoji: {
    fontSize: 20,
  },
  optionLabel: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#334155',
  },
  optionLabelSelected: {
    color: '#7C3AED',
    fontWeight: '800',
  },
  optionSubLabel: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 1,
  },
  dialogCloseBtn: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  dialogCloseText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#64748B',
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
