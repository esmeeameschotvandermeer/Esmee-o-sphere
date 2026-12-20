/* Unolinguo: a language practice app for kids, with subject paths, 10 difficulty levels,
   a cat companion, stars, trophies and a parent view.
   Everything is stored in this browser (localStorage), there is no account and no limit. */
(() => {
  'use strict';

  const PATHS = window.TT_PATHS;
  const KEY = 'taaltuin-v1';            // kept from the first version so profiles and settings stay
  const APP = 'Unolinguo';
  const LEVELS = 8;                     // levels on one trail; the last one is the boss level
  const MAXD = 10;                      // difficulty levels per path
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
    nl: ['é', 'ë', 'ï', 'ó'], en: [],
    fr: ['é', 'è', 'ê', 'à', 'ç', 'ù', 'ô', 'î', 'œ', "'"],
    de: ['ä', 'ö', 'ü', 'ß'],
    es: ['á', 'é', 'í', 'ó', 'ú', 'ñ', '¿', '¡'],
    el: [], ja: [],
  };
  const ARTICLES = ['ο', 'η', 'το', 'τα', 'οι', 'o', 'i', 'ta', 'oi', 'the', 'a', 'an', 'to', 'le', 'la', 'les', "l'", 'un', 'une',
    'der', 'die', 'das', 'ein', 'eine', 'el', 'los', 'las', 'una', 'uno', 'de', 'het', 'een'];

  // How each difficulty level plays. Higher = more words, longer sentences, more typing and listening,
  // more answer options, fewer pictures and (for Greek and Japanese) no latin letters until the answer.
  const DIFF = [null,
    { tiers: [], sent: [], w: { pickPic: 3, toTarget: 2, toNative: 3 }, choices: 3, len: 8, pics: true, rom: true },
    { tiers: [1], sent: ['buildNative'], w: { pickPic: 1, toTarget: 3, toNative: 2, listen: 2 }, choices: 4, len: 10, pics: true, rom: true },
    { tiers: [1], sent: ['buildNative', 'buildTarget'], w: { pickPic: 1, toTarget: 3, toNative: 2, listen: 2 }, choices: 4, len: 10, pics: true, rom: true },
    { tiers: [1, 2], sent: ['buildNative', 'buildTarget'], w: { toTarget: 2, toNative: 1, listen: 2, type: 2 }, choices: 4, len: 11, pics: true, rom: true },
    { tiers: [1, 2], sent: ['buildTarget', 'buildListen', 'buildNative'], w: { toTarget: 2, toNative: 1, listen: 2, type: 3 }, choices: 5, len: 12, pics: true, rom: true },
    { tiers: [2], sent: ['buildTarget', 'buildListen'], w: { toTarget: 1, toNative: 1, listen: 2, type: 3 }, choices: 5, len: 12, pics: false, rom: true },
    { tiers: [2, 3], sent: ['buildTarget', 'buildListen'], w: { toTarget: 1, listen: 2, type: 3 }, choices: 5, len: 13, pics: false, rom: false },
    { tiers: [2, 3], sent: ['buildTarget', 'buildListen', 'typeSentence'], w: { toTarget: 1, listen: 3, type: 3 }, choices: 6, len: 13, pics: false, rom: false },
    { tiers: [3], sent: ['buildTarget', 'buildListen', 'typeSentence'], w: { listen: 2, type: 4, toTarget: 1 }, choices: 6, len: 14, pics: false, rom: false, extra: 5 },
    { tiers: [1, 2, 3], sent: ['buildListen', 'typeSentence', 'buildTarget'], w: { listen: 2, type: 4, toTarget: 1 }, choices: 6, len: 15, pics: false, rom: false, extra: 6 },
  ];

  // ---------- the cat ----------
  const CATS = {
    ginger: { body: '#f4a261', dark: '#c9752a', belly: '#fde7cf', stripes: true, name: { nl: 'Rood', en: 'Ginger' } },
    tabby: { body: '#b08968', dark: '#6f4a2f', belly: '#ede0d4', stripes: true, name: { nl: 'Cyperse', en: 'Tabby' } },
    grey: { body: '#9aa5b1', dark: '#66717d', belly: '#e4e7eb', stripes: true, name: { nl: 'Grijs', en: 'Grey' } },
    black: { body: '#3b3b4a', dark: '#1f1f29', belly: '#57576a', name: { nl: 'Zwart', en: 'Black' } },
    white: { body: '#f7f3ec', dark: '#d8cfc2', belly: '#ffffff', name: { nl: 'Wit', en: 'White' } },
    calico: { body: '#f7f3ec', dark: '#d8cfc2', belly: '#ffffff', patches: true, name: { nl: 'Lapjeskat', en: 'Calico' } },
  };
  // Outfits the cat earns for every path finished at some difficulty.
  const OUTFITS = [
    { id: 'bow', need: 1, e: '🎀', n: { nl: 'een strik', en: 'a bow tie' } },
    { id: 'scarf', need: 3, e: '🧣', n: { nl: 'een sjaal', en: 'a scarf' } },
    { id: 'hat', need: 6, e: '🎩', n: { nl: 'een hoedje', en: 'a hat' } },
    { id: 'glasses', need: 10, e: '👓', n: { nl: 'een bril', en: 'glasses' } },
    { id: 'cape', need: 20, e: '🦸', n: { nl: 'een cape', en: 'a cape' } },
    { id: 'crown', need: 35, e: '👑', n: { nl: 'een kroon', en: 'a crown' } },
  ];

  function catSVG(cat, outfits, cls) {
    const c = CATS[(cat && cat.color) || 'ginger'] || CATS.ginger;
    const has = (id) => outfits && outfits.includes(id);
    const B = c.body, D = c.dark;
    return `<svg class="cat ${cls || ''}" viewBox="0 0 140 124" aria-hidden="true">
      ${has('cape') ? `<path d="M80 74 C60 70 34 80 28 112 L70 104 Z" fill="#e63946"/>` : ''}
      <g class="cat-tail"><path d="M40 92 C16 92 10 66 24 52" stroke="${B}" stroke-width="10" fill="none" stroke-linecap="round"/>
        ${c.stripes ? `<path d="M17 66 l8 2 M15 78 l9 -1" stroke="${D}" stroke-width="3" stroke-linecap="round"/>` : ''}</g>
      <g class="cat-legs">
        <rect class="leg leg-b" x="44" y="94" width="11" height="22" rx="5.5" fill="${D}"/>
        <rect class="leg leg-a" x="58" y="96" width="11" height="21" rx="5.5" fill="${B}"/>
        <rect class="leg leg-b" x="80" y="94" width="11" height="22" rx="5.5" fill="${D}"/>
        <rect class="leg leg-a" x="94" y="96" width="11" height="21" rx="5.5" fill="${B}"/>
      </g>
      <g class="cat-body">
        <ellipse cx="72" cy="88" rx="36" ry="21" fill="${B}"/>
        <ellipse cx="82" cy="95" rx="17" ry="10" fill="${c.belly}"/>
        ${c.stripes ? `<path d="M56 70 q4 8 0 16 M66 68 q4 9 0 18 M46 76 q3 6 0 12" stroke="${D}" stroke-width="4" fill="none" stroke-linecap="round"/>` : ''}
        ${c.patches ? `<ellipse cx="54" cy="84" rx="12" ry="9" fill="#e9963f"/><ellipse cx="74" cy="76" rx="8" ry="6" fill="#3b3b4a"/>` : ''}
      </g>
      <g class="cat-head">
        <path d="M80 46 L82 14 L102 34 Z" fill="${B}"/><path d="M110 33 L128 14 L128 48 Z" fill="${B}"/>
        <path d="M85 40 L86 22 L97 33 Z" fill="#f4b6c2"/><path d="M113 34 L124 23 L124 42 Z" fill="#f4b6c2"/>
        <circle cx="104" cy="58" r="29" fill="${B}"/>
        ${c.patches ? `<path d="M80 50 C84 34 100 30 104 32 C98 42 92 48 80 50 Z" fill="#e9963f"/><path d="M114 32 C124 36 132 46 132 54 C124 50 116 44 114 32 Z" fill="#3b3b4a"/>` : ''}
        ${c.stripes ? `<path d="M98 32 l2 9 M106 31 l0 10 M114 33 l-2 9" stroke="${D}" stroke-width="3.5" stroke-linecap="round"/>` : ''}
        <ellipse cx="111" cy="70" rx="15" ry="11" fill="${c.belly}" opacity=".85"/>
        <g class="cat-eyes"><ellipse cx="94" cy="57" rx="4.6" ry="6" fill="#2d3142"/><ellipse cx="116" cy="57" rx="4.6" ry="6" fill="#2d3142"/>
          <circle cx="95.6" cy="54.6" r="1.6" fill="#fff"/><circle cx="117.6" cy="54.6" r="1.6" fill="#fff"/></g>
        <circle cx="87" cy="68" r="4" fill="#f4a3b4" opacity=".6"/><circle cx="123" cy="68" r="4" fill="#f4a3b4" opacity=".6"/>
        <path d="M102 65 h6 l-3 4 z" fill="#e5738a"/>
        <path d="M105 69 q-3 5 -7 3 M105 69 q3 5 7 3" stroke="#2d3142" stroke-width="1.8" fill="none" stroke-linecap="round"/>
        <path d="M82 66 h-12 M83 71 l-11 3 M127 66 h12 M126 71 l11 3" stroke="${c.body === '#3b3b4a' ? '#bbb' : '#6b6b6b'}" stroke-width="1.2" stroke-linecap="round"/>
        ${has('glasses') ? `<g fill="none" stroke="#2d3142" stroke-width="2.4"><circle cx="94" cy="57" r="8.5"/><circle cx="116" cy="57" r="8.5"/><path d="M102.5 57 h5"/></g>` : ''}
        ${has('crown') ? `<path d="M88 30 L92 14 L99 24 L105 10 L111 24 L118 14 L121 30 Z" fill="#ffc300" stroke="#e09f00" stroke-width="2" stroke-linejoin="round"/><circle cx="105" cy="22" r="2.4" fill="#e63946"/>`
          : has('hat') ? `<path d="M92 32 L118 30 L104 2 Z" fill="#4361ee"/><path d="M96 24 L115 23 M99 16 L111 15" stroke="#fff" stroke-width="3"/><circle cx="104" cy="3" r="4.5" fill="#ffd166"/>` : ''}
      </g>
      ${has('scarf') ? `<path d="M80 74 C92 86 116 86 126 76 L128 84 C116 96 90 94 78 82 Z" fill="#2a9d8f"/><path d="M88 84 l-6 22 l10 -2 l4 -18 Z" fill="#2a9d8f"/><path d="M84 96 l8 -1" stroke="#fff" stroke-width="2"/>`
        : has('bow') ? `<g transform="translate(103 85)"><path d="M0 0 L-12 -7 L-12 7 Z M0 0 L12 -7 L12 7 Z" fill="#e63946"/><circle r="3.6" fill="#c1121f"/></g>` : ''}
    </svg>`;
  }

  // ---------- UI text (Dutch and English) ----------
  const STR = {
    nl: {
      who: 'Wie gaat er oefenen?', add: 'Kind toevoegen', parent: 'Voor ouders', name: 'Naam', avatar: 'Kies een plaatje',
      iSpeak: 'Ik spreek', iLearn: 'Ik leer', goal: 'Doel per dag', save: 'Opslaan', back: 'Terug', del: 'Verwijderen',
      myCat: 'Mijn kat', catName: 'Naam van je kat', xpDay: 'XP vandaag', streakDays: 'dagen op rij',
      paths: 'Kies een pad', diffN: (n) => `Niveau ${n}`, boss: 'Eindbaas',
      lockedLevel: 'Haal eerst het level hiervoor', lockedDiff: (n) => `Maak eerst alle levels van niveau ${n} af`,
      dname: ['', 'Plaatjes en woordjes', 'Luisteren', 'Meer woorden', 'Typen', 'Zinnen maken', 'Zonder plaatjes', 'Lange zinnen', 'Goed luisteren', 'Zinnen typen', 'Meester'],
      words: 'Woorden', sentences: 'Zinnen', check: 'Controleer', next: 'Verder', skip: 'Weet ik niet',
      good: ['Goed zo!', 'Super!', 'Knap!', 'Top!', 'Geweldig!', 'Yes!', 'Precies!'], wrong: 'Bijna! Het goede antwoord:',
      pickWhich: (w) => `Welke is „${w}”?`, newWord: 'Nieuw woord', translate: 'Wat betekent dit?', sayIn: (l) => `Hoe zeg je dit in het ${l}?`,
      listen: 'Wat hoor je?', match: 'Zoek de paren', typeIt: (l) => `Typ dit in het ${l}`, typeSent: (l) => `Schrijf deze zin in het ${l}`,
      build: 'Maak de zin', buildListen: 'Maak de zin die je hoort', typeHere: 'Typ hier…', typeLatin: 'Gewone letters mag ook…',
      accentNote: 'Let op de tekentjes:', fullNote: 'Helemaal:', hint: 'Hulp van', levelDone: (n) => `Level ${n} gehaald!`, bossDone: 'Eindbaas verslagen!',
      xpEarned: 'XP', correctPct: 'goed', time: 'tijd', again: 'Nog eens', nextLevel: 'Volgende level', toPath: 'Naar het pad',
      quit: 'Stoppen?', quitYes: 'Ja, stoppen', quitNo: 'Nee, doorgaan', course: 'Welke taal wil je leren?', switchKid: 'Ander kind',
      gateQ: (a, b) => `Wat is ${a} × ${b}?`, gateWrong: 'Dat klopt niet.', sound: 'Geluidjes', unlockAll: 'Alles open',
      unlockAllSub: 'Elk niveau en level is meteen te kiezen', export: 'Back-up opslaan', import: 'Back-up terugzetten',
      importOk: 'Back-up teruggezet.', importBad: 'Dit bestand is geen back-up van deze app.', edit: 'Aanpassen',
      confirmDel: (n) => `Alle voortgang van ${n} verwijderen?`, about: 'Alles wordt alleen op dit apparaat bewaard. Maak af en toe een back-up.',
      trophies: 'Trofeeën', trophyNew: 'Nieuwe trofee!', trophyLocked: 'Nog niet gehaald', newDiff: (n) => `Niveau ${n} is open!`,
      newOutfit: (cat, o) => `${cat} heeft ${o} gekregen!`, shareWA: 'Deel via WhatsApp', share: 'Delen', toRhythm: 'Sticker naar Rhythm', toRhythmOk: 'Verstuurd! 💌',
      shareLevel: (n, s, p, l, d) => `${n} heeft ${s} ${s === 1 ? 'ster' : 'sterren'} gehaald in "${p}" (${l}, niveau ${d}) in ${APP}! ${'⭐'.repeat(s)}`,
      shareTrophy: (n, t) => `${n} heeft de trofee "${t}" gewonnen in ${APP}! 🏆`,
      shareAll: (n, t, x, l) => `${n} heeft al ${t} trofeeën en ${x} XP in ${APP} en leert ${l}! 🐱`,
      settings: 'Instellingen', minToday: 'min vandaag', last14: 'Minuten geoefend, laatste 14 dagen',
      perPath: 'Per pad', recent: 'Laatst geoefend', noneYet: 'Nog niets geoefend.', wordsKnown: 'woorden geleerd', total: 'XP totaal', levels: 'levels',
      catSays: {
        hello: (n) => [`Hoi ${n}! Waar gaan we heen?`, `Miauw! Zin in een level, ${n}?`, 'Ik heb zin om te oefenen!', 'Kies een pad, ik loop mee!', `Welk pad doen we vandaag, ${n}?`],
        path: ['Kom op, naar het volgende level!', 'Ik loop met je mee!', 'Op naar de eindbaas!', 'Jij kunt dit!'],
        hint: ['Tip van mij!', 'Ik help je even.', 'Kijk, deze is het niet!', 'Zo begint het!'],
        done3: ['Drie sterren! Wauw!', 'Perfect! Ik ben zo trots!', 'Jij bent een ster!'], done2: ['Mooi gedaan!', 'Goed bezig!'], done1: ['Gehaald! Volgende keer meer sterren?', 'Goed geoefend!'],
      },
      langNone: 'nog geen taal',
      shareSec: 'Gevoelens delen met ouders', shareSub: 'Een kind kan een check-in alleen naar deze nummers sturen, met WhatsApp of sms. Het bericht staat dan klaar en het kind drukt zelf op versturen. Sms gaat via het telefoonnetwerk en werkt ook zonder internet; WhatsApp verstuurt pas als de telefoon internet heeft.',
      pName: 'Naam (bijv. Papa)', pPhone: 'Telefoonnummer', pAdd: '+ Nummer toevoegen', pDel: 'Weg',
      codeAsk: 'Wat is je geheime code?', codeWrong: 'Dat is niet de goede code. Probeer het nog eens!', codePick: 'Kies je geheime code: 4 plaatjes',
      codePickSub: 'Onthoud ze goed! Papa of mama kunnen je code altijd terugzien.', codeAgain: 'Tik ze nog een keer, om te checken', codeMismatch: 'Die was anders. We beginnen opnieuw.',
      codeNone: 'Geen code', code: 'Geheime code', codeSet: 'Code instellen', codeChange: 'Wijzigen', codeDel: 'Weghalen', codeOff: 'Geen code: iedereen kan dit profiel openen.', open: 'Openen',
      pCode: 'Oudercode', pCodeSub: 'Met een oudercode kunnen kinderen niet meer bij Voor ouders (de som is dan weg). Schrijf hem ergens op.', pCodeOn: 'Oudercode staat aan.',
      pCodeNew: 'Kies een oudercode van 4 cijfers', forgot: 'Code vergeten?', forgotSub: 'Reken deze som uit om toch binnen te komen:',
      menuQ: 'Wat wil je doen?', langTitle: 'Talen', langSub: (l) => `Nu: ${l}`, gvTitle: 'Hoe voel je je?', gvMore: 'Meer gevoelens', gvLast: (w, n) => `Vandaag voelde je je ${w}, ${n} van 10`,
      gvSub: 'Tik op je gevoel', scTitle: 'Schaken', scSub: (d, n) => `${d} van ${n} lessen · speel tegen de kat`, home: 'Menu',
      ttSec: 'Rekenen', ttTitle: 'Tafels', ttSub: '1 t/m 12 · een spel per tafel',
      musicSec: 'Muziek en tekenen', tkTitle: 'Tekenen', tkSub: (d, n) => `${d} van ${n} tekeningen · stap voor stap`, gtTitle: 'Gitaar', gtSub: (d, n) => `${d} van ${n} lessen · stemmen, akkoorden, meespelen`, pnTitle: 'Piano', pnSub: (d, n) => `${d} van ${n} lessen · eerst de basis, dan liedjes`,
      ttUpTo: 'Tafels: sommen tot en met', ttSpeed: 'Tafels: bewegende spellen', ttSpeeds: ['Stil', 'Langzaam', 'Snel'],
      ttSpeedSub: 'Hoe snel ballonnen en mollen bewegen. Bewegen maakt een antwoord nooit fout.',
    },
    en: {
      who: "Who's practising?", add: 'Add a child', parent: 'For parents', name: 'Name', avatar: 'Pick a picture',
      iSpeak: 'I speak', iLearn: "I'm learning", goal: 'Daily goal', save: 'Save', back: 'Back', del: 'Delete',
      myCat: 'My cat', catName: "Your cat's name", xpDay: 'XP today', streakDays: 'day streak',
      paths: 'Pick a path', diffN: (n) => `Difficulty ${n}`, boss: 'Boss level',
      lockedLevel: 'Finish the level before this one first', lockedDiff: (n) => `First finish every level of difficulty ${n}`,
      dname: ['', 'Pictures and words', 'Listening', 'More words', 'Typing', 'Making sentences', 'No pictures', 'Long sentences', 'Careful listening', 'Typing sentences', 'Master'],
      words: 'Words', sentences: 'Sentences', check: 'Check', next: 'Continue', skip: "I don't know",
      good: ['Well done!', 'Super!', 'Great!', 'Brilliant!', 'Awesome!', 'Yes!', 'Exactly!'], wrong: 'Almost! The right answer:',
      pickWhich: (w) => `Which one is “${w}”?`, newWord: 'New word', translate: 'What does this mean?', sayIn: (l) => `How do you say this in ${l}?`,
      listen: 'What do you hear?', match: 'Find the pairs', typeIt: (l) => `Type this in ${l}`, typeSent: (l) => `Write this sentence in ${l}`,
      build: 'Make the sentence', buildListen: 'Make the sentence you hear', typeHere: 'Type here…', typeLatin: 'Plain letters are fine…',
      accentNote: 'Watch the accents:', fullNote: 'In full:', hint: 'Help from', levelDone: (n) => `Level ${n} done!`, bossDone: 'Boss beaten!',
      xpEarned: 'XP', correctPct: 'right', time: 'time', again: 'Again', nextLevel: 'Next level', toPath: 'Back to the path',
      quit: 'Stop?', quitYes: 'Yes, stop', quitNo: 'No, keep going', course: 'Which language do you want to learn?', switchKid: 'Other child',
      gateQ: (a, b) => `What is ${a} × ${b}?`, gateWrong: "That's not right.", sound: 'Sounds', unlockAll: 'Everything open',
      unlockAllSub: 'Every difficulty and level can be picked straight away', export: 'Save backup', import: 'Restore backup',
      importOk: 'Backup restored.', importBad: "This file isn't a backup of this app.", edit: 'Edit',
      confirmDel: (n) => `Delete all of ${n}'s progress?`, about: 'Everything is stored only on this device. Save a backup now and then.',
      trophies: 'Trophies', trophyNew: 'New trophy!', trophyLocked: 'Not yet', newDiff: (n) => `Difficulty ${n} is open!`,
      newOutfit: (cat, o) => `${cat} got ${o}!`, shareWA: 'Share on WhatsApp', share: 'Share', toRhythm: 'Send sticker to Rhythm', toRhythmOk: 'Sent! 💌',
      shareLevel: (n, s, p, l, d) => `${n} got ${s} ${s === 1 ? 'star' : 'stars'} in "${p}" (${l}, difficulty ${d}) in ${APP}! ${'⭐'.repeat(s)}`,
      shareTrophy: (n, t) => `${n} won the "${t}" trophy in ${APP}! 🏆`,
      shareAll: (n, t, x, l) => `${n} already has ${t} trophies and ${x} XP in ${APP} and is learning ${l}! 🐱`,
      settings: 'Settings', minToday: 'min today', last14: 'Minutes practised, last 14 days',
      perPath: 'Per path', recent: 'Recently practised', noneYet: 'Nothing practised yet.', wordsKnown: 'words learned', total: 'XP total', levels: 'levels',
      catSays: {
        hello: (n) => [`Hi ${n}! Where are we going?`, `Meow! Ready for a level, ${n}?`, 'I feel like practising!', "Pick a path, I'll walk with you!", `Which path today, ${n}?`],
        path: ['Come on, on to the next level!', "I'll walk with you!", 'On to the boss level!', 'You can do this!'],
        hint: ['A tip from me!', "I'll help you.", "Look, it's not this one!", "That's how it starts!"],
        done3: ['Three stars! Wow!', "Perfect! I'm so proud!", "You're a star!"], done2: ['Nicely done!', 'Good going!'], done1: ['Done! More stars next time?', 'Good practice!'],
      },
      langNone: 'no language yet',
      shareSec: 'Sharing feelings with parents', shareSub: 'A child can send a check-in only to these numbers, by WhatsApp or text message. The message is ready and the child presses send. Text messages go over the phone network and also work without internet; WhatsApp only sends once the phone is online.',
      pName: 'Name (e.g. Dad)', pPhone: 'Phone number', pAdd: '+ Add a number', pDel: 'Remove',
      codeAsk: "What's your secret code?", codeWrong: "That's not the right code. Try again!", codePick: 'Pick your secret code: 4 pictures',
      codePickSub: 'Remember it well! Mum or dad can always look it up.', codeAgain: 'Tap them once more, to check', codeMismatch: "That was different. Let's start again.",
      codeNone: 'No code', code: 'Secret code', codeSet: 'Set a code', codeChange: 'Change', codeDel: 'Remove', codeOff: 'No code: anyone can open this profile.', open: 'Open',
      pCode: 'Parent code', pCodeSub: "With a parent code, children can't get into For parents any more (the sum goes away). Write it down somewhere.", pCodeOn: 'The parent code is on.',
      pCodeNew: 'Pick a parent code of 4 digits', forgot: 'Forgot the code?', forgotSub: 'Work out this sum to get in anyway:',
      menuQ: 'What do you want to do?', langTitle: 'Languages', langSub: (l) => `Now: ${l}`, gvTitle: 'How do you feel?', gvMore: 'More feelings', gvLast: (w, n) => `Today you felt ${w}, ${n} out of 10`,
      gvSub: 'Tap your feeling', scTitle: 'Chess', scSub: (d, n) => `${d} of ${n} lessons · play against the cat`, home: 'Menu',
      ttSec: 'Maths', ttTitle: 'Times tables', ttSub: '1 to 12 · a game for every table',
      musicSec: 'Music and drawing', tkTitle: 'Drawing', tkSub: (d, n) => `${d} of ${n} drawings · step by step`, gtTitle: 'Guitar', gtSub: (d, n) => `${d} of ${n} lessons · tuning, chords, play along`, pnTitle: 'Piano', pnSub: (d, n) => `${d} of ${n} lessons · the basics first, then songs`,
      ttUpTo: 'Times tables: sums up to', ttSpeed: 'Times tables: moving games', ttSpeeds: ['Still', 'Slow', 'Fast'],
      ttSpeedSub: 'How fast balloons and moles move. Moving never makes an answer wrong.',
    },
  };

  // Trophies are only for things that go well.
  const TROPHIES = [
    { id: 'first', e: '🌟', n: { nl: 'Eerste stapje', en: 'First step' }, d: { nl: 'Je eerste level gehaald', en: 'Finished your first level' }, ok: (s) => s.levels >= 1 },
    { id: 'lv10', e: '🎒', n: { nl: 'Op weg', en: 'On your way' }, d: { nl: '10 levels gehaald', en: '10 levels done' }, ok: (s) => s.levels >= 10 },
    { id: 'lv50', e: '🚀', n: { nl: 'Raket', en: 'Rocket' }, d: { nl: '50 levels gehaald', en: '50 levels done' }, ok: (s) => s.levels >= 50 },
    { id: 'lv150', e: '🛸', n: { nl: 'Ruimtereiziger', en: 'Space traveller' }, d: { nl: '150 levels gehaald', en: '150 levels done' }, ok: (s) => s.levels >= 150 },
    { id: 'pf1', e: '💯', n: { nl: 'Foutloos', en: 'Flawless' }, d: { nl: 'Een level zonder één fout', en: 'A level without a single mistake' }, ok: (s) => s.perfect >= 1 },
    { id: 'pf10', e: '🎯', n: { nl: 'Scherpschutter', en: 'Sharpshooter' }, d: { nl: '10 levels zonder fouten', en: '10 levels without mistakes' }, ok: (s) => s.perfect >= 10 },
    { id: 'pf50', e: '🏹', n: { nl: 'Meesterschutter', en: 'Master archer' }, d: { nl: '50 levels zonder fouten', en: '50 levels without mistakes' }, ok: (s) => s.perfect >= 50 },
    { id: 'st10', e: '⭐', n: { nl: 'Sterrenvanger', en: 'Star catcher' }, d: { nl: '10 keer drie sterren', en: 'Three stars 10 times' }, ok: (s) => s.three >= 10 },
    { id: 'st50', e: '🌠', n: { nl: 'Vallende ster', en: 'Shooting star' }, d: { nl: '50 keer drie sterren', en: 'Three stars 50 times' }, ok: (s) => s.three >= 50 },
    { id: 'st150', e: '🌌', n: { nl: 'Melkweg', en: 'Milky Way' }, d: { nl: '150 keer drie sterren', en: 'Three stars 150 times' }, ok: (s) => s.three >= 150 },
    { id: 'run10', e: '🔥', n: { nl: 'Op dreef', en: 'On a roll' }, d: { nl: '10 goed op rij', en: '10 right in a row' }, ok: (s) => s.bestRun >= 10 },
    { id: 'run25', e: '⚡', n: { nl: 'Bliksemsnel', en: 'Lightning' }, d: { nl: '25 goed op rij', en: '25 right in a row' }, ok: (s) => s.bestRun >= 25 },
    { id: 'run50', e: '🌋', n: { nl: 'Vulkaan', en: 'Volcano' }, d: { nl: '50 goed op rij', en: '50 right in a row' }, ok: (s) => s.bestRun >= 50 },
    { id: 'boss1', e: '🐉', n: { nl: 'Drakenjager', en: 'Dragon hunter' }, d: { nl: 'Je eerste eindbaas verslagen', en: 'Beat your first boss level' }, ok: (s) => s.bosses >= 1 },
    { id: 'boss10', e: '⚔️', n: { nl: 'Ridder', en: 'Knight' }, d: { nl: '10 eindbazen verslagen', en: 'Beat 10 boss levels' }, ok: (s) => s.bosses >= 10 },
    { id: 'path1', e: '🗺️', n: { nl: 'Ontdekker', en: 'Explorer' }, d: { nl: 'Een heel pad afgemaakt', en: 'Finished a whole path' }, ok: (s) => s.done >= 1 },
    { id: 'path5', e: '🧭', n: { nl: 'Padvinder', en: 'Pathfinder' }, d: { nl: '5 paden afgemaakt', en: 'Finished 5 paths' }, ok: (s) => s.done >= 5 },
    { id: 'path16', e: '🏰', n: { nl: 'Kasteelheer', en: 'Castle keeper' }, d: { nl: '16 paden afgemaakt', en: 'Finished 16 paths' }, ok: (s) => s.done >= 16 },
    { id: 'path50', e: '🌍', n: { nl: 'Wereldreiziger', en: 'World traveller' }, d: { nl: '50 paden afgemaakt', en: 'Finished 50 paths' }, ok: (s) => s.done >= 50 },
    { id: 'd3', e: '🧗', n: { nl: 'Klimmer', en: 'Climber' }, d: { nl: 'Niveau 3 bereikt in een pad', en: 'Reached difficulty 3 in a path' }, ok: (s) => s.maxD >= 3 },
    { id: 'd5', e: '⛰️', n: { nl: 'Bergbeklimmer', en: 'Mountaineer' }, d: { nl: 'Niveau 5 bereikt in een pad', en: 'Reached difficulty 5 in a path' }, ok: (s) => s.maxD >= 5 },
    { id: 'd10', e: '🏔️', n: { nl: 'Op de top', en: 'On the summit' }, d: { nl: 'Niveau 10 bereikt in een pad', en: 'Reached difficulty 10 in a path' }, ok: (s) => s.maxD >= 10 },
    { id: 'day3', e: '📅', n: { nl: 'Drie dagen', en: 'Three days' }, d: { nl: '3 dagen op rij geoefend', en: 'Practised 3 days in a row' }, ok: (s) => s.streak >= 3 },
    { id: 'day7', e: '🗓️', n: { nl: 'Hele week', en: 'Whole week' }, d: { nl: '7 dagen op rij geoefend', en: 'Practised 7 days in a row' }, ok: (s) => s.streak >= 7 },
    { id: 'day30', e: '🏅', n: { nl: 'Maandkampioen', en: 'Month champion' }, d: { nl: '30 dagen op rij geoefend', en: 'Practised 30 days in a row' }, ok: (s) => s.streak >= 30 },
    { id: 'w50', e: '📚', n: { nl: 'Woordenverzamelaar', en: 'Word collector' }, d: { nl: '50 woorden geleerd', en: 'Learned 50 words' }, ok: (s) => s.words >= 50 },
    { id: 'w150', e: '🧠', n: { nl: 'Slimmerik', en: 'Brainbox' }, d: { nl: '150 woorden geleerd', en: 'Learned 150 words' }, ok: (s) => s.words >= 150 },
    { id: 'w300', e: '🎓', n: { nl: 'Professor', en: 'Professor' }, d: { nl: '300 woorden geleerd', en: 'Learned 300 words' }, ok: (s) => s.words >= 300 },
    { id: 'ex5', e: '🔭', n: { nl: 'Nieuwsgierig', en: 'Curious' }, d: { nl: '5 verschillende paden geprobeerd', en: 'Tried 5 different paths' }, ok: (s) => s.explored >= 5 },
    { id: 'ex16', e: '🎪', n: { nl: 'Alles gezien', en: 'Seen it all' }, d: { nl: 'Alle 16 paden geprobeerd', en: 'Tried all 16 paths' }, ok: (s) => s.explored >= 16 },
    { id: 'poly', e: '🗣️', n: { nl: 'Talenknobbel', en: 'Polyglot' }, d: { nl: 'Twee talen geoefend', en: 'Practised two languages' }, ok: (s) => s.langs >= 2 },
    { id: 'pn1', e: '🎹', n: { nl: 'Eerste noot', en: 'First note' }, d: { nl: 'Je eerste pianoles gehaald', en: 'Finished your first piano lesson' }, ok: (s) => s.pn.lessons >= 1 },
    { id: 'pn10', e: '🎼', n: { nl: 'Pianist', en: 'Pianist' }, d: { nl: '10 pianolessen gehaald', en: '10 piano lessons done' }, ok: (s) => s.pn.lessons >= 10 },
    { id: 'pnsong', e: '🎵', n: { nl: 'Eerste liedje', en: 'First song' }, d: { nl: 'Je eerste liedje op de piano gespeeld', en: 'Played your first song on the piano' }, ok: (s) => s.pn.songs >= 1 },
    { id: 'pnall', e: '🎶', n: { nl: 'Liedjesboek', en: 'Songbook' }, d: { nl: 'Alle pianoliedjes gespeeld', en: 'Played all the piano songs' }, ok: (s) => s.pn.songs >= s.pn.allSongs },
    { id: 'gt1', e: '🎸', n: { nl: 'Gitarist', en: 'Guitarist' }, d: { nl: 'Je eerste gitaarles gehaald', en: 'Finished your first guitar lesson' }, ok: (s) => s.gt.lessons >= 1 },
    { id: 'gtch', e: '🖐️', n: { nl: 'Akkoordenkoning', en: 'Chord champion' }, d: { nl: 'Alle zes akkoorden geleerd', en: 'Learned all six chords' }, ok: (s) => s.gt.chords >= 6 },
    { id: 'gtsong', e: '🎤', n: { nl: 'Kampvuur', en: 'Campfire' }, d: { nl: 'Je eerste liedje meegespeeld op gitaar', en: 'Played along with your first song on guitar' }, ok: (s) => s.gt.songs >= 1 },
    { id: 'tk1', e: '🎨', n: { nl: 'Kunstenaar', en: 'Artist' }, d: { nl: 'Je eerste tekening gemaakt', en: 'Made your first drawing' }, ok: (s) => s.tk.lessons >= 1 },
    { id: 'tk10', e: '🖼️', n: { nl: 'Tentoonstelling', en: 'Exhibition' }, d: { nl: '10 tekenlessen gehaald', en: '10 drawing lessons done' }, ok: (s) => s.tk.lessons >= 10 },
    { id: 'tkzoo', e: '🦁', n: { nl: 'Dierentuin', en: 'Zoo' }, d: { nl: 'Alle dieren getekend', en: 'Drew all the animals' }, ok: (s) => s.tk.animals >= 10 },
    { id: 'gv1', e: '💛', n: { nl: 'Gevoelsheld', en: 'Feelings hero' }, d: { nl: 'Je eerste check-in gedaan', en: 'Did your first check-in' }, ok: (s) => s.gv.checks >= 1 },
    { id: 'gvcards', e: '🃏', n: { nl: 'Gevoelskenner', en: 'Feelings expert' }, d: { nl: 'Alle gevoelskaarten bekeken', en: 'Looked at every feeling card' }, ok: (s) => s.gv.seen >= s.gv.cards },
    { id: 'sc1', e: '♟️', n: { nl: 'Eerste zet', en: 'First move' }, d: { nl: 'Je eerste schaakles gehaald', en: 'Finished your first chess lesson' }, ok: (s) => s.sc.lessons >= 1 },
    { id: 'scpieces', e: '🏰', n: { nl: 'Alle stukken', en: 'All the pieces' }, d: { nl: 'Weet hoe alle schaakstukken lopen', en: 'Know how every chess piece moves' }, ok: (s) => s.sc.pieces >= s.sc.allPieces },
    { id: 'scmate', e: '👑', n: { nl: 'Schaakmat!', en: 'Checkmate!' }, d: { nl: 'Je eerste schaakmat gezet', en: 'Gave your first checkmate' }, ok: (s) => s.sc.mates >= 1 },
    { id: 'scwin', e: '🐱', n: { nl: 'Kattenwinnaar', en: 'Cat beater' }, d: { nl: 'Een potje schaak gewonnen van de kat', en: 'Won a game of chess against the cat' }, ok: (s) => s.sc.wins >= 1 },
    { id: 'scwin5', e: '🦁', n: { nl: 'Grootmeester', en: 'Grandmaster' }, d: { nl: 'De sterkste kat verslagen met schaken', en: 'Beat the strongest cat at chess' }, ok: (s) => s.sc.top >= 5 },
    { id: 'xp1k', e: '💎', n: { nl: 'Diamant', en: 'Diamond' }, d: { nl: '1000 XP verdiend', en: 'Earned 1000 XP' }, ok: (s) => s.xp >= 1000 },
    { id: 'xp5k', e: '🏆', n: { nl: 'Kampioen', en: 'Champion' }, d: { nl: '5000 XP verdiend', en: 'Earned 5000 XP' }, ok: (s) => s.xp >= 5000 },
  ];

  // ---------- content index ----------
  function setText(o, l, raw) {
    const [txt, rom] = String(raw).split('|');
    o.tk[l] = txt; o.t[l] = l === 'ja' ? txt.replace(/ /g, '') : txt;
    if (rom) o.r[l] = rom;
  }
  const WORDS = [], SENTS = [], BY_ID = {};
  PATHS.forEach((pa, pi) => {
    pa.index = pi;
    pa.w = pa.words.map((r, i) => {
      const o = { id: `${pa.id}.${i}`, path: pa, kind: 'w', emoji: r[0], t: {}, r: {}, tk: {} };
      window.TT_LANGS.forEach((l, li) => setText(o, l, r[li + 1]));
      WORDS.push(o); BY_ID[o.id] = o; return o;
    });
    pa.s = pa.sentences.map((r, i) => {
      const o = { id: `${pa.id}.s${i}`, path: pa, kind: 's', tier: r[0], t: {}, r: {}, tk: {} };
      window.TT_LANGS.forEach((l, li) => setText(o, l, r[li + 1]));
      SENTS.push(o); BY_ID[o.id] = o; return o;
    });
  });
  // Not every word is written in every language yet: only use items that exist in both of the kid's languages.
  const usable = (o, p = profile()) => !p || (!!o.t[p.target] && !!o.t[p.native]);
  const pw = (pa) => pa.w.filter((o) => usable(o));
  const ps = (pa) => pa.s.filter((o) => usable(o));

  // ---------- storage ----------
  function load() {
    let raw = null;
    try { raw = localStorage.getItem(KEY); } catch (e) { /* storage blocked */ }
    try {
      const d = JSON.parse(raw);
      if (d && Array.isArray(d.profiles)) return Object.assign({ settings: {} }, d);
    } catch (e) { /* unreadable: kept below */ }
    // Progress that can't be read is kept under its own key before the fresh start saves over it.
    if (raw) { try { localStorage.setItem(`${KEY}.unreadable-${new Date().toISOString()}`, raw); } catch (e) { /* storage full */ } }
    return { profiles: [], settings: {}, active: null };
  }
  let db = load();
  function fix() {
    db.settings = Object.assign({ sound: true, unlockAll: false, ttUpTo: 10, ttSpeed: 'slow' }, db.settings);
    if (!Array.isArray(db.settings.parents)) db.settings.parents = [];
    db.profiles.forEach((p) => {
      p.cat = p.cat || { color: 'ginger', name: 'Mimi' };
      p.st = Object.assign({ levels: 0, perfect: 0, bosses: 0, run: 0, bestRun: 0 }, p.st);
      p.trophies = p.trophies || {}; p.time = p.time || {}; p.log = p.log || []; p.days = p.days || {}; p.courses = p.courses || {};
      p.xp = p.xp || 0; p.goal = p.goal || 30;
      tafelsOf(p); pianoOf(p); gitaarOf(p); tekenOf(p); gevoelOf(p); schaakOf(p);
    });
  }
  // Times tables (tafels.js): stars per table, first answers per sum, the picked tables.
  function tafelsOf(p) {
    const T = p.tafels || (p.tafels = {});
    T.stars = T.stars || {}; T.sums = T.sums || {}; T.sel = Array.isArray(T.sel) ? T.sel : []; T.orderFirst = T.orderFirst !== false;
    return T;
  }
  // Piano (piano.js): stars per lesson and song.
  function pianoOf(p) {
    const P = p.piano || (p.piano = {});
    P.stars = P.stars && typeof P.stars === 'object' ? P.stars : {};
    return P;
  }
  function tekenOf(p) {
    const T = p.teken || (p.teken = {});
    T.stars = T.stars && typeof T.stars === 'object' ? T.stars : {};
    return T;
  }
  // Feelings (gevoel.js): the check-ins, the companion, the cards looked at.
  function gevoelOf(p) {
    const G = p.gevoel || (p.gevoel = {});
    G.checks = Array.isArray(G.checks) ? G.checks : []; G.seen = G.seen && typeof G.seen === 'object' ? G.seen : {};
    G.buddy = G.buddy && typeof G.buddy === 'object' ? G.buddy : null;
    return G;
  }
  // Chess (schaak.js): stars per lesson, best result per cat level, games played.
  function schaakOf(p) {
    const S = p.schaak || (p.schaak = {});
    S.stars = S.stars && typeof S.stars === 'object' ? S.stars : {}; S.games = S.games && typeof S.games === 'object' ? S.games : {};
    return S;
  }
  function gitaarOf(p) {
    const G = p.gitaar || (p.gitaar = {});
    G.stars = G.stars && typeof G.stars === 'object' ? G.stars : {};
    return G;
  }
  fix();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { /* storage full or blocked */ } }

  const profile = () => db.profiles.find((p) => p.id === db.active) || null;
  const uiLang = () => { const p = profile(); return p ? p.native : ((navigator.language || '').startsWith('en') ? 'en' : 'nl'); };
  const ui = () => STR[uiLang()];
  function course(p, target) {
    const k = `${p.native}>${target || p.target}`;
    const c = p.courses[k] || (p.courses[k] = {});
    c.paths = c.paths || {}; c.words = c.words || {};
    return c;
  }
  const pstate = (c, pid) => c.paths[pid] || (c.paths[pid] = { d: 1, stars: {} });
  const starsOf = (ps, d) => ps.stars[d] || (ps.stars[d] = Array(LEVELS).fill(0));
  const diffDone = (ps, d) => !!ps.stars[d] && ps.stars[d].every((x) => x > 0);
  const diffOpen = (ps, d) => db.settings.unlockAll || d <= ps.d;
  const levelOpen = (ps, d, k) => db.settings.unlockAll || (diffOpen(ps, d) && (k === 0 || starsOf(ps, d)[k - 1] > 0));
  const curLevel = (ps, d) => { const s = starsOf(ps, d); const i = s.findIndex((x) => x === 0); return i < 0 ? LEVELS - 1 : i; };

  const today = () => dayKey(new Date());
  function dayKey(d) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
  function streak(p) {
    let n = 0; const d = new Date();
    if (!p.days[dayKey(d)]) d.setDate(d.getDate() - 1);
    while (p.days[dayKey(d)]) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }

  function summary(p) {
    const s = { levels: p.st.levels, perfect: p.st.perfect, three: 0, bestRun: p.st.bestRun, bosses: p.st.bosses, done: 0, maxD: 1,
      streak: streak(p), words: 0, explored: 0, langs: 0, xp: p.xp,
      pn: window.Piano ? window.Piano.stats(p) : { lessons: 0, songs: 0, allSongs: 1 },
      gt: window.Gitaar ? window.Gitaar.stats(p) : { lessons: 0, chords: 0, songs: 0 },
      tk: window.Teken ? window.Teken.stats(p) : { lessons: 0, animals: 0 },
      gv: window.Gevoel ? window.Gevoel.stats(p) : { checks: 0, seen: 0, cards: 99 },
      sc: window.Schaak ? window.Schaak.stats(p) : { lessons: 0, pieces: 0, allPieces: 99, mates: 0, wins: 0, top: 0 } };
    const explored = new Set();
    Object.values(p.courses).forEach((c) => {
      let any = false;
      Object.entries(c.paths || {}).forEach(([pid, ps]) => {
        s.maxD = Math.max(s.maxD, ps.d || 1);
        Object.values(ps.stars || {}).forEach((arr) => {
          arr.forEach((x) => { if (x === 3) s.three++; if (x) { any = true; explored.add(pid); } });
          if (arr.every((x) => x > 0)) s.done++;
        });
      });
      if (any) s.langs++;
      s.words += Object.keys(c.words || {}).filter((k) => BY_ID[k] && BY_ID[k].kind === 'w' && c.words[k].s >= 3).length;
    });
    s.explored = explored.size;
    return s;
  }
  const outfitsFor = (p) => { const n = summary(p).done; return OUTFITS.filter((o) => n >= o.need).map((o) => o.id); };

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
  const noAccents = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ß/g, 'ss').replace(/œ/g, 'oe').replace(/ς/g, 'σ');
  function stripArticle(s) {
    s = norm(s);
    for (const a of ARTICLES) {
      if (a.endsWith("'") && s.startsWith(a)) return s.slice(a.length);
      if (s.startsWith(a + ' ')) return s.slice(a.length + 1);
    }
    return s;
  }
  const tokens = (s) => s.split(/\s+/).map((w) => w.replace(/^[.,!?¿¡;:"«»。、？！]+|[.,!?¿¡;:"«»。、？！]+$/g, '')).filter(Boolean);
  const pathTitle = (pa) => pa.title[uiLang()] || pa.title.en;
  const langName = (l) => LANG[l].name[uiLang()];
  let showRom = true; // latin letters under Greek and Japanese (hidden from difficulty 7 until the answer)
  const lab = (o, l) => esc(o.t[l]) + (showRom && o.r[l] ? `<small class="rom">${esc(o.r[l])}</small>` : '');
  const full = (o, l) => o.t[l] + (o.r[l] ? ` (${o.r[l]})` : '');

  // ---------- speech ----------
  // In the Android app (Capacitor) the built-in browser can't speak, so we use Android's own
  // text-to-speech through the TextToSpeech plugin; in a normal browser we use speechSynthesis.
  const NATIVE = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  const PLUG = (NATIVE && window.Capacitor.Plugins) || {};
  const nTTS = PLUG.TextToSpeech || null;
  let nativeLangs = null; // language codes Android can speak, once known
  if (nTTS) nTTS.getSupportedLanguages().then((r) => { nativeLangs = (r && r.languages || []).map((l) => String(l).toLowerCase().replace('_', '-')); }).catch(() => {});
  let voices = [];
  function loadVoices() { try { voices = window.speechSynthesis ? speechSynthesis.getVoices() : []; } catch (e) { voices = []; } }
  loadVoices();
  if (window.speechSynthesis && speechSynthesis.addEventListener) speechSynthesis.addEventListener('voiceschanged', loadVoices);
  function voiceFor(lang) {
    const code = LANG[lang].tts.toLowerCase();
    const list = voices.filter((v) => v.lang.toLowerCase().replace('_', '-').startsWith(lang));
    return list.find((v) => v.lang.toLowerCase().replace('_', '-') === code && v.localService) ||
      list.find((v) => v.lang.toLowerCase().replace('_', '-') === code) || list[0] || null;
  }
  const canSpeak = (lang) => nTTS ? (!nativeLangs || nativeLangs.some((l) => l.startsWith(lang))) : !!(window.speechSynthesis && voiceFor(lang));
  function speak(text, lang, slow) {
    if (nTTS) {
      nTTS.stop().catch(() => {}).then(() => nTTS.speak({ text, lang: LANG[lang].tts, rate: slow ? 0.6 : 0.9, pitch: 1.05, volume: 1, category: 'playback' })).catch(() => {});
      return;
    }
    if (!window.speechSynthesis) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = LANG[lang].tts; const v = voiceFor(lang); if (v) u.voice = v;
      u.rate = slow ? 0.55 : 0.85; u.pitch = 1.05;
      speechSynthesis.speak(u);
    } catch (e) { /* no speech */ }
  }
  const hush = () => {
    if (nTTS) { nTTS.stop().catch(() => {}); return; }
    try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) { /* ignore */ }
  };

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
    meow: () => tone([[700, 0.08], [900, 0.12], [650, 0.18]]),
    done: () => tone([[523, 0.14], [659, 0.14], [784, 0.14], [1047, 0.35]]),
  };

  // ---------- sharing ----------
  const WEB_URL = 'https://esmeeameschotvandermeer.github.io/Esmee-o-sphere/taaltuin/';
  const appUrl = () => NATIVE ? WEB_URL : location.href.split('#')[0].split('?')[0].replace(/index\.html$/, '');
  function shareWA(text) {
    // the Android app opens Android's share menu, where WhatsApp is one of the choices
    if (NATIVE && PLUG.Share) { PLUG.Share.share({ title: APP, text: `${text}\n${appUrl()}`, dialogTitle: APP }).catch(() => {}); return; }
    window.open(`https://wa.me/?text=${encodeURIComponent(`${text}\n${appUrl()}`)}`, '_blank', 'noopener');
  }
  function shareAny(text) {
    if (navigator.share) navigator.share({ title: APP, text, url: appUrl() }).catch(() => {});
    else shareWA(text);
  }
  // ---------- stickers to Rhythm (the rhythm-gift v1 format, see ../rhythm/GIFT-FORMAT.md) ----------
  // On the same device the sticker waits in Rhythm's inbox; a link is shared too, for a grown-up's own phone.
  function sendToRhythm(o) {
    const p = profile(), name = p ? String(p.name).slice(0, 24) : 'Unolinguo';
    const g = { fmt: 'rhythm-gift', v: 1, id: 'uno-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7), kind: 'gift', sent: new Date().toISOString().replace(/\.\d+Z$/, 'Z'),
      from: { name, colours: ['#f2a03d', '#4fa877'] }, note: String(o.note || '').slice(0, 280), item: { emoji: String(o.e || '⭐').slice(0, 8), name: String(o.n || 'Sticker').slice(0, 40), story: String(o.s || '').slice(0, 200), colour: '#ffe9b0' } };
    try { const box = JSON.parse(localStorage.getItem('rhythm.inbox') || '[]'); box.push(g); localStorage.setItem('rhythm.inbox', JSON.stringify(box.slice(-30))); } catch (_) { /* fine: the link still works */ }
    let b = ''; for (const c of new TextEncoder().encode(JSON.stringify(g))) b += String.fromCharCode(c);
    const url = new URL('../rhythm/gift/#gift=' + btoa(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), location.href).href;
    const text = `${g.item.emoji} ${name}: ${g.item.name}`;
    toast(ui().toRhythmOk);
    if (navigator.share) navigator.share({ title: g.item.name, text, url }).catch(() => {});
    else window.open(`https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`, '_blank', 'noopener');
  }
  const rhythmBtn = (o) => `<button class="ghost sm rhythm-btn" data-rhythm="${esc(JSON.stringify(o))}">💌 ${esc(ui().toRhythm)}</button>`;
  const shareBtns = (text) => `<div class="share-row"><button class="wa" data-share-wa="${esc(text)}">${waIcon} ${esc(ui().shareWA)}</button>${navigator.share ? `<button class="ghost sm" data-share="${esc(text)}">📤 ${esc(ui().share)}</button>` : ''}</div>`;
  const waIcon = '<svg class="wa-ico" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.7-1.2 2.2 2.2 0 0 0 .2-1.2c-.1-.1-.3-.2-.5-.3z"/></svg>';
  function bindShare(root = document) {
    $$('[data-share-wa]', root).forEach((b) => b.onclick = () => shareWA(b.dataset.shareWa));
    $$('[data-share]', root).forEach((b) => b.onclick = () => shareAny(b.dataset.share));
    $$('[data-rhythm]', root).forEach((b) => b.onclick = () => { try { sendToRhythm(JSON.parse(b.dataset.rhythm)); b.disabled = true; } catch (_) {} });
  }

  // ---------- screens ----------
  function show(html, cls) { app.className = cls || ''; app.innerHTML = html; window.scrollTo(0, 0); }

  // ---------- secret codes ----------
  // A child's code is 4 pictures (easy to remember, nothing to read); the parent code is 4 digits.
  // They only keep children out of each other's profile and out of the parent section on this phone.
  const CODE_PICS = ['🐶', '🐱', '🦊', '🐸', '🦄', '🍎', '⭐', '🚗', '🌈'];
  const codeShow = (code) => String(code).split('').map((i) => CODE_PICS[Number(i)] || '?').join(' ');
  function codePad({ head, title, sub, digits = false, back, onDone, extra, backLabel }) {
    let got = '';
    const keys = digits ? ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'x'] : CODE_PICS.map((_, i) => String(i)).concat(['', '', 'x']);
    show(`<div class="sheet-page center code-page">
      ${head || '<div class="big-emoji">🔐</div>'}<h2>${esc(title)}</h2>${sub ? `<p class="mini">${esc(sub)}</p>` : ''}
      <div class="code-slots" id="slots">${'<i></i>'.repeat(4)}</div>
      <p class="err" id="ce"></p>
      <div class="code-keys ${digits ? 'num' : ''}">${keys.map((k) => k === '' ? '<span></span>' : `<button class="ck" data-k="${k}">${k === 'x' ? '⌫' : digits ? k : CODE_PICS[Number(k)]}</button>`).join('')}</div>
      ${extra || ''}
      <div class="row-btns"><button class="ghost" id="cback">${esc(backLabel || ui().back)}</button></div></div>`, 'screen-edit');
    const draw = () => { $$('#slots i').forEach((el, i) => { el.textContent = i < got.length ? (digits ? '●' : CODE_PICS[Number(got[i])]) : ''; el.classList.toggle('on', i < got.length); }); };
    $$('.ck').forEach((b) => b.onclick = () => {
      sfx.tap();
      if (b.dataset.k === 'x') { got = got.slice(0, -1); draw(); return; }
      if (got.length >= 4) return;
      got += b.dataset.k; draw();
      if (got.length === 4) setTimeout(() => {
        const msg = onDone(got);
        if (msg) { got = ''; draw(); $('#ce').textContent = msg; const sl = $('#slots'); sl.classList.remove('shake'); void sl.offsetWidth; sl.classList.add('shake'); }
      }, 180);
    });
    $('#cback').onclick = back;
  }
  // Pick a new code: tap it, then tap it again to check.
  function pickCode({ head, title, sub, digits, back, done, backLabel }) {
    codePad({ head, title, sub, digits, back, backLabel, onDone: (first) => {
      codePad({ head, title: ui().codeAgain, sub: digits ? '' : codeShow(first), digits, back, backLabel, onDone: (again) => {
        if (again !== first) { pickCode({ head, title, sub, digits, back, done, backLabel }); setTimeout(() => { $('#ce').textContent = ui().codeMismatch; }, 0); return ''; }
        done(first); return '';
      } });
      return '';
    } });
  }
  function enterKid(p) { db.active = p.id; save(); sfx.meow(); renderHome(); }
  function askKidCode(p) {
    const S = STR[p.native] || ui(); // in the child's own language
    codePad({ head: `<div class="big-emoji">${esc(p.avatar)}</div>`, title: p.name, sub: S.codeAsk, back: renderProfiles, backLabel: S.back,
      onDone: (c) => { if (c === p.pin) { enterKid(p); return ''; } sfx.bad(); return S.codeWrong; } });
  }

  function renderProfiles() {
    db.active = null; save();
    const s = ui();
    show(`
      <header class="hero">${catSVG({ color: 'ginger' }, ['bow'], 'hero-cat idle')}<h1>${APP}</h1><p>${esc(s.who)}</p></header>
      <div class="kids">
        ${db.profiles.map((p) => `
          <button class="kid" data-id="${p.id}">
            <span class="kid-av">${esc(p.avatar)}</span>
            <span class="kid-name">${esc(p.name)}</span>
            <span class="kid-sub">${p.pin ? '🔒 ' : ''}${streak(p) ? `🔥 ${streak(p)} ` : ''}🏆 ${Object.keys(p.trophies).length}</span>
          </button>`).join('')}
        <button class="kid add" id="add-kid"><span class="kid-av">＋</span><span class="kid-name">${esc(s.add)}</span></button>
      </div>
      <footer class="foot"><button class="ghost" id="parent">⚙️ ${esc(s.parent)}</button></footer>`, 'screen-profiles');
    $$('.kid[data-id]').forEach((b) => b.onclick = () => { const p = db.profiles.find((x) => x.id === b.dataset.id); if (!p) return; if (p.pin) askKidCode(p); else enterKid(p); });
    $('#add-kid').onclick = () => renderProfileEdit(null);
    $('#parent').onclick = () => parentGate(() => renderParent());
  }

  function renderProfileEdit(p, back, draft) {
    const isNew = !p;
    const lang0 = (navigator.language || 'nl').slice(0, 2) === 'en' ? 'en' : 'nl';
    const d = draft || (p ? { name: p.name, avatar: p.avatar, native: p.native, target: p.target, goal: p.goal, cat: { ...p.cat } }
      : { name: '', avatar: pick(AVATARS), native: lang0, target: lang0 === 'nl' ? 'en' : 'nl', goal: 30, cat: { color: 'ginger', name: 'Mimi' } });
    const s = STR[d.native];
    const targets = Object.keys(LANG).filter((l) => l !== d.native);
    if (!targets.includes(d.target)) d.target = targets[0];
    show(`
      <div class="sheet-page">
        <h2>${esc(isNew ? s.add : s.edit)}</h2>
        <label class="field">${esc(s.name)}<input id="f-name" maxlength="20" value="${esc(d.name)}" autocomplete="off"></label>
        <p class="label">${esc(s.avatar)}</p>
        <div class="grid-pick" id="f-av">${AVATARS.map((a) => `<button class="${a === d.avatar ? 'on' : ''}" data-v="${a}">${a}</button>`).join('')}</div>
        <p class="label">${esc(s.myCat)}</p>
        <div class="cat-pick" id="f-cat">${Object.keys(CATS).map((k) => `<button class="${k === d.cat.color ? 'on' : ''}" data-v="${k}">${catSVG({ color: k }, [], 'mini')}<small>${esc(CATS[k].name[d.native])}</small></button>`).join('')}</div>
        <label class="field">${esc(s.catName)}<input id="f-catname" maxlength="14" value="${esc(d.cat.name)}" autocomplete="off"></label>
        <p class="label">${esc(s.iSpeak)}</p>
        <div class="seg" id="f-native">${NATIVES.map((l) => `<button class="${l === d.native ? 'on' : ''}" data-v="${l}">${LANG[l].flag} ${esc(LANG[l].name[l])}</button>`).join('')}</div>
        <p class="label">${esc(s.iLearn)}</p>
        <div class="seg wrap" id="f-target">${targets.map((l) => `<button class="${l === d.target ? 'on' : ''}" data-v="${l}">${LANG[l].flag} ${esc(LANG[l].name[d.native])}</button>`).join('')}</div>
        ${p && back ? `<p class="label">🔒 ${esc(s.code)}</p>
        <div class="code-row"><span class="code-now">${p.pin ? codeShow(p.pin) : esc(s.codeOff)}</span>
          <button class="ghost sm" id="f-code">${esc(p.pin ? s.codeChange : s.codeSet)}</button>${p.pin ? `<button class="ghost sm danger" id="f-nocode">${esc(s.codeDel)}</button>` : ''}</div>` : ''}
        <p class="label">${esc(s.goal)}</p>
        <div class="seg" id="f-goal">${[20, 30, 50, 80].map((g) => `<button class="${g === d.goal ? 'on' : ''}" data-v="${g}">${g} XP</button>`).join('')}</div>
        <div class="row-btns">
          <button class="ghost" id="f-cancel">${esc(s.back)}</button>
          <button class="primary" id="f-save">${esc(s.save)}</button>
        </div>
      </div>`, 'screen-edit');
    const keep = () => { d.name = $('#f-name').value; d.cat.name = $('#f-catname').value; };
    const seg = (id, set, rerender) => $$(`#${id} button`).forEach((b) => b.onclick = () => {
      keep(); set(b.dataset.v);
      if (rerender) { renderProfileEdit(p, back, d); return; }
      $$(`#${id} button`).forEach((x) => x.classList.toggle('on', x === b));
    });
    seg('f-av', (v) => { d.avatar = v; });
    seg('f-cat', (v) => { d.cat.color = v; });
    seg('f-native', (v) => { d.native = v; }, true);
    seg('f-target', (v) => { d.target = v; });
    seg('f-goal', (v) => { d.goal = Number(v); });
    $('#f-cancel').onclick = () => (back ? back() : renderProfiles());
    if ($('#f-code')) $('#f-code').onclick = () => { keep(); pickCode({ head: `<div class="big-emoji">${esc(p.avatar)}</div>`, title: s.codePick, sub: s.codePickSub, back: () => renderProfileEdit(p, back, d),
      done: (c) => { p.pin = c; save(); renderProfileEdit(p, back, d); } }); };
    if ($('#f-nocode')) $('#f-nocode').onclick = () => { keep(); delete p.pin; save(); renderProfileEdit(p, back, d); };
    $('#f-save').onclick = () => {
      keep(); const name = d.name.trim();
      if (!name) { $('#f-name').focus(); $('#f-name').classList.add('shake'); return; }
      let t = p ? db.profiles.find((x) => x.id === p.id) : null;
      if (!t) { t = { id: uid(), xp: 0, days: {}, courses: {}, created: Date.now() }; db.profiles.push(t); }
      Object.assign(t, { name, avatar: d.avatar, native: d.native, target: d.target, goal: d.goal, cat: { color: d.cat.color, name: d.cat.name.trim() || 'Mimi' } });
      fix(); save();
      if (back) back();
      else if (isNew) pickCode({ head: `<div class="big-emoji">${esc(t.avatar)}</div>`, title: STR[t.native].codePick, sub: STR[t.native].codePickSub, back: () => enterKid(t), backLabel: STR[t.native].codeNone,
        done: (c) => { t.pin = c; save(); enterKid(t); } });
      else enterKid(t);
    };
  }

  function ring(frac, size, inner) {
    const r = size / 2 - 5, c = 2 * Math.PI * r, f = Math.max(0, Math.min(1, frac));
    return `<span class="ring" style="width:${size}px;height:${size}px">
      <svg viewBox="0 0 ${size} ${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="ring-bg"/>
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="ring-fg" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - f)}" transform="rotate(-90 ${size / 2} ${size / 2})"/></svg>
      <span class="ring-in">${inner}</span></span>`;
  }

  // The menu after picking a child: the check-in on top, then everything to practise.
  function renderHome() {
    const p = profile(); if (!p) return renderProfiles();
    const s = ui();
    const xpToday = p.days[today()] || 0, st = streak(p);
    const gv = window.Gevoel && window.Gevoel.card();
    const tile = (id, e, title, sub, frac) => `<button class="menu-tile" id="${id}"><span class="mt-e">${e}</span><span class="mt-t">${esc(title)}</span>
      <span class="mt-s">${esc(sub)}</span>${frac == null ? '' : `<span class="pc-bar"><i style="width:${Math.round(Math.max(0, Math.min(1, frac)) * 100)}%"></i></span>`}</button>`;
    const T = tafelsOf(p), tDone = Object.values(T.stars).filter((x) => x > 0).length;
    const mods = [
      tile('m-lang', LANG[p.target].flag, s.langTitle, s.langSub(langName(p.target)), null),
      tile('tafels', '🧮', s.ttTitle, s.ttSub, tDone / 12),
    ];
    const mc = (id, e, title, mod, sub) => { const c = mod && mod.card(); if (c) mods.push(tile(id, e, title, sub(c.done, c.total), c.done / c.total)); };
    mc('gitaar', '🎸', s.gtTitle, window.Gitaar, s.gtSub);
    mc('piano', '🎹', s.pnTitle, window.Piano, s.pnSub);
    mc('teken', '🎨', s.tkTitle, window.Teken, s.tkSub);
    mc('schaak', '♟️', s.scTitle, window.Schaak, s.scSub);
    show(`
      <header class="topbar">
        <button class="me" id="me"><span>${esc(p.avatar)}</span> ${esc(p.name)}</button>
        <span class="chip fire ${st ? '' : 'off'}">🔥 ${st}</span>
        <button class="chip" id="tro">🏆 ${Object.keys(p.trophies).length}</button>
        <span class="chip xp-chip">⭐ ${xpToday}/${p.goal}</span>
      </header>
      ${gv ? `<section class="card feel-card">
        <div class="fc-head"><button class="fc-title" id="gv-open"><b>💛 ${esc(s.gvTitle)}</b><small>${esc(gv.last && gv.last.today ? s.gvLast(`${gv.last.e} ${gv.last.w}`, gv.last.n) : s.gvSub)}</small></button>
          <button class="fc-more" id="gv-more">${esc(s.gvMore)} ›</button></div>
        <div class="fc-quick">${gv.quick.map((f) => `<button class="fq" data-feel="${f.id}" style="--c:${f.c}"><span>${f.e}</span><small>${esc(f.w)}</small></button>`).join('')}</div>
      </section>` : ''}
      <h2 class="sec">${esc(s.menuQ)}</h2>
      <section class="menu-grid">${mods.join('')}</section>
      <footer class="foot"><button class="ghost" id="switch">${esc(s.switchKid)}</button></footer>`, 'screen-home');
    $('#me').onclick = renderProfiles; $('#switch').onclick = renderProfiles;
    $('#tro').onclick = renderTrophies;
    $('#m-lang').onclick = () => { sfx.tap(); renderLanguages(); };
    $('#tafels').onclick = () => { sfx.tap(); if (window.Tafels) window.Tafels.open(); };
    if ($('#piano')) $('#piano').onclick = () => { sfx.tap(); if (window.Piano) window.Piano.open(); };
    if ($('#teken')) $('#teken').onclick = () => { sfx.tap(); if (window.Teken) window.Teken.open(); };
    if ($('#gitaar')) $('#gitaar').onclick = () => { sfx.tap(); if (window.Gitaar) window.Gitaar.open(); };
    if ($('#schaak')) $('#schaak').onclick = () => { sfx.tap(); if (window.Schaak) window.Schaak.open(); };
    if (gv) {
      $('#gv-open').onclick = () => { sfx.tap(); window.Gevoel.open({ check: true }); };
      $('#gv-more').onclick = () => { sfx.tap(); window.Gevoel.open(); };
      $$('[data-feel]').forEach((b) => b.onclick = () => { sfx.tap(); window.Gevoel.open({ feel: b.dataset.feel }); });
    }
  }
  function renderLanguages() {
    const p = profile(); if (!p) return renderProfiles();
    const s = ui(), c = course(p);
    const xpToday = p.days[today()] || 0, st = streak(p);
    show(`
      <header class="topbar">
        <button class="x" id="home" aria-label="${esc(s.home)}">‹</button>
        <button class="me" id="me"><span>${esc(p.avatar)}</span> ${esc(p.name)}</button>
        <button class="chip" id="lang">${LANG[p.target].flag} ${esc(langName(p.target))}</button>
        <span class="chip fire ${st ? '' : 'off'}">🔥 ${st}</span>
        <button class="chip" id="tro">🏆 ${Object.keys(p.trophies).length}</button>
      </header>
      <section class="card buddy">
        <div class="buddy-cat">${catSVG(p.cat, outfitsFor(p), 'idle')}</div>
        <div class="buddy-txt">
          <div class="bubble">${esc(pick(s.catSays.hello(p.name)))}</div>
          <div class="buddy-xp">${ring(xpToday / p.goal, 58, `<b>${xpToday}</b>`)}<span><b>${esc(s.xpDay)}</b><small>${xpToday}/${p.goal} · ⭐ ${p.xp}</small></span></div>
        </div>
      </section>
      <h2 class="sec">${esc(s.paths)}</h2>
      <section class="path-grid">
        ${PATHS.map((pa) => {
          const ps = pstate(c, pa.id), d = ps.view && diffOpen(ps, ps.view) ? ps.view : ps.d, arr = starsOf(ps, d);
          const got = arr.reduce((a, b) => a + b, 0);
          return `<button class="path-card" data-p="${pa.id}">
            <span class="pc-emoji">${pa.emoji}</span>
            <span class="pc-title">${esc(pathTitle(pa))}</span>
            <span class="pc-diff">${esc(s.diffN(d))}</span>
            <span class="pc-bar"><i style="width:${Math.round((arr.filter((x) => x).length / LEVELS) * 100)}%"></i></span>
            <span class="pc-stars">⭐ ${got}/${LEVELS * 3}</span>
          </button>`;
        }).join('')}
      </section>
      `, 'screen-home');
    $('#home').onclick = renderHome; $('#me').onclick = renderProfiles;
    $('#lang').onclick = renderCourses;
    $('#tro').onclick = renderTrophies;
    $$('.path-card[data-p]').forEach((b) => b.onclick = () => renderPath(PATHS.find((x) => x.id === b.dataset.p)));
  }
  function tekenCard(s) {
    const c = window.Teken && window.Teken.card(); if (!c) return '';
    return `<button class="path-card wide" id="teken">
      <span class="pc-emoji">🎨</span>
      <span class="pc-title">${esc(s.tkTitle)}</span>
      <span class="pc-diff">${esc(s.tkSub(c.done, c.total))}</span>
      <span class="pc-bar"><i style="width:${Math.round((c.done / c.total) * 100)}%"></i></span>
      <span class="pc-stars">⭐ ${c.stars}/${c.maxStars}</span>
    </button>`;
  }
  function gitaarCard(s) {
    const c = window.Gitaar && window.Gitaar.card(); if (!c) return '';
    return `<button class="path-card wide" id="gitaar">
      <span class="pc-emoji">🎸</span>
      <span class="pc-title">${esc(s.gtTitle)}</span>
      <span class="pc-diff">${esc(s.gtSub(c.done, c.total))}</span>
      <span class="pc-bar"><i style="width:${Math.round((c.done / c.total) * 100)}%"></i></span>
      <span class="pc-stars">⭐ ${c.stars}/${c.maxStars}</span>
    </button>`;
  }
  function pianoCard(s) {
    const c = window.Piano.card(); if (!c) return '';
    return `<button class="path-card wide" id="piano">
      <span class="pc-emoji">🎹</span>
      <span class="pc-title">${esc(s.pnTitle)}</span>
      <span class="pc-diff">${esc(s.pnSub(c.done, c.total))}</span>
      <span class="pc-bar"><i style="width:${Math.round((c.done / c.total) * 100)}%"></i></span>
      <span class="pc-stars">⭐ ${c.stars}/${c.maxStars}</span>
    </button>`;
  }
  function tafelsCard(p, s) {
    const T = tafelsOf(p), got = Object.values(T.stars).reduce((a, b) => a + b, 0), done = Object.values(T.stars).filter((x) => x > 0).length;
    return `<button class="path-card wide" id="tafels">
      <span class="pc-emoji">🧮</span>
      <span class="pc-title">${esc(s.ttTitle)}</span>
      <span class="pc-diff">${esc(s.ttSub)}</span>
      <span class="pc-bar"><i style="width:${Math.round((done / 12) * 100)}%"></i></span>
      <span class="pc-stars">⭐ ${got}/36</span>
    </button>`;
  }

  function renderCourses() {
    const p = profile(), s = ui();
    const opts = Object.keys(LANG).filter((l) => l !== p.native);
    show(`<div class="sheet-page"><h2>${esc(s.course)}</h2>
      <div class="course-list">${opts.map((l) => {
        const c = p.courses[`${p.native}>${l}`]; let n = 0;
        if (c && c.paths) Object.values(c.paths).forEach((ps) => Object.values(ps.stars || {}).forEach((a) => a.forEach((x) => { n += x; })));
        return `<button class="course ${l === p.target ? 'on' : ''}" data-l="${l}"><span class="flag">${LANG[l].flag}</span><b>${esc(LANG[l].name[p.native])}</b><small>${n ? `⭐ ${n}` : ''}</small></button>`;
      }).join('')}</div>
      <div class="row-btns"><button class="ghost" id="back">${esc(s.back)}</button></div></div>`, 'screen-edit');
    $$('.course').forEach((b) => b.onclick = () => { p.target = b.dataset.l; save(); renderLanguages(); });
    $('#back').onclick = renderLanguages;
  }

  // ---------- a path with its trail ----------
  let walkFrom = null; // where the cat stood before the last level, so it can walk on to the next one
  const nodeX = (k) => 50 + 26 * Math.sin(k * 1.15 + 0.4);
  const NODE_GAP = 108, NODE_TOP = 64;

  function renderPath(pa, dWanted) {
    const p = profile(), s = ui(), c = course(p), ps = pstate(c, pa.id);
    const d = dWanted || (ps.view && diffOpen(ps, ps.view) ? ps.view : ps.d);
    ps.view = d; save();
    const arr = starsOf(ps, d), cur = curLevel(ps, d);
    const H = NODE_TOP * 2 + (LEVELS - 1) * NODE_GAP;
    const pts = Array.from({ length: LEVELS }, (_, k) => ({ x: nodeX(k), y: NODE_TOP + k * NODE_GAP }));
    let dPath = `M ${pts[0].x} ${pts[0].y}`;
    for (let k = 1; k < LEVELS; k++) { const a = pts[k - 1], b = pts[k]; dPath += ` C ${a.x} ${a.y + NODE_GAP / 2}, ${b.x} ${b.y - NODE_GAP / 2}, ${b.x} ${b.y}`; }
    const from = walkFrom && walkFrom.pid === pa.id && walkFrom.d === d ? walkFrom.k : cur;
    walkFrom = null;
    const catPos = (k) => { const pt = pts[k]; const right = pt.x < 50; return { left: `calc(${pt.x}% + ${right ? 40 : -128}px)`, top: `${pt.y - 50}px`, flip: !right }; };
    const cp = catPos(from);
    show(`
      <header class="topbar">
        <button class="x" id="back" aria-label="${esc(s.back)}">←</button>
        <h2 class="pt-title">${pa.emoji} ${esc(pathTitle(pa))}</h2>
        <button class="chip" id="wl">📖 ${esc(s.words)}</button>
      </header>
      <div class="diffs" id="diffs">${Array.from({ length: MAXD }, (_, i) => i + 1).map((n) => {
        const open = diffOpen(ps, n), done = diffDone(ps, n);
        return `<button class="dchip ${n === d ? 'on' : ''} ${open ? '' : 'locked'} ${done ? 'done' : ''}" data-d="${n}">${open ? (done ? '✓' : '') + n : '🔒'}</button>`;
      }).join('')}</div>
      <p class="dname"><b>${esc(s.diffN(d))}</b> · ${esc(s.dname[d])} · ⭐ ${arr.reduce((a, b) => a + b, 0)}/${LEVELS * 3}</p>
      <div class="trail" style="height:${H}px">
        <svg class="trail-line" viewBox="0 0 100 ${H}" preserveAspectRatio="none"><path d="${dPath}" vector-effect="non-scaling-stroke"/></svg>
        ${pts.map((pt, k) => {
          const open = levelOpen(ps, d, k), boss = k === LEVELS - 1, st = arr[k];
          return `<button class="node ${open ? '' : 'locked'} ${k === cur && open && !st ? 'current' : ''} ${boss ? 'boss' : ''} ${st === 3 ? 'gold' : ''}" data-k="${k}" style="left:${pt.x}%;top:${pt.y}px">
            <span class="node-in">${open ? (boss ? '🐉' : (st ? pa.emoji : k + 1)) : '🔒'}</span>
            <span class="node-stars">${open && st ? '★'.repeat(st) + '☆'.repeat(3 - st) : (boss ? esc(s.boss) : '')}</span>
          </button>`;
        }).join('')}
        <div class="trail-cat ${cp.flip ? 'flip' : ''}" id="tcat" style="left:${cp.left};top:${cp.top}">
          ${catSVG(p.cat, outfitsFor(p), 'idle')}
        </div>
      </div>
      <div class="bubble path-say">${esc(p.cat.name)}: ${esc(pick(s.catSays.path))}</div>`, 'screen-path');
    $('#back').onclick = renderLanguages;
    $('#wl').onclick = () => renderWordList(pa);
    $$('.dchip').forEach((b) => b.onclick = () => {
      const n = Number(b.dataset.d);
      if (!diffOpen(ps, n)) { toast(s.lockedDiff(n - 1)); return; }
      renderPath(pa, n);
    });
    $$('.node').forEach((b) => b.onclick = () => {
      const k = Number(b.dataset.k);
      if (!levelOpen(ps, d, k)) { toast(s.lockedLevel); return; }
      startLevel(pa, d, k);
    });
    const chip = $('.dchip.on'); if (chip && chip.scrollIntoView) chip.scrollIntoView({ inline: 'center', block: 'nearest' });
    window.scrollTo(0, 0);
    const tc = $('#tcat');
    if (from !== cur) { // walk the cat to the next level
      const np = catPos(cur);
      setTimeout(() => {
        tc.classList.add('walking'); tc.classList.toggle('flip', np.flip);
        tc.style.left = np.left; tc.style.top = np.top;
        tc.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(() => tc.classList.remove('walking'), 1500);
      }, 400);
    } else if (cur > 2) setTimeout(() => tc.scrollIntoView({ block: 'center' }), 30);
  }

  function toast(msg) {
    const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
    document.body.appendChild(t); setTimeout(() => t.remove(), 2400);
  }

  function renderWordList(pa) {
    const p = profile(), s = ui(), c = course(p), tl = p.target, nl = p.native;
    showRom = true;
    const voice = canSpeak(tl);
    const stars = (id) => { const w = c.words[id]; const k = w ? Math.min(3, Math.ceil(w.s / 2)) : 0; return '★'.repeat(k) + '☆'.repeat(3 - k); };
    show(`<div class="sheet-page">
      <h2>${pa.emoji} ${esc(pathTitle(pa))}</h2>
      <h3>${esc(s.words)}</h3>
      <div class="wordlist">${pw(pa).map((w) => `<button class="wl-row" data-say="${esc(w.t[tl])}"><span class="wl-e">${w.emoji}</span><span class="wl-t"><b>${lab(w, tl)}</b><small>${esc(w.t[nl])}</small></span><span class="stars">${stars(w.id)}</span>${voice ? '<span class="spk">🔊</span>' : ''}</button>`).join('')}</div>
      <h3>${esc(s.sentences)}</h3>
      <div class="wordlist">${ps(pa).map((x) => `<button class="wl-row" data-say="${esc(x.t[tl])}"><span class="wl-t"><b>${lab(x, tl)}</b><small>${esc(x.t[nl])}</small></span>${voice ? '<span class="spk">🔊</span>' : ''}</button>`).join('')}</div>
      <div class="row-btns"><button class="primary" id="back">${esc(s.back)}</button></div>
    </div>`, 'screen-edit');
    $$('.wl-row').forEach((b) => b.onclick = () => speak(b.dataset.say, tl));
    $('#back').onclick = () => renderPath(pa);
  }

  // ---------- trophies ----------
  function renderTrophies() {
    const p = profile(), s = ui(), L2 = uiLang();
    const got = TROPHIES.filter((t) => p.trophies[t.id]);
    show(`<div class="sheet-page">
      <header class="topbar"><button class="x" id="back">←</button><h2 class="pt-title">🏆 ${esc(s.trophies)} <small>${got.length}/${TROPHIES.length}</small></h2></header>
      ${got.length ? shareBtns(s.shareAll(p.name, got.length, p.xp, langName(p.target))) : ''}
      <div class="trophy-grid">${TROPHIES.map((t) => {
        const when = p.trophies[t.id];
        return `<div class="trophy ${when ? 'got' : 'locked'}"><span class="tr-e">${t.e}</span><b>${esc(t.n[L2])}</b><small>${esc(t.d[L2])}</small>
          ${when ? `<button class="wa sm" data-share-wa="${esc(s.shareTrophy(p.name, t.n[L2]))}">${waIcon}</button>` : `<small class="tr-lock">${esc(s.trophyLocked)}</small>`}</div>`;
      }).join('')}</div>
    </div>`, 'screen-edit');
    bindShare();
    $('#back').onclick = renderHome;
  }
  function checkTrophies(p) {
    const s = summary(p), fresh = [];
    TROPHIES.forEach((t) => { if (!p.trophies[t.id] && t.ok(s)) { p.trophies[t.id] = today(); fresh.push(t); } });
    return fresh;
  }

  // ---------- parent area ----------
  function parentGate(next) {
    const s = ui();
    if (db.settings.parentPin) {
      codePad({ title: s.parent, sub: s.pCode, digits: true, back: renderProfiles, extra: `<p><button class="link" id="forgot">${esc(s.forgot)}</button></p>`,
        onDone: (c) => { if (c === db.settings.parentPin) { next(); return ''; } sfx.bad(); return s.gateWrong; } });
      $('#forgot').onclick = () => sumGate(next, true);
      return;
    }
    sumGate(next, false);
  }
  // The old sum; when the parent code is forgotten, a sum children can't do in their head.
  function sumGate(next, hard) {
    const s = ui();
    const a = hard ? 23 + Math.floor(Math.random() * 60) : 6 + Math.floor(Math.random() * 4), b = hard ? 13 + Math.floor(Math.random() * 15) : 6 + Math.floor(Math.random() * 4);
    show(`<div class="sheet-page center"><div class="big-emoji">🔐</div><h2>${esc(s.parent)}</h2>${hard ? `<p class="mini">${esc(s.forgotSub)}</p>` : ''}<p>${esc(s.gateQ(a, b))}</p>
      <input id="g" inputmode="numeric" class="gate-in" autocomplete="off">
      <p class="err" id="ge"></p>
      <div class="row-btns"><button class="ghost" id="back">${esc(s.back)}</button><button class="primary" id="ok">OK</button></div></div>`, 'screen-edit');
    const go = () => { if (Number($('#g').value) === a * b) next(); else { $('#ge').textContent = s.gateWrong; $('#g').value = ''; } };
    $('#ok').onclick = go; $('#g').onkeydown = (e) => { if (e.key === 'Enter') go(); };
    $('#back').onclick = renderProfiles; $('#g').focus();
  }


  const minutes = (p, key) => Math.round((p.time[key] || 0) / 60);

  function kidReport(p) {
    const s = ui(), L2 = uiLang(), sum = summary(p);
    const days = []; for (let i = 13; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); days.push(d); }
    const maxM = Math.max(10, ...days.map((d) => minutes(p, dayKey(d))));
    const used = (c) => c.paths && Object.values(c.paths).some((ps) => Object.values(ps.stars || {}).some((a) => a.some((x) => x)));
    const courses = Object.entries(p.courses).filter(([, c]) => used(c));
    const tl = (k) => k.split('>')[1];
    return `<section class="card kid-report">
      <div class="kr-head">${catSVG(p.cat, outfitsFor(p), 'mini')}<div><h3>${esc(p.avatar)} ${esc(p.name)}</h3>
        <small>${courses.length ? courses.map(([k]) => `${LANG[tl(k)].flag} ${esc(langName(tl(k)))}`).join(' · ') : esc(s.langNone)}</small></div></div>
      <div class="kr-stats">
        <div><b>${minutes(p, today())}</b><small>${esc(s.minToday)}</small></div>
        <div><b>🔥 ${sum.streak}</b><small>${esc(s.streakDays)}</small></div>
        <div><b>${p.xp}</b><small>${esc(s.total)}</small></div>
        <div><b>${sum.words}</b><small>${esc(s.wordsKnown)}</small></div>
        <div><b>${Object.keys(p.trophies).length}</b><small>${esc(s.trophies)}</small></div>
        <div><b>${sum.levels}</b><small>${esc(s.levels)}</small></div>
      </div>
      <p class="label">${esc(s.last14)}</p>
      <div class="mchart">${days.map((d) => { const m = minutes(p, dayKey(d)); return `<div><i style="height:${Math.round((m / maxM) * 100)}%"></i><span>${m || ''}</span></div>`; }).join('')}</div>
      ${courses.map(([k, c]) => `<p class="label">${esc(s.perPath)} · ${LANG[tl(k)].flag} ${esc(langName(tl(k)))}</p>
        <div class="pp-list">${PATHS.filter((pa) => c.paths[pa.id] && Object.values(c.paths[pa.id].stars || {}).some((a) => a.some((x) => x))).map((pa) => {
          const ps = c.paths[pa.id]; let tot = 0; Object.values(ps.stars).forEach((a) => a.forEach((x) => { tot += x; }));
          return `<div>${pa.emoji} ${esc(pathTitle(pa))}<span>${esc(s.diffN(ps.d))} · ⭐ ${tot}</span></div>`;
        }).join('')}</div>`).join('')}
      ${window.Tafels ? window.Tafels.report(p) : ''}
      ${window.Piano ? window.Piano.report(p) : ''}
      ${window.Gitaar ? window.Gitaar.report(p) : ''}
      ${window.Teken ? window.Teken.report(p) : ''}
      ${window.Schaak ? window.Schaak.report(p) : ''}
      ${window.Gevoel ? window.Gevoel.report(p) : ''}
      <p class="label">${esc(s.recent)}</p>
      ${p.log.length ? `<div class="pp-list">${p.log.slice(-8).reverse().map((e) => { const pa = PATHS.find((x) => x.id === e.p);
        return `<div>${e.day.slice(5)} · ${LANG[e.l] ? LANG[e.l].flag : ''} ${pa ? `${pa.emoji} ${esc(pathTitle(pa))}` : ''}<span>${esc(s.diffN(e.d))} · ${e.k + 1} ${'★'.repeat(e.s)}</span></div>`; }).join('')}</div>` : `<p class="mini">${esc(s.noneYet)}</p>`}
      ${Object.keys(p.trophies).length ? `<p class="trophy-row">${TROPHIES.filter((t) => p.trophies[t.id]).map((t) => `<span title="${esc(t.n[L2])}">${t.e}</span>`).join('')}</p>` : ''}
      <p class="mini">🔒 ${esc(s.code)}: ${p.pin ? codeShow(p.pin) : esc(s.codeOff)}</p>
      <div class="row-btns"><button class="primary sm-btn" data-open="${p.id}">▶ ${esc(s.open)}</button><button class="ghost sm" data-edit="${p.id}">${esc(s.edit)}</button><button class="ghost sm danger" data-del="${p.id}">${esc(s.del)}</button></div>
    </section>`;
  }

  function renderParent(msg) {
    const s = ui();
    show(`<div class="sheet-page">
      <h2>⚙️ ${esc(s.parent)}</h2>
      ${msg ? `<p class="ok-msg">${esc(msg)}</p>` : ''}
      ${db.profiles.map(kidReport).join('') || `<p class="mini">${esc(s.noneYet)}</p>`}
      <h3>${esc(s.settings)}</h3>
      <label class="toggle"><input type="checkbox" id="snd" ${db.settings.sound ? 'checked' : ''}><span>${esc(s.sound)}</span></label>
      <label class="toggle"><input type="checkbox" id="ula" ${db.settings.unlockAll ? 'checked' : ''}><span>${esc(s.unlockAll)}<small>${esc(s.unlockAllSub)}</small></span></label>
      <p class="label">${esc(s.ttUpTo)}</p>
      <div class="seg" id="tt-up">${[10, 12].map((n) => `<button class="${db.settings.ttUpTo === n ? 'on' : ''}" data-v="${n}">× ${n}</button>`).join('')}</div>
      <p class="label">${esc(s.ttSpeed)}</p>
      <div class="seg" id="tt-sp">${['calm', 'slow', 'fast'].map((v, i) => `<button class="${db.settings.ttSpeed === v ? 'on' : ''}" data-v="${v}">${esc(s.ttSpeeds[i])}</button>`).join('')}</div>
      <p class="mini">${esc(s.ttSpeedSub)}</p>
      <h3>🔐 ${esc(s.pCode)}</h3>
      <p class="mini">${esc(db.settings.parentPin ? s.pCodeOn : s.pCodeSub)}</p>
      <div class="row-btns"><button class="ghost sm" id="pc-set">${esc(db.settings.parentPin ? s.codeChange : s.codeSet)}</button>${db.settings.parentPin ? `<button class="ghost sm danger" id="pc-del">${esc(s.codeDel)}</button>` : ''}</div>
      <h3>💛 ${esc(s.shareSec)}</h3>
      <p class="mini">${esc(s.shareSub)}</p>
      <div id="par-list">${db.settings.parents.map((x, i) => `<div class="par-row"><input data-pn="${i}" maxlength="20" placeholder="${esc(s.pName)}" value="${esc(x.name || '')}" autocomplete="off">
        <input data-pp="${i}" type="tel" maxlength="20" placeholder="${esc(s.pPhone)}" value="${esc(x.phone || '')}" autocomplete="off"><button class="ghost sm danger" data-pdel="${i}">${esc(s.pDel)}</button></div>`).join('')}</div>
      ${db.settings.parents.length < 4 ? `<div class="row-btns"><button class="ghost sm" id="par-add">${esc(s.pAdd)}</button></div>` : ''}
      <div class="row-btns">
        <button class="ghost" id="exp">💾 ${esc(s.export)}</button>
        <label class="ghost btn-like">📂 ${esc(s.import)}<input type="file" id="imp" accept="application/json,.json" hidden></label>
      </div>
      <p class="mini">${esc(s.about)}</p>
      <div class="row-btns"><button class="primary" id="back">${esc(s.back)}</button></div>
    </div>`, 'screen-edit');
    $('#snd').onchange = (e) => { db.settings.sound = e.target.checked; save(); };
    $('#ula').onchange = (e) => { db.settings.unlockAll = e.target.checked; save(); };
    const segPick = (id, key, num) => $$(`#${id} button`).forEach((b) => b.onclick = () => {
      db.settings[key] = num ? Number(b.dataset.v) : b.dataset.v; save();
      $$(`#${id} button`).forEach((x) => x.classList.toggle('on', x === b));
    });
    segPick('tt-up', 'ttUpTo', true); segPick('tt-sp', 'ttSpeed');
    $$('[data-open]').forEach((b) => b.onclick = () => { const p = db.profiles.find((x) => x.id === b.dataset.open); if (p) enterKid(p); });
    $('#pc-set').onclick = () => pickCode({ title: s.pCodeNew, sub: s.pCodeSub, digits: true, back: () => renderParent(), done: (c) => { db.settings.parentPin = c; save(); renderParent(); } });
    if ($('#pc-del')) $('#pc-del').onclick = () => { delete db.settings.parentPin; save(); renderParent(); };
    $$('[data-pn]').forEach((el) => el.onchange = () => { db.settings.parents[el.dataset.pn].name = el.value.trim(); save(); });
    $$('[data-pp]').forEach((el) => el.onchange = () => { db.settings.parents[el.dataset.pp].phone = el.value.trim(); save(); });
    $$('[data-pdel]').forEach((b) => b.onclick = () => { db.settings.parents.splice(Number(b.dataset.pdel), 1); save(); renderParent(); });
    if ($('#par-add')) $('#par-add').onclick = () => { db.settings.parents.push({ name: '', phone: '' }); save(); renderParent(); };
    $$('[data-edit]').forEach((b) => b.onclick = () => renderProfileEdit(db.profiles.find((p) => p.id === b.dataset.edit), () => renderParent()));
    $$('[data-del]').forEach((b) => b.onclick = () => {
      const p = db.profiles.find((x) => x.id === b.dataset.del);
      if (p && confirm(s.confirmDel(p.name))) { db.profiles = db.profiles.filter((x) => x !== p); save(); renderParent(); }
    });
    $('#exp').onclick = () => {
      const blob = new Blob([JSON.stringify({ app: 'taaltuin', v: 2, saved: new Date().toISOString(), data: db }, null, 1)], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `unolinguo-backup-${today()}.json`;
      document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    };
    $('#imp').onchange = (e) => {
      const f = e.target.files[0]; if (!f) return;
      f.text().then((t) => {
        const j = JSON.parse(t);
        if (!j || j.app !== 'taaltuin' || !j.data || !Array.isArray(j.data.profiles)) throw new Error('bad');
        db = j.data; db.active = null; fix(); save();
        renderParent(s.importOk);
      }).catch(() => renderParent(s.importBad));
    };
    $('#back').onclick = renderProfiles;
  }

  // ---------- building a level ----------
  const stat = (c, id) => c.words[id] || { s: 0, n: 0, w: 0, t: 0 };
  function mark(c, id, ok) {
    const w = c.words[id] || (c.words[id] = { s: 0, n: 0, w: 0, t: 0 });
    w.n++; w.t = Date.now();
    if (ok) w.s = Math.min(6, w.s + 1); else { w.w++; w.s = Math.max(0, w.s - 2); }
  }
  // Distractors whose text differs from the answer (and each other) in both languages.
  function others(word, n, pool) {
    const p = profile();
    const bad = new Set([norm(word.t[p.target]), norm(word.t[p.native])]);
    const out = [];
    const tryAdd = (w) => {
      if (out.length >= n || w === word) return;
      if (bad.has(norm(w.t[p.target])) || bad.has(norm(w.t[p.native]))) return;
      bad.add(norm(w.t[p.target])); bad.add(norm(w.t[p.native])); out.push(w);
    };
    shuffle(pool || pw(word.path)).forEach(tryAdd);
    if (out.length < n) shuffle(WORDS.filter((o) => usable(o, p))).forEach(tryAdd);
    return out;
  }
  function uniq(list) {
    const p = profile(), seen = new Set();
    return list.filter((w) => {
      const a = 'n' + norm(w.t[p.native]), b = 't' + norm(w.t[p.target]);
      if (seen.has(a) || seen.has(b)) return false; seen.add(a); seen.add(b); return true;
    });
  }
  function weighted(w) {
    const entries = Object.entries(w); const total = entries.reduce((a, [, v]) => a + v, 0);
    let r = Math.random() * total;
    for (const [k, v] of entries) { r -= v; if (r < 0) return k; }
    return entries[0][0];
  }

  // Words are ordered from easy to harder and split into up to 6 groups. Difficulty 1 to 6 each bring the
  // next group of new words (mixed with a few from earlier groups), 7 and 8 practise each half, 9 and 10 everything.
  // Each difficulty 1-8 brings its own group of about 12 new words (plus a few to review);
  // difficulties 9 and 10 mix the whole path.
  function wordsFor(pa, d) {
    const all = pw(pa), nG = Math.max(1, Math.min(8, Math.ceil(all.length / 12))), size = Math.ceil(all.length / nG);
    const g = Array.from({ length: nG }, (_, i) => all.slice(i * size, (i + 1) * size));
    if (d <= 8) {
      const gi = Math.min(d - 1, nG - 1);
      return g[gi].concat(shuffle(g.slice(0, gi).flat()).slice(0, 6));
    }
    return all;
  }

  function buildLevel(pa, d, k) {
    const p = profile(), c = course(p), D = DIFF[d], voice = canSpeak(p.target);
    const W = wordsFor(pa, d);
    const S = ps(pa).filter((x) => D.tiers.includes(x.tier));
    const size = Math.ceil(W.length / 4);
    const chunks = [0, 1, 2, 3].map((i) => W.slice(i * size, (i + 1) * size));
    let focus, nSent;
    if (k < 4) { focus = chunks[k].concat(shuffle(W.filter((w) => !chunks[k].includes(w))).slice(0, k ? 2 : 1)); nSent = 1; }
    else if (k === 4) { focus = chunks[0].concat(chunks[1]); nSent = 3; }
    else if (k === 5) { focus = chunks[2].concat(chunks[3]); nSent = 3; }
    else if (k === 6) { focus = shuffle(W).slice(0, 6); nSent = 2; }
    else { focus = shuffle(W).slice(0, 8); nSent = 4; }
    if (!S.length) nSent = 0;
    const len = D.len + (k === LEVELS - 1 ? 4 : 0);
    // new words are introduced with picture cards
    const intro = D.pics ? focus.filter((w) => !stat(c, w.id).n).slice(0, 4).map((w) => ({ type: 'pickPic', item: w, isNew: true })) : [];
    // sentences: the least practised first
    const sents = S.slice().sort((a, b) => (stat(c, a.id).n - stat(c, b.id).n) || (Math.random() - 0.5)).slice(0, nSent).map((x) => {
      let types = D.sent.filter((t) => voice || t !== 'buildListen');
      if (x.tier === 3) types = types.filter((t) => t !== 'typeSentence');
      if (!types.length) types = ['buildTarget'];
      return { type: pick(types), item: x };
    });
    const mset = uniq(shuffle(focus)).slice(0, d >= 6 ? 6 : 5);
    const withMatch = mset.length >= 4 && (k >= 2 || d >= 2);
    const nWord = Math.max(3, len - intro.length - sents.length - (withMatch ? 1 : 0));
    const fw = shuffle(focus), list = [];
    for (let i = 0; i < nWord; i++) {
      let t = weighted(D.w);
      if (t === 'listen' && !voice) t = 'toTarget';
      if (t === 'pickPic' && !D.pics) t = 'toTarget';
      list.push({ type: t, item: fw[i % fw.length] });
    }
    if (withMatch) list.splice(Math.floor(list.length / 2), 0, { type: 'match', items: mset });
    const out = intro.concat(shuffle(list));
    // spread the sentences over the second half
    sents.forEach((x, i) => { const at = Math.min(out.length, Math.floor(out.length / 2) + Math.round(((i + 1) * out.length) / (2 * (sents.length + 1)))); out.splice(at, 0, x); });
    for (let i = 1; i < out.length; i++) {
      if (out[i].item && out[i].item === out[i - 1].item) {
        const j = out.findIndex((e, m) => m > i + 1 && e.item !== out[i].item && !e.isNew);
        if (j > 0) [out[i], out[j]] = [out[j], out[i]];
      }
    }
    return out;
  }

  // ---------- running a level ----------
  let L = null;

  function startLevel(pa, d, k) {
    hush();
    showRom = DIFF[d].rom !== false;
    const list = buildLevel(pa, d, k);
    L = { pa, d, k, D: DIFF[d], queue: list, i: 0, total: list.length, solved: 0, wrongs: 0, hints: 0, firstTry: 0, start: Date.now() };
    renderExercise();
  }

  function lessonFrame(inner, opts = {}) {
    const s = ui(), p = profile();
    const pct = Math.round((L.solved / L.total) * 100);
    show(`
      <header class="lbar"><button class="x" id="quit" aria-label="${esc(s.quit)}">✕</button>
        <div class="bar"><i style="width:${pct}%"></i></div>
        <button class="hint-btn" id="hint" aria-label="${esc(s.hint)} ${esc(p.cat.name)}">${catSVG(p.cat, outfitsFor(p), 'head')}<span>💡</span></button>
      </header>
      <div class="hint-bubble" id="hb"></div>
      <section class="ex">${inner}</section>
      <footer class="checkbar" id="cb">
        <div class="fb" id="fb"></div>
        <div class="cb-btns">
          ${opts.noCheck ? '' : `<button class="ghost" id="skip">${esc(s.skip)}</button><button class="primary" id="check" disabled>${esc(s.check)}</button>`}
        </div>
      </footer>`, 'screen-lesson');
    $('#quit').onclick = quitAsk;
  }
  function catTip(text) {
    const hb = $('#hb'); if (!hb) return;
    hb.textContent = `${profile().cat.name}: ${text}`; hb.classList.remove('on'); void hb.offsetWidth; hb.classList.add('on');
  }
  // The cat helps once per exercise; a hint counts like a mistake for the stars.
  function useHint(fn) {
    const b = $('#hint'); if (!b) return;
    b.onclick = () => {
      if (b.dataset.used === '1' || $('#cb').classList.contains('good') || $('#cb').classList.contains('bad')) return;
      if (fn() !== false) { L.hints++; b.dataset.used = '1'; b.classList.add('used'); sfx.meow(); catTip(pick(ui().catSays.hint)); }
    };
  }

  function quitAsk() {
    const s = ui(), p = profile();
    const ov = document.createElement('div'); ov.className = 'overlay';
    ov.innerHTML = `<div class="sheet center">${catSVG(p.cat, outfitsFor(p), 'idle quit-cat')}<h2>${esc(s.quit)}</h2>
      <button class="primary wide" id="no">${esc(s.quitNo)}</button><button class="ghost wide" id="yes">${esc(s.quitYes)}</button></div>`;
    document.body.appendChild(ov);
    $('#no', ov).onclick = () => ov.remove();
    $('#yes', ov).onclick = () => { ov.remove(); hush(); const pa = L.pa; addTime(); L = null; save(); renderPath(pa); };
  }
  function addTime() {
    const p = profile(); if (!L || !p) return;
    p.time[today()] = (p.time[today()] || 0) + Math.min(1800, Math.round((Date.now() - L.start) / 1000));
  }

  const spkBtn = (text, lang, big) => canSpeak(lang) ? `<button class="spk-btn ${big ? 'big' : ''}" data-say="${esc(text)}" data-lang="${lang}" aria-label="speak">🔊</button>` : '';
  const slowBtn = (text, lang) => canSpeak(lang) ? `<button class="spk-btn slow" data-say="${esc(text)}" data-lang="${lang}" data-slow="1" aria-label="slow">🐢</button>` : '';
  function bindSpeak(root = document) {
    $$('.spk-btn', root).forEach((b) => b.onclick = (e) => { e.stopPropagation(); speak(b.dataset.say, b.dataset.lang, !!b.dataset.slow); });
  }

  function renderExercise() {
    if (!L) return;
    if (L.i >= L.queue.length) return finish();
    const ex = L.queue[L.i];
    const p = profile(), s = ui(), tl = p.target, nl = p.native, tname = LANG[tl].name[nl];
    RENDER[ex.type](ex, { p, s, tl, nl, tname });
  }

  function wireCheck(ex, getResult) {
    const btn = $('#check');
    btn.onclick = () => {
      if (btn.dataset.state === 'next') { L.i++; renderExercise(); return; }
      const r = getResult(); if (!r) return;
      result(ex, r.ok, r.answer, r.note, r.sayAfter);
    };
    $('#skip').onclick = () => { const r = getResult(true); result(ex, false, r.answer, null, r.sayAfter); };
  }
  const enable = (on = true) => { const b = $('#check'); if (b && b.dataset.state !== 'next') b.disabled = !on; };

  function streakTick(ok) {
    const p = profile();
    if (ok) { p.st.run++; p.st.bestRun = Math.max(p.st.bestRun, p.st.run); } else p.st.run = 0;
  }

  function result(ex, ok, answer, note, sayAfter) {
    const p = profile(), c = course(p), s = ui();
    ex.tries = (ex.tries || 0) + 1;
    if (ex.item) mark(c, ex.item.id, ok);
    streakTick(ok);
    if (ok) { L.solved++; if (ex.tries === 1) L.firstTry++; sfx.good(); }
    else {
      L.wrongs++; sfx.bad();
      if (ex.tries < 2) L.queue.push({ type: ex.type === 'pickPic' ? 'toTarget' : ex.type, item: ex.item, items: ex.items, tries: ex.tries });
      else L.solved++;
    }
    if (sayAfter) speak(sayAfter, p.target);
    $('#cb').classList.add(ok ? 'good' : 'bad');
    $('#fb').innerHTML = `${catSVG(p.cat, outfitsFor(p), 'head fb-cat')}<div>` + (ok
      ? `<b>✨ ${esc(pick(s.good))}</b>${note ? `<span>${esc(note)}</span>` : ''}`
      : `<b>${esc(s.wrong)}</b><span class="ans">${esc(answer)}</span>${note ? `<span>${esc(note)}</span>` : ''}`) + '</div>';
    $$('.ex button, .ex input, .ex textarea').forEach((el) => { if (!el.classList.contains('spk-btn')) el.disabled = true; });
    const btn = $('#check'); btn.disabled = false; btn.textContent = s.next; btn.dataset.state = 'next'; btn.focus();
    $('#skip').style.display = 'none';
    $('.lbar .bar i').style.width = `${Math.round((L.solved / L.total) * 100)}%`;
  }

  function choiceGrid(opts, render) {
    return `<div class="choices n${opts.length}">${opts.map((o, i) => `<button class="choice" data-i="${i}">${render(o)}</button>`).join('')}</div>`;
  }
  function wireChoices(answerIdx, onPick) {
    let sel = null;
    $$('.choice').forEach((b) => b.onclick = () => {
      $$('.choice').forEach((x) => x.classList.toggle('on', x === b)); sel = Number(b.dataset.i); sfx.tap(); if (onPick) onPick(sel); enable();
    });
    useHint(() => { // the cat hides one wrong answer
      const wrong = $$('.choice').filter((b) => Number(b.dataset.i) !== answerIdx && !b.classList.contains('gone'));
      if (wrong.length < 1) return false;
      const b = pick(wrong); b.classList.add('gone'); b.disabled = true;
      if (sel === Number(b.dataset.i)) { sel = null; enable(false); b.classList.remove('on'); }
      return true;
    });
    return () => sel;
  }
  const nOpts = () => (L ? L.D.choices : 4) - 1;

  const RENDER = {
    pickPic(ex, { s, tl, nl }) {
      const w = ex.item; const opts = shuffle([w, ...others(w, nOpts())]);
      lessonFrame(`${ex.isNew ? `<span class="tag">⭐ ${esc(s.newWord)}</span>` : ''}
        <h2 class="q">${esc(s.pickWhich(w.t[nl]))}</h2>
        ${choiceGrid(opts, (o) => `<span class="pic">${o.emoji}</span><span>${lab(o, tl)}</span>`)}`);
      const get = wireChoices(opts.indexOf(w), (i) => speak(opts[i].t[tl], tl));
      wireCheck(ex, (giveUp) => {
        const i = get(); if (i === null && !giveUp) return null;
        return { ok: !giveUp && opts[i] === w, answer: `${w.emoji} ${full(w, tl)}`, sayAfter: w.t[tl] };
      });
    },
    toNative(ex, { s, tl, nl }) {
      const w = ex.item; const opts = shuffle([w, ...others(w, nOpts())]);
      lessonFrame(`<h2 class="q">${esc(s.translate)}</h2>
        <div class="prompt">${spkBtn(w.t[tl], tl)}<span class="prompt-txt">${lab(w, tl)}</span></div>
        ${choiceGrid(opts, (o) => `<span>${esc(o.t[nl])}</span>`)}`);
      bindSpeak(); speak(w.t[tl], tl);
      const get = wireChoices(opts.indexOf(w));
      wireCheck(ex, (giveUp) => {
        const i = get(); if (i === null && !giveUp) return null;
        return { ok: !giveUp && opts[i] === w, answer: `${w.emoji} ${w.t[nl]}` };
      });
    },
    toTarget(ex, { s, tl, nl, tname }) {
      const w = ex.item; const opts = shuffle([w, ...others(w, nOpts())]);
      const pics = !L || L.D.pics;
      lessonFrame(`<h2 class="q">${esc(s.sayIn(tname))}</h2>
        <div class="prompt">${pics ? `<span class="pic big">${w.emoji}</span>` : ''}<span class="prompt-txt">${esc(w.t[nl])}</span></div>
        ${choiceGrid(opts, (o) => `<span>${lab(o, tl)}</span>`)}`);
      const get = wireChoices(opts.indexOf(w), (i) => speak(opts[i].t[tl], tl));
      wireCheck(ex, (giveUp) => {
        const i = get(); if (i === null && !giveUp) return null;
        return { ok: !giveUp && opts[i] === w, answer: full(w, tl), sayAfter: w.t[tl] };
      });
    },
    listen(ex, { s, tl, nl }) {
      const w = ex.item; const opts = shuffle([w, ...others(w, nOpts())]);
      lessonFrame(`<h2 class="q">${esc(s.listen)}</h2>
        <div class="prompt center">${spkBtn(w.t[tl], tl, true)}${slowBtn(w.t[tl], tl)}</div>
        ${choiceGrid(opts, (o) => `<span>${lab(o, tl)}</span>`)}`);
      bindSpeak(); setTimeout(() => speak(w.t[tl], tl), 250);
      const get = wireChoices(opts.indexOf(w));
      wireCheck(ex, (giveUp) => {
        const i = get(); if (i === null && !giveUp) return null;
        return { ok: !giveUp && opts[i] === w, answer: `${full(w, tl)} = ${w.t[nl]}` };
      });
    },
    type(ex, { s, tl, nl, tname }) {
      const w = ex.item, pics = !L || L.D.pics;
      lessonFrame(`<h2 class="q">${esc(s.typeIt(tname))}</h2>
        <div class="prompt">${pics ? `<span class="pic big">${w.emoji}</span>` : ''}<span class="prompt-txt">${esc(w.t[nl])}</span></div>
        ${typeBox(w.r[tl] ? s.typeLatin : s.typeHere, tl)}`);
      const inp = wireTypeBox();
      const want = w.t[tl], shown = full(w, tl);
      useHint(() => revealLetters(inp, w.r[tl] || want));
      wireCheck(ex, (giveUp) => {
        const got = inp.value;
        if (giveUp) return { ok: false, answer: shown, sayAfter: want };
        if (!got.trim()) return null;
        if (w.r[tl]) { // Greek / Japanese: the script or the latin letters both count
          const g = noAccents(norm(got)).replace(/\s+/g, '');
          const okAny = [want, w.r[tl], stripArticle(want), stripArticle(w.r[tl])].some((v) => noAccents(norm(v)).replace(/\s+/g, '') === g);
          return okAny ? { ok: true, note: shown, sayAfter: want } : { ok: false, answer: shown, sayAfter: want };
        }
        const a = norm(got), b = norm(want);
        if (a === b) return { ok: true, sayAfter: want };
        if (noAccents(a) === noAccents(b)) return { ok: true, note: `${s.accentNote} ${want}`, sayAfter: want };
        const a2 = stripArticle(got), b2 = stripArticle(want);
        if (a2 === b2) return { ok: true, note: `${s.fullNote} ${want}`, sayAfter: want };
        if (noAccents(a2) === noAccents(b2)) return { ok: true, note: `${s.accentNote} ${want}`, sayAfter: want };
        return { ok: false, answer: shown, sayAfter: want };
      });
    },
    typeSentence(ex, { s, tl, nl, tname }) {
      const x = ex.item;
      lessonFrame(`<h2 class="q">${esc(s.typeSent(tname))}</h2>
        <div class="prompt"><span class="prompt-txt">${esc(x.t[nl])}</span></div>
        ${typeBox(x.r[tl] ? s.typeLatin : s.typeHere, tl, true)}`);
      const inp = wireTypeBox();
      const want = x.t[tl], shown = full(x, tl);
      useHint(() => revealLetters(inp, x.r[tl] || want, 4));
      wireCheck(ex, (giveUp) => {
        const got = inp.value;
        if (giveUp) return { ok: false, answer: shown, sayAfter: want };
        if (!got.trim()) return null;
        const squash = (v) => { const n = noAccents(norm(v)); return x.r[tl] ? n.replace(/\s+/g, '') : n; };
        if (norm(got) === norm(want)) return { ok: true, sayAfter: want };
        if ([want, x.r[tl]].some((v) => v && squash(v) === squash(got))) return { ok: true, note: x.r[tl] ? shown : `${s.accentNote} ${want}`, sayAfter: want };
        return { ok: false, answer: shown, sayAfter: want };
      });
    },
    match(ex, { s, tl, nl }) {
      const items = ex.items;
      const left = shuffle(items), right = shuffle(items);
      lessonFrame(`<h2 class="q">${esc(s.match)}</h2>
        <div class="match"><div class="col">${left.map((w) => `<button class="mt" data-id="${w.id}" data-side="n">${esc(w.t[nl])}</button>`).join('')}</div>
        <div class="col">${right.map((w) => `<button class="mt" data-id="${w.id}" data-side="t">${lab(w, tl)}</button>`).join('')}</div></div>`, { noCheck: true });
      let sel = null, left2 = items.length, errors = 0;
      const pairDone = (a, b) => {
        [a, b].forEach((x) => { x.classList.remove('on'); x.classList.add('done'); });
        mark(course(profile()), b.dataset.id, true); left2--; sfx.good(); streakTick(true);
        if (!left2) {
          L.solved++; if (!errors) L.firstTry++;
          $('.lbar .bar i').style.width = `${Math.round((L.solved / L.total) * 100)}%`;
          $('#cb').classList.add('good');
          $('#fb').innerHTML = `${catSVG(profile().cat, outfitsFor(profile()), 'head fb-cat')}<div><b>✨ ${esc(pick(s.good))}</b></div>`;
          $('.cb-btns').innerHTML = `<button class="primary" id="check">${esc(s.next)}</button>`;
          $('#check').onclick = () => { L.i++; renderExercise(); }; $('#check').focus();
        }
      };
      $$('.mt').forEach((b) => b.onclick = () => {
        if (b.classList.contains('done')) return;
        if (b.dataset.side === 't') speak(BY_ID[b.dataset.id].t[tl], tl);
        if (!sel || sel.dataset.side === b.dataset.side) { $$('.mt').forEach((x) => x.classList.remove('on')); b.classList.add('on'); sel = b; sfx.tap(); return; }
        if (sel.dataset.id === b.dataset.id) pairDone(sel, b);
        else {
          errors++; L.wrongs++; sfx.bad(); streakTick(false);
          mark(course(profile()), sel.dataset.id, false);
          [sel, b].forEach((x) => { x.classList.remove('on'); x.classList.add('nope'); setTimeout(() => x.classList.remove('nope'), 500); });
        }
        sel = null;
      });
      useHint(() => { // the cat solves one pair
        const open = $$('.mt[data-side="n"]').filter((x) => !x.classList.contains('done'));
        if (open.length < 2) return false;
        const a = pick(open), b = $(`.mt[data-side="t"][data-id="${a.dataset.id}"]`);
        $$('.mt').forEach((x) => x.classList.remove('on')); sel = null; pairDone(a, b); return true;
      });
    },
    buildNative(ex, ctx) { builder(ex, ctx, 'native'); },
    buildTarget(ex, ctx) { builder(ex, ctx, 'target'); },
    buildListen(ex, ctx) { builder(ex, ctx, 'listen'); },
  };

  function typeBox(ph, tl, big) {
    const field = big
      ? `<textarea rows="2" class="type-in" id="ti" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="${esc(ph)}" lang="${tl}"></textarea>`
      : `<input class="type-in" id="ti" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="${esc(ph)}" lang="${tl}">`;
    return field + (ACCENTS[tl].length ? `<div class="accents">${ACCENTS[tl].map((a) => `<button class="acc" data-a="${esc(a)}">${esc(a)}</button>`).join('')}</div>` : '');
  }
  function wireTypeBox() {
    const inp = $('#ti');
    setTimeout(() => inp.focus(), 50);
    inp.oninput = () => enable(inp.value.trim().length > 0);
    inp.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); if (!$('#check').disabled) $('#check').click(); } };
    $$('.acc').forEach((b) => b.onclick = () => {
      const a = b.dataset.a, st = inp.selectionStart ?? inp.value.length, en = inp.selectionEnd ?? inp.value.length;
      inp.value = inp.value.slice(0, st) + a + inp.value.slice(en); inp.focus(); inp.setSelectionRange(st + a.length, st + a.length); enable(true);
    });
    return inp;
  }
  function revealLetters(inp, answer, n = 2) { // the cat types the next letters
    const target = answer.replace(/[.!?。？！]$/, '');
    let i = 0; const cur = inp.value;
    while (i < cur.length && i < target.length && cur[i].toLowerCase() === target[i].toLowerCase()) i++;
    if (i >= target.length) return false;
    inp.value = target.slice(0, Math.min(target.length, i + n)); inp.focus(); enable(true);
    return true;
  }

  // Sentence builder with a word bank. mode: native (target shown, build native),
  // target (native shown, build target), listen (hear target, build target).
  function builder(ex, { s, tl, nl }, mode) {
    const x = ex.item;
    const outLang = mode === 'native' ? nl : tl;
    const pairs = (o) => { const a = tokens(o.tk[outLang]), b = o.r[outLang] ? tokens(o.r[outLang]) : [];
      return a.map((t, i) => ({ t, r: showRom && b.length === a.length ? b[i] : '' })); };
    const want = pairs(x);
    const wantSet = new Set(want.map((q) => norm(q.t)));
    const pool = [];
    const okS = SENTS.filter((o) => o !== x && usable(o));
    shuffle(okS.filter((o) => o.path === x.path)).concat(shuffle(okS).slice(0, 20)).forEach((o) => pairs(o).forEach((q) => {
      if (!wantSet.has(norm(q.t)) && !pool.some((z) => norm(z.t) === norm(q.t))) pool.push(q);
    }));
    const nExtra = (L && L.D.extra) || Math.min(4, 2 + Math.floor(want.length / 3));
    const tiles = shuffle(want.concat(pool.slice(0, nExtra))).map((q, i) => ({ t: q.t, r: q.r, i }));
    const tileHtml = (o) => esc(o.t) + (o.r ? `<small class="rom">${esc(o.r)}</small>` : '');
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
    const tileOf = (i) => tiles.find((o) => o.i === i);
    const draw = () => {
      $('#al').innerHTML = chosen.map((i) => `<button class="tile in" data-i="${i}">${tileHtml(tileOf(i))}</button>`).join('');
      $$('#bank .tile').forEach((b) => b.classList.toggle('used', chosen.includes(Number(b.dataset.i))));
      $$('#al .tile').forEach((b) => b.onclick = () => { chosen.splice(chosen.indexOf(Number(b.dataset.i)), 1); sfx.tap(); draw(); });
      enable(chosen.length > 0);
    };
    $$('#bank .tile').forEach((b) => b.onclick = () => {
      const i = Number(b.dataset.i); if (chosen.includes(i)) return;
      chosen.push(i); sfx.tap();
      if (outLang === tl) speak(tileOf(i).t, tl);
      draw();
    });
    useHint(() => { // the cat puts the next right tile in place
      let okLen = 0;
      while (okLen < chosen.length && okLen < want.length && norm(tileOf(chosen[okLen]).t) === norm(want[okLen].t)) okLen++;
      if (okLen >= want.length) return false;
      chosen.splice(okLen);
      const nextT = norm(want[okLen].t);
      const tile = tiles.find((o) => norm(o.t) === nextT && !chosen.includes(o.i));
      if (!tile) return false;
      chosen.push(tile.i); draw(); return true;
    });
    wireCheck(ex, (giveUp) => {
      const shown = full(x, outLang);
      if (giveUp) return { ok: false, answer: shown, sayAfter: x.t[tl] };
      if (!chosen.length) return null;
      const got = chosen.map((i) => tileOf(i).t).join(' ');
      const ok = norm(got) === norm(want.map((q) => q.t).join(' '));
      return { ok, answer: shown, sayAfter: x.t[tl] };
    });
  }

  function finish() {
    const p = profile(), c = course(p), s = ui();
    const { pa, d, k } = L;
    const secs = Math.round((Date.now() - L.start) / 1000);
    addTime();
    const mistakes = L.wrongs + L.hints;
    const stars = mistakes <= 1 ? 3 : mistakes <= 3 ? 2 : 1;
    const pct = Math.round((L.firstTry / Math.max(1, L.total)) * 100);
    const xp = 10 + L.firstTry + stars * 2 + (k === LEVELS - 1 ? 10 : 0);
    const outfitsBefore = outfitsFor(p);
    p.xp += xp; p.days[today()] = (p.days[today()] || 0) + xp;
    const ps = pstate(c, pa.id), arr = starsOf(ps, d);
    const prev = arr[k];
    arr[k] = Math.max(arr[k], stars);
    p.st.levels++;
    if (L.wrongs === 0 && L.hints === 0) p.st.perfect++;
    if (k === LEVELS - 1) p.st.bosses++;
    let newDiff = null;
    if (diffDone(ps, d) && ps.d === d && d < MAXD) { ps.d = d + 1; newDiff = d + 1; }
    p.log.push({ day: today(), p: pa.id, l: p.target, d, k, s: stars });
    if (p.log.length > 200) p.log = p.log.slice(-200);
    const fresh = checkTrophies(p);
    const newOutfits = OUTFITS.filter((o) => outfitsFor(p).includes(o.id) && !outfitsBefore.includes(o.id));
    save(); sfx.done();
    walkFrom = !prev && k < LEVELS - 1 ? { pid: pa.id, d, k } : null;
    L = null;
    const L2 = uiLang();
    const shareText = s.shareLevel(p.name, stars, pathTitle(pa), langName(p.target), d);
    const say = pick(stars === 3 ? s.catSays.done3 : stars === 2 ? s.catSays.done2 : s.catSays.done1);
    const hasNext = k < LEVELS - 1;
    show(`<div class="sheet-page center done">
      <div class="confetti">${Array.from({ length: 14 }, (_, i) => `<i style="--d:${i}">${pick(['⭐', '✨', '🐾', '🎉', '💛'])}</i>`).join('')}</div>
      <div class="done-cat"><div class="bubble">${esc(say)}</div>${catSVG(p.cat, outfitsFor(p), 'jump')}</div>
      <div class="big-stars">${[1, 2, 3].map((n) => `<span class="${n <= stars ? 'on' : ''}" style="--n:${n}">★</span>`).join('')}</div>
      <h1>${esc(k === LEVELS - 1 ? s.bossDone : s.levelDone(k + 1))}</h1>
      <p class="mini">${pa.emoji} ${esc(pathTitle(pa))} · ${esc(s.diffN(d))}</p>
      ${newDiff ? `<p class="ok-msg">🔓 ${esc(s.newDiff(newDiff))}</p>` : ''}
      ${newOutfits.map((o) => `<p class="ok-msg">${o.e} ${esc(s.newOutfit(p.cat.name, o.n[L2]))}</p>`).join('')}
      <div class="stats">
        <div><b>+${xp}</b><small>${esc(s.xpEarned)}</small></div>
        <div><b>${pct}%</b><small>${esc(s.correctPct)}</small></div>
        <div><b>${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}</b><small>${esc(s.time)}</small></div>
      </div>
      ${fresh.map((t) => `<div class="new-trophy"><span class="tr-e">${t.e}</span><div><small>${esc(s.trophyNew)}</small><b>${esc(t.n[L2])}</b><small>${esc(t.d[L2])}</small></div>
        <button class="wa sm" data-share-wa="${esc(s.shareTrophy(p.name, t.n[L2]))}">${waIcon}</button></div>`).join('')}
      ${shareBtns(shareText)}
      ${stars ? `<div class="share-row">${rhythmBtn({ e: stars === 3 ? '🌟' : pa.emoji, n: `${pathTitle(pa)}: ${'⭐'.repeat(stars)}`, s: shareText })}</div>` : ''}
      <div class="row-btns col">
        ${hasNext ? `<button class="primary wide" id="next">${esc(s.nextLevel)} →</button>` : ''}
        <button class="${hasNext ? 'ghost' : 'primary'} wide" id="again">${esc(s.again)}</button>
        <button class="ghost wide" id="path">${esc(s.toPath)}</button>
      </div></div>`, 'screen-done');
    bindShare();
    if (hasNext) $('#next').onclick = () => { walkFrom = null; startLevel(pa, d, k + 1); };
    $('#again').onclick = () => { walkFrom = null; startLevel(pa, d, k); };
    $('#path').onclick = () => renderPath(pa, newDiff && k === LEVELS - 1 ? newDiff : d);
  }

  // ---------- what tafels.js (the times tables) needs from here ----------
  window.TT_HOST = {
    toRhythm: (o) => sendToRhythm(o), toRhythmLabel: () => ui().toRhythm,
    lang: uiLang, profile, profiles: () => db.profiles, settings: () => db.settings, save, home: () => renderHome(),
    tafels: (p) => tafelsOf(p), piano: (p) => pianoOf(p), gitaar: (p) => gitaarOf(p), teken: (p) => tekenOf(p), gevoel: (p) => gevoelOf(p), schaak: (p) => schaakOf(p),
    parents: () => db.settings.parents,
    checkTrophies: () => { const p = profile(); if (!p) return; const fresh = checkTrophies(p); save(); fresh.forEach((t) => toast(`${t.e} ${ui().trophyNew} ${t.n[uiLang()]}`)); },
    catSVG: (cls) => { const p = profile(); return catSVG(p ? p.cat : { color: 'ginger' }, p ? outfitsFor(p) : [], cls); },
    catName: () => { const p = profile(); return p ? p.cat.name : 'Mimi'; },
    tick: (ok) => { if (profile()) streakTick(ok); },
    // A finished round counts like a level (the mixed round like a boss level): XP, time, trophies.
    reward({ mixed, firstTry, wrongs, secs }) {
      const p = profile(); if (!p) return { xp: 0, fresh: [] };
      const xp = 10 + firstTry + (mixed ? 10 : 0), L2 = uiLang();
      p.xp += xp; p.days[today()] = (p.days[today()] || 0) + xp;
      p.time[today()] = (p.time[today()] || 0) + Math.min(1800, Math.max(0, secs));
      p.st.levels++; if (!wrongs) p.st.perfect++; if (mixed) p.st.bosses++;
      const fresh = checkTrophies(p); save();
      return { xp, fresh: fresh.map((t) => ({ e: t.e, n: t.n[L2], d: t.d[L2] })) };
    },
  };

  // ---------- go ----------
  if (profile() && !profile().pin) renderHome(); else renderProfiles();
  window.TT_DEBUG = { db: () => db, lesson: () => L, WORDS, SENTS, DIFF, PATHS, buildLevel };
})();
