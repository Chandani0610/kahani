// src/screens/nursery/games/games/AnimalSoundsGame.jsx
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Vibration,
  useWindowDimensions,
  Platform,
  StatusBar,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import SoundHelper from '../../../../utils/SoundHelper';
import safeStorage from '../../../../utils/storage';
import { useScreenInsets } from '../../../../hooks/useScreenInsets';
import {
  AnimatedPressable,
  CelebrationConfetti,
  FadeSlideIn,
  useShakeAnimation,
} from '../../../../components/AnimatedUI';

const STORAGE_KEY = '@kahaniland_animal_sounds_progress';

// ========== 36 NURSERY ANIMALS WITH SOUNDS & HINDI NAMES ==========
const ANIMALS = [
  { id: 'cat', name: 'Cat', hindi: 'बिल्ली', emoji: '🐱', sound: 'Meow meow!', bg: ['#FF6B6B', '#EE5253'] },
  { id: 'dog', name: 'Dog', hindi: 'कुत्ता', emoji: '🐶', sound: 'Woof woof!', bg: ['#10B981', '#059669'] },
  { id: 'cow', name: 'Cow', hindi: 'गाय', emoji: '🐮', sound: 'Moo moo!', bg: ['#F59E0B', '#D97706'] },
  { id: 'sheep', name: 'Sheep', hindi: 'भेड़', emoji: '🐑', sound: 'Baa baa!', bg: ['#6366F1', '#4F46E5'] },
  { id: 'horse', name: 'Horse', hindi: 'घोड़ा', emoji: '🐴', sound: 'Neigh neigh!', bg: ['#8B5CF6', '#7C3AED'] },
  { id: 'pig', name: 'Pig', hindi: 'सूअर', emoji: '🐷', sound: 'Oink oink!', bg: ['#EC4899', '#DB2777'] },
  { id: 'rabbit', name: 'Rabbit', hindi: 'खरगोश', emoji: '🐰', sound: 'Hop hop!', bg: ['#14B8A6', '#0D9488'] },
  { id: 'rooster', name: 'Rooster', hindi: 'मुर्गा', emoji: '🐓', sound: 'Cock-a-doodle-doo!', bg: ['#EF4444', '#DC2626'] },
  { id: 'hen', name: 'Hen', hindi: 'मुर्गी', emoji: '🐔', sound: 'Cluck cluck!', bg: ['#F97316', '#EA580C'] },
  { id: 'goat', name: 'Goat', hindi: 'बकरी', emoji: '🐐', sound: 'Maa maa!', bg: ['#84CC16', '#65A30D'] },
  { id: 'donkey', name: 'Donkey', hindi: 'गधा', emoji: '🫏', sound: 'Hee-haw!', bg: ['#6B7280', '#4B5563'] },
  { id: 'camel', name: 'Camel', hindi: 'ऊँट', emoji: '🐪', sound: 'Grunt grunt!', bg: ['#D97706', '#B45309'] },
  { id: 'lion', name: 'Lion', hindi: 'शेर', emoji: '🦁', sound: 'Roar!', bg: ['#EC4899', '#BE185D'] },
  { id: 'tiger', name: 'Tiger', hindi: 'बाघ', emoji: '🐯', sound: 'Grrr!', bg: ['#F59E0B', '#B45309'] },
  { id: 'elephant', name: 'Elephant', hindi: 'हाथी', emoji: '🐘', sound: 'Pawoo!', bg: ['#3B82F6', '#1D4ED8'] },
  { id: 'monkey', name: 'Monkey', hindi: 'बंदर', emoji: '🐵', sound: 'Ooh ooh aah aah!', bg: ['#FB923C', '#C2410C'] },
  { id: 'bear', name: 'Bear', hindi: 'भालू', emoji: '🐻', sound: 'Growl!', bg: ['#78716C', '#57534E'] },
  { id: 'panda', name: 'Panda', hindi: 'पांडा', emoji: '🐼', sound: 'Nom nom!', bg: ['#64748B', '#334155'] },
  { id: 'giraffe', name: 'Giraffe', hindi: 'जिराफ़', emoji: '🦒', sound: 'Hum bleat!', bg: ['#FBBF24', '#D97706'] },
  { id: 'zebra', name: 'Zebra', hindi: 'ज़ेब्रा', emoji: '🦓', sound: 'Whinny!', bg: ['#374151', '#111827'] },
  { id: 'deer', name: 'Deer', hindi: 'हिरण', emoji: '🦌', sound: 'Snort!', bg: ['#A855F7', '#7E22CE'] },
  { id: 'fox', name: 'Fox', hindi: 'लोमड़ी', emoji: '🦊', sound: 'Yip yip!', bg: ['#EA580C', '#9A3412'] },
  { id: 'wolf', name: 'Wolf', hindi: 'भेड़िया', emoji: '🐺', sound: 'Awoooo!', bg: ['#475569', '#1E293B'] },
  { id: 'hippo', name: 'Hippo', hindi: 'दरियाई घोड़ा', emoji: '🦛', sound: 'Grunt!', bg: ['#0284C7', '#0369A1'] },
  { id: 'rhino', name: 'Rhino', hindi: 'गैंडा', emoji: '🦏', sound: 'Bellow!', bg: ['#6B7280', '#374151'] },
  { id: 'kangaroo', name: 'Kangaroo', hindi: 'कंगारू', emoji: '🦘', sound: 'Boing boing!', bg: ['#B45309', '#78350F'] },
  { id: 'duck', name: 'Duck', hindi: 'बत्तख', emoji: '🦆', sound: 'Quack quack!', bg: ['#06B6D4', '#0E7490'] },
  { id: 'frog', name: 'Frog', hindi: 'मेंढक', emoji: '🐸', sound: 'Ribbit ribbit!', bg: ['#84CC16', '#4D7C0F'] },
  { id: 'bird', name: 'Bird', hindi: 'चिड़िया', emoji: '🐦', sound: 'Chirp chirp!', bg: ['#0EA5E9', '#0284C7'] },
  { id: 'owl', name: 'Owl', hindi: 'उल्लू', emoji: '🦉', sound: 'Hoo hoo!', bg: ['#7C3AED', '#5B21B6'] },
  { id: 'peacock', name: 'Peacock', hindi: 'मोर', emoji: '🦚', sound: 'Pee-how!', bg: ['#059669', '#065F46'] },
  { id: 'penguin', name: 'Penguin', hindi: 'पेंगुइन', emoji: '🐧', sound: 'Honk honk!', bg: ['#1E293B', '#020617'] },
  { id: 'dolphin', name: 'Dolphin', hindi: 'डॉल्फ़िन', emoji: '🐬', sound: 'Click whistle!', bg: ['#0284C7', '#075985'] },
  { id: 'whale', name: 'Whale', hindi: 'व्हेल', emoji: '🐳', sound: 'Whoosh!', bg: ['#2563EB', '#1E40AF'] },
  { id: 'koala', name: 'Koala', hindi: 'कोआला', emoji: '🐨', sound: 'Snore yawn!', bg: ['#9CA3AF', '#4B5563'] },
  { id: 'bee', name: 'Honeybee', hindi: 'मधुमक्खी', emoji: '🐝', sound: 'Buzzzz!', bg: ['#EAB308', '#A16207'] },
];

export default function AnimalSoundsGame({ onBack }) {
  const { statusBarHeight, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const { width } = useWindowDimensions();
  const cardWidth = (width - 48) / 2;

  const [activeAnimal, setActiveAnimal] = useState(null);
  const [explored, setExplored] = useState([]);
  const [stars, setStars] = useState(0);

  // Load saved progress (matching nursery vegetables pattern)
  useEffect(() => {
    let isMounted = true;
    const loadSavedProgress = async () => {
      try {
        const raw = await safeStorage.getItem(STORAGE_KEY);
        if (raw && isMounted) {
          const data = typeof raw === 'string' ? JSON.parse(raw) : raw;
          if (data) {
            if (Array.isArray(data.explored)) setExplored(data.explored);
            if (typeof data.stars === 'number') setStars(data.stars);
          }
        }
      } catch (err) {
        console.warn('Error loading animal sounds progress:', err);
      }
    };
    loadSavedProgress();
    return () => {
      isMounted = false;
    };
  }, []);

  const saveProgress = async (updatedExplored, updatedStars) => {
    try {
      await safeStorage.setItem(STORAGE_KEY, {
        learnedAnimals: updatedExplored,
        explored: updatedExplored,
        stars: updatedStars,
        lastUpdated: Date.now(),
      });
    } catch (err) {
      console.warn('Error saving animal sounds progress:', err);
    }
  };

  const stopAllSpeech = useCallback(() => {
    SoundHelper.stop();
  }, []);

  useEffect(() => {
    const isHi = SoundHelper.getVoiceLanguage && SoundHelper.getVoiceLanguage().startsWith('hi');
    if (isHi) {
      SoundHelper.speak('जानवरों की आवाज़! किसी भी प्यारे जानवर की आवाज़ सुनने के लिए टैप करें!', { language: 'hi-IN' });
    } else {
      SoundHelper.speak('Animal Sounds! Tap any cute animal to hear its voice!', { language: 'en-IN' });
    }
    return () => {
      stopAllSpeech();
    };
  }, [stopAllSpeech]);

  const handleAnimalPress = (animal) => {
    Vibration.vibrate(15);
    setActiveAnimal(animal.id);
    const nextStars = stars + 1;
    setStars(nextStars);

    let nextExplored = explored;
    if (!explored.includes(animal.id)) {
      nextExplored = [...explored, animal.id];
      setExplored(nextExplored);
    }
    saveProgress(nextExplored, nextStars);

    stopAllSpeech();
    const isHi = SoundHelper.getVoiceLanguage && SoundHelper.getVoiceLanguage().startsWith('hi');
    if (isHi) {
      SoundHelper.speak(`${animal.hindi}! यह है ${animal.name}! ${animal.hindi} की आवाज़: ${animal.sound}!`, { language: 'hi-IN' });
    } else {
      SoundHelper.speak(`${animal.name}! This is ${animal.hindi}! ${animal.name} says ${animal.sound}`, { language: 'en-IN' });
    }
  };

  const handlePlayAgain = () => {
    setExplored([]);
    setStars(0);
    setActiveAnimal(null);
    saveProgress([], 0);
    stopAllSpeech();
    const isHi = SoundHelper.getVoiceLanguage && SoundHelper.getVoiceLanguage().startsWith('hi');
    if (isHi) {
      SoundHelper.speak('चलो सभी जानवरों की आवाज़ें फिर से सुनते हैं!', { language: 'hi-IN' });
    } else {
      SoundHelper.speak('Let us explore all animal sounds again!', { language: 'en-IN' });
    }
  };

  const isCompleted = explored.length >= ANIMALS.length;

  return (
    <View style={styles.container}>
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

      {/* Header matching standard */}
      <LinearGradient colors={['#A46EFF', '#8243F5', '#6D28D9']} style={[styles.header, { minHeight: headerMinHeight, paddingTop: headerPaddingTop, paddingBottom: headerPaddingBottom,}]}>
        <AnimatedPressable scaleTo={0.9} onPress={onBack} style={styles.backBtn} activeOpacity={0.8}>
          <MaterialIcons name="arrow-back" size={24} color="#6D28D9" />
        </AnimatedPressable>
        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle}>🐮 Animal Sounds</Text>
          <Text style={styles.headerSubtitle}>जानवरों की आवाज़</Text>
        </View>
        <View style={styles.scorePill}>
          <Text style={styles.scoreText}>⭐ {explored.length}/{ANIMALS.length}</Text>
        </View>
      </LinearGradient>

      {/* Info Banner */}
      <View style={styles.infoBanner}>
        <Text style={styles.infoBannerText}>
          {isCompleted ? '🎉 Amazing! You explored all 36 animals!' : 'Tap an animal to hear how they talk! 🎵'}
        </Text>
      </View>

      {/* Animals Grid */}
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.grid}>
          {ANIMALS.map((animal) => {
            const isPlaying = activeAnimal === animal.id;
            const isExplored = explored.includes(animal.id);

            return (
              <AnimatedPressable scaleTo={0.94}
                key={animal.id}
                style={[
                  styles.cardWrapper,
                  { width: cardWidth },
                  isPlaying && styles.cardActive,
                ]}
                onPress={() => handleAnimalPress(animal)}
                activeOpacity={0.85}
              >
                <LinearGradient colors={animal.bg} style={styles.cardGradient}>
                  {/* Learned Checkmark Badge */}
                  {isExplored && (
                    <View style={styles.learnedBadge}>
                      <MaterialIcons name="check" size={16} color="#FFFFFF" />
                    </View>
                  )}

                  <View style={styles.speakerBubble}>
                    <MaterialIcons name="volume-up" size={18} color="#FFFFFF" />
                  </View>

                  <Text style={styles.animalEmoji}>{animal.emoji}</Text>
                  <Text style={styles.animalName}>{animal.name}</Text>
                  <Text style={styles.animalHindi}>{animal.hindi}</Text>

                  <View style={styles.tapPill}>
                    <Text style={styles.tapPillText} numberOfLines={1}>
                      🔊 {animal.sound}
                    </Text>
                  </View>
                </LinearGradient>
              </AnimatedPressable>
            );
          })}
        </View>

        {/* Completion Card */}
        {isCompleted && (
          <FadeSlideIn offsetY={16} initialScale={0.9} duration={300}>
<View style={styles.completionCard}>
            <Text style={styles.completionEmoji}>🎉 🏆 🌟</Text>
            <Text style={styles.completionTitle}>Animal Sound Master!</Text>
            <Text style={styles.completionSubtitle}>शानदार! आपने सभी 36 जानवरों की आवाज़ सीखी!</Text>
            <View style={styles.completionScoreBadge}>
              <Text style={styles.completionScoreText}>⭐ Total Read: {explored.length}/{ANIMALS.length}</Text>
            </View>
          </View>
</FadeSlideIn>
        )}

        {/* Action Buttons: Play Again & Exit */}
        <View style={styles.actionButtonsRow}>
          <AnimatedPressable scaleTo={0.94} style={styles.actionBtn} onPress={handlePlayAgain} activeOpacity={0.8}>
            <LinearGradient colors={['#10B981', '#059669']} style={styles.btnGradient}>
              <MaterialIcons name="replay" size={20} color="#FFFFFF" />
              <Text style={styles.btnText}>Play Again</Text>
            </LinearGradient>
          </AnimatedPressable>
          <AnimatedPressable scaleTo={0.94} style={styles.actionBtn} onPress={onBack} activeOpacity={0.8}>
            <LinearGradient colors={['#EF4444', '#DC2626']} style={styles.btnGradient}>
              <MaterialIcons name="exit-to-app" size={20} color="#FFFFFF" />
              <Text style={styles.btnText}>Exit Game</Text>
            </LinearGradient>
          </AnimatedPressable>
        </View>
      </ScrollView>
      <CelebrationConfetti active={isCompleted} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ECE4FF' },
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 14,
    paddingTop: 12,
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
    borderBottomWidth: 1.5,
    borderBottomColor: 'rgba(255, 255, 255, 0.25)',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 6,
  },
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#DDD6FE',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerTitleWrap: { flex: 1, marginLeft: 14 },
  headerTitle: { fontSize: 19, fontWeight: '900', color: '#FFFFFF', letterSpacing: 0.2 },
  headerSubtitle: { fontSize: 12.5, color: 'rgba(255, 255, 255, 0.92)', fontWeight: '700', marginTop: 1 },
  scorePill: {
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.42)',
  },
  scoreText: { color: '#FFFFFF', fontWeight: '900', fontSize: 13 },
  infoBanner: {
    backgroundColor: '#DCFCE7',
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 6,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#86EFAC',
  },
  infoBannerText: { fontSize: 14, fontWeight: '800', color: '#166534' },
  scrollContent: { padding: 16, paddingBottom: 32 },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  cardWrapper: {
    borderRadius: 22,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 5,
    marginBottom: 12,
  },
  cardActive: {
    transform: [{ scale: 1.04 }],
    borderWidth: 2.5,
    borderColor: '#FACC15',
    borderRadius: 22,
  },
  cardGradient: {
    padding: 16,
    alignItems: 'center',
    borderRadius: 22,
    minHeight: 165,
    justifyContent: 'space-between',
    position: 'relative',
  },
  speakerBubble: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(255,255,255,0.25)',
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  learnedBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: '#22C55E',
    width: 26,
    height: 26,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    elevation: 3,
  },
  animalEmoji: { fontSize: 48, marginVertical: 4 },
  animalName: { fontSize: 18, fontWeight: '900', color: '#FFFFFF' },
  animalHindi: { fontSize: 12, fontWeight: '700', color: 'rgba(255,255,255,0.9)', marginTop: 1 },
  tapPill: {
    backgroundColor: 'rgba(0,0,0,0.22)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    marginTop: 8,
    maxWidth: '96%',
  },
  tapPillText: { fontSize: 11, fontWeight: '900', color: '#FFFFFF' },
  completionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
    alignItems: 'center',
    marginVertical: 16,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    borderWidth: 2,
    borderColor: '#86EFAC',
  },
  completionEmoji: { fontSize: 36, marginBottom: 8 },
  completionTitle: { fontSize: 20, fontWeight: '900', color: '#15803D' },
  completionSubtitle: { fontSize: 13, color: '#4B5563', fontWeight: '600', marginTop: 4, textAlign: 'center' },
  completionScoreBadge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 14,
    marginTop: 10,
  },
  completionScoreText: { fontSize: 14, fontWeight: '900', color: '#166534' },
  actionButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginTop: 16,
    marginBottom: 24,
  },
  actionBtn: {
    flex: 1,
    borderRadius: 20,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
  },
  btnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap: 8,
  },
  btnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
});
