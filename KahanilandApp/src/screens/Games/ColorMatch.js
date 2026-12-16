import React, { useState, useEffect, useRef } from 'react';
import {View,
  Text,
  StyleSheet,
  TouchableOpacity,
  
  StatusBar,
  Animated,
  Alert,
  Vibration,
  useWindowDimensions,
  ScrollView,
  Easing} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Feather';
import LinearGradient from 'react-native-linear-gradient';
import { useScreenInsets } from '../../hooks/useScreenInsets';


// ========== LEVEL DATA (1-50) ==========
const generateLevels = () => {
  const levels = [];
  for (let i = 1; i <= 50; i++) {
    let options, label, rounds, type, emoji;
    
    if (i <= 10) {
      options = 4;
      label = 'Easy';
      rounds = 6;
      type = '🌟 Easy';
      emoji = '🌈';
    } else if (i <= 25) {
      options = 6;
      label = 'Medium';
      rounds = 8;
      type = '⭐ Medium';
      emoji = '🎨';
    } else if (i <= 40) {
      options = 8;
      label = 'Hard';
      rounds = 10;
      type = '🔥 Hard';
      emoji = '💪';
    } else {
      options = 10;
      label = 'Expert';
      rounds = 12;
      type = '🏆 Expert';
      emoji = '👑';
    }
    
    levels.push({
      id: i,
      options: options,
      label: label,
      rounds: rounds,
      type: type,
      emoji: emoji,
      unlocked: i === 1 ? true : false,
      stars: 0,
      completed: false,
    });
  }
  return levels;
};

// ========== COLOR SETS ==========
const COLOR_SETS = [
  ['#FF6B6B', '#4ECDC4', '#FF9F1C', '#6C48DF', '#2ECC71', '#E74C3C', '#3498DB', '#F39C12', '#9B59B6', '#1ABC9C'],
  ['#FF4757', '#2ED573', '#FFA502', '#3742FA', '#A29BFE', '#FD79A8', '#00CEC9', '#FDCB6E', '#6C5CE7', '#00B894'],
  ['#FF3838', '#2ECC71', '#F39C12', '#6C48DF', '#1ABC9C', '#E74C3C', '#3498DB', '#F1C40F', '#9B59B6', '#2ECC71'],
  ['#FF6B6B', '#4ECDC4', '#FF9F1C', '#6C48DF', '#2ECC71', '#E74C3C', '#3498DB', '#F39C12', '#9B59B6', '#1ABC9C'],
  ['#FF4757', '#2ED573', '#FFA502', '#3742FA', '#A29BFE', '#FD79A8', '#00CEC9', '#FDCB6E', '#6C5CE7', '#00B894'],
];

const COLOR_NAMES = [
  { color: '#FF6B6B', name: '❤️ Red' },
  { color: '#4ECDC4', name: '💎 Teal' },
  { color: '#FF9F1C', name: '🍊 Orange' },
  { color: '#6C48DF', name: '💜 Purple' },
  { color: '#2ECC71', name: '🌿 Green' },
  { color: '#E74C3C', name: '🌸 Pink' },
  { color: '#3498DB', name: '🌊 Blue' },
  { color: '#F39C12', name: '✨ Gold' },
  { color: '#9B59B6', name: '🌺 Violet' },
  { color: '#1ABC9C', name: '🏝️ Turquoise' },
  { color: '#FF4757', name: '🪸 Coral' },
  { color: '#2ED573', name: '🍀 Lime' },
  { color: '#FFA502', name: '🔥 Amber' },
  { color: '#3742FA', name: '👑 Royal Blue' },
  { color: '#A29BFE', name: '🌸 Lavender' },
  { color: '#FD79A8', name: '🌹 Rose' },
  { color: '#00CEC9', name: '💠 Cyan' },
  { color: '#FDCB6E', name: '🌻 Yellow' },
  { color: '#6C5CE7', name: '🔮 Indigo' },
  { color: '#00B894', name: '💚 Emerald' },
];

const FUN_MESSAGES = [
  '🌟 Amazing!',
  '🎉 Fantastic!',
  '💪 Great Job!',
  '🌈 Wonderful!',
  '⭐ Brilliant!',
  '🎊 Awesome!',
  '✨ Excellent!',
  '🌟 Super Star!',
  '🏆 Champion!',
  '👑 Royal!',
  '💎 Perfect!',
  '🌺 Beautiful!',
];

export default function ColorMatch({ navigation }) {
  const { width: winWidth, height: winHeight } = useWindowDimensions();
  const targetSize = Math.round(Math.min(Math.min(winWidth, winHeight) * 0.36, 200));
  const { top: topInset, bottom: bottomInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const [targetColor, setTargetColor] = useState(null);
  const [options, setOptions] = useState([]);
  const [score, setScore] = useState(0);
  const [stars, setStars] = useState(0);
  const [round, setRound] = useState(1);
  const [totalRounds, setTotalRounds] = useState(6);
  const [moves, setMoves] = useState(0);
  const [currentLevel, setCurrentLevel] = useState(1);
  const [levels, setLevels] = useState(generateLevels());
  const [showLevelSelect, setShowLevelSelect] = useState(false);
  const [colorSet, setColorSet] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [shake, setShake] = useState(false);
  const [confetti, setConfetti] = useState([]);
  const [funMessage, setFunMessage] = useState('');
  const [showMessage, setShowMessage] = useState(false);
  const [particles, setParticles] = useState([]);
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const messageAnim = useRef(new Animated.Value(0)).current;
  const floatAnim = useRef(new Animated.Value(0)).current;
  const spinAnim = useRef(new Animated.Value(0)).current;
  const bounceAnim = useRef(new Animated.Value(0)).current;
  const scrollViewRef = useRef(null);

  const confettiColors = ['#FF6B6B', '#4ECDC4', '#FF9F1C', '#6C48DF', '#2ECC71', '#F39C12', '#3498DB', '#E74C3C'];

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
    initializeLevel();
    startAnimations();
  }, [currentLevel, colorSet]);

  const startAnimations = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.08,
          duration: 800,
          useNativeDriver: true,
          easing: Easing.inOut(Easing.ease),
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
          easing: Easing.inOut(Easing.ease),
        }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: 15,
          duration: 2000,
          useNativeDriver: true,
          easing: Easing.inOut(Easing.ease),
        }),
        Animated.timing(floatAnim, {
          toValue: -15,
          duration: 2000,
          useNativeDriver: true,
          easing: Easing.inOut(Easing.ease),
        }),
      ])
    ).start();

    Animated.loop(
      Animated.timing(spinAnim, {
        toValue: 1,
        duration: 8000,
        useNativeDriver: true,
        easing: Easing.linear,
      })
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.spring(bounceAnim, {
          toValue: 1,
          friction: 2,
          tension: 60,
          useNativeDriver: true,
        }),
        Animated.spring(bounceAnim, {
          toValue: 0,
          friction: 2,
          tension: 60,
          useNativeDriver: true,
        }),
      ])
    ).start();
  };

  const initializeLevel = () => {
    const levelData = levels.find(l => l.id === currentLevel);
    if (!levelData) return;
    
    const numOptions = levelData.options;
    const numRounds = levelData.rounds;
    
    setTotalRounds(numRounds);
    setRound(1);
    setMoves(0);
    setIsComplete(false);
    setIsPlaying(true);
    setCombo(0);
    setMaxCombo(0);
    setConfetti([]);
    setParticles([]);
    
    const selectedColors = COLOR_SETS[colorSet % COLOR_SETS.length].slice(0, numOptions);
    const colorData = selectedColors.map(color => {
      const colorInfo = COLOR_NAMES.find(c => c.color === color);
      return colorInfo || { color: color, name: '🎨 Color' };
    });
    
    startNewRound(colorData);
  };

  const startNewRound = (colorData) => {
    // Target is always first color
    const target = colorData[0];
    
    // Get remaining colors for options
    const remainingColors = colorData.slice(1);
    
    // Shuffle remaining colors
    const shuffledRemaining = [...remainingColors].sort(() => Math.random() - 0.5);
    
    // Create options array - always 4 options
    let optionsArray = [];
    const numOptions = Math.min(shuffledRemaining.length, 3);
    
    // Add target at random position
    const targetPosition = Math.floor(Math.random() * 4);
    
    for (let i = 0; i < 4; i++) {
      if (i === targetPosition) {
        optionsArray.push(target);
      } else {
        const optionIndex = i < targetPosition ? i : i - 1;
        if (optionIndex < shuffledRemaining.length) {
          optionsArray.push(shuffledRemaining[optionIndex]);
        } else {
          // If not enough options, add random colors
          const randomColor = COLOR_NAMES[Math.floor(Math.random() * COLOR_NAMES.length)];
          optionsArray.push(randomColor);
        }
      }
    }
    
    // Final shuffle to ensure randomness
    optionsArray = optionsArray.sort(() => Math.random() - 0.5);
    
    setTargetColor(target);
    setOptions(optionsArray);
  };

  const createConfetti = () => {
    const newConfetti = [];
    for (let i = 0; i < 35; i++) {
      newConfetti.push({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        color: confettiColors[Math.floor(Math.random() * confettiColors.length)],
        size: Math.random() * 14 + 6,
        rotation: Math.random() * 360,
        delay: Math.random() * 500,
      });
    }
    setConfetti(newConfetti);
    setTimeout(() => setConfetti([]), 2000);
  };

  const createParticles = () => {
    const newParticles = [];
    for (let i = 0; i < 20; i++) {
      newParticles.push({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        color: targetColor?.color || '#FFD700',
        size: Math.random() * 10 + 4,
      });
    }
    setParticles(newParticles);
    setTimeout(() => setParticles([]), 1000);
  };

  const showFunMessage = () => {
    const message = FUN_MESSAGES[Math.floor(Math.random() * FUN_MESSAGES.length)];
    setFunMessage(message);
    setShowMessage(true);
    Animated.sequence([
      Animated.timing(messageAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
        easing: Easing.bounce,
      }),
      Animated.delay(1000),
      Animated.timing(messageAnim, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
        easing: Easing.ease,
      }),
    ]).start(() => setShowMessage(false));
  };

  const handleColorPress = (selected) => {
    if (!isPlaying || isComplete) return;
    
    Vibration.vibrate(15);
    setMoves(moves + 1);
    
    if (selected.color === targetColor.color) {
      // Correct match
      const earnedPoints = 10 + (combo * 2);
      setScore(score + earnedPoints);
      setCombo(combo + 1);
      if (combo + 1 > maxCombo) setMaxCombo(combo + 1);
      
      // Celebration effects
      Vibration.vibrate([15, 30, 15]);
      createConfetti();
      createParticles();
      showFunMessage();
      
      // Scale animation with bounce
      Animated.sequence([
        Animated.spring(scaleAnim, {
          toValue: 1.5,
          friction: 2,
          tension: 80,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 0.9,
          friction: 2,
          tension: 40,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 2,
          tension: 40,
          useNativeDriver: true,
        }),
      ]).start();
      
      // Check if all rounds are complete
      if (round >= totalRounds) {
        setIsComplete(true);
        setIsPlaying(false);
        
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
          `🌟 ${getLevelLabel()} - All ${totalRounds} colors matched!\n🔥 Combo: ${maxCombo}x\n⭐ Stars: ${'⭐'.repeat(earnedStars)}\n🏆 Score: +${earnedScore}`,
          [
            { 
              text: nextLevelUnlocked ? '🔓 Next Level' : '🏆 Complete', 
              onPress: () => {
                if (nextLevelUnlocked) {
                  setCurrentLevel(currentLevel + 1);
                  if ((currentLevel + 1) % 10 === 0) {
                    setColorSet(colorSet + 1);
                  }
                } else {
                  Alert.alert(
                    '🎊 Congratulations!',
                    '🏆 You are a Color Master!\n🌟 All 50 levels completed!',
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
                setRound(1);
                initializeLevel();
              }
            },
          ]
        );
      } else {
        // Next round
        setRound(round + 1);
        const levelData = levels.find(l => l.id === currentLevel);
        if (levelData) {
          const selectedColors = COLOR_SETS[colorSet % COLOR_SETS.length].slice(0, levelData.options);
          const colorData = selectedColors.map(color => {
            const colorInfo = COLOR_NAMES.find(c => c.color === color);
            return colorInfo || { color: color, name: '🎨 Color' };
          });
          startNewRound(colorData);
        }
      }
    } else {
      // Wrong match - Shake animation
      setCombo(0);
      setShake(true);
      Vibration.vibrate([10, 20, 10, 20, 10]);
      
      Animated.sequence([
        Animated.timing(shakeAnim, {
          toValue: 20,
          duration: 50,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: -20,
          duration: 50,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: 15,
          duration: 50,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: -15,
          duration: 50,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: 0,
          duration: 50,
          useNativeDriver: true,
        }),
      ]).start(() => setShake(false));
      
      Alert.alert(
        '❌ Oops! Try Again',
        `That's not the right color.\nKeep going! 💪`,
        [{ text: '💪 Try Again', style: 'default' }]
      );
    }
  };

  const resetGame = () => {
    const newLevels = generateLevels();
    setLevels(newLevels);
    setCurrentLevel(1);
    setScore(0);
    setStars(0);
    setRound(1);
    setColorSet(0);
    setCombo(0);
    setMaxCombo(0);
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

  const renderConfetti = () => {
    return confetti.map((c) => (
      <Animated.View
        key={c.id}
        style={[
          styles.confetti,
          {
            left: `${c.x}%`,
            top: `${c.y}%`,
            backgroundColor: c.color,
            width: c.size,
            height: c.size,
            transform: [{ 
              rotate: spinAnim.interpolate({
                inputRange: [0, 1],
                outputRange: ['0deg', '360deg']
              })
            }],
            opacity: 1,
          },
        ]}
      />
    ));
  };

  const renderParticles = () => {
    return particles.map((p) => (
      <Animated.View
        key={p.id}
        style={[
          styles.particle,
          {
            left: `${p.x}%`,
            top: `${p.y}%`,
            backgroundColor: p.color,
            width: p.size,
            height: p.size,
            borderRadius: p.size / 2,
            transform: [
              {
                scale: bounceAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.3, 1.8],
                })
              }
            ],
          },
        ]}
      />
    ));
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
            <Text style={styles.modalTitle}>🎨 Select Level</Text>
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
                  setRound(1);
                  if (lvl.id % 10 === 0) {
                    setColorSet(Math.floor(lvl.id / 10));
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

  const spin = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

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
        {/* Confetti & Particles */}
        {renderConfetti()}
        {renderParticles()}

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
            <Text style={styles.headerTitle}>🎨 Color Match</Text>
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

        {/* Score and Stars */}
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
            <Text style={styles.scoreValue}>{round}/{totalRounds}</Text>
          </View>
          <View style={styles.scoreItem}>
            <Text style={styles.scoreLabel}>🔥</Text>
            <Text style={[styles.scoreValue, combo >= 3 && styles.comboActive]}>
              {combo}x
            </Text>
          </View>
          <View style={styles.scoreItem}>
            <Text style={styles.scoreLabel}>👆</Text>
            <Text style={styles.scoreValue}>{moves}</Text>
          </View>
        </View>

        {/* Fun Message Popup */}
        {showMessage && (
          <Animated.View 
            style={[
              styles.messageContainer, 
              { 
                opacity: messageAnim,
                transform: [
                  { scale: messageAnim.interpolate({
                    inputRange: [0, 0.5, 1],
                    outputRange: [0.5, 1.3, 1]
                  })}
                ]
              }
            ]}
          >
            <LinearGradient
              colors={['rgba(255,215,0,0.2)', 'rgba(255,215,0,0.05)']}
              style={styles.messageBackground}
            />
            <Text style={styles.messageText}>{funMessage}</Text>
          </Animated.View>
        )}

        {/* Game Area */}
        <View style={styles.gameArea}>
          <Animated.View style={{ transform: [{ translateY: floatAnim }] }}>
            <Text style={styles.instruction}>🎯 Find the matching color:</Text>
          </Animated.View>
          
          {targetColor && (
            <Animated.View 
              style={[
                styles.targetWrapper,
                {
                  transform: [
                    { scale: pulseAnim },
                  ]
                }
              ]}
            >
              <View 
                style={[
                  styles.targetColor,
                  { width: targetSize, height: targetSize, borderRadius: targetSize / 2 }, 
                  { 
                    backgroundColor: targetColor.color,
                    transform: [
                      { translateX: shake ? shakeAnim : 0 }
                    ]
                  }
                ]}
              >
                <LinearGradient
                  colors={['rgba(255,255,255,0.3)', 'transparent']}
                  style={styles.targetGradient}
                />
                <Text style={styles.targetColorName}>{targetColor.name}</Text>
                <View style={[styles.targetGlow, { borderRadius: targetSize / 2 + 30 }]} />
              </View>
            </Animated.View>
          )}

          <View style={styles.optionsGrid}>
            {options.map((color, index) => (
              <Animated.View
                key={index}
                style={[
                  styles.optionWrapper,
                  {
                    transform: [
                      { 
                        scale: scaleAnim.interpolate({
                          inputRange: [0.8, 1, 1.2],
                          outputRange: [0.9, 1, 0.9]
                        })
                      },
                    ],
                  },
                ]}
              >
                <TouchableOpacity
                  style={[styles.colorOption, { backgroundColor: color.color }]}
                  onPress={() => handleColorPress(color)}
                  activeOpacity={0.7}
                >
                  <LinearGradient
                    colors={['rgba(255,255,255,0.3)', 'rgba(255,255,255,0)']}
                    style={styles.colorOptionGradient}
                    start={{x: 0, y: 0}}
                    end={{x: 1, y: 1}}
                  />
                  <Text style={styles.colorOptionName}>{color.name}</Text>
                  <View style={styles.colorOptionGlow} />
                </TouchableOpacity>
              </Animated.View>
            ))}
          </View>
        </View>

        {/* Controls */}
        <View style={styles.controls}>
          <TouchableOpacity 
            style={styles.resetButton} 
            onPress={() => {
              Vibration.vibrate(10);
              setRound(1);
              initializeLevel();
            }}
          >
            <LinearGradient
              colors={['#6C48DF', '#8E44AD']}
              style={styles.resetGradient}
              start={{x: 0, y: 0}}
              end={{x: 1, y: 0}}
            />
            <Icon name="refresh-cw" size={20} color="#FFF" />
            <Text style={styles.resetButtonText}>Reset</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.levelSelectBtn} 
            onPress={() => setShowLevelSelect(true)}
          >
            <Icon name="grid" size={20} color="#C4B5FD" />
            <Text style={styles.levelSelectText}>Levels</Text>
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
                  setRound(1);
                  if (l.id % 10 === 0) {
                    setColorSet(Math.floor(l.id / 10));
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
    position: 'relative',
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
  messageContainer: {
    position: 'absolute',
    top: '30%',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 10,
  },
  messageBackground: {
    position: 'absolute',
    top: -20,
    left: -20,
    right: -20,
    bottom: -20,
    borderRadius: 20,
  },
  messageText: {
    fontSize: 36,
    fontWeight: '800',
    color: '#FFD700',
    textShadowColor: 'rgba(0,0,0,0.6)',
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 10,
  },
  gameArea: {
    flex: 1,
    padding: 10,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
    position: 'relative',
  },
  instruction: {
    fontSize: 18,
    fontWeight: '600',
    color: '#312E81',
    marginBottom: 20,
  },
  targetWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  targetColor: {
    width: 148,
    height: 148,
    borderRadius: 74,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.6,
    shadowRadius: 25,
    elevation: 15,
    position: 'relative',
    overflow: 'hidden',
  },
  targetGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '50%',
  },
  targetGlow: {
    position: 'absolute',
    top: -30,
    left: -30,
    right: -30,
    bottom: -30,
    borderRadius: 104,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  targetColorName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFF',
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
    zIndex: 1,
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 14,
    width: '100%',
    paddingHorizontal: 10,
  },
  optionWrapper: {
    width: '32%',
    aspectRatio: 1.1,
  },
  colorOption: {
    width: '100%',
    height: '100%',
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 10,
    position: 'relative',
    overflow: 'hidden',
  },
  colorOptionGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  colorOptionGlow: {
    position: 'absolute',
    bottom: -20,
    left: -20,
    right: -20,
    height: 40,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 20,
  },
  colorOptionName: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#FFF',
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
    zIndex: 1,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    padding: 8,
    gap: 10,
    zIndex: 1,
  },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 25,
    overflow: 'hidden',
    shadowColor: '#6C48DF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
    position: 'relative',
  },
  resetGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  resetButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  levelSelectBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2D1B4E',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  levelSelectText: {
    color: '#C4B5FD',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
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
  confetti: {
    position: 'absolute',
    borderRadius: 2,
    zIndex: 100,
  },
  particle: {
    position: 'absolute',
    borderRadius: 50,
    zIndex: 50,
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