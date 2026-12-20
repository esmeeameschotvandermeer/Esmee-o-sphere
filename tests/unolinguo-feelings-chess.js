// Unolinguo: the menu after picking a child, the emotional check-in and chess.
// Run from the repository root: node tests/unolinguo-feelings-chess.js   (needs Playwright with Chromium)
// With SHOTS=dir it also saves screenshots there.
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' };
const server = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split(/[?#]/)[0])); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f)); });
let fail = 0; const check = (l, c, extra) => { console.log((c ? 'PASS ' : 'FAIL ') + l + (extra !== undefined ? ` (${extra})` : '')); if (!c) fail++; };
const SHOTS = process.env.SHOTS;
(async () => {
  await new Promise(r => server.listen(0, r));
  const br = await chromium.launch(), ctx = await br.newContext({ viewport: { width: 400, height: 860 } });
  const page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const shot = async n => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await page.screenshot({ path: path.join(SHOTS, n + '.png') }); } };
  await page.goto(`http://localhost:${server.address().port}/taaltuin/`);
  await page.evaluate(() => localStorage.setItem('taaltuin-v1', JSON.stringify({ profiles: [{ id: 'k1', name: 'Esmee', avatar: '🦊', native: 'nl', target: 'en', goal: 30, cat: { color: 'ginger', name: 'Mimi' }, xp: 0, days: {}, courses: {} }], active: null, settings: { sound: false, parents: [{ name: 'Papa', phone: '06 12345678' }] } })));
  await page.reload();

  // ---- Chess rules: perft counts from known positions ----
  const perft = await page.evaluate(() => {
    const { parseFEN, legal, make } = window.SC_DEBUG;
    const pf = (S, d) => { if (!d) return 1; let n = 0; for (const m of legal(S)) n += pf(make(S, m), d - 1); return n; };
    return { start3: pf(parseFEN('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'), 3),
      kiwi2: pf(parseFEN('r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1'), 2),
      pos3: pf(parseFEN('8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1'), 3),
      pos4: pf(parseFEN('r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1'), 2) };
  });
  check('perft start position, 3 plies', perft.start3 === 8902, perft.start3);
  check('perft castling/en passant position, 2 plies', perft.kiwi2 === 2039, perft.kiwi2);
  check('perft endgame with en passant, 3 plies', perft.pos3 === 2812, perft.pos3);
  check('perft promotions, 2 plies', perft.pos4 === 264, perft.pos4);

  const lessons = await page.evaluate(() => window.SC_DEBUG.LESSONS.map(l => ({ id: l.id, kind: l.kind, goal: l.goal,
    plan: l.kind === 'stars' ? (window.SC_DEBUG.starPlan(l) || []).length : null, sols: l.kind === 'fen' ? window.SC_DEBUG.solutions(l).map(m => window.SC_DEBUG.nameOf(m.from) + window.SC_DEBUG.nameOf(m.to)) : null,
    all: l.kind === 'fen' ? window.SC_DEBUG.legal(window.SC_DEBUG.parseFEN(l.fen)).length : null })));
  lessons.forEach(l => {
    if (l.kind === 'stars') check(`star lesson ${l.id} can be done`, l.plan > 0, `${l.plan} moves`);
    else check(`puzzle ${l.id} (${l.goal}) has a solution and wrong moves`, l.sols.length > 0 && (l.goal === 'escape' || l.sols.length < l.all), l.sols.join(' '));
  });
  const ai = await page.evaluate(() => { const { parseFEN, bestMove, make, legal } = window.SC_DEBUG; const out = [];
    let S = parseFEN('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
    for (let lv = 1; lv <= 5; lv++) { const t0 = Date.now(); const L = [null, [0, 0], [1, 140], [2, 50, true], [3, 15, true], [4, 0, true]][lv]; const m = bestMove(S, L[0], L[1], !!L[2], lv >= 5 ? 2200 : 1200); out.push({ lv, ok: !!m, ms: Date.now() - t0 }); S = make(S, m || legal(S)[0]); }
    // the strongest cat finds a mate in one and takes a free queen
    const mate = bestMove(parseFEN('6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1'), 4, 0, true, 2000);
    const grab = bestMove(parseFEN('4k3/8/8/3q4/8/8/3R4/4K3 w - - 0 1'), 3, 0, true, 2000);
    return { out, mate: window.SC_DEBUG.nameOf(mate.to), grab: window.SC_DEBUG.nameOf(grab.to) }; });
  ai.out.forEach(x => check(`cat level ${x.lv} moves in time`, x.ok && x.ms < 3000, `${x.ms} ms`));
  check('cat finds mate in one', ai.mate === 'a8', ai.mate);
  check('cat takes a free queen', ai.grab === 'd5', ai.grab);

  // ---- Child selection, then the menu ----
  await shot('1-kids');
  await page.click('.kid[data-id="k1"]');
  const menu = await page.evaluate(() => ({ first: document.querySelector('#app > section, #app > .card') && document.querySelector('.feel-card') === document.querySelector('#app section'),
    tiles: Array.from(document.querySelectorAll('.menu-tile')).map(b => b.id) }));
  check('menu: the check-in is the first card', menu.first);
  check('menu: languages, tables, guitar, piano, drawing, chess', JSON.stringify(menu.tiles) === JSON.stringify(['m-lang', 'tafels', 'gitaar', 'piano', 'teken', 'schaak']), menu.tiles.join(','));
  await shot('2-menu');
  await page.click('#m-lang');
  check('languages screen shows the paths', await page.$$eval('.path-card[data-p]', a => a.length) >= 16);
  await page.click('#home');
  check('back to the menu', !!(await page.$('.feel-card')));

  // ---- Check-in in two taps: a feeling from the menu, then the meter ----
  await page.click('[data-feel="boos"]');
  await page.waitForTimeout(200);
  await shot('3-meter');
  await page.evaluate(() => document.getElementById('gv').shadowRoot.querySelector('#meterBox .mb[data-n="7"]').click());
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('taaltuin-v1')).profiles[0].gevoel.checks);
  check('check-in saved after two taps', saved.length === 1 && saved[0].e === 'boos' && saved[0].n === 7);
  await page.waitForTimeout(4500);
  const sr = s => page.evaluate(q => document.getElementById('gv').shadowRoot.querySelector(q) && true, s);
  check('the companion talks', await sr('#chat .msg .bubble:not(.typing)'));
  // answer: what happened (skip), body (skip), then try balloon breathing
  const tapChip = async sel => { await page.waitForFunction(q => !!document.getElementById('gv').shadowRoot.querySelector(q), sel, { timeout: 15000 }); await page.evaluate(q => document.getElementById('gv').shadowRoot.querySelector(q).click(), sel); };
  await tapChip('#chat .pick [data-id="school"]'); await tapChip('#chat .pick [data-go]');
  await tapChip('#chat .pick [data-skip]');
  await shot('4-talk');
  await page.waitForFunction(() => !!document.getElementById('gv').shadowRoot.querySelector('#chat .acts [data-id="squeeze"]'), null, { timeout: 15000 });
  check('each thing to try says what you do', await sr('#chat .acts [data-id="squeeze"] .how') === true);
  await tapChip('#chat .acts [data-id="squeeze"]');
  await tapChip('#chat .pick-row [data-v="go"]');
  await page.waitForTimeout(1500); await shot('5-squeeze');
  await page.waitForFunction(() => !!document.getElementById('gv').shadowRoot.querySelector('#chat .pick .mb'), null, { timeout: 40000 });
  await page.evaluate(() => document.getElementById('gv').shadowRoot.querySelector('#chat .pick .mb[data-n="4"]').click());
  await tapChip('#chat .pick-row [data-v="no"]'); // no more things to try
  await tapChip('#chat .note [data-skip]');
  await page.waitForFunction(() => !!document.getElementById('gv').shadowRoot.querySelector('#chat .pick-row [data-v="sms0"]'), null, { timeout: 15000 });
  check('the kid is asked to send it to the parent number only', await page.evaluate(() => Array.from(document.getElementById('gv').shadowRoot.querySelectorAll('#chat .pick-row [data-v]')).map(b => b.dataset.v).join()) === 'wa0,sms0,no');
  const msg = await page.evaluate(() => ({ d: window.GV_DEBUG.intlDigits('06 12345678'), d2: window.GV_DEBUG.intlDigits('+44 7700 900123'), text: window.GV_DEBUG.feelingText(window.GV_DEBUG.data().checks[0]) }));
  check('phone numbers become international', msg.d === '31612345678' && msg.d2 === '447700900123', msg.d + ' ' + msg.d2);
  check('the message says the feeling and how big', /boos/.test(msg.text) && /7 van 10/.test(msg.text) && /4 van 10/.test(msg.text), JSON.stringify(msg.text));
  const colours = await page.evaluate(() => [window.GV_DEBUG.meterColour(1, false), window.GV_DEBUG.meterColour(10, true)]);
  check('meter flipped for happy feelings (1 hard = green, 10 happy = green)', colours[0] === colours[1], colours.join(' '));
  await shot('6-share');
  await tapChip('#chat .pick-row [data-v="no"]');
  await page.waitForTimeout(1500);
  const after = await page.evaluate(() => JSON.parse(localStorage.getItem('taaltuin-v1')).profiles[0].gevoel.checks[0]);
  check('what happened, what helped and how big it is now are kept', after.why.includes('school') && after.help.includes('squeeze') && after.after === 4, JSON.stringify(after));
  await shot('6-talk-after');
  await page.evaluate(() => document.getElementById('gv').shadowRoot.querySelector('#talkDone').click());
  check('done goes back to the menu', await page.evaluate(() => document.getElementById('gv').hidden && !!document.querySelector('.feel-card')));
  // second check-in of the same feeling: the companion remembers what helped
  check('menu line says how big, not how many', /7 van 10/.test(await page.textContent('.fc-title small')), await page.textContent('.fc-title small'));
  check('companion remembers what helped', await page.evaluate(() => { window.Gevoel.open(); return window.GV_DEBUG.helpedFor('boos'); }) === 'squeeze');
  await page.waitForTimeout(200); await shot('7-gevoel-home');
  await page.evaluate(() => document.getElementById('gv').shadowRoot.querySelector('#goCards').click());
  await shot('8-cards');
  await page.evaluate(() => document.getElementById('gv').shadowRoot.querySelector('.fcard[data-i="13"]').click());
  await page.evaluate(() => document.getElementById('gv').shadowRoot.querySelector('#cFlip').click());
  await page.waitForTimeout(700); await shot('9-card-back');
  await page.evaluate(() => document.getElementById('gv').shadowRoot.querySelector('#cardBack').click());
  await page.evaluate(() => document.getElementById('gv').shadowRoot.querySelector('[data-home]').click());
  await page.evaluate(() => document.getElementById('gv').shadowRoot.querySelector('#goStats').click());
  check('stats show the check-in', await page.evaluate(() => document.getElementById('gv').shadowRoot.querySelectorAll('.hrow').length) === 1);
  await shot('10-stats');
  await page.evaluate(() => document.getElementById('gv').shadowRoot.querySelector('[data-home]').click());
  await page.evaluate(() => document.getElementById('gv').shadowRoot.querySelector('#goBuddy').click());
  await page.evaluate(() => document.getElementById('gv').shadowRoot.querySelector('[data-b="draak"]').click());
  await page.fill('#gv >> #bName', 'Vonk'); await page.press('#gv >> #bName', 'Tab');
  const bud = await page.evaluate(() => JSON.parse(localStorage.getItem('taaltuin-v1')).profiles[0].gevoel.buddy);
  check('companion picked and named', bud && bud.id === 'draak' && bud.name === 'Vonk', JSON.stringify(bud));
  await shot('11-buddy');
  await page.evaluate(() => window.Gevoel.close());

  // ---- Chess from the menu ----
  await page.click('#schaak');
  await shot('12-chess-map');
  await page.evaluate(() => window.SC_DEBUG.startLesson('n1'));
  await shot('13-knight');
  // play the knight lesson with the plan: b1-c3-e4-d6
  for (const [f, to] of [['b1', 'c3'], ['c3', 'e4'], ['e4', 'd6']]) {
    await page.evaluate(([a, b]) => { const r = document.getElementById('sc').shadowRoot, q = window.SC_DEBUG.sqOf; r.querySelector(`[data-s="${q(a)}"]`).click(); r.querySelector(`[data-s="${q(b)}"]`).click(); }, [f, to]);
  }
  await page.waitForTimeout(300);
  check('knight lesson done with 3 stars', await page.evaluate(() => JSON.parse(localStorage.getItem('taaltuin-v1')).profiles[0].schaak.stars.n1) === 3);
  await shot('14-done');
  await page.evaluate(() => window.SC_DEBUG.startLesson('m1'));
  await page.evaluate(() => { const r = document.getElementById('sc').shadowRoot, q = window.SC_DEBUG.sqOf; r.querySelector(`[data-s="${q('a1')}"]`).click(); r.querySelector(`[data-s="${q('a8')}"]`).click(); });
  await page.waitForTimeout(1500);
  check('mate puzzle solved', await page.evaluate(() => JSON.parse(localStorage.getItem('taaltuin-v1')).profiles[0].schaak.stars.m1) === 3);
  await page.evaluate(() => window.SC_DEBUG.startGame(3));
  await page.evaluate(() => { const r = document.getElementById('sc').shadowRoot, q = window.SC_DEBUG.sqOf; r.querySelector(`[data-s="${q('e2')}"]`).click(); r.querySelector(`[data-s="${q('e4')}"]`).click(); });
  await page.waitForFunction(() => { const P = window.SC_DEBUG.P(); return P && P.S.w && P.hist.length === 2; }, null, { timeout: 8000 });
  check('the cat answers a move', true);
  await shot('15-game');
  // ---- Secret codes ----
  await page.evaluate(() => { const d = JSON.parse(localStorage.getItem('taaltuin-v1')); d.profiles[0].pin = '0123'; d.settings.parentPin = '4321'; localStorage.setItem('taaltuin-v1', JSON.stringify(d)); });
  await page.reload();
  check('reopening the app asks who is practising when the child has a code', !!(await page.$('.kid[data-id="k1"]')));
  await page.click('.kid[data-id="k1"]');
  const tapCode = async (code) => { for (const k of code) await page.click(`.ck[data-k="${k}"]`); await page.waitForTimeout(300); };
  await tapCode('0000');
  check('wrong code: stays locked', !(await page.$('.feel-card')) && /goede code/.test(await page.textContent('#ce')));
  await shot('16-code');
  await tapCode('0123');
  check('right code opens the profile', !!(await page.$('.feel-card')));
  await page.click('#switch');
  await page.click('#parent');
  await tapCode('1111');
  check('wrong parent code: no parent view', !(await page.$('[data-open]')));
  await tapCode('4321');
  check('parent code opens the parent view, with the child\'s code shown', !!(await page.$('[data-open="k1"]')) && (await page.textContent('.kid-report')).includes('🐶 🐱 🦊 🐸'));
  await shot('17-parent');
  await page.click('[data-open="k1"]');
  check('a parent opens a child without the child\'s code', !!(await page.$('.feel-card')));
  await page.click('#switch'); await page.click('#parent'); await page.click('#forgot');
  check('forgot the parent code: a hard sum', /×/.test(await page.textContent('.sheet-page')));
  check('no page errors', !errs.length, errs.join(' | '));
  await br.close(); server.close();
  console.log(fail ? `${fail} failed` : 'all passed'); process.exit(fail ? 1 : 0);
})();
