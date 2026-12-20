'use strict';
/* ---------- Routines: done, not done, and how they go together with your body ----------
   Each step of the morning and evening routine can be ticked as done or marked "not today".
   Done steps live in day.morn / day.wind (as before), steps you didn't do in day.mornNo / day.windNo.
   A routine counts as answered when every step is one or the other, so it stops asking. */
const RT_NO = { morn: 'mornNo', wind: 'windNo' };
const RT_NAME = { morn: 'morning routine', wind: 'evening routine' };

// How a routine went on a day, measured against the current list of steps.
function rtStat(d, kind) {
  const L = state.settings.routine[kind], on = (d && d[kind]) || [], no = (d && d[RT_NO[kind]]) || [];
  const done = L.filter(w => on.includes(w)).length, skip = L.filter(w => no.includes(w) && !on.includes(w)).length;
  return { done, skip, tot: L.length, answered: done + skip, open: L.length - done - skip };
}
// Share of the steps done, or null when nothing about the routine was noted that day.
// Steps left open on a day with other answers count as not done.
const rtFrac = (d, kind) => { const s = rtStat(d, kind); return s.answered && s.tot ? s.done / s.tot : null; };
const rtAnswered = (k, kind) => { const s = rtStat(state.days[k], kind); return s.tot > 0 && s.open === 0; };

// Tick a step as done (which) or as not done today (which = 'no'). Tapping it again clears it.
function rtMark(kind, i, which) {
  const k = keyOf(today()), d = dayOf(k, true), w = state.settings.routine[kind][i]; if (!w) return;
  const A = which === 'no' ? RT_NO[kind] : kind, B = which === 'no' ? kind : RT_NO[kind];
  d[A] = d[A] || [];
  d[A] = d[A].includes(w) ? d[A].filter(x => x !== w) : [...d[A], w];
  if (d[B]) d[B] = d[B].filter(x => x !== w);
  cleanDay(k); save();
}
// Everything not ticked yet: "I didn't do the rest today".
function rtRestNo(kind) {
  const k = keyOf(today()), d = dayOf(k, true), on = d[kind] || [], no = d[RT_NO[kind]] || [];
  d[RT_NO[kind]] = [...no, ...state.settings.routine[kind].filter(w => !on.includes(w) && !no.includes(w))];
  cleanDay(k); save();
}
// The list of steps with a done tick and a "not today" button on each.
function rtList(kind) {
  const d = state.days[keyOf(today())] || {}, L = state.settings.routine[kind], on = d[kind] || [], no = d[RT_NO[kind]] || [], s = rtStat(d, kind);
  const rows = L.map((w, i) => { const a = on.includes(w), b = !a && no.includes(w);
    return `<div class="rt-line ${b ? 'skip' : ''}"><button class="chk ${a ? 'on' : ''}" data-act="${kind}" data-i="${i}" aria-pressed="${a}"><i>${a ? '✓' : b ? '–' : ''}</i><span>${esc(w)}</span></button><button class="rt-no ${b ? 'on' : ''}" data-act="rt-no" data-k="${kind}" data-i="${i}" aria-pressed="${b}" aria-label="Didn't do today: ${esc(w)}">${b ? 'Didn\'t' : 'Not today'}</button></div>`; }).join('');
  const rest = s.open ? `<button class="btn sm soft rt-rest" data-act="rt-rest-no" data-k="${kind}">${s.done || s.skip ? 'I didn\'t do the rest today' : 'I didn\'t do this routine today'}</button>` : '';
  return `<div class="rt-chks">${rows}</div>${rest}`;
}

/* ---- Stats ---- */
// Per step over some days: how often done, not done, or not noted.
function rtSteps(keys, kind) {
  return state.settings.routine[kind].map(w => {
    let done = 0, no = 0;
    for (const k of keys) { const d = state.days[k]; if (!d) continue; const s = rtStat(d, kind); if (!s.answered) continue;
      if ((d[kind] || []).includes(w)) done++; else no++; }
    return { w, done, no };
  });
}
// Compares days you did most of a routine with days you did less of it, for your body notes.
// Morning routine: the same day. Evening routine: the night after and the next morning.
// Like the pattern finder: only says something when both groups have 3+ days and the difference is clear.
const RT_BODY = [
  { id: 'fog', l: 'brain fog', u: ' out of 5', th: 0.4, worse: 1, f: v => v.toFixed(1), v: d => { const g = d.gp || {}, m = Math.max(g.fogAM || 0, g.fogPM || 0); return m || null; } },
  { id: 'fogAM', l: 'morning brain fog', u: ' out of 5', th: 0.4, worse: 1, f: v => v.toFixed(1), v: d => (d.gp || {}).fogAM || null },
  { id: 'dizzy', l: 'dizzy standing up', u: ' out of 3', th: 0.3, worse: 1, f: v => v.toFixed(1), v: d => gpDizzy(d.gp) },
  { id: 'head', l: 'headache', u: ' out of 3', th: 0.3, worse: 1, f: v => v.toFixed(1), v: d => gpHead(d.gp) },
  { id: 'spoons', l: 'energy', u: ' spoons', th: 0.4, worse: -1, f: v => v.toFixed(1), v: d => d.spoons || null },
  { id: 'crave', l: 'a craving', pct: true, th: 0.2, worse: 1, v: d => hasData(d) ? ((d.pauses || []).length + (d.resets || []).length > 0 ? 1 : 0) : null },
  { id: 'sleepH', l: 'sleep', u: '', th: 0.33, worse: -1, f: v => fmtH(Math.round(v * 2) / 2), v: d => d.sleep && d.sleep.h ? d.sleep.h : null },
  { id: 'wake', l: 'awake in the night', pct: true, th: 0.15, worse: 1, v: d => d.sleep && d.sleep.bed ? (d.sleep.wk ? 1 : 0) : null },
];
const RT_WITH = { morn: ['fog', 'dizzy', 'head', 'spoons', 'crave'], wind: ['sleepH', 'wake', 'fogAM', 'dizzy'] };
function rtBody(kind, days = 90) {
  return memo('rt-body-' + kind + days, () => {
    const t0 = today(), rows = [];
    for (let i = 0; i < days; i++) { const k = keyOf(addDays(t0, -i)), f = rtFrac(state.days[k], kind); if (f == null) continue;
      const tgt = kind === 'wind' ? state.days[keyOf(addDays(parseKey(k), 1))] : state.days[k];
      rows.push({ kept: f >= 0.5, t: tgt || {} }); }
    const kept = rows.filter(r => r.kept).length, less = rows.length - kept, out = [];
    for (const id of RT_WITH[kind]) { const M = RT_BODY.find(m => m.id === id);
      const a = rows.filter(r => r.kept).map(r => M.v(r.t)).filter(v => v != null), b = rows.filter(r => !r.kept).map(r => M.v(r.t)).filter(v => v != null);
      if (a.length < 3 || b.length < 3) continue;
      const ma = a.reduce((x, y) => x + y, 0) / a.length, mb = b.reduce((x, y) => x + y, 0) / b.length;
      if (Math.abs(ma - mb) < M.th) continue;
      const when = kind === 'wind' ? (id === 'sleepH' || id === 'wake' ? 'that night' : 'the next morning') : '';
      const val = (m, n) => M.pct ? `${Math.round(m * n)} of ${plural(n, 'day')}` : `${M.f(m)}${M.u}`;
      const text = M.pct
        ? `${M.l === 'a craving' ? 'You had a craving' : 'Awake in the night'}${when ? ' ' + when : ''} on ${val(ma, a.length)} when you did most of your ${RT_NAME[kind]}, and on ${val(mb, b.length)} when you did less of it.`
        : `${M.l[0].toUpperCase() + M.l.slice(1)}${when ? ' ' + when : ''}: ${val(ma)} on average when you did most of your ${RT_NAME[kind]}, ${val(mb)} when you did less of it.`;
      out.push({ text, good: (ma - mb) * M.worse < 0, diff: Math.abs(ma - mb) / M.th });
    }
    return { kept, less, list: out.sort((x, y) => y.diff - x.diff) };
  });
}
function rtBodyCard() {
  const parts = ['morn', 'wind'].map(kind => {
    const r = rtBody(kind), n = r.kept + r.less, ico = kind === 'morn' ? '🌅' : '🌙';
    const head = `<h3 class="rt-h">${ico} ${kind === 'morn' ? 'Morning routine' : 'Evening routine'} <small>${n ? `most of it on ${r.kept} of ${plural(n, 'day')}` : 'nothing noted yet'}</small></h3>`;
    if (r.list.length) return head + `<ul class="rt-find">${r.list.map(x => `<li class="${x.good ? 'good' : ''}"><span aria-hidden="true">${x.good ? '🌱' : '🌧️'}</span>${esc(x.text)}</li>`).join('')}</ul>`;
    return head + `<p class="muted" style="margin:0 0 6px">${r.kept < 3 || r.less < 3 ? `This shows up once there are at least 3 days with most of it done and 3 with less. So far ${r.kept} and ${r.less}.` : 'No clear difference with your body notes so far.'}</p>`;
  }).join('');
  return `<section class="card rt-body"><h2>🩺 Routines and your body <small>last 90 days</small></h2>${parts}
    <p class="hint" style="margin:6px 0 0">"Most of it" means half of the steps or more. Steps you left open on a day you answered others count as not done. These are things that came together in your notes, not causes.</p></section>`;
}
function rtStepsCard(P, kind) {
  const S = rtSteps(P.past, kind); if (!S.some(s => s.done + s.no)) return '';
  return `<section class="card"><h2>${kind === 'morn' ? '🌅 Morning' : '🌙 Evening'} step by step</h2><div class="rt-steps">${S.map(s => { const n = s.done + s.no;
    return `<div><span>${esc(s.w)}</span><i class="rt-bar">${n ? `<b style="width:${s.done / n * 100}%;background:${kind === 'morn' ? '#f2a65a' : '#8b7bd8'}"></b>` : ''}</i><small>${n ? `${s.done} done · ${s.no} not` : 'not noted'}</small></div>`; }).join('')}</div></section>`;
}
// Journey subject.
const rtPct = (P, kind) => meanOf(P.past.map(k => rtFrac(state.days[k], kind)));
JR.routine = {
  sum: P => { const m = rtPct(P, 'morn'), w = rtPct(P, 'wind');
    return m == null && w == null ? 'tick what you did, or didn\'t' : [m != null ? `morning ${Math.round(m * 100)}%` : '', w != null ? `evening ${Math.round(w * 100)}%` : ''].filter(Boolean).join(' · '); },
  mini: P => P.sc === 'day' ? '' : jrBars(P, jrAvg(P, d => rtFrac(d, 'morn')), 1, '#f2a65a', 36, v => Math.round(v * 100) + '%'),
  page: P => {
    if (P.sc === 'day') { const k = keyOf(P.at), d = state.days[k] || {};
      return ['morn', 'wind'].map(kind => { const on = d[kind] || [], no = d[RT_NO[kind]] || [];
        return `<section class="card"><h2>${kind === 'morn' ? '🌅 Morning routine' : '🌙 Evening routine'}</h2><ul class="rt-day">${state.settings.routine[kind].map(w => `<li class="${on.includes(w) ? 'on' : no.includes(w) ? 'no' : ''}"><i>${on.includes(w) ? '✓' : no.includes(w) ? '–' : ''}</i>${esc(w)}<small>${on.includes(w) ? 'done' : no.includes(w) ? 'didn\'t' : 'not noted'}</small></li>`).join('')}</ul></section>`; }).join('') + rtBodyCard();
    }
    return jrCard(`🌅 Morning routine <small>share of the steps done</small>`, jrBars(P, jrAvg(P, d => rtFrac(d, 'morn')), 1, '#f2a65a', 50, v => Math.round(v * 100) + '%'))
      + jrCard(`🌙 Evening routine <small>share of the steps done</small>`, jrBars(P, jrAvg(P, d => rtFrac(d, 'wind')), 1, '#8b7bd8', 50, v => Math.round(v * 100) + '%'), true)
      + rtBodyCard() + rtStepsCard(P, 'morn') + rtStepsCard(P, 'wind')
      + `<button class="btn sm ghost-edit" data-act="routine-edit">✏️ Edit routine steps</button>`;
  },
};
// For the GP summary: one line per routine over the summary's days.
function rtGpLines(keys) {
  return ['morn', 'wind'].map(kind => { let all = 0, part = 0, none = 0;
    for (const k of keys) { const f = rtFrac(state.days[k], kind); if (f == null) continue; if (f >= 1) all++; else if (f > 0) part++; else none++; }
    const n = all + part + none; if (!n) return '';
    return `${kind === 'morn' ? 'Morning' : 'Evening'} routine (${state.settings.routine[kind].length} steps): all done on ${all} of ${n} days noted, partly on ${part}, not at all on ${none}.`;
  }).filter(Boolean);
}

/* ---- Mood in the routine: one check-in for the morning and one for the evening ---- */
// Saved as a normal check-in (so it counts everywhere moods do), with a fixed id per day and part.
const RT_MOODS = [['calm', '😌'], ['happy', '😊'], ['tired', '😮‍💨'], ['stressed', '😣'], ['sad', '😔']];
const rtMoodId = (k, part) => `rt-${part}-${k}`;
function rtMoodOf(k, part) { const c = ((state.days[k] || {}).checkins || []).find(x => x.id === rtMoodId(k, part)); return c ? c.emotions[0] : null; }
function rtMood(part, w) {
  if (!EMO[w]) return;
  const k = keyOf(today()), d = dayOf(k, true), id = rtMoodId(k, part), L = d.checkins = d.checkins || [], c = L.find(x => x.id === id);
  if (c && c.emotions[0] === w) d.checkins = L.filter(x => x !== c);
  else if (c) c.emotions = [w];
  else L.push({ id, at: nowHM(), emotions: [w], people: [], places: [], events: [], note: '' });
  cleanDay(k); save();
}
function rtMoodRow(part) {
  const cur = rtMoodOf(keyOf(today()), part);
  return `<div class="field"><span class="lab">💭 ${part === 'am' ? 'How do you feel this morning?' : 'How do you feel this evening?'}</span><div class="rt-faces">${RT_MOODS.map(([w, f]) => `<button class="${cur === w ? 'on' : ''}" data-act="rt-mood" data-p="${part}" data-v="${w}" aria-pressed="${cur === w}"><span>${f}</span><small>${esc(emoLabel(w))}</small></button>`).join('')}</div></div>`;
}
