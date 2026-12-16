// src/screens/common/AnimatedHeroStage.jsx
import React, { useEffect, useRef, useState, useCallback, useMemo, memo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Easing,
  Image,
  TouchableOpacity,
  NativeModules,
  Platform,
  Vibration,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import SoundHelper from '../../utils/SoundHelper';
import { USE_NATIVE_DRIVER, useReducedMotion } from '../../components/AnimatedUI';

// Nursery assets
const HERO_GIRL_IMG = require('../../assets/redesign/hero_char_girl.png');
const HERO_ELEPHANT_IMG = require('../../assets/redesign/hero_char_elephant.png');
const HERO_GIRAFFE_IMG = require('../../assets/redesign/hero_char_giraffe.png');
const HERO_BUNNY_IMG = require('../../assets/redesign/hero_char_bunny.png');

// LKG assets
const LKG_BOY_IMG = require('../../assets/redesign/hero_lkg_boy.png');
const LKG_DINO_IMG = require('../../assets/redesign/hero_lkg_dino.png');
const LKG_BEAR_IMG = require('../../assets/redesign/hero_lkg_bear.png');
const LKG_DUCK_IMG = require('../../assets/redesign/hero_lkg_duck.png');

// UKG assets
const UKG_GIRL_IMG = require('../../assets/redesign/hero_ukg_girl.png');
const UKG_PENGUIN_IMG = require('../../assets/redesign/hero_ukg_penguin.png');
const UKG_KOALA_IMG = require('../../assets/redesign/hero_ukg_koala.png');
const UKG_BEE_IMG = require('../../assets/redesign/hero_ukg_bee.png');

// Class 1 - Class 5 mascot assets
const CLASS1_BOY_IMG = require('../../assets/redesign/hero_class1_boy.png');
const CLASS1_MONKEY_IMG = require('../../assets/redesign/hero_class1_monkey.png');
const CLASS1_OWL_IMG = require('../../assets/redesign/hero_class1_owl.png');
const CLASS1_SQUIRREL_IMG = require('../../assets/redesign/hero_class1_squirrel.png');
const CLASS2_ROCKET_IMG = require('../../assets/redesign/hero_class2_rocket.png');
const CLASS3_ROBOT_IMG = require('../../assets/redesign/hero_class3_robot.png');
const CLASS4_FOX_IMG = require('../../assets/redesign/hero_class4_fox.png');
const CLASS5_LION_IMG = require('../../assets/redesign/hero_class5_lion.png');

export const CLASS_WELCOME_SCRIPTS = {
  nursery:
    "Hi {name}! Welcome to Nursery! Let's learn ABC, numbers, colors, shapes, and play with our cute animal friends!",
  lkg:
    "Hi {name}! Welcome to LKG! Let's explore alphabets, phonics, numbers, rhymes, and fun stories!",
  ukg:
    "Hi {name}! Welcome to UKG! Get ready for reading, writing, math magic, and awesome quizzes!",
  class1:
    "Hi {name}! Welcome to Class 1! Let's discover English, Maths, Science, Hindi, and exciting quizzes!",
  class2:
    "Hi {name}! Welcome to Class 2! Let's grow smarter with grammar, tables, science, and stories!",
  class3:
    "Hi {name}! Welcome to Class 3! Get ready for multiplication, the solar system, India map, and trivia!",
  class4:
    "Hi {name}! Welcome to Class 4! Let's explore decimals, force and energy, heritage, and championship quizzes!",
  class5:
    "Hi {name}! Welcome to Class 5! Let's master percentages, cosmos, coding safety, and win the gold crown!",
};

const CHARACTER_SOUNDS = {
  elephant: {
    assetUri: 'asset:///audio/animal_elephant.wav',
    bubble: 'Pawoo! 🐘',
    speechEn: 'Pawoo! Hello from Ellie the Elephant!',
    speechHi: 'पाऊ! मैं हूँ प्यारा हाथी!',
  },
  giraffe: {
    assetUri: 'asset:///audio/animal_giraffe.wav',
    bubble: 'Humm! 🦒',
    speechEn: 'Hello! I am Gigi the Giraffe!',
    speechHi: 'नमस्ते! मैं हूँ प्यारा जिराफ़!',
  },
  bunny: {
    assetUri: 'asset:///audio/animal_bunny.wav',
    bubble: 'Hop Hop! 🐰',
    speechEn: 'Hop hop! Hello from Snowy the Bunny!',
    speechHi: 'हॉप हॉप! मैं हूँ प्यारा खरगोश!',
  },
  lkg_dino: {
    assetUri: 'asset:///audio/animal_dino.wav',
    bubble: 'Raaar! 🦕',
    speechEn: 'Hello! I am Dino, your LKG learning buddy!',
    speechHi: 'नमस्ते! मैं हूँ डीनो, आपका एलकेजी दोस्त!',
  },
  lkg_bear: {
    assetUri: 'asset:///audio/animal_bear.wav',
    bubble: 'Hug! 🧸',
    speechEn: 'Yay! Teddy loves LKG rhymes and stories!',
    speechHi: 'वाह! टेडी को एलकेजी की कहानियाँ पसंद हैं!',
  },
  lkg_duck: {
    bubble: 'Quack Quack! 🐥',
    speechEn: 'Quack quack! Hello from Sunny the Duckling!',
    speechHi: 'क्वैक क्वैक! मैं हूँ प्यारी नन्हीं बत्तख!',
  },
  ukg_penguin: {
    assetUri: 'asset:///audio/animal_penguin.wav',
    bubble: 'Peep! 🐧',
    speechEn: 'Peep peep! Welcome to UKG with Pip the Penguin!',
    speechHi: 'पीप पीप! यूकेजी में पेंगुइन दोस्त आपका स्वागत करता है!',
  },
  ukg_koala: {
    bubble: 'Hello Pal! 🐨',
    speechEn: 'Hello pal! I am Koko the Koala, ready for UKG!',
    speechHi: 'नमस्ते दोस्त! मैं हूँ कोको कोआला!',
  },
  ukg_bee: {
    assetUri: 'asset:///audio/animal_bee.wav',
    bubble: 'Bzzzz! 🐝',
    speechEn: 'Buzz buzz! Ready for UKG phonics and numbers!',
    speechHi: 'बज़ बज़! यूकेजी की पढ़ाई के लिए तैयार हो जाइए!',
  },
  class1_monkey: {
    bubble: 'Ooh Ooh! 🐒',
    speechEn: 'Ooh ooh! Let us swing into Class 1 adventures!',
    speechHi: 'ऊ ऊ! चलो क्लास 1 की मज़ेदार पढ़ाई शुरू करें!',
  },
  class1_owl: {
    assetUri: 'asset:///audio/animal_owl.wav',
    bubble: 'Hoo Hoo! 🦉',
    speechEn: 'Hoo hoo! Welcome to Class 1 with Ollie the Wise Owl!',
    speechHi: 'हू हू! क्लास 1 में बुद्धिमान उल्लू आपका स्वागत करता है!',
  },
  class1_squirrel: {
    bubble: 'Chirp! 🐿️',
    speechEn: 'Hello! I am Nutty the Squirrel, ready to learn with you!',
    speechHi: 'नमस्ते! मैं हूँ प्यारी गिलहरी, चलो साथ मिलकर सीखें!',
  },
  class2_rocket: {
    assetUri: 'asset:///audio/sfx_rocket.wav',
    bubble: 'Zoom! 🚀',
    speechEn: '3, 2, 1, Blast off! Let us explore Class 2!',
    speechHi: '3, 2, 1, ज़ूम! चलो क्लास 2 की मज़ेदार यात्रा पर चलें!',
  },
  class3_robot: {
    assetUri: 'asset:///audio/sfx_robot.wav',
    bubble: 'Beep Boop! 🤖',
    speechEn: 'Beep boop! Ready for Class 3 science and math!',
    speechHi: 'बीप बूप! क्लास 3 विज्ञान और गणित के लिए तैयार!',
  },
  class4_fox: {
    assetUri: 'asset:///audio/animal_fox.wav',
    bubble: 'Yip Yip! 🦊',
    speechEn: 'Yip yip! Let us explore exciting Class 4 adventures!',
    speechHi: 'यिप यिप! चलो क्लास 4 के रोमांचक पाठ सीखते हैं!',
  },
  class5_lion: {
    assetUri: 'asset:///audio/animal_lion.wav',
    bubble: 'Roaaar! 🦁',
    speechEn: 'Roar! You are a Class 5 Champion!',
    speechHi: 'दहाड़! आप क्लास 5 के चैंपियन हैं!',
  },
};

const CLASS_STAGE_SCENES = {
  nursery: {
    sparkles: ['⭐', '🩷'],
    characters: [
      {
        id: 'giraffe',
        source: HERO_GIRAFFE_IMG,
        heightRatio: 0.94,
        aspect: 260 / 563,
        rightRatio: 0.01,
        bottom: 2,
        zIndex: 1,
        track: 'trackB',
        soundId: 'giraffe',
        label: 'Tap Giraffe for sound',
      },
      {
        id: 'elephant',
        source: HERO_ELEPHANT_IMG,
        heightRatio: 0.62,
        aspect: 300 / 324,
        rightRatio: 0.14,
        bottom: 2,
        zIndex: 2,
        track: 'trackA',
        soundId: 'elephant',
        label: 'Tap Elephant for sound',
      },
      {
        id: 'girl',
        source: HERO_GIRL_IMG,
        heightRatio: 0.98,
        aspect: 320 / 673,
        leftRatio: 0.04,
        bottom: 0,
        zIndex: 4,
        track: 'primary',
        isWelcomeHost: true,
        label: 'Replay welcome message for Nursery',
      },
      {
        id: 'bunny',
        source: HERO_BUNNY_IMG,
        heightRatio: 0.44,
        aspect: 180 / 277,
        rightRatio: 0,
        bottom: 0,
        zIndex: 5,
        track: 'trackC',
        soundId: 'bunny',
        label: 'Tap Bunny for sound',
      },
    ],
  },
  lkg: {
    sparkles: ['🌈', '✨'],
    characters: [
      {
        id: 'lkg_dino',
        source: LKG_DINO_IMG,
        heightRatio: 0.88,
        aspect: 357 / 520,
        rightRatio: 0.01,
        bottomRatio: 0.036,
        zIndex: 1,
        track: 'trackB',
        soundId: 'lkg_dino',
        label: 'Tap Dino for sound',
      },
      {
        id: 'lkg_bear',
        source: LKG_BEAR_IMG,
        heightRatio: 0.58,
        aspect: 292 / 420,
        rightRatio: 0.23,
        bottom: 2,
        zIndex: 2,
        track: 'trackA',
        soundId: 'lkg_bear',
        label: 'Tap Teddy Bear for sound',
      },
      {
        id: 'lkg_boy',
        source: LKG_BOY_IMG,
        heightRatio: 0.98,
        aspect: 289 / 670,
        leftRatio: 0.03,
        bottom: 0,
        zIndex: 4,
        track: 'primary',
        isWelcomeHost: true,
        label: 'Replay welcome message for LKG',
      },
      {
        id: 'lkg_duck',
        source: LKG_DUCK_IMG,
        heightRatio: 0.42,
        aspect: 228 / 320,
        rightRatio: 0,
        bottom: 0,
        zIndex: 5,
        track: 'trackC',
        soundId: 'lkg_duck',
        label: 'Tap Duckling for sound',
      },
    ],
  },
  ukg: {
    sparkles: ['⭐', '✏️'],
    characters: [
      {
        id: 'ukg_penguin',
        source: UKG_PENGUIN_IMG,
        heightRatio: 0.86,
        aspect: 381 / 520,
        rightRatio: 0.01,
        bottomRatio: 0.042,
        zIndex: 1,
        track: 'trackB',
        soundId: 'ukg_penguin',
        label: 'Tap Penguin for UKG sound',
      },
      {
        id: 'ukg_koala',
        source: UKG_KOALA_IMG,
        heightRatio: 0.56,
        aspect: 337 / 420,
        rightRatio: 0.23,
        bottom: 1,
        zIndex: 2,
        track: 'trackA',
        soundId: 'ukg_koala',
        label: 'Tap Koala for sound',
      },
      {
        id: 'ukg_girl',
        source: UKG_GIRL_IMG,
        heightRatio: 0.98,
        aspect: 345 / 670,
        leftRatio: 0.01,
        bottom: 0,
        zIndex: 4,
        track: 'primary',
        isWelcomeHost: true,
        label: 'Replay welcome message for UKG',
      },
      {
        id: 'ukg_bee',
        source: UKG_BEE_IMG,
        heightRatio: 0.36,
        aspect: 309 / 320,
        rightRatio: 0,
        bottomRatio: 0.05,
        zIndex: 5,
        track: 'trackC',
        soundId: 'ukg_bee',
        label: 'Tap Honeybee for sound',
      },
    ],
  },
  class1: {
    sparkles: ['📚', '⭐'],
    characters: [
      {
        id: 'class1_monkey',
        source: CLASS1_MONKEY_IMG,
        heightRatio: 0.87,
        aspect: 330 / 520,
        rightRatio: 0.01,
        bottomRatio: 0.042,
        zIndex: 1,
        track: 'trackB',
        soundId: 'class1_monkey',
        label: 'Tap Monkey for sound',
      },
      {
        id: 'class1_owl',
        source: CLASS1_OWL_IMG,
        heightRatio: 0.58,
        aspect: 360 / 393,
        rightRatio: 0.20,
        bottom: 1,
        zIndex: 2,
        track: 'trackA',
        soundId: 'class1_owl',
        label: 'Tap Wise Owl for Class 1 sound',
      },
      {
        id: 'class1_boy',
        source: CLASS1_BOY_IMG,
        heightRatio: 0.98,
        aspect: 294 / 670,
        leftRatio: 0.03,
        bottom: 0,
        zIndex: 4,
        track: 'primary',
        isWelcomeHost: true,
        label: 'Replay welcome message for Class 1',
      },
      {
        id: 'class1_squirrel',
        source: CLASS1_SQUIRREL_IMG,
        heightRatio: 0.42,
        aspect: 266 / 320,
        rightRatio: 0,
        bottom: 0,
        zIndex: 5,
        track: 'trackC',
        soundId: 'class1_squirrel',
        label: 'Tap Squirrel for sound',
      },
    ],
  },
  class2: {
    sparkles: ['✨', '🪐'],
    characters: [
      {
        id: 'class2_rocket',
        source: CLASS2_ROCKET_IMG,
        heightRatio: 0.95,
        aspect: 360 / 384,
        rightRatio: 0.06,
        bottom: 2,
        zIndex: 4,
        track: 'primary',
        soundId: 'class2_rocket',
        isWelcomeSpeaker: true,
        label: 'Tap Space Rocket for Class 2 sound',
      },
    ],
  },
  class3: {
    sparkles: ['⚡', '💡'],
    characters: [
      {
        id: 'class3_robot',
        source: CLASS3_ROBOT_IMG,
        heightRatio: 0.97,
        aspect: 360 / 512,
        rightRatio: 0.11,
        bottom: 0,
        zIndex: 4,
        track: 'primary',
        soundId: 'class3_robot',
        isWelcomeSpeaker: true,
        label: 'Tap Smart Robot for Class 3 sound',
      },
    ],
  },
  class4: {
    sparkles: ['🧭', '🌟'],
    characters: [
      {
        id: 'class4_fox',
        source: CLASS4_FOX_IMG,
        heightRatio: 0.97,
        aspect: 360 / 463,
        rightRatio: 0.09,
        bottom: 0,
        zIndex: 4,
        track: 'primary',
        soundId: 'class4_fox',
        isWelcomeSpeaker: true,
        label: 'Tap Explorer Fox for Class 4 sound',
      },
    ],
  },
  class5: {
    sparkles: ['👑', '🏆'],
    characters: [
      {
        id: 'class5_lion',
        source: CLASS5_LION_IMG,
        heightRatio: 0.96,
        aspect: 360 / 428,
        rightRatio: 0.08,
        bottom: 0,
        zIndex: 4,
        track: 'primary',
        soundId: 'class5_lion',
        isWelcomeSpeaker: true,
        label: 'Tap Champion Lion for Class 5 sound',
      },
    ],
  },
};

const AnimatedHeroStage = memo(({
  classKey = 'nursery',
  classTitle = 'Nursery',
  greetingName = 'Explorer',
  stageWidth = 192,
  isFocused = true,
}) => {
  const reducedMotion = useReducedMotion();
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeBubble, setActiveBubble] = useState(null);
  const [activeCharId, setActiveCharId] = useState(null);

  const isMountedRef = useRef(true);
  const speechSessionRef = useRef(0);
  const bubbleTimerRef = useRef(null);

  // Shared ambient character motion values (all native-driver)
  const primaryMotion = useRef(new Animated.Value(0)).current;
  const primaryTalkBounce = useRef(new Animated.Value(0)).current;

  const trackAMotion = useRef(new Animated.Value(0)).current;
  const trackAJump = useRef(new Animated.Value(0)).current;

  const trackBMotion = useRef(new Animated.Value(0)).current;
  const trackBJump = useRef(new Animated.Value(0)).current;

  const trackCHop = useRef(new Animated.Value(0)).current;
  const trackCJump = useRef(new Animated.Value(0)).current;

  const primaryTapJump = useRef(new Animated.Value(0)).current;
  const starFloat = useRef(new Animated.Value(0)).current;

  const scene = useMemo(
    () => CLASS_STAGE_SCENES[classKey] || CLASS_STAGE_SCENES.nursery,
    [classKey]
  );

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (bubbleTimerRef.current) {
        clearTimeout(bubbleTimerRef.current);
        bubbleTimerRef.current = null;
      }
    };
  }, []);

  // Continuous living animations for stage mascots & sparkles
  useEffect(() => {
    if (reducedMotion) {
      primaryMotion.setValue(0);
      trackAMotion.setValue(0);
      trackBMotion.setValue(0);
      trackCHop.setValue(0);
      starFloat.setValue(0);
      return undefined;
    }

    const createOscillation = (animVal, duration) =>
      Animated.loop(
        Animated.sequence([
          Animated.timing(animVal, {
            toValue: 1,
            duration,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
          Animated.timing(animVal, {
            toValue: 0,
            duration,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
        ])
      );

    const primaryLoop = createOscillation(primaryMotion, 1800);
    const trackALoop = createOscillation(trackAMotion, 1650);
    const trackBLoop = createOscillation(trackBMotion, 2100);
    const starLoop = createOscillation(starFloat, 1500);

    const trackCLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(trackCHop, {
          toValue: 1,
          duration: 380,
          easing: Easing.out(Easing.quad),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(trackCHop, {
          toValue: 0,
          duration: 420,
          easing: Easing.in(Easing.quad),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.delay(950),
      ])
    );

    primaryLoop.start();
    trackALoop.start();
    trackBLoop.start();
    trackCLoop.start();
    starLoop.start();

    return () => {
      primaryLoop.stop();
      trackALoop.stop();
      trackBLoop.stop();
      trackCLoop.stop();
      starLoop.stop();
    };
  }, [reducedMotion, primaryMotion, trackAMotion, trackBMotion, trackCHop, starFloat]);

  // Cheerful bounce loop while welcome speech plays
  useEffect(() => {
    if (!isSpeaking || reducedMotion) {
      primaryTalkBounce.setValue(0);
      return undefined;
    }

    const talkBounceLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(primaryTalkBounce, {
          toValue: 1,
          duration: 320,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(primaryTalkBounce, {
          toValue: 0,
          duration: 320,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ])
    );

    talkBounceLoop.start();

    return () => {
      talkBounceLoop.stop();
    };
  }, [isSpeaking, reducedMotion, primaryTalkBounce]);

  const showBubbleTemporarily = useCallback((text, durationMs = 4500) => {
    if (bubbleTimerRef.current) {
      clearTimeout(bubbleTimerRef.current);
      bubbleTimerRef.current = null;
    }
    setActiveBubble(text);
    bubbleTimerRef.current = setTimeout(() => {
      if (isMountedRef.current) {
        setActiveBubble(null);
      }
    }, durationMs);
  }, []);

  const playWelcomeSpeech = useCallback(() => {
    const template = CLASS_WELCOME_SCRIPTS[classKey] || `Hi {name}! Welcome to ${classTitle}!`;
    const safeName = greetingName && greetingName !== 'Explorer' ? greetingName : 'friend';
    const message = template.replace('{name}', safeName);

    const sessionId = ++speechSessionRef.current;
    setActiveCharId(null);
    setIsSpeaking(true);
    showBubbleTemporarily(`Welcome to ${classTitle}! ✨`, 6500);

    try {
      SoundHelper.speakSweetGirl(
        message,
        { language: 'en-IN' },
        () => {
          if (isMountedRef.current && sessionId === speechSessionRef.current) {
            setIsSpeaking(false);
          }
        }
      );
    } catch (_) {
      if (isMountedRef.current && sessionId === speechSessionRef.current) {
        setIsSpeaking(false);
      }
    }
  }, [classKey, classTitle, greetingName, showBubbleTemporarily]);

  // Auto-play class welcome audio when screen gains focus; stop cleanly on blur
  useEffect(() => {
    if (!isFocused) {
      speechSessionRef.current += 1;
      setIsSpeaking(false);
      setActiveCharId(null);
      setActiveBubble(null);
      return undefined;
    }

    const startTimer = setTimeout(() => {
      if (isMountedRef.current && isFocused) {
        playWelcomeSpeech();
      }
    }, 280);

    return () => {
      clearTimeout(startTimer);
      speechSessionRef.current += 1;
      setIsSpeaking(false);
      try {
        SoundHelper.stop();
      } catch (_) {}
    };
  }, [isFocused, playWelcomeSpeech]);

  const triggerBounce = useCallback((animVal) => {
    if (reducedMotion) return;
    animVal.setValue(0);
    Animated.sequence([
      Animated.timing(animVal, {
        toValue: 1,
        duration: 180,
        easing: Easing.out(Easing.back(1.8)),
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(animVal, {
        toValue: 0,
        duration: 240,
        easing: Easing.bounce,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]).start();
  }, [reducedMotion]);

  const handleCharacterSoundPress = useCallback(async (charCfg) => {
    const soundCfg = CHARACTER_SOUNDS[charCfg.soundId];
    if (!soundCfg) {
      playWelcomeSpeech();
      return;
    }

    try {
      Vibration.vibrate(12);
    } catch (_) {}

    const sessionId = ++speechSessionRef.current;
    setIsSpeaking(false);
    setActiveCharId(charCfg.id);
    showBubbleTemporarily(soundCfg.bubble, 2800);

    if (charCfg.track === 'trackA') triggerBounce(trackAJump);
    else if (charCfg.track === 'trackB') triggerBounce(trackBJump);
    else if (charCfg.track === 'trackC') triggerBounce(trackCJump);
    else triggerBounce(primaryTapJump);

    const isHi = SoundHelper.getVoiceLanguage && SoundHelper.getVoiceLanguage().startsWith('hi');
    const voiceText = isHi ? soundCfg.speechHi : soundCfg.speechEn;
    const voiceLang = isHi ? 'hi-IN' : 'en-IN';

    const speakCharacterLine = () => {
      if (!isMountedRef.current || sessionId !== speechSessionRef.current) return;
      try {
        SoundHelper.speakSweetGirl(
          voiceText,
          { language: voiceLang },
          () => {
            if (isMountedRef.current && sessionId === speechSessionRef.current) {
              setActiveCharId(null);
            }
          }
        );
      } catch (_) {
        if (isMountedRef.current && sessionId === speechSessionRef.current) {
          setActiveCharId(null);
        }
      }
    };

    try {
      const nativeSpeech = NativeModules?.LearningSpeech;
      if (soundCfg.assetUri && Platform.OS === 'android' && nativeSpeech && typeof nativeSpeech.isAssetExists === 'function') {
        const exists = await nativeSpeech.isAssetExists(soundCfg.assetUri);
        if (!isMountedRef.current || sessionId !== speechSessionRef.current) return;
        if (exists) {
          await SoundHelper.playAudio(soundCfg.assetUri, speakCharacterLine);
          return;
        }
      }
    } catch (_) {}

    speakCharacterLine();
  }, [
    playWelcomeSpeech,
    primaryTapJump,
    showBubbleTemporarily,
    trackAJump,
    trackBJump,
    trackCJump,
    triggerBounce,
  ]);

  const handleHostWelcomePress = useCallback(() => {
    try {
      Vibration.vibrate(10);
    } catch (_) {}
    playWelcomeSpeech();
  }, [playWelcomeSpeech]);

  const stageHeight = Math.round(stageWidth * 0.84);

  // Track transform channels
  const primaryTranslateY = Animated.add(
    Animated.add(
      primaryMotion.interpolate({ inputRange: [0, 1], outputRange: [0, -4] }),
      primaryTalkBounce.interpolate({ inputRange: [0, 1], outputRange: [0, -5] })
    ),
    primaryTapJump.interpolate({ inputRange: [0, 1], outputRange: [0, -14] })
  );
  const primarySpeakRotate = primaryTalkBounce.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: ['0deg', '-2.2deg', '2.2deg'],
  });
  const primaryIdleRotate = primaryMotion.interpolate({
    inputRange: [0, 1],
    outputRange: ['-1.2deg', '1.4deg'],
  });

  const trackATranslateY = Animated.add(
    trackAMotion.interpolate({ inputRange: [0, 1], outputRange: [0, -3] }),
    trackAJump.interpolate({ inputRange: [0, 1], outputRange: [0, -14] })
  );
  const trackARotate = trackAMotion.interpolate({
    inputRange: [0, 1],
    outputRange: ['-1.5deg', '2deg'],
  });

  const trackBTranslateY = Animated.add(
    trackBMotion.interpolate({ inputRange: [0, 1], outputRange: [0, -4] }),
    trackBJump.interpolate({ inputRange: [0, 1], outputRange: [0, -13] })
  );
  const trackBRotate = trackBMotion.interpolate({
    inputRange: [0, 1],
    outputRange: ['-2deg', '2.5deg'],
  });

  const trackCTranslateY = Animated.add(
    trackCHop.interpolate({ inputRange: [0, 1], outputRange: [0, -10] }),
    trackCJump.interpolate({ inputRange: [0, 1], outputRange: [0, -16] })
  );
  const trackCScaleY = trackCHop.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [1, 1.07, 0.97],
  });

  const starY = starFloat.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -5],
  });

  const getTrackTransform = (charCfg) => {
    const isActive = activeCharId === charCfg.id;
    const isSoloSpeaker = isSpeaking && charCfg.isWelcomeSpeaker;
    const tapScale = isActive ? 1.08 : 1;

    if (reducedMotion) {
      return [{ scale: tapScale }];
    }

    if (charCfg.track === 'trackA') {
      return [
        { translateY: trackATranslateY },
        { rotate: trackARotate },
        { scale: tapScale },
      ];
    }
    if (charCfg.track === 'trackB') {
      return [
        { translateY: trackBTranslateY },
        { rotate: trackBRotate },
        { scale: tapScale },
      ];
    }
    if (charCfg.track === 'trackC') {
      return [
        { translateY: trackCTranslateY },
        { scaleY: trackCScaleY },
        { scale: isActive ? 1.1 : 1 },
      ];
    }

    return [
      { translateY: primaryTranslateY },
      { rotate: isSpeaking || isSoloSpeaker ? primarySpeakRotate : primaryIdleRotate },
      { scale: tapScale },
    ];
  };

  return (
    <View style={[styles.stageRoot, { width: stageWidth, height: stageHeight }]}>
      {/* Floating Speech / Sound Bubble */}
      {activeBubble ? (
        <View style={styles.speechBubble} pointerEvents="none">
          <Ionicons
            name={isSpeaking ? 'volume-high' : 'musical-notes'}
            size={11}
            color="#6D28D9"
          />
          <Text style={styles.speechBubbleText} numberOfLines={1}>
            {activeBubble}
          </Text>
        </View>
      ) : null}

      {/* Floating Class Sparkles */}
      <Animated.Text
        style={[styles.floatingStar1, { transform: [{ translateY: reducedMotion ? 0 : starY }] }]}
        pointerEvents="none"
      >
        {scene.sparkles[0]}
      </Animated.Text>
      <Animated.Text
        style={[styles.floatingHeart, { transform: [{ translateY: reducedMotion ? 0 : starY }] }]}
        pointerEvents="none"
      >
        {scene.sparkles[1]}
      </Animated.Text>

      {/* Distinct Animated Characters for the Current Class */}
      {scene.characters.map((charCfg) => {
        const charHeight = Math.round(stageHeight * charCfg.heightRatio);
        const charWidth = Math.round(charHeight * charCfg.aspect);
        const bottomOffset =
          charCfg.bottomRatio !== undefined
            ? Math.round(stageHeight * charCfg.bottomRatio)
            : charCfg.bottom || 0;

        const slotPosition = {
          width: charWidth,
          height: charHeight,
          bottom: bottomOffset,
          zIndex: charCfg.zIndex,
        };
        if (charCfg.leftRatio !== undefined) {
          slotPosition.left = Math.round(stageWidth * charCfg.leftRatio);
        }
        if (charCfg.rightRatio !== undefined) {
          slotPosition.right = Math.round(stageWidth * charCfg.rightRatio);
        }

        const onPressHandler = charCfg.isWelcomeHost
          ? handleHostWelcomePress
          : () => handleCharacterSoundPress(charCfg);

        return (
          <TouchableOpacity
            key={charCfg.id}
            onPress={onPressHandler}
            activeOpacity={0.88}
            style={[styles.characterSlot, slotPosition]}
            accessible
            accessibilityRole="button"
            accessibilityLabel={charCfg.label}
          >
            <Animated.View style={[styles.fullBox, { transform: getTrackTransform(charCfg) }]}>
              <Image
                source={charCfg.source}
                style={styles.fullImg}
                resizeMode="contain"
                fadeDuration={0}
              />
            </Animated.View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
});

const styles = StyleSheet.create({
  stageRoot: {
    position: 'relative',
    justifyContent: 'flex-end',
    overflow: 'visible',
  },
  fullBox: {
    width: '100%',
    height: '100%',
    position: 'relative',
  },
  fullImg: {
    width: '100%',
    height: '100%',
  },
  characterSlot: {
    position: 'absolute',
  },
  speechBubble: {
    position: 'absolute',
    top: -16,
    left: -6,
    maxWidth: 164,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DDD6FE',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.16,
    shadowRadius: 5,
    elevation: 6,
    zIndex: 20,
  },
  speechBubbleText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#5B21B6',
    flexShrink: 1,
  },
  floatingStar1: {
    position: 'absolute',
    top: 4,
    left: 2,
    fontSize: 12,
    zIndex: 6,
  },
  floatingHeart: {
    position: 'absolute',
    top: 12,
    left: '48%',
    fontSize: 11,
    zIndex: 6,
  },
});

export default AnimatedHeroStage;
