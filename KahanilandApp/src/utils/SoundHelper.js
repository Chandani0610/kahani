// src/utils/SoundHelper.js
import React, { useRef, useEffect, memo } from 'react';
import { View, StyleSheet, NativeModules, Platform, AppState, DeviceEventEmitter, Vibration } from 'react-native';
import Tts from 'react-native-tts';
import { WebView } from 'react-native-webview';
import ttsService, { GOOGLE_VOICES } from '../services/ttsService';

export { GOOGLE_VOICES };

const getNativeSpeech = () => NativeModules?.LearningSpeech;

const normalize = text => String(text || '').trim();

// Detect Devanagari Hindi characters
export const isHindiText = text => /[\u0900-\u097F]/.test(String(text || ''));

/**
 * Safe development logging without exposing sensitive story content or credentials
 */
const audioLog = (action, details = {}) => {
  if (__DEV__) {
    try {
      console.log(`[AudioSystem][${action}]`, JSON.stringify(details));
    } catch (_) {}
  }
};

// Soften text with affectionate inflection, polite cadence & strip noisy emojis
const softenText = text => {
  let str = normalize(text);
  if (!str) return '';
  // Strip emojis (flags, faces, symbols, etc.) so TTS doesn't read symbol names
  str = str.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{1F900}-\u{1F9FF}\u{1F600}-\u{1F64F}\u{1F680}-\u{1F6FF}]/gu, '').trim();
  // Clean double spaces
  str = str.replace(/\s+/g, ' ');
  // Soften multiple exclamation marks into a single cheerful exclamation mark
  str = str.replace(/!{2,}/g, '!').replace(/\.{2,}/g, '.');
  if (!/[.?!]$/.test(str)) {
    str += '.';
  }
  return str;
};

let activeCallbackTimer = null;
let activeSessionCallback = null;
let ttsInitialized = false;
let preferredLanguage = null;
let soundMuted = false;
let allInstalledVoices = [];
let currentVoiceLang = null;
let currentVoiceLanguage = 'en'; // 'en' or 'hi'
let currentPlaybackSession = 0;
const audioListeners = new Set();

export const isSoundEnabled = () => !soundMuted;
export const setSoundEnabled = (enabled) => {
  soundMuted = !enabled;
  if (soundMuted) {
    stopSpeech();
  }
};
export const toggleSound = () => {
  setSoundEnabled(soundMuted);
  return !soundMuted;
};

export const getVoiceLanguage = () => currentVoiceLanguage;
export const setVoiceLanguage = (lang) => {
  const normalized = String(lang || '').toLowerCase().startsWith('hi') ? 'hi' : 'en';
  currentVoiceLanguage = normalized;
  return currentVoiceLanguage;
};

// Find sweet, soft, natural female voice from available local TTS voices (for offline fallback)
const findFemaleVoice = (voices, targetLang = 'en') => {
  if (!Array.isArray(voices) || voices.length === 0) return null;

  const installed = voices.filter(v => !v.notInstalled);
  const pool = installed.length > 0 ? installed : voices;
  const isHindi = String(targetLang).toLowerCase().startsWith('hi');

  if (isHindi) {
    // 1. Google India sweet, gentle, polite female Hindi voice
    const hindiFemales = pool.filter(v => {
      const name = (v.name || '').toLowerCase();
      const lang = (v.language || '').toLowerCase();
      if (!lang.startsWith('hi') && !name.includes('hi-in')) return false;
      if (name.includes('male') && !name.includes('female')) return false;
      return true;
    });
    if (hindiFemales.length > 0) {
      hindiFemales.sort((a, b) => {
        const aName = (a.name || '').toLowerCase();
        const bName = (b.name || '').toLowerCase();
        const scoreHindi = n => {
          if (n.includes('female') || n.includes('girl') || n.includes('woman')) return 100;
          if (n.includes('hid') || n.includes('cfc') || n.includes('cce') || n.includes('hie')) return 60;
          return 20;
        };
        return scoreHindi(bName) - scoreHindi(aName);
      });
      return hindiFemales[0];
    }
    const anyHindi = pool.find(v => (v.language || '').toLowerCase().startsWith('hi'));
    if (anyHindi) return anyHindi;
  }

  // English: sweet, gentle, loving, polite female voice (Google India / US neural female)
  const girlCandidates = pool.filter(v => {
    const name = (v.name || '').toLowerCase();
    const id = (v.id || '').toLowerCase();
    const lang = (v.language || '').toLowerCase();
    if (!lang.startsWith('en')) return false;
    if ((name.includes('male') || id.includes('male')) && !name.includes('female') && !id.includes('female')) return false;
    return true;
  });

  if (girlCandidates.length > 0) {
    girlCandidates.sort((a, b) => {
      const aName = (a.name || '').toLowerCase();
      const bName = (b.name || '').toLowerCase();
      const aLang = (a.language || '').toLowerCase();
      const bLang = (b.language || '').toLowerCase();
      const scoreVoice = (name, lang) => {
        let score = 0;
        if (name.includes('female') || name.includes('girl') || name.includes('woman')) score += 100;
        if (lang.includes('in') || name.includes('en-in')) score += 30;
        if (name.includes('cce') || name.includes('end') || name.includes('tpc') || name.includes('sfg')) score += 10;
        return score;
      };
      const scoreDiff = scoreVoice(bName, bLang) - scoreVoice(aName, aLang);
      if (scoreDiff !== 0) return scoreDiff;
      return (b.quality || 0) - (a.quality || 0);
    });
    return girlCandidates[0];
  }

  // Fallback: any non-male voice matching language
  const anyNonMale = pool.find(v => {
    const name = (v.name || '').toLowerCase();
    const lang = (v.language || '').toLowerCase();
    const matchesLang = isHindi ? lang.startsWith('hi') : lang.startsWith('en');
    return matchesLang && !name.includes('male');
  });
  if (anyNonMale) return anyNonMale;

  return pool.find(v => (v.language || '').toLowerCase().startsWith(isHindi ? 'hi' : 'en')) || pool[0];
};

// Initialize local TTS with safe fallback
export const initTts = () => {
  if (ttsInitialized) return;
  ttsInitialized = true;

  try {
    if (Tts && typeof Tts.getInitStatus === 'function') {
      Tts.getInitStatus()
        .then(() => {
          try {
            if (typeof Tts.voices === 'function') {
              Tts.voices()
                .then(voices => {
                  allInstalledVoices = voices || [];
                  const girlVoice = findFemaleVoice(voices, currentVoiceLanguage);
                  if (girlVoice) {
                    if (girlVoice.language) {
                      preferredLanguage = girlVoice.language;
                      currentVoiceLang = currentVoiceLanguage;
                      Tts.setDefaultLanguage(girlVoice.language).catch(() => {});
                    }
                    if (girlVoice.id) {
                      Tts.setDefaultVoice(girlVoice.id).catch(() => {});
                    }
                  }
                  if (!preferredLanguage) {
                    currentVoiceLang = 'en';
                    Tts.setDefaultLanguage('en-IN')
                      .catch(() => Tts.setDefaultLanguage('en-US'))
                      .catch(() => Tts.setDefaultLanguage('en-GB'))
                      .catch(() => Tts.setDefaultLanguage('en'))
                      .catch(() => {});
                  }
                })
                .catch(() => {});
            } else {
              currentVoiceLang = 'en';
              Tts.setDefaultLanguage('en-IN')
                .catch(() => Tts.setDefaultLanguage('en-US'))
                .catch(() => Tts.setDefaultLanguage('en-GB'))
                .catch(() => Tts.setDefaultLanguage('en'))
                .catch(() => {});
            }
          } catch (_) {}

          try {
            Tts.setDefaultRate(0.70, true).catch(() => {});
          } catch (_) {}
          try {
            Tts.setDefaultPitch(1.22).catch(() => {});
          } catch (_) {}
        })
        .catch(() => {});
    }
  } catch (_) {}
};

// Pre-warm TTS immediately at module import
initTts();

// Global listener for native Android playback and speech completion events
try {
  if (DeviceEventEmitter && typeof DeviceEventEmitter.addListener === 'function') {
    DeviceEventEmitter.addListener('onAudioPlaybackComplete', (event) => {
      audioLog('PlaybackComplete', { sessionId: event?.sessionId });
      if (activeSessionCallback && (!event || event.sessionId === currentPlaybackSession || event.sessionId === 0)) {
        const cb = activeSessionCallback;
        activeSessionCallback = null;
        if (activeCallbackTimer) {
          clearTimeout(activeCallbackTimer);
          activeCallbackTimer = null;
        }
        cb();
      }
    });

    DeviceEventEmitter.addListener('onAudioPlaybackError', (event) => {
      audioLog('PlaybackError', { sessionId: event?.sessionId, what: event?.what });
      if (activeSessionCallback && (!event || event.sessionId === currentPlaybackSession || event.sessionId === 0)) {
        const cb = activeSessionCallback;
        activeSessionCallback = null;
        if (activeCallbackTimer) {
          clearTimeout(activeCallbackTimer);
          activeCallbackTimer = null;
        }
        cb();
      }
    });

    DeviceEventEmitter.addListener('onSpeechDone', (event) => {
      audioLog('SpeechDone', { utteranceId: event?.utteranceId });
      if (activeSessionCallback) {
        const cb = activeSessionCallback;
        activeSessionCallback = null;
        if (activeCallbackTimer) {
          clearTimeout(activeCallbackTimer);
          activeCallbackTimer = null;
        }
        cb();
      }
    });

    DeviceEventEmitter.addListener('onSpeechError', (event) => {
      audioLog('SpeechError', { utteranceId: event?.utteranceId, error: event?.error });
      if (activeSessionCallback) {
        const cb = activeSessionCallback;
        activeSessionCallback = null;
        if (activeCallbackTimer) {
          clearTimeout(activeCallbackTimer);
          activeCallbackTimer = null;
        }
        cb();
      }
    });
  }
} catch (_) {}

// React Native TTS finish listener
try {
  if (Tts && typeof Tts.addEventListener === 'function') {
    Tts.addEventListener('tts-finish', () => {
      audioLog('TtsFinish');
      if (activeSessionCallback) {
        const cb = activeSessionCallback;
        activeSessionCallback = null;
        if (activeCallbackTimer) {
          clearTimeout(activeCallbackTimer);
          activeCallbackTimer = null;
        }
        cb();
      }
    });
    Tts.addEventListener('tts-cancel', () => {
      audioLog('TtsCancel');
      if (activeCallbackTimer) {
        clearTimeout(activeCallbackTimer);
        activeCallbackTimer = null;
      }
      activeSessionCallback = null;
    });
  }
} catch (_) {}

// Immediately stop all active speech and audio playback
export const stopSpeech = () => {
  currentPlaybackSession++;
  if (activeCallbackTimer) {
    clearTimeout(activeCallbackTimer);
    activeCallbackTimer = null;
  }
  activeSessionCallback = null;

  try {
    if (Tts && typeof Tts.stop === 'function') {
      Tts.stop().catch(() => {});
    }
  } catch (_) {}
  const nativeSpeech = getNativeSpeech();
  if (nativeSpeech?.stopAudio) {
    try {
      nativeSpeech.stopAudio().catch(() => {});
    } catch (_) {}
  }
  if (nativeSpeech?.stop) {
    try {
      nativeSpeech.stop();
    } catch (_) {}
  }
  // Stop headless webview audio
  audioListeners.forEach(listener => {
    try { listener({ action: 'STOP' }); } catch (_) {}
  });
};

// Global safety listener: stop sound immediately when app is minimized or backgrounded
try {
  if (AppState && typeof AppState.addEventListener === 'function') {
    AppState.addEventListener('change', nextState => {
      if (nextState !== 'active') {
        stopSpeech();
      }
    });
  }
} catch (_) {}

/**
 * Local TTS speaker (used for immediate feedback or safe offline fallback)
 * Correctly passes language and awaits TTS settings without accessibility announcement hacks.
 */
export const speakLocal = async (text, callback, options = {}) => {
  stopSpeech();

  if (soundMuted) {
    if (callback) callback();
    return;
  }

  const message = softenText(text);
  if (!message) {
    if (callback) callback();
    return;
  }

  const thisSession = ++currentPlaybackSession;
  const isHindi =
    options.language === 'hi' ||
    options.language === 'hi-IN' ||
    (options.language !== 'en' && options.language !== 'en-IN' && (currentVoiceLanguage === 'hi' || isHindiText(message)));

  const targetLang = isHindi ? 'hi-IN' : 'en-IN';
  audioLog('SpeakLocal', { sessionId: thisSession, lang: targetLang, textPreview: message.slice(0, 30) });

  let callbackExecuted = false;
  const invokeEndOnce = () => {
    if (callbackExecuted) return;
    callbackExecuted = true;
    if (activeCallbackTimer) {
      clearTimeout(activeCallbackTimer);
      activeCallbackTimer = null;
    }
    if (activeSessionCallback === invokeEndOnce) {
      activeSessionCallback = null;
    }
    if (callback && thisSession === currentPlaybackSession) {
      callback();
    }
  };

  if (callback) {
    activeSessionCallback = invokeEndOnce;
    const wordCount = message.trim().split(/\s+/).length;
    // Allow full stories (several minutes) to be read without premature timeout cutoff
    const estimatedDuration = Math.max(1200, wordCount * 550 + 5000);
    activeCallbackTimer = setTimeout(() => {
      if (thisSession === currentPlaybackSession) {
        invokeEndOnce();
      }
    }, estimatedDuration);
  }

  let spokenInstantly = false;

  // 1. Android Native High-Speed Immediate Speech with target language
  const nativeSpeech = getNativeSpeech();
  if (Platform.OS === 'android' && nativeSpeech) {
    try {
      if (typeof nativeSpeech.speakWithVoice === 'function') {
        nativeSpeech.speakWithVoice(message, targetLang);
        spokenInstantly = true;
      } else if (typeof nativeSpeech.speak === 'function') {
        nativeSpeech.speak(message);
        spokenInstantly = true;
      }
    } catch (e) {
      audioLog('NativeSpeakError', { error: e.message });
      spokenInstantly = false;
    }
  }

  // 2. React Native TTS (Fallback or non-Android) - Await settings before speaking
  if (!spokenInstantly) {
    let ttsAttempted = false;
    try {
      if (Tts && typeof Tts.speak === 'function') {
        try {
          if (isHindi) {
            await Tts.setDefaultLanguage('hi-IN').catch(() => Tts.setDefaultLanguage('hi')).catch(() => {});
          } else {
            await Tts.setDefaultLanguage('en-IN').catch(() => Tts.setDefaultLanguage('en-GB')).catch(() => Tts.setDefaultLanguage('en-US')).catch(() => {});
          }
          if (typeof Tts.voices === 'function') {
            const voices = await Tts.voices().catch(() => []);
            const v = findFemaleVoice(voices, targetLang);
            if (v && v.id) {
              await Tts.setDefaultVoice(v.id).catch(() => {});
            }
          }
          await Tts.setDefaultRate(0.70, true).catch(() => {});
          await Tts.setDefaultPitch(1.22).catch(() => {});
        } catch (_) {}

        if (thisSession === currentPlaybackSession) {
          const speakPromise = Tts.speak(message);
          if (speakPromise && typeof speakPromise.then === 'function') {
            ttsAttempted = true;
            speakPromise.catch(err => {
              audioLog('TtsSpeakError', { error: err?.message });
              invokeEndOnce();
            });
          }
        }
      }
    } catch (err) {
      ttsAttempted = false;
      audioLog('TtsFallbackFailed', { error: err.message });
    }

    if (!ttsAttempted && !spokenInstantly) {
      audioLog('NoLocalTtsAvailable', { lang: targetLang });
      if (callback) {
        invokeEndOnce();
      }
    }
  }
};

/**
 * Play MP3 audio file or URL using native MediaPlayer with Web Audio fallback
 *
 * @param {string} url - Audio URL or local file path
 * @param {Function} [onEnd] - Completion callback
 * @returns {Promise<boolean>}
 */
export const playAudio = async (url, onEnd) => {
  stopSpeech();

  if (soundMuted || !url) {
    if (onEnd) onEnd();
    return false;
  }

  const thisSession = ++currentPlaybackSession;
  audioLog('PlayAudioStart', { sessionId: thisSession, url: typeof url === 'string' ? url.slice(0, 60) : 'unknown' });

  let callbackExecuted = false;
  const invokeEndOnce = () => {
    if (callbackExecuted) return;
    callbackExecuted = true;
    if (activeCallbackTimer) {
      clearTimeout(activeCallbackTimer);
      activeCallbackTimer = null;
    }
    if (activeSessionCallback === invokeEndOnce) {
      activeSessionCallback = null;
    }
    if (onEnd && thisSession === currentPlaybackSession) {
      onEnd();
    }
  };

  if (onEnd) {
    activeSessionCallback = invokeEndOnce;
    // Bounded safety timeout ceiling (35s) prevents hung callbacks if native events are missed
    activeCallbackTimer = setTimeout(() => {
      if (thisSession === currentPlaybackSession) {
        audioLog('PlayAudioTimeout', { sessionId: thisSession });
        invokeEndOnce();
      }
    }, 35000);
  }

  let nativePlayed = false;
  try {
    const nativeSpeech = getNativeSpeech();
    if (Platform && Platform.OS === 'android' && nativeSpeech) {
      if (typeof nativeSpeech.playAudioWithSession === 'function') {
        const res = await nativeSpeech.playAudioWithSession(url, thisSession);
        nativePlayed = res !== false;
      } else if (typeof nativeSpeech.playAudio === 'function') {
        const res = await nativeSpeech.playAudio(url);
        nativePlayed = res !== false;
      }
    }
  } catch (err) {
    audioLog('PlayAudioNativeError', { error: err.message });
    nativePlayed = false;
  }

  // Fallback to WebView HTML5 audio only if native player could not play
  if (!nativePlayed && audioListeners.size > 0) {
    audioListeners.forEach(listener => {
      try { listener({ action: 'PLAY', url }); } catch (_) {}
    });
  }

  return true;
};

/**
 * Play compressed sweet welcome girl audio extracted from the frontend home video
 *
 * @param {Function} [onEnd] - Completion callback
 * @returns {Promise<boolean>}
 */
export const playWelcomeGirlAudio = async (onEnd) => {
  const assetUri = 'asset:///audio/welcome_girl_audio.mp3';
  const nativeSpeech = getNativeSpeech();
  if (Platform.OS === 'android' && nativeSpeech && typeof nativeSpeech.isAssetExists === 'function') {
    try {
      const exists = await nativeSpeech.isAssetExists(assetUri);
      if (exists) {
        return playAudio(assetUri, onEnd);
      }
    } catch (_) {}
  }
  return speakSweetGirl('Welcome to Kahaniland! Kahaniyon ki duniya mein aapka swagat hai!', onEnd);
};

export const playGirlSound = (callback = null) => playWelcomeGirlAudio(callback);
export const playSweetGirlSound = (callback = null) => playWelcomeGirlAudio(callback);

/**
 * Instant high-speed sweet young girl speech with cute cheerful pitch
 */
export const speakSweetGirl = (text, callbackOrOptions = null, maybeCallback = null) => {
  let cb = null;
  let opts = {};
  if (typeof callbackOrOptions === 'function') {
    cb = callbackOrOptions;
  } else if (typeof callbackOrOptions === 'object' && callbackOrOptions !== null) {
    opts = callbackOrOptions;
    cb = maybeCallback;
  }
  return speakLocal(text, cb, { ...opts, pitch: 1.22, rate: 0.70 });
};

/**
 * Pause active audio playback
 */
export const pauseAudio = async () => {
  const nativeSpeech = getNativeSpeech();
  if (nativeSpeech && typeof nativeSpeech.pauseAudio === 'function') {
    try { return await nativeSpeech.pauseAudio(); } catch (_) {}
  }
  audioListeners.forEach(listener => {
    try { listener({ action: 'PAUSE' }); } catch (_) {}
  });
  return false;
};

/**
 * Resume paused audio playback
 */
export const resumeAudio = async () => {
  const nativeSpeech = getNativeSpeech();
  if (nativeSpeech && typeof nativeSpeech.resumeAudio === 'function') {
    try { return await nativeSpeech.resumeAudio(); } catch (_) {}
  }
  audioListeners.forEach(listener => {
    try { listener({ action: 'RESUME' }); } catch (_) {}
  });
  return false;
};

/**
 * Synthesizes and plays sweet female voice via local private storage / Google Cloud TTS / Android TTS
 *
 * Preferred voices:
 * - Hindi: hi-IN-Chirp3-HD-Aoede (fallback hi-IN-Neural2-A)
 * - English: en-IN-Chirp3-HD-Laomedeia (fallback en-IN-Neural2-A)
 */
export const speakAiVoice = async (text, options = {}, callback = null) => {
  const cb = typeof options === 'function' ? options : callback;
  const opts = typeof options === 'object' && options !== null ? options : {};

  stopSpeech();

  if (soundMuted) {
    if (cb) cb();
    return;
  }

  const message = normalize(text);
  if (!message) {
    if (cb) cb();
    return;
  }

  const thisSession = ++currentPlaybackSession;

  // Detect Hindi language: check text script, explicit opt, or screen setting
  const isHindi =
    opts.language === 'hi' ||
    opts.language === 'hi-IN' ||
    (opts.language !== 'en' && opts.language !== 'en-IN' && (currentVoiceLanguage === 'hi' || isHindiText(message)));

  const language = isHindi ? 'hi-IN' : 'en-IN';
  const voiceName =
    opts.voiceName || (isHindi ? GOOGLE_VOICES.HINDI.DEFAULT : GOOGLE_VOICES.ENGLISH.DEFAULT);

  audioLog('SpeakAiVoiceStart', { sessionId: thisSession, lang: language, voice: voiceName, textPreview: message.slice(0, 30) });

  try {
    const res = await ttsService.synthesizeSpeech({
      text: message,
      language,
      voiceName,
      speakingRate: opts.speakingRate != null ? opts.speakingRate : 0.70,
    });

    // Prevent old network responses from playing after user changes screen or selects another item
    if (thisSession !== currentPlaybackSession) {
      audioLog('SynthesisDiscardedStaleSession', { sessionId: thisSession, current: currentPlaybackSession });
      return;
    }

    const targetAudio = res?.audioPath || res?.audioUrl;
    if (targetAudio) {
      audioLog('PlayingSynthesizedAudio', { cached: res.cached, audioPath: targetAudio });
      await playAudio(targetAudio, () => {
        if (thisSession === currentPlaybackSession && cb) {
          cb();
        }
      });
      return;
    }
  } catch (err) {
    if (thisSession !== currentPlaybackSession) {
      return;
    }
    audioLog('AiSynthesisFailed', { error: err.message });
  }

  // Graceful fallback to local device TTS
  if (opts.fallbackToTts !== false) {
    audioLog('FallbackToLocalTts', { lang: language });
    speakLocal(message, cb, { language });
  } else if (cb) {
    cb();
  }
};

/**
 * Universal speak function: instantaneous sweet girl speech with zero network delay
 */
export const speak = (text, callbackOrOptions = null, maybeCallback = null) => {
  let cb = null;
  let opts = {};

  if (typeof callbackOrOptions === 'function') {
    cb = callbackOrOptions;
  } else if (typeof callbackOrOptions === 'object' && callbackOrOptions !== null) {
    opts = callbackOrOptions;
    cb = maybeCallback;
  }

  // If cloud synthesis is explicitly requested, route to speakAiVoice, otherwise speak instantly with sweet girl voice
  if (opts.useCloud) {
    return speakAiVoice(text, opts, cb);
  }
  return speakLocal(text, cb, opts);
};

export const ALPHABET_HINDI_ROMAN = {
  A: 'Seb',
  B: 'Gend',
  C: 'Billi',
  D: 'Kutta',
  E: 'Haathi',
  F: 'Machhli',
  G: 'Angoor',
  H: 'Ghar',
  I: 'Ice Cream',
  J: 'Ras',
  K: 'Patang',
  L: 'Sher',
  M: 'Bandar',
  N: 'Ghosla',
  O: 'Santara',
  P: 'Tota',
  Q: 'Rani',
  R: 'Khargosh',
  S: 'Sooraj',
  T: 'Baagh',
  U: 'Chhaata',
  V: 'Van',
  W: 'Tarbooj',
  X: 'Xylophone',
  Y: 'Yak',
  Z: 'Zebra',
};

let lastLetterSpeakTime = 0;

/**
 * Speak alphabet letter with bilingual clarity: "A for Apple means Seb! सेब!"
 */
/**
 * Speak alphabet letter with sweet child-friendly voice: "H for House!" / "A for Apple!"
 */
export const speakLetter = async (item, lang = currentVoiceLanguage, callback = null, options = {}) => {
  if (!item) return;
  const now = Date.now();
  if (now - lastLetterSpeakTime < 280) return;
  lastLetterSpeakTime = now;

  stopSpeech();

  const letter = String(item.letter || '').trim().toUpperCase();
  const word = String(item.word || letter).trim();
  const isHindi = String(lang).toLowerCase().startsWith('hi');
  const hiWord = item.hindiWord || '';
  const hiRoman = (typeof item === 'object' && item.hindiRoman) ? item.hindiRoman : (ALPHABET_HINDI_ROMAN[letter] || hiWord || '');
  const romanPart = String(hiRoman || hiWord || '').trim();

  // If raw asset playback is explicitly requested via options (except for H [House] & W [Watermelon])
  if (options && options.useRawAsset === true && Platform && Platform.OS === 'android' && letter !== 'H' && letter !== 'W') {
    const letterCode = letter.toLowerCase();
    const assetUri = `asset:///audio/letter_${letterCode}_${isHindi ? 'hi' : 'en'}.mp3`;
    try {
      const nativeSpeech = getNativeSpeech();
      if (nativeSpeech && typeof nativeSpeech.isAssetExists === 'function') {
        const exists = await nativeSpeech.isAssetExists(assetUri);
        if (exists) {
          audioLog('SpeakLetterAsset', { assetUri });
          return playAudio(assetUri, callback);
        }
      }
    } catch (_) {}
  }

  // Pure child-friendly alphabet phrase: "H for House!" / "A for Apple!" (without "means Seb" / "means Ghar")
  const romanMeaning = (romanPart || ALPHABET_HINDI_ROMAN[letter] || hiWord || '').trim();
  const hindiMeaning = (hiWord || romanMeaning).trim();

  let text = '';
  if (isHindi) {
    text = (options && options.includeMeaning) && hindiMeaning
      ? `${letter} for ${word}, यानी ${hindiMeaning}!`
      : (item.hindiPhonics || `${letter} for ${word}!`);
  } else {
    text = (options && options.includeMeaning) && romanMeaning
      ? `${letter} for ${word}, means ${romanMeaning}!`
      : `${letter} for ${word}!`;
  }

  const speechLang = isHindi ? 'hi-IN' : 'en-IN';
  return speakLocal(text, callback, { language: speechLang });
};

/**
 * Directly play pre-recorded letter audio asset from src/main/assets/audio/
 */
export const playLetterAsset = (letter, lang = currentVoiceLanguage, callback = null) => {
  const letterCode = String(letter || '').trim().toLowerCase();
  const isHindi = String(lang).toLowerCase().startsWith('hi');
  const assetUri = `asset:///audio/letter_${letterCode}_${isHindi ? 'hi' : 'en'}.mp3`;
  return playAudio(assetUri, callback);
};

export const speakSentence = (item, lang = currentVoiceLanguage, callback = null) => {
  if (!item) return;
  const isHindi = String(lang).toLowerCase().startsWith('hi');
  const text = isHindi && item.hindiSentence ? item.hindiSentence : item.sentence;
  return speakAiVoice(text, { language: isHindi ? 'hi-IN' : 'en-IN' }, callback);
};

/**
 * Speak complete moral story with sweet child-friendly voice.
 * Routes correctly to Hindi fields (titleHi, storyHi, moralHi) without English contamination.
 * Gracefully falls back to English narration if Hindi content is completely absent.
 */
export const speakStory = (story, lang = currentVoiceLanguage, callback = null) => {
  if (!story) return;
  const isHindi = String(lang).toLowerCase().startsWith('hi');

  let title = '';
  let content = '';
  let moral = '';

  if (isHindi) {
    title = story.titleHi || (isHindiText(story.title) ? story.title : '');
    content = story.storyHi || story.contentHi || (isHindiText(story.content) ? story.content : '');
    moral = story.moralHi
      ? `कहानी की सीख: ${story.moralHi}`
      : (story.moral && isHindiText(story.moral) ? `सीख: ${story.moral}` : '');

    // Fallback if Hindi content is missing
    if (!title && !content) {
      return speakStory(story, 'en-IN', callback);
    }
  } else {
    title = story.titleEn || story.title || '';
    content = story.storyEn || story.content || '';
    moral = story.moralEn ? `Moral of the story: ${story.moralEn}` : (story.moral ? `Moral: ${story.moral}` : '');
  }

  const narration = [title, content, moral].filter(Boolean).join('. ');
  return speakAiVoice(narration, { language: isHindi ? 'hi-IN' : 'en-IN' }, callback);
};

/**
 * Bilingual Animal Pronunciation & Facts (Clean Hindi without English word pollution)
 */
export const speakAnimal = (item, lang = currentVoiceLanguage, callback = null) => {
  if (!item) return;
  const isHindi = String(lang).toLowerCase().startsWith('hi');
  const animalHindiMap = {
    lion: 'शेर', elephant: 'हाथी', tiger: 'बाघ', bear: 'भालू',
    polar_bear: 'ध्रुवीय भालू', zebra: 'ज़ेबरा', giraffe: 'जिराफ़', monkey: 'बंदर',
    rabbit: 'खरगोश', dog: 'कुत्ता', cat: 'बिल्ली', cow: 'गाय', horse: 'घोड़ा',
    sheep: 'भेड़', pig: 'सूअर', duck: 'बत्तख', fox: 'लोमड़ी', wolf: 'भेड़िया',
    deer: 'हिरण', kangaroo: 'कंगारू', panda: 'पांडा', koala: 'कोआला', camel: 'ऊंट',
    hippo: 'दरियाई घोड़ा', rhino: 'गैंडा', cheetah: 'चीता', leopard: 'तेंदुआ',
    gorilla: 'गोरिल्ला', chimpanzee: 'चिंपैंजी', squirrel: 'गिलहरी', hedgehog: 'साही',
    hamster: 'हैम्स्टर', mouse: 'चूहा', donkey: 'गधा', goat: 'बकरी', buffalo: 'भैंस',
    ox: 'बैल', yak: 'याक', otter: 'ऊदबिलाव', beaver: 'ऊदबिलाव', sloth: 'स्लॉथ',
    frog: 'मेंढक', toad: 'मेंढक', crocodile: 'मगरमच्छ', alligator: 'घड़ियाल',
    lizard: 'छिपकली', chameleon: 'गिरगिट', turtle: 'कछुआ', tortoise: 'कछुआ',
    snake: 'सांप', bat: 'चमगादड़', owl: 'उल्लू', penguin: 'पेंगुइन',
  };
  const hindiName = animalHindiMap[item.id] || item.hindiName || item.hindi || item.name;
  if (isHindi) {
    const soundText = item.sound ? `। इसकी आवाज़ है ${item.sound}` : '';
    const quoteText = item.quote ? `। ${item.quote}` : '';
    const text = `${hindiName}${soundText}${quoteText}।`;
    return speak(text, { language: 'hi-IN' }, callback);
  }
  const text = `${item.name} says ${item.sound || ''}! ${item.facts ? item.facts.slice(0, 2).join(', ') : ''}!`;
  return speak(text, { language: 'en-IN' }, callback);
};

/**
 * Bilingual Bird Pronunciation & Facts
 */
export const speakBird = (item, lang = currentVoiceLanguage, callback = null) => {
  if (!item) return;
  const isHindi = String(lang).toLowerCase().startsWith('hi');
  const birdHindiMap = {
    peacock: 'मोर', parrot: 'तोता', pigeon: 'कबूतर', sparrow: 'गौरैया', crow: 'कौआ',
    eagle: 'चील', owl: 'उल्लू', swan: 'हंस', duck: 'बत्तख', flamingo: 'राजहंस',
    kingfisher: 'रामचिरैया', woodpecker: 'कठफोड़वा', ostrich: 'शुतुरमुर्ग',
  };
  const hindiName = birdHindiMap[item.id] || item.hindiName || item.name;
  if (isHindi) {
    const soundText = item.sound ? `। इसकी आवाज़ है ${item.sound}` : '';
    const text = `${hindiName} पक्षी${soundText}।`;
    return speak(text, { language: 'hi-IN' }, callback);
  }
  const text = `${item.name} says ${item.sound || ''}! ${item.facts ? item.facts.slice(0, 2).join(', ') : ''}!`;
  return speak(text, { language: 'en-IN' }, callback);
};

/**
 * Bilingual Fruit Pronunciation
 */
export const speakFruit = (item, lang = currentVoiceLanguage, callback = null) => {
  if (!item) return;
  const isHindi = String(lang).toLowerCase().startsWith('hi');
  const fruitHindiMap = {
    apple: 'सेब', banana: 'केला', mango: 'आम', orange: 'संतरा', grapes: 'अंगूर',
    strawberry: 'स्ट्रॉबेरी', watermelon: 'तरबूज', papaya: 'पपीता', pineapple: 'अनानास',
    guava: 'अमरूद', pomegranate: 'अनार', kiwi: 'कीवी', cherry: 'चेरी', peach: 'आड़ू',
    pear: 'नाशपाती', plum: 'आलूबुखारा', coconut: 'नारियल', lemon: 'नींबू', lychee: 'लीची',
    fig: 'अंजीर', avocado: 'एवोकैडो', apricot: 'खुबानी', blueberry: 'ब्लूबेरी',
    blackberry: 'जामुन', custard_apple: 'शरीफा', dragon_fruit: 'ड्रैगन फ्रूट',
    melon: 'खरबूजा', dates: 'खजूर',
  };
  const hindiName = fruitHindiMap[item.id] || item.hindiName || item.hindi || item.name;
  if (isHindi) {
    const taste = item.tasteHi || (isHindiText(item.taste) ? item.taste : 'मीठा और स्वादिष्ट फल');
    const text = `${hindiName} फल। यह एक ${taste} है।`;
    return speak(text, { language: 'hi-IN' }, callback);
  }
  const text = `${item.name} fruit! ${item.taste || 'Sweet and delicious'}! ${item.facts ? item.facts.slice(0, 2).join(', ') : ''}!`;
  return speak(text, { language: 'en-IN' }, callback);
};

/**
 * Bilingual Vegetable Pronunciation
 */
export const speakVeggie = (item, lang = currentVoiceLanguage, callback = null) => {
  if (!item) return;
  const isHindi = String(lang).toLowerCase().startsWith('hi');
  const veggieHindiMap = {
    carrot: 'गाजर', potato: 'आलू', tomato: 'टमाटर', onion: 'प्याज', peas: 'मटर',
    broccoli: 'ब्रोकली', spinach: 'पालक', cabbage: 'पत्तागोभी', cauliflower: 'फूलगोभी',
    capsicum: 'शिमला मिर्च', cucumber: 'खीरा', brinjal: 'बैंगन', radish: 'मूली',
    beetroot: 'चुकंदर', corn: 'मक्का', garlic: 'लहसुन', ginger: 'अदरक', pumpkin: 'कद्दू',
    okra: 'भिंडी', ladyfinger: 'भिंडी', mushroom: 'मशरूम', chilli: 'हरी मिर्च',
    bottle_gourd: 'लौकी', bitter_gourd: 'करेला',
  };
  const hindiName = veggieHindiMap[item.id] || item.hindiName || item.hindi || item.name;
  if (isHindi) {
    const taste = item.tasteHi || (isHindiText(item.taste) ? item.taste : 'ताज़ी और पौष्टिक');
    const text = `${hindiName} सब्जी। यह बहुत ${taste} होती है।`;
    return speak(text, { language: 'hi-IN' }, callback);
  }
  const text = `${item.name} vegetable! ${item.taste || 'Healthy and fresh'}! ${item.facts ? item.facts.slice(0, 2).join(', ') : ''}!`;
  return speak(text, { language: 'en-IN' }, callback);
};

/**
 * Bilingual Color Pronunciation
 */
export const speakColor = (item, lang = currentVoiceLanguage, callback = null) => {
  if (!item) return;
  const isHindi = String(lang).toLowerCase().startsWith('hi');
  const colorHindiMap = {
    red: 'लाल', blue: 'नीला', green: 'हरा', yellow: 'पीला', orange: 'नारंगी',
    pink: 'गुलाबी', purple: 'बैंगनी', brown: 'भूरा', black: 'काला', white: 'सफेद',
    gold: 'सुनहरा', silver: 'चांदी जैसा', cyan: 'फिरोज़ी', violet: 'जामुनी',
  };
  const hindiName = colorHindiMap[item.id] || colorHindiMap[item.name?.toLowerCase()] || item.hindiName || item.name;
  if (isHindi) {
    const objectsText = item.objectsHi ? `जैसे ${item.objectsHi.slice(0, 2).join(', ')}` : '';
    const text = `${hindiName} रंग${objectsText ? '। ' + objectsText : ''}।`;
    return speak(text, { language: 'hi-IN' }, callback);
  }
  const text = `${item.name} color! ${item.objects ? item.objects.slice(0, 2).join(', ') : ''}!`;
  return speak(text, { language: 'en-IN' }, callback);
};

/**
 * Bilingual Shape Pronunciation
 */
export const speakShape = (item, lang = currentVoiceLanguage, callback = null) => {
  if (!item) return;
  const isHindi = String(lang).toLowerCase().startsWith('hi');
  const shapeHindiMap = {
    circle: 'गोल', square: 'चौकोर', triangle: 'त्रिकोण', rectangle: 'आयत',
    star: 'तारा', heart: 'दिल', diamond: 'हीरा', oval: 'अंडाकार',
  };
  const hindiName = shapeHindiMap[item.id] || shapeHindiMap[item.name?.toLowerCase()] || item.name;
  if (isHindi) {
    const propText = item.propertiesHi || (isHindiText(item.properties) ? item.properties : '');
    const text = `${hindiName} आकार${propText ? '। ' + propText : ''}।`;
    return speak(text, { language: 'hi-IN' }, callback);
  }
  const text = `${item.name} shape! ${item.properties || ''}! Like a ${item.examples ? item.examples.slice(0, 2).join(' and ') : ''}!`;
  return speak(text, { language: 'en-IN' }, callback);
};

/**
 * Bilingual Family Member Pronunciation
 */
export const speakFamily = (item, lang = currentVoiceLanguage, callback = null) => {
  if (!item) return;
  const isHindi = String(lang).toLowerCase().startsWith('hi');
  const familyHindiMap = {
    father: 'पिताजी', mother: 'माताजी', grandfather: 'दादाजी', grandmother: 'दादीजी',
    brother: 'भाई', sister: 'बहन', baby: 'छोटा बच्चा', uncle: 'चाचाजी', aunt: 'चाचीजी',
  };
  const hindiName = familyHindiMap[item.id] || item.hindiName || item.name;
  if (isHindi) {
    const roleText = item.roleHi || (isHindiText(item.role) ? item.role : '');
    const text = `${hindiName}${roleText ? '। ' + roleText : ''}।`;
    return speak(text, { language: 'hi-IN' }, callback);
  }
  const text = `${item.name}! ${item.role || ''}! ${item.description || ''}!`;
  return speak(text, { language: 'en-IN' }, callback);
};

/**
 * Bilingual Number Pronunciation
 */
const NUMBER_EN_WORDS = {
  1: 'One', 2: 'Two', 3: 'Three', 4: 'Four', 5: 'Five', 6: 'Six', 7: 'Seven', 8: 'Eight', 9: 'Nine', 10: 'Ten',
  11: 'Eleven', 12: 'Twelve', 13: 'Thirteen', 14: 'Fourteen', 15: 'Fifteen', 16: 'Sixteen', 17: 'Seventeen', 18: 'Eighteen', 19: 'Nineteen', 20: 'Twenty',
  21: 'Twenty One', 22: 'Twenty Two', 23: 'Twenty Three', 24: 'Twenty Four', 25: 'Twenty Five', 26: 'Twenty Six', 27: 'Twenty Seven', 28: 'Twenty Eight', 29: 'Twenty Nine', 30: 'Thirty',
  31: 'Thirty One', 32: 'Thirty Two', 33: 'Thirty Three', 34: 'Thirty Four', 35: 'Thirty Five', 36: 'Thirty Six', 37: 'Thirty Seven', 38: 'Thirty Eight', 39: 'Thirty Nine', 40: 'Forty',
  41: 'Forty One', 42: 'Forty Two', 43: 'Forty Three', 44: 'Forty Four', 45: 'Forty Five', 46: 'Forty Six', 47: 'Forty Seven', 48: 'Forty Eight', 49: 'Forty Nine', 50: 'Fifty',
  51: 'Fifty One', 52: 'Fifty Two', 53: 'Fifty Three', 54: 'Fifty Four', 55: 'Fifty Five', 56: 'Fifty Six', 57: 'Fifty Seven', 58: 'Fifty Eight', 59: 'Fifty Nine', 60: 'Sixty',
  61: 'Sixty One', 62: 'Sixty Two', 63: 'Sixty Three', 64: 'Sixty Four', 65: 'Sixty Five', 66: 'Sixty Six', 67: 'Sixty Seven', 68: 'Sixty Eight', 69: 'Sixty Nine', 70: 'Seventy',
  71: 'Seventy One', 72: 'Seventy Two', 73: 'Seventy Three', 74: 'Seventy Four', 75: 'Seventy Five', 76: 'Seventy Six', 77: 'Seventy Seven', 78: 'Seventy Eight', 79: 'Seventy Nine', 80: 'Eighty',
  81: 'Eighty One', 82: 'Eighty Two', 83: 'Eighty Three', 84: 'Eighty Four', 85: 'Eighty Five', 86: 'Eighty Six', 87: 'Eighty Seven', 88: 'Eighty Eight', 89: 'Eighty Nine', 90: 'Ninety',
  91: 'Ninety One', 92: 'Ninety Two', 93: 'Ninety Three', 94: 'Ninety Four', 95: 'Ninety Five', 96: 'Ninety Six', 97: 'Ninety Seven', 98: 'Ninety Eight', 99: 'Ninety Nine', 100: 'One Hundred',
};

const NUMBER_HI_WORDS = {
  1: 'एक', 2: 'दो', 3: 'तीन', 4: 'चार', 5: 'पाँच', 6: 'छह', 7: 'सात', 8: 'आठ', 9: 'नौ', 10: 'दस',
  11: 'ग्यारह', 12: 'बारह', 13: 'तेरह', 14: 'चौदह', 15: 'पंद्रह', 16: 'सोलह', 17: 'सत्रह', 18: 'अठारह', 19: 'उन्नीस', 20: 'बीस',
  21: 'इक्कीस', 22: 'बाईस', 23: 'तेईस', 24: 'चौबीस', 25: 'पच्चीस', 26: 'छब्बीस', 27: 'सत्ताईस', 28: 'अट्ठाईस', 29: 'उनतीस', 30: 'तीस',
  31: 'इकत्तीस', 32: 'बत्तीस', 33: 'तैंतीस', 34: 'चौंतीस', 35: 'पैंतीस', 36: 'छत्तीस', 37: 'सैंतीस', 38: 'अड़तीस', 39: 'उनतालीस', 40: 'चालीस',
  41: 'इकतालीस', 42: 'बयालीस', 43: 'तैंतालीस', 44: 'चवालीस', 45: 'पैंतालीस', 46: 'छियालीस', 47: 'सैंतालीस', 48: 'अड़तालीस', 49: 'उनचास', 50: 'पचास',
  51: 'इक्यावन', 52: 'बावन', 53: 'तिरेपन', 54: 'चौवन', 55: 'पचपन', 56: 'छप्पन', 57: 'सत्तावन', 58: 'अट्ठावन', 59: 'उनसठ', 60: 'साठ',
  61: 'इकसठ', 62: 'बासठ', 63: 'तिरेसठ', 64: 'चौंसठ', 65: 'पैंसठ', 66: 'छियासठ', 67: 'सरसठ', 68: 'अड़सठ', 69: 'उनहत्तर', 70: 'सत्तर',
  71: 'इकहत्तर', 72: 'बहत्तर', 73: 'तिहत्तर', 74: 'चौहत्तर', 75: 'पचहत्तर', 76: 'छिहत्तर', 77: 'सतहत्तर', 78: 'अठहत्तर', 79: 'उनासी', 80: 'अस्सी',
  81: 'इक्यासी', 82: 'बयासी', 83: 'तिरासी', 84: 'चौरासी', 85: 'पचासी', 86: 'छियासी', 87: 'सत्तासी', 88: 'अट्ठासी', 89: 'नवासी', 90: 'नब्बे',
  91: 'इक्यानवे', 92: 'बानवे', 93: 'तिरानवे', 94: 'चौरानवे', 95: 'पंचानवे', 96: 'छियानवे', 97: 'सत्तानवे', 98: 'अट्ठानवे', 99: 'निन्यानवे', 100: 'एक सौ',
};

const NUMBER_HI_ROMAN_WORDS = {
  1: 'Ek', 2: 'Do', 3: 'Teen', 4: 'Chaar', 5: 'Paanch', 6: 'Chhah', 7: 'Saat', 8: 'Aath', 9: 'Nau', 10: 'Das',
  11: 'Gyaarah', 12: 'Baarah', 13: 'Terah', 14: 'Chaudah', 15: 'Pandrah', 16: 'Solah', 17: 'Satrah', 18: 'Athaarah', 19: 'Unnees', 20: 'Bees',
  21: 'Ikkees', 22: 'Baaees', 23: 'Te-ees', 24: 'Chaubees', 25: 'Pachchees', 26: 'Chhabbees', 27: 'Sattaaees', 28: 'Atthaaees', 29: 'Untees', 30: 'Tees',
  31: 'Ikattees', 32: 'Battees', 33: 'Taintees', 34: 'Chauntees', 35: 'Paintees', 36: 'Chhattees', 37: 'Saintees', 38: 'Adtees', 39: 'Untaalees', 40: 'Chaalees',
  41: 'Iktaalees', 42: 'Bayaalees', 43: 'Taitaalees', 44: 'Chawalees', 45: 'Paintaalees', 46: 'Chhiyaalees', 47: 'Saitaalees', 48: 'Adtaalees', 49: 'Unchaas', 50: 'Pachaas',
  51: 'Ikyaawan', 52: 'Baawan', 53: 'Tirepan', 54: 'Chauwan', 55: 'Pachpan', 56: 'Chhappan', 57: 'Sattaawan', 58: 'Atthaawan', 59: 'Unsath', 60: 'Saath',
  61: 'Iksath', 62: 'Baasath', 63: 'Tirsath', 64: 'Chaunsath', 65: 'Painsath', 66: 'Chhiyaasath', 67: 'Sarsath', 68: 'Adsath', 69: 'Unhattar', 70: 'Sattar',
  71: 'Ikhattar', 72: 'Bahattar', 73: 'Tihattar', 74: 'Chauhattar', 75: 'Pachhattar', 76: 'Chhihattar', 77: 'Sat-hattar', 78: 'Ath-hattar', 79: 'Unnaasi', 80: 'Assi',
  81: 'Ikyaasi', 82: 'Bayaasi', 83: 'Tiraasi', 84: 'Chauraasi', 85: 'Pachaasi', 86: 'Chhiyaasi', 87: 'Sattaasi', 88: 'Atthaasi', 89: 'Nawaasi', 90: 'Nabbe',
  91: 'Ikyaanve', 92: 'Baanve', 93: 'Tiraanve', 94: 'Chauraanve', 95: 'Pachaanve', 96: 'Chhiyaanve', 97: 'Sattaanve', 98: 'Atthaanve', 99: 'Ninyaanve', 100: 'Ek Sau',
};

let lastNumberSpeakTime = 0;

export const speakNumber = (item, lang = currentVoiceLanguage, callback = null) => {
  if (!item && item !== 0) return;
  const now = Date.now();
  if (now - lastNumberSpeakTime < 280) return;
  lastNumberSpeakTime = now;

  stopSpeech();

  const num = typeof item === 'object' ? item.number || item.id || item.name : item;
  const isHindi = String(lang).toLowerCase().startsWith('hi');
  const enWord = (typeof item === 'object' && item.word) ? item.word : (NUMBER_EN_WORDS[num] || String(num));
  const hiWord = (typeof item === 'object' && (item.hindi || item.hindiWord)) ? (item.hindi || item.hindiWord) : (NUMBER_HI_WORDS[num] || '');
  const hiRoman = (typeof item === 'object' && item.hindiRoman) ? item.hindiRoman : (NUMBER_HI_ROMAN_WORDS[num] || hiWord);

  const romanPart = String(hiRoman || hiWord || '').trim();
  const isDistinct =
    romanPart &&
    romanPart.toLowerCase() !== String(enWord).toLowerCase() &&
    (!hiWord || hiWord.toLowerCase() !== String(enWord).toLowerCase());

  let text = '';
  if (isHindi) {
    text = (hiWord && isDistinct) ? `${enWord}! ${enWord}, यानी ${hiWord}!` : `${enWord}!`;
  } else {
    text = isDistinct ? `${enWord}! ${enWord} means ${romanPart}!` : `${enWord}!`;
  }
  const speechLang = isHindi ? 'hi-IN' : 'en-IN';
  return speakLocal(text, callback, { language: speechLang });
};

export const speakNumberSound = speakNumber;
export const speakLetterSound = speakLetter;

// ============================================================
// REALISTIC BALLOON POP & HEADLESS AUDIO SYSTEM
// ============================================================
const BALLOON_POP_BASE64_WAV = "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d/Mg85jzf/SZ9KX0QPUI9Vr08fMV9Bj0IPS19Ff1yvU+9UL0H/Su847yF/KF8vbyIPOp8mjyD/O38pHxg/HJ8UrxdfBH8Ozw9fAh8YfxdvE48T7x//EK8iDyx/IE81XzNvN68jDyIPJD8Svwle/i7oHu7+657lruq+6a7nvuBO/u77Xw/PB88NLvs++o78jvv++z75Hv4+5Z7vPtuO337Sruj+7n7uvuQ+8p7xDv2u4p7jnube7w7Qnu5+5S7zLvFe+s7lDuJe7B7bTtFu4v7jfuYu5R7mXuBu4M7WzsRuxD7BfsEex67PDs++yT7InspezZ7DXtE+2/7AXthe1R7d3sC+1/7Y3tk+2U7UvtFO0P7a3sP+zx66rrg+uI67Hrs+uW657ra+z07Ons8OxK7bPt2u3V7V3tW+1K7SDt5+wY7Brsj+y37NDs9Ow/7Srtm+yG7HPsLexM7PPrjuue69LrxOtd6wXr1+pV657rWOs863DrkuuL65nrtOs37Knsw+zK7K/s3eyL7RbuRe4n7tPt3e0g7kHuMO5y7ersEO3n7L3ssew17Nnr+eu964rrquvW6w7sSOxL7EXsbuyb7KnsN+yv66fr6OsG7DLslOzt7Fjtqu3M7SPuP+4M7tXtc+1N7W7tm+3n7RDuJe7D7TPt4+ze7JjsVOy07J3seuzk7CntQO1o7TztNu1+7VPtPu0m7QDt6uzL7Nrsy+z87Gft/O0/7hPu8O0J7mnulu6r7s/u++4u7ybvTu9r7yPvHO9K7x3voe6p7rruru6I7kLuj+6P7ivu4e3E7djtw+0j7tvuC+8s72rvxu8x8Fzwq/Cv8LnwoPAl8AXwDvAV8CTw5u+575LvEu/v7gfvJe8075rvIvBr8Knw/PB08X/xF/Gy8InwxPAS8fHw5/AU8RjxGvEW8eLwufCy8PfwdfFz8WPxcPE28W3xsvGE8VvxKvEr8aTx4fGv8bHxCPJa8mnyoPIG81XzQ/P78ujy6vIW8xPzsvJ18oTycvJ78nfySvJc8m3ycvKp8gbzYvOu87XzsPPG8+/zHvQX9Cb0XfRp9F/0ZfSV9IH0OfRg9IT0qPTz9BL14/S39Mf06PQo9VX1ZPUq9bT0SPQS9P7zC/QW9ET0y/Ri9a/10vUq9or2hvZ19oH2RfYm9mb20Pb/9tn2z/b19iT3Cffc9vX25PbR9uz29vYL9yH3APev9pD2f/Y/9h32H/aB9s/20fbl9kv32vcR+Az4OPh5+Lf41PjU+A75FPnY+OX46vir+Jb4qPi3+Nz4+fgX+Rf5t/hm+Ij4sviT+LL42fjJ+NT4Kvln+Vz5fPms+fD5Gfr/+TH6cfqH+qH64vop+xn79PrV+s36qvqO+rj6xvqp+nX6lfro+t76tPqm+pf6vPoQ+yT7O/tz+9j7F/w1/J38r/yG/Jb8zvzp/Nz8vPyE/G/8QfwN/OT7o/uC+6P70fsg/KL8Cf1X/an97f39/c79ov3J/e/9Bf4C/u79uP1X/ST9/PzI/Kf8zPw5/Z795/3+/RD+K/4b/j3+d/6Z/tH+/v7u/vb+Df8E/wP/Df8h/0X/iv+0/5b/bP9c/1D/Yv9v/2f/S/8b/zb/P/8c/0//lv+e/8L/5/8AAAgA+P8AAA8AJwBYAHcAnwC4AKYAyQAWAWgBkQF5AWQBSwFEATIBEgEVAe8A0gDdAPcAHAEXAfQAIAFaAVUBZwFyAVIBWwGtAecB1AHmAR8COQJcAo4CpwKrApACewKTAr4CrAJ6AlQCGgL4Ad8B8AFGAqEC5QIyA0UDLwMjAwEDGwNOA2cDdQN5A2wDcwOSA3gDTQM+Az8DWAOdA/ED+APXA7sDvAPuAygEagRzBEsENAQ9BDwEQwRzBGAEIQQoBCgE+QPgA/ADHQRXBHIEYwRoBH8EsAT7BBkFOQVlBXMFeAWBBZgFpgWJBToFEQX0BOwEEAUiBTcFLgUmBSQFEAUtBWMFfwWKBY8FgwV+BZYFogWcBZUFvQUBBhgGJgZPBlUGVAZ+BqUGsQadBngGbwZhBkcGPgZOBnEGigaZBoEGbAZ4BmwGYgZ0Bm0GagZpBlgGcQakBrUGxAbNBsoG2Ab7BjIHYAdyB2gHSQdBB1UHNgf+BuMG8QbuBs4GzwbPBuEG9wYSB0MHYAdhB2YHiweXB5QHpweoB6kHqQewB+IH7gfYB+4HBQjnB9sH+AfxB8MHqgeYB4kHfwdoB30HqgfCB9MH1QfsBxgINAg3CE0IZQhRCFgIawhoCFgIMQgKCPcH7gfuBxQISQhfCF4IYQhiCEwIMAhGCHQIewhoCF8IcwiQCJgImQiuCM0IvQidCJoIoAiLCFkIUwhiCHIIhgiMCJwItAjOCMMImgifCKYIkgilCLUIsAieCIsIfwiNCJkIqAjXCPAI4wjPCL8ItQi6CNkI/wgQCQkJ+Qj3CPsI4QjUCNsIyQitCJ8IogidCLIIwwjHCN8I9gj+COsI4wj/CAoJAwkNCR8JLQkcCQAJAAkMCREJFgn+COcI2QjBCMoI5AjvCOMI4AjrCPII+gjsCOYI9AjmCMwI0wjdCOkIAAkWCSkJGAnxCM0ItAi2CNMI7AjnCM4ItAi7CM4I0AjHCLcIxgjpCA8JHwkKCQEJDgkWCQ8J/QjcCLgIogieCKMIpwisCMQI0wjPCM0I2gjyCOgI4QjfCMcIqgiGCGcIaQiHCKQIuQjICMwIvwikCIsImAiqCLUIwQi4CKcImwiCCF0IVAhPCFUIdwiCCIkIhgh8CIwIlQh9CHAIbAhmCG4IcAh5CHMIaQh2CH0IcQhTCD8INAgeCBIIGwgaCAkI/wf9Bw0IFggfCDgIPwg8CDUIJwghCBwIBQgCCAgI+Qf8BwAI7wfnB+gH4QfKB7IHqAelB50HmwewB74HsweqB6MHowezB8AH0gfgB9gH0AfEB6sHoAeVB30HbQdmB1kHRAdIB00HPQdDB1oHYQdXB1MHXgdpB2UHVAdPB1oHagddB0sHPQcxByIHFgcTB/0G5QbQBr8GvAbPBtUGyQa6BqkGpwa2BssG5wb4BvYG7QbWBswGwwapBpIGfgZtBmcGYgZSBk4GSwZUBloGVQZjBmsGcAaDBowGiAaCBnMGWQY1BiEGEQb5BeQF0QXDBckF4gX7BQgGDgYJBvgF5gXWBcsFwAW3Ba4FqQWiBZwFkwWDBXQFdAWHBZ0FoAWSBZUFpAWpBasFoAWTBY4FhAV6BWoFVQU6BRYF9wTdBNEEywTFBL4EwQTYBOIE4gTxBPgE6wTXBMkExgTPBN4E6ATaBMIEvASyBJ8EkgR+BGgEWARJBDkEKQQrBDgENAQyBD8EUARVBEgERQRGBEAEPQQvBBoEDAQIBAYEAwQEBAcEAATlA8UDqwOVA5IDngOaA44DiwOTA5cDmgOUA5IDnAObA48DhgOJA4EDeANxA2IDWgNFAykDDwP4AvAC7QLpAt0C1gLWAtQC4AL1AvUC8wIAA/sC6ALaAtECwgKrApYCjgKYAqECnwKPAoMCfAJ2AnMCcwJ8An0CeQJtAlwCRgIuAisCMAIpAhoCBAL1AegB2wHSAccBxQHRAdYB0wHTAdcB5AHjAdkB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BAAFAAUABQAFAAUABQAFAAQAAgABAP///v////7//P/7//z//f/9//7//v/+//7//f/8//v/+//6//r/+v/8//7/AQADAAQABQAGAAUABAACAAIAAwACAAEAAAD///7//f/8//3//f/9//7///8BAAIAAgACAAEAAAAAAAEAAgADAAIAAAAAAP7//f/+//7///////7//v/8//v//P/8//3//v///wIAAwADAAMABAADAAEAAAAAAP7//f///wEAAgABAP//AAAAAAAAAAD///7//P/8//3//f/9//z//f/9//7/////////AAABAAEAAQABAAAAAQACAAIAAgABAAEAAgADAAIAAAD///7//P/7//v//P/+//7//v///wAAAAD///////8BAAMAAwADAAEAAAAAAAEAAgABAAAAAAAAAAAAAAABAAEAAQAAAP/////+//3//f/9//z//P/9////AQABAAAAAAABAAAAAQACAAIAAQABAAEAAQABAAEA///+//3/+//8//z//v///////////wEAAQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAA///+//3//f/+//7///8BAAEAAAAAAP////8AAAEAAAABAAEAAQABAAAA//8AAAAAAQAAAP7//v/+//7///////7//v////////8AAAAA//8AAAEAAgACAAIAAgACAAEAAAD//////v/9//3//v///////////wAAAAAAAP///v///wAAAgACAAEAAQABAAAAAAD///7//f/9//7//v/+//3//P/9//7//f/+/wAAAQABAAEAAQAAAAAAAAAAAP////8AAAAAAQABAAEAAQAAAAAAAAABAAEAAgACAAIAAQAAAP7//f/8//z//f/9//7////+//3//f/+//////////////8AAAEAAAAAAAAAAAAAAAEAAgABAAEAAQAAAAAAAAABAAEA////////AAD/////AAABAAAAAAAAAP////8AAAEAAQABAAAA///+/////v/+//7//v/+/////////////v/+//7//v///wAAAAABAAIAAgACAAIAAgACAAIAAgACAAEAAAAAAP///v/+//7//v/+//7//v////////////7//v/+//7///////////8AAP///////wAAAQABAAEAAAD///////8AAAAA///+//////8AAAAAAQABAAAAAAAAAAAAAAAAAP///////////v/+//7///8AAAAAAAAAAP///////wAA/////wAAAAAAAP///v/+//////8AAAAAAAABAAAAAAAAAAEAAQD//////////wAAAAAAAP///v/+//7//v/+//3//v///wAAAAABAAEAAQABAAEAAQACAAEAAAAAAAAA//8AAAAA///+//7//f/9//7///8AAAAA///+//7/////////AAAAAAEAAQABAAAA/////////v/+//7//v/+///////+//7///////////8AAAAAAQABAAEAAQABAAEAAQABAAAAAAAAAAAA/////////////wAAAAD//////////////v/+//7//v//////AAAAAAAAAAAAAAEAAQABAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAD///7//v/+//7//v/+//3//f/+//7//v///wAAAAAAAAEAAQACAAIAAgABAAAAAAAAAAAA/////////v/+//7//v/+//7///////////8AAAAAAAAAAAAAAQAAAP///////////////////////////////wAA////////////////AAAAAAAAAQABAAEAAQABAAEAAQABAAAAAAD////////+//7//////////////////////////////////////wAAAAAAAAEAAQABAAEAAAAAAP/////////////+//7//v//////AAAAAAAAAAAAAAAAAAAAAAAAAAAAAP////////7//v/+//////8AAAAAAAABAAEAAAAAAAAAAAABAAAAAAD///////8AAP//////////AAAAAAAA/////////v///////v/+//7//v/+/////////wAAAQABAAEAAgABAAEAAQABAAEAAAD////////////////////////////////////////+/////////////////wAAAAAAAAAAAAAAAAAA//8AAAAAAAAAAAAAAAD///////////////8AAAAA/////wAAAAAAAAAAAAAAAP//AAAAAAAAAAD//wAAAAAAAAAAAAAAAP////8AAAAA//////////8AAAAAAAAAAAAAAAAAAAAAAAAAAP////////////////////////////////////8AAAAAAAD/////AAAAAAAAAAAAAP//////////////////AAAAAP//AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///////////////////////////////8AAAAAAAAAAAAAAAAAAAAAAAD///////////////////////8AAAAAAAAAAAAAAAAAAAAAAAD//////////////////////////////////////////wAAAAAAAAAAAQABAAEAAAAAAAAA/////////////////////////////wAAAAAAAAAAAAAAAP////////////8AAAAAAAAAAAAAAAD///////8AAAAAAAAAAP//AAAAAAAAAAAAAAAAAAD///////////////////////8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//////////////////////////8AAAAAAAAAAAAA////////AAAAAP////8AAAAAAAD//////////////////wAAAAAAAAAAAAAAAAAAAAAAAAAA/////////////////////wAAAAAAAAAAAAAAAP//////////AAAAAAAAAAAAAAAA////////////////////////////////AAAAAAAAAAAAAAAAAAD/////////////////////AAAAAP////8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP////////////////////////////////////8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//////////////////////////////////wAAAAAAAAAAAAAAAP///////wAA/////wAAAAAAAAAAAAAAAP//////////////////////////////////AAAAAAAAAAAAAAAAAAAAAAAAAAAAAP////////////8AAP//////////////////AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA////////////////////////AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/////////////////////////////////////////////AAAAAAAAAAAAAAAAAAAAAAAA//8AAAAA/////////////////////////////wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//////////AAAAAAAAAAAAAAAAAAAAAP////////////8AAAAAAAAAAAAA////////////////////////AAAAAAAAAAAAAAAAAAAAAAAA/////////////////////////////wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///////wAAAAAAAAAAAAAAAAAAAAD///////8AAAAAAAD/////////////////////////////AAAAAAAAAAAAAAAAAAAAAAAAAAD//////////////////////////////////wAAAAAAAAAAAAD/////AAAAAAAAAAAAAP//////////////////////////AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/////////////AAAAAAAAAAAAAAAAAAAAAAAA//////////8AAP//////////////////////////////////AAD/////AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/////////////////////////////////////AAAAAAAAAAAAAAAAAAAAAAAAAAD//////////////////////////////////////////wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//////////////////////////AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/////////////////////wAAAAAAAAAAAAAAAAAAAAD//wAAAAAAAAAA/////////////wAAAAAAAAAAAAD//////////////////////////wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/////////////////////////////////////AAAAAAAAAAAAAAAAAAAAAP///////wAAAAD/////AAA=";

const POP_AUDIO_HTML = `<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<script>
var audioCtx = null;
var popBuffer = null;
var base64Wav = "` + BALLOON_POP_BASE64_WAV + `";
var currentAudio = null;

function initAudio() {
  try {
    if (!audioCtx) {
      var AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        audioCtx = new AudioContextClass();
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    if (!popBuffer && audioCtx) {
      var raw = window.atob(base64Wav);
      var rawLen = raw.length;
      var array = new Uint8Array(new ArrayBuffer(rawLen));
      for (var i = 0; i < rawLen; i++) {
        array[i] = raw.charCodeAt(i);
      }
      audioCtx.decodeAudioData(array.buffer, function(buffer) {
        popBuffer = buffer;
      }, function() {});
    }
  } catch(e) {}
}

window.playPop = function() {
  try {
    initAudio();
    if (audioCtx && popBuffer) {
      var source = audioCtx.createBufferSource();
      source.buffer = popBuffer;
      source.connect(audioCtx.destination);
      source.start(0);
    } else {
      var a = new Audio("data:audio/wav;base64," + base64Wav);
      a.play().catch(function(){});
    }
  } catch(e) {}
};

window.playAudioUrl = function(url) {
  try {
    if (currentAudio) {
      currentAudio.pause();
      currentAudio = null;
    }
    currentAudio = new Audio(url);
    currentAudio.play().catch(function(){});
  } catch(e) {}
};

window.stopAudioUrl = function() {
  try {
    if (currentAudio) {
      currentAudio.pause();
      currentAudio.currentTime = 0;
      currentAudio = null;
    }
  } catch(e) {}
};

window.pauseAudioUrl = function() {
  try { if (currentAudio) currentAudio.pause(); } catch(e) {}
};

window.resumeAudioUrl = function() {
  try { if (currentAudio) currentAudio.play().catch(function(){}); } catch(e) {}
};

window.playChime = function(isSuccess) {
  try {
    initAudio();
    if (!audioCtx) return;
    var now = audioCtx.currentTime;
    if (isSuccess) {
      var freqs = [659.25, 830.61, 987.77];
      freqs.forEach(function(f, i) {
        var osc = audioCtx.createOscillator();
        var gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + i * 0.08);
        gain.gain.setValueAtTime(0, now + i * 0.08);
        gain.gain.linearRampToValueAtTime(0.25, now + i * 0.08 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.3);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 0.32);
      });
    } else {
      var freqs = [329.63, 246.94];
      freqs.forEach(function(f, i) {
        var osc = audioCtx.createOscillator();
        var gain = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now + i * 0.12);
        gain.gain.setValueAtTime(0, now + i * 0.12);
        gain.gain.linearRampToValueAtTime(0.2, now + i * 0.12 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 0.28);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + i * 0.12);
        osc.stop(now + i * 0.12 + 0.3);
      });
    }
  } catch(e) {}
};

window.onload = function() { initAudio(); };
document.addEventListener('touchstart', initAudio, { once: true });
</script>
</head>
<body style="background:transparent;margin:0;padding:0;"></body>
</html>`;

const popListeners = new Set();

export const registerPopListener = (fn) => {
  if (typeof fn === 'function') {
    popListeners.add(fn);
    return () => popListeners.delete(fn);
  }
  return () => {};
};

let lastPopTime = 0;

// Play realistic balloon pop sound instantly
export const playPopSound = () => {
  if (soundMuted) return;
  const now = Date.now();
  if (now - lastPopTime < 25) return;
  lastPopTime = now;

  let nativePlayed = false;
  const nativeSpeech = getNativeSpeech();
  if (Platform.OS === 'android' && nativeSpeech && typeof nativeSpeech.playPopSound === 'function') {
    try {
      const res = nativeSpeech.playPopSound();
      nativePlayed = res !== false;
    } catch (_) {
      nativePlayed = false;
    }
  }

  if (!nativePlayed && popListeners.size > 0) {
    let triggered = false;
    popListeners.forEach(listener => {
      if (!triggered) {
        try {
          listener();
          triggered = true;
        } catch (_) {}
      }
    });
  }
};

export const playBalloonPop = playPopSound;

// Headless Web Audio player component for instantaneous balloon pops and cross-platform audio fallback
export const PopSoundPlayer = memo(() => {
  const webViewRef = useRef(null);

  useEffect(() => {
    const unregisterPop = registerPopListener(() => {
      if (webViewRef.current) {
        webViewRef.current.injectJavaScript('window.playPop && window.playPop(); true;');
      }
    });

    const audioHandler = event => {
      if (!webViewRef.current) return;
      if (event.action === 'PLAY' && event.url) {
        webViewRef.current.injectJavaScript(`window.playAudioUrl && window.playAudioUrl(${JSON.stringify(event.url)}); true;`);
      } else if (event.action === 'STOP') {
        webViewRef.current.injectJavaScript('window.stopAudioUrl && window.stopAudioUrl(); true;');
      } else if (event.action === 'PAUSE') {
        webViewRef.current.injectJavaScript('window.pauseAudioUrl && window.pauseAudioUrl(); true;');
      } else if (event.action === 'RESUME') {
        webViewRef.current.injectJavaScript('window.resumeAudioUrl && window.resumeAudioUrl(); true;');
      }
    };

    audioListeners.add(audioHandler);

    return () => {
      unregisterPop();
      audioListeners.delete(audioHandler);
    };
  }, []);

  return React.createElement(
    View,
    { style: popPlayerStyles.hiddenContainer, pointerEvents: 'none' },
    React.createElement(WebView, {
      ref: webViewRef,
      originWhitelist: ['*'],
      source: { html: POP_AUDIO_HTML },
      javaScriptEnabled: true,
      domStorageEnabled: true,
      allowsInlineMediaPlayback: true,
      mediaPlaybackRequiresUserAction: false,
      style: popPlayerStyles.hiddenView,
    })
  );
});

const popPlayerStyles = StyleSheet.create({
  hiddenContainer: {
    width: 0,
    height: 0,
    position: 'absolute',
    opacity: 0,
    overflow: 'hidden',
  },
  hiddenView: {
    width: 1,
    height: 1,
    opacity: 0,
  },
});

// Educational audio feedback for quizzes and content
export const playCorrect = (speech = null) => {
  try {
    if (Vibration && typeof Vibration.vibrate === 'function') {
      Vibration.vibrate(35);
    }
    popListeners.forEach(listener => {
      try { listener({ action: 'CHIME', success: true }); } catch (_) {}
    });
    if (speech) {
      speak(speech);
    }
  } catch (_) {}
};

export const playIncorrect = (speech = null) => {
  try {
    if (Vibration && typeof Vibration.vibrate === 'function') {
      Vibration.vibrate([0, 50, 50, 50]);
    }
    popListeners.forEach(listener => {
      try { listener({ action: 'CHIME', success: false }); } catch (_) {}
    });
    if (speech) {
      speak(speech);
    }
  } catch (_) {}
};

export default {
  playPopSound,
  playCorrect,
  playIncorrect,
  playBalloonPop,
  registerPopListener,
  PopSoundPlayer,
  speak,
  speakAiVoice,
  speakLocal,
  speakLetter,
  speakSentence,
  speakStory,
  speakAnimal,
  speakFruit,
  speakVeggie,
  speakColor,
  speakShape,
  speakBird,
  speakFamily,
  speakNumber,
  speakNumberSound: speakNumber,
  speakLetterSound: speakLetter,
  playAudio,
  playLetterAsset,
  playWelcomeGirlAudio,
  playGirlSound,
  playSweetGirlSound,
  speakSweetGirl,
  pauseAudio,
  resumeAudio,
  stop: stopSpeech,
  stopSpeaking: stopSpeech,
  initTts,
  isSoundEnabled,
  setSoundEnabled,
  toggleSound,
  getVoiceLanguage,
  setVoiceLanguage,
  isHindiText,
  GOOGLE_VOICES,
  ALPHABET_HINDI_ROMAN,
};
