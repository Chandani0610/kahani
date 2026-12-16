// RewardsScreen.js

import React, { useEffect, useRef, useState } from 'react';
import {View,
  Text,
  StyleSheet,
  
  StatusBar,
  ScrollView,
  TouchableOpacity,
  Animated,
  Easing,
  Modal} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import { useScreenInsets } from '../../hooks/useScreenInsets';
import {
  AnimatedPressable,
  CelebrationConfetti,
  FadeSlideIn,
  useReducedMotion,
} from '../../components/AnimatedUI';


const RewardsScreen = ({ navigation }) => {
  const { top: topInset, bottom: bottomInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const [showGift, setShowGift] = useState(false);
  const [showSpin, setShowSpin] = useState(false);
  const [coins, setCoins] = useState(1280);
  const [gems, setGems] = useState(46);
  const [showConfetti, setShowConfetti] = useState(false);
  const [isSpinning, setIsSpinning] = useState(false);
  const reducedMotion = useReducedMotion();

  const triggerRewardConfetti = () => {
    setShowConfetti(false);
    setTimeout(() => setShowConfetti(true), 20);
  };

  // ---------------- ANIMATIONS ----------------

  const characterFloat = useRef(new Animated.Value(0)).current;
  const characterRotate = useRef(new Animated.Value(0)).current;
  const starRotate = useRef(new Animated.Value(0)).current;
  const giftScale = useRef(new Animated.Value(1)).current;
  const spinRotate = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reducedMotion) {
      characterFloat.setValue(0);
      characterRotate.setValue(0);
      starRotate.setValue(0);
      giftScale.setValue(1);
      return;
    }

    const floatLoop = Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(characterFloat, {
            toValue: -10,
            duration: 900,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(characterRotate, {
            toValue: 1,
            duration: 900,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(characterFloat, {
            toValue: 0,
            duration: 900,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(characterRotate, {
            toValue: -1,
            duration: 900,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
      ]),
    );

    const starLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(starRotate, {
          toValue: 1,
          duration: 2500,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
        Animated.timing(starRotate, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ]),
    );

    const giftLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(giftScale, {
          toValue: 1.08,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(giftScale, {
          toValue: 1,
          duration: 700,
          useNativeDriver: true,
        }),
      ]),
    );

    floatLoop.start();
    starLoop.start();
    giftLoop.start();

    return () => {
      floatLoop.stop();
      starLoop.stop();
      giftLoop.stop();
    };
  }, [reducedMotion, characterFloat, characterRotate, starRotate, giftScale]);

  const wheelRotation = spinRotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '1080deg'],
  });

  const handleSpinWheel = () => {
    if (isSpinning) return;
    if (reducedMotion) {
      setCoins((c) => c + 100);
      setShowSpin(false);
      triggerRewardConfetti();
      return;
    }
    setIsSpinning(true);
    spinRotate.setValue(0);
    Animated.timing(spinRotate, {
      toValue: 1,
      duration: 1100,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start(() => {
      setIsSpinning(false);
      setCoins((c) => c + 100);
      setShowSpin(false);
      triggerRewardConfetti();
    });
  };

  const characterRotation = characterRotate.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: ['-4deg', '0deg', '4deg'],
  });

  const starRotation = starRotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  // ---------------- BUTTON ANIMATION ----------------

  const pressAnimation = (animationValue, callback) => {
    Animated.sequence([
      Animated.spring(animationValue, {
        toValue: 0.9,
        useNativeDriver: true,
      }),
      Animated.spring(animationValue, {
        toValue: 1,
        friction: 3,
        useNativeDriver: true,
      }),
    ]).start(callback);
  };

  const giftAnimation = useRef(new Animated.Value(1)).current;
  const spinButtonAnimation = useRef(new Animated.Value(1)).current;

  // ---------------- REWARD DATA ----------------

  const trophies = [
    {
      icon: '🏆',
      title: 'Gold Cup',
      color: '#FFD84D',
      unlocked: true,
    },
    {
      icon: '🥇',
      title: 'Champion',
      color: '#FFB74D',
      unlocked: true,
    },
    {
      icon: '🎖️',
      title: 'Hero',
      color: '#B9A4FF',
      unlocked: true,
    },
    {
      icon: '👑',
      title: 'Royal',
      color: '#FF9ACB',
      unlocked: false,
    },
    {
      icon: '💎',
      title: 'Diamond',
      color: '#7DDCFF',
      unlocked: false,
    },
    {
      icon: '🚀',
      title: 'Rocket',
      color: '#A7E87C',
      unlocked: false,
    },
  ];

  const dailyRewards = [
    { day: '1', icon: '🪙', active: true },
    { day: '2', icon: '💎', active: true },
    { day: '3', icon: '🎁', active: true },
    { day: '4', icon: '⭐', active: true },
    { day: '5', icon: '🏆', active: false },
    { day: '6', icon: '👑', active: false },
    { day: '7', icon: '🎉', active: false },
  ];

  // ---------------- UI ----------------

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="transparent"
        translucent={true}
      />
      <LinearGradient
        colors={['#ECE4FF', '#F3EEFF', '#EDE6FF']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={StyleSheet.absoluteFillObject}
        pointerEvents="none"
      />
      <View style={styles.ambientCloudTopRight} pointerEvents="none" />
      <View style={styles.ambientCloudTopLeft} pointerEvents="none" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max(bottomInset + 20, 24) }]}
      >
        {/* ================= HEADER ================= */}

        <LinearGradient
          colors={['#4A258E', '#6D3CC0', '#8B54D9']}
          style={[styles.header, { minHeight: headerMinHeight, paddingTop: headerPaddingTop, paddingBottom: headerPaddingBottom,}]}
        >
          <View style={styles.headerTop}>
            <AnimatedPressable
              style={styles.backButton}
              scaleTo={0.9}
              onPress={() => navigation?.goBack?.()}
            >
              <Ionicons
                name="chevron-back"
                size={25}
                color="#FFFFFF"
              />
            </AnimatedPressable>

            <View style={styles.titleBox}>
              <Text style={styles.title}>MY REWARDS</Text>
              <Text style={styles.subtitle}>
                Woohoo! Look what you got!
              </Text>
            </View>

            <TouchableOpacity style={styles.settingsButton}>
              <Ionicons
                name="ellipsis-horizontal"
                size={23}
                color="#FFFFFF"
              />
            </TouchableOpacity>
          </View>

          {/* CHARACTER */}

          <Animated.View
            style={[
              styles.characterContainer,
              {
                transform: [
                  { translateY: characterFloat },
                  { rotate: characterRotation },
                ],
              },
            ]}
          >
            <View style={styles.characterShadow} />

            <View style={styles.characterBody}>
              <Text style={styles.characterEmoji}>🐼</Text>
            </View>

            <View style={styles.helloBubble}>
              <Text style={styles.helloText}>HEY!</Text>
            </View>

            <Animated.View
              style={[
                styles.floatingStar,
                {
                  transform: [
                    { rotate: starRotation },
                  ],
                },
              ]}
            >
              <Text style={styles.starEmoji}>⭐</Text>
            </Animated.View>
          </Animated.View>

          <Text style={styles.characterMessage}>
            You are a REWARD ROCKSTAR! 🌟
          </Text>

          {/* CURRENCY */}

          <View style={styles.currencyContainer}>
            <View style={styles.currencyCard}>
              <View style={styles.coinCircle}>
                <Text style={styles.coinEmoji}>🪙</Text>
              </View>

              <View>
                <Text style={styles.currencyLabel}>
                  COINS
                </Text>
                <Text style={styles.currencyValue}>
                  {coins.toLocaleString()}
                </Text>
              </View>

              <TouchableOpacity
                style={styles.plusButton}
                onPress={() => setCoins(coins + 100)}
              >
                <Text style={styles.plusText}>+</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.currencyCard}>
              <View style={styles.gemCircle}>
                <Text style={styles.gemEmoji}>💎</Text>
              </View>

              <View>
                <Text style={styles.currencyLabel}>
                  GEMS
                </Text>
                <Text style={styles.currencyValue}>
                  {gems}
                </Text>
              </View>

              <TouchableOpacity
                style={styles.plusButton}
                onPress={() => setGems(gems + 5)}
              >
                <Text style={styles.plusText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>
        </LinearGradient>

        {/* ================= DAILY STREAK ================= */}

        <View style={styles.sectionTitleRow}>
          <View>
            <Text style={styles.sectionTitle}>
              Daily Streak 🔥
            </Text>

            <Text style={styles.sectionSubTitle}>
              Don't break the magic!
            </Text>
          </View>

          <View style={styles.streakBadge}>
            <Text style={styles.streakNumber}>4</Text>
            <Text style={styles.streakDays}>DAYS</Text>
          </View>
        </View>

        <FadeSlideIn offsetY={12} duration={280}>
        <View style={styles.streakCard}>
          <View style={styles.dailyRow}>
            {dailyRewards.map((reward, index) => (
              <View
                key={index}
                style={styles.dailyItem}
              >
                <View
                  style={[
                    styles.dailyCircle,
                    reward.active
                      ? styles.dailyActive
                      : styles.dailyInactive,
                  ]}
                >
                  <Text style={styles.dailyEmoji}>
                    {reward.icon}
                  </Text>

                  {reward.active && (
                    <View style={styles.checkBadge}>
                      <Ionicons
                        name="checkmark"
                        size={9}
                        color="#FFFFFF"
                      />
                    </View>
                  )}
                </View>

                <Text style={styles.dailyDay}>
                  {reward.day}
                </Text>
              </View>
            ))}
          </View>

          <View style={styles.streakBottom}>
            <Text style={styles.streakFire}>🔥</Text>

            <Text style={styles.streakText}>
              3 more days = MEGA BONUS!
            </Text>
          </View>
        </View>
        </FadeSlideIn>

        {/* ================= MYSTERY BOX ================= */}

        <View style={styles.sectionTitleRow}>
          <View>
            <Text style={styles.sectionTitle}>
              Mystery Box 🎁
            </Text>

            <Text style={styles.sectionSubTitle}>
              What's hiding inside?
            </Text>
          </View>

          <Text style={styles.luckyText}>
            LUCKY!
          </Text>
        </View>

        <Animated.View
          style={{
            transform: [{ scale: giftScale }],
          }}
        >
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => {
              pressAnimation(
                giftAnimation,
                () => setShowGift(true),
              );
            }}
          >
            <LinearGradient
              colors={[
                '#FF75B7',
                '#FF5F9E',
                '#F4438C',
              ]}
              style={styles.mysteryCard}
            >
              {/* FIXED: wrapped emojis in <Text> */}
              <View style={styles.confettiOne}>
                <Text>✨</Text>
              </View>

              <View style={styles.confettiTwo}>
                <Text>⭐</Text>
              </View>

              <View style={styles.mysteryLeft}>
                <Text style={styles.mysterySmall}>
                  TAP TO OPEN
                </Text>

                <Text style={styles.mysteryTitle}>
                  SUPER
                </Text>

                <Text style={styles.mysteryTitle}>
                  SURPRISE!
                </Text>

                <View style={styles.openButton}>
                  <Text style={styles.openButtonText}>
                    OPEN BOX
                  </Text>

                  <Ionicons
                    name="arrow-forward"
                    size={15}
                    color="#FF4F99"
                  />
                </View>
              </View>

              <Animated.View
                style={[
                  styles.bigGift,
                  {
                    transform: [
                      { scale: giftAnimation },
                    ],
                  },
                ]}
              >
                <Text style={styles.bigGiftEmoji}>
                  🎁
                </Text>
              </Animated.View>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>

        {/* ================= SPIN & WIN ================= */}

        <View style={styles.sectionTitleRow}>
          <View>
            <Text style={styles.sectionTitle}>
              Spin & Win 🎡
            </Text>

            <Text style={styles.sectionSubTitle}>
              Try your luck!
            </Text>
          </View>

          <View style={styles.ticketBadge}>
            <Text style={styles.ticketText}>
              🎟️ 3
            </Text>
          </View>
        </View>

        <Animated.View
          style={{
            transform: [
              { scale: spinButtonAnimation },
            ],
          }}
        >
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => {
              pressAnimation(
                spinButtonAnimation,
                () => setShowSpin(true),
              );
            }}
          >
            <LinearGradient
              colors={[
                '#FFB72E',
                '#FF8D35',
              ]}
              style={styles.spinCard}
            >
              <View style={styles.spinWheel}>
                <Text style={styles.spinEmoji}>
                  🎡
                </Text>
              </View>

              <View style={styles.spinInfo}>
                <Text style={styles.spinTitle}>
                  SPIN THE WHEEL!
                </Text>

                <Text style={styles.spinDescription}>
                  Win coins, gems & awesome prizes!
                </Text>

                <View style={styles.spinButton}>
                  <Text style={styles.spinButtonText}>
                    SPIN NOW
                  </Text>

                  <Ionicons
                    name="play"
                    size={13}
                    color="#FF8C25"
                  />
                </View>
              </View>

              {/* FIXED: wrapped emoji in <Text> */}
              <View style={styles.spinSparkle}>
                <Text>✨</Text>
              </View>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>

        {/* ================= TROPHIES ================= */}

        <View style={styles.sectionTitleRow}>
          <View>
            <Text style={styles.sectionTitle}>
              Trophy Shelf 🏆
            </Text>

            <Text style={styles.sectionSubTitle}>
              Collect them all!
            </Text>
          </View>

          <View style={styles.trophyCount}>
            <Text style={styles.trophyCountText}>
              3 / 6
            </Text>
          </View>
        </View>

        <View style={styles.trophyGrid}>
          {trophies.map((trophy, index) => (
            <FadeSlideIn key={index} delay={index * 45} offsetY={12}>
            <AnimatedPressable
              scaleTo={0.93}
              activeOpacity={0.85}
              style={[
                styles.trophyCard,
                {
                  backgroundColor: trophy.unlocked
                    ? trophy.color
                    : '#E9E5EE',
                },
              ]}
            >
              <View style={styles.trophyCircle}>
                <Text
                  style={[
                    styles.trophyEmoji,
                    !trophy.unlocked &&
                      styles.lockedEmoji,
                  ]}
                >
                  {trophy.unlocked
                    ? trophy.icon
                    : '🔒'}
                </Text>
              </View>

              <Text
                style={[
                  styles.trophyTitle,
                  !trophy.unlocked &&
                    styles.lockedText,
                ]}
              >
                {trophy.title}
              </Text>
            </AnimatedPressable>
            </FadeSlideIn>
          ))}
        </View>

        {/* ================= BOTTOM MESSAGE ================= */}

        <LinearGradient
          colors={[
            '#9A72E8',
            '#7350C7',
          ]}
          style={styles.bottomCard}
        >
          <Text style={styles.bottomEmoji}>
            🎉
          </Text>

          <View style={styles.bottomTextBox}>
            <Text style={styles.bottomTitle}>
              KEEP COLLECTING!
            </Text>

            <Text style={styles.bottomSubtitle}>
              More rewards are waiting for you!
            </Text>
          </View>

          <Text style={styles.bottomEmoji}>
            🎈
          </Text>
        </LinearGradient>

        <View style={{ height: 35 }} />
      </ScrollView>

      {/* ================= GIFT MODAL ================= */}

      <Modal
        visible={showGift}
        transparent
        animationType="fade"
        onRequestClose={() => setShowGift(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.giftModal}>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowGift(false)}
            >
              <Ionicons
                name="close"
                size={22}
                color="#FFFFFF"
              />
            </TouchableOpacity>

            <Text style={styles.modalStars}>
              ✨ ✨ ✨
            </Text>

            <Text style={styles.modalGift}>
              🎁
            </Text>

            <Text style={styles.modalTitle}>
              YAAAY!
            </Text>

            <Text style={styles.modalSubtitle}>
              You found a surprise!
            </Text>

            <View style={styles.prizeBox}>
              <Text style={styles.prizeEmoji}>
                🪙
              </Text>

              <Text style={styles.prizeText}>
                +250 COINS
              </Text>
            </View>

            <AnimatedPressable
              style={styles.claimButton}
              scaleTo={0.94}
              onPress={() => {
                setCoins(coins + 250);
                setShowGift(false);
                triggerRewardConfetti();
              }}
            >
              <Text style={styles.claimText}>
                CLAIM REWARD!
              </Text>
            </AnimatedPressable>
          </View>
        </View>
      </Modal>

      {/* ================= SPIN MODAL ================= */}

      <Modal
        visible={showSpin}
        transparent
        animationType="slide"
        onRequestClose={() => !isSpinning && setShowSpin(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.spinModal}>
            <AnimatedPressable
              style={styles.closeButton}
              scaleTo={0.9}
              onPress={() => !isSpinning && setShowSpin(false)}
            >
              <Ionicons
                name="close"
                size={22}
                color="#FFFFFF"
              />
            </AnimatedPressable>

            <Text style={styles.spinModalEmoji}>
              🎡
            </Text>

            <Text style={styles.modalTitle}>
              SPIN & WIN!
            </Text>

            <Text style={styles.modalSubtitle}>
              Feeling lucky today?
            </Text>

            <Animated.View
              style={[
                styles.fakeWheel,
                { transform: [{ rotate: wheelRotation }] },
              ]}
            >
              <Text style={styles.wheelText}>
                🪙
              </Text>
              <Text style={styles.wheelText}>
                💎
              </Text>
              <Text style={styles.wheelText}>
                🎁
              </Text>
              <Text style={styles.wheelText}>
                🏆
              </Text>
            </Animated.View>

            <AnimatedPressable
              style={styles.claimButton}
              scaleTo={0.94}
              disabled={isSpinning}
              onPress={handleSpinWheel}
            >
              <Text style={styles.claimText}>
                {isSpinning ? 'SPINNING...' : 'SPIN!'}
              </Text>
            </AnimatedPressable>
          </View>
        </View>
      </Modal>
      <CelebrationConfetti active={showConfetti} />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#ECE4FF',
  },

  scrollContent: {
    width: '100%',
    maxWidth: 820,
    alignSelf: 'center',
    paddingBottom: 20,
  },

  // HEADER

  header: {
    paddingHorizontal: 17,
    paddingTop: 10,
    paddingBottom: 23,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },

  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  backButton: {
    width: 43,
    height: 43,
    borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.17)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  titleBox: {
    alignItems: 'center',
    flex: 1,
  },

  title: {
    color: '#FFFFFF',
    fontSize: 21,
    fontWeight: '900',
    letterSpacing: 0.7,
  },

  subtitle: {
    color: '#E9DDFF',
    fontSize: 10,
    fontWeight: '600',
    marginTop: 2,
  },

  settingsButton: {
    width: 43,
    height: 43,
    borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.17)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // CHARACTER

  characterContainer: {
    height: 142,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 7,
  },

  characterBody: {
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: '#EBDFFF',
    elevation: 7,
    shadowColor: '#24104B',
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.2,
    shadowRadius: 7,
  },

  characterEmoji: {
    fontSize: 73,
  },

  characterShadow: {
    position: 'absolute',
    bottom: 3,
    width: 75,
    height: 14,
    borderRadius: 20,
    backgroundColor: 'rgba(34,15,68,0.22)',
  },

  helloBubble: {
    position: 'absolute',
    right: '23%',
    top: 9,
    backgroundColor: '#FF76B7',
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 15,
    transform: [{ rotate: '8deg' }],
  },

  helloText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '900',
  },

  floatingStar: {
    position: 'absolute',
    left: '25%',
    top: 20,
  },

  starEmoji: {
    fontSize: 23,
  },

  characterMessage: {
    textAlign: 'center',
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
    marginBottom: 15,
  },

  // CURRENCY

  currencyContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  currencyCard: {
    width: '48.5%',
    backgroundColor: 'rgba(255,255,255,0.17)',
    borderRadius: 17,
    padding: 9,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },

  coinCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FFD84A',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },

  gemCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#75DFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },

  coinEmoji: {
    fontSize: 21,
  },

  gemEmoji: {
    fontSize: 21,
  },

  currencyLabel: {
    color: '#DCCEFF',
    fontSize: 8,
    fontWeight: '800',
  },

  currencyValue: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '900',
  },

  plusButton: {
    marginLeft: 'auto',
    width: 25,
    height: 25,
    borderRadius: 9,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  plusText: {
    color: '#6840B4',
    fontSize: 17,
    fontWeight: '900',
  },

  // SECTION

  sectionTitleRow: {
    marginHorizontal: 17,
    marginTop: 22,
    marginBottom: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  sectionTitle: {
    color: '#39284D',
    fontSize: 19,
    fontWeight: '900',
  },

  sectionSubTitle: {
    color: '#94879E',
    fontSize: 10,
    fontWeight: '600',
    marginTop: 2,
  },

  streakBadge: {
    backgroundColor: '#FFF0DA',
    borderRadius: 13,
    paddingHorizontal: 10,
    paddingVertical: 6,
    alignItems: 'center',
  },

  streakNumber: {
    color: '#FF8C25',
    fontSize: 16,
    fontWeight: '900',
  },

  streakDays: {
    color: '#B77B43',
    fontSize: 7,
    fontWeight: '900',
  },

  // STREAK

  streakCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 17,
    borderRadius: 21,
    padding: 14,
    elevation: 4,
    shadowColor: '#7651A8',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 7,
  },

  dailyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  dailyItem: {
    alignItems: 'center',
  },

  dailyCircle: {
    width: 37,
    height: 37,
    borderRadius: 18.5,
    alignItems: 'center',
    justifyContent: 'center',
  },

  dailyActive: {
    backgroundColor: '#8C62D6',
  },

  dailyInactive: {
    backgroundColor: '#ECE8F0',
  },

  dailyEmoji: {
    fontSize: 18,
  },

  checkBadge: {
    position: 'absolute',
    right: -2,
    top: -3,
    width: 13,
    height: 13,
    borderRadius: 7,
    backgroundColor: '#45C985',
    alignItems: 'center',
    justifyContent: 'center',
  },

  dailyDay: {
    marginTop: 5,
    color: '#8D8397',
    fontSize: 9,
    fontWeight: '800',
  },

  streakBottom: {
    marginTop: 13,
    paddingTop: 11,
    borderTopWidth: 1,
    borderTopColor: '#F0ECF4',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },

  streakFire: {
    fontSize: 17,
  },

  streakText: {
    color: '#76677F',
    fontSize: 10,
    fontWeight: '800',
    marginLeft: 6,
  },

  // MYSTERY BOX

  luckyText: {
    color: '#F05B9B',
    fontSize: 9,
    fontWeight: '900',
    backgroundColor: '#FFE6F1',
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 9,
  },

  mysteryCard: {
    marginHorizontal: 17,
    height: 145,
    borderRadius: 24,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
    elevation: 5,
  },

  mysteryLeft: {
    flex: 1,
  },

  mysterySmall: {
    color: '#FFE4F0',
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1,
  },

  mysteryTitle: {
    color: '#FFFFFF',
    fontSize: 23,
    lineHeight: 25,
    fontWeight: '900',
  },

  openButton: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 7,
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 9,
  },

  openButtonText: {
    color: '#F05498',
    fontSize: 9,
    fontWeight: '900',
    marginRight: 4,
  },

  bigGift: {
    width: 105,
    height: 105,
    borderRadius: 32,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  bigGiftEmoji: {
    fontSize: 68,
  },

  confettiOne: {
    position: 'absolute',
    top: 10,
    left: 20,
    fontSize: 21,
  },

  confettiTwo: {
    position: 'absolute',
    bottom: 12,
    right: 20,
    fontSize: 18,
  },

  // SPIN

  ticketBadge: {
    backgroundColor: '#FFF0D7',
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 10,
  },

  ticketText: {
    color: '#D88320',
    fontSize: 10,
    fontWeight: '900',
  },

  spinCard: {
    marginHorizontal: 17,
    minHeight: 125,
    borderRadius: 23,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 5,
  },

  spinWheel: {
    width: 85,
    height: 85,
    borderRadius: 43,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: '#FFE2A1',
  },

  spinEmoji: {
    fontSize: 55,
  },

  spinInfo: {
    flex: 1,
    marginLeft: 13,
  },

  spinTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '900',
  },

  spinDescription: {
    color: '#FFF2D5',
    fontSize: 9,
    lineHeight: 13,
    marginTop: 3,
  },

  spinButton: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF',
    borderRadius: 11,
    paddingHorizontal: 10,
    paddingVertical: 7,
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },

  spinButtonText: {
    color: '#EF8526',
    fontSize: 9,
    fontWeight: '900',
    marginRight: 4,
  },

  spinSparkle: {
    position: 'absolute',
    top: 10,
    right: 13,
    fontSize: 20,
  },

  // TROPHIES

  trophyCount: {
    backgroundColor: '#EDE4FF',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },

  trophyCountText: {
    color: '#7550B8',
    fontSize: 9,
    fontWeight: '900',
  },

  trophyGrid: {
    marginHorizontal: 17,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },

  trophyCard: {
    width: '31.5%',
    height: 105,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },

  trophyCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.7)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  trophyEmoji: {
    fontSize: 29,
  },

  lockedEmoji: {
    fontSize: 22,
    opacity: 0.55,
  },

  trophyTitle: {
    color: '#493852',
    fontSize: 9,
    fontWeight: '900',
    marginTop: 7,
  },

  lockedText: {
    color: '#98909D',
  },

  // BOTTOM

  bottomCard: {
    marginHorizontal: 17,
    marginTop: 5,
    borderRadius: 21,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  bottomEmoji: {
    fontSize: 30,
  },

  bottomTextBox: {
    flex: 1,
    alignItems: 'center',
  },

  bottomTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
  },

  bottomSubtitle: {
    color: '#E9DEFF',
    fontSize: 9,
    fontWeight: '600',
    marginTop: 3,
  },

  // MODALS

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(32,15,57,0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 25,
  },

  giftModal: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 30,
    alignItems: 'center',
    padding: 25,
    overflow: 'hidden',
  },

  spinModal: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 30,
    alignItems: 'center',
    padding: 25,
  },

  closeButton: {
    position: 'absolute',
    right: 14,
    top: 14,
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: '#7650B9',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 5,
  },

  modalStars: {
    fontSize: 20,
    marginTop: 5,
  },

  modalGift: {
    fontSize: 85,
    marginTop: 5,
  },

  modalTitle: {
    color: '#55318B',
    fontSize: 27,
    fontWeight: '900',
    marginTop: 5,
  },

  modalSubtitle: {
    color: '#8D8198',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },

  prizeBox: {
    backgroundColor: '#FFF3D4',
    borderRadius: 18,
    paddingHorizontal: 30,
    paddingVertical: 12,
    marginTop: 17,
    flexDirection: 'row',
    alignItems: 'center',
  },

  prizeEmoji: {
    fontSize: 29,
  },

  prizeText: {
    color: '#D38A18',
    fontSize: 15,
    fontWeight: '900',
    marginLeft: 8,
  },

  claimButton: {
    marginTop: 17,
    width: '80%',
    backgroundColor: '#7B51C5',
    borderRadius: 16,
    paddingVertical: 13,
    alignItems: 'center',
    elevation: 4,
  },

  claimText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900',
  },

  spinModalEmoji: {
    fontSize: 75,
    marginTop: 5,
  },

  fakeWheel: {
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: '#FFF0C9',
    marginTop: 17,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 10,
    borderColor: '#FFB633',
  },

  
  wheelText: {
    fontSize: 26,
    position: 'absolute',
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

export default RewardsScreen;