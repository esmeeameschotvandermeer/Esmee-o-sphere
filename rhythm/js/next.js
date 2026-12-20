'use strict';
/* ---------- Roadmap "Next": energy check, pattern finder, cookbook with plan and shopping list,
   seasonal Pom, stickers from the kids ---------- */

/* ================= Energy check: how many spoons today? ================= */
// One tap in the morning. On a low day (1 or 2 spoons) Today asks for less: no trio, a kind line, only the basics.
const SPOON_WORDS = { 1: 'Running on empty', 2: 'Low', 3: 'Okay', 4: 'Good', 5: 'Full of energy' };
const spoonsOf = k => (state.days[k] || {}).spoons || null;
const lowSpoons = k => { const s = spoonsOf(k); return !!s && s <= 2; };
const spoonRow = n => '🥄'.repeat(n);
function spoonCard(k) {
  if (k !== keyOf(today())) return '';
  const s = spoonsOf(k), pick = sel => `<div class="spoons" role="group" aria-label="Spoons today">${[1, 2, 3, 4, 5].map(n => `<button class="spoon ${sel === n ? 'on' : ''}" data-act="nx-spoon" data-v="${n}" aria-pressed="${sel === n}" aria-label="${n} ${n === 1 ? 'spoon' : 'spoons'}: ${SPOON_WORDS[n]}"><span>${spoonRow(n)}</span><small>${n}</small></button>`).join('')}</div>`;
  if (!s || ui.spoonEdit) return `<section class="card nx-spoon-card"><b>🥄 How many spoons do you have today?</b><small class="muted">Your energy for the day, from 1 to 5. Today adjusts to it.</small>${pick(s)}</section>`;
  if (s <= 2) return `<section class="card nx-spoon-card low"><div class="row"><div><b>${spoonRow(s)} A low-spoon day</b><small>Today only asks for meals, water and rest. Everything else can wait. ${pomOn() ? `${esc(pomName())} thinks that's plenty.` : 'That\'s plenty.'}</small></div><button class="btn sm soft" data-act="nx-spoon-edit">Change</button></div></section>`;
  return `<button class="nx-spoon-chip" data-act="nx-spoon-edit" aria-label="Change today's spoons">${spoonRow(s)} <span>${SPOON_WORDS[s]} today</span></button>`;
}

/* ================= Pattern finder: plain sentences ================= */
// Compares days with and without something over the last 90 days. Only says something when both
// groups have at least 3 days and the difference is clear (20 points or more).
function patternFinds() {
  return memo('nx-pf', () => {
    const t0 = today(), rows = [];
    for (let i = 0; i < 90; i++) { const k = keyOf(addDays(t0, -i)), d = state.days[k]; if (!d || !hasData(d)) continue;
      const meals = activeMeals(d).filter(m => m.on), eaten = meals.filter(m => d.meals && d.meals[m.id]).length;
      const ce = cbDay(k), ph = typeof cyInfo === 'function' && cycleActive() && cycleStarts().length >= 2 ? cyInfo(k).phase : null;
      rows.push({ k, crave: (d.pauses || []).length + (d.resets || []).length > 0, short: d.sleep ? !!isShort(d.sleep) : null,
        regular: eatsOf(d).length ? eaten >= meals.length : null, moved: (d.moves || []).length + (d.ch || []).length > 0, crafted: !!(ce && (ce.projects || []).length),
        pleasant: (d.checkins || []).length ? d.checkins.some(c => c.emotions.some(w => EMO[w] === 'yellow' || EMO[w] === 'green')) : null,
        low: d.spoons ? d.spoons <= 2 : null, mornKept: rtFrac(d, 'morn') == null ? null : rtFrac(d, 'morn') >= 0.5, lut: ph ? ph === 'lut' : null }); }
    const tests = [
      ['short', 'crave', 'After a short night', 'After other nights', 'you had a craving'],
      ['regular', 'crave', 'On days with all your meals', 'On days with a meal missed', 'you had a craving'],
      ['crafted', 'crave', 'On days you crafted', 'On other days', 'you had a craving'],
      ['moved', 'pleasant', 'On days you moved', 'On other days', 'you noted a pleasant feeling'],
      ['moved', 'crave', 'On days you moved', 'On other days', 'you had a craving'],
      ['mornKept', 'crave', 'On days you did most of your morning routine', 'On other days', 'you had a craving'],
      ['mornKept', 'pleasant', 'On days you did most of your morning routine', 'On other days', 'you noted a pleasant feeling'],
      ['low', 'crave', 'On low-spoon days', 'On other days', 'you had a craving'],
      ['lut', 'crave', 'In the days before your period', 'In the rest of your cycle', 'you had a craving'],
      ['short', 'pleasant', 'After a short night', 'After other nights', 'you noted a pleasant feeling'],
    ];
    const out = [];
    for (const [c, o, yesL, noL, verb] of tests) {
      const yes = rows.filter(r => r[c] === true && r[o] != null), no = rows.filter(r => r[c] === false && r[o] != null);
      if (yes.length < 3 || no.length < 3) continue;
      const a = yes.filter(r => r[o]).length, b = no.filter(r => r[o]).length, ra = a / yes.length, rb = b / no.length;
      if (Math.abs(ra - rb) < 0.2) continue;
      out.push({ diff: Math.abs(ra - rb), good: (o === 'crave') === (ra < rb), text: `${yesL}, ${verb} on ${a} of ${plural(yes.length, 'day')}. ${noL}: ${b} of ${no.length}.` });
    }
    return { days: rows.length, list: out.sort((x, y) => y.diff - x.diff).slice(0, 5) };
  });
}
function patternFinderCard() {
  const { days, list } = patternFinds();
  return `<section class="card nx-pf"><h2>🔎 What tends to go together <small>last 90 days</small></h2>
    ${list.length ? `<ul>${list.map(x => `<li class="${x.good ? 'good' : ''}"><span aria-hidden="true">${x.good ? '🌱' : '🌧️'}</span>${esc(x.text)}</li>`).join('')}</ul><p class="hint" style="margin:6px 0 0">These are things that came together in your notes, not causes. Use them to plan something kind.</p>`
      : `<p class="muted" style="margin:0">${days < 21 ? `Patterns show up after a few weeks of notes. ${plural(days, 'day')} so far.` : 'No clear patterns right now. Things look even across your days.'}</p>`}</section>`;
}

/* ================= Cookbook, weekly plan and shopping list ================= */
// Cookbook = your meals built from ingredients, plus the meal combinations you had at least 3 times.
const planOf = k => (state.plan && state.plan[k]) || [];
function cookbook() {
  return memo('nx-cb', () => {
    const recs = state.dishes.filter(d => d.rec).map(d => ({ key: 'd:' + d.id, name: d.name, id: d.id, rec: true, ing: d.rec.ing, serv: d.rec.serv }));
    const c = new Map(), t0 = today();
    for (let i = 1; i <= 120; i++) { const d = state.days[keyOf(addDays(t0, -i))]; if (!d) continue;
      for (const e of eatsOf(d)) { if (!(e.items || []).length || e.items.length > 6) continue;
        const names = e.items.map(x => x.name), key = names.map(x => x.toLowerCase()).sort().join('|');
        if (e.items.length === 1 && recs.some(r => r.name.toLowerCase() === key)) continue;
        const o = c.get(key) || { n: 0, items: e.items }; o.n++; c.set(key, o); } }
    const favs = [...c.entries()].filter(([, o]) => o.n >= 3).sort((a, b) => b[1].n - a[1].n).slice(0, 20)
      .map(([key, o]) => ({ key: 'm:' + key, name: o.items.map(itemLabel).join(', '), n: o.n, items: o.items }));
    return [...recs.sort((a, b) => a.name.localeCompare(b.name)), ...favs];
  });
}
const cbEntry = key => cookbook().find(x => x.key === key);
function planWeek() { const m = ui.planOf || mondayOf(today()); return Array.from({ length: 7 }, (_, i) => addDays(m, i)); }
// Ingredients of everything planned from today to the end of the shown week, merged by name.
function shopAuto() {
  const tk = keyOf(today()), need = new Map();
  for (const dt of planWeek()) { const k = keyOf(dt); if (k < tk) continue;
    for (const p of planOf(k)) { const e = p.key && cbEntry(p.key);
      const ing = e ? (e.rec ? e.ing.map(i => ({ name: i.name, n: i.n || 1, p: i.p })) : e.items.map(i => ({ name: i.name, n: i.n || 1, p: i.p }))) : [{ name: p.t, n: 1 }];
      for (const i of ing) { const nk = i.name.toLowerCase(), o = need.get(nk) || { name: i.name, n: 0, for: new Set() }; o.n += i.n || 1; o.for.add(p.t); need.set(nk, o); } } }
  return [...need.values()].sort((a, b) => a.name.localeCompare(b.name));
}
function foodBookTab() {
  const tk = keyOf(today()), wk = planWeek(), book = cookbook(), S = state.shop || { manual: [], done: [] };
  const thisWeek = keyOf(wk[0]) === keyOf(mondayOf(today()));
  let h = `<section class="card"><h2>🗓️ Week plan <small>${thisWeek ? 'this week' : esc(dfmt(wk[0], { day: 'numeric', month: 'short' }) + ' to ' + dfmt(wk[6], { day: 'numeric', month: 'short' }))}</small></h2>
    <div class="btn-row" style="margin:-4px 0 8px"><button class="btn sm" data-act="nx-wk" data-d="-7" ${thisWeek ? 'disabled' : ''}>‹ This week</button><button class="btn sm" data-act="nx-wk" data-d="7" ${thisWeek ? '' : 'disabled'}>Next week ›</button></div>
    <div class="nx-plan">${wk.map(dt => { const k = keyOf(dt), ps = planOf(k), past = k < tk;
      return `<div class="nx-pd ${k === tk ? 'today' : ''} ${past ? 'past' : ''}"><b>${esc(dfmt(dt, { weekday: 'short' }))}<small>${dt.getDate()}</small></b><div class="nx-pi">${ps.map((p, i) => `<span class="chip on">${esc(p.t)}${past ? '' : `<button class="nx-x" data-act="nx-unplan" data-k="${k}" data-i="${i}" aria-label="Remove ${esc(p.t)}">×</button>`}</span>`).join('')}${past ? (ps.length ? '' : '<small class="muted">–</small>') : `<button class="chip" data-act="nx-plan-day" data-k="${k}" aria-label="Plan a meal for ${esc(dfmt(dt, { weekday: 'long' }))}">＋</button>`}</div></div>`; }).join('')}</div></section>`;
  const auto = shopAuto(), done = new Set(S.done || []);
  const items = [...auto.map(a => ({ id: 'a:' + a.name.toLowerCase(), t: a.name, sub: [...a.for].filter(f => f.toLowerCase() !== a.name.toLowerCase()).join(', '), n: a.n })), ...(S.manual || []).map(m => ({ id: 'm:' + m.id, t: m.t, manual: m.id }))];
  const left = items.filter(i => !done.has(i.id)).length;
  h += `<section class="card"><h2>🛒 Shopping list <small>${items.length ? `${left} of ${items.length} to get` : 'empty'}</small></h2>
    ${items.length ? `<ul class="nx-shop">${items.map(i => `<li class="${done.has(i.id) ? 'done' : ''}"><button class="nx-tick" data-act="nx-shop-tick" data-v="${esc(i.id)}" aria-pressed="${done.has(i.id)}">${done.has(i.id) ? '✓' : ''}</button><span>${i.n > 1 ? `${i.n}× ` : ''}${esc(i.t)}${i.sub ? `<small>for ${esc(i.sub)}</small>` : ''}</span>${i.manual ? `<button class="nx-x" data-act="nx-shop-del" data-v="${esc(i.manual)}" aria-label="Remove ${esc(i.t)}">×</button>` : ''}</li>`).join('')}</ul>` : '<p class="muted" style="margin:0 0 8px">Plan a meal from your cookbook and its ingredients land here.</p>'}
    <div class="inline"><input class="input" id="nx-shop-in" placeholder="Add something: milk, tea…" maxlength="60" enterkeyhint="done"><button class="btn" data-act="nx-shop-add">Add</button></div>
    ${items.length ? `<div class="btn-row" style="margin-top:8px"><button class="btn sm" data-act="nx-shop-share">📤 Send the list</button>${(S.manual || []).some(m => done.has('m:' + m.id)) ? '<button class="btn sm soft" data-act="nx-shop-clear">Remove ticked extras</button>' : ''}</div>` : ''}</section>`;
  h += `<section class="card"><h2>📖 My cookbook <small>${plural(book.length, 'meal')}</small></h2>
    ${book.length ? `<div class="nx-book">${book.map(b => `<div class="nx-bk"><span class="e">${b.rec ? '🍳' : '⭐'}</span><span class="t"><b>${esc(b.name)}</b><small>${b.rec ? `${plural(b.ing.length, 'ingredient')} · ${plural(b.serv, 'serving')}` : `you had this ${b.n} times`}</small></span>${b.rec ? `<button class="btn sm soft" data-act="nx-rec-open" data-v="${esc(b.id)}">Open</button>` : ''}<button class="btn sm" data-act="nx-plan-meal" data-v="${esc(b.key)}">＋ Plan</button></div>`).join('')}</div>` : '<p class="muted" style="margin:0 0 8px">Meals you make from ingredients, and meals you have often, collect here.</p>'}
    <button class="btn" data-act="rec-new" style="margin-top:8px">🍳 New meal from ingredients</button></section>`;
  return h;
}
// The picker: a day's meal from the cookbook (or typed), or a day for a cookbook meal.
function nxSheet() {
  if (sheet.what === 'day') {
    const dt = parseKey(sheet.k), book = cookbook();
    return [`🗓️ ${esc(dfmt(dt, { weekday: 'long', day: 'numeric', month: 'short' }))}`, `${book.length ? `<div class="nx-book">${book.map(b => `<button class="nx-bk pick" data-act="nx-plan-add" data-v="${esc(b.key)}"><span class="e">${b.rec ? '🍳' : '⭐'}</span><span class="t"><b>${esc(b.name)}</b></span><span class="dsf-a">＋</span></button>`).join('')}</div>` : '<p class="muted">Your cookbook is still empty.</p>'}
      <div class="field" style="margin-top:12px"><label for="nx-plan-in">Or type it</label><div class="inline"><input class="input" id="nx-plan-in" maxlength="80" placeholder="Pancakes, soup, eating out…"><button class="btn" data-act="nx-plan-type">Add</button></div></div>`, '<span class="spacer"></span><button class="btn" data-act="close">Done</button>'];
  }
  const e = cbEntry(sheet.key), tk = keyOf(today());
  const days = Array.from({ length: 14 }, (_, i) => addDays(today(), i));
  return [`＋ Plan ${esc(e ? e.name : '')}`, `<p class="lead">Which day?</p><div class="nx-days">${days.map(dt => { const k = keyOf(dt), has = planOf(k).some(p => p.key === sheet.key); return `<button class="chip ${has ? 'on' : ''}" data-act="nx-plan-on" data-k="${k}">${k === tk ? 'Today' : esc(dfmt(dt, { weekday: 'short', day: 'numeric' }))}${planOf(k).length ? ` <small>(${planOf(k).length})</small>` : ''}</button>`; }).join('')}</div>`, '<span class="spacer"></span><button class="btn primary" data-act="close">Done</button>'];
}
function planAdd(k, key, t) {
  state.plan = state.plan || {}; const l = state.plan[k] = state.plan[k] || [];
  if (key && l.some(p => p.key === key)) return false;
  l.push(key ? { t: t.slice(0, 80), key } : { t: t.slice(0, 80) }); memoReset(); save(); return true;
}
function plannedToday(k) { const ps = planOf(k); return ps.length ? `<div class="nx-today-plan">🗓️ Planned: ${ps.map(p => esc(p.t)).join(', ')}</div>` : ''; }

/* ================= Seasonal Pom ================= */
// What Pom wears: the season, the weather and the temperature of the day.
function pomOutfit(season, wk, w) {
  const t = w ? w.t : null, held = wk === 'rain' || wk === 'storm' ? '☂️' : null;
  let wear = { winter: '🧣', spring: '🌷', summer: '🕶️', autumn: '🍁' }[season];
  if (wk === 'snow' || (t != null && t <= 2)) wear = '🧣';
  else if (season === 'summer' && (wk === 'cloud' || wk === 'fog' || (t != null && t < 16))) wear = '🧢';
  else if (t != null && t >= 25) wear = '🕶️';
  return { wear, held, mitts: (wk === 'snow' || (t != null && t <= 0)) ? '🧤' : null };
}
function pomOutfitHtml(season, wk, w) {
  const o = pomOutfit(season, wk, w);
  return `<span class="pom-outfit" aria-hidden="true">${o.wear}</span>${o.held ? `<span class="pom-held" aria-hidden="true">${o.held}</span>` : ''}${o.mitts ? `<span class="pom-mitts" aria-hidden="true">${o.mitts}</span>` : ''}`;
}

/* ================= Stickers from the kids (Unolinguo on this device) ================= */
// Unolinguo leaves stickers in "rhythm.inbox"; they move to the Gifts & notes shelf here.
function takeInbox() {
  let box; try { box = JSON.parse(localStorage.getItem('rhythm.inbox') || '[]'); } catch (_) { box = []; }
  if (!Array.isArray(box) || !box.length) return;
  let n = 0, last = null;
  for (const raw of box) { const g = giftClean(raw); if (g && !g.error && !(state.gifts || []).some(x => x.id === g.id)) { storeGift(g); n++; last = g; } }
  try { localStorage.removeItem('rhythm.inbox'); } catch (_) {}
  if (n) { toast(n === 1 ? `${last.item ? last.item.emoji : '💌'} A sticker from ${last.from && last.from.name ? last.from.name : 'Unolinguo'}` : `💌 ${n} stickers from Unolinguo`); if (!sheet) render(); }
}

/* ---------- Clicks ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-act^="nx-"]'); if (!t) return;
  const v = t.dataset.v, S = () => (state.shop = state.shop || { manual: [], done: [] });
  switch (t.dataset.act) {
    case 'nx-spoon': { const k = keyOf(today()), d = dayOf(k, true); d.spoons = Number(v); ui.spoonEdit = false; memoReset(); save(); render(); if (d.spoons <= 2) toast('A gentle day. Only the basics today 🌱'); break; }
    case 'nx-spoon-edit': ui.spoonEdit = true; render(); break;
    case 'nx-wk': ui.planOf = addDays(planWeek()[0], Number(t.dataset.d)); render(); break;
    case 'nx-plan-day': openSheet({ kind: 'nx', what: 'day', k: t.dataset.k }); break;
    case 'nx-plan-meal': openSheet({ kind: 'nx', what: 'meal', key: v }); break;
    case 'nx-plan-add': { const b = cbEntry(v); if (b && planAdd(sheet.k, b.key, b.name)) toast(`🗓️ ${b.name}`); closeSheet(); render(); break; }
    case 'nx-plan-type': { const i = $('#nx-plan-in'), x = i && i.value.trim(); if (!x) break; planAdd(sheet.k, null, x); closeSheet(); render(); break; }
    case 'nx-plan-on': { const b = cbEntry(sheet.key), k = t.dataset.k; if (!b) break; const l = planOf(k), i = l.findIndex(p => p.key === b.key);
      if (i >= 0) { l.splice(i, 1); if (!l.length) delete state.plan[k]; memoReset(); save(); } else planAdd(k, b.key, b.name);
      sheet.keepScroll = true; renderSheet(); render(); break; }
    case 'nx-unplan': { const l = planOf(t.dataset.k); l.splice(Number(t.dataset.i), 1); if (!l.length) delete state.plan[t.dataset.k]; memoReset(); save(); render(); break; }
    case 'nx-rec-open': openRecipe(v); break;
    case 'nx-shop-tick': { const s = S(), i = s.done.indexOf(v); if (i >= 0) s.done.splice(i, 1); else s.done.push(v); save(); render(); break; }
    case 'nx-shop-add': { const i = $('#nx-shop-in'), x = i && i.value.trim(); if (!x) break; S().manual.push({ id: uid(), t: x.slice(0, 60) }); save(); render(); setTimeout(() => { const j = $('#nx-shop-in'); if (j) j.focus(); }, 0); break; }
    case 'nx-shop-del': { const s = S(); s.manual = s.manual.filter(m => m.id !== v); s.done = s.done.filter(d => d !== 'm:' + v); save(); render(); break; }
    case 'nx-shop-clear': { const s = S(), done = new Set(s.done); s.manual = s.manual.filter(m => !done.has('m:' + m.id)); s.done = s.done.filter(d => d.startsWith('a:')).slice(-300); save(); render(); break; }
    case 'nx-shop-share': { const s = S(), done = new Set(s.done), list = [...shopAuto().map(a => ({ id: 'a:' + a.name.toLowerCase(), t: (a.n > 1 ? a.n + '× ' : '') + a.name })), ...s.manual.map(m => ({ id: 'm:' + m.id, t: m.t }))].filter(i => !done.has(i.id));
      const text = `🛒 Shopping list\n${list.map(i => '• ' + i.t).join('\n')}`;
      if (navigator.share) navigator.share({ title: 'Shopping list', text }).catch(() => {}); else navigator.clipboard.writeText(text).then(() => toast('Copied the list'), () => toast('Could not copy the list'));
      break; }
  }
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Enter') return;
  if (e.target.id === 'nx-shop-in') { e.preventDefault(); const b = document.querySelector('[data-act="nx-shop-add"]'); if (b) b.click(); }
  if (e.target.id === 'nx-plan-in') { e.preventDefault(); const b = document.querySelector('[data-act="nx-plan-type"]'); if (b) b.click(); }
});
window.addEventListener('storage', e => { if (e.key === 'rhythm.inbox' && e.newValue && booted) takeInbox(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && booted) takeInbox(); });
