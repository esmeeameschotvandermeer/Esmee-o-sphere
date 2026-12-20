/* Piano: learning to play the piano inside Unolinguo, on the phone's own keyboard on the screen.
   Technique first: the kid meets the keyboard (black-key groups, high and low, the names of the
   white keys), learns the finger numbers and the hand positions, listens and plays back, taps the
   beat and simple rhythms, and only then plays the first songs (old Dutch children's songs and
   other melodies free of copyright). Everything works offline: the piano sound is made by the phone.
   The lessons sit on one trail in four parts; each lesson opens when the one before has a star.
   Stars per lesson and per song are kept in the kid's profile (profile.piano); a finished lesson
   counts in Unolinguo like a level (XP, time, trophies).
   It runs in a shadow root on top of the page like the times tables (tafels.js), using the same
   window.TT_HOST that taaltuin.js hands over; this file gives back window.Piano. */
(() => {
'use strict';

const H = () => window.TT_HOST;

/* ---------- Strings (English and Dutch, by the kid's own language) ---------- */
const STR = {
  en: {
    title: 'Piano', back: 'Back', start: 'Start!', go: "Let's go!", free: 'Free play', freeSub: 'Play whatever you like',
    now: 'Now', locked: 'Do the lesson before this one first',
    stopQ: 'Stop this lesson?', stop: 'Yes, stop', keepGoing: 'No, keep going',
    wellDone: 'Well done!', again: 'Play again', next: 'Next lesson', toMap: 'All lessons', newTrophy: 'New trophy!',
    xp: 'XP', mistakes: 'mistakes', onBeat: 'on the beat', time: 'time',
    letters: 'Letters', listen: 'Listen', listenAgain: 'Listen again', yourTurn: 'Your turn!', watch: 'Listen and watch…',
    higher: 'Higher', lower: 'Lower', same: 'The same', different: 'Different',
    tapGroup2: 'Tap a black key in a group of 2', tapGroup3: 'Tap a black key in a group of 3',
    thatsWhite: "That's a white key. Look for the black ones!", otherGroup: 'That group has {n} black keys. Count again!',
    hlQ: 'Is the second note higher or lower?', hlHint: 'Higher notes are to the right, lower notes to the left.',
    tapNote: 'Tap a {n}', whichName: 'Which note is this?', whichFinger: 'Which finger number is this?',
    rightHand: 'Right hand', leftHand: 'Left hand', playFinger: 'Play with finger {f}',
    playThese: 'Play these notes in order', fingerHint: 'Thumb is 1, pinkie is 5. On both hands!',
    echoHint: 'Listen, then play the same notes.', sameQ: 'Were the two tunes the same?',
    beatTap: 'Tap the drum on every click', rhythmTap: 'Tap the rhythm on the drum', countIn: 'Get ready…',
    beat: 'beat', tapHere: 'TAP',
    songHint: 'Play the notes from left to right. Stuck? The key lights up.', songListen: 'Listen to the song',
    catGo: ['You can do this!', "I'll help if it's tricky.", 'Ready? Here we go!', "I'm right here with you!"],
    catGood: ['Yes!', 'Great!', 'Nice one!', 'Super!', 'Well played!'],
    done3: ['Three stars! Wow!', "Perfect! I'm so proud!", "You're a star!"], done2: ['Nicely done!', 'Good going!'], done1: ['Done! More stars next time?', 'Good practice!'],
    micTitle: 'Play on your own keyboard', micOn: 'On: I listen with the microphone', micOff: 'Off: you play on the screen',
    micFail: "I can't use the microphone. Allow it in the phone settings, or play on the screen.", micTip: 'Put the phone close to your keyboard. Play the notes on your keyboard, I listen along!',
    micOffScreen: "That key isn't on the screen. Look at the letters!",
    mapCat: ['Shall we play the piano, {n}?', 'Piano time! I love music!', "Let's make music, {n}!"],
  },
  nl: {
    title: 'Piano', back: 'Terug', start: 'Start!', go: 'Daar gaan we!', free: 'Vrij spelen', freeSub: 'Speel wat je wilt',
    now: 'Nu', locked: 'Doe eerst de les hiervoor',
    stopQ: 'Stoppen met deze les?', stop: 'Ja, stoppen', keepGoing: 'Nee, doorgaan',
    wellDone: 'Goed gedaan!', again: 'Nog een keer', next: 'Volgende les', toMap: 'Alle lessen', newTrophy: 'Nieuwe trofee!',
    xp: 'XP', mistakes: 'foutjes', onBeat: 'op de tel', time: 'tijd',
    letters: 'Letters', listen: 'Luister', listenAgain: 'Nog eens luisteren', yourTurn: 'Jouw beurt!', watch: 'Luister en kijk…',
    higher: 'Hoger', lower: 'Lager', same: 'Hetzelfde', different: 'Anders',
    tapGroup2: 'Tik op een zwarte toets in een groepje van 2', tapGroup3: 'Tik op een zwarte toets in een groepje van 3',
    thatsWhite: 'Dat is een witte toets. Zoek de zwarte!', otherGroup: 'Dat groepje heeft {n} zwarte toetsen. Tel nog eens!',
    hlQ: 'Is de tweede toon hoger of lager?', hlHint: 'Hoge tonen zitten rechts, lage tonen links.',
    tapNote: 'Tik op een {n}', whichName: 'Welke noot is dit?', whichFinger: 'Welk vingernummer is dit?',
    rightHand: 'Rechterhand', leftHand: 'Linkerhand', playFinger: 'Speel met vinger {f}',
    playThese: 'Speel deze noten op volgorde', fingerHint: 'Duim is 1, pink is 5. Op allebei je handen!',
    echoHint: 'Luister en speel dan dezelfde noten.', sameQ: 'Waren de twee melodietjes hetzelfde?',
    beatTap: 'Tik op de trommel bij elke tik', rhythmTap: 'Tik het ritme op de trommel', countIn: 'Klaar…',
    beat: 'tel', tapHere: 'TIK',
    songHint: 'Speel de noten van links naar rechts. Weet je het niet? Dan licht de toets op.', songListen: 'Luister naar het liedje',
    catGo: ['Jij kunt dit!', 'Als het lastig is, help ik je.', 'Klaar? Daar gaan we!', 'Ik ben bij je!'],
    catGood: ['Ja!', 'Goed zo!', 'Mooi!', 'Super!', 'Goed gespeeld!'],
    done3: ['Drie sterren! Wauw!', 'Perfect! Ik ben zo trots!', 'Jij bent een ster!'], done2: ['Mooi gedaan!', 'Goed bezig!'], done1: ['Gehaald! Volgende keer meer sterren?', 'Goed geoefend!'],
    micTitle: 'Speel op je eigen keyboard', micOn: 'Aan: ik luister mee met de microfoon', micOff: 'Uit: je speelt op het scherm',
    micFail: 'Ik kan de microfoon niet gebruiken. Zet hem aan bij de instellingen van de telefoon, of speel op het scherm.', micTip: 'Zet de telefoon dicht bij je keyboard. Speel de noten op je keyboard, ik luister mee!',
    micOffScreen: 'Die toets staat niet op het scherm. Kijk naar de letters!',
    mapCat: ['Zullen we piano spelen, {n}?', 'Pianotijd! Ik hou van muziek!', 'Kom, we maken muziek, {n}!'],
  },
};
const lang = () => (H().lang() === 'en' ? 'en' : 'nl');
const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (_, x) => v[x] ?? '');
const t = (k, v = {}) => fill(STR[lang()][k] ?? STR.en[k] ?? k, v);
const tr = o => (o ? o[lang()] || o.en : '');
const say = (k, v = {}) => { const list = STR[lang()][k]; return fill(list[Math.floor(Math.random() * list.length)], v); };

/* ---------- Notes ----------
   Notes are MIDI numbers (60 is the middle C). The letters are the same in Dutch and English
   (C D E F G A B). Every letter has its own colour so young kids can match notes and keys. */
const LETTERS = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
const WHITE_PC = [0, 2, 4, 5, 7, 9, 11];
const COLOR = { 0: '#ef4f4f', 2: '#ff8a1a', 4: '#f2c200', 5: '#22b35e', 7: '#2f80ed', 9: '#8b5cf6', 11: '#e0569b' };
const pc = m => ((m % 12) + 12) % 12;
const isBlack = m => !WHITE_PC.includes(pc(m));
const letter = m => LETTERS[pc(m)];
const blackGroup = m => ([1, 3].includes(pc(m)) ? 2 : 3);
const N = s => { // 'C4' → 60, 'G3' → 55, 'B4' → 71
  const m = /^([A-G])(\d)$/.exec(s); return 12 * (+m[2] + 1) + { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]];
};
const whitesFrom = (start, n) => { const out = []; for (let m = start; out.length < n; m++) if (!isBlack(m)) out.push(m); return out; };
const stepWhite = (m, k) => { let x = m; const d = k < 0 ? -1 : 1; k = Math.abs(k); while (k > 0) { x += d; if (!isBlack(x)) k--; } return x; }; // k white keys up (or down when k < 0)
const NOTE_HINT = {
  0: { nl: 'C ligt net links van de 2 zwarte toetsen.', en: 'C is just left of the 2 black keys.' },
  2: { nl: 'D zit tussen de 2 zwarte toetsen in.', en: 'D sits between the 2 black keys.' },
  4: { nl: 'E ligt net rechts van de 2 zwarte toetsen.', en: 'E is just right of the 2 black keys.' },
  5: { nl: 'F ligt net links van de 3 zwarte toetsen.', en: 'F is just left of the 3 black keys.' },
  7: { nl: 'G ligt tussen de 1e en 2e zwarte toets van het groepje van 3.', en: 'G is between the 1st and 2nd black key of the group of 3.' },
  9: { nl: 'A ligt tussen de 2e en 3e zwarte toets van het groepje van 3.', en: 'A is between the 2nd and 3rd black key of the group of 3.' },
  11: { nl: 'B ligt net rechts van de 3 zwarte toetsen.', en: 'B is just right of the 3 black keys.' },
};

/* ---------- Songs ----------
   Only melodies that are free of copyright: traditional songs and old classical music.
   Each note is [note, beats]; '|' marks the end of a line (for the note strip and the listen button). */
const parseSong = s => s.trim().split(/\s+/).map(x => {
  if (x === '|') return { br: true };
  const [n, d] = x.split(':'); return { m: N(n), d: d ? +d : 1 };
});
const SONGS = {
  ode: { e: '🎉', t: { nl: 'Ode aan de vreugde', en: 'Ode to Joy' }, by: { nl: 'Beethoven, met vijf vingers', en: 'Beethoven, with five fingers' },
    pos: N('C4'), notes: parseSong(`E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4:1.5 D4:0.5 D4:2 |
      E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4:1.5 C4:0.5 C4:2`) },
  jacob: { e: '🔔', t: { nl: 'Vader Jacob', en: 'Brother John' }, by: { nl: 'Traditioneel', en: 'Traditional' },
    notes: parseSong(`C4 D4 E4 C4 C4 D4 E4 C4 | E4 F4 G4:2 E4 F4 G4:2 |
      G4:0.5 A4:0.5 G4:0.5 F4:0.5 E4 C4 G4:0.5 A4:0.5 G4:0.5 F4:0.5 E4 C4 | C4 G3 C4:2 C4 G3 C4:2`) },
  kortjakje: { e: '⭐', t: { nl: 'Altijd is Kortjakje ziek', en: 'Twinkle, Twinkle, Little Star' }, by: { nl: 'Traditioneel', en: 'Traditional' },
    notes: parseSong(`C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2 | G4 G4 F4 F4 E4 E4 D4:2 G4 G4 F4 F4 E4 E4 D4:2 |
      C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2`) },
  maan: { e: '🌙', t: { nl: 'In de maneschijn', en: 'In the moonlight' }, by: { nl: 'Traditioneel', en: 'Traditional' },
    notes: parseSong(`C4 C4 C4 D4 E4:2 D4:2 C4 E4 D4 D4 C4:4 | C4 C4 C4 D4 E4:2 D4:2 C4 E4 D4 D4 C4:4 |
      D4 D4 D4 D4 A3:2 A3:2 D4 C4 B3 A3 G3:4 | C4 C4 C4 D4 E4:2 D4:2 C4 E4 D4 D4 C4:4`) },
};
// Fingers for the songs that stay in one hand position (C position: thumb on C).
function songFingers(song) { return song.pos ? song.notes.map(n => (n.br ? 0 : n.m - song.pos >= 0 && WHITE_PC.includes(pc(n.m)) ? WHITE_PC.indexOf(pc(n.m)) + 1 : 0)) : null; }

/* ---------- The lessons ----------
   kind: which exercise (see KINDS below); n: how many questions; the rest are the exercise's settings. */
const UNITS = [
  { id: 'keys', e: '🎹', t: { nl: 'Het toetsenbord', en: 'The keyboard' }, sub: { nl: 'Zwarte groepjes, hoog en laag, de namen van de toetsen', en: 'Black-key groups, high and low, the names of the keys' },
    lessons: [
      { id: 'groups', e: '⚫', kind: 'group', n: 8, t: { nl: 'Groepjes zwarte toetsen', en: 'Groups of black keys' },
        intro: { nl: 'De zwarte toetsen zitten in groepjes: steeds 2, dan 3, dan weer 2. Zo vind je de weg op elke piano!', en: 'The black keys come in groups: 2, then 3, then 2 again. That is how you find your way on any piano!' } },
      { id: 'highlow', e: '↕️', kind: 'highlow', n: 8, t: { nl: 'Hoog en laag', en: 'High and low' },
        intro: { nl: 'Naar rechts worden de tonen hoger, naar links lager. Luister goed naar twee tonen.', en: 'Going right the notes get higher, going left they get lower. Listen carefully to two notes.' } },
      { id: 'findC', e: '🔴', kind: 'find', pcs: [0], n: 6, t: { nl: 'Vind de C', en: 'Find C' },
        intro: { nl: 'De C ligt net links van de 2 zwarte toetsen. Er zijn veel C\'s: elke keer bij een groepje van 2.', en: 'C is just left of the 2 black keys. There are lots of C\'s: one by every group of 2.' } },
      { id: 'cde', e: '🟠', kind: 'find', pcs: [0, 2, 4], n: 9, t: { nl: 'C, D en E', en: 'C, D and E' },
        intro: { nl: 'Rond de 2 zwarte toetsen wonen C, D en E. D zit er precies tussenin.', en: 'C, D and E live around the 2 black keys. D sits right in the middle.' } },
      { id: 'fgab', e: '🟢', kind: 'find', pcs: [5, 7, 9, 11], n: 10, t: { nl: 'F, G, A en B', en: 'F, G, A and B' },
        intro: { nl: 'Rond de 3 zwarte toetsen wonen F, G, A en B. F staat links, B rechts.', en: 'F, G, A and B live around the 3 black keys. F is on the left, B on the right.' } },
      { id: 'names', e: '🔤', kind: 'name', n: 10, t: { nl: 'Alle witte toetsen', en: 'All the white keys' },
        intro: { nl: 'Een toets licht op. Weet jij hoe hij heet? Kijk naar de zwarte toetsen ernaast.', en: 'A key lights up. Do you know its name? Look at the black keys next to it.' } },
    ] },
  { id: 'hands', e: '✋', t: { nl: 'Je handen', en: 'Your hands' }, sub: { nl: 'Vingernummers en je handen op de goede plek', en: 'Finger numbers and putting your hands in place' },
    lessons: [
      { id: 'fingers', e: '🖐️', kind: 'fingerId', n: 10, t: { nl: 'Vingernummers', en: 'Finger numbers' },
        intro: { nl: 'Bij piano hebben je vingers nummers. Duim is 1, wijsvinger 2, middelvinger 3, ringvinger 4 en pink 5. Op allebei je handen!', en: 'On the piano your fingers have numbers. Thumb is 1, pointer 2, middle 3, ring 4 and pinkie 5. On both hands!' } },
      { id: 'rh', e: '🫱', kind: 'finger', hand: 'r', base: 'C4', n: 10, t: { nl: 'Rechterhand op de C', en: 'Right hand on C' },
        intro: { nl: 'Zet je rechterduim (1) op de C. Dan liggen je vingers op C D E F G. Houd je hand rond, alsof je een appel vasthoudt.', en: 'Put your right thumb (1) on C. Then your fingers rest on C D E F G. Keep your hand round, as if you hold an apple.' } },
      { id: 'rhsteps', e: '🪜', kind: 'seq', hand: 'r', base: 'C4', t: { nl: 'Stapjes rechts', en: 'Steps on the right' },
        seqs: ['1 2 3', '3 2 1', '1 2 3 4 5', '5 4 3 2 1', '1 3 5', '1 2 3 2 1', '5 3 1', '1 2 3 4 5 4 3 2 1'],
        intro: { nl: 'Speel de noten één voor één, elke vinger zijn eigen toets. Rustig aan, het gaat niet om snel.', en: 'Play the notes one by one, each finger on its own key. Take your time, it is not about speed.' } },
      { id: 'lh', e: '🫲', kind: 'finger', hand: 'l', base: 'C3', n: 10, t: { nl: 'Linkerhand op de C', en: 'Left hand on C' },
        intro: { nl: 'Nu je linkerhand: je pink (5) op de lage C en je duim (1) op de G. Ook hier is de duim 1!', en: 'Now your left hand: pinkie (5) on the low C and thumb (1) on G. The thumb is 1 here too!' } },
      { id: 'lhsteps', e: '🪜', kind: 'seq', hand: 'l', base: 'C3', t: { nl: 'Stapjes links', en: 'Steps on the left' },
        seqs: ['5 4 3', '3 4 5', '5 4 3 2 1', '1 2 3 4 5', '5 3 1', '5 4 3 4 5', '1 3 5', '5 4 3 2 1 2 3 4 5'],
        intro: { nl: 'Links speel je van je pink (5) naar je duim (1): dan ga je omhoog.', en: 'On the left you go from your pinkie (5) to your thumb (1): that goes up.' } },
      { id: 'both', e: '🙌', kind: 'seq', hand: 'b', t: { nl: 'Om en om', en: 'Taking turns' },
        seqs: ['L5 R1', 'R1 L5 R1 L5', 'L1 R1', 'L5 L1 R1 R5', 'R5 R1 L1 L5', 'L5 R1 L4 R2 L3 R3'],
        intro: { nl: 'Allebei je handen liggen op de C. Speel om en om: eerst links, dan rechts.', en: 'Both hands rest on C. Take turns: first left, then right.' } },
    ] },
  { id: 'ears', e: '👂', t: { nl: 'Luisteren en ritme', en: 'Listening and rhythm' }, sub: { nl: 'Naspelen, de tel voelen en lange en korte noten', en: 'Playing back, feeling the beat, long and short notes' },
    lessons: [
      { id: 'echo', e: '🦜', kind: 'echo', n: 6, t: { nl: 'Na-apen', en: 'Copy cat' },
        intro: { nl: 'De kat speelt een paar noten. Luister en kijk, en speel ze dan na.', en: 'The cat plays a few notes. Listen and watch, then play them back.' } },
      { id: 'samediff', e: '⚖️', kind: 'same', n: 6, t: { nl: 'Hetzelfde of anders?', en: 'Same or different?' },
        intro: { nl: 'Je hoort twee melodietjes. Klinken ze precies hetzelfde, of is er een toon anders?', en: 'You hear two little tunes. Do they sound exactly the same, or is one note different?' } },
      { id: 'beat', e: '🥁', kind: 'beat', n: 3, bpm: 76, t: { nl: 'De tel', en: 'The beat' },
        intro: { nl: 'Muziek heeft een tel, net als je hartslag. Tik op de trommel precies op elke tik.', en: 'Music has a beat, just like your heartbeat. Tap the drum right on every click.' } },
      { id: 'longshort', e: '🎵', kind: 'rhythm', bpm: 72, t: { nl: 'Lang en kort', en: 'Long and short' },
        pats: [[1, 1, 1, 1], [2, 2], [1, 1, 2], [2, 1, 1], [1, 2, 1], [1, 1, 1, 1, 2, 2]],
        intro: { nl: 'Een kwartnoot ♩ duurt 1 tel, een halve noot duurt 2 tellen. Tik bij elke noot één keer.', en: 'A quarter note ♩ lasts 1 beat, a half note lasts 2 beats. Tap once for every note.' } },
    ] },
  { id: 'songs', e: '🎶', t: { nl: 'Eerste liedjes', en: 'First songs' }, sub: { nl: 'Bekende liedjes met alles wat je geleerd hebt', en: 'Well-known songs with all you have learned' },
    lessons: Object.entries(SONGS).map(([id, s]) => ({ id: 'song-' + id, e: s.e, kind: 'song', song: id, t: s.t,
      intro: { nl: `${s.by.nl}. Luister eerst, en speel dan noot voor noot. Je mag zo lang doen als je wilt.`, en: `${s.by.en}. Listen first, then play note by note. Take as long as you like.` } })) },
];
const LESSONS = UNITS.flatMap(u => u.lessons.map(l => Object.assign(l, { unit: u })));
const byId = id => LESSONS.find(l => l.id === id);

/* ---------- Data: profile.piano ---------- */
const data = () => { const p = H().profile(); return p ? H().piano(p) : null; };
const starsOf = id => (data() && data().stars[id]) || 0;
const isOpen = (l) => {
  if (H().settings().unlockAll) return true;
  const i = LESSONS.indexOf(l); return i === 0 || starsOf(LESSONS[i - 1].id) > 0;
};

/* ---------- The shadow root with the screens ---------- */
const hostEl = document.createElement('div');
hostEl.id = 'pn'; hostEl.hidden = true;
document.body.appendChild(hostEl);
const root = hostEl.attachShadow({ mode: 'open' });
root.innerHTML = `<link rel="stylesheet" href="piano.css?v=2"><div class="papp">
<section id="sMap" class="screen">
  <div class="top"><button class="icon-btn" id="pnBack" type="button">‹</button><div class="title">🎹 <span data-t="title"></span></div><div class="who" id="pnWho"></div></div>
  <div class="scroll" id="mapScroll">
    <div class="buddy" id="pnBuddy"></div>
    <button class="free-card" id="freeBtn" type="button"><span class="e">🎹</span><span><b data-t="free"></b><small data-t="freeSub"></small></span><span class="go">›</span></button>
    <button class="mic-card" id="micBtn" type="button"><span class="e">🎤</span><span><b data-t="micTitle"></b><small id="micState"></small></span><span class="sw" id="micSw"><i></i></span></button>
    <div id="units"></div>
  </div>
</section>
<section id="sIntro" class="screen" hidden>
  <div class="top"><button class="icon-btn" data-quit type="button">✕</button><div class="title" id="introUnit"></div><div style="width:46px"></div></div>
  <div class="scroll"><div class="intro-card" id="introCard"></div><div class="buddy" id="introCat"></div></div>
  <div class="foot"><button id="goBtn" class="btn green" type="button" data-t="go"></button></div>
</section>
<section id="sPlay" class="screen" hidden>
  <div class="gtop"><button class="icon-btn" data-quit type="button">✕</button><span class="lbl" id="pLabel"></span><div class="bar"><i id="pBar"></i></div><span class="cnt" id="pCount"></span><span class="mic-dot" id="micDot" hidden>🎤</span></div>
  <div class="stage">
    <div class="ask"><div class="mini-cat" id="pCat"></div><div class="bubble" id="pSay"></div></div>
    <div class="show" id="pShow"></div>
    <div class="choices" id="pChoices"></div>
  </div>
  <div class="kb-wrap" id="kbWrap"><div class="kb" id="kb"></div></div>
</section>
<section id="sDone" class="screen" hidden>
  <div class="scroll" style="padding-top:calc(16px + env(safe-area-inset-top))">
    <div class="res-cat" id="resCat"></div>
    <div class="res-title" data-t="wellDone"></div>
    <div class="res-stars" id="resStars"></div>
    <div class="res-stats" id="resStats"></div>
    <div id="resNew"></div>
  </div>
  <div class="foot"><button id="nextBtn" class="btn green" type="button" data-t="next"></button>
    <div class="btn-row"><button id="againBtn" class="btn blue" type="button" data-t="again"></button><button id="mapBtn" class="btn" type="button" data-t="toMap"></button></div></div>
</section>
</div>`;

/* ---------- Little helpers ---------- */
const $ = s => root.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const anim = (el, kf, o) => { try { return el.animate(kf, typeof o === 'number' ? { duration: o, easing: 'ease-in-out' } : o).finished.catch(() => {}); } catch { return Promise.resolve(); } };
const starRow = (n, of = 3) => `<span class="stars">${range(1, of).map(i => `<span class="s${i <= n ? ' on' : ''}">★</span>`).join('')}</span>`;
const cat = cls => H().catSVG(cls);

/* ---------- Sound: a piano made by the phone (no sound files, works offline) ---------- */
let AC = null, master = null;
function ac() {
  if (!H().settings().sound) return null;
  try {
    if (!AC) {
      AC = new (window.AudioContext || window.webkitAudioContext)();
      master = AC.createDynamicsCompressor(); master.connect(AC.destination);
    }
    if (AC.state === 'suspended') AC.resume();
  } catch { return null; }
  return AC;
}
const freq = m => 440 * Math.pow(2, (m - 69) / 12);
// A few sine partials that fade at their own speed, through a filter that closes: close enough to a piano.
function note(m, dur = 1.4, at = 0, vol = 0.3) {
  const c = ac(); if (!c) return;
  if (window.TTMic) TTMic.mute((at + Math.min(dur, 1.2)) * 1000);
  const t0 = c.currentTime + at, f = freq(m), out = c.createGain(), lp = c.createBiquadFilter();
  lp.type = 'lowpass'; lp.frequency.setValueAtTime(Math.min(12000, f * 8), t0); lp.frequency.exponentialRampToValueAtTime(Math.max(400, f * 2), t0 + dur);
  out.gain.value = vol * (m < 60 ? 1.15 : 1);
  lp.connect(out); out.connect(master);
  [[1, 1, 1], [2, 0.45, 0.7], [3, 0.2, 0.5], [4, 0.1, 0.35], [5, 0.05, 0.25]].forEach(([h, a, len]) => {
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'sine'; o.frequency.value = f * h * (1 + (h - 1) * 0.0008);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(a, t0 + 0.006);
    g.gain.exponentialRampToValueAtTime(a * 0.4, t0 + 0.12); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur * len + 0.05);
    o.connect(g); g.connect(lp); o.start(t0); o.stop(t0 + dur + 0.1);
  });
}
function tone(f, dur = 0.12, type = 'sine', vol = 0.16, at = 0) {
  const c = ac(); if (!c) return;
  if (window.TTMic) TTMic.mute((at + dur) * 1000 + 60);
  const t0 = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t0);
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + 0.02);
}
function drum(at = 0) {
  const c = ac(); if (!c) return;
  const t0 = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(160, t0); o.frequency.exponentialRampToValueAtTime(55, t0 + 0.18);
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.55, t0 + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.25);
  o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + 0.3);
}
const SFX = {
  tap: () => tone(520, 0.05, 'triangle', 0.08),
  ok: () => { tone(880, 0.1, 'sine', 0.12); tone(1320, 0.16, 'sine', 0.12, 0.08); },
  bad: () => tone(200, 0.2, 'triangle', 0.14),
  click: (hi, at) => tone(hi ? 1760 : 1180, 0.04, 'square', 0.07, at),
  fanfare: () => [60, 64, 67, 72].forEach((m, i) => note(m, 0.9, i * 0.13, 0.25)),
};
const latency = () => (AC ? (AC.outputLatency || 0) + (AC.baseLatency || 0) : 0);

/* ---------- The keyboard on the screen ----------
   kb.set({ lo, n }) draws n white keys from note lo with their black keys. Keys answer on pointerdown,
   so several fingers can play at once. Options: letters on the keys, finger numbers, glowing keys. */
const KB = {
  whites: [], opts: {}, onKey: null,
  set(o) {
    this.opts = Object.assign({ letters: false, colors: false, fingers: null, dim: null }, o);
    const whites = whitesFrom(o.lo, o.n); this.whites = whites;
    const kb = $('#kb'), w = 100 / whites.length;
    let html = '';
    whites.forEach((m, i) => {
      const f = this.opts.fingers && this.opts.fingers[m];
      html += `<button type="button" class="wk${this.opts.dim && !this.opts.dim.includes(m) ? ' dim' : ''}" data-m="${m}" style="left:${i * w}%;width:${w}%">
        ${f ? `<span class="fg">${f}</span>` : ''}${this.opts.letters ? `<span class="lt" style="${this.opts.colors ? `color:${COLOR[pc(m)]}` : ''}">${letter(m)}</span>` : ''}${pc(m) === 0 && m === 60 && this.opts.letters ? '<span class="mid">●</span>' : ''}</button>`;
      if (i < whites.length - 1 && isBlack(m + 1)) {
        const f2 = this.opts.fingers && this.opts.fingers[m + 1];
        html += `<button type="button" class="bk" data-m="${m + 1}" style="left:${(i + 1) * w - w * 0.31}%;width:${w * 0.62}%">${f2 ? `<span class="fg">${f2}</span>` : ''}</button>`;
      }
    });
    kb.innerHTML = html;
  },
  key(m) { return $(`#kb [data-m="${m}"]`); },
  has(m) { return !!this.key(m); },
  glow(ms, on = true) { (Array.isArray(ms) ? ms : [ms]).forEach(m => { const k = this.key(m); if (k) k.classList.toggle('glow', on); }); },
  unglow() { root.querySelectorAll('#kb .glow').forEach(k => k.classList.remove('glow')); },
  flash(m, cls, ms = 380) { const k = this.key(m); if (!k) return; k.classList.add(cls); setTimeout(() => k.classList.remove(cls), ms); },
  press(m, ms = 260) { this.flash(m, 'down', ms); },
};
$('#kb').addEventListener('pointerdown', e => {
  const k = e.target.closest('[data-m]'); if (!k) return;
  e.preventDefault();
  const m = +k.dataset.m;
  note(m); KB.press(m);
  if (KB.onKey) KB.onKey(m);
});
$('#kb').addEventListener('contextmenu', e => e.preventDefault());

// Plays notes one after the other while their keys light up. Returns when done (or when the lesson stopped).
async function playSeq(ms, gap = 520, durs) {
  const me = S;
  for (let i = 0; i < ms.length; i++) {
    if (S !== me || !me.alive) return;
    const d = durs ? durs[i] : 1;
    note(ms[i], Math.max(0.6, d * gap / 700)); KB.glow(ms[i]); KB.press(ms[i], gap * d * 0.8);
    await sleep(gap * d * 0.85); KB.glow(ms[i], false); await sleep(gap * d * 0.15);
  }
}

/* ---------- A hand with numbered fingers (an SVG drawing) ----------
   Seen from above, palm down: on the right hand the thumb is on the left, on the left hand on the right. */
function handSVG(hand, hi, small) {
  const X = [12, 33, 52, 71, 90], TOP = [0, 22, 12, 18, 32], col = f => (f === hi ? '#2a9d8f' : '#ffe2c4');
  const fx = i => (hand === 'l' ? 120 - X[i] - 17 : X[i]);
  let s = `<svg class="hand${small ? ' small' : ''}" viewBox="0 0 120 130" aria-hidden="true"><g stroke="#c98b5a" stroke-width="2.5">`;
  s += `<rect x="${hand === 'l' ? 14 : 26}" y="58" width="80" height="64" rx="24" fill="#ffe2c4"/>`;
  for (let f = 2; f <= 5; f++) s += `<rect x="${fx(f - 1)}" y="${TOP[f - 1]}" width="17" height="${84 - TOP[f - 1]}" rx="8.5" fill="${col(f)}"/>`;
  const tx = hand === 'l' ? 120 - 14 - 17 : 14, rot = hand === 'l' ? 38 : -38;
  s += `<rect x="${tx}" y="54" width="18" height="46" rx="9" fill="${col(1)}" transform="rotate(${rot} ${tx + 9} 100)"/>`;
  s += '</g><g font-weight="900" font-size="13" text-anchor="middle" font-family="system-ui,sans-serif">';
  for (let f = 2; f <= 5; f++) s += `<text x="${fx(f - 1) + 8.5}" y="${TOP[f - 1] + 15}" fill="${f === hi ? '#fff' : '#a0663a'}">${f}</text>`;
  const thx = hand === 'l' ? 120 - 16 : 16;
  s += `<text x="${thx}" y="68" fill="${hi === 1 ? '#fff' : '#a0663a'}">1</text>`;
  return s + '</g></svg>';
}

/* ---------- Note bubbles (the strip of notes to play) ---------- */
function strip(ms, at, opts = {}) {
  return `<div class="strip${opts.big ? ' big' : ''}">${ms.map((m, i) => {
    if (m && m.br) return '<i class="br"></i>';
    const hidden = opts.hide && i >= at, f = opts.fingers && opts.fingers[i];
    return `<span class="nb${i < at ? ' done' : ''}${i === at ? ' cur' : ''}${hidden ? ' q' : ''}" style="--c:${hidden ? '#cbbfa8' : COLOR[pc(m)] || '#555'}">${f && !hidden ? `<sup>${opts.hands ? opts.hands[i] : ''}${f}</sup>` : ''}${hidden ? '?' : letter(m)}</span>`;
  }).join('')}</div>`;
}

/* ---------- Screens, opening and closing, and the Android back button ---------- */
const SCREENS = { map: 'sMap', intro: 'sIntro', play: 'sPlay', done: 'sDone' };
let cur = 'map', opened = false;
function show(name) {
  for (const [k, id] of Object.entries(SCREENS)) root.getElementById(id).hidden = k !== name;
  cur = name;
  if (name === 'map') drawMap();
}
function applyLang() {
  root.querySelectorAll('[data-t]').forEach(e => { e.textContent = t(e.dataset.t); });
  $('#pnBack').setAttribute('aria-label', t('back'));
  root.querySelectorAll('[data-quit]').forEach(b => b.setAttribute('aria-label', t('stop')));
}
function open() {
  if (!H().profile() || opened) return;
  opened = true;
  applyLang();
  hostEl.hidden = false;
  document.getElementById('app').hidden = true;
  history.pushState({ pn: 1 }, '');
  show('map');
  $('#mapScroll').scrollTop = 0;
}
function close() {
  if (!opened) return;
  endLesson();
  if (askOv) askOv.done(false);
  opened = false;
  if (window.TTMic) { TTMic.use({}); TTMic.stop(); }
  hostEl.hidden = true;
  document.getElementById('app').hidden = false;
  H().home();
}
addEventListener('popstate', () => {
  if (!opened) return;
  if (askOv) { history.pushState({ pn: 1 }, ''); askOv.done(false); return; }
  if (cur === 'play' && S && S.lesson) { history.pushState({ pn: 1 }, ''); askQuit(); return; }
  if (cur !== 'map') { history.pushState({ pn: 1 }, ''); endLesson(); show('map'); return; }
  close();
});
$('#pnBack').addEventListener('click', () => { SFX.tap(); if (history.state && history.state.pn) history.back(); else close(); });
root.addEventListener('click', e => {
  if (!e.target.closest('[data-quit]')) return;
  SFX.tap();
  if (cur === 'play' && S && S.lesson) askQuit(); else { endLesson(); show('map'); }
});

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
let asking = false;
async function askQuit() {
  if (asking || !S) return;
  asking = true;
  const ok = await ask(t('stopQ'), t('stop'), t('keepGoing'));
  asking = false;
  if (ok) { endLesson(); show('map'); }
}

/* ---------- The trail of lessons ---------- */
function drawMap() {
  const p = H().profile(); if (!p) { close(); return; }
  $('#pnWho').textContent = p.avatar;
  $('#micBtn').hidden = !(window.TTMic && TTMic.supported());
  drawMic();
  $('#pnBuddy').innerHTML = `${cat('idle')}<div class="bubble">${esc(say('mapCat', { n: p.name }))}</div>`;
  const nowId = (LESSONS.find(l => isOpen(l) && !starsOf(l.id)) || {}).id;
  $('#units').innerHTML = UNITS.map(u => {
    const got = u.lessons.reduce((a, l) => a + starsOf(l.id), 0);
    return `<section class="unit"><div class="uh"><span class="ue">${u.e}</span><div><b>${esc(tr(u.t))}</b><small>${esc(tr(u.sub))}</small></div><span class="us">⭐ ${got}/${u.lessons.length * 3}</span></div>
      ${u.lessons.map(l => {
        const open = isOpen(l), st = starsOf(l.id), now = l.id === nowId;
        return `<button type="button" class="ls${open ? '' : ' locked'}${now ? ' now' : ''}${st ? ' done' : ''}" data-l="${l.id}">
          <span class="le">${open ? l.e : '🔒'}</span><span class="lt">${esc(tr(l.t))}</span>${now ? `<span class="tag">${esc(t('now'))}</span>` : starRow(st)}</button>`;
      }).join('')}</section>`;
  }).join('');
}
$('#units').addEventListener('click', e => {
  const b = e.target.closest('.ls'); if (!b) return;
  const l = byId(b.dataset.l);
  if (!isOpen(l)) { SFX.bad(); const bub = $('#pnBuddy .bubble'); bub.textContent = t('locked'); $('#pnBuddy').scrollIntoView({ behavior: 'smooth', block: 'nearest' }); return; }
  SFX.tap(); openIntro(l);
});
$('#freeBtn').addEventListener('click', () => { SFX.tap(); freePlay(); });

/* ---------- Lesson intro ---------- */
const KEYED = ['group', 'find', 'finger', 'seq', 'echo', 'song'];
let introLesson = null;
function openIntro(l) {
  introLesson = l;
  $('#introUnit').textContent = `${l.unit.e} ${tr(l.unit.t)}`;
  let pic = '';
  if (l.kind === 'fingerId') pic = `<div class="hands">${handSVG('l', 0)}${handSVG('r', 0)}</div>`;
  else if (l.kind === 'finger' || (l.kind === 'seq' && l.hand !== 'b')) pic = `<div class="hands">${handSVG(l.hand, 0)}</div>`;
  else if (l.kind === 'rhythm') pic = `<div class="rh-legend"><span>${noteSym(1)}<small>1 ${esc(t('beat'))}</small></span><span>${noteSym(2)}<small>2 ${esc(t('beat'))}</small></span></div>`;
  else if (l.kind === 'song') pic = strip(SONGS[l.song].notes.filter(n => !n.br).slice(0, 8).map(n => n.m), -1);
  $('#introCard').innerHTML = `<div class="big">${l.e}</div><h2>${esc(tr(l.t))}</h2>${pic}<p>${esc(tr(l.intro))}</p>${micWanted() && KEYED.includes(l.kind) ? `<p class="mic-tip">🎤 ${esc(t('micTip'))}</p>` : ''}${starRow(starsOf(l.id))}`;
  $('#introCat').innerHTML = `${cat('idle')}<div class="bubble">${esc(say('catGo'))}</div>`;
  show('intro');
}
$('#goBtn').addEventListener('click', () => { SFX.tap(); if (introLesson) startLesson(introLesson); });

/* ---------- Running a lesson ----------
   S holds the running lesson: its questions (items), where we are, and how it went. Each kind of
   exercise in KINDS shows a question (show), and answers to the keyboard (key) or the buttons (choose).
   It calls good() when a question is done and bad() for a mistake. */
let S = null;
function endLesson() {
  if (S) { S.alive = false; S.timers.forEach(clearTimeout); }
  S = null; KB.onKey = null; KB.unglow();
  micQuiet();
}
function startLesson(l) {
  endLesson();
  const K = KINDS[l.kind];
  S = { lesson: l, K, items: K.items(l), i: 0, mistakes: 0, firstTry: 0, miss: false, alive: true, timers: [], start: Date.now(), busy: false, hits: 0, beats: 0 };
  $('#pLabel').textContent = l.e;
  show('play');
  KB.onKey = m => { if (S && S.alive && !S.busy && S.K.key) S.K.key(S.items[S.i], m); };
  micListen();
  runItem();
}
function later(fn, ms) { const me = S; const id = setTimeout(() => { if (S === me && me.alive) fn(); }, ms); S.timers.push(id); }
function progress() {
  const n = S.items.length;
  $('#pBar').style.width = `${Math.round((S.i / n) * 100)}%`;
  $('#pCount').textContent = `${Math.min(S.i + 1, n)}/${n}`;
}
function say1(text, mood) {
  $('#pSay').textContent = text;
  $('#pCat').innerHTML = cat(mood || 'idle');
}
function choices(list) { // [{v, html, cls}]
  $('#pChoices').innerHTML = list.map(c => `<button type="button" class="ch ${c.cls || ''}" data-v="${esc(c.v)}">${c.html}</button>`).join('');
}
$('#pChoices').addEventListener('click', e => {
  const b = e.target.closest('.ch'); if (!b || b.disabled || !S || !S.alive) return;
  if (b.dataset.v === 'listen') { if (S.busy) return; SFX.tap(); if (S.K.replay) S.K.replay(S.items[S.i]); return; }
  if (S.busy) return;
  if (S.K.choose) S.K.choose(S.items[S.i], b.dataset.v, b);
});
function runItem() {
  if (!S || !S.alive) return;
  progress();
  S.miss = false; S.busy = false;
  $('#pShow').innerHTML = ''; $('#pChoices').innerHTML = '';
  $('#kbWrap').hidden = false;
  KB.unglow();
  S.K.show(S.items[S.i]);
}
function good(el) {
  if (!S.miss) S.firstTry++;
  S.busy = true;
  if (el) el.classList.add('right');
  say1(say('catGood'), 'jump');
  later(() => SFX.ok(), 120);
  later(() => { S.i++; if (S.i >= S.items.length) finish(); else runItem(); }, 900);
}
function bad(hint, el) {
  S.mistakes++; S.miss = true;
  SFX.bad();
  if (el) { el.classList.add('wrong'); el.disabled = true; }
  if (hint) say1(hint, 'sad');
}

/* ---------- Finishing a lesson ---------- */
function finish() {
  const me = S, l = me.lesson; me.alive = false; me.timers.forEach(clearTimeout); KB.onKey = null; micQuiet();
  const timed = l.kind === 'beat' || l.kind === 'rhythm';
  const frac = timed ? me.hits / Math.max(1, me.beats) : 0;
  const stars = timed ? (frac >= 0.85 ? 3 : frac >= 0.6 ? 2 : 1)
    : me.mistakes === 0 ? 3 : me.mistakes <= (l.kind === 'song' ? 4 : 2) ? 2 : 1;
  const P = data(), old = P.stars[l.id] || 0;
  if (stars > old) P.stars[l.id] = stars;
  P.done = (P.done || 0) + 1; P.last = l.id;
  const secs = Math.round((Date.now() - me.start) / 1000);
  const got = H().reward({ mixed: l.kind === 'song', firstTry: timed ? Math.round(frac * 10) : me.firstTry, wrongs: timed ? (frac >= 0.85 ? 0 : 1) : me.mistakes, secs });
  H().save();
  $('#resCat').innerHTML = `<div class="bubble">${esc(say(stars === 3 ? 'done3' : stars === 2 ? 'done2' : 'done1'))}</div>${cat('jump')}`;
  $('#resStars').innerHTML = `<div class="le">${l.e} ${esc(tr(l.t))}</div>${starRow(stars)}`;
  $('#resStats').innerHTML = `<div><b>+${got.xp}</b><small>${esc(t('xp'))}</small></div>`
    + (timed ? `<div><b>${Math.round(frac * 100)}%</b><small>${esc(t('onBeat'))}</small></div>` : `<div><b>${me.mistakes}</b><small>${esc(t('mistakes'))}</small></div>`)
    + `<div><b>${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}</b><small>${esc(t('time'))}</small></div>`;
  $('#resNew').innerHTML = got.fresh.map(x => `<div class="new-tr"><span class="e">${x.e}</span><div><small>${esc(t('newTrophy'))}</small><b>${esc(x.n)}</b><small>${esc(x.d)}</small></div></div>`).join('');
  const i = LESSONS.indexOf(l), nx = LESSONS[i + 1];
  $('#nextBtn').hidden = !nx;
  $('#nextBtn').onclick = () => { SFX.tap(); openIntro(nx); };
  $('#againBtn').onclick = () => { SFX.tap(); startLesson(l); };
  $('#mapBtn').onclick = () => { SFX.tap(); show('map'); };
  S = null;
  show('done');
  SFX.fanfare();
}

/* ---------- Playing on a real keyboard (mic.js) ----------
   When it's on, a note heard by the microphone works like a tap on the screen. Kids play in any
   octave, so a heard note goes to the key on the screen with the same name: the one the lesson
   waits for if the name matches, otherwise the nearest one. */
const micWanted = () => !!(data() && data().mic && window.TTMic);
function drawMic() {
  const onn = micWanted();
  $('#micState').textContent = t(onn ? 'micOn' : 'micOff');
  $('#micBtn').classList.toggle('on', onn);
}
$('#micBtn').addEventListener('click', async () => {
  SFX.tap();
  const P = data(); if (!P || !window.TTMic) return;
  if (P.mic) { P.mic = false; TTMic.stop(); H().save(); drawMic(); return; }
  const ok = await TTMic.start();
  if (!ok) { $('#pnBuddy .bubble').textContent = t('micFail'); return; }
  P.mic = true; H().save(); drawMic();
  $('#pnBuddy .bubble').textContent = t('micTip');
});
async function micListen() {
  $('#micDot').hidden = true;
  if (!micWanted()) { if (window.TTMic) TTMic.use({}); return; }
  const ok = await TTMic.start();
  if (!ok) { data().mic = false; H().save(); return; }
  $('#micDot').hidden = false;
  TTMic.use({
    frame: f => { const d = $('#micDot'); d.style.opacity = f.rms > 0.01 && !f.muted ? 1 : 0.4; },
    note: n => onMicNote(n.midi),
  });
}
function micQuiet() { if (window.TTMic) { TTMic.use({}); if (!opened) TTMic.stop(); } $('#micDot').hidden = true; }
function onMicNote(m) {
  if (!S || !S.alive || S.busy || !KB.onKey || cur !== 'play' || $('#kbWrap').hidden) return;
  const it = S.items[S.i], want = S.K.want ? S.K.want(it) : null;
  let mm = null;
  if (want != null && pc(want) === pc(m)) mm = want;
  else if (KB.has(m)) mm = m;
  else {
    const same = [...root.querySelectorAll('#kb [data-m]')].map(k => +k.dataset.m).filter(x => pc(x) === pc(m));
    if (same.length) mm = same.reduce((a, b) => (Math.abs(b - m) < Math.abs(a - m) ? b : a));
  }
  if (mm == null) { say1(t('micOffScreen')); return; }
  KB.press(mm, 300);
  KB.onKey(mm);
}

/* ---------- Free play ---------- */
function freePlay() {
  endLesson();
  S = { lesson: null, K: {}, items: [], i: 0, alive: true, timers: [] };
  $('#pLabel').textContent = '🎹';
  $('#pBar').style.width = '0'; $('#pCount').textContent = '';
  const n = Math.max(8, Math.min(22, Math.floor(root.host.getBoundingClientRect().width / 40)));
  const lo = stepWhite(N('C4'), -Math.floor((n - 8) / 2));
  let letters = true;
  const draw = () => KB.set({ lo, n, letters, colors: true });
  show('play');
  say1(t('freeSub'), 'idle');
  $('#pShow').innerHTML = '';
  choices([{ v: 'letters', html: `🔤 ${esc(t('letters'))}`, cls: 'small' }]);
  S.K.choose = (_, v, b) => { if (v === 'letters') { letters = !letters; b.classList.toggle('on', letters); draw(); } };
  $('#pChoices .ch').classList.add('on');
  draw();
  KB.onKey = () => {};
  micListen();
}

/* ---------- Building blocks for the exercises ---------- */
// A keyboard of n white keys starting on a random white key between from and to, so the kid
// learns the pattern of the keys and not just one place on the screen.
function randomBoard(n = 10, from = N('F3'), to = N('C4')) {
  const starts = range(from, to).filter(m => !isBlack(m));
  return { lo: pick(starts), n };
}
// Board for a hand position: the five keys and a little around them.
function posBoard(hand, base) {
  if (hand === 'b') return { lo: N('B2'), n: 13 };
  return { lo: stepWhite(base, -2), n: 9 };
}
function posNotes(hand, base) { const w = whitesFrom(base, 5); return hand === 'l' ? w.slice().reverse() : w; } // finger 1..5 → note
function fingerMap(hand, base) { const ns = posNotes(hand, base), o = {}; ns.forEach((m, i) => { o[m] = i + 1; }); return o; }

// Kinds of exercise.
const KINDS = {
  /* Tap a black key in a group of 2 or 3. */
  group: {
    items: l => shuffle(range(1, l.n).map(i => ({ want: i % 2 ? 2 : 3 }))),
    show(it) {
      KB.set(randomBoard(10));
      say1(t(it.want === 2 ? 'tapGroup2' : 'tapGroup3'));
      $('#pShow').innerHTML = `<div class="dots">${'<i></i>'.repeat(it.want)}</div>`;
    },
    key(it, m) {
      if (!isBlack(m)) return bad(t('thatsWhite'));
      if (blackGroup(m) === it.want) { KB.glow(range(m - 4, m + 4).filter(x => isBlack(x) && sameGroup(x, m))); return good(); }
      bad(t('otherGroup', { n: blackGroup(m) }));
    },
  },
  /* Two notes: was the second higher or lower? */
  highlow: {
    items: l => range(1, l.n).map(i => {
      const gap = i <= l.n / 2 ? 5 + rnd(5) : 2 + rnd(3), a = N('E4') + rnd(6) - 3, up = Math.random() < 0.5;
      return { a, b: up ? a + gap : a - gap };
    }),
    show(it) {
      KB.set({ lo: N('F3'), n: 10 });
      say1(t('hlQ'));
      $('#pShow').innerHTML = '<div class="arrows"><span>⬅️ 🐘</span><span>🐦 ➡️</span></div>';
      choices([{ v: 'listen', html: `🔊 ${esc(t('listenAgain'))}`, cls: 'small wide' }, { v: 'up', html: `⬆️ ${esc(t('higher'))}` }, { v: 'down', html: `⬇️ ${esc(t('lower'))}` }]);
      S.busy = true; later(() => this.replay(it), 350);
    },
    async replay(it) { S.busy = true; await playSeq([it.a, it.b], 700); if (S) S.busy = false; },
    choose(it, v, b) {
      const ok = (v === 'up') === (it.b > it.a);
      if (ok) good(b); else bad(t('hlHint'), b);
    },
    key() {},
  },
  /* Tap a key with this name (any octave). */
  find: {
    items: l => { const out = []; for (let i = 0; i < l.n; i++) out.push({ pc: l.pcs[i % l.pcs.length] }); return l.pcs.length > 1 ? shuffle(out) : out; },
    show(it) {
      KB.set(randomBoard(10));
      it.wrongs = 0;
      say1(t('tapNote', { n: LETTERS[it.pc] }));
      $('#pShow').innerHTML = `<div class="big-note" style="--c:${COLOR[it.pc]}">${LETTERS[it.pc]}</div>`;
    },
    key(it, m) {
      if (pc(m) === it.pc) { KB.flash(m, 'ok', 800); return good(); }
      it.wrongs++;
      bad(tr(NOTE_HINT[it.pc]));
      if (it.wrongs >= 2) KB.glow(KB.whites.filter(x => pc(x) === it.pc));
    },
  },
  /* A key lights up: what is its name? */
  name: {
    items: l => { let last = -1; return range(1, l.n).map(() => { let p; do p = pick(WHITE_PC); while (p === last); last = p; return { pc: p }; }); },
    show(it) {
      const b = randomBoard(10); KB.set(b);
      const ms = KB.whites.filter(x => pc(x) === it.pc); it.m = pick(ms.slice(0, 2));
      KB.key(it.m).classList.add('ask');
      say1(t('whichName'));
      choices(WHITE_PC.map(p => ({ v: p, html: `<b style="color:${COLOR[p]}">${LETTERS[p]}</b>`, cls: 'letter' })));
    },
    choose(it, v, b) {
      if (+v === it.pc) { KB.key(it.m).classList.remove('ask'); KB.flash(it.m, 'ok', 900); note(it.m); good(b); } else bad(tr(NOTE_HINT[it.pc]), b);
    },
  },
  /* A finger lights up: which number is it? */
  fingerId: {
    items: l => range(1, l.n).map(i => ({ hand: i % 2 ? 'r' : 'l', f: 1 + rnd(5) })),
    show(it) {
      $('#kbWrap').hidden = true;
      say1(t('whichFinger'));
      $('#pShow').innerHTML = `<div class="hand-q">${handSVG(it.hand, it.f)}<small>${esc(t(it.hand === 'r' ? 'rightHand' : 'leftHand'))}</small></div>`;
      $('#pShow').querySelectorAll('text').forEach(x => { x.textContent = ''; });
      choices(range(1, 5).map(f => ({ v: f, html: `<b>${f}</b>`, cls: 'letter' })));
    },
    choose(it, v, b) { if (+v === it.f) good(b); else bad(t('fingerHint'), b); },
  },
  /* Hand in position: play the key under finger f. */
  finger: {
    items: l => { let last = 0; return range(1, l.n).map(i => { let f; do f = 1 + rnd(5); while (f === last); last = f; return { f, labels: i <= l.n / 2 }; }); },
    show(it) {
      const l = S.lesson, map = fingerMap(l.hand, N(l.base));
      KB.set(Object.assign(posBoard(l.hand, N(l.base)), { fingers: it.labels ? map : null, letters: true }));
      say1(t('playFinger', { f: it.f }));
      $('#pShow').innerHTML = `<div class="hand-q small">${handSVG(l.hand, it.f, true)}<small>${esc(t(l.hand === 'r' ? 'rightHand' : 'leftHand'))}</small></div>`;
    },
    want(it) { const l = S.lesson; return posNotes(l.hand, N(l.base))[it.f - 1]; },
    key(it, m) {
      const l = S.lesson, want = posNotes(l.hand, N(l.base))[it.f - 1];
      if (m === want) { KB.flash(m, 'ok', 700); return good(); }
      bad(t('fingerHint')); KB.glow(want); later(() => KB.glow(want, false), 1200);
    },
  },
  /* Play a row of notes in order (by finger numbers). */
  seq: {
    items: l => l.seqs.map(s => {
      const toks = s.split(' ');
      if (l.hand === 'b') {
        const L = posNotes('l', N('C3')), R = posNotes('r', N('C4'));
        return { ms: toks.map(x => (x[0] === 'L' ? L : R)[+x[1] - 1]), fs: toks.map(x => +x[1]), hs: toks.map(x => x[0]) };
      }
      const P = posNotes(l.hand, N(l.base));
      return { ms: toks.map(f => P[+f - 1]), fs: toks.map(Number) };
    }),
    show(it) {
      const l = S.lesson;
      it.j = 0;
      const map = l.hand === 'b' ? Object.assign(fingerMap('l', N('C3')), fingerMap('r', N('C4'))) : fingerMap(l.hand, N(l.base));
      KB.set(Object.assign(l.hand === 'b' ? posBoard('b') : posBoard(l.hand, N(l.base)), { fingers: map, letters: true }));
      say1(t('playThese'));
      this.draw(it);
      KB.glow(it.ms[0]);
    },
    draw(it) { $('#pShow').innerHTML = strip(it.ms, it.j, { fingers: it.fs, hands: it.hs, big: true }); },
    want: it => it.ms[it.j],
    key(it, m) {
      if (m === it.ms[it.j]) {
        KB.unglow(); it.j++; this.draw(it);
        if (it.j >= it.ms.length) return good();
        KB.glow(it.ms[it.j]);
        return;
      }
      bad(t('fingerHint')); KB.glow(it.ms[it.j]);
    },
  },
  /* Listen, then play the same notes back. */
  echo: {
    items: l => range(1, l.n).map(i => {
      const len = i <= 2 ? 2 : i <= 4 ? 3 : 4, P = posNotes('r', N('C4')), ms = [];
      for (let k = 0; k < len; k++) { let m; do m = pick(P.slice(0, i <= 2 ? 3 : 5)); while (ms.length && m === ms[ms.length - 1]); ms.push(m); }
      return { ms };
    }),
    show(it) {
      KB.set({ lo: N('A3'), n: 8, letters: true });
      it.j = 0;
      choices([{ v: 'listen', html: `🔊 ${esc(t('listenAgain'))}`, cls: 'small wide' }]);
      this.replay(it);
    },
    want: it => it.ms[it.j],
    async replay(it) {
      S.busy = true; it.j = 0;
      say1(t('watch')); $('#pShow').innerHTML = strip(it.ms, 0, { hide: true, big: true });
      await sleep(400); await playSeq(it.ms, 650);
      if (!S || !S.alive) return;
      S.busy = false; say1(t('yourTurn'));
    },
    key(it, m) {
      if (m === it.ms[it.j]) {
        it.j++; $('#pShow').innerHTML = strip(it.ms, it.j, { hide: true, big: true });
        if (it.j >= it.ms.length) good();
        return;
      }
      bad(t('echoHint'));
      S.busy = true; later(() => this.replay(it), 700);
    },
  },
  /* Two tunes: same or different? */
  same: {
    items: l => range(1, l.n).map(i => {
      const len = i <= 3 ? 3 : 4, P = posNotes('r', N('C4')), a = range(1, len).map(() => pick(P));
      const same = Math.random() < 0.5, b = a.slice();
      if (!same) { const k = 1 + rnd(len - 1); let m; do m = pick(P); while (m === a[k]); b[k] = m; }
      return { a, b, same };
    }),
    show(it) {
      KB.set({ lo: N('A3'), n: 8 });
      say1(t('sameQ'));
      $('#pShow').innerHTML = '<div class="tunes"><span id="tuA">🎵 1</span><span id="tuB">🎵 2</span></div>';
      choices([{ v: 'listen', html: `🔊 ${esc(t('listenAgain'))}`, cls: 'small wide' }, { v: 'same', html: `🟰 ${esc(t('same'))}` }, { v: 'diff', html: `↔️ ${esc(t('different'))}` }]);
      S.busy = true; later(() => this.replay(it), 350);
    },
    async replay(it) {
      S.busy = true;
      const A = $('#tuA'), B = $('#tuB');
      if (A) A.classList.add('on'); await playSeq(it.a, 560); if (A) A.classList.remove('on');
      await sleep(500); if (!S || !S.alive) return;
      if (B) B.classList.add('on'); await playSeq(it.b, 560); if (B) B.classList.remove('on');
      if (S) S.busy = false;
    },
    choose(it, v, b) { if ((v === 'same') === it.same) good(b); else bad(null, b); },
    key() {},
  },
  /* Tap on every click of the metronome. */
  beat: {
    items: l => range(1, l.n).map(() => ({ onsets: range(0, 7), len: 8 })),
    show(it) { rhythmShow(it, null); },
    choose(it, v) { if (v === 'go') rhythmRun(it); },
  },
  /* Tap a rhythm of quarter and half notes. */
  rhythm: {
    items: l => l.pats.map(p => { let x = 0; const onsets = p.map(d => { const o = x; x += d; return o; }); return { pat: p, onsets, len: Math.max(4, x) }; }),
    show(it) { rhythmShow(it, it.pat); },
    choose(it, v) { if (v === 'go') rhythmRun(it); else if (v === 'demo') rhythmDemo(it); },
  },
  /* A song, note by note. The key lights up after a mistake or when the kid waits a while. */
  song: {
    items: l => [{ song: SONGS[l.song] }],
    show(it) {
      const song = it.song, ms = song.notes.filter(n => !n.br).map(n => n.m);
      it.ms = ms; it.j = 0; it.fs = songFingers({ pos: song.pos, notes: song.notes.filter(n => !n.br) });
      const lo = Math.min(...ms), hi = Math.max(...ms);
      const start = whitesFrom(lo - 2, 1)[0], n = Math.max(8, whitesFrom(start, 30).indexOf(whitesFrom(hi, 1)[0]) + 2);
      KB.set({ lo: start, n, letters: true, colors: true, fingers: song.pos ? fingerMap('r', song.pos) : null });
      say1(t('songHint'));
      choices([{ v: 'listen', html: `🔊 ${esc(t('songListen'))}`, cls: 'small wide' }]);
      this.draw(it);
      this.wait(it);
    },
    draw(it) {
      const song = it.song;
      // only the line with the current note and the next line, so the strip stays readable on a phone
      const lines = []; let line = [], idx = 0, curLine = 0;
      song.notes.forEach(n => { if (n.br) { lines.push(line); line = []; } else { if (idx === it.j) curLine = lines.length; line.push({ m: n.m, i: idx++ }); } });
      lines.push(line);
      const showL = lines.slice(curLine, curLine + 2);
      $('#pShow').innerHTML = `<div class="song-title">${song.e} ${esc(tr(song.t))}</div>` + showL.map(L => `<div class="strip">${L.map(o => `<span class="nb${o.i < it.j ? ' done' : ''}${o.i === it.j ? ' cur' : ''}" style="--c:${COLOR[pc(o.m)]}">${it.fs && it.fs[o.i] ? `<sup>${it.fs[o.i]}</sup>` : ''}${letter(o.m)}${o.m < 60 ? '<sub>↓</sub>' : ''}</span>`).join('')}</div>`).join('');
      $('#pCount').textContent = `${it.j}/${it.ms.length}`;
      $('#pBar').style.width = `${Math.round((it.j / it.ms.length) * 100)}%`;
    },
    want: it => it.ms[it.j],
    wait(it) { clearTimeout(it.tm); const j = it.j; it.tm = setTimeout(() => { if (S && S.alive && it.j === j) KB.glow(it.ms[j]); }, 2500); S.timers.push(it.tm); },
    async replay(it) {
      S.busy = true; KB.unglow();
      const ns = it.song.notes.filter(n => !n.br);
      await playSeq(ns.map(n => n.m), 480, ns.map(n => n.d));
      if (S && S.alive) { S.busy = false; this.wait(it); }
    },
    key(it, m) {
      if (m === it.ms[it.j]) {
        KB.unglow(); it.j++; this.draw(it);
        if (it.j >= it.ms.length) { S.firstTry = it.ms.length - S.mistakes; return good(); }
        this.wait(it); return;
      }
      S.mistakes++; S.miss = true; KB.flash(m, 'bad', 400); KB.glow(it.ms[it.j]);
    },
  },
};
function sameGroup(a, b) { // two black keys in the same group (no white-white gap between them)
  const lo = Math.min(a, b), hi = Math.max(a, b);
  for (let m = lo; m < hi; m++) if (!isBlack(m) && !isBlack(m + 1)) return false;
  return true;
}

/* ---------- Beat and rhythm ----------
   The metronome counts in 4 clicks, then the kid taps the drum. A tap counts when it falls
   close to where the note starts (a bit more room after than before, since a tap comes a little late). */
function noteSym(d) {
  const hollow = d >= 2;
  return `<svg class="nsym" viewBox="0 0 24 44" aria-hidden="true"><ellipse cx="9" cy="36" rx="7.5" ry="5.5" transform="rotate(-20 9 36)" fill="${hollow ? '#fff' : '#2d3142'}" stroke="#2d3142" stroke-width="2.5"/><line x1="16" y1="34" x2="16" y2="4" stroke="#2d3142" stroke-width="2.5"/></svg>`;
}
function rhythmShow(it, pat) {
  $('#kbWrap').hidden = true;
  say1(t(pat ? 'rhythmTap' : 'beatTap'));
  const beats = range(0, it.len - 1).map(b => `<i data-b="${b}"></i>`).join('');
  $('#pShow').innerHTML = `${pat ? `<div class="pat">${pat.map(d => `<span style="flex:${d}">${noteSym(d)}</span>`).join('')}</div>` : ''}
    <div class="beats">${beats}</div><button type="button" class="drum" id="drum"><span>🥁</span><small>${esc(t('tapHere'))}</small></button>`;
  choices([...(pat ? [{ v: 'demo', html: `🔊 ${esc(t('listen'))}`, cls: 'small' }] : []), { v: 'go', html: `▶️ ${esc(t('start'))}`, cls: 'small' }]);
  $('#drum').addEventListener('pointerdown', e => { e.preventDefault(); drum(); const d = $('#drum'); d.classList.add('hit'); setTimeout(() => d.classList.remove('hit'), 120); if (it.taps) it.taps.push(performance.now()); });
}
async function rhythmDemo(it) {
  if (S.busy) return;
  S.busy = true;
  const spb = 60 / S.lesson.bpm;
  range(0, it.len - 1).forEach(b => SFX.click(b === 0, b * spb));
  it.onsets.forEach(o => drum(o * spb + 0.01));
  const me = S;
  for (let b = 0; b < it.len; b++) { beatDot(b, 'on'); await sleep(spb * 1000); if (S !== me) return; }
  clearDots(); S.busy = false;
}
const beatDot = (b, cls) => { const d = $(`.beats [data-b="${b}"]`); if (d) d.className = cls; };
const clearDots = () => root.querySelectorAll('.beats i').forEach(d => { d.className = ''; });
async function rhythmRun(it) {
  if (S.busy) return;
  S.busy = true; $('#pChoices').innerHTML = ''; clearDots();
  const me = S, spb = 60 / S.lesson.bpm, lead = 0.25;
  ac();
  // count-in: 4 clicks, then the clicks go on under the kid's taps
  for (let b = 0; b < 4 + it.len; b++) SFX.click(b % 4 === 0, lead + b * spb);
  const t0 = performance.now() + (lead + 4 * spb) * 1000 + latency() * 1000;
  it.taps = [];
  say1(t('countIn'));
  for (let b = 0; b < 4; b++) { later(() => { $('#pSay').textContent = `${t('countIn')} ${b + 1}`; }, (lead + b * spb) * 1000); }
  later(() => say1(t(S.lesson.kind === 'beat' ? 'beatTap' : 'rhythmTap')), (lead + 4 * spb) * 1000 - 50);
  for (let b = 0; b < it.len; b++) later(() => beatDot(b, 'now'), (lead + (4 + b) * spb) * 1000);
  await sleep((lead + (4 + it.len) * spb + 0.4) * 1000);
  if (S !== me || !me.alive) return;
  // score: each onset matched to one tap at most
  const taps = it.taps.map(x => (x - t0) / 1000 / spb); it.taps = null;
  const used = new Set(); let hits = 0;
  clearDots();
  it.onsets.forEach(o => {
    let best = -1, bd = 9;
    taps.forEach((x, k) => { const d = x - o; if (!used.has(k) && d > -0.3 && d < 0.42 && Math.abs(d) < bd) { bd = Math.abs(d); best = k; } });
    if (best >= 0) { used.add(best); hits++; beatDot(Math.floor(o), 'hit'); } else beatDot(Math.floor(o), 'miss');
  });
  const extra = Math.max(0, taps.filter(x => x > -0.5 && x < it.len).length - used.size);
  hits = Math.max(0, hits - Math.floor(extra / 2));
  S.hits += hits; S.beats += it.onsets.length;
  if (hits >= it.onsets.length - 1) { S.busy = false; good(); } else {
    S.mistakes++; S.miss = true; S.busy = false;
    say1(lang() === 'nl' ? 'Bijna! Probeer nog eens, luister naar de tik.' : 'Almost! Try again, listen to the click.', 'sad');
    choices([...(S.lesson.kind === 'rhythm' ? [{ v: 'demo', html: `🔊 ${esc(t('listen'))}`, cls: 'small' }] : []), { v: 'go', html: `▶️ ${esc(t('start'))}`, cls: 'small' }]);
  }
}

/* ---------- For the parent view ---------- */
function report(p) {
  const P = H().piano(p), n = Object.keys(P.stars).length; if (!n) return '';
  const tot = Object.values(P.stars).reduce((a, b) => a + b, 0), songs = Object.keys(SONGS).filter(id => P.stars['song-' + id]).length;
  const nl = lang() === 'nl';
  return `<p class="label">🎹 Piano</p><div class="pp-list">${UNITS.map(u => {
    const got = u.lessons.filter(l => P.stars[l.id]).length; if (!got) return '';
    return `<div>${u.e} ${esc(tr(u.t))}<span>${got}/${u.lessons.length} · ⭐ ${u.lessons.reduce((a, l) => a + (P.stars[l.id] || 0), 0)}</span></div>`;
  }).join('')}<div>${nl ? 'Liedjes gespeeld' : 'Songs played'}<span>${songs}/${Object.keys(SONGS).length} · ⭐ ${tot}</span></div></div>`;
}
// Numbers for the trophies (taaltuin.js asks for them).
function stats(p) {
  const P = H().piano(p), ids = Object.keys(P.stars).filter(id => P.stars[id] > 0);
  return { lessons: ids.length, songs: ids.filter(id => id.startsWith('song-')).length, allSongs: Object.keys(SONGS).length, three: ids.filter(id => P.stars[id] === 3).length };
}
function card() {
  const p = H().profile(); if (!p) return null;
  const P = H().piano(p), done = LESSONS.filter(l => P.stars[l.id]).length, got = Object.values(P.stars).reduce((a, b) => a + b, 0);
  return { done, total: LESSONS.length, stars: got, maxStars: LESSONS.length * 3 };
}

window.Piano = { open, close, report, stats, card, LESSONS, SONGS };
window.PN_DEBUG = { S: () => S, KB, N, start: id => startLesson(byId(id)) };
})();
