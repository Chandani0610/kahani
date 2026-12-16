import React, { useState, useEffect, useRef } from 'react';
import {View,
  Text,
  StyleSheet,
  TouchableOpacity,
  
  StatusBar,
  Animated,
  useWindowDimensions,
  Platform,
  Alert,
  FlatList,
  ScrollView} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Feather';
import LinearGradient from 'react-native-linear-gradient';
import { useScreenInsets } from '../../hooks/useScreenInsets';
import SoundHelper from '../../utils/SoundHelper';


// ========== LEVEL CONFIGURATION ==========
const LEVELS = [
  // Level 1-6: Balloon Pop Levels
  { 
    id: 1, 
    name: 'Level 1', 
    subtitle: 'Let\'s Start!',
    balloons: 4, 
    timeLimit: 30, 
    difficulty: 'Easy', 
    color: '#4CAF50', 
    emoji: '🌟',
    type: 'balloon',
    icon: '🎈',
    description: 'Pop the balloons!'
  },
  { 
    id: 2, 
    name: 'Level 2', 
    subtitle: 'Getting Faster',
    balloons: 5, 
    timeLimit: 25, 
    difficulty: 'Easy', 
    color: '#8BC34A', 
    emoji: '🌟',
    type: 'balloon',
    icon: '🎈',
    description: 'Pop the balloons!'
  },
  { 
    id: 3, 
    name: 'Level 3', 
    subtitle: 'Keep Going!',
    balloons: 6, 
    timeLimit: 30, 
    difficulty: 'Medium', 
    color: '#FFC107', 
    emoji: '⭐',
    type: 'balloon',
    icon: '🎈',
    description: 'Pop the balloons!'
  },
  { 
    id: 4, 
    name: 'Level 4', 
    subtitle: 'Almost There',
    balloons: 7, 
    timeLimit: 25, 
    difficulty: 'Medium', 
    color: '#FF9800', 
    emoji: '⭐',
    type: 'balloon',
    icon: '🎈',
    description: 'Pop the balloons!'
  },
  { 
    id: 5, 
    name: 'Level 5', 
    subtitle: 'Getting Tricky',
    balloons: 8, 
    timeLimit: 30, 
    difficulty: 'Hard', 
    color: '#F44336', 
    emoji: '🔥',
    type: 'balloon',
    icon: '🎈',
    description: 'Pop the balloons!'
  },
  { 
    id: 6, 
    name: 'Level 6', 
    subtitle: 'Almost Master',
    balloons: 9, 
    timeLimit: 25, 
    difficulty: 'Hard', 
    color: '#E91E63', 
    emoji: '🔥',
    type: 'balloon',
    icon: '🎈',
    description: 'Pop the balloons!'
  },
  
  // Level 7: Let's Ask Questions (Theme-based)
  { 
    id: 7, 
    name: 'Level 7', 
    subtitle: 'Let\'s Ask Questions',
    theme: 'questions',
    difficulty: 'Creative', 
    color: '#9C27B0', 
    emoji: '🤔',
    type: 'theme',
    icon: '❓',
    description: 'Ask the Sun, Ask the Rain, Ask My Hero',
    activities: [
      { id: 'q1', name: 'Ask the Sun', emoji: '☀️', color: '#FF6B6B' },
      { id: 'q2', name: 'Ask the Rain', emoji: '🌧️', color: '#4ECDC4' },
      { id: 'q3', name: 'Ask My Hero', emoji: '🦸', color: '#6C48DF' },
    ]
  },
  
  // Level 8: Back to a World of Imagination
  { 
    id: 8, 
    name: 'Level 8', 
    subtitle: 'Back to a World of Imagination',
    theme: 'imagination',
    difficulty: 'Creative', 
    color: '#2196F3', 
    emoji: '🌈',
    type: 'theme',
    icon: '🎨',
    description: 'Explore your imagination!',
    activities: [
      { id: 'i1', name: 'Home', emoji: '🏠', color: '#FF6B6B' },
      { id: 'i2', name: 'Activity', emoji: '🎯', color: '#4ECDC4' },
      { id: 'i3', name: 'Parent Hub', emoji: '👨‍👩‍👦', color: '#FF9F1C' },
      { id: 'i4', name: 'Assessment', emoji: '📝', color: '#6C48DF' },
      { id: 'i5', name: 'NEW', emoji: '✨', color: '#FFD700' },
    ]
  },
  
  // Level 9: Expert
  { 
    id: 9, 
    name: 'Level 9', 
    subtitle: 'Expert Challenge',
    balloons: 14, 
    timeLimit: 30, 
    difficulty: 'Expert', 
    color: '#3F51B5', 
    emoji: '🏆',
    type: 'balloon',
    icon: '🎈',
    description: 'Pop the balloons!'
  },
  
  // Level 10: Master
  { 
    id: 10, 
    name: 'Level 10', 
    subtitle: 'Master Level',
    balloons: 15, 
    timeLimit: 25, 
    difficulty: 'Expert', 
    color: '#673AB7', 
    emoji: '👑',
    type: 'balloon',
    icon: '🎈',
    description: 'Pop the balloons!'
  },
];

// ========== MAIN GAME COMPONENT ==========
export default function BalloonPop({ navigation }) {
  const { width: winWidth, height: winHeight } = useWindowDimensions();
  const themeCardWidth = Math.max(92, Math.floor((Math.min(winWidth, 720) - 64) / 3));
  const { top: topInset, bottom: bottomInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const [currentLevel, setCurrentLevel] = useState(null);
  const [showLevelSelect, setShowLevelSelect] = useState(true);
  const [score, setScore] = useState(0);
  const [balloons, setBalloons] = useState([]);
  const [gameActive, setGameActive] = useState(true);
  const [timeLeft, setTimeLeft] = useState(30);
  const [levelScore, setLevelScore] = useState(0);
  const [completedLevels, setCompletedLevels] = useState([]);
  const [starsEarned, setStarsEarned] = useState({});
  const [viewMode, setViewMode] = useState('grid');
  const [selectedActivity, setSelectedActivity] = useState(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const timerRef = useRef(null);
  const popAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, []);

  // Start Level
  const startLevel = (level) => {
    setCurrentLevel(level);
    setShowLevelSelect(false);
    setScore(0);
    setLevelScore(0);
    setGameActive(true);
    setTimeLeft(level.timeLimit || 30);
    
    if (level.type === 'balloon') {
      generateBalloons(level.balloons);
    } else if (level.type === 'theme') {
      setSelectedActivity(null);
      showThemeLevel(level);
    }
    
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          setGameActive(false);
          Alert.alert(
            '⏰ Time\'s Up!',
            `You scored ${levelScore} points in ${level.name}!`,
            [
              { text: 'Try Again', onPress: () => startLevel(level) },
              { text: 'Levels', onPress: () => {
                setShowLevelSelect(true);
                setCurrentLevel(null);
              }},
            ]
          );
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // Show Theme Level
  const showThemeLevel = (level) => {
    Alert.alert(
      `🎨 ${level.name}`,
      `${level.description}\n\nExplore the activities!`,
      level.activities.map(activity => ({
        text: `${activity.emoji} ${activity.name}`,
        onPress: () => {
          setSelectedActivity(activity);
          Alert.alert(
            `🌟 ${activity.name}`,
            `You selected: ${activity.name}\n\nThis activity is coming soon! 🚀`,
            [
              { text: 'OK', onPress: () => {
                completeLevel(level);
              }}
            ]
          );
        }
      }))
    );
  };

  // Complete Level
  const completeLevel = (level) => {
    const stars = 3;
    setCompletedLevels([...completedLevels, level.id]);
    setStarsEarned({ ...starsEarned, [level.id]: stars });
    
    Alert.alert(
      '🎉 Level Complete!',
      `You completed ${level.name}!\nStars: ${'⭐'.repeat(stars)}`,
      [
        { text: 'Next Level', onPress: () => {
          const nextLevel = LEVELS.find(l => l.id === level.id + 1);
          if (nextLevel) {
            startLevel(nextLevel);
          } else {
            Alert.alert('🏆', 'You completed all levels! Amazing!', [
              { text: 'Back to Levels', onPress: () => {
                setShowLevelSelect(true);
                setCurrentLevel(null);
              }}
            ]);
          }
        }},
        { text: 'Levels', onPress: () => {
          setShowLevelSelect(true);
          setCurrentLevel(null);
        }},
      ]
    );
  };

  // Generate Balloons
  const generateBalloons = (count) => {
    const newBalloons = [];
    const colors = ['#FF6B6B', '#4ECDC4', '#FF9F1C', '#6C48DF', '#2ECC71', '#E74C3C', '#F39C12', '#1ABC9C', '#3498DB', '#9B59B6'];
    const offset = 20;
    const availableWidth = Math.max(120, winWidth - 120);
    const availableHeight = Math.max(160, winHeight - 350);
    
    for (let i = 0; i < count; i++) {
      const cols = Math.min(3, count);
      const row = Math.floor(i / cols);
      const col = i % cols;
      const spacingX = availableWidth / (cols + 1);
      const spacingY = availableHeight / (Math.ceil(count / cols) + 1);
      
      newBalloons.push({
        id: i,
        color: colors[Math.floor(Math.random() * colors.length)],
        popped: false,
        x: offset + (col + 1) * spacingX + (Math.random() - 0.5) * 20,
        y: 80 + (row + 1) * spacingY + (Math.random() - 0.5) * 20,
        size: 50 + Math.random() * 15,
        floatOffset: Math.random() * Math.PI * 2,
      });
    }
    setBalloons(newBalloons);
  };

  // Pop Balloon
  const popBalloon = (id) => {
    if (!gameActive) return;

    const balloon = balloons.find(b => b.id === id);
    if (!balloon || balloon.popped) return;
    balloon.popped = true;

    SoundHelper.playPopSound();
    
    Animated.sequence([
      Animated.timing(popAnim, {
        toValue: 0.3,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(popAnim, {
        toValue: 1.2,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(popAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
    
    setBalloons(balloons.map(b => 
      b.id === id ? { ...b, popped: true } : b
    ));
    
    const newScore = levelScore + 10;
    setLevelScore(newScore);
    setScore(score + 10);
    
    const remaining = balloons.filter(b => !b.popped && b.id !== id);
    if (remaining.length === 0) {
      setGameActive(false);
      clearInterval(timerRef.current);
      
      let stars = 3;
      const timeBonus = Math.floor(timeLeft / 5);
      const totalScore = newScore + (timeBonus * 5);
      
      if (totalScore < 30) stars = 1;
      else if (totalScore < 50) stars = 2;
      
      setCompletedLevels([...completedLevels, currentLevel.id]);
      setStarsEarned({ ...starsEarned, [currentLevel.id]: stars });
      
      Alert.alert(
        '🎉 Level Complete!',
        `Score: ${totalScore}\nTime Bonus: ${timeBonus * 5}\nStars: ${'⭐'.repeat(stars)}`,
        [
          { text: 'Next Level', onPress: () => {
            const nextLevel = LEVELS.find(l => l.id === currentLevel.id + 1);
            if (nextLevel) {
              startLevel(nextLevel);
            } else {
              Alert.alert('🏆', 'You completed all levels! Amazing!', [
                { text: 'Back to Levels', onPress: () => {
                  setShowLevelSelect(true);
                  setCurrentLevel(null);
                }}
              ]);
            }
          }},
          { text: 'Levels', onPress: () => {
            setShowLevelSelect(true);
            setCurrentLevel(null);
          }},
        ]
      );
    }
  };

  // Reset Level
  const resetLevel = () => {
    if (currentLevel) {
      startLevel(currentLevel);
    }
  };

  // Cleanup timer
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // ========== LEVEL SELECT SCREEN ==========
  if (showLevelSelect) {
    const totalStars = Object.values(starsEarned).reduce((a, b) => a + b, 0);
    const completedCount = completedLevels.length;
    const totalLevels = LEVELS.length;

    return (
      <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
        <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={true} />
        <LinearGradient colors={['#ECE4FF', '#F3EEFF', '#EDE6FF']} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} style={styles.container}>
          <View style={styles.ambientCloudTopRight} pointerEvents="none" />
          <View style={styles.ambientCloudTopLeft} pointerEvents="none" />
          <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
            {/* Header */}
            <View style={[styles.header, { minHeight: headerMinHeight, paddingTop: headerPaddingTop, paddingBottom: headerPaddingBottom,}]}>
              <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                <Icon name="arrow-left" size={24} color="#FFFFFF" />
              </TouchableOpacity>
              <Text style={styles.headerTitle}>🎈 Balloon Pop</Text>
              <TouchableOpacity 
                onPress={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')} 
                style={styles.viewToggle}
              >
                <Icon name={viewMode === 'grid' ? 'list' : 'grid'} size={22} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            {/* Stats Cards */}
            <View style={styles.statsContainer}>
              <LinearGradient colors={['#6C48DF', '#8E44AD']} style={styles.statCard} start={{x: 0, y: 0}} end={{x: 1, y: 0}}>
                <Text style={styles.statCardEmoji}>⭐</Text>
                <Text style={styles.statCardLabel}>Total Stars</Text>
                <Text style={styles.statCardValue}>{totalStars}</Text>
              </LinearGradient>
              
              <LinearGradient colors={['#FF6B6B', '#EE5A24']} style={styles.statCard} start={{x: 0, y: 0}} end={{x: 1, y: 0}}>
                <Text style={styles.statCardEmoji}>🏆</Text>
                <Text style={styles.statCardLabel}>Completed</Text>
                <Text style={styles.statCardValue}>{completedCount}/{totalLevels}</Text>
              </LinearGradient>
              
              <LinearGradient colors={['#4ECDC4', '#44A08D']} style={styles.statCard} start={{x: 0, y: 0}} end={{x: 1, y: 0}}>
                <Text style={styles.statCardEmoji}>🎯</Text>
                <Text style={styles.statCardLabel}>Progress</Text>
                <Text style={styles.statCardValue}>{Math.round((completedCount/totalLevels)*100)}%</Text>
              </LinearGradient>
            </View>

            {/* Level Grid/List View */}
            <FlatList
              data={LEVELS}
              initialNumToRender={12}
              maxToRenderPerBatch={8}
              windowSize={5}
              removeClippedSubviews={Platform.OS === 'android'}
              keyExtractor={(item) => item.id.toString()}
              numColumns={viewMode === 'grid' ? 2 : 1}
              contentContainerStyle={styles.levelGrid}
              showsVerticalScrollIndicator={false}
              renderItem={({ item, index }) => {
                const isCompleted = completedLevels.includes(item.id);
                const stars = starsEarned[item.id] || 0;
                const isLocked = item.id > 1 && !completedLevels.includes(item.id - 1);
                const isCurrent = currentLevel?.id === item.id;
                
                // Theme level or balloon level
                const isThemeLevel = item.type === 'theme';
                
                return (
                  <TouchableOpacity
                    style={[
                      styles.levelItem,
                      viewMode === 'grid' ? styles.levelItemGrid : styles.levelItemList,
                      { 
                        backgroundColor: isLocked ? '#2D2D3D' : isThemeLevel ? 'rgba(156, 39, 176, 0.15)' : '#2D1B4E',
                        borderColor: isCompleted 
                          ? item.color 
                          : isLocked 
                          ? '#3D3D4D' 
                          : isThemeLevel
                          ? 'rgba(156, 39, 176, 0.3)'
                          : 'rgba(255,255,255,0.1)',
                        opacity: isLocked ? 0.5 : 1,
                        transform: [{ scale: isCurrent ? 1.02 : 1 }],
                      }
                    ]}
                    onPress={() => {
                      if (!isLocked) {
                        startLevel(item);
                      } else {
                        Alert.alert('🔒 Locked', 'Complete the previous level first!');
                      }
                    }}
                    disabled={isLocked}
                  >
                    {/* Theme Badge for Theme Levels */}
                    {isThemeLevel && (
                      <View style={styles.themeBadge}>
                        <Text style={styles.themeBadgeText}>🎨 Creative</Text>
                      </View>
                    )}

                    {/* Level Number Badge */}
                    <View style={[styles.levelBadge, { backgroundColor: item.color }]}>
                      <Text style={styles.levelBadgeText}>{item.id}</Text>
                    </View>

                    {/* Level Content */}
                    <View style={styles.levelContent}>
                      <Text style={styles.levelEmoji}>{item.emoji}</Text>
                      <Text style={[styles.levelName, { color: isLocked ? '#666' : '#FFFFFF' }]}>
                        {item.name}
                      </Text>
                      <Text style={[styles.levelSubtitle, { color: isLocked ? '#555' : item.color }]}>
                        {item.subtitle}
                      </Text>
                      
                      {!isThemeLevel && (
                        <>
                          <View style={styles.levelInfo}>
                            <View style={styles.levelInfoItem}>
                              <Text style={styles.levelInfoIcon}>🎈</Text>
                              <Text style={styles.levelInfoText}>{item.balloons}</Text>
                            </View>
                            <View style={styles.levelInfoItem}>
                              <Text style={styles.levelInfoIcon}>⏱️</Text>
                              <Text style={styles.levelInfoText}>{item.timeLimit}s</Text>
                            </View>
                          </View>
                        </>
                      )}

                      {isThemeLevel && (
                        <View style={styles.themeActivities}>
                          {item.activities.slice(0, 3).map((activity, idx) => (
                            <View key={idx} style={[styles.themeActivityTag, { backgroundColor: activity.color + '30', borderColor: activity.color + '50' }]}>
                              <Text style={styles.themeActivityEmoji}>{activity.emoji}</Text>
                              <Text style={[styles.themeActivityName, { color: activity.color }]}>{activity.name}</Text>
                            </View>
                          ))}
                          {item.activities.length > 3 && (
                            <View style={styles.themeActivityMore}>
                              <Text style={styles.themeActivityMoreText}>+{item.activities.length - 3} more</Text>
                            </View>
                          )}
                        </View>
                      )}

                      <View style={styles.levelDifficultyBadge}>
                        <Text style={[styles.selectionDifficultyText, { color: isLocked ? '#555' : item.color }]}>
                          {item.difficulty}
                        </Text>
                      </View>
                    </View>

                    {/* Status Badge */}
                    {isCompleted && (
                      <View style={styles.statusBadge}>
                        <Text style={styles.statusBadgeText}>✅</Text>
                      </View>
                    )}
                    {isLocked && (
                      <View style={styles.statusBadge}>
                        <Text style={styles.statusBadgeText}>🔒</Text>
                      </View>
                    )}
                    {!isCompleted && !isLocked && (
                      <View style={styles.statusBadge}>
                        <Text style={styles.statusBadgeText}>▶</Text>
                      </View>
                    )}

                    {/* Stars Display */}
                    {isCompleted && (
                      <View style={styles.starsDisplay}>
                        {[...Array(stars)].map((_, i) => (
                          <Text key={i} style={styles.starIcon}>⭐</Text>
                        ))}
                      </View>
                    )}
                  </TouchableOpacity>
                );
              }}
            />
          </Animated.View>
        </LinearGradient>
        <SoundHelper.PopSoundPlayer />
      </SafeAreaView>
    );
  }

  // ========== GAME SCREEN ==========
  return (
    <SafeAreaView style={styles.gameContainer} edges={['bottom', 'left', 'right']}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={true} />
      <LinearGradient colors={['#ECE4FF', '#F3EEFF', '#EDE6FF']} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} style={styles.gameContainer}>
        <View style={styles.ambientCloudTopRight} pointerEvents="none" />
        <View style={styles.ambientCloudTopLeft} pointerEvents="none" />
        <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
          {/* Game Header */}
          <View style={[styles.gameHeader, { paddingTop: topInset + 6 }]}>
            <TouchableOpacity onPress={() => {
              setShowLevelSelect(true);
              setCurrentLevel(null);
              clearInterval(timerRef.current);
            }} style={styles.backButton}>
              <Icon name="arrow-left" size={24} color="#FFFFFF" />
            </TouchableOpacity>
            <View style={styles.gameInfo}>
              <Text style={styles.levelTitle}>{currentLevel?.name}</Text>
              <Text style={styles.levelDifficultyText}>{currentLevel?.subtitle}</Text>
            </View>
            <View style={styles.gameStats}>
              <View style={styles.timeContainer}>
                <Icon name="clock" size={16} color="#FFD700" />
                <Text style={styles.timeText}>{timeLeft}s</Text>
              </View>
            </View>
          </View>

          {/* Score Display */}
          {currentLevel?.type === 'balloon' && (
            <View style={styles.scoreDisplay}>
              <View style={styles.scoreItem}>
                <Text style={styles.scoreLabel}>⭐ Score</Text>
                <Text style={styles.scoreValue}>{levelScore}</Text>
              </View>
              <View style={styles.scoreItem}>
                <Text style={styles.scoreLabel}>🎈 Popped</Text>
                <Text style={styles.scoreValue}>
                  {balloons.filter(b => b.popped).length}/{balloons.length}
                </Text>
              </View>
            </View>
          )}

          {/* Theme Level Display */}
          {currentLevel?.type === 'theme' && (
            <View style={styles.themeDisplay}>
              <Text style={styles.themeDisplayEmoji}>{currentLevel.emoji}</Text>
              <Text style={styles.themeDisplayTitle}>{currentLevel.name}</Text>
              <Text style={styles.themeDisplaySubtitle}>{currentLevel.subtitle}</Text>
              <Text style={styles.themeDisplayDesc}>{currentLevel.description}</Text>
              
              <View style={styles.themeActivitiesGrid}>
                {currentLevel.activities.map((activity, idx) => (
                  <TouchableOpacity
                    key={idx}
                    style={[styles.themeActivityCard, { width: themeCardWidth }, { backgroundColor: activity.color + '20', borderColor: activity.color + '40' }]}
                    onPress={() => {
                      Alert.alert(
                        `🌟 ${activity.name}`,
                        `You selected: ${activity.name}\n\nThis activity is coming soon! 🚀`,
                        [
                          { text: 'OK', onPress: () => completeLevel(currentLevel) }
                        ]
                      );
                    }}
                  >
                    <Text style={styles.themeActivityCardEmoji}>{activity.emoji}</Text>
                    <Text style={[styles.themeActivityCardName, { color: activity.color }]}>{activity.name}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {/* Game Area */}
          {currentLevel?.type === 'balloon' && (
            <View style={styles.gameArea}>
              {balloons.map((balloon) => (
                !balloon.popped && (
                  <TouchableOpacity
                    key={balloon.id}
                    style={[
                      styles.balloon, 
                      { 
                        backgroundColor: balloon.color,
                        left: balloon.x,
                        top: balloon.y + Math.sin(Date.now() / 1000 + balloon.floatOffset) * 8,
                        width: balloon.size,
                        height: balloon.size * 1.2,
                        borderRadius: balloon.size / 2,
                      }
                    ]}
                    onPress={() => popBalloon(balloon.id)}
                    activeOpacity={0.7}
                  >
                    <View style={[styles.balloonShine, { 
                      width: balloon.size * 0.3, 
                      height: balloon.size * 0.2,
                      top: balloon.size * 0.15,
                      left: balloon.size * 0.2,
                    }]} />
                    <Text style={[styles.balloonEmoji, { fontSize: balloon.size * 0.5 }]}>🎈</Text>
                    <View style={[styles.balloonString, { height: balloon.size * 0.3 }]} />
                  </TouchableOpacity>
                )
              ))}
            </View>
          )}

          {/* Controls */}
          <View style={styles.controls}>
            <TouchableOpacity style={styles.resetButton} onPress={resetLevel}>
              <Icon name="refresh-cw" size={18} color="#FFF" />
              <Text style={styles.resetButtonText}>Reset</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.levelButton} onPress={() => {
              setShowLevelSelect(true);
              setCurrentLevel(null);
              clearInterval(timerRef.current);
            }}>
              <Icon name="grid" size={18} color="#FFF" />
              <Text style={styles.resetButtonText}>Levels</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </LinearGradient>
      <SoundHelper.PopSoundPlayer />
    </SafeAreaView>
  );
}

// ========== STYLES ==========
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  
  // Header
  header: {
    backgroundColor: '#2D1B4E',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  backButton: {
    padding: 8,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  viewToggle: {
    padding: 8,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 12,
  },

  // Stats Cards
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 12,
    gap: 8,
  },
  statCard: {
    flex: 1,
    padding: 12,
    borderRadius: 14,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  statCardEmoji: {
    fontSize: 20,
  },
  statCardLabel: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  statCardValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: 2,
  },

  // Level Grid
  levelGrid: {
    paddingHorizontal: 12,
    paddingBottom: 20,
  },

  // Level Item
  levelItem: {
    borderRadius: 16,
    borderWidth: 2,
    padding: 12,
    margin: 6,
    position: 'relative',
    overflow: 'hidden',
  },
  levelItemGrid: {
    flex: 1,
    minHeight: 160,
    alignItems: 'center',
    justifyContent: 'center',
  },
  levelItemList: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    minHeight: 90,
  },

  // Level Badge
  levelBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  levelBadgeText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FFFFFF',
  },

  // Theme Badge
  themeBadge: {
    position: 'absolute',
    top: 6,
    left: 6,
    backgroundColor: 'rgba(156, 39, 176, 0.3)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(156, 39, 176, 0.3)',
  },
  themeBadgeText: {
    fontSize: 8,
    fontWeight: '700',
    color: '#CE93D8',
  },

  // Level Content
  levelContent: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    marginTop: 8,
  },
  levelEmoji: {
    fontSize: 28,
    marginBottom: 4,
  },
  levelName: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 2,
  },
  levelSubtitle: {
    fontSize: 11,
    fontWeight: '500',
    marginBottom: 4,
  },
  levelInfo: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 4,
  },
  levelInfoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  levelInfoIcon: {
    fontSize: 12,
  },
  levelInfoText: {
    fontSize: 11,
    color: '#AAA',
    fontWeight: '500',
  },
  levelDifficultyBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  selectionDifficultyText: {
    fontSize: 10,
    fontWeight: '600',
  },

  // Theme Activities
  themeActivities: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 4,
    marginBottom: 4,
  },
  themeActivityTag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 1,
    gap: 4,
  },
  themeActivityEmoji: {
    fontSize: 10,
  },
  themeActivityName: {
    fontSize: 9,
    fontWeight: '600',
  },
  themeActivityMore: {
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  themeActivityMoreText: {
    fontSize: 9,
    color: '#888',
  },

  // Status Badge
  statusBadge: {
    position: 'absolute',
    bottom: 6,
    right: 6,
  },
  statusBadgeText: {
    fontSize: 16,
  },

  // Stars Display
  starsDisplay: {
    position: 'absolute',
    bottom: 6,
    left: 6,
    flexDirection: 'row',
  },
  starIcon: {
    fontSize: 10,
    marginRight: 1,
  },

  // Game Screen
  gameContainer: {
    flex: 1,
  },
  gameHeader: {
    backgroundColor: '#2D1B4E',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  gameInfo: {
    flex: 1,
    alignItems: 'center',
  },
  levelTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  levelDifficultyText: {
    fontSize: 11,
    color: '#888',
    marginTop: 2,
  },
  gameStats: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,215,0,0.15)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,215,0,0.1)',
  },
  timeText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFD700',
    marginLeft: 4,
  },

  // Score Display
  scoreDisplay: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#2D1B4E',
    marginHorizontal: 12,
    marginTop: 8,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  scoreItem: {
    alignItems: 'center',
  },
  scoreLabel: {
    fontSize: 11,
    color: '#888',
  },
  scoreValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: 2,
  },

  // Theme Display
  themeDisplay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  themeDisplayEmoji: {
    fontSize: 60,
    marginBottom: 12,
  },
  themeDisplayTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1E1B4B',
    marginBottom: 4,
  },
  themeDisplaySubtitle: {
    fontSize: 16,
    color: '#4C1D95',
    marginBottom: 8,
  },
  themeDisplayDesc: {
    fontSize: 14,
    color: '#475569',
    textAlign: 'center',
    marginBottom: 20,
  },
  themeActivitiesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 20,
  },
  themeActivityCard: {
    width: '30%',
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 2,
    minHeight: 80,
    justifyContent: 'center',
  },
  themeActivityCardEmoji: {
    fontSize: 28,
    marginBottom: 6,
  },
  themeActivityCardName: {
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
  },

  // Game Area
  gameArea: {
    flex: 1,
    position: 'relative',
    marginTop: 8,
  },
  balloon: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
  },
  balloonShine: {
    position: 'absolute',
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 20,
    transform: [{ rotate: '-30deg' }],
  },
  balloonEmoji: {
    color: '#FFF',
    textShadowColor: 'rgba(0,0,0,0.2)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  balloonString: {
    position: 'absolute',
    bottom: -10,
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },

  // Controls
  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    padding: 16,
    gap: 12,
  },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#6C48DF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    shadowColor: '#6C48DF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
    marginRight: 6,
  },
  levelButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    shadowColor: '#FF6B6B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
    marginLeft: 6,
  },
  resetButtonText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 6,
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
