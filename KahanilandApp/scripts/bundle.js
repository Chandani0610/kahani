// scripts/bundle.js
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const targetEnv = process.argv[2] || process.env.APP_ENV || 'development';
process.env.APP_ENV = targetEnv;

console.log(`📦 Bundling Android assets for [${targetEnv.toUpperCase()}] environment...`);

// Ensure assets directory exists
const assetsDir = path.resolve(__dirname, '../android/app/src/main/assets');
if (!fs.existsSync(assetsDir)) {
  fs.mkdirSync(assetsDir, { recursive: true });
}

const cmd = 'npx react-native bundle --platform android --dev false --entry-file index.js --bundle-output android/app/src/main/assets/index.android.bundle --assets-dest android/app/src/main/res --reset-cache';

try {
  execSync(cmd, {
    stdio: 'inherit',
    env: {
      ...process.env,
      APP_ENV: targetEnv,
      NODE_ENV: targetEnv === 'production' ? 'production' : 'development',
    },
  });
  console.log(`✅ Android bundle successfully built for ${targetEnv}!`);
} catch (err) {
  console.error(`❌ Failed to bundle for ${targetEnv}:`, err.message);
  process.exit(1);
}
