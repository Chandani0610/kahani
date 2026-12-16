// src/screens/Auth/RegisterScreen.jsx
import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  Animated,
  ActivityIndicator,
  ImageBackground,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import authService from '../../services/authService';
import sessionService from '../../services/sessionService';
import { useScreenInsets } from '../../hooks/useScreenInsets';
import { AnimatedPressable, useReducedMotion, useShakeAnimation } from '../../components/AnimatedUI';

const CLASS_OPTIONS = [
  { key: 'nursery', label: 'Nursery', emoji: '🧸' },
  { key: 'lkg', label: 'LKG', emoji: '🎨' },
  { key: 'ukg', label: 'UKG', emoji: '🚀' },
  { key: 'class1', label: 'Class 1', emoji: '⭐' },
  { key: 'class2', label: 'Class 2', emoji: '🌈' },
  { key: 'class3', label: 'Class 3', emoji: '📘' },
  { key: 'class4', label: 'Class 4', emoji: '🔬' },
  { key: 'class5', label: 'Class 5', emoji: '🏆' },
];

const AGE_OPTIONS = [3, 4, 5, 6, 7, 8, 9, 10, 11];

const AVATAR_OPTIONS = ['🦁', '🐼', '🐰', '🦄', '🚀', '🐻', '🐶', '🐯'];

export default function RegisterScreen({ navigation, route }) {
  const { top: topInset, bottom: bottomInset } = useScreenInsets();
  const initialPhone = route.params?.initialPhone || '';

  const [studentName, setStudentName] = useState('');
  const [selectedClass, setSelectedClass] = useState('nursery');
  const [selectedAge, setSelectedAge] = useState(4);
  const [selectedAvatar, setSelectedAvatar] = useState('🦁');

  const [parentName, setParentName] = useState('');
  const [phone, setPhone] = useState(initialPhone);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Smooth entrance animations
  const reducedMotion = useReducedMotion();
  const { shakeStyle, triggerShake } = useShakeAnimation();
  const fadeAnim = useRef(new Animated.Value(reducedMotion ? 1 : 0)).current;
  const slideAnim = useRef(new Animated.Value(reducedMotion ? 0 : 24)).current;
  const avatarBounce = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reducedMotion) {
      fadeAnim.setValue(1);
      slideAnim.setValue(0);
      avatarBounce.setValue(0);
      return;
    }

    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 420,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        friction: 7,
        tension: 45,
        useNativeDriver: true,
      }),
    ]).start();

    // Subtle gentle avatar pulse
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(avatarBounce, {
          toValue: -5,
          duration: 1300,
          useNativeDriver: true,
        }),
        Animated.timing(avatarBounce, {
          toValue: 0,
          duration: 1300,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [fadeAnim, slideAnim, avatarBounce, reducedMotion]);

  const handleRegister = async () => {
    if (!studentName.trim()) {
      triggerShake();
      Alert.alert('Required 🧒', "Please enter your child's name.");
      return;
    }

    const cleanPhone = phone.replace(/\D/g, '').slice(-10);
    if (!cleanPhone || cleanPhone.length < 10) {
      triggerShake();
      Alert.alert('Invalid Mobile 📱', 'Please enter a valid 10-digit mobile number for account access.');
      return;
    }

    if (!password.trim() || password.length < 6) {
      triggerShake();
      Alert.alert('Password Too Short 🔒', 'Password must be at least 6 characters long.');
      return;
    }

    if (!confirmPassword.trim()) {
      triggerShake();
      Alert.alert('Confirm Password 🔑', 'Please re-enter your password to confirm.');
      return;
    }

    if (password.trim() !== confirmPassword.trim()) {
      triggerShake();
      Alert.alert('Passwords Do Not Match ⚠️', 'Password and Confirm Password do not match. Please verify and try again.');
      return;
    }

    setLoading(true);
    try {
      await authService.registerAppUser({
        name: studentName.trim(),
        student_name: studentName.trim(),
        parent_name: parentName.trim() || undefined,
        parent_phone: cleanPhone,
        phone: cleanPhone,
        email: email.trim() || undefined,
        password: password.trim(),
        class_level: selectedClass,
        age: selectedAge ? parseInt(selectedAge, 10) : undefined,
        avatar: selectedAvatar,
      });

      // Auto login / navigate to Main on successful registration
      navigation.reset({
        index: 0,
        routes: [{ name: 'Main' }],
      });
    } catch (err) {
      console.warn('Registration note:', err);

      if (err.status === 409 || err.message?.includes('already exists')) {
        Alert.alert(
          'Account Already Exists 🔍',
          'A student profile with this mobile number or email already exists. Would you like to log in?',
          [
            { text: 'Try Again', style: 'cancel' },
            {
              text: 'Log In Now 🔑',
              onPress: () => navigation.navigate('Login', { initialPhone: cleanPhone }),
            },
          ]
        );
      } else {
        Alert.alert(
          'Registration Failed ⚠️',
          err.message || 'Unable to connect to server. Please check your network connection.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const isPhoneValid = phone.replace(/\D/g, '').length === 10;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />

      {/* Cheerful Storybook Landscape Background */}
      <LinearGradient
        colors={['#ECE4FF', '#F3EEFF', '#EDE6FF']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={styles.backgroundImage}
      >
        <View style={styles.ambientCloudTopRight} pointerEvents="none" />
        <View style={styles.ambientCloudTopLeft} pointerEvents="none" />
        <View style={[styles.safeArea, { paddingTop: topInset, paddingBottom: bottomInset }]}>

          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={styles.keyboardView}
          >
            <ScrollView
              contentContainerStyle={[
                styles.scrollContent,
                { paddingBottom: Math.max(bottomInset, 36) },
              ]}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {/* Top Row with Back Button and Avatar in the Same Line */}
              <Animated.View style={[styles.topRowWithLogo, { opacity: fadeAnim }]}>
                <AnimatedPressable
                  style={styles.backBtn}
                  onPress={() => navigation.goBack()}
                  activeOpacity={0.75}
                  scaleTo={0.9}
                  accessibilityLabel="Go back"
                >
                  <Icon name="arrow-back" size={22} color="#3A1C71" />
                </AnimatedPressable>

                <Animated.View
                  style={[
                    styles.avatarShowcaseOuter,
                    { transform: [{ translateY: avatarBounce }] },
                  ]}
                >
                  <View style={styles.avatarShowcaseInner}>
                    <Text style={styles.avatarShowcaseEmoji}>{selectedAvatar}</Text>
                    <View style={styles.avatarSparkle}>
                      <Icon name="star" size={17} color="#FFF" />
                    </View>
                  </View>
                </Animated.View>

                {/* Spacer to keep Avatar perfectly centered */}
                <View style={styles.backBtnSpacer} pointerEvents="none" />
              </Animated.View>

              {/* Multi-Color Rainbow Join KahaniLand Title */}
              <Animated.View style={[styles.titleSection, { opacity: fadeAnim }]}>
                <View style={styles.welcomeTitleRow}>
                  <View style={styles.welcomeWordRow}>
                    {'Join'.split('').map((char, index) => {
                      const colors = ['#FF6B6B', '#FF9F43', '#FECA57', '#1DD1A1'];
                      return (
                        <Text
                          key={index}
                          style={[styles.welcomeChar, { color: colors[index % colors.length] }]}
                        >
                          {char}
                        </Text>
                      );
                    })}
                  </View>
                  <View style={[styles.welcomeWordRow, { marginLeft: 10 }]}>
                    {'KahaniLand!'.split('').map((char, index) => {
                      const colors = [
                        '#54A0FF',
                        '#6C48DF',
                        '#FF6B8A',
                        '#FF9F43',
                        '#FECA57',
                        '#10B981',
                        '#54A0FF',
                        '#8B5CF6',
                        '#EC4899',
                        '#FF6B6B',
                        '#FECA57',
                      ];
                      return (
                        <Text
                          key={index}
                          style={[styles.welcomeChar, { color: colors[index % colors.length] }]}
                        >
                          {char}
                        </Text>
                      );
                    })}
                  </View>
                </View>
              </Animated.View>

              {/* Main Friendly White Storybook Card */}
              <Animated.View
                style={[
                  styles.card,
                  {
                    opacity: fadeAnim,
                    transform: [{ translateY: slideAnim }],
                  },
                  shakeStyle,
                ]}
              >
                {/* SECTION 1: CHILD PROFILE */}
                <View style={styles.sectionHeaderBadge}>
                  <Icon name="school" size={14} color="#7C3AED" />
                  <Text style={styles.sectionHeaderTitle}>1. CHILD LEARNING PROFILE</Text>
                </View>

                {/* 1. Avatar Picker */}
                <View style={styles.sectionBlock}>
                  <Text style={styles.inputLabelSmall}>Pick a Favorite Avatar:</Text>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.avatarScroll}
                  >
                    {AVATAR_OPTIONS.map((av) => {
                      const isSelected = selectedAvatar === av;
                      return (
                        <AnimatedPressable
                          key={av}
                          style={[
                            styles.avatarOption,
                            isSelected && styles.avatarOptionSelected,
                          ]}
                          onPress={() => setSelectedAvatar(av)}
                          activeOpacity={0.85}
                          scaleTo={0.9}
                        >
                          <Text style={styles.avatarOptionEmoji}>{av}</Text>
                        </AnimatedPressable>
                      );
                    })}
                  </ScrollView>
                </View>

                {/* 2. Student Full Name */}
                <View style={styles.inputGroup}>
                  <View style={styles.labelRow}>
                    <View style={[styles.iconCircle, { backgroundColor: '#FFF0F5' }]}>
                      <Icon name="happy" size={13} color="#FF6B8A" />
                    </View>
                    <Text style={styles.inputLabel}>Student Full Name</Text>
                    <Text style={styles.requiredStar}>*</Text>
                  </View>
                  <View style={styles.inputContainer}>
                    <Icon name="person" size={18} color="#FF6B8A" style={styles.inputIcon} />
                    <TextInput
                      style={styles.textInput}
                      placeholder="e.g. Aarav Sharma"
                      placeholderTextColor="#94A3B8"
                      value={studentName}
                      onChangeText={setStudentName}
                      autoCapitalize="words"
                    />
                  </View>
                </View>

                {/* 3. Class / Grade Selection */}
                <View style={styles.sectionBlock}>
                  <View style={styles.labelRow}>
                    <View style={[styles.iconCircle, { backgroundColor: '#F3E8FF' }]}>
                      <Icon name="ribbon" size={13} color="#7C3AED" />
                    </View>
                    <Text style={styles.inputLabel}>Select Learning Level / Class</Text>
                    <Text style={styles.requiredStar}>*</Text>
                  </View>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.classScroll}
                  >
                    {CLASS_OPTIONS.map((c) => {
                      const isSelected = selectedClass === c.key;
                      return (
                        <AnimatedPressable
                          key={c.key}
                          style={[
                            styles.classChip,
                            isSelected && styles.classChipSelected,
                          ]}
                          onPress={() => setSelectedClass(c.key)}
                          activeOpacity={0.85}
                          scaleTo={0.93}
                        >
                          <Text
                            style={[
                              styles.classChipText,
                              isSelected && styles.classChipTextSelected,
                            ]}
                            numberOfLines={1}
                          >
                            {c.label}
                          </Text>
                          <Text style={styles.classChipEmoji}>{c.emoji}</Text>
                        </AnimatedPressable>
                      );
                    })}
                  </ScrollView>
                </View>

                {/* 4. Age Selector */}
                <View style={styles.sectionBlock}>
                  <View style={styles.labelRow}>
                    <View style={[styles.iconCircle, { backgroundColor: '#E0F2FE' }]}>
                      <Icon name="calendar" size={13} color="#0284C7" />
                    </View>
                    <Text style={styles.inputLabel}>Child's Age (Years):</Text>
                  </View>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.ageScroll}
                  >
                    {AGE_OPTIONS.map((age) => {
                      const isSelected = selectedAge === age;
                      return (
                        <AnimatedPressable
                          key={age}
                          style={[
                            styles.ageChip,
                            isSelected && styles.ageChipSelected,
                          ]}
                          onPress={() => setSelectedAge(age)}
                          activeOpacity={0.85}
                          scaleTo={0.92}
                        >
                          <Text
                            style={[
                              styles.ageChipText,
                              isSelected && styles.ageChipTextSelected,
                            ]}
                          >
                            {age} yrs
                          </Text>
                        </AnimatedPressable>
                      );
                    })}
                  </ScrollView>
                </View>

                {/* SECTION 2: PARENT & ACCOUNT ACCESS */}
                <View style={[styles.sectionHeaderBadge, { marginTop: 12 }]}>
                  <Icon name="people" size={14} color="#7C3AED" />
                  <Text style={styles.sectionHeaderTitle}>
                    2. PARENT & LOGIN DETAILS
                  </Text>
                </View>

                {/* 5. Parent Name */}
                <View style={styles.inputGroup}>
                  <View style={styles.labelRow}>
                    <View style={[styles.iconCircle, { backgroundColor: '#ECFDF5' }]}>
                      <Icon name="person" size={13} color="#10B981" />
                    </View>
                    <Text style={styles.inputLabel}>Parent / Guardian Name</Text>
                    <Text style={styles.optionalText}>(optional)</Text>
                  </View>
                  <View style={styles.inputContainer}>
                    <Icon name="person-outline" size={18} color="#10B981" style={styles.inputIcon} />
                    <TextInput
                      style={styles.textInput}
                      placeholder="e.g. Priya Sharma"
                      placeholderTextColor="#94A3B8"
                      value={parentName}
                      onChangeText={setParentName}
                      autoCapitalize="words"
                    />
                  </View>
                </View>

                {/* 6. Parent Mobile Number */}
                <View style={styles.inputGroup}>
                  <View style={styles.labelRow}>
                    <View style={[styles.iconCircle, { backgroundColor: '#FFF0F5' }]}>
                      <Icon name="phone-portrait" size={13} color="#FF6B8A" />
                    </View>
                    <Text style={styles.inputLabel}>Mobile Number (For Login)</Text>
                    <Text style={styles.requiredStar}>*</Text>
                  </View>
                  <View style={styles.inputContainer}>
                    <View style={styles.prefixWrapper}>
                      <Text style={styles.phonePrefix}>+91</Text>
                      <View style={styles.prefixDivider} />
                    </View>
                    <TextInput
                      style={styles.textInput}
                      placeholder="10-digit mobile number"
                      placeholderTextColor="#94A3B8"
                      keyboardType="phone-pad"
                      maxLength={10}
                      value={phone}
                      onChangeText={(val) => setPhone(val.replace(/\D/g, ''))}
                    />
                    {isPhoneValid && (
                      <Icon name="checkmark-circle" size={22} color="#10B981" />
                    )}
                  </View>
                </View>

                {/* 7. Email (Optional) */}
                <View style={styles.inputGroup}>
                  <View style={styles.labelRow}>
                    <View style={[styles.iconCircle, { backgroundColor: '#EFF6FF' }]}>
                      <Icon name="mail" size={13} color="#3B82F6" />
                    </View>
                    <Text style={styles.inputLabel}>Email Address</Text>
                    <Text style={styles.optionalText}>(optional)</Text>
                  </View>
                  <View style={styles.inputContainer}>
                    <Icon name="mail-outline" size={18} color="#3B82F6" style={styles.inputIcon} />
                    <TextInput
                      style={styles.textInput}
                      placeholder="parent@example.com"
                      placeholderTextColor="#94A3B8"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoCorrect={false}
                      value={email}
                      onChangeText={setEmail}
                    />
                  </View>
                </View>

                {/* 8. Password */}
                <View style={styles.inputGroup}>
                  <View style={styles.labelRow}>
                    <View style={[styles.iconCircle, { backgroundColor: '#F5F3FF' }]}>
                      <Icon name="lock-closed" size={13} color="#7C3AED" />
                    </View>
                    <Text style={styles.inputLabel}>Password / PIN</Text>
                    <Text style={styles.requiredStar}>*</Text>
                  </View>
                  <View style={styles.inputContainer}>
                    <Icon name="key" size={18} color="#7C3AED" style={styles.inputIcon} />
                    <TextInput
                      style={styles.textInput}
                      placeholder="Min 6 characters"
                      placeholderTextColor="#94A3B8"
                      secureTextEntry={!showPassword}
                      value={password}
                      onChangeText={setPassword}
                      autoCapitalize="none"
                    />
                    <TouchableOpacity
                      onPress={() => setShowPassword(!showPassword)}
                      style={styles.eyeBtn}
                      activeOpacity={0.7}
                      accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
                    >
                      <Icon
                        name={showPassword ? 'eye-off' : 'eye'}
                        size={20}
                        color="#64748B"
                      />
                    </TouchableOpacity>
                  </View>
                </View>

                {/* 9. Confirm Password */}
                <View style={styles.inputGroup}>
                  <View style={styles.labelRow}>
                    <View style={[styles.iconCircle, { backgroundColor: '#F0FDF4' }]}>
                      <Icon name="shield-checkmark" size={13} color="#10B981" />
                    </View>
                    <Text style={styles.inputLabel}>Confirm Password</Text>
                    <Text style={styles.requiredStar}>*</Text>
                  </View>
                  <View style={styles.inputContainer}>
                    <Icon name="key-outline" size={18} color="#10B981" style={styles.inputIcon} />
                    <TextInput
                      style={styles.textInput}
                      placeholder="Re-enter your secret password"
                      placeholderTextColor="#94A3B8"
                      secureTextEntry={!showConfirmPassword}
                      value={confirmPassword}
                      onChangeText={setConfirmPassword}
                      autoCapitalize="none"
                    />
                    {confirmPassword.length > 0 && confirmPassword === password && (
                      <Icon name="checkmark-circle" size={22} color="#10B981" style={{ marginRight: 6 }} />
                    )}
                    <TouchableOpacity
                      onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                      style={styles.eyeBtn}
                      activeOpacity={0.7}
                      accessibilityLabel={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    >
                      <Icon
                        name={showConfirmPassword ? 'eye-off' : 'eye'}
                        size={20}
                        color="#64748B"
                      />
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Submit Button (Purple, Single Line) */}
                <AnimatedPressable
                  style={styles.submitBtn}
                  onPress={handleRegister}
                  disabled={loading}
                  activeOpacity={0.88}
                  scaleTo={0.95}
                >
                  <LinearGradient
                    colors={['#8B5CF6', '#6C48DF', '#4E2FB8']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.submitGradient}
                  >
                    {loading ? (
                      <ActivityIndicator color="#FFF" size="small" />
                    ) : (
                      <>
                        <Text
                          style={styles.submitText}
                          numberOfLines={1}
                          adjustsFontSizeToFit={true}
                          minimumFontScale={0.8}
                        >
                          🎉 Create Free Account!
                        </Text>
                      </>
                    )}
                  </LinearGradient>
                </AnimatedPressable>

                {/* Login Link (Guaranteed on One Single Line) */}
                <View style={styles.loginRow}>
                  <Text
                    style={styles.loginPrompt}
                    numberOfLines={1}
                    adjustsFontSizeToFit={true}
                    minimumFontScale={0.8}
                  >
                    Already have an account?{' '}
                    <Text
                      style={styles.loginLink}
                      onPress={() => navigation.navigate('Login')}
                    >
                      Log In Here 🔑
                    </Text>
                  </Text>
                </View>
              </Animated.View>

              {/* Footer Trust Badge */}
              <View style={styles.footerSection}>
                <View style={styles.safetyBadge}>
                  <Icon name="shield-checkmark" size={16} color="#10B981" />
                  <Text
                    style={styles.safetyText}
                    numberOfLines={1}
                    adjustsFontSizeToFit={true}
                    minimumFontScale={0.8}
                  >
                    ✨ 100% Kid Safe & Parent Approved ✨
                  </Text>
                </View>
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ECE4FF',
  },
  backgroundImage: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  safeArea: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'android' ? 14 : 8,
    paddingBottom: 36,
  },
  topRowWithLogo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#D8B4FE',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
  backBtnSpacer: {
    width: 44,
    height: 44,
  },
  titleSection: {
    alignItems: 'center',
    marginTop: -4,
    marginBottom: 14,
  },
  welcomeTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  welcomeWordRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  welcomeChar: {
    fontSize: 32,
    lineHeight: 40,
    fontWeight: '900',
    letterSpacing: 0.5,
    includeFontPadding: false,
    textShadowColor: 'rgba(255, 255, 255, 0.95)',
    textShadowOffset: { width: 0, height: 1.5 },
    textShadowRadius: 5,
  },
  avatarShowcaseOuter: {
    width: 132,
    height: 132,
    borderRadius: 66,
    backgroundColor: '#FFFFFF',
    borderWidth: 4,
    borderColor: '#8B5CF6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 0,
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 7 },
    shadowOpacity: 0.3,
    shadowRadius: 14,
    elevation: 8,
  },
  avatarShowcaseInner: {
    width: 116,
    height: 116,
    borderRadius: 58,
    backgroundColor: '#FFF9E6',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  avatarShowcaseEmoji: {
    fontSize: 60,
  },
  avatarSparkle: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FF6B8A',
    borderWidth: 2.5,
    borderColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    borderRadius: 28,
    padding: 22,
    borderWidth: 2.5,
    borderColor: '#8B5CF6',
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
    elevation: 8,
  },
  sectionHeaderBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#F3E8FF',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#D8B4FE',
    marginBottom: 14,
  },
  sectionHeaderTitle: {
    color: '#7C3AED',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.6,
    marginLeft: 6,
    includeFontPadding: false,
    flexShrink: 1,
  },
  sectionBlock: {
    marginBottom: 16,
  },
  inputLabelSmall: {
    color: '#2D3436',
    fontSize: 12.5,
    fontWeight: '700',
    marginBottom: 8,
    includeFontPadding: false,
  },
  avatarScroll: {
    paddingVertical: 4,
    paddingHorizontal: 2,
  },
  avatarOption: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F8FAFC',
    borderWidth: 2,
    borderColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  avatarOptionSelected: {
    borderColor: '#FF9F43',
    backgroundColor: '#FEF3C7',
    transform: [{ scale: 1.1 }],
    shadowColor: '#FF9F43',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 4,
  },
  avatarOptionEmoji: {
    fontSize: 26,
    includeFontPadding: false,
  },
  inputGroup: {
    marginBottom: 16,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  iconCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 6,
  },
  inputLabel: {
    color: '#2D3436',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.2,
    includeFontPadding: false,
  },
  requiredStar: {
    color: '#FF6B6B',
    fontSize: 14,
    fontWeight: '900',
    marginLeft: 4,
  },
  optionalText: {
    color: '#94A3B8',
    fontSize: 11.5,
    fontWeight: '500',
    marginLeft: 6,
    includeFontPadding: false,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    paddingHorizontal: 14,
    height: 52,
  },
  prefixWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 10,
  },
  phonePrefix: {
    color: '#475569',
    fontSize: 15,
    fontWeight: '800',
    includeFontPadding: false,
  },
  prefixDivider: {
    width: 1,
    height: 18,
    backgroundColor: '#CBD5E1',
    marginLeft: 8,
  },
  inputIcon: {
    marginRight: 10,
  },
  textInput: {
    flex: 1,
    color: '#1E293B',
    fontSize: 15,
    fontWeight: '600',
    paddingVertical: 0,
    includeFontPadding: false,
  },
  eyeBtn: {
    padding: 6,
  },
  classScroll: {
    paddingVertical: 8,
    paddingHorizontal: 2,
  },
  classChip: {
    height: 48,
    paddingHorizontal: 18,
    borderRadius: 24,
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    marginRight: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  classChipSelected: {
    backgroundColor: '#8B5CF6',
    borderColor: '#C4B5FD',
    borderWidth: 2,
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  classChipText: {
    color: '#475569',
    fontSize: 14.5,
    fontWeight: '700',
    includeFontPadding: false,
    flexShrink: 0,
  },
  classChipTextSelected: {
    color: '#FFFFFF',
    fontWeight: '900',
  },
  classChipEmoji: {
    fontSize: 15,
    marginLeft: 6,
    includeFontPadding: false,
    flexShrink: 0,
  },
  ageScroll: {
    paddingVertical: 6,
    paddingHorizontal: 2,
  },
  ageChip: {
    height: 42,
    paddingHorizontal: 16,
    borderRadius: 18,
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    marginRight: 8,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  ageChipSelected: {
    backgroundColor: '#FF6B8A',
    borderColor: '#FBCFE8',
    borderWidth: 2,
    shadowColor: '#FF6B8A',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  ageChipText: {
    color: '#475569',
    fontSize: 13.5,
    fontWeight: '700',
    includeFontPadding: false,
    flexShrink: 0,
  },
  ageChipTextSelected: {
    color: '#FFFFFF',
    fontWeight: '900',
  },
  submitBtn: {
    marginTop: 10,
    borderRadius: 22,
    overflow: 'hidden',
    shadowColor: '#6C48DF',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6,
  },
  submitGradient: {
    flexDirection: 'row',
    paddingVertical: 14,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
  },
  submitText: {
    color: '#FFFFFF',
    fontSize: 17.5,
    fontWeight: '900',
    letterSpacing: 0.2,
    textAlign: 'center',
    includeFontPadding: false,
    paddingHorizontal: 4,
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  loginRow: {
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 18,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  loginPrompt: {
    color: '#64748B',
    fontSize: 12.5,
    fontWeight: '600',
    textAlign: 'center',
    includeFontPadding: false,
  },
  loginLink: {
    color: '#FF6B8A',
    fontSize: 12.5,
    fontWeight: '900',
    includeFontPadding: false,
  },
  footerSection: {
    alignItems: 'center',
    marginTop: 22,
  },
  safetyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#A7F3D0',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 5,
    elevation: 2,
    maxWidth: '92%',
  },
  safetyText: {
    color: '#065F46',
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 6,
    includeFontPadding: false,
    flexShrink: 1,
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
