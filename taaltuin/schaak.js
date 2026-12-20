/* Schaken: learning chess inside Unolinguo.
   Three units of lessons, then playing:
   1. The pieces: one piece on the board collects stars (and takes black pieces that stand still),
      so the kid learns how each piece moves. Fewer moves gives more stars.
   2. Taking and check: take the free piece, give check, get out of check.
   3. Checkmate in one.
   4. Play against the cat at five levels (from "takes a random move" to a real search), or with two
      on one phone. All the rules are here: castling, en passant, promotion, check, checkmate,
      stalemate, and draws by too little material, 50 moves or the same position three times.
   Everything runs on the phone (no internet). Stars per lesson and results per cat level are kept
   in the kid's profile (profile.schaak). Runs in a shadow root like the piano; gives window.Schaak. */
(() => {
'use strict';

const H = () => window.TT_HOST;
const B = (nl, en) => ({ nl, en });

/* ---------- Strings ---------- */
const STR = {
  nl: {
    title: 'Schaken', back: 'Terug', start: 'Beginnen', now: 'Nu', locked: 'Doe eerst de les hiervoor', lockedLevel: 'Win eerst van de kat hiervoor',
    stopQ: 'Stoppen met dit potje?', stopYes: 'Ja, stoppen', keepGoing: 'Nee, doorspelen',
    wellDone: 'Goed gedaan!', again: 'Nog een keer', next: 'Volgende les', toMap: 'Alle lessen', newTrophy: 'Nieuwe trofee!', xp: 'XP', moves: 'zetten', time: 'tijd', best: 'beste',
    hint: '💡 Hint', undo: '↩ Terug', stop: 'Stop', yourTurn: 'Jij bent aan zet!', thinking: 'Even denken…', check: 'Schaak!', whiteTurn: 'Wit is aan zet', blackTurn: 'Zwart is aan zet',
    pickPiece: 'Waar wil je je pion in veranderen?', collect: 'Pak alle sterren!', collectX: 'Pak alle sterren en sla de zwarte stukken!',
    left: '{n} over', tryAgain: 'Dat is het nog niet. Probeer het nog eens!', notMate: 'Schaak, maar geen mat: de koning kan nog weg. Probeer het nog eens!', noCheck: 'Dat is geen schaak. Probeer het nog eens!',
    notThat: 'Dat stuk is niet vrij: het wordt beschermd. Zoek een ander!', wrongCap: 'Zoek het stuk dat je kunt slaan!', cantHelp: 'Dat stuk kan je koning nu niet helpen.',
    inCheckTip: 'Je staat schaak! Zet je koning veilig.', solved: 'Ja! Goed gezien!', mate: 'Schaakmat!',
    youWin: 'Jij wint! Schaakmat!', catWins: '{c} wint deze keer.', draw: 'Gelijkspel!', stalemate: 'Pat: geen zetten meer, maar geen schaak. Gelijkspel!', insufficient: 'Te weinig stukken om mat te zetten. Gelijkspel!',
    fifty: '50 zetten zonder slaan of pion. Gelijkspel!', repeat: 'Drie keer dezelfde stand. Gelijkspel!', whiteWins: 'Wit wint!', blackWins: 'Zwart wint!',
    level: 'Niveau {n}', vsCat: 'Speel tegen {c}', two: 'Samen spelen', twoSub: 'Met z\'n tweeën op één telefoon', won: 'gewonnen', played: 'gespeeld',
    playAgain: 'Nog een potje', winsN: '{w} gewonnen', catGo: ['Jij kunt dit!', 'Kijk goed naar het bord.', 'Neem je tijd.'],
    mapCat: ['Zullen we schaken, {n}?', 'Ik heb het bord al klaargezet!', 'Schaken is als een puzzel, {n}!'],
    good: ['Goed zo!', 'Ja!', 'Mooie zet!', 'Super!'], lose: ['Goed gespeeld! Volgende keer win jij misschien.', 'Wat een spannend potje!'],
    ltip: ['Probeer je stukken naar het midden te brengen.', 'Let op: kan de kat jouw stuk slaan?', 'Bescherm je koning!', 'Zet je stukken aan het werk.'],
  },
  en: {
    title: 'Chess', back: 'Back', start: 'Start', now: 'Now', locked: 'Do the lesson before this one first', lockedLevel: 'Beat the cat before this one first',
    stopQ: 'Stop this game?', stopYes: 'Yes, stop', keepGoing: 'No, keep playing',
    wellDone: 'Well done!', again: 'Again', next: 'Next lesson', toMap: 'All lessons', newTrophy: 'New trophy!', xp: 'XP', moves: 'moves', time: 'time', best: 'best',
    hint: '💡 Hint', undo: '↩ Undo', stop: 'Stop', yourTurn: 'Your move!', thinking: 'Let me think…', check: 'Check!', whiteTurn: 'White to move', blackTurn: 'Black to move',
    pickPiece: 'What should your pawn become?', collect: 'Collect all the stars!', collectX: 'Collect all the stars and take the black pieces!',
    left: '{n} to go', tryAgain: "That's not it yet. Try again!", notMate: 'Check, but not mate: the king can still get away. Try again!', noCheck: "That's not check. Try again!",
    notThat: "That piece isn't free: it is protected. Find another one!", wrongCap: 'Find the piece you can take!', cantHelp: "That piece can't help your king right now.",
    inCheckTip: "You're in check! Get your king to safety.", solved: 'Yes! Well spotted!', mate: 'Checkmate!',
    youWin: 'You win! Checkmate!', catWins: '{c} wins this time.', draw: 'A draw!', stalemate: 'Stalemate: no moves left, but no check. A draw!', insufficient: 'Not enough pieces to checkmate. A draw!',
    fifty: '50 moves without a capture or a pawn move. A draw!', repeat: 'The same position three times. A draw!', whiteWins: 'White wins!', blackWins: 'Black wins!',
    level: 'Level {n}', vsCat: 'Play against {c}', two: 'Play together', twoSub: 'Two players on one phone', won: 'won', played: 'played',
    playAgain: 'Another game', winsN: '{w} won', catGo: ['You can do this!', 'Look carefully at the board.', 'Take your time.'],
    mapCat: ['Shall we play chess, {n}?', 'I already set up the board!', 'Chess is like a puzzle, {n}!'],
    good: ['Good!', 'Yes!', 'Nice move!', 'Super!'], lose: ['Well played! Maybe you win next time.', 'What an exciting game!'],
    ltip: ['Try to bring your pieces to the middle.', 'Careful: can the cat take your piece?', 'Protect your king!', 'Put your pieces to work.'],
  },
};
const lang = () => (H().lang() === 'en' ? 'en' : 'nl');
const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (_, x) => v[x] ?? '');
const t = (k, v = {}) => fill(STR[lang()][k] ?? STR.en[k] ?? k, v);
const tr = o => (o ? o[lang()] || o.en : '');
const say = (k, v = {}) => { const list = STR[lang()][k]; return fill(list[Math.floor(Math.random() * list.length)], v); };

/* ---------- The rules ----------
   Squares 0..63: 0 is a8 (top left, seen from white), 63 is h1. Pieces: PNBRQK white, pnbrqk black. */
const sqOf = a => (8 - Number(a[1])) * 8 + (a.charCodeAt(0) - 97);
const nameOf = s => String.fromCharCode(97 + (s & 7)) + (8 - (s >> 3));
const isW = p => !!p && p === p.toUpperCase();
const KN = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
const KG = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
const DIAG = [[-1, -1], [-1, 1], [1, -1], [1, 1]], ORTH = [[-1, 0], [1, 0], [0, -1], [0, 1]];
const on = (r, f) => r >= 0 && r < 8 && f >= 0 && f < 8;

function parseFEN(fen) {
  const [pos, turn, cas, ep, h, n] = fen.trim().split(/\s+/);
  const b = Array(64).fill(null); let i = 0;
  for (const ch of pos) { if (ch === '/') continue; if (/\d/.test(ch)) i += Number(ch); else b[i++] = ch; }
  return { b, w: turn !== 'b', c: cas && cas !== '-' ? cas : '', ep: ep && ep !== '-' ? sqOf(ep) : -1, h: Number(h) || 0, n: Number(n) || 1 };
}
const posKey = S => S.b.map(x => x || '.').join('') + (S.w ? 'w' : 'b') + S.c + S.ep;

function attacked(S, sq, byW) {
  const b = S.b, r = sq >> 3, f = sq & 7;
  const pr = byW ? r + 1 : r - 1, pawn = byW ? 'P' : 'p';
  for (const df of [-1, 1]) if (on(pr, f + df) && b[pr * 8 + f + df] === pawn) return true;
  const N = byW ? 'N' : 'n', K = byW ? 'K' : 'k';
  for (const [dr, df] of KN) if (on(r + dr, f + df) && b[(r + dr) * 8 + f + df] === N) return true;
  for (const [dr, df] of KG) if (on(r + dr, f + df) && b[(r + dr) * 8 + f + df] === K) return true;
  const slide = (dirs, set) => {
    for (const [dr, df] of dirs) {
      let rr = r + dr, ff = f + df;
      while (on(rr, ff)) { const p = b[rr * 8 + ff]; if (p) { if (isW(p) === byW && set.includes(p.toUpperCase())) return true; break; } rr += dr; ff += df; }
    }
    return false;
  };
  return slide(DIAG, 'BQ') || slide(ORTH, 'RQ');
}
const kingSq = (S, white) => S.b.indexOf(white ? 'K' : 'k');
const inCheck = (S, white) => { const k = kingSq(S, white); return k >= 0 && attacked(S, k, !white); };

function pseudo(S) {
  const b = S.b, me = S.w, out = [];
  const add = (from, to, extra) => out.push(Object.assign({ from, to, piece: b[from], cap: b[to] }, extra));
  for (let s = 0; s < 64; s++) {
    const p = b[s]; if (!p || isW(p) !== me) continue;
    const r = s >> 3, f = s & 7, u = p.toUpperCase();
    if (u === 'P') {
      const dir = me ? -1 : 1, last = me ? 0 : 7, startR = me ? 6 : 1;
      const push = (to, extra = {}) => { if ((to >> 3) === last) for (const pr of 'QRBN') add(s, to, Object.assign({ promo: me ? pr : pr.toLowerCase() }, extra)); else add(s, to, extra); };
      const one = (r + dir) * 8 + f;
      if (on(r + dir, f) && !b[one]) { push(one); const two = (r + 2 * dir) * 8 + f; if (r === startR && !b[two]) add(s, two, { dbl: true }); }
      for (const df of [-1, 1]) {
        if (!on(r + dir, f + df)) continue;
        const to = (r + dir) * 8 + f + df;
        if (b[to] && isW(b[to]) !== me) push(to);
        else if (to === S.ep) add(s, to, { ep: true, cap: me ? 'p' : 'P' });
      }
    } else if (u === 'N' || u === 'K') {
      for (const [dr, df] of (u === 'N' ? KN : KG)) {
        if (!on(r + dr, f + df)) continue; const to = (r + dr) * 8 + f + df;
        if (!b[to] || isW(b[to]) !== me) add(s, to);
      }
      if (u === 'K') { // castling: the king and rook unmoved, the squares between empty, the king not passing through check
        const home = me ? 60 : 4, R = me ? 'R' : 'r';
        if (s === home && !attacked(S, s, !me)) {
          if (S.c.includes(me ? 'K' : 'k') && !b[s + 1] && !b[s + 2] && b[s + 3] === R && !attacked(S, s + 1, !me) && !attacked(S, s + 2, !me)) add(s, s + 2, { castle: 'k' });
          if (S.c.includes(me ? 'Q' : 'q') && !b[s - 1] && !b[s - 2] && !b[s - 3] && b[s - 4] === R && !attacked(S, s - 1, !me) && !attacked(S, s - 2, !me)) add(s, s - 2, { castle: 'q' });
        }
      }
    } else {
      const dirs = u === 'B' ? DIAG : u === 'R' ? ORTH : DIAG.concat(ORTH);
      for (const [dr, df] of dirs) {
        let rr = r + dr, ff = f + df;
        while (on(rr, ff)) { const to = rr * 8 + ff; if (b[to]) { if (isW(b[to]) !== me) add(s, to); break; } add(s, to); rr += dr; ff += df; }
      }
    }
  }
  return out;
}
function make(S, m) {
  const b = S.b.slice(), me = S.w;
  b[m.to] = m.promo || b[m.from]; b[m.from] = null;
  if (m.ep) b[m.to + (me ? 8 : -8)] = null;
  if (m.castle === 'k') { b[m.to - 1] = b[m.to + 1]; b[m.to + 1] = null; }
  if (m.castle === 'q') { b[m.to + 1] = b[m.to - 2]; b[m.to - 2] = null; }
  let c = S.c;
  const drop = x => { c = c.replace(x, ''); };
  if (m.piece === 'K') { drop('K'); drop('Q'); } if (m.piece === 'k') { drop('k'); drop('q'); }
  [m.from, m.to].forEach(q => { if (q === 63) drop('K'); if (q === 56) drop('Q'); if (q === 7) drop('k'); if (q === 0) drop('q'); });
  const pawn = m.piece.toUpperCase() === 'P';
  return { b, w: !me, c, ep: m.dbl ? (m.from + m.to) / 2 : -1, h: pawn || m.cap ? 0 : S.h + 1, n: S.n + (me ? 0 : 1) };
}
const legal = S => pseudo(S).filter(m => !inCheck(make(S, m), S.w));
function insufficient(S) {
  const rest = S.b.filter(p => p && p.toUpperCase() !== 'K');
  if (!rest.length) return true;
  if (rest.length === 1 && 'NB'.includes(rest[0].toUpperCase())) return true;
  return false;
}
/* The state of a game: null while it goes on, else { kind, winner } (winner true = white, false = black, null = draw). */
function result(S, keys) {
  const moves = legal(S);
  if (!moves.length) return inCheck(S, S.w) ? { kind: 'mate', winner: !S.w } : { kind: 'stalemate', winner: null };
  if (insufficient(S)) return { kind: 'insufficient', winner: null };
  if (S.h >= 100) return { kind: 'fifty', winner: null };
  if (keys) { const k = posKey(S); if (keys.filter(x => x === k).length >= 3) return { kind: 'repeat', winner: null }; }
  return null;
}

/* ---------- The cat's play ---------- */
const VAL = { P: 100, N: 310, B: 325, R: 500, Q: 900, K: 0 };
function evalW(S) { // from white's side
  let sc = 0, mat = 0;
  for (let s = 0; s < 64; s++) { const p = S.b[s]; if (p && p.toUpperCase() !== 'K' && p.toUpperCase() !== 'P') mat += VAL[p.toUpperCase()]; }
  const end = mat < 2600;
  for (let s = 0; s < 64; s++) {
    const p = S.b[s]; if (!p) continue;
    const w = isW(p), u = p.toUpperCase(), r = s >> 3, f = s & 7, rr = w ? r : 7 - r; // rr: 7 = own back rank
    const centre = 3.5 - Math.max(Math.abs(3.5 - r), Math.abs(3.5 - f));
    let v = VAL[u];
    if (u === 'P') v += (6 - rr) * (end ? 14 : 6) + (f >= 2 && f <= 5 && rr <= 4 ? 8 : 0);
    else if (u === 'N' || u === 'B') v += centre * 10 - (rr === 7 ? 12 : 0);
    else if (u === 'Q') v += centre * 3;
    else if (u === 'R') v += rr === 1 ? 15 : 0;
    else if (u === 'K') v += end ? centre * 12 : (rr === 7 ? 20 : -15) - (f >= 3 && f <= 4 ? 10 : 0);
    sc += w ? v : -v;
  }
  return sc;
}
const ordered = ms => ms.sort((a, b) => ((b.cap ? VAL[b.cap.toUpperCase()] * 10 - VAL[b.piece.toUpperCase()] : 0) + (b.promo ? 800 : 0)) - ((a.cap ? VAL[a.cap.toUpperCase()] * 10 - VAL[a.piece.toUpperCase()] : 0) + (a.promo ? 800 : 0)));
const MATE = 100000;
let nodes = 0, deadline = 0;
class Timeout extends Error {}
function quiesce(S, alpha, beta, qd) {
  const stand = (S.w ? 1 : -1) * evalW(S);
  if (stand >= beta) return beta; if (stand > alpha) alpha = stand;
  if (qd <= 0) return alpha;
  for (const m of ordered(pseudo(S).filter(m => m.cap || m.promo))) {
    const N = make(S, m); if (inCheck(N, S.w)) continue;
    const v = -quiesce(N, -beta, -alpha, qd - 1);
    if (v >= beta) return beta; if (v > alpha) alpha = v;
  }
  return alpha;
}
function search(S, depth, alpha, beta, ply, useQ) {
  if ((++nodes & 1023) === 0 && Date.now() > deadline) throw new Timeout();
  if (depth <= 0) return useQ ? quiesce(S, alpha, beta, 4) : (S.w ? 1 : -1) * evalW(S);
  const ms = ordered(legal(S));
  if (!ms.length) return inCheck(S, S.w) ? -MATE + ply : 0;
  if (S.h >= 100 || insufficient(S)) return 0;
  for (const m of ms) {
    const v = -search(make(S, m), depth - 1, -beta, -alpha, ply + 1, useQ);
    if (v >= beta) return beta; if (v > alpha) alpha = v;
  }
  return alpha;
}
const LEVELS = [
  null,
  { depth: 0, noise: 0, name: B('Kitten', 'Kitten') },
  { depth: 1, noise: 140, name: B('Speelse kat', 'Playful cat') },
  { depth: 2, noise: 50, q: true, name: B('Slimme kat', 'Clever cat') },
  { depth: 3, noise: 15, q: true, name: B('Sluwe kat', 'Sly cat') },
  { depth: 4, noise: 0, q: true, name: B('Kattenkoning', 'Cat king') },
];
/* The best move for the side to move. With noise the cat makes mistakes now and then. */
function bestMove(S, depth, noise = 0, useQ = false, ms = 1500, keys = null) {
  const moves = legal(S); if (!moves.length) return null;
  if (depth <= 0) { const caps = moves.filter(m => m.cap); return caps.length && Math.random() < 0.4 ? caps[Math.floor(Math.random() * caps.length)] : moves[Math.floor(Math.random() * moves.length)]; }
  nodes = 0; deadline = Date.now() + ms;
  let best = null, scores = null;
  for (let d = 1; d <= depth; d++) {
    try {
      const sc = moves.map(m => { const N = make(S, m); let v = -search(N, d - 1, -MATE - 1, MATE + 1, 1, useQ); if (keys && keys.includes(posKey(N)) && v > 0) v -= 30; return v; });
      scores = sc;
      // put the best first for the next, deeper search
      const idx = moves.map((m, i) => i).sort((a, b) => sc[b] - sc[a]);
      const mv = idx.map(i => moves[i]), sv = idx.map(i => sc[i]);
      moves.splice(0, moves.length, ...mv); scores = sv;
      best = moves[0];
      if (sv[0] >= MATE - 50) break;
    } catch (e) { if (!(e instanceof Timeout)) throw e; break; }
  }
  if (noise && scores) {
    let bi = 0, bv = -Infinity;
    moves.forEach((m, i) => { const v = scores[i] + (Math.random() * 2 - 1) * noise; if (v > bv) { bv = v; bi = i; } });
    if (scores[0] >= MATE - 50) bi = 0; // never miss a mate in one
    best = moves[bi];
  }
  return best;
}

/* ---------- The lessons ---------- */
const STARS = (id, piece, at, stars, xs, t, text) => ({ id, kind: 'stars', piece, at, stars, xs: xs || [], t, text });
const PUZ = (id, goal, fen, t, text, ok) => ({ id, kind: 'fen', goal, fen, t, text, ok });
const UNITS = [
  { id: 'stukken', e: '♜', t: B('De stukken', 'The pieces'), sub: B('Hoe loopt elk stuk? Pak de sterren!', 'How does each piece move? Collect the stars!'), lessons: [
    STARS('r1', 'R', 'a1', ['a6', 'f6', 'f1'], null, B('De toren', 'The rook'), B('De toren loopt rechtdoor: vooruit, achteruit en opzij, zo ver als hij wil. Hij springt niet over andere stukken.', 'The rook goes straight: forwards, backwards and sideways, as far as it likes. It does not jump over other pieces.')),
    STARS('r2', 'R', 'd4', ['g4', 'g8', 'b8'], ['d7'], B('Toren: slaan', 'Rook: taking'), B('Staat er een zwart stuk in de weg? Dan kun je het slaan: je zet je toren op zijn plek.', 'Is a black piece in the way? Then you can take it: you put your rook in its place.')),
    STARS('b1', 'B', 'c1', ['e3', 'g5', 'd8'], null, B('De loper', 'The bishop'), B('De loper loopt schuin, zo ver als hij wil. Hij blijft altijd op dezelfde kleur.', 'The bishop goes diagonally, as far as it likes. It always stays on the same colour.')),
    STARS('b2', 'B', 'f1', ['b5', 'e8', 'h5'], ['d3'], B('Loper: slaan', 'Bishop: taking'), B('Ook de loper kan slaan. Pak alle sterren en sla de pion!', 'The bishop can take too. Collect the stars and take the pawn!')),
    STARS('q1', 'Q', 'd1', ['d5', 'a8', 'h8', 'h1'], null, B('De dame', 'The queen'), B('De dame is het sterkste stuk: ze loopt rechtdoor én schuin, zo ver als ze wil.', 'The queen is the strongest piece: she goes straight and diagonally, as far as she likes.')),
    STARS('q2', 'Q', 'a1', ['h2', 'a8'], ['e5', 'c7', 'g7'], B('Dame: slaan', 'Queen: taking'), B('Sla alle zwarte pionnen met je dame en pak de sterren.', 'Take all the black pawns with your queen and collect the stars.')),
    STARS('k1', 'K', 'e1', ['d2', 'e3', 'f2'], null, B('De koning', 'The king'), B('De koning is het belangrijkste stuk. Hij zet maar één stapje, naar alle kanten.', 'The king is the most important piece. He takes only one step, in any direction.')),
    STARS('k2', 'K', 'a1', ['c3', 'a5', 'c6'], ['b4'], B('Koning: wandelen', 'King: a walk'), B('Stapje voor stapje. Ook de koning kan slaan.', 'Step by step. The king can take too.')),
    STARS('n1', 'N', 'b1', ['c3', 'e4', 'd6'], null, B('Het paard', 'The knight'), B('Het paard springt als een L: twee vakjes rechtdoor en één opzij. Het mag over andere stukken springen!', 'The knight jumps in an L: two squares straight and one to the side. It may jump over other pieces!')),
    STARS('n2', 'N', 'g1', ['h3', 'f4', 'e6', 'c7'], ['d5'], B('Paard: springen', 'Knight: jumping'), B('Spring naar alle sterren. Tip: kijk eerst waar het paard heen kan.', 'Jump to all the stars. Tip: first look where the knight can go.')),
    STARS('p1', 'P', 'e2', ['e4', 'e6'], null, B('De pion', 'The pawn'), B('De pion loopt één vakje vooruit. Van de beginplek mag hij één keer twee vakjes. Hij gaat nooit achteruit.', 'The pawn moves one square forwards. From its first square it may move two once. It never goes back.')),
    STARS('p2', 'P', 'd2', ['f6'], ['e3', 'f4'], B('Pion: slaan', 'Pawn: taking'), B('Een pion slaat schuin vooruit, één vakje. Rechtdoor slaan kan hij niet.', 'A pawn takes diagonally forwards, one square. It cannot take straight ahead.')),
    STARS('p3', 'P', 'b6', ['b8', 'h2'], null, B('Pion: promoveren', 'Pawn: promotion'), B('Haalt je pion de overkant? Dan wordt hij een dame! Breng hem naar boven en pak dan de ster met je dame.', 'Does your pawn reach the other side? Then it becomes a queen! Bring it to the top, then get the star with your queen.')),
  ] },
  { id: 'slaan', e: '⚔️', t: B('Slaan en schaak', 'Taking and check'), sub: B('Sla vrije stukken, zet schaak, ontsnap', 'Take free pieces, give check, escape'), lessons: [
    PUZ('c1', 'capture', '4k3/8/8/3q4/8/8/3R4/4K3 w - - 0 1', B('Sla de dame!', 'Take the queen!'), B('De zwarte dame staat in de weg van je toren. Sla haar!', 'The black queen is in the way of your rook. Take her!'), ['d5']),
    PUZ('c2', 'capture', '7k/5p2/n3n3/8/2B5/8/8/6K1 w - - 0 1', B('Welk stuk is vrij?', 'Which piece is free?'), B('Je loper kan twee paarden slaan. Eén wordt beschermd door een pion. Sla het paard dat vrij staat!', 'Your bishop can take two knights. One is protected by a pawn. Take the knight that is free!'), ['a6']),
    PUZ('c3', 'capture', '4k3/6p1/5p2/2r5/4N3/8/8/4K3 w - - 0 1', B('Paard slaat', 'The knight takes'), B('Je paard kan twee dingen slaan. Kies het stuk dat vrij staat en het meeste waard is!', 'Your knight can take two things. Pick the piece that is free and worth the most!'), ['c5']),
    PUZ('k1', 'check', '4k3/8/8/8/8/8/8/R3K3 w - - 0 1', B('Zet schaak!', 'Give check!'), B('Schaak is als je de koning aanvalt. Zet de zwarte koning schaak met je toren.', 'Check is when you attack the king. Put the black king in check with your rook.')),
    PUZ('k2', 'check', '4k3/8/8/3N4/8/8/8/4K3 w - - 0 1', B('Paard geeft schaak', 'The knight gives check'), B('Zet de koning schaak met je paard. Er zijn twee manieren!', 'Put the king in check with your knight. There are two ways!')),
    PUZ('e1', 'escape', '4k3/8/8/8/8/8/8/r3K3 w - - 0 1', B('Ontsnap!', 'Escape!'), B('Jouw koning staat schaak! Zet hem op een veilig vakje, waar de toren niet kan komen.', 'Your king is in check! Move him to a safe square, where the rook cannot go.')),
    PUZ('e2', 'escape', '4k3/8/8/8/1b6/8/8/1N2K3 w - - 0 1', B('Zet er iets tussen', 'Block it'), B('Weer schaak! Je kunt de koning wegzetten, of een stuk ertussen zetten.', 'Check again! You can move the king away, or put a piece in between.')),
  ] },
  { id: 'mat', e: '👑', t: B('Schaakmat', 'Checkmate'), sub: B('Mat in één zet', 'Mate in one move'), lessons: [
    PUZ('m1', 'mate', '6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1', B('Mat op de achterste rij', 'Back-rank mate'), B('Schaakmat: de koning staat schaak en kan nergens heen. Zijn eigen pionnen zitten in de weg!', 'Checkmate: the king is in check and cannot go anywhere. His own pawns are in the way!')),
    PUZ('m2', 'mate', 'k7/8/1K6/8/8/8/8/7Q w - - 0 1', B('Koning en dame', 'King and queen'), B('Je koning helpt mee. Waar zet je de dame neer voor mat?', 'Your king helps. Where do you put the queen for mate?')),
    PUZ('m3', 'mate', '6k1/8/6K1/8/8/8/8/R7 w - - 0 1', B('Toren en koning', 'Rook and king'), B('Je koning bewaakt de vakjes voor de zwarte koning. Nu de toren nog!', 'Your king guards the squares in front of the black king. Now the rook!')),
    PUZ('m4', 'mate', '7k/R7/8/8/8/8/8/1R4K1 w - - 0 1', B('De ladder', 'The ladder'), B('Twee torens werken samen, als de treden van een ladder.', 'Two rooks work together, like the steps of a ladder.')),
    PUZ('m5', 'mate', '6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1', B('Gestikt mat', 'Smothered mate'), B('De zwarte koning zit helemaal ingesloten. Welk stuk kan erbij springen?', 'The black king is completely boxed in. Which piece can jump in?')),
    PUZ('m6', 'mate', 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4', B('Herdersmat', "Scholar's mate"), B('Een bekende valstrik! Dame en loper vallen samen hetzelfde vakje aan.', 'A famous trap! Queen and bishop attack the same square together.')),
    PUZ('m7', 'mate', '3k4/3P4/3K4/8/8/8/8/7R w - - 0 1', B('Pion helpt mee', 'The pawn helps'), B('Je pion en je koning houden de vakjes bezet. Geef nu mat met de toren.', 'Your pawn and king hold the squares. Now give mate with the rook.')),
    PUZ('m8', 'mate', 'rnbqkbnr/ppppp2p/5p2/6p1/4P3/2N5/PPPP1PPP/R1BQKBNR w KQkq - 0 3', B('Gekkenmat', "Fool's mate"), B('Zwart heeft twee slechte zetten gedaan. Zie jij de mat in één zet?', 'Black made two bad moves. Can you see the mate in one?')),
  ] },
];
const LESSONS = UNITS.flatMap(u => u.lessons.map(l => Object.assign(l, { unit: u })));
const byId = id => LESSONS.find(l => l.id === id);

/* Star lessons: the piece and the black pieces on an empty board; white keeps the move. */
function starState(l) {
  const b = Array(64).fill(null); b[sqOf(l.at)] = l.piece; l.xs.forEach(a => { b[sqOf(a)] = 'p'; });
  return { b, w: true, c: '', ep: -1, h: 0, n: 1 };
}
/* Fewest moves to get every star and black piece (a breadth-first search; boards are tiny). */
function starPlan(l) {
  const S0 = starState(l), goals = l.stars.map(sqOf).concat(l.xs.map(sqOf)), full = (1 << goals.length) - 1;
  const key = (S, m) => `${S.b.indexOf(S.b.find(p => p && isW(p)))}${S.b.find(p => p && isW(p))}${m}`;
  const seen = new Set([key(S0, 0)]); let q = [{ S: S0, m: 0, path: [] }];
  for (let d = 0; d < 20 && q.length; d++) {
    const nq = [];
    for (const { S, m, path } of q) {
      for (const mv of pseudo(S)) {
        const mm = mv.promo && mv.promo !== 'Q' ? null : mv; if (!mm) continue;
        const N = make(S, mm); N.w = true; N.ep = -1;
        const gi = goals.indexOf(mm.to), nm = gi >= 0 ? m | (1 << gi) : m;
        if (nm === full) return path.concat([mm]);
        const k = key(N, nm); if (seen.has(k)) continue; seen.add(k); nq.push({ S: N, m: nm, path: path.concat([mm]) });
      }
    }
    q = nq;
  }
  return null;
}
/* Puzzles: the moves that solve it. */
function solutions(l) {
  const S = parseFEN(l.fen);
  return legal(S).filter(m => {
    if (m.promo && m.promo !== 'Q') return false;
    const N = make(S, m);
    if (l.goal === 'mate') return inCheck(N, N.w) && !legal(N).length;
    if (l.goal === 'check') return inCheck(N, N.w);
    if (l.goal === 'capture') return l.ok.includes(nameOf(m.to)) && !!m.cap;
    return true; // escape: every legal move gets out of check
  });
}

/* ---------- Data ---------- */
const data = () => { const p = H().profile(); return p ? H().schaak(p) : null; };
const starsOf = id => (data() && data().stars[id]) || 0;
const isOpen = l => { if (H().settings().unlockAll) return true; const i = LESSONS.indexOf(l); return i === 0 || starsOf(LESSONS[i - 1].id) > 0; };
const gameOf = lv => { const G = data().games; return G[lv] || (G[lv] = { w: 0, d: 0, l: 0 }); };
const levelOpen = lv => H().settings().unlockAll || lv === 1 || (data().games[lv - 1] && data().games[lv - 1].w > 0);

/* ---------- The pieces, drawn (own simple shapes, so they look the same on every phone) ---------- */
const SHAPES = {
  P: '<circle cx="50" cy="31" r="13"/><path d="M34 80 Q38 52 50 44 Q62 52 66 80 Z"/>',
  R: '<path d="M26 20 h10 v8 h8 v-8 h12 v8 h8 v-8 h10 v20 h-6 v38 h-36 v-38 h-6 z"/>',
  B: '<circle cx="50" cy="19" r="7"/><path d="M36 80 Q28 56 50 28 Q72 56 64 80 Z"/><path class="ln" d="M57 44 L46 58"/>',
  N: '<path d="M30 80 L31 70 Q33 58 45 52 Q36 54 28 56 Q22 50 28 42 L44 24 L46 13 L54 22 Q75 30 72 58 L70 80 Z"/><circle class="eye" cx="45" cy="34" r="3.2"/>',
  Q: '<path d="M26 78 L17 34 L36 54 L50 26 L64 54 L83 34 L74 78 Z"/><circle cx="17" cy="31" r="5"/><circle cx="50" cy="22" r="5"/><circle cx="83" cy="31" r="5"/>',
  K: '<path d="M31 78 Q24 52 50 46 Q76 52 69 78 Z"/><path d="M46 12 h8 v10 h9 v8 h-9 v16 h-8 v-16 h-9 v-8 h9 z"/>',
};
const pieceSVG = p => `<svg class="pc ${isW(p) ? 'w' : 'b'}" viewBox="0 0 100 100">${SHAPES[p.toUpperCase()]}<rect class="base" x="24" y="78" width="52" height="11" rx="5"/></svg>`;

/* ---------- The shadow root with the screens ---------- */
const hostEl = document.createElement('div');
hostEl.id = 'sc'; hostEl.hidden = true;
document.body.appendChild(hostEl);
const root = hostEl.attachShadow({ mode: 'open' });
root.innerHTML = `<link rel="stylesheet" href="piano.css?v=2"><link rel="stylesheet" href="schaak.css?v=1"><div class="papp">
<section id="sMap" class="screen">
  <div class="top"><button class="icon-btn" id="scBack" type="button">‹</button><div class="title">♟️ <span data-t="title"></span></div><div class="who" id="scWho"></div></div>
  <div class="scroll" id="mapScroll"><div class="buddy" id="scBuddy"></div><div id="units"></div></div>
</section>
<section id="sIntro" class="screen" hidden>
  <div class="top"><button class="icon-btn" data-quit type="button">✕</button><div class="title" id="introUnit"></div><div style="width:46px"></div></div>
  <div class="scroll"><div class="intro-card" id="introCard"></div><div class="buddy" id="introCat"></div></div>
  <div class="foot"><button id="goBtn" class="btn green" type="button" data-t="start"></button></div>
</section>
<section id="sPlay" class="screen" hidden>
  <div class="gtop"><button class="icon-btn" data-quit type="button">✕</button><span class="lbl" id="pLabel"></span><span class="cnt" id="pCount"></span></div>
  <div class="ask"><div class="mini-cat" id="pCat"></div><div class="bubble" id="pSay"></div></div>
  <div class="taken" id="takenB"></div>
  <div class="board-wrap" id="boardWrap"><div class="board" id="board"></div></div>
  <div class="taken" id="takenW"></div>
  <div class="foot row" id="pFoot"></div>
</section>
<section id="sDone" class="screen" hidden>
  <div class="scroll" style="padding-top:calc(16px + env(safe-area-inset-top))">
    <div class="res-cat" id="resCat"></div>
    <div class="res-title" id="resTitle"></div>
    <div class="res-stars" id="resStars"></div>
    <div class="res-stats" id="resStats"></div>
    <div id="resNew"></div>
  </div>
  <div class="foot"><button id="nextBtn" class="btn green" type="button"></button>
    <div class="btn-row"><button id="againBtn" class="btn blue" type="button" data-t="again"></button><button id="mapBtn" class="btn" type="button" data-t="toMap"></button></div></div>
</section>
</div>`;

/* ---------- Helpers ---------- */
const $ = s => root.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const starRow = (n, of = 3) => `<span class="stars">${Array.from({ length: of }, (_, i) => `<span class="s${i < n ? ' on' : ''}">★</span>`).join('')}</span>`;
const cat = cls => H().catSVG(cls);
const catName = () => H().catName();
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
const SFX = { tap: () => tone(520, 0.05, 'triangle', 0.08), move: () => tone(300, 0.07, 'square', 0.05), take: () => { tone(220, 0.1, 'square', 0.07); tone(160, 0.12, 'square', 0.05, 0.05); },
  star: () => { tone(988, 0.08); tone(1318, 0.12, 'sine', 0.1, 0.06); }, ok: () => { tone(880, 0.1); tone(1320, 0.16, 'sine', 0.12, 0.08); }, soft: () => tone(300, 0.12, 'triangle', 0.08),
  check: () => tone(660, 0.18, 'sawtooth', 0.05), fanfare: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.25, 'triangle', 0.14, i * 0.12)) };

/* ---------- Screens and back button ---------- */
const SCREENS = { map: 'sMap', intro: 'sIntro', play: 'sPlay', done: 'sDone' };
let cur = 'map', opened = false;
function show(name) { for (const [k, id] of Object.entries(SCREENS)) root.getElementById(id).hidden = k !== name; cur = name; if (name === 'map') drawMap(); }
function applyLang() { root.querySelectorAll('[data-t]').forEach(e => { e.textContent = t(e.dataset.t); }); $('#scBack').setAttribute('aria-label', t('back')); }
function open() {
  if (!H().profile() || opened) return;
  opened = true; applyLang();
  hostEl.hidden = false; document.getElementById('app').hidden = true;
  history.pushState({ sc: 1 }, '');
  show('map'); $('#mapScroll').scrollTop = 0;
}
function close() {
  if (!opened) return;
  P = null; if (askOv) askOv.done(false);
  opened = false; hostEl.hidden = true; document.getElementById('app').hidden = false;
  H().home();
}
const busyGame = () => cur === 'play' && P && P.kind === 'game' && !P.over && P.hist.length > 0;
addEventListener('popstate', () => {
  if (!opened) return;
  if (askOv) { history.pushState({ sc: 1 }, ''); askOv.done(false); return; }
  if (busyGame()) { history.pushState({ sc: 1 }, ''); askQuit(); return; }
  if (cur !== 'map') { history.pushState({ sc: 1 }, ''); P = null; show('map'); return; }
  close();
});
$('#scBack').addEventListener('click', () => { SFX.tap(); if (history.state && history.state.sc) history.back(); else close(); });
root.addEventListener('click', e => { if (!e.target.closest('[data-quit]')) return; SFX.tap(); if (busyGame()) askQuit(); else { P = null; show('map'); } });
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
async function askQuit() { if (await ask(t('stopQ'), t('stopYes'), t('keepGoing'))) { P = null; show('map'); } }

/* ---------- The map of lessons ---------- */
function drawMap() {
  const p = H().profile(); if (!p) { close(); return; }
  $('#scWho').textContent = p.avatar;
  $('#scBuddy').innerHTML = `${cat('idle')}<div class="bubble">${esc(say('mapCat', { n: p.name }))}</div>`;
  const nowId = (LESSONS.find(l => isOpen(l) && !starsOf(l.id)) || {}).id;
  const lessonsHTML = UNITS.map(u => {
    const got = u.lessons.reduce((a, l) => a + starsOf(l.id), 0);
    return `<section class="unit"><div class="uh"><span class="ue">${u.e}</span><div><b>${esc(tr(u.t))}</b><small>${esc(tr(u.sub))}</small></div><span class="us">⭐ ${got}/${u.lessons.length * 3}</span></div>
      ${u.lessons.map(l => { const op = isOpen(l), st = starsOf(l.id), now = l.id === nowId;
        const ic = l.kind === 'stars' ? pieceSVG(l.piece) : `<span>${u.e}</span>`;
        return `<button type="button" class="ls${op ? '' : ' locked'}${st ? ' done' : ''}${now ? ' now' : ''}" data-l="${l.id}"><span class="le">${op ? ic : '🔒'}</span><span class="lt">${esc(tr(l.t))}</span>${now ? `<span class="tag">${esc(t('now'))}</span>` : starRow(st)}</button>`; }).join('')}</section>`;
  }).join('');
  const playHTML = `<section class="unit"><div class="uh"><span class="ue">🐱</span><div><b>${esc(t('vsCat', { c: catName() }))}</b><small>${esc(lang() === 'nl' ? 'Een heel potje schaak. Jij speelt met wit.' : 'A whole game of chess. You play white.')}</small></div></div>
    ${[1, 2, 3, 4, 5].map(lv => { const op = levelOpen(lv), g = data().games[lv] || { w: 0, d: 0, l: 0 };
      const n = g.w + g.d + g.l;
      return `<button type="button" class="ls${op ? '' : ' locked'}${g.w ? ' done' : ''}" data-lv="${lv}"><span class="le lvl">${op ? lv : '🔒'}</span><span class="lt">${esc(tr(LEVELS[lv].name))}<small>${n ? esc(`${t('winsN', { w: g.w })} · ${n} ${t('played')}`) : ''}</small></span>${starRow(g.w ? 3 : g.d ? 2 : 0)}</button>`; }).join('')}
    <button type="button" class="ls two" data-two="1"><span class="le">👫</span><span class="lt">${esc(t('two'))}<small>${esc(t('twoSub'))}</small></span></button></section>`;
  $('#units').innerHTML = playHTML.replace('<section class="unit">', '<section class="unit play">') + lessonsHTML;
}
$('#units').addEventListener('click', e => {
  const b = e.target.closest('.ls'); if (!b) return;
  if (b.dataset.two) { SFX.tap(); startGame(0); return; }
  if (b.dataset.lv) { const lv = Number(b.dataset.lv); if (!levelOpen(lv)) { SFX.soft(); $('#scBuddy .bubble').textContent = t('lockedLevel'); return; } SFX.tap(); startGame(lv); return; }
  const l = byId(b.dataset.l);
  if (!isOpen(l)) { SFX.soft(); $('#scBuddy .bubble').textContent = t('locked'); return; }
  SFX.tap(); openIntro(l);
});

/* ---------- Intro: what the lesson is about, with a small board ---------- */
let introLesson = null;
function miniBoard(S, dots = [], stars = []) {
  let h = '';
  for (let s = 0; s < 64; s++) { const dark = ((s >> 3) + (s & 7)) % 2 === 1;
    h += `<div class="sq ${dark ? 'd' : 'l'}">${S.b[s] ? pieceSVG(S.b[s]) : stars.includes(s) ? '<span class="star">⭐</span>' : dots.includes(s) ? '<i class="dot"></i>' : ''}</div>`; }
  return `<div class="board mini">${h}</div>`;
}
function openIntro(l) {
  introLesson = l;
  $('#introUnit').textContent = `${l.unit.e} ${tr(l.unit.t)}`;
  let board;
  if (l.kind === 'stars') { // the piece in the middle with where it can go
    const S = { b: Array(64).fill(null), w: true, c: '', ep: -1, h: 0, n: 1 }, at = l.piece === 'P' ? sqOf('d2') : sqOf('d4');
    S.b[at] = l.piece; board = miniBoard(S, pseudo(S).map(m => m.to));
  } else board = miniBoard(parseFEN(l.fen));
  $('#introCard').innerHTML = `<h2>${esc(tr(l.t))}</h2>${board}<p>${esc(tr(l.text))}</p>${starRow(starsOf(l.id))}`;
  $('#introCat').innerHTML = `${cat('idle')}<div class="bubble">${esc(say('catGo'))}</div>`;
  show('intro');
}
$('#goBtn').addEventListener('click', () => { SFX.tap(); startLesson(introLesson); });

/* ---------- Playing: lessons and games ----------
   P: what is on the board. kind 'stars' | 'fen' | 'game'. */
let P = null;
function sayP(text, mood) { $('#pSay').textContent = text; $('#pCat').innerHTML = cat(mood || 'idle'); }
function foot(btns) { $('#pFoot').innerHTML = btns.map(b => `<button type="button" class="btn ${b.cls || ''}" data-a="${b.a}">${esc(b.label)}</button>`).join(''); }
function startLesson(l) {
  if (l.kind === 'stars') {
    const S = starState(l);
    P = { kind: 'stars', l, S, got: new Set(), goals: l.stars.map(sqOf).concat(l.xs.map(sqOf)), moves: 0, best: (starPlan(l) || []).length, hints: 0, start: Date.now(), sel: -1, last: null };
    $('#pLabel').innerHTML = `${pieceSVG(l.piece)} ${esc(tr(l.t))}`;
    sayP(l.xs.length ? t('collectX') : t('collect'));
  } else {
    P = { kind: 'fen', l, S: parseFEN(l.fen), wrong: 0, hints: 0, start: Date.now(), sel: -1, last: null, sols: solutions(l), busy: false };
    $('#pLabel').innerHTML = `${l.unit.e} ${esc(tr(l.t))}`;
    sayP(tr(l.text));
  }
  foot([{ a: 'hint', label: t('hint') }]);
  $('#takenW').innerHTML = ''; $('#takenB').innerHTML = '';
  show('play'); drawBoard(); count();
}
function startGame(lv) {
  const S = parseFEN('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
  P = { kind: 'game', lv, S, hist: [], keys: [posKey(S)], sel: -1, last: null, over: null, start: Date.now(), busy: false, hints: 0 };
  $('#pLabel').innerHTML = lv ? `🐱 ${esc(tr(LEVELS[lv].name))}` : `👫 ${esc(t('two'))}`;
  sayP(lv ? t('yourTurn') : t('whiteTurn'));
  foot(lv ? [{ a: 'undo', label: t('undo') }, { a: 'hint', label: t('hint') }] : [{ a: 'undo', label: t('undo') }]);
  show('play'); drawBoard(); count();
}
function count() {
  const c = $('#pCount');
  if (!P) return;
  if (P.kind === 'stars') c.textContent = `⭐ ${P.goals.length - P.got.size}`;
  else if (P.kind === 'game') c.textContent = `${t('moves')}: ${Math.ceil(P.hist.length / 2)}`;
  else c.textContent = '';
}
function taken() {
  if (P.kind !== 'game') return;
  const start = { P: 8, N: 2, B: 2, R: 2, Q: 1 }, now = {};
  P.S.b.forEach(p => { if (p) now[p] = (now[p] || 0) + 1; });
  const lost = w => Object.keys(start).flatMap(u => { const k = w ? u : u.toLowerCase(); return Array(Math.max(0, start[u] - (now[k] || 0))).fill(k); });
  $('#takenB').innerHTML = lost(true).map(pieceSVG).join(''); // white pieces the cat took, shown at the cat's side
  $('#takenW').innerHTML = lost(false).map(pieceSVG).join('');
}

/* The board: tap a piece of the side to move, then one of its dots. */
function drawBoard(extra = {}) {
  const S = P.S, moves = P.sel >= 0 ? legalFor(P.sel) : [], dots = new Set(moves.map(m => m.to));
  const chk = P.kind !== 'stars' && inCheck(S, S.w) ? kingSq(S, S.w) : -1;
  let h = '';
  for (let s = 0; s < 64; s++) {
    const r = s >> 3, f = s & 7, dark = (r + f) % 2 === 1, p = S.b[s];
    const cls = ['sq', dark ? 'd' : 'l'];
    if (s === P.sel) cls.push('sel'); if (P.last && (s === P.last.from || s === P.last.to)) cls.push('last'); if (s === chk) cls.push('chk');
    if (extra.hint && (s === extra.hint.from || s === extra.hint.to)) cls.push('hint');
    let inner = '';
    if (P.kind === 'stars' && !p && P.goals.includes(s) && !P.got.has(s)) inner += '<span class="star">⭐</span>';
    if (p) inner += pieceSVG(p);
    if (dots.has(s)) inner += `<i class="${p ? 'ring' : 'dot'}"></i>`;
    if (f === 0) inner += `<small class="cr">${8 - r}</small>`; if (r === 7) inner += `<small class="cf">${String.fromCharCode(97 + f)}</small>`;
    h += `<button type="button" class="${cls.join(' ')}" data-s="${s}">${inner}</button>`;
  }
  $('#board').innerHTML = h;
  taken();
}
function legalFor(sq) {
  if (P.kind === 'stars') return pseudo(P.S).filter(m => m.from === sq && (!m.promo || m.promo === 'Q'));
  return legal(P.S).filter(m => m.from === sq);
}
$('#board').addEventListener('click', e => {
  const b = e.target.closest('[data-s]'); if (!b || !P || P.busy || P.over) return;
  const s = Number(b.dataset.s), S = P.S, p = S.b[s];
  if (P.kind === 'game' && P.lv && !S.w) return; // the cat's turn
  if (P.sel >= 0) {
    const ms = legalFor(P.sel).filter(m => m.to === s);
    if (ms.length) { P.sel = -1; if (ms.length > 1) choosePromo(ms).then(m => { if (m) play(m); else drawBoard(); }); else play(ms[0]); return; }
  }
  if (p && isW(p) === S.w) {
    P.sel = P.sel === s ? -1 : s; SFX.tap();
    if (P.sel >= 0 && P.kind !== 'stars' && !legalFor(s).length && inCheck(S, S.w)) sayP(t('cantHelp'));
  } else P.sel = -1;
  drawBoard();
});
function choosePromo(ms) {
  return new Promise(res => {
    const ov = document.createElement('div'); ov.className = 'promo';
    ov.innerHTML = `<div class="promo-box"><b>${esc(t('pickPiece'))}</b><div>${ms.map((m, i) => `<button type="button" data-i="${i}">${pieceSVG(m.promo)}</button>`).join('')}</div></div>`;
    ov.addEventListener('click', e => { const b = e.target.closest('[data-i]'); ov.remove(); res(b ? ms[Number(b.dataset.i)] : null); });
    root.querySelector('.papp').appendChild(ov);
  });
}
const pick = a => a[Math.floor(Math.random() * a.length)];
function play(m) {
  if (P.kind === 'stars') return playStars(m);
  if (P.kind === 'fen') return playPuzzle(m);
  return playGame(m);
}

/* Star lessons */
function playStars(m) {
  const N = make(P.S, m); N.w = true; N.ep = -1;
  P.S = N; P.last = m; P.moves++;
  if (P.goals.includes(m.to) && !P.got.has(m.to)) { P.got.add(m.to); SFX.star(); sayP(pick(STR[lang()].good), 'jump'); } else if (m.cap) SFX.take(); else SFX.move();
  if (m.promo) sayP(lang() === 'nl' ? 'Je pion is een dame geworden! 👑' : 'Your pawn became a queen! 👑', 'jump');
  drawBoard(); count();
  if (P.got.size === P.goals.length) {
    const extra = P.moves - P.best + P.hints * 2;
    finishLesson(extra <= 0 ? 3 : extra <= 2 ? 2 : 1, [`<div><b>${P.moves}</b><small>${esc(t('moves'))}</small></div>`, `<div><b>${P.best}</b><small>${esc(t('best'))}</small></div>`]);
  }
}
/* Puzzles: one white move. A wrong move is shown, explained and taken back. */
function playPuzzle(m) {
  const l = P.l, ok = P.sols.some(x => x.from === m.from && x.to === m.to && (x.promo || '') === (m.promo || ''));
  const before = P.S, N = make(P.S, m);
  P.S = N; P.last = m; (m.cap ? SFX.take : SFX.move)(); drawBoard();
  if (ok) {
    if (l.goal === 'mate') { SFX.check(); sayP(`${t('mate')} 👑`, 'jump'); } else sayP(t('solved'), 'jump');
    if (l.goal === 'check') SFX.check();
    P.busy = true;
    setTimeout(() => finishLesson(P.wrong + P.hints === 0 ? 3 : P.wrong + P.hints <= 2 ? 2 : 1, []), 1100);
    return;
  }
  P.wrong++; P.busy = true; SFX.soft();
  const gaveCheck = inCheck(N, N.w);
  sayP(l.goal === 'mate' ? (gaveCheck ? t('notMate') : t('tryAgain')) : l.goal === 'check' ? t('noCheck') : l.goal === 'capture' && m.cap ? t('notThat') : l.goal === 'capture' ? t('wrongCap') : t('tryAgain'));
  setTimeout(() => { if (!P || P.kind !== 'fen') return; P.S = before; P.last = null; P.busy = false; drawBoard(); }, 1300);
}
/* Games */
function afterMove(m) {
  P.hist.push({ S: P.S, last: P.last }); // what it was before this move, for undo
  P.S = make(P.S, m); P.last = m; P.keys.push(posKey(P.S));
  if (m.cap) SFX.take(); else SFX.move();
  const res = result(P.S, P.keys);
  if (!res && inCheck(P.S, P.S.w)) SFX.check();
  drawBoard(); count();
  return res;
}
function playGame(m) {
  const res = afterMove(m);
  if (res) { endGame(res); return; }
  if (!P.lv) { sayP(inCheck(P.S, P.S.w) ? `${t('check')} ${t(P.S.w ? 'whiteTurn' : 'blackTurn')}` : t(P.S.w ? 'whiteTurn' : 'blackTurn')); return; }
  catMove();
}
function catMove() {
  P.busy = true; sayP(t('thinking'), 'idle');
  const me = P;
  setTimeout(() => {
    if (P !== me || P.over) return;
    const L = LEVELS[P.lv], m = bestMove(P.S, L.depth, L.noise, !!L.q, P.lv >= 5 ? 2200 : 1200, P.keys);
    P.busy = false; if (!m) return;
    const res = afterMove(m);
    if (res) { endGame(res); return; }
    sayP(inCheck(P.S, true) ? `${t('check')} ${t('yourTurn')}` : Math.random() < 0.15 ? pick(STR[lang()].ltip) : t('yourTurn'));
  }, 450);
}
function endGame(res) {
  P.over = res;
  const msg = res.kind === 'mate' ? (P.lv ? (res.winner ? t('youWin') : t('catWins', { c: catName() })) : (res.winner ? t('whiteWins') : t('blackWins'))) : t(res.kind === 'stalemate' ? 'stalemate' : res.kind);
  sayP(msg, res.winner === true || !P.lv ? 'jump' : 'idle');
  if (res.winner === true) SFX.fanfare();
  setTimeout(() => finishGame(res, msg), 1800);
}

/* Hints and undo */
$('#pFoot').addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b || !P) return; SFX.tap();
  if (b.dataset.a === 'hint') {
    if (P.busy || P.over) return;
    let m = null;
    if (P.kind === 'stars') {
      const goals = P.goals.filter(g => !P.got.has(g));
      const l2 = Object.assign({}, P.l, { at: nameOf(P.S.b.findIndex(p => p && isW(p))), piece: P.S.b.find(p => p && isW(p)), stars: goals.filter(g => !P.S.b[g]).map(nameOf), xs: goals.filter(g => P.S.b[g]).map(nameOf) });
      m = (starPlan(l2) || [])[0];
    } else if (P.kind === 'fen') m = P.sols[0];
    else m = bestMove(P.S, 2, 0, true, 800);
    if (!m) return;
    P.hints++; P.sel = -1; drawBoard({ hint: m });
    sayP(lang() === 'nl' ? `Kijk eens naar dit stuk op ${nameOf(m.from)}…` : `Have a look at this piece on ${nameOf(m.from)}…`);
  }
  if (b.dataset.a === 'undo' && P.kind === 'game' && !P.busy && P.hist.length) {
    const steps = P.lv ? (P.S.w ? 2 : 1) : 1;
    for (let i = 0; i < steps && P.hist.length; i++) { const h = P.hist.pop(); P.S = h.S; P.last = h.last; P.keys.pop(); }
    P.over = null; P.sel = -1; drawBoard(); count();
    sayP(P.lv ? t('yourTurn') : t(P.S.w ? 'whiteTurn' : 'blackTurn'));
  }
});

/* ---------- Results ---------- */
function newTrophies(fresh) { return fresh.map(x => `<div class="new-tr"><span class="e">${x.e}</span><div><small>${esc(t('newTrophy'))}</small><b>${esc(x.n)}</b><small>${esc(x.d)}</small></div></div>`).join(''); }
function finishLesson(stars, statsHTML) {
  const l = P.l, secs = Math.round((Date.now() - P.start) / 1000), D = data();
  if (stars > (D.stars[l.id] || 0)) D.stars[l.id] = stars;
  const got = H().reward({ mixed: false, firstTry: stars * 2, wrongs: stars === 3 ? 0 : 1, secs });
  H().save(); P = null;
  $('#resCat').innerHTML = `<div class="bubble">${esc(pick(STR[lang()].good))}</div>${cat('jump')}`;
  $('#resTitle').textContent = t('wellDone');
  $('#resStars').innerHTML = `<div class="le">${esc(tr(l.t))}</div>${starRow(stars)}`;
  $('#resStats').innerHTML = `<div><b>+${got.xp}</b><small>${esc(t('xp'))}</small></div>${statsHTML.join('')}<div><b>${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}</b><small>${esc(t('time'))}</small></div>`;
  $('#resNew').innerHTML = newTrophies(got.fresh);
  const nx = LESSONS[LESSONS.indexOf(l) + 1];
  $('#nextBtn').hidden = !nx; $('#nextBtn').textContent = t('next'); $('#nextBtn').onclick = () => { SFX.tap(); openIntro(nx); };
  $('#againBtn').textContent = t('again'); $('#againBtn').onclick = () => { SFX.tap(); startLesson(l); };
  $('#mapBtn').onclick = () => { SFX.tap(); show('map'); };
  show('done'); SFX.fanfare();
}
function finishGame(res, msg) {
  if (!P || P.over !== res) return;
  const lv = P.lv, secs = Math.round((Date.now() - P.start) / 1000), moves = Math.ceil(P.hist.length / 2);
  let got = { xp: 0, fresh: [] }, stars = 0;
  if (lv) {
    const g = gameOf(lv);
    if (res.winner === true) { g.w++; stars = 3; } else if (res.winner === null) { g.d++; stars = 2; } else g.l++;
    if (stars) got = H().reward({ mixed: lv >= 3, firstTry: 4 + lv * 3, wrongs: res.winner === true ? 0 : 1, secs });
    else H().save();
  }
  const again = lv;
  P = null;
  $('#resCat').innerHTML = `<div class="bubble">${esc(!lv ? msg : res.winner === true ? (lang() === 'nl' ? 'Wauw, je hebt me verslagen!' : 'Wow, you beat me!') : res.winner === null ? msg : pick(STR[lang()].lose))}</div>${cat(res.winner === false && lv ? 'idle' : 'jump')}`;
  $('#resTitle').textContent = lv ? (res.winner === true ? t('youWin') : res.winner === null ? t('draw') : t('catWins', { c: catName() })) : msg;
  $('#resStars').innerHTML = lv ? `<div class="le">🐱 ${esc(tr(LEVELS[lv].name))}</div>${starRow(stars)}` : '';
  $('#resStats').innerHTML = `${got.xp ? `<div><b>+${got.xp}</b><small>${esc(t('xp'))}</small></div>` : ''}<div><b>${moves}</b><small>${esc(t('moves'))}</small></div><div><b>${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}</b><small>${esc(t('time'))}</small></div>`;
  $('#resNew').innerHTML = newTrophies(got.fresh);
  const nextLv = lv && res.winner === true && lv < 5 ? lv + 1 : 0;
  $('#nextBtn').hidden = !nextLv; $('#nextBtn').textContent = nextLv ? `${t('level', { n: nextLv })}: ${tr(LEVELS[nextLv].name)} ›` : '';
  $('#nextBtn').onclick = () => { SFX.tap(); startGame(nextLv); };
  $('#againBtn').textContent = t('playAgain'); $('#againBtn').onclick = () => { SFX.tap(); startGame(again); };
  $('#mapBtn').onclick = () => { SFX.tap(); show('map'); };
  show('done'); if (res.winner === true) SFX.fanfare();
}

/* ---------- For the menu, the parent view and the trophies ---------- */
function stats(p) {
  const S = H().schaak(p), done = id => (S.stars[id] || 0) > 0;
  const g = Object.entries(S.games), wins = g.reduce((a, [, x]) => a + (x.w || 0), 0), top = g.filter(([, x]) => x.w).reduce((a, [k]) => Math.max(a, Number(k)), 0);
  return { lessons: LESSONS.filter(l => done(l.id)).length, pieces: UNITS[0].lessons.filter(l => done(l.id)).length, allPieces: UNITS[0].lessons.length,
    mates: UNITS[2].lessons.filter(l => done(l.id)).length + wins, wins, top };
}
function card() {
  const p = H().profile(); if (!p) return null;
  const S = H().schaak(p), won = [1, 2, 3, 4, 5].filter(lv => S.games[lv] && S.games[lv].w).length;
  return { done: LESSONS.filter(l => S.stars[l.id]).length + won, total: LESSONS.length + 5, stars: Object.values(S.stars).reduce((a, b) => a + b, 0), maxStars: LESSONS.length * 3 };
}
function report(p) {
  const S = H().schaak(p), n = Object.keys(S.stars).length, g = Object.entries(S.games).filter(([, x]) => x.w + x.d + x.l);
  if (!n && !g.length) return '';
  const nl = lang() === 'nl';
  return `<p class="label">♟️ ${nl ? 'Schaken' : 'Chess'}</p><div class="pp-list">${UNITS.map(u => { const got = u.lessons.filter(l => S.stars[l.id]).length; if (!got) return '';
    return `<div>${u.e} ${esc(tr(u.t))}<span>${got}/${u.lessons.length} · ⭐ ${u.lessons.reduce((a, l) => a + (S.stars[l.id] || 0), 0)}</span></div>`; }).join('')}
    ${g.map(([lv, x]) => `<div>🐱 ${esc(tr(LEVELS[lv].name))}<span>${x.w} / ${x.d} / ${x.l}</span></div>`).join('')}</div>`;
}

window.Schaak = { open, close, card, stats, report, LESSONS };
window.SC_DEBUG = { parseFEN, legal, make, inCheck, result, bestMove, solutions, starPlan, LESSONS, posKey, P: () => P, startLesson: id => startLesson(byId(id)), startGame, nameOf, sqOf };
})();
