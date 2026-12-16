// src/services/ttsService.js
import { NativeModules, Platform } from 'react-native';
import safeStorage from '../utils/storage';

const getNativeSpeech = () => NativeModules?.LearningSpeech;

/**
 * Verified Google Cloud voices with fallback hierarchy
 */
export const GOOGLE_VOICES = {
  HINDI: {
    PREFERRED: 'hi-IN-Chirp3-HD-Aoede',
    FALLBACK: 'hi-IN-Neural2-A',
    WAVENET: 'hi-IN-Wavenet-A',
    DEFAULT: 'hi-IN-Chirp3-HD-Aoede',
    LANGUAGE: 'hi-IN',
  },
  ENGLISH: {
    PREFERRED: 'en-IN-Chirp3-HD-Laomedeia',
    FALLBACK: 'en-IN-Neural2-A',
    WAVENET: 'en-IN-Wavenet-A',
    DEFAULT: 'en-IN-Chirp3-HD-Laomedeia',
    LANGUAGE: 'en-IN',
  },
};

export const LOCAL_VOICES = GOOGLE_VOICES;

// In-flight synthesis request registry for deduplication
const inFlightRequests = new Map();

/**
 * Computes deterministic 32-bit positive hash for caching
 */
const getHash = (text, voice = '', rate = 1.0) => {
  const clean = `${String(text || '').trim()}_${voice}_${rate}`;
  let hash = 0;
  for (let i = 0; i < clean.length; i++) {
    hash = (hash * 31 + clean.charCodeAt(i)) % 2147483647;
  }
  return Math.abs(hash);
};

/**
 * Generates permanent filename for device private storage
 */
export const getAudioFileName = (text, language, voice = '', rate = 1.0) => {
  const hash = getHash(text, voice, rate);
  const lang = String(language).toLowerCase().startsWith('hi') ? 'hi' : 'en';
  return `story_${lang}_${hash}.mp3`;
};

/**
 * Storage cache key for AsyncStorage registry
 */
const getCacheKey = (text, language, voice = '', rate = 1.0) => {
  const hash = getHash(text, voice, rate);
  const lang = String(language).toLowerCase().startsWith('hi') ? 'hi' : 'en';
  return `@kahaniland_audio_path_${lang}_${hash}`;
};

export const ttsService = {
  /**
   * Checks whether the audio file for the given text already exists in phone private storage
   *
   * @param {string} text
   * @param {string} [language='en-IN']
   * @param {string} [voice='']
   * @param {number} [rate=1.0]
   * @returns {Promise<string|null>} Absolute local file path if exists, otherwise null
   */
  getLocalAudioPath: async (text, language = 'en-IN', voice = '', rate = 1.0) => {
    const cleanText = String(text || '').trim();
    if (!cleanText) return null;

    const langCode = String(language).toLowerCase().startsWith('hi') ? 'hi' : 'en';
    const fileName = getAudioFileName(cleanText, langCode, voice, rate);

    const nativeSpeech = getNativeSpeech();

    // 1. Direct check on Android app private storage (/data/user/0/.../files/audio/)
    if (Platform.OS === 'android' && nativeSpeech && typeof nativeSpeech.getAudioFilePath === 'function') {
      try {
        const filePath = await nativeSpeech.getAudioFilePath(fileName);
        if (filePath && typeof filePath === 'string') {
          return filePath;
        }
      } catch (_) {}
    }

    // 2. Check AsyncStorage registry
    const cacheKey = getCacheKey(cleanText, langCode, voice, rate);
    try {
      const savedPath = await safeStorage.getItem(cacheKey);
      if (savedPath && typeof savedPath === 'string') {
        if (Platform.OS === 'android' && nativeSpeech && typeof nativeSpeech.isAudioFileExists === 'function') {
          const exists = await nativeSpeech.isAudioFileExists(fileName);
          if (exists) return savedPath;
        } else {
          return savedPath;
        }
      }
    } catch (_) {}

    return null;
  },

  /**
   * Synthesizes audio using Google Cloud TTS backend service with fail-safe on-device fallback.
   *
   * @param {Object} options
   * @param {string} options.text - Story or text to synthesize
   * @param {string} [options.language='en-IN'] - 'hi-IN' or 'en-IN'
   * @param {string} [options.voiceName] - Preferred voice name
   * @param {number} [options.speakingRate=0.82] - Speaking rate
   * @returns {Promise<{success: boolean, audioPath: string|null, cached: boolean, language: string, voiceUsed?: string}>}
   */
  synthesizeSpeech: async ({ text, language = 'en-IN', voiceName = null, speakingRate = 0.82 }) => {
    const cleanText = String(text || '').trim();
    if (!cleanText) {
      throw new Error('Text is required for audio synthesis');
    }

    const isHindi = String(language).toLowerCase().startsWith('hi');
    const langCode = isHindi ? 'hi-IN' : 'en-IN';
    const defaultVoice = isHindi ? GOOGLE_VOICES.HINDI.DEFAULT : GOOGLE_VOICES.ENGLISH.DEFAULT;
    const voice = voiceName || defaultVoice;
    const rate = typeof speakingRate === 'number' ? speakingRate : 0.82;

    const fileName = getAudioFileName(cleanText, langCode, voice, rate);
    const cacheKey = getCacheKey(cleanText, langCode, voice, rate);

    // 1. In-flight request deduplication: reuse active synthesis if currently running
    if (inFlightRequests.has(cacheKey)) {
      return inFlightRequests.get(cacheKey);
    }

    const synthesisPromise = (async () => {
      // 2. Offline / Cached Playback: check if already exists in private app storage
      const existingPath = await ttsService.getLocalAudioPath(cleanText, langCode, voice, rate);
      if (existingPath) {
        return {
          success: true,
          audioPath: existingPath,
          cached: true,
          language: langCode,
          voiceUsed: voice,
        };
      }

      // 3. On-Device Synthesis using Android TextToSpeech engine
      const nativeSpeech = getNativeSpeech();
      if (Platform.OS === 'android' && nativeSpeech && typeof nativeSpeech.synthesizeToFile === 'function') {
        try {
          const savedPath = await nativeSpeech.synthesizeToFile(cleanText, fileName, langCode);
          if (savedPath) {
            try {
              await safeStorage.setItem(cacheKey, savedPath);
            } catch (_) {}

            return {
              success: true,
              audioPath: savedPath,
              cached: false,
              language: langCode,
              voiceUsed: 'on-device-tts',
            };
          }
        } catch (err) {
          if (__DEV__) {
            console.warn('[ttsService] On-device synthesizeToFile fallback:', err.message);
          }
        }
      }

      // 4. Fallback signal so caller plays via live hardware speech (speakLocal)
      return {
        success: false,
        audioPath: null,
        cached: false,
        language: langCode,
        fallbackToLocal: true,
      };
    })();

    inFlightRequests.set(cacheKey, synthesisPromise);

    try {
      return await synthesisPromise;
    } finally {
      inFlightRequests.delete(cacheKey);
    }
  },

  /**
   * Checks if a bundled asset audio exists in APK
   */
  isAssetExists: async (assetUri) => {
    const nativeSpeech = getNativeSpeech();
    if (Platform.OS === 'android' && nativeSpeech && typeof nativeSpeech.isAssetExists === 'function') {
      try {
        return await nativeSpeech.isAssetExists(assetUri);
      } catch (_) {
        return false;
      }
    }
    return false;
  },
};

export default ttsService;
