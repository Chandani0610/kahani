// ============================================================================
//  MyTransactionsScreen.js
//  KahaniLand — "My Transactions"
//  Premium child-friendly learning app transaction & wallet screen
// ============================================================================

import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Platform,
  RefreshControl,
  StatusBar,
  ScrollView,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import useScreenInsets from '../../hooks/useScreenInsets';
import { AnimatedPressable, FadeSlideIn } from '../../components/AnimatedUI';


// ============================================================================
//  SAMPLE DATA
// ============================================================================
const TRANSACTIONS = [
  {
    id: '1',
    refId: 'KL-TXN-90241',
    title: 'Annual Subscription',
    subtitle: 'Access to all rhymes, stories & learning games',
    date: '12 Sep 2025, 10:24 AM',
    amount: '₹ 999',
    paymentMethod: 'UPI / GPay',
    isCredit: false,
    category: 'subscriptions',
    status: 'completed',
    icon: 'sparkles',
    iconColor: '#D97706',
    iconBg: '#FEF3C7',
    badgeText: '✓ Completed',
  },
  {
    id: '2',
    refId: 'KL-TXN-88319',
    title: 'Class 1 Video Pack',
    subtitle: '10 Fun HD Animated Learning Episodes',
    date: '08 Sep 2025, 04:12 PM',
    amount: '₹ 199',
    paymentMethod: 'Card Payment',
    isCredit: false,
    category: 'purchases',
    status: 'completed',
    icon: 'play-circle',
    iconColor: '#7C3AED',
    iconBg: '#EDE9FE',
    badgeText: '✓ Completed',
  },
  {
    id: '3',
    refId: 'KL-TXN-84102',
    title: 'Game Coins Pack',
    subtitle: '500 Coins for Educational Arcade Games',
    date: '03 Sep 2025, 11:45 AM',
    amount: '₹ 99',
    paymentMethod: 'UPI AutoPay',
    isCredit: false,
    category: 'purchases',
    status: 'completed',
    icon: 'game-controller',
    iconColor: '#0284C7',
    iconBg: '#E0F2FE',
    badgeText: '✓ Completed',
  },
  {
    id: '4',
    refId: 'KL-RWD-77190',
    title: 'Daily Streak Bonus',
    subtitle: '7-Day Reading Streak Reward (50 Coins)',
    date: '28 Aug 2025, 09:30 AM',
    amount: '+ 50',
    paymentMethod: 'Learning Reward',
    isCredit: true,
    category: 'rewards',
    status: 'credited',
    icon: 'gift',
    iconColor: '#DB2777',
    iconBg: '#FCE7F3',
    badgeText: '★ Credited',
  },
  {
    id: '5',
    refId: 'KL-TXN-71943',
    title: 'Class 2 Course Bundle',
    subtitle: 'Maths, Phonics & English Worksheets',
    date: '20 Aug 2025, 03:18 PM',
    amount: '₹ 299',
    paymentMethod: 'Net Banking',
    isCredit: false,
    category: 'purchases',
    status: 'completed',
    icon: 'book',
    iconColor: '#059669',
    iconBg: '#D1FAE5',
    badgeText: '✓ Completed',
  },
  {
    id: '6',
    refId: 'KL-RWD-62901',
    title: 'Learning Champion Badge',
    subtitle: 'Quiz Master 100-Stars Reward',
    date: '15 Aug 2025, 07:22 AM',
    amount: '+ 100',
    paymentMethod: 'Achievement Prize',
    isCredit: true,
    category: 'rewards',
    status: 'credited',
    icon: 'trophy',
    iconColor: '#EA580C',
    iconBg: '#FFEDD5',
    badgeText: '★ Credited',
  },
];

const FILTERS = [
  { key: 'all', label: 'All', icon: 'grid-outline' },
  { key: 'subscriptions', label: 'Subscriptions', icon: 'sparkles-outline' },
  { key: 'purchases', label: 'Purchases', icon: 'bag-handle-outline' },
  { key: 'rewards', label: 'Rewards', icon: 'gift-outline' },
];

// ============================================================================
//  MAIN SCREEN COMPONENT
// ============================================================================
const MyTransactionsScreen = ({ navigation }) => {
  const { top: topInset, bottom: bottomInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const [activeFilter, setActiveFilter] = useState('all');
  const [refreshing, setRefreshing] = useState(false);
  const [selectedTx, setSelectedTx] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  // Filtered transactions list
  const listData = useMemo(() => {
    if (activeFilter === 'all') return TRANSACTIONS;
    return TRANSACTIONS.filter(t => t.category === activeFilter);
  }, [activeFilter]);

  // Counts per filter
  const counts = useMemo(() => {
    const map = { all: TRANSACTIONS.length };
    FILTERS.forEach(f => {
      if (f.key !== 'all') {
        map[f.key] = TRANSACTIONS.filter(t => t.category === f.key).length;
      }
    });
    return map;
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 800);
  }, []);

  const openDetail = useCallback(item => {
    setSelectedTx(item);
    setModalVisible(true);
  }, []);

  const closeDetail = useCallback(() => {
    setModalVisible(false);
    setSelectedTx(null);
  }, []);

  // --------------------------------------------------------------------------
  //  TRANSACTION ITEM RENDERER
  // --------------------------------------------------------------------------
  const renderTransaction = ({ item }) => {
    const isCompleted = item.status === 'completed';

    return (
      <AnimatedPressable scaleTo={0.97}
        style={styles.txCard}
        activeOpacity={0.78}
        onPress={() => openDetail(item)}
      >
        {/* Left Category Icon */}
        <View style={[styles.txIconBox, { backgroundColor: item.iconBg }]}>
          <Ionicons name={item.icon} size={22} color={item.iconColor} />
        </View>

        {/* Center Details */}
        <View style={styles.txDetailsCol}>
          <View style={styles.txTitleRow}>
            <Text style={styles.txTitle} numberOfLines={1}>
              {item.title}
            </Text>
          </View>
          <Text style={styles.txSubtitle} numberOfLines={1}>
            {item.subtitle}
          </Text>
          <View style={styles.txMetaRow}>
            <Ionicons name="time-outline" size={12} color="#94A3B8" style={{ marginRight: 4 }} />
            <Text style={styles.txDateText}>{item.date}</Text>
          </View>
        </View>

        {/* Right Amount & Status */}
        <View style={styles.txAmountCol}>
          <View style={styles.txAmountRow}>
            <Text style={[styles.txAmountText, item.isCredit && styles.txAmountCredit]}>
              {item.amount}
            </Text>
            {item.isCredit ? (
              <Ionicons name="star" size={13} color="#F59E0B" style={{ marginLeft: 3 }} />
            ) : null}
          </View>

          <View
            style={[
              styles.txStatusPill,
              isCompleted ? styles.statusPillSuccess : styles.statusPillCredit,
            ]}
          >
            <Text
              style={[
                styles.txStatusText,
                isCompleted ? styles.statusTextSuccess : styles.statusTextCredit,
              ]}
            >
              {item.badgeText}
            </Text>
          </View>
        </View>

        <Ionicons name="chevron-forward" size={16} color="#CBD5E1" style={styles.txChevron} />
      </AnimatedPressable>
    );
  };

  // --------------------------------------------------------------------------
  //  LIST HEADER: WALLET HERO & FILTER TABS
  // --------------------------------------------------------------------------
  const renderListHeader = () => (
    <View style={styles.headerContentWrapper}>
      {/* 3D Overview Card */}
      <View style={styles.walletCardWrapper}>
        <LinearGradient
          colors={['#FFFFFF', '#FAF5FF', '#F3E8FF']}
          style={styles.walletCard}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          {/* Top row with wallet & total spent */}
          <View style={styles.walletSplitRow}>
            {/* Wallet Balance */}
            <View style={styles.walletStatBlock}>
              <View style={styles.walletIconHeader}>
                <View style={[styles.statIconBadge, { backgroundColor: '#EDE9FE' }]}>
                  <Ionicons name="wallet" size={20} color="#7C3AED" />
                </View>
                <Text style={styles.walletStatLabel}>Wallet Balance</Text>
              </View>
              <Text style={styles.walletStatValue}>₹ 0</Text>
              <View style={styles.walletBadgeRow}>
                <View style={styles.walletDot} />
                <Text style={styles.walletStatusText}>Active & Ready</Text>
              </View>
            </View>

            <View style={styles.walletDivider} />

            {/* Total Spent */}
            <View style={styles.walletStatBlock}>
              <View style={styles.walletIconHeader}>
                <View style={[styles.statIconBadge, { backgroundColor: '#FEF3C7' }]}>
                  <Ionicons name="card" size={20} color="#D97706" />
                </View>
                <Text style={styles.walletStatLabel}>Total Spent</Text>
              </View>
              <Text style={styles.walletStatValue}>₹ 1,248</Text>
              <View style={styles.walletBadgeRow}>
                <Ionicons name="shield-checkmark" size={12} color="#10B981" />
                <Text style={styles.walletSpentText}>6 Verified Orders</Text>
              </View>
            </View>
          </View>

          {/* Bottom Banner inside Card: Learning Rewards */}
          <View style={styles.walletBottomBar}>
            <View style={styles.walletRewardLeft}>
              <Text style={styles.walletRewardStar}>⭐</Text>
              <Text style={styles.walletRewardText}>
                <Text style={styles.walletRewardBold}>150 Stars Earned</Text> through reading streaks!
              </Text>
            </View>
            <View style={styles.walletSecurityTag}>
              <Ionicons name="lock-closed" size={11} color="#6366F1" />
              <Text style={styles.walletSecurityText}>100% Secure</Text>
            </View>
          </View>
        </LinearGradient>
      </View>

      {/* Filter Tabs Bar */}
      <View style={styles.filterSection}>
        <View style={styles.filterTitleRow}>
          <Text style={styles.filterSectionTitle}>Transaction History</Text>
          <Text style={styles.filterSectionSubtitle}>{listData.length} records</Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterTabsRow}
        >
          {FILTERS.map(f => {
            const active = activeFilter === f.key;
            const count = counts[f.key] || 0;
            return (
              <TouchableOpacity
                key={f.key}
                activeOpacity={0.8}
                onPress={() => setActiveFilter(f.key)}
                style={[styles.filterPill, active && styles.filterPillActive]}
              >
                {active ? (
                  <LinearGradient
                    colors={['#7C3AED', '#6D28D9']}
                    style={styles.filterPillGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                  >
                    <Ionicons name={f.icon} size={15} color="#FFFFFF" style={{ marginRight: 6 }} />
                    <Text style={styles.filterTextActive}>{f.label}</Text>
                    <View style={styles.countBadgeActive}>
                      <Text style={styles.countBadgeTextActive}>{count}</Text>
                    </View>
                  </LinearGradient>
                ) : (
                  <View style={styles.filterPillInactiveContent}>
                    <Ionicons name={f.icon} size={15} color="#64748B" style={{ marginRight: 6 }} />
                    <Text style={styles.filterTextInactive}>{f.label}</Text>
                    <View style={styles.countBadgeInactive}>
                      <Text style={styles.countBadgeTextInactive}>{count}</Text>
                    </View>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>
    </View>
  );

  // --------------------------------------------------------------------------
  //  FOOTER COMPONENT
  // --------------------------------------------------------------------------
  const renderListFooter = () => (
    <View style={styles.footerWrap}>
      <View style={styles.footerCard}>
        <Ionicons name="help-buoy-outline" size={20} color="#7C3AED" style={{ marginRight: 10 }} />
        <View style={{ flex: 1 }}>
          <Text style={styles.footerTitle}>Need help with a payment?</Text>
          <Text style={styles.footerSubtitle}>Our parent support team is available 24/7</Text>
        </View>
        <TouchableOpacity
          style={styles.footerHelpBtn}
          onPress={() => navigation?.navigate?.('HelpCenter')}
          activeOpacity={0.8}
        >
          <Text style={styles.footerHelpText}>Support</Text>
          <Ionicons name="arrow-forward" size={13} color="#7C3AED" style={{ marginLeft: 2 }} />
        </TouchableOpacity>
      </View>

      <View style={styles.copyrightRow}>
        <Text style={styles.copyrightText}>KahaniLand • Crafted with ❤️ by TechnoVani Pvt. Ltd.</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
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

      {/* Top Gradient Header */}
      <LinearGradient
        colors={['#581C87', '#6D28D9', '#7C3AED']}
        style={[styles.headerBanner, { minHeight: headerMinHeight, paddingTop: headerPaddingTop, paddingBottom: headerPaddingBottom,}]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        {/* Soft Background Blur Circles */}
        <View style={styles.heroDecoCircle1} />
        <View style={styles.heroDecoCircle2} />

        <View style={styles.headerTopBar}>
          <AnimatedPressable scaleTo={0.9}
            style={styles.backButton}
            onPress={() => navigation?.goBack?.()}
            activeOpacity={0.8}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
          </AnimatedPressable>

          <View style={styles.headerTitleCol}>
            <View style={styles.headerBadgeRow}>
              <View style={styles.headerTagPill}>
                <Text style={styles.headerTagText}>💳 FAMILY WALLET</Text>
              </View>
            </View>
            <Text style={styles.headerMainTitle}>My Transactions</Text>
            <Text style={styles.headerSubtitleText}>
              Track payments, learning subscriptions & rewards
            </Text>
          </View>
        </View>
      </LinearGradient>

      {/* Main List */}
      <FlatList
        data={listData}
        keyExtractor={item => item.id}
        initialNumToRender={8}
        maxToRenderPerBatch={6}
        windowSize={5}
        updateCellsBatchingPeriod={40}
        removeClippedSubviews={Platform.OS === 'android'}
        renderItem={renderTransaction}
        ListHeaderComponent={renderListHeader}
        ListFooterComponent={renderListFooter}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: Math.max(bottomInset + 24, 36) },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#7C3AED"
            colors={['#7C3AED', '#EC4899']}
          />
        }
        ListEmptyComponent={
          <FadeSlideIn delay={0} offsetY={12} duration={280}>
<View style={styles.emptyContainer}>
            <View style={styles.emptyIconCircle}>
              <Ionicons name="receipt-outline" size={42} color="#A78BFA" />
            </View>
            <Text style={styles.emptyTitle}>No Transactions in this tab</Text>
            <Text style={styles.emptySubtitle}>
              Try switching tabs above to view all learning plans and streak rewards.
            </Text>
            <AnimatedPressable scaleTo={0.95}
              style={styles.emptyResetBtn}
              onPress={() => setActiveFilter('all')}
              activeOpacity={0.8}
            >
              <Text style={styles.emptyResetText}>View All History</Text>
            </AnimatedPressable>
          </View>
</FadeSlideIn>
        }
      />

      {/* ====================================================================== */}
      {/* TRANSACTION DETAILS RECEIPT MODAL */}
      {/* ====================================================================== */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={closeDetail}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={styles.modalBackdrop}
            activeOpacity={1}
            onPress={closeDetail}
          />
          <FadeSlideIn delay={0} offsetY={12} duration={280}>
<View style={styles.receiptSheet}>
            {/* Top Pull Handle */}
            <View style={styles.sheetHandle} />

            {/* Receipt Icon & Title */}
            <View style={styles.receiptHeader}>
              <View
                style={[
                  styles.receiptIconCircle,
                  { backgroundColor: selectedTx?.isCredit ? '#DCFCE7' : '#EDE9FE' },
                ]}
              >
                <Ionicons
                  name={selectedTx?.isCredit ? 'gift' : 'checkmark-circle'}
                  size={36}
                  color={selectedTx?.isCredit ? '#10B981' : '#7C3AED'}
                />
              </View>
              <Text style={styles.receiptStatusHeading}>
                {selectedTx?.isCredit ? 'Reward Credited!' : 'Payment Completed'}
              </Text>
              <Text style={styles.receiptAmountDisplay}>
                {selectedTx?.amount}
                {selectedTx?.isCredit ? ' Stars' : ''}
              </Text>
              <Text style={styles.receiptPackageName}>{selectedTx?.title}</Text>
            </View>

            {/* Receipt Rows */}
            {selectedTx && (
              <View style={styles.receiptDetailsBox}>
                <View style={styles.receiptRow}>
                  <Text style={styles.receiptRowLabel}>Transaction Ref</Text>
                  <Text style={styles.receiptRowValueCode}>{selectedTx.refId}</Text>
                </View>

                <View style={styles.receiptRow}>
                  <Text style={styles.receiptRowLabel}>Package Details</Text>
                  <Text style={styles.receiptRowValueDesc} numberOfLines={2}>
                    {selectedTx.subtitle}
                  </Text>
                </View>

                <View style={styles.receiptRow}>
                  <Text style={styles.receiptRowLabel}>Date & Time</Text>
                  <Text style={styles.receiptRowValue}>{selectedTx.date}</Text>
                </View>

                <View style={styles.receiptRow}>
                  <Text style={styles.receiptRowLabel}>Payment Method</Text>
                  <Text style={styles.receiptRowValue}>{selectedTx.paymentMethod}</Text>
                </View>

                <View style={[styles.receiptRow, { borderBottomWidth: 0 }]}>
                  <Text style={styles.receiptRowLabel}>Status</Text>
                  <View style={styles.modalStatusPill}>
                    <Ionicons
                      name={selectedTx.isCredit ? 'star' : 'checkmark-circle'}
                      size={12}
                      color={selectedTx.isCredit ? '#D97706' : '#059669'}
                      style={{ marginRight: 4 }}
                    />
                    <Text
                      style={[
                        styles.modalStatusText,
                        { color: selectedTx.isCredit ? '#D97706' : '#059669' },
                      ]}
                    >
                      {selectedTx.badgeText}
                    </Text>
                  </View>
                </View>
              </View>
            )}

            {/* Close Button */}
            <TouchableOpacity
              style={styles.modalCloseBtn}
              onPress={closeDetail}
              activeOpacity={0.88}
            >
              <LinearGradient
                colors={['#7C3AED', '#6D28D9']}
                style={styles.modalCloseBtnGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Text style={styles.modalCloseText}>Done</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
</FadeSlideIn>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default MyTransactionsScreen;

// ============================================================================
//  STYLES
// ============================================================================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ECE4FF',
  },

  // Header Banner
  headerBanner: {
    paddingHorizontal: 20,
    paddingBottom: 26,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    overflow: 'hidden',
    position: 'relative',
  },
  heroDecoCircle1: {
    position: 'absolute',
    top: -40,
    right: -40,
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  heroDecoCircle2: {
    position: 'absolute',
    bottom: -30,
    left: 20,
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  headerTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  headerTitleCol: {
    flex: 1,
  },
  headerBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  headerTagPill: {
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
  },
  headerTagText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#F3E8FF',
    letterSpacing: 0.5,
  },
  headerMainTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.3,
  },
  headerSubtitleText: {
    fontSize: 12,
    color: '#E9D5FF',
    marginTop: 2,
    fontWeight: '500',
  },

  // List Wrapper
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 14,
  },
  headerContentWrapper: {
    marginBottom: 10,
  },

  // 3D Wallet Overview Card
  walletCardWrapper: {
    marginTop: -8,
    marginBottom: 16,
    borderRadius: 24,
    elevation: 6,
    shadowColor: '#581C87',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 14,
  },
  walletCard: {
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: '#EDE9FE',
    padding: 16,
    backgroundColor: '#FFFFFF',
  },
  walletSplitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  walletStatBlock: {
    flex: 1,
  },
  walletIconHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  statIconBadge: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  walletStatLabel: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#64748B',
  },
  walletStatValue: {
    fontSize: 24,
    fontWeight: '900',
    color: '#1E1B4B',
    letterSpacing: -0.5,
    marginLeft: 4,
  },
  walletBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    marginLeft: 4,
  },
  walletDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#10B981',
    marginRight: 5,
  },
  walletStatusText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#10B981',
  },
  walletSpentText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
    marginLeft: 4,
  },
  walletDivider: {
    width: 1,
    height: 60,
    backgroundColor: '#E2E8F0',
    marginHorizontal: 12,
  },
  walletBottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
  },
  walletRewardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
  },
  walletRewardStar: {
    fontSize: 15,
    marginRight: 6,
  },
  walletRewardText: {
    fontSize: 11.5,
    color: '#475569',
  },
  walletRewardBold: {
    fontWeight: '800',
    color: '#7C3AED',
  },
  walletSecurityTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E0E7FF',
  },
  walletSecurityText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#4338CA',
    marginLeft: 3,
  },

  // Filters Section
  filterSection: {
    marginTop: 4,
    marginBottom: 10,
  },
  filterTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    paddingHorizontal: 4,
  },
  filterSectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1E293B',
  },
  filterSectionSubtitle: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#64748B',
  },
  filterTabsRow: {
    paddingVertical: 2,
    gap: 8,
  },
  filterPill: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  filterPillActive: {
    elevation: 3,
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  filterPillGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 16,
  },
  filterPillInactiveContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  filterTextActive: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  filterTextInactive: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#475569',
  },
  countBadgeActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 10,
    marginLeft: 6,
  },
  countBadgeTextActive: {
    fontSize: 11,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  countBadgeInactive: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 10,
    marginLeft: 6,
  },
  countBadgeTextInactive: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
  },

  // Transaction Cards
  txCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    elevation: 2,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
  },
  txIconBox: {
    width: 44,
    height: 44,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  txDetailsCol: {
    flex: 1,
    marginRight: 8,
  },
  txTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  txTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.2,
  },
  txSubtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  txMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  txDateText: {
    fontSize: 11,
    color: '#94A3B8',
    fontWeight: '500',
  },
  txAmountCol: {
    alignItems: 'flex-end',
    marginRight: 4,
  },
  txAmountRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  txAmountText: {
    fontSize: 15,
    fontWeight: '900',
    color: '#0F172A',
  },
  txAmountCredit: {
    color: '#059669',
  },
  txStatusPill: {
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 8,
    marginTop: 4,
  },
  statusPillSuccess: {
    backgroundColor: '#DCFCE7',
  },
  statusPillCredit: {
    backgroundColor: '#F3E8FF',
  },
  txStatusText: {
    fontSize: 10,
    fontWeight: '800',
  },
  statusTextSuccess: {
    color: '#059669',
  },
  statusTextCredit: {
    color: '#7C3AED',
  },
  txChevron: {
    marginLeft: 2,
  },

  // Empty State
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 44,
    paddingHorizontal: 24,
  },
  emptyIconCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#EDE9FE',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1E293B',
    marginBottom: 6,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 16,
  },
  emptyResetBtn: {
    backgroundColor: '#7C3AED',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 14,
  },
  emptyResetText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  // Footer Help Card
  footerWrap: {
    marginTop: 10,
    paddingTop: 8,
  },
  footerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FAF5FF',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E9D5FF',
  },
  footerTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#581C87',
  },
  footerSubtitle: {
    fontSize: 11.5,
    color: '#7E22CE',
    marginTop: 2,
  },
  footerHelpBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#D8B4FE',
  },
  footerHelpText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#7C3AED',
  },
  copyrightRow: {
    alignItems: 'center',
    marginTop: 18,
    marginBottom: 8,
  },
  copyrightText: {
    fontSize: 11,
    color: '#94A3B8',
    fontWeight: '500',
  },

  // Modal / Receipt Sheet
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  receiptSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 28,
    elevation: 20,
  },
  sheetHandle: {
    width: 44,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#CBD5E1',
    alignSelf: 'center',
    marginBottom: 16,
  },
  receiptHeader: {
    alignItems: 'center',
    marginBottom: 18,
  },
  receiptIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  receiptStatusHeading: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0F172A',
  },
  receiptAmountDisplay: {
    fontSize: 28,
    fontWeight: '900',
    color: '#7C3AED',
    marginTop: 2,
  },
  receiptPackageName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
    marginTop: 3,
  },
  receiptDetailsBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 20,
  },
  receiptRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: '#EDF2F7',
  },
  receiptRowLabel: {
    fontSize: 12.5,
    color: '#64748B',
    fontWeight: '600',
    flex: 1,
  },
  receiptRowValue: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#1E293B',
    textAlign: 'right',
  },
  receiptRowValueCode: {
    fontSize: 12,
    fontWeight: '800',
    color: '#4F46E5',
    fontFamily: 'monospace',
  },
  receiptRowValueDesc: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
    textAlign: 'right',
    maxWidth: '55%',
  },
  modalStatusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  modalStatusText: {
    fontSize: 11,
    fontWeight: '800',
  },
  modalCloseBtn: {
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
  },
  modalCloseBtnGradient: {
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCloseText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.2,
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