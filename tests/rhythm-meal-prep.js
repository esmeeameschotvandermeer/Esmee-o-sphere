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
  const boot = async () => { const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto(B); await p.waitForFunction(() => typeof booted !== 'undefined' && booted); await p.waitForTimeout(900); return p; };
  const shot = async (p, n) => { if (SHOTS) { await p.waitForTimeout(400); await p.screenshot({ path: path.join(SHOTS, n), fullPage: false }); } };
  const P = await boot();
  await P.evaluate(() => { if (sheet) closeSheet(); state.settings.introSeen = true; state.ritual = keyOf(today()); save(); });

  // 1. The options
  const info = await P.evaluate(() => Object.fromEntries(Object.entries(SB_KINDS).map(([k, K]) => [k, { n: K.list.length, ids: new Set(K.list.map(b => b.id)).size, min: Math.min(...K.list.map(b => b.kcal)), max: Math.max(...K.list.map(b => b.kcal)),
    roles: K.list.every(b => k !== 'snack' || ['p', 'f', 's'].every(r => b.parts.filter(x => x.role === r).length === 1)), recipes: K.list.every(b => b.parts.every(x => !x.r || SB_R[x.r])), keeps: K.list.every(b => k === 'snack' || sbKeepDays(b) >= 1) }])));
  check('34 breakfasts, 35 lunches and 25 snack boxes, all different', info.breakfast.n === 34 && info.lunch.n === 35 && info.snack.n === 25 && ['breakfast', 'lunch', 'snack'].every(k => info[k].ids === info[k].n));
  check('breakfasts and lunches are about 400 kcal (360–420)', ['breakfast', 'lunch'].every(k => info[k].min >= 360 && info[k].max <= 420));
  check('every option has a category of its kind', await P.evaluate(() => Object.values(SB_KINDS).every(K => K.list.every(b => K.cats.some(c => c[0] === b.cat)))));
  check('at least 10 no-cooking bread options for breakfast and for lunch', await P.evaluate(() => ['breakfast', 'lunch'].every(k => SB_KINDS[k].list.filter(b => b.cat === 'bread' && b.nc).length >= 10)));
  check('bread is wholegrain (volkoren)', await P.evaluate(() => [...MP_BREAKFAST, ...MP_LUNCH].flatMap(b => b.parts).filter(x => /slices? wholegrain bread/.test(x.t)).every(x => x.buy.some(y => /volkoren/.test(y)))));
  check('bread, rye and Wasa never come plain: there is always something on them', await P.evaluate(() => Object.values(SB_KINDS).every(K => K.list.every(b => !b.parts.some(x => /bread|rye|wasa|krentenbol|pita|crackers/i.test(x.t) && !/muffin|banana bread/i.test(x.t)) || b.parts.some(x => x.role === 't' || /cheese|ham|chicken|kipfilet|egg|tuna|salmon|turkey|mozzarella|hummus|falafel|on the|with the|chickpeas, mashed|peanut butter|jam|cottage/i.test(x.t))))));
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
  check('it switches between breakfast, lunch and snack box', (await P.$$('[data-act="sb-kind"]')).length === 3);
  check('the week strip runs Sunday to Saturday', await P.evaluate(() => { const d = [...document.querySelectorAll('.sb-day small')].map(x => x.textContent); return d.length === 7 && /^Sun/.test(d[0]) && /^Sat/.test(d[6]); }));
  check('34 breakfasts are listed', (await P.$$('.sb-list .sb-box')).length === 34);
  await P.click('[data-act="sb-filter"][data-v="bread"]');
  check('the 🍞 Bread category shows only bread breakfasts', await P.evaluate(() => [...document.querySelectorAll('.sb-box')].every(b => sbBase('breakfast', b.dataset.box).cat === 'bread')) && (await P.$$('.sb-box')).length === 14);
  await P.click('[data-act="sb-filter"][data-v="all"]'); await P.click('[data-act="sb-nc"]');
  check('🚫🍳 No cooking hides everything that needs cooking', await P.evaluate(() => [...document.querySelectorAll('.sb-box')].every(b => sbBase('breakfast', b.dataset.box).nc)) && (await P.$$('.sb-box')).length === 21);
  await P.click('[data-act="sb-nc"]');
  await shot(P, 'prep-breakfast.png');

  // 3. "Every day until Saturday": picked on a Tuesday, fills Tuesday to Saturday
  const fill = await P.evaluate(() => { const tue = sbSunday(today()); const t = keyOf(addDays(tue, 2)); return sbUntilSat(t).map(k => parseKey(k).getDay()); });
  check('from Tuesday, the whole week runs to and including Saturday', JSON.stringify(fill) === '[2,3,4,5,6]');
  check('from Sunday it covers the full 7 days', await P.evaluate(() => sbUntilSat(keyOf(sbSunday(today()))).length === 7));
  const tues = await P.evaluate(() => keyOf(addDays(sbSunday(today()), 2)));
  await P.click(`[data-act="sb-for"][data-v="${tues}"]`);
  await P.click('[data-box="por-berry"] [data-act="sb-pick-wk"]');
  check('picking for the week fills Tuesday to Saturday, not Sunday or Monday', await P.evaluate(t => { const p = sb().plan.breakfast, s = sbSunday(today()); return [0, 1].every(i => !p[keyOf(addDays(s, i))]) && [2, 3, 4, 5, 6].every(i => p[keyOf(addDays(s, i))] === 'por-berry'); }, tues));
  check('the week strip shows it on those days', (await P.$$('.sb-day span')).filter(Boolean).length === 7 && await P.evaluate(() => [...document.querySelectorAll('.sb-day span')].filter(x => x.textContent === '🫐').length === 5));
  // A single day
  await P.evaluate(() => { ui.sbKind = 'lunch'; ui.sbFor = keyOf(today()); render(); });
  await P.click('[data-box="burrito-bowl"] [data-act="sb-pick"]');
  check('picking one lunch for today only sets today', await P.evaluate(() => sb().plan.lunch[keyOf(today())] === 'burrito-bowl' && Object.keys(sb().plan.lunch).length === 1));
  await P.evaluate(() => { ui.sbKind = 'snack'; ui.sbFor = keyOf(today()); render(); });
  await P.click('[data-box="pudding-apple"] [data-act="sb-pick"]');
  check('a snack box for today too', await P.evaluate(() => sb().plan.snack[keyOf(today())] === 'pudding-apple'));
  await P.click('[data-act="sb-filter"][data-v="wp"]');
  check('the 📦 Keeps a week filter shows only boxes that keep a week', await P.evaluate(() => [...document.querySelectorAll('.sb-box')].every(b => sbBox(b.dataset.box).wp)));
  await shot(P, 'prep-snack.png');
  // Random fill
  await P.evaluate(() => { ui.sbKind = 'lunch'; render(); });
  await P.click('[data-act="sb-random"]');
  check('🎲 fills the open days from today with different lunches', await P.evaluate(() => { const tk = keyOf(today()), ks = sbWeekDays().map(keyOf).filter(k => k >= tk), p = sb().plan.lunch; return ks.every(k => p[k]) && new Set(ks.map(k => p[k])).size === ks.length; }));

  // 4. Prep list and shopping
  check('the prep list shows the planned days', await P.$('.sb-prep') !== null);
  check('it tells you to make breakfast and lunch 1 or 2 days ahead', /1 or 2 days ahead/.test(await P.textContent('.card:has(.sb-prep)')));
  const n0 = await P.evaluate(() => state.shop.manual.length);
  await P.click('[data-act="sb-shop"]');
  check('the shopping goes to the shopping list', await P.evaluate(n => state.shop.manual.length > n && state.shop.manual.some(m => /Oats/.test(m.t)), n0));
  const n1 = await P.evaluate(() => state.shop.manual.length);
  await P.click('[data-act="sb-shop"]');
  check('adding again does not double things', await P.evaluate(n => state.shop.manual.length === n, n1));

  // 5. Making ahead: what to make today, grouped while it keeps
  const B1 = await P.evaluate(() => { const s = sbSunday(today()); sb().plan.breakfast = {}; for (let i = 1; i <= 6; i++) sb().plan.breakfast[keyOf(addDays(s, i))] = 'por-berry';
    return sbBatches(keyOf(s)).filter(b => b.kind === 'breakfast').map(b => ({ eat: b.eat.length, make: parseKey(b.eat[0]).getDay() })); });
  check('the same breakfast 6 days in a row is made in batches of 2 (it keeps 2 days)', B1.length === 3 && B1.every(b => b.eat === 2));
  const lateMake = await P.evaluate(() => { const tk = keyOf(today()); sb().plan.breakfast = { [tk]: 'egg-muffins' }; return sbBatches().find(b => b.kind === 'breakfast').make === tk; });
  check('something planned for today that wasn\'t made yet shows up to make today', lateMake);
  // Put a lunch on tomorrow: today's task is to make it
  await P.evaluate(() => { const tk = keyOf(today()), tm = keyOf(addDays(today(), 1)); sb().plan = { breakfast: { [tk]: 'por-berry' }, lunch: { [tm]: 'chili' }, snack: { [tk]: 'pudding-apple' } }; sb().packed = {}; sb().eaten = {}; save(); });
  const tasks = await P.evaluate(() => { const t = sbTasksToday(); return { make: t.make.map(b => b.t), eat: t.eat.map(x => x.kind) }; });
  check('today: make tomorrow\'s chili', tasks.make.some(t => /^Make chili con carne with rice for tomorrow/.test(t)));
  check('today: eat breakfast and the snack box', tasks.eat.includes('breakfast') && tasks.eat.includes('snack'));

  // 6. The Plan tab
  await P.evaluate(() => { ui.view = 'plan'; render(); });
  check('the Plan tab has a Food prep today card', await P.$('.sb-plan') !== null);
  check('it lists making the chili', /Make chili con carne/.test(await P.textContent('.sb-plan')));
  await shot(P, 'plan-food.png');
  await P.click(`.sb-plan [data-act="sb-task"][data-v="mk:lunch:${await P.evaluate(() => keyOf(addDays(today(), 1)))}"]`);
  check('ticking it marks it made in the prep list too', await P.evaluate(() => sb().packed['lunch:' + keyOf(addDays(today(), 1))] === true));

  // 7. Next up: the meal shows up from 30 minutes before its time
  const q = await P.evaluate(() => { const tk = keyOf(today()); sb().plan.lunch[keyOf(addDays(today(), 2))] = 'mezze'; sb().packed = {};
    // Move breakfast time to just after now, then to two hours later (only when that stays on today).
    const bf = state.settings.meals.find(m => m.id === 'breakfast'), was = bf.time, hm = m => pad(Math.floor(m / 60)) + ':' + pad(m % 60), n = nowMin();
    bf.time = hm(Math.min(n + 10, 1439)); const a = fxQueue().map(x => x.ref);
    bf.time = hm(Math.min(n + 120, 1439)); const b = n + 120 <= 1439 ? fxQueue().map(x => x.ref) : []; bf.time = was; return { a, b, tk }; });
  check('Next up shows breakfast near breakfast time', q.a.includes('ea:breakfast:' + q.tk));
  check('but not two hours before', !q.b.includes('ea:breakfast:' + q.tk));
  check('making food for later is in the queue too', q.a.some(r => r.startsWith('mk:')));

  // 8. Eating: breakfast logs with its foods; the snack box covers all snack moments
  await P.evaluate(() => { const tk = keyOf(today()), d = state.days[tk]; if (d) delete d.meals; state.settings.meals.forEach(m => { if (['morning', 'afternoon', 'evening'].includes(m.id)) m.on = true; }); save(); ui.view = 'food'; ui.fdTab = 'day'; ui.date = today(); render(); });
  check('the Food day shows today\'s prepped food', await P.$('.sb-today [data-act="sb-eat"][data-kind="breakfast"]') !== null);
  await P.click('.sb-today [data-act="sb-eat"][data-kind="breakfast"]');
  check('✓ Eaten logs breakfast with its foods', await P.evaluate(() => { const e = state.days[keyOf(today())].meals.breakfast; return e && e.items.length === 5 && /Berry porridge/.test(e.note); }));
  await P.click('.sb-today [data-act="sb-eat"][data-kind="snack"]');
  const sn = await P.evaluate(() => { const m = state.days[keyOf(today())].meals; return ['morning', 'afternoon', 'evening'].map(s => m[s] ? m[s].items.length : -1); });
  check('the snack box fills all three snack moments', sn.every(x => x >= 0));
  check('its foods are counted once, in the first snack moment', sn[0] === 3 && sn[1] === 0 && sn[2] === 0);
  await shot(P, 'food-today.png');
  await P.click('.sb-today [data-act="sb-uneat"][data-kind="snack"]');
  check('undo clears all three snack moments again', await P.evaluate(() => { const m = (state.days[keyOf(today())] || {}).meals || {}; return !m.morning && !m.afternoon && !m.evening && !!m.breakfast; }));
  // Ticking the lunch in "Your rhythm" uses the plan
  await P.evaluate(() => { sb().plan.lunch[keyOf(today())] = 'nicoise'; save(); ui.view = 'day'; render(); });
  check('"Your rhythm" shows the planned lunch on the open meal', await P.evaluate(() => /Niçoise salad/.test(rhythmCard(state.days[keyOf(today())] || {}, true))));
  await P.evaluate(() => { const b = document.createElement('button'); b.dataset.act = 'tick'; b.dataset.slot = 'lunch'; document.body.appendChild(b); b.click(); b.remove(); });
  check('ticking lunch off logs the planned meal with its foods', await P.evaluate(() => { const e = state.days[keyOf(today())].meals.lunch; return e && e.items.length === 5 && sbEaten('lunch', keyOf(today())); }));

  // 9. Change a box: exchange, see the new total first, then once or always
  await P.evaluate(() => { const tk = keyOf(today()), tm = keyOf(addDays(today(), 1)), yd = keyOf(addDays(today(), -1)); sb().plan.snack = { [yd]: 'pudding-apple', [tk]: 'pudding-apple', [tm]: 'pudding-apple' }; sb().custom.snack = {}; sb().dayEdit = {}; save(); ui.view = 'food'; ui.fdTab = 'prep'; ui.sbKind = 'snack'; ui.sbCat = {}; ui.sbNc = false; ui.sbFor = tk; render(); });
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
  check('the box says it is your version', /your version/.test(await P.textContent('[data-box="pudding-apple"]')));
  check('the shopping includes your own item', await P.evaluate(() => sbShopNeed([keyOf(addDays(today(), 1))]).list.some(t => /Bounty/.test(t))));
  await P.evaluate(() => sbEditOpen('snack', 'pudding-apple', null));
  await P.click('[data-act="sb-ed-reset"]');
  check('↩ back to the original undoes "always"', await P.evaluate(() => sbItem('snack', 'pudding-apple').kcal === 330 && !sbItem('snack', 'pudding-apple').edited));
  check('changes survive a backup round-trip', await P.evaluate(() => { sb().custom.lunch.chili = [{ role: 'p', t: 'Veggie chili', kcal: 250, buy: [], r: null }]; const o = normalize(JSON.parse(JSON.stringify(state))); const ok = o.sb.custom.lunch.chili[0].t === 'Veggie chili'; delete sb().custom.lunch.chili; return ok && o.sb.dayEdit['snack:' + keyOf(today())].parts[1].t === '1 pear'; }));
  check('old plans with renamed options keep working', await P.evaluate(() => sbClean({ plan: { breakfast: { [keyOf(today())]: 'oats-berry' }, snack: { [keyOf(today())]: 'skyr-popcorn' } } }).plan.breakfast[keyOf(today())] === 'por-berry'));

  // 10. Saved, backed up and loaded back
  const rt = await P.evaluate(() => { const o = normalize(JSON.parse(JSON.stringify(state))); return o.sb.plan.lunch[keyOf(today())] === 'nicoise' && o.sb.plan.breakfast[keyOf(today())] === 'por-berry'; });
  check('plans survive a backup round-trip', rt);
  check('unknown ids are dropped when loading', await P.evaluate(() => Object.keys(sbClean({ plan: { lunch: { '2099-01-01': 'nope', [keyOf(today())]: 'chili' } } }).plan.lunch).length === 1));

  // 11. Recipes
  await P.evaluate(() => { ui.view = 'food'; ui.fdTab = 'prep'; ui.sbKind = 'lunch'; render(); });
  await P.click('[data-box="chili"] [data-act="sb-rec"]');
  check('a recipe opens in a sheet', /Chili con carne/.test(await P.textContent('#sheet, .sheet').catch(() => '')));
  check('the shell caches snack.js (v92)', /rhythm-shell-v92/.test(fs.readFileSync(path.join(ROOT, 'rhythm/sw.js'), 'utf8')) && /snack\.js/.test(fs.readFileSync(path.join(ROOT, 'rhythm/sw.js'), 'utf8')));
  check('no errors on the page', errs.length === 0 || (console.log(errs), false));
  await br.close(); server.close();
  console.log(fail ? `${fail} failed` : 'all passed'); process.exit(fail ? 1 : 0);
})();
