// src/utils/storage.js
import AsyncStorage from '@react-native-async-storage/async-storage';

const memoryStore = new Map();

/**
 * Robust cross-platform key-value storage wrapper.
 * Uses AsyncStorage with automatic in-memory fallback.
 */
export const safeStorage = {
  getItem: async (key) => {
    try {
      if (AsyncStorage && typeof AsyncStorage.getItem === 'function') {
        const value = await AsyncStorage.getItem(key);
        if (value !== null && value !== undefined) {
          return value;
        }
      }
    } catch (e) {
      console.warn(`[safeStorage] getItem failed for key "${key}":`, e?.message);
    }
    return memoryStore.get(key) || null;
  },

  setItem: async (key, value) => {
    const stringVal = typeof value === 'string' ? value : JSON.stringify(value);
    memoryStore.set(key, stringVal);
    try {
      if (AsyncStorage && typeof AsyncStorage.setItem === 'function') {
        await AsyncStorage.setItem(key, stringVal);
      }
    } catch (e) {
      console.warn(`[safeStorage] setItem failed for key "${key}":`, e?.message);
    }
  },

  removeItem: async (key) => {
    memoryStore.delete(key);
    try {
      if (AsyncStorage && typeof AsyncStorage.removeItem === 'function') {
        await AsyncStorage.removeItem(key);
      }
    } catch (e) {
      console.warn(`[safeStorage] removeItem failed for key "${key}":`, e?.message);
    }
  },

  multiRemove: async (keys) => {
    if (Array.isArray(keys)) {
      keys.forEach((k) => memoryStore.delete(k));
    }
    try {
      if (AsyncStorage && typeof AsyncStorage.multiRemove === 'function') {
        await AsyncStorage.multiRemove(keys);
      }
    } catch (e) {
      console.warn('[safeStorage] multiRemove failed:', e?.message);
    }
  },

  clearMemory: () => {
    memoryStore.clear();
  },
};

export default safeStorage;
