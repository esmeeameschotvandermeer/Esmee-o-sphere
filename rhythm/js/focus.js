'use strict';
/* ---------- Focus: help with starting, remembering and sticking to plans ----------
   Timers that vibrate, anchors in your day with a heads-up before each one, a gentle nudge when you
   open Rhythm, "just one thing", routines as picture cards, working along with Pom (body double),
   the Plan tab (brain dump inbox, must / could / bonus, move it instead of failing it), easy food
   choices, a hunger check before eating, and kind look-backs (what helped, your week in 3 minutes).

   Where things are kept:
   - Your plan, anchors, easy meals and timer choices live in state.fx; hunger checks (day.hc) and
     what helped (day.helped) live in your days. All of it travels in every backup.
   - The running timer and which reminders already rang belong to this phone only: "rhythm.focus"
     in localStorage. */

const FX_B = ['must', 'could', 'bonus'];
const FX_BL = { must: '🎯 Must', could: '👍 Could', bonus: '✨ Bonus' };
const FX_MUST_MAX = 3;
const FX_TIERS = [[0, '😌', 'No effort'], [1, '⏱️', 'About 5 minutes'], [2, '🍳', 'Real cooking']];
const FX_EASY = [['Yoghurt with fruit', 0], ['Bread with cheese and cucumber', 0], ['A banana and a handful of nuts', 0], ['Crackers with hummus', 0],
  ['Eggs on toast', 1], ['Wrap with hummus and veg', 1], ['Oats with milk and fruit', 1], ['Soup from a carton with bread', 1],
  ['Pasta with pesto and peas', 2], ['Omelette with vegetables', 2]];
const FX_HUNGER = [[1, '🙂', 'Not hungry'], [2, '🤏', 'A little'], [3, '🍽️', 'Hungry'], [4, '😩', 'Very hungry'], [5, '🆘', 'Starving']];
const FX_HELP = ['A timer', 'Doing it right away', 'Someone with me', 'Fewer plans', 'Laid things out the night before', 'Good sleep', 'Eating regularly', 'Moving my body', 'Music', 'Writing it down', 'Taking breaks', 'Saying no to something'];
const FX_TRY = ['Lay out tomorrow the night before', 'A 5-minute timer to get started', 'Work along with Pom once a day', 'At most 3 musts a day', 'A brain dump before bed'];
const FX_POM_TASKS = ['knitting a tiny scarf', 'sorting buttons by colour', 'watering the nook plants', 'untangling a ball of yarn', 'reading a storybook', 'folding little blankets'];
const FX_BODY_TASKS = ['Tidying up', 'Paperwork or emails', 'Cooking', 'Crafting', 'Laundry', 'Studying or reading'];
const FX_MINS = [2, 5, 10, 15, 25, 45];
const FX_ICO = [[/teeth|tooth|floss/i, '🪥'], [/phone|screen/i, '📵'], [/water|drink/i, '💧'], [/breakfast|lunch|dinner|meal|snack|\beat/i, '🥣'], [/daylight|curtain|sun/i, '☀️'],
  [/dim|light/i, '💡'], [/walk/i, '🚶'], [/shower|bath/i, '🚿'], [/read|book/i, '📖'], [/stretch|yoga/i, '🧘'], [/cloth|dress/i, '👕'], [/med|pill|vitamin/i, '💊'],
  [/snooz|alarm|up at|wake|get up/i, '⏰'], [/bed|sleep/i, '🛏️'], [/tidy|clean|dish/i, '🧽'], [/bag|keys|pack/i, '🎒'], [/plan|list|write/i, '📝'], [/call|mail|message|text/i, '📞'],
  [/shop|groceries/i, '🛒'], [/laundry|wash/i, '🧺'], [/cook/i, '🍳'], [/craft|knit|crochet|sew/i, '🧶'], [/calm|breath/i, '🌬️'], [/kid|school/i, '🏫']];
const FX_EMOJI = /^\s*(\p{Extended_Pictographic}\uFE0F?(\u200D\p{Extended_Pictographic}\uFE0F?)*)\s*/u;
const fxIco = (t, def = '✨') => { const m = FX_EMOJI.exec(t || ''); if (m) return m[1]; const f = FX_ICO.find(([re]) => re.test(t || '')); return f ? f[1] : def; };
const fxText = t => String(t || '').replace(FX_EMOJI, '') || t;

/* ---- Your data: state.fx, checked the same way as everything else on start and after a restore ---- */
function fxClean(f) {
  f = isObj(f) ? f : {};
  const o = {};
  o.todos = (Array.isArray(f.todos) ? f.todos : []).map(x => {
    if (!isObj(x)) return null; const t = str(x.t, 140); if (!t) return null;
    const y = { id: str(x.id, 40) || uid(), t };
    if (FX_B.includes(x.b)) y.b = x.b; if (isKey(x.day)) y.day = x.day; if (isKey(x.done)) y.done = x.done; if (isHM(x.at)) y.at = x.at;
    const mv = clampInt(x.mv, 1, 99); if (mv) y.mv = mv;
    return y;
  }).filter(Boolean).slice(-400);
  o.anchors = Array.isArray(f.anchors) ? f.anchors.map(a => isObj(a) && str(a.t, 40) ? { id: str(a.id, 40) || uid(), t: str(a.t, 40), ico: giftCut(a.ico, 4) || '📍', at: isHM(a.at) ? a.at : null, rt: ['morn', 'wind'].includes(a.rt) ? a.rt : '', dd: ['all', 'wk', 'we'].includes(a.dd) ? a.dd : 'all' } : null).filter(Boolean).slice(0, 12) : null;
  o.easy = Array.isArray(f.easy) ? f.easy.map(e => isObj(e) && str(e.t, 80) ? { id: str(e.id, 40) || uid(), t: str(e.t, 80), e: clampInt(e.e, 0, 2) ?? 0 } : null).filter(Boolean).slice(0, 40) : null;
  o.sess = (Array.isArray(f.sess) ? f.sess : []).filter(s => isObj(s) && isKey(s.k)).map(s => ({ id: str(s.id, 40) || uid(), k: s.k, t: str(s.t, 80), mins: clampInt(s.mins, 1, 240) || 1 })).slice(-300);
  const s = isObj(f.set) ? f.set : {};
  o.set = { vib: s.vib !== false, awake: s.awake !== false, warn: [0, 5, 10, 15, 30].includes(+s.warn) ? +s.warn : 10 };
  if (isKey(f.weekSeen)) o.weekSeen = f.weekSeen;
  // Done to-dos are kept for two months, for the look-backs.
  const old = keyOf(addDays(today(), -60)); o.todos = o.todos.filter(x => !x.done || x.done >= old);
  return o;
}
// A day's hunger checks and what helped.
function fxDayClean(dd, o) {
  const hc = (Array.isArray(dd.hc) ? dd.hc : []).filter(isObj).map(h => { const v = clampInt(h.v, 1, 5); if (!v) return null; const x = { id: str(h.id, 40) || uid(), at: isHM(h.at) ? h.at : null, v }; if (['eat', 'wait', 'pause', 'plate', 'passed'].includes(h.then)) x.then = h.then; return x; }).filter(Boolean).slice(0, 30);
  if (hc.length) o.hc = hc;
  const he = Array.isArray(dd.helped) ? [...new Set(dd.helped.map(x => str(x, 60)).filter(Boolean))].slice(0, 8) : [];
  if (he.length) o.helped = he;
}
const fx = () => state.fx || (state.fx = fxClean(null));

/* ---- This phone only: the running timer and which reminders already rang ---- */
const FXL_KEY = 'rhythm.focus';
const FXL = (() => { try { const o = JSON.parse(localStorage.getItem(FXL_KEY) || '{}'); return o && typeof o === 'object' ? o : {}; } catch (_) { return {}; } })();
const fxlSave = () => { try { localStorage.setItem(FXL_KEY, JSON.stringify(FXL)); } catch (_) {} };
const fxRedraw = () => { if (sheet) { sheet.keepScroll = true; renderSheet(); } render(); };
const fxSheetRedraw = () => { if (sheet) { sheet.keepScroll = true; renderSheet(); } };

/* ================= Vibration, notifications, keeping the screen on ================= */
const fxVib = p => { if (fx().set.vib && navigator.vibrate) { try { navigator.vibrate(p); } catch (_) {} } };
async function fxNotify(title, body, tag) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  const opt = { body, tag, icon: 'icon-v2-192.png', badge: 'icon-v2-192.png', vibrate: fx().set.vib ? [300, 150, 300, 150, 600] : [], requireInteraction: true, data: { url: './rhythm.html' } };
  try { const r = navigator.serviceWorker && await Promise.race([navigator.serviceWorker.ready, new Promise(res => setTimeout(() => res(null), 1500))]); if (r) return r.showNotification(title, opt); } catch (_) {}
  try { new Notification(title, opt); } catch (_) {}
}
let fxLock = null;
async function fxAwake(on) {
  try {
    if (on && fx().set.awake && 'wakeLock' in navigator && !document.hidden) { if (!fxLock) { fxLock = await navigator.wakeLock.request('screen'); fxLock.addEventListener('release', () => { fxLock = null; }); } }
    else if (!on && fxLock) { const l = fxLock; fxLock = null; await l.release(); }
  } catch (_) { fxLock = null; }
}

/* ================= The timer (3, 7) ================= */
// One timer at a time. It keeps running when you leave the page, and the bar above the tabs shows it everywhere.
const fxClock = ms => { const s = Math.ceil(ms / 1000); return `${Math.floor(s / 60)}:${pad(s % 60)}`; };
const fxT = () => FXL.timer || null;
let fxIv = null;
function fxTimerStart(mins, label, opt = {}) {
  const now = Date.now();
  if (FXL.timer && FXL.timer.kind === 'body') fxLogBody(FXL.timer);
  FXL.timer = { label: str(label, 80) || 'Timer', ico: opt.ico || '⏱️', kind: opt.kind || 'focus', ref: opt.ref || null, hc: opt.hc || null, mins, start: now, end: now + mins * 60000, chk: 0 };
  fxlSave(); fxAwake(true); fxLoop(); fxBar(); fxVib(40);
}
function fxTimerAdd(m) { const T = fxT(); if (!T) return; T.end = Math.max(Date.now(), T.end) + m * 60000; T.mins += m; T.rang = false; fxlSave(); fxAwake(true); fxLoop(); fxBar(); }
function fxTimerStop() { const T = fxT(); if (T && T.kind === 'body') fxLogBody(T); delete FXL.timer; fxlSave(); fxAwake(false); fxBar(); }
// Time worked along with Pom, for the look-backs. Only counted once, and only from 5 minutes.
function fxLogBody(T) {
  if (T.logged) return; const mins = Math.round((Math.min(Date.now(), T.end) - T.start) / 60000); if (mins < 5) return;
  T.logged = true; fxlSave(); fx().sess.push({ id: uid(), k: keyOf(today()), t: T.label, mins }); save();
}
function fxLoop() { if (fxIv) return; fxIv = setInterval(fxTick, 1000); fxTick(); }
function fxTick() {
  const T = fxT(); if (!T) { clearInterval(fxIv); fxIv = null; return; }
  const now = Date.now(), left = Math.max(0, T.end - now), p = T.end > T.start ? left / (T.end - T.start) : 0;
  document.querySelectorAll('[data-fx-left]').forEach(e => { e.textContent = left ? fxClock(left) : '0:00'; });
  document.querySelectorAll('[data-fx-pie]').forEach(e => e.style.setProperty('--p', p.toFixed(4)));
  // Working along: a soft check-in every 10 minutes.
  if (T.kind === 'body' && left > 60000) { const n = Math.floor((now - T.start) / 600000); if (n > (T.chk || 0)) { T.chk = n; fxlSave(); fxVib([60, 80, 60]); if (sheet && sheet.kind === 'fx-body') { sheet.ask = true; fxSheetRedraw(); } } }
  if (!left && !T.rang) fxRing();
}
function fxRing() {
  const T = fxT(); if (!T) return;
  T.rang = true; fxlSave(); fxVib([400, 150, 400, 150, 800]);
  if (T.kind === 'body') fxLogBody(T);
  if (document.hidden) fxNotify(`⏰ ${T.label}`, T.kind === 'wait' ? 'Five minutes passed. Still want it?' : 'Your timer is done. Tap to go back to Rhythm.', 'rhythm-fx-timer');
  else fxShowDone();
  fxBar();
}
function fxShowDone() {
  if (sheet && sheet.kind === 'fx-done') return;
  if (sheet && !String(sheet.kind).startsWith('fx-')) { toast(`⏰ Time's up: ${fxT().label}`, { label: 'Open', fn: () => { closeSheet(); openSheet({ kind: 'fx-done' }); } }); return; }
  openSheet({ kind: 'fx-done' });
}
// The bar above the tabs: what's running and how much is left. Tap it to open the timer.
function fxBar() {
  let el = document.getElementById('fx-tbar');
  if (!el) { el = document.createElement('div'); el.id = 'fx-tbar'; document.body.appendChild(el); }
  const T = fxT();
  document.body.classList.toggle('fx-has-bar', !!T);
  if (!T) { el.innerHTML = ''; return; }
  el.innerHTML = `<div class="fx-tbar ${T.rang ? 'rang' : ''}"><button class="fx-tbar-main" data-act="fx-timer-open"><span class="fx-pie sm" data-fx-pie style="--p:1"></span><span class="fx-tbar-t"><b>${esc(T.ico)} ${esc(T.label)}</b><small>${T.rang ? 'Time\'s up · tap' : '<span data-fx-left></span> left'}</small></span></button><button class="fx-tbar-x" data-act="fx-timer-stop" aria-label="Stop the timer">×</button></div>`;
  fxTick();
}
function fxPie(T, size) {
  return `<div class="fx-pie-wrap"><div class="fx-pie ${size || ''}" data-fx-pie style="--p:1"></div><div class="fx-pie-mid"><b data-fx-left>${T ? fxClock(Math.max(0, T.end - Date.now())) : ''}</b></div></div>`;
}
function fxTimerSheet() {
  const T = fxT();
  if (T) return [`${esc(T.ico)} ${esc(T.label)}`, `${fxPie(T, 'big')}<p class="fx-mid-line">${T.kind === 'start' ? 'Starting is the hard part, and you did it. After the timer you may stop.' : T.kind === 'wait' ? 'Drink a glass of water. Then see how you feel.' : 'The red part is the time that is left.'}</p>`,
    `<button class="btn" data-act="fx-timer-add" data-v="5">+5 min</button>${T.ref ? '<button class="btn" data-act="fx-timer-done">✓ Done</button>' : ''}<span class="spacer"></span><button class="btn soft" data-act="fx-timer-stop">Stop</button>`];
  return ['⏱️ Timer', `<div class="field"><label for="fx-t-label">What are you doing? <small class="muted">(optional)</small></label><input class="input" id="fx-t-label" maxlength="80" value="${esc(sheet.label || '')}" placeholder="Dishes, a call, getting dressed…"></div>
    <p class="lab muted" style="margin:10px 0 6px;font-weight:700;font-size:13px">How long?</p><div class="fx-mins">${FX_MINS.map(m => `<button class="fx-min" data-act="fx-timer-go" data-v="${m}"><b>${m}</b><small>min</small></button>`).join('')}</div>
    <p class="hint">${fx().set.vib ? 'Your phone vibrates when the time is up.' : 'Vibration is off in Plan › Anchors &amp; timers.'} ${fx().set.awake ? 'The screen stays on while it runs.' : ''}</p>`, ''];
}
function fxDoneSheet() {
  const T = fxT(); if (!T) return ['⏰ Timer', '<p class="lead">No timer is running.</p>', '<span class="spacer"></span><button class="btn primary" data-act="close">Close</button>'];
  const L = esc(T.label);
  if (T.kind === 'start') return ['🎉 You started', `<p class="lead">${L}: ${plural(T.mins, 'minute')} done. Starting was the hard part. Keep going, or stop here: both count.</p>`,
    `${T.ref ? '<button class="btn primary" data-act="fx-timer-done">✓ It\'s done</button>' : ''}<button class="btn" data-act="fx-timer-more" data-v="10">+10 minutes</button><span class="spacer"></span><button class="btn soft" data-act="fx-timer-stop">Stop here</button>`];
  if (T.kind === 'body') return [`🎉 ${plural(T.mins, 'minute')} together`, `<div class="fx-body-stage">${pomOn() ? pomSvg(96, 'joy') : '<span class="fx-big">🎉</span>'}</div><p class="lead">You worked on <b>${L}</b> for ${plural(T.mins, 'minute')}${pomOn() ? ` with ${esc(pomName())}` : ''}. That counts.</p>`,
    `${T.ref ? '<button class="btn primary" data-act="fx-timer-done">✓ Task done</button>' : ''}<button class="btn" data-act="fx-body-again">Another round</button><button class="btn" data-act="fx-break">☕ 5-minute break</button><span class="spacer"></span><button class="btn soft" data-act="fx-timer-stop">Close</button>`];
  if (T.kind === 'wait') return ['⏳ Five minutes passed', '<p class="lead">How is the urge now? Whatever you choose is okay.</p>',
    '<button class="btn primary" data-act="fx-wait-end" data-v="plate">🍽️ Still want it: on a plate, sitting down</button><button class="btn" data-act="fx-wait-end" data-v="passed">🌊 It passed</button>'];
  if (T.kind === 'break') return ['☕ Break is over', '<p class="lead">Ready for another round? No pressure.</p>', '<button class="btn primary" data-act="fx-body-again">Back to it</button><span class="spacer"></span><button class="btn soft" data-act="fx-timer-stop">Done for now</button>'];
  return [`⏰ Time's up`, `<p class="lead">${L}</p>`, `${T.ref ? '<button class="btn primary" data-act="fx-timer-done">✓ Done</button>' : ''}<button class="btn" data-act="fx-timer-more" data-v="5">+5 minutes</button><span class="spacer"></span><button class="btn soft" data-act="fx-timer-stop">Stop</button>`];
}

/* ================= Anchors and heads-ups (6, 20) ================= */
// Anchors are moments your day already has ("after coffee", "kids in bed"). A time is optional:
// with one, Rhythm shows how long until the next anchor and gives a heads-up before it.
function fxDefAnchors() {
  const W = state.settings.windDown, din = mealDef('dinner');
  return [{ id: 'a-up', t: 'Get up', ico: '☀️', at: W.wake, rt: 'morn', dd: 'all' }, { id: 'a-dinner', t: 'Dinner', ico: '🍽️', at: din ? din.time : '18:30', rt: '', dd: 'all' },
    { id: 'a-wind', t: 'Wind down', ico: '🌙', at: hmBefore(W.bed, W.win), rt: 'wind', dd: 'all' }, { id: 'a-bed', t: 'Bedtime', ico: '🛏️', at: W.bed, rt: '', dd: 'all' }];
}
const fxAnchorsAll = () => fx().anchors || fxDefAnchors();
const fxAnchorsMine = () => { const F = fx(); if (!F.anchors) F.anchors = fxDefAnchors().map(a => ({ ...a })); return F.anchors; };
function fxToday(dt = new Date()) { const we = [0, 6].includes(dt.getDay()); return fxAnchorsAll().filter(a => isHM(a.at) && (a.dd === 'all' || (a.dd === 'we') === we)).sort((a, b) => toMin(a.at) - toMin(b.at)); }
function fxBlock() { const L = fxToday(), now = nowMin(); let prev = null, next = null; for (const a of L) { if (toMin(a.at) <= now) prev = a; else { next = a; break; } } return { prev, next, now }; }
// Runs every half minute while Rhythm is open (and as often as the phone allows in the background).
function fxWatch() {
  if (!booted || storeLocked) return;
  const k = keyOf(today()), now = nowMin(), F = FXL.fired && FXL.fired.k === k ? FXL.fired : (FXL.fired = { k, ids: [] }), warn = fx().set.warn;
  const fire = (id, at, title, body, open) => {
    if (F.ids.includes(id) || now < at || now > at + 20) return;
    F.ids.push(id); fxlSave(); fxVib([200, 120, 200]);
    if (document.hidden) fxNotify(title, body, 'rhythm-fx-' + id); else toast(title, open ? { label: 'Open', fn: open } : null);
  };
  for (const a of fxToday()) { const m = toMin(a.at); if (warn) fire('w-' + a.id, m - warn, `⏳ In ${warn} minutes: ${a.ico} ${a.t}`, a.rt ? `Then your ${RT_NAME[a.rt]}. Time to start wrapping up.` : 'Time to start wrapping up what you are doing.', a.rt ? () => fxOpenCards(a.rt) : null); }
  if (typeof sbWatch === 'function') sbWatch(fire, warn);
  for (const x of fxTodos('today')) if (x.at && !x.done) { const m = toMin(x.at); if (warn) fire('tw-' + x.id, m - warn, `⏳ In ${warn} minutes: ${x.t}`, 'A heads-up from your plan.'); fire('t-' + x.id, m, `⏰ ${x.t}`, 'From your plan in Rhythm.', () => fxOpenOne()); }
}
// The same anchors as calendar events, for alarms that ring even when Rhythm is closed.
function fxIcs(ev) {
  const warn = fx().set.warn || 0, out = [];
  for (const a of fxAnchorsAll()) if (isHM(a.at)) out.push(...ev('fx-' + a.id, hmBefore(a.at, warn), warn ? `⏳ In ${warn} min: ${fxText(a.t)}` : `${fxText(a.t)}`, a.rt ? `Then your ${RT_NAME[a.rt]}. Open Rhythm for the cards.` : 'A heads-up from Rhythm.', a.dd));
  return out;
}

/* ================= What's next: one queue for "just one thing" and the nudge (1, 8) ================= */
function fxQueue() {
  const k = keyOf(today()), d = state.days[k] || {}, S = state.settings, hr = new Date().getHours(), out = [], { prev } = fxBlock();
  const kinds = [];
  if (prev && prev.rt) kinds.push(prev.rt);
  if (hr >= 4 && hr < 12) kinds.push('morn');
  if (nowMin() >= (toMin(hmBefore(S.windDown.bed, S.windDown.win)) ?? 1320) - 30 || hr < 4) kinds.push('wind');
  for (const kind of [...new Set(kinds)]) { const L = S.routine[kind], on = d[kind] || [], no = d[RT_NO[kind]] || [];
    L.forEach((w, i) => { if (!on.includes(w) && !no.includes(w)) out.push({ ref: `rt:${kind}:${i}`, t: fxText(w), ico: fxIco(w), src: `${kind === 'morn' ? '🌅 Morning' : '🌙 Evening'} routine · step ${i + 1} of ${L.length}`, kind, i }); }); }
  const food = sbTasksToday();
  // Food with a time comes first when it's near: meals from 30 minutes before, prep moments from 10 minutes before.
  for (const x of [...food.eat, ...food.make].filter(y => y.due && y.at).sort((a, b) => a.at.localeCompare(b.at))) out.push({ ref: x.ref, t: x.t, ico: x.ico, src: `🍳 Food · ${x.type === 'eat' ? 'around' : 'at'} ${x.at}` });
  for (const b of FX_B) {
    for (const x of fxTodos('today').filter(y => y.b === b && !y.done)) out.push({ ref: 'td:' + x.id, t: fxText(x.t), ico: fxIco(x.t, '📌'), src: `${FX_BL[b]} today${x.at ? ` · ⏰ ${x.at}` : ''}`, id: x.id });
    // Making food for the next days comes right after the musts.
    if (b === 'must') for (const m of food.make.filter(y => y.at == null)) out.push({ ref: m.ref, t: m.t, ico: m.ico, src: '🍳 Food · as soon as you can' });
    // Today's move from the plan comes after the musts.
    if (b === 'must' && typeof mvQueueItem === 'function') { const mv = mvQueueItem(); if (mv) out.push(mv); }
  }
  const skip = ui.fxSkip || [], L = [...out.filter(q => !skip.includes(q.ref)), ...out.filter(q => skip.includes(q.ref))];
  // One you picked from the Next up list goes first.
  const fi = ui.fxFront ? L.findIndex(q => q.ref === ui.fxFront) : -1; if (fi > 0) L.unshift(L.splice(fi, 1)[0]);
  return L;
}
function fxRefText(ref) { const q = fxQueue().find(x => x.ref === ref); if (q) return q.t; const [ty, a, b] = String(ref || '').split(':'); if (ty === 'td') { const x = fxTd(a); return x ? x.t : ''; } if (ty === 'rt') return state.settings.routine[a] ? state.settings.routine[a][+b] || '' : ''; return ''; }
function fxRefDone(ref) {
  const [ty, a, b] = String(ref || '').split(':');
  if (ty === 'rt') { const d = dayOf(keyOf(today()), true), w = (state.settings.routine[a] || [])[+b]; if (w && !(d[a] || []).includes(w)) rtMark(a, +b); }
  else if (ty === 'ea' || ty === 'mk' || ty === 'th') sbTaskDone(ref);
  else if (ty === 'td') { const x = fxTd(a); if (x && !x.done) { x.done = keyOf(today()); save(); fxCheer(x); } }
  else if (ty === 'mv') mvLogPlan(a);
  ui.fxSkip = (ui.fxSkip || []).filter(r => r !== ref);
}
// A small nudge when you open Rhythm: only the single most useful thing, never a list of what's missed.
function fxMakeNudge() {
  const k = keyOf(today()), no = FXL.nudgeNo && FXL.nudgeNo.k === k ? FXL.nudgeNo.refs : [];
  const q = fxQueue().find(x => !no.includes(x.ref)); ui.fxNudge = q ? { ref: q.ref, t: q.t, ico: q.ico } : null;
}
/* ================= Today: next up under Pom, then Focus and Look back as folds ================= */
// One slim line right under Pom: the single next thing, and a heads-up when an anchor is near.
function fxNextUp() {
  const Q = fxQueue(), q = Q[0], { next, now } = fxBlock(), n = ui.fxNudge, still = q && n && n.ref === q.ref;
  const gap = m => m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ' ' + (m % 60) : ''}` : `${m} min`, heads = next ? `${gap(toMin(next.at) - now)} until ${next.ico} ${fxText(next.t)}` : '';
  if (!q) return `<section class="card fx-nu empty"><div class="fx-nu-top"><button class="fx-nu-open" data-act="fx-focus" aria-label="Open Focus"><span class="fx-nu-i">🌿</span><span class="fx-nu-t"><small>Next up</small><b>Nothing waiting right now</b>${heads ? `<small class="fx-nu-h">⏳ ${esc(heads)}</small>` : ''}</span></button><button class="btn sm" data-act="nav" data-view="plan">📋 Plan</button></div></section>`;
  const more = Q.slice(1, 3), open = !!ui.nuMore;
  const btns = x => `<button class="fx-nu-b" data-act="fx-nu-done" data-ref="${esc(x.ref)}" aria-label="Done: ${esc(x.t)}">✓</button>`;
  const row = x => `<li><span class="fx-nu-mi">${esc(x.ico)}</span><span class="fx-nu-mt">${esc(x.t)}</span>${btns(x)}<button class="fx-nu-b go" data-act="fx-nu-go" data-ref="${esc(x.ref)}" aria-label="Do this one now: ${esc(x.t)}">▶</button></li>`;
  return `<section class="card fx-nu ${still ? 'still' : ''}"><div class="fx-nu-top"><button class="fx-nu-open" data-act="fx-focus" aria-label="Open Focus: timer, work along, anchors"><span class="fx-nu-i">${esc(q.ico)}</span><span class="fx-nu-t"><small>${still ? '⏳ Still waiting' : 'Next up'}</small><b>${esc(q.t)}</b>${heads ? `<small class="fx-nu-h">⏳ ${esc(heads)}</small>` : ''}</span></button>
    ${btns(q)}<button class="fx-nu-b" data-act="fx-nu-skip" data-ref="${esc(q.ref)}" aria-label="Not now: ${esc(q.t)}">↷</button><button class="btn primary sm" data-act="fx-one" aria-label="Do it: ${esc(q.t)}">▶ Do it</button></div>
    ${more.length ? `<button class="fx-nu-more" data-act="fx-nu-more" aria-expanded="${open}"><span>then: ${more.map(x => esc(x.t)).join(' · ')}</span><span>${open ? '▴' : '▾'}</span></button>${open ? `<ul class="fx-nu-list">${more.map(row).join('')}</ul>` : ''}` : ''}</section>`;
}
// Look back: a fold, closed at first; Rhythm remembers how you left it (see the toggle listener below).
function fxLookFold() {
  // Letters from Pom live here too, with everything else that looks back.
  const wk = typeof letterWeek === 'function' ? letterWeek() : null, mlk = typeof letterMonth === 'function' ? letterMonth() : null;
  const pn = pomOn() ? esc(pomName()) : '', lr = (act, k, ico, t, sub) => `<button class="fx-letter" data-act="${act}" data-k="${k}"><span>${ico}</span><span><b>${t}</b><small>${sub}</small></span><span class="dsf-a">›</span></button>`;
  const newL = [wk && state.letterSeen !== wk ? lr('letter', wk, '✉️', pn ? `A letter from ${pn}` : 'Your week', 'three things noticed about your week') : '', mlk && state.monthLetterSeen !== mlk ? lr('mletter', mlk, '📜', pn ? `A month letter from ${pn}` : 'Your month in a letter', `a look back at ${esc(dfmt(parseKey(mlk + '-01'), { month: 'long' }))}`) : ''].filter(Boolean);
  const body = newL.join('') + fxLookCards(); if (!body) return '';
  const st = [newL.length ? `✉️ ${newL.length} new` : '', /fx-week-c/.test(body) ? '🗓️ your week is ready' : '', /fx-memo/.test(body) ? '💡 what helped before' : '', /fx-help/.test(body) ? '🌟 what helped today?' : '', /fx-try/.test(body) ? '🎯 this week\'s try' : ''].filter(Boolean).join(' · ');
  return fold('fxlook', '🌟 Look back', st, body, false);
}
function fxNowCard() {
  const { prev, next, now } = fxBlock(), k = keyOf(today()), d = state.days[k] || {};
  let blk = '';
  if (next) {
    const left = toMin(next.at) - now, from = prev ? toMin(prev.at) : Math.min(toMin(next.at) - 60, now), span = Math.max(1, toMin(next.at) - from), p = Math.max(0, Math.min(1, left / span));
    blk = `<div class="fx-blk"><span class="fx-blk-i" aria-hidden="true">${esc(next.ico)}</span><div><small>${prev ? `Now · after ${esc(prev.ico)} ${esc(fxText(prev.t))}` : 'Coming up'}</small><b>${esc(fmtGap(left))} until ${esc(fxText(next.t))}</b></div><span class="fx-blk-at">${next.at}</span></div>
      <div class="fx-left" role="img" aria-label="${Math.round(p * 100)}% of this part of the day is left"><i style="width:${(p * 100).toFixed(1)}%"></i></div>`;
  } else if (prev) blk = `<div class="fx-blk"><span class="fx-blk-i" aria-hidden="true">${esc(prev.ico)}</span><div><small>Now</small><b>After ${esc(fxText(prev.t))}</b></div></div>`;
  const rk = prev && prev.rt && !rtAnswered(k, prev.rt) ? prev.rt : (new Date().getHours() < 12 && !rtAnswered(k, 'morn') ? 'morn' : null);
  const rt = rk ? (() => { const s = rtStat(d, rk); return `<button class="fx-rt" data-act="fx-cards" data-k="${rk}"><span>${rk === 'morn' ? '🌅' : '🌙'}</span><span><b>${rk === 'morn' ? 'Morning' : 'Evening'} routine</b><small>${s.done} of ${s.tot} done · open as picture cards</small></span><span class="dsf-a">›</span></button>`; })() : '';
  return `<section class="card fx-now">${blk}${rt}<div class="fx-go"><button class="btn primary" data-act="fx-one">▶️ Just one thing</button><button class="btn" data-act="fx-timer">⏱️ Timer</button><button class="btn" data-act="fx-body">🧶 Work along</button></div>
    ${fx().anchors ? '' : '<button class="link-btn fx-setup" data-act="fx-anchors">📍 Set the anchors of your day</button>'}</section>`;
}
function fxMustCard() {
  const L = fxTodos('today').filter(x => x.b === 'must'), old = fxTodos('old').length;
  if (!L.length && !old) return '';
  const left = L.filter(x => !x.done).length;
  return `<section class="card fx-must"><h2>🎯 Today's musts <small>${L.length ? (left ? `${left} to go` : 'all done 🎉') : ''}</small></h2>${L.length ? `<ul class="fx-list">${L.map(fxRow).join('')}</ul>` : ''}
    ${old ? `<button class="link-btn" data-act="nav" data-view="plan">${plural(old, 'thing')} from before to move along ›</button>` : ''}</section>`;
}

/* ================= Just one thing (1) ================= */
function fxOpenOne() { if (sheet) closeSheet(); openSheet({ kind: 'fx-one' }); }
function fxOneSheet() {
  const q = fxQueue(), cur = q[0], T = fxT();
  if (!cur) return ['▶️ Just one thing', `<div class="fx-one empty"><span class="fx-big">🌿</span><p class="lead">Nothing is waiting right now. Enjoy the space.</p>${fxHelpedHint()}</div>`,
    '<button class="btn" data-act="fx-dump-go">🧠 Brain dump</button><span class="spacer"></span><button class="btn primary" data-act="close">Close</button>'];
  const running = T && T.ref === cur.ref;
  return ['▶️ Just one thing', `<div class="fx-one"><span class="fx-big">${esc(cur.ico)}</span><b class="fx-one-t">${esc(cur.t)}</b><small class="muted">${esc(cur.src)}</small>
    ${running ? fxPie(T) : ''}${cur.play ? `<button class="btn primary block" data-act="cm-start" data-v="mv:${cur.play}">▶ Start with ${pomOn() ? esc(pomName()) : 'guidance'}</button>` : ''}<button class="btn ${cur.play ? '' : 'primary'} block fx-one-done" data-act="fx-one-done">✓ Done</button>
    <div class="btn-row center">${running ? '' : '<button class="btn" data-act="fx-one-start">⏱️ Just 5 minutes</button>'}<button class="btn" data-act="fx-one-skip">↷ Not now</button>${cur.kind ? '<button class="btn soft" data-act="fx-one-no">Not today</button>' : ''}</div>
    <p class="hint center">${q.length > 1 ? `${q.length - 1} more after this. You only see one at a time.` : 'This is the last one for now.'}</p></div>`, ''];
}

/* ================= Routines as picture cards (5) ================= */
function fxOpenCards(k) {
  if (sheet) closeSheet();
  const d = state.days[keyOf(today())] || {}, L = state.settings.routine[k] || [], on = d[k] || [], no = d[RT_NO[k]] || [];
  const i = L.findIndex(w => !on.includes(w) && !no.includes(w));
  openSheet({ kind: 'fx-cards', k, i: i < 0 ? L.length : i });
}
function fxCardsSheet() {
  const k = sheet.k, L = state.settings.routine[k] || [], d = state.days[keyOf(today())] || {}, on = d[k] || [], no = d[RT_NO[k]] || [], title = k === 'morn' ? '🌅 Morning routine' : '🌙 Evening routine';
  const dots = `<div class="fx-dots">${L.map((w, j) => `<button class="${j === sheet.i ? 'on' : ''} ${on.includes(w) ? 'done' : no.includes(w) ? 'no' : ''}" data-act="fx-card-to" data-v="${j}" aria-label="Step ${j + 1}"></button>`).join('')}</div>`;
  if (sheet.i >= L.length) {
    const s = rtStat(d, k);
    return [title, `<div class="fx-card end"><span class="fx-big">${s.done === s.tot ? '🎉' : '🌿'}</span><b>${s.done === s.tot ? 'All done!' : `${s.done} of ${s.tot} done`}</b><small>${s.open ? `${s.open} still open. Swipe back to them, or leave them.` : 'Lovely. That is your routine for today.'}</small></div>${dots}`,
      `<button class="btn" data-act="fx-card-go" data-d="-1">‹ Back</button><span class="spacer"></span><button class="btn primary" data-act="close">Close</button>`];
  }
  const w = L[sheet.i], st = on.includes(w) ? 'done' : no.includes(w) ? 'no' : '';
  return [title, `<div class="fx-card ${st}" data-fx-swipe><span class="fx-card-e">${esc(fxIco(w))}</span><b>${esc(fxText(w))}</b><small>Step ${sheet.i + 1} of ${L.length}${st === 'done' ? ' · ✓ done' : st === 'no' ? ' · not today' : ''}</small></div>${dots}
    <div class="fx-card-nav"><button class="fx-arrow" data-act="fx-card-go" data-d="-1" aria-label="Previous" ${sheet.i ? '' : 'disabled'}>‹</button><button class="btn primary fx-card-done" data-act="fx-card-done">${st === 'done' ? '✓ Done · next' : '✓ Done'}</button><button class="fx-arrow" data-act="fx-card-go" data-d="1" aria-label="Next">›</button></div>
    <div class="btn-row center"><button class="btn sm" data-act="fx-card-timer">⏱️ 5 minutes</button><button class="btn sm soft" data-act="fx-card-no">${st === 'no' ? 'Undo not today' : 'Not today'}</button></div>
    <p class="hint center">Swipe to move between cards. Start a step with an emoji (like 🪥) to pick its picture.</p>`, ''];
}
// The next step that is still open, after the one on screen.
function fxCardNext() { const k = sheet.k, L = state.settings.routine[k] || [], d = state.days[keyOf(today())] || {}, on = d[k] || [], no = d[RT_NO[k]] || [];
  for (let j = sheet.i + 1; j < L.length; j++) if (!on.includes(L[j]) && !no.includes(L[j])) return j;
  const first = L.findIndex(w => !on.includes(w) && !no.includes(w)); return first >= 0 && first !== sheet.i ? first : L.length; }

/* ================= Working along with Pom: body double (4) ================= */
function fxBodySheet() {
  const T = fxT(), n = pomOn() ? esc(pomName()) : 'Your buddy';
  if (T && (T.kind === 'body' || T.kind === 'break')) {
    const task = FX_POM_TASKS[Math.floor(hash01(T.start + '', 7) * FX_POM_TASKS.length)];
    return [T.kind === 'break' ? '☕ Break' : `🧶 Working along`, `<div class="fx-body-stage working">${pomOn() ? pomSvg(110, '') : '<span class="fx-big">🧶</span>'}</div>
      <p class="fx-mid-line">${T.kind === 'break' ? 'Stretch, drink something, look out of the window.' : `You: <b>${esc(T.label)}</b>. ${n} is ${task} right next to you.`}</p>${fxPie(T)}
      ${sheet.ask ? `<div class="fx-ask"><b>Still with it?</b><div class="btn-row center"><button class="btn sm primary" data-act="fx-body-ok">👍 Still going</button><button class="btn sm" data-act="fx-body-ok" data-v="back">I drifted, back to it</button></div></div>` : ''}`,
      `<button class="btn" data-act="fx-timer-add" data-v="5">+5 min</button>${T.ref ? '<button class="btn" data-act="fx-timer-done">✓ Task done</button>' : ''}<span class="spacer"></span><button class="btn soft" data-act="fx-timer-stop">Stop</button>`];
  }
  const tasks = fxTodos('today').filter(x => !x.done).slice(0, 6), pick = sheet.pick || '', mins = sheet.mins || 25;
  return ['🧶 Work along', `<p class="lead">Some things are easier when someone is doing their own thing next to you. ${n} keeps you company, checks in every 10 minutes and the phone vibrates at the end.</p>
    <p class="fx-lab">What are you doing?</p><div class="chips">${tasks.map(x => `<button class="chip ${sheet.ref === 'td:' + x.id ? 'on' : ''}" data-act="fx-body-pick" data-v="${esc(x.t)}" data-ref="td:${x.id}">📌 ${esc(x.t)}</button>`).join('')}${FX_BODY_TASKS.filter(t => !tasks.some(x => x.t.trim().toLowerCase() === t.toLowerCase())).map(t => `<button class="chip ${pick === t && !sheet.ref ? 'on' : ''}" data-act="fx-body-pick" data-v="${esc(t)}">${esc(t)}</button>`).join('')}</div>
    <input class="input" id="fx-body-in" maxlength="80" placeholder="Or type it" value="${esc(sheet.ref ? '' : pick && !FX_BODY_TASKS.includes(pick) ? pick : '')}" style="margin-top:8px">
    <p class="fx-lab">How long?</p><div class="chips">${[10, 15, 25, 45, 60].map(m => `<button class="chip ${mins === m ? 'on' : ''}" data-act="fx-body-mins" data-v="${m}">${m} min</button>`).join('')}</div>`,
    '<span class="spacer"></span><button class="btn primary" data-act="fx-body-start">Start together</button>'];
}

/* ================= The Plan tab: brain dump, must / could / bonus, move it (17, 18, 19) ================= */
const fxTd = id => fx().todos.find(x => x.id === id);
function fxTodos(scope) {
  const k = keyOf(today()), L = fx().todos;
  if (scope === 'today') return L.filter(x => x.b && x.day === k && (!x.done || x.done === k));
  if (scope === 'old') return L.filter(x => x.b && x.day && x.day < k && !x.done);
  if (scope === 'inbox') return L.filter(x => !x.b && !x.done);
  if (scope === 'later') return L.filter(x => x.b && x.day && x.day > k && !x.done).sort((a, b) => a.day.localeCompare(b.day));
  if (scope === 'done') return L.filter(x => x.done === k);
  return L;
}
const fxMustsOn = day => fx().todos.filter(x => x.b === 'must' && x.day === day && !x.done).length;
// Put a to-do in a bucket on a day. Must holds at most 3: a fourth lands in Could, with a kind word.
function fxPlace(x, b, day) {
  if (b === 'must' && !(x.b === 'must' && x.day === day) && fxMustsOn(day) >= FX_MUST_MAX) { b = 'could'; toast(`Must is full (${FX_MUST_MAX}). Put in Could: the rest can wait.`); }
  x.b = b; x.day = day; delete x.done;
}
function fxAddTodo(t, b) {
  t = str(t, 140); if (!t) return null;
  const x = { id: uid(), t }; if (b) fxPlace(x, b, keyOf(today()));
  fx().todos.push(x); save(); return x;
}
function fxCheer(x) {
  const L = fxTodos('today').filter(y => y.b === 'must');
  if (x && x.b === 'must' && L.length && L.every(y => y.done)) { fxVib([60, 60, 60, 60, 120]); toast('🎉 All your musts are done. Everything else is bonus.'); }
  else toast(`✓ ${x ? x.t : 'Done'}`, x ? { label: 'Undo', fn: () => { delete x.done; save(); fxRedraw(); } } : null);
}
function fxRow(x) {
  const meta = [x.at ? `⏰ ${x.at}` : '', x.mv ? `moved ${x.mv}×` : ''].filter(Boolean).join(' · ');
  return `<li class="fx-td ${x.done ? 'done' : ''}"><button class="fx-tick" data-act="fx-td-tick" data-id="${x.id}" aria-pressed="${!!x.done}" aria-label="${x.done ? 'Not done' : 'Done'}: ${esc(x.t)}">${x.done ? '✓' : ''}</button>
    <button class="fx-td-t" data-act="fx-td-open" data-id="${x.id}">${esc(x.t)}${meta ? `<small>${esc(meta)}</small>` : ''}</button>${x.done ? '' : `<button class="fx-td-go" data-act="fx-td-start" data-id="${x.id}" aria-label="Start 5 minutes on ${esc(x.t)}">⏱️</button>`}</li>`;
}
function renderPlan() {
  const k = keyOf(today()), today_ = fxTodos('today'), inbox = fxTodos('inbox'), old = fxTodos('old'), later = fxTodos('later'), done = fxTodos('done').filter(x => !today_.includes(x));
  // One slim line to get things out of your head: the inbox by default, or straight into today.
  let h = `<section class="card fx-dump slim"><div class="inline"><input class="input" id="fx-dump" maxlength="140" placeholder="🧠 Brain dump: call the dentist…" enterkeyhint="send" autocomplete="off" aria-label="Brain dump"><button class="btn primary" data-act="fx-dump-add">📥 Inbox</button></div>
    <div class="fx-dump-to"><small>or today:</small>${FX_B.map(b => `<button class="chip" data-act="fx-dump-add" data-v="${b}">${FX_BL[b]}</button>`).join('')}</div></section>`;
  // Plans from before: one row each, Today with one tap, the rest behind ⋯.
  if (old.length) { ui.fxOldOpen = ui.fxOldOpen || {};
    h += `<section class="card fx-old"><h2>🌀 From before <small>moving is fine</small>${old.length > 1 ? '<button class="btn sm" data-act="fx-mv-all">All to today</button>' : ''}</h2>
    <ul class="fx-list">${old.map(x => { const o = !!ui.fxOldOpen[x.id]; return `<li class="fx-old-r ${o ? 'open' : ''}"><div class="fx-old-m"><div><b>${esc(x.t)}</b><small>${esc(FX_BL[x.b])} · ${esc(dfmt(parseKey(x.day), { weekday: 'long' }))}${(x.mv || 0) >= 3 ? ' · keeps moving: make it smaller, ask for help, or let it go' : ''}</small></div><button class="btn sm primary" data-act="fx-mv" data-id="${x.id}" data-v="today">Today</button><button class="btn sm soft fx-more" data-act="fx-old-more" data-id="${x.id}" aria-expanded="${o}" aria-label="More choices">⋯</button></div>
      ${o ? `<div class="btn-row"><button class="btn sm" data-act="fx-mv" data-id="${x.id}" data-v="tomorrow">🌅 Tomorrow</button><button class="btn sm" data-act="fx-mv" data-id="${x.id}" data-v="inbox">📥 Inbox</button><button class="btn sm soft" data-act="fx-mv" data-id="${x.id}" data-v="go">Let it go</button></div>` : ''}</li>`; }).join('')}</ul></section>`; }
  const must = today_.filter(x => x.b === 'must'), mleft = must.filter(x => !x.done).length;
  h += `<section class="card fx-today"><h2>📋 Today <small>${today_.length ? `${today_.filter(x => x.done).length} of ${today_.length} done` : 'nothing planned, and that is fine'}</small></h2>
    ${FX_B.map(b => { const L = today_.filter(x => x.b === b); return `<div class="fx-bucket ${b}"><h3>${FX_BL[b]} ${b === 'must' ? `<small>${mleft}/${FX_MUST_MAX} · at most 3</small>` : b === 'could' ? '<small>if there is time</small>' : '<small>a treat if it happens</small>'}</h3>
      ${L.length ? `<ul class="fx-list">${L.map(fxRow).join('')}</ul>` : `<p class="fx-empty">${b === 'must' ? 'Pick at most three things that really matter today.' : 'Nothing here.'}</p>`}
</div>`; }).join('')}
    ${sbPlanBucket()}
    ${today_.some(x => !x.done) ? '<div class="btn-row" style="margin-top:10px"><button class="btn primary" data-act="fx-one">▶️ Just one thing</button><button class="btn" data-act="fx-body">🧶 Work along</button></div>' : ''}</section>`;
  h += sbDayCard();
  h += `<section class="card fx-inbox"><h2>📥 Inbox <small>${inbox.length ? plural(inbox.length, 'thing') : 'empty'}</small></h2>${inbox.length ? `<ul class="fx-list">${inbox.map(x => `<li class="fx-in-r"><button class="fx-td-t" data-act="fx-td-open" data-id="${x.id}">${esc(x.t)}</button>
      <div class="fx-sort">${FX_B.map(b => `<button class="chip" data-act="fx-sort" data-id="${x.id}" data-v="${b}" aria-label="${FX_BL[b]} today">${FX_BL[b]}</button>`).join('')}<button class="chip" data-act="fx-sort" data-id="${x.id}" data-v="tomorrow">🌅 Tomorrow</button></div></li>`).join('')}</ul>` : '<p class="fx-empty">All sorted. Anything new goes in the brain dump line at the top.</p>'}</section>`;
  if (later.length) h += `<section class="card"><h2>🗓️ Coming up</h2><ul class="fx-list">${later.map(x => `<li class="fx-td"><span class="fx-day">${esc(dfmt(parseKey(x.day), { weekday: 'short' }))}</span><button class="fx-td-t" data-act="fx-td-open" data-id="${x.id}">${esc(x.t)}<small>${esc(FX_BL[x.b])}</small></button></li>`).join('')}</ul></section>`;
  if (done.length) h += `<section class="card"><h2>✓ Also done today</h2><ul class="fx-list">${done.map(fxRow).join('')}</ul></section>`;
  h += fxSettingsCard();
  return h;
}
function fxItemSheet() {
  const x = fxTd(sheet.id); if (!x) return ['To-do', '<p class="muted">This one is gone.</p>', ''];
  const k = keyOf(today()), where = !x.b ? 'inbox' : x.b;
  return ['📌 To-do', `<div class="field"><label for="fx-it-t">What</label><input class="input" id="fx-it-t" data-fx-it="t" maxlength="140" value="${esc(x.t)}"></div>
    <p class="fx-lab">Where</p><div class="chips">${FX_B.map(b => `<button class="chip ${where === b ? 'on' : ''}" data-act="fx-it-b" data-v="${b}">${FX_BL[b]}</button>`).join('')}<button class="chip ${where === 'inbox' ? 'on' : ''}" data-act="fx-it-b" data-v="inbox">📥 Inbox</button></div>
    <p class="fx-lab">When</p><div class="chips fx-days">${Array.from({ length: 9 }, (_, i) => { const dt = addDays(today(), i), dk = keyOf(dt); return `<button class="chip ${x.b && x.day === dk ? 'on' : ''}" data-act="fx-it-day" data-v="${dk}">${i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : esc(dfmt(dt, { weekday: 'short', day: 'numeric' }))}</button>`; }).join('')}</div>
    <div class="field" style="margin-top:12px"><label for="fx-it-at">Remind me at <small class="muted">(optional, with a heads-up before)</small></label><div class="inline"><input class="input" type="time" id="fx-it-at" data-fx-it="at" value="${x.at || ''}">${x.at ? '<button class="btn sm soft" data-act="fx-it-noat">No reminder</button>' : ''}</div></div>`,
    `${x.b && !x.done ? '<button class="btn" data-act="fx-it-mv" data-v="tomorrow">🌅 Tomorrow</button>' : ''}<button class="btn soft" data-act="fx-it-mv" data-v="go">Let it go</button><span class="spacer"></span><button class="btn primary" data-act="close">Done</button>`];
}
function fxMove(x, v) {
  const k = keyOf(today()), tm = keyOf(addDays(today(), 1)), prev = JSON.stringify(fx().todos);
  if (v === 'go') { fx().todos = fx().todos.filter(y => y !== x); save(); toast('Let go. That\'s allowed.', { label: 'Undo', fn: () => { fx().todos = JSON.parse(prev); save(); fxRedraw(); } }); return; }
  if (v === 'inbox') { delete x.b; delete x.day; }
  else { const to = v === 'today' ? k : tm; if (x.b && x.day && x.day !== to) x.mv = (x.mv || 0) + 1; fxPlace(x, x.b || 'could', to); }
  save();
}

/* ---- Anchors & timers (settings, on the Plan tab) ---- */
function fxSettingsCard() {
  const F = fx(), A = fxAnchorsAll(), notif = typeof remOn === 'function' && remOn();
  const sel = (id, f, v, opts) => `<select class="input fx-sel" data-fx-an="${f}" data-id="${id}">${opts.map(([o, l]) => `<option value="${o}" ${v === o ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
  return fold('fxset', '📍 Anchors &amp; timers', `${plural(A.filter(a => a.at).length, 'anchor')}${F.set.warn ? ` · heads-up ${F.set.warn} min` : ''}`, `<div class="fx-set">
    <p class="hint" style="margin:0 0 8px">Anchors are moments your day already has: getting up, the school run, dinner, kids in bed. Give one a rough time and Rhythm shows how long until it, and gives a heads-up before. Link a routine to open it as cards.</p>
    <div class="fx-anchors">${A.map(a => `<div class="fx-an"><input class="input fx-an-i" data-fx-an="ico" data-id="${a.id}" value="${esc(a.ico)}" maxlength="4" aria-label="Emoji"><input class="input" data-fx-an="t" data-id="${a.id}" value="${esc(a.t)}" maxlength="40" aria-label="Name">
      <input class="input fx-an-at" type="time" data-fx-an="at" data-id="${a.id}" value="${a.at || ''}" aria-label="Rough time">${sel(a.id, 'rt', a.rt, [['', 'No routine'], ['morn', '🌅 Morning routine'], ['wind', '🌙 Evening routine']])}${sel(a.id, 'dd', a.dd, [['all', 'Every day'], ['wk', 'Weekdays'], ['we', 'Weekends']])}
      <button class="x-btn" data-act="fx-an-del" data-id="${a.id}" aria-label="Remove ${esc(a.t)}">×</button></div>`).join('')}</div>
    <button class="btn sm" data-act="fx-an-add" ${A.length >= 12 ? 'disabled' : ''}>＋ Add an anchor</button>
    <h3 class="auto-h">Heads-up and timers</h3>
    <label class="field-row">Heads-up before an anchor or reminder <select class="input fx-sel" data-fx-set="warn">${[[0, 'none'], [5, '5 minutes'], [10, '10 minutes'], [15, '15 minutes'], [30, '30 minutes']].map(([v, l]) => `<option value="${v}" ${F.set.warn === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
    <label class="toggle"><input type="checkbox" data-fx-set="vib" ${F.set.vib ? 'checked' : ''}><span>📳 Vibrate<small>When a timer ends, at a heads-up, and a soft buzz when working along checks in.</small></span></label>
    <label class="toggle"><input type="checkbox" data-fx-set="awake" ${F.set.awake ? 'checked' : ''}><span>💡 Keep the screen on while a timer runs<small>So the timer is visible and the phone can vibrate on time.</small></span></label>
    <h3 class="auto-h">When Rhythm is closed</h3>
    <p class="hint" style="margin:0 0 8px">A web app can only buzz while it's open or was used recently. ${notif ? '🔔 Notifications are on, so heads-ups also come as a notification while Rhythm is in the background.' : 'Turn on notifications so heads-ups also come while Rhythm is in the background.'} For alarms that always ring, add your anchors to your phone's calendar too.</p>
    <div class="btn-row">${notif ? '' : '<button class="btn sm primary" data-act="nw-rem-on">🔔 Turn on notifications</button>'}<button class="btn sm" data-act="rem-ics">📅 Add anchors to my calendar</button></div></div>`);
}

/* ================= Food: what do I eat now, easy meals, hunger check, a five-minute wait (F2–F5) ================= */
const fxEasyAll = () => fx().easy || FX_EASY.map(([t, e], i) => ({ id: 'e' + i, t, e }));
const fxEasyMine = () => { const F = fx(); if (!F.easy) F.easy = fxEasyAll().map(x => ({ ...x })); return F.easy; };
function fxEatOptions(tier) {
  const L = fxEasyAll().filter(x => x.e === tier).map(x => x.t);
  if (tier === 2) { for (const p of (typeof planOf === 'function' ? planOf(keyOf(today())) : [])) L.unshift(p.t); if (typeof cookbook === 'function') for (const b of cookbook()) L.push(b.name); }
  return [...new Set(L)];
}
function fxEatSheet() {
  const low = typeof lowSpoons === 'function' && lowSpoons(keyOf(today())), ix = sheet.ix || (sheet.ix = [0, 0, 0]);
  const rows = FX_TIERS.map(([tier, ico, l]) => { const L = fxEatOptions(tier), t = L.length ? L[ix[tier] % L.length] : null;
    return `<div class="fx-eat-r ${low && tier === 2 ? 'dim' : ''}"><span class="fx-eat-i">${ico}</span><div><small>${l}</small><b>${t ? esc(t) : '<span class="muted">add one below</span>'}</b></div>${L.length > 1 ? `<button class="fx-arrow sm" data-act="fx-eat-next" data-v="${tier}" aria-label="Another one">↻</button>` : ''}${t ? `<button class="btn sm primary" data-act="fx-eat-go" data-v="${tier}">This one</button>` : ''}</div>`; }).join('');
  const E = fxEasyAll();
  // Something prepped for around now? That comes first.
  const tk = keyOf(today()), pre = typeof sbOf === 'function' ? SB_KIND_IDS.map(kd => ({ kd, b: sbOf(kd, tk), at: toMin(usualTime(sbSlots(kd)[0])) })).filter(x => x.b && !sbEaten(x.kd, tk)).sort((a, b) => Math.abs(a.at - nowMin()) - Math.abs(b.at - nowMin()))[0] : null;
  const preH = pre ? `<div class="m-prep"><span class="sb-re">${pre.b.e}</span><span><small>🍱 Planned: ${esc(SB_KINDS[pre.kd].l.toLowerCase())}</small><b>${esc(pre.b.n)}</b></span><button class="btn primary sm" data-act="sb-eat" data-close="1" data-kind="${pre.kd}" data-k="${tk}">✓ Eat this</button></div>` : '';
  return ['🤔 What do I eat now?', `${preH}<p class="lead">${low ? 'A low day: start at the top. Easy food is real food.' : pre ? 'Or one of these, from no effort to real cooking. Tap ↻ for another.' : 'Three options, from no effort to real cooking. Tap ↻ for another.'}</p>${rows}
    <details class="fx-easy" ${sheet.edit ? 'open' : ''}><summary>🥫 My easy meals <small class="muted">(${E.length})</small></summary>
    <ul class="fx-list">${E.map(x => `<li class="fx-easy-r"><span>${FX_TIERS[x.e][1]}</span><span>${esc(x.t)}</span><button class="x-btn" data-act="fx-easy-del" data-id="${x.id}" aria-label="Remove ${esc(x.t)}">×</button></li>`).join('')}</ul>
    <input class="input" id="fx-easy-in" maxlength="80" placeholder="Add an easy meal: toast with peanut butter…"><div class="btn-row" style="margin-top:6px">${FX_TIERS.map(([tier, ico, l]) => `<button class="btn sm" data-act="fx-easy-add" data-v="${tier}">${ico} Add as ${l.toLowerCase()}</button>`).join('')}</div></details>`,
    '<span class="spacer"></span><button class="btn" data-act="close">Close</button>'];
}
// Open the meal log for the meal closest to now, with this food already in it.
function fxLogMeal(name) {
  if (sheet) closeSheet();
  ui.date = today(); const d = state.days[keyOf(today())] || {};
  const nm = activeMeals(d).find(m => m.on && !(d.meals && d.meals[m.id]) && Math.abs(toMin(m.time) - nowMin()) <= 90);
  openMeal(nm ? nm.id : 'extra'); if (name) { addItem(name); sheet.keepScroll = true; renderSheet(); }
}
const fxHcLast = () => { const d = state.days[keyOf(today())] || {}, L = d.hc || []; return ui.fxHc ? L.find(h => h.id === ui.fxHc) : null; };
function fxHungerCard() {
  if (keyOf(ui.date) !== keyOf(today())) return '';
  const h = fxHcLast(), low = typeof lowSpoons === 'function' && lowSpoons(keyOf(today()));
  let body = `<div class="fx-hc-row">${FX_HUNGER.map(([v, e, l]) => `<button class="fx-hc-b ${h && h.v === v ? 'on' : ''}" data-act="fx-hc" data-v="${v}"><span>${e}</span><small>${l}</small></button>`).join('')}</div>`;
  if (h) {
    if (h.v >= 3) body += `<p class="fx-hc-say">${h.v >= 4 ? 'Your body is asking for food. A proper meal or snack now is the kind thing.' : 'Real hunger. A snack or your next meal fits well.'}</p>
      <div class="btn-row"><button class="btn primary sm" data-act="fx-eat">🤔 What do I eat now?</button><button class="btn sm" data-act="fx-hc-log">🍽️ Log what I eat</button></div>`;
    else body += `<p class="fx-hc-say">Not much hunger right now. Something else may be asking: tired, bored, stressed, or just habit? All okay. Choose what fits:</p>
      <div class="btn-row"><button class="btn primary sm" data-act="fx-hc-wait">⏳ Water first, wait 5 minutes</button><button class="btn sm" data-act="fx-hc-pause">🌊 Ride the craving</button><button class="btn sm" data-act="fx-hc-plate">🍫 Have it anyway, on a plate</button></div>`;
  }
  const pat = fxHungerPattern();
  return `<section class="card fx-hc"><h2>🤔 Before you eat <small>how hungry am I?</small>${h ? '<button class="x-btn fx-hc-x" data-act="fx-hc-close" aria-label="Close">×</button>' : ''}</h2>${body}
    ${!h ? `<div class="btn-row" style="margin-top:8px"><button class="btn sm ${low ? 'primary' : ''}" data-act="fx-eat">${low ? '🥄 Low day: easy meals' : '🤔 What do I eat now?'}</button></div>` : ''}${pat ? `<p class="hint">💡 ${esc(pat)}</p>` : ''}</section>`;
}
// When "not hungry" moments tend to happen, from the last four weeks.
function fxHungerPattern() {
  const by = new Map(); let n = 0;
  for (let i = 0; i < 28; i++) { const d = state.days[keyOf(addDays(today(), -i))]; if (!d || !d.hc) continue; for (const h of d.hc) if (h.v <= 2 && h.at) { n++; const hr = +h.at.slice(0, 2); by.set(hr, (by.get(hr) || 0) + 1); } }
  if (n < 4) return '';
  const [hr, c] = [...by.entries()].sort((a, b) => b[1] - a[1])[0];
  return c >= 3 ? `Not-hungry moments happen most around ${pad(hr)}:00. Worth planning something nice for that time.` : '';
}
function fxHcSet(then) { const h = fxHcLast(); if (h) { h.then = then; save(); } }

/* ================= Looking back: what helped, your week (15, 16) ================= */
function fxHelpedTop(days = 60, n = 3) {
  const c = new Map();
  for (let i = 1; i <= days; i++) { const d = state.days[keyOf(addDays(today(), -i))]; if (d && d.helped) for (const h of d.helped) c.set(h, (c.get(h) || 0) + 1); }
  return [...c.entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map(e => e[0]);
}
function fxHelpedHint() { const t = fxHelpedTop(); return t.length ? `<p class="hint center">💡 On other days this helped you: <b>${t.map(esc).join(', ')}</b></p>` : ''; }
function fxDidSomething(k) { const d = state.days[k] || {}; return !!((d.morn || []).length || (d.wind || []).length || fx().todos.some(x => x.done === k) || fx().sess.some(s => s.k === k)); }
function fxLookCards() {
  const k = keyOf(today()), d = state.days[k] || {}, hr = new Date().getHours(), out = [];
  // This week's try, chosen in last week's look-back.
  const lastWk = keyOf(addDays(mondayOf(today()), -7)), tr = state.weeks[lastWk] && state.weeks[lastWk].tryNext;
  if (tr && FXL.tryHide !== keyOf(mondayOf(today()))) out.push(`<section class="card fx-try"><span>🎯</span><div><small>This week's try</small><b>${esc(tr)}</b></div><button class="x-btn" data-act="fx-try-hide" aria-label="Hide for this week">×</button></section>`);
  // Weekly look-back: Sunday afternoon, or Monday and Tuesday for the week before.
  const dow = new Date().getDay(), wk = dow === 0 ? keyOf(mondayOf(today())) : dow === 1 || dow === 2 ? lastWk : null;
  if (wk && (dow !== 0 || hr >= 15) && fx().weekSeen !== wk) out.push(`<section class="card fx-week-c"><span>🗓️</span><div><b>Your week in 3 minutes</b><small>What went well, and one thing to try next</small></div><button class="btn sm primary" data-act="fx-week" data-k="${wk}">Look back</button></section>`);
  // A hard day: what helped before.
  const hard = (typeof lowSpoons === 'function' && lowSpoons(k)) || d.enough || (hr >= 11 && !fxDidSomething(k));
  const top = fxHelpedTop();
  if (hard && top.length && FXL.memoDone !== k) out.push(`<section class="card fx-memo"><span>💡</span><div><small>On other days, this helped you</small><b>${top.map(esc).join(' · ')}</b></div><button class="x-btn" data-act="fx-memo-ok" aria-label="Hide for today">×</button></section>`);
  // Evening: what helped today?
  if ((hr >= 17 || hr < 3) && FXL.helpDone !== k) {
    const on = d.helped || [], all = [...new Set([...FX_HELP, ...on])];
    out.push(`<section class="card fx-help"><h2>🌟 What helped today, even a little?</h2><div class="chips">${all.map(h => `<button class="chip ${on.includes(h) ? 'on' : ''}" data-act="fx-help" data-v="${esc(h)}" aria-pressed="${on.includes(h)}">${esc(h)}</button>`).join('')}</div>
      <div class="inline" style="margin-top:8px"><input class="input" id="fx-help-in" maxlength="60" placeholder="Something else…"><button class="btn" data-act="fx-help-add">Add</button></div>
      <div class="btn-row" style="margin-top:8px"><button class="btn sm primary" data-act="fx-help-done">${on.length ? 'Saved ✓' : 'Nothing today'}</button></div><p class="hint">Rhythm shows these back to you on harder days.</p></section>`);
  }
  return out.join('');
}
function fxWeekStats(wk) {
  const m = parseKey(wk), keys = Array.from({ length: 7 }, (_, i) => keyOf(addDays(m, i))), K = new Set(keys), F = fx();
  const td = F.todos.filter(x => x.done && K.has(x.done)), steps = keys.reduce((a, k) => { const d = state.days[k] || {}; return a + (d.morn || []).length + (d.wind || []).length; }, 0);
  const body = F.sess.filter(s => K.has(s.k)).reduce((a, s) => a + s.mins, 0), hc = keys.reduce((a, k) => a + ((state.days[k] || {}).hc || []).length, 0);
  const helped = new Map(); keys.forEach(k => ((state.days[k] || {}).helped || []).forEach(h => helped.set(h, (helped.get(h) || 0) + 1)));
  const best = keys.map(k => [k, F.todos.filter(x => x.done === k).length + ((state.days[k] || {}).morn || []).length + ((state.days[k] || {}).wind || []).length]).sort((a, b) => b[1] - a[1])[0];
  return { td: td.length, must: td.filter(x => x.b === 'must').length, steps, body, hc, helped: [...helped.entries()].sort((a, b) => b[1] - a[1]).map(e => e[0]), best: best && best[1] ? best[0] : null };
}
function fxWeekSheet() {
  const wk = sheet.k, s = fxWeekStats(wk), wins = [];
  if (s.td) wins.push(`✅ <b>${plural(s.td, 'to-do')}</b> done${s.must ? `, ${s.must} of them a must` : ''}`);
  if (s.steps) wins.push(`🌅 <b>${plural(s.steps, 'routine step')}</b> done`);
  if (s.body) wins.push(`🧶 <b>${fmtGap(s.body)}</b> worked along${pomOn() ? ` with ${esc(pomName())}` : ''}`);
  if (s.hc) wins.push(`🤔 <b>${plural(s.hc, 'hunger check')}</b> before eating`);
  if (s.best) wins.push(`⭐ Your fullest day: <b>${esc(dfmt(parseKey(s.best), { weekday: 'long' }))}</b>`);
  const pick = sheet.pick || '', opts = [...new Set([...s.helped.slice(0, 3), ...FX_TRY])];
  return ['🗓️ Your week, kindly', `<p class="lead">Week of ${esc(dfmt(parseKey(wk), { day: 'numeric', month: 'long' }))}. Only what went well: the rest doesn't need a list.</p>
    ${wins.length ? `<ul class="fx-wins">${wins.map(w => `<li>${w}</li>`).join('')}</ul>` : '<p class="fx-hc-say">A quiet week. Resting counts too, and Rhythm is here whenever you are ready.</p>'}
    ${s.helped.length ? `<p class="fx-lab">What helped this week</p><p>${s.helped.slice(0, 5).map(esc).join(' · ')}</p>` : ''}
    <p class="fx-lab">One thing to try next week</p><div class="chips">${opts.map(o => `<button class="chip ${pick === o ? 'on' : ''}" data-act="fx-week-pick" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div>
    <input class="input" id="fx-week-in" maxlength="120" placeholder="Or in your own words" value="${esc(opts.includes(pick) ? '' : pick)}" style="margin-top:8px">`,
    '<button class="btn soft" data-act="fx-week-save" data-v="skip">Skip</button><span class="spacer"></span><button class="btn primary" data-act="fx-week-save">Save</button>'];
}

/* ================= Sheets ================= */
function fxSheet() {
  switch (sheet.kind) {
    case 'fx-timer': return fxTimerSheet();
    case 'fx-done': return fxDoneSheet();
    case 'fx-one': return fxOneSheet();
    case 'fx-cards': return fxCardsSheet();
    case 'fx-body': return fxBodySheet();
    case 'fx-item': return fxItemSheet();
    case 'fx-eat': return fxEatSheet();
    case 'fx-week': return fxWeekSheet();
    case 'fx-focus': return ['🧭 Focus', fxNowCard() + fxMustCard(), '<button class="btn" data-act="fx-dump-go">📋 Plan</button><span class="spacer"></span><button class="btn primary" data-act="close">Close</button>'];
  }
  return ['', '', ''];
}
function fxGoPlan(focusDump) {
  if (sheet) closeSheet(); ui.view = 'plan'; render(); window.scrollTo(0, 0);
  if (focusDump) setTimeout(() => { const i = $('#fx-dump'); if (i) i.focus(); }, 60);
}

/* ---------- Clicks ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-act^="fx-"]'); if (!t) return;
  const v = t.dataset.v, id = t.dataset.id, k = keyOf(today()), T = fxT();
  switch (t.dataset.act) {
    // timer
    case 'fx-timer': case 'fx-timer-open': if (T && T.rang) { if (sheet) closeSheet(); openSheet({ kind: 'fx-done' }); } else { if (sheet) closeSheet(); openSheet({ kind: (T && (T.kind === 'body' || T.kind === 'break')) ? 'fx-body' : 'fx-timer', label: t.dataset.label || '' }); } break;
    case 'fx-timer-go': { const l = str(($('#fx-t-label') || {}).value, 80); fxTimerStart(Number(v), l || 'Timer', { kind: 'focus' }); fxSheetRedraw(); break; }
    case 'fx-timer-add': fxTimerAdd(Number(v) || 5); fxSheetRedraw(); break;
    case 'fx-timer-more': fxTimerAdd(Number(v) || 5); if (sheet) closeSheet(); openSheet({ kind: 'fx-timer' }); break;
    case 'fx-timer-stop': fxTimerStop(); if (sheet && String(sheet.kind).startsWith('fx-') && sheet.kind !== 'fx-one' && sheet.kind !== 'fx-cards') closeSheet(); else fxSheetRedraw(); render(); break;
    case 'fx-timer-done': { const ref = T && T.ref; fxTimerStop(); if (ref) fxRefDone(ref); if (sheet && sheet.kind !== 'fx-one' && sheet.kind !== 'fx-cards') closeSheet(); fxRedraw(); break; }
    // just one thing
    case 'fx-one': ui.fxNudge = null; fxOpenOne(); break;
    case 'fx-one-done': { const q = fxQueue()[0]; if (!q) break; if (T && T.ref === q.ref) fxTimerStop(); fxRefDone(q.ref); fxVib(30); if (q.kind) toast(`✓ ${q.t}`); fxRedraw(); break; }
    case 'fx-one-start': { const q = fxQueue()[0]; if (q) fxTimerStart(5, q.t, { kind: 'start', ref: q.ref, ico: q.ico }); fxSheetRedraw(); break; }
    case 'fx-one-skip': { const q = fxQueue()[0]; if (q && ui.fxFront === q.ref) ui.fxFront = null; if (q) { ui.fxSkip = [...(ui.fxSkip || []).filter(r => r !== q.ref), q.ref]; if (ui.fxNudge && ui.fxNudge.ref === q.ref) ui.fxNudge = null; } fxSheetRedraw(); render(); break; }
    case 'fx-one-no': { const q = fxQueue()[0]; if (q && q.kind) { rtMark(q.kind, q.i, 'no'); fxRedraw(); } break; }
    case 'fx-dump-go': fxGoPlan(true); break;
    // the nudge
    case 'fx-focus': if (sheet) closeSheet(); openSheet({ kind: 'fx-focus' }); break;
    case 'fx-nu-more': ui.nuMore = !ui.nuMore; render(); break;
    case 'fx-nu-done': { const ref = t.dataset.ref, q = fxQueue().find(x => x.ref === ref); if (!q) break; if (T && T.ref === ref) fxTimerStop(); fxRefDone(ref); if (ui.fxFront === ref) ui.fxFront = null; fxVib(30); if (q.kind) toast(`✓ ${q.t}`); fxRedraw(); break; }
    case 'fx-nu-skip': { const ref = t.dataset.ref; ui.fxSkip = [...(ui.fxSkip || []).filter(r => r !== ref), ref]; if (ui.fxNudge && ui.fxNudge.ref === ref) ui.fxNudge = null; if (ui.fxFront === ref) ui.fxFront = null; render(); break; }
    case 'fx-nu-go': ui.fxFront = t.dataset.ref; ui.fxSkip = (ui.fxSkip || []).filter(r => r !== ui.fxFront); fxOpenOne(); render(); break;
    case 'fx-nu-start': { const q = fxQueue()[0]; if (!q) break; fxTimerStart(5, q.t, { kind: 'start', ref: q.ref, ico: q.ico }); ui.fxNudge = null; render(); openSheet({ kind: 'fx-timer' }); break; }
    // routine cards
    case 'fx-cards': fxOpenCards(t.dataset.k); break;
    case 'fx-card-go': { const L = state.settings.routine[sheet.k] || []; sheet.i = Math.max(0, Math.min(L.length, sheet.i + Number(t.dataset.d))); renderSheet(); break; }
    case 'fx-card-to': sheet.i = Number(v); renderSheet(); break;
    case 'fx-card-done': { const w = state.settings.routine[sheet.k][sheet.i], d = dayOf(k, true); if (w && !(d[sheet.k] || []).includes(w)) { rtMark(sheet.k, sheet.i); fxVib(30); } if (T && T.ref === `rt:${sheet.k}:${sheet.i}`) fxTimerStop(); sheet.i = fxCardNext(); renderSheet(); render(); break; }
    case 'fx-card-no': { rtMark(sheet.k, sheet.i, 'no'); const w = state.settings.routine[sheet.k][sheet.i]; if (((state.days[k] || {})[RT_NO[sheet.k]] || []).includes(w)) sheet.i = fxCardNext(); renderSheet(); render(); break; }
    case 'fx-card-timer': { const w = state.settings.routine[sheet.k][sheet.i]; if (w) fxTimerStart(5, fxText(w), { kind: 'start', ref: `rt:${sheet.k}:${sheet.i}`, ico: fxIco(w) }); toast('⏱️ 5 minutes. The bar below shows the time.'); break; }
    // body double
    case 'fx-body': if (sheet) closeSheet(); openSheet({ kind: 'fx-body', mins: 25 }); break;
    case 'fx-body-pick': sheet.pick = v; sheet.ref = t.dataset.ref || null; fxSheetRedraw(); break;
    case 'fx-body-mins': sheet.mins = Number(v); fxSheetRedraw(); break;
    case 'fx-body-start': { const typed = str(($('#fx-body-in') || {}).value, 80), label = typed || sheet.pick || 'My task'; fxTimerStart(sheet.mins || 25, label, { kind: 'body', ref: typed ? null : sheet.ref, ico: '🧶' }); sheet.ask = false; renderSheet(); break; }
    case 'fx-body-ok': sheet.ask = false; fxSheetRedraw(); if (v === 'back') toast('Welcome back. Drifting happens, coming back is the skill.'); break;
    case 'fx-body-again': { const o = T || {}; const label = o.kind === 'break' ? (FXL.lastBody || 'My task') : o.label, ref = o.kind === 'break' ? FXL.lastBodyRef : o.ref, mins = o.kind === 'break' ? (FXL.lastBodyMins || 25) : o.mins; fxTimerStart(mins, label, { kind: 'body', ref, ico: '🧶' }); if (sheet) closeSheet(); openSheet({ kind: 'fx-body' }); break; }
    case 'fx-break': { if (T) { FXL.lastBody = T.label; FXL.lastBodyRef = T.ref; FXL.lastBodyMins = T.mins; } fxTimerStart(5, 'Break', { kind: 'break', ico: '☕' }); if (sheet) closeSheet(); openSheet({ kind: 'fx-body' }); break; }
    // plan
    case 'fx-dump-add': { const i = $('#fx-dump'), x = i && fxAddTodo(i.value, v || undefined); if (x) { i.value = ''; render(); toast(x.b ? `${FX_BL[x.b]} today` : '📥 In the inbox'); setTimeout(() => { const j = $('#fx-dump'); if (j) j.focus(); }, 0); } break; }
    case 'fx-td-tick': { const x = fxTd(id); if (!x) break; if (x.done) { delete x.done; save(); } else { x.done = k; save(); fxVib(30); fxCheer(x); } if (T && T.ref === 'td:' + id) fxTimerStop(); render(); break; }
    case 'fx-td-start': { const x = fxTd(id); if (x) { fxTimerStart(5, x.t, { kind: 'start', ref: 'td:' + x.id, ico: fxIco(x.t, '📌') }); openSheet({ kind: 'fx-timer' }); } break; }
    case 'fx-td-open': openSheet({ kind: 'fx-item', id }); break;
    case 'fx-sort': { const x = fxTd(id); if (!x) break; if (v === 'tomorrow') fxPlace(x, 'could', keyOf(addDays(today(), 1))); else fxPlace(x, v, k); save(); render(); break; }
    case 'fx-old-more': { ui.fxOldOpen = ui.fxOldOpen || {}; ui.fxOldOpen[id] = !ui.fxOldOpen[id]; render(); break; }
    case 'fx-mv-all': { fxTodos('old').forEach(x => fxMove(x, 'today')); render(); break; }
    case 'fx-it-day': { const x = fxTd(sheet.id); if (!x) break; fxPlace(x, x.b || 'could', v); save(); fxRedraw(); break; }
    case 'fx-mv': { const x = fxTd(id); if (x) { fxMove(x, v); render(); } break; }
    case 'fx-it-b': { const x = fxTd(sheet.id); if (!x) break; if (v === 'inbox') { delete x.b; delete x.day; } else fxPlace(x, v, x.day && x.day >= k ? x.day : k); save(); fxRedraw(); break; }
    case 'fx-it-mv': { const x = fxTd(sheet.id); if (!x) break; fxMove(x, v); closeSheet(); render(); break; }
    case 'fx-it-noat': { const x = fxTd(sheet.id); if (x) { delete x.at; save(); fxRedraw(); } break; }
    case 'fx-anchors': if (sheet) closeSheet(); ui.view = 'plan'; ui.fold.fxset = true; render(); setTimeout(() => { const el = document.querySelector('details[data-fold=fxset]'); if (el) el.scrollIntoView({ behavior: 'smooth' }); }, 60); break;
    case 'fx-an-add': { const A = fxAnchorsMine(); if (A.length < 12) A.push({ id: uid(), t: 'New anchor', ico: '📍', at: null, rt: '', dd: 'all' }); save(); render(); break; }
    case 'fx-an-del': { const F = fx(), prev = JSON.stringify(fxAnchorsMine()); F.anchors = F.anchors.filter(a => a.id !== id); save(); render(); toast('Anchor removed', { label: 'Undo', fn: () => { fx().anchors = JSON.parse(prev); save(); render(); } }); break; }
    // food
    case 'fx-eat': if (sheet) closeSheet(); openSheet({ kind: 'fx-eat' }); break;
    case 'fx-eat-next': sheet.ix[Number(v)]++; fxSheetRedraw(); break;
    case 'fx-eat-go': { const tier = Number(v), L = fxEatOptions(tier), name = L[sheet.ix[tier] % L.length]; fxHcSet('eat'); closeSheet(); render(); toast(`🍽️ ${name}. Enjoy it.`, { label: 'Log it', fn: () => fxLogMeal(name) }); break; }
    case 'fx-easy-add': { const i = $('#fx-easy-in'), x = str(i && i.value, 80); if (!x) { toast('Type a meal first'); break; } fxEasyMine().push({ id: uid(), t: x, e: Number(v) }); save(); sheet.edit = true; fxSheetRedraw(); break; }
    case 'fx-easy-del': { const F = fx(); fxEasyMine(); F.easy = F.easy.filter(x => x.id !== id); save(); sheet.edit = true; fxSheetRedraw(); break; }
    case 'fx-hc': { const d = dayOf(k, true), h = { id: uid(), at: nowHM(), v: Number(v) }; (d.hc = d.hc || []).push(h); ui.fxHc = h.id; save(); render(); break; }
    case 'fx-hc-close': ui.fxHc = null; render(); break;
    case 'fx-hc-log': fxHcSet('eat'); ui.fxHc = null; fxLogMeal(); break;
    case 'fx-hc-wait': { const h = fxHcLast(); fxHcSet('wait'); fxTimerStart(5, 'Water first, then decide', { kind: 'wait', ico: '💧', hc: h ? h.id : null }); ui.fxHc = null; render(); openSheet({ kind: 'fx-timer' }); break; }
    case 'fx-hc-pause': fxHcSet('pause'); ui.fxHc = null; render(); openPause(); break;
    case 'fx-hc-plate': fxHcSet('plate'); ui.fxHc = null; render(); toast('🍽️ Enjoy it slowly, sitting down. No guilt.'); break;
    case 'fx-wait-end': { const hid = T && T.hc, d = state.days[k]; if (hid && d && d.hc) { const h = d.hc.find(x => x.id === hid); if (h) { h.then = v; save(); } } fxTimerStop(); closeSheet(); render(); toast(v === 'passed' ? '🌊 It passed. Nicely done.' : '🍽️ Enjoy it slowly, sitting down. No guilt.'); break; }
    // looking back
    case 'fx-help': { const d = dayOf(k, true), L = d.helped = d.helped || []; const i = L.indexOf(v); if (i >= 0) L.splice(i, 1); else L.push(v); cleanDay(k); save(); render(); break; }
    case 'fx-help-add': { const i = $('#fx-help-in'), x = str(i && i.value, 60); if (!x) break; const d = dayOf(k, true); d.helped = [...new Set([...(d.helped || []), x])].slice(0, 8); save(); render(); break; }
    case 'fx-help-done': FXL.helpDone = k; fxlSave(); render(); if ((state.days[k] || {}).helped) toast('🌟 Saved. Rhythm reminds you on a harder day.'); break;
    case 'fx-memo-ok': FXL.memoDone = k; fxlSave(); render(); break;
    case 'fx-try-hide': FXL.tryHide = keyOf(mondayOf(today())); fxlSave(); render(); break;
    case 'fx-week': openSheet({ kind: 'fx-week', k: t.dataset.k }); break;
    case 'fx-week-pick': sheet.pick = sheet.pick === v ? '' : v; { const i = $('#fx-week-in'); if (i) i.value = ''; } fxSheetRedraw(); break;
    case 'fx-week-save': {
      const wk = sheet.k, typed = str(($('#fx-week-in') || {}).value, 120), pick = typed || sheet.pick;
      if (v !== 'skip') { const s = fxWeekStats(wk), W = state.weeks[wk] = state.weeks[wk] || { helped: '', tryNext: '' }; if (!W.helped && s.helped.length) W.helped = s.helped.slice(0, 5).join(', '); if (pick) W.tryNext = pick; if (!W.helped && !W.tryNext) delete state.weeks[wk]; }
      fx().weekSeen = wk; save(); closeSheet(); render(); if (v !== 'skip' && pick) toast('🎯 Saved. It shows on Today next week.'); break;
    }
  }
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Enter' || !e.target.matches) return;
  if (e.target.id === 'fx-dump') { e.preventDefault(); const b = document.querySelector('[data-act="fx-dump-add"]'); if (b) b.click(); }
  else if (e.target.dataset.fxAdd) { e.preventDefault(); const b = e.target.dataset.fxAdd, x = fxAddTodo(e.target.value, b); if (x) { render(); const i = document.querySelector(`[data-fx-add="${b}"]`); if (i) { i.value = ''; i.focus(); } } }
  else if (e.target.id === 'fx-help-in') { e.preventDefault(); const b = document.querySelector('[data-act="fx-help-add"]'); if (b) b.click(); }
  else if (e.target.id === 'fx-easy-in') { e.preventDefault(); const b = document.querySelector('[data-act="fx-easy-add"][data-v="0"]'); if (b) b.click(); }
  else if (e.target.id === 'fx-it-t') { e.preventDefault(); e.target.blur(); }
});
document.addEventListener('change', e => {
  const t = e.target; if (!t.dataset) return;
  if (t.dataset.fxIt && sheet && sheet.kind === 'fx-item') { const x = fxTd(sheet.id); if (!x) return; if (t.dataset.fxIt === 't') { const v = str(t.value, 140); if (v) x.t = v; } else if (isHM(t.value)) x.at = t.value; else delete x.at; save(); fxRedraw(); }
  else if (t.dataset.fxAn) { const a = fxAnchorsMine().find(y => y.id === t.dataset.id); if (!a) return; const f = t.dataset.fxAn;
    if (f === 't') a.t = str(t.value, 40) || a.t; else if (f === 'ico') a.ico = giftCut(t.value, 4) || '📍'; else if (f === 'at') a.at = isHM(t.value) ? t.value : null; else if (f === 'rt') a.rt = t.value; else if (f === 'dd') a.dd = t.value;
    save(); render(); }
  else if (t.dataset.fxSet) { const S = fx().set, f = t.dataset.fxSet; if (f === 'warn') S.warn = Number(t.value) || 0; else S[f] = t.checked; save(); if (f === 'awake') fxAwake(!!fxT() && S.awake); render(); }
});
// Folds on Today and Plan: remember open or closed on this phone.
const FX_FOLDS = ['fxfocus', 'fxlook', 'fxset'];
document.addEventListener('toggle', e => { const f = e.target; if (f.matches && f.matches('details.fold') && FX_FOLDS.includes(f.dataset.fold)) { FXL.fold = Object.assign({}, FXL.fold, { [f.dataset.fold]: f.open }); fxlSave(); } }, true);
// Swipe between routine cards.
let fxSw = null;
document.addEventListener('touchstart', e => { const c = e.target.closest && e.target.closest('[data-fx-swipe]'); fxSw = c ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null; }, { passive: true });
document.addEventListener('touchend', e => {
  if (!fxSw || !sheet || sheet.kind !== 'fx-cards') return; const dx = e.changedTouches[0].clientX - fxSw.x, dy = e.changedTouches[0].clientY - fxSw.y; fxSw = null;
  if (Math.abs(dx) < 50 || Math.abs(dy) > Math.abs(dx)) return;
  const L = state.settings.routine[sheet.k] || []; sheet.i = Math.max(0, Math.min(L.length, sheet.i + (dx < 0 ? 1 : -1))); renderSheet();
}, { passive: true });

/* ---------- Coming back to Rhythm, and the start ---------- */
let fxHiddenAt = 0, fxHideT = null;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    fxHiddenAt = Date.now(); clearTimeout(fxHideT); const T = fxT();
    // Try to ring on time in the background. Phones may pause the page, then it rings when you come back.
    if (T && !T.rang) fxHideT = setTimeout(() => { if (fxT() && !fxT().rang) fxRing(); }, Math.max(0, T.end - Date.now()));
    return;
  }
  clearTimeout(fxHideT); if (!booted) return;
  const T = fxT(); if (T) { fxAwake(true); fxLoop(); if (T.rang) fxShowDone(); }
  fxWatch();
  if (fxHiddenAt && Date.now() - fxHiddenAt > 20 * 60000) { fxMakeNudge(); if (!sheet) render(); }
});
// Runs once your days are loaded (from events.js).
function fxBoot() {
  for (const id of FX_FOLDS) if (FXL.fold && typeof FXL.fold[id] === 'boolean') ui.fold[id] = FXL.fold[id];
  fxBar(); if (fxT()) { fxLoop(); fxAwake(true); if (fxT().rang) setTimeout(fxShowDone, 400); }
  fxMakeNudge(); if (!sheet) render();
  fxWatch(); setInterval(fxWatch, 30000);
  const q = new URLSearchParams(location.search), clear = () => history.replaceState(null, '', location.pathname);
  if (q.get('one')) { clear(); fxOpenOne(); }
  else if (q.get('dump')) { clear(); fxGoPlan(true); }
  else if (['morn', 'wind'].includes(q.get('routine'))) { const r = q.get('routine'); clear(); fxOpenCards(r); }
  else if (q.get('timer')) { clear(); openSheet({ kind: 'fx-timer' }); }
}
