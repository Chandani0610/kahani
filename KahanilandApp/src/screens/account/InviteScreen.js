import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Animated,
  Share,
  Clipboard,
  ToastAndroid,
  Platform,
  StatusBar,
  Linking,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import useScreenInsets from '../../hooks/useScreenInsets';
import { FRONTEND_URL } from '../../config/env';

const InviteScreen = ({ navigation }) => {
  const { top: topInset, bottom: bottomInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  // ---------- State ----------
  const [inviteCount, setInviteCount] = useState(5);
  const [joinedCount, setJoinedCount] = useState(3);
  const [pendingCount, setPendingCount] = useState(2);
  const inviteCode = 'KAHANI123';

  // ---------- Animation ----------
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const animateCode = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 1.15,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start();
  };

  // ---------- Copy ----------
  const copyToClipboard = () => {
    Clipboard.setString(inviteCode);
    animateCode();
    if (Platform.OS === 'android') {
      ToastAndroid.show('Code copied!', ToastAndroid.SHORT);
    } else {
      Alert.alert('Copied!', 'Invite code copied to clipboard.');
    }
  };

  // ---------- Share ----------
  const handleShare = async () => {
    try {
      await Share.share({
        message: `Join KahaniLand - The Ultimate Kids Learning Platform! 🎉\n\nUse my invite code: ${inviteCode}\n\nDownload now and start your learning journey! 📚`,
        title: 'Invite to KahaniLand',
      });
    } catch (error) {
      Alert.alert('Error', 'Could not share invite');
    }
  };

  // ---------- Social share ----------
  const socialShare = async (platform) => {
    const message = `Join KahaniLand with my code: ${inviteCode}`;
    const url = FRONTEND_URL;
    const fullMessage = `${message} ${url}`;

    let appUrl = '';
    let webUrl = '';

    switch (platform) {
      case 'whatsapp':
        appUrl = `whatsapp://send?text=${encodeURIComponent(fullMessage)}`;
        webUrl = `https://wa.me/?text=${encodeURIComponent(fullMessage)}`;
        break;
      case 'facebook':
        appUrl = `fb://share?link=${encodeURIComponent(url)}&quote=${encodeURIComponent(message)}`;
        webUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(message)}`;
        break;
      case 'instagram':
        Clipboard.setString(fullMessage);
        appUrl = 'instagram://app';
        try {
          const supported = await Linking.canOpenURL(appUrl);
          if (supported) {
            await Linking.openURL(appUrl);
          } else {
            Linking.openURL('https://www.instagram.com/');
          }
        } catch {
          Linking.openURL('https://www.instagram.com/');
        }
        return;
      case 'twitter':
        appUrl = `twitter://post?message=${encodeURIComponent(fullMessage)}`;
        webUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(fullMessage)}`;
        break;
      default:
        return;
    }

    try {
      const supported = await Linking.canOpenURL(appUrl);
      if (supported) {
        await Linking.openURL(appUrl);
      } else {
        await Linking.openURL(webUrl);
      }
    } catch {
      handleShare();
    }
  };

  // ---------- Render ----------
  return (
    <LinearGradient
      colors={['#ECE4FF', '#F3EEFF', '#EDE6FF']}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={styles.container}
    >
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={true} />
      <View style={styles.ambientCloudTopRight} pointerEvents="none" />
      <View style={styles.ambientCloudTopLeft} pointerEvents="none" />
      {/* Header – vibrant gradient (non‑purple) */}
      <LinearGradient
        colors={['#FF6B6B', '#FF9F1C']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.headerGradient, { minHeight: headerMinHeight, paddingTop: headerPaddingTop, paddingBottom: headerPaddingBottom,}]}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          {navigation?.canGoBack?.() && (
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={{ marginRight: 12, padding: 4 }}
              activeOpacity={0.8}
            >
              <Ionicons name="arrow-back" size={26} color="#FFFFFF" />
            </TouchableOpacity>
          )}
          <View style={{ flex: 1 }}>
            <Text style={styles.headerTitle}>Invite Friends to KahaniLand!</Text>
            <Text style={styles.headerSubtitle}>Let's make learning more fun together! 🎉</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max(bottomInset + 20, 24) }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Invite Code Card – 3D with strong shadow */}
        <View style={styles.codeCard}>
          <Text style={styles.sectionLabel}>Your Invite Code</Text>
          <Animated.View style={[styles.codeBox, { transform: [{ scale: scaleAnim }] }]}>
            <Text style={styles.codeText}>{inviteCode}</Text>
          </Animated.View>
          <Text style={styles.codeHint}>Share your code and invite your friends!</Text>

          {/* Share Button – 3D gradient */}
          <TouchableOpacity style={styles.shareButton} onPress={handleShare} activeOpacity={0.8}>
            <LinearGradient
              colors={['#FF6B6B', '#EE5A24']}
              style={styles.shareGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Ionicons name="share-social" size={24} color="#FFFFFF" />
              <Text style={styles.shareButtonText}>Share Invite</Text>
            </LinearGradient>
          </TouchableOpacity>

          {/* Social Icons – 3D circles */}
          <View style={styles.socialRow}>
            <TouchableOpacity onPress={() => socialShare('whatsapp')} style={styles.socialIcon}>
              <Ionicons name="logo-whatsapp" size={36} color="#25D366" />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => socialShare('twitter')} style={styles.socialIcon}>
              <Ionicons name="logo-twitter" size={36} color="#1DA1F2" />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => socialShare('instagram')} style={styles.socialIcon}>
              <Ionicons name="logo-instagram" size={36} color="#E4405F" />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => socialShare('facebook')} style={styles.socialIcon}>
              <Ionicons name="logo-facebook" size={36} color="#1877F2" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.socialIcon} onPress={handleShare}>
              <Ionicons name="ellipsis-horizontal" size={36} color="#FF9F1C" />
            </TouchableOpacity>
          </View>

          {/* Invite Link – with copy button */}
          <View style={styles.linkRow}>
            <Text style={styles.linkLabel}>Invite Link</Text>
            <Text style={styles.linkUrl}>https://kahaniland.app/invite/{inviteCode}</Text>
            <TouchableOpacity onPress={copyToClipboard} style={styles.copyLinkButton}>
              <Ionicons name="copy-outline" size={20} color="#FF9F1C" />
              <Text style={styles.copyLinkText}>Copy</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* How It Works – minimal 3D card */}
        <View style={styles.infoCard}>
          <Text style={styles.cardTitle}>How It Works</Text>
          <View style={styles.stepRow}>
            <Text style={styles.stepNumber}>1.</Text>
            <Text style={styles.stepText}>Share your invite code or link with friends.</Text>
          </View>
          <View style={styles.stepRow}>
            <Text style={styles.stepNumber}>2.</Text>
            <Text style={styles.stepText}>Your friend joins KahaniLand.</Text>
          </View>
          <View style={styles.stepRow}>
            <Text style={styles.stepNumber}>3.</Text>
            <Text style={styles.stepText}>You both get amazing rewards!</Text>
          </View>
        </View>

        {/* Stats Card – 3D */}
        <View style={styles.statsCard}>
          <Text style={styles.cardTitle}>Your Invites</Text>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{inviteCount}</Text>
              <Text style={styles.statLabel}>Invited</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{joinedCount}</Text>
              <Text style={styles.statLabel}>Joined</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{pendingCount}</Text>
              <Text style={styles.statLabel}>Pending</Text>
            </View>
          </View>
          <Text style={styles.statsSubtext}>Keep inviting and unlock exciting rewards!</Text>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Powered by TechnoVani Pvt. Ltd.</Text>
        </View>
      </ScrollView>
    </LinearGradient>
  );
};

// ============================================================
// ========== STYLES – 3D / VIBRANT ==========
// ============================================================

const styles = StyleSheet.create({  container: { flex: 1, backgroundColor: '#ECE4FF' },
  // ----- Header -----
  headerGradient: {
    paddingHorizontal: 24,
    paddingTop: Platform.OS === 'ios' ? 50 : 40,
    paddingBottom: 24,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    shadowColor: '#FF6B6B',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 15,
    elevation: 12,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#FFFFFF',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#FFF5E6',
    marginTop: 4,
    fontWeight: '500',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 30,
    paddingHorizontal: 16,
  },

  // ----- Invite Code Card (3D) -----
  codeCard: {
    backgroundColor: '#302B63',
    backdropFilter: 'blur(10px)',
    borderRadius: 28,
    padding: 20,
    marginTop: -10,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.6,
    shadowRadius: 20,
    elevation: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  sectionLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFD93D',
    textAlign: 'center',
    marginBottom: 8,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  codeBox: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: '#FFD93D',
    alignItems: 'center',
    marginVertical: 8,
    shadowColor: '#FFD93D',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 15,
    elevation: 10,
  },
  codeText: {
    fontSize: 34,
    fontWeight: '800',
    color: '#FFD93D',
    letterSpacing: 6,
    textShadowColor: 'rgba(255,217,61,0.3)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 12,
  },
  codeHint: {
    fontSize: 14,
    color: '#D4C4E8',
    textAlign: 'center',
    marginBottom: 16,
  },

  // ----- Share Button (3D gradient) -----
  shareButton: {
    borderRadius: 30,
    overflow: 'hidden',
    shadowColor: '#EE5A24',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.6,
    shadowRadius: 12,
    elevation: 10,
    marginBottom: 16,
  },
  shareGradient: {
    flexDirection: 'row',
    paddingVertical: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  shareButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    marginLeft: 10,
  },

  // ----- Social Icons (3D circles) -----
  socialRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  socialIcon: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 50,
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },

  // ----- Invite Link -----
  linkRow: {
    backgroundColor: '#2B2559',
    padding: 14,
    borderRadius: 18,
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  linkLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#D4C4E8',
    marginRight: 8,
  },
  linkUrl: {
    fontSize: 14,
    color: '#FFD93D',
    flex: 1,
    textDecorationLine: 'underline',
  },
  copyLinkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,215,0,0.15)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#FFD93D',
  },
  copyLinkText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FFD93D',
    marginLeft: 4,
  },

  // ----- How It Works (3D) -----
  infoCard: {
    backgroundColor: '#302B63',
    borderRadius: 24,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 12,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  stepNumber: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFD93D',
    width: 28,
  },
  stepText: {
    fontSize: 15,
    color: '#E0D4F0',
    flex: 1,
    lineHeight: 22,
  },

  // ----- Stats Card (3D) -----
  statsCard: {
    backgroundColor: '#302B63',
    borderRadius: 24,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    marginVertical: 8,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 30,
    fontWeight: '800',
    color: '#FFD93D',
    textShadowColor: 'rgba(255,217,61,0.3)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  statLabel: {
    fontSize: 14,
    color: '#D4C4E8',
    fontWeight: '500',
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  statsSubtext: {
    fontSize: 14,
    color: '#FF9F1C',
    textAlign: 'center',
    marginTop: 10,
    fontWeight: '500',
  },

  // ----- Footer -----
  footer: {
    paddingTop: 8,
    paddingBottom: 4,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: '#4C1D95',
    fontStyle: 'italic',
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

export default InviteScreen;