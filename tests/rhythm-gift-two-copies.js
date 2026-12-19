// Rhythm: accepting a gift must never lose today's progress, also when Rhythm is open twice
// (the installed app plus the browser tab a gift link opened, or a page the back button brings back).
// Run from the repository root: node tests/rhythm-gift-two-copies.js   (needs Playwright with Chromium)
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png' };
const server = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split(/[?#]/)[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { const i = path.join(f, 'index.html'); if (fs.existsSync(i)) { r.writeHead(200, { 'Content-Type': 'text/html' }); return r.end(fs.readFileSync(i)); } r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f)); });
const gift = id => Buffer.from(JSON.stringify({ fmt: 'rhythm-gift', v: 1, id, kind: 'note', from: { name: 'Momochinno', colours: ['#ffccdd'] }, visit: true, note: 'Good you took your rest', card: { emoji: '🌟', title: 'So proud of you', colours: ['#ffe3ef', '#efe3ff'] } })).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
let fail = 0; const check = (l, c) => { console.log((c ? 'PASS ' : 'FAIL ') + l); if (!c) fail++; };
(async () => {
  await new Promise(r => server.listen(0, r)); const B = `http://localhost:${server.address().port}/rhythm/`;
  const br = await chromium.launch(), ctx = await br.newContext();
  const errs = [];
  const boot = async url => { const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto(url || B + 'rhythm.html'); await p.waitForFunction(() => typeof booted !== 'undefined' && booted); await p.waitForTimeout(1200); return p; };
  const today = p => p.evaluate(() => state.days[keyOf(today())] || {});

  // 1. One copy: log some of today, open a gift link, accept it, reopen.
  const A = await boot();
  await A.evaluate(() => { if (sheet) closeSheet(); state.settings.introSeen = true; const d = dayOf(keyOf(today()), true); d.spoons = 3; d.sleep = { h: 7.5, r: 4 }; save(); });
  await A.goto(B + 'gift/#gift=' + gift('momo1' + Date.now().toString(36))); await A.click('#open');
  await A.waitForFunction(() => typeof booted !== 'undefined' && booted); await A.waitForTimeout(1200);
  await A.evaluate(() => { const b = document.querySelector('[data-act="gift-keep"]'); if (b) b.click(); });
  await A.waitForTimeout(500);
  let d = await today(await boot());
  check('one copy: today kept after accepting a gift', d.spoons === 3 && d.sleep && d.sleep.h === 7.5);

  // 2. Two copies: the old one sits on an open sheet (so it can't catch up) while the other logs today.
  await A.evaluate(() => { if (sheet) closeSheet(); openSheet({ kind: 'gift-paste' }); });
  const N = await boot();
  await N.evaluate(() => { if (sheet) closeSheet(); const d = dayOf(keyOf(today()), true); d.morn = [state.settings.routine.morn[0]]; d.spoons = 4; state.settings.gapHours = 5; save(); });
  await N.waitForTimeout(500);
  // The old copy accepts a gift and changes today too (Pom's "today counts" button).
  await A.evaluate(p => { storeGift(readGift('#gift=' + p)); state.gifts[state.gifts.length - 1].seen = true; dayOf(keyOf(today()), true).enough = true; save(); }, gift('momo2' + Date.now().toString(36)));
  await A.waitForTimeout(800);
  d = await today(await boot());
  check('two copies: routine tick from the newer copy kept', !!(d.morn && d.morn.length === 1));
  check('two copies: newer energy check kept', d.spoons === 4);
  check('two copies: sleep kept', !!(d.sleep && d.sleep.h === 7.5));
  check('two copies: change from the old copy kept', d.enough === true);
  check('two copies: both gifts kept', (await N.evaluate(() => { const raw = JSON.parse(localStorage.getItem(STORE)); return raw.gifts.filter(g => g.from && g.from.name === 'Momochinno').length; })) === 2);
  check('two copies: setting changed in the newer copy kept', (await N.evaluate(() => JSON.parse(localStorage.getItem(STORE)).settings.gapHours)) === 5);
  await A.evaluate(() => closeSheet()); await A.waitForTimeout(800);
  d = await today(A);
  check('old copy shows the full day again once its sheet closes', d.spoons === 4 && !!d.morn);
  check('no script errors', !errs.length); if (errs.length) console.log(errs);
  await br.close(); server.close(); process.exit(fail ? 1 : 0);
})();
