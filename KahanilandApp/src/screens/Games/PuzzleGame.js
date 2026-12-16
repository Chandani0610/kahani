import React, { useState, useEffect, useRef } from 'react';
import {View,
  Text,
  StyleSheet,
  TouchableOpacity,
  
  StatusBar,
  Animated,
  Alert,
  Vibration,
  ScrollView} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Feather';
import LinearGradient from 'react-native-linear-gradient';
import useScreenInsets from '../../hooks/useScreenInsets';


// ========== LEVEL DATA (1-50) ==========
const generateLevels = () => {
  const levels = [];
  for (let i = 1; i <= 50; i++) {
    let pieces, label;
    
    if (i <= 10) {
      pieces = 4;
      label = 'Easy';
    } else if (i <= 25) {
      pieces = 6;
      label = 'Medium';
    } else if (i <= 40) {
      pieces = 8;
      label = 'Hard';
    } else {
      pieces = 9;
      label = 'Expert';
    }
    
    levels.push({
      id: i,
      pieces: pieces,
      label: label,
      unlocked: i === 1 ? true : false, // Only level 1 unlocked initially
      stars: 0,
      completed: false,
    });
  }
  return levels;
};

// ========== EMOJI SETS ==========
const EMOJI_SETS = [
  ['🧩', '🧩', '🧩', '🧩'],
  ['🌟', '🌟', '🌟', '🌟', '🌟', '🌟'],
  ['🎈', '🎈', '🎈', '🎈', '🎈', '🎈', '🎈', '🎈'],
  ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨'],
  ['🌈', '⭐', '🌙', '☀️', '🌸', '🌺', '🌻', '🌷', '🌹'],
  ['🍎', '🍌', '🍇', '🍊', '🍓', '🍉', '🍑', '🍒', '🫐'],
  ['🚗', '🚕', '🚙', '🚌', '🚎', '🏎️', '🚓', '🚑', '🚒'],
  ['⚽', '🏀', '🏈', '⚾', '🎾', '🏐', '🏉', '🎱', '🏓'],
];

const COLORS = [
  '#FF6B6B', '#4ECDC4', '#FF9F1C', '#6C48DF', 
  '#2ECC71', '#E74C3C', '#F39C12', '#3498DB',
  '#9B59B6', '#1ABC9C', '#E67E22', '#2ECC71',
  '#FF6B6B', '#4ECDC4', '#FF9F1C', '#6C48DF',
];

export default function PuzzleGame({ navigation }) {
  const { top: topInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const [pieces, setPieces] = useState([]);
  const [selected, setSelected] = useState(null);
  const [moves, setMoves] = useState(0);
  const [currentLevel, setCurrentLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [stars, setStars] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [emojiSet, setEmojiSet] = useState(0);
  const [showLevelSelect, setShowLevelSelect] = useState(false);
  const [levels, setLevels] = useState(generateLevels());
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const bounceAnim = useRef(new Animated.Value(0)).current;
  const scrollViewRef = useRef(null);

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
    initializePuzzle();
  }, [currentLevel, emojiSet]);

  const initializePuzzle = () => {
    const levelData = levels.find(l => l.id === currentLevel);
    if (!levelData) return;
    
    const numPieces = levelData.pieces;
    
    // Select emojis for this puzzle
    const emojis = EMOJI_SETS[emojiSet % EMOJI_SETS.length];
    const selectedEmojis = emojis.slice(0, numPieces);
    
    const newPieces = selectedEmojis.map((emoji, index) => ({
      id: index + 1,
      emoji: emoji,
      color: COLORS[index % COLORS.length],
    }));
    
    // Shuffle pieces
    const shuffled = [...newPieces].sort(() => Math.random() - 0.5);
    setPieces(shuffled);
    setMoves(0);
    setSelected(null);
    setIsComplete(false);
  };

  const handlePiecePress = (index) => {
    if (isComplete) return;
    
    Vibration.vibrate(5);
    
    if (selected === null) {
      setSelected(index);
      Animated.spring(scaleAnim, {
        toValue: 1.1,
        friction: 3,
        tension: 40,
        useNativeDriver: true,
      }).start();
    } else if (selected === index) {
      setSelected(null);
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 3,
        tension: 40,
        useNativeDriver: true,
      }).start();
    } else {
      // Swap pieces
      const newPieces = [...pieces];
      [newPieces[selected], newPieces[index]] = [newPieces[index], newPieces[selected]];
      setPieces(newPieces);
      setMoves(moves + 1);
      setSelected(null);
      
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 3,
        tension: 40,
        useNativeDriver: true,
      }).start();
      
      // Check if puzzle is solved
      const levelData = levels.find(l => l.id === currentLevel);
      const numPieces = levelData ? levelData.pieces : 4;
      const originalEmojis = EMOJI_SETS[emojiSet % EMOJI_SETS.length].slice(0, numPieces);
      
      const isSolved = newPieces.every((piece, i) => 
        piece.emoji === originalEmojis[i]
      );
      
      if (isSolved) {
        setIsComplete(true);
        const earnedStars = moves + 1 <= 2 ? 3 : moves + 1 <= 4 ? 2 : 1;
        const earnedScore = moves + 1 <= 2 ? 100 : moves + 1 <= 4 ? 50 : 25;
        
        // Update level completion
        setLevels(prevLevels => {
          const updated = [...prevLevels];
          const levelIndex = updated.findIndex(l => l.id === currentLevel);
          if (levelIndex !== -1) {
            updated[levelIndex].completed = true;
            updated[levelIndex].stars = earnedStars;
            
            // Unlock next level if exists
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
        
        Animated.sequence([
          Animated.timing(bounceAnim, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(bounceAnim, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(bounceAnim, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(bounceAnim, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
          }),
        ]).start();
        
        Vibration.vibrate([10, 50, 10, 50, 10, 50]);
        
        const nextLevelUnlocked = currentLevel < 50;
        
        Alert.alert(
          '🎉 Puzzle Solved!',
          `🌟 You solved it in ${moves + 1} moves!\n⭐ Stars earned: ${'⭐'.repeat(earnedStars)}\n🏆 Score: +${earnedScore}`,
          [
            { 
              text: nextLevelUnlocked ? '🔓 Next Level' : '🏆 Complete', 
              onPress: () => {
                if (nextLevelUnlocked) {
                  setCurrentLevel(currentLevel + 1);
                  if ((currentLevel + 1) % 10 === 0) {
                    setEmojiSet(emojiSet + 1);
                  }
                } else {
                  Alert.alert(
                    '🎊 Congratulations!',
                    'You completed all 50 levels!\n🌟 You are a Puzzle Master!',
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
              onPress: initializePuzzle 
            },
          ]
        );
      }
    }
  };

  const resetGame = () => {
    const newLevels = generateLevels();
    setLevels(newLevels);
    setCurrentLevel(1);
    setScore(0);
    setStars(0);
    setEmojiSet(0);
  };

  const shufflePieces = () => {
    Vibration.vibrate(10);
    const shuffled = [...pieces].sort(() => Math.random() - 0.5);
    setPieces(shuffled);
    setMoves(0);
    setSelected(null);
  };

  const getLevelLabel = () => {
    const levelData = levels.find(l => l.id === currentLevel);
    return levelData ? levelData.label : 'Easy';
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
            <Text style={styles.modalTitle}>🧩 Select Level</Text>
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
                      `Complete Level ${lvl.id - 1} first to unlock this level!`,
                      [{ text: 'OK' }]
                    );
                    return;
                  }
                  Vibration.vibrate(5);
                  setCurrentLevel(lvl.id);
                  if (lvl.id % 10 === 0) {
                    setEmojiSet(Math.floor(lvl.id / 10));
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
                {lvl.completed && (
                  <Text style={styles.levelCompleted}>✅</Text>
                )}
                {!lvl.unlocked && (
                  <Text style={styles.levelLocked}>🔒</Text>
                )}
                <Text style={[
                  styles.levelButtonLabel,
                  { color: !lvl.unlocked ? '#666' : '#C4B5FD' }
                ]}>
                  {lvl.label}
                </Text>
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
        {/* Header with Gradient */}
        <LinearGradient
          colors={['#2D1B4E', '#1A0E2E']}
          style={[styles.headerGradient, { minHeight: headerMinHeight, paddingTop: headerPaddingTop,  paddingBottom: headerPaddingBottom,}]}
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
            <Text style={styles.headerTitle}>🧩 Puzzle Game</Text>
            <View style={styles.levelBadge}>
              <Text style={styles.levelText}>Level {currentLevel}/50 - {getLevelLabel()}</Text>
              <Icon name="chevron-down" size={14} color="#C4B5FD" />
            </View>
          </TouchableOpacity>
          
          <View style={styles.statsContainer}>
            <View style={styles.movesContainer}>
              <Text style={styles.movesText}>🔄 {moves}</Text>
            </View>
          </View>
        </View>

        {/* Score and Stars */}
        <View style={styles.scoreContainer}>
          <View style={styles.scoreItem}>
            <Text style={styles.scoreLabel}>🏆 Score</Text>
            <Text style={styles.scoreValue}>{score}</Text>
          </View>
          <View style={styles.scoreItem}>
            <Text style={styles.scoreLabel}>⭐ Stars</Text>
            <Text style={styles.scoreValue}>{renderStars()}</Text>
          </View>
          <View style={styles.scoreItem}>
            <Text style={styles.scoreLabel}>🧩 Pieces</Text>
            <Text style={styles.scoreValue}>{pieces.length}</Text>
          </View>
        </View>

        {/* Puzzle Grid */}
        <View style={styles.gridContainer}>
          <Animated.View 
            style={[
              styles.grid,
              {
                transform: [
                  { scale: scaleAnim },
                  { translateY: bounceAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, -10]
                  })}
                ]
              }
            ]}
          >
            {pieces.map((piece, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.piece,
                  { 
                    backgroundColor: selected === index ? piece.color + '30' : 'rgba(255,255,255,0.08)',
                    borderColor: selected === index ? piece.color : 'rgba(255,255,255,0.15)',
                  },
                  selected === index && styles.pieceSelected,
                  isComplete && styles.pieceComplete,
                ]}
                onPress={() => handlePiecePress(index)}
                activeOpacity={0.7}
              >
                <Text style={styles.pieceEmoji}>{piece.emoji}</Text>
                {!isComplete && (
                  <View style={[styles.pieceDot, { backgroundColor: piece.color }]} />
                )}
              </TouchableOpacity>
            ))}
          </Animated.View>
        </View>

        {/* Controls */}
        <View style={styles.controls}>
          <TouchableOpacity style={styles.shuffleButton} onPress={shufflePieces}>
            <LinearGradient
              colors={['#6C48DF', '#8E44AD']}
              style={styles.shuffleGradient}
              start={{x: 0, y: 0}}
              end={{x: 1, y: 0}}
            />
            <Icon name="shuffle" size={20} color="#FFF" />
            <Text style={styles.shuffleButtonText}>Shuffle</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.resetButton} 
            onPress={() => {
              Vibration.vibrate(10);
              initializePuzzle();
            }}
          >
            <Icon name="refresh-cw" size={20} color="#C4B5FD" />
            <Text style={styles.resetButtonText}>Reset</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.levelSelectBtn} 
            onPress={() => setShowLevelSelect(true)}
          >
            <Icon name="grid" size={20} color="#C4B5FD" />
            <Text style={styles.resetButtonText}>Levels</Text>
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
                    width: currentLevel === l.id ? 24 : 8,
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
                  if (l.id % 10 === 0) {
                    setEmojiSet(Math.floor(l.id / 10));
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
    zIndex: 1,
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
  movesContainer: {
    backgroundColor: 'rgba(108,72,223,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(108,72,223,0.15)',
  },
  movesText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#C4B5FD',
  },
  scoreContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#2D1B4E',
    marginHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    marginBottom: 8,
  },
  scoreItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  scoreLabel: {
    fontSize: 12,
    color: '#C4B5FD',
    marginRight: 4,
    fontWeight: '600',
  },
  scoreValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  gridContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  grid: {
    width: '85%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  piece: {
    width: '30%',
    aspectRatio: 1,
    margin: '1.5%',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  pieceSelected: {
    borderWidth: 3,
    transform: [{ scale: 1.05 }],
    shadowOpacity: 0.4,
    shadowRadius: 12,
  },
  pieceComplete: {
    borderColor: '#4ECDC4',
    backgroundColor: 'rgba(78,205,196,0.15)',
  },
  pieceEmoji: {
    fontSize: 32,
  },
  pieceDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 4,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    padding: 12,
    gap: 8,
  },
  shuffleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 25,
    overflow: 'hidden',
    shadowColor: '#6C48DF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
    position: 'relative',
  },
  shuffleGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  shuffleButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  levelSelectBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2D1B4E',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  resetButtonText: {
    color: '#C4B5FD',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
  levelIndicators: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  indicatorsScroll: {
    gap: 6,
    paddingHorizontal: 4,
  },
  levelDot: {
    height: 8,
    borderRadius: 4,
    minWidth: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  levelDotText: {
    color: '#FFFFFF',
    fontSize: 6,
    fontWeight: '700',
  },
  levelDotComplete: {
    fontSize: 6,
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
  levelButtonLabel: {
    fontSize: 8,
    color: '#C4B5FD',
    marginTop: 2,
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