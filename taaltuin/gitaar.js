/* Gitaar: learning the (Spanish) guitar inside Unolinguo.
   The kid plays a real guitar; the phone is tuner, teacher and band. With "play on your real guitar"
   on, the app listens through the microphone (mic.js): it hears single notes and whether a guitar
   string is in tune, and checks strummed chords roughly. Without the microphone everything can be
   done on the screen too (tap the strings, tap Strum).
   Lessons, in order: getting ready (parts of the guitar, how to sit, the strings, tuning), open
   strings, first notes, chords, strumming and changing chords, and songs to strum along with
   (old songs, free of copyright). Each lesson opens when the one before has a star.
   Stars are kept in the kid's profile (profile.gitaar); a finished lesson counts in Unolinguo like
   a level (XP, time, trophies). It runs in a shadow root on top of the page like the piano and the
   times tables, and gives back window.Gitaar. Everything works offline: the sounds are made by the phone. */
(() => {
'use strict';

const H = () => window.TT_HOST;

/* ---------- Strings (English and Dutch, by the kid's own language) ---------- */
const STR = {
  en: {
    title: 'Guitar', back: 'Back', start: 'Start!', go: "Let's go!", stop: 'Stop',
    now: 'Now', locked: 'Do the lesson before this one first',
    stopQ: 'Stop this lesson?', stopYes: 'Yes, stop', keepGoing: 'No, keep going',
    wellDone: 'Well done!', again: 'Play again', next: 'Next lesson', toMap: 'All lessons', newTrophy: 'New trophy!',
    xp: 'XP', mistakes: 'mistakes', time: 'time', onBeat: 'on time',
    tuner: 'Tuner', tunerSub: 'Tune your guitar, string by string',
    micTitle: 'Play on your real guitar', micOn: 'On: I listen with the microphone', micOff: 'Off: you play on the screen',
    micFail: "I can't use the microphone. Allow it in the phone settings, or play on the screen.",
    micTip: 'Put the phone in front of the guitar, close to the sound hole. I listen along!',
    whereIs: 'Where is the {p}?', done: 'Done it!', tapString: 'Tap the {s} string', pluckString: 'Play the {s} string',
    stringHint: 'From thick to thin: E A D G B E. The thick E is closest to your face.',
    playNote: 'Play {n}', fretHint: '{s} string, fret {f}, with finger {g}.', openHint: '{s} string, open: no fingers.',
    playThese: 'Play these notes in order', listen: 'Listen', listenAgain: 'Listen again', yourTurn: 'Your turn!', watch: 'Listen…',
    placeFingers: 'Tap where your fingers go', strumNow: 'Now strum the chord!', strum: 'Strum', strumBtn: '↓ Strum',
    chordOk: 'That sounds like {c}!', chordAlmost: 'Almost! Press the strings well, just behind the fret, and strum again.',
    wrongDot: 'Not there. Look at the picture of the chord.',
    strumTap: 'Strum on every arrow, with the clicks', countIn: 'Get ready…',
    bandHint: 'Strum once at every new chord. The ball shows the beat.', bandMicHint: 'Strum on your guitar when the chord changes.',
    tuneHint: 'Turn the peg slowly until the needle is in the middle.', tuneLow: 'Too low: tighten the string a little', tuneHigh: 'Too high: loosen the string a little',
    tuneOk: 'In tune!', tuneNoMic: 'Without the microphone I can play the right sound, so a grown-up can tune by ear.', playRef: 'Play the sound', next2: 'Next string',
    tuneAll: 'All strings in tune!', tuneSkip: 'Skip',
    catGo: ['You can do this!', "I'll help if it's tricky.", 'Ready? Here we go!', "I'm right here with you!"],
    catGood: ['Yes!', 'Great!', 'Nice one!', 'Super!', 'That sounded good!'],
    done3: ['Three stars! Wow!', "Perfect! I'm so proud!", "You're a rock star!"], done2: ['Nicely done!', 'Good going!'], done1: ['Done! More stars next time?', 'Good practice!'],
    mapCat: ['Shall we play the guitar, {n}?', 'Guitar time! I love music!', "Let's make music, {n}!"],
  },
  nl: {
    title: 'Gitaar', back: 'Terug', start: 'Start!', go: 'Daar gaan we!', stop: 'Stop',
    now: 'Nu', locked: 'Doe eerst de les hiervoor',
    stopQ: 'Stoppen met deze les?', stopYes: 'Ja, stoppen', keepGoing: 'Nee, doorgaan',
    wellDone: 'Goed gedaan!', again: 'Nog een keer', next: 'Volgende les', toMap: 'Alle lessen', newTrophy: 'Nieuwe trofee!',
    xp: 'XP', mistakes: 'foutjes', time: 'tijd', onBeat: 'op tijd',
    tuner: 'Stemapparaat', tunerSub: 'Stem je gitaar, snaar voor snaar',
    micTitle: 'Speel op je echte gitaar', micOn: 'Aan: ik luister mee met de microfoon', micOff: 'Uit: je speelt op het scherm',
    micFail: 'Ik kan de microfoon niet gebruiken. Zet hem aan bij de instellingen van de telefoon, of speel op het scherm.',
    micTip: 'Leg de telefoon voor de gitaar, dicht bij het klankgat. Ik luister mee!',
    whereIs: 'Waar zit de {p}?', done: 'Gelukt!', tapString: 'Tik op de {s}-snaar', pluckString: 'Speel de {s}-snaar',
    stringHint: 'Van dik naar dun: E A D G B E. De dikke E zit het dichtst bij je gezicht.',
    playNote: 'Speel een {n}', fretHint: '{s}-snaar, vakje {f}, met vinger {g}.', openHint: '{s}-snaar, los: zonder vingers.',
    playThese: 'Speel deze noten op volgorde', listen: 'Luister', listenAgain: 'Nog eens luisteren', yourTurn: 'Jouw beurt!', watch: 'Luister…',
    placeFingers: 'Tik waar je vingers komen', strumNow: 'Sla nu het akkoord aan!', strum: 'Aanslaan', strumBtn: '↓ Aanslaan',
    chordOk: 'Dat klinkt als {c}!', chordAlmost: 'Bijna! Druk de snaren goed in, vlak achter het fretje, en sla nog eens aan.',
    wrongDot: 'Daar niet. Kijk naar het plaatje van het akkoord.',
    strumTap: 'Sla aan bij elke pijl, mee met de tikken', countIn: 'Klaar…',
    bandHint: 'Sla één keer aan bij elk nieuw akkoord. Het balletje laat de tel zien.', bandMicHint: 'Sla aan op je gitaar als het akkoord wisselt.',
    tuneHint: 'Draai het knopje rustig tot de wijzer in het midden staat.', tuneLow: 'Te laag: draai de snaar een beetje strakker', tuneHigh: 'Te hoog: draai de snaar een beetje losser',
    tuneOk: 'Gestemd!', tuneNoMic: 'Zonder microfoon kan ik de goede toon laten horen, dan kan een volwassene op het gehoor stemmen.', playRef: 'Laat de toon horen', next2: 'Volgende snaar',
    tuneAll: 'Alle snaren gestemd!', tuneSkip: 'Overslaan',
    catGo: ['Jij kunt dit!', 'Als het lastig is, help ik je.', 'Klaar? Daar gaan we!', 'Ik ben bij je!'],
    catGood: ['Ja!', 'Goed zo!', 'Mooi!', 'Super!', 'Dat klonk goed!'],
    done3: ['Drie sterren! Wauw!', 'Perfect! Ik ben zo trots!', 'Jij bent een rockster!'], done2: ['Mooi gedaan!', 'Goed bezig!'], done1: ['Gehaald! Volgende keer meer sterren?', 'Goed geoefend!'],
    mapCat: ['Zullen we gitaar spelen, {n}?', 'Gitaartijd! Ik hou van muziek!', 'Kom, we maken muziek, {n}!'],
  },
};
const lang = () => (H().lang() === 'en' ? 'en' : 'nl');
const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (_, x) => v[x] ?? '');
const t = (k, v = {}) => fill(STR[lang()][k] ?? STR.en[k] ?? k, v);
const tr = o => (o ? o[lang()] || o.en : '');
const say = (k, v = {}) => { const list = STR[lang()][k]; return fill(list[Math.floor(Math.random() * list.length)], v); };

/* ---------- The guitar ----------
   Strings are numbered the guitar way, 6 (thick low E) to 1 (thin high E); OPEN gives each one's
   note as a MIDI number. A place on the neck is [string, fret]; fret 0 is the open string. */
const OPEN = { 6: 40, 5: 45, 4: 50, 3: 55, 2: 59, 1: 64 };
const SNAME = { 6: 'E', 5: 'A', 4: 'D', 3: 'G', 2: 'B', 1: 'E' };
const sLabel = s => (s === 6 ? (lang() === 'nl' ? 'dikke E' : 'thick E') : s === 1 ? (lang() === 'nl' ? 'dunne E' : 'thin E') : SNAME[s]);
const LETTERS = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
const COLOR = { 0: '#ef4f4f', 2: '#ff8a1a', 4: '#f2c200', 5: '#22b35e', 7: '#2f80ed', 9: '#8b5cf6', 11: '#e0569b' };
const pc = m => ((m % 12) + 12) % 12;
const midiOf = ([s, f]) => OPEN[s] + f;
const letter = m => LETTERS[pc(m)];
const fingerFor = f => (f === 0 ? 0 : Math.min(4, f)); // first position: fret n with finger n

// Chords: frets per string 6..1 (-1 = don't play), fingers per string 6..1.
const CHORDS = {
  Em: { f: [0, 2, 2, 0, 0, 0], g: [0, 2, 3, 0, 0, 0], n: { nl: 'E-mineur', en: 'E minor' } },
  Am: { f: [-1, 0, 2, 2, 1, 0], g: [0, 0, 2, 3, 1, 0], n: { nl: 'A-mineur', en: 'A minor' } },
  E: { f: [0, 2, 2, 1, 0, 0], g: [0, 2, 3, 1, 0, 0], n: { nl: 'E-majeur', en: 'E major' } },
  G: { f: [-1, -1, 0, 0, 0, 3], g: [0, 0, 0, 0, 0, 3], n: { nl: 'kleine G', en: 'easy G' } },
  C: { f: [-1, 3, 2, 0, 1, 0], g: [0, 3, 2, 0, 1, 0], n: { nl: 'C-majeur', en: 'C major' } },
  D: { f: [-1, -1, 0, 2, 3, 2], g: [0, 0, 0, 1, 3, 2], n: { nl: 'D-majeur', en: 'D major' } },
};
const chordNotes = c => CHORDS[c].f.map((fr, i) => (fr < 0 ? null : OPEN[6 - i] + fr)).filter(x => x != null);
const chordPcs = c => [...new Set(chordNotes(c).map(pc))];

/* ---------- Songs to strum along with ----------
   bars: one chord per bar of 4 beats ('G' or 'G D' for two beats each). The melody is only for listening. */
const parseMel = s => s.trim().split(/\s+/).map(x => { const [n, d] = x.split(':'); const m = /^([A-G])(\d)$/.exec(n); return { m: 12 * (+m[2] + 1) + { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]], d: d ? +d : 1 }; });
const SONGS = {
  jacob: { e: '🔔', t: { nl: 'Vader Jacob', en: 'Brother John' }, bpm: 80, bars: 'G G G G G G G G',
    mel: parseMel('G3 A3 B3 G3 G3 A3 B3 G3 B3 C4 D4:2 B3 C4 D4:2 D4:0.5 E4:0.5 D4:0.5 C4:0.5 B3 G3 D4:0.5 E4:0.5 D4:0.5 C4:0.5 B3 G3 G3 D3 G3:2 G3 D3 G3:2') },
  ode: { e: '🎉', t: { nl: 'Ode aan de vreugde', en: 'Ode to Joy' }, bpm: 84, bars: 'G D G D G D G D_G',
    mel: parseMel('B3 B3 C4 D4 D4 C4 B3 A3 G3 G3 A3 B3 B3:1.5 A3:0.5 A3:2 B3 B3 C4 D4 D4 C4 B3 A3 G3 G3 A3 B3 A3:1.5 G3:0.5 G3:2') },
  kortjakje: { e: '⭐', t: { nl: 'Altijd is Kortjakje ziek', en: 'Twinkle, Twinkle, Little Star' }, bpm: 84, bars: 'G C_G C_G D_G G_C G_D G_C G_D G C_G C_G D_G',
    mel: parseMel('G3 G3 D4 D4 E4 E4 D4:2 C4 C4 B3 B3 A3 A3 G3:2 D4 D4 C4 C4 B3 B3 A3:2 D4 D4 C4 C4 B3 B3 A3:2 G3 G3 D4 D4 E4 E4 D4:2 C4 C4 B3 B3 A3 A3 G3:2') },
};
const barsOf = song => song.bars.split(' ').map(b => b.split('_'));

/* ---------- The lessons ---------- */
const UNITS = [
  { id: 'ready', e: '🎸', t: { nl: 'Klaar om te spelen', en: 'Getting ready' }, sub: { nl: 'De gitaar, hoe je zit, de snaren en stemmen', en: 'The guitar, how to sit, the strings and tuning' },
    lessons: [
      { id: 'parts', e: '🔍', kind: 'parts', t: { nl: 'De gitaar', en: 'The guitar' },
        intro: { nl: 'Een gitaar heeft een klankkast met een klankgat, een hals met fretjes, en een kop met stemknoppen. Weet jij waar alles zit?', en: 'A guitar has a body with a sound hole, a neck with frets, and a head with tuning pegs. Do you know where everything is?' } },
      { id: 'sit', e: '🪑', kind: 'tips', t: { nl: 'Zo zit je', en: 'How to sit' },
        tips: [
          { e: '🪑', nl: 'Ga rechtop op een stoel zitten, met je voeten plat op de grond.', en: 'Sit up straight on a chair, feet flat on the floor.' },
          { e: '🎸', nl: 'Leg de gitaar op je been. De hals wijst naar links (ben je links, dan naar rechts).', en: 'Rest the guitar on your leg. The neck points left (if you are left-handed, to the right).' },
          { e: '💪', nl: 'Je rechterarm ligt over de bovenkant van de gitaar. Je hand hangt bij het klankgat.', en: 'Your right arm rests over the top of the guitar. Your hand hangs by the sound hole.' },
          { e: '👍', nl: 'Je linkerduim zit achter de hals. Je vingers drukken met de topjes op de snaren.', en: 'Your left thumb goes behind the neck. Your fingers press the strings with their tips.' },
          { e: '🤏', nl: 'Druk vlak achter een fretje, niet erop. Dan klinkt het mooi en hoef je minder hard te drukken.', en: 'Press just behind a fret, not on it. That sounds nice and you need to press less hard.' },
          { e: '🧸', nl: 'De gitaar is groot? Leg een kussen op je been, dan zit hij hoger en kun je er makkelijker bij.', en: 'Is the guitar big? Put a cushion on your leg, so it sits higher and is easier to reach.' },
        ],
        intro: { nl: 'Goed zitten is het halve werk. Doe elke stap en tik op Gelukt!', en: 'Sitting well is half the job. Do each step and tap Done it!' } },
      { id: 'strings', e: '〰️', kind: 'string', n: 8, tap: true, t: { nl: 'De snaren', en: 'The strings' },
        intro: { nl: 'De gitaar heeft 6 snaren: E A D G B E, van dik naar dun. Ezels Aten Dikke Groene Bruine Eikels!', en: 'The guitar has 6 strings: E A D G B E, from thick to thin. Eddie Ate Dynamite, Good Bye Eddie!' } },
      { id: 'tune', e: '🎚️', kind: 'tune', t: { nl: 'Stemmen', en: 'Tuning' },
        intro: { nl: 'Een gitaar moet gestemd zijn, anders klinkt het vals. Speel een snaar en draai rustig aan het knopje tot de wijzer in het midden staat.', en: 'A guitar has to be in tune, or it sounds wrong. Play a string and slowly turn its peg until the needle is in the middle.' } },
    ] },
  { id: 'open', e: '🎵', t: { nl: 'Losse snaren', en: 'Open strings' }, sub: { nl: 'Spelen met je rechterhand, nog zonder vingers links', en: 'Playing with your right hand, no left fingers yet' },
    lessons: [
      { id: 'pluck', e: '👆', kind: 'string', n: 8, t: { nl: 'Tokkelen', en: 'Plucking' },
        intro: { nl: 'Tokkel met je wijsvinger en middelvinger om en om, van de snaar af naar je toe. Je duim speelt de dikke snaren E, A en D.', en: 'Pluck with your pointer and middle finger in turns, pulling the string towards you. Your thumb plays the thick strings E, A and D.' } },
      { id: 'openseq', e: '🪜', kind: 'gseq', t: { nl: 'Snaar na snaar', en: 'String by string' },
        seqs: [[[6, 0], [5, 0], [4, 0]], [[1, 0], [2, 0], [3, 0]], [[6, 0], [6, 0], [5, 0], [5, 0]], [[4, 0], [3, 0], [2, 0], [1, 0]], [[1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0]], [[6, 0], [3, 0], [2, 0], [1, 0], [2, 0], [3, 0]]],
        intro: { nl: 'Speel de snaren in de goede volgorde. Kijk niet naar je hand maar naar het scherm, voel welke snaar het is.', en: 'Play the strings in the right order. Look at the screen, not your hand: feel which string it is.' } },
      { id: 'openecho', e: '🦜', kind: 'gecho', n: 6, t: { nl: 'Na-apen', en: 'Copy cat' },
        intro: { nl: 'De kat speelt een paar losse snaren. Luister en speel ze na.', en: 'The cat plays a few open strings. Listen and play them back.' } },
    ] },
  { id: 'notes', e: '🎼', t: { nl: 'Eerste noten', en: 'First notes' }, sub: { nl: 'Je linkerhand: noten op de dunne snaren', en: 'Your left hand: notes on the thin strings' },
    lessons: [
      { id: 'efg', e: '🟡', kind: 'fret', pos: [[1, 0], [1, 1], [1, 3]], n: 8, t: { nl: 'E, F en G', en: 'E, F and G' },
        intro: { nl: 'Op de dunne E-snaar: los is E, vakje 1 met vinger 1 is F, vakje 3 met vinger 3 is G.', en: 'On the thin E string: open is E, fret 1 with finger 1 is F, fret 3 with finger 3 is G.' } },
      { id: 'bcd', e: '🟣', kind: 'fret', pos: [[2, 0], [2, 1], [2, 3]], n: 8, t: { nl: 'B, C en D', en: 'B, C and D' },
        intro: { nl: 'Op de B-snaar: los is B, vakje 1 is C, vakje 3 is D. Zelfde vingers als op de E-snaar!', en: 'On the B string: open is B, fret 1 is C, fret 3 is D. The same fingers as on the E string!' } },
      { id: 'six', e: '🌈', kind: 'fret', pos: [[2, 0], [2, 1], [2, 3], [1, 0], [1, 1], [1, 3]], n: 10, t: { nl: 'Zes noten', en: 'Six notes' },
        intro: { nl: 'Nu alle zes door elkaar: B C D op de B-snaar en E F G op de dunne E-snaar.', en: 'Now all six mixed up: B C D on the B string and E F G on the thin E string.' } },
      { id: 'odemel', e: '🎉', kind: 'gseq', song: true, t: { nl: 'Liedje: Ode aan de vreugde', en: 'Song: Ode to Joy' },
        seqs: [[[1, 0], [1, 0], [1, 1], [1, 3], [1, 3], [1, 1], [1, 0], [2, 3], [2, 1], [2, 1], [2, 3], [1, 0], [1, 0], [2, 3], [2, 3]],
          [[1, 0], [1, 0], [1, 1], [1, 3], [1, 3], [1, 1], [1, 0], [2, 3], [2, 1], [2, 1], [2, 3], [1, 0], [2, 3], [2, 1], [2, 1]]],
        intro: { nl: 'Met je zes noten kun je al een echt liedje spelen! Beethoven schreef het lang geleden.', en: 'With your six notes you can already play a real song! Beethoven wrote it long ago.' } },
    ] },
  { id: 'chords', e: '✋', t: { nl: 'Akkoorden', en: 'Chords' }, sub: { nl: 'Meer snaren tegelijk: de vingers op hun plek', en: 'Several strings at once: fingers in place' },
    lessons: ['Em', 'Am', 'G', 'C', 'D', 'E'].map(c => ({ id: 'ch-' + c, e: '🖐️', kind: 'chord', chord: c, n: 3, t: { nl: `Akkoord ${c}`, en: `Chord ${c}` },
      intro: { nl: `${c === 'G' ? 'Een makkelijke G met één vinger: sla alleen de 4 dunne snaren aan. ' : ''}Zet je vingers op de stippen en sla alle snaren aan die geen ✕ hebben. De cijfers zijn je vingers: 1 is je wijsvinger.`,
        en: `${c === 'G' ? 'An easy G with one finger: strum only the 4 thin strings. ' : ''}Put your fingers on the dots and strum all strings without an ✕. The numbers are your fingers: 1 is your pointer.` } })) },
  { id: 'rhythm', e: '🥁', t: { nl: 'Ritme en wisselen', en: 'Rhythm and changing' }, sub: { nl: 'Aanslaan op de tel en wisselen van akkoord', en: 'Strumming on the beat and changing chords' },
    lessons: [
      { id: 'strum4', e: '⬇️', kind: 'strum', bpm: 70, pats: ['D D D D', 'D D D D', 'D - D -', 'D D D D D D D D'], t: { nl: 'Op de tel', en: 'On the beat' },
        intro: { nl: 'Sla naar beneden aan, met je duim of de nagel van je wijsvinger, precies op elke tik.', en: 'Strum down, with your thumb or the nail of your pointer finger, right on every click.' } },
      { id: 'strumdu', e: '↕️', kind: 'strum', bpm: 66, pats: ['D DU D DU', 'D DU D DU', 'D D DU D', 'DU DU DU DU'], t: { nl: 'Op en neer', en: 'Down and up' },
        intro: { nl: 'Nu ook omhoog: neer op de tel, op ertussen. Je hand blijft bewegen als een slinger.', en: 'Now up too: down on the beat, up in between. Your hand keeps swinging like a pendulum.' } },
      { id: 'change1', e: '🔁', kind: 'band', bpm: 60, bars: 'Em Em Am Am Em Em Am Am', t: { nl: 'Wisselen: Em en Am', en: 'Changing: Em and Am' },
        intro: { nl: 'Wissel tussen Em en Am. Je vingers 2 en 3 schuiven één snaar op. Neem de tijd: het gaat langzaam.', en: 'Change between Em and Am. Fingers 2 and 3 move up one string. Take your time: it goes slowly.' } },
      { id: 'change2', e: '🔁', kind: 'band', bpm: 60, bars: 'G G D D G G D D', t: { nl: 'Wisselen: G en D', en: 'Changing: G and D' },
        intro: { nl: 'Wissel tussen de kleine G en D. Kijk alvast naar het volgende akkoord!', en: 'Change between easy G and D. Look ahead at the next chord!' } },
      { id: 'change3', e: '🔁', kind: 'band', bpm: 60, bars: 'G G C C G G D D', t: { nl: 'Drie akkoorden', en: 'Three chords' },
        intro: { nl: 'G, C en D: met deze drie kun je heel veel liedjes spelen.', en: 'G, C and D: with these three you can play lots of songs.' } },
    ] },
  { id: 'songs', e: '🎶', t: { nl: 'Meespelen', en: 'Play along' }, sub: { nl: 'Liedjes met akkoorden, de kat zingt mee', en: 'Songs with chords, the cat sings along' },
    lessons: Object.entries(SONGS).map(([id, s]) => ({ id: 'song-' + id, e: s.e, kind: 'band', song: id, bpm: s.bpm, bars: s.bars, t: s.t,
      intro: { nl: 'Luister eerst naar het liedje. Sla daarna aan bij elk nieuw akkoord, de kat speelt de melodie.', en: 'Listen to the song first. Then strum at every new chord while the cat plays the tune.' } })) },
];
const LESSONS = UNITS.flatMap(u => u.lessons.map(l => Object.assign(l, { unit: u })));
const byId = id => LESSONS.find(l => l.id === id);

/* ---------- Data: profile.gitaar ---------- */
const data = () => { const p = H().profile(); return p ? H().gitaar(p) : null; };
const starsOf = id => (data() && data().stars[id]) || 0;
const isOpen = l => { if (H().settings().unlockAll) return true; const i = LESSONS.indexOf(l); return i === 0 || starsOf(LESSONS[i - 1].id) > 0; };

/* ---------- The shadow root with the screens ---------- */
const hostEl = document.createElement('div');
hostEl.id = 'gt'; hostEl.hidden = true;
document.body.appendChild(hostEl);
const root = hostEl.attachShadow({ mode: 'open' });
root.innerHTML = `<link rel="stylesheet" href="piano.css?v=2"><link rel="stylesheet" href="gitaar.css?v=1"><div class="papp">
<section id="sMap" class="screen">
  <div class="top"><button class="icon-btn" id="gtBack" type="button">‹</button><div class="title">🎸 <span data-t="title"></span></div><div class="who" id="gtWho"></div></div>
  <div class="scroll" id="mapScroll">
    <div class="buddy" id="gtBuddy"></div>
    <button class="free-card" id="tunerBtn" type="button"><span class="e">🎚️</span><span><b data-t="tuner"></b><small data-t="tunerSub"></small></span><span class="go">›</span></button>
    <button class="mic-card" id="micBtn" type="button"><span class="e">🎤</span><span><b data-t="micTitle"></b><small id="micState"></small></span><span class="sw"><i></i></span></button>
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
  <div class="stage gstage">
    <div class="ask"><div class="mini-cat" id="pCat"></div><div class="bubble" id="pSay"></div></div>
    <div class="show" id="pShow"></div>
    <div class="choices" id="pChoices"></div>
  </div>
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
const starRow = (n, of = 3) => `<span class="stars">${range(1, of).map(i => `<span class="s${i <= n ? ' on' : ''}">★</span>`).join('')}</span>`;
const cat = cls => H().catSVG(cls);

/* ---------- Sound: a plucked string (Karplus-Strong), made by the phone ---------- */
let AC = null, master = null;
const pluckCache = {};
function ac() {
  if (!H().settings().sound) return null;
  try {
    if (!AC) { AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createDynamicsCompressor(); master.connect(AC.destination); }
    if (AC.state === 'suspended') AC.resume();
  } catch { return null; }
  return AC;
}
function pluckBuf(m) {
  const c = AC; if (pluckCache[m]) return pluckCache[m];
  const sr = c.sampleRate, f = 440 * Math.pow(2, (m - 69) / 12), len = Math.floor(sr * 2.2), b = c.createBuffer(1, len, sr), d = b.getChannelData(0);
  const P = Math.max(2, Math.round(sr / f)), ring = new Float32Array(P);
  for (let i = 0; i < P; i++) ring[i] = (Math.random() * 2 - 1) * 0.5;
  // soften the attack a little for a nylon sound
  for (let k = 0; k < 2; k++) for (let i = 1; i < P; i++) ring[i] = (ring[i] + ring[i - 1]) / 2;
  let j = 0; const damp = 0.996;
  for (let i = 0; i < len; i++) { const nx = (j + 1) % P; const v = ring[j]; d[i] = v; ring[j] = damp * 0.5 * (v + ring[nx]); j = nx; }
  return (pluckCache[m] = b);
}
function pluck(m, at = 0, vol = 0.8) {
  const c = ac(); if (!c) return;
  if (window.TTMic) TTMic.mute((at + 0.9) * 1000);
  const s = c.createBufferSource(), g = c.createGain();
  s.buffer = pluckBuf(m); g.gain.value = vol;
  s.connect(g); g.connect(master); s.start(c.currentTime + at);
}
function strumSound(chord, up) {
  const ns = chordNotes(chord); (up ? ns.slice().reverse() : ns).forEach((m, i) => pluck(m, i * 0.018, 0.45));
}
function tone(f, dur = 0.12, type = 'sine', vol = 0.16, at = 0, nomute) {
  const c = ac(); if (!c) return;
  if (window.TTMic && !nomute) TTMic.mute((at + dur) * 1000 + 60);
  const t0 = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t0);
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + 0.02);
}
const SFX = {
  tap: () => tone(520, 0.05, 'triangle', 0.08),
  ok: () => { tone(880, 0.1, 'sine', 0.12); tone(1320, 0.16, 'sine', 0.12, 0.08); },
  bad: () => tone(200, 0.2, 'triangle', 0.14),
  click: (hi, at) => tone(hi ? 1760 : 1180, 0.04, 'square', 0.07, at, true),
  fanfare: () => [55, 59, 62, 67].forEach((m, i) => pluck(m, i * 0.12, 0.7)),
};
const latency = () => (AC ? (AC.outputLatency || 0) + (AC.baseLatency || 0) : 0);

/* ---------- The neck on the screen ----------
   Strings stand up and down (thick E on the left), frets go across: the way chord pictures are drawn.
   opts: dots [{s, f, g}] (a finger), mute strings, glow [s, f], tap (tapping plays and calls onTap). */
const FRETS = 5;
function neckSVG(o = {}) {
  const W = 260, Hh = 300, x0 = 35, dx = 38, y0 = 40, dy = 50;
  const sx = s => x0 + (6 - s) * dx, fy = f => y0 + (f - 0.5) * dy;
  let g = `<svg class="neck" viewBox="0 0 ${W} ${Hh}" data-neck="1">`;
  g += `<rect x="${x0 - 14}" y="${y0}" width="${dx * 5 + 28}" height="${dy * FRETS}" rx="6" fill="#c8915a"/>`;
  g += `<rect x="${x0 - 14}" y="${y0 - 6}" width="${dx * 5 + 28}" height="8" rx="3" fill="#f6ecd9"/>`;
  for (let f = 1; f <= FRETS; f++) g += `<line x1="${x0 - 14}" x2="${x0 + dx * 5 + 14}" y1="${y0 + f * dy}" y2="${y0 + f * dy}" stroke="#d9d9d9" stroke-width="3"/>`;
  [3, 5].forEach(f => { g += `<circle cx="${x0 + dx * 2.5}" cy="${fy(f)}" r="6" fill="#f2dfc2" opacity=".8"/>`; });
  for (let s = 6; s >= 1; s--) g += `<line x1="${sx(s)}" x2="${sx(s)}" y1="${y0 - 6}" y2="${y0 + dy * FRETS}" stroke="#eee" stroke-width="${1 + s * 0.45}" class="str" data-s="${s}"/>`;
  for (let s = 6; s >= 1; s--) g += `<text x="${sx(s)}" y="${Hh - 6}" text-anchor="middle" font-size="15" font-weight="900" fill="#6b7083">${SNAME[s]}</text>`;
  (o.mute || []).forEach(s => { g += `<text x="${sx(s)}" y="${y0 - 14}" text-anchor="middle" font-size="18" font-weight="900" fill="#ef4f4f">✕</text>`; });
  (o.openMark || []).forEach(s => { g += `<circle cx="${sx(s)}" cy="${y0 - 20}" r="7" fill="none" stroke="#22b35e" stroke-width="3"/>`; });
  if (o.glow) {
    const [s, f] = o.glow;
    g += f === 0 ? `<circle cx="${sx(s)}" cy="${y0 - 20}" r="14" class="glow"/>` : `<circle cx="${sx(s)}" cy="${fy(f)}" r="17" class="glow"/>`;
    if (f === 0) g += `<line x1="${sx(s)}" x2="${sx(s)}" y1="${y0}" y2="${y0 + dy * FRETS}" class="glowline"/>`;
  }
  (o.dots || []).forEach(d => { g += `<circle cx="${sx(d.s)}" cy="${fy(d.f)}" r="15" fill="${d.ghost ? 'none' : '#2a9d8f'}" stroke="#2a9d8f" stroke-width="3" ${d.ghost ? 'stroke-dasharray="4 3"' : ''}/>${d.g && !d.ghost ? `<text x="${sx(d.s)}" y="${fy(d.f) + 6}" text-anchor="middle" font-size="17" font-weight="900" fill="#fff">${d.g}</text>` : ''}`; });
  (o.fretNums ? range(1, FRETS) : []).forEach(f => { g += `<text x="10" y="${fy(f) + 5}" font-size="13" font-weight="800" fill="#a08a6a">${f}</text>`; });
  return g + '</svg>';
}
// Where on the neck a tap landed: [string, fret] (fret 0 above the first fret).
function neckHit(svg, e) {
  const r = svg.getBoundingClientRect(), vx = (e.clientX - r.left) / r.width * 260, vy = (e.clientY - r.top) / r.height * 300;
  const s = Math.max(1, Math.min(6, 6 - Math.round((vx - 35) / 38)));
  const f = vy < 40 + 50 * 0.35 ? 0 : Math.max(1, Math.min(FRETS, Math.ceil((vy - 40) / 50)));
  return [s, f];
}
function chordSVG(c, small) {
  const C = CHORDS[c];
  const dots = C.f.map((fr, i) => (fr > 0 ? { s: 6 - i, f: fr, g: C.g[i] } : null)).filter(Boolean);
  return `<div class="chord${small ? ' small' : ''}"><b>${c}</b>${neckSVG({ dots, mute: C.f.map((fr, i) => (fr < 0 ? 6 - i : 0)).filter(Boolean), openMark: C.f.map((fr, i) => (fr === 0 ? 6 - i : 0)).filter(Boolean) })}</div>`;
}

/* ---------- A guitar to point at (the parts lesson) ---------- */
const PARTS = [
  { id: 'head', n: { nl: 'kop', en: 'head' }, x: 50, y: 8 },
  { id: 'pegs', n: { nl: 'stemknoppen', en: 'tuning pegs' }, x: 28, y: 11 },
  { id: 'neck', n: { nl: 'hals', en: 'neck' }, x: 50, y: 32 },
  { id: 'frets', n: { nl: 'fretjes', en: 'frets' }, x: 62, y: 26 },
  { id: 'hole', n: { nl: 'klankgat', en: 'sound hole' }, x: 50, y: 66 },
  { id: 'bridge', n: { nl: 'kam', en: 'bridge' }, x: 50, y: 84 },
  { id: 'body', n: { nl: 'klankkast', en: 'body' }, x: 22, y: 78 },
];
function guitarSVG() {
  return `<svg class="guitar" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">
    <rect x="42" y="2" width="16" height="13" rx="3" fill="#7a4a24"/>
    ${[4, 8, 12].map(y => `<circle cx="38" cy="${y}" r="2.4" fill="#d9d2c0"/><circle cx="62" cy="${y}" r="2.4" fill="#d9d2c0"/>`).join('')}
    <rect x="44" y="14" width="12" height="38" fill="#5b3a1e"/>
    ${[19, 24, 28.5, 32.5, 36, 39.5, 42.5, 45.5].map(y => `<line x1="44" x2="56" y1="${y}" y2="${y}" stroke="#ccc" stroke-width=".6"/>`).join('')}
    <path d="M50 46 C30 46 26 54 30 62 C22 66 18 74 22 86 C26 98 74 98 78 86 C82 74 78 66 70 62 C74 54 70 46 50 46 Z" fill="#e3a76a" stroke="#a8693a" stroke-width="1"/>
    <circle cx="50" cy="66" r="7.5" fill="#3a2414"/>
    <rect x="40" y="82" width="20" height="4" rx="1.5" fill="#5b3a1e"/>
    ${[46, 48, 50, 52, 54].map((x, i) => `<line x1="${x - 0.5 + i * 0.25}" x2="${x - 0.5 + i * 0.25}" y1="3" y2="84" stroke="#f3f3f3" stroke-width=".35"/>`).join('')}
    ${PARTS.map(p => `<circle class="spot" data-part="${p.id}" cx="${p.x}" cy="${p.y}" r="6.5"/>`).join('')}
  </svg>`;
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
  $('#gtBack').setAttribute('aria-label', t('back'));
  root.querySelectorAll('[data-quit]').forEach(b => b.setAttribute('aria-label', t('stop')));
}
function open() {
  if (!H().profile() || opened) return;
  opened = true; applyLang();
  hostEl.hidden = false; document.getElementById('app').hidden = true;
  history.pushState({ gt: 1 }, '');
  show('map'); $('#mapScroll').scrollTop = 0;
}
function close() {
  if (!opened) return;
  endLesson(); if (askOv) askOv.done(false);
  opened = false;
  if (window.TTMic) { TTMic.use({}); TTMic.stop(); }
  hostEl.hidden = true; document.getElementById('app').hidden = false;
  H().home();
}
addEventListener('popstate', () => {
  if (!opened) return;
  if (askOv) { history.pushState({ gt: 1 }, ''); askOv.done(false); return; }
  if (cur === 'play' && S && S.lesson) { history.pushState({ gt: 1 }, ''); askQuit(); return; }
  if (cur !== 'map') { history.pushState({ gt: 1 }, ''); endLesson(); show('map'); return; }
  close();
});
$('#gtBack').addEventListener('click', () => { SFX.tap(); if (history.state && history.state.gt) history.back(); else close(); });
root.addEventListener('click', e => {
  if (!e.target.closest('[data-quit]')) return;
  SFX.tap();
  if (cur === 'play' && S && S.lesson) askQuit(); else { endLesson(); show('map'); }
});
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
  const ok = await ask(t('stopQ'), t('stopYes'), t('keepGoing'));
  asking = false;
  if (ok) { endLesson(); show('map'); }
}

/* ---------- The trail of lessons ---------- */
function drawMap() {
  const p = H().profile(); if (!p) { close(); return; }
  $('#gtWho').textContent = p.avatar;
  $('#gtBuddy').innerHTML = `${cat('idle')}<div class="bubble">${esc(say('mapCat', { n: p.name }))}</div>`;
  $('#micBtn').hidden = !(window.TTMic && TTMic.supported());
  drawMic();
  const nowId = (LESSONS.find(l => isOpen(l) && !starsOf(l.id)) || {}).id;
  $('#units').innerHTML = UNITS.map(u => {
    const got = u.lessons.reduce((a, l) => a + starsOf(l.id), 0);
    return `<section class="unit"><div class="uh"><span class="ue">${u.e}</span><div><b>${esc(tr(u.t))}</b><small>${esc(tr(u.sub))}</small></div><span class="us">⭐ ${got}/${u.lessons.length * 3}</span></div>
      ${u.lessons.map(l => {
        const op = isOpen(l), st = starsOf(l.id), now = l.id === nowId;
        return `<button type="button" class="ls${op ? '' : ' locked'}${now ? ' now' : ''}${st ? ' done' : ''}" data-l="${l.id}">
          <span class="le">${op ? l.e : '🔒'}</span><span class="lt">${esc(tr(l.t))}</span>${now ? `<span class="tag">${esc(t('now'))}</span>` : starRow(st)}</button>`;
      }).join('')}</section>`;
  }).join('');
}
$('#units').addEventListener('click', e => {
  const b = e.target.closest('.ls'); if (!b) return;
  const l = byId(b.dataset.l);
  if (!isOpen(l)) { SFX.bad(); $('#gtBuddy .bubble').textContent = t('locked'); return; }
  SFX.tap(); openIntro(l);
});
$('#tunerBtn').addEventListener('click', () => { SFX.tap(); startLesson({ id: 'tuner', e: '🎚️', kind: 'tune', free: true, t: { nl: 'Stemmen', en: 'Tuning' } }); });

/* ---------- The microphone ---------- */
const micWanted = () => !!(data() && data().mic && window.TTMic);
function drawMic() { $('#micState').textContent = t(micWanted() ? 'micOn' : 'micOff'); $('#micBtn').classList.toggle('on', micWanted()); }
$('#micBtn').addEventListener('click', async () => {
  SFX.tap();
  const P = data(); if (!P || !window.TTMic) return;
  if (P.mic) { P.mic = false; TTMic.stop(); H().save(); drawMic(); return; }
  const ok = await TTMic.start();
  if (!ok) { $('#gtBuddy .bubble').textContent = t('micFail'); return; }
  P.mic = true; H().save(); drawMic();
  $('#gtBuddy .bubble').textContent = t('micTip');
});
async function micListen() {
  $('#micDot').hidden = true;
  if (!micWanted()) { if (window.TTMic) TTMic.use({}); return false; }
  const ok = await TTMic.start();
  if (!ok) { data().mic = false; H().save(); return false; }
  if (!S || !S.alive) return false;
  $('#micDot').hidden = false;
  TTMic.use({
    frame: f => { $('#micDot').style.opacity = f.rms > 0.01 && !f.muted ? 1 : 0.4; if (S && S.alive && S.K.frame) S.K.frame(S.items[S.i], f); },
    note: n => { if (S && S.alive && !S.busy && S.K.heard) S.K.heard(S.items[S.i], n.midi); },
    onset: () => { if (S && S.alive && S.K.onset) S.K.onset(S.items[S.i]); },
  });
  return true;
}
function micQuiet() { if (window.TTMic) TTMic.use({}); $('#micDot').hidden = true; }
const usingMic = () => micWanted() && window.TTMic && TTMic.on;
// A heard note matches a place on the neck when its name is the same and it is in about the right octave
// (a phone mic sometimes hears a guitar note an octave off).
const sameNote = (heard, want) => pc(heard) === pc(want) && Math.abs(heard - want) <= 12;

/* ---------- Lesson intro ---------- */
let introLesson = null;
function openIntro(l) {
  introLesson = l;
  $('#introUnit').textContent = `${l.unit.e} ${tr(l.unit.t)}`;
  let pic = '';
  if (l.kind === 'chord') pic = chordSVG(l.chord);
  else if (l.kind === 'fret') pic = neckSVG({ dots: l.pos.filter(p => p[1] > 0).map(([s, f]) => ({ s, f, g: fingerFor(f) })), openMark: l.pos.filter(p => p[1] === 0).map(p => p[0]), fretNums: true });
  else if (l.kind === 'string' || l.kind === 'gseq' || l.kind === 'gecho') pic = neckSVG({});
  else if (l.kind === 'parts') pic = guitarSVG();
  else if (l.kind === 'band') pic = `<div class="chord-row">${[...new Set(barsOf(l).flat())].map(c => chordSVG(c, true)).join('')}</div>`;
  $('#introCard').innerHTML = `<div class="big">${l.e}</div><h2>${esc(tr(l.t))}</h2><div class="pic">${pic}</div><p>${esc(tr(l.intro))}</p>${micWanted() && l.kind !== 'tips' && l.kind !== 'parts' ? `<p class="mic-tip">🎤 ${esc(t('micTip'))}</p>` : ''}${starRow(starsOf(l.id))}`;
  $('#introCat').innerHTML = `${cat('idle')}<div class="bubble">${esc(say('catGo'))}</div>`;
  show('intro');
}
$('#goBtn').addEventListener('click', () => { SFX.tap(); if (introLesson) startLesson(introLesson); });

/* ---------- Running a lesson (the same way as the piano) ---------- */
let S = null;
function endLesson() {
  if (S) { S.alive = false; S.timers.forEach(clearTimeout); }
  S = null; micQuiet();
}
function startLesson(l) {
  endLesson();
  const K = KINDS[l.kind];
  S = { lesson: l, K, items: K.items(l), i: 0, mistakes: 0, firstTry: 0, miss: false, alive: true, timers: [], start: Date.now(), busy: false, hits: 0, beats: 0 };
  $('#pLabel').textContent = l.e;
  show('play');
  micListen().then(() => { if (S && S.alive && S.K.micReady) S.K.micReady(S.items[S.i]); });
  runItem();
}
function later(fn, ms) { const me = S; const id = setTimeout(() => { if (S === me && me.alive) fn(); }, ms); S.timers.push(id); }
function progress() { const n = S.items.length; $('#pBar').style.width = `${Math.round((S.i / n) * 100)}%`; $('#pCount').textContent = `${Math.min(S.i + 1, n)}/${n}`; }
function say1(text, mood) { $('#pSay').textContent = text; $('#pCat').innerHTML = cat(mood || 'idle'); }
function choices(list) { $('#pChoices').innerHTML = list.map(c => `<button type="button" class="ch ${c.cls || ''}" data-v="${esc(c.v)}">${c.html}</button>`).join(''); }
$('#pChoices').addEventListener('click', e => {
  const b = e.target.closest('.ch'); if (!b || b.disabled || !S || !S.alive) return;
  if (b.dataset.v === 'listen') { if (S.busy) return; SFX.tap(); if (S.K.replay) S.K.replay(S.items[S.i]); return; }
  if (S.busy && !b.classList.contains('free')) return;
  if (S.K.choose) S.K.choose(S.items[S.i], b.dataset.v, b);
});
$('#pShow').addEventListener('pointerdown', e => {
  if (!S || !S.alive) return;
  const svg = e.target.closest('[data-neck]');
  if (svg && S.K.tap && !S.busy) { e.preventDefault(); const [s, f] = neckHit(svg, e); S.K.tap(S.items[S.i], s, f); return; }
  const sp = e.target.closest('.spot');
  if (sp && S.K.spot && !S.busy) { e.preventDefault(); S.K.spot(S.items[S.i], sp.dataset.part, sp); return; }
  const pad = e.target.closest('.strum-pad');
  if (pad && S.K.strumTap) { e.preventDefault(); pad.classList.add('hit'); setTimeout(() => pad.classList.remove('hit'), 120); S.K.strumTap(S.items[S.i]); }
});
function runItem() {
  if (!S || !S.alive) return;
  progress();
  S.miss = false; S.busy = false;
  $('#pShow').innerHTML = ''; $('#pChoices').innerHTML = '';
  S.K.show(S.items[S.i]);
}
function good(el) {
  if (!S.miss) S.firstTry++;
  S.busy = true;
  if (el) el.classList.add('right');
  say1(say('catGood'), 'jump');
  later(() => SFX.ok(), 150);
  later(() => { S.i++; if (S.i >= S.items.length) finish(); else runItem(); }, 1000);
}
function bad(hint, el) {
  S.mistakes++; S.miss = true;
  SFX.bad();
  if (el) { el.classList.add('wrong'); el.disabled = true; }
  if (hint) say1(hint, 'idle');
}
function finish() {
  const me = S, l = me.lesson; me.alive = false; me.timers.forEach(clearTimeout); micQuiet();
  if (l.free) { S = null; show('map'); return; }
  const timed = l.kind === 'strum' || l.kind === 'band';
  const frac = timed ? me.hits / Math.max(1, me.beats) : 0;
  const stars = l.kind === 'tips' ? 3 : timed ? (frac >= 0.85 ? 3 : frac >= 0.6 ? 2 : 1) : me.mistakes === 0 ? 3 : me.mistakes <= 2 ? 2 : 1;
  const P = data(), old = P.stars[l.id] || 0;
  if (stars > old) P.stars[l.id] = stars;
  const secs = Math.round((Date.now() - me.start) / 1000);
  const got = H().reward({ mixed: !!l.song, firstTry: timed ? Math.round(frac * 10) : me.firstTry, wrongs: timed ? (frac >= 0.85 ? 0 : 1) : me.mistakes, secs });
  H().save();
  $('#resCat').innerHTML = `<div class="bubble">${esc(say(stars === 3 ? 'done3' : stars === 2 ? 'done2' : 'done1'))}</div>${cat('jump')}`;
  $('#resStars').innerHTML = `<div class="le">${l.e} ${esc(tr(l.t))}</div>${starRow(stars)}`;
  $('#resStats').innerHTML = `<div><b>+${got.xp}</b><small>${esc(t('xp'))}</small></div>`
    + (timed ? `<div><b>${Math.round(frac * 100)}%</b><small>${esc(t('onBeat'))}</small></div>` : `<div><b>${me.mistakes}</b><small>${esc(t('mistakes'))}</small></div>`)
    + `<div><b>${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}</b><small>${esc(t('time'))}</small></div>`;
  $('#resNew').innerHTML = got.fresh.map(x => `<div class="new-tr"><span class="e">${x.e}</span><div><small>${esc(t('newTrophy'))}</small><b>${esc(x.n)}</b><small>${esc(x.d)}</small></div></div>`).join('');
  const nx = LESSONS[LESSONS.indexOf(l) + 1];
  $('#nextBtn').hidden = !nx;
  $('#nextBtn').onclick = () => { SFX.tap(); openIntro(nx); };
  $('#againBtn').onclick = () => { SFX.tap(); startLesson(l); };
  $('#mapBtn').onclick = () => { SFX.tap(); show('map'); };
  S = null;
  show('done');
  SFX.fanfare();
}

// Plays places on the neck one after the other, glowing on the neck.
async function playPlaces(ps, gap = 650) {
  const me = S;
  for (const p of ps) {
    if (S !== me || !me.alive) return;
    pluck(midiOf(p)); const holder = $('#pShow .neck-box'); if (holder) holder.innerHTML = neckSVG({ glow: p, fretNums: true });
    await sleep(gap);
  }
  const holder = $('#pShow .neck-box'); if (holder && S === me) holder.innerHTML = neckSVG({ fretNums: true });
}
const posLabel = p => `${letter(midiOf(p))}`;
function placeStrip(ps, at, hide) {
  return `<div class="strip big">${ps.map((p, i) => {
    const h = hide && i >= at, m = midiOf(p);
    return `<span class="nb${i < at ? ' done' : ''}${i === at ? ' cur' : ''}${h ? ' q' : ''}" style="--c:${h ? '#cbbfa8' : COLOR[pc(m)] || '#555'}">${h ? '?' : posLabel(p)}${h ? '' : `<sub class="tab">${p[0]}·${p[1]}</sub>`}</span>`;
  }).join('')}</div>`;
}

/* ---------- Kinds of exercise ---------- */
const KINDS = {
  /* Point at the parts of the guitar. */
  parts: {
    items: () => shuffle(PARTS).map(p => ({ p })),
    show(it) { say1(t('whereIs', { p: tr(it.p.n) })); $('#pShow').innerHTML = `<div class="guitar-box">${guitarSVG()}</div>`; },
    spot(it, id, el) { if (id === it.p.id) { el.classList.add('ok'); good(); } else { el.classList.add('no'); setTimeout(() => el.classList.remove('no'), 500); bad(null); } },
  },
  /* Steps to do, each with "Done it!". */
  tips: {
    items: l => l.tips.map(x => ({ x })),
    show(it) {
      say1(tr(it.x));
      $('#pShow').innerHTML = `<div class="tip-card"><span>${it.x.e}</span><p>${esc(tr(it.x))}</p></div>`;
      choices([{ v: 'ok', html: `✓ ${esc(t('done'))}` }]);
    },
    choose(it, v, b) { good(b); },
  },
  /* Tap (or play) the string with this name. */
  string: {
    items: l => { let last = 0; return range(1, l.n).map(() => { let s; do s = 1 + rnd(6); while (s === last); last = s; return { s }; }); },
    show(it) {
      const mic = usingMic() && !S.lesson.tap;
      say1(t(mic ? 'pluckString' : 'tapString', { s: sLabel(it.s) }));
      $('#pShow').innerHTML = `<div class="big-note" style="--c:${COLOR[pc(OPEN[it.s])]}">${SNAME[it.s]}<small>${it.s === 6 ? '⬤' : it.s === 1 ? '·' : ''}</small></div><div class="neck-box">${neckSVG({})}</div>`;
    },
    tap(it, s) { pluck(OPEN[s]); this.check(it, s); },
    heard(it, m) { if (S.lesson.tap) return; const s = [6, 5, 4, 3, 2, 1].find(x => sameNote(m, OPEN[x]) && Math.abs(m - OPEN[x]) <= 2) || [6, 5, 4, 3, 2, 1].find(x => sameNote(m, OPEN[x])); if (s) this.check(it, s); },
    check(it, s) {
      const nb = $('#pShow .neck-box');
      if (s === it.s) { if (nb) nb.innerHTML = neckSVG({ glow: [s, 0] }); return good(); }
      bad(t('stringHint'));
      if (S.miss && nb) { nb.innerHTML = neckSVG({ glow: [it.s, 0] }); later(() => { const n2 = $('#pShow .neck-box'); if (n2) n2.innerHTML = neckSVG({}); }, 1200); }
    },
  },
  /* Play a note at a place on the neck. */
  fret: {
    items: l => { let last = null; return range(1, l.n).map(() => { let p; do p = pick(l.pos); while (p === last); last = p; return { p }; }); },
    show(it) {
      const [s, f] = it.p, m = midiOf(it.p);
      say1(t('playNote', { n: letter(m) }));
      $('#pShow').innerHTML = `<div class="big-note" style="--c:${COLOR[pc(m)]}">${letter(m)}</div><div class="neck-box">${neckSVG({ dots: f ? [{ s, f, g: fingerFor(f), ghost: S.i >= S.items.length / 2 }] : [], openMark: f ? [] : [s], fretNums: true })}</div>
        <p class="hint-line">${esc(f ? t('fretHint', { s: sLabel(s), f, g: fingerFor(f) }) : t('openHint', { s: sLabel(s) }))}</p>`;
    },
    tap(it, s, f) { pluck(OPEN[s] + f); this.check(it, OPEN[s] + f); },
    heard(it, m) { this.check(it, m); },
    check(it, m) {
      if (m === midiOf(it.p) || (usingMic() && sameNote(m, midiOf(it.p)))) return good();
      bad(null);
      const nb = $('#pShow .neck-box'); if (nb) nb.innerHTML = neckSVG({ glow: it.p, fretNums: true });
    },
  },
  /* Play places on the neck in order. */
  gseq: {
    items: l => l.seqs.map(ps => ({ ps })),
    show(it) {
      it.j = 0; say1(t('playThese'));
      this.draw(it);
      if (S.lesson.song) choices([{ v: 'listen', html: `🔊 ${esc(t('listen'))}`, cls: 'small wide' }]);
    },
    draw(it) {
      const p = it.ps[it.j];
      $('#pShow').innerHTML = placeStrip(it.ps, it.j) + `<div class="neck-box">${neckSVG({ glow: p, fretNums: true, dots: p && p[1] ? [{ s: p[0], f: p[1], g: fingerFor(p[1]) }] : [] })}</div>`;
    },
    async replay(it) { S.busy = true; await playPlaces(it.ps, 520); if (S) { S.busy = false; this.draw(it); } },
    tap(it, s, f) { pluck(OPEN[s] + f); this.check(it, OPEN[s] + f); },
    heard(it, m) { this.check(it, m); },
    check(it, m) {
      const want = midiOf(it.ps[it.j]);
      if (m === want || (usingMic() && sameNote(m, want))) { it.j++; if (it.j >= it.ps.length) { this.draw(it); return good(); } this.draw(it); return; }
      S.mistakes++; S.miss = true; SFX.bad();
    },
  },
  /* Listen to open strings, then play them back. */
  gecho: {
    items: l => range(1, l.n).map(i => { const len = i <= 2 ? 2 : 3, ps = []; for (let k = 0; k < len; k++) { let s; do s = 1 + rnd(6); while (ps.length && s === ps[ps.length - 1][0]); ps.push([s, 0]); } return { ps }; }),
    show(it) { choices([{ v: 'listen', html: `🔊 ${esc(t('listenAgain'))}`, cls: 'small wide' }]); this.replay(it); },
    async replay(it) {
      S.busy = true; it.j = 0; say1(t('watch'));
      $('#pShow').innerHTML = placeStrip(it.ps, 0, true) + `<div class="neck-box">${neckSVG({})}</div>`;
      await sleep(400); await playPlaces(it.ps, 800);
      if (!S || !S.alive) return;
      S.busy = false; say1(t('yourTurn'));
    },
    tap(it, s) { pluck(OPEN[s]); this.check(it, OPEN[s]); },
    heard(it, m) { this.check(it, m); },
    check(it, m) {
      const want = midiOf(it.ps[it.j]);
      if (m === want || (usingMic() && sameNote(m, want))) {
        it.j++; $('#pShow').innerHTML = placeStrip(it.ps, it.j, true) + `<div class="neck-box">${neckSVG({})}</div>`;
        if (it.j >= it.ps.length) good();
        return;
      }
      bad(t('stringHint')); S.busy = true; later(() => this.replay(it), 800);
    },
  },
  /* A chord: first put the fingers in place (tap the dots), then strum it. */
  chord: {
    items: l => range(1, l.n).map(i => ({ c: l.chord, place: i === 1 })),
    show(it) {
      const C = CHORDS[it.c];
      it.need = C.f.map((fr, i) => (fr > 0 ? { s: 6 - i, f: fr, g: C.g[i] } : null)).filter(Boolean);
      it.got = []; it.fails = 0;
      if (it.place && it.need.length) { say1(t('placeFingers')); this.drawPlace(it); }
      else this.strumStep(it);
    },
    drawPlace(it) {
      const dots = it.need.map(d => (it.got.includes(d) ? d : { ...d, ghost: true }));
      $('#pShow').innerHTML = `<div class="chord-name">${it.c} <small>${esc(tr(CHORDS[it.c].n))}</small></div><div class="neck-box">${neckSVG({ dots, fretNums: true, mute: CHORDS[it.c].f.map((fr, i) => (fr < 0 ? 6 - i : 0)).filter(Boolean) })}</div>`;
    },
    tap(it, s, f) {
      if (it.strum) { return; }
      const d = it.need.find(x => x.s === s && x.f === f && !it.got.includes(x));
      if (!d) { bad(t('wrongDot')); return; }
      it.got.push(d); pluck(OPEN[s] + f); this.drawPlace(it);
      if (it.got.length === it.need.length) later(() => this.strumStep(it), 500);
    },
    strumStep(it) {
      it.strum = true;
      say1(t('strumNow'));
      $('#pShow').innerHTML = `${chordSVG(it.c)}<div class="strum-pad"><span>${esc(t('strumBtn'))}</span></div>`;
      if (usingMic()) $('#pShow .strum-pad').classList.add('listening');
    },
    strumTap(it) { if (!it.strum || S.busy) return; strumSound(it.c); if (!usingMic()) good(); },
    onset(it) {
      if (!it.strum || S.busy) return;
      S.busy = true;
      // listen for a moment after the strum, then compare the notes that sound with the chord's notes
      const acc = new Float32Array(12); let n = 0;
      const tick = () => { const c = TTMic.chroma(); c.forEach((v, k) => { acc[k] += v; }); n++; };
      // (chance alone gives about 0.25 for a 3-note chord; a well-played chord gives 0.4 or more)
      [250, 350, 450, 550].forEach(ms => later(tick, ms));
      later(() => {
        const want = chordPcs(it.c), score = want.reduce((a, k) => a + acc[k], 0) / Math.max(1, n);
        if (score >= 0.33 || it.fails >= 3) { S.busy = false; say1(t('chordOk', { c: it.c })); good(); return; }
        it.fails++; S.mistakes++; S.miss = true; S.busy = false; say1(t('chordAlmost'));
      }, 600);
    },
  },
  /* Strum patterns on the beat (D = down on the beat, U = up between the beats, - = rest). */
  strum: {
    items: l => l.pats.map(p => {
      const toks = p.split(' '), onsets = [], arrows = [];
      toks.forEach((tk, b) => { if (tk === '-') { arrows.push({ b, x: '' }); return; } [...tk].forEach((ch, k) => { onsets.push(b + k * 0.5); arrows.push({ b: b + k * 0.5, x: ch === 'D' ? '↓' : '↑' }); }); });
      return { onsets, arrows, len: toks.length };
    }),
    show(it) {
      say1(t('strumTap'));
      $('#pShow').innerHTML = `<div class="arrows-row">${it.arrows.map(a => `<span data-b="${a.b}">${a.x || '·'}</span>`).join('')}</div><div class="strum-pad"><span>${esc(t('strumBtn'))}</span></div>`;
      choices([{ v: 'go', html: `▶️ ${esc(t('start'))}`, cls: 'small' }]);
    },
    choose(it, v) { if (v === 'go') timedRun(it, it.onsets, it.len, S.lesson.bpm, b => { const el = $(`.arrows-row [data-b="${b}"]`); root.querySelectorAll('.arrows-row .now').forEach(x => x.classList.remove('now')); if (el) el.classList.add('now'); }); },
    strumTap(it) { strumSound('Em'); if (it.taps) it.taps.push(performance.now()); },
    onset(it) { if (it.taps) it.taps.push(performance.now() - 60); },
  },
  /* Strum along: one strum at the start of each chord, the cat plays the tune (songs) or clicks. */
  band: {
    items: l => [{ bars: barsOf(l), song: l.song ? SONGS[l.song] : null }],
    show(it) {
      it.seq = []; it.bars.forEach((bar, bi) => bar.forEach((c, k) => it.seq.push({ c, at: bi * 4 + k * (4 / bar.length) })));
      it.onsets = it.seq.filter((x, i) => i === 0 || x.c !== it.seq[i - 1].c || x.at % 4 === 0).map(x => x.at);
      it.len = it.bars.length * 4;
      say1(t(usingMic() ? 'bandMicHint' : 'bandHint'));
      this.draw(it, -1);
      choices([...(it.song ? [{ v: 'listen', html: `🔊 ${esc(t('listen'))}`, cls: 'small' }] : []), { v: 'go', html: `▶️ ${esc(t('start'))}`, cls: 'small' }]);
    },
    draw(it, beat) {
      const k = it.seq.reduce((a, x, i) => (x.at <= beat ? i : a), 0), curC = it.seq[k].c, nextC = (it.seq.slice(k + 1).find(x => x.c !== curC) || {}).c;
      $('#pShow').innerHTML = `<div class="band"><div class="now-chord">${chordSVG(curC)}</div>${nextC ? `<div class="next-chord"><small>→</small>${chordSVG(nextC, true)}</div>` : ''}</div>
        <div class="bars">${it.bars.map((bar, bi) => `<span class="${Math.floor(beat / 4) === bi ? 'on' : ''}">${bar.join(' ')}</span>`).join('')}</div>
        <div class="beats">${range(0, 3).map(b => `<i class="${beat >= 0 && Math.floor(beat) % 4 === b ? 'now' : ''}"></i>`).join('')}</div>
        <div class="strum-pad"><span>${esc(t('strumBtn'))}</span></div>`;
    },
    async replay(it) {
      if (!it.song || S.busy) return;
      S.busy = true; const me = S, spb = 60 / S.lesson.bpm;
      let x = 0; it.song.mel.forEach(n => { pluck(n.m, x * spb + 0.05, 0.6); x += n.d; });
      it.seq.forEach(s => later(() => strumSound(s.c), (s.at * spb + 0.05) * 1000));
      for (let b = 0; b < it.len; b++) { if (S !== me) return; this.draw(it, b); await sleep(spb * 1000); }
      if (S === me) { S.busy = false; this.draw(it, -1); }
    },
    choose(it, v) {
      if (v !== 'go') return;
      const spb = 60 / S.lesson.bpm, mic = usingMic();
      // with the mic on the tune isn't played (the mic would hear it); without, the cat plays along
      if (it.song && !mic) { let x = 0; it.song.mel.forEach(n => { pluck(n.m, (0.25 + 4 * spb) + x * spb, 0.45); x += n.d; }); }
      timedRun(it, it.onsets, it.len, S.lesson.bpm, b => this.draw(it, b), mic);
    },
    strumTap(it) {
      const k = it.curBeat == null ? 0 : it.seq.reduce((a, x, i) => (x.at <= it.curBeat + 0.4 ? i : a), 0);
      strumSound(it.seq[k].c); if (it.taps) it.taps.push(performance.now());
    },
    onset(it) { if (it.taps) it.taps.push(performance.now() - 60); },
  },
  /* The tuner: string by string, 6 to 1. */
  tune: {
    items: () => [6, 5, 4, 3, 2, 1].map(s => ({ s })),
    show(it) {
      it.okFor = 0;
      say1(usingMic() ? t('tuneHint') : t('tuneNoMic'));
      $('#pShow').innerHTML = `<div class="big-note" style="--c:${COLOR[pc(OPEN[it.s])]}">${SNAME[it.s]}<small> ${it.s}</small></div>
        <div class="tuner"><div class="scale"><i></i><i></i><i class="mid"></i><i></i><i></i></div><div class="needle" id="needle"></div></div>
        <p class="hint-line" id="tuneMsg"></p>`;
      choices([{ v: 'ref', html: `🔊 ${esc(t('playRef'))}`, cls: 'small free' }, { v: 'next', html: `${esc(usingMic() ? t('tuneSkip') : t('next2'))} ›`, cls: 'small free' }]);
    },
    micReady(it) { if (it && S.K === this) say1(t('tuneHint')); },
    choose(it, v) {
      if (v === 'ref') { pluck(OPEN[it.s], 0, 1); return; }
      if (v === 'next') { S.i++; if (S.i >= S.items.length) finish(); else runItem(); }
    },
    frame(it, f) {
      if (!it || S.busy || f.muted || !f.freq || f.clarity < 0.85) return;
      // the cents from the string's own note (the nearest octave of it)
      let cents = 1200 * Math.log2(f.freq / (440 * Math.pow(2, (OPEN[it.s] - 69) / 12)));
      while (cents > 600) cents -= 1200; while (cents < -600) cents += 1200;
      const n = $('#needle'), msg = $('#tuneMsg'); if (!n) return;
      const c = Math.max(-50, Math.min(50, cents));
      n.style.left = `${50 + c}%`;
      const okNow = Math.abs(cents) <= 8;
      n.classList.toggle('ok', okNow);
      msg.textContent = okNow ? t('tuneOk') : cents < 0 ? t('tuneLow') : t('tuneHigh');
      it.okFor = okNow ? it.okFor + 1 : 0;
      if (it.okFor >= 12) good();
    },
  },
};

/* ---------- Strumming in time ----------
   The metronome counts in 4 beats, then the kid strums (on the screen or on the guitar).
   A strum counts when it falls close to where it should (a bit more room after than before). */
async function timedRun(it, onsets, len, bpm, onBeat, silentClicks) {
  if (S.busy) return;
  S.busy = true; $('#pChoices').innerHTML = '';
  const me = S, spb = 60 / bpm, lead = 0.25;
  ac();
  for (let b = 0; b < 4 + len; b++) if (!silentClicks || b < 4) SFX.click(b % 4 === 0, lead + b * spb);
  const t0 = performance.now() + (lead + 4 * spb) * 1000 + latency() * 1000;
  it.taps = [];
  say1(t('countIn'));
  for (let b = 0; b < 4; b++) later(() => { $('#pSay').textContent = `${t('countIn')} ${4 - b}`; }, (lead + b * spb) * 1000);
  for (let b = 0; b < len * 2; b++) later(() => { it.curBeat = b / 2; onBeat(b / 2); }, (lead + (4 + b / 2) * spb) * 1000);
  await sleep((lead + (4 + len) * spb + 0.4) * 1000);
  if (S !== me || !me.alive) return;
  const taps = it.taps.map(x => (x - t0) / 1000 / spb); it.taps = null; it.curBeat = null;
  const used = new Set(); let hits = 0;
  onsets.forEach(o => {
    let best = -1, bd = 9;
    taps.forEach((x, k) => { const d = x - o; if (!used.has(k) && d > -0.3 && d < 0.45 && Math.abs(d) < bd) { bd = Math.abs(d); best = k; } });
    if (best >= 0) { used.add(best); hits++; }
  });
  const extra = Math.max(0, taps.filter(x => x > -0.5 && x < len).length - used.size);
  hits = Math.max(0, hits - Math.floor(extra / 3));
  S.hits += hits; S.beats += onsets.length;
  S.busy = false;
  if (hits >= onsets.length - 1) good();
  else {
    S.mistakes++; S.miss = true;
    say1(lang() === 'nl' ? `${hits} van de ${onsets.length} op tijd. Nog een keer?` : `${hits} of ${onsets.length} on time. Again?`, 'idle');
    choices([{ v: 'go', html: `▶️ ${esc(t('start'))}`, cls: 'small' }, { v: 'skip', html: `${esc(t('next2').split(' ')[0])} ›`, cls: 'small' }]);
    const K = S.K, orig = K.choose;
    S.K = Object.assign(Object.create(K), { choose(item, v, b) { if (v === 'skip') { S.K = K; S.i++; if (S.i >= S.items.length) finish(); else runItem(); } else { S.K = K; orig.call(K, item, v, b); } } });
  }
}

/* ---------- For the parent view and the trophies ---------- */
function report(p) {
  const P = H().gitaar(p), n = Object.keys(P.stars).length; if (!n) return '';
  const nl = lang() === 'nl';
  return `<p class="label">🎸 ${nl ? 'Gitaar' : 'Guitar'}</p><div class="pp-list">${UNITS.map(u => {
    const got = u.lessons.filter(l => P.stars[l.id]).length; if (!got) return '';
    return `<div>${u.e} ${esc(tr(u.t))}<span>${got}/${u.lessons.length} · ⭐ ${u.lessons.reduce((a, l) => a + (P.stars[l.id] || 0), 0)}</span></div>`;
  }).join('')}</div>`;
}
function stats(p) {
  const P = H().gitaar(p), ids = Object.keys(P.stars).filter(id => P.stars[id] > 0);
  return { lessons: ids.length, chords: ids.filter(id => id.startsWith('ch-')).length, songs: ids.filter(id => id.startsWith('song-')).length };
}
function card() {
  const p = H().profile(); if (!p) return null;
  const P = H().gitaar(p);
  return { done: LESSONS.filter(l => P.stars[l.id]).length, total: LESSONS.length, stars: Object.values(P.stars).reduce((a, b) => a + b, 0), maxStars: LESSONS.length * 3 };
}

window.Gitaar = { open, close, report, stats, card, LESSONS, CHORDS };
window.GT_DEBUG = { S: () => S, start: id => startLesson(byId(id)), neckHit };
})();
