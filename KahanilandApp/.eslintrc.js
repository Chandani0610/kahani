module.exports = {
  root: true,
  extends: '@react-native',
  rules: {
    // Legacy animation screens intentionally create their Animated.Value objects
    // once. Keep dependency findings visible without making lint fail globally.
    'react-hooks/exhaustive-deps': 'warn',
  },
};
