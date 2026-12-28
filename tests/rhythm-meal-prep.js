// Rhythm: meal prep. 25 breakfasts and 25 lunches of about 400 kcal, 25 snack boxes of 300–400 kcal,
// picked per day or "every day until Saturday", with making and eating in Next up, the Plan tab and the meals.
// Run from the repository root: node tests/rhythm-meal-prep.js [screenshot folder]   (needs Playwright with Chromium)
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), SHOTS = process.argv[2], TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png' };
const server = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split(/[?#]/)[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f)); });
let fail = 0; const check = (l, c) => { console.log((c ? 'PASS ' : 'FAIL ') + l); if (!c) fail++; };
(async () => {
  await new Promise(r => server.listen(0, r)); const B = `http://localhost:${server.address().port}/rhythm/rhythm.html`;
  const br = await chromium.launch(), ctx = await br.newContext({ viewport: { width: 400, height: 860 }, deviceScaleFactor: SHOTS ? 2 : 1, hasTouch: true });
  const errs = [];
  const boot = async () => { const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto(B); await p.waitForFunction(() => typeof booted !== 'undefined' && booted); await p.waitForTimeout(900);
    // Options are short rows that open on a tap (checked in rhythm-overview.js); here every option is open, to reach its buttons.
    await p.evaluate(() => { ui.sbOpen = new Proxy({}, { get: () => true, deleteProperty: () => true }); }); return p; };
  const shot = async (p, n) => { if (SHOTS) { await p.waitForTimeout(400); await p.screenshot({ path: path.join(SHOTS, n), fullPage: false }); } };
  const P = await boot();
  await P.evaluate(() => { if (sheet) closeSheet(); state.settings.introSeen = true; state.ritual = keyOf(today()); save(); });

  // 1. The options
  const info = await P.evaluate(() => Object.fromEntries(Object.entries(SB_KINDS).map(([k, K]) => [k, { n: K.list.length, ids: new Set(K.list.map(b => b.id)).size, min: Math.min(...K.list.map(b => b.kcal)), max: Math.max(...K.list.map(b => b.kcal)),
    roles: K.list.every(b => k !== 'snack' || ['p', 'f', 's'].every(r => b.parts.filter(x => x.role === r).length === 1)), recipes: K.list.every(b => b.parts.every(x => !x.r || SB_R[x.r])), keeps: K.list.every(b => k === 'snack' || sbKeepDays(b) >= 1) }])));
  check('43 breakfasts, 54 lunches, 33 snack boxes and 41 dinners, all different', info.breakfast.n === 43 && info.lunch.n === 54 && info.snack.n === 33 && info.dinner.n === 41 && ['breakfast', 'lunch', 'snack', 'dinner'].every(k => info[k].ids === info[k].n));
  check('breakfasts and lunches are about 400 kcal (360–440)', ['breakfast', 'lunch'].every(k => info[k].min >= 360 && info[k].max <= 440));
  check('dinners are 400–550 kcal for your portion', info.dinner.min >= 400 && info.dinner.max <= 550);
  check('every option has a category of its kind', await P.evaluate(() => Object.values(SB_KINDS).every(K => K.list.every(b => K.cats.some(c => c[0] === b.cat)))));
  check('at least 10 no-cooking bread options for breakfast and for lunch', await P.evaluate(() => ['breakfast', 'lunch'].every(k => SB_KINDS[k].list.filter(b => b.cat === 'bread' && b.nc).length >= 10)));
  check('bread is wholegrain (volkoren)', await P.evaluate(() => [...MP_BREAKFAST, ...MP_LUNCH].flatMap(b => b.parts).filter(x => /slices? wholegrain bread/.test(x.t)).every(x => x.buy.some(y => /volkoren/.test(y)))));
  check('bread, rye and Wasa never come plain: there is always something on them', await P.evaluate(() => ['breakfast', 'lunch', 'snack'].map(k => SB_KINDS[k]).every(K => K.list.every(b => !b.parts.some(x => /bread|rye|wasa|krentenbol|pita|crackers/i.test(x.t) && !/muffin|banana bread/i.test(x.t)) || b.parts.some(x => x.role === 't' || /cheese|ham|chicken|kipfilet|egg|tuna|salmon|turkey|mozzarella|hummus|falafel|on the|with the|chickpeas, mashed|peanut butter|jam|cottage/i.test(x.t))))));
  check('snack boxes are 300–400 kcal', info.snack.min >= 300 && info.snack.max <= 400);
  check('every snack box has exactly one protein, one fibre and one soul part', info.snack.roles);
  check('every homemade part links to a recipe', ['breakfast', 'lunch', 'snack'].every(k => info[k].recipes));
  check('breakfasts and lunches all keep at least a day, so they can be made ahead', info.breakfast.keeps && info.lunch.keeps);
  check('no pomegranate, celery or persimmon anywhere', await P.evaluate(() => !/pomegranate|celery|persimmon|kaki/i.test(JSON.stringify([SB_KINDS, SB_R]))));
  check('no popcorn, overnight oats, raisins or carrots as a snack', await P.evaluate(() => !/popcorn|overnight oats|ovoats|"[^"]*\braisins\b(?! )/i.test(JSON.stringify([SB_KINDS, SB_R]).replace(/without raisins|no raisins/gi, '')) && !SB_BOXES.some(b => /carrot/i.test(JSON.stringify(b)))));
  check('Tiny Tony\'s and the chocolate rice cake are explained', await P.evaluate(() => /mini Tony's Chocolonely bars/.test(JSON.stringify(SB_BOXES)) && /chocolade rijstwafel/.test(JSON.stringify(SB_BOXES))));

  // 2. The Meal prep tab
  await P.evaluate(() => { ui.view = 'food'; ui.fdTab = 'prep'; render(); });
  check('Food has a Meal prep tab', await P.$('[data-act="fd-tab"][data-to="prep"]') !== null);
  check('it switches between breakfast, lunch, snack box and dinner', (await P.$$('.sb-kinds [data-act="sb-kind"]')).length === 4 && (await P.$$('.sb-gk')).length === 4);
  check('the week grid runs Sunday to Saturday', await P.evaluate(() => { const d = [...document.querySelectorAll('.sb-gd small')].map(x => x.textContent); return d.length === 7 && /^Sun/.test(d[0]) && /^Sat/.test(d[6]); }));
  // The options live in the pick/swap sheet (opened from a cell or ⇄ Swap).
  await P.evaluate(() => sbSwapOpen('breakfast', ui.sbFor));
  check('43 breakfasts are listed', (await P.$$('.sb-list .sb-box')).length === 43);
  await P.click('[data-act="sb-filter"][data-v="bread"]');
  check('the 🍞 Bread category shows only bread breakfasts', await P.evaluate(() => [...document.querySelectorAll('.sb-box')].every(b => sbBase('breakfast', b.dataset.box).cat === 'bread')) && (await P.$$('.sb-box')).length === 14);
  await P.click('[data-act="sb-filter"][data-v="all"]'); await P.click('[data-act="sb-nc"]');
  check('🚫🍳 No cooking hides everything that needs cooking', await P.evaluate(() => [...document.querySelectorAll('.sb-box')].every(b => sbBase('breakfast', b.dataset.box).nc)) && (await P.$$('.sb-box')).length === 23);
  await P.click('[data-act="sb-nc"]');
  await shot(P, 'prep-breakfast.png'); await P.evaluate(() => closeSheet());

  // 3. "Every day until Saturday": picked on a Tuesday, fills Tuesday to Saturday
  const fill = await P.evaluate(() => { const tue = sbSunday(today()); const t = keyOf(addDays(tue, 2)); return sbUntilSat(t).map(k => parseKey(k).getDay()); });
  check('from Tuesday, the whole week runs to and including Saturday', JSON.stringify(fill) === '[2,3,4,5,6]');
  check('from Sunday it covers the full 7 days', await P.evaluate(() => sbUntilSat(keyOf(sbSunday(today()))).length === 7));
  const tues = await P.evaluate(() => keyOf(addDays(sbSunday(today()), 2)));
  await P.click(`[data-act="sb-for"][data-v="${tues}"]`); await P.evaluate(t => sbSwapOpen('breakfast', t), tues);
  await P.click('[data-box="por-berry"] [data-act="sb-pick-wk"]');
  check('picking for the week fills Tuesday to Saturday, not Sunday or Monday', await P.evaluate(t => { const p = sb().plan.breakfast, s = sbSunday(today()); return [0, 1].every(i => !p[keyOf(addDays(s, i))]) && [2, 3, 4, 5, 6].every(i => p[keyOf(addDays(s, i))] === 'por-berry'); }, tues));
  check('the week grid shows it on those days', (await P.$$('.sb-gc[data-kind="breakfast"]')).length === 7 && await P.evaluate(() => [...document.querySelectorAll('.sb-gc[data-kind="breakfast"]')].filter(x => x.textContent.startsWith('🫐')).length === 5));
  // A single day
  await P.evaluate(() => sbSwapOpen('lunch', keyOf(today())));
  await P.click('[data-box="bento"] [data-act="sb-pick"]');
  check('picking one lunch for today only sets today', await P.evaluate(() => sb().plan.lunch[keyOf(today())] === 'bento' && Object.keys(sb().plan.lunch).length === 1));
  await P.evaluate(() => sbSwapOpen('snack', keyOf(today())));
  await P.click('[data-box="pudding-apple"] [data-act="sb-pick"]');
  check('a snack box for today too', await P.evaluate(() => sb().plan.snack[keyOf(today())] === 'pudding-apple'));
  await P.evaluate(() => sbSwapOpen('snack', keyOf(today()))); await P.click('[data-act="sb-filter"][data-v="wp"]');
  check('the 📦 Keeps a week filter shows only boxes that keep a week', await P.evaluate(() => [...document.querySelectorAll('.sb-box')].every(b => sbBox(b.dataset.box).wp)));
  await shot(P, 'prep-snack.png'); await P.evaluate(() => { while (sheet) closeSheet(); ui.sbCat = {}; render(); });
  // Random fill
  await P.evaluate(() => { ui.sbKind = 'lunch'; render(); });
  await P.click('[data-act="sb-random"]');
  check('🎲 fills the open days from today with different lunches', await P.evaluate(() => { const tk = keyOf(today()), ks = sbWeekDays().map(keyOf).filter(k => k >= tk), p = sb().plan.lunch; return ks.every(k => p[k]) && new Set(ks.map(k => p[k])).size === ks.length; }));

  // 4. Prep list and shopping
  check('the prep list shows the planned days', await P.$('.sb-prep') !== null);
  check('it explains when things get made', /made on Sunday/.test(await P.textContent('.card:has(.sb-prep)')));
  const n0 = await P.evaluate(() => state.shop.manual.length);
  await P.click('[data-act="sb-shop"]');
  check('the shopping goes to the shopping list', await P.evaluate(n => state.shop.manual.length > n && state.shop.manual.some(m => /Oats/.test(m.t)), n0));
  const n1 = await P.evaluate(() => state.shop.manual.length);
  await P.click('[data-act="sb-shop"]');
  check('adding again does not double things', await P.evaluate(n => state.shop.manual.length === n, n1));

  // 5. The prep schedule. Use next week so every day is in the future.
  const W = await P.evaluate(() => {
    const sun = keyOf(addDays(sbSunday(today()), 7)), day = i => keyOf(addDays(parseKey(sun), i)), S = sb(), out = {};
    const run = (fn) => { save(); return fn(sbSchedule().filter(g => g.eat.some(k => k >= sun && k <= day(6)))); };
    // Whole working week of chocolate banana baked oats (keeps 3 days, freezes), Niçoise (keeps 2, doesn't freeze), with style A
    S.plan = { breakfast: {}, lunch: {}, snack: {} }; S.packed = {}; S.thawed = {}; S.wkStyle = { [sun]: 'freeze' };
    for (let i = 1; i <= 5; i++) { S.plan.breakfast[day(i)] = 'choc-banana-oats'; S.plan.lunch[day(i)] = 'nicoise'; S.plan.snack[day(i)] = 'pudding-apple'; }
    S.plan.breakfast[day(6)] = 'choc-banana-oats';
    out.a = run(L => L.map(g => ({ type: g.type, kind: g.kind, day: parseKey(g.day).getDay(), at: g.at, n: g.eat.length, frz: (g.frz || []).length })));
    out.breakfastAt = mealDef('breakfast').time; out.lunchAt = mealDef('lunch').time;
    // Style B: Wednesday evening
    S.wkStyle[sun] = 'wed';
    out.b = run(L => L.filter(g => g.kind === 'breakfast' && g.type === 'make').map(g => ({ day: parseKey(g.day).getDay(), at: g.at, n: g.eat.length })));
    // Only Monday and Tuesday: the evening before
    S.plan.breakfast = { [day(1)]: 'por-berry', [day(2)]: 'por-berry' };
    out.c = run(L => L.filter(g => g.kind === 'breakfast').map(g => ({ day: parseKey(g.day).getDay(), at: g.at, n: g.eat.length })));
    return out; });
  const A = W.a, bmk = A.filter(g => g.kind === 'breakfast' && g.type === 'make');
  check('A whole week: breakfasts are made on Sunday at breakfast time', bmk.length === 1 && bmk[0].day === 0 && bmk[0].at === W.breakfastAt && bmk[0].n === 5);
  check('…what doesn\'t keep until its day goes in the freezer', bmk[0].frz === 2);
  check('…and comes out the evening before', A.filter(g => g.type === 'thaw' && g.kind === 'breakfast').map(g => g.day).join() === '3,4');
  check('Saturday is made on the spot (no prep task)', !A.some(g => g.kind === 'breakfast' && g.type === 'make' && g.day === 5));
  const lmk = A.filter(g => g.kind === 'lunch');
  check('a lunch that doesn\'t freeze: Sunday lunch for what keeps, the evening before for the rest', lmk[0].day === 0 && lmk[0].at === W.lunchAt && lmk.length > 1 && lmk.slice(1).every(g => g.at === '19:00'));
  check('snack boxes are packed on Sunday evening', A.some(g => g.kind === 'snack' && g.day === 0 && g.at === '19:00'));
  check('B: Thursday and Friday are made on Wednesday evening', W.b.length === 2 && W.b[1].day === 3 && W.b[1].at === '19:00' && W.b[1].n === 2 && W.b[0].n === 3);
  check('only some days planned: made the evening before at 19:00', W.c.length === 2 && W.c.every(g => g.at === '19:00') && W.c.map(g => g.day).join() === '0,1');
  const lateMake = await P.evaluate(() => { const tk = keyOf(today()); sb().plan.breakfast = { [tk]: 'por-berry' }; sb().plan.lunch = {}; sb().plan.snack = {}; save(); const g = sbSchedule().find(b => b.kind === 'breakfast'); return g && g.day === tk && g.at === null; });
  check('something planned for today that wasn\'t made yet: today, as soon as you can', lateMake);
  // Put a lunch on tomorrow: today's task is to make it
  await P.evaluate(() => { const tk = keyOf(today()), tm = keyOf(addDays(today(), 1)); sb().plan = { breakfast: { [tk]: 'por-berry' }, lunch: { [tm]: 'chili' }, snack: { [tk]: 'pudding-apple' } }; sb().packed = {}; sb().eaten = {}; save(); });
  const tasks = await P.evaluate(() => { const t = sbTasksToday(); return { make: t.make.map(b => b.t), eat: t.eat.map(x => x.kind) }; });
  check('today: make tomorrow\'s chili', tasks.make.some(t => /^Make chili con carne with rice for tomorrow/.test(t)));
  check('today: eat breakfast and the snack box', tasks.eat.includes('breakfast') && tasks.eat.includes('snack'));

  // 6. Food in your day: Today's line, the Plan tab's Food group, the day schedule
  await P.evaluate(() => { ui.view = 'day'; ui.date = today(); render(); });
  check('the "Today\'s food" card is gone from Today', await P.$('.sb-line') === null);
  await P.click('[data-act="dsf-food"]');
  check('the 🍽️ Food tile opens today\'s meals as a timeline, with what you planned', await P.$('.dsf-food .fd-tl') !== null && await P.evaluate(() => { const t = document.querySelector('.dsf-food').textContent; return SB_KIND_IDS.filter(kd => sbOf(kd, keyOf(today())) && !sbEaten(kd, keyOf(today()))).every(kd => t.includes(sbOf(kd, keyOf(today())).n)); }));
  await P.click('[data-act="dsf-food"]');
  check('…and closes again', await P.$('.dsf-food') === null);
  await P.evaluate(() => { ui.view = 'plan'; render(); });
  check('the Plan tab has a 🍳 Food group in Today', await P.$('.fx-bucket.food') !== null);
  check('it lists making the chili with a time', /19:00/.test(await P.textContent('.fx-bucket.food')) && /Make chili con carne/.test(await P.textContent('.fx-bucket.food')));
  check('food doesn\'t count toward the musts', await P.evaluate(() => fxTodos('today').every(x => !/chili/i.test(x.t))));
  check('the day schedule mixes anchors and food, folded', await P.$('[data-fold="fxday"]') !== null && /Make chili/.test(await P.textContent('[data-fold="fxday"]')));
  check('the Food group on Plan shows only what to make or cook, not the eating', await P.evaluate(() => { const r = [...document.querySelectorAll('.fx-bucket.food .sb-trow')].map(x => x.textContent); return r.length > 0 && r.every(t => !/^\S*\s*(Breakfast|Lunch|Snack box|Dinner):/.test(t.replace(/^\d\d:\d\d|^now/, '').trim())); }));
  await shot(P, 'plan-food.png');
  await P.click(`.fx-bucket.food [data-act="sb-task"][data-v="mk:lunch:${await P.evaluate(() => keyOf(addDays(today(), 1)))}"]`);
  check('ticking it marks it made', await P.evaluate(() => sb().packed['lunch:' + keyOf(addDays(today(), 1))] === true));
  await P.click(`.fx-bucket.food [data-act="sb-task"][data-v="mk:lunch:${await P.evaluate(() => keyOf(addDays(today(), 1)))}"]`);
  check('tapping again undoes it', await P.evaluate(() => !sb().packed['lunch:' + keyOf(addDays(today(), 1))]));

  // 7. Next up and reminders
  const q = await P.evaluate(() => { const tk = keyOf(today()); sb().packed = {};
    const bf = state.settings.meals.find(m => m.id === 'breakfast'), was = bf.time, hm = m => pad(Math.floor(m / 60)) + ':' + pad(m % 60), n = nowMin(), ev = sb().set.eve;
    bf.time = hm(Math.min(n + 10, 1439)); sb().set.eve = hm(Math.min(n + 5, 1439)); save(); const a = fxQueue().map(x => x.ref);
    bf.time = hm(Math.min(n + 120, 1439)); sb().set.eve = hm(Math.min(n + 120, 1439)); save(); const b = n + 120 <= 1439 ? fxQueue().map(x => x.ref) : [];
    // The reminder: a heads-up before the prep moment
    sb().set.eve = hm(Math.max(0, n - 1 + (fx().set.warn || 0))); save(); const fired = []; sbWatch((id, at, title) => { if (n >= at && n <= at + 20) fired.push(title); }, fx().set.warn || 10);
    const ics = sbIcs('20260101T000000Z').join('\n');
    bf.time = was; sb().set.eve = ev; save(); return { a, b, tk, tm: keyOf(addDays(today(), 1)), fired, ics }; });
  check('Next up shows breakfast near breakfast time', q.a.includes('ea:breakfast:' + q.tk));
  check('but not two hours before', !q.b.includes('ea:breakfast:' + q.tk));
  check('a prep moment shows up in Next up when it\'s near', q.a.includes('mk:lunch:' + q.tm));
  check('…but not two hours before', !q.b.includes('mk:lunch:' + q.tm));
  check('a heads-up fires before the prep moment', q.fired.some(t => /^⏳ In \d+ minutes: Make chili/.test(t)));
  check('prep moments go into the calendar export with an alarm', /SUMMARY:.*Make chili/.test(q.ics) && /TRIGGER:-PT\d+M/.test(q.ics));
  check('…and into the main reminders file', await P.evaluate(() => /Make chili/.test(remindersIcs())));

  // 8. Eating: breakfast logs with its foods; the snack box covers all snack moments
  await P.evaluate(() => { const tk = keyOf(today()), d = state.days[tk]; if (d) delete d.meals; state.settings.meals.forEach(m => { if (['morning', 'afternoon', 'evening'].includes(m.id)) m.on = true; }); save(); ui.view = 'food'; ui.fdTab = 'day'; ui.date = today(); render(); });
  check('the Food day shows today\'s prepped food in the timeline', await P.$('.fd-tl .fd-prep [data-act="sb-eat"][data-kind="breakfast"]') !== null);
  await P.click('.fd-tl [data-act="sb-eat"][data-kind="breakfast"]');
  check('✓ Eaten logs breakfast with its foods', await P.evaluate(() => { const e = state.days[keyOf(today())].meals.breakfast; return e && e.items.length === 5 && /Berry porridge/.test(e.note); }));
  await P.click('.fd-tl [data-act="sb-eat"][data-kind="snack"]');
  const sn = await P.evaluate(() => { const m = state.days[keyOf(today())].meals; return ['morning', 'afternoon', 'evening'].map(s => m[s] ? m[s].items.length : -1); });
  check('the snack box fills all three snack moments', sn.every(x => x >= 0));
  check('its foods are counted once, in the first snack moment', sn[0] === 3 && sn[1] === 0 && sn[2] === 0);
  await shot(P, 'food-today.png');
  check('eaten from the plan, the timeline shows it by its name', await P.evaluate(() => /Berry porridge/.test(document.querySelector('.fd-tl').textContent)));
  await P.click('[data-act="fd-prep-open"][data-v="ate:morning"]');
  await P.click('.fd-tl [data-act="sb-uneat"][data-kind="snack"]');
  check('undo clears all three snack moments again', await P.evaluate(() => { const m = (state.days[keyOf(today())] || {}).meals || {}; return !m.morning && !m.afternoon && !m.evening && !!m.breakfast; }));
  // Ticking the lunch in "Your rhythm" uses the plan
  await P.evaluate(() => { sb().plan.lunch[keyOf(today())] = 'nicoise'; save(); ui.view = 'day'; render(); });
  check('"Your rhythm" shows the planned lunch on the open meal', await P.evaluate(() => /Niçoise salad/.test(rhythmCard(state.days[keyOf(today())] || {}, true))));
  await P.evaluate(() => { const b = document.createElement('button'); b.dataset.act = 'tick'; b.dataset.slot = 'lunch'; document.body.appendChild(b); b.click(); b.remove(); });
  check('ticking lunch off logs the planned meal with its foods', await P.evaluate(() => { const e = state.days[keyOf(today())].meals.lunch; return e && e.items.length === 5 && sbEaten('lunch', keyOf(today())); }));

  // 9. Change a box: exchange, see the new total first, then once or always
  await P.evaluate(() => { const tk = keyOf(today()), tm = keyOf(addDays(today(), 1)), yd = keyOf(addDays(today(), -1)); sb().plan.snack = { [yd]: 'pudding-apple', [tk]: 'pudding-apple', [tm]: 'pudding-apple' }; sb().custom.snack = {}; sb().dayEdit = {}; save(); ui.view = 'food'; ui.fdTab = 'prep'; ui.sbKind = 'snack'; ui.sbCat = {}; ui.sbNc = false; ui.sbFor = tk; render(); });
  await P.evaluate(() => sbSwapOpen('snack', keyOf(today())));
  await P.click('[data-box="pudding-apple"] [data-act="sb-edit"]');
  check('✏️ Change opens with the current total', /330 kcal/.test(await P.textContent('.sb-ed-total')));
  await P.click('[data-act="sb-ed-swap"][data-i="1"]');
  const pear = await P.evaluate(() => SB_LIB.findIndex(x => x.t === '1 pear'));
  check('exchanging shows each choice with the total it would give', /→ 335/.test(await P.textContent(`[data-act="sb-ed-use"][data-v="${pear}"]`)));
  check('the choices are of the same kind (fibre for fibre)', await P.evaluate(() => [...document.querySelectorAll('[data-act="sb-ed-use"]')].every(b => SB_LIB[+b.dataset.v].g === 'f')));
  await P.click(`[data-act="sb-ed-use"][data-v="${pear}"]`);
  check('after exchanging, the new total is shown next to the old one', /Was 330/.test(await P.textContent('.sb-ed-total')) && /335 kcal/.test(await P.textContent('.sb-ed-total')));
  check('nothing is saved yet', await P.evaluate(() => !Object.keys(sb().dayEdit).length && !Object.keys(sb().custom.snack).length));
  await shot(P, 'edit.png');
  await P.click('[data-act="sb-ed-save"][data-v="day"]');
  check('"Only for today" changes only today', await P.evaluate(() => sbOf('snack', keyOf(today())).parts[1].t === '1 pear' && sbOf('snack', keyOf(addDays(today(), 1))).parts[1].t === '1 apple'));
  // Remove the treat: too light, a warning and top-ups (this time from the option itself, not for a day)
  await P.evaluate(() => sbEditOpen('snack', 'pudding-apple', null));
  await P.click('[data-act="sb-ed-del"][data-i="2"]');
  check('removing makes it too light, with a warning', /too light/.test(await P.textContent('.sb-ed-total')));
  check('it suggests top-ups that bring it back in range', await P.evaluate(() => [...document.querySelectorAll('[data-act="sb-ed-use-add"]')].length > 0 && [...document.querySelectorAll('[data-act="sb-ed-use-add"] small')].every(x => { const n = +x.textContent.replace(/\D/g, ''); return n >= 300 && n <= 400; })));
  check('you can still save it like this', /still save/.test(await P.textContent('.sheet')) && await P.$('[data-act="sb-ed-save"][data-v="always"]') !== null);
  // Add your own item
  await P.click('[data-act="sb-ed-add"]'); await P.click('[data-act="sb-ed-g"][data-v="s"]');
  await P.fill('#sb-own-t', '1 Bounty mini'); await P.fill('#sb-own-k', '90'); await P.click('[data-act="sb-ed-own"]');
  check('your own item counts in the total', /325 kcal/.test(await P.textContent('.sb-ed-total')));
  await P.click('[data-act="sb-ed-save"][data-v="always"]');
  check('"Always" changes it for the coming days', await P.evaluate(() => sbOf('snack', keyOf(addDays(today(), 1))).parts.some(x => x.t === '1 Bounty mini') && sbItem('snack', 'pudding-apple').kcal === 325));
  check('…but days already past keep what they had', await P.evaluate(() => sbOf('snack', keyOf(addDays(today(), -1))).parts.some(x => /Tiny Tony/.test(x.t))));
  check('today keeps its own one-time change', await P.evaluate(() => sbOf('snack', keyOf(today())).parts[1].t === '1 pear'));
  await P.evaluate(() => { while (sheet) closeSheet(); sbSwapOpen('snack', keyOf(today())); });
  check('the box says it is your version', /your version/.test(await P.textContent('[data-box="pudding-apple"]')));
  await P.evaluate(() => { while (sheet) closeSheet(); });
  check('the shopping includes your own item', await P.evaluate(() => sbShopNeed([keyOf(addDays(today(), 1))]).list.some(t => /Bounty/.test(t))));
  await P.evaluate(() => sbEditOpen('snack', 'pudding-apple', null));
  await P.click('[data-act="sb-ed-reset"]');
  check('↩ back to the original undoes "always"', await P.evaluate(() => sbItem('snack', 'pudding-apple').kcal === 330 && !sbItem('snack', 'pudding-apple').edited));
  check('changes survive a backup round-trip', await P.evaluate(() => { sb().custom.lunch.chili = [{ role: 'p', t: 'Veggie chili', kcal: 250, buy: [], r: null }]; const o = normalize(JSON.parse(JSON.stringify(state))); const ok = o.sb.custom.lunch.chili[0].t === 'Veggie chili'; delete sb().custom.lunch.chili; return ok && o.sb.dayEdit['snack:' + keyOf(today())].parts[1].t === '1 pear'; }));
  check('old plans with renamed options keep working', await P.evaluate(() => sbClean({ plan: { breakfast: { [keyOf(today())]: 'oats-berry' }, snack: { [keyOf(today())]: 'skyr-popcorn' } } }).plan.breakfast[keyOf(today())] === 'por-berry'));

  // 9b. Plan my week (step by step)
  await P.evaluate(() => { const S = sb(); S.plan = { breakfast: {}, lunch: {}, snack: {} }; S.like = {}; save(); sbWeekOpen(keyOf(addDays(sbSunday(today()), 7))); });
  check('Plan my week opens with the prep style choice', await P.$('.sb-wstyle') !== null);
  await P.click('[data-act="sb-wk-style"][data-v="wed"]');
  check('choosing Sunday + Wednesday is remembered for that week and next time', await P.evaluate(() => { const s = keyOf(addDays(sbSunday(today()), 7)); return sb().wkStyle[s] === 'wed' && sb().set.style === 'wed'; }));
  await P.click('[data-act="sb-wk-style"][data-v="freeze"]');
  await P.click('.sheet-foot [data-act="sb-wk-go"]');
  check('step 2 is breakfasts, best fits for Sunday first', await P.evaluate(() => { const f = [...document.querySelectorAll('.sb-wopts .sb-fit')].map(x => x.className.match(/f(\d)/)[1]); return f.length > 20 && f[0] >= f[f.length - 1] && f[0] === '3'; }));
  await shot(P, 'plan-week.png');
  await P.click('.sb-wopts li:first-child [data-act="sb-wk-pick5"]');
  check('Mon–Fri fills the working week with one option', await P.evaluate(() => sbWeekPlanned('breakfast', keyOf(addDays(sbSunday(today()), 7)))));
  await P.click('.sheet-foot [data-act="sb-wk-go"]:last-child');
  await P.click('[data-act="sb-wk-fill"]');
  check('🎲 fills lunches: one that keeps or freezes for Mon–Fri', await P.evaluate(() => { const s = keyOf(addDays(sbSunday(today()), 7)), P = sb().plan.lunch, ids = [1, 2, 3, 4, 5].map(i => P[keyOf(addDays(parseKey(s), i))]); return new Set(ids).size === 1 && sbFit('lunch', sbItem('lunch', ids[0]), 'freeze')[0] >= 2; }));
  await P.evaluate(() => { sheet.step = SB_WSTEPS.length - 1; renderSheet(); });
  check('the last step shows when you prep and the shopping', /When you prep/.test(await P.textContent('.sheet')) && /Make .* for Mon/.test(await P.textContent('.sheet')));
  await P.evaluate(() => closeSheet());
  const same = await P.evaluate(() => { const s = keyOf(addDays(sbSunday(today()), 14)); sbWeekOpen(s); document.querySelector('[data-act="sb-wk-same"]').click(); const ok = sbWeekPlanned('breakfast', s) && sbWeekPlanned('lunch', s); closeSheet(); return ok; });
  check('↻ Same as last week copies the week', same);

  // 9c. 👍 / 👎 and the never list
  await P.evaluate(() => { ui.view = 'food'; ui.fdTab = 'prep'; ui.sbKind = 'snack'; ui.sbCat = {}; ui.sbNc = false; render(); sbSwapOpen('snack', keyOf(today())); });
  await P.click('.sb-box[data-box="pudding-apple"] [data-act="sb-like"][data-n="1"]');
  check('👍 puts it at the top', await P.evaluate(() => sbLike('snack', 'pudding-apple') === 1 && document.querySelector('.sb-list .sb-box').dataset.box === 'pudding-apple'));
  const first = await P.evaluate(() => document.querySelectorAll('.sb-list .sb-box')[1].dataset.box);
  await P.click(`.sb-box[data-box="${first}"] [data-act="sb-like"][data-n="-1"]`);
  check('👎 moves it to the "Not again" list', await P.evaluate(id => !document.querySelector('.sb-list').querySelector(`.sb-box[data-box="${id}"]`) && !!document.querySelector(`.sb-hid .sb-box[data-box="${id}"]`), first));
  check('🎲 never suggests a 👎 option', await P.evaluate(id => Array.from({ length: 30 }, () => sbSuggest('snack', 3)).flat().every(x => x !== id), first));
  check('the never list starts with what you don\'t like', await P.evaluate(() => ['popcorn', 'raisins', 'pomegranate', 'celery', 'persimmon'].every(w => sb().never.includes(w))));
  check('"without raisins" is not blocked, "15 g raisins" is', await P.evaluate(() => !sbBlockedText('Muesli without raisins') && sbBlockedText('15 g raisins') === 'raisins'));
  await P.evaluate(() => { closeSheet(); ui.fold.sbmore = true; render(); }); await P.fill('#sb-never-t', 'Pretzels');
  await P.click('[data-act="sb-never-add"]'); await P.evaluate(() => sbSwapOpen('snack', keyOf(today())));
  check('adding "pretzels" to the never list hides boxes with pretzels', await P.evaluate(() => sb().never.includes('pretzels') && [...document.querySelector('.sb-list').querySelectorAll('.sb-box')].every(b => !/pretzel/i.test(b.textContent))));
  await P.evaluate(() => { while (sheet) closeSheet(); sb().never = sb().never.filter(w => w !== 'pretzels'); sb().like = {}; save(); render(); });

  // 9d. Grams, and changing an amount
  check('slices and Wasa show their grams', await P.evaluate(() => { const t = [...MP_BREAKFAST, ...MP_LUNCH, ...SB_BOXES].flatMap(b => b.parts).map(x => x.t); return t.filter(x => /^\d+ (slices? 30\+ cheese|Wasa|slices? (wholegrain|rye) bread|wholegrain wrap)/.test(x)).every(x => /\d+ g\b/.test(x)); }));
  check('one slice of 30+ cheese is 20 g', await P.evaluate(() => SB_LIB.some(x => x.t === '1 slice 30+ cheese (20 g)' && x.kcal === 55)));
  check('amounts scale text and grams', await P.evaluate(() => sbScale('2 slices 30+ cheese (40 g)', 1.5) === '3 slices 30+ cheese (60 g)' && sbScale('1 pear', .5) === '½ pear' && sbScale('Light cream cheese', 2) === '2× Light cream cheese'));
  await P.evaluate(() => sbEditOpen('breakfast', 'cheese-sw', null));
  const amt = await P.evaluate(() => { const i = sheet.parts.findIndex(x => /cheese/.test(x.t)), k0 = sheet.parts[i].kcal; document.querySelector(`[data-act="sb-ed-amt"][data-i="${i}"][data-v="1"]`).click(); const x = sheet.parts[i]; return { t: x.t, ok: x.kcal === Math.round(k0 * 1.5), total: document.querySelector('.sb-ed-total b').textContent }; });
  check('＋½ makes the cheese 1½× and recalculates the total first', amt.ok && /\(60 g\)/.test(amt.t) && /kcal/.test(amt.total));
  await P.evaluate(() => closeSheet());

  // 9e. Dinner: cooked for 4, 1 or 2 batches, the freezer
  const DN = await P.evaluate(() => {
    const S = sb(), t1 = keyOf(addDays(today(), 1)), t3 = keyOf(addDays(today(), 3)), out = {};
    S.plan = { breakfast: {}, lunch: {}, snack: {}, dinner: { [t1]: 'bolognese' } }; S.packed = {}; S.thawed = {}; S.batch = {}; S.fromFrz = {}; S.stock = {}; save();
    const g = () => sbSchedule().filter(x => x.kind === 'dinner');
    const c = g()[0]; out.cookDay = !!c && c.day === t1; out.cookAt = !!c && c.at === hmBefore(mealDef('dinner').time, 30); out.for4 = !!c && /for 4/.test(c.sub);
    out.shop1 = sbShopNeed([t1]).list.filter(x => /Lean beef mince 600 g/.test(x));
    out.portion = sbOf('dinner', t1).kcal;
    S.batch[t1] = 2; save(); const c2 = g()[0]; out.batchTitle = c2.t; out.shop2 = sbShopNeed([t1]).list.filter(x => /Lean beef mince 600 g/.test(x));
    sbTaskDone(c2.ref); out.stockAfterCook = sbStock('bolognese');
    S.plan.dinner[t3] = 'bolognese'; S.fromFrz[t3] = true; save();
    const th = g().find(x => x.type === 'thaw'); out.thawDay = !!th && th.day === keyOf(addDays(today(), 2)) && th.at === sbEve();
    out.noCook = !g().some(x => x.type === 'make' && x.eat.includes(t3)); out.noShop = !sbShopNeed([t3]).list.some(x => /mince/i.test(x));
    out.free = sbStockFree('bolognese');
    sbTaskDone(th.ref); out.stockAfterThaw = sbStock('bolognese');
    sbTaskUndo(th.ref); out.stockUndo = sbStock('bolognese');
    return out; });
  check('dinner is cooked on the day, starting its cooking time before dinner', DN.cookDay && DN.cookAt);
  check('…for 4, while the calories are your own portion', DN.for4 && DN.portion >= 400 && DN.portion <= 550);
  check('shopping for dinner is for 4', DN.shop1.length === 1 && !/×/.test(DN.shop1[0]));
  check('2 batches: the task says so and the shopping doubles', /× 2 batches/.test(DN.batchTitle) && /\(×2\)/.test(DN.shop2[0]));
  check('ticking off 2 batches puts one dinner in the freezer', DN.stockAfterCook === 1);
  check('from the freezer: a take-out task the evening before', DN.thawDay);
  check('…nothing to cook and nothing to buy that day', DN.noCook && DN.noShop);
  check('…and it counts as planned out of the freezer', DN.free === 0);
  check('taking it out of the freezer lowers the stock, undo puts it back', DN.stockAfterThaw === 0 && DN.stockUndo === 1);
  await P.evaluate(() => { ui.view = 'food'; ui.fdTab = 'prep'; ui.sbKind = 'dinner'; ui.sbCat = {}; ui.sbWeek = sbSunday(today()); ui.sbFor = keyOf(addDays(today(), 1)); ui.sbDayOpen = { ['dinner:' + ui.sbFor]: true }; render(); });
  check('the dinner tab shows the freezer', /In your freezer/.test(await P.textContent('.sb-freezer')) && /Bolognese/.test(await P.textContent('.sb-freezer')));
  await P.evaluate(() => sbSwapOpen('dinner', ui.sbFor));
  check('41 dinners are listed, each with its book page', (await P.$$('.sb-list .sb-box')).length === 41 && (await P.$$('.sb-list .sb-src')).length === 41);
  check('1 or 2 batches can be chosen for a planned dinner', await P.$('.sb-dopts [data-act="sb-batch"][data-v="2"]') !== null);
  await shot(P, 'dinner.png');
  await P.click('.sb-box[data-box="greek-lamb"] [data-act="sb-remove"]');
  check('🗑️ removes a dinner from the list', await P.evaluate(() => sbRemoved('dinner', 'greek-lamb') && !document.querySelector('.sb-list .sb-box[data-box="greek-lamb"]')) && (await P.$$('.sb-list .sb-box')).length === 40);
  check('…and from 🎲', await P.evaluate(() => Array.from({ length: 40 }, () => sbSuggest('dinner', 7)).flat().every(x => x !== 'greek-lamb')));
  await P.evaluate(() => { document.querySelector('.sb-gone').open = true; });
  await P.click('.sb-gone [data-act="sb-restore"][data-v="greek-lamb"]');
  check('↩ brings it back', await P.evaluate(() => !sbRemoved('dinner', 'greek-lamb')) && (await P.$$('.sb-list .sb-box')).length === 41);
  check('the books\' recipes use Lidl/Jumbo products, not Australian brands', await P.evaluate(() => !/Woolworths|Coles|YoPro|Weet-?bix|Simson|Wicked Sister/i.test(JSON.stringify([MP_DINNER, MP_BREAKFAST, MP_LUNCH, SB_BOXES]))));
  check('the planner has a dinner step', await P.evaluate(() => SB_WSTEPS.includes('dinner')));
  await P.evaluate(() => { while (sheet) closeSheet(); const S = sb(); S.plan.dinner = {}; S.stock = {}; S.batch = {}; S.fromFrz = {}; save(); ui.sbKind = 'breakfast'; render(); });

  // 9f. Lunch without real cooking, and filters in Plan my week
  const LU = await P.evaluate(() => {
    const out = {}, fresh = sbClean({});
    out.tidied = SB_LUNCH_COOKED.every(id => fresh.removed['lunch:' + id]) && SB_LUNCH_COOKED.every(id => /pasta|rice|couscous|quinoa|noodle|potato|soup|chili/i.test(JSON.stringify(sbBase('lunch', id))));
    out.left = MP_LUNCH.filter(b => !fresh.removed['lunch:' + b.id]).length;
    out.noCooked = MP_LUNCH.filter(b => !fresh.removed['lunch:' + b.id]).every(b => !/cooked (wholegrain )?pasta|cooked (brown )?rice|couscous|quinoa|wholewheat noodles|instant noodles|chili con carne|boiled baby potatoes/i.test(b.parts.map(x => x.t).join(' ')));
    const back = { ...fresh, removed: { ...fresh.removed } }; delete back.removed['lunch:chili']; out.staysBack = !sbClean(JSON.parse(JSON.stringify(back))).removed['lunch:chili'];
    out.baked = MP_LUNCH.filter(b => b.cat === 'baked').length; out.boxes = MP_LUNCH.filter(b => b.cat === 'box').length;
    return out; });
  check('lunches with pasta, rice, couscous, noodles or potatoes start in 🗑️ Removed', LU.tidied && LU.noCooked);
  check('34 lunches are left: sandwiches, wraps, lunch boxes and bakes', LU.left === 34 && LU.baked >= 5 && LU.boxes >= 4);
  check('a lunch you bring back stays back', LU.staysBack);
  await P.evaluate(() => { const S = sb(); S.removed = sbClean({}).removed; S.like = { 'lunch:tosti': 1 }; save(); sbWeekOpen(); sheet.step = SB_WSTEPS.indexOf('lunch'); renderSheet(); });
  const nAll = (await P.$$('.sb-wopts li')).length;
  check('Plan my week shows filter chips for lunch', (await P.$$('[data-act="sb-wk-cat"]')).length >= 6 && nAll === 34);
  await P.click('[data-act="sb-wk-cat"][data-v="baked"]');
  check('…🧁 Baked ahead shows only bakes', await P.evaluate(() => [...document.querySelectorAll('.sb-wopts li b')].length > 0 && [...document.querySelectorAll('.sb-wopts [data-act="sb-wk-pick"]')].every(x => !x.dataset.v || sbBase('lunch', x.dataset.v).cat === 'baked')) && (await P.$$('.sb-wopts li')).length < nAll);
  await P.click('[data-act="sb-wk-cat"][data-v="fav"]');
  check('…👍 Favourites shows your favourites', (await P.$$('.sb-wopts li')).length === 1);
  await P.click('.sb-wopts [data-act="sb-wk-pick"][data-v="tosti"]');
  check('…and picking from a filtered list works', await P.evaluate(() => Object.values(sb().plan.lunch).includes('tosti')));
  await shot(P, 'plan-week-filter.png');
  await P.evaluate(() => { const S = sb(); S.plan.lunch = {}; S.like = {}; save(); closeSheet(); render(); });

  // 10. Saved, backed up and loaded back
  const rt = await P.evaluate(() => { const tk = keyOf(today()), S = sb(); S.plan.lunch[tk] = 'nicoise'; S.plan.breakfast[tk] = 'por-berry'; S.like = { 'lunch:chili': 1 }; S.wkStyle = { [keyOf(sbSunday(today()))]: 'wed' }; S.set.eve = '19:30'; S.stock = { bolognese: 2 }; S.removed = { 'dinner:chicken-ramen': true }; S.batch = { [tk]: 2 }; save();
    const o = normalize(JSON.parse(JSON.stringify(state))); if (!(o.sb.like['lunch:chili'] === 1 && o.sb.wkStyle[keyOf(sbSunday(today()))] === 'wed' && o.sb.set.eve === '19:30' && o.sb.never.includes('raisins') && o.sb.stock.bolognese === 2 && o.sb.removed['dinner:chicken-ramen'] && o.sb.batch[tk] === 2)) return false; return o.sb.plan.lunch[keyOf(today())] === 'nicoise' && o.sb.plan.breakfast[keyOf(today())] === 'por-berry'; });
  check('plans survive a backup round-trip', rt);
  check('unknown ids are dropped when loading', await P.evaluate(() => Object.keys(sbClean({ plan: { lunch: { '2099-01-01': 'nope', [keyOf(today())]: 'chili' } } }).plan.lunch).length === 1));

  // 11. Recipes
  await P.evaluate(() => { ui.view = 'food'; ui.fdTab = 'prep'; ui.sbKind = 'lunch'; render(); sbSwapOpen('lunch', keyOf(today())); });
  await P.click('[data-box="chili"] [data-act="sb-rec"]');
  check('a recipe opens in a sheet', /Chili con carne/.test(await P.textContent('#sheet, .sheet').catch(() => '')));
  check('the shell caches snack.js', /rhythm-shell-v\d+/.test(fs.readFileSync(path.join(ROOT, 'rhythm/sw.js'), 'utf8')) && /snack\.js/.test(fs.readFileSync(path.join(ROOT, 'rhythm/sw.js'), 'utf8')));
  check('no errors on the page', errs.length === 0 || (console.log(errs), false));
  await br.close(); server.close();
  console.log(fail ? `${fail} failed` : 'all passed'); process.exit(fail ? 1 : 0);
})();
