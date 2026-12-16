// scripts/build-apk.js
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const androidDir = path.join(rootDir, 'android');

console.log('🧹 1. Cleaning previous build caches and APKs...');
try {
  const buildDir = path.join(androidDir, 'app/build');
  if (fs.existsSync(buildDir)) {
    fs.rmSync(buildDir, { recursive: true, force: true });
  }
} catch (_) {}

console.log('📦 2. Bundling production assets...');
execSync('node scripts/bundle.js production', { cwd: rootDir, stdio: 'inherit' });

console.log('🚀 3. Compiling Android Release APKs...');
if (process.platform === 'win32') {
  const cmd = 'powershell -Command "subst K: ' + rootDir + '; Set-Location K:\\android; .\\gradlew assembleRelease --no-daemon; subst K: /D"';
  execSync(cmd, { cwd: rootDir, stdio: 'inherit' });
} else {
  execSync('./gradlew assembleRelease --no-daemon', { cwd: androidDir, stdio: 'inherit' });
}

console.log('\n✅ Build completed successfully!');
console.log('📁 Output directory: android/app/build/outputs/apk/release/\n');
