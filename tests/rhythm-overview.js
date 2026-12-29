// Rhythm: overview and smoothness. Everything in Rhythm (every feature, with a filter), "Try something new",
// "What's new", the back gesture, scroll memory per tab, Settings in groups and Meal prep as short rows.
// Run from the repository root: node tests/rhythm-overview.js [screenshot folder]   (needs Playwright with Chromium)
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), SHOTS = process.argv[2], TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png' };
const server = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split(/[?#]/)[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f)); });
let fail = 0; const check = (l, c) => { console.log((c ? 'PASS ' : 'FAIL ') + l); if (!c) fail++; };
const shot = async (P, n) => { if (SHOTS) await P.screenshot({ path: path.join(SHOTS, n) }); };
(async () => {
  await new Promise(r => server.listen(0, r)); const B = `http://localhost:${server.address().port}/rhythm/rhythm.html`;
  const br = await chromium.launch(), ctx = await br.newContext({ viewport: { width: 400, height: 860 }, deviceScaleFactor: SHOTS ? 2 : 1, hasTouch: true });
  await ctx.addInitScript(() => { navigator.vibrate = () => true; window.SpeechSynthesisUtterance = function (t) { this.text = t; };
    Object.defineProperty(window, 'speechSynthesis', { value: { speak: () => {}, cancel: () => {}, getVoices: () => [], pause() {}, resume() {} } }); });
  const errs = [];
  const P = await ctx.newPage(); P.on('pageerror', e => errs.push(e.message));
  await P.goto(B); await P.waitForFunction(() => typeof booted !== 'undefined' && booted); await P.waitForTimeout(900);
  await P.evaluate(() => { state.settings.introSeen = true; save(); if (sheet) closeSheet(); ui.view = 'day'; render(); });
  const reset = () => P.evaluate(() => { if (typeof closePlus === 'function') closePlus(); if (typeof cmStop === 'function') cmStop(); if (typeof stopTimer === 'function') stopTimer(); while (sheet) closeSheet(); ui.view = 'day'; ui.date = today(); render(); });

  // 1. Everything in Rhythm
  await P.evaluate(() => { ui.view = 'settings'; ui.setTab = 'home'; render(); }); await P.waitForTimeout(200);
  check('Settings has 🗺️ Everything in Rhythm', await P.$('.set-map[data-act="rx-map"]') !== null);
  await P.click('.set-map[data-act="rx-map"]'); await P.waitForTimeout(200);
  const nF = await P.evaluate(() => RX_FEATURES.filter(rxOn).length);
  check('it lists every feature, in groups', nF >= 35 && (await P.$$('.rx-item')).length === nF && (await P.$$('.rx-g')).length === 8);
  check('…with ✨ for what you haven\'t tried', (await P.$$('.rx-new')).length > 20);
  await shot(P, 'map.png');
  await P.fill('[data-rx-q]', 'freezer'); await P.waitForTimeout(150);
  check('the filter narrows it down, and keeps typing in the box', (await P.$$('.rx-item')).length === 1 && await P.evaluate(() => document.activeElement && document.activeElement.matches('[data-rx-q]')));
  await P.click('.rx-item'); await P.waitForTimeout(200);
  check('a feature opens where it lives (dinner and the freezer)', await P.evaluate(() => !sheet && ui.view === 'food' && ui.fdTab === 'prep' && ui.sbKind === 'dinner' && !!document.querySelector('.sb-freezer')));
  check('…and is no longer ✨ new', await P.evaluate(() => rxUsed(RX_FEATURES.find(f => f.id === 'freezer'))));
  await reset();
  // Every feature's button goes somewhere, without errors.
  // Craft opens its own page (craft.html), so it's checked by its button instead of by opening it here.
  check('Craft in the map uses the Craft button', await P.evaluate(() => (RX_FEATURES.find(f => f.id === 'craft') || {}).go.act === 'go-craft'));
  const ids = await P.evaluate(() => RX_FEATURES.filter(rxOn).map(f => f.id).filter(id => id !== 'craft')), bad = [];
  for (const id of ids) {
    const before = errs.length;
    const moved = await P.evaluate(id => { const f = RX_FEATURES.find(x => x.id === id); const was = JSON.stringify([ui.view, ui.fdTab]); rxGo(f);
      return new Promise(r => setTimeout(() => r(!!sheet || !!document.querySelector('#plus-root') || JSON.stringify([ui.view, ui.fdTab]) !== was || !!document.querySelector('.fx-one, .fx-cards, .cm-play, .rx-flash')), 250)); }, id);
    if (!moved || errs.length > before) bad.push(id + (errs.length > before ? ' (' + errs[errs.length - 1] + ')' : ''));
    await reset();
  }
  check('every feature in the map opens something' + (bad.length ? ': ' + bad.join(', ') : ''), !bad.length);

  // 2. Try something new
  await P.evaluate(() => { RX.used = {}; RX.no = {}; RX.tipDay = null; rxSave(); render(); });
  const tip = await P.evaluate(() => { const c = document.querySelector('.rx-tip'); return c ? RX.tipShown : null; });
  check('Today shows one "Try something new" tip', !!tip && (await P.$$('.rx-tip')).length === 1);
  check('…the same one all day', await P.evaluate(() => { render(); return RX.tipShown; }) === tip);
  await P.click('.rx-tip [data-act="rx-tip-no"]'); await P.waitForTimeout(150);
  check('"Not now" hides it and it won\'t come back', await P.evaluate(t => !document.querySelector('.rx-tip') && !!RX.no[t], tip));
  check('tomorrow there is another one', await P.evaluate(() => { RX.tipDay = '2000-01-01'; const f = rxTipFeature(); return !!f && !RX.no[f.id]; }));
  await P.evaluate(() => { RX.tipsOff = true; rxSave(); render(); });
  check('tips can be switched off in Settings', !(await P.$('.rx-tip')));
  await P.evaluate(() => { RX.tipsOff = false; rxSave(); render(); });

  // 3. What's new
  await P.evaluate(() => { RX.news = 97; rxSave(); render(); });
  check('after an update, ✨ New in Rhythm lists what changed', /New in Rhythm/.test(await P.textContent('.rx-news')) && (await P.$$('.rx-news li')).length >= 3);
  await P.click('[data-act="rx-news-ok"]'); await P.waitForTimeout(100);
  check('"Got it" hides it for good', !(await P.$('.rx-news')) && await P.evaluate(() => RX.news === RX_VER));
  check('a new install doesn\'t see it', await P.evaluate(() => { const s = state.settings.introSeen; state.settings.introSeen = false; delete RX.news; rxNewsCard(); state.settings.introSeen = s; return RX.news === RX_VER; }));

  // 4. The back gesture
  await reset(); await P.waitForTimeout(100);
  await P.evaluate(() => openSheet({ kind: 'rx-map', q: '' })); await P.click('.sheet [data-rx-q]'); await P.waitForTimeout(100);
  await P.goBack().catch(() => {}); await P.waitForTimeout(250);
  check('back closes an open sheet', await P.evaluate(() => !sheet && ui.view === 'day'));
  await P.click('.tab[data-view="food"]'); await P.waitForTimeout(150);
  await P.goBack().catch(() => {}); await P.waitForTimeout(250);
  check('back from another tab goes to Today', await P.evaluate(() => ui.view === 'day'));
  await P.click('[data-act="nav"][data-view="settings"]'); await P.waitForTimeout(150);
  await P.click('[data-act="set-tab"][data-v="data"]'); await P.waitForTimeout(150);
  await P.goBack().catch(() => {}); await P.waitForTimeout(250);
  check('back from a Settings group goes to all settings', await P.evaluate(() => ui.view === 'settings' && ui.setTab === 'home'));
  await P.goBack().catch(() => {}); await P.waitForTimeout(250);
  check('…and then to Today', await P.evaluate(() => ui.view === 'day'));
  check('Rhythm itself is still open (back didn\'t leave the app)', /rhythm\.html/.test(P.url()));

  // 5. Scroll memory
  await P.evaluate(() => { for (const k in RX_SCROLL) delete RX_SCROLL[k]; });
  await P.click('.tab[data-view="food"]'); await P.waitForTimeout(150);
  await P.evaluate(() => { ui.fdTab = 'prep'; ui.sbKind = 'breakfast'; render(); }); await P.waitForTimeout(150);
  const y0 = await P.evaluate(() => { window.scrollTo(0, 600); return window.scrollY; }); await P.waitForTimeout(200);
  await P.click('.tab[data-view="plan"]'); await P.waitForTimeout(250);
  const yPlan = await P.evaluate(() => window.scrollY);
  await P.click('.tab[data-view="food"]'); await P.waitForTimeout(300);
  const yBack = await P.evaluate(() => window.scrollY);
  check('a tab remembers where you scrolled', y0 > 200 && yPlan < 50 && Math.abs(yBack - y0) < 30);

  // 6. Meal prep as short rows
  await P.evaluate(() => { window.scrollTo(0, 0); ui.sbOpen = {}; render(); });
  check('the Meal prep page itself is short: the options are in the pick sheet', await P.evaluate(() => !document.querySelector('#main .sb-list') && document.body.scrollHeight < 3500));
  await P.evaluate(() => sbSwapOpen(ui.sbKind || 'breakfast', ui.sbFor || keyOf(today())));
  const rows = await P.evaluate(() => [document.querySelectorAll('.sb-list .sb-row').length, document.querySelectorAll('.sb-list .sb-parts').length]);
  check('options are short rows (no ingredients until you open one)', rows[0] >= 30 && rows[1] === 0);
  await P.click('.sb-list .sb-box[data-box="frittata"] [data-act="sb-open"]'); await P.waitForTimeout(150);
  check('a tap opens the details: ingredients, how, change, 👍 and 🗑️', await P.evaluate(() => { const b = document.querySelector('.sb-box[data-box="frittata"]'); return b.classList.contains('sb-open') && !!b.querySelector('.sb-parts') && !!b.querySelector('[data-act="sb-edit"]') && !!b.querySelector('[data-act="sb-remove"]'); }));
  await P.click('.sb-list .sb-box[data-box="frittata"] [data-act="sb-open"]'); await P.waitForTimeout(150);
  check('…and a tap closes it again', await P.evaluate(() => document.querySelector('.sb-box[data-box="frittata"]').classList.contains('sb-row')));
  await P.click('.sb-list .sb-box[data-box="frittata"] [data-act="sb-pick"]'); await P.waitForTimeout(150);
  check('Pick works straight from the row', await P.evaluate(() => sb().plan.breakfast[ui.sbFor] === 'frittata'));
  await shot(P, 'prep-rows.png');

  // 7. Settings in groups
  await P.click('[data-act="nav"][data-view="settings"]'); await P.waitForTimeout(150);
  check('Settings opens on 9 tiles and the map', (await P.$$('.set-tile')).length === 9 && await P.$('.set-map') !== null && await P.evaluate(() => [...document.querySelectorAll('#main section.card')].every(s => s.hidden)));
  await shot(P, 'settings.png');
  const groups = await P.evaluate(async () => { const seen = {}, out = {};
    for (const [id] of SET_TABS) { ui.setTab = id; render(); const vis = [...document.querySelectorAll('#main section.card')].filter(s => !s.hidden).map(s => (s.querySelector('h2') || {}).textContent);
      out[id] = vis.length; vis.forEach(h => { seen[h] = (seen[h] || 0) + 1; }); }
    ui.setTab = 'home'; render(); const all = [...document.querySelectorAll('#main section.card')].map(s => (s.querySelector('h2') || {}).textContent);
    return { out, once: all.every(h => seen[h] === 1) }; });
  check('every group has settings in it', Object.values(groups.out).every(n => n >= 1));
  check('every setting is in exactly one group', groups.once);
  await P.click('[data-act="set-tab"][data-v="pom"]'); await P.waitForTimeout(150);
  check('a group has a way back to all settings', await P.$('.set-head [data-act="set-tab"][data-v="home"]') !== null && /Pom & look/.test(await P.textContent('.set-head')));

  check('no errors on the page', !errs.length); if (errs.length) console.log(errs);
  await br.close(); server.close();
  console.log(fail ? `${fail} failed` : 'all passed'); process.exit(fail ? 1 : 0);
})();
