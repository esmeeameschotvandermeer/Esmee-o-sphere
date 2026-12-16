/* Taaltuin: a small language practice app for kids.
   Everything is stored in this browser (localStorage), there is no account and no limit. */
(() => {
  'use strict';

  const UNITS = window.TT_UNITS;
  const KEY = 'taaltuin-v1';
  const LESSONS_TO_GROW = 4;   // lessons that fill a topic's ring
  const UNLOCK_AFTER = 2;      // lessons in a topic before the next one opens
  const FLOWERS = ['🌷', '🌻', '🌼', '🌸', '🌹', '🌺', '🪻', '🍄', '🌳', '🦋', '🐞', '🐝', '🌵', '🍓', '🐌', '🪺'];
  const AVATARS = ['🦊', '🐼', '🐸', '🦄', '🐯', '🐨', '🐙', '🦁', '🐧', '🐢', '🐰', '🦖', '🐝', '🦉', '🐬', '🐞'];

  const LANG = {
    nl: { flag: '🇳🇱', tts: 'nl-NL', name: { nl: 'Nederlands', en: 'Dutch' } },
    en: { flag: '🇬🇧', tts: 'en-GB', name: { nl: 'Engels', en: 'English' } },
    fr: { flag: '🇫🇷', tts: 'fr-FR', name: { nl: 'Frans', en: 'French' } },
    de: { flag: '🇩🇪', tts: 'de-DE', name: { nl: 'Duits', en: 'German' } },
    es: { flag: '🇪🇸', tts: 'es-ES', name: { nl: 'Spaans', en: 'Spanish' } },
    el: { flag: '🇬🇷', tts: 'el-GR', name: { nl: 'Grieks', en: 'Greek' } },
    ja: { flag: '🇯🇵', tts: 'ja-JP', name: { nl: 'Japans', en: 'Japanese' } },
  };
  const NATIVES = ['nl', 'en'];
  const ACCENTS = {
    nl: ['é', 'ë', 'ï', 'ó'],
    en: [],
    fr: ['é', 'è', 'ê', 'à', 'ç', 'ù', 'ô', 'î', 'œ', "'"],
    de: ['ä', 'ö', 'ü', 'ß'],
    es: ['á', 'é', 'í', 'ó', 'ú', 'ñ', '¿', '¡'],
    el: [],
    ja: [],
  };
  const ARTICLES = ['ο', 'η', 'το', 'τα', 'οι', 'o', 'i', 'ta', 'oi', 'the', 'a', 'an', 'to', 'le', 'la', 'les', "l'", 'un', 'une', 'der', 'die', 'das', 'ein', 'eine',
    'el', 'los', 'las', 'una', 'uno', 'de', 'het', 'een'];

  // ---------- UI text (Dutch and English) ----------
  const STR = {
    nl: {
      who: 'Wie gaat er oefenen?', add: 'Kind toevoegen', parent: 'Voor ouders', name: 'Naam', avatar: 'Kies een dier',
      iSpeak: 'Ik spreek', iLearn: 'Ik leer', goal: 'Doel per dag', save: 'Opslaan', cancel: 'Terug', del: 'Verwijderen',
      xpDay: 'XP vandaag', streak: 'dagen op rij', practice: 'Oefenen', practiceSub: 'Herhaal de woorden die je nog lastig vindt',
      garden: 'Mijn tuin', gardenEmpty: 'Maak een les en er groeit hier een bloem!', gardenN: (n) => `${n} ${n === 1 ? 'bloem' : 'bloemen'} gegroeid`,
      start: 'Start les', again: 'Nog een les', words: 'Woorden bekijken', locked: (n) => `Maak eerst ${n} lessen in het onderwerp hierboven`,
      lesson: (n) => `Les ${n}`, check: 'Controleer', next: 'Verder', skip: 'Weet ik niet',
      good: ['Goed zo!', 'Super!', 'Knap!', 'Top!', 'Geweldig!', 'Yes!'], wrong: 'Bijna! Het goede antwoord:',
      pickWhich: (w) => `Welke is „${w}”?`, newWord: 'Nieuw woord', translate: 'Wat betekent dit?', sayIn: (l) => `Hoe zeg je dit in het ${l}?`,
      listen: 'Wat hoor je?', match: 'Zoek de paren', typeIt: (l) => `Typ dit in het ${l}`, build: 'Maak de zin',
      buildListen: 'Maak de zin die je hoort', tapWords: 'Tik op de woorden', typeHere: 'Typ hier…', typeLatin: 'Gewone letters mag ook…',
      accentNote: 'Let op de tekentjes:', fullNote: 'Helemaal:', done: 'Les klaar!', practiceDone: 'Goed geoefend!',
      xpEarned: 'XP verdiend', correctPct: 'goed', time: 'tijd', newFlower: 'Er is een bloem gegroeid in je tuin!',
      home: 'Naar huis', quit: 'Stoppen?', quitYes: 'Ja, stoppen', quitNo: 'Nee, doorgaan', needLesson: 'Maak eerst een les, dan kun je hier oefenen.',
      allWords: 'Alle woorden', sentences: 'Zinnen', course: 'Welke taal wil je leren?', switchKid: 'Ander kind',
      gateQ: (a, b) => `Wat is ${a} × ${b}?`, gateWrong: 'Dat klopt niet.', sound: 'Geluidjes', unlockAll: 'Alle onderwerpen open',
      unlockAllSub: 'Kinderen kunnen elk onderwerp kiezen, ook zonder de lessen ervoor', export: 'Back-up opslaan',
      import: 'Back-up terugzetten', importOk: 'Back-up teruggezet.', importBad: 'Dit bestand is geen Taaltuin back-up.',
      kids: 'Kinderen', edit: 'Aanpassen', confirmDel: (n) => `Alle voortgang van ${n} verwijderen?`, about: 'Alles wordt alleen op dit apparaat bewaard. Maak af en toe een back-up.',
      noVoice: 'Geen stem gevonden voor deze taal op dit apparaat, dus er zijn geen luisteroefeningen.',
      total: 'XP totaal', topicsDone: 'onderwerpen af', wordsKnown: 'woorden geleerd', week: 'Deze week',
      slow: 'Langzaam', progress: (a, b) => `${a} van ${b}`, perfect: 'Alles in één keer goed! +5 XP',
    },
    en: {
      who: "Who's practising?", add: 'Add a child', parent: 'For parents', name: 'Name', avatar: 'Pick an animal',
      iSpeak: 'I speak', iLearn: "I'm learning", goal: 'Daily goal', save: 'Save', cancel: 'Back', del: 'Delete',
      xpDay: 'XP today', streak: 'day streak', practice: 'Practice', practiceSub: 'Go over the words you still find tricky',
      garden: 'My garden', gardenEmpty: 'Finish a lesson and a flower grows here!', gardenN: (n) => `${n} ${n === 1 ? 'flower' : 'flowers'} grown`,
      start: 'Start lesson', again: 'Another lesson', words: 'See the words', locked: (n) => `First do ${n} lessons in the topic above`,
      lesson: (n) => `Lesson ${n}`, check: 'Check', next: 'Continue', skip: "I don't know",
      good: ['Well done!', 'Super!', 'Great!', 'Brilliant!', 'Awesome!', 'Yes!'], wrong: 'Almost! The right answer:',
      pickWhich: (w) => `Which one is “${w}”?`, newWord: 'New word', translate: 'What does this mean?', sayIn: (l) => `How do you say this in ${l}?`,
      listen: 'What do you hear?', match: 'Find the pairs', typeIt: (l) => `Type this in ${l}`, build: 'Make the sentence',
      buildListen: 'Make the sentence you hear', tapWords: 'Tap the words', typeHere: 'Type here…', typeLatin: 'Plain letters are fine…',
      accentNote: 'Watch the accents:', fullNote: 'In full:', done: 'Lesson done!', practiceDone: 'Nice practice!',
      xpEarned: 'XP earned', correctPct: 'right', time: 'time', newFlower: 'A flower grew in your garden!',
      home: 'Home', quit: 'Stop?', quitYes: 'Yes, stop', quitNo: 'No, keep going', needLesson: 'Do a lesson first, then you can practise here.',
      allWords: 'All words', sentences: 'Sentences', course: 'Which language do you want to learn?', switchKid: 'Other child',
      gateQ: (a, b) => `What is ${a} × ${b}?`, gateWrong: "That's not right.", sound: 'Sounds', unlockAll: 'All topics open',
      unlockAllSub: 'Children can pick any topic, even without the lessons before it', export: 'Save backup',
      import: 'Restore backup', importOk: 'Backup restored.', importBad: "This file isn't a Taaltuin backup.",
      kids: 'Children', edit: 'Edit', confirmDel: (n) => `Delete all of ${n}'s progress?`, about: 'Everything is stored only on this device. Save a backup now and then.',
      noVoice: 'No voice for this language on this device, so there are no listening exercises.',
      total: 'XP total', topicsDone: 'topics done', wordsKnown: 'words learned', week: 'This week',
      slow: 'Slowly', progress: (a, b) => `${a} of ${b}`, perfect: 'All right first time! +5 XP',
    },
  };

  // ---------- content index ----------
  // t: text as shown and spoken, tk: text with tile spaces (Japanese), r: latin letters (Greek, Japanese)
  function setText(o, l, raw) {
    const [txt, rom] = String(raw).split('|');
    o.tk[l] = txt; o.t[l] = l === 'ja' ? txt.replace(/ /g, '') : txt;
    if (rom) o.r[l] = rom;
  }
  const escH = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const lab = (o, l) => escH(o.t[l]) + (o.r[l] ? `<small class="rom">${escH(o.r[l])}</small>` : '');
  const full = (o, l) => o.t[l] + (o.r[l] ? ` (${o.r[l]})` : '');
  const WORDS = []; const SENTS = []; const BY_ID = {};
  UNITS.forEach((u, ui) => {
    u.index = ui;
    u.w = u.words.map((r, i) => {
      const o = { id: `${u.id}.${i}`, unit: u, kind: 'w', emoji: r[0], t: {}, r: {}, tk: {} };
      window.TT_LANGS.forEach((l, li) => setText(o, l, r[li + 1]));
      WORDS.push(o); BY_ID[o.id] = o; return o;
    });
    u.s = u.sentences.map((r, i) => {
      const o = { id: `${u.id}.s${i}`, unit: u, kind: 's', t: {}, r: {}, tk: {} };
      window.TT_LANGS.forEach((l, li) => setText(o, l, r[li]));
      SENTS.push(o); BY_ID[o.id] = o; return o;
    });
  });

  // ---------- storage ----------
  function load() {
    try {
      const d = JSON.parse(localStorage.getItem(KEY));
      if (d && Array.isArray(d.profiles)) return Object.assign({ settings: {} }, d);
    } catch (e) { /* fresh start */ }
    return { profiles: [], settings: {}, active: null };
  }
  let db = load();
  db.settings = Object.assign({ sound: true, unlockAll: false }, db.settings);
  function save() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { /* storage full or blocked */ } }

  const profile = () => db.profiles.find((p) => p.id === db.active) || null;
  const ui = () => { const p = profile(); return STR[p ? p.native : ((navigator.language || '').startsWith('en') ? 'en' : 'nl')]; };
  function course(p) {
    const k = `${p.native}>${p.target}`;
    if (!p.courses[k]) p.courses[k] = { units: {}, words: {}, garden: [] };
    return p.courses[k];
  }
  const today = () => dayKey(new Date());
  function dayKey(d) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
  function streak(p) {
    let n = 0; const d = new Date();
    if (!p.days[dayKey(d)]) d.setDate(d.getDate() - 1);
    while (p.days[dayKey(d)]) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  const unlocked = (c, u) => db.settings.unlockAll || u.index === 0 || (c.units[UNITS[u.index - 1].id] || 0) >= UNLOCK_AFTER;

  // ---------- helpers ----------
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const app = $('#app');
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const uid = () => Math.random().toString(36).slice(2, 10);
  function norm(s) {
    return String(s).toLowerCase().replace(/[’‘`´]/g, "'").replace(/[.,!?¿¡;:"«»()。、？！]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  const noAccents = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ß/g, 'ss').replace(/œ/g, 'oe');
  function stripArticle(s) {
    s = norm(s);
    for (const a of ARTICLES) {
      if (a.endsWith("'") && s.startsWith(a)) return s.slice(a.length);
      if (s.startsWith(a + ' ')) return s.slice(a.length + 1);
    }
    return s;
  }
  const tokens = (s) => s.split(/\s+/).map((w) => w.replace(/^[.,!?¿¡;:"«»。、？！]+|[.,!?¿¡;:"«»。、？！]+$/g, '')).filter(Boolean);

  // ---------- speech ----------
  let voices = [];
  function loadVoices() { try { voices = window.speechSynthesis ? speechSynthesis.getVoices() : []; } catch (e) { voices = []; } }
  loadVoices();
  if (window.speechSynthesis) speechSynthesis.addEventListener && speechSynthesis.addEventListener('voiceschanged', loadVoices);
  function voiceFor(lang) {
    const code = LANG[lang].tts.toLowerCase();
    const list = voices.filter((v) => v.lang.toLowerCase().replace('_', '-').startsWith(lang));
    return list.find((v) => v.lang.toLowerCase().replace('_', '-') === code && v.localService) ||
      list.find((v) => v.lang.toLowerCase().replace('_', '-') === code) || list[0] || null;
  }
  const canSpeak = (lang) => !!(window.speechSynthesis && voiceFor(lang));
  function speak(text, lang, slow) {
    if (!window.speechSynthesis) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = LANG[lang].tts; const v = voiceFor(lang); if (v) u.voice = v;
      u.rate = slow ? 0.55 : 0.85; u.pitch = 1.05;
      speechSynthesis.speak(u);
    } catch (e) { /* no speech */ }
  }

  // ---------- little sounds ----------
  let actx = null;
  function tone(notes) {
    if (!db.settings.sound) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      let t = actx.currentTime;
      notes.forEach(([f, d, type]) => {
        const o = actx.createOscillator(); const g = actx.createGain();
        o.type = type || 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
        o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + d + 0.02); t += d * 0.8;
      });
    } catch (e) { /* no audio */ }
  }
  const sfx = {
    good: () => tone([[660, 0.12], [990, 0.2]]),
    bad: () => tone([[220, 0.18, 'triangle'], [180, 0.25, 'triangle']]),
    tap: () => tone([[520, 0.05]]),
    done: () => tone([[523, 0.14], [659, 0.14], [784, 0.14], [1047, 0.35]]),
  };

  // ---------- screens ----------
  function show(html, cls) { app.className = cls || ''; app.innerHTML = html; window.scrollTo(0, 0); }

  function renderProfiles() {
    db.active = null; save();
    const s = ui();
    show(`
      <header class="hero"><div class="logo">🌱</div><h1>Taaltuin</h1><p>${esc(s.who)}</p></header>
      <div class="kids">
        ${db.profiles.map((p) => `
          <button class="kid" data-id="${p.id}">
            <span class="kid-av">${esc(p.avatar)}</span>
            <span class="kid-name">${esc(p.name)}</span>
            <span class="kid-sub">${LANG[p.target].flag} ${streak(p) ? `🔥 ${streak(p)}` : ''}</span>
          </button>`).join('')}
        <button class="kid add" id="add-kid"><span class="kid-av">＋</span><span class="kid-name">${esc(s.add)}</span></button>
      </div>
      <footer class="foot"><button class="ghost" id="parent">⚙️ ${esc(s.parent)}</button></footer>`, 'screen-profiles');
    $$('.kid[data-id]').forEach((b) => b.onclick = () => { db.active = b.dataset.id; save(); renderHome(); });
    $('#add-kid').onclick = () => renderProfileEdit(null);
    $('#parent').onclick = () => parentGate(renderParent);
  }

  function renderProfileEdit(p, back) {
    const isNew = !p || !p.id;
    const lang0 = (navigator.language || 'nl').slice(0, 2) === 'en' ? 'en' : 'nl';
    const d = p ? { ...p } : { name: '', avatar: pick(AVATARS), native: lang0, target: lang0 === 'nl' ? 'en' : 'nl', goal: 30 };
    const s = STR[d.native];
    const targets = Object.keys(LANG).filter((l) => l !== d.native);
    if (!targets.includes(d.target)) d.target = targets[0];
    show(`
      <div class="sheet-page">
        <h2>${esc(isNew ? s.add : s.edit)}</h2>
        <label class="field">${esc(s.name)}<input id="f-name" maxlength="20" value="${esc(d.name)}" autocomplete="off"></label>
        <p class="label">${esc(s.avatar)}</p>
        <div class="grid-pick" id="f-av">${AVATARS.map((a) => `<button class="${a === d.avatar ? 'on' : ''}" data-v="${a}">${a}</button>`).join('')}</div>
        <p class="label">${esc(s.iSpeak)}</p>
        <div class="seg" id="f-native">${NATIVES.map((l) => `<button class="${l === d.native ? 'on' : ''}" data-v="${l}">${LANG[l].flag} ${esc(LANG[l].name[l])}</button>`).join('')}</div>
        <p class="label">${esc(s.iLearn)}</p>
        <div class="seg wrap" id="f-target">${targets.map((l) => `<button class="${l === d.target ? 'on' : ''}" data-v="${l}">${LANG[l].flag} ${esc(LANG[l].name[d.native])}</button>`).join('')}</div>
        <p class="label">${esc(s.goal)}</p>
        <div class="seg" id="f-goal">${[20, 30, 50, 80].map((g) => `<button class="${g === d.goal ? 'on' : ''}" data-v="${g}">${g} XP</button>`).join('')}</div>
        <div class="row-btns">
          <button class="ghost" id="f-cancel">${esc(s.cancel)}</button>
          <button class="primary" id="f-save">${esc(s.save)}</button>
        </div>
      </div>`, 'screen-edit');
    const keep = () => { d.name = $('#f-name').value; };
    const seg = (id, key, rerender, num) => $$(`#${id} button`).forEach((b) => b.onclick = () => {
      keep(); d[key] = num ? Number(b.dataset.v) : b.dataset.v;
      if (rerender) { renderProfileEdit(Object.assign(p ? Object.assign({}, p, d) : d, { _draft: true }), back); return; }
      $$(`#${id} button`).forEach((x) => x.classList.toggle('on', x === b));
    });
    seg('f-av', 'avatar'); seg('f-native', 'native', true); seg('f-target', 'target'); seg('f-goal', 'goal', false, true);
    $('#f-cancel').onclick = () => (back ? back() : renderProfiles());
    $('#f-save').onclick = () => {
      keep(); const name = d.name.trim();
      if (!name) { $('#f-name').focus(); $('#f-name').classList.add('shake'); return; }
      let target = (p && p.id) ? db.profiles.find((x) => x.id === p.id) : null;
      if (!target) { target = { id: uid(), xp: 0, days: {}, courses: {}, created: Date.now() }; db.profiles.push(target); }
      Object.assign(target, { name, avatar: d.avatar, native: d.native, target: d.target, goal: d.goal });
      save();
      if (back) back(); else { db.active = target.id; save(); renderHome(); }
    };
  }

  function ring(frac, size, inner) {
    const r = size / 2 - 5, c = 2 * Math.PI * r, f = Math.max(0, Math.min(1, frac));
    return `<span class="ring" style="width:${size}px;height:${size}px">
      <svg viewBox="0 0 ${size} ${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="ring-bg"/>
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="ring-fg" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - f)}" transform="rotate(-90 ${size / 2} ${size / 2})"/></svg>
      <span class="ring-in">${inner}</span></span>`;
  }

  function renderHome() {
    const p = profile(); if (!p) return renderProfiles();
    const s = ui(), c = course(p);
    const xpToday = p.days[today()] || 0, st = streak(p);
    const seenWords = Object.keys(c.words).filter((k) => BY_ID[k] && BY_ID[k].kind === 'w' && c.words[k].s >= 2).length;
    const topicsDone = UNITS.filter((u) => (c.units[u.id] || 0) >= LESSONS_TO_GROW).length;
    const week = [];
    for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); week.push({ k: dayKey(d), d }); }
    const maxW = Math.max(p.goal, ...week.map((w) => p.days[w.k] || 0));
    const dayNames = p.native === 'nl' ? ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'] : ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
    show(`
      <header class="topbar">
        <button class="me" id="me" title="${esc(s.switchKid)}"><span>${esc(p.avatar)}</span> ${esc(p.name)}</button>
        <button class="chip" id="lang">${LANG[p.target].flag} ${esc(LANG[p.target].name[p.native])}</button>
        <span class="chip fire ${st ? '' : 'off'}">🔥 ${st}</span>
      </header>
      <section class="card today">
        ${ring(xpToday / p.goal, 84, `<b>${xpToday}</b><small>/${p.goal}</small>`)}
        <div class="today-txt">
          <h2>${esc(s.xpDay)}</h2>
          <div class="week">${week.map((w) => `<div class="wk ${w.k === today() ? 'now' : ''}"><i style="height:${Math.round(((p.days[w.k] || 0) / maxW) * 100)}%" class="${(p.days[w.k] || 0) >= p.goal ? 'hit' : ''}"></i><span>${dayNames[w.d.getDay()]}</span></div>`).join('')}</div>
          <p class="mini">⭐ ${p.xp} ${esc(s.total)} · 📚 ${seenWords} ${esc(s.wordsKnown)} · 🏆 ${topicsDone} ${esc(s.topicsDone)}</p>
        </div>
      </section>
      <button class="card practice-btn" id="practice"><span class="big-emoji">🔁</span><span><b>${esc(s.practice)}</b><small>${esc(s.practiceSub)}</small></span></button>
      <section class="card garden">
        <h2>${esc(s.garden)} <small>${c.garden.length ? esc(s.gardenN(c.garden.length)) : ''}</small></h2>
        <div class="flowers">${c.garden.length ? c.garden.slice(-60).map((f) => `<span>${f}</span>`).join('') : `<p class="mini">${esc(s.gardenEmpty)}</p>`}</div>
      </section>
      <section class="path">
        ${UNITS.map((u, i) => {
          const n = c.units[u.id] || 0, open = unlocked(c, u);
          return `<button class="unit ${open ? '' : 'locked'} ${n >= LESSONS_TO_GROW ? 'gold' : ''} side-${i % 4}" data-u="${u.id}">
            ${ring(n / LESSONS_TO_GROW, 76, open ? u.emoji : '🔒')}
            <span class="unit-title">${esc(u.title[p.native] || u.title.en)}</span>
            <span class="unit-sub">${open ? esc(s.lesson(n + 1)) : ''}</span>
          </button>`;
        }).join('')}
      </section>
      <footer class="foot"><button class="ghost" id="switch">${esc(s.switchKid)}</button></footer>`, 'screen-home');
    $('#me').onclick = $('#switch').onclick = renderProfiles;
    $('#lang').onclick = () => renderCourses();
    $('#practice').onclick = () => startPractice();
    $$('.unit').forEach((b) => b.onclick = () => unitSheet(UNITS.find((u) => u.id === b.dataset.u)));
  }

  function renderCourses() {
    const p = profile(), s = ui();
    const opts = Object.keys(LANG).filter((l) => l !== p.native);
    show(`<div class="sheet-page"><h2>${esc(s.course)}</h2>
      <div class="course-list">${opts.map((l) => {
        const c = p.courses[`${p.native}>${l}`]; const n = c ? Object.values(c.units).reduce((a, b) => a + b, 0) : 0;
        return `<button class="course ${l === p.target ? 'on' : ''}" data-l="${l}"><span class="flag">${LANG[l].flag}</span><b>${esc(LANG[l].name[p.native])}</b><small>${n ? `🌼 ${n}` : ''}</small></button>`;
      }).join('')}</div>
      <div class="row-btns"><button class="ghost" id="back">${esc(s.cancel)}</button></div></div>`, 'screen-edit');
    $$('.course').forEach((b) => b.onclick = () => { p.target = b.dataset.l; save(); renderHome(); });
    $('#back').onclick = renderHome;
  }

  function unitSheet(u) {
    const p = profile(), s = ui(), c = course(p);
    const open = unlocked(c, u), n = c.units[u.id] || 0;
    const ov = document.createElement('div');
    ov.className = 'overlay';
    ov.innerHTML = `<div class="sheet">
      <div class="sheet-head"><span class="big-emoji">${u.emoji}</span><div><h2>${esc(u.title[p.native] || u.title.en)}</h2>
      <p class="mini">${open ? `${esc(s.lesson(n + 1))} · ${Math.min(n, LESSONS_TO_GROW)}/${LESSONS_TO_GROW}` : esc(s.locked(UNLOCK_AFTER))}</p></div></div>
      ${open ? `<button class="primary wide" id="go">${esc(n ? s.again : s.start)}</button>` : ''}
      <button class="ghost wide" id="wl">📖 ${esc(s.words)}</button>
      <button class="ghost wide" id="close">${esc(s.cancel)}</button></div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.onclick = (e) => { if (e.target === ov) close(); };
    $('#close', ov).onclick = close;
    if (open) $('#go', ov).onclick = () => { close(); startUnit(u); };
    $('#wl', ov).onclick = () => { close(); renderWordList(u); };
  }

  function renderWordList(u) {
    const p = profile(), s = ui(), c = course(p), tl = p.target, nl = p.native;
    const voice = canSpeak(tl);
    const stars = (id) => { const w = c.words[id]; const k = w ? Math.min(3, Math.ceil(w.s / 2)) : 0; return '★'.repeat(k) + '☆'.repeat(3 - k); };
    show(`<div class="sheet-page">
      <h2>${u.emoji} ${esc(u.title[nl] || u.title.en)}</h2>
      <div class="wordlist">${u.w.map((w) => `<button class="wl-row" data-say="${esc(w.t[tl])}"><span class="wl-e">${w.emoji}</span><span class="wl-t"><b>${lab(w, tl)}</b><small>${esc(w.t[nl])}</small></span><span class="stars">${stars(w.id)}</span>${voice ? '<span class="spk">🔊</span>' : ''}</button>`).join('')}</div>
      <h3>${esc(s.sentences)}</h3>
      <div class="wordlist">${u.s.map((x) => `<button class="wl-row" data-say="${esc(x.t[tl])}"><span class="wl-t"><b>${lab(x, tl)}</b><small>${esc(x.t[nl])}</small></span>${voice ? '<span class="spk">🔊</span>' : ''}</button>`).join('')}</div>
      <div class="row-btns"><button class="ghost" id="back">${esc(s.cancel)}</button>${unlocked(c, u) ? `<button class="primary" id="go">${esc(s.start)}</button>` : ''}</div>
    </div>`, 'screen-edit');
    $$('.wl-row').forEach((b) => b.onclick = () => speak(b.dataset.say, tl));
    $('#back').onclick = renderHome;
    if ($('#go')) $('#go').onclick = () => startUnit(u);
  }

  // ---------- parent area ----------
  function parentGate(next) {
    const s = ui(); const a = 6 + Math.floor(Math.random() * 4), b = 6 + Math.floor(Math.random() * 4);
    show(`<div class="sheet-page center"><div class="big-emoji">🔐</div><h2>${esc(s.parent)}</h2><p>${esc(s.gateQ(a, b))}</p>
      <input id="g" inputmode="numeric" class="gate-in" autocomplete="off">
      <p class="err" id="ge"></p>
      <div class="row-btns"><button class="ghost" id="back">${esc(s.cancel)}</button><button class="primary" id="ok">OK</button></div></div>`, 'screen-edit');
    const go = () => { if (Number($('#g').value) === a * b) next(); else { $('#ge').textContent = s.gateWrong; $('#g').value = ''; } };
    $('#ok').onclick = go; $('#g').onkeydown = (e) => { if (e.key === 'Enter') go(); };
    $('#back').onclick = renderProfiles; $('#g').focus();
  }

  function renderParent(msg) {
    const s = ui();
    show(`<div class="sheet-page">
      <h2>⚙️ ${esc(s.parent)}</h2>
      ${msg ? `<p class="ok-msg">${esc(msg)}</p>` : ''}
      <label class="toggle"><input type="checkbox" id="snd" ${db.settings.sound ? 'checked' : ''}><span>${esc(s.sound)}</span></label>
      <label class="toggle"><input type="checkbox" id="ula" ${db.settings.unlockAll ? 'checked' : ''}><span>${esc(s.unlockAll)}<small>${esc(s.unlockAllSub)}</small></span></label>
      <h3>${esc(s.kids)}</h3>
      <div class="wordlist">${db.profiles.map((p) => `<div class="wl-row"><span class="wl-e">${esc(p.avatar)}</span><span class="wl-t"><b>${esc(p.name)}</b><small>${LANG[p.target].flag} ⭐ ${p.xp} · 🔥 ${streak(p)}</small></span>
        <button class="ghost sm" data-edit="${p.id}">${esc(s.edit)}</button><button class="ghost sm danger" data-del="${p.id}">${esc(s.del)}</button></div>`).join('')}</div>
      <div class="row-btns">
        <button class="ghost" id="exp">💾 ${esc(s.export)}</button>
        <label class="ghost btn-like">📂 ${esc(s.import)}<input type="file" id="imp" accept="application/json,.json" hidden></label>
      </div>
      <p class="mini">${esc(s.about)}</p>
      <div class="row-btns"><button class="primary" id="back">${esc(s.cancel)}</button></div>
    </div>`, 'screen-edit');
    $('#snd').onchange = (e) => { db.settings.sound = e.target.checked; save(); };
    $('#ula').onchange = (e) => { db.settings.unlockAll = e.target.checked; save(); };
    $$('[data-edit]').forEach((b) => b.onclick = () => renderProfileEdit(db.profiles.find((p) => p.id === b.dataset.edit), () => renderParent()));
    $$('[data-del]').forEach((b) => b.onclick = () => {
      const p = db.profiles.find((x) => x.id === b.dataset.del);
      if (p && confirm(s.confirmDel(p.name))) { db.profiles = db.profiles.filter((x) => x !== p); save(); renderParent(); }
    });
    $('#exp').onclick = () => {
      const blob = new Blob([JSON.stringify({ app: 'taaltuin', v: 1, saved: new Date().toISOString(), data: db }, null, 1)], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `taaltuin-backup-${today()}.json`;
      document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    };
    $('#imp').onchange = (e) => {
      const f = e.target.files[0]; if (!f) return;
      f.text().then((t) => {
        const j = JSON.parse(t);
        if (!j || j.app !== 'taaltuin' || !j.data || !Array.isArray(j.data.profiles)) throw new Error('bad');
        db = j.data; db.settings = Object.assign({ sound: true, unlockAll: false }, db.settings); db.active = null; save();
        renderParent(s.importOk);
      }).catch(() => renderParent(s.importBad));
    };
    $('#back').onclick = renderProfiles;
  }

  // ---------- building lessons ----------
  function stat(c, id) { return c.words[id] || { s: 0, n: 0, w: 0, t: 0 }; }
  function mark(c, id, ok) {
    const w = c.words[id] || (c.words[id] = { s: 0, n: 0, w: 0, t: 0 });
    w.n++; w.t = Date.now();
    if (ok) w.s = Math.min(6, w.s + 1); else { w.w++; w.s = Math.max(0, w.s - 2); }
  }
  // Pick distractors whose text differs from the answer in both languages.
  function others(word, n, pool) {
    const p = profile();
    const bad = new Set([norm(word.t[p.target]), norm(word.t[p.native])]);
    const out = [];
    const tryAdd = (w) => {
      if (out.length >= n || w === word) return;
      if (bad.has(norm(w.t[p.target])) || bad.has(norm(w.t[p.native]))) return;
      bad.add(norm(w.t[p.target])); bad.add(norm(w.t[p.native])); out.push(w);
    };
    shuffle(pool || word.unit.w).forEach(tryAdd);
    if (out.length < n) shuffle(WORDS).forEach(tryAdd);
    return out;
  }

  // drop words whose text repeats in either language (e.g. nose and flower are both はな)
  function uniq(list) {
    const p = profile(), seen = new Set();
    return list.filter((w) => {
      const a = 'n' + norm(w.t[p.native]), b = 't' + norm(w.t[p.target]);
      if (seen.has(a) || seen.has(b)) return false; seen.add(a); seen.add(b); return true;
    });
  }
  function wordExercise(w, level, voice, notIntro) {
    const types = ['toNative', 'toTarget'];
    if (voice) types.push('listen');
    if (level >= 1) types.push('type', 'toTarget');
    if (level >= 2) types.push('type');
    if (notIntro) types.push('pickPic');
    const type = pick(types);
    return { type, item: w };
  }
  function sentenceExercise(x, level, voice) {
    const types = ['buildNative'];
    if (level >= 1) types.push('buildTarget', 'buildTarget');
    if (voice && level >= 1) types.push('buildListen');
    return { type: pick(types), item: x };
  }

  function makeUnitLesson(u) {
    const p = profile(), c = course(p), level = c.units[u.id] || 0, voice = canSpeak(p.target);
    let focus;
    if (level === 0) focus = u.w.slice(0, 4);
    else if (level === 1) focus = u.w.slice(4, 8).concat(shuffle(u.w.slice(0, 4)).slice(0, 1));
    else focus = u.w.slice().sort((a, b) => (stat(c, a.id).s - stat(c, b.id).s) || (stat(c, a.id).t - stat(c, b.id).t)).slice(0, 5);
    if (focus.length < 3) focus = u.w.slice(0, 5);
    const intro = focus.filter((w) => !stat(c, w.id).n).map((w) => ({ type: 'pickPic', item: w, isNew: true }));
    const mid = [];
    focus.forEach((w) => { mid.push(wordExercise(w, level, voice)); if (level >= 1 || !stat(c, w.id).n) mid.push(wordExercise(w, level, voice)); });
    const matchSet = level === 0 ? focus.slice() : focus.concat(others(focus[0], 5, u.w.filter((w) => !focus.includes(w)))).slice(0, 5);
    if (uniq(matchSet).length >= 4) mid.push({ type: 'match', items: uniq(matchSet) });
    const sentCount = level === 0 ? 2 : 3;
    const sents = shuffle(u.s).slice(0, sentCount).map((x) => sentenceExercise(x, level, voice));
    let list = intro.concat(shuffle(mid), sents);
    // avoid the same word twice in a row
    for (let i = 1; i < list.length; i++) {
      if (list[i].item && list[i].item === list[i - 1].item) {
        const j = list.findIndex((e, k) => k > i + 1 && e.item !== list[i].item && !e.isNew);
        if (j > 0) [list[i], list[j]] = [list[j], list[i]];
      }
    }
    return list.slice(0, 14);
  }

  function makePractice() {
    const p = profile(), c = course(p), voice = canSpeak(p.target);
    const seen = WORDS.filter((w) => stat(c, w.id).n > 0 && (db.settings.unlockAll || unlocked(c, w.unit)));
    if (seen.length < 3) return null;
    const weak = seen.slice().sort((a, b) => (stat(c, a.id).s - stat(c, b.id).s) || (stat(c, a.id).t - stat(c, b.id).t));
    const focus = weak.slice(0, 6).concat(shuffle(weak.slice(6)).slice(0, 2));
    const list = [];
    focus.forEach((w) => list.push(wordExercise(w, 2, voice, true)));
    const ms = uniq(shuffle(focus)).slice(0, 5);
    if (ms.length >= 4) list.splice(3, 0, { type: 'match', items: ms });
    const units = new Set(seen.map((w) => w.unit));
    const sents = shuffle(SENTS.filter((x) => units.has(x.unit))).slice(0, 3);
    sents.forEach((x) => list.push(sentenceExercise(x, 2, voice)));
    const n = list.length - sents.length;
    return shuffle(list.slice(0, n)).concat(list.slice(n));
  }

  // ---------- running a lesson ----------
  let L = null;

  function startUnit(u) { begin('unit', u, makeUnitLesson(u)); }
  function startPractice() {
    const list = makePractice();
    if (!list) {
      const s = ui();
      show(`<div class="sheet-page center"><div class="big-emoji">🌱</div><p>${esc(s.needLesson)}</p><div class="row-btns"><button class="primary" id="back">${esc(s.home)}</button></div></div>`, 'screen-edit');
      $('#back').onclick = renderHome; return;
    }
    begin('practice', null, list);
  }
  function begin(kind, unit, list) {
    L = { kind, unit, queue: list, i: 0, total: list.length, solved: 0, wrongs: 0, firstTry: 0, start: Date.now() };
    renderExercise();
  }

  function lessonFrame(inner, opts = {}) {
    const s = ui();
    const pct = Math.round((L.solved / L.total) * 100);
    show(`
      <header class="lbar"><button class="x" id="quit" aria-label="${esc(s.quit)}">✕</button>
        <div class="bar"><i style="width:${pct}%"></i></div><span class="mini">${L.solved}/${L.total}</span></header>
      <section class="ex">${inner}</section>
      <footer class="checkbar" id="cb">
        <div class="fb" id="fb"></div>
        <div class="cb-btns">
          ${opts.noCheck ? '' : `<button class="ghost" id="skip">${esc(s.skip)}</button><button class="primary" id="check" disabled>${esc(s.check)}</button>`}
        </div>
      </footer>`, 'screen-lesson');
    $('#quit').onclick = quitAsk;
  }

  function quitAsk() {
    const s = ui();
    const ov = document.createElement('div'); ov.className = 'overlay';
    ov.innerHTML = `<div class="sheet center"><div class="big-emoji">🐝</div><h2>${esc(s.quit)}</h2>
      <button class="primary wide" id="no">${esc(s.quitNo)}</button><button class="ghost wide" id="yes">${esc(s.quitYes)}</button></div>`;
    document.body.appendChild(ov);
    $('#no', ov).onclick = () => ov.remove();
    $('#yes', ov).onclick = () => { ov.remove(); if (window.speechSynthesis) window.speechSynthesis.cancel(); L = null; save(); renderHome(); };
  }

  const spkBtn = (text, lang, big) => canSpeak(lang) ? `<button class="spk-btn ${big ? 'big' : ''}" data-say="${esc(text)}" data-lang="${lang}" aria-label="speak">🔊</button>` : '';
  const slowBtn = (text, lang) => canSpeak(lang) ? `<button class="spk-btn slow" data-say="${esc(text)}" data-lang="${lang}" data-slow="1" aria-label="${esc(ui().slow)}">🐢</button>` : '';
  function bindSpeak(root = document) {
    $$('.spk-btn', root).forEach((b) => b.onclick = (e) => { e.stopPropagation(); speak(b.dataset.say, b.dataset.lang, !!b.dataset.slow); });
  }

  function renderExercise() {
    if (!L) return;
    if (L.i >= L.queue.length) return finish();
    const ex = L.queue[L.i];
    const p = profile(), s = ui(), tl = p.target, nl = p.native, tname = LANG[tl].name[nl];
    const R = RENDER[ex.type];
    R(ex, { p, s, tl, nl, tname });
  }

  // Each renderer draws the exercise and calls ready(getAnswer) to enable Check.
  // getAnswer() returns {ok, answer, note}.
  function wireCheck(ex, getResult) {
    const btn = $('#check');
    btn.onclick = () => {
      if (btn.dataset.state === 'next') { L.i++; renderExercise(); return; }
      const r = getResult();
      if (!r) return;
      result(ex, r.ok, r.answer, r.note, r.sayAfter);
    };
    $('#skip').onclick = () => { const r = getResult(true); result(ex, false, r.answer, null, r.sayAfter); };
  }
  const enable = (on = true) => { const b = $('#check'); if (b && b.dataset.state !== 'next') b.disabled = !on; };

  function result(ex, ok, answer, note, sayAfter) {
    const p = profile(), c = course(p), s = ui();
    ex.tries = (ex.tries || 0) + 1;
    if (ex.item) mark(c, ex.item.id, ok);
    if (ok) { L.solved++; if (ex.tries === 1) L.firstTry++; sfx.good(); }
    else {
      L.wrongs++; sfx.bad();
      if (ex.tries < 2) L.queue.push({ type: ex.type === 'pickPic' ? 'toTarget' : ex.type, item: ex.item, items: ex.items, tries: ex.tries });
      else L.solved++;
    }
    if (sayAfter) speak(sayAfter, p.target);
    $('#cb').classList.add(ok ? 'good' : 'bad');
    $('#fb').innerHTML = ok
      ? `<b>✨ ${esc(pick(s.good))}</b>${note ? `<span>${esc(note)}</span>` : ''}`
      : `<b>${esc(s.wrong)}</b><span class="ans">${esc(answer)}</span>${note ? `<span>${esc(note)}</span>` : ''}`;
    $$('.ex button, .ex input').forEach((el) => { if (!el.classList.contains('spk-btn')) el.disabled = true; });
    const btn = $('#check'); btn.disabled = false; btn.textContent = s.next; btn.dataset.state = 'next'; btn.focus();
    $('#skip').style.display = 'none';
    $('.lbar .bar i').style.width = `${Math.round((L.solved / L.total) * 100)}%`;
  }

  function choiceGrid(opts, render) {
    return `<div class="choices ${opts.length > 4 ? 'many' : ''}">${opts.map((o, i) => `<button class="choice" data-i="${i}">${render(o)}</button>`).join('')}</div>`;
  }
  function wireChoices(onPick) {
    let sel = null;
    $$('.choice').forEach((b) => b.onclick = () => {
      $$('.choice').forEach((x) => x.classList.toggle('on', x === b)); sel = Number(b.dataset.i); sfx.tap(); onPick && onPick(sel); enable();
    });
    return () => sel;
  }

  const RENDER = {
    // picture cards: which one is <native word>?
    pickPic(ex, { s, tl, nl }) {
      const w = ex.item; const opts = shuffle([w, ...others(w, 3)]);
      lessonFrame(`${ex.isNew ? `<span class="tag">⭐ ${esc(s.newWord)}</span>` : ''}
        <h2 class="q">${esc(s.pickWhich(w.t[nl]))}</h2>
        ${choiceGrid(opts, (o) => `<span class="pic">${o.emoji}</span><span>${lab(o, tl)}</span>`)}`);
      const get = wireChoices((i) => speak(opts[i].t[tl], tl));
      wireCheck(ex, (giveUp) => {
        const i = get(); if (i === null && !giveUp) return null;
        return { ok: !giveUp && opts[i] === w, answer: `${w.emoji} ${full(w, tl)}`, sayAfter: w.t[tl] };
      });
    },
    // target word shown, pick the native meaning
    toNative(ex, { s, tl, nl }) {
      const w = ex.item; const opts = shuffle([w, ...others(w, 3)]);
      lessonFrame(`<h2 class="q">${esc(s.translate)}</h2>
        <div class="prompt">${spkBtn(w.t[tl], tl)}<span class="prompt-txt">${lab(w, tl)}</span></div>
        ${choiceGrid(opts, (o) => `<span>${esc(o.t[nl])}</span>`)}`);
      bindSpeak(); speak(w.t[tl], tl);
      const get = wireChoices();
      wireCheck(ex, (giveUp) => {
        const i = get(); if (i === null && !giveUp) return null;
        return { ok: !giveUp && opts[i] === w, answer: `${w.emoji} ${w.t[nl]}` };
      });
    },
    // native word + picture shown, pick the target word
    toTarget(ex, { s, tl, nl, tname }) {
      const w = ex.item; const opts = shuffle([w, ...others(w, 3)]);
      lessonFrame(`<h2 class="q">${esc(s.sayIn(tname))}</h2>
        <div class="prompt"><span class="pic big">${w.emoji}</span><span class="prompt-txt">${esc(w.t[nl])}</span></div>
        ${choiceGrid(opts, (o) => `<span>${lab(o, tl)}</span>`)}`);
      const get = wireChoices((i) => speak(opts[i].t[tl], tl));
      wireCheck(ex, (giveUp) => {
        const i = get(); if (i === null && !giveUp) return null;
        return { ok: !giveUp && opts[i] === w, answer: full(w, tl), sayAfter: w.t[tl] };
      });
    },
    // hear a word, pick what you heard
    listen(ex, { s, tl, nl }) {
      const w = ex.item; const opts = shuffle([w, ...others(w, 3)]);
      lessonFrame(`<h2 class="q">${esc(s.listen)}</h2>
        <div class="prompt center">${spkBtn(w.t[tl], tl, true)}${slowBtn(w.t[tl], tl)}</div>
        ${choiceGrid(opts, (o) => `<span>${lab(o, tl)}</span>`)}`);
      bindSpeak(); setTimeout(() => speak(w.t[tl], tl), 250);
      const get = wireChoices();
      wireCheck(ex, (giveUp) => {
        const i = get(); if (i === null && !giveUp) return null;
        return { ok: !giveUp && opts[i] === w, answer: `${full(w, tl)} = ${w.t[nl]}` };
      });
    },
    // type the target word
    type(ex, { s, tl, nl, tname }) {
      const w = ex.item;
      lessonFrame(`<h2 class="q">${esc(s.typeIt(tname))}</h2>
        <div class="prompt"><span class="pic big">${w.emoji}</span><span class="prompt-txt">${esc(w.t[nl])}</span></div>
        <input class="type-in" id="ti" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="${esc(w.r[tl] ? s.typeLatin : s.typeHere)}" lang="${tl}">
        ${ACCENTS[tl].length ? `<div class="accents">${ACCENTS[tl].map((a) => `<button class="acc" data-a="${esc(a)}">${esc(a)}</button>`).join('')}</div>` : ''}`);
      const inp = $('#ti');
      setTimeout(() => inp.focus(), 50);
      inp.oninput = () => enable(inp.value.trim().length > 0);
      inp.onkeydown = (e) => { if (e.key === 'Enter' && !$('#check').disabled) $('#check').click(); };
      $$('.acc').forEach((b) => b.onclick = () => {
        const a = b.dataset.a, st = inp.selectionStart ?? inp.value.length, en = inp.selectionEnd ?? inp.value.length;
        inp.value = inp.value.slice(0, st) + a + inp.value.slice(en); inp.focus(); inp.setSelectionRange(st + a.length, st + a.length); enable(true);
      });
      wireCheck(ex, (giveUp) => {
        const want = w.t[tl], got = inp.value, shown = full(w, tl);
        if (giveUp) return { ok: false, answer: shown, sayAfter: want };
        if (!got.trim()) return null;
        if (w.r[tl]) { // Greek / Japanese: the script or the latin letters both count
          const g = noAccents(norm(got)).replace(/\s+/g, ''), okAny = [want, w.r[tl], stripArticle(want), stripArticle(w.r[tl])]
            .some((v) => noAccents(norm(v)).replace(/\s+/g, '') === g);
          return okAny ? { ok: true, note: shown, sayAfter: want } : { ok: false, answer: shown, sayAfter: want };
        }
        const a = norm(got), b = norm(want);
        if (a === b) return { ok: true, sayAfter: want };
        if (noAccents(a) === noAccents(b)) return { ok: true, note: `${s.accentNote} ${want}`, sayAfter: want };
        const a2 = stripArticle(got), b2 = stripArticle(want);
        if (a2 === b2) return { ok: true, note: a === a2 && a !== b ? `${s.fullNote} ${want}` : null, sayAfter: want };
        if (noAccents(a2) === noAccents(b2)) return { ok: true, note: `${s.accentNote} ${want}`, sayAfter: want };
        return { ok: false, answer: shown, sayAfter: want };
      });
    },
    // tap pairs
    match(ex, { s, tl, nl }) {
      const items = ex.items;
      const left = shuffle(items), right = shuffle(items);
      lessonFrame(`<h2 class="q">${esc(s.match)}</h2>
        <div class="match"><div class="col">${left.map((w) => `<button class="mt" data-id="${w.id}" data-side="n">${esc(w.t[nl])}</button>`).join('')}</div>
        <div class="col">${right.map((w) => `<button class="mt" data-id="${w.id}" data-side="t">${lab(w, tl)}</button>`).join('')}</div></div>`, { noCheck: true });
      let sel = null, left2 = items.length, errors = 0;
      $$('.mt').forEach((b) => b.onclick = () => {
        if (b.classList.contains('done')) return;
        if (b.dataset.side === 't') speak(BY_ID[b.dataset.id].t[tl], tl);
        if (!sel || sel.dataset.side === b.dataset.side) { $$('.mt').forEach((x) => x.classList.remove('on')); b.classList.add('on'); sel = b; sfx.tap(); return; }
        const okPair = sel.dataset.id === b.dataset.id;
        if (okPair) {
          [sel, b].forEach((x) => { x.classList.remove('on'); x.classList.add('done'); });
          mark(course(profile()), b.dataset.id, true); left2--; sfx.good();
          if (!left2) {
            L.solved++; if (!errors) L.firstTry++;
            $('.lbar .bar i').style.width = `${Math.round((L.solved / L.total) * 100)}%`;
            $('#cb').classList.add('good');
            $('#fb').innerHTML = `<b>✨ ${esc(pick(s.good))}</b>`;
            $('.cb-btns').innerHTML = `<button class="primary" id="check">${esc(s.next)}</button>`;
            $('#check').onclick = () => { L.i++; renderExercise(); }; $('#check').focus();
          }
        } else {
          errors++; L.wrongs++; sfx.bad();
          mark(course(profile()), sel.dataset.id, false);
          [sel, b].forEach((x) => { x.classList.remove('on'); x.classList.add('nope'); setTimeout(() => x.classList.remove('nope'), 500); });
        }
        sel = null;
      });
    },
    buildNative(ex, ctx) { builder(ex, ctx, 'native'); },
    buildTarget(ex, ctx) { builder(ex, ctx, 'target'); },
    buildListen(ex, ctx) { builder(ex, ctx, 'listen'); },
  };

  // Sentence builder with a word bank. mode: native (target shown, build native),
  // target (native shown, build target), listen (hear target, build target).
  function builder(ex, { s, tl, nl }, mode) {
    const x = ex.item;
    const outLang = mode === 'native' ? nl : tl;
    const pairs = (o) => { const a = tokens(o.tk[outLang]), b = o.r[outLang] ? tokens(o.r[outLang]) : [];
      return a.map((t, i) => ({ t, r: b.length === a.length ? b[i] : '' })); };
    const want = pairs(x);
    const wantSet = new Set(want.map((p) => norm(p.t)));
    const pool = [];
    shuffle(SENTS.filter((o) => o !== x)).forEach((o) => pairs(o).forEach((p) => {
      if (!wantSet.has(norm(p.t)) && !pool.some((q) => norm(q.t) === norm(p.t))) pool.push(p);
    }));
    const tiles = shuffle(want.concat(pool.slice(0, Math.min(4, 2 + Math.floor(want.length / 3))))).map((p, i) => ({ t: p.t, r: p.r, i }));
    const tileHtml = (o) => escH(o.t) + (o.r ? `<small class="rom">${escH(o.r)}</small>` : '');
    const prompt = mode === 'native'
      ? `<div class="prompt">${spkBtn(x.t[tl], tl)}<span class="prompt-txt">${lab(x, tl)}</span></div>`
      : mode === 'target'
        ? `<div class="prompt"><span class="prompt-txt">${esc(x.t[nl])}</span></div>`
        : `<div class="prompt center">${spkBtn(x.t[tl], tl, true)}${slowBtn(x.t[tl], tl)}</div>`;
    lessonFrame(`<h2 class="q">${esc(mode === 'listen' ? s.buildListen : s.build)}</h2>${prompt}
      <div class="answer-line" id="al"></div>
      <div class="bank" id="bank">${tiles.map((o) => `<button class="tile" data-i="${o.i}">${tileHtml(o)}</button>`).join('')}</div>`);
    bindSpeak();
    if (mode !== 'target') setTimeout(() => speak(x.t[tl], tl), 250);
    const chosen = [];
    const draw = () => {
      $('#al').innerHTML = chosen.map((i) => `<button class="tile in" data-i="${i}">${tileHtml(tiles.find((o) => o.i === i))}</button>`).join('');
      $$('#bank .tile').forEach((b) => b.classList.toggle('used', chosen.includes(Number(b.dataset.i))));
      $$('#al .tile').forEach((b) => b.onclick = () => { chosen.splice(chosen.indexOf(Number(b.dataset.i)), 1); sfx.tap(); draw(); });
      enable(chosen.length > 0);
    };
    $$('#bank .tile').forEach((b) => b.onclick = () => {
      const i = Number(b.dataset.i); if (chosen.includes(i)) return;
      chosen.push(i); sfx.tap();
      if (outLang === tl) speak(tiles.find((o) => o.i === i).t, tl);
      draw();
    });
    wireCheck(ex, (giveUp) => {
      const shown = full(x, outLang);
      if (giveUp) return { ok: false, answer: shown, sayAfter: x.t[tl] };
      if (!chosen.length) return null;
      const got = chosen.map((i) => tiles.find((o) => o.i === i).t).join(' ');
      const ok = norm(got) === norm(want.map((p) => p.t).join(' '));
      return { ok, answer: shown, sayAfter: x.t[tl] };
    });
  }

  function finish() {
    const p = profile(), c = course(p), s = ui();
    const secs = Math.round((Date.now() - L.start) / 1000);
    const pct = Math.round((L.firstTry / Math.max(1, L.total)) * 100);
    const perfect = L.wrongs === 0;
    const xp = 10 + L.firstTry + (perfect ? 5 : 0);
    p.xp += xp; p.days[today()] = (p.days[today()] || 0) + xp;
    const flower = pick(FLOWERS);
    c.garden.push(flower);
    if (L.kind === 'unit') c.units[L.unit.id] = (c.units[L.unit.id] || 0) + 1;
    const unit = L.unit, kind = L.kind;
    save(); sfx.done();
    L = null;
    show(`<div class="sheet-page center done">
      <div class="confetti">${Array.from({ length: 14 }, (_, i) => `<i style="--d:${i}">${pick(FLOWERS)}</i>`).join('')}</div>
      <div class="big-flower">${flower}</div>
      <h1>${esc(kind === 'unit' ? s.done : s.practiceDone)}</h1>
      <p>${esc(s.newFlower)}</p>
      ${perfect ? `<p class="ok-msg">${esc(s.perfect)}</p>` : ''}
      <div class="stats">
        <div><b>+${xp}</b><small>${esc(s.xpEarned)}</small></div>
        <div><b>${pct}%</b><small>${esc(s.correctPct)}</small></div>
        <div><b>${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}</b><small>${esc(s.time)}</small></div>
      </div>
      <div class="row-btns col">
        <button class="primary wide" id="again">${esc(s.again)}</button>
        <button class="ghost wide" id="home">${esc(s.home)}</button>
      </div></div>`, 'screen-done');
    $('#again').onclick = () => (kind === 'unit' ? startUnit(unit) : startPractice());
    $('#home').onclick = renderHome;
  }

  // ---------- go ----------
  if (profile()) renderHome(); else renderProfiles();
  // Voices often arrive a moment after load; nothing to redraw, lessons check when they start.
  window.TT_DEBUG = { db: () => db, lesson: () => L, WORDS, SENTS };
})();
