// src/components/TopicUnlockBar.jsx
import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Vibration,
  ActivityIndicator,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import classProgressService from '../services/classProgressService';
import SoundHelper from '../utils/SoundHelper';
import { AnimatedPressable, AnimatedProgressBar, CelebrationConfetti, FadeSlideIn } from './AnimatedUI';

const TopicUnlockBar = ({
  classKey = 'class1',
  subjectKey = '',
  topicId = '',
  topicName = '',
  nextTopicId = null,
  nextTopicName = '',
  isCompleted = false,
  isLastTopic = false,
  totalTopicsCount = null,
  onComplete,
  accentColor = '#10B981',
  // Educational App Gating Props
  canUnlock = true,
  lockReason = '',
  contentProgress = null, // e.g. { completed: 3, total: 5, label: 'Questions' }
  onBeforeUnlock = null,
}) => {
  const [saving, setSaving] = useState(false);
  const [summary, setSummary] = useState(null);
  const [celebrating, setCelebrating] = useState(false);

  const isContentDone =
    canUnlock !== false &&
    (!contentProgress || (contentProgress.total > 0 && contentProgress.completed >= contentProgress.total));

  const refreshSummary = React.useCallback(async () => {
    try {
      const data = await classProgressService.getSubjectSummary(classKey, subjectKey, totalTopicsCount);
      setSummary(data);
    } catch (_) {}
  }, [classKey, subjectKey, totalTopicsCount]);

  React.useEffect(() => {
    refreshSummary();
  }, [refreshSummary]);

  React.useEffect(() => {
    const unsubscribe = classProgressService.subscribe((payload) => {
      if (!payload) return;
      if (
        payload.classKey === classProgressService.normalizeClassKey?.(classKey) &&
        payload.subjectKey === classProgressService.normalizeSubjectKey?.(subjectKey)
      ) {
        refreshSummary();
      }
    });
    return () => unsubscribe();
  }, [classKey, subjectKey, refreshSummary]);

  const handlePressComplete = async () => {
    if (saving) return;

    // Rule: "jb tak sare content complete n ho tb tk move n ho next pe"
    if (!isContentDone) {
      Vibration.vibrate([0, 50, 80, 50]);
      const remaining = contentProgress
        ? Math.max(0, contentProgress.total - contentProgress.completed)
        : null;
      Alert.alert(
        'Topic Incomplete 📖',
        lockReason ||
          (remaining !== null
            ? `Please complete all ${contentProgress.total} ${contentProgress.label || 'items'} in this topic (${contentProgress.completed}/${contentProgress.total} completed, ${remaining} remaining) before moving to the next topic!`
            : 'Please complete all exercises and reading in this topic before moving to the next topic!'),
        [{ text: 'Continue Learning ✏️' }]
      );
      return;
    }

    if (onBeforeUnlock) {
      const allowed = await onBeforeUnlock();
      if (allowed === false) return;
    }

    try {
      setSaving(true);
      try {
        SoundHelper.stop();
      } catch (_) {}

      const res = await classProgressService.completeTopic(
        classKey,
        subjectKey,
        topicId,
        totalTopicsCount
      );

      Vibration.vibrate([0, 40, 60, 40]);
      setCelebrating(true);
      setTimeout(() => setCelebrating(false), 1300);

      if (onComplete) {
        onComplete(res, nextTopicId);
      }
    } catch (e) {
      console.warn('[TopicUnlockBar] Error completing topic:', e?.message);
    } finally {
      setSaving(false);
    }
  };

  const handleNextPress = () => {
    // Stop any audio when pressing Next
    try {
      SoundHelper.stop();
    } catch (_) {}
    if (onComplete && nextTopicId) {
      onComplete(null, nextTopicId);
    }
  };

  return (
    <FadeSlideIn offsetY={12} duration={250} style={styles.container}>
      <CelebrationConfetti active={celebrating} originY="30%" />
      {summary && summary.totalItems > 0 && (
        <View style={styles.summaryStrip}>
          <Text style={styles.summaryText}>
            📊 Subject Progress: <Text style={styles.summaryDone}>{summary.completedCount} of {summary.totalItems} Done</Text> • <Text style={styles.summaryIncomplete}>{summary.incompleteCount} Incomplete</Text> ({summary.percentage}%)
          </Text>
        </View>
      )}
      {isCompleted ? (
        <View style={styles.completedContainer}>
          <LinearGradient
            colors={['#ECFDF5', '#D1FAE5']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.completedBanner}
          >
            <View style={styles.completedLeft}>
              <View style={styles.checkCircle}>
                <Icon name="check-circle" size={24} color="#059669" />
              </View>
              <View style={styles.completedTextGroup}>
                <Text style={styles.completedTitle}>
                  {isLastTopic ? '🎉 All Topics Completed!' : `✅ ${topicName || 'Topic'} Completed!`}
                </Text>
                <Text style={styles.completedSub}>
                  {isLastTopic
                    ? 'Subject 100% finished! Super star! ⭐'
                    : `Next topic ${nextTopicName ? `(${nextTopicName})` : ''} is unlocked 🔓`}
                </Text>
              </View>
            </View>

            {nextTopicId && (
              <AnimatedPressable
                onPress={handleNextPress}
                activeOpacity={0.85}
                scaleTo={0.93}
                style={[styles.nextButton, { backgroundColor: accentColor || '#10B981' }]}
              >
                <Text style={styles.nextButtonText}>Next</Text>
                <Icon name="arrow-forward" size={16} color="#FFFFFF" />
              </AnimatedPressable>
            )}
          </LinearGradient>
        </View>
      ) : !isContentDone ? (
        // Educational Gated Content State: User must complete all content first!
        <AnimatedPressable
          onPress={handlePressComplete}
          activeOpacity={0.88}
          scaleTo={0.97}
          style={styles.gatedTouchable}
        >
          <View style={styles.gatedCard}>
            <View style={styles.gatedHeaderRow}>
              <View style={styles.gatedLockCircle}>
                <Icon name="lock" size={20} color="#D97706" />
              </View>
              <View style={styles.gatedTextGroup}>
                <Text style={styles.gatedTitle}>
                  {contentProgress
                    ? `${contentProgress.completed} of ${contentProgress.total} ${contentProgress.label || 'Items'} Done`
                    : 'Complete All Content to Unlock Next'}
                </Text>
                <Text style={styles.gatedSubtitle}>
                  {lockReason ||
                    (nextTopicName
                      ? `Finish all activities above to unlock: ${nextTopicName} 🔒`
                      : 'Finish all activities above to complete this topic 🔒')}
                </Text>
              </View>
              <View style={styles.gatedBadge}>
                <Text style={styles.gatedBadgeText}>
                  {contentProgress && contentProgress.total > 0
                    ? `${Math.round((contentProgress.completed / contentProgress.total) * 100)}%`
                    : 'INCOMPLETE'}
                </Text>
              </View>
            </View>

            {contentProgress && contentProgress.total > 0 && (
              <AnimatedProgressBar
                progress={Math.min(100, Math.round((contentProgress.completed / contentProgress.total) * 100))}
                color="#D97706"
                trackStyle={styles.gatedProgressBarTrack}
                fillStyle={styles.gatedProgressBarFill}
              />
            )}
          </View>
        </AnimatedPressable>
      ) : (
        // Unlocked state: Content is done, ready to mark complete and move to next!
        <AnimatedPressable
          onPress={handlePressComplete}
          activeOpacity={0.88}
          scaleTo={0.96}
          disabled={saving}
          style={styles.actionTouchable}
        >
          <LinearGradient
            colors={['#10B981', '#059669']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.actionButton}
          >
            {saving ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <>
                <View style={styles.actionIconWrap}>
                  <Icon name="lock-open" size={22} color="#FFFFFF" />
                </View>
                <View style={styles.actionContent}>
                  <Text style={styles.actionTitle}>
                    {isLastTopic
                      ? 'Mark Topic Done & Finish Subject 🏆'
                      : `I Finished This! Mark Done & Unlock Next 🔓`}
                  </Text>
                  <Text style={styles.actionSubtitle}>
                    {nextTopicName
                      ? `🎯 Saves progress & unlocks: ${nextTopicName}`
                      : '🎯 Saves progress in your study record!'}
                  </Text>
                </View>
                <Icon name="arrow-forward" size={22} color="#FFFFFF" style={styles.arrowIcon} />
              </>
            )}
          </LinearGradient>
        </AnimatedPressable>
      )}
    </FadeSlideIn>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginVertical: 14,
  },
  summaryStrip: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingVertical: 7,
    paddingHorizontal: 12,
    marginBottom: 10,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 5,
  },
  summaryText: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
  },
  summaryDone: {
    color: '#059669',
    fontWeight: '800',
  },
  summaryIncomplete: {
    color: '#E11D48',
    fontWeight: '800',
  },
  actionTouchable: {
    borderRadius: 20,
    elevation: 5,
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
  },
  actionButton: {
    alignItems: 'center',
    borderRadius: 20,
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  actionIconWrap: {
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    borderRadius: 20,
    height: 40,
    justifyContent: 'center',
    marginRight: 12,
    width: 40,
  },
  actionContent: {
    flex: 1,
  },
  actionTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  actionSubtitle: {
    color: 'rgba(255, 255, 255, 0.92)',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  arrowIcon: {
    marginLeft: 8,
  },
  completedContainer: {
    borderRadius: 14,
    overflow: 'hidden',
  },
  completedBanner: {
    alignItems: 'center',
    borderColor: '#A7F3D0',
    borderRadius: 14,
    borderWidth: 1.5,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  completedLeft: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
  },
  checkCircle: {
    marginRight: 10,
  },
  completedTextGroup: {
    flex: 1,
  },
  completedTitle: {
    color: '#065F46',
    fontSize: 14,
    fontWeight: '800',
  },
  completedSub: {
    color: '#047857',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 1,
  },
  nextButton: {
    alignItems: 'center',
    borderRadius: 12,
    flexDirection: 'row',
    marginLeft: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  nextButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
    marginRight: 4,
  },
  gatedTouchable: {
    borderRadius: 16,
    elevation: 3,
    shadowColor: '#D97706',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 5,
  },
  gatedCard: {
    backgroundColor: '#FFFBEB',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#FDE68A',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  gatedHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  gatedLockCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FEF3C7',
    borderWidth: 1.5,
    borderColor: '#FCD34D',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  gatedTextGroup: {
    flex: 1,
  },
  gatedTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: '#92400E',
    letterSpacing: 0.2,
  },
  gatedSubtitle: {
    fontSize: 11,
    fontWeight: '600',
    color: '#B45309',
    marginTop: 2,
  },
  gatedBadge: {
    backgroundColor: '#FDE68A',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    marginLeft: 8,
  },
  gatedBadgeText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#78350F',
  },
  gatedProgressBarTrack: {
    height: 6,
    backgroundColor: '#FDE68A',
    borderRadius: 3,
    marginTop: 10,
    overflow: 'hidden',
  },
  gatedProgressBarFill: {
    height: '100%',
    backgroundColor: '#D97706',
    borderRadius: 3,
  },
});

export default TopicUnlockBar;
