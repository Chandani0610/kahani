// scripts/reverse-all.js
const { execSync } = require('child_process');

try {
  const output = execSync('adb devices', { encoding: 'utf8' });
  const lines = output.trim().split('\n').slice(1);
  const devices = lines
    .map(l => l.trim().split(/\s+/))
    .filter(parts => parts.length >= 2 && parts[1] === 'device')
    .map(parts => parts[0]);

  if (devices.length === 0) {
    console.log('⚠️ No ADB devices connected.');
    console.log('👉 To enable USB mode for your phone:');
    console.log('   1. Plug in your phone via USB.');
    console.log('   2. On your phone: Settings > Developer Options > Enable "USB Debugging".');
    console.log('   3. Set USB mode to "File Transfer" or "MTP" (not Charging only).');
    console.log('   4. Tap "Allow" when the "Allow USB debugging" prompt appears on your phone.');
    console.log('   5. Re-run: npm run reverse\n');
    process.exit(0);
  }

  console.log(`📱 Found ${devices.length} connected device(s): ${devices.join(', ')}`);

  for (const id of devices) {
    try {
      execSync(`adb -s "${id}" reverse tcp:5000 tcp:5000`, { stdio: 'inherit' });
      execSync(`adb -s "${id}" reverse tcp:8081 tcp:8081`, { stdio: 'inherit' });
      console.log(`✅ Forwarded ports 5000 and 8081 for [${id}]`);
    } catch (e) {
      console.warn(`⚠️ Failed to reverse ports for [${id}]:`, e.message);
    }
  }
} catch (err) {
  console.error('Error running adb reverse:', err.message);
}
