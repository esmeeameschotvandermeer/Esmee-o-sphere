'use strict';
// Drawings for the movement exercises: a simple line figure in two poses (start and end).
// The player moves gently between them, so you see the movement. Drawn here, so they work offline.
// A pose: h head, n neck (shoulders), m middle of the back (optional), p hip, le/lh elbow and hand,
// lk/lf knee and foot, t toe direction [dx, dy]. "l" is the near side (dark), "r" the far side (light).

const MF_BASE = {
  stand: { h: [60, 13], n: [60, 21], p: [60, 45], le: [61, 33], lh: [62, 45], re: [59, 33], rh: [58, 45], lk: [61, 59], lf: [61, 72], rk: [59, 59], rf: [58, 72], t: [5, 0] },
  sit: { h: [50, 22], n: [50, 30], p: [50, 51], le: [53, 41], lh: [61, 47], re: [51, 41], rh: [59, 47], lk: [66, 51], lf: [66, 72], rk: [64, 51], rf: [63, 72], t: [5, 0], prop: 'chair' },
  lie: { h: [18, 63], n: [26, 67], p: [54, 68], le: [38, 70], lh: [48, 71], re: [38, 69], rh: [48, 70], lk: [70, 52], lf: [82, 71], rk: [69, 53], rf: [80, 71], t: [3, -3], prop: 'mat' },
  front: { h: [60, 12], n: [60, 20], p: [60, 44], le: [51, 31], lh: [49, 43], re: [69, 31], rh: [71, 43], lk: [56, 58], lf: [55, 72], rk: [64, 58], rf: [65, 72], t: [0, 0] },
  fours: { h: [27, 46], n: [36, 51], p: [66, 52], le: [37, 61], lh: [37, 72], re: [39, 61], rh: [39, 72], lk: [66, 72], lf: [84, 72], rk: [68, 72], rf: [86, 72], t: [3, 0], prop: 'mat' },
};
const mfP = (base, o) => ({ ...MF_BASE[base], ...(o || {}) });
// [start, end] per exercise; gentle versions as id + '_g'.
const MF = {
  ankle: [mfP('lie', { lk: [72, 69], lf: [90, 69], rk: [72, 68], rf: [89, 68], t: [5, -1] }), mfP('lie', { lk: [72, 69], lf: [90, 69], rk: [72, 68], rf: [89, 68], t: [1, -6] })],
  belly: [mfP('lie', { le: [36, 64], lh: [44, 64] }), mfP('lie', { m: [40, 62], le: [36, 60], lh: [44, 60] })],
  knees: [mfP('lie'), mfP('lie', { lk: [74, 60], lf: [82, 71], rk: [73, 61], rf: [80, 71] })],
  reachup: [mfP('lie', { lk: [72, 69], lf: [90, 69], rk: [72, 68], rf: [89, 68], t: [1, -5] }), mfP('lie', { le: [16, 69], lh: [6, 70], re: [16, 68], rh: [6, 68], lk: [74, 69], lf: [93, 69], rk: [74, 68], rf: [92, 68], t: [0, -5] })],
  march: [mfP('sit'), mfP('sit', { lk: [64, 42], lf: [70, 62], le: [46, 39], lh: [48, 47], re: [56, 39], rh: [62, 44] })],
  shoulder: [mfP('stand'), mfP('stand', { le: [66, 22], lh: [72, 12], re: [55, 22], rh: [50, 12] })],
  reach: [mfP('front'), mfP('front', { h: [52, 14], n: [55, 21], m: [58, 32], re: [62, 8], rh: [48, 3], le: [47, 31], lh: [47, 42] })],
  neck: [mfP('front'), mfP('front', { h: [54, 14] })],
  heel: [mfP('stand', { le: [64, 32], lh: [72, 38], re: [63, 32], rh: [71, 38], prop: 'chairR' }), mfP('stand', { h: [60, 9], n: [60, 17], p: [60, 41], le: [64, 28], lh: [72, 38], re: [63, 28], rh: [71, 38], lk: [61, 55], lf: [62, 67], rk: [59, 55], rf: [59, 67], t: [4, 5], prop: 'chairR' })],
  heel_g: [mfP('sit'), mfP('sit', { lf: [66, 68], rf: [63, 68], t: [4, 4] })],
  sitstand: [mfP('sit', { le: [57, 38], lh: [66, 38], re: [55, 38], rh: [64, 38] }), mfP('stand', { h: [74, 13], n: [73, 21], p: [70, 45], le: [78, 30], lh: [86, 32], re: [76, 30], rh: [84, 32], lk: [74, 59], lf: [75, 72], rk: [72, 59], rf: [73, 72], prop: 'chair' })],
  sitstand_g: [mfP('sit'), mfP('sit', { lk: [66, 50], rk: [64, 50], m: [50, 40] })],
  wallpush: [mfP('stand', { h: [78, 17], n: [74, 24], p: [66, 46], le: [82, 26], lh: [92, 27], re: [81, 25], rh: [92, 26], lk: [63, 59], lf: [60, 72], rk: [62, 59], rf: [58, 72], prop: 'wall' }),
    mfP('stand', { h: [84, 18], n: [80, 25], p: [69, 46], le: [82, 34], lh: [92, 27], re: [81, 33], rh: [92, 26], lk: [64, 59], lf: [60, 72], rk: [63, 59], rf: [58, 72], prop: 'wall' })],
  wallpush_g: [mfP('sit', { le: [56, 38], lh: [63, 33], re: [54, 38], rh: [62, 33] }), mfP('sit', { le: [58, 36], lh: [64, 32], re: [56, 36], rh: [63, 32], m: [50, 39] })],
  bridge: [mfP('lie'), mfP('lie', { p: [54, 56], m: [40, 61] })],
  bridge_g: [mfP('lie'), mfP('lie', { p: [54, 66] })],
  deadbug: [mfP('lie', { le: [30, 56], lh: [32, 45], re: [31, 56], rh: [33, 45], lk: [62, 50], lf: [76, 52], rk: [61, 50], rf: [75, 52], t: [3, -3] }),
    mfP('lie', { le: [16, 62], lh: [6, 66], re: [31, 56], rh: [33, 45], lk: [70, 64], lf: [88, 66], rk: [61, 50], rf: [75, 52], t: [3, -3] })],
  deadbug_g: [mfP('lie'), mfP('lie', { le: [16, 66], lh: [6, 68] })],
  birddog: [mfP('fours'), mfP('fours', { le: [24, 49], lh: [12, 47], lk: [76, 52], lf: [92, 52], t: [3, 1] })],
  birddog_g: [mfP('lie'), mfP('lie', { lk: [72, 69], lf: [90, 69], t: [1, -5] })],
  clam: [mfP('lie', { h: [18, 64], n: [26, 66], p: [54, 67], le: [32, 58], lh: [24, 54], lk: [70, 60], lf: [56, 71], rk: [70, 63], rf: [56, 71], t: [-3, 0] }),
    mfP('lie', { h: [18, 64], n: [26, 66], p: [54, 67], le: [32, 58], lh: [24, 54], lk: [66, 47], lf: [56, 70], rk: [70, 63], rf: [56, 71], t: [-3, 0] })],
  catcow: [mfP('fours', { m: [51, 41], h: [29, 53] }), mfP('fours', { m: [51, 57], h: [27, 42] })],
  catcow_g: [mfP('sit', { m: [53, 39], h: [56, 26], n: [54, 32] }), mfP('sit', { m: [49, 40], h: [49, 20], n: [49, 28] })],
  child: [mfP('fours'), { h: [26, 68], n: [34, 66], m: [50, 60], p: [70, 62], le: [24, 70], lh: [12, 71], re: [25, 70], rh: [13, 71], lk: [56, 72], lf: [78, 72], rk: [57, 72], rf: [79, 72], t: [3, 0], prop: 'mat' }],
  child_g: [mfP('sit'), mfP('sit', { h: [66, 44], n: [61, 41], m: [56, 47], le: [62, 52], lh: [62, 63], re: [60, 52], rh: [60, 63] })],
  hams: [mfP('lie'), mfP('lie', { lk: [62, 42], lf: [64, 22], le: [44, 56], lh: [58, 48], re: [44, 57], rh: [58, 49], t: [3, -2] })],
  twist: [mfP('lie', { le: [22, 58], lh: [14, 52] }), mfP('lie', { h: [16, 61], le: [22, 58], lh: [14, 52], lk: [74, 64], lf: [84, 71], rk: [73, 66], rf: [82, 71] })],
  chest: [mfP('stand', { le: [58, 33], lh: [54, 44], re: [57, 33], rh: [53, 44] }), mfP('stand', { h: [62, 13], n: [62, 21], m: [63, 32], le: [55, 32], lh: [50, 42], re: [54, 32], rh: [49, 42] })],
  shake: [mfP('front', { le: [48, 30], lh: [40, 38], re: [72, 30], rh: [80, 38] }), mfP('front', { le: [49, 33], lh: [44, 46], re: [71, 33], rh: [76, 46] })],
};
const mfPts = (P, side) => { const k = P[side + 'k'], f = P[side + 'f'], t = P.t || [4, 0]; return { arm: [P.n, P[side + 'e'], P[side + 'h']], leg: [P.p, k, f, [f[0] + t[0], f[1] + t[1]]] }; };
const mfStr = L => L.map(p => p.join(',')).join(' ');
function mfProp(kind) {
  const c = 'stroke="#d6cbe8" stroke-width="3" stroke-linecap="round" fill="none"';
  if (kind === 'chair') return `<path d="M44 30v42M44 52h22M64 52v20" ${c}/>`;
  if (kind === 'chairR') return `<path d="M70 36h14M84 36v36M70 52h14M70 52v20" ${c}/>`;
  if (kind === 'wall') return `<path d="M94 8v66" stroke="#d6cbe8" stroke-width="4" stroke-linecap="round"/>`;
  if (kind === 'mat') return `<rect x="4" y="72" width="100" height="4" rx="2" fill="#ece4f6"/>`;
  return '';
}
// The drawing. still: only the end pose (for thumbnails and reduced motion).
function mvFig(id, gentle, still) {
  const P2 = MF[gentle && MF[id + '_g'] ? id + '_g' : id]; if (!P2) return '';
  const quiet = still || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [A, B] = P2, anim = (attr, a, b) => quiet ? '' : `<animate attributeName="${attr}" values="${a};${b};${a}" dur="3.6s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".45 0 .55 1;.45 0 .55 1"/>`;
  const S = still ? B : A, line = (a, b, col, w) => `<polyline points="${mfStr(a)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${anim('points', mfStr(a), mfStr(b))}</polyline>`;
  const spine = P => [P.n, P.m || [(P.n[0] + P.p[0]) / 2, (P.n[1] + P.p[1]) / 2], P.p];
  const fa = mfPts(S, 'r'), fb = mfPts(B, 'r'), na = mfPts(S, 'l'), nb = mfPts(B, 'l'), prop = A.prop || B.prop;
  const far = '#cbb8ef', near = '#6b3fc4';
  return `<svg class="mv-fig" viewBox="0 0 108 80" role="img" aria-label="Drawing of the exercise">
    <line x1="2" y1="76" x2="106" y2="76" stroke="#efe7f5" stroke-width="2"/>${mfProp(prop)}
    ${line(fa.leg, fb.leg, far, 5)}${line(fa.arm, fb.arm, far, 4.5)}${line(spine(S), spine(B), near, 6)}${line(na.leg, nb.leg, near, 5)}${line(na.arm, nb.arm, near, 4.5)}
    <circle cx="${S.h[0]}" cy="${S.h[1]}" r="6.5" fill="#fff" stroke="${near}" stroke-width="3">${anim('cx', S.h[0], B.h[0])}${anim('cy', S.h[1], B.h[1])}</circle></svg>`;
}
