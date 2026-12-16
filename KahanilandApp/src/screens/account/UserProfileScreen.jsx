// src/screens/account/UserProfileScreen.jsx
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
  Modal,
  Animated,
  Image,
  useWindowDimensions,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import sessionService from '../../services/sessionService';
import authService from '../../services/authService';
import { useScreenInsets } from '../../hooks/useScreenInsets';
import { resolveImageUrl } from '../../config/env';

const AVATAR_OPTIONS = ['🐼', '🦁', '🐰', '🐯', '🦄', '⭐', '🐻', '🦉', '🚀', '🎨'];

const isImageAvatar = (avatar) => {
  if (!avatar || typeof avatar !== 'string') return false;
  const str = avatar.trim();
  return (
    str.startsWith('http://') ||
    str.startsWith('https://') ||
    str.startsWith('data:') ||
    str.startsWith('file:') ||
    str.startsWith('blob:') ||
    str.startsWith('/') ||
    str.startsWith('uploads/') ||
    str.startsWith('api/') ||
    str.includes('.jpg') ||
    str.includes('.jpeg') ||
    str.includes('.png') ||
    str.includes('.webp')
  );
};

const CLASS_OPTIONS = [
  { key: 'nursery', label: 'Nursery', color: '#F59E0B', bg: '#FEF3C7' },
  { key: 'lkg', label: 'LKG', color: '#0D9488', bg: '#CCFBF1' },
  { key: 'ukg', label: 'UKG', color: '#E11D48', bg: '#FFE4E6' },
  { key: 'class1', label: 'Class 1', color: '#6D28D9', bg: '#EDE9FE' },
  { key: 'class2', label: 'Class 2', color: '#2563EB', bg: '#DBEAFE' },
  { key: 'class3', label: 'Class 3', color: '#D97706', bg: '#FEF3C7' },
  { key: 'class4', label: 'Class 4', color: '#059669', bg: '#D1FAE5' },
  { key: 'class5', label: 'Class 5', color: '#DC2626', bg: '#FEE2E2' },
];

export default function UserProfileScreen({ navigation }) {
  const { top: topInset, bottom: bottomInset, left: leftInset, right: rightInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const { width: winWidth, height: winHeight } = useWindowDimensions();
  const [currentUser, setCurrentUser] = useState(sessionService.getCurrentUser() || {});
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editName, setEditName] = useState(currentUser?.student_name || currentUser?.name || '');
  const [editAvatar, setEditAvatar] = useState(currentUser?.avatar || '🐼');
  const [editClass, setEditClass] = useState(currentUser?.class_level || 'nursery');
  const [editParent, setEditParent] = useState(currentUser?.parent_name || '');

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(16)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 320,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        friction: 7,
        tension: 65,
        useNativeDriver: true,
      }),
    ]).start();

    const unsubscribe = sessionService.subscribe((user) => {
      if (user) {
        setCurrentUser(user);
        setEditName(user.student_name || user.name || '');
        setEditAvatar(user.avatar || '🐼');
        setEditClass(user.class_level || 'nursery');
        setEditParent(user.parent_name || '');
      }
    });
    return unsubscribe;
  }, [fadeAnim, slideAnim]);

  const handleOpenEdit = () => {
    setEditName(currentUser?.student_name || currentUser?.name || '');
    setEditAvatar(currentUser?.avatar || '🐼');
    setEditClass(currentUser?.class_level || 'nursery');
    setEditParent(currentUser?.parent_name || '');
    setEditModalVisible(true);
  };

  const handleSaveProfile = async () => {
    if (!editName.trim()) {
      Alert.alert('Name Required', 'Please enter student name.');
      return;
    }

    const trimmedName = editName.trim();
    const updated = {
      ...currentUser,
      name: trimmedName,
      student_name: trimmedName,
      avatar: editAvatar,
      class_level: editClass,
      parent_name: editParent.trim(),
    };

    sessionService.setCurrentUser(updated);

    if (currentUser?.id) {
      try {
        await authService.updateUserProfile(currentUser.id, {
          name: updated.name,
          avatar: updated.avatar,
          class_level: updated.class_level,
          parent_name: updated.parent_name,
        });
      } catch (err) {
        console.warn('Profile sync note:', err.message);
      }
    }

    setEditModalVisible(false);
    Alert.alert('Profile Updated', 'Student profile has been saved successfully!');
  };

  const handleLogout = () => {
    Alert.alert(
      'Log Out',
      'Are you sure you want to log out of this student account?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Log Out',
          style: 'destructive',
          onPress: async () => {
            try {
              await sessionService.logout();
            } catch (err) {
              console.warn('[UserProfileScreen] logout error:', err);
            }
            navigation.reset({
              index: 0,
              routes: [{ name: 'Welcome' }],
            });
          },
        },
      ]
    );
  };

  const rawName = currentUser?.student_name || currentUser?.name || '';
  const displayName = rawName && rawName !== 'Guest Explorer' ? rawName : 'Little Star';
  const classOption = CLASS_OPTIONS.find(
    (c) => c.key.toLowerCase() === (currentUser?.class_level || 'nursery').toLowerCase()
  );
  const classLabel = classOption?.label || currentUser?.class_level || 'Nursery';
  const totalStars = currentUser?.total_stars ?? 25;
  const streakDays = currentUser?.streak_days ?? 3;
  const isCompact = winWidth < 360;
  const shortcutCardWidth = isCompact ? '100%' : '48.2%';

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />
      <LinearGradient
        colors={['#ECE4FF', '#F5F0FF', '#EDE6FF']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={styles.gradientBg}
      >
        <View style={styles.ambientCloudTopRight} pointerEvents="none" />
        <View style={styles.ambientCloudTopLeft} pointerEvents="none" />

        {/* Modern HomeScreen-Style Top Header */}
        <View
          style={[
            styles.topNav,
            {
              paddingTop: Math.max(topInset + 8, 16),
              paddingLeft: Math.max(16, leftInset + 16),
              paddingRight: Math.max(16, rightInset + 16),
            },
          ]}
        >
          <TouchableOpacity
            style={styles.headerCircleBtn}
            onPress={() => navigation.goBack()}
            activeOpacity={0.8}
            accessibilityLabel="Go back"
          >
            <Icon name="arrow-back" size={21} color="#4C1D95" />
          </TouchableOpacity>

          <View style={styles.navCenter}>
            <Text style={styles.navTitle} numberOfLines={1}>My Profile</Text>
            <Text style={styles.navSubtitle} numberOfLines={1}>Student Explorer Hub</Text>
          </View>

          <TouchableOpacity
            style={styles.headerCircleBtn}
            onPress={handleOpenEdit}
            activeOpacity={0.8}
            accessibilityLabel="Edit profile"
          >
            <Icon name="create-outline" size={21} color="#6D28D9" />
          </TouchableOpacity>
        </View>

        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingLeft: Math.max(16, leftInset + 16),
              paddingRight: Math.max(16, rightInset + 16),
              paddingBottom: Math.max(bottomInset + 28, 40),
            },
          ]}
          showsVerticalScrollIndicator={false}
        >
          {/* Hero Profile Card */}
          <Animated.View
            style={[
              styles.heroCard,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            <LinearGradient
              colors={['#A46EFF', '#8243F5', '#6D28D9']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.heroGradient}
            >
              <View style={styles.heroBubbleDeco1} pointerEvents="none" />
              <View style={styles.heroBubbleDeco2} pointerEvents="none" />

              <View style={styles.heroTopRow}>
                <TouchableOpacity
                  onPress={handleOpenEdit}
                  activeOpacity={0.85}
                  style={styles.avatarRing}
                >
                  {isImageAvatar(currentUser?.avatar) ? (
                    <Image
                      source={{ uri: resolveImageUrl(currentUser.avatar) }}
                      style={styles.avatarImage}
                      resizeMode="cover"
                    />
                  ) : (
                    <Text style={styles.avatarBig}>{currentUser?.avatar || '🐼'}</Text>
                  )}
                  <View style={styles.avatarEditBadge}>
                    <Icon name="pencil" size={12} color="#6D28D9" />
                  </View>
                </TouchableOpacity>

                <View style={styles.heroIdentity}>
                  <View style={styles.explorerTag}>
                    <Text style={styles.explorerTagText}>✨ Kahaniland Learner</Text>
                  </View>
                  <Text style={styles.userName} numberOfLines={2}>
                    {displayName}
                  </Text>
                  <TouchableOpacity
                    onPress={handleOpenEdit}
                    activeOpacity={0.85}
                    style={styles.heroEditPill}
                  >
                    <Icon name="sparkles" size={12} color="#FFFFFF" />
                    <Text style={styles.heroEditPillText}>Customize Profile</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* 3-Column Glass Stats Strip */}
              <View style={styles.statsStrip}>
                <View style={styles.statBox}>
                  <Text style={styles.statEmoji}>🎓</Text>
                  <Text style={styles.statVal} numberOfLines={1}>{classLabel}</Text>
                  <Text style={styles.statLbl}>Class</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statBox}>
                  <Text style={styles.statEmoji}>⭐</Text>
                  <Text style={styles.statVal} numberOfLines={1}>{totalStars}</Text>
                  <Text style={styles.statLbl}>Stars</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statBox}>
                  <Text style={styles.statEmoji}>🔥</Text>
                  <Text style={styles.statVal} numberOfLines={1}>{streakDays}d</Text>
                  <Text style={styles.statLbl}>Streak</Text>
                </View>
              </View>
            </LinearGradient>
          </Animated.View>

          {/* Learning Shortcuts Grid */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>🚀 Learning Shortcuts</Text>
          </View>

          <View style={styles.shortcutsGrid}>
            <TouchableOpacity
              style={[styles.shortcutCard, { width: shortcutCardWidth, backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' }]}
              onPress={() => navigation.navigate('ProgressReport')}
              activeOpacity={0.82}
            >
              <View style={[styles.shortcutIconCircle, { backgroundColor: '#D1FAE5' }]}>
                <Icon name="analytics-outline" size={20} color="#059669" />
              </View>
              <Text style={styles.shortcutTitle} numberOfLines={1}>Progress Report</Text>
              <Text style={styles.shortcutSub} numberOfLines={1}>Quizzes & stars</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.shortcutCard, { width: shortcutCardWidth, backgroundColor: '#EFF6FF', borderColor: '#BFDBFE' }]}
              onPress={() => navigation.navigate('MyClasses')}
              activeOpacity={0.82}
            >
              <View style={[styles.shortcutIconCircle, { backgroundColor: '#DBEAFE' }]}>
                <Icon name="school-outline" size={20} color="#2563EB" />
              </View>
              <Text style={styles.shortcutTitle} numberOfLines={1}>All Classes</Text>
              <Text style={styles.shortcutSub} numberOfLines={1}>Nursery to Class 5</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.shortcutCard, { width: shortcutCardWidth, backgroundColor: '#FEFCE8', borderColor: '#FDE68A' }]}
              onPress={() => navigation.navigate('GameScreen')}
              activeOpacity={0.82}
            >
              <View style={[styles.shortcutIconCircle, { backgroundColor: '#FEF3C7' }]}>
                <Icon name="game-controller-outline" size={20} color="#D97706" />
              </View>
              <Text style={styles.shortcutTitle} numberOfLines={1}>Game Zone</Text>
              <Text style={styles.shortcutSub} numberOfLines={1}>12 Games • 50 Lv</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.shortcutCard, { width: shortcutCardWidth, backgroundColor: '#FDF2F8', borderColor: '#FBCFE8' }]}
              onPress={() => navigation.navigate('Register')}
              activeOpacity={0.82}
            >
              <View style={[styles.shortcutIconCircle, { backgroundColor: '#FCE7F3' }]}>
                <Icon name="person-add-outline" size={20} color="#DB2777" />
              </View>
              <Text style={styles.shortcutTitle} numberOfLines={1}>Add Student</Text>
              <Text style={styles.shortcutSub} numberOfLines={1}>Sibling profile</Text>
            </TouchableOpacity>
          </View>

          {/* Account Information Card */}
          <View style={styles.detailsCard}>
            <View style={styles.detailsHeaderRow}>
              <Text style={styles.cardHeaderTitle}>👤 Account Information</Text>
              <View style={styles.activeStatusPill}>
                <View style={styles.activeDot} />
                <Text style={styles.activeStatusText}>Active</Text>
              </View>
            </View>

            <View style={styles.detailRow}>
              <View style={[styles.detailIconBox, { backgroundColor: '#EDE9FE' }]}>
                <Icon name="call-outline" size={18} color="#6D28D9" />
              </View>
              <View style={styles.detailInfo}>
                <Text style={styles.detailLabel}>Registered Phone</Text>
                <Text style={styles.detailValue} numberOfLines={2}>
                  {currentUser?.phone || currentUser?.parent_phone || 'Not provided'}
                </Text>
              </View>
            </View>

            <View style={styles.detailDivider} />

            <View style={styles.detailRow}>
              <View style={[styles.detailIconBox, { backgroundColor: '#D1FAE5' }]}>
                <Icon name="mail-outline" size={18} color="#059669" />
              </View>
              <View style={styles.detailInfo}>
                <Text style={styles.detailLabel}>Email Address</Text>
                <Text style={styles.detailValue} numberOfLines={2}>
                  {currentUser?.email || 'Not provided'}
                </Text>
              </View>
            </View>

            <View style={styles.detailDivider} />

            <View style={styles.detailRow}>
              <View style={[styles.detailIconBox, { backgroundColor: '#DBEAFE' }]}>
                <Icon name="people-outline" size={18} color="#2563EB" />
              </View>
              <View style={styles.detailInfo}>
                <Text style={styles.detailLabel}>Parent / Guardian</Text>
                <Text style={styles.detailValue} numberOfLines={2}>
                  {currentUser?.parent_name || 'Family Parent'}
                </Text>
              </View>
            </View>
          </View>

          {/* Logout Button */}
          <TouchableOpacity
            style={styles.logoutBtn}
            onPress={handleLogout}
            activeOpacity={0.82}
          >
            <Icon name="log-out-outline" size={20} color="#E11D48" />
            <Text style={styles.logoutBtnText}>Log Out</Text>
          </TouchableOpacity>
        </ScrollView>

        {/* Modern Edit Profile Sheet Modal */}
        <Modal
          visible={editModalVisible}
          transparent={true}
          animationType="slide"
          statusBarTranslucent={true}
          onRequestClose={() => setEditModalVisible(false)}
        >
          <View style={styles.modalBackdrop}>
            <View style={[styles.modalBox, { maxHeight: Math.round(winHeight * 0.88) }]}>
              <View style={styles.modalHandle} />
              <View style={styles.modalHeader}>
                <View>
                  <Text style={styles.modalHeaderTitle}>Edit Student Profile</Text>
                  <Text style={styles.modalHeaderSub}>Personalize avatar, name & class</Text>
                </View>
                <TouchableOpacity
                  onPress={() => setEditModalVisible(false)}
                  style={styles.modalCloseBtn}
                >
                  <Icon name="close" size={20} color="#4C1D95" />
                </TouchableOpacity>
              </View>

              <ScrollView showsVerticalScrollIndicator={false}>
                {/* Avatar Picker */}
                <Text style={styles.modalInputLabel}>Choose Avatar</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.modalAvatarRow}
                >
                  {AVATAR_OPTIONS.map((av) => {
                    const selected = editAvatar === av;
                    return (
                      <TouchableOpacity
                        key={av}
                        style={[
                          styles.modalAvatarItem,
                          selected && styles.modalAvatarItemSelected,
                        ]}
                        onPress={() => setEditAvatar(av)}
                      >
                        <Text style={styles.modalAvatarEmoji}>{av}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>

                {/* Name */}
                <Text style={styles.modalInputLabel}>Student Name</Text>
                <TextInput
                  style={styles.modalTextInput}
                  value={editName}
                  onChangeText={setEditName}
                  placeholder="Enter student name"
                  placeholderTextColor="#94A3B8"
                />

                {/* Class */}
                <Text style={styles.modalInputLabel}>Class / Learning Level</Text>
                <View style={styles.modalClassGrid}>
                  {CLASS_OPTIONS.map((c) => {
                    const isSelected = editClass === c.key;
                    return (
                      <TouchableOpacity
                        key={c.key}
                        style={[
                          styles.modalClassChip,
                          isSelected && { backgroundColor: c.color, borderColor: c.color },
                        ]}
                        onPress={() => setEditClass(c.key)}
                      >
                        <Text
                          style={[
                            styles.modalClassChipText,
                            isSelected && styles.modalClassChipTextSelected,
                          ]}
                        >
                          {c.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* Parent Name */}
                <Text style={styles.modalInputLabel}>Parent / Guardian Name</Text>
                <TextInput
                  style={styles.modalTextInput}
                  value={editParent}
                  onChangeText={setEditParent}
                  placeholder="Enter parent name"
                  placeholderTextColor="#94A3B8"
                />

                {/* Save Button */}
                <TouchableOpacity
                  style={styles.modalSaveBtn}
                  onPress={handleSaveProfile}
                  activeOpacity={0.85}
                >
                  <LinearGradient
                    colors={['#8B5CF6', '#6D28D9']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.modalSaveGradient}
                  >
                    <Text style={styles.modalSaveText}>Save Changes ✨</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </ScrollView>
            </View>
          </View>
        </Modal>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ECE4FF',
  },
  gradientBg: {
    flex: 1,
  },
  topNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 12,
  },
  headerCircleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(124, 58, 237, 0.16)',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 5,
    elevation: 3,
  },
  navCenter: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  navTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#1E1B4B',
  },
  navSubtitle: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#6D28D9',
    marginTop: 1,
  },
  scrollContent: {
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
    paddingTop: 6,
  },
  heroCard: {
    borderRadius: 28,
    overflow: 'hidden',
    marginBottom: 18,
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.28,
    shadowRadius: 18,
    elevation: 10,
  },
  heroGradient: {
    padding: 20,
    position: 'relative',
  },
  heroBubbleDeco1: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    top: -40,
    right: -30,
  },
  heroBubbleDeco2: {
    position: 'absolute',
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    bottom: 10,
    left: -25,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 18,
  },
  avatarRing: {
    width: 86,
    height: 86,
    borderRadius: 43,
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    shadowColor: '#3B0764',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  avatarImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  avatarBig: {
    fontSize: 48,
  },
  avatarEditBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    backgroundColor: '#FEF08A',
    width: 26,
    height: 26,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  heroIdentity: {
    flex: 1,
    minWidth: 0,
  },
  explorerTag: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    marginBottom: 5,
  },
  explorerTagText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  userName: {
    fontSize: 22,
    fontWeight: '900',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  heroEditPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.35)',
  },
  heroEditPillText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  statsStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    borderRadius: 18,
    paddingVertical: 11,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.26)',
  },
  statEmoji: {
    fontSize: 16,
    marginBottom: 2,
  },
  statVal: {
    fontSize: 14,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  statLbl: {
    fontSize: 10.5,
    fontWeight: '700',
    color: 'rgba(255, 255, 255, 0.85)',
  },
  sectionHeader: {
    marginBottom: 10,
    paddingHorizontal: 2,
  },
  sectionTitle: {
    fontSize: 15.5,
    fontWeight: '900',
    color: '#1E1B4B',
  },
  shortcutsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 18,
  },
  shortcutCard: {
    borderRadius: 20,
    padding: 14,
    borderWidth: 1.5,
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  shortcutIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  shortcutTitle: {
    fontSize: 13.5,
    fontWeight: '900',
    color: '#1E1B4B',
  },
  shortcutSub: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
    marginTop: 2,
  },
  detailsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 18,
    marginBottom: 18,
    borderWidth: 1.5,
    borderColor: 'rgba(139, 92, 246, 0.14)',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
  },
  detailsHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  cardHeaderTitle: {
    fontSize: 15,
    fontWeight: '900',
    color: '#1E1B4B',
  },
  activeStatusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  activeDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#16A34A',
  },
  activeStatusText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#15803D',
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  detailIconBox: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  detailInfo: {
    flex: 1,
    minWidth: 0,
  },
  detailLabel: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '700',
  },
  detailValue: {
    fontSize: 13.5,
    color: '#1E1B4B',
    fontWeight: '800',
    marginTop: 2,
  },
  detailDivider: {
    height: 1,
    backgroundColor: '#F3EEFF',
    marginVertical: 4,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    backgroundColor: '#FFF1F2',
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#FECDD3',
  },
  logoutBtnText: {
    color: '#E11D48',
    fontSize: 14.5,
    fontWeight: '900',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(30, 18, 66, 0.58)',
    justifyContent: 'flex-end',
  },
  modalBox: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 24,
  },
  modalHandle: {
    width: 44,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#DDD6FE',
    alignSelf: 'center',
    marginBottom: 14,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  modalHeaderTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#1E1B4B',
  },
  modalHeaderSub: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6D28D9',
    marginTop: 1,
  },
  modalCloseBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F3EEFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalInputLabel: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#4C1D95',
    marginTop: 12,
    marginBottom: 6,
  },
  modalAvatarRow: {
    gap: 10,
    paddingVertical: 4,
    marginBottom: 6,
  },
  modalAvatarItem: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#F5F3FF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E9D5FF',
  },
  modalAvatarItemSelected: {
    borderColor: '#6D28D9',
    backgroundColor: '#EDE9FE',
    transform: [{ scale: 1.06 }],
  },
  modalAvatarEmoji: {
    fontSize: 25,
  },
  modalTextInput: {
    backgroundColor: '#F8F7FF',
    borderWidth: 1.5,
    borderColor: '#DDD6FE',
    borderRadius: 16,
    paddingHorizontal: 14,
    height: 48,
    fontSize: 14,
    color: '#1E1B4B',
    fontWeight: '700',
  },
  modalClassGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 6,
  },
  modalClassChip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    backgroundColor: '#F5F3FF',
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#DDD6FE',
  },
  modalClassChipText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#5B21B6',
  },
  modalClassChipTextSelected: {
    color: '#FFFFFF',
  },
  modalSaveBtn: {
    marginTop: 22,
    marginBottom: 8,
    borderRadius: 18,
    overflow: 'hidden',
  },
  modalSaveGradient: {
    paddingVertical: 15,
    alignItems: 'center',
  },
  modalSaveText: {
    color: '#FFFFFF',
    fontSize: 15.5,
    fontWeight: '900',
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
