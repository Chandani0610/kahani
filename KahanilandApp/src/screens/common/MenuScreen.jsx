import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Platform,
  StatusBar,
  Alert,
  Linking,
  useWindowDimensions,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import { resolveImageUrl, WEB_BASE_URL } from '../../config/env';
import { useScreenInsets } from '../../hooks/useScreenInsets';
import sessionService from '../../services/sessionService';
import { AnimatedPressable, FadeSlideIn, FloatingView } from '../../components/AnimatedUI';


// ----- MENU ITEMS (removed Help Center and Product & Services) -----
const MENU_ITEMS = [
  { id: 'profile', icon: 'person', label: 'My Profile & Account' },
  { id: 'subscription', icon: 'subscriptions', label: 'My Subscriptions' },
  { id: 'plans', icon: 'stars', label: 'Subscription Plans' },
  { id: 'transactions', icon: 'receipt-long', label: 'My Transactions' },
  { id: 'settings', icon: 'settings', label: 'Settings' },
  // 'help' removed
  { id: 'privacy', icon: 'privacy-tip', label: 'Privacy Policy' },
  { id: 'terms', icon: 'description', label: 'Terms and Conditions' },
  // 'products' removed
  { id: 'about', icon: 'info', label: 'About' },
  { id: 'logout', icon: 'logout', label: 'Logout' },
];

// ----- SOCIAL LINKS (unchanged) -----
const SOCIAL_LINKS = [
  { id: 'instagram', icon: 'instagram', color: '#E4405F', url: 'https://instagram.com' },
  { id: 'facebook', icon: 'facebook', color: '#1877F2', url: 'https://facebook.com' },
  { id: 'youtube', icon: 'youtube', color: '#FF0000', url: 'https://youtube.com' },
  { id: 'linkedin', icon: 'linkedin', color: '#0077B5', url: 'https://linkedin.com' },
  { id: 'pinterest', icon: 'pinterest', color: '#BD081C', url: 'https://pinterest.com' },
  { id: 'tiktok', icon: 'tiktok', color: '#000000', url: 'https://tiktok.com' },
  { id: 'website', icon: 'globe', color: '#6C48DF', url: WEB_BASE_URL },
];

// ----- ICON COLORS & CARD BACKGROUNDS (removed help and products) -----
const ICON_COLORS = {
  profile: '#6C48DF',
  subscription: '#F368E0',
  plans: '#FF9F1C',
  transactions: '#7B2FBE',
  settings: '#1E88E5',
  privacy: '#43A047',
  terms: '#2196F3',
  about: '#E91E63',
  logout: '#FF3B30',
};

const CARD_BG = {
  profile: '#F3E8FF',
  subscription: '#EFB9CF',
  plans: '#FFE6CC',
  transactions: '#F3E8FF',
  settings: '#E3F2FD',
  privacy: '#E8F5E9',
  terms: '#E3F2FD',
  about: '#FCE4EC',
  logout: '#FFEBEE',
};

const MenuScreen = ({ navigation, route }) => {
  const { top: topInset, bottom: bottomInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  const userName = route.params?.userName || 'Eity';
  const profileImage = route.params?.profileImage || null;

  // ----- HANDLE MENU ITEM PRESS (removed help and products cases) -----
  const handleMenuItemPress = (item) => {
    switch (item.id) {
      case 'profile': navigation.navigate('UserProfile'); break;
      case 'subscription': navigation.navigate('MySubscription'); break;
      case 'plans': navigation.navigate('SelectClass'); break;
      case 'transactions': navigation.navigate('MyTransactions'); break;
      case 'settings': navigation.navigate('Settings'); break;
      case 'privacy': navigation.navigate('PrivacyPolicy'); break;
      case 'terms': navigation.navigate('TermsConditions'); break;
      case 'about': navigation.navigate('About'); break;
      case 'logout':
        Alert.alert(
          'Logout',
          'Are you sure you want to logout?',
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Logout',
              style: 'destructive',
              onPress: async () => {
                await sessionService.logout();
                navigation.reset({
                  index: 0,
                  routes: [{ name: 'Welcome' }],
                });
              },
            },
          ]
        );
        break;
      default:
        Alert.alert(`${item.label}`, 'Coming Soon! 🚀', [{ text: 'OK' }]);
    }
  };

  const handleSocialPress = (url) => {
    Linking.openURL(url).catch(() => Alert.alert('Error', 'Could not open link'));
  };

  // ----- RENDER MENU CARD (with smooth staggered entrance & tactile press) -----
  const renderMenuItem = (item, index = 0) => {
    const isLogout = item.id === 'logout';
    const iconColor = ICON_COLORS[item.id] || '#6C48DF';
    const cardBg = CARD_BG[item.id] || '#F5F0F8';

    return (
      <FadeSlideIn key={item.id} delay={index * 40} offsetY={12}>
        <AnimatedPressable
          style={[
            styles.card,
            { backgroundColor: cardBg },
            isLogout && styles.cardLogout,
          ]}
          onPress={() => handleMenuItemPress(item)}
          activeOpacity={0.85}
          scaleTo={0.96}
        >
          <View style={styles.cardContent}>
            <View style={[styles.iconBox, { backgroundColor: '#FFFFFF' }]}>
              <MaterialIcons name={item.icon} size={26} color={iconColor} />
            </View>
            <Text style={[styles.cardLabel, isLogout && styles.cardLabelLogout]}>
              {item.label}
            </Text>
            <Ionicons name="chevron-forward" size={26} color="#6C48DF" />
          </View>
        </AnimatedPressable>
      </FadeSlideIn>
    );
  };

  // ----- AVATAR SIZE (responsive) -----
  const avatarSize = isTablet ? 145 : 120;
  const avatarRadius = avatarSize / 2;

  return (
    <View style={styles.container}>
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
      {/* ----- Background cartoon decorations (floating shapes) ----- */}
      <View style={styles.backgroundDecorations} pointerEvents="none">
        <Text style={[styles.bgDeco, { top: '5%', left: '5%', fontSize: 40 }]}>🌈</Text>
        <Text style={[styles.bgDeco, { top: '15%', right: '8%', fontSize: 35 }]}>☁️</Text>
        <Text style={[styles.bgDeco, { bottom: '20%', left: '10%', fontSize: 45 }]}>🦄</Text>
        <Text style={[styles.bgDeco, { bottom: '10%', right: '6%', fontSize: 30 }]}>⭐</Text>
        <Text style={[styles.bgDeco, { top: '40%', left: '3%', fontSize: 25 }]}>✨</Text>
        <Text style={[styles.bgDeco, { top: '60%', right: '4%', fontSize: 28 }]}>🎈</Text>
      </View>

      {/* ---------- HEADER (translucent pastel purple) ---------- */}
      <View
        style={[
          styles.headerContainer,
          {
            borderBottomLeftRadius: 38,
            borderBottomRightRadius: 38,
            paddingTop: topInset + 16,
          },
        ]}
      >
        {/* Decorative elements: clouds and stars inside header */}
        <View style={styles.decorations}>
          <Text style={[styles.decoCloud, { top: 20, left: 20 }]}>☁️</Text>
          <Text style={[styles.decoStar, { top: 40, right: 50 }]}>⭐</Text>
          <Text style={[styles.decoCloud, { bottom: 20, right: 30 }]}>☁️</Text>
          <Text style={[styles.decoStar, { top: 70, left: 60 }]}>✨</Text>
        </View>

        {/* Back Button */}
        <AnimatedPressable
          style={[styles.headerButton, styles.backButton, { top: topInset + 10 }]}
          onPress={() => navigation.goBack()}
          activeOpacity={0.85}
          scaleTo={0.9}
        >
          <Ionicons name="arrow-back" size={30} color="#6C48DF" />
        </AnimatedPressable>

        {/* Close Button */}
        <AnimatedPressable
          style={[styles.headerButton, styles.closeButton, { top: topInset + 10 }]}
          onPress={() => navigation.goBack()}
          activeOpacity={0.85}
          scaleTo={0.9}
        >
          <Ionicons name="close" size={30} color="#6C48DF" />
        </AnimatedPressable>

        {/* Avatar */}
        <FloatingView range={4} duration={1800} style={styles.avatarWrapper}>
          {resolveImageUrl(profileImage) ? (
            <Image
              source={{ uri: resolveImageUrl(profileImage) }}
              style={[
                styles.avatar,
                { width: avatarSize, height: avatarSize, borderRadius: avatarRadius },
              ]}
            />
          ) : (
            <View
              style={[
                styles.avatarPlaceholder,
                { width: avatarSize, height: avatarSize, borderRadius: avatarRadius },
              ]}
            >
              <Text style={[styles.avatarEmoji, { fontSize: avatarSize * 0.5 }]}>👤</Text>
            </View>
          )}
        </FloatingView>

        {/* User Name */}
        <Text style={[styles.userName, { fontSize: isTablet ? 32 : 28 }]}>{userName}</Text>

        {/* Welcome Text */}
        <Text style={[styles.welcomeText, { fontSize: isTablet ? 24 : 20 }]}>
          Welcome to KahaniLand! 🌈
        </Text>

        {/* Edit Profile Button */}
        <AnimatedPressable
          style={[styles.editProfileBtn, { width: isTablet ? 240 : 210, height: isTablet ? 60 : 54 }]}
          activeOpacity={0.85}
          scaleTo={0.94}
          onPress={() => alert('Edit Profile pressed')}
        >
          <Text style={[styles.editProfileText, { fontSize: isTablet ? 20 : 18 }]}>Edit Profile</Text>
          <Ionicons name="chevron-forward" size={isTablet ? 26 : 22} color="#FFFFFF" style={{ marginLeft: 8 }} />
        </AnimatedPressable>
      </View>

      {/* ---------- SCROLLABLE MENU CARDS ---------- */}
      <ScrollView
        style={styles.menuScroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.menuContent, { paddingBottom: Math.max(bottomInset + 20, 30) }]}
      >
        {MENU_ITEMS.map((item, idx) => renderMenuItem(item, idx))}

        {/* Footer (unchanged) */}
        <View style={styles.footer}>
          <View style={styles.footerTitleContainer}>
            <Text style={[styles.footerTitle, styles.titleColor1]}>K</Text>
            <Text style={[styles.footerTitle, styles.titleColor2]}>a</Text>
            <Text style={[styles.footerTitle, styles.titleColor3]}>h</Text>
            <Text style={[styles.footerTitle, styles.titleColor4]}>a</Text>
            <Text style={[styles.footerTitle, styles.titleColor5]}>n</Text>
            <Text style={[styles.footerTitle, styles.titleColor6]}>i</Text>
            <Text style={[styles.footerTitle, styles.titleColor1]}>L</Text>
            <Text style={[styles.footerTitle, styles.titleColor2]}>a</Text>
            <Text style={[styles.footerTitle, styles.titleColor3]}>n</Text>
            <Text style={[styles.footerTitle, styles.titleColor4]}>d</Text>
          </View>
          <View style={styles.socialSection}>
            <Text style={styles.socialLabel}>Follow us:</Text>
            <View style={styles.socialIcons}>
              {SOCIAL_LINKS.map((social) => (
                <TouchableOpacity
                  key={social.id}
                  style={styles.socialIconWrapper}
                  onPress={() => handleSocialPress(social.url)}
                  activeOpacity={0.7}
                >
                  <FontAwesome name={social.icon} size={16} color={social.color} />
                </TouchableOpacity>
              ))}
            </View>
          </View>
          <View style={styles.footerBottom}>
            <Text style={styles.drawerMadeIn}>Made in India with ❤️</Text>
            <Text style={styles.drawerVersion}>Version: 1.6.5</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

// ----- STYLES (updated for transparency and cartoon feel) -----
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ECE4FF', // <-- makes the whole screen transparent
  },
  backgroundDecorations: {
    ...StyleSheet.absoluteFillObject,
    zIndex: -1,
    overflow: 'hidden',
  },
  bgDeco: {
    position: 'absolute',
    opacity: 0.3,
    transform: [{ rotate: '10deg' }],
  },
  // ---------- HEADER (translucent) ----------
  headerContainer: {
    backgroundColor: 'rgba(243, 233, 255, 0.85)', // <-- translucent pastel purple
    paddingTop: Platform.OS === 'ios' ? 50 : 30,
    paddingBottom: 30,
    alignItems: 'center',
    borderBottomLeftRadius: 38,
    borderBottomRightRadius: 38,
    position: 'relative',
    overflow: 'hidden',
    shadowColor: '#6C48DF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 8,
  },
  decorations: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: 'none',
  },
  decoCloud: {
    fontSize: 30,
    opacity: 0.5,
    position: 'absolute',
  },
  decoStar: {
    fontSize: 22,
    opacity: 0.6,
    position: 'absolute',
  },
  headerButton: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 55 : 35,
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: 'rgba(255,255,255,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#6C48DF',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.20,
    shadowRadius: 6,
    elevation: 5,
    zIndex: 10,
  },
  backButton: {
    left: 16,
  },
  closeButton: {
    right: 16,
  },
  avatarWrapper: {
    marginTop: 30,
    marginBottom: 12,
    padding: 6,
    borderRadius: 100,
    backgroundColor: '#FFFFFF',
    shadowColor: '#6C48DF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  avatar: {
    borderWidth: 2,
    borderColor: '#6C48DF',
  },
  avatarPlaceholder: {
    backgroundColor: '#6C48DF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#6C48DF',
  },
  avatarEmoji: {
    color: '#FFFFFF',
  },
  userName: {
    fontWeight: '800',
    color: '#21145F',
    marginBottom: 4,
  },
  welcomeText: {
    fontWeight: '700',
    color: '#6C48DF',
    marginBottom: 18,
  },
  editProfileBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#6C48DF',
    borderRadius: 27,
    paddingHorizontal: 20,
    shadowColor: '#6C48DF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.30,
    shadowRadius: 8,
    elevation: 6,
  },
  editProfileText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },

  // ---------- MENU SCROLL ----------
  menuScroll: {
    flex: 1,
    backgroundColor: 'transparent', // <-- transparent so background decorations show
  },
  menuContent: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 30,
  },

  // ---------- MENU CARDS (solid with cartoon shadow) ----------
  card: {
    borderRadius: 18,
    marginBottom: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    shadowColor: '#6C48DF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
    borderWidth: 1,
    borderColor: 'rgba(108,72,223,0.15)',
    backgroundColor: '#FFFFFF', // fallback, but we override with CARD_BG
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBox: {
    width: 54,
    height: 54,
    borderRadius: 15,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
    borderWidth: 1,
    borderColor: 'rgba(108,72,223,0.1)',
  },
  cardLabel: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#2D1B4E',
  },
  cardLabelLogout: {
    color: '#FF3B30',
  },

  // ---------- FOOTER (translucent) ----------
  footer: {
    marginTop: 10,
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: 'rgba(248, 240, 255, 0.85)',
    borderRadius: 20,
    borderWidth: 0.5,
    borderColor: '#E8D5F5',
    shadowColor: '#6C48DF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.10,
    shadowRadius: 6,
    elevation: 3,
  },
  footerTitleContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 10,
  },
  footerTitle: {
    fontSize: 16,
    fontWeight: '800',
    textShadowColor: 'rgba(0,0,0,0.1)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
    letterSpacing: 0.5,
  },
  titleColor1: { color: '#FF6B6B' },
  titleColor2: { color: '#FFD93D' },
  titleColor3: { color: '#6BCB77' },
  titleColor4: { color: '#4D96FF' },
  titleColor5: { color: '#9B59B6' },
  titleColor6: { color: '#FF6B6B' },
  socialSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  socialLabel: {
    fontSize: 12,
    color: '#2D1B4E',
    fontWeight: '500',
  },
  socialIcons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  socialIconWrapper: {
    padding: 3,
    marginLeft: 14,
  },
  footerBottom: {
    alignItems: 'center',
    paddingTop: 2,
  },
  drawerMadeIn: {
    fontSize: 10,
    color: '#2D1B4E',
    fontWeight: '500',
    marginBottom: 2,
  },
  drawerVersion: {
    fontSize: 9,
    color: '#A993C4',
    fontWeight: '400',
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

export default MenuScreen;