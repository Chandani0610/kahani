// __tests__/ClassEducationalProgression.test.js
import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { Alert, TouchableOpacity } from 'react-native';
import SubjectHeaderDoneButton from '../src/components/SubjectHeaderDoneButton';
import TopicUnlockBar from '../src/components/TopicUnlockBar';
import classProgressService from '../src/services/classProgressService';
import sessionService from '../src/services/sessionService';

jest.mock('@react-navigation/native', () => {
  const actual = jest.requireActual('@react-navigation/native');
  const ReactModule = require('react');
  return {
    ...actual,
    useNavigation: () => ({
      navigate: jest.fn(),
      goBack: jest.fn(),
      canGoBack: () => true,
    }),
    useFocusEffect: (cb) => {
      ReactModule.useEffect(() => {
        return cb();
      }, [cb]);
    },
  };
});

jest.mock('react-native-vector-icons/MaterialIcons', () => 'Icon');

describe('Educational App Sequential Progression & Content Gating (Class 1 to 5)', () => {
  const mockUser = { id: 707, name: 'Student 707', token: 'token-707' };

  beforeEach(async () => {
    jest.clearAllMocks();
    jest.spyOn(Alert, 'alert');
    await sessionService.logout();
    classProgressService.clearMemoryCache();
    await classProgressService.resetClassProgress('class1');
    sessionService.setCurrentUser(mockUser);
  });

  describe('SubjectHeaderDoneButton Educational Gating', () => {
    it('prevents marking subject as complete when topics are incomplete', async () => {
      let renderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(
          <SubjectHeaderDoneButton
            classKey="class1"
            subjectKey="english"
            subjectName="Class 1 English"
          />
        );
      });

      const root = renderer.root;
      const button = root.findByType(TouchableOpacity);

      // Attempt to toggle to complete when 0 of 4 topics are done
      await ReactTestRenderer.act(async () => {
        await button.props.onPress();
      });

      // Must display alert preventing early completion
      expect(Alert.alert).toHaveBeenCalledWith(
        'Subject Incomplete 📚',
        expect.stringContaining('Please complete all topics'),
        expect.any(Array)
      );

      // Subject must still be incomplete in classProgressService
      const isDone = await classProgressService.isSubjectCompleted('class1', 'english');
      expect(isDone).toBe(false);

      await ReactTestRenderer.act(async () => {
        renderer.unmount();
      });
    });

    it('allows marking subject as complete once all topics are completed', async () => {
      // Complete all 4 topics of Class 1 English
      await classProgressService.completeTopic('class1', 'english', 'alphabet');
      await classProgressService.completeTopic('class1', 'english', 'words');
      await classProgressService.completeTopic('class1', 'english', 'sentences');
      await classProgressService.completeTopic('class1', 'english', 'grammar');

      // Once all topics are completed, subject is verified completed
      expect(await classProgressService.isSubjectCompleted('class1', 'english')).toBe(true);

      let renderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(
          <SubjectHeaderDoneButton
            classKey="class1"
            subjectKey="english"
            subjectName="Class 1 English"
          />
        );
      });

      const str = JSON.stringify(renderer.toJSON());
      expect(str).toContain('Done');

      await ReactTestRenderer.act(async () => {
        renderer.unmount();
      });
    });
  });

  describe('TopicUnlockBar Content Completion & Next Gating', () => {
    it('renders gated incomplete state when contentProgress is incomplete and blocks advancement', async () => {
      const onCompleteMock = jest.fn();
      let renderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(
          <TopicUnlockBar
            classKey="class1"
            subjectKey="english"
            topicId="words"
            topicName="Words"
            nextTopicId="sentences"
            nextTopicName="Sentences"
            isCompleted={false}
            contentProgress={{ completed: 1, total: 3, label: 'Words Practiced' }}
            canUnlock={false}
            onComplete={onCompleteMock}
          />
        );
      });

      const str = JSON.stringify(renderer.toJSON());
      expect(str).toContain('1 of 3 Words Practiced Done');
      expect(str).toContain('33%');

      // Tapping while incomplete triggers warning alert and does NOT advance
      const root = renderer.root;
      const touchable = root.findByType(TouchableOpacity);
      await ReactTestRenderer.act(async () => {
        await touchable.props.onPress();
      });

      expect(Alert.alert).toHaveBeenCalledWith(
        'Topic Incomplete 📖',
        expect.stringContaining('Please complete all 3 Words Practiced'),
        expect.any(Array)
      );
      expect(onCompleteMock).not.toHaveBeenCalled();

      await ReactTestRenderer.act(async () => {
        renderer.unmount();
      });
    });

    it('unlocks and automatically moves to next topic when all content items are complete', async () => {
      const onCompleteMock = jest.fn();
      let renderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(
          <TopicUnlockBar
            classKey="class1"
            subjectKey="english"
            topicId="words"
            topicName="Words"
            nextTopicId="sentences"
            nextTopicName="Sentences"
            isCompleted={false}
            contentProgress={{ completed: 3, total: 3, label: 'Words Practiced' }}
            canUnlock={true}
            onComplete={onCompleteMock}
          />
        );
      });

      const str = JSON.stringify(renderer.toJSON());
      expect(str).toContain('I Finished This! Mark Done & Unlock Next');

      const root = renderer.root;
      const touchable = root.findByType(TouchableOpacity);
      await ReactTestRenderer.act(async () => {
        await touchable.props.onPress();
      });

      // Must call onComplete with nextTopicId
      expect(onCompleteMock).toHaveBeenCalledWith(expect.anything(), 'sentences');

      // Verified saved in classProgressService
      const topics = await classProgressService.getCompletedTopics('class1', 'english');
      expect(topics).toContain('words');

      await ReactTestRenderer.act(async () => {
        renderer.unmount();
      });
    });
  });

  describe('Sequential Locking Alert (showLockedTopicAlert)', () => {
    it('triggers friendly alert when student taps a locked topic', () => {
      classProgressService.showLockedTopicAlert('Subtraction', 'Addition');
      expect(Alert.alert).toHaveBeenCalledWith(
        '🔒 Topic Locked',
        expect.stringContaining('Pehle "Addition" ke sabhi content complete karein!'),
        expect.any(Array)
      );
    });
  });
});

