/* Gevoelens: the emotional check-in inside Unolinguo.
   A kid taps how they feel (an icon), then how big the feeling is on a meter from 1 (green) to 10 (red).
   That is the whole check-in: two taps, and it is saved. After that their companion (their own cat, or
   another animal they pick and name) talks them through it: what happened, where they feel it in their
   body, what they could say, and something to try (balloon breathing, squeeze and let go, the 5 senses
   and more), then how big the feeling is now. The companion remembers what helped last time.
   There are also feeling cards to browse (front: the feeling, back: what can I say, where do I feel it,
   what can I do), and the kid's own stats. Everything stays on the phone in the kid's profile
   (profile.gevoel); nothing is sent anywhere. No XP or stars for feelings: every feeling is fine.
   Runs in a shadow root like the piano, the guitar and drawing; gives window.Gevoel. */
(() => {
'use strict';

const H = () => window.TT_HOST;

/* ---------- Strings ---------- */
const STR = {
  nl: {
    title: 'Hoe voel ik me?', back: 'Terug', checkin: 'Check-in', checkinSub: 'Hoe voel je je nu?', cards: 'Gevoelskaarten', cardsSub: 'Bekijk alle gevoelens',
    stats: 'Mijn gevoelens', statsSub: 'Wat voelde ik, en wat hielp?', buddy: 'Mijn maatje', buddySub: 'Kies wie je helpt',
    pickQ: 'Hoe voel je je nu, {n}?', meterQ: 'Hoe groot is het gevoel?', small: 'klein', big: 'heel groot', done: 'Klaar', skip: 'Sla over', next: 'Verder', ok: 'Oké',
    flip: 'Draai om', flipBack: 'Voorkant', feelNow: 'Dit voel ik nu', sayQ: 'Wat kan ik zeggen?', bodyQ: 'Waar voel ik dat in mijn lichaam?', doQ: 'Wat kan ik doen om me beter te voelen?',
    whyQ: 'Wat gebeurde er?', whereQ: 'Waar voel je het in je lichaam?', canSay: 'Je kunt zeggen:', helpQ: 'Wat wil je proberen?', nowQ: 'Hoe groot is het gevoel nu?',
    didIt: 'Gedaan!', notNow: 'Nu niet', more: 'Nog iets proberen', stop: 'Ik ben klaar', helpedBefore: 'hielp vorige keer', saved: 'Bewaard',
    week: 'Week', month: 'Maand', all: 'Alles', nChecks: 'check-ins', nDays: 'dagen', mostFelt: 'het meest', last14: 'Afgelopen 14 dagen', whatHelped: 'Wat hielp',
    smaller: 'keer kleiner', happened: 'Wat er gebeurde', history: 'Al mijn check-ins', none: 'Nog geen check-ins. Tik op Check-in om te beginnen!', delQ: 'Deze check-in weghalen?', del: 'Weghalen', keep: 'Laten staan',
    avg: 'gem.', noteQ: 'Wil je er iets over vertellen? (mag ook niet)', notePh: 'Schrijf hier…', save: 'Bewaren', buddyName: 'Naam van je maatje', myCat: 'Mijn kat',
    pickFor: 'Kies je maatje', unknownQ: 'Hoe voelt je lichaam?', maybe: 'Misschien voel je je…', stillUnknown: 'Ik weet het nog niet',
    inhale: 'Adem in door je neus…', hold: 'Even vasthouden…', exhale: 'Blaas langzaam uit, als een kaarsje…', squeezeNow: 'Knijp je vuisten héél hard dicht!', letGo: 'Laat los… je handen worden slap en zacht. Voel je het verschil?',
    countTip: 'Tel rustig mee', shakeTip: 'Spring of schud mee!', tapWhenFound: 'Tik als je er een gevonden hebt', round: 'Ronde {i} van {n}',
    s5: '5 dingen die je ziet', s4: '4 dingen die je kunt voelen', s3: '3 dingen die je hoort', s2: '2 dingen die je ruikt', s1: '1 ding dat je proeft',
    g3: 'Noem 3 dingen waar je blij mee bent', ideaAgain: 'Ander idee',
    skipQ: 'Overslaan', nothing: 'Nu even niks', startAct: '▶ Start', pickAct: 'Kies iets om te proberen. Onder elk ding staat wat je dan doet. Je mag ook niks kiezen.',
    moreQ: 'Wil je nog iets anders proberen?', moreYes: 'Ja, nog iets', moreNo: 'Nee, ik ben klaar', of10: '{n} van 10',
    shareQ: 'Wil je papa of mama laten weten hoe je je voelt? Alleen zij krijgen het.', noThanks: 'Nee, dank je', shareSent: 'Je telefoon maakt het bericht klaar. Druk daar op versturen.',
    shareNone: 'Vraag papa of mama om hun telefoonnummer in te stellen (bij Voor ouders). Dan kun je je gevoel naar hen sturen.', send: 'Sturen',
    wa: 'WhatsApp', sms: 'sms', shareTitle: 'Naar wie wil je het sturen?',
    msgHead: '💛 Van {n} (Unolinguo)', msgFeel: 'Ik voel me {f} {e}: {k} van 10.', msgAfter: 'Na {a} is het nu {b} van 10.', msgWhy: 'Het ging over: {w}.', msgWhen: 'Ingecheckt: {d}.',
    talkWho: 'Je kunt het vertellen aan papa, mama, de juf of meester, opa of oma, of een vriend. Je mag ook deze pagina laten zien.',
  },
  en: {
    title: 'How do I feel?', back: 'Back', checkin: 'Check-in', checkinSub: 'How do you feel right now?', cards: 'Feeling cards', cardsSub: 'Look at all the feelings',
    stats: 'My feelings', statsSub: 'What did I feel, and what helped?', buddy: 'My buddy', buddySub: 'Pick who helps you',
    pickQ: 'How do you feel right now, {n}?', meterQ: 'How big is the feeling?', small: 'small', big: 'really big', done: 'Done', skip: 'Skip', next: 'Next', ok: 'OK',
    flip: 'Turn over', flipBack: 'Front', feelNow: 'I feel this now', sayQ: 'What can I say?', bodyQ: 'Where do I feel it in my body?', doQ: 'What can I do to feel better?',
    whyQ: 'What happened?', whereQ: 'Where do you feel it in your body?', canSay: 'You could say:', helpQ: 'What would you like to try?', nowQ: 'How big is the feeling now?',
    didIt: 'Done!', notNow: 'Not now', more: 'Try something else', stop: "I'm done", helpedBefore: 'helped last time', saved: 'Saved',
    week: 'Week', month: 'Month', all: 'All', nChecks: 'check-ins', nDays: 'days', mostFelt: 'most often', last14: 'Last 14 days', whatHelped: 'What helped',
    smaller: 'times smaller', happened: 'What happened', history: 'All my check-ins', none: 'No check-ins yet. Tap Check-in to start!', delQ: 'Remove this check-in?', del: 'Remove', keep: 'Keep it',
    avg: 'avg', noteQ: 'Want to tell something about it? (you don\'t have to)', notePh: 'Write here…', save: 'Save', buddyName: "Your buddy's name", myCat: 'My cat',
    pickFor: 'Pick your buddy', unknownQ: 'How does your body feel?', maybe: 'Maybe you feel…', stillUnknown: "I still don't know",
    inhale: 'Breathe in through your nose…', hold: 'Hold it a moment…', exhale: 'Blow out slowly, like a candle…', squeezeNow: 'Squeeze your fists really tight!', letGo: 'Let go… your hands go floppy and soft. Can you feel the difference?',
    countTip: 'Count along slowly', shakeTip: 'Jump or shake along!', tapWhenFound: 'Tap when you found one', round: 'Round {i} of {n}',
    s5: '5 things you can see', s4: '4 things you can touch', s3: '3 things you can hear', s2: '2 things you can smell', s1: '1 thing you can taste',
    g3: 'Name 3 things you are happy about', ideaAgain: 'Another idea',
    skipQ: 'Skip', nothing: 'Nothing right now', startAct: '▶ Start', pickAct: 'Pick something to try. Under each one it says what you will do. You can also pick nothing.',
    moreQ: 'Do you want to try something else?', moreYes: 'Yes, something else', moreNo: "No, I'm done", of10: '{n} out of 10',
    shareQ: 'Do you want to let mum or dad know how you feel? Only they get it.', noThanks: 'No, thank you', shareSent: 'Your phone gets the message ready. Press send there.',
    shareNone: 'Ask mum or dad to set up their phone number (under For parents). Then you can send your feeling to them.', send: 'Send',
    wa: 'WhatsApp', sms: 'text', shareTitle: 'Who do you want to send it to?',
    msgHead: '💛 From {n} (Unolinguo)', msgFeel: 'I feel {f} {e}: {k} out of 10.', msgAfter: 'After {a} it is now {b} out of 10.', msgWhy: 'It was about: {w}.', msgWhen: 'Checked in: {d}.',
    talkWho: 'You can tell dad, mum, your teacher, grandpa or grandma, or a friend. You can also show them this page.',
  },
};
/* What the companion says. {n} the kid's name, {b} the buddy's name, {f} the feeling, {k} how big. */
const TALK = {
  nl: {
    hello: ['Hoi {n}! Hoe gaat het met je?', 'Hé {n}, fijn dat je er bent!', 'Hallo {n}! Ik ben er voor je.'],
    again: ['Je voelde je vandaag al {f}. Hoe is het nu?'], yesterday: ['Gisteren voelde je je {f}. Hoe gaat het vandaag?'],
    goodSmall: ['Je voelt je {f}. Fijn!', 'Een beetje {f}, wat leuk!'], goodBig: ['Wauw, je voelt je heel erg {f}! Wat fijn!', 'Zo {f}! Daar word ik ook blij van!'],
    hardSmall: ['Je voelt je een beetje {f}. Goed dat je het vertelt.', 'Een klein beetje {f}. Dat mag er zijn.'],
    hardMid: ['Je voelt je {f}, een {k}. Dat is best een groot gevoel. Goed dat je het vertelt.', 'Je bent {f}. Dat is niet fijn. Ik blijf bij je.'],
    hardBig: ['Je voelt je heel erg {f}, een {k}. Dat is een héél groot gevoel. Je hoeft het niet alleen te doen.', 'Wat een groot gevoel, {n}. Ik ben bij je. Zullen we eerst samen rustig ademen?'],
    okFeel: ['Alle gevoelens mogen er zijn.', 'Het is oké om je zo te voelen.', 'Gevoelens komen en gaan, net als wolken.'],
    tellGrown: 'Vertel het ook aan een grote mens die je vertrouwt. Samen is het lichter.',
    often: 'Je hebt deze week vaak grote, moeilijke gevoelens gehad. Laat je ze aan een grote mens zien? Je kunt deze pagina laten zien.',
    remember: 'Vorige keer dat je je {f} voelde, hielp {a}. Zullen we dat weer proberen?',
    lower: ['Kijk! Het gevoel is kleiner geworden: van {a} naar {b}. Goed gedaan!', 'Van {a} naar {b}! Jij bent sterk.'],
    same: ['Het gevoel is nog even groot. Dat mag. Soms duurt het even.', 'Nog steeds een {b}. Zullen we nog iets proberen?'],
    higher: ['Het gevoel is groter geworden. Dan is het extra goed om het aan een grote mens te vertellen.'],
    goodEnd: ['Wat fijn dat je dit met me deelt!', 'Bewaar dit fijne gevoel maar goed!'],
    bye: ['Fijn dat je incheckte, {n}. Je mag altijd terugkomen!', 'Dank je wel voor het vertellen. Ik ben er als je me nodig hebt.', 'Goed gedaan, {n}! Tot de volgende keer.'],
    unknown: 'Soms weet je niet precies wat je voelt. Dat is heel normaal. Zullen we samen zoeken?',
    unknownStill: 'Dat is ook goed. Je hoeft het niet te weten. Wil je iets proberen waar je je fijner door voelt?',
    afterAct: ['Goed gedaan!', 'Knap hoor!', 'Super!'],
    noteSaved: 'Ik heb het bewaard. Dank je wel dat je het vertelt.',
  },
  en: {
    hello: ['Hi {n}! How are you doing?', 'Hey {n}, good to see you!', "Hello {n}! I'm here for you."],
    again: ['You already felt {f} today. How is it now?'], yesterday: ['Yesterday you felt {f}. How are you today?'],
    goodSmall: ['You feel {f}. Lovely!', 'A little {f}, how nice!'], goodBig: ['Wow, you feel really {f}! How lovely!', 'So {f}! That makes me happy too!'],
    hardSmall: ['You feel a little {f}. Good that you tell me.', "A little bit {f}. That's allowed."],
    hardMid: ["You feel {f}, a {k}. That's quite a big feeling. Good that you tell me.", "You're {f}. That's not nice. I'll stay with you."],
    hardBig: ["You feel really {f}, a {k}. That's a very big feeling. You don't have to do this alone.", "What a big feeling, {n}. I'm with you. Shall we breathe calmly together first?"],
    okFeel: ['All feelings are allowed.', "It's OK to feel like this.", 'Feelings come and go, like clouds.'],
    tellGrown: 'Tell a grown-up you trust too. Together it feels lighter.',
    often: 'You had a lot of big, hard feelings this week. Will you show them to a grown-up? You can show them this page.',
    remember: 'Last time you felt {f}, {a} helped. Shall we try that again?',
    lower: ['Look! The feeling got smaller: from {a} to {b}. Well done!', 'From {a} to {b}! You are strong.'],
    same: ["The feeling is just as big. That's OK. Sometimes it takes a while.", 'Still a {b}. Shall we try something else?'],
    higher: ['The feeling got bigger. Then it is extra good to tell a grown-up.'],
    goodEnd: ['So nice that you share this with me!', 'Keep this lovely feeling!'],
    bye: ['Good that you checked in, {n}. You can always come back!', "Thank you for telling me. I'm here when you need me.", 'Well done, {n}! See you next time.'],
    unknown: "Sometimes you don't know exactly what you feel. That's very normal. Shall we find out together?",
    unknownStill: "That's fine too. You don't have to know. Want to try something that helps you feel better?",
    afterAct: ['Well done!', 'Great job!', 'Super!'],
    noteSaved: 'I saved it. Thank you for telling me.',
  },
};
const lang = () => (H().lang() === 'en' ? 'en' : 'nl');
const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (_, x) => v[x] ?? '');
const t = (k, v = {}) => fill(STR[lang()][k] ?? STR.en[k] ?? k, v);
const tr = o => (o ? o[lang()] || o.en : '');
const pickOne = a => a[Math.floor(Math.random() * a.length)];
const talk = (k, v = {}) => { const x = TALK[lang()][k]; return fill(Array.isArray(x) ? pickOne(x) : x, v); };

/* ---------- The feelings ----------
   good: a pleasant feeling (the companion celebrates it instead of helping it get smaller).
   say / body / do: the back of the card. help: what the companion offers first. */
const F = (id, e, c, good, nl, en, help, back) => ({ id, e, c, good, w: { nl, en }, help, ...back });
const B = (nl, en) => ({ nl, en });
const FEELINGS = [
  F('blij', '😄', '#ffd23f', true, 'blij', 'happy', ['share', 'celebrate', 'grateful'], {
    say: B(['Ik ben blij!', 'Dit vind ik leuk.', 'Doe je mee?', 'Dank je wel!'], ['I feel happy!', 'I really like this.', 'Do you want to join in?', 'Thank you!']),
    body: B(['Een warm gevoel in mijn buik', 'Ik moet steeds lachen', 'Ik wil springen of dansen', 'Mijn lijf voelt licht'], ['A warm feeling in my tummy', 'I keep smiling', 'I want to jump or dance', 'My body feels light']),
    do: B(['Vertel het aan iemand', 'Doe een vreugdedansje', 'Onthoud wat je blij maakte', 'Maak iemand anders ook blij'], ['Tell someone about it', 'Do a happy dance', 'Remember what made you happy', 'Make someone else happy too']) }),
  F('trots', '😎', '#ffb020', true, 'trots', 'proud', ['share', 'celebrate', 'kind'], {
    say: B(['Kijk wat ik gedaan heb!', 'Dat heb ik zelf gedaan.', 'Ik heb goed geoefend.', 'Ik ben trots op mezelf.'], ['Look what I did!', 'I did that myself.', 'I practised hard.', "I'm proud of myself."]),
    body: B(['Ik sta rechtop', 'Mijn borst voelt groot', 'Een lach op mijn gezicht', 'Warm vanbinnen'], ['I stand up tall', 'My chest feels big', 'A smile on my face', 'Warm inside']),
    do: B(['Laat het aan iemand zien', 'Geef jezelf een compliment', 'Denk aan hoe je het deed', 'Bedenk wat je nu wilt leren'], ['Show it to someone', 'Give yourself a compliment', 'Think about how you did it', 'Think of what to learn next']) }),
  F('kalm', '😌', '#8fd3a8', true, 'kalm', 'calm', ['grateful', 'kind', 'rest'], {
    say: B(['Ik voel me rustig.', 'Het is fijn zo.', 'Ik heb het naar mijn zin.', 'Ik ben er klaar voor.'], ['I feel calm.', 'This feels nice.', "I'm having a good time.", "I'm ready."]),
    body: B(['Mijn adem gaat langzaam', 'Mijn schouders zijn los', 'Mijn buik is zacht', 'Mijn hoofd is stil'], ['My breathing is slow', 'My shoulders are loose', 'My tummy is soft', 'My head is quiet']),
    do: B(['Geniet ervan', 'Lees of teken iets', 'Onthoud hoe dit voelt', 'Help iemand anders rustig te worden'], ['Enjoy it', 'Read or draw something', 'Remember how this feels', 'Help someone else feel calm']) }),
  F('enthousiast', '🤩', '#ff9f43', true, 'enthousiast', 'excited', ['share', 'celebrate', 'breathe'], {
    say: B(['Ik heb er zin in!', 'Wanneer gaan we?', 'Dit wordt leuk!', 'Ik kan bijna niet wachten.'], ["I can't wait!", 'When are we going?', 'This will be fun!', 'I can hardly wait.']),
    body: B(['Kriebels in mijn buik', 'Ik kan niet stilzitten', 'Mijn hart klopt snel', 'Ik praat heel snel'], ['Butterflies in my tummy', "I can't sit still", 'My heart beats fast', 'I talk very fast']),
    do: B(['Vertel waar je zin in hebt', 'Beweeg lekker', 'Adem rustig als het te veel wordt', 'Maak een plannetje'], ["Tell what you're looking forward to", 'Have a good move', 'Breathe calmly if it gets too much', 'Make a little plan']) }),
  F('geliefd', '🥰', '#ff8fb8', true, 'geliefd', 'loved', ['share', 'hug', 'grateful'], {
    say: B(['Ik vind je lief.', 'Fijn dat je er bent.', 'Mag ik een knuffel?', 'Dank je wel!'], ['I love you.', "I'm glad you're here.", 'Can I have a hug?', 'Thank you!']),
    body: B(['Warm in mijn hart', 'Een zacht gevoel', 'Ik wil knuffelen', 'Een glimlach'], ['Warm in my heart', 'A soft feeling', 'I want to hug', 'A smile']),
    do: B(['Geef een knuffel', 'Zeg iets liefs', 'Maak een tekening voor iemand', 'Denk aan wie van je houdt'], ['Give a hug', 'Say something kind', 'Make a drawing for someone', 'Think of who loves you']) }),
  F('moe', '😴', '#b9b4e8', false, 'moe', 'tired', ['rest', 'drink', 'breathe'], {
    say: B(['Ik ben moe.', 'Ik wil even rusten.', 'Mag ik even stoppen?', 'Ik heb slaap.'], ["I'm tired.", 'I want to rest for a bit.', 'Can I stop for a moment?', "I'm sleepy."]),
    body: B(['Zware ogen', 'Ik gaap veel', 'Mijn armen en benen zijn slap', 'Ik kan me niet goed concentreren'], ['Heavy eyes', 'I yawn a lot', 'My arms and legs feel floppy', "I can't concentrate well"]),
    do: B(['Ga even liggen of zitten', 'Drink water of eet iets', 'Ga op tijd naar bed', 'Doe iets rustigs'], ['Lie or sit down for a bit', 'Drink water or have a snack', 'Go to bed on time', 'Do something quiet']) }),
  F('verveeld', '🥱', '#c9c3b6', false, 'verveeld', 'bored', ['idea', 'outside', 'shake'], {
    say: B(['Ik verveel me.', 'Ik weet niet wat ik moet doen.', 'Wil je met me spelen?', 'Heb jij een idee?'], ["I'm bored.", "I don't know what to do.", 'Do you want to play with me?', 'Do you have an idea?']),
    body: B(['Ik zucht veel', 'Mijn lijf voelt slap', 'Ik wiebel met mijn benen', 'De tijd gaat langzaam'], ['I sigh a lot', 'My body feels floppy', 'I wiggle my legs', 'Time goes slowly']),
    do: B(['Bedenk iets nieuws', 'Ga naar buiten', 'Bouw, teken of lees iets', 'Vraag iemand om mee te spelen'], ['Think of something new', 'Go outside', 'Build, draw or read something', 'Ask someone to play']) }),
  F('onzeker', '😕', '#f6c48a', false, 'onzeker', 'unsure', ['kind', 'talk', 'breathe'], {
    say: B(['Ik weet niet of ik het kan.', 'Wil je me helpen?', 'Ik vind dit spannend.', 'Mag ik het eerst zien?'], ["I don't know if I can do it.", 'Can you help me?', 'This feels scary to me.', 'Can I see it first?']),
    body: B(['Kriebels in mijn buik', 'Ik bijt op mijn nagels', 'Ik word stil', 'Ik kijk naar de grond'], ['Butterflies in my tummy', 'I bite my nails', 'I go quiet', 'I look at the floor']),
    do: B(['Zeg tegen jezelf: ik probeer het', 'Vraag om hulp', 'Begin met een klein stapje', 'Denk aan iets wat je al kunt'], ["Tell yourself: I'll give it a try", 'Ask for help', 'Start with one small step', 'Think of something you can already do']) }),
  F('verdrietig', '😢', '#6fa8ff', false, 'verdrietig', 'sad', ['hug', 'talk', 'music'], {
    say: B(['Ik ben verdrietig.', 'Ik heb een knuffel nodig.', 'Wil je bij me blijven?', 'Ik wil er later over praten.'], ["I'm sad.", 'I need a hug.', 'Will you stay with me?', 'I want to talk about it later.']),
    body: B(['Tranen in mijn ogen', 'Een brok in mijn keel', 'Mijn lijf voelt zwaar', 'Pijn in mijn buik'], ['Tears in my eyes', 'A lump in my throat', 'My body feels heavy', 'A tummy ache']),
    do: B(['Huil maar, dat mag', 'Knuffel iemand of je knuffel', 'Vertel wat er is', 'Luister naar fijne muziek'], ["Have a cry, that's OK", 'Hug someone or your cuddly toy', "Tell what's wrong", 'Listen to some nice music']) }),
  F('teleurgesteld', '😞', '#8fb2d9', false, 'teleurgesteld', 'disappointed', ['kind', 'talk', 'idea'], {
    say: B(['Ik had me erop verheugd.', 'Jammer dat het niet doorgaat.', 'Dit had ik anders gehoopt.', 'Kunnen we het een andere keer doen?'], ['I was looking forward to it.', "Too bad it's not happening.", 'I hoped this would go differently.', 'Can we do it another time?']),
    body: B(['Mijn schouders hangen', 'Een zwaar gevoel', 'Ik wil huilen', 'Ik heb geen zin meer'], ['My shoulders droop', 'A heavy feeling', 'I want to cry', "I don't feel like anything"]),
    do: B(['Zeg wat je jammer vindt', 'Bedenk iets anders leuks', 'Maak een nieuw plan', 'Wees lief voor jezelf'], ["Say what you're sad about", 'Think of something else fun', 'Make a new plan', 'Be kind to yourself']) }),
  F('eenzaam', '🥺', '#9db8d6', false, 'eenzaam', 'lonely', ['talk', 'hug', 'kind'], {
    say: B(['Ik voel me alleen.', 'Mag ik meedoen?', 'Wil je met me spelen?', 'Ik mis iemand.'], ['I feel alone.', 'Can I join in?', 'Do you want to play with me?', 'I miss someone.']),
    body: B(['Een leeg gevoel', 'Ik wil huilen', 'Ik word stil', 'Mijn buik doet pijn'], ['An empty feeling', 'I want to cry', 'I go quiet', 'My tummy hurts']),
    do: B(['Vraag of je mee mag doen', 'Bel of zoek iemand op', 'Knuffel je huisdier of knuffel', 'Vertel het aan een grote mens'], ['Ask if you can join in', 'Call or visit someone', 'Cuddle your pet or cuddly toy', 'Tell a grown-up']) }),
  F('bang', '😨', '#9b7fe0', false, 'bang', 'scared', ['breathe', 'senses', 'talk'], {
    say: B(['Ik ben bang.', 'Wil je bij me blijven?', 'Mag het licht aan?', 'Kun je me helpen?'], ["I'm scared.", 'Will you stay with me?', 'Can the light stay on?', 'Can you help me?']),
    body: B(['Mijn hart klopt snel', 'Ik tril', 'Koude of zweterige handen', 'Ik wil wegrennen of verstoppen'], ['My heart beats fast', "I'm shaking", 'Cold or sweaty hands', 'I want to run away or hide']),
    do: B(['Adem langzaam in en uit', 'Zoek iemand die je vertrouwt', 'Kijk om je heen: wat zie je?', 'Knuffel iets zachts'], ['Breathe in and out slowly', 'Find someone you trust', 'Look around: what do you see?', 'Hug something soft']) }),
  F('bezorgd', '😟', '#7c9be8', false, 'bezorgd', 'worried', ['talk', 'breathe', 'senses'], {
    say: B(['Ik maak me zorgen.', 'Wat gaat er gebeuren?', 'Ik blijf erover nadenken.', 'Kunnen we erover praten?'], ["I'm worried.", 'What is going to happen?', 'I keep thinking about it.', 'Can we talk about it?']),
    body: B(['Een knoop in mijn buik', 'Veel gedachten in mijn hoofd', 'Ik slaap slecht', 'Gespannen schouders'], ['A knot in my tummy', 'Lots of thoughts in my head', "I can't sleep well", 'Tense shoulders']),
    do: B(['Vertel je zorgen aan iemand', 'Schrijf of teken ze op', 'Adem rustig in en uit', 'Denk: wat kan ik nú doen?'], ['Tell someone your worries', 'Write or draw them', 'Breathe calmly in and out', 'Think: what can I do right now?']) }),
  F('boos', '😠', '#ff5b4f', false, 'boos', 'angry', ['breathe', 'squeeze', 'shake'], {
    say: B(['Ik vind dit niet fijn.', 'Stop, ik heb even ruimte nodig.', 'Dit maakt me boos.', 'Ik wil er later over praten.'], ["I don't like this.", 'Stop, I need some space.', 'This makes me angry.', 'I want to talk about it later.']),
    body: B(['Gebalde vuisten', 'Een heet hoofd', 'Mijn hart bonst', 'Spanning in mijn schouders'], ['Clenched fists', 'A hot face', 'My heart is pounding', 'Tense shoulders']),
    do: B(['Diep ademhalen', 'Tel tot 10', 'Ga even ergens anders heen', 'Stamp of spring het eruit'], ['Take deep breaths', 'Count to 10', 'Go somewhere else for a bit', 'Stamp or jump it out']) }),
  F('gefrustreerd', '😤', '#ff7a45', false, 'gefrustreerd', 'frustrated', ['count', 'squeeze', 'kind'], {
    say: B(['Het lukt niet!', 'Kun je me helpen?', 'Ik wil even pauze.', 'Ik probeer het straks nog eens.'], ["It's not working!", 'Can you help me?', 'I want a break.', "I'll try again later."]),
    body: B(['Ik knars met mijn tanden', 'Een heet gezicht', 'Ik wil iets gooien', 'Strakke spieren'], ['I grind my teeth', 'A hot face', 'I want to throw something', 'Tight muscles']),
    do: B(['Neem even pauze', 'Vraag om hulp', 'Probeer het in kleine stukjes', 'Zeg: ik kan het nog niet, maar ik leer het'], ['Take a short break', 'Ask for help', 'Try it in small pieces', "Say: I can't do it yet, but I'm learning"]) }),
  F('jaloers', '😒', '#7ccf5a', false, 'jaloers', 'jealous', ['grateful', 'talk', 'breathe'], {
    say: B(['Ik wil dat ook.', 'Het is oké om jaloers te zijn.', 'Ik heb ook aandacht nodig.', 'Mag ik ook een keer?'], ['I want that too.', "It's OK to feel jealous.", 'I need some attention too.', 'Can I have a turn too?']),
    body: B(['Een knoop in mijn maag', 'Druk op mijn borst', 'Een warm gezicht', 'Onrustige handen'], ['A knot in my tummy', 'Pressure on my chest', 'A warm face', 'Restless hands']),
    do: B(['Zeg wat je ook graag wilt', 'Denk aan wat jij goed kunt', 'Noem 3 dingen waar je blij mee bent', 'Praat erover met iemand'], ['Say what you would like too', "Think of what you're good at", 'Name 3 things you are happy about', 'Talk about it with someone']) }),
  F('overprikkeld', '🤯', '#f06fd0', false, 'overprikkeld', 'overwhelmed', ['rest', 'breathe', 'senses'], {
    say: B(['Het is me te veel.', 'Het is te druk.', 'Ik heb rust nodig.', 'Mag het even stil zijn?'], ["It's too much for me.", "It's too busy.", 'I need some quiet.', 'Can it be quiet for a bit?']),
    body: B(['Mijn hoofd zit vol', 'Geluiden zijn te hard', 'Ik wil mijn oren dichtdoen', 'Ik word onrustig of moe'], ['My head is full', 'Sounds are too loud', 'I want to cover my ears', 'I get restless or tired']),
    do: B(['Zoek een rustig plekje', 'Doe je ogen even dicht', 'Adem langzaam in en uit', 'Zet je koptelefoon op'], ['Find a quiet spot', 'Close your eyes for a bit', 'Breathe in and out slowly', 'Put your headphones on']) }),
  F('beschaamd', '😳', '#ff9e9e', false, 'beschaamd', 'embarrassed', ['kind', 'breathe', 'talk'], {
    say: B(['Dat vond ik gênant.', 'Oeps, dat ging mis.', 'Wil je niet lachen?', 'Iedereen maakt fouten.'], ['That was embarrassing.', 'Oops, that went wrong.', 'Please don\'t laugh.', 'Everyone makes mistakes.']),
    body: B(['Rode wangen', 'Een warm gezicht', 'Ik wil me verstoppen', 'Ik kijk naar de grond'], ['Red cheeks', 'A warm face', 'I want to hide', 'I look at the floor']),
    do: B(['Zeg: iedereen maakt fouten', 'Lach er samen om, als dat kan', 'Vertel het aan iemand die je vertrouwt', 'Wees lief voor jezelf'], ['Say: everyone makes mistakes', 'Laugh about it together, if you can', 'Tell someone you trust', 'Be kind to yourself']) }),
];
const UNKNOWN = F('weetniet', '🤔', '#d8d2c4', false, 'ik weet het niet', "I don't know", ['breathe', 'senses', 'talk'], {
  say: B(['Ik weet niet wat ik voel.', 'Er is iets, maar ik weet niet wat.', 'Kun je even bij me zitten?'], ["I don't know what I feel.", "Something's up, but I don't know what.", 'Can you sit with me for a bit?']),
  body: B([], []), do: B([], []) });
const ALL = FEELINGS.concat([UNKNOWN]);
const fById = id => ALL.find(f => f.id === id) || UNKNOWN;
const fWord = f => f.w[lang()];
const fWordCap = f => { const w = fWord(f); return w.charAt(0).toUpperCase() + w.slice(1); };
/* The menu shows these six to start a check-in in one tap. */
const QUICK = ['blij', 'kalm', 'moe', 'verdrietig', 'boos', 'bang'];

/* "I don't know": how the body feels, and which feelings might go with it. */
const BODYFEEL = [
  { id: 'heet', e: '🔥', w: B('warm of heet', 'warm or hot'), f: ['boos', 'gefrustreerd', 'beschaamd'] },
  { id: 'kriebel', e: '🦋', w: B('kriebels in mijn buik', 'butterflies in my tummy'), f: ['bang', 'bezorgd', 'enthousiast'] },
  { id: 'zwaar', e: '🪨', w: B('zwaar', 'heavy'), f: ['verdrietig', 'moe', 'teleurgesteld'] },
  { id: 'onrustig', e: '⚡', w: B('onrustig', 'restless'), f: ['overprikkeld', 'bezorgd', 'enthousiast'] },
  { id: 'leeg', e: '☁️', w: B('leeg', 'empty'), f: ['verveeld', 'eenzaam', 'moe'] },
  { id: 'licht', e: '🌞', w: B('licht en fijn', 'light and nice'), f: ['blij', 'kalm', 'trots'] },
];

/* What happened (optional, more than one is fine). */
const WHY = [
  { id: 'school', e: '🏫', w: B('school', 'school') }, { id: 'vrienden', e: '👫', w: B('vrienden', 'friends') },
  { id: 'thuis', e: '🏠', w: B('thuis', 'home') }, { id: 'broerzus', e: '👧', w: B('broer of zus', 'brother or sister') },
  { id: 'spelen', e: '🎮', w: B('spelen of gamen', 'playing or gaming') }, { id: 'sport', e: '⚽', w: B('sport', 'sport') },
  { id: 'moehonger', e: '🍽️', w: B('moe of honger', 'tired or hungry') }, { id: 'nieuw', e: '🆕', w: B('iets nieuws', 'something new') },
  { id: 'dier', e: '🐾', w: B('een dier', 'an animal') }, { id: 'weetniet', e: '🤷', w: B('weet ik niet', "I don't know") },
];

/* Things to try. kind 'guide': the companion does it with the kid on the screen. */
const ACTS = [
  { id: 'breathe', e: '🎈', w: B('Ballon-ademhaling', 'Balloon breathing'), guide: true,
    how: B('Langzaam in- en uitademen. Dat maakt je lijf rustig.', 'Breathe in and out slowly. It calms your body.'),
    intro: B('Als een gevoel groot is, gaat je adem snel. Langzaam ademen vertelt je lijf: het is oké. Leg een hand op je buik. Je buik is een ballon: adem in door je neus en de ballon wordt groot. Blaas uit door je mond, heel langzaam, en de ballon wordt weer klein. We doen het 4 keer samen.',
      'When a feeling is big, your breathing gets fast. Breathing slowly tells your body: it is OK. Put a hand on your tummy. Your tummy is a balloon: breathe in through your nose and the balloon gets big. Blow out through your mouth, very slowly, and the balloon gets small again. We do it 4 times together.') },
  { id: 'squeeze', e: '✊', w: B('Knijpen en loslaten', 'Squeeze and let go'), guide: true,
    how: B('Heel hard knijpen, dan los. Je spieren worden zacht.', 'Squeeze hard, then let go. Your muscles go soft.'),
    intro: B('Een groot gevoel gaat in je spieren zitten. Zo krijg je het eruit: maak twee vuisten en knijp zo hard als je kunt, terwijl we tot 5 tellen. Dan laat je los en worden je handen slap en zacht, als spaghetti. We doen het 3 keer.',
      'A big feeling sits in your muscles. This gets it out: make two fists and squeeze as hard as you can while we count to 5. Then let go and your hands go floppy and soft, like spaghetti. We do it 3 times.') },
  { id: 'count', e: '🔢', w: B('Tel tot 10', 'Count to 10'), guide: true,
    how: B('Langzaam tellen geeft je hoofd even rust.', 'Counting slowly gives your head a rest.'),
    intro: B('Tellen geeft je hoofd iets anders om aan te denken, zodat het gevoel even kan zakken. Ik laat de getallen zien. Zeg ze zachtjes mee en adem rustig bij elk getal.',
      'Counting gives your head something else to think about, so the feeling can settle. I show the numbers. Say them quietly with me and breathe calmly at each number.') },
  { id: 'shake', e: '💃', w: B('Schud het eruit', 'Shake it out'), guide: true,
    how: B('Springen en schudden. Het gevoel gaat je lijf uit.', 'Jump and shake. The feeling leaves your body.'),
    intro: B('Een gevoel geeft je lijf veel energie. Die mag eruit! Ga staan. Bij elk getal spring je of schud je je handen, armen en benen. We gaan tot 10.',
      'A feeling gives your body lots of energy. Let it out! Stand up. At each number you jump or shake your hands, arms and legs. We go up to 10.') },
  { id: 'senses', e: '👀', w: B('5 dingen zien', '5 things you see'), guide: true,
    how: B('Kijken, voelen en luisteren. Je komt weer in het nu.', 'Look, touch and listen. You come back to now.'),
    intro: B('Als je hoofd vol zit, helpt het om goed om je heen te kijken. Ik vraag je om dingen te zoeken: eerst 5 die je ziet, dan 4 die je kunt aanraken, 3 die je hoort, 2 die je ruikt en 1 die je proeft. Voor elk ding dat je vindt, tik je op een rondje.',
      'When your head is full, it helps to look around carefully. I ask you to find things: first 5 you see, then 4 you can touch, 3 you hear, 2 you smell and 1 you taste. For each thing you find, tap a circle.') },
  { id: 'grateful', e: '🙏', w: B('3 fijne dingen', '3 good things'), guide: true,
    how: B('Denk aan 3 dingen waar je blij mee bent.', 'Think of 3 things you are happy about.'),
    intro: B('Denk aan iets fijns: een vriend, je knuffel, iets lekkers, iets wat je vandaag deed. Tik op een rondje voor elk fijn ding dat je bedenkt.',
      'Think of something nice: a friend, your cuddly toy, something tasty, something you did today. Tap a circle for each good thing you think of.') },
  { id: 'kind', e: '💛', w: B('Lieve woorden', 'Kind words'), guide: true,
    how: B('{b} zegt iets liefs tegen je.', '{b} says something kind to you.'),
    intro: B('Ik zeg een paar lieve dingen tegen je. Zeg ze in je hoofd tegen jezelf.', 'I will say a few kind things to you. Say them to yourself in your head.') },
  { id: 'idea', e: '💡', w: B('Een idee van {b}', 'An idea from {b}'), guide: true,
    how: B('Iets leuks om te doen, als je niet weet wat.', "Something fun to do, when you don't know what."),
    intro: B('Ik bedenk iets leuks voor je. Vind je het niks? Dan bedenk ik een ander idee.', "I'll think of something fun for you. Don't like it? Then I'll think of another idea.") },
  { id: 'talk', e: '🗣️', w: B('Praat met een grote mens', 'Talk to a grown-up'), how: B('Vertel het aan iemand die je vertrouwt.', 'Tell someone you trust.'), tip: B('Zoek iemand die je vertrouwt en vertel hoe je je voelt.', 'Find someone you trust and tell them how you feel.') },
  { id: 'hug', e: '🧸', w: B('Knuffelen', 'A cuddle'), how: B('Iemand of je knuffel stevig vasthouden.', 'Hold someone or your cuddly toy tight.'), tip: B('Knuffel iemand, je huisdier of je liefste knuffel. Even stevig vasthouden.', 'Hug someone, your pet or your favourite cuddly toy. Hold on tight for a bit.') },
  { id: 'rest', e: '🛋️', w: B('Rustig plekje', 'A quiet spot'), how: B('Even ergens zitten waar het stil is.', 'Sit somewhere quiet for a bit.'), tip: B('Zoek een rustig plekje. Ga lekker zitten of liggen en doe je ogen even dicht.', 'Find a quiet spot. Sit or lie down comfortably and close your eyes for a bit.') },
  { id: 'drink', e: '🥤', w: B('Water of een hapje', 'Water or a snack'), how: B('Soms heeft je lijf gewoon iets nodig.', 'Sometimes your body just needs something.'), tip: B('Drink een glas water of eet iets kleins. Soms helpt dat al.', 'Drink a glass of water or have a small snack. Sometimes that already helps.') },
  { id: 'music', e: '🎵', w: B('Fijne muziek', 'Nice music'), how: B('Een liedje luisteren of zingen.', 'Listen to or sing a song.'), tip: B('Luister naar een liedje dat je fijn vindt, of zing het zelf.', 'Listen to a song you like, or sing it yourself.') },
  { id: 'outside', e: '🌳', w: B('Naar buiten', 'Go outside'), how: B('Frisse lucht maakt je hoofd leeg.', 'Fresh air clears your head.'), tip: B('Ga even naar buiten. Voel de wind en kijk naar de lucht.', 'Go outside for a bit. Feel the wind and look at the sky.') },
  { id: 'draw', e: '🖍️', w: B('Teken je gevoel', 'Draw your feeling'), how: B('Op papier laten zien hoe het voelt.', 'Show on paper how it feels.'), tip: B('Pak papier en teken hoe je gevoel eruitziet. Welke kleur heeft het?', 'Get some paper and draw what your feeling looks like. What colour is it?') },
  { id: 'share', e: '💬', w: B('Vertel het aan iemand', 'Tell someone'), how: B('Fijne dingen worden fijner als je ze deelt.', 'Good things get better when you share them.'), tip: B('Vertel aan iemand waarom je je zo voelt. Fijne dingen worden nog fijner als je ze deelt!', 'Tell someone why you feel like this. Good things get even better when you share them!') },
  { id: 'celebrate', e: '🎉', w: B('Vier het!', 'Celebrate!'), how: B('Een dansje of een high five.', 'A dance or a high five.'), tip: B('Doe een vreugdedansje of geef iemand een high five!', 'Do a happy dance or give someone a high five!') },
];
const aById = id => ACTS.find(a => a.id === id);
const actName = a => fill(tr(a.w), { b: buddyName() });
const IDEAS = B(['Bouw een hut van kussens', 'Teken een fantasiedier', 'Speel schaak tegen de kat', 'Lees een boek', 'Ga een rondje buiten lopen', 'Maak muziek op de piano', 'Bedenk een verhaal', 'Doe een dansje op je liefste liedje', 'Bouw iets met blokken of lego', 'Speel een spelletje met iemand', 'Help met koken of bakken', 'Maak een kaartje voor iemand'],
  ['Build a den with cushions', 'Draw a make-believe animal', 'Play chess against the cat', 'Read a book', 'Go for a walk outside', 'Make music on the piano', 'Make up a story', 'Dance to your favourite song', 'Build something with blocks or Lego', 'Play a game with someone', 'Help with cooking or baking', 'Make a card for someone']);
const KIND = B(['Het is oké om je zo te voelen.', 'Je bent goed zoals je bent.', 'Gevoelens gaan weer voorbij.', 'Je doet je best, en dat is genoeg.', 'Ik vind je lief, {n}.'],
  ["It's OK to feel like this.", 'You are good just as you are.', 'Feelings pass again.', "You're doing your best, and that is enough.", 'I like you a lot, {n}.']);

/* The companions. 'cat' is the kid's own Unolinguo cat. */
const BUDDIES = [
  { id: 'cat' },
  { id: 'hond', e: '🐶', n: B('Hondje', 'Puppy') }, { id: 'beer', e: '🐻', n: B('Beer', 'Bear') }, { id: 'uil', e: '🦉', n: B('Uil', 'Owl') },
  { id: 'draak', e: '🐲', n: B('Draakje', 'Dragon') }, { id: 'eenhoorn', e: '🦄', n: B('Eenhoorn', 'Unicorn') }, { id: 'panda', e: '🐼', n: B('Panda', 'Panda') },
  { id: 'konijn', e: '🐰', n: B('Konijn', 'Bunny') }, { id: 'vos', e: '🦊', n: B('Vos', 'Fox') }, { id: 'schildpad', e: '🐢', n: B('Schildpad', 'Turtle') },
];

/* ---------- Data ---------- */
const data = () => { const p = H().profile(); return p ? H().gevoel(p) : null; };
const buddyOf = () => { const G = data(); return (G && G.buddy) || { id: 'cat', name: '' }; };
const buddyName = () => { const b = buddyOf(); if (b.name) return b.name; if (b.id === 'cat') return H().catName(); const x = BUDDIES.find(y => y.id === b.id); return x ? tr(x.n) : H().catName(); };
const dayKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const meterColour = (n, good) => { const k = good ? 11 - n : n; return `hsl(${Math.round(125 - (k - 1) * 125 / 9)},72%,${k >= 5 && k <= 7 ? 47 : 44}%)`; };
/* For each feeling: which thing to try made it smaller most often. */
function helpedFor(fid) {
  const G = data(), count = {};
  G.checks.forEach(c => { if (c.e === fid && c.after != null && c.after < c.n) (c.help || []).forEach(a => { count[a] = (count[a] || 0) + 1; }); });
  const best = Object.entries(count).sort((a, b) => b[1] - a[1])[0];
  return best ? best[0] : null;
}
const heavyWeek = () => { const G = data(), since = Date.now() - 7 * 864e5; return G.checks.filter(c => c.t >= since && !fById(c.e).good && c.n >= 8).length; };

/* ---------- The shadow root with the screens ---------- */
const hostEl = document.createElement('div');
hostEl.id = 'gv'; hostEl.hidden = true;
document.body.appendChild(hostEl);
const root = hostEl.attachShadow({ mode: 'open' });
root.innerHTML = `<link rel="stylesheet" href="piano.css?v=2"><link rel="stylesheet" href="gevoel.css?v=2"><div class="papp">
<section id="sHome" class="screen">
  <div class="top"><button class="icon-btn" id="gvBack" type="button">‹</button><div class="title">💛 <span data-t="title"></span></div><div class="who" id="gvWho"></div></div>
  <div class="scroll">
    <div class="buddy" id="homeBuddy"></div>
    <button class="big-card checkin" id="goCheck" type="button"><span class="e">💛</span><span><b data-t="checkin"></b><small data-t="checkinSub"></small></span><span class="go">›</span></button>
    <div class="quick" id="homeQuick"></div>
    <button class="big-card cards" id="goCards" type="button"><span class="e">🃏</span><span><b data-t="cards"></b><small data-t="cardsSub"></small></span><span class="go">›</span></button>
    <button class="big-card stats" id="goStats" type="button"><span class="e">📊</span><span><b data-t="stats"></b><small data-t="statsSub"></small></span><span class="go">›</span></button>
    <button class="big-card mate" id="goBuddy" type="button"><span class="e" id="buddyIcon"></span><span><b data-t="buddy"></b><small data-t="buddySub"></small></span><span class="go">›</span></button>
  </div>
</section>
<section id="sPick" class="screen" hidden>
  <div class="top"><button class="icon-btn" data-home type="button">✕</button><div class="title" data-t="checkin"></div><div style="width:46px"></div></div>
  <div class="scroll"><div class="buddy" id="pickBuddy"></div><div class="fgrid" id="fgrid"></div></div>
</section>
<section id="sMeter" class="screen" hidden>
  <div class="top"><button class="icon-btn" data-pick type="button">‹</button><div class="title" data-t="checkin"></div><div style="width:46px"></div></div>
  <div class="scroll"><div class="feel-big" id="meterFeel"></div><h2 class="q" data-t="meterQ"></h2><div id="meterBox"></div></div>
</section>
<section id="sTalk" class="screen" hidden>
  <div class="top"><button class="icon-btn" data-home type="button">✕</button><div class="title" id="talkTitle"></div><div style="width:46px"></div></div>
  <div class="scroll chat" id="chat"></div>
  <div class="foot"><button class="btn" id="talkDone" type="button" data-t="stop"></button></div>
</section>
<section id="sCards" class="screen" hidden>
  <div class="top"><button class="icon-btn" data-home type="button">‹</button><div class="title">🃏 <span data-t="cards"></span></div><div style="width:46px"></div></div>
  <div class="scroll"><div class="cgrid" id="cgrid"></div></div>
</section>
<section id="sCard" class="screen" hidden>
  <div class="top"><button class="icon-btn" id="cardBack" type="button">‹</button><div class="title" id="cardTitle"></div><div style="width:46px"></div></div>
  <div class="scroll"><div class="flip" id="flip"><div class="face front" id="cFront"></div><div class="face back" id="cBack"></div></div></div>
  <div class="foot"><div class="btn-row"><button class="btn" id="cPrev" type="button">‹</button><button class="btn blue" id="cFlip" type="button" data-t="flip"></button><button class="btn" id="cNext" type="button">›</button></div>
    <button class="btn green" id="cFeel" type="button" data-t="feelNow"></button></div>
</section>
<section id="sStats" class="screen" hidden>
  <div class="top"><button class="icon-btn" data-home type="button">‹</button><div class="title">📊 <span data-t="stats"></span></div><div style="width:46px"></div></div>
  <div class="scroll" id="statsBox"></div>
</section>
<section id="sBuddy" class="screen" hidden>
  <div class="top"><button class="icon-btn" data-home type="button">‹</button><div class="title" data-t="buddy"></div><div style="width:46px"></div></div>
  <div class="scroll" id="buddyBox"></div>
</section>
</div>`;

/* ---------- Helpers ---------- */
const $ = s => root.querySelector(s);
const $$ = s => Array.from(root.querySelectorAll(s));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let AC = null;
function tone(f, dur = 0.12, type = 'sine', vol = 0.12, at = 0) {
  if (!H().settings().sound) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume();
    const t0 = AC.currentTime + at, o = AC.createOscillator(), g = AC.createGain();
    o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(AC.destination); o.start(t0); o.stop(t0 + dur + 0.02);
  } catch { /* no sound */ }
}
const SFX = { tap: () => tone(520, 0.05, 'triangle', 0.07), soft: () => tone(392, 0.18, 'sine', 0.08), chime: () => [659, 784, 988].forEach((f, i) => tone(f, 0.3, 'sine', 0.08, i * 0.1)) };
function buddyHTML(mood = 'idle') {
  const b = buddyOf();
  if (b.id === 'cat') return H().catSVG(mood);
  const x = BUDDIES.find(y => y.id === b.id) || BUDDIES[1];
  return `<div class="bud ${mood}"><span>${x.e}</span></div>`;
}
const buddyIconHTML = () => { const b = buddyOf(); return b.id === 'cat' ? H().catSVG('mini') : (BUDDIES.find(y => y.id === b.id) || {}).e || '🐱'; };
const meterHTML = (cls = '', good = false) => `<div class="meter ${cls}"><div class="mrow">${Array.from({ length: 10 }, (_, i) => `<button type="button" class="mb" data-n="${i + 1}" style="--c:${meterColour(i + 1, good)};--h:${30 + i * 7}%"><i></i><b>${i + 1}</b></button>`).join('')}</div>
  <div class="mlab"><span>${good ? '🔴' : '🟢'} ${esc(t('small'))}</span><span>${esc(t('big'))} ${good ? '🟢' : '🔴'}</span></div></div>`;
const chipN = (n, good) => `<span class="nchip" style="background:${meterColour(n, good)}">${n}<small>/10</small></span>`;
const fmtWhen = ts => { const d = new Date(ts), nl = lang() === 'nl'; return d.toLocaleDateString(nl ? 'nl-NL' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) + ' ' + d.toLocaleTimeString(nl ? 'nl-NL' : 'en-GB', { hour: '2-digit', minute: '2-digit' }); };
let askOv = null;
function ask(text, yes, no) {
  return new Promise(res => {
    const ov = document.createElement('div'); ov.className = 'overlay';
    ov.innerHTML = `<div class="sheet center">${H().catSVG('idle quit-cat')}<h2>${esc(text)}</h2><button class="primary wide" data-a="no">${esc(no)}</button><button class="ghost wide" data-a="yes">${esc(yes)}</button></div>`;
    const done = v => { ov.remove(); askOv = null; res(v); };
    ov.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) done(b.dataset.a === 'yes'); });
    document.body.appendChild(ov); askOv = { done };
  });
}

/* ---------- Screens and back button ---------- */
const SCREENS = { home: 'sHome', pick: 'sPick', meter: 'sMeter', talk: 'sTalk', cards: 'sCards', card: 'sCard', stats: 'sStats', buddy: 'sBuddy' };
let cur = 'home', opened = false, run = 0; // run: the companion talk that is going on (a newer one stops the old one)
function show(name) {
  if (name !== 'talk') run++;
  for (const [k, id] of Object.entries(SCREENS)) root.getElementById(id).hidden = k !== name;
  cur = name;
  const sc = root.getElementById(SCREENS[name]).querySelector('.scroll'); if (sc) sc.scrollTop = 0;
  if (name === 'home') drawHome();
}
function applyLang() { $$('[data-t]').forEach(e => { e.textContent = t(e.dataset.t); }); $('#gvBack').setAttribute('aria-label', t('back')); }
/* open(): the module's home. open({ check: true }): straight to the feelings. open({ feel: id }): straight to the meter. */
function open(opts = {}) {
  if (!H().profile() || opened) return;
  opened = true; applyLang();
  hostEl.hidden = false; document.getElementById('app').hidden = true;
  history.pushState({ gv: 1 }, '');
  direct = false;
  if (opts.feel) startMeter(fById(opts.feel), true);
  else if (opts.check) startPick(true);
  else show('home');
}
function close() {
  if (!opened) return;
  run++; if (askOv) askOv.done(false);
  opened = false; hostEl.hidden = true; document.getElementById('app').hidden = false;
  H().home();
}
let direct = false; // opened straight into a check-in from the menu: leaving it goes back to the menu
function back() {
  if (cur === 'card') { showCards(); return; }
  if (cur === 'meter' && !direct) { startPick(); return; }
  if (cur === 'home' || direct) { close(); return; }
  show('home');
}
addEventListener('popstate', () => {
  if (!opened) return;
  if (askOv) { history.pushState({ gv: 1 }, ''); askOv.done(false); return; }
  if (cur !== 'home' && !direct) { history.pushState({ gv: 1 }, ''); back(); return; }
  close();
});
$('#gvBack').addEventListener('click', () => { SFX.tap(); if (history.state && history.state.gv) history.back(); else close(); });
root.addEventListener('click', e => {
  if (e.target.closest('[data-home]')) { SFX.tap(); if (direct) { if (history.state && history.state.gv) history.back(); else close(); } else show('home'); }
  if (e.target.closest('[data-pick]')) { SFX.tap(); back(); }
});

/* ---------- Home ---------- */
function greeting() {
  const G = data(), p = H().profile(), last = G.checks[G.checks.length - 1];
  if (heavyWeek() >= 3) return talk('often');
  if (last) {
    const d = dayKey(new Date(last.t)), td = dayKey(new Date()), y = new Date(); y.setDate(y.getDate() - 1);
    const f = fById(last.e); if (f.id !== 'weetniet') {
      if (d === td) return talk('again', { f: fWord(f) });
      if (d === dayKey(y) && !f.good) return talk('yesterday', { f: fWord(f) });
    }
  }
  return talk('hello', { n: p.name });
}
function drawHome() {
  const p = H().profile(); if (!p) { close(); return; }
  $('#gvWho').textContent = p.avatar;
  $('#homeBuddy').innerHTML = `<div class="bwrap">${buddyHTML('idle')}</div><div class="bubble">${esc(greeting())}</div>`;
  $('#homeQuick').innerHTML = QUICK.map(id => { const f = fById(id); return `<button type="button" class="qf" data-f="${id}" style="--c:${f.c}"><span>${f.e}</span><small>${esc(fWord(f))}</small></button>`; }).join('');
  $('#buddyIcon').innerHTML = buddyIconHTML();
}
$('#goCheck').addEventListener('click', () => { SFX.tap(); startPick(); });
$('#homeQuick').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (b) { SFX.tap(); startMeter(fById(b.dataset.f)); } });
$('#goCards').addEventListener('click', () => { SFX.tap(); showCards(); });
$('#goStats').addEventListener('click', () => { SFX.tap(); showStats('week'); });
$('#goBuddy').addEventListener('click', () => { SFX.tap(); showBuddy(); });

/* ---------- Check-in: 1. which feeling ---------- */
function startPick(fromMenu) {
  if (fromMenu !== undefined) direct = !!fromMenu;
  const p = H().profile();
  $('#pickBuddy').innerHTML = `<div class="bwrap">${buddyHTML('idle')}</div><div class="bubble">${esc(t('pickQ', { n: p.name }))}</div>`;
  $('#fgrid').innerHTML = ALL.map(f => `<button type="button" class="ft${f.id === 'weetniet' ? ' unk' : ''}" data-f="${f.id}" style="--c:${f.c}"><span class="e">${f.e}</span><b>${esc(fWord(f))}</b></button>`).join('');
  show('pick');
}
$('#fgrid').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (!b) return; SFX.tap(); startMeter(fById(b.dataset.f)); });

/* ---------- Check-in: 2. how big ---------- */
let meterFeel = null;
function startMeter(f, fromMenu) {
  if (fromMenu !== undefined) direct = !!fromMenu;
  meterFeel = f;
  $('#meterFeel').innerHTML = `<div class="fb-card" style="--c:${f.c}"><span class="e">${f.e}</span><b>${esc(fWordCap(f))}</b></div>`;
  $('#meterBox').innerHTML = meterHTML('big', f.good); delete $('#meterBox').dataset.done;
  show('meter');
}
$('#meterBox').addEventListener('click', e => {
  const b = e.target.closest('.mb'); if (!b || $('#meterBox').dataset.done) return;
  $('#meterBox').dataset.done = '1';
  const n = Number(b.dataset.n);
  $$('#meterBox .mb').forEach(x => x.classList.toggle('on', Number(x.dataset.n) <= n));
  tone(330 + n * 40, 0.12, 'sine', 0.08);
  // Saved right away: this is the whole check-in. The talk after it is extra.
  const G = data(), c = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), t: Date.now(), e: meterFeel.id, n, why: [], body: [], help: [], after: null, note: '' };
  G.checks.push(c); if (G.checks.length > 2000) G.checks.splice(0, G.checks.length - 2000);
  H().save(); H().checkTrophies();
  setTimeout(() => startTalk(c), 250);
});

/* ---------- Check-in: 3. the companion talks it through ----------
   A small chat: the companion's messages and the kid's choices are added one after the other. */
const sleep = ms => new Promise(r => setTimeout(r, ms));
let chatEl = null;
function scrollDown() { const sc = $('#chat'); requestAnimationFrame(() => { sc.scrollTop = sc.scrollHeight; }); }
async function say(text, mood) {
  const my = run;
  const m = document.createElement('div'); m.className = 'msg';
  m.innerHTML = `<div class="av">${buddyHTML(mood || 'idle')}</div><div class="bubble typing"><i></i><i></i><i></i></div>`;
  chatEl.appendChild(m); scrollDown();
  await sleep(Math.min(1100, 350 + text.length * 12));
  if (my !== run) throw new Error('stopped');
  m.querySelector('.bubble').classList.remove('typing'); m.querySelector('.bubble').textContent = text; scrollDown();
  await sleep(150);
}
function kidSays(html) { const m = document.createElement('div'); m.className = 'msg me'; m.innerHTML = `<div class="bubble">${html}</div>`; chatEl.appendChild(m); scrollDown(); }
/* Choices as chips. multi: tap several, then Next. Returns the chosen ids ([] for skip). */
function choose(opts, { multi = false, skip = true, cls = '', skipLabel = '' } = {}) {
  const skipTxt = skipLabel || t('skipQ');
  const my = run;
  return new Promise((res, rej) => {
    const box = document.createElement('div'); box.className = `pick ${cls}`;
    box.innerHTML = opts.map(o => `<button type="button" class="chip" data-id="${esc(o.id)}"${o.c ? ` style="--c:${o.c}"` : ''}>${o.html}</button>`).join('') +
      `<div class="pick-row">${skip ? `<button type="button" class="chip ghost" data-skip>${esc(skipTxt)}</button>` : ''}${multi ? `<button type="button" class="chip go" data-go disabled>${esc(t('next'))} ›</button>` : ''}</div>`;
    chatEl.appendChild(box); scrollDown();
    const sel = new Set();
    const finish = ids => {
      if (my !== run) { rej(new Error('stopped')); return; }
      box.remove();
      if (ids.length) kidSays(ids.map(id => opts.find(o => o.id === id).said || opts.find(o => o.id === id).html).join(' · ')); else kidSays(`<span class="dim">${esc(skipTxt)}</span>`);
      res(ids);
    };
    box.addEventListener('click', e => {
      if (e.target.closest('[data-skip]')) { SFX.tap(); finish([]); return; }
      if (e.target.closest('[data-go]')) { SFX.tap(); finish(Array.from(sel)); return; }
      const b = e.target.closest('.chip[data-id]'); if (!b) return; SFX.tap();
      if (!multi) { finish([b.dataset.id]); return; }
      if (sel.has(b.dataset.id)) sel.delete(b.dataset.id); else sel.add(b.dataset.id);
      b.classList.toggle('on', sel.has(b.dataset.id)); box.querySelector('[data-go]').disabled = !sel.size;
    });
  });
}
function askMeter(good) {
  const my = run;
  return new Promise((res, rej) => {
    const box = document.createElement('div'); box.className = 'pick'; box.innerHTML = meterHTML('', good);
    chatEl.appendChild(box); scrollDown();
    box.addEventListener('click', e => {
      const b = e.target.closest('.mb'); if (!b) return;
      if (my !== run) { rej(new Error('stopped')); return; }
      const n = Number(b.dataset.n); tone(330 + n * 40, 0.12, 'sine', 0.08);
      box.remove(); kidSays(chipN(n, good)); res(n);
    });
  });
}
let C = null; // the check-in being talked about
async function startTalk(c) {
  C = c; const f = fById(c.e);
  $('#talkTitle').innerHTML = `${f.e} ${esc(fWordCap(f))}`;
  chatEl = $('#chat'); chatEl.innerHTML = '';
  show('talk'); run++;
  try { await conversation(c); } catch (e) { if (e.message !== 'stopped') throw e; }
}
async function conversation(c) {
  const p = H().profile(); let f = fById(c.e);
  const v = () => ({ n: p.name, b: buddyName(), f: fWord(f), k: c.n });
  kidSays(`${f.e} ${esc(fWordCap(f))} ${chipN(c.n, f.good)}`);
  if (f.id === 'weetniet') f = await unknownFeeling(c);
  if (f.good) {
    await say(talk(c.n >= 6 ? 'goodBig' : 'goodSmall', v()), 'jump');
    await say(t('whyQ'));
    c.why = await choose(WHY.map(w => ({ id: w.id, html: `${w.e} ${esc(tr(w.w))}` })), { multi: true }); H().save();
    await say(t('helpQ'));
    await offerActs(c, f, true);
    await say(talk('goodEnd', v()), 'jump');
    await noteStep(c);
    await shareStep(c);
    await say(talk('bye', v()));
    return;
  }
  const big = c.n >= 8;
  await say(talk(c.n <= 3 ? 'hardSmall' : big ? 'hardBig' : 'hardMid', v()), 'idle');
  if (f.id !== 'weetniet') await say(talk('okFeel'));
  if (big) {
    await say(talk('tellGrown'));
    if (heavyWeek() >= 3) await say(talk('often'));
  }
  if (!big) {
    await say(t('whyQ'));
    c.why = await choose(WHY.map(w => ({ id: w.id, html: `${w.e} ${esc(tr(w.w))}` })), { multi: true }); H().save();
    if (tr(f.body).length) {
      await say(t('whereQ'));
      c.body = await choose(tr(f.body).map((x, i) => ({ id: String(i), html: esc(x) })), { multi: true }); H().save();
    }
    if (tr(f.say).length) await say(`${t('canSay')} „${pickOne(tr(f.say))}”`);
  }
  // Something to try, then how big it is now. As often as the kid wants.
  for (let round = 0; round < 6; round++) {
    if (round) {
      await say(t('moreQ'));
      if (await waitButtons([{ v: 'yes', label: t('moreYes') }, { v: 'no', label: t('moreNo'), cls: 'go' }]) === 'no') break;
    }
    await say(t('helpQ'));
    const did = await offerActs(c, f, false);
    if (!did) break;
    await say(t('nowQ'));
    const before = c.after != null ? c.after : c.n;
    const now = await askMeter(f.good);
    c.after = now; H().save();
    if (now < before) { SFX.chime(); await say(talk('lower', { a: c.n, b: now }), 'jump'); }
    else if (now === before) await say(talk('same', { b: now }));
    else await say(talk('higher'));
    if (now <= 3) break;
  }
  if (big || (c.after != null && c.after >= 8)) await say(t('talkWho'));
  await noteStep(c);
  await shareStep(c);
  await say(talk('bye', v()), 'jump');
}
/* "I don't know": find a feeling together, through the body. Returns the feeling to go on with. */
async function unknownFeeling(c) {
  await say(talk('unknown'));
  await say(t('unknownQ'));
  const got = await choose(BODYFEEL.map(b => ({ id: b.id, html: `${b.e} ${esc(tr(b.w))}` })), { multi: true });
  const cand = []; got.forEach(id => BODYFEEL.find(b => b.id === id).f.forEach(x => { if (!cand.includes(x)) cand.push(x); }));
  if (!cand.length) { await say(talk('unknownStill')); return UNKNOWN; }
  await say(t('maybe'));
  const opts = cand.slice(0, 5).map(id => { const f = fById(id); return { id, c: f.c, html: `${f.e} ${esc(fWord(f))}` }; }).concat([{ id: 'weetniet', html: `🤔 ${esc(t('stillUnknown'))}` }]);
  const [pick] = await choose(opts, { skip: false });
  if (!pick || pick === 'weetniet') { await say(talk('unknownStill')); return UNKNOWN; }
  c.e = pick; H().save();
  const f = fById(pick);
  $('#talkTitle').innerHTML = `${f.e} ${esc(fWordCap(f))}`;
  return f;
}
/* Offer things to try; what helped this feeling before comes first with a ⭐. Returns false when skipped. */
async function offerActs(c, f, good) {
  const before = helpedFor(f.id);
  let ids = f.help.slice();
  if (!good) ['breathe', 'talk', 'hug', 'squeeze', 'senses', 'count', 'rest', 'drink', 'music', 'outside', 'draw', 'kind', 'shake', 'idea'].forEach(id => { if (!ids.includes(id)) ids.push(id); });
  else ['grateful', 'share', 'celebrate', 'draw', 'music', 'kind'].forEach(id => { if (!ids.includes(id)) ids.push(id); });
  if (before) { ids = [before].concat(ids.filter(x => x !== before)); if (!c.help.length) await say(talk('remember', { f: fWord(f), a: actName(aById(before)).toLowerCase() })); }
  ids = ids.filter(id => !c.help.includes(id)).slice(0, good ? 5 : 7);
  if (!c.help.length) await say(t('pickAct'));
  const [id] = await choose(ids.map(id => { const a = aById(id); return { id, said: `${a.e} ${esc(actName(a))}`,
    html: `<span class="an">${a.e} ${esc(actName(a))}</span><small class="how">${esc(fill(tr(a.how), { b: buddyName() }))}</small>${id === before ? `<small class="star">⭐ ${esc(t('helpedBefore'))}</small>` : ''}` }; }), { cls: 'acts', skipLabel: t('nothing') });
  if (!id) return false;
  c.help.push(id); H().save();
  const done = await doAct(aById(id), c);
  if (!done) { c.help.pop(); H().save(); }
  return done;
}
function waitButtons(btns) {
  const my = run;
  return new Promise((res, rej) => {
    const box = document.createElement('div'); box.className = 'pick-row center';
    box.innerHTML = btns.map(b => `<button type="button" class="chip ${b.cls || ''}" data-v="${b.v}">${esc(b.label)}</button>`).join('');
    chatEl.appendChild(box); scrollDown();
    box.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; if (my !== run) { rej(new Error('stopped')); return; } SFX.tap(); box.remove(); kidSays(esc(b.textContent)); res(b.dataset.v); });
  });
}
/* The guided activities: drawn in a box in the chat. */
function actBox(html) { const box = document.createElement('div'); box.className = 'act'; box.innerHTML = html; chatEl.appendChild(box); scrollDown(); return box; }
async function doAct(a, c) {
  const p = H().profile(), my = run, alive = () => { if (my !== run) throw new Error('stopped'); };
  if (!a.guide) {
    await say(tr(a.tip));
    if (a.id === 'talk') await say(t('talkWho'));
    const v = await waitButtons([{ v: 'ok', label: `✓ ${t('didIt')}`, cls: 'go' }, { v: 'no', label: t('notNow') }]);
    if (v === 'no') return false;
    await say(talk('afterAct'), 'jump');
    return true;
  }
  await say(fill(tr(a.intro), { n: p.name, b: buddyName() }));
  if (await waitButtons([{ v: 'go', label: t('startAct'), cls: 'go' }, { v: 'no', label: t('notNow') }]) === 'no') return false;
  const counting = async (el, label, secs) => { for (let k = 1; k <= secs; k++) { el.innerHTML = `${esc(label)} <b class="tick">${k}</b>`; await sleep(1000); alive(); } };
  if (a.id === 'breathe') {
    const box = actBox(`<div class="balloon-wrap"><div class="balloon" id="bal"></div></div><div class="act-txt" id="balTxt"></div><div class="act-sub" id="balRound"></div>`);
    const bal = box.querySelector('.balloon'), txt = box.querySelector('#balTxt'), rd = box.querySelector('#balRound');
    for (let i = 1; i <= 4; i++) {
      rd.textContent = t('round', { i, n: 4 });
      bal.style.transition = 'transform 4s ease-in-out'; bal.style.transform = 'scale(1)'; await counting(txt, t('inhale'), 4);
      await counting(txt, t('hold'), 2);
      bal.style.transition = 'transform 5s ease-in-out'; bal.style.transform = 'scale(.35)'; await counting(txt, t('exhale'), 5);
    }
    box.classList.add('done'); txt.textContent = '✓';
  } else if (a.id === 'squeeze') {
    const box = actBox(`<div class="fist" id="fist">✊</div><div class="act-txt" id="sqTxt"></div><div class="act-sub" id="sqRound"></div>`);
    const fist = box.querySelector('#fist'), txt = box.querySelector('#sqTxt'), rd = box.querySelector('#sqRound');
    for (let i = 1; i <= 3; i++) {
      rd.textContent = t('round', { i, n: 3 });
      fist.textContent = '✊'; fist.className = 'fist tight';
      await counting(txt, t('squeezeNow'), 5);
      fist.textContent = '🖐️'; fist.className = 'fist loose'; txt.textContent = t('letGo'); await sleep(4000); alive();
    }
    box.classList.add('done');
  } else if (a.id === 'count' || a.id === 'shake') {
    const box = actBox(`<div class="bignum" id="num"></div><div class="act-sub">${esc(t(a.id === 'count' ? 'countTip' : 'shakeTip'))}</div>`);
    const num = box.querySelector('#num');
    for (let k = 1; k <= 10; k++) { num.textContent = a.id === 'shake' ? `${k} ${k % 2 ? '🙌' : '💃'}` : k; num.classList.remove('pop'); void num.offsetWidth; num.classList.add('pop'); tone(392 + k * 20, 0.1, 'triangle', 0.06); await sleep(a.id === 'count' ? 1600 : 900); alive(); }
    box.classList.add('done');
  } else if (a.id === 'senses' || a.id === 'grateful') {
    const steps = a.id === 'senses' ? [['👀', 5, 's5'], ['✋', 4, 's4'], ['👂', 3, 's3'], ['👃', 2, 's2'], ['👅', 1, 's1']] : [['🙏', 3, 'g3']];
    for (const [e, n, k] of steps) {
      const box = actBox(`<div class="act-txt">${e} ${esc(t(k))}</div><div class="dots-row">${Array.from({ length: n }, () => '<button type="button" class="dotb"></button>').join('')}</div><div class="act-sub">${esc(t('tapWhenFound'))}</div>`);
      await new Promise((res, rej) => box.addEventListener('click', e2 => {
        const d = e2.target.closest('.dotb:not(.on)'); if (!d) return; if (my !== run) { rej(new Error('stopped')); return; }
        d.classList.add('on'); d.textContent = '✓'; tone(523 + box.querySelectorAll('.dotb.on').length * 60, 0.1, 'sine', 0.07);
        if (!box.querySelector('.dotb:not(.on)')) { box.classList.add('done'); setTimeout(res, 400); }
      }));
      alive();
    }
  } else if (a.id === 'kind') {
    for (const line of tr(KIND).slice().sort(() => Math.random() - 0.5).slice(0, 3)) await say(fill(line, { n: p.name }), 'idle');
    await waitButtons([{ v: 'ok', label: '💛', cls: 'go' }]);
  } else if (a.id === 'idea') {
    for (;;) {
      await say(`💡 ${pickOne(tr(IDEAS))}`, 'jump');
      const v = await waitButtons([{ v: 'ok', label: `✓ ${t('ok')}`, cls: 'go' }, { v: 'again', label: t('ideaAgain') }]);
      if (v === 'ok') break;
    }
  }
  await say(talk('afterAct'), 'jump');
  return true;
}
/* An optional note at the end. */
async function noteStep(c) {
  await say(t('noteQ'));
  const my = run;
  const txt = await new Promise((res, rej) => {
    const box = document.createElement('div'); box.className = 'pick note';
    box.innerHTML = `<textarea rows="2" maxlength="300" placeholder="${esc(t('notePh'))}"></textarea><div class="pick-row"><button type="button" class="chip ghost" data-skip>${esc(t('skipQ'))}</button><button type="button" class="chip go" data-go>${esc(t('save'))}</button></div>`;
    chatEl.appendChild(box); scrollDown();
    box.addEventListener('click', e => {
      const go = e.target.closest('[data-go]'), sk = e.target.closest('[data-skip]'); if (!go && !sk) return;
      if (my !== run) { rej(new Error('stopped')); return; }
      SFX.tap(); const v = go ? box.querySelector('textarea').value.trim() : ''; box.remove(); res(v);
    });
  });
  if (txt) { c.note = txt; H().save(); kidSays(esc(txt)); await say(talk('noteSaved')); }
}

/* ---------- Send a check-in to mum or dad ----------
   Only to the numbers set in the parent view (behind the sum). The phone's own WhatsApp or text
   message app opens with the message ready; the kid presses send there. Text messages go over the
   phone network, so they also work when the internet is blocked. */
const NATIVE = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
const parents = () => (H().parents() || []).filter(x => x && String(x.phone || '').replace(/\D/g, '').length >= 6);
function intlDigits(phone) {
  let d = String(phone).trim().replace(/[^\d+]/g, '');
  if (d.startsWith('+')) return d.slice(1);
  if (d.startsWith('00')) return d.slice(2);
  if (d.startsWith('0')) return '31' + d.slice(1); // a Dutch number like 06…
  return d;
}
function feelingText(c) {
  const p = H().profile(), f = fById(c.e);
  const lines = [t('msgHead', { n: p.name }), t('msgFeel', { f: fWord(f), e: f.e, k: c.n })];
  if (c.after != null && c.help.length) lines.push(t('msgAfter', { a: c.help.map(id => actName(aById(id)).toLowerCase()).join(', '), b: c.after }));
  if (c.why && c.why.length) lines.push(t('msgWhy', { w: c.why.map(id => tr(WHY.find(x => x.id === id).w)).join(', ') }));
  if (c.note) lines.push(`“${c.note}”`);
  lines.push(t('msgWhen', { d: fmtWhen(c.t) }));
  return lines.join('\n');
}
function sendTo(contact, via, c) {
  const d = intlDigits(contact.phone), text = encodeURIComponent(feelingText(c));
  const url = via === 'wa' ? (NATIVE ? `whatsapp://send?phone=${d}&text=${text}` : `https://wa.me/${d}?text=${text}`) : `sms:+${d}?body=${text}`;
  if (via === 'wa' && !NATIVE) { window.open(url, '_blank', 'noopener'); return; }
  const a = document.createElement('a'); a.href = url; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove();
  c.sent = (c.sent || 0) + 1; H().save();
}
const shareButtons = () => parents().flatMap((x, i) => [{ v: `wa${i}`, label: `💬 ${x.name || '?'} · ${t('wa')}` }, { v: `sms${i}`, label: `✉️ ${x.name || '?'} · ${t('sms')}` }]);
async function shareStep(c) {
  if (!parents().length) return;
  await say(t('shareQ'));
  const v = await waitButtons(shareButtons().concat([{ v: 'no', label: t('noThanks') }]));
  if (v === 'no') return;
  const via = v.startsWith('wa') ? 'wa' : 'sms', x = parents()[Number(v.replace(/\D/g, ''))];
  kidSays(`${via === 'wa' ? '💬' : '✉️'} ${esc(x.name || '')}`);
  sendTo(x, via, c);
  await say(t('shareSent'), 'jump');
}
/* From the list of check-ins: pick who to send it to. */
function shareSheet(c) {
  const ov = document.createElement('div'); ov.className = 'overlay';
  const list = parents();
  ov.innerHTML = `<div class="sheet center"><h2>${esc(list.length ? t('shareTitle') : t('send'))}</h2>${list.length
    ? shareButtons().map(b => `<button class="ghost wide" data-v="${b.v}">${esc(b.label)}</button>`).join('')
    : `<p>${esc(t('shareNone'))}</p>`}<button class="primary wide" data-v="no">${esc(t('back'))}</button></div>`;
  ov.addEventListener('click', e => {
    const b = e.target.closest('[data-v]'); if (!b && e.target !== ov) return;
    ov.remove(); askOv = null;
    if (!b || b.dataset.v === 'no') return;
    const v = b.dataset.v, via = v.startsWith('wa') ? 'wa' : 'sms'; sendTo(list[Number(v.replace(/\D/g, ''))], via, c);
  });
  document.body.appendChild(ov); askOv = { done: () => { ov.remove(); askOv = null; } };
}
$('#talkDone').addEventListener('click', () => { SFX.tap(); if (direct) { if (history.state && history.state.gv) history.back(); else close(); } else show('home'); });

/* ---------- The feeling cards ---------- */
let cardI = 0, cardFlipped = false;
function showCards() {
  $('#cgrid').innerHTML = FEELINGS.map((f, i) => `<button type="button" class="fcard" data-i="${i}" style="--c:${f.c}"><span class="e">${f.e}</span><b>${esc(fWordCap(f))}</b></button>`).join('');
  show('cards');
}
$('#cgrid').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; SFX.tap(); openCard(Number(b.dataset.i)); });
function openCard(i) {
  cardI = (i + FEELINGS.length) % FEELINGS.length; cardFlipped = false;
  const f = FEELINGS[cardI], G = data();
  G.seen[f.id] = 1; H().save(); H().checkTrophies();
  $('#cardTitle').textContent = `${cardI + 1} / ${FEELINGS.length}`;
  $('#flip').style.setProperty('--c', f.c);
  $('#cFront').innerHTML = `<div class="cf-word">${esc(fWordCap(f))}</div><div class="cf-e">${f.e}</div>`;
  const sec = (ic, q, list) => `<div class="cb-sec"><div class="cb-q"><span>${ic}</span>${esc(q)}</div><ul>${list.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
  $('#cBack').innerHTML = `<div class="cb-head"><span>${f.e}</span>${esc(fWordCap(f))}</div>${sec('💬', t('sayQ'), tr(f.say))}${sec('🧍', t('bodyQ'), tr(f.body))}${sec('⭐', t('doQ'), tr(f.do))}`;
  $('#flip').classList.remove('on'); $('#cFlip').textContent = t('flip');
  if (cur !== 'card') show('card');
}
function flipCard() { cardFlipped = !cardFlipped; $('#flip').classList.toggle('on', cardFlipped); $('#cFlip').textContent = t(cardFlipped ? 'flipBack' : 'flip'); SFX.soft(); }
$('#cFlip').addEventListener('click', flipCard);
$('#flip').addEventListener('click', flipCard);
$('#cPrev').addEventListener('click', () => { SFX.tap(); openCard(cardI - 1); });
$('#cNext').addEventListener('click', () => { SFX.tap(); openCard(cardI + 1); });
$('#cardBack').addEventListener('click', () => { SFX.tap(); showCards(); });
$('#cFeel').addEventListener('click', () => { SFX.tap(); direct = false; startMeter(FEELINGS[cardI]); });
let sx = null;
$('#flip').addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
$('#flip').addEventListener('touchend', e => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 60) { e.preventDefault(); openCard(cardI + (dx < 0 ? 1 : -1)); } });

/* ---------- My feelings (the stats) ---------- */
let statsPeriod = 'week';
function showStats(period) {
  statsPeriod = period || statsPeriod;
  const G = data(), nl = lang() === 'nl';
  const since = statsPeriod === 'week' ? Date.now() - 7 * 864e5 : statsPeriod === 'month' ? Date.now() - 30 * 864e5 : 0;
  const list = G.checks.filter(c => c.t >= since);
  const seg = `<div class="seg">${['week', 'month', 'all'].map(k => `<button type="button" data-p="${k}" class="${k === statsPeriod ? 'on' : ''}">${esc(t(k))}</button>`).join('')}</div>`;
  if (!G.checks.length) { $('#statsBox').innerHTML = `<div class="buddy"><div class="bwrap">${buddyHTML('idle')}</div><div class="bubble">${esc(t('none'))}</div></div>`; show('stats'); return; }
  const days = new Set(list.map(c => dayKey(new Date(c.t))));
  const per = {}; list.forEach(c => { const o = per[c.e] || (per[c.e] = { n: 0, sum: 0 }); o.n++; o.sum += c.n; });
  const rows = Object.entries(per).sort((a, b) => b[1].n - a[1].n);
  const maxN = Math.max(1, ...rows.map(r => r[1].n));
  const top = rows[0] ? fById(rows[0][0]) : null;
  // 14 days: the feelings of each day, the biggest number as a coloured dot
  const d14 = []; for (let i = 13; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); d14.push(d); }
  const byDay = {}; G.checks.forEach(c => { const k = dayKey(new Date(c.t)); (byDay[k] || (byDay[k] = [])).push(c); });
  const helped = {}; list.forEach(c => { if (c.after != null && c.after < c.n) (c.help || []).forEach(a => { helped[a] = (helped[a] || 0) + 1; }); });
  const why = {}; list.forEach(c => (c.why || []).forEach(w => { why[w] = (why[w] || 0) + 1; }));
  $('#statsBox').innerHTML = `${seg}
    <div class="tiles3"><div><b>${list.length}</b><small>${esc(t('nChecks'))}</small></div><div><b>${days.size}</b><small>${esc(t('nDays'))}</small></div><div><b>${top ? top.e : '–'}</b><small>${esc(t('mostFelt'))}</small></div></div>
    ${rows.length ? `<div class="card"><div class="bars">${rows.map(([id, o]) => { const f = fById(id), avg = Math.round(o.sum / o.n);
      return `<div class="brow"><span class="be">${f.e}</span><span class="bw">${esc(fWord(f))}</span><span class="bb"><i style="width:${Math.round(o.n / maxN * 100)}%;background:${f.c}"></i></span><span class="bn">${o.n}×</span><span class="ba" title="${esc(t('avg'))}">${chipN(avg, f.good)}</span></div>`; }).join('')}</div></div>` : ''}
    <p class="label">${esc(t('last14'))}</p>
    <div class="card days14">${d14.map(d => { const cs = byDay[dayKey(d)] || [], mx = cs.length ? Math.max(...cs.map(c => c.n)) : 0;
      return `<div class="dcol"><div class="des">${cs.slice(-3).map(c => `<span>${fById(c.e).e}</span>`).join('')}${cs.length > 3 ? `<small>+${cs.length - 3}</small>` : ''}</div>
        <i class="dd" style="background:${mx ? meterColour(mx, cs.every(c => fById(c.e).good)) : 'transparent'}">${mx || ''}</i><small>${d.toLocaleDateString(nl ? 'nl-NL' : 'en-GB', { weekday: 'narrow' })}</small></div>`; }).join('')}</div>
    ${Object.keys(helped).length ? `<p class="label">${esc(t('whatHelped'))}</p><div class="card plist">${Object.entries(helped).sort((a, b) => b[1] - a[1]).map(([id, n]) => { const a = aById(id); return a ? `<div>${a.e} ${esc(actName(a))}<span>${n} ${esc(t('smaller'))}</span></div>` : ''; }).join('')}</div>` : ''}
    ${Object.keys(why).length ? `<p class="label">${esc(t('happened'))}</p><div class="card plist">${Object.entries(why).sort((a, b) => b[1] - a[1]).map(([id, n]) => { const w = WHY.find(x => x.id === id); return w ? `<div>${w.e} ${esc(tr(w.w))}<span>${n}×</span></div>` : ''; }).join('')}</div>` : ''}
    <p class="label">${esc(t('history'))}</p>
    <div class="hist">${G.checks.slice().reverse().slice(0, 60).map(c => { const f = fById(c.e);
      return `<div class="hrow" style="--c:${f.c}"><span class="he">${f.e}</span><div class="hb"><b>${esc(fWordCap(f))} ${chipN(c.n, f.good)}${c.after != null ? ` → ${chipN(c.after, f.good)}` : ''}</b>
        <small>${esc(fmtWhen(c.t))}${(c.why || []).map(w => { const x = WHY.find(y => y.id === w); return x ? ` · ${x.e}` : ''; }).join('')}${(c.help || []).map(h => { const x = aById(h); return x ? ` · ${x.e}` : ''; }).join('')}</small>
        ${c.note ? `<p class="hn">“${esc(c.note)}”</p>` : ''}</div><div class="hacts"><button type="button" class="hdel" data-send="${c.id}" aria-label="${esc(t('send'))}">📤</button><button type="button" class="hdel" data-del="${c.id}" aria-label="${esc(t('del'))}">🗑️</button></div></div>`; }).join('')}</div>`;
  show('stats');
}
$('#statsBox').addEventListener('click', async e => {
  const p = e.target.closest('[data-p]'); if (p) { SFX.tap(); showStats(p.dataset.p); return; }
  const sd = e.target.closest('[data-send]'); if (sd) { SFX.tap(); const c = data().checks.find(x => x.id === sd.dataset.send); if (c) shareSheet(c); return; }
  const d = e.target.closest('[data-del]');
  if (d && await ask(t('delQ'), t('del'), t('keep'))) { const G = data(); G.checks = G.checks.filter(c => c.id !== d.dataset.del); H().save(); const top = $('#statsBox').parentNode.scrollTop; showStats(); $('#statsBox').scrollTop = top; }
});

/* ---------- Pick and name the companion ---------- */
function showBuddy() {
  const b = buddyOf();
  $('#buddyBox').innerHTML = `<div class="buddy"><div class="bwrap">${buddyHTML('idle')}</div><div class="bubble">${esc(lang() === 'nl' ? `Hoi! Ik ben ${buddyName()}. Ik help je met je gevoelens.` : `Hi! I'm ${buddyName()}. I help you with your feelings.`)}</div></div>
    <p class="label">${esc(t('pickFor'))}</p>
    <div class="bgrid">${BUDDIES.map(x => `<button type="button" class="bpick${x.id === b.id ? ' on' : ''}" data-b="${x.id}">${x.id === 'cat' ? H().catSVG('mini') : `<span>${x.e}</span>`}<small>${esc(x.id === 'cat' ? `${t('myCat')} (${H().catName()})` : tr(x.n))}</small></button>`).join('')}</div>
    <label class="field">${esc(t('buddyName'))}<input id="bName" maxlength="14" autocomplete="off" value="${esc(b.name || '')}" placeholder="${esc(buddyName())}"></label>`;
  show('buddy');
}
$('#buddyBox').addEventListener('click', e => {
  const x = e.target.closest('[data-b]'); if (!x) return; SFX.tap();
  const G = data(); G.buddy = { id: x.dataset.b, name: '' }; H().save(); showBuddy();
});
$('#buddyBox').addEventListener('change', e => { if (e.target.id !== 'bName') return; const G = data(); G.buddy = { id: buddyOf().id, name: e.target.value.trim().slice(0, 14) }; H().save(); showBuddy(); });

/* ---------- For the menu, the parent view and the trophies ---------- */
function card() {
  const p = H().profile(); if (!p) return null;
  const G = H().gevoel(p), last = G.checks[G.checks.length - 1];
  return { last: last ? { e: fById(last.e).e, w: fWord(fById(last.e)), n: last.n, today: dayKey(new Date(last.t)) === dayKey(new Date()) } : null,
    quick: QUICK.map(id => { const f = fById(id); return { id, e: f.e, w: fWord(f), c: f.c }; }) };
}
function stats(p) { const G = H().gevoel(p); return { checks: G.checks.length, seen: Object.keys(G.seen).length, cards: FEELINGS.length }; }
function report(p) {
  const G = H().gevoel(p); if (!G.checks.length) return '';
  const nl = lang() === 'nl', since = Date.now() - 14 * 864e5, list = G.checks.filter(c => c.t >= since);
  const per = {}; list.forEach(c => { per[c.e] = (per[c.e] || 0) + 1; });
  const heavy = G.checks.filter(c => c.t >= Date.now() - 7 * 864e5 && !fById(c.e).good && c.n >= 8).length;
  return `<p class="label">💛 ${nl ? 'Gevoelens (14 dagen)' : 'Feelings (14 days)'}</p><div class="pp-list">
    <div>${nl ? 'Check-ins' : 'Check-ins'}<span>${list.length}</span></div>
    ${Object.entries(per).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([id, n]) => { const f = fById(id); return `<div>${f.e} ${esc(fWord(f))}<span>${n}×</span></div>`; }).join('')}
    ${heavy ? `<div>⚠️ ${nl ? 'Grote moeilijke gevoelens (8+) deze week' : 'Big hard feelings (8+) this week'}<span>${heavy}×</span></div>` : ''}
    ${G.checks.slice(-3).reverse().map(c => { const f = fById(c.e); return `<div>${new Date(c.t).toLocaleDateString(nl ? 'nl-NL' : 'en-GB', { day: 'numeric', month: 'short' })} · ${f.e} ${esc(fWord(f))}<span>${c.n}${c.after != null ? ` → ${c.after}` : ''}</span></div>`; }).join('')}
  </div>`;
}

window.Gevoel = { open, close, card, stats, report, FEELINGS };
window.GV_DEBUG = { data, cur: () => cur, helpedFor, intlDigits, feelingText, meterColour };
})();
