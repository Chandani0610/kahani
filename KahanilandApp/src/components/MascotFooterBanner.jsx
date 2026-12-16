import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

const MONKEY_MASCOT = require('../assets/redesign/hero_class1_monkey.png');

const RAINBOW_COLORS = [
  '#EF4444',
  '#F97316',
  '#EAB308',
  '#22C55E',
  '#3B82F6',
  '#8B5CF6',
  '#EC4899',
];

/**
 * Reusable Monkey Mascot Footer Banner matching the Nursery Animals/Family design.
 * Renders a soft lavender-to-pink pill with the monkey mascot, star, rainbow keyword,
 * subtitle, and right emoji.
 */
export default function MascotFooterBanner({
  prefix = 'Learn ',
  keyword = 'Fun',
  subtitle = 'with Joy!',
  rightEmoji = '🌟',
  compact = false,
  style,
}) {
  const letters = String(keyword || '').split('');

  return (
    <View style={[styles.wrap, style]}>
      <LinearGradient
        colors={['#E0E7FF', '#F3E8FF', '#FCE7F3']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0.5 }}
        style={[styles.banner, compact && styles.bannerCompact]}
      >
        <Image
          source={MONKEY_MASCOT}
          style={[styles.mascot, compact && styles.mascotCompact]}
          resizeMode="contain"
        />
        <Text style={styles.starLeft}>⭐</Text>
        <View style={styles.textCol}>
          <Text
            style={[styles.title, compact && styles.titleCompact]}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.7}
          >
            <Text style={{ color: '#4F46E5' }}>{prefix}</Text>
            {letters.map((ch, idx) => (
              <Text
                key={`${ch}-${idx}`}
                style={{ color: RAINBOW_COLORS[idx % RAINBOW_COLORS.length] }}
              >
                {ch}
              </Text>
            ))}
          </Text>
          {subtitle ? (
            <Text
              style={[styles.subtitle, compact && styles.subtitleCompact]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.75}
            >
              {subtitle}
            </Text>
          ) : null}
        </View>
        <Text style={[styles.iconRight, compact && styles.iconRightCompact]}>
          {rightEmoji}
        </Text>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
    borderRadius: 22,
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 10,
    elevation: 4,
  },
  banner: {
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
  bannerCompact: {
    minHeight: 58,
    paddingVertical: 6,
  },
  mascot: {
    width: 64,
    height: 64,
    marginRight: 4,
  },
  mascotCompact: {
    width: 48,
    height: 48,
  },
  starLeft: {
    fontSize: 18,
    marginRight: 6,
  },
  textCol: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  title: {
    fontSize: 20,
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  titleCompact: {
    fontSize: 17,
  },
  subtitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#6D28D9',
    textAlign: 'center',
    marginTop: -1,
  },
  subtitleCompact: {
    fontSize: 15,
  },
  iconRight: {
    fontSize: 28,
    marginLeft: 8,
  },
  iconRightCompact: {
    fontSize: 22,
  },
});
