'use strict';
/* ---------- Overview: everything in Rhythm, try something new, what's new, back gesture, scroll memory ----------
   One list of features (RX_FEATURES) feeds the map, the "Try something new" card and the ✨ new-for-you marks.
   What you've opened is remembered on this device only (rhythm.rx), so tips stop once you know a feature. */
const RX_KEY = 'rhythm.rx';
let RX = (() => { try { const o = JSON.parse(localStorage.getItem(RX_KEY) || '{}'); return o && typeof o === 'object' ? o : {}; } catch (_) { return {}; } })();
RX.used = RX.used || {}; RX.no = RX.no || {};
const rxSave = () => { try { localStorage.setItem(RX_KEY, JSON.stringify(RX)); } catch (_) {} };
const rxPart = k => !k || (state.settings.parts || {})[k] !== false;
const rxAnyDay = f => Object.values(state.days || {}).some(d => { try { return !!f(d); } catch (_) { return false; } });

// [id, group, emoji, title, what it does, how to get there, what counts as used, a tip for "Try something new", part of Rhythm]
// "go" is a list of data attributes for an existing button (so it works exactly like tapping that button), or a function.
const RX_GROUPS = [['eat', '🍽️', 'Eating'], ['prep', '🗓️', 'Meal prep'], ['plan', '🧭', 'Planning & focus'], ['calm', '🌊', 'Calm & feelings'],
  ['day', '🌅', 'Your day & body'], ['look', '🌟', 'Looking back'], ['pom', '🧶', 'Pom & sharing'], ['set', '⚙️', 'Settings']];
const RX_FEATURES = [
  ['log', 'eat', '🍽️', 'Log a meal or snack', 'Tick it off, or add what you ate, hunger and mood.', { act: 'nav', view: 'food' }, () => rxAnyDay(d => eatsOf(d).length)],
  ['hunger', 'eat', '🤔', 'Before you eat', 'A quick hunger check, with a 5-minute wait and water first if you\'re not sure.', { act: 'nav', view: 'food' }, null, 'Not sure if you\'re hungry? The hunger check on the Food page helps you decide in 10 seconds.'],
  ['eatnow', 'eat', '🥄', 'What do I eat now?', 'Options from no effort to real cooking, and your own list of easy meals.', { act: 'fx-eat' }, null, 'Stuck on what to eat? "What do I eat now?" gives options from no effort to real cooking.'],
  ['good', 'eat', '🌱', 'Add one good thing', 'One tap for fruit, veg, nuts, beans, wholegrain or water; it grows a plant in this week\'s garden.', { act: 'gf-go' }, null, 'Every piece of fruit or glass of water can grow a plant in your weekly garden: try "Add one good thing".'],
  ['feelafter', 'eat', '🫶', 'How did I feel after?', 'In the first 15 minutes after eating: how your body feels, and your own patterns.', { act: 'nav', view: 'food' }],
  ['cookbook', 'eat', '📖', 'Cookbook', 'Your recipes and dishes in one place.', { act: 'fd-tab', to: 'book' }],
  ['myfoods', 'eat', '⭐', 'My foods', 'The foods you use most, for quick logging.', { act: 'fd-tab', to: 'mine' }],
  ['find', 'eat', '🔍', 'Find a food', 'Search the food database (NEVO and USDA).', { act: 'fd-tab', to: 'find' }],
  ['prep', 'prep', '🗓️', 'Meal prep', 'Breakfasts, lunches, snack boxes and dinners to pick per day, with recipes.', { act: 'fd-tab', to: 'prep' }, () => SB_KIND_IDS.some(k => Object.keys(sb().plan[k] || {}).length), 'Pick tomorrow\'s breakfast in Meal prep, and Rhythm reminds you to make it the evening before.'],
  ['week', 'prep', '📅', 'Plan my week', 'Step by step: breakfasts, lunches, snack boxes and dinners, then when you prep and the shopping.', { act: 'sb-week-open' }, null, '"Plan my week" fills a whole week of food in a few taps, with 🎲 if you can\'t choose.'],
  ['freezer', 'prep', '🧊', 'Dinner, 2 batches & the freezer', 'Cook 2 batches of a dinner that freezes well and take the second from the freezer on a busy day.', () => { ui.view = 'food'; ui.fdTab = 'prep'; ui.sbKind = 'dinner'; render(); window.scrollTo(0, 0); }, () => Object.keys(sb().batch || {}).length || Object.keys(sb().stock || {}).length, 'Cook a dinner twice and freeze the second batch: next time dinner is just reheating.'],
  ['shop', 'prep', '🛒', 'Shopping list', 'Everything for the planned days, dinners for 4 included.', { act: 'sb-week-open' }],
  ['planTab', 'plan', '📋', 'Plan your day', 'Must (at most 3), could and bonus, with your food and anchors in one day schedule.', { act: 'nav', view: 'plan' }],
  ['dump', 'plan', '🧠', 'Brain dump', 'Get everything out of your head first; sort it later.', { act: 'nav', view: 'plan' }, () => typeof fx === 'function' && (fx().inbox || []).length, 'Head too full? Empty it into the Brain dump on the Plan tab, and sort it later.'],
  ['one', 'plan', '1️⃣', 'Just one thing', 'Shows only the next step, nothing else.', { act: 'fx-one' }, null, 'Overwhelmed by the list? "Just one thing" shows only the next step.'],
  ['timer', 'plan', '⏳', 'Timers', 'A timer that vibrates when time is up, with a bar above the tabs while it runs.', { act: 'fx-timer' }, null, 'Hard to start? Set a 5-minute timer: you only have to do it for 5 minutes.'],
  ['body', 'plan', '🫂', 'Work along', 'Pom keeps you company and checks in every 10 minutes.', { act: 'fx-body' }, null, 'Working along with someone helps: Pom can keep you company and check in every 10 minutes.'],
  ['anchors', 'plan', '📍', 'Anchors & heads-ups', 'The fixed moments of your day, with a heads-up before each one, also in your phone\'s calendar.', { act: 'fx-anchors' }],
  ['cards', 'plan', '🃏', 'Routines as picture cards', 'Swipe through a routine one card at a time.', { act: 'fx-cards', k: () => new Date().getHours() < 14 ? 'morn' : 'wind' }],
  ['calm', 'calm', '🧘', 'Breathe & calm', '8 guided tracks, read aloud, with a breathing circle.', { act: 'cm-open' }, null, 'There are 8 guided calm tracks under the ＋ button, from box breathing to winding down for sleep.'],
  ['pause', 'calm', '🌊', 'Ride a craving', 'Pause when an urge hits, and let it pass before you choose.', { act: 'pause' }, () => rxAnyDay(d => (d.pauses || []).length), 'When a craving hits, the 🌊 Craving button walks you through it in a few minutes.'],
  ['checkin', 'calm', '💭', 'Mood check-in', 'Name how you feel, with who, where and what.', { act: 'checkin' }, () => rxAnyDay(d => (d.checkins || []).length), 'A mood check-in takes 20 seconds and shows patterns in Journey later.'],
  ['enough', 'calm', '💛', 'Low-spoon day', 'Pick 1 or 2 spoons: Today asks only for the basics, and the day counts as enough.', () => { ui.spoonEdit = true; rxShow('.nx-spoon-card', 'day'); }],
  ['morning', 'day', '🌅', 'Morning routine', 'Your morning activities, one tap each.', { act: 'morning' }],
  ['evening', 'day', '🌙', 'Evening routine', 'A calm window before bed.', { act: 'evening' }],
  ['sleep', 'day', '😴', 'Sleep & body', 'How you slept, how standing up went, brain fog.', { act: 'gp-open' }, () => rxAnyDay(d => d.sleep), null],
  ['cycle', 'day', '🩸', 'Cycle', 'Your cycle and how it relates to how you feel.', { act: 'cy-open' }, null, null, 'cycle'],
  ['move', 'day', '🏃', 'Move', 'Movement, challenges, bingo and weight.', { act: 'nav', view: 'move' }, () => rxAnyDay(d => (d.moves || []).length), 'Moving counts from 5 minutes: log a walk under Move and see it on your calendar.'],
  ['craft', 'day', '🎨', 'Craft', 'Your projects, patterns and photos.', { act: 'go-craft' }, null, null, 'craft'],
  ['journey', 'look', '🗺️', 'Journey', 'Day, week, month and year in pictures, and what tends to go together.', { act: 'nav', view: 'journey' }, null, 'Journey shows your weeks and months as pictures, and what tends to go together.'],
  ['week3', 'look', '🗓️', 'Your week in 3 minutes', 'A kind look back with one thing to try next week.', { act: 'fx-week', k: () => keyOf(new Date().getDay() === 0 ? mondayOf(today()) : addDays(mondayOf(today()), -7)) }, null, 'On Sundays: "Your week in 3 minutes", a kind look back with one thing to try next week.'],
  ['world', 'pom', '🧶', 'Pom\'s world', 'How Pom grows, stickers and collections.', { act: 'nav', view: 'pom' }, null, null, 'pom'],
  ['story', 'pom', '📖', 'Bedtime story', 'A short story from Pom for the evening.', { act: 'story-open' }, null, null, 'story'],
  ['share', 'pom', '💬', 'Share your day', 'A picture of your day to send.', { act: 'share' }],
  ['gift', 'pom', '💞', 'Gifts & notes', 'Send love or a gift to your partner.', { act: 'gift-new' }, null, null, 'share'],
  ['settings', 'set', '⚙️', 'Settings', 'Your day, food, reminders, Pom, backup and help, in groups.', { act: 'nav', view: 'settings' }],
  ['backup', 'set', '💾', 'Backup', 'Save everything to Drive or a file, and automatic copies.', () => { ui.view = 'settings'; ui.setTab = 'data'; render(); window.scrollTo(0, 0); }],
].map(([id, g, e, t, d, go, used, tip, part]) => ({ id, g, e, t, d, go, used, tip, part }));

const rxOn = f => rxPart(f.part);
const rxUsed = f => !!RX.used[f.id] || (() => { try { return !!(f.used && f.used()); } catch (_) { return false; } })();
// Opening a feature through its own button counts as using it.
const RX_ACT = new Map(RX_FEATURES.filter(f => !(typeof f.go === 'function')).map(f => [f.go.act + (f.go.view ? ':' + f.go.view : '') + (f.go.to ? ':' + f.go.to : ''), f.id]));
document.addEventListener('click', e => {
  const t = e.target.closest('[data-act]'); if (!t) return;
  const a = t.dataset.act, k = a + (t.dataset.view ? ':' + t.dataset.view : '') + (t.dataset.to ? ':' + t.dataset.to : ''), id = RX_ACT.get(k) || RX_ACT.get(a);
  if (id && !RX.used[id] && (RX_ACT.get(k) || !t.dataset.view)) { RX.used[id] = keyOf(today()); rxSave(); }
}, true);
function rxGo(f) {
  RX.used[f.id] = RX.used[f.id] || keyOf(today()); rxSave();
  if (sheet) closeSheet(); if (typeof closePlus === 'function') closePlus();
  if (typeof f.go === 'function') { f.go(); return; }
  // Press the feature's own button, so it behaves exactly the same.
  const b = document.createElement('button'); b.hidden = true; b.dataset.act = f.go.act;
  for (const [n, x] of Object.entries(f.go)) if (n !== 'act') b.dataset[n] = typeof x === 'function' ? x() : x;
  document.body.appendChild(b); b.click(); b.remove();
}

// Go to a screen and point at a button there, for things the map shouldn't do for you (like ticking a hard day).
function rxShow(sel, view) {
  ui.view = view; if (view === 'day') ui.date = today(); render();
  requestAnimationFrame(() => { const el = document.querySelector(sel); if (!el) return; el.scrollIntoView({ block: 'center', behavior: 'smooth' }); el.classList.add('rx-flash'); setTimeout(() => el.classList.remove('rx-flash'), 2400); });
}
// 🗺️ Everything in Rhythm
function rxMapSheet() {
  const q = (sheet.q || '').trim().toLowerCase(), fs = RX_FEATURES.filter(rxOn).filter(f => !q || (f.t + ' ' + f.d).toLowerCase().includes(q));
  const newN = RX_FEATURES.filter(rxOn).filter(f => !rxUsed(f)).length;
  const body = `<p class="muted rx-intro">Everything Rhythm can do, in one place. ✨ marks what you haven't tried yet${newN ? ` (${newN})` : ''}.</p>
    <input class="input rx-q" type="search" placeholder="Filter, for example timer, freezer, calm" value="${esc(sheet.q || '')}" aria-label="Filter features" data-rx-q>
    ${RX_GROUPS.map(([g, e, l]) => { const xs = fs.filter(f => f.g === g); return xs.length ? `<h3 class="rx-g">${e} ${l}</h3><ul class="rx-list">${xs.map(f => `<li><button class="rx-item" data-act="rx-go" data-v="${f.id}"><span class="rx-e">${f.e}</span><span class="rx-tt"><b>${esc(f.t)}${rxUsed(f) ? '' : ' <i class="rx-new">✨ new for you</i>'}</b><small>${esc(f.d)}</small></span><span class="rx-arrow">›</span></button></li>`).join('')}</ul>` : ''; }).join('')}
    ${fs.length ? '' : '<p class="muted">Nothing matches. Try another word.</p>'}`;
  return ['🗺️ Everything in Rhythm', body, '<button class="btn" data-act="close">Close</button>'];
}
const rxMapOpen = () => { if (typeof closePlus === 'function') closePlus(); openSheet({ kind: 'rx-map', q: '' }); };
document.addEventListener('input', e => {
  if (!e.target.matches('[data-rx-q]') || !sheet || sheet.kind !== 'rx-map') return;
  sheet.q = e.target.value; const pos = e.target.selectionStart; renderSheet();
  const i = document.querySelector('[data-rx-q]'); if (i) { i.focus(); try { i.setSelectionRange(pos, pos); } catch (_) {} }
});

// ✨ Try something new: at most one card a day, about a feature you haven't used yet.
function rxTipFeature() {
  const tk = keyOf(today());
  const pool = RX_FEATURES.filter(f => f.tip && rxOn(f) && !rxUsed(f) && !RX.no[f.id]);
  if (!pool.length) return null;
  if (RX.tipDay === tk) return pool.find(f => f.id === RX.tipShown) || null;
  const i = Math.abs([...tk].reduce((a, c) => a * 31 + c.charCodeAt(0), 7)) % pool.length;
  RX.tipDay = tk; RX.tipShown = pool[i].id; rxSave(); return pool[i];
}
function rxTipCard() {
  if (!state.settings.introSeen || RX.tipsOff) return '';
  const f = rxTipFeature(); if (!f) return '';
  return `<section class="card rx-tip slim"><button class="rx-tl" data-act="rx-go" data-v="${f.id}" title="${esc(f.tip)}"><span class="rx-e">${f.e}</span><span class="rx-tt"><small>✨ Try</small> <b>${esc(f.t)}</b> · ${esc(f.d)}</span><span class="dsf-a">›</span></button><button class="rx-x" data-act="rx-tip-no" data-v="${f.id}" aria-label="Not now">✕</button></section>`;
}

// ✨ What's new: shown once after an update. Add a line here with each version.
const RX_NEWS = [
  [97, ['🥪 Lunches without real cooking: sandwiches, wraps, lunch boxes and bakes', '🔎 Filters in Plan my week']],
  [98, ['🗺️ Everything in Rhythm: every feature in one list, under ＋ and in Settings', '✨ A small "Try something new" tip on Today, at most once a day', '📋 Meal prep options as short rows: tap one to see the details', '⚙️ Settings in groups', '↩️ The back gesture closes what you opened, and each tab remembers where you scrolled']],
  [99, ['📅 Meal prep opens with your whole week: every meal per day, with kcal, and the day\'s list underneath', '⇄ Exchanging an item keeps its amount (20 g stays 20 g), and you can type the grams', '😴 Sleep in one place, and Today so far as tiles', '🥄 Spoons as one slim row, then a small badge by the date', '✉️ Letters from Pom are in 🌟 Look back']],
  [100, ['🍽️ Tap Food in "Today so far" for today\'s meals as a timeline, with what you planned', '⇄ Swap a planned meal for another in one tap, and the other days too if you like', '⭐ Cookbook and My foods are one tab, Mine, with every Meal prep recipe to search, and your own meals as dinners', '🥗 Logging a meal offers what you prepped first; the rest is under ＋ More', '🛒 One shopping list, in Meal prep']],
  [101, ['🧠 Plan: one brain dump line at the top, to the inbox or straight into today', '🌀 From before: Today in one tap, the rest behind ⋯, or all to today at once', '🍳 Plan\'s Food group shows only what to make or cook; 🕒 Your day is folded', '📌 Plan a to-do for any of the next days']],
  [102, ['🗺️ Journey: topics with nothing yet on one line, and a new week opens on last week', '🔎 One patterns card; the reflection and the bigger Feelings pictures fold away', '🌈 Pom: level and today\'s glow on top, then the map; stickers and finds folded', '🍽️ Dinners you planned with your own meals are back']],
  [103, ['➕ The wheel: 🧠 To-do, and 🍽️ Food opens the meal that is due now', '📌 The wheel\'s buttons always stay in the same place', '🌙 Settings: Routines & sleep has its own group; all reminders sit together', '🧩 Parts of Rhythm is in My day']],
  [104, ['🎨 Craft is back in the bottom bar: Today · Food · ＋ · Plan · Craft', '🗺️ Journey and 🏝️ Pom are under Go to, at the top of the ＋ menu']],
  [105, ['🌱 Good thing from ＋: one tap and done', '💭 Mood: feelings first, the rest under ＋ More', '😴 Sleep & body asks only the part of the day you are in', '🧘 Breathe & calm suggests one exercise for now']],
  [106, ['🌅 A Good morning share at 07:00: how you slept and how you are doing', '📅 The calendar reminder now adds both share times']],
  [107, ['🧭 Today: one Next up row under Pom, with the next two one tap away (✓ done, ↷ later, ▶ now)', '🧭 Tap Next up for Focus: timer, work along, routines and anchors', '🥄 1 or 2 spoons makes a gentle day that counts as enough, so there is no separate Hard day button', '✨ Tips and the trio as one line each']],
  [108, ['🏃 A movement plan: one thing a day, with eGym on Friday, walks, home sessions and a rest day', '⚡ Energy boosts of 2, 5 and 10 minutes for hard days, lying or sitting, guided by Pom', '🏠 Home sessions without equipment, with gentle seated versions', '🚲 Bike rides and your own walking routes']],
  [109, ['🖼️ A drawing for every exercise, moving between its two poses', '🏃 ＋ › Move: today\'s move and the energy boosts in one small sheet', '📏 A much shorter Move page: your week as 7 days, then Move with Pom']],
  [110, ['📊 Your pixels at the bottom of Today: your day row by row, your month and your year', '📈 Journey says how a week or month compares with the one before', '🥄 Spoons in Sleep & body, moving split by kind, and when you tend to eat', '📚 Pom\'s page: read the bedtime stories and night adventures again']],
  [111, ['🏡 Pom\'s nook is a big room under the map: tap it to arrange your finds', '🏝️ Tap an island on Pom\'s map to see what was found there, with the story', '📚 A Reading corner on Pom\'s page: bedtime story, adventures and letters', '🧶 Each yarn ball has its own colour']],
  [112, ['🛒 The shopping list shows how much you need, sorted in supermarket sections', '🖨️ Print the week on A4: the week for the fridge, the recipes, and the shopping list by section or per meal']],
  [113, ['🛒 Every item on the meal prep shopping list has an amount now; spices and sauces you may have say “check cupboard”', '🍯 Butter chicken, korma, nasi goreng, teriyaki, honey soy and cheese sauce are made at home: the recipes show how, the list has the ingredients']],
];
const RX_VER = RX_NEWS[RX_NEWS.length - 1][0];
function rxNewsCard() {
  if (!state.settings.introSeen) { if (RX.news !== RX_VER) { RX.news = RX_VER; rxSave(); } return ''; }
  if (RX.news === undefined) RX.news = 97; // installed before this card existed
  if (RX.news >= RX_VER) return '';
  const items = RX_NEWS.filter(([v]) => v > RX.news).flatMap(([, xs]) => xs);
  return `<section class="card rx-news"><h2>✨ New in Rhythm</h2><ul>${items.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    <div class="btn-row"><button class="btn sm primary" data-act="rx-news-ok">Got it</button><button class="btn sm soft" data-act="rx-map">🗺️ See everything</button></div></section>`;
}
document.addEventListener('click', e => {
  const t = e.target.closest('[data-act^="rx-"]'); if (!t) return;
  const v = t.dataset.v;
  switch (t.dataset.act) {
    case 'rx-map': rxMapOpen(); break;
    case 'rx-go': { const f = RX_FEATURES.find(x => x.id === v); if (f) rxGo(f); break; }
    case 'rx-tip-no': RX.no[v] = keyOf(today()); rxSave(); render(); toast('OK, that tip won\'t come back', { label: 'Undo', fn: () => { delete RX.no[v]; rxSave(); render(); } }); break;
    case 'rx-news-ok': RX.news = RX_VER; rxSave(); render(); break;
    case 'rx-tips': RX.tipsOff = !RX.tipsOff; rxSave(); render(); break;
  }
});

// ↩️ The phone's back gesture: close the open sheet, then the Settings group, then go back to Today, and only then leave.
const rxBackable = () => !!sheet || !!document.querySelector('#plus-root') || (ui.view === 'settings' && ui.setTab && ui.setTab !== 'home') || ui.view !== 'day';
let rxSkipPop = false;
function rxSyncBack() {
  const want = rxBackable(), has = history.state && history.state.rx;
  if (want && !has) history.pushState({ rx: 1 }, '');
  else if (!want && has) { rxSkipPop = true; history.back(); }
}
window.addEventListener('popstate', () => {
  if (rxSkipPop) { rxSkipPop = false; return; }
  if (document.querySelector('#plus-root')) closePlus();
  else if (sheet) closeSheet();
  else if (ui.view === 'settings' && ui.setTab && ui.setTab !== 'home') { ui.setTab = 'home'; render(); window.scrollTo(0, 0); }
  else if (ui.view !== 'day') { ui.view = 'day'; ui.date = today(); render(); }
  setTimeout(rxSyncBack, 0);
});
// Sheets and the ＋ wheel open and close outside render(): check after every tap.
document.addEventListener('click', () => setTimeout(rxSyncBack, 0));

// 📜 Each tab remembers where you scrolled.
const rxScrollKey = () => ui.view + (ui.view === 'food' ? ':' + (ui.fdTab || 'day') + (ui.fdTab === 'prep' ? ':' + (ui.sbKind || 'breakfast') : '') : ui.view === 'settings' ? ':' + (ui.setTab || 'home') : '');
const RX_SCROLL = {}; let rxLastKey = null, rxRestoring = false;
window.addEventListener('scroll', () => { if (!rxRestoring && rxLastKey && !sheet) RX_SCROLL[rxLastKey] = window.scrollY; }, { passive: true });
function rxAfterRender() {
  const k = rxScrollKey();
  if (k !== rxLastKey) { const y = RX_SCROLL[k] || 0; rxLastKey = k; rxRestoring = true;
    requestAnimationFrame(() => { window.scrollTo(0, y); setTimeout(() => { rxRestoring = false; }, 50); }); }
  rxSyncBack();
}
