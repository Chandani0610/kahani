// src/screens/lkg/games/LkgGamesScreen.jsx
import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Animated,
  Vibration,
  StatusBar,
  Modal,
  useWindowDimensions,
  BackHandler,
  PanResponder,
  Easing,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import SoundHelper from '../../../utils/SoundHelper';
import { safeStorage } from '../../../utils/storage';
import { useScreenInsets } from '../../../hooks/useScreenInsets';
import { AnimatedPressable } from '../../../components/AnimatedUI';
import ModernNurseryHeader from '../../../components/ModernNurseryHeader';
import MascotFooterBanner from '../../../components/MascotFooterBanner';
import { SHAPES_COLOR_LEVELS } from './shapesColorLevelsData';
import { COUNTING_LEVELS } from './countingLevelsData';
import { MEMORY_LEVELS } from './memoryLevelsData';
import { PICTURE_MATCH_LEVELS } from './pictureMatchLevelsData';

const SOUND_STORAGE_KEY = '@lkg_games_sound_enabled';
const SHAPES_PROGRESS_STORAGE_KEY = '@kahaniland_lkg_shapes_progress';
const COUNTING_PROGRESS_STORAGE_KEY = '@kahaniland_lkg_counting_progress';
const MEMORY_PROGRESS_STORAGE_KEY = '@kahaniland_lkg_memory_progress';
const MATCH_PROGRESS_STORAGE_KEY = '@kahaniland_lkg_match_progress';

// ============================================================
// CONSTANTS & GAME DEFINITIONS
// ============================================================

const GAME_LIST = [
  {
    id: 'puzzle',
    name: 'Animal Puzzle',
    hindi: 'तस्वीर पहेली',
    icon: 'grid-on',
    iconType: 'MaterialIcons',
    badge: 'Brain Fun 💡',
    mascotEmoji: '🦁',
    color: '#6366F1',
    description: 'Slide animals into correct order',
    gradient: ['#6366F1', '#4F46E5'],
  },
  {
    id: 'memory',
    name: 'Memory Match',
    hindi: 'याददाश्त खेल',
    icon: 'paw',
    iconType: 'Ionicons',
    badge: '20 Levels 🧠',
    mascotEmoji: '🐱',
    color: '#8B5CF6',
    description: '20 progressive memory match levels with cute pairs',
    gradient: ['#8B5CF6', '#7C3AED'],
  },
  {
    id: 'match',
    name: 'Picture Match',
    hindi: 'जोड़ी मिलाओ',
    icon: 'extension',
    iconType: 'MaterialIcons',
    badge: '50 Levels 📚',
    mascotEmoji: '🐶',
    color: '#10B981',
    description: '50 progressive levels matching pictures with words',
    gradient: ['#10B981', '#059669'],
  },
  {
    id: 'counting',
    name: 'Counting Fun',
    hindi: 'गिनती सीखो',
    icon: 'calculate',
    iconType: 'MaterialIcons',
    badge: 'Numbers 🔢',
    mascotEmoji: '🔢',
    color: '#F59E0B',
    description: 'Tap and count cute objects',
    gradient: ['#F59E0B', '#D97706'],
  },
  {
    id: 'balloon',
    name: 'BALLOON POP',
    hindi: 'ग़ुब्बारे फोड़ो',
    icon: 'balloon',
    iconType: 'Ionicons',
    badge: 'Super Fun! 🎈',
    mascotEmoji: '🎈',
    color: '#EC4899',
    description: 'Match & pop connected balloons',
    gradient: ['#EC4899', '#DB2777'],
  },
  {
    id: 'shapes',
    name: 'Shape & Colors',
    hindi: 'आकार और रंग',
    icon: 'color-palette',
    iconType: 'Ionicons',
    badge: 'Creative 🎨',
    mascotEmoji: '🎨',
    color: '#06B6D4',
    description: 'Discover shapes and bright colors',
    gradient: ['#06B6D4', '#0891B2'],
  },
];

// Animals for Memory Game (6 pairs = 12 cards)
const MEMORY_ANIMALS = [
  { name: 'Cat', emoji: '🐱', color: '#FF7675' },
  { name: 'Dog', emoji: '🐶', color: '#FDCB6E' },
  { name: 'Lion', emoji: '🦁', color: '#E17055' },
  { name: 'Panda', emoji: '🐼', color: '#00CEC9' },
  { name: 'Bunny', emoji: '🐰', color: '#FD79A8' },
  { name: 'Monkey', emoji: '🐵', color: '#6C5CE7' },
];

// Pairs for Picture Match Game
const PICTURE_MATCH_POOL = [
  { id: 1, left: '🐱', right: 'Cat', hindi: 'बिल्ली', color: '#FF7675' },
  { id: 2, left: '🐶', right: 'Dog', hindi: 'कुत्ता', color: '#FDCB6E' },
  { id: 3, left: '🐮', right: 'Cow', hindi: 'गाय', color: '#55EFC4' },
  { id: 4, left: '🦁', right: 'Lion', hindi: 'शेर', color: '#FF9F43' },
  { id: 5, left: '🐘', right: 'Elephant', hindi: 'हाथी', color: '#74B9FF' },
  { id: 6, left: '🐵', right: 'Monkey', hindi: 'बंदर', color: '#A29BFE' },
  { id: 7, left: '🐰', right: 'Rabbit', hindi: 'खरगोश', color: '#FD79A8' },
  { id: 8, left: '🍎', right: 'Apple', hindi: 'सेब', color: '#FF6B6B' },
  { id: 9, left: '🦆', right: 'Duck', hindi: 'बत्तख', color: '#F9CA24' },
  { id: 10, left: '🚗', right: 'Car', hindi: 'गाड़ी', color: '#00D2D3' },
  { id: 11, left: '🍌', right: 'Banana', hindi: 'केला', color: '#FBC531' },
  { id: 12, left: '⭐', right: 'Star', hindi: 'तारा', color: '#E1B12C' },
  { id: 13, left: '🐟', right: 'Fish', hindi: 'मछली', color: '#487EB0' },
  { id: 14, left: '🐸', right: 'Frog', hindi: 'मेंढक', color: '#4CD137' },
  { id: 15, left: '🦜', right: 'Parrot', hindi: 'तोता', color: '#44BD32' },
  { id: 16, left: '☀️', right: 'Sun', hindi: 'सूरज', color: '#E58E26' },
];

// ============================================================
// 20 DIVERSE & CUTE 2x3 SLIDING PUZZLES (Kid-Friendly Learning Sets)
// ============================================================
const ALL_PUZZLES = [
  {
    id: 'p1_jungle',
    badge: 'PUZZLE 1/20',
    title: 'Jungle Safari',
    items: [
      { id: 'p1_lion', num: 1, name: 'Lion', hindi: 'शेर', emoji: '🦁', targetIndex: 0, color: '#FF6B6B', bg: '#FFFBEB', border: '#FCD34D', borderBottom: '#F59E0B', badge: '#F59E0B', circleBg: '#FEF3C7', textColor: '#92400E' },
      { id: 'p1_tiger', num: 2, name: 'Tiger', hindi: 'बाघ', emoji: '🐯', targetIndex: 1, color: '#FFA502', bg: '#FFF7ED', border: '#FDBA74', borderBottom: '#EA580C', badge: '#F97316', circleBg: '#FFEDD5', textColor: '#9A3412' },
      { id: 'p1_panda', num: 3, name: 'Panda', hindi: 'पांडा', emoji: '🐼', targetIndex: 2, color: '#2ED573', bg: '#F0FDF4', border: '#86EFAC', borderBottom: '#16A34A', badge: '#10B981', circleBg: '#DCFCE7', textColor: '#166534' },
      { id: 'p1_koala', num: 4, name: 'Koala', hindi: 'कोआला', emoji: '🐨', targetIndex: 3, color: '#70A1FF', bg: '#EFF6FF', border: '#93C5FD', borderBottom: '#2563EB', badge: '#3B82F6', circleBg: '#DBEAFE', textColor: '#1E40AF' },
    ],
  },
  {
    id: 'p2_farm',
    badge: 'PUZZLE 2/20',
    title: 'Farm Friends',
    items: [
      { id: 'p2_cow', num: 1, name: 'Cow', hindi: 'गाय', emoji: '🐮', targetIndex: 0, color: '#EF4444', bg: '#FEF2F2', border: '#FCA5A5', borderBottom: '#DC2626', badge: '#DC2626', circleBg: '#FEE2E2', textColor: '#991B1B' },
      { id: 'p2_sheep', num: 2, name: 'Sheep', hindi: 'भेड़', emoji: '🐑', targetIndex: 1, color: '#10B981', bg: '#ECFDF5', border: '#6EE7B7', borderBottom: '#059669', badge: '#059669', circleBg: '#D1FAE5', textColor: '#065F46' },
      { id: 'p2_pig', num: 3, name: 'Piggy', hindi: 'सुअर', emoji: '🐷', targetIndex: 2, color: '#EC4899', bg: '#FDF2F8', border: '#F472B6', borderBottom: '#DB2777', badge: '#DB2777', circleBg: '#FCE7F3', textColor: '#9D174D' },
      { id: 'p2_horse', num: 4, name: 'Horse', hindi: 'घोड़ा', emoji: '🐴', targetIndex: 3, color: '#F59E0B', bg: '#FFFBEB', border: '#FCD34D', borderBottom: '#D97706', badge: '#D97706', circleBg: '#FEF3C7', textColor: '#78350F' },
    ],
  },
  {
    id: 'p3_ocean',
    badge: 'PUZZLE 3/20',
    title: 'Ocean Wonders',
    items: [
      { id: 'p3_dolphin', num: 1, name: 'Dolphin', hindi: 'डॉल्फ़िन', emoji: '🐬', targetIndex: 0, color: '#06B6D4', bg: '#ECFEFF', border: '#67E8F9', borderBottom: '#0891B2', badge: '#0891B2', circleBg: '#CFFAFE', textColor: '#155E75' },
      { id: 'p3_whale', num: 2, name: 'Whale', hindi: 'व्हेल', emoji: '🐳', targetIndex: 1, color: '#3B82F6', bg: '#EFF6FF', border: '#93C5FD', borderBottom: '#2563EB', badge: '#2563EB', circleBg: '#DBEAFE', textColor: '#1E40AF' },
      { id: 'p3_octopus', num: 3, name: 'Octopus', hindi: 'ऑक्टोपस', emoji: '🐙', targetIndex: 2, color: '#8B5CF6', bg: '#F5F3FF', border: '#C4B5FD', borderBottom: '#7C3AED', badge: '#7C3AED', circleBg: '#EDE9FE', textColor: '#5B21B6' },
      { id: 'p3_crab', num: 4, name: 'Crab', hindi: 'केकड़ा', emoji: '🦀', targetIndex: 3, color: '#F97316', bg: '#FFF7ED', border: '#FDBA74', borderBottom: '#EA580C', badge: '#EA580C', circleBg: '#FFEDD5', textColor: '#9A3412' },
    ],
  },
  {
    id: 'p4_fruits',
    badge: 'PUZZLE 4/20',
    title: 'Sweet Fruits',
    items: [
      { id: 'p4_apple', num: 1, name: 'Apple', hindi: 'सेब', emoji: '🍎', targetIndex: 0, color: '#EF4444', bg: '#FEF2F2', border: '#FCA5A5', borderBottom: '#DC2626', badge: '#DC2626', circleBg: '#FEE2E2', textColor: '#991B1B' },
      { id: 'p4_banana', num: 2, name: 'Banana', hindi: 'केला', emoji: '🍌', targetIndex: 1, color: '#EAB308', bg: '#FEFCE8', border: '#FDE047', borderBottom: '#CA8A04', badge: '#CA8A04', circleBg: '#FEF9C3', textColor: '#854D0E' },
      { id: 'p4_mango', num: 3, name: 'Mango', hindi: 'आम', emoji: '🥭', targetIndex: 2, color: '#F97316', bg: '#FFF7ED', border: '#FDBA74', borderBottom: '#EA580C', badge: '#EA580C', circleBg: '#FFEDD5', textColor: '#9A3412' },
      { id: 'p4_straw', num: 4, name: 'Strawberry', hindi: 'स्ट्रॉबेरी', emoji: '🍓', targetIndex: 3, color: '#EC4899', bg: '#FDF2F8', border: '#F472B6', borderBottom: '#DB2777', badge: '#DB2777', circleBg: '#FCE7F3', textColor: '#9D174D' },
    ],
  },
  {
    id: 'p5_pets',
    badge: 'PUZZLE 5/20',
    title: 'Cute Pets',
    items: [
      { id: 'p5_puppy', num: 1, name: 'Puppy', hindi: 'कुत्ता', emoji: '🐶', targetIndex: 0, color: '#F59E0B', bg: '#FFFBEB', border: '#FCD34D', borderBottom: '#D97706', badge: '#D97706', circleBg: '#FEF3C7', textColor: '#78350F' },
      { id: 'p5_kitty', num: 2, name: 'Kitty', hindi: 'बिल्ली', emoji: '🐱', targetIndex: 1, color: '#F97316', bg: '#FFF7ED', border: '#FDBA74', borderBottom: '#EA580C', badge: '#EA580C', circleBg: '#FFEDD5', textColor: '#9A3412' },
      { id: 'p5_bunny', num: 3, name: 'Bunny', hindi: 'खरगोश', emoji: '🐰', targetIndex: 2, color: '#EC4899', bg: '#FDF2F8', border: '#F472B6', borderBottom: '#DB2777', badge: '#DB2777', circleBg: '#FCE7F3', textColor: '#9D174D' },
      { id: 'p5_hamster', num: 4, name: 'Hamster', hindi: 'चूहा', emoji: '🐹', targetIndex: 3, color: '#10B981', bg: '#ECFDF5', border: '#6EE7B7', borderBottom: '#059669', badge: '#059669', circleBg: '#D1FAE5', textColor: '#065F46' },
    ],
  },
  {
    id: 'p6_forest',
    badge: 'PUZZLE 6/20',
    title: 'Forest Buddies',
    items: [
      { id: 'p6_fox', num: 1, name: 'Fox', hindi: 'लोमड़ी', emoji: '🦊', targetIndex: 0, color: '#F97316', bg: '#FFF7ED', border: '#FDBA74', borderBottom: '#EA580C', badge: '#EA580C', circleBg: '#FFEDD5', textColor: '#9A3412' },
      { id: 'p6_bear', num: 2, name: 'Bear', hindi: 'भालू', emoji: '🐻', targetIndex: 1, color: '#92400E', bg: '#FEF3C7', border: '#FCD34D', borderBottom: '#78350F', badge: '#78350F', circleBg: '#FDE68A', textColor: '#451A03' },
      { id: 'p6_deer', num: 3, name: 'Deer', hindi: 'हिरण', emoji: '🦌', targetIndex: 2, color: '#10B981', bg: '#ECFDF5', border: '#6EE7B7', borderBottom: '#059669', badge: '#059669', circleBg: '#D1FAE5', textColor: '#065F46' },
      { id: 'p6_squirrel', num: 4, name: 'Squirrel', hindi: 'गिलहरी', emoji: '🐿️', targetIndex: 3, color: '#D97706', bg: '#FFFBEB', border: '#FDE68A', borderBottom: '#B45309', badge: '#B45309', circleBg: '#FEF3C7', textColor: '#78350F' },
    ],
  },
  {
    id: 'p7_birds',
    badge: 'PUZZLE 7/20',
    title: 'Sky Birds',
    items: [
      { id: 'p7_parrot', num: 1, name: 'Parrot', hindi: 'तोता', emoji: '🦜', targetIndex: 0, color: '#10B981', bg: '#ECFDF5', border: '#6EE7B7', borderBottom: '#059669', badge: '#059669', circleBg: '#D1FAE5', textColor: '#065F46' },
      { id: 'p7_peacock', num: 2, name: 'Peacock', hindi: 'मोर', emoji: '🦚', targetIndex: 1, color: '#06B6D4', bg: '#ECFEFF', border: '#67E8F9', borderBottom: '#0891B2', badge: '#0891B2', circleBg: '#CFFAFE', textColor: '#155E75' },
      { id: 'p7_owl', num: 3, name: 'Owl', hindi: 'उल्लू', emoji: '🦉', targetIndex: 2, color: '#8B5CF6', bg: '#F5F3FF', border: '#C4B5FD', borderBottom: '#7C3AED', badge: '#7C3AED', circleBg: '#EDE9FE', textColor: '#5B21B6' },
      { id: 'p7_duck', num: 4, name: 'Duck', hindi: 'बतख', emoji: '🦆', targetIndex: 3, color: '#F59E0B', bg: '#FFFBEB', border: '#FCD34D', borderBottom: '#D97706', badge: '#D97706', circleBg: '#FEF3C7', textColor: '#78350F' },
    ],
  },
  {
    id: 'p8_arctic',
    badge: 'PUZZLE 8/20',
    title: 'Arctic Wonders',
    items: [
      { id: 'p8_penguin', num: 1, name: 'Penguin', hindi: 'पेंगुइन', emoji: '🐧', targetIndex: 0, color: '#3B82F6', bg: '#EFF6FF', border: '#93C5FD', borderBottom: '#2563EB', badge: '#2563EB', circleBg: '#DBEAFE', textColor: '#1E40AF' },
      { id: 'p8_polar', num: 2, name: 'Polar Bear', hindi: 'ध्रुवीय भालू', emoji: '🐻‍❄️', targetIndex: 1, color: '#06B6D4', bg: '#ECFEFF', border: '#67E8F9', borderBottom: '#0891B2', badge: '#0891B2', circleBg: '#CFFAFE', textColor: '#155E75' },
      { id: 'p8_seal', num: 3, name: 'Seal', hindi: 'सील', emoji: '🦭', targetIndex: 2, color: '#6366F1', bg: '#EEF2FF', border: '#A5B4FC', borderBottom: '#4F46E5', badge: '#4F46E5', circleBg: '#E0E7FF', textColor: '#3730A3' },
      { id: 'p8_reindeer', num: 4, name: 'Reindeer', hindi: 'बारहसिंगा', emoji: '🦌', targetIndex: 3, color: '#D97706', bg: '#FFFBEB', border: '#FDE68A', borderBottom: '#B45309', badge: '#B45309', circleBg: '#FEF3C7', textColor: '#78350F' },
    ],
  },
  {
    id: 'p9_veggies',
    badge: 'PUZZLE 9/20',
    title: 'Yummy Veggies',
    items: [
      { id: 'p9_carrot', num: 1, name: 'Carrot', hindi: 'गाजर', emoji: '🥕', targetIndex: 0, color: '#F97316', bg: '#FFF7ED', border: '#FDBA74', borderBottom: '#EA580C', badge: '#EA580C', circleBg: '#FFEDD5', textColor: '#9A3412' },
      { id: 'p9_corn', num: 2, name: 'Corn', hindi: 'मक्का', emoji: '🌽', targetIndex: 1, color: '#EAB308', bg: '#FEFCE8', border: '#FDE047', borderBottom: '#CA8A04', badge: '#CA8A04', circleBg: '#FEF9C3', textColor: '#854D0E' },
      { id: 'p9_tomato', num: 3, name: 'Tomato', hindi: 'टमाटर', emoji: '🍅', targetIndex: 2, color: '#EF4444', bg: '#FEF2F2', border: '#FCA5A5', borderBottom: '#DC2626', badge: '#DC2626', circleBg: '#FEE2E2', textColor: '#991B1B' },
      { id: 'p9_broccoli', num: 4, name: 'Broccoli', hindi: 'ब्रोकोली', emoji: '🥦', targetIndex: 3, color: '#10B981', bg: '#ECFDF5', border: '#6EE7B7', borderBottom: '#059669', badge: '#059669', circleBg: '#D1FAE5', textColor: '#065F46' },
    ],
  },
  {
    id: 'p10_bugs',
    badge: 'PUZZLE 10/20',
    title: 'Garden Bugs',
    items: [
      { id: 'p10_butterfly', num: 1, name: 'Butterfly', hindi: 'तितली', emoji: '🦋', targetIndex: 0, color: '#06B6D4', bg: '#ECFEFF', border: '#67E8F9', borderBottom: '#0891B2', badge: '#0891B2', circleBg: '#CFFAFE', textColor: '#155E75' },
      { id: 'p10_ladybug', num: 2, name: 'Ladybug', hindi: 'सोनकीड़ा', emoji: '🐞', targetIndex: 1, color: '#EF4444', bg: '#FEF2F2', border: '#FCA5A5', borderBottom: '#DC2626', badge: '#DC2626', circleBg: '#FEE2E2', textColor: '#991B1B' },
      { id: 'p10_bee', num: 3, name: 'Honeybee', hindi: 'मधुमक्खी', emoji: '🐝', targetIndex: 2, color: '#EAB308', bg: '#FEFCE8', border: '#FDE047', borderBottom: '#CA8A04', badge: '#CA8A04', circleBg: '#FEF9C3', textColor: '#854D0E' },
      { id: 'p10_snail', num: 4, name: 'Snail', hindi: 'घोंघा', emoji: '🐌', targetIndex: 3, color: '#10B981', bg: '#ECFDF5', border: '#6EE7B7', borderBottom: '#059669', badge: '#059669', circleBg: '#D1FAE5', textColor: '#065F46' },
    ],
  },
  {
    id: 'p11_savannah',
    badge: 'PUZZLE 11/20',
    title: 'Savannah Giants',
    items: [
      { id: 'p11_elephant', num: 1, name: 'Elephant', hindi: 'हाथी', emoji: '🐘', targetIndex: 0, color: '#6366F1', bg: '#EEF2FF', border: '#A5B4FC', borderBottom: '#4F46E5', badge: '#4F46E5', circleBg: '#E0E7FF', textColor: '#3730A3' },
      { id: 'p11_giraffe', num: 2, name: 'Giraffe', hindi: 'जिराफ़', emoji: '🦒', targetIndex: 1, color: '#F59E0B', bg: '#FFFBEB', border: '#FCD34D', borderBottom: '#D97706', badge: '#D97706', circleBg: '#FEF3C7', textColor: '#78350F' },
      { id: 'p11_zebra', num: 3, name: 'Zebra', hindi: 'ज़ेब्रा', emoji: '🦓', targetIndex: 2, color: '#475569', bg: '#F8FAFC', border: '#CBD5E1', borderBottom: '#475569', badge: '#475569', circleBg: '#E2E8F0', textColor: '#0F172A' },
      { id: 'p11_hippo', num: 4, name: 'Hippo', hindi: 'दरियाई घोड़ा', emoji: '🦛', targetIndex: 3, color: '#06B6D4', bg: '#ECFEFF', border: '#67E8F9', borderBottom: '#0891B2', badge: '#0891B2', circleBg: '#CFFAFE', textColor: '#155E75' },
    ],
  },
  {
    id: 'p12_vehicles',
    badge: 'PUZZLE 12/20',
    title: 'Fast Vehicles',
    items: [
      { id: 'p12_car', num: 1, name: 'Car', hindi: 'कार', emoji: '🚗', targetIndex: 0, color: '#EF4444', bg: '#FEF2F2', border: '#FCA5A5', borderBottom: '#DC2626', badge: '#DC2626', circleBg: '#FEE2E2', textColor: '#991B1B' },
      { id: 'p12_bus', num: 2, name: 'Bus', hindi: 'बस', emoji: '🚌', targetIndex: 1, color: '#EAB308', bg: '#FEFCE8', border: '#FDE047', borderBottom: '#CA8A04', badge: '#CA8A04', circleBg: '#FEF9C3', textColor: '#854D0E' },
      { id: 'p12_plane', num: 3, name: 'Plane', hindi: 'हवाई जहाज़', emoji: '✈️', targetIndex: 2, color: '#3B82F6', bg: '#EFF6FF', border: '#93C5FD', borderBottom: '#2563EB', badge: '#2563EB', circleBg: '#DBEAFE', textColor: '#1E40AF' },
      { id: 'p12_train', num: 4, name: 'Train', hindi: 'रेलगाड़ी', emoji: '🚂', targetIndex: 3, color: '#10B981', bg: '#ECFDF5', border: '#6EE7B7', borderBottom: '#059669', badge: '#059669', circleBg: '#D1FAE5', textColor: '#065F46' },
    ],
  },
  {
    id: 'p13_chicks',
    badge: 'PUZZLE 13/20',
    title: 'Baby Birds',
    items: [
      { id: 'p13_chick', num: 1, name: 'Chick', hindi: 'चूज़ा', emoji: '🐣', targetIndex: 0, color: '#EAB308', bg: '#FEFCE8', border: '#FDE047', borderBottom: '#CA8A04', badge: '#CA8A04', circleBg: '#FEF9C3', textColor: '#854D0E' },
      { id: 'p13_duckling', num: 2, name: 'Duckling', hindi: 'बतख', emoji: '🐥', targetIndex: 1, color: '#F59E0B', bg: '#FFFBEB', border: '#FCD34D', borderBottom: '#D97706', badge: '#D97706', circleBg: '#FEF3C7', textColor: '#78350F' },
      { id: 'p13_swan', num: 3, name: 'Swan', hindi: 'हंस', emoji: '🦢', targetIndex: 2, color: '#06B6D4', bg: '#ECFEFF', border: '#67E8F9', borderBottom: '#0891B2', badge: '#0891B2', circleBg: '#CFFAFE', textColor: '#155E75' },
      { id: 'p13_flamingo', num: 4, name: 'Flamingo', hindi: 'राजहंस', emoji: '🦩', targetIndex: 3, color: '#EC4899', bg: '#FDF2F8', border: '#F472B6', borderBottom: '#DB2777', badge: '#DB2777', circleBg: '#FCE7F3', textColor: '#9D174D' },
    ],
  },
  {
    id: 'p14_flowers',
    badge: 'PUZZLE 14/20',
    title: 'Lovely Flowers',
    items: [
      { id: 'p14_sunflower', num: 1, name: 'Sunflower', hindi: 'सूरजमुखी', emoji: '🌻', targetIndex: 0, color: '#EAB308', bg: '#FEFCE8', border: '#FDE047', borderBottom: '#CA8A04', badge: '#CA8A04', circleBg: '#FEF9C3', textColor: '#854D0E' },
      { id: 'p14_rose', num: 2, name: 'Rose', hindi: 'गुलाब', emoji: '🌹', targetIndex: 1, color: '#EF4444', bg: '#FEF2F2', border: '#FCA5A5', borderBottom: '#DC2626', badge: '#DC2626', circleBg: '#FEE2E2', textColor: '#991B1B' },
      { id: 'p14_lotus', num: 3, name: 'Lotus', hindi: 'कमल', emoji: '🪷', targetIndex: 2, color: '#EC4899', bg: '#FDF2F8', border: '#F472B6', borderBottom: '#DB2777', badge: '#DB2777', circleBg: '#FCE7F3', textColor: '#9D174D' },
      { id: 'p14_tulip', num: 4, name: 'Tulip', hindi: 'ट्यूलिप', emoji: '🌷', targetIndex: 3, color: '#8B5CF6', bg: '#F5F3FF', border: '#C4B5FD', borderBottom: '#7C3AED', badge: '#7C3AED', circleBg: '#EDE9FE', textColor: '#5B21B6' },
    ],
  },
  {
    id: 'p15_dino',
    badge: 'PUZZLE 15/20',
    title: 'Dino World',
    items: [
      { id: 'p15_trex', num: 1, name: 'T-Rex', hindi: 'टी-रेक्स', emoji: '🦖', targetIndex: 0, color: '#10B981', bg: '#ECFDF5', border: '#6EE7B7', borderBottom: '#059669', badge: '#059669', circleBg: '#D1FAE5', textColor: '#065F46' },
      { id: 'p15_brachio', num: 2, name: 'Brachio', hindi: 'डायनासोर', emoji: '🦕', targetIndex: 1, color: '#06B6D4', bg: '#ECFEFF', border: '#67E8F9', borderBottom: '#0891B2', badge: '#0891B2', circleBg: '#CFFAFE', textColor: '#155E75' },
      { id: 'p15_dragon', num: 3, name: 'Dragon', hindi: 'ड्रैगन', emoji: '🐉', targetIndex: 2, color: '#F97316', bg: '#FFF7ED', border: '#FDBA74', borderBottom: '#EA580C', badge: '#EA580C', circleBg: '#FFEDD5', textColor: '#9A3412' },
      { id: 'p15_egg', num: 4, name: 'Dino Egg', hindi: 'अंडा', emoji: '🥚', targetIndex: 3, color: '#F59E0B', bg: '#FFFBEB', border: '#FCD34D', borderBottom: '#D97706', badge: '#D97706', circleBg: '#FEF3C7', textColor: '#78350F' },
    ],
  },
  {
    id: 'p16_space',
    badge: 'PUZZLE 16/20',
    title: 'Cosmic Space',
    items: [
      { id: 'p16_rocket', num: 1, name: 'Rocket', hindi: 'रॉकेट', emoji: '🚀', targetIndex: 0, color: '#EF4444', bg: '#FEF2F2', border: '#FCA5A5', borderBottom: '#DC2626', badge: '#DC2626', circleBg: '#FEE2E2', textColor: '#991B1B' },
      { id: 'p16_sun', num: 2, name: 'Sun', hindi: 'सूरज', emoji: '☀️', targetIndex: 1, color: '#EAB308', bg: '#FEFCE8', border: '#FDE047', borderBottom: '#CA8A04', badge: '#CA8A04', circleBg: '#FEF9C3', textColor: '#854D0E' },
      { id: 'p16_star', num: 3, name: 'Star', hindi: 'तारा', emoji: '⭐', targetIndex: 2, color: '#F59E0B', bg: '#FFFBEB', border: '#FCD34D', borderBottom: '#D97706', badge: '#D97706', circleBg: '#FEF3C7', textColor: '#78350F' },
      { id: 'p16_moon', num: 4, name: 'Moon', hindi: 'चाँद', emoji: '🌙', targetIndex: 3, color: '#8B5CF6', bg: '#F5F3FF', border: '#C4B5FD', borderBottom: '#7C3AED', badge: '#7C3AED', circleBg: '#EDE9FE', textColor: '#5B21B6' },
    ],
  },
  {
    id: 'p17_desert',
    badge: 'PUZZLE 17/20',
    title: 'Desert Friends',
    items: [
      { id: 'p17_camel', num: 1, name: 'Camel', hindi: 'ऊँट', emoji: '🐪', targetIndex: 0, color: '#F59E0B', bg: '#FFFBEB', border: '#FCD34D', borderBottom: '#D97706', badge: '#D97706', circleBg: '#FEF3C7', textColor: '#78350F' },
      { id: 'p17_cactus', num: 2, name: 'Cactus', hindi: 'नागफनी', emoji: '🌵', targetIndex: 1, color: '#10B981', bg: '#ECFDF5', border: '#6EE7B7', borderBottom: '#059669', badge: '#059669', circleBg: '#D1FAE5', textColor: '#065F46' },
      { id: 'p17_eagle', num: 3, name: 'Eagle', hindi: 'चील', emoji: '🦅', targetIndex: 2, color: '#92400E', bg: '#FEF3C7', border: '#FCD34D', borderBottom: '#78350F', badge: '#78350F', circleBg: '#FDE68A', textColor: '#451A03' },
      { id: 'p17_lizard', num: 4, name: 'Lizard', hindi: 'छिपकली', emoji: '🦎', targetIndex: 3, color: '#06B6D4', bg: '#ECFEFF', border: '#67E8F9', borderBottom: '#0891B2', badge: '#0891B2', circleBg: '#CFFAFE', textColor: '#155E75' },
    ],
  },
  {
    id: 'p18_river',
    badge: 'PUZZLE 18/20',
    title: 'River Pals',
    items: [
      { id: 'p18_frog', num: 1, name: 'Frog', hindi: 'मेंढक', emoji: '🐸', targetIndex: 0, color: '#10B981', bg: '#ECFDF5', border: '#6EE7B7', borderBottom: '#059669', badge: '#059669', circleBg: '#D1FAE5', textColor: '#065F46' },
      { id: 'p18_croc', num: 2, name: 'Croc', hindi: 'मगरमच्छ', emoji: '🐊', targetIndex: 1, color: '#059669', bg: '#D1FAE5', border: '#34D399', borderBottom: '#047857', badge: '#047857', circleBg: '#A7F3D0', textColor: '#064E3B' },
      { id: 'p18_turtle', num: 3, name: 'Turtle', hindi: 'कछुआ', emoji: '🐢', targetIndex: 2, color: '#06B6D4', bg: '#ECFEFF', border: '#67E8F9', borderBottom: '#0891B2', badge: '#0891B2', circleBg: '#CFFAFE', textColor: '#155E75' },
      { id: 'p18_fish', num: 4, name: 'Goldfish', hindi: 'मछली', emoji: '🐠', targetIndex: 3, color: '#F97316', bg: '#FFF7ED', border: '#FDBA74', borderBottom: '#EA580C', badge: '#EA580C', circleBg: '#FFEDD5', textColor: '#9A3412' },
    ],
  },
  {
    id: 'p19_monkeys',
    badge: 'PUZZLE 19/20',
    title: 'Playful Monkeys',
    items: [
      { id: 'p19_chimp', num: 1, name: 'Chimp', hindi: 'चिम्पैंजी', emoji: '🐒', targetIndex: 0, color: '#F59E0B', bg: '#FFFBEB', border: '#FCD34D', borderBottom: '#D97706', badge: '#D97706', circleBg: '#FEF3C7', textColor: '#78350F' },
      { id: 'p19_gorilla', num: 2, name: 'Gorilla', hindi: 'गोरिल्ला', emoji: '🦍', targetIndex: 1, color: '#475569', bg: '#F8FAFC', border: '#CBD5E1', borderBottom: '#475569', badge: '#475569', circleBg: '#E2E8F0', textColor: '#0F172A' },
      { id: 'p19_sloth', num: 3, name: 'Sloth', hindi: 'स्लॉथ', emoji: '🦥', targetIndex: 2, color: '#92400E', bg: '#FEF3C7', border: '#FCD34D', borderBottom: '#78350F', badge: '#78350F', circleBg: '#FDE68A', textColor: '#451A03' },
      { id: 'p19_monkey', num: 4, name: 'Monkey', hindi: 'बंदर', emoji: '🐵', targetIndex: 3, color: '#F97316', bg: '#FFF7ED', border: '#FDBA74', borderBottom: '#EA580C', badge: '#EA580C', circleBg: '#FFEDD5', textColor: '#9A3412' },
    ],
  },
  {
    id: 'p20_sweets',
    badge: 'PUZZLE 20/20',
    title: 'Sweet Bakery',
    items: [
      { id: 'p20_icecream', num: 1, name: 'Ice Cream', hindi: 'आइसक्रीम', emoji: '🍦', targetIndex: 0, color: '#EC4899', bg: '#FDF2F8', border: '#F472B6', borderBottom: '#DB2777', badge: '#DB2777', circleBg: '#FCE7F3', textColor: '#9D174D' },
      { id: 'p20_cupcake', num: 2, name: 'Cupcake', hindi: 'कपकेक', emoji: '🧁', targetIndex: 1, color: '#8B5CF6', bg: '#F5F3FF', border: '#C4B5FD', borderBottom: '#7C3AED', badge: '#7C3AED', circleBg: '#EDE9FE', textColor: '#5B21B6' },
      { id: 'p20_donut', num: 3, name: 'Donut', hindi: 'डोनट', emoji: '🍩', targetIndex: 2, color: '#F59E0B', bg: '#FFFBEB', border: '#FCD34D', borderBottom: '#D97706', badge: '#D97706', circleBg: '#FEF3C7', textColor: '#78350F' },
      { id: 'p20_cookie', num: 4, name: 'Cookie', hindi: 'कुकी', emoji: '🍪', targetIndex: 3, color: '#D97706', bg: '#FFFBEB', border: '#FDE68A', borderBottom: '#B45309', badge: '#B45309', circleBg: '#FEF3C7', textColor: '#78350F' },
    ],
  },
];

const PUZZLE_ANIMALS = ALL_PUZZLES[0].items;
const PUZZLE_THEMES = {};
ALL_PUZZLES.forEach(p => {
  p.items.forEach(item => {
    PUZZLE_THEMES[item.id] = {
      bg: item.bg,
      border: item.border,
      borderBottom: item.borderBottom,
      badge: item.badge,
      circleBg: item.circleBg,
      textColor: item.textColor,
    };
  });
});

// Helper: Check if two indices in 2x3 board are strictly horizontally or vertically adjacent
const arePuzzleSlotsAdjacent = (idxA, idxB) => {
  if (idxA === idxB || idxA < 0 || idxA > 5 || idxB < 0 || idxB > 5) return false;
  const rowA = Math.floor(idxA / 3);
  const colA = idxA % 3;
  const rowB = Math.floor(idxB / 3);
  const colB = idxB % 3;
  return Math.abs(rowA - rowB) + Math.abs(colA - colB) === 1;
};

// Helper: Get adjacent empty slot indices in 2x3 board
const getAdjacentEmptySlots = (board, fromIndex) => {
  if (!board || fromIndex < 0 || fromIndex > 5) return [];
  const row = Math.floor(fromIndex / 3);
  const col = fromIndex % 3;
  const emptyIndices = [];
  const deltas = [
    [-1, 0], // Up
    [1, 0],  // Down
    [0, -1], // Left
    [0, 1],  // Right
  ];
  for (const [dr, dc] of deltas) {
    const nr = row + dr;
    const nc = col + dc;
    if (nr >= 0 && nr < 2 && nc >= 0 && nc < 3) {
      const neighborIdx = nr * 3 + nc;
      if (board[neighborIdx] === null) {
        emptyIndices.push(neighborIdx);
      }
    }
  }
  return emptyIndices;
};

// Helper: Check if board matches the exact solved state for puzzle items
const isPuzzleSolvedState = (board, puzzleItems = ALL_PUZZLES[0].items) => {
  if (!board || board.length !== 6 || !puzzleItems) return false;
  return (
    board[0]?.id === puzzleItems[0]?.id &&
    board[1]?.id === puzzleItems[1]?.id &&
    board[2]?.id === puzzleItems[2]?.id &&
    board[3]?.id === puzzleItems[3]?.id &&
    board[4] === null &&
    board[5] === null
  );
};

// Helper: Generate a 100% solvable shuffled 2x3 board via legal sliding moves
const generateSolvablePuzzleBoard = (puzzleItems = ALL_PUZZLES[0].items) => {
  let board;
  let attempts = 0;
  do {
    board = [
      puzzleItems[0], // 0: Spot 1
      puzzleItems[1], // 1: Spot 2
      puzzleItems[2], // 2: Spot 3
      puzzleItems[3], // 3: Spot 4
      null,           // 4: Empty
      null,           // 5: Empty
    ];
    let lastMovedId = null;
    const TOTAL_SHUFFLE_MOVES = 20;

    for (let step = 0; step < TOTAL_SHUFFLE_MOVES; step++) {
      const legalMoves = [];
      for (let idx = 0; idx < 6; idx++) {
        if (board[idx] !== null) {
          const empties = getAdjacentEmptySlots(board, idx);
          for (const emptyIdx of empties) {
            legalMoves.push({
              from: idx,
              to: emptyIdx,
              id: board[idx].id,
            });
          }
        }
      }

      if (legalMoves.length === 0) break;

      // Filter out immediate reversal of the previous move to ensure good mixing
      const nonReversal = legalMoves.filter(m => m.id !== lastMovedId);
      const chosen =
        nonReversal.length > 0
          ? nonReversal[Math.floor(Math.random() * nonReversal.length)]
          : legalMoves[Math.floor(Math.random() * legalMoves.length)];

      board[chosen.to] = board[chosen.from];
      board[chosen.from] = null;
      lastMovedId = chosen.id;
    }

    attempts++;
    const correctCount = board.filter((p, i) => p !== null && p.targetIndex === i).length;
    // Must not be solved and must not have >= 3 animals already in target places
    if (!isPuzzleSolvedState(board, puzzleItems) && correctCount <= 2) {
      return board;
    }
  } while (attempts < 20);

  return board;
};

// Items for Counting Game
const COUNT_ITEMS = [
  { emoji: '🍎', name: 'Apples' },
  { emoji: '⭐', name: 'Stars' },
  { emoji: '🎈', name: 'Balloons' },
  { emoji: '🦋', name: 'Butterflies' },
  { emoji: '🍓', name: 'Strawberries' },
  { emoji: '🍭', name: 'Candies' },
  { emoji: '🌸', name: 'Flowers' },
];

// ============================================================
// Balloon Definitions for Balloon Pop (Connected Matching Game)
// ============================================================
const BALLOON_GRID_ROWS = 4;
const BALLOON_GRID_COLS = 4;

const BALLOON_COLORS = [
  { key: 'red', name: 'Red', color: '#EF4444', border: '#DC2626', shine: '#FCA5A5' },
  { key: 'green', name: 'Green', color: '#10B981', border: '#059669', shine: '#6EE7B7' },
  { key: 'blue', name: 'Blue', color: '#3B82F6', border: '#2563EB', shine: '#93C5FD' },
  { key: 'orange', name: 'Orange', color: '#F97316', border: '#EA580C', shine: '#FDBA74' },
  { key: 'purple', name: 'Purple', color: '#8B5CF6', border: '#7C3AED', shine: '#C4B5FD' },
  { key: 'pink', name: 'Pink', color: '#EC4899', border: '#DB2777', shine: '#F472B6' },
];

// Helper: Create a single randomized balloon object (pure colorful balloon, zero emojis)
const createRandomBalloon = (preferredColorKey = null) => {
  const colorObj = preferredColorKey
    ? BALLOON_COLORS.find(c => c.key === preferredColorKey) || BALLOON_COLORS[0]
    : BALLOON_COLORS[Math.floor(Math.random() * BALLOON_COLORS.length)];
  return {
    id: `b-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
    colorKey: colorObj.key,
    color: colorObj.color,
    border: colorObj.border,
    shine: colorObj.shine,
    colorName: colorObj.name,
    popped: false,
  };
};

// Helper: Get strictly orthogonal (4-directional: Up, Down, Left, Right) neighbor indices
// Strictly excludes diagonal neighbors
const getOrthogonalBalloonNeighbors = (idx, rows = BALLOON_GRID_ROWS, cols = BALLOON_GRID_COLS) => {
  const r = Math.floor(idx / cols);
  const c = idx % cols;
  const neighbors = [];
  if (r > 0) neighbors.push((r - 1) * cols + c); // Up
  if (r < rows - 1) neighbors.push((r + 1) * cols + c); // Down
  if (c > 0) neighbors.push(r * cols + (c - 1)); // Left
  if (c < cols - 1) neighbors.push(r * cols + (c + 1)); // Right
  return neighbors;
};

// Helper: Grid-based connected-component flood fill (strictly 4-way orthogonal: up, down, left, right)
// Only balloons of the same color directly connected horizontally or vertically count
// Separated or diagonal balloons of the same color never connect
const getConnectedBalloonGroup = (board, startIndex, rows = BALLOON_GRID_ROWS, cols = BALLOON_GRID_COLS) => {
  if (!board || startIndex < 0 || startIndex >= board.length) return [];
  const start = board[startIndex];
  if (!start || start.popped) return [];

  const targetColorKey = start.colorKey;
  const visited = new Set([startIndex]);
  const queue = [startIndex];
  const group = [startIndex];

  while (queue.length > 0) {
    const curr = queue.shift();
    for (const neighborIdx of getOrthogonalBalloonNeighbors(curr, rows, cols)) {
      if (!visited.has(neighborIdx)) {
        visited.add(neighborIdx);
        const neighbor = board[neighborIdx];
        if (neighbor && !neighbor.popped && neighbor.colorKey === targetColorKey) {
          group.push(neighborIdx);
          queue.push(neighborIdx);
        }
      }
    }
  }

  return group;
};

// Helper: Check if board has at least one pair of adjacent same-colour balloons (strictly orthogonal)
const hasAnyValidBalloonMatch = (board, rows = BALLOON_GRID_ROWS, cols = BALLOON_GRID_COLS) => {
  if (!board || board.length !== rows * cols) return false;
  for (let i = 0; i < board.length; i++) {
    const b = board[i];
    if (!b || b.popped) continue;
    const r = Math.floor(i / cols);
    const c = i % cols;
    // Check right neighbor
    if (c + 1 < cols) {
      const right = board[r * cols + (c + 1)];
      if (right && !right.popped && right.colorKey === b.colorKey) return true;
    }
    // Check down neighbor
    if (r + 1 < rows) {
      const down = board[(r + 1) * cols + c];
      if (down && !down.popped && down.colorKey === b.colorKey) return true;
    }
  }
  return false;
};

// Helper: Partition 4x4 grid into 8 distinct adjacent pairs (dominoes)
const generateDominoPairs = (rows = BALLOON_GRID_ROWS, cols = BALLOON_GRID_COLS) => {
  const total = rows * cols;
  for (let attempt = 0; attempt < 50; attempt++) {
    const unassigned = new Set(Array.from({ length: total }, (_, i) => i));
    const pairs = [];
    let ok = true;
    while (unassigned.size > 0) {
      const first = Array.from(unassigned)[0];
      const availableNeighbors = getOrthogonalBalloonNeighbors(first, rows, cols).filter(n => unassigned.has(n));
      if (availableNeighbors.length === 0) {
        ok = false;
        break;
      }
      const second = availableNeighbors[Math.floor(Math.random() * availableNeighbors.length)];
      unassigned.delete(first);
      unassigned.delete(second);
      pairs.push([first, second]);
    }
    if (ok && pairs.length === Math.floor(total / 2)) {
      return pairs;
    }
  }
  return [
    [0, 1], [2, 3],
    [4, 5], [6, 7],
    [8, 9], [10, 11],
    [12, 13], [14, 15],
  ];
};

// Helper: Generate a valid 4x4 board populated with connected same-colour groups
// Every balloon is guaranteed to have a connected matching-color partner (group.length >= 2)
const generateSolvableBalloonBoard = (rows = BALLOON_GRID_ROWS, cols = BALLOON_GRID_COLS) => {
  const total = rows * cols;
  const pairs = generateDominoPairs(rows, cols);
  const board = new Array(total).fill(null);

  for (let attempt = 0; attempt < 100; attempt++) {
    board.fill(null);
    let success = true;
    const colorUsage = {};

    for (const pair of pairs) {
      // Find colors of already-assigned adjacent neighbors to prevent unwanted massive merges
      const forbiddenColors = new Set();
      for (const idx of pair) {
        for (const n of getOrthogonalBalloonNeighbors(idx, rows, cols)) {
          if (!pair.includes(n) && board[n]) {
            forbiddenColors.add(board[n].colorKey);
          }
        }
      }

      const available = BALLOON_COLORS.filter(c => !forbiddenColors.has(c.key));
      if (available.length === 0) {
        success = false;
        break;
      }

      available.sort((a, b) => (colorUsage[a.key] || 0) - (colorUsage[b.key] || 0));
      const chosenColor = available[0];
      colorUsage[chosenColor.key] = (colorUsage[chosenColor.key] || 0) + 1;

      board[pair[0]] = createRandomBalloon(chosenColor.key);
      board[pair[1]] = createRandomBalloon(chosenColor.key);
    }

    if (success && board.every(b => b !== null)) {
      return board;
    }
  }

  // Safe fallback pattern with clean orthogonal pairs
  const fallbackColors = [
    'red', 'red', 'blue', 'blue',
    'green', 'green', 'orange', 'orange',
    'purple', 'purple', 'pink', 'pink',
    'red', 'red', 'blue', 'blue',
  ];
  return fallbackColors.map(k => createRandomBalloon(k));
};

// Helper: Refill popped balloon slots with a fresh connected same-colour group
// Fills all connected popped slots with the same new color so they form a valid group
const refillPoppedBalloonSlots = (board, group, rows = BALLOON_GRID_ROWS, cols = BALLOON_GRID_COLS) => {
  const nextBoard = [...board];
  if (!group || group.length === 0) return nextBoard;

  const oldColor = board[group[0]]?.colorKey;

  // Find colors of all unpopped neighbors adjacent to the popped slots to keep groups distinct
  const forbiddenColors = new Set();
  forbiddenColors.add(oldColor);

  for (const idx of group) {
    for (const n of getOrthogonalBalloonNeighbors(idx, rows, cols)) {
      if (!group.includes(n) && nextBoard[n] && !nextBoard[n].popped) {
        forbiddenColors.add(nextBoard[n].colorKey);
      }
    }
  }

  let available = BALLOON_COLORS.filter(c => !forbiddenColors.has(c.key));
  if (available.length === 0) {
    available = BALLOON_COLORS.filter(c => c.key !== oldColor);
  }
  if (available.length === 0) {
    available = BALLOON_COLORS;
  }

  const chosenColor = available[Math.floor(Math.random() * available.length)];

  // Fill all slots in this continuous group with the new matching color
  for (const idx of group) {
    nextBoard[idx] = createRandomBalloon(chosenColor.key);
  }

  if (!hasAnyValidBalloonMatch(nextBoard, rows, cols)) {
    return generateSolvableBalloonBoard(rows, cols);
  }

  return nextBoard;
};

// Shapes for Shapes & Colors Game
const SHAPES_DATA = [
  { id: 'red-circle', shape: 'Circle', color: 'Red', emoji: '🔴', hindi: 'लाल गोल', bgColor: '#FF4757' },
  { id: 'blue-square', shape: 'Square', color: 'Blue', emoji: '🟦', hindi: 'नीला चौकोर', bgColor: '#2E86DE' },
  { id: 'green-triangle', shape: 'Triangle', color: 'Green', emoji: '🔺', hindi: 'हरा त्रिकोण', bgColor: '#10AC84' },
  { id: 'yellow-star', shape: 'Star', color: 'Yellow', emoji: '⭐', hindi: 'पीला तारा', bgColor: '#F1C40F' },
  { id: 'pink-heart', shape: 'Heart', color: 'Pink', emoji: '💖', hindi: 'गुलाबी दिल', bgColor: '#FF6B81' },
  { id: 'orange-diamond', shape: 'Diamond', color: 'Orange', emoji: '🔶', hindi: 'नारंगी हीरा', bgColor: '#FF9F43' },
  { id: 'purple-oval', shape: 'Oval', color: 'Purple', emoji: '🟣', hindi: 'बैंगनी अंडाकार', bgColor: '#8854D0' },
  { id: 'blue-circle', shape: 'Circle', color: 'Blue', emoji: '🔵', hindi: 'नीला गोल', bgColor: '#3867D6' },
  { id: 'green-square', shape: 'Square', color: 'Green', emoji: '🟩', hindi: 'हरा चौकोर', bgColor: '#20BF6B' },
  { id: 'orange-star', shape: 'Star', color: 'Orange', emoji: '🌟', hindi: 'चमकता तारा', bgColor: '#FA8231' },
];

// Memoized Game Card component with cute arcade & console aesthetic and gentle floating "aage-pichhe" motion
const GameCard = React.memo(({ game, index = 0, isTablet, onSelectGame }) => {
  const floatAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Gentle staggered start based on card index so cards sway organically
    const delay = (index % 6) * 220;
    let animLoop = null;

    const timer = setTimeout(() => {
      animLoop = Animated.loop(
        Animated.sequence([
          Animated.timing(floatAnim, {
            toValue: 1,
            duration: 2200,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(floatAnim, {
            toValue: -1,
            duration: 2200,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ])
      );
      animLoop.start();
    }, delay);

    return () => {
      clearTimeout(timer);
      if (animLoop) {
        animLoop.stop();
      }
    };
  }, [floatAnim, index]);

  // Interpolate for gentle "aage-pichhe" horizontal sway and 3D depth
  const translateX = floatAnim.interpolate({
    inputRange: [-1, 1],
    outputRange: [-5, 5],
  });

  const scale = floatAnim.interpolate({
    inputRange: [-1, 1],
    outputRange: [0.985, 1.015],
  });

  return (
    <Animated.View
      style={[
        styles.gameCardWrapper,
        isTablet && styles.gameCardWrapperTablet,
        {
          transform: [{ translateX }, { scale }],
        },
      ]}
    >
      <TouchableOpacity
        activeOpacity={0.84}
        style={styles.gameCardTouch}
        onPress={() => onSelectGame(game.id)}
      >
        <LinearGradient
          colors={game.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gameCard}
        >
          {/* Decorative Arcade Bubbles */}
          <View style={styles.gameCardBubbleTop} />
          <View style={styles.gameCardBubbleBottom} />

          {/* Top Arcade Header Bar */}
          <View style={styles.gameCardTopBar}>
            <View style={styles.gameControllerBadge}>
              <Text style={styles.gameControllerIcon}>🎮</Text>
            </View>
            <View style={styles.gameCardBadge}>
              <Text style={styles.gameCardBadgeText}>{game.badge}</Text>
            </View>
          </View>

          {/* 3D Glossy Arcade Screen Bubble with Mascot / Icon */}
          <View style={styles.gameIconCircleWrapper}>
            <View style={styles.gameIconCircle}>
              {game.iconType === 'Ionicons' ? (
                <Icon name={game.icon} size={34} color={game.color || '#FF6B6B'} />
              ) : (
                <MaterialIcons name={game.icon} size={34} color={game.color || '#FF6B6B'} />
              )}
            </View>
            {game.mascotEmoji && (
              <View style={styles.gameMascotMiniBadge}>
                <Text style={styles.gameMascotMiniText}>{game.mascotEmoji}</Text>
              </View>
            )}
          </View>

          {/* Title & Hindi Subtitle Pill */}
          <Text style={styles.gameCardTitle} numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.8}>
            {game.name}
          </Text>
          <View style={styles.gameHindiPill}>
            <Text style={styles.gameCardSubtitle} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
              {game.hindi}
            </Text>
          </View>

          {/* Arcade 3D Chunky Push Button */}
          <View style={styles.playCapsule}>
            <Text style={[styles.playCapsuleText, { color: game.color || '#4F46E5' }]}>
              PLAY GAME ▶
            </Text>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
});

export default function LkgGamesScreen({ navigation, initialGame = null, onExitToHomeGames = null }) {
  const { width, height } = useWindowDimensions();
  const { statusBarHeight, bottom: bottomInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const isTablet = width >= 768;

  // Active game navigation
  const [activeGame, setActiveGame] = useState(initialGame || 'menu');
  const didAutoLaunchRef = useRef(false);
  const [score, setScore] = useState(0);

  // Common Celebration Modal State
  const [celebration, setCelebration] = useState({
    visible: false,
    title: '',
    message: '',
    stars: 10,
    onAction: null,
  });

  // Animated Values
  const bounceAnim = useRef(new Animated.Value(1)).current;
  const celebrationScale = useRef(new Animated.Value(0)).current;
  const puzzlePanValues = useRef(
    new Proxy(
      {},
      {
        get: (target, prop) => {
          if (typeof prop !== 'string') return target[prop];
          if (!target[prop]) {
            target[prop] = { x: new Animated.Value(0), y: new Animated.Value(0) };
          }
          return target[prop];
        },
      }
    )
  ).current;
  const isPuzzleSlidingRef = useRef(false);
  const activeGestureRef = useRef(null);
  const scrollViewRef = useRef(null);

  // Auto-reset scroll position when switching active game
  useEffect(() => {
    scrollViewRef.current?.scrollTo({ y: 0, animated: false });
  }, [activeGame]);

  // ============================================================
  // SOUND & FOCUS LIFECYCLE
  // ============================================================
  // Sound ON / OFF Control State & Ref (persisted)
  const [isSoundEnabled, setIsSoundEnabled] = useState(true);
  const isSoundEnabledRef = useRef(true);

  // Sync ref with state
  useEffect(() => {
    isSoundEnabledRef.current = isSoundEnabled;
  }, [isSoundEnabled]);

  // Load persisted sound setting on mount
  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const stored = await safeStorage.getItem(SOUND_STORAGE_KEY);
        if (stored !== null && stored !== undefined && isMounted) {
          const parsed = JSON.parse(stored);
          if (typeof parsed === 'boolean') {
            setIsSoundEnabled(parsed);
            isSoundEnabledRef.current = parsed;
            if (!parsed) {
              SoundHelper.stop();
            }
          }
        }
      } catch (_) { }
    })();
    return () => {
      isMounted = false;
    };
  }, []);

  const stopAudio = useCallback(() => {
    SoundHelper.stop();
  }, []);

  // Speak text aloud only when sound is enabled
  const speak = useCallback((text) => {
    if (!isSoundEnabledRef.current || !text) return;
    SoundHelper.speak(text);
  }, []);

  useFocusEffect(
    useCallback(() => {
      return () => {
        stopAudio();
      };
    }, [stopAudio])
  );

  useEffect(() => {
    const unsub = navigation?.addListener?.('blur', () => {
      stopAudio();
    });
    return () => {
      unsub && unsub();
      stopAudio();
    };
  }, [navigation, stopAudio]);

  // Handle Android hardware back button (return to Games Menu or Home Games Hub)
  useEffect(() => {
    const onBackPress = () => {
      if (onExitToHomeGames) {
        stopAudio();
        Vibration.vibrate(10);
        onExitToHomeGames();
        return true;
      }
      if (activeGame !== 'menu') {
        stopAudio();
        Vibration.vibrate(10);
        setActiveGame('menu');
        return true;
      }
      return false;
    };

    const backSub = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => backSub.remove();
  }, [activeGame, stopAudio, onExitToHomeGames]);

  const triggerBounce = useCallback(() => {
    Animated.sequence([
      Animated.timing(bounceAnim, { toValue: 1.15, duration: 150, useNativeDriver: true }),
      Animated.spring(bounceAnim, { toValue: 1, friction: 3, tension: 40, useNativeDriver: true }),
    ]).start();
  }, [bounceAnim]);

  const showCelebrationModal = useCallback(
    (title, message, stars, onAction) => {
      triggerBounce();
      setCelebration({
        visible: true,
        title,
        message,
        stars,
        onAction,
      });
      celebrationScale.setValue(0);
      Animated.spring(celebrationScale, {
        toValue: 1,
        friction: 4,
        tension: 50,
        useNativeDriver: true,
      }).start();
    },
    [triggerBounce, celebrationScale]
  );

  const closeCelebrationModal = useCallback(() => {
    setCelebration(prev => ({ ...prev, visible: false }));
    if (celebration.onAction) {
      celebration.onAction();
    }
  }, [celebration]);

  // ============================================================
  // 1. MEMORY MATCH (20 COMPLETE PLAYABLE LEVELS) STATE & LOGIC
  // ============================================================
  const [memoryLevel, setMemoryLevel] = useState(1);
  const [unlockedMemoryLevel, setUnlockedMemoryLevel] = useState(1);
  const [completedMemoryLevels, setCompletedMemoryLevels] = useState([]);
  const [showMemoryLevelModal, setShowMemoryLevelModal] = useState(false);
  const [memoryLevelCleared, setMemoryLevelCleared] = useState(false);
  const [memoryDeck, setMemoryDeck] = useState([]);
  const [memoryFlipped, setMemoryFlipped] = useState([]);
  const [memoryMatched, setMemoryMatched] = useState([]);
  const [memoryMoves, setMemoryMoves] = useState(0);
  const [isPeeking, setIsPeeking] = useState(false);
  const memoryNavigatingRef = useRef(false);

  // Load persisted memory level progress on mount
  useEffect(() => {
    let isMounted = true;
    const loadMemoryProgress = async () => {
      try {
        const stored = await safeStorage.getItem(MEMORY_PROGRESS_STORAGE_KEY);
        if (stored && isMounted) {
          const data = JSON.parse(stored);
          if (data && typeof data.unlockedLevel === 'number') {
            const unlocked = Math.max(1, Math.min(20, data.unlockedLevel));
            setUnlockedMemoryLevel(unlocked);
            if (Array.isArray(data.completedLevels)) {
              setCompletedMemoryLevels(data.completedLevels);
            }
            if (typeof data.currentLevel === 'number') {
              const current = Math.max(1, Math.min(unlocked, data.currentLevel));
              setMemoryLevel(current);
            }
          }
        }
      } catch (_) {}
    };
    loadMemoryProgress();
    return () => {
      isMounted = false;
    };
  }, []);

  const persistMemoryProgress = useCallback(async (unlocked, completed, current) => {
    try {
      await safeStorage.setItem(
        MEMORY_PROGRESS_STORAGE_KEY,
        JSON.stringify({
          unlockedLevel: unlocked,
          completedLevels: completed,
          currentLevel: current,
        })
      );
    } catch (_) {}
  }, []);

  const loadMemoryLevel = useCallback(
    targetLevel => {
      stopAudio();
      const validLevel = Math.max(1, Math.min(20, targetLevel));
      setMemoryLevel(validLevel);
      setMemoryLevelCleared(false);
      setMemoryFlipped([]);
      setMemoryMatched([]);
      setMemoryMoves(0);
      setIsPeeking(false);
      memoryNavigatingRef.current = false;

      const levelData = MEMORY_LEVELS[validLevel - 1] || MEMORY_LEVELS[0];
      const paired = [];
      levelData.pairs.forEach((item, index) => {
        paired.push({ ...item, cardId: `${index}-a`, pairId: index, flipped: true, matched: false });
        paired.push({ ...item, cardId: `${index}-b`, pairId: index, flipped: true, matched: false });
      });

      // Fisher-Yates Shuffle
      for (let i = paired.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [paired[i], paired[j]] = [paired[j], paired[i]];
      }

      setIsPeeking(true);
      setMemoryDeck(paired);
      speak(`${levelData.title}! Look and remember the cards!`);
      setTimeout(() => {
        setMemoryDeck(prevDeck =>
          prevDeck.map(card => ({
            ...card,
            flipped: card.matched ? true : false,
          }))
        );
        setMemoryFlipped([]);
        setIsPeeking(false);
      }, 2400);
    },
    [stopAudio, speak]
  );

  const initMemoryGame = useCallback(() => {
    loadMemoryLevel(memoryLevel);
  }, [loadMemoryLevel, memoryLevel]);

  const handleMemoryNextLevel = useCallback(() => {
    if (memoryNavigatingRef.current) return;
    memoryNavigatingRef.current = true;
    Vibration.vibrate(12);
    if (memoryLevel >= 20) {
      speak('Amazing! You have conquered all 20 Memory Match levels!');
      memoryNavigatingRef.current = false;
      return;
    }
    const nextLvl = memoryLevel + 1;
    loadMemoryLevel(nextLvl);
    persistMemoryProgress(
      Math.max(unlockedMemoryLevel, nextLvl),
      completedMemoryLevels,
      nextLvl
    );
  }, [
    memoryLevel,
    unlockedMemoryLevel,
    completedMemoryLevels,
    loadMemoryLevel,
    persistMemoryProgress,
    speak,
  ]);

  const handleMemoryPrevLevel = useCallback(() => {
    if (memoryNavigatingRef.current || memoryLevel <= 1) return;
    memoryNavigatingRef.current = true;
    Vibration.vibrate(10);
    const prevLvl = memoryLevel - 1;
    loadMemoryLevel(prevLvl);
    persistMemoryProgress(unlockedMemoryLevel, completedMemoryLevels, prevLvl);
  }, [
    memoryLevel,
    unlockedMemoryLevel,
    completedMemoryLevels,
    loadMemoryLevel,
    persistMemoryProgress,
  ]);

  const handleMemorySelectLevelFromModal = useCallback(
    lvl => {
      Vibration.vibrate(10);
      if (lvl > unlockedMemoryLevel) {
        speak(`Level ${lvl} is locked! Complete level ${unlockedMemoryLevel} first!`);
        return;
      }
      setShowMemoryLevelModal(false);
      loadMemoryLevel(lvl);
      persistMemoryProgress(unlockedMemoryLevel, completedMemoryLevels, lvl);
    },
    [unlockedMemoryLevel, completedMemoryLevels, loadMemoryLevel, persistMemoryProgress, speak]
  );

  const handleMemoryVoiceHint = useCallback(() => {
    Vibration.vibrate(10);
    if (!isSoundEnabledRef.current) {
      setIsSoundEnabled(true);
      isSoundEnabledRef.current = true;
      try {
        safeStorage.setItem(SOUND_STORAGE_KEY, JSON.stringify(true));
      } catch (_) {}
    }
    const cur = MEMORY_LEVELS[memoryLevel - 1] || MEMORY_LEVELS[0];
    SoundHelper.speak(`${cur.prompt} ${cur.clue || ''}`);
  }, [memoryLevel]);

  const handlePeekHint = useCallback(() => {
    if (isPeeking || memoryLevelCleared) return;
    Vibration.vibrate(15);
    setIsPeeking(true);
    speak('Take a quick peek! Remember where your friends are hiding!');
    setMemoryDeck(prevDeck =>
      prevDeck.map(card => ({
        ...card,
        flipped: true,
      }))
    );
    setTimeout(() => {
      setMemoryDeck(prevDeck =>
        prevDeck.map(card => ({
          ...card,
          flipped: card.matched ? true : false,
        }))
      );
      setMemoryFlipped([]);
      setIsPeeking(false);
    }, 1800);
  }, [isPeeking, memoryLevelCleared, speak]);

  const handleMemoryCardTap = useCallback(
    index => {
      if (memoryLevelCleared || isPeeking) return;
      if (memoryFlipped.length === 2) return;
      if (!memoryDeck[index] || memoryDeck[index].flipped || memoryDeck[index].matched) return;

      Vibration.vibrate(10);
      speak(memoryDeck[index].name);

      const nextDeck = [...memoryDeck];
      nextDeck[index] = { ...nextDeck[index], flipped: true };
      setMemoryDeck(nextDeck);

      const nextFlipped = [...memoryFlipped, index];
      setMemoryFlipped(nextFlipped);
      setMemoryMoves(m => m + 1);

      if (nextFlipped.length === 2) {
        const [firstIdx, secondIdx] = nextFlipped;
        const firstCard = nextDeck[firstIdx];
        const secondCard = nextDeck[secondIdx];

        if (firstCard.pairId === secondCard.pairId) {
          // Matched!
          nextDeck[firstIdx] = { ...firstCard, matched: true };
          nextDeck[secondIdx] = { ...secondCard, matched: true };
          setMemoryDeck(nextDeck);
          setMemoryFlipped([]);
          const newMatched = [...memoryMatched, firstCard.pairId];
          setMemoryMatched(newMatched);
          setScore(s => s + 10);
          Vibration.vibrate([0, 30, 50, 30]);

          const curLvlData = MEMORY_LEVELS[memoryLevel - 1] || MEMORY_LEVELS[0];
          const totalPairs = curLvlData.pairs.length;

          if (newMatched.length === totalPairs) {
            // Level Cleared!
            setMemoryLevelCleared(true);
            const isLvl20 = memoryLevel >= 20;
            const newUnlocked = Math.min(20, Math.max(unlockedMemoryLevel, memoryLevel + 1));
            const newCompleted = completedMemoryLevels.includes(memoryLevel)
              ? completedMemoryLevels
              : [...completedMemoryLevels, memoryLevel];

            setUnlockedMemoryLevel(newUnlocked);
            setCompletedMemoryLevels(newCompleted);
            persistMemoryProgress(newUnlocked, newCompleted, memoryLevel);

            if (isLvl20) {
              speak('Spectacular! You conquered all 20 Memory Match levels! You are a Super Memory Master!');
              showCelebrationModal(
                '👑 ALL 20 MEMORY LEVELS MASTERED!',
                'Spectacular! You are the Super Memory Champion of KahaniLand! +100 Golden Stars ⭐',
                100,
                () => loadMemoryLevel(20)
              );
            } else {
              speak(`Hurray! Level ${memoryLevel} Complete! You matched all pairs in ${memoryMoves + 1} moves!`);
              showCelebrationModal(
                `🎉 Level ${memoryLevel} Complete!`,
                `Fantastic! You matched all ${totalPairs} twin pairs in ${memoryMoves + 1} moves! +50 Stars ⭐`,
                50,
                () => {
                  handleMemoryNextLevel();
                }
              );
            }
          } else {
            speak(`Great match! That is a ${firstCard.name}!`);
          }
        } else {
          // No match, flip back
          setTimeout(() => {
            const resetDeck = [...nextDeck];
            if (resetDeck[firstIdx]) resetDeck[firstIdx] = { ...resetDeck[firstIdx], flipped: false };
            if (resetDeck[secondIdx]) resetDeck[secondIdx] = { ...resetDeck[secondIdx], flipped: false };
            setMemoryDeck(resetDeck);
            setMemoryFlipped([]);
          }, 700);
        }
      }
    },
    [
      memoryLevelCleared,
      isPeeking,
      memoryFlipped,
      memoryDeck,
      memoryMatched,
      memoryLevel,
      unlockedMemoryLevel,
      completedMemoryLevels,
      memoryMoves,
      persistMemoryProgress,
      handleMemoryNextLevel,
      loadMemoryLevel,
      showCelebrationModal,
      speak,
    ]
  );

  // ============================================================
  // 2. PICTURE & WORD MATCH (50 COMPLETE PLAYABLE LEVELS) STATE & LOGIC
  // ============================================================
  const [matchLevel, setMatchLevel] = useState(1);
  const [unlockedMatchLevel, setUnlockedMatchLevel] = useState(1);
  const [completedMatchLevels, setCompletedMatchLevels] = useState([]);
  const [showMatchLevelModal, setShowMatchLevelModal] = useState(false);
  const [matchLevelCleared, setMatchLevelCleared] = useState(false);
  const [matchPairs, setMatchPairs] = useState([]);
  const [matchLeft, setMatchLeft] = useState([]);
  const [matchRight, setMatchRight] = useState([]);
  const [selectedLeft, setSelectedLeft] = useState(null);
  const [selectedRight, setSelectedRight] = useState(null);
  const [matchedIds, setMatchedIds] = useState([]);
  const matchNavigatingRef = useRef(false);

  // Load persisted picture match level progress on mount
  useEffect(() => {
    let isMounted = true;
    const loadMatchProgress = async () => {
      try {
        const stored = await safeStorage.getItem(MATCH_PROGRESS_STORAGE_KEY);
        if (stored && isMounted) {
          const data = JSON.parse(stored);
          if (data && typeof data.unlockedLevel === 'number') {
            const unlocked = Math.max(1, Math.min(50, data.unlockedLevel));
            setUnlockedMatchLevel(unlocked);
            if (Array.isArray(data.completedLevels)) {
              setCompletedMatchLevels(data.completedLevels);
            }
            if (typeof data.currentLevel === 'number') {
              const current = Math.max(1, Math.min(unlocked, data.currentLevel));
              setMatchLevel(current);
            }
          }
        }
      } catch (_) {}
    };
    loadMatchProgress();
    return () => {
      isMounted = false;
    };
  }, []);

  const persistMatchProgress = useCallback(async (unlocked, completed, current) => {
    try {
      await safeStorage.setItem(
        MATCH_PROGRESS_STORAGE_KEY,
        JSON.stringify({
          unlockedLevel: unlocked,
          completedLevels: completed,
          currentLevel: current,
        })
      );
    } catch (_) {}
  }, []);

  const loadMatchLevel = useCallback(
    targetLevel => {
      stopAudio();
      const validLevel = Math.max(1, Math.min(50, targetLevel));
      setMatchLevel(validLevel);
      setMatchLevelCleared(false);
      setSelectedLeft(null);
      setSelectedRight(null);
      setMatchedIds([]);
      matchNavigatingRef.current = false;

      const levelData = PICTURE_MATCH_LEVELS[validLevel - 1] || PICTURE_MATCH_LEVELS[0];
      const pairs = [...levelData.pairs];
      setMatchPairs(pairs);

      // Randomize display order on left & right columns
      const shuffledLeft = [...pairs].sort(() => Math.random() - 0.5);
      const shuffledRight = [...pairs].sort(() => Math.random() - 0.5);
      setMatchLeft(shuffledLeft);
      setMatchRight(shuffledRight);

      speak(`${levelData.title}! ${levelData.prompt}`);
    },
    [stopAudio, speak]
  );

  const initMatchGame = useCallback(() => {
    loadMatchLevel(matchLevel);
  }, [loadMatchLevel, matchLevel]);

  const handleMatchNextLevel = useCallback(() => {
    if (matchNavigatingRef.current) return;
    matchNavigatingRef.current = true;
    Vibration.vibrate(12);
    if (matchLevel >= 50) {
      speak('Incredible! You have conquered all 50 Picture Match levels!');
      matchNavigatingRef.current = false;
      return;
    }
    const nextLvl = matchLevel + 1;
    loadMatchLevel(nextLvl);
    persistMatchProgress(
      Math.max(unlockedMatchLevel, nextLvl),
      completedMatchLevels,
      nextLvl
    );
  }, [
    matchLevel,
    unlockedMatchLevel,
    completedMatchLevels,
    loadMatchLevel,
    persistMatchProgress,
    speak,
  ]);

  const handleMatchPrevLevel = useCallback(() => {
    if (matchNavigatingRef.current || matchLevel <= 1) return;
    matchNavigatingRef.current = true;
    Vibration.vibrate(10);
    const prevLvl = matchLevel - 1;
    loadMatchLevel(prevLvl);
    persistMatchProgress(unlockedMatchLevel, completedMatchLevels, prevLvl);
  }, [
    matchLevel,
    unlockedMatchLevel,
    completedMatchLevels,
    loadMatchLevel,
    persistMatchProgress,
  ]);

  const handleMatchSelectLevelFromModal = useCallback(
    lvl => {
      Vibration.vibrate(10);
      if (lvl > unlockedMatchLevel) {
        speak(`Level ${lvl} is locked! Complete level ${unlockedMatchLevel} first!`);
        return;
      }
      setShowMatchLevelModal(false);
      loadMatchLevel(lvl);
      persistMatchProgress(unlockedMatchLevel, completedMatchLevels, lvl);
    },
    [unlockedMatchLevel, completedMatchLevels, loadMatchLevel, persistMatchProgress, speak]
  );

  const handleMatchVoiceHint = useCallback(() => {
    Vibration.vibrate(10);
    if (!isSoundEnabledRef.current) {
      setIsSoundEnabled(true);
      isSoundEnabledRef.current = true;
      try {
        safeStorage.setItem(SOUND_STORAGE_KEY, JSON.stringify(true));
      } catch (_) {}
    }
    const cur = PICTURE_MATCH_LEVELS[matchLevel - 1] || PICTURE_MATCH_LEVELS[0];
    SoundHelper.speak(`${cur.prompt} ${cur.clue || ''}`);
  }, [matchLevel]);

  const checkMatchPair = useCallback(
    (leftItem, rightItem) => {
      if (leftItem.id === rightItem.id) {
        // Correct
        Vibration.vibrate([0, 20, 40, 20]);
        const updated = [...matchedIds, leftItem.id];
        setMatchedIds(updated);
        setSelectedLeft(null);
        setSelectedRight(null);
        setScore(s => s + 10);

        if (updated.length === matchPairs.length) {
          setMatchLevelCleared(true);
          const isLvl50 = matchLevel >= 50;
          const newUnlocked = Math.min(50, Math.max(unlockedMatchLevel, matchLevel + 1));
          const newCompleted = completedMatchLevels.includes(matchLevel)
            ? completedMatchLevels
            : [...completedMatchLevels, matchLevel];

          setUnlockedMatchLevel(newUnlocked);
          setCompletedMatchLevels(newCompleted);
          persistMatchProgress(newUnlocked, newCompleted, matchLevel);

          if (isLvl50) {
            speak('Spectacular! You matched all 50 Picture Match levels! You are the Grand Word Champion!');
            showCelebrationModal(
              '👑 ALL 50 PICTURE LEVELS MASTERED!',
              'Spectacular! You connected all picture words across all 50 levels! +100 Golden Stars ⭐',
              100,
              () => loadMatchLevel(50)
            );
          } else {
            speak(`Awesome! That is ${leftItem.right}! Level ${matchLevel} Complete!`);
            showCelebrationModal(
              `🎉 Level ${matchLevel} Complete!`,
              `Fantastic! You matched all ${matchPairs.length} pictures and words! +50 Stars ⭐`,
              50,
              () => {
                handleMatchNextLevel();
              }
            );
          }
        } else {
          speak(`Very good! That is ${leftItem.right}!`);
        }
      } else {
        // Wrong
        Vibration.vibrate(50);
        speak('Good try, sweetie! Let us try again!');
        setTimeout(() => {
          setSelectedLeft(null);
          setSelectedRight(null);
        }, 500);
      }
    },
    [
      matchedIds,
      matchPairs.length,
      matchLevel,
      unlockedMatchLevel,
      completedMatchLevels,
      persistMatchProgress,
      handleMatchNextLevel,
      loadMatchLevel,
      showCelebrationModal,
      speak,
    ]
  );

  const handleLeftMatchTap = useCallback(
    item => {
      if (matchLevelCleared || matchedIds.includes(item.id)) return;
      Vibration.vibrate(10);
      speak(item.right);
      setSelectedLeft(item);
      if (selectedRight) {
        checkMatchPair(item, selectedRight);
      }
    },
    [matchLevelCleared, matchedIds, selectedRight, checkMatchPair, speak]
  );

  const handleRightMatchTap = useCallback(
    item => {
      if (matchLevelCleared || matchedIds.includes(item.id)) return;
      Vibration.vibrate(10);
      speak(item.right);
      setSelectedRight(item);
      if (selectedLeft) {
        checkMatchPair(selectedLeft, item);
      }
    },
    [matchLevelCleared, matchedIds, selectedLeft, checkMatchPair, speak]
  );

  // ============================================================
  // 3. ANIMAL PUZZLE STATE & LOGIC (2x3 Real Sliding Brain Puzzle)
  // ============================================================
  const [puzzleIndex, setPuzzleIndex] = useState(0);
  const puzzleIndexRef = useRef(0);
  const currentPuzzle = ALL_PUZZLES[puzzleIndex] || ALL_PUZZLES[0];
  const currentPuzzleRef = useRef(currentPuzzle);

  useEffect(() => {
    puzzleIndexRef.current = puzzleIndex;
    currentPuzzleRef.current = ALL_PUZZLES[puzzleIndex] || ALL_PUZZLES[0];
  }, [puzzleIndex]);

  const [puzzleBoard, setPuzzleBoard] = useState(() =>
    generateSolvablePuzzleBoard(ALL_PUZZLES[0].items)
  );
  const [selectedPuzzleTile, setSelectedPuzzleTile] = useState(null);
  const [puzzleMoves, setPuzzleMoves] = useState(0);

  const puzzleBoardRef = useRef(puzzleBoard);
  const puzzleMovesRef = useRef(puzzleMoves);

  useEffect(() => {
    puzzleBoardRef.current = puzzleBoard;
  }, [puzzleBoard]);

  useEffect(() => {
    puzzleMovesRef.current = puzzleMoves;
  }, [puzzleMoves]);

  const puzzleLayout = useMemo(() => {
    // Utilize comfortable screen real estate so cards are large and touch-friendly
    const maxAvailableWidth = width - 16;
    const maxBoardWidth = isTablet ? 560 : Math.min(maxAvailableWidth, 396);
    const boardPadding = isTablet ? 14 : 8;
    const gap = isTablet ? 10 : 8;
    const borderTotal = 7; // borderWidth 3.5 on left + right
    const availableInner = maxBoardWidth - boardPadding * 2 - borderTotal;
    const tileWidth = Math.floor((availableInner - gap * 2) / 3);
    // Explicit boardWidth guarantees buffer so 3 tiles never wrap to next row
    const boardWidth = tileWidth * 3 + gap * 2 + boardPadding * 2 + borderTotal + 4;
    // Generous card height so emoji, name, Hindi, and status pill comfortably fit with zero text overflow
    const tileHeight = Math.floor(tileWidth * 1.34);
    return { boardWidth, boardPadding, gap, tileWidth, tileHeight };
  }, [width, isTablet]);

  const puzzleLayoutRef = useRef(puzzleLayout);
  useEffect(() => {
    puzzleLayoutRef.current = puzzleLayout;
  }, [puzzleLayout]);

  const initPuzzleGame = useCallback(
    (targetIndex = null) => {
      stopAudio();
      isPuzzleSlidingRef.current = false;
      activeGestureRef.current = null;
      setSelectedPuzzleTile(null);

      const nextIndex =
        typeof targetIndex === 'number'
          ? ((targetIndex % ALL_PUZZLES.length) + ALL_PUZZLES.length) % ALL_PUZZLES.length
          : puzzleIndexRef.current;

      puzzleIndexRef.current = nextIndex;
      setPuzzleIndex(nextIndex);
      const targetPuzzle = ALL_PUZZLES[nextIndex];
      currentPuzzleRef.current = targetPuzzle;

      targetPuzzle.items.forEach(a => {
        if (puzzlePanValues[a.id]) {
          puzzlePanValues[a.id].x.setValue(0);
          puzzlePanValues[a.id].y.setValue(0);
        }
      });

      const newBoard = generateSolvablePuzzleBoard(targetPuzzle.items);
      puzzleBoardRef.current = newBoard;
      setPuzzleBoard(newBoard);
      puzzleMovesRef.current = 0;
      setPuzzleMoves(0);
      speak(
        `${targetPuzzle.title} Puzzle! Slide the items into the empty spaces to put them in order 1 to 4!`
      );
    },
    [stopAudio, speak, puzzlePanValues]
  );

  const handleNewShuffle = useCallback(() => {
    const nextIdx = (puzzleIndexRef.current + 1) % ALL_PUZZLES.length;
    initPuzzleGame(nextIdx);
  }, [initPuzzleGame]);

  const triggerBlockedWobble = useCallback(
    index => {
      if (isPuzzleSlidingRef.current) return;
      const piece = puzzleBoardRef.current[index];
      if (!piece) return;

      isPuzzleSlidingRef.current = true;
      Vibration.vibrate(25);
      speak(`${piece.name} is blocked! Find an empty space to slide.`);

      const panX = puzzlePanValues[piece.id].x;
      Animated.sequence([
        Animated.timing(panX, { toValue: 7, duration: 50, useNativeDriver: false }),
        Animated.timing(panX, { toValue: -7, duration: 50, useNativeDriver: false }),
        Animated.timing(panX, { toValue: 4, duration: 40, useNativeDriver: false }),
        Animated.timing(panX, { toValue: 0, duration: 40, useNativeDriver: false }),
      ]).start(() => {
        isPuzzleSlidingRef.current = false;
        setSelectedPuzzleTile(null);
      });
    },
    [puzzlePanValues, speak]
  );

  const executeSlideMove = useCallback(
    (fromIndex, toIndex) => {
      if (isPuzzleSlidingRef.current) return;
      const board = puzzleBoardRef.current;
      const piece = board[fromIndex];
      if (!piece || board[toIndex] !== null) return;
      if (!arePuzzleSlotsAdjacent(fromIndex, toIndex)) return;

      isPuzzleSlidingRef.current = true;
      Vibration.vibrate(15);
      speak(piece.name);

      const { tileWidth, tileHeight, gap } = puzzleLayoutRef.current;
      const stepX = tileWidth + gap;
      const stepY = tileHeight + gap;

      const fromRow = Math.floor(fromIndex / 3);
      const fromCol = fromIndex % 3;
      const toRow = Math.floor(toIndex / 3);
      const toCol = toIndex % 3;
      const targetDx = (toCol - fromCol) * stepX;
      const targetDy = (toRow - fromRow) * stepY;

      const pan = puzzlePanValues[piece.id];
      pan.x.setValue(0);
      pan.y.setValue(0);

      Animated.parallel([
        Animated.timing(pan.x, {
          toValue: targetDx,
          duration: 170,
          useNativeDriver: false,
        }),
        Animated.timing(pan.y, {
          toValue: targetDy,
          duration: 170,
          useNativeDriver: false,
        }),
      ]).start(() => {
        const nextBoard = [...puzzleBoardRef.current];
        nextBoard[toIndex] = nextBoard[fromIndex];
        nextBoard[fromIndex] = null;
        puzzleBoardRef.current = nextBoard;

        pan.x.setValue(0);
        pan.y.setValue(0);

        setPuzzleBoard(nextBoard);
        setSelectedPuzzleTile(null);
        isPuzzleSlidingRef.current = false;
        const nextMoves = puzzleMovesRef.current + 1;
        puzzleMovesRef.current = nextMoves;
        setPuzzleMoves(nextMoves);

        // Immediate check for solved state
        const activeItems = currentPuzzleRef.current.items;
        if (isPuzzleSolvedState(nextBoard, activeItems)) {
          Vibration.vibrate([0, 40, 60, 40]);
          setScore(s => s + 50);
          speak(
            `Hurray! ${currentPuzzleRef.current.title} Puzzle Complete! Super work putting all in order!`
          );
          const currentBadge = currentPuzzleRef.current.badge;
          showCelebrationModal(
            `🧩 ${currentBadge} Complete!`,
            `Well done! You arranged all 4 ${currentPuzzleRef.current.title.toLowerCase()} pieces in order in ${nextMoves} moves!`,
            50,
            () => {
              const nextIdx = (puzzleIndexRef.current + 1) % ALL_PUZZLES.length;
              initPuzzleGame(nextIdx);
            }
          );
        }
      });
    },
    [
      puzzlePanValues,
      speak,
      showCelebrationModal,
      initPuzzleGame,
    ]
  );

  const handleAnimalTilePress = useCallback(
    index => {
      if (isPuzzleSlidingRef.current) return;
      const piece = puzzleBoardRef.current[index];
      if (!piece) return;

      const emptySlots = getAdjacentEmptySlots(puzzleBoardRef.current, index);
      if (emptySlots.length === 0) {
        triggerBlockedWobble(index);
      } else if (emptySlots.length === 1) {
        executeSlideMove(index, emptySlots[0]);
      } else {
        // Has 2 adjacent empty slots: prioritize goal slot if one is its target, else slide to adjacent slot
        const targetEmptySlot = emptySlots.find(s => s === piece.targetIndex);
        if (targetEmptySlot !== undefined) {
          executeSlideMove(index, targetEmptySlot);
        } else {
          executeSlideMove(index, emptySlots[0]);
        }
      }
    },
    [
      executeSlideMove,
      triggerBlockedWobble,
    ]
  );

  const handleEmptySlotPress = useCallback(
    emptyIndex => {
      if (isPuzzleSlidingRef.current) return;
      const board = puzzleBoardRef.current;
      if (board[emptyIndex] !== null) return;

      // Find all adjacent animals
      const adjacentAnimalIndices = [];
      const row = Math.floor(emptyIndex / 3);
      const col = emptyIndex % 3;
      const deltas = [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
      ];
      for (const [dr, dc] of deltas) {
        const nr = row + dr;
        const nc = col + dc;
        if (nr >= 0 && nr < 2 && nc >= 0 && nc < 3) {
          const nIdx = nr * 3 + nc;
          if (board[nIdx] !== null) {
            adjacentAnimalIndices.push(nIdx);
          }
        }
      }

      if (adjacentAnimalIndices.length === 0) return;

      // If an adjacent animal is selected, slide it!
      if (selectedPuzzleTile !== null && adjacentAnimalIndices.includes(selectedPuzzleTile)) {
        executeSlideMove(selectedPuzzleTile, emptyIndex);
        return;
      }

      // Check if any adjacent animal's target index matches this empty slot
      const targetMatch = adjacentAnimalIndices.find(
        idx => board[idx]?.targetIndex === emptyIndex
      );
      if (targetMatch !== undefined) {
        executeSlideMove(targetMatch, emptyIndex);
        return;
      }

      // Otherwise slide the first adjacent animal into this empty slot
      executeSlideMove(adjacentAnimalIndices[0], emptyIndex);
    },
    [selectedPuzzleTile, executeSlideMove]
  );

  // Per-animal PanResponders for tactile 1:1 real-time finger sliding
  const animalPanResponders = useMemo(() => {
    const createResponder = animalId => {
      return PanResponder.create({
        onStartShouldSetPanResponder: () => !isPuzzleSlidingRef.current,
        onMoveShouldSetPanResponder: (_, gesture) => {
          if (isPuzzleSlidingRef.current) return false;
          return Math.abs(gesture.dx) > 3 || Math.abs(gesture.dy) > 3;
        },
        onPanResponderTerminationRequest: () => false,
        onShouldBlockNativeResponder: () => true,

        onPanResponderGrant: () => {
          if (isPuzzleSlidingRef.current) return;
          const board = puzzleBoardRef.current;
          const fromIndex = board.findIndex(p => p?.id === animalId);
          if (fromIndex === -1) return;

          const emptySlots = getAdjacentEmptySlots(board, fromIndex);
          const fromRow = Math.floor(fromIndex / 3);
          const fromCol = fromIndex % 3;

          const allowed = [];
          emptySlots.forEach(toIndex => {
            const toRow = Math.floor(toIndex / 3);
            const toCol = toIndex % 3;
            if (toRow === fromRow && toCol === fromCol + 1) {
              allowed.push({ dir: 'right', axis: 'x', sign: 1, toIndex });
            } else if (toRow === fromRow && toCol === fromCol - 1) {
              allowed.push({ dir: 'left', axis: 'x', sign: -1, toIndex });
            } else if (toCol === fromCol && toRow === fromRow + 1) {
              allowed.push({ dir: 'down', axis: 'y', sign: 1, toIndex });
            } else if (toCol === fromCol && toRow === fromRow - 1) {
              allowed.push({ dir: 'up', axis: 'y', sign: -1, toIndex });
            }
          });

          activeGestureRef.current = {
            animalId,
            fromIndex,
            allowed,
            lockedAxis: null,
            startTime: Date.now(),
            isBlocked: allowed.length === 0,
          };

          setSelectedPuzzleTile(fromIndex);
          Vibration.vibrate(10);
        },

        onPanResponderMove: (_, gestureState) => {
          if (isPuzzleSlidingRef.current) return;
          const gesture = activeGestureRef.current;
          if (!gesture || gesture.animalId !== animalId) return;

          if (gesture.isBlocked) {
            const rx = Math.max(-10, Math.min(10, gestureState.dx * 0.15));
            const ry = Math.max(-10, Math.min(10, gestureState.dy * 0.15));
            puzzlePanValues[animalId].x.setValue(rx);
            puzzlePanValues[animalId].y.setValue(ry);
            return;
          }

          const { tileWidth, tileHeight, gap } = puzzleLayoutRef.current;
          const stepX = tileWidth + gap;
          const stepY = tileHeight + gap;
          const dx = gestureState.dx;
          const dy = gestureState.dy;

          const hasX = gesture.allowed.some(m => m.axis === 'x');
          const hasY = gesture.allowed.some(m => m.axis === 'y');

          if (hasX && hasY) {
            if (!gesture.lockedAxis) {
              if (Math.abs(dx) > 6 || Math.abs(dy) > 6) {
                gesture.lockedAxis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
              }
            }
          } else if (hasX) {
            gesture.lockedAxis = 'x';
          } else if (hasY) {
            gesture.lockedAxis = 'y';
          }

          let finalX = 0;
          let finalY = 0;

          if (gesture.lockedAxis === 'x' || (hasX && !gesture.lockedAxis)) {
            const canRight = gesture.allowed.find(m => m.dir === 'right');
            const canLeft = gesture.allowed.find(m => m.dir === 'left');
            const maxX = canRight ? stepX : 0;
            const minX = canLeft ? -stepX : 0;

            if (dx > maxX) {
              finalX = maxX + (dx - maxX) * 0.15;
            } else if (dx < minX) {
              finalX = minX + (dx - minX) * 0.15;
            } else {
              finalX = dx;
            }
            finalY = Math.max(-8, Math.min(8, dy * 0.1));
          } else if (gesture.lockedAxis === 'y' || (hasY && !gesture.lockedAxis)) {
            const canDown = gesture.allowed.find(m => m.dir === 'down');
            const canUp = gesture.allowed.find(m => m.dir === 'up');
            const maxY = canDown ? stepY : 0;
            const minY = canUp ? -stepY : 0;

            if (dy > maxY) {
              finalY = maxY + (dy - maxY) * 0.15;
            } else if (dy < minY) {
              finalY = minY + (dy - minY) * 0.15;
            } else {
              finalY = dy;
            }
            finalX = Math.max(-8, Math.min(8, dx * 0.1));
          }

          puzzlePanValues[animalId].x.setValue(finalX);
          puzzlePanValues[animalId].y.setValue(finalY);
        },

        onPanResponderRelease: (_, gestureState) => {
          if (isPuzzleSlidingRef.current) return;
          const gesture = activeGestureRef.current;
          if (!gesture || gesture.animalId !== animalId) return;

          const { tileWidth, tileHeight, gap } = puzzleLayoutRef.current;
          const stepX = tileWidth + gap;
          const stepY = tileHeight + gap;
          const dx = gestureState.dx;
          const dy = gestureState.dy;
          const vx = gestureState.vx;
          const vy = gestureState.vy;
          const elapsedTime = Date.now() - gesture.startTime;

          if (gesture.isBlocked) {
            Animated.parallel([
              Animated.timing(puzzlePanValues[animalId].x, { toValue: 0, duration: 80, useNativeDriver: false }),
              Animated.timing(puzzlePanValues[animalId].y, { toValue: 0, duration: 80, useNativeDriver: false }),
            ]).start(() => {
              triggerBlockedWobble(gesture.fromIndex);
            });
            return;
          }

          const isTap = Math.abs(dx) < 10 && Math.abs(dy) < 10 && elapsedTime < 320;
          if (isTap) {
            handleAnimalTilePress(gesture.fromIndex);
            return;
          }

          let chosenMove = null;
          let remainingDistance = 0;
          let targetAnimVal = null;
          let targetEndVal = 0;

          if (gesture.lockedAxis === 'x') {
            const canRight = gesture.allowed.find(m => m.dir === 'right');
            const canLeft = gesture.allowed.find(m => m.dir === 'left');

            if (canRight && (dx > stepX * 0.22 || vx > 0.25)) {
              chosenMove = canRight;
              targetAnimVal = puzzlePanValues[animalId].x;
              targetEndVal = stepX;
              remainingDistance = Math.max(0, stepX - dx);
            } else if (canLeft && (dx < -stepX * 0.22 || vx < -0.25)) {
              chosenMove = canLeft;
              targetAnimVal = puzzlePanValues[animalId].x;
              targetEndVal = -stepX;
              remainingDistance = Math.max(0, Math.abs(-stepX - dx));
            }
          } else if (gesture.lockedAxis === 'y') {
            const canDown = gesture.allowed.find(m => m.dir === 'down');
            const canUp = gesture.allowed.find(m => m.dir === 'up');

            if (canDown && (dy > stepY * 0.22 || vy > 0.25)) {
              chosenMove = canDown;
              targetAnimVal = puzzlePanValues[animalId].y;
              targetEndVal = stepY;
              remainingDistance = Math.max(0, stepY - dy);
            } else if (canUp && (dy < -stepY * 0.22 || vy < -0.25)) {
              chosenMove = canUp;
              targetAnimVal = puzzlePanValues[animalId].y;
              targetEndVal = -stepY;
              remainingDistance = Math.max(0, Math.abs(-stepY - dy));
            }
          }

          if (chosenMove) {
            isPuzzleSlidingRef.current = true;
            Vibration.vibrate(15);
            const piece = puzzleBoardRef.current[gesture.fromIndex];
            if (piece) {
              speak(piece.name);
            }

            const moveDuration = Math.max(
              50,
              Math.min(
                130,
                Math.round(130 * (remainingDistance / (chosenMove.axis === 'x' ? stepX : stepY)))
              )
            );

            const anims = [
              Animated.timing(targetAnimVal, {
                toValue: targetEndVal,
                duration: moveDuration,
                useNativeDriver: false,
              }),
            ];
            if (chosenMove.axis === 'x') {
              anims.push(
                Animated.timing(puzzlePanValues[animalId].y, {
                  toValue: 0,
                  duration: 60,
                  useNativeDriver: false,
                })
              );
            } else {
              anims.push(
                Animated.timing(puzzlePanValues[animalId].x, {
                  toValue: 0,
                  duration: 60,
                  useNativeDriver: false,
                })
              );
            }

            Animated.parallel(anims).start(() => {
              const fromIdx = gesture.fromIndex;
              const toIdx = chosenMove.toIndex;
              const nextBoard = [...puzzleBoardRef.current];
              nextBoard[toIdx] = nextBoard[fromIdx];
              nextBoard[fromIdx] = null;
              puzzleBoardRef.current = nextBoard;

              puzzlePanValues[animalId].x.setValue(0);
              puzzlePanValues[animalId].y.setValue(0);

              setPuzzleBoard(nextBoard);
              setSelectedPuzzleTile(null);
              isPuzzleSlidingRef.current = false;
              const nextMoves = puzzleMovesRef.current + 1;
              puzzleMovesRef.current = nextMoves;
              setPuzzleMoves(nextMoves);

              const activeItems = currentPuzzleRef.current.items;
              if (isPuzzleSolvedState(nextBoard, activeItems)) {
                Vibration.vibrate([0, 40, 60, 40]);
                setScore(s => s + 50);
                speak(
                  `Hurray! ${currentPuzzleRef.current.title} Puzzle Complete! Super work putting all in order!`
                );
                const currentBadge = currentPuzzleRef.current.badge;
                showCelebrationModal(
                  `🧩 ${currentBadge} Complete!`,
                  `Well done! You arranged all 4 ${currentPuzzleRef.current.title.toLowerCase()} pieces in order in ${nextMoves} moves!`,
                  50,
                  () => {
                    const nextIdx = (puzzleIndexRef.current + 1) % ALL_PUZZLES.length;
                    initPuzzleGame(nextIdx);
                  }
                );
              }
            });
          } else {
            Animated.parallel([
              Animated.timing(puzzlePanValues[animalId].x, {
                toValue: 0,
                duration: 120,
                useNativeDriver: false,
              }),
              Animated.timing(puzzlePanValues[animalId].y, {
                toValue: 0,
                duration: 120,
                useNativeDriver: false,
              }),
            ]).start(() => {
              isPuzzleSlidingRef.current = false;
              setSelectedPuzzleTile(null);
            });
          }
        },

        onPanResponderTerminate: () => {
          Animated.parallel([
            Animated.timing(puzzlePanValues[animalId].x, {
              toValue: 0,
              duration: 100,
              useNativeDriver: false,
            }),
            Animated.timing(puzzlePanValues[animalId].y, {
              toValue: 0,
              duration: 100,
              useNativeDriver: false,
            }),
          ]).start(() => {
            isPuzzleSlidingRef.current = false;
            setSelectedPuzzleTile(null);
          });
        },
      });
    };

    const cache = {};
    return new Proxy(cache, {
      get: (target, prop) => {
        if (typeof prop !== 'string') return target[prop];
        if (!target[prop]) {
          target[prop] = createResponder(prop);
        }
        return target[prop];
      },
    });
  }, [
    puzzlePanValues,
    handleAnimalTilePress,
    triggerBlockedWobble,
    speak,
    showCelebrationModal,
    initPuzzleGame,
  ]);

  // ============================================================
  // 4. COUNTING FUN (50 COMPLETE PLAYABLE LEVELS) STATE & LOGIC
  // ============================================================
  const [countingLevel, setCountingLevel] = useState(1);
  const [unlockedCountingLevel, setUnlockedCountingLevel] = useState(1);
  const [completedCountingLevels, setCompletedCountingLevels] = useState([]);
  const [showCountingLevelModal, setShowCountingLevelModal] = useState(false);
  const [countingLevelCleared, setCountingLevelCleared] = useState(false);
  const [tappedCountingItems, setTappedCountingItems] = useState(new Set());
  const [wrongCountingOptions, setWrongCountingOptions] = useState(new Set());
  const [showWrongCountingModal, setShowWrongCountingModal] = useState(false);
  const [wobblingCountingOpt, setWobblingCountingOpt] = useState(null);
  const countingNavigatingRef = useRef(false);
  const wrongCountingModalTimerRef = useRef(null);
  const wrongModalScaleAnim = useRef(new Animated.Value(0)).current;
  const countOptionWobbleAnim = useRef(new Animated.Value(0)).current;

  const closeWrongCountingModal = useCallback(() => {
    if (wrongCountingModalTimerRef.current) {
      clearTimeout(wrongCountingModalTimerRef.current);
      wrongCountingModalTimerRef.current = null;
    }
    setShowWrongCountingModal(false);
  }, []);

  // Load persisted counting level progress on mount
  useEffect(() => {
    let isMounted = true;
    const loadCountingProgress = async () => {
      try {
        const stored = await safeStorage.getItem(COUNTING_PROGRESS_STORAGE_KEY);
        if (stored && isMounted) {
          const data = JSON.parse(stored);
          if (data && typeof data.unlockedLevel === 'number') {
            const unlocked = Math.max(1, Math.min(50, data.unlockedLevel));
            setUnlockedCountingLevel(unlocked);
            if (Array.isArray(data.completedLevels)) {
              setCompletedCountingLevels(data.completedLevels);
            }
            if (typeof data.currentLevel === 'number') {
              const current = Math.max(1, Math.min(unlocked, data.currentLevel));
              setCountingLevel(current);
            }
          }
        }
      } catch (_) {}
    };
    loadCountingProgress();
    return () => {
      isMounted = false;
      if (wrongCountingModalTimerRef.current) {
        clearTimeout(wrongCountingModalTimerRef.current);
      }
    };
  }, []);

  const persistCountingProgress = useCallback(async (unlocked, completed, current) => {
    try {
      await safeStorage.setItem(
        COUNTING_PROGRESS_STORAGE_KEY,
        JSON.stringify({
          unlockedLevel: unlocked,
          completedLevels: completed,
          currentLevel: current,
        })
      );
    } catch (_) {}
  }, []);

  const loadCountingLevel = useCallback(
    (lvlNum, announce = true) => {
      stopAudio();
      closeWrongCountingModal();
      setWrongCountingOptions(new Set());
      const target = Math.max(1, Math.min(50, lvlNum));
      setCountingLevel(target);
      setCountingLevelCleared(false);
      setTappedCountingItems(new Set());
      countingNavigatingRef.current = false;

      const lvlData = COUNTING_LEVELS[target - 1] || COUNTING_LEVELS[0];
      if (announce) {
        speak(`${lvlData.prompt} ${lvlData.clue || ''}`);
      }
    },
    [stopAudio, speak, closeWrongCountingModal]
  );

  const handleCountingNextLevel = useCallback(() => {
    if (countingNavigatingRef.current) return;
    if (countingLevel >= 50) return; // Do not navigate to 51
    if (countingLevel + 1 > unlockedCountingLevel && !countingLevelCleared) return;

    countingNavigatingRef.current = true;
    Vibration.vibrate(10);
    loadCountingLevel(countingLevel + 1);
    setTimeout(() => {
      countingNavigatingRef.current = false;
    }, 350);
  }, [countingLevel, unlockedCountingLevel, countingLevelCleared, loadCountingLevel]);

  const handleCountingPrevLevel = useCallback(() => {
    if (countingNavigatingRef.current) return;
    if (countingLevel <= 1) return;

    countingNavigatingRef.current = true;
    Vibration.vibrate(10);
    loadCountingLevel(countingLevel - 1);
    setTimeout(() => {
      countingNavigatingRef.current = false;
    }, 350);
  }, [countingLevel, loadCountingLevel]);

  const handleCountingSelectLevelFromModal = useCallback(
    lvl => {
      if (lvl > unlockedCountingLevel) {
        Vibration.vibrate(30);
        speak(`Level ${lvl} is locked! Complete previous levels to unlock!`);
        return;
      }
      setShowCountingLevelModal(false);
      loadCountingLevel(lvl);
    },
    [unlockedCountingLevel, loadCountingLevel, speak]
  );

  const handleCountItemTap = useCallback(
    itemIdx => {
      Vibration.vibrate(10);
      setTappedCountingItems(prev => {
        const next = new Set(prev);
        if (next.has(itemIdx)) {
          next.delete(itemIdx);
        } else {
          next.add(itemIdx);
        }
        const currentCount = next.size;
        speak(`${currentCount}`);
        return next;
      });
    },
    [speak]
  );

  const handleCountAnswerTap = useCallback(
    selectedOpt => {
      if (countingLevelCleared) return;
      const lvlData = COUNTING_LEVELS[countingLevel - 1] || COUNTING_LEVELS[0];

      if (selectedOpt === lvlData.count) {
        // Correct answer!
        closeWrongCountingModal();
        setWrongCountingOptions(new Set());
        Vibration.vibrate([0, 30, 40, 30]);
        setScore(s => s + 10);
        setCountingLevelCleared(true);

        const nextCompleted = completedCountingLevels.includes(countingLevel)
          ? completedCountingLevels
          : [...completedCountingLevels, countingLevel];
        const nextUnlocked = countingLevel >= 50 ? 50 : Math.max(unlockedCountingLevel, countingLevel + 1);

        setCompletedCountingLevels(nextCompleted);
        setUnlockedCountingLevel(nextUnlocked);
        persistCountingProgress(nextUnlocked, nextCompleted, countingLevel);

        if (countingLevel >= 50) {
          // Special Level 50 celebration!
          speak(`Incredible! You counted all 15 Royal Crowns and completed all 50 levels of Counting Fun! You are a Super Math Champion!`);
          showCelebrationModal(
            '👑 Master Math Champion! 🏆',
            'Spectacular achievement! You completed all 50 levels of Counting Fun! 🌟🎉⭐',
            50,
            () => loadCountingLevel(50, false)
          );
        } else {
          speak(`Wonderful! There are ${lvlData.count} ${lvlData.item.name}! Level ${countingLevel} complete!`);
        }
      } else {
        // Incorrect answer: button turns red & popup modal shows "Wrong! Pick correct option!"
        Vibration.vibrate([0, 45, 30, 45]);
        setWrongCountingOptions(prev => new Set(prev).add(selectedOpt));
        setWobblingCountingOpt(selectedOpt);
        countOptionWobbleAnim.setValue(0);
        Animated.sequence([
          Animated.timing(countOptionWobbleAnim, { toValue: -6, duration: 40, useNativeDriver: true }),
          Animated.timing(countOptionWobbleAnim, { toValue: 6, duration: 40, useNativeDriver: true }),
          Animated.timing(countOptionWobbleAnim, { toValue: -4, duration: 35, useNativeDriver: true }),
          Animated.timing(countOptionWobbleAnim, { toValue: 4, duration: 35, useNativeDriver: true }),
          Animated.timing(countOptionWobbleAnim, { toValue: 0, duration: 30, useNativeDriver: true }),
        ]).start(() => {
          setWobblingCountingOpt(null);
        });

        setShowWrongCountingModal(true);
        wrongModalScaleAnim.setValue(0);
        Animated.spring(wrongModalScaleAnim, {
          toValue: 1,
          friction: 6,
          tension: 90,
          useNativeDriver: true,
        }).start();

        speak('Wrong! Pick the correct option!');

        if (wrongCountingModalTimerRef.current) {
          clearTimeout(wrongCountingModalTimerRef.current);
        }
        wrongCountingModalTimerRef.current = setTimeout(() => {
          setShowWrongCountingModal(false);
        }, 2200);
      }
    },
    [
      countingLevel,
      countingLevelCleared,
      completedCountingLevels,
      unlockedCountingLevel,
      persistCountingProgress,
      speak,
      showCelebrationModal,
      loadCountingLevel,
      closeWrongCountingModal,
      countOptionWobbleAnim,
      wrongModalScaleAnim,
    ]
  );

  // ============================================================
  // 5. BALLOON POP (INFINITE SAME-COLOUR MATCHING) STATE & LOGIC
  // ============================================================
  const [balloons, setBalloons] = useState(() => generateSolvableBalloonBoard());
  const balloonsRef = useRef(balloons);
  useEffect(() => {
    balloonsRef.current = balloons;
  }, [balloons]);

  const [balloonScore, setBalloonScore] = useState(0);
  const [balloonComboNotice, setBalloonComboNotice] = useState('');
  const [wobblingBalloonIndex, setWobblingBalloonIndex] = useState(null);
  const poppingIndicesRef = useRef(new Set());
  const balloonNoticeTimerRef = useRef(null);
  const balloonWobbleAnim = useRef(new Animated.Value(0)).current;

  const initBalloonGame = useCallback(
    (resetScore = false) => {
      stopAudio();
      poppingIndicesRef.current.clear();
      if (balloonNoticeTimerRef.current) {
        clearTimeout(balloonNoticeTimerRef.current);
      }
      if (resetScore) {
        setBalloonScore(0);
        setBalloonComboNotice('');
      } else {
        setBalloonComboNotice('Board Shuffled! 🔀');
        balloonNoticeTimerRef.current = setTimeout(() => {
          setBalloonComboNotice('');
        }, 1500);
      }
      const newBoard = generateSolvableBalloonBoard();
      balloonsRef.current = newBoard;
      setBalloons(newBoard);
      speak('Balloon Pop! Match and pop connected balloons of the same colour!');
    },
    [stopAudio, speak]
  );

  const handleBalloonTap = useCallback(
    index => {
      // Block taps on slots actively animating / popping
      if (poppingIndicesRef.current.has(index)) return;

      const currentBoard = balloonsRef.current || balloons;
      const b = currentBoard[index];
      if (!b || b.popped) return;

      // Identify the group of balloons connected to that balloon horizontally or vertically using the same colour
      // Strictly orthogonal adjacency: up, down, left, right (never diagonally, never separated)
      const group = getConnectedBalloonGroup(
        currentBoard,
        index,
        BALLOON_GRID_ROWS,
        BALLOON_GRID_COLS
      );

      // RULE: Pop balloons only when the connected group contains at least 2 balloons.
      // If only one balloon is present (or no connected same-colored partner), do NOT pop it.
      // Keep it on the screen and provide appropriate feedback.
      if (!group || group.length < 2) {
        setWobblingBalloonIndex(index);
        Vibration.vibrate(12);
        setBalloonComboNotice('⚠️ Connect 2 or more same-colour balloons! 🎈');
        if (balloonNoticeTimerRef.current) {
          clearTimeout(balloonNoticeTimerRef.current);
        }
        balloonNoticeTimerRef.current = setTimeout(() => {
          setBalloonComboNotice('');
        }, 1500);

        balloonWobbleAnim.setValue(0);
        Animated.sequence([
          Animated.timing(balloonWobbleAnim, { toValue: -6, duration: 45, useNativeDriver: true }),
          Animated.timing(balloonWobbleAnim, { toValue: 6, duration: 45, useNativeDriver: true }),
          Animated.timing(balloonWobbleAnim, { toValue: -4, duration: 40, useNativeDriver: true }),
          Animated.timing(balloonWobbleAnim, { toValue: 4, duration: 40, useNativeDriver: true }),
          Animated.timing(balloonWobbleAnim, { toValue: 0, duration: 35, useNativeDriver: true }),
        ]).start(() => {
          setWobblingBalloonIndex(null);
        });
        return;
      }

      // Mark all balloons in this connected group as actively popping to prevent duplicate triggers
      group.forEach(idx => poppingIndicesRef.current.add(idx));

      // Realistic acoustic balloon burst sound effect instantly on valid group pop
      try {
        SoundHelper?.playPopSound?.();
      } catch (_) {}
      try {
        Vibration.vibrate(15);
      } catch (_) {}

      const pointsEarned = group.length;
      setBalloonScore(s => s + pointsEarned);
      setScore(s => s + pointsEarned);

      // Dynamic feedback banner based on connected group size (pairs of 2, 3, 4, 5+)
      let comboMsg = `+${pointsEarned} ${b.colorName} Balloons Popped! 🎉`;
      if (group.length === 2) {
        comboMsg = `+2 ${b.colorName} Pair Popped! 🎈`;
      } else if (group.length === 3) {
        comboMsg = `+3 ${b.colorName} Trio Popped! ⭐`;
      } else if (group.length === 4) {
        comboMsg = `+4 ${b.colorName} Quad Pop! 🎉`;
      } else if (group.length >= 5) {
        comboMsg = `+${pointsEarned} ${b.colorName} Mega Pop! 👑`;
      }

      setBalloonComboNotice(comboMsg);
      if (balloonNoticeTimerRef.current) {
        clearTimeout(balloonNoticeTimerRef.current);
      }
      balloonNoticeTimerRef.current = setTimeout(() => {
        setBalloonComboNotice('');
      }, 1800);

      // Mark matched balloons as popped for smooth pop animation
      const poppingBoard = currentBoard.map((item, idx) =>
        group.includes(idx) ? { ...item, popped: true } : item
      );
      balloonsRef.current = poppingBoard;
      setBalloons(poppingBoard);

      // Refill popped slots with newly generated connected same-colour balloons
      setTimeout(() => {
        group.forEach(idx => poppingIndicesRef.current.delete(idx));
        setBalloons(curr => {
          const nextBoard = refillPoppedBalloonSlots(
            curr,
            group,
            BALLOON_GRID_ROWS,
            BALLOON_GRID_COLS
          );
          balloonsRef.current = nextBoard;
          return nextBoard;
        });
      }, 350);
    },
    [balloons, balloonWobbleAnim]
  );

  // ============================================================
  // 6. SHAPE & COLOURS (50 COMPLETE PLAYABLE LEVELS)
  // ============================================================
  const [shapesLevel, setShapesLevel] = useState(1);
  const [unlockedShapesLevel, setUnlockedShapesLevel] = useState(1);
  const [completedShapesLevels, setCompletedShapesLevels] = useState([]);
  const [showShapesLevelModal, setShowShapesLevelModal] = useState(false);
  const [shapesLevelCleared, setShapesLevelCleared] = useState(false);
  const [shapesWobbleChoiceId, setShapesWobbleChoiceId] = useState(null);
  const shapesNavigatingRef = useRef(false);
  const shapesChoiceWobbleAnim = useRef(new Animated.Value(0)).current;

  // Load persisted level progress on mount
  useEffect(() => {
    let isMounted = true;
    const loadShapesProgress = async () => {
      try {
        const stored = await safeStorage.getItem(SHAPES_PROGRESS_STORAGE_KEY);
        if (stored && isMounted) {
          const data = JSON.parse(stored);
          if (data && typeof data.unlockedLevel === 'number') {
            const unlocked = Math.max(1, Math.min(50, data.unlockedLevel));
            setUnlockedShapesLevel(unlocked);
            if (Array.isArray(data.completedLevels)) {
              setCompletedShapesLevels(data.completedLevels);
            }
            if (typeof data.currentLevel === 'number') {
              const current = Math.max(1, Math.min(unlocked, data.currentLevel));
              setShapesLevel(current);
            }
          }
        }
      } catch (_) {}
    };
    loadShapesProgress();
    return () => {
      isMounted = false;
    };
  }, []);

  const persistShapesProgress = useCallback(async (unlocked, completed, current) => {
    try {
      await safeStorage.setItem(
        SHAPES_PROGRESS_STORAGE_KEY,
        JSON.stringify({
          unlockedLevel: unlocked,
          completedLevels: completed,
          currentLevel: current,
        })
      );
    } catch (_) {}
  }, []);

  const loadShapesLevel = useCallback(
    (lvlNum, announce = true) => {
      stopAudio();
      const target = Math.max(1, Math.min(50, lvlNum));
      setShapesLevel(target);
      setShapesLevelCleared(false);
      setShapesWobbleChoiceId(null);
      shapesNavigatingRef.current = false;

      const lvlData = SHAPES_COLOR_LEVELS[target - 1] || SHAPES_COLOR_LEVELS[0];
      if (announce) {
        speak(`${lvlData.prompt} ${lvlData.clue || ''}`);
      }
    },
    [stopAudio, speak]
  );

  const handleShapesNextLevel = useCallback(() => {
    if (shapesNavigatingRef.current) return;
    if (shapesLevel >= 50) return; // Never navigate to 51
    if (shapesLevel + 1 > unlockedShapesLevel && !shapesLevelCleared) return;

    shapesNavigatingRef.current = true;
    Vibration.vibrate(10);
    loadShapesLevel(shapesLevel + 1);
    setTimeout(() => {
      shapesNavigatingRef.current = false;
    }, 350);
  }, [shapesLevel, unlockedShapesLevel, shapesLevelCleared, loadShapesLevel]);

  const handleShapesPrevLevel = useCallback(() => {
    if (shapesNavigatingRef.current) return;
    if (shapesLevel <= 1) return;

    shapesNavigatingRef.current = true;
    Vibration.vibrate(10);
    loadShapesLevel(shapesLevel - 1);
    setTimeout(() => {
      shapesNavigatingRef.current = false;
    }, 350);
  }, [shapesLevel, loadShapesLevel]);

  const handleShapesSelectLevelFromModal = useCallback(
    lvl => {
      if (lvl > unlockedShapesLevel) {
        Vibration.vibrate(30);
        speak(`Level ${lvl} is locked! Complete previous levels to unlock!`);
        return;
      }
      setShowShapesLevelModal(false);
      loadShapesLevel(lvl);
    },
    [unlockedShapesLevel, loadShapesLevel, speak]
  );

  const handleShapeSelect = useCallback(
    item => {
      if (shapesLevelCleared) return;
      const currentLevelData = SHAPES_COLOR_LEVELS[shapesLevel - 1] || SHAPES_COLOR_LEVELS[0];
      const target = currentLevelData.target;

      Vibration.vibrate(10);
      if (item.id === target.id) {
        // Correct answer!
        Vibration.vibrate([0, 30, 40, 30]);
        const earnedStars = 10;
        setScore(s => s + earnedStars);
        setShapesLevelCleared(true);

        const nextCompleted = completedShapesLevels.includes(shapesLevel)
          ? completedShapesLevels
          : [...completedShapesLevels, shapesLevel];
        const nextUnlocked = shapesLevel >= 50 ? 50 : Math.max(unlockedShapesLevel, shapesLevel + 1);

        setCompletedShapesLevels(nextCompleted);
        setUnlockedShapesLevel(nextUnlocked);
        persistShapesProgress(nextUnlocked, nextCompleted, shapesLevel);

        if (shapesLevel >= 50) {
          // Level 50 Grand Finale celebration (do not advance to 51)
          speak('Incredible! You completed all 50 levels of Shapes and Colours! You are the Grand Champion!');
          showCelebrationModal(
            '👑 Grand Champion! 🏆',
            'Spectacular achievement! You completed all 50 levels of Shapes & Colours! 🌈🎨⭐',
            50,
            () => loadShapesLevel(50, false)
          );
        } else {
          speak(`Awesome! That is the ${item.color} ${item.shape}! Level ${shapesLevel} completed!`);
        }
      } else {
        // Incorrect choice - gentle visual wobble & helpful voice hint
        Vibration.vibrate(40);
        setShapesWobbleChoiceId(item.id);
        shapesChoiceWobbleAnim.setValue(0);
        Animated.sequence([
          Animated.timing(shapesChoiceWobbleAnim, { toValue: -8, duration: 45, useNativeDriver: true }),
          Animated.timing(shapesChoiceWobbleAnim, { toValue: 8, duration: 45, useNativeDriver: true }),
          Animated.timing(shapesChoiceWobbleAnim, { toValue: -5, duration: 40, useNativeDriver: true }),
          Animated.timing(shapesChoiceWobbleAnim, { toValue: 5, duration: 40, useNativeDriver: true }),
          Animated.timing(shapesChoiceWobbleAnim, { toValue: 0, duration: 35, useNativeDriver: true }),
        ]).start(() => {
          setShapesWobbleChoiceId(null);
        });

        speak(`That is a ${item.color} ${item.shape}! Find the ${target.color} ${target.shape}!`);
      }
    },
    [
      shapesLevel,
      shapesLevelCleared,
      completedShapesLevels,
      unlockedShapesLevel,
      persistShapesProgress,
      speak,
      showCelebrationModal,
      loadShapesLevel,
      shapesChoiceWobbleAnim,
    ]
  );

  // ============================================================
  // GAME SELECTION & MENU NAVIGATION
  // ============================================================
  const handleSelectGame = useCallback(
    gameId => {
      stopAudio();
      Vibration.vibrate(10);
      setActiveGame(gameId);

      if (gameId === 'memory') loadMemoryLevel(memoryLevel);
      if (gameId === 'match') loadMatchLevel(matchLevel);
      if (gameId === 'puzzle') initPuzzleGame();
      if (gameId === 'counting') loadCountingLevel(countingLevel);
      if (gameId === 'balloon') initBalloonGame(true);
      if (gameId === 'shapes') loadShapesLevel(shapesLevel);
    },
    [
      stopAudio,
      loadMemoryLevel,
      memoryLevel,
      loadMatchLevel,
      matchLevel,
      initPuzzleGame,
      loadCountingLevel,
      countingLevel,
      initBalloonGame,
      loadShapesLevel,
      shapesLevel,
    ]
  );

  useEffect(() => {
    if (initialGame && !didAutoLaunchRef.current) {
      didAutoLaunchRef.current = true;
      handleSelectGame(initialGame);
    }
  }, [initialGame, handleSelectGame]);

  const handleBack = useCallback(() => {
    stopAudio();
    Vibration.vibrate(10);
    if (onExitToHomeGames) {
      onExitToHomeGames();
      return;
    }
    if (activeGame !== 'menu') {
      setActiveGame('menu');
    } else {
      navigation.goBack();
    }
  }, [activeGame, navigation, stopAudio, onExitToHomeGames]);

  const handleRepeatVoice = useCallback(
    (force = false) => {
      if (!force && !isSoundEnabledRef.current) return;
      Vibration.vibrate(10);
      let message = '';
      if (activeGame === 'memory') {
        const curLvl = MEMORY_LEVELS[memoryLevel - 1] || MEMORY_LEVELS[0];
        message = `${curLvl.prompt} ${curLvl.clue || ''}`;
      } else if (activeGame === 'match') {
        const curLvl = PICTURE_MATCH_LEVELS[matchLevel - 1] || PICTURE_MATCH_LEVELS[0];
        message = `${curLvl.prompt} ${curLvl.clue || ''}`;
      } else if (activeGame === 'puzzle') {
        message = 'Animal Sliding Puzzle! Slide the animals into the empty spaces to arrange them in order 1 to 4!';
      } else if (activeGame === 'counting') {
        const curLvl = COUNTING_LEVELS[countingLevel - 1] || COUNTING_LEVELS[0];
        message = `${curLvl.prompt} ${curLvl.clue || ''}`;
      } else if (activeGame === 'balloon') {
        message = 'BALLOON POP! Tap 2 or more connected balloons of the same colour to pop them!';
      } else if (activeGame === 'shapes') {
        const currentData = SHAPES_COLOR_LEVELS[shapesLevel - 1] || SHAPES_COLOR_LEVELS[0];
        message = `${currentData.prompt} ${currentData.clue || ''}`;
      } else {
        message = 'Welcome to Games! Tap any fun game to play and earn golden stars!';
      }
      SoundHelper.speak(message);
    },
    [activeGame, memoryLevel, matchLevel, countingLevel, shapesLevel]
  );

  // Toggle Sound ON / OFF
  const toggleSound = useCallback(() => {
    Vibration.vibrate(10);
    setIsSoundEnabled((prev) => {
      const next = !prev;
      isSoundEnabledRef.current = next;
      try {
        safeStorage.setItem(SOUND_STORAGE_KEY, JSON.stringify(next));
      } catch (_) { }
      if (!next) {
        stopAudio();
      } else {
        handleRepeatVoice(true);
      }
      return next;
    });
  }, [stopAudio, handleRepeatVoice]);

  // Current active game object
  const currentGameObj = useMemo(
    () => GAME_LIST.find(g => g.id === activeGame),
    [activeGame]
  );

  // ============================================================
  // RENDER: MEMORY MATCH (20 COMPLETE PLAYABLE LEVELS)
  // ============================================================
  const renderMemoryGame = () => {
    const currentData = MEMORY_LEVELS[memoryLevel - 1] || MEMORY_LEVELS[0];
    const isLevel20 = memoryLevel >= 20;
    const progressPercent = Math.min(100, Math.round((completedMemoryLevels.length / 20) * 100));
    const totalPairs = currentData.pairs.length;
    const totalCards = totalPairs * 2;

    // Dynamic responsive card sizing:
    // 4 cards (2 pairs): 2 cols -> large chunky cards
    // 6 cards (3 pairs): 3 cols -> medium cards
    // 8 cards (4 pairs): 4 cols -> comfortable cards
    // 10 cards (5 pairs): 4 cols -> well spaced
    // 12 cards (6 pairs): 4 cols x 3 rows -> neat grid
    let cardWidth = isTablet ? 110 : (width - 56) / 3;
    let cardHeight = cardWidth * 1.15;
    let emojiSize = isTablet ? 56 : 42;

    if (totalCards <= 4) {
      cardWidth = isTablet ? 160 : Math.min(145, (width - 64) / 2);
      cardHeight = cardWidth * 1.1;
      emojiSize = isTablet ? 72 : 56;
    } else if (totalCards <= 6) {
      cardWidth = isTablet ? 135 : (width - 60) / 3;
      cardHeight = cardWidth * 1.15;
      emojiSize = isTablet ? 60 : 46;
    } else if (totalCards <= 8) {
      cardWidth = isTablet ? 120 : (width - 68) / 4;
      cardHeight = cardWidth * 1.18;
      emojiSize = isTablet ? 50 : 38;
    } else if (totalCards <= 10) {
      cardWidth = isTablet ? 115 : (width - 68) / 4;
      cardHeight = cardWidth * 1.16;
      emojiSize = isTablet ? 48 : 36;
    } else {
      cardWidth = isTablet ? 110 : (width - 68) / 4;
      cardHeight = cardWidth * 1.15;
      emojiSize = isTablet ? 46 : 34;
    }

    return (
      <View style={styles.gameWrapper}>
        {/* Header with Level Badge, Tier Badge, and Golden Stars */}
        <View style={styles.memoryHeaderCard}>
          <View style={styles.memoryTopRow}>
            <View style={styles.memoryLevelBadge}>
              <Text style={styles.memoryLevelBadgeText}>LEVEL {memoryLevel} / 20</Text>
            </View>
            <View style={styles.memoryTierBadge}>
              <Text style={styles.memoryTierBadgeText} numberOfLines={1}>
                {currentData.tierName}
              </Text>
            </View>
            <View style={styles.memoryStarsBadge}>
              <Text style={styles.memoryStarsBadgeText}>⭐ {score}</Text>
            </View>
          </View>

          {/* Progress Bar */}
          <View style={styles.memoryProgressContainer}>
            <View style={styles.memoryProgressBarTrack}>
              <View style={[styles.memoryProgressBarFill, { width: `${progressPercent}%` }]} />
            </View>
            <Text style={styles.memoryProgressText}>
              {completedMemoryLevels.length} of 20 Completed ({progressPercent}%)
            </Text>
          </View>

          {/* Level Prompt */}
          <View style={styles.memoryPromptBox}>
            <Text style={styles.memoryPromptText}>{currentData.title} • {currentData.prompt}</Text>
            <Text style={styles.memoryHindiPromptText}>{currentData.hindiTitle} • {currentData.hindiPrompt}</Text>
            {!!currentData.clue && (
              <View style={styles.memoryCluePill}>
                <Text style={styles.memoryClueText}>💡 {currentData.clue}</Text>
              </View>
            )}
          </View>
        </View>

        {/* Moves & Pairs Counters + Peek Hint Button + Voice Hint */}
        <View style={styles.gameInfoCard}>
          <View style={styles.statsPillRow}>
            <View style={styles.statPill}>
              <Text style={styles.statPillLabel}>Moves: </Text>
              <Text style={styles.statPillValue}>{memoryMoves}</Text>
            </View>
            <View style={styles.statPill}>
              <Text style={styles.statPillLabel}>Pairs: </Text>
              <Text style={styles.statPillValue}>
                {memoryMatched.length}/{totalPairs}
              </Text>
            </View>
          </View>

          <View style={{ flexDirection: 'row', gap: 5, width: '100%' }}>
            <TouchableOpacity
              onPress={handleMemoryVoiceHint}
              style={[
                styles.howToPlayAudioBtn,
                !isSoundEnabled && styles.howToPlayAudioBtnMuted,
                { flex: 1, paddingVertical: 9, paddingHorizontal: 12, justifyContent: 'center' },
              ]}
              activeOpacity={0.7}
            >
              <Icon
                name={isSoundEnabled ? 'volume-medium' : 'volume-mute'}
                size={16}
                color={isSoundEnabled ? '#B45309' : '#DC2626'}
                style={styles.btnIconSpacing}
              />
              <Text
                style={[
                  styles.howToPlayAudioText,
                  !isSoundEnabled && styles.howToPlayAudioTextMuted,
                ]}
              >
                {isSoundEnabled ? 'Listen' : 'Muted'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.peekHintBtn,
                (isPeeking || memoryLevelCleared) && styles.peekHintBtnDisabled,
                { flex: 1.1, paddingVertical: 9, paddingHorizontal: 12, justifyContent: 'center', marginTop: 0 },
              ]}
              onPress={handlePeekHint}
              disabled={isPeeking || memoryLevelCleared}
              activeOpacity={0.8}
            >
              <Icon name="eye-outline" size={16} color="#FFFFFF" style={styles.btnIconSpacing} />
              <Text style={styles.peekHintBtnText}>
                {isPeeking ? 'Peeking... 👀' : 'Peek 👁️'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Arena / Cards Grid */}
        <LinearGradient
          colors={['#F5F3FF', '#EDE9FE', '#DDD6FE']}
          style={styles.memoryArenaGradient}
        >
          <View style={styles.memoryArenaHeaderRow}>
            <Text style={styles.memoryArenaCategoryBadge}>
              🧠 {currentData.title.toUpperCase()}
            </Text>
            <Text style={styles.memoryArenaTappedCount}>
              Matched: {memoryMatched.length}/{totalPairs} Pairs
            </Text>
          </View>

          <View style={styles.memoryGrid}>
            {memoryDeck.map((card, index) => {
              const isRevealed = card.flipped || card.matched || isPeeking;
              return (
                <TouchableOpacity
                  key={card.cardId}
                  activeOpacity={0.8}
                  onPress={() => handleMemoryCardTap(index)}
                  disabled={isRevealed || isPeeking || memoryLevelCleared}
                  style={[
                    styles.memoryCardBase,
                    {
                      width: cardWidth,
                      height: cardHeight,
                      backgroundColor: card.bg || '#FFFFFF',
                    },
                    isRevealed && styles.memoryCardRevealed,
                    card.matched && styles.memoryCardMatched,
                  ]}
                >
                  {isRevealed ? (
                    <View style={styles.memoryCardFront}>
                      <Text style={[styles.memoryCardEmoji, { fontSize: emojiSize }]}>
                        {card.emoji}
                      </Text>
                      <Text style={styles.memoryCardLabel} numberOfLines={1}>
                        {card.name}
                      </Text>
                      {!!card.hindi && (
                        <Text style={styles.memoryCardHindiLabel} numberOfLines={1}>
                          {card.hindi}
                        </Text>
                      )}
                      {card.matched && (
                        <View style={styles.memoryCardCheckBadge}>
                          <Text style={styles.memoryCardCheckText}>✓</Text>
                        </View>
                      )}
                    </View>
                  ) : (
                    <LinearGradient
                      colors={['#8B5CF6', '#6D28D9']}
                      style={styles.memoryCardBackGradient}
                    >
                      <Icon name="help" size={Math.round(emojiSize * 0.65)} color="#FFFFFF" />
                      <Text style={styles.memoryCardBackStar}>⭐</Text>
                    </LinearGradient>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </LinearGradient>

        {/* Level Cleared Banner & Actions */}
        {memoryLevelCleared && (
          <View style={styles.memorySuccessCard}>
            <LinearGradient colors={['#10B981', '#059669']} style={styles.memorySuccessGradient}>
              <Text style={styles.memorySuccessEmoji}>
                {isLevel20 ? '👑🧠🏆' : '🎉⭐🎊'}
              </Text>
              <Text style={styles.memorySuccessTitle}>
                {isLevel20 ? 'ALL 20 MEMORY LEVELS MASTERED!' : `Level ${memoryLevel} Complete!`}
              </Text>
              <Text style={styles.memorySuccessSub}>
                {isLevel20
                  ? 'Spectacular! You are the Super Memory Master of KahaniLand!'
                  : `You matched all ${totalPairs} twin pairs in ${memoryMoves} moves! +50 Stars ⭐`}
              </Text>

              <View style={styles.memorySuccessBtnRow}>
                {!isLevel20 ? (
                  <TouchableOpacity
                    style={styles.memorySuccessNextBtn}
                    onPress={handleMemoryNextLevel}
                    activeOpacity={0.8}
                  >
                    <LinearGradient
                      colors={['#FEF08A', '#FACC15']}
                      style={styles.memorySuccessNextGradient}
                    >
                      <Text style={styles.memorySuccessNextText}>
                        Next Level {memoryLevel + 1} ▶
                      </Text>
                    </LinearGradient>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    style={styles.memorySuccessNextBtn}
                    onPress={() => setShowMemoryLevelModal(true)}
                    activeOpacity={0.8}
                  >
                    <LinearGradient
                      colors={['#FEF08A', '#FACC15']}
                      style={styles.memorySuccessNextGradient}
                    >
                      <Text style={styles.memorySuccessNextText}>All 20 Levels 🗂️</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                )}

                <TouchableOpacity
                  style={styles.memorySuccessReplayBtn}
                  onPress={() => loadMemoryLevel(memoryLevel)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.memorySuccessReplayText}>Replay 🔄</Text>
                </TouchableOpacity>
              </View>
            </LinearGradient>
          </View>
        )}

        {/* Level Navigation Toolbar */}
        <View style={styles.memoryNavBar}>
          {/* Previous Level Button */}
          <TouchableOpacity
            style={[
              styles.memoryNavBtn,
              memoryLevel <= 1 && styles.memoryNavBtnDisabled,
            ]}
            onPress={handleMemoryPrevLevel}
            disabled={memoryLevel <= 1}
            activeOpacity={0.8}
          >
            <Icon
              name="chevron-back"
              size={18}
              color={memoryLevel <= 1 ? '#94A3B8' : '#7C3AED'}
              style={styles.btnIconSpacing}
            />
            <Text
              style={[
                styles.memoryNavBtnText,
                memoryLevel <= 1 && styles.memoryNavBtnTextDisabled,
              ]}
            >
              Prev
            </Text>
          </TouchableOpacity>

          {/* All Levels Button */}
          <TouchableOpacity
            style={styles.memoryNavBtnCenter}
            onPress={() => {
              Vibration.vibrate(10);
              setShowMemoryLevelModal(true);
            }}
            activeOpacity={0.8}
          >
            <Icon name="grid-outline" size={18} color="#7C3AED" style={styles.btnIconSpacing} />
            <Text style={styles.memoryNavBtnCenterText}>All Levels 🗂️</Text>
          </TouchableOpacity>

          {/* Replay Current Level */}
          <TouchableOpacity
            style={styles.memoryNavBtnReplay}
            onPress={() => {
              Vibration.vibrate(10);
              loadMemoryLevel(memoryLevel);
            }}
            activeOpacity={0.8}
          >
            <Icon name="refresh" size={18} color="#6D28D9" style={styles.btnIconSpacing} />
            <Text style={styles.memoryNavBtnReplayText}>Replay</Text>
          </TouchableOpacity>

          {/* Next Level Button */}
          {!isLevel20 ? (
            <TouchableOpacity
              style={[
                styles.memoryNavBtn,
                memoryLevel >= unlockedMemoryLevel && styles.memoryNavBtnDisabled,
              ]}
              onPress={handleMemoryNextLevel}
              disabled={memoryLevel >= unlockedMemoryLevel}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.memoryNavBtnText,
                  memoryLevel >= unlockedMemoryLevel && styles.memoryNavBtnTextDisabled,
                ]}
              >
                Next
              </Text>
              <Icon
                name="chevron-forward"
                size={18}
                color={memoryLevel >= unlockedMemoryLevel ? '#94A3B8' : '#7C3AED'}
                style={{ marginLeft: 4 }}
              />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[styles.memoryNavBtn, { backgroundColor: '#FEF08A' }]}
              onPress={() => {
                Vibration.vibrate(10);
                setShowMemoryLevelModal(true);
              }}
              activeOpacity={0.8}
            >
              <Text style={[styles.memoryNavBtnText, { color: '#854D0E' }]}>20/20 👑</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Back to All Games Menu */}
        <View style={{ marginTop: 10, alignItems: 'center' }}>
          <TouchableOpacity
            style={styles.actionBtnSecondary}
            onPress={() => {
              stopAudio();
              Vibration.vibrate(10);
              setActiveGame('menu');
            }}
            activeOpacity={0.8}
          >
            <Icon name="grid-outline" size={18} color="#4F46E5" style={styles.btnIconSpacing} />
            <Text style={styles.actionBtnSecondaryText}>All Games 🎮</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  // ============================================================
  // RENDER: PICTURE & WORD MATCH (50 COMPLETE PLAYABLE LEVELS)
  // ============================================================
  const renderMatchGame = () => {
    const currentData = PICTURE_MATCH_LEVELS[matchLevel - 1] || PICTURE_MATCH_LEVELS[0];
    const isLevel50 = matchLevel >= 50;
    const progressPercent = Math.min(100, Math.round((completedMatchLevels.length / 50) * 100));
    const pairCount = matchPairs.length;

    // Dynamic item height according to pair count so everything fits on screen cleanly:
    // 3 pairs: ~82px card height
    // 4 pairs: ~72px card height
    // 5-6 pairs: ~62px card height
    let cardHeight = isTablet ? 88 : 72;
    let emojiSize = isTablet ? 46 : 38;
    if (pairCount <= 3) {
      cardHeight = isTablet ? 98 : 82;
      emojiSize = isTablet ? 54 : 44;
    } else if (pairCount >= 5) {
      cardHeight = isTablet ? 78 : 62;
      emojiSize = isTablet ? 42 : 32;
    }

    return (
      <View style={styles.gameWrapper}>
        {/* Header with Level Badge, Tier Badge, and Golden Stars */}
        <View style={styles.matchHeaderCard}>
          <View style={styles.matchTopRow}>
            <View style={styles.matchLevelBadge}>
              <Text style={styles.matchLevelBadgeText}>LEVEL {matchLevel} / 50</Text>
            </View>
            <View style={styles.matchTierBadge}>
              <Text style={styles.matchTierBadgeText} numberOfLines={1}>
                {currentData.tierName}
              </Text>
            </View>
            <View style={styles.matchStarsBadge}>
              <Text style={styles.matchStarsBadgeText}>⭐ {score}</Text>
            </View>
          </View>

          {/* Progress Bar */}
          <View style={styles.matchProgressContainer}>
            <View style={styles.matchProgressBarTrack}>
              <View style={[styles.matchProgressBarFill, { width: `${progressPercent}%` }]} />
            </View>
            <Text style={styles.matchProgressText}>
              {completedMatchLevels.length} of 50 Completed ({progressPercent}%)
            </Text>
          </View>

          {/* Level Prompt */}
          <View style={styles.matchPromptBox}>
            <Text style={styles.matchPromptText}>{currentData.title} • {currentData.prompt}</Text>
            <Text style={styles.matchHindiPromptText}>{currentData.hindiTitle} • {currentData.hindiPrompt}</Text>
            {!!currentData.clue && (
              <View style={styles.matchCluePill}>
                <Text style={styles.matchClueText}>💡 {currentData.clue}</Text>
              </View>
            )}
          </View>
        </View>

        {/* Status Row with Match Counter and Voice Button */}
        <View style={styles.gameInfoCard}>
          <View style={styles.statsPillRow}>
            <View style={styles.statPill}>
              <Text style={styles.statPillLabel}>Matched: </Text>
              <Text style={styles.statPillValue}>
                {matchedIds.length}/{pairCount}
              </Text>
            </View>
          </View>

          <View style={{ flexDirection: 'row', gap: 5, width: '100%' }}>
            <TouchableOpacity
              onPress={handleMatchVoiceHint}
              style={[
                styles.howToPlayAudioBtn,
                !isSoundEnabled && styles.howToPlayAudioBtnMuted,
                { flex: 1, paddingVertical: 9, paddingHorizontal: 12, justifyContent: 'center' },
              ]}
              activeOpacity={0.7}
            >
              <Icon
                name={isSoundEnabled ? 'volume-medium' : 'volume-mute'}
                size={16}
                color={isSoundEnabled ? '#B45309' : '#DC2626'}
                style={styles.btnIconSpacing}
              />
              <Text
                style={[
                  styles.howToPlayAudioText,
                  !isSoundEnabled && styles.howToPlayAudioTextMuted,
                ]}
              >
                {isSoundEnabled ? 'Listen' : 'Muted'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.matchShuffleBtn, { flex: 1.1, paddingVertical: 9, paddingHorizontal: 12, justifyContent: 'center' }]}
              onPress={() => {
                Vibration.vibrate(10);
                setMatchLeft([...matchPairs].sort(() => Math.random() - 0.5));
                setMatchRight([...matchPairs].sort(() => Math.random() - 0.5));
                setSelectedLeft(null);
                setSelectedRight(null);
              }}
              activeOpacity={0.8}
            >
              <Icon name="shuffle" size={16} color="#059669" style={styles.btnIconSpacing} />
              <Text style={styles.matchShuffleBtnText}>Shuffle 🔀</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Dual-Column Matching Arena */}
        <LinearGradient
          colors={['#ECFDF5', '#D1FAE5', '#A7F3D0']}
          style={styles.matchArenaGradient}
        >
          <View style={styles.matchColumnsWrapper}>
            {/* Left: Picture Emojis */}
            <View style={styles.matchCol}>
              <View style={styles.matchColHeaderBadge}>
                <Text style={styles.matchColHeaderBadgeText}>🖼️ PICTURES</Text>
              </View>
              {matchLeft.map(item => {
                const isSelected = selectedLeft?.id === item.id;
                const isMatched = matchedIds.includes(item.id);
                return (
                  <TouchableOpacity
                    key={`left-${item.id}`}
                    style={[
                      styles.matchItemCard,
                      { height: cardHeight, backgroundColor: isMatched ? '#DCFCE7' : item.bg || '#FFFFFF' },
                      isSelected && styles.matchItemSelected,
                      isMatched && styles.matchItemMatched,
                    ]}
                    onPress={() => handleLeftMatchTap(item)}
                    disabled={isMatched || matchLevelCleared}
                    activeOpacity={0.75}
                  >
                    <Text style={[styles.matchBigEmoji, { fontSize: emojiSize }]}>{item.left}</Text>
                    {isMatched && (
                      <View style={styles.matchCheckBadge}>
                        <Text style={styles.matchCheckBadgeText}>✓</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Right: English Names & Hindi */}
            <View style={styles.matchCol}>
              <View style={styles.matchColHeaderBadge}>
                <Text style={styles.matchColHeaderBadgeText}>📝 NAMES</Text>
              </View>
              {matchRight.map(item => {
                const isSelected = selectedRight?.id === item.id;
                const isMatched = matchedIds.includes(item.id);
                return (
                  <TouchableOpacity
                    key={`right-${item.id}`}
                    style={[
                      styles.matchItemCard,
                      { height: cardHeight, backgroundColor: isMatched ? '#DCFCE7' : item.bg || '#FFFFFF' },
                      isSelected && styles.matchItemSelected,
                      isMatched && styles.matchItemMatched,
                    ]}
                    onPress={() => handleRightMatchTap(item)}
                    disabled={isMatched || matchLevelCleared}
                    activeOpacity={0.75}
                  >
                    <Text style={styles.matchWordText} numberOfLines={1}>{item.right}</Text>
                    <Text style={styles.matchHindiText} numberOfLines={1}>{item.hindi}</Text>
                    {isMatched && (
                      <View style={styles.matchCheckBadge}>
                        <Text style={styles.matchCheckBadgeText}>✓</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </LinearGradient>

        {/* Level Cleared Banner & Actions */}
        {matchLevelCleared && (
          <View style={styles.matchSuccessCard}>
            <LinearGradient colors={['#10B981', '#059669']} style={styles.matchSuccessGradient}>
              <Text style={styles.matchSuccessEmoji}>
                {isLevel50 ? '👑📚🏆' : '🎉⭐🎊'}
              </Text>
              <Text style={styles.matchSuccessTitle}>
                {isLevel50 ? 'ALL 50 PICTURE MATCH LEVELS MASTERED!' : `Level ${matchLevel} Complete!`}
              </Text>
              <Text style={styles.matchSuccessSub}>
                {isLevel50
                  ? 'Incredible! You connected every picture word across KahaniLand!'
                  : `You matched all ${pairCount} picture words perfectly! +50 Stars ⭐`}
              </Text>

              <View style={styles.matchSuccessBtnRow}>
                {!isLevel50 ? (
                  <TouchableOpacity
                    style={styles.matchSuccessNextBtn}
                    onPress={handleMatchNextLevel}
                    activeOpacity={0.8}
                  >
                    <LinearGradient
                      colors={['#FEF08A', '#FACC15']}
                      style={styles.matchSuccessNextGradient}
                    >
                      <Text style={styles.matchSuccessNextText}>
                        Next Level {matchLevel + 1} ▶
                      </Text>
                    </LinearGradient>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    style={styles.matchSuccessNextBtn}
                    onPress={() => setShowMatchLevelModal(true)}
                    activeOpacity={0.8}
                  >
                    <LinearGradient
                      colors={['#FEF08A', '#FACC15']}
                      style={styles.matchSuccessNextGradient}
                    >
                      <Text style={styles.matchSuccessNextText}>All 50 Levels 🗂️</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                )}

                <TouchableOpacity
                  style={styles.matchSuccessReplayBtn}
                  onPress={() => loadMatchLevel(matchLevel)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.matchSuccessReplayText}>Replay 🔄</Text>
                </TouchableOpacity>
              </View>
            </LinearGradient>
          </View>
        )}

        {/* Level Navigation Toolbar */}
        <View style={styles.matchNavBar}>
          {/* Previous Level Button */}
          <TouchableOpacity
            style={[
              styles.matchNavBtn,
              matchLevel <= 1 && styles.matchNavBtnDisabled,
            ]}
            onPress={handleMatchPrevLevel}
            disabled={matchLevel <= 1}
            activeOpacity={0.8}
          >
            <Icon
              name="chevron-back"
              size={18}
              color={matchLevel <= 1 ? '#94A3B8' : '#059669'}
              style={styles.btnIconSpacing}
            />
            <Text
              style={[
                styles.matchNavBtnText,
                matchLevel <= 1 && styles.matchNavBtnTextDisabled,
              ]}
            >
              Prev
            </Text>
          </TouchableOpacity>

          {/* All Levels Button */}
          <TouchableOpacity
            style={styles.matchNavBtnCenter}
            onPress={() => {
              Vibration.vibrate(10);
              setShowMatchLevelModal(true);
            }}
            activeOpacity={0.8}
          >
            <Icon name="grid-outline" size={18} color="#059669" style={styles.btnIconSpacing} />
            <Text style={styles.matchNavBtnCenterText}>All Levels 🗂️</Text>
          </TouchableOpacity>

          {/* Replay Current Level */}
          <TouchableOpacity
            style={styles.matchNavBtnReplay}
            onPress={() => {
              Vibration.vibrate(10);
              loadMatchLevel(matchLevel);
            }}
            activeOpacity={0.8}
          >
            <Icon name="refresh" size={18} color="#047857" style={styles.btnIconSpacing} />
            <Text style={styles.matchNavBtnReplayText}>Replay</Text>
          </TouchableOpacity>

          {/* Next Level Button */}
          {!isLevel50 ? (
            <TouchableOpacity
              style={[
                styles.matchNavBtn,
                matchLevel >= unlockedMatchLevel && styles.matchNavBtnDisabled,
              ]}
              onPress={handleMatchNextLevel}
              disabled={matchLevel >= unlockedMatchLevel}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.matchNavBtnText,
                  matchLevel >= unlockedMatchLevel && styles.matchNavBtnTextDisabled,
                ]}
              >
                Next
              </Text>
              <Icon
                name="chevron-forward"
                size={18}
                color={matchLevel >= unlockedMatchLevel ? '#94A3B8' : '#059669'}
                style={{ marginLeft: 4 }}
              />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[styles.matchNavBtn, { backgroundColor: '#FEF08A' }]}
              onPress={() => {
                Vibration.vibrate(10);
                setShowMatchLevelModal(true);
              }}
              activeOpacity={0.8}
            >
              <Text style={[styles.matchNavBtnText, { color: '#854D0E' }]}>50/50 👑</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Back to All Games Menu */}
        <View style={{ marginTop: 10, alignItems: 'center' }}>
          <TouchableOpacity
            style={styles.actionBtnSecondary}
            onPress={() => {
              stopAudio();
              Vibration.vibrate(10);
              setActiveGame('menu');
            }}
            activeOpacity={0.8}
          >
            <Icon name="grid-outline" size={18} color="#4F46E5" style={styles.btnIconSpacing} />
            <Text style={styles.actionBtnSecondaryText}>All Games 🎮</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  // ============================================================
  // RENDER: ANIMAL PUZZLE (2x3 Real Sliding Brain Puzzle)
  // ============================================================
  const renderPuzzleGame = () => {
    const { boardWidth, boardPadding, gap, tileWidth, tileHeight } = puzzleLayout;
    const correctlyPlacedCount = puzzleBoard.filter(
      (piece, idx) => piece !== null && piece.targetIndex === idx
    ).length;

    return (
      <View style={styles.gameWrapper}>
        {/* Unified Mission & Goal Sequence Card with Integrated Hint */}
        <View style={styles.puzzleUnifiedHeaderCard}>
          {/* Top Row: Mission Badge, Title, and Moves Counter */}
          <View style={styles.puzzleTopRow}>
            <View style={styles.puzzleHeaderTitleGroup}>
              <View style={styles.puzzleMissionBadge}>
                <Text style={styles.puzzleMissionBadgeText}>
                  {currentPuzzle.badge || `PUZZLE ${puzzleIndex + 1}/20`} • 2×3 SLIDING
                </Text>
              </View>
              <Text style={styles.puzzleHeaderTitle} numberOfLines={1}>
                {currentPuzzle.title} 🎈
              </Text>
            </View>

            <View style={styles.puzzleStatsCol}>
              <View style={styles.puzzleMoves3DBadge}>
                <Text style={styles.puzzleMoves3DLabel}>MOVES</Text>
                <Text style={styles.puzzleMoves3DValue}>{puzzleMoves}</Text>
              </View>
              <View
                style={[
                  styles.puzzleProgressPill,
                  correctlyPlacedCount === 4 && styles.puzzleProgressPillSolved,
                ]}
              >
                <Text
                  style={[
                    styles.puzzleProgressText,
                    correctlyPlacedCount === 4 && styles.puzzleProgressTextSolved,
                  ]}
                >
                  {correctlyPlacedCount === 4 ? '🎉 SOLVED!' : `⭐ ${correctlyPlacedCount}/4 In Spot`}
                </Text>
              </View>
            </View>
          </View>

          {/* Goal Sequence Item Train Bar with Horizontal Scroll */}
          <View style={styles.puzzleTrainContainer}>
            <View style={styles.puzzleTrainLabelRow}>
              <Text style={styles.puzzleTrainLabel}>🎯 Goal Order (Spots 1 ➔ 4):</Text>
              <View style={styles.puzzleTrainScrollHintBadge}>
                <Text style={styles.puzzleTrainScrollHintText}>Scroll ➔</Text>
              </View>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.puzzlePreviewScrollContent}
            >
              {currentPuzzle.items.map(animal => {
                const isCurrentlyCorrect = puzzleBoard[animal.targetIndex]?.id === animal.id;
                const theme = PUZZLE_THEMES[animal.id] || {
                  bg: animal.bg || '#FFFFFF',
                  border: animal.border || '#CBD5E1',
                  badge: animal.badge || '#4F46E5',
                  textColor: animal.textColor || '#0F172A',
                };

                return (
                  <View
                    key={animal.id}
                    style={[
                      styles.puzzlePreviewPill,
                      isCurrentlyCorrect
                        ? styles.puzzlePreviewPillCorrect
                        : { backgroundColor: theme.bg, borderColor: theme.border },
                    ]}
                  >
                    <View
                      style={[
                        styles.puzzlePreviewNumBadge,
                        isCurrentlyCorrect
                          ? styles.puzzlePreviewNumBadgeCorrect
                          : { backgroundColor: theme.badge },
                      ]}
                    >
                      <Text style={styles.puzzlePreviewNumText}>{animal.num}</Text>
                    </View>
                    <Text style={styles.puzzlePreviewEmoji}>{animal.emoji}</Text>
                    <Text
                      style={[
                        styles.puzzlePreviewText,
                        isCurrentlyCorrect
                          ? styles.puzzlePreviewTextCorrect
                          : { color: theme.textColor },
                      ]}
                      numberOfLines={1}
                      ellipsizeMode="tail"
                    >
                      {animal.name}
                    </Text>
                    {isCurrentlyCorrect && (
                      <Text style={styles.puzzlePreviewCheck}>✓</Text>
                    )}
                  </View>
                );
              })}
            </ScrollView>
          </View>

          {/* Integrated Interactive Hint Bar in Top Card */}
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {
              Vibration.vibrate(15);
              speak(
                `Hint: Tap any card next to an empty spot with paws to slide it! Arrange ${currentPuzzle.items.map(i => `${i.name} in Spot ${i.num}`).join(', ')}!`
              );
            }}
            style={styles.puzzleTopHintPill}
          >
            <Text style={styles.puzzleTopHintIcon}>💡</Text>
            <Text style={styles.puzzleTopHintText} numberOfLines={1}>
              Hint: Tap card next to <Text style={styles.puzzleTopHintHighlight}>🐾 Empty Spot</Text> to slide!
            </Text>
            <View style={styles.puzzleTopHintAudioBadge}>
              <Text style={styles.puzzleTopHintAudioText}>🔊</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* 2x3 Sliding Puzzle Board with 3D Playground Tray Frame */}
        <LinearGradient
          colors={['#FEF3C7', '#FDE68A', '#FBBF24']}
          style={[
            styles.puzzleBoard2x3Frame,
            {
              width: boardWidth + 14,
              padding: 6,
              borderRadius: 32,
              alignSelf: 'center',
              marginBottom: 10,
              elevation: 6,
              shadowColor: '#B45309',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.2,
              shadowRadius: 8,
            },
          ]}
        >
          <View
            style={[
              styles.puzzleBoard2x3,
              {
                width: boardWidth,
                padding: boardPadding,
                gap: gap,
              },
            ]}
          >
            {puzzleBoard.map((item, index) => {
              if (item === null) {
                // Empty slot (Sunken pocket with watermark spot number & playful paw)
                const isHighlightedTarget =
                  selectedPuzzleTile !== null &&
                  arePuzzleSlotsAdjacent(selectedPuzzleTile, index);

                return (
                  <TouchableOpacity
                    key={`empty-${index}`}
                    activeOpacity={0.85}
                    onPress={() => handleEmptySlotPress(index)}
                    style={[
                      styles.puzzleEmptySlot,
                      { width: tileWidth, height: tileHeight },
                      isHighlightedTarget && styles.puzzleEmptySlotHighlighted,
                    ]}
                  >
                    {/* Spot watermark badge */}
                    <View
                      style={[
                        styles.puzzleSpotWatermarkBadge,
                        isHighlightedTarget && styles.puzzleSpotWatermarkBadgeHighlight,
                      ]}
                    >
                      <Text
                        style={[
                          styles.puzzleSpotWatermarkText,
                          isHighlightedTarget && styles.puzzleSpotWatermarkTextHighlight,
                        ]}
                      >
                        Spot #{index + 1}
                      </Text>
                    </View>

                    <Text
                      style={[
                        styles.puzzleEmptyPawEmoji,
                        isHighlightedTarget && styles.puzzleEmptyPawHighlight,
                      ]}
                    >
                      {isHighlightedTarget ? '✨' : '🐾'}
                    </Text>
                    <Text
                      style={[
                        styles.puzzleEmptySlotText,
                        isHighlightedTarget && styles.puzzleEmptySlotTextHighlight,
                      ]}
                      numberOfLines={1}
                    >
                      {isHighlightedTarget ? '👉 Slide Here!' : 'Empty Spot'}
                    </Text>
                  </TouchableOpacity>
                );
              }

              // Animal Piece (Chunky 3D Pastel Block)
              const panResponder = animalPanResponders[item.id];
              const pan = puzzlePanValues[item.id];
              const isSelected = selectedPuzzleTile === index;
              const isInTargetPlace = item.targetIndex === index;
              const theme = PUZZLE_THEMES[item.id] || {
                bg: '#FFFFFF',
                border: item.color || '#CBD5E1',
                borderBottom: item.color || '#94A3B8',
                badge: item.color || '#4F46E5',
                circleBg: '#F1F5F9',
                textColor: '#0F172A',
              };

              return (
                <Animated.View
                  key={item.id}
                  {...(panResponder ? panResponder.panHandlers : {})}
                  style={[
                    styles.puzzleTileWrapper,
                    isSelected && styles.puzzleTileWrapperSelected,
                    {
                      width: tileWidth,
                      height: tileHeight,
                      transform: [
                        { translateX: pan ? pan.x : 0 },
                        { translateY: pan ? pan.y : 0 },
                      ],
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.puzzleAnimalCard,
                      {
                        width: tileWidth,
                        height: tileHeight,
                        backgroundColor: theme.bg,
                        borderColor: theme.border,
                        borderBottomColor: theme.borderBottom,
                      },
                      isSelected && styles.puzzleTileSelected,
                      isInTargetPlace && styles.puzzleTileCorrect,
                    ]}
                  >
                    {/* Animal Number Badge (#1, #2, #3, #4) */}
                    <View
                      style={[
                        styles.puzzleNumBadge,
                        { backgroundColor: theme.badge },
                      ]}
                    >
                      <Text style={styles.puzzleNumBadgeText}>#{item.num}</Text>
                    </View>

                    {/* Correct Checkmark Badge */}
                    {isInTargetPlace && (
                      <View style={styles.puzzleCorrectCheckBadge}>
                        <Text style={styles.puzzleCorrectCheckText}>✓</Text>
                      </View>
                    )}

                    {/* Big Animal Emoji in pastel circular backdrop */}
                    <View
                      style={[
                        styles.puzzleEmojiBackdrop,
                        { backgroundColor: theme.circleBg },
                      ]}
                    >
                      <Text style={styles.puzzleAnimalEmoji}>{item.emoji}</Text>
                    </View>

                    {/* Animal Name & Hindi */}
                    <Text
                      style={[styles.puzzleAnimalName, { color: theme.textColor }]}
                      numberOfLines={1}
                    >
                      {item.name}
                    </Text>
                    <Text style={styles.puzzleAnimalHindi} numberOfLines={1}>
                      {item.hindi}
                    </Text>

                    {/* Spot Status Pill */}
                    <View
                      style={[
                        styles.puzzleSpotStatusPill,
                        isInTargetPlace
                          ? styles.puzzleSpotCorrectPill
                          : styles.puzzleSpotNeutralPill,
                      ]}
                    >
                      <Text
                        style={[
                          styles.puzzleSpotStatusText,
                          isInTargetPlace && styles.puzzleSpotCorrectText,
                        ]}
                        numberOfLines={1}
                      >
                        {isInTargetPlace ? `✓ Spot ${item.num}` : `Goal: Spot ${item.num}`}
                      </Text>
                    </View>
                  </View>
                </Animated.View>
              );
            })}
          </View>
        </LinearGradient>

        {/* Bottom Actions right below Board (fits on one page) */}
        <View style={styles.puzzleActionsRow}>
          <TouchableOpacity
            style={[styles.actionBtnSecondary3D, styles.puzzleActionBtnFlex]}
            onPress={() => {
              stopAudio();
              Vibration.vibrate(10);
              setActiveGame('menu');
            }}
            activeOpacity={0.8}
          >
            <Icon name="grid-outline" size={18} color="#4F46E5" style={styles.btnIconSpacing} />
            <Text style={styles.actionBtnSecondaryText}>All Games 🎮</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton3D, styles.puzzleActionBtnFlex]}
            onPress={handleNewShuffle}
            activeOpacity={0.8}
          >
            <LinearGradient colors={['#6366F1', '#4F46E5']} style={styles.actionGradient3D}>
              <Icon name="refresh" size={18} color="#FFFFFF" style={styles.btnIconSpacing} />
              <Text style={styles.actionBtnText}>Shuffle 🔄</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton3D, styles.puzzleActionBtnFlex]}
            onPress={() => {
              Vibration.vibrate(12);
              const nextIdx = (puzzleIndex + 1) % ALL_PUZZLES.length;
              initPuzzleGame(nextIdx);
            }}
            activeOpacity={0.8}
          >
            <LinearGradient colors={['#10B981', '#059669']} style={styles.actionGradient3D}>
              <Icon name="play-forward" size={18} color="#FFFFFF" style={styles.btnIconSpacing} />
              <Text style={styles.actionBtnText}>Next #{((puzzleIndex + 1) % ALL_PUZZLES.length) + 1} 🐾</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  // ============================================================
  // RENDER: COUNTING FUN (50 COMPLETE PLAYABLE LEVELS)
  // ============================================================
  const renderCountingGame = () => {
    const currentData = COUNTING_LEVELS[countingLevel - 1] || COUNTING_LEVELS[0];
    const isLevel50 = countingLevel >= 50;
    const progressPercent = Math.min(100, Math.round((completedCountingLevels.length / 50) * 100));
    const count = currentData.count;
    const options = currentData.options || [count];

    // Responsive item sizing so items fill the space handsomely across all screen sizes
    let cardSize = isTablet ? 110 : 88;
    let emojiSize = isTablet ? 58 : 46;
    if (count <= 4) {
      cardSize = isTablet ? 130 : 100;
      emojiSize = isTablet ? 70 : 54;
    } else if (count > 8) {
      cardSize = isTablet ? 90 : 72;
      emojiSize = isTablet ? 48 : 38;
    }

    return (
      <View style={styles.gameWrapper}>
        {/* Header with Level Badge, Tier Badge, and Golden Stars */}
        <View style={styles.countingHeaderCard}>
          <View style={styles.countingTopRow}>
            <View style={styles.countingLevelBadge}>
              <Text style={styles.countingLevelBadgeText}>LEVEL {countingLevel} / 50</Text>
            </View>
            <View style={styles.countingTierBadge}>
              <Text style={styles.countingTierBadgeText} numberOfLines={1}>
                {currentData.tierName}
              </Text>
            </View>
            <View style={styles.countingStarsBadge}>
              <Text style={styles.countingStarsBadgeText}>⭐ {score}</Text>
            </View>
          </View>

          {/* Progress Bar */}
          <View style={styles.countingProgressContainer}>
            <View style={styles.countingProgressBarTrack}>
              <View style={[styles.countingProgressBarFill, { width: `${progressPercent}%` }]} />
            </View>
            <Text style={styles.countingProgressText}>
              {completedCountingLevels.length} of 50 Completed ({progressPercent}%)
            </Text>
          </View>

          {/* Level Prompt */}
          <View style={styles.countingPromptBox}>
            <Text style={styles.countingPromptText}>{currentData.prompt}</Text>
            <Text style={styles.countingHindiPromptText}>{currentData.hindiPrompt}</Text>
            {!!currentData.clue && (
              <View style={styles.countingCluePill}>
                <Text style={styles.countingClueText}>💡 {currentData.clue}</Text>
              </View>
            )}
          </View>
        </View>

        {/* Counting Arena (Generous filling of space with rich sunny pastel gradient) */}
        <LinearGradient
          colors={['#FFFDF0', '#FEF9C3', '#FEF08A']}
          style={styles.countingArenaGradient}
        >
          <View style={styles.countingArenaHeaderRow}>
            <Text style={styles.countingArenaCategoryBadge}>
              {currentData.item.category.toUpperCase()} • {currentData.item.name}
            </Text>
            <Text style={styles.countingArenaTappedCount}>
              Tapped: {tappedCountingItems.size}/{count}
            </Text>
          </View>

          <View style={styles.countingItemsGrid}>
            {Array.from({ length: count }).map((_, i) => {
              const isTapped = tappedCountingItems.has(i);
              return (
                <TouchableOpacity
                  key={`item-${countingLevel}-${i}`}
                  onPress={() => handleCountItemTap(i)}
                  activeOpacity={0.75}
                  style={[
                    styles.countItemCard,
                    {
                      width: cardSize,
                      height: cardSize,
                      borderColor: isTapped ? '#10B981' : currentData.item.border,
                      backgroundColor: isTapped ? '#ECFDF5' : '#FFFFFF',
                      borderBottomColor: isTapped ? '#059669' : currentData.item.border,
                    },
                  ]}
                >
                  <Text style={[styles.countItemEmoji, { fontSize: emojiSize }]}>
                    {currentData.item.emoji}
                  </Text>

                  {/* Badge showing item number or checkmark */}
                  <View
                    style={[
                      styles.countItemBadge,
                      isTapped && styles.countItemBadgeTapped,
                    ]}
                  >
                    <Text style={styles.countItemBadgeNum}>
                      {isTapped ? '✓' : i + 1}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </LinearGradient>

        {/* Level Cleared Banner & Actions */}
        {countingLevelCleared ? (
          <View style={styles.countingSuccessCard}>
            <LinearGradient colors={['#10B981', '#059669']} style={styles.countingSuccessGradient}>
              <Text style={styles.countingSuccessEmoji}>
                {isLevel50 ? '👑🏆🌟' : '🎉⭐🎊'}
              </Text>
              <Text style={styles.countingSuccessTitle}>
                {isLevel50 ? 'ALL 50 COUNTING LEVELS MASTERED!' : `Level ${countingLevel} Complete!`}
              </Text>
              <Text style={styles.countingSuccessSub}>
                {isLevel50
                  ? 'Spectacular! You are the Super Math Champion of KahaniLand!'
                  : `You counted all ${count} ${currentData.item.name} correctly! +10 Stars ⭐`}
              </Text>

              <View style={styles.countingSuccessBtnRow}>
                {!isLevel50 ? (
                  <TouchableOpacity
                    style={styles.countingSuccessNextBtn}
                    onPress={handleCountingNextLevel}
                    activeOpacity={0.8}
                  >
                    <LinearGradient
                      colors={['#FEF08A', '#FACC15']}
                      style={styles.countingSuccessNextGradient}
                    >
                      <Text style={styles.countingSuccessNextText}>
                        Next Level {countingLevel + 1} ▶
                      </Text>
                    </LinearGradient>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    style={styles.countingSuccessNextBtn}
                    onPress={() => setShowCountingLevelModal(true)}
                    activeOpacity={0.8}
                  >
                    <LinearGradient
                      colors={['#FEF08A', '#FACC15']}
                      style={styles.countingSuccessNextGradient}
                    >
                      <Text style={styles.countingSuccessNextText}>All 50 Levels 🗂️</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                )}

                <TouchableOpacity
                  style={styles.countingSuccessReplayBtn}
                  onPress={() => loadCountingLevel(countingLevel)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.countingSuccessReplayText}>Replay 🔄</Text>
                </TouchableOpacity>
              </View>
            </LinearGradient>
          </View>
        ) : (
          /* Answer Options - Large Chunky 3D Arcade Buttons */
          <View style={styles.countOptionsSection}>
            <Text style={styles.countPickTitle}>🎯 Tap the matching number:</Text>
            <View style={styles.countOptionsRow}>
              {options.map(opt => {
                const isWrong = wrongCountingOptions.has(opt);
                const isWobbling = wobblingCountingOpt === opt;
                return (
                  <Animated.View
                    key={`opt-${opt}`}
                    style={[
                      styles.countOptionButton3D,
                      isWrong && styles.countOptionButton3DWrong,
                      isWobbling && { transform: [{ translateX: countOptionWobbleAnim }] },
                    ]}
                  >
                    <TouchableOpacity
                      style={styles.countOptionTouchable}
                      onPress={() => handleCountAnswerTap(opt)}
                      activeOpacity={0.8}
                    >
                      <LinearGradient
                        colors={isWrong ? ['#EF4444', '#DC2626'] : ['#F59E0B', '#D97706']}
                        style={[
                          styles.countOptionGradient3D,
                          isWrong && styles.countOptionGradient3DWrong,
                        ]}
                      >
                        <Text style={styles.countOptionNumber}>{opt}</Text>
                        {isWrong && (
                          <View style={styles.countOptionWrongBadge}>
                            <Text style={styles.countOptionWrongBadgeText}>✕</Text>
                          </View>
                        )}
                      </LinearGradient>
                    </TouchableOpacity>
                  </Animated.View>
                );
              })}
            </View>
          </View>
        )}

        {/* Level Navigation Toolbar */}
        <View style={styles.countingNavBar}>
          {/* Previous Level Button */}
          <TouchableOpacity
            style={[
              styles.countingNavBtn,
              countingLevel <= 1 && styles.countingNavBtnDisabled,
            ]}
            onPress={handleCountingPrevLevel}
            disabled={countingLevel <= 1}
            activeOpacity={0.8}
          >
            <Icon
              name="chevron-back"
              size={18}
              color={countingLevel <= 1 ? '#94A3B8' : '#F59E0B'}
              style={styles.btnIconSpacing}
            />
            <Text
              style={[
                styles.countingNavBtnText,
                countingLevel <= 1 && styles.countingNavBtnTextDisabled,
              ]}
            >
              Prev
            </Text>
          </TouchableOpacity>

          {/* All Levels Button */}
          <TouchableOpacity
            style={styles.countingNavBtnCenter}
            onPress={() => {
              Vibration.vibrate(10);
              setShowCountingLevelModal(true);
            }}
            activeOpacity={0.8}
          >
            <Icon name="grid-outline" size={18} color="#0891B2" style={styles.btnIconSpacing} />
            <Text style={styles.countingNavBtnCenterText}>All Levels 🗂️</Text>
          </TouchableOpacity>

          {/* Replay Current Level */}
          <TouchableOpacity
            style={styles.countingNavBtnReplay}
            onPress={() => {
              Vibration.vibrate(10);
              loadCountingLevel(countingLevel);
            }}
            activeOpacity={0.8}
          >
            <Icon name="refresh" size={18} color="#D97706" style={styles.btnIconSpacing} />
            <Text style={styles.countingNavBtnReplayText}>Replay</Text>
          </TouchableOpacity>

          {/* Next Level Button */}
          {!isLevel50 ? (
            <TouchableOpacity
              style={[
                styles.countingNavBtn,
                countingLevel + 1 > unlockedCountingLevel &&
                  !countingLevelCleared &&
                  styles.countingNavBtnDisabled,
              ]}
              onPress={handleCountingNextLevel}
              disabled={countingLevel + 1 > unlockedCountingLevel && !countingLevelCleared}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.countingNavBtnText,
                  countingLevel + 1 > unlockedCountingLevel &&
                    !countingLevelCleared &&
                    styles.countingNavBtnTextDisabled,
                ]}
              >
                Next
              </Text>
              <Icon
                name={
                  countingLevel + 1 > unlockedCountingLevel && !countingLevelCleared
                    ? 'lock-closed'
                    : 'chevron-forward'
                }
                size={16}
                color={
                  countingLevel + 1 > unlockedCountingLevel && !countingLevelCleared
                    ? '#94A3B8'
                    : '#F59E0B'
                }
                style={{ marginLeft: 4 }}
              />
            </TouchableOpacity>
          ) : (
            <View style={[styles.countingNavBtn, styles.countingNavBtnDisabled]}>
              <Text style={[styles.countingNavBtnText, { color: '#CA8A04' }]}>Champion 👑</Text>
            </View>
          )}
        </View>

        {/* Back to Games Menu */}
        <TouchableOpacity
          style={styles.actionBtnSecondary3D}
          onPress={() => {
            stopAudio();
            Vibration.vibrate(10);
            setActiveGame('menu');
          }}
          activeOpacity={0.8}
        >
          <Icon name="arrow-back" size={18} color="#4F46E5" style={styles.btnIconSpacing} />
          <Text style={styles.actionBtnSecondaryText}>All Games 🎮</Text>
        </TouchableOpacity>
      </View>
    );
  };

  // ============================================================
  // RENDER: BALLOON POP (NEW GAME 1)
  // ============================================================
  const renderBalloonGame = () => {
    // 4 columns responsive calculation
    const maxAvailableWidth = width - 16;
    const maxArenaWidth = isTablet ? 560 : Math.min(maxAvailableWidth, 396);
    const arenaPadding = isTablet ? 14 : 10;
    const gap = isTablet ? 8 : 6;
    const availableInner = maxArenaWidth - arenaPadding * 2;
    const balloonWidth = Math.floor((availableInner - gap * 3) / 4);
    const balloonHeight = Math.floor(balloonWidth * 1.26);

    return (
      <View style={styles.gameWrapper}>
        {/* Infinite Mode 3D Score & Instructions Card */}
        <View style={styles.balloonHeaderCard}>
          <View style={styles.balloonTopRow}>
            <View style={styles.balloonHeaderTitleGroup}>
              <View style={styles.balloonMissionBadge}>
                <Text style={styles.balloonMissionBadgeText}>🎈 BALLOON POP • CONNECTED MATCH</Text>
              </View>
              <Text style={styles.balloonHeaderTitle} numberOfLines={1}>
                Pop Connected Balloons! 🎈
              </Text>
            </View>

            {/* Continuous Infinity Score Badge */}
            <View style={styles.balloonScore3DBadge}>
              <Text style={styles.balloonScore3DLabel}>SCORE</Text>
              <Text style={styles.balloonScore3DValue}>{balloonScore} ∞</Text>
            </View>
          </View>

          {/* Prompt / Notification Banner */}
          <View
            style={[
              styles.balloonNoticePill,
              balloonComboNotice.startsWith('+') && styles.balloonNoticePillCombo,
              balloonComboNotice.startsWith('⚠️') && styles.balloonNoticePillAlert,
            ]}
          >
            <Text
              style={[
                styles.balloonNoticeText,
                balloonComboNotice.startsWith('+') && styles.balloonNoticeTextCombo,
                balloonComboNotice.startsWith('⚠️') && styles.balloonNoticeTextAlert,
              ]}
              numberOfLines={1}
            >
              {balloonComboNotice || '✨ Tap 2 or more connected same-colour balloons!'}
            </Text>
          </View>
        </View>

        {/* Sky Background with 4x4 Balloons Grid */}
        <LinearGradient
          colors={['#E0F2FE', '#BAE6FD', '#7DD3FC']}
          style={[
            styles.balloonSkyArena,
            {
              width: maxArenaWidth,
              padding: arenaPadding,
              alignSelf: 'center',
            },
          ]}
        >
          <View style={styles.cloudsDecoration}>
            <Text style={styles.cloudEmoji}>☁️</Text>
            <Text style={styles.sunEmoji}>☀️</Text>
            <Text style={styles.cloudEmoji}>☁️</Text>
          </View>

          <View style={styles.balloonGrid4x4}>
            {[0, 1, 2, 3].map(rowIdx => (
              <View key={`balloon-row-${rowIdx}`} style={[styles.balloonGridRow, { gap }]}>
                {[0, 1, 2, 3].map(colIdx => {
                  const idx = rowIdx * BALLOON_GRID_COLS + colIdx;
                  const b = balloons[idx];
                  if (!b) return null;
                  const isWobbling = wobblingBalloonIndex === idx;

                  if (b.popped) {
                    return (
                      <View
                        key={b.id}
                        style={[
                          styles.balloonContainer,
                          { width: balloonWidth, height: balloonHeight },
                        ]}
                      >
                        <View style={styles.balloonBurstEffect}>
                          <Text style={styles.burstEmoji}>💥</Text>
                          <Text style={styles.burstBonusText}>POP!</Text>
                        </View>
                      </View>
                    );
                  }

                  return (
                    <Animated.View
                      key={b.id}
                      style={[
                        styles.balloonContainer,
                        {
                          width: balloonWidth,
                          height: balloonHeight,
                          transform: isWobbling ? [{ translateX: balloonWobbleAnim }] : [],
                        },
                      ]}
                    >
                      <TouchableOpacity
                        style={styles.balloonTouchable}
                        onPress={() => handleBalloonTap(idx)}
                        activeOpacity={0.75}
                      >
                        <View
                          style={[
                            styles.balloonBody,
                            {
                              width: balloonWidth - 4,
                              height: Math.floor(balloonHeight * 0.76),
                              borderRadius: Math.floor((balloonWidth - 4) / 2),
                              backgroundColor: b.color,
                              borderColor: b.border,
                            },
                          ]}
                        >
                          <View style={styles.balloonShine} />
                        </View>
                        <View style={[styles.balloonKnot, { backgroundColor: b.border }]} />
                        <View style={styles.balloonString} />
                      </TouchableOpacity>
                    </Animated.View>
                  );
                })}
              </View>
            ))}
          </View>
        </LinearGradient>

        {/* Bottom Actions Row */}
        <View style={styles.puzzleActionsRow}>
          <TouchableOpacity
            style={[styles.actionBtnSecondary3D, styles.puzzleActionBtnFlex]}
            onPress={() => {
              stopAudio();
              Vibration.vibrate(10);
              setActiveGame('menu');
            }}
            activeOpacity={0.8}
          >
            <Icon name="grid-outline" size={18} color="#4F46E5" style={styles.btnIconSpacing} />
            <Text style={styles.actionBtnSecondaryText}>All Games 🎮</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionBtnSecondary3D, styles.puzzleActionBtnFlex]}
            onPress={() => {
              Vibration.vibrate(10);
              initBalloonGame(false);
            }}
            activeOpacity={0.8}
          >
            <Icon name="shuffle" size={18} color="#0891B2" style={styles.btnIconSpacing} />
            <Text style={[styles.actionBtnSecondaryText, { color: '#0891B2' }]}>Shuffle 🔀</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton3D, styles.puzzleActionBtnFlex]}
            onPress={() => {
              Vibration.vibrate(15);
              initBalloonGame(true);
            }}
            activeOpacity={0.8}
          >
            <LinearGradient colors={['#EC4899', '#DB2777']} style={styles.actionGradient3D}>
              <Icon name="refresh" size={18} color="#FFFFFF" style={styles.btnIconSpacing} />
              <Text style={styles.actionBtnText}>Restart 🔄</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Headless Web Audio player for instantaneous polyphonic balloon pops */}
        <SoundHelper.PopSoundPlayer />
      </View>
    );
  };

  // ============================================================
  // RENDER: SHAPES & COLOURS (50 COMPLETE PLAYABLE LEVELS)
  // ============================================================
  const renderShapesGame = () => {
    const currentData = SHAPES_COLOR_LEVELS[shapesLevel - 1] || SHAPES_COLOR_LEVELS[0];
    const isLevel50 = shapesLevel >= 50;
    const progressPercent = Math.min(100, Math.round((completedShapesLevels.length / 50) * 100));
    const choices = currentData.choices || [];
    const isSixChoices = choices.length >= 6;

    return (
      <View style={styles.gameWrapper}>
        {/* Level Header & Progress Card */}
        <View style={styles.shapesHeaderCard}>
          <View style={styles.shapesTopRow}>
            <View style={styles.shapesLevelBadge}>
              <Text style={styles.shapesLevelBadgeText}>LEVEL {shapesLevel} / 50</Text>
            </View>
            <View style={styles.shapesTierBadge}>
              <Text style={styles.shapesTierBadgeText} numberOfLines={1}>
                {currentData.tierName}
              </Text>
            </View>
            <View style={styles.shapesStarsBadge}>
              <Text style={styles.shapesStarsBadgeText}>⭐ {score}</Text>
            </View>
          </View>

          {/* Progress Bar */}
          <View style={styles.shapesProgressContainer}>
            <View style={styles.shapesProgressBarTrack}>
              <View style={[styles.shapesProgressBarFill, { width: `${progressPercent}%` }]} />
            </View>
            <Text style={styles.shapesProgressText}>
              {completedShapesLevels.length} of 50 Completed ({progressPercent}%)
            </Text>
          </View>

          {/* Prompt Banner */}
          <View style={styles.shapesPromptBox}>
            <Text style={styles.shapesPromptText}>{currentData.prompt}</Text>
            <Text style={styles.shapesHindiPromptText}>{currentData.hindiPrompt}</Text>
            {!!currentData.clue && (
              <View style={styles.shapesCluePill}>
                <Text style={styles.shapesClueText}>💡 {currentData.clue}</Text>
              </View>
            )}
          </View>
        </View>

        {/* Target Showcase Box */}
        <View style={[styles.shapeTargetBox, { borderColor: currentData.target.bgColor }]}>
          <Text style={styles.shapeTargetEmoji}>{currentData.target.emoji}</Text>
          <Text style={styles.shapeTargetName}>
            {currentData.target.color} {currentData.target.shape}
          </Text>
          <Text style={styles.shapeTargetHindi}>{currentData.target.hindi}</Text>
        </View>

        {/* Level Cleared Banner & Actions */}
        {shapesLevelCleared ? (
          <View style={styles.shapesSuccessCard}>
            <LinearGradient colors={['#10B981', '#059669']} style={styles.shapesSuccessGradient}>
              <Text style={styles.shapesSuccessEmoji}>
                {isLevel50 ? '👑🏆🌟' : '🎉⭐🎊'}
              </Text>
              <Text style={styles.shapesSuccessTitle}>
                {isLevel50 ? 'ALL 50 LEVELS MASTERED!' : `Level ${shapesLevel} Complete!`}
              </Text>
              <Text style={styles.shapesSuccessSub}>
                {isLevel50
                  ? 'Incredible! You are the Grand Champion of Shapes & Colours!'
                  : `You found the ${currentData.target.color} ${currentData.target.shape}! +10 Stars ⭐`}
              </Text>

              <View style={styles.shapesSuccessBtnRow}>
                {!isLevel50 ? (
                  <TouchableOpacity
                    style={styles.shapesSuccessNextBtn}
                    onPress={handleShapesNextLevel}
                    activeOpacity={0.8}
                  >
                    <LinearGradient
                      colors={['#FEF08A', '#FACC15']}
                      style={styles.shapesSuccessNextGradient}
                    >
                      <Text style={styles.shapesSuccessNextText}>Next Level {shapesLevel + 1} ▶</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    style={styles.shapesSuccessNextBtn}
                    onPress={() => setShowShapesLevelModal(true)}
                    activeOpacity={0.8}
                  >
                    <LinearGradient
                      colors={['#FEF08A', '#FACC15']}
                      style={styles.shapesSuccessNextGradient}
                    >
                      <Text style={styles.shapesSuccessNextText}>All 50 Levels 🗂️</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                )}

                <TouchableOpacity
                  style={styles.shapesSuccessReplayBtn}
                  onPress={() => loadShapesLevel(shapesLevel)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.shapesSuccessReplayText}>Replay 🔄</Text>
                </TouchableOpacity>
              </View>
            </LinearGradient>
          </View>
        ) : (
          /* Choices Grid */
          <>
            <Text style={styles.countPickTitle}>Tap the matching shape:</Text>
            <View style={styles.shapeChoicesGrid}>
              {choices.map(item => {
                const isWobbling = shapesWobbleChoiceId === item.id;
                return (
                  <Animated.View
                    key={item.id}
                    style={[
                      isSixChoices ? styles.shapeChoiceCardSix : styles.shapeChoiceCard,
                      {
                        borderColor: item.bgColor,
                        transform: isWobbling ? [{ translateX: shapesChoiceWobbleAnim }] : [],
                      },
                    ]}
                  >
                    <TouchableOpacity
                      style={styles.shapeChoiceTouchable}
                      onPress={() => handleShapeSelect(item)}
                      activeOpacity={0.75}
                    >
                      <Text style={isSixChoices ? styles.shapeChoiceEmojiSmall : styles.shapeChoiceEmoji}>
                        {item.emoji}
                      </Text>
                      <Text
                        style={isSixChoices ? styles.shapeChoiceTitleSmall : styles.shapeChoiceTitle}
                        numberOfLines={1}
                      >
                        {item.shape}
                      </Text>
                      <Text
                        style={[
                          isSixChoices ? styles.shapeChoiceColorTextSmall : styles.shapeChoiceColorText,
                          { color: item.bgColor },
                        ]}
                        numberOfLines={1}
                      >
                        {item.color}
                      </Text>
                    </TouchableOpacity>
                  </Animated.View>
                );
              })}
            </View>
          </>
        )}

        {/* Level Navigation Toolbar */}
        <View style={styles.shapesNavBar}>
          {/* Previous Level Button */}
          <TouchableOpacity
            style={[
              styles.shapesNavBtn,
              shapesLevel <= 1 && styles.shapesNavBtnDisabled,
            ]}
            onPress={handleShapesPrevLevel}
            disabled={shapesLevel <= 1}
            activeOpacity={0.8}
          >
            <Icon
              name="chevron-back"
              size={18}
              color={shapesLevel <= 1 ? '#94A3B8' : '#4F46E5'}
              style={styles.btnIconSpacing}
            />
            <Text
              style={[
                styles.shapesNavBtnText,
                shapesLevel <= 1 && styles.shapesNavBtnTextDisabled,
              ]}
            >
              Prev
            </Text>
          </TouchableOpacity>

          {/* All Levels Button */}
          <TouchableOpacity
            style={styles.shapesNavBtnCenter}
            onPress={() => {
              Vibration.vibrate(10);
              setShowShapesLevelModal(true);
            }}
            activeOpacity={0.8}
          >
            <Icon name="grid-outline" size={18} color="#0891B2" style={styles.btnIconSpacing} />
            <Text style={styles.shapesNavBtnCenterText}>All Levels 🗂️</Text>
          </TouchableOpacity>

          {/* Replay Current Level */}
          <TouchableOpacity
            style={styles.shapesNavBtnReplay}
            onPress={() => {
              Vibration.vibrate(10);
              loadShapesLevel(shapesLevel);
            }}
            activeOpacity={0.8}
          >
            <Icon name="refresh" size={18} color="#D97706" style={styles.btnIconSpacing} />
            <Text style={styles.shapesNavBtnReplayText}>Replay</Text>
          </TouchableOpacity>

          {/* Next Level Button */}
          {!isLevel50 ? (
            <TouchableOpacity
              style={[
                styles.shapesNavBtn,
                shapesLevel + 1 > unlockedShapesLevel && !shapesLevelCleared && styles.shapesNavBtnDisabled,
              ]}
              onPress={handleShapesNextLevel}
              disabled={shapesLevel + 1 > unlockedShapesLevel && !shapesLevelCleared}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.shapesNavBtnText,
                  shapesLevel + 1 > unlockedShapesLevel &&
                    !shapesLevelCleared &&
                    styles.shapesNavBtnTextDisabled,
                ]}
              >
                Next
              </Text>
              <Icon
                name={
                  shapesLevel + 1 > unlockedShapesLevel && !shapesLevelCleared
                    ? 'lock-closed'
                    : 'chevron-forward'
                }
                size={16}
                color={
                  shapesLevel + 1 > unlockedShapesLevel && !shapesLevelCleared
                    ? '#94A3B8'
                    : '#4F46E5'
                }
                style={{ marginLeft: 4 }}
              />
            </TouchableOpacity>
          ) : (
            <View style={[styles.shapesNavBtn, styles.shapesNavBtnDisabled]}>
              <Text style={[styles.shapesNavBtnText, { color: '#CA8A04' }]}>Champion 👑</Text>
            </View>
          )}
        </View>

        {/* Back to Games Menu */}
        <TouchableOpacity
          style={styles.actionBtnSecondary3D}
          onPress={() => {
            stopAudio();
            Vibration.vibrate(10);
            setActiveGame('menu');
          }}
          activeOpacity={0.8}
        >
          <Icon name="arrow-back" size={18} color="#4F46E5" style={styles.btnIconSpacing} />
          <Text style={styles.actionBtnSecondaryText}>All Games 🎮</Text>
        </TouchableOpacity>
      </View>
    );
  };

  // ============================================================
  // RENDER: FIXED HERO WELCOME BANNER (PLAY & LEARN)
  // ============================================================
  const renderHeroBanner = () => (
    <View style={styles.fixedHeroWrapper}>
      <LinearGradient colors={['#7C3AED', '#9333EA', '#A855F7']} style={[styles.heroBanner, { minHeight: headerMinHeight, paddingTop: headerPaddingTop, paddingBottom: headerPaddingBottom, justifyContent: 'center' }]}>
        {/* Soft Background Bubble Accents */}
        <View style={styles.heroBannerBubble1} />
        <View style={styles.heroBannerBubble2} />

        <View style={styles.heroRow}>
          <View style={styles.heroTextCol}>
            <View style={styles.heroGameConsoleTag}>
              <Text style={styles.heroBadge}>🎮 ARCADE PLAYZONE 🕹️</Text>
            </View>
            <Text style={styles.heroTitle}>Play & Learn!</Text>
            <Text style={styles.heroHindi}>मज़ेदार खेल, पहेलियां और सीख 🎈</Text>
          </View>
          <View style={styles.heroIconBadge}>
            <Text style={styles.heroTrophyEmoji}>🏆</Text>
          </View>
        </View>

        {/* Total Stars Pill */}
        <View style={styles.heroScoreCard}>
          <Text style={styles.heroScoreIcon}>⭐</Text>
          <Text style={styles.heroScoreValue}>{score}</Text>
          <Text style={styles.heroScoreLabel}>Golden Stars Collected!</Text>
        </View>
      </LinearGradient>
    </View>
  );

  // ============================================================
  // RENDER: MENU GAMES GRID (SCROLLABLE UNDER FIXED BANNER)
  // ============================================================
  const renderMenuGrid = () => (
    <View style={styles.cardGrid}>
      {GAME_LIST.map((game, index) => (
        <GameCard
          key={game.id}
          game={game}
          index={index}
          isTablet={isTablet}
          onSelectGame={handleSelectGame}
        />
      ))}
    </View>
  );

  // ============================================================
  // MAIN RETURN
  // ============================================================
  return (
    <SafeAreaView style={styles.safeContainer} edges={['left', 'right']}>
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

      {/* Modern Nursery-Style Header */}
      <ModernNurseryHeader
        title={activeGame === 'menu' ? '🎮 Games' : currentGameObj?.name || '🎮 Games'}
        subtitle={
          activeGame === 'menu'
            ? 'Play, Learn & Win Star Badges!'
            : currentGameObj?.hindi || 'Fun Learning Game!'
        }
        levelLabel=""
        onBack={handleBack}
        rightActions={
          <>
            {activeGame !== 'menu' && !onExitToHomeGames && (
              <AnimatedPressable
                onPress={() => {
                  stopAudio();
                  Vibration.vibrate(10);
                  setActiveGame('menu');
                }}
                style={styles.headerActionPill}
                activeOpacity={0.8}
              >
                <Icon name="grid-outline" size={14} color="#FFFFFF" />
                <Text style={styles.headerActionPillText}>Menu</Text>
              </AnimatedPressable>
            )}
            <AnimatedPressable
              onPress={toggleSound}
              style={[styles.headerActionPill, !isSoundEnabled && styles.headerActionPillOff]}
              activeOpacity={0.8}
              accessibilityLabel={isSoundEnabled ? 'Mute sound' : 'Unmute sound'}
            >
              <Icon
                name={isSoundEnabled ? 'volume-high' : 'volume-mute'}
                size={16}
                color={isSoundEnabled ? '#FFFFFF' : '#FECACA'}
              />
              <Text style={[styles.headerActionPillText, !isSoundEnabled && { color: '#FECACA' }]}>
                {isSoundEnabled ? 'Sound' : 'Muted'}
              </Text>
            </AnimatedPressable>
          </>
        }
        stats={[
          { icon: '🎮', label: '6 Fun Games' },
          { icon: '🏆', label: 'Star Rewards' },
          { icon: '🔊', label: isSoundEnabled ? 'Sound On' : 'Muted' },
        ]}
      />

      {/* Fixed Play & Learn Hero Banner (Pinned at top in Menu) */}
      {activeGame === 'menu' && renderHeroBanner()}

      {/* Content Area (Scrollable Games Grid & Active Games) */}
      <ScrollView
        ref={scrollViewRef}
        scrollEnabled={true}
        style={styles.mainScrollView}
        contentContainerStyle={[
          activeGame === 'menu' ? styles.menuScrollContent : styles.scrollContent,
          { paddingBottom: Math.max((bottomInset || 0) + 32, 48) },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        removeClippedSubviews={false}
      >
        {activeGame === 'menu' && renderMenuGrid()}
        {activeGame === 'memory' && renderMemoryGame()}
        {activeGame === 'match' && renderMatchGame()}
        {activeGame === 'puzzle' && renderPuzzleGame()}
        {activeGame === 'counting' && renderCountingGame()}
        {activeGame === 'balloon' && renderBalloonGame()}
        {activeGame === 'shapes' && renderShapesGame()}

        <MascotFooterBanner
          prefix="Play "
          keyword="Games"
          subtitle="with Joy!"
          rightEmoji="🎮"
          style={{ marginTop: 14, marginBottom: 8 }}
        />
      </ScrollView>

      {/* Celebration Modal */}
      <Modal
        visible={celebration.visible}
        transparent
        animationType="fade"
        onRequestClose={closeCelebrationModal}
      >
        <View style={styles.modalOverlay}>
          <Animated.View
            style={[
              styles.celebrationModalCard,
              { transform: [{ scale: celebrationScale }] },
            ]}
          >
            <LinearGradient
              colors={['#7C3AED', '#9333EA']}
              style={styles.celebrationModalGradient}
            >
              <TouchableOpacity
                onPress={closeCelebrationModal}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                accessibilityLabel="Close celebration popup"
                style={{
                  position: 'absolute',
                  top: 12,
                  right: 12,
                  width: 34,
                  height: 34,
                  borderRadius: 17,
                  backgroundColor: 'rgba(255,255,255,0.22)',
                  justifyContent: 'center',
                  alignItems: 'center',
                  zIndex: 10,
                }}
              >
                <Icon name="close" size={20} color="#FFFFFF" />
              </TouchableOpacity>
              <Text style={styles.celebrationEmoji}>🎉🏆🌟</Text>
              <Text style={styles.celebrationTitle}>{celebration.title}</Text>
              <Text style={styles.celebrationMessage}>{celebration.message}</Text>

              <View style={styles.celebrationScorePill}>
                <Text style={styles.celebrationScoreText}>
                  +{celebration.stars} Stars Earned! ⭐
                </Text>
              </View>

              <View style={styles.celebrationBtnRow}>
                <TouchableOpacity
                  style={styles.celebrationPlayBtn}
                  onPress={closeCelebrationModal}
                  activeOpacity={0.8}
                >
                  <LinearGradient
                    colors={['#10B981', '#059669']}
                    style={styles.celebrationBtnGrad}
                  >
                    <Icon name="play" size={20} color="#FFFFFF" style={styles.btnIconSpacing} />
                    <Text style={styles.celebrationBtnText}>Continue 🚀</Text>
                  </LinearGradient>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.celebrationMenuBtn}
                  onPress={() => {
                    closeCelebrationModal();
                    setActiveGame('menu');
                  }}
                  activeOpacity={0.8}
                >
                  <Text style={styles.celebrationMenuBtnText}>All Games 🎮</Text>
                </TouchableOpacity>
              </View>
            </LinearGradient>
          </Animated.View>
        </View>
      </Modal>

      {/* 50 Levels Select Modal for Shapes & Colours */}
      <Modal
        visible={showShapesLevelModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowShapesLevelModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.shapesLevelModalCard}>
            <LinearGradient
              colors={['#4F46E5', '#6366F1']}
              style={styles.shapesLevelModalHeader}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.shapesLevelModalTitle}>🎨 50 Playable Levels</Text>
                <Text style={styles.shapesLevelModalSubtitle}>
                  {completedShapesLevels.length} / 50 Completed • Unlocked up to Level {unlockedShapesLevel}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.shapesLevelModalCloseBtn}
                onPress={() => setShowShapesLevelModal(false)}
                activeOpacity={0.7}
              >
                <Icon name="close" size={24} color="#FFFFFF" />
              </TouchableOpacity>
            </LinearGradient>

            <ScrollView
              style={styles.shapesLevelModalScroll}
              contentContainerStyle={styles.shapesLevelModalScrollContent}
              showsVerticalScrollIndicator={true}
            >
              <View style={styles.shapesLevelGrid}>
                {SHAPES_COLOR_LEVELS.map(lvl => {
                  const isCurrent = lvl.level === shapesLevel;
                  const isUnlocked = lvl.level <= unlockedShapesLevel;
                  const isDone = completedShapesLevels.includes(lvl.level);

                  return (
                    <TouchableOpacity
                      key={lvl.level}
                      style={[
                        styles.shapesLevelGridItem,
                        isDone && styles.shapesLevelGridItemDone,
                        isCurrent && styles.shapesLevelGridItemCurrent,
                        !isUnlocked && styles.shapesLevelGridItemLocked,
                      ]}
                      onPress={() => handleShapesSelectLevelFromModal(lvl.level)}
                      activeOpacity={isUnlocked ? 0.75 : 1}
                    >
                      <Text
                        style={[
                          styles.shapesLevelGridNum,
                          isDone && styles.shapesLevelGridNumDone,
                          isCurrent && styles.shapesLevelGridNumCurrent,
                          !isUnlocked && styles.shapesLevelGridNumLocked,
                        ]}
                      >
                        {lvl.level}
                      </Text>
                      <Text style={styles.shapesLevelGridIcon}>
                        {isDone ? '⭐' : isUnlocked ? (isCurrent ? '📍' : '🔓') : '🔒'}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>

            <View style={styles.shapesLevelModalFooter}>
              <View style={styles.shapesLevelLegendRow}>
                <Text style={styles.shapesLegendItem}>⭐ Done</Text>
                <Text style={styles.shapesLegendItem}>📍 Current</Text>
                <Text style={styles.shapesLegendItem}>🔓 Open</Text>
                <Text style={styles.shapesLegendItem}>🔒 Locked</Text>
              </View>
            </View>
          </View>
        </View>
      </Modal>

      {/* 50 Levels Select Modal for Counting Fun */}
      <Modal
        visible={showCountingLevelModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowCountingLevelModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.countingLevelModalCard}>
            <LinearGradient
              colors={['#F59E0B', '#D97706']}
              style={styles.countingLevelModalHeader}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.countingLevelModalTitle}>🔢 50 Counting Levels</Text>
                <Text style={styles.countingLevelModalSubtitle}>
                  {completedCountingLevels.length} / 50 Completed • Unlocked up to Level {unlockedCountingLevel}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.countingLevelModalCloseBtn}
                onPress={() => setShowCountingLevelModal(false)}
                activeOpacity={0.7}
              >
                <Icon name="close" size={24} color="#FFFFFF" />
              </TouchableOpacity>
            </LinearGradient>

            <ScrollView
              style={styles.countingLevelModalScroll}
              contentContainerStyle={styles.countingLevelModalScrollContent}
              showsVerticalScrollIndicator={true}
            >
              <View style={styles.countingLevelGrid}>
                {COUNTING_LEVELS.map(lvl => {
                  const isCurrent = lvl.level === countingLevel;
                  const isUnlocked = lvl.level <= unlockedCountingLevel;
                  const isDone = completedCountingLevels.includes(lvl.level);

                  return (
                    <TouchableOpacity
                      key={`cnt-lvl-${lvl.level}`}
                      style={[
                        styles.countingLevelGridItem,
                        isDone && styles.countingLevelGridItemDone,
                        isCurrent && styles.countingLevelGridItemCurrent,
                        !isUnlocked && styles.countingLevelGridItemLocked,
                      ]}
                      onPress={() => handleCountingSelectLevelFromModal(lvl.level)}
                      activeOpacity={isUnlocked ? 0.75 : 1}
                    >
                      <Text
                        style={[
                          styles.countingLevelGridNum,
                          isDone && styles.countingLevelGridNumDone,
                          isCurrent && styles.countingLevelGridNumCurrent,
                          !isUnlocked && styles.countingLevelGridNumLocked,
                        ]}
                      >
                        {lvl.level}
                      </Text>
                      <Text style={styles.countingLevelGridIcon}>
                        {isDone ? '⭐' : isUnlocked ? (isCurrent ? '📍' : '🔓') : '🔒'}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>

            <View style={styles.countingLevelModalFooter}>
              <View style={styles.countingLevelLegendRow}>
                <Text style={styles.countingLegendItem}>⭐ Done</Text>
                <Text style={styles.countingLegendItem}>📍 Current</Text>
                <Text style={styles.countingLegendItem}>🔓 Open</Text>
                <Text style={styles.countingLegendItem}>🔒 Locked</Text>
              </View>
            </View>
          </View>
        </View>
      </Modal>

      {/* Wrong Answer Popup Modal for Counting Fun */}
      <Modal
        visible={showWrongCountingModal}
        transparent
        animationType="fade"
        onRequestClose={closeWrongCountingModal}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={closeWrongCountingModal}
        >
          <Animated.View
            style={[
              styles.wrongModalCard,
              { transform: [{ scale: wrongModalScaleAnim }] },
            ]}
          >
            <LinearGradient
              colors={['#EF4444', '#DC2626']}
              style={styles.wrongModalGradient}
            >
              <TouchableOpacity
                onPress={closeWrongCountingModal}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                accessibilityLabel="Close popup"
                style={{
                  position: 'absolute',
                  top: 12,
                  right: 12,
                  width: 34,
                  height: 34,
                  borderRadius: 17,
                  backgroundColor: 'rgba(255,255,255,0.22)',
                  justifyContent: 'center',
                  alignItems: 'center',
                  zIndex: 10,
                }}
              >
                <Icon name="close" size={20} color="#FFFFFF" />
              </TouchableOpacity>
              <View style={styles.wrongIconCircle}>
                <Text style={styles.wrongEmoji}>❌</Text>
              </View>
              <Text style={styles.wrongTitle}>Wrong!</Text>
              <Text style={styles.wrongMessage}>Pick correct option! 🎯</Text>
              <Text style={styles.wrongSubtext}>Count carefully and try again!</Text>

              <TouchableOpacity
                style={styles.wrongTryAgainBtn}
                onPress={closeWrongCountingModal}
                activeOpacity={0.85}
              >
                <Text style={styles.wrongTryAgainText}>Try Again 🔄</Text>
              </TouchableOpacity>
            </LinearGradient>
          </Animated.View>
        </TouchableOpacity>
      </Modal>

      {/* 20 Levels Select Modal for Memory Match */}
      <Modal
        visible={showMemoryLevelModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowMemoryLevelModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.memoryLevelModalCard}>
            <LinearGradient
              colors={['#8B5CF6', '#6D28D9']}
              style={styles.memoryLevelModalHeader}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.memoryLevelModalTitle}>🧠 20 Memory Match Levels</Text>
                <Text style={styles.memoryLevelModalSubtitle}>
                  {completedMemoryLevels.length} / 20 Completed • Unlocked up to Level {unlockedMemoryLevel}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.memoryLevelModalCloseBtn}
                onPress={() => setShowMemoryLevelModal(false)}
                activeOpacity={0.7}
              >
                <Icon name="close" size={24} color="#FFFFFF" />
              </TouchableOpacity>
            </LinearGradient>

            <ScrollView
              style={styles.memoryLevelModalScroll}
              contentContainerStyle={styles.memoryLevelModalScrollContent}
              showsVerticalScrollIndicator={true}
            >
              <View style={styles.memoryLevelGrid}>
                {MEMORY_LEVELS.map(lvl => {
                  const isCurrent = lvl.level === memoryLevel;
                  const isUnlocked = lvl.level <= unlockedMemoryLevel;
                  const isDone = completedMemoryLevels.includes(lvl.level);

                  return (
                    <TouchableOpacity
                      key={`mem-lvl-${lvl.level}`}
                      style={[
                        styles.memoryLevelGridItem,
                        isDone && styles.memoryLevelGridItemDone,
                        isCurrent && styles.memoryLevelGridItemCurrent,
                        !isUnlocked && styles.memoryLevelGridItemLocked,
                      ]}
                      onPress={() => handleMemorySelectLevelFromModal(lvl.level)}
                      activeOpacity={isUnlocked ? 0.75 : 1}
                    >
                      <Text
                        style={[
                          styles.memoryLevelGridNum,
                          isDone && styles.memoryLevelGridNumDone,
                          isCurrent && styles.memoryLevelGridNumCurrent,
                          !isUnlocked && styles.memoryLevelGridNumLocked,
                        ]}
                      >
                        {lvl.level}
                      </Text>
                      <Text style={styles.memoryLevelGridIcon}>
                        {isDone ? '⭐' : isUnlocked ? (isCurrent ? '📍' : '🔓') : '🔒'}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>

            <View style={styles.memoryLevelModalFooter}>
              <View style={styles.memoryLevelLegendRow}>
                <Text style={styles.memoryLegendItem}>⭐ Done</Text>
                <Text style={styles.memoryLegendItem}>📍 Current</Text>
                <Text style={styles.memoryLegendItem}>🔓 Open</Text>
                <Text style={styles.memoryLegendItem}>🔒 Locked</Text>
              </View>
            </View>
          </View>
        </View>
      </Modal>

      {/* 50 Levels Select Modal for Picture Match */}
      <Modal
        visible={showMatchLevelModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowMatchLevelModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.matchLevelModalCard}>
            <LinearGradient
              colors={['#10B981', '#059669']}
              style={styles.matchLevelModalHeader}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.matchLevelModalTitle}>📚 50 Picture Match Levels</Text>
                <Text style={styles.matchLevelModalSubtitle}>
                  {completedMatchLevels.length} / 50 Completed • Unlocked up to Level {unlockedMatchLevel}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.matchLevelModalCloseBtn}
                onPress={() => setShowMatchLevelModal(false)}
                activeOpacity={0.7}
              >
                <Icon name="close" size={24} color="#FFFFFF" />
              </TouchableOpacity>
            </LinearGradient>

            <ScrollView
              style={styles.matchLevelModalScroll}
              contentContainerStyle={styles.matchLevelModalScrollContent}
              showsVerticalScrollIndicator={true}
            >
              <View style={styles.matchLevelGrid}>
                {PICTURE_MATCH_LEVELS.map(lvl => {
                  const isCurrent = lvl.level === matchLevel;
                  const isUnlocked = lvl.level <= unlockedMatchLevel;
                  const isDone = completedMatchLevels.includes(lvl.level);

                  return (
                    <TouchableOpacity
                      key={`match-lvl-${lvl.level}`}
                      style={[
                        styles.matchLevelGridItem,
                        isDone && styles.matchLevelGridItemDone,
                        isCurrent && styles.matchLevelGridItemCurrent,
                        !isUnlocked && styles.matchLevelGridItemLocked,
                      ]}
                      onPress={() => handleMatchSelectLevelFromModal(lvl.level)}
                      activeOpacity={isUnlocked ? 0.75 : 1}
                    >
                      <Text
                        style={[
                          styles.matchLevelGridNum,
                          isDone && styles.matchLevelGridNumDone,
                          isCurrent && styles.matchLevelGridNumCurrent,
                          !isUnlocked && styles.matchLevelGridNumLocked,
                        ]}
                      >
                        {lvl.level}
                      </Text>
                      <Text style={styles.matchLevelGridIcon}>
                        {isDone ? '⭐' : isUnlocked ? (isCurrent ? '📍' : '🔓') : '🔒'}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>

            <View style={styles.matchLevelModalFooter}>
              <View style={styles.matchLevelLegendRow}>
                <Text style={styles.matchLegendItem}>⭐ Done</Text>
                <Text style={styles.matchLegendItem}>📍 Current</Text>
                <Text style={styles.matchLegendItem}>🔓 Open</Text>
                <Text style={styles.matchLegendItem}>🔒 Locked</Text>
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// ============================================================
// STYLES
// ============================================================
const styles = StyleSheet.create({
  headerActionPill: {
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
  headerActionPillOff: {
    backgroundColor: 'rgba(0, 0, 0, 0.28)',
    borderColor: 'rgba(254, 202, 202, 0.45)',
  },
  headerActionPillText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  safeContainer: {
    flex: 1,
    backgroundColor: '#ECE4FF',
  },

  // Header Bar
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  headerBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  headerTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  headerHindiSub: {
    fontSize: 12,
    color: '#FFF1F2',
    fontWeight: '500',
    marginTop: 1,
  },
  headerRightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerMenuPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.28)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.45)',
  },
  menuPillIcon: {
    marginRight: 4,
  },
  headerMenuPillText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 12,
  },
  headerSpeakerBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  headerSpeakerBtnMuted: {
    backgroundColor: 'rgba(239, 68, 68, 0.35)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.6)',
  },
  soundBadge: {
    position: 'absolute',
    bottom: -3,
    right: -3,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#FFFFFF',
    elevation: 2,
  },
  soundBadgeText: {
    color: '#FFFFFF',
    fontSize: 8,
    fontWeight: '900',
  },
  soundBadgeOn: {
    backgroundColor: '#2ED573',
  },
  soundBadgeOff: {
    backgroundColor: '#FF4757',
  },
  headerStarPill: {
    backgroundColor: '#FEF08A',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#FDE047',
  },
  headerStarText: {
    color: '#854D0E',
    fontWeight: 'bold',
    fontSize: 14,
  },

  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  mainScrollView: {
    flex: 1,
  },
  menuScrollContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 40,
  },

  // Menu Styles
  fixedHeroWrapper: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 4,
    backgroundColor: 'transparent',
    zIndex: 10,
  },
  menuContainer: {
    flex: 1,
  },
  heroBanner: {
    borderRadius: 24,
    paddingVertical: 14,
    paddingHorizontal: 16,
    elevation: 6,
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
    shadowRadius: 8,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.45)',
    overflow: 'hidden',
    position: 'relative',
  },
  heroBannerBubble1: {
    position: 'absolute',
    top: -24,
    right: -24,
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
  },
  heroBannerBubble2: {
    position: 'absolute',
    bottom: -30,
    left: 40,
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
  },
  heroRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroTextCol: {
    flex: 1,
  },
  heroGameConsoleTag: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.55)',
    marginBottom: 4,
  },
  heroBadge: {
    color: '#FFFFFF',
    fontSize: 10.5,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#FFFFFF',
    textShadowColor: 'rgba(0, 0, 0, 0.18)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  heroHindi: {
    fontSize: 12.5,
    color: '#F5F3FF',
    fontWeight: '700',
    marginTop: 2,
  },
  heroIconBadge: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.22)',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.45)',
  },
  heroScoreCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.24)',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginTop: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.45)',
  },
  heroScoreIcon: {
    fontSize: 20,
    marginRight: 6,
  },
  heroScoreValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FEF08A',
    marginRight: 8,
  },
  heroScoreLabel: {
    fontSize: 13,
    color: '#FFFFFF',
    fontWeight: '700',
  },
  cardGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  gameCardWrapper: {
    width: '48%',
    borderRadius: 26,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    marginBottom: 6,
  },
  gameCardWrapperTablet: {
    width: '31%',
  },
  gameCardTouch: {
    width: '100%',
    borderRadius: 26,
    overflow: 'hidden',
  },
  gameCard: {
    borderRadius: 26,
    paddingVertical: 14,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 196,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.45)',
    borderBottomWidth: 5,
    borderBottomColor: 'rgba(0, 0, 0, 0.22)',
    overflow: 'hidden',
    position: 'relative',
  },
  gameCardBubbleTop: {
    position: 'absolute',
    top: -14,
    right: -14,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
  },
  gameCardBubbleBottom: {
    position: 'absolute',
    bottom: -10,
    left: -10,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
  },
  gameCardTopBar: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  gameControllerBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  gameControllerIcon: {
    fontSize: 13,
  },
  gameCardBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.28)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.55)',
  },
  gameCardBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '900',
  },
  gameIconCircleWrapper: {
    position: 'relative',
    marginVertical: 4,
  },
  gameIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.16,
    shadowRadius: 4,
    borderWidth: 2.5,
    borderColor: 'rgba(255, 255, 255, 0.85)',
  },
  gameMascotMiniBadge: {
    position: 'absolute',
    bottom: -2,
    right: -4,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.9)',
  },
  gameMascotMiniText: {
    fontSize: 13,
  },
  gameCardTitle: {
    fontSize: 15,
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.18)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  gameHindiPill: {
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginTop: 2,
    marginBottom: 6,
  },
  gameCardSubtitle: {
    fontSize: 11,
    color: '#FFFFFF',
    fontWeight: '800',
    textAlign: 'center',
  },
  playCapsule: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 14,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    borderBottomWidth: 3,
    borderBottomColor: '#CBD5E1',
  },
  playCapsuleText: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.4,
  },

  // Game Common Wrappers
  gameWrapper: {
    flex: 1,
  },
  howToPlayBox: {
    backgroundColor: '#FFFBEB',
    borderRadius: 22,
    padding: 14,
    marginBottom: 14,
    borderWidth: 2,
    borderColor: '#FDE68A',
    borderBottomWidth: 4,
    borderBottomColor: '#F59E0B',
    elevation: 3,
    shadowColor: '#F59E0B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
  },
  howToPlayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  howToPlayTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  howToPlayIcon: {
    fontSize: 18,
    marginRight: 6,
  },
  howToPlayTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#92400E',
  },
  howToPlayAudioBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FCD34D',
  },
  howToPlayAudioBtnMuted: {
    backgroundColor: '#FEE2E2',
    borderColor: '#FCA5A5',
  },
  howToPlayAudioText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#92400E',
  },
  howToPlayAudioTextMuted: {
    color: '#DC2626',
  },
  howToPlayStep: {
    fontSize: 13,
    color: '#78350F',
    fontWeight: '600',
    marginBottom: 4,
    lineHeight: 18,
  },
  peekHintBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#8B5CF6',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 14,
    marginTop: 10,
    elevation: 2,
  },
  peekHintBtnDisabled: {
    opacity: 0.6,
  },
  peekHintBtnText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 13,
  },
  gameActionsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    marginTop: 18,
  },
  actionBtnSecondary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: '#C7D2FE',
    minWidth: 180,
  },
  actionBtnSecondaryText: {
    color: '#4F46E5',
    fontWeight: 'bold',
    fontSize: 12.5,
    textAlign: 'center',
  },
  gameInfoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 16,
    alignItems: 'center',
    marginBottom: 16,
    elevation: 4,
    shadowColor: '#475569',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    borderWidth: 2,
    borderColor: '#E2E8F0',
    borderBottomWidth: 4,
    borderBottomColor: '#CBD5E1',
  },
  gamePromptText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0F172A',
    textAlign: 'center',
  },
  gameSubPrompt: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 4,
    fontWeight: '600',
  },
  statsPillRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    gap: 6,
    flexWrap: 'wrap',
  },
  statPill: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statPillLabel: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '600',
  },
  statPillValue: {
    fontSize: 13,
    color: '#0F172A',
    fontWeight: 'bold',
  },
  actionButton: {
    marginTop: 20,
    alignSelf: 'center',
    borderRadius: 22,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  actionGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 22,
  },
  actionBtnText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 12.5,
    textAlign: 'center',
  },

  // 1. Memory Game Specifics (20 Progressive Levels)
  memoryHeaderCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 14,
    marginBottom: 12,
    elevation: 3,
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    borderWidth: 1.5,
    borderColor: '#DDD6FE',
  },
  memoryTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  memoryLevelBadge: {
    backgroundColor: '#8B5CF6',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  memoryLevelBadgeText: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 12,
  },
  memoryTierBadge: {
    backgroundColor: '#F5F3FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DDD6FE',
    maxWidth: '45%',
  },
  memoryTierBadgeText: {
    color: '#6D28D9',
    fontWeight: '800',
    fontSize: 11,
  },
  memoryStarsBadge: {
    backgroundColor: '#FEF9C3',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FDE047',
  },
  memoryStarsBadgeText: {
    color: '#854D0E',
    fontWeight: '900',
    fontSize: 12,
  },
  memoryProgressContainer: {
    marginBottom: 10,
  },
  memoryProgressBarTrack: {
    height: 8,
    backgroundColor: '#E2E8F0',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 4,
  },
  memoryProgressBarFill: {
    height: '100%',
    backgroundColor: '#8B5CF6',
    borderRadius: 4,
  },
  memoryProgressText: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '700',
    textAlign: 'right',
  },
  memoryPromptBox: {
    alignItems: 'center',
    paddingTop: 4,
  },
  memoryPromptText: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#1E293B',
    textAlign: 'center',
  },
  memoryHindiPromptText: {
    fontSize: 12.5,
    color: '#64748B',
    fontWeight: '600',
    marginTop: 2,
    textAlign: 'center',
  },
  memoryCluePill: {
    marginTop: 6,
    backgroundColor: '#EDE9FE',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#C4B5FD',
  },
  memoryClueText: {
    fontSize: 12,
    color: '#6D28D9',
    fontWeight: '700',
  },
  memoryArenaGradient: {
    borderRadius: 24,
    padding: 14,
    borderWidth: 3,
    borderColor: '#DDD6FE',
    marginBottom: 14,
    elevation: 3,
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    minHeight: 260,
  },
  memoryArenaHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  memoryArenaCategoryBadge: {
    fontSize: 12,
    fontWeight: '900',
    color: '#6D28D9',
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  memoryArenaTappedCount: {
    fontSize: 12,
    fontWeight: '800',
    color: '#4C1D95',
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  memoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10,
    alignItems: 'center',
    paddingVertical: 6,
  },
  memoryCardBase: {
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    overflow: 'hidden',
    borderWidth: 2.5,
    borderColor: '#E2E8F0',
    borderBottomWidth: 5,
    borderBottomColor: '#CBD5E1',
    position: 'relative',
  },
  memoryCardRevealed: {
    borderColor: '#8B5CF6',
    borderBottomColor: '#7C3AED',
  },
  memoryCardMatched: {
    borderColor: '#10B981',
    borderBottomColor: '#059669',
    backgroundColor: '#ECFDF5',
  },
  memoryCardFront: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 2,
  },
  memoryCardEmoji: {
    fontSize: 38,
    textAlign: 'center',
  },
  memoryCardLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#334155',
    marginTop: 2,
    textAlign: 'center',
  },
  memoryCardHindiLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#64748B',
    textAlign: 'center',
  },
  memoryCardCheckBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#10B981',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  memoryCardCheckText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '900',
  },
  memoryCardBackGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  memoryCardBackStar: {
    fontSize: 12,
    marginTop: 2,
  },
  memorySuccessCard: {
    borderRadius: 22,
    overflow: 'hidden',
    marginBottom: 14,
    elevation: 4,
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
  },
  memorySuccessGradient: {
    padding: 18,
    alignItems: 'center',
  },
  memorySuccessEmoji: {
    fontSize: 34,
    marginBottom: 4,
  },
  memorySuccessTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  memorySuccessSub: {
    fontSize: 13,
    color: '#ECFDF5',
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 14,
  },
  memorySuccessBtnRow: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    paddingHorizontal: 6,
  },
  memorySuccessNextBtn: {
    flex: 1.3,
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 2,
  },
  memorySuccessNextGradient: {
    paddingVertical: 11,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  memorySuccessReplayBtn: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  memoryNavBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    paddingVertical: 8,
    paddingHorizontal: 6,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 4,
  },
  memoryNavBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: 12,
    backgroundColor: '#F5F3FF',
  },
  memoryNavBtnDisabled: {
    backgroundColor: '#F1F5F9',
  },
  memoryNavBtnText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#7C3AED',
    textAlign: 'center',
  },
  memoryNavBtnTextDisabled: {
    color: '#94A3B8',
  },
  memoryNavBtnCenter: {
    flex: 1.15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: 12,
    backgroundColor: '#F5F3FF',
    borderWidth: 1,
    borderColor: '#DDD6FE',
  },
  memoryNavBtnCenterText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#7C3AED',
    textAlign: 'center',
  },
  memoryNavBtnReplay: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: 12,
    backgroundColor: '#EDE9FE',
  },
  memoryNavBtnReplayText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#6D28D9',
    textAlign: 'center',
  },

  // Memory Level Select Modal
  memoryLevelModalCard: {
    width: '92%',
    maxWidth: 420,
    maxHeight: '82%',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  memoryLevelModalTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  memoryLevelModalSubtitle: {
    fontSize: 11.5,
    color: '#EDE9FE',
    fontWeight: '700',
    marginTop: 2,
  },
  memoryLevelModalCloseBtn: {
    padding: 6,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    marginLeft: 8,
  },
  memoryLevelModalScroll: {
    maxHeight: 380,
  },
  memoryLevelModalScrollContent: {
    padding: 12,
  },
  memoryLevelGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
  },
  memoryLevelGridItem: {
    width: 58,
    height: 58,
    borderRadius: 14,
    backgroundColor: '#F5F3FF',
    borderWidth: 1.5,
    borderColor: '#DDD6FE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  memoryLevelGridItemCurrent: {
    backgroundColor: '#EDE9FE',
    borderColor: '#8B5CF6',
    borderWidth: 2.5,
  },
  memoryLevelGridItemLocked: {
    backgroundColor: '#F1F5F9',
    borderColor: '#CBD5E1',
    opacity: 0.6,
  },
  memoryLevelGridNum: {
    fontSize: 15,
    fontWeight: '900',
    color: '#6D28D9',
  },
  memoryLevelGridNumDone: {
    color: '#15803D',
  },
  memoryLevelGridNumCurrent: {
    color: '#5B21B6',
  },
  memoryLevelGridNumLocked: {
    color: '#94A3B8',
  },
  memoryLevelGridIcon: {
    fontSize: 10,
    marginTop: 1,
  },
  memoryLevelModalFooter: {
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: '#F8FAFC',
  },
  memoryLevelLegendRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  memoryLegendItem: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#475569',
  },

  // 2. Picture Match Specifics (50 Progressive Levels)
  matchHeaderCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 14,
    marginBottom: 12,
    elevation: 3,
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    borderWidth: 1.5,
    borderColor: '#A7F3D0',
  },
  matchTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  matchLevelBadge: {
    backgroundColor: '#10B981',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  matchLevelBadgeText: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 12,
  },
  matchTierBadge: {
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#A7F3D0',
    maxWidth: '45%',
  },
  matchTierBadgeText: {
    color: '#065F46',
    fontWeight: '800',
    fontSize: 11,
  },
  matchStarsBadge: {
    backgroundColor: '#FEF9C3',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FDE047',
  },
  matchStarsBadgeText: {
    color: '#854D0E',
    fontWeight: '900',
    fontSize: 12,
  },
  matchProgressContainer: {
    marginBottom: 10,
  },
  matchProgressBarTrack: {
    height: 8,
    backgroundColor: '#E2E8F0',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 4,
  },
  matchProgressBarFill: {
    height: '100%',
    backgroundColor: '#10B981',
    borderRadius: 4,
  },
  matchProgressText: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '700',
    textAlign: 'right',
  },
  matchPromptBox: {
    alignItems: 'center',
    paddingTop: 4,
  },
  matchPromptText: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#1E293B',
    textAlign: 'center',
  },
  matchHindiPromptText: {
    fontSize: 12.5,
    color: '#64748B',
    fontWeight: '600',
    marginTop: 2,
    textAlign: 'center',
  },
  matchCluePill: {
    marginTop: 6,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#6EE7B7',
  },
  matchClueText: {
    fontSize: 12,
    color: '#047857',
    fontWeight: '700',
  },
  matchShuffleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  matchShuffleBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#059669',
  },
  matchArenaGradient: {
    borderRadius: 24,
    padding: 12,
    borderWidth: 3,
    borderColor: '#A7F3D0',
    marginBottom: 14,
    elevation: 3,
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
  },
  matchColumnsWrapper: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  matchCol: {
    flex: 1,
  },
  matchColHeaderBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    paddingVertical: 6,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  matchColHeaderBadgeText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#065F46',
    letterSpacing: 0.5,
  },
  matchItemCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    borderWidth: 2,
    borderColor: '#E2E8F0',
    borderBottomWidth: 4.5,
    borderBottomColor: '#CBD5E1',
    position: 'relative',
  },
  matchItemSelected: {
    borderColor: '#F59E0B',
    borderBottomColor: '#D97706',
    backgroundColor: '#FEF3C7',
    elevation: 6,
  },
  matchItemMatched: {
    borderColor: '#10B981',
    borderBottomColor: '#059669',
    backgroundColor: '#ECFDF5',
    opacity: 0.85,
  },
  matchBigEmoji: {
    fontSize: 36,
    textAlign: 'center',
  },
  matchWordText: {
    fontSize: 15,
    fontWeight: '900',
    color: '#0F172A',
    textAlign: 'center',
  },
  matchHindiText: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '700',
    marginTop: 1,
    textAlign: 'center',
  },
  matchCheckBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#10B981',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  matchCheckBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '900',
  },
  matchSuccessCard: {
    borderRadius: 22,
    overflow: 'hidden',
    marginBottom: 14,
    elevation: 4,
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
  },
  matchSuccessGradient: {
    padding: 18,
    alignItems: 'center',
  },
  matchSuccessEmoji: {
    fontSize: 34,
    marginBottom: 4,
  },
  matchSuccessTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  matchSuccessSub: {
    fontSize: 13,
    color: '#ECFDF5',
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 14,
  },
  matchSuccessBtnRow: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    paddingHorizontal: 6,
  },
  matchSuccessNextBtn: {
    flex: 1.3,
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 2,
  },
  matchSuccessNextGradient: {
    paddingVertical: 11,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  matchSuccessReplayBtn: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  matchNavBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    paddingVertical: 8,
    paddingHorizontal: 6,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 4,
  },
  matchNavBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: 12,
    backgroundColor: '#ECFDF5',
  },
  matchNavBtnDisabled: {
    backgroundColor: '#F1F5F9',
  },
  matchNavBtnText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#059669',
    textAlign: 'center',
  },
  matchNavBtnTextDisabled: {
    color: '#94A3B8',
  },
  matchNavBtnCenter: {
    flex: 1.15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: 12,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  matchNavBtnCenterText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#059669',
    textAlign: 'center',
  },
  matchNavBtnReplay: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: 12,
    backgroundColor: '#F0FDF4',
  },
  matchNavBtnReplayText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#047857',
    textAlign: 'center',
  },

  // Picture Match Level Select Modal
  matchLevelModalCard: {
    width: '92%',
    maxWidth: 420,
    maxHeight: '82%',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  matchLevelModalTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  matchLevelModalSubtitle: {
    fontSize: 11.5,
    color: '#D1FAE5',
    fontWeight: '700',
    marginTop: 2,
  },
  matchLevelModalCloseBtn: {
    padding: 6,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    marginLeft: 8,
  },
  matchLevelModalScroll: {
    maxHeight: 380,
  },
  matchLevelModalScrollContent: {
    padding: 12,
  },
  matchLevelGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
  },
  matchLevelGridItem: {
    width: 54,
    height: 54,
    borderRadius: 14,
    backgroundColor: '#ECFDF5',
    borderWidth: 1.5,
    borderColor: '#A7F3D0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  matchLevelGridItemCurrent: {
    backgroundColor: '#FEF3C7',
    borderColor: '#F59E0B',
    borderWidth: 2.5,
  },
  matchLevelGridItemLocked: {
    backgroundColor: '#F1F5F9',
    borderColor: '#CBD5E1',
    opacity: 0.6,
  },
  matchLevelGridNum: {
    fontSize: 14,
    fontWeight: '900',
    color: '#065F46',
  },
  matchLevelGridNumDone: {
    color: '#15803D',
  },
  matchLevelGridNumCurrent: {
    color: '#B45309',
  },
  matchLevelGridNumLocked: {
    color: '#94A3B8',
  },
  matchLevelGridIcon: {
    fontSize: 10,
    marginTop: 1,
  },
  matchLevelModalFooter: {
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: '#F8FAFC',
  },
  matchLevelLegendRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  matchLegendItem: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#475569',
  },

  // 3. Animal Puzzle Specifics (3D Chunky Toy Board & Vibrant Pastel Pieces)
  puzzleGameWrapper: {
    flex: 1,
    justifyContent: 'space-between',
    paddingBottom: 8,
  },
  puzzleUnifiedHeaderCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 10,
    marginBottom: 8,
    borderWidth: 2,
    borderColor: '#E0E7FF',
    borderBottomWidth: 4.5,
    borderBottomColor: '#C7D2FE',
    elevation: 3,
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 5,
  },
  puzzleTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 10,
  },
  puzzleHeaderTitleGroup: {
    flex: 1,
  },
  puzzleMissionBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 8,
    paddingVertical: 3.5,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#C7D2FE',
    marginBottom: 3,
  },
  puzzleMissionBadgeText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#4F46E5',
    letterSpacing: 0.5,
  },
  puzzleHeaderTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: '#1E1B4B',
    lineHeight: 18,
  },
  puzzleHeaderSubtext: {
    fontSize: 11,
    color: '#6B7280',
    fontWeight: '600',
    marginTop: 1,
  },
  puzzleStatsCol: {
    alignItems: 'center',
    gap: 5,
  },
  puzzleMoves3DBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 12,
    paddingVertical: 3,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#FDE68A',
    borderBottomWidth: 3.5,
    borderBottomColor: '#F59E0B',
    alignItems: 'center',
    minWidth: 64,
  },
  puzzleMoves3DLabel: {
    fontSize: 8.5,
    fontWeight: '900',
    color: '#B45309',
    letterSpacing: 0.8,
  },
  puzzleMoves3DValue: {
    fontSize: 15,
    fontWeight: '900',
    color: '#78350F',
    lineHeight: 17,
  },
  puzzleProgressPill: {
    backgroundColor: '#EDE9FE',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#DDD6FE',
    alignItems: 'center',
  },
  puzzleProgressPillSolved: {
    backgroundColor: '#DCFCE7',
    borderColor: '#86EFAC',
  },
  puzzleProgressText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#6D28D9',
  },
  puzzleProgressTextSolved: {
    color: '#15803D',
  },
  puzzleTrainContainer: {
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    padding: 8,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  puzzleTrainLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
    paddingHorizontal: 2,
  },
  puzzleTrainLabel: {
    fontSize: 11.5,
    fontWeight: '900',
    color: '#4338CA',
  },
  puzzlePreviewScrollContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 3,
    paddingHorizontal: 2,
    gap: 8,
  },
  puzzlePreviewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 5,
  },
  puzzlePreviewPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
    gap: 7,
    minWidth: 106,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
  },
  puzzlePreviewPillCorrect: {
    borderColor: '#10B981',
    backgroundColor: '#ECFDF5',
  },
  puzzlePreviewPillLion: {
    borderColor: '#FCD34D',
    backgroundColor: '#FFFBEB',
  },
  puzzlePreviewPillTiger: {
    borderColor: '#FDBA74',
    backgroundColor: '#FFF7ED',
  },
  puzzlePreviewPillPanda: {
    borderColor: '#86EFAC',
    backgroundColor: '#F0FDF4',
  },
  puzzlePreviewPillKoala: {
    borderColor: '#93C5FD',
    backgroundColor: '#EFF6FF',
  },
  puzzlePreviewNumBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  puzzlePreviewNumBadgeTiger: {
    backgroundColor: '#F97316',
  },
  puzzlePreviewNumBadgePanda: {
    backgroundColor: '#10B981',
  },
  puzzlePreviewNumBadgeKoala: {
    backgroundColor: '#3B82F6',
  },
  puzzlePreviewNumBadgeCorrect: {
    backgroundColor: '#10B981',
  },
  puzzlePreviewNumText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  puzzlePreviewEmoji: {
    fontSize: 20,
  },
  puzzlePreviewText: {
    fontSize: 12.5,
    fontWeight: '900',
    color: '#334155',
  },
  puzzlePreviewTextCorrect: {
    color: '#047857',
  },
  puzzlePreviewCheck: {
    fontSize: 12,
    fontWeight: '900',
    color: '#10B981',
    marginLeft: 2,
  },
  puzzleTrainScrollHintBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#C7D2FE',
  },
  puzzleTrainScrollHintText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#4F46E5',
  },

  // Integrated Top Card Hint Pill
  puzzleTopHintPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    borderRadius: 12,
    paddingHorizontal: 9,
    paddingVertical: 5,
    marginTop: 8,
    borderWidth: 1.5,
    borderColor: '#FDE68A',
    gap: 6,
  },
  puzzleTopHintIcon: {
    fontSize: 13,
  },
  puzzleTopHintText: {
    flex: 1,
    fontSize: 10.5,
    fontWeight: '700',
    color: '#92400E',
  },
  puzzleTopHintHighlight: {
    fontWeight: '900',
    color: '#78350F',
  },
  puzzleTopHintAudioBadge: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 5,
    paddingVertical: 1.5,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  puzzleTopHintAudioText: {
    fontSize: 10,
  },

  // Backward compatibility placeholders
  puzzleMissionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 12,
    marginBottom: 12,
  },
  puzzleMissionHeaderRow: {
    flexDirection: 'row',
  },
  puzzleMissionPromptText: {
    fontSize: 15,
  },
  puzzleMissionSubPrompt: {
    fontSize: 11,
  },
  puzzleTargetPreview: {
    marginBottom: 12,
  },
  puzzlePreviewHeader: {
    flexDirection: 'row',
  },
  puzzleGoalTitleRow: {
    flexDirection: 'row',
  },
  puzzlePreviewTitle: {
    fontSize: 12,
  },
  puzzlePreviewSubtitle: {
    fontSize: 10,
  },

  // 2x3 Board Tray (Chunky Wooden Playground Tray)
  puzzleBoard2x3Frame: {
    borderRadius: 32,
    borderWidth: 2,
    borderColor: '#FDE68A',
    elevation: 6,
    shadowColor: '#B45309',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.22,
    shadowRadius: 10,
    marginBottom: 10,
  },
  puzzleBoard2x3: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignSelf: 'center',
    backgroundColor: '#FFFBEB',
    borderRadius: 28,
    borderWidth: 3.5,
    borderColor: '#FDE68A',
    borderBottomWidth: 6.5,
    borderBottomColor: '#F59E0B',
    marginBottom: 10,
    elevation: 5,
    shadowColor: '#B45309',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.16,
    shadowRadius: 8,
  },
  puzzleTileWrapper: {
    position: 'relative',
    zIndex: 5,
    elevation: 3,
  },
  puzzleTileWrapperSelected: {
    zIndex: 30,
    elevation: 12,
  },
  puzzleAnimalCard: {
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'space-between',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.14,
    shadowRadius: 4,
    borderWidth: 2.5,
    borderBottomWidth: 5.5,
    paddingTop: 8,
    paddingBottom: 7,
    paddingHorizontal: 4,
    overflow: 'hidden',
  },
  puzzleTileSelected: {
    borderColor: '#4F46E5',
    borderBottomColor: '#3730A3',
    backgroundColor: '#EEF2FF',
    elevation: 8,
  },
  puzzleTileCorrect: {
    // Gentle celebration state
  },
  puzzleNumBadge: {
    position: 'absolute',
    top: 6,
    left: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    elevation: 1,
    zIndex: 2,
  },
  puzzleNumBadgeText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  puzzleCorrectCheckBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#10B981',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    elevation: 2,
    zIndex: 2,
  },
  puzzleCorrectCheckText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  puzzleEmojiBackdrop: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
    marginBottom: 2,
  },
  puzzleAnimalEmoji: {
    fontSize: 36,
  },
  puzzleAnimalName: {
    fontSize: 13,
    fontWeight: '900',
    lineHeight: 16,
  },
  puzzleAnimalHindi: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#64748B',
    lineHeight: 13,
    marginBottom: 2,
  },
  puzzleSpotStatusPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  puzzleSpotNeutralPill: {
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
  },
  puzzleSpotCorrectPill: {
    backgroundColor: '#DCFCE7',
    borderWidth: 1,
    borderColor: '#86EFAC',
  },
  puzzleSpotStatusText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#64748B',
  },
  puzzleSpotCorrectText: {
    color: '#15803D',
  },

  // Empty Sunken Slot
  puzzleEmptySlot: {
    backgroundColor: '#FFF7ED',
    borderRadius: 22,
    borderWidth: 2.5,
    borderStyle: 'dashed',
    borderColor: '#FDBA74',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 8,
    paddingBottom: 8,
    paddingHorizontal: 4,
    position: 'relative',
    overflow: 'hidden',
  },
  puzzleSpotWatermarkBadge: {
    backgroundColor: 'rgba(251, 146, 60, 0.25)',
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 7,
  },
  puzzleSpotWatermarkBadgeHighlight: {
    backgroundColor: '#4F46E5',
  },
  puzzleSpotWatermarkText: {
    fontSize: 9.5,
    fontWeight: '900',
    color: '#C2410C',
  },
  puzzleSpotWatermarkTextHighlight: {
    color: '#FFFFFF',
  },
  puzzleEmptySlotHighlighted: {
    borderColor: '#6366F1',
    backgroundColor: '#EEF2FF',
    borderStyle: 'solid',
    borderWidth: 2.5,
    borderBottomWidth: 5,
    borderBottomColor: '#4F46E5',
    elevation: 4,
  },
  puzzleEmptyPawEmoji: {
    fontSize: 32,
    opacity: 0.6,
  },
  puzzleEmptyPawHighlight: {
    opacity: 1,
    fontSize: 34,
  },
  puzzleEmptySlotText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#C2410C',
  },
  puzzleEmptySlotTextHighlight: {
    color: '#4F46E5',
    fontWeight: '900',
  },

  puzzleActionsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
    marginBottom: 6,
    width: '100%',
    paddingHorizontal: 4,
  },
  puzzleActionBtnFlex: {
    flex: 1,
    minWidth: 0,
    paddingHorizontal: 4,
  },

  // 3D Bottom Actions
  actionBtnSecondary3D: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 24,
    paddingVertical: 11,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#C7D2FE',
    borderBottomWidth: 4,
    borderBottomColor: '#A5B4FC',
    elevation: 2,
    minWidth: 180,
  },
  actionButton3D: {
    borderRadius: 20,
    elevation: 3,
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  actionGradient3D: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    paddingHorizontal: 6,
    paddingVertical: 11,
    borderRadius: 20,
    borderBottomWidth: 4,
    borderBottomColor: '#3730A3',
  },

  // 4. Counting Game Specifics (50 Complete Playable Levels)
  countingHeaderCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 14,
    marginBottom: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    borderWidth: 1.5,
    borderColor: '#FDE68A',
  },
  countingTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  countingLevelBadge: {
    backgroundColor: '#F59E0B',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  countingLevelBadgeText: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 12,
  },
  countingTierBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FDE68A',
    maxWidth: '45%',
  },
  countingTierBadgeText: {
    color: '#92400E',
    fontWeight: '800',
    fontSize: 11,
  },
  countingStarsBadge: {
    backgroundColor: '#FEF9C3',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FDE047',
  },
  countingStarsBadgeText: {
    color: '#854D0E',
    fontWeight: '900',
    fontSize: 12,
  },
  countingProgressContainer: {
    marginBottom: 10,
  },
  countingProgressBarTrack: {
    height: 8,
    backgroundColor: '#E2E8F0',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 4,
  },
  countingProgressBarFill: {
    height: '100%',
    backgroundColor: '#F59E0B',
    borderRadius: 4,
  },
  countingProgressText: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '700',
    textAlign: 'right',
  },
  countingPromptBox: {
    alignItems: 'center',
    paddingTop: 4,
  },
  countingPromptText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E293B',
    textAlign: 'center',
  },
  countingHindiPromptText: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '600',
    marginTop: 2,
    textAlign: 'center',
  },
  countingCluePill: {
    marginTop: 6,
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  countingClueText: {
    fontSize: 12,
    color: '#1D4ED8',
    fontWeight: '700',
  },
  countingArena: {
    backgroundColor: '#FFFBEB',
    borderRadius: 20,
    padding: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FDE68A',
    marginBottom: 16,
  },
  countingArenaGradient: {
    borderRadius: 24,
    padding: 16,
    borderWidth: 3,
    borderColor: '#FDE68A',
    marginBottom: 14,
    elevation: 3,
    shadowColor: '#F59E0B',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    minHeight: 280,
  },
  countingArenaHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
    paddingHorizontal: 4,
  },
  countingArenaCategoryBadge: {
    fontSize: 12,
    fontWeight: '900',
    color: '#B45309',
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  countingArenaTappedCount: {
    fontSize: 12,
    fontWeight: '800',
    color: '#78350F',
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  countingItemsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
    alignItems: 'center',
    paddingVertical: 8,
  },
  countItemCard: {
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    borderWidth: 2.5,
    borderBottomWidth: 5,
    position: 'relative',
  },
  countItemEmoji: {
    textAlign: 'center',
  },
  countItemBadge: {
    position: 'absolute',
    bottom: -6,
    right: -6,
    backgroundColor: '#F59E0B',
    minWidth: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    paddingHorizontal: 4,
  },
  countItemBadgeTapped: {
    backgroundColor: '#10B981',
  },
  countItemBadgeNum: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '900',
  },
  countingSuccessCard: {
    borderRadius: 22,
    overflow: 'hidden',
    marginBottom: 14,
    elevation: 4,
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
  },
  countingSuccessGradient: {
    padding: 18,
    alignItems: 'center',
  },
  countingSuccessEmoji: {
    fontSize: 34,
    marginBottom: 4,
  },
  countingSuccessTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  countingSuccessSub: {
    fontSize: 13,
    color: '#ECFDF5',
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 14,
  },
  countingSuccessBtnRow: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    paddingHorizontal: 6,
  },
  countingSuccessNextBtn: {
    flex: 1.3,
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 2,
  },
  countingSuccessNextGradient: {
    paddingVertical: 11,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countingSuccessReplayBtn: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  countOptionsSection: {
    marginBottom: 14,
    alignItems: 'center',
  },
  countPickTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#475569',
    textAlign: 'center',
    marginBottom: 10,
  },
  countOptionsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    width: '100%',
    paddingHorizontal: 6,
  },
  countOptionButton: {
    borderRadius: 18,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
  },
  countOptionGradient: {
    width: 64,
    height: 64,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  countOptionButton3D: {
    flex: 1,
    maxWidth: 86,
    borderRadius: 18,
    elevation: 4,
    shadowColor: '#D97706',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  countOptionGradient3D: {
    width: '100%',
    height: 64,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderBottomWidth: 4,
    borderBottomColor: '#B45309',
  },
  countOptionNumber: {
    fontSize: 28,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  countingNavBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    paddingVertical: 8,
    paddingHorizontal: 6,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 4,
  },
  countingNavBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: 12,
    backgroundColor: '#FEF3C7',
  },
  countingNavBtnDisabled: {
    backgroundColor: '#F1F5F9',
  },
  countingNavBtnText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#B45309',
    textAlign: 'center',
  },
  countingNavBtnTextDisabled: {
    color: '#94A3B8',
  },
  countingNavBtnCenter: {
    flex: 1.15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: 12,
    backgroundColor: '#ECFEFF',
    borderWidth: 1,
    borderColor: '#A5F3FC',
  },
  countingNavBtnCenterText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#0891B2',
    textAlign: 'center',
  },
  countingNavBtnReplay: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: 12,
    backgroundColor: '#FFFBEB',
  },
  countingNavBtnReplayText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#B45309',
    textAlign: 'center',
  },

  // Counting Level Select Modal
  countingLevelModalCard: {
    width: '92%',
    maxWidth: 420,
    maxHeight: '82%',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  countingLevelModalTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  countingLevelModalSubtitle: {
    fontSize: 11.5,
    color: '#FEF3C7',
    fontWeight: '700',
    marginTop: 2,
  },
  countingLevelModalCloseBtn: {
    padding: 6,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    marginLeft: 8,
  },
  countingLevelModalScroll: {
    maxHeight: 380,
  },
  countingLevelModalScrollContent: {
    padding: 12,
  },
  countingLevelGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
  },
  countingLevelGridItem: {
    width: 54,
    height: 54,
    borderRadius: 14,
    backgroundColor: '#EFF6FF',
    borderWidth: 1.5,
    borderColor: '#BFDBFE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  countingLevelGridItemCurrent: {
    backgroundColor: '#FEF3C7',
    borderColor: '#F59E0B',
    borderWidth: 2.5,
  },
  countingLevelGridItemLocked: {
    backgroundColor: '#F1F5F9',
    borderColor: '#CBD5E1',
    opacity: 0.6,
  },
  countingLevelGridNum: {
    fontSize: 14,
    fontWeight: '900',
    color: '#1E40AF',
  },
  countingLevelGridNumDone: {
    color: '#15803D',
  },
  countingLevelGridNumCurrent: {
    color: '#B45309',
  },
  countingLevelGridNumLocked: {
    color: '#94A3B8',
  },
  countingLevelGridIcon: {
    fontSize: 10,
    marginTop: 1,
  },
  countingLevelModalFooter: {
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: '#F8FAFC',
  },
  countingLevelLegendRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  countingLegendItem: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#475569',
  },

  // 5. Balloon Pop Specifics
  balloonHeaderCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 12,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: '#FCE7F3',
    borderBottomWidth: 4,
    borderBottomColor: '#F472B6',
    elevation: 3,
    shadowColor: '#EC4899',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  balloonTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  balloonHeaderTitleGroup: {
    flex: 1,
    paddingRight: 8,
  },
  balloonMissionBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#FDF2F8',
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FBCFE8',
    marginBottom: 3,
  },
  balloonMissionBadgeText: {
    fontSize: 9.5,
    fontWeight: '900',
    color: '#DB2777',
    letterSpacing: 0.5,
  },
  balloonHeaderTitle: {
    fontSize: 15,
    fontWeight: '900',
    color: '#831843',
  },
  balloonScore3DBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 12,
    paddingVertical: 3,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#FDE68A',
    borderBottomWidth: 3.5,
    borderBottomColor: '#F59E0B',
    alignItems: 'center',
    minWidth: 70,
  },
  balloonScore3DLabel: {
    fontSize: 8.5,
    fontWeight: '900',
    color: '#B45309',
    letterSpacing: 0.8,
  },
  balloonScore3DValue: {
    fontSize: 15,
    fontWeight: '900',
    color: '#78350F',
    lineHeight: 18,
  },
  balloonNoticePill: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  balloonNoticePillAlert: {
    backgroundColor: '#FFFBEB',
    borderColor: '#FDE68A',
  },
  balloonNoticeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#475569',
  },
  balloonNoticeTextCombo: {
    color: '#065F46',
  },
  balloonNoticeTextAlert: {
    color: '#B45309',
  },
  balloonProgressBar: {
    width: '100%',
    height: 10,
    backgroundColor: '#E2E8F0',
    borderRadius: 5,
    marginVertical: 8,
    overflow: 'hidden',
  },
  balloonProgressFill: {
    height: '100%',
    backgroundColor: '#EC4899',
    borderRadius: 5,
  },
  balloonSkyArena: {
    borderRadius: 24,
    padding: 12,
    overflow: 'hidden',
    borderWidth: 2.5,
    borderColor: '#BAE6FD',
    marginBottom: 8,
  },
  cloudsDecoration: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    marginBottom: 6,
  },
  balloonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    gap: 8,
  },
  balloonGrid4x4: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  balloonContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 3,
  },
  balloonTouchable: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  balloonBody: {
    borderRadius: 34,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderBottomWidth: 3.5,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
  },
  balloonShine: {
    position: 'absolute',
    top: 6,
    left: 8,
    width: 12,
    height: 18,
    borderRadius: 9,
    backgroundColor: 'rgba(255,255,255,0.45)',
    transform: [{ rotate: '-25deg' }],
  },
  balloonSurpriseEmoji: {
    fontSize: 22,
  },
  balloonKnot: {
    width: 10,
    height: 7,
    borderRadius: 3,
    marginTop: -2,
  },
  balloonString: {
    width: 2,
    height: 14,
    backgroundColor: 'rgba(0,0,0,0.22)',
  },
  balloonBurstEffect: {
    justifyContent: 'center',
    alignItems: 'center',
  },

  // 6. Shape & Colors Specifics (50 Complete Playable Levels)
  shapesHeaderCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 14,
    marginBottom: 14,
    borderWidth: 2,
    borderColor: '#E0E7FF',
    borderBottomWidth: 5,
    borderBottomColor: '#C7D2FE',
    elevation: 3,
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
  },
  shapesTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  shapesLevelBadge: {
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#C7D2FE',
  },
  shapesLevelBadgeText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#4F46E5',
    letterSpacing: 0.5,
  },
  shapesTierBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FDE68A',
    flex: 1,
    marginHorizontal: 8,
    alignItems: 'center',
  },
  shapesTierBadgeText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#B45309',
  },
  shapesStarsBadge: {
    backgroundColor: '#FEF9C3',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FACC15',
  },
  shapesStarsBadgeText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#854D0E',
  },
  shapesProgressContainer: {
    marginBottom: 10,
  },
  shapesProgressBarTrack: {
    height: 8,
    backgroundColor: '#E2E8F0',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 4,
  },
  shapesProgressBarFill: {
    height: '100%',
    backgroundColor: '#10B981',
    borderRadius: 4,
  },
  shapesProgressText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
    textAlign: 'right',
  },
  shapesPromptBox: {
    alignItems: 'center',
    paddingTop: 4,
  },
  shapesPromptText: {
    fontSize: 19,
    fontWeight: '900',
    color: '#1E1B4B',
    textAlign: 'center',
  },
  shapesHindiPromptText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#6366F1',
    textAlign: 'center',
    marginTop: 2,
  },
  shapesCluePill: {
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 6,
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  shapesClueText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#15803D',
  },
  shapeTargetBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 22,
    padding: 14,
    alignItems: 'center',
    borderWidth: 3,
    borderBottomWidth: 6,
    marginBottom: 14,
    elevation: 3,
  },
  shapeTargetEmoji: {
    fontSize: 56,
    marginBottom: 4,
  },
  shapeTargetName: {
    fontSize: 22,
    fontWeight: '900',
    color: '#0F172A',
  },
  shapeTargetHindi: {
    fontSize: 14,
    fontWeight: '700',
    color: '#64748B',
    marginTop: 2,
  },
  shapesSuccessCard: {
    borderRadius: 22,
    overflow: 'hidden',
    marginVertical: 12,
    elevation: 5,
  },
  shapesSuccessGradient: {
    padding: 20,
    alignItems: 'center',
  },
  shapesSuccessEmoji: {
    fontSize: 48,
    marginBottom: 8,
  },
  shapesSuccessTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  shapesSuccessSub: {
    fontSize: 14,
    fontWeight: '700',
    color: '#D1FAE5',
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 16,
  },
  shapesSuccessBtnRow: {
    flexDirection: 'row',
    gap: 6,
    width: '100%',
    paddingHorizontal: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  shapesSuccessNextBtn: {
    borderRadius: 16,
    overflow: 'hidden',
    flex: 1.3,
  },
  shapesSuccessNextGradient: {
    paddingVertical: 12,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shapesSuccessReplayBtn: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shapeChoicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 6,
    marginBottom: 10,
  },
  shapeChoiceCard: {
    width: '49%',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    borderWidth: 2.5,
    borderBottomWidth: 5,
    marginBottom: 6,
    overflow: 'hidden',
  },
  shapeChoiceCardSix: {
    width: '49%',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    elevation: 2,
    borderWidth: 2,
    borderBottomWidth: 4,
    marginBottom: 6,
    overflow: 'hidden',
  },
  shapeChoiceTouchable: {
    padding: 12,
    alignItems: 'center',
  },
  shapeChoiceEmoji: {
    fontSize: 40,
    marginBottom: 4,
  },
  shapeChoiceEmojiSmall: {
    fontSize: 32,
    marginBottom: 2,
  },
  shapeChoiceTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
  },
  shapeChoiceTitleSmall: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0F172A',
  },
  shapeChoiceColorText: {
    fontSize: 13,
    fontWeight: '700',
    marginTop: 2,
  },
  shapeChoiceColorTextSmall: {
    fontSize: 11.5,
    fontWeight: '700',
    marginTop: 1,
  },
  shapesNavBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 6,
    marginVertical: 12,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    elevation: 2,
    gap: 4,
  },
  shapesNavBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: 14,
    backgroundColor: '#EEF2FF',
  },
  shapesNavBtnDisabled: {
    backgroundColor: '#F1F5F9',
    opacity: 0.55,
  },
  shapesNavBtnText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#4F46E5',
    textAlign: 'center',
  },
  shapesNavBtnTextDisabled: {
    color: '#94A3B8',
  },
  shapesNavBtnCenter: {
    flex: 1.15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: 14,
    backgroundColor: '#ECFEFF',
  },
  shapesNavBtnCenterText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#0891B2',
    textAlign: 'center',
  },
  shapesNavBtnReplay: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: 14,
    backgroundColor: '#FEF3C7',
  },
  shapesNavBtnReplayText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#D97706',
    textAlign: 'center',
  },
  shapesLevelModalCard: {
    width: '94%',
    maxWidth: 420,
    maxHeight: '82%',
    backgroundColor: '#FFFFFF',
    borderRadius: 26,
    overflow: 'hidden',
    elevation: 10,
  },
  shapesLevelModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  shapesLevelModalTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  shapesLevelModalSubtitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#E0E7FF',
    marginTop: 2,
  },
  shapesLevelModalCloseBtn: {
    padding: 6,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 18,
  },
  shapesLevelModalScroll: {
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  shapesLevelModalScrollContent: {
    paddingBottom: 16,
  },
  shapesLevelGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 8,
  },
  shapesLevelGridItem: {
    width: '18%',
    aspectRatio: 1,
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  shapesLevelGridItemDone: {
    backgroundColor: '#ECFDF5',
    borderColor: '#10B981',
  },
  shapesLevelGridItemCurrent: {
    backgroundColor: '#EEF2FF',
    borderColor: '#4F46E5',
    borderWidth: 2.5,
  },
  shapesLevelGridItemLocked: {
    backgroundColor: '#F1F5F9',
    borderColor: '#E2E8F0',
    opacity: 0.5,
  },
  shapesLevelGridNum: {
    fontSize: 13,
    fontWeight: '800',
    color: '#334155',
  },
  shapesLevelGridNumDone: {
    color: '#047857',
  },
  shapesLevelGridNumCurrent: {
    color: '#4F46E5',
    fontWeight: '900',
  },
  shapesLevelGridNumLocked: {
    color: '#94A3B8',
  },
  shapesLevelGridIcon: {
    fontSize: 11,
    marginTop: 1,
  },
  shapesLevelModalFooter: {
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: '#F8FAFC',
  },
  shapesLevelLegendRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  shapesLegendItem: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#475569',
  },

  // Celebration Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  celebrationModalCard: {
    width: '100%',
    maxWidth: 360,
    borderRadius: 28,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  celebrationEmoji: {
    fontSize: 44,
    marginBottom: 8,
  },
  celebrationTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  celebrationMessage: {
    fontSize: 15,
    color: '#F3E8FF',
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 22,
  },
  celebrationScorePill: {
    backgroundColor: '#FEF08A',
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 18,
    marginTop: 16,
  },
  celebrationScoreText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#854D0E',
  },
  celebrationBtnRow: {
    flexDirection: 'row',
    marginTop: 22,
    gap: 6,
    width: '100%',
    paddingHorizontal: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  celebrationPlayBtn: {
    borderRadius: 18,
    overflow: 'hidden',
    flex: 1.2,
  },
  celebrationBtnGrad: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  celebrationBtnText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
    textAlign: 'center',
  },
  celebrationMenuBtn: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  celebrationMenuBtnText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
  btnIconSpacing: {
    marginRight: 4,
  },
  cloudEmoji: {
    fontSize: 28,
    opacity: 0.8,
  },
  
  sunEmoji: {
    fontSize: 32,
    opacity: 0.8,
  },
  burstEmoji: {
    fontSize: 34,
  },
  burstBonusText: {
    fontSize: 18,
    color: '#D97706',
    fontWeight: 'bold',
  },
  heroTrophyEmoji: {
    fontSize: 46,
  },
  countOptionTouchable: {
    width: '100%',
    height: '100%',
  },
  countOptionButton3DWrong: {
    shadowColor: '#DC2626',
  },
  countOptionGradient3DWrong: {
    borderBottomColor: '#991B1B',
  },
  countOptionWrongBadge: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#DC2626',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
  },
  countOptionWrongBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '900',
  },
  wrongModalCard: {
    width: '86%',
    maxWidth: 320,
    borderRadius: 26,
    overflow: 'hidden',
    elevation: 10,
    shadowColor: '#DC2626',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
  },
  wrongIconCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  wrongEmoji: {
    fontSize: 34,
  },
  wrongTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  wrongMessage: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FEF2F2',
    textAlign: 'center',
    marginTop: 6,
  },
  wrongSubtext: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    marginTop: 4,
  },
  wrongTryAgainBtn: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    paddingHorizontal: 28,
    borderRadius: 20,
    marginTop: 18,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
  },
  wrongTryAgainText: {
    color: '#DC2626',
    fontSize: 16,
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