'use strict';
/* ---------- Journey by subject ----------
   One Day / Week / Month / Year switch at the top. The overview shows one graph per subject, in the same
   order as Today. Tapping a subject opens all of its graphs at the same scale, so a month and a year can be
   compared side by side. */
const JR_SCALES = [['week', 'Week'], ['month', 'Month'], ['year', 'Year']];
const jrSubjects = () => [
  ['routine', '🌅', 'Routines'], ['sleep', '😴', 'Sleep & body'], ...(cycleActive() ? [['cycle', '🩸', 'Cycle']] : []), ['food', '🍽️', 'Food'], ['feel', '💭', 'Feelings'],
  ['move', '🏃', 'Move'], ...(cb && cb.days && (state.settings.parts || {}).craft !== false ? [['craft', '🎨', 'Craft']] : []), ['moments', '✨', 'Moments'],
];
function jrAt() { if (!(ui.jrAt instanceof Date)) ui.jrAt = today(); return ui.jrAt; }
function jrScaleOf() { if (!JR_SCALES.some(x => x[0] === ui.jrScale)) ui.jrScale = 'month'; return ui.jrScale; }
// The days in the chosen period, and how they are grouped for the graphs (one group per bar).
// The year's charts start at the first month with anything logged, so a first year isn't mostly empty months.
function jrYearStart(y) {
  const first = memo('jr-first', () => Object.keys(state.days).sort()[0] || null);
  const m = first && +first.slice(0, 4) === y ? Math.min(+first.slice(5, 7) - 1, 9) : 0; // keep at least 3 months
  return new Date(y, m, 1);
}
// A week that has only just begun (fewer than 2 days with anything logged) opens on last week,
// until you choose a week yourself with ‹ › or Back to now.
function jrWeekAuto() {
  if (ui.jrPicked || jrScaleOf() !== 'week' || keyOf(mondayOf(jrAt())) !== keyOf(mondayOf(today()))) return false;
  const mon = mondayOf(today()), tk = keyOf(today()); let n = 0;
  for (let i = 0; i < 7; i++) { const k = keyOf(addDays(mon, i)); if (k <= tk && hasData(state.days[k] || {})) n++; }
  return n < 2;
}
function jrPeriod() { return jrPeriodFor(jrScaleOf(), jrWeekAuto() ? addDays(mondayOf(today()), -7) : jrAt()); }
function jrPeriodFor(sc, at) {
  const tk = keyOf(today());
  let start, n;
  if (sc === 'day') { start = at; n = 1; }
  else if (sc === 'week') { start = mondayOf(at); n = 7; }
  else if (sc === 'month') { start = new Date(at.getFullYear(), at.getMonth(), 1); n = new Date(at.getFullYear(), at.getMonth() + 1, 0).getDate(); }
  else { start = at.__full ? new Date(at.getFullYear(), 0, 1) : jrYearStart(at.getFullYear()); n = Math.round((new Date(at.getFullYear(), 11, 31) - start) / 864e5) + 1; }
  const keys = Array.from({ length: n }, (_, i) => keyOf(addDays(start, i)));
  const past = keys.filter(k => k <= tk);
  let groups;
  if (sc === 'year') groups = Array.from({ length: 12 }, (_, m) => m).filter(m => m >= start.getMonth()).map(m => ({ l: dfmt(new Date(at.getFullYear(), m, 1), { month: 'narrow' }), keys: past.filter(k => +k.slice(5, 7) === m + 1), fut: `${at.getFullYear()}-${pad(m + 1)}` > tk.slice(0, 7) }));
  else groups = keys.map((k, i) => ({ l: sc === 'week' ? dfmt(parseKey(k), { weekday: 'narrow' }) : (i === 0 || (i + 1) % 5 === 0 ? String(i + 1) : ''), keys: k <= tk ? [k] : [], fut: k > tk, k }));
  return { sc, at, keys, past, groups, y: at.getFullYear(), mk: keyOf(at).slice(0, 7), mon: mondayOf(at) };
}
function jrLabel(P) {
  if (P.sc === 'day') return [keyOf(P.at) === keyOf(today()) ? 'Today' : dfmt(P.at, { weekday: 'long' }), dfmt(P.at, { day: 'numeric', month: 'long', year: 'numeric' })];
  if (P.sc === 'week') return [keyOf(P.mon) === keyOf(mondayOf(today())) ? 'This week' : 'Week of ' + dfmt(P.mon, { day: 'numeric', month: 'short' }), `${dfmt(P.mon, { day: 'numeric', month: 'short' })} – ${dfmt(addDays(P.mon, 6), { day: 'numeric', month: 'short' })}`];
  if (P.sc === 'month') return [dfmt(P.at, { month: 'long', year: 'numeric' }), 'your month'];
  return [String(P.y), 'your year'];
}
function jrStep(d) {
  const sc = jrScaleOf(), at = jrPeriod().at; ui.jrPicked = true;
  let nx = sc === 'day' ? addDays(at, d) : sc === 'week' ? addDays(at, 7 * d) : sc === 'month' ? new Date(at.getFullYear(), at.getMonth() + d, 1) : new Date(at.getFullYear() + d, 0, 1);
  if (nx > today()) nx = today();
  ui.jrAt = nx;
}
function jrIsCurrent(P) { const t = today(); return P.sc === 'day' ? keyOf(P.at) === keyOf(t) : P.sc === 'week' ? keyOf(P.mon) === keyOf(mondayOf(t)) : P.sc === 'month' ? P.mk === keyOf(t).slice(0, 7) : P.y === t.getFullYear(); }

/* ---- small shared drawings ---- */
// Bars, one per group. vals: number or null per group.
// Bars per day or month. Nothing to show in the whole period gives '' instead of an empty chart.
function jrBars(P, vals, max, col, h = 46, fmtV) {
  if (!vals.some(v => v)) return '';
  const n = vals.length, W = 300, bw = W / n, top = Math.max(max, ...vals.filter(v => v != null), 0.0001);
  const bars = vals.map((v, i) => v == null || !v ? `<rect x="${(i * bw + bw * .15).toFixed(1)}" y="${h - 2}" width="${(bw * .7).toFixed(1)}" height="2" rx="1" style="fill:var(--surface-2)"/>`
    : `<rect x="${(i * bw + bw * .15).toFixed(1)}" y="${(h - Math.max(2, v / top * (h - 2))).toFixed(1)}" width="${(bw * .7).toFixed(1)}" height="${Math.max(2, v / top * (h - 2)).toFixed(1)}" rx="${Math.min(3, bw * .3).toFixed(1)}" style="fill:${col}"><title>${esc(P.groups[i].l || P.groups[i].k || '')}: ${esc(fmtV ? fmtV(v) : String(Math.round(v * 10) / 10))}</title></rect>`).join('');
  const labs = P.groups.map((g, i) => g.l ? `<text x="${(i * bw + bw / 2).toFixed(1)}" y="${h + 9}" text-anchor="middle" class="ch-lab ch-sm">${esc(g.l)}</text>` : '').join('');
  return `<svg class="jr-svg" viewBox="0 0 ${W} ${h + 11}" role="img">${bars}${labs}</svg>`;
}
// A chart card. Without data it says so in one line, or (hide) leaves the card out.
const jrCard = (head, bars, hide) => bars ? `<section class="card chart"><h2>${head}</h2>${bars}</section>` : hide ? '' : `<section class="card chart"><h2>${head}</h2><p class="muted" style="margin:0">Nothing logged in this period yet.</p></section>`;
// Per group: average of f(day) over days where f gives a number.
const jrAvg = (P, f) => P.groups.map(g => { const v = g.keys.map(k => f(state.days[k] || {}, k)).filter(x => x != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; });
const jrSum = (P, f) => P.groups.map(g => g.keys.length ? g.keys.reduce((a, k) => a + (f(state.days[k] || {}, k) || 0), 0) : null);
// Feelings in a period: every named feeling, with its time of day.
function jrFeelings(P) {
  const out = [];
  for (const k of P.past) { const d = state.days[k] || {};
    for (const c of d.checkins || []) for (const w of c.emotions || []) if (EMO[w]) out.push({ k, w, q: EMO[w], at: c.at });
    for (const e of [...eatsOf(d), ...(d.pauses || [])]) for (const w of e.moods || []) if (EMO[w]) out.push({ k, w, q: EMO[w], at: e.at }); }
  return out;
}
// Mood stream: one ribbon per mood colour. Day: by time of day; week and month: per day; year: per week.
function jrStream(P, h = 60) {
  const F = jrFeelings(P); if (!F.length || !window.d3) return '';
  let buckets, labs;
  if (P.sc === 'day') { buckets = Array.from({ length: 9 }, (_, i) => F.filter(x => { const m = toMin(x.at); return m != null && Math.min(8, Math.max(0, Math.floor((m - 360) / 120))) === i; })); labs = ['06', '', '10', '', '14', '', '18', '', '22']; }
  else if (P.sc === 'year') { const j1 = parseKey(P.keys[0]); const nW = Math.floor(kDiff(keyOf(j1), P.y === today().getFullYear() ? keyOf(today()) : P.keys[P.keys.length - 1]) / 7) + 1; buckets = Array.from({ length: nW }, (_, i) => F.filter(x => Math.floor(kDiff(keyOf(j1), x.k) / 7) === i)); labs = buckets.map((_, i) => i % (nW > 26 ? 9 : 4) === 0 ? dfmt(addDays(j1, i * 7), { month: 'narrow' }) : ''); }
  else { buckets = P.keys.map(k => F.filter(x => x.k === k)); labs = P.groups.map(g => g.l); }
  const data = buckets.map(b => Object.fromEntries(QUADS.map(q => [q[0], b.filter(x => x.q === q[0]).length])));
  if (data.length < 2) data.push(data[0]);
  const st = d3.stack().keys(QUADS.map(q => q[0])).offset(d3.stackOffsetSilhouette)(data), W = 300;
  const mx = Math.max(1, d3.max(st, l => d3.max(l, d => Math.max(Math.abs(d[0]), Math.abs(d[1])))));
  const x = d3.scaleLinear().domain([0, data.length - 1]).range([0, W]), y = d3.scaleLinear().domain([-mx, mx]).range([h - 2, 2]);
  const area = d3.area().curve(d3.curveBasis).x((d, i) => x(i)).y0(d => y(d[0])).y1(d => y(d[1]));
  const paths = st.map(l => `<path d="${area(l)}" style="fill:${QUAD[l.key][2]}" opacity=".92"><title>${esc(QUAD[l.key][1])}</title></path>`).join('');
  const lt = labs.map((l, i) => l ? `<text x="${Math.min(W - 6, Math.max(6, x(i))).toFixed(1)}" y="${h + 9}" text-anchor="middle" class="ch-lab ch-sm">${esc(l)}</text>` : '').join('');
  return `<svg class="jr-svg" viewBox="0 0 ${W} ${h + 11}" role="img" aria-label="Moods through the ${P.sc}">${paths}${lt}</svg>`;
}
function jrRanked(P) {
  const F = jrFeelings(P); if (!F.length) return '<p class="muted">No feelings named in this period yet.</p>';
  const qc = Object.fromEntries(QUADS.map(q => [q[0], F.filter(x => x.q === q[0]).length]));
  const split = `<div class="jr-split">${QUADS.map(q => qc[q[0]] ? `<i style="flex:${qc[q[0]]};background:${q[2]}" title="${esc(q[1])}">${qc[q[0]] / F.length >= .12 ? Math.round(qc[q[0]] / F.length * 100) + '%' : ''}</i>` : '').join('')}</div>`;
  const cnt = {}; F.forEach(x => { cnt[x.w] = (cnt[x.w] || 0) + 1; });
  const top = Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 8), mx = top[0][1];
  return split + `<div class="jr-rank">${top.map(([w, n]) => `<div><span>${esc(emoLabel(w))}</span><i style="width:${Math.max(4, n / mx * 100)}%;background:${emoColor(w)}"></i><small>${n}×</small></div>`).join('')}</div>`;
}
const QUAD_LG = () => `<div class="ylegend ch-legend">${QUADS.map(q => `<span><i style="background:${q[2]}"></i>${esc(q[1].toLowerCase())}</span>`).join('')}</div>`;

/* ---- per subject: summary line, overview graph, and every graph for the subject page ---- */
const sleepH = d => d.sleep && d.sleep.h ? d.sleep.h : null;
const fogOf = d => { const g = d.gp || {}, m = Math.max(g.fogAM || 0, g.fogPM || 0); return m || null; };
const mealsFrac = d => { const ms = state.settings.meals.filter(m => m.on); if (!hasData(d) || !ms.length) return null; return ms.filter(m => d.meals && d.meals[m.id]).length / ms.length; };
const moveMins = d => (d.moves || []).length ? Math.max(5, (d.moves || []).reduce((a, m) => a + (m.mins || 0), 0)) : 0;
const craftedOn = (d, k) => ((cbDay(k) || {}).projects || []).length ? 1 : 0;
const momentsN = d => (d.pauses || []).length + (d.resets || []).length;
const meanOf = a => { const v = a.filter(x => x != null); return v.length ? v.reduce((p, q) => p + q, 0) / v.length : null; };
function cyStrip(P) {
  const ks = P.keys, W = 300, bw = W / ks.length, tk = keyOf(today());
  return `<svg class="jr-svg" viewBox="0 0 ${W} 22" role="img">${ks.map((k, i) => { const d = state.days[k] || {}, ci = k <= tk ? cyInfo(k) : null, p = d.period || 0;
    const c = p ? ['', '#f3a6c4', '#e64980', '#a61e4d'][p] : ci && ci.n ? PH[ci.phase].c : 'var(--surface-2)';
    return `<rect x="${(i * bw).toFixed(2)}" y="2" width="${Math.max(.6, bw - (bw > 4 ? 1 : 0)).toFixed(2)}" height="16" rx="${bw > 4 ? 2 : 0}" style="fill:${c};opacity:${p ? 1 : ci && ci.n ? .55 : 1}"/>`; }).join('')}</svg>`;
}
// On the Feelings page the four colours are explained once, at the top; the cards below leave their legend out.
let jrOneLegend = false;
// A chart card as a fold, closed until you open it: its title stays visible.
function jrFoldCard(id, html) {
  const m = html.match(/^<section class="card[^"]*"><h2>([\s\S]*?)<\/h2>([\s\S]*)<\/section>\s*$/);
  if (!m) return html;
  const sm = m[1].match(/<small>([\s\S]*?)<\/small>/);
  return fold(id, m[1].replace(/\s*<small>[\s\S]*?<\/small>/, ''), sm ? sm[1] : '', m[2], false);
}
// The period before this one, and a neutral line comparing the two. Never better or worse, just more, less or the same.
function jrPrevOf(P) {
  const at = P.sc === 'week' ? addDays(P.mon, -7) : P.sc === 'month' ? new Date(P.at.getFullYear(), P.at.getMonth() - 1, 1) : Object.assign(new Date(P.y - 1, 0, 1), { __full: true });
  return jrPeriodFor(P.sc, at);
}
const jrPrevName = P => P.sc === 'week' ? 'last week' : P.sc === 'month' ? dfmt(new Date(P.at.getFullYear(), P.at.getMonth() - 1, 1), { month: 'long' }) : String(P.y - 1);
// f(day, key) → number or null; avg: per day with a value; per: per day in the period that has passed.
function jrCmp(P, f, opt) {
  const Q = jrPrevOf(P), val = X => { const v = X.past.map(k => f(state.days[k] || {}, k)); if (opt.per) return X.past.length ? v.reduce((a, b) => a + (b || 0), 0) / X.past.length : null; return meanOf(v); };
  const a = val(P), b = val(Q); if (a == null || b == null || !Q.past.some(k => hasData(state.days[k] || {}))) return '';
  const d = a - b, nm = jrPrevName(P);
  if (Math.abs(d) < opt.same) return `about the same as ${nm}`;
  return `${opt.fmt(Math.abs(d))} ${d > 0 ? 'more' : 'less'} than ${nm}`;
}
const spoonsOfDay = d => d.spoons > 0 ? d.spoons : null;
// Kinds of moving, for the coloured bars.
const MV_KINDS = [['walk', '🚶 walks', '#2f8f9d'], ['bike', '🚲 bike', '#5b8fd6'], ['gym', '🏋️ eGym & sport', '#7a3fd1'], ['home', '🏠 home sessions', '#e3ad2f'], ['boost', '⚡ boosts', '#f0a3bd'], ['other', '✨ other', '#9aa5a0']];
const mvKindOf = m => m.type === 'walk' ? 'walk' : m.type === 'bike' ? 'bike' : m.type === 'sport' ? 'gym' : m.type === 'home' ? (/boost/i.test(m.label) ? 'boost' : 'home') : 'other';
function jrMoveStack(P, h) {
  const per = P.groups.map(g => { const o = {}; for (const k of g.keys) for (const m of (state.days[k] || {}).moves || []) { const kd = mvKindOf(m); o[kd] = (o[kd] || 0) + Math.max(5, m.mins || 0); } return o; });
  const tot = per.map(o => Object.values(o).reduce((a, b) => a + b, 0)); if (!tot.some(v => v)) return '';
  const n = per.length, W = 300, bw = W / n, top = Math.max(60, ...tot);
  let bars = '';
  per.forEach((o, i) => { let y = h; if (!tot[i]) { bars += `<rect x="${(i * bw + bw * .15).toFixed(1)}" y="${h - 2}" width="${(bw * .7).toFixed(1)}" height="2" rx="1" style="fill:var(--surface-2)"/>`; return; }
    for (const [kd, , col] of MV_KINDS) if (o[kd]) { const hh = Math.max(1.5, o[kd] / top * (h - 2)); y -= hh; bars += `<rect x="${(i * bw + bw * .15).toFixed(1)}" y="${y.toFixed(1)}" width="${(bw * .7).toFixed(1)}" height="${hh.toFixed(1)}" style="fill:${col}"><title>${esc(P.groups[i].l || P.groups[i].k || '')}: ${Math.round(o[kd])} min ${esc(kd)}</title></rect>`; } });
  const labs = P.groups.map((g, i) => g.l ? `<text x="${(i * bw + bw / 2).toFixed(1)}" y="${h + 9}" text-anchor="middle" class="ch-lab ch-sm">${esc(g.l)}</text>` : '').join('');
  return `<svg class="jr-svg" viewBox="0 0 ${W} ${h + 11}" role="img" aria-label="Minutes moving, by kind">${bars}${labs}</svg>`;
}
function jrMoveKinds(P) {
  const c = {}; for (const k of P.past) for (const m of (state.days[k] || {}).moves || []) { const kd = mvKindOf(m); c[kd] = (c[kd] || 0) + 1; }
  return MV_KINDS.filter(x => c[x[0]]).map(([kd, l]) => `${l.split(' ')[0]} ${c[kd]}×`).join(' · ');
}
const MV_LG = P => { const seen = new Set(); for (const k of P.past) for (const m of (state.days[k] || {}).moves || []) seen.add(mvKindOf(m)); return `<div class="ylegend ch-legend">${MV_KINDS.filter(x => seen.has(x[0])).map(([, l, c]) => `<span><i style="background:${c}"></i>${esc(l)}</span>`).join('')}</div>`; };
// Food: regular meals (all but at most one of your planned meals) and good things.
const mealsN = d => { const ms = state.settings.meals.filter(m => m.on); return hasData(d) && ms.length ? ms.filter(m => d.meals && d.meals[m.id]).length : null; };
const goodN = d => (d.adds || []).length;
// Per planned meal: on how many days you had it and around what time (the middle time), most regular first.
function mealTimes(P) {
  const of = P.past.filter(k => hasData(state.days[k] || {})).length;
  return state.settings.meals.filter(m => m.on).map(m => { const ts = P.past.map(k => { const e = ((state.days[k] || {}).meals || {})[m.id]; return e && isHM(e.at) ? toMin(e.at) : e ? -1 : null; }).filter(x => x != null);
    const tt = ts.filter(x => x >= 0).sort((a, b) => a - b), md = tt.length ? tt[Math.floor(tt.length / 2)] : null, r = md == null ? null : Math.round(md / 5) * 5;
    return { m, n: ts.length, of, md, at: r == null ? '' : `${pad(Math.floor(r / 60) % 24)}:${pad(r % 60)}` }; }).filter(x => x.n).sort((a, b) => b.n - a.n);
}
function mealTimesCard(P) {
  const rows = mealTimes(P).map(x => `<li><span>${x.m.ico}</span><span><b>${esc(x.m.name)}</b> on ${x.n} of ${plural(x.of, 'day')}${x.md != null ? `, around ${x.at}` : ''}</span></li>`).join('');
  return rows ? `<section class="card"><h2>🕒 Your meal times <small>a rhythm, not a rule</small></h2><ul class="ins">${rows}</ul></section>` : '';
}
const JR = {
  sleep: {
    sum: P => { const h = meanOf(P.past.map(k => sleepH(state.days[k] || {}))), f = meanOf(P.past.map(k => fogOf(state.days[k] || {})));
      const sp = meanOf(P.past.map(k => spoonsOfDay(state.days[k] || {})));
      return [h ? `${fmtH(Math.round(h * 2) / 2)} a night` : 'no nights logged', sp ? `🥄 ${sp.toFixed(1)} spoons` : '', f ? `brain fog ${f.toFixed(1)}` : ''].filter(Boolean).join(' · '); },
    cmp: P => jrCmp(P, sleepH, { same: 0.25, fmt: v => fmtH(Math.max(0.5, Math.round(v * 2) / 2)) }),
    mini: P => P.sc === 'day' ? '' : jrBars(P, jrAvg(P, sleepH), 9, 'var(--calm)', 40, v => fmtH(Math.round(v * 2) / 2)),
    page: P => {
      let h = '';
      if (P.sc === 'day') { const k = keyOf(P.at), d = state.days[k] || {}; h += `<section class="card"><h2>😴 That night</h2><p>${esc(sleepSummary(d.sleep))}</p>${gpLine(k, d)}<button class="btn sm" data-act="goto-day" data-k="${k}">Open this day</button></section>`; }
      else h += jrCard(`😴 Sleep <small>hours a night</small>`, jrBars(P, jrAvg(P, sleepH), 9, 'var(--calm)', 70, v => fmtH(Math.round(v * 2) / 2)))
        + jrCard(`🥄 Energy <small>spoons, 1 to 5</small>`, jrBars(P, jrAvg(P, spoonsOfDay), 5, '#e3ad2f', 50, v => v.toFixed(1) + ' spoons'), true)
        + jrCard(`🌫️ Brain fog <small>1 to 5, lower is clearer</small>`, jrBars(P, jrAvg(P, fogOf), 5, '#8a7f86', 50, v => v.toFixed(1)), true)
        + jrCard(`💫 Dizzy standing up <small>0 to 3</small>`, jrBars(P, jrAvg(P, d => gpDizzy(d.gp)), 3, '#5b8fd6', 40, v => v.toFixed(1)), true);
      if (P.sc === 'month') h += sleepBandCard(P.mk) + monthBlocksCard(P.mk, 'sleep');
      if (P.sc === 'year') h += yearBlocksCard(P.y, 'sleep');
      if (gpActive()) h += '<section class="card gp-jr"><h2>🩺 For my GP</h2><p class="hint" style="margin:0 0 8px">Your body notes, sleep, eating, feelings, movement and crafting, ready to show or print.</p><div class="act-row"><button class="btn sm primary" data-act="gp-sum">Ready for my appointment' + ((state.gpQs || []).length ? ' · ' + state.gpQs.length + ' ❓' : '') + '</button><button class="btn sm" data-act="gp-open">Note today</button></div></section>';
      return h;
    },
  },
  cycle: {
    sum: P => { if (P.sc === 'day' || P.sc === 'week') { const ci = cyInfo(P.sc === 'day' ? keyOf(P.at) : P.past[P.past.length - 1] || keyOf(P.at)); return ci.n ? `day ${ci.n} · ${PH[ci.phase].name.toLowerCase()}` : 'tap on bleeding days'; }
      const ci = cyInfo(), n = ci.starts.filter(s => P.keys[0] <= s && s <= P.keys[P.keys.length - 1]).length; return n ? `${plural(n, 'period')} started · cycle about ${ci.L} days` : 'no period started in this time'; },
    mini: P => P.sc === 'day' ? '' : cyStrip(P),
    page: P => {
      let h = '';
      if (P.sc === 'month') h += cycleMonthCard(P.mk) || '';
      if (P.sc === 'year') h += cycleRowsCard(P.y) + cycleHeatCard(P.y);
      if (P.sc === 'week' || P.sc === 'day') h += `<section class="card chart"><h2>🩸 ${P.sc === 'day' ? 'Cycle that day' : 'Cycle this week'}</h2>${cyStrip(P)}</section>`;
      return h + (P.sc !== 'year' ? '' : '') + renderCycle();
    },
  },
  food: {
    sum: P => { const g = P.past.reduce((a, k) => a + goodN(state.days[k] || {}), 0), top = mealTimes(P)[0];
      return top ? [`${top.m.name.toLowerCase()} on ${top.n} of ${plural(top.of, 'day')}${top.md != null ? `, around ${top.at}` : ''}`, g ? `🌱 ${g} good ${g === 1 ? 'thing' : 'things'}` : ''].filter(Boolean).join(' · ') : 'no meals logged'; },
    cmp: P => jrCmp(P, mealsN, { same: 0.35, fmt: v => `${v < 1.5 ? 'a meal' : Math.round(v) + ' meals'} a day` }),
    mini: P => P.sc === 'day' ? '' : jrBars(P, jrAvg(P, mealsN), state.settings.meals.filter(m => m.on).length, 'var(--accent)', 40, v => `${v.toFixed(1)} meals`),
    page: P => {
      let h = '';
      if (P.sc === 'day') { const k = keyOf(P.at), d = state.days[k] || {}; h += `<section class="card"><h2>🍽️ What you ate</h2>${eatsOf(d).length ? `<ul class="ins">${activeMeals(d).filter(m => d.meals && d.meals[m.id]).map(m => `<li><span>${m.ico}</span><span><b>${esc(m.name)}</b> ${eatSummary(d.meals[m.id])}</span></li>`).join('')}${(d.extra || []).map(e => `<li><span>🍪</span><span><b>In between</b> ${eatSummary(e)}</span></li>`).join('')}</ul>` : '<p class="muted">Nothing logged.</p>'}<button class="btn sm" data-act="goto-day" data-k="${k}">Open this day</button></section>`; }
      else h += jrCard(`🍽️ Meals a day <small>of your ${state.settings.meals.filter(m => m.on).length} planned</small>`, jrBars(P, jrAvg(P, mealsN), state.settings.meals.filter(m => m.on).length, 'var(--accent)', 60, v => `${v.toFixed(1)} meals`)) + mealTimesCard(P)
        + jrCard(`🌱 Good things <small>what you added</small>`, jrBars(P, jrSum(P, goodN), 3, '#4fa877', 44, v => String(Math.round(v))), true);
      if (P.sc === 'month') h += mealClockCard(P.mk) + monthBlocksCard(P.mk, 'meals');
      if (P.sc === 'year') h += yearBlocksCard(P.y, 'meals');
      return h;
    },
  },
  feel: {
    sum: P => { const F = jrFeelings(P); if (!F.length) return 'no feelings named yet'; const c = {}; F.forEach(x => { c[x.w] = (c[x.w] || 0) + 1; }); return 'mostly ' + Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 2).map(x => emoLabel(x[0])).join(', ') + ` · ${F.length} named`; },
    mini: P => jrStream(P, 34),
    page: P => {
      let h = `<section class="card chart"><h2>🌈 Mood stream <small>${P.sc === 'day' ? 'through the day' : P.sc === 'year' ? 'week by week' : 'day by day'}</small></h2>${jrStream(P, 90) || '<p class="muted">No feelings named in this period yet.</p>'}${QUAD_LG()}</section>`;
      h += `<section class="card"><h2>💭 Feelings you named</h2>${jrRanked(P)}</section>`;
      jrOneLegend = true;
      try {
        if (P.sc === 'month') h += monthBlocksCard(P.mk, 'mood') + patternsSection();
        if (P.sc === 'year') h += yearBlocksCard(P.y, 'mood') + jrFoldCard('jrweb', patternSection(P.y)) + jrFoldCard('jrspiral', spiralSection(P.y));
      } finally { jrOneLegend = false; }
      return h;
    },
  },
  move: {
    sum: P => { const ds = P.past.filter(k => (state.days[k] || {}).moves && state.days[k].moves.length), m = P.past.reduce((a, k) => a + ((state.days[k] || {}).moves || []).reduce((b, x) => b + (x.mins || 0), 0), 0); return ds.length ? `${plural(ds.length, 'day')} moving${m ? ` · ${m >= 120 ? fmt(Math.round(m / 60)) + ' hours' : m + ' min'}` : ''}` : 'nothing logged yet'; },
    cmp: P => jrCmp(P, d => (d.moves || []).reduce((a, m) => a + (m.mins || 0), 0), { per: true, same: 4, fmt: v => `${Math.max(5, Math.round(v / 5) * 5)} min a day` }),
    mini: P => P.sc === 'day' ? '' : jrMoveStack(P, 40),
    page: P => {
      let h = '';
      if (P.sc === 'day') { const k = keyOf(P.at), d = state.days[k] || {}; h += `<section class="card"><h2>🏃 Moving</h2>${(d.moves || []).length ? `<ul class="ins">${d.moves.map(m => `<li><span>${m.type === 'walk' ? '🚶' : '🏃'}</span><span>${esc(m.label)}${m.mins ? ` · ${m.mins} min` : ''}</span></li>`).join('')}</ul>` : '<p class="muted">Nothing logged. Rest days count too.</p>'}</section>`; }
      else { const kinds = jrMoveKinds(P), st = jrMoveStack(P, 60); h += st ? `<section class="card chart"><h2>🏃 Minutes moving <small>by kind</small></h2>${st}${MV_LG(P)}${kinds ? `<p class="hint" style="margin:6px 0 0">${esc(kinds)}. Every kind counts, boosts too.</p>` : ''}</section>` : jrCard('🏃 Minutes moving', ''); }
      if (P.sc === 'month') h += monthBlocksCard(P.mk, 'move');
      if (P.sc === 'year') h += yearBlocksCard(P.y, 'move');
      return h + '<button class="btn block" data-act="nav" data-view="move">Small steps, bingo and weight</button>';
    },
  },
  craft: {
    sum: P => { const n = P.past.filter(k => craftedOn({}, k)).length; return n ? `${plural(n, 'day')} crafting` : 'no crafting yet'; },
    cmp: P => jrCmp(P, craftedOn, { per: true, same: 0.08, fmt: v => v * 7 >= 1 ? `${Math.round(v * 7)} ${Math.round(v * 7) === 1 ? 'day' : 'days'} a week` : 'a little' }),
    mini: P => P.sc === 'day' ? '' : jrBars(P, jrSum(P, craftedOn), 1, '#b8466e', 40, v => plural(Math.round(v), 'day')),
    page: P => {
      let h = P.sc === 'day' ? craftCard(keyOf(P.at)) : jrCard(`🎨 Days crafting`, jrBars(P, jrSum(P, craftedOn), 1, '#b8466e', 60, v => plural(Math.round(v), 'day')));
      if (P.sc === 'month') h += monthBlocksCard(P.mk, 'craft');
      if (P.sc === 'year') h += craftStreamCard(P.y) + yearBlocksCard(P.y, 'craft');
      return h + '<button class="btn block" data-act="go-craft">Open Craft</button>';
    },
  },
  moments: {
    sum: P => { const p = P.past.reduce((a, k) => a + ((state.days[k] || {}).pauses || []).length, 0), r = P.past.reduce((a, k) => a + ((state.days[k] || {}).resets || []).length, 0); return [p ? plural(p, 'pause') : '', r ? plural(r, 'kind reset') : ''].filter(Boolean).join(' · ') || 'no pauses or resets'; },
    mini: P => P.sc === 'day' ? '' : jrBars(P, jrSum(P, momentsN), 2, '#5b8fd6', 34, v => String(Math.round(v))),
    page: P => {
      let h = P.sc === 'day' ? momentsCard(state.days[keyOf(P.at)] || {}) : jrCard(`🌊 Pauses and kind resets`, jrBars(P, jrSum(P, momentsN), 2, '#5b8fd6', 50, v => String(Math.round(v))));
      h += urgeWavesCard(P.past);
      return h;
    },
  },
};
function renderJourneyNew() {
  const P = jrPeriod(), [t1, t2] = jrLabel(P), cur = jrIsCurrent(P);
  const subs = jrSubjects(); if (ui.jrSubj && !subs.some(s => s[0] === ui.jrSubj)) ui.jrSubj = null;
  let h = `<div class="jr-tabs" role="tablist">${JR_SCALES.map(([id, l]) => `<button role="tab" class="jr-tab ${id === P.sc ? 'on' : ''}" aria-selected="${id === P.sc}" data-act="jr-scale" data-v="${id}">${l}</button>`).join('')}</div>`;
  h += `<div class="periodbar"><button class="navbtn" data-act="jr-step" data-d="-1" aria-label="Earlier">‹</button><div class="period-label"><strong>${esc(t1)}</strong><small>${esc(t2)}</small></div><button class="navbtn" data-act="jr-step" data-d="1" aria-label="Later" ${cur ? 'disabled' : ''}>›</button></div>`;
  if (!cur) h += `<button class="jump" data-act="jr-now">Back to now</button>`;
  if (ui.jrSubj) {
    const s = subs.find(x => x[0] === ui.jrSubj);
    h += `<div class="jr-subhead"><button class="navbtn" data-act="jr-subj" data-v="" aria-label="All subjects">‹</button><span>${s[1]}</span><b>${esc(s[2])}</b><small>${esc(JR[s[0]].sum(P))}</small></div>`;
    return h + `<div class="jr-part">${JR[s[0]].page(P)}</div>`;
  }
  // Topics with nothing in this period share one line at the bottom; each name still opens its page.
  const JR_EMPTY = /^(no |nothing |tap on bleeding|tick what you did)/, empty = subs.filter(([id]) => JR_EMPTY.test(JR[id].sum(P)));
  if (jrWeekAuto()) h += `<p class="hint jr-auto">This week has only just started, so this is last week.</p>`;
  h += subs.filter(x => !empty.includes(x)).map(([id, ic, name]) => { const g = JR[id].mini(P);
    return `<button class="card jr-subj" data-act="jr-subj" data-v="${id}"><span class="jr-st"><span class="jr-ic">${ic}</span><span class="jr-tt"><b>${esc(name)}</b><small>${esc(JR[id].sum(P))}</small>${(c => c ? `<small class="jr-cmp">${esc(c)}</small>` : '')(JR[id].cmp ? JR[id].cmp(P) : '')}</span><span class="dsf-a">›</span></span>${g ? `<span class="jr-g">${g}</span>` : ''}</button>`; }).join('');
  if (empty.length) h += `<section class="card jr-empty"><small>Nothing yet${P.sc === 'day' ? ' this day' : ` this ${P.sc}`}:</small>${empty.map(([id, ic, name]) => `<button class="chip" data-act="jr-subj" data-v="${id}">${ic} ${esc(name)}</button>`).join('')}</section>`;
  if ((P.sc === 'month' || P.sc === 'year') && patternFinds().list.length) h += patternFinderCard();
  if (P.sc === 'week') {
    const sun = addDays(P.mon, 6), tk = keyOf(today()), ins = insights(keyOf(sun) < tk ? keyOf(sun) : tk), wk = state.weeks[keyOf(P.mon)] || {};
    ui.weekOf = P.mon;
    // One patterns card: this week's notes (last 4 weeks) and what tends to go together (90 days).
    const pf = patternFinds(), il = ins.need ? [] : ins.list.filter(w => !/^No clear patterns yet/.test(w[1]));
    const items = [...il.map(w => [w[0], w[1], '']), ...pf.list.map(x => [x.good ? '🌱' : '🌧️', x.text, x.good ? 'good' : ''])];
    if (items.length) h += `<section class="card nx-pf"><h2>🔎 Your patterns <small>last 4 weeks · 90 days</small></h2>${items.length ? `<ul class="ins">${items.map(([e, t, c]) => `<li class="${c}"><span aria-hidden="true">${e}</span><span>${esc(t)}</span></li>`).join('')}</ul><p class="hint" style="margin:6px 0 0">Things that came together in your notes, not causes.</p>`
      : `<p class="muted" style="margin:0">${ins.need ? `Patterns show up after about a week of noticing. ${plural(ins.need, 'more day')} with check-ins to go.` : 'No clear patterns yet. Keep noticing; they usually show up after a few weeks.'}</p>`}</section>`;
    // The reflection is a fold; it opens by itself on Sundays.
    h += fold('jrrefl', '✍️ Reflection', wk.helped || wk.tryNext ? 'written' : 'not written yet', `<div class="field"><label for="wk-helped">What helped this week?</label><textarea class="input" id="wk-helped" data-week="helped" placeholder="Even small things count">${esc(wk.helped || '')}</textarea></div>
    <div class="field" style="margin-bottom:0"><label for="wk-try">What would you like to try next week?</label><textarea class="input" id="wk-try" data-week="tryNext" placeholder="One small, kind experiment">${esc(wk.tryNext || '')}</textarea></div>`, today().getDay() === 0);
  }
  return h;
}
