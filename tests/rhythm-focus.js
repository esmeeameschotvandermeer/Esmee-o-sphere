// Rhythm: help with starting, remembering and sticking to plans. Timers that vibrate, anchors with a
// heads-up, the nudge on opening, just one thing, routine cards, working along, the Plan tab,
// what do I eat now, the hunger check and the look-backs.
// Run from the repository root: node tests/rhythm-focus.js [screenshot folder]   (needs Playwright with Chromium)
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), SHOTS = process.argv[2], TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png' };
const server = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split(/[?#]/)[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f)); });
let fail = 0; const check = (l, c) => { console.log((c ? 'PASS ' : 'FAIL ') + l); if (!c) fail++; };
(async () => {
  await new Promise(r => server.listen(0, r)); const B = `http://localhost:${server.address().port}/rhythm/rhythm.html`;
  const br = await chromium.launch(), ctx = await br.newContext({ viewport: { width: 400, height: 860 }, deviceScaleFactor: SHOTS ? 2 : 1, hasTouch: true });
  // Count vibrations instead of buzzing.
  await ctx.addInitScript(() => { window.__vib = []; navigator.vibrate = p => { window.__vib.push(p); return true; }; });
  const errs = [];
  const boot = async (q = '') => { const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto(B + q); await p.waitForFunction(() => typeof booted !== 'undefined' && booted); await p.waitForTimeout(900); return p; };
  const shot = async (p, n, sel) => { if (!SHOTS) return; await p.waitForTimeout(500); if (sel) await (await p.$(sel)).screenshot({ path: path.join(SHOTS, n) }); else await p.screenshot({ path: path.join(SHOTS, n) }); };
  const home = async p => p.evaluate(() => { if (sheet) closeSheet(); state.settings.introSeen = true; state.ritual = keyOf(today()); save(); ui.view = 'day'; ui.date = today(); render(); });

  let P = await boot();
  await home(P);

  // 1. Today: Pom on top, next up right below, the rest folded
  check('Pom\'s scene is the first thing on Today', await P.evaluate(() => document.querySelector('#main > *').matches('.scene')));
  check('right under Pom: one slim next-up line', await P.evaluate(() => { const s = document.querySelector('#main > .scene'); return s.nextElementSibling && s.nextElementSibling.matches('.fx-nu'); }));
  check('no separate Focus block on Today', await P.$('details[data-fold="fxfocus"]') === null && await P.$('#main .fx-now') === null);
  await P.click('.fx-nu [data-act="fx-focus"]');
  check('tapping Next up opens Focus as a sheet', await P.evaluate(() => sheet && sheet.kind === 'fx-focus'));
  check('Focus holds the now card with just one thing, timer and work along', await P.$('.fx-now [data-act="fx-one"]') !== null && await P.$('.fx-now [data-act="fx-timer"]') !== null && await P.$('.fx-now [data-act="fx-body"]') !== null);
  check('the Plan tab is in the tab bar', await P.$('.tabbar [data-view="plan"]') !== null);
  await P.evaluate(() => { const n = nowMin(), hm = m => pad(Math.floor(((m + 1440) % 1440) / 60)) + ':' + pad(((m + 1440) % 1440) % 60);
    fx().anchors = [{ id: 'a1', t: 'Coffee', ico: '☕', at: hm(n - 30), rt: 'morn', dd: 'all' }, { id: 'a2', t: 'Leave for work', ico: '🚗', at: hm(n + 10), rt: '', dd: 'all' }]; save(); render(); });
  await P.evaluate(() => { closeSheet(); openSheet({ kind: 'fx-focus' }); });
  check('the card shows how long until the next anchor', /10 minutes until Leave for work/.test(await P.textContent('.fx-now')));
  check('next up warns when an anchor is near', /10 min until 🚗 Leave for work/.test(await P.textContent('.fx-nu')));
  check('a shrinking bar shows the time left', await P.$('.fx-now .fx-left i') !== null);
  check('the routine linked to the current anchor can open as cards', await P.$('.fx-now [data-act="fx-cards"][data-k="morn"]') !== null);
  await shot(P, 'today-now.png');

  // 2. The heads-up before an anchor: vibrates and shows a message, once
  await P.evaluate(() => { window.__vib = []; FXL.fired = null; fxWatch(); });
  check('a heads-up comes 10 minutes before an anchor, with a buzz', /In 10 minutes: 🚗 Leave for work/.test(await P.textContent('#toast-root')) && (await P.evaluate(() => window.__vib.length)) === 1);
  await P.evaluate(() => fxWatch());
  check('the heads-up comes only once', (await P.evaluate(() => window.__vib.length)) === 1);
  check('the anchors go into the calendar file, with the heads-up time', await P.evaluate(() => { const s = remindersIcs(); return /In 10 min: Leave for work/.test(s) && /UID:rhythm-fx-a2@/.test(s); }));
  await P.evaluate(() => { fx().anchors[1].dd = 'wk'; });
  check('a weekday anchor repeats on weekdays only', await P.evaluate(() => /BYDAY=MO,TU,WE,TH,FR/.test(remindersIcs())));

  // 3. Timer: start, the bar above the tabs, more time, vibrate at the end
  await P.click('.fx-now [data-act="fx-timer"]');
  check('the timer sheet offers quick lengths', await P.$$eval('.fx-min', b => b.length) === 6);
  await P.fill('#fx-t-label', 'Dishes'); await P.click('[data-act="fx-timer-go"][data-v="5"]');
  check('the running timer shows the red disc', await P.$('#sheet-root .fx-pie.big') !== null);
  await shot(P, 'timer.png');
  await P.click('[data-act="close"]');
  check('the bar above the tabs shows the running timer', /Dishes/.test(await P.textContent('#fx-tbar')) && /left/.test(await P.textContent('#fx-tbar')));
  await shot(P, 'timer-bar.png');
  check('the timer is kept on this phone, so it survives a reload', await P.evaluate(() => JSON.parse(localStorage.getItem('rhythm.focus')).timer.label === 'Dishes'));
  await P.evaluate(() => { window.__vib = []; FXL.timer.end = Date.now() - 10; fxTick(); });
  check('when the time is up the phone vibrates', await P.evaluate(() => window.__vib.some(v => Array.isArray(v) && v.length >= 5)));
  check('and the "time\'s up" sheet opens', /Time's up/.test(await P.textContent('#sheet-title')));
  await P.click('[data-act="fx-timer-more"]');
  check('+5 minutes keeps it going', await P.evaluate(() => fxT() && !fxT().rang && fxT().end > Date.now()));
  await P.click('[data-act="fx-timer-stop"]');
  check('stop removes the timer and the bar', await P.evaluate(() => !fxT()) && (await P.textContent('#fx-tbar')).trim() === '');

  // 4. Plan tab: brain dump, sorting, must at most three, done
  await P.click('.tabbar [data-view="plan"]');
  for (const t of ['Call the dentist', 'Birthday card for mum', 'Pay the bill', 'Hoover', 'Email school']) { await P.fill('#fx-dump', t); await P.press('#fx-dump', 'Enter'); }
  check('the brain dump puts things in the inbox', await P.evaluate(() => fxTodos('inbox').length === 5));
  check('the dump field stays ready for the next one', await P.evaluate(() => document.activeElement && document.activeElement.id === 'fx-dump'));
  const ids = await P.evaluate(() => fxTodos('inbox').map(x => x.id));
  for (let i = 0; i < 4; i++) await P.click(`[data-act="fx-sort"][data-id="${ids[i]}"][data-v="must"]`);
  check('must holds at most three: the fourth goes to could', await P.evaluate(() => fxTodos('today').filter(x => x.b === 'must').length === 3 && fxTodos('today').filter(x => x.b === 'could').length === 1));
  await P.click(`[data-act="fx-sort"][data-id="${ids[4]}"][data-v="tomorrow"]`);
  check('tomorrow moves it to coming up', await P.evaluate(() => fxTodos('later').length === 1));
  await P.fill('#fx-dump', 'Bake cookies'); await P.click('.fx-dump-to [data-act="fx-dump-add"][data-v="bonus"]');
  check('the one brain dump line can put things straight into a bucket for today', await P.evaluate(() => fxTodos('today').some(x => x.b === 'bonus' && x.t === 'Bake cookies')));
  await shot(P, 'plan.png');
  await P.click(`.fx-today [data-act="fx-td-tick"][data-id="${ids[0]}"]`);
  check('ticking a to-do marks it done today', await P.evaluate(id => fxTd(id).done === keyOf(today()), ids[0]));

  // 5. Item sheet: reminder time, then the reminder rings
  await P.click(`.fx-today [data-act="fx-td-open"][data-id="${ids[1]}"]`);
  check('a to-do opens with where and when', await P.$('#fx-it-t') !== null && await P.$('#fx-it-at') !== null);
  { const thu = await P.evaluate(() => keyOf(addDays(today(), 3))); await P.click(`[data-act="fx-it-day"][data-v="${thu}"]`);
    check('…and can be planned for any of the next days', await P.evaluate(([id, d]) => fxTd(id).day === d, [ids[1], thu]));
    await P.click(`[data-act="fx-it-day"][data-v="${await P.evaluate(() => keyOf(today()))}"]`); }
  await P.evaluate(() => { const i = document.getElementById('fx-it-at'); i.value = nowHM(); i.dispatchEvent(new Event('change', { bubbles: true })); });
  check('a reminder time is saved', await P.evaluate(id => fxTd(id).at === nowHM(), ids[1]));
  await P.click('[data-act="close"]');
  await P.evaluate(() => { window.__vib = []; FXL.fired = null; fxWatch(); });
  check('the reminder rings at its time', /⏰ Birthday card for mum/.test(await P.textContent('#toast-root')) && (await P.evaluate(() => window.__vib.length)) >= 1);

  // 6. Move it, don't fail it: yesterday's plan
  await P.evaluate(() => { const y = keyOf(addDays(today(), -1)); fx().todos.push({ id: 'old1', t: 'Sort the post', b: 'must', day: y, mv: 2 }); save(); render(); });
  check('things from before ask where they go now, without blame', await P.$('.fx-old') !== null && !/you failed|missed|overdue/i.test(await P.textContent('.fx-old')));
  check('from before: one tap for Today, the rest behind ⋯', await P.$('.fx-old [data-act="fx-mv"][data-id="old1"][data-v="today"]') !== null && await P.$('.fx-old [data-act="fx-mv"][data-id="old1"][data-v="tomorrow"]') === null);
  await P.click('[data-act="fx-old-more"][data-id="old1"]');
  await P.click('[data-act="fx-mv"][data-id="old1"][data-v="tomorrow"]');
  check('moving it counts as moved, not failed', await P.evaluate(() => fxTd('old1').day === keyOf(addDays(today(), 1)) && fxTd('old1').mv === 3));
  await P.evaluate(() => { fxTd('old1').day = keyOf(addDays(today(), -1)); save(); render(); });
  check('after moving three times, it offers to make it smaller or let it go', /keeps moving/.test(await P.textContent('.fx-old')));
  await P.evaluate(() => { ui.fxOldOpen = { old1: true }; render(); });
  await P.click('[data-act="fx-mv"][data-id="old1"][data-v="go"]');
  check('let it go removes it, with undo', await P.evaluate(() => !fxTd('old1')) && /Undo/.test(await P.textContent('#toast-root')));

  // 7. Just one thing: one item at a time
  await P.evaluate(() => { ui.view = 'day'; ui.fxSkip = []; render(); openSheet({ kind: 'fx-focus' }); });
  check('Focus shows the musts', await P.$$eval('.fx-must .fx-td', r => r.length) === 3);
  await P.click('.fx-now [data-act="fx-one"]');
  const first = await P.textContent('.fx-one-t');
  check('just one thing shows a single item', await P.$$eval('.fx-one-t', e => e.length) === 1);
  await shot(P, 'one-thing.png');
  await P.click('[data-act="fx-one-skip"]');
  check('not now shows the next one instead', (await P.textContent('.fx-one-t')) !== first);
  await P.click('[data-act="fx-one-start"]');
  check('just 5 minutes starts a start timer for this item', await P.evaluate(() => fxT() && fxT().kind === 'start' && fxT().mins === 5));
  const doing = await P.textContent('.fx-one-t');
  await P.click('[data-act="fx-one-done"]');
  check('done marks it and the timer stops', await P.evaluate(() => !fxT()) && (await P.$('.fx-one-t') === null || (await P.textContent('.fx-one-t')) !== doing));
  await P.click('[data-act="close"]');

  // 8. Routine picture cards, with swiping
  await P.evaluate(() => { const d = state.days[keyOf(today())]; if (d) { delete d.morn; delete d.mornNo; } state.settings.routine.morn = ['🪥 Brush teeth', 'Drink a glass of water', 'Get dressed', 'Take my meds']; save(); render(); });
  await P.evaluate(() => fxOpenCards('morn'));
  check('a routine opens as one big card', /Brush teeth/.test(await P.textContent('.fx-card')) && await P.$$eval('.fx-dots button', b => b.length) === 4);
  check('a step that starts with an emoji uses it as its picture', (await P.textContent('.fx-card-e')).trim() === '🪥');
  check('other steps get a picture from their words', await P.evaluate(() => fxIco('Drink a glass of water') === '💧' && fxIco('Take my meds') === '💊'));
  await shot(P, 'routine-card.png');
  await P.click('[data-act="fx-card-done"]');
  check('done ticks the step and shows the next card', await P.evaluate(() => (state.days[keyOf(today())].morn || []).includes('🪥 Brush teeth')) && /Drink a glass of water/.test(await P.textContent('.fx-card')));
  const box = await (await P.$('.fx-card')).boundingBox();
  await P.evaluate(([x, y]) => { const el = document.querySelector('.fx-card'), t = (x2) => [new Touch({ identifier: 1, target: el, clientX: x2, clientY: y })];
    el.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: t(x), changedTouches: t(x) })); document.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: t(x - 120) })); }, [box.x + box.width - 20, box.y + 100]);
  check('swiping left goes to the next card', /Get dressed/.test(await P.textContent('.fx-card')));
  await P.click('[data-act="fx-card-no"]');
  check('not today is an answer too', await P.evaluate(() => (state.days[keyOf(today())].mornNo || []).includes('Get dressed')));
  await P.click('[data-act="fx-card-done"]'); await P.click('[data-act="fx-card-go"][data-d="-1"]').catch(() => {});
  await P.evaluate(() => { sheet.i = 1; renderSheet(); }); await P.click('[data-act="fx-card-done"]');
  check('the end card celebrates', await P.$('.fx-card.end') !== null || /Take my meds/.test(await P.textContent('.fx-card')));
  await P.evaluate(() => closeSheet());

  // 9. Work along (body double): check-ins and the time is kept
  await P.evaluate(() => openSheet({ kind: 'fx-focus' }));
  await P.click('.fx-now [data-act="fx-body"]');
  await P.click('[data-act="fx-body-pick"][data-v="Tidying up"]'); await P.click('[data-act="fx-body-mins"][data-v="15"]');
  await P.click('[data-act="fx-body-start"]');
  check('working along shows Pom and the timer', await P.$('.fx-body-stage.working') !== null && await P.$('#sheet-root .fx-pie') !== null);
  await shot(P, 'work-along.png');
  await P.evaluate(() => { window.__vib = []; FXL.timer.start -= 10.5 * 60000; FXL.timer.end -= 10.5 * 60000; fxTick(); });
  check('after 10 minutes a soft check-in asks if you are still with it', await P.$('.fx-ask') !== null && (await P.evaluate(() => window.__vib.length)) === 1);
  await P.click('[data-act="fx-body-ok"][data-v="back"]');
  await P.evaluate(() => { FXL.timer.end = Date.now() - 1; FXL.timer.start = FXL.timer.end - 15 * 60000; fxTick(); });
  check('at the end, the minutes are kept for the look-back', await P.evaluate(() => fx().sess.some(s => s.t === 'Tidying up' && s.mins === 15)));
  check('and there is a break or another round', await P.$('[data-act="fx-break"]') !== null && await P.$('[data-act="fx-body-again"]') !== null);
  await P.click('[data-act="fx-break"]');
  check('a break is a 5-minute timer', await P.evaluate(() => fxT().kind === 'break' && fxT().mins === 5));
  await P.evaluate(() => { fxTimerStop(); closeSheet(); });

  // 10. The nudge when you open Rhythm: next up says it is still waiting
  await P.evaluate(() => { ui.fxSkip = []; fxMakeNudge(); ui.view = 'day'; render(); });
  check('opening Rhythm shows one thing still waiting, under Pom', await P.$('.fx-nu.still') !== null && /Still waiting/.test(await P.textContent('.fx-nu')));
  await shot(P, 'nudge.png', '.fx-nu');
  // The next two are one tap away, so one thing never blocks the rest.
  const q3 = await P.evaluate(() => fxQueue().slice(0, 3).map(q => q.ref));
  check('Next up says what comes after it', q3.length === 3 && await P.$('.fx-nu [data-act="fx-nu-more"]') !== null && await P.$('.fx-nu-list') === null);
  await P.click('.fx-nu [data-act="fx-nu-more"]');
  check('…and opens the next two, each with done and do now', await P.$$eval('.fx-nu-list li', l => l.length) === 2 && await P.$$eval('.fx-nu-list [data-act="fx-nu-go"]', l => l.length) === 2);
  await P.click(`.fx-nu-list [data-act="fx-nu-go"][data-ref="${q3[2]}"]`);
  check('▶ on the third one makes it the one thing now', await P.evaluate(r => sheet && sheet.kind === 'fx-one' && fxQueue()[0].ref === r, q3[2]));
  await P.evaluate(() => { closeSheet(); ui.fxFront = null; render(); });
  await P.click(`.fx-nu-top [data-act="fx-nu-skip"]`);
  check('↷ moves the first one to the back', await P.evaluate(r => fxQueue()[0].ref !== r && fxQueue().slice(-1)[0].ref === r, q3[0]));
  const q2 = await P.evaluate(() => fxQueue()[0].ref);
  await P.click(`.fx-nu-top [data-act="fx-nu-done"]`);
  check('✓ ticks it off from Today', await P.evaluate(r => !fxQueue().some(q => q.ref === r), q2));
  await P.evaluate(() => { ui.fxSkip = []; ui.nuMore = false; fxMakeNudge(); render(); });
  await P.click('.fx-nu [data-act="fx-one"]'); await P.click('[data-act="fx-one-start"]');
  check('⏱️ 5 min starts on that thing straight away', await P.evaluate(() => fxT() && fxT().kind === 'start' && fxT().ref === fxQueue()[0].ref));
  await P.evaluate(() => { fxTimerStop(); closeSheet(); render(); });
  check('after that it is simply next up again', await P.$('.fx-nu.still') === null && await P.$('.fx-nu') !== null);

  // 11. Food: the hunger check, what do I eat now, a five-minute wait
  await P.evaluate(() => { ui.fxNudge = null; ui.view = 'food'; ui.fdTab = 'day'; render(); });
  check('the Food page asks how hungry you are before eating', await P.$$eval('.fx-hc-b', b => b.length) === 5);
  await P.click('[data-act="fx-hc"][data-v="1"]');
  check('not hungry offers water and a wait, the craving tool, or having it on a plate', await P.$('[data-act="fx-hc-wait"]') !== null && await P.$('[data-act="fx-hc-pause"]') !== null && await P.$('[data-act="fx-hc-plate"]') !== null);
  await shot(P, 'hunger-check.png', '.fx-hc');
  await P.click('[data-act="fx-hc-wait"]');
  check('the wait is a 5-minute timer', await P.evaluate(() => fxT().kind === 'wait' && fxT().mins === 5));
  await P.evaluate(() => { FXL.timer.end = Date.now() - 1; fxTick(); });
  check('after the wait it asks if you still want it', /Still want it/.test(await P.textContent('#sheet-root')));
  await P.click('[data-act="fx-wait-end"][data-v="passed"]');
  check('the answer is kept with the hunger check', await P.evaluate(() => state.days[keyOf(today())].hc.some(h => h.v === 1 && h.then === 'passed')));
  await P.click('[data-act="fx-hc"][data-v="4"]');
  check('very hungry points to food', await P.$('.fx-hc [data-act="fx-eat"]') !== null && /asking for food/.test(await P.textContent('.fx-hc')));
  await P.click('.fx-hc [data-act="fx-eat"]');
  check('what do I eat now shows three levels of effort', await P.$$eval('.fx-eat-r', r => r.length) === 3);
  await shot(P, 'what-to-eat.png');
  const before = await P.textContent('.fx-eat-r');
  await P.click('[data-act="fx-eat-next"][data-v="0"]');
  check('↻ shows another option', (await P.textContent('.fx-eat-r')) !== before);
  await P.click('.fx-easy summary'); await P.fill('#fx-easy-in', 'Toast with peanut butter'); await P.click('[data-act="fx-easy-add"][data-v="0"]');
  check('your own easy meals can be added', await P.evaluate(() => fx().easy.some(e => e.t === 'Toast with peanut butter' && e.e === 0)));
  await P.click('[data-act="fx-eat-go"][data-v="1"]');
  check('picking one offers to log it', /Log it/.test(await P.textContent('#toast-root')));
  await P.click('[data-act="toast-action"]');
  check('log it opens the meal with the food in it', await P.evaluate(() => sheet && sheet.kind === 'meal' && sheet.f.items.length >= 1));
  await P.evaluate(() => closeSheet());

  // 12. Looking back: what helped, shown again on a hard day, and the week
  await P.evaluate(() => { const y = keyOf(addDays(today(), -1)), y2 = keyOf(addDays(today(), -2)); dayOf(y, true).helped = ['A timer', 'Music']; dayOf(y2, true).helped = ['A timer']; save(); });
  check('what helped is counted over the last weeks', await P.evaluate(() => fxHelpedTop()[0] === 'A timer'));
  await P.evaluate(() => { const d = dayOf(keyOf(today()), true); d.enough = true; FXL.memoDone = null; ui.view = 'day'; render(); });
  check('on a hard day, Today shows what helped before', await P.$('.fx-memo') !== null && /A timer/.test(await P.textContent('.fx-memo')));
  check('look back is a fold below the day, saying what waits inside', /what helped before/.test(await P.textContent('details[data-fold="fxlook"] summary')));
  await P.evaluate(() => { const d = state.days[keyOf(today())]; delete d.enough; save(); });
  const wk = await P.evaluate(() => keyOf(addDays(mondayOf(today()), -7)));
  await P.evaluate(w => { openSheet({ kind: 'fx-week', k: w }); }, wk);
  check('the week look-back opens with only what went well', /kindly/.test(await P.textContent('#sheet-title')) && !/you failed|missed/i.test(await P.textContent('#sheet-root')));
  await shot(P, 'week.png');
  await P.click('[data-act="fx-week-pick"][data-v="A 5-minute timer to get started"]');
  await P.click('[data-act="fx-week-save"]:not([data-v])');
  check('the try for next week is saved with that week', await P.evaluate(w => state.weeks[w].tryNext === 'A 5-minute timer to get started' && fx().weekSeen === w, wk));
  check('and shows on Today this week', /This week's try/.test(await P.textContent('#main')));

  // 13. Everything travels in a backup and comes back
  const ok = await P.evaluate(async () => { const o = JSON.parse(JSON.stringify(await buildBackup())), n = normalize(o);
    return n.fx.todos.length === fx().todos.length && n.fx.anchors.length === 2 && n.fx.easy.length === fx().easy.length && n.days[keyOf(today())].hc.length >= 2 && n.fx.sess.length >= 1; });
  check('plan, anchors, easy meals, sessions and hunger checks survive a backup and restore', ok);

  // 14. Shortcuts from the home screen
  const P2 = await boot('?routine=wind');
  check('the evening routine shortcut opens its cards', await P2.evaluate(() => sheet && sheet.kind === 'fx-cards' && sheet.k === 'wind'));
  const P3 = await boot('?dump=1');
  check('the brain dump shortcut opens Plan with the field ready', await P3.evaluate(() => ui.view === 'plan' && document.activeElement && document.activeElement.id === 'fx-dump'));
  const P4 = await boot('?one=1');
  check('the just one thing shortcut opens it', await P4.evaluate(() => sheet && sheet.kind === 'fx-one'));
  const man = JSON.parse(fs.readFileSync(path.join(ROOT, 'rhythm/manifest.json'), 'utf8'));
  check('the manifest has the new shortcuts first', man.shortcuts.slice(0, 4).map(s => s.url).join() === './rhythm.html?one=1,./rhythm.html?routine=morn,./rhythm.html?routine=wind,./rhythm.html?dump=1');
  const sw = fs.readFileSync(path.join(ROOT, 'rhythm/sw.js'), 'utf8');
  check('the service worker keeps focus.js for offline use', sw.includes("'./js/focus.js'"));

  if (SHOTS) { await P.evaluate(() => { ui.view = 'plan'; ui.fold.fxset = true; render(); }); await P.waitForTimeout(300); await (await P.$('details[data-fold=fxset]')).screenshot({ path: path.join(SHOTS, 'anchors.png') }); }
  check('no errors on the page', errs.length === 0); if (errs.length) console.log(errs);
  await br.close(); server.close();
  console.log(fail ? `\n${fail} failed` : '\nAll passed'); process.exit(fail ? 1 : 0);
})();
