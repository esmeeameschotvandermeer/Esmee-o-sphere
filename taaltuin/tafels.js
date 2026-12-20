/* Tafels: times tables 1 to 12 inside Unolinguo, a different game for every table.
   The kid picks one or more tables; each is practised in order in its own game, then all of them
   mixed on treasure island. The cat gives the hints and sails the boat; finished rounds give XP and
   count for Unolinguo's trophies. Stars and the sums per table are kept in the kid's profile
   (profile.tafels), the settings in Unolinguo's settings (ttUpTo, ttSpeed).
   It runs in a shadow root on top of the page, so its styles (tafels.css) and Unolinguo's never mix.
   taaltuin.js hands over what it needs as window.TT_HOST; this file gives back window.Tafels. */
(() => {
'use strict';

const H = () => window.TT_HOST;

/* ---------- Strings (English and Dutch, by the kid's own language) ---------- */
const STR = {
  en: {
    title: 'Times tables', pickTables: 'Pick one or more tables', all: 'All', none: 'None', orderFirst: 'Start in order', start: 'Start!',
    go: "Let's go!", tableOf: 'Table of {b}', roundOf: 'Round {i} of {n}', mixedTitle: 'Mixed up!',
    mixedHow: 'Now all your tables are mixed up. Answer the sums to sail to the treasure!', mixedSub: 'Treasure island',
    inOrder: 'In order', mixed: 'Mixed', lookFirst: 'Look at the table first:',
    hintCount: 'Count in steps of {b}:', hintOne: 'One time {b} is just {b}.',
    wellDone: 'Well done!', firstTry: '{n} of {t} right the first time', again: 'Play again', other: 'Other tables',
    newSticker: 'New sticker!', newTrophy: 'New trophy!', right: 'right', time: 'time',
    stopQ: 'Stop practising?', stop: 'Yes, stop', keepGoing: 'No, keep going', back: 'Back',
    goal: 'GOAL!', saved: 'Saved!', strike: 'Strike!', liftoff: 'Lift-off!', treasure: 'Treasure!',
    tricky: 'Tricky:', noTricky: 'nothing tricky yet',
    catPick: ['Which tables shall we practise, {n}?', "Pick your tables, I'll help you!", "Let's do some sums, {n}!", 'Sums! I love sums!'],
    catGo: ['You can do this!', "I'll help if it's tricky.", 'Ready? Here we go!', "I'm right here with you!"],
    done3: ['Three stars! Wow!', "Perfect! I'm so proud!", "You're a star!"], done2: ['Nicely done!', 'Good going!'], done1: ['Done! More stars next time?', 'Good practice!'],
  },
  nl: {
    title: 'Tafels', pickTables: 'Kies een of meer tafels', all: 'Alle', none: 'Geen', orderFirst: 'Eerst op volgorde', start: 'Start!',
    go: 'Daar gaan we!', tableOf: 'Tafel van {b}', roundOf: 'Ronde {i} van {n}', mixedTitle: 'Door elkaar!',
    mixedHow: 'Nu gaan al je tafels door elkaar. Geef de antwoorden en vaar naar de schat!', mixedSub: 'Schateiland',
    inOrder: 'Op volgorde', mixed: 'Door elkaar', lookFirst: 'Kijk eerst naar de tafel:',
    hintCount: 'Tel in stappen van {b}:', hintOne: 'Eén keer {b} is gewoon {b}.',
    wellDone: 'Goed gedaan!', firstTry: '{n} van de {t} in één keer goed', again: 'Nog een keer', other: 'Andere tafels',
    newSticker: 'Nieuwe sticker!', newTrophy: 'Nieuwe trofee!', right: 'goed', time: 'tijd',
    stopQ: 'Stoppen met oefenen?', stop: 'Ja, stoppen', keepGoing: 'Nee, doorgaan', back: 'Terug',
    goal: 'GOAL!', saved: 'Gestopt!', strike: 'Strike!', liftoff: 'Lancering!', treasure: 'De schat!',
    tricky: 'Lastig:', noTricky: 'nog niets lastig',
    catPick: ['Welke tafels gaan we oefenen, {n}?', 'Kies je tafels, ik help je!', 'Zin in sommen, {n}?', 'Sommen! Daar hou ik van!'],
    catGo: ['Jij kunt dit!', 'Als het lastig is, help ik je.', 'Klaar? Daar gaan we!', 'Ik ben bij je!'],
    done3: ['Drie sterren! Wauw!', 'Perfect! Ik ben zo trots!', 'Jij bent een ster!'], done2: ['Mooi gedaan!', 'Goed bezig!'], done1: ['Gehaald! Volgende keer meer sterren?', 'Goed geoefend!'],
  },
};
const lang = () => (H().lang() === 'en' ? 'en' : 'nl');
const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (_, x) => v[x] ?? '');
const t = (k, v = {}) => fill(STR[lang()][k] ?? STR.en[k] ?? k, v);
const tr = o => o[lang()] || o.en;
const say = (k, v = {}) => { const list = STR[lang()][k]; return fill(list[Math.floor(Math.random() * list.length)], v); };

/* ---------- Data: profile.tafels and Unolinguo's settings ---------- */
const data = () => { const p = H().profile(); return p ? H().tafels(p) : null; };
const upTo = () => (H().settings().ttUpTo === 12 ? 12 : 10);
const starsOf = (T, b) => T.stars[b] || 0;
const cat = cls => H().catSVG(cls);

/* ---------- The shadow root with the screens ---------- */
const hostEl = document.createElement('div');
hostEl.id = 'tt'; hostEl.hidden = true;
document.body.appendChild(hostEl);
const root = hostEl.attachShadow({ mode: 'open' });
root.innerHTML = `<link rel="stylesheet" href="tafels.css?v=2"><div class="ttapp">
<section id="sTables" class="screen">
  <div class="top"><button class="icon-btn" id="ttBack" type="button" aria-label="Back">‹</button><div class="title">🧮 <span data-t="title"></span></div><div class="who" id="ttWho"></div></div>
  <div class="scroll">
    <div class="buddy" id="ttBuddy"></div>
    <p class="lead" data-t="pickTables"></p>
    <div id="tblGrid" class="tbl-grid"></div>
    <div class="opts"><button id="allBtn" class="btn small" type="button"></button><label class="check"><input type="checkbox" id="orderFirst"><span data-t="orderFirst"></span></label></div>
  </div>
  <div class="foot"><button id="startBtn" class="btn pri" type="button" data-t="start"></button></div>
</section>
<section id="sIntro" class="screen" hidden>
  <div class="top"><button class="icon-btn" data-quit type="button" aria-label="Stop">✕</button><div class="title" id="introRound"></div><div style="width:46px"></div></div>
  <div class="scroll"><div class="intro-card" id="introCard"></div><div class="buddy" id="introCat" style="margin-top:14px"></div></div>
  <div class="foot"><button id="goBtn" class="btn green" type="button" data-t="go"></button></div>
</section>
<section id="sGame" class="screen" hidden>
  <div class="gtop"><button class="icon-btn" data-quit type="button" aria-label="Stop">✕</button><span class="lbl" id="gLabel"></span><div class="bar"><i id="gBar"></i></div><span class="cnt" id="gCount"></span></div>
  <div class="qbar" id="qbar"><span id="qSum"></span><span>=</span><span class="ans empty" id="qAns">?</span></div>
  <div class="stage">
    <div class="hint" id="hint" hidden></div>
    <div class="scene" id="scene"></div>
    <div class="pad" id="pad"></div>
  </div>
</section>
<section id="sResults" class="screen" hidden>
  <div class="scroll" style="padding-top:calc(16px + env(safe-area-inset-top))">
    <div class="res-cat" id="resCat"></div>
    <div class="res-title" data-t="wellDone"></div>
    <div class="res-sub" id="resSub"></div>
    <div class="res-stats" id="resStats"></div>
    <div id="resNew"></div>
    <div class="res-list" id="resList"></div>
  </div>
  <div class="foot"><div class="btn-row"><button id="againBtn" class="btn green" type="button" data-t="again"></button><button id="otherBtn" class="btn blue" type="button" data-t="other"></button></div></div>
</section>
</div>`;


/* ---------- Little helpers ---------- */
const $ = s => root.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const rnd = n => Math.floor(Math.random() * n);
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const anim = (el, kf, o) => { try { return el.animate(kf, typeof o === 'number' ? { duration: o, easing: 'ease-in-out', fill: 'forwards' } : { fill: 'forwards', ...o }).finished.catch(() => {}); } catch { return Promise.resolve(); } };
const starRow = (n, of = 3) => `<span class="stars">${range(1, of).map(i => `<span class="s${i <= n ? ' on' : ''}">★</span>`).join('')}</span>`;
function mk(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
const pick = a => a[rnd(a.length)];

/* ---------- Sounds (made on the fly, no files) ---------- */
let AC = null;
function ac() {
  if (!H().settings().sound) return null;
  try {
    if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state === 'suspended') AC.resume();
  } catch { return null; }
  return AC;
}
function tone(f, dur = 0.12, type = 'sine', vol = 0.16, at = 0, to = 0) {
  const c = ac(); if (!c) return;
  const t0 = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t0);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(c.destination); o.start(t0); o.stop(t0 + dur + 0.02);
}
function noise(dur = 0.15, vol = 0.2, at = 0, hp = 800) {
  const c = ac(); if (!c) return;
  const t0 = c.currentTime + at, n = Math.floor(c.sampleRate * dur), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter();
  f.type = 'highpass'; f.frequency.value = hp; s.buffer = buf; g.gain.value = vol;
  s.connect(f); f.connect(g); g.connect(c.destination); s.start(t0);
}
const SFX = {
  tap: () => tone(520, 0.05, 'triangle', 0.08),
  ok: () => { tone(660, 0.12); tone(990, 0.18, 'sine', 0.16, 0.1); },
  bad: () => { tone(220, 0.22, 'triangle', 0.2, 0, 150); },
  pop: () => { noise(0.12, 0.35, 0, 1500); },
  whoosh: () => { noise(0.5, 0.18, 0, 300); },
  boing: () => tone(300, 0.3, 'sine', 0.2, 0, 700),
  bonk: () => { tone(160, 0.12, 'square', 0.12); noise(0.08, 0.2); },
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.16, i * 0.12)),
  fanfare: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, 0.25, 'square', 0.08, i * 0.13)),
};

function confetti(host, n = 40) {
  const r = host.getBoundingClientRect(), cols = ['#ff7a1a', '#2f80ed', '#22b35e', '#ffc21a', '#ef4f4f', '#8b5cf6'];
  for (let i = 0; i < n; i++) {
    const b = mk('i', 'bit'); b.style.background = cols[i % cols.length];
    b.style.left = (r.width / 2) + 'px'; b.style.top = (r.height * 0.4) + 'px';
    host.appendChild(b);
    const dx = (Math.random() - 0.5) * r.width * 1.1, dy = -r.height * (0.2 + Math.random() * 0.3);
    anim(b, [{ transform: 'translate(0,0) rotate(0)' }, { transform: `translate(${dx * 0.6}px,${dy}px) rotate(${rnd(360)}deg)`, offset: 0.4 },
      { transform: `translate(${dx}px,${r.height * 0.7}px) rotate(${rnd(720)}deg)`, opacity: 0 }], { duration: 1400 + rnd(700), easing: 'ease-out' }).then(() => b.remove());
  }
}
function toast(host, text, color = '#ffc21a', ms = 1100) {
  const e = mk('div', 'toast'); e.textContent = text; e.style.color = color; host.appendChild(e);
  return anim(e, [{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1.1)', opacity: 1, offset: 0.25 },
    { transform: 'translate(-50%,-50%) scale(1)', opacity: 1, offset: 0.8 }, { transform: 'translate(-50%,-60%) scale(1)', opacity: 0 }], { duration: ms }).then(() => e.remove());
}

/* ---------- Screens, opening and closing, and the Android back button ----------
   Opening the tables adds one history entry. Back on the table picker closes the tables (back to
   Unolinguo's home); during practice (intro, game) back asks whether to stop; on the results it goes
   to the table picker. */
const SCREENS = { tables: 'sTables', intro: 'sIntro', game: 'sGame', results: 'sResults' };
let cur = 'tables', opened = false;
function show(name) {
  for (const [k, id] of Object.entries(SCREENS)) root.getElementById(id).hidden = k !== name;
  cur = name;
  if (name === 'tables') drawTables(true);
}
function applyLang() {
  root.querySelectorAll('[data-t]').forEach(e => { e.textContent = t(e.dataset.t); });
  $('#ttBack').setAttribute('aria-label', t('back'));
}
function open() {
  if (!H().profile() || opened) return;
  importOld(true); // a kid added since the app opened may have stars waiting in the old app
  opened = true;
  applyLang();
  hostEl.hidden = false;
  document.getElementById('app').hidden = true;
  history.pushState({ tt: 1 }, '');
  show('tables');
}
function close() {
  if (!opened) return;
  endSession();
  if (askOv) askOv.done(false);
  opened = false;
  hostEl.hidden = true;
  document.getElementById('app').hidden = false;
  H().home();
}
addEventListener('popstate', () => {
  if (!opened) return;
  if (askOv) { history.pushState({ tt: 1 }, ''); askOv.done(false); return; }
  if (cur === 'game' || cur === 'intro') { history.pushState({ tt: 1 }, ''); askQuit(); return; }
  if (cur === 'results') { history.pushState({ tt: 1 }, ''); endSession(); show('tables'); return; }
  close();
});
$('#ttBack').addEventListener('click', () => { SFX.tap(); if (history.state && history.state.tt) history.back(); else close(); });
root.addEventListener('click', e => { if (e.target.closest('[data-quit]')) { SFX.tap(); askQuit(); } });

// Questions are asked the Unolinguo way: a sheet from the bottom with the cat (styled by taaltuin.css).
let askOv = null;
function ask(text, yes, no) {
  return new Promise(res => {
    const ov = document.createElement('div');
    ov.className = 'overlay';
    ov.innerHTML = `<div class="sheet center">${cat('idle quit-cat')}<h2>${esc(text)}</h2>
      <button class="primary wide" data-a="no">${esc(no)}</button><button class="ghost wide" data-a="yes">${esc(yes)}</button></div>`;
    const done = v => { ov.remove(); askOv = null; res(v); };
    ov.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) done(b.dataset.a === 'yes'); });
    document.body.appendChild(ov);
    askOv = { done };
  });
}

/* ---------- Picking tables ---------- */
function drawTables(fresh) {
  const p = H().profile(), T = data(); if (!p) { close(); return; }
  if (fresh) {
    $('#ttWho').textContent = p.avatar;
    $('#ttBuddy').innerHTML = `${cat('idle')}<div class="bubble">${esc(say('catPick', { n: p.name }))}</div>`;
    root.querySelector('#sTables .scroll').scrollTop = 0;
  }
  $('#tblGrid').innerHTML = range(1, 12).map(b => `<button type="button" class="tbl${T.sel.includes(b) ? ' on' : ''}" data-b="${b}" aria-pressed="${T.sel.includes(b)}">
    ${starsOf(T, b) >= 3 ? '<span class="stk">🏅</span>' : ''}<span class="g">${GAMES[b].emoji}</span><span class="x">×${b}</span>${starRow(starsOf(T, b))}</button>`).join('');
  $('#orderFirst').checked = T.orderFirst;
  $('#allBtn').textContent = T.sel.length === 12 ? t('none') : t('all');
  $('#startBtn').disabled = !T.sel.length;
}
$('#tblGrid').addEventListener('click', e => {
  const b = e.target.closest('.tbl'); if (!b) return;
  const T = data(), n = +b.dataset.b;
  T.sel = T.sel.includes(n) ? T.sel.filter(x => x !== n) : [...T.sel, n].sort((x, y) => x - y);
  H().save(); SFX.tap(); drawTables();
});
$('#allBtn').addEventListener('click', () => { const T = data(); T.sel = T.sel.length === 12 ? [] : range(1, 12); H().save(); SFX.tap(); drawTables(); });
$('#orderFirst').addEventListener('change', e => { data().orderFirst = e.target.checked; H().save(); });
$('#startBtn').addEventListener('click', () => { SFX.tap(); startSession(); });


/* ---------- A practice session ----------
   One round per chosen table with its sums in order (1 × b … upTo × b, in that table's game), then one
   mixed round on treasure island. A wrong answer shows a hint and the same sum is tried again; in the
   mixed round a sum answered wrong also comes back a few questions later (at most twice). */
let SES = null, S = null;
const Q = (a, b) => ({ a, b, ans: a * b, k: a + 'x' + b, re: 0 });
function mixedQs(tabs, T) {
  const all = tabs.flatMap(b => range(1, upTo()).map(a => Q(a, b)));
  const cap = Math.max(30, tabs.length * 3);
  if (all.length <= cap) return shuffle(all);
  // Every table gets its share; within a table, sums that went wrong before are picked more often.
  const quota = Object.fromEntries(tabs.map(b => [b, Math.floor(cap / tabs.length)]));
  shuffle(tabs.slice()).slice(0, cap % tabs.length).forEach(b => quota[b]++);
  const out = [];
  for (const b of tabs) {
    const pool = range(1, upTo()).map(a => { const s = T.sums[a + 'x' + b] || {}; return { q: Q(a, b), w: 1 + 2 * (s.w || 0) / (1 + (s.r || 0)) }; });
    for (let i = 0; i < quota[b] && pool.length; i++) {
      let x = Math.random() * pool.reduce((s, o) => s + o.w, 0), j = 0;
      while (j < pool.length - 1 && (x -= pool[j].w) > 0) j++;
      out.push(pool.splice(j, 1)[0].q);
    }
  }
  return shuffle(out);
}
function startSession() {
  const T = data(); if (!T || !T.sel.length) return;
  const tabs = T.sel.slice().sort((x, y) => x - y), rounds = [];
  if (T.orderFirst) for (const b of tabs) rounds.push({ kind: 'order', b, game: GAMES[b], qs: range(1, upTo()).map(a => Q(a, b)) });
  rounds.push({ kind: 'mixed', tabs, game: GAMES.mix, qs: mixedQs(tabs, T) });
  SES = { T, tabs, rounds, i: 0, log: [], xp: 0, secs: 0, fresh: [] };
  show('intro');
  drawIntro();
}
function drawIntro() {
  const r = SES.rounds[SES.i], n = SES.rounds.length;
  $('#introRound').textContent = n > 1 ? t('roundOf', { i: SES.i + 1, n }) : '';
  if (r.kind === 'order') {
    const rows = Math.ceil(upTo() / 2);
    $('#introCard').innerHTML = `<div class="big">${r.game.emoji}</div><h2>${esc(t('tableOf', { b: r.b }))}</h2>
      <div class="sub">${esc(tr(r.game.name))} · ${esc(t('inOrder'))}</div><p>${esc(tr(r.game.how))}</p>
      <p style="margin:0 0 6px;font-weight:900">${esc(t('lookFirst'))}</p>
      <div class="row-chips" style="grid-auto-flow:column;grid-template-rows:repeat(${rows},auto)">${range(1, upTo()).map(a => `<div>${a} × ${r.b} = <b>${a * r.b}</b></div>`).join('')}</div>`;
  } else {
    $('#introCard').innerHTML = `<div class="big">${GAMES.mix.emoji}</div><h2>${esc(t('mixedTitle'))}</h2><div class="sub">${esc(t('mixedSub'))}</div>
      <p>${esc(t('mixedHow'))}</p><div class="tbl-chips">${r.tabs.map(b => `<span>×${b}</span>`).join('')}</div>`;
  }
  $('#introCat').innerHTML = `${cat('idle')}<div class="bubble">${esc(H().catName())}: ${esc(say('catGo'))}</div>`;
  $('#sIntro .scroll').scrollTop = 0;
}
$('#goBtn').addEventListener('click', () => { SFX.tap(); startRound(); });

function startRound() {
  const r = SES.rounds[SES.i], scene = $('#scene'), pad = $('#pad');
  show('game');
  scene.className = 'scene'; scene.innerHTML = ''; scene.removeAttribute('style'); pad.innerHTML = '';
  $('#hint').hidden = true;
  S = { r, game: r.game, scene, pad, start: Date.now(), queue: r.qs.map(q => ({ ...q })), total: r.qs.length, done: 0, idx: 0, q: null, tries: 0,
    busy: false, typed: '', items: [], mode: null, timers: new Set(), alive: true };
  $('#gLabel').textContent = r.kind === 'order' ? '×' + r.b : t('mixed');
  progress();
  r.game.setup(S);
  next();
}
function progress() {
  $('#gBar').style.width = (100 * S.done / S.total) + '%';
  $('#gCount').textContent = `${S.done}/${S.total}`;
}
function setAns(text, cls = '') {
  const e = $('#qAns');
  e.textContent = text; e.className = 'ans' + (text === '?' ? ' empty' : '');
  $('#qbar').className = 'qbar' + (cls ? ' ' + cls : '');
}
async function next() {
  const me = S; if (!me || !me.alive) return;
  if (!me.queue.length) { finishRound(); return; }
  const q = me.q = me.queue.shift();
  me.tries = 0; me.typed = '';
  me.mode = me.game.mode === 'mix' ? (me.idx % 2 ? 'choose' : 'type') : me.game.mode;
  me.idx++;
  $('#hint').hidden = true;
  $('#qSum').textContent = `${q.a} × ${q.b}`;
  setAns('?');
  if (me.mode === 'type') keypad(); else me.pad.innerHTML = '';
  me.pad.hidden = !me.pad.innerHTML && me.game.mode !== 'mix';
  me.busy = true;
  await me.game.ask(me, q);
  if (S === me) me.busy = false;
}
// Choices for a sum: the answer and k - 1 likely mistakes (neighbours in the table first). `ok` filters them.
function options(q, k = 4, ok = () => true) {
  const { a, b, ans } = q, seen = new Set([ans]), out = [];
  const tiers = [
    [[(a + 1) * b, (a - 1) * b, a * (b + 1), a * (b - 1), ans + 1, ans - 1], Math.max(2, Math.ceil((k - 1) * 0.6))],
    [[(a + 2) * b, (a - 2) * b, ans + 10, ans - 10, ans + 2, ans - 2, a + b, (a + 3) * b, (a - 3) * b], k],
    [range(1, 14).flatMap(d => [ans + d, ans - d]), k],
  ];
  for (const [list, max] of tiers) {
    let n = 0;
    for (const v of shuffle(list.slice())) {
      if (out.length >= k - 1 || n >= max) break;
      if (v > 0 && v <= 200 && !seen.has(v) && ok(v)) { seen.add(v); out.push(v); n++; }
    }
  }
  return shuffle([ans, ...out]);
}
function tgt(v, inner, x, y) {
  const b = mk('button', 'tg', inner ?? `<span class="num">${v}</span>`);
  b.type = 'button'; b.dataset.v = v; b.setAttribute('aria-label', String(v));
  if (x != null) { b.style.left = x + '%'; b.style.top = y + '%'; }
  return b;
}
// Where an element's centre is inside the scene, in px.
function at(el) {
  const s = S.scene.getBoundingClientRect(), r = el.getBoundingClientRect();
  return { x: r.left - s.left + r.width / 2, y: r.top - s.top + r.height / 2, w: s.width, h: s.height };
}
function every(fn, ms) { const me = S, id = setInterval(() => { if (S === me && me.alive) fn(); }, ms); me.timers.add(id); }
const speed = () => H().settings().ttSpeed || 'slow';

async function answer(v, el) {
  const me = S; if (!me || me.busy || !me.alive) return;
  const q = me.q; me.busy = true;
  if (v === q.ans) {
    if (!me.tries) { stat(q, true); H().tick(true); }
    if (!q.re) me.items.push({ b: q.b, a: q.a, first: !me.tries });
    me.done++; progress();
    setAns(String(q.ans), 'good'); SFX.ok();
    $('#hint').hidden = true;
    await me.game.right(me, q, el);
    if (S !== me) return;
    me.busy = false; next();
  } else {
    me.tries++;
    if (me.tries === 1) {
      stat(q, false); H().tick(false);
      if (me.r.kind === 'mixed' && q.re < 2) { me.queue.splice(Math.min(3, me.queue.length), 0, { ...q, re: q.re + 1 }); me.total++; progress(); }
    }
    setAns(String(v), 'bad'); SFX.bad();
    if (el) el.classList.add('off');
    await me.game.wrong(me, q, el, v);
    if (S !== me) return;
    showHint(q);
    me.typed = ''; setAns('?');
    me.busy = false;
  }
}
function stat(q, right) {
  const T = SES.T, s = T.sums[q.k] || (T.sums[q.k] = { r: 0, w: 0 });
  if (right) s.r++; else s.w++;
  H().save();
}
function showHint(q) {
  const { a, b, ans } = q, two = S.tries >= 2;
  const who = esc(H().catName()) + ': ';
  let h = a === 1 ? `<div class="t">${who}${esc(t('hintOne', { b }))}</div>`
    : `<div class="t">${who}${esc(t('hintCount', { b }))}</div><div class="chips">${range(1, a - 1).map(i => `<span>${i * b}</span>`).join('')}<span class="${two ? 'a' : 'q'}">${two ? ans : '?'}</span></div>`;
  if (two) h += `<div class="eq">${a} × ${b} = ${ans}</div>`;
  $('#hint').innerHTML = `${cat('head')}<div class="hb">${h}</div>`; $('#hint').hidden = false;
}

/* Typing: a big keypad (the phone keyboard would cover the game), and the keyboard on a computer. */
function keypad() {
  S.pad.innerHTML = `<div class="keys">${range(1, 9).map(n => `<button type="button" data-k="${n}">${n}</button>`).join('')}
    <button type="button" data-k="del" class="del" aria-label="Delete">⌫</button><button type="button" data-k="0">0</button><button type="button" data-k="ok" class="ok" aria-label="OK">✓</button></div>`;
}
function key(k) {
  if (!S || S.busy || S.mode !== 'type') return;
  if (k === 'ok') { if (S.typed) answer(+S.typed); return; }
  if (k === 'del') S.typed = S.typed.slice(0, -1);
  else if (S.typed.length < 3) S.typed = (S.typed === '0' ? '' : S.typed) + k;
  SFX.tap();
  setAns(S.typed || '?');
}
$('#pad').addEventListener('click', e => {
  const k = e.target.closest('[data-k]'); if (k) { key(k.dataset.k); return; }
  const c = e.target.closest('.tg, .ch'); if (c && !c.classList.contains('off')) answer(+c.dataset.v, c);
});
$('#scene').addEventListener('click', e => {
  const c = e.target.closest('.tg'); if (c && !c.classList.contains('off')) answer(+c.dataset.v, c);
});
document.addEventListener('keydown', e => {
  if (!opened || cur !== 'game' || askOv || e.ctrlKey || e.metaKey || e.altKey) return;
  if (/^[0-9]$/.test(e.key)) key(e.key);
  else if (e.key === 'Backspace') key('del');
  else if (e.key === 'Enter') { e.preventDefault(); key('ok'); }
});

async function finishRound() {
  const me = S; me.busy = true;
  $('#hint').hidden = true; me.pad.innerHTML = '';
  await me.game.finish(me);
  if (S !== me) return;
  me.alive = false; me.timers.forEach(clearInterval);
  SES.log.push({ kind: me.r.kind, b: me.r.b, items: me.items });
  // A finished round counts in Unolinguo like a level (the mixed round like a boss level): XP, time, trophies.
  const first = me.items.filter(x => x.first).length, secs = Math.round((Date.now() - me.start) / 1000);
  const got = H().reward({ mixed: me.r.kind === 'mixed', firstTry: first, wrongs: me.items.length - first, secs });
  SES.xp += got.xp; SES.secs += secs; SES.fresh.push(...got.fresh);
  SES.i++;
  if (SES.i < SES.rounds.length) { show('intro'); drawIntro(); } else showResults();
}
// Stars per table: 1 for finishing it in order, 2 for 80% right first time in order (or 70% mixed),
// 3 (and the sticker) for 90% right first time in the mixed round with at least 3 of its sums.
function applyStars() {
  const T = SES.T, out = [], acc = it => it.filter(x => x.first).length / it.length;
  const mix = SES.log.find(l => l.kind === 'mixed');
  for (const b of SES.tabs) {
    const ord = SES.log.find(l => l.kind === 'order' && l.b === b), mi = mix ? mix.items.filter(x => x.b === b) : [];
    if (!ord && !mi.length) continue;
    let s = ord ? (acc(ord.items) >= 0.8 ? 2 : 1) : 0;
    if (mi.length) s = Math.max(s, mi.length >= 3 && acc(mi) >= 0.9 ? 3 : acc(mi) >= 0.7 ? 2 : 1);
    const old = starsOf(T, b);
    if (s > old) T.stars[b] = s;
    out.push({ b, s, old });
  }
  H().save();
  return out;
}
function showResults() {
  const res = applyStars(), all = SES.log.flatMap(l => l.items), first = all.filter(x => x.first).length;
  const frac = first / Math.max(1, all.length);
  $('#resCat').innerHTML = `<div class="bubble">${esc(say(frac >= 0.9 ? 'done3' : frac >= 0.7 ? 'done2' : 'done1'))}</div>${cat('jump')}`;
  $('#resSub').textContent = t('firstTry', { n: first, t: all.length });
  $('#resStats').innerHTML = `<div><b>+${SES.xp}</b><small>XP</small></div><div><b>${Math.round(frac * 100)}%</b><small>${esc(t('right'))}</small></div>`
    + `<div><b>${Math.floor(SES.secs / 60)}:${String(SES.secs % 60).padStart(2, '0')}</b><small>${esc(t('time'))}</small></div>`;
  const won = res.filter(r => r.s >= 3 && r.old < 3);
  $('#resNew').innerHTML = (won.length ? `<div class="new-stk">${esc(t('newSticker'))}<div class="row">${won.map(r => GAMES[r.b].emoji).join('')}</div>${H().toRhythm ? `<button class="ghost sm rhythm-btn" id="toRhythm">💌 ${esc(H().toRhythmLabel())}</button>` : ''}</div>` : '')
    + SES.fresh.map(x => `<div class="new-tr"><span class="e">${x.e}</span><div><small>${esc(t('newTrophy'))}</small><b>${esc(x.n)}</b><small>${esc(x.d)}</small></div></div>`).join('');
  $('#resList').innerHTML = res.map(r => `<div class="res"><span class="g">${GAMES[r.b].emoji}</span><span class="t">${esc(t('tableOf', { b: r.b }))}</span>${starRow(r.s)}</div>`).join('');
  { const rb = $('#toRhythm'); if (rb) rb.onclick = () => { rb.disabled = true; H().toRhythm({ e: GAMES[won[0].b].emoji, n: won.length > 1 ? `${won.length} times-table stickers` : `Times table of ${won[0].b} sticker`, s: won.map(r => `${GAMES[r.b].emoji} ×${r.b}`).join(' ') }); }; }
  show('results'); $('#sResults .scroll').scrollTop = 0;
  SFX.fanfare(); confetti($('#sResults'), 70);
}
$('#againBtn').addEventListener('click', () => { SFX.tap(); startSession(); });
$('#otherBtn').addEventListener('click', () => { SFX.tap(); endSession(); show('tables'); });
function endSession() {
  if (S) { S.alive = false; S.timers.forEach(clearInterval); }
  S = null; SES = null;
  $('#scene').innerHTML = ''; $('#pad').innerHTML = '';
}
let asking = false;
async function askQuit() {
  if (asking || !SES) return;
  asking = true;
  const ok = await ask(t('stopQ'), t('stop'), t('keepGoing'));
  asking = false;
  if (!ok || !SES) return;
  if (SES.log.length) applyStars();
  endSession(); show('tables');
}

/* ---------- The games ----------
   Each game draws its own scene and is called by the session engine:
     setup(S)            build the scene in S.scene
     ask(S, q)           show sum q ({a, b, ans}); 'choose' games add targets made with tgt(value)
     right(S, q, el)     a right answer (el: the tapped target, none when typed)
     wrong(S, q, el, v)  a wrong answer (the engine greys out el and shows a hint afterwards)
     finish(S)           the round is done: a short celebration
   mode: 'type' (keypad), 'choose' (tap a target) or 'mix' (the mixed round: both, taking turns). */
const off = el => el.getAnimations().forEach(a => a.cancel());
const shake = (el, base = '', px = 8) => anim(el, [0, 1, -1, 1, -1, 0].map(d => ({ transform: `${base} translateX(${d * px}px)` })), { duration: 380, fill: 'none' });
const moveTo = (el, base, dx, dy, ms = 500, lift = 0, extra = '') => anim(el, [
  { transform: `${base} translate(0,0)` },
  ...(lift ? [{ transform: `${base} translate(${dx / 2}px,${dy / 2 - lift}px)`, offset: 0.5 }] : []),
  { transform: `${base} translate(${dx}px,${dy}px) ${extra}` }], { duration: ms, easing: lift ? 'ease-in-out' : 'ease-out' });
const clearT = S => S.scene.querySelectorAll('.tg').forEach(e => e.remove());
// Runs fn now and whenever the scene changes size (a hint shows, the keypad comes or goes, the phone turns).
function onSize(S, fn) {
  fn();
  const ro = new ResizeObserver(() => { if (S.alive) fn(); else ro.disconnect(); });
  ro.observe(S.scene);
}

const GAMES = {};

/* ×1 Rocket launch: type; every right answer adds fuel, then lift-off. */
GAMES[1] = {
  emoji: '🚀', mode: 'type', name: { en: 'Rocket launch', nl: 'Raketlancering' },
  how: { en: 'Type the answer. Every right answer fills the rocket with fuel. When it is full: lift-off!', nl: 'Typ het antwoord. Elk goed antwoord vult de raket met brandstof. Is hij vol? Dan gaat hij de lucht in!' },
  setup(S) {
    S.scene.classList.add('sc-space');
    S.scene.innerHTML = '<div class="moon">🌙</div><div class="ground"></div><div class="tower"></div><div class="flame">🔥</div><div class="rocket">🚀</div><div class="gauge"><i></i></div><div class="gtxt">⛽</div><div class="count"></div>';
  },
  ask() {},
  async right(S) {
    S.scene.querySelector('.gauge i').style.height = (100 * S.done / S.total) + '%';
    const r = S.scene.querySelector('.rocket'), b = 'translateX(-50%) rotate(-45deg)';
    await anim(r, [{ transform: b }, { transform: `translateX(-50%) translateY(-8px) rotate(-45deg)` }, { transform: b }], { duration: 400, fill: 'none' });
    await sleep(150);
  },
  async wrong(S) { await shake(S.scene.querySelector('.rocket'), 'translateX(-50%) rotate(-45deg)'); },
  async finish(S) {
    const c = S.scene.querySelector('.count'), r = S.scene.querySelector('.rocket'), f = S.scene.querySelector('.flame');
    for (const n of [3, 2, 1]) { c.textContent = n; tone(440, 0.15, 'square', 0.08); await sleep(650); }
    c.textContent = '';
    tone(880, 0.3, 'square', 0.08); SFX.whoosh();
    f.style.opacity = 1;
    const up = -(S.scene.clientHeight + 160);
    anim(f, [{ transform: 'translateX(-50%) rotate(180deg)' }, { transform: `translateX(-50%) translateY(${up}px) rotate(180deg)` }], { duration: 1800, easing: 'ease-in' });
    toast(S.scene, t('liftoff'));
    await anim(r, [{ transform: 'translateX(-50%) rotate(-45deg)' }, { transform: `translateX(-50%) translateY(${up}px) rotate(-45deg)` }], { duration: 1800, easing: 'ease-in' });
    SFX.win(); confetti(S.scene, 30); await sleep(900);
  },
};

/* ×2 Sock pairs: tap the sock in the basket that matches; pairs go on the washing line. */
GAMES[2] = {
  emoji: '🧦', mode: 'choose', name: { en: 'Sock pairs', nl: 'Sokken zoeken' },
  how: { en: 'Find the sock with the right answer in the basket. Each pair goes on the washing line.', nl: 'Zoek in de mand de sok met het goede antwoord. Elk paar gaat aan de waslijn.' },
  setup(S) {
    S.scene.classList.add('sc-socks');
    S.scene.innerHTML = '<div class="line"></div><div class="hung"></div><div class="qsock"><span class="sock">🧦</span><span class="badge"></span></div><div class="basket"></div>';
  },
  ask(S, q) {
    clearT(S);
    const qs = S.scene.querySelector('.qsock');
    S.hue = rnd(360);
    qs.querySelector('.sock').style.filter = `hue-rotate(${S.hue}deg)`;
    qs.querySelector('.badge').textContent = `${q.a} × ${q.b}`;
    off(qs); anim(qs, [{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }], 300);
    options(q).forEach((v, i) => {
      const e = tgt(v, `<span class="sock" style="filter:hue-rotate(${(S.hue + 60 + i * 70) % 360}deg)">🧦</span><span class="badge">${v}</span>`, [14, 38, 62, 86][i], 79);
      S.scene.appendChild(e);
    });
  },
  async right(S, q, el) {
    const qs = S.scene.querySelector('.qsock'), a = at(el), b = at(qs);
    el.querySelector('.sock').style.filter = `hue-rotate(${S.hue}deg)`;
    await moveTo(el, 'translate(-50%,-50%)', b.x - a.x + 44, b.y - a.y, 450, 40);
    const hung = S.scene.querySelector('.hung'), s = mk('span', null, '🧦');
    s.style.filter = `hue-rotate(${S.hue}deg)`; s.style.transform = `rotate(${hung.children.length % 2 ? 12 : -12}deg)`;
    hung.appendChild(s);
    anim(s, [{ transform: 'scale(2.5)', opacity: 0 }, { transform: s.style.transform, opacity: 1 }], 350);
    await sleep(350);
  },
  async wrong(S, q, el) { await shake(el, 'translate(-50%,-50%)'); },
  async finish(S) {
    S.scene.querySelectorAll('.hung span').forEach((s, i) => s.animate([{ transform: 'rotate(-14deg)' }, { transform: 'rotate(14deg)' }], { duration: 500, delay: i * 60, iterations: 4, direction: 'alternate' }));
    SFX.win(); confetti(S.scene, 30); toast(S.scene, '🧺✨'); await sleep(1800);
  },
};

/* ×3 Frog hops: the frog jumps 3 at a time along the lily pads; tap where it lands. */
GAMES[3] = {
  emoji: '🐸', mode: 'choose', name: { en: 'Frog hops', nl: 'Kikkersprongen' },
  how: { en: 'The frog jumps 3 at a time. Tap the lily pad where it lands.', nl: 'De kikker springt steeds 3 verder. Tik op het blad waar hij landt.' },
  setup(S) {
    S.scene.classList.add('sc-frog');
    S.scene.innerHTML = [[20, 28], [64, 30], [44, 52], [84, 80], [12, 78], [58, 82]].map(([x, y]) => `<span class="wave" style="left:${x}%;top:${y}%">〰️</span>`).join('')
      + '<div class="pad start" style="left:13%;top:60%"><span class="num"></span></div><div class="plus" style="left:16%;top:36%"></div><div class="frog" style="left:13%;top:60%">🐸</div>';
  },
  ask(S, q) {
    clearT(S);
    const fr = S.scene.querySelector('.frog'); off(fr);
    S.scene.querySelector('.start .num').textContent = (q.a - 1) * q.b;
    S.scene.querySelector('.plus').textContent = `+${q.b} ➜`;
    anim(fr, [{ opacity: 0, transform: 'translate(-50%,-85%) scale(.6)' }, { opacity: 1, transform: 'translate(-50%,-85%) scale(1)' }], 250);
    const pos = [[37, 38], [56, 70], [72, 34], [88, 64]];
    options(q).sort((x, y) => x - y).forEach((v, i) => S.scene.appendChild(tgt(v, `<div class="pad"><span class="num">${v}</span></div>`, ...pos[i])));
  },
  async hop(S, el) {
    const fr = S.scene.querySelector('.frog'), a = at(fr), b = at(el);
    SFX.boing();
    await moveTo(fr, 'translate(-50%,-85%)', b.x - a.x, b.y - a.y + 22, 550, 70);
    return { fr, dx: b.x - a.x, dy: b.y - a.y + 22 };
  },
  async right(S, q, el) { await this.hop(S, el); await sleep(250); },
  async wrong(S, q, el) {
    const { fr, dx, dy } = await this.hop(S, el);
    SFX.pop();
    const sp = mk('div', 'plus', '💦'); sp.style.left = el.style.left; sp.style.top = el.style.top; sp.style.fontSize = '40px'; S.scene.appendChild(sp);
    anim(sp, [{ opacity: 1 }, { opacity: 0, transform: 'translate(-50%,-90%) scale(1.6)' }], 700).then(() => sp.remove());
    await anim(fr, [{ transform: `translate(-50%,-85%) translate(${dx}px,${dy}px)` }, { transform: `translate(-50%,-85%) translate(${dx / 2}px,${dy / 2 - 50}px)`, offset: 0.5 }, { transform: 'translate(-50%,-85%)' }], { duration: 650 });
  },
  async finish(S) {
    const fr = S.scene.querySelector('.frog');
    SFX.win(); toast(S.scene, '🐸🎉');
    for (let i = 0; i < 3; i++) await anim(fr, [{ transform: 'translate(-50%,-85%)' }, { transform: 'translate(-50%,-85%) translateY(-50px) rotate(20deg)' }, { transform: 'translate(-50%,-85%)' }], { duration: 420, fill: 'none' });
    confetti(S.scene, 30); await sleep(700);
  },
};

/* ×4 Balloon pop: pop the balloon with the right answer. They bob (or drift) by the speed setting. */
const BALLOON_COLS = ['#ef4f4f', '#2f80ed', '#22b35e', '#ff9a1f', '#8b5cf6', '#ff5fa2'];
GAMES[4] = {
  emoji: '🎈', mode: 'choose', name: { en: 'Balloon pop', nl: 'Ballonnen knallen' },
  how: { en: 'Pop the balloon with the right answer.', nl: 'Laat de ballon met het goede antwoord knallen.' },
  setup(S) {
    S.scene.classList.add('sc-balloons');
    S.scene.innerHTML = '<span class="cloud" style="left:6%;top:6%">☁️</span><span class="cloud" style="left:66%;top:12%">☁️</span>';
  },
  ask(S, q) {
    clearT(S);
    const cols = shuffle(BALLOON_COLS.slice()), sp = speed();
    options(q).forEach((v, i) => {
      const e = tgt(v, `<div class="balloon" style="--c:${cols[i]}"><span class="num">${v}</span></div><div class="string"></div>`, [14, 38, 62, 86][i], [50, 62, 46, 58][i]);
      S.scene.appendChild(e);
      anim(e, [{ transform: 'translate(-50%,-50%) translateY(120%)', opacity: 0 }, { transform: 'translate(-50%,-50%)', opacity: 1 }], { duration: 600, delay: i * 90, fill: 'none', easing: 'ease-out' });
      if (sp !== 'calm') e.animate([{ transform: 'translate(-50%,-50%)' }, { transform: `translate(-50%,-50%) translate(${sp === 'fast' ? (i % 2 ? 14 : -14) : 0}px,${sp === 'fast' ? -34 : -12}px)` }],
        { duration: sp === 'fast' ? 900 + i * 120 : 1800 + i * 200, delay: 600 + i * 90, direction: 'alternate', iterations: Infinity, easing: 'ease-in-out' });
    });
  },
  async right(S, q, el) {
    SFX.pop(); off(el);
    const r = at(el), host = S.scene;
    for (let i = 0; i < 10; i++) {
      const b = mk('i', 'bit'); b.style.background = el.querySelector('.balloon').style.getPropertyValue('--c'); b.style.left = r.x + 'px'; b.style.top = (r.y - 30) + 'px'; host.appendChild(b);
      const ang = i / 10 * Math.PI * 2;
      anim(b, [{ transform: 'translate(0,0)' }, { transform: `translate(${Math.cos(ang) * 70}px,${Math.sin(ang) * 70}px) rotate(200deg)`, opacity: 0 }], 600).then(() => b.remove());
    }
    anim(el, [{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }, { transform: 'translate(-50%,-50%) scale(1.6)', opacity: 0 }], 160);
    await sleep(250);
    const rest = [...S.scene.querySelectorAll('.tg')].filter(e => e !== el);
    rest.forEach(e => { off(e); anim(e, [{ transform: 'translate(-50%,-50%)' }, { transform: `translate(-50%,-50%) translateY(-${S.scene.clientHeight}px)` }], { duration: 700, easing: 'ease-in' }); });
    await sleep(600);
  },
  async wrong(S, q, el) { await shake(el, 'translate(-50%,-50%)', 10); },
  async finish(S) {
    clearT(S); SFX.win(); toast(S.scene, '🎈🎉');
    for (let i = 0; i < 12; i++) {
      const b = mk('div', 'tg', `<div class="balloon" style="--c:${BALLOON_COLS[i % 6]}"></div><div class="string"></div>`);
      b.style.left = (6 + rnd(88)) + '%'; b.style.top = '110%'; b.style.pointerEvents = 'none'; S.scene.appendChild(b);
      anim(b, [{ transform: 'translate(-50%,0)' }, { transform: `translate(-50%,-${S.scene.clientHeight * 1.5}px)` }], { duration: 1800 + rnd(900), delay: i * 90, easing: 'ease-in' });
    }
    await sleep(2400);
  },
};

/* ×5 The clock: the minute hand jumps 5 minutes per sum; tap where it ends up. */
GAMES[5] = {
  emoji: '🕒', mode: 'choose', name: { en: 'The clock', nl: 'De klok' },
  how: { en: 'The big hand jumps 5 minutes at a time. Tap where it ends up.', nl: 'De grote wijzer springt steeds 5 minuten. Tik waar hij uitkomt.' },
  setup(S) {
    S.scene.classList.add('sc-clock');
    const ticks = range(0, 59).map(i => { const a = i * 6 * Math.PI / 180, r1 = i % 5 ? 70 : 66; return `<line x1="${100 + Math.sin(a) * r1}" y1="${100 - Math.cos(a) * r1}" x2="${100 + Math.sin(a) * 74}" y2="${100 - Math.cos(a) * 74}" stroke="#444" stroke-width="${i % 5 ? 1 : 2.5}"/>`; }).join('');
    const nums = range(1, 12).map(h => { const a = h * 30 * Math.PI / 180; return `<text x="${100 + Math.sin(a) * 55}" y="${100 - Math.cos(a) * 55 + 5}" text-anchor="middle" font-size="15" font-weight="900" fill="#2d2a3e">${h}</text>`; }).join('');
    S.scene.innerHTML = `<div class="box"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="78" fill="#fff" stroke="#2d2a3e" stroke-width="5"/>${ticks}${nums}
      <g class="hand"><line x1="100" y1="108" x2="100" y2="40" stroke="#ef4f4f" stroke-width="6" stroke-linecap="round"/></g><circle cx="100" cy="100" r="6" fill="#2d2a3e"/></svg></div>`;
    const box = S.scene.querySelector('.box');
    onSize(S, () => { const s = Math.min(S.scene.clientWidth, S.scene.clientHeight) * 0.96; box.style.width = box.style.height = s + 'px'; });
    S.turn = 0;
  },
  hand(S, deg) { const h = S.scene.querySelector('.hand'); h.style.transform = `rotate(${deg}deg)`; },
  ask(S, q) {
    S.scene.querySelectorAll('.tg').forEach(e => e.remove());
    this.hand(S, (q.a - 1) * 30);
    const box = S.scene.querySelector('.box');
    options(q, 4, v => v % 5 === 0 && v >= 5 && v <= 60).forEach(v => {
      const a = (v / 5) * 30 * Math.PI / 180;
      box.appendChild(tgt(v, null, 50 + Math.sin(a) * 41, 50 - Math.cos(a) * 41));
    });
  },
  async right(S, q) { this.hand(S, q.a * 30); tone(1200, 0.05, 'square', 0.06); tone(900, 0.05, 'square', 0.06, 0.25); await sleep(750); },
  async wrong(S, q) {
    const h = S.scene.querySelector('.hand'), d = (q.a - 1) * 30;
    await anim(h, [d, d + 10, d - 10, d + 6, d].map(x => ({ transform: `rotate(${x}deg)` })), { duration: 450, fill: 'none' });
  },
  async finish(S) {
    SFX.win(); toast(S.scene, '⏰🎉');
    const h = S.scene.querySelector('.hand'); h.style.transition = 'transform 1.4s ease-in-out'; this.hand(S, 12 * 30 + 720);
    for (let i = 0; i < 6; i++) tone(1400, 0.06, 'square', 0.05, i * 0.12);
    confetti(S.scene, 30); await sleep(1700);
  },
};

/* ×6 Beehive: type; every right answer fills the next honeycomb cell. */
GAMES[6] = {
  emoji: '🐝', mode: 'type', name: { en: 'Beehive', nl: 'Bijenkorf' },
  how: { en: 'Type the answer to fill each honeycomb cell with honey.', nl: 'Typ het antwoord en vul elk vakje van de honingraat met honing.' },
  setup(S) {
    S.scene.classList.add('sc-hive');
    const rows = []; let n = 0, i = 0;
    while (n < S.total) { const k = Math.min(i % 2 ? 4 : 3, S.total - n); rows.push(k); n += k; i++; }
    let c = 0;
    S.scene.innerHTML = `<div class="comb">${rows.map(k => `<div class="hrow">${range(1, k).map(() => `<div class="hex" data-i="${c++}"><span></span></div>`).join('')}</div>`).join('')}</div><div class="bee">🐝</div>`;
    const comb = S.scene.querySelector('.comb');
    onSize(S, () => {
      comb.style.transform = 'translate(-50%,-50%)';
      const s = Math.min(1.25, (S.scene.clientWidth - 16) / comb.offsetWidth, (S.scene.clientHeight - 16) / comb.offsetHeight);
      comb.style.transform = `translate(-50%,-50%) scale(${s})`;
      if (S.q) this.bee(S, false);
    });
  },
  cell(S) { return S.scene.querySelector(`.hex[data-i="${Math.min(S.done, S.total - 1)}"]`); },
  bee(S, fly = true) {
    const b = S.scene.querySelector('.bee'), c = this.cell(S); if (!c) return;
    const p = at(c);
    if (!fly) b.style.transition = 'none';
    b.style.transform = `translate(${p.x - 8}px,${p.y - 58}px)`;
    if (!fly) { b.offsetWidth; b.style.transition = ''; }
  },
  ask(S, q) {
    S.scene.querySelectorAll('.hex.cur').forEach(h => h.classList.remove('cur'));
    const c = this.cell(S);
    if (c && !c.classList.contains('full')) { c.classList.add('cur'); c.querySelector('span').textContent = `${q.a}×${q.b}`; }
    this.bee(S);
  },
  async right(S, q) {
    const c = S.scene.querySelector(`.hex[data-i="${S.done - 1}"]`) || S.scene.querySelector('.hex.cur');
    if (c) { c.classList.remove('cur'); c.classList.add('full'); c.querySelector('span').textContent = q.ans; anim(c, [{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration: 350, fill: 'none' }); }
    tone(700, 0.08, 'sawtooth', 0.04); await sleep(500);
  },
  async wrong(S) {
    const b = S.scene.querySelector('.bee'), base = b.style.transform;
    tone(140, 0.4, 'sawtooth', 0.06);
    await anim(b, [0, 1, -1, 1, -1, 0].map(d => ({ transform: `${base} translate(${d * 12}px,${Math.abs(d) * -6}px) rotate(${d * 15}deg)` })), { duration: 450, fill: 'none' });
  },
  async finish(S) {
    SFX.win(); toast(S.scene, '🍯🎉');
    for (let i = 0; i < 4; i++) {
      const b = mk('div', 'bee', '🐝'); S.scene.appendChild(b);
      const w = S.scene.clientWidth, h = S.scene.clientHeight;
      anim(b, range(0, 5).map(() => ({ transform: `translate(${rnd(w - 40)}px,${rnd(h - 40)}px)` })), { duration: 2000, easing: 'ease-in-out' });
    }
    await sleep(2100);
  },
};

/* ×7 Rainbow: type; every right answer paints more of the 7-colour rainbow. */
const RAINBOW = ['#ff4b4b', '#ff9a1f', '#ffd61f', '#3ccf5a', '#2f9bff', '#4b50d9', '#9b4bd9'];
GAMES[7] = {
  emoji: '🌈', mode: 'type', name: { en: 'Rainbow', nl: 'Regenboog' },
  how: { en: 'Type the answer. Every right answer paints the rainbow a bit more.', nl: 'Typ het antwoord. Elk goed antwoord kleurt de regenboog verder.' },
  setup(S) {
    S.scene.classList.add('sc-rainbow');
    const arcs = RAINBOW.map((c, i) => { const r = 92 - i * 10; return `<path class="arc" data-i="${i}" d="M ${100 - r} 104 A ${r} ${r} 0 0 1 ${100 + r} 104" stroke="#fff" opacity=".55"/>`; }).join('');
    S.scene.innerHTML = `<div class="sun">☀️</div><svg viewBox="0 0 200 108">${arcs}</svg><span class="cloud" style="left:-2%">☁️</span><span class="cloud" style="right:-2%">☁️</span><div class="gold">💰</div>`;
  },
  ask() {},
  paint(S, n) { S.scene.querySelectorAll('.arc').forEach((a, i) => { if (i < n) { a.setAttribute('stroke', RAINBOW[i]); a.setAttribute('opacity', '1'); } }); },
  async right(S) {
    this.paint(S, Math.ceil(7 * S.done / S.total));
    tone(880 + S.done * 60, 0.15, 'sine', 0.12); await sleep(550);
  },
  async wrong(S) {
    const d = mk('div', 'drop', '🌧️'); d.style.left = (20 + rnd(60)) + '%'; d.style.top = '-10%'; S.scene.appendChild(d);
    await anim(d, [{ transform: 'translateY(0)', opacity: 1 }, { transform: `translateY(${S.scene.clientHeight * 0.6}px)`, opacity: 0 }], { duration: 700, easing: 'ease-in' });
    d.remove();
  },
  async finish(S) {
    this.paint(S, 7);
    S.scene.querySelector('.sun').style.transform = 'scale(1)'; await sleep(400);
    S.scene.querySelector('.gold').style.transform = 'scale(1)';
    SFX.win(); confetti(S.scene, 40); toast(S.scene, '🌈🎉'); await sleep(1800);
  },
};

/* ×8 Octopus: eight arms hold eight answers; tap the right arm. */
GAMES[8] = {
  emoji: '🐙', mode: 'choose', name: { en: 'Octopus', nl: 'Octopus' },
  how: { en: 'Eight arms, eight answers. Tap the arm with the right one.', nl: 'Acht armen, acht antwoorden. Tik op de arm met het goede antwoord.' },
  setup(S) {
    S.scene.classList.add('sc-octo');
    S.scene.innerHTML = [[10, 20], [86, 14], [8, 86], [90, 84], [70, 92]].map(([x, y]) => `<i class="bub" style="left:${x}%;top:${y}%"></i>`).join('')
      + '<svg viewBox="0 0 100 100" preserveAspectRatio="none"></svg><div class="octo">🐙</div>';
  },
  ask(S, q) {
    clearT(S);
    const svg = S.scene.querySelector('svg'); svg.innerHTML = '';
    options(q, 8).forEach((v, i) => {
      const ang = (i / 8) * Math.PI * 2 - Math.PI / 2 + Math.PI / 8, x = 50 + Math.cos(ang) * 38, y = 50 + Math.sin(ang) * 37;
      const mx = (50 + x) / 2 - Math.sin(ang) * 7, my = (50 + y) / 2 + Math.cos(ang) * 7;
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      p.setAttribute('d', `M 50 50 Q ${mx} ${my} ${x} ${y}`); p.setAttribute('class', 'arm'); p.setAttribute('vector-effect', 'non-scaling-stroke');
      svg.appendChild(p);
      const e = tgt(v, null, x, y); e._arm = p; S.scene.appendChild(e);
      anim(e, [{ transform: 'translate(-50%,-50%) scale(0)' }, { transform: 'translate(-50%,-50%) scale(1)' }], { duration: 300, delay: i * 40, fill: 'none', easing: 'ease-out' });
    });
  },
  async right(S, q, el) {
    el.style.background = 'radial-gradient(circle at 35% 30%,#fff,#ffd23f)';
    const o = S.scene.querySelector('.octo');
    await anim(o, [{ transform: 'translate(-50%,-50%) rotate(0) scale(1)' }, { transform: 'translate(-50%,-50%) rotate(180deg) scale(1.2)' }, { transform: 'translate(-50%,-50%) rotate(360deg) scale(1)' }], { duration: 650, fill: 'none' });
  },
  async wrong(S, q, el) { if (el && el._arm) el._arm.classList.add('off'); await shake(el, 'translate(-50%,-50%)'); },
  async finish(S) {
    clearT(S); S.scene.querySelector('svg').innerHTML = '';
    SFX.win(); toast(S.scene, '🐙🎉');
    const o = S.scene.querySelector('.octo');
    await anim(o, [1, 1.4, 1, 1.4, 1].map((s, i) => ({ transform: `translate(-50%,-50%) scale(${s}) rotate(${i % 2 ? 15 : -15}deg)` })), { duration: 1400, fill: 'none' });
    confetti(S.scene, 30); await sleep(500);
  },
};

/* ×9 Bowling: bowl at the pin with the right answer. */
GAMES[9] = {
  emoji: '🎳', mode: 'choose', name: { en: 'Bowling', nl: 'Bowlen' },
  how: { en: 'Bowl at the pin with the right answer.', nl: 'Gooi de bal naar de kegel met het goede antwoord.' },
  setup(S) { S.scene.classList.add('sc-bowl'); S.scene.innerHTML = '<div class="lane"></div><div class="ball"></div>'; },
  ask(S, q) {
    clearT(S); off(S.scene.querySelector('.ball'));
    options(q).forEach((v, i) => {
      const e = tgt(v, `<div class="pin"></div><span class="badge">${v}</span>`, [20, 40, 60, 80][i], 34);
      S.scene.appendChild(e);
      anim(e, [{ transform: 'translate(-50%,-50%) translateY(-30px)', opacity: 0 }, { transform: 'translate(-50%,-50%)', opacity: 1 }], { duration: 300, delay: i * 70, fill: 'none' });
    });
  },
  async roll(S, el, past) {
    const b = S.scene.querySelector('.ball'), a = at(b), p = at(el);
    tone(90, 0.6, 'triangle', 0.15);
    await anim(b, [{ transform: 'translateX(-50%) translate(0,0) rotate(0)' }, { transform: `translateX(-50%) translate(${p.x - a.x}px,${p.y - a.y - (past ? 120 : 10)}px) rotate(540deg) scale(.7)` }], { duration: 650, easing: 'ease-in' });
  },
  async right(S, q, el) {
    await this.roll(S, el);
    SFX.bonk(); noise(0.3, 0.25, 0.05, 400);
    const pins = [...S.scene.querySelectorAll('.tg')];
    pins.forEach((e, i) => anim(e, [{ transform: 'translate(-50%,-50%) rotate(0)', opacity: 1 }, { transform: `translate(-50%,-50%) translate(${(i - 1.5) * 20}px,-20px) rotate(${i < 2 ? -80 : 80}deg)`, opacity: 0 }], { duration: 500, delay: e === el ? 0 : 120 }));
    if (!pins.some(e => e.classList.contains('off'))) toast(S.scene, t('strike'));
    await sleep(800);
  },
  async wrong(S, q, el) {
    await this.roll(S, el, true);
    await anim(el, [0, 12, -12, 8, 0].map(d => ({ transform: `translate(-50%,-50%) rotate(${d}deg)` })), { duration: 400, fill: 'none' });
    off(S.scene.querySelector('.ball'));
  },
  async finish(S) { SFX.win(); toast(S.scene, '🎳🏆'); confetti(S.scene, 40); await sleep(1800); },
};

/* ×10 Penalty shoot-out: shoot at the corner with the right answer; the keeper saves wrong ones. */
GAMES[10] = {
  emoji: '⚽', mode: 'choose', name: { en: 'Penalty shoot-out', nl: "Penalty's schieten" },
  how: { en: 'Shoot at the corner with the right answer. Can you beat the keeper?', nl: 'Schiet op de hoek met het goede antwoord. Kun je de keeper verslaan?' },
  setup(S) { S.scene.classList.add('sc-goal'); S.scene.innerHTML = '<div class="goal"></div><div class="spot"></div><div class="keeper">🙆</div><div class="ball">⚽</div>'; },
  ask(S, q) {
    clearT(S); off(S.scene.querySelector('.keeper')); off(S.scene.querySelector('.ball'));
    options(q).forEach((v, i) => S.scene.appendChild(tgt(v, null, [21, 79, 21, 79][i], [19, 19, 42, 42][i])));
  },
  async right(S, q, el) {
    const b = S.scene.querySelector('.ball'), k = S.scene.querySelector('.keeper'), a = at(b), p = at(el), left = p.x < a.x;
    SFX.whoosh();
    anim(k, [{ transform: 'translate(-50%,-50%)' }, { transform: `translate(-50%,-50%) translateX(${left ? 80 : -80}px) rotate(${left ? 70 : -70}deg)` }], { duration: 450, easing: 'ease-out' });
    await anim(b, [{ transform: 'translate(-50%,-50%)' }, { transform: `translate(-50%,-50%) translate(${p.x - a.x}px,${p.y - a.y}px) scale(.6) rotate(720deg)` }], { duration: 450, easing: 'ease-out' });
    anim(S.scene.querySelector('.goal'), [{ transform: 'scale(1)' }, { transform: 'scale(1.03)' }, { transform: 'scale(1)' }], { duration: 300, fill: 'none' });
    SFX.win(); await toast(S.scene, t('goal'), '#fff', 900);
  },
  async wrong(S, q, el) {
    const b = S.scene.querySelector('.ball'), k = S.scene.querySelector('.keeper'), a = at(b), p = at(el), kp = at(k);
    SFX.whoosh();
    anim(k, [{ transform: 'translate(-50%,-50%)' }, { transform: `translate(-50%,-50%) translate(${p.x - kp.x}px,${p.y - kp.y}px) rotate(${p.x < kp.x ? -40 : 40}deg)` }], { duration: 380, easing: 'ease-out' });
    await anim(b, [{ transform: 'translate(-50%,-50%)' }, { transform: `translate(-50%,-50%) translate(${p.x - a.x}px,${p.y - a.y + 20}px) scale(.7)`, offset: 0.6 }, { transform: 'translate(-50%,-50%) translate(0,-30px) scale(.9)' }], { duration: 750 });
    await toast(S.scene, t('saved'), '#fff', 800);
    off(k); off(b);
  },
  async finish(S) { SFX.fanfare(); toast(S.scene, '🏆⚽'); confetti(S.scene, 50); await sleep(1900); },
};

/* ×11 Whack-a-mole: moles hold answers; bop the right one. Moles move between holes by the speed setting. */
const HOLES = [[18, 33], [50, 33], [82, 33], [18, 75], [50, 75], [82, 75]];
GAMES[11] = {
  emoji: '🦫', mode: 'choose', name: { en: 'Whack-a-mole', nl: 'Mollen meppen' },
  how: { en: 'Bop the mole holding the right answer.', nl: 'Mep op de mol met het goede antwoord.' },
  setup(S) {
    S.scene.classList.add('sc-moles');
    S.scene.innerHTML = [[6, 8], [92, 52], [40, 54], [70, 6], [8, 54]].map(([x, y]) => `<span class="flower" style="left:${x}%;top:${y}%">🌼</span>`).join('')
      + HOLES.map(([x, y], i) => `<div class="hole" data-h="${i}" style="left:${x}%;top:${y}%"></div>`).join('');
    const ms = speed() === 'fast' ? 1500 : 2800;
    if (speed() !== 'calm') every(() => {
      if (S.busy) return;
      const up = [...S.scene.querySelectorAll('.tg.up')]; if (!up.length) return;
      const m = up[rnd(up.length)], free = [...S.scene.querySelectorAll('.hole')].filter(h => !h.querySelector('.tg'));
      if (!free.length) return;
      m.classList.remove('up');
      setTimeout(() => { if (!S.alive || m.classList.contains('off') || !m.isConnected) return; free[rnd(free.length)].appendChild(m); requestAnimationFrame(() => requestAnimationFrame(() => m.classList.add('up'))); }, 380);
    }, ms);
  },
  ask(S, q) {
    clearT(S);
    const holes = shuffle([...S.scene.querySelectorAll('.hole')]);
    options(q).forEach((v, i) => {
      const e = tgt(v, `<div class="mole"><span class="badge">${v}</span></div>`);
      holes[i].appendChild(e);
      setTimeout(() => e.classList.add('up'), 60 + i * 120);
    });
  },
  async right(S, q, el) {
    SFX.bonk();
    const m = el.querySelector('.mole'), p = at(el), boom = mk('div', 'boom', '💫');
    boom.style.left = (p.x - 18) + 'px'; boom.style.top = (p.y - 70) + 'px'; S.scene.appendChild(boom);
    anim(boom, [{ transform: 'scale(.4) rotate(0)', opacity: 1 }, { transform: 'scale(1.4) rotate(90deg)', opacity: 0 }], 700).then(() => boom.remove());
    await anim(m, [{ transform: 'translateX(-50%) scaleY(1)' }, { transform: 'translateX(-50%) scaleY(.6)', offset: 0.3 }, { transform: 'translateX(-50%) scaleY(.6)' }], { duration: 450, fill: 'none' });
    S.scene.querySelectorAll('.tg').forEach(e => e.classList.remove('up'));
    await sleep(350);
  },
  async wrong(S, q, el) { tone(500, 0.12, 'square', 0.06); tone(380, 0.18, 'square', 0.06, 0.12); await anim(el.querySelector('.mole'), [0, -8, 8, -8, 0].map(d => ({ transform: `translateX(-50%) rotate(${d}deg)` })), { duration: 400, fill: 'none' }); },
  async finish(S) {
    clearT(S); SFX.win(); toast(S.scene, '🔨🎉');
    S.scene.querySelectorAll('.hole').forEach((h, i) => { const e = mk('div', 'tg', '<div class="mole"></div>'); e.style.pointerEvents = 'none'; h.appendChild(e); setTimeout(() => e.classList.add('up'), i * 120); });
    confetti(S.scene, 30); await sleep(1900);
  },
};

/* ×12 Egg carton: tap the egg with the right answer and it rolls into the carton (a dozen cups). */
GAMES[12] = {
  emoji: '🥚', mode: 'choose', name: { en: 'Egg carton', nl: 'Eierdoos' },
  how: { en: 'Tap the egg with the right answer to put it in the carton.', nl: 'Tik op het ei met het goede antwoord en leg het in de doos.' },
  setup(S) {
    S.scene.classList.add('sc-eggs');
    const cols = Math.ceil(S.total / 2);
    S.scene.innerHTML = `<div class="nest"></div><div class="hen">🐔</div><div class="carton" style="grid-template-columns:repeat(${cols},1fr)">${range(1, S.total).map(i => `<div class="cup" data-i="${i - 1}"></div>`).join('')}</div>`;
  },
  ask(S, q) {
    clearT(S);
    options(q).forEach((v, i) => {
      const e = tgt(v, `<div class="egg"><span class="num">${v}</span></div>`, [17, 39, 61, 83][i], 41);
      S.scene.appendChild(e);
      anim(e, [{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }], { duration: 300, delay: i * 80, fill: 'none' });
    });
  },
  async right(S, q, el) {
    const cup = S.scene.querySelector(`.cup[data-i="${Math.min(S.done, S.total) - 1}"]`) || S.scene.querySelector('.cup:not(.full)');
    const a = at(el), c = at(cup), hen = S.scene.querySelector('.hen');
    tone(600, 0.07, 'square', 0.06); tone(800, 0.09, 'square', 0.06, 0.09);
    anim(hen, [{ transform: 'translate(-50%,-50%)' }, { transform: 'translate(-50%,-50%) translateY(-18px)' }, { transform: 'translate(-50%,-50%)' }], { duration: 350, fill: 'none' });
    await moveTo(el, 'translate(-50%,-50%)', c.x - a.x, c.y - a.y, 550, 40, 'scale(.45)');
    el.remove();
    if (cup) { cup.classList.add('full'); cup.textContent = q.ans; }
    await sleep(150);
  },
  async wrong(S, q, el) {
    SFX.boing();
    const p = at(el), ch = mk('div', 'chick', '🐣');
    ch.style.left = (p.x - 20) + 'px'; ch.style.top = (p.y - 24) + 'px'; S.scene.appendChild(ch);
    el.style.visibility = 'hidden';
    const dir = p.x < S.scene.clientWidth / 2 ? -1 : 1;
    await anim(ch, [{ transform: 'translate(0,0)' }, { transform: `translate(${dir * 40}px,-30px)` }, { transform: `translate(${dir * 80}px,0)` }, { transform: `translate(${dir * 120}px,-30px)` }, { transform: `translate(${dir * 170}px,0)`, opacity: 0 }], { duration: 900 });
    ch.remove();
  },
  async finish(S) {
    SFX.win(); toast(S.scene, '🐔🎉');
    const hen = S.scene.querySelector('.hen');
    await anim(hen, [0, -20, 0, -20, 0].map(y => ({ transform: `translate(-50%,-50%) translateY(${y}px)` })), { duration: 900, fill: 'none' });
    confetti(S.scene, 40); await sleep(1100);
  },
};

/* Mixed round: Treasure island. Turns between typing and choosing; each right answer sails the boat on. */
GAMES.mix = {
  emoji: '🏝️', mode: 'mix', name: { en: 'Treasure island', nl: 'Schateiland' },
  how: { en: '', nl: '' },
  setup(S) {
    S.scene.classList.add('sc-sea');
    S.scene.innerHTML = `<div class="isle" style="left:56%;right:4%;top:4%;bottom:62%"></div>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none"><path class="path" d="M 12 90 C 30 98, 52 88, 44 74 S 10 62, 26 50 S 72 62, 66 46 S 46 32, 74 22" vector-effect="non-scaling-stroke"/></svg>
      <span class="deco" style="left:88%;top:16%">🌴</span><span class="deco" style="left:14%;top:22%">🏝️</span><span class="deco" style="left:88%;top:68%">🪨</span>
      <span class="deco" style="left:34%;top:30%">🐬</span><span class="deco" style="left:84%;top:88%">🦀</span><span class="x" style="left:74%;top:22%">✖</span><span class="chest" style="left:80%;top:12%">🧰</span><div class="boat">${cat('head')}⛵</div>`;
    S.pathEl = S.scene.querySelector('.path'); S.len = S.pathEl.getTotalLength(); S.prog = 0;
    this.place(S);
  },
  place(S) {
    const p = S.pathEl.getPointAtLength(S.len * S.prog), b = S.scene.querySelector('.boat');
    b.style.left = p.x + '%'; b.style.top = p.y + '%';
  },
  ask(S, q) {
    if (S.mode !== 'choose') return;
    S.pad.innerHTML = `<div class="choices">${options(q).map(v => `<button type="button" class="ch" data-v="${v}">${v}</button>`).join('')}</div>`;
  },
  async right(S) {
    S.prog = Math.max(S.prog, S.done / S.total);
    this.place(S); tone(500, 0.2, 'sine', 0.1); tone(750, 0.25, 'sine', 0.1, 0.15);
    await sleep(1000);
  },
  async wrong(S) {
    const b = S.scene.querySelector('.boat'), w = mk('span', 'deco', '🌊'); w.style.left = b.style.left; w.style.top = b.style.top; S.scene.appendChild(w);
    anim(w, [{ transform: 'translate(-80%,-20%) scale(.5)', opacity: 1 }, { transform: 'translate(-50%,-60%) scale(1.5)', opacity: 0 }], 700).then(() => w.remove());
    await anim(b, [0, -14, 14, -8, 0].map(d => ({ transform: `translate(-50%,-70%) rotate(${d}deg)` })), { duration: 600, fill: 'none' });
  },
  async finish(S) {
    S.prog = 1; this.place(S); await sleep(1000);
    const c = S.scene.querySelector('.chest'); c.textContent = '💰';
    anim(c, [{ transform: 'translate(-50%,-50%) scale(1)' }, { transform: 'translate(-50%,-50%) scale(1.8)' }, { transform: 'translate(-50%,-50%) scale(1.3)' }], 600);
    SFX.fanfare(); confetti(S.scene, 60); await toast(S.scene, t('treasure'), '#ffc21a', 1500);
  },
};

/* ---------- For the parent view: stars and the most-missed sums per table ---------- */
function tricky(T, b) {
  const list = range(1, upTo()).map(a => ({ a, s: T.sums[a + 'x' + b] })).filter(x => x.s && x.s.w > 0)
    .sort((x, y) => y.s.w - x.s.w || x.s.r - y.s.r).slice(0, 3);
  return list.map(x => `${x.a} × ${b} <b>✗${x.s.w}</b> ✓${x.s.r}`).join(', ');
}
function report(p) {
  const T = H().tafels(p);
  const played = range(1, 12).filter(b => starsOf(T, b) || range(1, 12).some(a => T.sums[a + 'x' + b]));
  if (!played.length) return '';
  return `<p class="label">🧮 ${esc(t('title'))}</p><div class="pp-list">${played.map(b => {
    const s = starsOf(T, b), tk = tricky(T, b);
    return `<div><b>×${b} ${'★'.repeat(s) + '☆'.repeat(3 - s)}</b><span style="white-space:normal;text-align:right">${tk ? esc(t('tricky')) + ' ' + tk : esc(t('noTricky'))}</span></div>`;
  }).join('')}</div>`;
}

/* ---------- Progress from the separate Times Tables app that came before ----------
   Once: players of times-tables:v1 whose name matches a kid here bring their stars and sums along. */
function importOld(quiet) {
  const st = H().settings();
  if (st.ttImported) return;
  // Done for good only once every old player has found their kid here: a kid added later with the
  // same name still gets their stars.
  let brought = false, waiting = false;
  try {
    const d = JSON.parse(localStorage.getItem('times-tables:v1'));
    if (d && typeof d === 'object') {
      if (!st.ttSettingsImported) { st.ttSettingsImported = true; if (d.upTo === 12) st.ttUpTo = 12; if (['calm', 'slow', 'fast'].includes(d.speed)) st.ttSpeed = d.speed; }
      for (const op of Array.isArray(d.players) ? d.players : []) {
        const name = String(op && op.name || '').trim().toLowerCase();
        const p = name && H().profiles().find(x => String(x.name).trim().toLowerCase() === name);
        if (!p) { if (name) waiting = true; continue; }
        const T = H().tafels(p);
        if (Object.keys(T.stars).length || Object.keys(T.sums).length) continue;
        T.stars = op.stars || {}; T.sums = op.sums || {};
        T.sel = Array.isArray(op.sel) ? op.sel.filter(n => n >= 1 && n <= 12) : [];
        T.orderFirst = op.orderFirst !== false;
        brought = true;
      }
    }
  } catch { /* nothing to bring along */ }
  if (!waiting) st.ttImported = true;
  H().save();
  if (brought && !quiet && H().profile()) H().home(); // the home screen was drawn before this ran
}
importOld();

window.Tafels = { open, close, report, isOpen: () => opened };
})();
