const fs = require('fs');
const path = require('path');

// Determine which .env file to load for babel compilation
const isExplicitProd =
  process.env.APP_ENV === 'production' ||
  (process.env.NODE_ENV === 'production' && process.env.APP_ENV !== 'development');

const envFileName =
  isExplicitProd && fs.existsSync(path.resolve(__dirname, '.env.production'))
    ? '.env.production'
    : fs.existsSync(path.resolve(__dirname, '.env.development'))
    ? '.env.development'
    : fs.existsSync(path.resolve(__dirname, '.env'))
    ? '.env'
    : '.env.production';

module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    [
      'module:react-native-dotenv',
      {
        moduleName: '@env',
        path: envFileName,
        blacklist: null,
        whitelist: null,
        safe: false,
        allowUndefined: true,
      },
    ],
    'react-native-reanimated/plugin', // must be last
  ],
};
