import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  StatusBar,
  Modal,
  PanResponder,
  Animated,
  Easing,
  ScrollView,
  Image,
  TextInput,
  FlatList,
  BackHandler,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import Svg, { Defs, LinearGradient as SvgLinearGradient, Stop, Path, Ellipse } from 'react-native-svg';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';
import { useFocusEffect } from '@react-navigation/native';
import { useScreenInsets } from '../../hooks/useScreenInsets';
import ModernNurseryHeader from '../../components/ModernNurseryHeader';
import MascotFooterBanner from '../../components/MascotFooterBanner';

const LOGO_IMAGE = require('../../assets/images/kahaniland.png');
const HUB_CONTENT_MAX_WIDTH = 920;
const HUB_HORIZONTAL_PADDING = 14;
const HUB_CARD_GAP = 10;
// Sound completely disabled per user instruction ("sound nhi add karna")
const SoundHelper = {
  speak: () => {},
  speakLetter: () => {},
  speakSentence: () => {},
  stop: () => {},
  stopSpeaking: () => {},
  playPop: () => {},
  playSuccess: () => {},
  playError: () => {},
  playCheer: () => {},
};
import safeStorage from '../../utils/storage';
import sessionService from '../../services/sessionService';
import { resolveImageUrl } from '../../config/env';
import { playBalloonPop } from '../../utils/SoundHelper';

// Consolidated Class Games (Nursery, LKG, UKG) - reused directly without duplication
import AlphabetMatchGame from '../nursery/games/games/AlphabetMatchGame';
import NumberGame from '../nursery/games/games/NumberGame';
import ColorGame from '../nursery/games/games/ColorGame';
import AnimalQuizGame from '../nursery/games/games/AnimalQuizGame';
import FruitGame from '../nursery/games/games/FruitGame';
import ShapeGame from '../nursery/games/games/ShapeGame';
import NurseryBalloonPopGame from '../nursery/games/games/BalloonPopGame';
import NurseryMemoryMatchGame from '../nursery/games/games/MemoryMatchGame';
import AnimalSoundsGame from '../nursery/games/games/AnimalSoundsGame';
import StarCatchGame from '../nursery/games/games/StarCatchGame';
import LkgGamesScreen from '../lkg/games/LkgGamesScreen';
import MathQuestGame from '../ukg/games/games/MathQuestGame';
import SpellingMasterGame from '../ukg/games/games/SpellingMasterGame';
import WordMatchQuestGame from '../ukg/games/games/WordMatchQuestGame';

const { width, height } = Dimensions.get('window');

const BOARD_WIDTH = Math.min(136, Math.max(118, Math.round(width * 0.35)));
const BOARD_HEIGHT = Math.round(BOARD_WIDTH * 0.5);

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

const triggerHaptic = (type = 'impactLight') => {
  try {
    ReactNativeHapticFeedback.trigger(type, {
      enableVibrateFallback: true,
      ignoreAndroidSystemSettings: false,
    });
  } catch (_) {}
};

const MAX_GAME_LEVEL = 50;

const pickDistinctItems = (items, correctItem, count = 4) => {
  const pool = items.filter((item) => item !== correctItem);
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = pool[i];
    pool[i] = pool[j];
    pool[j] = tmp;
  }
  const chosen = [correctItem, ...pool.slice(0, Math.max(0, count - 1))];
  for (let i = chosen.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = chosen[i];
    chosen[i] = chosen[j];
    chosen[j] = tmp;
  }
  return chosen;
};

const CARD_GAP = 10;
const CARD_WIDTH = Math.floor((width - 32 - CARD_GAP) / 2);
const CARD_HEIGHT = Math.min(276, Math.max(248, Math.round(CARD_WIDTH * 1.44)));

// ==========================================
// SHARED IN-GAME HEADER & COMPLETION OVERLAY (Home-Styled, Responsive 50-Level)
// ==========================================
const GameInPlayHeader = ({
  onBack,
  level = 1,
  score,
  scoreLabel,
  lives,
  subtitle,
  rightExtra,
  accentColor = '#7C3AED',
}) => {
  const { top } = useScreenInsets();
  const topPad = Math.max(top + 6, 12);

  return (
    <View
      style={{
        paddingTop: topPad,
        paddingBottom: 10,
        paddingHorizontal: 14,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 8,
        backgroundColor: 'rgba(255,255,255,0.88)',
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(139, 92, 246, 0.14)',
      }}
    >
      <TouchableOpacity
        onPress={onBack}
        activeOpacity={0.8}
        accessibilityLabel="Back to Games"
        style={{
          width: 40,
          height: 40,
          borderRadius: 20,
          backgroundColor: '#FFFFFF',
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: 1.5,
          borderColor: 'rgba(124, 58, 237, 0.16)',
          shadowColor: '#6D28D9',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.12,
          shadowRadius: 4,
          elevation: 3,
        }}
      >
        <Icon name="arrow-left" size={22} color="#6D28D9" />
      </TouchableOpacity>

      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', minWidth: 0 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center', gap: 5 }}>
          <View
            style={{
              backgroundColor: accentColor,
              paddingHorizontal: 12,
              paddingVertical: 4,
              borderRadius: 12,
            }}
          >
            <Text style={{ fontSize: 12, fontWeight: '900', color: '#FFFFFF' }} numberOfLines={1}>
              Lv. {level}/{MAX_GAME_LEVEL}
            </Text>
          </View>
        </View>
        {subtitle ? (
          <Text
            style={{
              fontSize: 11,
              fontWeight: '700',
              color: '#5B4B8A',
              marginTop: 2,
              textAlign: 'center',
            }}
            numberOfLines={1}
          >
            {subtitle}
          </Text>
        ) : null}
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 0 }}>
        {typeof lives === 'number' ? (
          <View
            style={{
              backgroundColor: '#FFF1F2',
              paddingHorizontal: 8,
              paddingVertical: 5,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: '#FECDD3',
            }}
          >
            <Text style={{ fontSize: 12, fontWeight: '800', color: '#E11D48' }}>
              ❤️ {Math.max(0, lives)}
            </Text>
          </View>
        ) : null}
        {rightExtra}
        <View
          style={{
            backgroundColor: '#FEF3C7',
            paddingHorizontal: 10,
            paddingVertical: 5,
            borderRadius: 14,
            borderWidth: 1,
            borderColor: '#FDE68A',
          }}
        >
          <Text style={{ fontSize: 13, fontWeight: '900', color: '#B45309' }} numberOfLines={1}>
            ⭐ {scoreLabel !== undefined ? scoreLabel : score}
          </Text>
        </View>
      </View>
    </View>
  );
};

const GameEndOverlay = ({
  visible,
  won = true,
  level = 1,
  score = 0,
  statsText,
  emoji,
  title,
  subtitle,
  stars = 3,
  onNextLevel,
  onJumpToLevel,
  onReplay,
  onExit,
  accentColors = ['#8B5CF6', '#6D28D9'],
}) => {
  const { width: winWidth, height: winHeight } = useWindowDimensions();
  const {
    top: topInset = 0,
    bottom: bottomInset = 0,
    left: leftInset = 0,
    right: rightInset = 0,
  } = useScreenInsets() || {};
  if (!visible) return null;

  const canGoNext = won && level < MAX_GAME_LEVEL && typeof onNextLevel === 'function';
  const isCompact = winHeight < 660 || winWidth < 360;
  const safeWidth = Math.max(260, winWidth - leftInset - rightInset - 32);
  const cardWidth = Math.min(440, safeWidth);
  const maxCardHeight = Math.max(300, winHeight - topInset - bottomInset - 28);
  const resolvedEmoji = emoji || (won ? (level >= MAX_GAME_LEVEL ? '👑' : '🎉') : '💪');
  const resolvedTitle = title || (won ? (level >= MAX_GAME_LEVEL ? `All ${MAX_GAME_LEVEL} Levels Mastered!` : `Level ${level} Clear!`) : 'Good Effort!');
  const starCount = won ? Math.max(1, Math.min(3, stars)) : 0;

  return (
    <View
      style={{
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(30, 18, 66, 0.72)',
        justifyContent: 'center',
        alignItems: 'center',
        paddingTop: Math.max(14, topInset + 8),
        paddingBottom: Math.max(14, bottomInset + 8),
        paddingLeft: Math.max(16, leftInset + 12),
        paddingRight: Math.max(16, rightInset + 12),
        zIndex: 100,
      }}
    >
      <View
        style={{
          width: cardWidth,
          maxHeight: maxCardHeight,
          flexShrink: 1,
          flexDirection: 'column',
          backgroundColor: '#FFFFFF',
          borderRadius: 28,
          borderWidth: 2,
          borderColor: '#DDD6FE',
          overflow: 'hidden',
          shadowColor: '#4C1D95',
          shadowOffset: { width: 0, height: 10 },
          shadowOpacity: 0.25,
          shadowRadius: 20,
          elevation: 16,
        }}
      >
        {/* 1. Fixed Header / Title */}
        <LinearGradient
          colors={['#A46EFF', '#7C3AED']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            flexShrink: 0,
            paddingVertical: isCompact ? 12 : 16,
            paddingHorizontal: 52,
            alignItems: 'center',
            position: 'relative',
          }}
        >
          <TouchableOpacity
            onPress={onExit}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityRole="button"
            accessibilityLabel="Close"
            style={{
              position: 'absolute',
              top: 12,
              right: 12,
              zIndex: 20,
              elevation: 8,
            }}
          >
            <LinearGradient
              colors={['#F43F5E', '#E11D48']}
              style={{
                width: 32,
                height: 32,
                borderRadius: 16,
                justifyContent: 'center',
                alignItems: 'center',
                borderWidth: 1.5,
                borderColor: '#FFFFFF',
              }}
            >
              <Icon name="close" size={18} color="#FFFFFF" />
            </LinearGradient>
          </TouchableOpacity>
          <Text style={{ fontSize: isCompact ? 34 : 42, lineHeight: isCompact ? 40 : 48, marginBottom: 4 }}>
            {resolvedEmoji}
          </Text>
          <Text
            style={{
              fontSize: isCompact ? 18 : 21,
              lineHeight: isCompact ? 24 : 27,
              fontWeight: '900',
              color: '#FFFFFF',
              textAlign: 'center',
              flexShrink: 1,
            }}
          >
            {resolvedTitle}
          </Text>
          <View
            style={{
              marginTop: 6,
              backgroundColor: 'rgba(255,255,255,0.2)',
              paddingHorizontal: 12,
              paddingVertical: 4,
              borderRadius: 12,
            }}
          >
            <Text style={{ fontSize: 12, lineHeight: 16, fontWeight: '800', color: '#FFFFFF' }}>
              ⭐ Lv. {level}/{MAX_GAME_LEVEL}
            </Text>
          </View>
        </LinearGradient>

        {/* 2. Flexible Scrollable Content Area (Stats, Subtitle, Interactive Level Grid) */}
        <ScrollView
          style={{ flexGrow: 0, flexShrink: 1, width: '100%' }}
          contentContainerStyle={{
            paddingHorizontal: 18,
            paddingTop: isCompact ? 12 : 16,
            paddingBottom: 14,
            alignItems: 'center',
          }}
          showsVerticalScrollIndicator={true}
          nestedScrollEnabled={true}
        >
          {won ? (
            <View style={{ flexDirection: 'row', gap: 6, marginBottom: 8 }}>
              {[1, 2, 3].map((s) => (
                <Text key={s} style={{ fontSize: isCompact ? 22 : 26, lineHeight: isCompact ? 28 : 32, opacity: s <= starCount ? 1 : 0.25 }}>
                  ⭐
                </Text>
              ))}
            </View>
          ) : null}

          <View
            style={{
              backgroundColor: '#F5F3FF',
              borderRadius: 16,
              paddingVertical: 10,
              paddingHorizontal: 14,
              width: '100%',
              alignItems: 'center',
              marginBottom: 10,
              borderWidth: 1,
              borderColor: '#E9D5FF',
            }}
          >
            <Text style={{ fontSize: 18, lineHeight: 24, fontWeight: '900', color: '#5B21B6', textAlign: 'center' }}>
              Score: {score}
            </Text>
            {statsText ? (
              <Text
                style={{
                  fontSize: 13,
                  lineHeight: 19,
                  fontWeight: '700',
                  color: '#6D28D9',
                  marginTop: 4,
                  textAlign: 'center',
                  width: '100%',
                }}
              >
                {statsText}
              </Text>
            ) : null}
          </View>

          {subtitle ? (
            <Text
              style={{
                fontSize: 13.5,
                lineHeight: 20,
                fontWeight: '600',
                color: '#5B4B8A',
                textAlign: 'center',
                marginBottom: 12,
                width: '100%',
              }}
            >
              {subtitle}
            </Text>
          ) : null}

          {typeof onJumpToLevel === 'function' ? (
            <View style={{ width: '100%', marginBottom: 4 }}>
              <Text style={{ fontSize: 12, lineHeight: 16, fontWeight: '800', color: '#5B21B6', marginBottom: 8, textAlign: 'center' }}>
                ⭐ All Levels (1–{MAX_GAME_LEVEL})
              </Text>
              <ScrollView
                style={{ width: '100%', maxHeight: isCompact ? 116 : 156 }}
                nestedScrollEnabled={true}
                showsVerticalScrollIndicator={true}
                contentContainerStyle={{
                  flexDirection: 'row',
                  flexWrap: 'wrap',
                  justifyContent: 'center',
                  gap: 8,
                  paddingVertical: 4,
                  paddingBottom: 8,
                }}
              >
                {Array.from({ length: MAX_GAME_LEVEL }, (_, idx) => idx + 1).map((lv) => {
                  const active = lv === level;
                  const isCleared = won ? lv <= level : lv < level;
                  return (
                    <TouchableOpacity
                      key={lv}
                      activeOpacity={0.75}
                      onPress={() => onJumpToLevel(lv)}
                      style={{
                        width: 56,
                        height: 56,
                        borderRadius: 16,
                        overflow: 'hidden',
                        borderWidth: active ? 2 : 0,
                        borderColor: '#FACC15',
                        shadowColor: '#6D28D9',
                        shadowOffset: { width: 0, height: 2 },
                        shadowOpacity: 0.16,
                        shadowRadius: 4,
                        elevation: 3,
                      }}
                    >
                      <LinearGradient
                        colors={isCleared ? ['#10B981', '#059669'] : ['#8B5CF6', '#6D28D9']}
                        style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 4 }}
                      >
                        <Text style={{ color: '#FFFFFF', fontSize: 16, lineHeight: 20, fontWeight: '900' }}>{lv}</Text>
                        <Text style={{ color: 'rgba(255,255,255,0.95)', fontSize: 9.5, lineHeight: 12, fontWeight: '700' }}>
                          {isCleared ? '⭐ Won' : 'Play'}
                        </Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          ) : null}
        </ScrollView>

        {/* 3. Fixed Bottom Action Area (Next Button Always Visible & Fixed) */}
        <View
          style={{
            flexShrink: 0,
            width: '100%',
            backgroundColor: '#FFFFFF',
            borderTopWidth: 1,
            borderTopColor: '#EDE9FE',
            paddingHorizontal: 18,
            paddingTop: 12,
            paddingBottom: Math.max(14, Math.min(bottomInset, 12) + 12),
          }}
        >
          {canGoNext ? (
            <TouchableOpacity
              onPress={onNextLevel}
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel={`Next Level (Lv. ${level + 1})`}
              style={{ width: '100%', borderRadius: 18, overflow: 'hidden', marginBottom: 10 }}
            >
              <LinearGradient
                colors={accentColors}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={{
                  minHeight: 48,
                  paddingVertical: 12,
                  paddingHorizontal: 16,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text
                  style={{
                    fontSize: 15,
                    lineHeight: 20,
                    fontWeight: '900',
                    color: '#FFFFFF',
                    textAlign: 'center',
                  }}
                >
                  Next Level (Lv. {level + 1}) ➔
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          ) : null}

          <View style={{ flexDirection: 'row', gap: 10, width: '100%' }}>
            <TouchableOpacity
              onPress={onReplay}
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel="Replay"
              style={{
                flex: 1,
                minHeight: 44,
                backgroundColor: '#EDE9FE',
                paddingVertical: 11,
                paddingHorizontal: 10,
                borderRadius: 16,
                alignItems: 'center',
                justifyContent: 'center',
                borderWidth: 1,
                borderColor: '#C4B5FD',
              }}
            >
              <Text style={{ fontSize: 14, lineHeight: 18, fontWeight: '800', color: '#5B21B6', textAlign: 'center' }}>
                Replay ↺
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onExit}
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel="All Games"
              style={{
                flex: 1,
                minHeight: 44,
                backgroundColor: '#F3F4F6',
                paddingVertical: 11,
                paddingHorizontal: 10,
                borderRadius: 16,
                alignItems: 'center',
                justifyContent: 'center',
                borderWidth: 1,
                borderColor: '#E5E7EB',
              }}
            >
              <Text style={{ fontSize: 14, lineHeight: 18, fontWeight: '800', color: '#374151', textAlign: 'center' }}>
                All Games
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
};

// ==========================================
// TACTILE GAME POINT FLOATER (Smooth & Unique)
// ==========================================
const GameFloater = ({ floaters }) => {
  if (!floaters || floaters.length === 0) return null;
  return (
    <View style={[StyleSheet.absoluteFill, { zIndex: 200, elevation: 20 }]} pointerEvents="none">
      {floaters.map((f) => (
        <View
          key={f.id}
          style={[
            styles.gameFloaterBadge,
            {
              left: f.x !== undefined ? f.x : (width / 2 - 50),
              top: f.y !== undefined ? f.y : 130,
            },
          ]}
        >
          <Text style={styles.gameFloaterText} numberOfLines={1}>{f.text}</Text>
        </View>
      ))}
    </View>
  );
};


// ==========================================
// 1. FRUIT CATCH GAME (Ages 1–12, 50 Levels)
// ==========================================
const REALISTIC_FRUITS = [
  { key: 'apple', image: require('../../assets/Games/fruits/apple.png') },
  { key: 'mango', image: require('../../assets/Games/fruits/mango.png') },
  { key: 'banana', image: require('../../assets/Games/fruits/banana.png') },
  { key: 'orange', image: require('../../assets/Games/fruits/orange.png') },
  { key: 'grapes', image: require('../../assets/Games/fruits/grapes.png') },
  { key: 'watermelon', image: require('../../assets/Games/fruits/watermelon.png') },
  { key: 'strawberry', image: require('../../assets/Games/fruits/strawberry.png') },
  { key: 'pineapple', image: require('../../assets/Games/fruits/pineapple.png') },
  { key: 'kiwi', image: require('../../assets/Games/fruits/kiwi.png') },
  { key: 'pear', image: require('../../assets/Games/fruits/pear.png') },
];

const CaughtBasketFruit = React.memo(({ item }) => (
  <Animated.View
    style={{
      position: 'absolute',
      left: item.slotX,
      top: item.slotY,
      width: item.fruitSize,
      height: item.fruitSize,
      zIndex: item.zIndex,
      justifyContent: 'center',
      alignItems: 'center',
      opacity: item.opacityAnim,
      transform: [
        { translateY: item.dropAnim },
        { scale: item.scaleAnim },
        { rotate: item.rotation },
      ],
    }}
    pointerEvents="none"
  >
    {item.image ? (
      <Image
        source={item.image}
        style={{ width: item.fruitSize, height: item.fruitSize }}
        resizeMode="contain"
      />
    ) : (
      <Text style={{ fontSize: Math.round(item.fruitSize * 0.78) }}>{item.emoji}</Text>
    )}
  </Animated.View>
));

const WovenBasketSvg = React.memo(({ width: bw, height: bh, layer }) => {
  if (layer === 'back') {
    return (
      <Svg width={bw} height={bh} viewBox="0 0 120 84" style={{ position: 'absolute', top: 0, left: 0, zIndex: 1 }}>
        <Defs>
          <SvgLinearGradient id="basketInterior" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#5E3416" />
            <Stop offset="1" stopColor="#3B1E0B" />
          </SvgLinearGradient>
          <SvgLinearGradient id="backRimGrad" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor="#8C5225" />
            <Stop offset="0.5" stopColor="#C98A4B" />
            <Stop offset="1" stopColor="#8C5225" />
          </SvgLinearGradient>
        </Defs>
        {/* Back rim */}
        <Ellipse cx="60" cy="34" rx="54" ry="13" fill="url(#backRimGrad)" stroke="#5E3416" strokeWidth="2" />
        {/* Dark interior cavity */}
        <Ellipse cx="60" cy="36" rx="48" ry="9.5" fill="url(#basketInterior)" />
      </Svg>
    );
  }

  return (
    <Svg width={bw} height={bh} viewBox="0 0 120 84" style={{ position: 'absolute', top: 0, left: 0, zIndex: 20 }}>
      <Defs>
        <SvgLinearGradient id="basketBody" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#E0A15E" />
          <Stop offset="0.45" stopColor="#C47D3B" />
          <Stop offset="1" stopColor="#8A4F1E" />
        </SvgLinearGradient>
        <SvgLinearGradient id="frontRim" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#ECC082" />
          <Stop offset="0.55" stopColor="#C98341" />
          <Stop offset="1" stopColor="#8F5422" />
        </SvgLinearGradient>
      </Defs>
      {/* Subtle ground shadow */}
      <Ellipse cx="60" cy="79" rx="42" ry="4.5" fill="rgba(45, 20, 5, 0.22)" />
      {/* Front woven body */}
      <Path
        d="M 10 38 Q 16 74 36 77 L 84 77 Q 104 74 110 38 Q 60 49 10 38 Z"
        fill="url(#basketBody)"
        stroke="#6B3B16"
        strokeWidth="2"
      />
      {/* Wicker horizontal weave lines */}
      <Path d="M 14 50 Q 60 60 106 50" stroke="#7A441B" strokeWidth="2" fill="none" opacity="0.65" />
      <Path d="M 18 61 Q 60 70 102 61" stroke="#6B3B16" strokeWidth="2" fill="none" opacity="0.65" />
      <Path d="M 26 70 Q 60 77 94 70" stroke="#5A3010" strokeWidth="1.8" fill="none" opacity="0.6" />
      {/* Wicker vertical ribs */}
      <Path d="M 28 42 Q 30 59 35 75" stroke="#7A441B" strokeWidth="2" fill="none" opacity="0.55" />
      <Path d="M 44 45 Q 45 61 48 76" stroke="#7A441B" strokeWidth="2" fill="none" opacity="0.55" />
      <Path d="M 60 46 L 60 77" stroke="#7A441B" strokeWidth="2" fill="none" opacity="0.55" />
      <Path d="M 76 45 Q 75 61 72 76" stroke="#7A441B" strokeWidth="2" fill="none" opacity="0.55" />
      <Path d="M 92 42 Q 90 59 85 75" stroke="#7A441B" strokeWidth="2" fill="none" opacity="0.55" />
      {/* Front curved rim lip */}
      <Path
        d="M 6 35 Q 60 49 114 35 Q 116 42 110 44 Q 60 56 10 44 Q 4 42 6 35 Z"
        fill="url(#frontRim)"
        stroke="#6B3B16"
        strokeWidth="1.8"
      />
      {/* Rim highlight */}
      <Path d="M 14 37 Q 60 48 106 37" stroke="#F8D9A8" strokeWidth="1.5" fill="none" opacity="0.7" />
    </Svg>
  );
});

const FruitCatchGame = ({ onClose, onGameComplete, initialLevel = 1 }) => {
  const { width: winWidth, height: winHeight } = useWindowDimensions();
  const { bottom: bottomInset } = useScreenInsets();
  const [level, setLevel] = useState(initialLevel);
  const [score, setScore] = useState(0);
  const [gameCompleted, setGameCompleted] = useState(false);
  const [fruits, setFruits] = useState([]);
  const [caughtBasketFruits, setCaughtBasketFruits] = useState([]);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const initialLives = initialLevel <= 10 ? 5 : initialLevel <= 22 ? 4 : 3;
  const [lives, setLives] = useState(initialLives);

  const getTargetForLevel = (lvl) => Math.min(32, 8 + Math.floor((lvl - 1) * 0.5));
  const TARGET_SCORE = getTargetForLevel(level);
  const BASKET_WIDTH = Math.min(122, Math.max(92, Math.round(winWidth * 0.27)));
  const BASKET_HEIGHT = Math.round(BASKET_WIDTH * 0.72);
  const BASKET_BOTTOM_OFFSET = Math.max(84, bottomInset + 64);
  const FRUIT_SIZE = Math.min(58, Math.max(46, Math.round(winWidth * 0.13)));

  const initialAreaH = Math.max(300, winHeight - 190);
  const defaultBasketY = Math.max(20, initialAreaH - BASKET_BOTTOM_OFFSET - BASKET_HEIGHT);
  const gameAreaSizeRef = useRef({ width: winWidth, height: initialAreaH });
  const basketX = useRef(new Animated.Value((winWidth - BASKET_WIDTH) / 2)).current;
  const basketY = useRef(new Animated.Value(defaultBasketY)).current;
  const basketTilt = useRef(new Animated.Value(0)).current;
  const basketBounce = useRef(new Animated.Value(1)).current;
  const [floaters, setFloaters] = useState([]);
  const dropInterval = useRef(null);
  const animationFrameRef = useRef(null);
  const basketRef = useRef({ x: (winWidth - BASKET_WIDTH) / 2, y: defaultBasketY, initialized: false });
  const isGameActive = useRef(true);

  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const maxComboRef = useRef(0);
  const livesRef = useRef(initialLives);
  const fruitIdCounterRef = useRef(0);
  const caughtCountRef = useRef(0);
  const gameCompletedRef = useRef(false);
  const fruitsRef = useRef([]);
  const levelRef = useRef(initialLevel);
  const basketWidthRef = useRef(BASKET_WIDTH);
  const basketHeightRef = useRef(BASKET_HEIGHT);
  const fruitSizeRef = useRef(FRUIT_SIZE);
  basketWidthRef.current = BASKET_WIDTH;
  basketHeightRef.current = BASKET_HEIGHT;
  fruitSizeRef.current = FRUIT_SIZE;

  const VEGGIE_ITEMS = ['🥕', '🥦', '🥑', '🌽', '🍅'];
  const BONUS_STARS = ['🌟'];
  const JUNK_HAZARDS = ['💣', '🍩', '🍟', '🥤'];

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => isGameActive.current && !gameCompletedRef.current,
      onMoveShouldSetPanResponder: () => isGameActive.current && !gameCompletedRef.current,
      onPanResponderGrant: (evt) => {
        if (!isGameActive.current || gameCompletedRef.current) return;
        const areaW = gameAreaSizeRef.current.width || winWidth;
        const areaH = gameAreaSizeRef.current.height || Math.max(300, winHeight - 190);
        const bw = basketWidthRef.current;
        const bh = basketHeightRef.current;
        const touchX = evt.nativeEvent.locationX;
        const touchY = evt.nativeEvent.locationY;
        const newX = Math.max(0, Math.min(areaW - bw, touchX - bw / 2));
        const newY = Math.max(10, Math.min(areaH - bh - 16, touchY - bh / 2));
        basketX.setValue(newX);
        basketY.setValue(newY);
        basketRef.current.x = newX;
        basketRef.current.y = newY;
        basketRef.current.initialized = true;
      },
      onPanResponderMove: (evt, gestureState) => {
        if (!isGameActive.current || gameCompletedRef.current) return;
        const areaW = gameAreaSizeRef.current.width || winWidth;
        const areaH = gameAreaSizeRef.current.height || Math.max(300, winHeight - 190);
        const bw = basketWidthRef.current;
        const bh = basketHeightRef.current;
        const touchX = evt.nativeEvent.locationX;
        const touchY = evt.nativeEvent.locationY;
        const newX = Math.max(0, Math.min(areaW - bw, touchX - bw / 2));
        const newY = Math.max(10, Math.min(areaH - bh - 16, touchY - bh / 2));
        basketX.setValue(newX);
        basketY.setValue(newY);
        basketRef.current.x = newX;
        basketRef.current.y = newY;
        basketRef.current.initialized = true;
        const tiltVal = Math.max(-1, Math.min(1, (gestureState.vx || 0) * 1.4));
        basketTilt.setValue(tiltVal);
      },
      onPanResponderRelease: () => {
        Animated.spring(basketTilt, { toValue: 0, friction: 5, useNativeDriver: true }).start();
      },
    })
  ).current;

  const endGame = (won) => {
    if (gameCompletedRef.current) return;
    gameCompletedRef.current = true;
    isGameActive.current = false;
    setGameCompleted(true);
    if (dropInterval.current) clearInterval(dropInterval.current);
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    if (won) {
      triggerHaptic('notificationSuccess');
      SoundHelper.speak(`Awesome! Level ${levelRef.current} complete!`);
      if (onGameComplete) onGameComplete('Fruit Catch', true, levelRef.current);
    } else {
      triggerHaptic('notificationError');
      SoundHelper.speak('Good try! Let us play again!');
      if (onGameComplete) onGameComplete('Fruit Catch', false, levelRef.current);
    }
  };

  const dropFruit = () => {
    if (!isGameActive.current || gameCompletedRef.current) return;

    const areaH = gameAreaSizeRef.current.height || Math.max(300, winHeight - 190);
    const areaW = gameAreaSizeRef.current.width || winWidth;
    const fSize = fruitSizeRef.current;
    const curLvl = levelRef.current;

    let useRealisticFruit = true;
    let itemPool = REALISTIC_FRUITS;
    let isHazard = false;
    let isBonus = false;
    const roll = Math.random();

    if (curLvl >= 23 && roll < 0.24) {
      itemPool = JUNK_HAZARDS;
      isHazard = true;
      useRealisticFruit = false;
    } else if (curLvl >= 11 && curLvl < 23 && roll < 0.14) {
      itemPool = JUNK_HAZARDS.slice(1);
      isHazard = true;
      useRealisticFruit = false;
    } else if (curLvl >= 11 && roll > 0.9) {
      itemPool = BONUS_STARS;
      isBonus = true;
      useRealisticFruit = false;
    } else if (curLvl >= 11 && roll > 0.65) {
      if (Math.random() < 0.35) {
        itemPool = VEGGIE_ITEMS;
        useRealisticFruit = false;
      }
    }

    const picked = itemPool[Math.floor(Math.random() * itemPool.length)];
    const fruitImage = useRealisticFruit ? picked.image : null;
    const fruitEmoji = useRealisticFruit ? null : picked;

    const x = Math.max(10, Math.random() * Math.max(20, areaW - fSize - 20));
    const baseSpeed = Math.max(1350, 4200 - (curLvl - 1) * 56);
    const speed = baseSpeed + Math.random() * 520;

    const newFruitId = fruitIdCounterRef.current;
    fruitIdCounterRef.current += 1;

    const yValue = new Animated.Value(-fSize);

    const newFruit = {
      id: newFruitId,
      image: fruitImage,
      emoji: fruitEmoji,
      x,
      y: yValue,
      caught: false,
      isHazard,
      isBonus,
      uniqueKey: `fruit-${newFruitId}-${Date.now()}-${Math.random()}`,
    };

    const liveFruit = {
      id: newFruitId,
      x,
      y: -fSize,
      yValue,
      caught: false,
      missed: false,
      isHazard,
      isBonus,
      image: fruitImage,
      emoji: fruitEmoji,
    };
    fruitsRef.current.push(liveFruit);

    yValue.addListener(({ value }) => {
      liveFruit.y = value;
    });

    setFruits((prev) => [...prev, newFruit]);

    Animated.timing(yValue, {
      toValue: areaH + 30,
      duration: speed,
      easing: Easing.linear,
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (!finished || gameCompletedRef.current) return;

      if (!liveFruit.caught && !liveFruit.missed) {
        liveFruit.missed = true;
        setFruits((prev) => prev.filter((f) => f.id !== newFruitId));
        fruitsRef.current = fruitsRef.current.filter((f) => f.id !== newFruitId);

        // Hazards safely falling past the basket do NOT cost a life!
        if (liveFruit.isHazard || liveFruit.isBonus) return;

        comboRef.current = 0;
        setCombo(0);
        const newLives = livesRef.current - 1;
        livesRef.current = newLives;
        setLives(newLives);
        triggerHaptic('notificationWarning');

        if (newLives <= 0) {
          endGame(false);
        }
      }
    });
  };

  const checkCatch = () => {
    if (!isGameActive.current || gameCompletedRef.current) return;

    const bw = basketWidthRef.current;
    const bh = basketHeightRef.current;
    const fSize = fruitSizeRef.current;
    const basketLeft = basketRef.current.x - 10;
    const basketRight = basketRef.current.x + bw + 10;
    const basketTop = basketRef.current.y + 8;
    const basketBottom = basketRef.current.y + bh + 12;

    const caughtGoodItems = [];
    const caughtHazards = [];
    let bonusPts = 0;

    fruitsRef.current.forEach((fruit) => {
      if (fruit.caught || fruit.missed) return;

      const fruitTop = fruit.y;
      const fruitBottom = fruit.y + fSize;
      const fruitLeft = fruit.x;
      const fruitRight = fruit.x + fSize;

      const yOverlap = fruitBottom >= basketTop && fruitTop <= basketBottom;
      const xOverlap = fruitRight >= basketLeft && fruitLeft <= basketRight;

      if (yOverlap && xOverlap) {
        fruit.caught = true;
        if (fruit.yValue) fruit.yValue.stopAnimation();
        if (fruit.isHazard) {
          caughtHazards.push(fruit.id);
        } else {
          caughtGoodItems.push(fruit);
          bonusPts += fruit.isBonus ? 3 : 1;
        }
      }
    });

    if (caughtHazards.length > 0) {
      triggerHaptic('notificationError');
      comboRef.current = 0;
      setCombo(0);
      const newLives = livesRef.current - caughtHazards.length;
      livesRef.current = Math.max(0, newLives);
      setLives(Math.max(0, newLives));

      const floaterId = Date.now() + Math.random();
      setFloaters((prev) => [
        ...prev.slice(-3),
        { id: floaterId, text: '💥 Dodge Junk! -1 ❤️', x: Math.max(10, Math.min(winWidth - 170, basketRef.current.x - 10)), y: Math.max(12, basketTop - 56) },
      ]);
      setTimeout(() => setFloaters((prev) => prev.filter((f) => f.id !== floaterId)), 750);

      fruitsRef.current = fruitsRef.current.filter((f) => !caughtHazards.includes(f.id));
      setFruits((prev) => prev.filter((f) => !caughtHazards.includes(f.id)));
      if (newLives <= 0) {
        endGame(false);
        return;
      }
    }

    if (caughtGoodItems.length > 0) {
      triggerHaptic('impactLight');
      const caughtGoodIds = caughtGoodItems.map((f) => f.id);
      const newCombo = comboRef.current + caughtGoodItems.length;
      comboRef.current = newCombo;
      setCombo(newCombo);

      if (newCombo > maxComboRef.current) {
        maxComboRef.current = newCombo;
        setMaxCombo(newCombo);
      }

      // Smooth basket bounce on catch
      Animated.sequence([
        Animated.spring(basketBounce, { toValue: 1.16, friction: 4, tension: 150, useNativeDriver: true }),
        Animated.spring(basketBounce, { toValue: 1, friction: 5, tension: 85, useNativeDriver: true }),
      ]).start();

      // Animate caught fruits entering the basket, then remove (do not store inside basket)
      const newBasketEntries = caughtGoodItems.map((item) => {
        const entryIndex = caughtCountRef.current;
        caughtCountRef.current += 1;
        const fruitSize = Math.round(bw * 0.36);
        const slotX = bw / 2 - fruitSize / 2 + ((entryIndex % 3) - 1) * (bw * 0.12);
        const slotY = bh * 0.22;
        const entryId = `caught-${item.id}-${entryIndex}`;
        const dropAnim = new Animated.Value(-42);
        const scaleAnim = new Animated.Value(1.15);
        const opacityAnim = new Animated.Value(1);

        Animated.parallel([
          Animated.timing(dropAnim, {
            toValue: 12,
            duration: 240,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(scaleAnim, {
            toValue: 0.55,
            duration: 240,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.sequence([
            Animated.delay(140),
            Animated.timing(opacityAnim, {
              toValue: 0,
              duration: 120,
              useNativeDriver: true,
            }),
          ]),
        ]).start(() => {
          setCaughtBasketFruits((prev) => prev.filter((e) => e.id !== entryId));
        });

        return {
          id: entryId,
          image: item.image,
          emoji: item.emoji,
          slotX,
          slotY,
          fruitSize,
          rotation: '0deg',
          zIndex: 8,
          dropAnim,
          scaleAnim,
          opacityAnim,
        };
      });

      setCaughtBasketFruits((prev) => [...prev, ...newBasketEntries]);

      const newScore = scoreRef.current + bonusPts;
      scoreRef.current = newScore;
      setScore(newScore);

      const target = getTargetForLevel(levelRef.current);
      const floaterId = Date.now() + Math.random();
      const floaterTxt = bonusPts >= 3 ? `🌟 ${newScore}/${target}` : `🍎 ${newScore}/${target}`;
      setFloaters((prev) => [
        ...prev.slice(-3),
        { id: floaterId, text: floaterTxt, x: Math.max(10, Math.min(winWidth - 130, basketRef.current.x + bw / 2 - 48)), y: Math.max(12, basketTop - 56) },
      ]);
      setTimeout(() => setFloaters((prev) => prev.filter((f) => f.id !== floaterId)), 700);

      // Remove from falling list immediately since it is now animating into the basket
      fruitsRef.current = fruitsRef.current.filter((f) => !caughtGoodIds.includes(f.id));
      setFruits((prev) => prev.filter((f) => !caughtGoodIds.includes(f.id)));

      if (newScore >= target) {
        setTimeout(() => endGame(true), 320);
      }
    }
  };

  const runGameLoop = () => {
    if (!isGameActive.current || gameCompletedRef.current) return;
    checkCatch();
    animationFrameRef.current = requestAnimationFrame(runGameLoop);
  };

  const startLevel = (newLvl) => {
    const safeLvl = Math.min(MAX_GAME_LEVEL, Math.max(1, newLvl));
    levelRef.current = safeLvl;
    setLevel(safeLvl);
    const newLives = safeLvl <= 10 ? 5 : safeLvl <= 22 ? 4 : 3;
    livesRef.current = newLives;
    setLives(newLives);
    scoreRef.current = 0;
    setScore(0);
    comboRef.current = 0;
    setCombo(0);
    maxComboRef.current = 0;
    setMaxCombo(0);
    caughtCountRef.current = 0;
    fruitsRef.current = [];
    setFruits([]);
    setCaughtBasketFruits([]);
    setFloaters([]);
    gameCompletedRef.current = false;
    setGameCompleted(false);
    isGameActive.current = true;

    if (dropInterval.current) clearInterval(dropInterval.current);
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);

    const intervalTime = Math.max(680, 1750 - (safeLvl - 1) * 22);
    dropInterval.current = setInterval(() => {
      if (isGameActive.current && !gameCompletedRef.current) {
        const fruitCount = safeLvl >= 25 && Math.random() > 0.45 ? 2 : 1;
        for (let i = 0; i < fruitCount; i += 1) {
          setTimeout(() => dropFruit(), i * 300);
        }
      }
    }, intervalTime);

    animationFrameRef.current = requestAnimationFrame(runGameLoop);
  };

  useEffect(() => {
    startLevel(initialLevel);
    return () => {
      isGameActive.current = false;
      if (dropInterval.current) clearInterval(dropInterval.current);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialLevel]);

  const handleClose = () => {
    triggerHaptic('impactLight');
    SoundHelper.stop();
    isGameActive.current = false;
    gameCompletedRef.current = true;
    if (dropInterval.current) clearInterval(dropInterval.current);
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    if (onClose) onClose();
  };

  const modeHint =
    level <= 10
      ? 'Catch delicious falling fruits!'
      : level <= 22
        ? 'Catch fruits & veggies! 🌟 = +3, dodge 🍩🍟🥤'
        : 'Brainiac Catcher: Catch healthy foods & 🌟 stars, dodge 💣🍩!';

  return (
    <View style={styles.gameFullscreenLayer}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />
      <LinearGradient
        colors={['#EDE9FE', '#FCE7F3', '#F5F3FF']}
        style={[styles.gameModalContent, { backgroundColor: '#EDE9FE' }]}
      >
        <View style={styles.gameModalContentInner}>
          <GameInPlayHeader
            onBack={handleClose}
            level={level}
            score={`${score}/${TARGET_SCORE}`}
            lives={lives}
            subtitle="🍎 Healthy Harvest"
            accentColor="#E11D48"
          />

          {!gameCompleted && (
            <View style={{ paddingHorizontal: 14, paddingTop: 8 }}>
              <View style={{ backgroundColor: '#FFFFFF', borderRadius: 16, paddingVertical: 8, paddingHorizontal: 14, borderWidth: 1, borderColor: '#DDD6FE', alignItems: 'center' }}>
                <Text style={{ fontSize: 13, fontWeight: '800', color: '#5B21B6', textAlign: 'center' }}>{modeHint}</Text>
              </View>
            </View>
          )}

          <View
            style={[styles.gameArea, { overflow: 'hidden' }]}
            onLayout={(e) => {
              const { width: w, height: h } = e.nativeEvent.layout;
              if (w > 0 && h > 0) {
                gameAreaSizeRef.current = { width: w, height: h };
                if (!basketRef.current.initialized) {
                  const initX = (w - BASKET_WIDTH) / 2;
                  const initY = Math.max(20, h - BASKET_BOTTOM_OFFSET - BASKET_HEIGHT);
                  basketX.setValue(initX);
                  basketY.setValue(initY);
                  basketRef.current = { x: initX, y: initY, initialized: true };
                }
              }
            }}
            {...panResponder.panHandlers}
          >
            {fruits.map((fruit) => (
              <Animated.View
                key={fruit.uniqueKey}
                style={[
                  styles.fallingFruit,
                  {
                    width: FRUIT_SIZE,
                    height: FRUIT_SIZE,
                    transform: [
                      { translateX: fruit.x },
                      { translateY: fruit.y },
                    ],
                  },
                ]}
                pointerEvents="none"
              >
                {fruit.image ? (
                  <Image
                    source={fruit.image}
                    style={{ width: FRUIT_SIZE, height: FRUIT_SIZE }}
                    resizeMode="contain"
                  />
                ) : (
                  <Text style={styles.fruitEmoji}>{fruit.emoji}</Text>
                )}
              </Animated.View>
            ))}

            <Animated.View
              style={[
                styles.basket,
                {
                  top: 0,
                  bottom: undefined,
                  width: BASKET_WIDTH,
                  height: BASKET_HEIGHT,
                  transform: [
                    { translateX: basketX },
                    { translateY: basketY },
                    { scale: basketBounce },
                    {
                      rotate: basketTilt.interpolate({
                        inputRange: [-1, 0, 1],
                        outputRange: ['-14deg', '0deg', '14deg'],
                      }),
                    },
                  ],
                },
              ]}
              pointerEvents="none"
            >
              <WovenBasketSvg width={BASKET_WIDTH} height={BASKET_HEIGHT} layer="back" />
              <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
                {caughtBasketFruits.map((item) => (
                  <CaughtBasketFruit key={item.id} item={item} />
                ))}
              </View>
              <WovenBasketSvg width={BASKET_WIDTH} height={BASKET_HEIGHT} layer="front" />
            </Animated.View>
            <GameFloater floaters={floaters} />
          </View>

          <GameEndOverlay
            visible={gameCompleted}
            won={score >= TARGET_SCORE}
            level={level}
            score={`${score}/${TARGET_SCORE}`}
            emoji={score >= TARGET_SCORE ? '🍎🎉' : '🧺'}
            statsText={`Best Combo: ${maxCombo}x • Lives Left: ${Math.max(0, lives)}`}
            subtitle={score >= TARGET_SCORE ? 'Fast reflexes and super healthy choices!' : 'Slide your basket left and right to catch the fruits!'}
            onNextLevel={() => startLevel(level + 1)}
            onJumpToLevel={(lv) => startLevel(lv)}
            onReplay={() => startLevel(level)}
            onExit={handleClose}
            accentColors={['#F43F5E', '#E11D48']}
          />
        </View>
      </LinearGradient>
    </View>
  );
};

// ==========================================
// 2. BUBBLE LETTERS & WORD WIZARD GAME (Ages 1–12, 50 Levels)
// ==========================================
const BubbleLettersGame = ({ onClose, onGameComplete, initialLevel = 1 }) => {
  const { width: winWidth } = useWindowDimensions();
  const [level, setLevel] = useState(initialLevel);
  const [score, setScore] = useState(0);
  const [gameCompleted, setGameCompleted] = useState(false);
  const initialLives = initialLevel <= 10 ? 5 : initialLevel <= 22 ? 4 : 3;
  const [lives, setLives] = useState(initialLives);
  const WORDS_PER_LEVEL = 3;

  const [targetWord, setTargetWord] = useState('away');
  const [wordEmoji, setWordEmoji] = useState('🚀');
  const [filledCount, setFilledCount] = useState(0);
  const [tiles, setTiles] = useState([]);
  const [wordSolved, setWordSolved] = useState(false);
  const [wrongTileId, setWrongTileId] = useState(null);
  const [confetti, setConfetti] = useState([]);

  const mascotXAnim = useRef(new Animated.Value(0)).current;
  const mascotYAnim = useRef(new Animated.Value(0)).current;
  const bridgeBounceAnim = useRef(new Animated.Value(1)).current;

  const gameCompletedRef = useRef(false);
  const levelRef = useRef(initialLevel);
  const scoreRef = useRef(0);
  const livesRef = useRef(initialLives);
  const nextWordTimerRef = useRef(null);

  const WORD_BANK = {
    easy3: [
      { word: 'cat', emoji: '🐱' }, { word: 'dog', emoji: '🐶' }, { word: 'sun', emoji: '☀️' },
      { word: 'bat', emoji: '🦇' }, { word: 'hat', emoji: '🎩' }, { word: 'pen', emoji: '🖊️' },
      { word: 'cup', emoji: '☕' }, { word: 'fox', emoji: '🦊' }, { word: 'bee', emoji: '🐝' },
      { word: 'red', emoji: '❤️' }, { word: 'sky', emoji: '🌤️' }, { word: 'joy', emoji: '😊' },
    ],
    med4: [
      { word: 'away', emoji: '🚀' }, { word: 'play', emoji: '🎮' }, { word: 'star', emoji: '⭐' },
      { word: 'moon', emoji: '🌙' }, { word: 'tree', emoji: '🌳' }, { word: 'bird', emoji: '🐦' },
      { word: 'fish', emoji: '🐟' }, { word: 'frog', emoji: '🐸' }, { word: 'lion', emoji: '🦁' },
      { word: 'bear', emoji: '🐻' }, { word: 'book', emoji: '📖' }, { word: 'cake', emoji: '🎂' },
    ],
    hard5: [
      { word: 'smile', emoji: '😄' }, { word: 'cloud', emoji: '☁️' }, { word: 'plant', emoji: '🌱' },
      { word: 'river', emoji: '🌊' }, { word: 'apple', emoji: '🍎' }, { word: 'tiger', emoji: '🐯' },
      { word: 'happy', emoji: '🥳' }, { word: 'magic', emoji: '✨' }, { word: 'world', emoji: '🌍' },
      { word: 'light', emoji: '💡' }, { word: 'crown', emoji: '👑' }, { word: 'spark', emoji: '⚡' },
    ],
    expert6: [
      { word: 'planet', emoji: '🪐' }, { word: 'bridge', emoji: '🌉' }, { word: 'flower', emoji: '🌸' },
      { word: 'jungle', emoji: '🌴' }, { word: 'galaxy', emoji: '🌌' }, { word: 'rocket', emoji: '🚀' },
      { word: 'bright', emoji: '🌟' }, { word: 'friend', emoji: '🤝' }, { word: 'purple', emoji: '💜' },
      { word: 'wonder', emoji: '🔮' },
    ],
  };

  const TILE_PALETTES = [
    { bg: '#FEF3C7', border: '#F59E0B', text: '#92400E', bottom: '#D97706' }, // Amber
    { bg: '#F3E8FF', border: '#A855F7', text: '#581C87', bottom: '#7E22CE' }, // Purple (Kahaniland)
    { bg: '#FFE4E6', border: '#F43F5E', text: '#881337', bottom: '#E11D48' }, // Rose
    { bg: '#E0F2FE', border: '#38BDF8', text: '#0C4A6E', bottom: '#0284C7' }, // Sky
    { bg: '#DCFCE7', border: '#22C55E', text: '#14532D', bottom: '#16A34A' }, // Green
  ];

  const setupWord = (lvl, wordIdx = 0) => {
    if (nextWordTimerRef.current) clearTimeout(nextWordTimerRef.current);
    const pool =
      lvl <= 10 ? WORD_BANK.easy3 : lvl <= 25 ? WORD_BANK.med4 : lvl <= 40 ? WORD_BANK.hard5 : WORD_BANK.expert6;
    const picked = pool[(lvl - 1 + wordIdx) % pool.length];
    const letters = picked.word.split('');

    const createdTiles = letters.map((ch, idx) => ({
      id: `${picked.word}-${idx}-${Math.random()}`,
      letter: ch,
      palette: TILE_PALETTES[idx % TILE_PALETTES.length],
      used: false,
    }));

    // Shuffle tiles so they aren't in the exact solved order
    const shuffled = [...createdTiles].sort(() => Math.random() - 0.5);
    if (shuffled.every((t, i) => t.letter === letters[i]) && shuffled.length > 1) {
      const tmp = shuffled[0];
      shuffled[0] = shuffled[shuffled.length - 1];
      shuffled[shuffled.length - 1] = tmp;
    }

    setTargetWord(picked.word);
    setWordEmoji(picked.emoji);
    setFilledCount(0);
    setTiles(shuffled);
    setWordSolved(false);
    setWrongTileId(null);
    setConfetti([]);
    mascotXAnim.setValue(0);
    mascotYAnim.setValue(0);
    bridgeBounceAnim.setValue(1);
  };

  const startLevel = (newLvl) => {
    if (nextWordTimerRef.current) clearTimeout(nextWordTimerRef.current);
    const safeLvl = Math.min(MAX_GAME_LEVEL, Math.max(1, newLvl));
    levelRef.current = safeLvl;
    setLevel(safeLvl);
    const newLives = safeLvl <= 10 ? 5 : safeLvl <= 22 ? 4 : 3;
    livesRef.current = newLives;
    setLives(newLives);
    scoreRef.current = 0;
    setScore(0);
    gameCompletedRef.current = false;
    setGameCompleted(false);
    setupWord(safeLvl, 0);
  };

  useEffect(() => {
    startLevel(initialLevel);
    return () => {
      if (nextWordTimerRef.current) clearTimeout(nextWordTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialLevel]);

  const stageWidth = Math.min(540, winWidth - 24);
  const islandWidth = Math.max(66, Math.round(stageWidth * 0.19));
  const bridgeWidth = Math.max(150, stageWidth - islandWidth * 2 - 8);
  const wordLen = Math.max(3, targetWord.length);
  const slotSize = Math.min(54, Math.max(34, Math.floor((bridgeWidth - (wordLen - 1) * 5) / wordLen)));
  const mascotStartLeft = Math.max(8, islandWidth / 2 - 22);
  const rowWidth = wordLen * slotSize + (wordLen - 1) * 5;
  const firstSlotLeft = (stageWidth - rowWidth) / 2;

  const jumpMascotToSlot = (slotIdx, onDone) => {
    const slotCenterX = firstSlotLeft + slotIdx * (slotSize + 5) + slotSize / 2;
    const targetX = slotCenterX - 22 - mascotStartLeft;
    const targetY = 112 - (92 + slotSize - 4);
    const peakY = Math.min(targetY - 34, -38);

    Animated.parallel([
      Animated.timing(mascotXAnim, {
        toValue: targetX,
        duration: 320,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.timing(mascotYAnim, {
          toValue: peakY,
          duration: 160,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(mascotYAnim, {
          toValue: targetY,
          duration: 160,
          easing: Easing.in(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    ]).start(() => {
      if (onDone) onDone();
    });
  };

  const handleTilePress = (tile) => {
    if (gameCompletedRef.current || wordSolved || tile.used) return;
    const expectedLetter = targetWord[filledCount];

    if (tile.letter === expectedLetter) {
      triggerHaptic('impactLight');
      const currentSlotIdx = filledCount;
      const nextFilled = filledCount + 1;
      setTiles((prev) => prev.map((t) => (t.id === tile.id ? { ...t, used: true, slotIdx: currentSlotIdx } : t)));
      setFilledCount(nextFilled);

      Animated.sequence([
        Animated.spring(bridgeBounceAnim, { toValue: 1.06, friction: 4, tension: 140, useNativeDriver: true }),
        Animated.spring(bridgeBounceAnim, { toValue: 1, friction: 5, tension: 90, useNativeDriver: true }),
      ]).start();

      if (nextFilled >= targetWord.length) {
        // Word bridge complete! Jump to final letter, then hop onto right flag island
        setWordSolved(true);
        triggerHaptic('notificationSuccess');
        const newScore = scoreRef.current + 1;
        scoreRef.current = newScore;
        setScore(newScore);

        setConfetti([
          { id: 1, left: '18%', top: 18, emoji: '✨' },
          { id: 2, left: '38%', top: 8, emoji: '🎉' },
          { id: 3, left: '58%', top: 14, emoji: '⭐' },
          { id: 4, left: '78%', top: 20, emoji: '🎊' },
        ]);

        const goalX = stageWidth - islandWidth / 2 - 22 - mascotStartLeft;
        jumpMascotToSlot(currentSlotIdx, () => {
          Animated.parallel([
            Animated.timing(mascotXAnim, {
              toValue: goalX,
              duration: 340,
              easing: Easing.out(Easing.quad),
              useNativeDriver: true,
            }),
            Animated.sequence([
              Animated.timing(mascotYAnim, {
                toValue: -36,
                duration: 170,
                easing: Easing.out(Easing.quad),
                useNativeDriver: true,
              }),
              Animated.timing(mascotYAnim, {
                toValue: 0,
                duration: 170,
                easing: Easing.bounce,
                useNativeDriver: true,
              }),
            ]),
          ]).start(() => {
            nextWordTimerRef.current = setTimeout(() => {
              if (newScore >= WORDS_PER_LEVEL) {
                gameCompletedRef.current = true;
                setGameCompleted(true);
                if (onGameComplete) onGameComplete('Bubble Letters', true, levelRef.current);
              } else {
                setupWord(levelRef.current, newScore);
              }
            }, 550);
          });
        });
      } else {
        jumpMascotToSlot(currentSlotIdx);
      }
    } else {
      triggerHaptic('notificationWarning');
      setWrongTileId(tile.id);
      setTimeout(() => setWrongTileId(null), 420);

      const newLives = Math.max(0, livesRef.current - 1);
      livesRef.current = newLives;
      setLives(newLives);
      if (newLives <= 0) {
        gameCompletedRef.current = true;
        setGameCompleted(true);
        triggerHaptic('notificationError');
        if (onGameComplete) onGameComplete('Bubble Letters', false, levelRef.current);
      }
    }
  };

  const handleClose = () => {
    SoundHelper.stop();
    if (onClose) onClose();
  };

  const wordLetters = targetWord.split('');

  return (
    <View style={styles.gameFullscreenLayer}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />
      <LinearGradient
        colors={['#ECE4FF', '#F3E8FF', '#E0F2FE']}
        style={[styles.gameModalContent, { backgroundColor: '#ECE4FF' }]}
      >
        <View style={styles.gameModalContentInner}>
          <GameInPlayHeader
            onBack={handleClose}
            level={level}
            score={`${score}/${WORDS_PER_LEVEL}`}
            lives={lives}
            subtitle="🔤 Bubble Word Bridge"
            accentColor="#7C3AED"
          />

          <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 12, alignItems: 'center' }} showsVerticalScrollIndicator={false}>
            {/* Word Hint Pill */}
            <View
              style={{
                backgroundColor: wordSolved ? '#ECFDF5' : '#FFFFFF',
                borderRadius: 18,
                paddingVertical: 8,
                paddingHorizontal: 16,
                borderWidth: 1.5,
                borderColor: wordSolved ? '#6EE7B7' : '#DDD6FE',
                marginBottom: 14,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <Text style={{ fontSize: 20 }}>{wordEmoji}</Text>
              <Text style={{ fontSize: 13.5, fontWeight: '800', color: wordSolved ? '#047857' : '#5B21B6' }}>
                {wordSolved
                  ? `🎉 Awesome! "${targetWord.toUpperCase()}" Bridge Built!`
                  : `Build the bridge: Tap letters for "${targetWord}"`}
              </Text>
            </View>

            {/* Islands & Water Bridge Stage */}
            <View
              style={{
                width: stageWidth,
                height: 245,
                borderRadius: 26,
                overflow: 'hidden',
                borderWidth: 2.5,
                borderColor: '#FFFFFF',
                shadowColor: '#6D28D9',
                shadowOffset: { width: 0, height: 6 },
                shadowOpacity: 0.16,
                shadowRadius: 12,
                elevation: 8,
                marginBottom: 20,
              }}
            >
              {/* Sky + Kahaniland Pastel Water Background */}
              <LinearGradient
                colors={['#DDD6FE', '#BAE6FD', '#38BDF8']}
                style={{ flex: 1, justifyContent: 'flex-end' }}
              >
                {/* Soft Hills & Clouds */}
                <Text style={{ position: 'absolute', top: 14, left: 26, fontSize: 26, opacity: 0.85 }}>☁️</Text>
                <Text style={{ position: 'absolute', top: 20, right: 32, fontSize: 24, opacity: 0.85 }}>☁️</Text>

                {/* Confetti on Solve */}
                {confetti.map((c) => (
                  <Text key={c.id} style={{ position: 'absolute', left: c.left, top: c.top, fontSize: 22, zIndex: 15 }}>
                    {c.emoji}
                  </Text>
                ))}

                {/* Water Surface */}
                <LinearGradient
                  colors={['#38BDF8', '#0284C7']}
                  style={{
                    height: 118,
                    width: '100%',
                    borderTopWidth: 2,
                    borderTopColor: 'rgba(255,255,255,0.6)',
                  }}
                />

                {/* Left Island */}
                <View
                  style={{
                    position: 'absolute',
                    left: 0,
                    bottom: 24,
                    width: islandWidth,
                    height: 92,
                    zIndex: 5,
                  }}
                >
                  <View style={{ height: 22, backgroundColor: '#4ADE80', borderTopRightRadius: 16, borderBottomWidth: 3, borderBottomColor: '#16A34A' }} />
                  <View style={{ flex: 1, backgroundColor: '#F59E0B', borderBottomRightRadius: 14, borderTopWidth: 2, borderTopColor: '#FBBF24' }} />
                </View>

                {/* Right Goal Island with Flag */}
                <View
                  style={{
                    position: 'absolute',
                    right: 0,
                    bottom: 24,
                    width: islandWidth,
                    height: 92,
                    zIndex: 5,
                  }}
                >
                  <Text style={{ position: 'absolute', top: -32, right: 14, fontSize: 30, zIndex: 8 }}>🚩</Text>
                  <View style={{ height: 22, backgroundColor: '#4ADE80', borderTopLeftRadius: 16, borderBottomWidth: 3, borderBottomColor: '#16A34A' }} />
                  <View style={{ flex: 1, backgroundColor: '#F59E0B', borderBottomLeftRadius: 14, borderTopWidth: 2, borderTopColor: '#FBBF24' }} />
                </View>

                {/* Full-Body Cute Lion Cub Character (Jumps onto each letter!) */}
                <Animated.View
                  pointerEvents="none"
                  style={{
                    position: 'absolute',
                    left: mascotStartLeft,
                    bottom: 112,
                    width: 44,
                    height: 62,
                    alignItems: 'center',
                    zIndex: 12,
                    transform: [{ translateX: mascotXAnim }, { translateY: mascotYAnim }],
                  }}
                >
                  {/* Ears */}
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', width: 32, marginBottom: -8, zIndex: 1 }}>
                    <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: '#F59E0B', borderWidth: 1.5, borderColor: '#B45309' }} />
                    <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: '#F59E0B', borderWidth: 1.5, borderColor: '#B45309' }} />
                  </View>
                  {/* Head */}
                  <View
                    style={{
                      width: 30,
                      height: 28,
                      borderRadius: 15,
                      backgroundColor: '#FBBF24',
                      borderWidth: 1.8,
                      borderColor: '#D97706',
                      alignItems: 'center',
                      justifyContent: 'center',
                      zIndex: 3,
                    }}
                  >
                    <View style={{ flexDirection: 'row', gap: 8, marginTop: 2 }}>
                      <View style={{ width: 4.5, height: 5.5, borderRadius: 3, backgroundColor: '#1F2937' }} />
                      <View style={{ width: 4.5, height: 5.5, borderRadius: 3, backgroundColor: '#1F2937' }} />
                    </View>
                    <View style={{ width: 6, height: 4, borderRadius: 3, backgroundColor: '#EF4444', marginTop: 2 }} />
                  </View>
                  {/* Body (Blue Shirt + Arms + Tail) */}
                  <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: -3, zIndex: 2 }}>
                    <View style={{ width: 7, height: 15, borderRadius: 4, backgroundColor: '#FBBF24', borderWidth: 1, borderColor: '#D97706', transform: [{ rotate: wordSolved ? '-35deg' : '15deg' }], marginRight: -2 }} />
                    <View
                      style={{
                        width: 24,
                        height: 20,
                        borderRadius: 8,
                        backgroundColor: '#2563EB',
                        borderWidth: 1.5,
                        borderColor: '#1D4ED8',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Text style={{ fontSize: 10 }}>👑</Text>
                    </View>
                    <View style={{ width: 7, height: 15, borderRadius: 4, backgroundColor: '#FBBF24', borderWidth: 1, borderColor: '#D97706', transform: [{ rotate: wordSolved ? '35deg' : '-15deg' }], marginLeft: -2 }} />
                  </View>
                  {/* Legs */}
                  <View style={{ flexDirection: 'row', gap: 6, marginTop: -2, zIndex: 1 }}>
                    <View style={{ width: 8, height: 12, borderRadius: 4, backgroundColor: '#F59E0B', borderWidth: 1.2, borderColor: '#B45309' }} />
                    <View style={{ width: 8, height: 12, borderRadius: 4, backgroundColor: '#F59E0B', borderWidth: 1.2, borderColor: '#B45309' }} />
                  </View>
                </Animated.View>

                {/* Bridge Slots Row (Between Left & Right Islands) */}
                <Animated.View
                  style={{
                    position: 'absolute',
                    left: islandWidth + 4,
                    right: islandWidth + 4,
                    bottom: 92,
                    flexDirection: 'row',
                    justifyContent: 'center',
                    alignItems: 'center',
                    gap: 5,
                    zIndex: 10,
                    transform: [{ scale: bridgeBounceAnim }],
                  }}
                >
                  {wordLetters.map((ch, idx) => {
                    const isFilled = idx < filledCount;
                    const filledTile = tiles.find((t) => t.used && t.slotIdx === idx);
                    const pal = filledTile ? filledTile.palette : TILE_PALETTES[idx % TILE_PALETTES.length];
                    return isFilled ? (
                      <View
                        key={`slot-${idx}`}
                        style={{
                          width: slotSize,
                          height: slotSize,
                          borderRadius: 12,
                          backgroundColor: pal.bg,
                          borderWidth: 2.5,
                          borderColor: pal.border,
                          borderBottomWidth: 5,
                          borderBottomColor: pal.bottom,
                          alignItems: 'center',
                          justifyContent: 'center',
                          shadowColor: '#000',
                          shadowOffset: { width: 0, height: 3 },
                          shadowOpacity: 0.2,
                          shadowRadius: 4,
                          elevation: 4,
                        }}
                      >
                        <Text style={{ fontSize: Math.round(slotSize * 0.52), fontWeight: '900', color: pal.text }}>
                          {ch}
                        </Text>
                      </View>
                    ) : (
                      <View
                        key={`slot-${idx}`}
                        style={{
                          width: slotSize,
                          height: slotSize,
                          borderRadius: 12,
                          backgroundColor: 'rgba(255,255,255,0.22)',
                          borderWidth: 2,
                          borderStyle: 'dashed',
                          borderColor: idx === filledCount ? '#FDE047' : '#FFFFFF',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Text style={{ fontSize: Math.round(slotSize * 0.48), fontWeight: '900', color: 'rgba(255,255,255,0.92)' }}>
                          {ch}
                        </Text>
                      </View>
                    );
                  })}
                </Animated.View>
              </LinearGradient>
            </View>

            {/* Bottom 3D Scrambled Letter Blocks */}
            <View
              style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: 12,
                width: '100%',
                maxWidth: 440,
              }}
            >
              {tiles.map((tile) => {
                const isWrong = wrongTileId === tile.id;
                return (
                  <TouchableOpacity
                    key={tile.id}
                    onPress={() => handleTilePress(tile)}
                    disabled={tile.used || wordSolved}
                    activeOpacity={0.78}
                    style={{
                      width: 64,
                      height: 64,
                      borderRadius: 16,
                      backgroundColor: isWrong ? '#FEE2E2' : tile.palette.bg,
                      borderWidth: 3,
                      borderColor: isWrong ? '#EF4444' : tile.palette.border,
                      borderBottomWidth: 7,
                      borderBottomColor: isWrong ? '#DC2626' : tile.palette.bottom,
                      alignItems: 'center',
                      justifyContent: 'center',
                      opacity: tile.used ? 0.22 : 1,
                      shadowColor: tile.palette.bottom,
                      shadowOffset: { width: 0, height: 4 },
                      shadowOpacity: 0.25,
                      shadowRadius: 6,
                      elevation: 6,
                    }}
                  >
                    <Text style={{ fontSize: 30, fontWeight: '900', color: isWrong ? '#B91C1C' : tile.palette.text }}>
                      {tile.letter}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>

          <GameEndOverlay
            visible={gameCompleted}
            won={score >= WORDS_PER_LEVEL}
            level={level}
            score={`${score}/${WORDS_PER_LEVEL} Words`}
            emoji={score >= WORDS_PER_LEVEL ? '🔤🎉' : '📚'}
            statsText={`Lives Remaining: ${Math.max(0, lives)}`}
            subtitle={score >= WORDS_PER_LEVEL ? 'Awesome bridge building & spelling!' : 'Tap the matching letters in order to build the bridge!'}
            onNextLevel={() => startLevel(level + 1)}
            onJumpToLevel={(lv) => startLevel(lv)}
            onReplay={() => startLevel(level)}
            onExit={handleClose}
            accentColors={['#8B5CF6', '#6D28D9']}
          />
        </View>
      </LinearGradient>
    </View>
  );
};

// ==========================================
// 3. NUMBER & MATH EXPRESS TRAIN GAME (Ages 1–12, 50 Levels)
// ==========================================
const NumberTrainGame = ({ onClose, onGameComplete, initialLevel = 1 }) => {
  const { width: winWidth } = useWindowDimensions();
  const [level, setLevel] = useState(initialLevel);
  const [score, setScore] = useState(0);
  const [gameCompleted, setGameCompleted] = useState(false);
  const [currentChallenge, setCurrentChallenge] = useState({ label: '1', answer: 1, prompt: 'Find Car 1' });
  const [remainingTargets, setRemainingTargets] = useState([]);
  const [boardNumbers, setBoardNumbers] = useState([]);
  const [solvedNumbers, setSolvedNumbers] = useState([]);
  const [coaches, setCoaches] = useState([]);
  const [wrongNumber, setWrongNumber] = useState(null);
  const initialLives = initialLevel <= 10 ? 5 : initialLevel <= 22 ? 4 : 3;
  const [lives, setLives] = useState(initialLives);
  const trainHop = useRef(new Animated.Value(0)).current;
  const trainChugX = useRef(new Animated.Value(0)).current;
  const trainScrollRef = useRef(null);

  const gameCompletedRef = useRef(false);
  const levelRef = useRef(initialLevel);
  const scoreRef = useRef(0);
  const livesRef = useRef(initialLives);

  const buildLevelChallenges = (lvl) => {
    if (lvl <= 10) {
      const count = Math.min(20, 6 + (lvl - 1) * 2);
      const nums = Array.from({ length: count }, (_, i) => i + 1);
      const queue = [...nums].sort(() => Math.random() - 0.5).map((n) => ({
        prompt: `Find Number Car ${n}!`,
        label: `${n}`,
        answer: n,
      }));
      return { board: nums, queue };
    }

    const totalQ = lvl <= 22 ? 8 : lvl <= 36 ? 10 : 12;
    const queue = [];
    const usedAnswers = new Set();

    for (let i = 0; i < totalQ; i += 1) {
      let prompt = '';
      let label = '';
      let answer = 1;
      let addCount = 1;
      for (let attempt = 0; attempt < 15; attempt += 1) {
        if (lvl <= 22) {
          const isSub = lvl >= 15 && i % 2 === 1;
          if (isSub) {
            const b = Math.floor(Math.random() * 9) + 1;
            const a = b + Math.floor(Math.random() * (lvl <= 16 ? 10 : 16)) + 1;
            answer = a - b;
            addCount = Math.min(6, Math.max(1, answer));
            label = `${a} − ${b} = ?`;
            prompt = 'Solve subtraction to board the train!';
          } else {
            const a = Math.floor(Math.random() * (lvl <= 16 ? 10 : 18)) + 1;
            const b = Math.floor(Math.random() * (lvl <= 16 ? 10 : 15)) + 1;
            answer = a + b;
            addCount = Math.min(8, Math.max(1, b));
            label = `${a} + ${b} = ?`;
            prompt = `Add ${b} coaches to the train!`;
          }
        } else if (lvl <= 36) {
          const mode = i % 3;
          if (mode === 0) {
            const a = Math.floor(Math.random() * 10) + 2;
            const b = Math.floor(Math.random() * 10) + 2;
            answer = a * b;
            addCount = Math.min(6, b);
            label = `${a} × ${b} = ?`;
            prompt = 'Multiply to find the right train car!';
          } else if (mode === 1) {
            const b = Math.floor(Math.random() * 9) + 2;
            answer = Math.floor(Math.random() * 11) + 2;
            const a = b * answer;
            addCount = Math.min(6, answer);
            label = `${a} ÷ ${b} = ?`;
            prompt = 'Divide to find the matching car!';
          } else {
            const a = Math.floor(Math.random() * 9) + 2;
            answer = Math.floor(Math.random() * 9) + 2;
            addCount = Math.min(6, answer);
            label = `${a} × ? = ${a * answer}`;
            prompt = 'Find the missing factor!';
          }
        } else {
          const mode = i % 4;
          if (mode === 0) {
            const n = Math.floor(Math.random() * 11) + 4;
            answer = n * n;
            addCount = 4;
            label = `${n}² = ?`;
            prompt = 'Calculate the square!';
          } else if (mode === 1) {
            const a = Math.floor(Math.random() * 6) + 2;
            const b = Math.floor(Math.random() * 6) + 2;
            const c = Math.floor(Math.random() * 5) + 2;
            answer = a + b * c;
            addCount = Math.min(6, a);
            label = `${a} + ${b} × ${c} = ?`;
            prompt = 'Use BODMAS / Order of Operations!';
          } else if (mode === 2) {
            const pctOptions = [10, 20, 25, 50];
            const pct = pctOptions[Math.floor(Math.random() * pctOptions.length)];
            const base = (Math.floor(Math.random() * 8) + 2) * 20;
            answer = Math.round((pct / 100) * base);
            addCount = Math.min(6, Math.max(2, Math.floor(answer / 10)));
            label = `${pct}% of ${base} = ?`;
            prompt = 'Calculate the percentage!';
          } else {
            const x = Math.floor(Math.random() * 11) + 2;
            const k = Math.floor(Math.random() * 4) + 2;
            const c = Math.floor(Math.random() * 9) + 1;
            answer = x;
            addCount = Math.min(6, x);
            label = `${k}x + ${c} = ${k * x + c}  →  x = ?`;
            prompt = 'Solve the algebra equation!';
          }
        }
        if (!usedAnswers.has(answer)) {
          usedAnswers.add(answer);
          break;
        }
      }
      queue.push({ prompt, label, answer, addCount });
    }

    const answerSet = new Set(queue.map((q) => q.answer));
    while (answerSet.size < Math.min(16, totalQ + 4)) {
      answerSet.add(Math.floor(Math.random() * (lvl <= 22 ? 32 : 120)) + 2);
    }
    const board = Array.from(answerSet).sort((a, b) => a - b);
    return { board, queue };
  };

  const startLevel = (newLvl) => {
    const safeLvl = Math.min(MAX_GAME_LEVEL, Math.max(1, newLvl));
    levelRef.current = safeLvl;
    setLevel(safeLvl);
    const { board, queue } = buildLevelChallenges(safeLvl);
    setBoardNumbers(board);
    setRemainingTargets(queue);
    setSolvedNumbers([]);
    setCoaches([]);
    setWrongNumber(null);
    setCurrentChallenge(queue[0]);
    trainHop.setValue(0);
    trainChugX.setValue(0);
    scoreRef.current = 0;
    setScore(0);
    const newLives = safeLvl <= 10 ? 5 : safeLvl <= 22 ? 4 : 3;
    livesRef.current = newLives;
    setLives(newLives);
    gameCompletedRef.current = false;
    setGameCompleted(false);
  };

  useEffect(() => {
    startLevel(initialLevel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialLevel]);

  const handleNumberPress = (pressedNumber) => {
    if (gameCompletedRef.current) return;
    if (pressedNumber === currentChallenge.answer) {
      triggerHaptic('impactLight');
      Animated.parallel([
        Animated.sequence([
          Animated.spring(trainHop, { toValue: -10, friction: 3, tension: 130, useNativeDriver: true }),
          Animated.spring(trainHop, { toValue: 0, friction: 4, tension: 80, useNativeDriver: true }),
        ]),
        Animated.sequence([
          Animated.timing(trainChugX, { toValue: -8, duration: 110, useNativeDriver: true }),
          Animated.spring(trainChugX, { toValue: 0, friction: 4, tension: 110, useNativeDriver: true }),
        ]),
      ]).start();

      const nextQueue = remainingTargets.slice(1);
      setRemainingTargets(nextQueue);
      setSolvedNumbers((prev) => [...prev, pressedNumber]);

      const countToAdd = currentChallenge.addCount
        ? currentChallenge.addCount
        : Math.min(8, Math.max(1, pressedNumber));
      setCoaches((prev) => {
        const startNum = prev.length;
        const added = Array.from({ length: countToAdd }, (_, idx) => ({
          id: `${pressedNumber}-${startNum + idx}-${Math.random()}`,
          label: startNum + idx + 1,
          badge: idx === countToAdd - 1 ? `=${pressedNumber}` : null,
        }));
        return [...prev, ...added];
      });
      setTimeout(() => trainScrollRef.current?.scrollToEnd?.({ animated: true }), 80);
      const newScore = scoreRef.current + 1;
      scoreRef.current = newScore;
      setScore(newScore);

      if (nextQueue.length === 0) {
        gameCompletedRef.current = true;
        setGameCompleted(true);
        triggerHaptic('notificationSuccess');
        if (onGameComplete) onGameComplete('Number Train', true, levelRef.current);
      } else {
        setCurrentChallenge(nextQueue[0]);
      }
    } else {
      triggerHaptic('notificationWarning');
      setWrongNumber(pressedNumber);
      setTimeout(() => setWrongNumber(null), 420);
      const newLives = livesRef.current - 1;
      livesRef.current = Math.max(0, newLives);
      setLives(Math.max(0, newLives));
      if (newLives <= 0) {
        gameCompletedRef.current = true;
        setGameCompleted(true);
        triggerHaptic('notificationError');
        if (onGameComplete) onGameComplete('Number Train', false, levelRef.current);
      }
    }
  };

  const handleClose = () => {
    SoundHelper.stop();
    if (onClose) onClose();
  };

  const totalGoals = score + remainingTargets.length;
  const tileWidth = Math.min(72, Math.max(54, Math.floor((Math.min(440, winWidth - 36) - 36) / 4)));

  return (
    <View style={styles.gameFullscreenLayer}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />
      <LinearGradient
        colors={['#ECE4FF', '#ECFDF5', '#F3E8FF']}
        style={[styles.gameModalContent, { backgroundColor: '#ECE4FF' }]}
      >
        <View style={styles.gameModalContentInner}>
          <GameInPlayHeader
            onBack={handleClose}
            level={level}
            score={`${score}/${totalGoals || 1}`}
            lives={lives}
            subtitle="🚂 Math & Number Express"
            accentColor="#059669"
          />

          <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 14, alignItems: 'center', justifyContent: 'center' }} showsVerticalScrollIndicator={false}>
            {/* Challenge Prompt Pill */}
            <View
              style={{
                backgroundColor: wrongNumber !== null ? '#FFF1F2' : '#FFFFFF',
                borderRadius: 18,
                paddingVertical: 8,
                paddingHorizontal: 16,
                borderWidth: 1.5,
                borderColor: wrongNumber !== null ? '#FDA4AF' : '#A7F3D0',
                marginBottom: 12,
              }}
            >
              <Text style={{ fontSize: 13.5, fontWeight: '800', color: wrongNumber !== null ? '#BE123C' : '#065F46', textAlign: 'center' }}>
                {wrongNumber !== null ? '🙈 Oops! Wrong car — check the question!' : currentChallenge.prompt}
              </Text>
            </View>

            {/* Visual Railway Stage with Engine & Attaching Wagons */}
            <View
              style={{
                width: '100%',
                maxWidth: 500,
                borderRadius: 24,
                overflow: 'hidden',
                borderWidth: 2.5,
                borderColor: '#FFFFFF',
                marginBottom: 14,
                shadowColor: '#059669',
                shadowOffset: { width: 0, height: 6 },
                shadowOpacity: 0.16,
                shadowRadius: 12,
                elevation: 7,
              }}
            >
              <LinearGradient colors={['#DBEAFE', '#ECFDF5', '#D1FAE5']} style={{ paddingTop: 14, paddingBottom: 0 }}>
                {/* Current Question Ticket + Total Coaches Badge */}
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 10, paddingHorizontal: 12 }}>
                  <LinearGradient
                    colors={['#10B981', '#059669']}
                    style={{
                      paddingHorizontal: 20,
                      paddingVertical: 8,
                      borderRadius: 18,
                      borderWidth: 2.5,
                      borderColor: '#FFFFFF',
                    }}
                  >
                    <Text style={{ fontSize: String(currentChallenge.label).length > 10 ? 20 : 26, fontWeight: '900', color: '#FFFFFF', textAlign: 'center' }}>
                      {currentChallenge.label}
                    </Text>
                  </LinearGradient>
                  <View style={{ backgroundColor: '#FFFFFF', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 14, borderWidth: 1.5, borderColor: '#A7F3D0' }}>
                    <Text style={{ fontSize: 12, fontWeight: '900', color: '#065F46' }}>🚃 {coaches.length}</Text>
                  </View>
                </View>

                {/* Train Engine + Attached Number Wagons */}
                <ScrollView
                  ref={trainScrollRef}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ paddingHorizontal: 14, alignItems: 'flex-end', paddingBottom: 4 }}
                >
                  <Animated.View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'flex-end',
                      transform: [{ translateY: trainHop }, { translateX: trainChugX }],
                    }}
                  >
                    {/* Locomotive Engine */}
                    <View style={{ alignItems: 'center', marginRight: 2 }}>
                      <Text style={{ fontSize: 16, marginBottom: -4, marginLeft: -16 }}>💨</Text>
                      <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
                        {/* Front Nose + Chimney */}
                        <View style={{ alignItems: 'center' }}>
                          <View style={{ width: 12, height: 12, backgroundColor: '#1E293B', borderTopLeftRadius: 4, borderTopRightRadius: 4, marginBottom: -1 }} />
                          <View style={{ width: 32, height: 28, backgroundColor: '#EF4444', borderTopLeftRadius: 12, borderBottomLeftRadius: 6, borderWidth: 2, borderColor: '#B91C1C', justifyContent: 'center', alignItems: 'center' }}>
                            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#FDE047' }} />
                          </View>
                        </View>
                        {/* Cabin */}
                        <View style={{ width: 36, height: 42, backgroundColor: '#DC2626', borderTopLeftRadius: 8, borderTopRightRadius: 8, borderWidth: 2, borderColor: '#991B1B', alignItems: 'center', justifyContent: 'center', marginLeft: -2 }}>
                          <View style={{ width: 18, height: 14, borderRadius: 4, backgroundColor: '#BAE6FD', borderWidth: 1.5, borderColor: '#FFFFFF' }} />
                        </View>
                      </View>
                      {/* Engine Wheels */}
                      <View style={{ flexDirection: 'row', gap: 10, marginTop: -5 }}>
                        <View style={{ width: 15, height: 15, borderRadius: 8, backgroundColor: '#1F2937', borderWidth: 2.5, borderColor: '#FDE047' }} />
                        <View style={{ width: 15, height: 15, borderRadius: 8, backgroundColor: '#1F2937', borderWidth: 2.5, borderColor: '#FDE047' }} />
                      </View>
                    </View>

                    {/* Attached Number Coaches (Added proportionally to each solved value) */}
                    {coaches.map((coach, idx) => {
                      const wagonColors = [
                        { bg: '#F59E0B', border: '#B45309' },
                        { bg: '#3B82F6', border: '#1D4ED8' },
                        { bg: '#8B5CF6', border: '#6D28D9' },
                        { bg: '#EC4899', border: '#BE185D' },
                        { bg: '#10B981', border: '#047857' },
                      ];
                      const pal = wagonColors[idx % wagonColors.length];
                      return (
                        <View key={coach.id} style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
                          <View style={{ width: 6, height: 4, backgroundColor: '#475569', marginBottom: 14 }} />
                          <View style={{ alignItems: 'center' }}>
                            <View
                              style={{
                                minWidth: 38,
                                height: 34,
                                paddingHorizontal: 5,
                                borderRadius: 10,
                                backgroundColor: pal.bg,
                                borderWidth: 2,
                                borderColor: pal.border,
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                            >
                              <Text style={{ fontSize: coach.label >= 100 ? 11 : 14, fontWeight: '900', color: '#FFFFFF' }}>{coach.label}</Text>
                            </View>
                            <View style={{ flexDirection: 'row', gap: 8, marginTop: -5 }}>
                              <View style={{ width: 11, height: 11, borderRadius: 6, backgroundColor: '#1F2937', borderWidth: 2, borderColor: '#E5E7EB' }} />
                              <View style={{ width: 11, height: 11, borderRadius: 6, backgroundColor: '#1F2937', borderWidth: 2, borderColor: '#E5E7EB' }} />
                            </View>
                          </View>
                        </View>
                      );
                    })}

                    {/* Next Empty Wagon Slot */}
                    <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
                      <View style={{ width: 8, height: 4, backgroundColor: '#94A3B8', marginBottom: 14 }} />
                      <View style={{ alignItems: 'center' }}>
                        <View
                          style={{
                            width: 44,
                            height: 34,
                            borderRadius: 10,
                            backgroundColor: 'rgba(255,255,255,0.65)',
                            borderWidth: 2,
                            borderStyle: 'dashed',
                            borderColor: '#059669',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <Text style={{ fontSize: 16, fontWeight: '900', color: '#059669' }}>?</Text>
                        </View>
                        <View style={{ flexDirection: 'row', gap: 10, marginTop: -5 }}>
                          <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: '#64748B', borderWidth: 2, borderColor: '#E2E8F0' }} />
                          <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: '#64748B', borderWidth: 2, borderColor: '#E2E8F0' }} />
                        </View>
                      </View>
                    </View>
                  </Animated.View>
                </ScrollView>

                {/* Railway Track */}
                <View style={{ height: 12, backgroundColor: '#64748B', borderTopWidth: 2, borderTopColor: '#CBD5E1', flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' }}>
                  {Array.from({ length: 14 }).map((_, i) => (
                    <View key={i} style={{ width: 10, height: 6, backgroundColor: '#78350F', borderRadius: 2 }} />
                  ))}
                </View>
              </LinearGradient>
            </View>

            <Text style={{ fontSize: 12, fontWeight: '800', color: '#5B4B8A', marginBottom: 10 }}>
              🎯 Cars Left: {remainingTargets.length} / {totalGoals || 1}
            </Text>

            <View
              style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: 10,
                width: '100%',
                maxWidth: 440,
              }}
            >
              {boardNumbers.map((num, idx) => {
                const isSolved = solvedNumbers.includes(num);
                const isWrong = wrongNumber === num;
                const btnPalettes = [
                  { bg: '#FFFFFF', border: '#A78BFA', bottom: '#7C3AED', text: '#4C1D95' },
                  { bg: '#FEF3C7', border: '#F59E0B', bottom: '#D97706', text: '#92400E' },
                  { bg: '#E0F2FE', border: '#38BDF8', bottom: '#0284C7', text: '#0C4A6E' },
                  { bg: '#FCE7F3', border: '#F472B6', bottom: '#DB2777', text: '#831843' },
                ];
                const pal = btnPalettes[idx % btnPalettes.length];
                return (
                  <TouchableOpacity
                    key={num}
                    onPress={() => handleNumberPress(num)}
                    disabled={isSolved}
                    activeOpacity={0.8}
                    style={{
                      width: tileWidth,
                      height: tileWidth,
                      borderRadius: 18,
                      backgroundColor: isSolved ? '#D1FAE5' : isWrong ? '#FEE2E2' : pal.bg,
                      borderWidth: 2.5,
                      borderColor: isSolved ? '#10B981' : isWrong ? '#EF4444' : pal.border,
                      borderBottomWidth: isSolved ? 2.5 : 6,
                      borderBottomColor: isSolved ? '#059669' : isWrong ? '#DC2626' : pal.bottom,
                      justifyContent: 'center',
                      alignItems: 'center',
                      shadowColor: '#6D28D9',
                      shadowOffset: { width: 0, height: 3 },
                      shadowOpacity: isSolved ? 0.05 : 0.16,
                      shadowRadius: 5,
                      elevation: isSolved ? 1 : 5,
                    }}
                  >
                    <Text style={{ fontSize: num >= 100 ? 18 : 22, fontWeight: '900', color: isSolved ? '#059669' : isWrong ? '#B91C1C' : pal.text }}>
                      {isSolved ? '✓' : num}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>

          <GameEndOverlay
            visible={gameCompleted}
            won={remainingTargets.length === 0}
            level={level}
            score={`${score}/${totalGoals || 1}`}
            emoji={remainingTargets.length === 0 ? '🚂🎉' : '🧮'}
            statsText={`Lives Left: ${Math.max(0, lives)}`}
            subtitle={remainingTargets.length === 0 ? 'All train cars coupled cleanly!' : 'Take your time solving each number car!'}
            onNextLevel={() => startLevel(level + 1)}
            onJumpToLevel={(lv) => startLevel(lv)}
            onReplay={() => startLevel(level)}
            onExit={handleClose}
            accentColors={['#10B981', '#059669']}
          />
        </View>
      </LinearGradient>
    </View>
  );
};

// ==========================================
// 4. COLOR LAB & THEORY GAME (Ages 1–12, 50 Levels)
// ==========================================
const ColorMatchGame = ({ onClose, onGameComplete, initialLevel = 1 }) => {
  const { width: winWidth } = useWindowDimensions();
  const [level, setLevel] = useState(initialLevel);
  const [score, setScore] = useState(0);
  const [gameCompleted, setGameCompleted] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const initialLives = initialLevel <= 10 ? 5 : initialLevel <= 22 ? 4 : 3;
  const [lives, setLives] = useState(initialLives);
  const [feedback, setFeedback] = useState(null); // null | 'correct' | 'wrong'
  const [wrongColor, setWrongColor] = useState(null);
  const [sparkle, setSparkle] = useState(null);
  const colorPulse = useRef(new Animated.Value(1)).current;
  const orbFloat = useRef(new Animated.Value(0)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const cardEnterAnim = useRef(new Animated.Value(1)).current;

  const gameCompletedRef = useRef(false);
  const levelRef = useRef(initialLevel);
  const scoreRef = useRef(0);
  const livesRef = useRef(initialLives);

  const ALL_COLORS = [
    { name: 'Red', hex: '#EF4444', emoji: '🔴' },
    { name: 'Blue', hex: '#3B82F6', emoji: '🔵' },
    { name: 'Green', hex: '#10B981', emoji: '🟢' },
    { name: 'Yellow', hex: '#FACC15', emoji: '🟡' },
    { name: 'Orange', hex: '#F97316', emoji: '🟠' },
    { name: 'Pink', hex: '#EC4899', emoji: '🩷' },
    { name: 'Purple', hex: '#8B5CF6', emoji: '🟣' },
    { name: 'Brown', hex: '#8B4513', emoji: '🟤' },
    { name: 'Cyan', hex: '#06B6D4', emoji: '🔷' },
    { name: 'Lime', hex: '#84CC16', emoji: '🟩' },
    { name: 'Coral', hex: '#FF7F50', emoji: '🪸' },
    { name: 'Magenta', hex: '#D946EF', emoji: '🟪' },
    { name: 'Gold', hex: '#EAB308', emoji: '🌟' },
    { name: 'Indigo', hex: '#4338CA', emoji: '🔮' },
  ];

  const MIXING_PUZZLES = [
    { title: '🔴 Red + 🟡 Yellow = ?', answer: 'Orange', hex: '#F97316', emoji: '🟠' },
    { title: '🔵 Blue + 🟡 Yellow = ?', answer: 'Green', hex: '#10B981', emoji: '🟢' },
    { title: '🔴 Red + 🔵 Blue = ?', answer: 'Purple', hex: '#8B5CF6', emoji: '🟣' },
    { title: '🔴 Red + ⚪ White = ?', answer: 'Pink', hex: '#EC4899', emoji: '🩷' },
    { title: '🟢 Green + 🔵 Blue = ?', answer: 'Cyan', hex: '#06B6D4', emoji: '🔷' },
    { title: '🟣 Purple + 🩷 Pink = ?', answer: 'Magenta', hex: '#D946EF', emoji: '🟪' },
    { title: '🔵 Blue + 🟣 Purple = ?', answer: 'Indigo', hex: '#4338CA', emoji: '🔮' },
    { title: '🟢 Green + 🟡 Yellow = ?', answer: 'Lime', hex: '#84CC16', emoji: '🟩' },
  ];

  const THEORY_PUZZLES = [
    { title: 'Complementary to BLUE?', answer: 'Orange', prompt: 'Opposite on the Color Wheel!' },
    { title: 'Complementary to RED?', answer: 'Green', prompt: 'Opposite on the Color Wheel!' },
    { title: 'Complementary to YELLOW?', answer: 'Purple', prompt: 'Opposite on the Color Wheel!' },
    { title: 'Which is a WARM color?', answer: 'Red', prompt: 'Warm vs Cool Color Theory!' },
    { title: 'Which is a COOL color?', answer: 'Cyan', prompt: 'Warm vs Cool Color Theory!' },
    { title: 'Primary Paint Color?', answer: 'Blue', prompt: 'Select a Primary Color!' },
    { title: 'Secondary Color?', answer: 'Green', prompt: 'Made from 2 primaries!' },
    { title: 'Warm Sunset Shade?', answer: 'Gold', prompt: 'Pick the warm shade!' },
  ];

  const buildQuestions = (lvl) => {
    const count = Math.min(10, 4 + Math.floor((lvl - 1) / 5));
    const list = [];

    for (let i = 0; i < count; i += 1) {
      if (lvl <= 22) {
        const subsetSize = lvl <= 10 ? Math.min(8, 3 + lvl) : ALL_COLORS.length;
        const subset = ALL_COLORS.slice(0, subsetSize);
        const target = subset[i % subset.length];
        const optCount = lvl <= 10 ? 4 : 6;
        const opts = pickDistinctItems(subset, target, optCount);
        list.push({
          mode: 'match',
          prompt: `Match the color ${target.name}!`,
          swatchHex: target.hex,
          title: `${target.emoji} ${target.name}`,
          answer: target.name,
          options: opts,
        });
      } else if (lvl <= 36) {
        const mix = MIXING_PUZZLES[(lvl + i) % MIXING_PUZZLES.length];
        const targetObj = ALL_COLORS.find((c) => c.name === mix.answer) || ALL_COLORS[0];
        const opts = pickDistinctItems(ALL_COLORS, targetObj, 4);
        list.push({
          mode: 'mix',
          prompt: 'Color Mixing Lab: What do these make?',
          swatchHex: null,
          title: mix.title,
          answer: targetObj.name,
          options: opts,
        });
      } else {
        const th = THEORY_PUZZLES[(lvl + i) % THEORY_PUZZLES.length];
        const targetObj = ALL_COLORS.find((c) => c.name === th.answer) || ALL_COLORS[0];
        let pool = ALL_COLORS;
        if (th.title.includes('WARM')) pool = [targetObj, ALL_COLORS[1], ALL_COLORS[2], ALL_COLORS[6], ALL_COLORS[8]];
        if (th.title.includes('COOL')) pool = [targetObj, ALL_COLORS[0], ALL_COLORS[3], ALL_COLORS[4], ALL_COLORS[12]];
        if (th.title.includes('Primary')) pool = [targetObj, ALL_COLORS[4], ALL_COLORS[6], ALL_COLORS[8], ALL_COLORS[9]];
        if (th.title.includes('Secondary')) pool = [targetObj, ALL_COLORS[0], ALL_COLORS[1], ALL_COLORS[3], ALL_COLORS[12]];
        const opts = pickDistinctItems(pool, targetObj, 4);
        list.push({
          mode: 'theory',
          prompt: th.prompt,
          swatchHex: null,
          title: th.title,
          answer: targetObj.name,
          options: opts,
        });
      }
    }
    return list;
  };

  const startLevel = (newLvl) => {
    const safeLvl = Math.min(MAX_GAME_LEVEL, Math.max(1, newLvl));
    levelRef.current = safeLvl;
    setLevel(safeLvl);
    const built = buildQuestions(safeLvl);
    setQuestions(built);
    setCurrentIndex(0);
    setFeedback(null);
    setWrongColor(null);
    setSparkle(null);
    scoreRef.current = 0;
    setScore(0);
    const newLives = safeLvl <= 10 ? 5 : safeLvl <= 22 ? 4 : 3;
    livesRef.current = newLives;
    setLives(newLives);
    gameCompletedRef.current = false;
    setGameCompleted(false);
  };

  useEffect(() => {
    startLevel(initialLevel);
    const floatLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(orbFloat, { toValue: -7, duration: 1100, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(orbFloat, { toValue: 7, duration: 1100, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    );
    floatLoop.start();
    return () => floatLoop.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialLevel]);

  const currentQ = questions[currentIndex];

  const handleColorPress = (colorName) => {
    if (gameCompletedRef.current || !currentQ || feedback === 'correct') return;
    if (colorName === currentQ.answer) {
      triggerHaptic('impactLight');
      setFeedback('correct');
      setWrongColor(null);
      setSparkle(`✨ ${colorName}! 🎨`);
      const newScore = scoreRef.current + 1;
      scoreRef.current = newScore;
      setScore(newScore);

      Animated.sequence([
        Animated.spring(colorPulse, { toValue: 1.22, friction: 3, tension: 120, useNativeDriver: true }),
        Animated.spring(colorPulse, { toValue: 1, friction: 4, tension: 70, useNativeDriver: true }),
      ]).start();

      setTimeout(() => {
        setFeedback(null);
        setSparkle(null);
        if (currentIndex < questions.length - 1) {
          cardEnterAnim.setValue(0.82);
          setCurrentIndex((prev) => prev + 1);
          Animated.spring(cardEnterAnim, { toValue: 1, friction: 5, tension: 90, useNativeDriver: true }).start();
        } else {
          gameCompletedRef.current = true;
          setGameCompleted(true);
          triggerHaptic('notificationSuccess');
          if (onGameComplete) onGameComplete('Color Match', true, levelRef.current);
        }
      }, 420);
    } else {
      triggerHaptic('notificationWarning');
      setFeedback('wrong');
      setWrongColor(colorName);
      Animated.sequence([
        Animated.timing(shakeAnim, { toValue: 10, duration: 60, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -10, duration: 60, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 7, duration: 60, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 0, duration: 60, useNativeDriver: true }),
      ]).start();
      setTimeout(() => {
        setFeedback(null);
        setWrongColor(null);
      }, 500);

      const newLives = livesRef.current - 1;
      livesRef.current = Math.max(0, newLives);
      setLives(Math.max(0, newLives));
      if (newLives <= 0) {
        gameCompletedRef.current = true;
        setGameCompleted(true);
        triggerHaptic('notificationError');
        if (onGameComplete) onGameComplete('Color Match', false, levelRef.current);
      }
    }
  };

  const handleClose = () => {
    SoundHelper.stop();
    if (onClose) onClose();
  };

  const optionWidth = Math.min(168, Math.max(122, Math.floor((Math.min(420, winWidth - 48) - 14) / 2)));

  return (
    <View style={styles.gameFullscreenLayer}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />
      <LinearGradient
        colors={['#ECE4FF', '#FFF1F2', '#F5F3FF']}
        style={[styles.gameModalContent, { backgroundColor: '#ECE4FF' }]}
      >
        <View style={styles.gameModalContentInner}>
          <GameInPlayHeader
            onBack={handleClose}
            level={level}
            score={`${score}/${questions.length || 1}`}
            lives={lives}
            subtitle="🎨 Color Lab & Theory"
            accentColor="#EA580C"
          />

          <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 16, alignItems: 'center', justifyContent: 'center' }} showsVerticalScrollIndicator={false}>
            {currentQ ? (
              <>
                {/* Animated Status Banner */}
                <View
                  style={{
                    backgroundColor: feedback === 'correct' ? '#ECFDF5' : feedback === 'wrong' ? '#FFF1F2' : '#FFFFFF',
                    borderRadius: 18,
                    paddingVertical: 9,
                    paddingHorizontal: 16,
                    borderWidth: 1.5,
                    borderColor: feedback === 'correct' ? '#6EE7B7' : feedback === 'wrong' ? '#FDA4AF' : '#FED7AA',
                    marginBottom: 12,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 13.5,
                      fontWeight: '800',
                      color: feedback === 'correct' ? '#047857' : feedback === 'wrong' ? '#BE123C' : '#9A3412',
                      textAlign: 'center',
                    }}
                  >
                    {feedback === 'correct'
                      ? sparkle || '✨ Great Match!'
                      : feedback === 'wrong'
                        ? '🙈 Oops! Try another color!'
                        : currentQ.prompt}
                  </Text>
                </View>

                {/* Progress Dots */}
                <View style={{ flexDirection: 'row', gap: 6, marginBottom: 16 }}>
                  {questions.map((_, i) => (
                    <View
                      key={`dot-${i}`}
                      style={{
                        width: i === currentIndex ? 22 : 9,
                        height: 9,
                        borderRadius: 5,
                        backgroundColor: i < currentIndex ? '#10B981' : i === currentIndex ? '#EA580C' : '#E2E8F0',
                      }}
                    />
                  ))}
                </View>

                {/* Floating 3D Glossy Target Swatch & Card */}
                <Animated.View
                  style={{
                    transform: [
                      { translateY: orbFloat },
                      { translateX: shakeAnim },
                      { scale: Animated.multiply(colorPulse, cardEnterAnim) },
                    ],
                    alignItems: 'center',
                    marginBottom: 22,
                  }}
                >
                  {currentQ.swatchHex ? (
                    <View
                      style={{
                        width: 118,
                        height: 118,
                        borderRadius: 59,
                        backgroundColor: currentQ.swatchHex,
                        borderWidth: 5,
                        borderColor: '#FFFFFF',
                        shadowColor: currentQ.swatchHex,
                        shadowOffset: { width: 0, height: 8 },
                        shadowOpacity: 0.35,
                        shadowRadius: 14,
                        elevation: 10,
                        marginBottom: 12,
                        justifyContent: 'center',
                        alignItems: 'center',
                      }}
                    >
                      {/* Glossy 3D Highlight */}
                      <View
                        style={{
                          position: 'absolute',
                          top: 12,
                          left: 20,
                          width: 34,
                          height: 18,
                          borderRadius: 12,
                          backgroundColor: 'rgba(255,255,255,0.48)',
                          transform: [{ rotate: '-22deg' }],
                        }}
                      />
                    </View>
                  ) : null}
                  <View
                    style={{
                      backgroundColor: '#FFFFFF',
                      paddingHorizontal: 24,
                      paddingVertical: 13,
                      borderRadius: 22,
                      borderWidth: 2,
                      borderColor: '#FDBA74',
                      borderBottomWidth: 5,
                      borderBottomColor: '#FB923C',
                      maxWidth: Math.min(360, winWidth - 44),
                      shadowColor: '#EA580C',
                      shadowOffset: { width: 0, height: 4 },
                      shadowOpacity: 0.12,
                      shadowRadius: 8,
                      elevation: 4,
                    }}
                  >
                    <Text style={{ fontSize: currentQ.swatchHex ? 23 : 20, fontWeight: '900', color: '#1F2937', textAlign: 'center' }}>
                      {currentQ.title}
                    </Text>
                  </View>
                </Animated.View>

                {/* 3D Glossy Color Option Cards */}
                <Animated.View
                  style={{
                    flexDirection: 'row',
                    flexWrap: 'wrap',
                    justifyContent: 'center',
                    gap: 12,
                    maxWidth: 420,
                    transform: [{ scale: cardEnterAnim }],
                  }}
                >
                  {currentQ.options.map((color) => {
                    const isWrong = wrongColor === color.name;
                    return (
                      <TouchableOpacity
                        key={color.name}
                        onPress={() => handleColorPress(color.name)}
                        activeOpacity={0.8}
                        style={{
                          width: optionWidth,
                          minHeight: 86,
                          borderRadius: 22,
                          backgroundColor: color.hex,
                          borderWidth: 3,
                          borderColor: isWrong ? '#EF4444' : '#FFFFFF',
                          borderBottomWidth: 7,
                          borderBottomColor: 'rgba(0,0,0,0.22)',
                          justifyContent: 'center',
                          alignItems: 'center',
                          padding: 10,
                          opacity: isWrong ? 0.65 : 1,
                          shadowColor: color.hex,
                          shadowOffset: { width: 0, height: 5 },
                          shadowOpacity: 0.28,
                          shadowRadius: 8,
                          elevation: 7,
                        }}
                      >
                        <View
                          style={{
                            position: 'absolute',
                            top: 6,
                            left: 14,
                            right: 14,
                            height: 10,
                            borderRadius: 6,
                            backgroundColor: 'rgba(255,255,255,0.28)',
                          }}
                        />
                        <Text style={{ fontSize: 24 }}>{color.emoji}</Text>
                        <Text
                          style={{
                            fontSize: 15,
                            fontWeight: '900',
                            color: '#FFFFFF',
                            marginTop: 2,
                            textShadowColor: 'rgba(0,0,0,0.35)',
                            textShadowOffset: { width: 0, height: 1 },
                            textShadowRadius: 3,
                          }}
                        >
                          {color.name}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </Animated.View>
              </>
            ) : null}
          </ScrollView>

          <GameEndOverlay
            visible={gameCompleted}
            won={score >= (questions.length || 1)}
            level={level}
            score={`${score}/${questions.length || 1}`}
            emoji={score >= (questions.length || 1) ? '🎨🌈' : '🎨'}
            statsText={`Lives Left: ${Math.max(0, lives)}`}
            subtitle={score >= (questions.length || 1) ? 'Amazing eye for colors and mixing!' : 'Keep exploring colors and wheel pairs!'}
            onNextLevel={() => startLevel(level + 1)}
            onJumpToLevel={(lv) => startLevel(lv)}
            onReplay={() => startLevel(level)}
            onExit={handleClose}
            accentColors={['#F97316', '#EA580C']}
          />
        </View>
      </LinearGradient>
    </View>
  );
};

// ==========================================
// 5. WILDLIFE & ANIMAL EXPLORER GAME (Ages 1–12, 50 Levels)
// ==========================================
const AnimalShadowGame = ({ onClose, onGameComplete, initialLevel = 1 }) => {
  const { width: winWidth } = useWindowDimensions();
  const [level, setLevel] = useState(initialLevel);
  const [score, setScore] = useState(0);
  const [gameCompleted, setGameCompleted] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const initialLives = initialLevel <= 10 ? 5 : initialLevel <= 22 ? 4 : 3;
  const [lives, setLives] = useState(initialLives);

  const gameCompletedRef = useRef(false);
  const levelRef = useRef(initialLevel);
  const scoreRef = useRef(0);
  const livesRef = useRef(initialLives);

  const BASIC_ANIMALS = [
    { name: 'Lion', emoji: '🦁' },
    { name: 'Elephant', emoji: '🐘' },
    { name: 'Monkey', emoji: '🐒' },
    { name: 'Tiger', emoji: '🐯' },
    { name: 'Bear', emoji: '🐻' },
    { name: 'Fox', emoji: '🦊' },
    { name: 'Panda', emoji: '🐼' },
    { name: 'Giraffe', emoji: '🦒' },
    { name: 'Zebra', emoji: '🦓' },
    { name: 'Deer', emoji: '🦌' },
    { name: 'Rabbit', emoji: '🐰' },
    { name: 'Owl', emoji: '🦉' },
    { name: 'Dolphin', emoji: '🐬' },
    { name: 'Penguin', emoji: '🐧' },
  ];

  const JUNIOR_ANIMAL_QUIZ = [
    { prompt: 'Which baby animal is called a CUB?', clue: '🐾 Baby Animal', answer: 'Lion', emoji: '🦁' },
    { prompt: 'Which baby animal hatches as a TADPOLE?', clue: '💧 Pond Life', answer: 'Frog', emoji: '🐸' },
    { prompt: 'Which animal says "MOO" on the farm?', clue: '🌾 Farm Friends', answer: 'Cow', emoji: '🐄' },
    { prompt: 'Which animal loves eating bamboo?', clue: '🎋 Bamboo Lover', answer: 'Panda', emoji: '🐼' },
    { prompt: 'Which bird wakes up at NIGHT?', clue: '🌙 Hoot Hoot!', answer: 'Owl', emoji: '🦉' },
    { prompt: 'Which animal has the longest neck?', clue: '🌿 Tall Trees', answer: 'Giraffe', emoji: '🦒' },
    { prompt: 'Which black-and-white animal has stripes?', clue: '🏁 Savanna', answer: 'Zebra', emoji: '🦓' },
    { prompt: 'Which animal swings smoothly from trees?', clue: '🍌 Jungle', answer: 'Monkey', emoji: '🐒' },
  ];

  const HABITAT_SCIENCE = [
    { prompt: 'Fastest land mammal (up to 110 km/h)?', clue: '⚡ Speed King', answer: 'Cheetah', options: [{ name: 'Cheetah', emoji: '🐆' }, { name: 'Tiger', emoji: '🐯' }, { name: 'Zebra', emoji: '🦓' }, { name: 'Wolf', emoji: '🐺' }] },
    { prompt: 'Bird built to dive in icy Antarctica?', clue: '❄️ South Pole', answer: 'Penguin', options: [{ name: 'Penguin', emoji: '🐧' }, { name: 'Owl', emoji: '🦉' }, { name: 'Duck', emoji: '🦆' }, { name: 'Eagle', emoji: '🦅' }] },
    { prompt: 'Ocean creature with 3 hearts?', clue: '🌊 Deep Sea', answer: 'Octopus', options: [{ name: 'Octopus', emoji: '🐙' }, { name: 'Dolphin', emoji: '🐬' }, { name: 'Shark', emoji: '🦈' }, { name: 'Crab', emoji: '🦀' }] },
    { prompt: 'Clever ocean mammal that uses echolocation?', clue: '🌊 Marine Sonar', answer: 'Dolphin', options: [{ name: 'Dolphin', emoji: '🐬' }, { name: 'Turtle', emoji: '🐢' }, { name: 'Frog', emoji: '🐸' }, { name: 'Seal', emoji: '🦭' }] },
    { prompt: 'Desert animal that stores fat in its hump?', clue: '🏜️ Sand Dunes', answer: 'Camel', options: [{ name: 'Camel', emoji: '🐪' }, { name: 'Deer', emoji: '🦌' }, { name: 'Horse', emoji: '🐴' }, { name: 'Bear', emoji: '🐻' }] },
    { prompt: 'Marsupial that carries its joey in a pouch?', clue: '🦘 Outback', answer: 'Kangaroo', options: [{ name: 'Kangaroo', emoji: '🦘' }, { name: 'Rabbit', emoji: '🐰' }, { name: 'Fox', emoji: '🦊' }, { name: 'Panda', emoji: '🐼' }] },
  ];

  const BIOLOGY_QUIZ = [
    { prompt: 'Cold-blooded reptile with a protective carapace shell?', clue: '🧬 Zoology Class', answer: 'Turtle', options: [{ name: 'Turtle', emoji: '🐢' }, { name: 'Whale', emoji: '🐋' }, { name: 'Bat', emoji: '🦇' }, { name: 'Penguin', emoji: '🐧' }] },
    { prompt: 'Only mammal capable of sustained powered flight?', clue: '🧬 Mammalia', answer: 'Bat', options: [{ name: 'Bat', emoji: '🦇' }, { name: 'Owl', emoji: '🦉' }, { name: 'Eagle', emoji: '🦅' }, { name: 'Bee', emoji: '🐝' }] },
    { prompt: 'Amphibian that breathes through both lungs and moist skin?', clue: '🧬 Amphibia', answer: 'Frog', options: [{ name: 'Frog', emoji: '🐸' }, { name: 'Lizard', emoji: '🦎' }, { name: 'Shark', emoji: '🦈' }, { name: 'Crab', emoji: '🦀' }] },
    { prompt: 'Primary pollinator essential for flowering ecosystems?', clue: '🌻 Ecology', answer: 'Honeybee', options: [{ name: 'Honeybee', emoji: '🐝' }, { name: 'Ant', emoji: '🐜' }, { name: 'Spider', emoji: '🕷️' }, { name: 'Snail', emoji: '🐌' }] },
    { prompt: 'Largest animal ever known to live on Earth?', clue: '🐋 Marine Biology', answer: 'Blue Whale', options: [{ name: 'Blue Whale', emoji: '🐋' }, { name: 'Elephant', emoji: '🐘' }, { name: 'Giraffe', emoji: '🦒' }, { name: 'Hippo', emoji: '🦛' }] },
    { prompt: 'Top apex predator maintaining savanna balance?', clue: '🌿 Food Web', answer: 'Lion', options: [{ name: 'Lion', emoji: '🦁' }, { name: 'Deer', emoji: '🦌' }, { name: 'Zebra', emoji: '🦓' }, { name: 'Cow', emoji: '🐄' }] },
  ];

  const buildQuestions = (lvl) => {
    const count = Math.min(10, 4 + Math.floor((lvl - 1) / 5));
    const list = [];
    for (let i = 0; i < count; i += 1) {
      if (lvl <= 10) {
        const subset = BASIC_ANIMALS.slice(0, Math.min(BASIC_ANIMALS.length, 4 + lvl));
        const target = subset[i % subset.length];
        const opts = pickDistinctItems(subset, target, lvl <= 3 ? 3 : 4);
        list.push({ prompt: 'Which animal is this?', displayEmoji: target.emoji, clue: null, answer: target.name, options: opts });
      } else if (lvl <= 22) {
        const item = JUNIOR_ANIMAL_QUIZ[(lvl + i) % JUNIOR_ANIMAL_QUIZ.length];
        const target = { name: item.answer, emoji: item.emoji };
        const extra = BASIC_ANIMALS.filter((a) => a.name !== item.answer);
        const opts = pickDistinctItems([target, ...extra], target, 4);
        list.push({ prompt: item.prompt, displayEmoji: null, clue: item.clue, answer: item.answer, options: opts });
      } else if (lvl <= 36) {
        const q = HABITAT_SCIENCE[(lvl + i) % HABITAT_SCIENCE.length];
        list.push({ prompt: q.prompt, displayEmoji: null, clue: q.clue, answer: q.answer, options: [...q.options].sort(() => Math.random() - 0.5) });
      } else {
        const q = BIOLOGY_QUIZ[(lvl + i) % BIOLOGY_QUIZ.length];
        list.push({ prompt: q.prompt, displayEmoji: null, clue: q.clue, answer: q.answer, options: [...q.options].sort(() => Math.random() - 0.5) });
      }
    }
    return list;
  };

  const startLevel = (newLvl) => {
    const safeLvl = Math.min(MAX_GAME_LEVEL, Math.max(1, newLvl));
    levelRef.current = safeLvl;
    setLevel(safeLvl);
    setQuestions(buildQuestions(safeLvl));
    setCurrentIndex(0);
    scoreRef.current = 0;
    setScore(0);
    const newLives = safeLvl <= 10 ? 5 : safeLvl <= 22 ? 4 : 3;
    livesRef.current = newLives;
    setLives(newLives);
    gameCompletedRef.current = false;
    setGameCompleted(false);
  };

  useEffect(() => {
    startLevel(initialLevel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialLevel]);

  const currentQ = questions[currentIndex];

  const handleAnimalSelect = (selectedAnimal) => {
    if (gameCompletedRef.current || !currentQ) return;
    if (selectedAnimal === currentQ.answer) {
      triggerHaptic('impactLight');
      const newScore = scoreRef.current + 1;
      scoreRef.current = newScore;
      setScore(newScore);
      if (currentIndex < questions.length - 1) {
        setCurrentIndex(currentIndex + 1);
      } else {
        gameCompletedRef.current = true;
        setGameCompleted(true);
        triggerHaptic('notificationSuccess');
        if (onGameComplete) onGameComplete('Animal Shadow', true, levelRef.current);
      }
    } else {
      triggerHaptic('notificationWarning');
      const newLives = livesRef.current - 1;
      livesRef.current = Math.max(0, newLives);
      setLives(Math.max(0, newLives));
      if (newLives <= 0) {
        gameCompletedRef.current = true;
        setGameCompleted(true);
        triggerHaptic('notificationError');
        if (onGameComplete) onGameComplete('Animal Shadow', false, levelRef.current);
      }
    }
  };

  const handleClose = () => {
    SoundHelper.stop();
    if (onClose) onClose();
  };

  const optionWidth = Math.min(176, Math.max(122, Math.floor((Math.min(420, winWidth - 44) - 14) / 2)));

  return (
    <View style={styles.gameFullscreenLayer}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />
      <LinearGradient
        colors={['#ECE4FF', '#ECFDF5', '#FEF9C3']}
        style={[styles.gameModalContent, { backgroundColor: '#ECE4FF' }]}
      >
        <View style={styles.gameModalContentInner}>
          <GameInPlayHeader
            onBack={handleClose}
            level={level}
            score={`${score}/${questions.length || 1}`}
            lives={lives}
            subtitle="🦁 Wildlife & Zoology"
            accentColor="#16A34A"
          />

          <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 18, alignItems: 'center', justifyContent: 'center' }} showsVerticalScrollIndicator={false}>
            {currentQ ? (
              <>
                <View style={{ backgroundColor: '#FFFFFF', borderRadius: 22, padding: 18, width: '100%', maxWidth: 420, alignItems: 'center', marginBottom: 22, borderWidth: 2, borderColor: '#BBF7D0', shadowColor: '#16A34A', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 10, elevation: 5 }}>
                  {currentQ.clue ? (
                    <View style={{ backgroundColor: '#DCFCE7', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12, marginBottom: 8 }}>
                      <Text style={{ fontSize: 11, fontWeight: '800', color: '#15803D' }}>{currentQ.clue}</Text>
                    </View>
                  ) : null}
                  {currentQ.displayEmoji ? (
                    <View style={{ width: 118, height: 118, borderRadius: 59, backgroundColor: '#F3EEFF', justifyContent: 'center', alignItems: 'center', marginBottom: 10, borderWidth: 3, borderColor: '#DDD6FE' }}>
                      <Text style={{ fontSize: 64 }}>{currentQ.displayEmoji}</Text>
                    </View>
                  ) : null}
                  <Text style={{ fontSize: currentQ.displayEmoji ? 17 : 18, fontWeight: '900', color: '#1F2937', textAlign: 'center', lineHeight: 24 }}>
                    {currentQ.prompt}
                  </Text>
                </View>

                <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12, maxWidth: 420 }}>
                  {currentQ.options.map((animal) => (
                    <TouchableOpacity
                      key={animal.name}
                      onPress={() => handleAnimalSelect(animal.name)}
                      activeOpacity={0.82}
                      style={{
                        width: optionWidth,
                        minHeight: 96,
                        borderRadius: 22,
                        backgroundColor: '#FFFFFF',
                        borderWidth: 2,
                        borderColor: '#C4B5FD',
                        justifyContent: 'center',
                        alignItems: 'center',
                        padding: 12,
                        shadowColor: '#6D28D9',
                        shadowOffset: { width: 0, height: 4 },
                        shadowOpacity: 0.12,
                        shadowRadius: 8,
                        elevation: 5,
                      }}
                    >
                      <Text style={{ fontSize: 38, marginBottom: 4 }}>{animal.emoji}</Text>
                      <Text style={{ fontSize: 15, fontWeight: '900', color: '#374151', textAlign: 'center' }} numberOfLines={1}>
                        {animal.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            ) : null}
          </ScrollView>

          <GameEndOverlay
            visible={gameCompleted}
            won={score >= (questions.length || 1)}
            level={level}
            score={`${score}/${questions.length || 1}`}
            emoji={score >= (questions.length || 1) ? '🦁🌿' : '🐾'}
            statsText={`Lives Left: ${Math.max(0, lives)}`}
            subtitle={score >= (questions.length || 1) ? 'Wildlife explorer badge earned!' : 'Read the animal clue closely and try again!'}
            onNextLevel={() => startLevel(level + 1)}
            onJumpToLevel={(lv) => startLevel(lv)}
            onReplay={() => startLevel(level)}
            onExit={handleClose}
            accentColors={['#22C55E', '#16A34A']}
          />
        </View>
      </LinearGradient>
    </View>
  );
};

// ==========================================
// 6. SHAPE & GEOMETRY BUILDER PRO (Ages 1–12, 50 Levels)
// ==========================================
const ShapeBuilderGame = ({ onClose, onGameComplete, initialLevel = 1 }) => {
  const { width: winWidth } = useWindowDimensions();
  const [level, setLevel] = useState(initialLevel);
  const [score, setScore] = useState(0);
  const [gameCompleted, setGameCompleted] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const initialLives = initialLevel <= 10 ? 5 : initialLevel <= 22 ? 4 : 3;
  const [lives, setLives] = useState(initialLives);

  const gameCompletedRef = useRef(false);
  const levelRef = useRef(initialLevel);
  const scoreRef = useRef(0);
  const livesRef = useRef(initialLives);

  const ALL_SHAPES = [
    { name: 'Circle', emoji: '⭕', color: '#EF4444' },
    { name: 'Square', emoji: '⬛', color: '#06B6D4' },
    { name: 'Triangle', emoji: '🔺', color: '#3B82F6' },
    { name: 'Star', emoji: '⭐', color: '#F59E0B' },
    { name: 'Heart', emoji: '❤️', color: '#EC4899' },
    { name: 'Diamond', emoji: '💎', color: '#6366F1' },
    { name: 'Pentagon', emoji: '⬠', color: '#10B981' },
    { name: 'Hexagon', emoji: '⬡', color: '#F97316' },
    { name: 'Octagon', emoji: '🛑', color: '#8B5CF6' },
    { name: 'Crescent', emoji: '🌙', color: '#EAB308' },
  ];

  const SIDES_QUIZ = [
    { prompt: 'Which shape has 3 straight sides?', answer: 'Triangle', emoji: '📐' },
    { prompt: 'Which shape has 4 EQUAL sides & 4 right angles?', answer: 'Square', emoji: '🟪' },
    { prompt: 'Which shape has 0 corners and is completely round?', answer: 'Circle', emoji: '🔵' },
    { prompt: 'Which polygon has 5 sides (like a house)?', answer: 'Pentagon', emoji: '🏠' },
    { prompt: 'Which polygon has 6 sides (like a honeycomb)?', answer: 'Hexagon', emoji: '🍯' },
    { prompt: 'Which polygon has 8 sides (like a STOP sign)?', answer: 'Octagon', emoji: '🛑' },
  ];

  const ANGLES_QUIZ = [
    { prompt: 'Sum of all 3 interior angles in ANY triangle?', answer: '180°', options: ['90°', '180°', '270°', '360°'] },
    { prompt: 'How many degrees is one Right Angle (L-corner)?', answer: '90°', options: ['45°', '60°', '90°', '180°'] },
    { prompt: 'How many flat faces does a 3D Cube have?', answer: '6 Faces', options: ['4 Faces', '6 Faces', '8 Faces', '12 Faces'] },
    { prompt: 'Sum of interior angles of a Quadrilateral (Square)?', answer: '360°', options: ['180°', '270°', '360°', '540°'] },
    { prompt: 'An angle smaller than 90° is called?', answer: 'Acute', options: ['Acute', 'Obtuse', 'Reflex', 'Straight'] },
    { prompt: 'Lines that never cross are called?', answer: 'Parallel', options: ['Parallel', 'Vertical', 'Curved', 'Perpendicular'] },
  ];

  const FORMULA_QUIZ = [
    { prompt: 'Perimeter of a square with side = 6 cm?', answer: '24 cm', options: ['12 cm', '24 cm', '36 cm', '18 cm'] },
    { prompt: 'Area of rectangle: length 8 cm, width 5 cm?', answer: '40 cm²', options: ['13 cm²', '26 cm²', '40 cm²', '45 cm²'] },
    { prompt: 'Area of triangle: base 10 cm, height 6 cm?', answer: '30 cm²', options: ['16 cm²', '30 cm²', '60 cm²', '20 cm²'] },
    { prompt: 'Hypotenuse of right triangle with legs 3 & 4?', answer: '5', options: ['5', '6', '7', '12'] },
    { prompt: 'Circumference formula for a circle of radius r?', answer: '2πr', options: ['πr²', '2πr', '4πr', 'πr'] },
    { prompt: 'Volume of cube with edge length 3 units?', answer: '27', options: ['9', '18', '27', '36'] },
  ];

  const buildQuestions = (lvl) => {
    const count = Math.min(10, 4 + Math.floor((lvl - 1) / 5));
    const list = [];
    for (let i = 0; i < count; i += 1) {
      if (lvl <= 10) {
        const subset = ALL_SHAPES.slice(0, Math.min(ALL_SHAPES.length, 3 + lvl));
        const target = subset[i % subset.length];
        const opts = pickDistinctItems(subset, target, lvl <= 3 ? 3 : 4).map((s) => ({
          label: s.name,
          emoji: s.emoji,
          color: s.color,
        }));
        list.push({ prompt: `Find the ${target.name}!`, bigEmoji: target.emoji, answer: target.name, options: opts });
      } else if (lvl <= 22) {
        const q = SIDES_QUIZ[(lvl + i) % SIDES_QUIZ.length];
        const targetShape = ALL_SHAPES.find((s) => s.name === q.answer) || ALL_SHAPES[0];
        const opts = pickDistinctItems(ALL_SHAPES, targetShape, 4).map((s) => ({
          label: s.name,
          emoji: s.emoji,
          color: s.color,
        }));
        list.push({ prompt: q.prompt, bigEmoji: q.emoji, answer: q.answer, options: opts });
      } else if (lvl <= 36) {
        const q = ANGLES_QUIZ[(lvl + i) % ANGLES_QUIZ.length];
        const opts = [...q.options].sort(() => Math.random() - 0.5).map((label) => ({ label, emoji: '📐', color: '#2563EB' }));
        list.push({ prompt: q.prompt, bigEmoji: '📐', answer: q.answer, options: opts });
      } else {
        const q = FORMULA_QUIZ[(lvl + i) % FORMULA_QUIZ.length];
        const opts = [...q.options].sort(() => Math.random() - 0.5).map((label) => ({ label, emoji: '📏', color: '#7C3AED' }));
        list.push({ prompt: q.prompt, bigEmoji: '📏', answer: q.answer, options: opts });
      }
    }
    return list;
  };

  const startLevel = (newLvl) => {
    const safeLvl = Math.min(MAX_GAME_LEVEL, Math.max(1, newLvl));
    levelRef.current = safeLvl;
    setLevel(safeLvl);
    setQuestions(buildQuestions(safeLvl));
    setCurrentIndex(0);
    scoreRef.current = 0;
    setScore(0);
    const newLives = safeLvl <= 10 ? 5 : safeLvl <= 22 ? 4 : 3;
    livesRef.current = newLives;
    setLives(newLives);
    gameCompletedRef.current = false;
    setGameCompleted(false);
  };

  useEffect(() => {
    startLevel(initialLevel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialLevel]);

  const currentQ = questions[currentIndex];

  const handleShapePress = (chosenLabel) => {
    if (gameCompletedRef.current || !currentQ) return;
    if (chosenLabel === currentQ.answer) {
      triggerHaptic('impactLight');
      const newScore = scoreRef.current + 1;
      scoreRef.current = newScore;
      setScore(newScore);
      if (currentIndex < questions.length - 1) {
        setCurrentIndex(currentIndex + 1);
      } else {
        gameCompletedRef.current = true;
        setGameCompleted(true);
        triggerHaptic('notificationSuccess');
        if (onGameComplete) onGameComplete('Shape Builder', true, levelRef.current);
      }
    } else {
      triggerHaptic('notificationWarning');
      const newLives = livesRef.current - 1;
      livesRef.current = Math.max(0, newLives);
      setLives(Math.max(0, newLives));
      if (newLives <= 0) {
        gameCompletedRef.current = true;
        setGameCompleted(true);
        triggerHaptic('notificationError');
        if (onGameComplete) onGameComplete('Shape Builder', false, levelRef.current);
      }
    }
  };

  const handleClose = () => {
    SoundHelper.stop();
    if (onClose) onClose();
  };

  const optionWidth = Math.min(176, Math.max(122, Math.floor((Math.min(420, winWidth - 44) - 14) / 2)));

  return (
    <View style={styles.gameFullscreenLayer}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />
      <LinearGradient
        colors={['#ECE4FF', '#EFF6FF', '#F5F3FF']}
        style={[styles.gameModalContent, { backgroundColor: '#ECE4FF' }]}
      >
        <View style={styles.gameModalContentInner}>
          <GameInPlayHeader
            onBack={handleClose}
            level={level}
            score={`${score}/${questions.length || 1}`}
            lives={lives}
            subtitle="🔷 Geometry & Shapes"
            accentColor="#2563EB"
          />

          <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 18, alignItems: 'center', justifyContent: 'center' }} showsVerticalScrollIndicator={false}>
            {currentQ ? (
              <>
                <View style={{ backgroundColor: '#FFFFFF', borderRadius: 24, padding: 20, width: '100%', maxWidth: 420, alignItems: 'center', marginBottom: 22, borderWidth: 2, borderColor: '#BFDBFE', shadowColor: '#2563EB', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.14, shadowRadius: 10, elevation: 6 }}>
                  <Text style={{ fontSize: 52, marginBottom: 8 }}>{currentQ.bigEmoji}</Text>
                  <Text style={{ fontSize: 18, fontWeight: '900', color: '#1E3A8A', textAlign: 'center', lineHeight: 25 }}>
                    {currentQ.prompt}
                  </Text>
                </View>

                <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12, maxWidth: 420 }}>
                  {currentQ.options.map((opt) => (
                    <TouchableOpacity
                      key={opt.label}
                      onPress={() => handleShapePress(opt.label)}
                      activeOpacity={0.82}
                      style={{
                        width: optionWidth,
                        minHeight: 88,
                        borderRadius: 22,
                        backgroundColor: '#FFFFFF',
                        borderWidth: 2.5,
                        borderColor: opt.color || '#93C5FD',
                        justifyContent: 'center',
                        alignItems: 'center',
                        padding: 10,
                        shadowColor: '#1E40AF',
                        shadowOffset: { width: 0, height: 4 },
                        shadowOpacity: 0.12,
                        shadowRadius: 8,
                        elevation: 5,
                      }}
                    >
                      <Text style={{ fontSize: 30, marginBottom: 4 }}>{opt.emoji}</Text>
                      <Text style={{ fontSize: 15, fontWeight: '900', color: '#1F2937', textAlign: 'center' }} numberOfLines={1}>
                        {opt.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            ) : null}
          </ScrollView>

          <GameEndOverlay
            visible={gameCompleted}
            won={score >= (questions.length || 1)}
            level={level}
            score={`${score}/${questions.length || 1}`}
            emoji={score >= (questions.length || 1) ? '🔷📐' : '📏'}
            statsText={`Lives Left: ${Math.max(0, lives)}`}
            subtitle={score >= (questions.length || 1) ? 'Master of shapes, angles & geometry!' : 'Review the shape clue and try again!'}
            onNextLevel={() => startLevel(level + 1)}
            onJumpToLevel={(lv) => startLevel(lv)}
            onReplay={() => startLevel(level)}
            onExit={handleClose}
            accentColors={['#3B82F6', '#2563EB']}
          />
        </View>
      </LinearGradient>
    </View>
  );
};

// ==========================================
// 7. RHYMES, GRAMMAR & WORD ARTS QUIZ (Ages 1–12, 50 Levels)
// ==========================================
const WORD_EMOJIS = {
  Cat: '🐱', Bat: '🦇', Hat: '🎩', Mat: '🧘', Dog: '🐶', Log: '🪵',
  Frog: '🐸', Sun: '☀️', Run: '🏃', Bun: '🍞', Fun: '🎈', Book: '📖',
  Cook: '👨‍🍳', Tree: '🌳', Bee: '🐝', Red: '🔴', Bed: '🛏️', Big: '🐘',
  Pig: '🐷', Pen: '🖊️', Hen: '🐔', Star: '⭐', Car: '🚗', Cup: '🥤',
  Pup: '🐕', Bus: '🚌', Fish: '🐟', Fox: '🦊',
};

const RhymesQuizGame = ({ onClose, onGameComplete, initialLevel = 1 }) => {
  const { width: winWidth } = useWindowDimensions();
  const [level, setLevel] = useState(initialLevel);
  const [score, setScore] = useState(0);
  const [gameCompleted, setGameCompleted] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const initialLives = initialLevel <= 10 ? 5 : initialLevel <= 22 ? 4 : 3;
  const [lives, setLives] = useState(initialLives);

  const gameCompletedRef = useRef(false);
  const levelRef = useRef(initialLevel);
  const scoreRef = useRef(0);
  const livesRef = useRef(initialLives);

  const BASIC_RHYMES = [
    { word: 'Cat', correct: 'Bat', options: ['Bat', 'Sun', 'Cup', 'Dog'] },
    { word: 'Dog', correct: 'Log', options: ['Log', 'Cat', 'Pen', 'Bus'] },
    { word: 'Sun', correct: 'Run', options: ['Hat', 'Run', 'Pig', 'Book'] },
    { word: 'Book', correct: 'Cook', options: ['Tree', 'Star', 'Cook', 'Fish'] },
    { word: 'Tree', correct: 'Bee', options: ['Bee', 'Cup', 'Dog', 'Pen'] },
    { word: 'Red', correct: 'Bed', options: ['Bed', 'Sun', 'Cat', 'Log'] },
    { word: 'Big', correct: 'Pig', options: ['Pig', 'Hen', 'Book', 'Star'] },
    { word: 'Fun', correct: 'Bun', options: ['Bun', 'Cup', 'Mat', 'Fox'] },
    { word: 'Pen', correct: 'Hen', options: ['Hen', 'Bus', 'Tree', 'Dog'] },
    { word: 'Star', correct: 'Car', options: ['Car', 'Cup', 'Pig', 'Bed'] },
  ];

  const JUNIOR_LANGUAGE = [
    { prompt: 'Find the word that rhymes with TRAIN', title: '🚂 Train', answer: 'Brain', options: ['Brain', 'Cloud', 'Chair', 'Clock'] },
    { prompt: 'Find the word that rhymes with LIGHT', title: '💡 Light', answer: 'Night', options: ['Night', 'Green', 'Table', 'Apple'] },
    { prompt: 'Opposite word of HOT', title: '🔥 Hot', answer: 'Cold', options: ['Cold', 'Warm', 'Fast', 'Sweet'] },
    { prompt: 'Opposite word of GIANT', title: '🐘 Giant', answer: 'Tiny', options: ['Tiny', 'Heavy', 'High', 'Loud'] },
    { prompt: 'Find the word that rhymes with CAKE', title: '🎂 Cake', answer: 'Snake', options: ['Snake', 'Spoon', 'Grass', 'Stone'] },
    { prompt: 'Opposite word of BEGIN', title: '🏁 Begin', answer: 'Finish', options: ['Finish', 'Start', 'Jump', 'Laugh'] },
  ];

  const GRAMMAR_QUIZ = [
    { prompt: 'Identify the VERB in: "The rocket launches fast."', title: '🚀 Parts of Speech', answer: 'launches', options: ['rocket', 'launches', 'fast', 'The'] },
    { prompt: 'Pick the correct HOMOPHONE for "SEA" (ocean):', title: '🌊 Homophones', answer: 'See', options: ['See', 'Say', 'Saw', 'Sew'] },
    { prompt: 'Identify the ADJECTIVE in: "She wore a sparkling crown."', title: '👑 Describing Word', answer: 'sparkling', options: ['She', 'wore', 'sparkling', 'crown'] },
    { prompt: 'Correct plural form of "MOUSE"?', title: '🐭 Irregular Plural', answer: 'Mice', options: ['Mouses', 'Mice', 'Mices', 'Mouse'] },
    { prompt: 'Pick the correct PAST TENSE of "WRITE":', title: '✍️ Verb Tense', answer: 'Wrote', options: ['Writed', 'Wrote', 'Writing', 'Writes'] },
    { prompt: 'Pick the homophone matching a medieval soldier:', title: '⚔️ Homophones', answer: 'Knight', options: ['Night', 'Knight', 'Knit', 'Knot'] },
  ];

  const LITERARY_PRO = [
    { prompt: 'Meaning of the idiom "Break a leg!"?', title: '🎭 Idioms', answer: 'Good luck!', options: ['Good luck!', 'Run fast!', 'Be quiet!', 'Fall down!'] },
    { prompt: 'Prefix meaning "BEFORE" (as in ___view)?', title: '📚 Prefixes & Roots', answer: 'Pre-', options: ['Pre-', 'Re-', 'Un-', 'Dis-'] },
    { prompt: '"As brave as a lion" is what figure of speech?', title: '🦁 Literary Devices', answer: 'Simile', options: ['Simile', 'Metaphor', 'Rhyme', 'Noun'] },
    { prompt: 'Meaning of idiom "Once in a blue moon"?', title: '🌕 Idioms', answer: 'Very rarely', options: ['Every night', 'Very rarely', 'At noon', 'In winter'] },
    { prompt: 'Greek root "TELE" (telephone, telescope) means?', title: '🔭 Word Roots', answer: 'Far away', options: ['Small', 'Far away', 'Water', 'Sound'] },
    { prompt: 'Prefix meaning "AGAIN" (as in ___build)?', title: '🧱 Word Building', answer: 'Re-', options: ['Re-', 'Mis-', 'Sub-', 'Anti-'] },
  ];

  const buildQuestions = (lvl) => {
    const count = Math.min(10, 4 + Math.floor((lvl - 1) / 5));
    const list = [];
    for (let i = 0; i < count; i += 1) {
      if (lvl <= 10) {
        const item = BASIC_RHYMES[(lvl + i) % BASIC_RHYMES.length];
        list.push({
          prompt: `What rhymes with "${item.word}"?`,
          title: item.word,
          emoji: WORD_EMOJIS[item.word] || '🎵',
          answer: item.correct,
          options: [...item.options].sort(() => Math.random() - 0.5),
          showWordEmoji: true,
        });
      } else if (lvl <= 22) {
        const q = JUNIOR_LANGUAGE[(lvl + i) % JUNIOR_LANGUAGE.length];
        list.push({ prompt: q.prompt, title: q.title, emoji: '🎶', answer: q.answer, options: [...q.options].sort(() => Math.random() - 0.5), showWordEmoji: false });
      } else if (lvl <= 36) {
        const q = GRAMMAR_QUIZ[(lvl + i) % GRAMMAR_QUIZ.length];
        list.push({ prompt: q.prompt, title: q.title, emoji: '📝', answer: q.answer, options: [...q.options].sort(() => Math.random() - 0.5), showWordEmoji: false });
      } else {
        const q = LITERARY_PRO[(lvl + i) % LITERARY_PRO.length];
        list.push({ prompt: q.prompt, title: q.title, emoji: '📖', answer: q.answer, options: [...q.options].sort(() => Math.random() - 0.5), showWordEmoji: false });
      }
    }
    return list;
  };

  const startLevel = (newLvl) => {
    const safeLvl = Math.min(MAX_GAME_LEVEL, Math.max(1, newLvl));
    levelRef.current = safeLvl;
    setLevel(safeLvl);
    setQuestions(buildQuestions(safeLvl));
    setCurrentIndex(0);
    scoreRef.current = 0;
    setScore(0);
    const newLives = safeLvl <= 10 ? 5 : safeLvl <= 22 ? 4 : 3;
    livesRef.current = newLives;
    setLives(newLives);
    gameCompletedRef.current = false;
    setGameCompleted(false);
  };

  useEffect(() => {
    startLevel(initialLevel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialLevel]);

  const currentQ = questions[currentIndex];

  const handleRhymePress = (option) => {
    if (gameCompletedRef.current || !currentQ) return;
    if (option === currentQ.answer) {
      triggerHaptic('impactLight');
      const newScore = scoreRef.current + 1;
      scoreRef.current = newScore;
      setScore(newScore);
      if (currentIndex < questions.length - 1) {
        setCurrentIndex(currentIndex + 1);
      } else {
        gameCompletedRef.current = true;
        setGameCompleted(true);
        triggerHaptic('notificationSuccess');
        if (onGameComplete) onGameComplete('Rhymes Quiz', true, levelRef.current);
      }
    } else {
      triggerHaptic('notificationWarning');
      const newLives = livesRef.current - 1;
      livesRef.current = Math.max(0, newLives);
      setLives(Math.max(0, newLives));
      if (newLives <= 0) {
        gameCompletedRef.current = true;
        setGameCompleted(true);
        triggerHaptic('notificationError');
        if (onGameComplete) onGameComplete('Rhymes Quiz', false, levelRef.current);
      }
    }
  };

  const handleClose = () => {
    SoundHelper.stop();
    if (onClose) onClose();
  };

  const optionWidth = Math.min(182, Math.max(126, Math.floor((Math.min(420, winWidth - 44) - 14) / 2)));

  return (
    <View style={styles.gameFullscreenLayer}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />
      <LinearGradient
        colors={['#ECE4FF', '#F0FDFA', '#F5F3FF']}
        style={[styles.gameModalContent, { backgroundColor: '#ECE4FF' }]}
      >
        <View style={styles.gameModalContentInner}>
          <GameInPlayHeader
            onBack={handleClose}
            level={level}
            score={`${score}/${questions.length || 1}`}
            lives={lives}
            subtitle="🎵 Rhymes & Grammar"
            accentColor="#0D9488"
          />

          <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 18, alignItems: 'center', justifyContent: 'center' }} showsVerticalScrollIndicator={false}>
            {currentQ ? (
              <>
                <View style={{ backgroundColor: '#FFFFFF', borderRadius: 24, padding: 20, width: '100%', maxWidth: 420, alignItems: 'center', marginBottom: 22, borderWidth: 2, borderColor: '#99F6E4', shadowColor: '#0D9488', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 10, elevation: 5 }}>
                  <Text style={{ fontSize: 40, marginBottom: 6 }}>{currentQ.emoji}</Text>
                  <Text style={{ fontSize: 20, fontWeight: '900', color: '#0F766E', marginBottom: 6, textAlign: 'center' }}>
                    {currentQ.title}
                  </Text>
                  <Text style={{ fontSize: 15, fontWeight: '700', color: '#374151', textAlign: 'center', lineHeight: 22 }}>
                    {currentQ.prompt}
                  </Text>
                </View>

                <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12, maxWidth: 420 }}>
                  {currentQ.options.map((option) => (
                    <TouchableOpacity
                      key={option}
                      onPress={() => handleRhymePress(option)}
                      activeOpacity={0.82}
                      style={{
                        width: optionWidth,
                        minHeight: 74,
                        borderRadius: 20,
                        backgroundColor: '#FFFFFF',
                        borderWidth: 2,
                        borderColor: '#5EEAD4',
                        justifyContent: 'center',
                        alignItems: 'center',
                        padding: 12,
                        shadowColor: '#0D9488',
                        shadowOffset: { width: 0, height: 4 },
                        shadowOpacity: 0.12,
                        shadowRadius: 8,
                        elevation: 5,
                      }}
                    >
                      {currentQ.showWordEmoji && WORD_EMOJIS[option] ? (
                        <Text style={{ fontSize: 24, marginBottom: 2 }}>{WORD_EMOJIS[option]}</Text>
                      ) : null}
                      <Text style={{ fontSize: 16, fontWeight: '900', color: '#1F2937', textAlign: 'center' }}>
                        {option}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            ) : null}
          </ScrollView>

          <GameEndOverlay
            visible={gameCompleted}
            won={score >= (questions.length || 1)}
            level={level}
            score={`${score}/${questions.length || 1}`}
            emoji={score >= (questions.length || 1) ? '🎵📚' : '📝'}
            statsText={`Lives Left: ${Math.max(0, lives)}`}
            subtitle={score >= (questions.length || 1) ? 'Terrific rhymes & language mastery!' : 'Listen closely to the words and try again!'}
            onNextLevel={() => startLevel(level + 1)}
            onJumpToLevel={(lv) => startLevel(lv)}
            onReplay={() => startLevel(level)}
            onExit={handleClose}
            accentColors={['#14B8A6', '#0D9488']}
          />
        </View>
      </LinearGradient>
    </View>
  );
};

// ==========================================
// 8. ODD ONE OUT & LOGIC IQ (Ages 1–12, 50 Levels)
// ==========================================
const OddOneOutGame = ({ onClose, onGameComplete, initialLevel = 1 }) => {
  const { width: winWidth } = useWindowDimensions();
  const [level, setLevel] = useState(initialLevel);
  const [score, setScore] = useState(0);
  const [gameCompleted, setGameCompleted] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const initialLives = initialLevel <= 10 ? 5 : initialLevel <= 22 ? 4 : 3;
  const [lives, setLives] = useState(initialLives);

  const gameCompletedRef = useRef(false);
  const levelRef = useRef(initialLevel);
  const scoreRef = useRef(0);
  const livesRef = useRef(initialLives);

  const EMOJI_SETS = [
    { items: ['🍎', '🍎', '🍊', '🍎', '🍎'], oddIdx: 2, hint: 'Tap the fruit that is different!' },
    { items: ['🚂', '🚂', '🚂', '✈️', '🚂'], oddIdx: 3, hint: 'Which one flies instead of rolling on tracks?' },
    { items: ['🦁', '🦁', '🐘', '🦁', '🦁'], oddIdx: 2, hint: 'Spot the different animal!' },
    { items: ['🔷', '🔷', '🔶', '🔷', '🔷'], oddIdx: 2, hint: 'Find the different color shape!' },
    { items: ['🐶', '🐶', '🐱', '🐶', '🐶'], oddIdx: 2, hint: 'Spot the odd friend out!' },
    { items: ['🌈', '🌈', '🌈', '☀️', '🌈'], oddIdx: 3, hint: 'Spot the odd sky symbol!' },
  ];

  const CATEGORY_LOGIC = [
    { items: ['🦁 Lion', '🐯 Tiger', '🚗 Car', '🐘 Elephant'], oddIdx: 2, hint: 'Category Odd One Out!' },
    { items: ['🍎 Apple', '🍌 Banana', '🥕 Carrot', '🔨 Hammer'], oddIdx: 3, hint: 'Three are food, one is not!' },
    { items: ['🚀 Rocket', '✈️ Airplane', '🦅 Eagle', '🪨 Rock'], oddIdx: 3, hint: 'Three can fly/soar, one cannot!' },
    { items: ['🦅 Eagle', '🦉 Owl', '🐧 Penguin', '🦈 Shark'], oddIdx: 3, hint: 'Three are birds, one is a fish!' },
    { items: ['🎹 Piano', '🎸 Guitar', '🥁 Drum', '🍕 Pizza'], oddIdx: 3, hint: 'Three make music, one is food!' },
    { items: ['🌞 Sun', '🌙 Moon', '⭐ Star', '🚲 Bicycle'], oddIdx: 3, hint: 'Three are in space/sky!' },
  ];

  const NUMBER_LOGIC = [
    { items: ['2', '4', '6', '9', '10'], oddIdx: 3, hint: 'Number Pattern: Four are Even numbers!' },
    { items: ['5', '10', '15', '22', '25'], oddIdx: 3, hint: 'Multiples of 5 — find the imposter!' },
    { items: ['3', '6', '9', '14', '15'], oddIdx: 3, hint: 'Multiples of 3 — spot the odd one!' },
    { items: ['Triangle', 'Square', 'Hexagon', 'Circle'], oddIdx: 3, hint: 'Geometry: Three have straight sides!' },
    { items: ['January', 'March', 'May', 'Friday'], oddIdx: 3, hint: 'Three are months, one is a day!' },
    { items: ['Meter', 'Kilogram', 'Gram', 'Tonne'], oddIdx: 0, hint: 'Measurement: Three measure mass/weight!' },
  ];

  const BRAINIAC_LOGIC = [
    { items: ['2', '3', '5', '9', '11'], oddIdx: 3, hint: 'Prime Number Check: Find the non-prime!' },
    { items: ['4', '9', '16', '20', '25'], oddIdx: 3, hint: 'Perfect Squares: Find the non-square!' },
    { items: ['Mercury', 'Mars', 'Moon', 'Venus'], oddIdx: 2, hint: 'Astronomy: Three are planets, one is a natural satellite!' },
    { items: ['Oxygen', 'Nitrogen', 'Gold', 'Argon'], oddIdx: 2, hint: 'Chemistry: Three are gases, one is a solid metal!' },
    { items: ['Noun', 'Verb', 'Planet', 'Adjective'], oddIdx: 2, hint: 'Parts of Speech: Which is NOT grammar?' },
    { items: ['8', '27', '64', '100'], oddIdx: 3, hint: 'Perfect Cubes (2³, 3³, 4³): Which is NOT a cube?' },
  ];

  const buildQuestions = (lvl) => {
    const count = Math.min(10, 4 + Math.floor((lvl - 1) / 5));
    const list = [];
    for (let i = 0; i < count; i += 1) {
      if (lvl <= 10) {
        const s = EMOJI_SETS[(lvl + i) % EMOJI_SETS.length];
        list.push({ items: s.items, oddIdx: s.oddIdx, hint: s.hint, isEmojiOnly: true });
      } else if (lvl <= 22) {
        const s = CATEGORY_LOGIC[(lvl + i) % CATEGORY_LOGIC.length];
        list.push({ items: s.items, oddIdx: s.oddIdx, hint: s.hint, isEmojiOnly: false });
      } else if (lvl <= 36) {
        const s = NUMBER_LOGIC[(lvl + i) % NUMBER_LOGIC.length];
        list.push({ items: s.items, oddIdx: s.oddIdx, hint: s.hint, isEmojiOnly: false });
      } else {
        const s = BRAINIAC_LOGIC[(lvl + i) % BRAINIAC_LOGIC.length];
        list.push({ items: s.items, oddIdx: s.oddIdx, hint: s.hint, isEmojiOnly: false });
      }
    }
    return list;
  };

  const startLevel = (newLvl) => {
    const safeLvl = Math.min(MAX_GAME_LEVEL, Math.max(1, newLvl));
    levelRef.current = safeLvl;
    setLevel(safeLvl);
    setQuestions(buildQuestions(safeLvl));
    setCurrentIndex(0);
    scoreRef.current = 0;
    setScore(0);
    const newLives = safeLvl <= 10 ? 5 : safeLvl <= 22 ? 4 : 3;
    livesRef.current = newLives;
    setLives(newLives);
    gameCompletedRef.current = false;
    setGameCompleted(false);
  };

  useEffect(() => {
    startLevel(initialLevel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialLevel]);

  const currentQ = questions[currentIndex];

  const handleItemPress = (index) => {
    if (gameCompletedRef.current || !currentQ) return;
    if (index === currentQ.oddIdx) {
      triggerHaptic('impactLight');
      const newScore = scoreRef.current + 1;
      scoreRef.current = newScore;
      setScore(newScore);
      if (currentIndex < questions.length - 1) {
        setCurrentIndex(currentIndex + 1);
      } else {
        gameCompletedRef.current = true;
        setGameCompleted(true);
        triggerHaptic('notificationSuccess');
        if (onGameComplete) onGameComplete('Odd One Out', true, levelRef.current);
      }
    } else {
      triggerHaptic('notificationWarning');
      const newLives = livesRef.current - 1;
      livesRef.current = Math.max(0, newLives);
      setLives(Math.max(0, newLives));
      if (newLives <= 0) {
        gameCompletedRef.current = true;
        setGameCompleted(true);
        triggerHaptic('notificationError');
        if (onGameComplete) onGameComplete('Odd One Out', false, levelRef.current);
      }
    }
  };

  const handleClose = () => {
    SoundHelper.stop();
    if (onClose) onClose();
  };

  const optionWidth = currentQ?.isEmojiOnly
    ? 86
    : Math.min(180, Math.max(126, Math.floor((Math.min(420, winWidth - 44) - 14) / 2)));

  return (
    <View style={styles.gameFullscreenLayer}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />
      <LinearGradient
        colors={['#ECE4FF', '#FDF2F8', '#F5F3FF']}
        style={[styles.gameModalContent, { backgroundColor: '#ECE4FF' }]}
      >
        <View style={styles.gameModalContentInner}>
          <GameInPlayHeader
            onBack={handleClose}
            level={level}
            score={`${score}/${questions.length || 1}`}
            lives={lives}
            subtitle="🔍 Logic & Odd One Out"
            accentColor="#DB2777"
          />

          <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 18, alignItems: 'center', justifyContent: 'center' }} showsVerticalScrollIndicator={false}>
            {currentQ ? (
              <>
                <View style={{ backgroundColor: '#FFFFFF', borderRadius: 20, paddingVertical: 14, paddingHorizontal: 18, width: '100%', maxWidth: 420, alignItems: 'center', marginBottom: 22, borderWidth: 2, borderColor: '#FBCFE8' }}>
                  <Text style={{ fontSize: 16, fontWeight: '900', color: '#9D174D', textAlign: 'center' }}>
                    🔎 {currentQ.hint}
                  </Text>
                </View>

                <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12, maxWidth: 420 }}>
                  {currentQ.items.map((item, idx) => (
                    <TouchableOpacity
                      key={`${item}-${idx}`}
                      onPress={() => handleItemPress(idx)}
                      activeOpacity={0.82}
                      style={{
                        width: optionWidth,
                        minHeight: currentQ.isEmojiOnly ? 86 : 74,
                        borderRadius: 22,
                        backgroundColor: '#FFFFFF',
                        borderWidth: 2.5,
                        borderColor: '#F472B6',
                        justifyContent: 'center',
                        alignItems: 'center',
                        padding: 10,
                        shadowColor: '#DB2777',
                        shadowOffset: { width: 0, height: 4 },
                        shadowOpacity: 0.14,
                        shadowRadius: 8,
                        elevation: 5,
                      }}
                    >
                      <Text style={{ fontSize: currentQ.isEmojiOnly ? 42 : 17, fontWeight: '900', color: '#1F2937', textAlign: 'center' }}>
                        {item}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            ) : null}
          </ScrollView>

          <GameEndOverlay
            visible={gameCompleted}
            won={score >= (questions.length || 1)}
            level={level}
            score={`${score}/${questions.length || 1}`}
            emoji={score >= (questions.length || 1) ? '🔍🏆' : '🔎'}
            statsText={`Lives Left: ${Math.max(0, lives)}`}
            subtitle={score >= (questions.length || 1) ? 'Sharp logic and eagle-eyed observation!' : 'Spot the pattern carefully and try again!'}
            onNextLevel={() => startLevel(level + 1)}
            onJumpToLevel={(lv) => startLevel(lv)}
            onReplay={() => startLevel(level)}
            onExit={handleClose}
            accentColors={['#EC4899', '#DB2777']}
          />
        </View>
      </LinearGradient>
    </View>
  );
};

// ==========================================
// 9. MEMORY MATCH & STEM PAIRS GAME (Ages 1–12, 50 Levels)
// ==========================================
const MemoryMatchGame = ({ onClose, onGameComplete, initialLevel = 1 }) => {
  const { width: winWidth } = useWindowDimensions();
  const [level, setLevel] = useState(initialLevel);
  const [cards, setCards] = useState([]);
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState([]);
  const [moves, setMoves] = useState(0);
  const [phase, setPhase] = useState('preview'); // 'preview' | 'playing'
  const [previewSeconds, setPreviewSeconds] = useState(2);
  const [feedback, setFeedback] = useState(null); // null | 'start' | 'match' | 'mismatch'
  const [gameCompleted, setGameCompleted] = useState(false);

  const gameCompletedRef = useRef(false);
  const isCheckingRef = useRef(false);
  const levelRef = useRef(initialLevel);
  const scoreMovesRef = useRef(0);
  const previewTimerRef = useRef(null);
  const previewIntervalRef = useRef(null);
  const feedbackTimerRef = useRef(null);

  const BASIC_EMOJIS = ['🍎', '🚂', '🎨', '🦁', '🔷', '🎵', '🌈', '⭐', '🚀', '🦋'];
  const WORD_PAIRS = [
    { key: 'dog', a: '🐶', b: 'Dog' },
    { key: 'cat', a: '🐱', b: 'Cat' },
    { key: 'apple', a: '🍎', b: 'Apple' },
    { key: 'sun', a: '☀️', b: 'Sun' },
    { key: 'tree', a: '🌳', b: 'Tree' },
    { key: 'car', a: '🚗', b: 'Car' },
    { key: 'fish', a: '🐟', b: 'Fish' },
    { key: 'star', a: '⭐', b: 'Star' },
    { key: 'moon', a: '🌙', b: 'Moon' },
    { key: 'bird', a: '🐦', b: 'Bird' },
    { key: 'book', a: '📖', b: 'Book' },
    { key: 'cake', a: '🎂', b: 'Cake' },
    { key: 'ball', a: '⚽', b: 'Ball' },
    { key: 'flower', a: '🌸', b: 'Flower' },
  ];
  const MATH_PAIRS = [
    { key: '6', a: '2 × 3', b: '6' },
    { key: '12', a: '3 × 4', b: '12' },
    { key: '16', a: '4 × 4', b: '16' },
    { key: '21', a: '7 × 3', b: '21' },
    { key: '25', a: '5²', b: '25' },
    { key: '36', a: '6 × 6', b: '36' },
    { key: '42', a: '6 × 7', b: '42' },
    { key: '56', a: '7 × 8', b: '56' },
    { key: '72', a: '8 × 9', b: '72' },
    { key: '81', a: '9²', b: '81' },
    { key: '48', a: '6 × 8', b: '48' },
    { key: '64', a: '8²', b: '64' },
    { key: '90', a: '9 × 10', b: '90' },
    { key: '144', a: '12²', b: '144' },
  ];
  const STEM_PAIRS = [
    { key: 'water', a: 'H₂O', b: 'Water' },
    { key: 'gold', a: 'Au', b: 'Gold' },
    { key: 'mars', a: 'Mars', b: 'Red Planet' },
    { key: 'india', a: 'India', b: 'New Delhi' },
    { key: 'japan', a: 'Japan', b: 'Tokyo' },
    { key: 'france', a: 'France', b: 'Paris' },
    { key: 'tri', a: 'Triangle', b: '180°' },
    { key: 'root', a: '√144', b: '12' },
    { key: 'oxy', a: 'O₂', b: 'Oxygen' },
    { key: 'speed', a: '10²', b: '100' },
    { key: 'iron', a: 'Fe', b: 'Iron' },
    { key: 'silver', a: 'Ag', b: 'Silver' },
  ];

  const startLevel = (newLvl) => {
    if (previewTimerRef.current) clearTimeout(previewTimerRef.current);
    if (previewIntervalRef.current) clearInterval(previewIntervalRef.current);
    if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    const safeLvl = Math.min(MAX_GAME_LEVEL, Math.max(1, newLvl));
    levelRef.current = safeLvl;
    setLevel(safeLvl);
    setFlipped([]);
    setMatched([]);
    setFeedback(null);
    setPhase('preview');
    scoreMovesRef.current = 0;
    setMoves(0);
    gameCompletedRef.current = false;
    setGameCompleted(false);
    isCheckingRef.current = false;

    const targetPairs = safeLvl;
    let deck = [];

    if (safeLvl <= 10) {
      const picked = BASIC_EMOJIS.slice(0, targetPairs);
      picked.forEach((em) => {
        deck.push({ matchKey: em, display: em, isText: false });
        deck.push({ matchKey: em, display: em, isText: false });
      });
    } else {
      const combinedPool = [
        ...WORD_PAIRS.map((p) => ({ key: `w-${p.key}`, a: p.a, b: p.b, aText: false, bText: true })),
        ...MATH_PAIRS.map((p) => ({ key: `m-${p.key}`, a: p.a, b: p.b, aText: true, bText: true })),
        ...STEM_PAIRS.map((p) => ({ key: `s-${p.key}`, a: p.a, b: p.b, aText: true, bText: true })),
        ...BASIC_EMOJIS.map((em, idx) => ({ key: `e-${idx}`, a: em, b: em, aText: false, bText: false })),
      ];
      combinedPool.slice(0, targetPairs).forEach((p) => {
        deck.push({ matchKey: p.key, display: p.a, isText: p.aText });
        deck.push({ matchKey: p.key, display: p.b, isText: p.bText });
      });
    }

    const shuffled = deck
      .sort(() => Math.random() - 0.5)
      .map((card, index) => ({ ...card, id: index, isFlipped: false }));
    setCards(shuffled);

    const previewDuration = Math.min(5000, Math.max(2000, 1500 + targetPairs * 120));
    const initialSecs = Math.ceil(previewDuration / 1000);
    setPreviewSeconds(initialSecs);
    previewIntervalRef.current = setInterval(() => {
      setPreviewSeconds((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    previewTimerRef.current = setTimeout(() => {
      if (previewIntervalRef.current) clearInterval(previewIntervalRef.current);
      if (gameCompletedRef.current) return;
      setPhase('playing');
      setFeedback('start');
    }, previewDuration);
  };

  useEffect(() => {
    startLevel(initialLevel);
    return () => {
      if (previewTimerRef.current) clearTimeout(previewTimerRef.current);
      if (previewIntervalRef.current) clearInterval(previewIntervalRef.current);
      if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialLevel]);

  const handleCardPress = (index) => {
    if (phase !== 'playing' || gameCompletedRef.current || isCheckingRef.current) return;
    if (flipped.length === 2 || matched.includes(index) || cards[index]?.isFlipped) return;

    triggerHaptic('impactLight');
    const newCards = cards.map((c, i) => (i === index ? { ...c, isFlipped: true } : c));
    setCards(newCards);
    const newFlipped = [...flipped, index];
    setFlipped(newFlipped);

    if (newFlipped.length === 2) {
      isCheckingRef.current = true;
      const [firstIndex, secondIndex] = newFlipped;
      scoreMovesRef.current += 1;
      setMoves(scoreMovesRef.current);

      if (newCards[firstIndex].matchKey === newCards[secondIndex].matchKey) {
        triggerHaptic('impactMedium');
        const newMatched = [...matched, firstIndex, secondIndex];
        setMatched(newMatched);
        setFlipped([]);
        setFeedback('match');
        if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
        feedbackTimerRef.current = setTimeout(() => setFeedback(null), 1200);
        isCheckingRef.current = false;

        if (newMatched.length === newCards.length) {
          gameCompletedRef.current = true;
          setGameCompleted(true);
          triggerHaptic('notificationSuccess');
          if (onGameComplete) onGameComplete('Memory Match', true, levelRef.current);
        }
      } else {
        triggerHaptic('notificationWarning');
        setFeedback('mismatch');
        setTimeout(() => {
          setCards((prev) =>
            prev.map((c, i) =>
              i === firstIndex || i === secondIndex ? { ...c, isFlipped: false } : c
            )
          );
          setFlipped([]);
          setFeedback(null);
          isCheckingRef.current = false;
        }, 720);
      }
    }
  };

  const handleClose = () => {
    SoundHelper.stop();
    if (onClose) onClose();
  };

  const totalPairs = Math.max(1, cards.length / 2);
  const cols = cards.length <= 4 ? 2 : cards.length <= 12 ? 3 : cards.length <= 32 ? 4 : 5;
  const maxGridWidth = Math.min(440, winWidth - 32);
  const cardSize = Math.min(98, Math.max(54, Math.floor((maxGridWidth - (cols - 1) * 10) / cols)));

  const hintText =
    level <= 10
      ? 'Flip two cards to find matching picture pairs!'
      : level <= 22
        ? 'Match each Picture with its English Word!'
        : level <= 36
          ? 'Match each Math Problem with its Answer!'
          : 'Brainiac STEM Pairs: Match formulas, elements & capitals!';

  return (
    <View style={styles.gameFullscreenLayer}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />
      <LinearGradient
        colors={['#ECE4FF', '#EEF2FF', '#F3E8FF']}
        style={[styles.gameModalContent, { backgroundColor: '#ECE4FF' }]}
      >
        <View style={styles.gameModalContentInner}>
          <GameInPlayHeader
            onBack={handleClose}
            level={level}
            score={`${matched.length / 2}/${totalPairs}`}
            subtitle="🧠 Memory & STEM Pairs"
            accentColor="#6D28D9"
            rightExtra={
              <View style={{ backgroundColor: '#FFFFFF', paddingHorizontal: 8, paddingVertical: 5, borderRadius: 12, borderWidth: 1, borderColor: '#DDD6FE' }}>
                <Text style={{ fontSize: 12, fontWeight: '800', color: '#5B21B6' }}>🔄 {moves}</Text>
              </View>
            }
          />

          <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 16, alignItems: 'center', justifyContent: 'center' }} showsVerticalScrollIndicator={false}>
            {(() => {
              const isPreview = phase === 'preview';
              const isMatch = feedback === 'match';
              const isMismatch = feedback === 'mismatch';
              const bannerBg = isPreview
                ? '#FFFBEB'
                : isMatch
                  ? '#ECFDF5'
                  : isMismatch
                    ? '#FFF1F2'
                    : '#FFFFFF';
              const bannerBorder = isPreview
                ? '#FCD34D'
                : isMatch
                  ? '#6EE7B7'
                  : isMismatch
                    ? '#FDA4AF'
                    : '#DDD6FE';
              const titleColor = isPreview
                ? '#B45309'
                : isMatch
                  ? '#047857'
                  : isMismatch
                    ? '#BE123C'
                    : '#5B21B6';
              const subColor = isPreview
                ? '#92400E'
                : isMatch
                  ? '#065F46'
                  : isMismatch
                    ? '#9F1239'
                    : '#6D28D9';
              const bannerTitle = isPreview
                ? 'Memorize the Cards!'
                : isMatch
                  ? 'Great Match!'
                  : isMismatch
                    ? 'Oops, Not a Match!'
                    : feedback === 'start'
                      ? 'Cards Closed — Start Matching!'
                      : 'Find the Matching Pairs!';
              const bannerSub = isPreview
                ? 'Look carefully before they flip closed'
                : isMatch
                  ? `${matched.length / 2} of ${totalPairs} pairs found`
                  : isMismatch
                    ? 'Try another pair'
                    : hintText;
              const badgeEmoji = isPreview ? '👀' : isMatch ? '🎉' : isMismatch ? '🙈' : '🎯';

              return (
                <View
                  style={{
                    width: '100%',
                    maxWidth: maxGridWidth + 8,
                    backgroundColor: bannerBg,
                    borderRadius: 20,
                    paddingVertical: 11,
                    paddingHorizontal: 14,
                    borderWidth: 2,
                    borderColor: bannerBorder,
                    marginBottom: 18,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 10,
                    shadowColor: '#6D28D9',
                    shadowOffset: { width: 0, height: 3 },
                    shadowOpacity: 0.08,
                    shadowRadius: 8,
                    elevation: 3,
                  }}
                >
                  <View
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 19,
                      backgroundColor: isPreview ? '#FEF3C7' : isMatch ? '#D1FAE5' : isMismatch ? '#FFE4E6' : '#F3E8FF',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Text style={{ fontSize: 19 }}>{badgeEmoji}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 14, fontWeight: '900', color: titleColor }}>
                      {bannerTitle}
                    </Text>
                    <Text style={{ fontSize: 11.5, fontWeight: '700', color: subColor, marginTop: 1 }} numberOfLines={1}>
                      {bannerSub}
                    </Text>
                  </View>
                  {isPreview && (
                    <View
                      style={{
                        backgroundColor: '#F59E0B',
                        paddingHorizontal: 10,
                        paddingVertical: 5,
                        borderRadius: 14,
                        minWidth: 42,
                        alignItems: 'center',
                      }}
                    >
                      <Text style={{ fontSize: 13, fontWeight: '900', color: '#FFFFFF' }}>
                        {previewSeconds}s
                      </Text>
                    </View>
                  )}
                </View>
              );
            })()}

            <View
              style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: 10,
                width: '100%',
                maxWidth: maxGridWidth + 8,
              }}
            >
              {cards.map((card, index) => {
                const isRevealed = phase === 'preview' || card.isFlipped || matched.includes(index);
                const isMatchedCard = matched.includes(index);
                const isPreviewCard = phase === 'preview';
                return (
                  <TouchableOpacity
                    key={card.id}
                    onPress={() => handleCardPress(index)}
                    disabled={phase !== 'playing' || matched.includes(index)}
                    activeOpacity={0.82}
                    style={{
                      width: cardSize,
                      height: cardSize,
                      borderRadius: 18,
                      overflow: 'hidden',
                      borderWidth: 2.5,
                      borderColor: isMatchedCard
                        ? '#10B981'
                        : isPreviewCard
                          ? '#F59E0B'
                          : isRevealed
                            ? '#8B5CF6'
                            : '#FFFFFF',
                      backgroundColor: isMatchedCard
                        ? '#D1FAE5'
                        : isPreviewCard
                          ? '#FFFBEB'
                          : '#FFFFFF',
                      shadowColor: '#6D28D9',
                      shadowOffset: { width: 0, height: 3 },
                      shadowOpacity: 0.14,
                      shadowRadius: 6,
                      elevation: 5,
                    }}
                  >
                    {isRevealed ? (
                      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 4 }}>
                        <Text
                          style={{
                            fontSize: card.isText ? (String(card.display).length > 7 ? 11 : 14) : Math.round(cardSize * 0.44),
                            fontWeight: '900',
                            color: isMatchedCard ? '#065F46' : '#4C1D95',
                            textAlign: 'center',
                          }}
                          numberOfLines={2}
                        >
                          {card.display}
                        </Text>
                      </View>
                    ) : (
                      <LinearGradient colors={['#8B5CF6', '#6D28D9']} style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                        <Text style={{ fontSize: Math.round(cardSize * 0.36), fontWeight: '900', color: '#FFFFFF' }}>?</Text>
                      </LinearGradient>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>

          <GameEndOverlay
            visible={gameCompleted}
            won={cards.length > 0 && matched.length === cards.length}
            level={level}
            score={`${totalPairs}/${totalPairs} Pairs`}
            emoji="🧠🏆"
            statsText={`Completed in ${moves} Moves`}
            subtitle="Incredible focus and memory power!"
            onNextLevel={() => startLevel(level + 1)}
            onJumpToLevel={(lv) => startLevel(lv)}
            onReplay={() => startLevel(level)}
            onExit={handleClose}
            accentColors={['#8B5CF6', '#6D28D9']}
          />
        </View>
      </LinearGradient>
    </View>
  );
};

// ==========================================
// 10. BALLOON POP CARNIVAL & MATH TARGETS (Ages 1–12, 50 Levels)
// ==========================================
const BalloonPopGame = ({ onClose, onGameComplete, initialLevel = 1 }) => {
  const { width: winWidth, height: winHeight } = useWindowDimensions();
  const [level, setLevel] = useState(initialLevel);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(initialLevel <= 10 ? 5 : initialLevel <= 22 ? 4 : 3);
  const [pairs, setPairs] = useState([]);
  const [remainingBalloons, setRemainingBalloons] = useState(8);
  const [particles, setParticles] = useState([]);
  const [combo, setCombo] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [levelCleared, setLevelCleared] = useState(false);

  const getPairsForLevel = (lvl) => Math.min(15, 4 + Math.floor((lvl - 1) * 0.5));
  const totalPairs = getPairsForLevel(level);
  const totalBalloons = totalPairs * 2;

  const isGameActive = useRef(true);
  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const livesRef = useRef(initialLevel <= 10 ? 5 : initialLevel <= 22 ? 4 : 3);
  const levelRef = useRef(initialLevel);
  const pairIdRef = useRef(0);
  const spawnedPairsRef = useRef(0);
  const resolvedPairsRef = useRef(0);
  const poppedPairsRef = useRef(0);
  const spawnTimeoutsRef = useRef([]);
  const activePairsRef = useRef([]);
  const areaRef = useRef({ width: winWidth, height: Math.max(320, winHeight - 190) });

  const BALLOON_PALETTES = [
    { bg: ['#FB7185', '#E11D48'], border: '#E11D48', dot: '#FB7185' }, // Red
    { bg: ['#60A5FA', '#2563EB'], border: '#2563EB', dot: '#60A5FA' }, // Blue
    { bg: ['#FDE047', '#EAB308'], border: '#CA8A04', dot: '#FDE047' }, // Yellow
    { bg: ['#34D399', '#059669'], border: '#059669', dot: '#34D399' }, // Green
    { bg: ['#A78BFA', '#7C3AED'], border: '#7C3AED', dot: '#A78BFA' }, // Purple
  ];

  const clearAllTimersAndPairs = () => {
    spawnTimeoutsRef.current.forEach((t) => clearTimeout(t));
    spawnTimeoutsRef.current = [];
    activePairsRef.current.forEach((p) => {
      p.moveAnim && p.moveAnim.stop();
      p.swayLoop && p.swayLoop.stop();
      p.rotLoop && p.rotLoop.stop();
    });
    activePairsRef.current = [];
  };

  const checkLevelCompletion = () => {
    const targetPairs = getPairsForLevel(levelRef.current);
    if (resolvedPairsRef.current >= targetPairs && isGameActive.current) {
      isGameActive.current = false;
      if (poppedPairsRef.current > 0) {
        setLevelCleared(true);
        if (onGameComplete) onGameComplete('Balloon Pop', true, levelRef.current);
      } else {
        setGameOver(true);
        if (onGameComplete) onGameComplete('Balloon Pop', false, levelRef.current);
      }
    }
  };

  const spawnPair = (pairIndex) => {
    if (!isGameActive.current) return;
    const areaW = areaRef.current.width || winWidth;
    const areaH = areaRef.current.height || Math.max(320, winHeight - 190);
    const curLvl = levelRef.current;
    const id = ++pairIdRef.current;

    const bunchWidth = 164;
    const laneCount = Math.max(2, Math.floor((areaW - 24) / (bunchWidth + 12)));
    const lane = pairIndex % laneCount;
    const maxX = Math.max(16, areaW - bunchWidth - 12);
    const laneSpacing = laneCount > 1 ? (maxX - 12) / (laneCount - 1) : 0;
    const startX = Math.max(12, Math.min(maxX, Math.round(12 + lane * laneSpacing)));

    const p1 = BALLOON_PALETTES[(pairIndex * 2) % BALLOON_PALETTES.length];
    const p2 = BALLOON_PALETTES[(pairIndex * 2 + 1) % BALLOON_PALETTES.length];

    const yAnim = new Animated.Value(areaH + 20);
    const swayAnim = new Animated.Value(0);
    const rotAnim = new Animated.Value(0);
    const bunchOpacityAnim = new Animated.Value(1);
    const leftScaleAnim = new Animated.Value(1);
    const leftOpacityAnim = new Animated.Value(1);
    const rightScaleAnim = new Animated.Value(1);
    const rightOpacityAnim = new Animated.Value(1);

    const floatDuration = Math.max(3800, 9200 - (curLvl - 1) * 105);

    const moveAnim = Animated.timing(yAnim, {
      toValue: -210,
      duration: floatDuration,
      easing: Easing.linear,
      useNativeDriver: true,
    });

    const swayLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(swayAnim, { toValue: 6, duration: 1050, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(swayAnim, { toValue: -6, duration: 1050, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    );

    const rotLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(rotAnim, { toValue: 1, duration: 1200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(rotAnim, { toValue: -1, duration: 1200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    );

    swayLoop.start();
    rotLoop.start();

    const newPair = {
      id,
      x: startX,
      yAnim,
      swayAnim,
      rotAnim,
      bunchOpacityAnim,
      leftScaleAnim,
      leftOpacityAnim,
      rightScaleAnim,
      rightOpacityAnim,
      leftPalette: p1,
      rightPalette: p2,
      moveAnim,
      swayLoop,
      rotLoop,
      leftPopped: false,
      rightPopped: false,
      resolved: false,
    };

    activePairsRef.current.push(newPair);
    setPairs([...activePairsRef.current]);

    moveAnim.start(({ finished }) => {
      if (finished && !newPair.resolved && isGameActive.current) {
        newPair.resolved = true;
        swayLoop.stop();
        rotLoop.stop();
        activePairsRef.current = activePairsRef.current.filter((item) => item.id !== id);
        setPairs([...activePairsRef.current]);

        const unpoppedCount = (newPair.leftPopped ? 0 : 1) + (newPair.rightPopped ? 0 : 1);
        resolvedPairsRef.current += 1;
        setRemainingBalloons((prev) => Math.max(0, prev - unpoppedCount));
        comboRef.current = 0;
        setCombo(0);
        livesRef.current = Math.max(0, livesRef.current - 1);
        setLives(livesRef.current);
        triggerHaptic('notificationWarning');

        const partId = Math.random();
        setParticles((prev) => [
          ...prev,
          { id: partId, x: startX + 20, y: 24, text: '💨 Missed! -1 ❤️', isMiss: true },
        ]);
        setTimeout(() => setParticles((prev) => prev.filter((p) => p.id !== partId)), 750);

        if (livesRef.current <= 0) {
          isGameActive.current = false;
          clearAllTimersAndPairs();
          setPairs([]);
          setGameOver(true);
          if (onGameComplete) onGameComplete('Balloon Pop', false, levelRef.current);
        } else {
          checkLevelCompletion();
        }
      }
    });
  };

  const schedulePairsForLevel = (lvl) => {
    clearAllTimersAndPairs();
    const pairCount = getPairsForLevel(lvl);
    const floatDuration = Math.max(3800, 9200 - (lvl - 1) * 105);
    const delayBetweenPairs = Math.max(1250, Math.round(floatDuration / 3.4));
    spawnedPairsRef.current = 0;
    resolvedPairsRef.current = 0;
    poppedPairsRef.current = 0;
    setRemainingBalloons(pairCount * 2);

    for (let i = 0; i < pairCount; i += 1) {
      const t = setTimeout(() => {
        if (!isGameActive.current) return;
        spawnedPairsRef.current += 1;
        spawnPair(i);
      }, i * delayBetweenPairs);
      spawnTimeoutsRef.current.push(t);
    }
  };

  const startLevel = (newLvl) => {
    const safeLvl = Math.min(MAX_GAME_LEVEL, Math.max(1, newLvl));
    isGameActive.current = true;
    levelRef.current = safeLvl;
    setLevel(safeLvl);
    scoreRef.current = 0;
    setScore(0);
    comboRef.current = 0;
    setCombo(0);
    const initLives = safeLvl <= 10 ? 5 : safeLvl <= 22 ? 4 : 3;
    livesRef.current = initLives;
    setLives(initLives);
    setGameOver(false);
    setLevelCleared(false);
    setPairs([]);
    setParticles([]);
    schedulePairsForLevel(safeLvl);
  };

  useEffect(() => {
    isGameActive.current = true;
    schedulePairsForLevel(level);
    return () => {
      isGameActive.current = false;
      clearAllTimersAndPairs();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level]);

  const handleSingleBalloonPop = (pair, side) => {
    if (!isGameActive.current || levelCleared || gameOver || pair.resolved) return;
    if (side === 'left' && pair.leftPopped) return;
    if (side === 'right' && pair.rightPopped) return;

    if (side === 'left') {
      pair.leftPopped = true;
    } else {
      pair.rightPopped = true;
    }

    const scaleAnim = side === 'left' ? pair.leftScaleAnim : pair.rightScaleAnim;
    const opacityAnim = side === 'left' ? pair.leftOpacityAnim : pair.rightOpacityAnim;
    const palette = side === 'left' ? pair.leftPalette : pair.rightPalette;

    triggerHaptic('notificationSuccess');
    try {
      playBalloonPop();
    } catch (_) {}
    scoreRef.current += 1;
    setScore(scoreRef.current);
    setRemainingBalloons((prev) => Math.max(0, prev - 1));
    comboRef.current += 1;
    setCombo(comboRef.current);

    const curY = pair.yAnim.__getValue ? pair.yAnim.__getValue() : 200;
    const partId = Math.random();
    const flashScale = new Animated.Value(0.35);
    const flashOpacity = new Animated.Value(0.95);
    Animated.parallel([
      Animated.timing(flashScale, {
        toValue: 2.1,
        duration: 320,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(flashOpacity, {
        toValue: 0,
        duration: 340,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    ]).start();

    setParticles((prev) => [
      ...prev,
      {
        id: partId,
        x: pair.x + (side === 'left' ? 4 : 84),
        y: Math.max(24, curY),
        text: '💥 +1 POP! ✨',
        colors: [palette.dot, '#FDE047'],
        flashScale,
        flashOpacity,
      },
    ]);
    setTimeout(() => setParticles((prev) => prev.filter((p) => p.id !== partId)), 550);

    const bothPopped = pair.leftPopped && pair.rightPopped;
    if (bothPopped) {
      pair.resolved = true;
      pair.moveAnim && pair.moveAnim.stop();
      pair.swayLoop && pair.swayLoop.stop();
      pair.rotLoop && pair.rotLoop.stop();
      poppedPairsRef.current += 1;
      resolvedPairsRef.current += 1;
    }

    setPairs([...activePairsRef.current]);

    Animated.parallel([
      Animated.timing(scaleAnim, {
        toValue: 1.5,
        duration: 140,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: 140,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    ]).start(() => {
      if (bothPopped) {
        Animated.timing(pair.bunchOpacityAnim, {
          toValue: 0,
          duration: 140,
          useNativeDriver: true,
        }).start(() => {
          activePairsRef.current = activePairsRef.current.filter((item) => item.id !== pair.id);
          setPairs([...activePairsRef.current]);
          checkLevelCompletion();
        });
      }
    });
  };

  return (
    <View style={styles.gameFullscreenLayer}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />
      <LinearGradient
        colors={['#ECE4FF', '#FCE7F3', '#E0E7FF']}
        style={[styles.gameModalContent, { backgroundColor: '#ECE4FF' }]}
      >
        <GameInPlayHeader
          onBack={onClose}
          level={level}
          score={`${score}/${totalBalloons}`}
          lives={lives}
          subtitle="🎈 3D Pair Balloon Pop"
          accentColor="#E11D48"
          rightExtra={
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
              <View style={{ backgroundColor: '#FFF1F2', paddingHorizontal: 8, paddingVertical: 5, borderRadius: 12, borderWidth: 1, borderColor: '#FECDD3' }}>
                <Text style={{ fontSize: 11.5, fontWeight: '900', color: '#BE123C' }}>🎈 {remainingBalloons}</Text>
              </View>
              {combo >= 3 ? (
                <View style={{ backgroundColor: '#FEF3C7', paddingHorizontal: 7, paddingVertical: 5, borderRadius: 12 }}>
                  <Text style={{ fontSize: 11.5, fontWeight: '900', color: '#B45309' }}>🔥 {combo}x</Text>
                </View>
              ) : null}
            </View>
          }
        />

        {!gameOver && !levelCleared ? (
          <View style={{ paddingHorizontal: 14, paddingTop: 8 }}>
            <View style={{ backgroundColor: '#FFFFFF', borderRadius: 16, paddingVertical: 8, paddingHorizontal: 14, borderWidth: 1, borderColor: '#FBCFE8', alignItems: 'center' }}>
              <Text style={{ fontSize: 13, fontWeight: '800', color: '#9D174D', textAlign: 'center' }}>
                Tap each balloon one by one to pop it! (+1 per balloon)
              </Text>
            </View>
          </View>
        ) : null}

        <View
          style={styles.balloonGameArea}
          onLayout={(e) => {
            const { width: w, height: h } = e.nativeEvent.layout;
            if (w > 0 && h > 0) areaRef.current = { width: w, height: h };
          }}
        >
          {pairs.map((pair) => {
            const rotate = pair.rotAnim.interpolate({
              inputRange: [-1, 1],
              outputRange: ['-4deg', '4deg'],
            });
            return (
              <Animated.View
                key={pair.id}
                style={{
                  position: 'absolute',
                  left: pair.x,
                  width: 164,
                  height: 196,
                  opacity: pair.bunchOpacityAnim,
                  transform: [
                    { translateY: pair.yAnim },
                    { translateX: pair.swayAnim },
                    { rotate },
                  ],
                }}
              >
                {/* V-Shaped Strings connecting both balloons to the mini basket */}
                <Svg
                  width={164}
                  height={170}
                  style={{ position: 'absolute', top: 0, left: 0 }}
                  pointerEvents="none"
                >
                  {!pair.leftPopped && (
                    <Path
                      d="M42 84 Q58 124 76 162"
                      stroke="#7C3AED"
                      strokeWidth={2}
                      fill="none"
                      strokeLinecap="round"
                    />
                  )}
                  {!pair.rightPopped && (
                    <Path
                      d="M122 90 Q106 126 88 162"
                      stroke="#7C3AED"
                      strokeWidth={2}
                      fill="none"
                      strokeLinecap="round"
                    />
                  )}
                </Svg>

                {/* Left Balloon in Bunch */}
                <Animated.View
                  style={{
                    position: 'absolute',
                    left: 4,
                    top: 0,
                    opacity: pair.leftOpacityAnim,
                    transform: [{ rotate: '-10deg' }, { scale: pair.leftScaleAnim }],
                    zIndex: 2,
                  }}
                >
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPressIn={() => handleSingleBalloonPop(pair, 'left')}
                    disabled={pair.leftPopped}
                    hitSlop={{ top: 18, bottom: 18, left: 18, right: 12 }}
                    style={{ alignItems: 'center' }}
                  >
                    <LinearGradient
                      colors={pair.leftPalette.bg}
                      style={[
                        styles.balloonGlossyBody,
                        {
                          shadowColor: '#000',
                          shadowOffset: { width: 0, height: 6 },
                          shadowOpacity: 0.24,
                          shadowRadius: 8,
                          elevation: 7,
                        },
                      ]}
                    >
                      <View style={styles.balloonShineHighlight} />
                      <View
                        style={{
                          position: 'absolute',
                          bottom: 10,
                          right: 12,
                          width: 14,
                          height: 8,
                          borderRadius: 6,
                          backgroundColor: 'rgba(255,255,255,0.28)',
                        }}
                      />
                    </LinearGradient>
                    <View style={[styles.balloonKnot, { backgroundColor: pair.leftPalette.border }]} />
                  </TouchableOpacity>
                </Animated.View>

                {/* Right Balloon in Bunch */}
                <Animated.View
                  style={{
                    position: 'absolute',
                    left: 84,
                    top: 6,
                    opacity: pair.rightOpacityAnim,
                    transform: [{ rotate: '10deg' }, { scale: pair.rightScaleAnim }],
                    zIndex: 2,
                  }}
                >
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPressIn={() => handleSingleBalloonPop(pair, 'right')}
                    disabled={pair.rightPopped}
                    hitSlop={{ top: 18, bottom: 18, left: 12, right: 18 }}
                    style={{ alignItems: 'center' }}
                  >
                    <LinearGradient
                      colors={pair.rightPalette.bg}
                      style={[
                        styles.balloonGlossyBody,
                        {
                          shadowColor: '#000',
                          shadowOffset: { width: 0, height: 6 },
                          shadowOpacity: 0.24,
                          shadowRadius: 8,
                          elevation: 7,
                        },
                      ]}
                    >
                      <View style={styles.balloonShineHighlight} />
                      <View
                        style={{
                          position: 'absolute',
                          bottom: 10,
                          right: 12,
                          width: 14,
                          height: 8,
                          borderRadius: 6,
                          backgroundColor: 'rgba(255,255,255,0.28)',
                        }}
                      />
                    </LinearGradient>
                    <View style={[styles.balloonKnot, { backgroundColor: pair.rightPalette.border }]} />
                  </TouchableOpacity>
                </Animated.View>

                {/* Mini Basket attached at the bottom of the V-strings */}
                <View
                  pointerEvents="none"
                  style={{
                    position: 'absolute',
                    bottom: 4,
                    alignSelf: 'center',
                    alignItems: 'center',
                    zIndex: 3,
                  }}
                >
                  <View
                    style={{
                      width: 62,
                      height: 8,
                      borderRadius: 6,
                      backgroundColor: '#D97706',
                      borderWidth: 1.5,
                      borderColor: '#FDE68A',
                    }}
                  />
                  <LinearGradient
                    colors={['#F59E0B', '#B45309']}
                    style={{
                      width: 54,
                      height: 22,
                      borderBottomLeftRadius: 14,
                      borderBottomRightRadius: 14,
                      borderWidth: 1.5,
                      borderTopWidth: 0,
                      borderColor: '#FDE68A',
                      alignItems: 'center',
                      justifyContent: 'center',
                      shadowColor: '#78350F',
                      shadowOffset: { width: 0, height: 3 },
                      shadowOpacity: 0.25,
                      shadowRadius: 4,
                      elevation: 4,
                    }}
                  >
                    <Text style={{ fontSize: 11 }}>🎀</Text>
                  </LinearGradient>
                </View>
              </Animated.View>
            );
          })}

          {particles.map((p) => (
            <View key={p.id} style={[styles.popParticle, { left: Math.max(10, Math.min(winWidth - 150, p.x)), top: p.y, alignItems: 'center', justifyContent: 'center' }]}>
              {!p.isMiss && p.flashScale ? (
                <Animated.View
                  pointerEvents="none"
                  style={{
                    position: 'absolute',
                    width: 66,
                    height: 66,
                    borderRadius: 33,
                    backgroundColor: 'rgba(254, 240, 138, 0.72)',
                    borderWidth: 3,
                    borderColor: p.colors?.[0] || '#FDE047',
                    shadowColor: '#FDE047',
                    shadowOffset: { width: 0, height: 0 },
                    shadowOpacity: 0.95,
                    shadowRadius: 16,
                    opacity: p.flashOpacity,
                    transform: [{ scale: p.flashScale }],
                  }}
                />
              ) : null}
              {!p.isMiss && p.colors ? (
                <View style={{ flexDirection: 'row', gap: 6, marginBottom: 3 }}>
                  <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: p.colors[0] }} />
                  <Text style={{ fontSize: 14 }}>✨</Text>
                  <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: p.colors[1] }} />
                </View>
              ) : null}
              <Text style={[styles.popParticleText, { color: p.isMiss ? '#BE123C' : '#5B21B6', backgroundColor: 'rgba(255,255,255,0.92)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 }]}>
                {p.text}
              </Text>
            </View>
          ))}
        </View>

        <GameEndOverlay
          visible={levelCleared || gameOver}
          won={levelCleared}
          level={level}
          score={`${score}/${totalBalloons}`}
          emoji={levelCleared ? '🎈🎉' : '🎈'}
          statsText={`Pairs Popped: ${poppedPairsRef.current}/${totalPairs} • Best Streak: ${combo}x`}
          subtitle={levelCleared ? 'Awesome! All balloon pairs popped!' : 'Pop the balloon pairs before they float away!'}
          onNextLevel={() => startLevel(level + 1)}
          onJumpToLevel={(lv) => startLevel(lv)}
          onReplay={() => startLevel(level)}
          onExit={onClose}
          accentColors={['#F43F5E', '#E11D48']}
        />
      </LinearGradient>
    </View>
  );
};

// ==========================================
// 11. FEED THE ANIMAL & ECOSYSTEM LAB (Ages 1–12, 50 Levels)
// ==========================================
const AnimalFeederGame = ({ onClose, onGameComplete, initialLevel = 1 }) => {
  const { width: winWidth } = useWindowDimensions();
  const [level, setLevel] = useState(initialLevel);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(initialLevel <= 10 ? 5 : initialLevel <= 22 ? 4 : 3);
  const [isHappy, setIsHappy] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [levelCleared, setLevelCleared] = useState(false);
  const [floatingHeart, setFloatingHeart] = useState(false);

  const bounceAnim = useRef(new Animated.Value(1)).current;
  const levelRef = useRef(initialLevel);
  const scoreRef = useRef(0);
  const livesRef = useRef(initialLevel <= 10 ? 5 : initialLevel <= 22 ? 4 : 3);

  const LEVEL_ROSTERS = {
    1: {
      theme: '🏡 Farm & Home Pets',
      animals: [
        { name: 'Puppy', animal: '🐶', happy: '😋', wants: '🦴', clue: 'Crunchy Bone', diet: 'Omnivore • Domestic Pet', options: ['🦴', '🥕', '🐟'] },
        { name: 'Kitten', animal: '🐱', happy: '😻', wants: '🐟', clue: 'Fresh Fish', diet: 'Carnivore • Loves seafood', options: ['🐟', '🥜', '🌾'] },
        { name: 'Bunny', animal: '🐰', happy: '🥰', wants: '🥕', clue: 'Orange Carrot', diet: 'Herbivore • Crunchy roots', options: ['🥕', '🍖', '🎋'] },
        { name: 'Calf', animal: '🐮', happy: '🥰', wants: '🌱', clue: 'Sweet Grass', diet: 'Herbivore • Grazing meadow', options: ['🌱', '🍗', '🍌'] },
      ],
    },
    2: {
      theme: '🌴 Jungle Safari',
      animals: [
        { name: 'Monkey', animal: '🐵', happy: '😋', wants: '🍌', clue: 'Sweet Banana', diet: 'Omnivore • Canopy Climber', options: ['🍌', '🥩', '🌱', '🥕'] },
        { name: 'Giant Panda', animal: '🐼', happy: '🐼', wants: '🎋', clue: 'Fresh Bamboo', diet: 'Herbivore • Bamboo Specialist', options: ['🎋', '🐟', '🦴', '🍌'] },
        { name: 'Lion', animal: '🦁', happy: '🦁', wants: '🥩', clue: 'Savanna Steak', diet: 'Apex Carnivore • Big Cat', options: ['🥩', '🍎', '🍌', '🎋'] },
        { name: 'Elephant', animal: '🐘', happy: '🐘', wants: '🥜', clue: 'Peanuts & Bark', diet: 'Herbivore • Largest Land Mammal', options: ['🥜', '🐟', '🥩', '🎋'] },
      ],
    },
    3: {
      theme: '🌊 Ocean & Arctic',
      animals: [
        { name: 'Penguin', animal: '🐧', happy: '🐧', wants: '🦐', clue: 'Antarctic Krill', diet: 'Carnivore • Marine Diver', options: ['🦐', '🥕', '🍌', '🌾'] },
        { name: 'Dolphin', animal: '🐬', happy: '🐬', wants: '🐟', clue: 'Silver Fish', diet: 'Carnivore • Marine Echolocation', options: ['🐟', '🥩', '🥜', '🎋'] },
        { name: 'Polar Bear', animal: '🐻', happy: '🐻', wants: '🍯', clue: 'Golden Honey', diet: 'Omnivore • Forest & Polar', options: ['🍯', '🥕', '🍉', '🍃'] },
        { name: 'Tree Frog', animal: '🐸', happy: '🐸', wants: '🪰', clue: 'Tiny Insects', diet: 'Insectivore • Amphibian', options: ['🪰', '🦴', '🍎', '🥩'] },
      ],
    },
    4: {
      theme: '🏜️ Desert Oasis',
      animals: [
        { name: 'Camel', animal: '🐪', happy: '🐪', wants: '🌵', clue: 'Desert Cactus', diet: 'Herbivore • Desert Adapted', options: ['🌵', '🐟', '🥩', '🌾'] },
        { name: 'Squirrel', animal: '🐿️', happy: '🐿️', wants: '🌰', clue: 'Crunchy Acorn', diet: 'Herbivore • Seed Hoarder', options: ['🌰', '🍖', '🎋', '🍉'] },
        { name: 'Hedgehog', animal: '🦔', happy: '🦔', wants: '🍄', clue: 'Forest Mushroom', diet: 'Omnivore • Nocturnal Forager', options: ['🍄', '🐟', '🦴', '🍌'] },
        { name: 'Beaver', animal: '🦫', happy: '🦫', wants: '🪵', clue: 'Tree Bark & Twigs', diet: 'Herbivore • Dam Engineer', options: ['🪵', '🥩', '🐟', '🥕'] },
      ],
    },
    5: {
      theme: '👑 Biosphere Sanctuary',
      animals: [
        { name: 'Koala', animal: '🐨', happy: '🐨', wants: '🌿', clue: 'Eucalyptus Leaves', diet: 'Specialist Herbivore', options: ['🌿', '🐟', '🦴', '🍉'] },
        { name: 'Honeybee', animal: '🐝', happy: '🐝', wants: '🌸', clue: 'Flower Nectar', diet: 'Primary Pollinator', options: ['🌸', '🥩', '🐟', '🦴'] },
        { name: 'Sloth', animal: '🦥', happy: '🦥', wants: '🍃', clue: 'Canopy Leaves', diet: 'Arboreal Folivore', options: ['🍃', '🍗', '🐟', '🧀'] },
        { name: 'Hippo', animal: '🦛', happy: '🦛', wants: '🍉', clue: 'Juicy Melons & Grass', diet: 'Semi-Aquatic Herbivore', options: ['🍉', '🐟', '🍗', '🍖'] },
      ],
    },
  };

  const rosterIndex = ((level - 1) % 5) + 1;
  const currentRoster = LEVEL_ROSTERS[rosterIndex] || LEVEL_ROSTERS[1];
  const animalsList = currentRoster.animals;
  const currentAnimal = animalsList[currentIdx % animalsList.length];
  const ROUNDS_COUNT = animalsList.length;

  const startLevel = (newLvl) => {
    const safeLvl = Math.min(MAX_GAME_LEVEL, Math.max(1, newLvl));
    levelRef.current = safeLvl;
    setLevel(safeLvl);
    setCurrentIdx(0);
    scoreRef.current = 0;
    setScore(0);
    const initLives = safeLvl <= 10 ? 5 : safeLvl <= 22 ? 4 : 3;
    livesRef.current = initLives;
    setLives(initLives);
    setIsHappy(false);
    setGameOver(false);
    setLevelCleared(false);
  };

  const handleFeed = (food) => {
    if (isHappy || levelCleared || gameOver) return;

    if (food === currentAnimal.wants) {
      triggerHaptic('notificationSuccess');
      setIsHappy(true);
      setFloatingHeart(true);
      scoreRef.current += 1;
      setScore(scoreRef.current);

      Animated.sequence([
        Animated.spring(bounceAnim, { toValue: 1.24, friction: 3, useNativeDriver: true }),
        Animated.spring(bounceAnim, { toValue: 1, friction: 3, useNativeDriver: true }),
      ]).start();

      setTimeout(() => {
        setIsHappy(false);
        setFloatingHeart(false);
        if (currentIdx + 1 >= ROUNDS_COUNT) {
          setLevelCleared(true);
          if (onGameComplete) onGameComplete('Feed Animals', true, levelRef.current);
        } else {
          setCurrentIdx((prev) => prev + 1);
        }
      }, 650);
    } else {
      triggerHaptic('notificationWarning');
      livesRef.current = Math.max(0, livesRef.current - 1);
      setLives(livesRef.current);
      if (livesRef.current <= 0) {
        setGameOver(true);
        if (onGameComplete) onGameComplete('Feed Animals', false, levelRef.current);
      }
    }
  };

  const promptLine =
    level <= 10
      ? `"Feed me ${currentAnimal.clue}! ${currentAnimal.wants}"`
      : level <= 22
        ? `"Guess my favorite meal: ${currentAnimal.clue}!"`
        : `Ecology Clue (${currentAnimal.diet}): Which food fits my biome?`;

  return (
    <View style={styles.gameFullscreenLayer}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />
      <LinearGradient
        colors={['#ECE4FF', '#FEF3C7', '#ECFDF5']}
        style={[styles.gameModalContent, { backgroundColor: '#ECE4FF' }]}
      >
        <GameInPlayHeader
          onBack={onClose}
          level={level}
          score={`${score}/${ROUNDS_COUNT}`}
          lives={lives}
          subtitle={`🥕 ${currentRoster.theme}`}
          accentColor="#D97706"
        />

        <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 18, alignItems: 'center', justifyContent: 'center' }} showsVerticalScrollIndicator={false}>
          <View style={{ backgroundColor: '#FFFFFF', borderRadius: 24, padding: 18, width: '100%', maxWidth: 420, alignItems: 'center', marginBottom: 18, borderWidth: 2, borderColor: '#FDE68A', shadowColor: '#D97706', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.14, shadowRadius: 10, elevation: 5 }}>
            <Text style={{ fontSize: 15, fontWeight: '800', color: '#92400E', textAlign: 'center', marginBottom: 12 }}>
              {promptLine}
            </Text>

            <Animated.View style={{ transform: [{ scale: bounceAnim }], width: 120, height: 120, borderRadius: 60, backgroundColor: '#FEF9C3', justifyContent: 'center', alignItems: 'center', borderWidth: 3, borderColor: '#FCD34D' }}>
              <Text style={{ fontSize: 66 }}>{isHappy ? currentAnimal.happy : currentAnimal.animal}</Text>
            </Animated.View>

            {floatingHeart ? (
              <Text style={{ fontSize: 14, fontWeight: '900', color: '#16A34A', marginTop: 8 }}>💖 Delicious & Healthy! 💖</Text>
            ) : (
              <Text style={{ fontSize: 20, fontWeight: '900', color: '#1F2937', marginTop: 8 }}>{currentAnimal.name}</Text>
            )}
          </View>

          <View style={{ backgroundColor: 'rgba(255,255,255,0.88)', borderRadius: 24, padding: 16, width: '100%', maxWidth: 420, alignItems: 'center', borderWidth: 1.5, borderColor: '#DDD6FE' }}>
            <Text style={{ fontSize: 14, fontWeight: '800', color: '#5B21B6', marginBottom: 12 }}>
              Tap what {currentAnimal.name} eats:
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12 }}>
              {currentAnimal.options.map((food, idx) => (
                <TouchableOpacity
                  key={`${food}-${idx}`}
                  onPress={() => handleFeed(food)}
                  activeOpacity={0.82}
                  style={{
                    width: Math.min(76, Math.floor((Math.min(360, winWidth - 84) - 24) / 4)),
                    height: 74,
                    borderRadius: 20,
                    backgroundColor: '#FFFFFF',
                    borderWidth: 2,
                    borderColor: '#F59E0B',
                    justifyContent: 'center',
                    alignItems: 'center',
                    shadowColor: '#D97706',
                    shadowOffset: { width: 0, height: 3 },
                    shadowOpacity: 0.14,
                    shadowRadius: 6,
                    elevation: 4,
                  }}
                >
                  <Text style={{ fontSize: 34 }}>{food}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </ScrollView>

        <GameEndOverlay
          visible={levelCleared || gameOver}
          won={levelCleared}
          level={level}
          score={`${score}/${ROUNDS_COUNT}`}
          emoji={levelCleared ? '🦁🥕' : '🐾'}
          statsText={`Lives Left: ${Math.max(0, lives)}`}
          subtitle={levelCleared ? 'Master Zoo Nutritionist & Ecologist!' : 'Match each animal with its natural diet!'}
          onNextLevel={() => startLevel(level + 1)}
          onJumpToLevel={(lv) => startLevel(lv)}
          onReplay={() => startLevel(level)}
          onExit={onClose}
          accentColors={['#F59E0B', '#D97706']}
        />
      </LinearGradient>
    </View>
  );
};

// ==========================================
// 12. MAGIC PIANO & RAGA STUDIO (Ages 1–12, 50 Levels)
// ==========================================
const MusicPianoGame = ({ onClose, onGameComplete, initialLevel = 1 }) => {
  const { width: winWidth } = useWindowDimensions();
  const [level, setLevel] = useState(initialLevel);
  const [activeNoteIdx, setActiveNoteIdx] = useState(0);
  const [pressedKey, setPressedKey] = useState(null);
  const [lives, setLives] = useState(initialLevel <= 10 ? 5 : initialLevel <= 22 ? 4 : 3);
  const [freestyle, setFreestyle] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [levelCleared, setLevelCleared] = useState(false);

  const levelRef = useRef(initialLevel);
  const livesRef = useRef(initialLevel <= 10 ? 5 : initialLevel <= 22 ? 4 : 3);

  const PIANO_KEYS = [
    { note: 'Sa', solfege: 'Do', color: '#EF4444', gradient: ['#FB7185', '#E11D48'] },
    { note: 'Re', solfege: 'Re', color: '#F97316', gradient: ['#FBBF24', '#F97316'] },
    { note: 'Ga', solfege: 'Mi', color: '#EAB308', gradient: ['#FDE047', '#CA8A04'] },
    { note: 'Ma', solfege: 'Fa', color: '#10B981', gradient: ['#34D399', '#059669'] },
    { note: 'Pa', solfege: 'Sol', color: '#3B82F6', gradient: ['#60A5FA', '#2563EB'] },
    { note: 'Dha', solfege: 'La', color: '#6366F1', gradient: ['#818CF8', '#4F46E5'] },
    { note: 'Ni', solfege: 'Ti', color: '#EC4899', gradient: ['#F472B6', '#DB2777'] },
  ];

  const getSongForLevel = (lvl) => {
    const baseMotifs = [
      { name: 'Happy Sargam', notes: ['Sa', 'Re', 'Ga', 'Ma'] },
      { name: 'Twinkle Star', notes: ['Sa', 'Sa', 'Pa', 'Pa', 'Dha', 'Dha', 'Pa'] },
      { name: 'Jingle Tune', notes: ['Ga', 'Ga', 'Ga', 'Ga', 'Ga', 'Ga', 'Pa', 'Sa', 'Re', 'Ga'] },
      { name: 'Joyful Scale', notes: ['Sa', 'Re', 'Ga', 'Ma', 'Pa', 'Ma', 'Ga', 'Re', 'Sa'] },
      { name: 'Sweet Bells', notes: ['Re', 'Ma', 'Dha', 'Ni', 'Dha', 'Ma', 'Re', 'Sa'] },
      { name: 'Raga Bhupali', notes: ['Sa', 'Re', 'Ga', 'Pa', 'Dha', 'Sa', 'Dha', 'Pa', 'Ga', 'Re', 'Sa'] },
      { name: 'Raga Yaman Flow', notes: ['Ni', 'Re', 'Ga', 'Ma', 'Pa', 'Dha', 'Ni', 'Sa', 'Ni', 'Dha', 'Pa', 'Ma'] },
      { name: 'Ode to Joy Motif', notes: ['Ga', 'Ga', 'Ma', 'Pa', 'Pa', 'Ma', 'Ga', 'Re', 'Sa', 'Sa', 'Re', 'Ga'] },
      { name: 'Mozart Echo', notes: ['Sa', 'Ga', 'Pa', 'Ni', 'Dha', 'Pa', 'Ma', 'Ga', 'Re', 'Sa'] },
      { name: 'Grand Symphony', notes: ['Sa', 'Re', 'Ga', 'Ma', 'Pa', 'Dha', 'Ni', 'Sa', 'Ni', 'Dha', 'Pa', 'Ma', 'Ga', 'Re', 'Sa'] },
    ];
    const motif = baseMotifs[(lvl - 1) % baseMotifs.length];
    const targetLen = Math.min(18, 4 + Math.floor((lvl - 1) / 3));
    const notes = [];
    for (let i = 0; i < targetLen; i += 1) {
      notes.push(motif.notes[i % motif.notes.length]);
    }
    return { name: `${motif.name} (Etude #${lvl})`, notes };
  };

  const currentSong = getSongForLevel(level);
  const targetNote = currentSong.notes[activeNoteIdx];

  const startLevel = (newLvl) => {
    const safeLvl = Math.min(MAX_GAME_LEVEL, Math.max(1, newLvl));
    levelRef.current = safeLvl;
    setLevel(safeLvl);
    setActiveNoteIdx(0);
    const initLives = safeLvl <= 10 ? 5 : safeLvl <= 22 ? 4 : 3;
    livesRef.current = initLives;
    setLives(initLives);
    setGameOver(false);
    setLevelCleared(false);
    setFreestyle(false);
  };

  const handleKeyPress = (keyItem) => {
    triggerHaptic('impactLight');
    setPressedKey(keyItem.note);
    setTimeout(() => setPressedKey(null), 200);

    if (freestyle || levelCleared || gameOver) return;

    if (keyItem.note === targetNote) {
      triggerHaptic('notificationSuccess');
      if (activeNoteIdx + 1 >= currentSong.notes.length) {
        setLevelCleared(true);
        if (onGameComplete) onGameComplete('Magic Piano', true, levelRef.current);
      } else {
        setActiveNoteIdx((prev) => prev + 1);
      }
    } else {
      triggerHaptic('notificationWarning');
      livesRef.current = Math.max(0, livesRef.current - 1);
      setLives(livesRef.current);
      if (livesRef.current <= 0) {
        setGameOver(true);
        if (onGameComplete) onGameComplete('Magic Piano', false, levelRef.current);
      }
    }
  };

  const keyWidth = Math.max(38, Math.floor((Math.min(540, winWidth - 28) - 24) / 7));

  return (
    <View style={styles.gameFullscreenLayer}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />
      <LinearGradient
        colors={['#ECE4FF', '#E0F2FE', '#F3E8FF']}
        style={[styles.gameModalContent, { backgroundColor: '#ECE4FF' }]}
      >
        <GameInPlayHeader
          onBack={onClose}
          level={level}
          score={freestyle ? 'Free' : `${activeNoteIdx}/${currentSong.notes.length}`}
          lives={freestyle ? undefined : lives}
          subtitle="🎹 Magic Piano & Ragas"
          accentColor="#4F46E5"
          rightExtra={
            <TouchableOpacity
              onPress={() => setFreestyle(!freestyle)}
              style={{
                backgroundColor: freestyle ? '#4F46E5' : '#EDE9FE',
                paddingHorizontal: 10,
                paddingVertical: 5,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: '#C4B5FD',
              }}
            >
              <Text style={{ fontSize: 11, fontWeight: '800', color: freestyle ? '#FFFFFF' : '#5B21B6' }}>
                {freestyle ? '🎵 Song' : '🎨 Free'}
              </Text>
            </TouchableOpacity>
          }
        />

        <View style={{ paddingHorizontal: 16, paddingTop: 14, alignItems: 'center' }}>
          <View style={{ backgroundColor: '#FFFFFF', borderRadius: 20, paddingVertical: 12, paddingHorizontal: 16, width: '100%', maxWidth: 520, alignItems: 'center', borderWidth: 1.5, borderColor: '#C7D2FE' }}>
            <Text style={{ fontSize: 16, fontWeight: '900', color: '#3730A3', marginBottom: freestyle ? 0 : 10, textAlign: 'center' }}>
              {freestyle ? '🎶 Free Play Mode — Compose Your Own Tune!' : `🎶 ${currentSong.name}`}
            </Text>
            {!freestyle ? (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, paddingHorizontal: 4 }}>
                {currentSong.notes.map((note, index) => {
                  const isPassed = index < activeNoteIdx;
                  const isCurrent = index === activeNoteIdx;
                  return (
                    <View
                      key={`${note}-${index}`}
                      style={{
                        paddingHorizontal: 10,
                        paddingVertical: 6,
                        borderRadius: 12,
                        backgroundColor: isCurrent ? '#4F46E5' : isPassed ? '#D1FAE5' : '#F3F4F6',
                        borderWidth: 1.5,
                        borderColor: isCurrent ? '#312E81' : isPassed ? '#10B981' : '#E5E7EB',
                      }}
                    >
                      <Text style={{ fontSize: 13, fontWeight: '900', color: isCurrent ? '#FFFFFF' : isPassed ? '#059669' : '#4B5563' }}>
                        {isPassed ? '✓' : note}
                      </Text>
                    </View>
                  );
                })}
              </ScrollView>
            ) : null}
          </View>
        </View>

        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 16 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 4, maxWidth: 540 }}>
            {PIANO_KEYS.map((k) => {
              const isTarget = !freestyle && k.note === targetNote;
              const isDown = pressedKey === k.note;
              return (
                <TouchableOpacity
                  key={k.note}
                  activeOpacity={0.82}
                  onPress={() => handleKeyPress(k)}
                  style={{
                    width: keyWidth,
                    height: Math.min(280, Math.max(190, Math.round(keyWidth * 3.8))),
                    borderRadius: 18,
                    overflow: 'hidden',
                    borderWidth: isTarget ? 3.5 : 2,
                    borderColor: isTarget ? '#FACC15' : '#FFFFFF',
                    transform: [{ scale: isDown ? 0.96 : 1 }],
                    shadowColor: k.color,
                    shadowOffset: { width: 0, height: 6 },
                    shadowOpacity: 0.28,
                    shadowRadius: 8,
                    elevation: 6,
                  }}
                >
                  <LinearGradient
                    colors={isDown ? ['#FFFFFF', k.color] : k.gradient}
                    style={{ flex: 1, justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 14, paddingHorizontal: 2 }}
                  >
                    {isTarget ? <Text style={{ fontSize: 18, marginBottom: 8 }}>⭐</Text> : null}
                    <Text style={{ fontSize: 15, fontWeight: '900', color: '#FFFFFF' }}>{k.note}</Text>
                    <Text style={{ fontSize: 11, fontWeight: '700', color: 'rgba(255,255,255,0.9)', marginTop: 2 }}>{k.solfege}</Text>
                  </LinearGradient>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <GameEndOverlay
          visible={levelCleared || gameOver}
          won={levelCleared}
          level={level}
          score={levelCleared ? `${currentSong.notes.length}/${currentSong.notes.length} Notes` : `${activeNoteIdx}/${currentSong.notes.length} Notes`}
          emoji={levelCleared ? '🎹🎶' : '🎹'}
          statsText={`Lives Left: ${Math.max(0, lives)}`}
          subtitle={levelCleared ? `${currentSong.name} played brilliantly!` : 'Follow the ⭐ highlighted piano key!'}
          onNextLevel={() => startLevel(level + 1)}
          onJumpToLevel={(lv) => startLevel(lv)}
          onReplay={() => startLevel(level)}
          onExit={onClose}
          accentColors={['#6366F1', '#4F46E5']}
        />
      </LinearGradient>
    </View>
  );
};

// ==========================================
// 13. SIGHT WORDS MEMORY MATCH (Video-Inspired, 50 Levels)
// ==========================================
const SIGHT_WORD_ROUNDS = [
  ['help', 'here', 'go'],
  ['in', 'I', 'is'],
  ['it', 'jump', 'little'],
  ['look', 'make', 'me'],
  ['my', 'not', 'one'],
  ['play', 'red', 'run'],
  ['said', 'see', 'the'],
  ['three', 'to', 'two'],
  ['up', 'we', 'where'],
  ['yellow', 'you', 'away'],
  ['big', 'blue', 'can', 'come'],
  ['down', 'find', 'for', 'funny'],
  ['and', 'good', 'have', 'like'],
  ['must', 'new', 'now', 'out'],
  ['please', 'pretty', 'ran', 'ride'],
  ['saw', 'say', 'she', 'soon'],
  ['that', 'there', 'they', 'this'],
  ['too', 'under', 'want', 'was'],
  ['well', 'went', 'what', 'white'],
  ['who', 'will', 'with', 'yes'],
  ['after', 'again', 'always', 'around', 'because', 'before'],
  ['better', 'bring', 'carry', 'clean', 'could', 'every'],
  ['first', 'found', 'gave', 'goes', 'green', 'grow'],
];

const SIGHT_WORD_COLORS = ['#7C3AED', '#059669', '#2563EB', '#DB2777', '#EA580C', '#0891B2'];

const SightWordsMatchGame = ({ onClose, onGameComplete, initialLevel = 1 }) => {
  const { width: winWidth, height: winHeight } = useWindowDimensions();
  const [level, setLevel] = useState(initialLevel);
  const [subRound, setSubRound] = useState(0);
  const [totalSubRounds, setTotalSubRounds] = useState(2);
  const [phase, setPhase] = useState('preview'); // 'preview' | 'playing'
  const [cards, setCards] = useState([]);
  const [flippedIds, setFlippedIds] = useState([]);
  const [matchedIds, setMatchedIds] = useState([]);
  const [mismatchIds, setMismatchIds] = useState([]);
  const [moves, setMoves] = useState(0);
  const [mascotMood, setMascotMood] = useState('👀 Memorize the words!');
  const [gameCompleted, setGameCompleted] = useState(false);

  const levelRef = useRef(initialLevel);
  const gameCompletedRef = useRef(false);
  const isCheckingRef = useRef(false);
  const previewTimerRef = useRef(null);
  const boardSlideAnim = useRef(new Animated.Value(0)).current;
  const mascotBounceAnim = useRef(new Animated.Value(1)).current;

  const bounceMascot = () => {
    Animated.sequence([
      Animated.spring(mascotBounceAnim, { toValue: 1.18, friction: 4, tension: 140, useNativeDriver: true }),
      Animated.spring(mascotBounceAnim, { toValue: 1, friction: 5, tension: 90, useNativeDriver: true }),
    ]).start();
  };

  const setupSubRound = (lvl, roundIdx, shouldSlideIn = false) => {
    if (previewTimerRef.current) clearTimeout(previewTimerRef.current);
    isCheckingRef.current = false;
    setFlippedIds([]);
    setMatchedIds([]);
    setMismatchIds([]);
    setPhase('preview');
    setMascotMood('👀 Look & Remember!');

    const pairCount = lvl <= 10 ? 3 : lvl <= 25 ? 4 : 6;
    const poolIdx = ((lvl - 1) * 2 + roundIdx) % SIGHT_WORD_ROUNDS.length;
    const baseWords = SIGHT_WORD_ROUNDS[poolIdx];
    const allWordsFlat = SIGHT_WORD_ROUNDS.flat();
    const chosenWords = [...baseWords];
    let extraIdx = poolIdx;
    while (chosenWords.length < pairCount) {
      const candidate = allWordsFlat[extraIdx % allWordsFlat.length];
      if (!chosenWords.includes(candidate)) chosenWords.push(candidate);
      extraIdx += 1;
    }

    const deck = [];
    chosenWords.slice(0, pairCount).forEach((word, wIdx) => {
      const textColor = SIGHT_WORD_COLORS[wIdx % SIGHT_WORD_COLORS.length];
      deck.push({ word, textColor });
      deck.push({ word, textColor });
    });

    const shuffled = deck
      .sort(() => Math.random() - 0.5)
      .map((item, idx) => ({
        ...item,
        id: idx,
        flipAnim: new Animated.Value(1),
      }));

    setCards(shuffled);

    if (shouldSlideIn) {
      boardSlideAnim.setValue(winWidth);
      Animated.spring(boardSlideAnim, {
        toValue: 0,
        friction: 7,
        tension: 65,
        useNativeDriver: true,
      }).start();
    } else {
      boardSlideAnim.setValue(0);
    }

    previewTimerRef.current = setTimeout(() => {
      if (gameCompletedRef.current) return;
      setPhase('playing');
      setMascotMood('👆 Tap the card!');
      bounceMascot();
    }, 1800);
  };

  const startLevel = (newLvl) => {
    const safeLvl = Math.min(MAX_GAME_LEVEL, Math.max(1, newLvl));
    levelRef.current = safeLvl;
    setLevel(safeLvl);
    const rounds = safeLvl >= 26 ? 3 : 2;
    setTotalSubRounds(rounds);
    setSubRound(0);
    setMoves(0);
    gameCompletedRef.current = false;
    setGameCompleted(false);
    setupSubRound(safeLvl, 0, false);
  };

  useEffect(() => {
    startLevel(initialLevel);
    return () => {
      if (previewTimerRef.current) clearTimeout(previewTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialLevel]);

  const handleCardTap = (cardIndex) => {
    if (phase !== 'playing' || gameCompletedRef.current || isCheckingRef.current) return;
    if (flippedIds.includes(cardIndex) || matchedIds.includes(cardIndex)) return;

    triggerHaptic('impactLight');
    const card = cards[cardIndex];
    if (card?.flipAnim) {
      card.flipAnim.setValue(0.2);
      Animated.spring(card.flipAnim, {
        toValue: 1,
        friction: 5,
        tension: 120,
        useNativeDriver: true,
      }).start();
    }

    const nextFlipped = [...flippedIds, cardIndex];
    setFlippedIds(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      isCheckingRef.current = true;
      const [firstIdx, secondIdx] = nextFlipped;
      const firstCard = cards[firstIdx];
      const secondCard = cards[secondIdx];

      if (firstCard.word === secondCard.word) {
        triggerHaptic('impactMedium');
        const nextMatched = [...matchedIds, firstIdx, secondIdx];
        setMatchedIds(nextMatched);
        setFlippedIds([]);
        setMascotMood(`🎉 "${firstCard.word}" Matched!`);
        bounceMascot();

        if (nextMatched.length === cards.length) {
          // Sub-round complete!
          if (subRound + 1 < totalSubRounds) {
            setTimeout(() => {
              if (gameCompletedRef.current) return;
              Animated.timing(boardSlideAnim, {
                toValue: -winWidth,
                duration: 240,
                easing: Easing.in(Easing.quad),
                useNativeDriver: true,
              }).start(() => {
                const nextRound = subRound + 1;
                setSubRound(nextRound);
                setupSubRound(levelRef.current, nextRound, true);
              });
            }, 650);
          } else {
            // Level complete!
            setTimeout(() => {
              gameCompletedRef.current = true;
              setGameCompleted(true);
              triggerHaptic('notificationSuccess');
              if (onGameComplete) onGameComplete('Sight Words', true, levelRef.current);
            }, 550);
          }
        } else {
          isCheckingRef.current = false;
        }
      } else {
        triggerHaptic('notificationWarning');
        setMismatchIds([firstIdx, secondIdx]);
        setMascotMood('🙈 Try again!');
        setTimeout(() => {
          setFlippedIds([]);
          setMismatchIds([]);
          setMascotMood('👆 Tap the card!');
          isCheckingRef.current = false;
        }, 650);
      }
    }
  };

  const handleClose = () => {
    if (previewTimerRef.current) clearTimeout(previewTimerRef.current);
    SoundHelper.stop();
    if (onClose) onClose();
  };

  const cols = cards.length <= 6 ? 3 : 4;
  const boardMaxWidth = Math.min(460, winWidth - 28);
  const innerBoardWidth = boardMaxWidth - 28;
  const cardWidth = Math.floor((innerBoardWidth - (cols - 1) * 10) / cols);
  const cardHeight = Math.min(92, Math.max(66, Math.round(cardWidth * 0.82)));
  const cardBackColors = level % 2 === 1 ? ['#D946EF', '#9333EA'] : ['#FB7185', '#E11D48'];

  return (
    <View style={styles.gameFullscreenLayer}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />
      <LinearGradient
        colors={['#E0F2FE', '#EDE9FE', '#FEF3C7']}
        style={[styles.gameModalContent, { backgroundColor: '#EDE9FE' }]}
      >
        <View style={styles.gameModalContentInner}>
          <GameInPlayHeader
            onBack={handleClose}
            level={level}
            score={`${subRound + (matchedIds.length === cards.length && cards.length > 0 ? 1 : 0)}/${totalSubRounds}`}
            subtitle="📝 Sight Words Match"
            accentColor="#EA580C"
            rightExtra={
              <View style={{ backgroundColor: '#FFFFFF', paddingHorizontal: 8, paddingVertical: 5, borderRadius: 12, borderWidth: 1, borderColor: '#DDD6FE' }}>
                <Text style={{ fontSize: 12, fontWeight: '800', color: '#5B21B6' }}>🔄 {moves}</Text>
              </View>
            }
          />

          <ScrollView
            contentContainerStyle={{
              flexGrow: 1,
              alignItems: 'center',
              justifyContent: 'center',
              paddingHorizontal: 14,
              paddingVertical: 14,
            }}
            showsVerticalScrollIndicator={false}
          >
            {/* Mascot + Prompt Banner */}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 }}>
              <Animated.View
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 28,
                  backgroundColor: '#FEF3C7',
                  borderWidth: 2.5,
                  borderColor: '#F59E0B',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transform: [{ scale: mascotBounceAnim }],
                  shadowColor: '#D97706',
                  shadowOffset: { width: 0, height: 3 },
                  shadowOpacity: 0.2,
                  shadowRadius: 5,
                  elevation: 4,
                }}
              >
                <Text style={{ fontSize: 30 }}>🦁</Text>
              </Animated.View>

              <View
                style={{
                  backgroundColor: '#FFFFFF',
                  paddingHorizontal: 16,
                  paddingVertical: 10,
                  borderRadius: 18,
                  borderWidth: 1.5,
                  borderColor: '#DDD6FE',
                  shadowColor: '#6D28D9',
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.1,
                  shadowRadius: 4,
                  elevation: 3,
                }}
              >
                <Text style={{ fontSize: 14, fontWeight: '900', color: '#4C1D95' }}>
                  {mascotMood}
                </Text>
              </View>
            </View>

            {/* Framed White Sight Words Board (Video-Inspired) */}
            <Animated.View
              style={{
                width: boardMaxWidth,
                backgroundColor: '#FFFFFF',
                borderRadius: 24,
                padding: 14,
                borderWidth: 4,
                borderColor: '#FB923C',
                shadowColor: '#9A3412',
                shadowOffset: { width: 0, height: 6 },
                shadowOpacity: 0.18,
                shadowRadius: 12,
                elevation: 8,
                transform: [{ translateX: boardSlideAnim }],
              }}
            >
              <View
                style={{
                  flexDirection: 'row',
                  flexWrap: 'wrap',
                  justifyContent: 'center',
                  gap: 10,
                }}
              >
                {cards.map((card, index) => {
                  const isMatched = matchedIds.includes(index);
                  const isMismatch = mismatchIds.includes(index);
                  const isFaceUp = phase === 'preview' || flippedIds.includes(index) || isMatched;
                  const borderColor = isMatched
                    ? '#10B981'
                    : isMismatch
                      ? '#EF4444'
                      : isFaceUp
                        ? '#C084FC'
                        : '#FFFFFF';

                  return (
                    <TouchableOpacity
                      key={card.id}
                      activeOpacity={0.85}
                      disabled={phase !== 'playing' || isFaceUp}
                      onPress={() => handleCardTap(index)}
                      style={{
                        width: cardWidth,
                        height: cardHeight,
                        borderRadius: 14,
                        overflow: 'hidden',
                        borderWidth: isMatched || isMismatch ? 3 : 2,
                        borderColor,
                        backgroundColor: isMatched ? '#ECFDF5' : '#FFFFFF',
                        shadowColor: '#6D28D9',
                        shadowOffset: { width: 0, height: 2 },
                        shadowOpacity: 0.14,
                        shadowRadius: 4,
                        elevation: 3,
                      }}
                    >
                      <Animated.View
                        style={{
                          flex: 1,
                          transform: [{ scaleX: card.flipAnim }],
                        }}
                      >
                        {isFaceUp ? (
                          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 4 }}>
                            <Text
                              style={{
                                fontSize: card.word.length > 6 ? 14 : card.word.length > 4 ? 17 : 20,
                                fontWeight: '900',
                                color: isMatched ? '#047857' : card.textColor,
                                textAlign: 'center',
                              }}
                              numberOfLines={1}
                              adjustsFontSizeToFit
                              minimumFontScale={0.7}
                            >
                              {card.word}
                            </Text>
                          </View>
                        ) : (
                          <LinearGradient
                            colors={cardBackColors}
                            style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                          >
                            <Text style={{ fontSize: Math.round(cardHeight * 0.44), fontWeight: '900', color: '#FFFFFF' }}>
                              ?
                            </Text>
                          </LinearGradient>
                        )}
                      </Animated.View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </Animated.View>

            {/* Sub-Round Checkmarks Bar (✓ ✓) */}
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 8,
                marginTop: 14,
                backgroundColor: 'rgba(15, 23, 42, 0.14)',
                paddingHorizontal: 14,
                paddingVertical: 6,
                borderRadius: 16,
              }}
            >
              {Array.from({ length: totalSubRounds }, (_, idx) => {
                const done = idx < subRound || (idx === subRound && matchedIds.length === cards.length && cards.length > 0);
                return (
                  <View
                    key={idx}
                    style={{
                      width: 26,
                      height: 26,
                      borderRadius: 13,
                      backgroundColor: done ? '#10B981' : 'rgba(255,255,255,0.65)',
                      justifyContent: 'center',
                      alignItems: 'center',
                      borderWidth: 1.5,
                      borderColor: done ? '#FFFFFF' : '#CBD5E1',
                    }}
                  >
                    <Text style={{ fontSize: 13, fontWeight: '900', color: done ? '#FFFFFF' : '#64748B' }}>
                      ✓
                    </Text>
                  </View>
                );
              })}
            </View>
          </ScrollView>

          <GameEndOverlay
            visible={gameCompleted}
            won={gameCompleted}
            level={level}
            score={`${totalSubRounds}/${totalSubRounds} Boards`}
            emoji="📝🎉"
            statsText={`Completed in ${moves} Moves`}
            subtitle="Super Sight Words memory power!"
            onNextLevel={() => startLevel(level + 1)}
            onJumpToLevel={(lv) => startLevel(lv)}
            onReplay={() => startLevel(level)}
            onExit={handleClose}
            accentColors={['#FB923C', '#EA580C']}
          />
        </View>
      </LinearGradient>
    </View>
  );
};

// ==========================================
// PROFILE MODAL (Polished & Vibrant Kids Theme)
// ==========================================
const ProfileModal = ({ visible, onClose, progress, profileName, profileAvatar, navigation }) => {
  const { height: winHeight } = useWindowDimensions();
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    if (visible) {
      fadeAnim.setValue(0);
      scaleAnim.setValue(0.8);
      slideAnim.setValue(50);

      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 6,
          tension: 50,
          useNativeDriver: true,
        }),
        Animated.spring(slideAnim, {
          toValue: 0,
          friction: 6,
          tension: 50,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, fadeAnim, scaleAnim, slideAnim]);

  const safeProgress = progress || {};
  const completedGames = Object.values(safeProgress).filter((p) => p && p.completed).length;
  const totalStars = Object.values(safeProgress).reduce(
    (sum, p) => sum + (p?.stars || 0),
    0
  );

  const GAME_LIST = [
    { title: 'Bubble Letters', icon: '🔤', category: 'Alphabet' },
    { title: 'Number Train', icon: '🚂', category: 'Numbers' },
    { title: 'Color Match', icon: '🎨', category: 'Colors' },
    { title: 'Animal Shadow', icon: '🦁', category: 'Puzzles' },
    { title: 'Fruit Catch', icon: '🍎', category: 'Arcade' },
    { title: 'Shape Builder', icon: '🔷', category: 'Puzzles' },
    { title: 'Rhymes Quiz', icon: '🎵', category: 'Music' },
    { title: 'Odd One Out', icon: '🔍', category: 'Puzzles' },
    { title: 'Memory Match', icon: '🧠', category: 'Brain' },
    { title: 'Balloon Pop', icon: '🎈', category: 'Colors' },
    { title: 'Feed Animals', icon: '🥕', category: 'Puzzles' },
    { title: 'Magic Piano', icon: '🎹', category: 'Music' },
    { title: 'Sight Words', icon: '📝', category: 'Words' },
  ];

  const totalGames = GAME_LIST.length;
  const progressPercentage =
    totalGames > 0 ? Math.round((completedGames / totalGames) * 100) : 0;

  return (
    <Modal transparent visible={visible} onRequestClose={onClose} statusBarTranslucent={true}>
      <Animated.View style={[styles.profileModalOverlay, { opacity: fadeAnim }]}>
        <Animated.View
          style={[
            styles.profileModalContentWrapper,
            {
              maxHeight: Math.round(winHeight * 0.86),
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <LinearGradient
            colors={['#4C1D95', '#3B0764', '#2E1065']}
            style={styles.profileModalContent}
          >
            {/* Top Close Button */}
            <TouchableOpacity
              style={styles.profileModalCloseButton}
              onPress={() => {
                triggerHaptic('impactLight');
                onClose();
              }}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              accessibilityLabel="Close profile"
            >
              <LinearGradient
                colors={['#FF7675', '#D63031']}
                style={styles.profileModalCloseGradient}
              >
                <Icon name="close" size={20} color="#FFFFFF" />
              </LinearGradient>
            </TouchableOpacity>

            {/* Top Cute Badge */}
            <ScrollView
              showsVerticalScrollIndicator={false}
              style={{ width: '100%' }}
              contentContainerStyle={{ alignItems: 'center', paddingBottom: 4 }}
              nestedScrollEnabled={true}
            >
            <View style={styles.profileModalHeaderBanner}>
              <Text style={styles.profileModalHeaderBannerText}>🎮 PLAYER PROFILE 🎮</Text>
            </View>

            {/* Avatar Section */}
            <View style={styles.avatarSection}>
              <View style={styles.avatarGlowContainer}>
                <LinearGradient
                  colors={['#FFD700', '#FFA502']}
                  style={styles.avatarBorderGradient}
                >
                  <View style={styles.profileModalAvatar}>
                    {isImageAvatar(profileAvatar) ? (
                      <Image
                        source={{ uri: resolveImageUrl(profileAvatar) }}
                        style={styles.profileModalAvatarImage}
                        resizeMode="cover"
                      />
                    ) : (
                      <Text style={styles.profileModalAvatarText}>{profileAvatar || '🐼'}</Text>
                    )}
                  </View>
                </LinearGradient>
                <View style={styles.crownBadge}>
                  <Text style={styles.crownText}>👑</Text>
                </View>
              </View>

              <Text style={styles.profileModalName}>{profileName || 'Little Star'}</Text>

              <View style={styles.rankBadge}>
                <LinearGradient
                  colors={['#6C5CE7', '#8E44AD']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.rankBadgeGradient}
                >
                  <Text style={styles.rankBadgeText}>
                    {progressPercentage >= 100
                      ? '🌟 Grand Champion 🏆'
                      : progressPercentage >= 50
                      ? '⭐ Super Star Gamer ⭐'
                      : '🚀 Rising Adventurer 🎮'}
                  </Text>
                </LinearGradient>
              </View>
            </View>

            {/* 3 Stats Cards */}
            <View style={styles.profileModalStats}>
              <LinearGradient
                colors={['rgba(255, 215, 0, 0.22)', 'rgba(255, 179, 0, 0.08)']}
                style={styles.profileStatCard}
              >
                <Text style={styles.profileStatEmoji}>⭐</Text>
                <Text style={[styles.profileStatValue, { color: '#FFD700' }]}>{totalStars}</Text>
                <Text style={styles.profileStatLabel}>Stars</Text>
              </LinearGradient>

              <LinearGradient
                colors={['rgba(46, 204, 113, 0.22)', 'rgba(39, 174, 96, 0.08)']}
                style={styles.profileStatCard}
              >
                <Text style={styles.profileStatEmoji}>🏆</Text>
                <Text style={[styles.profileStatValue, { color: '#2ECC71' }]}>
                  {completedGames}/{totalGames}
                </Text>
                <Text style={styles.profileStatLabel}>Won</Text>
              </LinearGradient>

              <LinearGradient
                colors={['rgba(56, 189, 248, 0.22)', 'rgba(14, 165, 233, 0.08)']}
                style={styles.profileStatCard}
              >
                <Text style={styles.profileStatEmoji}>🎯</Text>
                <Text style={[styles.profileStatValue, { color: '#38BDF8' }]}>
                  {progressPercentage}%
                </Text>
                <Text style={styles.profileStatLabel}>Mastery</Text>
              </LinearGradient>
            </View>

            {/* Overall Progress Bar */}
            <View style={styles.progressSection}>
              <View style={styles.progressBarTrack}>
                <LinearGradient
                  colors={['#FFD700', '#FFA502']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={[styles.progressBarFill, { width: `${Math.max(progressPercentage, 4)}%` }]}
                />
              </View>
              <View style={styles.progressLabelRow}>
                <Text style={styles.progressLabelText}>Overall Completion</Text>
                <Text style={styles.progressPercentText}>{progressPercentage}%</Text>
              </View>
            </View>

            {/* Games Progress List */}
            <View style={styles.profileModalProgress}>
              <View style={styles.profileProgressHeaderRow}>
                <Text style={styles.profileProgressTitle}>🎯 Game Achievements</Text>
                <Text style={styles.profileProgressBadge}>{completedGames}/{totalGames} Complete</Text>
              </View>

              <ScrollView showsVerticalScrollIndicator={false}>
                {GAME_LIST.map((gameItem) => {
                  const game = safeProgress[gameItem.title] || { completed: false, stars: 0 };
                  return (
                    <View key={gameItem.title} style={styles.profileGameItem}>
                      <View style={styles.profileGameLeft}>
                        <View style={styles.profileGameIconCircle}>
                          <Text style={styles.profileGameIconEmoji}>{gameItem.icon}</Text>
                        </View>
                        <View style={styles.profileGameInfo}>
                          <Text style={styles.profileGameName}>{gameItem.title}</Text>
                          <View style={styles.profileGameStars}>
                            {[1, 2, 3].map((star) => (
                              <Icon
                                key={star}
                                name="star"
                                size={13}
                                color={star <= (game.stars || 0) ? '#FFD700' : 'rgba(255,255,255,0.22)'}
                                style={{ marginRight: 2 }}
                              />
                            ))}
                          </View>
                        </View>
                      </View>

                      {game.completed ? (
                        <View style={styles.statusCompletedBadge}>
                          <Icon name="check-circle" size={13} color="#2ECC71" />
                          <Text style={styles.statusCompletedBadgeText}>Mastered</Text>
                        </View>
                      ) : (
                        <View style={styles.statusPendingBadge}>
                          <Icon name="play-circle-outline" size={13} color="rgba(255,255,255,0.7)" />
                          <Text style={styles.statusPendingBadgeText}>Play</Text>
                        </View>
                      )}
                    </View>
                  );
                })}
              </ScrollView>
            </View>

            {/* View Full Student Profile & Account Settings */}
            <TouchableOpacity
              style={styles.viewFullProfileButton}
              onPress={() => {
                triggerHaptic('impactLight');
                onClose();
                navigation?.navigate?.('UserProfile');
              }}
              activeOpacity={0.85}
              accessibilityLabel="View full student profile"
            >
              <LinearGradient
                colors={['#6C48DF', '#8E44AD']}
                style={styles.viewFullProfileGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Icon name="account-edit-outline" size={18} color="#FFFFFF" style={{ marginRight: 6 }} />
                <Text style={styles.viewFullProfileText}>View & Edit Student Profile</Text>
              </LinearGradient>
            </TouchableOpacity>
            </ScrollView>
          </LinearGradient>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
};

// ==========================================
// INTERACTIVE BACK BUTTON COMPONENT (HOME STYLE)
// ==========================================
const InteractiveBackButton = ({ onPress }) => {
  const pressScale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(pressScale, {
      toValue: 0.9,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(pressScale, {
      toValue: 1,
      friction: 4,
      tension: 60,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View style={{ transform: [{ scale: pressScale }] }}>
      <TouchableOpacity
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={() => {
          SoundHelper.stop();
          triggerHaptic('impactLight');
          onPress();
        }}
        style={styles.backButton}
        activeOpacity={0.85}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        accessible
        accessibilityRole="button"
        accessibilityLabel="Go back"
      >
        <Icon name="arrow-left" size={20} color="#1E1B4B" />
      </TouchableOpacity>
    </Animated.View>
  );
};

// ==========================================
// INTERACTIVE PROFILE BUTTON COMPONENT (HOME STYLE)
// ==========================================
const InteractiveProfileButton = ({
  onPress,
  onLongPress,
  profileAvatar,
  profileName,
  totalStars,
  maxWidth = 165,
}) => {
  const pressScale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(pressScale, {
      toValue: 0.94,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(pressScale, {
      toValue: 1,
      friction: 4,
      tension: 60,
      useNativeDriver: true,
    }).start();
  };

  const displayName =
    profileName && profileName !== 'Guest Explorer'
      ? profileName
      : 'Little Star';

  return (
    <Animated.View style={{ transform: [{ scale: pressScale }] }}>
      <TouchableOpacity
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[styles.profileCapsule, { maxWidth }]}
        activeOpacity={0.88}
        onPress={() => {
          triggerHaptic('impactLight');
          onPress?.();
        }}
        onLongPress={() => {
          triggerHaptic('impactMedium');
          onLongPress?.();
        }}
        accessibilityLabel="Open player profile"
      >
        <View style={styles.profileAvatarCircle}>
          {isImageAvatar(profileAvatar) ? (
            <Image
              source={{ uri: resolveImageUrl(profileAvatar) }}
              style={styles.profileAvatarImage}
              resizeMode="cover"
            />
          ) : (
            <Text style={styles.profileAvatarEmoji}>{profileAvatar || '🐼'}</Text>
          )}
        </View>
        <View style={styles.profileInfoColumn}>
          <Text
            style={styles.profileNameText}
            numberOfLines={1}
            ellipsizeMode="tail"
            maxFontSizeMultiplier={1.1}
          >
            {displayName}
          </Text>
          <View style={styles.profileStarsRow}>
            <Icon name="star" size={11} color="#F59E0B" style={{ marginRight: 2 }} />
            <Text style={styles.profileStarsCount} maxFontSizeMultiplier={1.1}>
              {totalStars || 0}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

// ==========================================
// STORYBOOK ILLUSTRATION ARTWORKS FOR CARDS
// ==========================================
const GameArtwork = ({ gameTitle, icon }) => {
  switch (gameTitle) {
    case 'Bubble Letters':
      return (
        <View style={styles.artworkContainer}>
          {/* Faint Background Letters Watermark */}
          <Text style={styles.watermarkLetterA}>A</Text>
          <Text style={styles.watermarkLetterB}>B</Text>
          {/* Top-Right Cloud */}
          <View style={styles.cloudTopRight}>
            <View style={styles.cloudPuffMain} />
            <View style={styles.cloudPuffSmall} />
          </View>
          {/* Tiny Yellow Sparkle Stars */}
          <Text style={styles.bubbleStar1}>⭐</Text>
          <Text style={styles.bubbleStar2}>✨</Text>
          {/* 3D Smiling Letters A B C */}
          <View style={styles.lettersRow}>
            {/* Letter A */}
            <View style={[styles.letterBubble, styles.letterBubbleA]}>
              <View style={styles.letterEyesRow}>
                <View style={styles.letterEye}><View style={styles.letterPupil} /></View>
                <View style={styles.letterEye}><View style={styles.letterPupil} /></View>
              </View>
              <Text style={styles.letterGlyph}>A</Text>
              <View style={styles.letterTie} />
            </View>
            {/* Letter B */}
            <View style={[styles.letterBubble, styles.letterBubbleB]}>
              <View style={styles.letterEyesRow}>
                <View style={styles.letterEye}><View style={styles.letterPupil} /></View>
                <View style={styles.letterEye}><View style={styles.letterPupil} /></View>
              </View>
              <Text style={styles.letterGlyph}>B</Text>
              <View style={styles.letterSmileCurve} />
            </View>
            {/* Letter C */}
            <View style={[styles.letterBubble, styles.letterBubbleC]}>
              <View style={styles.letterEyesRow}>
                <View style={styles.letterEye}><View style={styles.letterPupil} /></View>
                <View style={styles.letterEye}><View style={styles.letterPupil} /></View>
              </View>
              <Text style={styles.letterGlyph}>C</Text>
              <View style={styles.letterSmileCurve} />
            </View>
          </View>
          {/* Cute Smiling Cartoon Pencil on Bottom Right */}
          <View style={styles.pencilDecoration}>
            <View style={styles.pencilEraser} />
            <View style={styles.pencilBody} />
            <View style={styles.pencilTip} />
          </View>
        </View>
      );

    case 'Number Train':
      return (
        <View style={styles.artworkContainer}>
          {/* Top Clouds */}
          <View style={styles.cloudTopLeft}>
            <View style={styles.cloudPuffMain} />
            <View style={styles.cloudPuffSmall} />
          </View>
          {/* Train Unit */}
          <View style={styles.trainWrapper}>
            {/* Locomotive Engine */}
            <View style={styles.engineCabin}>
              <View style={styles.engineRoof} />
              <View style={styles.engineChimney}>
                <View style={styles.engineSteamPuff} />
              </View>
              <View style={styles.engineFace}>
                <View style={styles.engineEyesRow}>
                  <View style={styles.engineEyeDot} />
                  <View style={styles.engineEyeDot} />
                </View>
                <View style={styles.engineSmile} />
              </View>
              <View style={styles.engineWheel} />
            </View>
            {/* Wagons with 1, 2, 3 Blocks */}
            <View style={styles.wagonsRow}>
              {/* Wagon 1 - Red */}
              <View style={styles.wagonUnit}>
                <View style={[styles.numberBlock, styles.numberBlockRed]}>
                  <Text style={styles.numberBlockText}>1</Text>
                </View>
                <View style={styles.wagonWheel} />
              </View>
              {/* Wagon 2 - Yellow */}
              <View style={styles.wagonUnit}>
                <View style={[styles.numberBlock, styles.numberBlockYellow]}>
                  <Text style={styles.numberBlockText}>2</Text>
                </View>
                <View style={styles.wagonWheel} />
              </View>
              {/* Wagon 3 - Green */}
              <View style={styles.wagonUnit}>
                <View style={[styles.numberBlock, styles.numberBlockGreen]}>
                  <Text style={styles.numberBlockText}>3</Text>
                </View>
                <View style={styles.wagonWheel} />
              </View>
            </View>
          </View>
          {/* Bottom Green Grassy Meadow */}
          <View style={styles.meadowGround}>
            <Text style={styles.daisyFlower1}>🌼</Text>
            <Text style={styles.daisyFlower2}>🌸</Text>
          </View>
        </View>
      );

    case 'Color Match':
      return (
        <View style={styles.artworkContainer}>
          {/* Rainbow Arc on Right */}
          <View style={styles.rainbowArcContainer}>
            <View style={[styles.rainbowBand, { borderColor: 'rgba(255, 71, 87, 0.7)' }]} />
            <View style={[styles.rainbowBand, styles.rainbowBand2, { borderColor: 'rgba(255, 165, 2, 0.7)' }]} />
            <View style={[styles.rainbowBand, styles.rainbowBand3, { borderColor: 'rgba(46, 213, 115, 0.7)' }]} />
            <View style={[styles.rainbowBand, styles.rainbowBand4, { borderColor: 'rgba(84, 160, 255, 0.7)' }]} />
          </View>
          {/* Floating Stars */}
          <Text style={styles.colorStar1}>⭐</Text>
          <Text style={styles.colorStar2}>✨</Text>
          {/* Artist Palette */}
          <View style={styles.paletteWrapper}>
            <View style={styles.artistPalette}>
              <View style={styles.paletteThumbHole} />
              {/* 5 Paint Blobs */}
              <View style={[styles.paintBlob, styles.paintBlobRed]} />
              <View style={[styles.paintBlob, styles.paintBlobGreen]} />
              <View style={[styles.paintBlob, styles.paintBlobBlue]} />
              <View style={[styles.paintBlob, styles.paintBlobYellow]} />
              <View style={[styles.paintBlob, styles.paintBlobPurple]} />
            </View>
            {/* Paintbrush Crossing */}
            <View style={styles.paintbrush}>
              <View style={styles.brushBristles} />
              <View style={styles.brushFerrule} />
              <View style={styles.brushHandle} />
            </View>
          </View>
        </View>
      );

    case 'Animal Shadow':
      return (
        <View style={styles.artworkContainer}>
          {/* Floating Puzzle Pieces */}
          <Text style={styles.puzzlePieceRed}>🧩</Text>
          <Text style={styles.puzzlePieceYellow}>🧩</Text>
          <Text style={styles.puzzlePieceBlue}>🧩</Text>
          <Text style={styles.puzzlePieceGreen}>🧩</Text>
          {/* Cartoon Lion Face Mascot */}
          <View style={styles.lionWrapper}>
            {/* Scalloped Fluffy Mane */}
            <View style={styles.lionManeOuter} />
            <View style={styles.lionMane}>
              {/* Round Ears */}
              <View style={[styles.lionEar, styles.lionEarLeft]}>
                <View style={styles.lionEarInner} />
              </View>
              <View style={[styles.lionEar, styles.lionEarRight]}>
                <View style={styles.lionEarInner} />
              </View>
              {/* Lion Face */}
              <View style={styles.lionFaceCircle}>
                <View style={styles.lionEyesRow}>
                  <View style={styles.lionEye}><View style={styles.lionPupil} /></View>
                  <View style={styles.lionEye}><View style={styles.lionPupil} /></View>
                </View>
                <View style={styles.lionNose} />
                <View style={styles.lionSmile}>
                  <Text style={styles.lionMouthText}>ω</Text>
                </View>
              </View>
            </View>
          </View>
          {/* Bottom Green Foliage */}
          <View style={styles.meadowGround}>
            <Text style={styles.daisyFlower1}>🌼</Text>
            <Text style={styles.daisyFlower2}>🌿</Text>
          </View>
        </View>
      );

    case 'Fruit Catch':
      return (
        <View style={styles.artworkContainer}>
          <Text style={styles.fruitSparkle1}>✨</Text>
          <Text style={styles.fruitSparkle2}>⭐</Text>
          <View style={styles.fruitBasketWrapper}>
            <View style={styles.fruitRow}>
              <Text style={styles.fruitItem1}>🍎</Text>
              <Text style={styles.fruitItem2}>🍓</Text>
              <Text style={styles.fruitItem3}>🍊</Text>
            </View>
            <Text style={styles.basketEmojiText}>🧺</Text>
          </View>
        </View>
      );

    case 'Shape Builder':
      return (
        <View style={styles.artworkContainer}>
          <Text style={styles.shapeSparkle1}>✨</Text>
          <View style={styles.shapesGrid}>
            <View style={styles.shapesRowTop}>
              <Text style={styles.shapeEmojiBig}>🔷</Text>
              <Text style={styles.shapeEmojiBig}>🔺</Text>
            </View>
            <View style={styles.shapesRowBottom}>
              <Text style={styles.shapeEmojiBig}>🟡</Text>
              <Text style={styles.shapeEmojiBig}>🟩</Text>
            </View>
          </View>
        </View>
      );

    case 'Rhymes Quiz':
      return (
        <View style={styles.artworkContainer}>
          <Text style={styles.musicSparkle1}>✨</Text>
          <View style={styles.rhymesWrapper}>
            <Text style={styles.musicNoteBig}>🎵</Text>
            <Text style={styles.musicNoteMed}>🎶</Text>
            <Text style={styles.rhymeMic}>🎤</Text>
          </View>
        </View>
      );

    case 'Odd One Out':
      return (
        <View style={styles.artworkContainer}>
          <Text style={styles.oddSparkle1}>❓</Text>
          <View style={styles.oddWrapper}>
            <Text style={styles.oddAnimalsText}>🐥 🐥 🐱</Text>
            <Text style={styles.oddMagnifier}>🔍</Text>
          </View>
        </View>
      );

    case 'Memory Match':
      return (
        <View style={styles.artworkContainer}>
          <Text style={styles.memSparkle1}>✨</Text>
          <View style={styles.memoryCardsRow}>
            <View style={styles.memoryCardMini}>
              <Text style={styles.memoryCardMiniText}>⭐</Text>
            </View>
            <View style={styles.memoryCardMini}>
              <Text style={styles.memoryCardMiniText}>⭐</Text>
            </View>
            <Text style={styles.brainEmojiText}>🧠</Text>
          </View>
        </View>
      );

    case 'Balloon Pop':
      return (
        <View style={styles.artworkContainer}>
          <Text style={styles.popConfetti}>🎉</Text>
          <View style={styles.balloonsCluster}>
            <Text style={styles.balloonRed}>🎈</Text>
            <Text style={styles.balloonBlue}>🎈</Text>
            <Text style={styles.balloonYellow}>🎈</Text>
          </View>
        </View>
      );

    case 'Feed Animals':
      return (
        <View style={styles.artworkContainer}>
          <Text style={styles.feedSparkle1}>⭐</Text>
          <View style={styles.feedWrapper}>
            <Text style={styles.animalFaceEmoji}>🐰</Text>
            <Text style={styles.carrotEmoji}>🥕</Text>
            <Text style={styles.bowlEmoji}>🥣</Text>
          </View>
        </View>
      );

    case 'Magic Piano':
      return (
        <View style={styles.artworkContainer}>
          <Text style={styles.pianoNotesText}>🎶 ⭐</Text>
          <View style={styles.pianoWrapper}>
            <Text style={styles.pianoEmoji}>🎹</Text>
            <View style={styles.rainbowKeysRow}>
              <View style={[styles.rainbowKey, { backgroundColor: '#FF4757' }]} />
              <View style={[styles.rainbowKey, { backgroundColor: '#FFA502' }]} />
              <View style={[styles.rainbowKey, { backgroundColor: '#2ED573' }]} />
              <View style={[styles.rainbowKey, { backgroundColor: '#1E90FF' }]} />
              <View style={[styles.rainbowKey, { backgroundColor: '#9C88FF' }]} />
            </View>
          </View>
        </View>
      );

    case 'Sight Words':
      return (
        <View style={styles.artworkContainer}>
          <View style={styles.memoryGrid}>
            <View style={[styles.memoryCardBack, { backgroundColor: '#FFFFFF', borderWidth: 1.5, borderColor: '#FB923C' }]}>
              <Text style={{ fontSize: 10, fontWeight: '900', color: '#7C3AED' }}>help</Text>
            </View>
            <View style={[styles.memoryCardBack, { backgroundColor: '#D946EF' }]}>
              <Text style={styles.memoryCardText}>?</Text>
            </View>
            <View style={[styles.memoryCardBack, { backgroundColor: '#D946EF' }]}>
              <Text style={styles.memoryCardText}>?</Text>
            </View>
            <View style={[styles.memoryCardBack, { backgroundColor: '#FFFFFF', borderWidth: 1.5, borderColor: '#10B981' }]}>
              <Text style={{ fontSize: 10, fontWeight: '900', color: '#059669' }}>go</Text>
            </View>
          </View>
        </View>
      );

    default:
      return (
        <View style={styles.artworkContainer}>
          <Text style={styles.defaultEmojiText}>{icon || '🎮'}</Text>
        </View>
      );
  }
};

// ==========================================
// STORYBOOK METADATA FOR EACH GAME (HOME PASTEL PALETTE)
// ==========================================
const GAME_STORYBOOK_THEMES = {
  'Bubble Letters': {
    categoryBadgeText: '#5B21B6',
    categoryIcon: 'abc',
    categoryTitle: 'Alphabet',
    titleColor: '#1E1B4B',
    subtitleColor: '#4C1D95',
    starsPillBg: '#FFFFFF',
    gradient: ['#DDD6FE', '#EDE9FE'],
    tagline: 'Pop & Learn ABC',
  },
  'Number Train': {
    categoryBadgeText: '#0369A1',
    categoryIcon: '12 33',
    categoryTitle: 'Numbers',
    titleColor: '#1E1B4B',
    subtitleColor: '#075985',
    starsPillBg: '#FFFFFF',
    gradient: ['#BAE6FD', '#E0F2FE'],
    tagline: 'Count & Ride 123',
  },
  'Color Match': {
    categoryBadgeText: '#BE185D',
    categoryIcon: '🎨',
    categoryTitle: 'Colors',
    titleColor: '#1E1B4B',
    subtitleColor: '#9D174D',
    starsPillBg: '#FFFFFF',
    gradient: ['#FBCFE8', '#FCE7F3'],
    tagline: 'Mix & Match Fun',
  },
  'Animal Shadow': {
    categoryBadgeText: '#047857',
    categoryIcon: '🧩',
    categoryTitle: 'Puzzles',
    titleColor: '#1E1B4B',
    subtitleColor: '#065F46',
    starsPillBg: '#FFFFFF',
    gradient: ['#A7F3D0', '#D1FAE5'],
    tagline: 'Find the Shadow',
  },
  'Fruit Catch': {
    categoryBadgeText: '#B45309',
    categoryIcon: '🍎',
    categoryTitle: 'All',
    titleColor: '#1E1B4B',
    subtitleColor: '#92400E',
    starsPillBg: '#FFFFFF',
    gradient: ['#FEF08A', '#FEF9C3'],
    tagline: 'Catch Juicy Fruits',
  },
  'Shape Builder': {
    categoryBadgeText: '#0F766E',
    categoryIcon: '🔷',
    categoryTitle: 'Puzzles',
    titleColor: '#1E1B4B',
    subtitleColor: '#115E59',
    starsPillBg: '#FFFFFF',
    gradient: ['#99F6E4', '#CCFBF1'],
    tagline: 'Snap & Fit Shapes',
  },
  'Rhymes Quiz': {
    categoryBadgeText: '#1D4ED8',
    categoryIcon: '🎵',
    categoryTitle: 'Alphabet',
    titleColor: '#1E1B4B',
    subtitleColor: '#1E40AF',
    starsPillBg: '#FFFFFF',
    gradient: ['#BFDBFE', '#DBEAFE'],
    tagline: 'Sing & Guess Rhymes',
  },
  'Odd One Out': {
    categoryBadgeText: '#BE123C',
    categoryIcon: '🔍',
    categoryTitle: 'Puzzles',
    titleColor: '#1E1B4B',
    subtitleColor: '#9F1239',
    starsPillBg: '#FFFFFF',
    gradient: ['#FECDD3', '#FFE4E6'],
    tagline: 'Find the Mystery',
  },
  'Memory Match': {
    categoryBadgeText: '#6D28D9',
    categoryIcon: '🧠',
    categoryTitle: 'Puzzles',
    titleColor: '#1E1B4B',
    subtitleColor: '#5B21B6',
    starsPillBg: '#FFFFFF',
    gradient: ['#C4B5FD', '#EDE9FE'],
    tagline: 'Find Matching Pairs',
  },
  'Balloon Pop': {
    categoryBadgeText: '#C2410C',
    categoryIcon: '🎈',
    categoryTitle: 'Colors',
    titleColor: '#1E1B4B',
    subtitleColor: '#9A3412',
    starsPillBg: '#FFFFFF',
    gradient: ['#FED7AA', '#FFEDD5'],
    tagline: 'Color Balloons',
  },
  'Feed Animals': {
    categoryBadgeText: '#B45309',
    categoryIcon: '🥕',
    categoryTitle: 'Puzzles',
    titleColor: '#1E1B4B',
    subtitleColor: '#92400E',
    starsPillBg: '#FFFFFF',
    gradient: ['#FDE68A', '#FEF3C7'],
    tagline: 'Yummy Food Time',
  },
  'Magic Piano': {
    categoryBadgeText: '#7E22CE',
    categoryIcon: '🎹',
    categoryTitle: 'Music',
    titleColor: '#1E1B4B',
    subtitleColor: '#6B21A8',
    starsPillBg: '#FFFFFF',
    gradient: ['#E9D5FF', '#F3E8FF'],
    tagline: 'Play Fun Tunes',
  },
  'Sight Words': {
    categoryBadgeText: '#C2410C',
    categoryIcon: '📝',
    categoryTitle: 'Words',
    titleColor: '#1E1B4B',
    subtitleColor: '#9A3412',
    starsPillBg: '#FFFFFF',
    gradient: ['#FFEDD5', '#FEF3C7'],
    tagline: 'Tap & Match Words',
  },
};

// ==========================================
// HOME-STYLE PASTEL GAME CARD COMPONENT
// ==========================================
const GameCard = React.memo(({ item, index = 0, cardWidth, onPress, onOpenLevels, progress }) => {
  const pressScale = useRef(new Animated.Value(1)).current;
  const artScale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    triggerHaptic('impactLight');
    Animated.parallel([
      Animated.spring(pressScale, {
        toValue: 0.95,
        friction: 5,
        tension: 90,
        useNativeDriver: true,
      }),
      Animated.spring(artScale, {
        toValue: 1.08,
        friction: 4,
        tension: 80,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handlePressOut = () => {
    Animated.parallel([
      Animated.spring(pressScale, {
        toValue: 1,
        friction: 4,
        tension: 65,
        useNativeDriver: true,
      }),
      Animated.spring(artScale, {
        toValue: 1,
        friction: 4,
        tension: 65,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handlePress = () => {
    triggerHaptic('impactMedium');
    onPress();
  };

  const stars = progress?.stars || 0;
  const isCompleted = !!progress?.completed;
  const unlockedLevel = isCompleted
    ? MAX_GAME_LEVEL
    : Math.min(MAX_GAME_LEVEL, Math.max(1, progress?.maxLevel || progress?.level || 1));
  const compactCard = (cardWidth || CARD_WIDTH) < 168;

  const LKG_ARCADE_GRADIENTS = [
    ['#FF6B6B', '#EE5253'],
    ['#34D399', '#059669'],
    ['#60A5FA', '#2563EB'],
    ['#A78BFA', '#7C3AED'],
    ['#FBBF24', '#D97706'],
    ['#F472B6', '#DB2777'],
    ['#38BDF8', '#0284C7'],
    ['#FB923C', '#EA580C'],
  ];
  const arcadeGrad = LKG_ARCADE_GRADIENTS[index % LKG_ARCADE_GRADIENTS.length];
  const arcadeAccent = arcadeGrad[1];

  const theme = GAME_STORYBOOK_THEMES[item.title] || {
    categoryBadgeText: '#FFFFFF',
    categoryIcon: item.classGroup ? '🎓' : '⭐',
    categoryTitle: item.category,
    titleColor: '#FFFFFF',
    subtitleColor: '#FFFFFF',
    starsPillBg: 'rgba(255,255,255,0.22)',
    gradient: arcadeGrad,
    tagline: item.tagline || 'Play & Learn',
  };

  return (
    <Animated.View
      style={[
        styles.gameCardWrapper,
        {
          width: cardWidth || CARD_WIDTH,
          transform: [{ scale: pressScale }],
        },
      ]}
    >
      <TouchableOpacity
        style={[styles.gameCard, { borderRadius: 26 }]}
        activeOpacity={0.92}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        accessible
        accessibilityRole="button"
        accessibilityLabel={`Play ${item.title}`}
      >
        <LinearGradient
          colors={arcadeGrad}
          style={[
            styles.gameCardGradient,
            {
              borderRadius: 26,
              paddingVertical: 14,
              paddingHorizontal: 10,
              borderWidth: 2,
              borderColor: 'rgba(255,255,255,0.45)',
              borderBottomWidth: 5,
              borderBottomColor: 'rgba(0,0,0,0.22)',
              overflow: 'hidden',
            },
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          {/* Decorative LKG Arcade Bubbles */}
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              top: -14,
              right: -14,
              width: 60,
              height: 60,
              borderRadius: 30,
              backgroundColor: 'rgba(255,255,255,0.16)',
            }}
          />
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              bottom: -10,
              left: -10,
              width: 48,
              height: 48,
              borderRadius: 24,
              backgroundColor: 'rgba(255,255,255,0.12)',
            }}
          />

          {/* Top Arcade Header Bar */}
          <View style={styles.cardHeaderRow}>
            <View
              style={{
                width: 26,
                height: 26,
                borderRadius: 13,
                backgroundColor: 'rgba(255,255,255,0.25)',
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <Text style={{ fontSize: 13 }}>🎮</Text>
            </View>

            {isCompleted ? (
              <View style={styles.cardWonCrownPill}>
                <Text style={styles.cardWonCrownText} maxFontSizeMultiplier={1.05}>
                  👑 WON
                </Text>
              </View>
            ) : (
              <TouchableOpacity
                onPress={onOpenLevels || handlePress}
                hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                style={{
                  backgroundColor: 'rgba(255,255,255,0.28)',
                  paddingHorizontal: 8,
                  paddingVertical: 3,
                  borderRadius: 10,
                  borderWidth: 1,
                  borderColor: 'rgba(255,255,255,0.55)',
                }}
              >
                <Text style={{ fontSize: 10, fontWeight: '900', color: '#FFFFFF' }} numberOfLines={1}>
                  {item.levelsLabel || '50 Lv'}
                </Text>
              </TouchableOpacity>
            )}
          </View>

          {/* 3D Glossy White Icon Circle (LKG Arcade Style) */}
          <Animated.View
            style={[
              styles.artworkCenterWrapper,
              {
                width: 66,
                height: 66,
                borderRadius: 33,
                backgroundColor: '#FFFFFF',
                borderWidth: 2.5,
                borderColor: 'rgba(255,255,255,0.85)',
                elevation: 4,
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.16,
                shadowRadius: 4,
                marginVertical: 6,
                transform: [{ scale: artScale }],
              },
            ]}
          >
            <GameArtwork gameTitle={item.title} icon={item.icon} />
          </Animated.View>

          {/* Card Title & Translucent Subtitle Pill */}
          <View style={styles.cardTitleBlock}>
            <Text
              style={[
                styles.storybookCardTitle,
                {
                  color: '#FFFFFF',
                  fontSize: compactCard ? 13.5 : 15,
                  textShadowColor: 'rgba(0,0,0,0.18)',
                  textShadowOffset: { width: 0, height: 1 },
                  textShadowRadius: 2,
                },
              ]}
              numberOfLines={2}
              adjustsFontSizeToFit
              minimumFontScale={0.82}
              maxFontSizeMultiplier={1.15}
            >
              {item.title}
            </Text>
            <View
              style={{
                backgroundColor: 'rgba(255,255,255,0.22)',
                paddingHorizontal: 8,
                paddingVertical: 2,
                borderRadius: 10,
                marginTop: 3,
              }}
            >
              <Text
                style={{
                  color: '#FFFFFF',
                  fontSize: compactCard ? 10 : 11,
                  fontWeight: '800',
                  textAlign: 'center',
                }}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.82}
                maxFontSizeMultiplier={1.15}
              >
                {item.isExternalClassGame ? theme.tagline : `${theme.tagline} • ${stars}⭐`}
              </Text>
            </View>
          </View>

          {/* LKG Arcade Chunky White Push Button */}
          <View
            style={{
              backgroundColor: '#FFFFFF',
              paddingHorizontal: 14,
              paddingVertical: 6,
              borderRadius: 14,
              elevation: 3,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.15,
              shadowRadius: 3,
              borderBottomWidth: 3,
              borderBottomColor: '#CBD5E1',
              marginTop: 6,
            }}
          >
            <Text
              style={{
                fontSize: compactCard ? 10.5 : 11.5,
                fontWeight: '900',
                letterSpacing: 0.4,
                color: arcadeAccent,
              }}
              numberOfLines={1}
            >
              {isCompleted
                ? '👑 PLAY AGAIN ▶'
                : unlockedLevel > 1
                  ? `LV.${unlockedLevel} PLAY ▶`
                  : 'PLAY GAME ▶'}
            </Text>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
});

// ==========================================
// CATEGORY TAB COMPONENT (HOME LAVENDER PILLS)
// ==========================================
const CategoryTab = React.memo(({ category, selected, onPress }) => {
  const pressScale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(pressScale, {
      toValue: 0.94,
      friction: 5,
      tension: 90,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(pressScale, {
      toValue: 1,
      friction: 4,
      tension: 65,
      useNativeDriver: true,
    }).start();
  };

  const handlePress = () => {
    triggerHaptic('impactLight');
    onPress();
  };

  const categoryMeta = {
    All: { label: 'All Games', icon: '⭐' },
    Alphabet: { label: 'ABC', badge: 'abc', badgeBg: '#7C3AED' },
    Numbers: { label: '123', badge: '123', badgeBg: '#0284C7' },
    Colors: { label: 'Colors', emoji: '🎨' },
    Puzzles: { label: 'Puzzles', emoji: '🧩' },
    Music: { label: 'Music', emoji: '🎵' },
  };

  const meta = categoryMeta[category] || { label: category, emoji: '🎮' };

  return (
    <Animated.View style={{ transform: [{ scale: pressScale }] }}>
      <TouchableOpacity
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        activeOpacity={0.85}
        style={styles.categoryTabTouchable}
      >
        {selected ? (
          <LinearGradient
            colors={['#8B5CF6', '#6D28D9']}
            style={styles.categoryTabActive}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={styles.categoryEmojiBubbleActive}>
              <Text style={styles.categoryActiveEmoji}>{meta.icon || meta.emoji || '⭐'}</Text>
            </View>
            <Text style={styles.categoryActiveText} maxFontSizeMultiplier={1.1}>
              {meta.label}
            </Text>
          </LinearGradient>
        ) : (
          <View style={styles.categoryTabInactive}>
            {meta.badge ? (
              <View style={[styles.categoryBadgeSquare, { backgroundColor: meta.badgeBg }]}>
                <Text style={styles.categoryBadgeSquareText} maxFontSizeMultiplier={1.05}>
                  {meta.badge}
                </Text>
              </View>
            ) : meta.emoji || meta.icon ? (
              <View style={styles.categoryEmojiBubbleInactive}>
                <Text style={styles.categoryInactiveEmoji}>{meta.emoji || meta.icon}</Text>
              </View>
            ) : null}
            <Text style={styles.categoryInactiveText} maxFontSizeMultiplier={1.1}>
              {meta.label}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
});

// ==========================================
// LEVEL SELECTION MODAL (50 Levels across Ages 1–12)
// ==========================================
const LevelSelectionModal = ({ visible, game, progress, onClose, onSelectLevel }) => {
  const { width: winWidth, height: winHeight } = useWindowDimensions();
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const scaleAnim = useRef(new Animated.Value(0.85)).current;

  useEffect(() => {
    if (visible) {
      fadeAnim.setValue(0);
      scaleAnim.setValue(0.85);
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 6,
          tension: 60,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, fadeAnim, scaleAnim]);

  if (!visible || !game) return null;

  const isCompleted = !!progress?.completed;
  const maxUnlockedLevel = isCompleted
    ? MAX_GAME_LEVEL
    : Math.min(MAX_GAME_LEVEL, Math.max(1, progress?.maxLevel || progress?.level || 1));
  const currentLevel = Math.min(MAX_GAME_LEVEL, Math.max(1, progress?.level || 1));
  const levels = Array.from(
    { length: MAX_GAME_LEVEL },
    (_, idx) => idx + 1
  );

  return (
    <Modal transparent visible={visible} onRequestClose={onClose} statusBarTranslucent={true}>
      <Animated.View style={[styles.levelModalOverlay, { opacity: fadeAnim }]}>
        <Animated.View
          style={[
            styles.levelModalContentWrapper,
            {
              width: Math.min(460, Math.max(300, winWidth - 20)),
              maxHeight: Math.round(winHeight * 0.9),
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <LinearGradient
            colors={['#F5F3FF', '#FFFFFF', '#EDE9FE']}
            style={[styles.levelModalContent, { maxHeight: '100%' }]}
          >
            {/* Top Row with Banner + Right-Side Cut Icon */}
            <View style={{ width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 10, paddingHorizontal: 40, minHeight: 36 }}>
              <View style={[styles.levelModalHeaderBanner, { marginBottom: 0 }]}>
                <Text style={styles.levelModalHeaderBannerText}>
                  {isCompleted ? `👑 ALL ${MAX_GAME_LEVEL} LEVELS UNLOCKED! 👑` : `⭐ ${MAX_GAME_LEVEL} LEVELS ⭐`}
                </Text>
              </View>
              <TouchableOpacity
                style={[styles.profileModalCloseButton, { top: 0, right: 0 }]}
                onPress={() => {
                  triggerHaptic('impactLight');
                  onClose();
                }}
                hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                accessibilityLabel="Close level selector"
              >
                <LinearGradient
                  colors={['#F43F5E', '#E11D48']}
                  style={styles.profileModalCloseGradient}
                >
                  <Icon name="close" size={20} color="#FFFFFF" />
                </LinearGradient>
              </TouchableOpacity>
            </View>

            {/* Game Info Block */}
            <View style={styles.levelModalTitleBlock}>
              <Text style={styles.levelModalGameEmoji}>{game.icon}</Text>
              <Text style={styles.levelModalGameTitle}>{game.title}</Text>
              <Text style={styles.levelModalGameSub}>
                {isCompleted
                  ? `All ${MAX_GAME_LEVEL} levels mastered! Choose any level:`
                  : `Progress: Lv. ${maxUnlockedLevel}/${MAX_GAME_LEVEL} • Tap any unlocked level to play!`}
              </Text>
            </View>

            {/* All 50 Levels Grid (Bigger & Scrollable) */}
            <ScrollView
              showsVerticalScrollIndicator={true}
              nestedScrollEnabled={true}
              style={{ width: '100%', maxHeight: Math.round(winHeight * 0.56) }}
              contentContainerStyle={[styles.levelGridContainer, { paddingBottom: 20 }]}
            >
              {levels.map((lvl) => {
                const isCurrent = lvl === currentLevel && !isCompleted;
                const isMastered = isCompleted || lvl < maxUnlockedLevel;

                return (
                  <TouchableOpacity
                    key={lvl}
                    style={[
                      styles.levelCardButton,
                      isCurrent && styles.levelCardCurrent,
                    ]}
                    activeOpacity={0.75}
                    onPress={() => {
                      triggerHaptic('impactMedium');
                      onSelectLevel(lvl);
                    }}
                  >
                    <LinearGradient
                      colors={
                        isMastered
                          ? ['#10B981', '#059669']
                          : ['#8B5CF6', '#6D28D9']
                      }
                      style={styles.levelCardGradient}
                    >
                      <Text style={styles.levelCardNumberText}>{lvl}</Text>
                      <Text style={styles.levelCardSubText}>
                        {isMastered ? '⭐ Won' : 'Play'}
                      </Text>
                    </LinearGradient>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </LinearGradient>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
};

// ==========================================
// MAIN GAME SCREEN (HOME LAVENDER DESIGN)
// ==========================================
const GameScreenNav = ({ navigation }) => {
  const {
    top: topInset,
    bottom: bottomInset,
    left: leftInset,
    right: rightInset,
    statusBarHeight,
    insets,
    isTablet,
    headerMinHeight,
    headerPaddingTop,
    headerPaddingBottom,
  } = useScreenInsets();
  const { width, height } = useWindowDimensions();

  const isLandscape = width > height;
  const isCompactPhone = width < 360;
  const isTabletDevice = isTablet || Math.min(width, height) >= 700;
  const safeHorizontalWidth = Math.max(0, width - leftInset - rightInset);
  const containerWidth = Math.min(safeHorizontalWidth, HUB_CONTENT_MAX_WIDTH);
  const columns = isTabletDevice || (isLandscape && width >= 700) ? 3 : 2;
  const totalGap = HUB_CARD_GAP * (columns - 1);
  const cardWidth = Math.floor(
    (containerWidth - HUB_HORIZONTAL_PADDING * 2 - totalGap) / columns
  );

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeGame, setActiveGame] = useState(null);
  const [gameProgress, setGameProgress] = useState({});
  const [profileName, setProfileName] = useState('Little Star');
  const [profileAvatar, setProfileAvatar] = useState('🐼');
  const [profileModalVisible, setProfileModalVisible] = useState(false);
  const [levelSelectModal, setLevelSelectModal] = useState({ visible: false, game: null });
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const gameTransitionAnim = useRef(new Animated.Value(0)).current;
  const [isRollingSurprise, setIsRollingSurprise] = useState(false);
  const surpriseRollAnim = useRef(new Animated.Value(0)).current;
  const starsPillScale = useRef(new Animated.Value(1)).current;

  const categories = ['All', 'Alphabet', 'Numbers', 'Colors', 'Puzzles', 'Music'];
  const GAME_PROGRESS_KEY = '@kahaniland_game_progress_v2';

  const games = useMemo(
    () => [
      {
        id: 1,
        title: 'Bubble Letters',
        icon: '🔤',
        category: 'Alphabet',
        component: BubbleLettersGame,
      },
      {
        id: 2,
        title: 'Number Train',
        icon: '🚂',
        category: 'Numbers',
        component: NumberTrainGame,
      },
      {
        id: 3,
        title: 'Color Match',
        icon: '🎨',
        category: 'Colors',
        component: ColorMatchGame,
      },
      {
        id: 4,
        title: 'Animal Shadow',
        icon: '🦁',
        category: 'Puzzles',
        component: AnimalShadowGame,
      },
      {
        id: 5,
        title: 'Fruit Catch',
        icon: '🍎',
        category: 'All',
        component: FruitCatchGame,
      },
      {
        id: 6,
        title: 'Shape Builder',
        icon: '🔷',
        category: 'Puzzles',
        component: ShapeBuilderGame,
      },
      {
        id: 7,
        title: 'Rhymes Quiz',
        icon: '🎵',
        category: 'Alphabet',
        component: RhymesQuizGame,
      },
      {
        id: 8,
        title: 'Odd One Out',
        icon: '🔍',
        category: 'Puzzles',
        component: OddOneOutGame,
      },
      {
        id: 9,
        title: 'Memory Match',
        icon: '🧠',
        category: 'Puzzles',
        component: MemoryMatchGame,
      },
      {
        id: 10,
        title: 'Balloon Pop',
        icon: '🎈',
        category: 'Colors',
        component: BalloonPopGame,
      },
      {
        id: 11,
        title: 'Feed Animals',
        icon: '🥕',
        category: 'Puzzles',
        component: AnimalFeederGame,
      },
      {
        id: 12,
        title: 'Magic Piano',
        icon: '🎹',
        category: 'Music',
        component: MusicPianoGame,
      },
      {
        id: 13,
        title: 'Sight Words',
        icon: '📝',
        category: 'Words',
        component: SightWordsMatchGame,
      },
      // Nursery Games (10)
      {
        id: 101,
        title: 'Alphabet Match',
        icon: '🔤',
        category: 'Alphabet',
        classGroup: 'Nursery',
        levelsLabel: '20 Lv',
        tagline: 'A-Z Match',
        gradient: ['#FFE4E6', '#FECDD3'],
        isExternalClassGame: true,
        renderExternal: (onClose) => <AlphabetMatchGame onBack={onClose} />,
      },
      {
        id: 102,
        title: 'Number Puzzle',
        icon: '🔢',
        category: 'Numbers',
        classGroup: 'Nursery',
        levelsLabel: '20 Lv',
        tagline: 'Count 1-20',
        gradient: ['#E0F2FE', '#BAE6FD'],
        isExternalClassGame: true,
        renderExternal: (onClose) => <NumberGame onBack={onClose} />,
      },
      {
        id: 103,
        title: 'Color Match',
        icon: '🎨',
        category: 'Colors',
        classGroup: 'Nursery',
        levelsLabel: '20 Lv',
        tagline: 'Color Fun',
        gradient: ['#FEF3C7', '#FDE68A'],
        isExternalClassGame: true,
        renderExternal: (onClose) => <ColorGame onBack={onClose} />,
      },
      {
        id: 104,
        title: 'Animal Quiz',
        icon: '🦁',
        category: 'Puzzles',
        classGroup: 'Nursery',
        levelsLabel: '20 Lv',
        tagline: 'Animal Quiz',
        gradient: ['#DCFCE7', '#BBF7D0'],
        isExternalClassGame: true,
        renderExternal: (onClose) => <AnimalQuizGame onBack={onClose} />,
      },
      {
        id: 105,
        title: 'Fruit Match',
        icon: '🍎',
        category: 'Puzzles',
        classGroup: 'Nursery',
        levelsLabel: '20 Lv',
        tagline: 'Yummy Fruits',
        gradient: ['#FFEDD5', '#FED7AA'],
        isExternalClassGame: true,
        renderExternal: (onClose) => <FruitGame onBack={onClose} />,
      },
      {
        id: 106,
        title: 'Shape Fun',
        icon: '🔷',
        category: 'Puzzles',
        classGroup: 'Nursery',
        levelsLabel: '20 Lv',
        tagline: 'Shapes',
        gradient: ['#E0E7FF', '#C7D2FE'],
        isExternalClassGame: true,
        renderExternal: (onClose) => <ShapeGame onBack={onClose} />,
      },
      {
        id: 107,
        title: 'Balloon Match',
        icon: '🎈',
        category: 'Colors',
        classGroup: 'Nursery',
        levelsLabel: '20 Lv',
        tagline: 'Balloon Pairs',
        gradient: ['#FCE7F3', '#FBCFE8'],
        isExternalClassGame: true,
        renderExternal: (onClose) => <NurseryBalloonPopGame onBack={onClose} grade="Nursery" />,
      },
      {
        id: 108,
        title: 'Memory Match',
        icon: '🧠',
        category: 'Puzzles',
        classGroup: 'Nursery',
        levelsLabel: '10 Lv',
        tagline: 'Twin Cards',
        gradient: ['#EDE9FE', '#DDD6FE'],
        isExternalClassGame: true,
        renderExternal: (onClose) => <NurseryMemoryMatchGame onBack={onClose} />,
      },
      {
        id: 109,
        title: 'Animal Sounds',
        icon: '🐮',
        category: 'Music',
        classGroup: 'Nursery',
        levelsLabel: '36 Sounds',
        tagline: 'Funny Sounds',
        gradient: ['#D1FAE5', '#A7F3D0'],
        isExternalClassGame: true,
        renderExternal: (onClose) => <AnimalSoundsGame onBack={onClose} />,
      },
      {
        id: 110,
        title: 'Star Catch',
        icon: '⭐',
        category: 'Colors',
        classGroup: 'Nursery',
        levelsLabel: '20 Lv',
        tagline: 'Catch Stars',
        gradient: ['#FEF9C3', '#FEF08A'],
        isExternalClassGame: true,
        renderExternal: (onClose) => <StarCatchGame onBack={onClose} />,
      },
      // LKG Games (6)
      {
        id: 201,
        title: 'Memory Match',
        icon: '🧠',
        category: 'Puzzles',
        classGroup: 'LKG',
        levelsLabel: '20 Lv',
        tagline: 'Animal Pairs',
        gradient: ['#FCE7F3', '#FBCFE8'],
        isExternalClassGame: true,
        renderExternal: (onClose) => (
          <LkgGamesScreen navigation={navigation} initialGame="memory" onExitToHomeGames={onClose} />
        ),
      },
      {
        id: 202,
        title: 'Picture Match',
        icon: '🖼️',
        category: 'Puzzles',
        classGroup: 'LKG',
        levelsLabel: '20 Lv',
        tagline: 'Match Pictures',
        gradient: ['#E0F2FE', '#BAE6FD'],
        isExternalClassGame: true,
        renderExternal: (onClose) => (
          <LkgGamesScreen navigation={navigation} initialGame="match" onExitToHomeGames={onClose} />
        ),
      },
      {
        id: 203,
        title: 'Sliding Puzzle',
        icon: '🧩',
        category: 'Puzzles',
        classGroup: 'LKG',
        levelsLabel: 'Puzzle',
        tagline: 'Animal Tiles',
        gradient: ['#EDE9FE', '#DDD6FE'],
        isExternalClassGame: true,
        renderExternal: (onClose) => (
          <LkgGamesScreen navigation={navigation} initialGame="puzzle" onExitToHomeGames={onClose} />
        ),
      },
      {
        id: 204,
        title: 'Counting Fun',
        icon: '🔢',
        category: 'Numbers',
        classGroup: 'LKG',
        levelsLabel: '20 Lv',
        tagline: 'Count & Tap',
        gradient: ['#DCFCE7', '#BBF7D0'],
        isExternalClassGame: true,
        renderExternal: (onClose) => (
          <LkgGamesScreen navigation={navigation} initialGame="counting" onExitToHomeGames={onClose} />
        ),
      },
      {
        id: 205,
        title: 'Balloon Pop',
        icon: '🎈',
        category: 'Colors',
        classGroup: 'LKG',
        levelsLabel: 'Arcade',
        tagline: 'Connected Pop',
        gradient: ['#FFE4E6', '#FECDD3'],
        isExternalClassGame: true,
        renderExternal: (onClose) => (
          <LkgGamesScreen navigation={navigation} initialGame="balloon" onExitToHomeGames={onClose} />
        ),
      },
      {
        id: 206,
        title: 'Shapes & Colors',
        icon: '🎨',
        category: 'Colors',
        classGroup: 'LKG',
        levelsLabel: '20 Lv',
        tagline: 'Shapes & Colors',
        gradient: ['#FEF3C7', '#FDE68A'],
        isExternalClassGame: true,
        renderExternal: (onClose) => (
          <LkgGamesScreen navigation={navigation} initialGame="shapes" onExitToHomeGames={onClose} />
        ),
      },
      // UKG Games (3)
      {
        id: 301,
        title: 'Math Quest',
        icon: '🧮',
        category: 'Numbers',
        classGroup: 'UKG',
        levelsLabel: '30 Lv',
        tagline: 'Add & Subtract',
        gradient: ['#FFEDD5', '#FED7AA'],
        isExternalClassGame: true,
        renderExternal: (onClose) => <MathQuestGame onBack={onClose} />,
      },
      {
        id: 302,
        title: 'Spelling Master',
        icon: '📝',
        category: 'Alphabet',
        classGroup: 'UKG',
        levelsLabel: '30 Lv',
        tagline: 'Spell Words',
        gradient: ['#E0E7FF', '#C7D2FE'],
        isExternalClassGame: true,
        renderExternal: (onClose) => <SpellingMasterGame onBack={onClose} />,
      },
      {
        id: 303,
        title: 'Word Match Quest',
        icon: '🔍',
        category: 'Alphabet',
        classGroup: 'UKG',
        levelsLabel: '25 Lv',
        tagline: 'Word Pairs',
        gradient: ['#D1FAE5', '#A7F3D0'],
        isExternalClassGame: true,
        renderExternal: (onClose) => <WordMatchQuestGame onBack={onClose} />,
      },
    ],
    [navigation]
  );

  useFocusEffect(
    useCallback(() => {
      try {
        if (Platform.OS === 'android') {
          StatusBar.setTranslucent?.(true);
          StatusBar.setBackgroundColor?.('transparent');
          StatusBar.setBarStyle?.('dark-content');
        }
      } catch (_) {}
    }, [])
  );

  useEffect(() => {
    const updateUserFromSession = (user) => {
      if (!user) return;
      const resolvedName = user.student_name || user.studentName || user.name || user.userName;
      if (resolvedName && resolvedName !== 'Guest Explorer') {
        setProfileName(resolvedName);
      } else {
        setProfileName('Little Star');
      }
      const resolvedAvatar = user.avatar || user.profile_image || user.profileImage || user.photo;
      if (resolvedAvatar) {
        setProfileAvatar(resolvedAvatar);
      }
    };

    try {
      updateUserFromSession(sessionService.getCurrentUser?.());
    } catch (_) {}

    const unsubSession = sessionService?.subscribe?.(updateUserFromSession);

    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 200,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start();

    loadProgress();

    return () => {
      unsubSession?.();
      SoundHelper.stop();
    };
  }, [fadeAnim]);

  const loadProgress = async () => {
    try {
      const saved = await safeStorage.getItem(GAME_PROGRESS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          const upgraded = {};
          Object.keys(parsed).forEach((k) => {
            const isCompleted = !!parsed[k]?.completed;
            upgraded[k] = {
              completed: isCompleted,
              stars: parsed[k]?.stars || 0,
              level: isCompleted ? MAX_GAME_LEVEL : Math.min(MAX_GAME_LEVEL, Math.max(1, parsed[k]?.level || 1)),
              maxLevel: isCompleted ? MAX_GAME_LEVEL : Math.min(MAX_GAME_LEVEL, Math.max(1, parsed[k]?.maxLevel || 1)),
            };
          });
          setGameProgress(upgraded);
          return;
        }
      }
    } catch (error) {
      console.log('Error loading progress:', error);
    }
    const initialProgress = {
      'Bubble Letters': { completed: false, stars: 0, level: 1, maxLevel: 1 },
      'Number Train': { completed: false, stars: 0, level: 1, maxLevel: 1 },
      'Color Match': { completed: false, stars: 0, level: 1, maxLevel: 1 },
      'Animal Shadow': { completed: false, stars: 0, level: 1, maxLevel: 1 },
      'Fruit Catch': { completed: false, stars: 0, level: 1, maxLevel: 1 },
      'Shape Builder': { completed: false, stars: 0, level: 1, maxLevel: 1 },
      'Rhymes Quiz': { completed: false, stars: 0, level: 1, maxLevel: 1 },
      'Odd One Out': { completed: false, stars: 0, level: 1, maxLevel: 1 },
      'Memory Match': { completed: false, stars: 0, level: 1, maxLevel: 1 },
      'Balloon Pop': { completed: false, stars: 0, level: 1, maxLevel: 1 },
      'Feed Animals': { completed: false, stars: 0, level: 1, maxLevel: 1 },
      'Magic Piano': { completed: false, stars: 0, level: 1, maxLevel: 1 },
      'Sight Words': { completed: false, stars: 0, level: 1, maxLevel: 1 },
    };
    setGameProgress(initialProgress);
  };

  const handleGameComplete = useCallback((gameTitle, completed, playedLevel = 1) => {
    setGameProgress((prev) => {
      const existing = prev[gameTitle] || { level: 1, maxLevel: 1, stars: 0, completed: false };
      const currentLevel = playedLevel || existing.level || 1;
      const nextMaxLevel = completed
        ? Math.min(MAX_GAME_LEVEL, Math.max(existing.maxLevel || 1, currentLevel + 1))
        : (existing.maxLevel || 1);
      const isFullyCompleted = (completed && currentLevel >= MAX_GAME_LEVEL) || !!existing.completed;
      const earnedStars = completed
        ? Math.min(3, Math.max(existing.stars || 0, Math.ceil(currentLevel / 16.67)))
        : (existing.stars || 0);

      const updated = {
        ...prev,
        [gameTitle]: {
          completed: isFullyCompleted,
          stars: isFullyCompleted ? 3 : earnedStars,
          level: Math.min(MAX_GAME_LEVEL, currentLevel),
          maxLevel: isFullyCompleted ? MAX_GAME_LEVEL : nextMaxLevel,
        },
      };
      safeStorage.setItem(GAME_PROGRESS_KEY, JSON.stringify(updated)).catch(() => {});
      return updated;
    });
  }, []);

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return games.filter((game) => {
      const matchesCat =
        selectedCategory === 'All' ||
        game.category === selectedCategory ||
        game.classGroup === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        game.title.toLowerCase().includes(q) ||
        game.category.toLowerCase().includes(q) ||
        (game.classGroup && game.classGroup.toLowerCase().includes(q))
      );
    });
  }, [games, searchQuery, selectedCategory]);

  const handleStartGameWithLevel = useCallback(
    (game, selectedLevel = 1) => {
      triggerHaptic('impactMedium');
      gameTransitionAnim.setValue(0);
      const GameComponent = game.component;
      setActiveGame(
        <GameComponent
          initialLevel={selectedLevel}
          onClose={() => {
            SoundHelper.stop();
            Animated.timing(gameTransitionAnim, {
              toValue: 0,
              duration: 160,
              useNativeDriver: true,
            }).start(() => {
              setActiveGame(null);
            });
          }}
          onGameComplete={handleGameComplete}
        />
      );
      Animated.spring(gameTransitionAnim, {
        toValue: 1,
        friction: 7,
        tension: 65,
        useNativeDriver: true,
      }).start();
    },
    [gameTransitionAnim, handleGameComplete]
  );

  const handleGamePress = useCallback(
    (game) => {
      triggerHaptic('impactMedium');
      if (game.isExternalClassGame && typeof game.renderExternal === 'function') {
        gameTransitionAnim.setValue(0);
        const closeExternal = () => {
          SoundHelper.stop();
          Animated.timing(gameTransitionAnim, {
            toValue: 0,
            duration: 160,
            useNativeDriver: true,
          }).start(() => {
            setActiveGame(null);
          });
        };
        setActiveGame(game.renderExternal(closeExternal));
        Animated.spring(gameTransitionAnim, {
          toValue: 1,
          friction: 7,
          tension: 65,
          useNativeDriver: true,
        }).start();
        return;
      }

      const progress = gameProgress[game.title] || {};
      const isCompleted = !!progress.completed;
      const maxUnlocked = isCompleted
        ? MAX_GAME_LEVEL
        : Math.min(MAX_GAME_LEVEL, Math.max(1, progress.maxLevel || progress.level || 1));

      if (isCompleted || maxUnlocked > 1) {
        setLevelSelectModal({ visible: true, game });
      } else {
        handleStartGameWithLevel(game, 1);
      }
    },
    [gameProgress, gameTransitionAnim, handleStartGameWithLevel]
  );

  const handleSelectLevelFromModal = (lvl) => {
    if (levelSelectModal.game) {
      const gameToPlay = levelSelectModal.game;
      setLevelSelectModal({ visible: false, game: null });
      handleStartGameWithLevel(gameToPlay, lvl);
    }
  };

  const handleSurpriseGame = useCallback(() => {
    if (isRollingSurprise) return;
    setIsRollingSurprise(true);
    triggerHaptic('impactHeavy');

    surpriseRollAnim.setValue(0);
    Animated.sequence([
      Animated.timing(surpriseRollAnim, {
        toValue: 1,
        duration: 380,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(surpriseRollAnim, {
        toValue: 0,
        friction: 4,
        tension: 50,
        useNativeDriver: true,
      }),
    ]).start();

    const pool = filteredGames.length > 0 ? filteredGames : games;
    const randomIdx = Math.floor(Math.random() * pool.length);
    const chosenGame = pool[randomIdx];

    setTimeout(() => {
      setIsRollingSurprise(false);
      if (chosenGame) handleGamePress(chosenGame);
    }, 420);
  }, [filteredGames, games, handleGamePress, isRollingSurprise, surpriseRollAnim]);

  const handleStarsPillTap = useCallback(() => {
    triggerHaptic('impactLight');
    Animated.sequence([
      Animated.spring(starsPillScale, {
        toValue: 1.12,
        friction: 4,
        tension: 90,
        useNativeDriver: true,
      }),
      Animated.spring(starsPillScale, {
        toValue: 1,
        friction: 4,
        tension: 60,
        useNativeDriver: true,
      }),
    ]).start();
    setProfileModalVisible(true);
  }, [starsPillScale]);

  const handleToggleSearch = useCallback(() => {
    setSearchOpen((prev) => {
      if (prev) setSearchQuery('');
      return !prev;
    });
  }, []);

  const renderGameItem = useCallback(
    ({ item, index }) => (
      <GameCard
        item={item}
        index={index}
        cardWidth={cardWidth}
        onPress={() => handleGamePress(item)}
        onOpenLevels={() => setLevelSelectModal({ visible: true, game: item })}
        progress={gameProgress[item.title]}
      />
    ),
    [cardWidth, gameProgress, handleGamePress]
  );

  const keyExtractor = useCallback((item) => item.id.toString(), []);

  const totalGames = games.length;
  const completedGames = Object.values(gameProgress).filter((p) => p.completed).length;
  const totalStars = Object.values(gameProgress).reduce(
    (sum, p) => sum + (p.stars || 0),
    0
  );
  const maxTotalStars = totalGames * 3;
  const starPercent = Math.min(100, Math.round((totalStars / Math.max(1, maxTotalStars)) * 100));

  useEffect(() => {
    const onBackPress = () => {
      if (activeGame) {
        SoundHelper.stop();
        Animated.timing(gameTransitionAnim, {
          toValue: 0,
          duration: 160,
          useNativeDriver: true,
        }).start(() => {
          setActiveGame(null);
        });
        return true;
      }
      if (levelSelectModal.visible) {
        setLevelSelectModal({ visible: false, game: null });
        return true;
      }
      if (profileModalVisible) {
        setProfileModalVisible(false);
        return true;
      }
      navigation.goBack();
      return true;
    };

    const backSubscription = BackHandler.addEventListener(
      'hardwareBackPress',
      onBackPress
    );

    return () => backSubscription.remove();
  }, [activeGame, gameTransitionAnim, levelSelectModal.visible, navigation, profileModalVisible]);

  const headerTopPadding = isLandscape
    ? Math.max(insets?.top || 8, 8)
    : Math.max(
        (statusBarHeight ||
          topInset ||
          (Platform.OS === 'android' ? StatusBar.currentHeight || 22 : 22)) + 6,
        18
      );
  const headerBtnSize = isCompactPhone ? 36 : 38;
  const brandLogoHeight = isCompactPhone ? 31 : 38;
  const brandLogoWidth = Math.round(brandLogoHeight * 1.45);
  const profilePillMaxWidth = isCompactPhone
    ? Math.max(96, containerWidth - 196)
    : 165;

  const renderHubHeader = useCallback(() => {
    return (
      <View style={styles.hubListHeaderWrap}>
        {/* LKG-Style Arcade PlayZone Hero Banner */}
        {!searchOpen && !isLandscape && (
          <View style={styles.heroGoalWrapper}>
            <LinearGradient
              colors={['#7C3AED', '#9333EA', '#A855F7']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[
                styles.heroGoalCard,
                {
                  borderRadius: 24,
                  borderWidth: 2,
                  borderColor: 'rgba(255,255,255,0.45)',
                  overflow: 'hidden',
                },
              ]}
            >
              <View style={styles.heroGoalTopRow}>
                <View style={styles.heroGoalTextCol}>
                  <View
                    style={{
                      alignSelf: 'flex-start',
                      backgroundColor: 'rgba(255,255,255,0.2)',
                      paddingHorizontal: 8,
                      paddingVertical: 3,
                      borderRadius: 10,
                      marginBottom: 4,
                    }}
                  >
                    <Text style={{ fontSize: 10, fontWeight: '900', color: '#FEF08A' }}>
                      🎮 ARCADE PLAYZONE 🕹️
                    </Text>
                  </View>
                  <Text style={[styles.heroGoalTitle, { fontSize: 20 }]} maxFontSizeMultiplier={1.15}>
                    Play & Learn!
                  </Text>
                  <Text
                    style={styles.heroGoalSubtitle}
                    numberOfLines={2}
                    maxFontSizeMultiplier={1.1}
                  >
                    मज़ेदार खेल, पहेलियां और सीख • {games.length} Games 🎈
                  </Text>
                </View>

                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={handleSurpriseGame}
                  style={styles.heroSurpriseBtn}
                  accessible
                  accessibilityRole="button"
                  accessibilityLabel="Pick a surprise game"
                >
                  <Animated.Text
                    style={[
                      styles.heroSurpriseDice,
                      {
                        transform: [
                          {
                            rotate: surpriseRollAnim.interpolate({
                              inputRange: [0, 1],
                              outputRange: ['0deg', '360deg'],
                            }),
                          },
                        ],
                      },
                    ]}
                  >
                    🎲
                  </Animated.Text>
                  <Text style={styles.heroSurpriseText} maxFontSizeMultiplier={1.1}>
                    {isRollingSurprise ? 'Rolling...' : 'Surprise'}
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.heroGoalBottomRow}>
                <View style={styles.heroGoalTrack}>
                  <View
                    style={[
                      styles.heroGoalFill,
                      { width: `${Math.max(starPercent, 4)}%` },
                    ]}
                  />
                </View>

                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={handleStarsPillTap}
                  style={styles.heroGoalCountPill}
                  accessibilityLabel="View total stars"
                >
                  <Animated.Text
                    style={[
                      styles.heroGoalCountText,
                      { transform: [{ scale: starsPillScale }] },
                    ]}
                    maxFontSizeMultiplier={1.1}
                  >
                    {`⭐ ${totalStars} / ${maxTotalStars} Stars`}
                  </Animated.Text>
                </TouchableOpacity>
              </View>
            </LinearGradient>
          </View>
        )}

        {/* HomeScreen Style Section Header */}
        <View style={styles.hubSectionHeaderRow}>
          <View style={styles.hubSectionTitleRow}>
            <View style={styles.hubSectionCircleIcon}>
              <Icon name="controller-classic" size={14} color="#FFFFFF" />
            </View>
            <Text style={styles.hubSectionTitle} maxFontSizeMultiplier={1.15}>
              {selectedCategory === 'All' ? 'Explore Games' : `${selectedCategory} Games`}
            </Text>
          </View>

          <TouchableOpacity
            onPress={() => setProfileModalVisible(true)}
            activeOpacity={0.85}
            style={styles.hubWonPill}
            accessible
            accessibilityRole="button"
            accessibilityLabel="View game achievements"
          >
            <Text style={styles.hubWonPillText} maxFontSizeMultiplier={1.1}>
              {`🏆 ${completedGames}/${totalGames} Won`}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }, [
    completedGames,
    handleStarsPillTap,
    handleSurpriseGame,
    isLandscape,
    isRollingSurprise,
    maxTotalStars,
    searchOpen,
    selectedCategory,
    starPercent,
    starsPillScale,
    surpriseRollAnim,
    totalGames,
    totalStars,
  ]);

  const renderEmpty = useCallback(
    () => (
      <View style={styles.emptySearchBox}>
        <Text style={styles.emptySearchEmoji}>🎮</Text>
        <Text style={styles.emptySearchText}>
          {searchQuery.trim()
            ? `No games matched "${searchQuery}"`
            : 'No games found in this category'}
        </Text>
        {(searchQuery.trim().length > 0 || selectedCategory !== 'All') && (
          <TouchableOpacity
            onPress={() => {
              setSearchQuery('');
              setSelectedCategory('All');
            }}
            style={styles.emptyResetBtn}
          >
            <Text style={styles.emptyResetBtnText}>Show All Games</Text>
          </TouchableOpacity>
        )}
      </View>
    ),
    [searchQuery, selectedCategory]
  );

  return (
    <View style={styles.rootContainer}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="transparent"
        translucent={true}
      />

      <LinearGradient
        colors={['#ECE4FF', '#F3EEFF', '#EDE6FF']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={styles.backgroundImage}
        pointerEvents="none"
      />
      <View style={styles.ambientCloudTopRight} pointerEvents="none" />
      <View style={styles.ambientCloudTopLeft} pointerEvents="none" />

      <SafeAreaView
        style={[
          styles.safeArea,
          {
            paddingLeft: leftInset,
            paddingRight: rightInset,
          },
        ]}
        edges={['bottom']}
      >
        <Animated.View
          style={[
            styles.container,
            {
              maxWidth: HUB_CONTENT_MAX_WIDTH,
              opacity: fadeAnim,
            },
          ]}
        >
          {/* Modern Nursery-Style Purple Gradient Header */}
          <ModernNurseryHeader
            title="🎮 Arcade PlayZone"
            subtitle={`Play, Learn & Explore ${games.length} Fun Games!`}
            levelLabel="ARCADE"
            onBack={() => navigation.goBack()}
            rightActions={
              <>
                <InteractiveProfileButton
                  onPress={() => setProfileModalVisible(true)}
                  onLongPress={() => navigation?.navigate?.('UserProfile')}
                  profileAvatar={profileAvatar}
                  profileName={profileName}
                  totalStars={totalStars}
                  maxWidth={profilePillMaxWidth}
                />

                <TouchableOpacity
                  onPress={handleToggleSearch}
                  activeOpacity={0.85}
                  style={[
                    styles.searchCircleBtnWrap,
                    {
                      borderRadius: headerBtnSize / 2,
                      backgroundColor: 'rgba(255,255,255,0.22)',
                      borderWidth: 1.5,
                      borderColor: 'rgba(255,255,255,0.45)',
                    },
                  ]}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  accessible
                  accessibilityRole="button"
                  accessibilityLabel="Search games"
                >
                  <View
                    style={[
                      styles.searchCircleBtn,
                      {
                        width: headerBtnSize,
                        height: headerBtnSize,
                        borderRadius: headerBtnSize / 2,
                      },
                    ]}
                  >
                    <Icon
                      name={searchOpen ? 'close' : 'magnify'}
                      size={19}
                      color="#FFFFFF"
                    />
                  </View>
                </TouchableOpacity>
              </>
            }
            stats={[
              { icon: '🎮', label: `${games.length} Games` },
              { icon: '🏆', label: `${completedGames}/${totalGames} Won` },
              { icon: '⭐', label: `${totalStars} Stars` },
            ]}
          />

          {/* Expandable Search Bar */}
          {searchOpen && (
            <View style={[styles.searchBarContainer, { marginHorizontal: 14, marginTop: 10 }]}>
              <Icon
                name="magnify"
                size={18}
                color="#7C3AED"
                style={styles.searchInputIcon}
              />
              <TextInput
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Search games, letters, numbers, puzzles..."
                placeholderTextColor="#94A3B8"
                style={styles.searchInput}
                autoFocus
                returnKeyType="search"
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity
                  onPress={() => setSearchQuery('')}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  accessibilityLabel="Clear search"
                >
                  <Icon name="close-circle" size={18} color="#94A3B8" />
                </TouchableOpacity>
              )}
            </View>
          )}

          {/* CATEGORY FILTER CHIPS STRIP */}
          <View style={[styles.categoriesContainer, { marginTop: 8 }]}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoriesScroll}
            >
              {categories.map((category) => (
                <CategoryTab
                  key={category}
                  category={category}
                  selected={selectedCategory === category}
                  onPress={() => setSelectedCategory(category)}
                />
              ))}
            </ScrollView>
          </View>

          {/* RESPONSIVE PASTEL GAMES GRID */}
          <FlatList
            data={filteredGames}
            renderItem={renderGameItem}
            key={`games-cols-${columns}`}
            numColumns={columns}
            keyExtractor={keyExtractor}
            ListHeaderComponent={renderHubHeader}
            ListFooterComponent={
              <MascotFooterBanner
                prefix="Play "
                keyword="Games"
                subtitle="with Fun!"
                rightEmoji="🎮"
                style={{ marginTop: 14, marginBottom: 8 }}
              />
            }
            ListEmptyComponent={renderEmpty}
            columnWrapperStyle={styles.gamesRow}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[
              styles.gamesListContent,
              { paddingBottom: Math.max(bottomInset + 28, 36) },
            ]}
            removeClippedSubviews={false}
            maxToRenderPerBatch={10}
            windowSize={11}
            initialNumToRender={12}
            updateCellsBatchingPeriod={40}
            scrollEventThrottle={16}
            style={styles.gamesList}
          />
        </Animated.View>
      </SafeAreaView>

      {/* Smooth 60FPS Hardware-Accelerated Game Scene Overlay */}
      {activeGame && (
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            styles.gameFullscreenOverlay,
            {
              opacity: gameTransitionAnim,
              transform: [
                {
                  scale: gameTransitionAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.93, 1],
                  }),
                },
                {
                  translateY: gameTransitionAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [24, 0],
                  }),
                },
              ],
            },
          ]}
        >
          {activeGame}
        </Animated.View>
      )}

      <ProfileModal
        visible={profileModalVisible}
        onClose={() => setProfileModalVisible(false)}
        progress={gameProgress}
        profileName={profileName}
        profileAvatar={profileAvatar}
        navigation={navigation}
      />

      <LevelSelectionModal
        visible={levelSelectModal.visible}
        game={levelSelectModal.game}
        progress={levelSelectModal.game ? gameProgress[levelSelectModal.game.title] : null}
        onClose={() => setLevelSelectModal({ visible: false, game: null })}
        onSelectLevel={handleSelectLevelFromModal}
      />
    </View>
  );
};

// ==========================================
// STYLES
// ==========================================
const styles = StyleSheet.create({
  // ---- Storybook Header Mascots & Wooden Ribbon ----
  headerGirlMascot: {
    position: 'absolute',
    left: -35,
    top: 6,
    zIndex: 5,
  },
  girlMascotEmoji: {
    fontSize: 32,
  },
  headerOwlMascot: {
    position: 'absolute',
    right: -35,
    top: 6,
    zIndex: 5,
  },
  owlMascotEmoji: {
    fontSize: 28,
  },
  woodenRibbonWrapper: {
    alignItems: 'center',
    marginVertical: 4,
    width: '100%',
  },
  woodenRibbonPlank: {
    borderRadius: 18,
    borderWidth: 2.2,
    borderColor: '#A86224',
    paddingHorizontal: 18,
    paddingVertical: 5.5,
    elevation: 5,
    shadowColor: '#5D2E0A',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.35,
    shadowRadius: 5,
  },
  woodenRibbonInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  woodenRibbonHeart: {
    fontSize: 13,
    marginHorizontal: 4,
  },
  woodenRibbonText: {
    fontSize: 14,
    fontWeight: '900',
    color: '#5D3311',
    letterSpacing: 0.3,
  },

  // ---- Wooden Round Back Button ----
  woodenBackButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    zIndex: 10,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  woodenBackOuterRing: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#8D5524',
    borderWidth: 2,
    borderColor: '#B87B40',
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 2,
  },
  woodenBackInnerCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFFDF9',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E6C8A0',
  },

  // ---- Profile Capsule Pill (Home Lavender Style) ----
  profileCapsule: {
    height: 38,
    maxWidth: 165,
    borderRadius: 19,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#DDD6FE',
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 4,
    paddingRight: 10,
    gap: 6,
    elevation: 4,
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.14,
    shadowRadius: 6,
    zIndex: 10,
  },
  profileAvatarCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F3EEFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#DDD6FE',
    overflow: 'hidden',
  },
  profileAvatarEmoji: {
    fontSize: 15,
    textAlign: 'center',
  },
  profileAvatarImage: {
    width: 28,
    height: 28,
    borderRadius: 14,
  },
  profileInfoColumn: {
    alignItems: 'flex-start',
    justifyContent: 'center',
    flexShrink: 1,
    minWidth: 0,
  },
  profileNameText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#1E1B4B',
    letterSpacing: 0.1,
  },
  profileStarsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileStarsCount: {
    fontSize: 10,
    color: '#5B21B6',
    fontWeight: '800',
  },

  // ---- Stats Strip Capsules ----
  statCapsule: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1.5,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
  },
  statCapsuleEmoji: {
    fontSize: 13,
  },
  statCapsuleYellow: {
    backgroundColor: '#FFFBEA',
    borderColor: '#FCE48A',
  },
  statTextYellow: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#8A6208',
    marginLeft: 4,
  },
  statCapsuleMint: {
    backgroundColor: '#E8F8F5',
    borderColor: '#A3EAD8',
  },
  statTextMint: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#117A65',
    marginLeft: 4,
  },
  statCapsuleRose: {
    backgroundColor: '#FDEDEC',
    borderColor: '#FAD2CF',
  },
  statTextRose: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#922B21',
    marginLeft: 4,
  },

  // ---- Category Tabs (Home Lavender Style) ----
  categoryTabTouchable: {
    borderRadius: 22,
  },
  categoryTabActive: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 8,
    paddingRight: 14,
    paddingVertical: 7,
    borderRadius: 22,
    elevation: 5,
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.28,
    shadowRadius: 6,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    gap: 6,
  },
  categoryEmojiBubbleActive: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryActiveText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 12.5,
  },
  categoryActiveEmoji: {
    fontSize: 13,
  },
  categoryTabInactive: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 8,
    paddingRight: 14,
    paddingVertical: 7,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: '#E9D5FF',
    backgroundColor: '#FFFFFF',
    elevation: 2,
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    gap: 6,
  },
  categoryEmojiBubbleInactive: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(124, 58, 237, 0.09)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryInactiveText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#1E1B4B',
  },
  categoryInactiveEmoji: {
    fontSize: 13,
  },
  categoryBadgeSquare: {
    borderRadius: 7,
    paddingHorizontal: 6,
    paddingVertical: 2.5,
  },
  categoryBadgeSquareText: {
    color: '#FFFFFF',
    fontSize: 9.5,
    fontWeight: '900',
    letterSpacing: 0.2,
  },

  // ---- Home-Style Pastel Game Card Elements ----
  cardCatBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 10,
    flexShrink: 1,
    minWidth: 0,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 2,
  },
  catMiniSquare: {
    borderRadius: 4,
    paddingHorizontal: 4,
    paddingVertical: 1,
    marginRight: 4,
  },
  catMiniSquareText: {
    color: '#FFFFFF',
    fontSize: 8,
    fontWeight: '900',
  },
  catEmojiIcon: {
    fontSize: 10.5,
    marginRight: 3,
  },
  cardCatBadgeText: {
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.15,
    flexShrink: 1,
  },
  cardWonCrownPill: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 6,
    paddingVertical: 2.5,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: '#F59E0B',
    flexShrink: 0,
  },
  cardWonCrownText: {
    fontSize: 8.5,
    fontWeight: '900',
    color: '#B45309',
  },
  artworkCenterWrapper: {
    width: '100%',
    height: 90,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.56)',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    paddingVertical: 4,
    marginVertical: 4,
    overflow: 'hidden',
  },
  artworkContainer: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  cardTitleBlock: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    marginBottom: 4,
  },
  storybookCardTitle: {
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: 0.1,
  },
  storybookCardSubtitle: {
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 1,
  },

  // ---- Stars & Level Rating Capsule ----
  starsCapsule: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 9,
    paddingVertical: 3.5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EDE9FE',
    marginBottom: 6,
    alignSelf: 'center',
  },
  starsIconGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  singleStarIcon: {
    marginHorizontal: 0.8,
  },
  starsCapsuleDivider: {
    color: '#94A3B8',
    fontSize: 10,
    fontWeight: '800',
    marginHorizontal: 4,
  },
  starsCapsuleLevelText: {
    fontSize: 10,
    fontWeight: '800',
  },

  // ---- Home-Matched Purple Play Button ----
  storybookPlayButtonWrapper: {
    width: '100%',
    borderRadius: 14,
  },
  storybookPlayButtonGradient: {
    borderRadius: 14,
    paddingVertical: 7,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  playButtonContentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playButtonIcon: {
    marginRight: 3,
  },
  storybookPlayButtonText: {
    color: '#FFFFFF',
    fontWeight: '800',
    letterSpacing: 0.2,
    flexShrink: 1,
  },

  // ==========================================
  // ARTWORK STYLES (Cards 1 to 12)
  // ==========================================
  // Card 1: Bubble Letters Artwork
  watermarkLetterA: {
    position: 'absolute',
    left: 6,
    top: 6,
    fontSize: 34,
    fontWeight: '900',
    color: 'rgba(255, 255, 255, 0.2)',
  },
  watermarkLetterB: {
    position: 'absolute',
    right: 18,
    top: 10,
    fontSize: 30,
    fontWeight: '900',
    color: 'rgba(255, 255, 255, 0.16)',
  },
  cloudTopRight: {
    position: 'absolute',
    top: 2,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  cloudTopLeft: {
    position: 'absolute',
    top: 2,
    left: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  cloudPuffMain: {
    width: 22,
    height: 12,
    borderRadius: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.75)',
  },
  cloudPuffSmall: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    marginLeft: -6,
    marginTop: -4,
  },
  bubbleStar1: {
    position: 'absolute',
    left: 10,
    top: 12,
    fontSize: 11,
  },
  bubbleStar2: {
    position: 'absolute',
    right: 14,
    top: 26,
    fontSize: 10,
  },
  lettersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  letterBubble: {
    width: 28,
    height: 38,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  letterBubbleA: {
    backgroundColor: '#FF4757',
  },
  letterBubbleB: {
    backgroundColor: '#FFA502',
  },
  letterBubbleC: {
    backgroundColor: '#00D2D3',
  },
  letterGlyph: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '900',
    marginTop: -2,
  },
  letterEyesRow: {
    flexDirection: 'row',
    gap: 3,
    position: 'absolute',
    top: 4,
  },
  letterEye: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  letterPupil: {
    width: 2,
    height: 2,
    borderRadius: 1,
    backgroundColor: '#2D3436',
  },
  letterTie: {
    width: 6,
    height: 5,
    backgroundColor: '#FFFFFF',
    position: 'absolute',
    bottom: 3,
    borderRadius: 2,
  },
  letterSmileCurve: {
    width: 5,
    height: 2,
    borderBottomWidth: 1.5,
    borderColor: '#2D3436',
    borderRadius: 2,
    position: 'absolute',
    bottom: 5,
  },
  pencilDecoration: {
    position: 'absolute',
    right: 4,
    bottom: 2,
    width: 14,
    height: 26,
    transform: [{ rotate: '25deg' }],
  },
  pencilEraser: {
    width: 10,
    height: 5,
    backgroundColor: '#FF7675',
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
  },
  pencilBody: {
    width: 10,
    height: 14,
    backgroundColor: '#FED330',
  },
  pencilTip: {
    width: 0,
    height: 0,
    borderLeftWidth: 5,
    borderRightWidth: 5,
    borderTopWidth: 7,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#2D3436',
  },

  // Card 2: Number Train Artwork
  trainWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    zIndex: 2,
  },
  engineCabin: {
    width: 30,
    height: 34,
    backgroundColor: '#2E86DE',
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginRight: 2,
    borderWidth: 1.2,
    borderColor: '#FFFFFF',
  },
  engineRoof: {
    position: 'absolute',
    top: -4,
    width: 32,
    height: 5,
    backgroundColor: '#EE5253',
    borderRadius: 3,
  },
  engineChimney: {
    position: 'absolute',
    top: -10,
    left: 4,
    width: 6,
    height: 7,
    backgroundColor: '#341F97',
    borderRadius: 2,
  },
  engineSteamPuff: {
    position: 'absolute',
    top: -6,
    left: -2,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
  },
  engineFace: {
    alignItems: 'center',
    marginBottom: 4,
  },
  engineEyesRow: {
    flexDirection: 'row',
    gap: 4,
  },
  engineEyeDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: '#FFFFFF',
  },
  engineSmile: {
    width: 5,
    height: 2,
    borderBottomWidth: 1.5,
    borderColor: '#FFFFFF',
    borderRadius: 2,
    marginTop: 2,
  },
  engineWheel: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
    backgroundColor: '#222F3E',
    borderWidth: 1.5,
    borderColor: '#FECA57',
    position: 'absolute',
    bottom: -4,
  },
  wagonsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 2,
  },
  wagonUnit: {
    alignItems: 'center',
  },
  numberBlock: {
    width: 22,
    height: 24,
    borderRadius: 5,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.2,
    borderColor: '#FFFFFF',
    elevation: 2,
  },
  numberBlockRed: {
    backgroundColor: '#FF4757',
  },
  numberBlockYellow: {
    backgroundColor: '#FFA502',
  },
  numberBlockGreen: {
    backgroundColor: '#2ED573',
  },
  numberBlockText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
  },
  wagonWheel: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#222F3E',
    borderWidth: 1,
    borderColor: '#FECA57',
    marginTop: 1,
  },
  meadowGround: {
    position: 'absolute',
    bottom: -6,
    left: 0,
    right: 0,
    height: 18,
    backgroundColor: '#26DE81',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  daisyFlower1: {
    fontSize: 10,
  },
  daisyFlower2: {
    fontSize: 10,
  },

  // Card 3: Color Match Artwork
  paletteWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  artistPalette: {
    width: 54,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#F7D794',
    borderWidth: 2,
    borderColor: '#D4A373',
    position: 'relative',
    elevation: 3,
  },
  paletteThumbHole: {
    position: 'absolute',
    bottom: 7,
    left: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(0, 0, 0, 0.15)',
  },
  paintBlob: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 0.8,
    borderColor: '#FFFFFF',
  },
  paintBlobRed: {
    backgroundColor: '#FF4757',
    top: 5,
    left: 14,
  },
  paintBlobGreen: {
    backgroundColor: '#2ED573',
    top: 6,
    right: 14,
  },
  paintBlobBlue: {
    backgroundColor: '#1E90FF',
    top: 18,
    right: 8,
  },
  paintBlobYellow: {
    backgroundColor: '#FFA502',
    bottom: 6,
    right: 16,
  },
  paintBlobPurple: {
    backgroundColor: '#9C88FF',
    bottom: 8,
    left: 24,
  },
  paintbrush: {
    position: 'absolute',
    right: -10,
    bottom: -4,
    width: 7,
    height: 38,
    transform: [{ rotate: '45deg' }],
  },
  brushBristles: {
    width: 7,
    height: 10,
    backgroundColor: '#1E90FF',
    borderTopLeftRadius: 3.5,
    borderTopRightRadius: 3.5,
  },
  brushFerrule: {
    width: 7,
    height: 5,
    backgroundColor: '#CED6E0',
  },
  brushHandle: {
    width: 5,
    height: 23,
    backgroundColor: '#A0522D',
    marginLeft: 1,
    borderBottomLeftRadius: 2,
    borderBottomRightRadius: 2,
  },
  rainbowArcContainer: {
    position: 'absolute',
    right: -12,
    bottom: -10,
    width: 60,
    height: 60,
  },
  rainbowBand: {
    position: 'absolute',
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2.5,
    borderColor: '#FF4757',
  },
  rainbowBand2: {
    width: 54,
    height: 54,
    borderRadius: 27,
    top: 3,
    left: 3,
  },
  rainbowBand3: {
    width: 48,
    height: 48,
    borderRadius: 24,
    top: 6,
    left: 6,
  },
  rainbowBand4: {
    width: 42,
    height: 42,
    borderRadius: 21,
    top: 9,
    left: 9,
  },
  colorStar1: {
    position: 'absolute',
    left: 8,
    top: 8,
    fontSize: 10,
  },
  colorStar2: {
    position: 'absolute',
    left: 14,
    bottom: 12,
    fontSize: 9,
  },

  // Card 4: Animal Shadow Artwork
  puzzlePieceRed: {
    position: 'absolute',
    left: 10,
    top: 6,
    fontSize: 13,
  },
  puzzlePieceYellow: {
    position: 'absolute',
    left: 8,
    bottom: 16,
    fontSize: 12,
  },
  puzzlePieceBlue: {
    position: 'absolute',
    right: 12,
    top: 8,
    fontSize: 13,
  },
  puzzlePieceGreen: {
    position: 'absolute',
    right: 10,
    bottom: 16,
    fontSize: 12,
  },
  lionWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  lionManeOuter: {
    position: 'absolute',
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#D35400',
    opacity: 0.35,
  },
  lionMane: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#E67E22',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#F39C12',
    elevation: 3,
  },
  lionEar: {
    position: 'absolute',
    width: 13,
    height: 13,
    borderRadius: 6.5,
    backgroundColor: '#E67E22',
    justifyContent: 'center',
    alignItems: 'center',
    top: -3,
  },
  lionEarLeft: {
    left: 4,
  },
  lionEarRight: {
    right: 4,
  },
  lionEarInner: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#FDEBD0',
  },
  lionFaceCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F39C12',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lionEyesRow: {
    flexDirection: 'row',
    gap: 7,
    marginTop: -3,
  },
  lionEye: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  lionPupil: {
    width: 2.2,
    height: 2.2,
    borderRadius: 1.1,
    backgroundColor: '#2C3E50',
  },
  lionNose: {
    width: 5,
    height: 3.5,
    borderRadius: 2,
    backgroundColor: '#8B4513',
    marginTop: 1,
  },
  lionSmile: {
    marginTop: -2,
  },
  lionMouthText: {
    fontSize: 8,
    color: '#8B4513',
    fontWeight: '900',
  },

  // Other Artworks (Cards 5 to 12)
  fruitSparkle1: {
    position: 'absolute',
    top: 4,
    left: 12,
    fontSize: 10,
  },
  fruitSparkle2: {
    position: 'absolute',
    top: 8,
    right: 12,
    fontSize: 10,
  },
  fruitBasketWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  fruitRow: {
    flexDirection: 'row',
    marginBottom: -8,
    zIndex: 2,
    gap: 1,
  },
  fruitItem1: {
    fontSize: 18,
  },
  fruitItem2: {
    fontSize: 18,
  },
  fruitItem3: {
    fontSize: 18,
  },
  basketEmojiText: {
    fontSize: 34,
  },

  shapeSparkle1: {
    position: 'absolute',
    top: 4,
    right: 10,
    fontSize: 11,
  },
  shapesGrid: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  shapesRowTop: {
    flexDirection: 'row',
    gap: 8,
  },
  shapesRowBottom: {
    flexDirection: 'row',
    gap: 8,
  },
  shapeEmojiBig: {
    fontSize: 20,
  },

  musicSparkle1: {
    position: 'absolute',
    top: 6,
    left: 10,
    fontSize: 11,
  },
  rhymesWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  musicNoteBig: {
    fontSize: 32,
  },
  musicNoteMed: {
    fontSize: 22,
  },
  rhymeMic: {
    fontSize: 24,
  },

  oddSparkle1: {
    position: 'absolute',
    top: 6,
    right: 12,
    fontSize: 13,
  },
  oddWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  oddAnimalsText: {
    fontSize: 20,
  },
  oddMagnifier: {
    fontSize: 26,
    marginTop: -4,
  },

  memSparkle1: {
    position: 'absolute',
    top: 4,
    left: 10,
    fontSize: 11,
  },
  memoryCardsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  memoryCardMini: {
    width: 24,
    height: 32,
    borderRadius: 5,
    backgroundColor: '#FFEAA7',
    borderWidth: 1.5,
    borderColor: '#FDCB6E',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
  },
  memoryCardMiniText: {
    fontSize: 12,
    color: '#D35400',
  },
  brainEmojiText: {
    fontSize: 26,
  },

  popConfetti: {
    position: 'absolute',
    top: 4,
    left: 8,
    fontSize: 12,
  },
  balloonsCluster: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  balloonRed: {
    fontSize: 28,
  },
  balloonBlue: {
    fontSize: 24,
    marginTop: -6,
  },
  balloonYellow: {
    fontSize: 26,
  },

  feedSparkle1: {
    position: 'absolute',
    top: 4,
    right: 10,
    fontSize: 11,
  },
  feedWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  animalFaceEmoji: {
    fontSize: 28,
  },
  carrotEmoji: {
    fontSize: 26,
  },
  bowlEmoji: {
    fontSize: 20,
  },

  pianoNotesText: {
    position: 'absolute',
    top: 4,
    right: 8,
    fontSize: 12,
  },
  pianoWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  pianoEmoji: {
    fontSize: 30,
  },
  rainbowKeysRow: {
    flexDirection: 'row',
    gap: 2,
    marginTop: 2,
  },
  rainbowKey: {
    width: 6,
    height: 12,
    borderRadius: 2,
  },
  defaultEmojiText: {
    fontSize: 32,
  },

  rootContainer: {
    flex: 1,
    backgroundColor: '#ECE4FF',
  },
  safeArea: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  backgroundImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  container: {
    flex: 1,
    width: '100%',
    alignSelf: 'center',
    backgroundColor: 'transparent',
  },

  header: {
    paddingHorizontal: HUB_HORIZONTAL_PADDING,
    paddingBottom: 6,
    backgroundColor: 'transparent',
    zIndex: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  headerLeftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flexShrink: 0,
  },
  headerRightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 1,
    justifyContent: 'flex-end',
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.14,
    shadowRadius: 6,
    elevation: 4,
  },
  searchCircleBtnWrap: {
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
    shadowRadius: 8,
    elevation: 5,
  },
  searchCircleBtn: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === 'ios' ? 10 : 4,
    marginTop: 8,
    borderWidth: 1.5,
    borderColor: '#DDD6FE',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  searchInputIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 13.5,
    color: '#1E1B4B',
    fontWeight: '600',
  },

  profileButton: {
    height: 42,
    borderRadius: 21,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.85)',
    shadowColor: '#4834D4',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 6,
    zIndex: 10,
  },
  profileButtonGradient: {
    height: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 4,
    paddingRight: 10,
    gap: 6,
  },
  profileAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#FFD700',
    elevation: 2,
  },
  profileAvatarText: {
    fontSize: 18,
  },
  profileInfoCompact: {
    alignItems: 'flex-start',
    justifyContent: 'center',
    maxWidth: 82,
  },
  profileNameCompact: {
    fontSize: 11,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.3,
    textShadowColor: 'rgba(0, 0, 0, 0.4)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  profileStarBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.25)',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 8,
    marginTop: 1,
  },
  profileStarText: {
    fontSize: 10,
    color: '#FFD700',
    fontWeight: '900',
  },

  // Profile Modal Styles
  profileModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  profileModalContentWrapper: {
    width: '100%',
    maxWidth: 380,
    borderRadius: 28,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#A78BFA',
    elevation: 16,
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
  },
  profileModalContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 22,
    alignItems: 'center',
  },
  profileModalCloseButton: {
    position: 'absolute',
    top: 14,
    right: 14,
    zIndex: 20,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  profileModalCloseGradient: {
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  profileModalHeaderBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 215, 0, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.35)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 10,
  },
  profileModalHeaderBannerText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#FFD700',
    letterSpacing: 1,
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: 12,
  },
  avatarGlowContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  avatarBorderGradient: {
    width: 82,
    height: 82,
    borderRadius: 41,
    padding: 3,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
  },
  profileModalAvatar: {
    width: '100%',
    height: '100%',
    borderRadius: 38,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  profileModalAvatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 38,
  },
  profileModalAvatarText: {
    fontSize: 42,
  },
  crownBadge: {
    position: 'absolute',
    top: -12,
    right: -4,
    transform: [{ rotate: '15deg' }],
  },
  crownText: {
    fontSize: 22,
  },
  profileModalName: {
    fontSize: 21,
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
    letterSpacing: 0.4,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  rankBadge: {
    marginTop: 4,
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 3,
  },
  rankBadgeGradient: {
    paddingHorizontal: 12,
    paddingVertical: 3,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  rankBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },

  // Stats Cards Row
  profileModalStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    gap: 8,
    marginBottom: 12,
  },
  profileStatCard: {
    flex: 1,
    borderRadius: 16,
    paddingVertical: 9,
    paddingHorizontal: 6,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  profileStatEmoji: {
    fontSize: 20,
    marginBottom: 2,
  },
  profileStatValue: {
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 0.2,
  },
  profileStatLabel: {
    fontSize: 9.5,
    fontWeight: '700',
    color: 'rgba(255, 255, 255, 0.75)',
    marginTop: 1,
  },

  // Progress Bar
  progressSection: {
    width: '100%',
    marginBottom: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    padding: 9,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  progressBarTrack: {
    width: '100%',
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    overflow: 'hidden',
    marginBottom: 5,
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressLabelText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: 'rgba(255, 255, 255, 0.7)',
  },
  progressPercentText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#FFD700',
  },

  // Games List
  profileModalProgress: {
    width: '100%',
    maxHeight: height * 0.32,
  },
  profileProgressHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    paddingHorizontal: 2,
  },
  profileProgressTitle: {
    fontSize: 13.5,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  profileProgressBadge: {
    fontSize: 11,
    fontWeight: '800',
    color: '#FFD700',
  },
  profileGameItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.07)',
    borderRadius: 14,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.07)',
  },
  profileGameLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  profileGameIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 9,
  },
  profileGameIconEmoji: {
    fontSize: 16,
  },
  profileGameInfo: {
    flex: 1,
  },
  profileGameName: {
    fontSize: 12.5,
    color: '#FFFFFF',
    fontWeight: '800',
  },
  profileGameStars: {
    flexDirection: 'row',
    marginTop: 2,
  },
  statusCompletedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(46, 204, 113, 0.25)',
    borderWidth: 1,
    borderColor: '#2ECC71',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 10,
  },
  statusCompletedBadgeText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#2ECC71',
    marginLeft: 3,
  },
  statusPendingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 10,
  },
  statusPendingBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: 'rgba(255, 255, 255, 0.65)',
    marginLeft: 3,
  },
  viewFullProfileButton: {
    width: '100%',
    borderRadius: 14,
    overflow: 'hidden',
    marginTop: 10,
    elevation: 4,
    shadowColor: '#6C48DF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  viewFullProfileGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  viewFullProfileText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 0.4,
  },

  boardWrapper: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -4,
  },
  boardImageLarge: {
    width: BOARD_WIDTH,
    height: BOARD_HEIGHT,
  },
  boardSparkle: {
    position: 'absolute',
    top: -4,
    right: -4,
  },
  boardSparkleText: {
    fontSize: 16,
  },

  ambientSparkle: {
    position: 'absolute',
    fontSize: 14,
    zIndex: 1,
  },
  ambientSparkle1: {
    top: 10,
    left: 14,
  },
  ambientSparkle2: {
    top: 12,
    right: 14,
  },

  mainGamesContainer: {
    flex: 1,
    marginHorizontal: 8,
    marginTop: 2,
    marginBottom: 4,
    backgroundColor: 'transparent',
    paddingTop: 4,
    paddingBottom: 4,
    paddingHorizontal: 4,
  },

  gamesTitleContainer: {
    alignItems: 'center',
    marginBottom: 4,
    width: '100%',
  },
  gamesTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.22,
    shadowRadius: 5,
    elevation: 4,
  },
  mascotJiraf: {
    width: 44,
    height: 44,
    marginTop: -6,
  },
  gamesTitleImage: {
    width: 175,
    height: 52,
  },
  mascotAnt: {
    width: 40,
    height: 40,
    marginTop: -4,
  },
  gamesSubtitlePill: {
    backgroundColor: 'rgba(255,255,255,0.24)',
    paddingHorizontal: 12,
    paddingVertical: 2.5,
    borderRadius: 14,
    marginTop: 2,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  gamesSubtitleText: {
    fontSize: 11,
    color: '#FFFFFF',
    fontWeight: '900',
    letterSpacing: 0.4,
    textShadowColor: 'rgba(0,0,0,0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },

  statsStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    marginVertical: 4,
    paddingHorizontal: 2,
    gap: 6,
  },
  statChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 5,
    paddingHorizontal: 6,
    borderRadius: 14,
    borderWidth: 1.5,
    gap: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 3,
    elevation: 2,
  },
  statChipGold: {
    backgroundColor: 'rgba(255, 215, 0, 0.22)',
    borderColor: 'rgba(255, 215, 0, 0.55)',
  },
  statChipGreen: {
    backgroundColor: 'rgba(46, 204, 113, 0.22)',
    borderColor: 'rgba(46, 204, 113, 0.55)',
  },
  statChipBlue: {
    backgroundColor: 'rgba(116, 185, 255, 0.22)',
    borderColor: 'rgba(116, 185, 255, 0.55)',
  },
  statChipEmoji: {
    fontSize: 12,
  },
  statChipText: {
    fontSize: 10.5,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.2,
  },

  categoriesContainer: {
    backgroundColor: 'transparent',
    paddingBottom: 2,
    width: '100%',
  },
  categoriesScroll: {
    paddingHorizontal: HUB_HORIZONTAL_PADDING,
    paddingVertical: 8,
    gap: 8,
    alignItems: 'center',
  },

  // ---- Home-Style Hub Hero & Section Header ----
  hubListHeaderWrap: {
    width: '100%',
  },
  heroGoalWrapper: {
    borderRadius: 20,
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.22,
    shadowRadius: 10,
    elevation: 6,
    marginTop: 2,
    marginBottom: 12,
  },
  heroGoalCard: {
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.34)',
  },
  heroGoalTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  heroGoalIconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    flexShrink: 0,
  },
  heroGoalTextCol: {
    flex: 1,
  },
  heroGoalTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  heroGoalSubtitle: {
    fontSize: 11,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.9)',
    marginTop: 1,
  },
  heroSurpriseBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 5.5,
    borderRadius: 14,
    flexShrink: 0,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  heroSurpriseDice: {
    fontSize: 13,
  },
  heroSurpriseText: {
    color: '#5B21B6',
    fontSize: 11.5,
    fontWeight: '800',
  },
  heroGoalBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 9,
    gap: 8,
  },
  heroGoalTrack: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.28)',
    overflow: 'hidden',
  },
  heroGoalFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: '#FFFFFF',
  },
  heroGoalCountPill: {
    backgroundColor: 'rgba(255, 255, 255, 0.24)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 11,
    flexShrink: 0,
  },
  heroGoalCountText: {
    color: '#FFFFFF',
    fontSize: 10.5,
    fontWeight: '800',
  },
  hubSectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 34,
    paddingVertical: 4,
    marginBottom: 8,
  },
  hubSectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
  },
  hubSectionCircleIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 7,
  },
  hubSectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1E1B4B',
  },
  hubWonPill: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 4.5,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E9D5FF',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
    flexShrink: 0,
  },
  hubWonPillText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#5B21B6',
  },
  emptySearchBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingVertical: 28,
    paddingHorizontal: 18,
    alignItems: 'center',
    marginTop: 12,
    borderWidth: 1.5,
    borderColor: '#E9D5FF',
  },
  emptySearchEmoji: {
    fontSize: 34,
    marginBottom: 8,
  },
  emptySearchText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#475569',
    textAlign: 'center',
    marginBottom: 12,
  },
  emptyResetBtn: {
    backgroundColor: '#7C3AED',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 14,
  },
  emptyResetBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '800',
  },

  // ---- Games Grid & Home-Style Pastel Cards ----
  gamesList: {
    width: '100%',
    flex: 1,
  },
  gamesListContent: {
    paddingTop: 4,
    paddingHorizontal: HUB_HORIZONTAL_PADDING,
    paddingBottom: 20,
  },
  gamesRow: {
    justifyContent: 'space-between',
    alignItems: 'stretch',
    marginBottom: HUB_CARD_GAP,
    gap: HUB_CARD_GAP,
  },
  gameCardWrapper: {
    minHeight: 198,
  },
  gameCard: {
    flex: 1,
    width: '100%',
    borderRadius: 22,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  gameCardGradient: {
    flex: 1,
    paddingVertical: 9,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardHeaderRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 4,
    zIndex: 2,
  },

  // Game Modal Styles
  gameFullscreenOverlay: {
    zIndex: 9999,
    backgroundColor: '#0F0C20',
  },
  gameFullscreenLayer: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  gameFloaterBadge: {
    position: 'absolute',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 234, 167, 0.98)',
    borderWidth: 2,
    borderColor: '#FFA502',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
    zIndex: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gameFloaterText: {
    fontSize: 14,
    fontWeight: '900',
    color: '#2D3436',
    letterSpacing: 0.4,
  },
  gameModalContent: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  gameModalContentInner: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  gameHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingBottom: 8,
    paddingTop: (StatusBar.currentHeight || 24) + 8,
    backgroundColor: 'rgba(0,0,0,0.22)',
    borderBottomWidth: 1.5,
    borderBottomColor: 'rgba(255,255,255,0.25)',
  },
  gameTopBanner: {
    backgroundColor: 'rgba(0,0,0,0.32)',
    paddingVertical: 7,
    paddingHorizontal: 18,
    borderRadius: 16,
    alignSelf: 'center',
    marginTop: 8,
    marginBottom: 6,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.4)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  gameTopBannerText: {
    fontSize: 15,
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
    letterSpacing: 0.4,
    textShadowColor: 'rgba(0,0,0,0.35)',
    textShadowOffset: { width: 0, height: 1.5 },
    textShadowRadius: 3,
  },
  gameCloseButton: {
    width: 38,
    height: 38,
    backgroundColor: 'rgba(255,255,255,0.28)',
    borderRadius: 19,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
    flexShrink: 0,
  },
  gameLevelTitle: {
    color: '#FFFFFF',
    fontSize: width < 380 ? 15 : 18,
    fontWeight: '900',
    textShadowColor: 'rgba(0,0,0,0.35)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
    flexShrink: 1,
  },
  gameStats: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    flexShrink: 0,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.45)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    elevation: 3,
  },
  statStarIcon: {
    marginRight: 2,
  },
  statLabel: {
    fontSize: 13,
  },
  statValue: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  gameArea: {
    flex: 1,
    position: 'relative',
  },
  fallingFruit: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 5,
  },
  fruitCaught: {
    opacity: 0,
  },
  fruitVisible: {
    opacity: 1,
  },
  fruitEmoji: {
    fontSize: 36,
  },
  basket: {
    position: 'absolute',
    left: 0,
    bottom: 60,
    width: 90,
    height: 70,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  basketEmoji: {
    fontSize: 58,
  },
  comboDisplay: {
    position: 'absolute',
    top: 20,
    alignSelf: 'center',
    backgroundColor: 'rgba(255, 215, 0, 0.95)',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    zIndex: 20,
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  comboText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1A2A1A',
  },
  gameOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100,
    elevation: 20,
  },
  gameOverlayContent: {
    backgroundColor: '#FFFFFF',
    padding: 24,
    borderRadius: 32,
    alignItems: 'center',
    width: '88%',
    maxWidth: 360,
    borderWidth: 4,
    borderColor: '#FFD700',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.35,
    shadowRadius: 20,
    elevation: 20,
  },
  gameOverEmoji: {
    fontSize: 64,
    marginBottom: 8,
  },
  gameOverTitle: {
    color: '#2D3436',
    fontSize: 24,
    fontWeight: '900',
    marginBottom: 6,
    textAlign: 'center',
  },
  gameOverScore: {
    color: '#FF6348',
    fontSize: 16,
    fontWeight: '900',
    marginBottom: 4,
    textAlign: 'center',
  },
  gameOverDetail: {
    color: '#BDC3C7',
    fontSize: 13,
    marginBottom: 4,
  },
  gameOverButton: {
    borderRadius: 18,
    overflow: 'hidden',
    width: '100%',
    marginTop: 8,
  },
  gameOverGradient: {
    paddingVertical: 12,
    paddingHorizontal: 18,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
  },
  gameOverButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 6,
  },
  gameInstructions: {
    padding: 12,
    backgroundColor: 'rgba(0,0,0,0.2)',
    alignItems: 'center',
  },
  gameInstructionText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
  },

  // Game specific styles
  fruitSkyDecor: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  trainSkyDecor: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  numberGameContainer: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 20,
  },
  numberDisplay: {
    alignItems: 'center',
    marginBottom: 16,
  },
  numberPromptBadge: {
    backgroundColor: 'rgba(255,255,255,0.22)',
    paddingHorizontal: 18,
    paddingVertical: 7,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.45)',
    marginBottom: 12,
  },
  numberPromptBadgeText: {
    fontSize: 15,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  numberTargetCard: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 10,
  },
  numberTargetInner: {
    width: 140,
    height: 130,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: '#00CEC9',
    position: 'relative',
  },
  trainLightIndicator: {
    position: 'absolute',
    top: 8,
    width: 18,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FFD700',
  },
  bigNumber: {
    fontSize: 68,
    fontWeight: '900',
    color: '#00B894',
    textShadowColor: 'rgba(0,184,148,0.25)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
  trainRemainingPill: {
    backgroundColor: 'rgba(0,0,0,0.22)',
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 14,
    marginTop: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  trainRemainingText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  numberGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10,
    maxWidth: 360,
  },
  numberButton: {
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2.5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 4,
  },
  activeNumberButton: {
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderColor: '#FFFFFF',
  },
  numberButtonLvl1: {
    width: 64,
    height: 64,
    borderRadius: 20,
  },
  numberButtonMulti: {
    width: 54,
    height: 54,
    borderRadius: 18,
  },
  highlightNumber: {
    backgroundColor: '#FFD700',
    borderColor: '#FFD700',
    transform: [{ scale: 1.1 }],
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
  },
  foundNumber: {
    backgroundColor: 'rgba(46, 204, 113, 0.4)',
    borderColor: '#2ECC71',
    opacity: 0.65,
  },
  foundNumberText: {
    color: '#2ED573',
  },
  numberButtonText: {
    fontWeight: '900',
    color: '#2D3436',
  },
  numberButtonTextLvl1: {
    fontSize: 30,
  },
  numberButtonTextMulti: {
    fontSize: 22,
  },
  colorSkyDecor: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  colorGameContainer: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 20,
  },
  colorDisplay: {
    alignItems: 'center',
    marginBottom: 14,
  },
  colorBox: {
    width: 125,
    height: 125,
    borderRadius: 30,
    borderWidth: 4,
    borderColor: '#FFFFFF',
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
    position: 'relative',
    overflow: 'hidden',
  },
  colorBoxShine: {
    position: 'absolute',
    top: 10,
    left: 14,
    width: 26,
    height: 38,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.45)',
    transform: [{ rotate: '-30deg' }],
  },
  colorName: {
    fontSize: 22,
    fontWeight: '900',
    color: '#FFFFFF',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  colorSubHint: {
    fontSize: 13.5,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.9)',
    marginTop: 6,
    letterSpacing: 0.2,
  },
  colorOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 14,
    maxWidth: 340,
  },
  colorOption: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3.5,
    borderColor: 'rgba(255,255,255,0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.25,
    shadowRadius: 7,
    elevation: 6,
    position: 'relative',
    overflow: 'hidden',
  },
  colorOptionShine: {
    position: 'absolute',
    top: 8,
    left: 12,
    width: 18,
    height: 26,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.5)',
    transform: [{ rotate: '-28deg' }],
  },
  colorOptionEmoji: {
    fontSize: 34,
  },
  shadowGameContainer: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 20,
  },
  shadowDisplay: {
    alignItems: 'center',
    marginBottom: 12,
  },
  shadowLabelBadge: {
    backgroundColor: 'rgba(255,255,255,0.24)',
    paddingHorizontal: 18,
    paddingVertical: 7,
    borderRadius: 18,
    alignSelf: 'center',
    marginTop: 8,
    marginBottom: 6,
    marginHorizontal: 16,
    maxWidth: Math.min(width - 32, 380),
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.45)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  shadowLabel: {
    fontSize: 15,
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  shadowBox: {
    width: 165,
    height: 165,
    backgroundColor: 'rgba(0,0,0,0.45)',
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3.5,
    borderColor: '#FFD700',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
  },
  shadowSpotlight: {
    position: 'absolute',
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  shadowEmoji: {
    fontSize: 92,
    textShadowColor: 'rgba(0,0,0,0.9)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
    color: '#1A1A1A',
  },
  shadowHint: {
    color: '#FFFFFF',
    fontSize: 12,
    marginTop: 4,
  },
  animalOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
    marginTop: 14,
    maxWidth: 360,
  },
  animalOption: {
    width: 88,
    height: 92,
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2.5,
    borderColor: '#FFA502',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
  },
  animalEmoji: {
    fontSize: 42,
  },
  animalName: {
    color: '#2D3436',
    fontSize: 12.5,
    marginTop: 2,
    fontWeight: '900',
    letterSpacing: 0.2,
  },
  bubbleSkyDecor: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  bubbleGameContainer: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 6,
    paddingBottom: 20,
  },
  bubbleDisplay: {
    alignItems: 'center',
    marginBottom: 10,
  },
  bubblePromptBadge: {
    backgroundColor: 'rgba(255,255,255,0.22)',
    paddingHorizontal: 18,
    paddingVertical: 7,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.45)',
    marginBottom: 14,
  },
  bubblePromptBadgeText: {
    fontSize: 16,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  bubbleBoxOuterGlow: {
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 12,
  },
  bubbleBox: {
    width: 140,
    height: 140,
    borderRadius: 70,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4.5,
    borderColor: '#FFD700',
    position: 'relative',
    overflow: 'hidden',
  },
  bubbleShineReflection: {
    position: 'absolute',
    top: 14,
    left: 20,
    width: 32,
    height: 48,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.85)',
    transform: [{ rotate: '-30deg' }],
  },
  bubbleLetter: {
    fontSize: 74,
    fontWeight: '900',
    color: '#6C5CE7',
    textShadowColor: 'rgba(108,92,231,0.25)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  bubbleSubHint: {
    fontSize: 14,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.9)',
    marginTop: 12,
    letterSpacing: 0.2,
  },
  bubbleOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 14,
    maxWidth: 340,
  },
  bubbleOptionWrapper: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 7,
  },
  bubbleOption: {
    width: 90,
    height: 90,
    borderRadius: 45,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3.5,
    borderColor: 'rgba(255,255,255,0.7)',
    position: 'relative',
    overflow: 'hidden',
  },
  bubbleOptionShine: {
    position: 'absolute',
    top: 8,
    left: 14,
    width: 22,
    height: 32,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.6)',
    transform: [{ rotate: '-28deg' }],
  },
  bubbleOptionText: {
    fontSize: 40,
    fontWeight: '900',
    color: '#FFFFFF',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  oddSkyDecor: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  oddGameContainer: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 20,
  },
  oddDisplay: {
    alignItems: 'center',
  },
  oddPromptBadge: {
    backgroundColor: 'rgba(255,255,255,0.22)',
    paddingHorizontal: 18,
    paddingVertical: 7,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.45)',
    marginBottom: 8,
  },
  oddPromptBadgeText: {
    fontSize: 16,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  oddSubHint: {
    fontSize: 14,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.9)',
    marginBottom: 12,
    textAlign: 'center',
  },
  oddGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 14,
    maxWidth: 340,
  },
  oddItem: {
    width: 95,
    height: 95,
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 6,
  },
  oddItemInner: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3.5,
    borderColor: '#FFA502',
    borderRadius: 24,
  },
  oddItemHighlight: {
    borderColor: '#FFD700',
    backgroundColor: 'rgba(255,215,0,0.15)',
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  oddEmoji: {
    fontSize: 54,
  },
  rhymeGameContainer: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 20,
  },
  rhymeDisplay: {
    alignItems: 'center',
    marginBottom: 14,
  },
  rhymeLabelBadge: {
    backgroundColor: 'rgba(255,255,255,0.22)',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 16,
    marginBottom: 10,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  rhymeLabel: {
    fontSize: 15,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  rhymeWordCard: {
    width: 175,
    height: 160,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3.5,
    borderColor: '#FF9F43',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 8,
  },
  rhymeTargetEmoji: {
    fontSize: 66,
  },
  rhymeWord: {
    fontSize: 28,
    fontWeight: '900',
    color: '#2D3436',
    marginTop: 2,
    letterSpacing: 0.5,
  },
  rhymeHintPill: {
    backgroundColor: 'rgba(0,0,0,0.22)',
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  rhymeHint: {
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: '700',
  },
  rhymeOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
    marginTop: 12,
    maxWidth: 360,
  },
  rhymeOptionCard: {
    width: 135,
    height: 94,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2.5,
    borderColor: '#00CEC9',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
  },
  rhymeOptionEmoji: {
    fontSize: 38,
  },
  rhymeOptionText: {
    fontSize: 17,
    fontWeight: '900',
    color: '#2D3436',
    letterSpacing: 0.3,
    marginTop: 2,
  },
  shapeGameContainer: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 20,
  },
  shapeDisplay: {
    alignItems: 'center',
    marginBottom: 12,
  },
  shapeLabelBadge: {
    backgroundColor: 'rgba(255,255,255,0.22)',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 16,
    marginBottom: 10,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  shapeLabel: {
    fontSize: 15,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  shapePreview: {
    width: 165,
    height: 165,
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3.5,
    borderColor: '#FFD700',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 8,
  },
  shapePreviewEmoji: {
    fontSize: 92,
  },
  shapeTargetNamePill: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    paddingHorizontal: 16,
    paddingVertical: 4,
    borderRadius: 14,
    marginTop: 8,
    borderWidth: 1.5,
    borderColor: '#FFA502',
  },
  shapeTargetNameText: {
    color: '#2D3436',
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  shapeOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
    marginTop: 14,
    maxWidth: 360,
  },
  shapeOption: {
    width: 88,
    height: 92,
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2.5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
  },
  shapeOptionEmoji: {
    fontSize: 42,
  },
  shapeOptionName: {
    color: '#2D3436',
    fontSize: 12.5,
    marginTop: 2,
    fontWeight: '900',
  },
  memorySkyDecor: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  puzzleContainer: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 20,
  },
  memoryDisplayContainer: {
    alignItems: 'center',
    width: '100%',
  },
  memoryPromptBadge: {
    backgroundColor: 'rgba(255,255,255,0.22)',
    paddingHorizontal: 18,
    paddingVertical: 7,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.45)',
    marginBottom: 8,
  },
  memoryPromptBadgeText: {
    fontSize: 16,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  memorySubHint: {
    fontSize: 14,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.9)',
    marginBottom: 10,
    textAlign: 'center',
  },
  memoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10,
    width: Math.min(width - 24, 350),
  },
  memoryGridLvl1: {
    maxWidth: 340,
    gap: 14,
  },
  memoryCard: {
    borderRadius: 18,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.25,
    shadowRadius: 7,
    elevation: 6,
  },
  memoryCardLvl1: {
    width: 95,
    height: 105,
    borderRadius: 22,
  },
  memoryCardLvl2: {
    width: 76,
    height: 86,
    borderRadius: 18,
  },
  memoryCardLvl3: {
    width: 70,
    height: 78,
    borderRadius: 16,
  },
  memoryCardRevealedInner: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3.5,
    borderColor: '#FF9F43',
    borderRadius: 18,
  },
  memoryCardBackInner: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFD700',
    borderRadius: 18,
  },
  memoryCardQuestionMark: {
    fontSize: 30,
    color: '#FFFFFF',
  },
  memoryCardFlipped: {
    borderColor: '#FF9F43',
  },
  memoryCardMatched: {
    borderColor: '#2ECC71',
    transform: [{ scale: 0.98 }],
  },
  memoryCardMatchedStar: {
    position: 'absolute',
    top: 4,
    right: 4,
    fontSize: 12,
  },
  memoryCardText: {
    textAlign: 'center',
  },
  memoryCardTextLvl1: {
    fontSize: 50,
  },
  memoryCardTextLvl2: {
    fontSize: 38,
  },
  memoryCardTextLvl3: {
    fontSize: 32,
  },

  // ---- Level Pill on GameCard ----
  cardLevelPill: {
    backgroundColor: 'rgba(255,255,255,0.22)',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  cardLevelPillText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },

  // ---- Level Select Modal Legacy Helpers ----
  levelModalClose: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.12)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  levelModalIconContainer: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 8,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  levelModalIcon: {
    fontSize: 36,
  },
  levelModalTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
    letterSpacing: 0.4,
  },
  levelModalSubtitle: {
    fontSize: 12,
    color: '#FDA7DF',
    fontWeight: '700',
    marginTop: 2,
    marginBottom: 16,
  },
  levelCardsContainer: {
    width: '100%',
    gap: 10,
  },
  levelCardOption: {
    width: '100%',
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  levelCardOptionActive: {
    borderColor: '#FFD700',
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  levelCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  levelCardEmoji: {
    fontSize: 26,
  },
  levelCardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  levelCardNumber: {
    fontSize: 13,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  levelCardName: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  levelCardDesc: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.85)',
    fontWeight: '600',
    marginTop: 2,
  },
  levelCardRight: {
    alignItems: 'flex-end',
    gap: 4,
  },
  levelCardStars: {
    fontSize: 11,
    color: '#FFD700',
    letterSpacing: 1,
  },
  levelPlayPill: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  levelPlayPillText: {
    fontSize: 9,
    fontWeight: '900',
    color: '#2D3436',
    letterSpacing: 0.5,
  },

  // ---- In-Game Level Badge & Victory Overlay Actions ----
  gameTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    flexShrink: 1,
    marginHorizontal: 8,
  },
  inGameLevelPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFD700',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    elevation: 3,
    flexShrink: 0,
  },
  inGameStarIcon: {
    marginRight: 2,
  },
  inGameLevelText: {
    color: '#2D3436',
    fontSize: 11.5,
    fontWeight: '900',
    letterSpacing: 0.3,
    includeFontPadding: false,
  },
  levelPassedBadge: {
    backgroundColor: '#FFEAA7',
    borderWidth: 2,
    borderColor: '#F1C40F',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 16,
    marginBottom: 8,
  },
  levelPassedText: {
    color: '#D63031',
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  gameOverButtonsRow: {
    width: '100%',
    gap: 8,
    marginTop: 12,
  },
  nextLevelButton: {
    borderRadius: 20,
    overflow: 'hidden',
    width: '100%',
    shadowColor: '#00B894',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 5,
  },
  nextLevelGradient: {
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextLevelButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  replayLevelButton: {
    backgroundColor: '#FFA502',
    borderRadius: 18,
    paddingVertical: 11,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#FFA502',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
  replayLevelText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
  },
  backToGamesButton: {
    backgroundColor: 'rgba(0,0,0,0.08)',
    borderRadius: 18,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backToGamesText: {
    color: '#636E72',
    fontSize: 13,
    fontWeight: '800',
  },

  // ---- 10. Balloon Pop Game Styles ----
  balloonSkyClouds: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: 'none',
  },
  balloonCloud: {
    position: 'absolute',
    fontSize: 38,
    opacity: 0.35,
  },
  balloonComboPill: {
    position: 'absolute',
    top: (StatusBar.currentHeight || 24) + 54,
    alignSelf: 'center',
    backgroundColor: '#FFD700',
    paddingHorizontal: 16,
    paddingVertical: 4,
    borderRadius: 14,
    zIndex: 10,
    elevation: 6,
  },
  balloonComboText: {
    color: '#2D3436',
    fontWeight: '900',
    fontSize: 13,
    letterSpacing: 0.5,
  },
  balloonInstruction: {
    textAlign: 'center',
    fontSize: 14.5,
    fontWeight: '900',
    color: '#FFFFFF',
    backgroundColor: 'rgba(0,0,0,0.35)',
    paddingVertical: 7,
    paddingHorizontal: 18,
    borderRadius: 16,
    alignSelf: 'center',
    marginTop: 10,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.45)',
    letterSpacing: 0.3,
  },
  balloonGameArea: {
    flex: 1,
    position: 'relative',
    overflow: 'hidden',
  },
  balloonWrapper: {
    position: 'absolute',
    width: 88,
    height: 115,
    alignItems: 'center',
    justifyContent: 'center',
  },
  balloonTouch: {
    width: 90,
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
  },
  balloonTapBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 12,
    marginBottom: 4,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.6)',
  },
  balloonTapDot: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
  balloonTapDotFilled: {
    backgroundColor: '#FFD700',
    transform: [{ scale: 1.3 }],
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.9,
    shadowRadius: 4,
    elevation: 3,
  },
  balloonBody: {
    width: 68,
    height: 80,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.4)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 6,
  },
  balloonGlossyBody: {
    width: 80,
    height: 94,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2.5,
    borderColor: 'rgba(255,255,255,0.4)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 7,
  },
  goldenBalloonGlow: {
    borderColor: '#FFD700',
    shadowColor: '#FFD700',
    shadowOpacity: 0.6,
    elevation: 10,
  },
  rainbowBalloonGlow: {
    borderColor: '#FFFFFF',
    shadowColor: '#FD79A8',
    shadowOpacity: 0.8,
    elevation: 12,
  },
  balloonShineHighlight: {
    position: 'absolute',
    top: 10,
    left: 14,
    width: 18,
    height: 26,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.45)',
    transform: [{ rotate: '-25deg' }],
  },
  balloonEmoji: {
    fontSize: 28,
  },
  balloonEmojiText: {
    fontSize: 32,
  },
  balloonKnot: {
    width: 10,
    height: 8,
    borderRadius: 4,
    position: 'absolute',
    bottom: -5,
  },
  balloonString: {
    width: 1.5,
    height: 28,
    backgroundColor: 'rgba(255,255,255,0.7)',
    position: 'absolute',
    bottom: -32,
  },
  balloonWavyString: {
    width: 2,
    height: 36,
    backgroundColor: 'rgba(255,255,255,0.85)',
    position: 'absolute',
    bottom: -40,
  },
  popParticle: {
    position: 'absolute',
    zIndex: 50,
    backgroundColor: 'rgba(255,255,255,0.92)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  popParticleText: {
    fontSize: 16,
    fontWeight: '900',
    color: '#D63031',
  },
  popConfettiStars: {
    fontSize: 11,
    textAlign: 'center',
    marginTop: 2,
  },

  // ---- 11. Feed Animal Game Styles ----
  animalThemeBanner: {
    alignSelf: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
    paddingHorizontal: 18,
    paddingVertical: 5,
    borderRadius: 16,
    marginTop: 8,
    marginHorizontal: 16,
    maxWidth: Math.min(width - 32, 380),
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  animalThemeBannerText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  feederContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 18,
    paddingHorizontal: 16,
  },
  feederSpeechBubble: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 2.5,
    borderColor: '#FFA502',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  feederSpeechText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#2D3436',
    textAlign: 'center',
  },
  feederAnimalWrapper: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(255,255,255,0.22)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: 'rgba(255,255,255,0.5)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 8,
  },
  feederAnimalEmoji: {
    fontSize: 88,
  },
  feederHeartsFloating: {
    position: 'absolute',
    top: -14,
    backgroundColor: '#FF4757',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  feederHeartText: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 13,
  },
  feederAnimalName: {
    fontSize: 22,
    fontWeight: '900',
    color: '#FFFFFF',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
    marginTop: 8,
    marginBottom: 8,
  },
  feederTray: {
    width: '100%',
    backgroundColor: 'rgba(0,0,0,0.25)',
    borderRadius: 24,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  feederTrayTitle: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 12,
  },
  feederFoodRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    width: '100%',
  },
  feederFoodButton: {
    width: 68,
    height: 68,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.95)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFA502',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
  },
  feederFoodEmoji: {
    fontSize: 36,
  },

  // ---- 12. Magic Piano Game Styles ----
  pianoModePill: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  pianoModePillActive: {
    backgroundColor: '#00CEC9',
    borderColor: '#FFFFFF',
  },
  pianoModePillText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  pianoSongContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: 'center',
  },
  pianoSongTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 10,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  pianoNotesScroll: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 4,
    alignItems: 'center',
  },
  pianoNoteChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.25)',
    minWidth: 44,
    alignItems: 'center',
  },
  pianoNoteChipPassed: {
    backgroundColor: 'rgba(46,204,113,0.3)',
    borderColor: '#2ECC71',
  },
  pianoNoteChipCurrent: {
    backgroundColor: '#FFD700',
    borderColor: '#FFFFFF',
    transform: [{ scale: 1.15 }],
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.6,
    shadowRadius: 8,
    elevation: 8,
  },
  pianoNoteChipText: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 13,
    fontWeight: '800',
  },
  pianoNoteChipTextCurrent: {
    color: '#2D3436',
    fontWeight: '900',
  },
  pianoKeyboard: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'flex-end',
    paddingBottom: 25,
    paddingHorizontal: 6,
    gap: 5,
  },
  pianoKey: {
    flex: 1,
    height: '80%',
    maxHeight: 280,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.4)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  pianoKeyTarget: {
    borderColor: '#FFD700',
    borderWidth: 3.5,
    shadowColor: '#FFD700',
    shadowOpacity: 0.8,
    elevation: 12,
  },
  pianoKeyDown: {
    transform: [{ translateY: 6 }],
  },
  pianoKeyGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
  },
  pianoTargetGlow: {
    position: 'absolute',
    top: 6,
  },
  pianoTargetStar: {
    fontSize: 16,
  },
  pianoKeyEmoji: {
    fontSize: 18,
    marginTop: 14,
  },
  pianoKeyNote: {
    fontSize: 18,
    fontWeight: '900',
    color: '#FFFFFF',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 3,
  },
  pianoKeySolfege: {
    fontSize: 11,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.85)',
  },

  // ---- Level 10 Mastery Box & Quick Selector Row ----
  level10MasteryBox: {
    backgroundColor: 'rgba(0,0,0,0.35)',
    borderRadius: 20,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginVertical: 10,
    alignItems: 'center',
    width: '100%',
    maxWidth: 360,
    borderWidth: 2,
    borderColor: '#FFD700',
  },
  level10MasteryTitle: {
    color: '#FFD700',
    fontSize: 16,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 4,
  },
  level10MasterySubtitle: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 8,
    opacity: 0.9,
  },
  quickLevelRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 6,
    maxWidth: 320,
  },
  quickLevelPill: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  quickLevelPillActive: {
    backgroundColor: '#FFD700',
    borderColor: '#FFFFFF',
    transform: [{ scale: 1.15 }],
  },
  quickLevelPillText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
  },

  // ---- Level Selection Modal Styles ----
  levelModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 18,
  },
  levelModalContentWrapper: {
    width: '100%',
    maxWidth: 460,
    borderRadius: 28,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 18,
    elevation: 15,
  },
  levelModalContent: {
    padding: 22,
    paddingTop: 18,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(139, 92, 246, 0.25)',
    borderRadius: 28,
  },
  levelModalHeaderBanner: {
    backgroundColor: '#EDE9FE',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 6,
    marginBottom: 12,
    borderWidth: 1.5,
    borderColor: '#C4B5FD',
  },
  levelModalHeaderBannerText: {
    color: '#5B21B6',
    fontSize: 12.5,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  levelModalTitleBlock: {
    alignItems: 'center',
    marginBottom: 14,
    paddingHorizontal: 12,
  },
  levelModalGameEmoji: {
    fontSize: 42,
    marginBottom: 4,
  },
  levelModalGameTitle: {
    color: '#2E1065',
    fontSize: 22,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 4,
  },
  levelModalGameSub: {
    color: '#6D28D9',
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 16,
  },
  levelGridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
    width: '100%',
    paddingVertical: 10,
  },
  levelCardButton: {
    width: 72,
    height: 74,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.18,
    shadowRadius: 5,
    elevation: 4,
  },
  levelCardLocked: {
    opacity: 0.72,
  },
  levelCardCurrent: {
    transform: [{ scale: 1.06 }],
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  levelCardGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 6,
  },
  levelCardNumberText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '900',
    marginBottom: 2,
  },
  levelCardSubText: {
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  mascotSpeechBubbleContainer: {
    alignItems: 'center',
    marginBottom: 8,
    paddingHorizontal: 12,
  },
  mascotSpeechBubble: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: '#F59E0B',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
    maxWidth: '90%',
    position: 'relative',
  },
  mascotSpeechBubbleText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1E293B',
    textAlign: 'center',
  },
  mascotSpeechArrow: {
    position: 'absolute',
    bottom: -8,
    width: 0,
    height: 0,
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderTopWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#F59E0B',
  },
  mascotSpeechArrowLeft: {
    left: 40,
  },
  mascotSpeechArrowRight: {
    right: 40,
  },
  interactiveActionBar: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    marginTop: 10,
    paddingHorizontal: 16,
  },
  surpriseGameBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#8B5CF6',
    paddingVertical: 9,
    paddingHorizontal: 16,
    borderRadius: 22,
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.35,
    shadowRadius: 5,
    elevation: 4,
    gap: 6,
  },
  surpriseGameDice: {
    fontSize: 18,
  },
  surpriseGameText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 13,
  },
  starsTrophyPill: {
    backgroundColor: '#FEF3C7',
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: '#F59E0B',
    shadowColor: '#F59E0B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
  starsTrophyIcon: {
    fontSize: 15,
  },
  starsTrophyText: {
    color: '#B45309',
    fontWeight: '900',
    fontSize: 12,
  },
  tapBurstBadge: {
    position: 'absolute',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#FCD34D',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    elevation: 4,
    zIndex: 999,
  },
  tapBurstText: {
    fontSize: 13,
    fontWeight: '800',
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

export { GameEndOverlay };
export default GameScreenNav;