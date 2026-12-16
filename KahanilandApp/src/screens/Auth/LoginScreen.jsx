// src/screens/Auth/LoginScreen.jsx
import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  ScrollView,
  Keyboard,
  Platform,
  Alert,
  Animated,
  ActivityIndicator,
  Image,
  ImageBackground,
  useWindowDimensions,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import authService from '../../services/authService';
import sessionService from '../../services/sessionService';
import safeStorage from '../../utils/storage';
import { useScreenInsets } from '../../hooks/useScreenInsets';
import { AnimatedPressable, FadeSlideIn, useReducedMotion, useShakeAnimation } from '../../components/AnimatedUI';

export default function LoginScreen({ navigation, route }) {
  const { top: topInset, bottom: bottomInset } = useScreenInsets();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();

  // Responsive device classification
  const isSmallScreen = screenHeight < 720 || screenWidth < 360;
  const isTablet = screenWidth >= 600;

  const initialPhone = route.params?.initialPhone || '';

  const [identifier, setIdentifier] = useState(initialPhone);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [savedLogins, setSavedLogins] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  // Scroll ref for smooth keyboard interaction
  const scrollViewRef = useRef(null);

  // Smooth entrance animations
  const reducedMotion = useReducedMotion();
  const { shakeStyle, triggerShake } = useShakeAnimation();
  const fadeAnim = useRef(new Animated.Value(reducedMotion ? 1 : 0)).current;
  const slideAnim = useRef(new Animated.Value(reducedMotion ? 0 : 24)).current;
  const mascotBounce = useRef(new Animated.Value(0)).current;

  // Keyboard show/hide listeners for adaptive layout & smooth scrolling
  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const showSub = Keyboard.addListener(showEvent, () => {
      setKeyboardVisible(true);
    });

    const hideSub = Keyboard.addListener(hideEvent, () => {
      setKeyboardVisible(false);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  useEffect(() => {
    let isMounted = true;
    const loadSaved = async () => {
      try {
        const raw = await safeStorage.getItem('@kahaniland_saved_logins');
        if (raw && isMounted) {
          const list = JSON.parse(raw);
          if (Array.isArray(list)) {
            setSavedLogins(list);
          }
        }
      } catch (_) {}
    };
    loadSaved();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      fadeAnim.setValue(1);
      slideAnim.setValue(0);
      mascotBounce.setValue(0);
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

    // Gentle floating loop for mascot
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(mascotBounce, {
          toValue: -6,
          duration: 1400,
          useNativeDriver: true,
        }),
        Animated.timing(mascotBounce, {
          toValue: 0,
          duration: 1400,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [fadeAnim, slideAnim, mascotBounce, reducedMotion]);

  const handleLogin = async () => {
    const rawId = identifier.trim();
    if (!rawId) {
      triggerShake();
      Alert.alert('Required ✨', 'Please enter your Mobile Number or Email.');
      return;
    }

    if (!password.trim()) {
      triggerShake();
      Alert.alert('Password Required 🔑', 'Please enter your password.');
      return;
    }
    // Clean phone number if numeric, or validate email
    const isDigitsOnly = /^\d+$/.test(rawId.replace(/[\s-+]/g, ''));
    const isEmail = rawId.includes('@');

    let cleanId = rawId;
    if (isDigitsOnly) {
      cleanId = rawId.replace(/\D/g, '').slice(-10);
      if (cleanId.length < 10) {
        Alert.alert('Invalid Number 📱', 'Please enter a valid 10-digit mobile number.');
        return;
      }
    } else if (isEmail) {
      cleanId = rawId.toLowerCase().trim();
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(cleanId)) {
        Alert.alert('Invalid Email 📧', 'Please enter a valid email address.');
        return;
      }
    }

    setLoading(true);
    try {
      await authService.loginAppUser(cleanId, password.trim());

      // Success -> navigate to Main
      navigation.reset({
        index: 0,
        routes: [{ name: 'Main' }],
      });
    } catch (err) {
      console.warn('Login note:', err);

      if (err.status === 404 || err.message?.includes('not found')) {
        Alert.alert(
          'Account Not Found 🔍',
          'No student profile found with this mobile number or email. Would you like to create a new profile?',
          [
            { text: 'Try Again', style: 'cancel' },
            {
              text: 'Register Now 🎉',
              style: 'default',
              onPress: () => navigation.navigate('Register', { initialPhone: cleanId }),
            },
          ]
        );
      } else if (
        err.status === 401 ||
        err.message?.includes('password') ||
        err.message?.includes('credentials')
      ) {
        Alert.alert(
          'Incorrect Password 🔒',
          'The password you entered is incorrect. Please check your password and try again.',
          [{ text: 'Try Again' }]
        );
      } else if (
        err.status >= 500 ||
        (err.message &&
          (err.message.includes('ECONNREFUSED') || err.message.includes('Database')))
      ) {
        Alert.alert(
          'Server Error ⏳',
          'The server is temporarily experiencing database connectivity issues. Please try again shortly.',
          [{ text: 'OK' }]
        );
      } else {
        Alert.alert(
          'Login Failed ⚠️',
          err.message || 'Unable to connect to server. Please check your network connection.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = useCallback(() => {
    Alert.alert(
      'Forgot Password? 🔑',
      'Please contact school administration or KahaniLand support at support@kahaniland.com to reset your account password.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Login Help',
          onPress: () => {
            Alert.alert(
              'Quick Tip 💡',
              'You can log in using either your registered 10-digit Mobile Number or your Email Address.'
            );
          },
        },
      ]
    );
  }, []);

  const matchingSuggestions = savedLogins.filter((item) => {
    const savedId = typeof item === 'string' ? item : item.identifier;
    if (!savedId) return false;
    if (!identifier.trim()) return true;
    return savedId.toLowerCase().includes(identifier.trim().toLowerCase());
  });

  const handleSelectSuggestion = (item) => {
    const val = typeof item === 'string' ? item : item.identifier;
    setIdentifier(val);
    setShowSuggestions(false);
  };

  const handleRemoveSuggestion = async (itemToRemove) => {
    const valToRemove =
      typeof itemToRemove === 'string' ? itemToRemove : itemToRemove.identifier;
    const updated = savedLogins.filter((item) => {
      const val = typeof item === 'string' ? item : item.identifier;
      return val !== valToRemove;
    });
    setSavedLogins(updated);
    await safeStorage
      .setItem('@kahaniland_saved_logins', JSON.stringify(updated))
      .catch(() => {});
  };

  const isNumericPhone =
    /^\d+$/.test(identifier.replace(/[\s-+]/g, '')) && identifier.trim().length > 0;
  const isValidPhone = isNumericPhone && identifier.replace(/\D/g, '').length === 10;
  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier.trim());

  // Dynamic responsive styles based on screen dimensions & keyboard state
  const mascotOuterSize = isSmallScreen ? 104 : 126;
  const mascotInnerSize = isSmallScreen ? 92 : 110;
  const mascotImgSize = isSmallScreen ? 76 : 92;
  const charFontSize = isSmallScreen ? 26 : 30;
  const charLineHeight = isSmallScreen ? 34 : 38;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />

      {/* Cheerful Storybook Background */}
      <LinearGradient
        colors={['#ECE4FF', '#F3EEFF', '#EDE6FF']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={styles.backgroundImage}
      >
        <View style={styles.ambientCloudTopRight} pointerEvents="none" />
        <View style={styles.ambientCloudTopLeft} pointerEvents="none" />
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.keyboardView}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
        >
          <ScrollView
            ref={scrollViewRef}
            contentContainerStyle={[
              styles.scrollContent,
              {
                paddingTop: Math.max(topInset, 28),
                paddingBottom: Math.max(bottomInset + 20, 36),
              },
            ]}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            showsVerticalScrollIndicator={false}
            bounces={false}
            overScrollMode="never"
          >
            <View style={styles.contentWrapper}>
              {/* Top Row with Back Button and Logo in the Same Line */}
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
                    styles.logoBadgeOuter,
                    {
                      width: mascotOuterSize,
                      height: mascotOuterSize,
                      borderRadius: mascotOuterSize / 2,
                      transform: [{ translateY: mascotBounce }],
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.logoBadgeInner,
                      {
                        width: mascotInnerSize,
                        height: mascotInnerSize,
                        borderRadius: mascotInnerSize / 2,
                      },
                    ]}
                  >
                    <Image
                      source={require('../../assets/images/welcome1.png')}
                      style={{
                        width: mascotImgSize,
                        height: mascotImgSize,
                      }}
                      resizeMode="contain"
                    />
                    <View style={styles.sparkleBadge}>
                      <Icon name="star" size={15} color="#FFF" />
                    </View>
                  </View>
                </Animated.View>

                {/* Spacer to keep Logo perfectly centered */}
                <View style={styles.backBtnSpacer} pointerEvents="none" />
              </Animated.View>

              {/* Multi-Color Rainbow Welcome Back Title */}
              <Animated.View
                style={[
                  styles.titleSection,
                  isSmallScreen && { marginBottom: 8, marginTop: -2 },
                  { opacity: fadeAnim },
                ]}
              >
                <View style={styles.welcomeTitleRow}>
                  <View style={styles.welcomeWordRow}>
                    {'Welcome'.split('').map((char, index) => {
                      const colors = [
                        '#FF6B6B',
                        '#FF9F43',
                        '#FECA57',
                        '#1DD1A1',
                        '#54A0FF',
                        '#6C48DF',
                        '#FF6B8A',
                      ];
                      return (
                        <Text
                          key={index}
                          style={[
                            styles.welcomeChar,
                            {
                              color: colors[index % colors.length],
                              fontSize: charFontSize,
                              lineHeight: charLineHeight,
                            },
                          ]}
                        >
                          {char}
                        </Text>
                      );
                    })}
                  </View>
                  <View style={[styles.welcomeWordRow, { marginLeft: 8 }]}>
                    {'Back!'.split('').map((char, index) => {
                      const colors = ['#FF9F43', '#FECA57', '#1DD1A1', '#54A0FF', '#8B5CF6'];
                      return (
                        <Text
                          key={index}
                          style={[
                            styles.welcomeChar,
                            {
                              color: colors[index % colors.length],
                              fontSize: charFontSize,
                              lineHeight: charLineHeight,
                            },
                          ]}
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
                  isSmallScreen && styles.cardSmall,
                  {
                    opacity: fadeAnim,
                    transform: [{ translateY: slideAnim }],
                  },
                  shakeStyle,
                ]}
              >
                {/* Card Cute Header Tag */}
                <View style={[styles.cardHeaderTag, isSmallScreen && { marginBottom: 10 }]}>
                  <Icon name="school" size={13} color="#7C3AED" />
                  <Text style={styles.cardHeaderTagText}>STUDENT & PARENT LOGIN</Text>
                </View>

                {/* Identifier Input (Mobile or Email) */}
                <View style={[styles.inputGroup, isSmallScreen && { marginBottom: 10 }]}>
                  <View style={styles.labelRow}>
                    <View style={[styles.iconCircle, { backgroundColor: '#FFF0F5' }]}>
                      <Icon name="phone-portrait" size={12} color="#FF6B8A" />
                    </View>
                    <Text style={styles.inputLabel}>Mobile Number or Email</Text>
                    <Text style={styles.requiredStar}>*</Text>
                  </View>
                  <View style={styles.inputContainer}>
                    {isNumericPhone ? (
                      <View style={styles.prefixWrapper}>
                        <Text style={styles.phonePrefix}>+91</Text>
                        <View style={styles.prefixDivider} />
                      </View>
                    ) : (
                      <Icon
                        name={identifier.includes('@') ? 'mail' : 'person-outline'}
                        size={18}
                        color="#FF9F43"
                        style={styles.inputIcon}
                      />
                    )}
                    <TextInput
                      style={styles.textInput}
                      placeholder="Mobile number or email"
                      placeholderTextColor="#94A3B8"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoCorrect={false}
                      autoComplete="username"
                      textContentType="username"
                      importantForAutofill="yes"
                      value={identifier}
                      onFocus={() => setShowSuggestions(true)}
                      onChangeText={(text) => {
                        setIdentifier(text);
                        setShowSuggestions(true);
                      }}
                    />
                    {(isValidPhone || isValidEmail) && (
                      <Icon name="checkmark-circle" size={20} color="#10B981" />
                    )}
                  </View>

                  {/* Saved Account Options / Suggestions */}
                  {showSuggestions && matchingSuggestions.length > 0 && (
                    <View style={styles.suggestionsContainer}>
                      <View style={styles.suggestionsHeader}>
                        <Icon name="bookmark-outline" size={12} color="#7C3AED" />
                        <Text style={styles.suggestionsHeaderText}>SAVED LOGINS (TAP TO FILL)</Text>
                        <View style={{ flex: 1 }} />
                        <TouchableOpacity
                          onPress={() => setShowSuggestions(false)}
                          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                        >
                          <Icon name="close" size={14} color="#94A3B8" />
                        </TouchableOpacity>
                      </View>
                      {matchingSuggestions.map((item, idx) => {
                        const val = typeof item === 'string' ? item : item.identifier;
                        const name = typeof item === 'object' && item.name ? item.name : null;
                        const isNum = /^\d+$/.test(val);
                        return (
                          <TouchableOpacity
                            key={idx}
                            style={styles.suggestionItem}
                            onPress={() => handleSelectSuggestion(item)}
                            activeOpacity={0.7}
                          >
                            <View style={styles.suggestionIconWrapper}>
                              <Icon
                                name={isNum ? 'phone-portrait' : 'mail'}
                                size={12}
                                color="#7C3AED"
                              />
                            </View>
                            <View style={styles.suggestionTextWrapper}>
                              <Text style={styles.suggestionIdText}>
                                {isNum ? `+91 ${val}` : val}
                              </Text>
                              {name ? (
                                <Text style={styles.suggestionNameText}>{name}</Text>
                              ) : null}
                            </View>
                            <TouchableOpacity
                              onPress={(e) => {
                                e.stopPropagation();
                                handleRemoveSuggestion(item);
                              }}
                              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                              style={styles.suggestionRemoveBtn}
                            >
                              <Icon name="close-circle" size={16} color="#CBD5E1" />
                            </TouchableOpacity>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  )}
                </View>

                {/* Password Input */}
                <View style={[styles.inputGroup, { marginBottom: 2 }]}>
                  <View style={styles.labelRow}>
                    <View style={[styles.iconCircle, { backgroundColor: '#F0F9FF' }]}>
                      <Icon name="lock-closed" size={12} color="#54A0FF" />
                    </View>
                    <Text style={styles.inputLabel}>Password</Text>
                    <Text style={styles.requiredStar}>*</Text>
                  </View>
                  <View style={styles.inputContainer}>
                    <Icon name="key" size={18} color="#54A0FF" style={styles.inputIcon} />
                    <TextInput
                      style={styles.textInput}
                      placeholder="Enter your secret password"
                      placeholderTextColor="#94A3B8"
                      secureTextEntry={!showPassword}
                      value={password}
                      onChangeText={setPassword}
                      autoCapitalize="none"
                      onFocus={() => {
                        setShowSuggestions(false);
                        // Gentle auto-scroll to keep password and action buttons visible
                        setTimeout(() => {
                          scrollViewRef.current?.scrollToEnd({ animated: true });
                        }, 120);
                      }}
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

                {/* Row: Forgot Password on Left & Small Submit Button on Right */}
                <View style={styles.actionRow}>
                  {/* Forgot Password Button (Left Aligned) */}
                  <TouchableOpacity
                    onPress={handleForgotPassword}
                    activeOpacity={0.7}
                    style={styles.forgotPasswordTouchable}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    accessibilityLabel="Forgot Password"
                    accessibilityRole="button"
                  >
                    <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
                  </TouchableOpacity>

                  {/* Small Submit Action Button (Right Aligned) */}
                  <AnimatedPressable
                    style={styles.smallSubmitBtn}
                    onPress={handleLogin}
                    disabled={loading}
                    activeOpacity={0.85}
                    scaleTo={0.93}
                    accessibilityLabel="Submit"
                    accessibilityRole="button"
                  >
                    <LinearGradient
                      colors={['#8B5CF6', '#6C48DF', '#4E2FB8']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.smallSubmitGradient}
                    >
                      {loading ? (
                        <ActivityIndicator color="#FFF" size="small" />
                      ) : (
                        <Text style={styles.smallSubmitBtnText}>Submit</Text>
                      )}
                    </LinearGradient>
                  </AnimatedPressable>
                </View>

                {/* Register Link Prompt */}
                <View style={[styles.registerRow, isSmallScreen && { marginTop: 10, paddingTop: 10 }]}>
                  <Text style={styles.registerPrompt}>New to KahaniLand?</Text>
                  <TouchableOpacity
                    onPress={() => navigation.navigate('Register')}
                    activeOpacity={0.7}
                    style={styles.registerLinkTouchable}
                  >
                    <Text
                      style={styles.registerLink}
                      numberOfLines={1}
                      adjustsFontSizeToFit={true}
                      minimumFontScale={0.85}
                    >
                      Create Free Account 🎉
                    </Text>
                  </TouchableOpacity>
                </View>
              </Animated.View>

              {/* Kid Safety & Trust Badge */}
              <View style={[styles.footerSection, isSmallScreen && { marginTop: 12 }]}>
                <View style={styles.safetyBadge}>
                  <Icon name="shield-checkmark" size={15} color="#10B981" />
                  <Text
                    style={styles.safetyText}
                    numberOfLines={1}
                    adjustsFontSizeToFit={true}
                    minimumFontScale={0.8}
                  >
                    ✨ 100% Kid Safe • Certified Learning Platform ✨
                  </Text>
                </View>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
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
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  contentWrapper: {
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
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
  logoBadgeOuter: {
    backgroundColor: '#FFFFFF',
    borderWidth: 3.5,
    borderColor: '#8B5CF6',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 12,
    elevation: 8,
  },
  logoBadgeInner: {
    backgroundColor: '#FFF9E6',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  sparkleBadge: {
    position: 'absolute',
    top: -3,
    right: -3,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FF6B8A',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  titleSection: {
    alignItems: 'center',
    marginTop: -2,
    marginBottom: 12,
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
    fontWeight: '900',
    letterSpacing: 0.5,
    includeFontPadding: false,
    textShadowColor: 'rgba(255, 255, 255, 0.95)',
    textShadowOffset: { width: 0, height: 1.5 },
    textShadowRadius: 4,
  },
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    borderRadius: 26,
    paddingHorizontal: 20,
    paddingVertical: 18,
    borderWidth: 2.5,
    borderColor: '#8B5CF6',
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 14,
    elevation: 8,
  },
  cardSmall: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 22,
  },
  cardHeaderTag: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: '#F3E8FF',
    paddingHorizontal: 12,
    paddingVertical: 4.5,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#D8B4FE',
    marginBottom: 12,
  },
  cardHeaderTagText: {
    color: '#7C3AED',
    fontSize: 10.5,
    fontWeight: '900',
    letterSpacing: 0.8,
    marginLeft: 5,
    includeFontPadding: false,
  },
  inputGroup: {
    marginBottom: 12,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  iconCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 6,
  },
  inputLabel: {
    color: '#2D3436',
    fontSize: 12.5,
    fontWeight: '700',
    letterSpacing: 0.2,
    includeFontPadding: false,
  },
  requiredStar: {
    color: '#FF6B6B',
    fontSize: 13,
    fontWeight: '900',
    marginLeft: 4,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    paddingHorizontal: 14,
    height: 48,
  },
  prefixWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 8,
  },
  phonePrefix: {
    color: '#475569',
    fontSize: 14.5,
    fontWeight: '800',
    includeFontPadding: false,
  },
  prefixDivider: {
    width: 1,
    height: 16,
    backgroundColor: '#CBD5E1',
    marginLeft: 8,
  },
  inputIcon: {
    marginRight: 8,
  },
  textInput: {
    flex: 1,
    color: '#1E293B',
    fontSize: 14.5,
    fontWeight: '600',
    paddingVertical: 0,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  eyeBtn: {
    padding: 6,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 6,
  },
  smallSubmitBtn: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#6C48DF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
    shadowRadius: 6,
    elevation: 4,
    minWidth: 110,
  },
  smallSubmitGradient: {
    flexDirection: 'row',
    paddingVertical: 10,
    paddingHorizontal: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
  },
  smallSubmitBtnText: {
    color: '#FFFFFF',
    fontSize: 14.5,
    fontWeight: '900',
    letterSpacing: 0.4,
    textAlign: 'center',
    includeFontPadding: false,
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  forgotPasswordTouchable: {
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
  forgotPasswordText: {
    color: '#7C3AED',
    fontSize: 13,
    fontWeight: '700',
    includeFontPadding: false,
    letterSpacing: 0.1,
  },
  suggestionsContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    marginTop: 6,
    padding: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
  },
  suggestionsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    marginBottom: 4,
  },
  suggestionsHeaderText: {
    color: '#7C3AED',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginLeft: 4,
    includeFontPadding: false,
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 8,
    backgroundColor: '#F8FAFC',
    marginBottom: 4,
  },
  suggestionIconWrapper: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#EDE9FE',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  suggestionTextWrapper: {
    flex: 1,
  },
  suggestionIdText: {
    color: '#1E293B',
    fontSize: 13,
    fontWeight: '700',
    includeFontPadding: false,
  },
  suggestionNameText: {
    color: '#64748B',
    fontSize: 10.5,
    fontWeight: '500',
    includeFontPadding: false,
  },
  suggestionRemoveBtn: {
    padding: 4,
  },
  registerRow: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  registerPrompt: {
    color: '#64748B',
    fontSize: 12.5,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 2,
    includeFontPadding: false,
  },
  registerLinkTouchable: {
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  registerLink: {
    color: '#7C3AED',
    fontSize: 16.5,
    fontWeight: '900',
    textAlign: 'center',
    includeFontPadding: false,
  },
  footerSection: {
    alignItems: 'center',
    marginTop: 14,
    marginBottom: 4,
  },
  safetyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#A7F3D0',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 2,
    maxWidth: '92%',
  },
  safetyText: {
    color: '#065F46',
    fontSize: 11.5,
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
