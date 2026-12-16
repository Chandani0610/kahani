// src/screens/lkg/Drawing/drawingSoundManager.js
// Centralized, synchronized sound state for all LKG Drawing screens.

import SoundHelper from '../../../utils/SoundHelper';
import { safeStorage } from '../../../utils/storage';

const STORAGE_KEY = 'kahaniland_tracing_sound_enabled';

// Singleton shared across all LKG Drawing components
let isSoundEnabled = true;
let isStorageLoaded = false;
const listeners = new Set();

// Immediately load preference from safeStorage on module import
(async () => {
  try {
    const stored = await safeStorage.getItem(STORAGE_KEY);
    if (stored !== null && stored !== undefined) {
      isSoundEnabled = JSON.parse(stored) === true;
      isStorageLoaded = true;
      if (!isSoundEnabled) {
        try {
          SoundHelper.stop();
        } catch (e) {}
      }
      listeners.forEach((fn) => {
        try {
          fn(isSoundEnabled);
        } catch (e) {}
      });
    }
  } catch (e) {}
})();

export const getDrawingSoundEnabled = () => isSoundEnabled;

export const isDrawingSoundLoaded = () => isStorageLoaded;

export const setDrawingSoundEnabled = (enabled) => {
  isSoundEnabled = Boolean(enabled);
  isStorageLoaded = true;

  try {
    safeStorage.setItem(STORAGE_KEY, JSON.stringify(isSoundEnabled));
  } catch (e) {}

  if (!isSoundEnabled) {
    try {
      SoundHelper.stop();
    } catch (e) {}
  }

  listeners.forEach((fn) => {
    try {
      fn(isSoundEnabled);
    } catch (e) {}
  });
};

export const subscribeDrawingSound = (callback) => {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
};

export const safeSpeak = (text, onDone) => {
  // STRICT GUARD: If sound is disabled, kill any speech and return immediately
  if (!isSoundEnabled) {
    try {
      SoundHelper.stop();
    } catch (e) {}
    if (onDone) {
      try {
        onDone();
      } catch (e) {}
    }
    return;
  }

  try {
    if (SoundHelper && typeof SoundHelper.speak === 'function') {
      let handled = false;
      const callbackWrapper = () => {
        if (!handled) {
          handled = true;
          if (onDone) onDone();
        }
      };

      const res = SoundHelper.speak(text, callbackWrapper);
      if (res && typeof res.then === 'function') {
        res.then(callbackWrapper).catch(callbackWrapper);
        return;
      }

      if (onDone) {
        const wordCount = (text || '').trim().split(/\s+/).length;
        const duration = Math.max(1400, wordCount * 420 + 600);
        setTimeout(callbackWrapper, duration);
      }
      return;
    }
  } catch (err) {}

  if (onDone) {
    const wordCount = (text || '').trim().split(/\s+/).length;
    const duration = Math.max(1400, wordCount * 420 + 600);
    setTimeout(onDone, duration);
  }
};

export default {
  getDrawingSoundEnabled,
  setDrawingSoundEnabled,
  subscribeDrawingSound,
  safeSpeak,
};
