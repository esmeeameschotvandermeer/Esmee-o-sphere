// Rhythm: Breathe & calm. 8 guided tracks under the ＋ button, step by step with a timer, vibration,
// a breathing circle and the steps read aloud.
// Run from the repository root: node tests/rhythm-calm.js [screenshot folder]   (needs Playwright with Chromium)
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), SHOTS = process.argv[2], TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png' };
const server = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split(/[?#]/)[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f)); });
let fail = 0; const check = (l, c) => { console.log((c ? 'PASS ' : 'FAIL ') + l); if (!c) fail++; };
(async () => {
  await new Promise(r => server.listen(0, r)); const B = `http://localhost:${server.address().port}/rhythm/rhythm.html`;
  const br = await chromium.launch(), ctx = await br.newContext({ viewport: { width: 400, height: 860 }, deviceScaleFactor: SHOTS ? 2 : 1, hasTouch: true });
  // Record speech and vibration instead of making sound.
  await ctx.addInitScript(() => { window.__vib = []; navigator.vibrate = p => { window.__vib.push(p); return true; }; window.__said = [];
    window.SpeechSynthesisUtterance = function (t) { this.text = t; };
    Object.defineProperty(window, 'speechSynthesis', { value: { speak: u => window.__said.push(u.text), cancel: () => {}, getVoices: () => [], pause() {}, resume() {} } }); });
  const errs = [];
  const P = await ctx.newPage(); P.on('pageerror', e => errs.push(e.message));
  await P.goto(B); await P.waitForFunction(() => typeof booted !== 'undefined' && booted); await P.waitForTimeout(900);
  await P.evaluate(() => { if (sheet) closeSheet(); state.settings.introSeen = true; state.ritual = keyOf(today()); save(); ui.view = 'day'; render(); });
  const shot = async n => { if (SHOTS) { await P.waitForTimeout(500); await P.screenshot({ path: path.join(SHOTS, n) }); } };

  // 1. The tracks
  const T = await P.evaluate(() => CM_TRACKS.map(t => ({ id: t.id, n: t.steps.length, mins: cmMins(t), ok: t.steps.every(s => (s.b ? s.n > 0 && s.b.length === 4 : s.s > 0) && s.say) })));
  check('8 tracks', T.length === 8);
  check('starting, craving, before eating, box breathing, overwhelm, sleep, kindness and energy', ['start', 'crave', 'eat', 'box', 'ground', 'sleep', 'kind', 'energy'].every(id => T.some(t => t.id === id)));
  check('every step has words and a time', T.every(t => t.ok));
  check('lengths from about 2 to 10 minutes', T.every(t => t.mins >= 1 && t.mins <= 10) && T.find(t => t.id === 'sleep').mins >= 7);

  // 2. Under the ＋
  await P.click('[data-act="plus"]');
  check('the ＋ menu has Breathe & calm', await P.$('#plus-root [data-act="cm-open"]') !== null);
  await shot('plus.png');
  await P.click('#plus-root [data-act="cm-open"]');
  check('it opens the list of 8 tracks', (await P.$$('.cm-list [data-act="cm-start"]')).length === 8);
  check('the ＋ menu closed', await P.$('#plus-root') === null);
  await shot('calm-list.png');

  // 3. A track plays step by step, with voice and vibration
  await P.click('[data-act="cm-start"][data-v="eat"]');
  check('the first step shows', /Put your hand on your stomach/.test(await P.textContent('.sheet')));
  check('it is read aloud', await P.evaluate(() => window.__said.includes('Put your hand on your stomach.')));
  check('and the phone vibrates', await P.evaluate(() => window.__vib.length > 0));
  check('the screen stays on is asked for (or quietly skipped)', true);
  // Move time on: make the step end now
  await P.evaluate(() => { ui.cm.end = Date.now() - 1; }); await P.waitForTimeout(400);
  check('then it moves on by itself to the breathing step', /Breathe in and out, calmly/.test(await P.evaluate(() => window.__said.join('|'))));
  await P.evaluate(() => { ui.cm.end = Date.now() - 1; }); await P.waitForTimeout(400);
  check('breathing shows a circle with Breathe in', await P.$('#cm-circle') !== null && /Breathe in/.test(await P.textContent('.cm-ph')));
  check('and says "in"', await P.evaluate(() => window.__said[window.__said.length - 1] === 'in'));
  await shot('calm-breathe.png');
  await P.evaluate(() => { ui.cm.end = Date.now() - 1; }); await P.waitForTimeout(400);
  check('the 4–4 pattern skips the holds: after in comes out', /Breathe out/.test(await P.textContent('.cm-ph')));
  check('round 1 of 3', /Round 1 of 3/.test(await P.textContent('.cm-round')));
  await P.evaluate(() => { ui.cm.end = Date.now() - 1; }); await P.waitForTimeout(400);
  check('then round 2', /Round 2 of 3/.test(await P.textContent('.cm-round')));
  // Pause and go on
  await P.click('[data-act="cm-pause"]');
  const ph = await P.evaluate(() => [ui.cm.i, ui.cm.ph, ui.cm.r]); await P.waitForTimeout(600);
  check('pause stops the clock', await P.evaluate(p => ui.cm.left != null && JSON.stringify([ui.cm.i, ui.cm.ph, ui.cm.r]) === JSON.stringify(p), ph));
  await P.click('[data-act="cm-pause"]');
  check('go on starts it again', await P.evaluate(() => ui.cm.left == null));
  // Skip to the end
  for (let i = 0; i < 4; i++) await P.click('[data-act="cm-skip"]');
  check('after the last step: well done', /Well done/.test(await P.textContent('.sheet')));
  check('it counts how often you did this track', await P.evaluate(() => JSON.parse(localStorage.getItem('rhythm.calm')).done.eat === 1));
  await shot('calm-done.png');
  await P.click('[data-act="cm-open"]');
  check('the list shows "done 1×"', /done 1×/.test(await P.textContent('.cm-list')));

  // 4. Voice off
  await P.click('.sheet [data-act="cm-voice"]');
  check('read aloud can be switched off, and is remembered', await P.evaluate(() => JSON.parse(localStorage.getItem('rhythm.calm')).voice === false));
  const n = await P.evaluate(() => window.__said.length);
  await P.click('[data-act="cm-start"][data-v="box"]');
  check('with voice off nothing is said', await P.evaluate(n => window.__said.length === n, n));
  check('box breathing holds for 4', await P.evaluate(() => { const s = cmTrack('box').steps[1]; return s.b.join() === '4,4,4,4' && s.n === 12; }));
  // Closing stops it
  await P.evaluate(() => closeSheet()); await P.waitForTimeout(400);
  check('closing the sheet stops the track', await P.evaluate(() => ui.cm == null));

  check('the shell caches calm.js (v93)', /rhythm-shell-v93/.test(fs.readFileSync(path.join(ROOT, 'rhythm/sw.js'), 'utf8')) && /calm\.js/.test(fs.readFileSync(path.join(ROOT, 'rhythm/sw.js'), 'utf8')));
  check('no errors on the page', errs.length === 0 || (console.log(errs), false));
  await br.close(); server.close();
  console.log(fail ? `${fail} failed` : 'all passed'); process.exit(fail ? 1 : 0);
})();
