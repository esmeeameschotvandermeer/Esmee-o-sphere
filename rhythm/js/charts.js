'use strict';
/* ---------- d3 charts in Journey: nights, meal clock, cycle ring, mood stream, movement calendar ----------
   Each chart is built as an SVG string with d3 scales and shapes, so it fits in the normal render.
   Until d3 has loaded (a moment after start) a quiet placeholder shows, and the page redraws itself. */
const chartWait = t => `<section class="card"><h2>${t}</h2><p class="muted">Drawing…</p></section>`;
const median = a => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
const hhmm = m => { m = ((Math.round(m) % 1440) + 1440) % 1440; return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`; };
const daysInMonth = mk => { const [y, m] = mk.split('-').map(Number); return new Date(y, m, 0).getDate(); };

// 1. Sleep as a band: one bar per night, from bedtime to waking, with the awake time cut out.
function sleepBandCard(mk) {
  const T = '🌙 Your nights';
  if (!window.d3) return chartWait(T);
  return memo('sb' + mk, () => {
    const n = daysInMonth(mk), rows = [];
    for (let i = 1; i <= n; i++) {
      const k = `${mk}-${pad(i)}`, s = (state.days[k] || {}).sleep; if (!s || !s.bed || !s.up) continue;
      let b = toMin(s.bed), u = toMin(s.up); if (b == null || u == null) continue;
      if (b < 720) b += 1440; u += 1440; if (u <= b) u += 1440; // minutes from midnight the evening before
      rows.push({ i, k, b, u, wk: s.wk || 0, aw: s.aw || 0, h: s.h });
    }
    if (rows.length < 2) return `<section class="card"><h2>${T}</h2><p class="muted">Log bedtime and waking for a few nights and they show up here as bars.</p></section>`;
    const W = 340, rh = 8, top = 18, H = top + n * rh + 8, x = d3.scaleLinear([18 * 60, 38 * 60], [26, W - 6]);
    const ticks = [20, 22, 24, 26, 28, 30, 32, 34, 36].map(hh => `<line x1="${x(hh * 60)}" x2="${x(hh * 60)}" y1="${top - 4}" y2="${H - 6}" class="ch-grid"/><text x="${x(hh * 60)}" y="11" class="ch-lab" text-anchor="middle">${pad(hh % 24)}</text>`).join('');
    const days = Array.from({ length: n }, (_, j) => (j + 1) % 5 === 0 || j === 0 ? `<text x="2" y="${top + j * rh + rh - 1.5}" class="ch-lab">${j + 1}</text>` : '').join('');
    const bars = rows.map(r => {
      const y = top + (r.i - 1) * rh + 1, mid = (r.b + r.u) / 2, gap = r.wk ? Math.max(r.aw || 15, 10) : 0;
      const seg = (a, z) => z > a ? `<rect x="${x(a).toFixed(1)}" y="${y}" width="${(x(z) - x(a)).toFixed(1)}" height="${rh - 2}" rx="3" class="ch-sleep"/>` : '';
      return `<g data-act="goto-day" data-k="${r.k}"><title>${esc(dfmt(parseKey(r.k), { day: 'numeric', month: 'short' }))}: ${hhmm(r.b)} to ${hhmm(r.u)}${r.wk ? ', awake in the night' : ''}</title>${gap ? seg(r.b, mid - gap / 2) + seg(mid + gap / 2, r.u) + `<rect x="${x(mid - gap / 2).toFixed(1)}" y="${y + 2}" width="${(x(mid + gap / 2) - x(mid - gap / 2)).toFixed(1)}" height="${rh - 6}" class="ch-awake"/>` : seg(r.b, r.u)}</g>`;
    }).join('');
    const mb = median(rows.map(r => r.b)), mu = median(rows.map(r => r.u));
    const guide = `<line x1="${x(mb)}" x2="${x(mb)}" y1="${top}" y2="${H - 6}" class="ch-mid"/><line x1="${x(mu)}" x2="${x(mu)}" y1="${top}" y2="${H - 6}" class="ch-mid"/>`;
    return `<section class="card chart"><h2>${T}</h2><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Bedtime and waking for each night this month">${ticks}${guide}${days}${bars}</svg>
      <p class="hint">Usually in bed around <b>${hhmm(mb)}</b> and up around <b>${hhmm(mu)}</b>. The thin dotted part is time awake in the night. Tap a night to open that day.</p></section>`;
  });
}

// 4. Meal timing on a 24-hour clock: one dot per meal, each day a little further out.
function mealClockCard(mk) {
  const T = '🕰️ When you ate';
  if (!window.d3) return chartWait(T);
  return memo('mc' + mk, () => {
    const n = daysInMonth(mk), dots = [], ids = state.settings.meals.map(m => m.id);
    const COL = ['#e3ad2f', '#4fa877', '#e46b5d', '#5b8fd6', '#c785ff', '#ff8c00'];
    const col = id => id === 'extra' ? '#b0207a' : COL[Math.max(0, ids.indexOf(id)) % COL.length];
    for (let i = 1; i <= n; i++) {
      const d = state.days[`${mk}-${pad(i)}`]; if (!d) continue;
      for (const [id, e] of Object.entries(d.meals || {})) { const m = toMin(e.at); if (m != null) dots.push({ i, m, id }); }
      for (const e of d.extra || []) { const m = toMin(e.at); if (m != null) dots.push({ i, m, id: 'extra' }); }
    }
    if (dots.length < 3) return `<section class="card"><h2>${T}</h2><p class="muted">After a few logged meals, this clock shows when you usually eat.</p></section>`;
    const W = 300, c = W / 2, r0 = 34, r1 = 132, a = d3.scaleLinear([0, 1440], [0, 2 * Math.PI]), r = d3.scaleLinear([1, n], [r0 + 6, r1 - 6]);
    const pt = (m, rad) => [c + rad * Math.sin(a(m)), c - rad * Math.cos(a(m))];
    const hours = d3.range(0, 24, 3).map(hh => { const [lx, ly] = pt(hh * 60, r1 + 9), [gx, gy] = pt(hh * 60, r0), [hx, hy] = pt(hh * 60, r1); return `<line x1="${gx.toFixed(1)}" y1="${gy.toFixed(1)}" x2="${hx.toFixed(1)}" y2="${hy.toFixed(1)}" class="ch-grid"/><text x="${lx.toFixed(1)}" y="${(ly + 3).toFixed(1)}" class="ch-lab" text-anchor="middle">${pad(hh)}</text>`; }).join('');
    const night = d3.arc().innerRadius(r0).outerRadius(r1).startAngle(a(toMin(state.settings.windDown.bed) ?? 1380)).endAngle(a(1440 + 7 * 60))();
    const pts = dots.map(o => { const [px, py] = pt(o.m, r(o.i)); return `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="3.6" fill="${col(o.id)}" opacity=".85"/>`; }).join('');
    const used = [...new Set(dots.map(o => o.id))].sort((p, q) => (p === 'extra') - (q === 'extra') || ids.indexOf(p) - ids.indexOf(q));
    const legend = used.map(id => { const ms = dots.filter(o => o.id === id).map(o => o.m), md = mealDef(id);
      return `<span><i style="background:${col(id)}"></i>${esc(id === 'extra' ? 'In between' : md ? md.name : id)} <small>~${hhmm(median(ms))}</small></span>`; }).join('');
    return `<section class="card chart"><h2>${T}</h2><svg viewBox="-12 -12 ${W + 24} ${W + 24}" class="ch-round" role="img" aria-label="Meal times this month on a 24-hour clock">
      <path d="${night}" transform="translate(${c},${c})" class="ch-night"/><circle cx="${c}" cy="${c}" r="${r1}" class="ch-ring"/><circle cx="${c}" cy="${c}" r="${r0}" class="ch-ring"/>${hours}${pts}
      <text x="${c}" y="${c - 2}" class="ch-lab" text-anchor="middle">day 1</text><text x="${c}" y="${c + 9}" class="ch-lab" text-anchor="middle">inside</text></svg>
      <div class="ylegend ch-legend">${legend}</div><p class="hint">Midnight is at the top. Each day of the month sits a little further out, so a clear stripe means a steady time.</p></section>`;
  });
}

// 2. The cycle as a ring: phases on the outside, and how you felt on each cycle day inside.
function cycleRingChart() {
  const T = '🌀 Your cycle, day by day';
  if (!window.d3) return chartWait(T);
  return memo('cr', () => {
    const ci = cyInfo(), days = cyDays(); if (ci.starts.length < 1 || days.length < 7) return '';
    const L = Math.max(ci.L, 21);
    const M = [
      { l: 'Brain fog', c: '#7048e8', v: d => { const g = d.gp || {}; const m = Math.max(g.fogAM || 0, g.fogPM || 0); return m ? m / 5 : null; } },
      { l: 'Dizzy', c: '#f08c00', v: d => d.gp && d.gp.dizzy != null ? d.gp.dizzy / 3 : null },
      { l: 'Low mood', c: '#5b8fd6', v: d => (d.checkins || []).length ? ((d.checkins || []).some(c => (c.emotions || []).some(w => EMO[w] === 'blue')) ? 1 : 0) : null },
      { l: 'Short sleep', c: '#2f8f9d', v: d => d.sleep && d.sleep.h ? (d.sleep.h < 6.5 ? 1 : 0) : null },
    ];
    const vals = M.map(m => Array.from({ length: L }, (_, j) => { const xs = days.filter(x => x.n === j + 1).map(x => m.v(x.d)).filter(v => v != null); return xs.length ? d3.mean(xs) : null; }));
    if (!vals.some(v => v.some(x => x != null))) return '';
    const W = 300, c = W / 2, rIn = 40, band = 20, a = d3.scaleLinear([0, L], [0, 2 * Math.PI]);
    let cells = '';
    M.forEach((m, mi) => { const arc = d3.arc().innerRadius(rIn + mi * band).outerRadius(rIn + (mi + 1) * band - 2).padAngle(.012);
      vals[mi].forEach((v, j) => { cells += `<path d="${arc({ startAngle: a(j), endAngle: a(j + 1) })}" fill="${v == null ? 'var(--surface-2)' : m.c}" ${v == null ? '' : `opacity="${(.12 + .88 * v).toFixed(2)}"`}><title>Day ${j + 1}, ${m.l.toLowerCase()}: ${v == null ? 'no notes' : Math.round(v * 100) + '%'}</title></path>`; }); });
    const rOut = rIn + M.length * band + 2, parc = d3.arc().innerRadius(rOut).outerRadius(rOut + 10);
    const ph = Array.from({ length: L }, (_, j) => `<path d="${parc({ startAngle: a(j), endAngle: a(j + 1) })}" fill="${PH[phaseOf(j + 1, L, ci.P)].c}"/>`).join('');
    const lbl = [1, 7, 14, 21, 28].filter(n => n <= L).map(n => { const an = a(n - .5), rr = rOut + 20; return `<text x="${(rr * Math.sin(an)).toFixed(1)}" y="${(-rr * Math.cos(an) + 3).toFixed(1)}" class="ch-lab" text-anchor="middle">${n}</text>`; }).join('');
    const now = ci.n && ci.n <= L ? (() => { const an = a(ci.n - .5); return `<line x1="${(rIn * .6 * Math.sin(an)).toFixed(1)}" y1="${(-rIn * .6 * Math.cos(an)).toFixed(1)}" x2="${((rOut + 12) * Math.sin(an)).toFixed(1)}" y2="${(-(rOut + 12) * Math.cos(an)).toFixed(1)}" class="ch-now"/>`; })() : '';
    return `<section class="card chart"><h2>${T}</h2><svg viewBox="0 0 ${W} ${W}" class="ch-round" role="img" aria-label="Your symptoms on each day of your cycle"><g transform="translate(${c},${c})">${cells}${ph}${lbl}${now}<text y="-2" class="ch-big" text-anchor="middle">${ci.n ? 'day ' + ci.n : ''}</text><text y="12" class="ch-lab" text-anchor="middle">${ci.n ? 'today' : ''}</text></g></svg>
      <div class="ylegend ch-legend">${M.map((m, i) => `<span><i style="background:${m.c}"></i>${i + 1}. ${m.l}</span>`).join('')}</div>
      <p class="hint">Rings from the inside out: ${M.map(m => m.l.toLowerCase()).join(', ')}. A darker block means it happened more on that cycle day, across all your cycles. The outer ring shows the phases, and the line marks today. Patterns, not a diagnosis.</p></section>`;
  });
}

// 3. Mood stream: the four mood colours flowing through the year, week by week.
function moodStreamCard(y) {
  const T = '🌈 Your moods through the year';
  if (!window.d3) return chartWait(T);
  return memo('ms' + y, () => {
    const keys = ['yellow', 'green', 'blue', 'red'], wk = Array.from({ length: 53 }, (_, i) => ({ i, yellow: 0, green: 0, blue: 0, red: 0 }));
    const jan1 = new Date(y, 0, 1); let total = 0;
    for (const [k, d] of Object.entries(state.days)) { if (!k.startsWith(String(y))) continue;
      const w = Math.min(52, Math.floor(kDiff(keyOf(jan1), k) / 7)), add = x => { const q = EMO[x]; if (q) { wk[w][q]++; total++; } };
      (d.checkins || []).forEach(c => (c.emotions || []).forEach(add)); (d.pauses || []).forEach(p => (p.moods || []).forEach(add)); eatsOf(d).forEach(e => (e.moods || []).forEach(add)); }
    if (total < 5) return `<section class="card"><h2>${T}</h2><p class="muted">Name your feelings a few times and they start to flow here as a river of colour.</p></section>`;
    const last = keyOf(today()).startsWith(String(y)) ? Math.floor(kDiff(keyOf(jan1), keyOf(today())) / 7) : 52, data = wk.slice(0, last + 1);
    const W = 340, H = 150, st = d3.stack().keys(keys).offset(d3.stackOffsetWiggle).order(d3.stackOrderInsideOut)(data);
    const x = d3.scaleLinear([0, 52], [4, W - 4]), y0 = d3.min(st, s => d3.min(s, p => p[0])), y1 = d3.max(st, s => d3.max(s, p => p[1]));
    const yy = d3.scaleLinear([y0, y1], [H - 20, 6]), area = d3.area().curve(d3.curveBasis).x((p, i) => x(i)).y0(p => yy(p[0])).y1(p => yy(p[1]));
    const months = d3.range(12).map(m => { const xi = x(kDiff(keyOf(jan1), keyOf(new Date(y, m, 1))) / 7); return `<line x1="${xi}" x2="${xi}" y1="4" y2="${H - 18}" class="ch-grid"/><text x="${xi + 2}" y="${H - 6}" class="ch-lab">${esc(dfmt(new Date(y, m, 1), { month: 'narrow' }))}</text>`; }).join('');
    const sums = keys.map(q => [q, d3.sum(data, d => d[q])]).sort((p, q) => q[1] - p[1]);
    return `<section class="card chart"><h2>${T}</h2><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Your moods through ${y}">${months}${st.map(s => `<path d="${area(s)}" fill="${QUAD[s.key][2]}" opacity=".88"><title>${esc(QUAD[s.key][1])}</title></path>`).join('')}</svg>
      <div class="ylegend ch-legend">${sums.map(([q, n]) => `<span><i style="background:${QUAD[q][2]}"></i>${esc(QUAD[q][1])} <small>${n}</small></span>`).join('')}</div>
      <p class="hint">Every feeling you named, week by week. A wider stream means you named more feelings that week. All feelings are welcome here.</p></section>`;
  });
}

// 5. The year in small blocks: one square per day, for moving, sleep, mood, meals or crafting.
const YB = [['move', '🏃 Moving'], ['sleep', '😴 Sleep'], ['mood', '💭 Mood'], ['meals', '🍽️ Meals'], ['craft', '🧶 Crafting'], ['overall', '✨ Everything']];
function yearBlocksCard(y) {
  const L = YB.some(x => x[0] === ui.yb) ? ui.yb : 'move', T = '🟩 Your year, day by day';
  const chips = `<div class="chips yb-chips">${YB.map(([id, l]) => `<button class="chip ${id === L ? 'on' : ''}" data-act="yb" data-v="${id}">${l}</button>`).join('')}</div>`;
  if (!window.d3) return `<section class="card"><h2>${T}</h2>${chips}<p class="muted">Drawing…</p></section>`;
  return memo('yb' + y + L, () => {
    const jan1 = new Date(y, 0, 1), off = (jan1.getDay() + 6) % 7, tk = keyOf(today()), n = Math.round((new Date(y, 11, 31) - jan1) / 864e5) + 1;
    const cs = 6, g = 0.6, X0 = 9, Y0 = 9, W = X0 + 53 * (cs + g) + 2, H = Y0 + 7 * (cs + g) + 4;
    const mcol = d3.scaleSequential([0, 90], d3.interpolateRgb('#bfe6e3', '#11616b')).clamp(true);
    let cells = '', days = 0, mins = 0, sl = [], moods = {}; const perM = Array(12).fill(0);
    const MN = Array.from({ length: 12 }, (_, m) => dfmt(new Date(y, m, 1), { month: 'short' })); // date names once, not per square
    for (let i = 0; i < n; i++) {
      const dt = addDays(jan1, i), k = keyOf(dt); if (k > tk) break;
      const d = state.days[k] || {}, w = Math.floor((i + off) / 7), dw = (i + off) % 7; let fill = null, tip = '';
      if (L === 'move') { const mv = d.moves || [], m = mv.reduce((a, x) => a + (x.mins || 0), 0); if (mv.length) { days++; mins += m; perM[dt.getMonth()]++; fill = m ? mcol(m) : '#bfe6e3'; tip = m ? m + ' min' : 'moved'; } }
      else { fill = cellColor(k, L); if (fill) { days++; perM[dt.getMonth()]++; }
        if (L === 'sleep' && d.sleep && d.sleep.h) { sl.push(d.sleep.h); tip = fmtH(d.sleep.h); }
        if (L === 'mood') { const q = dayMood(d, k); if (q) { moods[q] = (moods[q] || 0) + 1; tip = QUAD[q][1].toLowerCase(); } } }
      cells += `<rect x="${(X0 + w * (cs + g)).toFixed(1)}" y="${(Y0 + dw * (cs + g)).toFixed(1)}" width="${cs}" height="${cs}" rx="1.4" style="fill:${fill || 'var(--surface-2)'}" data-act="goto-day" data-k="${k}"><title>${dt.getDate()} ${esc(MN[dt.getMonth()])}${tip ? ': ' + esc(tip) : ''}</title></rect>`;
    }
    const months = d3.range(12).map(m => { const w = Math.floor((kDiff(keyOf(jan1), keyOf(new Date(y, m, 1))) + off) / 7); return `<text x="${X0 + w * (cs + g)}" y="6.5" class="ch-lab ch-sm">${esc(dfmt(new Date(y, m, 1), { month: 'narrow' }))}</text>`; }).join('');
    const wd = ['M', '', 'W', '', 'F', '', 'S'].map((l, i) => l ? `<text x="0" y="${Y0 + i * (cs + g) + cs - .5}" class="ch-lab ch-sm">${l}</text>` : '').join('');
    const mix = (c, p) => `color-mix(in srgb, ${c} ${p}%, var(--surface-2))`;
    const lg = { move: [['#bfe6e3', 'a little'], [mcol(45), '45 min'], ['#11616b', '90 min or more']], sleep: [[mix('var(--calm)', 25), 'short night'], ['var(--calm)', '8 hours or more']], mood: QUADS.map(q => [q[2], q[1].toLowerCase()]),
      meals: [[mix('var(--accent)', 40), 'some meals'], ['var(--accent)', 'all your meals']], craft: [['#b8466e', 'crafted (project colour)'], [mix('#b8466e', 20), 'rest day']], overall: [[mix('var(--accent)', 30), 'a few kind things'], ['var(--accent)', 'lots of kind things']] }[L];
    const best = perM.indexOf(Math.max(...perM)), bm = dfmt(new Date(y, best, 1), { month: 'long' });
    const topMood = Object.entries(moods).sort((a, b) => b[1] - a[1])[0];
    const line = !days ? 'Nothing logged for this yet. Squares fill in as you go.' : {
      move: `You moved on <b>${days}</b> days, about <b>${fmt(Math.round(mins / 60))}</b> hours in total. ${bm} had the most moving days. Rest days count too.`,
      sleep: `<b>${days}</b> nights logged${sl.length ? `, about <b>${fmtH(Math.round(sl.reduce((a, b) => a + b, 0) / sl.length * 2) / 2)}</b> on an average night` : ''}.`,
      mood: `Feelings named on <b>${days}</b> days.${topMood ? ` The colour you saw most: ${esc(QUAD[topMood[0]][1].toLowerCase())}.` : ''}`,
      meals: `Meals looked after on <b>${days}</b> days.`, craft: `Crafting or a rest day on <b>${days}</b> days. ${bm} was your craftiest month.`, overall: `Something kind logged on <b>${days}</b> days.`,
    }[L];
    return `<section class="card chart"><h2>${T}</h2>${chips}<svg class="yb-svg" viewBox="0 0 ${W.toFixed(0)} ${H.toFixed(0)}" role="img" aria-label="${esc(YB.find(x => x[0] === L)[1])} in ${y}">${months}${wd}${cells}</svg>
      <div class="ylegend ch-legend">${lg.map(([c, l]) => `<span><i style="background:${c}"></i>${esc(l)}</span>`).join('')}<span><i style="background:var(--surface-2)"></i>nothing logged</span></div>
      <p class="hint">${line} Tap a square to open that day.</p></section>`;
  });
}
