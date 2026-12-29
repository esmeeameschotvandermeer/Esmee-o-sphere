'use strict';
/* ---------- Good things: add, never subtract ----------
   Three small helpers on the Food page that never show what you ate "wrong":
   1. Add one good thing: one tap when you add fruit, veg, nuts… Each one grows a plant in this week's garden.
   2. Chocolate, plus: a treat is fine. Want to give it a partner? Pairing ideas, one tap to note it.
   3. How did I feel after: right after eating (within 15 minutes), one tap for how your body feels.
      Over time it shows your own patterns, not rules. */
const ADDS = {
  fruit: ['🍎', 'Fruit', '🌷'], veg: ['🥦', 'Veg', '🌿'], nuts: ['🥜', 'Nuts or seeds', '🌻'],
  beans: ['🫘', 'Beans or lentils', '🍀'], grain: ['🌾', 'Wholegrain', '🌾'], water: ['💧', 'Water', '🌱'],
  pair: ['🍫', 'Treat with a partner', '🌼'],
};
const ADD_KEYS = ['fruit', 'veg', 'nuts', 'beans', 'grain', 'water'];
// Treats with a partner: keep the chocolate, add something next to it.
const PAIRS = [
  ['🍓', 'Strawberries dipped in melted chocolate', 'fruit'],
  ['🍌', 'Banana slices with chocolate sprinkles', 'fruit'],
  ['🥣', 'Yoghurt with grated chocolate on top', 'fruit'],
  ['🥜', 'Two squares of dark chocolate and a handful of nuts', 'nuts'],
  ['🍏', 'Apple slices with a little chocolate spread', 'fruit'],
  ['🍇', 'Frozen grapes next to your chocolate', 'fruit'],
  ['🍊', 'A clementine with your hot chocolate', 'fruit'],
  ['🫐', 'Blueberries stirred into chocolate custard (vla)', 'fruit'],
  ['🍐', 'Pear pieces with a chocolate dip', 'fruit'],
  ['🍒', 'Raspberries or cherries with a chocolate bar', 'fruit'],
  ['🍞', 'Hagelslag on wholemeal bread instead of white', 'grain'],
  ['🥛', 'A glass of milk or water with your treat', 'water'],
];
const FEEL = [[4, '⚡', 'Energised'], [3, '🙂', 'Fine'], [2, '😴', 'Sluggish'], [1, '😣', 'Heavy']];
const FEEL_OF = Object.fromEntries(FEEL.map(f => [f[0], f]));
const FEEL_WHAT = { sweet: ['🍫', 'Something sweet'], snack: ['🥨', 'Savoury snack'], light: ['🥪', 'Bread or a light bite'], meal: ['🍝', 'A proper meal'], fresh: ['🥗', 'Something fresh'], fruit: ['🍎', 'Fruit'] };
const FEEL_WINDOW = 15; // minutes after eating that the question is asked

function normAdd(a) {
  if (!a || typeof a !== 'object' || !ADDS[a.k]) return null;
  const o = { id: str(a.id, 40) || uid(), at: isHM(a.at) ? a.at : null, k: a.k };
  if (str(a.t, 80)) o.t = str(a.t, 80);
  return o;
}
function normFeel(f) {
  if (!f || typeof f !== 'object') return null;
  const o = { id: str(f.id, 40) || uid(), at: isHM(f.at) ? f.at : null, w: FEEL_WHAT[f.w] ? f.w : null };
  const e = clampInt(f.e, 1, 4); if (e) o.e = e;
  if (str(f.t, 120)) o.t = str(f.t, 120);
  if (str(f.r, 40)) o.r = str(f.r, 40);
  return o.w || o.e || o.r ? o : null; // with only r: a meal you said "not now" to
}

/* --- 1. Add one good thing --- */
function addGood(k, t) {
  if (!ADDS[k]) return;
  const dk = keyOf(today()), d = dayOf(dk, true), a = { id: uid(), at: nowHM(), k };
  if (t) a.t = str(t, 80);
  (d.adds = d.adds || []).push(a);
  save(); render();
  toast(`${ADDS[k][2]} ${goodLine(weekAdds().length)}`, { label: 'Undo', fn: () => { const dd = state.days[dk]; if (dd && dd.adds) { dd.adds = dd.adds.filter(x => x.id !== a.id); if (!dd.adds.length) delete dd.adds; cleanDay(dk); save(); render(); } } });
  return a;
}
function delGood(id) {
  const dk = keyOf(today()), d = state.days[dk]; if (!d || !d.adds) return;
  d.adds = d.adds.filter(x => x.id !== id); if (!d.adds.length) delete d.adds;
  cleanDay(dk); save(); render();
}
function weekAdds(from) {
  const mon = mondayOf(from || today()), out = [];
  for (let i = 0; i < 7; i++) { const d = state.days[keyOf(addDays(mon, i))]; if (d && d.adds) out.push(...d.adds); }
  return out;
}
function goodLine(n) {
  const lines = ['A new plant in your garden.', 'Pom watered it for you.', 'Your garden grows.', 'That counts.', 'One more good thing.'];
  return n === 1 ? 'The first plant this week.' : `${lines[n % lines.length]} ${n} this week.`;
}
function gardenHtml() {
  const wk = weekAdds(), last = weekAdds(addDays(today(), -7)).length;
  const plants = wk.slice(0, 35).map(a => `<span title="${esc(ADDS[a.k][1])}">${ADDS[a.k][2]}</span>`).join('');
  const empty = Math.max(0, 7 - wk.length);
  return `<div class="gf-garden" aria-label="${plural(wk.length, 'good thing')} this week">${plants}${'<i></i>'.repeat(empty)}</div>
    <small class="muted">${wk.length ? `${plural(wk.length, 'good thing')} this week` : 'Your garden for this week. Every good thing you add plants something.'}${last ? ` · last week ${last}` : ''}${wk.length > 35 ? ` · ${wk.length - 35} more not shown` : ''}</small>`;
}
function goodCard(compact) {
  const d = state.days[keyOf(today())] || {}, mine = d.adds || [];
  return `<section class="card gf-card ${compact ? 'gf-compact' : ''}"><h2>🌱 Add one good thing <small>nothing else to log</small></h2>
    ${compact ? '' : '<p class="hint" style="margin:0 0 8px">Just tap when you add something. What else you ate doesn\'t count, and never counts against you.</p>'}
    <div class="chips gf-add">${ADD_KEYS.map(k => `<button class="chip" data-act="gf-add" data-v="${k}">${ADDS[k][0]} ${esc(ADDS[k][1])}</button>`).join('')}</div>
    <button class="btn gf-treat" data-act="gf-pair">🍫 Having a treat? Give it a partner</button>
    ${gardenHtml()}
    ${mine.length ? `<div class="gf-today">${mine.map(a => `<span class="chip on">${ADDS[a.k][0]} ${esc(a.t || ADDS[a.k][1])}${a.at ? ` <small>${a.at}</small>` : ''}<button class="nx-x" data-act="gf-del" data-id="${esc(a.id)}" aria-label="Remove ${esc(a.t || ADDS[a.k][1])}">×</button></span>`).join('')}</div>` : ''}
  </section>`;
}

// From the ＋ wheel: just the chips. One tap adds it and closes the sheet.
function gfSheet() {
  const d = state.days[keyOf(today())] || {}, mine = d.adds || [];
  return ['🌱 Add one good thing', `<p class="hint" style="margin:0 0 10px">Tap what you added. What else you ate doesn't count, and never counts against you.</p>
    <div class="chips gf-add gf-big">${ADD_KEYS.map(k => `<button class="chip" data-act="gf-add" data-v="${k}">${ADDS[k][0]} ${esc(ADDS[k][1])}</button>`).join('')}</div>
    ${mine.length ? `<p class="hint" style="margin:10px 0 0">Today: ${mine.map(a => `${ADDS[a.k][0]} ${esc(a.t || ADDS[a.k][1])}`).join(' · ')}</p>` : ''}`,
    `<button class="btn soft" data-act="gf-pair">🍫 Having a treat? Give it a partner</button><span class="spacer"></span><button class="btn" data-act="close">Close</button>`];
}

/* --- 2. Chocolate, plus --- */
function openPair() { openSheet({ kind: 'pair', input: '' }); }
function pairSheet() {
  return ['🍫 Chocolate, plus', `<div class="kind-box"><p><b>Your treat is allowed.</b> No need to swap it for something "better".</p><p>Want to give it a partner? Something next to it, not instead of it. Tap the one you had and it grows a flower in your garden.</p></div>
    <div class="gf-pairs">${PAIRS.map(([e, l], i) => `<button class="gf-pr" data-act="gf-pair-pick" data-i="${i}"><span class="e">${e}</span><span>${esc(l)}</span></button>`).join('')}</div>
    <div class="field"><label for="gf-own">Your own partner</label><div class="inline"><input class="input" id="gf-own" maxlength="80" placeholder="Like: mandarin with my cookie" enterkeyhint="done"><button class="btn" data-act="gf-pair-own">Add</button></div></div>
    <p class="hint">No partner today? That's fine too. Sit down, take your time and really taste it.</p>`,
    '<span class="spacer"></span><button class="btn" data-act="close">Close</button>'];
}
function pairPick(t) {
  closeSheet();
  const a = addGood('pair', t);
  // A treat is something you just ate: the "how do you feel" question follows on the Food page.
  if (a && ui.view !== 'food') { ui.view = 'food'; ui.fdTab = 'day'; ui.date = today(); render(); window.scrollTo(0, 0); }
}

/* --- 3. How did I feel after (asked within 15 minutes of eating) --- */
const SWEET_RE = /choc|cake|taart|koek|cookie|biscuit|snoep|candy|sweet|ijs\b|ice cream|dessert|donut|brownie|stroopwafel|drop\b|gummy|winegum|muffin|vla|pudding|nutella|hagelslag|tompouce|appeltaart|gebak|pastry|croissant/i;
function eatWhat(e, slot) {
  const names = (e.items || []).map(i => i.name).join(' ');
  if (SWEET_RE.test(names)) return 'sweet';
  if (slot && slot !== 'extra') return 'meal';
  return names ? 'snack' : null;
}
// What was eaten in the last 15 minutes that hasn't been rated yet (newest first).
function feelPending() { return feelCands()[0] || null; }
function feelCands() {
  const k = keyOf(today()), d = state.days[k]; if (!d) return [];
  const now = nowMin(), fresh = at => { const m = toMin(at); return m != null && now - m >= 0 && now - m <= FEEL_WINDOW; };
  const rated = new Set((d.feels || []).map(f => f.r).filter(Boolean)), cand = [];
  for (const f of d.feels || []) if (!f.e && !f.r && fresh(f.at)) cand.push({ kind: 'feel', id: f.id, at: f.at, w: f.w, t: f.t || (FEEL_WHAT[f.w] || [])[1] });
  for (const [slot, e] of Object.entries(d.meals || {})) if (fresh(e.at) && !rated.has(e.id)) { const m = state.settings.meals.find(x => x.id === slot); cand.push({ kind: 'eat', id: e.id, at: e.at, w: eatWhat(e, slot), t: (e.items || []).length ? e.items.map(itemLabel).join(', ') : (m ? m.name : 'Your meal') }); }
  for (const e of d.extra || []) if (fresh(e.at) && !rated.has(e.id)) cand.push({ kind: 'eat', id: e.id, at: e.at, w: eatWhat(e), t: (e.items || []).length ? e.items.map(itemLabel).join(', ') : 'Something in between' });
  for (const a of d.adds || []) if (a.k !== 'water' && fresh(a.at) && !rated.has(a.id)) cand.push({ kind: 'add', id: a.id, at: a.at, w: a.k === 'pair' ? 'sweet' : a.k === 'fruit' ? 'fruit' : 'fresh', t: a.t || ADDS[a.k][1] });
  cand.forEach((c, i) => { c.i = i; }); // same minute: the one noted last comes first
  cand.sort((a, b) => toMin(b.at) - toMin(a.at) || (b.kind === 'feel') - (a.kind === 'feel') || b.i - a.i);
  return cand;
}
// One question per eating moment: answering (or "not now") covers everything else eaten in those 15 minutes too.
function feelCoverRest(d, but) {
  for (const c of feelCands()) { if (c.id === but) continue;
    if (c.kind === 'feel') d.feels = d.feels.filter(x => x.id !== c.id); else d.feels.push({ id: uid(), at: c.at, r: c.id }); }
}
function feelJustAte(w) {
  if (!FEEL_WHAT[w]) return;
  const d = dayOf(keyOf(today()), true);
  (d.feels = d.feels || []).push({ id: uid(), at: nowHM(), w });
  save(); render();
}
function feelRate(id, e) {
  const k = keyOf(today()), d = dayOf(k, true), p = feelPending(), lv = clampInt(e, 1, 4); if (!lv) return;
  d.feels = d.feels || [];
  const f = d.feels.find(x => x.id === id);
  if (f) f.e = lv;
  else if (p && p.id === id) d.feels.push({ id: uid(), at: p.at, w: p.w, t: str(p.t, 120), r: id, e: lv });
  else return;
  feelCoverRest(d, f ? f.id : id);
  save(); render();
  toast(`${FEEL_OF[lv][1]} Noted. Your body's own notes, not a score.`);
}
function feelSkip(id) {
  const k = keyOf(today()), d = state.days[k]; if (!d) return;
  d.feels = d.feels || [];
  feelCoverRest(d, id);
  const f = d.feels.find(x => x.id === id);
  if (f) d.feels = d.feels.filter(x => x.id !== id);
  else d.feels.push({ id: uid(), at: nowHM(), r: id }); // remembered as skipped: left out of patterns
  if (!d.feels.length) delete d.feels;
  cleanDay(k); save(); render();
}
function feelAskHtml(p) {
  return `<div class="gf-ask"><b>How do you feel, right after ${p.t ? esc(p.t.length > 50 ? p.t.slice(0, 48) + '…' : p.t.charAt(0).toLowerCase() + p.t.slice(1)) : 'eating'}?</b>
    <div class="gf-feel">${FEEL.map(([v, e, l]) => `<button data-act="gf-feel" data-id="${esc(p.id)}" data-v="${v}"><span>${e}</span>${l}</button>`).join('')}</div>
    <button class="linkbtn" data-act="gf-feel-skip" data-id="${esc(p.id)}">Not now</button></div>`;
}
function feelCard() {
  const p = feelPending();
  let h = `<section class="card gf-card" id="gf-feel"><h2>🫶 How did I feel after? <small>within 15 minutes</small></h2>`;
  if (p) h += feelAskHtml(p);
  else h += `<p class="hint" style="margin:0 0 8px">Just ate? Tap what it was, then how your body feels. Asked only in the first 15 minutes, while you can still feel it.</p>
    <div class="chips">${Object.entries(FEEL_WHAT).map(([k, [e, l]]) => `<button class="chip" data-act="gf-ate" data-v="${k}">${e} ${esc(l)}</button>`).join('')}</div>`;
  return h + feelPatterns() + '</section>';
}
// Your own patterns: per kind of food, how you usually felt after. Last 60 days.
function feelPatterns() {
  const by = {}, t0 = today(); let n = 0;
  for (let i = 0; i < 60; i++) { const d = state.days[keyOf(addDays(t0, -i))]; if (!d) continue;
    for (const f of d.feels || []) if (f.e && f.w) { (by[f.w] = by[f.w] || []).push(f.e); n++; } }
  if (n < 3) return `<p class="hint gf-pat-hint">${n ? `${n} noted so far. ` : ''}After a few, your own patterns show up here.</p>`;
  const rows = Object.entries(by).filter(([, l]) => l.length >= 2).sort((a, b) => b[1].length - a[1].length).map(([w, l]) => {
    const cnt = [4, 3, 2, 1].map(v => l.filter(x => x === v).length), top = [4, 3, 2, 1][cnt.indexOf(Math.max(...cnt))];
    const bar = [4, 3, 2, 1].map((v, i) => cnt[i] ? `<i class="gf-b${v}" style="flex:${cnt[i]}" title="${FEEL_OF[v][2]}: ${cnt[i]}"></i>` : '').join('');
    return `<div class="gf-pr-row"><span class="e">${FEEL_WHAT[w][0]}</span><span class="t"><b>${esc(FEEL_WHAT[w][1])}</b><small>${cnt.filter(c => c === Math.max(...cnt)).length > 1 ? `a mix (${l.length} times)` : `mostly ${FEEL_OF[top][1]} ${FEEL_OF[top][2].toLowerCase()} (${Math.max(...cnt)} of ${l.length})`}</small><span class="gf-bar">${bar}</span></span></div>`;
  }).join('');
  return rows ? `<div class="gf-pat"><b>What your body told you <small>last 60 days</small></b>${rows}<p class="hint">Your own notes, not rules. Use them however you like.</p></div>` : '';
}
// A small card on Today while the 15 minutes are running.
function feelTodayCard() {
  const p = feelPending();
  return p ? `<section class="card gf-card">${feelAskHtml(p)}</section>` : '';
}
