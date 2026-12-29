// Rhythm: Today made calmer, and Meal prep's week grid and amounts.
// Sleep in one place, Today so far as tiles, spoons as a badge, a slim tip, letters in Look back,
// "still waiting", the trio, hard day and Move; exchanges that keep the weight, typing grams, the week grid and day list.
// Run from the repository root: node tests/rhythm-today.js [screenshot folder]   (needs Playwright with Chromium)
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), SHOTS = process.argv[2], TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png' };
const server = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split(/[?#]/)[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f)); });
let fail = 0; const check = (l, c) => { console.log((c ? 'PASS ' : 'FAIL ') + l); if (!c) fail++; };
const shot = async (P, n) => { if (SHOTS) await P.screenshot({ path: path.join(SHOTS, n), fullPage: true }); };
(async () => {
  await new Promise(r => server.listen(0, r)); const B = `http://localhost:${server.address().port}/rhythm/rhythm.html`;
  const br = await chromium.launch(), ctx = await br.newContext({ viewport: { width: 400, height: 860 }, deviceScaleFactor: SHOTS ? 2 : 1, hasTouch: true });
  // A fixed morning, so the sleep question and "I'm awake" show.
  await ctx.addInitScript(() => { const T = new Date(); T.setHours(8, 15, 0, 0); const off = T.getTime() - Date.now(), D = Date;
    window.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + off); } static now() { return D.now() + off; } };
    navigator.vibrate = () => true; });
  const errs = [];
  const P = await ctx.newPage(); P.on('pageerror', e => errs.push(e.message));
  await P.goto(B); await P.waitForFunction(() => typeof booted !== 'undefined' && booted); await P.waitForTimeout(900);
  await P.evaluate(() => { state.settings.introSeen = true; state.settings.windDown.wake = '07:00'; RX.news = RX_VER; rxSave(); save(); while (sheet) closeSheet(); ui.view = 'day'; render(); window.scrollTo(0, 0); });

  // T1. Sleep in one place
  const sl = await P.evaluate(() => ({ scene: !!document.querySelector('.sc-bubble [data-act="gp-open"]'), awakeScene: !!document.querySelector('.sc-bubble [data-act="awake-now"]'),
    rows: [...document.querySelectorAll('.dsf .dsf-r')].filter(r => /Sleep/.test(r.textContent)).length, awakeRow: !!document.querySelector('.dsf [data-act="awake-now"]') }));
  check('the morning sleep question has "I\'m awake" next to "Log sleep"', sl.scene && sl.awakeScene);
  check('Today so far has one sleep row, without a second "I\'m awake"', sl.rows === 1 && !sl.awakeRow);
  check('the morning routine skips "Last night" once sleep is logged', await P.evaluate(() => { const d = dayOf(keyOf(today()), true); d.sleep = { bed: '23:00', wake: '07:00', h: 8 }; save(); openMorning(); const st = sheet && sheet.steps; closeSheet(); delete d.sleep; save(); render(); return Array.isArray(st) ? !st.includes('body') : true; }));

  // T2. Tiles
  const tl = await P.evaluate(() => ({ n: document.querySelectorAll('.dsf-tiles .dsf-r').length, names: [...document.querySelectorAll('.dsf-tiles .dsf-r b')].map(b => b.textContent) }));
  check('Today so far shows Food, Feelings, Move and Moments as tiles', tl.n >= 4 && ['Food', 'Feelings', 'Move', 'Moments'].every(n => tl.names.includes(n)));
  check('…two per row', await P.evaluate(() => { const r = [...document.querySelectorAll('.dsf-tiles .dsf-r')].map(x => x.getBoundingClientRect()); return Math.abs(r[0].top - r[1].top) < 2 && r[1].left > r[0].right; }));
  const hToday = await P.evaluate(() => document.body.scrollHeight);
  check('Today is shorter than before (was about 2,230 px)', hToday < 1900);

  // T3. Spoons
  check('before you answer, spoons are one slim row', await P.evaluate(() => { const c = document.querySelector('.nx-spoon-card'); return !!c && c.classList.contains('slim') && c.offsetHeight < 80; }));
  await P.click('[data-act="nx-spoon"][data-v="4"]'); await P.waitForTimeout(200);
  check('after you answer, a small 🥄 4 sits next to the date', await P.evaluate(() => !document.querySelector('.nx-spoon-card') && /🥄 4/.test((document.querySelector('.sc-top .sc-spoon') || {}).textContent || '')));
  await P.click('.sc-spoon'); await P.waitForTimeout(150);
  check('…and tapping it lets you change it', await P.$('.nx-spoon-card') !== null);
  await P.click('[data-act="nx-spoon"][data-v="4"]'); await P.waitForTimeout(150);

  // T4. A slimmer tip
  await P.evaluate(() => { RX.used = {}; RX.no = {}; RX.tipDay = null; rxSave(); render(); });
  check('the "Try something new" tip is slim', await P.evaluate(() => { const c = document.querySelector('.rx-tip'); return !!c && c.offsetHeight < 150; }));

  // T5. Letters in Look back
  const lt = await P.evaluate(() => { const wk = typeof letterWeek === 'function' ? letterWeek() : null; if (!wk) return null; state.letterSeen = null; save(); render();
    return { inDay: !!document.querySelector('.dsf [data-act="letter"]'), inLook: !!document.querySelector('[data-fold="fxlook"] [data-act="letter"]'), status: (document.querySelector('[data-fold="fxlook"] summary') || {}).textContent || '' }; });
  if (lt) { check('the letter from Pom is in 🌟 Look back, not in Today so far', !lt.inDay && lt.inLook); check('…and Look back says "✉️ 1 new"', /✉️ 1 new/.test(lt.status)); }
  else check('no letter this week (nothing to move)', true);

  // T6–T8
  check('"Still waiting" has a short label', await P.evaluate(() => { const s = document.querySelector('.fx-nu.still small'); return !s || /^⏳ Still waiting$/.test(s.textContent.trim()); }));
  check('today\'s trio cards are solid, not dashed', await P.evaluate(() => { const t = document.querySelector('.trio-i:not(.on)'); return !t || getComputedStyle(t).borderTopStyle === 'solid'; }));
  check('no separate Hard day button: low spoons do that now', await P.$('.dsf-hard') === null);
  await P.evaluate(() => { ui.spoonEdit = true; render(); document.querySelector('[data-act="nx-spoon"][data-v="2"]').click(); });
  check('2 spoons: a chip in Pom\'s scene, and the day counts as enough', await P.evaluate(() => /🥄 2/.test((document.querySelector('.sc-spoon') || {}).textContent || '') && !document.querySelector('.nx-spoon-card') && dayGlow(keyOf(today())).g >= 6 && goldenDay(keyOf(today()))));
  await P.evaluate(() => { const d = dayOf(keyOf(today()), true); delete d.spoons; save(); render(); });
  check('Today\'s trio is one line until you open it', await P.$('.trio-line') !== null && await P.$('.trio-row') === null);
  await shot(P, 'today.png');
  // T9
  await P.evaluate(() => { ui.view = 'move'; render(); });
  check('Move\'s "Bingo and weight" has an arrow that shows it opens', await P.evaluate(() => { const s = document.querySelector('.mv-more > summary'); return !!s && getComputedStyle(s, '::after').content.includes('▸'); }));

  // Meal prep: exchanges keep the weight, and grams can be typed
  await P.evaluate(() => { ui.view = 'day'; render(); sbEditOpen('breakfast', 'frittata', keyOf(today())); });
  const ci = await P.evaluate(() => sheet.parts.findIndex(x => /^20 g light cream cheese/.test(x.t)));
  await P.click(`[data-act="sb-ed-swap"][data-i="${ci}"]`); await P.waitForTimeout(100);
  check('exchanging 20 g cream cheese offers 20 g cottage cheese', await P.evaluate(() => [...document.querySelectorAll('.sb-ed-lib li span')].some(x => x.textContent === '20 g cottage cheese')));
  const cc = await P.evaluate(() => SB_LIB.findIndex(x => x.t === '100 g cottage cheese'));
  await P.click(`[data-act="sb-ed-use"][data-v="${cc}"]`); await P.waitForTimeout(100);
  check('…and uses it with its own kcal (19 for 20 g)', await P.evaluate(i => sheet.parts[i].t === '20 g cottage cheese' && sheet.parts[i].kcal === 19, ci));
  check('pieces keep the −½ / ＋½ steps, loose amounts get a grams field', await P.evaluate(i => !!document.querySelector(`[data-ed-g="${i}"]`) && document.querySelectorAll('[data-act="sb-ed-amt"]').length >= 2, ci));
  await P.fill(`[data-ed-g="${ci}"]`, '50'); await P.dispatchEvent(`[data-ed-g="${ci}"]`, 'change'); await P.waitForTimeout(100);
  check('typing 50 g gives 50 g cottage cheese at 48 kcal', await P.evaluate(i => sheet.parts[i].t === '50 g cottage cheese' && sheet.parts[i].kcal === 48, ci));
  check('the total follows', await P.evaluate(() => /\b(\d+) kcal/.test(document.querySelector('.sb-ed-total b').textContent) && Number(document.querySelector('.sb-ed-total b').textContent.match(/\d+/)[0]) === sbSum(sheet.parts)));
  await P.click('[data-act="sb-ed-save"][data-v="day"]'); await P.waitForTimeout(150);
  check('saved for today: the plan shows 50 g cottage cheese', await P.evaluate(() => sbOf('breakfast', keyOf(today())).parts.some(x => x.t === '50 g cottage cheese')));

  // Meal prep: the week grid and the day list
  await P.evaluate(() => { const S = sb(), w = sbWeekDays().map(keyOf); S.plan.lunch[w[2]] = 'bento'; S.plan.dinner[w[2]] = 'bolognese'; S.plan.snack[w[3]] = 'banana-pudding'; save();
    ui.view = 'food'; ui.fdTab = 'prep'; ui.sbFor = keyOf(today()); ui.sbDayOpen = {}; render(); window.scrollTo(0, 0); });
  const g = await P.evaluate(() => ({ heads: document.querySelectorAll('.sb-gd').length, cells: document.querySelectorAll('.sb-gc').length, rows: document.querySelectorAll('.sb-gk').length,
    top: document.querySelector('#main > *:not(.fd-tabs):not(nav)') && document.querySelector('.sb-grid') && document.querySelector('.sb-grid').getBoundingClientRect().top < 260, oldToday: !!document.querySelector('.fd-prep .sb-today, #main .sb-today') }));
  check('Meal prep opens with the week: 7 days × 4 meal kinds', g.heads === 7 && g.cells === 28 && g.rows === 4 && g.top);
  check('…without the big "today\'s prepped food" card', !g.oldToday);
  check('each day shows its kcal', await P.evaluate(() => { const k = keyOf(today()), i = sbWeekDays().map(keyOf).indexOf(k); return Number(document.querySelectorAll('.sb-gkc')[i + 1].textContent) === SB_KIND_IDS.reduce((a, kd) => a + ((sbOf(kd, k) || {}).kcal || 0), 0); }));
  const w2 = await P.evaluate(() => sbWeekDays().map(keyOf)[2]);
  await P.click(`.sb-gd[data-v="${w2}"]`); await P.waitForTimeout(150);
  check('tapping a day shows its meals underneath', await P.evaluate(() => { const t = document.querySelector('.sb-dl').textContent; return /Lunch bento box/.test(t) && /Bolognese/.test(t) && document.querySelectorAll('.sb-dlist li').length === 4; }));
  await P.click(`.sb-dlist [data-act="sb-dl-open"][data-kind="dinner"]`); await P.waitForTimeout(150);
  check('a meal row opens with its contents and buttons', await P.evaluate(() => { const o = document.querySelector('.sb-dlist li.open'); return !!o && !!o.querySelector('.sb-parts') && !!o.querySelector('[data-act="sb-edit"]') && !!o.querySelector('.sb-dopts'); }));
  await P.click(`.sb-gc[data-kind="snack"][data-v="${w2}"]`); await P.waitForTimeout(300);
  check('tapping a cell opens the options for that day and meal kind', await P.evaluate(d => sheet && sheet.kind === 'sb-swap' && sheet.k === d && sheet.mk === 'snack' && document.querySelectorAll('.sheet .sb-row').length > 10, w2));
  await shot(P, 'prep-grid.png');
  // ⇄ Swap: another lunch for that day, and the offer to swap the other days that had the old one
  await P.evaluate(() => { while (sheet) closeSheet(); const w = sbWeekDays().map(keyOf), tk = keyOf(today()); w.filter(k => k >= tk).forEach(k => { sb().plan.lunch[k] = 'bento'; }); save(); ui.sbFor = w.filter(k => k >= tk)[0]; ui.sbDayOpen = { ['lunch:' + ui.sbFor]: true }; render(); });
  await P.click('.sb-dlist li.open [data-act="sb-cell"]'); await P.waitForTimeout(200);
  check('⇄ Swap opens the lunches, with the current one shown', await P.evaluate(() => sheet && sheet.kind === 'sb-swap' && /Lunch bento box/.test(document.querySelector('.sb-swcur').textContent)));
  await P.click('.sheet .sb-box[data-box="tosti"] [data-act="sb-pick"]'); await P.waitForTimeout(200);
  const sw = await P.evaluate(() => ({ closed: !sheet, day: sb().plan.lunch[ui.sbFor], others: sbWeekDays().map(keyOf).filter(k => k > ui.sbFor && sb().plan.lunch[k]).map(k => sb().plan.lunch[k]) }));
  check('picking one swaps it for that day only and closes the sheet', sw.closed && sw.day === 'tosti' && sw.others.every(x => x === 'bento'));
  if (sw.others.length) { await P.click('.toast button'); check('"Swap those too" swaps the other days', await P.evaluate(() => sbWeekDays().map(keyOf).filter(k => k >= ui.sbFor).every(k => sb().plan.lunch[k] === 'tosti'))); }

  // Food: Cookbook and My foods are one tab, your meals are dinner options, and the meal sheet offers what you prepped
  await P.evaluate(() => { state.dishes.push({ id: 'tp1', name: 'Test pasta', kcal: 500, slots: [], rec: { serv: 4, ing: [{ name: 'Pasta 300 g', kcal: 1050, n: 1 }, { name: 'Pesto 90 g', kcal: 400, n: 1 }] } }); save(); ui.fdTab = 'book'; render(); });
  check('Food has 4 tabs: Day, Meal prep, Mine, Find', await P.evaluate(() => ui.fdTab === 'mine' && [...document.querySelectorAll('.fd-tabs .jr-tab')].map(t => t.textContent.trim()).join('|') === '🍽️ Day|🗓️ Meal prep|⭐ Mine|🔍 Find'));
  check('your own meal is a dinner option', await P.evaluate(() => !!sbItem('dinner', 'my-tp1') && sbItem('dinner', 'my-tp1').kcal === 363));
  await P.fill('#sb-rq', 'cottage'); await P.waitForTimeout(100);
  check('⭐ Mine searches all Meal prep recipes', (await P.$$('#sb-rq-list .sb-hit')).length >= 5);
  await P.click('[data-act="sb-mine-plan"][data-v="my-tp1"]'); await P.waitForTimeout(200);
  check('🍽️ Plan puts your meal on the first free dinner', await P.evaluate(() => ui.fdTab === 'prep' && Object.values(sb().plan.dinner).includes('my-tp1')));
  await P.evaluate(() => { const k = keyOf(today()); sb().plan.lunch[k] = 'tosti'; delete sb().eaten['lunch:' + k]; const d = dayOf(k, true); d.meals = {}; save(); ui.date = today(); openMeal('lunch'); });
  check('the meal sheet offers the prepped lunch first', await P.evaluate(() => /Ham & cheese tosti/.test(document.querySelector('.m-prep').textContent)));
  await P.click('[data-act="m-prep-eat"]'); await P.waitForTimeout(150);
  check('…one tap logs it', await P.evaluate(() => !sheet && sbEaten('lunch', keyOf(today()))));
  check('recipes list what you need one per line', await P.evaluate(() => { openSheet({ kind: 'sb-rec', r: 'vegmuf' }); const n = document.querySelectorAll('.sheet .sb-ing li').length; closeSheet(); return n >= 6; }));

  // Your data survives a refresh: saved days, planned dinners (also your own meals) and changes, without any warning.
  await P.evaluate(() => { const S = sb(), k = keyOf(today()), t1 = keyOf(addDays(today(), 1)); S.plan.dinner[k] = 'korma'; S.plan.dinner[t1] = 'my-tp1'; S.custom.dinner = { 'my-tp1': sbItem('dinner', 'my-tp1').parts.slice(0, 1) }; save(); });
  await P.waitForTimeout(400);
  const before = await P.evaluate(() => ({ days: Object.keys(state.days).length, din: JSON.stringify(sb().plan.dinner), lunch: JSON.stringify(sb().plan.lunch) }));
  // Open Rhythm again, as after closing it (same browser storage).
  await P.close(); const P2 = await ctx.newPage(); P2.on('pageerror', e => errs.push(e.message)); await P2.goto(B); await P2.waitForFunction(() => typeof booted !== 'undefined' && booted, null, { timeout: 60000 }); await P2.waitForTimeout(600);
  const after = await P2.evaluate(() => ({ msg: loadIssue.msg, days: Object.keys(state.days).length, din: JSON.stringify(sb().plan.dinner), lunch: JSON.stringify(sb().plan.lunch), mine: !!sbOf('dinner', keyOf(addDays(today(), 1))), custom: !!(sb().custom.dinner || {})['my-tp1'], spare: Object.keys(localStorage).some(x => /unreadable/.test(x)) }));
  check('after a refresh there is no "could not be read" message', !after.msg && !after.spare);
  // Version 100 could drop dinners planned with your own meals, and kept a full copy. They come back once.
  await P2.evaluate(() => { const S = sb(), t2 = keyOf(addDays(today(), 2)), t3 = keyOf(addDays(today(), 3));
    const copy = JSON.parse(localStorage.getItem(STORE)); copy.sb = JSON.parse(JSON.stringify(S)); copy.sb.plan.dinner[t2] = 'my-tp1'; copy.sb.plan.dinner[t3] = 'my-tp1'; copy.sb.like['dinner:my-tp1'] = 1;
    localStorage.setItem(STORE + '.unreadable-2026-12-27T10:00:00.000Z', JSON.stringify(copy)); S.plan.dinner[t3] = 'korma'; save(); });
  await P2.close(); const P3 = await ctx.newPage(); P3.on('pageerror', e => errs.push(e.message)); await P3.goto(B); await P3.waitForFunction(() => typeof booted !== 'undefined' && booted, null, { timeout: 60000 }); await P3.waitForTimeout(600);
  const rs = await P3.evaluate(() => ({ t2: sb().plan.dinner[keyOf(addDays(today(), 2))], t3: sb().plan.dinner[keyOf(addDays(today(), 3))], like: sb().like['dinner:my-tp1'], toast: document.querySelector('#toast-root').textContent }));
  check('dinners planned with your own meals come back from the copy, with a message', rs.t2 === 'my-tp1' && rs.like === 1 && /Put back 1 dinner/.test(rs.toast));
  check('…without replacing a dinner you planned since', rs.t3 === 'korma');
  await P3.evaluate(() => { delete sb().plan.dinner[keyOf(addDays(today(), 2))]; save(); });
  await P3.reload(); await P3.waitForFunction(() => typeof booted !== 'undefined' && booted, null, { timeout: 60000 }); await P3.waitForTimeout(600);
  check('…and only once', await P3.evaluate(() => !sb().plan.dinner[keyOf(addDays(today(), 2))]));
  check('a 👍 on your own meal stays after opening again', await P3.evaluate(() => sb().like['dinner:my-tp1'] === 1));

  // Journey: empty topics on one line, a week that has only just begun, clear food wording, the reflection folded.
  await P3.evaluate(() => { const S = state.settings; S.introSeen = true; for (let i = 8; i <= 12; i++) { const d = dayOf(keyOf(addDays(today(), -i)), true); d.moves = [{ id: uid(), type: 'walk', label: 'Walk', mins: 30, at: '12:00' }]; d.sleep = { h: 7 }; }
    ui.view = 'journey'; ui.jrScale = 'month'; ui.jrSubj = null; ui.jrPicked = false; ui.jrAt = today(); save(); render(); });
  check('Journey: topics with nothing yet share one line', await P3.$('.jr-empty [data-act="jr-subj"][data-v="moments"]') !== null && await P3.$('.jr-subj[data-v="moments"]') === null);
  check('…and tapping one still opens its page', await (async () => { await P3.click('.jr-empty [data-act="jr-subj"][data-v="moments"]'); return P3.evaluate(() => ui.jrSubj === 'moments'); })());
  await P3.evaluate(() => { ui.jrSubj = null; ui.jrScale = 'week'; render(); });
  const wk = await P3.evaluate(() => ({ auto: jrWeekAuto(), label: document.querySelector('.period-label strong').textContent, hint: !!document.querySelector('.jr-auto'), refl: !!document.querySelector('details[data-fold="jrrefl"]'), pats: document.querySelectorAll('.nx-pf').length }));
  check('Week: a week that has only just begun opens on last week, and says so', wk.auto ? wk.label !== 'This week' && wk.hint : wk.label === 'This week' && !wk.hint);
  check('Week: at most one patterns card (none while empty) and the reflection as a fold', wk.pats <= 1 && wk.refl);
  await P3.click('[data-act="jr-now"]').catch(() => {});
  check('Back to now shows this week', await P3.evaluate(() => document.querySelector('.period-label strong').textContent === 'This week'));
  check('Food says how regular your most regular meal is, not a percentage', await P3.evaluate(() => /^([a-z ]+ on \d+ of \d+ days?(, around \d\d:\d\d)?|no meals logged)/.test(JR.food.sum(jrPeriod()))));
  check('Journey has no Day tab', await P3.evaluate(() => !document.querySelector('[data-act="jr-scale"][data-v="day"]') && document.querySelectorAll('[data-act="jr-scale"]').length === 3));
  check('…a neutral comparison with the period before', await P3.evaluate(() => { ui.jrScale = 'month'; ui.jrSubj = null; const P = jrPeriod(), c = JR.move.cmp(P); render(); return (c === '' || /(more|less) than|about the same as/.test(c)) && !/better|worse/.test(document.body.innerText); }));
  check('…spoons show in Sleep & body and moving is split by kind', await P3.evaluate(() => { const k = keyOf(addDays(today(), -1)), d = dayOf(k, true); d.spoons = 2; d.moves = [{ id: uid(), type: 'bike', label: 'Bike ride', mins: 20, at: '10:00' }, { id: uid(), type: 'home', label: 'Energy boost', mins: 5, at: '11:00' }]; save(); const P = jrPeriodFor('week', today()); return /spoons/.test(JR.sleep.sum(P)) && /🚲 1×/.test(jrMoveKinds(P)) && /⚡ 1×/.test(jrMoveKinds(P)); }));
  await P3.evaluate(() => { ui.view = 'day'; ui.date = today(); ui.pxSc = 'day'; render(); }); await P3.waitForTimeout(400);
  const pxD = await P3.evaluate(() => { const c = document.querySelector('.px-card'); return !!c && !!c.querySelector('.px-row'); });
  await P3.evaluate(() => { ui.pxSc = 'month'; ui.pxL = 'energy'; render(); }); await P3.waitForTimeout(300);
  const pxM = await P3.evaluate(() => !!document.querySelector('.px-card .mb-grid') && !!document.querySelector('.px-card [data-act="px-l"][data-v="energy"].on'));
  await P3.evaluate(() => { ui.pxSc = 'year'; render(); }); await P3.waitForTimeout(300);
  const pxY = await P3.evaluate(() => !!document.querySelector('.px-card svg.yb-svg'));
  check('Today ends with your pixels: Day rows, then Month and Year with topics', pxD && pxM && pxY);
  await P3.evaluate(() => { ui.pxSc = 'day'; ui.pxL = null; const k = keyOf(today()); fx().todos.push({ id: uid(), t: 'Px test', b: 1, day: k, done: k }); save(); render(); }); await P3.waitForTimeout(300);
  check('…a finished to-do fills today\'s pixels by itself, and counts toward Everything', await P3.evaluate(() => { const k = keyOf(today()), plan = [...document.querySelectorAll('.px-row')].find(r => /Plan/.test(r.textContent));
    return !!plan && !!plan.querySelector('.px.on') && !!cellColor(k, 'plan') && !!cellColor(k, 'overall'); }));
  // Pom: level and glow on top, then the map, finds folded, no empty constellation.
  await P3.evaluate(() => { ui.view = 'pom'; render(); });
  const pom = await P3.evaluate(() => { const at = q => { const el = document.querySelector(q); return el ? [...document.querySelectorAll('#main *')].indexOf(el) : -1; };
    return { how: at('.how-pom'), map: at('#pom-map'), finds: at('details[data-fold="pomfinds"]'), lvl: !!document.querySelector('#main .lvl'), level: /Level \d/.test(document.querySelector('.how-pom summary').textContent), sky: !!document.querySelector('.constel'), gifts: !!document.querySelector('.gift-shelf.slim') }; });
  check('Pom\'s Reading corner opens the bedtime story with its episodes', await (async () => { await P3.evaluate(() => { if (sheet) closeSheet(); state.settings.parts = Object.assign(state.settings.parts || {}, { story: true }); ui.view = 'pom'; render(); }); await P3.evaluate(() => document.querySelector('.rc-card [data-act="story-open"]').click()); await P3.waitForFunction(() => sheet && sheet.kind === 'story' && /Episode \d+ of/.test(document.body.innerText), null, { timeout: 15000 }).catch(() => {}); return P3.evaluate(() => { const ok = !!sheet && sheet.kind === 'story'; if (sheet) closeSheet(); return ok; }); })());
  check('Pom\'s adventures can be read again, newest first', await P3.evaluate(() => { const C = state.companion; C.stories.push({ k: keyOf(addDays(today(), -2)), theme: 'sea', item: null, text: '{n} watched the old adventure.', seen: true }, { k: keyOf(addDays(today(), -1)), theme: 'sea', item: null, text: '{n} watched the new adventure.', seen: true }); save(); ui.view = 'pom'; render();
    document.querySelector('.rc-card [data-act="pom-adv"]').click(); const f = document.querySelector('.sheet'), t = f && sheet.kind === 'pom-adv' ? [...f.querySelectorAll('.pom-adv .pom-tale')].map(x => x.textContent) : []; closeSheet(); return t.length >= 2 && /new adventure/.test(t[0]) && t[0].includes(pomName()); }));
  check('Pom: one Reading corner with story, adventures and letters; no letter button at the top', await P3.evaluate(() => { ui.view = 'pom'; render(); const rc = document.querySelector('.rc-card');
    return !!rc && ['story-open', 'pom-adv', 'letter'].every(a => rc.querySelector(`[data-act="${a}"]`)) && !document.querySelector('.pom-hd [data-act="letter"]'); }));
  await P3.evaluate(() => { const C = state.companion; ['daisy', 'yarn-red'].forEach(() => {}); const ids = POM_ITEMS.filter(i => i[3] === 'seed').slice(0, 2).map(i => i[0]); ids.forEach(id => { if (!C.found.some(f => f.id === id)) C.found.push({ id, k: keyOf(addDays(today(), -3)) }); });
    C.stories.push({ k: keyOf(addDays(today(), -3)), theme: 'sea', item: ids[0], text: '{n} found {i} by the river.', seen: true }); C.placed = [ids[0]]; save(); ui.view = 'pom'; render(); });
  await P3.waitForTimeout(800);
  check('Pom: a big nook under the map shows what you placed, and opens to arrange it', await P3.evaluate(() => { const r = document.querySelector('.nook-room.big'); if (!r || r.querySelectorAll('.nk-it').length !== state.companion.placed.length) return false; r.click(); const ok = sheet && sheet.kind === 'pom-nook'; closeSheet(); return ok; }));
  check('Pom: finds show only groups you found something in, the rest on one line', await P3.evaluate(() => { const f = document.querySelector('details[data-fold="pomfinds"]'), t = f.textContent; return /Still out there:/.test(t) && !/all \d+ still out there/.test(t) && (stickers().length || !/Sticker book/.test(t)); }));
  check('Pom: tapping an island shows its finds with the story', await P3.evaluate(() => { const g = document.querySelector('#pom-map [data-act="pom-isl"][data-v="seed"]'); if (!g) return 'nomap'; g.dispatchEvent(new MouseEvent('click', { bubbles: true })); const ok = sheet && sheet.kind === 'pom-isl' && /by the river/.test(document.querySelector('.sheet').textContent); if (sheet) closeSheet(); return ok; }) === true);
  check('…and a cloudy island says what is still to find', await P3.evaluate(() => { const C = state.companion, cat = POM_ISLANDS.map(i => i[0]).find(c => !C.found.some(f => POM_ITEM[f.id] && POM_ITEM[f.id][3] === c)); if (!cat) return true; openSheet({ kind: 'pom-isl', v: cat }); const ok = /still in the clouds/.test(document.querySelector('.sheet').textContent); closeSheet(); return ok; }));
  check('Pom: level and glow in one card at the top, then the map, then the finds', pom.how >= 0 && pom.how < pom.map && pom.map < pom.finds && pom.level && !pom.lvl);
  check('Pom: no empty constellation, and gifts on one line while there are none', !pom.sky && (await P3.evaluate(() => (state.gifts || []).length)) === 0 ? pom.gifts : true);

  // ＋ wheel: a fixed order with To-do, no mode switch and no Everything; Food opens the meal that's due.
  await P3.evaluate(() => { ui.view = 'day'; render(); openPlus(); });
  const wheel = await P3.evaluate(() => [...document.querySelectorAll('#plus-root .ri')].map(b => b.dataset.act));
  check('the ＋ wheel starts with Food and To-do, without the mode switch or Everything', wheel[0] === 'plus-food' && wheel[1] === 'plus-todo' && !wheel.includes('rx-map') && !(await P3.$('#plus-root .mode-sw')));
  await P3.evaluate(() => { closePlus(); openPlus(); });
  check('…and the order stays the same', JSON.stringify(await P3.evaluate(() => [...document.querySelectorAll('#plus-root .ri')].map(b => b.dataset.act))) === JSON.stringify(wheel));
  await P3.click('#plus-root [data-act="plus-food"]'); await P3.waitForTimeout(150);
  const fs = await P3.evaluate(() => ({ kind: sheet && sheet.kind, slot: sheet && sheet.slot, due: plusFoodSlot(), link: !!document.querySelector('[data-act="meal-to-food"]') }));
  check('Food opens the meal that is due now, with a way to Food', fs.kind === 'meal' && fs.slot === fs.due && fs.link);
  await P3.click('[data-act="meal-to-food"]'); await P3.waitForTimeout(150);
  check('…which opens the Food tab', await P3.evaluate(() => !sheet && ui.view === 'food'));
  await P3.evaluate(() => { ui.view = 'day'; render(); openPlus(); }); await P3.click('#plus-root [data-act="plus-todo"]'); await P3.waitForTimeout(200);
  check('To-do opens Plan with the brain dump line ready', await P3.evaluate(() => ui.view === 'plan' && document.activeElement && document.activeElement.id === 'fx-dump'));
  // Bottom bar: Today, Food, ＋, Plan, Craft; Journey and Pom under Go to in the ＋ menu.
  check('the bottom bar is Today, Food, ＋, Plan, Craft', await P3.evaluate(() => [...document.querySelectorAll('.tabbar .tab')].filter(b => !b.hidden).map(b => b.dataset.view || b.dataset.act).join() === 'day,food,plus,plan,go-craft'));
  await P3.evaluate(() => { ui.view = 'day'; render(); openPlus(); });
  check('the ＋ menu has Go to: Journey and Pom, and no Craft in the wheel', await P3.$('.plus-go [data-view="journey"]') !== null && await P3.$('.plus-go [data-view="pom"]') !== null && await P3.$('#plus-root .ri[data-act="go-craft"]') === null);
  await P3.click('.plus-go [data-view="journey"]'); await P3.waitForTimeout(150);
  check('…and Journey opens from there', await P3.evaluate(() => ui.view === 'journey' && !document.querySelector('#plus-root')));
  await P3.evaluate(() => { state.settings.parts = { ...(state.settings.parts || {}), craft: false }; save(); render(); });
  check('with Craft switched off, its tab is hidden', await P3.evaluate(() => document.querySelector('.tab[data-part="craft"]').hidden));
  await P3.evaluate(() => { state.settings.parts.craft = true; save(); render(); });
  // ＋ pages: good thing in a small sheet, mood with ＋ More, sleep & body for now, share folds, a suggestion, real hunger.
  await P3.evaluate(() => { if (sheet) closeSheet(); ui.view = 'day'; render(); openPlus(); }); await P3.click('#plus-root [data-act="gf-go"]'); await P3.waitForTimeout(150);
  check('Good thing opens a small sheet with the chips', await P3.evaluate(() => sheet && sheet.kind === 'gf' && ui.view === 'day') && (await P3.$$('.sheet [data-act="gf-add"]')).length >= 5);
  const nAdds = await P3.evaluate(() => ((state.days[keyOf(today())] || {}).adds || []).length);
  await P3.click('.sheet [data-act="gf-add"][data-v="fruit"]'); await P3.waitForTimeout(150);
  check('…one tap adds it and closes the sheet', await P3.evaluate(n => !sheet && ((state.days[keyOf(today())] || {}).adds || []).length === n + 1, nAdds));
  await P3.evaluate(() => { ui.sf = {}; openCheckin(); });
  check('Mood: who, where and what wait in a closed ＋ More', await P3.$('details[data-sf="ci-more"]:not([open])') !== null && !(await P3.isVisible('[data-act="ci-tag"]')));
  await P3.evaluate(() => { closeSheet(); openSheet({ kind: 'gplog' }); });
  const gp = await P3.evaluate(() => ({ h: new Date().getHours(), fold: (document.querySelector('.sheet details.sh-fold[data-sf^="gp-"]') || {}).dataset, qs: !!document.querySelector('details[data-sf="gp-qs"]') }));
  check('Sleep & body shows the part for now, the other part folded, GP questions folded', !!gp.fold && /^gp-(am|pm)$/.test(gp.fold.sf) && gp.qs);
  await P3.evaluate(() => { closeSheet(); openSheet({ kind: 'cm-list' }); });
  check('Breathe & calm suggests one exercise for now', await P3.evaluate(() => { const b = document.querySelector('.cm-sug'); return !!b && CM_TRACKS.some(t => t.id === b.dataset.v) && b.dataset.v === cmSuggest()[0]; }));
  await P3.evaluate(() => { closeSheet(); openPause(); });
  check('Pause: real hunger is a clear button near the top', await P3.evaluate(() => { const b = document.querySelector('.sheet button.p-hungry'), w = document.querySelector('.sheet .ways'); return !!b && !!w && b.getBoundingClientRect().top < w.getBoundingClientRect().top; }));
  await P3.evaluate(() => closeSheet());
  // Morning share: due from the morning time, its own picture, kept apart from the evening share.
  const amS = await P3.evaluate(() => { const k = keyOf(today()), d = dayOf(k, true); delete d.sharedAM; delete d.shared; state.settings.share.amOn = true; state.settings.share.amTime = nowHM(); save();
    const due = shareAmDue(d); ui.date = today(); openShare('am'); const am = sheet.am, title = document.querySelector('.sheet').textContent.includes('Good morning');
    const pic = drawShare(k, 'ok', '', null, 'morning', true); closeSheet(); d.sharedAM = '07:10'; const after = shareAmDue(d);
    const ics = []; const o = URL.createObjectURL; URL.createObjectURL = b => { b.text().then(t => ics.push(t)); return 'blob:x'; }; const oc = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = () => {}; calendarReminder(); URL.createObjectURL = o; HTMLAnchorElement.prototype.click = oc;
    delete d.sharedAM; save(); return new Promise(r => setTimeout(() => r({ due, am, title, pic: pic.height > 100, after, n: (ics[0] || '').split('BEGIN:VEVENT').length - 1 }), 150)); });
  check('Morning share is due from the morning time and opens the Good morning picture', amS.due && amS.am && amS.title && amS.pic);
  check('…not again once shared, and the calendar gets both times', !amS.after && amS.n === 2);
  await P3.evaluate(() => { state.settings.share.amOn = false; save(); });
  // Movement plan: Friday gym, one thing a day, Next up, a guided session that logs itself, bike and routes.
  const mp = await P3.evaluate(() => { const M = state.settings.move, mon = mondayOf(today()), plan = Array.from({ length: 7 }, (_, i) => mvPlanDay(addDays(mon, i)).kind);
    const k = keyOf(today()), d = dayOf(k, true), keep = d.moves; d.moves = []; delete d.spoons; save();
    const it = mvQueueItem(); d.spoons = 1; const low = mvPlanDay(today()); delete d.spoons;
    const tr = mvTrack('mv:b2'), g = mvTrack('mv:wake:g'), gentle = g.steps.some(s => /Stay seated/.test(s.say));
    mvDone('mv:b2'); const logged = d.moves.length === 1 && d.moves[0].type === 'home' && d.moves[0].mins === cmMins(tr);
    const after = mvQueueItem(); d.moves = keep || []; save();
    return { fri: plan[4] === 'gym' && M.gymDays.join() === '4', sun: plan[6] === 'rest', sat: plan[5] === 'long', mix: plan.slice(0, 4).every(x => x === 'home' || x === 'walk'),
      it: !it || /^mv:/.test(it.ref), low: low.kind === 'boost' && low.play === 'b2', two: cmMins(tr) === 2, gentle, logged, after: after === null,
      norm: normMove({ type: 'bike', label: 'Bike ride', mins: 20 }).type === 'bike' }; });
  check('Move plan: Friday eGym, Saturday walk, Sunday rest, home sessions and walks in between', mp.fri && mp.sun && mp.sat && mp.mix);
  check('…1 spoon turns today into the 2-minute boost in bed', mp.low && mp.two);
  check('…the gentle version swaps standing exercises for seated ones', mp.gentle);
  check('…a finished session is saved in Move, and the plan leaves Next up', mp.logged && mp.after && mp.it);
  check('…bike rides are their own kind of move', mp.norm);
  await P3.evaluate(() => { ui.view = 'move'; render(); });
  check('…the Move page shows the week as 7 days, the boosts and the sessions', (await P3.$$('.mp-days .mp-dc')).length === 7 && (await P3.$$('[data-act="cm-start"][data-v^="mv:b"]')).length === 3 && (await P3.$$('[data-act="mp-prev"]')).length === 3);
  await P3.click('[data-act="mp-prev"][data-v="strong"]');
  check('…a session shows each exercise with a drawing before you start', await P3.evaluate(() => sheet.kind === 'mp-prev' && document.querySelectorAll('.mp-ex li svg.mv-fig').length === 7));
  await P3.click('.sheet [data-act="cm-start"]'); await P3.evaluate(() => { ui.cm.i = 1; cmEnter(); });
  check('…and the player shows the drawing, moving between two poses', await P3.evaluate(() => !!document.querySelector('.mv-fig-big svg animate')));
  await P3.evaluate(() => { cmStop(); closeSheet(); ui.view = 'day'; render(); openPlus(); }); await P3.click('#plus-root [data-act="mp-plus"]');
  check('…＋ › Move opens a small sheet with today\'s move and the boosts', await P3.evaluate(() => sheet && sheet.kind === 'mp' && document.querySelectorAll('.sheet .mp-b').length === 3));
  await P3.evaluate(() => { closeSheet(); ui.view = 'move'; render(); });
  await P3.evaluate(() => { ui.fold.mpwalks = true; render(); document.querySelector('#mp-rn').value = 'Park loop'; document.querySelector('[data-act="mp-route-add"]').click(); });
  check('…your own routes can be added', await P3.evaluate(() => state.settings.move.routes.some(r => r.n === 'Park loop')));
  await P3.evaluate(() => { state.settings.move.routes = []; save(); ui.view = 'day'; render(); });
  // Settings: Routines & sleep, reminders together, Parts of Rhythm in My day, All my apps only on the home.
  const vis = async (tab, q) => P3.evaluate(([t, q]) => { ui.view = 'settings'; ui.setTab = t; render(); const el = document.querySelector(q); return !!el && el.offsetParent !== null; }, [tab, q]);
  const h2 = async (tab, re) => P3.evaluate(([t, r]) => { ui.view = 'settings'; ui.setTab = t; render(); return [...document.querySelectorAll('#main section.card')].filter(x => !x.hidden && x.offsetParent !== null).some(x => new RegExp(r).test((x.querySelector('h2') || {}).textContent || '')); }, [tab, re]);
  check('Settings: Routines & sleep has the routines, folded', await h2('sleep', 'Morning and evening routines') && await vis('sleep', 'details.rt-fold:not([open])') && !(await h2('day', 'Morning and evening routines')));
  check('…reminders, notifications and anchors are in Reminders', await h2('remind', 'Reminders on your phone') && await h2('remind', 'Anchors') && await vis('remind', '[data-act="fx-anchors"]'));
  check('…Parts of Rhythm is in My day, not Pom & look', await h2('day', 'Parts of Rhythm') && !(await h2('pom', 'Parts of Rhythm')));
  check('…All my apps only on the Settings home', await vis('home', '.all-apps') && !(await vis('data', '.all-apps')) && !(await vis('day', '.all-apps')));
  check('…Partner starts with Couple mode, the imports are folded', await P3.evaluate(() => { ui.view = 'settings'; ui.setTab = 'connect'; render(); const v = [...document.querySelectorAll('#main section.card, #main details.set-imports')].filter(x => x.offsetParent !== null); return /Couple mode/.test(v[0].textContent) && !!document.querySelector('details.set-imports:not([open])') && document.querySelector('details.set-imports').offsetParent !== null; }));
  check('…and the imports fold is not shown in other groups', !(await vis('data', 'details.set-imports')));
  check('…and every day, dinner (also your own meal) and lunch is still there', after.days === before.days && after.din === before.din && after.lunch === before.lunch && after.mine && after.custom);
  check('no errors on the page', !errs.length); if (errs.length) console.log(errs);
  await br.close(); server.close();
  console.log(fail ? `${fail} failed` : 'all passed'); process.exit(fail ? 1 : 0);
})();
