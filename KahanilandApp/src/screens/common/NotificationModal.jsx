// src/screens/common/NotificationModal.jsx
import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  FlatList,
  Animated,
  Easing,
  useWindowDimensions,
  Platform,
  Vibration,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import SoundHelper from '../../utils/SoundHelper';

// Helper to format a Date into 12-hour AM/PM time
const formatTimeAMPM = (date) => {
  try {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  } catch (_) {
    return '12:00 PM';
  }
};

// Rich Initial Notification Data
const INITIAL_NOTIFICATIONS = [
  {
    id: '1',
    icon: '📖',
    title: 'New Story Added!',
    boldPrefix: '“The Brave Little Rabbit”',
    description: '“The Brave Little Rabbit” is now available in Stories.',
    time: '2 min ago',
    timeExact: '12:40 PM',
    createdAt: new Date(Date.now() - 2 * 60 * 1000),
    category: 'story',
    read: false,
    accentColor: '#F59E0B',
    cardBg: '#FFFDF2',
    border: '#FEF08A',
    tagBg: '#FEF3C7',
    tagColor: '#D97706',
    tag: '✨ STORY',
    avatarBg: '#FEF9C3',
    avatarBorder: '#FDE68A',
    avatarEmoji: '📖',
    avatarSparkle: true,
  },
  {
    id: '2',
    icon: '👧',
    title: 'Leela Didi Says',
    boldPrefix: 'Great job!',
    description: 'Great job! You completed today’s learning journey. Keep shining!',
    time: '15 min ago',
    timeExact: '12:27 PM',
    createdAt: new Date(Date.now() - 15 * 60 * 1000),
    category: 'message',
    read: false,
    accentColor: '#8B5CF6',
    cardBg: '#FAF5FF',
    border: '#E9D5FF',
    tagBg: '#EDE9FE',
    tagColor: '#7C3AED',
    tag: '💬 MESSAGE',
    avatarBg: '#EDE9FE',
    avatarBorder: '#DDD6FE',
    avatarEmoji: '👧',
    avatarHeart: true,
  },
  {
    id: '3',
    icon: '🎁',
    title: 'Reward Unlocked!',
    boldPrefix: '',
    description: 'Hooray! You earned a shiny golden star sticker ⭐',
    time: '1 hour ago',
    timeExact: '11:42 AM',
    createdAt: new Date(Date.now() - 60 * 60 * 1000),
    category: 'reward',
    read: false,
    accentColor: '#10B981',
    cardBg: '#F0FDF4',
    border: '#BBF7D0',
    tagBg: '#DCFCE7',
    tagColor: '#16A34A',
    tag: '🎁 REWARD',
    avatarBg: '#DCFCE7',
    avatarBorder: '#A7F3D0',
    avatarEmoji: '🎁',
    avatarSparkle: true,
  },
  {
    id: '4',
    icon: '🎬',
    title: 'New Video Out!',
    boldPrefix: '',
    description: 'Watch “Animals Around Us” on the KahaniLand train track.',
    time: '2 hours ago',
    timeExact: '10:30 AM',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    category: 'video',
    read: true,
    accentColor: '#F43F5E',
    cardBg: '#FFF1F2',
    border: '#FECDD3',
    tagBg: '#FFE4E6',
    tagColor: '#E11D48',
    tag: '🎬 VIDEO',
    avatarBg: '#FFE4E6',
    avatarBorder: '#FDA4AF',
    avatarEmoji: '🎬',
    avatarSparkle: false,
  },
  {
    id: '5',
    icon: '⭐',
    title: 'Weekly Star Bonus!',
    boldPrefix: 'Bonus stars!',
    description: 'Bonus stars! You earned 50 bonus stars for daily practice! Keep it up!',
    time: 'Yesterday',
    timeExact: '4:15 PM',
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
    category: 'reward',
    read: true,
    accentColor: '#3B82F6',
    cardBg: '#EFF6FF',
    border: '#BFDBFE',
    tagBg: '#DBEAFE',
    tagColor: '#2563EB',
    tag: '⭐ BONUS',
    avatarBg: '#DBEAFE',
    avatarBorder: '#BFDBFE',
    avatarEmoji: '⭐',
    avatarSparkle: true,
  },
];

const FILTER_TABS = [
  { key: 'all', label: 'All', emoji: '✨' },
  { key: 'unread', label: 'Unread', emoji: '📬' },
  { key: 'story', label: 'Stories', emoji: '📖' },
  { key: 'reward', label: 'Rewards', emoji: '🎁' },
];

// Memoized notification card for optimal 60fps FlatList scroll performance
const NotificationItem = React.memo(({ item, onMarkAsRead, onDelete }) => {
  const isUnread = !item.read;
  const accent = item.accentColor || '#8B5CF6';

  return (
    <View
      style={[
        styles.itemCard,
        {
          backgroundColor: isUnread ? (item.cardBg || '#FFFFFF') : '#FFFFFF',
          borderColor: isUnread ? (item.border || '#EDE9FE') : '#E2E8F0',
        },
      ]}
    >
      {/* Category Accent Indicator Strip on Left */}
      <View
        style={[
          styles.itemAccentBar,
          {
            backgroundColor: accent,
            opacity: isUnread ? 1 : 0.35,
          },
        ]}
      />

      {/* Left Avatar Container with Sparkles/Hearts */}
      <View
        style={[
          styles.itemAvatarContainer,
          {
            backgroundColor: item.avatarBg || '#FEF3C7',
            borderColor: item.avatarBorder || '#FFFFFF',
          },
        ]}
      >
        <Text style={styles.itemAvatarEmoji}>{item.avatarEmoji || item.icon}</Text>
        {item.avatarSparkle && (
          <View style={styles.avatarSparkleBadge}>
            <Text style={styles.avatarSparkleText}>✨</Text>
          </View>
        )}
        {item.avatarHeart && (
          <View style={styles.avatarHeartBadge}>
            <Text style={styles.avatarHeartText}>💕</Text>
          </View>
        )}
      </View>

      {/* Center Content Column */}
      <TouchableOpacity
        style={styles.itemContent}
        activeOpacity={0.8}
        delayPressIn={0}
        onPress={() => onMarkAsRead(item.id)}
      >
        {/* Header Row: Category Tag Pill + Title + NEW Badge */}
        <View style={styles.itemTitleRow}>
          <View
            style={[
              styles.tagPill,
              { backgroundColor: item.tagBg || '#FEF3C7' },
            ]}
          >
            <Text
              style={[
                styles.tagPillText,
                { color: item.tagColor || '#D97706' },
              ]}
            >
              {item.tag}
            </Text>
          </View>

          <Text
            style={[
              styles.itemTitle,
              !isUnread && styles.itemTitleRead,
            ]}
            numberOfLines={1}
          >
            {item.title}
          </Text>

          {isUnread && (
            <LinearGradient
              colors={['#F43F5E', '#E11D48']}
              style={styles.newBadge}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={styles.newBadgeText}>NEW</Text>
            </LinearGradient>
          )}
        </View>

        {/* Description Text */}
        <Text
          style={[
            styles.itemDescription,
            !isUnread && styles.itemDescriptionRead,
          ]}
          numberOfLines={2}
        >
          {item.boldPrefix ? (
            <Text
              style={[
                styles.itemDescriptionBold,
                !isUnread && styles.itemDescriptionRead,
              ]}
            >
              {item.boldPrefix}{' '}
            </Text>
          ) : null}
          {item.boldPrefix
            ? item.description.replace(item.boldPrefix, '').trim()
            : item.description}
        </Text>

        {/* Time Footer */}
        <View style={styles.itemFooterRow}>
          <Ionicons
            name="time-outline"
            size={12}
            color={isUnread ? '#64748B' : '#94A3B8'}
          />
          <Text
            style={[
              styles.itemTimeText,
              !isUnread && styles.itemTimeTextRead,
            ]}
          >
            {item.time} • {item.timeExact || formatTimeAMPM(item.createdAt)}
          </Text>

          {!isUnread && (
            <View style={styles.readCheckmarkBadge}>
              <Ionicons name="checkmark-done" size={13} color="#10B981" />
              <Text style={styles.readCheckmarkText}>Read</Text>
            </View>
          )}
        </View>
      </TouchableOpacity>

      {/* Right Action Column: Circular Checkmark and Trash Buttons */}
      <View style={styles.itemActionsCol}>
        {/* Checkmark Button */}
        <TouchableOpacity
          style={[
            styles.actionBtnCircle,
            isUnread ? styles.actionBtnCheckUnread : styles.actionBtnCheckDone,
          ]}
          onPress={() => onMarkAsRead(item.id)}
          activeOpacity={0.7}
          delayPressIn={0}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityLabel={isUnread ? 'Mark as read' : 'Already read'}
        >
          <Ionicons
            name={isUnread ? 'checkmark-circle-outline' : 'checkmark-circle'}
            size={20}
            color={isUnread ? '#7C3AED' : '#10B981'}
          />
        </TouchableOpacity>

        {/* Trash Button */}
        <TouchableOpacity
          style={[styles.actionBtnCircle, styles.actionBtnTrash]}
          onPress={() => onDelete(item.id)}
          activeOpacity={0.7}
          delayPressIn={0}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityLabel="Delete notification"
        >
          <Ionicons name="trash-outline" size={17} color="#EF4444" />
        </TouchableOpacity>
      </View>
    </View>
  );
});

const NotificationModal = ({
  visible,
  onClose,
  topOffset = 0,
  onUnreadCountChange,
}) => {
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();

  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [activeFilter, setActiveFilter] = useState('all');
  const [isModalRendered, setIsModalRendered] = useState(visible);
  const [showCuteConfirmModal, setShowCuteConfirmModal] = useState(false);
  const [showCuteClearedModal, setShowCuteClearedModal] = useState(false);

  // Animations: Flower-blooming pop-out animation from the notification button
  const animValue = useRef(new Animated.Value(0)).current;
  const bellAnim = useRef(new Animated.Value(0)).current;
  const cuteConfirmAnim = useRef(new Animated.Value(0)).current;
  const cuteClearedAnim = useRef(new Animated.Value(0)).current;
  const cuteClearedTimerRef = useRef(null);

  // Unread count
  const unreadCount = useMemo(
    () => notifications.filter((item) => !item.read).length,
    [notifications]
  );

  // Sync unread count to parent immediately
  useEffect(() => {
    onUnreadCountChange?.(unreadCount);
  }, [unreadCount, onUnreadCountChange]);

  // Smooth floral collapse animation when closing
  const handleClose = useCallback(() => {
    Animated.parallel([
      Animated.timing(animValue, {
        toValue: 0,
        duration: 220,
        easing: Easing.bezier(0.36, 0.66, 0.04, 1),
        useNativeDriver: true,
      }),
      Animated.timing(bellAnim, {
        toValue: 0,
        duration: 180,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setIsModalRendered(false);
      onClose?.();
    });
  }, [animValue, bellAnim, onClose]);

  // Flower blooming spring animation originating from the notification button
  useEffect(() => {
    if (visible) {
      try {
        SoundHelper.stop();
      } catch (_) {}

      setIsModalRendered(true);
      animValue.setValue(0);
      bellAnim.setValue(0);

      Animated.parallel([
        Animated.spring(animValue, {
          toValue: 1,
          tension: 72,
          friction: 6.8,
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.delay(160),
          Animated.spring(bellAnim, {
            toValue: 1,
            tension: 80,
            friction: 5,
            useNativeDriver: true,
          }),
        ]),
      ]).start();
    } else if (isModalRendered) {
      Animated.timing(animValue, {
        toValue: 0,
        duration: 200,
        easing: Easing.bezier(0.36, 0.66, 0.04, 1),
        useNativeDriver: true,
      }).start(() => {
        setIsModalRendered(false);
      });
    }
  }, [visible]);

  // Mark single notification as read
  const markAsRead = useCallback((id) => {
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, read: true } : item))
    );
  }, []);

  // Mark all as read
  const markAllAsRead = useCallback(() => {
    try {
      Vibration.vibrate(10);
    } catch (_) {}
    setNotifications((prev) => prev.map((item) => ({ ...item, read: true })));
  }, []);

  // Delete single notification
  const deleteNotification = useCallback((id) => {
    try {
      Vibration.vibrate(10);
    } catch (_) {}
    setNotifications((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // Open confirmation modal when clearing notifications
  const clearAllNotifications = useCallback(() => {
    if (notifications.length === 0) return;
    try {
      Vibration.vibrate(15);
    } catch (_) {}
    setShowCuteConfirmModal(true);
    cuteConfirmAnim.setValue(0);
    Animated.spring(cuteConfirmAnim, {
      toValue: 1,
      friction: 6.5,
      tension: 80,
      useNativeDriver: true,
    }).start();
  }, [notifications.length, cuteConfirmAnim]);

  // Confirm clear all: clear notifications and show celebratory popup
  const handleConfirmClearAll = useCallback(() => {
    setShowCuteConfirmModal(false);
    setNotifications([]);
    try {
      Vibration.vibrate([0, 25, 35, 25]);
    } catch (_) {}

    setShowCuteClearedModal(true);
    cuteClearedAnim.setValue(0);
    Animated.spring(cuteClearedAnim, {
      toValue: 1,
      friction: 6,
      tension: 85,
      useNativeDriver: true,
    }).start();

    if (cuteClearedTimerRef.current) {
      clearTimeout(cuteClearedTimerRef.current);
    }
    cuteClearedTimerRef.current = setTimeout(() => {
      Animated.timing(cuteClearedAnim, {
        toValue: 0,
        duration: 220,
        useNativeDriver: true,
      }).start(() => {
        setShowCuteClearedModal(false);
      });
    }, 2400);
  }, [cuteClearedAnim]);

  const closeCuteClearedModal = useCallback(() => {
    if (cuteClearedTimerRef.current) {
      clearTimeout(cuteClearedTimerRef.current);
      cuteClearedTimerRef.current = null;
    }
    Animated.timing(cuteClearedAnim, {
      toValue: 0,
      duration: 180,
      useNativeDriver: true,
    }).start(() => {
      setShowCuteClearedModal(false);
    });
  }, [cuteClearedAnim]);

  useEffect(() => {
    return () => {
      if (cuteClearedTimerRef.current) {
        clearTimeout(cuteClearedTimerRef.current);
      }
    };
  }, []);

  // Filtered list based on active tab
  const filteredNotifications = useMemo(() => {
    if (activeFilter === 'unread') {
      return notifications.filter((item) => !item.read);
    }
    if (activeFilter === 'story') {
      return notifications.filter(
        (item) => item.category === 'story' || item.category === 'video'
      );
    }
    if (activeFilter === 'reward') {
      return notifications.filter((item) => item.category === 'reward');
    }
    return notifications;
  }, [notifications, activeFilter]);

  const isTablet = screenWidth >= 768;
  const modalWidth = isTablet ? 450 : Math.min(screenWidth - 32, 380);
  const safeTop = topOffset > 0 ? topOffset : (Platform.OS === 'ios' ? 44 : 24);
  const popupTopPadding = safeTop + 54;
  const modalMaxHeight = isTablet ? 480 : Math.min(screenHeight - popupTopPadding - 80, 480);

  // Exact horizontal and vertical delta from modal center to the notification button in TopHeader
  const buttonCenterX = screenWidth - 92;
  const originDeltaX = buttonCenterX - (screenWidth / 2);
  const originDeltaY = -(32 + modalMaxHeight * 0.38);

  const scale = animValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0.03, 1],
  });

  const translateX = animValue.interpolate({
    inputRange: [0, 1],
    outputRange: [originDeltaX, 0],
  });

  const translateY = animValue.interpolate({
    inputRange: [0, 1],
    outputRange: [originDeltaY, 0],
  });

  const rotate = animValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['-3deg', '0deg'],
  });

  const opacity = animValue.interpolate({
    inputRange: [0, 0.12, 1],
    outputRange: [0, 0.95, 1],
  });

  const backdropOpacity = animValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  const bellScale = bellAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0.85, 1.15, 1],
  });

  const bellRotate = bellAnim.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: ['0deg', '-12deg', '12deg', '-5deg', '0deg'],
  });

  const renderItem = useCallback(
    ({ item }) => (
      <NotificationItem
        item={item}
        onMarkAsRead={markAsRead}
        onDelete={deleteNotification}
      />
    ),
    [markAsRead, deleteNotification]
  );

  return (
    <Modal
      transparent
      visible={isModalRendered}
      onRequestClose={handleClose}
      animationType="none"
      statusBarTranslucent
    >
      <View style={[styles.overlay, { paddingTop: popupTopPadding }]}>
        {/* Animated Dimmed Backdrop */}
        <Animated.View style={[styles.backdrop, { opacity: backdropOpacity }]}>
          <TouchableOpacity
            style={StyleSheet.absoluteFill}
            activeOpacity={1}
            onPress={handleClose}
            accessible={true}
            accessibilityLabel="Close notification modal"
          />
        </Animated.View>

        {/* Modal Card Blooming out from the Notification Button */}
        <Animated.View
          style={[
            styles.modalCard,
            {
              width: modalWidth,
              maxHeight: modalMaxHeight,
              transform: [
                { translateX },
                { translateY },
                { scale },
                { rotate },
              ],
              opacity,
            },
          ]}
        >
          {/* Top Header Section with Soft Lavender Sky Gradient */}
          <LinearGradient
            colors={['#F5F3FF', '#EDE9FE', '#FFFFFF']}
            style={styles.headerContainer}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
          >
            {/* Header Content Row */}
            <View style={styles.headerTopRow}>
              <View style={styles.headerLeft}>
                {/* 3D Bell Mascot with Chime Animation */}
                <Animated.View
                  style={[
                    styles.bellAvatarWrapper,
                    {
                      transform: [
                        { scale: bellScale },
                        { rotate: bellRotate },
                      ],
                    },
                  ]}
                >
                  <LinearGradient
                    colors={['#FDE047', '#F59E0B']}
                    style={styles.bellAvatarCircle}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                  >
                    <Text style={styles.bellEmoji}>🔔</Text>
                  </LinearGradient>
                  <View style={styles.bellSparkleBadge}>
                    <Text style={styles.bellSparkleText}>✨</Text>
                  </View>
                </Animated.View>

                {/* Title & Subtitle Group */}
                <View style={styles.headerTitlesGroup}>
                  <View style={styles.headerTitleRow}>
                    <Text style={styles.titleText}>Notifications</Text>
                    {unreadCount > 0 ? (
                      <LinearGradient
                        colors={['#F43F5E', '#E11D48']}
                        style={styles.headerUnreadBadge}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                      >
                        <Text style={styles.headerUnreadBadgeText}>
                          {unreadCount} NEW
                        </Text>
                      </LinearGradient>
                    ) : (
                      <View style={styles.headerCaughtUpBadge}>
                        <Ionicons name="checkmark-circle" size={12} color="#059669" />
                        <Text style={styles.headerCaughtUpText}>All Caught Up</Text>
                      </View>
                    )}
                  </View>
                  <View style={styles.subtitleRow}>
                    <Text style={styles.subtitleText}>KahaniLand Daily Updates</Text>
                    <View style={styles.starsGroup}>
                      <Text style={styles.headerStarBig}>⭐</Text>
                      <Text style={styles.headerStarSmall}>⭐</Text>
                    </View>
                  </View>
                </View>
              </View>

              {/* Circular Close Button (X) */}
              <TouchableOpacity
                onPress={handleClose}
                style={styles.closeBtn}
                activeOpacity={0.75}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                accessibilityLabel="Close"
              >
                <Ionicons name="close" size={20} color="#581C87" />
              </TouchableOpacity>
            </View>

            {/* Filter Tabs: All, Unread, Stories, Rewards */}
            <View style={styles.filtersRow}>
              {FILTER_TABS.map((tab) => {
                const isActive = activeFilter === tab.key;
                const showBadge = tab.key === 'unread' && unreadCount > 0;
                const showAllBadge = tab.key === 'all' && unreadCount > 0;

                return (
                  <TouchableOpacity
                    key={tab.key}
                    onPress={() => {
                      try {
                        Vibration.vibrate(8);
                      } catch (_) {}
                      setActiveFilter(tab.key);
                    }}
                    style={styles.filterChipWrapper}
                    activeOpacity={0.8}
                  >
                    {isActive ? (
                      <LinearGradient
                        colors={['#8B5CF6', '#7C3AED']}
                        style={[styles.filterChip, styles.filterChipActive]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                      >
                        <Text style={styles.filterChipEmoji}>{tab.emoji}</Text>
                        <Text style={styles.filterChipTextActive}>{tab.label}</Text>
                        {showBadge && (
                          <View style={styles.filterChipInnerBadge}>
                            <Text style={styles.filterChipInnerBadgeText}>
                              {unreadCount}
                            </Text>
                          </View>
                        )}
                      </LinearGradient>
                    ) : (
                      <View style={[styles.filterChip, styles.filterChipInactive]}>
                        <Text style={styles.filterChipEmoji}>{tab.emoji}</Text>
                        <Text style={styles.filterChipTextInactive}>{tab.label}</Text>
                        {(showBadge || showAllBadge) && (
                          <View style={styles.filterChipInactiveBadge}>
                            <Text style={styles.filterChipInactiveBadgeText}>
                              {unreadCount}
                            </Text>
                          </View>
                        )}
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </LinearGradient>

          {/* Notifications Scrollable List */}
          {filteredNotifications.length > 0 ? (
            <FlatList
              data={filteredNotifications}
              renderItem={renderItem}
              keyExtractor={(item) => item.id}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.listContent}
              style={styles.flatList}
              keyboardShouldPersistTaps="handled"
              nestedScrollEnabled={true}
              bounces={true}
              overScrollMode="never"
              decelerationRate={Platform.OS === 'ios' ? 'normal' : 0.985}
              initialNumToRender={6}
              maxToRenderPerBatch={8}
              windowSize={5}
              removeClippedSubviews={Platform.OS === 'android'}
            />
          ) : (
            <View style={styles.emptyContainer}>
              <LinearGradient
                colors={['#EDE9FE', '#DDD6FE']}
                style={styles.emptyMascotCircle}
              >
                <Text style={styles.emptyEmoji}>🎉</Text>
              </LinearGradient>
              <Text style={styles.emptyTitle}>All Caught Up! 🌟</Text>
              <Text style={styles.emptySubtitle}>
                {activeFilter === 'unread'
                  ? 'No unread notifications right now. Great job!'
                  : 'You have cleared all notifications in this section.'}
              </Text>
            </View>
          )}

          {/* Bottom Footer Action Bar: Read All, Clear All, and Done 👍 */}
          <View style={styles.footerContainer}>
            {/* Read All Button */}
            <TouchableOpacity
              style={[
                styles.footerActionBtn,
                styles.footerReadBtn,
                unreadCount === 0 && styles.footerBtnDisabled,
              ]}
              onPress={markAllAsRead}
              disabled={unreadCount === 0}
              activeOpacity={0.75}
            >
              <Ionicons
                name="checkmark-done-outline"
                size={17}
                color={unreadCount === 0 ? '#94A3B8' : '#6B21A8'}
              />
              <Text
                style={[
                  styles.footerBtnText,
                  styles.footerReadText,
                  unreadCount === 0 && styles.footerTextDisabled,
                ]}
              >
                Mark Read
              </Text>
            </TouchableOpacity>

            {/* Clear All Button */}
            <TouchableOpacity
              style={[
                styles.footerActionBtn,
                styles.footerClearBtn,
                notifications.length === 0 && styles.footerBtnDisabled,
              ]}
              onPress={clearAllNotifications}
              disabled={notifications.length === 0}
              activeOpacity={0.75}
            >
              <Ionicons
                name="trash-outline"
                size={17}
                color={notifications.length === 0 ? '#94A3B8' : '#E11D48'}
              />
              <Text
                style={[
                  styles.footerBtnText,
                  styles.footerClearText,
                  notifications.length === 0 && styles.footerTextDisabled,
                ]}
              >
                Clear All
              </Text>
            </TouchableOpacity>

            {/* Done 👍 Button */}
            <TouchableOpacity
              style={styles.footerDoneBtn}
              onPress={handleClose}
              activeOpacity={0.85}
            >
              <LinearGradient
                colors={['#8B5CF6', '#7C3AED']}
                style={styles.doneGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Text style={styles.doneButtonText}>Done 👍</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </Animated.View>

        {/* Cute Confirmation Pop-up */}
        {showCuteConfirmModal && (
          <View style={styles.innerModalOverlay}>
            <TouchableOpacity
              style={StyleSheet.absoluteFill}
              activeOpacity={1}
              onPress={() => setShowCuteConfirmModal(false)}
            />
            <Animated.View
              style={[
                styles.cuteModalCard,
                { transform: [{ scale: cuteConfirmAnim }] },
              ]}
            >
              <LinearGradient
                colors={['#FFF1F2', '#FFE4E6', '#FFFFFF']}
                style={styles.cuteModalGradient}
              >
                {/* Cute Mascot Avatar */}
                <View style={styles.cuteMascotCircle}>
                  <Text style={styles.cuteMascotEmoji}>🧹</Text>
                  <View style={styles.cuteSparkleBadge}>
                    <Text style={styles.cuteSparkleText}>✨</Text>
                  </View>
                </View>

                <View style={styles.cutePill}>
                  <Text style={styles.cutePillText}>KahaniLand Cleaner 🌸</Text>
                </View>

                <Text style={styles.cuteTitle}>Clear Notifications?</Text>
                <Text style={styles.cuteSubtitle}>
                  Are you sure you want to sweep away all your notifications?
                </Text>

                {/* Action Buttons Row */}
                <View style={styles.cuteButtonRow}>
                  <TouchableOpacity
                    style={styles.cuteCancelBtn}
                    onPress={() => setShowCuteConfirmModal(false)}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.cuteCancelText}>Keep Them 💕</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.cuteConfirmBtn}
                    onPress={handleConfirmClearAll}
                    activeOpacity={0.85}
                  >
                    <LinearGradient
                      colors={['#F43F5E', '#E11D48']}
                      style={styles.cuteConfirmGradient}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                    >
                      <Ionicons name="trash-outline" size={16} color="#FFFFFF" />
                      <Text style={styles.cuteConfirmText}>Clear All 🧹</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              </LinearGradient>
            </Animated.View>
          </View>
        )}

        {/* Cute Cleared Success Celebration Pop-up */}
        {showCuteClearedModal && (
          <View style={styles.innerModalOverlay}>
            <TouchableOpacity
              style={StyleSheet.absoluteFill}
              activeOpacity={1}
              onPress={closeCuteClearedModal}
            />
            <Animated.View
              style={[
                styles.cuteModalCard,
                styles.cuteClearedModalCard,
                { transform: [{ scale: cuteClearedAnim }] },
              ]}
            >
              <LinearGradient
                colors={['#FDF4FF', '#F3E8FF', '#FFFFFF']}
                style={styles.cuteModalGradient}
              >
                {/* Cute Mascot Avatar */}
                <View
                  style={[
                    styles.cuteMascotCircle,
                    { backgroundColor: '#EDE9FE', borderColor: '#DDD6FE' },
                  ]}
                >
                  <Text style={styles.cuteMascotEmoji}>🎉</Text>
                  <View
                    style={[
                      styles.cuteSparkleBadge,
                      { borderColor: '#DDD6FE' },
                    ]}
                  >
                    <Text style={styles.cuteSparkleText}>💖</Text>
                  </View>
                </View>

                <View
                  style={[
                    styles.cutePill,
                    { backgroundColor: '#F3E8FF' },
                  ]}
                >
                  <Text style={[styles.cutePillText, { color: '#7C3AED' }]}>
                    All Cleaned Up! ✨
                  </Text>
                </View>

                <Text
                  style={[
                    styles.cuteTitle,
                    { color: '#4C1D95' },
                  ]}
                >
                  All Cleared! 🎈
                </Text>
                <Text style={styles.cuteSubtitle}>
                  Yay! All notifications have been cleared! Your inbox is sparkling clean and fresh! 🌸✨
                </Text>

                {/* Awesome Button */}
                <TouchableOpacity
                  style={styles.cuteDoneBtn}
                  onPress={closeCuteClearedModal}
                  activeOpacity={0.85}
                >
                  <LinearGradient
                    colors={['#8B5CF6', '#7C3AED']}
                    style={styles.cuteDoneGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                  >
                    <Text style={styles.cuteDoneText}>Yay! Awesome! 💖</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </LinearGradient>
            </Animated.View>
          </View>
        )}
      </View>
    </Modal>
  );
};

// ==========================================
// STYLES - REFINED, MODERN & KID-FRIENDLY
// ==========================================
const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15, 23, 42, 0.44)',
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    shadowColor: '#4C1D95',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.22,
    shadowRadius: 28,
    elevation: 24,
    borderWidth: 2,
    borderColor: '#DDD6FE',
    overflow: 'hidden',
  },

  // Header with Lavender Pastel Gradient
  headerContainer: {
    paddingTop: 16,
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3E8FF',
  },
  headerTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  bellAvatarWrapper: {
    position: 'relative',
    marginRight: 12,
  },
  bellAvatarCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2.5,
    borderColor: '#FFFFFF',
    elevation: 4,
    shadowColor: '#F59E0B',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
  },
  bellEmoji: {
    fontSize: 26,
  },
  bellSparkleBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
    borderWidth: 1,
    borderColor: '#FEF08A',
  },
  bellSparkleText: {
    fontSize: 11,
  },
  headerTitlesGroup: {
    flex: 1,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  titleText: {
    fontSize: 21,
    fontWeight: '900',
    color: '#1E1B4B',
    letterSpacing: 0.2,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'sans-serif-medium',
  },
  headerUnreadBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 10,
    elevation: 2,
  },
  headerUnreadBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  headerCaughtUpBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 10,
    gap: 3,
  },
  headerCaughtUpText: {
    color: '#065F46',
    fontSize: 10,
    fontWeight: '800',
  },
  subtitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
    gap: 6,
  },
  subtitleText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '700',
  },
  starsGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  headerStarBig: {
    fontSize: 12,
  },
  headerStarSmall: {
    fontSize: 10,
    opacity: 0.9,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 6,
    borderWidth: 1.5,
    borderColor: '#DDD6FE',
    elevation: 2,
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12,
    shadowRadius: 2,
  },

  // Category Filter Tabs
  filtersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 12,
    gap: 6,
  },
  filterChipWrapper: {
    flex: 1,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    paddingHorizontal: 6,
    borderRadius: 18,
    gap: 4,
  },
  filterChipActive: {
    elevation: 3,
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3,
  },
  filterChipInactive: {
    backgroundColor: '#EDE9FE',
    borderWidth: 1,
    borderColor: '#DDD6FE',
  },
  filterChipEmoji: {
    fontSize: 11,
  },
  filterChipTextActive: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 11.5,
  },
  filterChipTextInactive: {
    color: '#581C87',
    fontWeight: '800',
    fontSize: 11.5,
  },
  filterChipInnerBadge: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 8,
    marginLeft: 2,
  },
  filterChipInnerBadgeText: {
    color: '#7C3AED',
    fontSize: 9.5,
    fontWeight: '900',
  },
  filterChipInactiveBadge: {
    backgroundColor: '#F43F5E',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 8,
    marginLeft: 2,
  },
  filterChipInactiveBadgeText: {
    color: '#FFFFFF',
    fontSize: 9.5,
    fontWeight: '900',
  },

  // Notifications List
  flatList: {
    flexShrink: 1,
    flexGrow: 0,
  },
  listContent: {
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 6,
  },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
    paddingHorizontal: 10,
    borderRadius: 20,
    marginBottom: 10,
    borderWidth: 1.5,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    position: 'relative',
    overflow: 'hidden',
  },
  itemAccentBar: {
    position: 'absolute',
    left: 0,
    top: 6,
    bottom: 6,
    width: 4,
    borderTopRightRadius: 3,
    borderBottomRightRadius: 3,
  },
  itemAvatarContainer: {
    width: 48,
    height: 48,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 4,
    marginRight: 10,
    borderWidth: 2,
    elevation: 2,
    position: 'relative',
  },
  itemAvatarEmoji: {
    fontSize: 25,
  },
  avatarSparkleBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 17,
    height: 17,
    borderRadius: 8.5,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FEF08A',
    elevation: 2,
  },
  avatarSparkleText: {
    fontSize: 9,
  },
  avatarHeartBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 17,
    height: 17,
    borderRadius: 8.5,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FBCFE8',
    elevation: 2,
  },
  avatarHeartText: {
    fontSize: 9,
  },
  itemContent: {
    flex: 1,
    paddingRight: 6,
  },
  itemTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 3,
  },
  tagPill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 8,
  },
  tagPillText: {
    fontSize: 9.5,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  itemTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: '900',
    color: '#0F172A',
    letterSpacing: 0.1,
  },
  itemTitleRead: {
    color: '#475569',
    fontWeight: '700',
  },
  newBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 7,
    elevation: 2,
  },
  newBadgeText: {
    color: '#FFFFFF',
    fontSize: 8.5,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  itemDescription: {
    fontSize: 12,
    lineHeight: 16.5,
    color: '#334155',
    fontWeight: '600',
    marginTop: 1,
  },
  itemDescriptionRead: {
    color: '#64748B',
    fontWeight: '500',
  },
  itemDescriptionBold: {
    fontWeight: '900',
    color: '#0F172A',
  },
  itemFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
    gap: 4,
  },
  itemTimeText: {
    fontSize: 10.5,
    color: '#64748B',
    fontWeight: '700',
  },
  itemTimeTextRead: {
    color: '#94A3B8',
    fontWeight: '600',
  },
  readCheckmarkBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 6,
    gap: 2,
  },
  readCheckmarkText: {
    fontSize: 10,
    color: '#059669',
    fontWeight: '700',
  },

  // Action Buttons on Right of each Card
  itemActionsCol: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    marginLeft: 4,
  },
  actionBtnCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    elevation: 1,
  },
  actionBtnCheckUnread: {
    borderColor: '#C4B5FD',
    backgroundColor: '#F5F3FF',
  },
  actionBtnCheckDone: {
    borderColor: '#A7F3D0',
    backgroundColor: '#F0FDF4',
  },
  actionBtnTrash: {
    borderColor: '#FECDD3',
    backgroundColor: '#FFF5F5',
  },

  // Empty State
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 20,
  },
  emptyMascotCircle: {
    width: 66,
    height: 66,
    borderRadius: 33,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    elevation: 3,
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  emptyEmoji: {
    fontSize: 32,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: '#1E1B4B',
    marginBottom: 4,
  },
  emptySubtitle: {
    fontSize: 12.5,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 17,
    fontWeight: '600',
  },

  // Bottom Action Footer Bar
  footerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 14,
    borderTopWidth: 1,
    borderTopColor: '#F3E8FF',
    backgroundColor: '#FAFAFF',
  },
  footerActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 42,
    borderRadius: 21,
    borderWidth: 1.5,
    gap: 5,
  },
  footerReadBtn: {
    backgroundColor: '#EDE9FE',
    borderColor: '#DDD6FE',
  },
  footerClearBtn: {
    backgroundColor: '#FFE4E6',
    borderColor: '#FECDD3',
  },
  footerBtnDisabled: {
    opacity: 0.45,
    backgroundColor: '#F8FAFC',
    borderColor: '#E2E8F0',
  },
  footerBtnText: {
    fontSize: 12,
    fontWeight: '800',
  },
  footerReadText: {
    color: '#6B21A8',
  },
  footerClearText: {
    color: '#E11D48',
  },
  footerTextDisabled: {
    color: '#94A3B8',
  },
  footerDoneBtn: {
    flex: 1.15,
    height: 42,
    borderRadius: 21,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  doneGradient: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneButtonText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '900',
    letterSpacing: 0.2,
  },

  // Cute Pop-up Overlays & Cards
  innerModalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.62)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 22,
    zIndex: 9999,
    elevation: 99,
  },
  cuteModalCard: {
    width: '100%',
    maxWidth: 330,
    borderRadius: 28,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
    elevation: 24,
    shadowColor: '#581C87',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 18,
    borderWidth: 2,
    borderColor: '#FECDD3',
  },
  cuteClearedModalCard: {
    borderColor: '#DDD6FE',
  },
  cuteModalGradient: {
    paddingVertical: 24,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  cuteMascotCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#FFE4E6',
    borderWidth: 3,
    borderColor: '#FECDD3',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    marginBottom: 12,
    elevation: 4,
    shadowColor: '#F43F5E',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
  },
  cuteMascotEmoji: {
    fontSize: 36,
  },
  cuteSparkleBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#FECDD3',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
  },
  cuteSparkleText: {
    fontSize: 12,
  },
  cutePill: {
    backgroundColor: '#FFE4E6',
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 14,
    marginBottom: 10,
  },
  cutePillText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#E11D48',
    letterSpacing: 0.3,
  },
  cuteTitle: {
    fontSize: 21,
    fontWeight: '900',
    color: '#881337',
    textAlign: 'center',
    letterSpacing: 0.2,
    marginBottom: 6,
  },
  cuteSubtitle: {
    fontSize: 13.5,
    fontWeight: '600',
    color: '#4B5563',
    textAlign: 'center',
    lineHeight: 19,
    paddingHorizontal: 6,
    marginBottom: 18,
  },
  cuteButtonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    width: '100%',
  },
  cuteCancelBtn: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F3E8FF',
    borderWidth: 1.5,
    borderColor: '#E9D5FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cuteCancelText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#7C3AED',
  },
  cuteConfirmBtn: {
    flex: 1.25,
    height: 44,
    borderRadius: 22,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#E11D48',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
  cuteConfirmGradient: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 10,
  },
  cuteConfirmText: {
    fontSize: 13,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  cuteDoneBtn: {
    width: '100%',
    height: 46,
    borderRadius: 23,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  cuteDoneGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cuteDoneText: {
    fontSize: 15,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
});

export default React.memo(NotificationModal);
