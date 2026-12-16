import React, { useEffect, useRef } from 'react';
import {
  Animated,
  FlatList,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Image,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useScreenInsets } from '../../hooks/useScreenInsets';
import { useSubscription } from '../../context/SubscriptionContext';

// ============================================================
// ========== CLASS DATA ==========
// ============================================================

const CLASSES = [
  {
    id: 'nursery',
    classNumericId: 1,
    name: 'Nursery',
    route: 'NurseryHome',
    emoji: '🦁',
    smallEmoji: '🌈',
    color: '#F7C948',
    lightColor: '#FFF7D6',
    description: 'Letters, numbers, colors and shapes',
  },
  {
    id: 'lkg',
    classNumericId: 2,
    name: 'LKG',
    route: 'LkgHome',
    emoji: '🦕',
    smallEmoji: '🎨',
    color: '#4ECDC4',
    lightColor: '#E2FAF7',
    description: 'Phonics, reading, writing and maths',
  },
  {
    id: 'ukg',
    classNumericId: 3,
    name: 'UKG',
    route: 'UkgHome',
    emoji: '🐘',
    smallEmoji: '📚',
    color: '#FF6B6B',
    lightColor: '#FFE8E8',
    description: 'Advanced phonics, reading and maths',
  },
  {
    id: 'class1',
    classNumericId: 4,
    name: 'Class 1',
    route: 'Class1Home',
    emoji: '👧',
    smallEmoji: '📖',
    color: '#6C48DF',
    lightColor: '#F0EBFF',
    description: 'English, maths, science and more',
  },
  {
    id: 'class2',
    classNumericId: 5,
    name: 'Class 2',
    route: 'Class2Home',
    emoji: '🌍',
    smallEmoji: '🔭',
    color: '#3498DB',
    lightColor: '#E5F4FF',
    description: 'Eight complete school subjects',
  },
  {
    id: 'class3',
    classNumericId: 6,
    name: 'Class 3',
    route: 'Class3Home',
    emoji: '🧪',
    smallEmoji: '💡',
    color: '#F39C12',
    lightColor: '#FFF2D9',
    description: 'Learn concepts with activities',
  },
  {
    id: 'class4',
    classNumericId: 7,
    name: 'Class 4',
    route: 'Class4Home',
    emoji: '📚',
    smallEmoji: '⭐',
    color: '#2ECC71',
    lightColor: '#E4FAEC',
    description: 'Practice every core subject',
  },
  {
    id: 'class5',
    classNumericId: 8,
    name: 'Class 5',
    route: 'Class5Home',
    emoji: '🎓',
    smallEmoji: '🏆',
    color: '#E74C3C',
    lightColor: '#FFE8E5',
    description: 'Build strong school foundations',
  },
];

// ============================================================
// ========== DECORATIVE STAR ==========
// ============================================================

const FloatingStar = ({ style, delay = 0 }) => {
  const rotate = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(rotate, {
          toValue: 1,
          duration: 1800,
          useNativeDriver: true,
        }),
        Animated.timing(rotate, {
          toValue: 0,
          duration: 1800,
          useNativeDriver: true,
        }),
      ]),
    ).start();

    return () => {
      rotate.stopAnimation();
    };
  }, [delay, rotate]);

  const rotateValue = rotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['-8deg', '8deg'],
  });

  return (
    <Animated.Text
      style={[
        styles.floatingStar,
        style,
        {
          transform: [{ rotate: rotateValue }],
        },
      ]}
    >
      ✦
    </Animated.Text>
  );
};

// ============================================================
// ========== CLASS CARD (UPDATED) ==========
// ============================================================

const ClassCard = ({ item, index, isSubscribed, onPress, onSubscribe }) => {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(20)).current;

  // Entrance animation only – no press animation anymore
  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 450,
        delay: index * 80,
        useNativeDriver: true,
      }),
      Animated.spring(translateY, {
        toValue: 0,
        delay: index * 80,
        tension: 55,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  }, [index, opacity, translateY]);

  return (
    <Animated.View
      style={[
        styles.cardAnimation,
        {
          opacity,
          transform: [{ translateY }],
        },
      ]}
    >
      {/* Card is now a plain View – not touchable */}
      <View style={styles.classCard}>
        {/* LEFT ILLUSTRATION */}
        <View
          style={[
            styles.illustrationBox,
            {
              backgroundColor: item.lightColor,
            },
          ]}
        >
          <Text style={styles.classEmoji}>{item.emoji}</Text>
          <View
            style={[
              styles.smallBubble,
              {
                backgroundColor: item.color,
              },
            ]}
          >
            <Text style={styles.smallBubbleText}>{item.smallEmoji}</Text>
          </View>
        </View>

        {/* CENTER CONTENT */}
        <View style={styles.classContent}>
          <View style={styles.classTitleRow}>
            <Text
              style={[
                styles.className,
                {
                  color:
                    item.color === '#F7C948' ? '#49376B' : '#2D1B4E',
                },
              ]}
            >
              {item.name}
            </Text>
            <Text style={styles.sparkle}>✨</Text>
          </View>
          <Text style={styles.classDescription}>{item.description}</Text>
          <View style={styles.dotsRow}>
            <View
              style={[
                styles.progressDot,
                {
                  backgroundColor: item.color,
                },
              ]}
            />
            <View
              style={[
                styles.progressDot,
                {
                  backgroundColor: item.color,
                  opacity: 0.45,
                },
              ]}
            />
            <View
              style={[
                styles.progressDot,
                {
                  backgroundColor: item.color,
                  opacity: 0.2,
                },
              ]}
            />
          </View>
        </View>

        {/* START LEARNING / UNLOCK BUTTON */}
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => (isSubscribed ? onPress(item) : onSubscribe(item))}
          style={styles.startButtonWrapper}
        >
          <LinearGradient
            colors={isSubscribed ? [item.color, item.color] : ['#7652C7', '#9C27B0']}
            style={styles.startButton}
          >
            <Text style={styles.startButtonText}>
              {isSubscribed ? 'Start Learning' : 'Unlock Class'}
            </Text>
            <MaterialIcons
              name={isSubscribed ? 'arrow-forward' : 'lock-open'}
              size={20}
              color="#FFFFFF"
            />
          </LinearGradient>
        </TouchableOpacity>

        {/* CARD SHINE (decorative) */}
        <View style={styles.cardShine} />
      </View>
    </Animated.View>
  );
};

// ============================================================
// ========== MAIN SCREEN ==========
// ============================================================

export default function MyClassesScreen({ navigation }) {
  const { top: topInset, bottom: bottomInset, headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const { hasActiveClass } = useSubscription();

  const handleClassPress = item => {
    navigation.navigate(item.route);
  };

  const handleSubscribe = item => {
    navigation.navigate('SelectPlan', {
      classId: item.classNumericId,
      className: item.name,
    });
  };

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
      {/* CUSTOM TOP HEADER */}
      <View style={[styles.headerWrapper, { minHeight: headerMinHeight, paddingTop: headerPaddingTop,  paddingBottom: headerPaddingBottom,}]}>
        <TouchableOpacity
          onPress={() => navigation?.goBack?.()}
          style={styles.backButton}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          accessible={true}
          accessibilityLabel="Go Back"
        >
          <MaterialIcons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={styles.headerImageContainer}>
          <Image
            source={require('../../assets/Games/ant.png')}
            style={styles.headerImage}
            resizeMode="contain"
            resizeMethod="scale"
          />
        </View>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>Choose a Class</Text>
          <Text style={styles.headerSubtitle}>Let's start learning! ✨</Text>
        </View>
        <TouchableOpacity
          style={styles.subsHeaderBtn}
          onPress={() => navigation.navigate('MySubscriptions')}
        >
          <MaterialIcons name="bookmark" size={22} color="#FFFFFF" />
        </TouchableOpacity>
        <FloatingStar style={styles.starOne} delay={200} />
        <FloatingStar style={styles.starTwo} delay={500} />
        <FloatingStar style={styles.starThree} delay={800} />
      </View>

      {/* CLASS LIST */}
      <FlatList
        data={CLASSES}
        keyExtractor={item => item.id}
        initialNumToRender={8}
        maxToRenderPerBatch={6}
        windowSize={5}
        updateCellsBatchingPeriod={40}
        removeClippedSubviews={Platform.OS === 'android'}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: Math.max(bottomInset + 20, 24) },
        ]}
        renderItem={({ item, index }) => (
          <ClassCard
            item={item}
            index={index}
            isSubscribed={hasActiveClass(item.classNumericId)}
            onPress={handleClassPress}
            onSubscribe={handleSubscribe}
          />
        )}
      />
    </View>
  );
}

// ============================================================
// ========== STYLES ==========
// ============================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ECE4FF',
  },

  // ==========================================================
  // CUSTOM TOP HEADER
  // ==========================================================

  headerWrapper: {
    height: 96,
    backgroundColor: '#6C48DF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    position: 'relative',
    overflow: 'hidden',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    elevation: 7,
    shadowColor: '#3D2477',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 7,
  },

  backButton: {
    marginRight: 6,
    padding: 5,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    zIndex: 4,
  },

  subsHeaderBtn: {
    marginLeft: 6,
    padding: 5,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    zIndex: 4,
  },

  headerImageContainer: {
    width: '40%',
    height: 90,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 3,
  },

  headerImage: {
    width: 104,
    height: 90,
  },

  headerTitleContainer: {
    flex: 1,
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingRight: 4,
    zIndex: 3,
  },

  headerTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
    textAlign: 'right',
    letterSpacing: 0.2,
  },

  headerSubtitle: {
    color: '#F0E9FF',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 3,
    textAlign: 'right',
  },

  // ==========================================================
  // DECORATIVE STARS
  // ==========================================================

  floatingStar: {
    position: 'absolute',
    color: '#FFD93D',
    fontSize: 22,
    opacity: 0.8,
    zIndex: 1,
  },

  starOne: {
    left: 105,
    top: 18,
  },

  starTwo: {
    right: 95,
    top: 12,
    fontSize: 16,
  },

  starThree: {
    right: 22,
    bottom: 15,
    fontSize: 19,
  },

  // ==========================================================
  // LIST
  // ==========================================================

  list: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 30,
  },

  // ==========================================================
  // CLASS CARD
  // ==========================================================

  cardAnimation: {
    marginBottom: 14,
  },

  classCard: {
    minHeight: 118,
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 13,
    paddingVertical: 13,
    borderWidth: 1,
    borderColor: '#E9E3F0',
    shadowColor: '#4A356B',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.10,
    shadowRadius: 8,
    elevation: 4,
    overflow: 'hidden',
  },

  cardShine: {
    position: 'absolute',
    top: -45,
    right: -40,
    width: 120,
    height: 90,
    borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.55)',
    transform: [{ rotate: '25deg' }],
  },

  // ==========================================================
  // ILLUSTRATION
  // ==========================================================

  illustrationBox: {
    width: 70,
    height: 70,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    position: 'relative',
  },

  classEmoji: {
    fontSize: 42,
  },

  smallBubble: {
    position: 'absolute',
    right: -5,
    bottom: -5,
    width: 27,
    height: 27,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },

  smallBubbleText: {
    fontSize: 14,
  },

  // ==========================================================
  // CLASS CONTENT
  // ==========================================================

  classContent: {
    flex: 1,
    justifyContent: 'center',
    paddingRight: 8,
  },

  classTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  className: {
    fontSize: 19,
    fontWeight: '800',
    letterSpacing: 0.2,
  },

  sparkle: {
    fontSize: 13,
    marginLeft: 5,
  },

  classDescription: {
    fontSize: 12.5,
    lineHeight: 17,
    color: '#887A9D',
    marginTop: 5,
  },

  dotsRow: {
    flexDirection: 'row',
    marginTop: 8,
  },

  progressDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginRight: 4,
  },

  // ==========================================================
  // START BUTTON
  // ==========================================================

  startButtonWrapper: {
    // Ensures the TouchableOpacity only wraps the button
    marginLeft: 4,
  },

  startButton: {
    minWidth: 125,
    height: 47,
    borderRadius: 25,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.16,
    shadowRadius: 5,
  },

  startButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
    marginRight: 6,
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