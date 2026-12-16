// KahanilandApp/__tests__/AudioAndTtsSystem.test.js
import SoundHelper, {
  isHindiText,
  speak,
  speakAiVoice,
  speakLocal,
  speakLetter,
  speakStory,
  speakAnimal,
  speakFruit,
  speakVeggie,
  speakColor,
  speakShape,
  speakFamily,
  speakNumber,
  speakNumberSound,
  speakLetterSound,
  playAudio,
  stopSpeech,
  isSoundEnabled,
  setSoundEnabled,
  toggleSound,
  getVoiceLanguage,
  setVoiceLanguage,
  GOOGLE_VOICES,
} from '../src/utils/SoundHelper';
import ttsService, {
  GOOGLE_VOICES as SERVICE_GOOGLE_VOICES,
  getAudioFileName,
} from '../src/services/ttsService';
import { NativeModules, Platform } from 'react-native';
import Tts from 'react-native-tts';

const originalPlatformOS = Platform.OS;

describe('Audio & TTS System Audit and Verification', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    Platform.OS = 'android';
    setSoundEnabled(true);
    setVoiceLanguage('en');

    // Default fast offline fallback for backend fetch unless explicitly mocked in test
    global.fetch = jest.fn().mockRejectedValue(new Error('Backend offline for unit test'));

    if (!NativeModules.LearningSpeech) {
      NativeModules.LearningSpeech = {};
    }
    NativeModules.LearningSpeech.speak = jest.fn();
    NativeModules.LearningSpeech.speakWithVoice = jest.fn();
    NativeModules.LearningSpeech.stop = jest.fn();
    NativeModules.LearningSpeech.stopAudio = jest.fn().mockResolvedValue(true);
    NativeModules.LearningSpeech.playAudio = jest.fn().mockResolvedValue(true);
    NativeModules.LearningSpeech.playAudioWithSession = jest.fn().mockResolvedValue(true);
    NativeModules.LearningSpeech.pauseAudio = jest.fn().mockResolvedValue(true);
    NativeModules.LearningSpeech.resumeAudio = jest.fn().mockResolvedValue(true);
    NativeModules.LearningSpeech.isAssetExists = jest.fn().mockResolvedValue(true);
    NativeModules.LearningSpeech.getAudioFilePath = jest.fn().mockResolvedValue(null);
    NativeModules.LearningSpeech.isAudioFileExists = jest.fn().mockResolvedValue(false);
    NativeModules.LearningSpeech.saveAudioFile = jest.fn().mockResolvedValue('/app/private/audio/saved.mp3');
    NativeModules.LearningSpeech.synthesizeToFile = jest.fn().mockResolvedValue(null);
  });

  afterEach(() => {
    stopSpeech();
    Platform.OS = originalPlatformOS;
  });

  describe('1. Google Cloud Voice Selection & Hierarchy', () => {
    test('Hindi preferred voice is hi-IN-Chirp3-HD-Aoede with hi-IN-Neural2-A fallback', () => {
      expect(GOOGLE_VOICES.HINDI.PREFERRED).toBe('hi-IN-Chirp3-HD-Aoede');
      expect(GOOGLE_VOICES.HINDI.FALLBACK).toBe('hi-IN-Neural2-A');
      expect(GOOGLE_VOICES.HINDI.DEFAULT).toBe('hi-IN-Chirp3-HD-Aoede');
      expect(GOOGLE_VOICES.HINDI.LANGUAGE).toBe('hi-IN');

      expect(SERVICE_GOOGLE_VOICES.HINDI.PREFERRED).toBe('hi-IN-Chirp3-HD-Aoede');
      expect(SERVICE_GOOGLE_VOICES.HINDI.FALLBACK).toBe('hi-IN-Neural2-A');
    });

    test('Indian English preferred voice is en-IN-Chirp3-HD-Laomedeia with en-IN-Neural2-A fallback', () => {
      expect(GOOGLE_VOICES.ENGLISH.PREFERRED).toBe('en-IN-Chirp3-HD-Laomedeia');
      expect(GOOGLE_VOICES.ENGLISH.FALLBACK).toBe('en-IN-Neural2-A');
      expect(GOOGLE_VOICES.ENGLISH.DEFAULT).toBe('en-IN-Chirp3-HD-Laomedeia');
      expect(GOOGLE_VOICES.ENGLISH.LANGUAGE).toBe('en-IN');

      expect(SERVICE_GOOGLE_VOICES.ENGLISH.PREFERRED).toBe('en-IN-Chirp3-HD-Laomedeia');
      expect(SERVICE_GOOGLE_VOICES.ENGLISH.FALLBACK).toBe('en-IN-Neural2-A');
    });
  });

  describe('2. Hindi Script Detection', () => {
    test('correctly identifies Devanagari Hindi text', () => {
      expect(isHindiText('नमस्ते')).toBe(true);
      expect(isHindiText('शेर जंगल का राजा है')).toBe(true);
      expect(isHindiText('एक')).toBe(true);
      expect(isHindiText('Hello')).toBe(false);
      expect(isHindiText('Lion')).toBe(false);
      expect(isHindiText('12345')).toBe(false);
    });
  });

  describe('3. Sound State and Language Controls', () => {
    test('sound toggle and enable/disable work properly', () => {
      expect(isSoundEnabled()).toBe(true);
      setSoundEnabled(false);
      expect(isSoundEnabled()).toBe(false);
      const toggled = toggleSound();
      expect(toggled).toBe(true);
      expect(isSoundEnabled()).toBe(true);
    });

    test('voice language getter/setter normalizes language correctly', () => {
      setVoiceLanguage('hi');
      expect(getVoiceLanguage()).toBe('hi');
      setVoiceLanguage('hi-IN');
      expect(getVoiceLanguage()).toBe('hi');
      setVoiceLanguage('en-IN');
      expect(getVoiceLanguage()).toBe('en');
      setVoiceLanguage('en');
      expect(getVoiceLanguage()).toBe('en');
    });
  });

  describe('4. Alphabet Audio Assets & Fallback', () => {
    test('speakLetter speaks "A for Apple" without means Seb', async () => {
      const mockNativeSpeech = NativeModules.LearningSpeech;
      mockNativeSpeech.speakWithVoice = jest.fn();

      await new Promise(r => setTimeout(r, 310));
      const item = { letter: 'A', word: 'Apple', hindiWord: 'सेब', hindiRoman: 'Seb' };
      await speakLetter(item, 'en');

      expect(mockNativeSpeech.speakWithVoice).toHaveBeenCalledWith(
        expect.stringMatching(/A for Apple!/i),
        'en-IN'
      );
    });

    test('speakLetter supports bilingual meaning when includeMeaning option is true', async () => {
      const mockNativeSpeech = NativeModules.LearningSpeech;
      mockNativeSpeech.speakWithVoice = jest.fn();

      await new Promise(r => setTimeout(r, 310));
      const item = { letter: 'B', word: 'Ball', hindiWord: 'गेंद', hindiRoman: 'Gend' };
      await speakLetter(item, 'hi', null, { includeMeaning: true });

      expect(mockNativeSpeech.speakWithVoice).toHaveBeenCalledWith(
        expect.stringMatching(/B for Ball, यानी गेंद/i),
        'hi-IN'
      );
    });

    test('speakLetter supports raw asset playback when useRawAsset option is passed', async () => {
      const mockNativeSpeech = NativeModules.LearningSpeech;
      mockNativeSpeech.isAssetExists = jest.fn().mockResolvedValue(true);
      mockNativeSpeech.playAudioWithSession = jest.fn().mockResolvedValue(true);

      await new Promise(r => setTimeout(r, 310));
      const item = { letter: 'C', word: 'Cat', hindiWord: 'बिल्ली' };
      await speakLetter(item, 'en', null, { useRawAsset: true });

      expect(mockNativeSpeech.isAssetExists).toHaveBeenCalledWith('asset:///audio/letter_c_en.mp3');
      expect(mockNativeSpeech.playAudioWithSession).toHaveBeenCalledWith('asset:///audio/letter_c_en.mp3', expect.any(Number));
    });
  });

  describe('5. Clean Hindi Narration Quality (No English Contamination)', () => {
    test('speakStory routes to Hindi fields without English pollution', async () => {
      const mockNativeSpeech = NativeModules.LearningSpeech;
      mockNativeSpeech.speakWithVoice = jest.fn();

      const story = {
        title: 'The Lion and The Mouse',
        titleHi: 'शेर और चूहा',
        content: 'A lion was sleeping in the forest.',
        storyHi: 'एक बार एक शेर जंगल में सो रहा था।',
        moral: 'Kindness is never wasted.',
        moralHi: 'भलाई का फल हमेशा मीठा होता है।',
      };

      await speakStory(story, 'hi');

      expect(mockNativeSpeech.speakWithVoice).toHaveBeenCalledWith(
        expect.stringContaining('शेर और चूहा'),
        'hi-IN'
      );
      expect(mockNativeSpeech.speakWithVoice).toHaveBeenCalledWith(
        expect.stringContaining('भलाई का फल हमेशा मीठा होता है'),
        'hi-IN'
      );
      // Ensure English title is NOT in the Hindi utterance
      const spokenText = mockNativeSpeech.speakWithVoice.mock.calls[0][0];
      expect(spokenText).not.toContain('The Lion and The Mouse');
      expect(spokenText).not.toContain('Kindness is never wasted');
    });

    test('speakStory gracefully falls back to English if Hindi text is completely absent', async () => {
      const mockNativeSpeech = NativeModules.LearningSpeech;
      mockNativeSpeech.speakWithVoice = jest.fn();

      const englishOnlyStory = {
        title: 'Clever Rabbit',
        content: 'A clever rabbit tricked the ferocious lion.',
        moral: 'Intelligence wins over strength.',
      };

      await speakStory(englishOnlyStory, 'hi');

      expect(mockNativeSpeech.speakWithVoice).toHaveBeenCalledWith(
        expect.stringContaining('Clever Rabbit'),
        'en-IN'
      );
    });

    test('speakAnimal speaks pure Hindi name and sound without English name pollution', async () => {
      const mockNativeSpeech = NativeModules.LearningSpeech;
      mockNativeSpeech.speakWithVoice = jest.fn();

      const lion = { id: 'lion', name: 'Lion', sound: 'दहाड़' };
      await speakAnimal(lion, 'hi');

      const spoken = mockNativeSpeech.speakWithVoice.mock.calls[0][0];
      expect(spoken).toContain('शेर');
      expect(spoken).not.toContain('Lion');
    });

    test('speakFruit speaks pure Hindi name without English name pollution', async () => {
      const mockNativeSpeech = NativeModules.LearningSpeech;
      mockNativeSpeech.speakWithVoice = jest.fn();

      const mango = { id: 'mango', name: 'Mango', tasteHi: 'मीठा और रसीला' };
      await speakFruit(mango, 'hi');

      const spoken = mockNativeSpeech.speakWithVoice.mock.calls[0][0];
      expect(spoken).toContain('आम');
      expect(spoken).not.toContain('Mango');
    });

    test('speakVeggie speaks pure Hindi name without English name pollution', async () => {
      const mockNativeSpeech = NativeModules.LearningSpeech;
      mockNativeSpeech.speakWithVoice = jest.fn();

      const potato = { id: 'potato', name: 'Potato', tasteHi: 'पौष्टिक' };
      await speakVeggie(potato, 'hi');

      const spoken = mockNativeSpeech.speakWithVoice.mock.calls[0][0];
      expect(spoken).toContain('आलू');
      expect(spoken).not.toContain('Potato');
    });

    test('speakColor speaks pure Hindi color name without English pollution', async () => {
      const mockNativeSpeech = NativeModules.LearningSpeech;
      mockNativeSpeech.speakWithVoice = jest.fn();

      const red = { id: 'red', name: 'Red' };
      await speakColor(red, 'hi');

      const spoken = mockNativeSpeech.speakWithVoice.mock.calls[0][0];
      expect(spoken).toContain('लाल');
      expect(spoken).not.toContain('Red');
    });

    test('speakShape speaks pure Hindi shape name without English pollution', async () => {
      const mockNativeSpeech = NativeModules.LearningSpeech;
      mockNativeSpeech.speakWithVoice = jest.fn();

      const circle = { id: 'circle', name: 'Circle' };
      await speakShape(circle, 'hi');

      const spoken = mockNativeSpeech.speakWithVoice.mock.calls[0][0];
      expect(spoken).toContain('गोल');
      expect(spoken).not.toContain('Circle');
    });

    test('speakFamily speaks pure Hindi family member name without English pollution', async () => {
      const mockNativeSpeech = NativeModules.LearningSpeech;
      mockNativeSpeech.speakWithVoice = jest.fn();

      const father = { id: 'father', name: 'Father' };
      await speakFamily(father, 'hi');

      const spoken = mockNativeSpeech.speakWithVoice.mock.calls[0][0];
      expect(spoken).toContain('पिताजी');
      expect(spoken).not.toContain('Father');
    });
  });

  describe('6. Number Speech & Requested Bilingual Clarity', () => {
    test('speakNumber speaks "One means Ek! एक!" as requested by user', async () => {
      const mockNativeSpeech = NativeModules.LearningSpeech;
      mockNativeSpeech.speakWithVoice = jest.fn();

      await new Promise(r => setTimeout(r, 310));
      await speakNumber(1, 'en');

      expect(mockNativeSpeech.speakWithVoice).toHaveBeenCalledWith(
        expect.stringMatching(/One! One means Ek/i),
        'en-IN'
      );
    });

    test('speakNumber aliases speakNumberSound for backward compatibility', () => {
      expect(speakNumberSound).toBe(speakNumber);
      expect(speakLetterSound).toBe(speakLetter);
    });
  });

  describe('7. TTS Service Deduplication & File Caching', () => {
    test('deterministic audio file name matches hash algorithm', () => {
      const name1 = getAudioFileName('Hello world', 'en-IN', 'en-IN-Chirp3-HD-Laomedeia', 1.0);
      const name2 = getAudioFileName('Hello world', 'en-IN', 'en-IN-Chirp3-HD-Laomedeia', 1.0);
      const nameDiff = getAudioFileName('Different text', 'en-IN', 'en-IN-Chirp3-HD-Laomedeia', 1.0);

      expect(name1).toBe(name2);
      expect(name1.startsWith('story_en_')).toBe(true);
      expect(name1.endsWith('.mp3')).toBe(true);
      expect(name1).not.toBe(nameDiff);
    });

    test('deduplicates simultaneous in-flight synthesis requests', async () => {
      let callCount = 0;
      const mockNativeSpeech = NativeModules.LearningSpeech;
      mockNativeSpeech.getAudioFilePath = jest.fn().mockResolvedValue(null);
      mockNativeSpeech.synthesizeToFile = jest.fn().mockImplementation(async () => {
        callCount++;
        return '/app/private/audio/cached.mp3';
      });

      // Dispatch 3 identical requests simultaneously
      const req1 = ttsService.synthesizeSpeech({ text: 'Deduplicate me', language: 'hi-IN' });
      const req2 = ttsService.synthesizeSpeech({ text: 'Deduplicate me', language: 'hi-IN' });
      const req3 = ttsService.synthesizeSpeech({ text: 'Deduplicate me', language: 'hi-IN' });

      const [res1, res2, res3] = await Promise.all([req1, req2, req3]);

      // synthesizeToFile should only have been called ONCE for all 3 simultaneous requests!
      expect(callCount).toBe(1);
      expect(res1.audioPath).toBe('/app/private/audio/cached.mp3');
      expect(res2.audioPath).toBe('/app/private/audio/cached.mp3');
      expect(res3.audioPath).toBe('/app/private/audio/cached.mp3');
    });
  });

  describe('8. Playback Lifecycle & Cancellation', () => {
    test('stopSpeech clears pending timers and increments session ID', () => {
      const mockNativeSpeech = NativeModules.LearningSpeech;
      mockNativeSpeech.stopAudio = jest.fn();
      mockNativeSpeech.stop = jest.fn();

      stopSpeech();

      expect(Tts.stop).toHaveBeenCalled();
      expect(mockNativeSpeech.stopAudio).toHaveBeenCalled();
      expect(mockNativeSpeech.stop).toHaveBeenCalled();
    });

    test('stale synthesis response is discarded if stopSpeech occurred during synthesis', async () => {
      const mockNativeSpeech = NativeModules.LearningSpeech;
      mockNativeSpeech.playAudioWithSession = jest.fn();

      // Mock synthesis taking 50ms
      jest.spyOn(ttsService, 'synthesizeSpeech').mockImplementation(async () => {
        await new Promise(r => setTimeout(r, 50));
        return { success: true, audioPath: '/path/test.mp3', cached: false };
      });

      const playPromise = speakAiVoice('Some story text');
      // User navigates away or taps stop before synthesis finishes
      stopSpeech();
      await playPromise;

      // playAudioWithSession should NOT be called for the canceled/stale session!
      expect(mockNativeSpeech.playAudioWithSession).not.toHaveBeenCalled();
    });
  });

  describe('9. Complete Exports & Backward Compatibility Verification', () => {
    test('all public methods exist on SoundHelper default export', () => {
      const requiredMethods = [
        'speak',
        'speakAiVoice',
        'speakLocal',
        'speakLetter',
        'speakSentence',
        'speakStory',
        'speakAnimal',
        'speakFruit',
        'speakVeggie',
        'speakColor',
        'speakShape',
        'speakBird',
        'speakFamily',
        'speakNumber',
        'speakNumberSound',
        'speakLetterSound',
        'playAudio',
        'pauseAudio',
        'resumeAudio',
        'stop',
        'stopSpeaking',
        'initTts',
        'isSoundEnabled',
        'setSoundEnabled',
        'toggleSound',
        'getVoiceLanguage',
        'setVoiceLanguage',
        'isHindiText',
        'PopSoundPlayer',
        'playPopSound',
        'playBalloonPop',
        'GOOGLE_VOICES',
      ];

      requiredMethods.forEach(method => {
        expect(SoundHelper).toHaveProperty(method);
      });
    });
  });
});
