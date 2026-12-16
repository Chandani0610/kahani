import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  StatusBar,
  Animated,
  useWindowDimensions,
  Alert,
  Vibration,
  ScrollView,
  PanResponder,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Feather';
import LinearGradient from 'react-native-linear-gradient';
import Svg, { Defs, LinearGradient as SvgLinearGradient, Stop, Path, Ellipse } from 'react-native-svg';
import { useScreenInsets } from '../../hooks/useScreenInsets';


// ========== LEVEL DATA (1-50) ==========
const generateLevels = () => {
  const levels = [];
  for (let i = 1; i <= 50; i++) {
    let speed, dropRate, label, type, emoji, target;
    
    if (i <= 10) {
      speed = 1.5;
      dropRate = 1500;
      label = 'Easy';
      type = '🌟 Easy';
      emoji = '🌈';
      target = 8;
    } else if (i <= 25) {
      speed = 2;
      dropRate = 1300;
      label = 'Medium';
      type = '⭐ Medium';
      emoji = '🎨';
      target = 10;
    } else if (i <= 40) {
      speed = 2.5;
      dropRate = 1100;
      label = 'Hard';
      type = '🔥 Hard';
      emoji = '💪';
      target = 12;
    } else {
      speed = 3;
      dropRate = 900;
      label = 'Expert';
      type = '🏆 Expert';
      emoji = '👑';
      target = 15;
    }
    
    levels.push({
      id: i,
      speed: speed,
      dropRate: dropRate,
      label: label,
      type: type,
      emoji: emoji,
      target: target,
      unlocked: true,
      stars: 0,
      completed: false,
    });
  }
  return levels;
};

// ========== REALISTIC FRUIT ASSETS ==========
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

const FRUIT_SETS = [
  REALISTIC_FRUITS,
  [REALISTIC_FRUITS[1], REALISTIC_FRUITS[4], REALISTIC_FRUITS[6], REALISTIC_FRUITS[0], REALISTIC_FRUITS[2], REALISTIC_FRUITS[3], REALISTIC_FRUITS[5]],
  REALISTIC_FRUITS,
  [REALISTIC_FRUITS[3], REALISTIC_FRUITS[5], REALISTIC_FRUITS[0], REALISTIC_FRUITS[6], REALISTIC_FRUITS[1], REALISTIC_FRUITS[4], REALISTIC_FRUITS[2]],
  REALISTIC_FRUITS,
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
    <Image
      source={item.image}
      style={{ width: item.fruitSize, height: item.fruitSize }}
      resizeMode="contain"
    />
  </Animated.View>
));

const WovenBasketSvg = React.memo(({ width: bw, height: bh, layer }) => {
  if (layer === 'back') {
    return (
      <Svg width={bw} height={bh} viewBox="0 0 120 84" style={{ position: 'absolute', top: 0, left: 0, zIndex: 1 }}>
        <Defs>
          <SvgLinearGradient id="fcBasketInterior" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#5E3416" />
            <Stop offset="1" stopColor="#3B1E0B" />
          </SvgLinearGradient>
          <SvgLinearGradient id="fcBackRimGrad" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor="#8C5225" />
            <Stop offset="0.5" stopColor="#C98A4B" />
            <Stop offset="1" stopColor="#8C5225" />
          </SvgLinearGradient>
        </Defs>
        <Ellipse cx="60" cy="34" rx="54" ry="13" fill="url(#fcBackRimGrad)" stroke="#5E3416" strokeWidth="2" />
        <Ellipse cx="60" cy="36" rx="48" ry="9.5" fill="url(#fcBasketInterior)" />
      </Svg>
    );
  }

  return (
    <Svg width={bw} height={bh} viewBox="0 0 120 84" style={{ position: 'absolute', top: 0, left: 0, zIndex: 20 }}>
      <Defs>
        <SvgLinearGradient id="fcBasketBody" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#E0A15E" />
          <Stop offset="0.45" stopColor="#C47D3B" />
          <Stop offset="1" stopColor="#8A4F1E" />
        </SvgLinearGradient>
        <SvgLinearGradient id="fcFrontRim" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#ECC082" />
          <Stop offset="0.55" stopColor="#C98341" />
          <Stop offset="1" stopColor="#8F5422" />
        </SvgLinearGradient>
      </Defs>
      <Ellipse cx="60" cy="79" rx="42" ry="4.5" fill="rgba(45, 20, 5, 0.22)" />
      <Path
        d="M 10 38 Q 16 74 36 77 L 84 77 Q 104 74 110 38 Q 60 49 10 38 Z"
        fill="url(#fcBasketBody)"
        stroke="#6B3B16"
        strokeWidth="2"
      />
      <Path d="M 14 50 Q 60 60 106 50" stroke="#7A441B" strokeWidth="2" fill="none" opacity="0.65" />
      <Path d="M 18 61 Q 60 70 102 61" stroke="#6B3B16" strokeWidth="2" fill="none" opacity="0.65" />
      <Path d="M 26 70 Q 60 77 94 70" stroke="#5A3010" strokeWidth="1.8" fill="none" opacity="0.6" />
      <Path d="M 28 42 Q 30 59 35 75" stroke="#7A441B" strokeWidth="2" fill="none" opacity="0.55" />
      <Path d="M 44 45 Q 45 61 48 76" stroke="#7A441B" strokeWidth="2" fill="none" opacity="0.55" />
      <Path d="M 60 46 L 60 77" stroke="#7A441B" strokeWidth="2" fill="none" opacity="0.55" />
      <Path d="M 76 45 Q 75 61 72 76" stroke="#7A441B" strokeWidth="2" fill="none" opacity="0.55" />
      <Path d="M 92 42 Q 90 59 85 75" stroke="#7A441B" strokeWidth="2" fill="none" opacity="0.55" />
      <Path
        d="M 6 35 Q 60 49 114 35 Q 116 42 110 44 Q 60 56 10 44 Q 4 42 6 35 Z"
        fill="url(#fcFrontRim)"
        stroke="#6B3B16"
        strokeWidth="1.8"
      />
      <Path d="M 14 37 Q 60 48 106 37" stroke="#F8D9A8" strokeWidth="1.5" fill="none" opacity="0.7" />
    </Svg>
  );
});

export default function FruitCatch({ navigation }) {
  const { width: winWidth, height: winHeight } = useWindowDimensions();
  const winDimsRef = useRef({ width: winWidth, height: winHeight });
  winDimsRef.current = { width: winWidth, height: winHeight };
  const { top: topInset, bottom: bottomInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const [fallingFruits, setFallingFruits] = useState([]);
  const [score, setScore] = useState(0);
  const [stars, setStars] = useState(0);
  const [gameActive, setGameActive] = useState(true);
  const [basketX, setBasketX] = useState(winWidth / 2 - 40);
  const [basketY, setBasketY] = useState(Math.max(40, winHeight - 360));
  const gameAreaLayoutRef = useRef({ width: winWidth, height: Math.max(300, winHeight - 250) });
  const basketInitRef = useRef(false);
  const [currentLevel, setCurrentLevel] = useState(1);
  const [levels, setLevels] = useState(generateLevels());
  const [showLevelSelect, setShowLevelSelect] = useState(false);
  const [fruitSet, setFruitSet] = useState(0);
  const [caught, setCaught] = useState(0);
  const [missed, setMissed] = useState(0);
  const [targetCaught, setTargetCaught] = useState(8);
  const [moves, setMoves] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [basketSize, setBasketSize] = useState(Math.min(122, Math.max(92, Math.round(winWidth * 0.27))));
  const basketHeight = Math.round(basketSize * 0.72);
  const [caughtBasketFruits, setCaughtBasketFruits] = useState([]);
  const [collectAnimation, setCollectAnimation] = useState([]);
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const basketAnim = useRef(new Animated.Value(0)).current;
  const caughtCountRef = useRef(0);
  const dropInterval = useRef(null);
  const scrollViewRef = useRef(null);
  const gameAreaRef = useRef(null);

  // PanResponder for touch anywhere in gameArea
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => {
        const areaW = gameAreaLayoutRef.current.width || winDimsRef.current.width;
        const areaH = gameAreaLayoutRef.current.height || Math.max(300, winDimsRef.current.height - 250);
        const newX = Math.max(0, Math.min(areaW - basketSize, evt.nativeEvent.locationX - basketSize / 2));
        const newY = Math.max(10, Math.min(areaH - basketHeight - 50, evt.nativeEvent.locationY - basketHeight / 2));
        setBasketX(newX);
        setBasketY(newY);
        basketInitRef.current = true;
      },
      onPanResponderMove: (evt) => {
        const areaW = gameAreaLayoutRef.current.width || winDimsRef.current.width;
        const areaH = gameAreaLayoutRef.current.height || Math.max(300, winDimsRef.current.height - 250);
        const newX = Math.max(0, Math.min(areaW - basketSize, evt.nativeEvent.locationX - basketSize / 2));
        const newY = Math.max(10, Math.min(areaH - basketHeight - 50, evt.nativeEvent.locationY - basketHeight / 2));
        setBasketX(newX);
        setBasketY(newY);
        basketInitRef.current = true;
      },
    })
  ).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
    initializeLevel();
    return () => clearInterval(dropInterval.current);
  }, [currentLevel, fruitSet]);

  const initializeLevel = () => {
    const levelData = levels.find(l => l.id === currentLevel);
    if (!levelData) return;
    
    setScore(0);
    setCaught(0);
    setMissed(0);
    setTargetCaught(levelData.target);
    setCombo(0);
    setMaxCombo(0);
    setMoves(0);
    setIsComplete(false);
    setGameActive(true);
    caughtCountRef.current = 0;
    setFallingFruits([]);
    setCaughtBasketFruits([]);
    setCollectAnimation([]);
    setBasketX(winDimsRef.current.width / 2 - basketSize / 2);
    
    clearInterval(dropInterval.current);
    startGame(levelData);
  };

  const startGame = (levelData) => {
    const dropRate = levelData.dropRate;
    
    dropInterval.current = setInterval(() => {
      if (gameActive && !isComplete) {
        const fruits = FRUIT_SETS[fruitSet % FRUIT_SETS.length];
        const picked = fruits[Math.floor(Math.random() * fruits.length)];
        const newFruit = {
          id: Date.now() + Math.random(),
          image: picked.image,
          x: Math.random() * Math.max(80, winDimsRef.current.width - 60),
          y: -40,
          speed: levelData.speed + (Math.random() * 0.3),
          opacity: new Animated.Value(1),
        };
        setFallingFruits(prev => [...prev, newFruit]);
      }
    }, dropRate);
  };

  const moveBasket = (direction) => {
    if (!gameActive || isComplete) return;
    
    Vibration.vibrate(5);
    setMoves(moves + 1);
    
    setBasketX(prev => {
      const newX = prev + direction * 35;
      if (newX < 0) return 0;
      if (newX > winDimsRef.current.width - basketSize) return winDimsRef.current.width - basketSize;
      return newX;
    });
    
    Animated.sequence([
      Animated.timing(basketAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(basketAnim, {
        toValue: 0,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const showCollectAnimation = (x, y, countLabel = '+1') => {
    const id = Date.now() + Math.random();
    const newAnim = {
      id: id,
      x: x,
      y: y,
      label: `🍎 ${countLabel}`,
      opacity: new Animated.Value(1),
      scale: new Animated.Value(0.8),
    };
    setCollectAnimation(prev => [...prev, newAnim]);
    
    Animated.parallel([
      Animated.timing(newAnim.opacity, {
        toValue: 0,
        duration: 550,
        useNativeDriver: true,
      }),
      Animated.spring(newAnim.scale, {
        toValue: 1.25,
        friction: 4,
        tension: 60,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setCollectAnimation(prev => prev.filter(a => a.id !== id));
    });
  };

  const updateFruits = () => {
    if (!gameActive || isComplete) return;
    
    setFallingFruits(prev => {
      const updated = prev.map(fruit => ({
        ...fruit,
        y: fruit.y + fruit.speed,
      }));

      const caughtFruits = [];
      const missedFruits = [];
      
      updated.forEach(fruit => {
        const areaH = gameAreaLayoutRef.current.height || (winDimsRef.current.height - 190);
        const fruitBottom = fruit.y + 52;
        const fruitCenter = fruit.x + 26;
        const basketCenter = basketX + basketSize / 2;
        const distance = Math.abs(fruitCenter - basketCenter);
        const catchRadius = basketSize / 2 + 15;
        const inBasketY = fruitBottom >= basketY + 6 && fruit.y <= basketY + basketHeight + 10;

        if (inBasketY && distance < catchRadius) {
          caughtFruits.push(fruit);
          // Show running count animation at fruit position
          showCollectAnimation(fruit.x, fruit.y, `${caught + caughtFruits.length}/${targetCaught}`);
        } else if (fruit.y > areaH - 10) {
          missedFruits.push(fruit);
        }
      });

      // Process caught fruits
      if (caughtFruits.length > 0) {
        const points = 10 + (combo * 2);
        setScore(s => s + points);
        setCaught(c => c + caughtFruits.length);
        setCombo(c => c + 1);
        if (combo + 1 > maxCombo) setMaxCombo(combo + 1);
        
        Vibration.vibrate([10, 30, 10]);

        // Animate caught fruits entering the basket, then remove (do not store inside basket)
        const newBasketEntries = caughtFruits.map((item) => {
          const entryIndex = caughtCountRef.current;
          caughtCountRef.current += 1;
          const fruitSize = Math.round(basketSize * 0.36);
          const slotX = basketSize / 2 - fruitSize / 2 + ((entryIndex % 3) - 1) * (basketSize * 0.12);
          const slotY = basketHeight * 0.22;
          const entryId = `fc-caught-${item.id}-${entryIndex}`;
          const dropAnim = new Animated.Value(-42);
          const scaleAnim = new Animated.Value(1.15);
          const opacityAnim = new Animated.Value(1);

          Animated.parallel([
            Animated.timing(dropAnim, {
              toValue: 12,
              duration: 240,
              useNativeDriver: true,
            }),
            Animated.timing(scaleAnim, {
              toValue: 0.55,
              duration: 240,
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
            setCaughtBasketFruits(prevEntries => prevEntries.filter(e => e.id !== entryId));
          });

          return {
            id: entryId,
            image: item.image,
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
        setCaughtBasketFruits(prevEntries => [...prevEntries, ...newBasketEntries]);
        
        // Basket bounce animation
        Animated.sequence([
          Animated.spring(basketAnim, {
            toValue: 1.2,
            friction: 4,
            tension: 140,
            useNativeDriver: true,
          }),
          Animated.spring(basketAnim, {
            toValue: 0,
            friction: 5,
            tension: 80,
            useNativeDriver: true,
          }),
        ]).start();
        
        // Check if level complete
        if (caught + caughtFruits.length >= targetCaught) {
          setIsComplete(true);
          setGameActive(false);
          clearInterval(dropInterval.current);
          
          const earnedStars = moves <= 2 ? 3 : moves <= 4 ? 2 : 1;
          const earnedScore = moves <= 2 ? 100 : moves <= 4 ? 50 : 25;
          
          setLevels(prevLevels => {
            const updated = [...prevLevels];
            const levelIndex = updated.findIndex(l => l.id === currentLevel);
            if (levelIndex !== -1) {
              updated[levelIndex].completed = true;
              updated[levelIndex].stars = earnedStars;
              
              if (currentLevel < 50) {
                const nextLevelIndex = updated.findIndex(l => l.id === currentLevel + 1);
                if (nextLevelIndex !== -1) {
                  updated[nextLevelIndex].unlocked = true;
                }
              }
            }
            return updated;
          });
          
          setStars(stars + earnedStars);
          setScore(score + earnedScore);
          
          Vibration.vibrate([10, 50, 10, 50, 10, 50, 20, 60]);
          
          const nextLevelUnlocked = currentLevel < 50;
          
          Alert.alert(
            '🎉 Level Complete!',
            `🌟 ${getLevelLabel()} - ${targetCaught} fruits caught!\n🔥 Combo: ${maxCombo}x\n⭐ Stars: ${'⭐'.repeat(earnedStars)}\n🏆 Score: +${earnedScore}`,
            [
              { 
                text: nextLevelUnlocked ? '🔓 Next Level' : '🏆 Complete', 
                onPress: () => {
                  if (nextLevelUnlocked) {
                    setCurrentLevel(currentLevel + 1);
                    if ((currentLevel + 1) % 10 === 0) {
                      setFruitSet(fruitSet + 1);
                    }
                  } else {
                    Alert.alert(
                      '🎊 Congratulations!',
                      '🏆 You are a Fruit Catch Master!\n🌟 All 50 levels completed!',
                      [
                        { text: '🔄 Play Again', onPress: resetGame },
                        { text: '🏠 Home', onPress: () => navigation.goBack() },
                      ]
                    );
                  }
                } 
              },
              { 
                text: '🔀 Play Again', 
                onPress: () => {
                  setCaught(0);
                  initializeLevel();
                }
              },
            ]
          );
        }
      }

      // Process missed fruits
      if (missedFruits.length > 0) {
        setMissed(m => m + missedFruits.length);
        setCombo(0);
        
        // Game over if too many missed
        if (missed + missedFruits.length >= 5) {
          setGameActive(false);
          clearInterval(dropInterval.current);
          Vibration.vibrate([10, 50, 10, 50, 10]);
          
          Alert.alert(
            '💔 Game Over!',
            `You caught ${caught} out of ${targetCaught} fruits!\nKeep practicing! 💪`,
            [
              { text: '🔄 Retry', onPress: () => {
                setCaught(0);
                setMissed(0);
                initializeLevel();
              }},
              { text: '🏠 Home', onPress: () => navigation.goBack() },
            ]
          );
        }
      }

      // Remove caught and missed fruits with fade effect
      const caughtIds = caughtFruits.map(f => f.id);
      const missedIds = missedFruits.map(f => f.id);
      return updated.filter(f => !caughtIds.includes(f.id) && !missedIds.includes(f.id));
    });
  };

  useEffect(() => {
    const interval = setInterval(updateFruits, 30);
    return () => clearInterval(interval);
  }, [basketX, basketY, score, gameActive, isComplete, caught, missed, combo, moves]);

  const resetGame = () => {
    const newLevels = generateLevels();
    setLevels(newLevels);
    setCurrentLevel(1);
    setScore(0);
    setStars(0);
    setFruitSet(0);
    setCaught(0);
    setMissed(0);
    setCombo(0);
    setMaxCombo(0);
    setMoves(0);
    clearInterval(dropInterval.current);
    caughtCountRef.current = 0;
    setFallingFruits([]);
    setCaughtBasketFruits([]);
    setCollectAnimation([]);
    setGameActive(true);
    setIsComplete(false);
    setBasketX(winDimsRef.current.width / 2 - basketSize / 2);
  };

  const getLevelLabel = () => {
    const levelData = levels.find(l => l.id === currentLevel);
    return levelData ? levelData.type : '🌟 Easy';
  };

  const getLevelEmoji = () => {
    const levelData = levels.find(l => l.id === currentLevel);
    return levelData ? levelData.emoji : '🌈';
  };

  const renderStars = (starCount = null) => {
    const count = starCount !== null ? starCount : Math.min(stars, 5);
    return '⭐'.repeat(count);
  };

  // Level Selection Modal
  const renderLevelSelect = () => {
    return (
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <LinearGradient
            colors={['#2D1B4E', '#1A0E2E']}
            style={styles.modalGradient}
            start={{x: 0, y: 0}}
            end={{x: 1, y: 1}}
          />
          
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>🍎 Select Level</Text>
            <TouchableOpacity 
              onPress={() => setShowLevelSelect(false)}
              style={styles.modalClose}
            >
              <Icon name="x" size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
          
          <ScrollView 
            ref={scrollViewRef}
            contentContainerStyle={styles.levelGrid}
            showsVerticalScrollIndicator={false}
          >
            {levels.map((lvl) => (
              <TouchableOpacity
                key={lvl.id}
                style={[
                  styles.levelButton,
                  { 
                    backgroundColor: !lvl.unlocked ? 'rgba(255,255,255,0.05)' :
                                   currentLevel === lvl.id ? '#6C48DF' : 'rgba(255,255,255,0.1)',
                    borderColor: !lvl.unlocked ? 'rgba(255,255,255,0.05)' :
                                   currentLevel === lvl.id ? '#6C48DF' : 'rgba(255,255,255,0.1)',
                  }
                ]}
                onPress={() => {
                  if (!lvl.unlocked) {
                    Vibration.vibrate(10);
                    Alert.alert(
                      '🔒 Level Locked',
                      `Complete Level ${lvl.id - 1} first!`,
                      [{ text: 'OK' }]
                    );
                    return;
                  }
                  Vibration.vibrate(5);
                  setCurrentLevel(lvl.id);
                  setCaught(0);
                  setMissed(0);
                  if (lvl.id % 10 === 0) {
                    setFruitSet(Math.floor(lvl.id / 10));
                  }
                  setShowLevelSelect(false);
                }}
                disabled={!lvl.unlocked}
              >
                <Text style={[
                  styles.levelButtonText,
                  { 
                    color: !lvl.unlocked ? '#666' :
                           currentLevel === lvl.id ? '#FFFFFF' : '#C4B5FD' 
                  }
                ]}>
                  {lvl.id}
                </Text>
                <Text style={[
                  styles.levelTypeText,
                  { color: !lvl.unlocked ? '#666' : '#C4B5FD' }
                ]}>
                  {lvl.type}
                </Text>
                {lvl.completed && (
                  <Text style={styles.levelCompleted}>✅</Text>
                )}
                {!lvl.unlocked && (
                  <Text style={styles.levelLocked}>🔒</Text>
                )}
                {lvl.completed && (
                  <Text style={styles.levelStars}>
                    {'⭐'.repeat(lvl.stars)}
                  </Text>
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={true} />
      
      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        <LinearGradient
          colors={['#ECE4FF', '#F3EEFF', '#EDE6FF']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={StyleSheet.absoluteFillObject}
          pointerEvents="none"
        />
        <View style={styles.ambientCloudTopRight} pointerEvents="none" />
        <View style={styles.ambientCloudTopLeft} pointerEvents="none" />
        {/* Header */}
        <LinearGradient
          colors={['#2D1B4E', '#1A0E2E']}
          style={[styles.headerGradient, { minHeight: headerMinHeight, paddingTop: headerPaddingTop, paddingBottom: headerPaddingBottom, justifyContent: 'center' }]}
          start={{x: 0, y: 0}}
          end={{x: 1, y: 1}}
        />
        <View style={[styles.header, { minHeight: headerMinHeight, paddingTop: headerPaddingTop, paddingBottom: headerPaddingBottom,}]}>
          <TouchableOpacity 
            onPress={() => navigation.goBack()} 
            style={styles.backButton}
          >
            <Icon name="arrow-left" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.headerCenter}
            onPress={() => setShowLevelSelect(true)}
          >
            <Text style={styles.headerTitle}>🍎 Fruit Catch</Text>
            <View style={styles.levelBadge}>
              <Text style={styles.levelText}>Level {currentLevel}/50</Text>
              <Icon name="chevron-down" size={14} color="#C4B5FD" />
            </View>
          </TouchableOpacity>
          
          <View style={styles.statsContainer}>
            <View style={styles.typeContainer}>
              <Text style={styles.typeText}>{getLevelEmoji()} {getLevelLabel()}</Text>
            </View>
          </View>
        </View>

        {/* Score and Stats */}
        <View style={styles.scoreContainer}>
          <View style={styles.scoreItem}>
            <Text style={styles.scoreLabel}>🏆</Text>
            <Text style={styles.scoreValue}>{score}</Text>
          </View>
          <View style={styles.scoreItem}>
            <Text style={styles.scoreLabel}>⭐</Text>
            <Text style={styles.scoreValue}>{renderStars()}</Text>
          </View>
          <View style={styles.scoreItem}>
            <Text style={styles.scoreLabel}>🎯</Text>
            <Text style={styles.scoreValue}>{caught}/{targetCaught}</Text>
          </View>
          <View style={styles.scoreItem}>
            <Text style={styles.scoreLabel}>🔥</Text>
            <Text style={[styles.scoreValue, combo >= 3 && styles.comboActive]}>
              {combo}x
            </Text>
          </View>
        </View>

        {/* Game Area with Drag */}
        <View 
          style={[styles.gameArea, { overflow: 'hidden' }]}
          onLayout={(e) => {
            const { width: w, height: h } = e.nativeEvent.layout;
            if (w > 0 && h > 0) {
              gameAreaLayoutRef.current = { width: w, height: h };
              if (!basketInitRef.current) {
                setBasketX(w / 2 - basketSize / 2);
                setBasketY(Math.max(20, h - basketHeight - 100));
                basketInitRef.current = true;
              }
            }
          }}
          {...panResponder.panHandlers}
        >
          {fallingFruits.map((fruit) => (
            <Animated.View
              key={fruit.id}
              style={[
                styles.fallingFruit,
                { 
                  left: fruit.x, 
                  top: fruit.y,
                  opacity: fruit.opacity || 1,
                },
              ]}
              pointerEvents="none"
            >
              <Image
                source={fruit.image}
                style={styles.fruitImage}
                resizeMode="contain"
              />
            </Animated.View>
          ))}

          {/* Collect Animation */}
          {collectAnimation.map((anim) => (
            <Animated.View
              key={anim.id}
              style={[
                styles.collectEffect,
                {
                  left: anim.x,
                  top: Math.max(12, anim.y - 44),
                  opacity: anim.opacity,
                  transform: [{ scale: anim.scale }],
                },
              ]}
              pointerEvents="none"
            >
              <Text style={styles.collectText}>{anim.label || '🍎'}</Text>
            </Animated.View>
          ))}

          {/* Basket */}
          <Animated.View 
            style={[
              styles.basket, 
              { 
                left: basketX,
                top: basketY,
                bottom: undefined,
                width: basketSize,
                height: basketHeight,
                transform: [
                  { 
                    scale: basketAnim.interpolate({
                      inputRange: [0, 1, 1.2],
                      outputRange: [1, 1.1, 1.18]
                    })
                  }
                ]
              }
            ]}
            pointerEvents="none"
          >
            <WovenBasketSvg width={basketSize} height={basketHeight} layer="back" />
            <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
              {caughtBasketFruits.map((item) => (
                <CaughtBasketFruit key={item.id} item={item} />
              ))}
            </View>
            <WovenBasketSvg width={basketSize} height={basketHeight} layer="front" />
          </Animated.View>

          {/* Progress Bar */}
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View 
                style={[
                  styles.progressFill, 
                  { width: `${Math.min((caught / targetCaught) * 100, 100)}%` }
                ]} 
              />
            </View>
            <Text style={styles.progressText}>
              🍎 {caught}/{targetCaught} fruits caught
            </Text>
          </View>
        </View>

        {/* Controls */}
        <View style={styles.controls}>
          <TouchableOpacity
            style={styles.controlButton}
            onPress={() => moveBasket(-1)}
            activeOpacity={0.7}
          >
            <LinearGradient
              colors={['#6C48DF', '#8E44AD']}
              style={styles.controlGradient}
              start={{x: 0, y: 0}}
              end={{x: 1, y: 0}}
            />
            <Icon name="arrow-left" size={28} color="#FFF" />
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.resetButton} 
            onPress={() => {
              Vibration.vibrate(10);
              setCaught(0);
              setMissed(0);
              initializeLevel();
            }}
          >
            <Icon name="refresh-cw" size={20} color="#FFF" />
            <Text style={styles.resetButtonText}>Restart</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.controlButton}
            onPress={() => moveBasket(1)}
            activeOpacity={0.7}
          >
            <LinearGradient
              colors={['#6C48DF', '#8E44AD']}
              style={styles.controlGradient}
              start={{x: 0, y: 0}}
              end={{x: 1, y: 0}}
            />
            <Icon name="arrow-right" size={28} color="#FFF" />
          </TouchableOpacity>
        </View>

        {/* Level Indicators */}
        <View style={styles.levelIndicators}>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.indicatorsScroll}
          >
            {levels.map((l) => (
              <TouchableOpacity
                key={l.id}
                style={[
                  styles.levelDot,
                  { 
                    backgroundColor: !l.unlocked ? 'rgba(255,255,255,0.1)' :
                                   currentLevel === l.id ? '#6C48DF' : 
                                   l.completed ? '#4ECDC4' : 'rgba(255,255,255,0.2)',
                    width: currentLevel === l.id ? 32 : 12,
                    height: currentLevel === l.id ? 14 : 12,
                  }
                ]}
                onPress={() => {
                  if (!l.unlocked) {
                    Vibration.vibrate(10);
                    Alert.alert(
                      '🔒 Level Locked',
                      `Complete Level ${l.id - 1} first!`,
                      [{ text: 'OK' }]
                    );
                    return;
                  }
                  Vibration.vibrate(5);
                  setCurrentLevel(l.id);
                  setCaught(0);
                  setMissed(0);
                  if (l.id % 10 === 0) {
                    setFruitSet(Math.floor(l.id / 10));
                  }
                }}
              >
                {currentLevel === l.id && (
                  <Text style={styles.levelDotText}>{l.id}</Text>
                )}
                {l.completed && currentLevel !== l.id && (
                  <Text style={styles.levelDotComplete}>⭐</Text>
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </Animated.View>

      {/* Level Selection Modal */}
      {showLevelSelect && renderLevelSelect()}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#2D1B4E',
  },
  content: {
    flex: 1,
    backgroundColor: '#ECE4FF',
  },
  headerGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 120,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    position: 'relative',
    zIndex: 2,
  },
  backButton: {
    padding: 10,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  headerCenter: {
    alignItems: 'center',
    flex: 1,
    paddingHorizontal: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  levelBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(108,72,223,0.3)',
    paddingHorizontal: 12,
    paddingVertical: 3,
    borderRadius: 12,
    marginTop: 2,
    borderWidth: 1,
    borderColor: 'rgba(108,72,223,0.2)',
    gap: 4,
  },
  levelText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#C4B5FD',
  },
  statsContainer: {
    alignItems: 'flex-end',
  },
  typeContainer: {
    backgroundColor: 'rgba(108,72,223,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(108,72,223,0.15)',
  },
  typeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#C4B5FD',
  },
  scoreContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#2D1B4E',
    marginHorizontal: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    marginBottom: 4,
    flexWrap: 'wrap',
    zIndex: 1,
  },
  scoreItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  scoreLabel: {
    fontSize: 14,
    color: '#C4B5FD',
    marginRight: 3,
    fontWeight: '600',
  },
  scoreValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  comboActive: {
    color: '#FFD700',
    fontSize: 16,
  },
  gameArea: {
    flex: 1,
    position: 'relative',
    backgroundColor: 'rgba(255,255,255,0.02)',
  },
  fallingFruit: {
    position: 'absolute',
    width: 56,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  fruitImage: {
    width: 52,
    height: 52,
  },
  collectEffect: {
    position: 'absolute',
    minWidth: 72,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 50,
    elevation: 12,
  },
  collectText: {
    fontSize: 17,
    fontWeight: '800',
    color: '#4C1D95',
  },
  basket: {
    position: 'absolute',
    bottom: 116,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
  },
  progressContainer: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    zIndex: 3,
  },
  progressBar: {
    height: 10,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 5,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#6C48DF',
    borderRadius: 5,
  },
  progressText: {
    color: '#C4B5FD',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 6,
    fontWeight: '600',
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 8,
    paddingTop: 8,
    zIndex: 1,
  },
  controlButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    shadowColor: '#6C48DF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  controlGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 25,
    shadowColor: '#FF6B6B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  resetButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  levelIndicators: {
    paddingHorizontal: 16,
    paddingBottom: 8,
    zIndex: 1,
  },
  indicatorsScroll: {
    gap: 8,
    paddingHorizontal: 4,
  },
  levelDot: {
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  levelDotText: {
    color: '#FFFFFF',
    fontSize: 7,
    fontWeight: '700',
  },
  levelDotComplete: {
    fontSize: 7,
  },
  // Modal Styles
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100,
  },
  modalContent: {
    width: '90%',
    maxHeight: '80%',
    backgroundColor: '#2D1B4E',
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  modalGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
    position: 'relative',
    zIndex: 1,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  modalClose: {
    padding: 4,
  },
  levelGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 12,
    gap: 8,
    position: 'relative',
    zIndex: 1,
  },
  levelButton: {
    width: '22%',
    aspectRatio: 1,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    padding: 4,
  },
  levelButtonText: {
    fontSize: 18,
    fontWeight: '700',
  },
  levelTypeText: {
    fontSize: 7,
    marginTop: 1,
  },
  levelCompleted: {
    fontSize: 14,
    marginTop: 2,
  },
  levelLocked: {
    fontSize: 14,
    marginTop: 2,
  },
  levelStars: {
    fontSize: 8,
    marginTop: 1,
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