/* Removes the "Video Optimization" section from the Upload Content modal (not needed yet).
   The same upload component is built into several design-tool scripts, so patch each one.
   Safe to run again.   Run:  node tools/patch-remove-video-optimization.js */
const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, '..', 'admin');
const FROM = 'Pe.length&&!T?e.createElement("div",{className:"uc-opt"}';
const TO = '!1&&Pe.length&&!T?e.createElement("div",{className:"uc-opt"}';

['media.js', 'playlists.js', 'advertisers.js', 'dashboard.js'].forEach((f) => {
  const p = path.join(dir, f);
  let s = fs.readFileSync(p, 'utf8');
  if (s.indexOf(TO) !== -1) return console.log(f + ': already removed');
  const n = s.split(FROM).length - 1;
  if (n !== 1) return console.log(f + ': section not found (' + n + ' matches), skipped');
  fs.writeFileSync(p, s.replace(FROM, TO));
  console.log(f + ': removed');
});
