import React from 'react';
import { View, Text, StyleSheet, useWindowDimensions } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useScreenInsets } from '../hooks/useScreenInsets';
import { FadeSlideIn, AnimatedPressable } from './AnimatedUI';

/**
 * Reusable Nursery-style Purple Gradient Header (`#A46EFF` -> `#8243F5` -> `#6D28D9`)
 * matching AnimalsScreen / ShapesScreen, with top action bar, full-width title + level pill,
 * subtitle, and `#F5F3FF` stats strip.
 */
export default function ModernNurseryHeader({
  title,
  subtitle,
  levelLabel = 'LKG',
  onBack,
  rightActions = null,
  stats = [],
}) {
  const { width } = useWindowDimensions();
  const { headerMinHeight, headerPaddingTop, headerPaddingBottom } = useScreenInsets();
  const scale = Math.min(Math.max(width / 375, 0.85), 1.25);
  const horizontalPadding = Math.round(16 * scale);

  return (
    <FadeSlideIn duration={170} offsetY={-6}>
      <LinearGradient
        colors={['#A46EFF', '#8243F5', '#6D28D9']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.header,
          {
            minHeight: headerMinHeight,
            paddingHorizontal: horizontalPadding,
            paddingTop: headerPaddingTop,
            paddingBottom: headerPaddingBottom,
          },
        ]}
      >
        {/* Top navigation & action bar */}
        <View style={styles.headerTopBar}>
          <AnimatedPressable
            onPress={onBack}
            style={[
              styles.backButton,
              {
                width: Math.round(40 * scale),
                height: Math.round(40 * scale),
                borderRadius: Math.round(20 * scale),
              },
            ]}
            activeOpacity={0.8}
            accessibilityLabel="Go back"
          >
            <MaterialIcons name="arrow-back" size={Math.round(22 * scale)} color="#6D28D9" />
          </AnimatedPressable>

          <View style={styles.headerRightActions}>{rightActions}</View>
        </View>

        {/* Title & subtitle */}
        <View style={styles.headerTitleSection}>
          <View style={styles.headerTitleRow}>
            <Text
              style={[styles.title, { fontSize: Math.round(19.5 * scale) }]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.72}
            >
              {title}
            </Text>
            {levelLabel ? (
              <View style={styles.headerLevelPill}>
                <Text style={styles.headerLevelPillText}>{String(levelLabel).toUpperCase()}</Text>
              </View>
            ) : null}
          </View>
          {subtitle ? (
            <Text
              style={[styles.subtitle, { fontSize: Math.round(12.5 * scale) }]}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {subtitle}
            </Text>
          ) : null}
        </View>

        {/* Header Stats Strip */}
        {Array.isArray(stats) && stats.length > 0 ? (
          <View style={styles.headerStatsRow}>
            {stats.map((stat, idx) => (
              <React.Fragment key={`${stat.label || idx}-${idx}`}>
                {idx > 0 ? <View style={styles.headerStatDivider} /> : null}
                <View style={styles.headerStatItem}>
                  {stat.icon ? <Text style={styles.headerStatIcon}>{stat.icon}</Text> : null}
                  <Text
                    style={styles.headerStatText}
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    minimumFontScale={0.75}
                  >
                    {stat.label}
                  </Text>
                </View>
              </React.Fragment>
            ))}
          </View>
        ) : null}
      </LinearGradient>
    </FadeSlideIn>
  );
}

const styles = StyleSheet.create({
  header: {
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    borderBottomWidth: 1.5,
    borderBottomColor: 'rgba(255, 255, 255, 0.25)',
    elevation: 6,
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 10,
    justifyContent: 'space-between',
  },
  headerTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    gap: 8,
  },
  backButton: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#DDD6FE',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 1,
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
  },
  headerTitleSection: {
    marginTop: 8,
    marginBottom: 2,
    width: '100%',
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerLevelPill: {
    backgroundColor: '#FEF08A',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.45)',
    flexShrink: 0,
  },
  headerLevelPillText: {
    color: '#854D0E',
    fontSize: 10.5,
    fontWeight: '900',
  },
  title: {
    color: '#FFFFFF',
    fontWeight: '900',
    letterSpacing: 0.2,
    flexShrink: 1,
  },
  subtitle: {
    color: 'rgba(255, 255, 255, 0.92)',
    marginTop: 2,
    fontWeight: '600',
  },
  headerStatsRow: {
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
  headerStatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flexShrink: 1,
  },
  headerStatIcon: {
    fontSize: 13,
  },
  headerStatText: {
    color: '#5B21B6',
    fontSize: 11,
    fontWeight: '800',
  },
  headerStatDivider: {
    width: 1,
    height: 14,
    backgroundColor: '#DDD6FE',
    marginHorizontal: 4,
  },
});
