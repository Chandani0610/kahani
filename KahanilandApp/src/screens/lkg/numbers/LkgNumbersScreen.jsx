// src/screens/lkg/numbers/LkgNumbersScreen.jsx
import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  FlatList,
  Platform,
  Animated,
  Vibration,
  StatusBar,
  Modal,
  Image,
  BackHandler,
  useWindowDimensions,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import SoundHelper from '../../../utils/SoundHelper';
import { useScreenInsets } from '../../../hooks/useScreenInsets';
import classProgressService from '../../../services/classProgressService';

const LOGO_IMAGE = require('../../../assets/images/kahaniland.png');
const MONKEY_MASCOT = require('../../../assets/redesign/hero_class1_monkey.png');

const LKG_NUMBER_RANGES = [
  { id: 0, label: '1-10', start: 1, end: 10 },
  { id: 1, label: '11-20', start: 11, end: 20 },
  { id: 2, label: '21-30', start: 21, end: 30 },
  { id: 3, label: '31-40', start: 31, end: 40 },
  { id: 4, label: '41-50', start: 41, end: 50 },
  { id: 5, label: '51-60', start: 51, end: 60 },
  { id: 6, label: '61-70', start: 61, end: 70 },
  { id: 7, label: '71-80', start: 71, end: 80 },
  { id: 8, label: '81-90', start: 81, end: 90 },
  { id: 9, label: '91-100', start: 91, end: 100 },
];

// Pastel card themes matching the vibrant 1-100 reference cards
const NURSERY_PASTEL_THEMES = [
  { gradient: ['#FFFFFF', '#FFE8EE'], accent: '#DC2626', pillBg: '#FEE2E2', border: '#FDA4AF', shadow: '#FB7185' },
  { gradient: ['#FFFFFF', '#E8F2FF'], accent: '#1D4ED8', pillBg: '#DBEAFE', border: '#93C5FD', shadow: '#60A5FA' },
  { gradient: ['#FFFFFF', '#E6FAEE'], accent: '#15803D', pillBg: '#DCFCE7', border: '#86EFAC', shadow: '#4ADE80' },
  { gradient: ['#FFFFFF', '#FFF0E0'], accent: '#EA580C', pillBg: '#FFEDD5', border: '#FDBA74', shadow: '#FB923C' },
  { gradient: ['#FFFFFF', '#F3E8FF'], accent: '#7C3AED', pillBg: '#F3E8FF', border: '#D8B4FE', shadow: '#A78BFA' },
];

// Countable illustrations matching the 1-100 reference cards
const NURSERY_COUNTING_VISUALS = {
  1: { emoji: '🍎', label: 'Apple' },
  2: { emoji: '🍎', label: 'Apples' },
  3: { emoji: '🐥', label: 'Ducks' },
  4: { emoji: '🚗', label: 'Cars' },
  5: { emoji: '⭐', label: 'Stars' },
  6: { emoji: '🎈', label: 'Balloons' },
  7: { emoji: '🌸', label: 'Flowers' },
  8: { emoji: '⚽', label: 'Balls' },
  9: { emoji: '🍎', label: 'Apples' },
  10: { emoji: '🎈', label: 'Balloons' },
  11: { emoji: '⭐', label: 'Stars' },
  12: { emoji: '🍎', label: 'Apples' },
};
const REFERENCE_EMOJIS = ['⭐', '🍎', '🐥', '🚗', '❤️', '🎈', '🌸', '⚽'];

// ========== RESPONSIVE HELPERS ==========
const getLayout = (width) => {
  const windowWidth = Dimensions.get('window').width;
  const screenWidth = width && width > 0 ? width : windowWidth;
  const isTablet = screenWidth >= 720;
  const isSmallDevice = screenWidth < 340;

  const columns = 3;

  const horizontalPadding = Math.max(12, Math.round(screenWidth * 0.038));
  const gap = Math.max(9, Math.round(screenWidth * 0.026));

  const availableWidth =
    screenWidth - horizontalPadding * 2 - gap * (columns - 1);
  const cardWidth = Math.floor(availableWidth / columns);
  const cardHeight = Math.max(105, Math.floor(cardWidth * 1.15));

  const scale = (size) => {
    const baseWidth = 375;
    const factor = isTablet ? 1.35 : isSmallDevice ? 0.85 : 1;
    return Math.round((screenWidth / baseWidth) * size * factor);
  };

  return {
    isTablet,
    isSmallDevice,
    columns,
    horizontalPadding,
    gap,
    cardWidth,
    cardHeight,
    scale,
    cardRadius: scale(18),
    cardBorderBottom: scale(3.5),
    cardPaddingV: scale(5),
    cardPaddingH: scale(3),
    shineRadius: scale(14),
    topRowPaddingH: scale(4),
    emojiSize: scale(12.5),
    badgeRadius: scale(9),
    badgePadding: scale(1.5),
    checkSize: scale(10),
    soundSize: scale(9.5),
    numFontSizeSmall: scale(20),
    numFontSizeLarge: scale(24),
    wordPillRadius: scale(9),
    wordPillPaddingV: scale(2),
    wordPillPaddingH: scale(3),
    wordFontSize: scale(8),
    hindiFontSize: scale(7.5),
  };
};

// ========== NUMBER WORDS MAP (ENGLISH) ==========
const NUMBER_WORDS = {
  1: 'One', 2: 'Two', 3: 'Three', 4: 'Four', 5: 'Five',
  6: 'Six', 7: 'Seven', 8: 'Eight', 9: 'Nine', 10: 'Ten',
  11: 'Eleven', 12: 'Twelve', 13: 'Thirteen', 14: 'Fourteen', 15: 'Fifteen',
  16: 'Sixteen', 17: 'Seventeen', 18: 'Eighteen', 19: 'Nineteen', 20: 'Twenty',
  21: 'Twenty One', 22: 'Twenty Two', 23: 'Twenty Three', 24: 'Twenty Four', 25: 'Twenty Five',
  26: 'Twenty Six', 27: 'Twenty Seven', 28: 'Twenty Eight', 29: 'Twenty Nine', 30: 'Thirty',
  31: 'Thirty One', 32: 'Thirty Two', 33: 'Thirty Three', 34: 'Thirty Four', 35: 'Thirty Five',
  36: 'Thirty Six', 37: 'Thirty Seven', 38: 'Thirty Eight', 39: 'Thirty Nine', 40: 'Forty',
  41: 'Forty One', 42: 'Forty Two', 43: 'Forty Three', 44: 'Forty Four', 45: 'Forty Five',
  46: 'Forty Six', 47: 'Forty Seven', 48: 'Forty Eight', 49: 'Forty Nine', 50: 'Fifty',
  51: 'Fifty One', 52: 'Fifty Two', 53: 'Fifty Three', 54: 'Fifty Four', 55: 'Fifty Five',
  56: 'Fifty Six', 57: 'Fifty Seven', 58: 'Fifty Eight', 59: 'Fifty Nine', 60: 'Sixty',
  61: 'Sixty One', 62: 'Sixty Two', 63: 'Sixty Three', 64: 'Sixty Four', 65: 'Sixty Five',
  66: 'Sixty Six', 67: 'Sixty Seven', 68: 'Sixty Eight', 69: 'Sixty Nine', 70: 'Seventy',
  71: 'Seventy One', 72: 'Seventy Two', 73: 'Seventy Three', 74: 'Seventy Four', 75: 'Seventy Five',
  76: 'Seventy Six', 77: 'Seventy Seven', 78: 'Seventy Eight', 79: 'Seventy Nine', 80: 'Eighty',
  81: 'Eighty One', 82: 'Eighty Two', 83: 'Eighty Three', 84: 'Eighty Four', 85: 'Eighty Five',
  86: 'Eighty Six', 87: 'Eighty Seven', 88: 'Eighty Eight', 89: 'Eighty Nine', 90: 'Ninety',
  91: 'Ninety One', 92: 'Ninety Two', 93: 'Ninety Three', 94: 'Ninety Four', 95: 'Ninety Five',
  96: 'Ninety Six', 97: 'Ninety Seven', 98: 'Ninety Eight', 99: 'Ninety Nine', 100: 'One Hundred',
};

// ========== HINDI NUMBER WORDS MAP ==========
const HINDI_NUMBER_WORDS = {
  1: 'एक', 2: 'दो', 3: 'तीन', 4: 'चार', 5: 'पाँच',
  6: 'छह', 7: 'सात', 8: 'आठ', 9: 'नौ', 10: 'दस',
  11: 'ग्यारह', 12: 'बारह', 13: 'तेरह', 14: 'चौदह', 15: 'पंद्रह',
  16: 'सोलह', 17: 'सत्रह', 18: 'अठारह', 19: 'उन्नीस', 20: 'बीस',
  21: 'इक्कीस', 22: 'बाईस', 23: 'तेईस', 24: 'चौबीस', 25: 'पच्चीस',
  26: 'छब्बीस', 27: 'सत्ताईस', 28: 'अट्ठाईस', 29: 'उनतीस', 30: 'तीस',
  31: 'इकत्तीस', 32: 'बत्तीस', 33: 'तैंतीस', 34: 'चौंतीस', 35: 'पैंतीस',
  36: 'छत्तीस', 37: 'सैंतीस', 38: 'अड़तीस', 39: 'उनतालीस', 40: 'चालीस',
  41: 'इकतालीस', 42: 'बयालीस', 43: 'तैंतालीस', 44: 'चवालीस', 45: 'पैंतालीस',
  46: 'छियालीस', 47: 'सैंतालीस', 48: 'अड़तालीस', 49: 'उनचास', 50: 'पचास',
  51: 'इक्यावन', 52: 'बावन', 53: 'तिरेपन', 54: 'चौवन', 55: 'पचपन',
  56: 'छप्पन', 57: 'सत्तावन', 58: 'अट्ठावन', 59: 'उनसठ', 60: 'साठ',
  61: 'इकसठ', 62: 'बासठ', 63: 'तिरसठ', 64: 'चौंसठ', 65: 'पैंसठ',
  66: 'छियासठ', 67: 'सरसठ', 68: 'अड़सठ', 69: 'उनहत्तर', 70: 'सत्तर',
  71: 'इकहत्तर', 72: 'बहत्तर', 73: 'तिहत्तर', 74: 'चौहत्तर', 75: 'पचहत्तर',
  76: 'छिहत्तर', 77: 'सतहत्तर', 78: 'अठहत्तर', 79: 'उन्नासी', 80: 'अस्सी',
  81: 'इक्यासी', 82: 'बयासी', 83: 'तिरासी', 84: 'चौरासी', 85: 'पचासी',
  86: 'छियासी', 87: 'सत्तासी', 88: 'अट्ठासी', 89: 'नवासी', 90: 'नब्बे',
  91: 'इक्यानवे', 92: 'बानवे', 93: 'तिरानवे', 94: 'चौरानवे', 95: 'पचानवे',
  96: 'छियानवे', 97: 'सत्तानवे', 98: 'अट्ठानवे', 99: 'निन्यानवे', 100: 'एक सौ',
};

// ========== HINDI NUMBER ROMAN (ENGLISH PRONUNCIATION) MAP ==========
const HINDI_ROMAN_WORDS = {
  1: 'Ek', 2: 'Do', 3: 'Teen', 4: 'Chaar', 5: 'Paanch',
  6: 'Chhah', 7: 'Saat', 8: 'Aath', 9: 'Nau', 10: 'Das',
  11: 'Gyaarah', 12: 'Baarah', 13: 'Terah', 14: 'Chaudah', 15: 'Pandrah',
  16: 'Solah', 17: 'Satrah', 18: 'Athaarah', 19: 'Unnees', 20: 'Bees',
  21: 'Ikkees', 22: 'Baaees', 23: 'Te-ees', 24: 'Chaubees', 25: 'Pachchees',
  26: 'Chhabbees', 27: 'Sattaaees', 28: 'Atthaaees', 29: 'Untees', 30: 'Tees',
  31: 'Ikattees', 32: 'Battees', 33: 'Taintees', 34: 'Chauntees', 35: 'Paintees',
  36: 'Chhattees', 37: 'Saintees', 38: 'Adtees', 39: 'Untaalees', 40: 'Chaalees',
  41: 'Iktaalees', 42: 'Bayaalees', 43: 'Taintaalees', 44: 'Chawaalees', 45: 'Paintaalees',
  46: 'Chhiyaalees', 47: 'Saintaalees', 48: 'Adtaalees', 49: 'Unchaas', 50: 'Pachaas',
  51: 'Ikyaawan', 52: 'Baawan', 53: 'Tirepan', 54: 'Chauwan', 55: 'Pachpan',
  56: 'Chhappan', 57: 'Sattaawan', 58: 'Atthaawan', 59: 'Unsath', 60: 'Saath',
  61: 'Iksath', 62: 'Baasath', 63: 'Tirsath', 64: 'Chaunsath', 65: 'Painsath',
  66: 'Chhiyaasath', 67: 'Sarsath', 68: 'Adsath', 69: 'Unhattar', 70: 'Sattar',
  71: 'Ikhattar', 72: 'Bahattar', 73: 'Tihattar', 74: 'Chauhattar', 75: 'Pachhattar',
  76: 'Chhihattar', 77: 'Sat-hattar', 78: 'Ath-hattar', 79: 'Unnaasee', 80: 'Assee',
  81: 'Ikyaasee', 82: 'Bayaasee', 83: 'Tiraasee', 84: 'Chauraasee', 85: 'Pachaasee',
  86: 'Chhiyaasee', 87: 'Sattaasee', 88: 'Atthaasee', 89: 'Nawaasee', 90: 'Nabbee',
  91: 'Ikyaanwe', 92: 'Baanwe', 93: 'Tiraanwe', 94: 'Chauraanwe', 95: 'Pachaanwe',
  96: 'Chhiyaanwe', 97: 'Sattaanwe', 98: 'Atthaanwe', 99: 'Ninyaanwe', 100: 'Ek Sau',
};

// ========== 100 CUTE MASCOT EMOJIS FOR KIDS ==========
const KID_EMOJIS = [
  '🍎', '🍒', '⭐️', '🦋', '🐶', '🎈', '🌈', '🍓', '🌸', '🦁', // 1-10
  '🚀', '🍦', '🍭', '🚗', '🐱', '🍕', '🎨', '⚽', '🎁', '👑', // 11-20
  '🐬', '🍇', '🌻', '🐥', '🍉', '🧸', '🦄', '🍌', '🔔', '🎪', // 21-30
  '🎸', '🍩', '🐼', '🐞', '🍔', '✈️', '⛵', '🧁', '🐢', '🎺', // 31-40
  '🐝', '🌴', '🐇', '🥝', '🚲', '🍊', '🌺', '🐠', '🎳', '🎯', // 41-50
  '🍍', '🦊', '🍪', '🚁', '🐘', '🍿', '🌹', '🦜', '🛴', '💎', // 51-60
  '🍏', '🐧', '🍫', '🚂', '🐵', '🥨', '🌷', '🦚', '🛹', '🔮', // 61-70
  '🍐', '🐨', '🍬', '🚤', '🐯', '🧇', '🌼', '🦢', '🛼', '🏅', // 71-80
  '🍑', '🦒', '🍡', '🏎️', '🦓', '🥞', '💐', '🦩', '🛷', '🎖️', // 81-90
  '🥭', '🦘', '🍮', '🚒', '🦔', '🥐', '🌾', '🕊️', '🛶', '🏆', // 91-100
];

// ========== CANDY CARD COLOR PALETTES ==========
const CARD_PALETTES = [
  { gradient: ['#FF5E7E', '#FF8E53'], text: '#E11D48', hindi: '#D97706', shadow: '#FF5E7E' },
  { gradient: ['#4FACFE', '#00F2FE'], text: '#0284C7', hindi: '#0369A1', shadow: '#4FACFE' },
  { gradient: ['#43E97B', '#38F9D7'], text: '#059669', hindi: '#047857', shadow: '#43E97B' },
  { gradient: ['#FA709A', '#FEE140'], text: '#EA580C', hindi: '#B45309', shadow: '#FA709A' },
  { gradient: ['#8A2387', '#E94057'], text: '#BE185D', hindi: '#9D174D', shadow: '#E94057' },
  { gradient: ['#F7971E', '#FFD200'], text: '#D97706', hindi: '#B45309', shadow: '#F7971E' },
  { gradient: ['#2AF598', '#009EFD'], text: '#0284C7', hindi: '#0369A1', shadow: '#2AF598' },
  { gradient: ['#B224EF', '#7579FF'], text: '#7C3AED', hindi: '#6D28D9', shadow: '#7579FF' },
  { gradient: ['#FF6A88', '#FF99AC'], text: '#E11D48', hindi: '#BE123C', shadow: '#FF6A88' },
  { gradient: ['#38EF7D', '#11998E'], text: '#059669', hindi: '#047857', shadow: '#11998E' },
  { gradient: ['#FF9966', '#FF5E62'], text: '#EA580C', hindi: '#C2410C', shadow: '#FF5E62' },
  { gradient: ['#F857A6', '#FF5858'], text: '#E11D48', hindi: '#BE123C', shadow: '#F857A6' },
  { gradient: ['#36D1DC', '#5B86E5'], text: '#2563EB', hindi: '#1D4ED8', shadow: '#5B86E5' },
  { gradient: ['#F37335', '#FDC830'], text: '#D97706', hindi: '#B45309', shadow: '#F37335' },
  { gradient: ['#00B4DB', '#0083B0'], text: '#0284C7', hindi: '#0369A1', shadow: '#0083B0' },
  { gradient: ['#11998E', '#38EF7D'], text: '#059669', hindi: '#047857', shadow: '#11998E' },
  { gradient: ['#667EEA', '#764BA2'], text: '#4F46E5', hindi: '#4338CA', shadow: '#667EEA' },
  { gradient: ['#FF758C', '#FF7EB3'], text: '#E11D48', hindi: '#BE123C', shadow: '#FF758C' },
  { gradient: ['#56AB2F', '#A8E063'], text: '#15803D', hindi: '#166534', shadow: '#56AB2F' },
  { gradient: ['#EA8D8D', '#A890FE'], text: '#7C3AED', hindi: '#6D28D9', shadow: '#A890FE' },
];

// ========== LIGHT PASTEL POPUP BACKGROUND COLORS ==========
const LIGHT_BG_COLORS = {
  '#FF5E7E': '#FFF0F3',
  '#4FACFE': '#EBF7FF',
  '#43E97B': '#E8FAF2',
  '#FA709A': '#FFF5F7',
  '#8A2387': '#FBF0F8',
  '#F7971E': '#FFF8EA',
  '#2AF598': '#EAFAF4',
  '#B224EF': '#F6EEFD',
  '#FF6A88': '#FFF0F4',
  '#38EF7D': '#E9FAF0',
  '#FF9966': '#FFF4EE',
  '#F857A6': '#FFF0F7',
  '#36D1DC': '#EAF7FB',
  '#F37335': '#FFF3EB',
  '#00B4DB': '#E8F6FA',
  '#11998E': '#E8F8F5',
  '#667EEA': '#EEF0FD',
  '#FF758C': '#FFF1F4',
  '#56AB2F': '#EFF8E7',
  '#EA8D8D': '#F7F3FF',
};

const NUMBERS = Array.from({ length: 100 }, (_, i) => {
  const num = i + 1;
  const palette = CARD_PALETTES[i % CARD_PALETTES.length];
  return {
    number: String(num),
    numVal: num,
    word: NUMBER_WORDS[num] || String(num),
    hindi: HINDI_NUMBER_WORDS[num] || '',
    hindiRoman: HINDI_ROMAN_WORDS[num] || '',
    emoji: KID_EMOJIS[i] || '⭐',
    gradient: palette.gradient,
    color: palette.gradient[0],
    textColor: palette.text,
    hindiColor: palette.hindi,
    shadowColor: palette.shadow,
  };
});

// ========== STATIC CARD STYLES ==========
const cardStyles = StyleSheet.create({
  nurseryTouchableCard: {
    flex: 1,
    borderRadius: 14,
  },
  nurseryCardOuter: {
    flex: 1,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.13,
    shadowRadius: 6,
    elevation: 3,
  },
  nurseryCardFace: {
    flex: 1,
    borderRadius: 14,
    overflow: 'hidden',
    justifyContent: 'space-between',
    paddingTop: 4,
    paddingBottom: 4,
    paddingHorizontal: 3,
  },
  nurseryCompletedCorner: {
    position: 'absolute',
    top: 3,
    right: 3,
    zIndex: 2,
  },
  nurseryCardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 5,
    minHeight: 16,
  },
  nurseryCornerLeft: {
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  nurseryMiniSparkle: {
    fontSize: 11,
  },
  nurserySpeakerBadge: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  nurseryNumberText: {
    fontWeight: '900',
    textAlign: 'center',
    includeFontPadding: false,
  },
  nurseryCountingTray: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    alignContent: 'center',
    paddingHorizontal: 2,
    gap: 1,
    overflow: 'hidden',
  },
  nurseryCardBottomPanel: {
    paddingHorizontal: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nurseryWordText: {
    color: '#1E293B',
    fontWeight: '800',
    textAlign: 'center',
    includeFontPadding: false,
  },
  nurseryHindiText: {
    color: '#64748B',
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 1,
    includeFontPadding: false,
  },
  nurseryTensOnesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    flexWrap: 'nowrap',
  },
  nurseryPlaceBadge: {
    paddingHorizontal: 5,
    paddingVertical: 1.5,
    borderRadius: 8,
    borderWidth: 1,
  },
  nurseryPlaceText: {
    fontSize: 9,
    fontWeight: '800',
    includeFontPadding: false,
  },
  touchable: {
    flex: 1,
    overflow: 'hidden',
    ...Platform.select({
      android: {
        elevation: 0,
      },
      ios: {
        shadowOffset: { width: 0, height: 1.5 },
        shadowOpacity: 0.2,
        shadowRadius: 2.5,
      },
    }),
  },
  cardBody: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomColor: 'rgba(0,0,0,0.22)',
    position: 'relative',
  },
  shine: {
    position: 'absolute',
    top: 1,
    left: 4,
    right: 4,
    height: '36%',
    backgroundColor: 'rgba(255,255,255,0.24)',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    zIndex: 2,
  },
  emojiText: {
    includeFontPadding: false,
  },
  learnedBadge: {
    backgroundColor: '#10B981',
    borderWidth: 1,
    borderColor: '#FFFFFF',
  },
  unlearnedBadge: {
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  numberText: {
    fontWeight: '900',
    color: '#FFFFFF',
    zIndex: 2,
    ...Platform.select({
      ios: {
        textShadowColor: 'rgba(0,0,0,0.28)',
        textShadowOffset: { width: 0, height: 1.5 },
        textShadowRadius: 2,
      },
    }),
    textAlign: 'center',
    includeFontPadding: false,
  },
  wordPill: {
    backgroundColor: '#FFFFFF',
    width: '94%',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  wordText: {
    fontWeight: '900',
    textAlign: 'center',
    textTransform: 'uppercase',
    letterSpacing: 0.2,
    includeFontPadding: false,
  },
  hindiText: {
    fontWeight: '800',
    textAlign: 'center',
    includeFontPadding: false,
    marginTop: -1,
  },
});

// ========== MODERN CUSTOM ALERT MODAL (LOCK NOTIFICATION) ==========
const ModernAlertModal = React.memo(({ visible, config, onClose }) => {
  const scaleAnim = useRef(new Animated.Value(0.7)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 6,
          tension: 75,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 180,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      scaleAnim.setValue(0.7);
      fadeAnim.setValue(0);
    }
  }, [visible, scaleAnim, fadeAnim]);

  if (!visible || !config) return null;

  const {
    icon = '🔒',
    iconGradient = ['#FF6B6B', '#EE5A24'],
    title = 'Notice',
    message = '',
    targetItem = null,
    confirmText = 'OK, Got It! 👍',
    cancelText = null,
    onConfirm,
  } = config;

  return (
    <Modal
      transparent
      visible={visible}
      animationType="none"
      onRequestClose={onClose}
    >
      <View style={alertStyles.alertOverlay}>
        <TouchableOpacity
          style={alertStyles.alertBackdrop}
          activeOpacity={1}
          onPress={onClose}
        />
        <Animated.View
          style={[
            alertStyles.alertCardWrapper,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <View style={alertStyles.alertCard}>
            <LinearGradient
              colors={['#561C8A', '#38106A', '#230745']}
              style={StyleSheet.absoluteFillObject}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            />

            <TouchableOpacity
              style={alertStyles.alertCloseBtn}
              onPress={onClose}
              activeOpacity={0.7}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Icon name="close" size={20} color="rgba(255,255,255,0.7)" />
            </TouchableOpacity>

            <View style={alertStyles.alertIconRing}>
              <LinearGradient
                colors={iconGradient}
                style={alertStyles.alertIconCircle}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Text style={alertStyles.alertIconEmoji}>{icon}</Text>
              </LinearGradient>
            </View>

            <Text style={alertStyles.alertTitle}>{title}</Text>
            <Text style={alertStyles.alertMessage}>{message}</Text>

            {targetItem ? (
              <View style={alertStyles.alertSpotlightCard}>
                <View style={alertStyles.alertSpotlightHeader}>
                  <View style={alertStyles.alertSpotlightBadgePill}>
                    <Text style={alertStyles.alertSpotlightBadge}>🎯 PEHLE YEH NUMBER SIKHO</Text>
                  </View>
                </View>

                <View style={alertStyles.alertSpotlightContent}>
                  <View
                    style={[
                      alertStyles.alertSpotlightCircle,
                      { backgroundColor: targetItem.color || '#FF6B6B' },
                    ]}
                  >
                    <Text style={alertStyles.alertSpotlightEmoji}>{targetItem.number}</Text>
                  </View>

                  <View style={alertStyles.alertSpotlightDetails}>
                    <Text style={alertStyles.alertSpotlightWord}>Number {targetItem.number}</Text>
                    {targetItem.word ? (
                      <Text style={alertStyles.alertSpotlightHindi}>
                        {targetItem.word} ({targetItem.hindiRoman || targetItem.hindi})
                      </Text>
                    ) : null}
                  </View>
                </View>
              </View>
            ) : null}

            <View style={alertStyles.alertButtonsRow}>
              {cancelText ? (
                <TouchableOpacity
                  style={alertStyles.alertCancelBtn}
                  onPress={onClose}
                  activeOpacity={0.8}
                >
                  <Text style={alertStyles.alertCancelBtnText}>{cancelText}</Text>
                </TouchableOpacity>
              ) : null}

              <TouchableOpacity
                style={alertStyles.alertConfirmBtn}
                onPress={onConfirm || onClose}
                activeOpacity={0.85}
              >
                <LinearGradient
                  colors={['#00B894', '#00CEC9']}
                  style={alertStyles.alertConfirmGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <Text style={alertStyles.alertConfirmBtnText}>{confirmText}</Text>
                  <Icon name="arrow-forward" size={18} color="#FFFFFF" />
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
});

const alertStyles = StyleSheet.create({
  alertOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.72)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    zIndex: 9999,
  },
  alertBackdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  alertCardWrapper: {
    width: '100%',
    maxWidth: 340,
    zIndex: 2,
  },
  alertCard: {
    borderRadius: 24,
    padding: 22,
    alignItems: 'center',
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.25)',
    elevation: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
  },
  alertCloseBtn: {
    position: 'absolute',
    top: 14,
    right: 14,
    zIndex: 5,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  alertIconRing: {
    width: 68,
    height: 68,
    borderRadius: 34,
    padding: 3,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginBottom: 12,
  },
  alertIconCircle: {
    flex: 1,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  alertIconEmoji: {
    fontSize: 32,
  },
  alertTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 8,
    textAlign: 'center',
  },
  alertMessage: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.88)',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 16,
  },
  alertSpotlightCard: {
    width: '100%',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 16,
    padding: 12,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  alertSpotlightHeader: {
    marginBottom: 8,
  },
  alertSpotlightBadgePill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,215,0,0.25)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  alertSpotlightBadge: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FFD700',
  },
  alertSpotlightContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  alertSpotlightCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  alertSpotlightEmoji: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  alertSpotlightDetails: {
    flex: 1,
  },
  alertSpotlightWord: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  alertSpotlightHindi: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  alertButtonsRow: {
    width: '100%',
    flexDirection: 'row',
    gap: 10,
  },
  alertCancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  alertCancelBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.85)',
  },
  alertConfirmBtn: {
    flex: 2,
    borderRadius: 14,
    overflow: 'hidden',
  },
  alertConfirmGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  alertConfirmBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});


// ========== INTERACTIVE NUMBER CARD ==========
const InteractiveNumberCard = ({
  item,
  index,
  onPress,
  isLearned,
  isLocked,
  isNextTarget,
  onLockedPress,
  layout,
  isLastInRow,
}) => {
  const {
    cardWidth,
    cardHeight,
    gap,
    cardRadius,
    cardBorderBottom,
    cardPaddingV,
    cardPaddingH,
    shineRadius,
    topRowPaddingH,
    emojiSize,
    badgeRadius,
    badgePadding,
    checkSize,
    soundSize,
    numFontSizeSmall,
    numFontSizeLarge,
    wordPillRadius,
    wordPillPaddingV,
    wordPillPaddingH,
    wordFontSize,
    hindiFontSize,
  } = layout;

  const scaleAnim = useRef(new Animated.Value(1)).current;
  const enterAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(enterAnim, {
      toValue: 1,
      duration: 240,
      delay: Math.min((index % 10) * 28, 220),
      useNativeDriver: true,
    }).start();
  }, [enterAnim, index]);

  const handlePressIn = useCallback(() => {
    Animated.timing(scaleAnim, {
      toValue: 0.93,
      duration: 50,
      useNativeDriver: true,
    }).start();
  }, [scaleAnim]);

  const handlePressOut = useCallback(() => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 4,
      tension: 140,
      useNativeDriver: true,
    }).start();
  }, [scaleAnim]);

  const handlePress = useCallback(() => {
    if (isLocked) {
      onLockedPress(item, index);
      return;
    }
    try {
      Vibration.vibrate(10);
    } catch (_) {}
    onPress(item, index);
  }, [isLocked, onLockedPress, onPress, item, index]);

  const numVal = Math.max(1, Math.min(100, parseInt(item.number, 10) || 1));
  const pastel = NURSERY_PASTEL_THEMES[(numVal - 1) % NURSERY_PASTEL_THEMES.length];
  const visual = NURSERY_COUNTING_VISUALS[numVal] || {
    emoji: REFERENCE_EMOJIS[(numVal - 1) % REFERENCE_EMOJIS.length] || item.emoji || '🍎',
    label: '',
  };
  const displayCount = numVal <= 10 ? numVal : 10;
  const countingItems = Array.from({ length: displayCount }, (_, i) => i);
  const nurseryBorderColor = isLearned
    ? '#10B981'
    : isNextTarget
    ? pastel.accent
    : pastel.border;
  const enterTranslateY = enterAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [12, 0],
  });
  const countEmojiSize =
    displayCount === 1
      ? Math.max(18, Math.round(cardWidth * 0.34))
      : displayCount === 2
      ? Math.max(14, Math.round(cardWidth * 0.24))
      : displayCount <= 4
      ? Math.max(11, Math.round(cardWidth * 0.17))
      : displayCount <= 6
      ? Math.max(10, Math.round(cardWidth * 0.145))
      : Math.max(8.5, Math.round(cardWidth * 0.125));

  const numFontSize =
    item.number.length >= 3
      ? Math.max(15, Math.round(cardWidth * 0.24))
      : item.number.length === 2
      ? Math.max(17, Math.round(cardWidth * 0.28))
      : Math.max(19, Math.round(cardWidth * 0.32));

  return (
    <Animated.View
      style={{
        width: cardWidth,
        height: cardHeight,
        marginBottom: gap,
        marginRight: isLastInRow ? 0 : gap,
        borderRadius: 14,
        opacity: enterAnim,
        transform: [{ translateY: enterTranslateY }, { scale: scaleAnim }],
      }}
    >
      <TouchableOpacity
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={0.85}
        delayPressIn={0}
        hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
        pressRetentionOffset={{ top: 30, bottom: 30, left: 30, right: 30 }}
        accessibilityRole="button"
        accessibilityLabel={`Number ${item.number} ${item.word} ${visual.label}`}
        style={cardStyles.nurseryTouchableCard}
      >
        <View style={[cardStyles.nurseryCardOuter, { shadowColor: pastel.shadow }]}>
          <LinearGradient
            colors={pastel.gradient}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={[
              cardStyles.nurseryCardFace,
              {
                borderColor: nurseryBorderColor,
                borderWidth: isLearned || isNextTarget ? 2 : 1.5,
              },
            ]}
          >
            {/* Subtle completed checkmark in top-right */}
            {isLearned && (
              <View style={cardStyles.nurseryCompletedCorner}>
                <Icon name="check-circle" size={Math.max(11, Math.round(cardWidth * 0.16))} color="#10B981" />
              </View>
            )}

            {/* Bold Colorful Number at Top */}
            <Text
              style={[
                cardStyles.nurseryNumberText,
                {
                  fontSize: numFontSize,
                  lineHeight: Math.round(numFontSize * 1.08),
                  color: pastel.accent,
                },
              ]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}
            >
              {item.number}
            </Text>

            {/* Countable Illustrations in Middle */}
            <View style={cardStyles.nurseryCountingTray}>
              {countingItems.map((idx) => (
                <Text
                  key={idx}
                  style={{
                    fontSize: countEmojiSize,
                    lineHeight: Math.round(countEmojiSize * 1.12),
                    includeFontPadding: false,
                  }}
                >
                  {visual.emoji}
                </Text>
              ))}
            </View>

            {/* Number Word at Bottom */}
            <View style={cardStyles.nurseryCardBottomPanel}>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.62}
                style={[
                  cardStyles.nurseryWordText,
                  { fontSize: Math.max(8.5, Math.round(cardWidth * 0.135)) },
                ]}
              >
                {item.word}
              </Text>
            </View>
          </LinearGradient>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

// Memoize card with shallow prop equality to avoid re-rendering entire grid
const MemoizedInteractiveNumberCard = React.memo(
  InteractiveNumberCard,
  (prev, next) =>
    prev.item.number === next.item.number &&
    prev.isLearned === next.isLearned &&
    prev.isLastInRow === next.isLastInRow &&
    prev.layout.cardWidth === next.layout.cardWidth &&
    prev.layout.cardHeight === next.layout.cardHeight
);

// ========== NUMBER LEARNING POPUP (ULTRA-FAST IN-TREE OVERLAY) ==========
const NumberLearningPopup = React.memo(({
  visible,
  item,
  currentIndex,
  totalCount,
  soundEnabled,
  onToggleSound,
  onClose,
  onPrev,
  onNext,
  onSpeak,
  layout,
}) => {
  const modalScaleAnim = useRef(new Animated.Value(0.92)).current;
  const modalFadeAnim = useRef(new Animated.Value(0)).current;

  // Individual card content transition animation
  const contentFadeAnim = useRef(new Animated.Value(1)).current;
  const contentScaleAnim = useRef(new Animated.Value(1)).current;
  const contentSlideAnim = useRef(new Animated.Value(0)).current;

  const prevIndexRef = useRef(currentIndex);
  const { scale, isTablet } = layout;

  // Bouncy zoom-in pop animation
  useEffect(() => {
    if (visible) {
      modalScaleAnim.setValue(0.88);
      modalFadeAnim.setValue(0);
      prevIndexRef.current = currentIndex;
      contentFadeAnim.setValue(1);
      contentScaleAnim.setValue(1);
      contentSlideAnim.setValue(0);
      Animated.parallel([
        Animated.spring(modalScaleAnim, {
          toValue: 1,
          friction: 8,
          tension: 190,
          useNativeDriver: true,
        }),
        Animated.timing(modalFadeAnim, {
          toValue: 1,
          duration: 60,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, modalScaleAnim, modalFadeAnim, currentIndex, contentFadeAnim, contentScaleAnim, contentSlideAnim]);

  // Handle hardware back button when popup is open
  useEffect(() => {
    if (!visible) return;
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => backHandler.remove();
  }, [visible, onClose]);

  // Number change animation (Next or Back only)
  useEffect(() => {
    if (!visible || !item) return;
    if (prevIndexRef.current === currentIndex) return;

    const direction = currentIndex >= prevIndexRef.current ? 1 : -1;
    prevIndexRef.current = currentIndex;

    contentFadeAnim.setValue(0);
    contentScaleAnim.setValue(0.92);
    contentSlideAnim.setValue(direction * 20);

    Animated.parallel([
      Animated.timing(contentFadeAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.spring(contentScaleAnim, {
        toValue: 1,
        friction: 7,
        tension: 100,
        useNativeDriver: true,
      }),
      Animated.spring(contentSlideAnim, {
        toValue: 0,
        friction: 7,
        tension: 100,
        useNativeDriver: true,
      }),
    ]).start();
  }, [currentIndex, item, visible, contentFadeAnim, contentScaleAnim, contentSlideAnim]);

  if (!visible || !item) return null;

  const lightBgColor = LIGHT_BG_COLORS[item.color] || '#FFF5F5';
  const isFirst = currentIndex <= 0;
  const isLast = currentIndex >= totalCount - 1;

  return (
    <Modal
      transparent
      visible={visible}
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent={true}
    >
      <View
        style={{
          flex: 1,
          backgroundColor: 'rgba(15, 8, 28, 0.72)',
          justifyContent: 'center',
          alignItems: 'center',
          paddingHorizontal: scale(14),
          paddingVertical: scale(14),
        }}
      >
        <TouchableOpacity
          style={StyleSheet.absoluteFillObject}
          activeOpacity={1}
          onPress={onClose}
        />
        <Animated.View
          style={{
            width: '100%',
            maxWidth: isTablet ? 500 : 380,
            maxHeight: '92%',
            borderRadius: scale(28),
            overflow: 'hidden',
            transform: [{ scale: modalScaleAnim }],
            opacity: modalFadeAnim,
            elevation: 24,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 10 },
            shadowOpacity: 0.35,
            shadowRadius: 20,
          }}
        >
          <ScrollView
            bounces={false}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}
          >
            <LinearGradient
              colors={['#FFFFFF', '#FFFFFF', lightBgColor]}
              style={{
                paddingVertical: scale(16),
                paddingHorizontal: scale(16),
                borderRadius: scale(28),
                borderWidth: 2.5,
                borderColor: item.color + '55',
                alignItems: 'center',
              }}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
          {/* Top Bar: Sound Toggle (Left), Counter (Center), Close Button (Right) */}
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              width: '100%',
              marginBottom: scale(12),
            }}
          >
            {/* Sound ON/OFF Button */}
            <TouchableOpacity
              onPress={onToggleSound}
              style={{
                width: scale(38),
                height: scale(38),
                borderRadius: scale(19),
                justifyContent: 'center',
                alignItems: 'center',
                backgroundColor: soundEnabled ? '#E8F5E9' : '#FFEBEE',
                borderWidth: 1.5,
                borderColor: soundEnabled ? '#4CAF50' : '#FF5252',
              }}
              activeOpacity={0.75}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Icon
                name={soundEnabled ? 'volume-up' : 'volume-off'}
                size={scale(20)}
                color={soundEnabled ? '#2E7D32' : '#D32F2F'}
              />
            </TouchableOpacity>

            {/* Number Badge */}
            <View
              style={{
                backgroundColor: '#F1F5F9',
                paddingHorizontal: scale(14),
                paddingVertical: scale(5),
                borderRadius: scale(14),
                borderWidth: 1,
                borderColor: '#E2E8F0',
              }}
            >
              <Text
                style={{
                  color: '#475569',
                  fontSize: scale(12.5),
                  fontWeight: '800',
                }}
              >
                {item.number} / {totalCount}
              </Text>
            </View>

            {/* Close Button */}
            <TouchableOpacity
              onPress={onClose}
              style={{
                backgroundColor: '#F1F5F9',
                height: scale(38),
                width: scale(38),
                borderRadius: scale(19),
                alignItems: 'center',
                justifyContent: 'center',
                borderWidth: 1,
                borderColor: '#E2E8F0',
              }}
              activeOpacity={0.7}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Icon name="close" size={scale(22)} color="#475569" />
            </TouchableOpacity>
          </View>

          {/* Individual Number Content with Smooth Transition */}
          <Animated.View
            style={{
              alignItems: 'center',
              width: '100%',
              opacity: contentFadeAnim,
              transform: [
                { scale: contentScaleAnim },
                { translateX: contentSlideAnim },
              ],
            }}
          >
            {/* Prominent Number Candy Circle with Mascot Emoji */}
            <LinearGradient
              colors={item.gradient || [item.color, item.color]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{
                width: scale(120),
                height: scale(120),
                borderRadius: scale(60),
                alignItems: 'center',
                justifyContent: 'center',
                marginVertical: scale(6),
                borderWidth: 4,
                borderColor: '#FFFFFF',
                shadowColor: item.shadowColor || item.color,
                shadowOffset: { width: 0, height: 6 },
                shadowOpacity: 0.35,
                shadowRadius: 10,
                elevation: 8,
              }}
            >
              <Text style={{ fontSize: scale(22), marginBottom: -scale(4) }}>
                {item.emoji}
              </Text>
              <Text
                style={{
                  fontSize: item.number.length > 2 ? scale(40) : scale(50),
                  fontWeight: '900',
                  color: '#FFFFFF',
                  textShadowColor: 'rgba(0,0,0,0.3)',
                  textShadowOffset: { width: 1, height: 2 },
                  textShadowRadius: 4,
                  includeFontPadding: false,
                }}
              >
                {item.number}
              </Text>
            </LinearGradient>

            {/* Kid-Friendly Visual Counting Display */}
            {item.numVal <= 10 ? (
              <View
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: scale(16),
                  paddingVertical: scale(7),
                  paddingHorizontal: scale(12),
                  marginTop: scale(6),
                  marginBottom: scale(8),
                  alignItems: 'center',
                  borderWidth: 1.5,
                  borderColor: (item.color || '#4FACFE') + '40',
                  shadowColor: item.color || '#4FACFE',
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.15,
                  shadowRadius: 4,
                  elevation: 2,
                  width: '100%',
                }}
              >
                <Text
                  style={{
                    fontSize: scale(11.5),
                    fontWeight: '800',
                    color: '#64748B',
                    marginBottom: scale(4),
                    textAlign: 'center',
                  }}
                >
                  🌟 Let's Count: {item.number} {item.word}! 🌟
                </Text>
                <View
                  style={{
                    flexDirection: 'row',
                    flexWrap: 'wrap',
                    justifyContent: 'center',
                    gap: scale(6),
                  }}
                >
                  {Array.from({ length: item.numVal }).map((_, cIdx) => (
                    <Text key={cIdx} style={{ fontSize: scale(22) }}>
                      {item.emoji}
                    </Text>
                  ))}
                </View>
              </View>
            ) : (
              <View
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: scale(16),
                  paddingVertical: scale(6),
                  paddingHorizontal: scale(14),
                  marginTop: scale(4),
                  marginBottom: scale(6),
                  alignItems: 'center',
                  borderWidth: 1.5,
                  borderColor: (item.color || '#4FACFE') + '35',
                  width: '100%',
                }}
              >
                <Text
                  style={{
                    fontSize: scale(12.5),
                    fontWeight: '800',
                    color: item.textColor || '#1E293B',
                    textAlign: 'center',
                  }}
                >
                  {item.emoji} Number {item.number} • {item.word} {item.emoji}
                </Text>
              </View>
            )}

            {/* HERO WORD IN VERY LARGE LETTERS: "ONE", "TWO", etc. */}
            <View
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: scale(22),
                borderWidth: 2.5,
                borderColor: item.color || '#4FACFE',
                paddingVertical: scale(8),
                paddingHorizontal: scale(24),
                marginVertical: scale(8),
                alignItems: 'center',
                justifyContent: 'center',
                shadowColor: item.shadowColor || item.color || '#4FACFE',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.22,
                shadowRadius: 8,
                elevation: 4,
                width: '100%',
              }}
            >
              <Text
                style={{
                  fontSize: scale(46),
                  fontWeight: '900',
                  color: item.textColor || item.color || '#1E293B',
                  letterSpacing: 2,
                  textAlign: 'center',
                  includeFontPadding: false,
                }}
                numberOfLines={1}
                adjustsFontSizeToFit={true}
                minimumFontScale={0.65}
              >
                {(item.word || '').toUpperCase()}
              </Text>
            </View>

            {/* Main Meaning Banner: "One means Ek (एक)" */}
            <View
              style={{
                backgroundColor: item.color + '15',
                borderColor: item.color + '40',
                borderWidth: 1.5,
                borderRadius: scale(16),
                paddingVertical: scale(8),
                paddingHorizontal: scale(14),
                marginTop: scale(2),
                marginBottom: scale(10),
                alignItems: 'center',
                width: '100%',
              }}
            >
              <Text
                style={{
                  fontSize: scale(16),
                  fontWeight: '900',
                  color: item.textColor || item.color,
                  letterSpacing: 0.3,
                  textAlign: 'center',
                }}
              >
                ⭐ {item.word} means {item.hindiRoman} ({item.hindi}) ⭐
              </Text>
              <Text
                style={{
                  fontSize: scale(12),
                  fontWeight: '700',
                  color: '#64748B',
                  marginTop: scale(2),
                  textAlign: 'center',
                }}
              >
                {(item.word || '').toUpperCase()} का मतलब {item.hindi}
              </Text>
            </View>

            {/* Learning Cards: English & Hindi Meaning */}
            <View
              style={{
                flexDirection: 'row',
                width: '100%',
                gap: scale(10),
              }}
            >
              {/* English Pronunciation Box */}
              <View
                style={{
                  flex: 1,
                  backgroundColor: '#F8FAFC',
                  borderRadius: scale(16),
                  paddingVertical: scale(10),
                  paddingHorizontal: scale(8),
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderWidth: 1.5,
                  borderColor: '#E2E8F0',
                }}
              >
                <Text
                  style={{
                    fontSize: scale(10),
                    fontWeight: '800',
                    color: '#64748B',
                    textTransform: 'uppercase',
                    letterSpacing: 0.5,
                    marginBottom: scale(2),
                  }}
                >
                  English
                </Text>
                <Text
                  style={{
                    fontSize: scale(14),
                    fontWeight: '800',
                    color: '#1E293B',
                    textAlign: 'center',
                  }}
                  numberOfLines={1}
                >
                  {item.number} – {item.word}
                </Text>
              </View>

              {/* Hindi Meaning Box */}
              <View
                style={{
                  flex: 1,
                  backgroundColor: '#F8FAFC',
                  borderRadius: scale(16),
                  paddingVertical: scale(10),
                  paddingHorizontal: scale(8),
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderWidth: 1.5,
                  borderColor: '#E2E8F0',
                }}
              >
                <Text
                  style={{
                    fontSize: scale(10),
                    fontWeight: '800',
                    color: '#64748B',
                    textTransform: 'uppercase',
                    letterSpacing: 0.5,
                    marginBottom: scale(2),
                  }}
                >
                  हिंदी (Hindi)
                </Text>
                <Text
                  style={{
                    fontSize: scale(14),
                    fontWeight: '800',
                    color: item.hindiColor || '#D97706',
                    textAlign: 'center',
                  }}
                  numberOfLines={1}
                >
                  {item.number} – {item.hindi}
                </Text>
                <Text
                  style={{
                    fontSize: scale(10),
                    fontWeight: '700',
                    color: '#94A3B8',
                    marginTop: 1,
                  }}
                >
                  ({item.hindiRoman})
                </Text>
              </View>
            </View>

            {/* Hear Pronunciation Button */}
            <TouchableOpacity
              onPress={() => onSpeak(item)}
              activeOpacity={0.82}
              style={{
                borderRadius: scale(22),
                marginTop: scale(12),
                overflow: 'hidden',
                elevation: 4,
                shadowColor: item.shadowColor || item.color,
                shadowOffset: { width: 0, height: 3 },
                shadowOpacity: 0.3,
                shadowRadius: 5,
              }}
            >
              <LinearGradient
                colors={item.gradient || [item.color, item.color]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  paddingHorizontal: scale(18),
                  paddingVertical: scale(9),
                  borderRadius: scale(22),
                  borderWidth: 1.5,
                  borderColor: 'rgba(255,255,255,0.4)',
                }}
              >
                <Icon name="volume-up" size={scale(19)} color="#FFFFFF" />
                <Text
                  style={{
                    color: '#FFFFFF',
                    fontSize: scale(13),
                    fontWeight: '900',
                    marginLeft: scale(8),
                    textShadowColor: 'rgba(0,0,0,0.2)',
                    textShadowOffset: { width: 0, height: 1 },
                    textShadowRadius: 2,
                  }}
                >
                  Hear: "{item.word} means {item.hindiRoman}"
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>

          {/* Bottom Navigation: Back & Next Buttons */}
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginTop: scale(14),
              gap: scale(12),
            }}
          >
            {/* Back Button */}
            {!isFirst ? (
              <TouchableOpacity
                onPress={onPrev}
                activeOpacity={0.8}
                style={{
                  flex: 1,
                  borderRadius: scale(22),
                  overflow: 'hidden',
                  elevation: 4,
                }}
              >
                <LinearGradient
                  colors={['#45B7D1', '#2D9CDB']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    paddingVertical: scale(11),
                    paddingHorizontal: scale(14),
                    borderWidth: 1.5,
                    borderColor: '#38A0B8',
                    borderRadius: scale(22),
                  }}
                >
                  <Icon name="arrow-back" size={scale(19)} color="#FFFFFF" />
                  <Text
                    style={{
                      color: '#FFFFFF',
                      fontSize: scale(14.5),
                      fontWeight: '800',
                      marginLeft: scale(5),
                    }}
                  >
                    Back
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            ) : (
              <View
                style={{
                  flex: 1,
                  backgroundColor: '#E2E8F0',
                  borderRadius: scale(22),
                  paddingVertical: scale(11),
                  paddingHorizontal: scale(14),
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderWidth: 1,
                  borderColor: '#CBD5E1',
                  opacity: 0.45,
                }}
              >
                <Icon name="arrow-back" size={scale(19)} color="#94A3B8" />
                <Text
                  style={{
                    color: '#94A3B8',
                    fontSize: scale(14.5),
                    fontWeight: '800',
                    marginLeft: scale(5),
                  }}
                >
                  Back
                </Text>
              </View>
            )}

            {/* Next Button */}
            {!isLast ? (
              <TouchableOpacity
                onPress={onNext}
                activeOpacity={0.85}
                style={{
                  flex: 1,
                  borderRadius: scale(22),
                  overflow: 'hidden',
                  elevation: 5,
                }}
              >
                <LinearGradient
                  colors={['#4F46E5', '#312E81']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    paddingVertical: scale(11),
                    paddingHorizontal: scale(14),
                    borderWidth: 1.5,
                    borderColor: '#6366F1',
                    borderRadius: scale(22),
                  }}
                >
                  <Text
                    style={{
                      color: '#FFFFFF',
                      fontSize: scale(14.5),
                      fontWeight: '800',
                      marginRight: scale(5),
                    }}
                  >
                    Next
                  </Text>
                  <Icon name="arrow-forward" size={scale(19)} color="#FFFFFF" />
                </LinearGradient>
              </TouchableOpacity>
            ) : (
              <View
                style={{
                  flex: 1,
                  backgroundColor: '#E2E8F0',
                  borderRadius: scale(22),
                  paddingVertical: scale(11),
                  paddingHorizontal: scale(14),
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderWidth: 1,
                  borderColor: '#CBD5E1',
                  opacity: 0.45,
                }}
              >
                <Text
                  style={{
                    color: '#94A3B8',
                    fontSize: scale(14.5),
                    fontWeight: '800',
                    marginRight: scale(5),
                  }}
                >
                  Next
                </Text>
                <Icon name="arrow-forward" size={scale(19)} color="#94A3B8" />
              </View>
            )}
          </View>
            </LinearGradient>
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
});

// ========== LKG INTERACTIVE NUMBER ACTIVITY MODAL (BEFORE/AFTER, MISSING, MATCH) ==========
const LkgNumberActivityModal = React.memo(({ visible, onClose }) => {
  const [mode, setMode] = useState('beforeAfter'); // 'beforeAfter' | 'missing' | 'match'
  const [qIdx, setQIdx] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [score, setScore] = useState(0);

  useEffect(() => {
    if (visible) {
      setMode('beforeAfter');
      setQIdx(0);
      setFeedback(null);
      setScore(0);
    }
  }, [visible]);

  const question = useMemo(() => {
    if (mode === 'beforeAfter') {
      const base = ((qIdx * 6) % 94) + 3;
      const askAfter = qIdx % 2 === 0;
      const ans = askAfter ? base + 1 : base - 1;
      const opts = [ans, ans + 2, Math.max(1, ans - 2), Math.min(100, ans + 4)];
      return {
        prompt: askAfter ? `What comes AFTER ${base}?` : `What comes BEFORE ${base}?`,
        display: askAfter ? `${base}  👉  ?` : `?  👈  ${base}`,
        answer: String(ans),
        options: Array.from(new Set(opts)).sort((a, b) => a - b).map(String),
      };
    }
    if (mode === 'missing') {
      const start = ((qIdx * 7) % 92) + 2;
      const missing = start + 1;
      const opts = [missing, missing - 1, missing + 2, missing + 3];
      return {
        prompt: 'Find the Missing Number in the sequence:',
        display: `${start} ,  ___  ,  ${start + 2} ,  ${start + 3}`,
        answer: String(missing),
        options: Array.from(new Set(opts)).sort((a, b) => (a % 5) - (b % 5)).map(String),
      };
    }
    // match word to number
    const num = ((qIdx * 8) % 95) + 1;
    const word = NUMBER_WORDS[num] || String(num);
    const opts = [num, Math.min(100, num + 3), Math.max(1, num - 2), Math.min(100, num + 7)];
    return {
      prompt: `Match the number word "${word}"!`,
      display: `🔤 ${word}`,
      answer: String(num),
      options: Array.from(new Set(opts)).sort((a, b) => a - b).map(String),
    };
  }, [mode, qIdx]);

  const handleAnswer = useCallback((opt) => {
    if (opt === question.answer) {
      setFeedback('correct');
      setScore(s => s + 10);
      try {
        Vibration.vibrate(12);
        SoundHelper.stop();
        SoundHelper.speak('Great job! Correct!');
      } catch (_) {}
      setTimeout(() => {
        setFeedback(null);
        setQIdx(i => i + 1);
      }, 850);
    } else {
      setFeedback('wrong');
      try {
        Vibration.vibrate(25);
        SoundHelper.stop();
        SoundHelper.speak('Try again!');
      } catch (_) {}
      setTimeout(() => setFeedback(null), 650);
    }
  }, [question.answer]);

  if (!visible) return null;

  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
      <View style={styles.lkgActOverlay}>
        <TouchableOpacity style={StyleSheet.absoluteFillObject} activeOpacity={1} onPress={onClose} />
        <View style={styles.lkgActCard}>
          <LinearGradient colors={['#F0F9FF', '#FFFFFF']} style={styles.lkgActInner}>
            <View style={styles.lkgActHeader}>
              <Text style={styles.lkgActTitle}>🧩 LKG Numbers Challenge</Text>
              <TouchableOpacity onPress={onClose} style={styles.lkgActCloseBtn} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                <Icon name="close" size={20} color="#475569" />
              </TouchableOpacity>
            </View>

            <View style={styles.lkgActModeRow}>
              {[
                { id: 'beforeAfter', label: 'Before/After' },
                { id: 'missing', label: 'Missing' },
                { id: 'match', label: 'Match' },
              ].map(t => (
                <TouchableOpacity
                  key={t.id}
                  style={[styles.lkgActModeBtn, mode === t.id && styles.lkgActModeBtnActive]}
                  onPress={() => { setMode(t.id); setFeedback(null); }}
                >
                  <Text style={[styles.lkgActModeText, mode === t.id && styles.lkgActModeTextActive]}>
                    {t.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.lkgActPromptBox}>
              <Text style={styles.lkgActScoreBadge}>{`⭐ Score: ${score}`}</Text>
              <Text style={styles.lkgActPromptText}>{question.prompt}</Text>
              <Text style={styles.lkgActDisplayText}>{question.display}</Text>
            </View>

            <View style={styles.lkgActOptionsGrid}>
              {question.options.map(opt => (
                <TouchableOpacity
                  key={opt}
                  style={[
                    styles.lkgActOptionCard,
                    feedback === 'correct' && opt === question.answer && styles.lkgActOptionCorrect,
                  ]}
                  onPress={() => handleAnswer(opt)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.lkgActOptionText}>{opt}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {feedback && (
              <Text style={[styles.lkgActFeedbackText, { color: feedback === 'correct' ? '#059669' : '#DC2626' }]}>
                {feedback === 'correct' ? '🎉 Awesome! Correct!' : 'Oops! Try again 💪'}
              </Text>
            )}
          </LinearGradient>
        </View>
      </View>
    </Modal>
  );
});

// ========== MAIN LKG NUMBERS SCREEN ==========
const LkgNumbersScreen = ({ navigation }) => {
  const { statusBarHeight, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const { width: windowWidth } = useWindowDimensions();
  const screenWidth = windowWidth && windowWidth > 0 ? windowWidth : Dimensions.get('window').width;
  const layout = useMemo(() => getLayout(screenWidth), [screenWidth]);

  const [learnedNumbers, setLearnedNumbers] = useState([]);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [selectedRangeIdx, setSelectedRangeIdx] = useState(0);
  const [activityVisible, setActivityVisible] = useState(false);

  // Popup state
  const [popupVisible, setPopupVisible] = useState(false);
  const [currentPopupIndex, setCurrentPopupIndex] = useState(0);

  const learnedSetRef = useRef(new Set());
  const soundEnabledRef = useRef(true);

  // Sync ref
  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  // Stop speech when unmounting or losing focus
  useFocusEffect(
    useCallback(() => {
      return () => {
        SoundHelper.stop();
      };
    }, [])
  );

  // Cleanup sound on unmount
  useEffect(() => {
    return () => {
      SoundHelper.stop();
    };
  }, []);

  const lastSpokenTimeRef = useRef(0);

  // Speak number with check on soundEnabled
  const speakNumber = useCallback((item) => {
    if (!item) return;
    const now = Date.now();
    if (now - lastSpokenTimeRef.current < 250) return;
    lastSpokenTimeRef.current = now;

    if (soundEnabledRef.current) {
      SoundHelper.speakNumber(item, 'en');
    }
  }, []);

  // Toggle sound ON/OFF
  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const nextVal = !prev;
      soundEnabledRef.current = nextVal;
      if (!nextVal) {
        SoundHelper.stop();
      } else {
        const currentItem = NUMBERS[currentPopupIndex];
        if (currentItem) {
          SoundHelper.speakNumber(currentItem, 'en');
        }
      }
      return nextVal;
    });
  }, [currentPopupIndex]);

  // Mark number as read
  const markAsLearned = useCallback((numStr) => {
    if (!learnedSetRef.current.has(numStr)) {
      learnedSetRef.current.add(numStr);
      setLearnedNumbers(Array.from(learnedSetRef.current));
    }
    if (numStr !== undefined && numStr !== null) {
      classProgressService
        .completeTopic('lkg', 'numbers', String(numStr))
        .catch(() => {});
    }
  }, []);

  // Single tap on number card: Instant popup open!
  const lastCardTapRef = useRef(0);

  // Single tap on number card: Instant popup open!
  const handleNumberPress = useCallback(
    (item, index) => {
      const now = Date.now();
      if (now - lastCardTapRef.current < 80) return;
      lastCardTapRef.current = now;

      SoundHelper.stop();
      setCurrentPopupIndex(index);
      setPopupVisible(true);

      // Defer markAsLearned so popup opens with ZERO frame drops
      setTimeout(() => {
        markAsLearned(item.number);
      }, 200);

      // Speak with slight deferral so popup animation is ultra smooth
      setTimeout(() => {
        if (soundEnabledRef.current) {
          speakNumber(item);
        }
      }, 60);
    },
    [markAsLearned, speakNumber]
  );

  // Next button in popup
  const handlePopupNext = useCallback(() => {
    if (currentPopupIndex < NUMBERS.length - 1) {
      SoundHelper.stop();
      const nextIndex = currentPopupIndex + 1;
      const nextItem = NUMBERS[nextIndex];
      setCurrentPopupIndex(nextIndex);
      markAsLearned(nextItem.number);

      if (soundEnabledRef.current) {
        speakNumber(nextItem);
      }
    }
  }, [currentPopupIndex, markAsLearned, speakNumber]);

  // Back button in popup
  const handlePopupPrev = useCallback(() => {
    if (currentPopupIndex > 0) {
      SoundHelper.stop();
      const prevIndex = currentPopupIndex - 1;
      const prevItem = NUMBERS[prevIndex];
      setCurrentPopupIndex(prevIndex);
      markAsLearned(prevItem.number);

      if (soundEnabledRef.current) {
        speakNumber(prevItem);
      }
    }
  }, [currentPopupIndex, markAsLearned, speakNumber]);

  // Close popup
  const handlePopupClose = useCallback(() => {
    SoundHelper.stop();
    setPopupVisible(false);
  }, []);

  const progressPercent = `${Math.min(100, Math.round((learnedNumbers.length / NUMBERS.length) * 100))}%`;

  const learnedSet = useMemo(
    () => new Set(learnedNumbers),
    [learnedNumbers]
  );

  const { scale } = layout;
  const currentPopupItem = NUMBERS[currentPopupIndex] || NUMBERS[0];

  const getItemLayout = useCallback(
    (data, index) => {
      const row = Math.floor(index / layout.columns);
      const rowHeight = layout.cardHeight + layout.gap;
      return {
        length: rowHeight,
        offset: row * rowHeight,
        index,
      };
    },
    [layout.cardHeight, layout.gap, layout.columns]
  );

  const activeRange = LKG_NUMBER_RANGES[selectedRangeIdx] || LKG_NUMBER_RANGES[0];
  const rangedNumbers = useMemo(
    () => NUMBERS.slice(activeRange.start - 1, activeRange.end),
    [activeRange],
  );
  const listRef = useRef(null);

  const renderNumberItem = useCallback(
    ({ item, index }) => {
      const isLastInRow = (index + 1) % layout.columns === 0;
      return (
        <MemoizedInteractiveNumberCard
          item={item}
          index={index}
          onPress={handleNumberPress}
          isLearned={learnedSet.has(item.number)}
          layout={layout}
          isLastInRow={isLastInRow}
        />
      );
    },
    [layout, handleNumberPress, learnedSet]
  );

  const keyExtractorNumber = useCallback((item) => item.number, []);
  const starsCount = learnedNumbers.length * 10;

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={true} />

      <LinearGradient
        colors={['#ECE4FF', '#F3EEFF', '#EDE6FF']}
        style={styles.background}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
      >
        <View style={styles.ambientCloudTopRight} pointerEvents="none" />
        <View style={styles.ambientCloudTopLeft} pointerEvents="none" />

        {/* Nursery Colors Master Reference Header */}
        <LinearGradient
          colors={['#A46EFF', '#8243F5', '#6D28D9']}
          style={[styles.colorsHeader, {
              minHeight: headerMinHeight,
              paddingHorizontal: scale(14),
              paddingTop: headerPaddingTop,
              paddingBottom: headerPaddingBottom,
            },
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          {/* Top navigation & action bar */}
          <View style={styles.colorsHeaderTopBar}>
            <TouchableOpacity
              onPress={() => {
                SoundHelper.stop();
                if (navigation.canGoBack && navigation.canGoBack()) {
                  navigation.goBack();
                } else {
                  navigation.navigate('Main');
                }
              }}
              style={[
                styles.colorsBackButton,
                {
                  width: Math.round(40 * scale),
                  height: Math.round(40 * scale),
                  borderRadius: Math.round(20 * scale),
                },
              ]}
              activeOpacity={0.8}
              accessibilityLabel="Go back"
            >
              <Icon name="arrow-back" size={Math.round(24 * scale)} color="#6D28D9" />
            </TouchableOpacity>

            <View style={styles.colorsHeaderRightActions}>
              <TouchableOpacity
                onPress={handleToggleSound}
                style={[
                  styles.colorsSoundPill,
                  !soundEnabled && styles.colorsSoundPillOff,
                ]}
                activeOpacity={0.8}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                accessibilityLabel={soundEnabled ? 'Mute sound' : 'Unmute sound'}
              >
                <Icon
                  name={soundEnabled ? 'volume-up' : 'volume-off'}
                  size={Math.round(16 * scale)}
                  color={soundEnabled ? '#FFFFFF' : '#FECACA'}
                />
                <Text
                  style={[
                    styles.colorsSoundPillText,
                    !soundEnabled && styles.colorsSoundPillTextOff,
                    { fontSize: Math.round(11 * scale) },
                  ]}
                >
                  {soundEnabled ? 'Sound' : 'Muted'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Title & subtitle full width */}
          <View style={styles.colorsHeaderTitleSection}>
            <View style={styles.colorsHeaderTitleRow}>
              <Text
                style={[styles.colorsTitle, { fontSize: Math.round(19.5 * scale) }]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.75}
              >
                🔢 LKG Numbers
              </Text>
              <View style={styles.colorsHeaderLevelPill}>
                <Text style={styles.colorsHeaderLevelPillText}>LKG</Text>
              </View>
            </View>
            <Text
              style={[styles.colorsSubtitle, { fontSize: Math.round(12.5 * scale) }]}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              Count, Sequence & Learn 1 to 100! 🎈
            </Text>
          </View>

          {/* Header Stats Strip */}
          <View style={styles.colorsHeaderStatsRow}>
            <View style={styles.colorsHeaderStatItem}>
              <Text style={styles.colorsHeaderStatIcon}>⭐</Text>
              <Text style={styles.colorsHeaderStatText}>{`${starsCount} Stars`}</Text>
            </View>
            <View style={styles.colorsHeaderStatDivider} />
            <View style={styles.colorsHeaderStatItem}>
              <Text style={styles.colorsHeaderStatIcon}>📚</Text>
              <Text style={styles.colorsHeaderStatText}>
                {`${learnedNumbers.length}/${NUMBERS.length} Learned`}
              </Text>
            </View>
            <View style={styles.colorsHeaderStatDivider} />
            <View style={styles.colorsHeaderStatItem}>
              <Text style={styles.colorsHeaderStatIcon}>🎯</Text>
              <Text style={styles.colorsHeaderStatText}>{progressPercent}</Text>
            </View>
          </View>

          {/* Header Progress Bar */}
          <View style={styles.colorsHeaderProgressWrap}>
            <View style={styles.colorsHeaderProgressTrack}>
              <View
                style={[
                  styles.colorsHeaderProgressFill,
                  { width: progressPercent },
                ]}
              />
            </View>
          </View>
        </LinearGradient>

        {/* Activity Launcher */}
        <View style={{ paddingHorizontal: scale(12), paddingTop: scale(8) }}>
          {/* LKG Interactive Activity Button */}
          <TouchableOpacity
            style={styles.lkgActivityBtn}
            onPress={() => setActivityVisible(true)}
            activeOpacity={0.85}
          >
            <LinearGradient
              colors={['#10B981', '#059669']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.lkgActivityGrad}
            >
              <Text style={styles.lkgActivityText} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
                🧩 Play Before/After, Missing & Match Activities ✨
              </Text>
              <Icon name="play-circle-filled" size={20} color="#FFFFFF" />
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* 1 to 100 Numbers Grid - Ultra-Fast Instant Launch & High-Performance Grid */}
        <FlatList
          ref={listRef}
          key={`num-grid-${layout.columns}`}
          data={NUMBERS}
          keyExtractor={keyExtractorNumber}
          renderItem={renderNumberItem}
          getItemLayout={getItemLayout}
          numColumns={layout.columns}
          extraData={learnedNumbers.length}
          delaysContentTouches={false}
          canCancelContentTouches={false}
          contentContainerStyle={{
            paddingHorizontal: layout.horizontalPadding,
            paddingTop: scale(4),
            paddingBottom: Math.max(scale(60), 80),
          }}
          showsVerticalScrollIndicator={false}
          style={styles.scrollView}
          keyboardShouldPersistTaps="handled"
          initialNumToRender={30}
          maxToRenderPerBatch={20}
          windowSize={9}
          removeClippedSubviews={false}
          updateCellsBatchingPeriod={16}
          decelerationRate={Platform.OS === 'ios' ? 'normal' : 0.985}
          overScrollMode="never"
          ListFooterComponent={
            <View style={[styles.numbersFooterBannerWrap, { marginTop: layout.gap + 8 }]}>
              <LinearGradient
                colors={['#E0E7FF', '#F3E8FF', '#FCE7F3']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0.5 }}
                style={styles.numbersFooterBanner}
              >
                <Image
                  source={MONKEY_MASCOT}
                  style={styles.numbersFooterMascot}
                  resizeMode="contain"
                />
                <Text style={styles.numbersFooterStarLeft}>⭐</Text>
                <View style={styles.numbersFooterTextCol}>
                  <Text style={styles.numbersFooterTitle} numberOfLines={1} adjustsFontSizeToFit>
                    <Text style={{ color: '#4F46E5' }}>Learn </Text>
                    <Text style={{ color: '#EF4444' }}>N</Text>
                    <Text style={{ color: '#F97316' }}>u</Text>
                    <Text style={{ color: '#EAB308' }}>m</Text>
                    <Text style={{ color: '#22C55E' }}>b</Text>
                    <Text style={{ color: '#3B82F6' }}>e</Text>
                    <Text style={{ color: '#8B5CF6' }}>r</Text>
                    <Text style={{ color: '#EC4899' }}>s</Text>
                  </Text>
                  <Text style={styles.numbersFooterSubtitle}>1 to 100</Text>
                </View>
                <View style={styles.numbersFooterBlocksCol}>
                  <Text style={styles.numbersFooterBlocksEmoji}>1️⃣2️⃣</Text>
                  <Text style={styles.numbersFooterBlocksEmoji}>3️⃣⭐</Text>
                </View>
              </LinearGradient>
            </View>
          }
        />

        {/* Number Learning Popup - Ultra-Fast Native In-Tree Overlay */}
        {popupVisible && (
          <NumberLearningPopup
            visible={popupVisible}
            item={currentPopupItem}
            currentIndex={currentPopupIndex}
            totalCount={NUMBERS.length}
            soundEnabled={soundEnabled}
            onToggleSound={handleToggleSound}
            onClose={handlePopupClose}
            onPrev={handlePopupPrev}
            onNext={handlePopupNext}
            onSpeak={speakNumber}
            layout={layout}
          />
        )}

        {/* LKG Interactive Number Activity Modal */}
        <LkgNumberActivityModal
          visible={activityVisible}
          onClose={() => setActivityVisible(false)}
        />
      </LinearGradient>
    </SafeAreaView>
  );
};

// ========== STATIC STYLES ==========
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ECE4FF' },
  background: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 6,
    borderBottomWidth: 3,
    borderBottomColor: '#3DBDB5',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  headerText: { flex: 1 },
  backButton: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  title: {
    color: '#FFFFFF',
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  subtitle: {
    color: 'rgba(255,255,255,0.9)',
    marginTop: 2,
  },
  soundPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  readingBanner: {
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  readingBannerTitle: {
    color: '#FFFFFF',
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  readingBannerSubtitle: {
    color: 'rgba(255,255,255,0.92)',
    marginTop: 2,
    fontWeight: '500',
  },
  progressWrapper: {
    backgroundColor: 'rgba(128, 203, 196, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(128, 203, 196, 0.2)',
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressBar: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.15)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#00E676',
  },
  progressText: {
    color: '#4ECDC4',
    fontWeight: '700',
    textAlign: 'right',
  },
  scrollView: { flex: 1 },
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
  lkgTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  lkgTopLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  lkgTopRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  lkgCircleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.14,
    shadowRadius: 6,
    elevation: 4,
  },
  lkgBrandLogo: {
    width: 64,
    height: 42,
  },
  lkgSoundPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 18,
    gap: 5,
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 5,
    elevation: 3,
  },
  lkgSoundPillMuted: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  lkgSoundPillText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#059669',
  },
  lkgHeroBanner: {
    borderRadius: 20,
    paddingHorizontal: 13,
    paddingVertical: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.32)',
    elevation: 7,
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.22,
    shadowRadius: 10,
  },
  lkgBannerIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  lkgBannerTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  lkgLevelPill: {
    backgroundColor: '#FEF08A',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  lkgLevelPillText: {
    color: '#854D0E',
    fontSize: 10,
    fontWeight: '900',
  },
  lkgBannerSubtitle: {
    fontSize: 11.5,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.94)',
    marginTop: 1,
  },
  lkgBannerProgressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 8,
  },
  lkgBannerTrack: {
    flex: 1,
    height: 7,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.28)',
    overflow: 'hidden',
  },
  lkgBannerFill: {
    height: '100%',
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
  },
  lkgBannerCountPill: {
    backgroundColor: 'rgba(255,255,255,0.24)',
    paddingHorizontal: 10,
    paddingVertical: 2.5,
    borderRadius: 12,
  },
  lkgBannerCountText: {
    color: '#FFFFFF',
    fontSize: 10.5,
    fontWeight: '800',
  },
  lkgOneLineStatsBar: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 7,
    paddingHorizontal: 12,
    marginBottom: 7,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  lkgOneLineStatsText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#059669',
    textAlign: 'center',
  },
  lkgRangeTabsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 5,
    marginBottom: 7,
  },
  lkgRangeTabPill: {
    width: '18.6%',
    minHeight: 31,
    backgroundColor: '#FFFFFF',
    borderRadius: 13,
    paddingVertical: 5,
    paddingHorizontal: 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    elevation: 2,
  },
  lkgRangeTabPillActive: {
    backgroundColor: '#10B981',
    borderColor: '#10B981',
  },
  lkgRangeTabText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#475569',
    includeFontPadding: false,
    textAlign: 'center',
  },
  lkgRangeTabTextActive: {
    color: '#FFFFFF',
  },
  lkgActivityBtn: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 4,
    elevation: 4,
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.16,
    shadowRadius: 6,
  },
  lkgActivityGrad: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    paddingHorizontal: 14,
    gap: 8,
  },
  lkgActivityText: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '800',
  },
  lkgActOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 18,
  },
  lkgActCard: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 24,
    overflow: 'hidden',
    elevation: 16,
    backgroundColor: '#FFFFFF',
  },
  lkgActInner: {
    padding: 18,
  },
  lkgActHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  lkgActTitle: {
    fontSize: 16.5,
    fontWeight: '900',
    color: '#0C4A6E',
    flex: 1,
  },
  lkgActCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lkgActModeBtn: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
  },
  lkgActModeBtnActive: {
    backgroundColor: '#0EA5E9',
  },
  lkgActModeText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#475569',
  },
  lkgActModeTextActive: {
    color: '#FFFFFF',
  },
  lkgActPromptBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#BAE6FD',
    marginBottom: 14,
  },
  lkgActScoreBadge: {
    alignSelf: 'flex-end',
    backgroundColor: '#FEF3C7',
    color: '#92400E',
    fontSize: 11.5,
    fontWeight: '800',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
    overflow: 'hidden',
  },
  lkgActPromptText: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#0C4A6E',
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 8,
  },
  lkgActDisplayText: {
    fontSize: 22,
    fontWeight: '900',
    color: '#0284C7',
    textAlign: 'center',
  },
  lkgActOptionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  lkgActOptionCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#BAE6FD',
    elevation: 2,
  },
  lkgActOptionCorrect: {
    backgroundColor: '#ECFDF5',
    borderColor: '#10B981',
  },
  lkgActOptionText: {
    fontSize: 18,
    fontWeight: '900',
    color: '#0C4A6E',
  },
  lkgActFeedbackText: {
    marginTop: 12,
    fontSize: 13.5,
    fontWeight: '800',
    textAlign: 'center',
  },
  colorsHeader: {
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    borderBottomWidth: 1.5,
    borderBottomColor: 'rgba(255, 255, 255, 0.25)',
    elevation: 6,
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  colorsHeaderTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  colorsBackButton: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#DDD6FE',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  colorsHeaderRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  colorsSoundPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    gap: 4,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.42)',
  },
  colorsSoundPillOff: {
    backgroundColor: 'rgba(0, 0, 0, 0.28)',
    borderColor: 'rgba(254, 202, 202, 0.45)',
  },
  colorsSoundPillText: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  colorsSoundPillTextOff: {
    color: '#FECACA',
  },
  colorsHeaderTitleSection: {
    marginTop: 8,
    marginBottom: 2,
    width: '100%',
  },
  colorsHeaderTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  colorsTitle: {
    color: '#FFFFFF',
    fontWeight: '900',
    letterSpacing: 0.2,
    flexShrink: 1,
  },
  colorsHeaderLevelPill: {
    backgroundColor: '#FEF08A',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.45)',
  },
  colorsHeaderLevelPillText: {
    color: '#854D0E',
    fontSize: 10.5,
    fontWeight: '900',
  },
  colorsSubtitle: {
    color: 'rgba(255, 255, 255, 0.92)',
    marginTop: 2,
    fontWeight: '600',
  },
  colorsHeaderStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: '#F5F3FF',
    borderRadius: 16,
    paddingVertical: 7,
    paddingHorizontal: 10,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#DDD6FE',
  },
  colorsHeaderStatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  colorsHeaderStatIcon: {
    fontSize: 13,
  },
  colorsHeaderStatText: {
    color: '#5B21B6',
    fontSize: 11,
    fontWeight: '800',
  },
  colorsHeaderStatDivider: {
    width: 1,
    height: 14,
    backgroundColor: '#DDD6FE',
  },
  colorsHeaderProgressWrap: {
    marginTop: 8,
    width: '100%',
  },
  colorsHeaderProgressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.28)',
    overflow: 'hidden',
  },
  colorsHeaderProgressFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: '#FEF08A',
  },
  numbersFooterBannerWrap: {
    width: '100%',
    borderRadius: 22,
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 10,
    elevation: 4,
  },
  numbersFooterBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: '#DDD6FE',
    paddingHorizontal: 14,
    paddingVertical: 10,
    minHeight: 74,
    overflow: 'hidden',
  },
  numbersFooterMascot: {
    width: 64,
    height: 64,
    marginRight: 4,
  },
  numbersFooterStarLeft: {
    fontSize: 18,
    marginRight: 6,
  },
  numbersFooterTextCol: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numbersFooterTitle: {
    fontSize: 20,
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  numbersFooterSubtitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#6D28D9',
    textAlign: 'center',
    marginTop: -1,
  },
  numbersFooterBlocksCol: {
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 6,
  },
  numbersFooterBlocksEmoji: {
    fontSize: 16,
    lineHeight: 20,
  },
});

export default LkgNumbersScreen;