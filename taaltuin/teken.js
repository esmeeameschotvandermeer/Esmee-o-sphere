/* Tekenen: step-by-step drawing lessons inside Unolinguo.
   Each lesson draws something (a cat, a house, a rocket ...) in 4 to 7 steps. On the screen the next
   line shows up light and dashed with a green dot where to start; the kid traces it with a finger,
   and the step counts when most of the line is covered. After the last step the kid colours the
   drawing in and it goes into their own gallery on the phone. "On paper" shows the same steps one by
   one to copy onto paper. There is also a blank page for free drawing.
   All lessons are drawn here as simple lines (no pictures to download), so it all works offline.
   Stars per lesson are kept in the kid's profile (profile.teken); the drawings themselves are kept
   in the phone's IndexedDB (not in the profile, they are too big). A finished lesson counts in
   Unolinguo like a level. Runs in a shadow root like the piano and the guitar; gives window.Teken. */
(() => {
'use strict';

const H = () => window.TT_HOST;

/* ---------- Strings ---------- */
const STR = {
  en: {
    title: 'Drawing', back: 'Back', go: "Let's go!", stop: 'Stop', now: 'Now', locked: 'Do the lesson before this one first',
    stopQ: 'Stop this drawing?', stopYes: 'Yes, stop', keepGoing: 'No, keep going',
    wellDone: 'Well done!', again: 'Draw it again', next: 'Next lesson', toMap: 'All lessons', newTrophy: 'New trophy!', xp: 'XP', time: 'time', neat: 'neat',
    free: 'Free drawing', freeSub: 'Like Paint: pencil, brush, spray, fill, shapes, text', paintSave: 'Save in My drawings', paintBack: 'Back', gallery: 'My drawings', galleryEmpty: 'Your drawings will be kept here.',
    onScreen: '✏️ On the screen', onPaper: '📄 On paper', paperTip: 'Get a pencil and paper. Copy each step, then tap Next.',
    stepOf: 'Step {i} of {n}', traceHint: 'Trace the dashed line. Start at the green dot!', almost: 'Almost! Follow the dashed line a bit more.',
    tooMessy: 'Try to stay on the dashed line.', skip: 'Next step', undo: 'Undo', colour: 'Now colour it in!', done: 'Done!', save: 'Save', next2: 'Next', prev: 'Back',
    saved: 'Saved in My drawings!', del: 'Delete', delQ: 'Delete this drawing?', share: 'Share', eraser: 'Eraser',
    catGo: ['You can do this!', "Take your time, it doesn't have to be perfect.", 'Ready? Here we go!'],
    catGood: ['Yes!', 'Beautiful!', 'Nice line!', 'Super!', 'Lovely!'],
    done3: ['Wow, what a drawing!', "That's beautiful!", "You're an artist!"], done2: ['Nicely drawn!', 'Good going!'], done1: ['Done! Lovely!', 'Good practice!'],
    mapCat: ['Shall we draw something, {n}?', 'Drawing time! I love drawing!', "Let's make something beautiful, {n}!"],
  },
  nl: {
    title: 'Tekenen', back: 'Terug', go: 'Daar gaan we!', stop: 'Stop', now: 'Nu', locked: 'Doe eerst de les hiervoor',
    stopQ: 'Stoppen met deze tekening?', stopYes: 'Ja, stoppen', keepGoing: 'Nee, doorgaan',
    wellDone: 'Goed gedaan!', again: 'Nog een keer tekenen', next: 'Volgende les', toMap: 'Alle lessen', newTrophy: 'Nieuwe trofee!', xp: 'XP', time: 'tijd', neat: 'netjes',
    free: 'Vrij tekenen', freeSub: 'Net als Paint: potlood, kwast, spuitbus, emmer, vormen, tekst', paintSave: 'Bewaar bij Mijn tekeningen', paintBack: 'Terug', gallery: 'Mijn tekeningen', galleryEmpty: 'Hier komen je tekeningen.',
    onScreen: '✏️ Op het scherm', onPaper: '📄 Op papier', paperTip: 'Pak een potlood en papier. Teken elke stap na en tik dan op Verder.',
    stepOf: 'Stap {i} van {n}', traceHint: 'Trek de stippellijn over. Begin bij de groene stip!', almost: 'Bijna! Volg de stippellijn nog wat verder.',
    tooMessy: 'Probeer op de stippellijn te blijven.', skip: 'Volgende stap', undo: 'Terug', colour: 'Kleur hem nu in!', done: 'Klaar!', save: 'Bewaren', next2: 'Verder', prev: 'Terug',
    saved: 'Bewaard bij Mijn tekeningen!', del: 'Weggooien', delQ: 'Deze tekening weggooien?', share: 'Delen', eraser: 'Gum',
    catGo: ['Jij kunt dit!', 'Neem je tijd, het hoeft niet perfect.', 'Klaar? Daar gaan we!'],
    catGood: ['Ja!', 'Prachtig!', 'Mooie lijn!', 'Super!', 'Wat mooi!'],
    done3: ['Wauw, wat een tekening!', 'Die is prachtig!', 'Jij bent een kunstenaar!'], done2: ['Mooi getekend!', 'Goed bezig!'], done1: ['Klaar! Wat mooi!', 'Goed geoefend!'],
    mapCat: ['Zullen we iets tekenen, {n}?', 'Tekentijd! Ik hou van tekenen!', 'Kom, we maken iets moois, {n}!'],
  },
};
const lang = () => (H().lang() === 'en' ? 'en' : 'nl');
const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (_, x) => v[x] ?? '');
const t = (k, v = {}) => fill(STR[lang()][k] ?? STR.en[k] ?? k, v);
const tr = o => (o ? o[lang()] || o.en : '');
const say = (k, v = {}) => { const list = STR[lang()][k]; return fill(list[Math.floor(Math.random() * list.length)], v); };

/* ---------- Shapes as SVG paths, on a 100 × 100 page ---------- */
const f1 = n => Math.round(n * 10) / 10;
const ellipse = (cx, cy, rx, ry) => `M${f1(cx)} ${f1(cy - ry)} A${rx} ${ry} 0 0 1 ${f1(cx)} ${f1(cy + ry)} A${rx} ${ry} 0 0 1 ${f1(cx)} ${f1(cy - ry)}`; // two halves, from the top, clockwise
const circle = (cx, cy, r) => ellipse(cx, cy, r, r);
const line = (x1, y1, x2, y2) => `M${x1} ${y1} L${x2} ${y2}`;
const poly = (pts, closed) => `M${pts.map(p => p.join(' ')).join(' L')}${closed ? ' Z' : ''}`;
const arc = (cx, cy, r, a0, a1) => { // degrees, 0 = right, going clockwise on the screen
  const p = a => [f1(cx + r * Math.cos(a * Math.PI / 180)), f1(cy + r * Math.sin(a * Math.PI / 180))];
  const [x0, y0] = p(a0), [x1, y1] = p(a1);
  return `M${x0} ${y0} A${r} ${r} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 > a0 ? 1 : 0} ${x1} ${y1}`;
};
const spiral = (cx, cy, turns, rmax) => { const pts = []; const n = turns * 36; for (let i = 0; i <= n; i++) { const a = i / 36 * 2 * Math.PI, r = rmax * i / n; pts.push([f1(cx + r * Math.cos(a)), f1(cy + r * Math.sin(a))]); } return poly(pts); };
const rays = (cx, cy, r0, r1, n) => Array.from({ length: n }, (_, i) => { const a = i / n * 2 * Math.PI; return line(f1(cx + r0 * Math.cos(a)), f1(cy + r0 * Math.sin(a)), f1(cx + r1 * Math.cos(a)), f1(cy + r1 * Math.sin(a))); }).join(' ');
const ring = (cx, cy, d, r, n) => Array.from({ length: n }, (_, i) => { const a = i / n * 2 * Math.PI - Math.PI / 2; return circle(cx + d * Math.cos(a), cy + d * Math.sin(a), r); }).join(' ');
const S = (nl, en, d) => ({ nl, en, d }); // one step: what to draw, and its path

/* ---------- The lessons ---------- */
const UNITS = [
  { id: 'warm', e: '✏️', t: { nl: 'Lijnen en vormen', en: 'Lines and shapes' }, sub: { nl: 'Warm worden: rechte, golvende en ronde lijnen', en: 'Warming up: straight, wavy and round lines' },
    lessons: [
      { id: 'lines', e: '📏', t: { nl: 'Rechte lijnen', en: 'Straight lines' }, steps: [
        S('Drie lijnen van links naar rechts', 'Three lines from left to right', `${line(15, 25, 85, 25)} ${line(15, 45, 85, 45)} ${line(15, 65, 85, 65)}`),
        S('Drie lijnen van boven naar beneden', 'Three lines from top to bottom', `${line(25, 15, 25, 85)} ${line(50, 15, 50, 85)} ${line(75, 15, 75, 85)}`),
        S('Een schuine kruis', 'A slanted cross', `${line(15, 15, 85, 85)} ${line(85, 15, 15, 85)}`)] },
      { id: 'waves', e: '🌊', t: { nl: 'Golven en zigzag', en: 'Waves and zigzags' }, steps: [
        S('Een golf', 'A wave', 'M10 25 Q20 12 30 25 Q40 38 50 25 Q60 12 70 25 Q80 38 90 25'),
        S('Een zigzag', 'A zigzag', poly([[10, 58], [20, 42], [30, 58], [40, 42], [50, 58], [60, 42], [70, 58], [80, 42], [90, 58]])),
        S('Lusjes', 'Loops', 'M10 85 C20 60 32 60 26 80 C22 90 38 90 40 78 C42 60 56 60 50 80 C46 90 62 90 64 78 C66 60 80 60 74 80 C70 90 86 90 90 80')] },
      { id: 'round', e: '⭕', t: { nl: 'Rondjes', en: 'Circles' }, steps: [
        S('Een groot rondje', 'A big circle', circle(50, 35, 24)),
        S('Een ovaal ei', 'An oval egg', ellipse(30, 78, 14, 10)),
        S('Drie kleine rondjes', 'Three small circles', `${circle(60, 78, 6)} ${circle(75, 78, 6)} ${circle(90, 78, 6)}`)] },
      { id: 'shapes', e: '🔺', t: { nl: 'Vierkant, driehoek en ster', en: 'Square, triangle and star' }, steps: [
        S('Een vierkant', 'A square', poly([[10, 10], [40, 10], [40, 40], [10, 40]], true)),
        S('Een driehoek', 'A triangle', poly([[75, 10], [92, 40], [58, 40]], true)),
        S('Een ster, in één lijn', 'A star, in one line', poly([[50, 48], [58, 68], [80, 68], [62, 80], [69, 98], [50, 86], [31, 98], [38, 80], [20, 68], [42, 68]], true))] },
      { id: 'spiral', e: '🌀', t: { nl: 'Slakkenhuis', en: 'Spiral' }, steps: [
        S('Draai rond van binnen naar buiten', 'Go round from the inside out', spiral(50, 50, 3, 38))] },
    ] },
  { id: 'animals', e: '🐾', t: { nl: 'Dieren', en: 'Animals' }, sub: { nl: 'Van rondjes en lijnen maak je dieren', en: 'Circles and lines make animals' },
    lessons: [
      { id: 'cat', e: '🐱', t: { nl: 'Kat', en: 'Cat' }, steps: [
        S('Het hoofd: een groot rondje', 'The head: a big circle', circle(50, 55, 26)),
        S('Twee puntoren', 'Two pointy ears', `${poly([[29, 44], [30, 20], [44, 32]])} ${poly([[56, 32], [70, 20], [71, 44]])}`),
        S('Twee ogen', 'Two eyes', `${circle(40, 50, 4)} ${circle(60, 50, 4)}`),
        S('Neusje en mond', 'Little nose and mouth', 'M46 60 L54 60 L50 65 Z M50 65 Q46 71 41 68 M50 65 Q54 71 59 68'),
        S('Snorharen', 'Whiskers', `${line(20, 56, 37, 60)} ${line(20, 66, 37, 65)} ${line(80, 56, 63, 60)} ${line(80, 66, 63, 65)}`)] },
      { id: 'fish', e: '🐟', t: { nl: 'Vis', en: 'Fish' }, steps: [
        S('Het lijf', 'The body', 'M15 50 Q42 22 70 50 Q42 78 15 50 Z'),
        S('De staart', 'The tail', poly([[70, 50], [90, 34], [90, 66]], true)),
        S('Een oog', 'An eye', circle(29, 46, 3.5)),
        S('Vinnen', 'Fins', 'M38 36 Q45 26 54 35 M40 64 Q47 73 55 65'),
        S('Belletjes', 'Bubbles', `${circle(12, 28, 3)} ${circle(8, 15, 4)}`)] },
      { id: 'owl', e: '🦉', t: { nl: 'Uil', en: 'Owl' }, steps: [
        S('Een groot ei voor het lijf', 'A big egg for the body', ellipse(50, 56, 26, 32)),
        S('Oortjes', 'Ear tufts', 'M30 38 L30 18 L42 30 M58 30 L70 18 L70 38'),
        S('Grote ogen', 'Big eyes', `${circle(40, 44, 9)} ${circle(60, 44, 9)}`),
        S('Pupillen', 'Pupils', `${circle(40, 44, 3)} ${circle(60, 44, 3)}`),
        S('Snavel', 'Beak', poly([[46, 53], [54, 53], [50, 60]], true)),
        S('Vleugels', 'Wings', 'M26 52 Q16 70 30 82 M74 52 Q84 70 70 82'),
        S('Pootjes', 'Feet', `${line(42, 88, 42, 95)} ${line(46, 88, 46, 95)} ${line(54, 88, 54, 95)} ${line(58, 88, 58, 95)}`)] },
      { id: 'snail', e: '🐌', t: { nl: 'Slak', en: 'Snail' }, steps: [
        S('Het huisje', 'The shell', circle(58, 50, 22)),
        S('Een slinger in het huisje', 'A swirl in the shell', spiral(58, 50, 2.5, 17)),
        S('Het lijf eronder', 'The body underneath', 'M16 74 L86 74 Q92 72 88 66 L78 68'),
        S('Het kopje', 'The head', 'M16 74 Q10 58 22 56 Q32 56 34 70'),
        S('Voelsprieten', 'Feelers', `${line(20, 56, 14, 40)} ${line(28, 56, 30, 40)} ${circle(14, 38, 2.5)} ${circle(30, 38, 2.5)}`)] },
      { id: 'bear', e: '🐻', t: { nl: 'Beer', en: 'Bear' }, steps: [
        S('Het hoofd', 'The head', circle(50, 56, 28)),
        S('Ronde oren', 'Round ears', `${arc(28, 32, 10, 110, 380)} ${arc(72, 32, 10, 160, 430)}`),
        S('De snuit', 'The snout', ellipse(50, 66, 12, 9)),
        S('Ogen en neus', 'Eyes and nose', `${circle(39, 49, 3.5)} ${circle(61, 49, 3.5)} ${ellipse(50, 62, 4.5, 3)}`),
        S('De mond', 'The mouth', 'M50 65 L50 70 M44 70 Q50 75 56 70')] },
      { id: 'bird', e: '🐦', t: { nl: 'Vogeltje', en: 'Little bird' }, steps: [
        S('Het kopje', 'The head', circle(62, 36, 12)),
        S('Het lijf', 'The body', 'M52 44 Q30 40 20 56 Q32 74 54 72 Q72 68 70 46'),
        S('Snavel', 'Beak', poly([[73, 33], [86, 38], [73, 42]])),
        S('Vleugel en oog', 'Wing and eye', `M34 56 Q46 46 56 58 Q45 64 34 56 Z ${circle(64, 33, 2.2)}`),
        S('Pootjes', 'Legs', 'M42 72 L40 86 M36 86 L44 86 M52 71 L54 86 M50 86 L58 86')] },
      { id: 'turtle', e: '🐢', t: { nl: 'Schildpad', en: 'Turtle' }, steps: [
        S('Het schild', 'The shell', 'M20 64 Q20 30 50 30 Q80 30 80 64 Z'),
        S('Vakjes op het schild', 'Pattern on the shell', 'M36 64 L36 46 L50 38 L64 46 L64 64 M36 46 L50 53 L64 46 M50 53 L50 64'),
        S('Het hoofd', 'The head', `M80 58 Q84 46 92 50 Q96 58 88 62 L80 62`),
        S('Poten', 'Legs', 'M28 64 L26 76 L38 76 L38 64 M62 64 L62 76 L74 76 L72 64'),
        S('Staartje en oog', 'Tail and eye', `${poly([[20, 60], [11, 64], [20, 64]])} ${circle(89, 54, 1.6)}`)] },
      { id: 'mouse', e: '🐭', t: { nl: 'Muis', en: 'Mouse' }, steps: [
        S('Het lijf', 'The body', 'M22 76 Q26 44 54 44 Q74 46 86 72 Q88 76 82 76 Z'),
        S('Een oor', 'An ear', arc(62, 40, 9, 150, 400)),
        S('Oog en neus', 'Eye and nose', `${circle(73, 56, 2.2)} ${circle(87, 73, 2.2)}`),
        S('De staart', 'The tail', 'M22 72 Q8 72 10 58 Q12 46 4 42'),
        S('Snorharen', 'Whiskers', `${line(82, 67, 95, 62)} ${line(82, 70, 96, 70)}`)] },
      { id: 'ladybug', e: '🐞', t: { nl: 'Lieveheersbeestje', en: 'Ladybird' }, steps: [
        S('Het lijf', 'The body', circle(50, 58, 28)),
        S('Het kopje', 'The head', arc(50, 30, 12, 200, 340)),
        S('Een lijn in het midden', 'A line down the middle', line(50, 30, 50, 86)),
        S('Stippen', 'Spots', `${circle(38, 50, 5)} ${circle(62, 50, 5)} ${circle(36, 69, 5)} ${circle(64, 69, 5)}`),
        S('Voelsprieten', 'Feelers', 'M45 21 Q40 10 33 9 M55 21 Q60 10 67 9')] },
      { id: 'bunny', e: '🐰', t: { nl: 'Konijn', en: 'Bunny' }, steps: [
        S('Het hoofd', 'The head', circle(50, 64, 22)),
        S('Lange oren', 'Long ears', `${ellipse(40, 28, 7, 17)} ${ellipse(60, 28, 7, 17)}`),
        S('Ogen', 'Eyes', `${circle(42, 60, 3)} ${circle(58, 60, 3)}`),
        S('Neus en mond', 'Nose and mouth', 'M47 68 L53 68 L50 71 Z M50 71 L50 75 M50 75 Q46 79 43 76 M50 75 Q54 79 57 76'),
        S('Snorharen', 'Whiskers', `${line(24, 66, 40, 70)} ${line(76, 66, 60, 70)}`)] },
    ] },
  { id: 'faces', e: '😀', t: { nl: 'Gezichten', en: 'Faces' }, sub: { nl: 'Blij, verdrietig, verbaasd en een heel mens', en: 'Happy, sad, surprised and a whole person' },
    lessons: [
      { id: 'happy', e: '😀', t: { nl: 'Blij gezicht', en: 'Happy face' }, steps: [
        S('Het hoofd', 'The head', circle(50, 52, 32)),
        S('Haar', 'Hair', 'M20 42 Q22 14 50 16 Q78 14 80 42'),
        S('Ogen', 'Eyes', `${circle(39, 46, 4)} ${circle(61, 46, 4)}`),
        S('Een grote lach', 'A big smile', 'M34 62 Q50 78 66 62')] },
      { id: 'sad', e: '😢', t: { nl: 'Verdrietig gezicht', en: 'Sad face' }, steps: [
        S('Het hoofd', 'The head', circle(50, 50, 32)),
        S('Ogen', 'Eyes', `${circle(39, 44, 4)} ${circle(61, 44, 4)}`),
        S('Wenkbrauwen schuin', 'Slanted eyebrows', `${line(32, 34, 44, 37)} ${line(68, 34, 56, 37)}`),
        S('Een droevige mond', 'A sad mouth', 'M36 68 Q50 56 64 68'),
        S('Een traan', 'A tear', 'M61 51 Q57 59 61 61 Q65 59 61 51 Z')] },
      { id: 'wow', e: '😮', t: { nl: 'Verbaasd gezicht', en: 'Surprised face' }, steps: [
        S('Het hoofd', 'The head', circle(50, 50, 32)),
        S('Grote ronde ogen', 'Big round eyes', `${circle(39, 44, 6)} ${circle(61, 44, 6)}`),
        S('Hoge wenkbrauwen', 'High eyebrows', 'M32 32 Q39 26 46 32 M54 32 Q61 26 68 32'),
        S('Een o-mond', 'An O mouth', ellipse(50, 66, 6, 8))] },
      { id: 'person', e: '🧍', t: { nl: 'Mens', en: 'Person' }, steps: [
        S('Het hoofd', 'The head', circle(50, 20, 11)),
        S('Het lijf: een jurk of shirt', 'The body: a dress or shirt', poly([[42, 32], [58, 32], [66, 66], [34, 66]], true)),
        S('Armen', 'Arms', 'M43 36 L28 52 M57 36 L72 52'),
        S('Benen', 'Legs', 'M44 66 L42 90 L36 92 M56 66 L58 90 L64 92'),
        S('Gezichtje', 'A little face', `${circle(46, 18, 1.5)} ${circle(54, 18, 1.5)} M46 24 Q50 27 54 24`)] },
    ] },
  { id: 'things', e: '🏠', t: { nl: 'Dingen', en: 'Things' }, sub: { nl: 'Huis, boom, bloem, raket en meer', en: 'House, tree, flower, rocket and more' },
    lessons: [
      { id: 'house', e: '🏠', t: { nl: 'Huis', en: 'House' }, steps: [
        S('Een vierkant', 'A square', poly([[25, 50], [75, 50], [75, 88], [25, 88]], true)),
        S('Het dak', 'The roof', poly([[18, 52], [50, 22], [82, 52]])),
        S('De deur', 'The door', poly([[44, 88], [44, 68], [56, 68], [56, 88]])),
        S('Ramen', 'Windows', `${poly([[30, 58], [40, 58], [40, 68], [30, 68]], true)} ${poly([[60, 58], [70, 58], [70, 68], [60, 68]], true)}`),
        S('De schoorsteen', 'The chimney', poly([[62, 34], [62, 22], [70, 22], [70, 41]]))] },
      { id: 'tree', e: '🌳', t: { nl: 'Boom', en: 'Tree' }, steps: [
        S('De stam', 'The trunk', 'M44 92 L46 60 M56 92 L54 60'),
        S('Een wolk van blaadjes', 'A cloud of leaves', 'M30 60 Q16 56 22 42 Q18 28 34 30 Q38 14 52 18 Q66 12 70 26 Q86 26 80 42 Q88 58 70 60 Z'),
        S('Takjes', 'Little branches', 'M46 62 L38 52 M54 62 L62 50'),
        S('Appels', 'Apples', `${circle(36, 40, 4)} ${circle(58, 32, 4)} ${circle(68, 48, 4)}`)] },
      { id: 'flower', e: '🌼', t: { nl: 'Bloem', en: 'Flower' }, steps: [
        S('Het hartje', 'The middle', circle(50, 32, 8)),
        S('Blaadjes rondom', 'Petals all round', ring(50, 32, 16, 8, 6)),
        S('De steel', 'The stem', 'M50 56 Q46 74 50 94'),
        S('Een blad', 'A leaf', 'M48 76 Q34 64 26 72 Q36 82 48 76 Z')] },
      { id: 'sun', e: '☀️', t: { nl: 'Zon', en: 'Sun' }, steps: [
        S('Een rondje', 'A circle', circle(50, 50, 18)),
        S('Stralen', 'Rays', rays(50, 50, 25, 38, 8)),
        S('Een vrolijk gezicht', 'A happy face', `${circle(44, 46, 2)} ${circle(56, 46, 2)} M42 55 Q50 62 58 55`)] },
      { id: 'rocket', e: '🚀', t: { nl: 'Raket', en: 'Rocket' }, steps: [
        S('Het lijf', 'The body', 'M50 10 Q68 30 64 70 L36 70 Q32 30 50 10 Z'),
        S('Een raampje', 'A window', circle(50, 38, 7)),
        S('Vinnen', 'Fins', 'M36 54 L22 74 L36 70 M64 54 L78 74 L64 70'),
        S('Vuur!', 'Fire!', 'M42 70 Q42 84 50 92 Q58 84 58 70'),
        S('Sterren', 'Stars', `${poly([[16, 20], [20, 24], [16, 28], [12, 24]], true)} ${poly([[84, 34], [88, 38], [84, 42], [80, 38]], true)}`)] },
      { id: 'car', e: '🚗', t: { nl: 'Auto', en: 'Car' }, steps: [
        S('De onderkant', 'The bottom', poly([[10, 70], [10, 56], [26, 54], [74, 54], [90, 56], [90, 70]], true)),
        S('Het dak', 'The roof', poly([[26, 54], [36, 40], [64, 40], [74, 54]])),
        S('Ramen', 'Windows', 'M32 54 L39 44 L49 44 L49 54 M53 54 L53 44 L62 44 L68 54'),
        S('Wielen', 'Wheels', `${circle(28, 72, 9)} ${circle(72, 72, 9)}`),
        S('Lampje', 'Headlight', circle(86, 61, 2.5))] },
      { id: 'boat', e: '⛵', t: { nl: 'Zeilboot', en: 'Sailing boat' }, steps: [
        S('De boot', 'The boat', poly([[14, 62], [86, 62], [74, 78], [26, 78]], true)),
        S('De mast', 'The mast', line(50, 62, 50, 16)),
        S('Het zeil', 'The sail', poly([[53, 18], [78, 56], [53, 56]], true)),
        S('Een vlaggetje', 'A little flag', poly([[50, 16], [40, 20], [50, 24]])),
        S('Golven', 'Waves', 'M6 88 Q14 82 22 88 Q30 94 38 88 Q46 82 54 88 Q62 94 70 88 Q78 82 86 88 Q90 91 94 88')] },
      { id: 'apple', e: '🍎', t: { nl: 'Appel', en: 'Apple' }, steps: [
        S('De appel', 'The apple', 'M50 34 Q30 20 22 42 Q16 68 34 82 Q42 88 50 82 Q58 88 66 82 Q84 68 78 42 Q70 20 50 34 Z'),
        S('Het steeltje', 'The stalk', 'M50 34 Q50 24 54 14'),
        S('Een blaadje', 'A leaf', 'M53 22 Q64 12 74 18 Q64 30 53 22 Z'),
        S('Een glimmertje', 'A shine', 'M30 48 Q30 40 36 36')] },
    ] },
  { id: 'nature', e: '🌈', t: { nl: 'Buiten', en: 'Outside' }, sub: { nl: 'Regenboog, bergen, wolken en de zee', en: 'Rainbow, mountains, clouds and the sea' },
    lessons: [
      { id: 'rainbow', e: '🌈', t: { nl: 'Regenboog', en: 'Rainbow' }, steps: [
        S('De buitenste boog', 'The outside arc', arc(50, 72, 38, 180, 360)),
        S('Een boog erin', 'An arc inside', arc(50, 72, 30, 180, 360)),
        S('Nog een boog', 'One more arc', arc(50, 72, 22, 180, 360)),
        S('Wolkjes aan de kant', 'Little clouds at the ends', 'M4 76 Q4 66 14 68 Q20 60 28 68 Q36 70 32 78 Z M68 78 Q64 70 72 68 Q80 60 86 68 Q96 66 96 76 Z')] },
      { id: 'mountains', e: '⛰️', t: { nl: 'Bergen', en: 'Mountains' }, steps: [
        S('De bergen', 'The mountains', poly([[4, 82], [30, 40], [48, 66], [66, 30], [96, 82]])),
        S('Sneeuw op de toppen', 'Snow on the tops', 'M24 50 L28 46 L32 50 L36 46 M60 40 L64 36 L68 40 L72 38'),
        S('De zon', 'The sun', circle(84, 18, 8)),
        S('Een vogel in de lucht', 'A bird in the sky', 'M34 18 Q38 14 42 18 Q46 14 50 18')] },
      { id: 'rain', e: '🌧️', t: { nl: 'Wolk met regen', en: 'Rain cloud' }, steps: [
        S('De wolk', 'The cloud', 'M22 50 Q10 48 14 36 Q14 24 28 26 Q34 12 50 16 Q64 10 70 24 Q86 22 86 36 Q92 50 78 50 Z'),
        S('Regendruppels', 'Raindrops', `${line(30, 58, 26, 68)} ${line(46, 58, 42, 68)} ${line(62, 58, 58, 68)} ${line(38, 74, 34, 84)} ${line(54, 74, 50, 84)} ${line(70, 74, 66, 84)}`),
        S('Een plasje', 'A puddle', ellipse(50, 92, 22, 4))] },
      { id: 'sea', e: '🌊', t: { nl: 'De zee', en: 'The sea' }, steps: [
        S('Golven', 'Waves', 'M4 50 Q12 42 20 50 Q28 58 36 50 Q44 42 52 50 Q60 58 68 50 Q76 42 84 50 Q92 58 96 50'),
        S('Nog meer golven', 'More waves', 'M4 70 Q12 62 20 70 Q28 78 36 70 Q44 62 52 70 Q60 78 68 70 Q76 62 84 70 Q92 78 96 70'),
        S('Een visje', 'A little fish', 'M30 86 Q40 78 50 86 Q40 94 30 86 Z M50 86 L58 80 L58 92 Z'),
        S('Een zon die ondergaat', 'A setting sun', arc(70, 40, 14, 180, 360))] },
    ] },
];
const LESSONS = UNITS.flatMap(u => u.lessons.map(l => Object.assign(l, { unit: u })));
const byId = id => LESSONS.find(l => l.id === id);

/* ---------- Data ---------- */
const data = () => { const p = H().profile(); return p ? H().teken(p) : null; };
const starsOf = id => (data() && data().stars[id]) || 0;
// The first drawing of every part is open straight away; the others open one by one within their part.
const isOpen = l => { if (H().settings().unlockAll) return true; const ls = l.unit.lessons, i = ls.indexOf(l); return i === 0 || starsOf(ls[i - 1].id) > 0; };

/* The gallery lives in IndexedDB: { id, kid, lesson, made, png } (png as a Blob). */
const DB = {
  db: null,
  open() {
    if (this.db) return Promise.resolve(this.db);
    return new Promise((res, rej) => {
      try {
        const r = indexedDB.open('unolinguo-tekeningen', 1);
        r.onupgradeneeded = () => { const s = r.result.createObjectStore('art', { keyPath: 'id' }); s.createIndex('kid', 'kid'); };
        r.onsuccess = () => { this.db = r.result; res(this.db); };
        r.onerror = () => rej(r.error);
      } catch (e) { rej(e); }
    });
  },
  async run(mode, fn) { const db = await this.open(); return new Promise((res, rej) => { const tx = db.transaction('art', mode); const out = fn(tx.objectStore('art')); tx.oncomplete = () => res(out && out.result !== undefined ? out.result : out); tx.onerror = () => rej(tx.error); }); },
  add(o) { return this.run('readwrite', s => s.put(o)); },
  del(id) { return this.run('readwrite', s => s.delete(id)); },
  list(kid) { return this.run('readonly', s => s.index('kid').getAll(kid)).then(a => (a || []).sort((x, y) => y.made - x.made)); },
};

/* ---------- The shadow root with the screens ---------- */
const hostEl = document.createElement('div');
hostEl.id = 'tk'; hostEl.hidden = true;
document.body.appendChild(hostEl);
const root = hostEl.attachShadow({ mode: 'open' });
root.innerHTML = `<link rel="stylesheet" href="piano.css?v=2"><link rel="stylesheet" href="teken.css?v=2"><div class="papp">
<section id="sMap" class="screen">
  <div class="top"><button class="icon-btn" id="tkBack" type="button">‹</button><div class="title">🎨 <span data-t="title"></span></div><div class="who" id="tkWho"></div></div>
  <div class="scroll" id="mapScroll">
    <div class="buddy" id="tkBuddy"></div>
    <div class="two"><button class="free-card" id="freeBtn" type="button"><span class="e">🖍️</span><span><b data-t="free"></b><small data-t="freeSub"></small></span></button>
    <button class="free-card gal" id="galBtn" type="button"><span class="e">🖼️</span><span><b data-t="gallery"></b><small id="galN"></small></span></button></div>
    <div id="units"></div>
  </div>
</section>
<section id="sIntro" class="screen" hidden>
  <div class="top"><button class="icon-btn" data-quit type="button">✕</button><div class="title" id="introUnit"></div><div style="width:46px"></div></div>
  <div class="scroll"><div class="intro-card" id="introCard"></div><div class="buddy" id="introCat"></div></div>
  <div class="foot"><div class="btn-row"><button id="goScreen" class="btn green" type="button" data-t="onScreen"></button><button id="goPaper" class="btn blue" type="button" data-t="onPaper"></button></div></div>
</section>
<section id="sDraw" class="screen" hidden>
  <div class="gtop"><button class="icon-btn" data-quit type="button">✕</button><span class="lbl" id="dLabel"></span><div class="bar"><i id="dBar"></i></div><span class="cnt" id="dCount"></span></div>
  <div class="ask"><div class="mini-cat" id="dCat"></div><div class="bubble" id="dSay"></div></div>
  <div class="paper-wrap" id="paperWrap"><div class="paper" id="paper">
    <canvas id="cPaint"></canvas><svg id="guide" viewBox="0 0 100 100"></svg><canvas id="cInk"></canvas>
  </div></div>
  <div class="tools" id="tools"></div>
  <div class="foot row" id="dFoot"></div>
</section>
<section id="sDone" class="screen" hidden>
  <div class="scroll" style="padding-top:calc(16px + env(safe-area-inset-top))">
    <div class="res-cat" id="resCat"></div>
    <div class="res-title" data-t="wellDone"></div>
    <img class="res-img" id="resImg" alt="">
    <div class="res-stars" id="resStars"></div>
    <div class="res-stats" id="resStats"></div>
    <div id="resNew"></div>
  </div>
  <div class="foot"><button id="nextBtn" class="btn green" type="button" data-t="next"></button>
    <div class="btn-row"><button id="againBtn" class="btn blue" type="button" data-t="again"></button><button id="mapBtn" class="btn" type="button" data-t="toMap"></button></div></div>
</section>
<section id="sPaint" class="screen" hidden>
  <div class="pbar"><button type="button" class="pb" id="paintBack">‹ <span data-t="paintBack"></span></button><span class="pmsg" id="paintMsg"></span><button type="button" class="pb save" id="paintSave">💾 <span data-t="paintSave"></span></button></div>
  <div class="pframe" id="paintFrame"></div>
</section>
<section id="sGal" class="screen" hidden>
  <div class="top"><button class="icon-btn" data-quit type="button">‹</button><div class="title">🖼️ <span data-t="gallery"></span></div><div style="width:46px"></div></div>
  <div class="scroll"><div class="gal-grid" id="galGrid"></div></div>
</section>
</div>`;

/* ---------- Helpers ---------- */
const $ = s => root.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const starRow = (n, of = 3) => `<span class="stars">${range(1, of).map(i => `<span class="s${i <= n ? ' on' : ''}">★</span>`).join('')}</span>`;
const cat = cls => H().catSVG(cls);
let AC = null;
function tone(f, dur = 0.12, type = 'sine', vol = 0.14, at = 0) {
  if (!H().settings().sound) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume();
    const t0 = AC.currentTime + at, o = AC.createOscillator(), g = AC.createGain();
    o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(AC.destination); o.start(t0); o.stop(t0 + dur + 0.02);
  } catch { /* no sound */ }
}
const SFX = { tap: () => tone(520, 0.05, 'triangle', 0.08), ok: () => { tone(880, 0.1); tone(1320, 0.16, 'sine', 0.12, 0.08); }, soft: () => tone(300, 0.12, 'triangle', 0.08), fanfare: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.25, 'triangle', 0.14, i * 0.12)) };
const PALETTE = ['#2d3142', '#ef4f4f', '#ff8a1a', '#ffc21a', '#22b35e', '#2a9d8f', '#2f80ed', '#8b5cf6', '#e0569b', '#8b5a2b', '#9aa0a6', '#ffffff'];

/* Points along a path (in page units), using the browser's own path measuring. */
const meas = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
meas.setAttribute('style', 'position:absolute;width:0;height:0;overflow:hidden'); meas.setAttribute('viewBox', '0 0 100 100');
document.body.appendChild(meas);
function samples(d, step = 1.2) {
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); meas.appendChild(p);
  const L = p.getTotalLength(), out = [];
  for (let s = 0; s <= L; s += step) { const q = p.getPointAtLength(s); out.push([q.x, q.y]); }
  const st = p.getPointAtLength(0); p.remove();
  return { pts: out, start: [st.x, st.y], len: L };
}

/* ---------- Screens and back button ---------- */
const SCREENS = { map: 'sMap', intro: 'sIntro', draw: 'sDraw', done: 'sDone', gal: 'sGal', paint: 'sPaint' };
let cur = 'map', opened = false;
function show(name) { for (const [k, id] of Object.entries(SCREENS)) root.getElementById(id).hidden = k !== name; cur = name; if (name === 'map') drawMap(); }
function applyLang() { root.querySelectorAll('[data-t]').forEach(e => { e.textContent = t(e.dataset.t); }); $('#tkBack').setAttribute('aria-label', t('back')); }
function open() {
  if (!H().profile() || opened) return;
  opened = true; applyLang();
  hostEl.hidden = false; document.getElementById('app').hidden = true;
  history.pushState({ tk: 1 }, '');
  show('map'); $('#mapScroll').scrollTop = 0;
}
function close() {
  if (!opened) return;
  D = null; if (askOv) askOv.done(false);
  opened = false; hostEl.hidden = true; document.getElementById('app').hidden = false;
  H().home();
}
const busyDrawing = () => cur === 'draw' && D && D.dirty;
addEventListener('popstate', () => {
  if (!opened) return;
  if (askOv) { history.pushState({ tk: 1 }, ''); askOv.done(false); return; }
  if (busyDrawing()) { history.pushState({ tk: 1 }, ''); askQuit(); return; }
  if (cur === 'paint') { history.pushState({ tk: 1 }, ''); paintExit(); return; }
  if (cur !== 'map') { history.pushState({ tk: 1 }, ''); D = null; show('map'); return; }
  close();
});
$('#tkBack').addEventListener('click', () => { SFX.tap(); if (history.state && history.state.tk) history.back(); else close(); });
root.addEventListener('click', e => { if (!e.target.closest('[data-quit]')) return; if (cur === 'paint') return; SFX.tap(); if (busyDrawing()) askQuit(); else { D = null; show('map'); } });
let askOv = null;
function ask(text, yes, no) {
  return new Promise(res => {
    const ov = document.createElement('div'); ov.className = 'overlay';
    ov.innerHTML = `<div class="sheet center">${cat('idle quit-cat')}<h2>${esc(text)}</h2><button class="primary wide" data-a="no">${esc(no)}</button><button class="ghost wide" data-a="yes">${esc(yes)}</button></div>`;
    const done = v => { ov.remove(); askOv = null; res(v); };
    ov.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) done(b.dataset.a === 'yes'); });
    document.body.appendChild(ov); askOv = { done };
  });
}
async function askQuit() { if (await ask(t('stopQ'), t('stopYes'), t('keepGoing'))) { D = null; show('map'); } }

/* ---------- The trail of lessons ---------- */
function drawMap() {
  const p = H().profile(); if (!p) { close(); return; }
  $('#tkWho').textContent = p.avatar;
  $('#tkBuddy').innerHTML = `${cat('idle')}<div class="bubble">${esc(say('mapCat', { n: p.name }))}</div>`;
  DB.list(p.id).then(a => { $('#galN').textContent = a.length ? `${a.length} 🖼️` : t('galleryEmpty'); }).catch(() => { $('#galN').textContent = ''; });
  const nowId = (LESSONS.find(l => isOpen(l) && !starsOf(l.id)) || {}).id;
  const P = data(); P.fold = P.fold || {};
  $('#units').innerHTML = UNITS.map((u, ui) => {
    const got = u.lessons.reduce((a, l) => a + starsOf(l.id), 0);
    // folded shut unless the kid opened it (the first part starts open)
    const openU = P.fold[u.id] != null ? P.fold[u.id] : ui === 0;
    return `<section class="unit${openU ? ' open' : ''}"><button type="button" class="uh" data-u="${u.id}"><span class="ue">${u.e}</span><div><b>${esc(tr(u.t))}</b><small>${esc(tr(u.sub))}</small></div><span class="us">⭐ ${got}/${u.lessons.length * 3}</span><span class="chev">›</span></button>
      <div class="tiles">${u.lessons.map(l => {
        const op = isOpen(l), st = starsOf(l.id), now = l.id === nowId;
        return `<button type="button" class="tile${op ? '' : ' locked'}${now ? ' now' : ''}" data-l="${l.id}">
          ${op ? `<svg viewBox="0 0 100 100"><path d="${l.steps.map(s => s.d).join(' ')}"/></svg>` : '<span class="lock">🔒</span>'}
          <span class="tl">${l.e} ${esc(tr(l.t))}</span>${now ? `<span class="tag">${esc(t('now'))}</span>` : starRow(st)}</button>`;
      }).join('')}</div></section>`;
  }).join('');
}
$('#units').addEventListener('click', e => {
  const h = e.target.closest('.uh[data-u]');
  if (h) { SFX.tap(); const P = data(), sec = h.parentElement, on = !sec.classList.contains('open'); sec.classList.toggle('open', on); P.fold = P.fold || {}; P.fold[h.dataset.u] = on; H().save(); return; }
  const b = e.target.closest('.tile'); if (!b) return;
  const l = byId(b.dataset.l);
  if (!isOpen(l)) { SFX.soft(); $('#tkBuddy .bubble').textContent = t('locked'); return; }
  SFX.tap(); openIntro(l);
});
$('#freeBtn').addEventListener('click', () => { SFX.tap(); openPaint(); });
$('#galBtn').addEventListener('click', () => { SFX.tap(); openGallery(); });

/* ---------- Intro ---------- */
let introLesson = null;
function openIntro(l) {
  introLesson = l;
  $('#introUnit').textContent = `${l.unit.e} ${tr(l.unit.t)}`;
  $('#introCard').innerHTML = `<div class="big">${l.e}</div><h2>${esc(tr(l.t))}</h2>
    <svg class="preview" viewBox="0 0 100 100"><path d="${l.steps.map(s => s.d).join(' ')}"/></svg>
    <p>${l.steps.length} ${lang() === 'nl' ? 'stappen' : 'steps'}</p>${starRow(starsOf(l.id))}`;
  $('#introCat').innerHTML = `${cat('idle')}<div class="bubble">${esc(say('catGo'))}</div>`;
  show('intro');
}
$('#goScreen').addEventListener('click', () => { SFX.tap(); startDraw(introLesson, 'trace'); });
$('#goPaper').addEventListener('click', () => { SFX.tap(); startDraw(introLesson, 'paper'); });

/* ---------- Drawing ----------
   D: the running drawing. mode 'trace' (follow the steps on the screen), 'paper' (copy on paper),
   'free' (a blank page), and in trace and free a 'colour' phase. Strokes are kept as points on the
   100 × 100 page so they can be redrawn at any size and checked against the step's path. */
let D = null;
function sizeCanvases() {
  const wrap = $('#paperWrap'), r = wrap.getBoundingClientRect();
  const side = Math.max(160, Math.floor(Math.min(r.width - 16, r.height - 8)));
  const paper = $('#paper'); paper.style.width = paper.style.height = side + 'px';
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  ['#cPaint', '#cInk'].forEach(id => { const c = $(id); c.width = c.height = Math.round(side * dpr); c.style.width = c.style.height = side + 'px'; });
  if (D) { D.side = side; D.scale = side * dpr / 100; redraw(); }
}
addEventListener('resize', () => { if (opened && cur === 'draw') sizeCanvases(); });
function startDraw(l, mode) {
  D = { l, mode, step: 0, strokes: [], paint: [], scores: [], tries: 0, color: mode === 'free' ? '#2d3142' : '#ff8a1a', size: mode === 'free' ? 1.4 : 6, eraser: false, start: Date.now(), dirty: false, phase: mode === 'free' ? 'free' : mode };
  $('#dLabel').textContent = l ? l.e : '🖍️';
  show('draw');
  sizeCanvases();
  if (mode === 'paper') paperStep(); else if (mode === 'free') freeSetup(); else traceStep();
}
function sayD(text, mood) { $('#dSay').textContent = text; $('#dCat').innerHTML = cat(mood || 'idle'); }
function progressD() {
  const n = D.l ? D.l.steps.length : 1, i = Math.min(D.step, n);
  $('#dBar').style.width = `${Math.round(i / n * 100)}%`; $('#dCount').textContent = D.l ? `${Math.min(i + 1, n)}/${n}` : '';
}
function foot(btns) { $('#dFoot').innerHTML = btns.map(b => `<button type="button" class="btn ${b.cls || ''}" data-a="${b.a}">${b.html}</button>`).join(''); }
function tools(html) { $('#tools').innerHTML = html; }

function drawStroke(ctx, s, scale) {
  ctx.strokeStyle = s.c; ctx.lineWidth = s.w * scale; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.globalCompositeOperation = s.erase ? 'destination-out' : 'source-over';
  ctx.beginPath();
  s.p.forEach(([x, y], i) => (i ? ctx.lineTo(x * scale, y * scale) : ctx.moveTo(x * scale, y * scale)));
  if (s.p.length === 1) ctx.lineTo(s.p[0][0] * scale + 0.01, s.p[0][1] * scale);
  ctx.stroke(); ctx.globalCompositeOperation = 'source-over';
}
function redraw() {
  const ink = $('#cInk').getContext('2d'), pt = $('#cPaint').getContext('2d');
  ink.clearRect(0, 0, 1e4, 1e4); pt.clearRect(0, 0, 1e4, 1e4);
  D.paint.forEach(s => drawStroke(pt, s, D.scale));
  D.strokes.forEach(s => drawStroke(ink, s, D.scale));
}
// The guide: the step's path dashed and light, with a green dot where to start.
function setGuide(d, start, extra = '') {
  $('#guide').innerHTML = `${extra}${d ? `<path class="g" d="${d}"/>` : ''}${start ? `<circle class="st" cx="${start[0]}" cy="${start[1]}" r="2.6"/>` : ''}`;
}

/* Pointer input on the page. */
let live = null;
const toPage = e => { const r = $('#paper').getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100]; };
$('#paper').addEventListener('pointerdown', e => {
  if (!D || D.phase === 'paper' || live) return;
  e.preventDefault(); try { $('#paper').setPointerCapture(e.pointerId); } catch (_) { /* not a real pointer */ }
  const colouring = D.phase === 'colour';
  live = { id: e.pointerId, s: { p: [toPage(e)], c: colouring || D.phase === 'free' ? D.color : '#2d3142', w: colouring || D.phase === 'free' ? D.size : 1.4, erase: D.eraser }, colouring };
  (colouring ? D.paint : D.strokes).push(live.s);
  D.dirty = true;
  drawStroke((colouring ? $('#cPaint') : $('#cInk')).getContext('2d'), live.s, D.scale);
});
$('#paper').addEventListener('pointermove', e => {
  if (!live || e.pointerId !== live.id) return;
  let evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
  if (!evs.length) evs = [e];
  evs.forEach(ev => live.s.p.push(toPage(ev)));
  const ctx = (live.colouring ? $('#cPaint') : $('#cInk')).getContext('2d'), p = live.s.p;
  drawStroke(ctx, { ...live.s, p: p.slice(-evs.length - 1) }, D.scale);
});
const endStroke = e => {
  if (!live || e.pointerId !== live.id) return;
  const was = live; live = null;
  if (D && D.phase === 'trace' && !was.colouring) checkStep();
};
$('#paper').addEventListener('pointerup', endStroke);
$('#paper').addEventListener('pointercancel', endStroke);

/* --- Tracing a lesson on the screen --- */
function traceStep() {
  const st = D.l.steps[D.step];
  D.phase = 'trace'; D.stepStart = D.strokes.length; D.tries = 0;
  D.sm = samples(st.d);
  progressD();
  sayD(`${t('stepOf', { i: D.step + 1, n: D.l.steps.length })}: ${tr(st)}`);
  setGuide(st.d, D.sm.start);
  tools('');
  foot([{ a: 'undo', html: `↩️ ${esc(t('undo'))}` }, { a: 'skip', html: `${esc(t('skip'))} ›`, cls: 'blue' }]);
}
// How well the strokes of this step follow its path: how much of the path is covered, and how much
// of what was drawn is near the path. Both on the 100 × 100 page; a finger line is about 4 wide.
function scoreStep() {
  const mine = D.strokes.slice(D.stepStart).flatMap(s => s.p);
  if (!mine.length) return { cover: 0, near: 0 };
  const TOL = 5.5, TOL2 = TOL * TOL, NEAR2 = 8 * 8;
  const covered = D.sm.pts.filter(([x, y]) => mine.some(([a, b]) => (a - x) ** 2 + (b - y) ** 2 <= TOL2)).length;
  const near = mine.filter(([a, b]) => D.sm.pts.some(([x, y]) => (a - x) ** 2 + (b - y) ** 2 <= NEAR2)).length;
  return { cover: covered / D.sm.pts.length, near: near / mine.length };
}
function checkStep() {
  const sc = scoreStep();
  if (sc.cover >= 0.8 && sc.near >= 0.6) return stepDone(Math.min(1, (sc.cover + sc.near) / 2));
  D.tries++;
  if (sc.near < 0.5 && D.tries >= 1) sayD(t('tooMessy'), 'idle');
  else if (D.tries >= 2) sayD(t('almost'), 'idle');
}
function stepDone(score) {
  D.scores.push(score);
  D.phase = 'between'; // strokes made in the short pause don't count for the next step
  SFX.ok(); sayD(STR[lang()].catGood[Math.floor(Math.random() * 5)], 'jump');
  D.step++;
  setGuide('', null);
  if (D.step >= D.l.steps.length) setTimeout(() => D && colourPhase(), 500);
  else setTimeout(() => { if (D && D.phase === 'between') traceStep(); }, 450);
}
$('#dFoot').addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b || !D) return;
  SFX.tap();
  const a = b.dataset.a;
  if (a === 'undo') {
    if (D.phase === 'colour' || D.phase === 'free') { (D.phase === 'colour' ? D.paint : D.strokes.length ? D.strokes : D.paint).pop(); }
    else if (D.strokes.length > D.stepStart) D.strokes.pop();
    redraw();
  } else if (a === 'skip') { const sc = scoreStep(); stepDone(Math.min(0.5, (sc.cover + sc.near) / 2)); }
  else if (a === 'done') finishDrawing();
  else if (a === 'next') { D.step++; if (D.step >= D.l.steps.length) finishDrawing(); else paperStep(); }
  else if (a === 'prev') { if (D.step > 0) { D.step--; paperStep(); } }
});

/* --- Colouring in (after tracing) and free drawing: colours, sizes, eraser --- */
function paletteHTML() {
  return `<div class="pal">${PALETTE.map(c => `<button type="button" class="sw${!D.eraser && D.color === c ? ' on' : ''}" data-c="${c}" style="background:${c}"></button>`).join('')}</div>
    <div class="sizes">${[1.4, 3, 6, 12].map(s => `<button type="button" class="sz${D.size === s ? ' on' : ''}" data-s="${s}"><i style="width:${4 + s * 1.6}px;height:${4 + s * 1.6}px"></i></button>`).join('')}
    <button type="button" class="sz er${D.eraser ? ' on' : ''}" data-er="1">🧽</button></div>`;
}
$('#tools').addEventListener('click', e => {
  if (!D) return;
  const c = e.target.closest('[data-c]'), s = e.target.closest('[data-s]'), er = e.target.closest('[data-er]');
  if (c) { D.color = c.dataset.c; D.eraser = false; } else if (s) D.size = +s.dataset.s; else if (er) D.eraser = !D.eraser; else return;
  SFX.tap(); tools(paletteHTML());
});
function colourPhase() {
  D.phase = 'colour'; D.color = '#ff8a1a'; D.size = 6; D.eraser = false;
  $('#dBar').style.width = '100%'; $('#dCount').textContent = '🎨';
  sayD(t('colour'), 'jump'); setGuide('', null);
  tools(paletteHTML());
  foot([{ a: 'undo', html: `↩️ ${esc(t('undo'))}` }, { a: 'done', html: `✓ ${esc(t('done'))}`, cls: 'green' }]);
}
function freeSetup() {
  D.phase = 'free'; progressD(); sayD(t('freeSub')); setGuide('', null);
  tools(paletteHTML());
  foot([{ a: 'undo', html: `↩️ ${esc(t('undo'))}` }, { a: 'done', html: `💾 ${esc(t('save'))}`, cls: 'green' }]);
}

/* --- On paper: the drawing so far in dark lines, the new step in colour --- */
function paperStep() {
  D.phase = 'paper'; progressD();
  const st = D.l.steps[D.step];
  sayD(`${t('stepOf', { i: D.step + 1, n: D.l.steps.length })}: ${tr(st)}`);
  const before = D.l.steps.slice(0, D.step).map(s => s.d).join(' ');
  $('#guide').innerHTML = `${before ? `<path class="old" d="${before}"/>` : ''}<path class="new" d="${st.d}"/>`;
  tools(D.step === 0 ? `<p class="paper-tip">📄 ${esc(t('paperTip'))}</p>` : '');
  foot([{ a: 'prev', html: `‹ ${esc(t('prev'))}` }, { a: 'next', html: `${esc(D.step + 1 >= D.l.steps.length ? t('done') : t('next2'))} ›`, cls: 'green' }]);
}

/* --- Done: save the picture, give stars --- */
async function snapshot() {
  const N = 640, c = document.createElement('canvas'); c.width = c.height = N;
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, N, N);
  const paint = document.createElement('canvas'); paint.width = paint.height = N;
  const pc = paint.getContext('2d'); D.paint.forEach(s => drawStroke(pc, s, N / 100));
  x.drawImage(paint, 0, 0);
  const ink = document.createElement('canvas'); ink.width = ink.height = N;
  const ic = ink.getContext('2d'); D.strokes.forEach(s => drawStroke(ic, s, N / 100));
  x.drawImage(ink, 0, 0);
  return new Promise(res => c.toBlob(b => res({ blob: b, url: c.toDataURL('image/jpeg', 0.8) }), 'image/png'));
}
async function finishDrawing() {
  const me = D; if (!me) return;
  const p = H().profile(), secs = Math.round((Date.now() - me.start) / 1000);
  let img = null;
  if (me.mode !== 'paper' && (me.strokes.length || me.paint.length)) {
    img = await snapshot();
    try { await DB.add({ id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, kid: p.id, lesson: me.l ? me.l.id : null, made: Date.now(), png: img.blob }); } catch (e) { /* storage full or blocked: the drawing still shows */ }
  }
  if (!me.l) { // free drawing: saved, back to the page
    sayD(t('saved'), 'jump'); SFX.ok(); me.dirty = false;
    return;
  }
  const avg = me.mode === 'paper' ? 1 : me.scores.reduce((a, b) => a + b, 0) / Math.max(1, me.scores.length);
  const stars = avg >= 0.8 ? 3 : avg >= 0.6 ? 2 : 1;
  const P = data(), old = P.stars[me.l.id] || 0;
  if (stars > old) P.stars[me.l.id] = stars;
  const good = me.scores.filter(s => s >= 0.8).length;
  const got = H().reward({ mixed: false, firstTry: me.mode === 'paper' ? me.l.steps.length : good, wrongs: me.mode === 'paper' ? 0 : me.l.steps.length - good, secs });
  H().save();
  D = null;
  $('#resCat').innerHTML = `<div class="bubble">${esc(say(stars === 3 ? 'done3' : stars === 2 ? 'done2' : 'done1'))}</div>${cat('jump')}`;
  $('#resImg').hidden = !img; if (img) $('#resImg').src = img.url;
  $('#resStars').innerHTML = `<div class="le">${me.l.e} ${esc(tr(me.l.t))}</div>${starRow(stars)}`;
  $('#resStats').innerHTML = `<div><b>+${got.xp}</b><small>${esc(t('xp'))}</small></div>${me.mode === 'paper' ? '' : `<div><b>${Math.round(avg * 100)}%</b><small>${esc(t('neat'))}</small></div>`}<div><b>${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}</b><small>${esc(t('time'))}</small></div>`;
  $('#resNew').innerHTML = (img ? `<p class="saved">🖼️ ${esc(t('saved'))}</p>` : '') + got.fresh.map(x => `<div class="new-tr"><span class="e">${x.e}</span><div><small>${esc(t('newTrophy'))}</small><b>${esc(x.n)}</b><small>${esc(x.d)}</small></div></div>`).join('');
  const nx = LESSONS[LESSONS.indexOf(me.l) + 1];
  $('#nextBtn').hidden = !nx; $('#nextBtn').onclick = () => { SFX.tap(); openIntro(nx); };
  $('#againBtn').onclick = () => { SFX.tap(); openIntro(me.l); };
  $('#mapBtn').onclick = () => { SFX.tap(); show('map'); };
  show('done'); SFX.fanfare();
}

/* ---------- Free drawing: Paint ----------
   A copy of Paint 98 (paint.html, the classic Windows Paint) in a frame. Its Save puts the picture in
   My drawings (through window.TekenPaint below), its Close comes back here. */
function openPaint() {
  $('#paintFrame').innerHTML = '<iframe src="paint.html?uno=1" title="Paint"></iframe>';
  $('#paintMsg').textContent = '';
  show('paint');
}
const paintWin = () => { const f = $('#paintFrame iframe'); return f && f.contentWindow && f.contentWindow.UNO_PAINT; };
function paintExit() { const w = paintWin(); if (w) w.exit(); else closePaint(); }
function closePaint() { $('#paintFrame').innerHTML = ''; show('map'); }
$('#paintBack').addEventListener('click', () => { SFX.tap(); paintExit(); });
$('#paintSave').addEventListener('click', async () => { SFX.tap(); const w = paintWin(); if (w && await w.save()) { $('#paintMsg').textContent = '✓'; setTimeout(() => { $('#paintMsg').textContent = ''; }, 2500); } });
window.TekenPaint = {
  async save(blob) {
    const p = H().profile(); if (!p || !blob) return false;
    try { await DB.add({ id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, kid: p.id, lesson: null, made: Date.now(), png: blob }); } catch (e) { return false; }
    SFX.ok();
    return true;
  },
  close: () => closePaint(),
};

/* ---------- The gallery ---------- */
const urls = [];
async function openGallery() {
  show('gal');
  urls.splice(0).forEach(u => URL.revokeObjectURL(u));
  let list = [];
  try { list = await DB.list(H().profile().id); } catch (e) { /* no IndexedDB */ }
  $('#galGrid').innerHTML = list.length ? list.map(a => { const u = URL.createObjectURL(a.png); urls.push(u); const l = a.lesson && byId(a.lesson);
    return `<figure data-id="${a.id}"><img src="${u}" alt=""><figcaption>${l ? `${l.e} ${esc(tr(l.t))}` : '🖍️'} · ${new Date(a.made).toLocaleDateString(lang() === 'nl' ? 'nl-NL' : 'en-GB')}</figcaption>
      <div class="fa">${navigator.canShare ? `<button type="button" data-share="${a.id}">📤 ${esc(t('share'))}</button>` : ''}<button type="button" data-del="${a.id}">🗑️</button></div></figure>`; }).join('')
    : `<p class="empty">${esc(t('galleryEmpty'))}</p>`;
  $('#galGrid').dataset.list = '';
  $('#galGrid').onclick = async e => {
    const del = e.target.closest('[data-del]'), sh = e.target.closest('[data-share]');
    if (del && await ask(t('delQ'), t('del'), t('keepGoing'))) { await DB.del(del.dataset.del); openGallery(); }
    if (sh) { const a = list.find(x => x.id === sh.dataset.share); const file = new File([a.png], 'tekening.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) navigator.share({ files: [file] }).catch(() => {}); }
  };
}

/* ---------- For the parent view and the trophies ---------- */
function report(p) {
  const P = H().teken(p), n = Object.keys(P.stars).length; if (!n) return '';
  const nl = lang() === 'nl';
  return `<p class="label">🎨 ${nl ? 'Tekenen' : 'Drawing'}</p><div class="pp-list">${UNITS.map(u => {
    const got = u.lessons.filter(l => P.stars[l.id]).length; if (!got) return '';
    return `<div>${u.e} ${esc(tr(u.t))}<span>${got}/${u.lessons.length} · ⭐ ${u.lessons.reduce((a, l) => a + (P.stars[l.id] || 0), 0)}</span></div>`;
  }).join('')}</div>`;
}
function stats(p) { const P = H().teken(p); const ids = Object.keys(P.stars).filter(id => P.stars[id] > 0); return { lessons: ids.length, animals: UNITS[1].lessons.filter(l => P.stars[l.id]).length, all: LESSONS.length }; }
function card() {
  const p = H().profile(); if (!p) return null;
  const P = H().teken(p);
  return { done: LESSONS.filter(l => P.stars[l.id]).length, total: LESSONS.length, stars: Object.values(P.stars).reduce((a, b) => a + b, 0), maxStars: LESSONS.length * 3 };
}

window.Teken = { open, close, report, stats, card, LESSONS };
window.TK_DEBUG = { D: () => D, start: (id, mode) => startDraw(byId(id), mode || 'trace'), samples, finish: () => finishDrawing() };
})();
