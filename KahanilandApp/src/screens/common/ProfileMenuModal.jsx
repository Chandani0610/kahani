import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
  Alert,
  TextInput,
  Image,
  Animated,
  useWindowDimensions,
  TouchableWithoutFeedback,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import sessionService from '../../services/sessionService';
import { resolveImageUrl } from '../../config/env';

const ProfileMenuModal = ({
  visible,
  onClose,
  profileImage,
  userName,
  onImageSelect,
  onNameChange,
  navigation,
}) => {
  const { width: winWidth, height: winHeight } = useWindowDimensions();
  const cardWidth = Math.min(360, Math.max(260, winWidth - 36));
  const cardMaxHeight = Math.round(winHeight * 0.78);
  const scrollMaxHeight = Math.round(winHeight * 0.62);
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const [name, setName] = useState(userName || 'Little Explorer');
  const [tempName, setTempName] = useState(userName || 'Little Explorer');

  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(20)).current;

  // Sync name when parent changes userName
  useEffect(() => {
    if (userName !== undefined && userName !== null) {
      setName(userName);
      setTempName(userName);
    }
  }, [userName]);

  // Profile modal animation
  useEffect(() => {
    if (visible) {
      scaleAnim.setValue(0.9);
      fadeAnim.setValue(0);
      translateY.setValue(20);

      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 7,
          tension: 70,
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, fadeAnim, scaleAnim, translateY]);

  const selectImage = () => {
    Alert.alert(
      'Select Profile Photo',
      'Choose from where you want to select your photo',
      [
        {
          text: 'Choose from Gallery',
          onPress: () => {
            onImageSelect?.('https://i.pravatar.cc/150?img=1');

            Alert.alert(
              'Success',
              'Profile photo updated successfully!'
            );
          },
        },
        {
          text: 'Use Default Avatar',
          onPress: () => {
            onImageSelect?.(null);

            Alert.alert(
              'Success',
              'Default avatar restored!'
            );
          },
        },
        {
          text: 'Cancel',
          style: 'cancel',
        },
      ]
    );
  };

  const openInfoModal = () => {
    setTempName(name);
    setShowInfoModal(true);
  };

  const handleSaveInfo = () => {
    const trimmedName = tempName.trim();

    if (!trimmedName) {
      Alert.alert('Error', 'Name cannot be empty');
      return;
    }

    setName(trimmedName);
    onNameChange?.(trimmedName);
    sessionService.setCurrentUser({
      ...sessionService.getCurrentUser(),
      name: trimmedName,
    });
    setShowInfoModal(false);

    Alert.alert(
      'Success',
      'Profile updated successfully!'
    );
  };

  const openLogoutModal = () => {
    setShowLogoutModal(true);
  };

  const handleLogout = async () => {
    setShowLogoutModal(false);
    setShowSuccessModal(true);
    try {
      await sessionService.logout();
    } catch (err) {
      console.warn('[ProfileMenuModal] logout error:', err);
    }

    setTimeout(() => {
      setShowSuccessModal(false);
      onClose?.();
      navigation?.reset?.({
        index: 0,
        routes: [{ name: 'Welcome' }],
      });
    }, 1200);
  };

  const menuItems = [
    {
      id: 'info',
      iconName: 'information-circle-outline',
      title: 'My Information',
      subtitle: 'Name, Age, Class',
      action: openInfoModal,
    },
    {
  id: 'progress',
  iconName: 'stats-chart-outline',
  title: 'My Progress',
  subtitle: "See how you're learning",
  action: () => {
    onClose();
    setTimeout(() => {
      navigation.navigate('ProgressReport');
    }, 250);
  },
},
    {
      id: 'logout',
      iconName: 'log-out-outline',
      title: 'Log Out',
      subtitle: 'Sign out of your account',
      action: openLogoutModal,
    },
  ];

  return (
    <>
      {/* Main Profile Menu Modal */}
      <Modal
        animationType="none"
        transparent={true}
        visible={visible}
        onRequestClose={onClose}
      >
        <View style={styles.overlay}>
          {/* Outside area closes modal */}
          <TouchableWithoutFeedback onPress={onClose}>
            <View style={styles.overlayTouchable} />
          </TouchableWithoutFeedback>

          {/* Actual small profile card */}
          <Animated.View
            style={[
              styles.cardWrapper,
              {
                width: cardWidth,
                maxHeight: cardMaxHeight,
                opacity: fadeAnim,
                transform: [
                  { scale: scaleAnim },
                  { translateY: translateY },
                ],
              },
            ]}
          >
            {/* Prevent card clicks from closing modal */}
            <TouchableWithoutFeedback onPress={() => {}}>
              <View style={styles.cardBg}>
                {/* Header */}
                <View style={styles.header}>
                  <Text style={styles.appTitle}>
                    👤 Profile
                  </Text>

                  <TouchableOpacity
                    onPress={onClose}
                    style={styles.closeButton}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.closeButtonText}>
                      ✕
                    </Text>
                  </TouchableOpacity>
                </View>

                <ScrollView
                  style={[styles.scrollView, { maxHeight: scrollMaxHeight }]}
                  contentContainerStyle={styles.scrollContent}
                  showsVerticalScrollIndicator={false}
                  bounces={false}
                >
                  {/* Profile Section */}
                  <View style={styles.profileSection}>
                    <TouchableOpacity
                      onPress={selectImage}
                      style={styles.avatarWrapper}
                      activeOpacity={0.8}
                    >
                      {resolveImageUrl(profileImage) ? (
                        <Image
                          source={{ uri: resolveImageUrl(profileImage) }}
                          style={styles.avatar}
                        />
                      ) : (
                        <View style={styles.avatarPlaceholder}>
                          <Text style={styles.avatarEmoji}>
                            👤
                          </Text>
                        </View>
                      )}

                      <View style={styles.editBadge}>
                        <Text style={styles.editBadgeText}>
                          ✏️
                        </Text>
                      </View>
                    </TouchableOpacity>

                    <Text style={styles.userName}>
                      {name}
                    </Text>

                    <Text style={styles.userSubtitle}>
                      Little Explorer 🌱
                    </Text>
                  </View>

                  {/* Menu List */}
                  <View style={styles.menuWrapper}>
                    {menuItems.map((item) => (
                      <TouchableOpacity
                        key={item.id}
                        style={[
                          styles.menuItem,
                          item.id === 'logout' &&
                            styles.logoutMenuItem,
                        ]}
                        onPress={item.action}
                        activeOpacity={0.7}
                      >
                        <View style={styles.menuItemLeft}>
                          <View
                            style={[
                              styles.menuIconCircle,
                              item.id === 'logout' &&
                                styles.logoutIconCircle,
                            ]}
                          >
                            <Icon
                              name={item.iconName}
                              size={21}
                              color={
                                item.id === 'logout'
                                  ? '#E53935'
                                  : '#6C48DF'
                              }
                            />
                          </View>

                          <View style={styles.menuTextContainer}>
                            <Text
                              style={[
                                styles.menuTitle,
                                item.id === 'logout' &&
                                  styles.logoutTitleText,
                              ]}
                            >
                              {item.title}
                            </Text>

                            <Text style={styles.menuSubtitle}>
                              {item.subtitle}
                            </Text>
                          </View>
                        </View>

                        <Text
                          style={[
                            styles.menuArrow,
                            item.id === 'logout' &&
                              styles.logoutArrow,
                          ]}
                        >
                          ›
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  {/* Footer */}
                  <View style={styles.footer}>
                    <Text style={styles.footerText}>
                      Keep Learning! 🌟
                    </Text>
                  </View>
                </ScrollView>
              </View>
            </TouchableWithoutFeedback>
          </Animated.View>
        </View>
      </Modal>

      {/* Edit Information Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={showInfoModal}
        onRequestClose={() => setShowInfoModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.editModalView}>
            <View style={styles.modalImageCircle}>
  <Image
    source={require('../../assets/icons/myinfo.png')}
    style={styles.modalImage}
    resizeMode="contain"
  />
</View>
            <Text style={styles.modalTitle}>
              My Information
            </Text>

            <Text style={styles.modalSubtitle}>
              Update your name
            </Text>

            <Text style={styles.inputLabel}>
              Name
            </Text>

            <TextInput
              style={styles.modalInput}
              placeholder="Your name"
              placeholderTextColor="#999"
              value={tempName}
              onChangeText={setTempName}
              maxLength={20}
              autoCapitalize="words"
            />

            <View style={styles.modalButtonRow}>
              <TouchableOpacity
                style={[
                  styles.modalButton,
                  styles.modalCancelButton,
                ]}
                onPress={() => setShowInfoModal(false)}
              >
                <Text style={styles.modalCancelButtonText}>
                  Cancel
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.modalButton,
                  styles.modalSaveButton,
                ]}
                onPress={handleSaveInfo}
              >
                <Text style={styles.modalSaveButtonText}>
                  Save
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Logout Confirmation Modal */}
<Modal
  animationType="fade"
  transparent={true}
  visible={showLogoutModal}
  onRequestClose={() => setShowLogoutModal(false)}
>
  <View style={styles.modalOverlay}>
    <View style={styles.logoutModalView}>

   <Image
  source={require('../../assets/icons/logout.png')}
  style={styles.logoutImage}
  resizeMode="contain"
/>

      <Text style={styles.logoutTitle}>
        Log Out
      </Text>

      <Text style={styles.logoutSubtitle}>
        Are you sure you want to log out?
      </Text>

      <View style={styles.modalButtonRow}>

        <TouchableOpacity
          style={[
            styles.modalButton,
            styles.modalCancelButton,
          ]}
          onPress={() => setShowLogoutModal(false)}
        >
          <Text style={styles.modalCancelButtonText}>
            Cancel
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.modalButton,
            styles.modalDangerButton,
          ]}
          onPress={handleLogout}
        >
          <Text style={styles.modalSaveButtonText}>
            Log Out
          </Text>
        </TouchableOpacity>

      </View>
    </View>
  </View>
</Modal>

{/* 👇 ISKE BAAD SUCCESS MODAL */}
<Modal
  animationType="fade"
  transparent={true}
  visible={showSuccessModal}
  onRequestClose={() => setShowSuccessModal(false)}
>
  <View style={styles.successOverlay}>
    <View style={styles.successModal}>

      <View style={styles.successIconCircle}>
        <Icon
          name="checkmark"
          size={28}
          color="#3A9B5D"
        />
      </View>

      <Text style={styles.successTitle}>
        Success! 🎉
      </Text>

      <Text style={styles.successMessage}>
        Your changes have been saved successfully.
      </Text>

      <TouchableOpacity
        style={styles.successButton}
        onPress={() => setShowSuccessModal(false)}
      >
        <Text style={styles.successButtonText}>
          Great!
        </Text>
      </TouchableOpacity>

    </View>
  </View>
</Modal>
    </>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    backgroundColor: 'rgba(0, 0, 0, 0.18)',
  },

  overlayTouchable: {
    ...StyleSheet.absoluteFillObject,
  },

  cardWrapper: {
    width: '90%',
    maxWidth: 360,
    maxHeight: '78%',
    backgroundColor: '#FFF8F0',
  borderRadius: 24,

  // Light violet border
  borderWidth: 2,
  borderColor: '#ffcbf2',
 
  overflow: 'hidden', 
 
  shadowColor: '#000', 
  shadowOffset: { 
    width: 0, 
    height: 8, 
  },
    shadowOpacity: 0.18,
    shadowRadius: 18,
    elevation: 12,
  },

  cardBg: {
    backgroundColor: '#FFF8F0',
    borderRadius: 24,
    overflow: 'hidden',
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 8,
  },

  appTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: '#6C48DF',
  },

  closeButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#F3E9FF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  closeButtonText: {
    fontSize: 18,
    color: '#6C48DF',
    fontWeight: '600',
  },

  scrollView: {
    width: '100%',
  },

  scrollContent: {
    paddingHorizontal: 18,
    paddingBottom: 14,
  },

  profileSection: {
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 12,
  },

  avatarWrapper: {
    position: 'relative',
    marginBottom: 8,
  },

  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 3,
    borderColor: '#F5A623',
  },

  avatarPlaceholder: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#F5A623',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFD78A',
  },

  avatarEmoji: {
    fontSize: 32,
  },

  editBadge: {
    position: 'absolute',
    right: -2,
    bottom: -1,
    width: 25,
    height: 25,
    borderRadius: 13,
    backgroundColor: '#6C48DF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFF8F0',
  },

  editBadgeText: {
    fontSize: 11,
  },

  userName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2D1B4E',
    marginTop: 2,
  },

  userSubtitle: {
    fontSize: 13,
    color: '#8A6AAA',
    marginTop: 2,
  },

  menuWrapper: {
    marginTop: 4,
  },

  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 62,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(45, 27, 78, 0.07)',
  },

  logoutMenuItem: {
    borderBottomWidth: 0,
  },

  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },

  menuIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F3E9FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },

  logoutIconCircle: {
    backgroundColor: '#FFEBEE',
  },

  menuTextContainer: {
    flex: 1,
  },

  menuTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#2D1B4E',
  },

  logoutTitleText: {
    color: '#D32F2F',
  },

  menuSubtitle: {
    fontSize: 11,
    color: '#8A6AAA',
    marginTop: 2,
  },

  menuArrow: {
    fontSize: 24,
    color: '#6C48DF',
    marginLeft: 8,
    fontWeight: '300',
  },

  logoutArrow: {
    color: '#D32F2F',
  },

  footer: {
    alignItems: 'center',
    paddingTop: 12,
  },

  footerText: {
    fontSize: 13,
    color: '#7A5A9A',
    fontWeight: '600',
    fontStyle: 'italic',
  },

  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },

  editModalView: {
    width: '86%',
    backgroundColor: '#FFF8F0',
    borderRadius: 28,
    borderWidth: 2,
    borderColor: '#DCCBFF',
    padding: 24,

    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 20,
  },

  modalEmoji: {
    fontSize: 34,
    textAlign: 'center',
    marginBottom: 4,
  },
modalImageCircle: {
  width: 70,
  height: 70,
  borderRadius: 35,
  backgroundColor: '#F3E9FF',
  justifyContent: 'center',
  alignItems: 'center',
  alignSelf: 'center',
  marginBottom: 8,
  borderWidth: 1.5,
  borderColor: '#DCCBFF',
},

modalImage: {
  width: 42,
  height: 42,
  resizeMode: 'contain',
},

  modalTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#2D1B4E',
    textAlign: 'center',
  },

  modalSubtitle: {
    fontSize: 14,
    color: '#7A5A9A',
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 18,
  },

  inputLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2D1B4E',
    marginBottom: 7,
  },

  modalInput: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: '#2D1B4E',
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E5D8EF',
    marginBottom: 14,
  },

  modalButtonRow: {
    flexDirection: 'row',
    gap: 10,
  },

  modalButton: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },

  modalCancelButton: {
    backgroundColor: '#EFE5F5',
  },

  modalSaveButton: {
    backgroundColor: '#6C48DF',
  },

  modalDangerButton: {
    backgroundColor: '#D32F2F',
  },

  modalCancelButtonText: {
    color: '#2D1B4E',
    fontSize: 15,
    fontWeight: '700',
  },

  modalSaveButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },

  logoutModalView: {
  width: '72%',
  maxWidth: 300,
  backgroundColor: '#EAF8EE',
  borderRadius: 22,
   borderWidth: 2,
  borderColor: '#DCCBFF',
  paddingHorizontal: 20,
  paddingVertical: 20,
  alignItems: 'center',

  shadowColor: '#000',
  shadowOffset: {
    width: 0,
    height: 8,
  },
  shadowOpacity: 0.18,
  shadowRadius: 15,
  elevation: 15,
},
logoutImage: {
  width: 80,
  height: 80,
  marginBottom: 10,
},
 logoutTitle: {
  fontSize: 20,
  fontWeight: '700',
  color: '#2D1B4E',
  marginBottom: 5,
},

 logoutSubtitle: {
  fontSize: 12,
  color: '#7A5A9A',
  textAlign: 'center',
  marginBottom: 16,
  lineHeight: 18,
},})

export default ProfileMenuModal 
 