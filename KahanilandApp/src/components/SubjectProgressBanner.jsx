// src/components/SubjectProgressBanner.jsx
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import classProgressService, {
  normalizeClassKey,
  normalizeSubjectKey,
} from '../services/classProgressService';
import { AnimatedProgressBar, FadeSlideIn } from './AnimatedUI';

const DEFAULT_SUBJECT_ICONS = {
  english: '📚',
  maths: '🧮',
  science: '🔬',
  social: '🌍',
  hindi: '🕉️',
  computer: '💻',
  art: '🎨',
  quiz: '🧠',
};

const CLASS_BANNER_THEMES = {
  class1: { accent: '#FF4757', tintBg: '#FFF5F7', border: '#FECDD3', shadow: '#E11D48' },
  class2: { accent: '#0EA5E9', tintBg: '#F0F9FF', border: '#BAE6FD', shadow: '#0284C7' },
  class3: { accent: '#10B981', tintBg: '#ECFDF5', border: '#A7F3D0', shadow: '#059669' },
  class4: { accent: '#6366F1', tintBg: '#EEF2FF', border: '#C7D2FE', shadow: '#4F46E5' },
  class5: { accent: '#7C3AED', tintBg: '#F5F3FF', border: '#DDD6FE', shadow: '#6D28D9' },
};

export default function SubjectProgressBanner({
  classKey = 'class1',
  subjectKey = 'english',
  subjectName = '',
  totalItems = null,
  completedTopics: propCompletedTopics = null,
  isCompleted: propIsCompleted = null,
  accentColor = '#10B981',
  icon = null,
  itemLabel = 'Topics',
  containerStyle = null,
  showStatsRow = true,
}) {
  const cKey = normalizeClassKey(classKey);
  const sKey = normalizeSubjectKey(subjectKey);

  const [storedCompletedTopics, setStoredCompletedTopics] = useState([]);
  const [storedIsCompleted, setStoredIsCompleted] = useState(false);

  // Sync from classProgressService
  const syncProgress = useCallback(async () => {
    try {
      const summary = await classProgressService.getSubjectSummary(cKey, sKey, totalItems);
      setStoredCompletedTopics(summary.completedTopics);
      setStoredIsCompleted(summary.isCompleted);
    } catch (_) {}
  }, [cKey, sKey, totalItems]);

  useEffect(() => {
    syncProgress();
  }, [syncProgress]);

  // Subscribe to real-time progress updates from anywhere (TopicUnlockBar, SubjectHeaderDoneButton, etc.)
  useEffect(() => {
    const unsubscribe = classProgressService.subscribe((payload) => {
      if (!payload) return;
      if (payload.classKey === cKey && payload.subjectKey === sKey) {
        syncProgress();
      } else if (payload.action === 'reset') {
        syncProgress();
      }
    });
    return () => unsubscribe();
  }, [cKey, sKey, syncProgress]);

  // Determine effective completion state
  const effectiveIsCompleted = propIsCompleted !== null ? propIsCompleted : storedIsCompleted;
  const effectiveCompletedTopics = propCompletedTopics !== null ? propCompletedTopics : storedCompletedTopics;

  // Total topics / items count
  const effectiveTotal = totalItems && totalItems > 0
    ? totalItems
    : classProgressService.getTotalTopicsCount(cKey, sKey);

  // Completed & Incomplete counts (100% only shown when ALL content topics are finished)
  const actualTopicsDone = Array.isArray(effectiveCompletedTopics) ? effectiveCompletedTopics.length : 0;
  const isAllMastered = (effectiveTotal > 0 && actualTopicsDone >= effectiveTotal) || (sKey === 'quiz' && effectiveIsCompleted);
  const completedCount = isAllMastered ? effectiveTotal : Math.min(actualTopicsDone, effectiveTotal);

  const incompleteCount = Math.max(0, effectiveTotal - completedCount);
  const percentage = effectiveTotal > 0 ? Math.round((completedCount / effectiveTotal) * 100) : (isAllMastered ? 100 : 0);

  // Icon & Subject display name
  const effectiveIcon = icon || DEFAULT_SUBJECT_ICONS[sKey] || '⭐';
  const displayName = subjectName || (sKey.charAt(0).toUpperCase() + sKey.slice(1));
  const classTheme = CLASS_BANNER_THEMES[cKey] || {
    accent: accentColor || '#6D28D9',
    tintBg: '#F8FAFC',
    border: '#E2E8F0',
    shadow: accentColor || '#6D28D9',
  };
  const resolvedAccent = accentColor && accentColor !== '#10B981' ? accentColor : classTheme.accent;

  return (
    <FadeSlideIn offsetY={10} duration={260} style={[styles.wrapper, containerStyle]}>
      {/* One-Line Compact Stats Strip */}
      {showStatsRow && (
        <View style={[styles.headerStatsRow, { borderColor: classTheme.border, shadowColor: classTheme.shadow }]}>
          <Text
            style={[styles.oneLineStatsText, { color: resolvedAccent }]}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.68}
          >
            {`${effectiveIcon} ${effectiveTotal} ${itemLabel}   |   ⭐ ${completedCount} Completed   |   🎯 ${incompleteCount} Left`}
          </Text>
        </View>
      )}

      {/* Modern Class-Themed Progress Card */}
      <View style={[styles.progressCard, { borderColor: classTheme.border, shadowColor: classTheme.shadow }]}>
        <View style={styles.progressTopRow}>
          <View style={styles.progressLabelWrap}>
            <Text style={styles.progressHeading} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
              {effectiveIcon} {displayName} Progress
            </Text>
            <Text style={styles.progressSubheading} numberOfLines={1}>
              {isAllMastered
                ? `🎉 All ${effectiveTotal} ${itemLabel.toLowerCase()} completed!`
                : `${completedCount} of ${effectiveTotal} completed • ${incompleteCount} remaining`}
            </Text>
          </View>
          <View
            style={[
              styles.percentBadge,
              { backgroundColor: isAllMastered ? '#10B981' : (percentage > 0 ? resolvedAccent : '#FF6B6B') },
            ]}
          >
            <Text style={styles.percentBadgeText}>{percentage}%</Text>
          </View>
        </View>

        {/* Smooth Animated Progress Bar Track */}
        <AnimatedProgressBar
          progress={Math.max(completedCount > 0 ? 5 : 0, percentage)}
          color={isAllMastered ? '#10B981' : resolvedAccent}
          trackStyle={styles.progressBarTrack}
          fillStyle={styles.progressBarFill}
        />
      </View>
    </FadeSlideIn>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginHorizontal: 14,
    marginTop: 10,
    marginBottom: 8,
  },
  // One-Line Stats Strip
  headerStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginBottom: 8,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    elevation: 3,
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
  oneLineStatsText: {
    fontSize: 12,
    fontWeight: '800',
    textAlign: 'center',
  },
  headerStatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  headerStatIcon: {
    fontSize: 13,
  },
  headerStatText: {
    color: '#334155',
    fontSize: 11.5,
    fontWeight: '800',
  },
  headerStatDivider: {
    width: 1,
    height: 14,
    backgroundColor: '#CBD5E1',
  },

  // Progress Card (Modern Rounded Depth Card)
  progressCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    elevation: 4,
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.09,
    shadowRadius: 8,
  },
  progressTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressLabelWrap: {
    flex: 1,
    paddingRight: 8,
  },
  progressHeading: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#1E293B',
  },
  progressSubheading: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
    fontWeight: '600',
  },
  percentBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  percentBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  progressBarTrack: {
    height: 8,
    backgroundColor: '#F1F5F9',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
});
