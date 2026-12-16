// src/components/SubjectHeaderDoneButton.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { TouchableOpacity, StyleSheet, Vibration, Text, Alert } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useFocusEffect } from '@react-navigation/native';
import classProgressService from '../services/classProgressService';
import SoundHelper from '../utils/SoundHelper';
import { AnimatedPressable } from './AnimatedUI';

export default function SubjectHeaderDoneButton({
  classKey = 'class1',
  subjectKey = 'english',
  subjectName = 'Subject',
  onComplete,
  onBeforeToggle,
}) {
  const [completed, setCompleted] = useState(false);

  const checkStatus = useCallback(async () => {
    try {
      const isDone = await classProgressService.isSubjectCompleted(classKey, subjectKey);
      setCompleted(isDone);
    } catch (_) {}
  }, [classKey, subjectKey]);

  useEffect(() => {
    checkStatus();
  }, [checkStatus]);

  useEffect(() => {
    const unsubscribe = classProgressService.subscribe((payload) => {
      if (!payload) return;
      if (
        payload.classKey === classProgressService.normalizeClassKey?.(classKey) &&
        payload.subjectKey === classProgressService.normalizeSubjectKey?.(subjectKey)
      ) {
        checkStatus();
      }
    });
    return () => unsubscribe();
  }, [checkStatus, classKey, subjectKey]);

  useFocusEffect(
    useCallback(() => {
      checkStatus();
    }, [checkStatus])
  );

  const handleToggle = async () => {
    Vibration.vibrate(15);
    const nextState = !completed;

    if (nextState) {
      // Educational App Rule: Subject CANNOT be marked complete until ALL topics are finished!
      try {
        const summary = await classProgressService.getSubjectSummary(classKey, subjectKey);
        const doneTopicsCount = (summary?.completedTopics || []).length;
        if (summary && summary.totalItems > 0 && doneTopicsCount < summary.totalItems) {
          Vibration.vibrate([0, 50, 80, 50]);
          Alert.alert(
            'Subject Incomplete 📚',
            `Please complete all topics (${doneTopicsCount} of ${summary.totalItems} completed) before marking ${subjectName} as complete!\n\nKeep learning! 🌟`,
            [{ text: 'Continue Learning 🚀' }]
          );
          return;
        }
      } catch (_) {}
    }

    if (onBeforeToggle) {
      const allowed = await onBeforeToggle(nextState);
      if (allowed === false) return;
    }

    setCompleted(nextState);

    await classProgressService.setSubjectCompleted(classKey, subjectKey, nextState, {
      title: `${subjectName} Completed`,
    });

    try {
      SoundHelper.stop();
    } catch (_) {}

    if (onComplete) onComplete(nextState);
  };

  return (
    <AnimatedPressable
      style={[styles.btn, completed ? styles.btnCompleted : styles.btnPending]}
      onPress={handleToggle}
      activeOpacity={0.85}
      scaleTo={0.92}
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      accessibilityLabel={completed ? `${subjectName} Completed` : `Mark ${subjectName} as complete`}
    >
      <Icon
        name={completed ? 'verified' : 'check-circle-outline'}
        size={18}
        color={completed ? '#FFFFFF' : 'rgba(255, 255, 255, 0.95)'}
      />
      <Text style={styles.text} numberOfLines={1}>
        {completed ? 'Done ✓' : 'Mark Done'}
      </Text>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 4,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
  },
  btnPending: {
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.38)',
  },
  btnCompleted: {
    backgroundColor: '#10B981',
    borderWidth: 1,
    borderColor: '#059669',
  },
  text: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 12,
  },
});
