import React, { useState, useRef, useEffect, useMemo } from 'react';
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
  ImageBackground,
  Dimensions,
  Alert,
  Animated,
  Modal,
  Image,
  useWindowDimensions,
  PixelRatio,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Svg, { Path, TextPath } from 'react-native-svg';
import authService from '../../services/authService';
import sessionService from '../../services/sessionService';
import { useScreenInsets } from '../../hooks/useScreenInsets';
import { AnimatedPressable, useReducedMotion } from '../../components/AnimatedUI';

export default function WelcomeScreen({ navigation }) {
  const {
    windowWidth: W,
    windowHeight: H,
    usableHeight,
    usableWidth,
    top: topInset,
    bottom: bottomInset,
    isTablet,
    isLandscape,
  } = useScreenInsets();

  // ============================================================
  // RESPONSIVE BREAKPOINTS (Using dynamic usable dimensions)
  // ============================================================
  const isLargePhone = W >= 414 && !isTablet;
  const isMediumPhone = W >= 375 && W < 414;
  const isSmallPhone = W >= 320 && W < 375;
  const isTinyPhone = W < 320;

  const isSmall = usableHeight < 680;   // short screens
  const isShort = usableHeight < 730;   // medium short screens
  const isVeryShort = usableHeight < 620;

  // ============================================================
  // SCALING HELPERS
  // ============================================================
  // Base width reference: 375 (iPhone X). Base usable height: 750.
  const widthRatio = W / 375;
  const heightRatio = usableHeight / 750;

  // Clamp scale factors to prevent runaway sizing on tablets
  const clampedWidthRatio = Math.min(Math.max(widthRatio, 0.85), 1.35);
  const clampedHeightRatio = Math.min(Math.max(heightRatio, 0.85), 1.35);

  const scale = (size) => size * clampedWidthRatio;
  const vScale = (size) => size * clampedHeightRatio;
  const mScale = (size, factor = 0.5) =>
    size + (scale(size) - size) * factor;

  // Font scale (respect user's accessibility setting but keep it bounded)
  const fontScaleFactor = Math.min(Math.max(PixelRatio.getFontScale(), 0.9), 1.2);
  const fScale = (size) => size * clampedWidthRatio * fontScaleFactor;

  // ============================================================
  // STYLES FACTORY
  // ============================================================
  const styles = useMemo(
    () =>
      createStyles({
        W,
        H,
        usableHeight,
        usableWidth,
        topInset,
        bottomInset,
        scale,
        vScale,
        mScale,
        fScale,
        isTablet,
        isLargePhone,
        isMediumPhone,
        isSmallPhone,
        isTinyPhone,
        isSmall,
        isShort,
        isVeryShort,
      }),
    [W, H, usableHeight, usableWidth, topInset, bottomInset]
  );

  const [screen, setScreen] = useState('welcome');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [showChildWarning, setShowChildWarning] = useState(false);
  const [showInteractiveWarning, setShowInteractiveWarning] = useState(false);
  const [isPhoneFocused, setIsPhoneFocused] = useState(false);
  const [isOtpFocused, setIsOtpFocused] = useState(false);

  // Animation values
  const reducedMotion = useReducedMotion();
  const bounceAnim = useRef(new Animated.Value(0)).current;
  const sparkleAnim = useRef(new Animated.Value(0)).current;
  const modalScale = useRef(new Animated.Value(0)).current;
  const modalFade = useRef(new Animated.Value(0)).current;
  const pandaBounce = useRef(new Animated.Value(0)).current;
  const phoneFocusAnim = useRef(new Animated.Value(0)).current;
  const otpFocusAnim = useRef(new Animated.Value(0)).current;
  const buttonScale = useRef(new Animated.Value(1)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const titleGlow = useRef(new Animated.Value(0)).current;
  const textBounce = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const logoScale = useRef(new Animated.Value(1)).current;
  const letsGoAnim = useRef(new Animated.Value(0)).current;
  const shimmerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reducedMotion) {
      fadeAnim.setValue(1);
      return;
    }

    fadeAnim.setValue(1);

    const loops = [
      Animated.loop(
        Animated.sequence([
          Animated.timing(bounceAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
          Animated.timing(bounceAnim, { toValue: 0, duration: 1000, useNativeDriver: true }),
        ])
      ),
      Animated.loop(
        Animated.sequence([
          Animated.timing(sparkleAnim, { toValue: 1, duration: 1500, useNativeDriver: true }),
          Animated.timing(sparkleAnim, { toValue: 0, duration: 1500, useNativeDriver: true }),
        ])
      ),
      Animated.loop(
        Animated.sequence([
          Animated.timing(titleGlow, { toValue: 1, duration: 2000, useNativeDriver: false }),
          Animated.timing(titleGlow, { toValue: 0, duration: 2000, useNativeDriver: false }),
        ])
      ),
      Animated.loop(
        Animated.sequence([
          Animated.timing(textBounce, { toValue: 1, duration: 800, useNativeDriver: true }),
          Animated.timing(textBounce, { toValue: 0, duration: 800, useNativeDriver: true }),
        ])
      ),
      Animated.loop(
        Animated.timing(rotateAnim, { toValue: 1, duration: 30000, useNativeDriver: true })
      ),
      Animated.loop(
        Animated.sequence([
          Animated.timing(scaleAnim, { toValue: 1.05, duration: 1500, useNativeDriver: true }),
          Animated.timing(scaleAnim, { toValue: 1, duration: 1500, useNativeDriver: true }),
        ])
      ),
      Animated.loop(
        Animated.sequence([
          Animated.timing(logoScale, { toValue: 1.08, duration: 1200, useNativeDriver: true }),
          Animated.timing(logoScale, { toValue: 1, duration: 1200, useNativeDriver: true }),
        ])
      ),
      Animated.loop(
        Animated.sequence([
          Animated.timing(letsGoAnim, { toValue: 1, duration: 900, useNativeDriver: true }),
          Animated.timing(letsGoAnim, { toValue: 0, duration: 900, useNativeDriver: true }),
        ])
      ),
      Animated.loop(
        Animated.sequence([
          Animated.timing(shimmerAnim, { toValue: 1, duration: 1400, useNativeDriver: true }),
          Animated.delay(500),
          Animated.timing(shimmerAnim, { toValue: 0, duration: 1400, useNativeDriver: true }),
          Animated.delay(500),
        ])
      ),
    ];

    loops.forEach((l) => l.start());
    return () => loops.forEach((l) => l.stop());
  }, [reducedMotion]);

  useEffect(() => {
    const progress = phoneNumber.length / 10;
    Animated.timing(progressAnim, {
      toValue: progress,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [phoneNumber]);

  const animatePress = (callback) => {
    Animated.sequence([
      Animated.timing(buttonScale, { toValue: 0.85, duration: 150, useNativeDriver: true }),
      Animated.timing(buttonScale, { toValue: 1.1, duration: 150, useNativeDriver: true }),
      Animated.timing(buttonScale, { toValue: 1, duration: 150, useNativeDriver: true }),
    ]).start(() => {
      if (callback) callback();
    });
  };

  const bounceInterpolate = bounceAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, -6, 0],
  });

  const sparkleInterpolate = sparkleAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 1, 0],
  });

  const titleGlowInterpolate = titleGlow.interpolate({
    inputRange: [0, 1],
    outputRange: ['rgba(255, 215, 0, 0.3)', 'rgba(255, 215, 0, 0.8)'],
  });

  const textBounceInterpolate = textBounce.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, -4, 0],
  });

  const rotateInterpolate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const letsGoTranslate = letsGoAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, -8, 0],
  });

  const shimmerTranslate = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-140, 300],
  });

  const phoneBorderColor = phoneFocusAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['#ebddd2', '#6C48DF'],
  });

  const otpBorderColor = otpFocusAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['#ebddd2', '#6C48DF'],
  });

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  const handleParentPress = () => {
    setShowChildWarning(false);
    animatePress(() => navigation.navigate('Login'));
  };

  const handleChildPress = () => {
    animatePress(() => {
      setShowInteractiveWarning(true);
      Animated.parallel([
        Animated.spring(modalScale, { toValue: 1, friction: 6, tension: 40, useNativeDriver: true }),
        Animated.timing(modalFade, { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.spring(pandaBounce, { toValue: 1, friction: 3, tension: 50, useNativeDriver: true }),
      ]).start();
    });
  };

  const closeInteractiveWarning = () => {
    Animated.parallel([
      Animated.timing(modalScale, { toValue: 0, duration: 300, useNativeDriver: true }),
      Animated.timing(modalFade, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start(() => {
      setShowInteractiveWarning(false);
      modalScale.setValue(0);
      modalFade.setValue(0);
    });
  };

  const handleGotIt = () => {
    Animated.sequence([
      Animated.timing(buttonScale, { toValue: 0.85, duration: 150, useNativeDriver: true }),
      Animated.timing(buttonScale, { toValue: 1, duration: 150, useNativeDriver: true }),
    ]).start(() => closeInteractiveWarning());
  };

  const handleLoginPress = () => {
    if (phoneNumber.length === 10) {
      animatePress(() => setScreen('otp'));
    } else {
      Alert.alert(
        '📱 Invalid Number',
        'Please enter a valid 10-digit phone number.\n\nExample: 9876543210',
        [{ text: 'OK', style: 'default' }]
      );
    }
  };

  const handleOtpPress = async () => {
    if (otp.length === 4) {
      try {
        await authService.loginOrRegister(phoneNumber, 'Student', 'nursery');
      } catch (err) {
        console.warn('Backend login warning:', err);
      }
      animatePress(() => setScreen('home'));
    } else {
      Alert.alert('📝 OTP Required', 'Please enter a 4-digit OTP.\n\nExample: 1234', [{ text: 'OK' }]);
    }
  };

  const handleLetsGo = () => {
    animatePress(() => navigation.replace('Main'));
  };

  const handleBack = () => {
    setShowChildWarning(false);
    animatePress(() => setScreen('welcome'));
  };

  const animatedBounceStyle = { transform: [{ translateY: bounceInterpolate }] };
  const animatedSparkleStyle = { opacity: sparkleInterpolate };
  const animatedFadeStyle = { opacity: fadeAnim };
  const animatedTitleGlowStyle = {
    textShadowColor: titleGlowInterpolate,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  };
  const animatedTextBounceStyle = { transform: [{ translateY: textBounceInterpolate }] };
  const animatedRotateStyle = { transform: [{ rotate: rotateInterpolate }] };
  const buttonScaleStyle = { transform: [{ scale: buttonScale }] };

  // ---- Interactive Warning Modal ----
  const renderInteractiveWarning = () => (
    <Modal
      transparent={true}
      visible={showInteractiveWarning}
      animationType="none"
      onRequestClose={closeInteractiveWarning}
    >
      <View style={styles.modalOverlay}>
        <Animated.View
          style={[
            styles.modalContainer,
            {
              opacity: modalFade,
              transform: [{ scale: modalScale }],
            },
          ]}
        >
          <Animated.View
            style={[
              styles.pandaWrapper,
              {
                transform: [
                  {
                    scale: pandaBounce.interpolate({
                      inputRange: [0, 0.5, 0.8, 1],
                      outputRange: [0.5, 1.1, 0.95, 1],
                    }),
                  },
                ],
              },
            ]}
          >
            <Image
              source={require('../../assets/icons/pandu.png')}
              style={styles.pandaImage}
              resizeMode="contain"
            />
          </Animated.View>

          <Text style={styles.childModalTitle}>Parent Area</Text>
          <Text style={styles.childModalMessage}>Please ask a parent to continue.</Text>

          <TouchableOpacity activeOpacity={0.8} style={styles.gotItButton} onPress={handleGotIt}>
            <Text style={styles.buttonText}>Got it</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </Modal>
  );

  // ---- Welcome Screen ----
  const renderWelcome = () => (
    <LinearGradient
      colors={['#ECE4FF', '#F3EEFF', '#EDE6FF']}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={styles.backgroundImage}
    >
      <View style={styles.ambientCloudTopRight} pointerEvents="none" />
      <View style={styles.ambientCloudTopLeft} pointerEvents="none" />
      <View style={styles.safeArea}>
        <ScrollView
          style={styles.welcomeScroll}
          contentContainerStyle={styles.welcomeScrollContent}
          showsVerticalScrollIndicator={false}
          bounces={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.container}>
          {/* Decorative floating circles */}
          <Animated.View style={[styles.floatingElements, animatedRotateStyle]}>
            <View style={[styles.floatCircle, styles.floatCircle1]} />
            <View style={[styles.floatCircle, styles.floatCircle2]} />
            <View style={[styles.floatCircle, styles.floatCircle3]} />
            <View style={[styles.floatCircle, styles.floatCircle4]} />
          </Animated.View>

          <Animated.View style={[styles.card, animatedBounceStyle, animatedFadeStyle]}>
            {/* Logo */}
            <View style={styles.logoContainer}>
              <Animated.View style={[styles.logoWrapper, animatedTitleGlowStyle]}>
                <Image
                  source={require('../../assets/images/welcome1.png')}
                  style={styles.logoImage}
                />
              </Animated.View>
            </View>

            {/* App name */}
            <Animated.View style={[styles.appNameWrapper, animatedTextBounceStyle]}>
              <View style={styles.appNameRow}>
                {['K', 'a', 'h', 'a', 'n', 'i', 'L', 'a', 'n', 'd'].map((char, index) => {
                  const colors = ['#FF6B6B', '#FF9F43', '#FECA57', '#1DD1A1', '#54A0FF', '#5F27CD', '#FF6B6B', '#FF9F43', '#FECA57', '#1DD1A1'];
                  const color = colors[index % colors.length];
                  return (
                    <Text key={index} style={[styles.appNameChar, { color }]}>
                      {char}
                    </Text>
                  );
                })}
              </View>
            </Animated.View>

            {/* Tagline */}
            <Animated.Text style={[styles.tagline, animatedSparkleStyle]}>
              ✨ Where Stories Come to Life! ✨
            </Animated.Text>

            {/* Divider */}
            <View style={styles.dividerContainer}>
              <View style={styles.dividerLine} />
              <Animated.Text style={[styles.dividerDot, animatedSparkleStyle]}>✦</Animated.Text>
              <View style={styles.dividerLine} />
            </View>

            <Animated.Text style={[styles.questionText, animatedTextBounceStyle]}>
              I am a...
            </Animated.Text>

            <View style={styles.optionsContainer}>
              {/* Parent card */}
              <View style={{ width: '100%', alignItems: 'center' }}>
                <AnimatedPressable activeOpacity={0.9} scaleTo={0.95} onPress={handleParentPress}>
                  <LinearGradient
                    colors={['#FF6B8A', '#FF9F43', '#FFD93D']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.optionCard}
                  >
                    <View style={styles.optionContent}>
                      <View style={styles.optionLeft}>
                        <View style={styles.avatarCircle}>
                          <Text style={styles.avatarEmoji}>👨‍👩‍👦</Text>
                        </View>
                        <View style={{ flexShrink: 1 }}>
                          <Text style={styles.optionTitle}>Parent</Text>
                          <Text style={styles.optionSubText} numberOfLines={2}>
                            ✨ I will guide and explore
                          </Text>
                        </View>
                      </View>
                      <Text style={styles.optionArrow}>→</Text>
                    </View>
                  </LinearGradient>
                </AnimatedPressable>
              </View>

              {/* Child card */}
              <View style={{ width: '100%', alignItems: 'center' }}>
                <AnimatedPressable activeOpacity={0.9} scaleTo={0.95} onPress={handleChildPress}>
                  <LinearGradient
                    colors={['#1DD1A1', '#54A0FF', '#8B5CF6']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.optionCard}
                  >
                    <View style={styles.optionContent}>
                      <View style={styles.optionLeft}>
                        <View style={styles.avatarCircle}>
                          <Image
                            source={require('../../assets/icons/pandu.png')}
                            style={styles.pandaAvatar}
                          />
                        </View>
                        <View style={{ flexShrink: 1 }}>
                          <Text style={styles.optionTitle}>Child</Text>
                          <Text style={styles.optionSubText} numberOfLines={2}>
                            🌟 I want to explore and have fun
                          </Text>
                        </View>
                      </View>
                      <Animated.Text style={[styles.optionBadge, animatedSparkleStyle]}>
                        ⭐
                      </Animated.Text>
                    </View>
                  </LinearGradient>
                </AnimatedPressable>
              </View>

            </View>

            {/* Footer */}
            <View style={styles.footerContainer}>
              <Text style={styles.footerText}>✨ KahaniLand ✨</Text>
            </View>
          </Animated.View>
        </View>
        </ScrollView>
      </View>
    </LinearGradient>
  );

  // ---- Login Screen ----
  const renderLogin = () => (
    <LinearGradient
      colors={['#ECE4FF', '#F3EEFF', '#EDE6FF']}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={styles.backgroundImage}
    >
      <View style={styles.ambientCloudTopRight} pointerEvents="none" />
      <View style={styles.ambientCloudTopLeft} pointerEvents="none" />
      <View style={styles.safeArea}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.container}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContainer}
            keyboardShouldPersistTaps="handled"
          >
            <Animated.View style={[styles.authCard, animatedBounceStyle, animatedFadeStyle]}>
              <TouchableOpacity onPress={handleBack} style={styles.backButton}>
                <Text style={styles.backButtonText}>← Back</Text>
              </TouchableOpacity>

              <View style={styles.authHeader}>
                <Text style={styles.authTitle}>👋Welcome Back!</Text>
                <Text style={styles.authSubtitle}>Let's start your magical journey ✨</Text>
              </View>

              <View style={styles.inputWrapper}>
                <View style={styles.inputLabelRow}>
                  <Text style={styles.inputLabel}>📱 Phone Number</Text>
                  {phoneNumber.length > 0 && (
                    <Text style={styles.inputStatusText}>
                      {phoneNumber.length === 10 ? '✅' : `${phoneNumber.length}/10`}
                    </Text>
                  )}
                </View>

                <Animated.View
                  style={[styles.inputContainer, { borderColor: phoneBorderColor }]}
                >
                  <Text style={styles.countryCode}>+91</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Enter phone number"
                    placeholderTextColor="#999"
                    keyboardType="phone-pad"
                    maxLength={10}
                    value={phoneNumber}
                    onChangeText={setPhoneNumber}
                    onFocus={() => {
                      setIsPhoneFocused(true);
                      Animated.spring(phoneFocusAnim, {
                        toValue: 1, friction: 5, tension: 40, useNativeDriver: true,
                      }).start();
                    }}
                    onBlur={() => {
                      setIsPhoneFocused(false);
                      Animated.spring(phoneFocusAnim, {
                        toValue: 0, friction: 5, tension: 40, useNativeDriver: true,
                      }).start();
                    }}
                  />
                  {phoneNumber.length === 10 && (
                    <Text style={styles.inputCheckmark}>✅</Text>
                  )}
                </Animated.View>

                <View style={styles.progressContainer}>
                  <View style={styles.progressBar}>
                    <Animated.View style={[styles.progressFill, { width: progressWidth }]} />
                  </View>
                  <View style={styles.progressDots}>
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
                      <View
                        key={i}
                        style={[
                          styles.progressDot,
                          i <= phoneNumber.length && styles.progressDotActive,
                        ]}
                      />
                    ))}
                  </View>
                </View>

                <Text style={styles.inputHelper}>
                  {phoneNumber.length === 0
                    ? '💡 Enter 10-digit number'
                    : phoneNumber.length < 10
                    ? `📝 ${phoneNumber.length}/10`
                    : '✅ Verified!'}
                </Text>
              </View>

              <Animated.View style={buttonScaleStyle}>
                <TouchableOpacity
                  style={[
                    styles.authButton,
                    phoneNumber.length === 10 && styles.authButtonActive,
                  ]}
                  onPress={handleLoginPress}
                  activeOpacity={0.7}
                >
                  <Text style={styles.authButtonText}>
                    {phoneNumber.length === 10 ? '📱 Send OTP' : '🔒 Enter number'}
                  </Text>
                </TouchableOpacity>
              </Animated.View>

              <Text style={styles.hintText}>💡 Enter any 10-digit number</Text>

            </Animated.View>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </LinearGradient>
  );

  // ---- OTP Screen ----
  const renderOtp = () => (
    <LinearGradient
      colors={['#ECE4FF', '#F3EEFF', '#EDE6FF']}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={styles.backgroundImage}
    >
      <View style={styles.ambientCloudTopRight} pointerEvents="none" />
      <View style={styles.ambientCloudTopLeft} pointerEvents="none" />
      <View style={styles.safeArea}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.container}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContainer}
            keyboardShouldPersistTaps="handled"
          >
            <Animated.View style={[styles.authCard, animatedBounceStyle, animatedFadeStyle]}>
              <TouchableOpacity onPress={() => setScreen('login')} style={styles.backButton}>
                <Text style={styles.backButtonText}>← Back</Text>
              </TouchableOpacity>

              <View style={styles.authHeader}>
                <Text style={styles.authTitle}>🔐 Verify OTP</Text>
                <Text style={styles.authSubtitle}>
                  Enter OTP sent to +91 {phoneNumber}
                </Text>
              </View>

              <View style={styles.inputWrapper}>
                <View style={styles.inputLabelRow}>
                  <Text style={styles.inputLabel}>🔑 OTP Code</Text>
                  {otp.length > 0 && (
                    <Text style={styles.inputStatusText}>
                      {otp.length === 4 ? '✅' : `${otp.length}/4`}
                    </Text>
                  )}
                </View>

                <Animated.View
                  style={[
                    styles.inputContainer,
                    styles.otpContainer,
                    { borderColor: otpBorderColor },
                  ]}
                >
                  <TextInput
                    style={[styles.input, styles.otpInput]}
                    placeholder="Enter OTP"
                    placeholderTextColor="#999"
                    keyboardType="number-pad"
                    maxLength={4}
                    value={otp}
                    onChangeText={setOtp}
                    onFocus={() => {
                      setIsOtpFocused(true);
                      Animated.spring(otpFocusAnim, {
                        toValue: 1, friction: 5, tension: 40, useNativeDriver: true,
                      }).start();
                    }}
                    onBlur={() => {
                      setIsOtpFocused(false);
                      Animated.spring(otpFocusAnim, {
                        toValue: 0, friction: 5, tension: 40, useNativeDriver: true,
                      }).start();
                    }}
                  />
                  {otp.length === 4 && <Text style={styles.inputCheckmark}>✅</Text>}
                </Animated.View>

                <View style={styles.otpDotsContainer}>
                  {[1, 2, 3, 4].map((i) => (
                    <View
                      key={i}
                      style={[
                        styles.otpDot,
                        i <= otp.length && styles.otpDotActive,
                        i === otp.length + 1 && isOtpFocused && styles.otpDotFocused,
                      ]}
                    />
                  ))}
                </View>

                <Text style={styles.inputHelper}>
                  {otp.length === 0
                    ? '💡 Enter 4-digit OTP'
                    : otp.length < 4
                    ? `📝 ${otp.length}/4`
                    : '✅ Ready to verify!'}
                </Text>
              </View>

              <Animated.View style={buttonScaleStyle}>
                <TouchableOpacity
                  style={[styles.authButton, otp.length === 4 && styles.authButtonActive]}
                  onPress={handleOtpPress}
                  activeOpacity={0.7}
                >
                  <Text style={styles.authButtonText}>
                    {otp.length === 4 ? '✅ Verify OTP' : '🔒 Enter OTP'}
                  </Text>
                </TouchableOpacity>
              </Animated.View>

              <TouchableOpacity
                style={styles.resendButton}
                onPress={() => {
                  Alert.alert('📨 OTP Resent', 'A new OTP has been sent!');
                  setOtp('');
                }}
              >
                <Text style={styles.resendText}>🔄 Resend OTP</Text>
              </TouchableOpacity>
            </Animated.View>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </LinearGradient>
  );

  // ---- Home Screen ----
  const renderHome = () => (
    <LinearGradient
      colors={['#ECE4FF', '#F3EEFF', '#EDE6FF']}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={styles.backgroundImage}
    >
      <View style={styles.ambientCloudTopRight} pointerEvents="none" />
      <View style={styles.ambientCloudTopLeft} pointerEvents="none" />
      <View style={styles.safeArea}>
        <View style={styles.container}>
          {/* Kahaniland Logo */}
          <Animated.View style={styles.homeLogoWrapper}>
            <Image
              source={require('../../assets/images/logo1.png')}
              style={styles.homeLogoImage}
              resizeMode="contain"
            />
          </Animated.View>

          {/* Center Welcome Image */}
          <Image
            source={require('../../assets/images/welcome1.png')}
            style={styles.homeWelcomeImage}
            resizeMode="contain"
          />

          {/* Let's Go Button */}
          <Animated.View
            style={[
              styles.letsGoWrapper,
              {
                transform: [{ translateY: letsGoTranslate }, { scale: buttonScale }],
              },
            ]}
          >
            <TouchableOpacity activeOpacity={0.85} onPress={handleLetsGo}>
              <LinearGradient
                colors={[
                  '#FF6B8A',
                  '#FF9F43',
                  '#FFD93D',
                  '#1DD1A1',
                  '#54A0FF',
                  '#8B5CF6',
                ]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.letsGoGradient}
              >
                <Animated.View
                  pointerEvents="none"
                  style={[
                    styles.shimmer,
                    {
                      transform: [
                        { translateX: shimmerTranslate },
                        { skewX: '-20deg' },
                      ],
                    },
                  ]}
                >
                  <LinearGradient
                    colors={[
                      'rgba(255,255,255,0)',
                      'rgba(255,255,255,0.75)',
                      'rgba(255,255,255,0)',
                    ]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.shimmerGradient}
                  />
                </Animated.View>

                <Text style={styles.letsGoText}>🚀 Let's Go →</Text>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </View>
    </LinearGradient>
  );

  // ---- Render ----
  if (screen === 'welcome')
    return (
      <>
        <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />
        {renderWelcome()}
        {renderInteractiveWarning()}
      </>
    );
  if (screen === 'login') return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />
      {renderLogin()}
    </>
  );
  if (screen === 'otp') return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />
      {renderOtp()}
    </>
  );
  if (screen === 'home') return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />
      {renderHome()}
    </>
  );

  return null;
}

// ============================================================
// RESPONSIVE STYLES FACTORY
// ============================================================
const createStyles = ({
  W,
  H,
  usableHeight,
  usableWidth,
  topInset,
  bottomInset,
  scale,
  vScale,
  mScale,
  fScale,
  isTablet,
  isLargePhone,
  isMediumPhone,
  isSmallPhone,
  isTinyPhone,
  isSmall,
  isShort,
  isVeryShort,
}) => {
  // ============================================================
  // Pre-computed responsive values
  // ============================================================
  // Card max width: on tablets, keep card content centered & narrower
  const cardMaxWidth = isTablet ? Math.min(W * 0.65, 520) : W * 0.95;
  const authCardMaxWidth = isTablet ? Math.min(W * 0.55, 480) : W * 0.95;

  // Logo sizing (Dynamically bounded by usableHeight and width so cards & footer never overflow)
  const logoBase = isTablet
    ? Math.min(W * 0.5, 360)
    : isVeryShort
    ? Math.min(W * 0.7, usableHeight * 0.28, 220)
    : isSmall
    ? Math.min(W * 0.78, usableHeight * 0.32, 260)
    : Math.min(W * 0.84, usableHeight * 0.35, 320);
  const logoSize = Math.max(140, Math.min(logoBase, 340));

  // Option card
  const optionCardWidth = isTablet
    ? Math.min(W * 0.5, 420)
    : Math.min(W * 0.78, 320);

  // Home screen
  const homeLogoHeight = isVeryShort ? vScale(110) : vScale(150);
  const homeLogoTop = isVeryShort
    ? vScale(30)
    : isSmall
    ? vScale(45)
    : vScale(65);
  const homeWelcomeImgHeight = isVeryShort
    ? H * 0.36
    : isSmall
    ? H * 0.42
    : H * 0.5;
  const homeWelcomeImgTop = isVeryShort
    ? vScale(120)
    : isSmall
    ? vScale(150)
    : vScale(210);
  const letsGoBottom = isVeryShort
    ? vScale(45)
    : isSmall
    ? vScale(60)
    : vScale(90);

  // Modal
  const modalPaddingTop = isVeryShort
    ? vScale(50)
    : isSmall
    ? vScale(80)
    : vScale(130);
  const modalMinHeight = isVeryShort
    ? H * 0.65
    : isSmall
    ? H * 0.55
    : isTablet
    ? 420
    : 380;
  const pandaSize = isVeryShort
    ? scale(120)
    : isSmall
    ? scale(150)
    : isTablet
    ? scale(240)
    : scale(200);

  // Font sizes with adaptive scaling
  const fontSize = {
    appName: isTablet ? fScale(40) : isTinyPhone ? fScale(24) : fScale(30),
    tagline: isTablet ? fScale(16) : fScale(13),
    question: isTablet ? fScale(22) : fScale(18),
    optionTitle: isTablet ? fScale(18) : fScale(15),
    optionSubText: isTablet ? fScale(12) : fScale(10),
    authTitle: isTablet ? fScale(28) : fScale(24),
    authSubtitle: isTablet ? fScale(15) : fScale(13),
    backButton: isTablet ? fScale(16) : fScale(14),
    inputLabel: isTablet ? fScale(15) : fScale(13),
    input: isTablet ? fScale(18) : fScale(16),
    otpInput: isTablet ? fScale(26) : fScale(22),
    countryCode: isTablet ? fScale(16) : fScale(14),
    helper: isTablet ? fScale(13) : fScale(11),
    authButton: isTablet ? fScale(17) : fScale(15),
    resend: isTablet ? fScale(16) : fScale(14),
    hint: isTablet ? fScale(13) : fScale(11),
    letsGo: isTablet ? fScale(22) : fScale(18),
    modalTitle: isTablet ? fScale(24) : fScale(20),
    modalMessage: isTablet ? fScale(16) : fScale(14),
    gotItButton: isTablet ? fScale(18) : fScale(16),
    footer: isTablet ? fScale(13) : fScale(11),
    dividerDot: isTablet ? fScale(14) : fScale(12),
  };

  // Spacing
  const spacing = {
    cardPaddingH: isTablet ? scale(40) : scale(20),
    cardPaddingV: isVeryShort ? vScale(12) : vScale(20),
    containerPaddingH: isTablet ? scale(40) : scale(16),
    optionGap: isVeryShort ? vScale(6) : vScale(10),
    logoMarginTop: isVeryShort
      ? vScale(0)
      : isSmall
      ? vScale(5)
      : vScale(20),
  };

  return StyleSheet.create({
    backgroundImage: {
      flex: 1,
      width: W,
      height: H,
    },
    safeArea: {
      flex: 1,
      paddingTop: topInset,
      paddingBottom: bottomInset,
    },
    welcomeScroll: {
      flex: 1,
    },
    welcomeScrollContent: {
      flexGrow: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingBottom: Math.max(bottomInset, 16),
    },
    container: {
      flex: 1,
      width: '100%',
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: spacing.containerPaddingH,
      position: 'relative',
    },
    scrollContainer: {
      flexGrow: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: spacing.containerPaddingH,
      paddingVertical: vScale(20),
    },
    childModalTitle: {
      fontSize: fontSize.modalTitle,
      fontWeight: '700',
      color: '#4A148C',
      textAlign: 'center',
      marginTop: 5,
      marginBottom: 8,
    },
    childModalMessage: {
      fontSize: fontSize.modalMessage,
      color: '#5D4037',
      textAlign: 'center',
      marginBottom: 20,
    },

    // ============================================================
    // Floating decorative circles (fully proportional)
    // ============================================================
    floatingElements: {
      position: 'absolute',
      width: W,
      height: H,
      zIndex: 0,
    },
    floatCircle: {
      position: 'absolute',
      borderRadius: 999,
      opacity: 0.08,
    },
    floatCircle1: {
      width: W * 0.5,
      height: W * 0.5,
      top: -W * 0.13,
      right: -W * 0.13,
      backgroundColor: '#6C48DF',
    },
    floatCircle2: {
      width: W * 0.4,
      height: W * 0.4,
      bottom: H * 0.06,
      left: -W * 0.08,
      backgroundColor: '#FFB347',
    },
    floatCircle3: {
      width: W * 0.27,
      height: W * 0.27,
      top: '30%',
      left: -W * 0.05,
      backgroundColor: '#FF6B6B',
    },
    floatCircle4: {
      width: W * 0.21,
      height: W * 0.21,
      bottom: '20%',
      right: -W * 0.03,
      backgroundColor: '#4ECDC4',
    },

    // ============================================================
    // Welcome Card
    // ============================================================
    card: {
      width: '100%',
      maxWidth: cardMaxWidth,
      backgroundColor: 'transparent',
      borderRadius: 28,
      paddingHorizontal: spacing.cardPaddingH,
      paddingVertical: spacing.cardPaddingV,
      paddingBottom: vScale(18),
      borderWidth: 0,
      shadowOpacity: 0,
      elevation: 0,
      alignItems: 'center',
      zIndex: 1,
    },
    logoContainer: {
      marginBottom: 2,
    },
    logoWrapper: {
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: spacing.logoMarginTop,
    },
    logoImage: {
      width: logoSize,
      height: logoSize,
      resizeMode: 'contain',
    },
    appNameWrapper: {
      marginBottom: 2,
    },
    appNameRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    appNameChar: {
      fontSize: fontSize.appName,
      fontWeight: '800',
      letterSpacing: 1,
    },
    tagline: {
      fontSize: fontSize.tagline,
      fontWeight: '600',
      color: '#6d5c4c',
      letterSpacing: 0.5,
      marginBottom: 8,
      fontStyle: 'italic',
      textAlign: 'center',
    },
    dividerContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      width: '35%',
      marginBottom: 8,
    },
    dividerLine: {
      flex: 1,
      height: 1,
      backgroundColor: '#d8c6b4',
      opacity: 0.4,
    },
    dividerDot: {
      fontSize: fontSize.dividerDot,
      color: '#d8c6b4',
      marginHorizontal: 6,
    },
    questionText: {
      fontSize: fontSize.question,
      fontWeight: '700',
      color: '#2d241e',
      marginBottom: vScale(12),
      letterSpacing: 0.5,
    },
    optionsContainer: {
      width: '100%',
      gap: spacing.optionGap,
    },
    optionCard: {
      width: optionCardWidth,
      paddingVertical: vScale(8),
      paddingHorizontal: scale(12),
      borderRadius: 14,
      borderWidth: 2,
      borderColor: 'rgba(255,255,255,0.85)',
      alignSelf: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 4,
      elevation: 3,
      overflow: 'hidden',
    },
    optionContent: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    optionLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: scale(10),
      flex: 1,
    },
    avatarCircle: {
      width: scale(isTablet ? 46 : 36),
      height: scale(isTablet ? 46 : 36),
      borderRadius: scale(isTablet ? 23 : 18),
      backgroundColor: 'rgba(255,255,255,0.6)',
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: 'rgba(0,0,0,0.05)',
    },
    avatarEmoji: {
      fontSize: isTablet ? fScale(24) : fScale(18),
    },
    pandaAvatar: {
      width: scale(isTablet ? 38 : 30),
      height: scale(isTablet ? 38 : 30),
      resizeMode: 'contain',
    },
    optionTitle: {
      fontSize: fontSize.optionTitle,
      fontWeight: '700',
      color: '#2d241e',
    },
    optionSubText: {
      fontSize: fontSize.optionSubText,
      color: '#7f6b5b',
      fontWeight: '400',
      lineHeight: fontSize.optionSubText * 1.2,
      flexShrink: 1,
    },
    optionArrow: {
      fontSize: isTablet ? fScale(20) : fScale(16),
      color: '#b8a99a',
      fontWeight: '300',
      marginLeft: 4,
    },
    optionBadge: {
      fontSize: isTablet ? fScale(20) : fScale(16),
      position: 'absolute',
      top: -4,
      right: -4,
    },
    footerContainer: {
      marginTop: vScale(14),
      paddingTop: vScale(10),
      borderTopWidth: 1,
      borderTopColor: '#ede3d9',
      width: '100%',
      alignItems: 'center',
    },
    footerText: {
      fontSize: fontSize.footer,
      fontWeight: '500',
      color: '#bcab9b',
      letterSpacing: 0.5,
    },

    // ============================================================
    // Auth screens
    // ============================================================
    authCard: {
      width: '100%',
      maxWidth: authCardMaxWidth,
      backgroundColor: 'rgba(255, 248, 245, 0.92)',
      borderRadius: 32,
      paddingHorizontal: isTablet ? scale(36) : scale(24),
      paddingVertical: isVeryShort ? vScale(16) : vScale(28),
      borderWidth: 1,
      borderColor: 'rgba(255, 215, 175, 0.2)',
      shadowColor: '#6C48DF',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.1,
      shadowRadius: 20,
      elevation: 12,
    },
    authHeader: {
      marginBottom: vScale(16),
    },
    backButton: {
      marginBottom: vScale(12),
    },
    backButtonText: {
      fontSize: fontSize.backButton,
      fontWeight: '600',
      color: '#4f3f33',
    },
    authTitle: {
      fontSize: fontSize.authTitle,
      fontWeight: '700',
      color: '#1a1a2c',
      marginBottom: 2,
    },
    authSubtitle: {
      fontSize: fontSize.authSubtitle,
      color: '#6d5c4c',
    },
    inputWrapper: {
      marginBottom: vScale(14),
    },
    inputLabelRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 4,
    },
    inputLabel: {
      fontSize: fontSize.inputLabel,
      fontWeight: '600',
      color: '#4f3f33',
    },
    inputStatusText: {
      fontSize: fontSize.helper,
      fontWeight: '600',
      color: '#6C48DF',
    },
    inputContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#fff',
      borderRadius: 14,
      borderWidth: 2,
      borderColor: '#ebddd2',
      paddingHorizontal: scale(14),
      paddingVertical: 0,
    },
    input: {
      flex: 1,
      paddingVertical: vScale(12),
      fontSize: fontSize.input,
      color: '#2d241e',
    },
    otpContainer: {
      paddingHorizontal: scale(14),
    },
    otpInput: {
      textAlign: 'center',
      fontSize: fontSize.otpInput,
      letterSpacing: 6,
    },
    countryCode: {
      fontSize: fontSize.countryCode,
      fontWeight: '600',
      color: '#2d241e',
      marginRight: scale(10),
    },
    inputCheckmark: {
      fontSize: fScale(16),
      marginLeft: 6,
    },
    inputHelper: {
      fontSize: fontSize.helper,
      color: '#7f6b5b',
      marginTop: 4,
      paddingLeft: 4,
    },
    progressContainer: {
      marginTop: 4,
    },
    progressBar: {
      height: 3,
      backgroundColor: '#ebddd2',
      borderRadius: 2,
      overflow: 'hidden',
    },
    progressFill: {
      height: '100%',
      backgroundColor: '#6C48DF',
      borderRadius: 2,
    },
    progressDots: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: 4,
      paddingHorizontal: 2,
    },
    progressDot: {
      width: scale(isTinyPhone ? 6 : 8),
      height: scale(isTinyPhone ? 6 : 8),
      borderRadius: scale(isTinyPhone ? 3 : 4),
      backgroundColor: '#ebddd2',
      borderWidth: 1,
      borderColor: '#dcc4b2',
    },
    progressDotActive: {
      backgroundColor: '#6C48DF',
      borderColor: '#6C48DF',
    },
    otpDotsContainer: {
      flexDirection: 'row',
      justifyContent: 'center',
      marginTop: 6,
      gap: 10,
    },
    otpDot: {
      width: scale(14),
      height: scale(14),
      borderRadius: scale(7),
      backgroundColor: '#ebddd2',
      borderWidth: 2,
      borderColor: '#dcc4b2',
    },
    otpDotActive: {
      backgroundColor: '#6C48DF',
      borderColor: '#6C48DF',
    },
    otpDotFocused: {
      borderColor: '#6C48DF',
      borderWidth: 3,
    },
    authButton: {
      backgroundColor: '#ebddd2',
      paddingVertical: vScale(14),
      borderRadius: 50,
      alignItems: 'center',
      borderWidth: 2,
      borderColor: '#dcc4b2',
    },
    authButtonActive: {
      backgroundColor: '#fbd9b0',
      borderColor: '#dcc4b2',
    },
    authButtonText: {
      fontSize: fontSize.authButton,
      fontWeight: '700',
      color: '#2d241e',
    },
    resendButton: {
      marginTop: vScale(12),
      alignItems: 'center',
    },
    resendText: {
      fontSize: fontSize.resend,
      fontWeight: '600',
      color: '#7f6b5b',
    },
    hintText: {
      textAlign: 'center',
      marginTop: vScale(10),
      fontSize: fontSize.hint,
      color: '#7f6b5b',
      fontWeight: '400',
    },

    // ============================================================
    // Home screen
    // ============================================================
    homeLogoWrapper: {
      position: 'absolute',
      top: homeLogoTop,
      width: isTablet ? '60%' : '85%',
      height: homeLogoHeight,
      alignSelf: 'center',
      transform: [{ scale: 1 }],
    },
    homeLogoImage: {
      width: '100%',
      height: '100%',
    },
    homeWelcomeImage: {
      width: isTablet ? '70%' : '90%',
      height: homeWelcomeImgHeight,
      position: 'absolute',
      top: homeWelcomeImgTop,
      alignSelf: 'center',
    },
    letsGoWrapper: {
      width: isTablet ? '55%' : '78%',
      maxWidth: isTablet ? 420 : 340,
      position: 'absolute',
      bottom: letsGoBottom,
      alignSelf: 'center',
    },
    letsGoGradient: {
      width: '65%',
      minWidth: 180,
      paddingVertical: vScale(11),
      borderRadius: 30,
      alignSelf: 'center',
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 2,
      borderColor: '#FFFFFF',
      overflow: 'hidden',
      shadowColor: '#8B5CF6',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.2,
      shadowRadius: 6,
      elevation: 5,
    },
    shimmer: {
      position: 'absolute',
      top: -20,
      bottom: -20,
      width: 70,
      zIndex: 2,
    },
    shimmerGradient: {
      flex: 1,
      width: '100%',
    },
    letsGoText: {
      fontSize: fontSize.letsGo,
      fontWeight: '800',
      color: '#ffffff',
      letterSpacing: 0.8,
      textShadowColor: 'rgba(0,0,0,0.2)',
      textShadowOffset: { width: 0, height: 1 },
      textShadowRadius: 3,
    },

    // ============================================================
    // Warning Modal
    // ============================================================
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.65)',
      justifyContent: 'flex-start',
      alignItems: 'center',
      paddingHorizontal: scale(16),
      paddingTop: modalPaddingTop,
    },
    modalContainer: {
      width: isTablet ? '60%' : '82%',
      maxWidth: isTablet ? 480 : 320,
      minHeight: modalMinHeight,
      backgroundColor: '#FFFCF7',
      borderRadius: 36,
      borderWidth: 4,
      borderColor: '#FF6B8A',
      shadowColor: '#FF6B8A',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.25,
      shadowRadius: 20,
      elevation: 20,
      overflow: 'hidden',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: vScale(25),
      paddingHorizontal: scale(20),
    },
    modalScrollContent: {
      paddingHorizontal: 20,
      paddingTop: 20,
      paddingBottom: 28,
      alignItems: 'center',
    },
    pandaWrapper: {
      width: '100%',
      height: isVeryShort
        ? vScale(100)
        : isSmall
        ? vScale(120)
        : isTablet
        ? vScale(200)
        : vScale(160),
      marginTop: 0,
      marginBottom: 10,
      alignItems: 'center',
      justifyContent: 'center',
    },
    pandaImage: {
      width: pandaSize,
      height: pandaSize,
      resizeMode: 'contain',
    },
    messageSub: {
      fontSize: fontSize.modalMessage,
      fontWeight: '500',
      color: '#5D4037',
      textAlign: 'center',
      marginBottom: 14,
      paddingHorizontal: 4,
    },
    playButton: {
      backgroundColor: '#7C4DFF',
      borderWidth: 2,
      borderColor: '#651FFF',
    },
    gotItButton: {
      alignSelf: 'center',
      width: scale(isTablet ? 110 : 90),
      height: vScale(isTablet ? 46 : 38),
      borderRadius: 20,
      backgroundColor: '#FF8FAB',
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 2,
      borderColor: '#FFD1DC',
      shadowColor: '#FF6B8A',
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.25,
      shadowRadius: 4,
      elevation: 4,
    },
    buttonText: {
      fontSize: fontSize.gotItButton,
      fontWeight: '700',
      color: '#ffffff',
      letterSpacing: 0.5,
      textShadowColor: 'rgba(0, 0, 0, 0.52)',
      textShadowOffset: { width: 0, height: 1 },
      textShadowRadius: 2,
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
};
