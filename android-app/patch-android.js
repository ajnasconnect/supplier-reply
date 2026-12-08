// Adds the permissions the app needs and sets the version number from the CI run.
const fs = require('fs');
const mf = 'android/app/src/main/AndroidManifest.xml';
let m = fs.readFileSync(mf, 'utf8');
const perms = ['android.permission.RECORD_AUDIO', 'android.permission.MODIFY_AUDIO_SETTINGS', 'android.permission.POST_NOTIFICATIONS', 'android.permission.INTERNET'];
for (const p of perms) if (!m.includes(`"${p}"`)) m = m.replace('</manifest>', `    <uses-permission android:name="${p}" />\n</manifest>`);
// let the screen shrink when the keyboard opens, so the typing box stays visible
if (!m.includes('windowSoftInputMode')) m = m.replace(/<activity\b/, '<activity android:windowSoftInputMode="adjustResize"');
fs.writeFileSync(mf, m);
const bg = 'android/app/build.gradle';
let g = fs.readFileSync(bg, 'utf8');
const run = parseInt(process.env.GITHUB_RUN_NUMBER || '1', 10);
g = g.replace(/versionCode \d+/, `versionCode ${run}`).replace(/versionName "[^"]*"/, `versionName "1.${run}"`);
fs.writeFileSync(bg, g);
console.log('patched: permissions + version', run);
