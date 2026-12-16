/* global jest */
require('react-native-gesture-handler/jestSetup');

const { NativeModules } = require('react-native');

NativeModules.LearningSpeech = {
  speak: jest.fn(),
  speakWithVoice: jest.fn(),
  stop: jest.fn(),
  stopAudio: jest.fn().mockResolvedValue(true),
  playAudio: jest.fn().mockResolvedValue(true),
  playAudioWithSession: jest.fn().mockResolvedValue(true),
  pauseAudio: jest.fn().mockResolvedValue(true),
  resumeAudio: jest.fn().mockResolvedValue(true),
  isAssetExists: jest.fn().mockResolvedValue(true),
  getAudioFilePath: jest.fn().mockResolvedValue(null),
  isAudioFileExists: jest.fn().mockResolvedValue(false),
  saveAudioFile: jest.fn().mockResolvedValue('/app/private/audio/saved.mp3'),
  synthesizeToFile: jest.fn().mockResolvedValue('/app/private/audio/local.mp3'),
  playPopSound: jest.fn().mockReturnValue(true),
};

jest.mock('react-native-reanimated', () => {
  const { Animated } = require('react-native');
  const valueOf = value => value;

  return {
    __esModule: true,
    default: Animated,
    useSharedValue: value => ({ value }),
    useAnimatedStyle: callback => callback(),
    withTiming: valueOf,
    withSpring: valueOf,
    withRepeat: valueOf,
    withSequence: (...values) => values[values.length - 1],
  };
});

jest.mock('react-native-youtube-iframe', () => {
  const React = require('react');
  const { View } = require('react-native');
  return props => React.createElement(View, props);
}, { virtual: true });

jest.mock('react-native-linear-gradient', () => {
  const React = require('react');
  const { View } = require('react-native');
  return props => React.createElement(View, props);
});

jest.mock('react-native-webview', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    WebView: props => React.createElement(View, props),
    default: props => React.createElement(View, props),
  };
});

jest.mock('react-native-orientation-locker', () => ({
  lockToPortrait: jest.fn(),
  lockToLandscape: jest.fn(),
  unlockAllOrientations: jest.fn(),
  addOrientationListener: jest.fn(),
  removeOrientationListener: jest.fn(),
  stopListening: jest.fn(),
}));

jest.mock('react-native-haptic-feedback', () => ({
  trigger: jest.fn(),
}));

const mockAsyncStorageStore = new Map();
const mockAsyncStorage = {
  setItem: jest.fn(async (key, value) => {
    mockAsyncStorageStore.set(key, String(value));
    return null;
  }),
  getItem: jest.fn(async (key) => {
    return mockAsyncStorageStore.has(key) ? mockAsyncStorageStore.get(key) : null;
  }),
  removeItem: jest.fn(async (key) => {
    mockAsyncStorageStore.delete(key);
    return null;
  }),
  clear: jest.fn(async () => {
    mockAsyncStorageStore.clear();
    return null;
  }),
  getAllKeys: jest.fn(async () => {
    return Array.from(mockAsyncStorageStore.keys());
  }),
  multiGet: jest.fn(async (keys) => {
    return keys.map((key) => [key, mockAsyncStorageStore.has(key) ? mockAsyncStorageStore.get(key) : null]);
  }),
  multiSet: jest.fn(async (pairs) => {
    pairs.forEach(([key, val]) => mockAsyncStorageStore.set(key, String(val)));
    return null;
  }),
  multiRemove: jest.fn(async (keys) => {
    keys.forEach((key) => mockAsyncStorageStore.delete(key));
    return null;
  }),
};

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: mockAsyncStorage,
  ...mockAsyncStorage,
}));

jest.mock('react-native-tts', () => ({
  speak: jest.fn(),
  stop: jest.fn(),
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
  setDefaultLanguage: jest.fn().mockResolvedValue(true),
  setDefaultRate: jest.fn().mockResolvedValue(true),
  setDefaultPitch: jest.fn().mockResolvedValue(true),
  setDefaultVoice: jest.fn().mockResolvedValue(true),
  voices: jest.fn().mockResolvedValue([]),
  getInitStatus: jest.fn().mockResolvedValue('success'),
}));
