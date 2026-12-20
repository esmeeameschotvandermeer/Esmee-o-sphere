// Rhythm: the Food page's good things. Adding one good thing, a treat with a partner, and
// "how did I feel after", which is only asked in the first 15 minutes after eating.
// Run from the repository root: node tests/rhythm-good-things.js [screenshot folder]   (needs Playwright with Chromium)
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), SHOTS = process.argv[2], TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png' };
const server = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split(/[?#]/)[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f)); });
let fail = 0; const check = (l, c) => { console.log((c ? 'PASS ' : 'FAIL ') + l); if (!c) fail++; };
(async () => {
  await new Promise(r => server.listen(0, r)); const B = `http://localhost:${server.address().port}/rhythm/rhythm.html`;
  const br = await chromium.launch(), ctx = await br.newContext({ viewport: { width: 400, height: 860 }, deviceScaleFactor: SHOTS ? 2 : 1 });
  const errs = [];
  const boot = async () => { const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto(B); await p.waitForFunction(() => typeof booted !== 'undefined' && booted); await p.waitForTimeout(800); return p; };
  const shot = async (p, n, sel) => { if (!SHOTS) return; await p.waitForTimeout(600); if (sel) await (await p.$(sel)).screenshot({ path: path.join(SHOTS, n) }); else await p.screenshot({ path: path.join(SHOTS, n) }); };
  const day = p => p.evaluate(() => state.days[keyOf(today())] || {});
  let P = await boot();
  await P.evaluate(() => { if (sheet) closeSheet(); state.settings.introSeen = true; save(); ui.view = 'food'; ui.fdTab = 'day'; render(); });

  // 1. Add one good thing
  await P.click('[data-act="gf-add"][data-v="fruit"]'); await P.click('[data-act="gf-add"][data-v="veg"]'); await P.click('[data-act="gf-add"][data-v="water"]');
  let d = await day(P);
  check('three good things saved', (d.adds || []).map(a => a.k).join() === 'fruit,veg,water');
  check('the garden shows three plants', await P.$$eval('.gf-garden span', s => s.length) === 3);
  check('nothing about other food is asked', !(await P.textContent('.gf-card')).match(/calorie|kcal/i));
  await P.click(`[data-act="gf-del"][data-id="${d.adds[2].id}"]`);
  check('a good thing can be removed', (await day(P)).adds.length === 2);

  // 2. Chocolate, plus: a pairing counts as a flower, and is then asked about
  await P.click('[data-act="gf-pair"]');
  check('the pairing sheet opens', await P.$('.gf-pairs .gf-pr') !== null);
  await shot(P, 'chocolate-plus.png', '#sheet-root .sheet');
  await P.click('[data-act="gf-pair-pick"][data-i="0"]');
  d = await day(P);
  check('the pairing is saved as a good thing', d.adds.some(a => a.k === 'pair' && /Strawberries/.test(a.t)));
  check('right after the treat, the feel question is asked', await P.$('#gf-feel .gf-feel') !== null && /strawberries/i.test(await P.textContent('#gf-feel')));
  await shot(P, 'food-page-top.png');
  await P.click('#gf-feel [data-act="gf-feel"][data-v="3"]');
  d = await day(P);
  { const r = d.feels.filter(f => f.e); check('the feeling is saved, linked to the treat', r.length === 1 && r[0].e === 3 && r[0].w === 'sweet' && r[0].r); }
  check('the question is gone once answered', await P.$('#gf-feel .gf-feel') === null);

  // 3. "Just ate" path, and the 15-minute window for a logged meal
  await P.click('[data-act="gf-ate"][data-v="meal"]');
  check('after "just ate", the feel question shows', await P.$('#gf-feel .gf-feel') !== null);
  await P.click('#gf-feel [data-act="gf-feel"][data-v="4"]');
  await P.evaluate(() => { const d = dayOf(keyOf(today()), true), m = nowMin(), hm = x => String(Math.floor(x / 60)).padStart(2, '0') + ':' + String(x % 60).padStart(2, '0');
    d.extra = [{ id: 'old1', at: hm(Math.max(0, m - 40)), items: [{ name: 'Chocolate', kcal: 110 }], moods: [], note: '' }]; save(); render(); });
  check('something eaten 40 minutes ago is not asked about', await P.evaluate(() => !feelPending() || feelPending().id !== 'old1'));
  await P.evaluate(() => { const d = dayOf(keyOf(today()), true); d.extra[0].at = nowHM(); d.extra[0].id = 'new1'; save(); render(); });
  check('something just eaten is asked about, as sweet', await P.evaluate(() => feelPending() && feelPending().id === 'new1' && feelPending().w === 'sweet'));
  await P.evaluate(() => { ui.view = 'day'; render(); });
  check('Today shows the question too while the 15 minutes run', await P.$('#main .gf-feel') !== null);
  await P.click('#main [data-act="gf-feel-skip"]');
  check('"Not now" takes it away', await P.evaluate(() => !feelPending()) && await P.$('#main .gf-feel') === null);

  // 4. Patterns from a few weeks of notes
  await P.evaluate(() => { const t0 = today(), set = (i, w, e) => { const d = dayOf(keyOf(addDays(t0, -i)), true); (d.feels = d.feels || []).push({ id: uid(), at: '13:00', w, e }); };
    [[1, 'sweet', 2], [2, 'sweet', 2], [7, 'sweet', 2], [3, 'sweet', 3], [4, 'sweet', 1], [1, 'meal', 4], [2, 'meal', 3], [3, 'meal', 4], [5, 'fruit', 4], [6, 'fruit', 3]].forEach(a => set(...a));
    for (let i = 1; i < 7; i++) { const d = dayOf(keyOf(addDays(t0, -i)), true); d.adds = [{ id: uid(), at: '10:00', k: 'fruit' }]; }
    save(); ui.view = 'food'; render(); });
  const pat = await P.textContent('.gf-pat');
  check('patterns show how sweet things left you', /Something sweet/.test(pat) && /sluggish/.test(pat));
  check('patterns show a proper meal mostly energised', /A proper meal.*energised/s.test(pat));
  await shot(P, 'feel-patterns.png', '#gf-feel');
  await P.evaluate(() => window.scrollTo(0, 0)); await shot(P, 'good-thing-garden.png', '.gf-card');

  // 5. Everything survives a reload, and the plus ring has the shortcut
  const before = await day(P); await P.close(); P = await boot();
  const after = await day(P);
  const sig = d => JSON.stringify([(d.adds || []).map(a => [a.id, a.k, a.at, a.t || '']), (d.feels || []).map(f => [f.id, f.at, f.w || null, f.e || null, f.r || null])]);
  check('good things and feelings kept after reopening', sig(after) === sig(before) && (before.feels || []).length === 5);
  await P.evaluate(() => { if (sheet) closeSheet(); ui.view = 'day'; render(); });
  await P.click('[data-act="plus"]'); await P.click('#plus-root [data-act="gf-go"]');
  check('plus ring opens the good things', await P.evaluate(() => ui.view === 'food') && await P.$('.gf-add') !== null);
  check('no page errors', !errs.length); if (errs.length) console.log(errs);
  await br.close(); server.close(); process.exit(fail ? 1 : 0);
})();
