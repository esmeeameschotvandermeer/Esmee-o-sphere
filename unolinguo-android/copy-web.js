// Copies the web app in ../taaltuin into www/, which Capacitor packs into the APK.
// The service worker is left out: inside the app every file is already on the phone.
const fs = require('fs'), path = require('path');
const src = path.join(__dirname, '..', 'taaltuin'), dst = path.join(__dirname, 'www');
fs.rmSync(dst, { recursive: true, force: true });
fs.mkdirSync(dst, { recursive: true });
for (const f of fs.readdirSync(src)) {
  if (f === 'sw.js') continue;
  fs.cpSync(path.join(src, f), path.join(dst, f), { recursive: true });
}
console.log('copied', fs.readdirSync(dst).join(', '));
