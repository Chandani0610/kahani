// src/screens/about/AboutScreen.js
import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  useWindowDimensions,
  Image,
  Modal,
  Animated,
  Platform,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';

const AboutScreen = ({ visible, onClose, navigation }) => {
  const { width, height } = useWindowDimensions();
  const isControlled = visible !== undefined;
  const isModalVisible = isControlled ? visible : true;

  const animValue = useRef(new Animated.Value(0)).current;

  const handleClose = () => {
    if (onClose) {
      onClose();
    } else if (navigation?.goBack) {
      navigation.goBack();
    }
  };

  useEffect(() => {
    if (isModalVisible) {
      animValue.setValue(0);
      Animated.spring(animValue, {
        toValue: 1,
        tension: 85,
        friction: 8,
        useNativeDriver: true,
      }).start();
    }
  }, [isModalVisible, animValue]);

  if (!isModalVisible) {
    return null;
  }

  const modalWidth = Math.min(width * 0.86, 380);
  const archSize = Math.min(modalWidth * 0.58, 210);
  const logoSize = Math.min(archSize * 0.72, 145);

  const scale = animValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0.88, 1],
  });

  const opacity = animValue.interpolate({
    inputRange: [0, 0.3, 1],
    outputRange: [0, 0.8, 1],
  });

  return (
    <Modal
      transparent
      visible={isModalVisible}
      onRequestClose={handleClose}
      animationType="none"
      statusBarTranslucent
    >
      {/* Dark Translucent Overlay centered over the dimmed Home Screen */}
      <View style={styles.overlay}>
        {/* Backdrop touchable to dismiss popup on tap outside */}
        <TouchableOpacity
          style={StyleSheet.absoluteFill}
          activeOpacity={1}
          onPress={handleClose}
          accessible={true}
          accessibilityLabel="Close About popup"
        />

        {/* Center Pop-in Card Wrapper with Half-Circle Top Arch */}
        <Animated.View
          onStartShouldSetResponder={() => true}
          style={[
            styles.cardWrapper,
            {
              width: modalWidth,
              transform: [{ scale }],
              opacity,
            },
          ]}
        >
          {/* Card Body with Half-Circle Top Arch */}
          <View style={styles.cardBody}>
            {/* Half-Circle Arch at Top Center - seamlessly part of the white card */}
            <View
              style={[
                styles.topArch,
                {
                  width: archSize,
                  height: archSize,
                  borderRadius: archSize / 2,
                  top: -archSize * 0.44,
                },
              ]}
            >
              {/* Existing KahaniLand Logo - Upper portion extends above, lower overlaps into card */}
              <Image
                source={require('../../assets/images/kahaniland.png')}
                style={{ width: logoSize, height: logoSize }}
                resizeMode="contain"
              />
            </View>

            {/* Top-Right Circular Close (✕) Button */}
            <TouchableOpacity
              style={styles.cornerCloseBtn}
              onPress={handleClose}
              activeOpacity={0.75}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityLabel="Close"
            >
              <Ionicons name="close" size={18} color="#6B21A8" />
            </TouchableOpacity>

            {/* Subtle Storybook Corner Decorations */}
            <View style={styles.decorTopLeft} pointerEvents="none">
              <Text style={styles.decorEmoji}>🌸 ✨</Text>
            </View>
            <View style={styles.decorTopRight} pointerEvents="none">
              <Text style={styles.decorEmoji}>✨ 🦋</Text>
            </View>
            <View style={styles.decorBottomLeft} pointerEvents="none">
              <Text style={styles.decorEmoji}>🌿 📖</Text>
            </View>
            <View style={styles.decorBottomRight} pointerEvents="none">
              <Text style={styles.decorEmoji}>🌼 🌿</Text>
            </View>

            {/* Content Container */}
            <ScrollView
              contentContainerStyle={[
                styles.scrollContent,
                { paddingTop: archSize * 0.56 + 6 },
              ]}
              showsVerticalScrollIndicator={false}
              bounces={false}
            >
              {/* 3. Title: KahaniLand in bold playful purple typography */}
              <Text style={styles.appName}>KahaniLand</Text>

              {/* 4. Subtitle */}
              <Text style={styles.subtitle}>
                A magical world of stories, learning & imagination
              </Text>

              {/* 6. Version Pill in elegant light-purple */}
              <View style={styles.versionPill}>
                <Text style={styles.versionText}>Version 1.0.0</Text>
              </View>

              {/* 7. Company Credit */}
              <View style={styles.companySection}>
                <Text style={styles.companyLabel}>Developed & Designed By</Text>
                <Text style={styles.companyName}>TechnoVani Private Limited</Text>
              </View>

              {/* 8. Wide Close Button with Purple-to-Pink Gradient */}
              <TouchableOpacity
                style={styles.closeButtonWrapper}
                onPress={handleClose}
                activeOpacity={0.82}
              >
                <LinearGradient
                  colors={['#8B5CF6', '#C026D3', '#EC4899']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.closeButton}
                >
                  <Text style={styles.closeButtonText}>CLOSE</Text>
                </LinearGradient>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

// ------------------------------------------------------------
// Styles – Matching Reference Design with Half-Circle Top Arch
// ------------------------------------------------------------
const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.58)', // Dark translucent overlay over Home Screen
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 24,
  },
  cardWrapper: {
    position: 'relative',
    alignItems: 'center',
  },

  // Main Card Body with rounded corners and subtle shadow
  cardBody: {
    width: '100%',
    backgroundColor: '#FFFFFF', // Clean white card
    borderRadius: 32,
    borderWidth: 2,
    borderColor: '#EDE9FE',
    shadowColor: '#581C87',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.22,
    shadowRadius: 26,
    elevation: 18,
    position: 'relative',
    overflow: 'visible', // allows the top arch to extend above
  },

  // Half-circle arch at top center (same white color as card, zero border)
  topArch: {
    position: 'absolute',
    alignSelf: 'center',
    backgroundColor: '#FFFFFF', // Seamlessly matches cardBody
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
    elevation: 2,
    shadowColor: '#581C87',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },

  // Top-Right Circular Close Button (✕)
  cornerCloseBtn: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F3E8FF',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 20,
    borderWidth: 1.5,
    borderColor: '#DDD6FE',
  },

  // Subtle Storybook Corner Decorations
  decorTopLeft: {
    position: 'absolute',
    top: 12,
    left: 14,
    zIndex: 5,
  },
  decorTopRight: {
    position: 'absolute',
    top: 12,
    right: 48,
    zIndex: 5,
  },
  decorBottomLeft: {
    position: 'absolute',
    bottom: 12,
    left: 14,
    zIndex: 5,
  },
  decorBottomRight: {
    position: 'absolute',
    bottom: 12,
    right: 14,
    zIndex: 5,
  },
  decorEmoji: {
    fontSize: 12,
    opacity: 0.7,
  },

  scrollContent: {
    alignItems: 'center',
    paddingHorizontal: 22,
    paddingBottom: 22,
  },

  // App Title: Bold playful purple typography
  appName: {
    fontSize: 32,
    fontWeight: '900',
    color: '#3B1464',
    textAlign: 'center',
    letterSpacing: 0.3,
    marginBottom: 4,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'sans-serif-medium',
  },

  // Subtitle
  subtitle: {
    fontSize: 13.5,
    fontWeight: '600',
    color: '#7C3AED',
    textAlign: 'center',
    lineHeight: 18,
    paddingHorizontal: 8,
    marginBottom: 14,
  },

  // Version Pill in light purple
  versionPill: {
    backgroundColor: '#F3E8FF',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: '#DDD6FE',
    marginBottom: 14,
  },
  versionText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#6B21A8',
  },

  // Company Credit
  companySection: {
    alignItems: 'center',
    marginBottom: 18,
  },
  companyLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#94A3B8',
    letterSpacing: 0.4,
    marginBottom: 3,
  },
  companyName: {
    fontSize: 18,
    fontWeight: '900',
    color: '#1E1B4B',
    textAlign: 'center',
  },

  // Wide Rounded Purple-to-Pink Gradient Close Button
  closeButtonWrapper: {
    width: '100%',
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#EC4899',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
    shadowRadius: 8,
    elevation: 4,
  },
  closeButton: {
    paddingVertical: 13,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButtonText: {
    fontSize: 15.5,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 1.5,
  },
});

export default AboutScreen;